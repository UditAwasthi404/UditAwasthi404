import {
  EffectComposer,
  RenderPass,
  UnrealBloomPass,
  ShaderPass,
} from "three/examples/jsm/Addons.js";
import { Vector2, WebGLRenderer, Scene, Camera, IUniform } from "three";

const GrainVignetteShader: {
  uniforms: Record<string, IUniform>;
  vertexShader: string;
  fragmentShader: string;
} = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGrain: { value: 0.035 },
    uVignette: { value: 0.45 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGrain;
    uniform float uVignette;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }

    void main() {
      vec4 color = texture2D(tDiffuse, vUv);
      float n = hash(vUv * vec2(1920.0, 1080.0) + uTime * 60.0) - 0.5;
      color.rgb += n * uGrain;

      vec2 centered = vUv * 2.0 - 1.0;
      float vig = 1.0 - dot(centered, centered) * uVignette;
      color.rgb *= clamp(vig, 0.0, 1.0);

      gl_FragColor = color;
    }
  `,
};

export class PostProcessing {
  readonly composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private grainPass: ShaderPass;
  private bloomEnabled = true;

  constructor(renderer: WebGLRenderer, scene: Scene, camera: Camera) {
    this.composer = new EffectComposer(renderer);
    this.composer.addPass(new RenderPass(scene, camera));

    const size = renderer.getSize(new Vector2());
    this.bloom = new UnrealBloomPass(size.clone(), 0.35, 0.6, 0.85);
    this.composer.addPass(this.bloom);

    this.grainPass = new ShaderPass(GrainVignetteShader);
    this.composer.addPass(this.grainPass);
  }

  setSize(width: number, height: number): void {
    this.composer.setSize(width, height);
    this.bloom.setSize(width, height);
  }

  setBloomEnabled(enabled: boolean): void {
    if (this.bloomEnabled === enabled) return;
    this.bloomEnabled = enabled;
    this.bloom.enabled = enabled;
    this.bloom.strength = enabled ? 0.35 : 0;
  }

  setTime(t: number): void {
    (this.grainPass.uniforms as { uTime: { value: number } }).uTime.value = t;
  }

  render(): void {
    this.composer.render();
  }

  dispose(): void {
    this.composer.dispose();
  }
}
