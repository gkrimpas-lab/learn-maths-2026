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
    const baseNum = Number(String(correct).replace(/[^0-9.-]/g, '')) || 4;
    unique.add(`${baseNum + count * 2}`);
    count++;
  }
  return shuffleArray(Array.from(unique));
};

// ============================================================================
// ΔΥΝΑΜΙΚΟ ΚΑΡΤΕΣΙΑΝΟ SVG ΣΧΗΜΑ ΓΙΑ ΤΙΣ ΑΝΑΛΥΤΙΚΕΣ ΛΥΣΕΙΣ
// ============================================================================
function buildCartesianSvg({
  locale = 'el',
  x0 = 1,
  y0 = 2,
  a = 3,
  b = 1,
  footerText = '',
  ariaLabel = '',
}) {
  const isEn = locale === 'en';
  const cx = 180;
  const cy = 96;
  const unit = 16;

  const x1 = Number(x0) + Number(a);
  const y1 = Number(y0) + Number(b);

  const pStart = {
    x: Number((cx + x0 * unit).toFixed(1)),
    y: Number((cy - y0 * unit).toFixed(1)),
  };
  const pEnd = {
    x: Number((cx + x1 * unit).toFixed(1)),
    y: Number((cy - y1 * unit).toFixed(1)),
  };

  const fmtSign = (n) => {
    const r = Math.round(Number(n) * 100) / 100;
    const abs = Math.abs(r).toLocaleString(isEn ? 'en-US' : 'el-GR');
    return r < 0 ? `−${abs}` : abs;
  };

  const safeAria =
    ariaLabel ||
    (isEn
      ? 'Cartesian coordinate grid diagram showing point translation'
      : 'Καρτεσιανό διάγραμμα συντεταγμένων με μεταφορά σημείου');

  const defaultFooter =
    footerText ||
    (isEn
      ? `(${fmtSign(x0)}, ${fmtSign(y0)}) → (${fmtSign(x1)}, ${fmtSign(y1)})`
      : `(${fmtSign(x0)}, ${fmtSign(y0)}) → (${fmtSign(x1)}, ${fmtSign(y1)})`);

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 198" role="img" aria-label="${safeAria}" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        <line x1="20" y1="${cy}" x2="340" y2="${cy}" stroke="#475569" stroke-width="1.5" />
        <line x1="${cx}" y1="14" x2="${cx}" y2="178" stroke="#475569" stroke-width="1.5" />
        <text x="332" y="${cy - 6}" fill="#94a3b8" font-size="11" font-weight="bold">x</text>
        <text x="${cx + 7}" y="24" fill="#94a3b8" font-size="11" font-weight="bold">y</text>

        <line x1="${pStart.x}" y1="${pStart.y}" x2="${pEnd.x}" y2="${pEnd.y}" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="4 3" />

        <circle cx="${pStart.x}" cy="${pStart.y}" r="4.5" fill="#38bdf8" />
        <text x="${pStart.x}" y="${pStart.y - 8}" fill="#7dd3fc" font-size="10.5" font-weight="bold" text-anchor="middle">M(${fmtSign(x0)}, ${fmtSign(y0)})</text>

        <circle cx="${pEnd.x}" cy="${pEnd.y}" r="4.5" fill="#34d399" />
        <text x="${pEnd.x}" y="${pEnd.y < 32 ? pEnd.y + 15 : pEnd.y - 8}" fill="#6ee7b7" font-size="10.5" font-weight="bold" text-anchor="middle">M′(${fmtSign(x1)}, ${fmtSign(y1)})</text>

        <text x="180" y="190" fill="#cbd5e1" font-size="10.5" font-weight="bold" text-anchor="middle">${defaultFooter}</text>
      </svg>
    </div>
  `;
}

// ============================================================================
// ΣΥΓΚΕΝΤΡΩΤΙΚΟ ΑΝΤΙΚΕΙΜΕΝΟ I18N (el / en)
// ============================================================================
const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Παράλληλη Μεταφορά στο Καρτεσιανό Σύστημα | Β' Γυμνασίου",
    pageDesc:
      "12 επιλεγμένες ασκήσεις και προβλήματα σε παράλληλη μεταφορά σημείων και σχημάτων στο καρτεσιανό σύστημα συντεταγμένων με τον κανόνα (x, y) → (x ＋ a, y ＋ b).",
    navGrade: "Β' Γυμνασίου",
    theoryBtn: 'ΘΕΩΡΙΑ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Ασκήσεις: Καρτεσιανή Μεταφορά',
    bannerBadge: "ΚΕΦΑΛΑΙΟ 05Β • Β' ΓΥΜΝΑΣΙΟΥ • ΕΞΑΣΚΗΣΗ",
    bannerTitle: 'Παράλληλη Μεταφορά στο Καρτεσιανό Σύστημα Συντεταγμένων',
    bannerSubtitle:
      'Επίλυσε τις παρακάτω 12 επιλεγμένες ασκήσεις στη μεταφορά σημείων και σχημάτων στο καρτεσιανό επίπεδο. Στο τέλος πάτησε «ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ» για βαθμολογία και αναλυτικές λύσεις με σχήματα.',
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
    schemaDefaultExplanation: 'Αναλυτική επίλυση βήμα προς βήμα στο καρτεσιανό σύστημα συντεταγμένων.',
  },
  en: {
    pageTitle: 'Exercises: Translation in the Cartesian System | Grade 8',
    pageDesc:
      '12 selected exercises and word problems on translating points and figures in the Cartesian coordinate system using rule (x, y) → (x ＋ a, y ＋ b).',
    navGrade: 'Grade 8',
    theoryBtn: 'THEORY',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Exercises: Cartesian Translation',
    bannerBadge: 'CHAPTER 05B • 8TH GRADE • PRACTICE',
    bannerTitle: 'Translation in the Cartesian Coordinate System',
    bannerSubtitle:
      'Solve the 12 selected exercises on translating points and figures on the Cartesian plane. Click "CHECK ANSWERS" at the end to see your score and step-by-step solutions with diagrams.',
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
    schemaDefaultExplanation: 'Step-by-step solution in the Cartesian coordinate system.',
  },
};

// ============================================================================
// 12 ΘΕΜΑΤΙΚΕΣ ΔΕΞΑΜΕΝΕΣ ΕΡΩΤΗΣΕΩΝ (10 ΕΚΔΟΧΕΣ ΑΝΑ ΘΕΣΗ = 120 ΕΡΩΤΗΣΕΙΣ)
// ============================================================================

// Θέση 1: Εννοιολογικές Ερωτήσεις Καρτεσιανής Μεταφοράς (10 MCQ)
const POOL_1_CARTESIAN_CONCEPTS_MCQ = [
  {
    elQ: 'Ποιος είναι ο κανόνας μεταφοράς του σημείου Μ(x, y) κατά μετατόπιση (a, b);',
    enQ: 'What is the translation rule for point M(x, y) under shift (a, b)?',
    elAns: '(x ＋ a, y ＋ b)',
    enAns: '(x ＋ a, y ＋ b)',
    elWrong: ['(x − a, y − b)', '(a · x, b · y)', '(y ＋ a, x ＋ b)'],
    enWrong: ['(x − a, y − b)', '(a · x, b · y)', '(y ＋ a, x ＋ b)'],
    elExp: 'Η εικόνα Μ′ του Μ(x, y) κατά (a, b) έχει συντεταγμένες <strong>(x ＋ a, y ＋ b)</strong>.',
    enExp: 'The image M′ of M(x, y) under shift (a, b) has coordinates <strong>(x ＋ a, y ＋ b)</strong>.',
  },
  {
    elQ: 'Όταν στη μεταφορά (x, y) → (x ＋ a, y ＋ b) έχουμε <strong>a ＞ 0</strong>, προς τα πού μετακινείται το σημείο κατά τον άξονα x;',
    enQ: 'When in translation (x, y) → (x ＋ a, y ＋ b) we have <strong>a ＞ 0</strong>, which way does the point move along the x-axis?',
    elAns: 'Προς τα δεξιά',
    enAns: 'To the right',
    elWrong: ['Προς τα αριστερά', 'Προς τα κάτω', 'Δεν μετακινείται'],
    enWrong: ['To the left', 'Downward', 'It does not move'],
    elExp: 'Θετικό <strong>a</strong> σημαίνει αύξηση της τετμημένης x, δηλαδή μετατόπιση <strong>προς τα δεξιά</strong>.',
    enExp: 'Positive <strong>a</strong> increases x-coordinate x, meaning a shift <strong>to the right</strong>.',
  },
  {
    elQ: 'Όταν στη μεταφορά (x, y) → (x ＋ a, y ＋ b) έχουμε <strong>b ＜ 0</strong>, προς τα πού μετακινείται το σημείο κατά τον άξονα y;',
    enQ: 'When in translation (x, y) → (x ＋ a, y ＋ b) we have <strong>b ＜ 0</strong>, which way does the point move along the y-axis?',
    elAns: 'Προς τα κάτω',
    enAns: 'Downward',
    elWrong: ['Προς τα πάνω', 'Προς τα δεξιά', 'Δεν αλλάζει η y'],
    enWrong: ['Upward', 'To the right', 'y does not change'],
    elExp: 'Αρνητικό <strong>b</strong> μειώνει την τεταγμένη y, άρα το σημείο μετακινείται <strong>προς τα κάτω</strong>.',
    enExp: 'Negative <strong>b</strong> decreases y-coordinate y, so the point moves <strong>downward</strong>.',
  },
  {
    elQ: 'Αν ένα σημείο μεταφερθεί κατά (a, b) ＝ (0, 0), πού βρίσκεται η εικόνα του Μ′;',
    enQ: 'If a point is translated by (a, b) ＝ (0, 0), where is its image M′?',
    elAns: 'Συμπίπτει με το αρχικό σημείο Μ',
    enAns: 'It coincides with the original point M',
    elWrong: ['Πάντα στην αρχή Ο(0, 0)', 'Στον άξονα x μόνο', 'Στον άξονα y μόνο'],
    enWrong: ['Always at origin O(0, 0)', 'On the x-axis only', 'On the y-axis only'],
    elExp: 'Με μετατόπιση (0, 0) έχουμε (x ＋ 0, y ＋ 0) ＝ (x, y), άρα το Μ′ συμπίπτει με το Μ.',
    enExp: 'With shift (0, 0) we get (x ＋ 0, y ＋ 0) ＝ (x, y), so M′ coincides with M.',
  },
  {
    elQ: 'Αν μεταφέρουμε ένα τρίγωνο κατά (a, b) στο καρτεσιανό επίπεδο, τι ισχύει για το μεταφερόμενο τρίγωνο;',
    enQ: 'If we translate a triangle by (a, b) on the Cartesian plane, what holds for the translated triangle?',
    elAns: 'Είναι ίσο με το αρχικό τρίγωνο',
    enAns: 'It is congruent to the original triangle',
    elWrong: ['Έχει μικρότερο εμβαδόν', 'Έχει μεγαλύτερη περίμετρο', 'Αλλάζει τις γωνίες του'],
    enWrong: ['It has smaller area', 'It has larger perimeter', 'It changes angle measures'],
    elExp: 'Η παράλληλη μεταφορά είναι ισομετρία, οπότε το μεταφερόμενο σχήμα είναι <strong>ίσο με το αρχικό</strong>.',
    enExp: 'Translation is an isometry, so the translated figure is <strong>congruent to the original</strong>.',
  },
].concat(
  Array.from({ length: 5 }, (_, k) => ({
    elQ: `Στην παράλληλη μεταφορά κατά (a, b) στο καρτεσιανό επίπεδο (${k + 1}η περίπτωση), πώς βρίσκουμε τη νέα τεταγμένη y′ ενός σημείου (x, y);`,
    enQ: `Under translation by (a, b) on the Cartesian plane (case ${k + 1}), how do we find the new y-coordinate y′ of point (x, y)?`,
    elAns: 'y′ ＝ y ＋ b',
    enAns: 'y′ ＝ y ＋ b',
    elWrong: ['y′ ＝ x ＋ a', 'y′ ＝ y − a', 'y′ ＝ x · b'],
    enWrong: ['y′ ＝ x ＋ a', 'y′ ＝ y − a', 'y′ ＝ x · b'],
    elExp: 'Η νέα τεταγμένη προκύπτει προσθέτοντας το b στην αρχική τεταγμένη y: <strong>y′ ＝ y ＋ b</strong>.',
    enExp: 'The new y-coordinate is obtained by adding b to initial y: <strong>y′ ＝ y ＋ b</strong>.',
  }))
).map((item, idx) => (locale) => {
  const isEn = locale === 'en';
  const correct = isEn ? item.enAns : item.elAns;
  const wrong = isEn ? item.enWrong : item.elWrong;
  return {
    type: 'mcq',
    topic: isEn ? 'CARTESIAN RULE CONCEPTS' : 'ΚΑΝΟΝΑΣ ΚΑΡΤΕΣΙΑΝΗΣ ΜΕΤΑΦΟΡΑΣ',
    question: isEn ? item.enQ : item.elQ,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">${isEn ? 'Rule Explanation:' : 'Επεξήγηση Κανόνα:'}</div><div>${isEn ? item.enExp : item.elExp}</div>${buildCartesianSvg({ locale, x0: 1 + (idx % 2), y0: 1, a: 2, b: 1 })}</div>`,
  };
});

