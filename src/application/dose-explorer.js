/**
 * @file dose-explorer.js
 * @description Application Service for INFO01 — comparing effective doses in mSv. The bars use a
 * logarithmic scale because the doses run from 0.05 to 10 000 mSv. No DOM, Canvas or storage code.
 */

import { DOSE_GROUPS, DOSES, getDose } from '../physics/dose-data.js';
import { formatSignificant } from '../utils/format.js';

/** The logarithmic axis runs from 10^MIN_LOG to 10^MAX_LOG mSv. */
export const AXIS = Object.freeze({ minLog: -2, maxLog: 4 });
export const DEFAULT_DOSE_ID = 'natural';

export const DOSE_CHOICES = Object.freeze(DOSES.map((item) => Object.freeze({ id: item.id, group: item.group, shortTh: item.shortTh, mSv: item.mSv })));
export { DOSE_GROUPS };

/** Position of a dose on the axis, 0 to 1. */
export const axisFraction = (mSv) => Math.max(0, Math.min(1, (Math.log10(mSv) - AXIS.minLog) / (AXIS.maxLog - AXIS.minLog)));

const plain = (value) => (value >= 1000 ? value.toLocaleString('en-US') : String(value));
const times = (value) => (value >= 100 ? Math.round(value).toLocaleString('en-US') : formatSignificant(value, 2));

const BARS = Object.freeze(DOSES.map((item) => Object.freeze({
  id: item.id, group: item.group, color: DOSE_GROUPS[item.group].color, shortTh: item.shortTh,
  fraction: axisFraction(item.mSv), valueText: plain(item.mSv)
})));

function buildSnapshot({ doseId }) {
  const item = getDose(doseId);
  const natural = getDose('natural').mSv;
  const limit = getDose('public').mSv;
  return Object.freeze({
    doseId,
    group: item.group,
    bars: BARS,
    text: Object.freeze({
      label: item.labelTh,
      value: `${plain(item.mSv)} mSv`,
      group: DOSE_GROUPS[item.group].titleTh,
      natural: `${times(item.mSv / natural)} เท่า`,
      limit: `${times(item.mSv / limit)} เท่า`,
      note: item.noteTh,
      source: item.sourceTh
    }),
    summaryTh:
      `${item.labelTh}: ${plain(item.mSv)} มิลลิซีเวิร์ต คิดเป็น ${times(item.mSv / natural)} เท่าของรังสีในธรรมชาติ 1 ปี (2.2 mSv) ${item.noteTh}`
  });
}

/** INFO01 orchestrator. */
export class DoseExplorer {
  constructor({ plotter = null, onUpdate = null } = {}) {
    this.plotter = plotter;
    this.onUpdate = onUpdate;
    this._apply({ doseId: DEFAULT_DOSE_ID });
  }

  /** @param {string} doseId */
  select(doseId) {
    this._apply({ doseId });
  }

  reset() {
    this._apply({ doseId: DEFAULT_DOSE_ID });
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
