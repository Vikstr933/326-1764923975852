import { useState, useEffect, useCallback } from 'react';
import { TimerDisplay } from './components/TimerDisplay';
import { TimerControls } from './components/TimerControls';
import { ProgressRing } from './components/ProgressRing';
import { ParticleEffect } from './components/ParticleEffect';
import { TimerMode, TimerStatus } from './types/timer';

const FOCUS_TIME = 25 * 60;
const SHORT_BREAK_TIME = 5 * 60;
const LONG_BREAK_TIME = 15 * 60;

export default function App() {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [timeLeft, setTimeLeft] = useState(FOCUS_TIME);
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [sessions, setSessions] = useState(0);
  const [showParticles, setShowParticles] = useState(false);

  const getTimeForMode = (currentMode: TimerMode): number => {
    switch (currentMode) {
      case 'focus':
        return FOCUS_TIME;
      case 'shortBreak':
        return SHORT_BREAK_TIME;
      case 'longBreak':
        return LONG_BREAK_TIME;
      default:
        return FOCUS_TIME
    }
  };

  const handleStart = useCallback(() => {
    setStatus('running');
  }, []);

  const handlePause = useCallback(() => {
    setStatus('paused');
  }, []);

  const handleReset = useCallback(() => {
    setStatus('idle');
    setTimeLeft(getTimeForMode(mode));
  }, [mode]);

  const handleSkip = useCallback(() => {
    let nextMode: TimerMode;
    if (mode === 'focus') {
      const newSessions = sessions + 1;
      setSessions(newSessions);
      nextMode = newSessions % 4 === 0 ? 'longBreak' : 'shortBreak';
    } else {
      nextMode = 'focus';
    }
    setMode(nextMode);
    setTimeLeft(getTimeForMode(nextMode));
    setStatus('idle');
  }, [mode, sessions]);

  useEffect(() => {
    if (status !== 'running') return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setShowParticles(true);
          setTimeout(() => setShowParticles(false), 3000);
          
          let nextMode: TimerMode;
          if (mode === 'focus') {
            const newSessions = sessions + 1;
            setSessions(newSessions);
            nextMode = newSessions % 4 === 0 ? 'longBreak' : 'shortBreak';
          } else {
            nextMode = 'focus';
          }
          
          setMode(nextMode);
          setStatus('idle');
          return getTimeForMode(nextMode);
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [status, mode, sessions]);

  const totalTime = getTimeForMode(mode);
  const progress = ((totalTime - timeLeft) / totalTime) * 100;

  const getModeLabel = () => {
    switch (mode) {
      case 'focus':
        return 'Focus Time';
      case 'shortBreak':
        return 'Short Break';
      case 'longBreak':
        return 'Long Break';
      default:
        return 'Focus Time'
    }
  };

  const getBackgroundGradient = () => {
    switch (mode) {
      case 'focus':
        return 'from-blue-50 via-indigo-50 to-purple-50';
      case 'shortBreak':
        return 'from-green-50 via-emerald-50 to-teal-50';
      case 'longBreak':
        return 'from-purple-50 via-pink-50 to-rose-50';
      default:
        return 'from-gray-50 via-slate-50 to-zinc-50'
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${getBackgroundGradient()} transition-all duration-1000 flex items-center justify-center p-4`}>
      <ParticleEffect isActive={showParticles} mode={mode} intensity={30} />
      
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-5xl font-bold text-gray-800 mb-2 tracking-tight">
            Focus Timer
          </h1>
          <p className="text-gray-600 text-lg">
            Stay focused, take breaks, achieve more
          </p>
        </div>

        <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-8 md:p-12 border border-white/20">
          <div className="flex justify-center mb-6">
            <div className="inline-flex bg-gray-100 rounded-full p-1 gap-1">
              <button
                onClick={() => {
                  setMode('focus');
                  setTimeLeft(FOCUS_TIME);
                  setStatus('idle');
                }}
                className={`px-6 py-2 rounded-full font-medium transition-all duration-300 ${
                  mode === 'focus'
                    ? 'bg-blue-500 text-white shadow-lg scale-105'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Focus
              </button>
              <button
                onClick={() => {
                  setMode('shortBreak');
                  setTimeLeft(SHORT_BREAK_TIME);
                  setStatus('idle');
                }}
                className={`px-6 py-2 rounded-full font-medium transition-all duration-300 ${
                  mode === 'shortBreak'
                    ? 'bg-green-500 text-white shadow-lg scale-105'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Short Break
              </button>
              <button
                onClick={() => {
                  setMode('longBreak');
                  setTimeLeft(LONG_BREAK_TIME);
                  setStatus('idle');
                }}
                className={`px-6 py-2 rounded-full font-medium transition-all duration-300 ${
                  mode === 'longBreak'
                    ? 'bg-purple-500 text-white shadow-lg scale-105'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Long Break
              </button>
            </div>
          </div>

          <div className="mb-4 text-center">
            <h2 className="text-2xl font-semibold text-gray-700 animate-pulse-slow">
              {getModeLabel()}
            </h2>
            {mode === 'focus' && (
              <p className="text-sm text-gray-500 mt-1">
                Session {sessions + 1} • {sessions % 4 === 3 ? 'Long break next!' : `${3 - (sessions % 4)} until long break`}
              </p>
            )}
          </div>

          <div className="flex justify-center mb-8">
            <div className="relative">
              <ProgressRing
                progress={progress}
                mode={mode}
                isRunning={status === 'running'}
                size={320}
                strokeWidth={16}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <TimerDisplay
                  timeLeft={timeLeft}
                  mode={mode}
                  isRunning={status === 'running'}
                />
              </div>
            </div>
          </div>

          <TimerControls
            status={status}
            onStart={handleStart}
            onPause={handlePause}
            onReset={handleReset}
            onSkip={handleSkip}
          />
        </div>

        <div className="mt-8 text-center text-gray-600 text-sm animate-fade-in">
          <p>💡 Tip: Use the Pomodoro Technique - 25 min focus, 5 min break</p>
        </div>
      </div>
    </div>
  )
}