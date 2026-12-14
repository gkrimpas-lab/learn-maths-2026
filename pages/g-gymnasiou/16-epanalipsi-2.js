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

function generateNextSeeds(prevSeeds, count = 24) {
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

function QuadraticExpr({ a, b, c }) {
  const firstTerm =
    a === 1 ? (
      <Pow base="x" exp="2" />
    ) : a === -1 ? (
      <span className="inline-flex items-center whitespace-nowrap">
        <span>－</span>
        <Pow base="x" exp="2" />
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <span>{formatSigned(a)} ·</span>
        <Pow base="x" exp="2" />
      </span>
    );

  return (
    <span className="inline-flex flex-wrap items-center gap-1 break-words [overflow-wrap:anywhere]">
      {firstTerm}
      {b !== 0 && <span className="whitespace-nowrap">{formatMidSigned(b, ' · x')}</span>}
      {c !== 0 && <span className="whitespace-nowrap">{formatMidSigned(c)}</span>}
    </span>
  );
}

const I18N = {
  el: {
    pageTitle: "Επαναληπτικό Κριτήριο 2 (Κεφ. 07–14) | Γ' Γυμνασίου",
    pageDesc: "Απαιτητικό επαναληπτικό τεστ 16 ασκήσεων και 8 προβλημάτων στα Κεφάλαια 07 έως 14 της Γ' Γυμνασίου: μονώνυμα, πολυώνυμα, πράξεις και αξιοσημείωτες ταυτότητες.",
    backNav: "Γ' Γυμνασίου",
    headerBadge: "ΕΠΑΝΑΛΗΨΗ 2 • ΚΕΦΑΛΑΙΑ 07–14 • Γ' ΓΥΜΝΑΣΙΟΥ",
    headerTitle: "Επαναληπτικό Κριτήριο 2: Άλγεβρα (Υψηλή Δυσκολία)",
    headerDesc: "16 απαιτητικές ασκήσεις (2 ανά κεφάλαιο) και 8 προβλήματα εφαρμογής (1 ανά κεφάλαιο) στα Κεφάλαια 07 έως 14. Απαντήστε και πατήστε «Έλεγχος».",
    btnNewSet: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    secExercisesTitle: "Μέρος Α': 16 Απαιτητικές Ασκήσεις (2 ανά Κεφάλαιο 07–14)",
    secProblemsTitle: "Μέρος Β': 8 Προβλήματα Εφαρμογής (1 ανά Κεφάλαιο 07–14)",
    resultTitle: "Αποτέλεσμα:",
    feedbackHigh: "Εξαιρετική επίδοση! Κατακτήσατε σε βάθος τα μονώνυμα, τις πράξεις πολυωνύμων και τις ταυτότητες.",
    feedbackMid: "Πολύ καλή προσπάθεια! Μελετήστε τα αναλυτικά βήματα πράξεων στα απαιτητικά σημεία που δυσκολευτήκατε.",
    feedbackLow: "Χρειάζεται λίγη ακόμη εξάσκηση. Επανεξετάστε τα βήματα επίλυσης και δοκιμάστε νέο σετ!",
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
    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbReview: "Επαναληπτικό Κριτήριο 2 (Κεφ. 07–14)"
  },
  en: {
    pageTitle: "Review Test 2 (Ch. 07–14) | Grade 9",
    pageDesc: "Challenging review test of 16 exercises and 8 problems covering Chapters 07 to 14 of Grade 9: monomials, polynomials, operations, and algebraic identities.",
    backNav: "Grade 9",
    headerBadge: "REVIEW 2 • CHAPTERS 07–14 • GRADE 9",
    headerTitle: "Review Test 2: Algebra (Advanced Level)",
    headerDesc: "16 challenging exercises (2 per chapter) and 8 applied problems (1 per chapter) across Chapters 07 to 14. Answer and click 'Check'.",
    btnNewSet: "NEW EXERCISES",
    secExercisesTitle: "Part A: 16 Challenging Exercises (2 per Chapter 07–14)",
    secProblemsTitle: "Part B: 8 Applied Problems (1 per Chapter 07–14)",
    resultTitle: "Result:",
    feedbackHigh: "Outstanding performance! You have mastered monomials, polynomial operations, and algebraic identities.",
    feedbackMid: "Good effort! Review the detailed step-by-step operations below for any advanced items you missed.",
    feedbackLow: "Needs a bit more practice. Review the solution steps and try a new set!",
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
    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbReview: "Review Test 2 (Ch. 07–14)"
  }
};

// 10 εκδοχές για κάθε ένα από τα 24 θέματα (16 ασκήσεις + 8 προβλήματα)
const POOL_CH07_EX1 = [
  { k: 3, e1: 2, e2: 4, baseTarget: 9 },
  { k: 4, e1: 3, e2: 2, baseTarget: 11 },
  { k: 2, e1: 5, e2: 3, baseTarget: 12 },
  { k: 5, e1: 2, e2: 6, baseTarget: 13 },
  { k: 3, e1: 4, e2: 5, baseTarget: 14 },
  { k: 4, e1: 2, e2: 3, baseTarget: 10 },
  { k: 6, e1: 1, e2: 4, baseTarget: 10 },
  { k: 7, e1: 2, e2: 2, baseTarget: 9 },
  { k: 5, e1: 3, e2: 1, baseTarget: 8 },
  { k: 8, e1: 1, e2: 3, baseTarget: 11 }
];

const POOL_CH07_EX2 = [
  { c: -4, ex: 3, ey: 2, x: -2, y: -1 },
  { c: -5, ex: 2, ey: 3, x: -2, y: -2 },
  { c: -3, ex: 3, ey: 2, x: -3, y: -1 },
  { c: 4, ex: 3, ey: 3, x: -2, y: -1 },
  { c: -2, ex: 4, ey: 2, x: -2, y: -3 },
  { c: -6, ex: 2, ey: 3, x: -1, y: -2 },
  { c: 3, ex: 2, ey: 3, x: -3, y: -1 },
  { c: -7, ex: 3, ey: 1, x: -2, y: -2 },
  { c: 5, ex: 3, ey: 2, x: -1, y: -3 },
  { c: -4, ex: 2, ey: 2, x: -3, y: -2 }
];

const POOL_CH08_EX1 = [
  { a: 5, e1: 4, b: 3, e2: 2, c: -7, degAfter: 2 },
  { a: 4, e1: 5, b: 6, e2: 3, c: 2, degAfter: 3 },
  { a: 7, e1: 3, b: -4, e2: 1, c: 9, degAfter: 1 },
  { a: 6, e1: 4, b: 5, e2: 2, c: -3, degAfter: 2 },
  { a: 8, e1: 5, b: -2, e2: 3, c: 4, degAfter: 3 },
  { a: 9, e1: 3, b: 7, e2: 1, c: -5, degAfter: 1 },
  { a: 3, e1: 4, b: -5, e2: 2, c: 8, degAfter: 2 },
  { a: 10, e1: 5, b: 4, e2: 3, c: -6, degAfter: 3 },
  { a: 2, e1: 3, b: 6, e2: 1, c: 11, degAfter: 1 },
  { a: 11, e1: 4, b: -3, e2: 2, c: -9, degAfter: 2 }
];

const POOL_CH08_EX2 = [
  { a: 2, b: -5, c: 4, x: -2 },
  { a: 3, b: 4, c: -7, x: -2 },
  { a: -2, b: 3, c: 8, x: -3 },
  { a: 4, b: -3, c: -5, x: -2 },
  { a: -3, b: -4, c: 6, x: -2 },
  { a: 2, b: 7, c: -9, x: -3 },
  { a: 5, b: -2, c: 3, x: -2 },
  { a: -4, b: 5, c: -1, x: -2 },
  { a: 3, b: -6, c: 10, x: -3 },
  { a: -2, b: -5, c: 7, x: -3 }
];

const POOL_CH09_EX1 = [
  { a1: 5, a2: -8, a3: 6, b1: -3, b2: 4, b3: 2, c1: 7, c2: -9, c3: 5 },
  { a1: -4, a2: 9, a3: -2, b1: 6, b2: -5, b3: 3, c1: -8, c2: 11, c3: -4 },
  { a1: 7, a2: -3, a3: -2, b1: -8, b2: 5, b3: 6, c1: 4, c2: -10, c3: 9 },
  { a1: -6, a2: 4, a3: 5, b1: 2, b2: -7, b3: 8, c1: 12, c2: -5, c3: -6 },
  { a1: 8, a2: -5, a3: 1, b1: -4, b2: -3, b3: 9, c1: -7, c2: 6, c3: 4 },
  { a1: 3, a2: 6, a3: -7, b1: 5, b2: -9, b3: 2, c1: 9, c2: -3, c3: -8 },
  { a1: 6, a2: -2, a3: 3, b1: -7, b2: 9, b3: -4, c1: 5, c2: 2, c3: -11 },
  { a1: -5, a2: 7, a3: 4, b1: 3, b2: -2, b3: -6, c1: -4, c2: 8, c3: 6 },
  { a1: 9, a2: -6, a3: -1, b1: -2, b2: 4, b3: 5, c1: 10, c2: -7, c3: 2 },
  { a1: -3, a2: 5, a3: 6, b1: 7, b2: -8, b3: -3, c1: -6, c2: 9, c3: 4 }
];

const POOL_CH09_EX2 = [
  { m: 4, a: 3, b: 7, c: -5 },
  { m: 5, a: -2, b: 8, c: 6 },
  { m: 3, a: 6, b: -4, c: 9 },
  { m: 6, a: -3, b: 11, c: -4 },
  { m: 4, a: 5, b: -7, c: 8 },
  { m: 7, a: -4, b: 12, c: -9 },
  { m: 3, a: -5, b: 9, c: 4 },
  { m: 5, a: 4, b: -6, c: -3 },
  { m: 2, a: 7, b: -5, c: 10 },
  { m: 6, a: 2, b: -9, c: 7 }
];

const POOL_CH10_EX1 = [
  { pA: 6, pB: -4, pC: 3, qA: 4, qB: -7, qC: 8 },
  { pA: 5, pB: 3, pC: -6, qA: 8, qB: -4, qC: 2 },
  { pA: -3, pB: 7, pC: 4, qA: 2, qB: -5, qC: 9 },
  { pA: 7, pB: -6, pC: -2, qA: 3, qB: 4, qC: -7 },
  { pA: 4, pB: 5, pC: 9, qA: -2, qB: -6, qC: 11 },
  { pA: 8, pB: -3, pC: 1, qA: 5, qB: -8, qC: 6 },
  { pA: -5, pB: 6, pC: -3, qA: 4, qB: -2, qC: 7 },
  { pA: 9, pB: -2, pC: 5, qA: 6, qB: 3, qC: -8 },
  { pA: 3, pB: -8, pC: 6, qA: -4, qB: 5, qC: -2 },
  { pA: -2, pB: 9, pC: -4, qA: 7, qB: -3, qC: 5 }
];

const POOL_CH10_EX2 = [
  { a1: 5, b1: -3, c1: 4, a2: 2, b2: -6, c2: 1 },
  { a1: 4, b1: 6, c1: -5, a2: 1, b2: -4, c2: 3 },
  { a1: 7, b1: -2, c1: 8, a2: 3, b2: 5, c2: -2 },
  { a1: 6, b1: 4, c1: -3, a2: -2, b2: -3, c2: 5 },
  { a1: 3, b1: -7, c1: 6, a2: -1, b2: 2, c2: -4 },
  { a1: 8, b1: 1, c1: -9, a2: 5, b2: -6, c2: -2 },
  { a1: 9, b1: -5, c1: 3, a2: 4, b2: 7, c2: -6 },
  { a1: 2, b1: 8, c1: -4, a2: -3, b2: -5, c2: 9 },
  { a1: 7, b1: -6, c1: 2, a2: 2, b2: 4, c2: -7 },
  { a1: 5, b1: 3, c1: -8, a2: -1, b2: -9, c2: 6 }
];

const POOL_CH11_EX1 = [
  { m: 3, a: -4, n: 2, b: 5 },
  { m: 4, a: -3, n: 3, b: -2 },
  { m: 5, a: 2, n: 2, b: -7 },
  { m: 2, a: -5, n: 4, b: 3 },
  { m: 3, a: 6, n: 3, b: -4 },
  { m: 4, a: -5, n: 2, b: -3 },
  { m: 5, a: -3, n: 3, b: 4 },
  { m: 2, a: 7, n: 5, b: -2 },
  { m: 6, a: -2, n: 2, b: 3 },
  { m: 3, a: -7, n: 4, b: 2 }
];

const POOL_CH11_EX2 = [
  { a: 2, b: -3, c: 4, d: -5 },
  { a: 3, b: -2, c: 5, d: -4 },
  { a: 4, b: -5, c: 2, d: -3 },
  { a: 5, b: -4, c: 3, d: -2 },
  { a: 2, b: -7, c: 3, d: -4 },
  { a: 3, b: -5, c: 4, d: -3 },
  { a: 6, b: -2, c: 3, d: -6 },
  { a: 4, b: -6, c: 5, d: -1 },
  { a: 5, b: -3, c: 2, d: -7 },
  { a: 7, b: -4, c: 3, d: -5 }
];

const POOL_CH12_EX1 = [
  { m: 3, b: 4 },
  { m: 4, b: 3 },
  { m: 5, b: 2 },
  { m: 2, b: 7 },
  { m: 4, b: 5 },
  { m: 6, b: 5 },
  { m: 3, b: 8 },
  { m: 5, b: 4 },
  { m: 7, b: 2 },
  { m: 4, b: 9 }
];

const POOL_CH12_EX2 = [
  { a: 3, b: 4 },
  { a: 2, b: 5 },
  { a: 4, b: 3 },
  { a: 5, b: 2 },
  { a: 3, b: 5 },
  { a: 4, b: 6 },
  { a: 6, b: 3 },
  { a: 7, b: 2 },
  { a: 5, b: 4 },
  { a: 8, b: 3 }
];

const POOL_CH13_EX1 = [
  { m: 4, b: 3 },
  { m: 5, b: 2 },
  { m: 3, b: 5 },
  { m: 6, b: 4 },
  { m: 2, b: 9 },
  { m: 7, b: 3 },
  { m: 3, b: 7 },
  { m: 5, b: 4 },
  { m: 4, b: 6 },
  { m: 8, b: 2 }
];

const POOL_CH13_EX2 = [
  { a: 4, b: 3 },
  { a: 5, b: 2 },
  { a: 3, b: 4 },
  { a: 6, b: 2 },
  { a: 5, b: 3 },
  { a: 4, b: 5 },
  { a: 7, b: 2 },
  { a: 6, b: 4 },
  { a: 8, b: 3 },
  { a: 5, b: 6 }
];

const POOL_CH14_EX1 = [
  { m: 5, b: 4 },
  { m: 6, b: 5 },
  { m: 7, b: 3 },
  { m: 4, b: 9 },
  { m: 8, b: 3 },
  { m: 9, b: 4 },
  { m: 3, b: 8 },
  { m: 5, b: 7 },
  { m: 6, b: 7 },
  { m: 10, b: 3 }
];

const POOL_CH14_EX2 = [
  { a: 3, b: 4 },
  { a: 4, b: 3 },
  { a: 5, b: 2 },
  { a: 2, b: 5 },
  { a: 6, b: 4 },
  { a: 5, b: 6 },
  { a: 7, b: 3 },
  { a: 4, b: 7 },
  { a: 8, b: 5 },
  { a: 6, b: 8 }
];

// 10 εκδοχές για κάθε ένα από τα 8 Προβλήματα (Κεφ. 07–14)
const POOL_PROB_CH07 = [
  { c1: -2, ex1: 2, ey1: 1, c2: 3, ex2: 1, ey2: 2, x: -2, y: 2 },
  { c1: -3, ex1: 1, ey1: 2, c2: 2, ex2: 2, ey2: 1, x: 2, y: -2 },
  { c1: 4, ex1: 2, ey1: 1, c2: -2, ex2: 1, ey2: 2, x: -1, y: 3 },
  { c1: -2, ex1: 3, ey1: 1, c2: -3, ex2: 1, ey2: 2, x: -2, y: -1 },
  { c1: 3, ex1: 2, ey1: 2, c2: -2, ex2: 1, ey2: 1, x: -2, y: 2 },
  { c1: -4, ex1: 1, ey1: 2, c2: -3, ex2: 2, ey2: 1, x: 2, y: -1 },
  { c1: 5, ex1: 2, ey1: 1, c2: -2, ex2: 1, ey2: 2, x: -2, y: 1 },
  { c1: -2, ex1: 2, ey1: 2, c2: 4, ex2: 1, ey2: 1, x: 2, y: -2 },
  { c1: 3, ex1: 1, ey1: 3, c2: -5, ex2: 2, ey2: 1, x: -1, y: 2 },
  { c1: -6, ex1: 2, ey1: 1, c2: 2, ex2: 1, ey2: 2, x: -2, y: 2 }
];

const POOL_PROB_CH08 = [
  { a: 3, b: -5, c: 4, x: -2 },
  { a: 4, b: -6, c: -3, x: -2 },
  { a: 2, b: -7, c: 9, x: -3 },
  { a: 5, b: -3, c: -8, x: -2 },
  { a: 3, b: -8, c: 5, x: -3 },
  { a: 4, b: -5, c: 6, x: -2 },
  { a: 2, b: -4, c: 11, x: -3 },
  { a: 6, b: -7, c: -2, x: -2 },
  { a: 3, b: -2, c: 8, x: -3 },
  { a: 5, b: -9, c: 4, x: -2 }
];

const POOL_PROB_CH09 = [
  { s1a: 3, s1b: 2, s2a: 4, s2b: -1, s3a: 2, s3b: 5, x: 4 },
  { s1a: 5, s1b: -3, s2a: 2, s2b: 4, s3a: 3, s3b: 2, x: 3 },
  { s1a: 4, s1b: 1, s2a: 3, s2b: -2, s3a: 5, s3b: 4, x: 2 },
  { s1a: 2, s1b: 5, s2a: 6, s2b: -3, s3a: 3, s3b: 1, x: 4 },
  { s1a: 3, s1b: -4, s2a: 5, s2b: 6, s3a: 4, s3b: -1, x: 3 },
  { s1a: 6, s1b: 2, s2a: 2, s2b: -5, s3a: 3, s3b: 6, x: 2 },
  { s1a: 4, s1b: 3, s2a: 5, s2b: -2, s3a: 2, s3b: 4, x: 5 },
  { s1a: 7, s1b: -2, s2a: 3, s2b: 1, s3a: 4, s3b: 5, x: 3 },
  { s1a: 2, s1b: 6, s2a: 4, s2b: -4, s3a: 6, s3b: 3, x: 4 },
  { s1a: 5, s1b: 1, s2a: 2, s2b: 3, s3a: 4, s3b: -2, x: 5 }
];

const POOL_PROB_CH10 = [
  { pA: 12, pB: 15, s1a: 4, s1b: 6, s2a: 5, s2b: 4, x: 3 },
  { pA: 14, pB: 18, s1a: 5, s1b: 7, s2a: 6, s2b: 8, x: 4 },
  { pA: 11, pB: 10, s1a: 3, s1b: 4, s2a: 5, s2b: 2, x: 5 },
  { pA: 15, pB: 20, s1a: 6, s1b: 9, s2a: 4, s2b: 7, x: 2 },
  { pA: 13, pB: 12, s1a: 4, s1b: 5, s2a: 6, s2b: 3, x: 4 },
  { pA: 16, pB: 22, s1a: 7, s1b: 10, s2a: 5, s2b: 9, x: 3 },
  { pA: 18, pB: 16, s1a: 6, s1b: 5, s2a: 7, s2b: 4, x: 3 },
  { pA: 14, pB: 21, s1a: 4, s1b: 8, s2a: 5, s2b: 6, x: 4 },
  { pA: 17, pB: 19, s1a: 8, s1b: 7, s2a: 4, s2b: 5, x: 2 },
  { pA: 15, pB: 14, s1a: 5, s1b: 3, s2a: 6, s2b: 5, x: 5 }
];

const POOL_PROB_CH11 = [
  { m: 3, a: 2, n: 2, b: -1, x: 4 },
  { m: 4, a: -1, n: 3, b: 2, x: 3 },
  { m: 2, a: 5, n: 3, b: -2, x: 4 },
  { m: 5, a: -2, n: 2, b: 3, x: 3 },
  { m: 3, a: 4, n: 4, b: -3, x: 2 },
  { m: 4, a: 1, n: 2, b: 3, x: 3 },
  { m: 2, a: 3, n: 4, b: -1, x: 5 },
  { m: 3, a: -2, n: 5, b: 1, x: 3 },
  { m: 6, a: -1, n: 2, b: 4, x: 2 },
  { m: 4, a: 2, n: 3, b: -2, x: 4 }
];

const POOL_PROB_CH12 = [
  { k: 4, x: 5 },
  { k: 5, x: 6 },
  { k: 6, x: 4 },
  { k: 3, x: 7 },
  { k: 7, x: 5 },
  { k: 8, x: 4 },
  { k: 2, x: 9 },
  { k: 9, x: 3 },
  { k: 5, x: 8 },
  { k: 6, x: 7 }
];

const POOL_PROB_CH13 = [
  { k: 3, x: 8 },
  { k: 4, x: 9 },
  { k: 5, x: 10 },
  { k: 2, x: 7 },
  { k: 6, x: 11 },
  { k: 4, x: 12 },
  { k: 3, x: 10 },
  { k: 5, x: 12 },
  { k: 2, x: 9 },
  { k: 7, x: 13 }
];

const POOL_PROB_CH14 = [
  { k: 4, x: 7 },
  { k: 5, x: 8 },
  { k: 6, x: 9 },
  { k: 3, x: 6 },
  { k: 7, x: 10 },
  { k: 8, x: 11 },
  { k: 4, x: 9 },
  { k: 5, x: 11 },
  { k: 6, x: 12 },
  { k: 3, x: 8 }
];

function buildAllItemsFromSeeds(seeds, isEn, t) {
  const items = [];

  // 1. Άσκηση Κεφ. 07 (10 εκδοχές × πολλαπλασιαστής)
  const s0 = seeds[0] ?? 0;
  const v7_1 = POOL_CH07_EX1[s0 % POOL_CH07_EX1.length];
  const extraDeg7_1 = Math.floor(s0 / 10) % 4; // 0..3
  const targetDeg7_1 = v7_1.baseTarget + extraDeg7_1;
  const ans7_1 = targetDeg7_1 - (v7_1.e1 + v7_1.e2);
  items.push({
    id: 1,
    category: 'exercise',
    chapterTag: isEn ? 'Ch. 07 • Monomials' : 'Κεφ. 07 • Μονώνυμα',
    title: isEn ? 'Parametric Degree of a Monomial' : 'Παραμετρικός Βαθμός Μονωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Find the natural number k so that the monomial' : 'Βρείτε τον φυσικό αριθμό k ώστε το μονώνυμο'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`－${v7_1.k} ·`}</span>
          <Pow base="x" exp={v7_1.e1} />
          <span>·</span>
          <Pow base="y" exp={v7_1.e2} />
          <span>·</span>
          <Pow base="z" exp="k" />
        </span>
        <span>
          {isEn
            ? `has total degree equal to ${targetDeg7_1}.`
            : `να έχει συνολικό βαθμό ίσο με ${targetDeg7_1}.`}
        </span>
      </span>
    ),
    type: 'input',
    correct: ans7_1,
    tableData: [
      {
        label: isEn ? 'Sum of exponents' : 'Άθροισμα εκθετών',
        details: <span className="whitespace-nowrap">{`${v7_1.e1} ＋ ${v7_1.e2} ＋ k ＝ ${targetDeg7_1}`}</span>
      },
      {
        label: isEn ? 'Solve for k' : 'Υπολογισμός του k',
        details: <span className="whitespace-nowrap">{`k ＝ ${targetDeg7_1} － ${v7_1.e1 + v7_1.e2} ＝ ${ans7_1}`}</span>
      }
    ],
    explanation: isEn
      ? `Total degree equals the sum of exponents: ${v7_1.e1} ＋ ${v7_1.e2} ＋ k ＝ ${targetDeg7_1} ⇒ k ＝ ${ans7_1}.`
      : `Ο συνολικός βαθμός ισούται με το άθροισμα των εκθετών: ${v7_1.e1} ＋ ${v7_1.e2} ＋ k ＝ ${targetDeg7_1} ⇒ k ＝ ${ans7_1}.`
  });

  // 2. Άσκηση Κεφ. 07 (10 εκδοχές × κλιμάκωση συντελεστή)
  const s1 = seeds[1] ?? 1;
  const v7_2 = POOL_CH07_EX2[s1 % POOL_CH07_EX2.length];
  const scale7_2 = 1 + (Math.floor(s1 / 10) % 3); // 1..3
  const c7_2 = v7_2.c * scale7_2;
  const px7_2 = Math.pow(v7_2.x, v7_2.ex);
  const py7_2 = Math.pow(v7_2.y, v7_2.ey);
  const ans7_2 = c7_2 * px7_2 * py7_2;
  items.push({
    id: 2,
    category: 'exercise',
    chapterTag: isEn ? 'Ch. 07 • Monomials' : 'Κεφ. 07 • Μονώνυμα',
    title: isEn ? 'Monomial Evaluation with Negative Bases' : 'Αριθμητική Τιμή Μονωνύμου με Αρνητικές Βάσεις',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Calculate the numerical value of' : 'Υπολογίστε την αριθμητική τιμή του μονωνύμου'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{formatSigned(c7_2)} ·</span>
          <Pow base="x" exp={v7_2.ex} />
          <span>·</span>
          <Pow base="y" exp={v7_2.ey} />
        </span>
        <span className="whitespace-nowrap font-mono font-bold">
          {isEn
            ? `for x ＝ ${formatSigned(v7_2.x)} and y ＝ ${formatSigned(v7_2.y)}.`
            : `όταν x ＝ ${formatSigned(v7_2.x)} και y ＝ ${formatSigned(v7_2.y)}.`}
        </span>
      </span>
    ),
    type: 'input',
    correct: ans7_2,
    tableData: [
      {
        label: isEn ? 'Powers' : 'Υπολογισμός δυνάμεων',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Pow base={`(${formatSigned(v7_2.x)})`} exp={v7_2.ex} />
              <span>{`＝ ${formatSigned(px7_2)},`}</span>
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Pow base={`(${formatSigned(v7_2.y)})`} exp={v7_2.ey} />
              <span>{`＝ ${formatSigned(py7_2)}`}</span>
            </span>
          </span>
        )
      },
      {
        label: isEn ? 'Final product' : 'Τελικό γινόμενο',
        details: (
          <span className="whitespace-nowrap">
            {`${formatSigned(c7_2)} · (${formatSigned(px7_2)}) · (${formatSigned(py7_2)}) ＝ ${formatSigned(ans7_2)}`}
          </span>
        )
      }
    ],
    explanation: isEn
      ? `Evaluating powers first gives ${formatSigned(c7_2)} · (${formatSigned(px7_2)}) · (${formatSigned(py7_2)}) ＝ ${formatSigned(ans7_2)}.`
      : `Υπολογίζοντας πρώτα τις δυνάμεις προκύπτει ${formatSigned(c7_2)} · (${formatSigned(px7_2)}) · (${formatSigned(py7_2)}) ＝ ${formatSigned(ans7_2)}.`
  });

  // 3. Άσκηση Κεφ. 08 (10 εκδοχές × μετατόπιση παραμέτρου)
  const s2 = seeds[2] ?? 2;
  const v8_1 = POOL_CH08_EX1[s2 % POOL_CH08_EX1.length];
  const shift8_1 = Math.floor(s2 / 10) % 5; // 0..4
  const a8_1 = v8_1.a + shift8_1;
  items.push({
    id: 3,
    category: 'exercise',
    chapterTag: isEn ? 'Ch. 08 • Polynomials' : 'Κεφ. 08 • Πολυώνυμα',
    title: isEn ? 'Parametric Polynomial Degree' : 'Παραμετρικός Βαθμός Πολυωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Find the value of parameter λ so that the polynomial' : 'Βρείτε την τιμή της παραμέτρου λ ώστε το πολυώνυμο'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>P(x) ＝ (λ － {a8_1}) ·</span>
            <Pow base="x" exp={v8_1.e1} />
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${formatMidSigned(v8_1.b)} ·`}</span>
            <Pow base="x" exp={v8_1.e2} />
          </span>
          <span className="whitespace-nowrap">{formatMidSigned(v8_1.c)}</span>
        </span>
        <span>
          {isEn
            ? `has degree equal to ${v8_1.degAfter}.`
            : `να έχει βαθμό ίσο με ${v8_1.degAfter}.`}
        </span>
      </span>
    ),
    type: 'input',
    correct: a8_1,
    tableData: [
      {
        label: isEn ? 'Condition for degree' : 'Συνθήκη μηδενισμού',
        details: <span className="whitespace-nowrap">{`λ － ${a8_1} ＝ 0 ⇒ λ ＝ ${a8_1}`}</span>
      }
    ],
    explanation: isEn
      ? `For the degree to drop to ${v8_1.degAfter}, the coefficient of x^${v8_1.e1} must vanish: λ － ${a8_1} ＝ 0 ⇒ λ ＝ ${a8_1}.`
      : `Για να είναι το πολυώνυμο ${v8_1.degAfter}ου βαθμού, πρέπει να μηδενιστεί ο συντελεστής του x^${v8_1.e1}: λ － ${a8_1} ＝ 0 ⇒ λ ＝ ${a8_1}.`
  });

  // 4. Άσκηση Κεφ. 08 (10 εκδοχές × μετατόπιση σταθερού όρου)
  const s3 = seeds[3] ?? 3;
  const v8_2 = POOL_CH08_EX2[s3 % POOL_CH08_EX2.length];
  const c8_2 = v8_2.c + ((Math.floor(s3 / 10) % 7) - 3);
  const xSq8_2 = v8_2.x * v8_2.x;
  const ans8_2 = v8_2.a * xSq8_2 + v8_2.b * v8_2.x + c8_2;
  items.push({
    id: 4,
    category: 'exercise',
    chapterTag: isEn ? 'Ch. 08 • Polynomials' : 'Κεφ. 08 • Πολυώνυμα',
    title: isEn ? 'Evaluating a Polynomial at Negative Value' : 'Αριθμητική Τιμή Πολυωνύμου σε Αρνητικό x',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Calculate P(' : 'Υπολογίστε την τιμή P('}</span>
        <span className="whitespace-nowrap font-mono font-bold">{formatSigned(v8_2.x)}</span>
        <span>{isEn ? ') for' : ') για το πολυώνυμο'}</span>
        <span className="font-mono font-bold">
          <span>P(x) ＝ </span>
          <QuadraticExpr a={v8_2.a} b={v8_2.b} c={c8_2} />
        </span>
        <span>.</span>
      </span>
    ),
    type: 'input',
    correct: ans8_2,
    tableData: [
      {
        label: isEn ? 'Substitution' : 'Αντικατάσταση',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>{`${formatSigned(v8_2.a)} ·`}</span>
              <Pow base={`(${formatSigned(v8_2.x)})`} exp="2" />
            </span>
            <span className="whitespace-nowrap">{`${formatMidSigned(v8_2.b)} · (${formatSigned(v8_2.x)})`}</span>
            <span className="whitespace-nowrap">{formatMidSigned(c8_2)}</span>
          </span>
        )
      },
      {
        label: isEn ? 'Result' : 'Αποτέλεσμα',
        details: (
          <span className="whitespace-nowrap">
            {`${formatSigned(v8_2.a * xSq8_2)} ${formatMidSigned(v8_2.b * v8_2.x)} ${formatMidSigned(c8_2)} ＝ ${formatSigned(ans8_2)}`}
          </span>
        )
      }
    ],
    explanation: isEn
      ? `Substituting x ＝ ${formatSigned(v8_2.x)} gives P(${formatSigned(v8_2.x)}) ＝ ${formatSigned(ans8_2)}.`
      : `Αντικαθιστώντας x ＝ ${formatSigned(v8_2.x)} προκύπτει P(${formatSigned(v8_2.x)}) ＝ ${formatSigned(ans8_2)}.`
  });

  // 5. Άσκηση Κεφ. 09 (10 εκδοχές × κλιμάκωση)
  const s4 = seeds[4] ?? 4;
  const v9_1 = POOL_CH09_EX1[s4 % POOL_CH09_EX1.length];
  const sc9_1 = 1 + (Math.floor(s4 / 10) % 3);
  const a1_9 = v9_1.a1 * sc9_1;
  const a2_9 = v9_1.a2 * sc9_1;
  const a3_9 = v9_1.a3 * sc9_1;
  const sA9_1 = a1_9 + a2_9 + a3_9;
  const sB9_1 = v9_1.b1 + v9_1.b2 + v9_1.b3;
  const sC9_1 = v9_1.c1 + v9_1.c2 + v9_1.c3;
  const q9_1Correct = `${sA9_1}|${sB9_1}|${sC9_1}`;
  const q9_1Distractors = [
    `${sA9_1}|${-sB9_1}|${sC9_1}`,
    `${sA9_1}|${sB9_1}|${-sC9_1}`,
    `${sA9_1 + 2}|${sB9_1}|${sC9_1}`,
    `${sA9_1}|${sB9_1 - 2}|${sC9_1}`
  ];
  items.push({
    id: 5,
    category: 'exercise',
    chapterTag: isEn ? 'Ch. 09 • Polynomial Addition' : 'Κεφ. 09 • Πρόσθεση Πολυωνύμων',
    title: isEn ? 'Sum of Three Trinomials' : 'Άθροισμα Τριών Τριωνύμων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Find A(x) ＋ B(x) ＋ C(x) where' : 'Βρείτε το άθροισμα A(x) ＋ B(x) ＋ C(x), αν'}</span>
        <span className="font-mono font-bold">
          A(x) ＝ <QuadraticExpr a={a1_9} b={v9_1.b1} c={v9_1.c1} />,{' '}
          B(x) ＝ <QuadraticExpr a={a2_9} b={v9_1.b2} c={v9_1.c2} />,{' '}
          C(x) ＝ <QuadraticExpr a={a3_9} b={v9_1.b3} c={v9_1.c3} />.
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q9_1Correct,
    options: buildFourUniqueOptions(q9_1Correct, q9_1Distractors, s4),
    renderOption: (opt) => {
      const [aa, bb, cc] = opt.split('|').map(Number);
      return <QuadraticExpr a={aa} b={bb} c={cc} />;
    },
    tableData: [
      {
        label: isEn ? 'x² coefficients' : 'Συντελεστές x²',
        details: <span className="whitespace-nowrap">{`${formatSigned(a1_9)} ${formatMidSigned(a2_9)} ${formatMidSigned(a3_9)} ＝ ${formatSigned(sA9_1)}`}</span>
      },
      {
        label: isEn ? 'x coefficients' : 'Συντελεστές x',
        details: <span className="whitespace-nowrap">{`${formatSigned(v9_1.b1)} ${formatMidSigned(v9_1.b2)} ${formatMidSigned(v9_1.b3)} ＝ ${formatSigned(sB9_1)}`}</span>
      },
      {
        label: isEn ? 'Constants' : 'Σταθεροί όροι',
        details: <span className="whitespace-nowrap">{`${formatSigned(v9_1.c1)} ${formatMidSigned(v9_1.c2)} ${formatMidSigned(v9_1.c3)} ＝ ${formatSigned(sC9_1)}`}</span>
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Reduced sum:' : 'Ανηγμένο άθροισμα:'}</span>
        <span className="font-mono font-bold">
          <QuadraticExpr a={sA9_1} b={sB9_1} c={sC9_1} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // 6. Άσκηση Κεφ. 09 (10 εκδοχές × πολλαπλασιαστής m)
  const s5 = seeds[5] ?? 5;
  const v9_2 = POOL_CH09_EX2[s5 % POOL_CH09_EX2.length];
  const m9_2 = v9_2.m + (Math.floor(s5 / 10) % 4); // +0..3
  const ans9_2 = m9_2 * v9_2.a + v9_2.b;
  items.push({
    id: 6,
    category: 'exercise',
    chapterTag: isEn ? 'Ch. 09 • Polynomial Addition' : 'Κεφ. 09 • Πρόσθεση Πολυωνύμων',
    title: isEn ? 'Weighted Sum of Polynomials' : 'Συνδυασμός Πρόσθεσης Πολυωνύμων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Given' : 'Δίνονται'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`P(x) ＝ ${formatSigned(v9_2.a)} ·`}</span>
          <Pow base="x" exp="2" />
          <span>－ 2 · x</span>
        </span>
        <span>{isEn ? 'and' : 'και'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`Q(x) ＝ ${formatSigned(v9_2.b)} ·`}</span>
          <Pow base="x" exp="2" />
          <span>{formatMidSigned(v9_2.c)}</span>
        </span>
        <span>
          {isEn
            ? `. Find the coefficient of x^2 in ${m9_2} · P(x) ＋ Q(x).`
            : `. Βρείτε τον συντελεστή του x² στο άθροισμα ${m9_2} · P(x) ＋ Q(x).`}
        </span>
      </span>
    ),
    type: 'input',
    correct: ans9_2,
    tableData: [
      {
        label: isEn ? 'Multiply P(x) by m' : 'Πολλαπλασιασμός P(x)',
        details: <span className="whitespace-nowrap">{`${m9_2} · (${formatSigned(v9_2.a)}) ＝ ${formatSigned(m9_2 * v9_2.a)}`}</span>
      },
      {
        label: isEn ? 'Add Q(x) coefficient' : 'Πρόσθεση συντελεστή Q(x)',
        details: <span className="whitespace-nowrap">{`${formatSigned(m9_2 * v9_2.a)} ${formatMidSigned(v9_2.b)} ＝ ${formatSigned(ans9_2)}`}</span>
      }
    ],
    explanation: isEn
      ? `The x^2 coefficient is ${m9_2} · (${formatSigned(v9_2.a)}) ${formatMidSigned(v9_2.b)} ＝ ${formatSigned(ans9_2)}.`
      : `Ο συντελεστής του x² είναι ${m9_2} · (${formatSigned(v9_2.a)}) ${formatMidSigned(v9_2.b)} ＝ ${formatSigned(ans9_2)}.`
  });

  // 7. Άσκηση Κεφ. 10 (10 εκδοχές × μετατόπιση όρων)
  const s6 = seeds[6] ?? 6;
  const v10_1 = POOL_CH10_EX1[s6 % POOL_CH10_EX1.length];
  const shift10_1 = (Math.floor(s6 / 10) % 5) - 2; // -2..2
  const pA10_1 = v10_1.pA + shift10_1;
  const dA10_1 = pA10_1 - v10_1.qA;
  const dB10_1 = v10_1.pB - v10_1.qB;
  const dC10_1 = v10_1.pC - v10_1.qC;
  const q10_1Correct = `${dA10_1}|${dB10_1}|${dC10_1}`;
  const q10_1Distractors = [
    `${dA10_1}|${v10_1.pB + v10_1.qB}|${dC10_1}`,
    `${dA10_1}|${dB10_1}|${v10_1.pC + v10_1.qC}`,
    `${pA10_1 + v10_1.qA}|${dB10_1}|${dC10_1}`,
    `${dA10_1}|${-dB10_1}|${-dC10_1}`
  ];
  items.push({
    id: 7,
    category: 'exercise',
    chapterTag: isEn ? 'Ch. 10 • Polynomial Subtraction' : 'Κεφ. 10 • Αφαίρεση Πολυωνύμων',
    title: isEn ? 'Subtracting Polynomials with Negative Terms' : 'Αφαίρεση Πολυωνύμων με Αρνητικούς Όρους',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Calculate P(x) － Q(x) for' : 'Υπολογίστε τη διαφορά P(x) － Q(x) για'}</span>
        <span className="font-mono font-bold">
          P(x) ＝ <QuadraticExpr a={pA10_1} b={v10_1.pB} c={v10_1.pC} />{' '}
          {isEn ? 'and' : 'και'}{' '}
          Q(x) ＝ <QuadraticExpr a={v10_1.qA} b={v10_1.qB} c={v10_1.qC} />.
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q10_1Correct,
    options: buildFourUniqueOptions(q10_1Correct, q10_1Distractors, s6),
    renderOption: (opt) => {
      const [aa, bb, cc] = opt.split('|').map(Number);
      return <QuadraticExpr a={aa} b={bb} c={cc} />;
    },
    tableData: [
      {
        label: isEn ? 'Opposite －Q(x)' : 'Αντίθετο －Q(x)',
        details: <QuadraticExpr a={-v10_1.qA} b={-v10_1.qB} c={-v10_1.qC} />
      },
      {
        label: isEn ? 'Reduced difference' : 'Ανηγμένη διαφορά',
        details: <QuadraticExpr a={dA10_1} b={dB10_1} c={dC10_1} />
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Inverting all signs of Q(x) and combining gives' : 'Αλλάζοντας πρόσημο σε όλους τους όρους του Q(x) προκύπτει'}</span>
        <span className="font-mono font-bold">
          <QuadraticExpr a={dA10_1} b={dB10_1} c={dC10_1} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // 8. Άσκηση Κεφ. 10 (10 εκδοχές × μετατόπιση)
  const s7 = seeds[7] ?? 7;
  const v10_2 = POOL_CH10_EX2[s7 % POOL_CH10_EX2.length];
  const shift10_2 = (Math.floor(s7 / 10) % 5) - 2;
  const b2_10 = v10_2.b2 + shift10_2;
  const ans10_2 = b2_10 - v10_2.b1;
  items.push({
    id: 8,
    category: 'exercise',
    chapterTag: isEn ? 'Ch. 10 • Polynomial Subtraction' : 'Κεφ. 10 • Αφαίρεση Πολυωνύμων',
    title: isEn ? 'Finding an Unknown Polynomial' : 'Εύρεση Άγνωστου Πολυωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'If' : 'Αν ισχύει'}</span>
        <span className="font-mono font-bold">
          A(x) ＋ (<QuadraticExpr a={v10_2.a1} b={v10_2.b1} c={v10_2.c1} />) ＝{' '}
          <QuadraticExpr a={v10_2.a2} b={b2_10} c={v10_2.c2} />,
        </span>
        <span>
          {isEn
            ? 'what is the coefficient of x in A(x)?'
            : 'ποιος είναι ο συντελεστής του x στο πολυώνυμο A(x);'}
        </span>
      </span>
    ),
    type: 'input',
    correct: ans10_2,
    tableData: [
      {
        label: isEn ? 'Subtract known polynomial' : 'Αφαίρεση γνωστού πολυωνύμου',
        details: <span className="whitespace-nowrap">{`${formatSigned(b2_10)} － (${formatSigned(v10_2.b1)}) ＝ ${formatSigned(ans10_2)}`}</span>
      }
    ],
    explanation: isEn
      ? `A(x) is the difference of the right side minus the left polynomial, so the x coefficient is ${formatSigned(b2_10)} － (${formatSigned(v10_2.b1)}) ＝ ${formatSigned(ans10_2)}.`
      : `Το A(x) είναι η διαφορά των δύο πολυωνύμων, άρα ο συντελεστής του x είναι ${formatSigned(b2_10)} － (${formatSigned(v10_2.b1)}) ＝ ${formatSigned(ans10_2)}.`
  });

  // 9. Άσκηση Κεφ. 11 (10 εκδοχές × κλιμάκωση)
  const s8 = seeds[8] ?? 8;
  const v11_1 = POOL_CH11_EX1[s8 % POOL_CH11_EX1.length];
  const sc11_1 = 1 + (Math.floor(s8 / 10) % 2); // 1..2
  const m11_1 = v11_1.m * sc11_1;
  const pA11_1 = m11_1 * v11_1.n;
  const pB11_1 = m11_1 * v11_1.b + v11_1.a * v11_1.n;
  const pC11_1 = v11_1.a * v11_1.b;
  const q11_1Correct = `${pA11_1}|${pB11_1}|${pC11_1}`;
  const q11_1Distractors = [
    `${pA11_1}|${-pB11_1}|${pC11_1}`,
    `${pA11_1}|${pB11_1}|${-pC11_1}`,
    `${m11_1 + v11_1.n}|${pB11_1}|${pC11_1}`,
    `${pA11_1}|${pB11_1 + 3}|${pC11_1}`
  ];
  items.push({
    id: 9,
    category: 'exercise',
    chapterTag: isEn ? 'Ch. 11 • Polynomial Multiplication' : 'Κεφ. 11 • Πολλαπλασιασμός Πολυωνύμων',
    title: isEn ? 'Product of Two General Binomials' : 'Γινόμενο Δύο Γενικών Διωνύμων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expand and simplify:' : 'Αναπτύξτε και απλοποιήστε:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`(${m11_1} · x ${formatMidSigned(v11_1.a)})`}</span>
          <span>·</span>
          <span className="whitespace-nowrap">{`(${v11_1.n} · x ${formatMidSigned(v11_1.b)})`}</span>
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q11_1Correct,
    options: buildFourUniqueOptions(q11_1Correct, q11_1Distractors, s8),
    renderOption: (opt) => {
      const [aa, bb, cc] = opt.split('|').map(Number);
      return <QuadraticExpr a={aa} b={bb} c={cc} />;
    },
    tableData: [
      {
        label: isEn ? 'Partial products' : 'Επιμέρους γινόμενα',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>{`${pA11_1} ·`}</span>
              <Pow base="x" exp="2" />
            </span>
            <span className="whitespace-nowrap">{formatMidSigned(m11_1 * v11_1.b, ' · x')}</span>
            <span className="whitespace-nowrap">{formatMidSigned(v11_1.a * v11_1.n, ' · x')}</span>
            <span className="whitespace-nowrap">{formatMidSigned(pC11_1)}</span>
          </span>
        )
      },
      {
        label: isEn ? 'Reduced result' : 'Ανηγμένο γινόμενο',
        details: <QuadraticExpr a={pA11_1} b={pB11_1} c={pC11_1} />
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expanded polynomial:' : 'Ανηγμένο γινόμενο:'}</span>
        <span className="font-mono font-bold">
          <QuadraticExpr a={pA11_1} b={pB11_1} c={pC11_1} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // 10. Άσκηση Κεφ. 11 (10 εκδοχές × μετατόπιση)
  const s9 = seeds[9] ?? 9;
  const v11_2 = POOL_CH11_EX2[s9 % POOL_CH11_EX2.length];
  const shift11_2 = (Math.floor(s9 / 10) % 5) - 2;
  const b11_2 = v11_2.b + shift11_2;
  const ans11_2 = (v11_2.a + b11_2) - (v11_2.c + v11_2.d);
  items.push({
    id: 10,
    category: 'exercise',
    chapterTag: isEn ? 'Ch. 11 • Polynomial Multiplication' : 'Κεφ. 11 • Πολλαπλασιασμός Πολυωνύμων',
    title: isEn ? 'Difference of Two Binomial Products' : 'Διαφορά Γινομένων Διωνύμων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Simplify' : 'Απλοποιήστε την παράσταση'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`(x ${formatMidSigned(v11_2.a)}) · (x ${formatMidSigned(b11_2)})`}</span>
          <span>－</span>
          <span className="whitespace-nowrap">{`(x ${formatMidSigned(v11_2.c)}) · (x ${formatMidSigned(v11_2.d)})`}</span>
        </span>
        <span>
          {isEn
            ? 'and find the coefficient of x.'
            : 'και βρείτε τον συντελεστή του x.'}
        </span>
      </span>
    ),
    type: 'input',
    correct: ans11_2,
    tableData: [
      {
        label: isEn ? '1st product x-term' : 'Όρος x 1ου γινομένου',
        details: <span className="whitespace-nowrap">{`(${v11_2.a} ${formatMidSigned(b11_2)}) · x ＝ ${formatSigned(v11_2.a + b11_2)} · x`}</span>
      },
      {
        label: isEn ? '2nd product x-term' : 'Όρος x 2ου γινομένου',
        details: <span className="whitespace-nowrap">{`(${v11_2.c} ${formatMidSigned(v11_2.d)}) · x ＝ ${formatSigned(v11_2.c + v11_2.d)} · x`}</span>
      },
      {
        label: isEn ? 'Difference of x-terms' : 'Διαφορά συντελεστών x',
        details: <span className="whitespace-nowrap">{`${formatSigned(v11_2.a + b11_2)} － (${formatSigned(v11_2.c + v11_2.d)}) ＝ ${formatSigned(ans11_2)}`}</span>
      }
    ],
    explanation: isEn
      ? `The x^2 terms cancel out, and the x coefficient is (${v11_2.a + b11_2}) － (${v11_2.c + v11_2.d}) ＝ ${formatSigned(ans11_2)}.`
      : `Οι όροι x² αλληλοαναιρούνται και ο συντελεστής του x είναι (${v11_2.a + b11_2}) － (${v11_2.c + v11_2.d}) ＝ ${formatSigned(ans11_2)}.`
  });

  // 11. Άσκηση Κεφ. 12 (10 εκδοχές × μετατόπιση b)
  const s10 = seeds[10] ?? 10;
  const v12_1 = POOL_CH12_EX1[s10 % POOL_CH12_EX1.length];
  const b12_1 = v12_1.b + (Math.floor(s10 / 10) % 4); // +0..3
  const a12_1 = v12_1.m * v12_1.m;
  const mid12_1 = 2 * v12_1.m * b12_1;
  const c12_1 = b12_1 * b12_1;
  const q12_1Correct = `${a12_1}|${mid12_1}|${c12_1}`;
  const q12_1Distractors = [
    `${v12_1.m}|${mid12_1}|${c12_1}`,
    `${a12_1}|${v12_1.m * b12_1}|${c12_1}`,
    `${a12_1}|${mid12_1}|${b12_1 * 2}`,
    `${a12_1}|${-mid12_1}|${c12_1}`
  ];
  items.push({
    id: 11,
    category: 'exercise',
    chapterTag: isEn ? 'Ch. 12 • Square of a Sum' : 'Κεφ. 12 • Τετράγωνο Αθροίσματος',
    title: isEn ? 'Expanding (m·x ＋ b)²' : 'Ανάπτυγμα του (m·x ＋ b)²',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expand the square of a sum:' : 'Αναπτύξτε το τετράγωνο αθροίσματος:'}</span>
        <Pow base={`(${v12_1.m} · x ＋ ${b12_1})`} exp="2" className="font-mono font-bold" />
      </span>
    ),
    type: 'mcq',
    correct: q12_1Correct,
    options: buildFourUniqueOptions(q12_1Correct, q12_1Distractors, s10),
    renderOption: (opt) => {
      const [aa, bb, cc] = opt.split('|').map(Number);
      return <QuadraticExpr a={aa} b={bb} c={cc} />;
    },
    tableData: [
      {
        label: isEn ? 'Identity terms' : 'Όροι ταυτότητας',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <Pow base={`(${v12_1.m} · x)`} exp="2" />
            <span className="whitespace-nowrap">{`＋ 2 · (${v12_1.m} · x) · ${b12_1}`}</span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>＋</span>
              <Pow base={b12_1} exp="2" />
            </span>
          </span>
        )
      },
      {
        label: isEn ? 'Final expansion' : 'Τελικό ανάπτυγμα',
        details: <QuadraticExpr a={a12_1} b={mid12_1} c={c12_1} />
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Result:' : 'Αποτέλεσμα:'}</span>
        <span className="font-mono font-bold">
          <QuadraticExpr a={a12_1} b={mid12_1} c={c12_1} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // 12. Άσκηση Κεφ. 12 (10 εκδοχές × μετατόπιση)
  const s11 = seeds[11] ?? 11;
  const v12_2 = POOL_CH12_EX2[s11 % POOL_CH12_EX2.length];
  const b12_2 = v12_2.b + (Math.floor(s11 / 10) % 4);
  const ans12_2 = 2 * v12_2.a + 2 * b12_2;
  items.push({
    id: 12,
    category: 'exercise',
    chapterTag: isEn ? 'Ch. 12 • Square of a Sum' : 'Κεφ. 12 • Τετράγωνο Αθροίσματος',
    title: isEn ? 'Sum of Two Squares of Sums' : 'Άθροισμα Δύο Τετραγώνων Αθροίσματος',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'In the simplified form of' : 'Στην ανηγμένη μορφή της παράστασης'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <Pow base={`(x ＋ ${v12_2.a})`} exp="2" />
          <span>＋</span>
          <Pow base={`(x ＋ ${b12_2})`} exp="2" />
        </span>
        <span>
          {isEn
            ? ', what is the coefficient of x?'
            : ', ποιος είναι ο συντελεστής του x;'}
        </span>
      </span>
    ),
    type: 'input',
    correct: ans12_2,
    tableData: [
      {
        label: isEn ? '1st middle term' : 'Μεσαίος όρος 1ου',
        details: <span className="whitespace-nowrap">{`2 · x · ${v12_2.a} ＝ ${2 * v12_2.a} · x`}</span>
      },
      {
        label: isEn ? '2nd middle term' : 'Μεσαίος όρος 2ου',
        details: <span className="whitespace-nowrap">{`2 · x · ${b12_2} ＝ ${2 * b12_2} · x`}</span>
      },
      {
        label: isEn ? 'Total x coefficient' : 'Συνολικός συντελεστής x',
        details: <span className="whitespace-nowrap">{`${2 * v12_2.a} ＋ ${2 * b12_2} ＝ ${ans12_2}`}</span>
      }
    ],
    explanation: isEn
      ? `Adding the two middle terms gives ${2 * v12_2.a} · x ＋ ${2 * b12_2} · x ＝ ${ans12_2} · x.`
      : `Προσθέτοντας τους δύο μεσαίους όρους προκύπτει ${2 * v12_2.a} · x ＋ ${2 * b12_2} · x ＝ ${ans12_2} · x.`
  });

  // 13. Άσκηση Κεφ. 13 (10 εκδοχές × μετατόπιση b)
  const s12 = seeds[12] ?? 12;
  const v13_1 = POOL_CH13_EX1[s12 % POOL_CH13_EX1.length];
  const b13_1 = v13_1.b + (Math.floor(s12 / 10) % 4);
  const a13_1 = v13_1.m * v13_1.m;
  const mid13_1 = -2 * v13_1.m * b13_1;
  const c13_1 = b13_1 * b13_1;
  const q13_1Correct = `${a13_1}|${mid13_1}|${c13_1}`;
  const q13_1Distractors = [
    `${a13_1}|${-mid13_1}|${c13_1}`,
    `${a13_1}|${mid13_1}|${-c13_1}`,
    `${v13_1.m}|${mid13_1}|${c13_1}`,
    `${a13_1}|${-v13_1.m * b13_1}|${c13_1}`
  ];
  items.push({
    id: 13,
    category: 'exercise',
    chapterTag: isEn ? 'Ch. 13 • Square of a Difference' : 'Κεφ. 13 • Τετράγωνο Διαφοράς',
    title: isEn ? 'Expanding (m·x － b)²' : 'Ανάπτυγμα του (m·x － b)²',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expand the square of a difference:' : 'Αναπτύξτε το τετράγωνο διαφοράς:'}</span>
        <Pow base={`(${v13_1.m} · x － ${b13_1})`} exp="2" className="font-mono font-bold" />
      </span>
    ),
    type: 'mcq',
    correct: q13_1Correct,
    options: buildFourUniqueOptions(q13_1Correct, q13_1Distractors, s12),
    renderOption: (opt) => {
      const [aa, bb, cc] = opt.split('|').map(Number);
      return <QuadraticExpr a={aa} b={bb} c={cc} />;
    },
    tableData: [
      {
        label: isEn ? 'Identity terms' : 'Όροι ταυτότητας',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <Pow base={`(${v13_1.m} · x)`} exp="2" />
            <span className="whitespace-nowrap">{`－ 2 · (${v13_1.m} · x) · ${b13_1}`}</span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>＋</span>
              <Pow base={b13_1} exp="2" />
            </span>
          </span>
        )
      },
      {
        label: isEn ? 'Final expansion' : 'Τελικό ανάπτυγμα',
        details: <QuadraticExpr a={a13_1} b={mid13_1} c={c13_1} />
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Result:' : 'Αποτέλεσμα:'}</span>
        <span className="font-mono font-bold">
          <QuadraticExpr a={a13_1} b={mid13_1} c={c13_1} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // 14. Άσκηση Κεφ. 13 (10 εκδοχές × μετατόπιση)
  const s13 = seeds[13] ?? 13;
  const v13_2 = POOL_CH13_EX2[s13 % POOL_CH13_EX2.length];
  const b13_2 = v13_2.b + (Math.floor(s13 / 10) % 4);
  const ans13_2 = 2 * v13_2.a + 2 * b13_2;
  items.push({
    id: 14,
    category: 'exercise',
    chapterTag: isEn ? 'Ch. 13 • Square of a Difference' : 'Κεφ. 13 • Τετράγωνο Διαφοράς',
    title: isEn ? 'Difference of Square of Sum and Square of Difference' : 'Διαφορά (x ＋ a)² － (x － b)²',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Simplify' : 'Απλοποιήστε την παράσταση'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <Pow base={`(x ＋ ${v13_2.a})`} exp="2" />
          <span>－</span>
          <Pow base={`(x － ${b13_2})`} exp="2" />
        </span>
        <span>
          {isEn
            ? 'and find the coefficient of x.'
            : 'και βρείτε τον συντελεστή του x.'}
        </span>
      </span>
    ),
    type: 'input',
    correct: ans13_2,
    tableData: [
      {
        label: isEn ? '1st expansion' : 'Ανάπτυγμα 1ου',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <Pow base="x" exp="2" />
            <span className="whitespace-nowrap">{`＋ ${2 * v13_2.a} · x ＋ ${v13_2.a * v13_2.a}`}</span>
          </span>
        )
      },
      {
        label: isEn ? 'Subtract 2nd expansion' : 'Αφαίρεση 2ου',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`－ (－${2 * b13_2} · x)`}</span>
            <span className="whitespace-nowrap">{`⇒ ${2 * v13_2.a} ＋ ${2 * b13_2} ＝ ${ans13_2}`}</span>
          </span>
        )
      }
    ],
    explanation: isEn
      ? `Notice the double minus on the x term: ${2 * v13_2.a} · x － (－${2 * b13_2} · x) ＝ ${ans13_2} · x.`
      : `Προσέχουμε το διπλό πλην στον όρο του x: ${2 * v13_2.a} · x － (－${2 * b13_2} · x) ＝ ${ans13_2} · x.`
  });

  // 15. Άσκηση Κεφ. 14 (10 εκδοχές × μετατόπιση b)
  const s14 = seeds[14] ?? 14;
  const v14_1 = POOL_CH14_EX1[s14 % POOL_CH14_EX1.length];
  const b14_1 = v14_1.b + (Math.floor(s14 / 10) % 4);
  const a14_1 = v14_1.m * v14_1.m;
  const c14_1 = -(b14_1 * b14_1);
  const q14_1Correct = `${a14_1}|0|${c14_1}`;
  const q14_1Distractors = [
    `${a14_1}|0|${-c14_1}`,
    `${v14_1.m}|0|${c14_1}`,
    `${a14_1}|${-2 * v14_1.m * b14_1}|${c14_1}`,
    `${v14_1.m}|0|${-c14_1}`
  ];
  items.push({
    id: 15,
    category: 'exercise',
    chapterTag: isEn ? 'Ch. 14 • Sum & Difference Product' : 'Κεφ. 14 • Γινόμενο Αθροίσματος επί Διαφορά',
    title: isEn ? 'Expanding (m·x ＋ b) · (m·x － b)' : 'Ανάπτυγμα του (m·x ＋ b) · (m·x － b)',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Calculate the product:' : 'Υπολογίστε το γινόμενο:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`(${v14_1.m} · x ＋ ${b14_1})`}</span>
          <span>·</span>
          <span className="whitespace-nowrap">{`(${v14_1.m} · x － ${b14_1})`}</span>
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q14_1Correct,
    options: buildFourUniqueOptions(q14_1Correct, q14_1Distractors, s14),
    renderOption: (opt) => {
      const [aa, bb, cc] = opt.split('|').map(Number);
      return <QuadraticExpr a={aa} b={bb} c={cc} />;
    },
    tableData: [
      {
        label: isEn ? 'Difference of squares' : 'Διαφορά τετραγώνων',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <Pow base={`(${v14_1.m} · x)`} exp="2" />
            <span>－</span>
            <Pow base={b14_1} exp="2" />
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>{`＝ ${a14_1} ·`}</span>
              <Pow base="x" exp="2" />
              <span>{`－ ${b14_1 * b14_1}`}</span>
            </span>
          </span>
        )
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Result:' : 'Αποτέλεσμα:'}</span>
        <span className="font-mono font-bold">
          <QuadraticExpr a={a14_1} b={0} c={c14_1} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // 16. Άσκηση Κεφ. 14 (10 εκδοχές × μετατόπιση)
  const s15 = seeds[15] ?? 15;
  const v14_2 = POOL_CH14_EX2[s15 % POOL_CH14_EX2.length];
  const b14_2 = v14_2.b + (Math.floor(s15 / 10) % 4);
  const ans14_2 = v14_2.a * v14_2.a + b14_2 * b14_2;
  items.push({
    id: 16,
    category: 'exercise',
    chapterTag: isEn ? 'Ch. 14 • Sum & Difference Product' : 'Κεφ. 14 • Γινόμενο Αθροίσματος επί Διαφορά',
    title: isEn ? 'Combining Two Identities' : 'Συνδυασμός Δύο Ταυτοτήτων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Simplify' : 'Απλοποιήστε την παράσταση'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <Pow base={`(x ＋ ${v14_2.a})`} exp="2" />
          <span>－</span>
          <span className="whitespace-nowrap">{`(x ＋ ${b14_2})`}</span>
          <span>·</span>
          <span className="whitespace-nowrap">{`(x － ${b14_2})`}</span>
        </span>
        <span>
          {isEn
            ? 'and find the constant term.'
            : 'και βρείτε τον σταθερό όρο.'}
        </span>
      </span>
    ),
    type: 'input',
    correct: ans14_2,
    tableData: [
      {
        label: isEn ? 'Expand both identities' : 'Ανάπτυγμα ταυτοτήτων',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`(x² ＋ ${2 * v14_2.a} · x ＋ ${v14_2.a * v14_2.a})`}</span>
            <span className="whitespace-nowrap">{`－ (x² － ${b14_2 * b14_2})`}</span>
          </span>
        )
      },
      {
        label: isEn ? 'Constant term' : 'Σταθερός όρος',
        details: <span className="whitespace-nowrap">{`${v14_2.a * v14_2.a} － (－${b14_2 * b14_2}) ＝ ${ans14_2}`}</span>
      }
    ],
    explanation: isEn
      ? `The constant term is ${v14_2.a * v14_2.a} － (－${b14_2 * b14_2}) ＝ ${ans14_2}.`
      : `Ο σταθερός όρος είναι ${v14_2.a * v14_2.a} － (－${b14_2 * b14_2}) ＝ ${ans14_2}.`
  });

  // 17. Πρόβλημα Κεφ. 07 (10 εκδοχές × κλιμάκωση)
  const s16 = seeds[16] ?? 16;
  const p7 = POOL_PROB_CH07[s16 % POOL_PROB_CH07.length];
  const scP7 = 1 + (Math.floor(s16 / 10) % 2);
  const c1_P7 = p7.c1 * scP7;
  const prodCoef7 = c1_P7 * p7.c2;
  const prodEx7 = p7.ex1 + p7.ex2;
  const prodEy7 = p7.ey1 + p7.ey2;
  const ansP7 = prodCoef7 * Math.pow(p7.x, prodEx7) * Math.pow(p7.y, prodEy7);
  items.push({
    id: 17,
    category: 'problem',
    chapterTag: isEn ? 'Problem • Ch. 07' : 'Πρόβλημα • Κεφ. 07',
    title: isEn ? 'Product of Monomials & Evaluation' : 'Γινόμενο Μονωνύμων & Αριθμητική Τιμή',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Form the product M(x, y) ＝' : 'Σχηματίστε το γινόμενο M(x, y) ＝'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`(${formatSigned(c1_P7)} ·`}</span>
            <Pow base="x" exp={p7.ex1} />
            <span>·</span>
            <Pow base="y" exp={p7.ey1} />
            <span>)</span>
          </span>
          <span>·</span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`(${formatSigned(p7.c2)} ·`}</span>
            <Pow base="x" exp={p7.ex2} />
            <span>·</span>
            <Pow base="y" exp={p7.ey2} />
            <span>)</span>
          </span>
        </span>
        <span className="whitespace-nowrap font-mono font-bold">
          {isEn
            ? `and find M(${formatSigned(p7.x)}, ${formatSigned(p7.y)}).`
            : `και υπολογίστε την τιμή M(${formatSigned(p7.x)}, ${formatSigned(p7.y)}).`}
        </span>
      </span>
    ),
    type: 'input',
    correct: ansP7,
    tableData: [
      {
        label: isEn ? 'Product monomial' : 'Μονώνυμο γινομένου',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${formatSigned(prodCoef7)} ·`}</span>
            <Pow base="x" exp={prodEx7} />
            <span>·</span>
            <Pow base="y" exp={prodEy7} />
          </span>
        )
      },
      {
        label: isEn ? 'Numerical evaluation' : 'Αριθμητικός υπολογισμός',
        details: (
          <span className="whitespace-nowrap">
            {`${formatSigned(prodCoef7)} · (${formatSigned(Math.pow(p7.x, prodEx7))}) · (${formatSigned(Math.pow(p7.y, prodEy7))}) ＝ ${formatSigned(ansP7)}`}
          </span>
        )
      }
    ],
    explanation: isEn
      ? `The product monomial is ${formatSigned(prodCoef7)} · x^${prodEx7} · y^${prodEy7}, which evaluates to ${formatSigned(ansP7)}.`
      : `Το μονώνυμο του γινομένου είναι ${formatSigned(prodCoef7)} · x^${prodEx7} · y^${prodEy7} και η τιμή του είναι ${formatSigned(ansP7)}.`
  });

  // 18. Πρόβλημα Κεφ. 08 (10 εκδοχές × μετατόπιση c)
  const s17 = seeds[17] ?? 17;
  const p8 = POOL_PROB_CH08[s17 % POOL_PROB_CH08.length];
  const cP8 = p8.c + ((Math.floor(s17 / 10) % 5) - 2);
  const ansP8 = p8.a * (p8.x * p8.x) + p8.b * p8.x + cP8;
  items.push({
    id: 18,
    category: 'problem',
    chapterTag: isEn ? 'Problem • Ch. 08' : 'Πρόβλημα • Κεφ. 08',
    title: isEn ? 'Polynomial Model Evaluation' : 'Πρόβλημα Τιμής Πολυωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'A quantity is modeled by' : 'Ένα μέγεθος περιγράφεται από το πολυώνυμο'}</span>
        <span className="font-mono font-bold">
          P(x) ＝ <QuadraticExpr a={p8.a} b={p8.b} c={cP8} />.
        </span>
        <span>
          {isEn
            ? `Calculate P(${formatSigned(p8.x)}).`
            : `Υπολογίστε την τιμή P(${formatSigned(p8.x)}).`}
        </span>
      </span>
    ),
    type: 'input',
    correct: ansP8,
    tableData: [
      {
        label: isEn ? 'Substitution' : 'Αντικατάσταση',
        details: (
          <span className="whitespace-nowrap">
            {`${p8.a} · (${p8.x * p8.x}) ${formatMidSigned(p8.b * p8.x)} ${formatMidSigned(cP8)}`}
          </span>
        )
      },
      {
        label: isEn ? 'Result' : 'Αποτέλεσμα',
        details: <span className="whitespace-nowrap">{`P(${formatSigned(p8.x)}) ＝ ${formatSigned(ansP8)}`}</span>
      }
    ],
    explanation: isEn
      ? `Evaluating P(${formatSigned(p8.x)}) gives ${formatSigned(ansP8)}.`
      : `Υπολογίζοντας το P(${formatSigned(p8.x)}) προκύπτει ${formatSigned(ansP8)}.`
  });

  // 19. Πρόβλημα Κεφ. 09 (10 εκδοχές × μετατόπιση x)
  const s18 = seeds[18] ?? 18;
  const p9 = POOL_PROB_CH09[s18 % POOL_PROB_CH09.length];
  const xP9 = p9.x + (Math.floor(s18 / 10) % 3); // +0..2
  const perA9 = p9.s1a + p9.s2a + p9.s3a;
  const perB9 = p9.s1b + p9.s2b + p9.s3b;
  const ansP9 = perA9 * xP9 + perB9;
  items.push({
    id: 19,
    category: 'problem',
    chapterTag: isEn ? 'Problem • Ch. 09' : 'Πρόβλημα • Κεφ. 09',
    title: isEn ? 'Triangle Perimeter & Evaluation' : 'Περίμετρος Τριγώνου & Τιμή',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'A triangle has sides' : 'Ένα τρίγωνο έχει πλευρές'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${p9.s1a} · x ${formatMidSigned(p9.s1b)}`}</span>
        <span>,</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${p9.s2a} · x ${formatMidSigned(p9.s2b)}`}</span>
        <span>{isEn ? 'and' : 'και'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${p9.s3a} · x ${formatMidSigned(p9.s3b)}`}</span>
        <span>
          {isEn
            ? `. Find its perimeter in meters when x ＝ ${xP9}.`
            : `. Βρείτε την περίμετρό του σε μέτρα όταν x ＝ ${xP9}.`}
        </span>
      </span>
    ),
    type: 'input',
    unit: isEn ? 'm' : 'μ.',
    correct: ansP9,
    tableData: [
      {
        label: isEn ? 'Perimeter polynomial' : 'Πολυώνυμο περιμέτρου',
        details: <span className="whitespace-nowrap">{`Π(x) ＝ ${perA9} · x ${formatMidSigned(perB9)}`}</span>
      },
      {
        label: isEn ? `Evaluate at x ＝ ${xP9}` : `Τιμή για x ＝ ${xP9}`,
        details: <span className="whitespace-nowrap">{`Π(${xP9}) ＝ ${perA9} · ${xP9} ${formatMidSigned(perB9)} ＝ ${ansP9}`}</span>
      }
    ],
    explanation: isEn
      ? `Perimeter polynomial is Π(x) ＝ ${perA9} · x ${formatMidSigned(perB9)}, so Π(${xP9}) ＝ ${ansP9} m.`
      : `Το πολυώνυμο της περιμέτρου είναι Π(x) ＝ ${perA9} · x ${formatMidSigned(perB9)}, άρα Π(${xP9}) ＝ ${ansP9} μ.`
  });

  // 20. Πρόβλημα Κεφ. 10 (10 εκδοχές × μετατόπιση x)
  const s19 = seeds[19] ?? 19;
  const p10 = POOL_PROB_CH10[s19 % POOL_PROB_CH10.length];
  const xP10 = p10.x + (Math.floor(s19 / 10) % 3);
  const remA10 = p10.pA - (p10.s1a + p10.s2a);
  const remB10 = p10.pB - (p10.s1b + p10.s2b);
  const ansP10 = remA10 * xP10 + remB10;
  items.push({
    id: 20,
    category: 'problem',
    chapterTag: isEn ? 'Problem • Ch. 10' : 'Πρόβλημα • Κεφ. 10',
    title: isEn ? 'Unknown Side Length via Subtraction' : 'Άγνωστη Πλευρά Τριγώνου με Αφαίρεση',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'A triangle has perimeter' : 'Ένα τρίγωνο έχει περίμετρο'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`Π(x) ＝ ${p10.pA} · x ＋ ${p10.pB}`}</span>
        <span>{isEn ? 'and two sides' : 'και δύο πλευρές'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${p10.s1a} · x ＋ ${p10.s1b}`}</span>
        <span>{isEn ? 'and' : 'και'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${p10.s2a} · x ＋ ${p10.s2b}`}</span>
        <span>
          {isEn
            ? `. Find the length of the third side in meters when x ＝ ${xP10}.`
            : `. Βρείτε το μήκος της τρίτης πλευράς σε μέτρα όταν x ＝ ${xP10}.`}
        </span>
      </span>
    ),
    type: 'input',
    unit: isEn ? 'm' : 'μ.',
    correct: ansP10,
    tableData: [
      {
        label: isEn ? 'Third side γ(x)' : 'Τρίτη πλευρά γ(x)',
        details: <span className="whitespace-nowrap">{`γ(x) ＝ ${remA10} · x ${formatMidSigned(remB10)}`}</span>
      },
      {
        label: isEn ? `Evaluate at x ＝ ${xP10}` : `Τιμή για x ＝ ${xP10}`,
        details: <span className="whitespace-nowrap">{`γ(${xP10}) ＝ ${remA10} · ${xP10} ${formatMidSigned(remB10)} ＝ ${ansP10}`}</span>
      }
    ],
    explanation: isEn
      ? `Subtracting the two sides gives γ(x) ＝ ${remA10} · x ${formatMidSigned(remB10)}, so γ(${xP10}) ＝ ${ansP10} m.`
      : `Αφαιρώντας τις δύο πλευρές προκύπτει γ(x) ＝ ${remA10} · x ${formatMidSigned(remB10)}, άρα γ(${xP10}) ＝ ${ansP10} μ.`
  });

  // 21. Πρόβλημα Κεφ. 11 (10 εκδοχές × μετατόπιση x)
  const s20 = seeds[20] ?? 20;
  const p11 = POOL_PROB_CH11[s20 % POOL_PROB_CH11.length];
  const xP11 = p11.x + (Math.floor(s20 / 10) % 3);
  const ansP11 = (p11.m * xP11 + p11.a) * (p11.n * xP11 + p11.b);
  items.push({
    id: 21,
    category: 'problem',
    chapterTag: isEn ? 'Problem • Ch. 11' : 'Πρόβλημα • Κεφ. 11',
    title: isEn ? 'Rectangle Area Problem' : 'Πρόβλημα Εμβαδού Ορθογωνίου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'A rectangle has length' : 'Ένα ορθογώνιο έχει μήκος'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${p11.m} · x ${formatMidSigned(p11.a)}`}</span>
        <span>{isEn ? 'and width' : 'και πλάτος'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${p11.n} · x ${formatMidSigned(p11.b)}`}</span>
        <span>
          {isEn
            ? `. Find its area in sq. m. when x ＝ ${xP11}.`
            : `. Βρείτε το εμβαδόν του σε τ.μ. όταν x ＝ ${xP11}.`}
        </span>
      </span>
    ),
    type: 'input',
    unit: isEn ? 'sq. m.' : 'τ.μ.',
    correct: ansP11,
    tableData: [
      {
        label: isEn ? 'Dimensions at x' : 'Διαστάσεις στο x',
        details: <span className="whitespace-nowrap">{`L ＝ ${p11.m * xP11 + p11.a}, W ＝ ${p11.n * xP11 + p11.b}`}</span>
      },
      {
        label: isEn ? 'Area E ＝ L · W' : 'Εμβαδόν E ＝ L · W',
        details: <span className="whitespace-nowrap">{`${p11.m * xP11 + p11.a} · ${p11.n * xP11 + p11.b} ＝ ${ansP11}`}</span>
      }
    ],
    explanation: isEn
      ? `For x ＝ ${xP11}, dimensions are ${p11.m * xP11 + p11.a} and ${p11.n * xP11 + p11.b}, giving area ${ansP11} sq. m.`
      : `Για x ＝ ${xP11}, οι διαστάσεις είναι ${p11.m * xP11 + p11.a} και ${p11.n * xP11 + p11.b}, οπότε το εμβαδόν είναι ${ansP11} τ.μ.`
  });

  // 22. Πρόβλημα Κεφ. 12 (10 εκδοχές × μετατόπιση x)
  const s21 = seeds[21] ?? 21;
  const p12 = POOL_PROB_CH12[s21 % POOL_PROB_CH12.length];
  const xP12 = p12.x + (Math.floor(s21 / 10) % 4);
  const ansP12 = 2 * p12.k * xP12 + p12.k * p12.k;
  items.push({
    id: 22,
    category: 'problem',
    chapterTag: isEn ? 'Problem • Ch. 12' : 'Πρόβλημα • Κεφ. 12',
    title: isEn ? 'Square Area Increase' : 'Αύξηση Εμβαδού Τετραγώνου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>
          {isEn
            ? `Each side of a square of side x meters is increased by ${p12.k} meters. By how many sq. m. does its area increase when x ＝ ${xP12}?`
            : `Κάθε πλευρά ενός τετραγώνου πλευράς x μέτρων αυξάνεται κατά ${p12.k} μέτρα. Κατά πόσα τ.μ. αυξάνεται το εμβαδόν του όταν x ＝ ${xP12};`}
        </span>
      </span>
    ),
    type: 'input',
    unit: isEn ? 'sq. m.' : 'τ.μ.',
    correct: ansP12,
    tableData: [
      {
        label: isEn ? 'Area difference' : 'Διαφορά εμβαδών',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <Pow base={`(x ＋ ${p12.k})`} exp="2" />
            <span>－</span>
            <Pow base="x" exp="2" />
            <span className="whitespace-nowrap">{`＝ ${2 * p12.k} · x ＋ ${p12.k * p12.k}`}</span>
          </span>
        )
      },
      {
        label: isEn ? `Evaluate at x ＝ ${xP12}` : `Τιμή για x ＝ ${xP12}`,
        details: <span className="whitespace-nowrap">{`${2 * p12.k} · ${xP12} ＋ ${p12.k * p12.k} ＝ ${ansP12}`}</span>
      }
    ],
    explanation: isEn
      ? `Area increase is (x ＋ ${p12.k})² － x² ＝ ${2 * p12.k} · x ＋ ${p12.k * p12.k} ＝ ${ansP12} sq. m.`
      : `Η αύξηση εμβαδού είναι (x ＋ ${p12.k})² － x² ＝ ${2 * p12.k} · x ＋ ${p12.k * p12.k} ＝ ${ansP12} τ.μ.`
  });

  // 23. Πρόβλημα Κεφ. 13 (10 εκδοχές × μετατόπιση x)
  const s22 = seeds[22] ?? 22;
  const p13 = POOL_PROB_CH13[s22 % POOL_PROB_CH13.length];
  const xP13 = p13.x + (Math.floor(s22 / 10) % 4);
  const ansP13 = 2 * p13.k * xP13 - p13.k * p13.k;
  items.push({
    id: 23,
    category: 'problem',
    chapterTag: isEn ? 'Problem • Ch. 13' : 'Πρόβλημα • Κεφ. 13',
    title: isEn ? 'Square Area Reduction' : 'Μείωση Εμβαδού Τετραγώνου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>
          {isEn
            ? `From each side of a square of side x meters (x ＞ ${p13.k}), we remove ${p13.k} meters. By how many sq. m. does its area decrease when x ＝ ${xP13}?`
            : `Από κάθε πλευρά ενός τετραγώνου πλευράς x μέτρων (x ＞ ${p13.k}) αφαιρούμε ${p13.k} μέτρα. Κατά πόσα τ.μ. μειώνεται το εμβαδόν του όταν x ＝ ${xP13};`}
        </span>
      </span>
    ),
    type: 'input',
    unit: isEn ? 'sq. m.' : 'τ.μ.',
    correct: ansP13,
    tableData: [
      {
        label: isEn ? 'Area decrease' : 'Μείωση εμβαδού',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <Pow base="x" exp="2" />
            <span>－</span>
            <Pow base={`(x － ${p13.k})`} exp="2" />
            <span className="whitespace-nowrap">{`＝ ${2 * p13.k} · x － ${p13.k * p13.k}`}</span>
          </span>
        )
      },
      {
        label: isEn ? `Evaluate at x ＝ ${xP13}` : `Τιμή για x ＝ ${xP13}`,
        details: <span className="whitespace-nowrap">{`${2 * p13.k} · ${xP13} － ${p13.k * p13.k} ＝ ${ansP13}`}</span>
      }
    ],
    explanation: isEn
      ? `Area decrease is x² － (x － ${p13.k})² ＝ ${2 * p13.k} · x － ${p13.k * p13.k} ＝ ${ansP13} sq. m.`
      : `Η μείωση εμβαδού είναι x² － (x － ${p13.k})² ＝ ${2 * p13.k} · x － ${p13.k * p13.k} ＝ ${ansP13} τ.μ.`
  });

  // 24. Πρόβλημα Κεφ. 14 (10 εκδοχές × μετατόπιση x)
  const s23 = seeds[23] ?? 23;
  const p14 = POOL_PROB_CH14[s23 % POOL_PROB_CH14.length];
  const xP14 = p14.x + (Math.floor(s23 / 10) % 4);
  const ansP14 = xP14 * xP14 - p14.k * p14.k;
  items.push({
    id: 24,
    category: 'problem',
    chapterTag: isEn ? 'Problem • Ch. 14' : 'Πρόβλημα • Κεφ. 14',
    title: isEn ? 'Reshaping a Square into a Rectangle' : 'Μετατροπή Τετραγώνου σε Ορθογώνιο',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>
          {isEn
            ? `A square of side x meters has its length increased by ${p14.k} meters and its width decreased by ${p14.k} meters. Find the new rectangle's area in sq. m. when x ＝ ${xP14}.`
            : `Σε ένα τετράγωνο πλευράς x μέτρων αυξάνουμε το μήκος κατά ${p14.k} μέτρα και μειώνουμε το πλάτος κατά ${p14.k} μέτρα. Βρείτε το εμβαδόν του νέου ορθογωνίου σε τ.μ. όταν x ＝ ${xP14}.`}
        </span>
      </span>
    ),
    type: 'input',
    unit: isEn ? 'sq. m.' : 'τ.μ.',
    correct: ansP14,
    tableData: [
      {
        label: isEn ? 'Rectangle area' : 'Εμβαδόν ορθογωνίου',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`(x ＋ ${p14.k}) · (x － ${p14.k})`}</span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>＝</span>
              <Pow base="x" exp="2" />
              <span>{`－ ${p14.k * p14.k}`}</span>
            </span>
          </span>
        )
      },
      {
        label: isEn ? `Evaluate at x ＝ ${xP14}` : `Τιμή για x ＝ ${xP14}`,
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Pow base={xP14} exp="2" />
            <span>{`－ ${p14.k * p14.k} ＝ ${ansP14}`}</span>
          </span>
        )
      }
    ],
    explanation: isEn
      ? `Area is (x ＋ ${p14.k})(x － ${p14.k}) ＝ x² － ${p14.k * p14.k} ＝ ${ansP14} sq. m.`
      : `Το εμβαδόν είναι (x ＋ ${p14.k})(x － ${p14.k}) ＝ x² － ${p14.k * p14.k} ＝ ${ansP14} τ.μ.`
  });

  return items;
}

