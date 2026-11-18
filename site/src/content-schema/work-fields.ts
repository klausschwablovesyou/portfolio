import { kicker, text } from './common-fields';

/** work.md; body: the intro */
export const workFields = {
  ...kicker,
  /** screen-reader hint after a card's link: the site opens in a new tab */
  newTab: text,
};
