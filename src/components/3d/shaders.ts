// Vertex Shader for Holographic Particle System
export const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uScale;
  uniform float uChaos;
  uniform float uBrightness;
  uniform vec3 uCoreColor;
  uniform vec3 uMidColor;
  uniform vec3 uOuterColor;

  attribute float aShell;
  attribute float aAngle;
  attribute float aSpeed;
  attribute float aSize;
  attribute vec3 aRandomOffset;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vDistanceFromCenter;

  // Simplex noise functions for chaos mode
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);

    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;

    i = mod289(i);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));

    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;

    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);

    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);

    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);

    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));

    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);

    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  void main() {
    // Keplerian motion: inner shells rotate faster
    float shellRadius = 0.3 + aShell * 0.4;
    float angularVelocity = aSpeed / (shellRadius * shellRadius);
    float angle = aAngle + uTime * angularVelocity;

    // Spherical to Cartesian coordinates
    float phi = angle;
    float theta = aRandomOffset.x * 3.14159;

    float r = shellRadius * uScale;

    vec3 pos;
    pos.x = r * sin(theta) * cos(phi);
    pos.y = r * sin(theta) * sin(phi);
    pos.z = r * cos(theta);

    // Add vertical offset variation
    pos.y += aRandomOffset.y * 0.3 * uScale;

    // Chaos mode: Brownian motion
    if (uChaos > 0.0) {
      float noiseScale = 2.0;
      float noiseTime = uTime * 3.0;

      vec3 noisePos = position * noiseScale + noiseTime;
      float nx = snoise(noisePos);
      float ny = snoise(noisePos + vec3(100.0));
      float nz = snoise(noisePos + vec3(200.0));

      pos += vec3(nx, ny, nz) * uChaos * 0.5;
    }

    // Color based on shell (distance from center)
    float shellNorm = aShell / 8.0;
    vDistanceFromCenter = shellNorm;

    if (shellNorm < 0.33) {
      vColor = mix(uCoreColor, uMidColor, shellNorm * 3.0);
    } else if (shellNorm < 0.66) {
      vColor = mix(uMidColor, uOuterColor, (shellNorm - 0.33) * 3.0);
    } else {
      vColor = uOuterColor;
    }

    // Brightness increases with scale (reversed physics for "energy release" effect)
    vColor *= (0.5 + uBrightness * 1.5);

    // Alpha based on chaos and position
    vAlpha = 1.0 - uChaos * 0.3;

    // Point size varies with shell and chaos
    float baseSize = aSize * (1.0 + uChaos * 2.0);
    float sizeScale = 1.0 / (1.0 + length(pos) * 0.1);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = baseSize * sizeScale * (300.0 / -mvPosition.z);
  }
`;

// Fragment Shader for Holographic Particle System
export const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uChaos;
  uniform vec3 uGlowColor;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vDistanceFromCenter;

  void main() {
    // Circular particle with soft edges
    vec2 center = gl_PointCoord - vec2(0.5);
    float dist = length(center);

    if (dist > 0.5) discard;

    // Soft glow falloff
    // Sharper circle with minimal falloff
    float alpha = 1.0 - smoothstep(0.4, 0.5, dist);
    
    // Core glow for inner particles
    vec3 finalColor = vColor;
    if (vDistanceFromCenter < 0.2) {
      float coreGlow = (0.2 - vDistanceFromCenter) * 2.0;
      finalColor = mix(finalColor, uGlowColor, coreGlow * 0.2);
    }

    // Pulsing effect in chaos mode
    if (uChaos > 0.5) {
      float pulse = sin(uTime * 10.0 + vDistanceFromCenter * 20.0) * 0.5 + 0.5;
      finalColor *= (0.8 + pulse * 0.4);
    }

    gl_FragColor = vec4(finalColor, alpha * vAlpha);
  }
`;
