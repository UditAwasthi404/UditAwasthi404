import { AdditiveBlending, DoubleSide, Mesh, PlaneGeometry, ShaderMaterial, Vector2 } from "three";

const vert = /* glsl */ `
  varying vec2 vXZ;
  void main() {
    vXZ = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const frag = /* glsl */ `
  uniform float uTime;
  uniform float uLoop;
  uniform vec2 uHalf;
  varying vec2 vXZ;
  float gridLine(vec2 p, float spacing, float width) {
    vec2 g = abs(fract(p / spacing - 0.5) - 0.5) * spacing;
    vec2 fw = fwidth(p) * 1.2;
    vec2 l = 1.0 - smoothstep(vec2(width), vec2(width) + fw, g);
    return max(l.x, l.y);
  }
  void main() {
    float w = 6.2831853 / uLoop;
    float r = length(vXZ);
    float fine = gridLine(vXZ, 1.0, 0.02);
    float coarse = gridLine(vXZ, 8.0, 0.05);
    float fade = exp(-r * 0.022);
    // expanding pulse rings, periodic in loop
    float ringPhase = fract(r / 36.0 - uTime * w / 6.2831853);
    float ring = smoothstep(0.0, 0.03, ringPhase) * (1.0 - smoothstep(0.03, 0.12, ringPhase));
    // hard border around the skyline footprint
    vec2 q = abs(vXZ) - uHalf;
    float border = 1.0 - smoothstep(0.0, 0.25, abs(max(q.x, q.y)));
    vec3 cyan = vec3(0.13, 0.83, 0.93);
    vec3 violet = vec3(0.55, 0.36, 0.96);
    vec3 col = cyan * fine * 0.18 + violet * coarse * 0.55 + cyan * ring * 0.9 + vec3(0.9, 0.95, 1.0) * border * 0.9;
    float a = (fine * 0.18 + coarse * 0.5 + ring * 0.8) * fade + border * 0.8;
    gl_FragColor = vec4(col * fade + vec3(0.9, 0.95, 1.0) * border * 0.6, a);
  }
`;

export class Platform {
  readonly mesh: Mesh;
  readonly material: ShaderMaterial;

  constructor(loopSeconds: number, halfW: number, halfD: number) {
    this.material = new ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uLoop: { value: loopSeconds },
        uHalf: { value: new Vector2(halfW, halfD) },
      },
    });
    this.mesh = new Mesh(new PlaneGeometry(260, 260, 1, 1), this.material);
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.position.y = 0.01;
  }

  update(t: number): void {
    this.material.uniforms.uTime!.value = t;
  }
}
