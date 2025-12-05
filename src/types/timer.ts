export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface TimerSettings {
  focusDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  longBreakInterval: number
}

export interface TimerState {
  mode: TimerMode;
  status: TimerStatus;
  timeRemaining: number;
  totalTime: number;
  sessionsCompleted: number
}

export interface TimerContextType {
  state: TimerState;
  settings: TimerSettings;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  skipTimer: () => void;
  switchMode: (mode: TimerMode) => void;
  updateSettings: (settings: Partial<TimerSettings>) => void
}
