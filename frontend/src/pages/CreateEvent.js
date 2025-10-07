import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Stepper,
  Step,
  StepLabel,
  Alert,
  Slider,
  Switch,
  FormControlLabel,
  Autocomplete,
  IconButton,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Paper,
  Divider,
  CircularProgress,
  LinearProgress,
} from '@mui/material';
import {
  ArrowBack,
  ArrowForward,
  LocationOn,
  CalendarToday,
  People,
  AttachMoney,
  Category,
  AutoAwesome,
  Psychology,
  Analytics,
  TrendingUp,
  Group,
  Timeline,
  Insights,
  CheckCircle,
  Info,
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const CreateEvent = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [eventData, setEventData] = useState({
    title: '',
    description: '',
    category: '',
    venue: '',
    address: '',
    city: 'Austin',
    state: 'TX',
    zipCode: '',
    date: new Date(),
    maxAttendees: 10,
    price: 0,
    isFree: true,
    tags: [],
    requirements: '',
    whatToExpect: '',
    whatToBring: '',
  });
  const [nicheScore, setNicheScore] = useState(0);
  const [predictedAttendance, setPredictedAttendance] = useState(0);
  const [similarUsers, setSimilarUsers] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);

  const steps = [
    'Basic Information',
    'Event Details',
    'Location & Logistics',
    'AI Analysis & Preview'
  ];

  const nicheCategories = [
    'indie-music', 'tabletop-games', 'board-games', 'vintage-collecting',
    'urban-sketching', 'fermentation', 'rare-books', 'analog-photography',
    'miniature-painting', 'origami', 'birdwatching', 'mushroom-foraging',
    'pottery', 'calligraphy', 'experimental-cooking', 'linguistics',
    'astronomy', 'geocaching', 'ukulele', 'knitting', 'soap-making',
    'terrarium-building', 'zine-making', 'letterpress', 'permaculture',
    'blacksmithing', 'glassblowing', 'woodworking', 'jewelry-making'
  ];

  const suggestedTags = [
    'beginner-friendly', 'advanced', 'hands-on', 'educational', 'social',
    'collaborative', 'competitive', 'relaxing', 'creative', 'technical',
    'outdoor', 'indoor', 'family-friendly', 'adults-only', 'BYOB',
    'materials-included', 'community-building', 'skill-sharing'
  ];

  const sampleSimilarUsers = [
    { id: 1, name: 'Sarah Chen', avatar: 'SC', interests: ['miniature-painting', 'board-games'], compatibility: 95 },
    { id: 2, name: 'Miguel Torres', avatar: 'MT', interests: ['urban-sketching', 'photography'], compatibility: 87 },
    { id: 3, name: 'Dr. Kim Liu', avatar: 'KL', interests: ['fermentation', 'experimental-cooking'], compatibility: 92 },
    { id: 4, name: 'Alex Rivera', avatar: 'AR', interests: ['board-games', 'pottery'], compatibility: 89 },
  ];

  // Helper function to format date for datetime-local input
  const formatDateTimeLocal = (date) => {
    const d = new Date(date);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  };

  // Helper function to parse datetime-local input
  const parseDateTimeLocal = (dateString) => {
    return new Date(dateString);
  };

  // AI-powered niche scoring algorithm
  const calculateNicheScore = () => {
    setIsAnalyzing(true);
    
    setTimeout(() => {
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
        'mushroom-foraging': 35
      };
      score += (rarityScores[eventData.category] || 20);
      
      // Group size bonus (smaller = more niche)
      if (eventData.maxAttendees <= 8) score += 15;
      else if (eventData.maxAttendees <= 12) score += 10;
      else if (eventData.maxAttendees <= 20) score += 5;
      
      // Price point analysis
      if (eventData.price > 0 && eventData.price < 50) score += 10;
      else if (eventData.price >= 50) score += 15;
      
      // Specialized tags
      const nicheKeywords = ['advanced', 'technical', 'specialized', 'master', 'expert'];
      const hasNicheKeywords = nicheKeywords.some(keyword => 
        eventData.description.toLowerCase().includes(keyword) ||
        eventData.title.toLowerCase().includes(keyword)
      );
      if (hasNicheKeywords) score += 10;
      
      // Location bonus (unique venues)
      const uniqueVenues = ['studio', 'workshop', 'lab', 'forge', 'gallery'];
      const hasUniqueVenue = uniqueVenues.some(venue => 
        eventData.venue.toLowerCase().includes(venue)
      );
      if (hasUniqueVenue) score += 5;
      
      const finalScore = Math.min(Math.max(score, 0), 100);
      setNicheScore(finalScore);
      
      // Calculate predicted attendance based on niche score and group size
      const attendanceRate = finalScore > 85 ? 0.9 : finalScore > 70 ? 0.75 : 0.6;
      setPredictedAttendance(Math.round(eventData.maxAttendees * attendanceRate));
      
      // Find similar users
      setSimilarUsers(sampleSimilarUsers.slice(0, 3));
      
      setIsAnalyzing(false);
      setAnalysisComplete(true);
    }, 2000);
  };

  const formatCategory = (category) => {
    return category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const handleNext = () => {
    if (activeStep === steps.length - 2) {
      calculateNicheScore();
    }
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleInputChange = (field, value) => {
    setEventData(prev => ({
      ...prev,
      [field]: value
    }));
    
    if (field === 'isFree') {
      setEventData(prev => ({
        ...prev,
        price: value ? 0 : prev.price
      }));
    }
  };

  const handleTagsChange = (event, newValue) => {
    setEventData(prev => ({
      ...prev,
      tags: newValue
    }));
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Event Title"
                  value={eventData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="e.g., Miniature Painting Workshop for Beginners"
                  sx={{ mb: 2 }}
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  multiline
                  rows={4}
                  value={eventData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Describe what makes your event unique and engaging..."
                  sx={{ mb: 2 }}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={eventData.category}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                    label="Category"
                  >
                    {nicheCategories.map((category) => (
                      <MenuItem key={category} value={category}>
                        {formatCategory(category)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Autocomplete
                  multiple
                  options={suggestedTags}
                  value={eventData.tags}
                  onChange={handleTagsChange}
                  renderTags={(value, getTagProps) =>
                    value.map((option, index) => (
                      <Chip
                        variant="outlined"
                        label={formatCategory(option)}
                        {...getTagProps({ index })}
                        key={index}
                      />
                    ))
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Tags"
                      placeholder="Add relevant tags..."
                    />
                  )}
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
            transition={{ duration: 0.5 }}
          >
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Event Date & Time"
                  type="datetime-local"
                  value={formatDateTimeLocal(eventData.date)}
                  onChange={(e) => handleInputChange('date', parseDateTimeLocal(e.target.value))}
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Box>
                  <Typography gutterBottom>
                    Maximum Attendees: {eventData.maxAttendees}
                  </Typography>
                  <Slider
                    value={eventData.maxAttendees}
                    onChange={(e, value) => handleInputChange('maxAttendees', value)}
                    min={3}
                    max={50}
                    marks={[
                      { value: 3, label: '3' },
                      { value: 8, label: '8' },
                      { value: 15, label: '15' },
                      { value: 30, label: '30' },
                      { value: 50, label: '50' },
                    ]}
                    valueLabelDisplay="auto"
                  />
                  <Typography variant="body2" color="text.secondary">
                    Smaller groups often have higher niche scores
                  </Typography>
                </Box>
              </Grid>
              
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={eventData.isFree}
                      onChange={(e) => handleInputChange('isFree', e.target.checked)}
                    />
                  }
                  label="Free Event"
                />
              </Grid>
              
              {!eventData.isFree && (
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Price ($)"
                    type="number"
                    value={eventData.price}
                    onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
                    InputProps={{
                      startAdornment: <AttachMoney />,
                    }}
                  />
                </Grid>
              )}
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="What to Expect"
                  multiline
                  rows={3}
                  value={eventData.whatToExpect}
                  onChange={(e) => handleInputChange('whatToExpect', e.target.value)}
                  placeholder="What will participants learn or experience?"
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="What to Bring (Optional)"
                  multiline
                  rows={2}
                  value={eventData.whatToBring}
                  onChange={(e) => handleInputChange('whatToBring', e.target.value)}
                  placeholder="Any materials or items participants should bring"
                />
              </Grid>
            </Grid>
          </motion.div>
        );

      case 2:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Venue Name"
                  value={eventData.venue}
                  onChange={(e) => handleInputChange('venue', e.target.value)}
                  placeholder="e.g., Community Art Studio, Maker Space, etc."
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Address"
                  value={eventData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="Street address"
                />
              </Grid>
              
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="City"
                  value={eventData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                />
              </Grid>
              
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="State"
                  value={eventData.state}
                  onChange={(e) => handleInputChange('state', e.target.value)}
                />
              </Grid>
              
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="ZIP Code"
                  value={eventData.zipCode}
                  onChange={(e) => handleInputChange('zipCode', e.target.value)}
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Special Requirements (Optional)"
                  multiline
                  rows={2}
                  value={eventData.requirements}
                  onChange={(e) => handleInputChange('requirements', e.target.value)}
                  placeholder="Age restrictions, skill level, health considerations, etc."
                />
              </Grid>
            </Grid>
          </motion.div>
        );

      case 3:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Box>
              {isAnalyzing ? (
                <Box textAlign="center" py={8}>
                  <CircularProgress size={80} sx={{ mb: 3 }} />
                  <Typography variant="h5" fontWeight={600} gutterBottom>
                    AI is Analyzing Your Event...
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Calculating niche score, predicting attendance, and finding similar users
                  </Typography>
                </Box>
              ) : analysisComplete ? (
                <Grid container spacing={4}>
                  {/* Niche Score Card */}
                  <Grid item xs={12} md={4}>
                    <Card
                      sx={{
                        borderRadius: 4,
                        background: `linear-gradient(135deg, ${nicheScore > 85 ? '#22c55e' : nicheScore > 70 ? '#f59e0b' : '#6366f1'} 0%, ${nicheScore > 85 ? '#16a34a' : nicheScore > 70 ? '#d97706' : '#4338ca'} 100%)`,
                        color: 'white',
                        textAlign: 'center',
                      }}
                    >
                      <CardContent>
                        <Psychology sx={{ fontSize: '3rem', mb: 2 }} />
                        <Typography variant="h3" fontWeight={800}>
                          {nicheScore}%
                        </Typography>
                        <Typography variant="h6" fontWeight={600}>
                          Niche Score
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 1, opacity: 0.9 }}>
                          {nicheScore > 85 ? 'Highly Niche' : nicheScore > 70 ? 'Moderately Niche' : 'Broadly Appealing'}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>

                  {/* Predicted Attendance */}
                  <Grid item xs={12} md={4}>
                    <Card sx={{ borderRadius: 4, textAlign: 'center' }}>
                      <CardContent>
                        <TrendingUp sx={{ fontSize: '3rem', color: 'primary.main', mb: 2 }} />
                        <Typography variant="h3" fontWeight={800} color="primary">
                          {predictedAttendance}
                        </Typography>
                        <Typography variant="h6" fontWeight={600}>
                          Predicted Attendees
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                          Out of {eventData.maxAttendees} max
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={(predictedAttendance / eventData.maxAttendees) * 100}
                          sx={{ mt: 2, height: 8, borderRadius: 4 }}
                        />
                      </CardContent>
                    </Card>
                  </Grid>

                  {/* Revenue Estimate */}
                  <Grid item xs={12} md={4}>
                    <Card sx={{ borderRadius: 4, textAlign: 'center' }}>
                      <CardContent>
                        <AttachMoney sx={{ fontSize: '3rem', color: 'success.main', mb: 2 }} />
                        <Typography variant="h3" fontWeight={800} color="success.main">
                          ${eventData.isFree ? 0 : (predictedAttendance * eventData.price)}
                        </Typography>
                        <Typography variant="h6" fontWeight={600}>
                          Est. Revenue
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                          {eventData.isFree ? 'Free Event' : `$${eventData.price} per person`}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>

                  {/* Event Preview */}
                  <Grid item xs={12} md={8}>
                    <Card sx={{ borderRadius: 4 }}>
                      <CardContent>
                        <Typography variant="h5" fontWeight={700} gutterBottom>
                          Event Preview
                        </Typography>
                        
                        <Box mb={3}>
                          <Typography variant="h4" fontWeight={700} gutterBottom>
                            {eventData.title}
                          </Typography>
                          <Box display="flex" gap={1} mb={2}>
                            <Chip
                              label={`${nicheScore}% Niche`}
                              color={nicheScore > 85 ? 'success' : nicheScore > 70 ? 'warning' : 'primary'}
                            />
                            <Chip label={formatCategory(eventData.category)} variant="outlined" />
                            {eventData.tags.slice(0, 2).map((tag) => (
                              <Chip key={tag} label={formatCategory(tag)} size="small" variant="outlined" />
                            ))}
                          </Box>
                          <Typography variant="body1" paragraph>
                            {eventData.description}
                          </Typography>
                        </Box>

                        <Grid container spacing={2}>
                          <Grid item xs={12} sm={6}>
                            <Box display="flex" alignItems="center" mb={1}>
                              <CalendarToday sx={{ mr: 1, color: 'primary.main' }} />
                              <Typography>
                                {eventData.date.toLocaleDateString()} at {eventData.date.toLocaleTimeString()}
                              </Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Box display="flex" alignItems="center" mb={1}>
                              <LocationOn sx={{ mr: 1, color: 'primary.main' }} />
                              <Typography>
                                {eventData.venue}, {eventData.city}
                              </Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Box display="flex" alignItems="center" mb={1}>
                              <People sx={{ mr: 1, color: 'primary.main' }} />
                              <Typography>
                                Max {eventData.maxAttendees} attendees
                              </Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Box display="flex" alignItems="center" mb={1}>
                              <AttachMoney sx={{ mr: 1, color: 'primary.main' }} />
                              <Typography>
                                {eventData.isFree ? 'Free' : `$${eventData.price}`}
                              </Typography>
                            </Box>
                          </Grid>
                        </Grid>
                      </CardContent>
                    </Card>
                  </Grid>

                  {/* Similar Users */}
                  <Grid item xs={12} md={4}>
                    <Card sx={{ borderRadius: 4 }}>
                      <CardContent>
                        <Box display="flex" alignItems="center" mb={2}>
                          <Group sx={{ mr: 1, color: 'primary.main' }} />
                          <Typography variant="h6" fontWeight={600}>
                            Likely Attendees
                          </Typography>
                        </Box>
                        
                        <List sx={{ p: 0 }}>
                          {similarUsers.map((user) => (
                            <ListItem key={user.id} sx={{ px: 0 }}>
                              <ListItemAvatar>
                                <Avatar
                                  sx={{
                                    background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                                  }}
                                >
                                  {user.avatar}
                                </Avatar>
                              </ListItemAvatar>
                              <ListItemText
                                primary={user.name}
                                secondary={
                                  <Box>
                                    <Typography variant="body2" color="text.secondary">
                                      {user.compatibility}% match
                                    </Typography>
                                    <Box display="flex" gap={0.5}>
                                      {user.interests.slice(0, 2).map((interest) => (
                                        <Chip
                                          key={interest}
                                          label={formatCategory(interest)}
                                          size="small"
                                          variant="outlined"
                                          sx={{ fontSize: '0.7rem', height: 20 }}
                                        />
                                      ))}
                                    </Box>
                                  </Box>
                                }
                              />
                            </ListItem>
                          ))}
                        </List>
                      </CardContent>
                    </Card>
                  </Grid>

                  {/* AI Insights */}
                  <Grid item xs={12}>
                    <Alert
                      icon={<AutoAwesome />}
                      severity="info"
                      sx={{
                        borderRadius: 3,
                        '& .MuiAlert-icon': {
                          color: '#6366f1',
                        },
                      }}
                    >
                      <Typography variant="h6" fontWeight={600} gutterBottom>
                        AI Insights & Recommendations
                      </Typography>
                      <Typography variant="body2">
                        • Your event has a <strong>{nicheScore}% niche score</strong> - perfect for building close-knit communities
                        <br />
                        • Predicted <strong>{Math.round((predictedAttendance / eventData.maxAttendees) * 100)}% attendance rate</strong> based on similar events
                        <br />
                        • Consider adding materials-included tag to increase appeal
                        <br />
                        • Your pricing is {eventData.isFree ? 'accessible for all participants' : 'competitive for this category'}
                      </Typography>
                    </Alert>
                  </Grid>
                </Grid>
              ) : (
                <Box textAlign="center" py={4}>
                  <Typography variant="h5" fontWeight={600} gutterBottom>
                    Ready to Analyze Your Event
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Click "Next" to get AI-powered insights about your event
                  </Typography>
                </Box>
              )}
            </Box>
          </motion.div>
        );

      default:
        return 'Unknown step';
    }
  };

  return (
    <Box sx={{ pt: 10, pb: 4, background: 'linear-gradient(to bottom, #f8fafc 0%, #e2e8f0 100%)' }}>
      <Container maxWidth="lg">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Header */}
          <Box textAlign="center" mb={6}>
            <Typography variant="h2" fontWeight={800} gutterBottom>
              Create Your Niche Event
            </Typography>
            <Typography variant="h5" color="text.secondary">
              AI-powered tools to help you build the perfect community gathering
            </Typography>
          </Box>

          {/* Stepper */}
          <Card sx={{ mb: 4, borderRadius: 4 }}>
            <CardContent sx={{ p: 4 }}>
              <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                {steps.map((label) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>

              {/* Step Content */}
              <Box sx={{ minHeight: 400 }}>
                {renderStepContent(activeStep)}
              </Box>

              {/* Navigation */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button
                  disabled={activeStep === 0}
                  onClick={handleBack}
                  startIcon={<ArrowBack />}
                  sx={{ fontWeight: 600 }}
                >
                  Back
                </Button>
                
                <Box>
                  {activeStep === steps.length - 1 ? (
                    <Button
                      variant="contained"
                      size="large"
                      startIcon={<CheckCircle />}
                      sx={{
                        background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                        fontWeight: 600,
                        px: 4,
                      }}
                    >
                      Publish Event
                    </Button>
                  ) : (
                    <Button
                      variant="contained"
                      onClick={handleNext}
                      endIcon={<ArrowForward />}
                      disabled={
                        (activeStep === 0 && (!eventData.title || !eventData.description || !eventData.category)) ||
                        (activeStep === 1 && !eventData.date) ||
                        (activeStep === 2 && (!eventData.venue || !eventData.address))
                      }
                      sx={{
                        background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                        fontWeight: 600,
                        px: 4,
                      }}
                    >
                      {activeStep === steps.length - 2 ? 'Analyze Event' : 'Next'}
                    </Button>
                  )}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </motion.div>
      </Container>
    </Box>
  );
};

export default CreateEvent;