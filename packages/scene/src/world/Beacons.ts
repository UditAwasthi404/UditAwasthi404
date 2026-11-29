import {
  AdditiveBlending,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  EdgesGeometry,
  Group,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  OctahedronGeometry,
  QuadraticBezierCurve3,
  ShaderMaterial,
  Sprite,
  SpriteMaterial,
  TubeGeometry,
  Vector3,
  Float32BufferAttribute,
} from "three";

export interface BeaconSpec {
  name: string;
  repo: string;
  url: string;
  blurb: string;
  color: string;
  language?: string | null;
}

export interface Beacon {
  spec: BeaconSpec;
  group: Group;
  core: Mesh;
  shell: LineSegments;
  halo: Sprite;
  anchor: Vector3;
  basePos: Vector3;
  phase: number;
}

const beamVert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const beamFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uLoop;
  varying vec2 vUv;
  void main() {
    float w = 6.2831853 / uLoop;
    float fade = pow(1.0 - vUv.y, 1.6);
    float pulse = 0.6 + 0.4 * sin(w * 2.0 * uTime - vUv.y * 12.0);
    float edge = pow(abs(sin(vUv.x * 3.14159)), 2.0);
    gl_FragColor = vec4(uColor * fade * pulse * edge * 0.35, 1.0);
  }
`;

const streamVert = beamVert;
const streamFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uLoop;
  uniform float uOffset;
  varying vec2 vUv;
  void main() {
    float f = fract(vUv.x * 4.0 - uTime / uLoop * 2.0 + uOffset);
    float dash = smoothstep(0.0, 0.08, f) * (1.0 - smoothstep(0.2, 0.55, f));
    float ends = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.85, vUv.x);
    vec3 col = uColor * (0.08 + dash * 1.4) * ends;
    gl_FragColor = vec4(col, 1.0);
  }
`;

function glowTexture(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.2, "rgba(255,255,255,0.55)");
  grd.addColorStop(0.5, "rgba(255,255,255,0.12)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

export class Beacons {
  readonly group = new Group();
  readonly beacons: Beacon[] = [];
  readonly shaderMats: ShaderMaterial[] = [];
  readonly pickables: Mesh[] = [];

  constructor(specs: BeaconSpec[], loopSeconds: number, radius: number) {
    const glow = glowTexture();
    const n = specs.length;
    // orbit ring
    const ringPts: number[] = [];
    for (let i = 0; i < 256; i++) {
      const a = (i / 256) * Math.PI * 2;
      ringPts.push(Math.cos(a) * radius, 0, Math.sin(a) * radius * 0.62);
    }
    const ringGeo = new BufferGeometry();
    ringGeo.setAttribute("position", new Float32BufferAttribute(ringPts, 3));
    const ring = new LineLoop(
      ringGeo,
      new LineBasicMaterial({ color: new Color("#6d5dfc"), transparent: true, opacity: 0.55, blending: AdditiveBlending }),
    );
    ring.position.y = 0.05;
    this.group.add(ring);

    specs.forEach((spec, i) => {
      const color = new Color(spec.color);
      const a = (i / n) * Math.PI * 2 + Math.PI / n;
      const basePos = new Vector3(Math.cos(a) * radius, 7 + (i % 2) * 3, Math.sin(a) * radius * 0.62);
      const g = new Group();
      g.position.copy(basePos);

      const core = new Mesh(
        new OctahedronGeometry(1.25, 0),
        new MeshBasicMaterial({ color: color.clone().multiplyScalar(1.5) }),
      );
      core.userData.beaconIndex = i;
      g.add(core);
      this.pickables.push(core);

      const shell = new LineSegments(
        new EdgesGeometry(new IcosahedronGeometry(2.6, 1)),
        new LineBasicMaterial({ color: color.clone().multiplyScalar(1.4), transparent: true, opacity: 0.85, blending: AdditiveBlending }),
      );
      g.add(shell);

      const halo = new Sprite(
        new SpriteMaterial({ map: glow, color: color.clone().multiplyScalar(0.55), blending: AdditiveBlending, depthWrite: false, transparent: true }),
      );
      halo.scale.setScalar(7);
      g.add(halo);

      // light beam down to the floor
      const beamMat = new ShaderMaterial({
        vertexShader: beamVert,
        fragmentShader: beamFrag,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
        uniforms: { uColor: { value: color.clone() }, uTime: { value: 0 }, uLoop: { value: loopSeconds } },
      });
      const beamH = basePos.y + 40;
      const beam = new Mesh(new CylinderGeometry(0.12, 0.45, beamH, 24, 1, true), beamMat);
      beam.position.set(basePos.x, beamH / 2 - 0.2, basePos.z);
      this.group.add(beam);
      this.shaderMats.push(beamMat);

      // data stream from the skyline core to the beacon
      const start = new Vector3(basePos.x * 0.18, 4, basePos.z * 0.1);
      const ctrl = new Vector3(basePos.x * 0.6, basePos.y + 16, basePos.z * 0.6);
      const curve = new QuadraticBezierCurve3(start, ctrl, basePos.clone());
      const streamMat = new ShaderMaterial({
        vertexShader: streamVert,
        fragmentShader: streamFrag,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: {
          uColor: { value: color.clone() },
          uTime: { value: 0 },
          uLoop: { value: loopSeconds },
          uOffset: { value: i / n },
        },
      });
      const tube = new Mesh(new TubeGeometry(curve, 96, 0.09, 6, false), streamMat);
      this.group.add(tube);
      this.shaderMats.push(streamMat);

      this.group.add(g);
      this.beacons.push({ spec, group: g, core, shell, halo, anchor: new Vector3(), basePos, phase: i / n });
    });
  }

  update(t: number, loopSeconds: number, hovered: number | null): void {
    const w = (Math.PI * 2) / loopSeconds;
    for (const m of this.shaderMats) m.uniforms.uTime!.value = t;
    this.beacons.forEach((b, i) => {
      const bob = Math.sin(w * t + b.phase * Math.PI * 2) * 0.8;
      b.group.position.set(b.basePos.x, b.basePos.y + bob, b.basePos.z);
      b.core.rotation.y = w * t * (i % 2 ? 1 : -1);
      b.core.rotation.x = 0.4;
      b.shell.rotation.y = -w * t * (i % 2 ? -1 : 1);
      b.shell.rotation.z = 0.35;
      const target = hovered === i ? 1.6 : 1;
      const s = b.core.scale.x + (target - b.core.scale.x) * 0.15;
      b.core.scale.setScalar(s);
      b.halo.scale.setScalar(7 * (0.9 + 0.15 * Math.sin(w * 2 * t + i)) * s);
      b.anchor.copy(b.group.position).add(new Vector3(0, 3.6, 0));
    });
  }
}
