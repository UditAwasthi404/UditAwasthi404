precision highp float;

attribute float aHeight;
attribute float aIntensity;
attribute vec2 aGridUV;

uniform float uTime;
uniform float uLoopProgress;
uniform float uReducedMotion;

varying float vHeight;
varying float vIntensity;
varying vec2 vGridUV;
varying vec3 vNormal;
varying vec3 vViewDir;
varying vec3 vWorldPos;
varying float vPulse;

void main() {
  vHeight = aHeight;
  vIntensity = aIntensity;
  vGridUV = aGridUV;

  float motion = mix(1.0, 0.15, clamp(uReducedMotion, 0.0, 1.0));
  // Loop-periodic radial pulse every ~4s within the 6s loop
  float pulsePhase = fract(uLoopProgress * (6.0 / 4.0));
  float dist = length(aGridUV - vec2(0.5));
  float wave = sin((dist * 10.0 - pulsePhase * 6.28318530718) * motion);
  vPulse = max(0.0, wave) * aIntensity;

  float breathe = 1.0 + 0.035 * sin(uLoopProgress * 6.28318530718 + aGridUV.x * 4.0) * motion;
  vec3 pos = position;
  pos.y *= aHeight * breathe;
  pos.y += vPulse * 0.15;

  #ifdef USE_INSTANCING
    vec4 world = modelMatrix * instanceMatrix * vec4(pos, 1.0);
    vNormal = normalize(mat3(modelMatrix * instanceMatrix) * normal);
  #else
    vec4 world = modelMatrix * vec4(pos, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
  #endif

  vWorldPos = world.xyz;
  vViewDir = normalize(cameraPosition - world.xyz);
  gl_Position = projectionMatrix * viewMatrix * world;
}
