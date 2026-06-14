import { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, Grid, Chip, Button, IconButton,
  TextField, InputAdornment, Skeleton, Dialog, DialogTitle, DialogContent,
  DialogActions
} from '@mui/material';
import { Quiz, Search, Delete, Add } from '@mui/icons-material';
import { getExams, getQuestionsByExam, deleteQuestion } from '../../api/client';

export default function QuestionBank() {
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { loadExams(); }, []);

  const loadExams = async () => {
    try {
      const res = await getExams();
      setExams(res.data.data || []);
    } catch (err) {}
    setLoading(false);
  };

  const loadQuestions = async (examId) => {
    setSelectedExam(examId);
    try {
      const res = await getQuestionsByExam(examId);
      setQuestions(res.data.data || []);
    } catch (err) {
      setQuestions([]);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteQuestion(id);
      setQuestions(questions.filter(q => q.id !== id));
    } catch (err) {}
  };

  const filtered = questions.filter(q =>
    q.text?.toLowerCase().includes(search.toLowerCase()) ||
    q.topic?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
        <Quiz sx={{ fontSize: 32, color: 'primary.main' }} />
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Question Bank</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>Browse and manage questions by exam</Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}>
        {exams.map(exam => (
          <Chip key={exam.id} label={`${exam.title} (${exam.questionCount})`}
            onClick={() => loadQuestions(exam.id)} sx={{ cursor: 'pointer' }}
            color={selectedExam === exam.id ? 'primary' : 'default'}
            variant={selectedExam === exam.id ? 'filled' : 'outlined'} />
        ))}
      </Box>

      {selectedExam && (
        <>
          <TextField fullWidth placeholder="Search questions..." value={search}
            onChange={(e) => setSearch(e.target.value)} sx={{ mb: 2 }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }} />

          {filtered.map((q) => (
            <Card key={q.id} sx={{ mb: 1.5 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body1" sx={{ fontWeight: 600, mb: 1 }}>{q.text}</Typography>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <Chip size="small" label={q.type} color="primary" />
                      <Chip size="small" label={q.difficulty}
                        color={q.difficulty === 'EASY' ? 'success' : q.difficulty === 'MEDIUM' ? 'warning' : 'error'} />
                      {q.topic && <Chip size="small" label={q.topic} variant="outlined" />}
                      <Chip size="small" label={`${q.marks} marks`} variant="outlined" />
                    </Box>
                  </Box>
                  <IconButton size="small" color="error" onClick={() => handleDelete(q.id)}>
                    <Delete />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          ))}

          {filtered.length === 0 && (
            <Card sx={{ p: 4, textAlign: 'center' }}>
              <Typography sx={{ color: 'text.secondary' }}>No questions found</Typography>
            </Card>
          )}
        </>
      )}

      {!selectedExam && (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <Quiz sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
          <Typography sx={{ color: 'text.secondary' }}>Select an exam to view its questions</Typography>
        </Card>
      )}
    </Box>
  );
}
