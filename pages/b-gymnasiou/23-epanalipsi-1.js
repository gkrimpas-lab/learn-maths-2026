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

const makeUniqueOptions = (correct, wrongCandidates) => {
  const unique = new Set([String(correct)]);
  for (const opt of wrongCandidates) {
    if (opt !== undefined && opt !== null && opt !== '') {
      unique.add(String(opt));
    }
    if (unique.size === 4) break;
  }
  const hasDegree = String(correct).includes('°');
  let count = 1;
  while (unique.size < 4) {
    const baseNum = Number(String(correct).replace(/[^0-9.-]/g, '')) || 10;
    unique.add(hasDegree ? `${baseNum + count * 3}°` : `${baseNum + count * 2}`);
    count++;
  }
  return shuffleArray(Array.from(unique));
};

// ============================================================================
// SVG ΣΧΗΜΑΤΑ ΛΥΣΕΩΝ ΓΙΑ ΚΥΚΛΟ, ΚΑΝΟΝΙΚΑ ΠΟΛΥΓΩΝΑ & ΠΥΘΑΓΟΡΕΙΟ
// ============================================================================
function buildCircleSvg({
  locale = 'el',
  mode = 'centralInscribed',
  centralDeg = 80,
  inscribedDeg = 40,
  footerText = '',
  ariaLabel = '',
}) {
  const isEn = locale === 'en';
  const cx = 180;
  const cy = 92;
  const r = 60;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const lblA = isEn ? 'A' : 'Α';
  const lblB = 'B';
  const lblC = isEn ? 'C' : 'Γ';

  const safeAria =
    ariaLabel ||
    (isEn
      ? 'Circle diagram showing central and inscribed angles'
      : 'Διάγραμμα κύκλου με επίκεντρη και εγγεγραμμένη γωνία');

  if (mode === 'semicircle') {
    const dA = { x: cx - r, y: cy + 6 };
    const dB = { x: cx + r, y: cy + 6 };
    const dC = {
      x: Number((cx + r * Math.cos(toRad(235))).toFixed(1)),
      y: Number((cy + 6 + r * Math.sin(toRad(235))).toFixed(1)),
    };
    return `
      <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
        <svg viewBox="0 0 360 184" role="img" aria-label="${safeAria}" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
          <circle cx="${cx}" cy="${cy + 6}" r="${r}" fill="#0f172a" stroke="#475569" stroke-width="2" />
          <line x1="${dA.x}" y1="${dA.y}" x2="${dB.x}" y2="${dB.y}" stroke="#f59e0b" stroke-width="2.8" />
          <line x1="${dC.x}" y1="${dC.y}" x2="${dA.x}" y2="${dA.y}" stroke="#38bdf8" stroke-width="2.4" />
          <line x1="${dC.x}" y1="${dC.y}" x2="${dB.x}" y2="${dB.y}" stroke="#38bdf8" stroke-width="2.4" />
          <circle cx="${cx}" cy="${cy + 6}" r="4" fill="#f59e0b" />
          <text x="${cx}" y="${cy + 21}" fill="#fde68a" font-size="11" font-weight="bold" text-anchor="middle">O</text>
          <text x="${dA.x - 12}" y="${dA.y + 4}" fill="#ffffff" font-size="12" font-weight="bold">${lblA}</text>
          <text x="${dB.x + 8}" y="${dB.y + 4}" fill="#ffffff" font-size="12" font-weight="bold">${lblB}</text>
          <text x="${dC.x}" y="${dC.y - 9}" fill="#7dd3fc" font-size="12" font-weight="bold" text-anchor="middle">${lblC} (90°)</text>
          <text x="180" y="176" fill="#cbd5e1" font-size="11" font-weight="bold" text-anchor="middle">${footerText}</text>
        </svg>
      </div>
    `;
  }

  const clampedCentral = Math.max(30, Math.min(170, centralDeg));
  const halfSpan = clampedCentral / 2;
  const ptA = {
    x: Number((cx + r * Math.cos(toRad(90 + halfSpan))).toFixed(1)),
    y: Number((cy + r * Math.sin(toRad(90 + halfSpan))).toFixed(1)),
  };
  const ptB = {
    x: Number((cx + r * Math.cos(toRad(90 - halfSpan))).toFixed(1)),
    y: Number((cy + r * Math.sin(toRad(90 - halfSpan))).toFixed(1)),
  };
  const ptM = {
    x: Number((cx + r * Math.cos(toRad(235))).toFixed(1)),
    y: Number((cy + r * Math.sin(toRad(235))).toFixed(1)),
  };
  const arcAB = `M ${ptB.x} ${ptB.y} A ${r} ${r} 0 0 1 ${ptA.x} ${ptA.y}`;

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 184" role="img" aria-label="${safeAria}" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="#0f172a" stroke="#475569" stroke-width="2" />
        <path d="${arcAB}" fill="none" stroke="#f59e0b" stroke-width="4" stroke-linecap="round" />
        <line x1="${cx}" y1="${cy}" x2="${ptA.x}" y2="${ptA.y}" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="4 3" />
        <line x1="${cx}" y1="${cy}" x2="${ptB.x}" y2="${ptB.y}" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="4 3" />
        <line x1="${ptM.x}" y1="${ptM.y}" x2="${ptA.x}" y2="${ptA.y}" stroke="#38bdf8" stroke-width="2.4" />
        <line x1="${ptM.x}" y1="${ptM.y}" x2="${ptB.x}" y2="${ptB.y}" stroke="#38bdf8" stroke-width="2.4" />
        <circle cx="${cx}" cy="${cy}" r="4.2" fill="#f59e0b" />
        <text x="${cx + 9}" y="${cy - 4}" fill="#fde68a" font-size="11" font-weight="bold">O</text>
        <text x="${ptA.x - 13}" y="${ptA.y + 12}" fill="#ffffff" font-size="12" font-weight="bold">${lblA}</text>
        <text x="${ptB.x + 8}" y="${ptB.y + 12}" fill="#ffffff" font-size="12" font-weight="bold">${lblB}</text>
        <text x="${ptM.x - 7}" y="${ptM.y - 8}" fill="#7dd3fc" font-size="12" font-weight="bold" text-anchor="end">M</text>
        <text x="180" y="176" fill="#cbd5e1" font-size="11" font-weight="bold" text-anchor="middle">${footerText || `${clampedCentral}° / ${inscribedDeg}°`}</text>
      </svg>
    </div>
  `;
}

function buildPolygonSvg({
  locale = 'el',
  sides = 6,
  centralDeg = 60,
  interiorDeg = 120,
  footerText = '',
  ariaLabel = '',
}) {
  const isEn = locale === 'en';
  const cx = 180;
  const cy = 92;
  const r = 60;
  const safeSides = Math.max(3, Math.min(24, Number(sides) || 6));

  const pts = [];
  for (let k = 0; k < safeSides; k++) {
    const angleRad = ((-90 + (360 / safeSides) * k) * Math.PI) / 180;
    pts.push({
      x: Number((cx + r * Math.cos(angleRad)).toFixed(1)),
      y: Number((cy + r * Math.sin(angleRad)).toFixed(1)),
    });
  }
  const pointsAttr = pts.map((p) => `${p.x},${p.y}`).join(' ');
  const p0 = pts[0];
  const p1 = pts[1];

  const safeAria =
    ariaLabel ||
    (isEn
      ? 'Regular polygon inscribed in its circumscribed circle'
      : 'Κανονικό πολύγωνο εγγεγραμμένο στον περιγεγραμμένο κύκλο του');

  const defaultFooter =
    footerText ||
    (isEn
      ? `n = ${safeSides} • ω = ${centralDeg}° • ε = ${interiorDeg}°`
      : `ν = ${safeSides} • ω = ${centralDeg}° • ε = ${interiorDeg}°`);

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 184" role="img" aria-label="${safeAria}" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="#0f172a" stroke="#475569" stroke-width="2" stroke-dasharray="5 4" />
        <polygon points="${pointsAttr}" fill="#1e1b4b" fill-opacity="0.7" stroke="#38bdf8" stroke-width="2.5" />
        <line x1="${cx}" y1="${cy}" x2="${p0.x}" y2="${p0.y}" stroke="#f59e0b" stroke-width="2" />
        <line x1="${cx}" y1="${cy}" x2="${p1.x}" y2="${p1.y}" stroke="#f59e0b" stroke-width="2" />
        <circle cx="${cx}" cy="${cy}" r="4" fill="#f59e0b" />
        <text x="${cx + 9}" y="${cy + 4}" fill="#fde68a" font-size="11" font-weight="bold">O (ω = ${centralDeg}°)</text>
        <text x="${p0.x + 9}" y="${p0.y - 3}" fill="#6ee7b7" font-size="11" font-weight="bold">ε = ${interiorDeg}°</text>
        <text x="180" y="176" fill="#cbd5e1" font-size="11" font-weight="bold" text-anchor="middle">${defaultFooter}</text>
      </svg>
    </div>
  `;
}

