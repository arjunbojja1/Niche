const express = require('express');
const router = express.Router();
const { auth, optionalAuth } = require('../middleware/auth');
const User = require('../models/User');
const Event = require('../models/Event');

// Get user profile by ID
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('createdEvents', 'title dateTime.start status currentAttendees maxAttendees nicheScore category')
      .populate('attendedEvents.event', 'title dateTime.start category organizer nicheScore')
      .select('-email -password -passwordResetToken -verificationToken');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Calculate public profile data
    const profileData = {
      ...user.toObject(),
      publicStats: {
        eventsOrganized: user.stats.eventsCreated,
        eventsAttended: user.stats.eventsAttended,
        communityImpact: user.stats.communityImpactScore,
        nicheScore: user.profile.nicheScore,
        memberSince: user.createdAt,
        averageEventRating: user.stats.averageEventRating
      },
      isOwnProfile: req.user ? req.user._id.toString() === user._id.toString() : false
    };

    // Add connection status if viewing another user's profile
    if (req.user && req.user._id.toString() !== user._id.toString()) {
      const isConnected = req.user.connections.some(
        conn => conn.user.toString() === user._id.toString()
      );
      profileData.connectionStatus = isConnected ? 'connected' : 'not-connected';
    }

    res.json(profileData);
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ message: 'Error fetching user profile' });
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const {
      name,
      profile,
      location,
      interests,
      preferences
    } = req.body;

    const updateData = {};

    if (name) updateData.name = name.trim();
    if (profile) {
      Object.keys(profile).forEach(key => {
        if (profile[key] !== undefined) {
          updateData[`profile.${key}`] = profile[key];
        }
      });
    }
    if (location) {
      Object.keys(location).forEach(key => {
        if (location[key] !== undefined) {
          updateData[`location.${key}`] = location[key];
        }
      });
    }
    if (interests && Array.isArray(interests)) {
      updateData.interests = interests;
    }
    if (preferences) {
      Object.keys(preferences).forEach(key => {
        if (preferences[key] !== undefined) {
          updateData[`preferences.${key}`] = preferences[key];
        }
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    // Recalculate niche score if interests changed
    if (interests) {
      user.profile.nicheScore = user.calculateNicheScore();
      await user.save();
    }

    res.json({
      message: 'Profile updated successfully',
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(400).json({ 
      message: 'Error updating profile',
      error: error.message 
    });
  }
});

// Get user's created events
router.get('/:id/events', async (req, res) => {
  try {
    const { status = 'published', page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const query = {
      organizer: req.params.id,
      status
    };

    const [events, totalCount] = await Promise.all([
      Event.find(query)
        .populate('organizer', 'name profile.avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Event.countDocuments(query)
    ]);

    res.json({
      events,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalEvents: totalCount
      }
    });
  } catch (error) {
    console.error('Get user events error:', error);
    res.status(500).json({ message: 'Error fetching user events' });
  }
});

// Get user's attended events
router.get('/:id/attended', async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const user = await User.findById(req.params.id)
      .populate({
        path: 'attendedEvents.event',
        populate: {
          path: 'organizer',
          select: 'name profile.avatar'
        }
      })
      .select('attendedEvents');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Filter out null events and sort by date
    const validAttendedEvents = user.attendedEvents
      .filter(item => item.event)
      .sort((a, b) => new Date(b.joinedAt) - new Date(a.joinedAt));

    const paginatedEvents = validAttendedEvents.slice(skip, skip + parseInt(limit));

    res.json({
      attendedEvents: paginatedEvents,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(validAttendedEvents.length / parseInt(limit)),
        totalEvents: validAttendedEvents.length
      }
    });
  } catch (error) {
    console.error('Get attended events error:', error);
    res.status(500).json({ message: 'Error fetching attended events' });
  }
});

// Get user's saved events
router.get('/saved-events', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const user = await User.findById(req.user._id)
      .populate({
        path: 'savedEvents',
        populate: {
          path: 'organizer',
          select: 'name profile.avatar'
        },
        options: {
          skip,
          limit: parseInt(limit),
          sort: { createdAt: -1 }
        }
      });

    const totalSaved = user.savedEvents.length;

    res.json({
      savedEvents: user.savedEvents,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalSaved / parseInt(limit)),
        totalEvents: totalSaved
      }
    });
  } catch (error) {
    console.error('Get saved events error:', error);
    res.status(500).json({ message: 'Error fetching saved events' });
  }
});

