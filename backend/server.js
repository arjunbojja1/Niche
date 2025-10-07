const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
require('dotenv').config();

const app = express();

// Import routes
const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const userRoutes = require('./routes/users');
const analyticsRoutes = require('./routes/analytics');
const categoryRoutes = require('./routes/categories');

// Security middleware
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https:"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"]
    }
  }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 100 : 1000, // limit each IP to 100 requests per windowMs in production
  message: {
    error: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

app.use(limiter);

// Stricter rate limiting for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 auth requests per windowMs
  message: {
    error: 'Too many authentication attempts from this IP, please try again later.'
  },
  skip: (req, res) => {
    // Skip rate limiting for successful requests
    return res.statusCode < 400;
  }
});

// Compression middleware
app.use(compression());

// Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://niche-events.com', 'https://www.niche-events.com']
    : ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0'
  });
});

// API documentation endpoint
app.get('/api/docs', (req, res) => {
  res.json({
    title: 'Niche Events API',
    version: '1.0.0',
    description: 'AI-Powered Niche Event Discovery Platform API',
    endpoints: {
      auth: {
        'POST /api/auth/register': 'Register new user',
        'POST /api/auth/login': 'Login user',
        'GET /api/auth/me': 'Get current user profile',
        'POST /api/auth/refresh': 'Refresh JWT token',
        'POST /api/auth/logout': 'Logout user'
      },
      events: {
        'GET /api/events': 'Get all events with filtering',
        'GET /api/events/recommendations': 'Get personalized event recommendations',
        'GET /api/events/:id': 'Get single event by ID',
        'POST /api/events': 'Create new event',
        'POST /api/events/:id/join': 'Join/RSVP to event',
        'POST /api/events/:id/leave': 'Leave event',
        'POST /api/events/:id/save': 'Save/bookmark event',
        'DELETE /api/events/:id/save': 'Remove saved event',
        'POST /api/events/search': 'Advanced event search'
      },
      users: {
        'GET /api/users/:id': 'Get user profile',
        'PUT /api/users/profile': 'Update user profile',
        'GET /api/users/:id/events': 'Get user created events',
        'GET /api/users/:id/attended': 'Get user attended events',
        'GET /api/users/saved-events': 'Get user saved events',
        'GET /api/users/discover/similar': 'Find similar users',
        'POST /api/users/connect/:userId': 'Connect with user',
        'GET /api/users/connections': 'Get user connections',
        'GET /api/users/search': 'Search users',
        'GET /api/users/:id/stats': 'Get user statistics'
      },
      analytics: {
        'GET /api/analytics/global': 'Get global platform analytics',
        'GET /api/analytics/engagement': 'Get user engagement analytics',
        'GET /api/analytics/community': 'Get community insights',
        'GET /api/analytics/events/:eventId': 'Get event performance analytics'
      },
      categories: {
        'GET /api/categories': 'Get all niche categories with stats',
        'GET /api/categories/trending': 'Get trending categories',
        'GET /api/categories/recommendations': 'Get category recommendations for user'
      }
    },
    features: [
      'AI-Powered Event Recommendations',
      'Niche Score Algorithm',
      'Geospatial Event Discovery',
      'Advanced Analytics & Insights',
      'Social Connection System',
      'Real-time Engagement Tracking',
      'Category Trend Analysis',
      'User Achievement System'
    ]
  });
});

// Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/users', userRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/categories', categoryRoutes);

// Catch-all for undefined routes
app.get('/api/*', (req, res) => {
  res.status(404).json({
    error: 'API endpoint not found',
    message: `The endpoint ${req.originalUrl} does not exist`,
    availableEndpoints: '/api/docs'
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);

  // Mongoose validation error
  if (error.name === 'ValidationError') {
    const validationErrors = Object.values(error.errors).map(err => ({
      field: err.path,
      message: err.message
    }));
    
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Please check your input data',
      validationErrors
    });
  }

  // Mongoose duplicate key error
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue)[0];
    return res.status(400).json({
      error: 'Duplicate Entry',
      message: `${field} already exists`,
      field
    });
  }

  // JWT errors
  if (error.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: 'Invalid Token',
      message: 'Please provide a valid authentication token'
    });
  }

  if (error.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'Token Expired',
      message: 'Please refresh your authentication token'
    });
  }

  // MongoDB connection errors
  if (error.name === 'MongoError' || error.name === 'MongooseError') {
    return res.status(503).json({
      error: 'Database Error',
      message: 'Temporary database issue, please try again later'
    });
  }

  // Default error response
  res.status(error.status || 500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'production' 
      ? 'Something went wrong, please try again later'
      : error.message,
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

// Database connection
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/niche-events';
    
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      bufferCommands: false,
      bufferMaxEntries: 0
    };

    await mongoose.connect(mongoURI, options);
    
    console.log('✅ MongoDB Connected Successfully');
    console.log(`📊 Database: ${mongoose.connection.name}`);
    console.log(`🌐 Host: ${mongoose.connection.host}:${mongoose.connection.port}`);

    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconnected');
    });

  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    } else {
      console.log('⚠️ Running in development mode without database');
    }
  }
};

// Graceful shutdown
const gracefulShutdown = (signal) => {
  console.log(`\n🔄 Received ${signal}. Starting graceful shutdown...`);
  
  server.close(() => {
    console.log('📡 HTTP server closed');
    
    mongoose.connection.close(false, () => {
      console.log('🗄️ MongoDB connection closed');
      console.log('✅ Graceful shutdown completed');
      process.exit(0);
    });
  });

  // Force shutdown after 30 seconds
  setTimeout(() => {
    console.error('⚠️ Forcing shutdown after timeout');
    process.exit(1);
  }, 30000);
};

// Handle shutdown signals
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start server
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, async () => {
  console.log('\n🚀 Niche Events API Server Starting...');
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 Server running on port ${PORT}`);
  console.log(`📋 API Documentation: http://localhost:${PORT}/api/docs`);
  console.log(`❤️ Health Check: http://localhost:${PORT}/health`);
  
  // Connect to database
  await connectDB();
  
  console.log('\n✨ Niche Events API is ready to discover amazing niche communities!');
});

module.exports = app;