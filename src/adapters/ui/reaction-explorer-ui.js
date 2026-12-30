/**
 * @file reaction-explorer-ui.js
 * @description UI Adapter for SIM02 — nuclear reactions and energy. Binds `#sim02` in `index.html`
 * to `ReactionExplorer`: the reaction chips and reset. It defines no physics. DOM is written with
 * textContent / attributes only; the equation is typeset by the KaTeX adapter.
 */

import { CanvasRenderer } from '../canvas/canvas-renderer.js';
import { ReactionPlotter } from '../canvas/reaction-plotter.js';
import { KaTeXAdapter } from '../formula/katex-adapter.js';
import { REACTION_CHOICES, ReactionExplorer } from '../../application/reaction-explorer.js';
import { buildNuclidePicker } from './nuclide-picker.js';

export class ReactionExplorerUIAdapter {
  /** @returns {ReactionExplorer | null} The explorer, or null when `#sim02` is absent. */
  static init(root = document) {
    const host = root.getElementById('sim02');
    if (!host) return null;

    const canvas = host.querySelector('#sim02-canvas');
    const equation = host.querySelector('#sim02-equation');
    const description = host.querySelector('#sim02-description');

    // Created before the explorer, whose constructor reports the first snapshot.
    const picker = buildNuclidePicker(host.querySelector('#sim02-reactions'), {
      name: 'sim02-reaction',
      choices: REACTION_CHOICES.map((choice) => ({ id: choice.id, element: choice.nameTh, A: null, nameTh: choice.nameTh, captionTh: '' })),
      onSelect: (id) => explorer.select(id)
    });

    let shownEquation = '';
    const showSnapshot = (snapshot) => {
      picker.select(snapshot.reactionId);
      if (shownEquation !== snapshot.equationLatex) {
        shownEquation = snapshot.equationLatex;
        KaTeXAdapter.render(shownEquation, equation, true);
      }
      host.querySelectorAll('[data-sim02-value]').forEach((el) => {
        el.textContent = snapshot.text[el.dataset.sim02Value];
      });
      if (description.textContent !== snapshot.summaryTh) description.textContent = snapshot.summaryTh;
      canvas.setAttribute('aria-label', `กราฟพลังงานต่อมวลของปฏิกิริยา: ${snapshot.summaryTh}`);
    };

    let renderer = null;
    let plotter = null;
    try {
      renderer = new CanvasRenderer(canvas);
      plotter = new ReactionPlotter(renderer);
    } catch (err) {
      console.warn('[ReactionExplorer] Canvas is not available; showing numbers only.', err);
    }

    const explorer = new ReactionExplorer({ plotter, onUpdate: showSnapshot });
    if (renderer) renderer.onResize = () => explorer.render();
    // The KaTeX script is deferred: typeset again once the page has loaded.
    if (typeof window !== 'undefined' && document.readyState !== 'complete') {
      window.addEventListener('load', () => KaTeXAdapter.render(shownEquation, equation, true));
    }

    host.querySelector('#sim02-reset').addEventListener('click', () => explorer.reset());
    return explorer;
  }
}
