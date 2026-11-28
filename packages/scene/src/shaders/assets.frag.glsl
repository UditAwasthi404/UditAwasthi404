precision highp float;

uniform float uCommitIntensity;
uniform float uTime;

varying float vStretch;
varying float vLayer;
varying float vDepth;
varying float vPacket;
varying vec3 vWorldPos;

void main() {
  // Soft triangular shard — discard hard edges via barycentric-ish UV from gl_PointCoord alternative:
  // For mesh triangles we use face proximity via length from centroid projected in clip — approximate with depth fade.
  float depthFade = clamp(1.0 - vDepth / 55.0, 0.08, 1.0);

  vec3 silver = vec3(0.894, 0.894, 0.906); // #E4E4E7
  vec3 muted = vec3(0.443, 0.443, 0.478);  // #71717A
  vec3 cyan = vec3(0.220, 0.741, 0.973);   // #38BDF8
  vec3 indigo = vec3(0.506, 0.549, 0.973); // #818CF8

  vec3 baseCol = mix(muted, silver, 0.55);
  float glow = clamp((vStretch - 1.0) * 0.35, 0.0, 1.0);

  if (vLayer < 0.5) {
    baseCol = mix(muted, silver, 0.55 + glow * 0.35);
    baseCol = mix(baseCol, cyan, 0.2 + glow * 0.45 * uCommitIntensity);
  } else if (vLayer < 1.5) {
    baseCol = mix(muted, silver, 0.4 + glow * 0.35);
  } else {
    float pulse = 0.55 + 0.45 * sin(uTime * 8.0 + vWorldPos.x * 0.4);
    baseCol = mix(cyan, indigo, clamp(uCommitIntensity * 0.85 + glow * 0.3, 0.0, 1.0));
    baseCol *= 0.85 + 0.55 * pulse;
  }

  float alpha = mix(0.32, 0.95, depthFade);
  alpha *= mix(0.7, 1.0, glow);
  if (vPacket > 0.5) {
    alpha = mix(0.7, 1.0, depthFade);
  }

  // Velocity-stretch glow rim
  float rim = smoothstep(0.0, 1.0, glow) * 0.35;
  baseCol += cyan * rim * (0.4 + 0.6 * uCommitIntensity);

  gl_FragColor = vec4(baseCol, alpha);
}
