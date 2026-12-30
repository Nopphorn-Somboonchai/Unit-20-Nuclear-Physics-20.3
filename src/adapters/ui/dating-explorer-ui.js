/**
 * @file dating-explorer-ui.js
 * @description UI Adapter for SIM03 — carbon-14 dating. Binds `#sim03` in `index.html` to
 * `DatingExplorer`: the manual's examples, a typed percentage, the time slider, clicking on the
 * graph and reset. It defines no physics. DOM is written with textContent / attributes only.
 */

import { CanvasRenderer } from '../canvas/canvas-renderer.js';
import { DecayCurvePlotter, halfLivesAt } from '../canvas/decay-curve-plotter.js';
import {
  DATING_PRESETS, DatingExplorer, MAX_HALF_LIVES, PERCENT, STEPS_PER_HALF_LIFE
} from '../../application/dating-explorer.js';
import { parseNumericAnswer } from '../../utils/numeric-answer.js';
import { buildNuclidePicker } from './nuclide-picker.js';

export class DatingExplorerUIAdapter {
  /** @returns {DatingExplorer | null} The explorer, or null when `#sim03` is absent. */
  static init(root = document) {
    const host = root.getElementById('sim03');
    if (!host) return null;

    const canvas = host.querySelector('#sim03-canvas');
    const slider = host.querySelector('#sim03-time');
    const timeLabel = host.querySelector('#sim03-time-label');
    const apply = host.querySelector('#sim03-apply');
    const input = host.querySelector('#sim03-percent');
    const error = host.querySelector('#sim03-error');
    const description = host.querySelector('#sim03-description');

    slider.min = '0';
    slider.max = String(MAX_HALF_LIVES * STEPS_PER_HALF_LIFE);
    slider.step = '1';

    const picker = buildNuclidePicker(host.querySelector('#sim03-presets'), {
      name: 'sim03-preset',
      choices: DATING_PRESETS.map((preset) => ({ id: preset.id, element: preset.nameTh, A: null, nameTh: preset.nameTh, captionTh: '' })),
      onSelect: (id) => {
        clearError();
        input.value = '';
        explorer.selectPreset(id);
      }
    });

    const clearError = () => {
      error.textContent = '';
      input.removeAttribute('aria-invalid');
    };

    const showSnapshot = (snapshot) => {
      picker.select(DATING_PRESETS.find((preset) => preset.ratio === snapshot.ratio)?.id ?? '');
      slider.value = String(snapshot.step);
      slider.setAttribute('aria-valuetext', snapshot.text.time);
      timeLabel.textContent = snapshot.text.age;
      host.querySelectorAll('[data-sim03-value]').forEach((el) => {
        el.textContent = snapshot.text[el.dataset.sim03Value];
      });
      if (description.textContent !== snapshot.summaryTh) description.textContent = snapshot.summaryTh;
      canvas.setAttribute('aria-label', `กราฟการสลายของคาร์บอน-14: ${snapshot.summaryTh}`);
    };

    let renderer = null;
    let plotter = null;
    try {
      renderer = new CanvasRenderer(canvas);
      plotter = new DecayCurvePlotter(renderer);
    } catch (err) {
      console.warn('[CarbonDating] Canvas is not available; showing numbers only.', err);
    }

    const explorer = new DatingExplorer({ plotter, onUpdate: showSnapshot });
    if (renderer) {
      renderer.onResize = () => explorer.render();
      canvas.addEventListener('click', (event) => {
        clearError();
        const box = canvas.getBoundingClientRect();
        const halfLives = halfLivesAt(plotter.size, MAX_HALF_LIVES, event.clientX - box.left);
        explorer.setStep(Math.round(halfLives * STEPS_PER_HALF_LIFE));
      });
    }

    slider.addEventListener('input', () => {
      clearError();
      explorer.setStep(Number(slider.value));
    });
    const applyPercent = () => {
      const parsed = parseNumericAnswer(input.value);
      if (!parsed.ok || parsed.value < PERCENT.min || parsed.value > PERCENT.max) {
        error.textContent = `กรอกร้อยละเป็นตัวเลขตั้งแต่ 0.1 ถึง 100`;
        input.setAttribute('aria-invalid', 'true');
        return;
      }
      clearError();
      explorer.setPercent(parsed.value);
    };
    apply.addEventListener('click', applyPercent);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') applyPercent();
    });
    host.querySelector('#sim03-reset').addEventListener('click', () => {
      clearError();
      input.value = '';
      explorer.reset();
    });

    return explorer;
  }
}
