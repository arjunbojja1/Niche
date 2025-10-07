const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'niche_secret_key_2024';

// Authentication middleware - requires valid JWT token
const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        message: 'Access denied. No token provided.',
        code: 'NO_TOKEN'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Get user from database
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ 
        message: 'Token is valid but user not found.',
        code: 'USER_NOT_FOUND'
      });
    }

    // Check if account is active
    if (user.status !== 'active') {
      return res.status(403).json({ 
        message: 'Account is not active.',
        code: 'ACCOUNT_INACTIVE'
      });
    }

    // Check if account is locked
    if (user.isLocked) {
      return res.status(423).json({ 
        message: 'Account is temporarily locked.',
        code: 'ACCOUNT_LOCKED'
      });
    }

    // Attach user to request object
    req.user = user;
    next();

  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        message: 'Invalid token.',
        code: 'INVALID_TOKEN'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        message: 'Token has expired.',
        code: 'TOKEN_EXPIRED'
      });
    }

    console.error('Auth middleware error:', error);
    res.status(500).json({ 
      message: 'Authentication error.',
      code: 'AUTH_ERROR'
    });
  }
};

// Optional authentication middleware - doesn't require token but adds user if present
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      // No token provided, continue without user
      req.user = null;
      return next();
    }

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Get user from database
    const user = await User.findById(decoded.userId).select('-password');
    
    if (user && user.status === 'active' && !user.isLocked) {
      req.user = user;
    } else {
      req.user = null;
    }

    next();

  } catch (error) {
    // If token is invalid or expired, continue without user
    req.user = null;
    next();
  }
};

// Admin authorization middleware
const adminAuth = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        message: 'Authentication required.',
        code: 'AUTH_REQUIRED'
      });
    }

    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({ 
        message: 'Admin access required.',
        code: 'ADMIN_REQUIRED'
      });
    }

    next();

  } catch (error) {
    console.error('Admin auth middleware error:', error);
    res.status(500).json({ 
      message: 'Authorization error.',
      code: 'AUTH_ERROR'
    });
  }
};

// Rate limiting middleware for specific actions
const createRateLimiter = (windowMs, maxRequests, message) => {
  const requests = new Map();

  return (req, res, next) => {
    const userId = req.user?._id?.toString() || req.ip;
    const now = Date.now();
    const windowStart = now - windowMs;

    // Clean old requests
    if (requests.has(userId)) {
      const userRequests = requests.get(userId).filter(time => time > windowStart);
      requests.set(userId, userRequests);
    }

    const userRequests = requests.get(userId) || [];

    if (userRequests.length >= maxRequests) {
      return res.status(429).json({
        message: message || 'Too many requests. Please try again later.',
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter: Math.ceil(windowMs / 1000)
      });
    }

    // Add current request
    userRequests.push(now);
    requests.set(userId, userRequests);

    next();
  };
};

// Ownership verification middleware
const verifyOwnership = (resourceModel, resourceParam = 'id', ownerField = 'organizer') => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          message: 'Authentication required.',
          code: 'AUTH_REQUIRED'
        });
      }

      const resourceId = req.params[resourceParam];
      const resource = await resourceModel.findById(resourceId);

      if (!resource) {
        return res.status(404).json({ 
          message: 'Resource not found.',
          code: 'RESOURCE_NOT_FOUND'
        });
      }

      // Check if user owns the resource or is admin
      const isOwner = resource[ownerField].toString() === req.user._id.toString();
      const isAdmin = req.user.role === 'admin' || req.user.role === 'super_admin';

      if (!isOwner && !isAdmin) {
        return res.status(403).json({ 
          message: 'Access denied. You do not own this resource.',
          code: 'OWNERSHIP_REQUIRED'
        });
      }

      // Attach resource to request for use in route handler
      req.resource = resource;
      next();

    } catch (error) {
      console.error('Ownership verification error:', error);
      res.status(500).json({ 
        message: 'Authorization error.',
        code: 'AUTH_ERROR'
      });
    }
  };
};

