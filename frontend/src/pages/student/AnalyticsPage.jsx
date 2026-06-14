import { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Grid, Skeleton } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { getStudentAnalytics } from '../../api/client';

const COLORS = ['#2563EB', '#38BDF8', '#10B981', '#F59E0B', '#EF4444'];

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const res = await getStudentAnalytics();
      setAnalytics(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box>
        <Skeleton variant="text" width={200} height={40} />
        <Grid container spacing={3} sx={{ mt: 1 }}>
          {[1,2,3,4].map(i => <Grid item xs={12} md={6} key={i}><Skeleton variant="rounded" height={300} /></Grid>)}
        </Grid>
      </Box>
    );
  }

  const scoreTrend = analytics?.scoreTrend || [];
  const pieData = [
    { name: 'Average', value: Math.round(analytics?.averageScore || 0) },
    { name: 'Remaining', value: 100 - Math.round(analytics?.averageScore || 0) },
  ];

  return (
    <Box sx={{ py: 1 }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5, letterSpacing: '-0.5px' }}>📈 Analytics</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Deep dive into your performance metrics and exam history
      </Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={6} md={3}>
          <Card sx={{ textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 3 }}>
              <Typography variant="h3" sx={{ fontWeight: 800, color: 'primary.main', mb: 0.5 }}>
                {analytics?.totalExams || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>Total Exams</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card sx={{ textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 3 }}>
              <Typography variant="h3" sx={{ fontWeight: 800, color: 'info.main', mb: 0.5 }}>
                {Math.round(analytics?.averageScore || 0)}%
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>Average Score</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card sx={{ textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 3 }}>
              <Typography variant="h3" sx={{ fontWeight: 800, color: 'success.main', mb: 0.5 }}>
                {Math.round(analytics?.highestScore || 0)}%
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>Highest Score</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card sx={{ textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 3 }}>
              <Typography variant="h3" sx={{ fontWeight: 800, color: 'warning.main', mb: 0.5 }}>
                {Math.round(analytics?.lowestScore || 0)}%
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>Lowest Score</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>Score Trend</Typography>
              {scoreTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={scoreTrend}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis dataKey="examTitle" tick={{ fontSize: 11, fontWeight: 500 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(30, 41, 59, 0.95)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: 8,
                        color: '#fff'
                      }}
                    />
                    <Line type="monotone" dataKey="score" stroke="#2563EB" strokeWidth={3}
                      dot={{ fill: '#2563EB', r: 5 }} activeDot={{ r: 7 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography color="text.secondary">No exam attempts recorded yet</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>Overall Average</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={75} outerRadius={100}
                    paddingAngle={4} dataKey="value">
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={i === 0 ? '#2563EB' : 'rgba(37,99,235,0.08)'} />
                    ))}
                  </Pie>
                  <text x="50%" y="47%" textAnchor="middle" fill="#2563EB" fontSize={32} fontWeight={800}>
                    {Math.round(analytics?.averageScore || 0)}%
                  </text>
                  <text x="50%" y="58%" textAnchor="middle" fill="#64748B" fontSize={11} fontWeight={600}>
                    Average
                  </text>
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {scoreTrend.length > 0 && (
          <Grid item xs={12}>
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>Performance Comparison</Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={scoreTrend}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis dataKey="examTitle" tick={{ fontSize: 11, fontWeight: 500 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(30, 41, 59, 0.95)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: 8,
                        color: '#fff'
                      }}
                    />
                    <Bar dataKey="score" fill="#2563EB" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
