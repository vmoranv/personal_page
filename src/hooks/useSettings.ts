import { useState, useEffect } from 'react';
import type { AppSettings } from '../types';

const defaultSettings: AppSettings = {
  app: {
    name: 'Holographic Core',
    version: '1.0.0',
    defaultLocale: 'en',
  },
  particles: {
    count: 25000,
    shells: 8,
    baseRadius: 2.0,
    shellSpacing: 0.4,
    rotationSpeedBase: 0.3,
    rotationSpeedDecay: 0.7,
    colors: {
      core: '#ffd700',
      mid: '#ff8c00',
      outer: '#b45309',
      glow: '#fffef0',
      chaos: '#ff4500',
    },
    bloom: {
      intensity: 2.5,
      luminanceThreshold: 0.1,
      luminanceSmoothing: 0.9,
    },
  },
  gestures: {
    pinchThreshold: 40,
    spreadThreshold: 150,
    chaosThreshold: 200,
    smoothingFactor: 0.15,
    detectionConfidence: 0.7,
  },
  camera: {
    width: 320,
    height: 240,
    facingMode: 'user',
    frameRate: 30,
  },
  physics: {
    condensedScale: 0.15,
    expandedScale: 2.5,
    chaosIntensity: 0.8,
    transitionSpeed: 0.08,
    brownianMotionScale: 0.3,
  },
  pages: [
    { id: 'home', gesture: 'peace' },
    { id: 'about', gesture: 'thumbs_up' },
    { id: 'projects', gesture: 'ok_sign' },
    { id: 'contact', gesture: 'pointing_up' },
  ],
};

export function useSettings(): {
  settings: AppSettings;
  loading: boolean;
  error: Error | null;
} {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const response = await fetch('/settings.json');
        if (!response.ok) {
          throw new Error(`Failed to load settings: ${response.status}`);
        }
        const data = await response.json();
        setSettings({ ...defaultSettings, ...data });
      } catch (err) {
        console.warn('Using default settings:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  return { settings, loading, error };
}

export function getThemeColors(): ParticleColors {
  const style = getComputedStyle(document.documentElement);
  return {
    core: style.getPropertyValue('--particle-core-color').trim() || '#ffd700',
    mid: style.getPropertyValue('--particle-mid-color').trim() || '#ff8c00',
    outer: style.getPropertyValue('--particle-outer-color').trim() || '#b45309',
    glow: style.getPropertyValue('--particle-glow-color').trim() || '#fffef0',
    chaos: style.getPropertyValue('--particle-chaos-color').trim() || '#ff4500',
  };
}

type ParticleColors = AppSettings['particles']['colors'];
