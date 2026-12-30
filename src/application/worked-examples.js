/**
 * @file worked-examples.js
 * @description Application Service for the worked examples of sections 20.3–20.4. It calls the
 * Physics Domain and returns structured, render-ready data. No DOM, Canvas, storage or
 * rendering-engine code lives here (Architecture-Enforcement.md): every result shown to the learner
 * is computed from `src/physics/`, never hard-coded.
 *
 * Provenance
 *   - fission-u235 = example 20.10, p.165     - fusion-dt = example 20.11, p.172
 *   - c14-bone, c14-ship, c14-wood = carbon-14 dating examples 1–3 of the teacher manual, pp.191–193
 */

import { AVOGADRO, C14_HALF_LIFE_YEARS, LN2, MEV_PER_U } from '../shared/constants.js';
import { ageFromRatio, lambdaFromHalfLife } from '../physics/dating.js';
import { analyseReaction, getReaction, nucleiInMass, particleOf, sumOver } from '../physics/reactions.js';
import { particleLatex, quantityLatex, reactionLatex } from './nuclide-format.js';

const mass = (value) => `${value.toFixed(6)}\\ \\text{u}`;

/** "m(A) + 3 m(B)" written with numbers. */
const massSum = (list) => list
  .map(([id, count]) => `${count > 1 ? `${count}\\times ` : ''}${particleOf(id).mass.toFixed(6)}`)
  .join(' + ');

/** Steps shared by the two energy examples: mass before, mass after, Δm, energy. */
function energySteps(id) {
  const reaction = getReaction(id);
  const result = analyseReaction(id);
  return {
    result,
    given: [...new Set([...reaction.reactants, ...reaction.products].map(([particle]) => particle))]
      .map((particle) => `m(${particleLatex(particle)}) = ${mass(particleOf(particle).mass)}`),
    steps: [
      { labelTh: 'มวลรวมก่อนเกิดปฏิกิริยา', latex: `${massSum(reaction.reactants)} = ${mass(result.massBefore)}` },
      { labelTh: 'มวลรวมหลังเกิดปฏิกิริยา', latex: `${massSum(reaction.products)} = ${mass(sumOver(reaction.products, 'mass'))}` },
      { labelTh: 'มวลที่ลดลง', latex: `\\Delta m = ${result.massBefore.toFixed(6)} - ${result.massAfter.toFixed(6)} = ${mass(result.massDefect)}` },
      {
        labelTh: 'พลังงานจากมวลที่ลดลง ตามสมการ (20.11)',
        latex: `E = (\\Delta m)c^2 = (${mass(result.massDefect)})(${MEV_PER_U}\\ \\text{MeV/u}) = ${result.energyMeV.toFixed(2)}\\ \\text{MeV}`
      }
    ],
    answer: { ...result, latex: `E \\approx ${result.energyMeV.toFixed(2)}\\ \\text{MeV}` }
  };
}

function buildFission() {
  const data = energySteps('u235-ba-kr');
  return {
    titleTh: 'พลังงานจากฟิชชันของยูเรเนียม-235',
    problemTh: 'จงหาพลังงานนิวเคลียร์ที่ปลดปล่อยออกมาจากฟิชชันของยูเรเนียม-235 ตามปฏิกิริยานี้',
    given: [reactionLatex(getReaction('u235-ba-kr')), ...data.given],
    steps: data.steps,
    answer: data.answer,
    notes: [
      {
        kind: 'warning',
        textTh: 'หนังสือเรียนตอบ 173.20 MeV (ใช้มวลแบเรียม-141 เท่ากับ 140.914494 u) เว็บนี้ใช้มวลจากตารางของ NIST คือ 140.914403 u และ 1 u เทียบเท่า 931.494 MeV ได้ 173.28 MeV ต่างกันร้อยละ 0.05'
      }
    ]
  };
}

