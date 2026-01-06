import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';

const STORAGE_KEY = 'resiliance-fc-sound';

interface SoundSettings {
  enabled: boolean;
  volume: number;
}

interface SoundContextType {
  enabled: boolean;
  volume: number;
  toggleSound: () => void;
  setVolume: (volume: number) => void;
  playSound: (type: 'whistle' | 'crowd' | 'success' | 'spin') => void;
}

const DEFAULT_SETTINGS: SoundSettings = {
  enabled: true,
  volume: 0.5,
};

const getStoredSettings = (): SoundSettings => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as SoundSettings;
    }
  } catch {
    // Ignore localStorage errors
  }
  return DEFAULT_SETTINGS;
};

const storeSettings = (settings: SoundSettings): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore localStorage errors
  }
};

const SoundContext = createContext<SoundContextType | null>(null);

export const SoundProvider = ({ children }: { children: ReactNode }): React.JSX.Element => {
  const [settings, setSettings] = useState<SoundSettings>(getStoredSettings);

  useEffect(() => {
    storeSettings(settings);
  }, [settings]);

  const toggleSound = useCallback(() => {
    setSettings((prev) => ({ ...prev, enabled: !prev.enabled }));
  }, []);

  const setVolume = useCallback((volume: number) => {
    setSettings((prev) => ({ ...prev, volume: Math.max(0, Math.min(1, volume)) }));
  }, []);

  const playSound = useCallback(
    (type: 'whistle' | 'crowd' | 'success' | 'spin') => {
      if (!settings.enabled) {return;}

      // Create audio context for generated sounds
      const audioContext = new AudioContext();
      const gainNode = audioContext.createGain();
      gainNode.connect(audioContext.destination);
      gainNode.gain.value = settings.volume;

      const oscillator = audioContext.createOscillator();
      oscillator.connect(gainNode);

      // Different sound profiles
      switch (type) {
        case 'whistle': {
          oscillator.type = 'sine';
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(1200, audioContext.currentTime + 0.1);
          oscillator.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 0.2);
          oscillator.start();
          oscillator.stop(audioContext.currentTime + 0.3);
          break;
        }
        case 'crowd': {
          // Simple white noise burst
          const bufferSize = audioContext.sampleRate * 0.5;
          const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize / 3));
          }
          const source = audioContext.createBufferSource();
          source.buffer = buffer;
          source.connect(gainNode);
          source.start();
          return;
        }
        case 'success': {
          oscillator.type = 'sine';
          oscillator.frequency.setValueAtTime(523, audioContext.currentTime); // C5
          setTimeout(() => {
            const osc2 = audioContext.createOscillator();
            osc2.connect(gainNode);
            osc2.type = 'sine';
            osc2.frequency.value = 659; // E5
            osc2.start();
            osc2.stop(audioContext.currentTime + 0.15);
          }, 100);
          setTimeout(() => {
            const osc3 = audioContext.createOscillator();
            osc3.connect(gainNode);
            osc3.type = 'sine';
            osc3.frequency.value = 784; // G5
            osc3.start();
            osc3.stop(audioContext.currentTime + 0.2);
          }, 200);
          oscillator.start();
          oscillator.stop(audioContext.currentTime + 0.15);
          break;
        }
        case 'spin': {
          oscillator.type = 'sawtooth';
          oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 0.5);
          oscillator.start();
          oscillator.stop(audioContext.currentTime + 0.5);
          break;
        }
      }
    },
    [settings.enabled, settings.volume],
  );

  return (
    <SoundContext.Provider
      value={{
        enabled: settings.enabled,
        volume: settings.volume,
        toggleSound,
        setVolume,
        playSound,
      }}
    >
      {children}
    </SoundContext.Provider>
  );
};

export const useSound = (): SoundContextType => {
  const context = useContext(SoundContext);
  if (!context) {
    throw new Error('useSound must be used within a SoundProvider');
  }
  return context;
};
