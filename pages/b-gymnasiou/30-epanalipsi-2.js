import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';

// ============================================================================
// HELPER ΓΙΑ ΚΑΤΑΚΟΡΥΦΗ ΚΛΑΣΜΑΤΙΚΗ ΜΟΡΦΗ (inline-grid 3 γραμμών)
// ============================================================================
const fracHtml = (num, den, small = false) => {
  const sizeClass = small ? 'text-[0.8em]' : 'text-[0.86em]';
  return `<span class="inline-grid grid-rows-[1fr_auto_1fr] items-center justify-items-center whitespace-nowrap align-middle mx-0.5 font-mono leading-none ${sizeClass}"><span class="px-1 pb-0.5 leading-none">${num}</span><span aria-hidden="true" class="w-full h-[1.5px] bg-current my-[1px]"></span><span class="px-1 pt-0.5 leading-none">${den}</span></span>`;
};

// ============================================================================
// ΚΑΘΑΡΙΣΜΟΣ ΤΟΝΩΝ ΓΙΑ ΚΕΦΑΛΑΙΑ (Διατηρείται μόνο το Α')
// ============================================================================
function toCleanUppercase(str) {
  if (!str) return '';
  const parts = str.split(/(Α')/g);
  return parts
    .map((part) => {
      if (part === "Α'") return "Α'";
      return part.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
    })
    .join('');
}

// ============================================================================
// ΚΑΘΑΡΙΣΜΟΣ HTML ΓΙΑ JSON-LD SCHEMA (extractPlainText)
// ============================================================================
function extractPlainText(html) {
  if (!html) return '';
  return String(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

const shuffleArray = (array) => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[j], arr[i]] = [arr[i], arr[j]];
  }
  return arr;
};

// Εξασφαλίζει ΑΚΡΙΒΩΣ 4 διαφορετικές μοναδικές επιλογές
const makeUniqueOptions = (correct, wrongCandidates) => {
  const unique = new Set([String(correct)]);
  for (const opt of wrongCandidates) {
    if (opt !== undefined && opt !== null && String(opt).trim() !== '') {
      unique.add(String(opt));
    }
    if (unique.size === 4) break;
  }
  const hasDegree = String(correct).includes('°');
  let step = 1;
  while (unique.size < 4) {
    const baseNum = Number(String(correct).replace(/[^0-9.-]/g, '')) || 8;
    const candidate = hasDegree ? `${baseNum + step * 15}°` : `${baseNum + step * 2}`;
    unique.add(candidate);
    step++;
  }
  return shuffleArray(Array.from(unique).slice(0, 4));
};

// ============================================================================
// SVG ΔΙΑΓΡΑΜΜΑΤΑ ΔΕΔΟΜΕΝΩΝ (ΕΜΦΑΝΙΖΟΝΤΑΙ ΣΤΗΝ ΕΚΦΩΝΗΣΗ ΧΩΡΙΣ ΑΠΟΚΑΛΥΨΗ)
// ============================================================================
function buildNeutralTestSvg({ locale = 'el', caption = '' }) {
  const isEn = locale === 'en';
  const lbl = caption || (isEn ? 'Geometric check' : 'Γεωμετρικός έλεγχος');
  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 124" role="img" aria-label="${lbl}" class="w-full max-w-[340px] h-auto mx-auto block select-none font-mono">
        <circle cx="180" cy="58" r="28" fill="none" stroke="#475569" stroke-width="1.5" stroke-dasharray="4 3" />
        <line x1="152" y1="58" x2="208" y2="58" stroke="#38bdf8" stroke-width="1.8" />
        <line x1="180" y1="30" x2="180" y2="86" stroke="#38bdf8" stroke-width="1.8" />
        <circle cx="180" cy="58" r="4.2" fill="#f59e0b" />
        <text x="190" y="72" fill="#fde68a" font-size="10.5" font-weight="bold">O</text>
        <text x="180" y="112" fill="#cbd5e1" font-size="10" font-weight="bold" text-anchor="middle">${lbl}</text>
      </svg>
    </div>
  `;
}

function buildVectorSvg({ locale = 'el', startLbl = '', endLbl = '', caption = '' }) {
  const isEn = locale === 'en';
  const sL = startLbl || (isEn ? 'A' : 'Α');
  const eL = endLbl || (isEn ? 'B' : 'Β');
  const lbl = caption || (isEn ? `Vector ${sL}${eL}` : `Διάνυσμα ${sL}${eL}`);
  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 118" role="img" aria-label="${lbl}" class="w-full max-w-[340px] h-auto mx-auto block select-none font-mono">
        <defs>
          <marker id="rep2-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 8 3.5, 0 7" fill="#38bdf8" />
          </marker>
        </defs>
        <line x1="80" y1="54" x2="270" y2="54" stroke="#38bdf8" stroke-width="2.6" marker-end="url(#rep2-arrow)" />
        <circle cx="80" cy="54" r="4" fill="#f59e0b" />
        <text x="80" y="40" fill="#fde68a" font-size="11" font-weight="bold" text-anchor="middle">${sL}</text>
        <text x="276" y="40" fill="#7dd3fc" font-size="11" font-weight="bold" text-anchor="middle">${eL}</text>
        <text x="180" y="102" fill="#cbd5e1" font-size="10.5" font-weight="bold" text-anchor="middle">${lbl}</text>
      </svg>
    </div>
  `;
}

function buildAxisSymmetrySvg({ locale = 'el', caption = '' }) {
  const isEn = locale === 'en';
  const axisLbl = isEn ? 'e' : 'ε';
  const ptLbl = isEn ? 'A' : 'Α';
  const lbl =
    caption ||
    (isEn ? `Axis of symmetry ${axisLbl} and point ${ptLbl}` : `Άξονας συμμετρίας ${axisLbl} και σημείο ${ptLbl}`);

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 132" role="img" aria-label="${lbl}" class="w-full max-w-[340px] h-auto mx-auto block select-none font-mono">
        <line x1="180" y1="16" x2="180" y2="104" stroke="#f59e0b" stroke-width="2.4" stroke-dasharray="5 3" />
        <text x="190" y="26" fill="#fde68a" font-size="12" font-weight="bold">${axisLbl}</text>
        <circle cx="116" cy="60" r="4.5" fill="#38bdf8" />
        <text x="116" y="47" fill="#7dd3fc" font-size="11" font-weight="bold" text-anchor="middle">${ptLbl}</text>
        <text x="180" y="122" fill="#cbd5e1" font-size="10" font-weight="bold" text-anchor="middle">${lbl}</text>
      </svg>
    </div>
  `;
}

function buildTriangleDataSvg({ locale = 'el', caption = '' }) {
  const isEn = locale === 'en';
  const lblA = isEn ? 'A' : 'Α';
  const lblB = 'B';
  const lblC = isEn ? 'C' : 'Γ';
  const lbl = caption || (isEn ? `Triangle ${lblA}${lblB}${lblC}` : `Τρίγωνο ${lblA}${lblB}${lblC}`);

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 134" role="img" aria-label="${lbl}" class="w-full max-w-[340px] h-auto mx-auto block select-none font-mono">
        <polygon points="180,26 116,94 244,94" fill="#1e1b4b" fill-opacity="0.65" stroke="#38bdf8" stroke-width="2.2" />
        <text x="180" y="19" fill="#7dd3fc" font-size="11" font-weight="bold" text-anchor="middle">${lblA}</text>
        <text x="106" y="100" fill="#7dd3fc" font-size="11" font-weight="bold" text-anchor="end">${lblB}</text>
        <text x="254" y="100" fill="#7dd3fc" font-size="11" font-weight="bold" text-anchor="start">${lblC}</text>
        <text x="180" y="122" fill="#cbd5e1" font-size="10" font-weight="bold" text-anchor="middle">${lbl}</text>
      </svg>
    </div>
  `;
}

function buildParallelogramDataSvg({ locale = 'el', caption = '' }) {
  const isEn = locale === 'en';
  const lblA = isEn ? 'A' : 'Α';
  const lblB = 'B';
  const lblC = isEn ? 'C' : 'Γ';
  const lblD = isEn ? 'D' : 'Δ';
  const lbl = caption || (isEn ? 'Parallelogram ABCD' : 'Παραλληλόγραμμο ΑΒΓΔ');

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 132" role="img" aria-label="${lbl}" class="w-full max-w-[340px] h-auto mx-auto block select-none font-mono">
        <polygon points="108,32 228,32 256,92 136,92" fill="#1e1b4b" fill-opacity="0.65" stroke="#38bdf8" stroke-width="2.2" />
        <text x="100" y="28" fill="#7dd3fc" font-size="10.5" font-weight="bold" text-anchor="end">${lblA}</text>
        <text x="235" y="28" fill="#7dd3fc" font-size="10.5" font-weight="bold">${lblB}</text>
        <text x="263" y="98" fill="#7dd3fc" font-size="10.5" font-weight="bold">${lblC}</text>
        <text x="129" y="98" fill="#7dd3fc" font-size="10.5" font-weight="bold" text-anchor="end">${lblD}</text>
        <text x="180" y="120" fill="#cbd5e1" font-size="10" font-weight="bold" text-anchor="middle">${lbl}</text>
      </svg>
    </div>
  `;
}

function buildCartesianPointSvg({ locale = 'el', x = 2, y = 3, caption = '' }) {
  const ox = 180;
  const oy = 64;
  const px = ox + Math.max(-6, Math.min(6, x)) * 16;
  const py = oy - Math.max(-3, Math.min(3, y)) * 12;
  const lbl = caption || `(${x}, ${y})`;
  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 132" role="img" aria-label="${lbl}" class="w-full max-w-[340px] h-auto mx-auto block select-none font-mono">
        <line x1="60" y1="${oy}" x2="300" y2="${oy}" stroke="#475569" stroke-width="1.4" />
        <line x1="${ox}" y1="16" x2="${ox}" y2="108" stroke="#475569" stroke-width="1.4" />
        <circle cx="${px}" cy="${py}" r="4.5" fill="#38bdf8" />
        <text x="${px}" y="${py - 8}" fill="#7dd3fc" font-size="10.5" font-weight="bold" text-anchor="middle">(${x}, ${y})</text>
        <text x="180" y="124" fill="#cbd5e1" font-size="10" font-weight="bold" text-anchor="middle">${lbl}</text>
      </svg>
    </div>
  `;
}

function buildRotationCenterSvg({ locale = 'el', ptLbl = 'M', angleDeg = 60, caption = '' }) {
  const isEn = locale === 'en';
  const ox = 180;
  const oy = 64;
  const r = 38;
  const lbl = caption || (isEn ? `Center O • Angle ${angleDeg}°` : `Κέντρο Ο • Γωνία ${angleDeg}°`);
  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 128" role="img" aria-label="${lbl}" class="w-full max-w-[340px] h-auto mx-auto block select-none font-mono">
        <line x1="${ox - r}" y1="${oy}" x2="${ox}" y2="${oy}" stroke="#38bdf8" stroke-width="2.2" />
        <circle cx="${ox - r}" cy="${oy}" r="4" fill="#38bdf8" />
        <text x="${ox - r}" y="${oy - 9}" fill="#7dd3fc" font-size="10.5" font-weight="bold" text-anchor="middle">${ptLbl}</text>
        <circle cx="${ox}" cy="${oy}" r="4.2" fill="#f59e0b" />
        <text x="${ox}" y="${oy + 16}" fill="#fde68a" font-size="10.5" font-weight="bold" text-anchor="middle">O</text>
        <text x="180" y="118" fill="#cbd5e1" font-size="10" font-weight="bold" text-anchor="middle">${lbl}</text>
      </svg>
    </div>
  `;
}

function buildRegularPolySvg({ locale = 'el', sides = 6, caption = '' }) {
  const isEn = locale === 'en';
  const n = Math.max(3, Math.min(12, Number(sides) || 6));
  const cx = 180;
  const cy = 62;
  const r = 38;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
    pts.push(`${Number((cx + r * Math.cos(ang)).toFixed(1))},${Number((cy + r * Math.sin(ang)).toFixed(1))}`);
  }
  const lbl = caption || (isEn ? `Regular ${n}-gon` : `Κανονικό ${n}-γωνο`);
  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 128" role="img" aria-label="${lbl}" class="w-full max-w-[340px] h-auto mx-auto block select-none font-mono">
        <polygon points="${pts.join(' ')}" fill="#1e1b4b" fill-opacity="0.65" stroke="#38bdf8" stroke-width="2.1" />
        <text x="180" y="118" fill="#cbd5e1" font-size="10" font-weight="bold" text-anchor="middle">${lbl}</text>
      </svg>
    </div>
  `;
}

// ============================================================================
// SVG ΔΙΑΓΡΑΜΜΑΤΑ ΛΥΣΕΩΝ (ΕΜΦΑΝΙΖΟΝΤΑΙ ΜΟΝΟ ΜΕΤΑ ΤΗΝ ΥΠΟΒΟΛΗ)
// ============================================================================
function buildSolVectorSvg({ locale = 'el', opposite = false, footer = '' }) {
  const isEn = locale === 'en';
  const lblA = isEn ? 'A' : 'Α';
  const lblB = isEn ? 'B' : 'Β';
  const lblC = isEn ? 'C' : 'Γ';
  const lblD = isEn ? 'D' : 'Δ';
  const text =
    footer ||
    (opposite
      ? isEn
        ? 'Opposite vectors: equal magnitude, opposite sense'
        : 'Αντίθετα διανύσματα: ίσο μέτρο, αντίθετη φορά'
      : isEn
      ? 'Equal vectors: equal magnitude, same direction & sense'
      : 'Ίσα διανύσματα: ίσο μέτρο, ίδια διεύθυνση & φορά');

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 142" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        <defs>
          <marker id="sol-arr-blue" markerWidth="8" markerHeight="8" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 8 3.5, 0 7" fill="#38bdf8" />
          </marker>
          <marker id="sol-arr-green" markerWidth="8" markerHeight="8" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 8 3.5, 0 7" fill="#34d399" />
          </marker>
        </defs>
        <line x1="90" y1="40" x2="270" y2="40" stroke="#38bdf8" stroke-width="2.5" marker-end="url(#sol-arr-blue)" />
        <text x="90" y="27" fill="#7dd3fc" font-size="10.5" font-weight="bold" text-anchor="middle">${lblA}</text>
        <text x="275" y="27" fill="#7dd3fc" font-size="10.5" font-weight="bold" text-anchor="middle">${lblB}</text>

        ${
          opposite
            ? `<line x1="270" y1="82" x2="90" y2="82" stroke="#34d399" stroke-width="2.5" marker-end="url(#sol-arr-green)" />
               <text x="275" y="70" fill="#6ee7b7" font-size="10.5" font-weight="bold" text-anchor="middle">${lblB}</text>
               <text x="90" y="70" fill="#6ee7b7" font-size="10.5" font-weight="bold" text-anchor="middle">${lblA}</text>`
            : `<line x1="90" y1="82" x2="270" y2="82" stroke="#34d399" stroke-width="2.5" marker-end="url(#sol-arr-green)" />
               <text x="90" y="70" fill="#6ee7b7" font-size="10.5" font-weight="bold" text-anchor="middle">${lblD}</text>
               <text x="275" y="70" fill="#6ee7b7" font-size="10.5" font-weight="bold" text-anchor="middle">${lblC}</text>`
        }

        <text x="180" y="126" fill="#cbd5e1" font-size="10" font-weight="bold" text-anchor="middle">${text}</text>
      </svg>
    </div>
  `;
}

function buildSolAxisSymSvg({ locale = 'el', footer = '' }) {
  const isEn = locale === 'en';
  const axisLbl = isEn ? 'e' : 'ε';
  const ptLbl = isEn ? 'A' : 'Α';
  const imgLbl = isEn ? 'A′' : 'Α′';
  const text =
    footer ||
    (isEn
      ? `Axis ${axisLbl} is the perpendicular bisector of ${ptLbl}${imgLbl}`
      : `Ο άξονας ${axisLbl} είναι μεσοκάθετος του ${ptLbl}${imgLbl}`);

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 144" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        <line x1="180" y1="16" x2="180" y2="108" stroke="#f59e0b" stroke-width="2.4" stroke-dasharray="5 3" />
        <text x="190" y="25" fill="#fde68a" font-size="12" font-weight="bold">${axisLbl}</text>
        <line x1="112" y1="62" x2="248" y2="62" stroke="#34d399" stroke-width="2" />
        <rect x="180" y="52" width="10" height="10" fill="none" stroke="#f59e0b" stroke-width="1.4" />
        <circle cx="112" cy="62" r="4.5" fill="#38bdf8" />
        <text x="112" y="48" fill="#7dd3fc" font-size="11" font-weight="bold" text-anchor="middle">${ptLbl}</text>
        <circle cx="248" cy="62" r="4.5" fill="#34d399" />
        <text x="248" y="48" fill="#6ee7b7" font-size="11" font-weight="bold" text-anchor="middle">${imgLbl}</text>
        <text x="180" y="130" fill="#cbd5e1" font-size="10" font-weight="bold" text-anchor="middle">${text}</text>
      </svg>
    </div>
  `;
}

function buildSolTriangleShiftSvg({ locale = 'el', footer = '' }) {
  const isEn = locale === 'en';
  const lblA = isEn ? 'A' : 'Α';
  const lblB = 'B';
  const lblC = isEn ? 'C' : 'Γ';
  const text =
    footer ||
    (isEn
      ? 'Isometry: congruent triangles (equal sides & perimeter)'
      : 'Ισομετρία: ίσα τρίγωνα (ίσες πλευρές & περίμετρος)');

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 142" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        <polygon points="110,28 66,92 154,92" fill="#1e1b4b" fill-opacity="0.65" stroke="#38bdf8" stroke-width="2" />
        <text x="110" y="21" fill="#7dd3fc" font-size="10" font-weight="bold" text-anchor="middle">${lblA}</text>
        <text x="58" y="96" fill="#7dd3fc" font-size="10" font-weight="bold" text-anchor="end">${lblB}</text>
        <text x="160" y="96" fill="#7dd3fc" font-size="10" font-weight="bold">${lblC}</text>

        <line x1="158" y1="60" x2="202" y2="60" stroke="#f59e0b" stroke-width="2" stroke-dasharray="3 2" />
        <text x="180" y="52" fill="#fde68a" font-size="10" font-weight="bold" text-anchor="middle">u</text>

        <polygon points="250,28 206,92 294,92" fill="#064e3b" fill-opacity="0.55" stroke="#34d399" stroke-width="2" />
        <text x="250" y="21" fill="#6ee7b7" font-size="10" font-weight="bold" text-anchor="middle">${lblA}′</text>
        <text x="198" y="96" fill="#6ee7b7" font-size="10" font-weight="bold" text-anchor="end">${lblB}′</text>
        <text x="300" y="96" fill="#6ee7b7" font-size="10" font-weight="bold">${lblC}′</text>

        <text x="180" y="128" fill="#cbd5e1" font-size="10" font-weight="bold" text-anchor="middle">${text}</text>
      </svg>
    </div>
  `;
}

function buildSolCartesianShiftSvg({ x1 = 1, y1 = 2, x2 = 5, y2 = 5, footer = '' }) {
  const ox = 180;
  const oy = 68;
  const sx1 = ox + Math.max(-6, Math.min(6, x1)) * 14;
  const sy1 = oy - Math.max(-3, Math.min(3, y1)) * 11;
  const sx2 = ox + Math.max(-6, Math.min(6, x2)) * 14;
  const sy2 = oy - Math.max(-3, Math.min(3, y2)) * 11;
  const text = footer || `(${x1}, ${y1}) → (${x2}, ${y2})`;

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 144" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        <line x1="60" y1="${oy}" x2="300" y2="${oy}" stroke="#475569" stroke-width="1.4" />
        <line x1="${ox}" y1="16" x2="${ox}" y2="112" stroke="#475569" stroke-width="1.4" />
        <line x1="${sx1}" y1="${sy1}" x2="${sx2}" y2="${sy2}" stroke="#f59e0b" stroke-width="2" stroke-dasharray="3 2" />
        <circle cx="${sx1}" cy="${sy1}" r="4" fill="#38bdf8" />
        <text x="${sx1}" y="${sy1 - 8}" fill="#7dd3fc" font-size="9.5" font-weight="bold" text-anchor="middle">(${x1},${y1})</text>
        <circle cx="${sx2}" cy="${sy2}" r="4.5" fill="#34d399" />
        <text x="${sx2}" y="${sy2 - 8}" fill="#6ee7b7" font-size="9.5" font-weight="bold" text-anchor="middle">(${x2},${y2})</text>
        <text x="180" y="132" fill="#cbd5e1" font-size="10" font-weight="bold" text-anchor="middle">${text}</text>
      </svg>
    </div>
  `;
}

function buildSolRotationSvg({ locale = 'el', angleDeg = 60, footer = '' }) {
  const isEn = locale === 'en';
  const ox = 180;
  const oy = 74;
  const r = 42;
  const rad = (-Math.abs(angleDeg) * Math.PI) / 180;
  const ex = Number((ox + r * Math.cos(rad)).toFixed(1));
  const ey = Number((oy + r * Math.sin(rad)).toFixed(1));
  const text =
    footer ||
    (isEn ? `OM′ = OM • Rotation ${angleDeg}° around O` : `ΟΜ′ = ΟΜ • Στροφή ${angleDeg}° γύρω από Ο`);

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 148" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        <circle cx="${ox}" cy="${oy}" r="${r}" fill="none" stroke="#334155" stroke-width="1.4" stroke-dasharray="3 3" />
        <line x1="${ox}" y1="${oy}" x2="${ox + r}" y2="${oy}" stroke="#38bdf8" stroke-width="2.2" />
        <line x1="${ox}" y1="${oy}" x2="${ex}" y2="${ey}" stroke="#34d399" stroke-width="2.2" />
        <circle cx="${ox}" cy="${oy}" r="4.2" fill="#f59e0b" />
        <text x="${ox}" y="${oy + 16}" fill="#fde68a" font-size="10.5" font-weight="bold" text-anchor="middle">O</text>
        <circle cx="${ox + r}" cy="${oy}" r="4" fill="#38bdf8" />
        <text x="${ox + r + 9}" y="${oy + 4}" fill="#7dd3fc" font-size="10.5" font-weight="bold">M</text>
        <circle cx="${ex}" cy="${ey}" r="4" fill="#34d399" />
        <text x="${ex + 8}" y="${ey < 26 ? ey + 12 : ey - 5}" fill="#6ee7b7" font-size="10.5" font-weight="bold">M′</text>
        <text x="180" y="136" fill="#cbd5e1" font-size="10" font-weight="bold" text-anchor="middle">${text}</text>
      </svg>
    </div>
  `;
}

function buildSolParallelogramCenterSvg({ locale = 'el', footer = '' }) {
  const isEn = locale === 'en';
  const lblA = isEn ? 'A' : 'Α';
  const lblB = 'B';
  const lblC = isEn ? 'C' : 'Γ';
  const lblD = isEn ? 'D' : 'Δ';
  const text =
    footer ||
    (isEn
      ? 'Center of symmetry O = midpoint of diagonals AC & BD'
      : 'Κέντρο συμμετρίας Ο = τομή & μέσο διαγωνίων ΑΓ, ΒΔ');

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 144" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        <polygon points="108,30 228,30 256,94 136,94" fill="#064e3b" fill-opacity="0.5" stroke="#34d399" stroke-width="2.2" />
        <line x1="108" y1="30" x2="256" y2="94" stroke="#38bdf8" stroke-width="1.8" />
        <line x1="228" y1="30" x2="136" y2="94" stroke="#38bdf8" stroke-width="1.8" />
        <circle cx="182" cy="62" r="4.5" fill="#f59e0b" />
        <text x="182" y="52" fill="#fde68a" font-size="10.5" font-weight="bold" text-anchor="middle">O</text>
        <text x="100" y="26" fill="#6ee7b7" font-size="10" font-weight="bold" text-anchor="end">${lblA}</text>
        <text x="235" y="26" fill="#6ee7b7" font-size="10" font-weight="bold">${lblB}</text>
        <text x="263" y="100" fill="#6ee7b7" font-size="10" font-weight="bold">${lblC}</text>
        <text x="129" y="100" fill="#6ee7b7" font-size="10" font-weight="bold" text-anchor="end">${lblD}</text>
        <text x="180" y="130" fill="#cbd5e1" font-size="10" font-weight="bold" text-anchor="middle">${text}</text>
      </svg>
    </div>
  `;
}

function buildSolRegularPolySvg({ locale = 'el', sides = 6, footer = '' }) {
  const isEn = locale === 'en';
  const n = Math.max(3, Math.min(12, Number(sides) || 6));
  const cx = 180;
  const cy = 68;
  const r = 42;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
    pts.push(`${Number((cx + r * Math.cos(ang)).toFixed(1))},${Number((cy + r * Math.sin(ang)).toFixed(1))}`);
  }
  const text =
    footer ||
    (isEn
      ? `Order n = ${n} • Angle = 360° / ${n} = ${Math.round(360 / n)}°`
      : `Τάξη n = ${n} • Γωνία = 360° / ${n} = ${Math.round(360 / n)}°`);

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 144" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        <polygon points="${pts.join(' ')}" fill="#064e3b" fill-opacity="0.55" stroke="#34d399" stroke-width="2.2" />
        <circle cx="${cx}" cy="${cy}" r="4" fill="#f59e0b" />
        <text x="180" y="130" fill="#cbd5e1" font-size="10" font-weight="bold" text-anchor="middle">${text}</text>
      </svg>
    </div>
  `;
}

// ============================================================================
// ΣΥΓΚΕΝΤΡΩΤΙΚΟ ΑΝΤΙΚΕΙΜΕΝΟ I18N (el / en)
// ============================================================================
const I18N = {
  el: {
    pageTitle: "Επαναληπτικές Ασκήσεις Κεφαλαίων 04–09: Διανύσματα & Μετασχηματισμοί | Β' Γυμνασίου",
    pageDesc:
      "18 επιλεγμένες επαναληπτικές ασκήσεις και προβλήματα στα Κεφάλαια 04, 05, 06, 07, 08 και 09 της Β' Γυμνασίου (Διανύσματα, Ισομετρία, Αξονική Συμμετρία, Παράλληλη Μεταφορά, Καρτεσιανό Σύστημα, Στροφή, Στροφή 180° & Πλακοστρώσεις).",
    navGrade: "Β' Γυμνασίου",
    backToGradeBtn: 'ΚΕΦΑΛΑΙΑ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Επανάληψη Κεφαλαίων 04–09',
    bannerBadge: "ΕΠΑΝΑΛΗΨΗ 02 • ΚΕΦΑΛΑΙΑ 04–09 • Β' ΓΥΜΝΑΣΙΟΥ",
    bannerTitle: 'Επαναληπτικό Τεστ: Διανύσματα, Μετασχηματισμοί, Στροφή & Πλακοστρώσεις',
    bannerSubtitle:
      'Επίλυσε τις 12 ασκήσεις (2 ανά κεφάλαιο 04–09) και τα 6 προβλήματα (1 ανά κεφάλαιο 04–09). Στο τέλος πάτησε «ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ» για βαθμολογία και αναλυτικές λύσεις με σχήματα.',
    problemBadge: 'ΠΡΟΒΛΗΜΑ',
    inputPlaceholder: 'Γράψε την απάντηση...',
    btnSubmit: 'ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ',
    btnNewExercises: 'ΝΕΕΣ ΑΣΚΗΣΕΙΣ',
    btnRetry: 'ΕΠΑΝΑΛΗΨΗ',
    btnCheck: 'ΕΛΕΓΧΟΣ',
    finalScore: 'ΤΕΛΙΚΟ ΣΚΟΡ',
    progress: 'ΠΡΟΟΔΟΣ',
    successRate: 'ΕΠΙΤΥΧΙΑ',
    correctBadge: 'ΣΩΣΤΟ',
    wrongBadge: 'ΛΑΘΟΣ',
    correctAnswerLabel: 'ΣΩΣΤΗ ΑΠΑΝΤΗΣΗ:',
    schemaDefaultExplanation: 'Αναλυτική επαναληπτική λύση στα Κεφάλαια 04–09 της Β Γυμνασίου.',
  },
  en: {
    pageTitle: 'Review Exercises Chapters 04–09: Vectors & Transformations | Grade 8',
    pageDesc:
      '18 selected review exercises and problems covering Chapters 04, 05, 06, 07, 08, and 09 for Grade 8 (Vectors, Isometry, Axial Symmetry, Translation, Cartesian System, Rotation, 180° Rotation & Tessellations).',
    navGrade: 'Grade 8',
    backToGradeBtn: 'CHAPTERS',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Review Chapters 04–09',
    bannerBadge: 'REVIEW 02 • CHAPTERS 04–09 • 8TH GRADE',
    bannerTitle: 'Review Test: Vectors, Transformations, Rotation & Tessellations',
    bannerSubtitle:
      'Solve the 12 exercises (2 per chapter 04–09) and 6 word problems (1 per chapter 04–09). Click "CHECK ANSWERS" at the end for your score and step-by-step solutions with diagrams.',
    problemBadge: 'PROBLEM',
    inputPlaceholder: 'Enter your answer...',
    btnSubmit: 'CHECK ANSWERS',
    btnNewExercises: 'NEW EXERCISES',
    btnRetry: 'RETRY',
    btnCheck: 'CHECK',
    finalScore: 'FINAL SCORE',
    progress: 'PROGRESS',
    successRate: 'SUCCESS',
    correctBadge: 'CORRECT',
    wrongBadge: 'WRONG',
    correctAnswerLabel: 'CORRECT ANSWER:',
    schemaDefaultExplanation: 'Step-by-step review solution for Chapters 04–09 of Grade 8.',
  },
};

// ============================================================================
// 12 ΔΕΞΑΜΕΝΕΣ ΑΣΚΗΣΕΩΝ (2 ΑΝΑ ΚΕΦΑΛΑΙΟ 04–09) — 10 ΕΚΔΟΧΕΣ Η ΚΑΘΕΜΙΑ
// ============================================================================

// [ΚΕΦ. 04 - Άσκηση 1] Μονόμετρα vs Διανυσματικά Μεγέθη & Χαρακτηριστικά Διανύσματος (10 MCQ)
const POOL_04_A1_MCQ = [
  {
    elQ: 'Ποιο από τα παρακάτω μεγέθη είναι <strong>διανυσματικό</strong>;',
    enQ: 'Which of the following quantities is a <strong>vector quantity</strong>?',
    elAns: 'Η ταχύτητα ενός αυτοκινήτου',
    enAns: 'The velocity of a car',
    elWrong: ['Η μάζα ενός σώματος', 'Η θερμοκρασία δωματίου', 'Το εμβαδόν ενός τετραγώνου'],
    enWrong: ['The mass of an object', 'Room temperature', 'The area of a square'],
    showVec: false,
    opp: false,
  },
  {
    elQ: 'Ποιο από τα παρακάτω μεγέθη είναι <strong>μονόμετρο</strong>;',
    enQ: 'Which of the following quantities is a <strong>scalar quantity</strong>?',
    elAns: 'Ο χρόνος διάρκειας ενός αγώνα',
    enAns: 'The duration of a race',
    elWrong: ['Η δύναμη που ασκείται σε σώμα', 'Η μετατόπιση ενός πλοίου', 'Η ταχύτητα ανέμου'],
    enWrong: ['Force applied on a body', 'Displacement of a ship', 'Wind velocity'],
    showVec: false,
    opp: false,
  },
  {
    elQ: 'Ποια είναι τα <strong>τρία χαρακτηριστικά</strong> ενός μη μηδενικού διανύσματος;',
    enQ: 'What are the <strong>three characteristics</strong> of a non-zero vector?',
    elAns: 'Μέτρο, διεύθυνση και φορά',
    enAns: 'Magnitude, direction, and sense',
    elWrong: ['Μήκος, πλάτος και ύψος', 'Εμβαδόν, περίμετρος και γωνία', 'Κέντρο, ακτίνα και χορδή'],
    enWrong: ['Length, width, and height', 'Area, perimeter, and angle', 'Center, radius, and chord'],
    showVec: true,
    opp: false,
    vecCaptionEl: 'Διάνυσμα ΑΒ',
    vecCaptionEn: 'Vector AB',
  },
  {
    elQ: 'Πότε δύο μη μηδενικά διανύσματα ονομάζονται <strong>ίσα</strong>;',
    enQ: 'When are two non-zero vectors called <strong>equal</strong>?',
    elAns: 'Όταν έχουν ίσο μέτρο, ίδια διεύθυνση και ίδια φορά',
    enAns: 'When they have equal magnitude, same direction, and same sense',
    elWrong: ['Όταν έχουν μόνο ίσο μέτρο', 'Όταν έχουν αντίθετη φορά', 'Όταν είναι κάθετα'],
    enWrong: ['When they only have equal length', 'When they have opposite sense', 'When they are perpendicular'],
    showVec: true,
    opp: false,
    vecCaptionEl: 'Διάνυσμα ΑΒ',
    vecCaptionEn: 'Vector AB',
  },
  {
    elQ: 'Πότε δύο μη μηδενικά διανύσματα ονομάζονται <strong>αντίθετα</strong>;',
    enQ: 'When are two non-zero vectors called <strong>opposite</strong>?',
    elAns: 'Όταν έχουν ίσο μέτρο, ίδια διεύθυνση και αντίθετη φορά',
    enAns: 'When they have equal magnitude, same direction, and opposite sense',
    elWrong: ['Όταν έχουν διαφορετικό μέτρο', 'Όταν σχηματίζουν γωνία 90°', 'Όταν έχουν ίδια φορά'],
    enWrong: ['When they have different lengths', 'When they form a 90° angle', 'When they have the same sense'],
    showVec: true,
    opp: true,
    vecCaptionEl: 'Διάνυσμα ΑΒ',
    vecCaptionEn: 'Vector AB',
  },
].concat(
  [3, 5, 7, 9, 11].map((m) => ({
    elQ: `Ένα διάνυσμα ΑΒ έχει μέτρο <strong>${m} cm</strong>. Πόσο είναι το μέτρο του αντίθετου διανύσματος ΒΑ;`,
    enQ: `Vector AB has magnitude <strong>${m} cm</strong>. What is the magnitude of the opposite vector BA?`,
    elAns: `${m} cm`,
    enAns: `${m} cm`,
    elWrong: [`−${m} cm`, `${2 * m} cm`, '0 cm'],
    enWrong: [`−${m} cm`, `${2 * m} cm`, '0 cm'],
    showVec: true,
    opp: true,
    vecCaptionEl: `Διάνυσμα ΑΒ • |ΑΒ| = ${m} cm`,
    vecCaptionEn: `Vector AB • |AB| = ${m} cm`,
  }))
).map((item) => (locale) => {
  const isEn = locale === 'en';
  const correct = isEn ? item.enAns : item.elAns;
  const wrong = isEn ? item.enWrong : item.elWrong;
  const diagram = item.showVec
    ? buildVectorSvg({ locale, caption: isEn ? item.vecCaptionEn : item.vecCaptionEl })
    : buildNeutralTestSvg({
        locale,
        caption: isEn ? 'Scalar vs. vector quantity' : 'Μονόμετρο ή διανυσματικό μέγεθος',
      });
  return {
    type: 'mcq',
    topic: isEn ? 'CH. 04 • VECTORS' : 'ΚΕΦ. 04 • ΔΙΑΝΥΣΜΑΤΑ',
    question: `${isEn ? item.enQ : item.elQ}${diagram}`,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">${isEn ? 'Answer:' : 'Απάντηση:'}</div><div><strong>${correct}</strong>.</div>${buildSolVectorSvg({ locale, opposite: item.opp })}</div>`,
  };
});

