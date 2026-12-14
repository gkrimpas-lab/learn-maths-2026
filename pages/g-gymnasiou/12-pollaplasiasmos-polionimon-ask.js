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
  return (
    <span className="inline-flex flex-wrap items-center gap-1 break-words [overflow-wrap:anywhere]">
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <span>{formatSigned(a)} ·</span>
        <Pow base="x" exp="2" />
      </span>
      <span className="whitespace-nowrap">{formatMidSigned(b, ' · x')}</span>
      <span className="whitespace-nowrap">{formatMidSigned(c)}</span>
    </span>
  );
}

function MonomialPow({ coef, exp }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <span>{formatSigned(coef)} ·</span>
      <Pow base="x" exp={exp} />
    </span>
  );
}

function BinomialFactor({ m, a }) {
  const xTerm = m === 1 ? 'x' : `${formatSigned(m)} · x`;
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <span className="whitespace-nowrap">{`(${xTerm}`}</span>
      <span className="whitespace-nowrap">{`${formatMidSigned(a)})`}</span>
    </span>
  );
}

const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Πολλαπλασιασμός Πολυωνύμων | Γ' Γυμνασίου",
    pageDesc: "Διαδραστικές ασκήσεις και προβλήματα στον πολλαπλασιασμό πολυωνύμων για τη Γ' Γυμνασίου με δεξαμενές εκδοχών, αναλυτικές πράξεις και βαθμολόγηση.",
    backNav: "Θεωρία Κεφ. 11",
    navTheoryBtn: "ΘΕΩΡΙΑ",
    headerBadge: "ΑΣΚΗΣΕΙΣ • ΚΕΦΑΛΑΙΟ 11 • Γ' ΓΥΜΝΑΣΙΟΥ",
    headerTitle: "Πολλαπλασιασμός Πολυωνύμων: Εξάσκηση & Προβλήματα",
    headerDesc: "10 δυναμικές ερωτήσεις και προβλήματα από δεξαμενές πολλαπλών εκδοχών. Απαντήστε και πατήστε «Έλεγχος».",
    btnNewSet: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    resultTitle: "Αποτέλεσμα:",
    feedbackHigh: "Εξαιρετική επίδοση! Κατανοείτε σε βάθος τον πολλαπλασιασμό μονωνύμων και πολυωνύμων.",
    feedbackMid: "Πολύ καλή προσπάθεια! Μελετήστε τα αναλυτικά βήματα πράξεων παρακάτω στα σημεία που δυσκολευτήκατε.",
    feedbackLow: "Χρειάζεται λίγη ακόμη εξάσκηση. Δείτε τη θεωρία του πολλαπλασιασμού πολυωνύμων και ξαναδοκιμάστε!",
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
    breadcrumbChapter: "Πολλαπλασιασμός Πολυωνύμων",
    breadcrumbExercises: "Ασκήσεις Πολλαπλασιασμού Πολυωνύμων"
  },
  en: {
    pageTitle: "Exercises: Multiplication of Polynomials | Grade 9",
    pageDesc: "Interactive exercises and problems on polynomial multiplication for Grade 9 with multi-variant pools, step-by-step operations, and grading.",
    backNav: "Theory Ch. 11",
    navTheoryBtn: "THEORY",
    headerBadge: "EXERCISES • CHAPTER 11 • GRADE 9",
    headerTitle: "Multiplication of Polynomials: Practice & Problems",
    headerDesc: "10 dynamic questions and problems drawn from multi-variant pools. Answer and click 'Check'.",
    btnNewSet: "NEW EXERCISES",
    resultTitle: "Result:",
    feedbackHigh: "Excellent work! You thoroughly understand multiplying monomials and polynomials.",
    feedbackMid: "Good effort! Review the detailed step-by-step operations below for any items you missed.",
    feedbackLow: "Needs a bit more practice. Check the polynomial multiplication theory and try a new set!",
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
    breadcrumbChapter: "Multiplication of Polynomials",
    breadcrumbExercises: "Polynomial Multiplication Exercises"
  }
};

// 10 εκδοχές για Q1
const Q1_VARIANTS = [
  { isTrue: true, mode: 'addExponents' },
  { isTrue: false, mode: 'multiplyExponents' },
  { isTrue: true, mode: 'degreeSum' },
  { isTrue: false, mode: 'omitCrossTerms' },
  { isTrue: true, mode: 'distributiveAllTerms' },
  { isTrue: false, mode: 'negMonomialKeepsSigns' },
  { isTrue: true, mode: 'zeroPolyProduct' },
  { isTrue: true, mode: 'commutativeProd' },
  { isTrue: false, mode: 'degreeProductOfDegrees' },
  { isTrue: true, mode: 'algebraTilesArea' }
];

