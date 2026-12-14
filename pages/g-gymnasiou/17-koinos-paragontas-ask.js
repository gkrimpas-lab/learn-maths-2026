import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Layout from '../../components/Layout';

function toCleanUppercase(str) {
  if (!str) return '';
  const parts = str.split(/(Γ')/g);
  return parts
    .map((part) => {
      if (part === "Γ'") return "Γ'";
      return part.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
    })
    .join('');
}

const Frac = ({ num, den, small = false, className = '' }) => {
  const isStringOrNumber = (val) => typeof val === 'string' || typeof val === 'number';

  const isNumNeg = isStringOrNumber(num) && String(num).trim().startsWith('-');
  const isDenNeg = isStringOrNumber(den) && String(den).trim().startsWith('-');
  const isNegative = (isNumNeg && !isDenNeg) || (!isNumNeg && isDenNeg);

  const renderContent = (val) => {
    if (isStringOrNumber(val)) {
      return String(val).trim().replace(/^-/, '');
    }
    return val;
  };

  return (
    <span
      className={`inline-flex items-center align-middle mx-0.5 sm:mx-1 font-mono shrink-0 max-w-full ${className}`}
    >
      {isNegative && <span className="mr-0.5 text-sm sm:text-base font-bold select-none">－</span>}
      <span
        className={`inline-flex flex-col items-stretch justify-center text-center leading-none ${
          small ? 'text-[0.8em]' : 'text-[0.86em]'
        }`}
      >
        <span className="px-1 pb-[2px] whitespace-nowrap">{renderContent(num)}</span>
        <span className="w-full border-t border-current block" />
        <span className="px-1 pt-[2px] whitespace-nowrap">{renderContent(den)}</span>
      </span>
    </span>
  );
};

const ComplexFrac = ({ num, den, className = '' }) => {
  return (
    <span
      className={`inline-flex flex-col items-stretch justify-center align-middle mx-1 font-mono text-center leading-none shrink-0 max-w-full ${className}`}
    >
      <span className="px-1.5 pb-1 whitespace-nowrap">{num}</span>
      <span className="w-full border-t-[2.4px] border-current block" />
      <span className="px-1.5 pt-1 whitespace-nowrap">{den}</span>
    </span>
  );
};

function Pow({ base, exp, className = '' }) {
  return (
    <span className={`inline-flex items-baseline whitespace-nowrap ${className}`}>
      <span>{base}</span>
      <sup className="text-[0.72em] leading-none ml-0.5">{exp}</sup>
    </span>
  );
}

const Radical = ({ children, className = '' }) => {
  return (
    <span className={`inline-flex items-stretch align-middle mx-0.5 font-mono font-semibold shrink-0 select-none ${className}`}>
      <svg
        viewBox="0 0 14 24"
        className="w-[0.6em] self-stretch shrink-0 text-current overflow-visible"
        preserveAspectRatio="none"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        aria-hidden="true"
      >
        <path d="M 1 13.5 L 4 13.5 L 7.5 22.8 L 13.6 0.8" />
      </svg>
      <span className="border-t-[1.9px] border-current pl-0.5 pr-1 pt-0.5 pb-[1px] leading-none inline-flex items-center text-[0.95em]">
        {children}
      </span>
    </span>
  );
};

function randomInt(maxExclusive) {
  if (maxExclusive <= 0) return 0;
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return arr[0] % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

function generateNextSeeds(prevSeeds, count = 10) {
  return Array.from({ length: count }, (_, idx) => {
    const prev = prevSeeds?.[idx] ?? 0;
    let next = randomInt(100000);
    if (next % 10 === prev % 10) {
      next = (next + 1 + randomInt(9)) % 100000;
    }
    return next;
  });
}

function deterministicOrder(items, seed) {
  const arr = [...items];
  if (arr.length <= 1) return arr;
  const shift = ((seed % arr.length) + arr.length) % arr.length;
  return arr.slice(shift).concat(arr.slice(0, shift));
}

function buildFourUniqueOptions(correct, candidates, seed) {
  const unique = [];
  const seen = new Set([String(correct).trim()]);
  const orderedCandidates = deterministicOrder(candidates, seed);

  for (const cand of orderedCandidates) {
    const str = cand !== undefined && cand !== null ? String(cand).trim() : '';
    if (str && !seen.has(str) && unique.length < 3) {
      seen.add(str);
      unique.push(str);
    }
  }

  return deterministicOrder([String(correct).trim(), ...unique], seed + 1);
}

function extractPlainText(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) {
    return node.map(extractPlainText).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  }
  if (React.isValidElement(node)) {
    const type = node.type;
    const props = node.props || {};
    if (type === Frac || type === ComplexFrac) {
      return `(${extractPlainText(props.num)} / ${extractPlainText(props.den)})`;
    }
    if (type === Pow) {
      return `${extractPlainText(props.base)}^${extractPlainText(props.exp)}`;
    }
    if (type === Radical) {
      return `sqrt(${extractPlainText(props.children)})`;
    }
    return extractPlainText(props.children);
  }
  return '';
}

function formatSigned(val) {
  if (val < 0) return `－${Math.abs(val)}`;
  return `${val}`;
}

function formatMidSigned(val, suffix = '') {
  if (val < 0) return `－ ${Math.abs(val)}${suffix}`;
  return `＋ ${val}${suffix}`;
}

function computeGcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Παραγοντοποίηση με Κοινό Παράγοντα | Γ' Γυμνασίου",
    pageDesc: "Διαδραστικές ασκήσεις και προβλήματα στην παραγοντοποίηση πολυωνύμων με κοινό παράγοντα για τη Γ' Γυμνασίου με δεξαμενές εκδοχών και αναλυτικές πράξεις.",
    backNav: "Θεωρία Κεφ. 15",
    navTheoryBtn: "ΘΕΩΡΙΑ",
    headerBadge: "ΑΣΚΗΣΕΙΣ • ΚΕΦΑΛΑΙΟ 15 • Γ' ΓΥΜΝΑΣΙΟΥ",
    headerTitle: "Παραγοντοποίηση: Κοινός Παράγοντας",
    headerDesc: "10 δυναμικές ερωτήσεις και προβλήματα από δεξαμενές πολλαπλών εκδοχών. Απαντήστε και πατήστε «Έλεγχος».",
    btnNewSet: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    resultTitle: "Αποτέλεσμα:",
    feedbackHigh: "Εξαιρετική επίδοση! Κατανοείτε σε βάθος την παραγοντοποίηση πολυωνύμων με κοινό παράγοντα.",
    feedbackMid: "Πολύ καλή προσπάθεια! Μελετήστε τα αναλυτικά βήματα πράξεων παρακάτω στα σημεία που δυσκολευτήκατε.",
    feedbackLow: "Χρειάζεται λίγη ακόμη εξάσκηση. Δείτε τη θεωρία για τον κοινό παράγοντα και ξαναδοκιμάστε!",
    btnRetry: "ΔΟΚΙΜΑΣΤΕ ΝΕΟ ΣΕΤ",
    badgeCorrect: "✓ Σωστό",
    badgeIncorrect: "✗ Λάθος",
    placeholderInput: "Απάντηση...",
    tableColStep: "Στοιχείο / Βήμα",
    tableColDetails: "Αναλυτικές Πράξεις",
    correctAnswerLabel: "Σωστή Απάντηση:",
    footerAnswered: "ΑΠΑΝΤΗΘΗΚΑΝ",
    footerScore: "ΣΚΟΡ",
    btnCheck: "ΕΛΕΓΧΟΣ",
    trueLabel: "Σωστό",
    falseLabel: "Λάθος",
    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Παραγοντοποίηση: Κοινός Παράγοντας",
    breadcrumbExercises: "Ασκήσεις Κοινού Παράγοντα"
  },
  en: {
    pageTitle: "Exercises: Common Factor Factorization | Grade 9",
    pageDesc: "Interactive exercises and problems on polynomial factorization using a common factor for Grade 9 with multi-variant pools and step-by-step operations.",
    backNav: "Theory Ch. 15",
    navTheoryBtn: "THEORY",
    headerBadge: "EXERCISES • CHAPTER 15 • GRADE 9",
    headerTitle: "Factorization: Common Factor",
    headerDesc: "10 dynamic questions and problems drawn from multi-variant pools. Answer and click 'Check'.",
    btnNewSet: "NEW EXERCISES",
    resultTitle: "Result:",
    feedbackHigh: "Excellent work! You thoroughly understand polynomial factorization using a common factor.",
    feedbackMid: "Good effort! Review the detailed step-by-step operations below for any items you missed.",
    feedbackLow: "Needs a bit more practice. Check the common factor theory and try a new set!",
    btnRetry: "TRY NEW SET",
    badgeCorrect: "✓ Correct",
    badgeIncorrect: "✗ Incorrect",
    placeholderInput: "Answer...",
    tableColStep: "Element / Step",
    tableColDetails: "Step-by-Step Operations",
    correctAnswerLabel: "Correct Answer:",
    footerAnswered: "ANSWERED",
    footerScore: "SCORE",
    btnCheck: "CHECK",
    trueLabel: "True",
    falseLabel: "False",
    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Factorization: Common Factor",
    breadcrumbExercises: "Common Factor Exercises"
  }
};

