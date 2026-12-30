/**
 * @file reactions.js
 * @description Pure physics of nuclear reactions, sections 20.3 (IPST Physics Book 6, pp.161–176).
 * Zero DOM/Canvas/Storage/Network/KaTeX dependencies (Architecture-Enforcement.md).
 *
 * Principles
 *   - the sum of A and the sum of Z are the same before and after a reaction
 *   - E = (Δm)c² (equation 20.11), Δm = mass before − mass after; 1 u ↔ 931.494 MeV
 *   - atomic masses are used; a reaction that emits positrons loses extra electron masses
 */

import {
  AVOGADRO, ELEMENTARY_CHARGE_C, ELECTRON_MASS_U, MEV_PER_U, SPEED_OF_LIGHT
} from '../shared/constants.js';
import { EXTRA_REACTIONS, PARTICLES, REACTIONS } from './reaction-data.js';
import { requireFiniteNumber, requireNonNegative, requirePositive } from './units.js';

const BY_ID = new Map([...REACTIONS, ...EXTRA_REACTIONS].map((item) => [item.id, item]));

/** @returns The reaction with this id. @throws {RangeError} */
export function getReaction(id) {
  const found = BY_ID.get(id);
  if (!found) throw new RangeError(`Unknown reaction: "${String(id)}"`);
  return found;
}

/** @returns {Readonly<{ id: string, A: number, Z: number, mass: number }>} @throws {RangeError} */
export function particleOf(id) {
  if (!Object.hasOwn(PARTICLES, id)) throw new RangeError(`Unknown particle: "${String(id)}"`);
  return PARTICLES[id];
}

/** Sum of one quantity ('A', 'Z' or 'mass') over a list of [particle id, count]. */
export function sumOver(list, key) {
  return list.reduce((total, [id, count]) => total + particleOf(id)[key] * count, 0);
}

/** Energy of a mass difference in MeV. A negative value means the reaction takes energy in. */
export const energyMeVFromMass = (massDefectU) => requireFiniteNumber(massDefectU, 'massDefectU') * MEV_PER_U;

/** @param {number} mev @returns {number} Joules. */
export const joulesFromMeV = (mev) => requireFiniteNumber(mev, 'mev') * 1e6 * ELEMENTARY_CHARGE_C;

/** E = (Δm)c² with Δm in kg. @returns {number} Joules. */
export const energyFromMassKg = (massKg) => requireNonNegative(massKg, 'massKg') * SPEED_OF_LIGHT ** 2;

/** Δm = E/c². @returns {number} kg. */
export const massKgFromEnergy = (joules) => requireNonNegative(joules, 'joules') / SPEED_OF_LIGHT ** 2;

/**
 * The bookkeeping of one reaction.
 * @param {string} id
 * @returns {Readonly<{ aBefore: number, aAfter: number, zBefore: number, zAfter: number,
 *   massBefore: number, massAfter: number, massDefect: number, energyMeV: number, perU: number }>}
 *   `massAfter` includes the extra electron masses of positron emission, so that
 *   massDefect = massBefore − massAfter. `perU` is the energy per mass of the starting particles.
 */
export function analyseReaction(id) {
  const item = getReaction(id);
  const massBefore = sumOver(item.reactants, 'mass');
  const massAfter = sumOver(item.products, 'mass') + item.extraElectrons * ELECTRON_MASS_U;
  const massDefect = massBefore - massAfter;
  const energyMeV = energyMeVFromMass(massDefect);
  return Object.freeze({
    aBefore: sumOver(item.reactants, 'A'),
    aAfter: sumOver(item.products, 'A'),
    zBefore: sumOver(item.reactants, 'Z'),
    zAfter: sumOver(item.products, 'Z'),
    massBefore,
    massAfter,
    massDefect,
    energyMeV,
    perU: energyMeV / massBefore
  });
}

/**
 * Least kinetic energy of the projectile that lets an energy-absorbing reaction happen while the
 * target is at rest: K = |Q|(1 + m_projectile/m_target). It is more than |Q| because the products
 * must keep moving to conserve momentum (non-relativistic, as Q is far below the rest energies).
 * @param {string} id - A reaction of two single particles, listed as [target, projectile].
 * @returns {number} MeV; 0 when the reaction releases energy.
 */
export function thresholdKineticEnergyMeV(id) {
  const { reactants } = getReaction(id);
  const { energyMeV } = analyseReaction(id);
  if (energyMeV >= 0) return 0;
  if (reactants.length !== 2 || reactants.some(([, count]) => count !== 1)) {
    throw new RangeError(`Reaction "${id}" does not have one target and one projectile`);
  }
  const [target, projectile] = reactants.map(([particle]) => particleOf(particle).mass);
  return -energyMeV * (1 + projectile / target);
}

/**
 * The one unknown nucleus X of a reaction, from the conservation of A and Z.
 * @param {{ A: number, Z: number }[]} before - Every particle on the left.
 * @param {{ A: number, Z: number }[]} after - Every known particle on the right.
 * @returns {Readonly<{ A: number, Z: number }>}
 * @throws {RangeError} When no nucleus can balance the equation.
 */
export function solveUnknownProduct(before, after) {
  const total = (list, key) => list.reduce((sum, item) => sum + requireNonNegative(item[key], key), 0);
  const A = total(before, 'A') - total(after, 'A');
  const Z = total(before, 'Z') - total(after, 'Z');
  if (A < 1 || Z < 0 || Z > A) throw new RangeError(`No nucleus balances the equation (A = ${A}, Z = ${Z})`);
  return Object.freeze({ A, Z });
}

/** Number of nuclei in a mass of one isotope: N = N_A·m/M. */
export function nucleiInMass(grams, molarMassGrams) {
  return (requireNonNegative(grams, 'grams') / requirePositive(molarMassGrams, 'molarMassGrams')) * AVOGADRO;
}

/** Mass in grams of `count` nuclei. */
export function massOfNuclei(count, molarMassGrams) {
  return (requireNonNegative(count, 'count') / AVOGADRO) * requirePositive(molarMassGrams, 'molarMassGrams');
}

/**
 * Reactions per second that give a power: rate = P / (η·E).
 * @param {number} powerW - Useful output power in watts.
 * @param {number} energyPerReactionJ
 * @param {number} [efficiency=1] - Share of the reaction energy that becomes useful output, (0, 1].
 */
export function reactionRate(powerW, energyPerReactionJ, efficiency = 1) {
  requirePositive(efficiency, 'efficiency');
  if (efficiency > 1) throw new RangeError(`efficiency must not be more than 1 (received: ${efficiency})`);
  return requirePositive(powerW, 'powerW') / (efficiency * requirePositive(energyPerReactionJ, 'energyPerReactionJ'));
}
