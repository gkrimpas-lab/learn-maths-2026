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

const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Πολυώνυμα | Γ' Γυμνασίου",
    pageDesc: "Διαδραστικές ασκήσεις και προβλήματα στα πολυώνυμα για τη Γ' Γυμνασίου με δεξαμενές εκδοχών, αναλυτικές πράξεις και βαθμολόγηση.",
    backNav: "Θεωρία Κεφ. 08",
    navTheoryBtn: "ΘΕΩΡΙΑ",
    headerBadge: "ΑΣΚΗΣΕΙΣ • ΚΕΦΑΛΑΙΟ 08 • Γ' ΓΥΜΝΑΣΙΟΥ",
    headerTitle: "Πολυώνυμα: Εξάσκηση & Προβλήματα",
    headerDesc: "10 δυναμικές ερωτήσεις και προβλήματα από δεξαμενές πολλαπλών εκδοχών. Απαντήστε και πατήστε «Έλεγχος».",
    btnNewSet: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    resultTitle: "Αποτέλεσμα:",
    feedbackHigh: "Εξαιρετική επίδοση! Κατανοείτε σε βάθος τα πολυώνυμα, τον βαθμό τους και την αναγωγή ομοίων όρων.",
    feedbackMid: "Πολύ καλή προσπάθεια! Μελετήστε τα αναλυτικά βήματα πράξεων παρακάτω στα σημεία που δυσκολευτήκατε.",
    feedbackLow: "Χρειάζεται λίγη ακόμη εξάσκηση. Δείτε τη θεωρία των πολυωνύμων και ξαναδοκιμάστε!",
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
    constDegLabel: "0ός βαθμός",
    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Πολυώνυμα",
    breadcrumbExercises: "Ασκήσεις Πολυωνύμων"
  },
  en: {
    pageTitle: "Exercises: Polynomials | Grade 9",
    pageDesc: "Interactive exercises and problems on polynomials for Grade 9 with multi-variant pools, step-by-step operations, and grading.",
    backNav: "Theory Ch. 08",
    navTheoryBtn: "THEORY",
    headerBadge: "EXERCISES • CHAPTER 08 • GRADE 9",
    headerTitle: "Polynomials: Practice & Problems",
    headerDesc: "10 dynamic questions and problems drawn from multi-variant pools. Answer and click 'Check'.",
    btnNewSet: "NEW EXERCISES",
    resultTitle: "Result:",
    feedbackHigh: "Excellent work! You thoroughly understand polynomials, their degrees, and combining like terms.",
    feedbackMid: "Good effort! Review the detailed step-by-step operations below for any items you missed.",
    feedbackLow: "Needs a bit more practice. Check the theory on polynomials and try a new set!",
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
    constDegLabel: "0th degree",
    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Polynomials",
    breadcrumbExercises: "Polynomials Exercises"
  }
};

// 10 εκδοχές για Q1 (Σωστό / Λάθος - Έννοια & ιδιότητες πολυωνύμων)
const Q1_VARIANTS = [
  { isTrue: true, mode: 'sumOfMonomials' },
  { isTrue: false, mode: 'radicalNotPoly' },
  { isTrue: true, mode: 'degreeMaxTerm' },
  { isTrue: false, mode: 'addExponentsLike' },
  { isTrue: true, mode: 'descendingForm' },
  { isTrue: false, mode: 'negativeVarExp' },
  { isTrue: true, mode: 'likeTermsSameExp' },
  { isTrue: true, mode: 'constDegreeZero' },
  { isTrue: false, mode: 'unlikeCombine' },
  { isTrue: true, mode: 'zeroPolyNoDeg' }
];

