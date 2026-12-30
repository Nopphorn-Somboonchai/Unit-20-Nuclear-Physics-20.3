/**
 * @file nuclide-format.js
 * @description Presentation helpers of the application services: nuclear symbols, reaction
 * equations and quantities as LaTeX source. Pure string functions: no DOM, Canvas, storage or
 * rendering engine, and no physics formulas (Architecture-Enforcement.md).
 */

import { elementOf } from '../physics/element-symbols.js';
import { particleOf } from '../physics/reactions.js';
import { formatLatexSignificant } from '../utils/format.js';

/** @returns {string} Nuclear symbol as LaTeX, A above and Z below on the left. */
export const nuclearSymbolLatex = ({ symbol, Z, A, excited = false }) =>
  `{}^{${A}}_{${Z}}\\text{${symbol}}${excited ? '^{*}' : ''}`;

/** @returns {string} The symbol of the nucleus (A, Z), with the element symbol of the textbook. */
export const nucleusLatex = ({ A, Z }, { excited = false } = {}) =>
  nuclearSymbolLatex({ symbol: elementOf(Z).symbol, Z, A, excited });

/** @returns {string} One particle of a reaction: neutron, positron, neutrino or nucleus. */
export function particleLatex(id) {
  if (id === 'n') return '{}^{1}_{0}\\text{n}';
  if (id === 'e+') return '{}^{0}_{+1}\\text{e}';
  if (id === 'nu') return '\\nu_e';
  const { A, Z } = particleOf(id);
  return nucleusLatex({ A, Z });
}

/** @returns {string} One side of a reaction, such as "{}^{1}_{0}n + 3…". */
export const sideLatex = (list) => list.map(([id, count]) => `${count > 1 ? count : ''}${particleLatex(id)}`).join(' + ');

/** @returns {string} The whole equation of a reaction of `reaction-data.js`. */
export const reactionLatex = ({ reactants, products }) => `${sideLatex(reactants)} \\rightarrow ${sideLatex(products)}`;

/** @returns {string} A value with `figures` significant figures and a unit, as LaTeX. */
export const quantityLatex = (value, figures, unitLatex = '') =>
  `${formatLatexSignificant(value, figures)}${unitLatex ? `\\ ${unitLatex}` : ''}`;
