const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  age: {
    type: Number,
    required: [true, 'Age is required'],
    min: [15, 'Age must be at least 15'],
    max: [50, 'Age cannot exceed 50']
  },
  location: {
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
        default: 0
      },
      lng: {
        type: Number,
        default: 0
      }
    }
  },
  interests: [{
    type: String,
    enum: [
      'indie-music', 'tabletop-games', 'board-games', 'vintage-collecting',
      'urban-sketching', 'fermentation', 'rare-books', 'analog-photography',
      'miniature-painting', 'origami', 'birdwatching', 'mushroom-foraging',
      'pottery', 'calligraphy', 'experimental-cooking', 'linguistics',
      'astronomy', 'geocaching', 'ukulele', 'knitting', 'soap-making',
      'terrarium-building', 'zine-making', 'letterpress', 'blacksmithing',
      'glassblowing', 'bookbinding', 'embroidery', 'woodworking', 'jewelry-making'
    ]
  }],
  profile: {
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
      default: ''
    },
    avatar: {
      type: String,
      default: ''
    },
    isNewToArea: {
      type: Boolean,
      default: false
    },
    movedToAreaDate: {
      type: Date
    },
    nicheScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    socialLinks: {
      instagram: String,
      twitter: String,
      linkedin: String,
      website: String
    }
  },
  stats: {
    eventsCreated: {
      type: Number,
      default: 0
    },
    eventsAttended: {
      type: Number,
      default: 0
    },
    connectionsMade: {
      type: Number,
      default: 0
    },
    communityImpactScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    averageEventRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    }
  },
  preferences: {
    emailNotifications: {
      type: Boolean,
      default: true
    },
    eventRecommendations: {
      type: Boolean,
      default: true
    },
    newEventAlerts: {
      type: Boolean,
      default: true
    },
    communityUpdates: {
      type: Boolean,
      default: false
    }
  },
  createdEvents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event'
  }],
  attendedEvents: [{
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event'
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
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    review: String
  }],
  savedEvents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event'
  }],
  connections: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    connectedAt: {
      type: Date,
      default: Date.now
    },
    connectionType: {
      type: String,
      enum: ['met-at-event', 'mutual-interest', 'organizer-attendee'],
      default: 'mutual-interest'
    }
  }],
  blockedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  passwordResetToken: String,
  passwordResetExpires: Date,
  lastLoginAt: Date,
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: Date,
  isAdmin: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['active', 'suspended', 'deleted'],
    default: 'active'
  }
}, {
  timestamps: true,
  toJSON: { 
    virtuals: true,
    transform: function(doc, ret) {
      delete ret.password;
      delete ret.passwordResetToken;
      delete ret.passwordResetExpires;
      delete ret.verificationToken;
      return ret;
    }
  },
  toObject: { virtuals: true }
});

// Indexes for performance
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ 'location.coordinates': '2dsphere' });
userSchema.index({ interests: 1 });
userSchema.index({ createdAt: 1 });
userSchema.index({ 'location.city': 1, 'location.state': 1 });

// Virtual for account lock status
userSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  // Only hash password if it's modified
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

// Method to handle failed login attempts
userSchema.methods.incLoginAttempts = async function() {
  // If we have a previous lock that has expired, restart at 1
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $unset: { lockUntil: 1 },
      $set: { loginAttempts: 1 }
    });
  }
  
  const updates = { $inc: { loginAttempts: 1 } };
  
  // If we're not locked and attempts reach max, lock account
  if (this.loginAttempts + 1 >= 5 && !this.isLocked) {
    updates.$set = { lockUntil: Date.now() + 2 * 60 * 60 * 1000 }; // 2 hours
  }
  
  return this.updateOne(updates);
};

// Method to reset login attempts
userSchema.methods.resetLoginAttempts = async function() {
  return this.updateOne({
    $unset: { loginAttempts: 1, lockUntil: 1 }
  });
};

// Method to calculate niche score based on interests and activity
userSchema.methods.calculateNicheScore = function() {
  const baseScore = 30;
  const interestBonus = Math.min(this.interests.length * 8, 40); // Max 40 points for interests
  const activityBonus = Math.min(this.stats.eventsCreated * 3 + this.stats.eventsAttended * 2, 30); // Max 30 points
  
  return Math.min(baseScore + interestBonus + activityBonus, 100);
};

// Method to update user stats
userSchema.methods.updateStats = async function(type, value = 1) {
  const updates = {};
  
  switch (type) {
    case 'event_created':
      updates['stats.eventsCreated'] = this.stats.eventsCreated + value;
      break;
    case 'event_attended':
      updates['stats.eventsAttended'] = this.stats.eventsAttended + value;
      break;
    case 'connection_made':
      updates['stats.connectionsMade'] = this.stats.connectionsMade + value;
      break;
  }
  
  // Recalculate niche score
  updates['profile.nicheScore'] = this.calculateNicheScore();
  
  return this.updateOne({ $set: updates });
};

// Static method to find users with similar interests
userSchema.statics.findSimilarUsers = function(userId, interests, location, limit = 10) {
  return this.find({
    _id: { $ne: userId },
    interests: { $in: interests },
    'location.city': location.city,
    'location.state': location.state,
    status: 'active'
  })
  .select('name profile.avatar profile.bio interests location')
  .limit(limit);
};

// Static method for geospatial queries
userSchema.statics.findNearby = function(coordinates, maxDistance = 40000) { // 40km default
  return this.find({
    'location.coordinates': {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [coordinates.lng, coordinates.lat]
        },
        $maxDistance: maxDistance
      }
    },
    status: 'active'
  });
};

module.exports = mongoose.model('User', userSchema);