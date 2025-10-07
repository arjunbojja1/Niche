const express = require('express');
const router = express.Router();
const { auth, adminAuth, optionalAuth } = require('../middleware/auth');
const Event = require('../models/Event');
const User = require('../models/User');

// Get all available categories with statistics
router.get('/', optionalAuth, async (req, res) => {
  try {
    const categories = [
      {
        id: 'art_design',
        name: 'Art & Design',
        description: 'Creative workshops, gallery exhibitions, design meetups',
        icon: '🎨',
        color: '#FF6B6B',
        subcategories: ['Painting', 'Photography', 'Graphic Design', 'Sculpture', 'Digital Art', 'Fashion Design']
      },
      {
        id: 'technology',
        name: 'Technology',
        description: 'Tech talks, coding bootcamps, startup pitches',
        icon: '💻',
        color: '#4ECDC4',
        subcategories: ['Web Development', 'Mobile Apps', 'AI/ML', 'Cybersecurity', 'Blockchain', 'DevOps']
      },
      {
        id: 'wellness_fitness',
        name: 'Wellness & Fitness',
        description: 'Yoga sessions, meditation groups, fitness classes',
        icon: '🧘‍♀️',
        color: '#45B7D1',
        subcategories: ['Yoga', 'Meditation', 'Martial Arts', 'Running', 'Cycling', 'Mental Health']
      },
      {
        id: 'food_drink',
        name: 'Food & Drink',
        description: 'Cooking classes, wine tastings, food festivals',
        icon: '🍽️',
        color: '#F7DC6F',
        subcategories: ['Cooking', 'Wine Tasting', 'Craft Beer', 'Vegan Food', 'Baking', 'Coffee Culture']
      },
      {
        id: 'music_entertainment',
        name: 'Music & Entertainment',
        description: 'Live performances, open mics, music production',
        icon: '🎵',
        color: '#BB8FCE',
        subcategories: ['Live Music', 'Open Mic', 'DJing', 'Music Production', 'Karaoke', 'Dance']
      },
      {
        id: 'learning_education',
        name: 'Learning & Education',
        description: 'Workshops, seminars, skill-building sessions',
        icon: '📚',
        color: '#85C1E9',
        subcategories: ['Language Learning', 'Professional Skills', 'Academic', 'Life Skills', 'Online Courses', 'Tutoring']
      },
      {
        id: 'outdoor_adventure',
        name: 'Outdoor & Adventure',
        description: 'Hiking, camping, outdoor sports, nature walks',
        icon: '🏔️',
        color: '#58D68D',
        subcategories: ['Hiking', 'Camping', 'Rock Climbing', 'Kayaking', 'Bird Watching', 'Photography Tours']
      },
      {
        id: 'networking_professional',
        name: 'Networking & Professional',
        description: 'Business meetups, career development, industry events',
        icon: '🤝',
        color: '#F8C471',
        subcategories: ['Business Networking', 'Career Development', 'Industry Meetups', 'Mentorship', 'Entrepreneurship', 'Leadership']
      },
      {
        id: 'social_community',
        name: 'Social & Community',
        description: 'Social gatherings, community service, cultural events',
        icon: '👥',
        color: '#EC7063',
        subcategories: ['Social Meetups', 'Volunteer Work', 'Cultural Events', 'Book Clubs', 'Game Nights', 'Charity Events']
      },
      {
        id: 'hobbies_crafts',
        name: 'Hobbies & Crafts',
        description: 'DIY workshops, hobby groups, craft sessions',
        icon: '✂️',
        color: '#A569BD',
        subcategories: ['DIY Projects', 'Knitting', 'Woodworking', 'Jewelry Making', 'Pottery', 'Gardening']
      },
      {
        id: 'sports_recreation',
        name: 'Sports & Recreation',
        description: 'Sports leagues, recreational activities, competitions',
        icon: '⚽',
        color: '#52C41A',
        subcategories: ['Soccer', 'Basketball', 'Tennis', 'Swimming', 'Golf', 'Volleyball']
      },
      {
        id: 'spiritual_mindfulness',
        name: 'Spiritual & Mindfulness',
        description: 'Meditation retreats, spiritual gatherings, mindfulness practices',
        icon: '🕯️',
        color: '#D4A574',
        subcategories: ['Meditation', 'Spiritual Discussion', 'Mindfulness', 'Prayer Groups', 'Philosophy', 'Personal Growth']
      }
    ];

    // Get statistics for each category if user is authenticated
    if (req.user) {
      const categoryStats = await Promise.all(
        categories.map(async (category) => {
          const [eventCount, userInterest, avgNicheScore, upcomingEvents] = await Promise.all([
            Event.countDocuments({ 
              category: category.id, 
              status: 'published' 
            }),
            User.countDocuments({ 
              interests: category.id, 
              status: 'active' 
            }),
            Event.aggregate([
              { $match: { category: category.id, status: 'published' } },
              { $group: { _id: null, avgScore: { $avg: '$nicheScore' } } }
            ]),
            Event.countDocuments({ 
              category: category.id, 
              status: 'published',
              'dateTime.start': { $gte: new Date() }
            })
          ]);

          return {
            ...category,
            stats: {
              totalEvents: eventCount,
              interestedUsers: userInterest,
              averageNicheScore: avgNicheScore[0]?.avgScore || 0,
              upcomingEvents,
              popularity: calculateCategoryPopularity(eventCount, userInterest)
            }
          };
        })
      );

      // Sort by popularity if user is authenticated
      const sortedCategories = categoryStats.sort((a, b) => 
        b.stats.popularity - a.stats.popularity
      );

      res.json({
        categories: sortedCategories,
        userRecommendations: await getCategoryRecommendations(req.user),
        trending: await getTrendingCategories()
      });
    } else {
      // Return basic categories without stats for unauthenticated users
      res.json({
        categories,
        trending: await getTrendingCategories()
      });
    }

  } catch (error) {
    console.error('Categories fetch error:', error);
    res.status(500).json({ message: 'Error fetching categories' });
  }
});