// Request validation middleware
const validateRequest = (validationRules) => {
  return (req, res, next) => {
    const errors = [];

    validationRules.forEach(rule => {
      const { field, required, type, min, max, enum: enumValues, custom } = rule;
      const value = req.body[field];

      // Check required fields
      if (required && (value === undefined || value === null || value === '')) {
        errors.push({
          field,
          message: `${field} is required`,
          code: 'FIELD_REQUIRED'
        });
        return;
      }

      // Skip further validation if field is not required and empty
      if (!required && (value === undefined || value === null || value === '')) {
        return;
      }

      // Type validation
      if (type && typeof value !== type) {
        errors.push({
          field,
          message: `${field} must be of type ${type}`,
          code: 'INVALID_TYPE'
        });
      }

      // Min/Max validation for strings and numbers
      if (min !== undefined) {
        if (type === 'string' && value.length < min) {
          errors.push({
            field,
            message: `${field} must be at least ${min} characters long`,
            code: 'MIN_LENGTH'
          });
        } else if (type === 'number' && value < min) {
          errors.push({
            field,
            message: `${field} must be at least ${min}`,
            code: 'MIN_VALUE'
          });
        }
      }

      if (max !== undefined) {
        if (type === 'string' && value.length > max) {
          errors.push({
            field,
            message: `${field} cannot exceed ${max} characters`,
            code: 'MAX_LENGTH'
          });
        } else if (type === 'number' && value > max) {
          errors.push({
            field,
            message: `${field} cannot exceed ${max}`,
            code: 'MAX_VALUE'
          });
        }
      }

      // Enum validation
      if (enumValues && !enumValues.includes(value)) {
        errors.push({
          field,
          message: `${field} must be one of: ${enumValues.join(', ')}`,
          code: 'INVALID_ENUM'
        });
      }

      // Custom validation
      if (custom && typeof custom === 'function') {
        const customError = custom(value);
        if (customError) {
          errors.push({
            field,
            message: customError,
            code: 'CUSTOM_VALIDATION'
          });
        }
      }
    });

    if (errors.length > 0) {
      return res.status(400).json({
        message: 'Validation failed',
        errors,
        code: 'VALIDATION_ERROR'
      });
    }

    next();
  };
};

// Activity logging middleware
const logActivity = (actionType) => {
  return async (req, res, next) => {
    const originalSend = res.send;
    
    res.send = function(data) {
      // Log successful actions (status codes 200-299)
      if (res.statusCode >= 200 && res.statusCode < 300 && req.user) {
        // In a real app, you'd save this to an activity log collection
        console.log(`Activity: ${req.user.name} (${req.user._id}) performed ${actionType} at ${new Date().toISOString()}`);
        
        // Update user's last activity
        req.user.lastActivityAt = new Date();
        req.user.save().catch(err => console.error('Error updating last activity:', err));
      }
      
      originalSend.call(this, data);
    };

    next();
  };
};

// Content Security middleware
const sanitizeInput = (req, res, next) => {
  // Basic XSS protection by escaping HTML characters
  const escapeHtml = (text) => {
    if (typeof text !== 'string') return text;
    
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    
    return text.replace(/[&<>"']/g, (m) => map[m]);
  };

  const sanitizeObject = (obj) => {
    if (typeof obj === 'string') {
      return escapeHtml(obj.trim());
    }
    
    if (Array.isArray(obj)) {
      return obj.map(sanitizeObject);
    }
    
    if (obj && typeof obj === 'object') {
      const sanitized = {};
      Object.keys(obj).forEach(key => {
        sanitized[key] = sanitizeObject(obj[key]);
      });
      return sanitized;
    }
    
    return obj;
  };

  // Sanitize request body
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }

  // Sanitize query parameters
  if (req.query) {
    req.query = sanitizeObject(req.query);
  }

  next();
};

module.exports = {
  auth,
  optionalAuth,
  adminAuth,
  createRateLimiter,
  verifyOwnership,
  validateRequest,
  logActivity,
  sanitizeInput
};