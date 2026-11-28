precision highp float;

varying float vHeight;
varying float vIntensity;
varying vec2 vGridUV;
varying vec3 vNormal;
varying vec3 vViewDir;
varying vec3 vWorldPos;
varying float vPulse;

uniform float uCommitIntensity;

float proceduralEdge(vec3 pos, float height) {
  // Chamfered pillar: highlight near horizontal edges and vertical corners
  float yNorm = clamp(pos.y / max(height, 0.001), 0.0, 1.0);
  float topEdge = smoothstep(0.92, 1.0, yNorm) + smoothstep(0.08, 0.0, yNorm);
  // Approximate corner wires via abs of local XZ from axis — world space grid
  float wx = abs(fract(vGridUV.x * 52.0) - 0.5);
  float wz = abs(fract(vGridUV.y * 7.0) - 0.5);
  float corner = 1.0 - smoothstep(0.0, 0.08, min(wx, wz) * 2.0);
  return clamp(topEdge * 0.65 + corner * 0.9, 0.0, 1.0);
}

void main() {
  vec3 obsidian = vec3(0.02, 0.02, 0.028);
  vec3 silver = vec3(0.894, 0.894, 0.906);
  vec3 cyan = vec3(0.220, 0.741, 0.973);
  vec3 indigo = vec3(0.506, 0.549, 0.973);

  float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewDir)), 0.0), 3.0);
  float edge = proceduralEdge(vWorldPos, vHeight);

  vec3 col = obsidian;
  col += silver * fresnel * 0.55;
  col += mix(cyan, indigo, vIntensity) * edge * (0.35 + 0.65 * uCommitIntensity);
  col += mix(cyan, silver, 0.4) * vPulse * 0.45;

  // Smoked glass interior darkening with height
  col *= 0.75 + 0.25 * clamp(vIntensity, 0.0, 1.0);

  float alpha = 0.88 + fresnel * 0.1;
  gl_FragColor = vec4(col, alpha);
}
