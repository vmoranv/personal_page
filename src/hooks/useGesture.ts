import { useContext } from 'react';
import { GestureContext } from '../contexts/GestureContext';
import type { GestureContextValue } from '../types';

export function useGesture(): GestureContextValue {
  const context = useContext(GestureContext);
  if (!context) {
    throw new Error('useGesture must be used within a GestureProvider');
  }
  return context;
}