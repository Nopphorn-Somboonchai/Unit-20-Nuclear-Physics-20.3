/**
 * @file dating.js
 * @description Pure physics of radiocarbon dating (textbook p.178, manual pp.190–193):
 * A = A₀e^(−λt), λ = 0.693/T½, so t = ln(A₀/A)/λ. Zero DOM/Canvas/Storage dependencies.
 */

import { LN2 } from '../shared/constants.js';
import { requireNonNegative, requirePositive } from './units.js';

/** λ = 0.693/T½, per time unit of T½. */
export const lambdaFromHalfLife = (halfLife) => LN2 / requirePositive(halfLife, 'halfLife');

/** Share of C-14 that is left after `time`, using whole halvings exactly when time = nT½. */
export function remainingRatio(time, halfLife) {
  requireNonNegative(time, 'time');
  requirePositive(halfLife, 'halfLife');
  const halvings = time / halfLife;
  return Number.isInteger(halvings) ? 1 / 2 ** halvings : Math.exp(-lambdaFromHalfLife(halfLife) * time);
}

/**
 * Age from the share that is left. A share of exactly 1/2ⁿ gives n half-lives, as the manual solves
 * it; every other share uses the logarithm.
 * @param {number} ratio - N/N₀ (or A/A₀), 0 < ratio ≤ 1.
 * @param {number} halfLife
 * @returns {number} In the time unit of the half-life.
 */
export function ageFromRatio(ratio, halfLife) {
  requirePositive(ratio, 'ratio');
  if (ratio > 1) throw new RangeError(`ratio must not be more than 1 (received: ${ratio})`);
  const halvings = -Math.log2(ratio);
  // `+ 0` turns the -0 of a ratio of 1 into 0, so the screen does not print "-0 ปี".
  if (Math.abs(halvings - Math.round(halvings)) < 1e-9) return Math.round(halvings) * requirePositive(halfLife, 'halfLife') + 0;
  return Math.log(1 / ratio) / lambdaFromHalfLife(halfLife);
}