// Find users with similar interests
router.get('/discover/similar', auth, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const user = req.user;

    const similarUsers = await User.findSimilarUsers(
      user._id,
      user.interests,
      user.location,
      parseInt(limit)
    );

    // Enrich with additional data
    const enrichedUsers = similarUsers.map(similarUser => ({
      ...similarUser.toObject(),
      commonInterests: user.interests.filter(interest => 
        similarUser.interests.includes(interest)
      ),
      compatibilityScore: calculateCompatibilityScore(user, similarUser)
    }));

    res.json({
      similarUsers: enrichedUsers,
      userLocation: `${user.location.city}, ${user.location.state}`,
      userInterests: user.interests
    });
  } catch (error) {
    console.error('Find similar users error:', error);
    res.status(500).json({ message: 'Error finding similar users' });
  }
});

// Send connection request
router.post('/connect/:userId', auth, async (req, res) => {
  try {
    const { connectionType = 'mutual-interest' } = req.body;
    const targetUserId = req.params.userId;

    if (targetUserId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot connect to yourself' });
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already connected
    const existingConnection = req.user.connections.find(
      conn => conn.user.toString() === targetUserId
    );

    if (existingConnection) {
      return res.status(400).json({ message: 'Already connected to this user' });
    }

    // Add connection for both users
    req.user.connections.push({
      user: targetUserId,
      connectionType,
      connectedAt: new Date()
    });

    targetUser.connections.push({
      user: req.user._id,
      connectionType,
      connectedAt: new Date()
    });

    await Promise.all([
      req.user.save(),
      targetUser.save(),
      req.user.updateStats('connection_made'),
      targetUser.updateStats('connection_made')
    ]);

    res.json({ 
      message: 'Connection established successfully',
      connectionType
    });
  } catch (error) {
    console.error('Connect users error:', error);
    res.status(500).json({ message: 'Error establishing connection' });
  }
});

// Get user connections
router.get('/connections', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const user = await User.findById(req.user._id)
      .populate({
        path: 'connections.user',
        select: 'name profile.avatar profile.bio location interests stats.eventsCreated'
      })
      .select('connections');

    const paginatedConnections = user.connections
      .sort((a, b) => new Date(b.connectedAt) - new Date(a.connectedAt))
      .slice(skip, skip + parseInt(limit));

    res.json({
      connections: paginatedConnections,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(user.connections.length / parseInt(limit)),
        totalConnections: user.connections.length
      }
    });
  } catch (error) {
    console.error('Get connections error:', error);
    res.status(500).json({ message: 'Error fetching connections' });
  }
});

// Search users
router.get('/search', auth, async (req, res) => {
  try {
    const { query, interests, location, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const searchQuery = {
      _id: { $ne: req.user._id }, // Exclude current user
      status: 'active'
    };

    if (query) {
      searchQuery.$or = [
        { name: new RegExp(query, 'i') },
        { 'profile.bio': new RegExp(query, 'i') }
      ];
    }

    if (interests) {
      const interestArray = Array.isArray(interests) ? interests : [interests];
      searchQuery.interests = { $in: interestArray };
    }

    if (location) {
      searchQuery.$or = [
        { 'location.city': new RegExp(location, 'i') },
        { 'location.state': new RegExp(location, 'i') }
      ];
    }

    const [users, totalCount] = await Promise.all([
      User.find(searchQuery)
        .select('name profile.avatar profile.bio location interests stats.eventsCreated profile.nicheScore')
        .skip(skip)
        .limit(parseInt(limit)),
      User.countDocuments(searchQuery)
    ]);

    // Add connection status for each user
    const enrichedUsers = users.map(user => {
      const isConnected = req.user.connections.some(
        conn => conn.user.toString() === user._id.toString()
      );

      return {
        ...user.toObject(),
        isConnected,
        commonInterests: req.user.interests.filter(interest => 
          user.interests.includes(interest)
        )
      };
    });

    res.json({
      users: enrichedUsers,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalUsers: totalCount
      }
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ message: 'Error searching users' });
  }
});

