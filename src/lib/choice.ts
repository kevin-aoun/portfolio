// What the visitor has told the page so far: which offer is theirs, and how much time the hated task takes. The
// calendar carries it into the booking's note, so nobody types it twice. Kept in memory only.
import { useSyncExternalStore } from 'react';
import type { OfferId } from '../content';

export type Choice = { offer: OfferId | null; people: number; hours: number; counted: boolean; stage: number; card: number };
// `counted`: they touched the calculator, so its numbers are theirs and not the page's example.
// `stage`: how far the scroll is through the process, 0 to 1, set by story.ts.
// `card`: the offer's card the scroll has reached, 0 to 2, for the carousel on phones; set by story.ts too.
let state: Choice = { offer: null, people: 3, hours: 5, counted: false, stage: 0, card: 0 };
const initial = state;
const heard = new Set<() => void>();

export const getChoice = () => state;
export function choose(next: Partial<Choice>) {
  state = { ...state, ...next };
  heard.forEach((f) => f());
}
export const onChoice = (f: () => void) => { heard.add(f); return () => { heard.delete(f); }; };
export const useChoice = () => useSyncExternalStore(onChoice, getChoice, () => initial);
