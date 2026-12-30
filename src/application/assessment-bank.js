/**
 * @file assessment-bank.js
 * @description Question bank and question generator of Unit 20.3–20.4: the 20 practice questions
 * (PRA01) and the questions the 5-question practice exam (EXAM01) is drawn from. Application layer:
 * no DOM, Canvas, storage or KaTeX code (Architecture-Enforcement.md). Every numeric answer, every
 * worked solution and every calculated number printed in a question comes from `src/physics/` and
 * the shared constants. There is no table of final answers (Dynamic-Quiz-System-Rules.md, "No Static
 * Hardcoded Answers"); the source answers appear only in tests/assessment.test.js as fixtures.
 *
 * Bank (20 questions, 3 categories of 7 / 8 / 5, covering PART A–E)
 * ---------------------------------------------------------
 *   Category 1 "concept"      C1–C7  multiple choice              PART A, A, C, B, C, D, E
 *   Category 2 "calculation"  N1–N8  numeric                      PART A, B, C, B, B, C, B, D
 *   Category 3 "application"  A1–A5  choice ×2 + numeric ×3       PART E, D, C, B, C
 *   Provenance (IPST Physics Book 6, chapter 20): C1–C3 = "check your understanding 20.3" items 1–3,
 *   C4 = item 6 and figure 20.24, C5 = misconception 3 of the manual, C6 = section 20.4.1, C7 =
 *   "check your understanding 20.4" item 7; N1 = end-of-chapter question 17, N2 = example 20.10,
 *   N3 = example 20.11, N4 = exercise 20.3 item 2, N5 = exercise 20.3 item 5 (wording corrected),
 *   N6 = problem 28, N7 = problem 30, N8 = manual C-14 example 2; A1 = question 25, A2 = question 23,
 *   A3 = problem 37, A4 = problem 35, A5 = problem 32.
 *
 * Two modes
 * ---------
 *   standard  the fixed values of the sources, options in the authored order.
 *   random    the numbers are drawn for one attempt from the student number R and an attempt
 *             seed B: for the k-th parameter with allowed values g[0..N-1],
 *                 index = (floor(u·N) + R·s_k) mod N,   u = seeded uniform(0,1) from B and the question id,
 *             s_k = 1, 2, 3, 5 for k = 0, 1, 2, 3. Multiple-choice options are shuffled with the same seed.
 *             Atomic masses are measured values and never change: the reaction changes instead.
 *             The grids leave out the source's own answer, and the generator rejects any candidate
 *             that would accept it: the source answer is never accepted in random mode.
 *   Both are reproducible: the same (mode, R, B) always builds the same paper, so the displayed
 *   question, the answer check and the worked solution can never disagree.
 *
 * Safety constraints are checked per question. If a candidate fails, generation retries with a new
 * derived seed up to `maxGenerationRetries` times and then throws `QuestionGenerationError`; a question
 * is never shown half-generated and a generation failure is never scored as a wrong answer.
 *
 * Checking
 * --------
 *   Mass numbers and atomic numbers (N1) have `tolerance: 0`: every digit must be right. Energies
 *   calculated from atomic masses (N2, N3) use ±1% (decision O-06). The other numeric answers use ±3%
 *   (APP_CONFIG.numericAnswerTolerance). Multiple choice is exact. Every numeric question says how
 *   many figures to give; its unit is printed next to the answer box. A question that needs a
 *   logarithm prints its value, as the sources do.
 */

import { APP_CONFIG, ASSESSMENT_SETTINGS } from '../shared/config.js';
import {
  AVOGADRO, C14_HALF_LIFE_YEARS, ELEMENTARY_CHARGE_C, KG_PER_U, LN2, MEV_PER_U, SECONDS_PER_DAY, SPEED_OF_LIGHT
} from '../shared/constants.js';
import { ageFromRatio } from '../physics/dating.js';
import {
  analyseReaction, energyFromMassKg, getReaction, joulesFromMeV, massKgFromEnergy, massOfNuclei,
  nucleiInMass, particleOf, reactionRate, solveUnknownProduct, sumOver
} from '../physics/reactions.js';
import { nucleusLatex, particleLatex, quantityLatex, reactionLatex } from './nuclide-format.js';
import { formatSignificant } from '../utils/format.js';
import { isWithinRelativeTolerance } from '../utils/numeric-answer.js';
import { createSeededRandom, hashSeed, randomIndex, seededShuffle } from '../utils/seeded-random.js';

/** The three categories of the practice bank, in display order. */
export const QUESTION_CATEGORIES = Object.freeze([
  Object.freeze({ id: 'concept', shortTh: 'แนวคิด', titleTh: 'หมวด 1 · แนวคิดเรื่องปฏิกิริยานิวเคลียร์ ฟิชชัน ฟิวชัน และรังสี' }),
  Object.freeze({ id: 'calculation', shortTh: 'การคำนวณ', titleTh: 'หมวด 2 · การคำนวณพลังงานนิวเคลียร์และการหาอายุ' }),
  Object.freeze({ id: 'application', shortTh: 'การประยุกต์', titleTh: 'หมวด 3 · การประยุกต์และการวิเคราะห์' })
]);

/** Which lesson part a question belongs to. */
export const PART_LABELS = Object.freeze({ A: 'PART A', B: 'PART B', C: 'PART C', D: 'PART D', E: 'PART E' });

/** Thrown when no safe parameter set could be generated (never counted as a wrong answer). */
export class QuestionGenerationError extends Error {
  /**
   * @param {string} templateId
   * @param {number} retries - Regenerations that were tried after the first candidate.
   */
  constructor(templateId, retries) {
    super(`Question ${templateId} could not be generated safely after ${retries} retries`);
    this.name = 'QuestionGenerationError';
    this.templateId = templateId;
    this.retries = retries;
    this.code = 'GENERATION_FAILED';
    this.messageTh = 'ไม่สามารถสร้างโจทย์ข้อนี้ได้อย่างปลอดภัย โปรดแจ้งครูผู้สอนหรือเริ่มใหม่อีกครั้ง';
  }
}

// ---------------------------------------------------------------------------------------------
// Helpers shared by the templates (presentation and calls to the Physics Domain only)
// ---------------------------------------------------------------------------------------------

/** Inline-math wrapper used inside Thai sentences (rendered by KaTeX in the page). */
const math = (latex) => `\\(${latex}\\)`;

/** Where the answer must be rounded; every numeric question ends with one of these. */
const ASK = Object.freeze({
  integer: 'ตอบเป็นจำนวนเต็ม',
  twoFigures: 'ตอบเป็นเลขนัยสำคัญ 2 ตัว',
  threeFigures: 'ตอบเป็นเลขนัยสำคัญ 3 ตัว',
  twoDecimals: 'ตอบเป็นทศนิยม 2 ตำแหน่ง'
});

const u = (value) => `${value.toFixed(6)}\\ \\text{u}`;
const TEN = (value, figures = 3) => quantityLatex(value, figures);

/**
 * The nuclear equations with one unknown X (end-of-chapter question 17 and the lesson). The other
 * particles are [A, Z]; `after` lists the known products.
 */