// Θέση 2: Εύρεση Νέας Τετμημένης x′ (10 Input)
const CASES_2 = [
  { x: 2, a: 3 },
  { x: 5, a: -2 },
  { x: -3, a: 4 },
  { x: -4, a: -2 },
  { x: 0, a: 5 },
  { x: 6, a: -4 },
  { x: -2, a: 6 },
  { x: 1, a: 4 },
  { x: -5, a: 3 },
  { x: 3, a: -5 },
];

const POOL_2_NEW_X = CASES_2.map(({ x, a }) => (locale) => {
  const isEn = locale === 'en';
  const xPrime = x + a;
  const fmtSign = (n) => {
    const abs = Math.abs(n).toLocaleString(isEn ? 'en-US' : 'el-GR');
    return n < 0 ? `−${abs}` : abs;
  };
  const fmtSignedOp = (n) => {
    const abs = Math.abs(n).toLocaleString(isEn ? 'en-US' : 'el-GR');
    return n < 0 ? `− ${abs}` : `＋ ${abs}`;
  };

  return {
    type: 'input',
    topic: isEn ? 'NEW X-COORDINATE x′' : 'ΝΕΑ ΤΕΤΜΗΜΕΝΗ x′',
    question: isEn
      ? `Point M has x-coordinate <strong>x ＝ ${fmtSign(x)}</strong> and is translated with shift <strong>a ＝ ${fmtSign(a)}</strong> along the x-axis. What is the new x-coordinate <strong>x′</strong>?`
      : `Το σημείο Μ έχει τετμημένη <strong>x ＝ ${fmtSign(x)}</strong> και μεταφέρεται με μετατόπιση <strong>a ＝ ${fmtSign(a)}</strong> στον άξονα x. Ποια είναι η νέα τετμημένη <strong>x′</strong>;`,
    correctAnswer: String(xPrime),
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">x′ ＝ x ＋ a.</div><div class="flex flex-wrap items-center gap-1.5"><span>x′ ＝ ${fmtSign(x)} ${fmtSignedOp(a)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${fmtSign(xPrime)}.</strong></div>${buildCartesianSvg({ locale, x0: x, y0: 1, a, b: 0, footerText: `x′ = ${fmtSign(x)} ${fmtSignedOp(a)} = ${fmtSign(xPrime)}` })}</div>`,
  };
});

