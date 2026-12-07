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
    const baseNum = Number(String(correct).replace(/[^0-9.-]/g, '')) || 6;
    unique.add(hasDegree ? `${baseNum + count * 15}°` : `${baseNum + count * 2}`);
    count++;
  }
  return shuffleArray(Array.from(unique));
};

// ============================================================================
// ΣΧΗΜΑΤΑ ΔΕΔΟΜΕΝΩΝ ΓΙΑ ΤΗΝ ΕΚΦΩΝΗΣΗ (ΧΩΡΙΣ ΑΠΟΚΑΛΥΨΗ ΤΗΣ ΑΠΑΝΤΗΣΗΣ)
// ============================================================================
function buildGivenRegularShapeSvg({
  locale = 'el',
  sides = 6,
  caption = '',
  ariaLabel = '',
}) {
  const isEn = locale === 'en';
  const n = Math.max(3, Math.min(12, Number(sides) || 6));
  const cx = 180;
  const cy = 66;
  const r = 42;

  const pts = [];
  for (let i = 0; i < n; i++) {
    const theta = -Math.PI / 2 + (2 * Math.PI * i) / n;
    const x = Number((cx + r * Math.cos(theta)).toFixed(1));
    const y = Number((cy + r * Math.sin(theta)).toFixed(1));
    pts.push(`${x},${y}`);
  }

  const label =
    caption || (isEn ? `Symmetric figure (n = ${n})` : `Συμμετρικό σχήμα (n = ${n})`);

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 136" role="img" aria-label="${
        ariaLabel || label
      }" class="w-full max-w-[340px] h-auto mx-auto block select-none font-mono">
        <polygon points="${pts.join(' ')}" fill="#1e1b4b" fill-opacity="0.65" stroke="#38bdf8" stroke-width="2.2" />
        <text x="180" y="126" fill="#cbd5e1" font-size="10.5" font-weight="bold" text-anchor="middle">${label}</text>
      </svg>
    </div>
  `;
}

function buildGivenPatternStripSvg({
  locale = 'el',
  count = 4,
  rows = 1,
  caption = '',
  ariaLabel = '',
}) {
  const isEn = locale === 'en';
  const kCount = Math.max(2, Math.min(6, Number(count) || 4));
  const rCount = Math.max(1, Math.min(2, Number(rows) || 1));
  const size = 28;
  const totalW = kCount * size;
  const startX = Number(((360 - totalW) / 2).toFixed(1));
  const y0 = rCount === 2 ? 26 : 44;

  const rects = [];
  for (let r = 0; r < rCount; r++) {
    for (let i = 0; i < kCount; i++) {
      const x = Number((startX + i * size).toFixed(1));
      const y = Number((y0 + r * size).toFixed(1));
      const fill = (r + i) % 2 === 0 ? '#1e1b4b' : '#0f766e';
      rects.push(
        `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${fill}" fill-opacity="0.85" stroke="#38bdf8" stroke-width="1.8" />`
      );
    }
  }

  const label =
    caption ||
    (isEn
      ? `Tiling with no gaps or overlaps (${kCount * rCount} tiles)`
      : `Πλακόστρωση χωρίς κενά και επικαλύψεις (${kCount * rCount} πλακίδια)`);

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 124" role="img" aria-label="${
        ariaLabel || label
      }" class="w-full max-w-[340px] h-auto mx-auto block select-none font-mono">
        ${rects.join('')}
        <text x="180" y="108" fill="#cbd5e1" font-size="10.5" font-weight="bold" text-anchor="middle">${label}</text>
      </svg>
    </div>
  `;
}

// ============================================================================
// ΔΥΝΑΜΙΚΟ SVG ΣΧΗΜΑ ΛΥΣΗΣ (ΕΜΦΑΝΙΖΕΤΑΙ ΜΟΝΟ ΜΕΤΑ ΤΗΝ ΥΠΟΒΟΛΗ)
// ============================================================================
function buildSolutionSymSvg({
  locale = 'el',
  sides = 6,
  footerText = '',
}) {
  const isEn = locale === 'en';
  const n = Math.max(3, Math.min(12, Number(sides) || 6));
  const cx = 180;
  const cy = 94;
  const r = 46;

  const pts = [];
  for (let i = 0; i < n; i++) {
    const theta = -Math.PI / 2 + (2 * Math.PI * i) / n;
    const x = Number((cx + r * Math.cos(theta)).toFixed(1));
    const y = Number((cy + r * Math.sin(theta)).toFixed(1));
    pts.push(`${x},${y}`);
  }

  const defaultFooter =
    footerText ||
    (isEn
      ? `Order n = ${n} • Angle = 360° / ${n} = ${Math.round(360 / n)}°`
      : `Τάξη n = ${n} • Γωνία = 360° / ${n} = ${Math.round(360 / n)}°`);

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 186" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        <polygon points="${pts.join(' ')}" fill="#064e3b" fill-opacity="0.55" stroke="#34d399" stroke-width="2.2" />
        <circle cx="${cx}" cy="${cy}" r="4" fill="#f59e0b" />
        <text x="180" y="174" fill="#cbd5e1" font-size="10.5" font-weight="bold" text-anchor="middle">${defaultFooter}</text>
      </svg>
    </div>
  `;
}

