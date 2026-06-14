import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Box, Card, CardContent, Typography, Chip, Grid, Skeleton, Button,
  Dialog, DialogTitle, DialogContent, DialogActions, Divider, LinearProgress, Paper, IconButton, Alert
} from '@mui/material';
import { 
  EmojiEvents, CheckCircle, Cancel, Schedule, Assessment, Close, 
  Lightbulb, Help, ArrowBack
} from '@mui/icons-material';
import { getStudentAnalytics, getDetailedResult } from '../../api/client';

export default function ResultsPage() {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedResult, setSelectedResult] = useState(null);
  const [details, setDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    loadResults();
  }, []);

  const loadResults = async () => {
    try {
      const res = await getStudentAnalytics();
      setAnalytics(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (resultId) => {
    setSelectedResult(resultId);
    setLoadingDetails(true);
    try {
      const res = await getDetailedResult(resultId);
      setDetails(res.data.data);
    } catch (err) {
      console.error(err);
      setSelectedResult(null);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleCloseDetails = () => {
    setSelectedResult(null);
    setDetails(null);
  };

  const gradeColor = (grade) => {
    if (!grade) return 'default';
    if (grade.startsWith('A')) return 'success';
    if (grade.startsWith('B')) return 'info';
    if (grade.startsWith('C')) return 'warning';
    return 'error';
  };

  if (loading) {
    return (
      <Box>
        <Skeleton variant="text" width={200} height={40} />
        {[1,2,3].map(i => <Skeleton key={i} variant="rounded" height={100} sx={{ mt: 2 }} />)}
      </Box>
    );
  }

  return (
    <Box>
      <Button 
        variant="text" 
        startIcon={<ArrowBack />} 
        onClick={() => navigate('/student')}
        sx={{ mb: 2, textTransform: 'none', fontWeight: 600 }}
      >
        Back to Dashboard
      </Button>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>📊 Results</Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        Your exam performance history
      </Typography>

      {(!analytics?.recentResults || analytics.recentResults.length === 0) ? (
        <Card sx={{ p: 6, textAlign: 'center' }}>
          <EmojiEvents sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" sx={{ color: 'text.secondary' }}>
            No results yet
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Complete an exam to see your results here
          </Typography>
        </Card>
      ) : (
        <Grid container spacing={2}>
          {analytics.recentResults.map((result, i) => (
            <Grid item xs={12} key={i}>
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>{result.examTitle}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {result.date ? new Date(result.date).toLocaleDateString() : ''}
                      </Typography>
                    </Box>
                    <Chip label={result.grade} size="medium" color={gradeColor(result.grade)}
                      sx={{ fontWeight: 700, fontSize: '1rem', px: 1 }} />
                  </Box>
                  <Grid container spacing={3}>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ textAlign: 'center', p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}>
                        <Typography variant="h5" sx={{ fontWeight: 800, color: 'primary.main' }}>
                          {Math.round(result.percentage)}%
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>Score</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}>
                        <CheckCircle sx={{ color: 'success.main', fontSize: 24 }} />
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>{result.correct}</Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>Correct</Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}>
                        <Cancel sx={{ color: 'error.main', fontSize: 24 }} />
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>{result.wrong}</Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>Wrong</Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}>
                        <Schedule sx={{ color: 'info.main', fontSize: 24 }} />
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                            {result.timeTaken ? Math.round(result.timeTaken / 60) : 0}m
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>Time</Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sx={{ mt: 1, display: 'flex', gap: 2 }}>
                      <Button 
                        variant="outlined" 
                        fullWidth 
                        startIcon={<Assessment />}
                        onClick={() => handleViewDetails(result.id)}
                        disabled={!result.id}
                        sx={{ fontWeight: 700 }}
                      >
                        View Detailed Analysis
                      </Button>
                      <Button
                        variant="outlined"
                        color="secondary"
                        onClick={() => window.print()}
                        sx={{ fontWeight: 600, px: 3 }}
                      >
                        Print Report
                      </Button>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Detailed Analysis Dialog */}
      <Dialog 
        open={Boolean(selectedResult)} 
        onClose={handleCloseDetails}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 3, py: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            {details?.examTitle || 'Exam Analysis'}
          </Typography>
          <IconButton onClick={handleCloseDetails}><Close /></IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ p: 3, bgcolor: 'background.default' }}>
          {loadingDetails ? (
            <Box sx={{ textAlign: 'center', py: 5 }}>
              <LinearProgress sx={{ mb: 2, borderRadius: 2 }} />
              <Typography variant="body2" color="text.secondary">Analyzing your performance...</Typography>
            </Box>
          ) : details ? (
            <Box>
              {/* Topic Insights */}
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 2.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Lightbulb color="warning" /> Topic Performance Breakdown
              </Typography>
              <Grid container spacing={2.5} sx={{ mb: 4 }}>
                {details.topicInsights?.map((insight, i) => (
                  <Grid item xs={12} sm={6} md={4} key={i}>
                    <Card elevation={0} sx={{ 
                      border: 1, 
                      borderColor: insight.status === 'Good' ? 'success.light' : insight.status === 'Need to Improve' ? 'warning.light' : 'error.light',
                      bgcolor: insight.status === 'Good' ? 'success.light' + '08' : insight.status === 'Need to Improve' ? 'warning.light' + '08' : 'error.light' + '08'
                    }}>
                      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
                          {insight.topic}
                        </Typography>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>Accuracy:</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 700 }}>{Math.round(insight.accuracy)}%</Typography>
                        </Box>
                        <LinearProgress 
                          variant="determinate" 
                          value={insight.accuracy} 
                          color={insight.status === 'Good' ? 'success' : insight.status === 'Need to Improve' ? 'warning' : 'error'}
                          sx={{ height: 6, borderRadius: 3, mb: 1.5, bgcolor: 'action.hover' }}
                        />
                        <Chip 
                          size="small" 
                          label={insight.status} 
                          color={insight.status === 'Good' ? 'success' : insight.status === 'Need to Improve' ? 'warning' : 'error'}
                          sx={{ width: '100%', fontWeight: 700, fontSize: '0.675rem' }}
                        />
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              {/* Question Breakdown */}
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Assessment color="primary" /> Question Review
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {details.questions?.map((q, i) => (
                  <Paper key={i} sx={{ p: 2.5, borderLeft: 4, borderColor: q.isCorrect ? 'success.main' : q.isCorrect === false ? 'error.main' : 'warning.main' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Chip label={`Q${i + 1}`} size="small" color="primary" />
                        <Chip label={q.topic} size="small" variant="outlined" />
                        <Chip label={`${q.marks} marks`} size="small" />
                      </Box>
                      {q.isCorrect ? (
                        <CheckCircle color="success" />
                      ) : q.isCorrect === false ? (
                        <Cancel color="error" />
                      ) : (
                        <Help color="warning" />
                      )}
                    </Box>
                    <Typography variant="body1" sx={{ fontWeight: 600, mb: 2 }}>
                      {q.text}
                    </Typography>
                    
                    {q.options && q.options.length > 0 ? (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2 }}>
                        {q.options.map((opt, idx) => {
                          const isUserAnswer = q.userAnswer === opt.text;
                          const isCorrectAnswer = opt.isCorrect;
                          
                          let bgcolor = 'background.paper';
                          let borderColor = 'divider';
                          let textColor = 'text.primary';
                          let fontWeight = 400;

                          if (isCorrectAnswer) {
                            bgcolor = 'rgba(76, 175, 80, 0.1)';
                            borderColor = 'success.main';
                            textColor = 'success.dark';
                            fontWeight = 700;
                          } else if (isUserAnswer && !isCorrectAnswer) {
                            bgcolor = 'rgba(244, 67, 54, 0.1)';
                            borderColor = 'error.main';
                            textColor = 'error.dark';
                            fontWeight = 700;
                          }

                          return (
                            <Box key={idx} sx={{ 
                              p: 1.5, 
                              borderRadius: 1, 
                              border: 1, 
                              borderColor, 
                              bgcolor,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1
                            }}>
                              <Typography variant="body2" sx={{ color: textColor, fontWeight }}>
                                {String.fromCharCode(65 + idx)}. {opt.text}
                              </Typography>
                              {isUserAnswer && !isCorrectAnswer && <Cancel color="error" fontSize="small" sx={{ ml: 'auto' }} />}
                              {isCorrectAnswer && <CheckCircle color="success" fontSize="small" sx={{ ml: 'auto' }} />}
                            </Box>
                          );
                        })}
                      </Box>
                    ) : (
                      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, mb: 2 }}>
                        <Box sx={{ p: 1.5, bgcolor: 'rgba(244, 67, 54, 0.05)', borderRadius: 1, border: '1px solid', borderColor: 'error.light' }}>
                          <Typography variant="caption" color="error.main" sx={{ fontWeight: 700, display: 'block', mb: 0.5 }}>Your Answer:</Typography>
                          <Typography variant="body2">{q.userAnswer}</Typography>
                        </Box>
                        <Box sx={{ p: 1.5, bgcolor: 'rgba(76, 175, 80, 0.05)', borderRadius: 1, border: '1px solid', borderColor: 'success.light' }}>
                          <Typography variant="caption" color="success.main" sx={{ fontWeight: 700, display: 'block', mb: 0.5 }}>Correct Answer:</Typography>
                          <Typography variant="body2">{q.correctAnswer}</Typography>
                        </Box>
                      </Box>
                    )}

                    {q.explanation && (
                      <Box sx={{ mt: 2, p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                          <Lightbulb fontSize="small" /> Explanation:
                        </Typography>
                        <Typography variant="body2">{q.explanation}</Typography>
                      </Box>
                    )}
                  </Paper>
                ))}
              </Box>
            </Box>
          ) : (
            <Alert severity="error">Could not load details.</Alert>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}
