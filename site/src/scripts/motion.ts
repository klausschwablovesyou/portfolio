/**
 * Motion of the page itself (the 3D scene has a loop of its own):
 *
 *  - Reveals: content comes in once, when it first enters the viewport, and then stays.
 *  - Parallax: elements with `data-speed` drift against the page as it scrolls.
 *  - Tracks: a line with `data-track` fills as the page scrolls past it, and the marks along
 *    it light up as the fill reaches them. (The reading progress in the nav is not one of
 *    them: see nav.ts.)
 */
import { Drifter } from './motion/drifter';
import { Reveals } from './motion/reveals';
import type { ScrollDriven } from './motion/scroll-driven';
import { ScrollMotion } from './motion/scroll-motion';
import { Track } from './motion/track';

declare global {
  interface Window {
    /** set once this script runs; Base.astro shows everything when it never does */
    __motion?: boolean;
  }
}

window.__motion = true;

const present = <T>(item: T | null): item is T => item !== null;
const all = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector));

new Reveals(all(Reveals.SELECTOR)).start();

const drifters: ScrollDriven[] = all(Drifter.SELECTOR).map(Drifter.from).filter(present);
const tracks: ScrollDriven[] = all(Track.SELECTOR).map(Track.from).filter(present);
new ScrollMotion([...drifters, ...tracks]).start();
