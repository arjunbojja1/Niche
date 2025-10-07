const express = require('express');
const router = express.Router();
const { auth, optionalAuth } = require('../middleware/auth');
const Event = require('../models/Event');
const User = require('../models/User');

// Get all events with advanced filtering and search
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      category,
      location,
      search,
      skillLevel,
      isFree,
      maxPrice,
      minNicheScore,
      startDate,
      endDate,
      page = 1,
      limit = 20,
      sortBy = 'nicheScore',
      sortOrder = 'desc',
      coordinates,
      maxDistance = 40000
    } = req.query;

    // Build query
    const query = {
      status: 'published',
      'dateTime.start': { $gte: new Date() }
    };

    // Apply filters
    if (category) query.category = category;
    if (skillLevel) query.skillLevel = skillLevel;
    if (isFree !== undefined) query['pricing.isFree'] = isFree === 'true';
    if (maxPrice) query['pricing.price'] = { $lte: parseFloat(maxPrice) };
    if (minNicheScore) query.nicheScore = { $gte: parseInt(minNicheScore) };

    if (location) {
      query.$or = [
        { 'location.city': new RegExp(location, 'i') },
        { 'location.state': new RegExp(location, 'i') }
      ];
    }

    if (startDate || endDate) {
      const dateFilter = {};
      if (startDate) dateFilter.$gte = new Date(startDate);
      if (endDate) dateFilter.$lte = new Date(endDate);
      query['dateTime.start'] = dateFilter;
    }

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    // Geospatial query
    if (coordinates) {
      const [lng, lat] = coordinates.split(',').map(parseFloat);
      query['location.coordinates'] = {
        $near: {
          $geometry: { type: 'Point', coordinates: [lng, lat] },
          $maxDistance: parseInt(maxDistance)
        }
      };
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [events, totalCount] = await Promise.all([
      Event.find(query)
        .populate('organizer', 'name profile.avatar profile.nicheScore')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Event.countDocuments(query)
    ]);

    // Add user-specific data if authenticated
    const enrichedEvents = await Promise.all(events.map(async (event) => {
      const enriched = {
        ...event,
        isBookmarked: false,
        userAttending: false,
        similarityScore: 0
      };

      if (req.user) {
        // Check if bookmarked
        enriched.isBookmarked = req.user.savedEvents.includes(event._id);
        
        // Check if attending
        enriched.userAttending = event.attendees.some(
          attendee => attendee.user.toString() === req.user._id.toString()
        );

        // Calculate similarity score based on user interests
        const commonInterests = req.user.interests.filter(interest => 
          event.tags.includes(interest) || event.category === interest
        );
        enriched.similarityScore = (commonInterests.length / req.user.interests.length) * 100;
      }

      // Increment view count
      await Event.findByIdAndUpdate(event._id, { $inc: { 'engagement.views': 1 } });

      return enriched;
    }));

    res.json({
      events: enrichedEvents,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalEvents: totalCount,
        hasNext: skip + parseInt(limit) < totalCount,
        hasPrev: parseInt(page) > 1
      },
      filters: {
        category,
        location,
        search,
        skillLevel,
        isFree,
        maxPrice,
        minNicheScore
      }
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ message: 'Error fetching events' });
  }
});