function buildTriangleSvg({
  locale = 'el',
  legA = 3,
  legB = 4,
  hypC = 5,
  isRight = true,
  footerText = '',
  ariaLabel = '',
}) {
  const isEn = locale === 'en';
  const lblA = isEn ? 'a' : 'α';
  const lblB = isEn ? 'b' : 'β';
  const lblC = isEn ? 'c' : 'γ';

  const safeA = Math.max(1, Number(legA) || 3);
  const safeB = Math.max(1, Number(legB) || 4);
  const safeC = Math.max(1, Number(hypC) || 5);

  const maxDim = Math.max(safeA, safeB, safeC, 1);
  const scale = 90 / maxDim;

  const x0 = 125;
  const y0 = 146;
  const x1 = Number((x0 + safeA * scale).toFixed(1));
  const y1 = y0;
  const x2 = x0;
  const y2 = Number((y0 - safeB * scale).toFixed(1));

  const safeAria =
    ariaLabel ||
    (isEn
      ? 'Right triangle diagram illustrating Pythagorean theorem'
      : 'Σχήμα τριγώνου με εφαρμογή Πυθαγόρειου θεωρήματος');

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 184" role="img" aria-label="${safeAria}" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        <polygon points="${x0},${y0} ${x1},${y1} ${x2},${y2}" fill="#1e1b4b" fill-opacity="0.75" stroke="${isRight ? '#38bdf8' : '#f43f5e'}" stroke-width="2.6" />
        ${
          isRight
            ? `<polyline points="${x0},${y0 - 11} ${x0 + 11},${y0 - 11} ${x0 + 11},${y0}" fill="none" stroke="#6ee7b7" stroke-width="1.8" />`
            : ''
        }
        <line x1="${x2}" y1="${y2}" x2="${x1}" y2="${y1}" stroke="#f59e0b" stroke-width="3" />
        <text x="${(x0 + x1) / 2}" y="${y0 + 16}" fill="#7dd3fc" font-size="11" font-weight="bold" text-anchor="middle">${lblA} = ${safeA}</text>
        <text x="${x0 - 10}" y="${(y0 + y2) / 2}" fill="#6ee7b7" font-size="11" font-weight="bold" text-anchor="end">${lblB} = ${safeB}</text>
        <text x="${(x1 + x2) / 2 + 10}" y="${(y1 + y2) / 2 - 4}" fill="#fde68a" font-size="11" font-weight="bold">${lblC} = ${safeC}</text>
        <text x="180" y="176" fill="#cbd5e1" font-size="11" font-weight="bold" text-anchor="middle">${footerText || `${lblA}=${safeA}, ${lblB}=${safeB}, ${lblC}=${safeC}`}</text>
      </svg>
    </div>
  `;
}

// ============================================================================
// ΣΥΓΚΕΝΤΡΩΤΙΚΟ ΑΝΤΙΚΕΙΜΕΝΟ I18N (el / en)
// ============================================================================
const I18N = {
  el: {
    pageTitle: "Επαναληπτικό Τεστ 1: Γωνίες σε Κύκλο, Κανονικά Πολύγωνα & Πυθαγόρειο | Β' Γυμνασίου",
    pageDesc:
      "15 επαναληπτικές ασκήσεις και προβλήματα (3 ανά κεφάλαιο + 6 προβλήματα) σε επίκεντρη & εγγεγραμμένη γωνία, κανονικά πολύγωνα και Πυθαγόρειο θεώρημα για τη Β' Γυμνασίου.",
    navGrade: "Β' Γυμνασίου",
    theoryBtn: 'ΚΕΦΑΛΑΙΑ Β\' ΓΥΜΝΑΣΙΟΥ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Επαναληπτικό Τεστ 1 (Κεφ. 20, 21, 22)',
    bannerBadge: "ΕΠΑΝΑΛΗΠΤΙΚΟ ΤΕΣΤ 01 • ΚΕΦΑΛΑΙΑ 20, 21 & 22 • Β' ΓΥΜΝΑΣΙΟΥ",
    bannerTitle: 'Επανάληψη Γεωμετρίας: Κύκλος, Κανονικά Πολύγωνα & Πυθαγόρειο Θεώρημα',
    bannerSubtitle:
      '15 επιλεγμένες ασκήσεις (9 βασικές ασκήσεις — 3 ανά κεφάλαιο — και 6 συνδυαστικά προβλήματα, 2 από κάθε κεφάλαιο). Πάτησε «ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ» για αναλυτικές λύσεις με σχήματα.',
    problemBadge: 'ΠΡΟΒΛΗΜΑ',
    inputPlaceholder: 'Γράψε την απάντηση...',
    btnSubmit: 'ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ',
    btnNewExercises: 'ΝΕΟ ΕΠΑΝΑΛΗΠΤΙΚΟ ΣΕΤ',
    btnRetry: 'ΕΠΑΝΑΛΗΨΗ',
    btnCheck: 'ΕΛΕΓΧΟΣ',
    finalScore: 'ΤΕΛΙΚΟ ΣΚΟΡ',
    progress: 'ΠΡΟΟΔΟΣ',
    successRate: 'ΕΠΙΤΥΧΙΑ',
    correctBadge: 'ΣΩΣΤΟ',
    wrongBadge: 'ΛΑΘΟΣ',
    correctAnswerLabel: 'ΣΩΣΤΗ ΑΠΑΝΤΗΣΗ:',
    schemaDefaultExplanation: 'Αναλυτική λύση βήμα προς βήμα.',
  },
  en: {
    pageTitle: 'Review Quiz 1: Circle Angles, Regular Polygons & Pythagorean Theorem | Grade 8',
    pageDesc:
      '15 review exercises and word problems (3 per chapter + 6 problems) on central & inscribed angles, regular polygons, and the Pythagorean theorem for Grade 8.',
    navGrade: 'Grade 8',
    theoryBtn: 'GRADE 8 CHAPTERS',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Review Quiz 1 (Ch. 20, 21, 22)',
    bannerBadge: 'REVIEW TEST 01 • CHAPTERS 20, 21 & 22 • 8TH GRADE',
    bannerTitle: 'Geometry Review: Circle Angles, Regular Polygons & Pythagorean Theorem',
    bannerSubtitle:
      '15 selected exercises (9 core exercises — 3 per chapter — plus 6 word problems, 2 from each chapter). Click "CHECK ANSWERS" for step-by-step solutions with diagrams.',
    problemBadge: 'PROBLEM',
    inputPlaceholder: 'Enter your answer...',
    btnSubmit: 'CHECK ANSWERS',
    btnNewExercises: 'NEW REVIEW SET',
    btnRetry: 'RETRY',
    btnCheck: 'CHECK',
    finalScore: 'FINAL SCORE',
    progress: 'PROGRESS',
    successRate: 'SUCCESS',
    correctBadge: 'CORRECT',
    wrongBadge: 'WRONG',
    correctAnswerLabel: 'CORRECT ANSWER:',
    schemaDefaultExplanation: 'Step-by-step geometric solution.',
  },
};

// ============================================================================
// 15 ΑΝΕΞΑΡΤΗΤΕΣ ΔΕΞΑΜΕΝΕΣ (10 ΕΚΔΟΧΕΣ ΑΝΑ ΘΕΣΗ = 150 ΕΡΩΤΗΣΕΙΣ)
// Θέσεις 1–3: Κεφ. 20 | Θέσεις 4–6: Κεφ. 21 | Θέσεις 7–9: Κεφ. 22
// Θέσεις 10–11: Προβλήματα Κεφ. 20 | Θέσεις 12–13: Προβλήματα Κεφ. 21 | Θέσεις 14–15: Προβλήματα Κεφ. 22
// ============================================================================

// Θέση 1 (Κεφ. 20 - Άσκηση 1): Εγγεγραμμένη από Επίκεντρη Γωνία (10 Input)
const POOL_01_CH20_INSCRIBED = [44, 52, 64, 72, 84, 92, 104, 112, 124, 136].map((central) => (locale) => {
  const inscribed = central / 2;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΚΕΦ. 20 • ΕΓΓΕΓΡΑΜΜΕΝΗ ΓΩΝΙΑ' : 'CH. 20 • INSCRIBED ANGLE',
    question:
      locale === 'el'
        ? `Σε κύκλο με κέντρο Ο, η επίκεντρη γωνία ΑΟΒ έχει μέτρο <strong>${numFmt(central)}°</strong>. Πόσες μοίρες είναι η εγγεγραμμένη γωνία <strong>ΑΜΒ</strong> που βαίνει στο ίδιο τόξο ΑΒ;`
        : `In a circle centered at O, central angle AOB measures <strong>${numFmt(central)}°</strong>. How many degrees is inscribed angle <strong>AMB</strong> intercepting the same arc AB?`,
    correctAnswer: String(inscribed),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Επίκεντρη ΑΟΒ ＝ ${numFmt(central)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>ΑΜΒ ＝</span>${fracHtml(`${numFmt(central)}°`, 2)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(inscribed)}°.</strong></div>${buildCircleSvg({ locale, centralDeg: central, inscribedDeg: inscribed, footerText: `ΑΟΒ = ${numFmt(central)}° • ΑΜΒ = ${numFmt(inscribed)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Central AOB ＝ ${numFmt(central)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>AMB ＝</span>${fracHtml(`${numFmt(central)}°`, 2)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(inscribed)}°.</strong></div>${buildCircleSvg({ locale, centralDeg: central, inscribedDeg: inscribed, footerText: `AOB = ${numFmt(central)}° • AMB = ${numFmt(inscribed)}°` })}</div>`,
  };
});

// Θέση 2 (Κεφ. 20 - Άσκηση 2): Επίκεντρη από Εγγεγραμμένη Γωνία (10 Input)
const POOL_02_CH20_CENTRAL = [23, 27, 31, 34, 38, 41, 47, 53, 58, 63].map((inscribed) => (locale) => {
  const central = inscribed * 2;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΚΕΦ. 20 • ΕΠΙΚΕΝΤΡΗ ΓΩΝΙΑ' : 'CH. 20 • CENTRAL ANGLE',
    question:
      locale === 'el'
        ? `Σε κύκλο με κέντρο Ο, η εγγεγραμμένη γωνία ΑΓΒ έχει μέτρο <strong>${numFmt(inscribed)}°</strong>. Πόσες μοίρες είναι η επίκεντρη γωνία <strong>ΑΟΒ</strong> που βαίνει στο ίδιο τόξο;`
        : `In a circle centered at O, inscribed angle ACB measures <strong>${numFmt(inscribed)}°</strong>. How many degrees is central angle <strong>AOB</strong> intercepting the same arc?`,
    correctAnswer: String(central),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Εγγεγραμμένη ΑΓΒ ＝ ${numFmt(inscribed)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>ΑΟΒ ＝ 2 · ${numFmt(inscribed)}°</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(central)}°.</strong></div>${buildCircleSvg({ locale, centralDeg: central, inscribedDeg: inscribed, footerText: `ΑΟΒ = 2 × ${numFmt(inscribed)}° = ${numFmt(central)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Inscribed ACB ＝ ${numFmt(inscribed)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>AOB ＝ 2 · ${numFmt(inscribed)}°</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(central)}°.</strong></div>${buildCircleSvg({ locale, centralDeg: central, inscribedDeg: inscribed, footerText: `AOB = 2 × ${numFmt(inscribed)}° = ${numFmt(central)}°` })}</div>`,
  };
});

// Θέση 3 (Κεφ. 20 - Άσκηση 3): Εγγεγραμμένη σε Ημικύκλιο & Ορθογώνιο Τρίγωνο (10 MCQ)
const POOL_03_CH20_SEMICIRCLE_MCQ = [22, 26, 31, 35, 39, 43, 48, 52, 57, 64].map((angA) => (locale) => {
  const angB = 90 - angA;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'mcq',
    topic: locale === 'el' ? 'ΚΕΦ. 20 • ΕΓΓΕΓΡΑΜΜΕΝΗ ΣΕ ΗΜΙΚΥΚΛΙΟ' : 'CH. 20 • ANGLE IN SEMICIRCLE',
    question:
      locale === 'el'
        ? `Το τμήμα ΑΒ είναι <strong>διάμετρος</strong> κύκλου και το σημείο Γ βρίσκεται πάνω στον κύκλο. Αν η γωνία ΒΑΓ ＝ <strong>${numFmt(angA)}°</strong>, πόσες μοίρες είναι η γωνία <strong>ΑΒΓ</strong>;`
        : `Segment AB is a <strong>diameter</strong> of a circle and point C lies on the circle. If angle BAC ＝ <strong>${numFmt(angA)}°</strong>, how many degrees is angle <strong>ABC</strong>?`,
    options: makeUniqueOptions(`${numFmt(angB)}°`, [
      `${numFmt(180 - angA)}°`,
      `${numFmt(angA)}°`,
      '90°',
    ]),
    correctAnswer: `${numFmt(angB)}°`,
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Διάμετρος ΑΒ ➔ Γ ＝ 90°.</div><div class="flex flex-wrap items-center gap-1.5"><span>ΑΒΓ ＝ 90° － ${numFmt(angA)}°</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(angB)}°.</strong></div>${buildCircleSvg({ locale, mode: 'semicircle', footerText: `Γ = 90° • Β = 90° − ${numFmt(angA)}° = ${numFmt(angB)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Diameter AB ➔ C ＝ 90°.</div><div class="flex flex-wrap items-center gap-1.5"><span>ABC ＝ 90° － ${numFmt(angA)}°</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(angB)}°.</strong></div>${buildCircleSvg({ locale, mode: 'semicircle', footerText: `C = 90° • B = 90° − ${numFmt(angA)}° = ${numFmt(angB)}°` })}</div>`,
  };
});

// Θέση 4 (Κεφ. 21 - Άσκηση 1): Κεντρική Γωνία Κανονικού ν-γώνου (10 Input)
const POOL_04_CH21_CENTRAL_POLY = [3, 4, 5, 6, 8, 9, 10, 12, 15, 20].map((n) => (locale) => {
  const omega = 360 / n;
  const eps = 180 - omega;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΚΕΦ. 21 • ΚΕΝΤΡΙΚΗ ΓΩΝΙΑ ΠΟΛΥΓΩΝΟΥ' : 'CH. 21 • POLYGON CENTRAL ANGLE',
    question:
      locale === 'el'
        ? `Πόσες μοίρες είναι η <strong>κεντρική γωνία ω</strong> ενός κανονικού πολυγώνου με <strong>ν ＝ ${numFmt(n)} πλευρές</strong>;`
        : `How many degrees is the <strong>central angle ω</strong> of a regular polygon with <strong>n ＝ ${numFmt(n)} sides</strong>?`,
    correctAnswer: String(omega),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Τύπος: ω ＝ 360° / ν (με ν ＝ ${numFmt(n)}).</div><div class="flex flex-wrap items-center gap-1.5"><span>ω ＝</span>${fracHtml('360°', numFmt(n), true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(omega)}°.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Formula: ω ＝ 360° / n (with n ＝ ${numFmt(n)}).</div><div class="flex flex-wrap items-center gap-1.5"><span>ω ＝</span>${fracHtml('360°', numFmt(n), true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(omega)}°.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`,
  };
});

// Θέση 5 (Κεφ. 21 - Άσκηση 2): Εσωτερική Γωνία Κανονικού ν-γώνου (10 Input)
const POOL_05_CH21_INTERIOR_POLY = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18].map((n) => (locale) => {
  const omega = 360 / n;
  const eps = 180 - omega;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΚΕΦ. 21 • ΕΣΩΤΕΡΙΚΗ ΓΩΝΙΑ ΠΟΛΥΓΩΝΟΥ' : 'CH. 21 • POLYGON INTERIOR ANGLE',
    question:
      locale === 'el'
        ? `Πόσες μοίρες είναι κάθε <strong>εσωτερική γωνία ε</strong> ενός κανονικού πολυγώνου με <strong>ν ＝ ${numFmt(n)} πλευρές</strong>;`
        : `How many degrees is each <strong>interior angle ε</strong> of a regular polygon with <strong>n ＝ ${numFmt(n)} sides</strong>?`,
    correctAnswer: String(eps),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">1. Κεντρική ω ＝ 360° / ${numFmt(n)} ＝ ${numFmt(omega)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. Εσωτερική ε ＝ 180° － ${numFmt(omega)}°</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(eps)}°.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">1. Central ω ＝ 360° / ${numFmt(n)} ＝ ${numFmt(omega)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. Interior ε ＝ 180° － ${numFmt(omega)}°</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(eps)}°.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`,
  };
});

// Θέση 6 (Κεφ. 21 - Άσκηση 3): Εύρεση Πλήθους Πλευρών ν (10 MCQ)
const POOL_06_CH21_SIDES_MCQ = [60, 90, 108, 120, 135, 140, 144, 150, 156, 160].map((eps) => (locale) => {
  const omega = 180 - eps;
  const n = 360 / omega;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'mcq',
    topic: locale === 'el' ? 'ΚΕΦ. 21 • ΠΛΗΘΟΣ ΠΛΕΥΡΩΝ (ν)' : 'CH. 21 • NUMBER OF SIDES (n)',
    question:
      locale === 'el'
        ? `Ένα κανονικό πολύγωνο έχει κάθε εσωτερική του γωνία ίση με <strong>${numFmt(eps)}°</strong>. Πόσες πλευρές (<strong>ν</strong>) έχει;`
        : `A regular polygon has each interior angle equal to <strong>${numFmt(eps)}°</strong>. How many sides (<strong>n</strong>) does it have?`,
    options: makeUniqueOptions(`${numFmt(n)}`, [
      `${numFmt(n + 2)}`,
      `${numFmt(Math.max(3, n - 1))}`,
      `${numFmt(omega)}`,
    ]),
    correctAnswer: `${numFmt(n)}`,
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">1. ω ＝ 180° － ${numFmt(eps)}° ＝ ${numFmt(omega)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. ν ＝</span>${fracHtml('360°', `${numFmt(omega)}°`, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(n)}.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">1. ω ＝ 180° － ${numFmt(eps)}° ＝ ${numFmt(omega)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. n ＝</span>${fracHtml('360°', `${numFmt(omega)}°`, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(n)}.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`,
  };
});

