import { Box, Button, Container, Typography, Grid, Card, CardContent } from '@mui/material';
import { Link } from 'react-router-dom';
import { AutoAwesome, Security, Equalizer, Code, School } from '@mui/icons-material';

export default function LandingPage() {
  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      bgcolor: '#0B0F19',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background Subtle Blobs */}
      <Box sx={{
        position: 'absolute', width: 600, height: 600, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(37,99,235,0.05) 0%, transparent 70%)',
        top: '-15%', left: '-10%',
      }} />
      <Box sx={{
        position: 'absolute', width: 500, height: 500, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(56,189,248,0.04) 0%, transparent 70%)',
        bottom: '-10%', right: '-10%',
      }} />

      {/* Navigation Layer */}
      <Box sx={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '1.5rem 5%', position: 'relative', zIndex: 10,
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        backdropFilter: 'blur(10px)',
        bgcolor: 'rgba(11, 15, 25, 0.7)',
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <School sx={{ fontSize: 28, color: '#38BDF8' }} />
          <Typography variant="h6" sx={{
            fontWeight: 800,
            color: '#FFFFFF',
            letterSpacing: '0.5px'
          }}>
            EduTech
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button component={Link} to="/login" variant="text" sx={{
            color: '#94A3B8',
            fontWeight: 600,
            textTransform: 'none',
            px: 2,
            '&:hover': { color: '#FFFFFF' }
          }}>
            Log In
          </Button>
          <Button component={Link} to="/register" variant="contained" sx={{
            bgcolor: '#2563EB',
            color: '#FFFFFF',
            borderRadius: 2, px: 3, fontWeight: 700,
            textTransform: 'none',
            '&:hover': { bgcolor: '#1D4ED8' }
          }}>
            Get Started
          </Button>
        </Box>
      </Box>

      {/* Hero Section */}
      <Container maxWidth="lg" sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', py: { xs: 8, md: 10 }, position: 'relative', zIndex: 10 }}>
        <Grid container spacing={6} alignItems="center">
          <Grid item xs={12} md={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="overline" sx={{ color: '#38BDF8', fontWeight: 700, letterSpacing: '2px', display: 'block', mb: 1 }}>
                The Next Generation of Assessments
              </Typography>
              <Typography variant="h2" sx={{
                color: '#FFFFFF', fontWeight: 800, lineHeight: 1.15, mb: 3,
                letterSpacing: '-1.5px',
                background: 'linear-gradient(180deg, #FFFFFF 0%, #CBD5E1 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
                Evaluate Skills with Unmatched Precision
              </Typography>
              <Typography variant="body1" sx={{ color: '#94A3B8', mb: 5, fontSize: '1.05rem', fontWeight: 400, lineHeight: 1.6 }}>
                EduTech is a secure, AI-powered online examination platform for schools and modern enterprises. Generate tests instantly, monitor candidates via distraction-free lockouts, and inspect insights natively.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button component={Link} to="/register" variant="contained" size="large" sx={{
                  bgcolor: '#2563EB',
                  color: '#FFFFFF',
                  borderRadius: 2, px: 4, py: 1.75, fontSize: '1rem', fontWeight: 700,
                  textTransform: 'none',
                  boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
                  '&:hover': { bgcolor: '#1D4ED8', boxShadow: '0 6px 20px rgba(37,99,235,0.4)' }
                }}>
                  Start for Free
                </Button>
                <Button component={Link} to="/login" variant="outlined" size="large" sx={{
                  color: '#FFFFFF',
                  borderColor: 'rgba(255,255,255,0.15)',
                  borderRadius: 2, px: 4, py: 1.75, fontSize: '1rem', fontWeight: 600,
                  textTransform: 'none',
                  '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.03)' }
                }}>
                  Sign In
                </Button>
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ position: 'relative' }}>
              <Grid container spacing={3}>
                <Grid item xs={6}>
                  <MotionCard>
                    <AutoAwesome sx={{ color: '#38BDF8', fontSize: 32, mb: 1.5 }} />
                    <Typography variant="subtitle1" sx={{ color: '#FFFFFF', fontWeight: 700, mb: 1 }}>AI Test Gen</Typography>
                    <Typography variant="body2" sx={{ color: '#94A3B8', fontSize: '0.8rem', lineHeight: 1.5 }}>Create robust exams in seconds using intelligent prompting.</Typography>
                  </MotionCard>
                </Grid>
                <Grid item xs={6}>
                  <MotionCard sx={{ mt: 3 }}>
                    <Security sx={{ color: '#EF4444', fontSize: 32, mb: 1.5 }} />
                    <Typography variant="subtitle1" sx={{ color: '#FFFFFF', fontWeight: 700, mb: 1 }}>Lockdown Engine</Typography>
                    <Typography variant="body2" sx={{ color: '#94A3B8', fontSize: '0.8rem', lineHeight: 1.5 }}>Prevent fraud with built-in tab tracking and browser focus warnings.</Typography>
                  </MotionCard>
                </Grid>
                <Grid item xs={6}>
                  <MotionCard sx={{ mt: -3 }}>
                    <Code sx={{ color: '#10B981', fontSize: 32, mb: 1.5 }} />
                    <Typography variant="subtitle1" sx={{ color: '#FFFFFF', fontWeight: 700, mb: 1 }}>Live Coding</Typography>
                    <Typography variant="body2" sx={{ color: '#94A3B8', fontSize: '0.8rem', lineHeight: 1.5 }}>Assess developer candidates natively with integrated compilers.</Typography>
                  </MotionCard>
                </Grid>
                <Grid item xs={6}>
                  <MotionCard>
                    <Equalizer sx={{ color: '#F59E0B', fontSize: 32, mb: 1.5 }} />
                    <Typography variant="subtitle1" sx={{ color: '#FFFFFF', fontWeight: 700, mb: 1 }}>Deep Analytics</Typography>
                    <Typography variant="body2" sx={{ color: '#94A3B8', fontSize: '0.8rem', lineHeight: 1.5 }}>Analyze score distribution and accuracy breakdown in real-time.</Typography>
                  </MotionCard>
                </Grid>
              </Grid>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}

function MotionCard({ children, sx }) {
  return (
    <Card sx={{
      background: 'rgba(30, 41, 59, 0.4)',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: 3,
      color: '#FFFFFF',
      boxShadow: 'none',
      transition: 'border-color 0.25s, background-color 0.25s, transform 0.25s',
      '&:hover': {
        transform: 'translateY(-4px)',
        borderColor: 'rgba(56, 189, 248, 0.2)',
        background: 'rgba(30, 41, 59, 0.6)',
      },
      ...sx
    }}>
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        {children}
      </CardContent>
    </Card>
  );
}
