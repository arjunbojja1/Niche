import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  Chip,
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  LocationOn,
  CalendarToday,
  People,
  AttachMoney,
  Bookmark,
  BookmarkBorder,
  Share,
  Person,
  Event as EventIcon,
  Star,
  ArrowBack,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [joinDialogOpen, setJoinDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Sample event data
  const sampleEvent = {
    id: 1,
    title: 'Miniature Painting Workshop',
    description: `Join us for an intimate miniature painting workshop where you'll learn professional techniques for painting fantasy miniatures. This hands-on session covers everything from base coating to advanced highlighting techniques.

What you'll learn:
• Base coating and priming techniques
• Color theory for fantasy miniatures
• Layering and blending
• Highlighting and shading
• Finishing touches and details

All materials provided, but feel free to bring your own miniatures if you have them. Perfect for beginners and intermediate painters looking to improve their skills.`,
    category: 'miniature-painting',
    venue: 'Artisan Studio',
    address: '123 Creative Ave, Austin, TX 78701',
    city: 'Austin',
    state: 'TX',
    date: '2025-10-15',
    time: '2:00 PM - 5:00 PM',
    price: 15,
    maxAttendees: 8,
    currentAttendees: 5,
    nicheScore: 95,
    organizer: { 
      name: 'Sarah Chen', 
      avatar: 'SC',
      bio: 'Professional miniature painter with 10+ years experience. Former Games Workshop painter.',
      rating: 4.9
    },
    isFree: false,
    skillLevel: 'beginner',
    requirements: [
      'No prior experience needed',
      'All materials provided',
      'Comfortable seating',
      'Good lighting available'
    ],
    tags: ['miniatures', 'painting', 'fantasy', 'workshop', 'hands-on']
  };

  const sampleAttendees = [
    { id: 1, name: 'Alex Rivera', avatar: 'AR', joinedDays: 2 },
    { id: 2, name: 'Jordan Kim', avatar: 'JK', joinedDays: 5 },
    { id: 3, name: 'Casey Brown', avatar: 'CB', joinedDays: 1 },
    { id: 4, name: 'Morgan Davis', avatar: 'MD', joinedDays: 3 },
    { id: 5, name: 'Riley Thompson', avatar: 'RT', joinedDays: 4 }
  ];

  useEffect(() => {
    // TODO: Fetch event data from API
    setEvent(sampleEvent);
    setAttendees(sampleAttendees);
    setLoading(false);
  }, [id]);

  const formatCategory = (category) => {
    return category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const handleJoinEvent = () => {
    setJoinDialogOpen(true);
  };

  const confirmJoin = () => {
    // TODO: API call to join event
    setJoinDialogOpen(false);
    // Add current user to attendees
  };

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    // TODO: API call to bookmark/unbookmark
  };

  if (loading) {
    return (
      <Box sx={{ pt: 12, display: 'flex', justifyContent: 'center' }}>
        <Typography>Loading event details...</Typography>
      </Box>
    );
  }

  if (!event) {
    return (
      <Box sx={{ pt: 12, textAlign: 'center' }}>
        <Typography variant="h5">Event not found</Typography>
        <Button onClick={() => navigate('/')} sx={{ mt: 2 }}>
          Back to Home
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ pt: 10, pb: 4, background: 'linear-gradient(to bottom, #f8fafc 0%, #e2e8f0 100%)' }}>
      <Container maxWidth="lg">
        {/* Back Button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate('/')}
            sx={{ mb: 3, fontWeight: 600 }}
          >
            Back to Events
          </Button>
        </motion.div>

        <Grid container spacing={4}>
          {/* Main Content */}
          <Grid item xs={12} md={8}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Card sx={{ borderRadius: 4, overflow: 'hidden' }}>
                {/* Hero Section */}
                <Box
                  sx={{
                    background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                    p: 4,
                    color: 'white',
                    position: 'relative',
                  }}
                >
                  <Chip
                    label={`${event.nicheScore}% Niche Score`}
                    sx={{
                      position: 'absolute',
                      top: 16,
                      right: 16,
                      background: 'rgba(255, 255, 255, 0.2)',
                      color: 'white',
                      fontWeight: 600,
                    }}
                  />
                  
                  <Typography variant="h3" fontWeight={800} gutterBottom>
                    {event.title}
                  </Typography>
                  
                  <Box display="flex" alignItems="center" gap={2} mb={2}>
                    <Chip
                      label={formatCategory(event.category)}
                      variant="outlined"
                      sx={{ borderColor: 'white', color: 'white' }}
                    />
                    <Chip
                      label={event.skillLevel}
                      variant="outlined"
                      sx={{ borderColor: 'white', color: 'white' }}
                    />
                  </Box>

                  <Box display="flex" alignItems="center" gap={4} flexWrap="wrap">
                    <Box display="flex" alignItems="center">
                      <CalendarToday sx={{ mr: 1 }} />
                      <Typography>
                        {new Date(event.date).toLocaleDateString()} • {event.time}
                      </Typography>
                    </Box>
                    
                    <Box display="flex" alignItems="center">
                      <LocationOn sx={{ mr: 1 }} />
                      <Typography>{event.venue}</Typography>
                    </Box>
                  </Box>
                </Box>

                <CardContent sx={{ p: 4 }}>
                  {/* Event Info Grid */}
                  <Grid container spacing={3} mb={4}>
                    <Grid item xs={6} sm={3}>
                      <Box textAlign="center">
                        <People color="primary" sx={{ fontSize: 40, mb: 1 }} />
                        <Typography variant="h6" fontWeight={600}>
                          {event.currentAttendees}/{event.maxAttendees}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Attending
                        </Typography>
                      </Box>
                    </Grid>
                    
                    <Grid item xs={6} sm={3}>
                      <Box textAlign="center">
                        <AttachMoney color="primary" sx={{ fontSize: 40, mb: 1 }} />
                        <Typography variant="h6" fontWeight={600}>
                          {event.isFree ? 'Free' : `$${event.price}`}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Price
                        </Typography>
                      </Box>
                    </Grid>
                    
                    <Grid item xs={6} sm={3}>
                      <Box textAlign="center">
                        <EventIcon color="primary" sx={{ fontSize: 40, mb: 1 }} />
                        <Typography variant="h6" fontWeight={600}>
                          {event.skillLevel}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Skill Level
                        </Typography>
                      </Box>
                    </Grid>
                    
                    <Grid item xs={6} sm={3}>
                      <Box textAlign="center">
                        <Star color="primary" sx={{ fontSize: 40, mb: 1 }} />
                        <Typography variant="h6" fontWeight={600}>
                          {event.nicheScore}%
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Niche Score
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>

                  <Divider sx={{ my: 3 }} />

                  {/* Description */}
                  <Typography variant="h5" fontWeight={700} gutterBottom>
                    About This Event
                  </Typography>
                  <Typography
                    variant="body1"
                    paragraph
                    sx={{ whiteSpace: 'pre-line', lineHeight: 1.7 }}
                  >
                    {event.description}
                  </Typography>

                  {/* Requirements */}
                  {event.requirements && (
                    <>
                      <Typography variant="h6" fontWeight={600} gutterBottom mt={3}>
                        What to Expect
                      </Typography>
                      <List>
                        {event.requirements.map((req, index) => (
                          <ListItem key={index} sx={{ pl: 0 }}>
                            <Typography variant="body1">• {req}</Typography>
                          </ListItem>
                        ))}
                      </List>
                    </>
                  )}

                  {/* Tags */}
                  <Box mt={3}>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                      Tags
                    </Typography>
                    <Box display="flex" flexWrap="wrap" gap={1}>
                      {event.tags.map((tag, index) => (
                        <Chip
                          key={index}
                          label={tag}
                          variant="outlined"
                          size="small"
                          sx={{ borderColor: 'primary.main', color: 'primary.main' }}
                        />
                      ))}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>

          {/* Sidebar */}
          <Grid item xs={12} md={4}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              {/* Action Card */}
              <Card sx={{ mb: 3, borderRadius: 4 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    Join This Event
                  </Typography>
                  
                  <Box mb={3}>
                    <Typography variant="h4" fontWeight={800} color="primary.main">
                      {event.isFree ? 'Free' : `$${event.price}`}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {event.maxAttendees - event.currentAttendees} spots remaining
                    </Typography>
                  </Box>

                  <Button
                    fullWidth
                    variant="contained"
                    size="large"
                    onClick={handleJoinEvent}
                    disabled={event.currentAttendees >= event.maxAttendees}
                    sx={{
                      mb: 2,
                      py: 1.5,
                      fontWeight: 600,
                      background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                    }}
                  >
                    {event.currentAttendees >= event.maxAttendees ? 'Event Full' : 'Join Event'}
                  </Button>

                  <Box display="flex" gap={1}>
                    <IconButton
                      onClick={handleBookmark}
                      sx={{
                        border: 1,
                        borderColor: 'divider',
                        color: isBookmarked ? 'primary.main' : 'text.secondary',
                      }}
                    >
                      {isBookmarked ? <Bookmark /> : <BookmarkBorder />}
                    </IconButton>
                    <IconButton
                      sx={{ border: 1, borderColor: 'divider', color: 'text.secondary' }}
                    >
                      <Share />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>

              {/* Organizer Card */}
              <Card sx={{ mb: 3, borderRadius: 4 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    Organizer
                  </Typography>
                  
                  <Box display="flex" alignItems="center" mb={2}>
                    <Avatar
                      sx={{
                        width: 56,
                        height: 56,
                        background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                        fontWeight: 600,
                        mr: 2,
                      }}
                    >
                      {event.organizer.avatar}
                    </Avatar>
                    <Box>
                      <Typography variant="h6" fontWeight={600}>
                        {event.organizer.name}
                      </Typography>
                      <Box display="flex" alignItems="center">
                        <Star sx={{ color: '#f59e0b', fontSize: 16, mr: 0.5 }} />
                        <Typography variant="body2" color="text.secondary">
                          {event.organizer.rating} rating
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {event.organizer.bio}
                  </Typography>
                  
                  <Button variant="outlined" fullWidth>
                    View Profile
                  </Button>
                </CardContent>
              </Card>

              {/* Attendees Card */}
              <Card sx={{ borderRadius: 4 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    Who's Going ({attendees.length})
                  </Typography>
                  
                  <List sx={{ p: 0 }}>
                    {attendees.map((attendee) => (
                      <ListItem key={attendee.id} sx={{ px: 0, py: 1 }}>
                        <ListItemAvatar>
                          <Avatar
                            sx={{
                              background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                              fontWeight: 600,
                            }}
                          >
                            {attendee.avatar}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={attendee.name}
                          secondary={`Joined ${attendee.joinedDays} days ago`}
                        />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        </Grid>

        {/* Join Event Dialog */}
        <Dialog open={joinDialogOpen} onClose={() => setJoinDialogOpen(false)}>
          <DialogTitle>Join Event</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to join "{event.title}"?
            </Typography>
            {!event.isFree && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                This event costs ${event.price}
              </Typography>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setJoinDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={confirmJoin}
              variant="contained"
              sx={{
                background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
              }}
            >
              Confirm
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default EventDetails;