// Get detailed statistics for a specific category
router.get('/:categoryId/stats', optionalAuth, async (req, res) => {
  try {
    const { categoryId } = req.params;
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
      case '1y':
        startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    }

    const [
      totalEvents,
      recentEvents,
      topEvents,
      userEngagement,
      eventTrends,
      locationDistribution,
      organizerStats
    ] = await Promise.all([
      // Total events in category
      Event.countDocuments({ 
        category: categoryId, 
        status: 'published' 
      }),

      // Recent events in timeframe
      Event.countDocuments({ 
        category: categoryId, 
        status: 'published',
        createdAt: { $gte: startDate }
      }),

      // Top-rated events in category
      Event.find({ 
        category: categoryId, 
        status: 'published',
        'feedback.overallRating': { $gte: 4.0 }
      })
      .sort({ 'feedback.overallRating': -1, currentAttendees: -1 })
      .limit(5)
      .select('title organizer currentAttendees feedback.overallRating nicheScore')
      .populate('organizer', 'name profile.avatar'),

      // User engagement metrics
      User.aggregate([
        { $match: { interests: categoryId, status: 'active' } },
        {
          $group: {
            _id: null,
            totalUsers: { $sum: 1 },
            avgNicheScore: { $avg: '$profile.nicheScore' },
            activeUsers: {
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

      // Event creation trends over time
      Event.aggregate([
        {
          $match: {
            category: categoryId,
            status: 'published',
            createdAt: { $gte: startDate }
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
            eventsCreated: { $sum: 1 },
            totalAttendees: { $sum: '$currentAttendees' }
          }
        },
        { $sort: { _id: 1 } }
      ]),

      // Geographic distribution
      Event.aggregate([
        {
          $match: {
            category: categoryId,
            status: 'published',
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: {
              city: '$location.city',
              state: '$location.state'
            },
            eventCount: { $sum: 1 },
            totalAttendees: { $sum: '$currentAttendees' }
          }
        },
        { $sort: { eventCount: -1 } },
        { $limit: 10 }
      ]),

      // Top organizers in category
      Event.aggregate([
        {
          $match: {
            category: categoryId,
            status: 'published',
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: '$organizer',
            eventCount: { $sum: 1 },
            totalAttendees: { $sum: '$currentAttendees' },
            avgRating: { $avg: '$feedback.overallRating' },
            avgNicheScore: { $avg: '$nicheScore' }
          }
        },
        { $sort: { eventCount: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'organizer'
          }
        },
        { $unwind: '$organizer' },
        {
          $project: {
            organizerName: '$organizer.name',
            organizerAvatar: '$organizer.profile.avatar',
            eventCount: 1,
            totalAttendees: 1,
            avgRating: 1,
            avgNicheScore: 1
          }
        }
      ])
    ]);

    const stats = {
      overview: {
        categoryId,
        timeframe,
        totalEvents,
        recentEvents,
        growthRate: totalEvents > 0 ? ((recentEvents / totalEvents) * 100).toFixed(2) : 0
      },
      engagement: {
        totalInterestedUsers: userEngagement[0]?.totalUsers || 0,
        activeUsers: userEngagement[0]?.activeUsers || 0,
        averageUserNicheScore: userEngagement[0]?.avgNicheScore || 0,
        engagementRate: userEngagement[0]?.totalUsers > 0 ? 
          ((userEngagement[0]?.activeUsers / userEngagement[0]?.totalUsers) * 100).toFixed(2) : 0
      },
      topEvents,
      trends: eventTrends,
      geography: locationDistribution,
      topOrganizers: organizerStats,
      insights: generateCategoryInsights(categoryId, {
        totalEvents,
        recentEvents,
        userEngagement: userEngagement[0],
        trends: eventTrends
      })
    };

    res.json(stats);
  } catch (error) {
    console.error('Category stats error:', error);
    res.status(500).json({ message: 'Error fetching category statistics' });
  }
});

// Get personalized category recommendations for authenticated user
router.get('/recommendations/personalized', auth, async (req, res) => {
  try {
    const user = req.user;
    const recommendations = await getPersonalizedCategoryRecommendations(user);
    
    res.json({
      recommendations,
      basedOn: {
        currentInterests: user.interests,
        location: user.location,
        nicheScore: user.profile.nicheScore,
        activityLevel: user.stats.eventsAttended
      }
    });
  } catch (error) {
    console.error('Personalized recommendations error:', error);
    res.status(500).json({ message: 'Error fetching personalized recommendations' });
  }
});

// Get trending categories across platform
router.get('/trending/global', async (req, res) => {
  try {
    const { period = 'week' } = req.query;
    
    let startDate;
    switch (period) {
      case 'day':
        startDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
        break;
      case 'week':
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    }

    const trendingCategories = await Event.aggregate([
      {
        $match: {
          status: 'published',
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$category',
          eventCount: { $sum: 1 },
          totalAttendees: { $sum: '$currentAttendees' },
          avgNicheScore: { $avg: '$nicheScore' },
          uniqueOrganizers: { $addToSet: '$organizer' }
        }
      },
      {
        $addFields: {
          organizerCount: { $size: '$uniqueOrganizers' },
          trendScore: {
            $add: [
              { $multiply: ['$eventCount', 3] },
              { $multiply: ['$totalAttendees', 0.1] },
              { $multiply: ['$avgNicheScore', 0.5] },
              { $multiply: [{ $size: '$uniqueOrganizers' }, 2] }
            ]
          }
        }
      },
      { $sort: { trendScore: -1 } },
      { $limit: 10 }
    ]);

    // Add category metadata
    const enrichedTrending = trendingCategories.map(trend => {
      const categoryInfo = getCategoryInfo(trend._id);
      return {
        ...trend,
        categoryInfo,
        period
      };
    });

    res.json({
      trending: enrichedTrending,
      period,
      generatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Trending categories error:', error);
    res.status(500).json({ message: 'Error fetching trending categories' });
  }
});

// Admin route to manage categories
router.post('/manage', adminAuth, async (req, res) => {
  try {
    const { action, categoryId, data } = req.body;

    switch (action) {
      case 'add_subcategory':
        // In a real app, you'd store this in a database
        res.json({ 
          message: 'Subcategory added successfully',
          categoryId,
          subcategory: data.subcategory
        });
        break;

      case 'update_category':
        // Update category metadata
        res.json({ 
          message: 'Category updated successfully',
          categoryId,
          updates: data
        });
        break;

      case 'feature_category':
        // Feature category for promotional purposes
        res.json({ 
          message: 'Category featured successfully',
          categoryId
        });
        break;

      default:
        res.status(400).json({ message: 'Invalid action' });
    }
  } catch (error) {
    console.error('Category management error:', error);
    res.status(500).json({ message: 'Error managing categories' });
  }
});

// Helper functions
function calculateCategoryPopularity(eventCount, userInterest) {
  // Simple popularity algorithm
  const eventWeight = Math.min(eventCount / 100, 1) * 50;
  const userWeight = Math.min(userInterest / 1000, 1) * 50;
  return Math.round(eventWeight + userWeight);
}

async function getCategoryRecommendations(user) {
  try {
    // Get categories user hasn't shown interest in
    const unexploredCategories = await Event.aggregate([
      {
        $match: {
          category: { $nin: user.interests },
          status: 'published',
          'location.city': user.location.city
        }
      },
      {
        $group: {
          _id: '$category',
          eventCount: { $sum: 1 },
          avgNicheScore: { $avg: '$nicheScore' },
          totalAttendees: { $sum: '$currentAttendees' }
        }
      },
      {
        $addFields: {
          recommendationScore: {
            $add: [
              { $multiply: ['$eventCount', 2] },
              { $multiply: ['$avgNicheScore', 0.3] },
              { $multiply: ['$totalAttendees', 0.1] }
            ]
          }
        }
      },
      { $sort: { recommendationScore: -1 } },
      { $limit: 3 }
    ]);

    return unexploredCategories.map(cat => ({
      categoryId: cat._id,
      categoryInfo: getCategoryInfo(cat._id),
      reason: 'Popular in your area',
      score: cat.recommendationScore
    }));
  } catch (error) {
    console.error('Error getting category recommendations:', error);
    return [];
  }
}

async function getTrendingCategories() {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    
    const trending = await Event.aggregate([
      {
        $match: {
          status: 'published',
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: '$category',
          recentEvents: { $sum: 1 },
          totalAttendees: { $sum: '$currentAttendees' }
        }
      },
      { $sort: { recentEvents: -1, totalAttendees: -1 } },
      { $limit: 5 }
    ]);

    return trending.map(trend => ({
      categoryId: trend._id,
      categoryInfo: getCategoryInfo(trend._id),
      recentEvents: trend.recentEvents,
      totalAttendees: trend.totalAttendees
    }));
  } catch (error) {
    console.error('Error getting trending categories:', error);
    return [];
  }
}

async function getPersonalizedCategoryRecommendations(user) {
  // Advanced ML-like recommendation algorithm
  const recommendations = [];

  try {
    // Get similar users' interests
    const similarUsers = await User.findSimilarUsers(
      user._id, 
      user.interests, 
      user.location, 
      10
    );

    const similarUserInterests = {};
    similarUsers.forEach(similarUser => {
      similarUser.interests.forEach(interest => {
        if (!user.interests.includes(interest)) {
          similarUserInterests[interest] = (similarUserInterests[interest] || 0) + 1;
        }
      });
    });

    // Score based on similar user preferences
    Object.entries(similarUserInterests)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .forEach(([categoryId, count]) => {
        recommendations.push({
          categoryId,
          categoryInfo: getCategoryInfo(categoryId),
          reason: `${count} similar users are interested in this`,
          type: 'collaborative_filtering',
          score: count * 10
        });
      });

    // Add location-based recommendations
    const localPopular = await Event.aggregate([
      {
        $match: {
          'location.city': user.location.city,
          'location.state': user.location.state,
          category: { $nin: user.interests },
          status: 'published'
        }
      },
      {
        $group: {
          _id: '$category',
          eventCount: { $sum: 1 },
          avgAttendees: { $avg: '$currentAttendees' }
        }
      },
      { $sort: { eventCount: -1 } },
      { $limit: 2 }
    ]);

    localPopular.forEach(category => {
      recommendations.push({
        categoryId: category._id,
        categoryInfo: getCategoryInfo(category._id),
        reason: `Popular in ${user.location.city}`,
        type: 'location_based',
        score: category.eventCount * 5
      });
    });

    return recommendations.sort((a, b) => b.score - a.score);

  } catch (error) {
    console.error('Error getting personalized recommendations:', error);
    return [];
  }
}

function getCategoryInfo(categoryId) {
  const categories = {
    'art_design': { name: 'Art & Design', icon: '🎨', color: '#FF6B6B' },
    'technology': { name: 'Technology', icon: '💻', color: '#4ECDC4' },
    'wellness_fitness': { name: 'Wellness & Fitness', icon: '🧘‍♀️', color: '#45B7D1' },
    'food_drink': { name: 'Food & Drink', icon: '🍽️', color: '#F7DC6F' },
    'music_entertainment': { name: 'Music & Entertainment', icon: '🎵', color: '#BB8FCE' },
    'learning_education': { name: 'Learning & Education', icon: '📚', color: '#85C1E9' },
    'outdoor_adventure': { name: 'Outdoor & Adventure', icon: '🏔️', color: '#58D68D' },
    'networking_professional': { name: 'Networking & Professional', icon: '🤝', color: '#F8C471' },
    'social_community': { name: 'Social & Community', icon: '👥', color: '#EC7063' },
    'hobbies_crafts': { name: 'Hobbies & Crafts', icon: '✂️', color: '#A569BD' },
    'sports_recreation': { name: 'Sports & Recreation', icon: '⚽', color: '#52C41A' },
    'spiritual_mindfulness': { name: 'Spiritual & Mindfulness', icon: '🕯️', color: '#D4A574' }
  };

  return categories[categoryId] || { name: 'Unknown', icon: '❓', color: '#999999' };
}

function generateCategoryInsights(categoryId, data) {
  const insights = [];

  // Growth insights
  if (data.totalEvents > 0) {
    const growthRate = (data.recentEvents / data.totalEvents) * 100;
    if (growthRate > 20) {
      insights.push({
        type: 'growth',
        level: 'positive',
        message: `${getCategoryInfo(categoryId).name} is experiencing rapid growth with ${growthRate.toFixed(1)}% of events created recently.`
      });
    } else if (growthRate < 5) {
      insights.push({
        type: 'growth',
        level: 'neutral',
        message: `${getCategoryInfo(categoryId).name} has steady activity with consistent event creation.`
      });
    }
  }

  // Engagement insights
  if (data.userEngagement) {
    const engagementRate = (data.userEngagement.activeUsers / data.userEngagement.totalUsers) * 100;
    if (engagementRate > 70) {
      insights.push({
        type: 'engagement',
        level: 'positive',
        message: `High user engagement in this category with ${engagementRate.toFixed(1)}% of interested users actively participating.`
      });
    }
  }

  // Trend insights
  if (data.trends && data.trends.length > 0) {
    const recentTrend = data.trends.slice(-7); // Last 7 data points
    const isIncreasing = recentTrend.every((point, i) => 
      i === 0 || point.eventsCreated >= recentTrend[i-1].eventsCreated
    );

    if (isIncreasing) {
      insights.push({
        type: 'trend',
        level: 'positive',
        message: 'Event creation in this category is on an upward trend.'
      });
    }
  }

  return insights;
}

module.exports = router;