function renderQ1Statement(v, isEn, mult) {
  const k1 = 2 + (mult % 7);
  const k2 = 3 + ((mult * 2) % 7);
  if (v.mode === 'addExponents') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'When multiplying powers of the same base, we add their exponents:' : 'Όταν πολλαπλασιάζουμε δυνάμεις της ίδιας βάσης, προσθέτουμε τους εκθέτες:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Pow base="x" exp="2" />
            <span>·</span>
            <Pow base="x" exp="3" />
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>＝</span>
            <Pow base="x" exp="5" />
          </span>
        </span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'multiplyExponents') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The product' : 'Το γινόμενο'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <Pow base="x" exp="3" />
          <span>·</span>
          <Pow base="x" exp="4" />
        </span>
        <span>{isEn ? 'equals' : 'ισούται με'}</span>
        <span className="inline-flex items-center whitespace-nowrap font-mono font-bold">
          <Pow base="x" exp="12" />
        </span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'degreeSum') {
    return isEn
      ? 'The degree of the product of two non-zero polynomials equals the sum of their degrees.'
      : 'Ο βαθμός του γινομένου δύο μη μηδενικών πολυωνύμων ισούται με το άθροισμα των βαθμών τους.';
  }
  if (v.mode === 'omitCrossTerms') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'For every real number x, the product' : 'Για κάθε πραγματικό αριθμό x, το γινόμενο'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`(x ＋ ${k1})`}</span>
          <span>·</span>
          <span className="whitespace-nowrap">{`(x ＋ ${k2})`}</span>
        </span>
        <span>{isEn ? 'equals' : 'ισούται με'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <Pow base="x" exp="2" />
          <span>{`＋ ${k1 * k2}`}</span>
        </span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'distributiveAllTerms') {
    return isEn
      ? 'When multiplying a monomial by a polynomial, we multiply the monomial by EVERY term of the polynomial.'
      : 'Όταν πολλαπλασιάζουμε ένα μονώνυμο με ένα πολυώνυμο, πολλαπλασιάζουμε το μονώνυμο με ΚΑΘΕ όρο του πολυωνύμου.';
  }
  if (v.mode === 'negMonomialKeepsSigns') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expanding' : 'Αναπτύσσοντας την παράσταση'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`－${k1} · (x － ${k2})`}</span>
        <span>{isEn ? 'gives' : 'προκύπτει'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`－${k1} · x － ${k1 * k2}`}</span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'zeroPolyProduct') {
    return isEn
      ? 'Multiplying any polynomial by the zero polynomial (0) always gives the zero polynomial.'
      : 'Το γινόμενο οποιουδήποτε πολυωνύμου με το μηδενικό πολυώνυμο (0) είναι πάντοτε το μηδενικό πολυώνυμο.';
  }
  if (v.mode === 'commutativeProd') {
    return isEn
      ? 'Polynomial multiplication is commutative: P(x) · Q(x) ＝ Q(x) · P(x).'
      : 'Ο πολλαπλασιασμός πολυωνύμων έχει την αντιμεταθετική ιδιότητα: P(x) · Q(x) ＝ Q(x) · P(x).';
  }
  if (v.mode === 'degreeProductOfDegrees') {
    return isEn
      ? 'Multiplying a 2nd-degree polynomial by a 3rd-degree polynomial produces a 6th-degree polynomial.'
      : 'Πολλαπλασιάζοντας ένα πολυώνυμο 2ου βαθμού με ένα πολυώνυμο 3ου βαθμού προκύπτει πολυώνυμο 6ου βαθμού.';
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span>{isEn ? 'The area of a rectangle with sides (x ＋ a) and (x ＋ b) equals' : 'Το εμβαδόν ορθογωνίου με πλευρές (x ＋ a) και (x ＋ b) ισούται με'}</span>
      <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
        <Pow base="x" exp="2" />
        <span className="whitespace-nowrap">＋ (a ＋ b) · x</span>
        <span className="whitespace-nowrap">＋ a · b</span>
      </span>
      <span>.</span>
    </span>
  );
}

// 10 εκδοχές για Q2
const Q2_VARIANTS = [
  { c1: -3, e1: 2, c2: 4, e2: 3 },
  { c1: 5, e1: 3, c2: -2, e2: 4 },
  { c1: -4, e1: 2, c2: -6, e2: 2 },
  { c1: 6, e1: 4, c2: 3, e2: 2 },
  { c1: -7, e1: 1, c2: 3, e2: 5 },
  { c1: 2, e1: 5, c2: -8, e2: 3 },
  { c1: -5, e1: 3, c2: -4, e2: 3 },
  { c1: 9, e1: 2, c2: -2, e2: 5 },
  { c1: -8, e1: 4, c2: 2, e2: 3 },
  { c1: 4, e1: 3, c2: 7, e2: 4 }
];

