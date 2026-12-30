/**
 * @file dose-plotter.js
 * @description Canvas 2D plotter for INFO01: doses in mSv as horizontal bars on a logarithmic
 * scale. It only DRAWS the snapshot of `src/application/dose-explorer.js`. Every bar has its label
 * and value; the chosen one also has an outline.
 */

const COLORS = Object.freeze({
  background: '#090D16', panel: '#0f172a', panelBorder: '#1e293b', axis: '#cbd5e1', tick: '#94a3b8',
  title: '#67e8f9', selected: '#FFFFFF', grid: 'rgba(148, 163, 184, 0.18)'
});
const FONT_UI = 'Prompt, Sarabun, sans-serif';
const FONT_MONO = 'Fira Code, monospace';
const DECADES = Object.freeze(['0.01', '0.1', '1', '10', '100', '1,000', '10,000']);

export class DosePlotter {
  /** @param {import('./canvas-renderer.js').CanvasRenderer} renderer */
  constructor(renderer) {
    this.r = renderer;
  }

  render(snapshot) {
    const { width, height } = this.r;
    const compact = width < 480;
    const pad = compact ? 8 : 14;
    const left = pad + (compact ? 112 : 160);
    const right = width - pad - (compact ? 40 : 52);
    const top = pad + 36;
    const bottom = height - pad - 26;

    this.r.clear(COLORS.background);
    this.r.drawRoundedRect(pad, pad, width - 2 * pad, height - 2 * pad, 10, { fill: COLORS.panel, stroke: COLORS.panelBorder });
    this.r.drawLabel('ปริมาณรังสี (mSv) สเกลลอการิทึม', pad + 10, pad + 16, { font: `bold ${compact ? 11 : 12}px ${FONT_UI}`, color: COLORS.title, align: 'left' });

    // Label every decade, every second or every third one, so that "1,000" and "10,000" never touch.
    const every = right - left < 150 ? 3 : compact ? 2 : 1;
    DECADES.forEach((label, i) => {
      const x = left + ((right - left) * i) / (DECADES.length - 1);
      this.r.drawLine(x, top, x, bottom, COLORS.grid, 1);
      if (i % every === 0) this.r.drawLabel(label, x, bottom + 13, { font: `${compact ? 9 : 10}px ${FONT_MONO}`, color: COLORS.tick });
    });

    const slot = (bottom - top) / snapshot.bars.length;
    snapshot.bars.forEach((bar, i) => {
      const y = top + i * slot + slot / 2;
      const chosen = bar.id === snapshot.doseId;
      const thickness = Math.min(16, slot * 0.7);
      const length = Math.max(2, bar.fraction * (right - left));
      this.r.drawRoundedRect(left, y - thickness / 2, length, thickness, 3, { fill: bar.color, stroke: chosen ? COLORS.selected : null, lineWidth: 2.5 });
      this.r.drawLabel(bar.shortTh, pad + 6, y, { font: `${chosen ? 'bold ' : ''}${compact ? 9 : 11}px ${FONT_UI}`, color: chosen ? COLORS.selected : COLORS.axis, align: 'left' });
      this.r.drawLabel(bar.valueText, left + length + 5, y, { font: `${chosen ? 'bold ' : ''}${compact ? 9 : 10.5}px ${FONT_MONO}`, color: chosen ? COLORS.selected : COLORS.tick, align: 'left' });
    });
    this.r.drawLine(left, top, left, bottom, COLORS.axis, 1.2);
  }
}
