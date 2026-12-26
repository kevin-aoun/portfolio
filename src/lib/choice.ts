// The booking note may use an edited estimate, never the illustrative starting numbers.
import { useSyncExternalStore } from 'react';
import type { OfferId } from '../content';

export type Choice = {
  offer: OfferId | null;
  estimate: { first: number; second: number } | null;
  stage: number;
  offerPlaying: boolean;
};
// `stage`: how far the scroll is through the process, 0 to 1, set by story.ts.
// `offerPlaying`: the carousel is on stage and the visitor allows automatic motion.
let state: Choice = { offer: null, estimate: null, stage: 0, offerPlaying: false };
const initial = state;
const heard = new Set<() => void>();

export const getChoice = () => state;
export function choose(next: Partial<Choice>) {
  // Never carry a dollar amount into a people field, or vice versa.
  const changedPath = next.offer !== undefined && (next.offer ?? 'build') !== (state.offer ?? 'build');
  state = { ...state, estimate: changedPath ? null : state.estimate, ...next };
  heard.forEach((f) => f());
}
export const onChoice = (f: () => void) => { heard.add(f); return () => { heard.delete(f); }; };
export const useChoice = () => useSyncExternalStore(onChoice, getChoice, () => initial);
