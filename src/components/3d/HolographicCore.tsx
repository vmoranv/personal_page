import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ParticleConfig, PhysicsConfig, ParticleState } from '../../types';

interface HolographicCoreProps {
  config: ParticleConfig;
  physics: PhysicsConfig;
  state: ParticleState;
}

// Helper to create a tactical tech texture (Square with crosshair feel)
function createTechTexture(type: 'point' | 'cross' | 'grid' | 'circle') {
  const canvas = document.createElement('canvas');
  canvas.width = 128; // Higher res for sharper small details
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;

    if (type === 'point') {
      // Crisp square data point
      ctx.fillRect(48, 48, 32, 32);
    } else if (type === 'cross') {
      // Tactical crosshair
      ctx.beginPath();
      ctx.moveTo(64, 20); ctx.lineTo(64, 108);
      ctx.moveTo(20, 64); ctx.lineTo(108, 64);
      ctx.stroke();
    } else if (type === 'grid') {
      // Hollow square with center dot
      ctx.strokeRect(32, 32, 64, 64);
      ctx.fillRect(56, 56, 16, 16);
    } else if (type === 'circle') {
      // Hollow circle for nodes
      ctx.beginPath();
      ctx.arc(64, 64, 32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(64, 64, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  return texture;
}

// Generate geodesic sphere points using icosahedron subdivision
function generateGeodesicPoints(subdivisions: number, radius: number): { vertices: Float32Array; indices: number[][] } {
  const t = (1 + Math.sqrt(5)) / 2;
  
  const baseVertices = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
  ];
  
  const normalized = baseVertices.map(v => {
    const len = Math.sqrt(v[0]*v[0] + v[1]*v[1] + v[2]*v[2]);
    return [v[0]/len, v[1]/len, v[2]/len];
  });
  
  const faces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
  ];
  
  const vertices = [...normalized];
  let currentFaces = [...faces];
  
  const midpointCache = new Map<string, number>();
  
  function getMidpoint(v1Idx: number, v2Idx: number): number {
    const key = v1Idx < v2Idx ? `${v1Idx}-${v2Idx}` : `${v2Idx}-${v1Idx}`;
    if (midpointCache.has(key)) {
      return midpointCache.get(key)!;
    }
    
    const v1 = vertices[v1Idx];
    const v2 = vertices[v2Idx];
    const mid = [
      (v1[0] + v2[0]) / 2,
      (v1[1] + v2[1]) / 2,
      (v1[2] + v2[2]) / 2
    ];
    
    const len = Math.sqrt(mid[0]*mid[0] + mid[1]*mid[1] + mid[2]*mid[2]);
    mid[0] /= len; mid[1] /= len; mid[2] /= len;
    
    const idx = vertices.length;
    vertices.push(mid);
    midpointCache.set(key, idx);
    return idx;
  }
  
  for (let s = 0; s < subdivisions; s++) {
    const newFaces: number[][] = [];
    midpointCache.clear();
    
    for (const face of currentFaces) {
      const a = getMidpoint(face[0], face[1]);
      const b = getMidpoint(face[1], face[2]);
      const c = getMidpoint(face[2], face[0]);
      
      newFaces.push([face[0], a, c]);
      newFaces.push([face[1], b, a]);
      newFaces.push([face[2], c, b]);
      newFaces.push([a, b, c]);
    }
    
    currentFaces = newFaces;
  }
  
  const vertexArray = new Float32Array(vertices.length * 3);
  for (let i = 0; i < vertices.length; i++) {
    vertexArray[i * 3] = vertices[i][0] * radius;
    vertexArray[i * 3 + 1] = vertices[i][1] * radius;
    vertexArray[i * 3 + 2] = vertices[i][2] * radius;
  }
  
  return { vertices: vertexArray, indices: currentFaces };
}

function generateEdges(faces: number[][]): number[][] {
  const edgeSet = new Set<string>();
  const edges: number[][] = [];
  
  for (const face of faces) {
    const pairs = [[face[0], face[1]], [face[1], face[2]], [face[2], face[0]]];
    for (const [a, b] of pairs) {
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        edges.push([a, b]);
      }
    }
  }
  
  return edges;
}

// Pre-calculate cloud geometry outside component to avoid purity issues
const generateCloudGeometry = () => {
  const count = 300;
  const positions = new Float32Array(count * 3);
  for(let i=0; i<count; i++) {
      const r = 1.2 + Math.random() * 2.5; // Spread out between core and outer
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i*3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i*3+2] = r * Math.cos(phi);
  }
  return positions;
};

