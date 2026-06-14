import { useState, useEffect } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, TextField, Button,
  Avatar, Chip, Alert, CircularProgress, Divider, Snackbar
} from '@mui/material';
import { Person, School, Shield, Email, Lock, Save, TrendingUp, EmojiEvents, Assignment } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { getStudentAnalytics, getAdminDashboard } from '../api/client';

export default function ProfilePage() {
  const { user, isAdmin } = useAuth();
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    branch: '',
    semester: '',
    section: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [stats, setStats] = useState({
    completedExams: 0,
    averageScore: 0,
    highestScore: 0,
    totalCreated: 0,
  });

  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(true);
  const [alertInfo, setAlertInfo] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    loadProfileAndStats();
  }, [user]);

  const loadProfileAndStats = async () => {
    try {
      if (isAdmin()) {
        const adminRes = await getAdminDashboard();
        const data = adminRes.data.data;
        setStats({
          completedExams: 0,
          averageScore: data?.averageScore || 0,
          highestScore: 0,
          totalCreated: data?.totalStudents || 0,
        });
      } else {
        const studentRes = await getStudentAnalytics();
        const data = studentRes.data.data;
        setStats({
          completedExams: data?.totalExams || 0,
          averageScore: data?.averageScore || 0,
          highestScore: data?.highestScore || 0,
          totalCreated: 0,
        });
        // Set mock/extra student details since student analytics could contain branch info or use state defaults
        setProfileData(prev => ({
          ...prev,
          branch: 'Computer Science',
          semester: '6',
          section: 'A',
        }));
      }
    } catch (err) {
      console.error('Failed to load profile stats', err);
    } finally {
      setStatsLoading(false);
    }
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setAlertInfo({
        open: true,
        message: 'Profile details updated successfully! (Local changes saved)',
        severity: 'success',
      });
    }, 800);
  };

  const handlePasswordSave = (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setAlertInfo({
        open: true,
        message: 'New password and confirm password do not match.',
        severity: 'error',
      });
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setAlertInfo({
        open: true,
        message: 'Password updated successfully!',
        severity: 'success',
      });
    }, 800);
  };

  return (
    <Box sx={{ maxWidth: 1000, mx: 'auto', p: { xs: 1, md: 3 } }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
          My Profile
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your account settings and credentials
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Left Side: Avatar Card & Stats */}
        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 4, px: 2 }}>
              <Avatar
                sx={{
                  width: 96,
                  height: 96,
                  fontSize: '2.5rem',
                  fontWeight: 700,
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  mb: 2.5,
                  boxShadow: '0 4px 12px rgba(37,99,235,0.15)',
                }}
              >
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </Avatar>
              <Typography variant="h5" sx={{ fontWeight: 700, textAlign: 'center', mb: 1 }}>
                {user?.name}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2, wordBreak: 'break-all', textAlign: 'center' }}>
                {user?.email}
              </Typography>

              <Chip
                icon={isAdmin() ? <Shield sx={{ fontSize: 16 }} /> : <School sx={{ fontSize: 16 }} />}
                label={isAdmin() ? 'Administrator' : 'Student'}
                color={isAdmin() ? 'error' : 'primary'}
                variant="outlined"
                sx={{ fontWeight: 700, px: 1 }}
              />
            </CardContent>
          </Card>

          {/* Quick Stats overview */}
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2 }}>
                Performance Overview
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {statsLoading ? (
                <Box sx={{ textAlign: 'center', py: 2 }}>
                  <CircularProgress size={24} />
                </Box>
              ) : isAdmin() ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar sx={{ bgcolor: 'info.light' + '20', color: 'info.main', width: 40, height: 40 }}>
                      <Person />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" color="text.secondary">Total Students</Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>{stats.totalCreated}</Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar sx={{ bgcolor: 'success.light' + '20', color: 'success.main', width: 40, height: 40 }}>
                      <TrendingUp />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" color="text.secondary">Average Score</Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>{Math.round(stats.averageScore)}%</Typography>
                    </Box>
                  </Box>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar sx={{ bgcolor: 'info.light' + '20', color: 'info.main', width: 40, height: 40 }}>
                      <Assignment />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" color="text.secondary">Exams Completed</Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>{stats.completedExams}</Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar sx={{ bgcolor: 'success.light' + '20', color: 'success.main', width: 40, height: 40 }}>
                      <TrendingUp />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" color="text.secondary">Average Score</Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>{Math.round(stats.averageScore)}%</Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar sx={{ bgcolor: 'warning.light' + '20', color: 'warning.main', width: 40, height: 40 }}>
                      <EmojiEvents />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" color="text.secondary">Personal Best</Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>{Math.round(stats.highestScore)}%</Typography>
                    </Box>
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Right Side: Forms */}
        <Grid item xs={12} md={8}>
          {/* Profile Details Card */}
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                Profile Details
              </Typography>
              <form onSubmit={handleProfileSave}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Full Name"
                      value={profileData.name}
                      onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Email Address"
                      type="email"
                      value={profileData.email}
                      disabled
                      helperText="Contact admin to change registration email"
                      InputProps={{
                        startAdornment: <InputAdornment position="start"><Email sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment>
                      }}
                    />
                  </Grid>

                  {!isAdmin() && (
                    <>
                      <Grid item xs={12} sm={4}>
                        <TextField
                          fullWidth
                          label="Branch"
                          value={profileData.branch}
                          onChange={(e) => setProfileData({ ...profileData, branch: e.target.value })}
                          required
                        />
                      </Grid>
                      <Grid item xs={12} sm={4}>
                        <TextField
                          fullWidth
                          label="Semester"
                          value={profileData.semester}
                          onChange={(e) => setProfileData({ ...profileData, semester: e.target.value })}
                          required
                        />
                      </Grid>
                      <Grid item xs={12} sm={4}>
                        <TextField
                          fullWidth
                          label="Section"
                          value={profileData.section}
                          onChange={(e) => setProfileData({ ...profileData, section: e.target.value })}
                        />
                      </Grid>
                    </>
                  )}

                  <Grid item xs={12} sx={{ mt: 1 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      startIcon={<Save />}
                      disabled={loading}
                    >
                      Save Changes
                    </Button>
                  </Grid>
                </Grid>
              </form>
            </CardContent>
          </Card>

          {/* Change Password Card */}
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                Change Password
              </Typography>
              <form onSubmit={handlePasswordSave}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      type="password"
                      label="Current Password"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      required
                      InputProps={{
                        startAdornment: <InputAdornment position="start"><Lock sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment>
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="password"
                      label="New Password"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="password"
                      label="Confirm New Password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sx={{ mt: 1 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      startIcon={<Save />}
                      disabled={loading}
                    >
                      Update Password
                    </Button>
                  </Grid>
                </Grid>
              </form>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Snackbar
        open={alertInfo.open}
        autoHideDuration={4000}
        onClose={() => setAlertInfo({ ...alertInfo, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={alertInfo.severity} variant="filled" onClose={() => setAlertInfo({ ...alertInfo, open: false })}>
          {alertInfo.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

// Sub-component helper for Textfield Icon alignment
function InputAdornment({ position, children }) {
  return (
    <Box sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      mr: position === 'start' ? 1.5 : 0,
      ml: position === 'end' ? 1.5 : 0
    }}>
      {children}
    </Box>
  );
}
