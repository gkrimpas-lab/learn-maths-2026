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
  let count = 1;
  while (unique.size < 4) {
    unique.add(`${Number(String(correct).replace(/[^0-9.-]/g, '') || 10) + count}°`);
    count++;
  }
  return shuffleArray(Array.from(unique));
};

// ============================================================================
// ΔΥΝΑΜΙΚΑ SVG ΣΧΗΜΑΤΑ ΓΙΑ ΤΙΣ ΑΝΑΛΥΤΙΚΕΣ ΛΥΣΕΙΣ (el / en)
// ============================================================================
function buildCircleSvg({
  locale = 'el',
  mode = 'centralInscribed',
  centralDeg = 80,
  inscribedDeg = 40,
  extraLabel = '',
  topAngleLabel = '',
  leftAngleLabel = '',
  rightAngleLabel = '',
  arcText = '',
  ariaLabel = '',
}) {
  const isEn = locale === 'en';
  const cx = 180;
  const cy = 94;
  const r = 62;
  const toRad = (deg) => (deg * Math.PI) / 180;

  const clampedCentral = Math.max(30, Math.min(180, centralDeg));
  const halfSpan = clampedCentral / 2;
  const angA = 90 + halfSpan;
  const angB = 90 - halfSpan;

  const ptA = {
    x: Number((cx + r * Math.cos(toRad(angA))).toFixed(1)),
    y: Number((cy + r * Math.sin(toRad(angA))).toFixed(1)),
  };
  const ptB = {
    x: Number((cx + r * Math.cos(toRad(angB))).toFixed(1)),
    y: Number((cy + r * Math.sin(toRad(angB))).toFixed(1)),
  };
  const ptM1 = {
    x: Number((cx + r * Math.cos(toRad(235))).toFixed(1)),
    y: Number((cy + r * Math.sin(toRad(235))).toFixed(1)),
  };
  const ptM2 = {
    x: Number((cx + r * Math.cos(toRad(305))).toFixed(1)),
    y: Number((cy + r * Math.sin(toRad(305))).toFixed(1)),
  };

  const arcAB = `M ${ptB.x} ${ptB.y} A ${r} ${r} 0 0 1 ${ptA.x} ${ptA.y}`;
  const lblA = isEn ? 'A' : 'Α';
  const lblB = 'B';
  const lblC = isEn ? 'C' : 'Γ';
  const footerText =
    arcText ||
    (isEn
      ? `Central: ${clampedCentral}° • Inscribed: ${inscribedDeg}°`
      : `Επίκεντρη: ${clampedCentral}° • Εγγεγραμμένη: ${inscribedDeg}°`);

  const safeAria =
    ariaLabel ||
    (isEn
      ? 'Geometric circle diagram illustrating central and inscribed angles'
      : 'Γεωμετρικό σχήμα κύκλου με επίκεντρη και εγγεγραμμένη γωνία');

  // Λειτουργία 1: Εγγεγραμμένη σε ημικύκλιο (Διάμετρος ΑΒ)
  if (mode === 'semicircle') {
    const dA = { x: cx - r, y: cy + 8 };
    const dB = { x: cx + r, y: cy + 8 };
    const dC = {
      x: Number((cx + r * Math.cos(toRad(235))).toFixed(1)),
      y: Number((cy + 8 + r * Math.sin(toRad(235))).toFixed(1)),
    };
    return `
      <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
        <svg viewBox="0 0 360 184" role="img" aria-label="${safeAria}" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
          <circle cx="${cx}" cy="${cy + 8}" r="${r}" fill="#0f172a" stroke="#475569" stroke-width="2" />
          <line x1="${dA.x}" y1="${dA.y}" x2="${dB.x}" y2="${dB.y}" stroke="#f59e0b" stroke-width="2.8" />
          <line x1="${dC.x}" y1="${dC.y}" x2="${dA.x}" y2="${dA.y}" stroke="#38bdf8" stroke-width="2.5" />
          <line x1="${dC.x}" y1="${dC.y}" x2="${dB.x}" y2="${dB.y}" stroke="#38bdf8" stroke-width="2.5" />
          <circle cx="${cx}" cy="${cy + 8}" r="4" fill="#f59e0b" />
          <text x="${cx}" y="${cy + 23}" fill="#fde68a" font-size="11" font-weight="bold" text-anchor="middle">O</text>
          <circle cx="${dA.x}" cy="${dA.y}" r="4.5" fill="#ffffff" />
          <text x="${dA.x - 12}" y="${dA.y + 4}" fill="#ffffff" font-size="12" font-weight="bold">${lblA}</text>
          <circle cx="${dB.x}" cy="${dB.y}" r="4.5" fill="#ffffff" />
          <text x="${dB.x + 8}" y="${dB.y + 4}" fill="#ffffff" font-size="12" font-weight="bold">${lblB}</text>
          <circle cx="${dC.x}" cy="${dC.y}" r="5" fill="#38bdf8" stroke="#ffffff" stroke-width="1.2" />
          <text x="${dC.x}" y="${dC.y - 10}" fill="#7dd3fc" font-size="12" font-weight="bold" text-anchor="middle">${lblC} (90°)</text>
          ${leftAngleLabel ? `<text x="${dA.x + 28}" y="${dA.y - 6}" fill="#6ee7b7" font-size="10" font-weight="bold">${leftAngleLabel}</text>` : ''}
          ${rightAngleLabel ? `<text x="${dB.x - 42}" y="${dB.y - 6}" fill="#fde68a" font-size="10" font-weight="bold">${rightAngleLabel}</text>` : ''}
          <text x="180" y="176" fill="#cbd5e1" font-size="11" font-weight="bold" text-anchor="middle">${footerText}</text>
        </svg>
      </div>
    `;
  }

  // Λειτουργία 2: Δύο εγγεγραμμένες στο ίδιο τόξο (M και N)
  if (mode === 'sameArc') {
    return `
      <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
        <svg viewBox="0 0 360 184" role="img" aria-label="${safeAria}" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="#0f172a" stroke="#475569" stroke-width="2" />
          <path d="${arcAB}" fill="none" stroke="#f59e0b" stroke-width="4" stroke-linecap="round" />
          <line x1="${ptM1.x}" y1="${ptM1.y}" x2="${ptA.x}" y2="${ptA.y}" stroke="#38bdf8" stroke-width="2.4" />
          <line x1="${ptM1.x}" y1="${ptM1.y}" x2="${ptB.x}" y2="${ptB.y}" stroke="#38bdf8" stroke-width="2.4" />
          <line x1="${ptM2.x}" y1="${ptM2.y}" x2="${ptA.x}" y2="${ptA.y}" stroke="#34d399" stroke-width="2.2" stroke-dasharray="4 3" />
          <line x1="${ptM2.x}" y1="${ptM2.y}" x2="${ptB.x}" y2="${ptB.y}" stroke="#34d399" stroke-width="2.2" stroke-dasharray="4 3" />
          <circle cx="${cx}" cy="${cy}" r="3.8" fill="#f59e0b" />
          <text x="${cx}" y="${cy + 14}" fill="#fde68a" font-size="11" font-weight="bold" text-anchor="middle">O</text>
          <circle cx="${ptA.x}" cy="${ptA.y}" r="4.5" fill="#ffffff" />
          <text x="${ptA.x - 13}" y="${ptA.y + 12}" fill="#ffffff" font-size="12" font-weight="bold">${lblA}</text>
          <circle cx="${ptB.x}" cy="${ptB.y}" r="4.5" fill="#ffffff" />
          <text x="${ptB.x + 8}" y="${ptB.y + 12}" fill="#ffffff" font-size="12" font-weight="bold">${lblB}</text>
          <circle cx="${ptM1.x}" cy="${ptM1.y}" r="4.8" fill="#38bdf8" stroke="#ffffff" stroke-width="1.2" />
          <text x="${ptM1.x - 10}" y="${ptM1.y - 8}" fill="#7dd3fc" font-size="11" font-weight="bold" text-anchor="end">M (${inscribedDeg}°)</text>
          <circle cx="${ptM2.x}" cy="${ptM2.y}" r="4.8" fill="#34d399" stroke="#ffffff" stroke-width="1.2" />
          <text x="${ptM2.x + 10}" y="${ptM2.y - 8}" fill="#6ee7b7" font-size="11" font-weight="bold">N (${inscribedDeg}°)</text>
          <text x="180" y="176" fill="#cbd5e1" font-size="11" font-weight="bold" text-anchor="middle">${footerText}</text>
        </svg>
      </div>
    `;
  }

  // Λειτουργία 3: Ισοσκελές τρίγωνο ακτίνων OAB + εγγεγραμμένη AMB
  if (mode === 'isoscelesRadii') {
    return `
      <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
        <svg viewBox="0 0 360 184" role="img" aria-label="${safeAria}" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="#0f172a" stroke="#475569" stroke-width="2" />
          <polygon points="${cx},${cy} ${ptA.x},${ptA.y} ${ptB.x},${ptB.y}" fill="#1e1b4b" fill-opacity="0.75" stroke="#f59e0b" stroke-width="2.4" />
          <line x1="${ptM1.x}" y1="${ptM1.y}" x2="${ptA.x}" y2="${ptA.y}" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 3" />
          <line x1="${ptM1.x}" y1="${ptM1.y}" x2="${ptB.x}" y2="${ptB.y}" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 3" />
          <circle cx="${cx}" cy="${cy}" r="4.5" fill="#f59e0b" />
          <text x="${cx + 10}" y="${cy - 5}" fill="#fde68a" font-size="11" font-weight="bold">O (${clampedCentral}°)</text>
          <circle cx="${ptA.x}" cy="${ptA.y}" r="4.5" fill="#ffffff" />
          <text x="${ptA.x - 12}" y="${ptA.y + 13}" fill="#ffffff" font-size="12" font-weight="bold">${lblA}</text>
          <circle cx="${ptB.x}" cy="${ptB.y}" r="4.5" fill="#ffffff" />
          <text x="${ptB.x + 8}" y="${ptB.y + 13}" fill="#ffffff" font-size="12" font-weight="bold">${lblB}</text>
          <circle cx="${ptM1.x}" cy="${ptM1.y}" r="4.8" fill="#38bdf8" />
          <text x="${ptM1.x - 8}" y="${ptM1.y - 8}" fill="#7dd3fc" font-size="11" font-weight="bold" text-anchor="end">M (${inscribedDeg}°)</text>
          <text x="180" y="176" fill="#cbd5e1" font-size="11" font-weight="bold" text-anchor="middle">${footerText}</text>
        </svg>
      </div>
    `;
  }

  // Λειτουργία 4: Εγγεγραμμένο τρίγωνο ΑΒΓ & 3 τόξα κύκλου
  if (mode === 'inscribedTriangle') {
    const tA = { x: cx - 50, y: cy + 36 };
    const tB = { x: cx + 50, y: cy + 36 };
    const tC = { x: cx, y: cy - 62 };
    return `
      <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
        <svg viewBox="0 0 360 184" role="img" aria-label="${safeAria}" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="#0f172a" stroke="#475569" stroke-width="2" />
          <polygon points="${tA.x},${tA.y} ${tB.x},${tB.y} ${tC.x},${tC.y}" fill="#0c4a6e" fill-opacity="0.45" stroke="#38bdf8" stroke-width="2.4" />
          <path d="M ${tB.x} ${tB.y} A ${r} ${r} 0 0 1 ${tA.x} ${tA.y}" fill="none" stroke="#f59e0b" stroke-width="4" />
          <circle cx="${tA.x}" cy="${tA.y}" r="4.5" fill="#ffffff" />
          <text x="${tA.x - 13}" y="${tA.y + 8}" fill="#ffffff" font-size="12" font-weight="bold">${lblA}</text>
          <circle cx="${tB.x}" cy="${tB.y}" r="4.5" fill="#ffffff" />
          <text x="${tB.x + 8}" y="${tB.y + 8}" fill="#ffffff" font-size="12" font-weight="bold">${lblB}</text>
          <circle cx="${tC.x}" cy="${tC.y}" r="5" fill="#38bdf8" stroke="#ffffff" stroke-width="1.2" />
          <text x="${tC.x}" y="${tC.y - 9}" fill="#7dd3fc" font-size="12" font-weight="bold" text-anchor="middle">${lblC} (${inscribedDeg}°)</text>
          ${topAngleLabel ? `<text x="180" y="176" fill="#cbd5e1" font-size="11" font-weight="bold" text-anchor="middle">${topAngleLabel}</text>` : `<text x="180" y="176" fill="#cbd5e1" font-size="11" font-weight="bold" text-anchor="middle">${footerText}</text>`}
        </svg>
      </div>
    `;
  }

  // Προεπιλεγμένη Λειτουργία: Επίκεντρη γωνία ΑΟΒ & Εγγεγραμμένη γωνία ΑΜΒ στο τόξο ΑΒ
  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 184" role="img" aria-label="${safeAria}" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="#0f172a" stroke="#475569" stroke-width="2" />
        <path d="${arcAB}" fill="none" stroke="#f59e0b" stroke-width="4" stroke-linecap="round" />
        <line x1="${cx}" y1="${cy}" x2="${ptA.x}" y2="${ptA.y}" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="4 3" />
        <line x1="${cx}" y1="${cy}" x2="${ptB.x}" y2="${ptB.y}" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="4 3" />
        <line x1="${ptM1.x}" y1="${ptM1.y}" x2="${ptA.x}" y2="${ptA.y}" stroke="#38bdf8" stroke-width="2.5" />
        <line x1="${ptM1.x}" y1="${ptM1.y}" x2="${ptB.x}" y2="${ptB.y}" stroke="#38bdf8" stroke-width="2.5" />
        <circle cx="${cx}" cy="${cy}" r="4.5" fill="#f59e0b" />
        <text x="${cx + 9}" y="${cy - 5}" fill="#fde68a" font-size="11" font-weight="bold">O${extraLabel ? ` (${extraLabel})` : ''}</text>
        <circle cx="${ptA.x}" cy="${ptA.y}" r="4.5" fill="#ffffff" />
        <text x="${ptA.x - 13}" y="${ptA.y + 12}" fill="#ffffff" font-size="12" font-weight="bold">${lblA}</text>
        <circle cx="${ptB.x}" cy="${ptB.y}" r="4.5" fill="#ffffff" />
        <text x="${ptB.x + 8}" y="${ptB.y + 12}" fill="#ffffff" font-size="12" font-weight="bold">${lblB}</text>
        <circle cx="${ptM1.x}" cy="${ptM1.y}" r="5" fill="#38bdf8" stroke="#ffffff" stroke-width="1.2" />
        <text x="${ptM1.x - 6}" y="${ptM1.y - 8}" fill="#7dd3fc" font-size="12" font-weight="bold" text-anchor="end">M</text>
        <text x="180" y="176" fill="#cbd5e1" font-size="11" font-weight="bold" text-anchor="middle">${footerText}</text>
      </svg>
    </div>
  `;
}

// ============================================================================
// ΣΥΓΚΕΝΤΡΩΤΙΚΟ ΑΝΤΙΚΕΙΜΕΝΟ I18N (el / en)
// ============================================================================
const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Επίκεντρη & Εγγεγραμμένη Γωνία | Β' Γυμνασίου",
    pageDesc:
      "12 επιλεγμένες ασκήσεις και προβλήματα σε επίκεντρη γωνία, εγγεγραμμένη γωνία, αντίστοιχο τόξο, εγγεγραμμένες στο ίδιο τόξο και εγγεγραμμένη σε ημικύκλιο για τη Β' Γυμνασίου.",
    navGrade: "Β' Γυμνασίου",
    theoryBtn: 'ΘΕΩΡΙΑ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Ασκήσεις: Επίκεντρη & Εγγεγραμμένη Γωνία',
    bannerBadge: "ΚΕΦΑΛΑΙΟ 01 • Β' ΓΥΜΝΑΣΙΟΥ • ΕΞΑΣΚΗΣΗ",
    bannerTitle: 'Επίκεντρη Γωνία, Εγγεγραμμένη Γωνία & Σχέση Μεταξύ Τους',
    bannerSubtitle:
      'Επίλυσε τις παρακάτω 12 επιλεγμένες ασκήσεις σε επίκεντρη γωνία, εγγεγραμμένη γωνία, αντίστοιχο τόξο και εγγεγραμμένη σε ημικύκλιο. Στο τέλος πάτησε «ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ» για να δεις τη βαθμολογία σου και αναλυτικές λύσεις με σχήματα.',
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
    schemaDefaultExplanation: 'Αναλυτική επίλυση βήμα προς βήμα σύμφωνα με τη θεωρία του κύκλου.',
  },
  en: {
    pageTitle: 'Exercises: Central & Inscribed Angles | Grade 8',
    pageDesc:
      '12 selected exercises and word problems on central angles, inscribed angles, intercepted arcs, same-arc angles, and angles inscribed in a semicircle for Grade 8.',
    navGrade: 'Grade 8',
    theoryBtn: 'THEORY',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Exercises: Central & Inscribed Angles',
    bannerBadge: 'CHAPTER 01 • 8TH GRADE • PRACTICE',
    bannerTitle: 'Central Angle, Inscribed Angle & Their Relationship',
    bannerSubtitle:
      'Solve the 12 selected exercises on central angles, inscribed angles, intercepted arcs, and angles in a semicircle. Click "CHECK ANSWERS" at the end to see your score and step-by-step solutions with diagrams.',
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
    schemaDefaultExplanation: 'Step-by-step solution based on circle angle theorems.',
  },
};

// ============================================================================
// 12 ΘΕΜΑΤΙΚΕΣ ΔΕΞΑΜΕΝΕΣ ΕΡΩΤΗΣΕΩΝ (10 ΕΚΔΟΧΕΣ ΑΝΑ ΘΕΣΗ = 120 ΕΡΩΤΗΣΕΙΣ)
// ============================================================================

// Θέση 1: Θεωρητικές Έννοιες Επίκεντρης & Εγγεγραμμένης Γωνίας (10 MCQ)
const POOL_1_CONCEPTS_MCQ = [
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΟΡΙΣΜΟΣ ΕΠΙΚΕΝΤΡΗΣ ΓΩΝΙΑΣ' : 'CENTRAL ANGLE DEFINITION',
    question:
      locale === 'el'
        ? 'Πού βρίσκεται η κορυφή και ποιες είναι οι πλευρές μιας <strong>επίκεντρης γωνίας</strong> σε έναν κύκλο;'
        : 'Where is the vertex located and what form the sides of a <strong>central angle</strong> in a circle?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Κορυφή το κέντρο Ο και πλευρές δύο ακτίνες' : 'Vertex at center O and two radii as sides',
      locale === 'el'
        ? [
            'Κορυφή πάνω στον κύκλο και πλευρές δύο χορδές',
            'Κορυφή εκτός κύκλου και πλευρές δύο εφαπτόμενες',
            'Κορυφή το κέντρο Ο και πλευρές δύο χορδές',
          ]
        : [
            'Vertex on the circle and two chords as sides',
            'Vertex outside the circle and two tangents as sides',
            'Vertex at center O and two chords as sides',
          ]
    ),
    correctAnswer:
      locale === 'el' ? 'Κορυφή το κέντρο Ο και πλευρές δύο ακτίνες' : 'Vertex at center O and two radii as sides',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Ορισμός Επίκεντρης Γωνίας:</div><div>Επίκεντρη γωνία ονομάζεται κάθε γωνία που έχει κορυφή το <strong>κέντρο Ο</strong> του κύκλου και πλευρές <strong>δύο ακτίνες</strong> του (ΟΑ και ΟΒ).</div>${buildCircleSvg({ locale, centralDeg: 84, inscribedDeg: 42, arcText: 'Κορυφή Ο • Πλευρές ακτίνες ΟΑ, ΟΒ' })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Definition of Central Angle:</div><div>A central angle has its vertex at the <strong>center O</strong> of the circle and its sides formed by <strong>two radii</strong> (OA and OB).</div>${buildCircleSvg({ locale, centralDeg: 84, inscribedDeg: 42, arcText: 'Vertex O • Sides are radii OA, OB' })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΟΡΙΣΜΟΣ ΕΓΓΕΓΡΑΜΜΕΝΗΣ ΓΩΝΙΑΣ' : 'INSCRIBED ANGLE DEFINITION',
    question:
      locale === 'el'
        ? 'Πώς ορίζεται μια <strong>εγγεγραμμένη γωνία</strong> σε έναν κύκλο;'
        : 'How is an <strong>inscribed angle</strong> defined in a circle?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Κορυφή πάνω στον κύκλο και πλευρές δύο χορδές' : 'Vertex on the circle and two chords as sides',
      locale === 'el'
        ? [
            'Κορυφή στο κέντρο Ο και πλευρές δύο ακτίνες',
            'Κορυφή στο εσωτερικό του κύκλου εκτός κέντρου',
            'Κορυφή στο κέντρο Ο και πλευρές δύο διάμετροι',
          ]
        : [
            'Vertex at center O and two radii as sides',
            'Vertex inside the circle away from center',
            'Vertex at center O and two diameters as sides',
          ]
    ),
    correctAnswer:
      locale === 'el' ? 'Κορυφή πάνω στον κύκλο και πλευρές δύο χορδές' : 'Vertex on the circle and two chords as sides',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Ορισμός Εγγεγραμμένης Γωνίας:</div><div>Εγγεγραμμένη γωνία λέγεται κάθε γωνία που έχει κορυφή ένα <strong>σημείο Μ του κύκλου</strong> και πλευρές <strong>δύο χορδές</strong> του (ΜΑ και ΜΒ).</div>${buildCircleSvg({ locale, centralDeg: 80, inscribedDeg: 40, arcText: 'Κορυφή Μ στον κύκλο • Πλευρές χορδές ΜΑ, ΜΒ' })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Definition of Inscribed Angle:</div><div>An inscribed angle has its vertex <strong>M on the circle</strong> and its sides formed by <strong>two chords</strong> (MA and MB).</div>${buildCircleSvg({ locale, centralDeg: 80, inscribedDeg: 40, arcText: 'Vertex M on circle • Chords MA, MB' })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΒΑΣΙΚΟ ΘΕΩΡΗΜΑ' : 'KEY THEOREM',
    question:
      locale === 'el'
        ? 'Ποια σχέση συνδέει μια εγγεγραμμένη γωνία φ και την επίκεντρη γωνία ω που βαίνουν στο <strong>ίδιο τόξο</strong>;'
        : 'Which relation connects an inscribed angle φ and the central angle ω intercepting the <strong>same arc</strong>?',
    options: makeUniqueOptions(
      locale === 'el' ? 'φ ＝ ω / 2 (η εγγεγραμμένη είναι το μισό της επίκεντρης)' : 'φ ＝ ω / 2 (inscribed is half of central)',
      locale === 'el'
        ? [
            'φ ＝ 2 · ω (η εγγεγραμμένη είναι διπλάσια)',
            'φ ＝ ω (είναι πάντα ίσες)',
            'φ ＋ ω ＝ 90°',
          ]
        : [
            'φ ＝ 2 · ω (inscribed is double)',
            'φ ＝ ω (always equal)',
            'φ ＋ ω ＝ 90°',
          ]
    ),
    correctAnswer:
      locale === 'el' ? 'φ ＝ ω / 2 (η εγγεγραμμένη είναι το μισό της επίκεντρης)' : 'φ ＝ ω / 2 (inscribed is half of central)',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Θεώρημα Εγγεγραμμένης Γωνίας:</div><div>Κάθε εγγεγραμμένη γωνία ισούται με το <strong>μισό</strong> της επίκεντρης γωνίας που βαίνει στο ίδιο τόξο.</div>${buildCircleSvg({ locale, centralDeg: 90, inscribedDeg: 45, arcText: 'Εγγεγραμμένη φ = ω / 2' })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Inscribed Angle Theorem:</div><div>Every inscribed angle equals <strong>half</strong> the central angle intercepting the same arc.</div>${buildCircleSvg({ locale, centralDeg: 90, inscribedDeg: 45, arcText: 'Inscribed φ = ω / 2' })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΕΓΓΕΓΡΑΜΜΕΝΗ ΣΕ ΗΜΙΚΥΚΛΙΟ' : 'ANGLE IN A SEMICIRCLE',
    question:
      locale === 'el'
        ? 'Πόσες μοίρες είναι κάθε εγγεγραμμένη γωνία που βαίνει σε <strong>ημικύκλιο</strong>;'
        : 'How many degrees does any angle inscribed in a <strong>semicircle</strong> measure?',
    options: makeUniqueOptions('90°', ['180°', '60°', '45°']),
    correctAnswer: '90°',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Πόρισμα Ημικυκλίου:</div><div class="flex flex-wrap items-center gap-1.5"><span>Η επίκεντρη γωνία ημικυκλίου είναι 180°, άρα η εγγεγραμμένη ισούται με</span>${fracHtml('180°', 2)}<strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ 90°.</strong></div>${buildCircleSvg({ locale, mode: 'semicircle', arcText: 'Διάμετρος ΑΒ ➔ Εγγεγραμμένη Γ = 90°' })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Semicircle Corollary:</div><div class="flex flex-wrap items-center gap-1.5"><span>A semicircle corresponds to a 180° central angle, so the inscribed angle equals</span>${fracHtml('180°', 2)}<strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ 90°.</strong></div>${buildCircleSvg({ locale, mode: 'semicircle', arcText: 'Diameter AB ➔ Inscribed C = 90°' })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΕΓΓΕΓΡΑΜΜΕΝΕΣ ΣΤΟ ΙΔΙΟ ΤΟΞΟ' : 'SAME-ARC INSCRIBED ANGLES',
    question:
      locale === 'el'
        ? 'Δύο διαφορετικές εγγεγραμμένες γωνίες ενός κύκλου που βαίνουν στο <strong>ίδιο τόξο</strong> είναι:'
        : 'Two distinct inscribed angles of a circle intercepting the <strong>same arc</strong> are:',
    options: makeUniqueOptions(
      locale === 'el' ? 'Ίσες μεταξύ τους' : 'Equal to each other',
      locale === 'el'
        ? ['Συμπληρωματικές (άθροισμα 90°)', 'Παραπληρωματικές (άθροισμα 180°)', 'Η μία διπλάσια της άλλης']
        : ['Complementary (sum 90°)', 'Supplementary (sum 180°)', 'One is twice the other']
    ),
    correctAnswer: locale === 'el' ? 'Ίσες μεταξύ τους' : 'Equal to each other',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Ιδιότητα:</div><div>Επειδή και οι δύο ισούνται με το μισό της ίδιας επίκεντρης γωνίας, είναι <strong>ίσες μεταξύ τους</strong> (ΑΜΒ ＝ ΑΝΒ).</div>${buildCircleSvg({ locale, mode: 'sameArc', inscribedDeg: 44, arcText: 'Ίδιο τόξο ΑΒ ➔ ΑΜΒ = ΑΝΒ' })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Property:</div><div>Since both equal half of the exact same central angle, they are <strong>equal to each other</strong> (AMB ＝ ANB).</div>${buildCircleSvg({ locale, mode: 'sameArc', inscribedDeg: 44, arcText: 'Same arc AB ➔ AMB = ANB' })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΜΕΤΡΟ ΤΟΞΟΥ' : 'ARC MEASURE',
    question:
      locale === 'el'
        ? 'Το μέτρο ενός μικρού τόξου ΑΒ ενός κύκλου ισούται εξ ορισμού με το μέτρο:'
        : 'The measure of a minor arc AB of a circle is equal by definition to the measure of:',
    options: makeUniqueOptions(
      locale === 'el' ? 'Της αντίστοιχης επίκεντρης γωνίας ΑΟΒ' : 'Its corresponding central angle AOB',
      locale === 'el'
        ? ['Της εγγεγραμμένης γωνίας ΑΜΒ', 'Του διπλάσιου της επίκεντρης γωνίας', 'Της ευθύγραμμης χορδής ΑΒ']
        : ['The inscribed angle AMB', 'Twice the central angle', 'The chord length AB']
    ),
    correctAnswer:
      locale === 'el' ? 'Της αντίστοιχης επίκεντρης γωνίας ΑΟΒ' : 'Its corresponding central angle AOB',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Μέτρο Τόξου:</div><div>Το μέτρο του μικρού τόξου ΑΒ είναι ίσο με το μέτρο της αντίστοιχης <strong>επίκεντρης γωνίας ΑΟΒ</strong>.</div>${buildCircleSvg({ locale, centralDeg: 76, inscribedDeg: 38, arcText: 'Μέτρο τόξου ΑΒ = Επίκεντρη ΑΟΒ' })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Arc Measure:</div><div>The degree measure of minor arc AB equals the measure of its <strong>central angle AOB</strong>.</div>${buildCircleSvg({ locale, centralDeg: 76, inscribedDeg: 38, arcText: 'Measure of arc AB = Central AOB' })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΠΛΗΡΗΣ ΚΥΚΛΟΣ' : 'FULL CIRCLE',
    question:
      locale === 'el'
        ? 'Πόσες μοίρες αντιστοιχούν συνολικά σε ολόκληρη την περιφέρεια ενός κύκλου;'
        : 'How many degrees correspond to the entire circumference of a circle?',
    options: makeUniqueOptions('360°', ['180°', '270°', '90°']),
    correctAnswer: '360°',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Πλήρης Γωνία:</div><div>Ολόκληρος ο κύκλος αντιστοιχεί σε πλήρη επίκεντρη γωνία <strong>360°</strong> (δύο ημικύκλια των 180°).</div>${buildCircleSvg({ locale, mode: 'semicircle', arcText: '180° + 180° = 360° (Πλήρης κύκλος)' })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Full Circle:</div><div>A complete circle corresponds to a full central angle of <strong>360°</strong> (two 180° semicircles).</div>${buildCircleSvg({ locale, mode: 'semicircle', arcText: '180° + 180° = 360° (Full circle)' })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΟΡΘΟΓΩΝΙΟ ΤΡΙΓΩΝΟ ΣΕ ΚΥΚΛΟ' : 'RIGHT TRIANGLE IN A CIRCLE',
    question:
      locale === 'el'
        ? 'Αν ένα τρίγωνο ΑΒΓ είναι εγγεγραμμένο σε κύκλο και η πλευρά του ΑΒ είναι <strong>διάμετρος</strong>, τότε το τρίγωνο ΑΒΓ είναι:'
        : 'If triangle ABC is inscribed in a circle and side AB is a <strong>diameter</strong>, then triangle ABC is:',
    options: makeUniqueOptions(
      locale === 'el' ? 'Ορθογώνιο με ορθή τη γωνία Γ' : 'Right-angled with right angle at C',
      locale === 'el'
        ? ['Ισόπλευρο', 'Αμβλυγώνιο', 'Ορθογώνιο με ορθή τη γωνία Α']
        : ['Equilateral', 'Obtuse-angled', 'Right-angled with right angle at A']
    ),
    correctAnswer:
      locale === 'el' ? 'Ορθογώνιο με ορθή τη γωνία Γ' : 'Right-angled with right angle at C',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Εφαρμογή Ημικυκλίου:</div><div>Η γωνία Γ είναι εγγεγραμμένη που βαίνει στη διάμετρο ΑΒ (ημικύκλιο), άρα Γ ＝ <strong>90°</strong>.</div>${buildCircleSvg({ locale, mode: 'semicircle', arcText: 'Ορθογώνιο τρίγωνο ΑΒΓ (Γ = 90°)' })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Semicircle Application:</div><div>Angle C is inscribed over diameter AB (a semicircle), so C ＝ <strong>90°</strong>.</div>${buildCircleSvg({ locale, mode: 'semicircle', arcText: 'Right triangle ABC (C = 90°)' })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΣΧΕΣΗ ΑΝΤΙΣΤΡΟΦΗΣ' : 'INVERSE RELATIONSHIP',
    question:
      locale === 'el'
        ? 'Αν μια εγγεγραμμένη γωνία έχει μέτρο 35°, πόσο είναι το μέτρο της επίκεντρης γωνίας που βαίνει στο ίδιο τόξο;'
        : 'If an inscribed angle measures 35°, what is the measure of the central angle intercepting the same arc?',
    options: makeUniqueOptions('70°', ['35°', '17,5°', '145°']),
    correctAnswer: '70°',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Υπολογισμός:</div><div class="flex flex-wrap items-center gap-1.5"><span>Η επίκεντρη γωνία είναι διπλάσια της εγγεγραμμένης: 2 · 35°</span><strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ 70°.</strong></div>${buildCircleSvg({ locale, centralDeg: 70, inscribedDeg: 35 })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Calculation:</div><div class="flex flex-wrap items-center gap-1.5"><span>The central angle is twice the inscribed angle: 2 · 35°</span><strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ 70°.</strong></div>${buildCircleSvg({ locale, centralDeg: 70, inscribedDeg: 35 })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΙΣΑ ΤΟΞΑ' : 'EQUAL ARCS',
    question:
      locale === 'el'
        ? 'Σε έναν κύκλο, δύο εγγεγραμμένες γωνίες που βαίνουν σε <strong>ίσα τόξα</strong>:'
        : 'In a circle, two inscribed angles intercepting <strong>equal arcs</strong>:',
    options: makeUniqueOptions(
      locale === 'el' ? 'Είναι ίσες μεταξύ τους' : 'Are equal in measure',
      locale === 'el'
        ? ['Έχουν άθροισμα 180°', 'Είναι πάντα ορθές', 'Είναι άνισες']
        : ['Sum to 180°', 'Are always right angles', 'Are unequal']
    ),
    correctAnswer: locale === 'el' ? 'Είναι ίσες μεταξύ τους' : 'Are equal in measure',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Ιδιότητα Ίσων Τόξων:</div><div>Ίσα τόξα αντιστοιχούν σε ίσες επίκεντρες γωνίες, άρα και οι εγγεγραμμένες γωνίες τους είναι <strong>ίσες</strong>.</div>${buildCircleSvg({ locale, mode: 'sameArc', inscribedDeg: 40, arcText: 'Ίσα τόξα ➔ Ίσες εγγεγραμμένες' })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Equal Arcs Property:</div><div>Equal arcs correspond to equal central angles, so their inscribed angles are also <strong>equal</strong>.</div>${buildCircleSvg({ locale, mode: 'sameArc', inscribedDeg: 40, arcText: 'Equal arcs ➔ Equal inscribed angles' })}</div>`,
  }),
];

