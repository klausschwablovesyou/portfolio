/**
 * Navigation: the tone of the bar, the active section, the reading progress, and the language
 * switch. Everything is driven by observers: no handler reads layout while the page scrolls.
 */
import { ActiveSection } from './nav/active-section';
import { LanguageSwitch } from './nav/language-switch';
import { NavLinks } from './nav/nav-links';
import { NavTone } from './nav/nav-tone';
import { ReadingProgress } from './nav/reading-progress';

const hasObservers = 'IntersectionObserver' in window;
const anchors = (selector: string) => Array.from(document.querySelectorAll<HTMLAnchorElement>(selector));

const nav = document.querySelector<HTMLElement>('[data-nav]');
if (nav && hasObservers) new NavTone(nav).start();

const progressBar = document.querySelector<HTMLElement>('[data-progress]');
if (progressBar && !ReadingProgress.drivenByCss()) new ReadingProgress(progressBar).start();

const navLinks = new NavLinks(anchors(NavLinks.SELECTOR));
const languageSwitch = new LanguageSwitch(anchors(LanguageSwitch.SELECTOR));
languageSwitch.start();

// only the sections in the nav get highlighted; the language switch keeps any of them
const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));
if (hasObservers) {
  new ActiveSection(sections, (id) => {
    navLinks.highlight(id);
    languageSwitch.keepSection(id);
  }).start();
}
