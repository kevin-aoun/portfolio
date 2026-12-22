// The page is static HTML with a few live parts ("islands"): each is rendered on its own at build time and picked up
// by React in the browser, so the words are there without JavaScript and the 3D story can move the rest freely.
import type { ComponentType } from 'react';
import type { Lang } from '../content';
import { Offers } from './Offers';
import { TimeCalc } from './TimeCalc';
import { Process } from './Process';
import { Faq } from './Faq';
import { Booking } from './Booking';

export const islands = { offers: Offers, time: TimeCalc, process: Process, faq: Faq, booking: Booking } satisfies Record<string, ComponentType<{ lang: Lang }>>;
export type IslandName = keyof typeof islands;