// 10 εκδοχές για Q3
const Q3_VARIANTS = [
  { m: 3, a: 2, b: -5 },
  { m: -4, a: 3, b: -2 },
  { m: 5, a: -2, b: 4 },
  { m: -2, a: -5, b: 6 },
  { m: 6, a: 3, b: -1 },
  { m: -3, a: 4, b: 5 },
  { m: 7, a: -3, b: 2 },
  { m: -5, a: 2, b: -4 },
  { m: 4, a: 5, b: -3 },
  { m: -6, a: -2, b: 3 }
];

// 10 εκδοχές για Q4
const Q4_VARIANTS = [
  { a: 3, b: 5 },
  { a: -4, b: 7 },
  { a: 6, b: -2 },
  { a: -5, b: -3 },
  { a: 8, b: -5 },
  { a: -7, b: 2 },
  { a: 4, b: 6 },
  { a: -9, b: 4 },
  { a: 9, b: -6 },
  { a: -2, b: -8 }
];

// 10 εκδοχές για Q5
const Q5_VARIANTS = [
  { m: 2, a: -3, n: 3, b: 4 },
  { m: 3, a: 5, n: 2, b: -2 },
  { m: 4, a: -2, n: 2, b: -6 },
  { m: 2, a: 7, n: 5, b: -3 },
  { m: 3, a: -4, n: 4, b: 5 },
  { m: 5, a: 2, n: 2, b: -7 },
  { m: 2, a: -6, n: 3, b: -3 },
  { m: 4, a: 3, n: 3, b: -4 },
  { m: 3, a: -5, n: 5, b: 2 },
  { m: 2, a: 8, n: 4, b: -5 }
];

// 10 εκδοχές για Q6
const Q6_VARIANTS = [
  { m: 2, a: 3, n: 4, b: -1 },
  { m: 3, a: -2, n: 2, b: 5 },
  { m: 5, a: 1, n: 2, b: -3 },
  { m: 4, a: -3, n: 3, b: 2 },
  { m: 2, a: 5, n: 3, b: -4 },
  { m: 3, a: 4, n: 4, b: -3 },
  { m: 6, a: -1, n: 2, b: 3 },
  { m: 2, a: -5, n: 5, b: 2 },
  { m: 4, a: 2, n: 3, b: -5 },
  { m: 3, a: -4, n: 2, b: -3 }
];

// 10 εκδοχές για Q7
const Q7_VARIANTS = [
  { deg1: 2, deg2: 3 },
  { deg1: 1, deg2: 4 },
  { deg1: 3, deg2: 3 },
  { deg1: 2, deg2: 5 },
  { deg1: 4, deg2: 2 },
  { deg1: 1, deg2: 3 },
  { deg1: 3, deg2: 4 },
  { deg1: 2, deg2: 2 },
  { deg1: 5, deg2: 3 },
  { deg1: 4, deg2: 5 }
];

// 10 εκδοχές για Q8
const Q8_VARIANTS = [
  { a: 4, b: 2 },
  { a: 5, b: -2 },
  { a: -6, b: 3 },
  { a: -3, b: -4 },
  { a: 7, b: -4 },
  { a: -5, b: 2 },
  { a: 6, b: 3 },
  { a: -8, b: 5 },
  { a: 9, b: -3 },
  { a: -2, b: -7 }
];

// 10 εκδοχές για Q9
const Q9_VARIANTS = [
  { m: 2, a: 3, n: 1, b: 4 },
  { m: 3, a: 1, n: 2, b: -1 },
  { m: 2, a: 5, n: 3, b: -2 },
  { m: 4, a: -1, n: 1, b: 3 },
  { m: 3, a: 2, n: 2, b: 1 },
  { m: 2, a: -3, n: 4, b: 1 },
  { m: 5, a: 2, n: 1, b: -3 },
  { m: 3, a: 4, n: 1, b: 2 },
  { m: 2, a: 1, n: 3, b: 5 },
  { m: 4, a: 3, n: 2, b: -1 }
];

// 10 εκδοχές για Q10
const Q10_VARIANTS = [
  { m: 2, a: 1, n: 3, b: -2, x: 3 },
  { m: 3, a: -1, n: 2, b: 4, x: 2 },
  { m: 4, a: 2, n: 1, b: 3, x: 2 },
  { m: 2, a: 5, n: 2, b: -1, x: 3 },
  { m: 3, a: 2, n: 3, b: -4, x: 2 },
  { m: 5, a: -2, n: 2, b: 1, x: 2 },
  { m: 2, a: 3, n: 4, b: -3, x: 2 },
  { m: 3, a: 1, n: 3, b: 2, x: 3 },
  { m: 4, a: -3, n: 2, b: 5, x: 2 },
  { m: 2, a: 4, n: 2, b: -3, x: 4 }
];

