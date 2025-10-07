const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Event description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'indie-music', 'tabletop-games', 'board-games', 'vintage-collecting',
      'urban-sketching', 'fermentation', 'rare-books', 'analog-photography',
      'miniature-painting', 'origami', 'birdwatching', 'mushroom-foraging',
      'pottery', 'calligraphy', 'experimental-cooking', 'linguistics',
      'astronomy', 'geocaching', 'ukulele', 'knitting', 'soap-making',
      'terrarium-building', 'zine-making', 'letterpress', 'blacksmithing',
      'glassblowing', 'bookbinding', 'embroidery', 'woodworking', 'jewelry-making'
    ]
  },
  subcategory: {
    type: String,
    maxlength: [50, 'Subcategory cannot exceed 50 characters']
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  location: {
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true
    },
    zipCode: {
      type: String,
      required: [true, 'ZIP code is required'],
      match: [/^\d{5}(-\d{4})?$/, 'Please enter a valid ZIP code']
    },
    coordinates: {
      lat: {
        type: Number,
        required: true
      },
      lng: {
        type: Number,
        required: true
      }
    }
  },
  dateTime: {
    start: {
      type: Date,
      required: [true, 'Start date and time is required'],
      validate: {
        validator: function(value) {
          return value > new Date();
        },
        message: 'Event start time must be in the future'
      }
    },
    end: {
      type: Date,
      validate: {
        validator: function(value) {
          return !value || value > this.dateTime.start;
        },
        message: 'End time must be after start time'
      }
    },
    timezone: {
      type: String,
      default: 'America/New_York'
    }
  },
  attendees: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    rsvpStatus: {
      type: String,
      enum: ['going', 'maybe', 'not-going'],
      default: 'going'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    checkInTime: Date,
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    review: {
      type: String,
      maxlength: [500, 'Review cannot exceed 500 characters']
    }
  }],
  maxAttendees: {
    type: Number,
    required: [true, 'Maximum attendees is required'],
    min: [3, 'Minimum 3 attendees required'],
    max: [50, 'Maximum 50 attendees allowed for niche events']
  },
  currentAttendees: {
    type: Number,
    default: 0,
    min: 0
  },
  pricing: {
    isFree: {
      type: Boolean,
      default: true
    },
    price: {
      type: Number,
      default: 0,
      min: 0,
      max: [25, 'Keep prices low for niche events (max $25)']
    },
    currency: {
      type: String,
      default: 'USD'
    },
    refundPolicy: {
      type: String,
      enum: ['full-refund', 'partial-refund', 'no-refund'],
      default: 'full-refund'
    }
  },
  tags: [{
    type: String,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  skillLevel: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'all-levels'],
    default: 'all-levels'
  },
  requirements: {
    bringOwnSupplies: {
      type: Boolean,
      default: false
    },
    ageRestriction: {
      min: {
        type: Number,
        min: 15,
        max: 50
      },
      max: {
        type: Number,
        min: 15,
        max: 50
      }
    },
    prerequisites: [String],
    whatToBring: [String],
    whatToExpect: [String]
  },
  media: {
    coverImage: {
      type: String,
      default: ''
    },
    gallery: [String],
    videoUrl: String
  },
  nicheScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    default: 50
  },
  engagement: {
    views: {
      type: Number,
      default: 0
    },
    bookmarks: {
      type: Number,
      default: 0
    },
    shares: {
      type: Number,
      default: 0
    },
    clickThroughRate: {
      type: Number,
      default: 0
    }
  },
  analytics: {
    predictedAttendance: {
      type: Number,
      default: 0
    },
    interestAlignment: {
      type: Number,
      default: 0
    },
    locationScore: {
      type: Number,
      default: 0
    },
    timingScore: {
      type: Number,
      default: 0
    }
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'cancelled', 'completed', 'archived'],
    default: 'draft'
  },
  visibility: {
    type: String,
    enum: ['public', 'private', 'invite-only'],
    default: 'public'
  },
  features: {
    allowWaitlist: {
      type: Boolean,
      default: true
    },
    enableChat: {
      type: Boolean,
      default: false
    },
    requireApproval: {
      type: Boolean,
      default: false
    },
    sendReminders: {
      type: Boolean,
      default: true
    }
  },
  feedback: {
    overallRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    totalReviews: {
      type: Number,
      default: 0
    },
    wouldRecommend: {
      type: Number,
      default: 0
    }
  },
  recurringEvent: {
    isRecurring: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['weekly', 'biweekly', 'monthly', 'custom']
    },
    endDate: Date,
    parentEvent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event'
    }
  },
  waitlist: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    joinedWaitlistAt: {
      type: Date,
      default: Date.now
    },
    priority: {
      type: Number,
      default: 0
    }
  }],
  collaborators: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['co-organizer', 'assistant', 'moderator'],
      default: 'assistant'
    },
    permissions: [String]
  }],
  cancellationReason: String,
  lastUpdatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance and geospatial queries
eventSchema.index({ 'location.coordinates': '2dsphere' });
eventSchema.index({ category: 1, nicheScore: -1 });
eventSchema.index({ 'dateTime.start': 1 });
eventSchema.index({ organizer: 1 });
eventSchema.index({ tags: 1 });
eventSchema.index({ status: 1, visibility: 1 });
eventSchema.index({ 'location.city': 1, 'location.state': 1 });
eventSchema.index({ 
  title: 'text', 
  description: 'text', 
  tags: 'text' 
}, {
  weights: {
    title: 10,
    tags: 5,
    description: 1
  }
});

// Virtual for attendance rate
eventSchema.virtual('attendanceRate').get(function() {
  return this.maxAttendees > 0 ? (this.currentAttendees / this.maxAttendees) * 100 : 0;
});

