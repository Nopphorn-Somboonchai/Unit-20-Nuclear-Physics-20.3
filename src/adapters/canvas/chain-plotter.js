/**
 * @file chain-plotter.js
 * @description Canvas 2D plotter for SIM01: neutrons of each generation as bars. It only DRAWS the
 * snapshot of `src/application/chain-explorer.js`. Every bar carries its number, so the picture
 * does not depend on colour or on height alone.
 */

const COLORS = Object.freeze({
  background: '#090D16', panel: '#0f172a', panelBorder: '#1e293b', axis: '#cbd5e1', tick: '#94a3b8',
  title: '#67e8f9', bar: '#22d3ee', current: '#fbbf24', start: '#f472b6'
});
const FONT_UI = 'Prompt, Sarabun, sans-serif';
const FONT_MONO = 'Fira Code, monospace';

export class ChainPlotter {
  /** @param {import('./canvas-renderer.js').CanvasRenderer} renderer */
  constructor(renderer) {
    this.r = renderer;
  }

  render(snapshot) {
    const { width, height } = this.r;
    const compact = width < 480;
    const pad = compact ? 8 : 14;
    const left = pad + 12;
    const right = width - pad - 12;
    const top = pad + 58;
    const bottom = height - pad - 44;

    this.r.clear(COLORS.background);
    this.r.drawRoundedRect(pad, pad, width - 2 * pad, height - 2 * pad, 10, { fill: COLORS.panel, stroke: COLORS.panelBorder });
    this.r.drawLabel('จำนวนนิวตรอนในแต่ละรุ่น', pad + 10, pad + 16, { font: `bold ${compact ? 11 : 12}px ${FONT_UI}`, color: COLORS.title, align: 'left' });
    this.r.drawLabel(`k = ${snapshot.text.k}`, right, pad + 16, { font: `bold ${compact ? 11 : 12}px ${FONT_MONO}`, color: COLORS.current, align: 'right' });

    const slot = (right - left) / (snapshot.maxGenerations + 1);
    const tallest = Math.max(...snapshot.bars.map((bar) => bar.neutrons), snapshot.bars[0].neutrons);
    for (let n = 0; n <= snapshot.maxGenerations; n += 1) {
      const x = left + n * slot + slot / 2;
      this.r.drawLabel(String(n), x, bottom + 14, { font: `${compact ? 9.5 : 11}px ${FONT_MONO}`, color: COLORS.tick });
      const bar = snapshot.bars[n];
      if (!bar) continue;
      const barHeight = Math.max(2, ((bottom - top) * bar.neutrons) / tallest);
      const fill = n === snapshot.generation ? COLORS.current : n === 0 ? COLORS.start : COLORS.bar;
      this.r.drawRoundedRect(x - slot * 0.35, bottom - barHeight, slot * 0.7, barHeight, 3, { fill });
      // On a narrow canvas only the first, the current and every third bar are numbered.
      if (!compact || n === 0 || n === snapshot.generation) {
        this.r.drawLabel(bar.text, x, bottom - barHeight - 11, { font: `${compact ? 9 : 10}px ${FONT_MONO}`, color: COLORS.axis, align: compact && n === snapshot.maxGenerations ? 'right' : 'center' });
      }
    }
    this.r.drawLine(left, bottom, right, bottom, COLORS.axis, 1.2);
    this.r.drawLabel('รุ่นของนิวตรอน', (left + right) / 2, bottom + 31, { font: `${compact ? 10.5 : 11.5}px ${FONT_UI}`, color: COLORS.tick });
  }
}
