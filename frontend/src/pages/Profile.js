import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  OutlinedInput,
  Badge,
  Paper,
  CircularProgress,
  LinearProgress,
} from '@mui/material';
import {
  Edit,
  Event,
  Bookmark,
  People,
  LocationOn,
  CalendarToday,
  Star,
  Settings,
  Share,
  EmojiEvents,
  TrendingUp,
  Analytics,
  Insights,
  Timeline,
  Assessment,
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [userEvents, setUserEvents] = useState({ created: [], attended: [], saved: [] });
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editFormData, setEditFormData] = useState({});
  const [analytics, setAnalytics] = useState({
    nicheGrowthTrend: [],
    categoryPreferences: [],
    connectionNetworkSize: 0,
    averageEventRating: 0,
    impactScore: 0
  });

  // Sample user data with enhanced analytics
  const sampleUser = {
    id: 1,
    name: 'Alex Rivera',
    email: 'alex.rivera@email.com',
    age: 28,
    city: 'Austin',
    state: 'TX',
    zipCode: '78701',
    bio: 'Passionate about unique experiences and connecting with like-minded people. Love exploring niche hobbies and learning new skills. Building meaningful connections through shared interests.',
    interests: ['miniature-painting', 'urban-sketching', 'fermentation', 'board-games'],
    isNewToArea: true,
    movedDate: '2025-03-15',
    joinedDate: '2025-04-01',
    stats: {
      eventsAttended: 12,
      eventsCreated: 3,
      nicheScore: 87,
      connectionsMade: 24,
      averageEventRating: 4.7,
      communityImpactScore: 92
    }
  };

  const sampleEvents = {
    created: [
      {
        id: 1,
        title: 'Board Game Strategy Night',
        date: '2025-10-20',
        attendees: 8,
        maxAttendees: 12,
        nicheScore: 78,
        avgRating: 4.8,
        revenue: 0,
        connectionsMade: 15
      },
      {
        id: 2,
        title: 'Urban Sketching Walk',
        date: '2025-11-05',
        attendees: 6,
        maxAttendees: 10,
        nicheScore: 85,
        avgRating: 4.9,
        revenue: 0,
        connectionsMade: 12
      },
      {
        id: 3,
        title: 'Miniature Painting Workshop',
        date: '2025-11-12',
        attendees: 8,
        maxAttendees: 8,
        nicheScore: 95,
        avgRating: 4.7,
        revenue: 120,
        connectionsMade: 18
      }
    ],
    attended: [
      {
        id: 3,
        title: 'Miniature Painting Workshop',
        date: '2025-10-15',
        organizer: 'Sarah Chen',
        nicheScore: 95,
        rating: 5,
        connectionsFromEvent: 3
      },
      {
        id: 4,
        title: 'Fermentation Science Circle',
        date: '2025-10-18',
        organizer: 'Dr. Kim Liu',
        nicheScore: 92,
        rating: 4,
        connectionsFromEvent: 2
      }
    ],
    saved: [
      {
        id: 5,
        title: 'Origami Master Class',
        date: '2025-11-12',
        organizer: 'Yuki Tanaka',
        nicheScore: 89
      }
    ]
  };

  const sampleAnalytics = {
    nicheGrowthTrend: [
      { month: 'Jun', score: 45 },
      { month: 'Jul', score: 62 },
      { month: 'Aug', score: 71 },
      { month: 'Sep', score: 83 },
      { month: 'Oct', score: 87 }
    ],
    categoryPreferences: [
      { category: 'miniature-painting', events: 4, score: 95 },
      { category: 'urban-sketching', events: 3, score: 88 },
      { category: 'board-games', events: 3, score: 78 },
      { category: 'fermentation', events: 2, score: 92 }
    ],
    connectionNetworkSize: 24,
    averageEventRating: 4.7,
    impactScore: 92
  };

  const nicheCategories = [
    'indie-music', 'tabletop-games', 'board-games', 'vintage-collecting',
    'urban-sketching', 'fermentation', 'rare-books', 'analog-photography',
    'miniature-painting', 'origami', 'birdwatching', 'mushroom-foraging',
    'pottery', 'calligraphy', 'experimental-cooking', 'linguistics',
    'astronomy', 'geocaching', 'ukulele', 'knitting', 'soap-making',
    'terrarium-building', 'zine-making', 'letterpress'
  ];

  useEffect(() => {
    // TODO: Fetch user data from API
    setUser(sampleUser);
    setUserEvents(sampleEvents);
    setEditFormData(sampleUser);
    setAnalytics(sampleAnalytics);
    setLoading(false);
  }, []);

  const formatCategory = (category) => {
    return category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const handleEditProfile = () => {
    setEditDialogOpen(true);
  };

  const handleSaveProfile = async () => {
    // TODO: API call to update profile
    setUser(editFormData);
    setEditDialogOpen(false);
  };

  const handleInterestChange = (event) => {
    const value = event.target.value;
    setEditFormData(prev => ({
      ...prev,
      interests: typeof value === 'string' ? value.split(',') : value
    }));
  };

  const AnalyticsCard = ({ title, value, subtitle, icon, color, progress }) => (
    <Card sx={{ height: '100%', borderRadius: 3 }}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box>
            <Typography variant="h4" fontWeight={800} color={color}>
              {value}
            </Typography>
            <Typography variant="h6" fontWeight={600}>
              {title}
            </Typography>
          </Box>
          <Avatar
            sx={{
              background: `linear-gradient(135deg, ${color} 0%, ${color}aa 100%)`,
              width: 60,
              height: 60,
            }}
          >
            {icon}
          </Avatar>
        </Box>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          {subtitle}
        </Typography>
        {progress && (
          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{
              height: 8,
              borderRadius: 4,
              backgroundColor: `${color}20`,
              '& .MuiLinearProgress-bar': {
                backgroundColor: color,
              }
            }}
          />
        )}
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box sx={{ pt: 12, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ pt: 10, pb: 4, background: 'linear-gradient(to bottom, #f8fafc 0%, #e2e8f0 100%)' }}>
      <Container maxWidth="lg">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Profile Header */}
          <Card sx={{ mb: 4, borderRadius: 4, overflow: 'hidden' }}>
            <Box
              sx={{
                background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                p: 4,
                color: 'white',
                position: 'relative',
              }}
            >
              <IconButton
                onClick={handleEditProfile}
                sx={{
                  position: 'absolute',
                  top: 16,
                  right: 16,
                  color: 'white',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.3)',
                  },
                }}
              >
                <Edit />
              </IconButton>

              <Box display="flex" alignItems="center" mb={3}>
                <Avatar
                  sx={{
                    width: 120,
                    height: 120,
                    fontSize: '3rem',
                    fontWeight: 800,
                    mr: 4,
                    background: 'rgba(255, 255, 255, 0.2)',
                    border: '4px solid rgba(255, 255, 255, 0.3)',
                  }}
                >
                  {user.name.split(' ').map(n => n[0]).join('')}
                </Avatar>
                
                <Box flexGrow={1}>
                  <Typography variant="h3" fontWeight={800} gutterBottom>
                    {user.name}
                  </Typography>
                  
                  <Box display="flex" alignItems="center" gap={2} mb={2}>
                    <Box display="flex" alignItems="center">
                      <LocationOn sx={{ mr: 1 }} />
                      <Typography variant="h6">
                        {user.city}, {user.state}
                      </Typography>
                    </Box>
                    
                    <Box display="flex" alignItems="center">
                      <CalendarToday sx={{ mr: 1 }} />
                      <Typography variant="h6">
                        Age {user.age}
                      </Typography>
                    </Box>
                  </Box>

                  {user.isNewToArea && (
                    <Chip
                      label={`New to area since ${new Date(user.movedDate).toLocaleDateString()}`}
                      sx={{
                        backgroundColor: 'rgba(255, 255, 255, 0.2)',
                        color: 'white',
                        fontWeight: 600,
                      }}
                    />
                  )}
                </Box>
              </Box>

              <Typography variant="body1" sx={{ opacity: 0.9, fontSize: '1.1rem' }}>
                {user.bio}
              </Typography>
            </Box>

            {/* Enhanced Stats Section */}
            <CardContent sx={{ p: 0 }}>
              <Grid container>
                <Grid item xs={6} sm={3}>
                  <Box textAlign="center" p={3}>
                    <Typography variant="h4" fontWeight={800} color="primary">
                      {user.stats.eventsAttended}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Events Attended
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={6} sm={3}>
                  <Box textAlign="center" p={3}>
                    <Typography variant="h4" fontWeight={800} color="primary">
                      {user.stats.eventsCreated}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Events Created
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={6} sm={3}>
                  <Box textAlign="center" p={3}>
                    <Typography variant="h4" fontWeight={800} color="primary">
                      {user.stats.nicheScore}%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Avg Niche Score
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={6} sm={3}>
                  <Box textAlign="center" p={3}>
                    <Typography variant="h4" fontWeight={800} color="primary">
                      {user.stats.connectionsMade}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Connections Made
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* New Analytics Dashboard */}
          <Card sx={{ mb: 4, borderRadius: 4 }}>
            <CardContent sx={{ p: 4 }}>
              <Box display="flex" alignItems="center" mb={4}>
                <Analytics sx={{ color: 'primary.main', mr: 2, fontSize: '2.5rem' }} />
                <Typography variant="h4" fontWeight={700}>
                  Personal Analytics Dashboard
                </Typography>
                <Chip
                  label="AI Insights"
                  size="small"
                  sx={{
                    ml: 2,
                    background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                    color: 'white',
                    fontWeight: 600,
                  }}
                />
              </Box>

              <Grid container spacing={3} mb={4}>
                <Grid item xs={12} sm={6} md={3}>
                  <AnalyticsCard
                    title="Community Impact"
                    value={`${user.stats.communityImpactScore}%`}
                    subtitle="Your influence on niche communities"
                    icon={<TrendingUp />}
                    color="#22c55e"
                    progress={user.stats.communityImpactScore}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                  <AnalyticsCard
                    title="Event Rating"
                    value={user.stats.averageEventRating}
                    subtitle="Average rating from attendees"
                    icon={<Star />}
                    color="#f59e0b"
                    progress={(user.stats.averageEventRating / 5) * 100}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                  <AnalyticsCard
                    title="Network Growth"
                    value="+45%"
                    subtitle="Connection growth this month"
                    icon={<Assessment />}
                    color="#6366f1"
                    progress={75}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                  <AnalyticsCard
                    title="Niche Explorer"
                    value="Level 3"
                    subtitle="Unlock Level 4 at 15 events"
                    icon={<Insights />}
                    color="#ec4899"
                    progress={80}
                  />
                </Grid>
              </Grid>

              {/* Niche Score Trend */}
              <Paper sx={{ p: 3, borderRadius: 3, mb: 3 }}>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Niche Score Growth Trend
                </Typography>
                <Box display="flex" alignItems="end" gap={2} height={120}>
                  {analytics.nicheGrowthTrend.map((data, index) => (
                    <Box key={data.month} display="flex" flexDirection="column" alignItems="center" flexGrow={1}>
                      <Box
                        sx={{
                          height: `${data.score}px`,
                          width: '100%',
                          maxWidth: 40,
                          background: 'linear-gradient(to top, #6366f1, #ec4899)',
                          borderRadius: 2,
                          mb: 1,
                        }}
                      />
                      <Typography variant="body2" fontWeight={600}>
                        {data.month}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {data.score}%
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Paper>

              {/* Category Preferences */}
              <Paper sx={{ p: 3, borderRadius: 3 }}>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Your Niche Category Mastery
                </Typography>
                <Grid container spacing={2}>
                  {analytics.categoryPreferences.map((category) => (
                    <Grid item xs={12} sm={6} key={category.category}>
                      <Box>
                        <Box display="flex" justifyContent="space-between" mb={1}>
                          <Typography variant="body2" fontWeight={600}>
                            {formatCategory(category.category)}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {category.events} events • {category.score}% niche
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={category.score}
                          sx={{
                            height: 8,
                            borderRadius: 4,
                            backgroundColor: 'rgba(99, 102, 241, 0.1)',
                            '& .MuiLinearProgress-bar': {
                              background: 'linear-gradient(to right, #6366f1, #ec4899)',
                            }
                          }}
                        />
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Paper>
            </CardContent>
          </Card>

          <Grid container spacing={4}>
            {/* Left Column */}
            <Grid item xs={12} md={8}>
              {/* Interests */}
              <Card sx={{ mb: 4, borderRadius: 4 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h5" fontWeight={700} gutterBottom>
                    Niche Interests
                  </Typography>
                  <Box display="flex" flexWrap="wrap" gap={1}>
                    {user.interests.map((interest) => (
                      <Chip
                        key={interest}
                        label={formatCategory(interest)}
                        sx={{
                          background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                          color: 'white',
                          fontWeight: 600,
                        }}
                      />
                    ))}
                  </Box>
                </CardContent>
              </Card>

              {/* Created Events with Analytics */}
              <Card sx={{ mb: 4, borderRadius: 4 }}>
                <CardContent sx={{ p: 3 }}>
                  <Box display="flex" alignItems="center" mb={3}>
                    <EmojiEvents sx={{ color: 'primary.main', mr: 2, fontSize: '2rem' }} />
                    <Typography variant="h5" fontWeight={700}>
                      Events I've Created ({userEvents.created.length})
                    </Typography>
                  </Box>
                  
                  <List sx={{ p: 0 }}>
                    {userEvents.created.map((event) => (
                      <ListItem key={event.id} sx={{ px: 0, py: 2 }}>
                        <ListItemAvatar>
                          <Avatar
                            sx={{
                              background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                              fontWeight: 600,
                            }}
                          >
                            <Event />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Box>
                              <Box display="flex" alignItems="center" gap={1} mb={1}>
                                <Typography variant="h6" fontWeight={600}>
                                  {event.title}
                                </Typography>
                                <Chip
                                  label={`${event.nicheScore}% Niche`}
                                  size="small"
                                  color="primary"
                                />
                                <Chip
                                  label={`★ ${event.avgRating}`}
                                  size="small"
                                  sx={{ background: '#f59e0b', color: 'white' }}
                                />
                              </Box>
                              <Grid container spacing={2}>
                                <Grid item xs={6} sm={3}>
                                  <Typography variant="body2" color="text.secondary">
                                    {new Date(event.date).toLocaleDateString()}
                                  </Typography>
                                </Grid>
                                <Grid item xs={6} sm={3}>
                                  <Typography variant="body2" color="text.secondary">
                                    {event.attendees}/{event.maxAttendees} attended
                                  </Typography>
                                </Grid>
                                <Grid item xs={6} sm={3}>
                                  <Typography variant="body2" color="text.secondary">
                                    {event.connectionsMade} connections made
                                  </Typography>
                                </Grid>
                                <Grid item xs={6} sm={3}>
                                  <Typography variant="body2" color="text.secondary">
                                    ${event.revenue} revenue
                                  </Typography>
                                </Grid>
                              </Grid>
                            </Box>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>

              {/* Attended Events */}
              <Card sx={{ borderRadius: 4 }}>
                <CardContent sx={{ p: 3 }}>
                  <Box display="flex" alignItems="center" mb={3}>
                    <People sx={{ color: 'primary.main', mr: 2, fontSize: '2rem' }} />
                    <Typography variant="h5" fontWeight={700}>
                      Events I've Attended ({userEvents.attended.length})
                    </Typography>
                  </Box>
                  
                  <List sx={{ p: 0 }}>
                    {userEvents.attended.map((event) => (
                      <ListItem key={event.id} sx={{ px: 0, py: 2 }}>
                        <ListItemAvatar>
                          <Avatar
                            sx={{
                              background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                              fontWeight: 600,
                            }}
                          >
                            <Star />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Box>
                              <Box display="flex" alignItems="center" gap={1} mb={1}>
                                <Typography variant="h6" fontWeight={600}>
                                  {event.title}
                                </Typography>
                                <Chip
                                  label={`${event.nicheScore}% Niche`}
                                  size="small"
                                  color="primary"
                                />
                                <Chip
                                  label={`You rated: ★ ${event.rating}`}
                                  size="small"
                                  sx={{ background: '#22c55e', color: 'white' }}
                                />
                              </Box>
                              <Box display="flex" gap={4}>
                                <Typography variant="body2" color="text.secondary">
                                  {new Date(event.date).toLocaleDateString()}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  Organized by {event.organizer}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  {event.connectionsFromEvent} new connections
                                </Typography>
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

            {/* Right Column */}
            <Grid item xs={12} md={4}>
              {/* Achievement Badge */}
              <Card sx={{ mb: 3, borderRadius: 4 }}>
                <CardContent sx={{ p: 3, textAlign: 'center' }}>
                  <Badge
                    badgeContent="New"
                    color="secondary"
                    sx={{
                      '& .MuiBadge-badge': {
                        fontSize: '0.7rem',
                        fontWeight: 600,
                      },
                    }}
                  >
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 2,
                        mx: 'auto',
                      }}
                    >
                      <EmojiEvents sx={{ fontSize: '2rem', color: 'white' }} />
                    </Box>
                  </Badge>
                  
                  <Typography variant="h6" fontWeight={600} gutterBottom>
                    Niche Explorer
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Attended 10+ niche events
                  </Typography>
                </CardContent>
              </Card>

              {/* Saved Events */}
              <Card sx={{ mb: 3, borderRadius: 4 }}>
                <CardContent sx={{ p: 3 }}>
                  <Box display="flex" alignItems="center" mb={2}>
                    <Bookmark sx={{ color: 'primary.main', mr: 2 }} />
                    <Typography variant="h6" fontWeight={600}>
                      Saved Events ({userEvents.saved.length})
                    </Typography>
                  </Box>
                  
                  <List sx={{ p: 0 }}>
                    {userEvents.saved.map((event) => (
                      <ListItem key={event.id} sx={{ px: 0, py: 1 }}>
                        <ListItemText
                          primary={
                            <Typography variant="body1" fontWeight={600}>
                              {event.title}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="body2" color="text.secondary">
                              {new Date(event.date).toLocaleDateString()}
                            </Typography>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card sx={{ borderRadius: 4 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={600} gutterBottom>
                    Quick Actions
                  </Typography>
                  
                  <Box display="flex" flexDirection="column" gap={2}>
                    <Button
                      variant="contained"
                      startIcon={<Event />}
                      fullWidth
                      sx={{
                        background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                        fontWeight: 600,
                      }}
                    >
                      Create Event
                    </Button>
                    
                    <Button
                      variant="outlined"
                      startIcon={<Share />}
                      fullWidth
                      sx={{ fontWeight: 600 }}
                    >
                      Share Profile
                    </Button>
                    
                    <Button
                      variant="outlined"
                      startIcon={<Settings />}
                      fullWidth
                      sx={{ fontWeight: 600 }}
                    >
                      Account Settings
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Edit Profile Dialog */}
          <Dialog
            open={editDialogOpen}
            onClose={() => setEditDialogOpen(false)}
            maxWidth="md"
            fullWidth
          >
            <DialogTitle>Edit Profile</DialogTitle>
            <DialogContent>
              <Grid container spacing={3} sx={{ mt: 1 }}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Name"
                    value={editFormData.name || ''}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, name: e.target.value }))}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Age"
                    type="number"
                    value={editFormData.age || ''}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, age: parseInt(e.target.value) }))}
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Bio"
                    multiline
                    rows={3}
                    value={editFormData.bio || ''}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, bio: e.target.value }))}
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Interests</InputLabel>
                    <Select
                      multiple
                      value={editFormData.interests || []}
                      onChange={handleInterestChange}
                      input={<OutlinedInput label="Interests" />}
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
                    >
                      {nicheCategories.map((category) => (
                        <MenuItem key={category} value={category}>
                          {formatCategory(category)}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
              <Button
                onClick={handleSaveProfile}
                variant="contained"
                sx={{
                  background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                }}
              >
                Save Changes
              </Button>
            </DialogActions>
          </Dialog>
        </motion.div>
      </Container>
    </Box>
  );
};

export default Profile;