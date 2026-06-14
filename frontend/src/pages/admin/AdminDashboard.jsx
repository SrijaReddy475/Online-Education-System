import { useState, useEffect } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Avatar, Skeleton, Chip, Divider,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  Button, TextField, InputAdornment
} from '@mui/material';
import {
  People, Quiz, Assessment, TrendingUp, School, Add, SmartToy,
  MonitorHeart, GroupAdd, Search, FileDownload
} from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getAdminDashboard, getExams } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const StatCard = ({ title, value, icon, color, subtitle }) => (
  <Card sx={{
    bgcolor: 'background.paper',
    border: '1px solid',
    borderColor: 'divider',
    boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.05)',
  }}>
    <CardContent sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontWeight: 600, fontSize: '0.825rem' }}>{title}</Typography>
          <Typography variant="h3" sx={{ fontWeight: 800, color: 'text.primary' }}>{value}</Typography>
          {subtitle && <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>{subtitle}</Typography>}
        </Box>
        <Avatar sx={{ bgcolor: `${color}12`, color, width: 48, height: 48, borderRadius: 2 }}>{icon}</Avatar>
      </Box>
    </CardContent>
  </Card>
);

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [dashRes, examsRes] = await Promise.allSettled([getAdminDashboard(), getExams()]);
      if (dashRes.status === 'fulfilled') setStats(dashRes.value.data.data);
      if (examsRes.status === 'fulfilled') setExams(examsRes.value.data.data || []);
    } catch (err) {}
    setLoading(false);
  };

  const handleExportData = () => {
    alert('Exporting report as CSV...');
  };

  if (loading) {
    return (
      <Box>
        <Skeleton variant="text" width={300} height={40} />
        <Grid container spacing={3} sx={{ mt: 1 }}>
          {[1,2,3,4].map(i => <Grid item xs={12} sm={6} md={3} key={i}><Skeleton variant="rounded" height={130} /></Grid>)}
        </Grid>
      </Box>
    );
  }

  // Filter submissions by search query
  const filteredSubmissions = stats?.recentSubmissions?.filter(sub =>
    sub.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sub.examTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sub.studentEmail.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  // Prepare chart data based on recent submissions
  const chartData = stats?.recentSubmissions?.slice(0, 8).map(sub => ({
    name: sub.studentName.split(' ')[0],
    Score: Math.round(sub.percentage),
  })).reverse() || [];

  return (
    <Box sx={{ py: 1 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.5px' }}>Admin Dashboard 🛡️</Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
            Overview of students performance and system status
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<FileDownload />}
          onClick={handleExportData}
          sx={{ fontWeight: 600 }}
        >
          Export Reports
        </Button>
      </Box>

      {/* Quick Actions Panel */}
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'text.secondary' }}>
        Quick Management Actions
      </Typography>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={6} sm={3}>
          <Button
            fullWidth
            variant="contained"
            color="primary"
            startIcon={<Add />}
            onClick={() => navigate('/admin/create-exam')}
            sx={{ py: 1.5, fontWeight: 700 }}
          >
            Create Exam
          </Button>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<SmartToy />}
            onClick={() => navigate('/admin/ai-generator')}
            sx={{ py: 1.5, fontWeight: 700 }}
          >
            AI Question Gen
          </Button>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<MonitorHeart />}
            onClick={() => navigate('/admin/monitor')}
            sx={{ py: 1.5, fontWeight: 700 }}
          >
            Monitor Live
          </Button>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<GroupAdd />}
            onClick={() => navigate('/admin/students')}
            sx={{ py: 1.5, fontWeight: 700 }}
          >
            Manage Students
          </Button>
        </Grid>
      </Grid>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Students" value={stats?.totalStudents || 0} icon={<People />} color="#2563EB" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Exams" value={exams.length} icon={<Quiz />} color="#0D9488" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Active Exams" value={exams.filter(e => e.status === 'PUBLISHED').length} icon={<Assessment />} color="#16A34A" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="System Average" value={`${Math.round(stats?.averageScore || 0)}%`} icon={<TrendingUp />} color="#EA580C" />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Table View */}
        <Grid item xs={12} lg={8}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Recent Submissions
                </Typography>
                <TextField
                  size="small"
                  placeholder="Search student or exam..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search sx={{ fontSize: 20, color: 'text.secondary' }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ width: 260 }}
                />
              </Box>

              <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                <Table>
                  <TableHead sx={{ bgcolor: 'action.hover' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Student Details</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Exam</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Grade</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Score</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredSubmissions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          <Typography color="text.secondary" sx={{ py: 3 }}>No student submissions found.</Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredSubmissions.map((sub, i) => (
                        <TableRow key={i} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>{sub.studentName}</Typography>
                            <Typography variant="caption" color="text.secondary">{sub.studentEmail}</Typography>
                          </TableCell>
                          <TableCell sx={{ fontWeight: 500 }}>{sub.examTitle}</TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={sub.grade || '-'}
                              color={sub.percentage >= 75 ? 'success' : sub.percentage >= 50 ? 'primary' : 'warning'}
                              sx={{ fontWeight: 700, px: 0.5 }}
                            />
                          </TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>{Math.round(sub.percentage)}%</TableCell>
                          <TableCell sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>
                            {new Date(sub.date).toLocaleDateString()}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Recharts Analytics Panel */}
        <Grid item xs={12} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column', height: '100%' }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
                Submissions Performance
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 3 }}>
                Score breakdown for recent examinees
              </Typography>

              {chartData.length > 0 ? (
                <Box sx={{ flexGrow: 1, minHeight: 280, display: 'flex', alignItems: 'center' }}>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 500 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(30, 41, 59, 0.95)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          borderRadius: 8,
                          color: '#fff'
                        }}
                      />
                      <Bar dataKey="Score" fill="#2563EB" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              ) : (
                <Box sx={{ height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography color="text.secondary">Insufficient data for chart rendering</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Exams Panel */}
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>📋 Created Exams</Typography>
      <Grid container spacing={2}>
        {exams.length === 0 ? (
          <Grid item xs={12}>
            <Card sx={{ p: 5, textAlign: 'center', borderStyle: 'dashed' }}>
              <School sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
              <Typography variant="subtitle1" sx={{ color: 'text.secondary', fontWeight: 700 }}>No exams created yet</Typography>
              <Button
                variant="outlined"
                color="primary"
                startIcon={<Add />}
                onClick={() => navigate('/admin/create-exam')}
                sx={{ mt: 1.5, textTransform: 'none' }}
              >
                Create First Exam
              </Button>
            </Card>
          </Grid>
        ) : exams.slice(0, 6).map((exam) => (
          <Grid item xs={12} sm={6} md={4} key={exam.id}>
            <Card sx={{ height: '100%', cursor: 'pointer' }} onClick={() => navigate(`/admin/exams/${exam.id}`)}>
              <CardContent sx={{ p: 2.5, display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.3 }}>{exam.title}</Typography>
                    <Chip
                      size="small"
                      label={exam.status}
                      color={exam.status === 'PUBLISHED' ? 'success' : exam.status === 'DRAFT' ? 'warning' : 'default'}
                      sx={{ fontWeight: 700, fontSize: '0.675rem' }}
                    />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {exam.questionCount} Questions · {exam.duration} Minutes
                  </Typography>
                </Box>
                <Divider sx={{ my: 1.5 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary">Total Mark: <strong>{exam.totalMarks}</strong></Typography>
                  <Button size="small" variant="text" onClick={(e) => { e.stopPropagation(); navigate(`/admin/exams/${exam.id}`); }} sx={{ fontWeight: 700 }}>
                    View Exam
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
