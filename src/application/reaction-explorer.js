/**
 * @file reaction-explorer.js
 * @description Application Service for SIM02 — fission, fusion and other nuclear reactions: the
 * conservation of A and Z, the mass defect, the energy and the energy per mass. No DOM, Canvas or
 * storage code; every number comes from `src/physics/reactions.js`.
 */

import { REACTIONS } from '../physics/reaction-data.js';
import { analyseReaction, getReaction, joulesFromMeV, thresholdKineticEnergyMeV } from '../physics/reactions.js';
import { formatSignificant } from '../utils/format.js';
import { reactionLatex } from './nuclide-format.js';

export const TYPE_TH = Object.freeze({
  fission: 'ฟิชชัน',
  fusion: 'ฟิวชัน',
  transmutation: 'ปฏิกิริยานิวเคลียร์อื่น'
});

export const DEFAULT_REACTION_ID = 'u235-ba-kr';

/** Choices for the radio chips, in the order of the reaction list. */
export const REACTION_CHOICES = Object.freeze(REACTIONS.map((item) => Object.freeze({ id: item.id, nameTh: item.nameTh, typeTh: TYPE_TH[item.type] })));

/** Short names beside the bars of the energy-per-mass chart. */
const SHORT = Object.freeze({
  'u235-ba-kr': 'ฟิชชัน U-235',
  'd-t': 'D + T',
  'd-d-he3': 'D + D → He-3',
  'd-d-t': 'D + D → T',
  'ne-ne': 'Ne + Ne',
  'h-he': '4H → He',
  'alpha-n14': 'α + N-14'
});

/** Energy per mass of every reaction, for the comparison chart. */
const BARS = Object.freeze(REACTIONS.map((item) => {
  const { perU } = analyseReaction(item.id);
  return Object.freeze({ id: item.id, type: item.type, labelTh: SHORT[item.id], perU, text: perU.toFixed(2) });
}));

function buildSnapshot({ reactionId }) {
  const item = getReaction(reactionId);
  const result = analyseReaction(reactionId);
  const released = result.energyMeV > 0;
  const fissionPerU = analyseReaction('u235-ba-kr').perU;
  return Object.freeze({
    reactionId,
    type: item.type,
    released,
    bars: BARS,
    equationLatex: reactionLatex(item),
    result,
    text: Object.freeze({
      name: item.nameTh,
      type: TYPE_TH[item.type],
      source: item.sourceTh,
      aSum: `${result.aBefore} → ${result.aAfter}`,
      zSum: `${result.zBefore} → ${result.zAfter}`,
      massBefore: `${result.massBefore.toFixed(6)} u`,
      massAfter: `${result.massAfter.toFixed(6)} u`,
      massDefect: `${result.massDefect.toFixed(6)} u`,
      energy: `${result.energyMeV.toFixed(2)} MeV`,
      joules: `${formatSignificant(joulesFromMeV(result.energyMeV), 3)} J`,
      perU: `${result.perU.toFixed(2)} MeV ต่อ u`,
      compare: released ? `${formatSignificant(result.perU / fissionPerU, 2)} เท่าของฟิชชันในตัวอย่าง 20.10` : 'ต้องรับพลังงานเข้าไป'
    }),
    summaryTh:
      `${item.nameTh} ผลรวมเลขมวล ${result.aBefore} และเลขอะตอม ${result.zBefore} เท่ากันทั้งก่อนและหลัง มวลเปลี่ยนไป ${result.massDefect.toFixed(6)} u ` +
      (released
        ? `จึงปลดปล่อยพลังงาน ${result.energyMeV.toFixed(2)} MeV คิดเป็น ${result.perU.toFixed(2)} MeV ต่อมวลตั้งต้น 1 u`
        : `มวลหลังปฏิกิริยามากกว่า จึงต้องใช้พลังงาน ${Math.abs(result.energyMeV).toFixed(2)} MeV ถ้านิวเคลียสเป้าอยู่นิ่ง อนุภาคที่ยิงต้องมีพลังงานจลน์อย่างน้อยประมาณ ${thresholdKineticEnergyMeV(reactionId).toFixed(2)} MeV เพราะนิวเคลียสที่ได้ยังต้องเคลื่อนที่ต่อตามการอนุรักษ์โมเมนตัม`)
  });
}

/** SIM02 orchestrator. */
export class ReactionExplorer {
  constructor({ plotter = null, onUpdate = null } = {}) {
    this.plotter = plotter;
    this.onUpdate = onUpdate;
    this._apply({ reactionId: DEFAULT_REACTION_ID });
  }

  /** @param {string} reactionId - An id of `REACTION_CHOICES`. */
  select(reactionId) {
    if (!REACTION_CHOICES.some((choice) => choice.id === reactionId)) throw new RangeError(`Unknown reaction: "${String(reactionId)}"`);
    this._apply({ reactionId });
  }

  reset() {
    this._apply({ reactionId: DEFAULT_REACTION_ID });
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
