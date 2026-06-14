import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Floating Background Particle ──────────────────────────────────────────
function BackgroundParticle({ x, y, size, color, duration, delay }) {
  return (
    <motion.div
      style={{
        position: 'absolute',
        left: `${x}%`,
        top: `${y}%`,
        width: size,
        height: size,
        borderRadius: '50%',
        background: color,
        filter: `blur(${size / 3}px)`,
        pointerEvents: 'none',
        zIndex: 1
      }}
      animate={{
        y: [0, -50, 0],
        x: [0, 20, -20, 0],
        opacity: [0.15, 0.6, 0.15],
        scale: [1, 1.3, 1],
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  );
}

// ─── Glowing Tech SVG Grid ───────────────────────────────────────────────────
function TechGrid() {
  const nodes = [
    { x: 10, y: 12 }, { x: 88, y: 18 }, { x: 50, y: 45 },
    { x: 15, y: 78 }, { x: 85, y: 82 }, { x: 45, y: 90 }
  ];
  const connections = [[0, 2], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5]];
  return (
    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }}>
      <defs>
        <linearGradient id="gridGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0" />
          <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
        </linearGradient>
      </defs>
      {connections.map(([a, b], i) => (
        <motion.line
          key={i}
          x1={`${nodes[a].x}%`} y1={`${nodes[a].y}%`}
          x2={`${nodes[b].x}%`} y2={`${nodes[b].y}%`}
          stroke="url(#gridGrad)"
          strokeWidth="1.2"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: [0, 1, 0], opacity: [0, 0.4, 0] }}
          transition={{ duration: 5, delay: i * 0.7, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
      {nodes.map((n, i) => (
        <motion.circle
          key={i}
          cx={`${n.x}%`} cy={`${n.y}%`} r="3"
          fill="#8B5CF6"
          animate={{ r: [3, 5, 3], opacity: [0.2, 0.7, 0.2] }}
          transition={{ duration: 3.5, delay: i * 0.6, repeat: Infinity }}
        />
      ))}
    </svg>
  );
}

// ─── Feature Slide 1: Code IDE Mock ──────────────────────────────────────────
function CodingWorkspace() {
  const codeLines = [
    'function solveCodingChallenge(arr) {',
    '  const unique = new Set();',
    '  for (let num of arr) {',
    '    if (unique.has(num)) {',
    '      unique.delete(num);',
    '    } else {',
    '      unique.add(num);',
    '    }',
    '  }',
    '  return Array.from(unique);',
    '}'
  ];

  const [visibleLines, setVisibleLines] = useState([]);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [testsPassed, setTestsPassed] = useState([true, false, false]);

  useEffect(() => {
    if (currentLineIndex >= codeLines.length) return;

    const currentLineText = codeLines[currentLineIndex];
    if (charIndex <= currentLineText.length) {
      const charT = setTimeout(() => {
        setVisibleLines(prev => {
          const next = [...prev];
          next[currentLineIndex] = currentLineText.substring(0, charIndex);
          return next;
        });
        setCharIndex(c => c + 1);
      }, 30);
      return () => clearTimeout(charT);
    } else {
      const nextLineT = setTimeout(() => {
        setCurrentLineIndex(i => i + 1);
        setCharIndex(0);
      }, 200);
      return () => clearTimeout(nextLineT);
    }
  }, [currentLineIndex, charIndex]);

  useEffect(() => {
    if (currentLineIndex > 3 && currentLineIndex <= 7) {
      setTestsPassed([true, true, false]);
    } else if (currentLineIndex > 7) {
      setTestsPassed([true, true, true]);
    }
  }, [currentLineIndex]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: '#F1F5F9' }}>💻 Coding Exam Module</span>
          <span style={{ fontSize: 9, color: '#38BDF8', fontWeight: 600, fontFamily: 'monospace' }}>COMPILING LIVE</span>
        </div>

        {/* IDE mockup */}
        <div style={{
          background: 'rgba(15, 23, 42, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: 8,
          overflow: 'hidden',
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.03)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
            padding: '6px 10px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', gap: 5 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#EF4444' }} />
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10B981' }} />
            </div>
            <span style={{ fontSize: 9, color: '#64748B', fontFamily: 'monospace' }}>solution.js</span>
            <div style={{ width: 25 }} />
          </div>

          <div style={{
            padding: 12,
            fontFamily: 'Consolas, monospace',
            fontSize: 10.5,
            color: '#E2E8F0',
            lineHeight: 1.45,
            textAlign: 'left',
            minHeight: 165
          }}>
            {codeLines.map((line, idx) => {
              const displayVal = visibleLines[idx] || '';
              return (
                <div key={idx} style={{ display: 'flex' }}>
                  <span style={{ width: 18, color: '#475569', fontSize: 9.5, textAlign: 'right', paddingRight: 6 }}>{idx + 1}</span>
                  <span style={{
                    color: line.startsWith('function') || line.includes('const') || line.includes('for') || line.includes('return') || line.includes('if')
                      ? '#C084FC'
                      : line.includes('Set') || line.includes('Array')
                      ? '#38BDF8'
                      : '#E2E8F0',
                    whiteSpace: 'pre',
                  }}>
                    {displayVal}
                    {idx === currentLineIndex && charIndex <= line.length && (
                      <span style={{ display: 'inline-block', width: 5, height: 11, background: '#38BDF8', marginLeft: 1 }} />
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Compiler output */}
      <div style={{
        background: 'rgba(15, 23, 42, 0.95)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: 8,
        padding: '10px 12px',
        fontSize: 9.5,
        fontFamily: 'monospace',
        marginTop: 10
      }}>
        <div style={{ color: '#64748B', fontWeight: 700, marginBottom: 4 }}>TEST ASSERTIONS:</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {[
            { name: 'Case 1: solve([2, 3, 2]) => [3]', passed: testsPassed[0] },
            { name: 'Case 2: solve([1, 1, 5, 2, 5]) => [2]', passed: testsPassed[1] },
            { name: 'Case 3: Heavy workload load validation', passed: testsPassed[2] },
          ].map((test, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ color: test.passed ? '#10B981' : '#EF4444' }}>{test.passed ? '● Passed' : '○ Checking...'}</span>
              <span style={{ color: '#94A3B8' }}>{test.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Feature Slide 2: Voice Helper ───────────────────────────────────────────
function VoiceAssistant() {
  const [audioWaves, setAudioWaves] = useState(Array.from({ length: 14 }, () => 10));
  useEffect(() => {
    const t = setInterval(() => {
      setAudioWaves(Array.from({ length: 14 }, () => 15 + Math.random() * 60));
    }, 150);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: '#F1F5F9' }}>🎙️ AI Voice Examiner & Assistant</span>
          <span style={{ fontSize: 9, color: '#A855F7', fontWeight: 600, fontFamily: 'monospace' }}>LISTENING</span>
        </div>

        {/* Sound Wave Hub */}
        <div style={{
          width: '100%',
          height: 135,
          borderRadius: 8,
          background: 'rgba(139, 92, 246, 0.04)',
          border: '1px solid rgba(139, 92, 246, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative'
        }}>
          {/* Waveform visualizer */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, height: 60 }}>
            {audioWaves.map((h, i) => (
              <motion.div
                key={i}
                animate={{ height: `${h}%` }}
                transition={{ duration: 0.15 }}
                style={{
                  width: 3.5,
                  borderRadius: 2,
                  background: 'linear-gradient(to top, #3B82F6, #A855F7, #06B6D4)',
                  minHeight: 4
                }}
              />
            ))}
          </div>

          <div style={{ fontSize: 9.5, color: '#A855F7', fontWeight: 700, letterSpacing: '1px', marginTop: 12 }}>
            VOICE FREQUENCY ACTIVATION
          </div>
        </div>
      </div>

      {/* Voice transcripts bubble */}
      <div style={{
        background: 'rgba(15, 23, 42, 0.6)',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: 8,
        padding: '12px 14px',
        textAlign: 'left'
      }}>
        <div style={{ fontSize: 9, color: '#64748B', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>
          Live Voice to Text:
        </div>
        <div style={{ fontSize: 10.5, color: '#F1F5F9', fontStyle: 'italic', marginBottom: 2 }}>
          "Student: 'Explain the search complexity of binary search...'"
        </div>
        <div style={{ fontSize: 10.5, color: '#38BDF8', fontWeight: 600 }}>
          "AI: 'Binary Search has a worst-case complexity of O(log n)...'"
        </div>
      </div>
    </div>
  );
}

// ─── Feature Slide 3: Smart MCQ Question Interface ────────────────────────────
function InteractiveExam() {
  const [selectedOption, setSelectedOption] = useState(null);
  const [flagged, setFlagged] = useState(false);
  const [progress, setProgress] = useState(30);

  useEffect(() => {
    // Animate selecting the option after 2 seconds
    const timer = setTimeout(() => {
      setSelectedOption(2); // Merge Sort
      setProgress(40);
    }, 2000);
    
    // Animate flagging the question after 4 seconds
    const flagTimer = setTimeout(() => {
      setFlagged(true);
    }, 4000);

    return () => {
      clearTimeout(timer);
      clearTimeout(flagTimer);
    };
  }, []);

  const options = [
    { id: 0, text: 'Bubble Sort', code: 'O(n²)' },
    { id: 1, text: 'Linear Search', code: 'O(n)' },
    { id: 2, text: 'Merge Sort', code: 'O(n log n)' },
    { id: 3, text: 'Insertion Sort', code: 'O(n²)' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: '#F1F5F9' }}>📝 Smart MCQ Interface</span>
          <span style={{ fontSize: 9, color: '#06B6D4', fontWeight: 600, fontFamily: 'monospace' }}>QUESTION 4 OF 10</span>
        </div>

        {/* Progress bar */}
        <div style={{ width: '100%', height: 4, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 2, marginBottom: 16, overflow: 'hidden' }}>
          <motion.div 
            initial={{ width: '30%' }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8 }}
            style={{ height: '100%', backgroundColor: '#06B6D4', borderRadius: 2 }}
          />
        </div>

        {/* Question card */}
        <div style={{
          background: 'rgba(15, 23, 42, 0.6)',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          borderRadius: 8,
          padding: 12,
          marginBottom: 12,
          textAlign: 'left'
        }}>
          <span style={{ fontSize: 11.5, color: '#F1F5F9', fontWeight: 600, lineHeight: 1.4 }}>
            Which of the following sorting algorithms offers a guaranteed worst-case time complexity of O(n log n)?
          </span>
        </div>

        {/* Options list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {options.map((opt) => {
            const isSelected = selectedOption === opt.id;
            return (
              <motion.div
                key={opt.id}
                animate={isSelected ? { scale: 1.02 } : { scale: 1 }}
                transition={{ duration: 0.2 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  borderRadius: 6,
                  background: isSelected ? 'rgba(6, 182, 212, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                  border: isSelected ? '1px solid rgba(6, 182, 212, 0.3)' : '1px solid rgba(255, 255, 255, 0.04)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background 0.3s, border 0.3s'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    border: isSelected ? '4px solid #06B6D4' : '1px solid #475569',
                    background: isSelected ? '#fff' : 'transparent',
                    boxSizing: 'border-box',
                    transition: 'border 0.2s'
                  }} />
                  <span style={{ fontSize: 10.5, color: isSelected ? '#FFF' : '#E2E8F0', fontWeight: isSelected ? 600 : 400 }}>
                    {opt.text}
                  </span>
                </div>
                <span style={{ fontSize: 9.5, color: isSelected ? '#06B6D4' : '#64748B', fontFamily: 'monospace', fontWeight: 600 }}>
                  {opt.code}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Action Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.03)',
            border: flagged ? '1px solid #F59E0B' : '1px solid rgba(255, 255, 255, 0.06)',
            borderRadius: 4,
            padding: '4px 10px',
            color: flagged ? '#F59E0B' : '#94A3B8',
            fontSize: 9.5,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 4
          }}>
            <span>{flagged ? '★ Flagged' : '☆ Flag Question'}</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 9.5, color: '#10B981', fontWeight: 700, fontFamily: 'monospace' }}>
            {selectedOption !== null ? '✓ ANSWER SAVED' : ''}
          </span>
          <button style={{
            background: '#06B6D4',
            border: 'none',
            borderRadius: 4,
            padding: '4px 12px',
            color: '#0F172A',
            fontSize: 9.5,
            fontWeight: 800,
            cursor: 'pointer'
          }}>
            Next Question →
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main AuthIllustration Component ────────────────────────────────────────
export default function AuthIllustration() {
  const [slide, setSlide] = useState(0);

  // Auto transition every 6 seconds through the 3 slides
  useEffect(() => {
    const timer = setInterval(() => {
      setSlide(s => (s + 1) % 3);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const slideVariants = {
    initial: { opacity: 0, x: 25 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -25 }
  };

  const PARTICLES = [
    { x: 5,  y: 10, size: 5,  color: '#3B82F6', duration: 7,   delay: 0 },
    { x: 92, y: 12, size: 4,  color: '#8B5CF6', duration: 5.5, delay: 0.5 },
    { x: 15, y: 82, size: 6,  color: '#06B6D4', duration: 8,   delay: 1 },
    { x: 80, y: 78, size: 4,  color: '#10B981', duration: 6,   delay: 0.3 },
  ];

  return (
    <div style={{
      width: '100%',
      height: '100%',
      position: 'relative',
      background: 'linear-gradient(135deg, #060913 0%, #0F172A 50%, #0B0714 100%)',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '30px 40px',
      boxSizing: 'border-box',
    }}>
      {/* Background Soft Glows */}
      <div style={{
        position: 'absolute', width: 450, height: 450, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 65%)',
        top: '-10%', left: '-10%', pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', width: 400, height: 400, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(139,92,246,0.07) 0%, transparent 65%)',
        bottom: '-5%', right: '-5%', pointerEvents: 'none',
      }} />

      {/* Grid Network Lines */}
      <TechGrid />
      {PARTICLES.map((p, i) => <BackgroundParticle key={i} {...p} />)}

      {/* Slide Navigation Tabs */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'rgba(255, 255, 255, 0.03)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: 8,
        padding: '4px 6px',
        marginBottom: 18,
        zIndex: 10
      }}>
        {[
          { id: 0, label: '💻 Coding IDE', color: '#3B82F6' },
          { id: 1, label: '🎙️ Voice AI', color: '#A855F7' },
          { id: 2, label: '📝 MCQ Panel', color: '#06B6D4' }
        ].map(tab => {
          const active = slide === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSlide(tab.id)}
              style={{
                flex: 1,
                border: 'none',
                background: active ? 'rgba(255,255,255,0.06)' : 'transparent',
                outline: 'none',
                padding: '6px 0',
                cursor: 'pointer',
                borderRadius: 6,
                fontSize: 10,
                fontWeight: active ? 800 : 500,
                color: active ? '#FFF' : '#64748B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.25s ease'
              }}
            >
              {tab.label}
              {active && (
                <motion.div
                  layoutId="activeTabUnderline"
                  style={{
                    position: 'absolute',
                    bottom: 6,
                    height: 2,
                    width: 25,
                    backgroundColor: tab.color,
                    borderRadius: 1
                  }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Main Feature viewport (Card) */}
      <div style={{
        flex: 1,
        maxHeight: 320,
        position: 'relative',
        zIndex: 10,
        background: 'rgba(255, 255, 255, 0.04)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: 12,
        padding: 22,
        backdropFilter: 'blur(12px)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'stretch'
      }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={slide}
            variants={slideVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            style={{ height: '100%' }}
          >
            {slide === 0 && <CodingWorkspace />}
            {slide === 1 && <VoiceAssistant />}
            {slide === 2 && <InteractiveExam />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Slide Index Progress Dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 18, zIndex: 10 }}>
        {[0, 1, 2].map(i => {
          const active = slide === i;
          return (
            <div
              key={i}
              onClick={() => setSlide(i)}
              style={{
                width: active ? 16 : 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: active ? '#FFF' : '#334155',
                cursor: 'pointer',
                transition: 'all 0.35s ease'
              }}
            />
          );
        })}
      </div>

      {/* Watermark branding */}
      <div style={{
        position: 'absolute',
        bottom: 12,
        left: 0,
        right: 0,
        textAlign: 'center',
        zIndex: 10,
        fontSize: 9.5,
        color: '#334155',
        fontWeight: 700,
        letterSpacing: '1px'
      }}>
        EXAMFORGE SECURE EXAMINATION ENVIRONMENT
      </div>
    </div>
  );
}
