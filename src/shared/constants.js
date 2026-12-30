/**
 * @file constants.js
 * @description Physical constants of sections 20.3–20.4, one set for the whole site (decision
 * R1-D05). The textbook rounds 1 u to 931.5 MeV and c to 3.00 × 10^8 m/s; the answers differ by far
 * less than the accepted ±1%. Pure constants module - zero browser/DOM/rendering dependencies.
 */

/** 1 u as energy (MeV). */
export const MEV_PER_U = 931.494;
/** 1 u as mass (kg). */
export const KG_PER_U = 1.660539e-27;
/** Speed of light in vacuum (m/s). */
export const SPEED_OF_LIGHT = 2.998e8;
/** Elementary charge (C); also joules per electronvolt. */
export const ELEMENTARY_CHARGE_C = 1.602e-19;
/** Avogadro constant (atoms/mol). */
export const AVOGADRO = 6.02214e23;
/** Neutron mass (u). */
export const NEUTRON_MASS_U = 1.008665;
/** Electron (and positron) mass (u). */
export const ELECTRON_MASS_U = 0.000549;
/** Natural logarithm of 2 as the textbook rounds it — equation 20.10b. */
export const LN2 = 0.693;
/** Half-life of carbon-14 in years — textbook p.178. */
export const C14_HALF_LIFE_YEARS = 5730;
/** Seconds in one day. */
export const SECONDS_PER_DAY = 86400;
