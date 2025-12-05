import { useEffect, useState } from 'react';
import { TimerMode } from '../types/timer';

interface ProgressRingProps {
  progress: number;
  mode: TimerMode;
  isRunning: boolean;
  size?: number;
  strokeWidth?: number;
}

export function ProgressRing({ 
  progress, 
  mode, 
  isRunning,
  size = 400,
  strokeWidth = 12
}: ProgressRingProps) {
  const [animatedProgress, setAnimatedProgress] = useState(progress);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedProgress / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(progress);
    }, 50);
    return () => clearTimeout(timer);
  }, [progress]);

  const getModeColors = () => {
    switch (mode) {
      case 'focus':
        return {
          stroke: 'url(#blueGradient)',
          glow: '#3b82f6'
        };
      case 'shortBreak':
        return {
          stroke: 'url(#greenGradient)',
          glow: '#10b981'
        };
      case 'longBreak':
        return {
          stroke: 'url(#purpleGradient)',
          glow: '#a855f7'
        };
      default:
        return {
          stroke: 'url(#grayGradient)',
          glow: '#6b7280'
        }
    }
  };

  const colors = getModeColors();

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
      >
        <defs>
          <linearGradient id="blueGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
          <linearGradient id="greenGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id="purpleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#9333ea" />
          </linearGradient>
          <linearGradient id="grayGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6b7280" />
            <stop offset="100%" stopColor="#4b5563" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
          opacity={0.2}
        />

        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colors.stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            transition: 'stroke-dashoffset 0.5s ease',
            filter: isRunning ? 'url(#glow)' : 'none'
          }}
        />

        {isRunning && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={colors.glow}
            strokeWidth={strokeWidth + 2}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            opacity={0.3}
            className="animate-pulse"
            style={{
              transition: 'stroke-dashoffset 0.5s ease'
            }}
          />
        )}
      </svg>

      {isRunning && (
        <div
          className="absolute inset-0 rounded-full animate-pulse"
          style={{
            background: `radial-gradient(circle, ${colors.glow}15 0%, transparent 70%)`,
            animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
          }}
        />
      )}
    </div>
  )
}