// 10 εκδοχές για Q1
const Q1_VARIANTS = [
  { isTrue: true, mode: 'factorDef' },
  { isTrue: false, mode: 'zeroInsteadOfOne' },
  { isTrue: true, mode: 'lowestExponent' },
  { isTrue: false, mode: 'incompleteFactoring' },
  { isTrue: true, mode: 'parenthesisCommon' },
  { isTrue: false, mode: 'negCommonSignMistake' },
  { isTrue: true, mode: 'oppositeParens' },
  { isTrue: false, mode: 'highestExponentMistake' },
  { isTrue: true, mode: 'checkByDistributive' },
  { isTrue: true, mode: 'keepOneWhenWholeTerm' }
];

function renderQ1Statement(v, isEn, mult) {
  const c1 = 2 + (mult % 7);
  const c2 = 3 + ((mult * 2) % 7);
  if (v.mode === 'factorDef') {
    return isEn
      ? 'Factoring a polynomial means rewriting it as a product of polynomials of lower degree.'
      : 'Παραγοντοποίηση ενός πολυωνύμου σημαίνει να το γράψουμε ως γινόμενο παραγόντων μικρότερου βαθμού.';
  }
  if (v.mode === 'zeroInsteadOfOne') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Factoring' : 'Η παραγοντοποίηση της παράστασης'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${c1} ·`}</span>
          <Pow base="x" exp="2" />
          <span>{`＋ ${c1} · x`}</span>
        </span>
        <span>{isEn ? 'gives' : 'δίνει'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${c1} · x · (x ＋ 0)`}</span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'lowestExponent') {
    return isEn
      ? 'When extracting a common variable factor, we choose the lowest exponent with which the variable appears.'
      : 'Όταν βγάζουμε κοινό παράγοντα μια μεταβλητή, παίρνουμε τον μικρότερο εκθέτη με τον οποίο εμφανίζεται στους όρους.';
  }
  if (v.mode === 'incompleteFactoring') {
    const a = c1 * 2;
    const b = c1 * 3;
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The greatest common factor of' : 'Ο μέγιστος κοινός παράγοντας των όρων του'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${a} ·`}</span>
          <Pow base="x" exp="2" />
          <span>{`＋ ${b} · x`}</span>
        </span>
        <span>{isEn ? 'is x.' : 'είναι το x.'}</span>
      </span>
    );
  }
  if (v.mode === 'parenthesisCommon') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The expression' : 'Η παράσταση'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`a · (x ＋ ${c1}) ＋ b · (x ＋ ${c1})`}</span>
        <span>{isEn ? 'factors into' : 'παραγοντοποιείται σε'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`(x ＋ ${c1}) · (a ＋ b)`}</span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'negCommonSignMistake') {
    const prod = c1 * c2;
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? `Factoring out －${c1} from` : `Βγάζοντας κοινό παράγοντα το －${c1} στην παράσταση`}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`－${c1} · x － ${prod}`}</span>
        <span>{isEn ? 'gives' : 'προκύπτει'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`－${c1} · (x － ${c2})`}</span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'oppositeParens') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'For all real numbers a and b:' : 'Για οποιουσδήποτε αριθμούς a και b ισχύει:'}</span>
        <span className="whitespace-nowrap font-mono font-bold">(b － a) ＝ －(a － b)</span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'highestExponentMistake') {
    const eHigh = 3 + (mult % 4);
    const eLow = 1 + (mult % 2);
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The greatest common factor of' : 'Ο μέγιστος κοινός παράγοντας των'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <Pow base="x" exp={eHigh} />
          <span>{isEn ? 'and' : 'και'}</span>
          <Pow base="x" exp={eLow} />
        </span>
        <span>{isEn ? 'is' : 'είναι το'}</span>
        <Pow base="x" exp={eHigh} className="font-mono font-bold" />
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'checkByDistributive') {
    return isEn
      ? 'We can always verify a factorization by applying the distributive property to recover the original polynomial.'
      : 'Μπορούμε πάντοτε να ελέγξουμε αν παραγοντοποιήσαμε σωστά εφαρμόζοντας την επιμεριστική ιδιότητα.';
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span>{isEn ? 'Factoring' : 'Η παραγοντοποίηση της παράστασης'}</span>
      <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
        <span>{`${c2} ·`}</span>
        <Pow base="x" exp="2" />
        <span>{`＋ ${c2} · x`}</span>
      </span>
      <span>{isEn ? 'gives' : 'δίνει'}</span>
      <span className="whitespace-nowrap font-mono font-bold">{`${c2} · x · (x ＋ 1)`}</span>
      <span>.</span>
    </span>
  );
}

