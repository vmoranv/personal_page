import { useEffect } from 'react';
import { useGesture } from '../../hooks/useGesture';
import type { CameraConfig } from '../../types';

interface WebcamPreviewProps {
  config: CameraConfig;
}

export function WebcamPreview({ config }: WebcamPreviewProps) {
  const { videoRef, canvasRef, startTracking, stopTracking, isTracking, error } = useGesture();

  useEffect(() => {
    startTracking();
    return () => stopTracking();
  }, [startTracking, stopTracking]);

  return (
    <div
      className="fixed top-4 right-4 z-50 overflow-hidden rounded-lg border-2 border-gold-500/50 bg-dark-900/80 shadow-lg shadow-gold-500/20"
      style={{ width: config.width, height: config.height }}
    >
      {/* Video element (hidden, used for detection) */}
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full scale-x-[-1] object-cover grayscale contrast-125 brightness-90"
        playsInline
        muted
      />

      {/* Canvas overlay for hand skeleton */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full scale-x-[-1]"
      />

      {/* Status indicator */}
      <div className="absolute bottom-2 left-2 flex items-center gap-2">
        <div
          className={`h-2 w-2 rounded-full ${
            isTracking ? 'bg-gold-500 animate-pulse' : 'bg-dark-500'
          }`}
        />
        <span className="text-xs text-gold-300">
          {error ? error : isTracking ? 'Tracking' : 'Initializing...'}
        </span>
      </div>

      {/* Golden border glow effect */}
      <div className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-inset ring-gold-500/30" />
    </div>
  );
}