// Θέση 3: Εύρεση Νέας Τεταγμένης y′ (10 Input)
const CASES_3 = [
  { y: 1, b: 4 },
  { y: 4, b: -3 },
  { y: -2, b: 5 },
  { y: -3, b: -2 },
  { y: 0, b: -4 },
  { y: 5, b: 2 },
  { y: -4, b: 3 },
  { y: 2, b: -5 },
  { y: 3, b: 3 },
  { y: -1, b: -3 },
];

const POOL_3_NEW_Y = CASES_3.map(({ y, b }) => (locale) => {
  const isEn = locale === 'en';
  const yPrime = y + b;
  const fmtSign = (n) => {
    const abs = Math.abs(n).toLocaleString(isEn ? 'en-US' : 'el-GR');
    return n < 0 ? `−${abs}` : abs;
  };
  const fmtSignedOp = (n) => {
    const abs = Math.abs(n).toLocaleString(isEn ? 'en-US' : 'el-GR');
    return n < 0 ? `− ${abs}` : `＋ ${abs}`;
  };

  return {
    type: 'input',
    topic: isEn ? 'NEW Y-COORDINATE y′' : 'ΝΕΑ ΤΕΤΑΓΜΕΝΗ y′',
    question: isEn
      ? `Point M has y-coordinate <strong>y ＝ ${fmtSign(y)}</strong> and is translated with shift <strong>b ＝ ${fmtSign(b)}</strong> along the y-axis. What is the new y-coordinate <strong>y′</strong>?`
      : `Το σημείο Μ έχει τεταγμένη <strong>y ＝ ${fmtSign(y)}</strong> και μεταφέρεται με μετατόπιση <strong>b ＝ ${fmtSign(b)}</strong> στον άξονα y. Ποια είναι η νέα τεταγμένη <strong>y′</strong>;`,
    correctAnswer: String(yPrime),
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">y′ ＝ y ＋ b.</div><div class="flex flex-wrap items-center gap-1.5"><span>y′ ＝ ${fmtSign(y)} ${fmtSignedOp(b)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${fmtSign(yPrime)}.</strong></div>${buildCartesianSvg({ locale, x0: 1, y0: y, a: 0, b, footerText: `y′ = ${fmtSign(y)} ${fmtSignedOp(b)} = ${fmtSign(yPrime)}` })}</div>`,
  };
});

