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
    pageTitle: "Ασκήσεις: Αφαίρεση Πολυωνύμων | Γ' Γυμνασίου",
    pageDesc: "Διαδραστικές ασκήσεις και προβλήματα στην αφαίρεση πολυωνύμων για τη Γ' Γυμνασίου με δεξαμενές εκδοχών, αναλυτικές πράξεις και βαθμολόγηση.",
    backNav: "Θεωρία Κεφ. 10",
    navTheoryBtn: "ΘΕΩΡΙΑ",
    headerBadge: "ΑΣΚΗΣΕΙΣ • ΚΕΦΑΛΑΙΟ 10 • Γ' ΓΥΜΝΑΣΙΟΥ",
    headerTitle: "Αφαίρεση Πολυωνύμων: Εξάσκηση & Προβλήματα",
    headerDesc: "10 δυναμικές ερωτήσεις και προβλήματα από δεξαμενές πολλαπλών εκδοχών. Απαντήστε και πατήστε «Έλεγχος».",
    btnNewSet: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    resultTitle: "Αποτέλεσμα:",
    feedbackHigh: "Εξαιρετική επίδοση! Κατανοείτε σε βάθος την αφαίρεση πολυωνύμων, το αντίθετο πολυώνυμο και την αλλαγή προσήμων.",
    feedbackMid: "Πολύ καλή προσπάθεια! Μελετήστε τα αναλυτικά βήματα πράξεων παρακάτω στα σημεία που δυσκολευτήκατε.",
    feedbackLow: "Χρειάζεται λίγη ακόμη εξάσκηση. Δείτε τη θεωρία της αφαίρεσης πολυωνύμων και ξαναδοκιμάστε!",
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
    degreeSuffix: "ος βαθμός",
    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Αφαίρεση Πολυωνύμων",
    breadcrumbExercises: "Ασκήσεις Αφαίρεσης Πολυωνύμων"
  },
  en: {
    pageTitle: "Exercises: Subtraction of Polynomials | Grade 9",
    pageDesc: "Interactive exercises and problems on polynomial subtraction for Grade 9 with multi-variant pools, step-by-step operations, and grading.",
    backNav: "Theory Ch. 10",
    navTheoryBtn: "THEORY",
    headerBadge: "EXERCISES • CHAPTER 10 • GRADE 9",
    headerTitle: "Subtraction of Polynomials: Practice & Problems",
    headerDesc: "10 dynamic questions and problems drawn from multi-variant pools. Answer and click 'Check'.",
    btnNewSet: "NEW EXERCISES",
    resultTitle: "Result:",
    feedbackHigh: "Excellent work! You thoroughly understand polynomial subtraction, opposite polynomials, and sign inversion.",
    feedbackMid: "Good effort! Review the detailed step-by-step operations below for any items you missed.",
    feedbackLow: "Needs a bit more practice. Check the polynomial subtraction theory and try a new set!",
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
    degreeSuffix: "th degree",
    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Subtraction of Polynomials",
    breadcrumbExercises: "Polynomial Subtraction Exercises"
  }
};

// 10 εκδοχές για Q1 (Σωστό / Λάθος - Κανόνες αφαίρεσης πολυωνύμων)
const Q1_VARIANTS = [
  { isTrue: true, mode: 'invertAllSigns' },
  { isTrue: false, mode: 'onlyFirstSign' },
  { isTrue: true, mode: 'addOpposite' },
  { isTrue: false, mode: 'commutativeSub' },
  { isTrue: true, mode: 'equalCancelDeg' },
  { isTrue: false, mode: 'subtractExponents' },
  { isTrue: true, mode: 'doubleMinusPlus' },
  { isTrue: true, mode: 'maxDegreeLe' },
  { isTrue: false, mode: 'samePolyGivesOne' },
  { isTrue: true, mode: 'samePolyGivesZero' }
];

