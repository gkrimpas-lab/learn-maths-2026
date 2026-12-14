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

function generateNextSeeds(prevSeeds, count = 12) {
  return Array.from({ length: count }, (_, idx) => {
    const prev = prevSeeds?.[idx] ?? idx;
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

const I18N = {
  el: {
    pageTitle: "Επαναληπτικό Κριτήριο 1 (Κεφ. 01–06) | Γ' Γυμνασίου",
    pageDesc: "Διαδραστικό επαναληπτικό τεστ στα Κεφάλαια 01 έως 06 της Γ' Γυμνασίου: πραγματικοί αριθμοί, δυνάμεις, ρίζες, απόλυτη τιμή και αλγεβρικές παραστάσεις.",
    backNav: "Γ' Γυμνασίου",
    headerBadge: "ΕΠΑΝΑΛΗΨΗ 1 • ΚΕΦΑΛΑΙΑ 01–06 • Γ' ΓΥΜΝΑΣΙΟΥ",
    headerTitle: "Επαναληπτικό Κριτήριο 1: Αριθμοί, Δυνάμεις & Ρίζες",
    headerDesc: "12 δυναμικές ερωτήσεις και προβλήματα από δεξαμενές πολλαπλών εκδοχών στα Κεφάλαια 01 έως 06. Απαντήστε και πατήστε «Έλεγχος».",
    btnNewSet: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    resultTitle: "Αποτέλεσμα:",
    feedbackHigh: "Εξαιρετική επίδοση! Κατέχετε σε βάθος τους πραγματικούς αριθμούς, τις δυνάμεις, τις ρίζες και τις αλγεβρικές παραστάσεις.",
    feedbackMid: "Πολύ καλή προσπάθεια! Μελετήστε τα αναλυτικά βήματα πράξεων παρακάτω στα σημεία που δυσκολευτήκατε.",
    feedbackLow: "Χρειάζεται λίγη ακόμη εξάσκηση. Επανεξετάστε τις ιδιότητες δυνάμεων και ριζών και δοκιμάστε νέο σετ!",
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
    rationalLabel: "Ρητός",
    irrationalLabel: "Άρρητος",
    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbReview: "Επαναληπτικό Κριτήριο 1 (Κεφ. 01–06)"
  },
  en: {
    pageTitle: "Review Test 1 (Ch. 01–06) | Grade 9",
    pageDesc: "Interactive review test covering Chapters 01 to 06 of Grade 9: real numbers, powers, square roots, absolute value, and algebraic expressions.",
    backNav: "Grade 9",
    headerBadge: "REVIEW 1 • CHAPTERS 01–06 • GRADE 9",
    headerTitle: "Review Test 1: Numbers, Powers & Roots",
    headerDesc: "12 dynamic questions and problems drawn from multi-variant pools across Chapters 01 to 06. Answer and click 'Check'.",
    btnNewSet: "NEW EXERCISES",
    resultTitle: "Result:",
    feedbackHigh: "Excellent work! You thoroughly understand real numbers, exponent rules, square roots, and algebraic expressions.",
    feedbackMid: "Good effort! Review the detailed step-by-step operations below for any items you missed.",
    feedbackLow: "Needs a bit more practice. Review exponent and radical properties and try a new set!",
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
    rationalLabel: "Rational",
    irrationalLabel: "Irrational",
    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbReview: "Review Test 1 (Ch. 01–06)"
  }
};

// 10 εκδοχές για Q1
const Q1_VARIANTS = [
  { isRational: false, kind: 'sqrtNonSquare', n: 2 },
  { isRational: true, kind: 'sqrtSquare', n: 36 },
  { isRational: false, kind: 'piMult', n: 3 },
  { isRational: true, kind: 'fraction', num: -7, den: 4 },
  { isRational: false, kind: 'sqrtNonSquare', n: 5 },
  { isRational: true, kind: 'sqrtSquare', n: 49 },
  { isRational: false, kind: 'sqrtNonSquare', n: 7 },
  { isRational: true, kind: 'sqrtSquare', n: 64 },
  { isRational: false, kind: 'sqrtNonSquare', n: 11 },
  { isRational: true, kind: 'sqrtSquare', n: 81 }
];

// 10 εκδοχές για Q2
const Q2_VARIANTS = [
  { a: -6, b: 4 },
  { a: -8, b: 3 },
  { a: -5, b: 9 },
  { a: -11, b: 2 },
  { a: -7, b: 6 },
  { a: -9, b: 5 },
  { a: -4, b: 12 },
  { a: -10, b: 7 },
  { a: -3, b: 8 },
  { a: -12, b: 4 }
];

// 10 εκδοχές για Q3
const Q3_VARIANTS = [
  { base: 2, e1: 7, e2: -4 },
  { base: 3, e1: 6, e2: -4 },
  { base: 2, e1: 8, e2: -5 },
  { base: 5, e1: 5, e2: -3 },
  { base: 2, e1: 9, e2: -5 },
  { base: 3, e1: 7, e2: -4 },
  { base: 4, e1: 5, e2: -3 },
  { base: 2, e1: 10, e2: -6 },
  { base: 5, e1: 6, e2: -4 },
  { base: 3, e1: 8, e2: -5 }
];

// 10 εκδοχές για Q4
const Q4_VARIANTS = [
  { base: 2, p: 3, q: 2, d: 4 },
  { base: 3, p: 2, q: 3, d: 4 },
  { base: 2, p: 4, q: 2, d: 5 },
  { base: 5, p: 2, q: 2, d: 2 },
  { base: 2, p: 3, q: 3, d: 6 },
  { base: 3, p: 3, q: 2, d: 4 },
  { base: 4, p: 2, q: 2, d: 2 },
  { base: 2, p: 5, q: 2, d: 7 },
  { base: 3, p: 2, q: 4, d: 6 },
  { base: 5, p: 3, q: 1, d: 1 }
];

// 10 εκδοχές για Q5
const Q5_VARIANTS = [
  { coeff: 45, zeros: 4 },
  { coeff: 32, zeros: 5 },
  { coeff: 68, zeros: 3 },
  { coeff: 74, zeros: 6 },
  { coeff: 19, zeros: 4 },
  { coeff: 83, zeros: 5 },
  { coeff: 27, zeros: 3 },
  { coeff: 56, zeros: 6 },
  { coeff: 91, zeros: 4 },
  { coeff: 64, zeros: 5 }
];

// 10 εκδοχές για Q6
const Q6_VARIANTS = [
  { a: 3, sq: 4, b: 2, sq2: 9 },
  { a: 4, sq: 9, b: 3, sq2: 4 },
  { a: 2, sq: 16, b: 5, sq2: 4 },
  { a: 5, sq: 4, b: 2, sq2: 16 },
  { a: 3, sq: 9, b: 4, sq2: 9 },
  { a: 6, sq: 4, b: 3, sq2: 9 },
  { a: 2, sq: 25, b: 3, sq2: 4 },
  { a: 4, sq: 16, b: 2, sq2: 25 },
  { a: 5, sq: 9, b: 4, sq2: 4 },
  { a: 3, sq: 25, b: 2, sq2: 9 }
];

// 10 εκδοχές για Q7
const Q7_VARIANTS = [
  { c1: 3, sq1: 4, c2: 2, sq2: 9, rad: 2 },
  { c1: 4, sq1: 9, c2: -2, sq2: 4, rad: 3 },
  { c1: 2, sq1: 16, c2: 3, sq2: 4, rad: 5 },
  { c1: 5, sq1: 4, c2: -1, sq2: 16, rad: 2 },
  { c1: 3, sq1: 9, c2: 2, sq2: 16, rad: 3 },
  { c1: 2, sq1: 25, c2: -3, sq2: 4, rad: 2 },
  { c1: 4, sq1: 4, c2: 3, sq2: 9, rad: 5 },
  { c1: 6, sq1: 4, c2: -2, sq2: 9, rad: 3 },
  { c1: 3, sq1: 16, c2: -2, sq2: 9, rad: 2 },
  { c1: 5, sq1: 9, c2: 2, sq2: 4, rad: 5 }
];

// 10 εκδοχές για Q8
const Q8_VARIANTS = [
  { a: 3, b: 12 },
  { a: 2, b: 18 },
  { a: 5, b: 20 },
  { a: 3, b: 27 },
  { a: 2, b: 32 },
  { a: 6, b: 24 },
  { a: 7, b: 28 },
  { a: 2, b: 50 },
  { a: 3, b: 48 },
  { a: 5, b: 45 }
];

// 10 εκδοχές για Q9
const Q9_VARIANTS = [
  { a: 3, b: -4, c: 5, x: 2, y: 3 },
  { a: 4, b: 2, c: -6, x: 3, y: 2 },
  { a: 5, b: -3, c: 4, x: 2, y: 4 },
  { a: 2, b: 5, c: -3, x: 4, y: 2 },
  { a: 6, b: -2, c: 1, x: 2, y: 5 },
  { a: 3, b: 4, c: -8, x: 3, y: 3 },
  { a: 4, b: -5, c: 7, x: 3, y: 2 },
  { a: 5, b: 3, c: -9, x: 2, y: 4 },
  { a: 2, b: -6, c: 10, x: 5, y: 2 },
  { a: 7, b: -3, c: 2, x: 2, y: 3 }
];

// 10 εκδοχές για Q10
const Q10_VARIANTS = [
  { a1: 4, b1: -3, a2: 2, b2: 5 },
  { a1: 5, b1: 2, a2: -3, b2: 4 },
  { a1: 6, b1: -4, a2: 3, b2: -2 },
  { a1: 3, b1: 7, a2: 4, b2: -5 },
  { a1: 7, b1: -2, a2: -2, b2: 6 },
  { a1: 4, b1: 5, a2: 5, b2: -3 },
  { a1: 8, b1: -6, a2: -4, b2: 2 },
  { a1: 2, b1: 9, a2: 6, b2: -7 },
  { a1: 9, b1: -5, a2: -3, b2: 4 },
  { a1: 5, b1: -8, a2: 2, b2: 9 }
];

// 10 εκδοχές για Q11
const Q11_VARIANTS = [
  { side: 6 },
  { side: 7 },
  { side: 8 },
  { side: 9 },
  { side: 11 },
  { side: 12 },
  { side: 13 },
  { side: 14 },
  { side: 15 },
  { side: 16 }
];

// 10 εκδοχές για Q12
const Q12_VARIANTS = [
  { a: 3, b: 4, d: 5 },
  { a: 6, b: 8, d: 10 },
  { a: 5, b: 12, d: 13 },
  { a: 9, b: 12, d: 15 },
  { a: 8, b: 15, d: 17 },
  { a: 12, b: 16, d: 20 },
  { a: 7, b: 24, d: 25 },
  { a: 15, b: 20, d: 25 },
  { a: 10, b: 24, d: 26 },
  { a: 20, b: 21, d: 29 }
];

function buildQuestionsFromSeeds(seeds, isEn, t) {
  const qList = [];

  // Q1
  const s0 = seeds[0] ?? 0;
  const v1 = Q1_VARIANTS[s0 % Q1_VARIANTS.length];
  let expr1 = null;
  if (v1.kind === 'sqrtNonSquare') expr1 = <Radical>{v1.n}</Radical>;
  else if (v1.kind === 'sqrtSquare') expr1 = <Radical>{v1.n}</Radical>;
  else if (v1.kind === 'piMult') expr1 = <span>{`${v1.n} · π`}</span>;
  else expr1 = <Frac num={v1.num} den={v1.den} small />;

  qList.push({
    id: 1,
    chapterTag: isEn ? 'Ch. 01 • Real Numbers' : 'Κεφ. 01 • Πραγματικοί Αριθμοί',
    title: isEn ? 'Rational vs. Irrational Number' : 'Διάκριση Ρητού και Άρρητου Αριθμού',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Classify the real number' : 'Χαρακτηρίστε τον πραγματικό αριθμό'}</span>
        <span className="font-mono font-bold">{expr1}</span>
        <span>{isEn ? ':' : ':'}</span>
      </span>
    ),
    type: 'tf',
    correct: v1.isRational ? t.rationalLabel : t.irrationalLabel,
    options: [t.rationalLabel, t.irrationalLabel],
    explanation: v1.isRational
      ? isEn
        ? 'It can be written as a ratio of two integers (a/b with b ≠ 0), so it is a rational number.'
        : 'Μπορεί να γραφεί ως κλάσμα δύο ακεραίων (α/β με β ≠ 0), άρα είναι ρητός αριθμός.'
      : isEn
      ? 'Its decimal expansion is infinite and non-repeating (cannot be written as a fraction of integers), so it is irrational.'
      : 'Έχει άπειρα μη περιοδικά δεκαδικά ψηφία (δεν γράφεται ως κλάσμα ακεραίων), άρα είναι άρρητος αριθμός.'
  });

  // Q2
  const s1 = seeds[1] ?? 1;
  const v2 = Q2_VARIANTS[s1 % Q2_VARIANTS.length];
  const shift2 = (Math.floor(s1 / 10) % 5) - 2;
  const a2 = v2.a + shift2;
  const b2 = v2.b + shift2;
  const ans2 = Math.abs(a2) + Math.abs(b2);
  qList.push({
    id: 2,
    chapterTag: isEn ? 'Ch. 02 • Absolute Value' : 'Κεφ. 02 • Απόλυτη Τιμή',
    title: isEn ? 'Sum of Absolute Values' : 'Άθροισμα Απολύτων Τιμών',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Calculate:' : 'Υπολογίστε την τιμή:'}</span>
        <span className="whitespace-nowrap font-mono font-bold">
          {`|${formatSigned(a2)}| ＋ |${formatSigned(b2)}|`}
        </span>
      </span>
    ),
    type: 'input',
    correct: ans2,
    tableData: [
      {
        label: isEn ? 'Absolute values' : 'Απόλυτες τιμές',
        details: <span className="whitespace-nowrap">{`|${formatSigned(a2)}| ＝ ${Math.abs(a2)}, |${formatSigned(b2)}| ＝ ${Math.abs(b2)}`}</span>
      },
      {
        label: isEn ? 'Sum' : 'Άθροισμα',
        details: <span className="whitespace-nowrap">{`${Math.abs(a2)} ＋ ${Math.abs(b2)} ＝ ${ans2}`}</span>
      }
    ],
    explanation: isEn
      ? `|${formatSigned(a2)}| ＋ |${formatSigned(b2)}| ＝ ${Math.abs(a2)} ＋ ${Math.abs(b2)} ＝ ${ans2}.`
      : `|${formatSigned(a2)}| ＋ |${formatSigned(b2)}| ＝ ${Math.abs(a2)} ＋ ${Math.abs(b2)} ＝ ${ans2}.`
  });

  // Q3
  const s2 = seeds[2] ?? 2;
  const v3 = Q3_VARIANTS[s2 % Q3_VARIANTS.length];
  const shift3 = Math.floor(s2 / 10) % 3;
  const e1_3 = v3.e1 + shift3;
  const resExp3 = e1_3 + v3.e2;
  const ans3 = Math.pow(v3.base, resExp3);
  qList.push({
    id: 3,
    chapterTag: isEn ? 'Ch. 03 • Integer Exponents' : 'Κεφ. 03 • Δυνάμεις',
    title: isEn ? 'Product of Powers with Negative Exponent' : 'Γινόμενο Δυνάμεων με Αρνητικό Εκθέτη',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Calculate:' : 'Υπολογίστε την τιμή:'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <Pow base={v3.base} exp={e1_3} />
          <span>·</span>
          <Pow base={v3.base} exp={formatSigned(v3.e2)} />
        </span>
      </span>
    ),
    type: 'input',
    correct: ans3,
    tableData: [
      {
        label: isEn ? 'Add exponents' : 'Πρόσθεση εκθετών',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Pow base={v3.base} exp={`${e1_3} ＋ (${formatSigned(v3.e2)})`} />
            <span>＝</span>
            <Pow base={v3.base} exp={resExp3} />
          </span>
        )
      },
      {
        label: isEn ? 'Value' : 'Τιμή δύναμης',
        details: <span className="whitespace-nowrap">{`${ans3}`}</span>
      }
    ],
    explanation: isEn
      ? `Adding exponents gives ${v3.base}^${resExp3} ＝ ${ans3}.`
      : `Προσθέτοντας τους εκθέτες προκύπτει ${v3.base}^${resExp3} ＝ ${ans3}.`
  });

  // Q4
  const s3 = seeds[3] ?? 3;
  const v4 = Q4_VARIANTS[s3 % Q4_VARIANTS.length];
  const prodExp4 = v4.p * v4.q;
  const finalExp4 = prodExp4 - v4.d;
  const ans4 = Math.pow(v4.base, finalExp4);
  qList.push({
    id: 4,
    chapterTag: isEn ? 'Ch. 03 • Power Rules' : 'Κεφ. 03 • Ιδιότητες Δυνάμεων',
    title: isEn ? 'Power of a Power & Quotient' : 'Δύναμη Δύναμης & Πηλίκο Δυνάμεων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Calculate:' : 'Υπολογίστε την τιμή:'}</span>
        <Frac
          num={
            <Pow
              base={
                <>
                  <span>(</span>
                  <Pow base={v4.base} exp={v4.p} />
                  <span>)</span>
                </>
              }
              exp={v4.q}
            />
          }
          den={<Pow base={v4.base} exp={v4.d} />}
          className="font-mono font-bold"
        />
      </span>
    ),
    type: 'input',
    correct: ans4,
    tableData: [
      {
        label: isEn ? 'Numerator' : 'Αριθμητής',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Pow base={v4.base} exp={`${v4.p} · ${v4.q}`} />
            <span>＝</span>
            <Pow base={v4.base} exp={prodExp4} />
          </span>
        )
      },
      {
        label: isEn ? 'Subtract denominator exponent' : 'Αφαίρεση εκθέτη παρονομαστή',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Pow base={v4.base} exp={`${prodExp4} － ${v4.d}`} />
            <span>＝</span>
            <Pow base={v4.base} exp={finalExp4} />
            <span>{`＝ ${ans4}`}</span>
          </span>
        )
      }
    ],
    explanation: isEn
      ? `Simplifying gives ${v4.base}^(${prodExp4} － ${v4.d}) ＝ ${v4.base}^${finalExp4} ＝ ${ans4}.`
      : `Απλοποιώντας προκύπτει ${v4.base}^(${prodExp4} － ${v4.d}) ＝ ${v4.base}^${finalExp4} ＝ ${ans4}.`
  });

  // Q5
  const s4 = seeds[4] ?? 4;
  const v5 = Q5_VARIANTS[s4 % Q5_VARIANTS.length];
  const zeros5 = v5.zeros + (Math.floor(s4 / 10) % 4);
  const fullNum5 = v5.coeff * Math.pow(10, zeros5);
  const sciExp5 = zeros5 + 1;
  const d1_5 = Math.floor(v5.coeff / 10);
  const d2_5 = v5.coeff % 10;
  const q5Correct = `${d1_5},${d2_5}|${sciExp5}`;
  const q5Distractors = [
    `${d1_5},${d2_5}|${zeros5}`,
    `${d1_5},${d2_5}|${sciExp5 + 1}`,
    `${v5.coeff}|${zeros5}`,
    `${d1_5},${d2_5}|${sciExp5 - 1}`
  ];
  qList.push({
    id: 5,
    chapterTag: isEn ? 'Ch. 04 • Scientific Notation' : 'Κεφ. 04 • Επιστημονική Μορφή',
    title: isEn ? 'Scientific Notation' : 'Επιστημονική Μορφή Αριθμού',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Write in scientific notation:' : 'Γράψτε σε επιστημονική μορφή τον αριθμό:'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{fullNum5.toLocaleString('el-GR')}</span>
      </span>
    ),
    type: 'mcq',
    correct: q5Correct,
    options: buildFourUniqueOptions(q5Correct, q5Distractors, s4),
    renderOption: (opt) => {
      const [cStr, expStr] = opt.split('|');
      return (
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <span>{`${cStr} ·`}</span>
          <Pow base="10" exp={expStr} />
        </span>
      );
    },
    tableData: [
      {
        label: isEn ? 'Decimal shift' : 'Μετακίνηση υποδιαστολής',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${d1_5},${d2_5} ·`}</span>
            <Pow base="10" exp={sciExp5} />
          </span>
        )
      }
    ],
    explanation: isEn
      ? `Moving the decimal point ${sciExp5} places left gives ${d1_5},${d2_5} · 10^${sciExp5}.`
      : `Μετακινώντας την υποδιαστολή ${sciExp5} θέσεις αριστερά προκύπτει ${d1_5},${d2_5} · 10^${sciExp5}.`
  });

  // Q6
  const s5 = seeds[5] ?? 5;
  const v6 = Q6_VARIANTS[s5 % Q6_VARIANTS.length];
  const r1_6 = Math.round(Math.sqrt(v6.sq));
  const r2_6 = Math.round(Math.sqrt(v6.sq2));
  const ans6 = v6.a * r1_6 + v6.b * r2_6;
  qList.push({
    id: 6,
    chapterTag: isEn ? 'Ch. 05 • Square Roots' : 'Κεφ. 05 • Τετραγωνικές Ρίζες',
    title: isEn ? 'Evaluating Square Roots' : 'Υπολογισμός Τετραγωνικών Ριζών',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Calculate:' : 'Υπολογίστε την τιμή:'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${v6.a} ·`}</span>
          <Radical>{v6.sq}</Radical>
          <span>{`＋ ${v6.b} ·`}</span>
          <Radical>{v6.sq2}</Radical>
        </span>
      </span>
    ),
    type: 'input',
    correct: ans6,
    tableData: [
      {
        label: isEn ? 'Roots' : 'Υπολογισμός ριζών',
        details: <span className="whitespace-nowrap">{`√${v6.sq} ＝ ${r1_6}, √${v6.sq2} ＝ ${r2_6}`}</span>
      },
      {
        label: isEn ? 'Sum' : 'Άθροισμα',
        details: <span className="whitespace-nowrap">{`${v6.a} · ${r1_6} ＋ ${v6.b} · ${r2_6} ＝ ${ans6}`}</span>
      }
    ],
    explanation: isEn
      ? `${v6.a} · ${r1_6} ＋ ${v6.b} · ${r2_6} ＝ ${v6.a * r1_6} ＋ ${v6.b * r2_6} ＝ ${ans6}.`
      : `${v6.a} · ${r1_6} ＋ ${v6.b} · ${r2_6} ＝ ${v6.a * r1_6} ＋ ${v6.b * r2_6} ＝ ${ans6}.`
  });

  // Q7
  const s6 = seeds[6] ?? 6;
  const v7 = Q7_VARIANTS[s6 % Q7_VARIANTS.length];
  const n1_7 = v7.sq1 * v7.rad;
  const n2_7 = v7.sq2 * v7.rad;
  const k1_7 = v7.c1 * Math.round(Math.sqrt(v7.sq1));
  const k2_7 = v7.c2 * Math.round(Math.sqrt(v7.sq2));
  const ansCoef7 = k1_7 + k2_7;
  const q7Correct = `${ansCoef7}|${v7.rad}`;
  const q7Distractors = [
    `${ansCoef7 + 2}|${v7.rad}`,
    `${k1_7 - k2_7 === ansCoef7 ? ansCoef7 - 2 : k1_7 - k2_7}|${v7.rad}`,
    `${ansCoef7}|${v7.rad * 2}`,
    `${v7.c1 + v7.c2}|${v7.rad}`
  ];
  qList.push({
    id: 7,
    chapterTag: isEn ? 'Ch. 05 • Simplifying Radicals' : 'Κεφ. 05 • Απλοποίηση Ριζών',
    title: isEn ? 'Simplifying Radical Expressions' : 'Απλοποίηση Παραστάσεων με Ρίζες',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Simplify:' : 'Απλοποιήστε την παράσταση:'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${v7.c1} ·`}</span>
          <Radical>{n1_7}</Radical>
          <span>{`${formatMidSigned(v7.c2)} ·`}</span>
          <Radical>{n2_7}</Radical>
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q7Correct,
    options: buildFourUniqueOptions(q7Correct, q7Distractors, s6),
    renderOption: (opt) => {
      const [cc, rr] = opt.split('|').map(Number);
      return (
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <span>{`${formatSigned(cc)} ·`}</span>
          <Radical>{rr}</Radical>
        </span>
      );
    },
    tableData: [
      {
        label: isEn ? 'Extract squares' : 'Εξαγωγή τετραγώνων',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${k1_7} ·`}</span>
            <Radical>{v7.rad}</Radical>
            <span>{`${formatMidSigned(k2_7)} ·`}</span>
            <Radical>{v7.rad}</Radical>
          </span>
        )
      },
      {
        label: isEn ? 'Combine like radicals' : 'Αναγωγή όμοιων ριζών',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${formatSigned(ansCoef7)} ·`}</span>
            <Radical>{v7.rad}</Radical>
          </span>
        )
      }
    ],
    explanation: isEn
      ? `Extracting perfect squares gives ${formatSigned(ansCoef7)} · √${v7.rad}.`
      : `Βγάζοντας τα τέλεια τετράγωνα έξω από τη ρίζα προκύπτει ${formatSigned(ansCoef7)} · √${v7.rad}.`
  });

  // Q8
  const s7 = seeds[7] ?? 7;
  const v8 = Q8_VARIANTS[s7 % Q8_VARIANTS.length];
  const prod8 = v8.a * v8.b;
  const ans8 = Math.round(Math.sqrt(prod8));
  qList.push({
    id: 8,
    chapterTag: isEn ? 'Ch. 05 • Product of Roots' : 'Κεφ. 05 • Γινόμενο Ριζών',
    title: isEn ? 'Product of Two Square Roots' : 'Γινόμενο Δύο Τετραγωνικών Ριζών',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Calculate:' : 'Υπολογίστε την τιμή:'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <Radical>{v8.a}</Radical>
          <span>·</span>
          <Radical>{v8.b}</Radical>
        </span>
      </span>
    ),
    type: 'input',
    correct: ans8,
    tableData: [
      {
        label: isEn ? 'Combine under one root' : 'Ένωση σε μία ρίζα',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Radical>{`${v8.a} · ${v8.b}`}</Radical>
            <span>＝</span>
            <Radical>{prod8}</Radical>
            <span>{`＝ ${ans8}`}</span>
          </span>
        )
      }
    ],
    explanation: isEn
      ? `√${v8.a} · √${v8.b} ＝ √${prod8} ＝ ${ans8}.`
      : `√${v8.a} · √${v8.b} ＝ √${prod8} ＝ ${ans8}.`
  });

  // Q9
  const s8 = seeds[8] ?? 8;
  const v9 = Q9_VARIANTS[s8 % Q9_VARIANTS.length];
  const c9 = v9.c + ((Math.floor(s8 / 10) % 4) - 1);
  const ans9 = v9.a * v9.x + v9.b * v9.y + c9;
  qList.push({
    id: 9,
    chapterTag: isEn ? 'Ch. 06 • Algebraic Expressions' : 'Κεφ. 06 • Αλγεβρικές Παραστάσεις',
    title: isEn ? 'Evaluating an Algebraic Expression' : 'Αριθμητική Τιμή Αλγεβρικής Παράστασης',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Calculate the value of' : 'Υπολογίστε την αριθμητική τιμή της παράστασης'}</span>
        <span className="whitespace-nowrap font-mono font-bold">
          {`${v9.a} · x ${formatMidSigned(v9.b, ' · y')} ${formatMidSigned(c9)}`}
        </span>
        <span className="whitespace-nowrap font-mono font-bold">
          {isEn ? `for x ＝ ${v9.x} and y ＝ ${v9.y}.` : `όταν x ＝ ${v9.x} και y ＝ ${v9.y}.`}
        </span>
      </span>
    ),
    type: 'input',
    correct: ans9,
    tableData: [
      {
        label: isEn ? 'Substitution' : 'Αντικατάσταση',
        details: (
          <span className="whitespace-nowrap">
            {`${v9.a} · ${v9.x} ${formatMidSigned(v9.b)} · ${v9.y} ${formatMidSigned(c9)} ＝ ${ans9}`}
          </span>
        )
      }
    ],
    explanation: isEn
      ? `Substituting x ＝ ${v9.x} and y ＝ ${v9.y} gives ${ans9}.`
      : `Αντικαθιστώντας x ＝ ${v9.x} και y ＝ ${v9.y} προκύπτει ${ans9}.`
  });

  // Q10
  const s9 = seeds[9] ?? 9;
  const v10 = Q10_VARIANTS[s9 % Q10_VARIANTS.length];
  const b1_10 = v10.b1 + ((Math.floor(s9 / 10) % 4) - 1);
  const sumA10 = v10.a1 + v10.a2;
  const sumB10 = b1_10 + v10.b2;
  const q10Correct = `${sumA10}|${sumB10}`;
  const q10Distractors = [
    `${sumA10}|${-sumB10}`,
    `${v10.a1 - v10.a2 === sumA10 ? sumA10 + 2 : v10.a1 - v10.a2}|${sumB10}`,
    `${sumA10}|${b1_10 - v10.b2}`,
    `${sumA10 + 1}|${sumB10}`
  ];
  qList.push({
    id: 10,
    chapterTag: isEn ? 'Ch. 06 • Simplifying Expressions' : 'Κεφ. 06 • Απλοποίηση Παραστάσεων',
    title: isEn ? 'Simplifying Linear Expressions' : 'Απλοποίηση Αλγεβρικής Παράστασης',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Simplify:' : 'Απλοποιήστε την παράσταση:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`${v10.a1} · x ${formatMidSigned(b1_10, ' · y')}`}</span>
          <span className="whitespace-nowrap">{`${formatMidSigned(v10.a2, ' · x')} ${formatMidSigned(v10.b2, ' · y')}`}</span>
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q10Correct,
    options: buildFourUniqueOptions(q10Correct, q10Distractors, s9),
    renderOption: (opt) => {
      const [aa, bb] = opt.split('|').map(Number);
      return <span className="whitespace-nowrap">{`${formatSigned(aa)} · x ${formatMidSigned(bb, ' · y')}`}</span>;
    },
    tableData: [
      {
        label: isEn ? 'Combine x and y' : 'Αναγωγή όρων x και y',
        details: <span className="whitespace-nowrap">{`${formatSigned(sumA10)} · x ${formatMidSigned(sumB10, ' · y')}`}</span>
      }
    ],
    explanation: isEn
      ? `Combining like terms gives ${formatSigned(sumA10)} · x ${formatMidSigned(sumB10, ' · y')}.`
      : `Ανάγοντας τους όμοιους όρους προκύπτει ${formatSigned(sumA10)} · x ${formatMidSigned(sumB10, ' · y')}.`
  });

  // Q11
  const s10 = seeds[10] ?? 10;
  const v11 = Q11_VARIANTS[s10 % Q11_VARIANTS.length];
  const side11 = v11.side + (Math.floor(s10 / 10) % 3);
  const area11 = side11 * side11;
  const perim11 = 4 * side11;
  qList.push({
    id: 11,
    chapterTag: isEn ? 'Problem • Ch. 05' : 'Πρόβλημα • Κεφ. 05',
    title: isEn ? 'Square Perimeter from Area' : 'Περίμετρος Τετραγώνου από Εμβαδόν',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>
          {isEn
            ? `A square garden has an area of ${area11} sq. m. Find its perimeter in meters.`
            : `Ένας τετράγωνος κήπος έχει εμβαδόν ${area11} τ.μ. Βρείτε την περίμετρό του σε μέτρα.`}
        </span>
      </span>
    ),
    type: 'input',
    unit: isEn ? 'm' : 'μ.',
    correct: perim11,
    tableData: [
      {
        label: isEn ? 'Side length α ＝ √E' : 'Πλευρά α ＝ √E',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>α ＝</span>
            <Radical>{area11}</Radical>
            <span>{`＝ ${side11} ${isEn ? 'm' : 'μ.'}`}</span>
          </span>
        )
      },
      {
        label: isEn ? 'Perimeter Π ＝ 4 · α' : 'Περίμετρος Π ＝ 4 · α',
        details: <span className="whitespace-nowrap">{`Π ＝ 4 · ${side11} ＝ ${perim11}`}</span>
      }
    ],
    explanation: isEn
      ? `Side length is √${area11} ＝ ${side11} m, so perimeter is 4 · ${side11} ＝ ${perim11} m.`
      : `Η πλευρά είναι √${area11} ＝ ${side11} μ., άρα η περίμετρος είναι 4 · ${side11} ＝ ${perim11} μ.`
  });

  // Q12
  const s11 = seeds[11] ?? 11;
  const v12 = Q12_VARIANTS[s11 % Q12_VARIANTS.length];
  const sqSum12 = v12.a * v12.a + v12.b * v12.b;
  qList.push({
    id: 12,
    chapterTag: isEn ? 'Problem • Ch. 05' : 'Πρόβλημα • Κεφ. 05',
    title: isEn ? 'Rectangle Diagonal Length' : 'Μήκος Διαγωνίου Ορθογωνίου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>
          {isEn
            ? `A rectangle has sides of length ${v12.a} m and ${v12.b} m. Find the length of its diagonal in meters.`
            : `Ένα ορθογώνιο έχει πλευρές μήκους ${v12.a} μ. και ${v12.b} μ. Βρείτε το μήκος της διαγωνίου του σε μέτρα.`}
        </span>
      </span>
    ),
    type: 'input',
    unit: isEn ? 'm' : 'μ.',
    correct: v12.d,
    tableData: [
      {
        label: isEn ? 'Pythagorean theorem' : 'Πυθαγόρειο θεώρημα',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>d ＝</span>
            <Radical>{`${v12.a}^2 ＋ ${v12.b}^2`}</Radical>
            <span>＝</span>
            <Radical>{sqSum12}</Radical>
            <span>{`＝ ${v12.d}`}</span>
          </span>
        )
      }
    ],
    explanation: isEn
      ? `By the Pythagorean theorem, d ＝ √(${v12.a}² ＋ ${v12.b}²) ＝ √${sqSum12} ＝ ${v12.d} m.`
      : `Από το Πυθαγόρειο θεώρημα, d ＝ √(${v12.a}² ＋ ${v12.b}²) ＝ √${sqSum12} ＝ ${v12.d} μ.`
  });

  return qList;
}

