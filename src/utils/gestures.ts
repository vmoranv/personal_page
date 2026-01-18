import * as fp from 'fingerpose';
import type { GestureType } from '../types';

// Peace sign (Victory) - Index and middle fingers extended
const peaceGesture = new fp.GestureDescription('peace');
peaceGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.HalfCurl, 0.5);
peaceGesture.addCurl(fp.Finger.Index, fp.FingerCurl.NoCurl, 1.0);
peaceGesture.addCurl(fp.Finger.Middle, fp.FingerCurl.NoCurl, 1.0);
peaceGesture.addCurl(fp.Finger.Ring, fp.FingerCurl.FullCurl, 1.0);
peaceGesture.addCurl(fp.Finger.Pinky, fp.FingerCurl.FullCurl, 1.0);
peaceGesture.addDirection(fp.Finger.Index, fp.FingerDirection.VerticalUp, 0.7);
peaceGesture.addDirection(fp.Finger.Middle, fp.FingerDirection.VerticalUp, 0.7);

// Thumbs up
const thumbsUpGesture = new fp.GestureDescription('thumbs_up');
thumbsUpGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.NoCurl, 1.0);
thumbsUpGesture.addDirection(fp.Finger.Thumb, fp.FingerDirection.VerticalUp, 1.0);
thumbsUpGesture.addCurl(fp.Finger.Index, fp.FingerCurl.FullCurl, 1.0);
thumbsUpGesture.addCurl(fp.Finger.Middle, fp.FingerCurl.FullCurl, 1.0);
thumbsUpGesture.addCurl(fp.Finger.Ring, fp.FingerCurl.FullCurl, 1.0);
thumbsUpGesture.addCurl(fp.Finger.Pinky, fp.FingerCurl.FullCurl, 1.0);

// OK sign - Thumb and index touching, others extended
const okSignGesture = new fp.GestureDescription('ok_sign');
okSignGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.NoCurl, 0.5);
okSignGesture.addCurl(fp.Finger.Index, fp.FingerCurl.HalfCurl, 1.0);
okSignGesture.addCurl(fp.Finger.Middle, fp.FingerCurl.NoCurl, 1.0);
okSignGesture.addCurl(fp.Finger.Ring, fp.FingerCurl.NoCurl, 1.0);
okSignGesture.addCurl(fp.Finger.Pinky, fp.FingerCurl.NoCurl, 0.8);

// Pointing up - Index finger extended, others curled
const pointingUpGesture = new fp.GestureDescription('pointing_up');
pointingUpGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.HalfCurl, 0.5);
pointingUpGesture.addCurl(fp.Finger.Index, fp.FingerCurl.NoCurl, 1.0);
pointingUpGesture.addDirection(fp.Finger.Index, fp.FingerDirection.VerticalUp, 1.0);
pointingUpGesture.addCurl(fp.Finger.Middle, fp.FingerCurl.FullCurl, 1.0);
pointingUpGesture.addCurl(fp.Finger.Ring, fp.FingerCurl.FullCurl, 1.0);
pointingUpGesture.addCurl(fp.Finger.Pinky, fp.FingerCurl.FullCurl, 1.0);

// Open palm - All fingers extended
const openPalmGesture = new fp.GestureDescription('open_palm');
openPalmGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.NoCurl, 1.0);
openPalmGesture.addCurl(fp.Finger.Index, fp.FingerCurl.NoCurl, 1.0);
openPalmGesture.addCurl(fp.Finger.Middle, fp.FingerCurl.NoCurl, 1.0);
openPalmGesture.addCurl(fp.Finger.Ring, fp.FingerCurl.NoCurl, 1.0);
openPalmGesture.addCurl(fp.Finger.Pinky, fp.FingerCurl.NoCurl, 1.0);

// Fist - All fingers curled
const fistGesture = new fp.GestureDescription('fist');
fistGesture.addCurl(fp.Finger.Thumb, fp.FingerCurl.FullCurl, 1.0);
fistGesture.addCurl(fp.Finger.Index, fp.FingerCurl.FullCurl, 1.0);
fistGesture.addCurl(fp.Finger.Middle, fp.FingerCurl.FullCurl, 1.0);
fistGesture.addCurl(fp.Finger.Ring, fp.FingerCurl.FullCurl, 1.0);
fistGesture.addCurl(fp.Finger.Pinky, fp.FingerCurl.FullCurl, 1.0);

export const gestureEstimator = new fp.GestureEstimator([
  peaceGesture,
  thumbsUpGesture,
  okSignGesture,
  pointingUpGesture,
  openPalmGesture,
  fistGesture,
]);

