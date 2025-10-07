import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  IconButton,
  Tooltip,
  LinearProgress,
} from '@mui/material';
import {
  Group,
  Event,
  AttachMoney,
  Psychology,
  Insights,
  Star,
  Download,
  FilterList,
  Refresh,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';

// Mock data for analytics
const nicheScoreData = [
  { month: 'Jan', avgScore: 78, eventCount: 24 },
  { month: 'Feb', avgScore: 82, eventCount: 31 },
  { month: 'Mar', avgScore: 85, eventCount: 28 },
  { month: 'Apr', avgScore: 79, eventCount: 35 },
  { month: 'May', avgScore: 88, eventCount: 42 },
  { month: 'Jun', avgScore: 91, eventCount: 38 },
];

const categoryData = [
  { name: 'Miniature Painting', value: 28, events: 8, color: '#8b5cf6' },
  { name: 'Urban Sketching', value: 22, events: 6, color: '#06b6d4' },
  { name: 'Fermentation', value: 18, events: 5, color: '#10b981' },
  { name: 'Board Games', value: 15, events: 4, color: '#f59e0b' },
  { name: 'Pottery', value: 12, events: 3, color: '#ef4444' },
  { name: 'Others', value: 5, events: 2, color: '#6b7280' },
];

const attendancePatterns = [
  { day: 'Mon', morning: 12, afternoon: 25, evening: 45 },
  { day: 'Tue', morning: 15, afternoon: 30, evening: 38 },
  { day: 'Wed', morning: 18, afternoon: 35, evening: 42 },
  { day: 'Thu', morning: 20, afternoon: 40, evening: 48 },
  { day: 'Fri', morning: 14, afternoon: 32, evening: 65 },
  { day: 'Sat', morning: 35, afternoon: 58, evening: 52 },
  { day: 'Sun', morning: 28, afternoon: 45, evening: 35 },
];

const topEvents = [
  {
    id: 1,
    title: 'Advanced Miniature Painting Workshop',
    organizer: 'Sarah Chen',
    nicheScore: 95,
    attendees: 8,
    maxAttendees: 8,
    revenue: 120,
    category: 'miniature-painting',
    date: '2025-10-14',
  },
  {
    id: 2,
    title: 'Urban Sketching Downtown',
    organizer: 'Miguel Torres',
    nicheScore: 88,
    attendees: 12,
    maxAttendees: 15,
    revenue: 0,
    category: 'urban-sketching',
    date: '2025-10-11',
  },
  {
    id: 3,
    title: 'Fermentation Science Circle',
    organizer: 'Dr. Kim Liu',
    nicheScore: 92,
    attendees: 15,
    maxAttendees: 20,
    revenue: 300,
    category: 'fermentation',
    date: '2025-10-17',
  },
];

const communityInsights = [
  { metric: 'Community Growth', value: 32, trend: '+15%', period: 'vs last month' },
  { metric: 'Avg Event Rating', value: 4.8, trend: '+0.3', period: 'vs last month' },
  { metric: 'Repeat Attendance', value: 67, trend: '+8%', period: 'vs last month' },
  { metric: 'Niche Diversity', value: 28, trend: '+5', period: 'new categories' },
];

const userEngagement = [
  { category: 'Event Creation', userScore: 85, communityAvg: 72 },
  { category: 'Attendance Rate', userScore: 92, communityAvg: 78 },
  { category: 'Community Interaction', userScore: 78, communityAvg: 84 },
  { category: 'Niche Exploration', userScore: 88, communityAvg: 71 },
  { category: 'Feedback Quality', userScore: 95, communityAvg: 82 },
];

const Analytics = () => {
  const [timeRange, setTimeRange] = useState('6months');

  const StatCard = ({ title, value, icon, color, trend, subtitle }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card
        sx={{
          borderRadius: 4,
          background: `linear-gradient(135deg, ${color} 0%, ${color}99 100%)`,
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="flex-start">
            <Box>
              <Typography variant="h3" fontWeight={800}>
                {value}
              </Typography>
              <Typography variant="h6" fontWeight={600} sx={{ opacity: 0.9 }}>
                {title}
              </Typography>
              {subtitle && (
                <Typography variant="body2" sx={{ opacity: 0.8, mt: 1 }}>
                  {subtitle}
                </Typography>
              )}
              {trend && (
                <Chip
                  label={trend}
                  size="small"
                  sx={{
                    mt: 1,
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    color: 'white',
                    fontWeight: 600,
                  }}
                />
              )}
            </Box>
            <Box sx={{ opacity: 0.7 }}>
              {icon}
            </Box>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <Box sx={{ pt: 10, pb: 4, background: 'linear-gradient(to bottom, #f8fafc 0%, #e2e8f0 100%)' }}>
      <Container maxWidth="xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Header */}
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={6}>
            <Box>
              <Typography variant="h2" fontWeight={800} gutterBottom>
                Analytics Dashboard
              </Typography>
              <Typography variant="h5" color="text.secondary">
                Deep insights into your niche community ecosystem
              </Typography>
            </Box>

            <Box display="flex" gap={2}>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Time Range</InputLabel>
                <Select
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
                  label="Time Range"
                >
                  <MenuItem value="1month">1 Month</MenuItem>
                  <MenuItem value="3months">3 Months</MenuItem>
                  <MenuItem value="6months">6 Months</MenuItem>
                  <MenuItem value="1year">1 Year</MenuItem>
                </Select>
              </FormControl>

              <Button
                variant="outlined"
                startIcon={<Download />}
                sx={{ fontWeight: 600 }}
              >
                Export Data
              </Button>

              <Button
                variant="contained"
                startIcon={<Refresh />}
                sx={{
                  background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                  fontWeight: 600,
                }}
              >
                Refresh
              </Button>
            </Box>
          </Box>

          {/* Key Metrics */}
          <Grid container spacing={4} mb={6}>
            <Grid item xs={12} sm={6} lg={3}>
              <StatCard
                title="Total Events"
                value="156"
                icon={<Event sx={{ fontSize: '3rem' }} />}
                color="#6366f1"
                trend="+23%"
                subtitle="This month"
              />
            </Grid>

            <Grid item xs={12} sm={6} lg={3}>
              <StatCard
                title="Avg Niche Score"
                value="87%"
                icon={<Psychology sx={{ fontSize: '3rem' }} />}
                color="#10b981"
                trend="+5%"
                subtitle="Community average"
              />
            </Grid>

            <Grid item xs={12} sm={6} lg={3}>
              <StatCard
                title="Active Members"
                value="2,847"
                icon={<Group sx={{ fontSize: '3rem' }} />}
                color="#f59e0b"
                trend="+156"
                subtitle="New this month"
              />
            </Grid>

            <Grid item xs={12} sm={6} lg={3}>
              <StatCard
                title="Total Revenue"
                value="$12,430"
                icon={<AttachMoney sx={{ fontSize: '3rem' }} />}
                color="#ec4899"
                trend="+18%"
                subtitle="From paid events"
              />
            </Grid>
          </Grid>

          {/* Charts Section */}
          <Grid container spacing={4} mb={6}>
            {/* Niche Score Trends */}
            <Grid item xs={12} lg={8}>
              <Card sx={{ borderRadius: 4, height: 400 }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                    <Typography variant="h5" fontWeight={700}>
                      Niche Score Trends
                    </Typography>
                    <Tooltip title="Track how niche your community events are over time">
                      <IconButton>
                        <Insights />
                      </IconButton>
                    </Tooltip>
                  </Box>

                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={nicheScoreData}>
                      <defs>
                        <linearGradient id="nicheGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0.1} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <RechartsTooltip />
                      <Area
                        type="monotone"
                        dataKey="avgScore"
                        stroke="#6366f1"
                        fillOpacity={1}
                        fill="url(#nicheGradient)"
                        strokeWidth={3}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            {/* Category Distribution */}
            <Grid item xs={12} lg={4}>
              <Card sx={{ borderRadius: 4, height: 400 }}>
                <CardContent>
                  <Typography variant="h5" fontWeight={700} gutterBottom>
                    Category Distribution
                  </Typography>

                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        label={({ name, value }) => `${value}%`}
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                    </PieChart>
                  </ResponsiveContainer>

                  <Box mt={2}>
                    {categoryData.slice(0, 4).map((category) => (
                      <Box key={category.name} display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                        <Box display="flex" alignItems="center">
                          <Box
                            sx={{
                              width: 12,
                              height: 12,
                              backgroundColor: category.color,
                              borderRadius: '50%',
                              mr: 1,
                            }}
                          />
                          <Typography variant="body2" fontWeight={500}>
                            {category.name}
                          </Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                          {category.events} events
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Attendance Patterns & User Engagement */}
          <Grid container spacing={4} mb={6}>
            {/* Attendance Patterns */}
            <Grid item xs={12} lg={8}>
              <Card sx={{ borderRadius: 4 }}>
                <CardContent>
                  <Typography variant="h5" fontWeight={700} gutterBottom>
                    Attendance Patterns by Day & Time
                  </Typography>

                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={attendancePatterns}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <RechartsTooltip />
                      <Legend />
                      <Bar dataKey="morning" stackId="a" fill="#fbbf24" name="Morning" />
                      <Bar dataKey="afternoon" stackId="a" fill="#60a5fa" name="Afternoon" />
                      <Bar dataKey="evening" stackId="a" fill="#a78bfa" name="Evening" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            {/* User Engagement Radar */}
            <Grid item xs={12} lg={4}>
              <Card sx={{ borderRadius: 4 }}>
                <CardContent>
                  <Typography variant="h5" fontWeight={700} gutterBottom>
                    Your vs Community
                  </Typography>

                  <ResponsiveContainer width="100%" height={300}>
                    <RadarChart data={userEngagement}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="category" tick={{ fontSize: 10 }} />
                      <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} />
                      <Radar
                        name="You"
                        dataKey="userScore"
                        stroke="#6366f1"
                        fill="#6366f1"
                        fillOpacity={0.3}
                        strokeWidth={2}
                      />
                      <Radar
                        name="Community Avg"
                        dataKey="communityAvg"
                        stroke="#10b981"
                        fill="#10b981"
                        fillOpacity={0.1}
                        strokeWidth={2}
                      />
                      <Legend />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Top Events & Community Insights */}
          <Grid container spacing={4}>
            {/* Top Performing Events */}
            <Grid item xs={12} lg={8}>
              <Card sx={{ borderRadius: 4 }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                    <Typography variant="h5" fontWeight={700}>
                      Top Performing Events
                    </Typography>
                    <Button
                      size="small"
                      startIcon={<FilterList />}
                      sx={{ fontWeight: 600 }}
                    >
                      Filter
                    </Button>
                  </Box>

                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 700 }}>Event</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Niche Score</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Attendance</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Revenue</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {topEvents.map((event) => (
                          <TableRow key={event.id} hover>
                            <TableCell>
                              <Box>
                                <Typography variant="body1" fontWeight={600}>
                                  {event.title}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  by {event.organizer}
                                </Typography>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={`${event.nicheScore}%`}
                                color={event.nicheScore > 90 ? 'success' : event.nicheScore > 80 ? 'warning' : 'primary'}
                                icon={<Star />}
                              />
                            </TableCell>
                            <TableCell>
                              <Box>
                                <Typography variant="body1" fontWeight={600}>
                                  {event.attendees}/{event.maxAttendees}
                                </Typography>
                                <LinearProgress
                                  variant="determinate"
                                  value={(event.attendees / event.maxAttendees) * 100}
                                  sx={{ mt: 0.5, height: 4, borderRadius: 2 }}
                                />
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body1" fontWeight={600} color="success.main">
                                {event.revenue === 0 ? 'Free' : `$${event.revenue}`}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">
                                {new Date(event.date).toLocaleDateString()}
                              </Typography>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            </Grid>

            {/* Community Insights */}
            <Grid item xs={12} lg={4}>
              <Card sx={{ borderRadius: 4 }}>
                <CardContent>
                  <Typography variant="h5" fontWeight={700} gutterBottom>
                    Community Insights
                  </Typography>

                  {communityInsights.map((insight, index) => (
                    <motion.div
                      key={insight.metric}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                    >
                      <Paper
                        sx={{
                          p: 2,
                          mb: 2,
                          borderRadius: 3,
                          background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
                        }}
                      >
                        <Box display="flex" justifyContent="space-between" alignItems="center">
                          <Box>
                            <Typography variant="h4" fontWeight={800} color="primary">
                              {insight.value}{typeof insight.value === 'number' && insight.value < 10 ? '.0' : ''}
                            </Typography>
                            <Typography variant="body1" fontWeight={600}>
                              {insight.metric}
                            </Typography>
                          </Box>
                          <Box textAlign="right">
                            <Chip
                              label={insight.trend}
                              size="small"
                              color="success"
                              variant="outlined"
                            />
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                              {insight.period}
                            </Typography>
                          </Box>
                        </Box>
                      </Paper>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </motion.div>
      </Container>
    </Box>
  );
};

export default Analytics;