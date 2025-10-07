import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Chip,
  useScrollTrigger,
  Slide,
  Badge,
  Tooltip,
  InputBase,
  alpha,
  Divider,
} from '@mui/material';
import {
  Search,
  Add,
  AccountCircle,
  Notifications,
  Settings,
  ExitToApp,
  Home,
  Analytics,
  TrendingUp,
} from '@mui/icons-material';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';

function HideOnScroll({ children }) {
  const trigger = useScrollTrigger({
    target: window,
    threshold: 100,
  });

  return (
    <Slide appear={false} direction="down" in={!trigger}>
      {children}
    </Slide>
  );
}

const SearchBox = ({ onSearch }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim());
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        position: 'relative',
        borderRadius: 3,
        backgroundColor: alpha('#ffffff', 0.15),
        '&:hover': {
          backgroundColor: alpha('#ffffff', 0.25),
        },
        marginLeft: 2,
        marginRight: 2,
        width: { xs: '100%', sm: 'auto' },
        minWidth: { sm: 300 },
      }}
    >
      <Box
        sx={{
          padding: '0 16px',
          height: '100%',
          position: 'absolute',
          pointerEvents: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Search sx={{ color: 'rgba(255, 255, 255, 0.7)' }} />
      </Box>
      <InputBase
        placeholder="Search niche events..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        sx={{
          color: 'white',
          width: '100%',
          '& .MuiInputBase-input': {
            padding: '8px 8px 8px 48px',
            transition: 'width 0.3s',
            width: '100%',
            '&::placeholder': {
              color: 'rgba(255, 255, 255, 0.7)',
              opacity: 1,
            },
          },
        }}
      />
    </Box>
  );
};

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout, loading } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);
  const [notificationsAnchor, setNotificationsAnchor] = useState(null);
  const [unreadNotifications] = useState(3); // Mock notification count

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleNotifications = (event) => {
    setNotificationsAnchor(event.currentTarget);
  };

  const handleCloseNotifications = () => {
    setNotificationsAnchor(null);
  };

  const handleLogout = () => {
    logout();
    handleClose();
    navigate('/');
  };

  const handleSearch = (query) => {
    navigate(`/?search=${encodeURIComponent(query)}`);
  };

  const isActivePage = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const navItems = [
    { label: 'Explore', path: '/', icon: <Home /> },
    { label: 'Analytics', path: '/analytics', icon: <Analytics /> },
  ];

  return (
    <HideOnScroll>
      <AppBar 
        position="fixed" 
        elevation={0}
        sx={{
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.95) 0%, rgba(236, 72, 153, 0.95) 100%)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <Toolbar sx={{ px: { xs: 2, sm: 3 } }}>
          {/* Logo and Brand */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Box
              component={Link}
              to="/"
              sx={{
                display: 'flex',
                alignItems: 'center',
                textDecoration: 'none',
                color: 'white',
                mr: 4,
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.8) 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mr: 2,
                  fontWeight: 800,
                  fontSize: '1.5rem',
                  color: '#6366f1',
                }}
              >
                N
              </Box>
              <Typography
                variant="h6"
                component="div"
                sx={{
                  fontWeight: 800,
                  fontSize: '1.5rem',
                  background: 'linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.9) 100%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  display: { xs: 'none', sm: 'block' },
                }}
              >
                Niche
              </Typography>
            </Box>
          </motion.div>

          {/* Navigation Links */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1, mr: 2 }}>
            {navItems.map((item) => (
              <Button
                key={item.path}
                component={Link}
                to={item.path}
                startIcon={item.icon}
                sx={{
                  color: 'white',
                  fontWeight: 600,
                  px: 2,
                  py: 1,
                  borderRadius: 2,
                  backgroundColor: isActivePage(item.path) ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.15)',
                  },
                  transition: 'all 0.3s ease',
                }}
              >
                {item.label}
              </Button>
            ))}
            {isAuthenticated && (
              <Button
                component={Link}
                to="/create-event"
                startIcon={<Add />}
                sx={{
                  color: 'white',
                  fontWeight: 600,
                  px: 2,
                  py: 1,
                  borderRadius: 2,
                  backgroundColor: isActivePage('/create-event') ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.15)',
                  },
                  transition: 'all 0.3s ease',
                }}
              >
                Create Event
              </Button>
            )}
          </Box>

          {/* Search Box */}
          <Box sx={{ flexGrow: 1, display: { xs: 'none', sm: 'block' } }}>
            <SearchBox onSearch={handleSearch} />
          </Box>

          {/* Right Side - User Actions */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {isAuthenticated ? (
              <>
                {/* Notifications */}
                <Tooltip title="Notifications">
                  <IconButton
                    size="large"
                    onClick={handleNotifications}
                    sx={{ color: 'white' }}
                  >
                    <Badge badgeContent={unreadNotifications} color="error">
                      <Notifications />
                    </Badge>
                  </IconButton>
                </Tooltip>

                {/* User Profile */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  {user && (
                    <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1 }}>
                      <Chip
                        icon={<TrendingUp />}
                        label={`Niche Score: ${user.nicheScore || 85}%`}
                        size="small"
                        sx={{
                          backgroundColor: 'rgba(255, 255, 255, 0.2)',
                          color: 'white',
                          fontWeight: 600,
                          '& .MuiChip-icon': { color: 'white' },
                        }}
                      />
                    </Box>
                  )}
                  
                  <Tooltip title="Account">
                    <IconButton
                      size="large"
                      onClick={handleMenu}
                      sx={{ p: 0 }}
                    >
                      <Avatar
                        sx={{
                          width: 40,
                          height: 40,
                          background: 'linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.9) 100%)',
                          color: '#6366f1',
                          fontWeight: 700,
                          fontSize: '1rem',
                        }}
                      >
                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                      </Avatar>
                    </IconButton>
                  </Tooltip>
                </Box>

                {/* User Menu */}
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleClose}
                  transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                  anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                  PaperProps={{
                    sx: {
                      mt: 1,
                      borderRadius: 3,
                      minWidth: 200,
                      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
                    },
                  }}
                >
                  <Box sx={{ px: 2, py: 1 }}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Signed in as
                    </Typography>
                    <Typography variant="body1" fontWeight={600}>
                      {user?.name || 'User'}
                    </Typography>
                  </Box>
                  <Divider />
                  
                  <MenuItem onClick={() => { handleClose(); navigate('/profile'); }}>
                    <AccountCircle sx={{ mr: 2 }} />
                    Profile
                  </MenuItem>
                  <MenuItem onClick={() => { handleClose(); navigate('/analytics'); }}>
                    <Analytics sx={{ mr: 2 }} />
                    Analytics
                  </MenuItem>
                  <MenuItem onClick={() => { handleClose(); navigate('/profile'); }}>
                    <Settings sx={{ mr: 2 }} />
                    Settings
                  </MenuItem>
                  
                  <Divider />
                  <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                    <ExitToApp sx={{ mr: 2 }} />
                    Logout
                  </MenuItem>
                </Menu>

                {/* Notifications Menu */}
                <Menu
                  anchorEl={notificationsAnchor}
                  open={Boolean(notificationsAnchor)}
                  onClose={handleCloseNotifications}
                  transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                  anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                  PaperProps={{
                    sx: {
                      mt: 1,
                      borderRadius: 3,
                      minWidth: 300,
                      maxHeight: 400,
                      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
                    },
                  }}
                >
                  <Box sx={{ px: 2, py: 1 }}>
                    <Typography variant="h6" fontWeight={600}>
                      Notifications
                    </Typography>
                  </Box>
                  <Divider />
                  
                  <MenuItem>
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        New event recommendation
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        "Urban Sketching Workshop" matches your interests
                      </Typography>
                    </Box>
                  </MenuItem>
                  <MenuItem>
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        Event reminder
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        "Fermentation Circle" starts in 2 hours
                      </Typography>
                    </Box>
                  </MenuItem>
                  <MenuItem>
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        Connection made
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Sarah Chen wants to connect
                      </Typography>
                    </Box>
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <AnimatePresence>
                {!loading && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        component={Link}
                        to="/login"
                        variant="outlined"
                        sx={{
                          color: 'white',
                          borderColor: 'rgba(255, 255, 255, 0.5)',
                          fontWeight: 600,
                          '&:hover': {
                            borderColor: 'white',
                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                          },
                        }}
                      >
                        Login
                      </Button>
                      <Button
                        component={Link}
                        to="/register"
                        variant="contained"
                        sx={{
                          fontWeight: 600,
                          background: 'rgba(255, 255, 255, 0.2)',
                          backdropFilter: 'blur(10px)',
                          '&:hover': {
                            background: 'rgba(255, 255, 255, 0.3)',
                          },
                        }}
                      >
                        Join Niche
                      </Button>
                    </Box>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </Box>
        </Toolbar>
      </AppBar>
    </HideOnScroll>
  );
};

export default Navbar;