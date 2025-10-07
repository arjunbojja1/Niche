const express = require('express');
const router = express.Router();
const { auth, adminAuth } = require('../middleware/auth');
const User = require('../models/User');
const Event = require('../models/Event');

// Get global platform analytics (public stats)
router.get('/global', async (req, res) => {
  try {
    const [
      totalUsers,
      totalEvents,
      totalConnections,
      activeUsers,
      upcomingEvents,
      categoriesStats
    ] = await Promise.all([
      User.countDocuments({ status: 'active' }),
      Event.countDocuments({ status: 'published' }),
      User.aggregate([
        { $unwind: '$connections' },
        { $count: 'totalConnections' }
      ]),
      User.countDocuments({ 
        lastActivityAt: { 
          $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
        }
      }),
      Event.countDocuments({ 
        status: 'published',
        'dateTime.start': { $gte: new Date() }
      }),
      Event.aggregate([
        { $match: { status: 'published' } },
        { $group: { 
          _id: '$category', 
          count: { $sum: 1 },
          avgNicheScore: { $avg: '$nicheScore' },
          totalAttendees: { $sum: '$currentAttendees' }
        }},
        { $sort: { count: -1 } },
        { $limit: 10 }
      ])
    ]);

    // Calculate growth metrics
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const [newUsersThisMonth, newEventsThisMonth] = await Promise.all([
      User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      Event.countDocuments({ createdAt: { $gte: thirtyDaysAgo } })
    ]);

    const analytics = {
      overview: {
        totalUsers,
        totalEvents,
        totalConnections: totalConnections[0]?.totalConnections || 0,
        activeUsers,
        upcomingEvents
      },
      growth: {
        newUsersThisMonth,
        newEventsThisMonth,
        userGrowthRate: totalUsers > 0 ? ((newUsersThisMonth / totalUsers) * 100).toFixed(2) : 0,
        eventGrowthRate: totalEvents > 0 ? ((newEventsThisMonth / totalEvents) * 100).toFixed(2) : 0
      },
      categories: categoriesStats,
      engagement: {
        avgEventsPerUser: totalUsers > 0 ? (totalEvents / totalUsers).toFixed(2) : 0,
        avgConnectionsPerUser: totalUsers > 0 ? ((totalConnections[0]?.totalConnections || 0) / totalUsers).toFixed(2) : 0
      },
      timestamp: new Date().toISOString()
    };

    res.json(analytics);
  } catch (error) {
    console.error('Global analytics error:', error);
    res.status(500).json({ message: 'Error fetching global analytics' });
  }
});

// Get user engagement analytics (admin only)
router.get('/engagement', adminAuth, async (req, res) => {
  try {
    const { timeframe = '30d' } = req.query;
    
    let startDate;
    switch (timeframe) {
      case '7d':
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    }

    const [
      dailyActiveUsers,
      eventCreationTrends,
      userRetention,
      topOrganizers,
      engagementByCategory
    ] = await Promise.all([
      // Daily active users
      User.aggregate([
        {
          $match: {
            lastActivityAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$lastActivityAt'
              }
            },
            activeUsers: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),

      // Event creation trends
      Event.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate },
            status: 'published'
          }
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$createdAt'
              }
            },
            eventsCreated: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),

      // User retention (users who created account and are still active)
      User.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: null,
            totalNewUsers: { $sum: 1 },
            activeNewUsers: {
              $sum: {
                $cond: [
                  { $gte: ['$lastActivityAt', startDate] },
                  1,
                  0
                ]
              }
            }
          }
        }
      ]),

      // Top event organizers
      User.aggregate([
        {
          $match: {
            'stats.eventsCreated': { $gt: 0 }
          }
        },
        {
          $project: {
            name: 1,
            eventsCreated: '$stats.eventsCreated',
            averageRating: '$stats.averageEventRating',
            totalAttendees: '$stats.totalAttendeesAttracted'
          }
        },
        { $sort: { eventsCreated: -1 } },
        { $limit: 10 }
      ]),

      // Engagement by category
      Event.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate },
            status: 'published'
          }
        },
        {
          $group: {
            _id: '$category',
            totalEvents: { $sum: 1 },
            totalAttendees: { $sum: '$currentAttendees' },
            avgNicheScore: { $avg: '$nicheScore' },
            avgRating: { $avg: '$feedback.overallRating' }
          }
        },
        { $sort: { totalEvents: -1 } }
      ])
    ]);

    const retentionRate = userRetention[0] ? 
      ((userRetention[0].activeNewUsers / userRetention[0].totalNewUsers) * 100).toFixed(2) : 0;

    const analytics = {
      timeframe,
      dailyActiveUsers,
      eventCreationTrends,
      userRetention: {
        totalNewUsers: userRetention[0]?.totalNewUsers || 0,
        activeNewUsers: userRetention[0]?.activeNewUsers || 0,
        retentionRate: `${retentionRate}%`
      },
      topOrganizers,
      engagementByCategory,
      generatedAt: new Date().toISOString()
    };

    res.json(analytics);
  } catch (error) {
    console.error('Engagement analytics error:', error);
    res.status(500).json({ message: 'Error fetching engagement analytics' });
  }
});