function buildFusion() {
  const data = energySteps('d-t');
  return {
    titleTh: 'พลังงานจากฟิวชันของดิวเทอเรียมกับทริเทียม',
    problemTh: 'จงหาพลังงานนิวเคลียร์ที่ปลดปล่อยออกมาจากฟิวชันตามปฏิกิริยานี้',
    given: [reactionLatex(getReaction('d-t')), ...data.given],
    steps: data.steps,
    answer: data.answer,
    notes: [{ kind: 'info', textTh: 'พลังงานต่อมวลตั้งต้นประมาณ 3.50 MeV ต่อ u มากกว่าฟิชชันในตัวอย่าง 20.10 (ประมาณ 0.73 MeV ต่อ u) ราว 4.8 เท่า' }]
  };
}

/** Manual example 1: age of a bone from the activity of its carbon. */
function buildBone() {
  const grams = 100;
  const molarMass = 12.011;
  const ratioAtDeath = 1.3e-12;
  const measured = 15;
  const carbon = nucleiInMass(grams, molarMass);
  const nuclei0 = carbon * ratioAtDeath;
  const lambdaPerSecond = lambdaFromHalfLife(C14_HALF_LIFE_YEARS * 3.156e7);
  const activity0 = lambdaPerSecond * nuclei0;
  const age = ageFromRatio(measured / activity0, C14_HALF_LIFE_YEARS);
  return {
    titleTh: 'อายุของเศษกระดูกสัตว์',
    problemTh:
      'เศษกระดูกมีคาร์บอน 100 กรัม วัดกัมมันตภาพของคาร์บอน-14 ได้ 15 เบ็กเคอเรล กระดูกชิ้นนี้มีอายุเท่าใด ' +
      'กำหนดให้ขณะสัตว์มีชีวิต อัตราส่วนคาร์บอน-14 ต่อคาร์บอน-12 เท่ากับ 1.3 × 10⁻¹² และ 1 ปี เท่ากับ 3.156 × 10⁷ วินาที',
    given: [`A = ${measured}\\ \\text{Bq}`, `\\dfrac{N(\\text{C-14})}{N(\\text{C-12})} = ${quantityLatex(ratioAtDeath, 2)}`, `T_{\\frac{1}{2}} = ${C14_HALF_LIFE_YEARS}\\ \\text{year}`],
    steps: [
      { labelTh: 'จำนวนอะตอมคาร์บอนใน 100 กรัม (มวลต่อโมลของคาร์บอนธรรมชาติ 12.011 กรัม)', latex: `N_{\\text{C}} = \\dfrac{(${grams})(${quantityLatex(AVOGADRO, 4)})}{${molarMass}} = ${quantityLatex(carbon, 4)}` },
      { labelTh: 'จำนวนคาร์บอน-14 ขณะสัตว์มีชีวิต', latex: `N_0 = (${quantityLatex(ratioAtDeath, 2)})N_{\\text{C}} = ${quantityLatex(nuclei0, 3)}` },
      { labelTh: 'ค่าคงตัวการสลาย', latex: `\\lambda = \\dfrac{${LN2}}{(${C14_HALF_LIFE_YEARS})(3.156 \\times 10^{7}\\ \\text{s})} = ${quantityLatex(lambdaPerSecond, 3, '\\text{s}^{-1}')}` },
      { labelTh: 'กัมมันตภาพขณะมีชีวิต', latex: `A_0 = \\lambda N_0 = ${activity0.toFixed(1)}\\ \\text{Bq}` },
      { labelTh: 'อายุ จาก A = A₀e^(−λt)', latex: `t = \\dfrac{1}{\\lambda}\\ln\\dfrac{A_0}{A} = \\dfrac{T_{\\frac{1}{2}}}{${LN2}}\\ln\\dfrac{${activity0.toFixed(1)}}{${measured}} \\approx ${Math.round(age / 100) * 100}\\ \\text{year}` }
    ],
    answer: { age, activity0, latex: `t \\approx ${quantityLatex(age, 2, '\\text{year}')}` },
    notes: [{ kind: 'warning', textTh: 'คู่มือครูตอบ 2962 ปี เพราะใช้มวลต่อโมล 14 กรัมกับคาร์บอนทั้งก้อน คาร์บอนเกือบทั้งหมดเป็นคาร์บอน-12 จึงต้องใช้ 12.011 กรัม' }]
  };
}

