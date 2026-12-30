/**
 * @file physics.test.js
 * @description Unit tests of the Physics Domain and the worked examples of sections 20.3–20.4.
 * Expected values are computed here from their own literal masses and constants, or quoted from the
 * textbook, so they do not depend on the modules under test.
 * Run with: node tests/physics.test.js
 */

import { run, assert, assertClose, assertThrows } from './helpers/harness.js';
import { EXTRA_REACTIONS, PARTICLES, REACTIONS } from '../src/physics/reaction-data.js';
import {
  analyseReaction, energyFromMassKg, energyMeVFromMass, getReaction, joulesFromMeV, massKgFromEnergy,
  massOfNuclei, nucleiInMass, particleOf, reactionRate, solveUnknownProduct, thresholdKineticEnergyMeV
} from '../src/physics/reactions.js';
import { CHAIN_MODEL, chainGenerations, chainState, multiplicationFactor } from '../src/physics/chain-reaction.js';
import { ageFromRatio, lambdaFromHalfLife, remainingRatio } from '../src/physics/dating.js';
import { DOSES, getDose } from '../src/physics/dose-data.js';
import { buildWorkedExample, WORKED_EXAMPLE_IDS } from '../src/application/worked-examples.js';

const ALL = [...REACTIONS, ...EXTRA_REACTIONS];
const U = 931.494;

await run('Reactions — conservation and energy', {
  'every reaction keeps the sums of A and of Z'() {
    for (const { id } of ALL) {
      const r = analyseReaction(id);
      assert.equal(r.aBefore, r.aAfter, `${id}: A`);
      assert.equal(r.zBefore, r.zAfter, `${id}: Z`);
    }
  },
  'energies agree with a separate calculation from the NIST atomic masses'() {
    const n = 1.008665;
    const e = 0.000549;
    const expected = {
      'u235-ba-kr': 235.04393 + n - (140.914403 + 91.926173 + 3 * n),
      'd-t': 2.014102 + 3.016049 - (4.002603 + n),
      'd-d-he3': 2 * 2.014102 - (3.016029 + n),
      'd-d-t': 2 * 2.014102 - (3.016049 + 1.007825),
      'ne-ne': 2 * 19.99244 - 39.962591,
      'h-he': 4 * 1.007825 - (4.002603 + 4 * e),
      'alpha-n14': 14.003074 + 4.002603 - (16.999132 + 1.007825),
      'n14-d': 14.003074 + 2.014102 - (15.000109 + 1.007825)
    };
    for (const [id, defect] of Object.entries(expected)) {
      assertClose(analyseReaction(id).energyMeV, defect * U, 2e-4, id);
    }
  },
  'textbook and manual values'() {
    const near = (id, value) => assert.ok(Math.abs(analyseReaction(id).energyMeV - value) < 0.011, `${id}: ${analyseReaction(id).energyMeV}`);
    near('u235-ba-kr', 173.28); // textbook example 20.10 prints 173.20
    near('d-t', 17.59);         // example 20.11
    near('n14-d', 8.61);        // exercise 20.3 item 1
    near('ne-ne', 20.76);       // item 3
    near('h-he', 24.69);        // item 4 (the manual prints 25.7)
    near('alpha-n14', -1.19);
    near('pp-1', 0.42);
    near('pp-2', 5.49);
    near('pp-3', 12.86);
  },
  'threshold kinetic energy is above |Q| for the absorbing reaction and 0 for the others'() {
    const q = (16.999132 + 1.007825 - 14.003074 - 4.002603) * U;
    assertClose(thresholdKineticEnergyMeV('alpha-n14'), q * (1 + 4.002603 / 14.003074), 1e-6);
    assert.equal(thresholdKineticEnergyMeV('alpha-n14').toFixed(2), '1.53');
    assert.equal(thresholdKineticEnergyMeV('d-t'), 0);
  },
  'fusion of D and T gives more energy per mass than U-235 fission, though less per reaction'() {
    const fission = analyseReaction('u235-ba-kr');
    const fusion = analyseReaction('d-t');
    assert.ok(fusion.energyMeV < fission.energyMeV);
    assertClose(fusion.perU / fission.perU, 4.8, 0.02);
  },
  'mass, energy and counting helpers'() {
    assertClose(energyMeVFromMass(1), 931.494, 1e-9);
    assertClose(joulesFromMeV(1), 1.602e-13, 1e-3);
    assertClose(energyFromMassKg(1), 8.988e16, 1e-3);
    assertClose(massKgFromEnergy(9e16), 1.0014, 1e-3);
    assertClose(nucleiInMass(235.04393, 235.04393), 6.02214e23, 1e-6);
    assertClose(massOfNuclei(6.02214e23, 4), 4, 1e-6);
    assertClose(reactionRate(1000, 3.73e-12), 2.68e14, 2e-3);
    assertClose(reactionRate(100, 1, 0.5), 200, 1e-12);
  },
  'the unknown nucleus follows from A and Z; impossible equations are rejected'() {
    assert.deepEqual(solveUnknownProduct([{ A: 10, Z: 5 }, { A: 4, Z: 2 }], [{ A: 1, Z: 1 }]), { A: 13, Z: 6 });
    assertThrows(() => solveUnknownProduct([{ A: 1, Z: 1 }], [{ A: 4, Z: 2 }]), RangeError);
    assertThrows(() => getReaction('nope'), RangeError);
    assertThrows(() => particleOf('Xx-1'), RangeError);
    assertThrows(() => reactionRate(10, 1, 1.5), RangeError);
    assertThrows(() => nucleiInMass(-1, 235), RangeError);
    assertThrows(() => energyMeVFromMass(NaN), Error);
  },
  'the data are frozen and every reaction names known particles'() {
    assert.ok(Object.isFrozen(PARTICLES));
    for (const r of ALL) for (const [id] of [...r.reactants, ...r.products]) assert.equal(particleOf(id).id, id);
  }
});