// 10 εκδοχές για Q2 (Μ.Κ.Δ. συντελεστών + δυναμικός κλιμακωτός πολλαπλασιαστής)
const Q2_VARIANTS = [
  { p: 2, q: 3 },
  { p: 3, q: 5 },
  { p: 2, q: 5 },
  { p: 3, q: 4 },
  { p: 4, q: 5 },
  { p: 3, q: 7 },
  { p: 5, q: 6 },
  { p: 2, q: 7 },
  { p: 4, q: 7 },
  { p: 5, q: 8 }
];

// 10 εκδοχές για Q3 (Εξαγωγή κοινού παράγοντα k·x)
const Q3_VARIANTS = [
  { p: 2, q: 5 },
  { p: 3, q: -2 },
  { p: 2, q: 3 },
  { p: 2, q: -5 },
  { p: 3, q: 1 },
  { p: 5, q: -3 },
  { p: 4, q: 3 },
  { p: 5, q: -1 },
  { p: 3, q: 4 },
  { p: 4, q: -3 }
];

// 10 εκδοχές για Q4 (Εξαγωγή κοινού παράγοντα k·x² ή k·x³)
const Q4_VARIANTS = [
  { minExp: 2, p: 3, q: -4 },
  { minExp: 2, p: 2, q: 5 },
  { minExp: 3, p: 3, q: -1 },
  { minExp: 2, p: 2, q: 3 },
  { minExp: 3, p: 2, q: -3 },
  { minExp: 2, p: 4, q: 1 },
  { minExp: 2, p: 4, q: -5 },
  { minExp: 3, p: 5, q: 2 },
  { minExp: 2, p: 3, q: -1 },
  { minExp: 3, p: 3, q: -2 }
];

// 10 εκδοχές για Q5 (Όρος εντός παρένθεσης k)
const Q5_VARIANTS = [
  { p: 3, q: 1 },
  { p: 2, q: -1 },
  { p: 4, q: 1 },
  { p: 5, q: -1 },
  { p: 2, q: 3 },
  { p: 3, q: -2 },
  { p: 5, q: 1 },
  { p: 4, q: -3 },
  { p: 6, q: 1 },
  { p: 3, q: -4 }
];

// 10 εκδοχές για Q6 (Κοινός παράγοντας παρένθεση)
const Q6_VARIANTS = [
  { a: 2, b: 5 },
  { a: 3, b: 7 },
  { a: 4, b: -3 },
  { a: 5, b: 4 },
  { a: 6, b: -7 },
  { a: 8, b: 3 },
  { a: 3, b: 8 },
  { a: 9, b: -4 },
  { a: 5, b: -2 },
  { a: 2, b: 9 }
];

// 10 εκδοχές για Q7 (Αντίθετες παρενθέσεις)
const Q7_VARIANTS = [
  { a: 5, b: 3 },
  { a: 7, b: 2 },
  { a: 6, b: 4 },
  { a: 8, b: 3 },
  { a: 9, b: 5 },
  { a: 4, b: 3 },
  { a: 6, b: 2 },
  { a: 10, b: 7 },
  { a: 5, b: 4 },
  { a: 9, b: 6 }
];

// 10 εκδοχές για Q8 (Παραγοντοποίηση τριωνύμου)
const Q8_VARIANTS = [
  { p: 3, q: -2, r: 4 },
  { p: 2, q: 4, r: -1 },
  { p: 2, q: -3, r: 5 },
  { p: 3, q: 1, r: -2 },
  { p: 2, q: -1, r: 3 },
  { p: 4, q: -2, r: 1 },
  { p: 3, q: 2, r: -1 },
  { p: 2, q: -3, r: 4 },
  { p: 5, q: -4, r: 1 },
  { p: 2, q: 3, r: -1 }
];

// 10 εκδοχές για Q9 (Πρόβλημα μήκους ορθογωνίου)
const Q9_VARIANTS = [
  { p: 2, q: 5 },
  { p: 3, q: 2 },
  { p: 2, q: 7 },
  { p: 5, q: 3 },
  { p: 2, q: 3 },
  { p: 5, q: 1 },
  { p: 4, q: 7 },
  { p: 3, q: 4 },
  { p: 2, q: 9 },
  { p: 3, q: 5 }
];

// 10 εκδοχές για Q10 (Γρήγορος υπολογισμός a·b + a·c = a·100)
const Q10_VARIANTS = [
  { b: 64, c: 36 },
  { b: 73, c: 27 },
  { b: 82, c: 18 },
  { b: 55, c: 45 },
  { b: 91, c: 9 },
  { b: 68, c: 32 },
  { b: 41, c: 59 },
  { b: 77, c: 23 },
  { b: 84, c: 16 },
  { b: 62, c: 38 }
];

