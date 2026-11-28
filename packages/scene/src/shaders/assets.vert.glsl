precision highp float;

#include "./common/curlNoise3D.glsl"

attribute vec4 aSeed;
attribute vec3 aHomePos;
attribute vec3 aTargetPos;

uniform float uTime;
uniform float uLoopProgress;
uniform vec3 uMouseRay;
uniform float uCommitIntensity;
uniform vec4 uRepoNodes[6];
uniform float uReducedMotion;

varying float vStretch;
varying float vLayer;
varying float vDepth;
varying float vPacket;
varying vec3 vWorldPos;

vec3 cubicBezier(vec3 a, vec3 b, vec3 c, vec3 d, float t) {
  float u = 1.0 - t;
  return u * u * u * a + 3.0 * u * u * t * b + 3.0 * u * t * t * c + t * t * t * d;
}

vec3 cubicBezierDeriv(vec3 a, vec3 b, vec3 c, vec3 d, float t) {
  float u = 1.0 - t;
  return 3.0 * u * u * (b - a) + 6.0 * u * t * (c - b) + 3.0 * t * t * (d - c);
}

mat3 orientAlong(vec3 dir) {
  vec3 z = normalize(dir);
  vec3 up = abs(z.y) > 0.99 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 x = normalize(cross(up, z));
  vec3 y = cross(z, x);
  return mat3(x, y, z);
}

vec3 repoPull(vec3 p) {
  vec3 force = vec3(0.0);
  for (int i = 0; i < 6; i++) {
    vec3 n = uRepoNodes[i].xyz;
    float mass = uRepoNodes[i].w;
    vec3 d = n - p;
    float dist = max(length(d), 0.35);
    force += normalize(d) * (mass / (dist * dist));
  }
  return force;
}

vec3 mouseForce(vec3 p) {
  vec3 d = p - uMouseRay;
  float dist = length(d);
  if (dist > 8.0 || dist < 0.001) return vec3(0.0);
  float strength = (1.0 - dist / 8.0);
  strength *= strength;
  vec3 radial = normalize(d) * strength * 1.8;
  vec3 tangent = normalize(cross(d, vec3(0.0, 1.0, 0.0))) * strength * 2.4;
  return radial + tangent;
}

void main() {
  float phase = aSeed.x;
  float scale = aSeed.y;
  float speed = aSeed.z;
  float layer = aSeed.w;
  vLayer = layer;

  float loopT = uLoopProgress;
  float motionScale = mix(1.0, 0.12, clamp(uReducedMotion, 0.0, 1.0));
  float t = loopT * 6.28318530718;

  vec3 worldPos = aHomePos;
  vec3 velocity = vec3(0.0, 0.0, 1.0);
  float stretch = 1.0;
  float packet = 0.0;

  if (layer < 0.5) {
    // Layer 0 — curl-noise filaments
    float flowT = loopT * speed * motionScale;
    vec3 sampleP = aHomePos * 0.085 + vec3(0.0, flowT * 2.4, 0.0);
    vec3 curl = curlNoise3D(sampleP, loopT);
    vec3 pull = repoPull(aHomePos) * 0.35;
    vec3 mouse = mouseForce(aHomePos) * motionScale;
    worldPos = aHomePos + (curl * 2.8 + pull + mouse) * (0.55 + 0.45 * uCommitIntensity);
    // Mild orbital drift so filaments circulate
    float ang = t * 0.08 * speed + phase;
    worldPos.xz += vec2(cos(ang), sin(ang)) * 0.35;
    velocity = curl + pull * 0.25;
    stretch = 1.0 + length(velocity) * 2.2;
  } else if (layer < 1.5) {
    // Layer 1 — Keplerian debris belt
    // aHomePos.x = radius, .y = tilt phase, .z = vertical amp
    // aTargetPos = orbital plane normal approximation (tilt axis)
    float radius = max(aHomePos.x, 2.0);
    float omega = 0.35 * pow(radius, -1.5) * speed * motionScale;
    float theta = phase * 6.28318530718 + t * omega * 40.0;
    float tilt = 0.22 + aHomePos.y * 0.15;
    float yOsc = sin(t * speed * 1.7 + phase * 6.28318530718) * aHomePos.z;
    vec3 ring = vec3(cos(theta) * radius, yOsc, sin(theta) * radius);
    // Apply tilt around Z then slight around X
    float cy = cos(tilt);
    float sy = sin(tilt);
    worldPos = vec3(ring.x, ring.y * cy - ring.z * sy, ring.y * sy + ring.z * cy);
    worldPos += aTargetPos * 0.15;
    velocity = vec3(-sin(theta) * radius * omega, cos(t * speed + phase) * aHomePos.z * 0.2, cos(theta) * radius * omega);
    stretch = 1.0 + length(velocity) * 1.4;
  } else {
    // Layer 2 — high-velocity commit packets on cubic Bezier
    packet = 1.0;
    float fireRate = mix(0.35, 1.4, uCommitIntensity) * speed;
    float localT = fract(loopT * fireRate + phase);
    // Ease for cinematic pulse
    float eased = localT * localT * (3.0 - 2.0 * localT);
    vec3 p0 = aHomePos;
    vec3 p3 = aTargetPos;
    vec3 mid = (p0 + p3) * 0.5;
    vec3 lift = vec3(0.0, 4.0 + scale * 6.0, 0.0);
    vec3 side = normalize(cross(p3 - p0, vec3(0.0, 1.0, 0.0)) + vec3(0.001)) * (phase - 0.5) * 3.0;
    vec3 p1 = mix(p0, mid, 0.35) + lift * 0.55 + side;
    vec3 p2 = mix(mid, p3, 0.65) + lift * 0.85 - side * 0.4;
    worldPos = cubicBezier(p0, p1, p2, p3, eased);
    velocity = cubicBezierDeriv(p0, p1, p2, p3, eased);
    stretch = 1.4 + length(velocity) * 0.08;
  }

  vWorldPos = worldPos;
  vStretch = stretch;
  vPacket = packet;

  vec3 oriented = orientAlong(normalize(velocity + vec3(0.0001))) * (position * vec3(scale, scale, scale * stretch));
  vec4 mvPosition = modelViewMatrix * vec4(worldPos + oriented, 1.0);
  vDepth = -mvPosition.z;
  gl_Position = projectionMatrix * mvPosition;
}