function renderQ1Statement(v, isEn, mult) {
  const k1 = 2 + (mult % 7);
  const k2 = 3 + ((mult * 2) % 7);
  if (v.mode === 'sumOfMonomials') {
    return isEn
      ? 'A polynomial is a sum of monomials (terms) that can be written in a single variable.'
      : 'Πολυώνυμο ονομάζεται το άθροισμα μονωνύμων (όρων) που μπορεί να γραφεί με μία μεταβλητή.';
  }
  if (v.mode === 'radicalNotPoly') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The expression' : 'Η παράσταση'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${k1} ·`}</span>
          <Pow base="x" exp="2" />
          <span>{`＋ ${k2} ·`}</span>
          <Radical>x</Radical>
        </span>
        <span>{isEn ? 'is a polynomial.' : 'είναι πολυώνυμο.'}</span>
      </span>
    );
  }
  if (v.mode === 'degreeMaxTerm') {
    return isEn
      ? 'The degree of a non-zero polynomial equals the greatest exponent of the variable among its non-zero terms.'
      : 'Ο βαθμός ενός μη μηδενικού πολυωνύμου ισούται με τον μεγαλύτερο εκθέτη της μεταβλητής ανάμεσα στους όρους του.';
  }
  if (v.mode === 'addExponentsLike') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Combining like terms' : 'Ανάγοντας τους όμοιους όρους'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${k1} ·`}</span>
          <Pow base="x" exp="2" />
          <span>{`＋ ${k2} ·`}</span>
          <Pow base="x" exp="2" />
        </span>
        <span>{isEn ? 'gives' : 'προκύπτει'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${k1 + k2} ·`}</span>
          <Pow base="x" exp="4" />
        </span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'descendingForm') {
    return isEn
      ? 'A polynomial is in standard descending form when its terms are ordered from highest to lowest degree.'
      : 'Ένα πολυώνυμο βρίσκεται σε κανονική (φθίνουσα) μορφή όταν οι όροι του είναι διατεταγμένοι από τον μεγαλύτερο στον μικρότερο βαθμό.';
  }
  if (v.mode === 'negativeVarExp') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The expression' : 'Η παράσταση'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${k1} ·`}</span>
          <Pow base="x" exp="2" />
          <span>＋</span>
          <Frac num={k2} den="x" small />
        </span>
        <span>{isEn ? 'is a polynomial.' : 'είναι πολυώνυμο.'}</span>
      </span>
    );
  }
  if (v.mode === 'likeTermsSameExp') {
    return isEn
      ? 'Terms with the same variable raised to the same exponent are called like terms.'
      : 'Όροι που περιέχουν την ίδια μεταβλητή υψωμένη στον ίδιο εκθέτη ονομάζονται όμοιοι όροι.';
  }
  if (v.mode === 'constDegreeZero') {
    return isEn
      ? 'A non-zero constant polynomial has degree 0.'
      : 'Ένα μη μηδενικό σταθερό πολυώνυμο έχει βαθμό 0.';
  }
  if (v.mode === 'unlikeCombine') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The terms' : 'Οι όροι'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${k1} ·`}</span>
          <Pow base="x" exp="2" />
        </span>
        <span>{isEn ? 'and' : 'και'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${k2} · x`}</span>
        <span>{isEn ? 'are like terms.' : 'είναι όμοιοι όροι.'}</span>
      </span>
    );
  }
  return isEn
    ? 'The zero polynomial (0) has no defined degree.'
    : 'Το μηδενικό πολυώνυμο (0) δεν έχει ορισμένο βαθμό.';
}

// 10 εκδοχές για Q2 (MCQ - Βαθμός πολυωνύμου)
const Q2_VARIANTS = [
  { deg: 3, a: 4, b: -7, c: 2 },
  { deg: 4, a: -3, b: 5, c: -8 },
  { deg: 2, a: 6, b: 3, c: -5 },
  { deg: 5, a: 2, b: -9, c: 4 },
  { deg: 3, a: -5, b: 8, c: 1 },
  { deg: 4, a: 7, b: -2, c: -6 },
  { deg: 2, a: -8, b: 4, c: 9 },
  { deg: 6, a: 3, b: -5, c: 2 },
  { deg: 3, a: 9, b: 1, c: -4 },
  { deg: 5, a: -4, b: 6, c: -3 }
];

// 10 εκδοχές για Q3 (Input - Συντελεστής του x²)
const Q3_VARIANTS = [
  { a: 5, b: -3, c: 7 },
  { a: -4, b: 6, c: -2 },
  { a: 8, b: 2, c: -9 },
  { a: -7, b: -5, c: 4 },
  { a: 3, b: 9, c: 1 },
  { a: -6, b: 4, c: -5 },
  { a: 10, b: -3, c: 2 },
  { a: -9, b: 7, c: -1 },
  { a: 6, b: -8, c: 5 },
  { a: -2, b: 11, c: -6 }
];

// 10 εκδοχές για Q4 (Input - Συντελεστής του x)
const Q4_VARIANTS = [
  { a: 3, b: -6, c: 4 },
  { a: 5, b: 8, c: -2 },
  { a: 2, b: -9, c: 7 },
  { a: 4, b: 11, c: -5 },
  { a: 6, b: -4, c: 3 },
  { a: 1, b: 7, c: -8 },
  { a: 7, b: -12, c: 2 },
  { a: 3, b: 14, c: -6 },
  { a: 5, b: -7, c: 9 },
  { a: 2, b: -15, c: 4 }
];

// 10 εκδοχές για Q5 (Input - Σταθερός όρος)
const Q5_VARIANTS = [
  { a: 4, b: 3, c: -8 },
  { a: 2, b: -5, c: 11 },
  { a: 6, b: 2, c: -13 },
  { a: 3, b: -7, c: 9 },
  { a: 5, b: 4, c: -15 },
  { a: 7, b: -2, c: 14 },
  { a: 1, b: 6, c: -12 },
  { a: 4, b: -9, c: 16 },
  { a: 8, b: 1, c: -10 },
  { a: 3, b: -4, c: 18 }
];

// 10 εκδοχές για Q6 (MCQ - Αναγωγή ομοίων όρων σε πολυώνυμο)
const Q6_VARIANTS = [
  { a1: 4, a2: 2, b1: -5, b2: 8, c: 3 },
  { a1: 6, a2: -2, b1: 3, b2: 5, c: -4 },
  { a1: 5, a2: 3, b1: -7, b2: 2, c: 6 },
  { a1: 7, a2: -3, b1: 4, b2: -9, c: 1 },
  { a1: 3, a2: 4, b1: -2, b2: 7, c: -5 },
  { a1: 8, a2: -4, b1: 6, b2: -1, c: 2 },
  { a1: 2, a2: 5, b1: -8, b2: 3, c: -7 },
  { a1: 9, a2: -5, b1: 2, b2: 6, c: -3 },
  { a1: 4, a2: 3, b1: -6, b2: 9, c: -2 },
  { a1: 6, a2: -1, b1: -4, b2: 7, c: 5 }
];

// 10 εκδοχές για Q7 (Input - Αριθμητική τιμή πολυωνύμου σε x)
const Q7_VARIANTS = [
  { a: 2, b: 3, c: -4, x: 2 },
  { a: 3, b: -2, c: 5, x: 2 },
  { a: 1, b: 4, c: -3, x: 3 },
  { a: 4, b: -5, c: 2, x: 2 },
  { a: 2, b: -3, c: 7, x: 3 },
  { a: 5, b: -4, c: 1, x: 2 },
  { a: 1, b: 2, c: -5, x: 4 },
  { a: 3, b: -6, c: 8, x: 2 },
  { a: 2, b: 1, c: -6, x: 3 },
  { a: 4, b: -3, c: 5, x: 2 }
];

// 10 εκδοχές για Q8 (MCQ - Κανονική/φθίνουσα διάταξη όρων)
const Q8_VARIANTS = [
  { a: 3, b: -4, c: 5 },
  { a: 5, b: 2, c: -7 },
  { a: 2, b: -6, c: 9 },
  { a: 4, b: 3, c: -8 },
  { a: 6, b: -5, c: 2 },
  { a: 1, b: 7, c: -4 },
  { a: 7, b: -3, c: 6 },
  { a: 2, b: 8, c: -5 },
  { a: 5, b: -9, c: 3 },
  { a: 3, b: 6, c: -2 }
];

// 10 εκδοχές για Q9 (Problem - Μοντέλο κόστους/τιμής σε ευρώ)
const Q9_VARIANTS = [
  { fixed: 15, perUnit: 8, x: 4 },
  { fixed: 20, perUnit: 6, x: 5 },
  { fixed: 12, perUnit: 10, x: 3 },
  { fixed: 25, perUnit: 5, x: 6 },
  { fixed: 18, perUnit: 7, x: 4 },
  { fixed: 30, perUnit: 4, x: 5 },
  { fixed: 10, perUnit: 12, x: 3 },
  { fixed: 22, perUnit: 9, x: 2 },
  { fixed: 16, perUnit: 11, x: 4 },
  { fixed: 28, perUnit: 6, x: 3 }
];

// 10 εκδοχές για Q10 (Problem - Δεύτερος βαθμός πολυωνυμικού μοντέλου P(x) = a·x² + b·x + c)
const Q10_VARIANTS = [
  { a: 2, b: 10, c: 5, x: 3 },
  { a: 3, b: 8, c: 4, x: 2 },
  { a: 1, b: 12, c: 6, x: 3 },
  { a: 4, b: 6, c: 10, x: 2 },
  { a: 2, b: 15, c: 3, x: 2 },
  { a: 5, b: 4, c: 8, x: 2 },
  { a: 3, b: 10, c: 2, x: 2 },
  { a: 1, b: 8, c: 12, x: 4 },
  { a: 2, b: 6, c: 14, x: 3 },
  { a: 4, b: 5, c: 7, x: 2 }
];

function buildQuestionsFromSeeds(seeds, isEn, t) {
  const qList = [];

  // Q1
  const s0 = seeds[0] ?? 0;
  const v1 = Q1_VARIANTS[s0 % Q1_VARIANTS.length];
  const mult1 = Math.floor(s0 / 10);
  qList.push({
    id: 1,
    title: isEn ? 'Definition & Properties of Polynomials' : 'Έννοια & Ιδιότητες Πολυωνύμων',
    prompt: renderQ1Statement(v1, isEn, mult1),
    type: 'tf',
    correct: v1.isTrue ? t.trueLabel : t.falseLabel,
    options: [t.trueLabel, t.falseLabel],
    explanation: isEn
      ? 'A polynomial is a sum of monomial terms with non-negative integer variable exponents; its degree is the greatest exponent among non-zero terms.'
      : 'Πολυώνυμο είναι το άθροισμα μονωνύμων με φυσικούς εκθέτες μεταβλητών και ο βαθμός του είναι ο μεγαλύτερος εκθέτης των μη μηδενικών όρων του.'
  });

  // Q2
  const s1 = seeds[1] ?? 1;
  const v2 = Q2_VARIANTS[s1 % Q2_VARIANTS.length];
  const deg2 = v2.deg + (Math.floor(s1 / 10) % 2);
  const q2Correct = `${deg2}${t.degreeSuffix}`;
  const q2Distractors = [1, 2, 3, 4, 5, 6, 7]
    .filter((d) => d !== deg2)
    .map((d) => `${d}${t.degreeSuffix}`);
  qList.push({
    id: 2,
    title: isEn ? 'Degree of a Polynomial' : 'Βαθμός Πολυωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Find the degree of the polynomial:' : 'Βρείτε τον βαθμό του πολυωνύμου:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`P(x) ＝ ${formatSigned(v2.a)} ·`}</span>
            <Pow base="x" exp={deg2} />
          </span>
          <span className="whitespace-nowrap">{formatMidSigned(v2.b, ' · x')}</span>
          <span className="whitespace-nowrap">{formatMidSigned(v2.c)}</span>
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q2Correct,
    options: buildFourUniqueOptions(q2Correct, q2Distractors, s1),
    tableData: [
      {
        label: isEn ? 'Highest exponent' : 'Μεγαλύτερος εκθέτης',
        details: <span className="whitespace-nowrap">{`max(${deg2}, 1, 0) ＝ ${deg2}`}</span>
      }
    ],
    explanation: isEn
      ? `The highest exponent of x is ${deg2}, so P(x) has ${q2Correct}.`
      : `Ο μεγαλύτερος εκθέτης του x είναι το ${deg2}, άρα το πολυώνυμο είναι ${q2Correct}.`
  });

  // Q3
  const s2 = seeds[2] ?? 2;
  const v3 = Q3_VARIANTS[s2 % Q3_VARIANTS.length];
  const a3 = v3.a + ((Math.floor(s2 / 10) % 5) - 2);
  qList.push({
    id: 3,
    title: isEn ? 'Coefficient of x²' : 'Συντελεστής του x²',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'What is the coefficient of ' : 'Ποιος είναι ο συντελεστής του '}</span>
        <Pow base="x" exp="2" className="font-mono font-bold" />
        <span>{isEn ? ' in ' : ' στο πολυώνυμο '}</span>
        <span className="font-mono font-bold">
          <span>P(x) ＝ </span>
          <QuadraticExpr a={a3} b={v3.b} c={v3.c} />
        </span>
        <span>{isEn ? '?' : ';'}</span>
      </span>
    ),
    type: 'input',
    correct: a3,
    tableData: [
      {
        label: isEn ? 'Quadratic term' : 'Τετραγωνικός όρος',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${formatSigned(a3)} ·`}</span>
            <Pow base="x" exp="2" />
          </span>
        )
      }
    ],
    explanation: isEn
      ? `The term with x^2 is ${formatSigned(a3)} · x^2, so the coefficient is ${formatSigned(a3)}.`
      : `Ο όρος με x² είναι ${formatSigned(a3)} · x², άρα ο συντελεστής του είναι ${formatSigned(a3)}.`
  });

  // Q4
  const s3 = seeds[3] ?? 3;
  const v4 = Q4_VARIANTS[s3 % Q4_VARIANTS.length];
  const b4 = v4.b + ((Math.floor(s3 / 10) % 5) - 2);
  qList.push({
    id: 4,
    title: isEn ? 'Coefficient of x' : 'Συντελεστής του x',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'What is the coefficient of x in' : 'Ποιος είναι ο συντελεστής του x στο πολυώνυμο'}</span>
        <span className="font-mono font-bold">
          <span>P(x) ＝ </span>
          <QuadraticExpr a={v4.a} b={b4} c={v4.c} />
        </span>
        <span>{isEn ? '?' : ';'}</span>
      </span>
    ),
    type: 'input',
    correct: b4,
    tableData: [
      {
        label: isEn ? 'Linear term' : 'Γραμμικός όρος',
        details: <span className="whitespace-nowrap">{`${formatSigned(b4)} · x`}</span>
      }
    ],
    explanation: isEn
      ? `The term with x is ${formatSigned(b4)} · x, so the coefficient is ${formatSigned(b4)}.`
      : `Ο όρος με x είναι ${formatSigned(b4)} · x, άρα ο συντελεστής του είναι ${formatSigned(b4)}.`
  });

  // Q5
  const s4 = seeds[4] ?? 4;
  const v5 = Q5_VARIANTS[s4 % Q5_VARIANTS.length];
  const c5 = v5.c + ((Math.floor(s4 / 10) % 6) - 2);
  qList.push({
    id: 5,
    title: isEn ? 'Constant Term of a Polynomial' : 'Σταθερός Όρος Πολυωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'What is the constant term of' : 'Ποιος είναι ο σταθερός όρος του πολυωνύμου'}</span>
        <span className="font-mono font-bold">
          <span>P(x) ＝ </span>
          <QuadraticExpr a={v5.a} b={v5.b} c={c5} />
        </span>
        <span>{isEn ? '?' : ';'}</span>
      </span>
    ),
    type: 'input',
    correct: c5,
    tableData: [
      {
        label: isEn ? 'Constant term' : 'Σταθερός όρος',
        details: <span className="whitespace-nowrap">{formatSigned(c5)}</span>
      }
    ],
    explanation: isEn
      ? `The constant term (without x) is ${formatSigned(c5)}.`
      : `Ο σταθερός όρος (χωρίς x) του πολυωνύμου είναι ${formatSigned(c5)}.`
  });

  // Q6
  const s5 = seeds[5] ?? 5;
  const v6 = Q6_VARIANTS[s5 % Q6_VARIANTS.length];
  const sumA6 = v6.a1 + v6.a2;
  const sumB6 = v6.b1 + v6.b2;
  const q6Correct = `${sumA6}|${sumB6}|${v6.c}`;
  const q6Distractors = [
    `${sumA6}|${-sumB6}|${v6.c}`,
    `${v6.a1 - v6.a2 === sumA6 ? sumA6 + 2 : v6.a1 - v6.a2}|${sumB6}|${v6.c}`,
    `${sumA6}|${sumB6}|${-v6.c}`,
    `${sumA6}|${v6.b1 - v6.b2}|${v6.c}`
  ];
  qList.push({
    id: 6,
    title: isEn ? 'Combining Like Terms' : 'Αναγωγή Ομοίων Όρων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Simplify by combining like terms:' : 'Απλοποιήστε κάνοντας αναγωγή των ομοίων όρων:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${v6.a1} ·`}</span>
            <Pow base="x" exp="2" />
          </span>
          <span className="whitespace-nowrap">{formatMidSigned(v6.b1, ' · x')}</span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${formatMidSigned(v6.a2)} ·`}</span>
            <Pow base="x" exp="2" />
          </span>
          <span className="whitespace-nowrap">{formatMidSigned(v6.b2, ' · x')}</span>
          <span className="whitespace-nowrap">{formatMidSigned(v6.c)}</span>
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q6Correct,
    options: buildFourUniqueOptions(q6Correct, q6Distractors, s5),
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
        details: <span className="whitespace-nowrap">{`${v6.a1} ${formatMidSigned(v6.a2)} ＝ ${sumA6}`}</span>
      },
      {
        label: isEn ? 'x terms' : 'Όροι x',
        details: <span className="whitespace-nowrap">{`${formatSigned(v6.b1)} ${formatMidSigned(v6.b2)} ＝ ${formatSigned(sumB6)}`}</span>
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Simplified polynomial:' : 'Ανηγμένο πολυώνυμο:'}</span>
        <span className="font-mono font-bold">
          <QuadraticExpr a={sumA6} b={sumB6} c={v6.c} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q7
  const s6 = seeds[6] ?? 6;
  const v7 = Q7_VARIANTS[s6 % Q7_VARIANTS.length];
  const x7 = v7.x + (Math.floor(s6 / 10) % 2);
  const val7 = v7.a * (x7 * x7) + v7.b * x7 + v7.c;
  qList.push({
    id: 7,
    title: isEn ? 'Numerical Value of a Polynomial' : 'Αριθμητική Τιμή Πολυωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Given' : 'Δίνεται το πολυώνυμο'}</span>
        <span className="font-mono font-bold">
          <span>P(x) ＝ </span>
          <QuadraticExpr a={v7.a} b={v7.b} c={v7.c} />
        </span>
        <span>
          {isEn
            ? `, calculate P(${x7}).`
            : `, υπολογίστε την τιμή P(${x7}).`}
        </span>
      </span>
    ),
    type: 'input',
    correct: val7,
    tableData: [
      {
        label: isEn ? `Substitute x ＝ ${x7}` : `Αντικατάσταση x ＝ ${x7}`,
        details: (
          <span className="whitespace-nowrap">
            {`${v7.a} · (${x7 * x7}) ${formatMidSigned(v7.b * x7)} ${formatMidSigned(v7.c)} ＝ ${val7}`}
          </span>
        )
      }
    ],
    explanation: isEn
      ? `Substituting x ＝ ${x7} gives P(${x7}) ＝ ${val7}.`
      : `Αντικαθιστώντας x ＝ ${x7} προκύπτει P(${x7}) ＝ ${val7}.`
  });

  // Q8
  const s7 = seeds[7] ?? 7;
  const v8 = Q8_VARIANTS[s7 % Q8_VARIANTS.length];
  const c8 = v8.c + ((Math.floor(s7 / 10) % 5) - 2);
  const q8Correct = `${v8.a}|${v8.b}|${c8}`;
  const q8Distractors = [
    `${v8.b}|${v8.a}|${c8}`,
    `${c8}|${v8.b}|${v8.a}`,
    `${v8.a}|${-v8.b}|${c8}`,
    `${v8.a}|${v8.b}|${-c8}`
  ];
  qList.push({
    id: 8,
    title: isEn ? 'Standard Descending Form' : 'Κανονική (Φθίνουσα) Μορφή Πολυωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Write in descending order of powers of x:' : 'Γράψτε σε φθίνουσα διάταξη ως προς τις δυνάμεις του x:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`${formatMidSigned(v8.b, ' · x').replace(/^＋\s*/, '')}`}</span>
          <span className="whitespace-nowrap">{formatMidSigned(c8)}</span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`＋ ${v8.a} ·`}</span>
            <Pow base="x" exp="2" />
          </span>
        </span>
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
        label: isEn ? 'Descending order' : 'Φθίνουσα σειρά',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Pow base="x" exp="2" />
            <span>→ x →</span>
            <span>{isEn ? 'constant' : 'σταθερός'}</span>
          </span>
        )
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Descending form:' : 'Φθίνουσα μορφή:'}</span>
        <span className="font-mono font-bold">
          <QuadraticExpr a={v8.a} b={v8.b} c={c8} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q9
  const s8 = seeds[8] ?? 8;
  const v9 = Q9_VARIANTS[s8 % Q9_VARIANTS.length];
  const x9 = v9.x + (Math.floor(s8 / 10) % 3);
  const cost9 = v9.fixed + v9.perUnit * x9;
  qList.push({
    id: 9,
    title: isEn ? 'Linear Cost Polynomial Problem' : 'Πρόβλημα Γραμμικού Πολυωνύμου Κόστους',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>
          {isEn
            ? `A workshop charges a fixed fee of ${v9.fixed} € plus ${v9.perUnit} € per item x. Find the total cost for x ＝ ${x9} items.`
            : `Ένα εργαστήριο χρεώνει πάγιο ${v9.fixed} € και ${v9.perUnit} € για κάθε αντικείμενο x. Βρείτε το συνολικό κόστος όταν x ＝ ${x9}.`}
        </span>
      </span>
    ),
    type: 'input',
    unit: '€',
    correct: cost9,
    tableData: [
      {
        label: isEn ? 'Cost polynomial' : 'Πολυώνυμο κόστους',
        details: <span className="whitespace-nowrap">{`K(x) ＝ ${v9.perUnit} · x ＋ ${v9.fixed}`}</span>
      },
      {
        label: isEn ? `Evaluate at x ＝ ${x9}` : `Υπολογισμός για x ＝ ${x9}`,
        details: <span className="whitespace-nowrap">{`K(${x9}) ＝ ${v9.perUnit} · ${x9} ＋ ${v9.fixed} ＝ ${cost9}`}</span>
      }
    ],
    explanation: isEn
      ? `Total cost is K(${x9}) ＝ ${v9.perUnit} · ${x9} ＋ ${v9.fixed} ＝ ${cost9} €.`
      : `Το συνολικό κόστος είναι K(${x9}) ＝ ${v9.perUnit} · ${x9} ＋ ${v9.fixed} ＝ ${cost9} €.`
  });

  // Q10
  const s9 = seeds[9] ?? 9;
  const v10 = Q10_VARIANTS[s9 % Q10_VARIANTS.length];
  const x10 = v10.x + (Math.floor(s9 / 10) % 2);
  const val10 = v10.a * (x10 * x10) + v10.b * x10 + v10.c;
  qList.push({
    id: 10,
    title: isEn ? 'Quadratic Polynomial Model' : 'Πρόβλημα Τριωνυμικού Μοντέλου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Given the polynomial' : 'Δίνεται το πολυώνυμο'}</span>
        <span className="font-mono font-bold">
          <span>P(x) ＝ </span>
          <QuadraticExpr a={v10.a} b={v10.b} c={v10.c} />
        </span>
        <span>
          {isEn
            ? `, calculate P(${x10}).`
            : `, υπολογίστε την τιμή P(${x10}).`}
        </span>
      </span>
    ),
    type: 'input',
    correct: val10,
    tableData: [
      {
        label: isEn ? `Substitute x ＝ ${x10}` : `Αντικατάσταση x ＝ ${x10}`,
        details: (
          <span className="whitespace-nowrap">
            {`${v10.a} · (${x10 * x10}) ＋ ${v10.b} · ${x10} ＋ ${v10.c} ＝ ${val10}`}
          </span>
        )
      }
    ],
    explanation: isEn
      ? `For x ＝ ${x10}, P(${x10}) ＝ ${val10}.`
      : `Για x ＝ ${x10}, προκύπτει P(${x10}) ＝ ${val10}.`
  });

  return qList;
}

export default function PolionimaExercises() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/09-polionima-ask`;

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
          { '@type': 'ListItem', position: 3, name: t.breadcrumbChapter, item: `${baseUrl}/g-gymnasiou/09-polionima` },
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
      backUrl="/g-gymnasiou/09-polionima"
      backText={t.backNav}
      showAds={true}
      actionButton={
        <Link
          href="/g-gymnasiou/09-polionima"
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