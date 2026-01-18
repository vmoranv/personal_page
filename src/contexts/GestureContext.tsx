import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import * as handPoseDetection from '@tensorflow-models/hand-pose-detection';
import * as tf from '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';
import '@mediapipe/hands';
import type { GestureState, GestureType, HandData, GestureConfig, GestureContextValue } from '../types';
import { gestureEstimator, mapGestureName, calculatePinchDistance, calculateHandCenter, calculateFingerPinchDistance, SwipeDetector } from '../utils/gestures';
import { useTranslation } from 'react-i18next';

const defaultGestureState: GestureState = {
  currentGesture: 'none',
  confidence: 0,
  pinchDistance: 100,
  isTracking: false,
  handData: null,
};

// eslint-disable-next-line react-refresh/only-export-components
export const GestureContext = createContext<GestureContextValue | null>(null);

interface GestureProviderProps {
  children: ReactNode;
  config: GestureConfig;
  enabled?: boolean;
}

export function GestureProvider({ children, config, enabled = true }: GestureProviderProps) {
  const { i18n } = useTranslation();
  const [state, setState] = useState<GestureState>(defaultGestureState);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const detectorRef = useRef<handPoseDetection.HandDetector | null>(null);
  const animationFrameRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);
  const isMountedRef = useRef(true);
  const isTrackingRef = useRef(false);

  // Smoothing state
  const smoothedPinchRef = useRef(100);
  
  // Loop control
  const detectionLoopActiveRef = useRef(false);

  // Previous state ref to avoid unnecessary updates
  const prevGestureRef = useRef<GestureType>('none');
  const prevPinchRef = useRef(100);
  const updateThrottleRef = useRef(0);

  // Swipe detection
  const swipeDetectorRef = useRef(new SwipeDetector());
  
  // Debouncing refs
  const lastGestureChangeRef = useRef(0);
  const debounceTimeRef = useRef(300); // 300ms debounce for gesture changes

  // Language switch gesture tracking (peace sign + double finger pinch)
  const languageSwitchStateRef = useRef<{
    inPeaceSign: boolean;
    pinchCount: number;
    lastPinchTime: number;
    wasPinched: boolean;
  }>({
    inPeaceSign: false,
    pinchCount: 0,
    lastPinchTime: 0,
    wasPinched: false,
  });

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const initializeDetector = useCallback(async () => {
    try {
      // Try to avoid WebGL context conflicts with Three.js by preferring CPU backend
      // CPU is slower but more stable when multiple WebGL contexts are in use
      let backendName = 'webgl';
      try {
        // First try CPU backend to avoid WebGL context conflicts
        await tf.setBackend('cpu');
        await tf.ready();
        backendName = 'cpu';
        console.log('TensorFlow.js using CPU backend (avoiding WebGL conflicts)');
      } catch (cpuErr) {
        console.warn('CPU backend failed, trying WebGL:', cpuErr);
        await tf.setBackend('webgl');
        await tf.ready();
        backendName = 'webgl';
        console.log('TensorFlow.js using WebGL backend');
      }

      const model = handPoseDetection.SupportedModels.MediaPipeHands;

      // Use TensorFlow.js backend instead of MediaPipe runtime for better stability
      const detectorConfig: handPoseDetection.MediaPipeHandsTfjsModelConfig = {
        runtime: 'tfjs',
        modelType: 'full',
        maxHands: 1,
      };

      detectorRef.current = await handPoseDetection.createDetector(model, detectorConfig);
      setIsInitialized(true);
      setError(null);
    } catch (err) {
      console.error('Failed to initialize hand detector:', err);
      setError('Failed to initialize hand tracking');
      setIsInitialized(false);
    }
  }, []);

  const drawHandSkeleton = useCallback((keypoints: handPoseDetection.Keypoint[]) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Finger connections
    const connections = [
      // Thumb
      [0, 1], [1, 2], [2, 3], [3, 4],
      // Index
      [0, 5], [5, 6], [6, 7], [7, 8],
      // Middle
      [0, 9], [9, 10], [10, 11], [11, 12],
      // Ring
      [0, 13], [13, 14], [14, 15], [15, 16],
      // Pinky
      [0, 17], [17, 18], [18, 19], [19, 20],
      // Palm
      [5, 9], [9, 13], [13, 17],
    ];

    // Draw connections
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 2;
    connections.forEach(([start, end]) => {
      const startPoint = keypoints[start];
      const endPoint = keypoints[end];
      if (startPoint && endPoint) {
        ctx.beginPath();
        // Mirroring is handled by CSS scale-x-[-1] on the canvas element
        ctx.moveTo(startPoint.x, startPoint.y);
        ctx.lineTo(endPoint.x, endPoint.y);
        ctx.stroke();
      }
    });

    // Draw keypoints
    keypoints.forEach((point, index) => {
      const isFingerTip = [4, 8, 12, 16, 20].includes(index);
      ctx.beginPath();
      // Mirroring is handled by CSS scale-x-[-1] on the canvas element
      ctx.arc(point.x, point.y, isFingerTip ? 6 : 4, 0, 2 * Math.PI);
      ctx.fillStyle = isFingerTip ? '#ff8c00' : '#ffd700';
      ctx.fill();
    });
  }, []);

  const runDetectionLoop = useCallback(() => {
    detectionLoopActiveRef.current = true;

    const detectFrame = async () => {
      // Strict checks: Component must be mounted, tracking enabled, and detector valid
      if (!isMountedRef.current || !isTrackingRef.current || !detectorRef.current || !videoRef.current) {
        detectionLoopActiveRef.current = false;
        return;
      }

      const video = videoRef.current;

      if (video.readyState < 2) {
        animationFrameRef.current = requestAnimationFrame(detectFrame);
        return;
      }

      // Validate video dimensions to prevent WASM memory errors
      if (!video.videoWidth || !video.videoHeight || video.videoWidth === 0 || video.videoHeight === 0) {
        animationFrameRef.current = requestAnimationFrame(detectFrame);
        return;
      }

      try {
        // Double check before async call
        if (!detectorRef.current) return;
        
        const hands = await detectorRef.current.estimateHands(video, {
          flipHorizontal: true,
        });

        // Check again after async call in case we unmounted/stopped while waiting
        if (!isMountedRef.current || !isTrackingRef.current) return;

        const currentConfig = configRef.current;

        if (hands.length > 0) {
          const hand = hands[0];
          const landmarks = hand.keypoints.map((kp) => ({
            x: kp.x / video.videoWidth,
            y: kp.y / video.videoHeight,
            z: kp.z || 0,
          }));

          // Track hand position for swipe detection
          const handCenter = calculateHandCenter(landmarks);
          swipeDetectorRef.current.addPosition(handCenter.x, handCenter.y);

          // Calculate pinch distance
          const rawPinchDistance = calculatePinchDistance(landmarks);

          // Smooth the pinch distance
          smoothedPinchRef.current =
            smoothedPinchRef.current * (1 - currentConfig.smoothingFactor) +
            rawPinchDistance * currentConfig.smoothingFactor;

          // Detect gesture using fingerpose
          const keypoints3D = hand.keypoints.map((kp) => [kp.x, kp.y, kp.z || 0]);
          const gestureResult = gestureEstimator.estimate(keypoints3D, currentConfig.detectionConfidence * 10);

          let detectedGesture: GestureType = 'none';
          let gestureConfidence = 0;

          // Check for swipe gestures first (higher priority)
          const swipeDirection = swipeDetectorRef.current.detectSwipe();
          if (swipeDirection === 'left') {
            detectedGesture = 'swipe_left';
            gestureConfidence = 1.0;
            swipeDetectorRef.current.reset();
          } else if (swipeDirection === 'right') {
            detectedGesture = 'swipe_right';
            gestureConfidence = 1.0;
            swipeDetectorRef.current.reset();
          } else if (gestureResult.gestures.length > 0) {
            const bestGesture = gestureResult.gestures.reduce(
              (prev: { name: string; score: number }, curr: { name: string; score: number }) =>
                curr.score > prev.score ? curr : prev
            );
            detectedGesture = mapGestureName(bestGesture.name);
            gestureConfidence = bestGesture.score / 10;
          }

          // Determine pinch/spread gestures based on distance (lower priority than swipes)
          if (!detectedGesture.startsWith('swipe') && smoothedPinchRef.current < currentConfig.pinchThreshold) {
            detectedGesture = 'pinch';
            gestureConfidence = 1 - smoothedPinchRef.current / currentConfig.pinchThreshold;
          } else if (!detectedGesture.startsWith('swipe') && smoothedPinchRef.current > currentConfig.spreadThreshold) {
            detectedGesture = 'spread';
            gestureConfidence = Math.min(
              1,
              (smoothedPinchRef.current - currentConfig.spreadThreshold) /
                (currentConfig.chaosThreshold - currentConfig.spreadThreshold)
            );
          }

          const handData: HandData = {
            landmarks,
            handedness: hand.handedness === 'Left' ? 'Left' : 'Right',
            score: hand.score || 0,
          };

          // Throttle state updates to prevent excessive re-renders
          const now = Date.now();
          
          // Language switch gesture: peace sign + double finger pinch
          const langSwitchState = languageSwitchStateRef.current;
          
          if (detectedGesture === 'peace') {
            // We're in peace sign
            if (!langSwitchState.inPeaceSign) {
              // Just entered peace sign, reset counters
              langSwitchState.inPeaceSign = true;
              langSwitchState.pinchCount = 0;
              langSwitchState.lastPinchTime = now;
              langSwitchState.wasPinched = false;
            }
            
            // Check for finger pinch (index and middle finger together)
            const fingerPinchDist = calculateFingerPinchDistance(landmarks);
            const isPinched = fingerPinchDist < 0.05; // Threshold for fingers together
            
            // Detect pinch-release cycle
            if (isPinched && !langSwitchState.wasPinched) {
              // Fingers just came together
              langSwitchState.wasPinched = true;
            } else if (!isPinched && langSwitchState.wasPinched) {
              // Fingers just separated (completed one pinch cycle)
              langSwitchState.pinchCount++;
              langSwitchState.wasPinched = false;
              langSwitchState.lastPinchTime = now;
              
              // If two pinches completed, switch language
              if (langSwitchState.pinchCount >= 2) {
                const newLang = i18n.language === 'en' ? 'zh' : 'en';
                i18n.changeLanguage(newLang);
                console.log(`Language switched to: ${newLang}`);
                
                // Reset state
                langSwitchState.pinchCount = 0;
                langSwitchState.inPeaceSign = false;
              }
            }
            
            // Reset if too much time has passed since last pinch
            if (now - langSwitchState.lastPinchTime > 2000) {
              langSwitchState.pinchCount = 0;
            }
          } else {
            // Not in peace sign anymore, reset
            if (langSwitchState.inPeaceSign) {
              langSwitchState.inPeaceSign = false;
              langSwitchState.pinchCount = 0;
              langSwitchState.wasPinched = false;
            }
          }

          const gestureChanged = detectedGesture !== prevGestureRef.current;
          const pinchChanged = Math.abs(smoothedPinchRef.current - prevPinchRef.current) > 2;
          
          // Apply debouncing for gesture changes to prevent rapid switching
          const timeSinceLastChange = now - lastGestureChangeRef.current;
          const isDebounced = gestureChanged && timeSinceLastChange < debounceTimeRef.current;
          
          const shouldUpdate = !isDebounced && (gestureChanged || pinchChanged || (now - updateThrottleRef.current > 100));

          if (shouldUpdate) {
            if (gestureChanged) {
              lastGestureChangeRef.current = now;
            }
            prevGestureRef.current = detectedGesture;
            prevPinchRef.current = smoothedPinchRef.current;
            updateThrottleRef.current = now;
            
            setState({
              currentGesture: detectedGesture,
              confidence: gestureConfidence,
              pinchDistance: smoothedPinchRef.current,
              isTracking: true,
              handData,
            });
          }

          // Draw hand skeleton on canvas
          drawHandSkeleton(hand.keypoints);
        } else {
          // Reset swipe detector when no hand is detected
          swipeDetectorRef.current.reset();
          
          // Only update if gesture was not already 'none'
          if (prevGestureRef.current !== 'none') {
            prevGestureRef.current = 'none';
            setState((prev) => ({
              ...prev,
              currentGesture: 'none',
              confidence: 0,
              handData: null,
            }));
          }

          // Clear canvas
          if (canvasRef.current) {
            const ctx = canvasRef.current.getContext('2d');
            ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          }
        }
      } catch (err) {
        console.error('Hand detection error:', err);
      }

      // Only continue if still tracking
      if (isTrackingRef.current) {
        animationFrameRef.current = requestAnimationFrame(detectFrame);
      }
    };

    // Start the loop
    detectFrame();
  }, [drawHandSkeleton, i18n]);

  const startTracking = useCallback(async () => {
    if (!enabled || !videoRef.current) return;
    if (detectionLoopActiveRef.current) return; // Prevent multiple loops

    try {
      // Check if we already have a stream
      if (!streamRef.current) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
        });
        streamRef.current = stream;
      }

      if (videoRef.current && !videoRef.current.srcObject) {
        videoRef.current.srcObject = streamRef.current;
        // Handle play() promise to prevent AbortError
        try {
          await videoRef.current.play();
        } catch (playErr) {
          if (playErr instanceof DOMException && playErr.name === 'AbortError') {
            console.log('Video playback was aborted (likely due to unmount or interruption). Ignoring.');
            return; // Exit gracefully
          }
          throw playErr; // Re-throw other errors
        }
      }

      if (!detectorRef.current) {
        await initializeDetector();
      }

      isTrackingRef.current = true;
      setState((prev) => ({ ...prev, isTracking: true }));
      
      if (!detectionLoopActiveRef.current) {
        runDetectionLoop();
      }
    } catch (err) {
      console.error('Failed to start tracking:', err);
      setError('Camera access denied');
      isTrackingRef.current = false;
      detectionLoopActiveRef.current = false;
    }
  }, [enabled, initializeDetector, runDetectionLoop]);

  const stopTracking = useCallback(() => {
    isTrackingRef.current = false;
    detectionLoopActiveRef.current = false;
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = 0;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    // We do NOT dispose the detector here to avoid race conditions with pending frames.
    // The detector is disposed only on unmount.
    
    setState(() => ({ ...defaultGestureState, isTracking: false }));
  }, []);

  // Store config in ref to avoid re-creating detection loop
  const configRef = useRef(config);
  configRef.current = config;



  // Cleanup animation frame on unmount only
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = 0;
      }
    };
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopTracking();
      // Ensure we clean up the detector, but safely
      if (detectorRef.current) {
        // Use a local reference to avoid closure issues
        const detector = detectorRef.current;
        detectorRef.current = null; // Prevent further access immediately
        
        // Small timeout to allow any pending async detection to fail gracefully
        setTimeout(() => {
          try {
             detector.dispose();
          } catch (e) {
             console.warn('Error disposing hand detector:', e);
          }
        }, 100);
      }
    };
  }, [stopTracking]);

  const value: GestureContextValue = {
    ...state,
    videoRef,
    canvasRef,
    startTracking,
    stopTracking,
    isInitialized,
    error,
  };

  return <GestureContext.Provider value={value}>{children}</GestureContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useGesture() {
  const context = useContext(GestureContext);
  if (!context) {
    throw new Error('useGesture must be used within a GestureProvider');
  }
  return context;
}

