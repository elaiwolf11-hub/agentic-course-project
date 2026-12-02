const UPDATE_INTERVAL_MS = 500;

/** On-screen frame-rate readout, refreshed about every half second. */
export class FpsCounter {
  private frames = 0;
  private windowStart = performance.now();

  constructor(private readonly element: HTMLElement) {}

  tick(now: number): void {
    this.frames++;
    const elapsed = now - this.windowStart;
    if (elapsed < UPDATE_INTERVAL_MS) return;
    this.element.textContent = `${Math.round((this.frames * 1000) / elapsed)} FPS`;
    this.frames = 0;
    this.windowStart = now;
  }
}
