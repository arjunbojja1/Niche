import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Link,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  OutlinedInput,
  FormControlLabel,
  Checkbox,
  Stepper,
  Step,
  StepLabel,
  IconButton,
  InputAdornment,
  LinearProgress,
  CircularProgress,
  Fade,
} from '@mui/material';
import {
  Person,
  Email,
  Lock,
  LocationOn,
  Interests,
  Visibility,
  VisibilityOff,
  ArrowBack,
  ArrowForward,
  CheckCircle,
} from '@mui/icons-material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';

const Register = () => {
  const navigate = useNavigate();
  const { register, isAuthenticated, loading, error, clearError } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [formData, setFormData] = useState({
    // Step 1: Basic Info
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    age: '',
    
    // Step 2: Location
    city: '',
    state: '',
    zipCode: '',
    isNewToArea: false,
    movedDate: '',
    
    // Step 3: Interests
    interests: [],
  });

  const steps = ['Basic Info', 'Location', 'Interests'];

  const nicheCategories = [
    'indie-music', 'tabletop-games', 'board-games', 'vintage-collecting',
    'urban-sketching', 'fermentation', 'rare-books', 'analog-photography',
    'miniature-painting', 'origami', 'birdwatching', 'mushroom-foraging',
    'pottery', 'calligraphy', 'experimental-cooking', 'linguistics',
    'astronomy', 'geocaching', 'ukulele', 'knitting', 'soap-making',
    'terrarium-building', 'zine-making', 'letterpress', 'blacksmithing',
    'glassblowing', 'bookbinding', 'embroidery', 'woodworking', 'jewelry-making'
  ];

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  // Clear errors when form changes
  useEffect(() => {
    if (error) {
      clearError();
    }
  }, [formData, clearError]);

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear field-specific validation error
    if (validationErrors[field]) {
      setValidationErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  const handleInterestChange = (event) => {
    const value = event.target.value;
    handleChange('interests', typeof value === 'string' ? value.split(',') : value);
  };

  const formatCategory = (category) => {
    return category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const validateStep = (step) => {
    const errors = {};
    
    switch (step) {
      case 0:
        if (!formData.name.trim()) {
          errors.name = 'Name is required';
        } else if (formData.name.trim().length < 2) {
          errors.name = 'Name must be at least 2 characters';
        }
        
        if (!formData.email) {
          errors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
          errors.email = 'Email is invalid';
        }
        
        if (!formData.password) {
          errors.password = 'Password is required';
        } else if (formData.password.length < 6) {
          errors.password = 'Password must be at least 6 characters';
        }
        
        if (!formData.confirmPassword) {
          errors.confirmPassword = 'Please confirm your password';
        } else if (formData.password !== formData.confirmPassword) {
          errors.confirmPassword = 'Passwords do not match';
        }
        
        if (!formData.age) {
          errors.age = 'Age is required';
        } else if (formData.age < 15 || formData.age > 50) {
          errors.age = 'Age must be between 15 and 50 (our target demographic)';
        }
        break;
        
      case 1:
        if (!formData.city.trim()) {
          errors.city = 'City is required';
        }
        if (!formData.state.trim()) {
          errors.state = 'State is required';
        }
        if (!formData.zipCode.trim()) {
          errors.zipCode = 'ZIP code is required';
        } else if (!/^\d{5}(-\d{4})?$/.test(formData.zipCode)) {
          errors.zipCode = 'Invalid ZIP code format';
        }
        break;
        
      case 2:
        if (formData.interests.length === 0) {
          errors.interests = 'Please select at least one interest';
        } else if (formData.interests.length > 8) {
          errors.interests = 'Please select no more than 8 interests for better matching';
        }
        break;
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
    setValidationErrors({});
  };

  const handleSubmit = async () => {
    if (!validateStep(activeStep)) return;
    
    setIsSubmitting(true);
    
    try {
      const userData = {
        ...formData,
        age: parseInt(formData.age),
        location: {
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
        },
        profile: {
          isNewToArea: formData.isNewToArea,
          movedToAreaDate: formData.isNewToArea ? formData.movedDate : null,
        },
      };
      
      const result = await register(userData);
      if (result.success) {
        navigate('/');
      }
    } catch (err) {
      console.error('Registration error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStepProgress = () => {
    return ((activeStep + 1) / steps.length) * 100;
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Full Name"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  error={!!validationErrors.name}
                  helperText={validationErrors.name}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Person color="primary" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                  required
                  autoFocus
                />
              </Grid>
              
              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  label="Email Address"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  error={!!validationErrors.email}
                  helperText={validationErrors.email}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Email color="primary" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                  required
                />
              </Grid>
              
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Age"
                  type="number"
                  value={formData.age}
                  onChange={(e) => handleChange('age', parseInt(e.target.value))}
                  error={!!validationErrors.age}
                  helperText={validationErrors.age || "Ages 15-50"}
                  inputProps={{ min: 15, max: 50 }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                  required
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  error={!!validationErrors.password}
                  helperText={validationErrors.password}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock color="primary" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)}>
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                  required
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Confirm Password"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleChange('confirmPassword', e.target.value)}
                  error={!!validationErrors.confirmPassword}
                  helperText={validationErrors.confirmPassword}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                  required
                />
              </Grid>
            </Grid>
          </motion.div>
        );
        
      case 1:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="City"
                  value={formData.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                  error={!!validationErrors.city}
                  helperText={validationErrors.city}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LocationOn color="primary" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                  required
                />
              </Grid>
              
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  label="State"
                  value={formData.state}
                  onChange={(e) => handleChange('state', e.target.value)}
                  error={!!validationErrors.state}
                  helperText={validationErrors.state}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                  required
                />
              </Grid>
              
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  label="ZIP Code"
                  value={formData.zipCode}
                  onChange={(e) => handleChange('zipCode', e.target.value)}
                  error={!!validationErrors.zipCode}
                  helperText={validationErrors.zipCode}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                  required
                />
              </Grid>
              
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.isNewToArea}
                      onChange={(e) => handleChange('isNewToArea', e.target.checked)}
                      sx={{ color: 'primary.main' }}
                    />
                  }
                  label="I'm new to this area"
                />
              </Grid>
              
              {formData.isNewToArea && (
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="When did you move here?"
                    type="date"
                    value={formData.movedDate}
                    onChange={(e) => handleChange('movedDate', e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                  />
                </Grid>
              )}
            </Grid>
          </motion.div>
        );
        
      case 2:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Box>
              <Typography variant="h6" gutterBottom color="primary">
                What are your niche interests?
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Select 3-8 unique hobbies and activities you're passionate about. This helps us find perfect events for you!
              </Typography>
              
              <FormControl fullWidth sx={{ mb: 3 }} error={!!validationErrors.interests}>
                <InputLabel>Select Your Interests</InputLabel>
                <Select
                  multiple
                  value={formData.interests}
                  onChange={handleInterestChange}
                  input={<OutlinedInput label="Select Your Interests" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip
                          key={value}
                          label={formatCategory(value)}
                          size="small"
                          sx={{
                            background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                            color: 'white',
                            fontWeight: 600,
                          }}
                        />
                      ))}
                    </Box>
                  )}
                  sx={{ borderRadius: 3 }}
                >
                  {nicheCategories.map((category) => (
                    <MenuItem key={category} value={category}>
                      {formatCategory(category)}
                    </MenuItem>
                  ))}
                </Select>
                {validationErrors.interests && (
                  <Typography variant="caption" color="error" sx={{ mt: 1, ml: 2 }}>
                    {validationErrors.interests}
                  </Typography>
                )}
              </FormControl>
              
              <Typography variant="body2" color="text.secondary">
                Selected {formData.interests.length} interests {formData.interests.length > 0 && '🎯'}
              </Typography>
            </Box>
          </motion.div>
        );
        
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <Box sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <CircularProgress size={60} sx={{ color: 'white' }} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        pt: 10,
        pb: 4,
      }}
    >
      <Container maxWidth="md">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Paper
            elevation={24}
            sx={{
              p: 6,
              borderRadius: 4,
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
            }}
          >
            {/* Header */}
            <Box textAlign="center" mb={4}>
              <Box
                sx={{
                  width: 60,
                  height: 60,
                  borderRadius: '16px',
                  background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 3,
                  boxShadow: '0 8px 32px rgba(99, 102, 241, 0.3)',
                }}
              >
                <Typography variant="h4" fontWeight={800} color="white">
                  N
                </Typography>
              </Box>
              
              <Typography
                variant="h4"
                fontWeight={700}
                gutterBottom
                sx={{
                  background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Join Niche
              </Typography>
              
              <Typography variant="body1" color="text.secondary">
                Discover your perfect niche community in 3 simple steps
              </Typography>
            </Box>

            {/* Progress Bar */}
            <Box mb={4}>
              <LinearProgress
                variant="determinate"
                value={getStepProgress()}
                sx={{
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: 'rgba(99, 102, 241, 0.1)',
                  '& .MuiLinearProgress-bar': {
                    background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                    borderRadius: 4,
                  },
                }}
              />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1, textAlign: 'center' }}>
                Step {activeStep + 1} of {steps.length}: {steps[activeStep]}
              </Typography>
            </Box>

            {/* Stepper */}
            <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
              {steps.map((label, index) => (
                <Step key={label}>
                  <StepLabel
                    StepIconComponent={({ active, completed }) => (
                      <Box
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: completed || active 
                            ? 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)'
                            : '#e2e8f0',
                          color: completed || active ? 'white' : '#64748b',
                          fontWeight: 600,
                        }}
                      >
                        {completed ? <CheckCircle /> : index + 1}
                      </Box>
                    )}
                  >
                    {label}
                  </StepLabel>
                </Step>
              ))}
            </Stepper>

            {/* Error Alert */}
            <Fade in={!!error}>
              <Box mb={error ? 3 : 0}>
                {error && (
                  <Alert severity="error" sx={{ borderRadius: 2 }}>
                    {error}
                  </Alert>
                )}
              </Box>
            </Fade>

            {/* Step Content */}
            <Box sx={{ minHeight: 300, mb: 4 }}>
              <AnimatePresence mode="wait">
                {renderStepContent(activeStep)}
              </AnimatePresence>
            </Box>

            {/* Navigation */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Button
                disabled={activeStep === 0}
                onClick={handleBack}
                startIcon={<ArrowBack />}
                sx={{ fontWeight: 600 }}
              >
                Back
              </Button>
              
              {activeStep === steps.length - 1 ? (
                <Button
                  variant="contained"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  sx={{
                    fontWeight: 600,
                    px: 4,
                    background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                    },
                    '&:disabled': {
                      background: 'linear-gradient(135deg, #9ca3af 0%, #d1d5db 100%)',
                    },
                  }}
                >
                  {isSubmitting ? (
                    <Box display="flex" alignItems="center" gap={1}>
                      <CircularProgress size={20} color="inherit" />
                      Creating Account...
                    </Box>
                  ) : (
                    'Create Account'
                  )}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                  endIcon={<ArrowForward />}
                  sx={{
                    fontWeight: 600,
                    px: 4,
                    background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #4338ca 0%, #be185d 100%)',
                    },
                  }}
                >
                  Next
                </Button>
              )}
            </Box>

            {/* Footer */}
            <Box textAlign="center" mt={4}>
              <Typography variant="body2" color="text.secondary">
                Already have an account?{' '}
                <Link
                  component={RouterLink}
                  to="/login"
                  sx={{
                    color: 'primary.main',
                    textDecoration: 'none',
                    fontWeight: 600,
                    '&:hover': {
                      textDecoration: 'underline',
                    },
                  }}
                >
                  Sign in here
                </Link>
              </Typography>
            </Box>
          </Paper>
        </motion.div>
      </Container>
    </Box>
  );
};

export default Register;