// [ΚΕΦ. 04 - Άσκηση 2] Μέτρο Ίσων / Αντίθετων Διανυσμάτων σε Παραλληλόγραμμο (10 Input)
const POOL_04_A2_INPUT = [4, 5, 6, 7, 8, 9, 10, 12, 14, 15].map((len) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΚΕΦ. 04 • ΜΕΤΡΟ ΔΙΑΝΥΣΜΑΤΟΣ' : 'CH. 04 • VECTOR MAGNITUDE',
    question:
      locale === 'el'
        ? `Στο παραλληλόγραμμο ΑΒΓΔ η πλευρά ΑΒ έχει μήκος <strong>${numFmt(len)} cm</strong>. Πόσα cm είναι το μέτρο του ίσου διανύσματος <strong>ΔΓ</strong>;${buildParallelogramDataSvg({ locale, caption: `ΑΒ = ${numFmt(len)} cm` })}`
        : `In parallelogram ABCD, side AB has length <strong>${numFmt(len)} cm</strong>. What is the magnitude of equal vector <strong>DC</strong> in cm?${buildParallelogramDataSvg({ locale, caption: `AB = ${numFmt(len)} cm` })}`,
    correctAnswer: String(len),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Τα ίσα διανύσματα έχουν ίσο μέτρο: |ΔΓ| ＝ |ΑΒ| ＝ ${numFmt(len)} cm.</div>${buildSolVectorSvg({ locale, opposite: false, footer: `|ΔΓ| = |ΑΒ| = ${numFmt(len)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Equal vectors have equal magnitude: |DC| ＝ |AB| ＝ ${numFmt(len)} cm.</div>${buildSolVectorSvg({ locale, opposite: false, footer: `|DC| = |AB| = ${numFmt(len)} cm` })}</div>`,
  };
});

// [ΚΕΦ. 05 - Άσκηση 1] Ισομετρία, Αξονική Συμμετρία & Παράλληλη Μεταφορά (10 MCQ)
const POOL_05_A1_MCQ = [
  {
    elQ: 'Ποια από τις παρακάτω ιδιότητες ισχύει για <strong>κάθε ισομετρία</strong>;',
    enQ: 'Which property holds for <strong>every isometry</strong>?',
    elAns: 'Διατηρεί τις αποστάσεις και τα μέτρα των γωνιών',
    enAns: 'It preserves distances and angle measures',
    elWrong: ['Διπλασιάζει το εμβαδόν', 'Αλλάζει τα μήκη των πλευρών', 'Μετατρέπει τρίγωνο σε κύκλο'],
    enWrong: ['Doubles the area', 'Changes side lengths', 'Turns a triangle into a circle'],
    diagramType: 'triangle',
  },
  {
    elQ: 'Στην <strong>αξονική συμμετρία</strong> με άξονα ε, πώς τέμνει ο άξονας ε το τμήμα ΑΑ′ ενός σημείου Α και της εικόνας του Α′;',
    enQ: 'In <strong>axial symmetry</strong> across line e, how does line e intersect segment AA′ of point A and its image A′?',
    elAns: 'Κάθετα και στο μέσο του (είναι μεσοκάθετος του ΑΑ′)',
    enAns: 'Perpendicularly at its midpoint (perpendicular bisector of AA′)',
    elWrong: ['Παράλληλα προς το ΑΑ′', 'Με γωνία 45°', 'Δεν το τέμνει ποτέ'],
    enWrong: ['Parallel to AA′', 'At a 45° angle', 'Never intersects it'],
    diagramType: 'axis',
  },
  {
    elQ: 'Στην <strong>παράλληλη μεταφορά</strong> κατά διάνυσμα u, τι ισχύει για το τμήμα ΜΜ′ κάθε σημείου Μ και της εικόνας του Μ′;',
    enQ: 'In a <strong>translation</strong> by vector u, what holds for segment MM′ of any point M and its image M′?',
    elAns: 'Το διάνυσμα ΜΜ′ είναι ίσο με το διάνυσμα u',
    enAns: 'Vector MM′ is equal to vector u',
    elWrong: ['Το ΜΜ′ είναι κάθετο στο u', 'Το ΜΜ′ έχει μήκος 0 πάντα', 'Το ΜΜ′ έχει αντίθετη φορά από το u'],
    enWrong: ['MM′ is perpendicular to u', 'MM′ always has length 0', 'MM′ has opposite sense to u'],
    diagramType: 'vector',
  },
].concat(
  [4, 6, 8, 10, 12, 14, 16].map((d) => ({
    elQ: `Ένα σημείο Α απέχει <strong>${d} cm</strong> από τον άξονα συμμετρίας ε. Πόσο απέχει η συμμετρική του εικόνα Α′ από τον άξονα ε;`,
    enQ: `Point A is <strong>${d} cm</strong> from axis of symmetry e. How far is its symmetric image A′ from axis e?`,
    elAns: `${d} cm`,
    enAns: `${d} cm`,
    elWrong: [`${2 * d} cm`, `${d / 2} cm`, '0 cm'],
    enWrong: [`${2 * d} cm`, `${d / 2} cm`, '0 cm'],
    diagramType: 'axis',
    dist: d,
  }))
).map((item) => (locale) => {
  const isEn = locale === 'en';
  const correct = isEn ? item.enAns : item.elAns;
  const wrong = isEn ? item.enWrong : item.elWrong;

  let diagram = '';
  let solDiagram = '';
  if (item.diagramType === 'axis') {
    const cap = item.dist
      ? isEn
        ? `Distance from e to A = ${item.dist} cm`
        : `Απόσταση από τον άξονα ε στο Α = ${item.dist} cm`
      : '';
    diagram = buildAxisSymmetrySvg({ locale, caption: cap });
    solDiagram = buildSolAxisSymSvg({
      locale,
      footer: item.dist
        ? isEn
          ? `Distance(e, A′) = Distance(e, A) = ${item.dist} cm`
          : `Απόσταση(ε, Α′) = Απόσταση(ε, Α) = ${item.dist} cm`
        : '',
    });
  } else if (item.diagramType === 'vector') {
    diagram = buildVectorSvg({
      locale,
      startLbl: 'M',
      endLbl: 'M′',
      caption: isEn ? 'Translation vector u' : 'Διάνυσμα μεταφοράς u',
    });
    solDiagram = buildSolTriangleShiftSvg({
      locale,
      footer: isEn ? 'MM′ = u (equal vectors)' : 'ΜΜ′ = u (ίσα διανύσματα)',
    });
  } else {
    diagram = buildTriangleDataSvg({
      locale,
      caption: isEn ? 'Isometry preserves distances & angles' : 'Η ισομετρία διατηρεί αποστάσεις & γωνίες',
    });
    solDiagram = buildSolTriangleShiftSvg({ locale });
  }

  return {
    type: 'mcq',
    topic: isEn ? 'CH. 05 • ISOMETRY & TRANSLATION' : 'ΚΕΦ. 05 • ΙΣΟΜΕΤΡΙΑ & ΜΕΤΑΦΟΡΑ',
    question: `${isEn ? item.enQ : item.elQ}${diagram}`,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">${isEn ? 'Explanation:' : 'Επεξήγηση:'}</div><div><strong>${correct}</strong>.</div>${solDiagram}</div>`,
  };
});

// [ΚΕΦ. 05 - Άσκηση 2] Παράλληλη Μεταφορά Σχήματος & Διατήρηση Πλευράς (10 Input)
const POOL_05_A2_INPUT = [5, 7, 9, 11, 13, 14, 16, 18, 20, 22].map((side) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΚΕΦ. 05 • ΜΕΤΑΦΟΡΑ ΚΑΤΑ ΔΙΑΝΥΣΜΑ' : 'CH. 05 • TRANSLATION BY VECTOR',
    question:
      locale === 'el'
        ? `Ένα τρίγωνο ΑΒΓ έχει πλευρά ΒΓ ＝ <strong>${numFmt(side)} cm</strong> και μεταφέρεται παράλληλα κατά διάνυσμα u στο τρίγωνο Α′Β′Γ′. Πόσα cm είναι το μήκος της πλευράς <strong>Β′Γ′</strong>;${buildTriangleDataSvg({ locale, caption: `Τρίγωνο ΑΒΓ • ΒΓ = ${numFmt(side)} cm` })}`
        : `Triangle ABC has side BC ＝ <strong>${numFmt(side)} cm</strong> and is translated by vector u to triangle A′B′C′. What is the length of side <strong>B′C′</strong> in cm?${buildTriangleDataSvg({ locale, caption: `Triangle ABC • BC = ${numFmt(side)} cm` })}`,
    correctAnswer: String(side),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Η παράλληλη μεταφορά είναι ισομετρία ➔ Β′Γ′ ＝ ΒΓ ＝ ${numFmt(side)} cm.</div>${buildSolTriangleShiftSvg({ locale, footer: `Β′Γ′ = ΒΓ = ${numFmt(side)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Translation is an isometry ➔ B′C′ ＝ BC ＝ ${numFmt(side)} cm.</div>${buildSolTriangleShiftSvg({ locale, footer: `B′C′ = BC = ${numFmt(side)} cm` })}</div>`,
  };
});

// [ΚΕΦ. 06 - Άσκηση 1] Νέα Τετμημένη x′ στη Μετατόπιση (x, y) → (x + a, y + b) (10 Input)
const POOL_06_A1_X_COORD = [
  { x: 1, y: 2, a: 4, b: 3 },
  { x: 2, y: -1, a: 5, b: 2 },
  { x: -3, y: 4, a: 6, b: -1 },
  { x: 0, y: 5, a: 7, b: -3 },
  { x: -2, y: -2, a: 8, b: 4 },
  { x: 4, y: 1, a: 3, b: 5 },
  { x: -1, y: 3, a: 9, b: -2 },
  { x: 3, y: 0, a: 6, b: 2 },
  { x: 5, y: -3, a: 2, b: 6 },
  { x: -4, y: 2, a: 10, b: 1 },
].map(({ x, y, a, b }) => (locale) => {
  const newX = x + a;
  const newY = y + b;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΚΕΦ. 06 • ΜΕΤΑΦΟΡΑ ΣΤΟ ΚΑΡΤΕΣΙΑΝΟ' : 'CH. 06 • CARTESIAN TRANSLATION',
    question:
      locale === 'el'
        ? `Το σημείο Α(${numFmt(x)}, ${numFmt(y)}) μεταφέρεται παράλληλα με κανόνα <strong>(x, y) → (x ＋ ${numFmt(a)}, y ＋ ${numFmt(b)})</strong> στη θέση Α′(x′, y′). Ποια είναι η νέα τετμημένη <strong>x′</strong>;${buildCartesianPointSvg({ locale, x, y, caption: `Α(${x}, ${y}) • a = ${a}` })}`
        : `Point A(${numFmt(x)}, ${numFmt(y)}) is translated by rule <strong>(x, y) → (x ＋ ${numFmt(a)}, y ＋ ${numFmt(b)})</strong> to A′(x′, y′). What is the new x-coordinate <strong>x′</strong>?${buildCartesianPointSvg({ locale, x, y, caption: `A(${x}, ${y}) • a = ${a}` })}`,
    correctAnswer: String(newX),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">x′ ＝ ${numFmt(x)} ＋ ${numFmt(a)} ＝ ${numFmt(newX)}.</div>${buildSolCartesianShiftSvg({ x1: x, y1: y, x2: newX, y2: newY, footer: `Α′(${numFmt(newX)}, ${numFmt(newY)}) ➔ x′ = ${numFmt(newX)}` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">x′ ＝ ${numFmt(x)} ＋ ${numFmt(a)} ＝ ${numFmt(newX)}.</div>${buildSolCartesianShiftSvg({ x1: x, y1: y, x2: newX, y2: newY, footer: `A′(${numFmt(newX)}, ${numFmt(newY)}) ➔ x′ = ${numFmt(newX)}` })}</div>`,
  };
});

// [ΚΕΦ. 06 - Άσκηση 2] Νέα Τεταγμένη y′ στη Μετατόπιση (x, y) → (x + a, y + b) (10 Input)
const POOL_06_A2_Y_COORD = [
  { x: 2, y: 1, a: 3, b: 4 },
  { x: -1, y: 2, a: 4, b: 5 },
  { x: 3, y: -2, a: -1, b: 6 },
  { x: 0, y: 3, a: 2, b: 7 },
  { x: 4, y: -1, a: -2, b: 8 },
  { x: -2, y: 4, a: 5, b: 3 },
  { x: 1, y: 0, a: 3, b: 9 },
  { x: 5, y: 2, a: -3, b: 6 },
  { x: -3, y: -1, a: 4, b: 10 },
  { x: 2, y: 5, a: 1, b: 4 },
].map(({ x, y, a, b }) => (locale) => {
  const newX = x + a;
  const newY = y + b;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΚΕΦ. 06 • ΣΥΝΤΕΤΑΓΜΕΝΕΣ ΣΗΜΕΙΟΥ' : 'CH. 06 • POINT COORDINATES',
    question:
      locale === 'el'
        ? `Το σημείο Β(${numFmt(x)}, ${numFmt(y)}) μεταφέρεται παράλληλα με κανόνα <strong>(x, y) → (x ＋ ${numFmt(a)}, y ＋ ${numFmt(b)})</strong> στη θέση Β′(x′, y′). Ποια είναι η νέα τεταγμένη <strong>y′</strong>;${buildCartesianPointSvg({ locale, x, y, caption: `Β(${x}, ${y}) • b = ${b}` })}`
        : `Point B(${numFmt(x)}, ${numFmt(y)}) is translated by rule <strong>(x, y) → (x ＋ ${numFmt(a)}, y ＋ ${numFmt(b)})</strong> to B′(x′, y′). What is the new y-coordinate <strong>y′</strong>?${buildCartesianPointSvg({ locale, x, y, caption: `B(${x}, ${y}) • b = ${b}` })}`,
    correctAnswer: String(newY),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">y′ ＝ ${numFmt(y)} ＋ ${numFmt(b)} ＝ ${numFmt(newY)}.</div>${buildSolCartesianShiftSvg({ x1: x, y1: y, x2: newX, y2: newY, footer: `Β′(${numFmt(newX)}, ${numFmt(newY)}) ➔ y′ = ${numFmt(newY)}` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">y′ ＝ ${numFmt(y)} ＋ ${numFmt(b)} ＝ ${numFmt(newY)}.</div>${buildSolCartesianShiftSvg({ x1: x, y1: y, x2: newX, y2: newY, footer: `B′(${numFmt(newX)}, ${numFmt(newY)}) ➔ y′ = ${numFmt(newY)}` })}</div>`,
  };
});

// [ΚΕΦ. 07 - Άσκηση 1] Φορά Περιστροφής & Ισοδύναμες Στροφές (10 MCQ)
const POOL_07_A1_MCQ = [
  {
    elQ: 'Ποια φορά περιστροφής θεωρείται <strong>θετική (+)</strong> στη γεωμετρία;',
    enQ: 'Which direction of rotation is considered <strong>positive (+)</strong> in geometry?',
    elAns: 'Η αριστερόστροφη φορά (αντίθετη των δεικτών του ρολογιού)',
    enAns: 'Counterclockwise direction',
    elWrong: ['Η δεξιόστροφη φορά', 'Μόνο η κατακόρυφη κίνηση', 'Καμία φορά δεν είναι θετική'],
    enWrong: ['Clockwise direction', 'Vertical shift only', 'No direction is positive'],
    deg: 60,
    ptLbl: 'M',
    capEl: 'Κέντρο στροφής Ο',
    capEn: 'Center of rotation O',
  },
  {
    elQ: 'Με ποια αριστερόστροφη (+) στροφή ισοδυναμεί μια δεξιόστροφη στροφή κατά <strong>−90°</strong>;',
    enQ: 'Which counterclockwise (+) rotation is equivalent to a clockwise rotation of <strong>−90°</strong>?',
    elAns: '＋270°',
    enAns: '＋270°',
    elWrong: ['＋90°', '＋180°', '＋45°'],
    enWrong: ['＋90°', '＋180°', '＋45°'],
    deg: 270,
    ptLbl: 'M',
    capEl: 'Δεξιόστροφη στροφή −90°',
    capEn: 'Clockwise rotation −90°',
  },
  {
    elQ: 'Με ποια αριστερόστροφη (+) στροφή ισοδυναμεί μια δεξιόστροφη στροφή κατά <strong>−120°</strong>;',
    enQ: 'Which counterclockwise (+) rotation is equivalent to a clockwise rotation of <strong>−120°</strong>?',
    elAns: '＋240°',
    enAns: '＋240°',
    elWrong: ['＋120°', '＋60°', '＋180°'],
    enWrong: ['＋120°', '＋60°', '＋180°'],
    deg: 240,
    ptLbl: 'M',
    capEl: 'Δεξιόστροφη στροφή −120°',
    capEn: 'Clockwise rotation −120°',
  },
].concat(
  [30, 45, 50, 70, 80, 100, 135].map((deg) => ({
    elQ: `Σε στροφή με κέντρο Ο και γωνία <strong>${deg}°</strong>, το σημείο Α μεταφέρεται στο Α′. Τι ισχύει για τις αποστάσεις ΟΑ και ΟΑ′;`,
    enQ: `In a rotation around center O by <strong>${deg}°</strong>, point A maps to A′. What holds for distances OA and OA′?`,
    elAns: 'ΟΑ′ ＝ ΟΑ',
    enAns: 'OA′ ＝ OA',
    elWrong: ['ΟΑ′ ＝ 2 · ΟΑ', 'ΟΑ′ ＝ 0', 'ΑΑ′ ＝ ΟΑ πάντα'],
    enWrong: ['OA′ ＝ 2 · OA', 'OA′ ＝ 0', 'AA′ ＝ OA always'],
    deg,
    ptLbl: 'Α',
    capEl: `Κέντρο Ο • Σημείο Α • Γωνία ${deg}°`,
    capEn: `Center O • Point A • Angle ${deg}°`,
  }))
).map((item) => (locale) => {
  const isEn = locale === 'en';
  const correct = isEn ? item.enAns : item.elAns;
  const wrong = isEn ? item.enWrong : item.elWrong;
  const pt = isEn && item.ptLbl === 'Α' ? 'A' : item.ptLbl;
  return {
    type: 'mcq',
    topic: isEn ? 'CH. 07 • ROTATION' : 'ΚΕΦ. 07 • ΜΕΤΑΣΧΗΜΑΤΙΣΜΟΣ ΣΤΡΟΦΗΣ',
    question: `${isEn ? item.enQ : item.elQ}${buildRotationCenterSvg({
      locale,
      ptLbl: pt,
      angleDeg: item.deg,
      caption: isEn ? item.capEn : item.capEl,
    })}`,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">${isEn ? 'Answer:' : 'Απάντηση:'}</div><div><strong>${correct}</strong>.</div>${buildSolRotationSvg({ locale, angleDeg: item.deg, footer: correct })}</div>`,
  };
});

// [ΚΕΦ. 07 - Άσκηση 2] Απόσταση Εικόνας από το Κέντρο Στροφής Ο (10 Input)
const POOL_07_A2_INPUT = [3, 4, 5, 6, 7, 8, 9, 10, 11, 14].map((r, idx) => (locale) => {
  const deg = 35 + idx * 10;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΚΕΦ. 07 • ΑΠΟΣΤΑΣΗ ΑΠΟ ΚΕΝΤΡΟ Ο' : 'CH. 07 • DISTANCE FROM CENTER O',
    question:
      locale === 'el'
        ? `Το σημείο Μ απέχει <strong>${numFmt(r)} cm</strong> από το κέντρο στροφής Ο. Αν περιστραφεί κατά <strong>${numFmt(deg)}°</strong> γύρω από το Ο στη θέση Μ′, πόσα cm είναι η απόσταση <strong>ΟΜ′</strong>;${buildRotationCenterSvg({ locale, ptLbl: 'M', angleDeg: deg, caption: `ΟΜ = ${numFmt(r)} cm • ${numFmt(deg)}°` })}`
        : `Point M is <strong>${numFmt(r)} cm</strong> from center of rotation O. If rotated by <strong>${numFmt(deg)}°</strong> around O to M′, what is distance <strong>OM′</strong> in cm?${buildRotationCenterSvg({ locale, ptLbl: 'M', angleDeg: deg, caption: `OM = ${numFmt(r)} cm • ${numFmt(deg)}°` })}`,
    correctAnswer: String(r),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">ΟΜ′ ＝ ΟΜ ＝ ${numFmt(r)} cm.</div>${buildSolRotationSvg({ locale, angleDeg: deg, footer: `ΟΜ′ = ΟΜ = ${numFmt(r)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">OM′ ＝ OM ＝ ${numFmt(r)} cm.</div>${buildSolRotationSvg({ locale, angleDeg: deg, footer: `OM′ = OM = ${numFmt(r)} cm` })}</div>`,
  };
});

// [ΚΕΦ. 08 - Άσκηση 1] Στροφή κατά 180° & Κέντρο Συμμετρίας Σχημάτων (10 MCQ)
const POOL_08_A1_MCQ = [
  {
    elQ: 'Ποιο από τα παρακάτω σχήματα <strong>έχει κέντρο συμμετρίας</strong>;',
    enQ: 'Which of the following shapes <strong>has a center of symmetry</strong>?',
    elAns: 'Το παραλληλόγραμμο (στο σημείο τομής των διαγωνίων του)',
    enAns: 'A parallelogram (at the intersection of its diagonals)',
    elWrong: ['Ένα γενικό σκαληνό τρίγωνο', 'Ένα κανονικό πεντάγωνο', 'Ένα ισόπλευρο τρίγωνο'],
    enWrong: ['A scalene triangle', 'A regular pentagon', 'An equilateral triangle'],
    showShape: false,
  },
  {
    elQ: 'Ποιο από τα παρακάτω σχήματα <strong>δεν έχει κέντρο συμμετρίας</strong>;',
    enQ: 'Which of the following shapes <strong>does not have a center of symmetry</strong>?',
    elAns: 'Το κανονικό πεντάγωνο',
    enAns: 'A regular pentagon',
    elWrong: ['Ο κύκλος', 'Το τετράγωνο', 'Το κανονικό εξάγωνο'],
    enWrong: ['A circle', 'A square', 'A regular hexagon'],
    showShape: false,
    sides: 5,
  },
  {
    elQ: 'Πού βρίσκεται το <strong>κέντρο συμμετρίας</strong> ενός ρόμβου ή ορθογωνίου;',
    enQ: 'Where is the <strong>center of symmetry</strong> of a rhombus or rectangle?',
    elAns: 'Στο σημείο τομής των διαγωνίων του',
    enAns: 'At the intersection point of its diagonals',
    elWrong: ['Σε μια κορυφή του', 'Στη μέση μιας πλευράς του', 'Δεν έχει κέντρο συμμετρίας'],
    enWrong: ['At one of its vertices', 'At the midpoint of one side', 'It has no center of symmetry'],
    showShape: false,
  },
].concat(
  [6, 7, 8, 9, 10, 11, 12].map((sides) => {
    const isEven = sides % 2 === 0;
    return {
      elQ: `Ένα κανονικό <strong>${sides}-γωνο</strong> έχει κέντρο συμμετρίας;`,
      enQ: `Does a regular <strong>${sides}-gon</strong> have a center of symmetry?`,
      elAns: isEven ? 'Ναι, το κέντρο του κανονικού πολυγώνου' : 'Όχι, δεν έχει κέντρο συμμετρίας',
      enAns: isEven ? 'Yes, the center of the regular polygon' : 'No, it does not have a center of symmetry',
      elWrong: isEven
        ? ['Όχι, δεν έχει κέντρο συμμετρίας', 'Μόνο αν είναι τρίγωνο', 'Έχει δύο κέντρα συμμετρίας']
        : ['Ναι, το κέντρο του κανονικού πολυγώνου', 'Ναι, σε κάθε κορυφή του', 'Έχει άπειρα κέντρα συμμετρίας'],
      enWrong: isEven
        ? ['No, it does not have a center of symmetry', 'Only if it is a triangle', 'It has two centers of symmetry']
        : ['Yes, the center of the regular polygon', 'Yes, at each vertex', 'It has infinitely many centers'],
      showShape: true,
      sides,
    };
  })
).map((item) => (locale) => {
  const isEn = locale === 'en';
  const correct = isEn ? item.enAns : item.elAns;
  const wrong = isEn ? item.enWrong : item.elWrong;
  const diagram = item.showShape
    ? buildRegularPolySvg({ locale, sides: item.sides })
    : buildNeutralTestSvg({
        locale,
        caption: isEn ? '180° rotation test around O' : 'Έλεγχος στροφής 180° γύρω από Ο',
      });
  const solDiagram = item.sides
    ? buildSolRegularPolySvg({ locale, sides: item.sides, footer: correct })
    : buildSolParallelogramCenterSvg({ locale, footer: correct });

  return {
    type: 'mcq',
    topic: isEn ? 'CH. 08 • 180° ROTATION & SYMMETRY' : 'ΚΕΦ. 08 • ΣΤΡΟΦΗ 180° & ΚΕΝΤΡΟ',
    question: `${isEn ? item.enQ : item.elQ}${diagram}`,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">${isEn ? 'Answer:' : 'Απάντηση:'}</div><div><strong>${correct}</strong>.</div>${solDiagram}</div>`,
  };
});