// Θέση 7 (Κεφ. 22 - Άσκηση 1): Υπολογισμός Υποτείνουσας γ (10 Input)
const POOL_07_CH22_HYPOTENUSE = [
  { a: 3, b: 4, c: 5 },
  { a: 6, b: 8, c: 10 },
  { a: 5, b: 12, c: 13 },
  { a: 8, b: 15, c: 17 },
  { a: 9, b: 12, c: 15 },
  { a: 12, b: 16, c: 20 },
  { a: 7, b: 24, c: 25 },
  { a: 10, b: 24, c: 26 },
  { a: 15, b: 20, c: 25 },
  { a: 18, b: 24, c: 30 },
].map((item) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const sum = item.a * item.a + item.b * item.b;

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΚΕΦ. 22 • ΥΠΟΤΕΙΝΟΥΣΑ ΟΡΘΟΓΩΝΙΟΥ' : 'CH. 22 • HYPOTENUSE',
    question:
      locale === 'el'
        ? `Σε ορθογώνιο τρίγωνο οι κάθετες πλευρές έχουν μήκη <strong>α ＝ ${numFmt(item.a)} cm</strong> και <strong>β ＝ ${numFmt(item.b)} cm</strong>. Ποιο είναι το μήκος της υποτείνουσας <strong>γ</strong> σε cm;`
        : `In a right triangle, the legs measure <strong>a ＝ ${numFmt(item.a)} cm</strong> and <strong>b ＝ ${numFmt(item.b)} cm</strong>. What is the length of hypotenuse <strong>c</strong> in cm?`,
    correctAnswer: String(item.c),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">γ² ＝ ${numFmt(item.a)}² ＋ ${numFmt(item.b)}² ＝ ${numFmt(sum)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>γ ＝ √${numFmt(sum)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.c)} cm.</strong></div>${buildTriangleSvg({ locale, legA: item.a, legB: item.b, hypC: item.c, isRight: true })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">c² ＝ ${numFmt(item.a)}² ＋ ${numFmt(item.b)}² ＝ ${numFmt(sum)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>c ＝ √${numFmt(sum)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.c)} cm.</strong></div>${buildTriangleSvg({ locale, legA: item.a, legB: item.b, hypC: item.c, isRight: true })}</div>`,
  };
});

// Θέση 8 (Κεφ. 22 - Άσκηση 2): Υπολογισμός Κάθετης Πλευράς β (10 Input)
const POOL_08_CH22_LEG = [
  { a: 3, c: 5, b: 4 },
  { a: 6, c: 10, b: 8 },
  { a: 5, c: 13, b: 12 },
  { a: 8, c: 17, b: 15 },
  { a: 9, c: 15, b: 12 },
  { a: 12, c: 20, b: 16 },
  { a: 7, c: 25, b: 24 },
  { a: 10, c: 26, b: 24 },
  { a: 15, c: 25, b: 20 },
  { a: 18, c: 30, b: 24 },
].map((item) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const diff = item.c * item.c - item.a * item.a;

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΚΕΦ. 22 • ΚΑΘΕΤΗ ΠΛΕΥΡΑ ΟΡΘΟΓΩΝΙΟΥ' : 'CH. 22 • RIGHT TRIANGLE LEG',
    question:
      locale === 'el'
        ? `Σε ορθογώνιο τρίγωνο η υποτείνουσα είναι <strong>γ ＝ ${numFmt(item.c)} cm</strong> και η μία κάθετη είναι <strong>α ＝ ${numFmt(item.a)} cm</strong>. Ποιο είναι το μήκος της άλλης κάθετης <strong>β</strong> σε cm;`
        : `In a right triangle, the hypotenuse is <strong>c ＝ ${numFmt(item.c)} cm</strong> and one leg is <strong>a ＝ ${numFmt(item.a)} cm</strong>. What is the length of the other leg <strong>b</strong> in cm?`,
    correctAnswer: String(item.b),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">β² ＝ ${numFmt(item.c)}² － ${numFmt(item.a)}² ＝ ${numFmt(diff)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>β ＝ √${numFmt(diff)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.b)} cm.</strong></div>${buildTriangleSvg({ locale, legA: item.a, legB: item.b, hypC: item.c, isRight: true })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">b² ＝ ${numFmt(item.c)}² － ${numFmt(item.a)}² ＝ ${numFmt(diff)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>b ＝ √${numFmt(diff)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.b)} cm.</strong></div>${buildTriangleSvg({ locale, legA: item.a, legB: item.b, hypC: item.c, isRight: true })}</div>`,
  };
});