const BALANCE = Object.freeze({
  'b10-a': Object.freeze({ before: ['B-10', 'He-4'], after: ['H-1'] }),
  'na23-a': Object.freeze({ before: ['Na-23', 'He-4'], after: ['H-1'] }),

  'be9-p': Object.freeze({ before: ['Be-9', 'H-1'], after: ['H-2'] }),
  'n14-a': Object.freeze({ before: ['N-14', 'He-4'], after: ['H-1'] }),
  'pt196-d': Object.freeze({ before: ['Pt-196', 'H-2'], after: ['n'] }),
  'hg199-d': Object.freeze({ before: ['Hg-199', 'H-2'], after: ['He-4'] }),
  'hg198-n': Object.freeze({ before: ['Hg-198', 'n'], after: ['H-2'] }),
  's33-n': Object.freeze({ before: ['S-33', 'n'], after: ['H-1'] })
});
/** A and Z of nuclei that only take part in the balancing questions. */
const BALANCE_NUCLEI = Object.freeze({
  'B-10': [10, 5], 'Na-23': [23, 11], 'Pt-196': [196, 78], 'Hg-199': [199, 80], 'Hg-198': [198, 80], 'S-33': [33, 16]
});
function balanceParticle(id) {
  const known = BALANCE_NUCLEI[id];
  if (!known) {
    const { A, Z } = particleOf(id);
    return { A, Z, latex: particleLatex(id) };
  }
  const [A, Z] = known;
  return { A, Z, latex: nucleusLatex({ A, Z }) };
}

/** Particle masses used by one reaction, as "given" lines. */
const massLines = (id) => {
  const reaction = getReaction(id);
  return [...new Set([...reaction.reactants, ...reaction.products].map(([particle]) => particle))]
    .filter((particle) => particle !== 'nu')
    .map((particle) => ({ particle, latex: `m(${particleLatex(particle)}) = ${u(particleOf(particle).mass)}` }));
};

/** A numeric question "energy of this reaction from the atomic masses" (N2 and N3). */
function buildReactionEnergy({ reaction: id }) {
  const reaction = getReaction(id);
  const result = analyseReaction(id);
  const masses = massLines(id);
  const before = sumOver(reaction.reactants, 'mass');
  const after = result.massAfter;
  return {
    stemTh:
      `จงหาพลังงานที่ปลดปล่อยจากปฏิกิริยา ${math(reactionLatex(reaction))} ` +
      `กำหนดมวล ${masses.map((line) => math(line.latex)).join(', ')} และ 1 u เทียบเท่า ${MEV_PER_U} MeV (${ASK.twoDecimals})`,
    expected: result.energyMeV,
    expectedText: `${result.energyMeV.toFixed(2)} MeV`,
    solution: {
      given: masses.map((line) => line.latex),
      steps: [
        { labelTh: 'มวลรวมก่อนเกิดปฏิกิริยา', latex: u(before) },
        { labelTh: reaction.extraElectrons ? 'มวลรวมหลังเกิดปฏิกิริยา (รวมมวลอิเล็กตรอนที่ต้องหักเมื่อปล่อยโพซิตรอน)' : 'มวลรวมหลังเกิดปฏิกิริยา', latex: u(after) },
        { labelTh: 'มวลที่ลดลง', latex: `\\Delta m = ${u(result.massDefect)}` },
        { labelTh: 'พลังงานจากมวลที่ลดลง', latex: `E = (${u(result.massDefect)})(${MEV_PER_U}\\ \\text{MeV/u}) = ${result.energyMeV.toFixed(2)}\\ \\text{MeV}` }
      ],
      answerLatex: `E = ${result.energyMeV.toFixed(2)}\\ \\text{MeV}`,
      notes: []
    }
  };
}

/** Energy of one U-235 fission as the exercises state it (MeV). */
const FISSION_MEV = 200;
const U235_MOLAR = particleOf('U-235').mass;

// ---------------------------------------------------------------------------------------------
// Template definitions
// ---------------------------------------------------------------------------------------------

/**
 * Multiple-choice template. `options` are listed in the standard order; their ids stay with the
 * option content when random mode shuffles the display order.
 */
function choiceTemplate(def) {
  return Object.freeze({ type: 'choice', kind: 'concept', ...def });
}

/**
 * Numeric template. `grid` lists the allowed values of each random parameter. `tolerance: 0` marks a
 * whole number that must be exactly right; without it the default ±3% applies.
 */
function numericTemplate(def) {
  return Object.freeze({ type: 'numeric', kind: 'calculation', check: () => true, ...def });
}

const BOOK = 'หนังสือเรียน สสวท. ฟิสิกส์ เล่ม 6';
const MANUAL = 'คู่มือครู สสวท. ฟิสิกส์ เล่ม 6';

/** Provenance of a numeric question: its source, and what random mode changes. */
const provenance = (sourceTh, changeTh, book = BOOK) => ({ mode }) => (mode === 'standard'
  ? `${book} · ${sourceTh}`
  : `ดัดแปลงจาก${book} · ${sourceTh} โดย${changeTh}`);

