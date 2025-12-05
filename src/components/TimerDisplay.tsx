import { useEffect, useState } from 'react';
import { TimerMode } from '../types/timer';

interface TimerDisplayProps {
  timeLeft: number;
  mode: TimerMode;
  isRunning: boolean
}

export function TimerDisplay({ timeLeft, mode, isRunning }: TimerDisplayProps) {
  const [prevTime, setPrevTime] = useState(timeLeft);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (timeLeft !== prevTime) {
      setIsAnimating(true);
      setPrevTime(timeLeft);
      const timer = setTimeout(() => setIsAnimating(false), 300);
      return () => clearTimeout(timer);
    }
  }, [timeLeft, prevTime]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const getModeColor = () => {
    switch (mode) {
      case 'focus':
        return 'text-blue-500';
      case 'shortBreak':
        return 'text-green-500';
      case 'longBreak':
        return 'text-purple-500';
      default:
        return 'text-gray-500'
    }
  };

  const getModeLabel = () => {
    switch (mode) {
      case 'focus':
        return 'Focus Time';
      case 'shortBreak':
        return 'Short Break';
      case 'longBreak':
        return 'Long Break';
      default:
        return 'Timer'
    }
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div className={`text-lg font-medium transition-colors duration-300 ${getModeColor()}`}>
        {getModeLabel()}
      </div>
      
      <div className="relative">
        <div
          className={`text-8xl md:text-9xl font-bold tabular-nums transition-all duration-300 ${
            isAnimating ? 'scale-105' : 'scale-100'
          } ${getModeColor()}`}
          style={{
            textShadow: isRunning ? '0 0 40px currentColor' : 'none',
            filter: isRunning ? 'brightness(1.2)' : 'brightness(1)'
          }}
        >
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
        
        {isRunning && (
          <div className="absolute inset-0 animate-pulse opacity-20">
            <div className={`w-full h-full rounded-full blur-3xl ${getModeColor()}`} />
          </div>
        )}
      </div>

      <div className="flex items-center space-x-2">
        <div
          className={`w-2 h-2 rounded-full transition-all duration-300 ${
            isRunning ? 'bg-green-500 animate-pulse scale-125' : 'bg-gray-400 scale-100'
          }`}
        />
        <span className="text-sm text-gray-500">
          {isRunning ? 'Running' : 'Paused'}
        </span>
      </div>
    </div>
  )
}
