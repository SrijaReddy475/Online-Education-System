import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import AuthIllustration from '../../components/AuthIllustration';
import {
  Box, Card, CardContent, TextField, Button, Typography, Alert,
  InputAdornment, IconButton, CircularProgress, LinearProgress, Grid
} from '@mui/material';
import {
  Visibility, VisibilityOff, Email, Lock, Person, School,
  CheckCircle, Cancel
} from '@mui/icons-material';
import { register as registerAPI } from '../../api/client';

const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { label: 'One lowercase letter', test: (p) => /[a-z]/.test(p) },
  { label: 'One number', test: (p) => /[0-9]/.test(p) },
  { label: 'One special character (!@#$%^&*)', test: (p) => /[!@#$%^&*(),.?":{}|<>]/.test(p) },
];

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', branch: '', semester: '', section: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const passedRules = PASSWORD_RULES.filter((r) => r.test(form.password));
  const passwordStrength = form.password.length === 0 ? 0 : (passedRules.length / PASSWORD_RULES.length) * 100;
  const isPasswordStrong = passedRules.length === PASSWORD_RULES.length;

  const getStrengthColor = () => {
    if (passwordStrength <= 40) return '#f44336';
    if (passwordStrength <= 70) return '#ff9800';
    return '#4caf50';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!isPasswordStrong) {
      setError('Password does not meet all strength requirements.');
      return;
    }

    setLoading(true);
    try {
      const res = await registerAPI(form);
      setSuccess(res.data.message || 'Registration successful! You can now log in.');
    } catch (err) {
      if (!err.response) {
        setError('Network error: Cannot reach the backend server. Please ensure the backend is running.');
      } else if (err.response.data?.message === 'Validation failed' && err.response.data?.data) {
        // Extract specific validation messages directly
        const errorMessages = Object.values(err.response.data.data).join(' | ');
        setError(`Validation error: ${errorMessages}`);
      } else {
        setError(err.response?.data?.message || 'Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', bgcolor: 'background.default' }}>
      {/* Left Side: Registration Form Pane */}
      <Box sx={{
        flex: { xs: '1 1 100%', md: '0 0 50%', lg: '0 0 45%' },
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        px: { xs: 3, sm: 6, md: 8, lg: 8 },
        py: 4,
        bgcolor: 'background.paper',
        borderRight: 1,
        borderColor: 'divider',
        position: 'relative',
        zIndex: 2,
      }}>
        <Box sx={{ width: '100%', maxWidth: 440, mx: 'auto' }}>
          {/* Logo / Branding */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
            <School sx={{ fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1.25rem', letterSpacing: '0.5px' }}>
              EduTech
            </Typography>
          </Box>

          <Box sx={{ mb: 3 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.5px' }}>
              Create an account
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sign up to begin taking exams and tracking performance
            </Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
          {success && (
            <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
              {success}
              <Box sx={{ mt: 1.5 }}>
                <Button
                  component={Link}
                  to="/login"
                  variant="contained"
                  size="small"
                  color="success"
                  sx={{ fontWeight: 600, textTransform: 'none' }}
                >
                  Go to Login →
                </Button>
              </Box>
            </Alert>
          )}

          {!success && (
            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Full Name"
                value={form.name}
                onChange={handleChange('name')}
                required
                sx={{ mb: 2 }}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Person sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment>
                }}
              />

              <TextField
                fullWidth
                label="Email Address"
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                required
                sx={{ mb: 2 }}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Email sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment>
                }}
              />

              <TextField
                fullWidth
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={handleChange('password')}
                required
                sx={{ mb: 1 }}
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

              {/* Password strength bar */}
              {form.password.length > 0 && (
                <Box sx={{ mb: 2, p: 1.5, borderRadius: 2, bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}>
                  <LinearProgress
                    variant="determinate"
                    value={passwordStrength}
                    sx={{
                      height: 6,
                      borderRadius: 3,
                      mb: 1.5,
                      bgcolor: 'action.disabledBackground',
                      '& .MuiLinearProgress-bar': { bgcolor: getStrengthColor(), borderRadius: 3 },
                    }}
                  />
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    {PASSWORD_RULES.map((rule, i) => {
                      const passed = rule.test(form.password);
                      return (
                        <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          {passed ? (
                            <CheckCircle sx={{ fontSize: 14, color: 'success.main' }} />
                          ) : (
                            <Cancel sx={{ fontSize: 14, color: 'text.disabled' }} />
                          )}
                          <Typography
                            variant="caption"
                            sx={{
                              color: passed ? 'success.dark' : 'text.secondary',
                              fontWeight: passed ? 600 : 400,
                              fontSize: '0.725rem',
                            }}
                          >
                            {rule.label}
                          </Typography>
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              )}

              {/* Student Meta Grid */}
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Branch"
                    placeholder="e.g. CSE"
                    value={form.branch}
                    onChange={handleChange('branch')}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Semester"
                    placeholder="e.g. 5"
                    value={form.semester}
                    onChange={handleChange('semester')}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Section"
                    placeholder="e.g. A"
                    value={form.section}
                    onChange={handleChange('section')}
                  />
                </Grid>
              </Grid>

              <Button
                fullWidth
                type="submit"
                variant="contained"
                size="large"
                disabled={loading || !isPasswordStrong}
                sx={{ py: 1.5, fontWeight: 700, fontSize: '0.95rem' }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Account'}
              </Button>
            </form>
          )}

          <Typography variant="body2" sx={{ textAlign: 'center', mt: 3, color: 'text.secondary' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#2563EB', textDecoration: 'none', fontWeight: 600 }}>
              Sign In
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
