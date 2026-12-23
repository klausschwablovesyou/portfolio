import { Quaternion, Vector3, type Object3D } from 'three';
import { SCENE_LIGHT } from '../../scene-light';

/**
 * The planet is the one body that is not lit by the sun of the scene. Seen from behind, a ringed
 * planet hides the near arc of its rings in its own shadow, and reads as a ball in front of a
 * hoop. So its light comes from the same side (the right) but from the front: the rings pass
 * in front of the globe in full light, their shadow lies on the globe, and the globe's shadow
 * falls on the far arc behind it. It comes from far enough to the side that a good part of the
 * globe stays dark and the terminator shows. View space: x right, y up, z towards the viewer.
 */
export class PlanetLight {
  private static readonly DIRECTION = new Vector3(0.75, 0.32, 0.58).normalize();

  /** uLight: towards the light, in view space; uLightFrame: the same, in the frame the rings lie in */
  public readonly uniforms = {
    uLight: { value: PlanetLight.DIRECTION },
    uLightFrame: { value: new Vector3() },
    uSun: { value: SCENE_LIGHT.sunColor.clone().multiplyScalar(0.7) },
    uFill: { value: SCENE_LIGHT.fillColor },
  };

  private readonly toFrame = new Quaternion();

  /**
   * Brings the light into the frame of the rings. The frame is only rotated against the view,
   * and the camera barely turns, so view space stands in for world space here.
   */
  public turnInto(frame: Object3D): void {
    this.toFrame.copy(frame.quaternion).invert();
    this.uniforms.uLightFrame.value.copy(PlanetLight.DIRECTION).applyQuaternion(this.toFrame);
  }
}