// Get user statistics
router.get('/:id/stats', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('createdEvents', 'category nicheScore currentAttendees feedback.overallRating')
      .populate('attendedEvents.event', 'category feedback.overallRating');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Calculate detailed statistics
    const stats = {
      profile: {
        nicheScore: user.profile.nicheScore,
        memberSince: user.createdAt,
        location: `${user.location.city}, ${user.location.state}`
      },
      events: {
        created: user.stats.eventsCreated,
        attended: user.stats.eventsAttended,
        averageRating: user.stats.averageEventRating
      },
      community: {
        connections: user.stats.connectionsMade,
        impactScore: user.stats.communityImpactScore
      },
      categories: calculateUserCategoryStats(user),
      achievements: generateUserAchievements(user)
    };

    res.json(stats);
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ message: 'Error fetching user statistics' });
  }
});

// Helper functions
function calculateCompatibilityScore(user1, user2) {
  const commonInterests = user1.interests.filter(interest => 
    user2.interests.includes(interest)
  );
  
  const interestScore = (commonInterests.length / Math.max(user1.interests.length, user2.interests.length)) * 100;
  
  // Location proximity bonus
  const locationBonus = (user1.location.city === user2.location.city) ? 20 : 0;
  
  // Activity level similarity
  const activityDiff = Math.abs(user1.stats.eventsCreated - user2.stats.eventsCreated);
  const activityScore = Math.max(0, 20 - activityDiff);
  
  return Math.round(interestScore + locationBonus + activityScore);
}

function calculateUserCategoryStats(user) {
  const categoryStats = {};
  
  // Analyze created events
  user.createdEvents.forEach(event => {
    if (!categoryStats[event.category]) {
      categoryStats[event.category] = {
        created: 0,
        attended: 0,
        avgNicheScore: 0,
        avgRating: 0
      };
    }
    categoryStats[event.category].created++;
    categoryStats[event.category].avgNicheScore += event.nicheScore;
    if (event.feedback.overallRating > 0) {
      categoryStats[event.category].avgRating += event.feedback.overallRating;
    }
  });

  // Analyze attended events
  user.attendedEvents.forEach(attendance => {
    if (attendance.event && attendance.event.category) {
      const category = attendance.event.category;
      if (!categoryStats[category]) {
        categoryStats[category] = {
          created: 0,
          attended: 0,
          avgNicheScore: 0,
          avgRating: 0
        };
      }
      categoryStats[category].attended++;
    }
  });

  // Calculate averages
  Object.keys(categoryStats).forEach(category => {
    const stats = categoryStats[category];
    if (stats.created > 0) {
      stats.avgNicheScore = Math.round(stats.avgNicheScore / stats.created);
      stats.avgRating = stats.avgRating / stats.created;
    }
  });

  return categoryStats;
}

function generateUserAchievements(user) {
  const achievements = [];

  // Event creation achievements
  if (user.stats.eventsCreated >= 1) {
    achievements.push({
      title: 'Event Organizer',
      description: 'Created your first event',
      category: 'organizer',
      earnedAt: user.createdAt
    });
  }

  if (user.stats.eventsCreated >= 5) {
    achievements.push({
      title: 'Community Builder',
      description: 'Organized 5 events',
      category: 'organizer'
    });
  }

  // Attendance achievements
  if (user.stats.eventsAttended >= 3) {
    achievements.push({
      title: 'Active Participant',
      description: 'Attended 3 events',
      category: 'participant'
    });
  }

  // Niche score achievements
  if (user.profile.nicheScore >= 80) {
    achievements.push({
      title: 'Niche Master',
      description: 'Achieved 80+ niche score',
      category: 'expertise'
    });
  }

  // Connection achievements
  if (user.stats.connectionsMade >= 5) {
    achievements.push({
      title: 'Social Connector',
      description: 'Made 5 connections',
      category: 'social'
    });
  }

  // Interest diversity
  if (user.interests.length >= 5) {
    achievements.push({
      title: 'Renaissance Explorer',
      description: 'Interested in 5+ categories',
      category: 'exploration'
    });
  }

  return achievements;
}

module.exports = router;