function buildQuestionsFromSeeds(seeds, isEn, t) {
  const qList = [];

  // Q1 (10 εκδοχές × πολλαπλασιαστής)
  const s0 = seeds[0] ?? 0;
  const v1 = Q1_VARIANTS[s0 % Q1_VARIANTS.length];
  const mult1 = Math.floor(s0 / 10);
  qList.push({
    id: 1,
    title: isEn ? 'Rules of Polynomial Multiplication' : 'Κανόνες Πολλαπλασιασμού Πολυωνύμων',
    prompt: renderQ1Statement(v1, isEn, mult1),
    type: 'tf',
    correct: v1.isTrue ? t.trueLabel : t.falseLabel,
    options: [t.trueLabel, t.falseLabel],
    explanation: isEn
      ? 'When multiplying powers of x, add their exponents; multiply every term of the first polynomial by every term of the second; and add polynomial degrees for non-zero products.'
      : 'Στον πολλαπλασιασμό δυνάμεων του x προσθέτουμε τους εκθέτες, πολλαπλασιάζουμε κάθε όρο του πρώτου πολυωνύμου με κάθε όρο του δεύτερου και ο βαθμός του γινομένου είναι το άθροισμα των βαθμών.'
  });

  // Q2 (10 εκδοχές × κλιμάκωση = 30+ μοναδικές ασκήσεις)
  const s1 = seeds[1] ?? 1;
  const v2 = Q2_VARIANTS[s1 % Q2_VARIANTS.length];
  const sc2 = 1 + (Math.floor(s1 / 10) % 3);
  const c1_2 = v2.c1 * sc2;
  const prodC2 = c1_2 * v2.c2;
  const sumE2 = v2.e1 + v2.e2;
  const prodE2 = v2.e1 * v2.e2;
  const q2Correct = `${prodC2}|${sumE2}`;
  const q2Distractors = [
    `${prodC2}|${prodE2 === sumE2 ? sumE2 + 2 : prodE2}`,
    `${-prodC2}|${sumE2}`,
    `${c1_2 + v2.c2 === 0 ? prodC2 + 3 : c1_2 + v2.c2}|${sumE2}`,
    `${prodC2}|${sumE2 + 1}`
  ];
  qList.push({
    id: 2,
    title: isEn ? 'Multiplying Two Monomials' : 'Πολλαπλασιασμός Δύο Μονωνύμων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Calculate the product:' : 'Υπολογίστε το γινόμενο:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="inline-flex items-center whitespace-nowrap">
            <span>(</span>
            <MonomialPow coef={c1_2} exp={v2.e1} />
            <span>)</span>
          </span>
          <span>·</span>
          <span className="inline-flex items-center whitespace-nowrap">
            <span>(</span>
            <MonomialPow coef={v2.c2} exp={v2.e2} />
            <span>)</span>
          </span>
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q2Correct,
    options: buildFourUniqueOptions(q2Correct, q2Distractors, s1),
    renderOption: (opt) => {
      const [cc, ee] = opt.split('|').map(Number);
      return <MonomialPow coef={cc} exp={ee} />;
    },
    tableData: [
      {
        label: isEn ? 'Coefficients' : 'Γινόμενο συντελεστών',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`(${formatSigned(c1_2)}) · (${formatSigned(v2.c2)})`}</span>
            <span className="whitespace-nowrap">{`＝ ${formatSigned(prodC2)}`}</span>
          </span>
        )
      },
      {
        label: isEn ? 'Exponents' : 'Άθροισμα εκθετών',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Pow base="x" exp={v2.e1} />
              <span>·</span>
              <Pow base="x" exp={v2.e2} />
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>＝</span>
              <Pow base="x" exp={`${v2.e1} ＋ ${v2.e2}`} />
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>＝</span>
              <Pow base="x" exp={sumE2} />
            </span>
          </span>
        )
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Multiplying coefficients and adding exponents gives' : 'Πολλαπλασιάζοντας συντελεστές και προσθέτοντας εκθέτες προκύπτει'}</span>
        <span className="font-mono font-bold">
          <MonomialPow coef={prodC2} exp={sumE2} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q3 (10 εκδοχές × 5 μετατοπίσεις b = 50 μοναδικές ασκήσεις)
  const s2 = seeds[2] ?? 2;
  const v3 = Q3_VARIANTS[s2 % Q3_VARIANTS.length];
  const b3 = v3.b + ((Math.floor(s2 / 10) % 5) - 2);
  const pA3 = v3.m * v3.a;
  const pB3 = v3.m * b3;
  const q3Correct = `${pA3}|${pB3}`;
  const q3Distractors = [
    `${pA3}|${-pB3}`,
    `${pA3}|${b3}`,
    `${-pA3}|${pB3}`,
    `${pA3 + 1}|${pB3}`
  ];
  qList.push({
    id: 3,
    title: isEn ? 'Monomial Times Binomial' : 'Πολλαπλασιασμός Μονωνύμου με Διώνυμο',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expand the product:' : 'Αναπτύξτε το γινόμενο:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`${formatSigned(v3.m)} · x ·`}</span>
          <BinomialFactor m={v3.a} a={b3} />
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q3Correct,
    options: buildFourUniqueOptions(q3Correct, q3Distractors, s2),
    renderOption: (opt) => {
      const [aa, bb] = opt.split('|').map(Number);
      return (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{formatSigned(aa)} ·</span>
            <Pow base="x" exp="2" />
          </span>
          <span className="whitespace-nowrap">{formatMidSigned(bb, ' · x')}</span>
        </span>
      );
    },
    tableData: [
      {
        label: isEn ? 'First term' : 'Πρώτο γινόμενο',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`(${formatSigned(v3.m)} · x) · (${formatSigned(v3.a)} · x)`}</span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>{`＝ ${formatSigned(pA3)} ·`}</span>
              <Pow base="x" exp="2" />
            </span>
          </span>
        )
      },
      {
        label: isEn ? 'Second term' : 'Δεύτερο γινόμενο',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`(${formatSigned(v3.m)} · x) · (${formatSigned(b3)})`}</span>
            <span className="whitespace-nowrap">{`＝ ${formatSigned(pB3)} · x`}</span>
          </span>
        )
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Applying the distributive property gives' : 'Με την επιμεριστική ιδιότητα προκύπτει'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{formatSigned(pA3)} ·</span>
          <Pow base="x" exp="2" />
          <span>{formatMidSigned(pB3, ' · x')}</span>
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q4 (10 εκδοχές × 6 μετατοπίσεις b = 60 μοναδικές ασκήσεις)
  const s3 = seeds[3] ?? 3;
  const v4 = Q4_VARIANTS[s3 % Q4_VARIANTS.length];
  const b4 = v4.b + ((Math.floor(s3 / 10) % 6) - 2);
  const ansX4 = v4.a + b4;
  qList.push({
    id: 4,
    title: isEn ? 'Linear Coefficient in (x ＋ a)(x ＋ b)' : 'Συντελεστής του x στο Γινόμενο (x ＋ a)(x ＋ b)',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'In the expanded form of' : 'Στο ανάπτυγμα του γινομένου'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <BinomialFactor m={1} a={v4.a} />
          <span>·</span>
          <BinomialFactor m={1} a={b4} />
        </span>
        <span>
          {isEn
            ? ', what is the coefficient of x?'
            : ', ποιος είναι ο συντελεστής του x;'}
        </span>
      </span>
    ),
    type: 'input',
    correct: ansX4,
    tableData: [
      {
        label: isEn ? 'Cross terms with x' : 'Όροι με x',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`${formatSigned(b4)} · x`}</span>
            <span className="whitespace-nowrap">{formatMidSigned(v4.a, ' · x')}</span>
          </span>
        )
      },
      {
        label: isEn ? 'Coefficient of x' : 'Συντελεστής του x',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`${formatSigned(v4.a)} ${formatMidSigned(b4)}`}</span>
            <span className="whitespace-nowrap">{`＝ ${formatSigned(ansX4)}`}</span>
          </span>
        )
      }
    ],
    explanation: isEn
      ? `Combining the x terms gives (${formatSigned(v4.a)} ${formatMidSigned(b4)}) · x ＝ ${formatSigned(ansX4)} · x.`
      : `Ανάγοντας τους όρους του x προκύπτει (${formatSigned(v4.a)} ${formatMidSigned(b4)}) · x ＝ ${formatSigned(ansX4)} · x.`
  });

  // Q5 (10 εκδοχές × 5 μετατοπίσεις b = 50 μοναδικές ασκήσεις)
  const s4 = seeds[4] ?? 4;
  const v5 = Q5_VARIANTS[s4 % Q5_VARIANTS.length];
  const b5 = v5.b + ((Math.floor(s4 / 10) % 5) - 2);
  const ansC5 = v5.a * b5;
  qList.push({
    id: 5,
    title: isEn ? 'Constant Term of Product' : 'Σταθερός Όρος του Γινομένου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'What is the constant term in the product' : 'Ποιος είναι ο σταθερός όρος στο γινόμενο'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <BinomialFactor m={v5.m} a={v5.a} />
          <span>·</span>
          <BinomialFactor m={v5.n} a={b5} />
        </span>
        <span>{isEn ? '?' : ';'}</span>
      </span>
    ),
    type: 'input',
    correct: ansC5,
    tableData: [
      {
        label: isEn ? 'Product of constants' : 'Γινόμενο σταθερών όρων',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`(${formatSigned(v5.a)}) · (${formatSigned(b5)})`}</span>
            <span className="whitespace-nowrap">{`＝ ${formatSigned(ansC5)}`}</span>
          </span>
        )
      }
    ],
    explanation: isEn
      ? `The constant term is the product of the two constant terms: (${formatSigned(v5.a)}) · (${formatSigned(b5)}) ＝ ${formatSigned(ansC5)}.`
      : `Ο σταθερός όρος είναι το γινόμενο των σταθερών όρων: (${formatSigned(v5.a)}) · (${formatSigned(b5)}) ＝ ${formatSigned(ansC5)}.`
  });

  // Q6 (10 εκδοχές × 5 μετατοπίσεις b = 50 μοναδικές ασκήσεις)
  const s5 = seeds[5] ?? 5;
  const v6 = Q6_VARIANTS[s5 % Q6_VARIANTS.length];
  const b6 = v6.b + ((Math.floor(s5 / 10) % 5) - 2);
  const ansB6 = v6.m * b6 + v6.a * v6.n;
  qList.push({
    id: 6,
    title: isEn ? 'Coefficient of x in Binomial Product' : 'Συντελεστής του x σε Γινόμενο Διωνύμων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Find the coefficient of x in the product' : 'Βρείτε τον συντελεστή του x στο γινόμενο'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <BinomialFactor m={v6.m} a={v6.a} />
          <span>·</span>
          <BinomialFactor m={v6.n} a={b6} />
        </span>
        <span>.</span>
      </span>
    ),
    type: 'input',
    correct: ansB6,
    tableData: [
      {
        label: isEn ? 'Outer & inner x products' : 'Εξωτερικά & εσωτερικά γινόμενα x',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`${v6.m} · (${formatSigned(b6)}) · x`}</span>
            <span className="whitespace-nowrap">{`＋ (${formatSigned(v6.a)}) · ${v6.n} · x`}</span>
            <span className="whitespace-nowrap">{`＝ ${formatSigned(v6.m * b6)} · x`}</span>
            <span className="whitespace-nowrap">{formatMidSigned(v6.a * v6.n, ' · x')}</span>
          </span>
        )
      },
      {
        label: isEn ? 'Total coefficient' : 'Συνολικός συντελεστής',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`${formatSigned(v6.m * b6)} ${formatMidSigned(v6.a * v6.n)}`}</span>
            <span className="whitespace-nowrap">{`＝ ${formatSigned(ansB6)}`}</span>
          </span>
        )
      }
    ],
    explanation: isEn
      ? `Combining the x terms gives ${formatSigned(v6.m * b6)} · x ${formatMidSigned(v6.a * v6.n, ' · x')} ＝ ${formatSigned(ansB6)} · x.`
      : `Ανάγοντας τους όρους με x προκύπτει ${formatSigned(v6.m * b6)} · x ${formatMidSigned(v6.a * v6.n, ' · x')} ＝ ${formatSigned(ansB6)} · x.`
  });

  // Q7 (10 εκδοχές × 3 μετατοπίσεις deg2 = 30+ μοναδικές ασκήσεις)
  const s6 = seeds[6] ?? 6;
  const v7 = Q7_VARIANTS[s6 % Q7_VARIANTS.length];
  const deg2_7 = v7.deg2 + (Math.floor(s6 / 10) % 3);
  const sumDeg7 = v7.deg1 + deg2_7;
  const q7Correct = `${sumDeg7}${t.degreeSuffix}`;
  const q7Distractors = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20]
    .filter((d) => d !== sumDeg7)
    .map((d) => `${d}${t.degreeSuffix}`);
  qList.push({
    id: 7,
    title: isEn ? 'Degree of Product of Polynomials' : 'Βαθμός Γινομένου Πολυωνύμων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>
          {isEn
            ? `If P(x) is a polynomial of degree ${v7.deg1} and Q(x) is a polynomial of degree ${deg2_7}, what is the degree of P(x) · Q(x)?`
            : `Αν το P(x) είναι πολυώνυμο ${v7.deg1}ου βαθμού και το Q(x) είναι πολυώνυμο ${deg2_7}ου βαθμού, ποιος είναι ο βαθμός του γινομένου P(x) · Q(x);`}
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q7Correct,
    options: buildFourUniqueOptions(q7Correct, q7Distractors, s6),
    tableData: [
      {
        label: isEn ? 'Degree rule' : 'Κανόνας βαθμού γινομένου',
        details: <span className="whitespace-nowrap">{`${v7.deg1} ＋ ${deg2_7} ＝ ${sumDeg7}`}</span>
      }
    ],
    explanation: isEn
      ? `The degree of the product equals the sum of the degrees: ${v7.deg1} ＋ ${deg2_7} ＝ ${sumDeg7}.`
      : `Ο βαθμός του γινομένου ισούται με το άθροισμα των βαθμών: ${v7.deg1} ＋ ${deg2_7} ＝ ${sumDeg7}.`
  });

  // Q8 (10 εκδοχές × 5 μετατοπίσεις b = 50 μοναδικές ασκήσεις)
  const s7 = seeds[7] ?? 7;
  const v8 = Q8_VARIANTS[s7 % Q8_VARIANTS.length];
  const b8 = v8.b + ((Math.floor(s7 / 10) % 5) - 2);
  const sB8 = v8.a + b8;
  const sC8 = v8.a * b8;
  const q8Correct = `1|${sB8}|${sC8}`;
  const q8Distractors = [
    `1|${sC8}|${sB8}`,
    `1|${-sB8}|${sC8}`,
    `1|${sB8}|${-sC8}`,
    `1|${sB8 + 2}|${sC8}`
  ];
  qList.push({
    id: 8,
    title: isEn ? 'Expanding Product of Two Binomials' : 'Ανάπτυγμα Γινομένου Δύο Διωνύμων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expand and simplify:' : 'Αναπτύξτε και απλοποιήστε:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <BinomialFactor m={1} a={v8.a} />
          <span>·</span>
          <BinomialFactor m={1} a={b8} />
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q8Correct,
    options: buildFourUniqueOptions(q8Correct, q8Distractors, s7),
    renderOption: (opt) => {
      const [, bb, cc] = opt.split('|').map(Number);
      return (
        <span className="inline-flex flex-wrap items-center gap-1">
          <Pow base="x" exp="2" />
          <span className="whitespace-nowrap">{formatMidSigned(bb, ' · x')}</span>
          <span className="whitespace-nowrap">{formatMidSigned(cc)}</span>
        </span>
      );
    },
    tableData: [
      {
        label: isEn ? 'Sum (a ＋ b)' : 'Άθροισμα (a ＋ b)',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`${formatSigned(v8.a)} ${formatMidSigned(b8)}`}</span>
            <span className="whitespace-nowrap">{`＝ ${formatSigned(sB8)}`}</span>
          </span>
        )
      },
      {
        label: isEn ? 'Product (a · b)' : 'Γινόμενο (a · b)',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`(${formatSigned(v8.a)}) · (${formatSigned(b8)})`}</span>
            <span className="whitespace-nowrap">{`＝ ${formatSigned(sC8)}`}</span>
          </span>
        )
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Using (x ＋ a)(x ＋ b) ＝' : 'Από τη σχέση (x ＋ a)(x ＋ b) ＝'}</span>
        <Pow base="x" exp="2" className="font-mono font-bold" />
        <span>{isEn ? '＋ (a ＋ b) · x ＋ a · b we get' : '＋ (a ＋ b) · x ＋ a · b προκύπτει'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <Pow base="x" exp="2" />
          <span className="whitespace-nowrap">{formatMidSigned(sB8, ' · x')}</span>
          <span className="whitespace-nowrap">{formatMidSigned(sC8)}</span>
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q9 (10 εκδοχές × 4 μετατοπίσεις b = 40 μοναδικά προβλήματα)
  const s8 = seeds[8] ?? 8;
  const v9 = Q9_VARIANTS[s8 % Q9_VARIANTS.length];
  const b9 = v9.b + ((Math.floor(s8 / 10) % 4) - 1);
  const areaA9 = v9.m * v9.n;
  const areaB9 = v9.m * b9 + v9.a * v9.n;
  const areaC9 = v9.a * b9;
  const q9Correct = `${areaA9}|${areaB9}|${areaC9}`;
  const q9Distractors = [
    `${areaA9}|${-areaB9}|${areaC9}`,
    `${areaA9}|${areaB9}|${-areaC9}`,
    `${v9.m + v9.n}|${areaB9}|${areaC9}`,
    `${areaA9}|${areaB9 + 2}|${areaC9}`
  ];
  qList.push({
    id: 9,
    title: isEn ? 'Rectangle Area as a Polynomial' : 'Πρόβλημα Εμβαδού Ορθογωνίου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'A rectangle has length' : 'Ένα ορθογώνιο έχει μήκος'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`${v9.m} · x`}</span>
          <span className="whitespace-nowrap">{formatMidSigned(v9.a)}</span>
        </span>
        <span>{isEn ? 'and width' : 'και πλάτος'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`${v9.n} · x`}</span>
          <span className="whitespace-nowrap">{formatMidSigned(b9)}</span>
        </span>
        <span>
          {isEn
            ? '. Express its area E(x) as a simplified polynomial.'
            : '. Εκφράστε το εμβαδόν του E(x) ως ανηγμένο πολυώνυμο.'}
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q9Correct,
    options: buildFourUniqueOptions(q9Correct, q9Distractors, s8),
    renderOption: (opt) => {
      const [aa, bb, cc] = opt.split('|').map(Number);
      return <QuadraticExpr a={aa} b={bb} c={cc} />;
    },
    tableData: [
      {
        label: isEn ? 'Expand L · W' : 'Ανάπτυγμα L · W',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>{`${areaA9} ·`}</span>
              <Pow base="x" exp="2" />
            </span>
            <span className="whitespace-nowrap">{formatMidSigned(v9.m * b9, ' · x')}</span>
            <span className="whitespace-nowrap">{formatMidSigned(v9.a * v9.n, ' · x')}</span>
            <span className="whitespace-nowrap">{formatMidSigned(areaC9)}</span>
          </span>
        )
      },
      {
        label: isEn ? 'Combine like terms' : 'Αναγωγή ομοίων όρων',
        details: <QuadraticExpr a={areaA9} b={areaB9} c={areaC9} />
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Area E(x) ＝' : 'Το εμβαδόν E(x) ＝'}</span>
        <span className="font-mono font-bold">
          <QuadraticExpr a={areaA9} b={areaB9} c={areaC9} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q10 (10 εκδοχές × 3 μετατοπίσεις x = 30+ μοναδικά προβλήματα)
  const s9 = seeds[9] ?? 9;
  const v10 = Q10_VARIANTS[s9 % Q10_VARIANTS.length];
  const x10 = v10.x + (Math.floor(s9 / 10) % 3);
  const lenVal10 = v10.m * x10 + v10.a;
  const widVal10 = v10.n * x10 + v10.b;
  const prodVal10 = lenVal10 * widVal10;
  const pA10 = v10.m * v10.n;
  const pB10 = v10.m * v10.b + v10.a * v10.n;
  const pC10 = v10.a * v10.b;
  qList.push({
    id: 10,
    title: isEn ? 'Evaluating Product of Polynomials' : 'Αριθμητική Τιμή Γινομένου Πολυωνύμων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Given' : 'Δίνονται'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`P(x) ＝ ${v10.m} · x`}</span>
          <span className="whitespace-nowrap">{formatMidSigned(v10.a)}</span>
        </span>
        <span>{isEn ? 'and' : 'και'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`Q(x) ＝ ${v10.n} · x`}</span>
          <span className="whitespace-nowrap">{formatMidSigned(v10.b)}</span>
        </span>
        <span>
          {isEn
            ? `. Find the numerical value of the product P(x) · Q(x) for x ＝ ${x10}.`
            : `. Βρείτε την αριθμητική τιμή του γινομένου P(x) · Q(x) όταν x ＝ ${x10}.`}
        </span>
      </span>
    ),
    type: 'input',
    correct: prodVal10,
    tableData: [
      {
        label: isEn ? '1. Expanded product' : '1. Ανηγμένο γινόμενο',
        details: <QuadraticExpr a={pA10} b={pB10} c={pC10} />
      },
      {
        label: isEn ? `2. Evaluate at x ＝ ${x10}` : `2. Υπολογισμός για x ＝ ${x10}`,
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`P(${x10}) · Q(${x10})`}</span>
            <span className="whitespace-nowrap">{`＝ ${lenVal10} · ${widVal10}`}</span>
            <span className="whitespace-nowrap">{`＝ ${prodVal10}`}</span>
          </span>
        )
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expanding gives' : 'Αναπτύσσοντας το γινόμενο προκύπτει'}</span>
        <span className="font-mono font-bold">
          <QuadraticExpr a={pA10} b={pB10} c={pC10} />
        </span>
        <span>
          {isEn
            ? `, and at x ＝ ${x10} we get ${lenVal10} · ${widVal10} ＝ ${prodVal10}.`
            : ` και για x ＝ ${x10} έχουμε ${lenVal10} · ${widVal10} ＝ ${prodVal10}.`}
        </span>
      </span>
    )
  });

  return qList;
}

export default function PollaplasiasmosPolionimonExercises() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/12-pollaplasiasmos-polionimon-ask`;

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
          { '@type': 'ListItem', position: 3, name: t.breadcrumbChapter, item: `${baseUrl}/g-gymnasiou/12-pollaplasiasmos-polionimon` },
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
      backUrl="/g-gymnasiou/12-pollaplasiasmos-polionimon"
      backText={t.backNav}
      showAds={true}
      actionButton={
        <Link
          href="/g-gymnasiou/12-pollaplasiasmos-polionimon"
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