// Get community insights
router.get('/community', auth, async (req, res) => {
  try {
    const user = req.user;
    
    const [
      localCommunityStats,
      userInterestTrends,
      connectionAnalytics,
      recommendedUsers,
      popularEventsInArea
    ] = await Promise.all([
      // Local community stats (same city)
      User.aggregate([
        {
          $match: {
            'location.city': user.location.city,
            'location.state': user.location.state,
            status: 'active'
          }
        },
        {
          $group: {
            _id: null,
            totalLocalUsers: { $sum: 1 },
            avgNicheScore: { $avg: '$profile.nicheScore' },
            topInterests: { $push: '$interests' }
          }
        }
      ]),

      // Interest trends for user's interests
      Event.aggregate([
        {
          $match: {
            category: { $in: user.interests },
            status: 'published',
            createdAt: { $gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) }
          }
        },
        {
          $group: {
            _id: '$category',
            eventCount: { $sum: 1 },
            avgAttendees: { $avg: '$currentAttendees' },
            avgNicheScore: { $avg: '$nicheScore' }
          }
        },
        { $sort: { eventCount: -1 } }
      ]),

      // Connection analytics
      User.findById(user._id)
        .populate('connections.user', 'interests location profile.nicheScore')
        .select('connections'),

      // Recommended users based on ML-like scoring
      User.findSimilarUsers(user._id, user.interests, user.location, 5),

      // Popular events in user's area
      Event.find({
        'location.city': user.location.city,
        'location.state': user.location.state,
        status: 'published',
        'dateTime.start': { $gte: new Date() }
      })
      .sort({ currentAttendees: -1, nicheScore: -1 })
      .limit(10)
      .populate('organizer', 'name profile.avatar')
    ]);

    // Analyze connection patterns
    const connectionInsights = analyzeConnections(connectionAnalytics?.connections || []);

    // Calculate interest trend scores
    const interestTrendScores = userInterestTrends.map(trend => ({
      ...trend,
      trendScore: calculateTrendScore(trend.eventCount, trend.avgAttendees, trend.avgNicheScore)
    }));

    const insights = {
      localCommunity: {
        totalUsers: localCommunityStats[0]?.totalLocalUsers || 0,
        averageNicheScore: localCommunityStats[0]?.avgNicheScore || 0,
        location: `${user.location.city}, ${user.location.state}`
      },
      userInterestTrends: interestTrendScores,
      connectionInsights,
      recommendations: {
        users: recommendedUsers,
        events: popularEventsInArea
      },
      personalStats: {
        nicheScore: user.profile.nicheScore,
        connectionsCount: user.connections.length,
        eventsCreated: user.stats.eventsCreated,
        eventsAttended: user.stats.eventsAttended
      },
      generatedAt: new Date().toISOString()
    };

    res.json(insights);
  } catch (error) {
    console.error('Community insights error:', error);
    res.status(500).json({ message: 'Error fetching community insights' });
  }
});

// Get event performance analytics
router.get('/events/:eventId', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId)
      .populate('organizer', 'name profile.avatar')
      .populate('attendees.user', 'name profile.avatar location interests');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if user is organizer or admin
    const isOrganizer = event.organizer._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin' || req.user.role === 'super_admin';

    if (!isOrganizer && !isAdmin) {
      return res.status(403).json({ message: 'Access denied. Only event organizers can view analytics.' });
    }

    // Calculate performance metrics
    const analytics = {
      overview: {
        title: event.title,
        status: event.status,
        category: event.category,
        nicheScore: event.nicheScore,
        created: event.createdAt,
        eventDate: event.dateTime.start
      },
      attendance: {
        current: event.currentAttendees,
        maximum: event.maxAttendees,
        fillRate: ((event.currentAttendees / event.maxAttendees) * 100).toFixed(1),
        waitlistCount: event.waitlist.length
      },
      engagement: {
        views: event.analytics.views,
        saves: event.analytics.saves,
        shares: event.analytics.shares,
        conversionRate: event.analytics.views > 0 ? 
          ((event.currentAttendees / event.analytics.views) * 100).toFixed(2) : 0
      },
      feedback: {
        ratingsCount: event.feedback.ratings.length,
        averageRating: event.feedback.overallRating,
        reviewsCount: event.feedback.reviews.length
      },
      demographics: analyzeAttendeeDemographics(event.attendees),
      timeline: generateEventTimeline(event),
      recommendations: generateEventRecommendations(event)
    };

    res.json(analytics);
  } catch (error) {
    console.error('Event analytics error:', error);
    res.status(500).json({ message: 'Error fetching event analytics' });
  }
});