// Θέση 4: Εύρεση Συντεταγμένων Εικόνας Μ′ (10 MCQ)
const CASES_4 = [
  { x: 1, y: 2, a: 3, b: 1 },
  { x: 4, y: 3, a: -2, b: 1 },
  { x: -2, y: 1, a: 4, b: 2 },
  { x: 3, y: -1, a: -1, b: 3 },
  { x: -3, y: -2, a: 5, b: 4 },
  { x: 2, y: 4, a: 2, b: -2 },
  { x: 0, y: 2, a: 3, b: -1 },
  { x: -1, y: 3, a: 2, b: -2 },
  { x: 5, y: 1, a: -3, b: 2 },
  { x: -2, y: -1, a: 4, b: 3 },
];

const POOL_4_IMAGE_POINT_MCQ = CASES_4.map(({ x, y, a, b }) => (locale) => {
  const isEn = locale === 'en';
  const nx = x + a;
  const ny = y + b;
  const fmtSign = (n) => {
    const abs = Math.abs(n).toLocaleString(isEn ? 'en-US' : 'el-GR');
    return n < 0 ? `−${abs}` : abs;
  };

  const correct = `(${fmtSign(nx)}, ${fmtSign(ny)})`;
  const wrong = [
    `(${fmtSign(x - a)}, ${fmtSign(y - b)})`,
    `(${fmtSign(nx)}, ${fmtSign(y)})`,
    `(${fmtSign(x)}, ${fmtSign(ny)})`,
  ];

  return {
    type: 'mcq',
    topic: isEn ? 'IMAGE POINT COORDINATES' : 'ΣΥΝΤΕΤΑΓΜΕΝΕΣ ΕΙΚΟΝΑΣ',
    question: isEn
      ? `Point M has coordinates <strong>(${fmtSign(x)}, ${fmtSign(y)})</strong> and is translated by <strong>(a, b) ＝ (${fmtSign(a)}, ${fmtSign(b)})</strong>. What are the coordinates of image M′?`
      : `Το σημείο Μ έχει συντεταγμένες <strong>(${fmtSign(x)}, ${fmtSign(y)})</strong> και μεταφέρεται κατά <strong>(a, b) ＝ (${fmtSign(a)}, ${fmtSign(b)})</strong>. Ποιες είναι οι συντεταγμένες της εικόνας Μ′;`,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">M′ ＝ (${fmtSign(x)} ＋ ${fmtSign(a)}, ${fmtSign(y)} ＋ ${fmtSign(b)}).</div><div>Η εικόνα είναι <strong>M′${correct}</strong>.</div>${buildCartesianSvg({ locale, x0: x, y0: y, a, b })}</div>`,
  };
});