const TEMPLATES = Object.freeze([
  // ============================== Category 1 — concept ==============================
  choiceTemplate({
    id: 'C1', category: 'concept', part: 'A',
    provenanceTh: `PART A · ${BOOK} คำถามตรวจสอบความเข้าใจ 20.3 ข้อ 1`,
    stemTh: 'ข้อใดคือความหมายของ "ปฏิกิริยานิวเคลียร์"',
    options: [
      { id: 'a', textTh: 'กระบวนการที่อิเล็กตรอนในอะตอมรับพลังงานจากภายนอก แล้วเปลี่ยนระดับพลังงานและปล่อยแสงออกมา' },
      { id: 'b', textTh: 'กระบวนการที่นิวเคลียสมีการเปลี่ยนแปลงองค์ประกอบภายในเมื่อได้รับการกระตุ้น' },
      { id: 'c', textTh: 'กระบวนการที่อะตอมจัดเรียงพันธะใหม่เป็นโมเลกุลชนิดอื่น พร้อมคายหรือดูดความร้อน' },
      { id: 'd', textTh: 'กระบวนการที่สารเปลี่ยนสถานะเมื่อได้รับความร้อน โดยนิวเคลียสยังคงเดิม' }
    ],
    correctOptionId: 'b',
    explanationTh:
      'ปฏิกิริยานิวเคลียร์คือกระบวนการที่นิวเคลียสมีการเปลี่ยนแปลงองค์ประกอบภายในเมื่อได้รับการกระตุ้น เช่น การยิงอนุภาคแอลฟาใส่ไนโตรเจน-14 ของรัทเทอร์ฟอร์ด ' +
      'ส่วนปฏิกิริยาเคมีและการเปลี่ยนสถานะเกี่ยวข้องกับอิเล็กตรอนและโมเลกุลเท่านั้น'
  }),
  choiceTemplate({
    id: 'C2', category: 'concept', part: 'A',
    provenanceTh: `PART A · ${BOOK} คำถามตรวจสอบความเข้าใจ 20.3 ข้อ 2`,
    stemTh: 'ในการเกิดฟิชชันของยูเรเนียม-235 นิวเคลียสมีการเปลี่ยนแปลงอย่างไร',
    options: [
      { id: 'a', textTh: 'ปล่อยอนุภาคแอลฟาออกมาเองโดยไม่ต้องถูกกระตุ้น แล้วกลายเป็นนิวเคลียสของทอเรียมพร้อมปล่อยพลังงาน' },
      { id: 'b', textTh: 'รวมกับนิวเคลียสยูเรเนียมอีกหนึ่งนิวเคลียสเป็นธาตุที่หนักกว่า พร้อมปล่อยนิวตรอนและพลังงาน' },
      { id: 'c', textTh: 'จับนิวตรอนไว้เป็นนิวเคลียสในสถานะกระตุ้น แล้วแยกเป็นนิวเคลียสที่เล็กกว่าพร้อมปล่อยนิวตรอน' },
      { id: 'd', textTh: 'จับอิเล็กตรอนไว้แล้วเปลี่ยนโปรตอนหนึ่งตัวเป็นนิวตรอน โดยเลขมวลของนิวเคลียสยังเท่าเดิม' }
    ],
    correctOptionId: 'c',
    explanationTh:
      `นิวเคลียสของยูเรเนียมจับนิวตรอนไว้กลายเป็น ${math('{}^{236}_{92}\\text{U}^{*}')} ซึ่งไม่เสถียร จึงแยกออกเป็นนิวเคลียสใหม่สองนิวเคลียสพร้อมปลดปล่อยนิวตรอนและพลังงาน`
  }),
  choiceTemplate({
    id: 'C3', category: 'concept', part: 'C',
    provenanceTh: `PART C · ${BOOK} คำถามตรวจสอบความเข้าใจ 20.3 ข้อ 3 และ 4`,
    stemTh: 'ข้อใดอธิบายฟิวชันได้ถูกต้อง',
    options: [
      { id: 'a', textTh: 'นิวเคลียสเบารวมกันเป็นนิวเคลียสที่หนักขึ้น มวลรวมหลังปฏิกิริยาน้อยกว่าก่อนปฏิกิริยา' },
      { id: 'b', textTh: 'นิวเคลียสหนักแยกออกเป็นนิวเคลียสที่เบากว่า มวลรวมหลังปฏิกิริยามากกว่าก่อนปฏิกิริยา' },
      { id: 'c', textTh: 'นิวเคลียสเบารวมกันเป็นนิวเคลียสที่หนักขึ้น มวลรวมหลังปฏิกิริยามากกว่าก่อนปฏิกิริยา' },
      { id: 'd', textTh: 'นิวเคลียสที่ไม่เสถียรสลายเองตามธรรมชาติ มวลรวมหลังการสลายเท่ากับก่อนการสลาย' }
    ],
    correctOptionId: 'a',
    explanationTh:
      `ฟิวชันคือการรวมกันของนิวเคลียสธาตุเบา พลังงานที่ได้มาจากมวลที่ลดลงตาม ${math('E = (\\Delta m)c^2')} เช่นเดียวกับฟิชชัน`
  }),
  choiceTemplate({
    id: 'C4', category: 'concept', part: 'B',
    provenanceTh: `PART B · ${BOOK} รูป 20.23–20.24 และกรอบความรู้เพิ่มเติมหน้า 169 · เชื่อมกับ SIM01`,
    stemTh: 'ในเครื่องปฏิกรณ์นิวเคลียร์ แท่งควบคุมที่ทำจากโบรอนและแคดเมียมทำหน้าที่ใด',
    options: [
      { id: 'a', textTh: 'หน่วงให้นิวตรอนช้าลงเพื่อให้เกิดฟิชชันได้มากขึ้น' },
      { id: 'b', textTh: 'เป็นเชื้อเพลิงสำรองเมื่อยูเรเนียมหมด' },
      { id: 'c', textTh: 'จับนิวตรอนเพื่อควบคุมอัตราการเกิดปฏิกิริยาลูกโซ่' },
      { id: 'd', textTh: 'ถ่ายโอนความร้อนไปผลิตไอน้ำ' }
    ],
    correctOptionId: 'c',
    explanationTh:
      'โบรอนและแคดเมียมจับนิวตรอนได้ดี การหย่อนแท่งควบคุมลงจึงลดจำนวนนิวตรอนที่ไปทำให้เกิดฟิชชันครั้งต่อไป ส่วนการหน่วงนิวตรอนเป็นหน้าที่ของตัวหน่วง เช่น น้ำ น้ำมวลหนัก หรือแกรไฟต์'
  }),
  choiceTemplate({
    id: 'C5', category: 'concept', part: 'C',
    provenanceTh: `PART C · ${MANUAL} หัวข้อ 20.3 ความเข้าใจคลาดเคลื่อน และ${BOOK} หน้า 174`,
    stemTh: 'ข้อใดเปรียบเทียบพลังงานจากฟิชชันกับฟิวชันได้ถูกต้อง',
    options: [
      { id: 'a', textTh: 'ฟิวชันของดิวเทอเรียม–ทริเทียมให้พลังงานต่อปฏิกิริยามากกว่าฟิชชันของยูเรเนียม-235 แต่ให้พลังงานต่อมวลน้อยกว่า' },
      { id: 'b', textTh: 'ฟิวชันของดิวเทอเรียม–ทริเทียมให้พลังงานต่อมวลมากกว่าฟิชชันของยูเรเนียม-235 แต่ให้พลังงานต่อปฏิกิริยาน้อยกว่า' },
      { id: 'c', textTh: 'ฟิชชันของยูเรเนียม-235 ให้พลังงานมากกว่าฟิวชันของดิวเทอเรียม–ทริเทียม ทั้งต่อมวลและต่อปฏิกิริยา' },
      { id: 'd', textTh: 'ฟิชชันของยูเรเนียม-235 และฟิวชันของดิวเทอเรียม–ทริเทียมให้พลังงานต่อมวลเท่ากัน เพราะใช้ E = (Δm)c² เหมือนกัน' }
    ],
    correctOptionId: 'b',
    explanationTh:
      'ฟิชชันของยูเรเนียม-235 ครั้งหนึ่งให้ราว 173 MeV ฟิวชันดิวเทอเรียม–ทริเทียมให้ 17.6 MeV แต่มวลตั้งต้นน้อยกว่ามาก พลังงานต่อมวลจึงมากกว่าราว 4.8 เท่า ' +
      'ฟิวชันบางปฏิกิริยา เช่น นีออน-20 สองนิวเคลียส ให้พลังงานต่อมวลน้อยกว่าฟิชชัน'
  }),
  choiceTemplate({
    id: 'C6', category: 'concept', part: 'D',
    provenanceTh: `PART D · ${BOOK} หัวข้อ 20.4.1 หน้า 177–180`,
    stemTh: 'ข้อใดจับคู่ไอโซโทปกัมมันตรังสีกับการใช้ประโยชน์ได้ถูกต้อง',
    options: [
      { id: 'a', textTh: 'โคบอลต์-60 – หาอายุซากดึกดำบรรพ์' },
      { id: 'b', textTh: 'อเมริเซียม-241 – ติดตามการหมุนเวียนของเลือด' },
      { id: 'c', textTh: 'ฟอสฟอรัส-32 – ศึกษาการดูดซึมปุ๋ยของพืช' },
      { id: 'd', textTh: 'คาร์บอน-14 – ตรวจจับควันไฟ' }
    ],
    correctOptionId: 'c',
    explanationTh:
      'ฟอสฟอรัส-32 ใส่ในปุ๋ยแล้ววัดรังสีที่ใบเพื่อหาอัตราการดูดซึม ส่วนโคบอลต์-60 ใช้รักษามะเร็ง โซเดียม-24 ติดตามการหมุนเวียนของเลือด อเมริเซียม-241 อยู่ในเครื่องตรวจจับควัน และคาร์บอน-14 ใช้หาอายุ'
  }),
  choiceTemplate({
    id: 'C7', category: 'concept', part: 'E',
    provenanceTh: `PART E · ${BOOK} คำถามตรวจสอบความเข้าใจ 20.4 ข้อ 7`,
    stemTh: 'ถ้าจำเป็นต้องอยู่ใกล้บริเวณที่มีแหล่งกำเนิดรังสี ข้อใดเป็นแนวทางป้องกันที่ถูกต้องครบที่สุด',
    options: [
      { id: 'a', textTh: 'ใช้เวลาให้สั้น อยู่ห่างให้มาก และใช้วัสดุกำบังที่เหมาะสม' },
      { id: 'b', textTh: 'สวมแว่นตานิรภัยและถุงมือยาง แล้วทำงานใกล้แหล่งกำเนิดได้ตามปกติ' },
      { id: 'c', textTh: 'อยู่ห่างให้มากและใช้เวลาให้สั้น โดยไม่จำเป็นต้องใช้วัสดุกำบัง' },
      { id: 'd', textTh: 'ใช้แผ่นกระดาษกำบังรังสีแกมมา แล้วอยู่ใกล้ได้นานเท่าที่ต้องการ' }
    ],
    correctOptionId: 'a',
    explanationTh:
      'แนวทางหลักมี 3 ข้อ คือ เวลา ระยะทาง และวัสดุกำบัง โดยรังสีแกมมาและบีตาใช้ตะกั่วหนาเพียงพอ ส่วนนิวตรอนใช้น้ำ กระดาษกั้นได้เฉพาะรังสีแอลฟา'
  }),

  // ============================== Category 2 — calculation ==============================
  numericTemplate({
    id: 'N1', category: 'calculation', part: 'A', tolerance: 0,
    standard: Object.freeze({ equation: 'b10-a', ask: 'A' }),
    grid: Object.freeze({ equation: ['na23-a', 'be9-p', 'n14-a', 'pt196-d', 'hg199-d', 'hg198-n', 's33-n'], ask: ['A', 'Z'] }),
    provenanceTh: provenance('คำถามท้ายบทที่ 20 ข้อ 17 ก', 'ใช้สมการอื่นที่มีในบทที่ 20'),
    unitLabel: '(จำนวนเต็ม)',
    build: ({ equation, ask }) => {
      const { before, after } = BALANCE[equation];
      const left = before.map(balanceParticle);
      const right = after.map(balanceParticle);
      const found = solveUnknownProduct(left, right);
      const unknown = `{}^{A}_{Z}\\text{X}`;
      const latex = `${left.map((item) => item.latex).join(' + ')} \\rightarrow ${unknown} + ${right.map((item) => item.latex).join(' + ')}`;
      const expected = found[ask];
      const name = ask === 'A' ? 'เลขมวล A' : 'เลขอะตอม Z';
      const balance = (key) => `${left.map((item) => item[key]).join(' + ')} = ${key} + ${right.map((item) => item[key]).join(' + ')} \\quad\\Rightarrow\\quad ${key} = ${found[key]}`;
      return {
        stemTh: `จากสมการ ${math(latex)} จงหา${name}ของ X (${ASK.integer})`,
        expected,
        expectedText: `${ask} = ${expected}`,
        solution: {
          given: [latex],
          steps: [
            { labelTh: 'ผลรวมของเลขมวลก่อนและหลังเท่ากัน', latex: balance('A') },
            { labelTh: 'ผลรวมของเลขอะตอมก่อนและหลังเท่ากัน', latex: balance('Z') },
            { labelTh: `X คือธาตุที่มีเลขอะตอม ${found.Z}`, latex: `\\text{X} = ${nucleusLatex(found)}` }
          ],
          answerLatex: `${ask} = ${expected}`,
          notes: []
        }
      };
    }
  }),
  numericTemplate({
    id: 'N2', category: 'calculation', part: 'B', tolerance: APP_CONFIG.massTolerance,
    standard: Object.freeze({ reaction: 'u235-ba-kr' }),
    grid: Object.freeze({ reaction: ['n14-d', 'be9-d', 'ne-ne'] }),
    provenanceTh: provenance('ตัวอย่าง 20.10 หน้า 166', 'ใช้ปฏิกิริยาอื่นในบทที่ 20'),
    unitLabel: 'MeV',
    build: buildReactionEnergy
  }),
  numericTemplate({
    id: 'N3', category: 'calculation', part: 'C', tolerance: APP_CONFIG.massTolerance,
    standard: Object.freeze({ reaction: 'd-t' }),
    grid: Object.freeze({ reaction: ['d-d-he3', 'd-d-t', 'pp-2', 'pp-3'] }),
    provenanceTh: provenance('ตัวอย่าง 20.11 หน้า 173', 'ใช้ฟิวชันอื่นในบทที่ 20'),
    unitLabel: 'MeV',
    build: buildReactionEnergy
  }),
  numericTemplate({
    id: 'N4', category: 'calculation', part: 'B',
    standard: Object.freeze({ grams: 1 }),
    grid: Object.freeze({ grams: [0.5, 2, 3, 5, 8, 10] }),
    provenanceTh: provenance('แบบฝึกหัด 20.3 ข้อ 2', 'เปลี่ยนมวลของยูเรเนียม-235'),
    unitLabel: 'MeV',
    build: ({ grams }) => {
      const nuclei = nucleiInMass(grams, U235_MOLAR);
      const energy = nuclei * FISSION_MEV;
      return {
        stemTh:
          `ฟิชชันของยูเรเนียม-235 หนึ่งครั้งปลดปล่อยพลังงาน ${FISSION_MEV} MeV จงหาพลังงานทั้งหมดเมื่อยูเรเนียม-235 มวล ${grams} กรัม เกิดฟิชชันทั้งหมด ` +
          `กำหนดมวลต่อโมล ${U235_MOLAR.toFixed(2)} กรัม และ ${math(`N_A = ${TEN(AVOGADRO, 3)}`)} (${ASK.threeFigures})`,
        expected: energy,
        solution: {
          given: [`m = ${grams}\\ \\text{g}`, `E_1 = ${FISSION_MEV}\\ \\text{MeV}`],
          steps: [
            { labelTh: 'จำนวนนิวเคลียสยูเรเนียม-235', latex: `N = \\dfrac{(${grams})(${TEN(AVOGADRO)})}{${U235_MOLAR.toFixed(2)}} = ${TEN(nuclei)}` },
            { labelTh: 'พลังงานทั้งหมด', latex: `E = NE_1 = (${TEN(nuclei)})(${FISSION_MEV}\\ \\text{MeV}) = ${TEN(energy)}\\ \\text{MeV}` }
          ],
          answerLatex: `E = ${TEN(energy)}\\ \\text{MeV}`,
          notes: []
        }
      };
    }
  }),
  numericTemplate({
    id: 'N5', category: 'calculation', part: 'B',
    standard: Object.freeze({ milligrams: 100, percent: 0.2 }),
    grid: Object.freeze({ milligrams: [50, 150, 200, 250, 400], percent: [0.1, 0.3, 0.4, 0.5] }),
    provenanceTh: provenance('แบบฝึกหัด 20.3 ข้อ 5 (แก้ข้อความ: เดิมให้มวลหายไป 0.20% ซึ่งฟิชชันทำไม่ได้)', 'เปลี่ยนมวลเชื้อเพลิงและร้อยละที่เกิดฟิชชัน'),
    unitLabel: 'จูล (J)',
    build: ({ milligrams, percent }) => {
      const grams = (milligrams / 1000) * (percent / 100);
      const nuclei = nucleiInMass(grams, U235_MOLAR);
      const energy = joulesFromMeV(nuclei * FISSION_MEV);
      return {
        stemTh:
          `เชื้อเพลิงนิวเคลียร์มียูเรเนียม-235 มวล ${milligrams} มิลลิกรัม ถ้ายูเรเนียม-235 เกิดฟิชชันไปร้อยละ ${percent} ของมวลนี้ จะได้พลังงานกี่จูล ` +
          `กำหนดพลังงานต่อฟิชชันหนึ่งครั้ง ${FISSION_MEV} MeV มวลต่อโมล ${U235_MOLAR.toFixed(2)} กรัม ${math(`N_A = ${TEN(AVOGADRO)}`)} ` +
          `และ ${math(`1\\ \\text{eV} = ${TEN(ELEMENTARY_CHARGE_C, 4)}\\ \\text{J}`)} (${ASK.threeFigures})`,
        expected: energy,
        solution: {
          given: [`m_{\\text{U}} = ${milligrams}\\ \\text{mg}`, `\\text{fraction} = ${percent}\\%`],
          steps: [
            { labelTh: 'มวลยูเรเนียม-235 ที่เกิดฟิชชัน', latex: `m = (${milligrams}\\ \\text{mg})\\left(\\dfrac{${percent}}{100}\\right) = ${TEN(grams)}\\ \\text{g}` },
            { labelTh: 'จำนวนครั้งที่เกิดฟิชชัน', latex: `N = \\dfrac{mN_A}{M} = ${TEN(nuclei)}` },
            { labelTh: 'พลังงานทั้งหมด', latex: `E = N(${FISSION_MEV} \\times 10^{6})(${TEN(ELEMENTARY_CHARGE_C, 4)}) = ${TEN(energy)}\\ \\text{J}` }
          ],
          answerLatex: `E = ${TEN(energy)}\\ \\text{J}`,
          notes: [{ kind: 'info', textTh: `ถ้าใช้ค่าที่หนังสือเรียนกำหนด (น้ำมันเตา 1 ตันให้ความร้อน 8.4 × 10⁹ J) พลังงานนี้เท่ากับน้ำมันเตาประมาณ ${formatSignificant((energy / 8.4e9) * 1000, 3)} กิโลกรัม ค่าจริงของน้ำมันเตาประมาณ 4.04 × 10¹⁰ J ต่อตัน จึงใช้เพียงประมาณ ${formatSignificant((energy / 4.04e10) * 1000, 3)} กิโลกรัม` }]
        }
      };
    }
  }),
  numericTemplate({
    id: 'N6', category: 'calculation', part: 'C',
    standard: Object.freeze({ energy: 9.0e12 }),
    grid: Object.freeze({ energy: [1.8e12, 4.5e12, 2.7e13, 6.3e13, 8.1e13] }),
    provenanceTh: provenance('ปัญหาท้ายบทที่ 20 ข้อ 28', 'เปลี่ยนพลังงาน'),
    unitLabel: 'กรัม (g)',
    build: ({ energy }) => {
      const grams = massKgFromEnergy(energy) * 1000;
      return {
        stemTh:
          `ปฏิกิริยานิวเคลียร์ชุดหนึ่งปลดปล่อยพลังงานรวม ${math(`${TEN(energy, 2)}\\ \\text{J}`)} มวลลดลงกี่กรัม ` +
          `กำหนด ${math(`c = ${TEN(SPEED_OF_LIGHT, 4)}\\ \\text{m/s}`)} (${ASK.threeFigures})`,
        expected: grams,
        solution: {
          given: [`E = ${TEN(energy, 2)}\\ \\text{J}`],
          steps: [
            { labelTh: 'จาก E = (Δm)c²', latex: `\\Delta m = \\dfrac{E}{c^2} = \\dfrac{${TEN(energy, 2)}}{(${TEN(SPEED_OF_LIGHT, 4)})^2} = ${TEN(grams / 1000)}\\ \\text{kg}` },
            { labelTh: 'เปลี่ยนกิโลกรัมเป็นกรัม', latex: `\\Delta m = (${TEN(grams / 1000)}\\ \\text{kg})(1000\\ \\text{g/kg}) = ${TEN(grams)}\\ \\text{g}` }
          ],
          answerLatex: `\\Delta m = ${TEN(grams)}\\ \\text{g}`,
          notes: []
        }
      };
    }
  }),
  numericTemplate({
    id: 'N7', category: 'calculation', part: 'B',
    standard: Object.freeze({ power: 1000, defect: 0.025 }),
    grid: Object.freeze({ power: [200, 500, 2000, 4000, 5000], defect: [0.02, 0.022, 0.03, 0.18, 0.2] }),
    provenanceTh: provenance('ปัญหาท้ายบทที่ 20 ข้อ 30', 'เปลี่ยนกำลังและมวลที่ลดลงต่อครั้ง'),
    unitLabel: 'ครั้งต่อวินาที',
    build: ({ power, defect }) => {
      const perFission = energyFromMassKg(defect * KG_PER_U);
      const rate = reactionRate(power, perFission);
      return {
        stemTh:
          `ฟิชชันแต่ละครั้งของเชื้อเพลิงชนิดหนึ่งมีมวลลดลง ${defect} u จะต้องเกิดฟิชชันกี่ครั้งต่อวินาทีจึงได้กำลัง ${power} วัตต์ ` +
          `กำหนด ${math(`1\\ \\text{u} = ${TEN(KG_PER_U, 4)}\\ \\text{kg}`)} และ ${math(`c = ${TEN(SPEED_OF_LIGHT, 4)}\\ \\text{m/s}`)} (${ASK.threeFigures})`,
        expected: rate,
        solution: {
          given: [`\\Delta m = ${defect}\\ \\text{u}`, `P = ${power}\\ \\text{W}`],
          steps: [
            { labelTh: 'พลังงานต่อฟิชชันหนึ่งครั้ง', latex: `E_1 = (\\Delta m)c^2 = (${defect})(${TEN(KG_PER_U, 4)})(${TEN(SPEED_OF_LIGHT, 4)})^2 = ${TEN(perFission)}\\ \\text{J}` },
            { labelTh: 'จำนวนครั้งต่อวินาที', latex: `\\dfrac{n}{t} = \\dfrac{P}{E_1} = \\dfrac{${power}}{${TEN(perFission)}} = ${TEN(rate)}\\ \\text{s}^{-1}` }
          ],
          answerLatex: `\\dfrac{n}{t} = ${TEN(rate)}\\ \\text{s}^{-1}`,
          notes: []
        }
      };
    }
  }),
  numericTemplate({
    id: 'N8', category: 'calculation', part: 'D',
    standard: Object.freeze({ now: 16, measured: 13 }),
    grid: Object.freeze({ now: [16], measured: [11, 10, 9, 7, 6, 5] }),
    provenanceTh: provenance('ตัวอย่างการหาอายุที่ 2 หน้า 192', 'เปลี่ยนกัมมันตภาพที่วัดได้', MANUAL),
    unitLabel: 'ปี',
    build: ({ now, measured }) => {
      // The manual rounds the logarithm and then multiplies; the question prints the same value.
      const log = Number(Math.log(now / measured).toFixed(4));
      const age = (C14_HALF_LIFE_YEARS / LN2) * log;
      return {
        stemTh:
          `ไม้จากซากโบราณมีกัมมันตภาพของคาร์บอน-14 เท่ากับ ${measured} เบ็กเคอเรล ไม้ชนิดเดียวกันขณะมีชีวิตวัดได้ ${now} เบ็กเคอเรล ไม้นี้มีอายุประมาณกี่ปี ` +
          `กำหนดครึ่งชีวิตของคาร์บอน-14 เท่ากับ ${C14_HALF_LIFE_YEARS} ปี ${math(`\\ln 2 = ${LN2}`)} และ ${math(`\\ln\\dfrac{${now}}{${measured}} = ${log}`)} (${ASK.threeFigures})`,
        expected: age,
        expectedText: `${Math.round(age)} ปี`,
        solution: {
          given: [`A = ${measured}\\ \\text{Bq}`, `A_0 = ${now}\\ \\text{Bq}`, `T_{\\frac{1}{2}} = ${C14_HALF_LIFE_YEARS}\\ \\text{year}`],
          steps: [
            { labelTh: 'จาก A = A₀e^(−λt) และ λ = ln 2 / T½', latex: `t = \\dfrac{T_{\\frac{1}{2}}}{${LN2}}\\ln\\dfrac{A_0}{A}` },
            { labelTh: 'แทนค่า', latex: `t = \\dfrac{${C14_HALF_LIFE_YEARS}}{${LN2}}(${log}) = ${Math.round(age)}\\ \\text{year}` }
          ],
          answerLatex: `t = ${Math.round(age)}\\ \\text{year}`,
          notes: []
        }
      };
    }
  }),

  // ============================== Category 3 — application ==============================
  choiceTemplate({
    id: 'A1', category: 'application', part: 'E',
    provenanceTh: `PART E · ${BOOK} คำถามท้ายบทที่ 20 ข้อ 25 และรูป 20.41`,
    stemTh:
      'พบภาชนะโลหะในกองเศษเหล็กที่มีป้ายเตือนอันตรายจากรังสีระดับสูง (สัญลักษณ์ใบพัดรังสี คนวิ่ง และหัวกะโหลก) ควรทำอย่างไร',
    options: [
      { id: 'a', textTh: 'เปิดดูข้างในก่อนว่ามีอะไร ถ่ายภาพไว้เป็นหลักฐาน แล้วจึงแจ้งเจ้าหน้าที่ให้มารับ' },
      { id: 'b', textTh: 'รีบออกห่าง กันผู้อื่นไม่ให้เข้าใกล้ และแจ้งสำนักงานปรมาณูเพื่อสันติ' },
      { id: 'c', textTh: 'ย้ายไปเก็บในห้องที่ปิดมิดชิดเพื่อไม่ให้ผู้อื่นเข้าใกล้ แล้วจึงแจ้งเจ้าหน้าที่' },
      { id: 'd', textTh: 'ห่อด้วยกระดาษหลายชั้น แล้วนำไปส่งที่โรงพยาบาลซึ่งมีแผนกรังสีวิทยา' }
    ],
    correctOptionId: 'b',
    explanationTh:
      'สัญลักษณ์เตือนระดับสูงหมายถึงให้รีบออกห่างทันที ห้ามจับหรือเปิด แจ้งผู้ใหญ่หรือสำนักงานปรมาณูเพื่อสันติ (สายด่วน 1296) กรณีสมุทรปราการ พ.ศ. 2543 เกิดจากการนำส่วนหัวเครื่องฉายโคบอลต์-60 ออกมาและมีผู้ได้รับอันตรายถึงชีวิต'
  }),
  choiceTemplate({
    id: 'A2', category: 'application', part: 'D',
    provenanceTh: `PART D · ${BOOK} คำถามท้ายบทที่ 20 ข้อ 23`,
    stemTh: 'ไอโซโทปกัมมันตรังสีที่ฉีดเข้าร่างกายเพื่อตรวจวินิจฉัยควรมีสมบัติใด',
    options: [
      { id: 'a', textTh: 'ครึ่งชีวิตยาวหลายพันปี เพื่อให้ตรวจซ้ำได้โดยไม่ต้องฉีดใหม่' },
      { id: 'b', textTh: 'แผ่รังสีแอลฟาเข้มข้นมาก เพื่อให้เห็นชัด' },
      { id: 'c', textTh: 'ครึ่งชีวิตสั้นและอัตราการแผ่รังสีในระดับที่ไม่เป็นอันตราย' },
      { id: 'd', textTh: 'เป็นธาตุที่ร่างกายดูดซึมไม่ได้และขับออกไม่ได้' }
    ],
    correctOptionId: 'c',
    explanationTh:
      'ครึ่งชีวิตสั้น (ไม่กี่ชั่วโมงถึง 2–3 วัน) ทำให้สลายหมดเร็วไม่ตกค้าง และปริมาณรังสีต้องน้อยพอไม่เป็นอันตราย ส่วนรังสีแอลฟาทะลุผ่านร่างกายออกมาให้ตรวจวัดไม่ได้'
  }),
  numericTemplate({
    id: 'A3', category: 'application', part: 'C',
    standard: Object.freeze({ power: 3.9e26 }),
    grid: Object.freeze({ power: [1.3e26, 7.8e26, 1.2e27, 9.0e25, 5.0e28] }),
    provenanceTh: provenance('ปัญหาท้ายบทที่ 20 ข้อ 37', 'เปลี่ยนเป็นดาวฤกษ์สมมติที่แผ่พลังงานอัตราอื่น'),
    unitLabel: 'กิโลกรัมต่อวินาที',
    build: ({ power }) => {
      const rate = massKgFromEnergy(power);
      return {
        stemTh:
          `ดาวฤกษ์ดวงหนึ่งแผ่พลังงานจากฟิวชันวินาทีละ ${math(`${TEN(power)}\\ \\text{J}`)} มวลของดาวลดลงวินาทีละกี่กิโลกรัม ` +
          `กำหนด ${math(`c = ${TEN(SPEED_OF_LIGHT, 4)}\\ \\text{m/s}`)} (${ASK.threeFigures})`,
        expected: rate,
        solution: {
          given: [`\\dfrac{E}{t} = ${TEN(power)}\\ \\text{J/s}`],
          steps: [
            { labelTh: 'พลังงานที่แผ่ออกใน 1 วินาที', latex: `E = \\left(${TEN(power)}\\ \\text{J/s}\\right)(1\\ \\text{s}) = ${TEN(power)}\\ \\text{J}` },
            { labelTh: 'จาก E = (Δm)c² ต่อหนึ่งวินาที', latex: `\\dfrac{\\Delta m}{t} = \\dfrac{E/t}{c^2} = \\dfrac{${TEN(power)}}{(${TEN(SPEED_OF_LIGHT, 4)})^2} = ${TEN(rate)}\\ \\text{kg/s}` }
          ],
          answerLatex: `\\dfrac{\\Delta m}{t} = ${TEN(rate)}\\ \\text{kg/s}`,
          notes: []
        }
      };
    }
  }),
  numericTemplate({
    id: 'A4', category: 'application', part: 'B',
    standard: Object.freeze({ megawatts: 10, efficiency: 0.2 }),
    grid: Object.freeze({ megawatts: [5, 8, 15, 20, 30], efficiency: [0.25, 0.3, 0.33] }),
    provenanceTh: provenance('ปัญหาท้ายบทที่ 20 ข้อ 35', 'เปลี่ยนกำลังไฟฟ้าและประสิทธิภาพ'),
    unitLabel: 'กรัม (g)',
    build: ({ megawatts, efficiency }) => {
      const perFission = 3.3e-11;
      const perDay = reactionRate(megawatts * 1e6, perFission, efficiency) * SECONDS_PER_DAY;
      const molar = particleOf('Pu-239').mass;
      const grams = massOfNuclei(perDay, molar);
      return {
        stemTh:
          `โรงไฟฟ้านิวเคลียร์ผลิตไฟฟ้า ${megawatts} เมกะวัตต์ จากฟิชชันของพลูโทเนียม-239 ซึ่งให้พลังงานครั้งละ ${math('3.3 \\times 10^{-11}\\ \\text{J}')} ` +
          `และเปลี่ยนเป็นไฟฟ้าได้ร้อยละ ${Math.round(efficiency * 100)} ใน 1 วันใช้พลูโทเนียม-239 กี่กรัม กำหนดมวลต่อโมล ${molar.toFixed(2)} กรัม และ ${math(`N_A = ${TEN(AVOGADRO)}`)} (${ASK.threeFigures})`,
        expected: grams,
        solution: {
          given: [`P = ${megawatts}\\ \\text{MW}`, `\\eta = ${efficiency}`, 'E_1 = 3.3 \\times 10^{-11}\\ \\text{J}'],
          steps: [
            { labelTh: 'จำนวนฟิชชันใน 1 วัน', latex: `n = \\dfrac{Pt}{\\eta E_1} = \\dfrac{(${megawatts} \\times 10^{6})(${SECONDS_PER_DAY})}{(${efficiency})(3.3 \\times 10^{-11})} = ${TEN(perDay)}` },
            { labelTh: 'มวลพลูโทเนียม', latex: `m = \\dfrac{nM}{N_A} = \\dfrac{(${TEN(perDay)})(${molar.toFixed(2)})}{${TEN(AVOGADRO)}} = ${TEN(grams)}\\ \\text{g}` }
          ],
          answerLatex: `m = ${TEN(grams)}\\ \\text{g}`,
          notes: []
        }
      };
    }
  }),
  numericTemplate({
    id: 'A5', category: 'application', part: 'C',
    standard: Object.freeze({ kilograms: 1 }),
    grid: Object.freeze({ kilograms: [0.5, 2, 3, 4, 5] }),
    provenanceTh: provenance('ปัญหาท้ายบทที่ 20 ข้อ 32', 'เปลี่ยนมวลดิวเทอเรียม'),
    unitLabel: 'จูล (J)',
    build: ({ kilograms }) => {
      const d = particleOf('H-2').mass;
      const he = particleOf('He-4').mass;
      const defect = 2 * d - he;
      const reactions = nucleiInMass(kilograms * 1000, d) / 2;
      const energy = reactions * joulesFromMeV(defect * MEV_PER_U);
      return {
        stemTh:
          `ดิวเทอเรียมมวล ${kilograms} กิโลกรัม เกิดปฏิกิริยา ${math(`${particleLatex('H-2')} + ${particleLatex('H-2')} \\rightarrow ${particleLatex('He-4')}`)} ทั้งหมด จะได้พลังงานกี่จูล ` +
          `กำหนดมวล ดิวเทอเรียม ${d} u ฮีเลียม-4 ${he} u, 1 u เทียบเท่า ${MEV_PER_U} MeV, ${math(`N_A = ${TEN(AVOGADRO)}`)} และ ${math(`1\\ \\text{eV} = ${TEN(ELEMENTARY_CHARGE_C, 4)}\\ \\text{J}`)} (${ASK.threeFigures})`,
        expected: energy,
        solution: {
          given: [`m = ${kilograms}\\ \\text{kg}`],
          steps: [
            { labelTh: 'มวลที่ลดลงต่อปฏิกิริยา', latex: `\\Delta m = 2(${d}) - ${he} = ${u(defect)}` },
            { labelTh: 'จำนวนปฏิกิริยา (ใช้ดิวเทอเรียมครั้งละ 2 นิวเคลียส)', latex: `n = \\dfrac{1}{2}\\cdot\\dfrac{(${kilograms} \\times 10^{3})(${TEN(AVOGADRO)})}{${d}} = ${TEN(reactions)}` },
            { labelTh: 'พลังงานทั้งหมด', latex: `E = n(\\Delta m)(${MEV_PER_U}\\ \\text{MeV/u}) = ${TEN(energy)}\\ \\text{J}` }
          ],
          answerLatex: `E = ${TEN(energy)}\\ \\text{J}`,
          notes: []
        }
      };
    }
  })
]);