// Helper functions
function analyzeConnections(connections) {
  if (!connections || connections.length === 0) {
    return {
      totalConnections: 0,
      connectionTypes: {},
      commonInterests: [],
      locationDistribution: {}
    };
  }

  const connectionTypes = {};
  const allInterests = [];
  const locations = {};

  connections.forEach(conn => {
    if (conn.user) {
      // Count connection types
      connectionTypes[conn.connectionType] = (connectionTypes[conn.connectionType] || 0) + 1;

      // Collect interests
      if (conn.user.interests) {
        allInterests.push(...conn.user.interests);
      }

      // Count locations
      if (conn.user.location) {
        const location = `${conn.user.location.city}, ${conn.user.location.state}`;
        locations[location] = (locations[location] || 0) + 1;
      }
    }
  });

  // Find most common interests
  const interestCounts = {};
  allInterests.forEach(interest => {
    interestCounts[interest] = (interestCounts[interest] || 0) + 1;
  });

  const commonInterests = Object.entries(interestCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([interest, count]) => ({ interest, count }));

  return {
    totalConnections: connections.length,
    connectionTypes,
    commonInterests,
    locationDistribution: locations
  };
}

function calculateTrendScore(eventCount, avgAttendees, avgNicheScore) {
  // Simple scoring algorithm
  const eventWeight = Math.min(eventCount / 10, 1) * 40; // Max 40 points
  const attendanceWeight = Math.min(avgAttendees / 20, 1) * 30; // Max 30 points
  const nicheWeight = (avgNicheScore / 100) * 30; // Max 30 points
  
  return Math.round(eventWeight + attendanceWeight + nicheWeight);
}

function analyzeAttendeeDemographics(attendees) {
  if (!attendees || attendees.length === 0) {
    return {
      totalAttendees: 0,
      ageGroups: {},
      locations: {},
      interests: {}
    };
  }

  const ageGroups = {};
  const locations = {};
  const interests = {};

  attendees.forEach(attendee => {
    if (attendee.user) {
      const user = attendee.user;

      // Age grouping
      if (user.age) {
        const ageGroup = getAgeGroup(user.age);
        ageGroups[ageGroup] = (ageGroups[ageGroup] || 0) + 1;
      }

      // Location grouping
      if (user.location) {
        const location = `${user.location.city}, ${user.location.state}`;
        locations[location] = (locations[location] || 0) + 1;
      }

      // Interest analysis
      if (user.interests) {
        user.interests.forEach(interest => {
          interests[interest] = (interests[interest] || 0) + 1;
        });
      }
    }
  });

  return {
    totalAttendees: attendees.length,
    ageGroups,
    locations,
    interests
  };
}

function getAgeGroup(age) {
  if (age < 20) return '15-19';
  if (age < 25) return '20-24';
  if (age < 30) return '25-29';
  if (age < 35) return '30-34';
  if (age < 40) return '35-39';
  if (age < 45) return '40-44';
  return '45+';
}

function generateEventTimeline(event) {
  const timeline = [
    {
      event: 'Event Created',
      date: event.createdAt,
      description: 'Event was created and published'
    }
  ];

  if (event.updatedAt && event.updatedAt.getTime() !== event.createdAt.getTime()) {
    timeline.push({
      event: 'Event Updated',
      date: event.updatedAt,
      description: 'Event details were modified'
    });
  }

  // Add milestone attendee counts
  const milestones = [10, 25, 50, 75, 100];
  milestones.forEach(milestone => {
    if (event.currentAttendees >= milestone) {
      timeline.push({
        event: `${milestone} Attendees`,
        date: new Date(), // In real app, you'd track when this milestone was reached
        description: `Event reached ${milestone} attendees`
      });
    }
  });

  return timeline.sort((a, b) => new Date(a.date) - new Date(b.date));
}

function generateEventRecommendations(event) {
  const recommendations = [];

  // Attendance rate recommendations
  const fillRate = (event.currentAttendees / event.maxAttendees) * 100;
  if (fillRate < 30) {
    recommendations.push({
      type: 'marketing',
      priority: 'high',
      title: 'Boost Event Promotion',
      description: 'Your event has low attendance. Consider promoting it more actively on social media or partnering with local organizations.'
    });
  }

  // Niche score recommendations
  if (event.nicheScore < 50) {
    recommendations.push({
      type: 'content',
      priority: 'medium',
      title: 'Enhance Event Uniqueness',
      description: 'Consider adding more unique elements to increase your niche score and attract more interested attendees.'
    });
  }

  // Timing recommendations
  const eventDate = new Date(event.dateTime.start);
  const now = new Date();
  const daysUntilEvent = Math.ceil((eventDate - now) / (1000 * 60 * 60 * 24));

  if (daysUntilEvent > 30 && fillRate < 20) {
    recommendations.push({
      type: 'timing',
      priority: 'low',
      title: 'Early Promotion Opportunity',
      description: 'You have plenty of time before the event. Start building anticipation with regular updates and teasers.'
    });
  }

  return recommendations;
}

module.exports = router;