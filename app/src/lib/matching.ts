import type { AppState, Me, Profile, SwipeDir } from './types'

/**
 * Pool matching.
 *
 * Every account carries a hidden score (0-100). The deck only ever contains
 * people whose score sits inside a band around yours, so everyone is shown to
 * people who are realistically likely to like them back.
 *
 * The score has two inputs:
 *   1. a photo-based prior from the face model at sign-up (cold start), and
 *   2. behaviour: how people inside your pool actually swipe on you (Elo-style).
 * Input 2 takes over as data arrives, which is what makes the score accurate.
 */

export const BAND = 15
export const FREE_LIKES_PER_DAY = 30
export const FREE_SUPERS_PER_DAY = 1

const wants = (me: Me, p: Profile) =>
  me.seeking === 'everyone' ||
  (me.seeking === 'women' && p.gender === 'woman') ||
  (me.seeking === 'men' && p.gender === 'man')

export function inPool(me: Me, p: Profile, band = BAND) {
  return wants(me, p) && Math.abs(p.s - me.s) <= band
}

/** Candidates for the deck: in pool, in filters, not yet swiped, closest scores first. */
export function buildDeck(state: AppState, all: Profile[]): Profile[] {
  const me = state.me
  if (!me) return []
  return all
    .filter(
      (p) =>
        inPool(me, p) &&
        !state.swipes[p.id] &&
        p.km <= state.maxKm &&
        p.age >= state.ageRange[0] &&
        p.age <= state.ageRange[1],
    )
    .sort((a, b) => rank(me, a) - rank(me, b))
}

// People who already like you are surfaced a little earlier, like every swipe app does.
const rank = (me: Me, p: Profile) => Math.abs(p.s - me.s) - (p.likesYou ? 6 : 0) + p.km / 10

/**
 * Elo-style update applied to the person being swiped on.
 * A like from someone with a higher score moves you up more than a like from
 * someone lower; a pass from someone lower moves you down more.
 * Production runs this server-side; the client never sees either score.
 */
export function updateScore(target: number, swiper: number, dir: SwipeDir, k = 1.6): number {
  const expected = 1 / (1 + 10 ** ((swiper - target) / 25))
  const outcome = dir === 'pass' ? 0 : 1
  return clamp(target + k * (outcome - expected), 0, 100)
}

export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