// Θέση 5: Εύρεση Οριζόντιας Μετατόπισης a από Αρχή & Εικόνα (10 Input)
const CASES_5 = [
  { x: 1, xPrime: 5 },
  { x: 2, xPrime: 7 },
  { x: -2, xPrime: 3 },
  { x: 4, xPrime: 1 },
  { x: -3, xPrime: 2 },
  { x: 6, xPrime: 2 },
  { x: 0, xPrime: 4 },
  { x: -4, xPrime: -1 },
  { x: 3, xPrime: 8 },
  { x: 5, xPrime: 2 },
];

const POOL_5_FIND_A = CASES_5.map(({ x, xPrime }) => (locale) => {
  const isEn = locale === 'en';
  const aVal = xPrime - x;
  const fmtSign = (n) => {
    const abs = Math.abs(n).toLocaleString(isEn ? 'en-US' : 'el-GR');
    return n < 0 ? `−${abs}` : abs;
  };

  return {
    type: 'input',
    topic: isEn ? 'FIND HORIZONTAL SHIFT a' : 'ΕΥΡΕΣΗ ΜΕΤΑΤΟΠΙΣΗΣ a',
    question: isEn
      ? `Under translation (x, y) → (x ＋ a, y ＋ b), the x-coordinate changes from <strong>x ＝ ${fmtSign(x)}</strong> to <strong>x′ ＝ ${fmtSign(xPrime)}</strong>. Find <strong>a</strong>.`
      : `Στη μεταφορά (x, y) → (x ＋ a, y ＋ b), η τετμημένη αλλάζει από <strong>x ＝ ${fmtSign(x)}</strong> σε <strong>x′ ＝ ${fmtSign(xPrime)}</strong>. Βρες το <strong>a</strong>.`,
    correctAnswer: String(aVal),
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">${fmtSign(x)} ＋ a ＝ ${fmtSign(xPrime)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>a ＝ ${fmtSign(xPrime)} − (${fmtSign(x)})</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${fmtSign(aVal)}.</strong></div>${buildCartesianSvg({ locale, x0: x, y0: 1, a: aVal, b: 0, footerText: `a = ${fmtSign(xPrime)} − (${fmtSign(x)}) = ${fmtSign(aVal)}` })}</div>`,
  };
});

// Θέση 6: Εύρεση Κατακόρυφης Μετατόπισης b από Αρχή & Εικόνα (10 Input)
const CASES_6 = [
  { y: 1, yPrime: 4 },
  { y: 3, yPrime: 7 },
  { y: -1, yPrime: 3 },
  { y: 4, yPrime: 1 },
  { y: -2, yPrime: 2 },
  { y: 5, yPrime: 2 },
  { y: 0, yPrime: 3 },
  { y: -3, yPrime: 1 },
  { y: 2, yPrime: -1 },
  { y: -1, yPrime: -4 },
];

const POOL_6_FIND_B = CASES_6.map(({ y, yPrime }) => (locale) => {
  const isEn = locale === 'en';
  const bVal = yPrime - y;
  const fmtSign = (n) => {
    const abs = Math.abs(n).toLocaleString(isEn ? 'en-US' : 'el-GR');
    return n < 0 ? `−${abs}` : abs;
  };

  return {
    type: 'input',
    topic: isEn ? 'FIND VERTICAL SHIFT b' : 'ΕΥΡΕΣΗ ΜΕΤΑΤΟΠΙΣΗΣ b',
    question: isEn
      ? `Under translation (x, y) → (x ＋ a, y ＋ b), the y-coordinate changes from <strong>y ＝ ${fmtSign(y)}</strong> to <strong>y′ ＝ ${fmtSign(yPrime)}</strong>. Find <strong>b</strong>.`
      : `Στη μεταφορά (x, y) → (x ＋ a, y ＋ b), η τεταγμένη αλλάζει από <strong>y ＝ ${fmtSign(y)}</strong> σε <strong>y′ ＝ ${fmtSign(yPrime)}</strong>. Βρες το <strong>b</strong>.`,
    correctAnswer: String(bVal),
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">${fmtSign(y)} ＋ b ＝ ${fmtSign(yPrime)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>b ＝ ${fmtSign(yPrime)} − (${fmtSign(y)})</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${fmtSign(bVal)}.</strong></div>${buildCartesianSvg({ locale, x0: 1, y0: y, a: 0, b: bVal, footerText: `b = ${fmtSign(yPrime)} − (${fmtSign(y)}) = ${fmtSign(bVal)}` })}</div>`,
  };
});

// Θέση 7: Εύρεση Αρχικής Τετμημένης x από Εικόνα x′ και a (10 Input)
const CASES_7 = [
  { xPrime: 6, a: 2 },
  { xPrime: 5, a: -1 },
  { xPrime: 4, a: 4 },
  { xPrime: 1, a: -3 },
  { xPrime: 7, a: 3 },
  { xPrime: 2, a: -2 },
  { xPrime: 8, a: 4 },
  { xPrime: 0, a: -4 },
  { xPrime: 5, a: 1 },
  { xPrime: 3, a: -2 },
];