await run('Chain reaction model (SIM01)', {
  'k = (1 − rod)·p·ν'() {
    assertClose(multiplicationFactor({ rodAbsorption: 0, moderator: true }), 2, 1e-12);
    assertClose(multiplicationFactor({ rodAbsorption: 0.5, moderator: true }), 1, 1e-12);
    assertClose(multiplicationFactor({ rodAbsorption: 0, moderator: false }), 0.75, 1e-12);
  },
  'generations multiply by k'() {
    const course = chainGenerations({ rodAbsorption: 0, moderator: true, generations: 10 });
    assert.equal(course.length, 11);
    assertClose(course[10].neutrons, 100 * 2 ** 10, 1e-12);
    assertClose(course[0].fissions, 80, 1e-12);
    assert.equal(CHAIN_MODEL.maxGenerations, 10);
  },
  'growing, steady and dying; bad input is rejected'() {
    assert.deepEqual([chainState(2), chainState(1), chainState(0.75)], ['growing', 'steady', 'dying']);
    assertThrows(() => multiplicationFactor({ rodAbsorption: 1.1, moderator: true }), RangeError);
    assertThrows(() => chainGenerations({ rodAbsorption: 0, moderator: true, generations: 11 }), RangeError);
  }
});

await run('Carbon-14 dating', {
  'whole halvings are exact'() {
    assert.equal(remainingRatio(17190, 5730), 0.125);
    assert.equal(ageFromRatio(0.125, 5730), 17190);
    assert.equal(ageFromRatio(1, 5730), 0);
    assertClose(lambdaFromHalfLife(5730), 0.693 / 5730, 1e-12);
  },
  '13 of 16 Bq gives about 1717 years'() {
    assertClose(ageFromRatio(13 / 16, 5730), (5730 / 0.693) * Math.log(16 / 13), 1e-12);
    assert.equal(Math.round(ageFromRatio(13 / 16, 5730)), 1717);
  },
  'a share above 1 or not positive is rejected'() {
    assertThrows(() => ageFromRatio(1.01, 5730), RangeError);
    assertThrows(() => ageFromRatio(0, 5730), RangeError);
    assertThrows(() => remainingRatio(-1, 5730), RangeError);
  }
});

await run('Dose data (INFO01)', {
  'limits and natural background'() {
    assert.equal(getDose('public').mSv, 1);
    assert.equal(getDose('worker').mSv, 20);
    assert.equal(getDose('worker-max').mSv, 50);
    assert.equal(getDose('natural').mSv, 2.2);
    assert.equal(getDose('xray').mSv, 0.1);
  },
  'effects of table 20.6, in rising order'() {
    assert.match(getDose('d250').noteTh, /ความเสี่ยงระยะยาว/, '250 mSv is not presented as free of long-term risk');
    assert.deepEqual(DOSES.filter((d) => d.group === 'effect').map((d) => d.mSv), [250, 500, 1000, 3000, 6000, 10000]);
  },
  'every dose names its source; unknown ids are rejected'() {
    for (const d of DOSES) assert.ok(d.sourceTh && d.noteTh && d.mSv > 0, d.id);
    assert.ok(Object.isFrozen(DOSES));
    assertThrows(() => getDose('zzz'), RangeError);
  }
});

await run('Worked examples', {
  'the answers'() {
    assert.equal(WORKED_EXAMPLE_IDS.length, 5);
    assertClose(buildWorkedExample('fission-u235').answer.energyMeV, 173.28, 1e-4);
    assertClose(buildWorkedExample('fusion-dt').answer.energyMeV, 17.59, 2e-4);
    assertClose(buildWorkedExample('c14-bone').answer.activity0, 25, 2e-3);
    assertClose(buildWorkedExample('c14-bone').answer.age, 4200, 0.01);
    assert.equal(Math.round(buildWorkedExample('c14-ship').answer.age), 1717);
    assert.equal(buildWorkedExample('c14-wood').answer.age, 17190);
  },
  'every example has a problem, given values, steps and an answer'() {
    for (const id of WORKED_EXAMPLE_IDS) {
      const e = buildWorkedExample(id);
      assert.ok(e.titleTh && e.problemTh && e.given.length && e.steps.length && e.answer.latex, id);
    }
    assertThrows(() => buildWorkedExample('radium-226'), RangeError);
  }
});