/** Manual example 2: age of the wood of an old boat. */
function buildShip() {
  const now = 16;
  const measured = 13;
  const age = ageFromRatio(measured / now, C14_HALF_LIFE_YEARS);
  return {
    titleTh: 'อายุของไม้จากซากเรือโบราณ',
    problemTh: 'ไม้จากเรือโบราณมีกัมมันตภาพของคาร์บอน-14 เท่ากับ 13 เบ็กเคอเรล ไม้ชนิดเดียวกันขณะมีชีวิตวัดได้ 16 เบ็กเคอเรล อายุของไม้เท่าใด',
    given: [`A = ${measured}\\ \\text{Bq}`, `A_0 = ${now}\\ \\text{Bq}`, `T_{\\frac{1}{2}} = ${C14_HALF_LIFE_YEARS}\\ \\text{year}`],
    steps: [
      { labelTh: 'จัดรูปสมการ A = A₀e^(−λt)', latex: 't = \\dfrac{1}{\\lambda}\\ln\\dfrac{A_0}{A} = \\dfrac{T_{\\frac{1}{2}}}{0.693}\\ln\\dfrac{A_0}{A}' },
      { labelTh: 'แทนค่า', latex: `t = \\dfrac{${C14_HALF_LIFE_YEARS}\\ \\text{year}}{${LN2}}\\ln\\dfrac{${now}}{${measured}} = ${Math.round(age)}\\ \\text{year}` }
    ],
    answer: { age, latex: `t \\approx ${Math.round(age)}\\ \\text{year}` },
    notes: []
  };
}

/** Manual example 3: 12.5% of the carbon-14 is left, that is three half-lives. */
function buildWood() {
  const ratio = 0.125;
  const age = ageFromRatio(ratio, C14_HALF_LIFE_YEARS);
  return {
    titleTh: 'อายุของเครื่องใช้ไม้เก่า',
    problemTh: 'อัตราส่วนคาร์บอน-14 ต่อคาร์บอน-12 ในเครื่องใช้ไม้เก่าเหลือร้อยละ 12.5 ของไม้ที่ยังมีชีวิต เครื่องใช้นี้มีอายุเท่าใด',
    given: ['\\dfrac{N}{N_0} = 12.5\\%', `T_{\\frac{1}{2}} = ${C14_HALF_LIFE_YEARS}\\ \\text{year}`],
    steps: [
      { labelTh: 'เขียนปริมาณที่เหลือในรูป 1/2ⁿ', latex: '\\dfrac{N}{N_0} = \\dfrac{12.5}{100} = \\dfrac{1}{8} = \\dfrac{1}{2^3} \\quad\\Rightarrow\\quad n = 3' },
      { labelTh: 'อายุเท่ากับ n เท่าของครึ่งชีวิต', latex: `t = nT_{\\frac{1}{2}} = 3(${C14_HALF_LIFE_YEARS}\\ \\text{year}) = ${age}\\ \\text{year}` }
    ],
    answer: { age, latex: `t = ${age}\\ \\text{year}` },
    notes: []
  };
}

const BUILDERS = Object.freeze({
  'fission-u235': buildFission,
  'fusion-dt': buildFusion,
  'c14-bone': buildBone,
  'c14-ship': buildShip,
  'c14-wood': buildWood
});

export const WORKED_EXAMPLE_IDS = Object.freeze(Object.keys(BUILDERS));

/** @throws {RangeError} For an unknown id. */
export function buildWorkedExample(id) {
  if (!Object.hasOwn(BUILDERS, id)) throw new RangeError(`Unknown worked example: "${String(id)}"`);
  return BUILDERS[id]();
}

