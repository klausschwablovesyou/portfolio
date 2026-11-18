/** An element's screen rectangle, expressed in world units on the plane z = 0. */
export type WorldRect = {
  x: number;
  y: number;
  width: number;
  height: number;
  /** element is within one viewport of the screen */
  near: boolean;
  /** the same rectangle on screen, in CSS pixels */
  left: number;
  top: number;
  pxWidth: number;
  pxHeight: number;
};