function buildQuestionsFromSeeds(seeds, isEn, t) {
  const qList = [];

  // Q1 (10 εκδοχές × πολλαπλασιαστής αριθμών)
  const s0 = seeds[0] ?? 0;
  const v1 = Q1_VARIANTS[s0 % Q1_VARIANTS.length];
  const mult1 = Math.floor(s0 / 10);
  qList.push({
    id: 1,
    title: isEn ? 'Common Factor Concepts' : 'Έννοια Παραγοντοποίησης & Κοινού Παράγοντα',
    prompt: renderQ1Statement(v1, isEn, mult1),
    type: 'tf',
    correct: v1.isTrue ? t.trueLabel : t.falseLabel,
    options: [t.trueLabel, t.falseLabel],
    explanation: isEn
      ? 'To factor a polynomial, extract the greatest common factor (GCD of coefficients and lowest power of each common variable) and verify with the distributive property.'
      : 'Για να παραγοντοποιήσουμε ένα πολυώνυμο, εξάγουμε τον μέγιστο κοινό παράγοντα (Μ.Κ.Δ. συντελεστών και μικρότερο εκθέτη κάθε κοινής μεταβλητής) και ελέγχουμε με την επιμεριστική.'
  });

  // Q2 (10 εκδοχές × 12 κλιμακώσεις Μ.Κ.Δ. = 120 μοναδικές ασκήσεις)
  const s1 = seeds[1] ?? 1;
  const v2 = Q2_VARIANTS[s1 % Q2_VARIANTS.length];
  const scale2 = 3 + (Math.floor(s1 / 10) % 12); // 3..14
  const a2 = scale2 * v2.p;
  const b2 = scale2 * v2.q;
  const ansGcd2 = computeGcd(a2, b2);
  qList.push({
    id: 2,
    title: isEn ? 'Numerical Coefficient of Common Factor' : 'Αριθμητικός Συντελεστής Κοινού Παράγοντα',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Find the numerical coefficient (GCD) of the greatest common factor of' : 'Βρείτε τον αριθμητικό συντελεστή (Μ.Κ.Δ.) του μέγιστου κοινού παράγοντα του πολυωνύμου'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${a2} ·`}</span>
          <Pow base="x" exp="2" />
          <span>{`＋ ${b2} · x`}</span>
        </span>
        <span>.</span>
      </span>
    ),
    type: 'input',
    correct: ansGcd2,
    tableData: [
      {
        label: isEn ? 'GCD of coefficients' : 'Μ.Κ.Δ. συντελεστών',
        details: <span className="whitespace-nowrap">{`Μ.Κ.Δ.(${a2}, ${b2}) ＝ ${ansGcd2}`}</span>
      },
      {
        label: isEn ? 'Greatest common factor' : 'Μέγιστος κοινός παράγοντας',
        details: <span className="whitespace-nowrap">{`${ansGcd2} · x`}</span>
      }
    ],
    explanation: isEn
      ? `The GCD of ${a2} and ${b2} is ${ansGcd2}, so the greatest common factor is ${ansGcd2} · x.`
      : `Ο Μ.Κ.Δ. των ${a2} και ${b2} είναι ${ansGcd2}, επομένως ο μέγιστος κοινός παράγοντας είναι ${ansGcd2} · x.`
  });

  // Q3 (10 εκδοχές × 10 κοινοί παράγοντες g = 100 μοναδικές ασκήσεις)
  const s2 = seeds[2] ?? 2;
  const v3 = Q3_VARIANTS[s2 % Q3_VARIANTS.length];
  const g3 = 2 + (Math.floor(s2 / 10) % 10); // 2..11
  const termA3 = g3 * v3.p;
  const termB3 = g3 * v3.q;
  const q3Correct = `${g3}|${v3.p}|${v3.q}`;
  const q3Distractors = [
    `${g3}|${v3.p}|${-v3.q}`,
    `${g3}|${v3.p}|${termB3}`,
    `1|${termA3}|${termB3}`,
    `${g3}|${v3.p + 1}|${v3.q}`
  ];
  qList.push({
    id: 3,
    title: isEn ? 'Factoring a · x² ＋ b · x' : 'Παραγοντοποίηση του a · x² ＋ b · x',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Factor completely:' : 'Παραγοντοποιήστε πλήρως:'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${termA3} ·`}</span>
          <Pow base="x" exp="2" />
          <span>{formatMidSigned(termB3, ' · x')}</span>
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q3Correct,
    options: buildFourUniqueOptions(q3Correct, q3Distractors, s2),
    renderOption: (opt) => {
      const [gg, pp, qq] = opt.split('|').map(Number);
      const cf = gg === 1 ? 'x' : `${gg} · x`;
      const firstIn = pp === 1 ? 'x' : `${pp} · x`;
      return (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span className="whitespace-nowrap">{`${cf} ·`}</span>
          <span className="whitespace-nowrap">{`(${firstIn}`}</span>
          <span className="whitespace-nowrap">{`${formatMidSigned(qq)})`}</span>
        </span>
      );
    },
    tableData: [
      {
        label: isEn ? 'Common factor' : 'Κοινός παράγοντας',
        details: <span className="whitespace-nowrap">{`${g3} · x`}</span>
      },
      {
        label: isEn ? 'Factored form' : 'Παραγοντοποιημένη μορφή',
        details: <span className="whitespace-nowrap">{`${g3} · x · (${v3.p} · x ${formatMidSigned(v3.q)})`}</span>
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Extracting' : 'Βγάζοντας κοινό παράγοντα το'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${g3} · x`}</span>
        <span>{isEn ? 'gives' : 'προκύπτει'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${g3} · x · (${v3.p} · x ${formatMidSigned(v3.q)})`}</span>
        <span>.</span>
      </span>
    )
  });

  // Q4 (10 εκδοχές × 9 κοινοί παράγοντες g = 90 μοναδικές ασκήσεις)
  const s3 = seeds[3] ?? 3;
  const v4 = Q4_VARIANTS[s3 % Q4_VARIANTS.length];
  const g4 = 2 + (Math.floor(s3 / 10) % 9); // 2..10
  const termA4 = g4 * v4.p;
  const termB4 = g4 * v4.q;
  const highExp4 = v4.minExp + 1;
  const q4Correct = `${g4}|${v4.minExp}|${v4.p}|${v4.q}`;
  const q4Distractors = [
    `${g4}|1|${v4.p}|${v4.q}`,
    `${g4}|${highExp4}|${v4.p}|${v4.q}`,
    `${g4}|${v4.minExp}|${v4.p}|${-v4.q}`,
    `1|${v4.minExp}|${termA4}|${termB4}`
  ];
  qList.push({
    id: 4,
    title: isEn ? 'Factoring Higher Powers of x' : 'Κοινός Παράγοντας με Δύναμη του x',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Factor completely:' : 'Παραγοντοποιήστε πλήρως:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${termA4} ·`}</span>
            <Pow base="x" exp={highExp4} />
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${formatMidSigned(termB4)} ·`}</span>
            <Pow base="x" exp={v4.minExp} />
          </span>
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q4Correct,
    options: buildFourUniqueOptions(q4Correct, q4Distractors, s3),
    renderOption: (opt) => {
      const [gg, exp, pp, qq] = opt.split('|').map(Number);
      const xPow = exp === 1 ? 'x' : <Pow base="x" exp={exp} />;
      const diffExp = highExp4 - exp;
      const innerFirst = diffExp === 0 ? `${pp}` : diffExp === 1 ? `${pp} · x` : (
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <span>{`${pp} ·`}</span>
          <Pow base="x" exp={diffExp} />
        </span>
      );
      return (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            {gg !== 1 && <span>{`${gg} ·`}</span>}
            {xPow}
            <span>·</span>
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>(</span>
            {innerFirst}
            <span>{`${formatMidSigned(qq)})`}</span>
          </span>
        </span>
      );
    },
    tableData: [
      {
        label: isEn ? 'Greatest common factor' : 'Μέγιστος κοινός παράγοντας',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${g4} ·`}</span>
            <Pow base="x" exp={v4.minExp} />
          </span>
        )
      },
      {
        label: isEn ? 'Factored form' : 'Παραγοντοποίηση',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${g4} ·`}</span>
            <Pow base="x" exp={v4.minExp} />
            <span>{`· (${v4.p} · x ${formatMidSigned(v4.q)})`}</span>
          </span>
        )
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The lowest power of x is' : 'Ο μικρότερος εκθέτης του x είναι το'}</span>
        <Pow base="x" exp={v4.minExp} className="font-mono font-bold" />
        <span>{isEn ? ', giving' : ', άρα προκύπτει'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${g4} ·`}</span>
          <Pow base="x" exp={v4.minExp} />
          <span>{`· (${v4.p} · x ${formatMidSigned(v4.q)})`}</span>
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q5 (10 εκδοχές × 11 συντελεστές g = 110 μοναδικές ασκήσεις)
  const s4 = seeds[4] ?? 4;
  const v5 = Q5_VARIANTS[s4 % Q5_VARIANTS.length];
  const g5 = 2 + (Math.floor(s4 / 10) % 11); // 2..12
  const termA5 = g5 * v5.p;
  const termB5 = g5 * v5.q;
  qList.push({
    id: 5,
    title: isEn ? 'Remaining Constant Term Inside Parentheses' : 'Όρος Εντός Παρενθέσεως',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'When we factor' : 'Όταν παραγοντοποιούμε το πολυώνυμο'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${termA5} ·`}</span>
          <Pow base="x" exp="2" />
          <span>{formatMidSigned(termB5, ' · x')}</span>
        </span>
        <span>{isEn ? 'in the form' : 'στη μορφή'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${g5} · x · (${v5.p} · x ＋ k)`}</span>
        <span>{isEn ? ', what is the value of k?' : ', ποια είναι η τιμή του k;'}</span>
      </span>
    ),
    type: 'input',
    correct: v5.q,
    tableData: [
      {
        label: isEn ? 'Divide second term' : 'Διαίρεση 2ου όρου',
        details: <span className="whitespace-nowrap">{`(${formatSigned(termB5)} · x) : (${g5} · x) ＝ ${formatSigned(v5.q)}`}</span>
      }
    ],
    explanation: isEn
      ? `Dividing ${formatSigned(termB5)} · x by ${g5} · x leaves k ＝ ${formatSigned(v5.q)}.`
      : `Διαιρώντας τον όρο ${formatSigned(termB5)} · x με το ${g5} · x μένει k ＝ ${formatSigned(v5.q)}.`
  });

  // Q6 (10 εκδοχές × 14 τιμές k = 140 μοναδικές ασκήσεις)
  const s5 = seeds[5] ?? 5;
  const v6 = Q6_VARIANTS[s5 % Q6_VARIANTS.length];
  const rawK6 = 1 + (Math.floor(s5 / 10) % 9); // 1..9
  const k6 = Math.floor(s5 / 90) % 2 === 0 ? rawK6 : -rawK6;
  const sumAB6 = v6.a + v6.b;
  const q6Correct = `${k6}|${sumAB6}`;
  const q6Distractors = [
    `${k6}|${v6.a - v6.b === sumAB6 ? sumAB6 + 2 : v6.a - v6.b}`,
    `${-k6}|${sumAB6}`,
    `${k6}|${v6.a * v6.b}`,
    `${k6}|${-sumAB6}`
  ];
  qList.push({
    id: 6,
    title: isEn ? 'Common Factor in Parentheses' : 'Κοινός Παράγοντας Ολόκληρη Παρένθεση',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Factor:' : 'Παραγοντοποιήστε:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`${v6.a} · (x ${formatMidSigned(k6)})`}</span>
          <span className="whitespace-nowrap">{`${formatMidSigned(v6.b)} · (x ${formatMidSigned(k6)})`}</span>
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q6Correct,
    options: buildFourUniqueOptions(q6Correct, q6Distractors, s5),
    renderOption: (opt) => {
      const [kk, ss] = opt.split('|').map(Number);
      return (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span className="whitespace-nowrap">{`(x ${formatMidSigned(kk)})`}</span>
          <span>·</span>
          <span className="whitespace-nowrap">{`(${ss})`}</span>
        </span>
      );
    },
    tableData: [
      {
        label: isEn ? 'Common parenthesis' : 'Κοινή παρένθεση',
        details: <span className="whitespace-nowrap">{`(x ${formatMidSigned(k6)})`}</span>
      },
      {
        label: isEn ? 'Factored form' : 'Παραγοντοποίηση',
        details: <span className="whitespace-nowrap">{`(x ${formatMidSigned(k6)}) · (${v6.a} ${formatMidSigned(v6.b)}) ＝ ${sumAB6} · (x ${formatMidSigned(k6)})`}</span>
      }
    ],
    explanation: isEn
      ? `Extracting (x ${formatMidSigned(k6)}) gives (x ${formatMidSigned(k6)}) · (${sumAB6}).`
      : `Βγάζοντας κοινό παράγοντα το (x ${formatMidSigned(k6)}) προκύπτει (x ${formatMidSigned(k6)}) · (${sumAB6}).`
  });

  // Q7 (10 εκδοχές × 12 τιμές k = 120 μοναδικές ασκήσεις)
  const s6 = seeds[6] ?? 6;
  const v7 = Q7_VARIANTS[s6 % Q7_VARIANTS.length];
  const k7 = 1 + (Math.floor(s6 / 10) % 12); // 1..12
  const diffAB7 = v7.a - v7.b;
  const q7Correct = `${k7}|${diffAB7}`;
  const q7Distractors = [
    `${k7}|${v7.a + v7.b}`,
    `${-k7}|${diffAB7}`,
    `${k7}|${-diffAB7}`,
    `${k7}|${diffAB7 + 2}`
  ];
  qList.push({
    id: 7,
    title: isEn ? 'Opposite Parentheses as Common Factor' : 'Αντίθετες Παρενθέσεις ως Κοινός Παράγοντας',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Factor:' : 'Παραγοντοποιήστε:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`${v7.a} · (x － ${k7})`}</span>
          <span className="whitespace-nowrap">{`＋ ${v7.b} · (${k7} － x)`}</span>
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q7Correct,
    options: buildFourUniqueOptions(q7Correct, q7Distractors, s6),
    renderOption: (opt) => {
      const [kk, dd] = opt.split('|').map(Number);
      return (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span className="whitespace-nowrap">{`${dd} ·`}</span>
          <span className="whitespace-nowrap">{`(x － ${kk})`}</span>
        </span>
      );
    },
    tableData: [
      {
        label: isEn ? 'Rewrite opposite term' : 'Αλλαγή προσήμου παρένθεσης',
        details: <span className="whitespace-nowrap">{`(${k7} － x) ＝ －(x － ${k7})`}</span>
      },
      {
        label: isEn ? 'Factor out (x － k)' : 'Εξαγωγή (x － k)',
        details: <span className="whitespace-nowrap">{`(${v7.a} － ${v7.b}) · (x － ${k7}) ＝ ${diffAB7} · (x － ${k7})`}</span>
      }
    ],
    explanation: isEn
      ? `Since (${k7} － x) ＝ －(x － ${k7}), we get (${v7.a} － ${v7.b}) · (x － ${k7}) ＝ ${diffAB7} · (x － ${k7}).`
      : `Επειδή (${k7} － x) ＝ －(x － ${k7}), προκύπτει (${v7.a} － ${v7.b}) · (x － ${k7}) ＝ ${diffAB7} · (x － ${k7}).`
  });

  // Q8 (10 εκδοχές × 8 κοινοί παράγοντες g = 80 μοναδικές ασκήσεις)
  const s7 = seeds[7] ?? 7;
  const v8 = Q8_VARIANTS[s7 % Q8_VARIANTS.length];
  const g8 = 2 + (Math.floor(s7 / 10) % 8); // 2..9
  const t1_8 = g8 * v8.p;
  const t2_8 = g8 * v8.q;
  const t3_8 = g8 * v8.r;
  const q8Correct = `${g8}|${v8.p}|${v8.q}|${v8.r}`;
  const q8Distractors = [
    `${g8}|${v8.p}|${-v8.q}|${v8.r}`,
    `${g8}|${v8.p}|${v8.q}|${-v8.r}`,
    `1|${t1_8}|${t2_8}|${t3_8}`,
    `${g8}|${v8.p}|${v8.q}|${t3_8}`
  ];
  qList.push({
    id: 8,
    title: isEn ? 'Factoring a Trinomial with Common Factor' : 'Παραγοντοποίηση Τριωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Factor completely:' : 'Παραγοντοποιήστε πλήρως:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${t1_8} ·`}</span>
            <Pow base="x" exp="3" />
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${formatMidSigned(t2_8)} ·`}</span>
            <Pow base="x" exp="2" />
          </span>
          <span className="whitespace-nowrap">{formatMidSigned(t3_8, ' · x')}</span>
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q8Correct,
    options: buildFourUniqueOptions(q8Correct, q8Distractors, s7),
    renderOption: (opt) => {
      const [gg, pp, qq, rr] = opt.split('|').map(Number);
      const cf = gg === 1 ? 'x' : `${gg} · x`;
      return (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span className="whitespace-nowrap">{`${cf} · (`}</span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${pp} ·`}</span>
            <Pow base="x" exp="2" />
          </span>
          <span className="whitespace-nowrap">{formatMidSigned(qq, ' · x')}</span>
          <span className="whitespace-nowrap">{`${formatMidSigned(rr)})`}</span>
        </span>
      );
    },
    tableData: [
      {
        label: isEn ? 'Common factor' : 'Κοινός παράγοντας',
        details: <span className="whitespace-nowrap">{`${g8} · x`}</span>
      },
      {
        label: isEn ? 'Factored form' : 'Παραγοντοποίηση',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`${g8} · x · (`}</span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>{`${v8.p} ·`}</span>
              <Pow base="x" exp="2" />
            </span>
            <span className="whitespace-nowrap">{`${formatMidSigned(v8.q, ' · x')} ${formatMidSigned(v8.r)})`}</span>
          </span>
        )
      }
    ],
    explanation: isEn
      ? `The greatest common factor is ${g8} · x.`
      : `Ο μέγιστος κοινός παράγοντας όλων των όρων είναι ${g8} · x.`
  });

  // Q9 (10 εκδοχές × 10 πλάτη g = 100 μοναδικά προβλήματα)
  const s8 = seeds[8] ?? 8;
  const v9 = Q9_VARIANTS[s8 % Q9_VARIANTS.length];
  const g9 = 2 + (Math.floor(s8 / 10) % 10); // 2..11
  const areaA9 = g9 * v9.p;
  const areaB9 = g9 * v9.q;
  const q9Correct = `${v9.p}|${v9.q}`;
  const q9Distractors = [
    `${v9.p}|${-v9.q}`,
    `${areaA9}|${areaB9}`,
    `${v9.p}|${areaB9}`,
    `${v9.p + 1}|${v9.q}`
  ];
  qList.push({
    id: 9,
    title: isEn ? 'Rectangle Length via Factorization' : 'Γεωμετρικό Πρόβλημα Μήκους Ορθογωνίου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'A rectangle has area' : 'Ένα ορθογώνιο έχει εμβαδόν'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`E(x) ＝ ${areaA9} ·`}</span>
          <Pow base="x" exp="2" />
          <span>{`＋ ${areaB9} · x`}</span>
        </span>
        <span>{isEn ? 'and width' : 'και πλάτος'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`W(x) ＝ ${g9} · x`}</span>
        <span>
          {isEn
            ? '. Express its length L(x) as a binomial.'
            : '. Εκφράστε το μήκος του L(x) ως διώνυμο.'}
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q9Correct,
    options: buildFourUniqueOptions(q9Correct, q9Distractors, s8),
    renderOption: (opt) => {
      const [pp, qq] = opt.split('|').map(Number);
      return <span className="whitespace-nowrap">{`${pp} · x ${formatMidSigned(qq)}`}</span>;
    },
    tableData: [
      {
        label: isEn ? 'Factor E(x)' : 'Παραγοντοποίηση E(x)',
        details: <span className="whitespace-nowrap">{`E(x) ＝ ${g9} · x · (${v9.p} · x ＋ ${v9.q})`}</span>
      },
      {
        label: isEn ? 'Length L(x)' : 'Μήκος L(x)',
        details: <span className="whitespace-nowrap">{`L(x) ＝ ${v9.p} · x ＋ ${v9.q}`}</span>
      }
    ],
    explanation: isEn
      ? `Factoring out the width ${g9} · x leaves L(x) ＝ ${v9.p} · x ＋ ${v9.q}.`
      : `Βγάζοντας κοινό παράγοντα το πλάτος ${g9} · x προκύπτει μήκος L(x) ＝ ${v9.p} · x ＋ ${v9.q}.`
  });

  // Q10 (10 εκδοχές × 80 διαφορετικοί αριθμοί a = 800 μοναδικά προβλήματα)
  const s9 = seeds[9] ?? 9;
  const v10 = Q10_VARIANTS[s9 % Q10_VARIANTS.length];
  const a10 = 13 + (Math.floor(s9 / 10) % 85); // 13..97
  const ans10 = a10 * (v10.b + v10.c);
  qList.push({
    id: 10,
    title: isEn ? 'Fast Arithmetic with Common Factor' : 'Γρήγορος Υπολογισμός με Κοινό Παράγοντα',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Use a common factor to calculate:' : 'Υπολογίστε γρήγορα βγάζοντας κοινό παράγοντα:'}</span>
        <span className="whitespace-nowrap font-mono font-bold">
          {`${a10} · ${v10.b} ＋ ${a10} · ${v10.c}`}
        </span>
      </span>
    ),
    type: 'input',
    correct: ans10,
    tableData: [
      {
        label: isEn ? 'Extract common factor' : 'Εξαγωγή κοινού παράγοντα',
        details: <span className="whitespace-nowrap">{`${a10} · (${v10.b} ＋ ${v10.c})`}</span>
      },
      {
        label: isEn ? 'Final product' : 'Τελικός υπολογισμός',
        details: <span className="whitespace-nowrap">{`${a10} · ${v10.b + v10.c} ＝ ${ans10}`}</span>
      }
    ],
    explanation: isEn
      ? `${a10} · (${v10.b} ＋ ${v10.c}) ＝ ${a10} · 100 ＝ ${ans10}.`
      : `${a10} · (${v10.b} ＋ ${v10.c}) ＝ ${a10} · 100 ＝ ${ans10}.`
  });

  return qList;
}

