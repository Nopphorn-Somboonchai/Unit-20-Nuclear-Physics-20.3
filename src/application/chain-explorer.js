/**
 * @file chain-explorer.js
 * @description Application Service for SIM01 — the fission chain reaction (figures 20.23 and 20.24,
 * pp.166–167): moderator on or off, control rods, one generation at a time. No DOM, Canvas or
 * storage code. The model and its invented probabilities are in `src/physics/chain-reaction.js`.
 */

import { CHAIN_MODEL, chainGenerations, chainState, multiplicationFactor } from '../physics/chain-reaction.js';
import { analyseReaction, joulesFromMeV } from '../physics/reactions.js';
import { formatSignificant } from '../utils/format.js';

/** Share of neutrons absorbed by the control rods, in percent. */
export const ROD = Object.freeze({ min: 0, max: 100, step: 10, initial: 0 });
export const MAX_GENERATIONS = CHAIN_MODEL.maxGenerations;

export const STATE_TH = Object.freeze({
  growing: 'ปฏิกิริยาลูกโซ่เพิ่มขึ้นเรื่อย ๆ',
  steady: 'ปฏิกิริยาลูกโซ่คงตัว (แบบที่เครื่องปฏิกรณ์ต้องการ)',
  dying: 'ปฏิกิริยาลูกโซ่ค่อย ๆ หยุด'
});

const DEFAULT_STATE = Object.freeze({ rodPercent: ROD.initial, moderator: true, generation: 0 });

/** Whole numbers are printed as integers with thousands separators; large or tiny ones as × 10ⁿ. */
function countText(value) {
  if (value === 0) return '0';
  if (value >= 1e6 || value < 0.01) return formatSignificant(value, 3);
  return value >= 100 ? Math.round(value).toLocaleString('en-US') : String(Number(value.toPrecision(3)));
}

function buildSnapshot({ rodPercent, moderator, generation }) {
  const rodAbsorption = rodPercent / 100;
  const k = multiplicationFactor({ rodAbsorption, moderator });
  const course = chainGenerations({ rodAbsorption, moderator, generations: generation });
  const fissions = course.slice(0, generation).reduce((sum, item) => sum + item.fissions, 0);
  const perFissionJ = joulesFromMeV(analyseReaction('u235-ba-kr').energyMeV);
  const state = chainState(k);
  const neutrons = course[generation].neutrons;
  return Object.freeze({
    rodPercent,
    moderator,
    generation,
    maxGenerations: MAX_GENERATIONS,
    k,
    state,
    bars: Object.freeze(course.map((item) => Object.freeze({ generation: item.generation, neutrons: item.neutrons, text: countText(item.neutrons) }))),
    fissions,
    energyJ: fissions * perFissionJ,
    text: Object.freeze({
      k: k.toFixed(2),
      generation: `${generation} จาก ${MAX_GENERATIONS}`,
      neutrons: `${countText(neutrons)} ตัว`,
      fissions: `${countText(fissions)} ครั้ง`,
      energy: fissions === 0 ? '0 J' : `${formatSignificant(fissions * perFissionJ, 3)} J`,
      state: STATE_TH[state]
    }),
    summaryTh:
      `${moderator ? 'มี' : 'ไม่มี'}ตัวหน่วงนิวตรอน แท่งควบคุมจับนิวตรอนร้อยละ ${rodPercent} ค่า k = ${k.toFixed(2)} ${STATE_TH[state]} ` +
      `รุ่นที่ ${generation} มีนิวตรอนเฉลี่ย ${countText(neutrons)} ตัว`
  });
}

/** SIM01 orchestrator: state + snapshot, with the plotter and an update callback injected. */
export class ChainExplorer {
  constructor({ plotter = null, onUpdate = null } = {}) {
    this.plotter = plotter;
    this.onUpdate = onUpdate;
    this._apply(DEFAULT_STATE);
  }

  /** @param {number} percent - 0 to 100 in steps of 10. A new setting restarts the reaction. */
  setRod(percent) {
    if (!Number.isInteger(percent) || percent < ROD.min || percent > ROD.max || percent % ROD.step !== 0) {
      throw new RangeError(`rod must be ${ROD.min}–${ROD.max} in steps of ${ROD.step} (received: ${String(percent)})`);
    }
    this._apply({ ...this.state, rodPercent: percent, generation: 0 });
  }

  toggleModerator() {
    this._apply({ ...this.state, moderator: !this.state.moderator, generation: 0 });
  }

  /** One more generation; does nothing after the last one. */
  step() {
    if (this.state.generation < MAX_GENERATIONS) this._apply({ ...this.state, generation: this.state.generation + 1 });
  }

  runAll() {
    this._apply({ ...this.state, generation: MAX_GENERATIONS });
  }

  reset() {
    this._apply(DEFAULT_STATE);
  }

  getSnapshot() {
    return this.snapshot;
  }

  render() {
    this.plotter?.render?.(this.snapshot);
  }

  /** @private */
  _apply(state) {
    this.snapshot = buildSnapshot(state);
    this.state = state;
    this.render();
    this.onUpdate?.(this.snapshot);
  }
}