function renderQ1Statement(v, isEn, mult) {
  const k1 = 3 + (mult % 7);
  const k2 = 2 + ((mult * 2) % 7);
  const k3 = 4 + ((mult * 3) % 7);

  if (v.mode === 'invertAllSigns') {
    return isEn
      ? 'When subtracting a polynomial in parentheses, we remove the minus sign and parentheses and invert the signs of ALL terms inside.'
      : 'Όταν αφαιρούμε ένα πολυώνυμο μέσα σε παρένθεση, διαγράφουμε το πλην και την παρένθεση αλλάζοντας τα πρόσημα ΟΛΩΝ των όρων μέσα σε αυτήν.';
  }
  if (v.mode === 'onlyFirstSign') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Removing parentheses in' : 'Απαλείφοντας την παρένθεση στην παράσταση'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${k1 + 2} · x － (${k2} · x － ${k3})`}</span>
        <span>{isEn ? 'gives' : 'προκύπτει'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${k1 + 2} · x － ${k2} · x － ${k3}`}</span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'addOpposite') {
    return isEn
      ? 'Subtracting Q(x) from P(x) is equivalent to adding P(x) to the opposite polynomial －Q(x).'
      : 'Η αφαίρεση P(x) － Q(x) ισοδυναμεί με την πρόσθεση του P(x) με το αντίθετο πολυώνυμο －Q(x).';
  }
  if (v.mode === 'commutativeSub') {
    return isEn
      ? 'Polynomial subtraction is commutative: P(x) － Q(x) ＝ Q(x) － P(x) for all polynomials.'
      : 'Η αφαίρεση πολυωνύμων είναι αντιμεταθετική πράξη: P(x) － Q(x) ＝ Q(x) － P(x) για κάθε πολυώνυμο.';
  }
  if (v.mode === 'equalCancelDeg') {
    return isEn
      ? 'If the highest-degree terms of two polynomials of equal degree are identical, they cancel in subtraction and the degree decreases.'
      : 'Αν οι μεγιστοβάθμιοι όροι δύο πολυωνύμων ίδιου βαθμού είναι ίσοι, στην αφαίρεση αλληλοαναιρούνται και ο βαθμός μικραίνει.';
  }
  if (v.mode === 'subtractExponents') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'In the subtraction' : 'Στην αφαίρεση'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${k1 + k2} ·`}</span>
          <Pow base="x" exp="3" />
          <span>{`－ ${k2} ·`}</span>
          <Pow base="x" exp="2" />
        </span>
        <span>{isEn ? 'the result is' : 'το αποτέλεσμα είναι'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${k1} · x`}</span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'doubleMinusPlus') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The expression' : 'Η παράσταση'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${k1} · x － (－${k2} · x)`}</span>
        <span>{isEn ? 'equals' : 'ισούται με'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${k1 + k2} · x`}</span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'maxDegreeLe') {
    return isEn
      ? 'The degree of P(x) － Q(x) is less than or equal to the greater of the degrees of P(x) and Q(x).'
      : 'Ο βαθμός της διαφοράς P(x) － Q(x) είναι μικρότερος ή ίσος από τον μεγαλύτερο βαθμό των P(x) και Q(x).';
  }
  if (v.mode === 'samePolyGivesOne') {
    return isEn
      ? 'Subtracting a non-zero polynomial from itself gives the constant polynomial 1.'
      : 'Αν αφαιρέσουμε ένα μη μηδενικό πολυώνυμο από τον εαυτό του, προκύπτει το σταθερό πολυώνυμο 1.';
  }
  return isEn
    ? 'Subtracting a polynomial from itself always yields the zero polynomial: P(x) － P(x) ＝ 0.'
    : 'Η διαφορά ενός πολυωνύμου από τον εαυτό του είναι πάντοτε το μηδενικό πολυώνυμο: P(x) － P(x) ＝ 0.';
}

// 10 εκδοχές για Q2 (MCQ - Εύρεση αντίθετου πολυωνύμου -Q(x))
const Q2_VARIANTS = [
  { a: 3, b: -5, c: 4 },
  { a: -2, b: 6, c: -7 },
  { a: 5, b: 4, c: -9 },
  { a: -4, b: -3, c: 8 },
  { a: 6, b: -2, c: -1 },
  { a: -7, b: 5, c: 3 },
  { a: 2, b: -8, c: 6 },
  { a: -3, b: -4, c: -5 },
  { a: 8, b: 1, c: -2 },
  { a: -6, b: 7, c: -4 }
];

// 10 εκδοχές για Q3 (MCQ - Αφαίρεση δύο διωνύμων)
const Q3_VARIANTS = [
  { a1: 6, b1: 5, a2: 2, b2: -3 },
  { a1: 4, b1: -2, a2: 7, b2: 5 },
  { a1: 8, b1: -6, a2: 3, b2: -4 },
  { a1: 5, b1: 3, a2: -2, b2: 6 },
  { a1: 7, b1: -1, a2: 4, b2: -5 },
  { a1: 3, b1: 9, a2: 5, b2: -2 },
  { a1: 9, b1: -4, a2: 2, b2: 3 },
  { a1: -2, b1: 7, a2: -5, b2: 4 },
  { a1: 6, b1: -8, a2: -1, b2: -3 },
  { a1: 10, b1: 2, a2: 4, b2: -7 }
];

// 10 εκδοχές για Q4 (Input - Συντελεστής του x² στη διαφορά P(x) - Q(x))
const Q4_VARIANTS = [
  { a1: 5, b1: 2, c1: 3, a2: -3, b2: 4, c2: 1 },
  { a1: 7, b1: -3, c1: 4, a2: 2, b2: 5, c2: -2 },
  { a1: -4, b1: 6, c1: 1, a2: -9, b2: -2, c2: 5 },
  { a1: 8, b1: 1, c1: -5, a2: -4, b2: 3, c2: 2 },
  { a1: 3, b1: -7, c1: 6, a2: 8, b2: -1, c2: 3 },
  { a1: -2, b1: 4, c1: -3, a2: -7, b2: 2, c2: 4 },
  { a1: 9, b1: -5, c1: 2, a2: 3, b2: -4, c2: -6 },
  { a1: 6, b1: 3, c1: 7, a2: -5, b2: 6, c2: 1 },
  { a1: 4, b1: -2, c1: -8, a2: 9, b2: 1, c2: -3 },
  { a1: 11, b1: 4, c1: 2, a2: -2, b2: -3, c2: 5 }
];

// 10 εκδοχές για Q5 (Input - Συντελεστής του x στη διαφορά P(x) - Q(x))
const Q5_VARIANTS = [
  { a1: 3, b1: 4, c1: 2, a2: 1, b2: -6, c2: 5 },
  { a1: 5, b1: -3, c1: 7, a2: 2, b2: -8, c2: 1 },
  { a1: 2, b1: 7, c1: -4, a2: 4, b2: 9, c2: 3 },
  { a1: 6, b1: -5, c1: 1, a2: 3, b2: 4, c2: -2 },
  { a1: 4, b1: 2, c1: 8, a2: -1, b2: -7, c2: 4 },
  { a1: 7, b1: -6, c1: -3, a2: 5, b2: -2, c2: 6 },
  { a1: 1, b1: 9, c1: 5, a2: 2, b2: 3, c2: -1 },
  { a1: 8, b1: -4, c1: 2, a2: 6, b2: -9, c2: 7 },
  { a1: 3, b1: 5, c1: -6, a2: 1, b2: 8, c2: 2 },
  { a1: 5, b1: -2, c1: 4, a2: 3, b2: -7, c2: -5 }
];

// 10 εκδοχές για Q6 (Input - Σταθερός όρος στη διαφορά P(x) - Q(x))
const Q6_VARIANTS = [
  { a1: 4, b1: 1, c1: 6, a2: 2, b2: 3, c2: -5 },
  { a1: 3, b1: -2, c1: -4, a2: 1, b2: 4, c2: -9 },
  { a1: 5, b1: 3, c1: 8, a2: 4, b2: -1, c2: 11 },
  { a1: 2, b1: 6, c1: -7, a2: 3, b2: 2, c2: 4 },
  { a1: 6, b1: -4, c1: 10, a2: 2, b2: 5, c2: -3 },
  { a1: 1, b1: 5, c1: -2, a2: 4, b2: -3, c2: -8 },
  { a1: 7, b1: -1, c1: 5, a2: 5, b2: 2, c2: 9 },
  { a1: 4, b1: 3, c1: -9, a2: 1, b2: -4, c2: 2 },
  { a1: 3, b1: -5, c1: 12, a2: 2, b2: 1, c2: -4 },
  { a1: 8, b1: 2, c1: -6, a2: 6, b2: -2, c2: -11 }
];

// 10 εκδοχές για Q7 (MCQ - Βαθμός διαφοράς με ή χωρίς εξουδετέρωση ίσων μεγιστοβάθμιων όρων)
const Q7_VARIANTS = [
  { highA: 5, highExp: 3, midB: 4, midExp: 2, c1: 3, c2: 1, cancels: true },
  { highA: 6, highExp: 4, midB: -2, midExp: 2, c1: 5, c2: 2, cancels: false },
  { highA: 7, highExp: 3, midB: 3, midExp: 1, c1: -4, c2: 2, cancels: true },
  { highA: 8, highExp: 3, midB: 5, midExp: 2, c1: 6, c2: -1, cancels: false },
  { highA: 4, highExp: 4, midB: -6, midExp: 3, c1: 2, c2: 5, cancels: true },
  { highA: 9, highExp: 5, midB: 3, midExp: 2, c1: -1, c2: 4, cancels: false },
  { highA: 6, highExp: 3, midB: 7, midExp: 1, c1: 8, c2: 3, cancels: true },
  { highA: 5, highExp: 4, midB: 2, midExp: 2, c1: 4, c2: -3, cancels: false },
  { highA: 8, highExp: 3, midB: -5, midExp: 2, c1: 1, c2: 6, cancels: true },
  { highA: 7, highExp: 2, midB: 4, midExp: 1, c1: 9, c2: 2, cancels: false }
];

// 10 εκδοχές για Q8 (MCQ - Πλήρης διαφορά δύο τριωνύμων)
const Q8_VARIANTS = [
  { a1: 5, b1: 3, c1: -2, a2: 2, b2: -4, c2: 3 },
  { a1: 6, b1: -2, c1: 4, a2: 4, b2: 3, c2: -1 },
  { a1: 4, b1: 5, c1: 1, a2: -2, b2: 2, c2: 6 },
  { a1: 7, b1: -4, c1: -3, a2: 3, b2: -6, c2: 2 },
  { a1: 3, b1: 6, c1: 5, a2: 5, b2: 2, c2: -4 },
  { a1: 8, b1: -1, c1: 2, a2: 3, b2: 4, c2: 5 },
  { a1: 5, b1: 2, c1: -6, a2: -1, b2: -3, c2: 1 },
  { a1: 6, b1: -5, c1: 7, a2: 2, b2: -2, c2: 4 },
  { a1: 9, b1: 4, c1: -1, a2: 4, b2: 7, c2: -5 },
  { a1: 4, b1: -3, c1: 8, a2: -3, b2: 1, c2: 3 }
];

// 10 εκδοχές για Q9 (Problem - Εύρεση τρίτης πλευράς τριγώνου από περίμετρο και δύο πλευρές)
const Q9_VARIANTS = [
  { pA: 8, pB: 14, s1a: 3, s1b: 4, s2a: 2, s2b: 6 },
  { pA: 9, pB: 11, s1a: 4, s1b: 3, s2a: 3, s2b: 5 },
  { pA: 10, pB: 15, s1a: 2, s1b: 7, s2a: 5, s2b: 4 },
  { pA: 7, pB: 12, s1a: 2, s1b: 5, s2a: 3, s2b: 4 },
  { pA: 11, pB: 16, s1a: 4, s1b: 6, s2a: 3, s2b: 5 },
  { pA: 8, pB: 9, s1a: 3, s1b: 2, s2a: 4, s2b: 3 },
  { pA: 12, pB: 18, s1a: 5, s1b: 7, s2a: 4, s2b: 6 },
  { pA: 9, pB: 13, s1a: 2, s1b: 4, s2a: 4, s2b: 5 },
  { pA: 10, pB: 10, s1a: 3, s1b: 3, s2a: 4, s2b: 2 },
  { pA: 11, pB: 14, s1a: 5, s1b: 4, s2a: 2, s2b: 7 }
];

// 10 εκδοχές για Q10 (Problem - Αριθμητική τιμή διαφοράς [P - Q](x) σε συγκεκριμένο x)
const Q10_VARIANTS = [
  { a1: 4, b1: 2, c1: 5, a2: 1, b2: -3, c2: 2, x: 2 },
  { a1: 5, b1: -1, c1: 3, a2: 2, b2: 4, c2: -2, x: 2 },
  { a1: 3, b1: 5, c1: -4, a2: 1, b2: 2, c2: 3, x: 3 },
  { a1: 6, b1: -3, c1: 2, a2: 3, b2: -5, c2: 4, x: 2 },
  { a1: 4, b1: 4, c1: 1, a2: 2, b2: 1, c2: -3, x: 3 },
  { a1: 7, b1: -2, c1: 6, a2: 4, b2: 3, c2: 1, x: 2 },
  { a1: 5, b1: 3, c1: -2, a2: 2, b2: -1, c2: 5, x: 3 },
  { a1: 3, b1: -4, c1: 8, a2: 1, b2: -2, c2: 3, x: 4 },
  { a1: 6, b1: 1, c1: -5, a2: 2, b2: 4, c2: -1, x: 2 },
  { a1: 4, b1: -2, c1: 7, a2: 1, b2: 3, c2: 2, x: 3 }
];

function buildQuestionsFromSeeds(seeds, isEn, t) {
  const qList = [];

  // Q1 (10 εκδοχές × πολλαπλασιαστής)
  const s0 = seeds[0] ?? 0;
  const v1 = Q1_VARIANTS[s0 % Q1_VARIANTS.length];
  const mult1 = Math.floor(s0 / 10);
  qList.push({
    id: 1,
    title: isEn ? 'Rules of Polynomial Subtraction' : 'Κανόνες Αφαίρεσης Πολυωνύμων',
    prompt: renderQ1Statement(v1, isEn, mult1),
    type: 'tf',
    correct: v1.isTrue ? t.trueLabel : t.falseLabel,
    options: [t.trueLabel, t.falseLabel],
    explanation: isEn
      ? 'To subtract a polynomial, add its opposite polynomial: drop the minus sign and parentheses while reversing the sign of EVERY enclosed term.'
      : 'Για να αφαιρέσουμε ένα πολυώνυμο, προσθέτουμε το αντίθετό του: διαγράφουμε το πλην και την παρένθεση αλλάζοντας το πρόσημο ΚΑΘΕ όρου μέσα σε αυτήν.'
  });

  // Q2 (10 εκδοχές × μετατοπίσεις συντελεστών)
  const s1 = seeds[1] ?? 1;
  const v2 = Q2_VARIANTS[s1 % Q2_VARIANTS.length];
  const shift2 = (Math.floor(s1 / 10) % 5) - 2; // -2..2
  const a2 = v2.a === -shift2 ? v2.a + 1 : v2.a + shift2;
  const b2 = v2.b - shift2;
  const c2 = v2.c + ((Math.floor(s1 / 50) % 5) - 2);
  const oppA2 = -a2;
  const oppB2 = -b2;
  const oppC2 = -c2;
  const q2Correct = `${oppA2}|${oppB2}|${oppC2}`;
  const q2Distractors = [
    `${oppA2}|${b2}|${c2}`,
    `${oppA2}|${oppB2}|${c2}`,
    `${a2}|${oppB2}|${oppC2}`,
    `${oppA2}|${b2}|${oppC2}`
  ];
  qList.push({
    id: 2,
    title: isEn ? 'Finding the Opposite Polynomial' : 'Εύρεση Αντίθετου Πολυωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Find the opposite polynomial －Q(x) of' : 'Βρείτε το αντίθετο πολυώνυμο －Q(x) του'}</span>
        <span className="font-mono font-bold">
          <span>Q(x) ＝ </span>
          <QuadraticExpr a={a2} b={b2} c={c2} />
        </span>
        <span>.</span>
      </span>
    ),
    type: 'mcq',
    correct: q2Correct,
    options: buildFourUniqueOptions(q2Correct, q2Distractors, s1),
    renderOption: (opt) => {
      const [aa, bb, cc] = opt.split('|').map(Number);
      return <QuadraticExpr a={aa} b={bb} c={cc} />;
    },
    tableData: [
      {
        label: isEn ? 'Original Q(x)' : 'Αρχικό Q(x)',
        details: <QuadraticExpr a={a2} b={b2} c={c2} />
      },
      {
        label: isEn ? 'Invert all signs' : 'Αλλαγή όλων των προσήμων',
        details: <QuadraticExpr a={oppA2} b={oppB2} c={oppC2} />
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Reversing every sign gives －Q(x) ＝' : 'Αλλάζοντας πρόσημο σε όλους τους όρους προκύπτει －Q(x) ＝'}</span>
        <span className="font-mono font-bold">
          <QuadraticExpr a={oppA2} b={oppB2} c={oppC2} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q3 (10 εκδοχές × μετατοπίσεις συντελεστών)
  const s2 = seeds[2] ?? 2;
  const v3 = Q3_VARIANTS[s2 % Q3_VARIANTS.length];
  const shift3 = (Math.floor(s2 / 10) % 5) - 2;
  const a1_3 = v3.a1 + shift3;
  const b1_3 = v3.b1 - shift3;
  const diffA3 = a1_3 - v3.a2;
  const diffB3 = b1_3 - v3.b2;
  const q3Correct = `${diffA3}|${diffB3}`;
  const q3Distractors = [
    `${diffA3}|${b1_3 + v3.b2}`,
    `${a1_3 + v3.a2}|${diffB3}`,
    `${diffA3}|${-diffB3}`,
    `${diffA3 + 1}|${diffB3}`
  ];
  qList.push({
    id: 3,
    title: isEn ? 'Subtracting Two Binomials' : 'Αφαίρεση Δύο Διωνύμων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Calculate the difference:' : 'Υπολογίστε τη διαφορά:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`(${formatSigned(a1_3)} · x ${formatMidSigned(b1_3)})`}</span>
          <span>－</span>
          <span className="whitespace-nowrap">{`(${formatSigned(v3.a2)} · x ${formatMidSigned(v3.b2)})`}</span>
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q3Correct,
    options: buildFourUniqueOptions(q3Correct, q3Distractors, s2),
    renderOption: (opt) => {
      const [aa, bb] = opt.split('|').map(Number);
      return <span className="whitespace-nowrap">{`${formatSigned(aa)} · x ${formatMidSigned(bb)}`}</span>;
    },
    tableData: [
      {
        label: isEn ? 'Remove parentheses' : 'Απαλοιφή παρενθέσεων',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`${formatSigned(a1_3)} · x ${formatMidSigned(b1_3)}`}</span>
            <span className="whitespace-nowrap">{`${formatMidSigned(-v3.a2, ' · x')} ${formatMidSigned(-v3.b2)}`}</span>
          </span>
        )
      },
      {
        label: isEn ? 'Combine like terms' : 'Αναγωγή ομοίων όρων',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`(${formatSigned(a1_3)} ${formatMidSigned(-v3.a2)}) · x ＋ (${formatSigned(b1_3)} ${formatMidSigned(-v3.b2)})`}</span>
            <span className="whitespace-nowrap">{`＝ ${formatSigned(diffA3)} · x ${formatMidSigned(diffB3)}`}</span>
          </span>
        )
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Removing parentheses and combining like terms gives' : 'Με απαλοιφή παρενθέσεων και αναγωγή προκύπτει'}</span>
        <span className="whitespace-nowrap font-mono font-bold">
          {`${formatSigned(diffA3)} · x ${formatMidSigned(diffB3)}`}
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q4 (10 εκδοχές × μετατοπίσεις)
  const s3 = seeds[3] ?? 3;
  const v4 = Q4_VARIANTS[s3 % Q4_VARIANTS.length];
  const shift4 = (Math.floor(s3 / 10) % 7) - 3;
  const a1_4 = v4.a1 + shift4 === 0 ? v4.a1 + shift4 + 1 : v4.a1 + shift4;
  const ansA4 = a1_4 - v4.a2;
  qList.push({
    id: 4,
    title: isEn ? 'Quadratic Coefficient of Difference' : 'Συντελεστής του x² στη Διαφορά',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Given' : 'Δίνονται τα πολυώνυμα'}</span>
        <span className="font-mono font-bold">
          <span>P(x) ＝ </span>
          <QuadraticExpr a={a1_4} b={v4.b1} c={v4.c1} />
        </span>
        <span>{isEn ? 'and' : 'και'}</span>
        <span className="font-mono font-bold">
          <span>Q(x) ＝ </span>
          <QuadraticExpr a={v4.a2} b={v4.b2} c={v4.c2} />
        </span>
        <span>
          {isEn
            ? '. What is the coefficient of '
            : '. Ποιος είναι ο συντελεστής του '}
        </span>
        <Pow base="x" exp="2" className="font-mono font-bold" />
        <span>
          {isEn
            ? ' in P(x) － Q(x)?'
            : ' στη διαφορά P(x) － Q(x);'}
        </span>
      </span>
    ),
    type: 'input',
    correct: ansA4,
    tableData: [
      {
        label: (
          <span className="inline-flex items-center gap-1">
            <span>{isEn ? 'Subtract' : 'Αφαίρεση συντελεστών'}</span>
            <Pow base="x" exp="2" />
          </span>
        ),
        details: <span className="whitespace-nowrap">{`${formatSigned(a1_4)} － (${formatSigned(v4.a2)}) ＝ ${formatSigned(a1_4)} ${formatMidSigned(-v4.a2)} ＝ ${formatSigned(ansA4)}`}</span>
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Subtracting the coefficients of' : 'Αφαιρώντας τους συντελεστές του'}</span>
        <Pow base="x" exp="2" className="font-mono font-bold" />
        <span>
          {isEn
            ? `gives ${formatSigned(a1_4)} － (${formatSigned(v4.a2)}) ＝ ${formatSigned(ansA4)}.`
            : `προκύπτει ${formatSigned(a1_4)} － (${formatSigned(v4.a2)}) ＝ ${formatSigned(ansA4)}.`}
        </span>
      </span>
    )
  });

  // Q5 (10 εκδοχές × μετατοπίσεις)
  const s4 = seeds[4] ?? 4;
  const v5 = Q5_VARIANTS[s4 % Q5_VARIANTS.length];
  const shift5 = (Math.floor(s4 / 10) % 7) - 3;
  const b1_5 = v5.b1 + shift5;
  const ansB5 = b1_5 - v5.b2;
  qList.push({
    id: 5,
    title: isEn ? 'Linear Coefficient of Difference' : 'Συντελεστής του x στη Διαφορά',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Given' : 'Δίνονται τα πολυώνυμα'}</span>
        <span className="font-mono font-bold">
          <span>P(x) ＝ </span>
          <QuadraticExpr a={v5.a1} b={b1_5} c={v5.c1} />
        </span>
        <span>{isEn ? 'and' : 'και'}</span>
        <span className="font-mono font-bold">
          <span>Q(x) ＝ </span>
          <QuadraticExpr a={v5.a2} b={v5.b2} c={v5.c2} />
        </span>
        <span>
          {isEn
            ? '. What is the coefficient of x in P(x) － Q(x)?'
            : '. Ποιος είναι ο συντελεστής του x στη διαφορά P(x) － Q(x);'}
        </span>
      </span>
    ),
    type: 'input',
    correct: ansB5,
    tableData: [
      {
        label: isEn ? 'Subtract x coefficients' : 'Αφαίρεση συντελεστών x',
        details: <span className="whitespace-nowrap">{`${formatSigned(b1_5)} － (${formatSigned(v5.b2)}) ＝ ${formatSigned(b1_5)} ${formatMidSigned(-v5.b2)} ＝ ${formatSigned(ansB5)}`}</span>
      }
    ],
    explanation: isEn
      ? `Subtracting the x coefficients gives ${formatSigned(b1_5)} － (${formatSigned(v5.b2)}) ＝ ${formatSigned(ansB5)}.`
      : `Αφαιρώντας τους συντελεστές του x προκύπτει ${formatSigned(b1_5)} － (${formatSigned(v5.b2)}) ＝ ${formatSigned(ansB5)}.`
  });

  // Q6 (10 εκδοχές × μετατοπίσεις)
  const s5 = seeds[5] ?? 5;
  const v6 = Q6_VARIANTS[s5 % Q6_VARIANTS.length];
  const shift6 = (Math.floor(s5 / 10) % 7) - 3;
  const c1_6 = v6.c1 + shift6;
  const ansC6 = c1_6 - v6.c2;
  qList.push({
    id: 6,
    title: isEn ? 'Constant Term of Difference' : 'Σταθερός Όρος της Διαφοράς',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Given' : 'Δίνονται τα πολυώνυμα'}</span>
        <span className="font-mono font-bold">
          <span>P(x) ＝ </span>
          <QuadraticExpr a={v6.a1} b={v6.b1} c={c1_6} />
        </span>
        <span>{isEn ? 'and' : 'και'}</span>
        <span className="font-mono font-bold">
          <span>Q(x) ＝ </span>
          <QuadraticExpr a={v6.a2} b={v6.b2} c={v6.c2} />
        </span>
        <span>
          {isEn
            ? '. What is the constant term of P(x) － Q(x)?'
            : '. Ποιος είναι ο σταθερός όρος της διαφοράς P(x) － Q(x);'}
        </span>
      </span>
    ),
    type: 'input',
    correct: ansC6,
    tableData: [
      {
        label: isEn ? 'Subtract constants' : 'Αφαίρεση σταθερών όρων',
        details: <span className="whitespace-nowrap">{`${formatSigned(c1_6)} － (${formatSigned(v6.c2)}) ＝ ${formatSigned(c1_6)} ${formatMidSigned(-v6.c2)} ＝ ${formatSigned(ansC6)}`}</span>
      }
    ],
    explanation: isEn
      ? `Subtracting the constant terms gives ${formatSigned(c1_6)} － (${formatSigned(v6.c2)}) ＝ ${formatSigned(ansC6)}.`
      : `Αφαιρώντας τους σταθερούς όρους προκύπτει ${formatSigned(c1_6)} － (${formatSigned(v6.c2)}) ＝ ${formatSigned(ansC6)}.`
  });

  // Q7 (10 εκδοχές × πολλαπλασιαστής συντελεστή)
  const s6 = seeds[6] ?? 6;
  const v7 = Q7_VARIANTS[s6 % Q7_VARIANTS.length];
  const highA7 = v7.highA + (Math.floor(s6 / 10) % 4);
  const ansDeg7 = v7.cancels ? v7.midExp : v7.highExp;
  const q7Correct = `${ansDeg7}${t.degreeSuffix}`;
  const q7Distractors = [1, 2, 3, 4, 5, 6]
    .filter((d) => d !== ansDeg7)
    .map((d) => `${d}${t.degreeSuffix}`);
  const secondHigh7 = v7.cancels ? highA7 : -highA7;
  const diffConst7 = v7.c1 - v7.c2;
  qList.push({
    id: 7,
    title: isEn ? 'Degree of the Difference Polynomial' : 'Βαθμός της Διαφοράς Πολυωνύμων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Find the degree of P(x) － Q(x) where' : 'Βρείτε τον βαθμό της διαφοράς P(x) － Q(x), αν'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`P(x) ＝ ${highA7} ·`}</span>
            <Pow base="x" exp={v7.highExp} />
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${formatMidSigned(v7.midB)} ·`}</span>
            <Pow base="x" exp={v7.midExp} />
          </span>
          <span className="whitespace-nowrap">{formatMidSigned(v7.c1)}</span>
        </span>
        <span>{isEn ? 'and' : 'και'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`Q(x) ＝ ${formatSigned(secondHigh7)} ·`}</span>
            <Pow base="x" exp={v7.highExp} />
          </span>
          <span className="whitespace-nowrap">{formatMidSigned(v7.c2)}</span>
        </span>
        <span>.</span>
      </span>
    ),
    type: 'mcq',
    correct: q7Correct,
    options: buildFourUniqueOptions(q7Correct, q7Distractors, s6),
    tableData: [
      {
        label: isEn ? 'Highest-power terms' : 'Όροι μέγιστου εκθέτη',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>{`${highA7} ·`}</span>
              <Pow base="x" exp={v7.highExp} />
              <span>{`－ (${formatSigned(secondHigh7)} ·`}</span>
              <Pow base="x" exp={v7.highExp} />
              <span>) ＝</span>
            </span>
            {v7.cancels ? (
              <span>0</span>
            ) : (
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <span>{`${highA7 - secondHigh7} ·`}</span>
                <Pow base="x" exp={v7.highExp} />
              </span>
            )}
          </span>
        )
      },
      {
        label: isEn ? 'Simplified difference' : 'Ανηγμένη διαφορά',
        details: v7.cancels ? (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${formatSigned(v7.midB)} ·`}</span>
            <Pow base="x" exp={v7.midExp} />
            <span>{formatMidSigned(diffConst7)}</span>
          </span>
        ) : (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>{`${highA7 - secondHigh7} ·`}</span>
              <Pow base="x" exp={v7.highExp} />
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>{`${formatMidSigned(v7.midB)} ·`}</span>
              <Pow base="x" exp={v7.midExp} />
            </span>
            <span className="whitespace-nowrap">{formatMidSigned(diffConst7)}</span>
          </span>
        )
      }
    ],
    explanation: isEn
      ? `After subtracting and combining like terms, the highest remaining exponent is ${ansDeg7}, so the difference has ${q7Correct}.`
      : `Μετά την αφαίρεση και την αναγωγή, ο μεγαλύτερος εκθέτης που απομένει είναι ο ${ansDeg7}, άρα η διαφορά είναι ${q7Correct}.`
  });

  // Q8 (10 εκδοχές × μετατοπίσεις)
  const s7 = seeds[7] ?? 7;
  const v8 = Q8_VARIANTS[s7 % Q8_VARIANTS.length];
  const shift8 = (Math.floor(s7 / 10) % 5) - 2;
  const b1_8 = v8.b1 + shift8;
  const dA8 = v8.a1 - v8.a2;
  const dB8 = b1_8 - v8.b2;
  const dC8 = v8.c1 - v8.c2;
  const q8Correct = `${dA8}|${dB8}|${dC8}`;
  const q8Distractors = [
    `${dA8}|${b1_8 + v8.b2}|${dC8}`,
    `${dA8}|${dB8}|${v8.c1 + v8.c2}`,
    `${v8.a1 + v8.a2}|${dB8}|${dC8}`,
    `${dA8}|${-dB8}|${-dC8}`
  ];
  qList.push({
    id: 8,
    title: isEn ? 'Complete Difference of Two Trinomials' : 'Πλήρης Διαφορά Δύο Τριωνύμων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Calculate P(x) － Q(x) for' : 'Υπολογίστε τη διαφορά P(x) － Q(x) για'}</span>
        <span className="font-mono font-bold">
          <span>P(x) ＝ </span>
          <QuadraticExpr a={v8.a1} b={b1_8} c={v8.c1} />
        </span>
        <span>{isEn ? 'and' : 'και'}</span>
        <span className="font-mono font-bold">
          <span>Q(x) ＝ </span>
          <QuadraticExpr a={v8.a2} b={v8.b2} c={v8.c2} />
        </span>
        <span>.</span>
      </span>
    ),
    type: 'mcq',
    correct: q8Correct,
    options: buildFourUniqueOptions(q8Correct, q8Distractors, s7),
    renderOption: (opt) => {
      const [aa, bb, cc] = opt.split('|').map(Number);
      return <QuadraticExpr a={aa} b={bb} c={cc} />;
    },
    tableData: [
      {
        label: (
          <span className="inline-flex items-center gap-1">
            <span>{isEn ? 'Terms' : 'Όροι'}</span>
            <Pow base="x" exp="2" />
          </span>
        ),
        details: <span className="whitespace-nowrap">{`${formatSigned(v8.a1)} － (${formatSigned(v8.a2)}) ＝ ${formatSigned(dA8)}`}</span>
      },
      {
        label: isEn ? 'x terms' : 'Όροι x',
        details: <span className="whitespace-nowrap">{`${formatSigned(b1_8)} － (${formatSigned(v8.b2)}) ＝ ${formatSigned(dB8)}`}</span>
      },
      {
        label: isEn ? 'Constants' : 'Σταθεροί όροι',
        details: <span className="whitespace-nowrap">{`${formatSigned(v8.c1)} － (${formatSigned(v8.c2)}) ＝ ${formatSigned(dC8)}`}</span>
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Reduced difference:' : 'Ανηγμένη διαφορά:'}</span>
        <span className="font-mono font-bold">
          <QuadraticExpr a={dA8} b={dB8} c={dC8} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q9 (10 εκδοχές × μετατοπίσεις)
  const s8 = seeds[8] ?? 8;
  const v9 = Q9_VARIANTS[s8 % Q9_VARIANTS.length];
  const shift9 = Math.floor(s8 / 10) % 4;
  const pA9 = v9.pA + shift9;
  const pB9 = v9.pB + shift9;
  const sumTwoA9 = v9.s1a + v9.s2a;
  const sumTwoB9 = v9.s1b + v9.s2b;
  const thirdA9 = pA9 - sumTwoA9;
  const thirdB9 = pB9 - sumTwoB9;
  const q9Correct = `${thirdA9}|${thirdB9}`;
  const q9Distractors = [
    `${thirdA9}|${pB9 + sumTwoB9}`,
    `${pA9 + sumTwoA9}|${thirdB9}`,
    `${thirdA9}|${-thirdB9}`,
    `${thirdA9 + 1}|${thirdB9}`
  ];
  qList.push({
    id: 9,
    title: isEn ? 'Unknown Triangle Side Problem' : 'Πρόβλημα Άγνωστης Πλευράς Τριγώνου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'A triangle has perimeter' : 'Ένα τρίγωνο έχει περίμετρο'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`Π(x) ＝ ${pA9} · x ＋ ${pB9}`}</span>
        <span>{isEn ? 'and two sides of lengths' : 'και δύο πλευρές με μήκη'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${v9.s1a} · x ＋ ${v9.s1b}`}</span>
        <span>{isEn ? 'and' : 'και'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${v9.s2a} · x ＋ ${v9.s2b}`}</span>
        <span>
          {isEn
            ? '. Find the polynomial for the third side.'
            : '. Βρείτε το πολυώνυμο της τρίτης πλευράς.'}
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q9Correct,
    options: buildFourUniqueOptions(q9Correct, q9Distractors, s8),
    renderOption: (opt) => {
      const [aa, bb] = opt.split('|').map(Number);
      return <span className="whitespace-nowrap">{`${formatSigned(aa)} · x ${formatMidSigned(bb)}`}</span>;
    },
    tableData: [
      {
        label: isEn ? 'Sum of two sides' : 'Άθροισμα δύο πλευρών',
        details: <span className="whitespace-nowrap">{`(${v9.s1a} ＋ ${v9.s2a}) · x ＋ (${v9.s1b} ＋ ${v9.s2b}) ＝ ${sumTwoA9} · x ＋ ${sumTwoB9}`}</span>
      },
      {
        label: isEn ? 'Subtract from perimeter' : 'Αφαίρεση από περίμετρο',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`(${pA9} · x ＋ ${pB9}) － (${sumTwoA9} · x ＋ ${sumTwoB9})`}</span>
            <span className="whitespace-nowrap">{`＝ ${formatSigned(thirdA9)} · x ${formatMidSigned(thirdB9)}`}</span>
          </span>
        )
      }
    ],
    explanation: isEn
      ? `Subtracting the sum of the two sides (${sumTwoA9} · x ＋ ${sumTwoB9}) from the perimeter gives ${formatSigned(thirdA9)} · x ${formatMidSigned(thirdB9)}.`
      : `Αφαιρώντας το άθροισμα των δύο πλευρών (${sumTwoA9} · x ＋ ${sumTwoB9}) από την περίμετρο προκύπτει ${formatSigned(thirdA9)} · x ${formatMidSigned(thirdB9)}.`
  });

  // Q10 (10 εκδοχές × μετατόπιση x)
  const s9 = seeds[9] ?? 9;
  const v10 = Q10_VARIANTS[s9 % Q10_VARIANTS.length];
  const x10 = v10.x + (Math.floor(s9 / 10) % 3);
  const diffA10 = v10.a1 - v10.a2;
  const diffB10 = v10.b1 - v10.b2;
  const diffC10 = v10.c1 - v10.c2;
  const xSq10 = x10 * x10;
  const val10 = diffA10 * xSq10 + diffB10 * x10 + diffC10;
  qList.push({
    id: 10,
    title: isEn ? 'Numerical Value of Polynomial Difference' : 'Αριθμητική Τιμή Διαφοράς Πολυωνύμων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Given' : 'Δίνονται'}</span>
        <span className="font-mono font-bold">
          <span>P(x) ＝ </span>
          <QuadraticExpr a={v10.a1} b={v10.b1} c={v10.c1} />
        </span>
        <span>{isEn ? 'and' : 'και'}</span>
        <span className="font-mono font-bold">
          <span>Q(x) ＝ </span>
          <QuadraticExpr a={v10.a2} b={v10.b2} c={v10.c2} />
        </span>
        <span>
          {isEn
            ? `. Find the numerical value of P(x) － Q(x) for x ＝ ${x10}.`
            : `. Βρείτε την αριθμητική τιμή της διαφοράς P(x) － Q(x) όταν x ＝ ${x10}.`}
        </span>
      </span>
    ),
    type: 'input',
    correct: val10,
    tableData: [
      {
        label: isEn ? '1. Reduced difference D(x)' : '1. Ανηγμένη διαφορά D(x)',
        details: <QuadraticExpr a={diffA10} b={diffB10} c={diffC10} />
      },
      {
        label: isEn ? `2. Evaluate at x ＝ ${x10}` : `2. Αντικατάσταση x ＝ ${x10}`,
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`${formatSigned(diffA10)} · (${xSq10}) ${formatMidSigned(diffB10 * x10)} ${formatMidSigned(diffC10)}`}</span>
            <span className="whitespace-nowrap">{`＝ ${formatSigned(val10)}`}</span>
          </span>
        )
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>
          {isEn
            ? 'First find D(x) ＝ P(x) － Q(x) ＝'
            : 'Βρίσκουμε πρώτα D(x) ＝ P(x) － Q(x) ＝'}
        </span>
        <span className="font-mono font-bold">
          <QuadraticExpr a={diffA10} b={diffB10} c={diffC10} />
        </span>
        <span>
          {isEn
            ? `, then D(${x10}) ＝ ${formatSigned(val10)}.`
            : ` και αντικαθιστούμε x ＝ ${x10}, οπότε D(${x10}) ＝ ${formatSigned(val10)}.`}
        </span>
      </span>
    )
  });

  return qList;
}

export default function AfairesiPolionimonExercises() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/11-afairesii-polionimon-ask`;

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
          { '@type': 'ListItem', position: 3, name: t.breadcrumbChapter, item: `${baseUrl}/g-gymnasiou/11-afairesi-polionimon` },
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
      backUrl="/g-gymnasiou/11-afairesi-polionimon"
      backText={t.backNav}
      showAds={true}
      actionButton={
        <Link
          href="/g-gymnasiou/11-afairesi-polionimon"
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