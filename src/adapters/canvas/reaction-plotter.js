/**
 * @file reaction-plotter.js
 * @description Canvas 2D plotter for SIM02: energy per mass of every reaction as horizontal bars,
 * the chosen one marked by colour, outline and bold label. It only DRAWS the snapshot of
 * `src/application/reaction-explorer.js`.
 */

const COLORS = Object.freeze({
  background: '#090D16', panel: '#0f172a', panelBorder: '#1e293b', axis: '#cbd5e1', tick: '#94a3b8',
  title: '#67e8f9', fission: '#f472b6', fusion: '#22d3ee', transmutation: '#a78bfa', selected: '#fbbf24'
});
const FONT_UI = 'Prompt, Sarabun, sans-serif';
const FONT_MONO = 'Fira Code, monospace';

export class ReactionPlotter {
  /** @param {import('./canvas-renderer.js').CanvasRenderer} renderer */
  constructor(renderer) {
    this.r = renderer;
  }

  render(snapshot) {
    const { width, height } = this.r;
    const compact = width < 480;
    const pad = compact ? 8 : 14;
    const labelWidth = compact ? 92 : 130;
    const zero = pad + labelWidth + 24;
    const right = width - pad - (compact ? 40 : 52);
    const top = pad + 36;
    const bottom = height - pad - 20;

    this.r.clear(COLORS.background);
    this.r.drawRoundedRect(pad, pad, width - 2 * pad, height - 2 * pad, 10, { fill: COLORS.panel, stroke: COLORS.panelBorder });
    this.r.drawLabel('พลังงานต่อมวลตั้งต้น (MeV ต่อ u)', pad + 10, pad + 16, { font: `bold ${compact ? 11 : 12}px ${FONT_UI}`, color: COLORS.title, align: 'left' });

    const slot = (bottom - top) / snapshot.bars.length;
    const largest = Math.max(...snapshot.bars.map((bar) => bar.perU));
    snapshot.bars.forEach((bar, i) => {
      const y = top + i * slot + slot / 2;
      const chosen = bar.id === snapshot.reactionId;
      const thickness = Math.min(22, slot * 0.6);
      const length = (Math.abs(bar.perU) / largest) * (right - zero);
      // A negative value (energy taken in) is drawn to the left of the zero line.
      const x = bar.perU >= 0 ? zero : zero - Math.min(20, Math.max(4, length));
      const barWidth = bar.perU >= 0 ? Math.max(2, length) : zero - x;
      this.r.drawRoundedRect(x, y - thickness / 2, barWidth, thickness, 3, {
        fill: chosen ? COLORS.selected : COLORS[bar.type], stroke: chosen ? '#FFFFFF' : null, lineWidth: 2
      });
      this.r.drawLabel(bar.labelTh, pad + 8, y, { font: `${chosen ? 'bold ' : ''}${compact ? 10 : 11.5}px ${FONT_UI}`, color: chosen ? COLORS.selected : COLORS.axis, align: 'left' });
      this.r.drawLabel(bar.text, zero + Math.max(0, bar.perU >= 0 ? length : 0) + 6, y, { font: `${chosen ? 'bold ' : ''}${compact ? 10 : 11}px ${FONT_MONO}`, color: chosen ? COLORS.selected : COLORS.tick, align: 'left' });
    });
    this.r.drawLine(zero, top, zero, bottom, COLORS.axis, 1.2);
  }
}