// Virtual for is full
eventSchema.virtual('isFull').get(function() {
  return this.currentAttendees >= this.maxAttendees;
});

// Virtual for spots remaining
eventSchema.virtual('spotsRemaining').get(function() {
  return Math.max(0, this.maxAttendees - this.currentAttendees);
});

// Virtual for is upcoming
eventSchema.virtual('isUpcoming').get(function() {
  return this.dateTime.start > new Date();
});

// Virtual for duration in hours
eventSchema.virtual('durationHours').get(function() {
  if (this.dateTime.end) {
    return (this.dateTime.end - this.dateTime.start) / (1000 * 60 * 60);
  }
  return null;
});

// Pre-save middleware to update currentAttendees
eventSchema.pre('save', function(next) {
  if (this.isModified('attendees')) {
    this.currentAttendees = this.attendees.filter(
      attendee => attendee.rsvpStatus === 'going'
    ).length;
  }
  next();
});

// Method to add attendee
eventSchema.methods.addAttendee = async function(userId, rsvpStatus = 'going') {
  // Check if user already attending
  const existingAttendee = this.attendees.find(
    attendee => attendee.user.toString() === userId.toString()
  );
  
  if (existingAttendee) {
    existingAttendee.rsvpStatus = rsvpStatus;
  } else {
    if (this.isFull && rsvpStatus === 'going') {
      throw new Error('Event is full');
    }
    this.attendees.push({ user: userId, rsvpStatus });
  }
  
  return this.save();
};

// Method to remove attendee
eventSchema.methods.removeAttendee = async function(userId) {
  this.attendees = this.attendees.filter(
    attendee => attendee.user.toString() !== userId.toString()
  );
  return this.save();
};

// Method to calculate niche score
eventSchema.methods.calculateNicheScore = function() {
  let score = 50; // Base score

  // Category rarity (40% weight)
  const rarityScores = {
    'miniature-painting': 30,
    'fermentation': 35,
    'urban-sketching': 25,
    'board-games': 15,
    'origami': 28,
    'blacksmithing': 40,
    'glassblowing': 38,
    'mushroom-foraging': 35,
    'letterpress': 32,
    'bookbinding': 30
  };
  score += (rarityScores[this.category] || 20);

  // Group size bonus (smaller = more niche)
  if (this.maxAttendees <= 8) score += 15;
  else if (this.maxAttendees <= 12) score += 10;
  else if (this.maxAttendees <= 20) score += 5;

  // Price point analysis
  if (this.pricing.isFree) score += 10;
  else if (this.pricing.price <= 10) score += 8;
  else if (this.pricing.price <= 20) score += 5;

  // Skill level specificity
  if (this.skillLevel === 'advanced') score += 10;
  else if (this.skillLevel === 'intermediate') score += 5;

  // Requirements specificity
  if (this.requirements.prerequisites.length > 0) score += 5;
  if (this.requirements.bringOwnSupplies) score += 3;

  return Math.min(Math.max(score, 0), 100);
};

// Method to update engagement metrics
eventSchema.methods.incrementView = async function() {
  return this.updateOne({ $inc: { 'engagement.views': 1 } });
};

eventSchema.methods.incrementBookmark = async function() {
  return this.updateOne({ $inc: { 'engagement.bookmarks': 1 } });
};

eventSchema.methods.incrementShare = async function() {
  return this.updateOne({ $inc: { 'engagement.shares': 1 } });
};

// Static method to find nearby events
eventSchema.statics.findNearby = function(coordinates, maxDistance = 40000, category = null) {
  const query = {
    'location.coordinates': {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [coordinates.lng, coordinates.lat]
        },
        $maxDistance: maxDistance
      }
    },
    'dateTime.start': { $gte: new Date() },
    status: 'published'
  };

  if (category) {
    query.category = category;
  }

  return this.find(query)
    .populate('organizer', 'name profile.avatar')
    .sort({ 'dateTime.start': 1 });
};

// Static method to find recommended events for user
eventSchema.statics.findRecommendedForUser = function(user, limit = 10) {
  return this.find({
    category: { $in: user.interests },
    'location.city': user.location.city,
    'location.state': user.location.state,
    'dateTime.start': { $gte: new Date() },
    status: 'published',
    organizer: { $ne: user._id }
  })
  .populate('organizer', 'name profile.avatar')
  .sort({ nicheScore: -1, 'dateTime.start': 1 })
  .limit(limit);
};

// Static method for advanced search
eventSchema.statics.advancedSearch = function(filters) {
  const query = {
    status: 'published',
    'dateTime.start': { $gte: new Date() }
  };

  if (filters.category) query.category = filters.category;
  if (filters.skillLevel) query.skillLevel = filters.skillLevel;
  if (filters.isFree !== undefined) query['pricing.isFree'] = filters.isFree;
  if (filters.maxPrice) query['pricing.price'] = { $lte: filters.maxPrice };
  if (filters.minNicheScore) query.nicheScore = { $gte: filters.minNicheScore };
  if (filters.tags && filters.tags.length > 0) query.tags = { $in: filters.tags };

  if (filters.location) {
    query['location.city'] = new RegExp(filters.location, 'i');
  }

  if (filters.dateRange) {
    query['dateTime.start'] = {
      $gte: new Date(filters.dateRange.start),
      $lte: new Date(filters.dateRange.end)
    };
  }

  return this.find(query)
    .populate('organizer', 'name profile.avatar')
    .sort({ nicheScore: -1, 'dateTime.start': 1 });
};

module.exports = mongoose.model('Event', eventSchema);