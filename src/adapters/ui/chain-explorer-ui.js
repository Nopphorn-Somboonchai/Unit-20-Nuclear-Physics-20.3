/**
 * @file chain-explorer-ui.js
 * @description UI Adapter for SIM01 — the fission chain reaction. Binds `#sim01` in `index.html` to
 * `ChainExplorer`: moderator switch, control-rod slider, next generation, run all and reset.
 * It defines no physics. DOM is written with textContent / attributes only. There is no animation.
 */

import { CanvasRenderer } from '../canvas/canvas-renderer.js';
import { ChainPlotter } from '../canvas/chain-plotter.js';
import { ChainExplorer, ROD } from '../../application/chain-explorer.js';

export class ChainExplorerUIAdapter {
  /** @returns {ChainExplorer | null} The explorer, or null when `#sim01` is absent. */
  static init(root = document) {
    const host = root.getElementById('sim01');
    if (!host) return null;

    const canvas = host.querySelector('#sim01-canvas');
    const moderator = host.querySelector('#sim01-moderator');
    const moderatorLabel = host.querySelector('#sim01-moderator-label');
    const rod = host.querySelector('#sim01-rod');
    const rodLabel = host.querySelector('#sim01-rod-label');
    const stepButton = host.querySelector('#sim01-step');
    const description = host.querySelector('#sim01-description');

    rod.min = String(ROD.min);
    rod.max = String(ROD.max);
    rod.step = String(ROD.step);

    const showSnapshot = (snapshot) => {
      moderator.setAttribute('aria-pressed', String(snapshot.moderator));
      moderatorLabel.textContent = snapshot.moderator ? 'มีตัวหน่วงนิวตรอน' : 'ไม่มีตัวหน่วงนิวตรอน';
      rod.value = String(snapshot.rodPercent);
      rod.setAttribute('aria-valuetext', `ร้อยละ ${snapshot.rodPercent}`);
      rodLabel.textContent = `ร้อยละ ${snapshot.rodPercent}`;
      stepButton.disabled = snapshot.generation >= snapshot.maxGenerations;
      host.querySelectorAll('[data-sim01-value]').forEach((el) => {
        el.textContent = snapshot.text[el.dataset.sim01Value];
      });
      if (description.textContent !== snapshot.summaryTh) description.textContent = snapshot.summaryTh;
      canvas.setAttribute('aria-label', `กราฟจำนวนนิวตรอนในแต่ละรุ่น: ${snapshot.summaryTh}`);
    };

    let renderer = null;
    let plotter = null;
    try {
      renderer = new CanvasRenderer(canvas);
      plotter = new ChainPlotter(renderer);
    } catch (err) {
      console.warn('[ChainReaction] Canvas is not available; showing numbers only.', err);
    }

    const explorer = new ChainExplorer({ plotter, onUpdate: showSnapshot });
    if (renderer) renderer.onResize = () => explorer.render();

    moderator.addEventListener('click', () => explorer.toggleModerator());
    rod.addEventListener('input', () => explorer.setRod(Number(rod.value)));
    stepButton.addEventListener('click', () => explorer.step());
    host.querySelector('#sim01-run').addEventListener('click', () => explorer.runAll());
    host.querySelector('#sim01-reset').addEventListener('click', () => explorer.reset());

    return explorer;
  }
}