// [ΚΕΦ. 08 - Άσκηση 2] Μήκος Τμήματος ΜΜ′ σε Στροφή 180° (10 Input)
const POOL_08_A2_INPUT = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map((r) => (locale) => {
  const total = 2 * r;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΚΕΦ. 08 • ΚΕΝΤΡΙΚΗ ΣΥΜΜΕΤΡΙΑ' : 'CH. 08 • CENTRAL SYMMETRY',
    question:
      locale === 'el'
        ? `Το σημείο Μ απέχει <strong>${numFmt(r)} cm</strong> από το κέντρο στροφής Ο. Αν το Μ′ είναι η εικόνα του Μ με στροφή <strong>180°</strong> γύρω από το Ο, πόσα cm είναι το μήκος του τμήματος <strong>ΜΜ′</strong>;${buildRotationCenterSvg({ locale, ptLbl: 'M', angleDeg: 180, caption: `ΟΜ = ${numFmt(r)} cm • 180°` })}`
        : `Point M is <strong>${numFmt(r)} cm</strong> from center of rotation O. If M′ is the image of M under a <strong>180°</strong> rotation around O, what is the length of segment <strong>MM′</strong> in cm?${buildRotationCenterSvg({ locale, ptLbl: 'M', angleDeg: 180, caption: `OM = ${numFmt(r)} cm • 180°` })}`,
    correctAnswer: String(total),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Το Ο είναι μέσο του ΜΜ′ ➔ ΜΜ′ ＝ 2 · ${numFmt(r)} ＝ ${numFmt(total)} cm.</div>${buildSolRotationSvg({ locale, angleDeg: 180, footer: `ΟΜ = ΟΜ′ = ${numFmt(r)} cm ➔ ΜΜ′ = ${numFmt(total)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">O is the midpoint of MM′ ➔ MM′ ＝ 2 · ${numFmt(r)} ＝ ${numFmt(total)} cm.</div>${buildSolRotationSvg({ locale, angleDeg: 180, footer: `OM = OM′ = ${numFmt(r)} cm ➔ MM′ = ${numFmt(total)} cm` })}</div>`,
  };
});

// [ΚΕΦ. 09 - Άσκηση 1] Πλακοστρώσεις & Περιστροφική Συμμετρία (10 MCQ)
const POOL_09_A1_MCQ = [
  {
    elQ: 'Ποιο άθροισμα γωνιών πρέπει να σχηματίζουν τα πλακίδια γύρω από κάθε κορυφή σε μια πλακόστρωση χωρίς κενά και επικαλύψεις;',
    enQ: 'What angle sum must tiles form around each vertex in a tessellation with no gaps or overlaps?',
    elAns: '360°',
    enAns: '360°',
    elWrong: ['180°', '90°', '270°'],
    enWrong: ['180°', '90°', '270°'],
    showShape: false,
    sides: 6,
  },
  {
    elQ: 'Ποιο από τα παρακάτω κανονικά πολύγωνα <strong>δεν σχηματίζει κανονική πλακόστρωση</strong> μόνο του;',
    enQ: 'Which regular polygon <strong>cannot form a regular tessellation</strong> on its own?',
    elAns: 'Το κανονικό πεντάγωνο (εσωτερική γωνία 108°)',
    enAns: 'Regular pentagon (interior angle 108°)',
    elWrong: ['Το ισόπλευρο τρίγωνο', 'Το τετράγωνο', 'Το κανονικό εξάγωνο'],
    enWrong: ['Equilateral triangle', 'Square', 'Regular hexagon'],
    showShape: false,
    sides: 5,
  },
  {
    elQ: 'Ποιος μετασχηματισμός συνδέει επαναλαμβανόμενα όμοια μοτίβα σε μια ευθύγραμμη διακοσμητική ζώνη;',
    enQ: 'Which transformation links repeated identical motifs along a straight decorative border?',
    elAns: 'Παράλληλη μεταφορά',
    enAns: 'Translation',
    elWrong: ['Αλλαγή κλίμακας / μεγέθυνση', 'Απώλεια ισότητας', 'Μείωση εμβαδού'],
    enWrong: ['Scaling / resizing', 'Loss of congruence', 'Area reduction'],
    showShape: false,
    sides: 4,
  },
].concat(
  [3, 4, 5, 6, 8, 9, 10].map((n) => ({
    elQ: `Ένα κανονικό σχήμα έχει <strong>περιστροφική συμμετρία τάξης n ＝ ${n}</strong>. Πόσες φορές ταυτίζεται με τον εαυτό του σε μία πλήρη στροφή 360°;`,
    enQ: `A regular figure has <strong>rotational symmetry of order n ＝ ${n}</strong>. How many times does it map onto itself in a 360° turn?`,
    elAns: `${n} φορές`,
    enAns: `${n} times`,
    elWrong: [`${n + 1} φορές`, `${Math.max(1, n - 1)} φορές`, '1 φορά μόνο'],
    enWrong: [`${n + 1} times`, `${Math.max(1, n - 1)} times`, '1 time only'],
    showShape: true,
    sides: n,
  }))
).map((item) => (locale) => {
  const isEn = locale === 'en';
  const correct = isEn ? item.enAns : item.elAns;
  const wrong = isEn ? item.enWrong : item.elWrong;
  const diagram = item.showShape
    ? buildRegularPolySvg({ locale, sides: item.sides })
    : buildNeutralTestSvg({
        locale,
        caption: isEn ? 'Tiling vertex & pattern check' : 'Έλεγχος κορυφής πλακόστρωσης & μοτίβου',
      });
  return {
    type: 'mcq',
    topic: isEn ? 'CH. 09 • TESSELLATIONS & ROT. SYMMETRY' : 'ΚΕΦ. 09 • ΠΛΑΚΟΣΤΡΩΣΕΙΣ & ΣΥΜΜΕΤΡΙΑ',
    question: `${isEn ? item.enQ : item.elQ}${diagram}`,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">${isEn ? 'Answer:' : 'Απάντηση:'}</div><div><strong>${correct}</strong>.</div>${buildSolRegularPolySvg({ locale, sides: item.sides, footer: correct })}</div>`,
  };
});

// [ΚΕΦ. 09 - Άσκηση 2] Γωνία Περιστροφικής Συμμετρίας (360° / n) (10 Input)
const POOL_09_A2_INPUT = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18].map((n) => (locale) => {
  const angle = 360 / n;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΚΕΦ. 09 • ΓΩΝΙΑ ΠΕΡΙΣΤΡΟΦΙΚΗΣ ΣΥΜΜΕΤΡΙΑΣ' : 'CH. 09 • ROTATIONAL SYMMETRY ANGLE',
    question:
      locale === 'el'
        ? `Ένα σχήμα έχει περιστροφική συμμετρία τάξης <strong>n ＝ ${numFmt(n)}</strong>. Πόσες μοίρες είναι η μικρότερη θετική γωνία περιστροφής ώστε να ταυτιστεί με τον εαυτό του;${buildRegularPolySvg({ locale, sides: n, caption: `Τάξη n = ${numFmt(n)}` })}`
        : `A figure has rotational symmetry of order <strong>n ＝ ${numFmt(n)}</strong>. How many degrees is the smallest positive rotation angle to map it onto itself?${buildRegularPolySvg({ locale, sides: n, caption: `Order n = ${numFmt(n)}` })}`,
    correctAnswer: String(angle),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Γωνία ＝ ${fracHtml('360°', numFmt(n), true)} ＝ ${numFmt(angle)}°.</div>${buildSolRegularPolySvg({ locale, sides: Math.min(12, n), footer: `360° / ${numFmt(n)} = ${numFmt(angle)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Angle ＝ ${fracHtml('360°', numFmt(n), true)} ＝ ${numFmt(angle)}°.</div>${buildSolRegularPolySvg({ locale, sides: Math.min(12, n), footer: `360° / ${numFmt(n)} = ${numFmt(angle)}°` })}</div>`,
  };
});

// ============================================================================
// 6 ΔΕΞΑΜΕΝΕΣ ΠΡΟΒΛΗΜΑΤΩΝ (1 ΑΝΑ ΚΕΦΑΛΑΙΟ 04–09) — 10 ΕΚΔΟΧΕΣ Η ΚΑΘΕΜΙΑ
// ============================================================================

// [ΠΡΟΒΛΗΜΑ ΚΕΦ. 04] Άθροισμα Μέτρων Διανυσμάτων σε Ευθύγραμμη Διαδρομή (10 Input)
const POOL_PROB_04_VECTORS = [
  { a: 12, b: 8 },
  { a: 15, b: 10 },
  { a: 20, b: 14 },
  { a: 18, b: 12 },
  { a: 25, b: 15 },
  { a: 30, b: 20 },
  { a: 14, b: 9 },
  { a: 22, b: 13 },
  { a: 16, b: 11 },
  { a: 24, b: 16 },
].map(({ a, b }) => (locale) => {
  const total = a + b;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ ΚΕΦ. 04 • ΔΙΑΝΥΣΜΑΤΑ' : 'PROBLEM CH. 04 • VECTORS',
    question:
      locale === 'el'
        ? `Ένα όχημα κινείται ευθύγραμμα ανατολικά με διάνυσμα μετατόπισης μέτρου <strong>${numFmt(a)} km</strong> και συνεχίζει στην ίδια διεύθυνση και φορά με διάνυσμα μέτρου <strong>${numFmt(b)} km</strong>. Πόσα km είναι το μέτρο της συνολικής μετατόπισης;${buildVectorSvg({ locale, caption: `${numFmt(a)} km + ${numFmt(b)} km` })}`
        : `A vehicle moves straight east with a displacement vector of magnitude <strong>${numFmt(a)} km</strong> and continues in the same direction and sense with a vector of magnitude <strong>${numFmt(b)} km</strong>. What is the magnitude of the total displacement in km?${buildVectorSvg({ locale, caption: `${numFmt(a)} km + ${numFmt(b)} km` })}`,
    correctAnswer: String(total),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Ίδια διεύθυνση και φορά ➔ ${numFmt(a)} ＋ ${numFmt(b)} ＝ ${numFmt(total)} km.</div>${buildSolVectorSvg({ locale, opposite: false, footer: `${numFmt(a)} + ${numFmt(b)} = ${numFmt(total)} km` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Same direction and sense ➔ ${numFmt(a)} ＋ ${numFmt(b)} ＝ ${numFmt(total)} km.</div>${buildSolVectorSvg({ locale, opposite: false, footer: `${numFmt(a)} + ${numFmt(b)} = ${numFmt(total)} km` })}</div>`,
  };
});

// [ΠΡΟΒΛΗΜΑ ΚΕΦ. 05] Περίμετρος Πολυγώνου Μετά από Ισομετρία / Παράλληλη Μεταφορά (10 Input)
const POOL_PROB_05_ISOMETRY = [
  { a: 4, b: 5, c: 6 },
  { a: 5, b: 7, c: 8 },
  { a: 6, b: 8, c: 10 },
  { a: 7, b: 9, c: 11 },
  { a: 5, b: 12, c: 13 },
  { a: 8, b: 10, c: 12 },
  { a: 9, b: 12, c: 15 },
  { a: 6, b: 7, c: 9 },
  { a: 10, b: 11, c: 13 },
  { a: 7, b: 8, c: 10 },
].map(({ a, b, c }) => (locale) => {
  const perim = a + b + c;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ ΚΕΦ. 05 • ΙΣΟΜΕΤΡΙΑ' : 'PROBLEM CH. 05 • ISOMETRY',
    question:
      locale === 'el'
        ? `Ένα τρίγωνο ΑΒΓ έχει πλευρές <strong>${numFmt(a)} cm</strong>, <strong>${numFmt(b)} cm</strong> και <strong>${numFmt(c)} cm</strong>. Μετασχηματίζεται με παράλληλη μεταφορά κατά διάνυσμα u στο τρίγωνο Α′Β′Γ′. Πόσα cm είναι η <strong>περίμετρος</strong> του Α′Β′Γ′;${buildTriangleDataSvg({ locale, caption: `Τρίγωνο ΑΒΓ: ${numFmt(a)}, ${numFmt(b)}, ${numFmt(c)} cm` })}`
        : `Triangle ABC has sides <strong>${numFmt(a)} cm</strong>, <strong>${numFmt(b)} cm</strong>, and <strong>${numFmt(c)} cm</strong>. It is translated by vector u to triangle A′B′C′. What is the <strong>perimeter</strong> of A′B′C′ in cm?${buildTriangleDataSvg({ locale, caption: `Triangle ABC: ${numFmt(a)}, ${numFmt(b)}, ${numFmt(c)} cm` })}`,
    correctAnswer: String(perim),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Η παράλληλη μεταφορά είναι ισομετρία ➔ Περίμετρος ＝ ${numFmt(a)} ＋ ${numFmt(b)} ＋ ${numFmt(c)} ＝ ${numFmt(perim)} cm.</div>${buildSolTriangleShiftSvg({ locale, footer: `Περίμετρος Α′Β′Γ′ = ${numFmt(perim)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Translation is an isometry ➔ Perimeter ＝ ${numFmt(a)} ＋ ${numFmt(b)} ＋ ${numFmt(c)} ＝ ${numFmt(perim)} cm.</div>${buildSolTriangleShiftSvg({ locale, footer: `Perimeter A′B′C′ = ${numFmt(perim)} cm` })}</div>`,
  };
});

// [ΠΡΟΒΛΗΜΑ ΚΕΦ. 06] Εύρεση Μετατόπισης a από Αρχική & Τελική Θέση (10 Input)
const POOL_PROB_06_CARTESIAN = [
  { x1: 1, x2: 6, y1: 2, y2: 5 },
  { x1: -2, x2: 4, y1: 1, y2: 3 },
  { x1: 3, x2: 10, y1: -1, y2: 4 },
  { x1: 0, x2: 8, y1: 2, y2: 6 },
  { x1: -4, x2: 5, y1: 3, y2: 7 },
  { x1: 2, x2: 11, y1: 0, y2: 4 },
  { x1: -1, x2: 7, y1: 4, y2: 9 },
  { x1: 4, x2: 12, y1: -2, y2: 1 },
  { x1: -3, x2: 6, y1: 1, y2: 5 },
  { x1: 5, x2: 15, y1: 3, y2: 8 },
].map(({ x1, x2, y1, y2 }) => (locale) => {
  const shiftA = x2 - x1;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ ΚΕΦ. 06 • ΚΑΡΤΕΣΙΑΝΟ' : 'PROBLEM CH. 06 • CARTESIAN',
    question:
      locale === 'el'
        ? `Στο καρτεσιανό επίπεδο, το σημείο Μ(${numFmt(x1)}, ${numFmt(y1)}) μεταφέρεται παράλληλα στη θέση Μ′(${numFmt(x2)}, ${numFmt(y2)}) με κανόνα (x, y) → (x ＋ a, y ＋ b). Ποια είναι η τιμή του <strong>a</strong>;${buildCartesianPointSvg({ locale, x: x1, y: y1, caption: `Μ(${x1}, ${y1}) → Μ′(${x2}, ${y2})` })}`
        : `On the Cartesian plane, point M(${numFmt(x1)}, ${numFmt(y1)}) is translated to M′(${numFmt(x2)}, ${numFmt(y2)}) by rule (x, y) → (x ＋ a, y ＋ b). What is the value of <strong>a</strong>?${buildCartesianPointSvg({ locale, x: x1, y: y1, caption: `M(${x1}, ${y1}) → M′(${x2}, ${y2})` })}`,
    correctAnswer: String(shiftA),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">a ＝ ${numFmt(x2)} − (${numFmt(x1)}) ＝ ${numFmt(shiftA)}.</div>${buildSolCartesianShiftSvg({ x1, y1, x2, y2, footer: `a = ${numFmt(x2)} − (${numFmt(x1)}) = ${numFmt(shiftA)}` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">a ＝ ${numFmt(x2)} − (${numFmt(x1)}) ＝ ${numFmt(shiftA)}.</div>${buildSolCartesianShiftSvg({ x1, y1, x2, y2, footer: `a = ${numFmt(x2)} − (${numFmt(x1)}) = ${numFmt(shiftA)}` })}</div>`,
  };
});

// [ΠΡΟΒΛΗΜΑ ΚΕΦ. 07] Διαδοχικές Στροφές γύρω από το Ίδιο Κέντρο Ο (10 Input)
const POOL_PROB_07_ROTATION = [
  { r1: 25, r2: 35 },
  { r1: 30, r2: 45 },
  { r1: 40, r2: 50 },
  { r1: 35, r2: 65 },
  { r1: 45, r2: 75 },
  { r1: 50, r2: 70 },
  { r1: 60, r2: 60 },
  { r1: 20, r2: 70 },
  { r1: 55, r2: 35 },
  { r1: 40, r2: 80 },
].map(({ r1, r2 }) => (locale) => {
  const total = r1 + r2;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ ΚΕΦ. 07 • ΣΤΡΟΦΗ' : 'PROBLEM CH. 07 • ROTATION',
    question:
      locale === 'el'
        ? `Ένα σχήμα περιστρέφεται γύρω από το κέντρο Ο αριστερόστροφα κατά <strong>${numFmt(r1)}°</strong> και στη συνέχεια πάλι αριστερόστροφα κατά <strong>${numFmt(r2)}°</strong>. Πόσες μοίρες είναι η συνολική γωνία περιστροφής;${buildRotationCenterSvg({ locale, ptLbl: 'M', angleDeg: r1, caption: `${numFmt(r1)}° + ${numFmt(r2)}°` })}`
        : `A figure rotates counterclockwise around center O by <strong>${numFmt(r1)}°</strong> and then again counterclockwise by <strong>${numFmt(r2)}°</strong>. What is the total angle of rotation in degrees?${buildRotationCenterSvg({ locale, ptLbl: 'M', angleDeg: r1, caption: `${numFmt(r1)}° + ${numFmt(r2)}°` })}`,
    correctAnswer: String(total),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Συνολική γωνία ＝ ${numFmt(r1)}° ＋ ${numFmt(r2)}° ＝ ${numFmt(total)}°.</div>${buildSolRotationSvg({ locale, angleDeg: total, footer: `${numFmt(r1)}° + ${numFmt(r2)}° = ${numFmt(total)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Total angle ＝ ${numFmt(r1)}° ＋ ${numFmt(r2)}° ＝ ${numFmt(total)}°.</div>${buildSolRotationSvg({ locale, angleDeg: total, footer: `${numFmt(r1)}° + ${numFmt(r2)}° = ${numFmt(total)}°` })}</div>`,
  };
});

// [ΠΡΟΒΛΗΜΑ ΚΕΦ. 08] Διαγώνιος Παραλληλογράμμου & Κέντρο Συμμετρίας (10 Input)
const POOL_PROB_08_SYM180 = [8, 10, 12, 14, 16, 18, 20, 22, 24, 28].map((diag) => (locale) => {
  const half = diag / 2;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ ΚΕΦ. 08 • ΚΕΝΤΡΟ ΣΥΜΜΕΤΡΙΑΣ' : 'PROBLEM CH. 08 • CENTER OF SYMMETRY',
    question:
      locale === 'el'
        ? `Στο παραλληλόγραμμο ΑΒΓΔ οι διαγώνιοι ΑΓ και ΒΔ τέμνονται στο κέντρο συμμετρίας Ο. Αν η διαγώνιος ΑΓ έχει μήκος <strong>${numFmt(diag)} cm</strong>, πόσα cm είναι το μήκος του τμήματος <strong>ΟΑ</strong>;${buildParallelogramDataSvg({ locale, caption: `ΑΓ = ${numFmt(diag)} cm` })}`
        : `In parallelogram ABCD, diagonals AC and BD intersect at center of symmetry O. If diagonal AC is <strong>${numFmt(diag)} cm</strong> long, what is the length of segment <strong>OA</strong> in cm?${buildParallelogramDataSvg({ locale, caption: `AC = ${numFmt(diag)} cm` })}`,
    correctAnswer: String(half),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Το Ο είναι μέσο της διαγωνίου ΑΓ ➔ ΟΑ ＝ ${fracHtml(numFmt(diag), 2, true)} ＝ ${numFmt(half)} cm.</div>${buildSolParallelogramCenterSvg({ locale, footer: `ΟΑ = ΑΓ / 2 = ${numFmt(half)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">O is the midpoint of diagonal AC ➔ OA ＝ ${fracHtml(numFmt(diag), 2, true)} ＝ ${numFmt(half)} cm.</div>${buildSolParallelogramCenterSvg({ locale, footer: `OA = AC / 2 = ${numFmt(half)} cm` })}</div>`,
  };
});

// [ΠΡΟΒΛΗΜΑ ΚΕΦ. 09] Πλήθος Πλακιδίων σε Κορυφή Πλακόστρωσης (10 Input)
const POOL_PROB_09_TESSELLATION = [
  { intDeg: 60, nameEl: 'ισόπλευρα τρίγωνα', nameEn: 'equilateral triangles', sides: 3 },
  { intDeg: 90, nameEl: 'τετράγωνα', nameEn: 'squares', sides: 4 },
  { intDeg: 120, nameEl: 'κανονικά εξάγωνα', nameEn: 'regular hexagons', sides: 6 },
  { intDeg: 60, nameEl: 'ισόπλευρα τρίγωνα', nameEn: 'equilateral triangles', sides: 3 },
  { intDeg: 90, nameEl: 'τετράγωνα', nameEn: 'squares', sides: 4 },
  { intDeg: 120, nameEl: 'κανονικά εξάγωνα', nameEn: 'regular hexagons', sides: 6 },
  { intDeg: 60, nameEl: 'ισόπλευρα τρίγωνα', nameEn: 'equilateral triangles', sides: 3 },
  { intDeg: 90, nameEl: 'τετράγωνα', nameEn: 'squares', sides: 4 },
  { intDeg: 120, nameEl: 'κανονικά εξάγωνα', nameEn: 'regular hexagons', sides: 6 },
  { intDeg: 90, nameEl: 'τετράγωνα', nameEn: 'squares', sides: 4 },
].map(({ intDeg, nameEl, nameEn, sides }) => (locale) => {
  const count = 360 / intDeg;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ ΚΕΦ. 09 • ΠΛΑΚΟΣΤΡΩΣΗ' : 'PROBLEM CH. 09 • TESSELLATION',
    question:
      locale === 'el'
        ? `Σε μια πλακόστρωση χρησιμοποιούμε ίσα ${nameEl}, καθένα από τα οποία έχει εσωτερική γωνία <strong>${numFmt(intDeg)}°</strong>. Πόσα τέτοια πλακίδια συναντώνται σε κάθε κορυφή ώστε να καλύπτονται <strong>360°</strong>;${buildRegularPolySvg({ locale, sides, caption: `Γωνία = ${numFmt(intDeg)}°` })}`
        : `In a tessellation we use congruent ${nameEn}, each with an interior angle of <strong>${numFmt(intDeg)}°</strong>. How many such tiles meet at each vertex to complete <strong>360°</strong>?${buildRegularPolySvg({ locale, sides, caption: `Angle = ${numFmt(intDeg)}°` })}`,
    correctAnswer: String(count),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Πλήθος ＝ ${fracHtml('360°', `${numFmt(intDeg)}°`, true)} ＝ ${numFmt(count)}.</div>${buildSolRegularPolySvg({ locale, sides, footer: `${numFmt(count)} × ${numFmt(intDeg)}° = 360°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Count ＝ ${fracHtml('360°', `${numFmt(intDeg)}°`, true)} ＝ ${numFmt(count)}.</div>${buildSolRegularPolySvg({ locale, sides, footer: `${numFmt(count)} × ${numFmt(intDeg)}° = 360°` })}</div>`,
  };
});

// ============================================================================
// ΣΥΓΚΕΝΤΡΩΣΗ ΤΩΝ 18 ΘΕΣΕΩΝ (12 ΑΣΚΗΣΕΙΣ + 6 ΠΡΟΒΛΗΜΑΤΑ)
// ============================================================================
const POOLS = [
  POOL_04_A1_MCQ,
  POOL_04_A2_INPUT,
  POOL_05_A1_MCQ,
  POOL_05_A2_INPUT,
  POOL_06_A1_X_COORD,
  POOL_06_A2_Y_COORD,
  POOL_07_A1_MCQ,
  POOL_07_A2_INPUT,
  POOL_08_A1_MCQ,
  POOL_08_A2_INPUT,
  POOL_09_A1_MCQ,
  POOL_09_A2_INPUT,
  POOL_PROB_04_VECTORS,
  POOL_PROB_05_ISOMETRY,
  POOL_PROB_06_CARTESIAN,
  POOL_PROB_07_ROTATION,
  POOL_PROB_08_SYM180,
  POOL_PROB_09_TESSELLATION,
];

export default function Epanalipsi2Ask() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale] || I18N.el;

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const generateQuestions = () => {
    const usedQuestions = new Set();

    const selected = POOLS.map((pool, idx) => {
      const shuffledPool = shuffleArray(pool);
      let chosen = null;

      for (const gen of shuffledPool) {
        const candidate = gen(locale);
        const plainQ = extractPlainText(candidate.question);
        if (!usedQuestions.has(plainQ)) {
          usedQuestions.add(plainQ);
          chosen = candidate;
          break;
        }
      }

      if (!chosen) {
        chosen = shuffledPool[0](locale);
      }

      return {
        id: idx + 1,
        ...chosen,
      };
    });

    setQuestions(selected);
    setAnswers({});
    setSubmitted(false);
    setScore(0);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    generateQuestions();
  }, [locale]);

  const handleInputChange = (id, val) => {
    if (submitted) return;
    let clean = val.replace(/\./g, ',');
    clean = clean.replace(/[^0-9,-]/g, '');

    if (clean.indexOf('-') > 0) {
      clean = clean.replace(/-/g, '');
    }
    const minusCount = (clean.match(/-/g) || []).length;
    if (minusCount > 1) {
      clean = '-' + clean.replace(/-/g, '');
    }

    const commaCount = (clean.match(/,/g) || []).length;
    if (commaCount > 1) {
      const parts = clean.split(',');
      clean = parts[0] + ',' + parts.slice(1).join('');
    }

    if (clean.length > 10) return;

    setAnswers((prev) => ({ ...prev, [id]: clean }));
  };

  const handleMCQSelect = (id, option) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [id]: option }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitted) return;

    let totalCorrect = 0;
    questions.forEach((q) => {
      const rawUser = answers[q.id] || '';
      const rawCorrect = q.correctAnswer || '';

      if (q.type === 'input') {
        const numUser = parseFloat(rawUser.replace(/\s+/g, '').replace(/,/g, '.'));
        const numCorrect = parseFloat(rawCorrect.replace(/\s+/g, '').replace(/,/g, '.'));

        if (!isNaN(numUser) && !isNaN(numCorrect)) {
          if (Math.abs(numUser - numCorrect) <= 0.05) {
            totalCorrect += 1;
          }
        }
      } else {
        const cleanUser = rawUser.trim().toUpperCase().replace(/\s+/g, '');
        const cleanCorrect = rawCorrect.trim().toUpperCase().replace(/\s+/g, '');
        if (cleanUser === cleanCorrect) {
          totalCorrect += 1;
        }
      }
    });

    setScore(totalCorrect);
    setSubmitted(true);
  };

  const answeredCount = Object.keys(answers).filter(
    (k) => answers[k] && String(answers[k]).trim() !== ''
  ).length;

  const totalQuestionsCount = questions.length || 18;
  const scorePercentage = Math.round((score / totalQuestionsCount) * 100);

  // Δυναμικό JSON-LD Schema (BreadcrumbList + Quiz)
  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/b-gymnasiou/30-epanalipsi-2`;

  const jsonLd = useMemo(() => {
    const schemaQuestions = questions.map((q) => {
      const cleanQuestionText = extractPlainText(q.question);
      const cleanCorrectText = extractPlainText(q.correctAnswer);
      const cleanExplanation =
        extractPlainText(q.solution) || t.schemaDefaultExplanation;

      const suggestedAnswers =
        q.type === 'mcq' && Array.isArray(q.options)
          ? q.options
              .filter((opt) => extractPlainText(opt) !== cleanCorrectText)
              .map((opt, idx) => ({
                '@type': 'Answer',
                position: idx + 2,
                text: extractPlainText(opt),
              }))
          : [];

      return {
        '@type': 'Question',
        name: extractPlainText(q.topic),
        text: cleanQuestionText,
        acceptedAnswer: {
          '@type': 'Answer',
          position: 1,
          text: cleanCorrectText,
          answerExplanation: {
            '@type': 'Comment',
            text: cleanExplanation,
          },
        },
        ...(suggestedAnswers.length > 0 ? { suggestedAnswer: suggestedAnswers } : {}),
      };
    });

    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: t.breadcrumbHome,
              item: `${baseUrl}/`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: t.breadcrumbGrade,
              item: `${baseUrl}/b-gymnasiou`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: t.breadcrumbTopic,
              item: pageUrl,
            },
          ],
        },
        {
          '@type': 'Quiz',
          name: t.pageTitle,
          description: t.pageDesc,
          url: pageUrl,
          inLanguage: locale,
          educationalLevel: t.navGrade,
          typicalAgeRange: '13-14',
          isAccessibleForFree: true,
          provider: {
            '@id': 'https://learnmaths.gr/#organization',
          },
          hasPart: schemaQuestions,
        },
      ],
    };
  }, [questions, locale, baseUrl, pageUrl, t]);

  return (
    <Layout
      title={t.pageTitle}
      description={t.pageDesc}
      backUrl="/b-gymnasiou"
      backText={t.navGrade}
      hideFooter={true}
      actionButton={
        <Link
          href="/b-gymnasiou"
          locale={locale}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-xs sm:text-sm transition-all shadow-md shrink-0"
        >
          <span>📚</span>
          <span>{toCleanUppercase(t.backToGradeBtn)}</span>
        </Link>
      }
    >
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Head>

      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] mx-auto px-3 sm:px-6 lg:px-12 2xl:px-16 4k:px-24 py-6 pb-32 sm:pb-36 space-y-8 overflow-x-hidden box-border">
        {/* Banner Header */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-800 text-white p-5 sm:p-10 shadow-xl border border-indigo-700/50 min-w-0">
          <div className="max-w-4xl space-y-3 min-w-0">
            <span className="inline-block px-3 py-1 rounded-full text-xs sm:text-sm font-bold tracking-wider bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 break-words [overflow-wrap:anywhere]">
              {toCleanUppercase(t.bannerBadge)}
            </span>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white break-words [overflow-wrap:anywhere]">
              {t.bannerTitle}
            </h1>
            <p className="text-sm sm:text-base text-indigo-100/90 leading-relaxed break-words [overflow-wrap:anywhere]">
              {t.bannerSubtitle}
            </p>
          </div>
        </section>

        {/* Φόρμα Ασκήσεων */}
        <form onSubmit={handleSubmit} className="space-y-6 min-w-0">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 sm:gap-6 min-w-0">
            {questions.map((q) => {
              const rawUser = answers[q.id] || '';
              const rawCorrect = q.correctAnswer || '';

              let isCorrect = false;
              if (submitted) {
                if (q.type === 'input') {
                  const numUser = parseFloat(rawUser.replace(/\s+/g, '').replace(/,/g, '.'));
                  const numCorrect = parseFloat(rawCorrect.replace(/\s+/g, '').replace(/,/g, '.'));
                  if (!isNaN(numUser) && !isNaN(numCorrect)) {
                    isCorrect = Math.abs(numUser - numCorrect) <= 0.05;
                  }
                } else {
                  isCorrect =
                    rawUser.trim().toUpperCase().replace(/\s+/g, '') ===
                    rawCorrect.trim().toUpperCase().replace(/\s+/g, '');
                }
              }

              const isProblem = q.id >= 13;

              return (
                <div
                  key={q.id}
                  className={`bg-white rounded-2xl p-4 sm:p-6 border transition-all shadow-sm flex flex-col justify-between space-y-4 min-w-0 overflow-hidden ${
                    isProblem ? 'border-amber-200 bg-amber-50/15' : 'border-slate-200'
                  } ${
                    submitted
                      ? isCorrect
                        ? 'border-emerald-400 ring-2 ring-emerald-100'
                        : 'border-rose-400 ring-2 ring-rose-100'
                      : 'hover:border-indigo-300'
                  }`}
                >
                  <div className="space-y-3 min-w-0">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-lg font-extrabold text-xs sm:text-sm shrink-0 ${
                            isProblem ? 'bg-amber-100 text-amber-900' : 'bg-indigo-50 text-indigo-700'
                          }`}
                        >
                          {q.id}
                        </span>
                        {isProblem && (
                          <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded shrink-0">
                            {toCleanUppercase(t.problemBadge)}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase bg-slate-100 px-2.5 py-1 rounded-md break-words [overflow-wrap:anywhere]">
                        {toCleanUppercase(q.topic)}
                      </span>
                    </div>

                    <div
                      className="text-slate-900 font-semibold text-base sm:text-lg leading-snug break-words [overflow-wrap:anywhere]"
                      dangerouslySetInnerHTML={{ __html: q.question }}
                    />
                  </div>

                  {/* Χειριστήρια Απάντησης */}
                  <div className="space-y-2 pt-2 min-w-0">
                    {q.type === 'input' ? (
                      <div className="relative w-full max-w-xs min-w-0">
                        <input
                          type="text"
                          inputMode="decimal"
                          maxLength={10}
                          disabled={submitted}
                          placeholder={t.inputPlaceholder}
                          value={rawUser}
                          onChange={(e) => handleInputChange(q.id, e.target.value)}
                          className={`w-full h-11 px-4 text-base font-bold rounded-xl border transition-all outline-none font-mono ${
                            submitted
                              ? isCorrect
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                                : 'bg-rose-50 border-rose-500 text-rose-950'
                              : 'bg-slate-50 border-slate-300 focus:bg-white focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 text-slate-900'
                          }`}
                        />
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0">
                        {q.options.map((opt, oIdx) => {
                          const isSelected = rawUser === opt;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={submitted}
                              onClick={() => handleMCQSelect(q.id, opt)}
                              className={`min-h-[44px] py-2.5 px-3 text-xs sm:text-sm font-bold rounded-xl border text-left flex items-center justify-between transition-all touch-manipulation active:scale-[0.98] break-words whitespace-normal leading-snug flex-1 min-w-0 ${
                                isSelected
                                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                              } ${submitted ? 'cursor-default' : ''}`}
                            >
                              <span
                                className="break-words [overflow-wrap:anywhere]"
                                dangerouslySetInnerHTML={{ __html: opt }}
                              />
                              {isSelected && <span className="ml-2 shrink-0">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Feedback & Αναλυτική Λύση (Εμφάνιση ΜΟΝΟ μετά την υποβολή) */}
                    {submitted && (
                      <div
                        className={`p-4 rounded-xl text-xs sm:text-sm space-y-3 mt-3 border min-w-0 overflow-hidden ${
                          isCorrect
                            ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                            : 'bg-rose-50/80 border-rose-200 text-rose-950'
                        }`}
                      >
                        {isCorrect ? (
                          <div className="font-black flex items-center gap-1.5 text-emerald-700 text-sm sm:text-base">
                            <span>✅</span>
                            <span>{toCleanUppercase(t.correctBadge)}</span>
                          </div>
                        ) : (
                          <div className="space-y-1.5 min-w-0">
                            <div className="font-black flex items-center gap-1.5 text-rose-700 text-sm sm:text-base">
                              <span>❌</span>
                              <span>{toCleanUppercase(t.wrongBadge)}</span>
                            </div>
                            <div className="text-xs sm:text-sm font-bold text-slate-800 bg-white/90 py-1.5 px-3 rounded-lg border border-rose-200 inline-block font-mono break-words [overflow-wrap:anywhere]">
                              {toCleanUppercase(t.correctAnswerLabel)}&nbsp;&nbsp;
                              <span
                                className="text-emerald-700 font-black"
                                dangerouslySetInnerHTML={{ __html: q.correctAnswer }}
                              />
                            </div>
                          </div>
                        )}

                        <div
                          className="text-slate-700 leading-loose font-normal pt-2 border-t border-slate-200/60 break-words [overflow-wrap:anywhere] max-w-full"
                          dangerouslySetInnerHTML={{ __html: q.solution }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Κουμπιά Υποβολής / Ανανέωσης Εντός Σελίδας */}
          <div className="flex justify-center pt-4">
            {!submitted ? (
              <button
                type="submit"
                disabled={answeredCount === 0}
                className="w-full sm:w-auto min-w-[260px] h-13 px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-sm sm:text-base rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span>🎯</span>
                <span>{toCleanUppercase(t.btnSubmit)}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={generateQuestions}
                className="w-full sm:w-auto min-w-[260px] h-13 px-8 py-3.5 bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 font-black text-sm sm:text-base rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span>🔄</span>
                <span>{toCleanUppercase(t.btnNewExercises)}</span>
              </button>
            )}
          </div>
        </form>
      </div>

      {/* FIXED BOTTOM SCORE BAR */}
      <div className="fixed bottom-0 left-0 w-full z-50 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 text-white py-3 px-3 sm:px-8 shadow-2xl">
        <div className="max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] mx-auto flex items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-6 min-w-0">
            <div>
              <div className="text-[10px] sm:text-xs text-slate-400 font-bold uppercase tracking-wider truncate">
                {submitted ? toCleanUppercase(t.finalScore) : toCleanUppercase(t.progress)}
              </div>
              <div className="text-base sm:text-xl font-black text-amber-400 font-mono">
                {submitted ? `${score} / ${totalQuestionsCount}` : `${answeredCount} / ${totalQuestionsCount}`}
              </div>
            </div>

            {submitted && (
              <div className="border-l border-slate-700 pl-3 sm:pl-6 hidden xs:block">
                <div className="text-[10px] sm:text-xs text-slate-400 font-bold uppercase tracking-wider">
                  {toCleanUppercase(t.successRate)}
                </div>
                <div
                  className={`text-base sm:text-xl font-black font-mono ${
                    scorePercentage >= 80
                      ? 'text-emerald-400'
                      : scorePercentage >= 50
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                >
                  {scorePercentage}%
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={generateQuestions}
              className="px-3 sm:px-4 py-2 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-bold text-xs sm:text-sm rounded-xl border border-slate-700 transition flex items-center gap-1.5"
            >
              <span>🔄</span>
              <span className="hidden sm:inline">{toCleanUppercase(t.btnNewExercises)}</span>
            </button>

            {!submitted ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={answeredCount === 0}
                className="px-4 sm:px-6 py-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center gap-1.5"
              >
                <span>🎯</span>
                <span>{toCleanUppercase(t.btnCheck)}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={generateQuestions}
                className="px-4 sm:px-6 py-2 bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-md transition"
              >
                {toCleanUppercase(t.btnRetry)}
              </button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}