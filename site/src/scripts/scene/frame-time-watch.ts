/** Watches how long frames take, and says when they have been slow for long enough to act on. */
export class FrameTimeWatch {
  /** a frame that took longer counts as slow */
  private static readonly SLOW_MS = 24;
  /** frames in a window; a window is slow when most of its frames are */
  private static readonly WINDOW = 40;
  private static readonly SLOW_SHARE = 0.6;
  /** the first frames after a start or a pause say nothing about the steady state */
  private static readonly SETTLE_FRAMES = 12;

  private settling = 0;
  private watched = 0;
  private slow = 0;

  /** Counts a frame that took `ms`. True when the window that ends with it was slow. */
  public observe(ms: number): boolean {
    const { SLOW_MS, WINDOW, SLOW_SHARE, SETTLE_FRAMES } = FrameTimeWatch;
    if (this.settling < SETTLE_FRAMES) {
      this.settling++;
      return false;
    }
    this.watched++;
    if (ms > SLOW_MS) this.slow++;
    if (this.watched < WINDOW) return false;
    const tooSlow = this.slow > WINDOW * SLOW_SHARE;
    if (tooSlow) this.settling = 0;
    this.watched = 0;
    this.slow = 0;
    return tooSlow;
  }

  /** After a start or a pause: the next frames are not counted. */
  public settle(): void {
    this.settling = 0;
  }
}
