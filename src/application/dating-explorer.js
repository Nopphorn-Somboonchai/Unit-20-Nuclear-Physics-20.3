/**
 * @file dating-explorer.js
 * @description Application Service for SIM03 — carbon-14 dating (textbook p.178, manual
 * pp.190–193). The learner gives the share of C-14 that is left (a typed percentage, an example of
 * the manual, or a point of the graph) and reads the age. No DOM, Canvas or storage code.
 * The snapshot has the shape that `decay-curve-plotter.js` draws.
 */

import { C14_HALF_LIFE_YEARS } from '../shared/constants.js';
import { ageFromRatio, remainingRatio } from '../physics/dating.js';
import { formatSignificant } from '../utils/format.js';

export const HALF_LIFE = C14_HALF_LIFE_YEARS;
export const MAX_HALF_LIVES = 10;
export const STEPS_PER_HALF_LIFE = 10;
/** Beyond about 50 000 years too little C-14 is left to measure reliably (IntCal20 ends near 55 000). */
export const RELIABLE_YEARS = 50000;
export const PERCENT = Object.freeze({ min: 100 / 2 ** MAX_HALF_LIVES, max: 100 });

/** The three examples of the teacher manual, as shares of the C-14 of a living thing. */
export const DATING_PRESETS = Object.freeze([
  Object.freeze({ id: 'ship', nameTh: 'ไม้จากเรือโบราณ (13 ใน 16 Bq)', ratio: 13 / 16 }),
  Object.freeze({ id: 'half', nameTh: 'เหลือครึ่งหนึ่ง (50%)', ratio: 0.5 }),
  Object.freeze({ id: 'wood', nameTh: 'เครื่องใช้ไม้เก่า (12.5%)', ratio: 0.125 })
]);

const DEFAULT_RATIO = 0.5;

const CURVE = Object.freeze(Array.from({ length: MAX_HALF_LIVES * 20 + 1 }, (_, i) => {
  const halfLives = i / 20;
  return Object.freeze({ halfLives, ratio: remainingRatio(halfLives * HALF_LIFE, HALF_LIFE) });
}));
const MARKS = Object.freeze(Array.from({ length: MAX_HALF_LIVES }, (_, i) => Object.freeze({ n: i + 1, ratio: 1 / 2 ** (i + 1) })));
const TICKS = Object.freeze(Array.from({ length: MAX_HALF_LIVES + 1 }, (_, n) => String(n * HALF_LIFE)));

/** A percentage with enough figures, without trailing zeros: 81.25, 50, 0.0977. */
const percentText = (ratio) => String(Number((ratio * 100).toPrecision(4)));

function buildSnapshot({ ratio }) {
  const age = ageFromRatio(ratio, HALF_LIFE);
  const halfLives = age / HALF_LIFE;
  const years = Math.round(age);
  const reliable = age <= RELIABLE_YEARS;
  const ratioText = formatSignificant(ratio, 3);
  return Object.freeze({
    ratio,
    halfLives,
    age,
    reliable,
    step: Math.round(halfLives * STEPS_PER_HALF_LIFE),
    curve: CURVE,
    marks: MARKS,
    maxHalfLives: MAX_HALF_LIVES,
    unitTh: 'ปี',
    tickTexts: TICKS,
    isCustom: false,
    quantity: Object.freeze({ ratio: 'N/N₀' }),
    percent: ratio * 100,
    text: Object.freeze({
      name: 'คาร์บอน-14',
      time: `${years} ปี`,
      age: `${years.toLocaleString('en-US')} ปี`,
      percent: `${percentText(ratio)}%`,
      ratio: ratioText,
      halfLives: `${Number(halfLives.toFixed(2))} เท่า`,
      reliability: reliable ? 'อยู่ในช่วงที่วิธีคาร์บอน-14 ใช้ได้' : 'เกินประมาณ 50 000 ปี คาร์บอน-14 เหลือน้อยเกินกว่าจะวัดได้เชื่อถือได้'
    }),
    summaryTh:
      `เมื่อคาร์บอน-14 เหลือร้อยละ ${percentText(ratio)} ของขณะมีชีวิต ซากนี้มีอายุประมาณ ${years.toLocaleString('en-US')} ปี ` +
      `(${Number(halfLives.toFixed(2))} เท่าของครึ่งชีวิต ${HALF_LIFE} ปี)` + (reliable ? '' : ' ซึ่งเกินช่วงที่วิธีนี้วัดได้เชื่อถือได้')
  });
}

/** SIM03 orchestrator. */
export class DatingExplorer {
  constructor({ plotter = null, onUpdate = null } = {}) {
    this.plotter = plotter;
    this.onUpdate = onUpdate;
    this._apply({ ratio: DEFAULT_RATIO });
  }

  /** @param {number} percent - Share of C-14 that is left, in percent. @throws {RangeError} */
  setPercent(percent) {
    if (!Number.isFinite(percent) || percent < PERCENT.min || percent > PERCENT.max) {
      throw new RangeError(`percent must be from ${PERCENT.min} to ${PERCENT.max} (received: ${String(percent)})`);
    }
    this._apply({ ratio: percent / 100 });
  }

  /** @param {string} id - An id of `DATING_PRESETS`. */
  selectPreset(id) {
    const preset = DATING_PRESETS.find((item) => item.id === id);
    if (!preset) throw new RangeError(`Unknown example: "${String(id)}"`);
    this._apply({ ratio: preset.ratio });
  }

  /** @param {number} step - Time in tenths of a half-life, as picked on the graph or the slider. */
  setStep(step) {
    if (!Number.isInteger(step) || step < 0 || step > MAX_HALF_LIVES * STEPS_PER_HALF_LIFE) {
      throw new RangeError(`step must be an integer from 0 to ${MAX_HALF_LIVES * STEPS_PER_HALF_LIFE} (received: ${String(step)})`);
    }
    this._apply({ ratio: remainingRatio((step / STEPS_PER_HALF_LIFE) * HALF_LIFE, HALF_LIFE) });
  }

  reset() {
    this._apply({ ratio: DEFAULT_RATIO });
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
