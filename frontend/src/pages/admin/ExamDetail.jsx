import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Card, CardContent, Chip, Button, Skeleton, Divider } from '@mui/material';
import { Assessment, Timer, Quiz, ArrowBack } from '@mui/icons-material';
import { getExam, getQuestionsByExam } from '../../api/client';
import AlertMessage from '../../components/AlertMessage';

export default function ExamDetail() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alertMessage, setAlertMessage] = useState('');
  const [showAlert, setShowAlert] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [examRes, quesRes] = await Promise.all([
          getExam(examId),
          getQuestionsByExam(examId)
        ]);
        setExam(examRes.data.data);
        setQuestions(quesRes.data.data || []);
      } catch (err) {
        console.error(err);
        setAlertMessage('Failed to load exam details.');
        setShowAlert(true);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [examId]);

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Skeleton variant="text" width={200} height={40} />
        <Skeleton variant="rounded" height={200} />
      </Box>
    );
  }

  if (!exam) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Exam not found.</Typography>
        <Button 
          variant="contained" 
          startIcon={<ArrowBack />} 
          onClick={() => navigate('/admin')}
        >
          Back to Dashboard
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
      {showAlert && <AlertMessage message={alertMessage} onClose={() => setShowAlert(false)} />}
      
      {/* Back button */}
      <Button 
        variant="text" 
        startIcon={<ArrowBack />} 
        onClick={() => navigate('/admin')}
        sx={{ mb: 3, textTransform: 'none', fontWeight: 600 }}
      >
        Back to Dashboard
      </Button>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1.5, flexWrap: 'wrap' }}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>{exam.title}</Typography>
        <Chip 
          label={exam.status} 
          size="small" 
          color={exam.status === 'PUBLISHED' ? 'success' : exam.status === 'DRAFT' ? 'warning' : 'default'}
          sx={{ fontWeight: 700 }} 
        />
      </Box>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        {exam.description || 'No description provided.'}
      </Typography>

      <Box sx={{ display: 'flex', gap: 4, mb: 3, color: 'text.secondary' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Timer fontSize="small" />
          <Typography variant="body2" sx={{ fontWeight: 600 }}>{exam.duration} Minutes</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Assessment fontSize="small" />
          <Typography variant="body2" sx={{ fontWeight: 600 }}>{exam.totalMarks} Total Marks</Typography>
        </Box>
      </Box>

      <Divider sx={{ my: 3 }} />
      
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>Questions ({questions.length})</Typography>
      
      {questions.length === 0 ? (
        <Typography color="text.secondary">No questions added to this exam yet.</Typography>
      ) : (
        questions.map((q, i) => (
          <Card key={i} sx={{ mb: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Quiz sx={{ color: 'primary.main', fontSize: 20 }} />
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Question {i + 1}</Typography>
                  <Chip label={q.type} size="small" variant="outlined" sx={{ fontWeight: 600, height: 20, fontSize: '0.7rem' }} />
                </Box>
                <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                  Marks: {q.marks} | Difficulty: {q.difficulty}
                </Typography>
              </Box>
              
              <Typography variant="body1" sx={{ mb: 2, fontWeight: 500, color: 'text.primary', whiteSpace: 'pre-line' }}>
                {q.text}
              </Typography>
              
              {/* MCQ Options Rendering */}
              {q.type === 'MCQ' && q.options && q.options.length > 0 && (
                <Box sx={{ pl: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {q.options.map((opt, idx) => (
                    <Box 
                      key={idx} 
                      sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: 1,
                        p: 1,
                        borderRadius: 1,
                        border: '1px solid',
                        borderColor: opt.isCorrect ? 'success.light' : 'transparent',
                        bgcolor: opt.isCorrect ? 'success.dark' : 'transparent',
                        opacity: opt.isCorrect ? 0.9 : 0.8
                      }}
                    >
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          fontWeight: opt.isCorrect ? 700 : 400,
                          color: opt.isCorrect ? 'success.contrastText' : 'text.primary'
                        }}
                      >
                        {String.fromCharCode(65 + idx)}. {opt.text}
                      </Typography>
                      {opt.isCorrect && (
                        <Chip 
                          label="Correct Answer" 
                          size="small" 
                          color="success" 
                          sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700 }} 
                        />
                      )}
                    </Box>
                  ))}
                </Box>
              )}

              {/* Coding Details Rendering */}
              {q.type === 'CODING' && q.codingDetail && (
                <Box sx={{ mt: 2 }}>
                  <Box sx={{ display: 'flex', gap: 3, mb: 1, flexWrap: 'wrap' }}>
                    <Typography variant="caption" color="text.secondary">
                      Language: <strong>{q.codingDetail.language?.toUpperCase()}</strong>
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Time Limit: <strong>{q.codingDetail.timeLimit} ms</strong>
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Memory Limit: <strong>{q.codingDetail.memoryLimit} KB</strong>
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5, fontWeight: 600 }}>
                    Starter Code:
                  </Typography>
                  <pre style={{ 
                    margin: 0, 
                    padding: '12px', 
                    background: 'rgba(0, 0, 0, 0.05)', 
                    color: 'inherit', 
                    borderRadius: 6, 
                    fontFamily: 'monospace', 
                    fontSize: '0.825rem',
                    overflowX: 'auto',
                    border: '1px solid rgba(0, 0, 0, 0.1)'
                  }}>
                    {q.codingDetail.starterCode || '// No starter code provided'}
                  </pre>
                </Box>
              )}
            </CardContent>
          </Card>
        ))
      )}
    </Box>
  );
}