// ============================================================================
// ΣΥΓΚΕΝΤΡΩΤΙΚΟ ΑΝΤΙΚΕΙΜΕΝΟ I18N (el / en)
// ============================================================================
const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Περιγραφή Μετασχηματισμών, Πλακοστρώσεις & Περιστροφική Συμμετρία | Β' Γυμνασίου",
    pageDesc:
      "12 επιλεγμένες ασκήσεις και προβλήματα στην αναγνώριση μετασχηματισμών σε μοτίβα και πλακοστρώσεις, δημιουργία πλακόστρωσης και περιστροφική συμμετρία για τη Β' Γυμνασίου.",
    navGrade: "Β' Γυμνασίου",
    theoryBtn: 'ΘΕΩΡΙΑ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Ασκήσεις: Μετασχηματισμοί & Πλακοστρώσεις',
    bannerBadge: "ΚΕΦΑΛΑΙΟ 08 • Β' ΓΥΜΝΑΣΙΟΥ • ΕΞΑΣΚΗΣΗ",
    bannerTitle: 'Περιγραφή Μετασχηματισμών, Πλακοστρώσεις & Περιστροφική Συμμετρία',
    bannerSubtitle:
      'Επίλυσε τις παρακάτω 12 επιλεγμένες ασκήσεις στην περιγραφή μετασχηματισμών σε μοτίβα και έργα τέχνης, στη δημιουργία πλακοστρώσεων και στην περιστροφική συμμετρία. Στο τέλος πάτησε «ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ» για βαθμολογία και αναλυτικές λύσεις με σχήματα.',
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
    schemaDefaultExplanation: 'Αναλυτική επίλυση βήμα προς βήμα σε πλακοστρώσεις, μετασχηματισμούς μοτίβων και περιστροφική συμμετρία.',
  },
  en: {
    pageTitle: 'Exercises: Describing Transformations, Tessellations & Rotational Symmetry | Grade 8',
    pageDesc:
      '12 selected exercises and word problems on describing transformations in patterns and tessellations, creating tessellations, and rotational symmetry for Grade 8.',
    navGrade: 'Grade 8',
    theoryBtn: 'THEORY',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Exercises: Transformations & Tessellations',
    bannerBadge: 'CHAPTER 08 • 8TH GRADE • PRACTICE',
    bannerTitle: 'Describing Transformations, Tessellations & Rotational Symmetry',
    bannerSubtitle:
      'Solve the 12 selected exercises on describing transformations in patterns and artworks, creating tessellations, and rotational symmetry. Click "CHECK ANSWERS" at the end to see your score and step-by-step solutions with diagrams.',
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
    schemaDefaultExplanation: 'Step-by-step solution on tessellations, pattern transformations, and rotational symmetry.',
  },
};

// ============================================================================
// 12 ΘΕΜΑΤΙΚΕΣ ΔΕΞΑΜΕΝΕΣ ΕΡΩΤΗΣΕΩΝ (10 ΑΥΤΟΝΟΜΕΣ ΕΚΔΟΧΕΣ ΑΝΑ ΘΕΣΗ)
// ============================================================================

