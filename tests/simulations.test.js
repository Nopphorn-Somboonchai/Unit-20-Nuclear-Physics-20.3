/**
 * @file simulations.test.js
 * @description Tests of the services behind SIM01, SIM02, SIM03 and INFO01, and of their canvas
 * plotters with a recording renderer (no browser).
 * Run with: node tests/simulations.test.js
 */

import { run, assert, assertClose, assertThrows } from './helpers/harness.js';
import { ChainExplorer } from '../src/application/chain-explorer.js';
import { DEFAULT_REACTION_ID, REACTION_CHOICES, ReactionExplorer } from '../src/application/reaction-explorer.js';
import { DATING_PRESETS, DatingExplorer, PERCENT } from '../src/application/dating-explorer.js';
import { AXIS, axisFraction, DOSE_CHOICES, DoseExplorer } from '../src/application/dose-explorer.js';
import { ChainPlotter } from '../src/adapters/canvas/chain-plotter.js';
import { ReactionPlotter } from '../src/adapters/canvas/reaction-plotter.js';
import { DosePlotter } from '../src/adapters/canvas/dose-plotter.js';
import { DecayCurvePlotter, halfLivesAt } from '../src/adapters/canvas/decay-curve-plotter.js';

/** A renderer that records every text and refuses numbers that are not finite. */
function recorder(width, height) {
  const texts = [];
  const check = (args) => args.forEach((a) => { if (typeof a === 'number') assert.ok(Number.isFinite(a), `not a finite number: ${args}`); });
  const sink = (target) => new Proxy(target, {
    get: (t, p) => (p in t ? t[p] : (...args) => {
      check(args);
      if (p === 'drawLabel' || p === 'fillText') texts.push(String(args[0]));
      return { width: 10, addColorStop() {} };
    }),
    set: (t, p, v) => { t[p] = v; return true; }
  });
  return { renderer: sink({ width, height, ctx: sink({}) }), texts };
}
const draw = (Plotter, snapshot, width) => {
  const { renderer, texts } = recorder(width, 420);
  new Plotter(renderer).render(snapshot);
  return texts;
};

await run('SIM01 — chain reaction', {
  'starts moderated with k = 2 and grows to 102 400 neutrons in ten generations'() {
    const sim = new ChainExplorer();
    assert.equal(sim.getSnapshot().text.k, '2.00');
    sim.step();
    assert.equal(sim.getSnapshot().generation, 1);
    sim.runAll();
    sim.step();
    assert.equal(sim.getSnapshot().generation, 10);
    assert.equal(sim.getSnapshot().text.neutrons, '102,400 ตัว');
  },
  'rods at 50% make it steady; without a moderator it dies; a new setting restarts'() {
    const sim = new ChainExplorer();
    sim.runAll();
    sim.setRod(50);
    assert.deepEqual([sim.getSnapshot().generation, sim.getSnapshot().state], [0, 'steady']);
    sim.reset();
    sim.toggleModerator();
    assert.equal(sim.getSnapshot().state, 'dying');
    assertThrows(() => sim.setRod(55), RangeError);
    assertThrows(() => sim.setRod(110), RangeError);
  },
  'energy is the number of fissions times 173.28 MeV'() {
    const sim = new ChainExplorer();
    sim.step();
    assertClose(sim.getSnapshot().energyJ, 80 * 173.28 * 1.602e-13, 1e-3);
  },
  'the plotter draws every state at both widths'() {
    const sim = new ChainExplorer();
    for (const width of [300, 900]) assert.ok(draw(ChainPlotter, sim.getSnapshot(), width).length > 3);
    sim.setRod(100);
    sim.runAll();
    draw(ChainPlotter, sim.getSnapshot(), 300);
  }
});

await run('SIM02 — reactions and energy', {
  'every choice gives a balanced snapshot that can be drawn'() {
    const sim = new ReactionExplorer();
    assert.equal(sim.getSnapshot().reactionId, DEFAULT_REACTION_ID);
    for (const { id } of REACTION_CHOICES) {
      sim.select(id);
      const { text, equationLatex } = sim.getSnapshot();
      for (const sum of [text.aSum, text.zSum]) assert.match(sum, /^(\d+) → \1$/, `${id}: ${sum}`);
      assert.ok(equationLatex.includes('rightarrow'), id);
      for (const value of Object.values(text)) assert.doesNotMatch(value, /NaN|undefined/, id);
      draw(ReactionPlotter, sim.getSnapshot(), 300);
      draw(ReactionPlotter, sim.getSnapshot(), 900);
    }
    sim.reset();
    assert.equal(sim.getSnapshot().text.energy, '173.28 MeV');
    assertThrows(() => sim.select('nope'), RangeError);
  }
});

await run('SIM03 — carbon-14 dating', {
  'the three presets give the answers of the manual'() {
    const sim = new DatingExplorer();
    const ages = DATING_PRESETS.map((preset) => { sim.selectPreset(preset.id); return Math.round(sim.getSnapshot().age); });
    assert.deepEqual(ages, [1717, 5730, 17190]);
  },
  'typed percentages and slider steps'() {
    const sim = new DatingExplorer();
    sim.setPercent(25);
    assert.equal(sim.getSnapshot().age, 11460);
    sim.setStep(100);
    assert.equal(sim.getSnapshot().reliable, false);
    sim.setStep(0);
    assert.equal(sim.getSnapshot().age, 0);
    assertThrows(() => sim.setPercent(0), RangeError);
    assertThrows(() => sim.setPercent(101), RangeError);
    assertThrows(() => sim.setStep(101), RangeError);
    assertThrows(() => sim.selectPreset('x'), RangeError);
    sim.setPercent(PERCENT.min);
    assert.equal(sim.getSnapshot().age, 57300);
  },
  'the curve plotter draws it, and a click maps back to time'() {
    const sim = new DatingExplorer();
    for (const width of [300, 900]) assert.ok(draw(DecayCurvePlotter, sim.getSnapshot(), width).length > 5);
    const half = halfLivesAt({ width: 600, height: 420 }, 10, 300);
    assert.ok(half > 3 && half < 7, String(half));
  }
});

await run('INFO01 — doses', {
  'compares with natural background and the public limit'() {
    const sim = new DoseExplorer();
    assert.equal(sim.getSnapshot().text.value, '2.2 mSv');
    sim.select('d6000');
    assert.equal(sim.getSnapshot().text.natural, '2,727 เท่า');
    assert.equal(sim.getSnapshot().text.limit, '6,000 เท่า');
    assertThrows(() => sim.select('nope'), RangeError);
  },
  'every dose is on the logarithmic axis and can be drawn'() {
    const sim = new DoseExplorer();
    for (const { id, mSv } of DOSE_CHOICES) {
      assert.ok(mSv >= 10 ** AXIS.minLog && mSv <= 10 ** AXIS.maxLog, id);
      sim.select(id);
      draw(DosePlotter, sim.getSnapshot(), 300);
    }
    assert.equal(axisFraction(10 ** AXIS.minLog), 0);
    assert.equal(axisFraction(1e9), 1);
  },
  'on a narrow canvas only every third decade is labelled, so the labels do not touch'() {
    const narrow = draw(DosePlotter, new DoseExplorer().getSnapshot(), 300);
    assert.ok(narrow.includes('10,000') && !narrow.includes('100'));
    assert.ok(draw(DosePlotter, new DoseExplorer().getSnapshot(), 900).includes('100'));
  }
});