// ---------------------------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------------------------

const TEMPLATE_BY_ID = new Map(TEMPLATES.map((template) => [template.id, template]));

/** Strides that make the student number R modify the k-th generated parameter. */
const STUDENT_STRIDES = Object.freeze([1, 2, 3, 5]);

/** The ids of all templates in practice order (C1…C7, N1…N8, A1…A5). */
export const PRACTICE_TEMPLATE_IDS = Object.freeze(TEMPLATES.map((template) => template.id));

/**
 * @param {string} id
 * @returns {{ id: string, category: string, kind: 'concept'|'calculation', type: 'choice'|'numeric', part: string }}
 * @throws {RangeError} For an unknown id.
 */
export function describeTemplate(id) {
  const template = TEMPLATE_BY_ID.get(id);
  if (!template) throw new RangeError(`Unknown question template: "${id}"`);
  return Object.freeze({
    id: template.id,
    category: template.category,
    kind: template.kind,
    type: template.type,
    part: template.part
  });
}

/** @returns {ReturnType<typeof describeTemplate>[]} All 20 templates, in practice order. */
export function listTemplates() {
  return TEMPLATES.map((template) => describeTemplate(template.id));
}

/** The textbook answers, calculated once per template (never stored as a table in the source). */
const STANDARD_ANSWERS = new Map();
function standardAnswerOf(template) {
  if (!STANDARD_ANSWERS.has(template.id)) {
    STANDARD_ANSWERS.set(template.id, template.build({ ...template.standard }).expected);
  }
  return STANDARD_ANSWERS.get(template.id);
}

