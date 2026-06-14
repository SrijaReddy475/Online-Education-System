import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Card, CardContent, Radio, RadioGroup, FormControlLabel,
  Chip, Grid, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  Alert, Tooltip, LinearProgress, TextField, Snackbar
} from '@mui/material';
import {
  NavigateNext, NavigateBefore, Flag, Check, Timer, Warning,
  VolumeUp, VolumeOff, Mic, MicOff, Send, Code, Save, RecordVoiceOver,
  CheckCircle, Cancel, School, ArrowBack
} from '@mui/icons-material';
import Editor from '@monaco-editor/react';
import { startExam, submitAnswer, submitExam, runCode, submitCode, reportAntiCheat, askVoiceAssistant, saveVoiceTranscript } from '../../api/client';
import useVoiceAssistant from '../../hooks/useVoiceAssistant';
import VoiceAssistantPanel from '../../components/VoiceAssistantPanel';

export default function ExamInterface() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState(new Set());
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitDialog, setSubmitDialog] = useState(false);
  const [codeValue, setCodeValue] = useState('');
  const [codeLang, setCodeLang] = useState('python');
  const [codeResult, setCodeResult] = useState(null);
  const [codeStatus, setCodeStatus] = useState('');
  const [cheatWarnings, setCheatWarnings] = useState(0);
  const [showCheatDialog, setShowCheatDialog] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const timerRef = useRef(null);

  // Voice assistant
  const voice = useVoiceAssistant();
  const [voiceMode, setVoiceMode] = useState(false); // voice answer mode active
  const [voiceMatch, setVoiceMatch] = useState(null); // matched option from voice
  const [voiceTranscriptPreview, setVoiceTranscriptPreview] = useState('');
  const [voiceSnackbar, setVoiceSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    loadExam();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  // Anti-cheat: detect tab switching & fullscreen exit
  useEffect(() => {
    if (!hasStarted || !session) return;

    const handleCheatViolation = () => {
      if (document.hidden || !document.fullscreenElement) {
        setCheatWarnings(prev => {
          const newCount = prev + 1;
          
          reportAntiCheat({
            attemptId: session.attemptId,
            tabSwitches: newCount,
            activity: `Violation at ${new Date().toISOString()}`
          }).catch(() => {});

          if (newCount >= 3) {
            handleAutoSubmit(true);
          } else {
            setShowCheatDialog(true);
          }
          return newCount;
        });
      }
    };

    document.addEventListener('visibilitychange', handleCheatViolation);
    document.addEventListener('fullscreenchange', handleCheatViolation);
    
    return () => {
      document.removeEventListener('visibilitychange', handleCheatViolation);
      document.removeEventListener('fullscreenchange', handleCheatViolation);
    };
  }, [session, hasStarted]);

  const loadExam = async () => {
    try {
      const res = await startExam(parseInt(examId));
      const data = res.data.data;
      setSession(data);
      setTimeLeft(data.duration * 60);
      if (data.savedAnswers) setAnswers(data.savedAnswers);
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || err.message || 'Failed to load exam.';
      setLoadError(msg);
    } finally {
      setLoading(false);
    }
  };

  const startTimer = (seconds) => {
    let remaining = seconds;
    timerRef.current = setInterval(() => {
      remaining -= 1;
      setTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(timerRef.current);
        handleAutoSubmit(true);
      }
    }, 1000);
  };

  const handleBeginExam = async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      setHasStarted(true);
      startTimer(timeLeft);
    } catch (err) {
      alert("Browser blocked full-screen. Please enable full-screen to start.");
    }
  };

  const handleAcknowledgeCheat = async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      setShowCheatDialog(false);
    } catch (err) {
      alert("You must re-enter full-screen to continue!");
    }
  };

  const handleAutoSubmit = async (isAutoSubmit = false) => {
    if (timerRef.current) clearInterval(timerRef.current);
    try {
      await submitExam(session.attemptId, isAutoSubmit);
      alert(isAutoSubmit ? "Exam automatically submitted." : "Exam submitted.");
      navigate('/student/results');
    } catch (err) {
      console.error(err);
      navigate('/student/dashboard');
    }
  };

  const handleAnswer = async (questionId, optionId) => {
    setAnswers({ ...answers, [questionId]: optionId });
    try {
      await submitAnswer({
        attemptId: session.attemptId,
        questionId,
        selectedOptionId: optionId,
        timeSpent: 30,
      });
    } catch (err) {
      console.error('Failed to save answer');
    }
  };

  const handleSubmitExam = async () => {
    try {
      await submitExam(session.attemptId, false);
      clearInterval(timerRef.current);
      navigate('/student/results');
    } catch (err) {
      alert('Failed to submit exam');
    }
  };

  const handleRunCode = async () => {
    const q = session.questions[currentQ];
    setCodeStatus('running'); setCodeResult(null);
    try {
      const res = await runCode({ attemptId: session.attemptId, questionId: q.id, code: codeValue, language: codeLang });
      setCodeResult(res.data.data);
      setCodeStatus('done');
    } catch (err) {
      setCodeResult({ error: 'Error executing code' });
      setCodeStatus('error');
    }
  };

  const handleSubmitCode = async () => {
    const q = session.questions[currentQ];
    setCodeStatus('running'); setCodeResult(null);
    try {
      const res = await submitCode({ attemptId: session.attemptId, questionId: q.id, code: codeValue, language: codeLang });
      setCodeResult({ ...res.data.data, submitted: true });
      setCodeStatus('done');
      setAnswers({ ...answers, [q.id]: true });
    } catch (err) {
      setCodeResult({ error: err.response?.data?.message || err.message });
      setCodeStatus('error');
    }
  };

  const toggleFlag = (idx) => {
    const newFlags = new Set(flagged);
    if (newFlags.has(idx)) newFlags.delete(idx);
    else newFlags.add(idx);
    setFlagged(newFlags);
  };

  // ─── VOICE: Read question aloud ─────────────────────────────────────
  const handleReadQuestion = () => {
    const question = session.questions[currentQ];
    if (voice.isSpeaking) {
      voice.stopSpeaking();
    } else {
      voice.readQuestion(question);
    }
  };

  // ─── VOICE: Answer by voice (MCQ) ──────────────────────────────────
  const handleVoiceAnswer = () => {
    const question = session.questions[currentQ];

    if (voice.isListening) {
      voice.stopListening();
      setVoiceMode(false);
      return;
    }

    if (!voice.isSTTSupported) {
      setVoiceSnackbar({ open: true, message: 'Voice input not supported in this browser. Use Chrome or Edge.', severity: 'warning' });
      return;
    }

    setVoiceMode(true);
    setVoiceMatch(null);
    setVoiceTranscriptPreview('');

    if (question.type === 'MCQ') {
      voice.startListening({
        continuous: false,
        onInterim: (interim) => {
          setVoiceTranscriptPreview(interim);
        },
        onResult: (transcript, conf) => {
          setVoiceTranscriptPreview(transcript);
          const match = voice.matchOptionByVoice(transcript, question.options);
          if (match) {
            setVoiceMatch(match);
          } else {
            setVoiceSnackbar({
              open: true,
              message: `Could not match "${transcript}" to any option. Try saying "Option A" or the option text.`,
              severity: 'info',
            });
            setVoiceMode(false);
          }

          // Save transcript to backend
          saveVoiceTranscript({
            attemptId: session.attemptId,
            questionId: question.id,
            transcript,
            confidence: conf,
          }).catch(() => {});
        },
      });
    } else {
      // For text/coding questions, insert transcript into text field
      voice.startListening({
        continuous: true,
        onInterim: (interim) => {
          setVoiceTranscriptPreview(interim);
        },
        onResult: (transcript, conf) => {
          setVoiceTranscriptPreview('');
          if (question.type === 'CODING') {
            setCodeValue(prev => prev + transcript);
          }
          setVoiceMode(false);

          saveVoiceTranscript({
            attemptId: session.attemptId,
            questionId: question.id,
            transcript,
            confidence: conf,
          }).catch(() => {});
        },
      });
    }
  };

  // Confirm voice-matched option
  const confirmVoiceAnswer = () => {
    if (!voiceMatch) return;
    const question = session.questions[currentQ];
    handleAnswer(question.id, voiceMatch.option.id);
    setVoiceSnackbar({
      open: true,
      message: `✅ Answer recorded: Option ${String.fromCharCode(65 + voiceMatch.index)}`,
      severity: 'success',
    });
    setVoiceMatch(null);
    setVoiceMode(false);
    setVoiceTranscriptPreview('');
  };

  const cancelVoiceAnswer = () => {
    setVoiceMatch(null);
    setVoiceMode(false);
    setVoiceTranscriptPreview('');
  };

  // AI assistant handler
  const handleAssistantAsk = async (question) => {
    try {
      const res = await askVoiceAssistant({ question });
      return res.data.data.response;
    } catch (err) {
      throw err;
    }
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  if (loadError) {
    return (
      <Box sx={{
        p: 4,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default'
      }}>
        <Card sx={{ maxWidth: 500, width: '100%', textAlign: 'center', p: 4, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <CardContent>
            <Warning sx={{ fontSize: 64, color: 'warning.main', mb: 2 }} />
            <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
              Cannot Start Exam
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              {loadError}
            </Typography>
            <Button
              variant="contained"
              color="primary"
              onClick={() => navigate('/student')}
              sx={{ fontWeight: 700, px: 4, py: 1.2, borderRadius: 2 }}
            >
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </Box>
    );
  }

  if (loading || !session) {
    return <Box sx={{ p: 4 }}><LinearProgress /><Typography sx={{ mt: 2 }}>Loading exam...</Typography></Box>;
  }

  if (!hasStarted) {
    return (
      <Box sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <Typography variant="h4" sx={{ mb: 2, fontWeight: 700 }}>Ready to begin?</Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 500, textAlign: 'center' }}>
          By clicking start, you will enter full-screen mode. Leaving full-screen or switching tabs will result in a warning. After 3 warnings, your exam will be automatically submitted.
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button 
            variant="outlined" 
            color="inherit" 
            startIcon={<ArrowBack />}
            onClick={() => navigate('/student')}
            sx={{ fontWeight: 600, px: 3, py: 1 }}
          >
            Back to Dashboard
          </Button>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={handleBeginExam}
            sx={{ fontWeight: 700, px: 3, py: 1 }}
          >
            Enter Full Screen & Start Exam
          </Button>
        </Box>
      </Box>
    );
  }

  const question = session.questions[currentQ];
  const totalQ = session.questions.length;
  const answeredCount = Object.keys(answers).length;
  const isUrgent = timeLeft < 300;

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: 4 }}>
      {/* Top bar */}
      <Box sx={{
        px: 3, py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider',
        position: 'sticky', top: 0, zIndex: 10,
        boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.05)',
      }}>
        <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 1 }}>
          <School color="primary" sx={{ fontSize: 22 }} /> {session.examTitle}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Chip icon={<Check sx={{ fontSize: 16 }} />} label={`Answered: ${answeredCount}/${totalQ}`}
            color="primary" variant="outlined" sx={{ fontWeight: 600 }} />
          <Chip icon={<Timer sx={{ fontSize: 16 }} />} label={formatTime(timeLeft)}
            color={isUrgent ? 'error' : 'default'}
            sx={{ fontWeight: 700, fontFamily: 'monospace', fontSize: '0.95rem',
              ...(isUrgent && { animation: 'pulse 1s infinite' })
            }} />
          <Button variant="contained" color="success" size="small" onClick={() => setSubmitDialog(true)}
            startIcon={<Send />} sx={{ py: 0.75, fontWeight: 700 }}>
            Submit Exam
          </Button>
        </Box>
      </Box>

      {/* Removed small tab warning alert in favor of blocking dialog */}

      <Box sx={{ display: 'flex', gap: 3, p: 3, maxWidth: 1200, mx: 'auto', flexDirection: { xs: 'column', md: 'row' } }}>
        {/* Question area */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Card>
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Chip label={`Question ${currentQ + 1} of ${totalQ}`} size="small" color="primary" sx={{ fontWeight: 700 }} />
                  <Chip label={question.difficulty} size="small"
                    color={question.difficulty === 'EASY' ? 'success' : question.difficulty === 'MEDIUM' ? 'warning' : 'error'}
                    sx={{ fontWeight: 600, fontSize: '0.75rem' }} />
                  <Chip label={`${question.marks} Marks`} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
                </Box>
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  <Tooltip title={flagged.has(currentQ) ? 'Unflag' : 'Flag for review'}>
                    <IconButton size="small" onClick={() => toggleFlag(currentQ)}
                      color={flagged.has(currentQ) ? 'warning' : 'default'}>
                      <Flag />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>

              <Typography variant="h6" sx={{ fontWeight: 700, mb: 4, lineHeight: 1.6, color: 'text.primary' }}>
                {question.text}
              </Typography>

              {/* ─── Voice Control Toolbar ─────────────────────────────── */}
              <Box sx={{
                display: 'flex', gap: 1.5, mb: 4, p: 2, borderRadius: 2,
                bgcolor: 'rgba(37, 99, 235, 0.04)',
                border: '1px solid',
                borderColor: voice.isListening ? 'error.main' : voice.isSpeaking ? 'primary.main' : 'divider',
                alignItems: 'center',
                transition: 'all 0.2s ease',
                flexWrap: 'wrap',
                ...(voice.isListening && {
                  bgcolor: 'rgba(239, 68, 68, 0.06)',
                }),
              }}>
                <Tooltip title={voice.isSpeaking ? 'Stop reading' : 'Read question aloud'}>
                  <Button
                    size="small"
                    variant={voice.isSpeaking ? 'contained' : 'outlined'}
                    color={voice.isSpeaking ? 'primary' : 'inherit'}
                    startIcon={voice.isSpeaking ? <VolumeOff /> : <VolumeUp />}
                    onClick={handleReadQuestion}
                    sx={{
                      borderRadius: 1.5,
                      textTransform: 'none',
                      fontWeight: 600,
                      minWidth: 130,
                    }}
                  >
                    {voice.isSpeaking ? 'Stop Reading' : 'Read Question'}
                  </Button>
                </Tooltip>

                <Box sx={{ width: 1, height: 24, bgcolor: 'divider', display: { xs: 'none', sm: 'block' } }} />

                <Tooltip title={voice.isListening ? 'Stop listening' : 'Answer by voice'}>
                  <Button
                    size="small"
                    variant={voice.isListening ? 'contained' : 'outlined'}
                    color={voice.isListening ? 'error' : 'inherit'}
                    startIcon={voice.isListening ? <MicOff /> : <Mic />}
                    onClick={handleVoiceAnswer}
                    sx={{
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600,
                      minWidth: 150,
                      ...(voice.isListening && {
                        animation: 'voicePulse 1.5s ease-in-out infinite',
                      }),
                    }}
                  >
                    {voice.isListening ? 'Stop Listening' : 'Answer by Voice'}
                  </Button>
                </Tooltip>

                {/* Listening indicator */}
                {voice.isListening && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 1 }}>
                    <Box sx={{ display: 'flex', gap: 0.3, alignItems: 'center' }}>
                      {[...Array(5)].map((_, i) => (
                        <Box key={i} sx={{
                          width: 3, borderRadius: 2,
                          bgcolor: 'error.main',
                          animation: `waveBar 0.8s ease-in-out ${i * 0.1}s infinite alternate`,
                        }} />
                      ))}
                    </Box>
                    <Typography variant="caption" color="error" sx={{ fontWeight: 600 }}>
                      Listening...
                    </Typography>
                  </Box>
                )}

                {/* Interim transcript preview */}
                {voiceTranscriptPreview && (
                  <Typography variant="caption" sx={{
                    ml: 'auto', fontStyle: 'italic', color: 'text.secondary',
                    maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    "{voiceTranscriptPreview}"
                  </Typography>
                )}

                {!voice.isSTTSupported && (
                  <Typography variant="caption" color="warning.main" sx={{ ml: 'auto' }}>
                    ⚠️ Voice not supported
                  </Typography>
                )}
              </Box>

              {/* ─── Voice Match Confirmation ──────────────────────────── */}
              {voiceMatch && (
                <Alert
                  severity="info"
                  sx={{ mb: 3, borderRadius: 2, border: '2px solid', borderColor: 'primary.main' }}
                  action={
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        size="small"
                        variant="contained"
                        color="success"
                        startIcon={<CheckCircle />}
                        onClick={confirmVoiceAnswer}
                        sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2 }}
                      >
                        Confirm
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        startIcon={<Cancel />}
                        onClick={cancelVoiceAnswer}
                        sx={{ textTransform: 'none', borderRadius: 2 }}
                      >
                        Cancel
                      </Button>
                    </Box>
                  }
                >
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    🎙️ Did you mean <strong>Option {String.fromCharCode(65 + voiceMatch.index)}</strong>: "{voiceMatch.option.text}"?
                  </Typography>
                  {voiceTranscriptPreview && (
                    <Typography variant="caption" color="text.secondary">
                      You said: "{voiceTranscriptPreview}"
                    </Typography>
                  )}
                </Alert>
              )}

              {question.type === 'MCQ' && question.options && (
                <RadioGroup value={answers[question.id] || ''} onChange={(e) => handleAnswer(question.id, parseInt(e.target.value))}>
                  {question.options.map((opt, i) => (
                    <FormControlLabel key={opt.id} value={opt.id}
                      control={<Radio />}
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip label={String.fromCharCode(65 + i)} size="small"
                            sx={{ fontWeight: 700, minWidth: 28, fontSize: '0.75rem', borderRadius: 1.5 }}
                            color={answers[question.id] == opt.id ? 'primary' : 'default'}
                            variant={answers[question.id] == opt.id ? 'filled' : 'outlined'}
                          />
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>{opt.text}</Typography>
                        </Box>
                      }
                      sx={{
                        mb: 1.5, p: 2, borderRadius: 2, mx: 0, width: '100%',
                        border: 1,
                        borderColor: voiceMatch?.option?.id === opt.id
                          ? 'info.main'
                          : answers[question.id] == opt.id
                          ? 'primary.main'
                          : 'divider',
                        bgcolor: voiceMatch?.option?.id === opt.id
                          ? 'rgba(56, 189, 248, 0.08)'
                          : answers[question.id] == opt.id
                          ? 'action.selected'
                          : 'transparent',
                        transition: 'all 0.15s ease',
                        '&:hover': { bgcolor: 'action.hover' },
                        ...(voiceMatch?.option?.id === opt.id && {
                          animation: 'voiceHighlight 1s ease-in-out infinite',
                        }),
                      }}
                    />
                  ))}
                </RadioGroup>
              )}

              {question.type === 'CODING' && (
                <Box>
                  <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    {['python', 'java', 'c'].map(lang => (
                      <Chip key={lang} label={lang.toUpperCase()} size="small"
                        onClick={() => setCodeLang(lang)}
                        color={codeLang === lang ? 'primary' : 'default'}
                        variant={codeLang === lang ? 'filled' : 'outlined'}
                        sx={{ cursor: 'pointer' }} />
                    ))}
                  </Box>
                  <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 2, overflow: 'hidden', mb: 2 }}>
                    <Editor height="300px" language={codeLang} theme="vs-dark"
                      value={codeValue} onChange={(v) => setCodeValue(v || '')}
                      options={{ minimap: { enabled: false }, fontSize: 14, padding: { top: 16 } }} />
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <Button variant="outlined" startIcon={<Code />} onClick={handleRunCode} disabled={codeStatus === 'running'}>
                      {codeStatus === 'running' ? 'Running...' : 'Run Code'}
                    </Button>
                    <Button variant="contained" color="primary" startIcon={<Save />} onClick={handleSubmitCode} disabled={codeStatus === 'running'}>
                      Save & Submit Code
                    </Button>
                  </Box>

                  {/* Structured Code Result Panel */}
                  {(codeResult || codeStatus === 'running') && (
                    <Box>
                      {codeStatus === 'running' && (
                        <Card sx={{ bgcolor: '#1E1E1E', p: 2 }}>
                          <Typography sx={{ color: '#D4D4D4', fontFamily: 'monospace' }}>⏳ Executing code...</Typography>
                        </Card>
                      )}
                      {codeResult && (
                        <Box>
                          {/* Status & stats chips */}
                          <Box sx={{ display: 'flex', gap: 1, mb: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
                            <Chip
                              label={codeResult.status || (codeResult.error ? 'ERROR' : 'UNKNOWN')}
                              size="small"
                              color={codeResult.status === 'ACCEPTED' ? 'success' : codeResult.status === 'WRONG_ANSWER' ? 'error' : 'warning'}
                              sx={{ fontWeight: 700, fontFamily: 'monospace' }}
                            />
                            {codeResult.submitted && <Chip label="Submitted ✓" size="small" color="success" variant="outlined" />}
                            {codeResult.time != null && <Chip label={`⏱ ${codeResult.time}s`} size="small" variant="outlined" />}
                            {codeResult.memory != null && <Chip label={`💾 ${(codeResult.memory / 1024).toFixed(1)} MB`} size="small" variant="outlined" />}
                            {codeResult.testCasesPassed != null && (
                              <Chip label={`✅ ${codeResult.testCasesPassed}/${codeResult.totalTestCases} tests passed`} size="small"
                                color={codeResult.testCasesPassed === codeResult.totalTestCases ? 'success' : 'error'} variant="outlined" />
                            )}
                          </Box>

                          {/* Per-test-case rows */}
                          {codeResult.stdout && codeResult.stdout.split('\n').filter(Boolean).map((line, li) => {
                            const passed = line.toLowerCase().includes('passed');
                            const failed = line.toLowerCase().includes('failed');
                            return (
                              <Box key={li} sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 1, mb: 1 }}>
                                <Card sx={{ bgcolor: '#252526' }}>
                                  <CardContent sx={{ p: '8px !important' }}>
                                    <Typography variant="caption" sx={{ color: '#569CD6', fontFamily: 'monospace', display: 'block', mb: 0.5 }}>📥 Input</Typography>
                                    <Typography variant="body2" sx={{ color: '#D4D4D4', fontFamily: 'monospace' }}>—</Typography>
                                  </CardContent>
                                </Card>
                                <Card sx={{ bgcolor: '#252526' }}>
                                  <CardContent sx={{ p: '8px !important' }}>
                                    <Typography variant="caption" sx={{ color: '#4EC9B0', fontFamily: 'monospace', display: 'block', mb: 0.5 }}>🎯 Expected Output</Typography>
                                    <Typography variant="body2" sx={{ color: '#D4D4D4', fontFamily: 'monospace' }}>—</Typography>
                                  </CardContent>
                                </Card>
                                <Card sx={{ bgcolor: '#252526', border: `1px solid ${passed ? '#4EC94E' : failed ? '#F44747' : '#555'}` }}>
                                  <CardContent sx={{ p: '8px !important' }}>
                                    <Typography variant="caption" sx={{ color: passed ? '#4EC94E' : failed ? '#F44747' : '#D4D4D4', fontFamily: 'monospace', display: 'block', mb: 0.5 }}>
                                      {passed ? '✅ Your Output' : failed ? '❌ Your Output' : '📤 Your Output'}
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: '#D4D4D4', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>{line}</Typography>
                                  </CardContent>
                                </Card>
                              </Box>
                            );
                          })}

                          {/* stderr / error */}
                          {(codeResult.stderr || codeResult.error) && (
                            <Card sx={{ bgcolor: '#3a1a1a', border: '1px solid #F44747' }}>
                              <CardContent sx={{ p: '8px !important' }}>
                                <Typography variant="caption" sx={{ color: '#F44747', fontFamily: 'monospace', display: 'block', mb: 0.5 }}>🚨 Error</Typography>
                                <Typography variant="body2" sx={{ color: '#F48771', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>{codeResult.stderr || codeResult.error}</Typography>
                              </CardContent>
                            </Card>
                          )}
                        </Box>
                      )}
                    </Box>
                  )}

                </Box>
              )}
            </CardContent>
          </Card>

          {/* Navigation */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
            <Button variant="outlined" startIcon={<NavigateBefore />}
              onClick={() => setCurrentQ(Math.max(0, currentQ - 1))}
              disabled={currentQ === 0}>
              Previous
            </Button>
            <Button variant="outlined" endIcon={<NavigateNext />}
              onClick={() => setCurrentQ(Math.min(totalQ - 1, currentQ + 1))}
              disabled={currentQ === totalQ - 1}>
              Next
            </Button>
          </Box>
        </Box>

        {/* Question nav panel */}
        <Card sx={{ width: 240, flexShrink: 0, alignSelf: 'flex-start', position: 'sticky', top: 88 }}>
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Question Palette
              </Typography>
              <Typography variant="caption" color="success.main" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontWeight: 600 }}>
                ● Auto-saved
              </Typography>
            </Box>
            <Grid container spacing={1}>
              {session.questions.map((q, i) => {
                const isCurrent = i === currentQ;
                const isAnswered = !!answers[q.id];
                const isFlagged = flagged.has(i);

                let borderColor = 'divider';
                let bgcolor = 'transparent';
                let color = 'text.primary';
                let fontWeight = 500;

                if (isCurrent) {
                  borderColor = 'primary.main';
                  bgcolor = 'rgba(37, 99, 235, 0.08)';
                  color = 'primary.main';
                  fontWeight = 700;
                } else if (isAnswered) {
                  borderColor = 'success.light';
                  bgcolor = 'rgba(16, 185, 129, 0.1)';
                  color = 'success.dark';
                } else if (isFlagged) {
                  borderColor = 'warning.light';
                  bgcolor = 'rgba(245, 158, 11, 0.1)';
                  color = 'warning.dark';
                }

                return (
                  <Grid item xs={3} key={i}>
                    <Box 
                      onClick={() => setCurrentQ(i)}
                      sx={{
                        width: 40, height: 40, display: 'flex', alignItems: 'center',
                        justifyContent: 'center', borderRadius: 1.5, cursor: 'pointer',
                        fontSize: '0.8rem', fontWeight, transition: 'all 0.15s ease',
                        border: '1px solid',
                        borderColor,
                        bgcolor,
                        color,
                        '&:hover': { 
                          bgcolor: isCurrent ? 'rgba(37, 99, 235, 0.12)' : 'action.hover',
                          borderColor: isCurrent ? 'primary.main' : 'text.secondary',
                        },
                      }}
                    >
                      {i + 1}
                    </Box>
                  </Grid>
                );
              })}
            </Grid>
            <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid', borderColor: 'divider', display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ width: 14, height: 14, borderRadius: 0.5, bgcolor: 'rgba(16, 185, 129, 0.15)', border: '1px solid', borderColor: 'success.light' }} />
                <Typography variant="caption" sx={{ fontWeight: 500 }}>Answered ({answeredCount})</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ width: 14, height: 14, borderRadius: 0.5, bgcolor: 'rgba(245, 158, 11, 0.15)', border: '1px solid', borderColor: 'warning.light' }} />
                <Typography variant="caption" sx={{ fontWeight: 500 }}>Flagged ({flagged.size})</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ width: 14, height: 14, borderRadius: 0.5, border: '1px solid', borderColor: 'divider' }} />
                <Typography variant="caption" sx={{ fontWeight: 500 }}>Unanswered ({totalQ - answeredCount})</Typography>
              </Box>
            </Box>

            {/* Voice status in sidebar */}
            {voice.isSTTSupported && (
              <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                <Typography variant="caption" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                  <RecordVoiceOver sx={{ fontSize: 14 }} /> Voice Assistant
                </Typography>
                <Chip
                  size="small"
                  label={voice.isListening ? 'Listening' : voice.isSpeaking ? 'Speaking' : 'Ready'}
                  color={voice.isListening ? 'error' : voice.isSpeaking ? 'primary' : 'success'}
                  variant="outlined"
                  sx={{ fontSize: '0.7rem' }}
                />
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* Submit dialog */}
      <Dialog open={submitDialog} onClose={() => setSubmitDialog(false)}>
        <DialogTitle sx={{ fontWeight: 700 }}>Submit Exam?</DialogTitle>
        <DialogContent>
          <Typography>Answered: <strong>{answeredCount}/{totalQ}</strong></Typography>
          <Typography>Unanswered: <strong>{totalQ - answeredCount}</strong></Typography>
          <Typography>Flagged: <strong>{flagged.size}</strong></Typography>
          {totalQ - answeredCount > 0 && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              You have {totalQ - answeredCount} unanswered questions!
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSubmitDialog(false)}>Continue Exam</Button>
          <Button variant="contained" color="success" onClick={handleSubmitExam}>Submit</Button>
        </DialogActions>
      </Dialog>

      {/* Cheat Warning Dialog */}
      <Dialog open={showCheatDialog} disableEscapeKeyDown>
        <DialogTitle sx={{ fontWeight: 700, color: 'error.main' }}>
          <Warning sx={{ verticalAlign: 'middle', mr: 1 }} /> Security Violation Detected
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            You have exited full-screen or switched tabs. This is a violation of exam rules.
          </Typography>
          <Alert severity="error" sx={{ fontWeight: 700 }}>
            Warning {cheatWarnings} of 3
          </Alert>
          <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>
            If you reach 3 warnings, your exam will be automatically terminated and submitted.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button variant="contained" color="primary" onClick={handleAcknowledgeCheat}>
            Acknowledge & Return to Full Screen
          </Button>
        </DialogActions>
      </Dialog>

      {/* Voice Assistant Panel (extracted component) */}
      <VoiceAssistantPanel voice={voice} onAskAssistant={handleAssistantAsk} />

      {/* Voice feedback snackbar */}
      <Snackbar
        open={voiceSnackbar.open}
        autoHideDuration={4000}
        onClose={() => setVoiceSnackbar({ ...voiceSnackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={voiceSnackbar.severity}
          onClose={() => setVoiceSnackbar({ ...voiceSnackbar, open: false })}
          sx={{ borderRadius: 2, fontWeight: 600 }}
        >
          {voiceSnackbar.message}
        </Alert>
      </Snackbar>

      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        @keyframes voicePulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes voicePulseBar {
          0%, 100% { border-color: rgba(244,67,54,0.3); }
          50% { border-color: rgba(244,67,54,0.7); }
        }
        @keyframes voiceHighlight {
          0%, 100% { border-color: rgba(33,150,243,0.4); }
          50% { border-color: rgba(33,150,243,0.9); }
        }
        @keyframes waveBar {
          0% { height: 4px; }
          100% { height: 18px; }
        }
      `}</style>
    </Box>
  );
}
