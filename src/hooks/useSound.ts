import { useCallback, useRef, useEffect } from 'react';

type SoundType = 'tick' | 'complete' | 'button';

interface SoundOptions {
  volume?: number;
  enabled?: boolean;
}

const SOUND_ENABLED_KEY = 'soundEnabled';

const createOscillator = (context: AudioContext, frequency: number, duration: number, volume: number = 0.3) => {
  const oscillator = context.createOscillator();
  const gainNode = context.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(context.destination);
  
  oscillator.frequency.value = frequency;
  oscillator.type = 'sine';
  
  gainNode.gain.setValueAtTime(volume, context.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + duration);
  
  oscillator.start(context.currentTime);
  oscillator.stop(context.currentTime + duration);
};

const playTickSound = (context: AudioContext, volume: number) => {
  createOscillator(context, 800, 0.05, volume * 0.1)
};

const playCompleteSound = (context: AudioContext, volume: number) => {
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((freq, index) => {
    setTimeout(() => {
      createOscillator(context, freq, 0.3, volume * 0.3);
    }, index * 150);
  });
};

const playButtonSound = (context: AudioContext, volume: number) => {
  createOscillator(context, 600, 0.08, volume * 0.15)
};

export function useSound(options: SoundOptions = {}) {
  const { volume = 0.5 } = options;
  const audioContextRef = useRef<AudioContext | null>(null);
  const enabledRef = useRef<boolean>(() => {
    const saved = localStorage.getItem(SOUND_ENABLED_KEY);
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    if (typeof window !== 'undefined' && 'AudioContext' in window) {
      audioContextRef.current = new AudioContext();
    }

    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const playSound = useCallback((type: SoundType) => {
    if (!enabledRef.current || !audioContextRef.current) return;

    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }

    switch (type) {
      case 'tick':
        playTickSound(audioContextRef.current, volume);
        break;
      case 'complete':
        playCompleteSound(audioContextRef.current, volume);
        break;
      case 'button':
        playButtonSound(audioContextRef.current, volume);
        break;
    }
  }, [volume]);

  const toggleSound = useCallback(() => {
    enabledRef.current = !enabledRef.current;
    localStorage.setItem(SOUND_ENABLED_KEY, String(enabledRef.current));
    return enabledRef.current;
  }, []);

  const isSoundEnabled = useCallback(() => {
    return enabledRef.current;
  }, []);

  return {
    playSound,
    toggleSound,
    isSoundEnabled
  };
}
