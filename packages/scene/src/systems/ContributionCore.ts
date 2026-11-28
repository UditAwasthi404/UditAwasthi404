import {
  BoxGeometry,
  Color,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedMesh,
  Object3D,
  ShaderMaterial,
} from "three";
import monolithVert from "../shaders/monolith.vert.glsl?raw";
import monolithFrag from "../shaders/monolith.frag.glsl?raw";
import type { ContributionCalendar } from "../types/telemetry";

const WEEKS = 52;
const DAYS = 7;
const COUNT = WEEKS * DAYS;

export class ContributionCore {
  readonly mesh: InstancedMesh;
  readonly material: ShaderMaterial;
  private readonly heights = new Float32Array(COUNT);
  private readonly intensities = new Float32Array(COUNT);

  constructor(calendar: ContributionCalendar) {
    const geo = new BoxGeometry(0.22, 1, 0.22, 1, 1, 1);
    // Slight chamfer feel via scaled top — visual handled in shader edges

    this.material = new ShaderMaterial({
      vertexShader: monolithVert,
      fragmentShader: monolithFrag,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uLoopProgress: { value: 0 },
        uCommitIntensity: { value: 0.55 },
        uReducedMotion: { value: 0 },
      },
    });

    this.mesh = new InstancedMesh(geo, this.material, COUNT);
    this.mesh.frustumCulled = false;
    this.mesh.name = "ContributionCore";

    const aHeight = new InstancedBufferAttribute(this.heights, 1);
    const aIntensity = new InstancedBufferAttribute(this.intensities, 1);
    const aGridUV = new InstancedBufferAttribute(new Float32Array(COUNT * 2), 2);
    aHeight.setUsage(DynamicDrawUsage);
    aIntensity.setUsage(DynamicDrawUsage);

    this.mesh.geometry.setAttribute("aHeight", aHeight);
    this.mesh.geometry.setAttribute("aIntensity", aIntensity);
    this.mesh.geometry.setAttribute("aGridUV", aGridUV);

    this.applyCalendar(calendar);
  }

  applyCalendar(calendar: ContributionCalendar): void {
    const weeks = calendar.weeks.slice(-WEEKS);
    const dummy = new Object3D();
    const spacingX = 0.32;
    const spacingZ = 0.32;
    const originX = -((WEEKS - 1) * spacingX) / 2;
    const originZ = -((DAYS - 1) * spacingZ) / 2;

    let maxCount = 1;
    for (const week of weeks) {
      for (const day of week.contributionDays) {
        maxCount = Math.max(maxCount, day.contributionCount);
      }
    }

    const gridUV = this.mesh.geometry.getAttribute("aGridUV") as InstancedBufferAttribute;
    let index = 0;
    for (let w = 0; w < WEEKS; w++) {
      const week = weeks[w];
      for (let d = 0; d < DAYS; d++) {
        const day = week?.contributionDays[d];
        const count = day?.contributionCount ?? 0;
        const base = 0.15;
        const height = base + Math.pow(count, 0.75) * 0.55;
        const intensity = count / maxCount;

        this.heights[index] = height;
        this.intensities[index] = intensity;

        dummy.position.set(originX + w * spacingX, 0, originZ + d * spacingZ);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        this.mesh.setMatrixAt(index, dummy.matrix);
        this.mesh.setColorAt(index, new Color(0x0c0c10));

        gridUV.setXY(index, w / (WEEKS - 1), d / (DAYS - 1));
        index++;
      }
    }

    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    (this.mesh.geometry.getAttribute("aHeight") as InstancedBufferAttribute).needsUpdate = true;
    (this.mesh.geometry.getAttribute("aIntensity") as InstancedBufferAttribute).needsUpdate = true;
    gridUV.needsUpdate = true;
  }

  setTime(time: number, loopProgress: number): void {
    this.material.uniforms.uTime!.value = time;
    this.material.uniforms.uLoopProgress!.value = loopProgress;
  }

  setCommitIntensity(v: number): void {
    this.material.uniforms.uCommitIntensity!.value = v;
  }

  setReducedMotion(enabled: boolean): void {
    this.material.uniforms.uReducedMotion!.value = enabled ? 1 : 0;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