// Θέση 9 (Κεφ. 22 - Άσκηση 3): Έλεγχος με Αντίστροφο Πυθαγόρειο Θεώρημα (10 MCQ)
const POOL_09_CH22_CONVERSE_MCQ = [
  { s1: 3, s2: 4, s3: 5, isRight: true },
  { s1: 4, s2: 5, s3: 6, isRight: false },
  { s1: 5, s2: 12, s3: 13, isRight: true },
  { s1: 5, s2: 6, s3: 8, isRight: false },
  { s1: 6, s2: 8, s3: 10, isRight: true },
  { s1: 6, s2: 7, s3: 9, isRight: false },
  { s1: 8, s2: 15, s3: 17, isRight: true },
  { s1: 4, s2: 7, s3: 8, isRight: false },
  { s1: 9, s2: 12, s3: 15, isRight: true },
  { s1: 7, s2: 9, s3: 11, isRight: false },
].map((item) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const left = item.s1 * item.s1 + item.s2 * item.s2;
  const right = item.s3 * item.s3;
  const correct =
    locale === 'el'
      ? item.isRight
        ? 'Ναι, είναι ορθογώνιο'
        : 'Όχι, δεν είναι ορθογώνιο'
      : item.isRight
      ? 'Yes, it is a right triangle'
      : 'No, it is not a right triangle';

  return {
    type: 'mcq',
    topic: locale === 'el' ? 'ΚΕΦ. 22 • ΑΝΤΙΣΤΡΟΦΟ ΠΥΘΑΓΟΡΕΙΟΥ' : 'CH. 22 • CONVERSE TEST',
    question:
      locale === 'el'
        ? `Ένα τρίγωνο έχει πλευρές <strong>${numFmt(item.s1)} cm</strong>, <strong>${numFmt(item.s2)} cm</strong> και <strong>${numFmt(item.s3)} cm</strong>. Σύμφωνα με το αντίστροφο Πυθαγόρειο θεώρημα, είναι ορθογώνιο;`
        : `A triangle has sides <strong>${numFmt(item.s1)} cm</strong>, <strong>${numFmt(item.s2)} cm</strong>, and <strong>${numFmt(item.s3)} cm</strong>. By the converse of the Pythagorean theorem, is it a right triangle?`,
    options: makeUniqueOptions(
      correct,
      locale === 'el'
        ? ['Ναι, είναι ορθογώνιο', 'Όχι, δεν είναι ορθογώνιο', 'Είναι ισόπλευρο', 'Είναι ισοσκελές']
        : ['Yes, it is a right triangle', 'No, it is not a right triangle', 'It is equilateral', 'It is isosceles']
    ),
    correctAnswer: correct,
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">${numFmt(item.s1)}² ＋ ${numFmt(item.s2)}² ＝ ${numFmt(left)} και ${numFmt(item.s3)}² ＝ ${numFmt(right)}.</div><div>Επειδή ${numFmt(left)} ${item.isRight ? '＝' : '≠'} ${numFmt(right)}, <strong>${correct}</strong>.</div>${buildTriangleSvg({ locale, legA: item.s1, legB: item.s2, hypC: item.s3, isRight: item.isRight, footerText: `${numFmt(left)} ${item.isRight ? '=' : '≠'} ${numFmt(right)}` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">${numFmt(item.s1)}² ＋ ${numFmt(item.s2)}² ＝ ${numFmt(left)} and ${numFmt(item.s3)}² ＝ ${numFmt(right)}.</div><div>Since ${numFmt(left)} ${item.isRight ? '＝' : '≠'} ${numFmt(right)}, <strong>${correct}</strong>.</div>${buildTriangleSvg({ locale, legA: item.s1, legB: item.s2, hypC: item.s3, isRight: item.isRight, footerText: `${numFmt(left)} ${item.isRight ? '=' : '≠'} ${numFmt(right)}` })}</div>`,
  };
});

// Θέση 10 (Πρόβλημα 1 - Κεφ. 20): Ημικύκλιο & Αλγεβρική Εξίσωση x (10 Input)
const POOL_10_PROB_CH20_SEMICIRCLE_X = Array.from({ length: 10 }, (_, i) => (locale) => {
  const xVal = 12 + i * 2; // 12..30
  const rem = 90 - 3 * xVal;
  const c1 = Math.floor(rem / 2);
  const c2 = rem - c1;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ (ΚΕΦ. 20) • ΗΜΙΚΥΚΛΙΟ & ΕΞΙΣΩΣΗ' : 'PROBLEM (CH. 20) • SEMICIRCLE & EQUATION',
    question:
      locale === 'el'
        ? `Το τμήμα ΑΒ είναι <strong>διάμετρος</strong> κύκλου και το σημείο Γ βρίσκεται πάνω στον κύκλο. Αν η γωνία ΒΑΓ έχει μέτρο <strong>(2x ＋ ${numFmt(c1)})°</strong> και η γωνία ΑΒΓ έχει μέτρο <strong>(x ＋ ${numFmt(c2)})°</strong>, ποια είναι η τιμή του <strong>x</strong>;`
        : `Segment AB is a <strong>diameter</strong> of a circle and point C lies on the circle. If angle BAC measures <strong>(2x ＋ ${numFmt(c1)})°</strong> and angle ABC measures <strong>(x ＋ ${numFmt(c2)})°</strong>, what is the value of <strong>x</strong>?`,
    correctAnswer: String(xVal),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Διάμετρος ΑΒ ➔ Γ ＝ 90°.</div><div>1. (2x ＋ ${numFmt(c1)}) ＋ (x ＋ ${numFmt(c2)}) ＝ 90 ➔ 3x ＋ ${numFmt(c1 + c2)} ＝ 90.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. 3x ＝ ${numFmt(3 * xVal)} ➔ x ＝</span>${fracHtml(3 * xVal, 3)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(xVal)}.</strong></div>${buildCircleSvg({ locale, mode: 'semicircle', footerText: `Γ = 90° • x = ${numFmt(xVal)}` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Diameter AB ➔ C ＝ 90°.</div><div>1. (2x ＋ ${numFmt(c1)}) ＋ (x ＋ ${numFmt(c2)}) ＝ 90 ➔ 3x ＋ ${numFmt(c1 + c2)} ＝ 90.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. 3x ＝ ${numFmt(3 * xVal)} ➔ x ＝</span>${fracHtml(3 * xVal, 3)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(xVal)}.</strong></div>${buildCircleSvg({ locale, mode: 'semicircle', footerText: `C = 90° • x = ${numFmt(xVal)}` })}</div>`,
  };
});