// Get event recommendations for user
router.get('/recommendations', auth, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const user = req.user;

    // Get personalized recommendations using our AI algorithm
    const recommendations = await Event.findRecommendedForUser(user, parseInt(limit));
    
    // Get trending events in user's area
    const trending = await Event.find({
      'location.city': user.location.city,
      'location.state': user.location.state,
      'dateTime.start': { $gte: new Date() },
      status: 'published'
    })
    .sort({ 'engagement.views': -1, nicheScore: -1 })
    .limit(5)
    .populate('organizer', 'name profile.avatar');

    // Get similar users' attended events
    const similarUsers = await User.findSimilarUsers(
      user._id, 
      user.interests, 
      user.location, 
      5
    );

    const similarUsersEventIds = [];
    similarUsers.forEach(similarUser => {
      similarUser.attendedEvents.forEach(eventEntry => {
        if (eventEntry.rating >= 4) { // Only highly rated events
          similarUsersEventIds.push(eventEntry.event);
        }
      });
    });

    const socialRecommendations = await Event.find({
      _id: { $in: similarUsersEventIds },
      'dateTime.start': { $gte: new Date() },
      status: 'published',
      'attendees.user': { $ne: user._id }
    })
    .populate('organizer', 'name profile.avatar')
    .limit(5);

    res.json({
      personalizedRecommendations: recommendations,
      trendingInYourArea: trending,
      socialRecommendations,
      userProfile: {
        interests: user.interests,
        nicheScore: user.profile?.nicheScore || 0,
        location: `${user.location.city}, ${user.location.state}`
      }
    });
  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({ message: 'Error fetching recommendations' });
  }
});

// Get single event by ID
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'name email profile.avatar profile.bio profile.nicheScore stats')
      .populate('attendees.user', 'name profile.avatar location interests')
      .populate('waitlist.user', 'name profile.avatar');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Increment view count
    await event.incrementView();

    // Calculate additional metrics
    const enrichedEvent = {
      ...event.toObject(),
      isBookmarked: false,
      userAttending: false,
      userOnWaitlist: false,
      similarEvents: [],
      attendeeInsights: {
        averageAge: 0,
        topInterests: [],
        locationDiversity: 0
      }
    };

    // Add user-specific data if authenticated
    if (req.user) {
      enrichedEvent.isBookmarked = req.user.savedEvents.includes(event._id);
      enrichedEvent.userAttending = event.attendees.some(
        attendee => attendee.user._id.toString() === req.user._id.toString()
      );
      enrichedEvent.userOnWaitlist = event.waitlist.some(
        waitlistEntry => waitlistEntry.user._id.toString() === req.user._id.toString()
      );
    }

    // Calculate attendee insights
    if (event.attendees.length > 0) {
      const ages = event.attendees.map(a => a.user.age).filter(Boolean);
      enrichedEvent.attendeeInsights.averageAge = ages.length > 0 
        ? Math.round(ages.reduce((sum, age) => sum + age, 0) / ages.length)
        : 0;

      // Top interests among attendees
      const interestCounts = {};
      event.attendees.forEach(attendee => {
        if (attendee.user.interests) {
          attendee.user.interests.forEach(interest => {
            interestCounts[interest] = (interestCounts[interest] || 0) + 1;
          });
        }
      });

      enrichedEvent.attendeeInsights.topInterests = Object.entries(interestCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([interest, count]) => ({ interest, count }));

      // Location diversity
      const locations = new Set();
      event.attendees.forEach(attendee => {
        if (attendee.user.location) {
          locations.add(`${attendee.user.location.city}, ${attendee.user.location.state}`);
        }
      });
      enrichedEvent.attendeeInsights.locationDiversity = locations.size;
    }

    // Find similar events
    enrichedEvent.similarEvents = await Event.find({
      _id: { $ne: event._id },
      category: event.category,
      'location.city': event.location.city,
      'dateTime.start': { $gte: new Date() },
      status: 'published'
    })
    .populate('organizer', 'name profile.avatar')
    .sort({ nicheScore: -1 })
    .limit(4);

    res.json(enrichedEvent);
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ message: 'Error fetching event' });
  }
});