/** Relative tolerance of one question: its own value, or the ±3% default (decision R2-D03). */
const toleranceOf = (template) => template.tolerance ?? APP_CONFIG.numericAnswerTolerance;

/** True when the textbook answer would be accepted for these random parameters (it could be passed by memory). */
function acceptsStandardAnswer(template, params) {
  return isWithinRelativeTolerance(standardAnswerOf(template), template.build(params).expected, toleranceOf(template));
}

/**
 * Generate the random-mode parameters of one template for one attempt.
 * @param {typeof TEMPLATES[number]} template
 * @param {number} studentNumber - R, already validated.
 * @param {number} seed - Attempt seed B.
 * @returns {Record<string, number|string>}
 * @throws {QuestionGenerationError} When no candidate passes the safety check.
 */
function generateRandomParams(template, studentNumber, seed) {
  const keys = Object.keys(template.grid);
  const retries = ASSESSMENT_SETTINGS.maxGenerationRetries;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const random = createSeededRandom(hashSeed(seed, template.id, attempt));
    const params = {};
    keys.forEach((key, k) => {
      const values = template.grid[key];
      const base = randomIndex(random, values.length);
      params[key] = values[(base + studentNumber * STUDENT_STRIDES[k]) % values.length];
    });
    if (template.check(params) && !acceptsStandardAnswer(template, params)) return params;
  }
  throw new QuestionGenerationError(template.id, retries);
}

