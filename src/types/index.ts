// Gesture types
export type GestureType =
  | 'none'
  | 'pinch'
  | 'spread'
  | 'peace'
  | 'thumbs_up'
  | 'ok_sign'
  | 'pointing_up'
  | 'fist'
  | 'open_palm'
  | 'swipe_left'
  | 'swipe_right';

export interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

export interface HandData {
  landmarks: HandLandmark[];
  handedness: 'Left' | 'Right';
  score: number;
}

export interface GestureState {
  currentGesture: GestureType;
  confidence: number;
  pinchDistance: number;
  isTracking: boolean;
  handData: HandData | null;
}

export interface GestureContextValue extends GestureState {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  startTracking: () => Promise<void>;
  stopTracking: () => void;
  isInitialized: boolean;
  error: string | null;
}

// Particle system types
export interface ParticleColors {
  core: string;
  mid: string;
  outer: string;
  glow: string;
  chaos: string;
}

export interface ParticleConfig {
  count: number;
  shells: number;
  baseRadius: number;
  shellSpacing: number;
  rotationSpeedBase: number;
  rotationSpeedDecay: number;
  colors: ParticleColors;
  bloom: {
    intensity: number;
    luminanceThreshold: number;
    luminanceSmoothing: number;
  };
}

export interface PhysicsConfig {
  condensedScale: number;
  expandedScale: number;
  chaosIntensity: number;
  transitionSpeed: number;
  brownianMotionScale: number;
}

export interface GestureConfig {
  pinchThreshold: number;
  spreadThreshold: number;
  chaosThreshold: number;
  smoothingFactor: number;
  detectionConfidence: number;
}

export interface CameraConfig {
  width: number;
  height: number;
  facingMode: 'user' | 'environment';
  frameRate: number;
}

export interface PageConfig {
  id: string;
  gesture: GestureType;
}

export interface AppSettings {
  app: {
    name: string;
    version: string;
    defaultLocale: string;
  };
  particles: ParticleConfig;
  gestures: GestureConfig;
  camera: CameraConfig;
  physics: PhysicsConfig;
  pages: PageConfig[];
}

// Particle state for Three.js
export interface ParticleState {
  scale: number;
  chaos: number;
  brightness: number;
  time: number;
}

export interface NavigationContextValue {
  currentPage: string;
  pages: PageConfig[];
  navigateTo: (pageId: string) => void;
  gestureNavEnabled: boolean;
  setGestureNavEnabled: (enabled: boolean) => void;
}
