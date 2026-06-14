import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Box, Grid, Card, CardContent, Typography, Chip, LinearProgress,
  Avatar, Skeleton
} from '@mui/material';
import { Quiz, Assessment, Timer, TrendingUp, EmojiEvents, School, CalendarToday } from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import AlertMessage from '../../components/AlertMessage';
import { getStudentExams, getStudentAnalytics } from '../../api/client';
import { useNavigate } from 'react-router-dom';

const StatCard = ({ title, value, icon, color, subtitle }) => (
  <Card sx={{
    bgcolor: 'background.paper',
    border: '1px solid',
    borderColor: 'divider',
    boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.05)',
  }}>
    <CardContent sx={{ p: 2.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontWeight: 600, fontSize: '0.825rem' }}>
            {title}
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block', fontWeight: 500 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        <Avatar sx={{ bgcolor: `${color}12`, color: color, width: 44, height: 44, borderRadius: 2 }}>
          {icon}
        </Avatar>
      </Box>
    </CardContent>
  </Card>
);

// Animation variants for Framer Motion
const container = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function StudentDashboard() {
  const { user } = useAuth();
  const [exams, setExams] = useState([]);
  const [alertMessage, setAlertMessage] = useState('');
  const [showAlert, setShowAlert] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [examsRes, analyticsRes] = await Promise.allSettled([
        getStudentExams(),
        getStudentAnalytics()
      ]);
      if (examsRes.status === 'fulfilled') setExams(examsRes.value.data.data || []);
      if (analyticsRes.status === 'fulfilled') setAnalytics(analyticsRes.value.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box>
        <Skeleton variant="text" width={300} height={40} />
        <Grid container spacing={3} sx={{ mt: 1 }}>
          {[1,2,3,4].map(i => <Grid item xs={12} sm={6} md={3} key={i}><Skeleton variant="rounded" height={120} /></Grid>)}
        </Grid>
      </Box>
    );
  }

  return (
    <Box sx={{ py: 1 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.5px' }}>
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
          Here's your learning progress overview
        </Typography>
      </Box>

      <motion.div variants={container} initial="hidden" animate="visible">
        <Grid container spacing={3} sx={{ mb: 5 }}>
          <Grid item xs={12} sm={6} md={3}>
            <motion.div variants={item}>
              <StatCard title="Available Exams" value={exams.length} icon={<Quiz />} color="#2563EB" subtitle="Ready to attempt" />
            </motion.div>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <motion.div variants={item}>
              <StatCard title="Completed Exams" value={analytics?.totalExams || 0} icon={<Assessment />} color="#0D9488" subtitle="Exams taken" />
            </motion.div>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <motion.div variants={item}>
              <StatCard title="Average Score" value={`${Math.round(analytics?.averageScore || 0)}%`} icon={<TrendingUp />} color="#16A34A" subtitle="Overall performance" />
            </motion.div>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <motion.div variants={item}>
              <StatCard title="Best Score" value={`${Math.round(analytics?.highestScore || 0)}%`} icon={<EmojiEvents />} color="#EA580C" subtitle="Personal best" />
            </motion.div>
          </Grid>
        </Grid>
      </motion.div>

      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2.5, display: 'flex', alignItems: 'center', gap: 1 }}>
        📝 Available Exams
      </Typography>
      <Grid container spacing={3} sx={{ mb: 5 }}>
        {exams.length === 0 ? (
          <Grid item xs={12}>
            <Card sx={{ p: 5, textAlign: 'center', borderStyle: 'dashed' }}>
              <School sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
              <Typography variant="h6" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                No exams available yet
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Check back later for new exams scheduled by your instructor
              </Typography>
            </Card>
          </Grid>
        ) : (
          exams.map((exam) => (
            <Grid item xs={12} sm={6} md={4} key={exam.id}>
              <motion.div variants={item}>
                <Card sx={{ cursor: 'pointer', height: '100%', display: 'flex', flexDirection: 'column', '&:hover': { borderColor: 'primary.main' } }} onClick={() => navigate(`/student/exam/${exam.id}`)}>
                  <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.05rem', lineHeight: 1.3 }}>
                        {exam.title}
                      </Typography>
                      <Chip 
                        label={exam.status} 
                        size="small" 
                        color="primary" 
                        variant="outlined"
                        sx={{ 
                          fontWeight: 700, 
                          fontSize: '0.675rem', 
                          bgcolor: 'rgba(37, 99, 235, 0.12)', 
                          color: 'primary.main' 
                        }} 
                      />
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3, flexGrow: 1, minHeight: 40, lineHeight: 1.5 }}>
                      {exam.description || 'No description provided.'}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                      <Chip size="small" icon={<Timer sx={{ fontSize: '14px !important' }} />} label={`${exam.duration} min`} variant="outlined" sx={{ fontWeight: 600 }} />
                      <Chip size="small" icon={<Assessment sx={{ fontSize: '14px !important' }} />} label={`${exam.totalMarks} marks`} variant="outlined" sx={{ fontWeight: 600 }} />
                      <Chip size="small" label={`${exam.questionCount} Questions`} variant="outlined" sx={{ fontWeight: 600 }} />
                    </Box>
                    {(exam.startTime || exam.endTime) && (
                      <Box sx={{ mt: 2, pt: 1.5, borderTop: '1px solid', borderColor: 'divider', display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                        {exam.startTime && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <CalendarToday sx={{ fontSize: 14, color: 'success.main' }} />
                            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                              Starts: <span style={{ color: 'inherit', fontWeight: 700 }}>{new Date(exam.startTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                            </Typography>
                          </Box>
                        )}
                        {exam.endTime && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <CalendarToday sx={{ fontSize: 14, color: 'error.main' }} />
                            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                              Ends: <span style={{ color: 'inherit', fontWeight: 700 }}>{new Date(exam.endTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))
        )}
      </Grid>

      {showAlert && <AlertMessage message={alertMessage} onClose={() => setShowAlert(false)} />}
      {analytics?.recentResults?.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2.5 }}>
            📊 Recent Results
          </Typography>
          <Grid container spacing={3}>
            {analytics.recentResults.map((result, i) => (
              <Grid item xs={12} sm={6} key={i}>
                <Card sx={{ '&:hover': { borderColor: 'divider' } }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        {result.examTitle}
                      </Typography>
                      <Chip 
                        label={result.grade} 
                        size="small" 
                        color={result.grade?.startsWith('A') ? 'success' : result.grade?.startsWith('B') ? 'info' : 'warning'} 
                        sx={{ fontWeight: 700 }}
                      />
                    </Box>
                    <Box sx={{ mt: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>Score Percentage</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{Math.round(result.percentage)}%</Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={result.percentage || 0}
                        sx={{ 
                          height: 6, 
                          borderRadius: 3, 
                          bgcolor: 'action.hover',
                          '& .MuiLinearProgress-bar': { borderRadius: 3, bgcolor: result.percentage >= 75 ? 'success.main' : 'primary.main' }
                        }} 
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Box>
  );
}
