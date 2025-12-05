import { useEffect, useState } from 'react';
import { TimerMode } from '../types/timer';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
  color: string
}

interface ParticleEffectProps {
  isActive: boolean;
  mode: TimerMode;
  intensity?: number;
}

export function ParticleEffect({ isActive, mode, intensity = 20 }: ParticleEffectProps) {
  const [particles, setParticles] = useState<Particle[]>([]);

  const getModeColor = () => {
    switch (mode) {
      case 'focus':
        return '#3b82f6';
      case 'shortBreak':
        return '#10b981';
      case 'longBreak':
        return '#a855f7';
      default:
        return '#6b7280'
    }
  };

  useEffect(() => {
    if (!isActive) {
      setParticles([]);
      return;
    }

    const color = getModeColor();
    const initialParticles: Particle[] = Array.from({ length: intensity }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      speedX: (Math.random() - 0.5) * 0.5,
      speedY: (Math.random() - 0.5) * 0.5,
      opacity: Math.random() * 0.5 + 0.3,
      color
    }));

    setParticles(initialParticles);

    const interval = setInterval(() => {
      setParticles(prevParticles =>
        prevParticles.map(particle => {
          let newX = particle.x + particle.speedX;
          let newY = particle.y + particle.speedY;
          let newSpeedX = particle.speedX;
          let newSpeedY = particle.speedY;

          if (newX <= 0 || newX >= 100) {
            newSpeedX = -particle.speedX;
            newX = Math.max(0, Math.min(100, newX));
          }

          if (newY <= 0 || newY >= 100) {
            newSpeedY = -particle.speedY;
            newY = Math.max(0, Math.min(100, newY));
          }

          return {
            ...particle,
            x: newX,
            y: newY,
            speedX: newSpeedX,
            speedY: newSpeedY
          }
        })
      );
    }, 50);

    return () => clearInterval(interval);
  }, [isActive, mode, intensity]);

  if (!isActive || particles.length === 0) {
    return null;
  }

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map(particle => (
        <div
          key={particle.id}
          className="absolute rounded-full transition-all duration-1000 ease-linear"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            backgroundColor: particle.color,
            opacity: particle.opacity,
            boxShadow: `0 0 ${particle.size * 2}px ${particle.color}`,
            transform: 'translate(-50%, -50%)'
          }}
        />
      ))}
    </div>
  )
}
