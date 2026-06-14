import { useState, useRef, useEffect } from 'react';
import {
  Box, Typography, IconButton, TextField, Paper, CircularProgress,
  Fab, Popper, Fade, Chip, Tooltip
} from '@mui/material';
import {
  SmartToy, Close, Mic, MicOff, SendRounded, VolumeUp, VolumeOff
} from '@mui/icons-material';

/**
 * VoiceAssistantPanel – A floating AI assistant chat widget with voice I/O.
 *
 * Props:
 *  - voice: the useVoiceAssistant hook instance
 *  - onAskAssistant: async (question: string) => string  — sends to backend, returns response text
 */
export default function VoiceAssistantPanel({ voice, onAskAssistant }) {
  const [open, setOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Hi! I\'m your ExamForge Voice Assistant. 🎙️ Click the mic to talk, or type your question below!',
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const chatEndRef = useRef(null);
  const fabRef = useRef(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  const handleToggle = (e) => {
    if (open) {
      setOpen(false);
      setAnchorEl(null);
    } else {
      setAnchorEl(e.currentTarget);
      setOpen(true);
    }
  };

  const handleSend = async (text) => {
    const question = (text || input).trim();
    if (!question || loading) return;

    setInput('');
    setMessages((prev) => [...prev, { sender: 'user', text: question }]);
    setLoading(true);

    try {
      const response = await onAskAssistant(question);
      setMessages((prev) => [...prev, { sender: 'ai', text: response }]);

      // Auto-speak AI response
      if (autoSpeak && voice?.speak) {
        voice.speak(response);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: 'Sorry, I\'m having trouble connecting right now.' },
      ]);
    }
    setLoading(false);
  };

  // Voice input via mic
  const handleMicClick = () => {
    if (voice.isListening) {
      voice.stopListening();
      return;
    }

    if (!voice.isSTTSupported) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: '⚠️ Your browser doesn\'t support voice input. Please use Chrome or Edge.',
        },
      ]);
      return;
    }

    voice.startListening({
      continuous: false,
      onResult: (transcript) => {
        setInput('');
        handleSend(transcript);
      },
      onInterim: (interim) => {
        setInput(interim);
      },
    });
  };

  return (
    <>
      {/* FAB Button */}
      <Box sx={{ position: 'fixed', bottom: 32, right: 32, zIndex: 1300 }}>
        <Tooltip title="Voice Assistant" placement="left">
          <Fab
            ref={fabRef}
            onClick={handleToggle}
            sx={{
              bgcolor: open ? 'primary.dark' : 'primary.main',
              color: '#fff',
              width: 60,
              height: 60,
              boxShadow: '0 4px 14px rgba(37,99,235,0.25)',
              transition: 'all 0.3s ease',
              '&:hover': {
                bgcolor: 'primary.dark',
                transform: 'scale(1.08)',
                boxShadow: '0 6px 20px rgba(37,99,235,0.3)',
              },
              ...(voice.isListening && {
                animation: 'voicePulse 1.5s ease-in-out infinite',
                bgcolor: '#f44336',
                '&:hover': { bgcolor: '#d32f2f' },
              }),
            }}
          >
            {voice.isListening ? <Mic /> : <SmartToy />}
          </Fab>
        </Tooltip>
      </Box>

      {/* Chat Panel */}
      <Popper
        open={open}
        anchorEl={anchorEl}
        placement="top-end"
        transition
        sx={{ zIndex: 1301 }}
      >
        {({ TransitionProps }) => (
          <Fade {...TransitionProps} timeout={350}>
            <Paper
              elevation={12}
              sx={{
                width: 380,
                mb: 2,
                borderRadius: 4,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: '0 12px 48px rgba(0,0,0,0.25)',
              }}
            >
              <Box
                sx={{
                  p: 2,
                  bgcolor: 'primary.main',
                  color: '#fff',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <SmartToy />
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                      Voice Assistant
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.85 }}>
                      {voice.isListening
                        ? '🔴 Listening...'
                        : voice.isSpeaking
                        ? '🔊 Speaking...'
                        : '● Online'}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  <Tooltip title={autoSpeak ? 'Mute auto-speak' : 'Enable auto-speak'}>
                    <IconButton
                      size="small"
                      sx={{ color: 'inherit' }}
                      onClick={() => setAutoSpeak(!autoSpeak)}
                    >
                      {autoSpeak ? <VolumeUp fontSize="small" /> : <VolumeOff fontSize="small" />}
                    </IconButton>
                  </Tooltip>
                  <IconButton
                    size="small"
                    sx={{ color: 'inherit' }}
                    onClick={() => { setOpen(false); setAnchorEl(null); }}
                  >
                    <Close fontSize="small" />
                  </IconButton>
                </Box>
              </Box>

              {/* Messages */}
              <Box
                sx={{
                  p: 2,
                  height: 320,
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.5,
                  bgcolor: 'background.default',
                  '&::-webkit-scrollbar': { width: 6 },
                  '&::-webkit-scrollbar-thumb': {
                    bgcolor: 'action.disabled',
                    borderRadius: 3,
                  },
                }}
              >
                {messages.map((msg, i) => (
                  <Box
                    key={i}
                    sx={{
                      alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                      maxWidth: '85%',
                      animation: 'fadeSlideIn 0.3s ease',
                    }}
                  >
                    <Paper
                      elevation={0}
                      sx={{
                        p: 1.5,
                        borderRadius: msg.sender === 'user'
                          ? '16px 16px 4px 16px'
                          : '16px 16px 16px 4px',
                        bgcolor: msg.sender === 'user' ? 'primary.main' : 'background.paper',
                        color: msg.sender === 'user' ? '#fff' : 'text.primary',
                        border: msg.sender === 'user' ? 'none' : '1px solid',
                        borderColor: 'divider',
                        boxShadow: msg.sender === 'user'
                          ? '0 2px 6px rgba(37,99,235,0.15)'
                          : '0 1px 4px rgba(0,0,0,0.06)',
                      }}
                    >
                      <Typography variant="body2" sx={{ lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                        {msg.text}
                      </Typography>
                    </Paper>
                    {msg.sender === 'ai' && (
                      <IconButton
                        size="small"
                        onClick={() => voice.speak(msg.text)}
                        sx={{ mt: 0.25, opacity: 0.5, '&:hover': { opacity: 1 } }}
                      >
                        <VolumeUp sx={{ fontSize: 14 }} />
                      </IconButton>
                    )}
                  </Box>
                ))}

                {loading && (
                  <Box sx={{ alignSelf: 'flex-start', display: 'flex', gap: 1, alignItems: 'center' }}>
                    <CircularProgress size={18} />
                    <Typography variant="caption" color="text.secondary">
                      Thinking...
                    </Typography>
                  </Box>
                )}
                <div ref={chatEndRef} />
              </Box>

              {/* Listening indicator */}
              {voice.isListening && (
                <Box
                  sx={{
                    px: 2,
                    py: 1,
                    bgcolor: 'error.main',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: '#fff',
                      animation: 'voicePulse 1s ease-in-out infinite',
                    }}
                  />
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>
                    Listening... Speak now
                  </Typography>
                  {voice.interimTranscript && (
                    <Typography variant="caption" sx={{ opacity: 0.8, ml: 'auto', fontStyle: 'italic' }}>
                      "{voice.interimTranscript}"
                    </Typography>
                  )}
                </Box>
              )}

              {/* Input */}
              <Box
                sx={{
                  p: 1.5,
                  borderTop: 1,
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  display: 'flex',
                  gap: 1,
                  alignItems: 'center',
                }}
              >
                <Tooltip title={voice.isListening ? 'Stop listening' : 'Speak your question'}>
                  <IconButton
                    onClick={handleMicClick}
                    sx={{
                      color: voice.isListening ? '#fff' : 'primary.main',
                      bgcolor: voice.isListening ? 'error.main' : 'transparent',
                      '&:hover': {
                        bgcolor: voice.isListening ? 'error.dark' : 'action.hover',
                      },
                      transition: 'all 0.2s',
                    }}
                  >
                    {voice.isListening ? <MicOff /> : <Mic />}
                  </IconButton>
                </Tooltip>
                <TextField
                  fullWidth
                  size="small"
                  placeholder={voice.isListening ? 'Listening...' : 'Ask a question...'}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  disabled={voice.isListening}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 3,
                      fontSize: '0.875rem',
                    },
                  }}
                />
                <IconButton
                  color="primary"
                  disabled={!input.trim() || loading}
                  onClick={() => handleSend()}
                  sx={{
                    bgcolor: input.trim() ? 'primary.main' : 'transparent',
                    color: input.trim() ? '#fff' : 'action.disabled',
                    '&:hover': { bgcolor: input.trim() ? 'primary.dark' : 'action.hover' },
                    transition: 'all 0.2s',
                    width: 36,
                    height: 36,
                  }}
                >
                  <SendRounded fontSize="small" />
                </IconButton>
              </Box>
            </Paper>
          </Fade>
        )}
      </Popper>

      {/* Animations */}
      <style>{`
        @keyframes voicePulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.08); opacity: 0.7; }
        }
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}