/**
 * A limit of the accepted range with three significant figures (or every digit before the decimal
 * point of a number below 10 000), rounded INWARDS: a limit shown to the learner is always accepted.
 * @param {number} value
 * @param {1|-1} inwards - +1 for the lower limit, -1 for the upper limit.
 */
function formatRangeLimit(value, inwards) {
  const exponent = Math.floor(Math.log10(value));
  const figures = exponent >= 3 && exponent < 4 ? 4 : 3;
  let shown = Number(value.toPrecision(figures));
  if (inwards * (shown - value) < -1e-9 * value) shown += inwards * 10 ** (exponent - figures + 1);
  return formatSignificant(shown, figures);
}

/** @returns {string} Accepted answer range, such as "3.43 – 3.64 กรัม (g)", or the exact value when every digit counts. */
function acceptedRangeText(expected, tolerance, unitLabel) {
  if (tolerance === 0) return String(expected);
  const low = formatRangeLimit(expected * (1 - tolerance), 1);
  const high = formatRangeLimit(expected * (1 + tolerance), -1);
  return `${low} – ${high} ${unitLabel}`;
}

/**
 * Build one question.
 * @param {string} templateId - One of PRACTICE_TEMPLATE_IDS.
 * @param {{ mode: 'standard'|'random', studentNumber?: number, seed?: number }} context
 *   `studentNumber` (1–40) and `seed` are required in random mode and ignored in standard mode.
 * @returns {Readonly<object>} A question, see the file header; numeric ones carry `expected`,
 *   `tolerance`, `unitLabel`, `expectedText`, `acceptedRangeText` and `solution`; choice ones carry
 *   `options` (display order), `correctOptionId` and `explanationTh`.
 * @throws {RangeError|TypeError|QuestionGenerationError}
 */