export default function Epanalipsi2Exercises() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/16-epanalipsi-2`;

  const [seeds, setSeeds] = useState(Array.from({ length: 24 }, (_, idx) => idx));
  const [userAnswers, setUserAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    setSeeds((prev) => generateNextSeeds(prev, 24));
  }, []);

  const loadNewSet = useCallback(() => {
    setSeeds((prev) => generateNextSeeds(prev, 24));
    setUserAnswers({});
    setSubmitted(false);
    setScore(0);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const allItems = buildAllItemsFromSeeds(seeds, isEn, t);
  const exercisesList = allItems.filter((item) => item.category === 'exercise');
  const problemsList = allItems.filter((item) => item.category === 'problem');
  const sampleItems = buildAllItemsFromSeeds(Array.from({ length: 24 }, (_, idx) => idx), isEn, t);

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
        hasPart: sampleItems.map((sq, idx) => {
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
    allItems.forEach((q) => {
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

  const renderItemCard = (q, displayNum) => {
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
              {displayNum}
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
  };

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
                {score} / {allItems.length} ({Math.round((score / allItems.length) * 100)}%)
              </span>
            </h2>
            <p className="text-slate-600 text-xs sm:text-base max-w-xl mx-auto mb-4 break-words [overflow-wrap:anywhere]">
              {score >= 19 ? t.feedbackHigh : score >= 12 ? t.feedbackMid : t.feedbackLow}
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

        {/* Section A: 16 Exercises */}
        <div className="flex items-center gap-3 mb-4">
          <span className="w-2.5 sm:w-3 h-6 sm:h-8 bg-indigo-600 rounded-full shrink-0" />
          <h2 className="text-lg sm:text-2xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
            {t.secExercisesTitle}
          </h2>
        </div>

        <div className="space-y-4 sm:space-y-6 mb-10 min-w-0">
          {exercisesList.map((q, idx) => renderItemCard(q, idx + 1))}
        </div>

        {/* Section B: 8 Problems */}
        <div className="flex items-center gap-3 mb-4">
          <span className="w-2.5 sm:w-3 h-6 sm:h-8 bg-emerald-600 rounded-full shrink-0" />
          <h2 className="text-lg sm:text-2xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
            {t.secProblemsTitle}
          </h2>
        </div>

        <div className="space-y-4 sm:space-y-6 min-w-0">
          {problemsList.map((q, idx) => renderItemCard(q, 17 + idx))}
        </div>

        {/* Sticky Bottom Score Bar */}
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 text-white px-3 sm:px-6 py-2.5 sm:py-3.5 shadow-2xl">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4 min-w-0">
            <div className="min-w-0 flex-1">
              {!submitted ? (
                <div className="text-[11px] sm:text-sm font-bold text-slate-300 truncate">
                  {toCleanUppercase(t.footerAnswered)}:{' '}
                  <span className="text-indigo-400 font-black">{answeredCount}</span> / {allItems.length}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-3 text-[11px] sm:text-sm font-black">
                  <span className="text-emerald-400 whitespace-nowrap">
                    {toCleanUppercase(t.footerScore)}: {score} / {allItems.length}
                  </span>
                  <span className="hidden sm:inline text-slate-500">|</span>
                  <span className="text-indigo-300 whitespace-nowrap">
                    {Math.round((score / allItems.length) * 100)}%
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