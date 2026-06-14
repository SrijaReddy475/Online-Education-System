import { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, Button, Chip, Grid, TextField,
  InputAdornment, Dialog, DialogTitle, DialogContent, DialogActions, Skeleton
} from '@mui/material';
import { Search, Timer, Assessment, PlayArrow, Quiz } from '@mui/icons-material';
import { getStudentExams } from '../../api/client';
import { useNavigate } from 'react-router-dom';

export default function ExamList() {
  const [exams, setExams] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmExam, setConfirmExam] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadExams();
  }, []);

  const loadExams = async () => {
    try {
      const res = await getStudentExams();
      setExams(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = exams.filter(e =>
    e.title?.toLowerCase().includes(search.toLowerCase()) ||
    e.description?.toLowerCase().includes(search.toLowerCase())
  );

  const handleStartExam = (exam) => {
    setConfirmExam(exam);
  };

  const confirmStart = () => {
    navigate(`/student/exam/${confirmExam.id}`);
    setConfirmExam(null);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>My Exams</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Browse and attempt available exams
          </Typography>
        </Box>
      </Box>

      <TextField fullWidth placeholder="Search exams..." value={search}
        onChange={(e) => setSearch(e.target.value)} sx={{ mb: 3 }}
        InputProps={{
          startAdornment: <InputAdornment position="start"><Search /></InputAdornment>
        }} />

      {loading ? (
        <Grid container spacing={3}>
          {[1,2,3].map(i => <Grid item xs={12} sm={6} md={4} key={i}><Skeleton variant="rounded" height={220} /></Grid>)}
        </Grid>
      ) : (
        <Grid container spacing={3}>
          {filtered.map((exam) => (
            <Grid item xs={12} sm={6} md={4} key={exam.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Box sx={{
                  height: 6, width: '100%',
                  bgcolor: exam.isAdaptive ? 'warning.main' : 'primary.main',
                }} />
                <CardContent sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.05rem' }}>
                      {exam.title}
                    </Typography>
                    {exam.isAdaptive && (
                      <Chip label="AI Adaptive" size="small"
                        sx={{ bgcolor: 'warning.light' + '15', color: 'warning.dark', fontWeight: 600, fontSize: '0.7rem' }} />
                    )}
                  </Box>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2, flex: 1 }}>
                    {exam.description || 'No description available'}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                    <Chip size="small" icon={<Timer />} label={`${exam.duration} min`} variant="outlined" />
                    <Chip size="small" icon={<Assessment />} label={`${exam.totalMarks} marks`} variant="outlined" />
                    <Chip size="small" icon={<Quiz />} label={`${exam.questionCount} questions`} variant="outlined" />
                  </Box>
                  <Button fullWidth variant="contained" startIcon={<PlayArrow />}
                    onClick={() => handleStartExam(exam)} sx={{ mt: 'auto' }}>
                    Start Exam
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
          {filtered.length === 0 && (
            <Grid item xs={12}>
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <Quiz sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" sx={{ color: 'text.secondary' }}>No exams found</Typography>
              </Box>
            </Grid>
          )}
        </Grid>
      )}

      <Dialog open={!!confirmExam} onClose={() => setConfirmExam(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>⚠️ Start Exam</DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            You are about to start <strong>{confirmExam?.title}</strong>.
          </Typography>
          <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 2 }}>
            <Typography variant="body2">⏱ Duration: <strong>{confirmExam?.duration} minutes</strong></Typography>
            <Typography variant="body2">📝 Questions: <strong>{confirmExam?.questionCount}</strong></Typography>
            <Typography variant="body2">📊 Total Marks: <strong>{confirmExam?.totalMarks}</strong></Typography>
          </Box>
          <Typography variant="body2" sx={{ mt: 2, color: 'warning.main' }}>
            ⚠️ Once started, the timer cannot be paused. Tab switching will be monitored.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setConfirmExam(null)}>Cancel</Button>
          <Button variant="contained" onClick={confirmStart}>Start Now</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
