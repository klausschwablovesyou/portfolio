import type { SiteContentLoader } from './site-content-loader';

/** Everything the templates show, in one language. */
export type SiteContent = Awaited<ReturnType<SiteContentLoader['load']>>;

/** The career timeline (src/content/shared/timeline.md), also handed to the 3D stack graph. */
export type Timeline = SiteContent['timeline'];
