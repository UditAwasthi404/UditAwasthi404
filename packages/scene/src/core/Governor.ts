/** Adaptive quality: steps DPR and particle count down/up with hysteresis. */
export class Governor {
  private frames = 0;
  private acc = 0;
  private cooldown = 0;
  private ceiling = 0; // best level index allowed after a level proved too heavy
  fps = 60;
  level: number;

  constructor(
    private readonly levels: { dpr: number; particles: number; bloom: boolean }[],
    start: number,
    private readonly apply: (l: { dpr: number; particles: number; bloom: boolean }) => void,
  ) {
    this.level = start;
    apply(levels[start]!);
  }

  tick(dt: number): void {
    this.frames++;
    this.acc += dt;
    if (this.acc < 1.2) return;
    this.fps = this.frames / this.acc;
    this.frames = 0;
    this.acc = 0;
    if (this.cooldown > 0) {
      this.cooldown--;
      return;
    }
    if (this.fps < 42 && this.level < this.levels.length - 1) {
      this.ceiling = this.level + 1;
      this.level++;
      this.apply(this.levels[this.level]!);
      this.cooldown = 2;
    } else if (this.fps > 58 && this.level > this.ceiling) {
      this.level--;
      this.apply(this.levels[this.level]!);
      this.cooldown = 4;
    }
  }

  current() {
    return this.levels[this.level]!;
  }
}
