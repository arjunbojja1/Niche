import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  TextField,
  InputAdornment,
  MenuItem,
  IconButton,
  Avatar,
  Divider,
  Tooltip,
  LinearProgress,
  CircularProgress,
} from '@mui/material';
import {
  Search,
  LocationOn,
  CalendarToday,
  People,
  AttachMoney,
  BookmarkBorder,
  TrendingUp,
  LocalActivity,
  Group,
  Star,
  FilterList,
  Psychology,
  AutoAwesome,
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [events, setEvents] = useState([]);
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [userProfile, setUserProfile] = useState({
    interests: ['miniature-painting', 'urban-sketching'],
    location: { city: 'Austin', state: 'TX' },
    ageGroup: '25-30',
    preferredEventSize: 'small', // small, medium, large
    nichePreference: 'high' // low, medium, high
  });
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);

  // Sample data for demo
  const nicheCategories = [
    'indie-music', 'tabletop-games', 'board-games', 'vintage-collecting',
    'urban-sketching', 'fermentation', 'rare-books', 'analog-photography',
    'miniature-painting', 'origami', 'birdwatching', 'mushroom-foraging',
    'pottery', 'calligraphy', 'experimental-cooking', 'linguistics',
    'astronomy', 'geocaching', 'ukulele', 'knitting', 'soap-making',
    'terrarium-building', 'zine-making', 'letterpress'
  ];

  const sampleEvents = [
    {
      id: 1,
      title: 'Miniature Painting Workshop',
      description: 'Learn the art of painting tiny fantasy miniatures with professional techniques.',
      category: 'miniature-painting',
      venue: 'Artisan Studio',
      city: 'Austin',
      state: 'TX',
      date: '2025-10-15',
      time: '2:00 PM',
      price: 15,
      maxAttendees: 8,
      currentAttendees: 5,
      nicheScore: 95,
      organizer: { name: 'Sarah Chen', avatar: 'SC' },
      isFree: false,
    },
    {
      id: 2,
      title: 'Urban Sketching Meetup',
      description: 'Join fellow artists to sketch the hidden architectural gems of downtown.',
      category: 'urban-sketching',
      venue: 'City Park Pavilion',
      city: 'Austin',
      state: 'TX',
      date: '2025-10-12',
      time: '10:00 AM',
      price: 0,
      maxAttendees: 12,
      currentAttendees: 8,
      nicheScore: 88,
      organizer: { name: 'Miguel Torres', avatar: 'MT' },
      isFree: true,
    },
    {
      id: 3,
      title: 'Fermentation Science Circle',
      description: 'Explore the microbiology behind kombucha, kimchi, and artisanal cheeses.',
      category: 'fermentation',
      venue: 'Community Kitchen Lab',
      city: 'Austin',
      state: 'TX',
      date: '2025-10-18',
      time: '6:00 PM',
      price: 20,
      maxAttendees: 15,
      currentAttendees: 10,
      nicheScore: 92,
      organizer: { name: 'Dr. Kim Liu', avatar: 'KL' },
      isFree: false,
    },
  ];

  useEffect(() => {
    setEvents(sampleEvents);
    setFeaturedEvents(sampleEvents.slice(0, 2));
    
    // Auto-generate recommendations on load
    setTimeout(() => {
      generateRecommendations();
    }, 2000);
  }, []);

  const formatCategory = (category) => {
    return category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  // Smart Recommendation Algorithm
  const generateRecommendations = () => {
    setLoadingRecommendations(true);
    
    // Simulate AI processing time
    setTimeout(() => {
      const scored = events.map(event => {
        let score = 0;
        
        // Interest matching (40% weight)
        if (userProfile.interests.includes(event.category)) {
          score += 40;
        }
        
        // Location proximity (20% weight)
        if (event.city === userProfile.location.city) {
          score += 20;
        }
        
        // Event size preference (15% weight)
        if (userProfile.preferredEventSize === 'small' && event.maxAttendees <= 10) {
          score += 15;
        }
        
        // Niche score alignment (25% weight)
        if (userProfile.nichePreference === 'high' && event.nicheScore >= 90) {
          score += 25;
        } else if (userProfile.nichePreference === 'medium' && event.nicheScore >= 75) {
          score += 20;
        }
        
        return { ...event, recommendationScore: score };
      });
      
      const topRecommendations = scored
        .filter(event => event.recommendationScore > 50)
        .sort((a, b) => b.recommendationScore - a.recommendationScore)
        .slice(0, 3);
        
      setRecommendations(topRecommendations);
      setLoadingRecommendations(false);
      setShowRecommendations(true);
    }, 1500);
  };

  const EventCard = ({ event, featured = false, recommended = false }) => (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <Card
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: recommended 
            ? 'linear-gradient(135deg, rgba(34, 197, 94, 0.05) 0%, rgba(16, 185, 129, 0.05) 100%)'
            : featured 
            ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(236, 72, 153, 0.05) 100%)'
            : 'white',
          border: recommended ? '2px solid #22c55e' : featured ? '2px solid transparent' : 'none',
          backgroundImage: featured 
            ? 'linear-gradient(white, white), linear-gradient(135deg, #6366f1, #ec4899)'
            : 'none',
          backgroundOrigin: 'border-box',
          backgroundClip: featured ? 'content-box, border-box' : 'content-box',
          position: 'relative',
          overflow: 'visible',
        }}
      >
        {recommended && (
          <Chip
            label="AI Recommended"
            size="small"
            icon={<Psychology />}
            sx={{
              position: 'absolute',
              top: -8,
              right: 16,
              background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
              color: 'white',
              fontWeight: 600,
              zIndex: 1,
              '& .MuiChip-icon': { color: 'white' }
            }}
          />
        )}
        
        {featured && !recommended && (
          <Chip
            label="Featured"
            size="small"
            sx={{
              position: 'absolute',
              top: -8,
              right: 16,
              background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
              color: 'white',
              fontWeight: 600,
              zIndex: 1,
            }}
          />
        )}
        
        <CardContent sx={{ flexGrow: 1 }}>
          <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              {event.title}
            </Typography>
            <Box display="flex" flexDirection="column" alignItems="flex-end" gap={0.5}>
              <Chip
                label={`${event.nicheScore}% Niche`}
                size="small"
                sx={{
                  background: `linear-gradient(135deg, ${event.nicheScore > 90 ? '#22c55e' : event.nicheScore > 80 ? '#f59e0b' : '#6366f1'} 0%, ${event.nicheScore > 90 ? '#16a34a' : event.nicheScore > 80 ? '#d97706' : '#4338ca'} 100%)`,
                  color: 'white',
                  fontWeight: 600,
                  minWidth: 'auto',
                }}
              />
              {recommended && (
                <Tooltip title={`${event.recommendationScore}% match for you`}>
                  <Chip
                    label={`${event.recommendationScore}% Match`}
                    size="small"
                    sx={{
                      background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                      color: 'white',
                      fontWeight: 600,
                      fontSize: '0.7rem',
                    }}
                  />
                </Tooltip>
              )}
            </Box>
          </Box>

          <Typography variant="body2" color="text.secondary" paragraph>
            {event.description}
          </Typography>

          <Box display="flex" flexDirection="column" gap={1} mb={2}>
            <Box display="flex" alignItems="center">
              <LocationOn fontSize="small" sx={{ color: 'primary.main', mr: 1 }} />
              <Typography variant="body2" fontWeight={500}>
                {event.venue}, {event.city}, {event.state}
              </Typography>
            </Box>
            
            <Box display="flex" alignItems="center">
              <CalendarToday fontSize="small" sx={{ color: 'primary.main', mr: 1 }} />
              <Typography variant="body2" fontWeight={500}>
                {new Date(event.date).toLocaleDateString()} at {event.time}
              </Typography>
            </Box>

            <Box display="flex" alignItems="center">
              <People fontSize="small" sx={{ color: 'primary.main', mr: 1 }} />
              <Typography variant="body2" fontWeight={500}>
                {event.currentAttendees}/{event.maxAttendees} attending
              </Typography>
              <LinearProgress
                variant="determinate"
                value={(event.currentAttendees / event.maxAttendees) * 100}
                sx={{ ml: 2, flexGrow: 1, height: 6, borderRadius: 3 }}
              />
            </Box>

            <Box display="flex" alignItems="center">
              <AttachMoney fontSize="small" sx={{ color: 'primary.main', mr: 1 }} />
              <Typography variant="body2" fontWeight={500}>
                {event.isFree ? 'Free' : `$${event.price}`}
              </Typography>
            </Box>
          </Box>

          <Box display="flex" alignItems="center" mb={2}>
            <Avatar
              sx={{
                width: 32,
                height: 32,
                background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                fontSize: '0.875rem',
                fontWeight: 600,
                mr: 1,
              }}
            >
              {event.organizer.avatar}
            </Avatar>
            <Typography variant="body2" color="text.secondary">
              Organized by {event.organizer.name}
            </Typography>
          </Box>

          <Chip
            label={formatCategory(event.category)}
            variant="outlined"
            size="small"
            sx={{
              borderColor: 'primary.main',
              color: 'primary.main',
              fontWeight: 600,
            }}
          />
        </CardContent>

        <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
          <Button
            variant="contained"
            size="small"
            sx={{
              background: recommended 
                ? 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)'
                : 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
              fontWeight: 600,
            }}
          >
            Join Event
          </Button>
          <IconButton size="small" sx={{ color: 'text.secondary' }}>
            <BookmarkBorder />
          </IconButton>
        </CardActions>
      </Card>
    </motion.div>
  );

  return (
    <Box sx={{ pt: 10, minHeight: '100vh', background: 'linear-gradient(to bottom, #f8fafc 0%, #e2e8f0 100%)' }}>
      {/* Hero Section */}
      <Container maxWidth="lg">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <Box textAlign="center" py={8}>
            <Typography
              variant="h1"
              gutterBottom
              sx={{
                fontSize: { xs: '2.5rem', sm: '3.5rem', md: '4.5rem' },
                fontWeight: 800,
                background: 'linear-gradient(135deg, #1e293b 0%, #6366f1 50%, #ec4899 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 3,
              }}
            >
              Find Your Next Adventure
            </Typography>
            <Typography 
              variant="h5" 
              color="text.secondary" 
              paragraph 
              sx={{ 
                maxWidth: 800, 
                mx: 'auto', 
                mb: 6,
                fontSize: { xs: '1.1rem', sm: '1.25rem' }
              }}
            >
              Search through our curated collection of niche events
            </Typography>
            
            {/* Enhanced Search Section - Properly Centered */}
            <Box display="flex" justifyContent="center" mb={6}>
              <Card
                sx={{
                  p: { xs: 3, md: 4 },
                  borderRadius: 4,
                  boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  maxWidth: '1000px',
                  width: '100%',
                }}
              >
                <Grid container spacing={2} alignItems="center" justifyContent="center">
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField
                      fullWidth
                      placeholder="Search events..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Search sx={{ color: 'primary.main' }} />
                          </InputAdornment>
                        ),
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 3,
                          height: '56px',
                          backgroundColor: 'white',
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main',
                          },
                        },
                      }}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField
                      fullWidth
                      placeholder="City, State"
                      value={selectedLocation}
                      onChange={(e) => setSelectedLocation(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LocationOn sx={{ color: 'primary.main' }} />
                          </InputAdornment>
                        ),
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 3,
                          height: '56px',
                          backgroundColor: 'white',
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main',
                          },
                        },
                      }}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField
                      select
                      fullWidth
                      label="Category"
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      sx={{ 
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 3,
                          height: '56px',
                          backgroundColor: 'white',
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main',
                          },
                        },
                      }}
                    >
                      <MenuItem value="">All Categories</MenuItem>
                      {nicheCategories.map((category) => (
                        <MenuItem key={category} value={category}>
                          {formatCategory(category)}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  
                  <Grid item xs={12} sm={6} md={3}>
                    <Button
                      fullWidth
                      variant="contained"
                      size="large"
                      startIcon={<FilterList />}
                      sx={{
                        height: '56px',
                        borderRadius: 3,
                        background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                        fontWeight: 600,
                        fontSize: '1rem',
                        textTransform: 'none',
                        boxShadow: '0 8px 25px rgba(99, 102, 241, 0.3)',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: '0 12px 35px rgba(99, 102, 241, 0.4)',
                        },
                        transition: 'all 0.3s ease',
                      }}
                    >
                      Filter
                    </Button>
                  </Grid>
                </Grid>
              </Card>
            </Box>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                justifyContent: 'center',
                flexWrap: 'wrap',
                mb: 4,
              }}
            >
              <Chip 
                icon={<Psychology />} 
                label="AI Recommendations" 
                variant="outlined"
                sx={{ fontWeight: 600 }}
              />
              <Chip 
                icon={<LocalActivity />} 
                label="Small Groups (Max 50)" 
                variant="outlined"
                sx={{ fontWeight: 600 }}
              />
              <Chip 
                icon={<Group />} 
                label="Ages 15-50" 
                variant="outlined"
                sx={{ fontWeight: 600 }}
              />
              <Chip 
                icon={<Star />} 
                label="Niche Interests" 
                variant="outlined"
                sx={{ fontWeight: 600 }}
              />
            </Box>

            <Box display="flex" gap={2} justifyContent="center" flexWrap="wrap">
              <Button
                variant="contained"
                size="large"
                startIcon={<Search />}
                sx={{
                  fontSize: '1.1rem',
                  py: 2,
                  px: 4,
                  borderRadius: 3,
                  background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                  fontWeight: 600,
                  textTransform: 'none',
                  boxShadow: '0 8px 25px rgba(99, 102, 241, 0.3)',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 12px 35px rgba(99, 102, 241, 0.4)',
                  },
                  transition: 'all 0.3s ease',
                }}
              >
                Start Exploring
              </Button>
              
              <Button
                variant="outlined"
                size="large"
                startIcon={loadingRecommendations ? <CircularProgress size={20} /> : <AutoAwesome />}
                onClick={generateRecommendations}
                disabled={loadingRecommendations}
                sx={{
                  fontSize: '1.1rem',
                  py: 2,
                  px: 4,
                  borderRadius: 3,
                  fontWeight: 600,
                  textTransform: 'none',
                  borderColor: '#22c55e',
                  color: '#22c55e',
                  '&:hover': {
                    borderColor: '#16a34a',
                    backgroundColor: 'rgba(34, 197, 94, 0.05)',
                    transform: 'translateY(-2px)',
                  },
                  transition: 'all 0.3s ease',
                }}
              >
                {loadingRecommendations ? 'Analyzing...' : 'Get AI Recommendations'}
              </Button>
            </Box>
          </Box>
        </motion.div>

        {/* AI Recommendations Section */}
        {showRecommendations && recommendations.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Card
              sx={{
                p: 4,
                mb: 6,
                borderRadius: 4,
                background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.05) 0%, rgba(16, 185, 129, 0.05) 100%)',
                border: '2px solid #22c55e',
              }}
            >
              <Box display="flex" alignItems="center" mb={3}>
                <Psychology sx={{ color: '#22c55e', mr: 2, fontSize: '2rem' }} />
                <Typography variant="h4" fontWeight={700}>
                  AI Recommendations for You
                </Typography>
                <Chip
                  label="Personalized"
                  size="small"
                  sx={{
                    ml: 2,
                    background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                    color: 'white',
                    fontWeight: 600,
                  }}
                />
              </Box>
              <Typography variant="body1" color="text.secondary" paragraph>
                Based on your interests in {userProfile.interests.map(formatCategory).join(', ')} and location in {userProfile.location.city}
              </Typography>
              
              <Grid container spacing={3}>
                {recommendations.map((event) => (
                  <Grid item xs={12} md={4} key={`rec-${event.id}`}>
                    <EventCard event={event} recommended />
                  </Grid>
                ))}
              </Grid>
            </Card>
          </motion.div>
        )}

        {/* Featured Events */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <Box mb={6}>
            <Box display="flex" alignItems="center" mb={3}>
              <TrendingUp sx={{ color: 'primary.main', mr: 2, fontSize: '2rem' }} />
              <Typography variant="h4" fontWeight={700}>
                Featured Niche Events
              </Typography>
            </Box>
            <Typography variant="body1" color="text.secondary" paragraph>
              Handpicked events with the highest niche scores
            </Typography>
            
            <Grid container spacing={3}>
              {featuredEvents.map((event) => (
                <Grid item xs={12} md={6} key={event.id}>
                  <EventCard event={event} featured />
                </Grid>
              ))}
            </Grid>
          </Box>
        </motion.div>

        <Divider sx={{ my: 6 }} />

        {/* All Events */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <Box mb={8}>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              Discover More Events
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              All events sorted by niche score - find your perfect community
            </Typography>
            
            <Grid container spacing={3}>
              {events.map((event) => (
                <Grid item xs={12} sm={6} lg={4} key={event.id}>
                  <EventCard event={event} />
                </Grid>
              ))}
            </Grid>
          </Box>
        </motion.div>
      </Container>
    </Box>
  );
};

export default Home;