import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { Suspense, useMemo } from 'react';
import { HolographicCore } from './HolographicCore';
import { useGesture } from '../../contexts/GestureContext';
import type { ParticleConfig, PhysicsConfig, GestureConfig } from '../../types';

interface SceneProps {
  particleConfig: ParticleConfig;
  physicsConfig: PhysicsConfig;
  gestureConfig: GestureConfig;
}

export function Scene({ particleConfig, physicsConfig, gestureConfig }: SceneProps) {
  const { pinchDistance, currentGesture } = useGesture();

  // Calculate particle state based on gestures
  const particleState = useMemo(() => {
    let scale = 1.0;
    let chaos = 0.0;
    let brightness = 0.5;

    if (currentGesture === 'pinch' || pinchDistance < gestureConfig.pinchThreshold) {
      // Condensed state
      const pinchFactor = 1 - pinchDistance / gestureConfig.pinchThreshold;
      scale = physicsConfig.condensedScale + (1 - physicsConfig.condensedScale) * (1 - pinchFactor);
      brightness = 0.3 + pinchFactor * 0.2; // Dimmer when condensed
      chaos = 0;
    } else if (pinchDistance > gestureConfig.chaosThreshold) {
      // Chaos mode
      const chaosFactor = Math.min(
        1,
        (pinchDistance - gestureConfig.chaosThreshold) / 100
      );
      scale = physicsConfig.expandedScale;
      chaos = physicsConfig.chaosIntensity * chaosFactor;
      brightness = 1.0;
    } else if (pinchDistance > gestureConfig.spreadThreshold) {
      // Expanded state
      const spreadFactor =
        (pinchDistance - gestureConfig.spreadThreshold) /
        (gestureConfig.chaosThreshold - gestureConfig.spreadThreshold);
      scale = 1 + (physicsConfig.expandedScale - 1) * spreadFactor;
      brightness = 0.5 + spreadFactor * 0.5; // Brighter when expanded
      chaos = 0;
    }

    return { scale, chaos, brightness, time: 0 };
  }, [pinchDistance, currentGesture, physicsConfig, gestureConfig]);

  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 60 }}
      className="absolute inset-0"
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      }}
    >
      <color attach="background" args={['#0a0a0a']} />

      <Suspense fallback={null}>
        <HolographicCore
          config={particleConfig}
          physics={physicsConfig}
          state={particleState}
        />
      </Suspense>

      <OrbitControls
        enableZoom={true}
        enablePan={false}
        minDistance={3}
        maxDistance={15}
        autoRotate
        autoRotateSpeed={0.5}
      />

      <EffectComposer>
        <Bloom
          intensity={particleConfig.bloom.intensity}
          luminanceThreshold={particleConfig.bloom.luminanceThreshold}
          luminanceSmoothing={particleConfig.bloom.luminanceSmoothing}
          mipmapBlur
        />
      </EffectComposer>
    </Canvas>
  );
}