export function buildQuestion(templateId, { mode, studentNumber, seed } = {}) {
  const template = TEMPLATE_BY_ID.get(templateId);
  if (!template) throw new RangeError(`Unknown question template: "${templateId}"`);
  if (mode !== 'standard' && mode !== 'random') {
    throw new RangeError(`mode must be "standard" or "random" (received: ${String(mode)})`);
  }
  if (mode === 'random') {
    const { min, max } = ASSESSMENT_SETTINGS.studentNumberRange;
    if (!Number.isInteger(studentNumber) || studentNumber < min || studentNumber > max) {
      throw new RangeError(`studentNumber must be an integer from ${min} to ${max} (received: ${String(studentNumber)})`);
    }
    if (!Number.isInteger(seed)) throw new TypeError(`seed must be an integer (received: ${String(seed)})`);
  }

  const base = {
    id: template.id,
    category: template.category,
    kind: template.kind,
    type: template.type,
    part: template.part,
    mode
  };

  if (template.type === 'choice') {
    const options = mode === 'random'
      ? seededShuffle(template.options, createSeededRandom(hashSeed(seed, template.id, 'options')))
      : [...template.options];
    return Object.freeze({
      ...base,
      provenanceTh: template.provenanceTh,
      stemTh: template.stemTh,
      options: Object.freeze(options.map((option) => Object.freeze({ ...option }))),
      correctOptionId: template.correctOptionId,
      explanationTh: template.explanationTh,
      params: Object.freeze({})
    });
  }

  const params = mode === 'standard' ? { ...template.standard } : generateRandomParams(template, studentNumber, seed);
  const built = template.build(params);
  const tolerance = toleranceOf(template);
  const decimals = built.decimals;
  return Object.freeze({
    ...base,
    provenanceTh: template.provenanceTh({ mode }),
    stemTh: built.stemTh,
    unitLabel: template.unitLabel,
    expected: built.expected,
    tolerance,
    expectedText: built.expectedText ?? `${formatSignificant(built.expected, decimals)} ${template.unitLabel}`,
    acceptedRangeText: acceptedRangeText(built.expected, tolerance, template.unitLabel),
    solution: Object.freeze(built.solution),
    params: Object.freeze({ ...params })
  });
}