export const gestureDescriptions = {
  peace: peaceGesture,
  thumbs_up: thumbsUpGesture,
  ok_sign: okSignGesture,
  pointing_up: pointingUpGesture,
  open_palm: openPalmGesture,
  fist: fistGesture,
};

// Map fingerpose gesture names to our GestureType
export function mapGestureName(name: string): GestureType {
  const mapping: Record<string, GestureType> = {
    peace: 'peace',
    thumbs_up: 'thumbs_up',
    ok_sign: 'ok_sign',
    pointing_up: 'pointing_up',
    open_palm: 'open_palm',
    fist: 'fist',
  };
  return mapping[name] || 'none';
}

// Calculate pinch distance from landmarks (thumb tip to index tip)
export function calculatePinchDistance(landmarks: Array<{ x: number; y: number; z: number }>): number {
  if (landmarks.length < 21) return 100; // Default to a neutral distance

  const thumbTip = landmarks[4]; // Thumb tip
  const indexTip = landmarks[8]; // Index finger tip

  // Ensure all values are valid numbers
  const dx = (thumbTip.x ?? 0) - (indexTip.x ?? 0);
  const dy = (thumbTip.y ?? 0) - (indexTip.y ?? 0);
  const dz = (thumbTip.z ?? 0) - (indexTip.z ?? 0);

  // Calculate 2D distance (more reliable since z values can be unreliable)
  const distance2D = Math.sqrt(dx * dx + dy * dy);
  
  // Scale to approximate pixel distance (since x,y are normalized 0-1)
  const scaledDistance = distance2D * 1000;
  
  // Return valid number, fallback to 100 if NaN
  return isNaN(scaledDistance) ? 100 : scaledDistance;
}

// Calculate hand center (wrist position) for swipe detection
export function calculateHandCenter(landmarks: Array<{ x: number; y: number; z: number }>): { x: number; y: number } {
  if (landmarks.length < 21) return { x: 0, y: 0 };
  
  // Use average of all fingertips for more accurate swipe detection
  // Fingertips: thumb(4), index(8), middle(12), ring(16), pinky(20)
  const fingertips = [4, 8, 12, 16, 20];
  let sumX = 0;
  let sumY = 0;
  
  for (const idx of fingertips) {
    sumX += landmarks[idx].x;
    sumY += landmarks[idx].y;
  }
  
  return { 
    x: sumX / fingertips.length, 
    y: sumY / fingertips.length 
  };
}

// Calculate distance between index and middle fingertips for language switch gesture
export function calculateFingerPinchDistance(landmarks: Array<{ x: number; y: number; z: number }>): number {
  if (landmarks.length < 21) return 1;
  
  // Index finger tip (8) and middle finger tip (12)
  const indexTip = landmarks[8];
  const middleTip = landmarks[12];
  
  const dx = indexTip.x - middleTip.x;
  const dy = indexTip.y - middleTip.y;
  const dz = indexTip.z - middleTip.z;
  
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

// Swipe detection class for tracking hand movement
export class SwipeDetector {
  private positions: Array<{ x: number; y: number; timestamp: number }> = [];
  private readonly maxPositions = 15; // Track last 15 positions for smoother detection
  private readonly minSwipeDistance = 0.12; // Minimum 12% screen width (more sensitive)
  private readonly maxSwipeTime = 600; // Maximum 600ms for swipe (more forgiving)
  private readonly minSwipeVelocity = 0.0002; // Minimum velocity (more sensitive)

  addPosition(x: number, y: number): void {
    this.positions.push({ x, y, timestamp: Date.now() });
    
    // Keep only recent positions
    if (this.positions.length > this.maxPositions) {
      this.positions.shift();
    }
  }

  detectSwipe(): 'left' | 'right' | null {
    if (this.positions.length < 3) return null;

    const firstPos = this.positions[0];
    const lastPos = this.positions[this.positions.length - 1];
    const timeDiff = lastPos.timestamp - firstPos.timestamp;

    // Check if within time window
    if (timeDiff > this.maxSwipeTime || timeDiff === 0) return null;

    const deltaX = lastPos.x - firstPos.x;
    const deltaY = Math.abs(lastPos.y - firstPos.y);
    const distance = Math.abs(deltaX);
    const velocity = distance / timeDiff;

    // Check if horizontal movement is dominant (more than vertical)
    if (deltaY > distance * 0.5) return null;

    // Check if meets minimum distance and velocity requirements
    if (distance < this.minSwipeDistance || velocity < this.minSwipeVelocity) return null;

    // Determine swipe direction
    if (deltaX < 0) return 'left';
    if (deltaX > 0) return 'right';

    return null;
  }

  reset(): void {
    this.positions = [];
  }
}
