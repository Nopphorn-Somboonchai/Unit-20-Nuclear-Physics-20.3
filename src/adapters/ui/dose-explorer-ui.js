/**
 * @file dose-explorer-ui.js
 * @description UI Adapter for INFO01 — comparing radiation doses. Binds `#info01` in `index.html`
 * to `DoseExplorer`: one chip per dose in three groups and reset. It defines no physics. DOM is
 * written with textContent / attributes only.
 */

import { CanvasRenderer } from '../canvas/canvas-renderer.js';
import { DosePlotter } from '../canvas/dose-plotter.js';
import { DOSE_CHOICES, DoseExplorer } from '../../application/dose-explorer.js';
import { buildNuclidePicker } from './nuclide-picker.js';

export class DoseExplorerUIAdapter {
  /** @returns {DoseExplorer | null} The explorer, or null when `#info01` is absent. */
  static init(root = document) {
    const host = root.getElementById('info01');
    if (!host) return null;

    const canvas = host.querySelector('#info01-canvas');
    const description = host.querySelector('#info01-description');

    const pickers = ['activity', 'limit', 'effect'].map((group) => buildNuclidePicker(host.querySelector(`#info01-${group}`), {
      name: 'info01-dose',
      choices: DOSE_CHOICES.filter((choice) => choice.group === group)
        .map((choice) => ({ id: choice.id, element: choice.shortTh, A: null, nameTh: `${choice.shortTh} ${choice.mSv} mSv`, captionTh: `${choice.mSv}` })),
      onSelect: (id) => explorer.select(id)
    }));

    const showSnapshot = (snapshot) => {
      for (const picker of pickers) picker.select(snapshot.doseId);
      host.querySelectorAll('[data-info01-value]').forEach((el) => {
        el.textContent = snapshot.text[el.dataset.info01Value];
      });
      if (description.textContent !== snapshot.summaryTh) description.textContent = snapshot.summaryTh;
      canvas.setAttribute('aria-label', `กราฟเปรียบเทียบปริมาณรังสี: ${snapshot.summaryTh}`);
    };

    let renderer = null;
    let plotter = null;
    try {
      renderer = new CanvasRenderer(canvas);
      plotter = new DosePlotter(renderer);
    } catch (err) {
      console.warn('[DoseExplorer] Canvas is not available; showing text only.', err);
    }

    const explorer = new DoseExplorer({ plotter, onUpdate: showSnapshot });
    if (renderer) renderer.onResize = () => explorer.render();

    host.querySelector('#info01-reset').addEventListener('click', () => explorer.reset());
    return explorer;
  }
}