// Static cloud data
const staticCloudPositions = generateCloudGeometry();

export function HolographicCore({ config, physics, state }: HolographicCoreProps) {
  const groupRef = useRef<THREE.Group>(null);
  
  // Refs for different layers
  const outerShellRef = useRef<THREE.Group>(null);
  const midShellRef = useRef<THREE.Group>(null);
  const coreShellRef = useRef<THREE.Group>(null);
  const orbitalRingRef = useRef<THREE.Group>(null);
  const cloudRef = useRef<THREE.Points>(null); // New cloud ref

  // Animation state refs for inertia
  const currentScaleRef = useRef(1);
  const currentChaosRef = useRef(0);
  const currentBrightnessRef = useRef(0.5);
  
  const colors = useMemo(() => ({
    core: new THREE.Color(config.colors.core),
    mid: new THREE.Color(config.colors.mid),
    outer: new THREE.Color(config.colors.outer),
    glow: new THREE.Color(config.colors.glow),
  }), [config.colors]);

  // Create tech textures
  const pointTexture = useMemo(() => createTechTexture('point'), []);
  const crossTexture = useMemo(() => createTechTexture('cross'), []);

  // 1. Outer Shell (Large, sparse, tactical grid)
  const outerGeometry = useMemo(() => {
    const { vertices, indices } = generateGeodesicPoints(3, 4.0); // Even larger radius for clear separation
    const edges = generateEdges(indices);
    const edgePositions = new Float32Array(edges.length * 6);
    
    for (let i = 0; i < edges.length; i++) {
      const [a, b] = edges[i];
      edgePositions[i * 6] = vertices[a * 3];
      edgePositions[i * 6 + 1] = vertices[a * 3 + 1];
      edgePositions[i * 6 + 2] = vertices[a * 3 + 2];
      edgePositions[i * 6 + 3] = vertices[b * 3];
      edgePositions[i * 6 + 4] = vertices[b * 3 + 1];
      edgePositions[i * 6 + 5] = vertices[b * 3 + 2];
    }
    return { vertices, edgePositions };
  }, []);

  // 2. Mid Shell (Medium, denser, counter-rotating)
  const midGeometry = useMemo(() => {
    const { vertices, indices } = generateGeodesicPoints(2, 2.5); // Distinctly separated
    const edges = generateEdges(indices);
    const edgePositions = new Float32Array(edges.length * 6);
    
    for (let i = 0; i < edges.length; i++) {
      const [a, b] = edges[i];
      edgePositions[i * 6] = vertices[a * 3];
      edgePositions[i * 6 + 1] = vertices[a * 3 + 1];
      edgePositions[i * 6 + 2] = vertices[a * 3 + 2];
      edgePositions[i * 6 + 3] = vertices[b * 3];
      edgePositions[i * 6 + 4] = vertices[b * 3 + 1];
      edgePositions[i * 6 + 5] = vertices[b * 3 + 2];
    }
    return { vertices, edgePositions };
  }, []);

  // 3. Core Shell (Small, dense, fast)
  const coreGeometry = useMemo(() => {
    const { vertices, indices } = generateGeodesicPoints(1, 1.2);
    const edges = generateEdges(indices);
    const edgePositions = new Float32Array(edges.length * 6);
    
    for (let i = 0; i < edges.length; i++) {
      const [a, b] = edges[i];
      edgePositions[i * 6] = vertices[a * 3];
      edgePositions[i * 6 + 1] = vertices[a * 3 + 1];
      edgePositions[i * 6 + 2] = vertices[a * 3 + 2];
      edgePositions[i * 6 + 3] = vertices[b * 3];
      edgePositions[i * 6 + 4] = vertices[b * 3 + 1];
      edgePositions[i * 6 + 5] = vertices[b * 3 + 2];
    }
    return { vertices, edgePositions };
  }, []);

  useFrame((_, delta) => {
    // Heavy Inertia System
    // Use very low lerp factors to simulate massive weight
    // Use physics config but dampen it heavily for the "massive" feel
    const massFactor = physics.transitionSpeed * 0.2; // Heavier but responsive (Jarvis style)
    
    currentScaleRef.current += (state.scale - currentScaleRef.current) * massFactor;
    currentChaosRef.current += (state.chaos - currentChaosRef.current) * massFactor;
    currentBrightnessRef.current += (state.brightness - currentBrightnessRef.current) * massFactor;

    if (groupRef.current) {
      groupRef.current.scale.setScalar(currentScaleRef.current);
    }

    // Independent Layer Rotation (Simulating complex orbital mechanics)
    if (outerShellRef.current) {
      outerShellRef.current.rotation.y += delta * 0.02; // Very slow
      outerShellRef.current.rotation.x = Math.sin(Date.now() * 0.0001) * 0.05;
    }

    if (midShellRef.current) {
      midShellRef.current.rotation.y -= delta * 0.04; // Counter rotation
      midShellRef.current.rotation.z += delta * 0.01;
    }

    if (coreShellRef.current) {
      coreShellRef.current.rotation.y += delta * 0.08; // Faster core
      coreShellRef.current.rotation.x += delta * 0.02;
    }

    if (orbitalRingRef.current) {
      orbitalRingRef.current.rotation.z += delta * 0.05;
      orbitalRingRef.current.rotation.x = Math.PI / 2 + Math.sin(Date.now() * 0.0002) * 0.1;
    }

    if (cloudRef.current) {
        cloudRef.current.rotation.y += delta * 0.01; // Slow drift for cloud
        cloudRef.current.rotation.z -= delta * 0.005;
    }

    // Breathing effect based on chaos
    const breath = Math.sin(Date.now() * 0.0005) * 0.05 * (1 + currentChaosRef.current * 2);
    if (groupRef.current) {
      groupRef.current.position.y = breath;
    }
  });

  return (
    <group ref={groupRef}>
      {/* 1. Outer Shell - The "Crust" */}
      <group ref={outerShellRef}>
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[outerGeometry.edgePositions, 3]}
            />
          </bufferGeometry>
          <lineBasicMaterial
            color={colors.outer}
            transparent
            opacity={0.15} // Slightly more visible grid
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[outerGeometry.vertices, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            map={crossTexture} // Tactical crosses
            color={colors.outer}
            size={0.08} // Much smaller
            transparent
            opacity={0.9}
            sizeAttenuation
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            alphaTest={0.1}
          />
        </points>
      </group>

      {/* 2. Mid Shell - The "Mantle" */}
      <group ref={midShellRef}>
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[midGeometry.edgePositions, 3]}
            />
          </bufferGeometry>
          <lineBasicMaterial
            color={colors.mid}
            transparent
            opacity={0.2}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[midGeometry.vertices, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            map={crossTexture} // COD-style crosses for mid shell
            color={colors.mid}
            size={0.12} // Bigger than outer shell crosses (0.08)
            transparent
            opacity={0.95}
            sizeAttenuation
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            alphaTest={0.1}
          />
        </points>
      </group>

      {/* Volumetric Cloud - Floating Data */}
      <points ref={cloudRef}>
        <bufferGeometry>
            <bufferAttribute
                attach="attributes-position"
                args={[staticCloudPositions, 3]}
            />
        </bufferGeometry>
        <pointsMaterial
            map={pointTexture}
            color={colors.glow}
            size={0.04}
            transparent
            opacity={0.5}
            sizeAttenuation
            blending={THREE.AdditiveBlending}
            depthWrite={false}
        />
      </points>

      {/* Orbital Ring - Tactical Data Ring */}
      <group ref={orbitalRingRef}>
         <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[3.5, 0.02, 16, 100]} />
            <meshBasicMaterial color={colors.outer} transparent opacity={0.4} />
         </mesh>
         {/* Dashed ring */}
         <lineSegments rotation={[Math.PI / 2, 0, 0]}>
            <edgesGeometry args={[new THREE.CylinderGeometry(3.6, 3.6, 0.1, 64, 1, true)]} />
            <lineBasicMaterial color={colors.mid} transparent opacity={0.3} />
         </lineSegments>
      </group>

      {/* 3. Core Shell - The "Reactor" */}
      <group ref={coreShellRef}>
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[coreGeometry.edgePositions, 3]}
            />
          </bufferGeometry>
          <lineBasicMaterial
            color={colors.core}
            transparent
            opacity={0.3}
            blending={THREE.AdditiveBlending}
            linewidth={2}
          />
        </lineSegments>
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[coreGeometry.vertices, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            map={crossTexture} // COD-style crosses for inner core
            color={colors.glow}
            size={0.15} // Biggest crosses - core is most important
            transparent
            opacity={1}
            sizeAttenuation
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            alphaTest={0.1}
          />
        </points>
      </group>

      {/* Energy Core Glow */}
      <mesh>
        <sphereGeometry args={[0.6, 32, 32]} />
        <meshBasicMaterial
          color={colors.core}
          transparent
          opacity={0.2}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Atmosphere Glow */}
      <mesh>
        <sphereGeometry args={[2.4, 32, 32]} />
        <meshBasicMaterial
          color={colors.outer}
          transparent
          opacity={0.05}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
