import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, AppBar, Toolbar, Typography, IconButton, List, ListItem,
  ListItemButton, ListItemIcon, ListItemText, Avatar, Divider, Chip,
  useMediaQuery, useTheme, Tooltip, Badge, Menu, MenuItem, Button
} from '@mui/material';
import {
  Menu as MenuIcon, Dashboard, Quiz, Assessment, Analytics,
  Notifications, Settings, Logout, DarkMode, LightMode,
  Add, People, SmartToy, MonitorHeart, School, ChevronLeft
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useThemeMode } from '../contexts/ThemeContext';
import { getNotifications, getUnreadCount, markAsRead, markAllAsRead } from '../api/client';

const DRAWER_WIDTH = 260;

const studentMenu = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/student' },
  { text: 'My Exams', icon: <Quiz />, path: '/student/exams' },
  { text: 'Results', icon: <Assessment />, path: '/student/results' },
  { text: 'Analytics', icon: <Analytics />, path: '/student/analytics' },
];

const adminMenu = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/admin' },
  { text: 'Create Exam', icon: <Add />, path: '/admin/create-exam' },
  { text: 'Question Bank', icon: <Quiz />, path: '/admin/questions' },
  { text: 'AI Generator', icon: <SmartToy />, path: '/admin/ai-generator' },
  { text: 'Monitor', icon: <MonitorHeart />, path: '/admin/monitor' },
  { text: 'Students', icon: <People />, path: '/admin/students' },
];

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const { mode, toggleTheme } = useThemeMode();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [notificationAnchorEl, setNotificationAnchorEl] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      loadNotifications();
      const interval = setInterval(loadNotifications, 60000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const loadNotifications = async () => {
    try {
      const resCount = await getUnreadCount();
      setUnreadCount(resCount.data.data.count);
    } catch (e) {
      console.error('Failed to load notification count', e);
    }
  };

  const handleNotificationClick = async (event) => {
    setNotificationAnchorEl(event.currentTarget);
    try {
      const res = await getNotifications();
      setNotifications(res.data.data || []);
    } catch (e) {
      console.error('Failed to load notifications', e);
    }
  };

  const handleNotificationClose = () => {
    setNotificationAnchorEl(null);
  };

  const handleMarkAsRead = async (id) => {
    try {
      await markAsRead(id);
      setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(Math.max(0, unreadCount - 1));
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (e) {
      console.error(e);
    }
  };

  const menuItems = isAdmin() ? adminMenu : studentMenu;

  const drawer = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', bgcolor: mode === 'dark' ? '#0F172A' : '#FFFFFF' }}>
      <Box sx={{
        p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5,
        borderBottom: 1,
        borderColor: 'divider',
        bgcolor: mode === 'dark' ? '#0B0F19' : '#F8FAFC',
      }}>
        <School sx={{ fontSize: 28, color: 'primary.main' }} />
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1.05rem', lineHeight: 1.2 }}>
            EduTech
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem', fontWeight: 500 }}>
            Smart Exam System
          </Typography>
        </Box>
      </Box>

      <List sx={{ flex: 1, px: 1.5, pt: 2 }}>
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => { navigate(item.path); isMobile && setMobileOpen(false); }}
                sx={{
                  borderRadius: 1.5, minHeight: 40,
                  ...(isActive && {
                    bgcolor: mode === 'dark' ? 'rgba(56, 189, 248, 0.15)' : 'rgba(30, 58, 138, 0.08)',
                    color: 'primary.main',
                    '& .MuiListItemIcon-root': { color: 'primary.main' },
                    '&:hover': { bgcolor: mode === 'dark' ? 'rgba(56, 189, 248, 0.2)' : 'rgba(30, 58, 138, 0.12)' },
                  }),
                  ...(!isActive && {
                    color: 'text.secondary',
                    '&:hover': {
                      bgcolor: mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
                      color: 'text.primary',
                      '& .MuiListItemIcon-root': { color: 'text.primary' },
                    },
                  }),
                }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: isActive ? 'primary.main' : 'text.secondary', transition: 'color 0.2s' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.text}
                  primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: isActive ? 700 : 500 }} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ opacity: 0.08 }} />

      <Box sx={{ p: 2 }}>
        <Box 
          onClick={() => { navigate(isAdmin() ? '/admin/profile' : '/student/profile'); isMobile && setMobileOpen(false); }}
          sx={{
            display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5,
            borderRadius: 2,
            cursor: 'pointer',
            bgcolor: mode === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)',
            border: '1px solid',
            borderColor: 'transparent',
            transition: 'all 0.2s ease',
            '&:hover': {
              bgcolor: mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
              borderColor: 'divider',
            },
          }}
        >
          <Avatar sx={{
            width: 36, height: 36, fontSize: '0.95rem', fontWeight: 700,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
          }}>
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, noWrap: true, fontSize: '0.85rem' }}>
              {user?.name || 'User'}
            </Typography>
            <Chip size="small" label={user?.role || 'USER'}
              sx={{
                height: 18, fontSize: '0.625rem', fontWeight: 700,
                bgcolor: isAdmin() ? 'error.light' + '15' : 'primary.light' + '15',
                color: isAdmin() ? 'error.main' : 'primary.main',
              }}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar position="fixed" elevation={0}
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
          bgcolor: mode === 'dark' ? 'rgba(10,14,26,0.8)' : 'rgba(255,255,255,0.8)',
          backdropFilter: 'blur(12px)',
          borderBottom: `1px solid ${mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
          color: 'text.primary',
        }}>
        <Toolbar>
          <IconButton edge="start" onClick={() => setMobileOpen(!mobileOpen)}
            sx={{ mr: 2, display: { md: 'none' } }}>
            <MenuIcon />
          </IconButton>

          <Box sx={{ flex: 1 }} />

          <Tooltip title={mode === 'dark' ? 'Light mode' : 'Dark mode'}>
            <IconButton onClick={toggleTheme} sx={{ mr: 1 }}>
              {mode === 'dark' ? <LightMode /> : <DarkMode />}
            </IconButton>
          </Tooltip>

          <Tooltip title="Notifications">
            <IconButton sx={{ mr: 1 }} onClick={handleNotificationClick}>
              <Badge badgeContent={unreadCount} color="error">
                <Notifications />
              </Badge>
            </IconButton>
          </Tooltip>
          <Menu
            anchorEl={notificationAnchorEl}
            open={Boolean(notificationAnchorEl)}
            onClose={handleNotificationClose}
            PaperProps={{ sx: { width: 320, maxHeight: 400 } }}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle1" fontWeight={700}>Notifications</Typography>
              {unreadCount > 0 && (
                <Button size="small" onClick={handleMarkAllAsRead}>Mark all read</Button>
              )}
            </Box>
            <Divider />
            {notifications.length === 0 ? (
              <MenuItem disabled><Typography variant="body2">No notifications.</Typography></MenuItem>
            ) : (
              notifications.map((n) => (
                <MenuItem key={n.id} onClick={() => !n.isRead && handleMarkAsRead(n.id)}
                          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', bgcolor: n.isRead ? 'transparent' : 'action.selected', whiteSpace: 'normal' }}>
                  <Typography variant="body2" fontWeight={n.isRead ? 400 : 700}>{n.title}</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ width: '100%', mt: 0.5 }}>{n.message}</Typography>
                  <Typography variant="caption" color="primary" sx={{ mt: 0.5 }}>{new Date(n.createdAt).toLocaleString()}</Typography>
                </MenuItem>
              ))
            )}
          </Menu>

          <Tooltip title="Logout">
            <IconButton onClick={() => { logout(); navigate('/login'); }} color="error">
              <Logout />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: 0 }}>
        <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}>
          {drawer}
        </Drawer>
        <Drawer variant="permanent"
          sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
          open>
          {drawer}
        </Drawer>
      </Box>

      <Box component="main" sx={{
        flexGrow: 1, p: 3, width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
        mt: '64px', minHeight: 'calc(100vh - 64px)',
      }}>
        <Outlet />
      </Box>
    </Box>
  );
}
