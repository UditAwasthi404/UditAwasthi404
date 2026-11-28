/**
 * Mulberry32 seeded PRNG — deterministic across Node and browser.
 */
export class SeededRNG {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  next(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  int(min: number, maxExclusive: number): number {
    return Math.floor(this.range(min, maxExclusive));
  }

  /** Uniform point on a sphere of radius r. */
  onSphere(radius: number): [number, number, number] {
    const u = this.next();
    const v = this.next();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const s = Math.sin(phi);
    return [radius * s * Math.cos(theta), radius * Math.cos(phi), radius * s * Math.sin(theta)];
  }

  /** Uniform point in a disk of radius r on the XZ plane, with slight Y. */
  inDisk(radius: number, ySpread = 0.2): [number, number, number] {
    const a = this.next() * Math.PI * 2;
    const r = Math.sqrt(this.next()) * radius;
    return [r * Math.cos(a), (this.next() - 0.5) * ySpread, r * Math.sin(a)];
  }
}

export function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
