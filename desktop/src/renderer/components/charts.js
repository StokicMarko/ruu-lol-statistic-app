// Tiny SVG chart helpers — return SVG strings to be inlined into the DOM.
// Kept dependency-free on purpose so the renderer stays a static HTML page.

import { escapeHtml } from './format.js';

const FG = '#e6edf3';
const DIM = '#8b949e';
const GRID = '#2a313c';
const ACCENT = '#d2691e';

// ---------- Line chart ---------------------------------------------------
//
// data: [{ label, value }]
//
export function lineChart(data, opts = {}) {
  const w = opts.width || 720;
  const h = opts.height || 220;
  const padL = 44, padR = 14, padT = 14, padB = 28;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;

  const values = data.map((d) => d.value);
  const max = Math.max(...values);
  const min = Math.min(...values);
  // Pad the y-range so the line never hugs the top/bottom edge.
  const range = (max - min) * 1.15 || 1;
  const yBase = min - (max - min) * 0.075;

  const points = data.map((d, i) => {
    const x = padL + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
    const y = padT + innerH - ((d.value - yBase) / range) * innerH;
    return { x, y, ...d };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const fillPath = `${linePath} L ${points.at(-1).x.toFixed(1)} ${padT + innerH} L ${points[0].x.toFixed(1)} ${padT + innerH} Z`;

  // 4 horizontal grid lines + y labels
  const ticks = 4;
  const grid = [];
  for (let i = 0; i <= ticks; i++) {
    const y = padT + (innerH * i) / ticks;
    const v = yBase + range * (1 - i / ticks);
    grid.push(`
      <line x1="${padL}" x2="${padL + innerW}" y1="${y}" y2="${y}" stroke="${GRID}" stroke-dasharray="2 4" />
      <text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="${DIM}" font-size="10">${formatShort(v)}</text>
    `);
  }

  // X labels (first, middle, last)
  const xLabelIdx = [0, Math.floor(data.length / 2), data.length - 1];
  const xLabels = xLabelIdx.map((i) => {
    const p = points[i];
    return `<text x="${p.x.toFixed(1)}" y="${padT + innerH + 16}" text-anchor="middle" fill="${DIM}" font-size="10">${escapeHtml(formatDayLabel(p.label))}</text>`;
  }).join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" class="chart line-chart" role="img" aria-label="${escapeHtml(opts.ariaLabel || 'Line chart')}">
      <defs>
        <linearGradient id="line-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%"  stop-color="${ACCENT}" stop-opacity="0.35" />
          <stop offset="100%" stop-color="${ACCENT}" stop-opacity="0"    />
        </linearGradient>
      </defs>
      ${grid.join('')}
      <path d="${fillPath}" fill="url(#line-fill)" />
      <path d="${linePath}" fill="none" stroke="${ACCENT}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
      ${points.map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="2.5" fill="${ACCENT}" />`).join('')}
      ${xLabels}
    </svg>
  `;
}

// ---------- Horizontal bar list ------------------------------------------
//
// rows: [{ label, leftHtml?, value, badge? }]
// max: optional, defaults to max(value)
//
export function horizontalBars(rows, opts = {}) {
  const max = opts.max || Math.max(...rows.map((r) => r.value));
  return `
    <ul class="hbars">
      ${rows
        .map((r) => {
          const pct = Math.round((r.value / max) * 1000) / 10;
          return `
            <li class="hbar">
              <div class="hbar-label">${r.leftHtml || escapeHtml(r.label)}</div>
              <div class="hbar-track"><div class="hbar-fill" style="width:${pct}%"></div></div>
              <div class="hbar-value">${escapeHtml(opts.format ? opts.format(r) : formatShort(r.value))}</div>
              ${r.badge ? `<div class="hbar-badge">${escapeHtml(r.badge)}</div>` : ''}
            </li>
          `;
        })
        .join('')}
    </ul>
  `;
}

// ---------- Donut chart --------------------------------------------------
//
// segments: [{ label, value, color? }]
//
export function donutChart(segments, opts = {}) {
  const size = opts.size || 180;
  const stroke = opts.stroke || 26;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const cx = size / 2;
  const cy = size / 2;
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const palette = ['#d2691e', '#e8a06b', '#5a8db8', '#7ba87e', '#b96b8a', '#9b87c4', '#c79854'];

  let offset = 0;
  const arcs = segments.map((s, i) => {
    const frac = s.value / total;
    const dash = c * frac;
    const gap = c - dash;
    const arc = `
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none"
        stroke="${s.color || palette[i % palette.length]}"
        stroke-width="${stroke}"
        stroke-dasharray="${dash.toFixed(2)} ${gap.toFixed(2)}"
        stroke-dashoffset="${(-offset).toFixed(2)}"
        transform="rotate(-90 ${cx} ${cy})" />
    `;
    offset += dash;
    return arc;
  });

  const legend = segments
    .map((s, i) => `
      <li>
        <span class="legend-dot" style="background:${s.color || palette[i % palette.length]}"></span>
        <span class="legend-label">${escapeHtml(s.label)}</span>
        <span class="legend-value">${s.value && total ? (Math.round((s.value / total) * 1000) / 10).toFixed(1) : '0.0'}%</span>
      </li>
    `)
    .join('');

  return `
    <div class="donut">
      <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${escapeHtml(opts.ariaLabel || 'Donut chart')}">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${GRID}" stroke-width="${stroke}" />
        ${arcs.join('')}
        ${opts.centerLabel ? `<text x="${cx}" y="${cy - 2}" text-anchor="middle" fill="${FG}" font-size="14" font-weight="600">${escapeHtml(opts.centerLabel)}</text>` : ''}
        ${opts.centerSubLabel ? `<text x="${cx}" y="${cy + 14}" text-anchor="middle" fill="${DIM}" font-size="10">${escapeHtml(opts.centerSubLabel)}</text>` : ''}
      </svg>
      <ul class="legend">${legend}</ul>
    </div>
  `;
}

// ---------- Stacked horizontal bar (single row, segmented) ---------------
//
// segments: [{ label, value, color? }]
//
export function stackedBar(segments, opts = {}) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const palette = [
    '#5a4332', '#8b5a3c', '#9aa0a6', '#f0b94c', '#5fa8d3',
    '#48b079', '#c084fc', '#a855f7', '#ef4444', '#fb923c',
  ];
  return `
    <div class="stacked">
      <div class="stacked-bar">
        ${segments
          .map((s, i) => {
            const pct = (s.value / total) * 100;
            return `<div class="stacked-seg" style="width:${pct}%; background:${s.color || palette[i % palette.length]}" title="${escapeHtml(s.label)} · ${pct.toFixed(2)}%"></div>`;
          })
          .join('')}
      </div>
      <ul class="stacked-legend">
        ${segments
          .map((s, i) => `
            <li>
              <span class="legend-dot" style="background:${s.color || palette[i % palette.length]}"></span>
              <span class="legend-label">${escapeHtml(s.label)}</span>
              <span class="legend-value">${escapeHtml((s.value).toFixed(2))}%</span>
            </li>
          `)
          .join('')}
      </ul>
    </div>
  `;
}

// ---------- Helpers ------------------------------------------------------
function formatDayLabel(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatShort(n) {
  if (n == null || Number.isNaN(n)) return '—';
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return (n / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1) + 'M';
  if (abs >= 1_000) return (n / 1_000).toFixed(abs >= 10_000 ? 0 : 1) + 'k';
  return Math.round(n).toString();
}