// Θέση 1: Πλακοστρώσεις & Μετασχηματισμοί σε Μοτίβα (10 MCQ)
const POOL_1_TESSELLATION_PATTERNS_MCQ = [
  {
    elQ: 'Τι ονομάζουμε <strong>πλακόστρωση</strong> στη γεωμετρία;',
    enQ: 'What is a <strong>tessellation</strong> in geometry?',
    elAns: 'Κάλυψη του επιπέδου με σχήματα χωρίς κενά και χωρίς επικαλύψεις',
    enAns: 'Tiling a plane with shapes with no gaps and no overlaps',
    elWrong: [
      'Μόνο ένα τετράγωνο κομμένο στη μέση',
      'Κύκλους που αφήνουν μεγάλα κενά ανάμεσά τους',
      'Μεταφορά ενός σημείου στον άξονα x',
    ],
    enWrong: [
      'Only a square cut in half',
      'Circles with large gaps between them',
      'Translating a point along the x-axis',
    ],
    elExp: 'Μια <strong>πλακόστρωση</strong> καλύπτει το επίπεδο με πλακίδια ώστε να μην υπάρχουν ούτε κενά ούτε επικαλύψεις.',
    enExp: 'A <strong>tessellation</strong> covers the plane with tiles leaving neither gaps nor overlaps.',
    sides: 4,
    useStrip: true,
  },
  {
    elQ: 'Ποιο άθροισμα γωνιών πρέπει να σχηματίζουν τα πλακίδια γύρω από κάθε κορυφή σε μια πλακόστρωση;',
    enQ: 'What angle sum must tiles form around each vertex in a tessellation?',
    elAns: '360°',
    enAns: '360°',
    elWrong: ['90°', '180°', '270°'],
    enWrong: ['90°', '180°', '270°'],
    elExp: 'Οι γωνίες των σχημάτων που συναντώνται σε μια κορυφή καλύπτουν μια πλήρη γωνία <strong>360°</strong>.',
    enExp: 'Angles of shapes meeting around a vertex complete a full turn of <strong>360°</strong>.',
    sides: 6,
    useStrip: false,
  },
  {
    elQ: 'Ποιος μετασχηματισμός συνδέει επαναλαμβανόμενα όμοια μοτίβα σε μια ευθύγραμμη διακοσμητική ζώνη;',
    enQ: 'Which transformation links repeated identical motifs along a straight decorative border?',
    elAns: 'Παράλληλη μεταφορά',
    enAns: 'Translation',
    elWrong: ['Αλλαγή κλίμακας / μεγέθυνση', 'Απώλεια ισότητας', 'Μόνο μείωση εμβαδού'],
    enWrong: ['Scaling / resizing', 'Loss of congruence', 'Area reduction only'],
    elExp: 'Στη διακοσμητική ζώνη, το ίδιο μοτίβο επαναλαμβάνεται κατά σταθερό διάνυσμα με <strong>παράλληλη μεταφορά</strong>.',
    enExp: 'Along a decorative border, the same motif repeats by a fixed vector via <strong>translation</strong>.',
    sides: 4,
    useStrip: true,
  },
  {
    elQ: 'Ποιο από τα παρακάτω κανονικά πολύγωνα <strong>δεν σχηματίζει κανονική πλακόστρωση</strong> μόνο του;',
    enQ: 'Which regular polygon <strong>cannot form a regular tessellation</strong> on its own?',
    elAns: 'Το κανονικό πεντάγωνο (εσωτερική γωνία 108°)',
    enAns: 'Regular pentagon (interior angle 108°)',
    elWrong: [
      'Το ισόπλευρο τρίγωνο (εσωτερική γωνία 60°)',
      'Το τετράγωνο (εσωτερική γωνία 90°)',
      'Το κανονικό εξάγωνο (εσωτερική γωνία 120°)',
    ],
    enWrong: [
      'Equilateral triangle (interior angle 60°)',
      'Square (interior angle 90°)',
      'Regular hexagon (interior angle 120°)',
    ],
    elExp: 'Το 360° δεν διαιρείται ακριβώς με το 108° (3 × 108° ＝ 324° και 4 × 108° ＝ 432°), οπότε το κανονικό πεντάγωνο μόνο του δεν κάνει πλακόστρωση.',
    enExp: '360° is not divisible by 108° (3 × 108° ＝ 324° and 4 × 108° ＝ 432°), so a regular pentagon alone does not tessellate.',
    sides: 5,
    useStrip: false,
  },
  {
    elQ: 'Σε ένα ροζέτα-μοτίβο με 6 όμοια πέταλα γύρω από το κέντρο, ποιος μετασχηματισμός φέρνει το ένα πέταλο στο επόμενο;',
    enQ: 'In a rosette pattern with 6 identical petals around a center, which transformation maps one petal to the next?',
    elAns: 'Στροφή κατά 60° γύρω από το κέντρο',
    enAns: 'Rotation by 60° around the center',
    elWrong: ['Μόνο παράλληλη μεταφορά', 'Αλλαγή μεγέθους', 'Κανένας μετασχηματισμός'],
    enWrong: ['Translation only', 'Resizing', 'No transformation'],
    elExp: 'Έξι ίσα πέταλα γύρω από το κέντρο αντιστοιχούν σε <strong>στροφή</strong> κατά 360° / 6 ＝ <strong>60°</strong>.',
    enExp: 'Six equal petals around the center correspond to a <strong>rotation</strong> of 360° / 6 ＝ <strong>60°</strong>.',
    sides: 6,
    useStrip: false,
  },
].concat(
  [3, 4, 6, 8, 9].map((n) => ({
    elQ: `Ένα κανονικό σχήμα έχει <strong>περιστροφική συμμετρία τάξης n ＝ ${n}</strong>. Πόσες φορές ταυτίζεται με τον εαυτό του σε μία πλήρη στροφή 360°;`,
    enQ: `A regular figure has <strong>rotational symmetry of order n ＝ ${n}</strong>. How many times does it map onto itself in a full 360° turn?`,
    elAns: `${n} φορές`,
    enAns: `${n} times`,
    elWrong: [`${n + 1} φορές`, `${Math.max(1, n - 1)} φορές`, '1 φορά μόνο'],
    enWrong: [`${n + 1} times`, `${Math.max(1, n - 1)} times`, '1 time only'],
    elExp: `Η τάξη περιστροφικής συμμετρίας n ＝ ${n} σημαίνει ότι το σχήμα ταυτίζεται με τον εαυτό του ${n} φορές μέσα σε 360°.`,
    enExp: `Rotational symmetry order n ＝ ${n} means the figure maps onto itself ${n} times in 360°.`,
    sides: n,
    useStrip: false,
  }))
).map((item) => (locale) => {
  const isEn = locale === 'en';
  const correct = isEn ? item.enAns : item.elAns;
  const wrong = isEn ? item.enWrong : item.elWrong;
  const diagram = item.useStrip
    ? buildGivenPatternStripSvg({ locale, count: 4, rows: 2 })
    : buildGivenRegularShapeSvg({ locale, sides: item.sides });

  const solDiagram = item.useStrip
    ? buildGivenPatternStripSvg({
        locale,
        count: 4,
        rows: 2,
        caption: isEn
          ? 'No gaps and no overlaps between tiles'
          : 'Ούτε κενά ούτε επικαλύψεις ανάμεσα στα πλακίδια',
      })
    : buildSolutionSymSvg({ locale, sides: item.sides });

  return {
    type: 'mcq',
    topic: isEn ? 'PATTERNS & TESSELLATIONS' : 'ΜΟΤΙΒΑ & ΠΛΑΚΟΣΤΡΩΣΕΙΣ',
    question: `${isEn ? item.enQ : item.elQ}${diagram}`,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">${isEn ? 'Explanation:' : 'Επεξήγηση:'}</div><div>${isEn ? item.enExp : item.elExp}</div>${solDiagram}</div>`,
  };
});

