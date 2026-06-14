import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * useVoiceAssistant – A reusable React hook for Text-to-Speech (TTS)
 * and Speech-to-Text (STT) using the native Web Speech APIs.
 *
 * TTS: window.speechSynthesis
 * STT: window.SpeechRecognition || window.webkitSpeechRecognition
 */
export default function useVoiceAssistant() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [confidence, setConfidence] = useState(0);
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  // Check browser support
  const isTTSSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const isSTTSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  // ─── TTS: Speak text aloud ───────────────────────────────────────────
  const speak = useCallback(
    (text, { rate = 0.95, pitch = 1, lang = 'en-US', onEnd } = {}) => {
      if (!isTTSSupported || !text) return;
      // Cancel any ongoing speech first
      synthRef.current.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.lang = lang;

      // Try to pick a good voice
      const voices = synthRef.current.getVoices();
      const preferred = voices.find(
        (v) => v.lang.startsWith('en') && v.name.toLowerCase().includes('google')
      );
      if (preferred) utterance.voice = preferred;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        if (onEnd) onEnd();
      };
      utterance.onerror = () => setIsSpeaking(false);

      synthRef.current.speak(utterance);
    },
    [isTTSSupported]
  );

  // Stop speaking
  const stopSpeaking = useCallback(() => {
    if (isTTSSupported) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  }, [isTTSSupported]);

  // ─── STT: Listen for speech and return transcript ────────────────────
  const startListening = useCallback(
    ({ continuous = false, lang = 'en-US', onResult, onInterim } = {}) => {
      if (!isSTTSupported) return;

      // Stop any existing recognition
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (_) {}
      }

      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();

      recognition.continuous = continuous;
      recognition.interimResults = true;
      recognition.lang = lang;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setTranscript('');
        setInterimTranscript('');
        setConfidence(0);
      };

      recognition.onresult = (event) => {
        let finalText = '';
        let interimText = '';
        let bestConfidence = 0;

        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            finalText += result[0].transcript;
            bestConfidence = Math.max(bestConfidence, result[0].confidence);
          } else {
            interimText += result[0].transcript;
          }
        }

        if (interimText) {
          setInterimTranscript(interimText);
          if (onInterim) onInterim(interimText);
        }

        if (finalText) {
          setTranscript(finalText);
          setConfidence(bestConfidence);
          setInterimTranscript('');
          if (onResult) onResult(finalText, bestConfidence);
        }
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    },
    [isSTTSupported]
  );

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (_) {}
      setIsListening(false);
    }
  }, []);

  // ─── Helper: Read a full question aloud (question + options) ─────────
  const readQuestion = useCallback(
    (question, onEnd) => {
      if (!question) return;
      let text = question.text;

      if (question.type === 'MCQ' && question.options) {
        text += '. The options are: ';
        question.options.forEach((opt, i) => {
          const letter = String.fromCharCode(65 + i); // A, B, C, D
          text += `Option ${letter}: ${opt.text}. `;
        });
      }

      speak(text, { rate: 0.9, onEnd });
    },
    [speak]
  );

  // ─── Helper: Fuzzy-match spoken text to MCQ options ──────────────────
  const matchOptionByVoice = useCallback((spokenText, options) => {
    if (!spokenText || !options?.length) return null;

    const spoken = spokenText.toLowerCase().trim();

    // 1. Match by letter: "option a", "a", "option 1", "1", "first"
    const letterPatterns = [
      { pattern: /\b(?:option\s*)?a\b|first|1st|\b1\b/, index: 0 },
      { pattern: /\b(?:option\s*)?b\b|second|2nd|\b2\b/, index: 1 },
      { pattern: /\b(?:option\s*)?c\b|third|3rd|\b3\b/, index: 2 },
      { pattern: /\b(?:option\s*)?d\b|fourth|4th|\b4\b/, index: 3 },
    ];

    for (const { pattern, index } of letterPatterns) {
      if (pattern.test(spoken) && index < options.length) {
        return { option: options[index], index, matchType: 'letter' };
      }
    }

    // 2. Fuzzy text match: compare spoken text against option text
    let bestMatch = null;
    let bestScore = 0;

    options.forEach((opt, i) => {
      const optText = opt.text.toLowerCase().trim();
      const score = calculateSimilarity(spoken, optText);
      if (score > bestScore && score > 0.35) {
        bestScore = score;
        bestMatch = { option: opt, index: i, matchType: 'text', score };
      }
    });

    return bestMatch;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (_) {}
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  return {
    // State
    isSpeaking,
    isListening,
    transcript,
    interimTranscript,
    confidence,
    isTTSSupported,
    isSTTSupported,

    // TTS
    speak,
    stopSpeaking,
    readQuestion,

    // STT
    startListening,
    stopListening,

    // Helpers
    matchOptionByVoice,
  };
}

/**
 * Calculate similarity between two strings using a word-overlap approach.
 * Returns a value between 0 and 1.
 */
function calculateSimilarity(a, b) {
  const wordsA = new Set(a.split(/\s+/).filter(Boolean));
  const wordsB = new Set(b.split(/\s+/).filter(Boolean));

  if (wordsA.size === 0 || wordsB.size === 0) return 0;

  let overlap = 0;
  for (const w of wordsA) {
    if (wordsB.has(w)) overlap++;
  }

  // Jaccard-like similarity
  return overlap / Math.max(wordsA.size, wordsB.size);
}
