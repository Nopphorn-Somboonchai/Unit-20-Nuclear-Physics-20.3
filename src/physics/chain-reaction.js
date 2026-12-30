/**
 * @file chain-reaction.js
 * @description A deliberately simple expected-value model of a fission chain reaction (SIM01).
 * The textbook (pp.166–168) says that each fission gives 2–3 neutrons, that a moderator slows the
 * neutrons so that they can cause the next fission, and that control rods absorb neutrons. It gives
 * no probabilities, so the three numbers below are values of this model, not measured data:
 *
 *   neutrons of the next generation = N × (1 − rod) × p × ν,  so  k = (1 − rod)·p·ν
 *     ν  neutrons given out by one fission (2.5: the textbook's "2 to 3")
 *     p  chance that a neutron that the rods do not absorb causes a fission
 *     rod  share of the neutrons that the control rods absorb
 *
 * A real reactor is random; this model shows the average only.
 */

import { requireFiniteNumber, requireInteger, requirePositive } from './units.js';

export const CHAIN_MODEL = Object.freeze({
  neutronsPerFission: 2.5,
  fissionChanceModerated: 0.8,
  fissionChanceUnmoderated: 0.3,
  startNeutrons: 100,
  maxGenerations: 10
});

function requireShare(value, name) {
  requireFiniteNumber(value, name);
  if (value < 0 || value > 1) throw new RangeError(`${name} must be from 0 to 1 (received: ${value})`);
  return value;
}

/** The multiplication factor k of this model. */
export function multiplicationFactor({ rodAbsorption, moderator }) {
  requireShare(rodAbsorption, 'rodAbsorption');
  const chance = moderator ? CHAIN_MODEL.fissionChanceModerated : CHAIN_MODEL.fissionChanceUnmoderated;
  return (1 - rodAbsorption) * chance * CHAIN_MODEL.neutronsPerFission;
}

/**
 * The average course of the reaction, generation by generation.
 * @returns {Readonly<{ generation: number, neutrons: number, fissions: number }>[]} Generations 0…n;
 *   `fissions` are those caused by the neutrons of that generation.
 */
export function chainGenerations({ rodAbsorption, moderator, generations, startNeutrons = CHAIN_MODEL.startNeutrons }) {
  requireInteger(generations, 'generations');
  if (generations < 0 || generations > CHAIN_MODEL.maxGenerations) {
    throw new RangeError(`generations must be from 0 to ${CHAIN_MODEL.maxGenerations} (received: ${generations})`);
  }
  requirePositive(startNeutrons, 'startNeutrons');
  const k = multiplicationFactor({ rodAbsorption, moderator });
  const perNeutron = k / CHAIN_MODEL.neutronsPerFission;
  return Array.from({ length: generations + 1 }, (_, generation) => {
    const neutrons = startNeutrons * k ** generation;
    return Object.freeze({ generation, neutrons, fissions: neutrons * perNeutron });
  });
}

/** 'growing' (k > 1), 'steady' (k = 1) or 'dying' (k < 1). */
export function chainState(k) {
  requireFiniteNumber(k, 'k');
  if (Math.abs(k - 1) < 1e-9) return 'steady';
  return k > 1 ? 'growing' : 'dying';
}