/**
 * The 20 practice questions in order (category 1, then 2, then 3).
 * @param {{ mode: 'standard'|'random', studentNumber?: number, seed?: number }} context
 * @returns {Readonly<object>[]}
 */
export function buildPracticePaper(context) {
  return PRACTICE_TEMPLATE_IDS.map((id) => buildQuestion(id, context));
}

/**
 * The questions of one practice exam: 3 concept + 2 calculation questions drawn from the bank with a
 * seeded shuffle, concept questions first. The numbers are generated in random mode.
 * @param {{ studentNumber: number, seed: number }} context
 * @returns {Readonly<object>[]} Exactly `examConceptQuestions + examCalculationQuestions` questions.
 */
export function buildExamPaper({ studentNumber, seed }) {
  const concept = TEMPLATES.filter((template) => template.kind === 'concept').map((template) => template.id);
  const calculation = TEMPLATES.filter((template) => template.kind === 'calculation').map((template) => template.id);
  const pick = (pool, label, count) =>
    seededShuffle(pool, createSeededRandom(hashSeed(seed, 'exam', label))).slice(0, count);

  const ids = [
    ...pick(concept, 'concept', ASSESSMENT_SETTINGS.examConceptQuestions),
    ...pick(calculation, 'calculation', ASSESSMENT_SETTINGS.examCalculationQuestions)
  ];
  return ids.map((id) => buildQuestion(id, { mode: 'random', studentNumber, seed }));
}