// Create new event
router.post('/', auth, async (req, res) => {
  try {
    const eventData = {
      ...req.body,
      organizer: req.user._id,
      lastUpdatedBy: req.user._id
    };

    // Calculate niche score
    const event = new Event(eventData);
    event.nicheScore = event.calculateNicheScore();

    await event.save();

    // Update user stats
    await req.user.updateStats('event_created');

    // Populate organizer data
    await event.populate('organizer', 'name profile.avatar');

    res.status(201).json({
      message: 'Event created successfully',
      event
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(400).json({ 
      message: 'Error creating event',
      error: error.message 
    });
  }
});

// Join event
router.post('/:id/join', auth, async (req, res) => {
  try {
    const { rsvpStatus = 'going' } = req.body;
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event.organizer.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot join your own event' });
    }

    await event.addAttendee(req.user._id, rsvpStatus);

    if (rsvpStatus === 'going') {
      await req.user.updateStats('event_attended');
    }

    res.json({ 
      message: `Successfully ${rsvpStatus === 'going' ? 'joined' : 'updated RSVP for'} event`,
      spotsRemaining: event.spotsRemaining
    });
  } catch (error) {
    console.error('Join event error:', error);
    res.status(400).json({ 
      message: error.message || 'Error joining event'
    });
  }
});

// Leave event
router.post('/:id/leave', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    await event.removeAttendee(req.user._id);

    res.json({ 
      message: 'Successfully left event',
      spotsRemaining: event.spotsRemaining
    });
  } catch (error) {
    console.error('Leave event error:', error);
    res.status(400).json({ 
      message: 'Error leaving event'
    });
  }
});

// Save/bookmark event
router.post('/:id/save', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (!req.user.savedEvents.includes(event._id)) {
      req.user.savedEvents.push(event._id);
      await req.user.save();
      await event.incrementBookmark();
    }

    res.json({ message: 'Event saved successfully' });
  } catch (error) {
    console.error('Save event error:', error);
    res.status(400).json({ message: 'Error saving event' });
  }
});

// Unsave/unbookmark event
router.delete('/:id/save', auth, async (req, res) => {
  try {
    req.user.savedEvents = req.user.savedEvents.filter(
      eventId => eventId.toString() !== req.params.id
    );
    await req.user.save();

    res.json({ message: 'Event removed from saved events' });
  } catch (error) {
    console.error('Unsave event error:', error);
    res.status(400).json({ message: 'Error removing saved event' });
  }
});

// Advanced search with AI-powered suggestions
router.post('/search', optionalAuth, async (req, res) => {
  try {
    const { query, filters = {}, suggestions = true } = req.body;
    
    // Perform text search
    const searchQuery = {
      ...filters,
      status: 'published',
      'dateTime.start': { $gte: new Date() }
    };

    if (query) {
      searchQuery.$text = { $search: query };
    }

    const events = await Event.find(searchQuery)
      .populate('organizer', 'name profile.avatar')
      .sort({ score: { $meta: 'textScore' }, nicheScore: -1 })
      .limit(20);

    let searchSuggestions = [];
    
    if (suggestions && req.user) {
      // Generate AI-powered search suggestions based on user interests
      const userInterests = req.user.interests || [];
      searchSuggestions = generateSearchSuggestions(query, userInterests);
    }

    res.json({
      events,
      searchQuery: query,
      resultsCount: events.length,
      suggestions: searchSuggestions,
      filters: filters
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ message: 'Error performing search' });
  }
});

// Helper function to generate AI-powered search suggestions
function generateSearchSuggestions(query, userInterests) {
  const suggestions = [];
  
  if (!query || query.length < 2) {
    // Suggest based on user interests
    userInterests.forEach(interest => {
      suggestions.push({
        text: interest.replace('-', ' '),
        type: 'interest',
        reason: 'Based on your interests'
      });
    });
    return suggestions.slice(0, 5);
  }

  // Generate related search terms
  const relatedTerms = {
    'paint': ['miniature painting', 'art workshops', 'creative sessions'],
    'game': ['board games', 'tabletop gaming', 'strategy games'],
    'food': ['fermentation', 'experimental cooking', 'culinary arts'],
    'art': ['urban sketching', 'calligraphy', 'creative workshops'],
    'craft': ['pottery', 'woodworking', 'jewelry making']
  };

  const lowerQuery = query.toLowerCase();
  Object.entries(relatedTerms).forEach(([key, terms]) => {
    if (lowerQuery.includes(key)) {
      terms.forEach(term => {
        suggestions.push({
          text: term,
          type: 'related',
          reason: 'Related to your search'
        });
      });
    }
  });

  return suggestions.slice(0, 5);
}

module.exports = router;