import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Box, TextField, Button, Typography, Alert,
  ToggleButton, ToggleButtonGroup, InputAdornment, IconButton, CircularProgress,
  Checkbox, FormControlLabel
} from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock, School, AdminPanelSettings, Person } from '@mui/icons-material';
import { login as loginAPI } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import AuthIllustration from '../../components/AuthIllustration';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('STUDENT');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await loginAPI({ email, password });
      const data = res.data.data;

      // 🔐 Security: block login if returned role doesn't match selected role
      if (data.role !== selectedRole) {
        const expected = selectedRole === 'ADMIN' ? 'an Admin' : 'a Student';
        setError(`Access denied. This account is not ${expected} account. Please select the correct role.`);
        setLoading(false);
        return;
      }

      loginUser({ id: data.id, name: data.name, email: data.email, role: data.role }, data.token);
      navigate(data.role === 'ADMIN' ? '/admin' : '/student');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    alert('Password reset functionality is not configured. Please contact the administrator.');
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', bgcolor: 'background.default' }}>
      {/* Left Side: Login Form Pane */}
      <Box sx={{
        flex: { xs: '1 1 100%', md: '0 0 50%', lg: '0 0 42%' },
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        px: { xs: 3, sm: 6, md: 8, lg: 10 },
        py: 4,
        bgcolor: 'background.paper',
        borderRight: 1,
        borderColor: 'divider',
        position: 'relative',
        zIndex: 2,
      }}>
        <Box sx={{ width: '100%', maxWidth: 400, mx: 'auto' }}>
          {/* Logo / Branding */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
            <School sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1.25rem', letterSpacing: '0.5px' }}>
              EduTech
            </Typography>
          </Box>

          <Box sx={{ mb: 4 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.5px' }}>
              Welcome back
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Enter your credentials to access your dashboard
            </Typography>
          </Box>

          {/* 🔐 Role Selector */}
          <Box sx={{ mb: 3 }}>
            <ToggleButtonGroup
              value={selectedRole}
              exclusive
              onChange={(_, val) => val && setSelectedRole(val)}
              fullWidth
              size="small"
              sx={{
                bgcolor: 'action.hover',
                border: 'none',
                borderRadius: 2,
                p: 0.5,
                '& .MuiToggleButtonGroup-grouped': {
                  border: 'none',
                  '&:not(:first-of-type)': {
                    borderRadius: 2,
                  },
                  '&:first-of-type': {
                    borderRadius: 2,
                  },
                },
              }}
            >
              <ToggleButton value="STUDENT" sx={{
                textTransform: 'none',
                fontWeight: 600,
                py: 1,
                color: 'text.secondary',
                '&.Mui-selected': {
                  bgcolor: 'background.paper',
                  color: 'primary.main',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                  '&:hover': { bgcolor: 'background.paper' },
                },
              }}>
                <Person sx={{ mr: 1, fontSize: 18 }} /> Student
              </ToggleButton>
              <ToggleButton value="ADMIN" sx={{
                textTransform: 'none',
                fontWeight: 600,
                py: 1,
                color: 'text.secondary',
                '&.Mui-selected': {
                  bgcolor: 'background.paper',
                  color: 'primary.main',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                  '&:hover': { bgcolor: 'background.paper' },
                },
              }}>
                <AdminPanelSettings sx={{ mr: 1, fontSize: 18 }} /> Administrator
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              sx={{ mb: 2.5 }}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Email sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment>
              }}
            />

            <TextField
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              sx={{ mb: 2 }}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Lock sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment>,
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                      {showPassword ? <VisibilityOff sx={{ fontSize: 20 }} /> : <Visibility sx={{ fontSize: 20 }} />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {/* Remember Me and Forgot Password */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    color="primary"
                  />
                }
                label={<Typography variant="body2" color="text.secondary">Remember me</Typography>}
              />
              <Link
                to="#"
                onClick={handleForgotPassword}
                style={{
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: '#2563EB',
                  textDecoration: 'none'
                }}
              >
                Forgot password?
              </Link>
            </Box>

            <Button
              fullWidth
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ py: 1.5, fontWeight: 700, fontSize: '0.95rem' }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
            </Button>
          </form>

          <Typography variant="body2" sx={{ textAlign: 'center', mt: 4, color: 'text.secondary' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#2563EB', textDecoration: 'none', fontWeight: 600 }}>
              Sign Up
            </Link>
          </Typography>
        </Box>
      </Box>

      {/* Right Side: Visual Pane (Hidden on mobile) */}
      <Box sx={{
        flex: 1,
        display: { xs: 'none', md: 'flex' },
        position: 'relative',
        overflow: 'hidden',
      }}>
        <AuthIllustration />
      </Box>
    </Box>
  );
}