const POOL_7_FIND_INITIAL_X = CASES_7.map(({ xPrime, a }) => (locale) => {
  const isEn = locale === 'en';
  const xInit = xPrime - a;
  const fmtSign = (n) => {
    const abs = Math.abs(n).toLocaleString(isEn ? 'en-US' : 'el-GR');
    return n < 0 ? `−${abs}` : abs;
  };

  return {
    type: 'input',
    topic: isEn ? 'INITIAL X-COORDINATE x' : 'ΑΡΧΙΚΗ ΤΕΤΜΗΜΕΝΗ x',
    question: isEn
      ? `After translation by <strong>a ＝ ${fmtSign(a)}</strong> along x, the image has x-coordinate <strong>x′ ＝ ${fmtSign(xPrime)}</strong>. What was the initial x-coordinate <strong>x</strong>?`
      : `Μετά από μεταφορά κατά <strong>a ＝ ${fmtSign(a)}</strong> στον άξονα x, η εικόνα έχει τετμημένη <strong>x′ ＝ ${fmtSign(xPrime)}</strong>. Ποια ήταν η αρχική τετμημένη <strong>x</strong>;`,
    correctAnswer: String(xInit),
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">x ＋ (${fmtSign(a)}) ＝ ${fmtSign(xPrime)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>x ＝ ${fmtSign(xPrime)} − (${fmtSign(a)})</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${fmtSign(xInit)}.</strong></div>${buildCartesianSvg({ locale, x0: xInit, y0: 1, a, b: 0, footerText: `x = ${fmtSign(xPrime)} − (${fmtSign(a)}) = ${fmtSign(xInit)}` })}</div>`,
  };
});

// Θέση 8: Εύρεση Αρχικής Τεταγμένης y από Εικόνα y′ και b (10 Input)
const CASES_8 = [
  { yPrime: 5, b: 2 },
  { yPrime: 3, b: -1 },
  { yPrime: 6, b: 3 },
  { yPrime: 1, b: -2 },
  { yPrime: 4, b: 4 },
  { yPrime: 0, b: -3 },
  { yPrime: 7, b: 2 },
  { yPrime: 2, b: -4 },
  { yPrime: 5, b: 1 },
  { yPrime: -1, b: -2 },
];

const POOL_8_FIND_INITIAL_Y = CASES_8.map(({ yPrime, b }) => (locale) => {
  const isEn = locale === 'en';
  const yInit = yPrime - b;
  const fmtSign = (n) => {
    const abs = Math.abs(n).toLocaleString(isEn ? 'en-US' : 'el-GR');
    return n < 0 ? `−${abs}` : abs;
  };

  return {
    type: 'input',
    topic: isEn ? 'INITIAL Y-COORDINATE y' : 'ΑΡΧΙΚΗ ΤΕΤΑΓΜΕΝΗ y',
    question: isEn
      ? `After translation by <strong>b ＝ ${fmtSign(b)}</strong> along y, the image has y-coordinate <strong>y′ ＝ ${fmtSign(yPrime)}</strong>. What was the initial y-coordinate <strong>y</strong>?`
      : `Μετά από μεταφορά κατά <strong>b ＝ ${fmtSign(b)}</strong> στον άξονα y, η εικόνα έχει τεταγμένη <strong>y′ ＝ ${fmtSign(yPrime)}</strong>. Ποια ήταν η αρχική τεταγμένη <strong>y</strong>;`,
    correctAnswer: String(yInit),
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">y ＋ (${fmtSign(b)}) ＝ ${fmtSign(yPrime)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>y ＝ ${fmtSign(yPrime)} − (${fmtSign(b)})</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${fmtSign(yInit)}.</strong></div>${buildCartesianSvg({ locale, x0: 1, y0: yInit, a: 0, b, footerText: `y = ${fmtSign(yPrime)} − (${fmtSign(b)}) = ${fmtSign(yInit)}` })}</div>`,
  };
});

// Θέση 9: Εύρεση Ζεύγους Μετατόπισης (a, b) (10 MCQ)
const CASES_9 = [
  { x: 1, y: 1, nx: 4, ny: 3 },
  { x: 2, y: 3, nx: 0, ny: 5 },
  { x: -1, y: 2, nx: 3, ny: 0 },
  { x: 3, y: -2, nx: 5, ny: 1 },
  { x: 0, y: 0, nx: 4, ny: -2 },
  { x: -2, y: -1, nx: 2, ny: 2 },
  { x: 4, y: 2, nx: 1, ny: 4 },
  { x: 2, y: -3, nx: -1, ny: 0 },
  { x: -3, y: 4, nx: 1, ny: 1 },
  { x: 5, y: 0, nx: 2, ny: 3 },
];

