import { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, Grid, Chip, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Skeleton
} from '@mui/material';
import { MonitorHeart, People, Timer, Warning } from '@mui/icons-material';
import { getExams } from '../../api/client';

export default function MonitorExams() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadExams(); }, []);

  const loadExams = async () => {
    try {
      const res = await getExams();
      setExams(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Box>{[1,2,3].map(i => <Skeleton key={i} variant="rounded" height={60} sx={{ mb: 1 }} />)}</Box>;

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
        <MonitorHeart sx={{ fontSize: 32, color: 'primary.main' }} />
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Monitor Exams</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Track active exams and student progress
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={4}>
          <Card sx={{ textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h3" sx={{ fontWeight: 800, color: 'primary.main' }}>{exams.length}</Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>Total Exams</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={4}>
          <Card sx={{ textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h3" sx={{ fontWeight: 800, color: 'success.main' }}>
                {exams.filter(e => e.status === 'PUBLISHED').length}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>Published</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={4}>
          <Card sx={{ textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h3" sx={{ fontWeight: 800, color: 'warning.main' }}>
                {exams.filter(e => e.status === 'DRAFT').length}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>Drafts</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Exam</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Questions</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Duration</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Marks</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Created</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {exams.map((exam) => (
              <TableRow key={exam.id} hover>
                <TableCell>
                  <Typography sx={{ fontWeight: 600 }}>{exam.title}</Typography>
                </TableCell>
                <TableCell>
                  <Chip size="small" label={exam.status}
                    color={exam.status === 'PUBLISHED' ? 'success' : exam.status === 'DRAFT' ? 'warning' : 'default'} />
                </TableCell>
                <TableCell>{exam.questionCount}</TableCell>
                <TableCell>{exam.duration} min</TableCell>
                <TableCell>{exam.totalMarks}</TableCell>
                <TableCell>
                  {exam.createdAt ? new Date(exam.createdAt).toLocaleDateString() : '-'}
                </TableCell>
              </TableRow>
            ))}
            {exams.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} sx={{ textAlign: 'center', py: 4 }}>
                  <Typography sx={{ color: 'text.secondary' }}>No exams found</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