// Θέση 2: Πλήθος Πλακιδίων γύρω από Κορυφή (360° / εσωτερική γωνία) (10 Input)
const POOL_2_TILES_AT_VERTEX = [
  { intDeg: 60, nameEl: 'ισόπλευρο τρίγωνο', nameEn: 'equilateral triangle', sides: 3 },
  { intDeg: 90, nameEl: 'τετράγωνο', nameEn: 'square', sides: 4 },
  { intDeg: 120, nameEl: 'κανονικό εξάγωνο', nameEn: 'regular hexagon', sides: 6 },
  { intDeg: 60, nameEl: 'ισόπλευρο τρίγωνο', nameEn: 'equilateral triangle', sides: 3 },
  { intDeg: 90, nameEl: 'τετράγωνο', nameEn: 'square', sides: 4 },
  { intDeg: 120, nameEl: 'κανονικό εξάγωνο', nameEn: 'regular hexagon', sides: 6 },
  { intDeg: 60, nameEl: 'ισόπλευρο τρίγωνο', nameEn: 'equilateral triangle', sides: 3 },
  { intDeg: 90, nameEl: 'τετράγωνο', nameEn: 'square', sides: 4 },
  { intDeg: 120, nameEl: 'κανονικό εξάγωνο', nameEn: 'regular hexagon', sides: 6 },
  { intDeg: 90, nameEl: 'τετράγωνο', nameEn: 'square', sides: 4 },
].map(({ intDeg, nameEl, nameEn, sides }) => (locale) => {
  const count = 360 / intDeg;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const diagram = buildGivenRegularShapeSvg({
    locale,
    sides,
    caption: locale === 'en' ? `Interior angle = ${numFmt(intDeg)}°` : `Εσωτερική γωνία = ${numFmt(intDeg)}°`,
  });

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΛΑΚΙΔΙΑ ΣΕ ΚΟΡΥΦΗ ΠΛΑΚΟΣΤΡΩΣΗΣ' : 'TILES AT TESSELLATION VERTEX',
    question:
      locale === 'el'
        ? `Σε μια πλακόστρωση, κάθε πλακίδιο είναι ένα ${nameEl} με εσωτερική γωνία <strong>${numFmt(intDeg)}°</strong>. Πόσα τέτοια πλακίδια συναντώνται γύρω από μία κορυφή ώστε το άθροισμα των γωνιών να είναι <strong>360°</strong>;${diagram}`
        : `In a tessellation, each tile is an ${nameEn} with interior angle <strong>${numFmt(intDeg)}°</strong>. How many such tiles meet around a vertex so their angles sum to <strong>360°</strong>?${diagram}`,
    correctAnswer: String(count),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Πλήθος πλακιδίων ＝ 360° / εσωτερική γωνία.</div><div class="flex flex-wrap items-center gap-1.5"><span>Πλήθος:</span>${fracHtml('360°', `${numFmt(intDeg)}°`, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(count)}.</strong></div>${buildSolutionSymSvg({ locale, sides, footerText: `${numFmt(count)} × ${numFmt(intDeg)}° = 360°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Number of tiles ＝ 360° / interior angle.</div><div class="flex flex-wrap items-center gap-1.5"><span>Count:</span>${fracHtml('360°', `${numFmt(intDeg)}°`, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(count)}.</strong></div>${buildSolutionSymSvg({ locale, sides, footerText: `${numFmt(count)} × ${numFmt(intDeg)}° = 360°` })}</div>`,
  };
});

// Θέση 3: Γωνία Περιστροφικής Συμμετρίας (360° / n) (10 Input)
const POOL_3_ROT_SYM_ANGLE = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18].map((n) => (locale) => {
  const angle = 360 / n;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const diagram = buildGivenRegularShapeSvg({
    locale,
    sides: n,
    caption: locale === 'en' ? `Order n = ${numFmt(n)}` : `Τάξη n = ${numFmt(n)}`,
  });

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΓΩΝΙΑ ΠΕΡΙΣΤΡΟΦΙΚΗΣ ΣΥΜΜΕΤΡΙΑΣ' : 'ROTATIONAL SYMMETRY ANGLE',
    question:
      locale === 'el'
        ? `Ένα σχήμα έχει περιστροφική συμμετρία τάξης <strong>n ＝ ${numFmt(n)}</strong> γύρω από το κέντρο του. Ποια είναι η μικρότερη θετική γωνία περιστροφής (σε μοίρες) ώστε να ταυτιστεί με τον εαυτό του;${diagram}`
        : `A figure has rotational symmetry of order <strong>n ＝ ${numFmt(n)}</strong> around its center. What is the smallest positive rotation angle (in degrees) to map it onto itself?${diagram}`,
    correctAnswer: String(angle),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Γωνία ＝ 360° / n.</div><div class="flex flex-wrap items-center gap-1.5"><span>Γωνία:</span>${fracHtml('360°', numFmt(n), true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(angle)}°.</strong></div>${buildSolutionSymSvg({ locale, sides: n })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Angle ＝ 360° / n.</div><div class="flex flex-wrap items-center gap-1.5"><span>Angle:</span>${fracHtml('360°', numFmt(n), true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(angle)}°.</strong></div>${buildSolutionSymSvg({ locale, sides: n })}</div>`,
  };
});

// Θέση 4: Τάξη Περιστροφικής Συμμετρίας από Γωνία (360° / angle) (10 Input)
const POOL_4_ROT_SYM_ORDER = [120, 90, 72, 60, 45, 40, 36, 30, 24, 20].map((ang) => {
  const order = 360 / ang;
  return (locale) => {
    const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
    const diagram = buildGivenRegularShapeSvg({
      locale,
      sides: Math.min(12, order),
      caption: locale === 'en' ? `Turn angle = ${numFmt(ang)}°` : `Γωνία στροφής = ${numFmt(ang)}°`,
    });

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΤΑΞΗ ΠΕΡΙΣΤΡΟΦΙΚΗΣ ΣΥΜΜΕΤΡΙΑΣ' : 'ROTATIONAL SYMMETRY ORDER',
      question:
        locale === 'el'
          ? `Ένα κανονικό σχήμα ταυτίζεται με τον εαυτό του με στροφή κατά <strong>${numFmt(ang)}°</strong> γύρω από το κέντρο του. Ποια είναι η τάξη περιστροφικής συμμετρίας <strong>n</strong> του σχήματος;${diagram}`
          : `A regular figure maps onto itself by rotating <strong>${numFmt(ang)}°</strong> around its center. What is the rotational symmetry order <strong>n</strong> of the figure?${diagram}`,
      correctAnswer: String(order),
      solution:
        locale === 'el'
          ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">n ＝ 360° / γωνία στροφής.</div><div class="flex flex-wrap items-center gap-1.5"><span>Τάξη n:</span>${fracHtml('360°', `${numFmt(ang)}°`, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(order)}.</strong></div>${buildSolutionSymSvg({ locale, sides: Math.min(12, order), footerText: `n = 360° / ${numFmt(ang)}° = ${numFmt(order)}` })}</div>`
          : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">n ＝ 360° / rotation angle.</div><div class="flex flex-wrap items-center gap-1.5"><span>Order n:</span>${fracHtml('360°', `${numFmt(ang)}°`, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(order)}.</strong></div>${buildSolutionSymSvg({ locale, sides: Math.min(12, order), footerText: `n = 360° / ${numFmt(ang)}° = ${numFmt(order)}` })}</div>`,
    };
  };
});

// Θέση 5: Γωνία Που Λείπει γύρω από Κορυφή Πλακόστρωσης (360° - sum) (10 Input)
const POOL_5_MISSING_VERTEX_ANGLE = [
  [90, 90, 90],
  [120, 120],
  [60, 60, 60, 60, 60],
  [90, 120, 60],
  [120, 60, 120],
  [90, 90, 120],
  [60, 60, 120, 60],
  [90, 60, 90, 60],
  [120, 90, 90],
  [60, 120, 60, 60],
].map((angles) => (locale) => {
  const sumKnown = angles.reduce((acc, v) => acc + v, 0);
  const missing = 360 - sumKnown;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const listStr = angles.map((a) => `${numFmt(a)}°`).join(', ');
  const diagram = buildGivenPatternStripSvg({
    locale,
    count: angles.length,
    caption: locale === 'en' ? `Angles at vertex: ${listStr}` : `Γωνίες στην κορυφή: ${listStr}`,
  });

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΓΩΝΙΑ ΣΤΗΝ ΚΟΡΥΦΗ (360°)' : 'MISSING VERTEX ANGLE (360°)',
    question:
      locale === 'el'
        ? `Γύρω από μία κορυφή πλακόστρωσης συναντώνται γωνίες μέτρου <strong>${listStr}</strong>. Πόσες μοίρες πρέπει να είναι η επόμενη γωνία ώστε να συμπληρωθούν <strong>360°</strong>;${diagram}`
        : `Around a tessellation vertex, angles measuring <strong>${listStr}</strong> meet. How many degrees must the next angle be to complete <strong>360°</strong>?${diagram}`,
    correctAnswer: String(missing),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Άθροισμα δοθέντων γωνιών ＝ ${numFmt(sumKnown)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>Λείπουσα γωνία: 360° − ${numFmt(sumKnown)}°</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(missing)}°.</strong></div>${buildSolutionSymSvg({ locale, sides: 4, footerText: `360° − ${numFmt(sumKnown)}° = ${numFmt(missing)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Sum of given angles ＝ ${numFmt(sumKnown)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>Missing angle: 360° − ${numFmt(sumKnown)}°</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(missing)}°.</strong></div>${buildSolutionSymSvg({ locale, sides: 4, footerText: `360° − ${numFmt(sumKnown)}° = ${numFmt(missing)}°` })}</div>`,
  };
});

// Θέση 6: Αναγνώριση Μετασχηματισμού σε Μοτίβο / Πλακόστρωση (10 MCQ)
const POOL_6_RECOGNIZE_TRANSFORMATION_MCQ = [
  {
    elQ: 'Σε μια πλακόστρωση με τετράγωνα, κάθε σειρά τετραγώνων επαναλαμβάνεται κατά σταθερή οριζόντια απόσταση. Τι μετασχηματισμός είναι αυτός;',
    enQ: 'In a square tessellation, each row of squares repeats at a constant horizontal distance. What transformation is this?',
    elAns: 'Παράλληλη μεταφορά',
    enAns: 'Translation',
    elWrong: ['Αλλαγή εμβαδού', 'Απώλεια παραλληλίας', 'Αναστροφή κλίμακας'],
    enWrong: ['Area change', 'Loss of parallelism', 'Scale inversion'],
    count: 5,
  },
  {
    elQ: 'Ένα διακοσμητικό μοτίβο με 4 όμοιους ρόμβους γύρω από ένα κέντρο ταυτίζεται με τον εαυτό του κάθε 90°. Ποιο χαρακτηριστικό παρουσιάζει;',
    enQ: 'A decorative pattern of 4 identical rhombi around a center matches itself every 90°. Which property does it have?',
    elAns: 'Περιστροφική συμμετρία τάξης 4',
    enAns: 'Rotational symmetry of order 4',
    elWrong: ['Καμία συμμετρία', 'Τάξη συμμετρίας 1 μόνο', 'Μεταβολή σχήματος'],
    enWrong: ['No symmetry', 'Symmetry order 1 only', 'Shape distortion'],
    count: 4,
  },
  {
    elQ: 'Όταν ένα σχήμα έχει περιστροφική συμμετρία τάξης n ＝ 6 γύρω από το κέντρο του, έχει και κέντρο συμμετρίας;',
    enQ: 'When a figure has rotational symmetry of order n ＝ 6 around its center, does it also have a center of symmetry?',
    elAns: 'Ναι, επειδή το 6 είναι άρτιος και περιλαμβάνει στροφή 180° (3 × 60° ＝ 180°)',
    enAns: 'Yes, because 6 is even and includes a 180° rotation (3 × 60° ＝ 180°)',
    elWrong: [
      'Όχι, κανένα κανονικό πολύγωνο δεν έχει',
      'Μόνο αν είναι τρίγωνο',
      'Μόνο αν έχει 5 πλευρές',
    ],
    enWrong: [
      'No, no regular polygon has one',
      'Only if it is a triangle',
      'Only if it has 5 sides',
    ],
    count: 6,
  },
].concat(
  [2, 3, 4, 5, 6, 7, 8].map((k) => ({
    elQ: `Σε ένα μοτίβο με ${k} επαναλαμβανόμενα στοιχεία κατά μήκος μιας ευθείας, τι διατηρείται από το ένα στοιχείο στο επόμενο;`,
    enQ: `In a pattern with ${k} repeated elements along a line, what is preserved from one element to the next?`,
    elAns: 'Το μέγεθος, το σχήμα και τα μέτρα των γωνιών',
    enAns: 'Size, shape, and angle measures',
    elWrong: [
      'Διπλασιάζεται το εμβαδόν κάθε φορά',
      'Μειώνονται οι γωνίες στο μισό',
      'Αλλάζει συνεχώς το πλήθος των πλευρών',
    ],
    enWrong: [
      'Area doubles each time',
      'Angles halve each time',
      'Number of sides changes continuously',
    ],
    count: Math.min(6, Math.max(2, k)),
  }))
).map((item) => (locale) => {
  const isEn = locale === 'en';
  const correct = isEn ? item.enAns : item.elAns;
  const wrong = isEn ? item.enWrong : item.elWrong;
  return {
    type: 'mcq',
    topic: isEn ? 'PATTERN TRANSFORMATIONS' : 'ΜΕΤΑΣΧΗΜΑΤΙΣΜΟΙ ΜΟΤΙΒΩΝ',
    question: `${isEn ? item.enQ : item.elQ}${buildGivenPatternStripSvg({ locale, count: item.count })}`,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">${isEn ? 'Conclusion:' : 'Συμπέρασμα:'}</div><div><strong>${correct}</strong>.</div>${buildSolutionSymSvg({ locale, sides: 6 })}</div>`,
  };
});

// Θέση 7: Πλήθος Επαναλήψεων σε Μία Πλήρη Περιστροφή (10 Input)
const POOL_7_REPEATS_IN_360 = [30, 45, 60, 72, 90, 120, 180, 40, 24, 36].map((stepDeg) => {
  const repeats = 360 / stepDeg;
  return (locale) => {
    const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
    const diagram = buildGivenRegularShapeSvg({
      locale,
      sides: Math.min(12, repeats),
      caption: locale === 'en' ? `Step = ${numFmt(stepDeg)}°` : `Βήμα = ${numFmt(stepDeg)}°`,
    });

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΕΠΑΝΑΛΗΨΕΙΣ ΣΕ 360°' : 'REPEATS IN 360°',
      question:
        locale === 'el'
          ? `Σε ένα κυκλικό μοτίβο, κάθε στροφή κατά <strong>${numFmt(stepDeg)}°</strong> γύρω από το κέντρο φέρνει το μοτίβο στην ίδια θέση. Πόσες τέτοιες ίσες στροφές χρειάζονται για μία πλήρη περιστροφή <strong>360°</strong>;${diagram}`
          : `In a circular pattern, each rotation of <strong>${numFmt(stepDeg)}°</strong> around the center maps the pattern onto itself. How many such equal turns make a full <strong>360°</strong> rotation?${diagram}`,
      correctAnswer: String(repeats),
      solution:
        locale === 'el'
          ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Πλήθος στροφών ＝ 360° / βήμα.</div><div class="flex flex-wrap items-center gap-1.5"><span>Πλήθος:</span>${fracHtml('360°', `${numFmt(stepDeg)}°`, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(repeats)}.</strong></div>${buildSolutionSymSvg({ locale, sides: Math.min(12, repeats), footerText: `${numFmt(repeats)} × ${numFmt(stepDeg)}° = 360°` })}</div>`
          : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Number of turns ＝ 360° / step angle.</div><div class="flex flex-wrap items-center gap-1.5"><span>Turns:</span>${fracHtml('360°', `${numFmt(stepDeg)}°`, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(repeats)}.</strong></div>${buildSolutionSymSvg({ locale, sides: Math.min(12, repeats), footerText: `${numFmt(repeats)} × ${numFmt(stepDeg)}° = 360°` })}</div>`,
    };
  };
});

// Θέση 8: Εσωτερική Γωνία Κανονικού Πολυγώνου σε Πλακόστρωση (10 Input)
const POOL_8_INTERIOR_ANGLE_REGULAR = [3, 4, 6, 8, 5, 10, 12, 9, 3, 4].map((sides, idx) => {
  const intDeg = ((sides - 2) * 180) / sides;
  return (locale) => {
    const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
    const diagram = buildGivenRegularShapeSvg({
      locale,
      sides,
      caption: locale === 'en' ? `Regular ${numFmt(sides)}-gon` : `Κανονικό ${numFmt(sides)}-γωνο`,
    });

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΕΣΩΤΕΡΙΚΗ ΓΩΝΙΑ ΚΑΝΟΝΙΚΟΥ ΠΟΛΥΓΩΝΟΥ' : 'REGULAR POLYGON INTERIOR ANGLE',
      question:
        locale === 'el'
          ? `Πόσες μοίρες είναι κάθε εσωτερική γωνία ενός κανονικού <strong>${numFmt(sides)}-γώνου</strong> (περίπτωση ${idx + 1}: τύπος ${fracHtml(`(${numFmt(sides)} − 2) · 180°`, numFmt(sides), true)});${diagram}`
          : `How many degrees is each interior angle of a regular <strong>${numFmt(sides)}-gon</strong> (using ${fracHtml(`(${numFmt(sides)} − 2) · 180°`, numFmt(sides), true)})?${diagram}`,
      correctAnswer: String(intDeg),
      solution:
        locale === 'el'
          ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Εσωτερική γωνία κανονικού ${numFmt(sides)}-γώνου.</div><div class="flex flex-wrap items-center gap-1.5"><span>Γωνία:</span>${fracHtml(`(${numFmt(sides)} − 2) · 180°`, numFmt(sides), true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(intDeg)}°.</strong></div>${buildSolutionSymSvg({ locale, sides, footerText: `Εσωτερική γωνία = ${numFmt(intDeg)}°` })}</div>`
          : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Interior angle of a regular ${numFmt(sides)}-gon.</div><div class="flex flex-wrap items-center gap-1.5"><span>Angle:</span>${fracHtml(`(${numFmt(sides)} − 2) · 180°`, numFmt(sides), true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(intDeg)}°.</strong></div>${buildSolutionSymSvg({ locale, sides, footerText: `Interior angle = ${numFmt(intDeg)}°` })}</div>`,
    };
  };
});

// Θέση 9: Συνθήκη Πλακόστρωσης σε Κορυφή (10 MCQ)
const POOL_9_TESSELLATION_CONDITION_MCQ = [
  [60, 60, 60, 60, 60, 60],
  [90, 90, 90, 90],
  [120, 120, 120],
  [108, 108, 108],
  [108, 108, 108, 108],
  [90, 90, 90],
  [120, 120, 60, 60],
  [90, 90, 120, 60],
  [135, 135, 90],
  [144, 144, 72],
].map((angles) => {
  const sum = angles.reduce((a, b) => a + b, 0);
  const fits = sum === 360;
  return (locale) => {
    const isEn = locale === 'en';
    const numFmt = (v) => Number(v).toLocaleString(isEn ? 'en-US' : 'el-GR');
    const listStr = angles.map((a) => `${numFmt(a)}°`).join(' ＋ ');
    const correct = isEn
      ? fits
        ? `Yes, their sum is ${numFmt(sum)}°`
        : `No, their sum is ${numFmt(sum)}° (not 360°)`
      : fits
      ? `Ναι, το άθροισμά τους είναι ${numFmt(sum)}°`
      : `Όχι, το άθροισμά τους είναι ${numFmt(sum)}° (όχι 360°)`;

    const wrong = isEn
      ? [
          `Yes, their sum is ${numFmt(sum)}°`,
          `No, their sum is ${numFmt(sum)}° (not 360°)`,
          'Only when angles are 45°',
        ]
      : [
          `Ναι, το άθροισμά τους είναι ${numFmt(sum)}°`,
          `Όχι, το άθροισμά τους είναι ${numFmt(sum)}° (όχι 360°)`,
          'Μόνο όταν οι γωνίες είναι 45°',
        ];

    return {
      type: 'mcq',
      topic: isEn ? 'VERTEX SUM = 360° CHECK' : 'ΕΛΕΓΧΟΣ ΑΘΡΟΙΣΜΑΤΟΣ 360°',
      question: `${
        isEn
          ? `Around a vertex, angles <strong>${listStr}</strong> meet. Do they complete 360° with no gap or overlap?`
          : `Γύρω από μία κορυφή συναντώνται γωνίες <strong>${listStr}</strong>. Συμπληρώνουν 360° χωρίς κενό ή επικάλυψη;`
      }${buildGivenPatternStripSvg({
        locale,
        count: Math.min(6, angles.length),
        caption: `${listStr} = ${numFmt(sum)}°`,
      })}`,
      options: makeUniqueOptions(correct, wrong),
      correctAnswer: correct,
      solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">${listStr} ＝ ${numFmt(sum)}°.</div><div><strong>${correct}</strong>.</div>${buildSolutionSymSvg({ locale, sides: 4, footerText: `Άθροισμα = ${numFmt(sum)}°` })}</div>`,
    };
  };
});

// Θέση 10: Πρόβλημα 1 - Συνολικό Εμβαδόν Πλακόστρωσης από n Ίσα Πλακίδια (10 Input)
const POOL_10_PROB_TILING_AREA = [4, 5, 6, 8, 9, 10, 12, 15, 16, 20].map((tiles, idx) => {
  const tileArea = 6 + (idx % 5) * 2;
  const totalArea = tiles * tileArea;
  return (locale) => {
    const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
    const diagram = buildGivenPatternStripSvg({
      locale,
      count: Math.min(6, tiles),
      caption: locale === 'en' ? `${numFmt(tiles)} tiles • ${numFmt(tileArea)} sq. cm each` : `${numFmt(tiles)} πλακίδια • ${numFmt(tileArea)} τ.εκ. το καθένα`,
    });

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ • ΕΜΒΑΔΟΝ ΠΛΑΚΟΣΤΡΩΣΗΣ' : 'PROBLEM • TILING AREA',
      question:
        locale === 'el'
          ? `Μια διακοσμητική επιφάνεια καλύπτεται με <strong>${numFmt(tiles)}</strong> ίσα πλακίδια χωρίς κενά και επικαλύψεις. Αν το εμβαδόν κάθε πλακιδίου είναι <strong>${numFmt(tileArea)} τ.εκ.</strong>, πόσα τ.εκ. είναι το συνολικό εμβαδόν που καλύπτουν τα πλακίδια;${diagram}`
          : `A decorative surface is tiled with <strong>${numFmt(tiles)}</strong> identical tiles with no gaps or overlaps. If each tile has area <strong>${numFmt(tileArea)} sq. cm</strong>, what is the total area covered by the tiles in sq. cm?${diagram}`,
      correctAnswer: String(totalArea),
      solution:
        locale === 'el'
          ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Συνολικό εμβαδόν ＝ πλήθος πλακιδίων × εμβαδόν ενός πλακιδίου.</div><div class="flex flex-wrap items-center gap-1.5"><span>Εμβαδόν: ${numFmt(tiles)} × ${numFmt(tileArea)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(totalArea)} τ.εκ.</strong></div>${buildSolutionSymSvg({ locale, sides: 4, footerText: `${numFmt(tiles)} × ${numFmt(tileArea)} = ${numFmt(totalArea)} τ.εκ.` })}</div>`
          : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Total area ＝ number of tiles × area of one tile.</div><div class="flex flex-wrap items-center gap-1.5"><span>Area: ${numFmt(tiles)} × ${numFmt(tileArea)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(totalArea)} sq. cm.</strong></div>${buildSolutionSymSvg({ locale, sides: 4, footerText: `${numFmt(tiles)} × ${numFmt(tileArea)} = ${numFmt(totalArea)} sq. cm` })}</div>`,
    };
  };
});

// Θέση 11: Πρόβλημα 2 - Γωνία Περιστροφικής Συμμετρίας σε Σχέδιο με n Κλάδους (10 Input)
const POOL_11_PROB_DESIGN_ROT_ANGLE = [3, 4, 5, 6, 8, 9, 10, 12, 15, 20].map((branches) => {
  const deg = 360 / branches;
  return (locale) => {
    const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
    const diagram = buildGivenRegularShapeSvg({
      locale,
      sides: Math.min(12, branches),
      caption: locale === 'en' ? `${numFmt(branches)} equal branches` : `${numFmt(branches)} ίσοι κλάδοι`,
    });

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ • ΣΧΕΔΙΟ ΜΕ ΠΕΡΙΣΤΡΟΦΙΚΗ ΣΥΜΜΕΤΡΙΑ' : 'PROBLEM • ROTATIONAL DESIGN',
      question:
        locale === 'el'
          ? `Ένα έργο τέχνης / μοτίβο αποτελείται από <strong>${numFmt(branches)}</strong> ίσους κλάδους συμμετρικά διαταγμένους γύρω από το κέντρο του. Ποια είναι η μικρότερη θετική γωνία περιστροφής (σε μοίρες) ώστε το σχέδιο να ταυτιστεί με τον εαυτό του;${diagram}`
          : `An artwork / pattern has <strong>${numFmt(branches)}</strong> equal branches symmetrically arranged around its center. What is the smallest positive rotation angle (in degrees) for the design to map onto itself?${diagram}`,
      correctAnswer: String(deg),
      solution:
        locale === 'el'
          ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Γωνία ＝ 360° / ${numFmt(branches)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>Γωνία:</span>${fracHtml('360°', numFmt(branches), true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(deg)}°.</strong></div>${buildSolutionSymSvg({ locale, sides: Math.min(12, branches) })}</div>`
          : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Angle ＝ 360° / ${numFmt(branches)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>Angle:</span>${fracHtml('360°', numFmt(branches), true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(deg)}°.</strong></div>${buildSolutionSymSvg({ locale, sides: Math.min(12, branches) })}</div>`,
    };
  };
});

// Θέση 12: Πρόβλημα 3 - Συνολική Μετατόπιση Ζώνης από k Επαναλήψεις (10 Input)
const POOL_12_PROB_STRIP_SHIFT = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map((repeats, idx) => {
  const stepCm = 3 + (idx % 4);
  const totalShift = repeats * stepCm;
  return (locale) => {
    const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
    const diagram = buildGivenPatternStripSvg({
      locale,
      count: Math.min(6, repeats),
      caption: locale === 'en' ? `Shift per step = ${numFmt(stepCm)} cm` : `Βήμα μεταφοράς = ${numFmt(stepCm)} cm`,
    });

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ • ΜΕΤΑΦΟΡΑ ΣΕ ΜΟΤΙΒΟ ΖΩΝΗΣ' : 'PROBLEM • BORDER PATTERN SHIFT',
      question:
        locale === 'el'
          ? `Σε ένα επαναλαμβανόμενο μοτίβο ζώνης, κάθε παράλληλη μεταφορά μετακινεί το μοτίβο κατά <strong>${numFmt(stepCm)} cm</strong> δεξιά. Αν εφαρμόσουμε <strong>${numFmt(repeats)}</strong> διαδοχικές ίδιες μεταφορές, πόσα cm συνολικά μετακινείται το μοτίβο;${diagram}`
          : `In a repeating border pattern, each translation shifts the motif by <strong>${numFmt(stepCm)} cm</strong> to the right. If we apply <strong>${numFmt(repeats)}</strong> successive identical translations, how many cm does the motif shift in total?${diagram}`,
      correctAnswer: String(totalShift),
      solution:
        locale === 'el'
          ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Συνολική μετακίνηση ＝ πλήθος μεταφορών × βήμα.</div><div class="flex flex-wrap items-center gap-1.5"><span>Μετακίνηση: ${numFmt(repeats)} × ${numFmt(stepCm)} cm</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(totalShift)} cm.</strong></div>${buildGivenPatternStripSvg({
              locale,
              count: Math.min(6, repeats),
              caption: `${numFmt(repeats)} × ${numFmt(stepCm)} = ${numFmt(totalShift)} cm`,
            })}</div>`
          : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Total shift ＝ number of translations × step size.</div><div class="flex flex-wrap items-center gap-1.5"><span>Shift: ${numFmt(repeats)} × ${numFmt(stepCm)} cm</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(totalShift)} cm.</strong></div>${buildGivenPatternStripSvg({
              locale,
              count: Math.min(6, repeats),
              caption: `${numFmt(repeats)} × ${numFmt(stepCm)} = ${numFmt(totalShift)} cm`,
            })}</div>`,
    };
  };
});

// Συγκέντρωση των 12 δεξαμενών (10 παραλλαγές η καθεμία)
const POOLS = [
  POOL_1_TESSELLATION_PATTERNS_MCQ,
  POOL_2_TILES_AT_VERTEX,
  POOL_3_ROT_SYM_ANGLE,
  POOL_4_ROT_SYM_ORDER,
  POOL_5_MISSING_VERTEX_ANGLE,
  POOL_6_RECOGNIZE_TRANSFORMATION_MCQ,
  POOL_7_REPEATS_IN_360,
  POOL_8_INTERIOR_ANGLE_REGULAR,
  POOL_9_TESSELLATION_CONDITION_MCQ,
  POOL_10_PROB_TILING_AREA,
  POOL_11_PROB_DESIGN_ROT_ANGLE,
  POOL_12_PROB_STRIP_SHIFT,
];

export default function PerigrafiMetasximatismonAsk() {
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
  const pageUrl = `${baseUrl}/b-gymnasiou/29-perigrafi-metasximatismon-ask`;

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
          href="/b-gymnasiou/29-perigrafi-metasximatismon"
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