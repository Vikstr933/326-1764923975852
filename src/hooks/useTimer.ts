import { useState, useEffect, useRef, useCallback } from 'react';
import { TimerMode, TimerStatus, TimerSettings, TimerState } from '../types/timer';

const DEFAULT_SETTINGS: TimerSettings = {
  focusDuration: 25 * 60,
  shortBreakDuration: 5 * 60,
  longBreakDuration: 15 * 60,
  autoStartBreaks: false,
  autoStartFocus: false,
  longBreakInterval: 4
};

const getInitialSettings = (): TimerSettings => {
  const saved = localStorage.getItem('timerSettings');
  if (saved) {
    try {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch {
      return DEFAULT_SETTINGS;
    }
  }
  return DEFAULT_SETTINGS;
};

const getDurationForMode = (mode: TimerMode, settings: TimerSettings): number => {
  switch (mode) {
    case 'focus':
      return settings.focusDuration;
    case 'shortBreak':
      return settings.shortBreakDuration;
    case 'longBreak':
      return settings.longBreakDuration;
  }
};

export function useTimer() {
  const [settings, setSettings] = useState<TimerSettings>(getInitialSettings);
  const [state, setState] = useState<TimerState>({
    mode: 'focus',
    status: 'idle',
    timeRemaining: settings.focusDuration,
    totalTime: settings.focusDuration,
    sessionsCompleted: 0
  });

  const intervalRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    if (state.status === 'running') return;

    setState(prev => ({ ...prev, status: 'running' }));
    startTimeRef.current = Date.now();
    pausedTimeRef.current = state.timeRemaining;

    clearTimer();
    intervalRef.current = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const newTimeRemaining = Math.max(0, pausedTimeRef.current - elapsed);

      if (newTimeRemaining <= 0) {
        clearTimer();
        setState(prev => ({
          ...prev,
          status: 'completed',
          timeRemaining: 0
        }))
      } else {
        setState(prev => ({
          ...prev,
          timeRemaining: newTimeRemaining
        }))
      }
    }, 100);
  }, [state.status, state.timeRemaining, clearTimer]);

  const pauseTimer = useCallback(() => {
    if (state.status !== 'running') return;
    clearTimer();
    setState(prev => ({ ...prev, status: 'paused' }))
  }, [state.status, clearTimer]);

  const resetTimer = useCallback(() => {
    clearTimer();
    const duration = getDurationForMode(state.mode, settings);
    setState(prev => ({
      ...prev,
      status: 'idle',
      timeRemaining: duration,
      totalTime: duration
    }))
  }, [state.mode, settings, clearTimer]);

  const skipTimer = useCallback(() => {
    clearTimer();
    setState(prev => ({ ...prev, status: 'completed', timeRemaining: 0 }))
  }, [clearTimer]);

  const switchMode = useCallback((mode: TimerMode) => {
    clearTimer();
    const duration = getDurationForMode(mode, settings);
    setState(prev => ({
      ...prev,
      mode,
      status: 'idle',
      timeRemaining: duration,
      totalTime: duration
    }))
  }, [settings, clearTimer]);

  const updateSettings = useCallback((newSettings: Partial<TimerSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      localStorage.setItem('timerSettings', JSON.stringify(updated));
      return updated;
    });
  }, []);

  useEffect(() => {
    if (state.status === 'completed') {
      const isBreakMode = state.mode === 'shortBreak' || state.mode === 'longBreak';
      
      if (state.mode === 'focus') {
        const newSessionsCompleted = state.sessionsCompleted + 1;
        const shouldTakeLongBreak = newSessionsCompleted % settings.longBreakInterval === 0;
        const nextMode = shouldTakeLongBreak ? 'longBreak' : 'shortBreak';
        
        setState(prev => ({ ...prev, sessionsCompleted: newSessionsCompleted }));
        
        if (settings.autoStartBreaks) {
          setTimeout(() => {
            switchMode(nextMode);
            setTimeout(() => startTimer(), 100);
          }, 1000);
        } else {
          setTimeout(() => switchMode(nextMode), 1000);
        }
      } else if (isBreakMode && settings.autoStartFocus) {
        setTimeout(() => {
          switchMode('focus');
          setTimeout(() => startTimer(), 100);
        }, 1000);
      }
    }
  }, [state.status, state.mode, state.sessionsCompleted, settings.autoStartBreaks, settings.autoStartFocus, settings.longBreakInterval, switchMode, startTimer]);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  return {
    state,
    settings,
    startTimer,
    pauseTimer,
    resetTimer,
    skipTimer,
    switchMode,
    updateSettings
  };
}