const POOL_9_SHIFT_PAIR_MCQ = CASES_9.map(({ x, y, nx, ny }) => (locale) => {
  const isEn = locale === 'en';
  const a = nx - x;
  const b = ny - y;
  const fmtSign = (n) => {
    const abs = Math.abs(n).toLocaleString(isEn ? 'en-US' : 'el-GR');
    return n < 0 ? `−${abs}` : abs;
  };

  const correct = `(${fmtSign(a)}, ${fmtSign(b)})`;
  const wrong = [
    `(${fmtSign(-a)}, ${fmtSign(-b)})`,
    `(${fmtSign(b)}, ${fmtSign(a)})`,
    `(${fmtSign(a + 1)}, ${fmtSign(b)})`,
  ];

  return {
    type: 'mcq',
    topic: isEn ? 'SHIFT PAIR (a, b)' : 'ΜΕΤΑΤΟΠΙΣΗ (a, b)',
    question: isEn
      ? `Point A(${fmtSign(x)}, ${fmtSign(y)}) maps to A′(${fmtSign(nx)}, ${fmtSign(ny)}) under translation (x, y) → (x ＋ a, y ＋ b). What is <strong>(a, b)</strong>?`
      : `Το σημείο Α(${fmtSign(x)}, ${fmtSign(y)}) μεταφέρεται στο Α′(${fmtSign(nx)}, ${fmtSign(ny)}) με μεταφορά (x, y) → (x ＋ a, y ＋ b). Ποιο είναι το <strong>(a, b)</strong>;`,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">a ＝ ${fmtSign(nx)} − (${fmtSign(x)}) ＝ ${fmtSign(a)} και b ＝ ${fmtSign(ny)} − (${fmtSign(y)}) ＝ ${fmtSign(b)}.</div><div>Η μετατόπιση είναι <strong>${correct}</strong>.</div>${buildCartesianSvg({ locale, x0: x, y0: y, a, b })}</div>`,
  };
});