export default function KoinosParagontasExercises() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/17-koinos-paragontas-ask`;

  const [seeds, setSeeds] = useState([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const [userAnswers, setUserAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    setSeeds((prev) => generateNextSeeds(prev, 10));
  }, []);

  const loadNewSet = useCallback(() => {
    setSeeds((prev) => generateNextSeeds(prev, 10));
    setUserAnswers({});
    setSubmitted(false);
    setScore(0);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const questions = buildQuestionsFromSeeds(seeds, isEn, t);
  const sampleQuestions = buildQuestionsFromSeeds([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], isEn, t);

  const quizJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Quiz',
        '@id': `${pageUrl}#quiz`,
        name: t.pageTitle,
        description: t.pageDesc,
        inLanguage: locale,
        educationalLevel: isEn ? 'Grade 9' : "Γ' Γυμνασίου",
        typicalAgeRange: '14-15',
        isAccessibleForFree: true,
        provider: {
          '@id': 'https://learnmaths.gr/#organization'
        },
        url: pageUrl,
        hasPart: sampleQuestions.map((sq, idx) => {
          const opts = sq.options || [sq.correct];
          const acceptedText = extractPlainText(sq.renderOption ? sq.renderOption(sq.correct) : sq.correct);
          const wrongTexts = opts
            .filter((o) => String(o).trim() !== String(sq.correct).trim())
            .map((o) => extractPlainText(sq.renderOption ? sq.renderOption(o) : o));
          return {
            '@type': 'Question',
            position: idx + 1,
            name: extractPlainText(sq.prompt),
            text: extractPlainText(sq.prompt),
            acceptedAnswer: {
              '@type': 'Answer',
              position: 1,
              text: acceptedText,
              answerExplanation: {
                '@type': 'AnswerExplanation',
                text: extractPlainText(sq.explanation)
              }
            },
            suggestedAnswer: wrongTexts.map((wt, wIdx) => ({
              '@type': 'Answer',
              position: wIdx + 2,
              text: wt
            }))
          };
        })
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.breadcrumbHome, item: `${baseUrl}/` },
          { '@type': 'ListItem', position: 2, name: t.breadcrumbGrade, item: `${baseUrl}/g-gymnasiou` },
          { '@type': 'ListItem', position: 3, name: t.breadcrumbChapter, item: `${baseUrl}/g-gymnasiou/17-koinos-paragontas` },
          { '@type': 'ListItem', position: 4, name: t.breadcrumbExercises, item: pageUrl }
        ]
      }
    ]
  };

  const handleAnswerChange = (qId, rawVal) => {
    if (submitted) return;
    setUserAnswers((prev) => ({ ...prev, [qId]: rawVal }));
  };

  const sanitizeInput = (val) => {
    let sanitized = val.replace('.', ',').replace(/[^0-9,-]/g, '');
    const parts = sanitized.split(',');
    if (parts.length > 2) {
      sanitized = `${parts[0]},${parts.slice(1).join('')}`;
    }
    return sanitized.slice(0, 10);
  };

  const handleSubmit = () => {
    let s = 0;
    questions.forEach((q) => {
      const uAns = userAnswers[q.id];
      if (uAns === undefined || uAns === null || uAns === '') return;

      if (q.type === 'input') {
        const parsedUser = parseFloat(String(uAns).replace(',', '.').trim());
        const parsedCorrect = parseFloat(String(q.correct).replace(',', '.').trim());
        if (!isNaN(parsedUser) && Math.abs(parsedUser - parsedCorrect) <= 0.05) {
          s += 1;
        }
      } else if (String(uAns).trim() === String(q.correct).trim()) {
        s += 1;
      }
    });

    setScore(s);
    setSubmitted(true);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const answeredCount = Object.keys(userAnswers).filter(
    (k) => userAnswers[k] !== '' && userAnswers[k] !== undefined
  ).length;

  return (
    <Layout
      title={t.pageTitle}
      description={t.pageDesc}
      backUrl="/g-gymnasiou/17-koinos-paragontas"
      backText={t.backNav}
      showAds={true}
      actionButton={
        <Link
          href="/g-gymnasiou/17-koinos-paragontas"
          locale={locale}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-md transition-all duration-200 whitespace-nowrap"
        >
          <span>📖 {toCleanUppercase(t.navTheoryBtn)}</span>
        </Link>
      }
    >
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(quizJsonLd) }}
        />
      </Head>

      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] mx-auto px-3 sm:px-6 lg:px-12 2xl:px-16 4k:px-24 py-4 sm:py-6 pb-28 sm:pb-36 overflow-x-hidden text-slate-800 box-border">
        {/* Header Banner */}
        <section className="bg-gradient-to-r from-indigo-900 to-blue-900 text-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 mb-6 sm:mb-8 shadow-xl min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0">
            <div className="min-w-0">
              <span className="inline-block px-2.5 py-1 bg-white/10 rounded-full text-indigo-200 text-[11px] sm:text-xs font-bold uppercase tracking-wider border border-white/10">
                {toCleanUppercase(t.headerBadge)}
              </span>
              <h1 className="text-xl sm:text-3xl lg:text-4xl font-black mt-2 leading-tight break-words [overflow-wrap:anywhere]">
                {t.headerTitle}
              </h1>
              <p className="text-indigo-200 text-xs sm:text-base mt-1 break-words [overflow-wrap:anywhere]">
                {t.headerDesc}
              </p>
            </div>
            <div className="shrink-0">
              <button
                type="button"
                onClick={loadNewSet}
                className="w-full sm:w-auto px-4 py-2.5 bg-white text-indigo-900 hover:bg-indigo-50 font-bold rounded-xl shadow transition-all duration-150 text-xs sm:text-sm whitespace-nowrap cursor-pointer"
              >
                🔄 {toCleanUppercase(t.btnNewSet)}
              </button>
            </div>
          </div>
        </section>

        {/* Results Banner */}
        {submitted && (
          <section className="p-5 sm:p-8 bg-white border-2 border-indigo-200 rounded-2xl sm:rounded-3xl shadow-lg mb-6 sm:mb-8 text-center min-w-0">
            <h2 className="text-xl sm:text-3xl font-black text-slate-900 mb-2 break-words [overflow-wrap:anywhere]">
              {t.resultTitle}{' '}
              <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
                {score} / {questions.length} ({Math.round((score / questions.length) * 100)}%)
              </span>
            </h2>
            <p className="text-slate-600 text-xs sm:text-base max-w-xl mx-auto mb-4 break-words [overflow-wrap:anywhere]">
              {score >= 8 ? t.feedbackHigh : score >= 5 ? t.feedbackMid : t.feedbackLow}
            </p>
            <button
              type="button"
              onClick={loadNewSet}
              className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl sm:rounded-2xl shadow transition text-xs sm:text-sm cursor-pointer"
            >
              🔄 {toCleanUppercase(t.btnRetry)}
            </button>
          </section>
        )}

        {/* Questions List */}
        <div className="space-y-4 sm:space-y-6 min-w-0">
          {questions.map((q, idx) => {
            let isCorrect = false;
            if (submitted) {
              if (q.type === 'input') {
                const u = parseFloat(String(userAnswers[q.id]).replace(',', '.').trim());
                const c = parseFloat(String(q.correct).replace(',', '.').trim());
                isCorrect = !isNaN(u) && Math.abs(u - c) <= 0.05;
              } else {
                isCorrect = String(userAnswers[q.id]).trim() === String(q.correct).trim();
              }
            }

            return (
              <div
                key={q.id}
                className={`bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border transition-all min-w-0 ${
                  submitted
                    ? isCorrect
                      ? 'border-emerald-300 bg-emerald-50/20'
                      : 'border-rose-300 bg-rose-50/20'
                    : 'border-slate-200 shadow-sm'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 mb-3 min-w-0">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs sm:text-sm shrink-0">
                      {idx + 1}
                    </span>
                    <h3 className="font-bold text-sm sm:text-lg text-slate-900 leading-snug break-words [overflow-wrap:anywhere] min-w-0">
                      {q.title}
                    </h3>
                  </div>
                  {submitted && (
                    <span
                      className={`px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[11px] sm:text-xs font-bold shrink-0 ${
                        isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {isCorrect ? t.badgeCorrect : t.badgeIncorrect}
                    </span>
                  )}
                </div>

                <div className="text-slate-800 text-xs sm:text-base leading-relaxed mb-4 sm:mb-6 font-medium break-words [overflow-wrap:anywhere] min-w-0">
                  {q.prompt}
                </div>

                <div className="mb-2 min-w-0">
                  {q.type === 'tf' && (
                    <div className="grid grid-cols-2 gap-2 sm:gap-3 max-w-xs sm:max-w-md min-w-0">
                      {q.options.map((opt) => {
                        const isSelected = userAnswers[q.id] === opt;
                        return (
                          <button
                            type="button"
                            key={opt}
                            disabled={submitted}
                            onClick={() => handleAnswerChange(q.id, opt)}
                            className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm border transition-all min-w-0 break-words ${
                              isSelected
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                            } ${submitted ? 'cursor-default' : 'cursor-pointer'}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {q.type === 'mcq' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 min-w-0">
                      {q.options.map((opt) => {
                        const isSelected = userAnswers[q.id] === opt;
                        return (
                          <button
                            type="button"
                            key={opt}
                            disabled={submitted}
                            onClick={() => handleAnswerChange(q.id, opt)}
                            className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl text-left border flex items-center gap-2.5 transition-all min-h-[48px] sm:min-h-[56px] min-w-0 ${
                              isSelected
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                            } ${submitted ? 'cursor-default' : 'cursor-pointer'}`}
                          >
                            <span
                              className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                isSelected ? 'border-white bg-white' : 'border-slate-400'
                              }`}
                            >
                              {isSelected && <span className="w-2 h-2 rounded-full bg-indigo-600" />}
                            </span>
                            <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere] whitespace-normal leading-snug font-semibold text-xs sm:text-sm">
                              {q.renderOption ? q.renderOption(opt) : opt}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {q.type === 'input' && (
                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3 w-full sm:max-w-xs min-w-0">
                      <input
                        type="text"
                        disabled={submitted}
                        value={userAnswers[q.id] || ''}
                        onChange={(e) => {
                          const sanitized = sanitizeInput(e.target.value);
                          handleAnswerChange(q.id, sanitized);
                        }}
                        placeholder={t.placeholderInput}
                        className="w-full min-w-0 px-3.5 py-2 sm:px-4 sm:py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono font-bold text-slate-900 text-xs sm:text-sm"
                      />
                      {q.unit && (
                        <span className="text-xs sm:text-sm font-bold text-slate-500 whitespace-nowrap shrink-0">
                          {q.unit}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {submitted && (
                  <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-slate-200 space-y-3 min-w-0">
                    {q.tableData && q.tableData.length > 0 && (
                      <div className="w-full rounded-xl border border-slate-200 bg-white overflow-hidden min-w-0">
                        <table className="w-full table-fixed text-xs text-left">
                          <thead className="bg-slate-100 text-slate-700 font-bold">
                            <tr>
                              <th className="w-2/5 p-2 border-b break-words [overflow-wrap:anywhere]">{t.tableColStep}</th>
                              <th className="w-3/5 p-2 border-b break-words [overflow-wrap:anywhere]">{t.tableColDetails}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-[11px] sm:text-xs">
                            {q.tableData.map((row, rIdx) => (
                              <tr key={rIdx}>
                                <td className="p-2 font-semibold text-slate-800 break-words [overflow-wrap:anywhere] align-top">
                                  {row.label}
                                </td>
                                <td className="p-2 font-mono text-indigo-900 break-words [overflow-wrap:anywhere] align-top">
                                  {row.details}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    <div className="p-3 sm:p-4 bg-slate-100/70 rounded-xl sm:rounded-2xl text-xs sm:text-sm text-slate-800 leading-relaxed min-w-0">
                      <div className="font-bold text-slate-900 mb-1 flex flex-wrap items-center gap-1.5 min-w-0">
                        <span>{t.correctAnswerLabel}</span>
                        <span className="font-mono text-emerald-700 font-bold inline-flex flex-wrap items-center gap-1 break-words [overflow-wrap:anywhere]">
                          {q.renderOption ? q.renderOption(q.correct) : q.correct} {q.unit || ''}
                        </span>
                      </div>
                      <div className="mt-1 break-words [overflow-wrap:anywhere] min-w-0">{q.explanation}</div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Sticky Bottom Score Bar */}
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 text-white px-3 sm:px-6 py-2.5 sm:py-3.5 shadow-2xl">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4 min-w-0">
            <div className="min-w-0 flex-1">
              {!submitted ? (
                <div className="text-[11px] sm:text-sm font-bold text-slate-300 truncate">
                  {toCleanUppercase(t.footerAnswered)}:{' '}
                  <span className="text-indigo-400 font-black">{answeredCount}</span> / {questions.length}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-3 text-[11px] sm:text-sm font-black">
                  <span className="text-emerald-400 whitespace-nowrap">
                    {toCleanUppercase(t.footerScore)}: {score} / {questions.length}
                  </span>
                  <span className="hidden sm:inline text-slate-500">|</span>
                  <span className="text-indigo-300 whitespace-nowrap">
                    {Math.round((score / questions.length) * 100)}%
                  </span>
                </div>
              )}
            </div>

            <div className="shrink-0 flex items-center gap-2">
              {!submitted ? (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={answeredCount === 0}
                  className={`px-3.5 py-2 sm:px-6 sm:py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
                    answeredCount > 0
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {toCleanUppercase(t.btnCheck)}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={loadNewSet}
                  className="px-3.5 py-2 sm:px-6 sm:py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs sm:text-sm shadow-md transition whitespace-nowrap cursor-pointer"
                >
                  {toCleanUppercase(t.btnNewSet)}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}