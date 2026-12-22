// The live parts in the browser, each its own download: the story's at once, those further down
// once the page is up, or as the visitor nears them if that is sooner.
import type { ComponentType } from 'react';
import type { Lang } from '../content';
import type { IslandName } from './index';

export const load: Record<IslandName, () => Promise<ComponentType<{ lang: Lang }>>> = {
  offers: () => import('./Offers').then((m) => m.Offers),
  time: () => import('./TimeCalc').then((m) => m.TimeCalc),
  process: () => import('./Process').then((m) => m.Process),
  faq: () => import('./Faq').then((m) => m.Faq),
  booking: () => import('./Booking').then((m) => m.Booking),
};
