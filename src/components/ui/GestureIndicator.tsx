import { useTranslation } from 'react-i18next';
import { useGesture } from '../../hooks/useGesture';
import type { GestureConfig } from '../../types';

interface GestureIndicatorProps {
  config: GestureConfig;
}

export function GestureIndicator({ config }: GestureIndicatorProps) {
  const { t } = useTranslation();
  const { currentGesture, confidence, pinchDistance, isTracking, handData } = useGesture();

  if (!isTracking) {
    return (
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2">
        {/* COD-style alert box */}
        <div className="relative bg-dark-900/95 backdrop-blur-md px-6 py-3">
          {/* Diagonal cut corners */}
          <div className="absolute top-0 left-0 w-2 h-2 bg-dark-900" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }} />
          <div className="absolute bottom-0 right-0 w-2 h-2 bg-dark-900" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }} />

          {/* Border */}
          <div className="absolute inset-0 border border-gold-500/40" style={{ clipPath: 'polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)' }} />

          {/* Corner accents */}
          <div className="absolute top-0 left-0 w-3 h-px bg-gold-500" />
          <div className="absolute top-0 left-0 w-px h-3 bg-gold-500" />
          <div className="absolute bottom-0 right-0 w-3 h-px bg-gold-500" />
          <div className="absolute bottom-0 right-0 w-px h-3 bg-gold-500" />

          <p className="text-xs font-tech-mono tracking-wider text-gold-400/80 uppercase flex items-center gap-2">
            <span className="inline-block w-1.5 h-1.5 bg-gold-600 animate-pulse" />
            {t('gestures.noHand')}
          </p>
        </div>
      </div>
    );
  }

  // Determine state based on pinch distance
  const getStateInfo = () => {
    if (pinchDistance < config.pinchThreshold) {
      return { state: 'CONDENSED', color: 'text-gold-600', statusColor: 'bg-gold-600' };
    } else if (pinchDistance > config.chaosThreshold) {
      return { state: 'CHAOS', color: 'text-amber-glow', statusColor: 'bg-amber-glow' };
    } else if (pinchDistance > config.spreadThreshold) {
      return { state: 'EXPANDED', color: 'text-gold-400', statusColor: 'bg-gold-400' };
    }
    return { state: 'NORMAL', color: 'text-gold-300', statusColor: 'bg-gold-300' };
  };

  const stateInfo = getStateInfo();

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3">
      {/* Main status panel - COD style */}
      <div className="relative bg-dark-900/95 backdrop-blur-md px-8 py-4 min-w-70">
        {/* Diagonal cut corners */}
        <div className="absolute top-0 left-0 w-3 h-3 bg-dark-900" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }} />
        <div className="absolute bottom-0 right-0 w-3 h-3 bg-dark-900" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }} />

        {/* Double border system */}
        <div className="absolute inset-0 border-2 border-gold-500/50" style={{ clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)' }} />
        <div className="absolute inset-1 border border-gold-500/20" style={{ clipPath: 'polygon(11px 0, 100% 0, 100% calc(100% - 11px), calc(100% - 11px) 100%, 0 100%, 0 11px)' }} />

        {/* Corner brackets */}
        <div className="absolute top-0 left-0 w-5 h-5 border-l-2 border-t-2 border-gold-500" />
        <div className="absolute bottom-0 right-0 w-5 h-5 border-r-2 border-b-2 border-gold-500" />

        {/* Accent lines */}
        <div className="absolute top-0 left-0 w-8 h-px bg-gold-500" />
        <div className="absolute top-0 left-0 w-px h-8 bg-gold-500" />
        <div className="absolute bottom-0 right-0 w-8 h-px bg-gold-500" />
        <div className="absolute bottom-0 right-0 w-px h-8 bg-gold-500" />

        <div className="flex items-center justify-between gap-6">
          {/* Status indicator */}
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 ${stateInfo.statusColor} animate-pulse`} style={{ clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' }} />
            <div className="flex flex-col">
              <span className="text-[8px] font-tech-mono text-gold-500/60 tracking-[0.2em] uppercase">
                MODE
              </span>
              <span className={`text-base font-tech font-black ${stateInfo.color} tracking-wider uppercase`}>
                {currentGesture === 'none' ? stateInfo.state : currentGesture.replace('_', ' ')}
              </span>
            </div>
          </div>

          {/* Confidence meter */}
          <div className="flex flex-col items-end">
            <span className="text-[8px] font-tech-mono text-gold-500/60 tracking-[0.2em] uppercase mb-0.5">
              CONF
            </span>
            <span className="text-sm font-mono text-gold-300 font-bold tabular-nums">
              {(confidence * 100).toFixed(0)}%
            </span>
          </div>
        </div>
      </div>

      {/* Pinch distance meter - COD tactical style */}
      <div className="w-80 relative">
        <div className="relative bg-dark-800/90 p-2 backdrop-blur-sm border border-gold-500/30">
          {/* Corner markers */}
          <div className="absolute top-0 left-0 w-2 h-2 border-l border-t border-gold-500" />
          <div className="absolute top-0 right-0 w-2 h-2 border-r border-t border-gold-500" />
          <div className="absolute bottom-0 left-0 w-2 h-2 border-l border-b border-gold-500" />
          <div className="absolute bottom-0 right-0 w-2 h-2 border-r border-b border-gold-500" />

          {/* Label */}
          <div className="text-[8px] font-tech-mono text-gold-500/60 tracking-[0.2em] uppercase mb-1.5 flex items-center gap-2">
            <span className="inline-block w-1 h-1 bg-gold-500" />
            RANGE INDICATOR
          </div>

          <div className="relative h-2 bg-dark-600 border border-gold-500/20">
            {/* Threshold markers */}
            <div
              className="absolute top-0 h-full w-0.5 bg-gold-700/70 z-10"
              style={{ left: `${(config.pinchThreshold / config.chaosThreshold) * 100}%` }}
            />
            <div
              className="absolute top-0 h-full w-0.5 bg-gold-500/70 z-10"
              style={{ left: `${(config.spreadThreshold / config.chaosThreshold) * 100}%` }}
            />

            {/* Current position bar */}
            <div
              className="h-full bg-linear-to-r from-gold-600 via-gold-500 to-amber-glow transition-all duration-100 relative"
              style={{
                width: `${Math.min(100, (pinchDistance / config.chaosThreshold) * 100)}%`,
              }}
            >
              {/* Animated scan line */}
              <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/30 to-transparent animate-pulse" />
            </div>
          </div>

          {/* Threshold labels */}
          <div className="flex justify-between mt-1 text-[7px] font-mono text-gold-500/50 uppercase">
            <span>MIN</span>
            <span>NOM</span>
            <span>MAX</span>
          </div>
        </div>
      </div>

      {/* Hand detection info */}
      {handData && (
        <div className="text-[10px] text-gold-500/50 font-tech-mono tracking-wider uppercase flex items-center gap-2">
          <span className="inline-block w-1 h-1 bg-gold-500/50" />
          {handData.handedness} HAND DETECTED
        </div>
      )}
    </div>
  );
}
