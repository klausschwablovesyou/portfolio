import type { PerspectiveCamera } from 'three';
import type { Viewport } from '../viewport';
import type { Box } from './box';
import type { WorldRect } from './world-rect';

/**
 * An HTML element that something in the scene follows. The 3D objects follow the responsive
 * HTML layout this way, so the scene needs no breakpoints of its own, and nothing is read from
 * the DOM per frame.
 */
export class Anchor {
  /** where the element is in the document, as last measured */
  public readonly box: Box = { left: 0, top: 0, width: 0, height: 0 };
  private readonly rect: WorldRect = {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    near: false,
    left: 0,
    top: 0,
    pxWidth: 0,
    pxHeight: 0,
  };

  public constructor(private readonly el: Element) {}

  /** The anchor of the first element that matches, or null when the page has none. */
  public static find(selector: string): Anchor | null {
    const el = document.querySelector(selector);
    return el ? new Anchor(el) : null;
  }

  /**
   * Reads the element's rectangle. This asks the browser for layout, so it is called when the
   * layout may have changed (resize, fonts, document height), never in the render loop.
   */
  public measure(): void {
    const r = this.el.getBoundingClientRect();
    this.box.left = r.left + window.scrollX;
    this.box.top = r.top + window.scrollY;
    this.box.width = r.width;
    this.box.height = r.height;
  }

  /**
   * The measured box as a world-space rectangle for a camera that looks straight down -z, at
   * the given scroll position. The same object every time.
   */
  public toWorld(scrollY: number, camera: PerspectiveCamera, viewport: Viewport): WorldRect {
    const { box, rect } = this;
    const top = box.top - scrollY;
    const worldHeight = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const perPx = worldHeight / viewport.height;
    rect.x = camera.position.x + (box.left + box.width / 2 - viewport.width / 2) * perPx;
    rect.y = camera.position.y - (top + box.height / 2 - viewport.height / 2) * perPx;
    rect.width = box.width * perPx;
    rect.height = box.height * perPx;
    rect.near = top + box.height > -viewport.height && top < viewport.height * 2;
    rect.left = box.left;
    rect.top = top;
    rect.pxWidth = box.width;
    rect.pxHeight = box.height;
    return rect;
  }
}
