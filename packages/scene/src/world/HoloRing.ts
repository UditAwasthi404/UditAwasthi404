import { AdditiveBlending, CanvasTexture, CylinderGeometry, FrontSide, Mesh, MeshBasicMaterial, RepeatWrapping, Color } from "three";

/** Rotating holographic text band. Text repeats 3x so a 120° turn per loop is seamless. */
export class HoloRing {
  readonly mesh: Mesh;
  static readonly REPEATS = 3;

  constructor(text: string, radius: number, height: number) {
    const c = document.createElement("canvas");
    c.width = 4096;
    c.height = 128;
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, c.width, c.height);
    g.font = "700 76px 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace";
    g.textBaseline = "middle";
    const measure = g.measureText(text).width;
    const scale = Math.min(1, (c.width - 40) / measure);
    g.save();
    g.translate(20, c.height / 2);
    g.scale(scale, 1);
    g.fillStyle = "#ffffff";
    g.shadowColor = "#7dd3fc";
    g.shadowBlur = 18;
    g.fillText(text, 0, 0);
    g.restore();
    g.fillStyle = "rgba(255,255,255,0.8)";
    g.fillRect(0, 4, c.width, 3);
    g.fillRect(0, c.height - 7, c.width, 3);
    const tex = new CanvasTexture(c);
    tex.wrapS = RepeatWrapping;
    tex.repeat.set(HoloRing.REPEATS, 1);
    tex.anisotropy = 8;
    const mat = new MeshBasicMaterial({
      map: tex,
      color: new Color("#9be7ff").multiplyScalar(0.8),
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      side: FrontSide,
    });
    this.mesh = new Mesh(new CylinderGeometry(radius, radius, height, 160, 1, true), mat);
  }

  update(t: number, loopSeconds: number): void {
    this.mesh.rotation.y = -((Math.PI * 2) / HoloRing.REPEATS) * (t / loopSeconds);
  }
}