// Θέση 10: Πρόβλημα 1 - Δύο Διαδοχικές Μεταφορές στον Άξονα x (10 Input)
const POOL_10_PROB_TWO_X_SHIFTS = Array.from({ length: 10 }, (_, idx) => (locale) => {
  const x0 = -2 + (idx % 4);
  const a1 = 2 + idx;
  const a2 = -1 - (idx % 3);
  const finalX = x0 + a1 + a2;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ • ΔΙΑΔΟΧΙΚΕΣ ΜΕΤΑΦΟΡΕΣ' : 'PROBLEM • SUCCESSIVE SHIFTS',
    question:
      locale === 'el'
        ? `Ένα σημείο Μ έχει αρχική τετμημένη <strong>x ＝ ${numFmt(x0)}</strong>. Μεταφέρεται κατά <strong>a₁ ＝ ${numFmt(a1)}</strong> στον άξονα x και έπειτα κατά <strong>a₂ ＝ ${numFmt(a2)}</strong> στον άξονα x. Ποια είναι η τελική τετμημένη του;`
        : `Point M starts with x-coordinate <strong>x ＝ ${numFmt(x0)}</strong>. It shifts by <strong>a₁ ＝ ${numFmt(a1)}</strong> along x and then by <strong>a₂ ＝ ${numFmt(a2)}</strong> along x. What is its final x-coordinate?`,
    correctAnswer: String(finalX),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Συνολική μετατόπιση στον x: ${numFmt(a1)} ＋ (${numFmt(a2)}) ＝ ${numFmt(a1 + a2)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>Τελικό x: ${numFmt(x0)} ＋ ${numFmt(a1 + a2)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(finalX)}.</strong></div>${buildCartesianSvg({ locale, x0, y0: 1, a: a1 + a2, b: 0, footerText: `Τελικό x = ${numFmt(finalX)}` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Total shift along x: ${numFmt(a1)} ＋ (${numFmt(a2)}) ＝ ${numFmt(a1 + a2)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>Final x: ${numFmt(x0)} ＋ ${numFmt(a1 + a2)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(finalX)}.</strong></div>${buildCartesianSvg({ locale, x0, y0: 1, a: a1 + a2, b: 0, footerText: `Final x = ${numFmt(finalX)}` })}</div>`,
  };
});

// Θέση 11: Πρόβλημα 2 - Κάθετη Απόσταση σε Μεταφορά στο Πλέγμα (10 Input)
const POOL_11_PROB_VERTICAL_SHIFT = Array.from({ length: 10 }, (_, idx) => (locale) => {
  const yStart = -2 + (idx % 4);
  const bShift = 2 + (idx % 5);
  const yEnd = yStart + bShift;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ • ΚΑΤΑΚΟΡΥΦΗ ΜΕΤΑΤΟΠΙΣΗ' : 'PROBLEM • VERTICAL SHIFT',
    question:
      locale === 'el'
        ? `Στο καρτεσιανό σύστημα, μια κορυφή τριγώνου βρίσκεται στο <strong>y ＝ ${numFmt(yStart)}</strong> και μεταφέρεται κατακόρυφα κατά <strong>b ＝ ${numFmt(bShift)}</strong> μονάδες προς τα πάνω. Ποια είναι η νέα τεταγμένη της <strong>y′</strong>;`
        : `On the Cartesian system, a triangle vertex is at <strong>y ＝ ${numFmt(yStart)}</strong> and shifts vertically by <strong>b ＝ ${numFmt(bShift)}</strong> units upward. What is its new y-coordinate <strong>y′</strong>?`,
    correctAnswer: String(yEnd),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">y′ ＝ y ＋ b.</div><div class="flex flex-wrap items-center gap-1.5"><span>y′ ＝ ${numFmt(yStart)} ＋ ${numFmt(bShift)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(yEnd)}.</strong></div>${buildCartesianSvg({ locale, x0: 1, y0: yStart, a: 0, b: bShift, footerText: `y′ = ${numFmt(yStart)} + ${numFmt(bShift)} = ${numFmt(yEnd)}` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">y′ ＝ y ＋ b.</div><div class="flex flex-wrap items-center gap-1.5"><span>y′ ＝ ${numFmt(yStart)} ＋ ${numFmt(bShift)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(yEnd)}.</strong></div>${buildCartesianSvg({ locale, x0: 1, y0: yStart, a: 0, b: bShift, footerText: `y′ = ${numFmt(yStart)} + ${numFmt(bShift)} = ${numFmt(yEnd)}` })}</div>`,
  };
});

// Θέση 12: Πρόβλημα 3 - Εμβαδόν Ορθογωνίου Μετά από Μεταφορά (10 Input)
const POOL_12_PROB_RECT_AREA_AFTER_SHIFT = [
  { w: 3, h: 4, a: 2, b: 3 },
  { w: 4, h: 5, a: -1, b: 2 },
  { w: 5, h: 6, a: 3, b: -2 },
  { w: 2, h: 7, a: 1, b: 4 },
  { w: 6, h: 3, a: -3, b: 1 },
  { w: 5, h: 4, a: 2, b: 2 },
  { w: 7, h: 2, a: -2, b: -1 },
  { w: 4, h: 6, a: 3, b: 1 },
  { w: 8, h: 3, a: -1, b: 3 },
  { w: 6, h: 5, a: 2, b: -3 },
].map(({ w, h, a, b }) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const area = w * h;

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ • ΕΜΒΑΔΟΝ ΜΕΤΑ ΤΗ ΜΕΤΑΦΟΡΑ' : 'PROBLEM • AREA AFTER SHIFT',
    question:
      locale === 'el'
        ? `Ένα ορθογώνιο στο καρτεσιανό επίπεδο έχει πλευρές <strong>${numFmt(w)}</strong> και <strong>${numFmt(h)}</strong> μονάδες και μεταφέρεται κατά <strong>(a, b) ＝ (${numFmt(a)}, ${numFmt(b)})</strong>. Πόσο είναι το <strong>εμβαδόν</strong> του μεταφερόμενου ορθογωνίου;`
        : `A rectangle on the Cartesian plane has sides of <strong>${numFmt(w)}</strong> and <strong>${numFmt(h)}</strong> units and translates by <strong>(a, b) ＝ (${numFmt(a)}, ${numFmt(b)})</strong>. What is the <strong>area</strong> of the translated rectangle?`,
    correctAnswer: String(area),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Η παράλληλη μεταφορά διατηρεί το εμβαδόν.</div><div class="flex flex-wrap items-center gap-1.5"><span>Εμβαδόν ＝ ${numFmt(w)} · ${numFmt(h)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(area)}.</strong></div>${buildCartesianSvg({ locale, x0: 1, y0: 1, a, b, footerText: `Εμβαδόν = ${numFmt(w)} × ${numFmt(h)} = ${numFmt(area)}` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Translation preserves area.</div><div class="flex flex-wrap items-center gap-1.5"><span>Area ＝ ${numFmt(w)} · ${numFmt(h)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(area)}.</strong></div>${buildCartesianSvg({ locale, x0: 1, y0: 1, a, b, footerText: `Area = ${numFmt(w)} × ${numFmt(h)} = ${numFmt(area)}` })}</div>`,
  };
});

// Συγκέντρωση των 12 δεξαμενών (10 παραλλαγές η καθεμία)
const POOLS = [
  POOL_1_CARTESIAN_CONCEPTS_MCQ,
  POOL_2_NEW_X,
  POOL_3_NEW_Y,
  POOL_4_IMAGE_POINT_MCQ,
  POOL_5_FIND_A,
  POOL_6_FIND_B,
  POOL_7_FIND_INITIAL_X,
  POOL_8_FIND_INITIAL_Y,
  POOL_9_SHIFT_PAIR_MCQ,
  POOL_10_PROB_TWO_X_SHIFTS,
  POOL_11_PROB_VERTICAL_SHIFT,
  POOL_12_PROB_RECT_AREA_AFTER_SHIFT,
];

export default function MetaforaKartesianesAsk() {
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
    clean = clean.replace(/[^0-9,\-−]/g, '');

    const minusCount = (clean.match(/[\-−]/g) || []).length;
    if (minusCount > 1) {
      clean = clean.replace(/[\-−]/g, '');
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
        const numUser = parseFloat(
          rawUser.replace(/\s+/g, '').replace(/−/g, '-').replace(/,/g, '.')
        );
        const numCorrect = parseFloat(
          rawCorrect.replace(/\s+/g, '').replace(/−/g, '-').replace(/,/g, '.')
        );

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
  const pageUrl = `${baseUrl}/b-gymnasiou/26-metafora-kartesianes-ask`;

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
          href="/b-gymnasiou/26-metafora-kartesianes"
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
                  const numUser = parseFloat(
                    rawUser.replace(/\s+/g, '').replace(/−/g, '-').replace(/,/g, '.')
                  );
                  const numCorrect = parseFloat(
                    rawCorrect.replace(/\s+/g, '').replace(/−/g, '-').replace(/,/g, '.')
                  );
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