// Θέση 11 (Πρόβλημα 2 - Κεφ. 20): Άθροισμα Επίκεντρης & Εγγεγραμμένης Γωνίας (10 Input)
const POOL_11_PROB_CH20_SUM = Array.from({ length: 10 }, (_, i) => (locale) => {
  const inscribed = 22 + i * 3;
  const central = 2 * inscribed;
  const sum = inscribed + central;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ (ΚΕΦ. 20) • ΑΘΡΟΙΣΜΑ ΓΩΝΙΩΝ ΚΥΚΛΟΥ' : 'PROBLEM (CH. 20) • CIRCLE ANGLE SUM',
    question:
      locale === 'el'
        ? `Σε κύκλο με κέντρο Ο, μια επίκεντρη γωνία ΑΟΒ και μια εγγεγραμμένη γωνία ΑΜΒ βαίνουν στο ίδιο τόξο ΑΒ και έχουν άθροισμα <strong>${numFmt(sum)}°</strong>. Πόσες μοίρες είναι η εγγεγραμμένη γωνία <strong>ΑΜΒ</strong>;`
        : `In a circle centered at O, central angle AOB and inscribed angle AMB intercept the same arc AB and have a sum of <strong>${numFmt(sum)}°</strong>. How many degrees is inscribed angle <strong>AMB</strong>?`,
    correctAnswer: String(inscribed),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">ΑΟΒ ＝ 2 · ΑΜΒ και ΑΟΒ ＋ ΑΜΒ ＝ ${numFmt(sum)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>3 · ΑΜΒ ＝ ${numFmt(sum)}° ➔ ΑΜΒ ＝</span>${fracHtml(`${numFmt(sum)}°`, 3)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(inscribed)}°.</strong></div>${buildCircleSvg({ locale, centralDeg: central, inscribedDeg: inscribed, footerText: `ΑΟΒ (${numFmt(central)}°) + ΑΜΒ (${numFmt(inscribed)}°) = ${numFmt(sum)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">AOB ＝ 2 · AMB and AOB ＋ AMB ＝ ${numFmt(sum)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>3 · AMB ＝ ${numFmt(sum)}° ➔ AMB ＝</span>${fracHtml(`${numFmt(sum)}°`, 3)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(inscribed)}°.</strong></div>${buildCircleSvg({ locale, centralDeg: central, inscribedDeg: inscribed, footerText: `AOB (${numFmt(central)}°) + AMB (${numFmt(inscribed)}°) = ${numFmt(sum)}°` })}</div>`,
  };
});

// Θέση 12 (Πρόβλημα 3 - Κεφ. 21): Περίμετρος Κανονικού Πλακιδίου από Εσωτερική Γωνία (10 Input)
const POOL_12_PROB_CH21_PERIMETER = [
  { eps: 120, sideCm: 5 },
  { eps: 135, sideCm: 4 },
  { eps: 144, sideCm: 3 },
  { eps: 150, sideCm: 6 },
  { eps: 108, sideCm: 7 },
  { eps: 120, sideCm: 8 },
  { eps: 135, sideCm: 6 },
  { eps: 140, sideCm: 5 },
  { eps: 144, sideCm: 4 },
  { eps: 150, sideCm: 5 },
].map((item) => (locale) => {
  const omega = 180 - item.eps;
  const n = 360 / omega;
  const perim = n * item.sideCm;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ (ΚΕΦ. 21) • ΠΕΡΙΜΕΤΡΟΣ ΚΑΝΟΝΙΚΟΥ ΠΟΛΥΓΩΝΟΥ' : 'PROBLEM (CH. 21) • REGULAR POLYGON PERIMETER',
    question:
      locale === 'el'
        ? `Ένα διακοσμητικό πλακίδιο έχει σχήμα κανονικού πολυγώνου με κάθε εσωτερική του γωνία <strong>${numFmt(item.eps)}°</strong> και κάθε πλευρά μήκους <strong>${numFmt(item.sideCm)} cm</strong>. Ποια είναι η <strong>περίμετρος</strong> του πλακιδίου σε cm;`
        : `A decorative tile is shaped like a regular polygon with each interior angle equal to <strong>${numFmt(item.eps)}°</strong> and side length <strong>${numFmt(item.sideCm)} cm</strong>. What is the <strong>perimeter</strong> of the tile in cm?`,
    correctAnswer: String(perim),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">1. ω ＝ 180° － ${numFmt(item.eps)}° ＝ ${numFmt(omega)}° ➔ ν ＝ 360° / ${numFmt(omega)}° ＝ ${numFmt(n)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. Περίμετρος ＝ ${numFmt(n)} · ${numFmt(item.sideCm)} cm</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(perim)} cm.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: item.eps, footerText: `ν = ${numFmt(n)} • Π = ${numFmt(perim)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">1. ω ＝ 180° － ${numFmt(item.eps)}° ＝ ${numFmt(omega)}° ➔ n ＝ 360° / ${numFmt(omega)}° ＝ ${numFmt(n)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. Perimeter ＝ ${numFmt(n)} · ${numFmt(item.sideCm)} cm</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(perim)} cm.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: item.eps, footerText: `n = ${numFmt(n)} • P = ${numFmt(perim)} cm` })}</div>`,
  };
});

// Θέση 13 (Πρόβλημα 4 - Κεφ. 21): Λόγος Εσωτερικής & Κεντρικής Γωνίας (10 Input)
const POOL_13_PROB_CH21_RATIO = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11].map((k) => (locale) => {
  const n = 2 * (k + 1);
  const omega = 360 / n;
  const eps = 180 - omega;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ (ΚΕΦ. 21) • ΛΟΓΟΣ ΓΩΝΙΩΝ ΠΟΛΥΓΩΝΟΥ' : 'PROBLEM (CH. 21) • POLYGON ANGLE RATIO',
    question:
      locale === 'el'
        ? `Σε ένα κανονικό πολύγωνο, η εσωτερική γωνία ε είναι <strong>${k === 1 ? 'ίση με' : `${numFmt(k)} φορές μεγαλύτερη από`}</strong> την κεντρική γωνία ω (ε ＝ ${numFmt(k)} · ω). Πόσες πλευρές (<strong>ν</strong>) έχει το πολύγωνο;`
        : `In a regular polygon, interior angle ε is <strong>${k === 1 ? 'equal to' : `${numFmt(k)} times`}</strong> the central angle ω (ε ＝ ${numFmt(k)} · ω). How many sides (<strong>n</strong>) does the polygon have?`,
    correctAnswer: String(n),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">${numFmt(k)}ω ＋ ω ＝ 180° ➔ ${numFmt(k + 1)}ω ＝ 180° ➔ ω ＝ ${numFmt(omega)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>ν ＝</span>${fracHtml('360°', `${numFmt(omega)}°`, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(n)}.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">${numFmt(k)}ω ＋ ω ＝ 180° ➔ ${numFmt(k + 1)}ω ＝ 180° ➔ ω ＝ ${numFmt(omega)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>n ＝</span>${fracHtml('360°', `${numFmt(omega)}°`, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(n)}.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`,
  };
});

// Θέση 14 (Πρόβλημα 5 - Κεφ. 22): Σκάλα σε Κατακόρυφο Τοίχο (10 Input)
const POOL_14_PROB_CH22_LADDER = [
  { base: 3, hyp: 5, height: 4 },
  { base: 6, hyp: 10, height: 8 },
  { base: 5, hyp: 13, height: 12 },
  { base: 8, hyp: 17, height: 15 },
  { base: 9, hyp: 15, height: 12 },
  { base: 12, hyp: 20, height: 16 },
  { base: 7, hyp: 25, height: 24 },
  { base: 10, hyp: 26, height: 24 },
  { base: 15, hyp: 25, height: 20 },
  { base: 18, hyp: 30, height: 24 },
].map((item) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const diff = item.hyp * item.hyp - item.base * item.base;

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ (ΚΕΦ. 22) • ΣΚΑΛΑ ΣΕ ΤΟΙΧΟ' : 'PROBLEM (CH. 22) • LADDER AGAINST WALL',
    question:
      locale === 'el'
        ? `Μια σκάλα μήκους <strong>${numFmt(item.hyp)} m</strong> ακουμπά σε κατακόρυφο τοίχο, ενώ η βάση της απέχει <strong>${numFmt(item.base)} m</strong> από τον τοίχο. Σε τι ύψος (σε m) από το έδαφος φτάνει η κορυφή της σκάλας;`
        : `A ladder of length <strong>${numFmt(item.hyp)} m</strong> leans against a vertical wall with its base <strong>${numFmt(item.base)} m</strong> from the wall. How high (in m) above the ground does the top of the ladder reach?`,
    correctAnswer: String(item.height),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">ύψος² ＝ ${numFmt(item.hyp)}² － ${numFmt(item.base)}² ＝ ${numFmt(diff)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>ύψος ＝ √${numFmt(diff)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.height)} m.</strong></div>${buildTriangleSvg({ locale, legA: item.base, legB: item.height, hypC: item.hyp, isRight: true, footerText: `Ύψος = ${numFmt(item.height)} m` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">height² ＝ ${numFmt(item.hyp)}² － ${numFmt(item.base)}² ＝ ${numFmt(diff)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>height ＝ √${numFmt(diff)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.height)} m.</strong></div>${buildTriangleSvg({ locale, legA: item.base, legB: item.height, hypC: item.hyp, isRight: true, footerText: `Height = ${numFmt(item.height)} m` })}</div>`,
  };
});

// Θέση 15 (Πρόβλημα 6 - Κεφ. 22): Διαγώνιος Ορθογώνιου Οικοπέδου (10 Input)
const POOL_15_PROB_CH22_DIAGONAL = [
  { w: 6, h: 8, d: 10 },
  { w: 3, h: 4, d: 5 },
  { w: 5, h: 12, d: 13 },
  { w: 8, h: 15, d: 17 },
  { w: 9, h: 12, d: 15 },
  { w: 12, h: 16, d: 20 },
  { w: 7, h: 24, d: 25 },
  { w: 10, h: 24, d: 26 },
  { w: 15, h: 20, d: 25 },
  { w: 18, h: 24, d: 30 },
].map((item) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const sum = item.w * item.w + item.h * item.h;

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ (ΚΕΦ. 22) • ΔΙΑΓΩΝΙΟΣ ΟΡΘΟΓΩΝΙΟΥ' : 'PROBLEM (CH. 22) • RECTANGLE DIAGONAL',
    question:
      locale === 'el'
        ? `Ένα ορθογώνιο γήπεδο έχει διαστάσεις <strong>${numFmt(item.w)} m</strong> και <strong>${numFmt(item.h)} m</strong>. Πόσα μέτρα είναι η <strong>διαγώνιος</strong> του γηπέδου;`
        : `A rectangular field has dimensions <strong>${numFmt(item.w)} m</strong> and <strong>${numFmt(item.h)} m</strong>. How many meters long is the <strong>diagonal</strong> of the field?`,
    correctAnswer: String(item.d),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">διαγώνιος² ＝ ${numFmt(item.w)}² ＋ ${numFmt(item.h)}² ＝ ${numFmt(sum)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>διαγώνιος ＝ √${numFmt(sum)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.d)} m.</strong></div>${buildTriangleSvg({ locale, legA: item.w, legB: item.h, hypC: item.d, isRight: true, footerText: `Διαγώνιος = ${numFmt(item.d)} m` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">diagonal² ＝ ${numFmt(item.w)}² ＋ ${numFmt(item.h)}² ＝ ${numFmt(sum)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>diagonal ＝ √${numFmt(sum)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.d)} m.</strong></div>${buildTriangleSvg({ locale, legA: item.w, legB: item.h, hypC: item.d, isRight: true, footerText: `Diagonal = ${numFmt(item.d)} m` })}</div>`,
  };
});

// Συγκέντρωση των 15 ανεξάρτητων δεξαμενών (καμία επανάληψη ερώτησης στο σύνολο)
const POOLS = [
  POOL_01_CH20_INSCRIBED,
  POOL_02_CH20_CENTRAL,
  POOL_03_CH20_SEMICIRCLE_MCQ,
  POOL_04_CH21_CENTRAL_POLY,
  POOL_05_CH21_INTERIOR_POLY,
  POOL_06_CH21_SIDES_MCQ,
  POOL_07_CH22_HYPOTENUSE,
  POOL_08_CH22_LEG,
  POOL_09_CH22_CONVERSE_MCQ,
  POOL_10_PROB_CH20_SEMICIRCLE_X,
  POOL_11_PROB_CH20_SUM,
  POOL_12_PROB_CH21_PERIMETER,
  POOL_13_PROB_CH21_RATIO,
  POOL_14_PROB_CH22_LADDER,
  POOL_15_PROB_CH22_DIAGONAL,
];

export default function Epanalipsi1Ask() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale] || I18N.el;

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const generateQuestions = () => {
    const selected = POOLS.map((pool, idx) => {
      const randomGen = pool[Math.floor(Math.random() * pool.length)];
      return {
        id: idx + 1,
        ...randomGen(locale),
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
    clean = clean.replace(/[^0-9,]/g, '');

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

  const totalQuestionsCount = POOLS.length;
  const scorePercentage = Math.round((score / totalQuestionsCount) * 100);

  // Δυναμικό JSON-LD Schema (BreadcrumbList + Quiz)
  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/b-gymnasiou/23-epanalipsi-1`;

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
          <span>{toCleanUppercase(t.theoryBtn)}</span>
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

              const isProblem = q.id >= 10;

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

                    {/* Feedback & Αναλυτική Λύση με Σχήμα SVG (Εμφάνιση ΜΟΝΟ μετά την υποβολή) */}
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