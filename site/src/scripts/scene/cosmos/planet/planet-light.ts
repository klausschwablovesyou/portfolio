import { Quaternion, Vector3, type Object3D } from 'three';
import { SCENE_LIGHT } from '../../scene-light';

/**
 * The sun as the planet needs it: from the front right (see SCENE_LIGHT.nearSun), so the rings
 * pass in front of the globe in full light, their shadow lies on the globe, and the globe's shadow
 * falls on the far arc behind it.
 */
export class PlanetLight {
  /** uLight: towards the light, in view space; uLightFrame: the same, in the frame the rings lie in */
  public readonly uniforms = {
    uLight: { value: SCENE_LIGHT.nearSun },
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
    this.uniforms.uLightFrame.value.copy(SCENE_LIGHT.nearSun).applyQuaternion(this.toFrame);
  }
}