export default function Epanalipsi1Exercises() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/07-epanalipsi-1`;

  const [seeds, setSeeds] = useState(Array.from({ length: 12 }, (_, idx) => idx));
  const [userAnswers, setUserAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    setSeeds((prev) => generateNextSeeds(prev, 12));
  }, []);

  const loadNewSet = useCallback(() => {
    setSeeds((prev) => generateNextSeeds(prev, 12));
    setUserAnswers({});
    setSubmitted(false);
    setScore(0);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const questions = buildQuestionsFromSeeds(seeds, isEn, t);
  const sampleQuestions = buildQuestionsFromSeeds(Array.from({ length: 12 }, (_, idx) => idx), isEn, t);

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
          { '@type': 'ListItem', position: 3, name: t.breadcrumbReview, item: pageUrl }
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
      backUrl="/g-gymnasiou"
      backText={t.backNav}
      showAds={true}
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
              {score >= 10 ? t.feedbackHigh : score >= 6 ? t.feedbackMid : t.feedbackLow}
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
                    <div className="min-w-0 flex-1">
                      <span className="inline-block px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-[10px] sm:text-[11px] font-bold uppercase mb-0.5">
                        {toCleanUppercase(q.chapterTag)}
                      </span>
                      <h3 className="font-bold text-sm sm:text-lg text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
                        {q.title}
                      </h3>
                    </div>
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