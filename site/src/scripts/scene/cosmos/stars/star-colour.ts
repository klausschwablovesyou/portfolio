import { Color, SRGBColorSpace } from 'three';

/**
 * The colour of a star of this temperature, in kelvin: orange at 3,000, white around 6,500, blue
 * from there on. A fit to the light of a glowing body (Tanner Helland's), good from 1,000 to 40,000.
 */
export function starColour(kelvin: number): Color {
  const t = kelvin / 100;
  const cool = t <= 66;
  const red = cool ? 255 : 329.7 * Math.pow(t - 60, -0.1332);
  const green = cool ? 99.47 * Math.log(t) - 161.12 : 288.12 * Math.pow(t - 60, -0.0755);
  const blue = cool ? 138.52 * Math.log(Math.max(t - 10, 1)) - 305.04 : 255;
  const channel = (value: number) => Math.min(255, Math.max(0, value)) / 255;
  return new Color().setRGB(channel(red), channel(green), channel(blue), SRGBColorSpace);
}
