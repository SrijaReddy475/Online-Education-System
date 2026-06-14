import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Card, CardContent, Typography, TextField, Button, Stepper, Step,
  StepLabel, Grid, Switch, FormControlLabel, Chip, IconButton, Alert, MenuItem,
  Collapse, Divider, CircularProgress
} from '@mui/material';
import { Add, Delete, NavigateNext, NavigateBefore, Publish, Save, SmartToy, ExpandMore, ExpandLess, Check } from '@mui/icons-material';
import { createExam, createQuestion, publishExam, generateAIQuestions } from '../../api/client';

const steps = ['Exam Details', 'Add Questions', 'Review & Publish'];

export default function CreateExam() {
  const [activeStep, setActiveStep] = useState(0);
  const [exam, setExam] = useState({
    title: '', description: '', duration: 60, totalMarks: 100, isAdaptive: false, syllabus: [],
    targetBranch: '', targetSemester: '', targetSection: '', startTime: '', endTime: ''
  });
  const [questions, setQuestions] = useState([]);
  const initialStateQ = {
    type: 'MCQ', text: '', difficulty: 'MEDIUM', topic: '', marks: 5, explanation: '',
    options: [
      { text: '', isCorrect: true },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
    ],
    codingDetail: {
      language: 'java', timeLimit: 2, memoryLimit: 256, starterCode: '', testCases: [{ input: '', output: '' }]
    }
  };
  const [currentQ, setCurrentQ] = useState(initialStateQ);
  const [createdExamId, setCreatedExamId] = useState(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // AI Generator state
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [aiDifficulty, setAiDifficulty] = useState('MEDIUM');
  const [aiType, setAiType] = useState('MCQ');
  const [aiCount, setAiCount] = useState(3);
  const [aiGenerated, setAiGenerated] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const handleExamChange = (field) => (e) => {
    const value = e.target.type === 'number' ? parseInt(e.target.value) : e.target.value;
    setExam({ ...exam, [field]: value });
  };

  const handleCreateExam = async () => {
    try {
      const res = await createExam(exam);
      setCreatedExamId(res.data.data.id);
      setActiveStep(1);
      setSuccess('Exam created! Now add questions.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create exam');
    }
  };

  const handleAddQuestion = async () => {
    if (!currentQ.text) { setError('Question text is required'); return; }
    try {
      let payload = { ...currentQ, examId: createdExamId };
      if (currentQ.type === 'CODING') {
        payload.options = null;
        payload.codingDetail = {
          ...currentQ.codingDetail,
          testCases: JSON.stringify(currentQ.codingDetail.testCases || [])
        };
      } else {
        payload.codingDetail = null;
      }
      await createQuestion(payload);
      setQuestions([...questions, { ...currentQ }]);
      setCurrentQ(initialStateQ);
      setSuccess('Question added!');
      setError('');
    } catch (err) {
      setError('Failed to add question');
    }
  };

  const handlePublish = async () => {
    try {
      await publishExam(createdExamId);
      setSuccess('Exam published successfully!');
      setTimeout(() => navigate('/admin'), 1500);
    } catch (err) {
      setError('Failed to publish');
    }
  };

  const updateOption = (index, field, value) => {
    const opts = [...currentQ.options];
    if (field === 'isCorrect') {
      opts.forEach((o, i) => o.isCorrect = i === index);
    } else {
      opts[index][field] = value;
    }
    setCurrentQ({ ...currentQ, options: opts });
  };

  const handleAiGenerate = async () => {
    if (!aiTopic) { setAiError('Enter a topic first'); return; }
    setAiLoading(true); setAiError('');
    try {
      const res = await generateAIQuestions({ topic: aiTopic, difficulty: aiDifficulty, type: aiType, count: aiCount });
      setAiGenerated(res.data.data || []);
    } catch (err) {
      setAiError('Failed to generate questions');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAiAccept = async (question, index) => {
    try {
      await createQuestion({
        type: question.type, text: question.text, difficulty: question.difficulty,
        topic: question.topic, marks: 5, explanation: question.explanation,
        options: question.options?.map(o => ({ text: o.text, isCorrect: o.isCorrect })),
        examId: createdExamId
      });
      setQuestions(prev => [...prev, question]);
      const updated = [...aiGenerated]; updated.splice(index, 1);
      setAiGenerated(updated);
      setSuccess('AI question added to exam!');
    } catch (err) { setAiError('Failed to add question'); }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>Create Exam ✨</Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        Build your exam step by step
      </Typography>

      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}><StepLabel>{label}</StepLabel></Step>
        ))}
      </Stepper>

      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      {activeStep === 0 && (
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField fullWidth label="Exam Title" value={exam.title}
                  onChange={handleExamChange('title')} required />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Description" multiline rows={3}
                  value={exam.description} onChange={handleExamChange('description')} />
              </Grid>
              <Grid item xs={6}>
                <TextField fullWidth label="Duration (minutes)" type="number"
                  value={exam.duration} onChange={handleExamChange('duration')} />
              </Grid>
              <Grid item xs={6}>
                <TextField fullWidth label="Total Marks" type="number"
                  value={exam.totalMarks} onChange={handleExamChange('totalMarks')} />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={<Switch checked={exam.isAdaptive}
                    onChange={(e) => setExam({ ...exam, isAdaptive: e.target.checked })} />}
                  label="Enable AI Adaptive Mode (auto-adjusts difficulty based on student performance)"
                />
              </Grid>

              {/* Schedule time - both on one line */}
              <Grid item xs={6}>
                <TextField fullWidth label="Start Date & Time" type="datetime-local"
                  InputLabelProps={{ shrink: true }}
                  inputProps={{ placeholder: '' }}
                  value={exam.startTime} onChange={handleExamChange('startTime')} />
              </Grid>
              <Grid item xs={6}>
                <TextField fullWidth label="End Date & Time" type="datetime-local"
                  InputLabelProps={{ shrink: true }}
                  inputProps={{ placeholder: '' }}
                  value={exam.endTime} onChange={handleExamChange('endTime')} />
              </Grid>

              {/* Target Audience */}
              <Grid item xs={12}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0, color: 'text.secondary' }}>
                  🎯 Target Audience — leave blank to make visible to all students
                </Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth label="Branch" placeholder="e.g. CSE — blank = all"
                  value={exam.targetBranch} onChange={handleExamChange('targetBranch')} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth label="Semester" placeholder="e.g. 3 — blank = all"
                  value={exam.targetSemester} onChange={handleExamChange('targetSemester')} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth label="Section" placeholder="e.g. A — blank = all"
                  value={exam.targetSection} onChange={handleExamChange('targetSection')} />
              </Grid>

              <Grid item xs={12}>
                <Button variant="contained" endIcon={<NavigateNext />} onClick={handleCreateExam}
                  size="large" disabled={!exam.title}>
                  Save & Continue
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {activeStep === 1 && (
        <Box>
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Add Question</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    {['MCQ', 'CODING'].map(t => (
                      <Chip key={t} label={t} size="medium" sx={{ cursor: 'pointer' }}
                        color={currentQ.type === t ? 'primary' : 'default'}
                        onClick={() => setCurrentQ({ ...currentQ, type: t })} />
                    ))}
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth label="Question Text" multiline rows={2}
                    value={currentQ.text} onChange={(e) => setCurrentQ({ ...currentQ, text: e.target.value })} />
                </Grid>
                <Grid item xs={4}>
                  <TextField select fullWidth label="Difficulty" value={currentQ.difficulty}
                    onChange={(e) => setCurrentQ({ ...currentQ, difficulty: e.target.value })}>
                    <MenuItem value="EASY">Easy</MenuItem>
                    <MenuItem value="MEDIUM">Medium</MenuItem>
                    <MenuItem value="HARD">Hard</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={4}>
                  <TextField fullWidth label="Topic" value={currentQ.topic}
                    onChange={(e) => setCurrentQ({ ...currentQ, topic: e.target.value })} />
                </Grid>
                <Grid item xs={4}>
                  <TextField fullWidth label="Marks" type="number" value={currentQ.marks}
                    onChange={(e) => setCurrentQ({ ...currentQ, marks: parseInt(e.target.value) })} />
                </Grid>

                {currentQ.type === 'MCQ' && currentQ.options.map((opt, i) => (
                  <Grid item xs={12} key={i}>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                      <Chip label={opt.isCorrect ? '✓' : String.fromCharCode(65 + i)} size="small"
                        color={opt.isCorrect ? 'success' : 'default'}
                        onClick={() => updateOption(i, 'isCorrect', true)}
                        sx={{ cursor: 'pointer', minWidth: 36 }} />
                      <TextField fullWidth size="small" placeholder={`Option ${String.fromCharCode(65 + i)}`}
                        value={opt.text} onChange={(e) => updateOption(i, 'text', e.target.value)} />
                    </Box>
                  </Grid>
                ))}

                {currentQ.type === 'CODING' && (
                  <>
                    <Grid item xs={6}>
                      <TextField fullWidth label="Language" value={currentQ.codingDetail.language}
                        onChange={(e) => setCurrentQ({ ...currentQ, codingDetail: { ...currentQ.codingDetail, language: e.target.value }})} />
                    </Grid>
                    <Grid item xs={3}>
                      <TextField fullWidth label="Time Limit (s)" type="number" value={currentQ.codingDetail.timeLimit}
                        onChange={(e) => setCurrentQ({ ...currentQ, codingDetail: { ...currentQ.codingDetail, timeLimit: parseInt(e.target.value) }})} />
                    </Grid>
                    <Grid item xs={3}>
                      <TextField fullWidth label="Memory (MB)" type="number" value={currentQ.codingDetail.memoryLimit}
                        onChange={(e) => setCurrentQ({ ...currentQ, codingDetail: { ...currentQ.codingDetail, memoryLimit: parseInt(e.target.value) }})} />
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" sx={{ mb: 1 }}>Test Cases</Typography>
                      {currentQ.codingDetail.testCases.map((tc, i) => (
                        <Box key={i} sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
                          <TextField size="small" placeholder="Input" value={tc.input} sx={{ flex: 1 }}
                            onChange={(e) => {
                              const newTc = [...currentQ.codingDetail.testCases];
                              newTc[i].input = e.target.value;
                              setCurrentQ({ ...currentQ, codingDetail: { ...currentQ.codingDetail, testCases: newTc } });
                            }} />
                          <TextField size="small" placeholder="Output" value={tc.output} sx={{ flex: 1 }}
                            onChange={(e) => {
                              const newTc = [...currentQ.codingDetail.testCases];
                              newTc[i].output = e.target.value;
                              setCurrentQ({ ...currentQ, codingDetail: { ...currentQ.codingDetail, testCases: newTc } });
                            }} />
                          <IconButton color="error" onClick={() => {
                            const newTc = currentQ.codingDetail.testCases.filter((_, idx) => idx !== i);
                            setCurrentQ({ ...currentQ, codingDetail: { ...currentQ.codingDetail, testCases: newTc } });
                          }}>
                            <Delete />
                          </IconButton>
                        </Box>
                      ))}
                      <Button size="small" startIcon={<Add />} onClick={() => {
                        setCurrentQ({ ...currentQ, codingDetail: { ...currentQ.codingDetail, testCases: [...currentQ.codingDetail.testCases, { input: '', output: '' }] } });
                      }}>Add Test Case</Button>
                    </Grid>
                  </>
                )}

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button variant="contained" startIcon={<Add />} onClick={handleAddQuestion}>
                      Add Question
                    </Button>
                    <Button variant="outlined" endIcon={<NavigateNext />}
                      onClick={() => setActiveStep(2)} disabled={questions.length === 0}>
                      Review ({questions.length} added)
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* AI GENERATOR PANEL */}
          <Card sx={{ mb: 3, border: '1px solid', borderColor: 'primary.main', borderStyle: 'dashed' }}>
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                   onClick={() => setShowAiPanel(v => !v)}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <SmartToy sx={{ color: 'primary.main' }} />
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Generate Questions with AI</Typography>
                  <Chip label="Quick" size="small" color="primary" />
                </Box>
                {showAiPanel ? <ExpandLess /> : <ExpandMore />}
              </Box>
              <Collapse in={showAiPanel}>
                <Divider sx={{ my: 2 }} />
                {aiError && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setAiError('')}>{aiError}</Alert>}
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} md={4}>
                    <TextField fullWidth size="small" label="Topic" value={aiTopic} onChange={e => setAiTopic(e.target.value)} placeholder="e.g., Data Structures, OOP" />
                  </Grid>
                  <Grid item xs={4} md={2}>
                    <TextField select fullWidth size="small" label="Difficulty" value={aiDifficulty} onChange={e => setAiDifficulty(e.target.value)}>
                      {['EASY', 'MEDIUM', 'HARD'].map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
                    </TextField>
                  </Grid>
                  <Grid item xs={4} md={2}>
                    <TextField select fullWidth size="small" label="Type" value={aiType} onChange={e => setAiType(e.target.value)}>
                      <MenuItem value="MCQ">MCQ</MenuItem>
                      <MenuItem value="CODING">Coding</MenuItem>
                    </TextField>
                  </Grid>
                  <Grid item xs={4} md={2}>
                    <TextField fullWidth size="small" label="Count" type="number" value={aiCount} onChange={e => setAiCount(parseInt(e.target.value))} inputProps={{ min: 1, max: 10 }} />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <Button fullWidth variant="contained" onClick={handleAiGenerate} disabled={aiLoading}
                      startIcon={aiLoading ? <CircularProgress size={18} /> : <SmartToy />}>
                      {aiLoading ? 'Generating...' : 'Generate'}
                    </Button>
                  </Grid>
                </Grid>
                {aiGenerated.length > 0 && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700, mb: 1, color: 'text.secondary' }}>
                      {aiGenerated.length} question(s) ready — click ✓ to add to exam
                    </Typography>
                    {aiGenerated.map((q, i) => (
                      <Box key={i} sx={{ p: 1.5, borderRadius: 1, bgcolor: 'action.hover', mb: 1.5, border: '1px solid', borderColor: 'divider' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                            <Chip size="small" label={q.type} color="primary" />
                            <Chip size="small" label={q.difficulty} color={q.difficulty === 'EASY' ? 'success' : q.difficulty === 'MEDIUM' ? 'warning' : 'error'} />
                            {q.topic && <Chip size="small" label={q.topic} variant="outlined" />}
                          </Box>
                          <Box sx={{ display: 'flex', gap: 0.5, ml: 1, flexShrink: 0 }}>
                            <Button size="small" variant="contained" color="success" startIcon={<Check />} onClick={() => handleAiAccept(q, i)}>Add</Button>
                            <Button size="small" variant="outlined" color="error" onClick={() => { const u=[...aiGenerated]; u.splice(i,1); setAiGenerated(u); }}>Skip</Button>
                          </Box>
                        </Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, whiteSpace: 'pre-line', mb: 1 }}>{q.text}</Typography>
                        {q.options && (
                          <Box sx={{ ml: 2, mb: 1 }}>
                            {q.options.map((opt, j) => (
                              <Box key={j} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.25 }}>
                                <Chip size="small" label={opt.isCorrect ? '✓' : String.fromCharCode(65 + j)} color={opt.isCorrect ? 'success' : 'default'} sx={{ minWidth: 28, height: 20, fontSize: '0.7rem' }} />
                                <Typography variant="caption">{opt.text}</Typography>
                              </Box>
                            ))}
                          </Box>
                        )}
                        {q.type === 'CODING' && q.codingDetail && (
                          <Box sx={{ mt: 1, p: 1.5, borderRadius: 1, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
                            <Box sx={{ display: 'flex', gap: 2, mb: 1, flexWrap: 'wrap' }}>
                              <Typography variant="caption" color="text.secondary">Lang: <strong>{q.codingDetail.language?.toUpperCase()}</strong></Typography>
                              <Typography variant="caption" color="text.secondary">Time: <strong>{q.codingDetail.timeLimit}s</strong></Typography>
                              <Typography variant="caption" color="text.secondary">Memory: <strong>{q.codingDetail.memoryLimit} MB</strong></Typography>
                            </Box>
                            {q.codingDetail.starterCode && (
                              <pre style={{ margin: 0, padding: 8, background: 'rgba(0,0,0,0.04)', borderRadius: 4, fontFamily: 'monospace', fontSize: '0.75rem', overflowX: 'auto', marginBottom: 8 }}>
                                {q.codingDetail.starterCode}
                              </pre>
                            )}
                            {q.codingDetail.testCases && (() => {
                              let tc;
                              try { tc = typeof q.codingDetail.testCases === 'string' ? JSON.parse(q.codingDetail.testCases) : q.codingDetail.testCases; } catch { tc = []; }
                              return tc.length > 0 ? (
                                <Box>
                                  <Typography variant="caption" sx={{ fontWeight: 700, mb: 0.5, display: 'block' }}>Test Cases ({tc.length}):</Typography>
                                  {tc.map((t, idx) => (
                                    <Typography key={idx} variant="caption" color="text.secondary" sx={{ display: 'block', pl: 1 }}>
                                      In: <code>{t.input}</code> → Out: <code>{t.output || t.expectedOutput}</code>
                                    </Typography>
                                  ))}
                                </Box>
                              ) : null;
                            })()}
                          </Box>
                        )}
                        {q.explanation && (
                          <Typography variant="caption" sx={{ mt: 1, display: 'block', color: 'text.secondary', fontStyle: 'italic' }}>💡 {q.explanation}</Typography>
                        )}
                      </Box>
                    ))}
                  </Box>
                )}
              </Collapse>
            </CardContent>
          </Card>

          {questions.length > 0 && (
            <Card>
              <CardContent>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                  Added Questions ({questions.length})
                </Typography>
                {questions.map((q, i) => (
                  <Box key={i} sx={{ p: 1.5, borderRadius: 1, bgcolor: 'action.hover', mb: 1,
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        Q{i + 1}: {q.text.substring(0, 60)}...
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
                        <Chip size="small" label={q.type} />
                        <Chip size="small" label={q.difficulty} color={
                          q.difficulty === 'EASY' ? 'success' : q.difficulty === 'MEDIUM' ? 'warning' : 'error'
                        } />
                        <Chip size="small" label={`${q.marks} marks`} variant="outlined" />
                      </Box>
                    </Box>
                  </Box>
                ))}
              </CardContent>
            </Card>
          )}
        </Box>
      )}

      {activeStep === 2 && (
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Exam Summary</Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={6}><Typography variant="body2" sx={{ color: 'text.secondary' }}>Title</Typography>
                <Typography sx={{ fontWeight: 600 }}>{exam.title}</Typography></Grid>
              <Grid item xs={3}><Typography variant="body2" sx={{ color: 'text.secondary' }}>Duration</Typography>
                <Typography sx={{ fontWeight: 600 }}>{exam.duration} min</Typography></Grid>
              <Grid item xs={3}><Typography variant="body2" sx={{ color: 'text.secondary' }}>Total Marks</Typography>
                <Typography sx={{ fontWeight: 600 }}>{exam.totalMarks}</Typography></Grid>
              <Grid item xs={6}><Typography variant="body2" sx={{ color: 'text.secondary' }}>Questions</Typography>
                <Typography sx={{ fontWeight: 600 }}>{questions.length}</Typography></Grid>
              <Grid item xs={6}><Typography variant="body2" sx={{ color: 'text.secondary' }}>Adaptive</Typography>
                <Typography sx={{ fontWeight: 600 }}>{exam.isAdaptive ? 'Yes' : 'No'}</Typography></Grid>
            </Grid>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button variant="outlined" startIcon={<NavigateBefore />} onClick={() => setActiveStep(1)}>
                Back
              </Button>
              <Button variant="contained" startIcon={<Publish />} onClick={handlePublish} color="success">
                Publish Exam
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