// Θέση 2: Υπολογισμός Εγγεγραμμένης από Επίκεντρη Γωνία (10 Input)
const POOL_2_INSCRIBED_FROM_CENTRAL = Array.from({ length: 10 }, (_, i) => (locale) => {
  const central = 48 + i * 8;
  const inscribed = central / 2;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΕΓΓΕΓΡΑΜΜΕΝΗ ΓΩΝΙΑ' : 'INSCRIBED ANGLE',
    question:
      locale === 'el'
        ? `Σε κύκλο με κέντρο Ο, η επίκεντρη γωνία ΑΟΒ έχει μέτρο <strong>${numFmt(central)}°</strong>. Πόσες μοίρες είναι η εγγεγραμμένη γωνία <strong>ΑΜΒ</strong> που βαίνει στο ίδιο τόξο ΑΒ;`
        : `In a circle centered at O, central angle AOB measures <strong>${numFmt(central)}°</strong>. How many degrees is the inscribed angle <strong>AMB</strong> intercepting the same arc AB?`,
    correctAnswer: String(inscribed),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Δεδομένα: Επίκεντρη ΑΟΒ ＝ ${numFmt(central)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>Η εγγεγραμμένη γωνία ισούται με το μισό της επίκεντρης: ΑΜΒ ＝</span>${fracHtml(`${numFmt(central)}°`, 2)}<strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(inscribed)}°.</strong></div>${buildCircleSvg({ locale, centralDeg: central, inscribedDeg: inscribed, extraLabel: `${numFmt(central)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Given: Central angle AOB ＝ ${numFmt(central)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>The inscribed angle equals half the central angle: AMB ＝</span>${fracHtml(`${numFmt(central)}°`, 2)}<strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(inscribed)}°.</strong></div>${buildCircleSvg({ locale, centralDeg: central, inscribedDeg: inscribed, extraLabel: `${numFmt(central)}°` })}</div>`,
  };
});

// Θέση 3: Υπολογισμός Επίκεντρης από Εγγεγραμμένη Γωνία (10 Input)
const POOL_3_CENTRAL_FROM_INSCRIBED = Array.from({ length: 10 }, (_, i) => (locale) => {
  const inscribed = 26 + i * 5;
  const central = inscribed * 2;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΕΠΙΚΕΝΤΡΗ ΓΩΝΙΑ' : 'CENTRAL ANGLE',
    question:
      locale === 'el'
        ? `Σε κύκλο με κέντρο Ο, η εγγεγραμμένη γωνία ΑΓΒ έχει μέτρο <strong>${numFmt(inscribed)}°</strong>. Πόσες μοίρες είναι η επίκεντρη γωνία <strong>ΑΟΒ</strong> που βαίνει στο ίδιο τόξο ΑΒ;`
        : `In a circle with center O, inscribed angle ACB measures <strong>${numFmt(inscribed)}°</strong>. How many degrees is the central angle <strong>AOB</strong> intercepting the same arc AB?`,
    correctAnswer: String(central),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Δεδομένα: Εγγεγραμμένη ΑΓΒ ＝ ${numFmt(inscribed)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>Η επίκεντρη γωνία είναι διπλάσια της εγγεγραμμένης: ΑΟΒ ＝ 2 · ${numFmt(inscribed)}°</span><strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(central)}°.</strong></div>${buildCircleSvg({ locale, centralDeg: central, inscribedDeg: inscribed, extraLabel: `${numFmt(central)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Given: Inscribed angle ACB ＝ ${numFmt(inscribed)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>The central angle is twice the inscribed angle: AOB ＝ 2 · ${numFmt(inscribed)}°</span><strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(central)}°.</strong></div>${buildCircleSvg({ locale, centralDeg: central, inscribedDeg: inscribed, extraLabel: `${numFmt(central)}°` })}</div>`,
  };
});

// Θέση 4: Εγγεγραμμένες Γωνίες στο Ίδιο Τόξο (10 MCQ)
const POOL_4_SAME_ARC_MCQ = Array.from({ length: 10 }, (_, i) => (locale) => {
  const deg = 28 + i * 4;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'mcq',
    topic: locale === 'el' ? 'ΕΓΓΕΓΡΑΜΜΕΝΕΣ ΣΤΟ ΙΔΙΟ ΤΟΞΟ' : 'SAME-ARC INSCRIBED ANGLES',
    question:
      locale === 'el'
        ? `Οι εγγεγραμμένες γωνίες ΑΜΒ και ΑΝΒ ενός κύκλου βαίνουν στο ίδιο τόξο ΑΒ. Αν <strong>ΑΜΒ ＝ ${numFmt(deg)}°</strong>, πόσο είναι το μέτρο της <strong>ΑΝΒ</strong>;`
        : `Inscribed angles AMB and ANB of a circle intercept the same arc AB. If <strong>AMB ＝ ${numFmt(deg)}°</strong>, what is the measure of <strong>ANB</strong>?`,
    options: makeUniqueOptions(`${numFmt(deg)}°`, [
      `${numFmt(deg * 2)}°`,
      `${numFmt(deg / 2)}°`,
      `${numFmt(180 - deg)}°`,
    ]),
    correctAnswer: `${numFmt(deg)}°`,
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Κοινό τόξο ΑΒ: ΑΜΒ ＝ ${numFmt(deg)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>Επειδή βαίνουν στο ίδιο τόξο, είναι ίσες: ΑΝΒ ＝ ΑΜΒ</span><strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(deg)}°.</strong></div>${buildCircleSvg({ locale, mode: 'sameArc', inscribedDeg: deg, arcText: `Ίδιο τόξο ΑΒ ➔ ΑΜΒ = ΑΝΒ = ${numFmt(deg)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Shared arc AB: AMB ＝ ${numFmt(deg)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>Because they intercept the same arc, they are equal: ANB ＝ AMB</span><strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(deg)}°.</strong></div>${buildCircleSvg({ locale, mode: 'sameArc', inscribedDeg: deg, arcText: `Same arc AB ➔ AMB = ANB = ${numFmt(deg)}°` })}</div>`,
  };
});

// Θέση 5: Εγγεγραμμένη Γωνία σε Ημικύκλιο - Εύρεση Τρίτης Γωνίας Τριγώνου (10 Input)
const POOL_5_SEMICIRCLE_TRIANGLE = Array.from({ length: 10 }, (_, i) => (locale) => {
  const angleA = 25 + i * 4;
  const angleB = 90 - angleA;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΕΓΓΕΓΡΑΜΜΕΝΗ ΣΕ ΗΜΙΚΥΚΛΙΟ' : 'ANGLE IN A SEMICIRCLE',
    question:
      locale === 'el'
        ? `Το τμήμα ΑΒ είναι <strong>διάμετρος</strong> κύκλου και το σημείο Γ βρίσκεται πάνω στον κύκλο. Αν η γωνία <strong>ΒΑΓ ＝ ${numFmt(angleA)}°</strong>, πόσες μοίρες είναι η γωνία <strong>ΑΒΓ</strong>;`
        : `Segment AB is a <strong>diameter</strong> of a circle and point C lies on the circle. If angle <strong>BAC ＝ ${numFmt(angleA)}°</strong>, how many degrees is angle <strong>ABC</strong>?`,
    correctAnswer: String(angleB),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Διάμετρος ΑΒ ➔ Γωνία ΑΓΒ ＝ 90°.</div><div class="flex flex-wrap items-center gap-1.5"><span>Στο ορθογώνιο τρίγωνο ΑΒΓ: ΑΒΓ ＝ 90° － ${numFmt(angleA)}°</span><strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(angleB)}°.</strong></div>${buildCircleSvg({ locale, mode: 'semicircle', leftAngleLabel: `${numFmt(angleA)}°`, rightAngleLabel: `${numFmt(angleB)}°`, arcText: `Γ = 90° • Β = 90° − ${numFmt(angleA)}° = ${numFmt(angleB)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Diameter AB ➔ Angle ACB ＝ 90°.</div><div class="flex flex-wrap items-center gap-1.5"><span>In right triangle ABC: ABC ＝ 90° － ${numFmt(angleA)}°</span><strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(angleB)}°.</strong></div>${buildCircleSvg({ locale, mode: 'semicircle', leftAngleLabel: `${numFmt(angleA)}°`, rightAngleLabel: `${numFmt(angleB)}°`, arcText: `C = 90° • B = 90° − ${numFmt(angleA)}° = ${numFmt(angleB)}°` })}</div>`,
  };
});

// Θέση 6: Μέτρο Τόξου από Εγγεγραμμένη Γωνία (10 Input)
const POOL_6_ARC_FROM_INSCRIBED = Array.from({ length: 10 }, (_, i) => (locale) => {
  const inscribed = 32 + i * 4;
  const arcDeg = inscribed * 2;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΜΕΤΡΟ ΤΟΞΟΥ' : 'ARC MEASURE',
    question:
      locale === 'el'
        ? `Μια εγγεγραμμένη γωνία ΑΜΒ ενός κύκλου έχει μέτρο <strong>${numFmt(inscribed)}°</strong>. Πόσες μοίρες είναι το αντίστοιχο τόξο <strong>ΑΒ</strong> στο οποίο βαίνει;`
        : `An inscribed angle AMB of a circle measures <strong>${numFmt(inscribed)}°</strong>. How many degrees is its intercepted arc <strong>AB</strong>?`,
    correctAnswer: String(arcDeg),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Εγγεγραμμένη ΑΜΒ ＝ ${numFmt(inscribed)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>Το τόξο ΑΒ έχει μέτρο ίσο με την επίκεντρη γωνία: τόξο ΑΒ ＝ 2 · ${numFmt(inscribed)}°</span><strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(arcDeg)}°.</strong></div>${buildCircleSvg({ locale, centralDeg: arcDeg, inscribedDeg: inscribed, arcText: `Τόξο ΑΒ = ${numFmt(arcDeg)}° (2 × ${numFmt(inscribed)}°)` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Inscribed AMB ＝ ${numFmt(inscribed)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>Arc AB equals the central angle measure: arc AB ＝ 2 · ${numFmt(inscribed)}°</span><strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(arcDeg)}°.</strong></div>${buildCircleSvg({ locale, centralDeg: arcDeg, inscribedDeg: inscribed, arcText: `Arc AB = ${numFmt(arcDeg)}° (2 × ${numFmt(inscribed)}°)` })}</div>`,
  };
});

// Θέση 7: Άθροισμα Επίκεντρης & Εγγεγραμμένης Γωνίας (10 Input)
const POOL_7_SUM_CENTRAL_INSCRIBED = Array.from({ length: 10 }, (_, i) => (locale) => {
  const inscribed = 20 + i * 3;
  const central = 2 * inscribed;
  const sum = inscribed + central;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΣΧΕΣΗ ΕΠΙΚΕΝΤΡΗΣ & ΕΓΓΕΓΡΑΜΜΕΝΗΣ' : 'CENTRAL & INSCRIBED SUM',
    question:
      locale === 'el'
        ? `Μια επίκεντρη γωνία ΑΟΒ και μια εγγεγραμμένη γωνία ΑΜΒ βαίνουν στο ίδιο τόξο ΑΒ και έχουν άθροισμα <strong>${numFmt(sum)}°</strong>. Πόσες μοίρες είναι η εγγεγραμμένη γωνία <strong>ΑΜΒ</strong>;`
        : `A central angle AOB and an inscribed angle AMB intercept the same arc AB and have a sum of <strong>${numFmt(sum)}°</strong>. How many degrees is the inscribed angle <strong>AMB</strong>?`,
    correctAnswer: String(inscribed),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">ΑΟΒ ＝ 2 · ΑΜΒ και ΑΟΒ ＋ ΑΜΒ ＝ ${numFmt(sum)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>Αντικαθιστούμε: 2 · ΑΜΒ ＋ ΑΜΒ ＝ ${numFmt(sum)}° ➔ 3 · ΑΜΒ ＝ ${numFmt(sum)}° ➔ ΑΜΒ ＝</span>${fracHtml(`${numFmt(sum)}°`, 3)}<strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(inscribed)}°.</strong></div>${buildCircleSvg({ locale, centralDeg: central, inscribedDeg: inscribed, arcText: `ΑΟΒ (${numFmt(central)}°) + ΑΜΒ (${numFmt(inscribed)}°) = ${numFmt(sum)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">AOB ＝ 2 · AMB and AOB ＋ AMB ＝ ${numFmt(sum)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>Substitute: 2 · AMB ＋ AMB ＝ ${numFmt(sum)}° ➔ 3 · AMB ＝ ${numFmt(sum)}° ➔ AMB ＝</span>${fracHtml(`${numFmt(sum)}°`, 3)}<strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(inscribed)}°.</strong></div>${buildCircleSvg({ locale, centralDeg: central, inscribedDeg: inscribed, arcText: `AOB (${numFmt(central)}°) + AMB (${numFmt(inscribed)}°) = ${numFmt(sum)}°` })}</div>`,
  };
});

// Θέση 8: Ισοσκελές Τρίγωνο με Ακτίνες ΟΑ, ΟΒ (10 Input)
const POOL_8_ISOSCELES_RADII = Array.from({ length: 10 }, (_, i) => (locale) => {
  const inscribed = 22 + i * 4;
  const central = 2 * inscribed;
  const baseAngle = (180 - central) / 2;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΙΣΟΣΚΕΛΕΣ ΤΡΙΓΩΝΟ ΑΚΤΙΝΩΝ' : 'ISOSCELES RADII TRIANGLE',
    question:
      locale === 'el'
        ? `Σε κύκλο με κέντρο Ο, η εγγεγραμμένη γωνία ΑΜΒ έχει μέτρο <strong>${numFmt(inscribed)}°</strong>. Πόσες μοίρες είναι η γωνία <strong>ΟΑΒ</strong> του τριγώνου ΟΑΒ;`
        : `In a circle with center O, inscribed angle AMB measures <strong>${numFmt(inscribed)}°</strong>. How many degrees is angle <strong>OAB</strong> of triangle OAB?`,
    correctAnswer: String(baseAngle),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">1. Επίκεντρη ΑΟΒ ＝ 2 · ${numFmt(inscribed)}° ＝ ${numFmt(central)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. Το τρίγωνο ΟΑΒ είναι ισοσκελές (ΟΑ ＝ ΟΒ ＝ R), άρα ΟΑΒ ＝</span>${fracHtml(`180° － ${numFmt(central)}°`, 2)}<strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(baseAngle)}°.</strong></div>${buildCircleSvg({ locale, mode: 'isoscelesRadii', centralDeg: central, inscribedDeg: inscribed, arcText: `ΟΑ = ΟΒ ➔ ΟΑΒ = ΟΒΑ = ${numFmt(baseAngle)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">1. Central angle AOB ＝ 2 · ${numFmt(inscribed)}° ＝ ${numFmt(central)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. Triangle OAB is isosceles (OA ＝ OB ＝ R), so OAB ＝</span>${fracHtml(`180° － ${numFmt(central)}°`, 2)}<strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(baseAngle)}°.</strong></div>${buildCircleSvg({ locale, mode: 'isoscelesRadii', centralDeg: central, inscribedDeg: inscribed, arcText: `OA = OB ➔ OAB = OBA = ${numFmt(baseAngle)}°` })}</div>`,
  };
});

// Θέση 9: Διαφορά Επίκεντρης και Εγγεγραμμένης Γωνίας (10 MCQ)
const POOL_9_DIFFERENCE_MCQ = Array.from({ length: 10 }, (_, i) => (locale) => {
  const diff = 24 + i * 4;
  const central = 2 * diff;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'mcq',
    topic: locale === 'el' ? 'ΔΙΑΦΟΡΑ ΓΩΝΙΩΝ' : 'ANGLE DIFFERENCE',
    question:
      locale === 'el'
        ? `Η επίκεντρη γωνία ΑΟΒ υπερβαίνει την εγγεγραμμένη γωνία ΑΜΒ (που βαίνει στο ίδιο τόξο) κατά <strong>${numFmt(diff)}°</strong>. Πόσο είναι το μέτρο της επίκεντρης γωνίας <strong>ΑΟΒ</strong>;`
        : `Central angle AOB exceeds inscribed angle AMB (intercepting the same arc) by <strong>${numFmt(diff)}°</strong>. What is the measure of central angle <strong>AOB</strong>?`,
    options: makeUniqueOptions(`${numFmt(central)}°`, [
      `${numFmt(diff)}°`,
      `${numFmt(diff * 3)}°`,
      `${numFmt(diff / 2)}°`,
    ]),
    correctAnswer: `${numFmt(central)}°`,
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">ΑΟΒ － ΑΜΒ ＝ ${numFmt(diff)}° και ΑΟΒ ＝ 2 · ΑΜΒ.</div><div class="flex flex-wrap items-center gap-1.5"><span>Άρα 2 · ΑΜΒ － ΑΜΒ ＝ ${numFmt(diff)}° ➔ ΑΜΒ ＝ ${numFmt(diff)}° και ΑΟΒ ＝ 2 · ${numFmt(diff)}°</span><strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(central)}°.</strong></div>${buildCircleSvg({ locale, centralDeg: central, inscribedDeg: diff, arcText: `ΑΟΒ (${numFmt(central)}°) − ΑΜΒ (${numFmt(diff)}°) = ${numFmt(diff)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">AOB － AMB ＝ ${numFmt(diff)}° and AOB ＝ 2 · AMB.</div><div class="flex flex-wrap items-center gap-1.5"><span>Thus 2 · AMB － AMB ＝ ${numFmt(diff)}° ➔ AMB ＝ ${numFmt(diff)}° and AOB ＝ 2 · ${numFmt(diff)}°</span><strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(central)}°.</strong></div>${buildCircleSvg({ locale, centralDeg: central, inscribedDeg: diff, arcText: `AOB (${numFmt(central)}°) − AMB (${numFmt(diff)}°) = ${numFmt(diff)}°` })}</div>`,
  };
});

// Θέση 10: Συμπληρωματικό Τόξο Κύκλου & Εγγεγραμμένη Γωνία (10 Input)
const POOL_10_REMAINING_ARC = Array.from({ length: 10 }, (_, i) => (locale) => {
  const arc1 = 100 + i * 8;
  const arc2 = 120;
  const arc3 = 360 - arc1 - arc2;
  const inscribedC = arc3 / 2;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΕΓΓΕΓΡΑΜΜΕΝΟ ΤΡΙΓΩΝΟ & ΤΟΞΑ' : 'INSCRIBED TRIANGLE & ARCS',
    question:
      locale === 'el'
        ? `Ένα τρίγωνο ΑΒΓ είναι εγγεγραμμένο σε κύκλο. Αν το τόξο ΑΓ είναι <strong>${numFmt(arc1)}°</strong> και το τόξο ΒΓ είναι <strong>${numFmt(arc2)}°</strong>, πόσες μοίρες είναι η γωνία <strong>Γ</strong> του τριγώνου;`
        : `Triangle ABC is inscribed in a circle. If arc AC measures <strong>${numFmt(arc1)}°</strong> and arc BC measures <strong>${numFmt(arc2)}°</strong>, how many degrees is angle <strong>C</strong> of the triangle?`,
    correctAnswer: String(inscribedC),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">1. Τόξο ΑΒ ＝ 360° － (${numFmt(arc1)}° ＋ ${numFmt(arc2)}°) ＝ ${numFmt(arc3)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. Η εγγεγραμμένη γωνία Γ βαίνει στο τόξο ΑΒ: Γ ＝</span>${fracHtml(`${numFmt(arc3)}°`, 2)}<strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(inscribedC)}°.</strong></div>${buildCircleSvg({ locale, mode: 'inscribedTriangle', inscribedDeg: inscribedC, topAngleLabel: `Τόξο ΑΒ = ${numFmt(arc3)}° ➔ Γωνία Γ = ${numFmt(inscribedC)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">1. Arc AB ＝ 360° － (${numFmt(arc1)}° ＋ ${numFmt(arc2)}°) ＝ ${numFmt(arc3)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. Inscribed angle C intercepts arc AB: C ＝</span>${fracHtml(`${numFmt(arc3)}°`, 2)}<strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(inscribedC)}°.</strong></div>${buildCircleSvg({ locale, mode: 'inscribedTriangle', inscribedDeg: inscribedC, topAngleLabel: `Arc AB = ${numFmt(arc3)}° ➔ Angle C = ${numFmt(inscribedC)}°` })}</div>`,
  };
});

// Θέση 11: Πρόβλημα - Ημικύκλιο & Αλγεβρική Εξίσωση με x (10 Input)
const POOL_11_PROBLEM_SEMICIRCLE_X = Array.from({ length: 10 }, (_, i) => (locale) => {
  const xVal = 12 + i * 2;
  const rem = 90 - 3 * xVal;
  const c1 = Math.floor(rem / 2);
  const c2 = rem - c1;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ: ΗΜΙΚΥΚΛΙΟ & ΕΞΙΣΩΣΗ' : 'PROBLEM: SEMICIRCLE & EQUATION',
    question:
      locale === 'el'
        ? `Το τμήμα ΑΒ είναι <strong>διάμετρος</strong> κύκλου και το σημείο Γ βρίσκεται πάνω στον κύκλο. Αν η γωνία ΒΑΓ έχει μέτρο <strong>(2x ＋ ${numFmt(c1)})°</strong> και η γωνία ΑΒΓ έχει μέτρο <strong>(x ＋ ${numFmt(c2)})°</strong>, ποια είναι η τιμή του <strong>x</strong>;`
        : `Segment AB is a <strong>diameter</strong> of a circle and point C lies on the circle. If angle BAC measures <strong>(2x ＋ ${numFmt(c1)})°</strong> and angle ABC measures <strong>(x ＋ ${numFmt(c2)})°</strong>, what is the value of <strong>x</strong>?`,
    correctAnswer: String(xVal),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Διάμετρος ΑΒ ➔ Εγγεγραμμένη γωνία ΑΓΒ ＝ 90°.</div><div>1. Στο τρίγωνο ΑΒΓ: (2x ＋ ${numFmt(c1)}) ＋ (x ＋ ${numFmt(c2)}) ＝ 90 ➔ 3x ＋ ${numFmt(c1 + c2)} ＝ 90.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. Λύνουμε ως προς x: 3x ＝ ${numFmt(3 * xVal)} ➔ x ＝</span>${fracHtml(3 * xVal, 3)}<strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(xVal)}.</strong></div>${buildCircleSvg({ locale, mode: 'semicircle', leftAngleLabel: `2x+${numFmt(c1)}`, rightAngleLabel: `x+${numFmt(c2)}`, arcText: `Γ = 90° • 3x + ${numFmt(c1 + c2)} = 90 ➔ x = ${numFmt(xVal)}` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Diameter AB ➔ Inscribed angle ACB ＝ 90°.</div><div>1. In triangle ABC: (2x ＋ ${numFmt(c1)}) ＋ (x ＋ ${numFmt(c2)}) ＝ 90 ➔ 3x ＋ ${numFmt(c1 + c2)} ＝ 90.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. Solve for x: 3x ＝ ${numFmt(3 * xVal)} ➔ x ＝</span>${fracHtml(3 * xVal, 3)}<strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(xVal)}.</strong></div>${buildCircleSvg({ locale, mode: 'semicircle', leftAngleLabel: `2x+${numFmt(c1)}`, rightAngleLabel: `x+${numFmt(c2)}`, arcText: `C = 90° • 3x + ${numFmt(c1 + c2)} = 90 ➔ x = ${numFmt(xVal)}` })}</div>`,
  };
});

// Θέση 12: Ρεαλιστικό Πρόβλημα - Ρολόι Τοίχου / Κυκλικός Δίσκος (10 Input)
const POOL_12_PROBLEM_CLOCK_WHEEL = Array.from({ length: 10 }, (_, i) => (locale) => {
  const hours = [1, 2, 3, 4, 5, 1, 2, 3, 4, 5][i];
  const central = hours * 30;
  const inscribed = central / 2;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ: ΚΥΚΛΙΚΟΣ ΔΙΣΚΟΣ ΡΟΛΟΓΙΟΥ' : 'PROBLEM: CIRCULAR CLOCK FACE',
    question:
      locale === 'el'
        ? `Στο κυκλικό καντράν ενός ρολογιού με κέντρο Ο, δύο διαδοχικές ενδείξεις ωρών απέχουν κατά επίκεντρη γωνία 30°. Αν τα σημεία Α και Β αντιστοιχούν σε <strong>${numFmt(hours)} ${hours === 1 ? 'ώρα' : 'ώρες'}</strong> διαφορά και το Μ είναι σημείο του απέναντι τόξου, πόσες μοίρες είναι η εγγεγραμμένη γωνία <strong>ΑΜΒ</strong>;`
        : `On a circular clock face with center O, each hour mark corresponds to a 30° central angle. If points A and B are <strong>${numFmt(hours)} ${hours === 1 ? 'hour' : 'hours'}</strong> apart and M lies on the opposite arc, how many degrees is the inscribed angle <strong>AMB</strong>?`,
    correctAnswer: String(inscribed),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">1. Επίκεντρη γωνία ΑΟΒ ＝ ${numFmt(hours)} · 30° ＝ ${numFmt(central)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. Εγγεγραμμένη γωνία ΑΜΒ ＝</span>${fracHtml(`${numFmt(central)}°`, 2)}<strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(inscribed)}°.</strong></div>${buildCircleSvg({ locale, centralDeg: central, inscribedDeg: inscribed, arcText: `${numFmt(hours)} ώρες → Επίκεντρη ${numFmt(central)}° • Εγγεγραμμένη ${numFmt(inscribed)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">1. Central angle AOB ＝ ${numFmt(hours)} · 30° ＝ ${numFmt(central)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. Inscribed angle AMB ＝</span>${fracHtml(`${numFmt(central)}°`, 2)}<strong class="inline-flex items-center gap-1.5 whitespace-nowrap">＝ ${numFmt(inscribed)}°.</strong></div>${buildCircleSvg({ locale, centralDeg: central, inscribedDeg: inscribed, arcText: `${numFmt(hours)}h → Central ${numFmt(central)}° • Inscribed ${numFmt(inscribed)}°` })}</div>`,
  };
});

// Συγκέντρωση των 12 δεξαμενών (10 παραλλαγές η καθεμία)
const POOLS = [
  POOL_1_CONCEPTS_MCQ,
  POOL_2_INSCRIBED_FROM_CENTRAL,
  POOL_3_CENTRAL_FROM_INSCRIBED,
  POOL_4_SAME_ARC_MCQ,
  POOL_5_SEMICIRCLE_TRIANGLE,
  POOL_6_ARC_FROM_INSCRIBED,
  POOL_7_SUM_CENTRAL_INSCRIBED,
  POOL_8_ISOSCELES_RADII,
  POOL_9_DIFFERENCE_MCQ,
  POOL_10_REMAINING_ARC,
  POOL_11_PROBLEM_SEMICIRCLE_X,
  POOL_12_PROBLEM_CLOCK_WHEEL,
];

export default function GoniesAsk() {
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

  const scorePercentage = Math.round((score / 12) * 100);

  // Δυναμικό JSON-LD Schema (BreadcrumbList + Quiz)
  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/b-gymnasiou/20-gonies-ask`;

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
          href="/b-gymnasiou/20-gonies"
          locale={locale}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-xs sm:text-sm transition-all shadow-md shrink-0"
        >
          <span>📖</span>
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

              const isProblem = q.id >= 11;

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
                {submitted ? `${score} / 12` : `${answeredCount} / 12`}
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