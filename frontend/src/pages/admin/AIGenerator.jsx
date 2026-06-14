import { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, Button, Grid, Chip,
  CircularProgress, Alert, MenuItem, Tooltip
} from '@mui/material';
import { SmartToy, Check, Close, DeleteSweep } from '@mui/icons-material';
import { generateAIQuestions, createQuestion, getExams } from '../../api/client';

export default function AIGenerator() {
  const [topic, setTopic] = useState(() => sessionStorage.getItem('ai_topic') || '');
  const [difficulty, setDifficulty] = useState(() => sessionStorage.getItem('ai_difficulty') || 'MEDIUM');
  const [type, setType] = useState(() => sessionStorage.getItem('ai_type') || 'MCQ');
  const [count, setCount] = useState(() => parseInt(sessionStorage.getItem('ai_count')) || 3);
  const [generated, setGenerated] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('ai_generated')) || []; } catch(e) { return []; }
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState(() => sessionStorage.getItem('ai_examId') || '');

  useEffect(() => { sessionStorage.setItem('ai_topic', topic); }, [topic]);
  useEffect(() => { sessionStorage.setItem('ai_difficulty', difficulty); }, [difficulty]);
  useEffect(() => { sessionStorage.setItem('ai_type', type); }, [type]);
  useEffect(() => { sessionStorage.setItem('ai_count', count.toString()); }, [count]);
  useEffect(() => { sessionStorage.setItem('ai_examId', selectedExamId); }, [selectedExamId]);
  useEffect(() => { sessionStorage.setItem('ai_generated', JSON.stringify(generated)); }, [generated]);

  useEffect(() => {
    getExams().then(res => setExams(res.data.data || [])).catch(() => {});
  }, []);

  const handleGenerate = async () => {
    if (!topic) { setError('Please enter a topic'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await generateAIQuestions({ topic, difficulty, type, count });
      setGenerated(res.data.data || []);
      setSuccess(`Generated ${res.data.data?.length || 0} questions!`);
    } catch (err) {
      setError('Failed to generate questions');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (question, index) => {
    if (!selectedExamId) {
      setError('Please select a Target Exam before accepting questions.');
      return;
    }
    try {
      await createQuestion({
        type: question.type,
        text: question.text,
        difficulty: question.difficulty,
        topic: question.topic,
        marks: 5,
        explanation: question.explanation,
        options: question.options?.map(o => ({ text: o.text, isCorrect: o.isCorrect })),
        examId: selectedExamId
      });
      const updated = [...generated];
      updated.splice(index, 1);
      setGenerated(updated);
      setSuccess('Question saved to bank!');
    } catch (err) {
      setError('Failed to save question');
    }
  };

  const handleReject = (index) => {
    const updated = [...generated];
    updated.splice(index, 1);
    setGenerated(updated);
  };

  const handleClearSession = () => {
    ['ai_topic','ai_difficulty','ai_type','ai_count','ai_examId','ai_generated'].forEach(k => sessionStorage.removeItem(k));
    setGenerated([]);
    setTopic('');
    setDifficulty('MEDIUM');
    setType('MCQ');
    setCount(3);
    setSelectedExamId('');
    setSuccess('');
    setError('');
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <SmartToy sx={{ fontSize: 32, color: 'primary.main' }} />
          <Typography variant="h4" sx={{ fontWeight: 800 }}>AI Question Generator</Typography>
        </Box>
        {generated.length > 0 && (
          <Tooltip title="Clear all unsaved generated questions">
            <Button variant="outlined" color="error" startIcon={<DeleteSweep />} onClick={handleClearSession} size="small">
              Clear All ({generated.length})
            </Button>
          </Tooltip>
        )}
      </Box>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        Generate exam questions using AI templates. Questions are <strong>remembered</strong> even if you navigate away.
      </Typography>

      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <TextField select fullWidth label="Target Exam" value={selectedExamId}
                onChange={(e) => setSelectedExamId(e.target.value)}
                placeholder="Select Exam">
                <MenuItem value="" disabled>Select an exam</MenuItem>
                {exams.map(e => (
                  <MenuItem key={e.id} value={e.id}>{e.title}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={9}>
              <TextField fullWidth label="Topic" value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Data Structures, OOP" />
            </Grid>
            <Grid item xs={6} md={3}>
              <Typography variant="caption" sx={{ color: 'text.secondary', mb: 0.5, display: 'block' }}>
                Difficulty
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                {['EASY', 'MEDIUM', 'HARD'].map(d => (
                  <Chip key={d} label={d} size="small" sx={{ cursor: 'pointer' }}
                    color={difficulty === d ? (d === 'EASY' ? 'success' : d === 'MEDIUM' ? 'warning' : 'error') : 'default'}
                    onClick={() => setDifficulty(d)} />
                ))}
              </Box>
            </Grid>
            <Grid item xs={6} md={2}>
              <Typography variant="caption" sx={{ color: 'text.secondary', mb: 0.5, display: 'block' }}>
                Type
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                {['MCQ', 'CODING'].map(t => (
                  <Chip key={t} label={t} size="small" sx={{ cursor: 'pointer' }}
                    color={type === t ? 'primary' : 'default'} onClick={() => setType(t)} />
                ))}
              </Box>
            </Grid>
            <Grid item xs={6} md={3}>
              <TextField fullWidth label="Count" type="number" value={count}
                onChange={(e) => setCount(parseInt(e.target.value))}
                inputProps={{ min: 1, max: 10 }} />
            </Grid>
            <Grid item xs={12} md={3}>
              <Button fullWidth variant="contained" size="large" onClick={handleGenerate}
                disabled={loading} startIcon={loading ? <CircularProgress size={20} /> : <SmartToy />}
                sx={{ height: 56 }}>
                {loading ? 'Generating...' : 'Generate'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {generated.length > 0 && (
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
            Generated Questions ({generated.length})
          </Typography>
          {generated.map((q, i) => (
            <Card key={i} sx={{ mb: 2 }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Chip label={q.type} size="small" color="primary" />
                    <Chip label={q.difficulty} size="small"
                      color={q.difficulty === 'EASY' ? 'success' : q.difficulty === 'MEDIUM' ? 'warning' : 'error'} />
                    <Chip label={q.topic} size="small" variant="outlined" />
                  </Box>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Button size="small" variant="contained" color="success" startIcon={<Check />}
                      onClick={() => handleAccept(q, i)}>
                      Accept
                    </Button>
                    <Button size="small" variant="outlined" color="error" startIcon={<Close />}
                      onClick={() => handleReject(i)}>
                      Reject
                    </Button>
                  </Box>
                </Box>
                <Typography variant="body1" sx={{ fontWeight: 600, mb: 1.5, whiteSpace: 'pre-line' }}>{q.text}</Typography>
                {q.options && (
                  <Box sx={{ ml: 2 }}>
                    {q.options.map((opt, j) => (
                      <Box key={j} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Chip size="small" label={opt.isCorrect ? '✓' : String.fromCharCode(65 + j)}
                          color={opt.isCorrect ? 'success' : 'default'} sx={{ minWidth: 32 }} />
                        <Typography variant="body2">{opt.text}</Typography>
                      </Box>
                    ))}
                  </Box>
                )}
                {q.type === 'CODING' && q.codingDetail && (
                  <Box sx={{ mt: 2, p: 2, borderRadius: 1, bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}>
                    <Box sx={{ display: 'flex', gap: 2, mb: 1.5, flexWrap: 'wrap' }}>
                      <Typography variant="caption" color="text.secondary">
                        Language: <strong>{q.codingDetail.language?.toUpperCase()}</strong>
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Time Limit: <strong>{q.codingDetail.timeLimit}s</strong>
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Memory Limit: <strong>{q.codingDetail.memoryLimit} MB</strong>
                      </Typography>
                    </Box>
                    {q.codingDetail.starterCode && (
                      <Box sx={{ mb: 1.5 }}>
                        <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 0.5 }}>Starter Code:</Typography>
                        <pre style={{ margin: 0, padding: 10, background: 'rgba(0,0,0,0.06)', borderRadius: 6, fontFamily: 'monospace', fontSize: '0.8rem', overflowX: 'auto' }}>
                          {q.codingDetail.starterCode}
                        </pre>
                      </Box>
                    )}
                    {q.codingDetail.testCases && (() => {
                      let testCases;
                      try {
                        testCases = typeof q.codingDetail.testCases === 'string' ? JSON.parse(q.codingDetail.testCases) : q.codingDetail.testCases;
                      } catch { testCases = []; }
                      return testCases.length > 0 ? (
                        <Box>
                          <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 0.5 }}>Test Cases ({testCases.length}):</Typography>
                          {testCases.map((tc, idx) => (
                            <Box key={idx} sx={{ display: 'flex', gap: 2, mb: 0.5, pl: 1 }}>
                              <Typography variant="caption" color="text.secondary">
                                <strong>Input:</strong> <code>{tc.input}</code>
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                <strong>Output:</strong> <code>{tc.output || tc.expectedOutput}</code>
                              </Typography>
                            </Box>
                          ))}
                        </Box>
                      ) : null;
                    })()}
                  </Box>
                )}
                {q.explanation && (
                  <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary', fontStyle: 'italic' }}>
                    💡 {q.explanation}
                  </Typography>
                )}
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
    </Box>
  );
}
