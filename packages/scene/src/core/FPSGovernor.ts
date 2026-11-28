export interface GovernorState {
  instanceCount: number;
  maxCount: number;
  averageFrameMs: number;
  throttled: boolean;
}

/**
 * Ring-buffer frame timer that scales instanceCount with hysteresis.
 * Never throttles in capture mode.
 */
export class FPSGovernor {
  private readonly buffer: Float32Array;
  private index = 0;
  private filled = 0;
  private coolDown = 0;
  private currentCount: number;
  private readonly maxCount: number;
  private readonly floor: number;
  private readonly step: number;

  constructor(maxCount: number, initialCount: number, floor = 300_000, step = 100_000) {
    this.buffer = new Float32Array(60);
    this.maxCount = maxCount;
    this.floor = floor;
    this.step = step;
    this.currentCount = Math.min(maxCount, Math.max(floor, initialCount));
  }

  get instanceCount(): number {
    return this.currentCount;
  }

  get averageFrameMs(): number {
    if (this.filled === 0) return 16.67;
    let sum = 0;
    for (let i = 0; i < this.filled; i++) sum += this.buffer[i]!;
    return sum / this.filled;
  }

  sample(frameMs: number, captureMode: boolean): GovernorState {
    this.buffer[this.index] = frameMs;
    this.index = (this.index + 1) % this.buffer.length;
    this.filled = Math.min(this.filled + 1, this.buffer.length);

    if (!captureMode) {
      if (this.coolDown > 0) this.coolDown -= 1;
      const avg = this.averageFrameMs;
      if (this.coolDown === 0 && this.filled >= 45) {
        if (avg > 18.5 && this.currentCount > this.floor) {
          this.currentCount = Math.max(this.floor, this.currentCount - this.step);
          this.coolDown = 90;
        } else if (avg < 14.5 && this.currentCount < this.maxCount) {
          this.currentCount = Math.min(this.maxCount, this.currentCount + this.step);
          this.coolDown = 120;
        }
      }
    }

    return {
      instanceCount: this.currentCount,
      maxCount: this.maxCount,
      averageFrameMs: this.averageFrameMs,
      throttled: this.currentCount < this.maxCount,
    };
  }
}

export function pickInitialInstanceCount(
  requested: number | null,
  maxCount: number,
  mobileFloor: number,
): number {
  if (requested != null && Number.isFinite(requested) && requested > 0) {
    return Math.min(maxCount, Math.max(50_000, Math.floor(requested)));
  }

  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = navigator.hardwareConcurrency || 8;
  const mem = nav.deviceMemory ?? 8;
  const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);

  if (isMobile || cores <= 4 || mem <= 4) {
    return Math.min(maxCount, mobileFloor);
  }
  return maxCount;
}
