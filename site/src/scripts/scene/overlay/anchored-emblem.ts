import type { Group, PerspectiveCamera } from 'three';
import type { Anchor } from '../anchor/anchor';
import type { Emblem } from '../emblem';
import type { FrameState } from '../frame-state';
import type { Viewport } from '../viewport';

/** The contact emblem on its anchor: as large as the element it follows allows. */
export class AnchoredEmblem {
  /** the radius of the emblem against the shorter side of its anchor */
  private static readonly FILL = 0.4;

  /** anchor: null when the page has no place for the emblem; it is then never shown */
  public constructor(
    private readonly emblem: Emblem,
    private readonly anchor: Anchor | null,
  ) {
    emblem.group.visible = !!anchor;
  }

  public get object(): Group {
    return this.emblem.group;
  }

  public measure(): void {
    this.anchor?.measure();
  }

  public update(frame: FrameState, camera: PerspectiveCamera, viewport: Viewport): void {
    const { emblem, anchor } = this;
    if (!anchor) return;
    const w = anchor.toWorld(frame.scrollY, camera, viewport);
    emblem.group.visible = w.near;
    if (!w.near) return;
    emblem.group.scale.setScalar(Math.min(w.width, w.height) * AnchoredEmblem.FILL);
    emblem.group.position.set(w.x, w.y, 0);
    emblem.update(frame);
  }
}
