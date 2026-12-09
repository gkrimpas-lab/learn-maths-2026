import React, { useState, useCallback } from 'react';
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

function Radical({ children, className = '' }) {
  return (
    <span className={`inline-flex items-center align-middle font-mono shrink-0 mx-0.5 ${className}`}>
      <svg
        viewBox="0 0 12 24"
        className="w-[0.52em] h-[1.12em] shrink-0 text-current overflow-visible"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M1 13 L3.5 13 L6.5 21 L12 2" />
      </svg>
      <span className="border-t-[1.8px] border-current pl-0.5 pr-1 py-0 leading-none text-[0.95em]">
        {children}
      </span>
    </span>
  );
}

function Frac({ num, den, small = false, className = '' }) {
  const sizeClass = small ? 'text-[0.8em] leading-none' : 'text-[0.86em] leading-none';
  return (
    <span
      className={`inline-grid grid-rows-[1fr_auto_1fr] items-center justify-items-center whitespace-nowrap align-middle mx-0.5 font-mono ${sizeClass} ${className}`}
    >
      <span className="px-1 pb-0.5">{num}</span>
      <span className="w-full border-t border-current" />
      <span className="px-1 pt-0.5">{den}</span>
    </span>
  );
}

function ComplexFrac({ num, den, className = '' }) {
  return (
    <span
      className={`inline-grid grid-rows-[1fr_auto_1fr] items-center justify-items-center whitespace-nowrap align-middle mx-1 font-mono text-[0.9em] leading-none ${className}`}
    >
      <span className="px-1.5 pb-1">{num}</span>
      <span className="w-full border-t-[2.4px] border-current" />
      <span className="px-1.5 pt-1">{den}</span>
    </span>
  );
}

function Pow({ base, exp, className = '' }) {
  return (
    <span className={`inline-flex items-baseline whitespace-nowrap ${className}`}>
      <span>{base}</span>
      <sup className="text-[0.72em] leading-none ml-0.5">{exp}</sup>
    </span>
  );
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

  let extra = 1;
  while (unique.length < 3) {
    const fallback = `${correct} (${extra++})`;
    if (!seen.has(fallback)) {
      seen.add(fallback);
      unique.push(fallback);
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

const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Μονώνυμα | Γ' Γυμνασίου",
    pageDesc: "Διαδραστικές ασκήσεις και προβλήματα στα μονώνυμα για τη Γ' Γυμνασίου με δεξαμενές εκδοχών, αναλυτική βαθμολόγηση και βήματα λύσης.",
    backNav: "Θεωρία Κεφ. 07",
    navTheoryBtn: "ΘΕΩΡΙΑ",
    headerBadge: "ΑΣΚΗΣΕΙΣ • ΚΕΦΑΛΑΙΟ 07 • Γ' ΓΥΜΝΑΣΙΟΥ",
    headerTitle: "Μονώνυμα: Εξάσκηση & Προβλήματα",
    headerDesc: "10 δυναμικές ερωτήσεις και αυτούσια προβλήματα από δεξαμενές πολλαπλών εκδοχών. Απαντήστε και πατήστε «Έλεγχος».",
    btnNewSet: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    resultTitle: "Αποτέλεσμα:",
    feedbackHigh: "Εξαιρετική επίδοση! Κατανοείτε σε βάθος τα μονώνυμα, τον βαθμό και την αριθμητική τιμή.",
    feedbackMid: "Πολύ καλή προσπάθεια! Μελετήστε τα αναλυτικά βήματα παρακάτω στα σημεία που δυσκολευτήκατε.",
    feedbackLow: "Χρειάζεται λίγη ακόμη εξάσκηση. Δείτε τη θεωρία των μονωνύμων και ξαναδοκιμάστε!",
    btnRetry: "ΔΟΚΙΜΑΣΤΕ ΝΕΟ ΣΕΤ",
    badgeCorrect: "✓ Σωστό",
    badgeIncorrect: "✗ Λάθος",
    placeholderInput: "Απάντηση...",
    tableColStep: "Στοιχείο / Βήμα",
    tableColDetails: "Ανάλυση Δεδομένων",
    correctAnswerLabel: "Σωστή Απάντηση:",
    footerAnswered: "ΑΠΑΝΤΗΘΗΚΑΝ",
    footerScore: "ΣΚΟΡ",
    btnCheck: "ΕΛΕΓΧΟΣ",
    trueLabel: "Σωστό",
    falseLabel: "Λάθος",
    degreeSuffix: "ος βαθμός",
    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Μονώνυμα",
    breadcrumbExercises: "Ασκήσεις Μονωνύμων"
  },
  en: {
    pageTitle: "Exercises: Monomials | Grade 9",
    pageDesc: "Interactive exercises and problems on monomials for Grade 9 with multi-variant pools, detailed grading, and step-by-step solutions.",
    backNav: "Theory Ch. 07",
    navTheoryBtn: "THEORY",
    headerBadge: "EXERCISES • CHAPTER 07 • GRADE 9",
    headerTitle: "Monomials: Practice & Problems",
    headerDesc: "10 dynamic questions and problems drawn from multi-variant pools. Answer and click 'Check'.",
    btnNewSet: "NEW EXERCISES",
    resultTitle: "Result:",
    feedbackHigh: "Excellent work! You have a strong command of monomials, degrees, and numerical values.",
    feedbackMid: "Good effort! Review the detailed steps below for any items you missed.",
    feedbackLow: "Needs a bit more practice. Check the monomials theory and try a new set!",
    btnRetry: "TRY NEW SET",
    badgeCorrect: "✓ Correct",
    badgeIncorrect: "✗ Incorrect",
    placeholderInput: "Answer...",
    tableColStep: "Element / Step",
    tableColDetails: "Data Breakdown",
    correctAnswerLabel: "Correct Answer:",
    footerAnswered: "ANSWERED",
    footerScore: "SCORE",
    btnCheck: "CHECK",
    trueLabel: "True",
    falseLabel: "False",
    degreeSuffix: "th degree",
    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Monomials",
    breadcrumbExercises: "Monomials Exercises"
  }
};

// 10 εκδοχές για Q1
const Q1_VARIANTS = [
  { isTrueStatement: true, mode: 'natural' },
  { isTrueStatement: false, mode: 'negativeExp' },
  { isTrueStatement: false, mode: 'divisionByVar' },
  { isTrueStatement: true, mode: 'constantZeroExp' },
  { isTrueStatement: false, mode: 'radicalVar' },
  { isTrueStatement: true, mode: 'onlyProduct' },
  { isTrueStatement: false, mode: 'zeroHasDegree' },
  { isTrueStatement: true, mode: 'zeroNoDegree' },
  { isTrueStatement: false, mode: 'fractionExp' },
  { isTrueStatement: true, mode: 'oppositeSameLiteral' }
];

function renderQ1Statement(variant, isEn) {
  if (variant.mode === 'natural') {
    return isEn
      ? 'In a monomial, all exponents of the variables in its literal part are natural numbers (0, 1, 2, ...).'
      : 'Σε ένα μονώνυμο, όλοι οι εκθέτες των μεταβλητών στο κύριο μέρος του είναι φυσικοί αριθμοί (0, 1, 2, ...).';
  }
  if (variant.mode === 'negativeExp') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The expression' : 'Η παράσταση'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>4 ·</span>
          <Pow base="x" exp="－2" />
        </span>
        <span>{isEn ? 'is a monomial because it has a coefficient.' : 'είναι μονώνυμο επειδή έχει συντελεστή.'}</span>
      </span>
    );
  }
  if (variant.mode === 'divisionByVar') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The expression' : 'Η παράσταση'}</span>
        <span className="inline-flex items-center whitespace-nowrap font-mono font-bold">
          <Frac num="5" den="x" small />
        </span>
        <span>{isEn ? 'is a monomial.' : 'είναι μονώνυμο.'}</span>
      </span>
    );
  }
  if (variant.mode === 'constantZeroExp') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>
          {isEn
            ? 'Every non-zero constant number is a monomial of degree 0 (for example,'
            : 'Κάθε μη μηδενικός σταθερός αριθμός είναι μονώνυμο 0ού βαθμού (π.χ.'}
        </span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>7 ＝ 7 ·</span>
          <Pow base="x" exp="0" />
        </span>
        <span>).</span>
      </span>
    );
  }
  if (variant.mode === 'radicalVar') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The expression' : 'Η παράσταση'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>3 ·</span>
          <Radical>x</Radical>
        </span>
        <span>{isEn ? 'is a monomial.' : 'είναι μονώνυμο.'}</span>
      </span>
    );
  }
  if (variant.mode === 'onlyProduct') {
    return isEn
      ? 'Between variables in a monomial, only multiplication is indicated.'
      : 'Μεταξύ των μεταβλητών ενός μονωνύμου σημειώνεται μόνο η πράξη του πολλαπλασιασμού.';
  }
  if (variant.mode === 'zeroHasDegree') {
    return isEn
      ? 'The zero monomial (the number 0) has degree equal to 0.'
      : 'Το μηδενικό μονώνυμο (ο αριθμός 0) έχει βαθμό ίσο με 0.';
  }
  if (variant.mode === 'zeroNoDegree') {
    return isEn
      ? 'The zero monomial (the number 0) has no defined degree.'
      : 'Το μηδενικό μονώνυμο (ο αριθμός 0) δεν έχει ορισμένο βαθμό.';
  }
  if (variant.mode === 'fractionExp') {
    return isEn
      ? 'A monomial can have a negative exponent on a variable as long as its coefficient is positive.'
      : 'Ένα μονώνυμο μπορεί να έχει αρνητικό εκθέτη σε μεταβλητή αρκεί ο συντελεστής του να είναι θετικός.';
  }
  return isEn
    ? 'Opposite monomials are like monomials with opposite coefficients.'
    : 'Αντίθετα μονώνυμα λέγονται τα όμοια μονώνυμα που έχουν αντίθετους συντελεστές.';
}

// 10 εκδοχές για Q2
const Q2_VARIANTS = [
  { c: -5, e1: 2, e2: 1, v1: 'x', v2: 'y' },
  { c: 6, e1: 3, e2: 2, v1: 'a', v2: 'b' },
  { c: -4, e1: 1, e2: 4, v1: 'x', v2: 'y' },
  { c: 8, e1: 2, e2: 3, v1: 'a', v2: 'b' },
  { c: -7, e1: 3, e2: 1, v1: 'x', v2: 'y' },
  { c: 3, e1: 4, e2: 2, v1: 'a', v2: 'b' },
  { c: -9, e1: 2, e2: 2, v1: 'x', v2: 'y' },
  { c: 5, e1: 1, e2: 3, v1: 'a', v2: 'b' },
  { c: -2, e1: 4, e2: 1, v1: 'x', v2: 'y' },
  { c: 7, e1: 2, e2: 4, v1: 'a', v2: 'b' }
];

// 10 εκδοχές για Q3
const Q3_VARIANTS = [
  { coef: -8, e1: 3, e2: 2 },
  { coef: 7, e1: 2, e2: 4 },
  { coef: -5, e1: 1, e2: 3 },
  { coef: 9, e1: 4, e2: 1 },
  { coef: -11, e1: 2, e2: 2 },
  { coef: 4, e1: 3, e2: 1 },
  { coef: -6, e1: 1, e2: 4 },
  { coef: 12, e1: 2, e2: 3 },
  { coef: -3, e1: 4, e2: 2 },
  { coef: 10, e1: 3, e2: 3 }
];

// 10 εκδοχές για Q4
const Q4_VARIANTS = [
  { coef: 5, expX: 3, expY: 2, askX: true },
  { coef: -4, expX: 2, expY: 5, askX: false },
  { coef: 7, expX: 4, expY: 1, askX: true },
  { coef: -6, expX: 1, expY: 4, askX: false },
  { coef: 8, expX: 5, expY: 2, askX: true },
  { coef: -3, expX: 3, expY: 6, askX: false },
  { coef: 9, expX: 2, expY: 3, askX: true },
  { coef: -7, expX: 4, expY: 3, askX: false },
  { coef: 6, expX: 6, expY: 1, askX: true },
  { coef: -5, expX: 2, expY: 2, askX: false }
];

// 10 εκδοχές για Q5
const Q5_VARIANTS = [
  { coef: 6, expX: 3, expY: 2 },
  { coef: -5, expX: 2, expY: 4 },
  { coef: 8, expX: 4, expY: 1 },
  { coef: -7, expX: 1, expY: 3 },
  { coef: 9, expX: 3, expY: 3 },
  { coef: -4, expX: 5, expY: 2 },
  { coef: 11, expX: 2, expY: 2 },
  { coef: -3, expX: 4, expY: 3 },
  { coef: 7, expX: 1, expY: 4 },
  { coef: -10, expX: 2, expY: 3 }
];

// 10 εκδοχές για Q6
const Q6_VARIANTS = [
  { givenCoef: 3, ansCoef: -7, expX: 2, expY: 1 },
  { givenCoef: -5, ansCoef: 4, expX: 3, expY: 2 },
  { givenCoef: 6, ansCoef: -9, expX: 1, expY: 3 },
  { givenCoef: -8, ansCoef: 2, expX: 4, expY: 1 },
  { givenCoef: 4, ansCoef: -11, expX: 2, expY: 3 },
  { givenCoef: -2, ansCoef: 8, expX: 3, expY: 1 },
  { givenCoef: 9, ansCoef: -5, expX: 1, expY: 2 },
  { givenCoef: -7, ansCoef: 6, expX: 2, expY: 4 },
  { givenCoef: 5, ansCoef: -3, expX: 4, expY: 2 },
  { givenCoef: -10, ansCoef: 7, expX: 3, expY: 3 }
];

// 10 εκδοχές για Q7
const Q7_VARIANTS = [
  { coef: 6, expX: 2, expY: 1 },
  { coef: -5, expX: 3, expY: 2 },
  { coef: 8, expX: 1, expY: 3 },
  { coef: -9, expX: 2, expY: 4 },
  { coef: 4, expX: 4, expY: 1 },
  { coef: -7, expX: 1, expY: 2 },
  { coef: 10, expX: 3, expY: 1 },
  { coef: -3, expX: 2, expY: 3 },
  { coef: 12, expX: 1, expY: 4 },
  { coef: -11, expX: 3, expY: 2 }
];

// 10 εκδοχές για Q8
const Q8_VARIANTS = [
  { coef: -3, expX: 2, expY: 1, x: -2, y: 4 },
  { coef: 2, expX: 3, expY: 1, x: -2, y: 3 },
  { coef: -4, expX: 2, expY: 2, x: 3, y: -1 },
  { coef: 5, expX: 1, expY: 2, x: -3, y: 2 },
  { coef: -2, expX: 3, expY: 1, x: 2, y: -5 },
  { coef: 3, expX: 2, expY: 2, x: -1, y: 4 },
  { coef: -6, expX: 1, expY: 2, x: 2, y: -2 },
  { coef: 4, expX: 2, expY: 1, x: -3, y: 5 },
  { coef: -5, expX: 2, expY: 1, x: 2, y: 3 },
  { coef: 7, expX: 1, expY: 2, x: -2, y: -2 }
];

// 10 εκδοχές για Q9
const Q9_VARIANTS = [
  { a1: 4, a2: 5, expX: 2, expY: 1, askSumCoef: true },
  { a1: 3, a2: 6, expX: 3, expY: 2, askSumCoef: false },
  { a1: 7, a2: 2, expX: 1, expY: 3, askSumCoef: true },
  { a1: 5, a2: 4, expX: 2, expY: 4, askSumCoef: false },
  { a1: 6, a2: 8, expX: 3, expY: 1, askSumCoef: true },
  { a1: 2, a2: 9, expX: 4, expY: 2, askSumCoef: false },
  { a1: 8, a2: 3, expX: 2, expY: 2, askSumCoef: true },
  { a1: 4, a2: 7, expX: 1, expY: 4, askSumCoef: false },
  { a1: 9, a2: 5, expX: 3, expY: 3, askSumCoef: true },
  { a1: 6, a2: 1, expX: 2, expY: 3, askSumCoef: false }
];

// 10 εκδοχές για Q10
const Q10_VARIANTS = [
  { coef: 4, expX: 2, expY: 1, x: 3, y: 2, unitEl: 'τ.μ.', unitEn: 'sq. m.' },
  { coef: 6, expX: 1, expY: 2, x: 2, y: 3, unitEl: 'μονάδες', unitEn: 'units' },
  { coef: 5, expX: 2, expY: 1, x: 4, y: 2, unitEl: 'τ.μ.', unitEn: 'sq. m.' },
  { coef: 3, expX: 2, expY: 2, x: 2, y: 2, unitEl: 'μονάδες', unitEn: 'units' },
  { coef: 8, expX: 1, expY: 1, x: 3, y: 4, unitEl: 'τ.μ.', unitEn: 'sq. m.' },
  { coef: 2, expX: 3, expY: 1, x: 2, y: 5, unitEl: 'μονάδες', unitEn: 'units' },
  { coef: 7, expX: 2, expY: 1, x: 2, y: 3, unitEl: 'τ.μ.', unitEn: 'sq. m.' },
  { coef: 9, expX: 1, expY: 2, x: 3, y: 2, unitEl: 'μονάδες', unitEn: 'units' },
  { coef: 4, expX: 3, expY: 1, x: 2, y: 4, unitEl: 'τ.μ.', unitEn: 'sq. m.' },
  { coef: 5, expX: 1, expY: 3, x: 3, y: 2, unitEl: 'μονάδες', unitEn: 'units' }
];

function buildQuestionsFromSeeds(seeds, isEn, t) {
  const qList = [];

  // Q1
  const v1 = Q1_VARIANTS[seeds[0] % Q1_VARIANTS.length];
  qList.push({
    id: 1,
    title: isEn ? 'Definition of a Monomial' : 'Ορισμός Μονωνύμου',
    prompt: renderQ1Statement(v1, isEn),
    type: 'tf',
    correct: v1.isTrueStatement ? t.trueLabel : t.falseLabel,
    options: [t.trueLabel, t.falseLabel],
    explanation: isEn
      ? 'A monomial is an integer algebraic expression with multiplication only between variables and natural-number exponents (0, 1, 2, ...), while 0 has no defined degree.'
      : 'Μονώνυμο είναι η ακέραια αλγεβρική παράσταση με πράξεις μόνο πολλαπλασιασμού και εκθέτες φυσικούς αριθμούς (0, 1, 2, ...), ενώ το 0 δεν έχει ορισμένο βαθμό.'
  });

  // Q2
  const v2 = Q2_VARIANTS[seeds[1] % Q2_VARIANTS.length];
  const q2Correct = `${v2.c}·${v2.v1}${v2.e1}·${v2.v2}${v2.e2}`;
  const q2InvalidPool = [
    `3/${v2.v1}`,
    `${v2.v1}＋${v2.v2}`,
    `2·${v2.v1}⁻²`,
    `4·√${v2.v1}`,
    `5/${v2.v2}²`,
    `${v2.v1}⁻¹·${v2.v2}`
  ];
  qList.push({
    id: 2,
    title: isEn ? 'Identifying Monomials' : 'Αναγνώριση Μονωνύμου',
    prompt: isEn
      ? 'Which of the following algebraic expressions IS a monomial?'
      : 'Ποια από τις παρακάτω αλγεβρικές παραστάσεις ΕΙΝΑΙ μονώνυμο;',
    type: 'mcq',
    correct: q2Correct,
    options: buildFourUniqueOptions(q2Correct, q2InvalidPool, seeds[1]),
    renderOption: (opt) => {
      if (opt === q2Correct) {
        return (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{v2.c < 0 ? `－${Math.abs(v2.c)}` : v2.c} ·</span>
            <Pow base={v2.v1} exp={v2.e1} />
            <span>·</span>
            <Pow base={v2.v2} exp={v2.e2} />
          </span>
        );
      }
      if (opt.startsWith('3/')) {
        return <Frac num="3" den={v2.v1} small />;
      }
      if (opt.includes('＋')) {
        return <span className="whitespace-nowrap">{`${v2.v1} ＋ ${v2.v2}`}</span>;
      }
      if (opt.includes('⁻²')) {
        return (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>2 ·</span>
            <Pow base={v2.v1} exp="－2" />
          </span>
        );
      }
      if (opt.includes('√')) {
        return (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>4 ·</span>
            <Radical>{v2.v1}</Radical>
          </span>
        );
      }
      if (opt.startsWith('5/')) {
        return <Frac num="5" den={<Pow base={v2.v2} exp="2" />} small />;
      }
      return (
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <Pow base={v2.v1} exp="－1" />
          <span>· {v2.v2}</span>
        </span>
      );
    },
    explanation: isEn
      ? 'Only the expression with natural-number exponents and multiplication between variables is a monomial.'
      : 'Μονώνυμο είναι μόνο η παράσταση με φυσικούς εκθέτες και πολλαπλασιασμό μεταξύ των μεταβλητών.'
  });

  // Q3
  const v3 = Q3_VARIANTS[seeds[2] % Q3_VARIANTS.length];
  const dispCoef3 = v3.coef < 0 ? `－${Math.abs(v3.coef)}` : `${v3.coef}`;
  qList.push({
    id: 3,
    title: isEn ? 'Coefficient of a Monomial' : 'Συντελεστής Μονωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'What is the coefficient of the monomial' : 'Ποιος είναι ο συντελεστής του μονωνύμου'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{dispCoef3} ·</span>
          <Pow base="x" exp={v3.e1} />
          <span>·</span>
          <Pow base="y" exp={v3.e2} />
        </span>
        <span>{isEn ? '?' : ';'}</span>
      </span>
    ),
    type: 'input',
    correct: v3.coef,
    explanation: isEn
      ? `The coefficient is the numerical factor of the monomial: ${dispCoef3}.`
      : `Ο συντελεστής είναι ο αριθμητικός παράγοντας του μονωνύμου: ${dispCoef3}.`
  });

  // Q4
  const v4 = Q4_VARIANTS[seeds[3] % Q4_VARIANTS.length];
  const targetVar = v4.askX ? 'x' : 'y';
  const targetDeg = v4.askX ? v4.expX : v4.expY;
  const dispCoef4 = v4.coef < 0 ? `－${Math.abs(v4.coef)}` : `${v4.coef}`;
  const correctQ4 = `${targetDeg}${t.degreeSuffix}`;
  const q4Distractors = [1, 2, 3, 4, 5, 6]
    .filter((d) => d !== targetDeg)
    .map((d) => `${d}${t.degreeSuffix}`);
  qList.push({
    id: 4,
    title: isEn ? 'Degree in One Variable' : 'Βαθμός ως προς Μία Μεταβλητή',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'What is the degree of the monomial' : 'Ποιος είναι ο βαθμός του μονωνύμου'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{dispCoef4} ·</span>
          <Pow base="x" exp={v4.expX} />
          <span>·</span>
          <Pow base="y" exp={v4.expY} />
        </span>
        <span>{isEn ? `with respect to ${targetVar}?` : `ως προς τη μεταβλητή ${targetVar};`}</span>
      </span>
    ),
    type: 'mcq',
    correct: correctQ4,
    options: buildFourUniqueOptions(correctQ4, q4Distractors, seeds[3]),
    explanation: isEn
      ? `The degree with respect to ${targetVar} equals its exponent (${targetDeg}).`
      : `Ο βαθμός ως προς τη μεταβλητή ${targetVar} ισούται με τον εκθέτη της (${targetDeg}).`
  });

  // Q5
  const v5 = Q5_VARIANTS[seeds[4] % Q5_VARIANTS.length];
  const totalDeg5 = v5.expX + v5.expY;
  const dispCoef5 = v5.coef < 0 ? `－${Math.abs(v5.coef)}` : `${v5.coef}`;
  const correctQ5 = `${totalDeg5}${t.degreeSuffix}`;
  const q5Distractors = [2, 3, 4, 5, 6, 7, 8, 9]
    .filter((d) => d !== totalDeg5)
    .map((d) => `${d}${t.degreeSuffix}`);
  qList.push({
    id: 5,
    title: isEn ? 'Total Degree of a Monomial' : 'Συνολικός Βαθμός Μονωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>
          {isEn
            ? 'Find the total degree across all variables of the monomial'
            : 'Βρείτε τον συνολικό βαθμό ως προς όλες τις μεταβλητές του μονωνύμου'}
        </span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{dispCoef5} ·</span>
          <Pow base="x" exp={v5.expX} />
          <span>·</span>
          <Pow base="y" exp={v5.expY} />
        </span>
        <span>.</span>
      </span>
    ),
    type: 'mcq',
    correct: correctQ5,
    options: buildFourUniqueOptions(correctQ5, q5Distractors, seeds[4]),
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Sum of exponents:' : 'Άθροισμα εκθετών:'}</span>
        <span className="whitespace-nowrap font-mono font-bold">
          {`${v5.expX} ＋ ${v5.expY} ＝ ${totalDeg5}`}
        </span>
      </span>
    )
  });

  // Q6
  const v6 = Q6_VARIANTS[seeds[5] % Q6_VARIANTS.length];
  const dispGiven6 = v6.givenCoef < 0 ? `－${Math.abs(v6.givenCoef)}` : `${v6.givenCoef}`;
  const dispAns6 = v6.ansCoef < 0 ? `－${Math.abs(v6.ansCoef)}` : `${v6.ansCoef}`;
  const q6Correct = `${dispAns6}·x${v6.expX}·y${v6.expY}`;
  const q6Distractors = [
    `${dispAns6}·x${v6.expY}·y${v6.expX}`,
    `${dispAns6}·x${v6.expX + 1}·y${v6.expY}`,
    `${dispAns6}·x${v6.expX}·y${v6.expY + 1}`,
    `${dispAns6}·x${Math.max(1, v6.expX - 1)}·y${v6.expY}`
  ];
  qList.push({
    id: 6,
    title: isEn ? 'Like Monomials' : 'Όμοια Μονώνυμα',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Which monomial is like' : 'Ποιο μονώνυμο είναι όμοιο με το'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{dispGiven6} ·</span>
          <Pow base="x" exp={v6.expX} />
          <span>·</span>
          <Pow base="y" exp={v6.expY} />
        </span>
        <span>{isEn ? '?' : ';'}</span>
      </span>
    ),
    type: 'mcq',
    correct: q6Correct,
    options: buildFourUniqueOptions(q6Correct, q6Distractors, seeds[5]),
    renderOption: (opt) => {
      if (opt === q6Correct) {
        return (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{dispAns6} ·</span>
            <Pow base="x" exp={v6.expX} />
            <span>·</span>
            <Pow base="y" exp={v6.expY} />
          </span>
        );
      }
      if (opt.includes(`x${v6.expY}·y${v6.expX}`)) {
        return (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{dispAns6} ·</span>
            <Pow base="x" exp={v6.expY} />
            <span>·</span>
            <Pow base="y" exp={v6.expX} />
          </span>
        );
      }
      if (opt.includes(`x${v6.expX + 1}`)) {
        return (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{dispAns6} ·</span>
            <Pow base="x" exp={v6.expX + 1} />
            <span>·</span>
            <Pow base="y" exp={v6.expY} />
          </span>
        );
      }
      if (opt.includes(`y${v6.expY + 1}`)) {
        return (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{dispAns6} ·</span>
            <Pow base="x" exp={v6.expX} />
            <span>·</span>
            <Pow base="y" exp={v6.expY + 1} />
          </span>
        );
      }
      return (
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <span>{dispAns6} ·</span>
          <Pow base="x" exp={Math.max(1, v6.expX - 1)} />
          <span>·</span>
          <Pow base="y" exp={v6.expY} />
        </span>
      );
    },
    explanation: isEn
      ? 'Like monomials have the exact same literal part (same variables with the same exponents).'
      : 'Τα όμοια μονώνυμα έχουν ακριβώς το ίδιο κύριο μέρος (ίδιες μεταβλητές με ίδιους εκθέτες).'
  });

  // Q7
  const v7 = Q7_VARIANTS[seeds[6] % Q7_VARIANTS.length];
  const dispGiven7 = v7.coef < 0 ? `－${Math.abs(v7.coef)}` : `${v7.coef}`;
  const oppCoef7 = -v7.coef;
  const dispOpp7 = oppCoef7 < 0 ? `－${Math.abs(oppCoef7)}` : `${oppCoef7}`;
  const q7Correct = `${dispOpp7}·x${v7.expX}·y${v7.expY}`;
  const q7Distractors = [
    `${dispGiven7}·x${v7.expX}·y${v7.expY}`,
    `${dispOpp7}·x${v7.expY}·y${v7.expX}`,
    `${dispOpp7}·x${v7.expX + 1}·y${v7.expY}`,
    `${dispOpp7}·x${v7.expX}·y${v7.expY + 1}`
  ];
  qList.push({
    id: 7,
    title: isEn ? 'Opposite Monomial' : 'Αντίθετο Μονώνυμο',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Find the opposite monomial of' : 'Βρείτε το αντίθετο μονώνυμο του'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{dispGiven7} ·</span>
          <Pow base="x" exp={v7.expX} />
          <span>·</span>
          <Pow base="y" exp={v7.expY} />
        </span>
        <span>.</span>
      </span>
    ),
    type: 'mcq',
    correct: q7Correct,
    options: buildFourUniqueOptions(q7Correct, q7Distractors, seeds[6]),
    renderOption: (opt) => {
      if (opt === q7Correct) {
        return (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{dispOpp7} ·</span>
            <Pow base="x" exp={v7.expX} />
            <span>·</span>
            <Pow base="y" exp={v7.expY} />
          </span>
        );
      }
      if (opt.startsWith(dispGiven7)) {
        return (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{dispGiven7} ·</span>
            <Pow base="x" exp={v7.expX} />
            <span>·</span>
            <Pow base="y" exp={v7.expY} />
          </span>
        );
      }
      if (opt.includes(`x${v7.expY}·y${v7.expX}`)) {
        return (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{dispOpp7} ·</span>
            <Pow base="x" exp={v7.expY} />
            <span>·</span>
            <Pow base="y" exp={v7.expX} />
          </span>
        );
      }
      if (opt.includes(`x${v7.expX + 1}`)) {
        return (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{dispOpp7} ·</span>
            <Pow base="x" exp={v7.expX + 1} />
            <span>·</span>
            <Pow base="y" exp={v7.expY} />
          </span>
        );
      }
      return (
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <span>{dispOpp7} ·</span>
          <Pow base="x" exp={v7.expX} />
          <span>·</span>
          <Pow base="y" exp={v7.expY + 1} />
        </span>
      );
    },
    explanation: isEn
      ? `The opposite monomial keeps the same literal part and changes the sign of the coefficient to ${dispOpp7}.`
      : `Το αντίθετο μονώνυμο κρατά το ίδιο κύριο μέρος και αλλάζει πρόσημο στον συντελεστή σε ${dispOpp7}.`
  });

  // Q8
  const v8 = Q8_VARIANTS[seeds[7] % Q8_VARIANTS.length];
  const powX8 = Math.pow(v8.x, v8.expX);
  const powY8 = Math.pow(v8.y, v8.expY);
  const val8 = v8.coef * powX8 * powY8;
  const dispCoef8 = v8.coef < 0 ? `－${Math.abs(v8.coef)}` : `${v8.coef}`;
  const dispX8 = v8.x < 0 ? `－${Math.abs(v8.x)}` : `${v8.x}`;
  const dispY8 = v8.y < 0 ? `－${Math.abs(v8.y)}` : `${v8.y}`;
  qList.push({
    id: 8,
    title: isEn ? 'Numerical Value of a Monomial' : 'Αριθμητική Τιμή Μονωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Calculate the numerical value of' : 'Υπολογίστε την αριθμητική τιμή του μονωνύμου'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{dispCoef8} ·</span>
          <Pow base="x" exp={v8.expX} />
          <span>·</span>
          <Pow base="y" exp={v8.expY} />
        </span>
        <span className="whitespace-nowrap font-mono font-bold">
          {isEn ? `for x ＝ ${dispX8} and y ＝ ${dispY8}?` : `όταν x ＝ ${dispX8} και y ＝ ${dispY8};`}
        </span>
      </span>
    ),
    type: 'input',
    correct: val8,
    tableData: [
      {
        label: isEn ? 'Substitution' : 'Αντικατάσταση',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{dispCoef8} ·</span>
            <Pow base={`(${dispX8})`} exp={v8.expX} />
            <span>·</span>
            <Pow base={`(${dispY8})`} exp={v8.expY} />
          </span>
        )
      },
      {
        label: isEn ? 'Powers & product' : 'Δυνάμεις & γινόμενο',
        details: `${dispCoef8} · (${powX8 < 0 ? `－${Math.abs(powX8)}` : powX8}) · (${powY8 < 0 ? `－${Math.abs(powY8)}` : powY8}) ＝ ${val8 < 0 ? `－${Math.abs(val8)}` : val8}`
      }
    ],
    explanation: isEn
      ? `Substituting x ＝ ${dispX8} and y ＝ ${dispY8} gives ${val8 < 0 ? `－${Math.abs(val8)}` : val8}.`
      : `Αντικαθιστώντας x ＝ ${dispX8} και y ＝ ${dispY8} προκύπτει ${val8 < 0 ? `－${Math.abs(val8)}` : val8}.`
  });

  // Q9
  const v9 = Q9_VARIANTS[seeds[8] % Q9_VARIANTS.length];
  const sumCoef9 = v9.a1 + v9.a2;
  const totalDeg9 = v9.expX + v9.expY;
  const q9Correct = v9.askSumCoef ? sumCoef9 : `${totalDeg9}${t.degreeSuffix}`;
  const q9Distractors = [2, 3, 4, 5, 6, 7, 8, 9]
    .filter((d) => d !== totalDeg9)
    .map((d) => `${d}${t.degreeSuffix}`);
  qList.push({
    id: 9,
    title: isEn ? 'Like Monomials Problem' : 'Πρόβλημα με Όμοια Μονώνυμα',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'We add the like monomials' : 'Προσθέτουμε τα όμοια μονώνυμα'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{v9.a1} ·</span>
          <Pow base="x" exp={v9.expX} />
          <span>·</span>
          <Pow base="y" exp={v9.expY} />
        </span>
        <span>{isEn ? 'and' : 'και'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{v9.a2} ·</span>
          <Pow base="x" exp={v9.expX} />
          <span>·</span>
          <Pow base="y" exp={v9.expY} />
        </span>
        <span>
          {isEn
            ? v9.askSumCoef
              ? '. What is the coefficient of the resulting monomial?'
              : '. What is the total degree of the resulting monomial?'
            : v9.askSumCoef
            ? '. Ποιος είναι ο συντελεστής του αθροίσματος;'
            : '. Ποιος είναι ο συνολικός βαθμός του αθροίσματος;'}
        </span>
      </span>
    ),
    type: v9.askSumCoef ? 'input' : 'mcq',
    correct: q9Correct,
    options: v9.askSumCoef ? undefined : buildFourUniqueOptions(q9Correct, q9Distractors, seeds[8]),
    tableData: [
      {
        label: isEn ? 'Sum of monomials' : 'Άθροισμα μονωνύμων',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{sumCoef9} ·</span>
            <Pow base="x" exp={v9.expX} />
            <span>·</span>
            <Pow base="y" exp={v9.expY} />
          </span>
        )
      },
      {
        label: isEn ? 'Total degree' : 'Συνολικός βαθμός',
        details: `${v9.expX} ＋ ${v9.expY} ＝ ${totalDeg9}`
      }
    ],
    explanation: isEn
      ? `The sum is ${sumCoef9} · x^${v9.expX} · y^${v9.expY}, with coefficient ${sumCoef9} and total degree ${totalDeg9}.`
      : `Το άθροισμα είναι ${sumCoef9} · x^${v9.expX} · y^${v9.expY}, με συντελεστή ${sumCoef9} και συνολικό βαθμό ${totalDeg9}.`
  });

  // Q10
  const v10 = Q10_VARIANTS[seeds[9] % Q10_VARIANTS.length];
  const powX10 = Math.pow(v10.x, v10.expX);
  const powY10 = Math.pow(v10.y, v10.expY);
  const val10 = v10.coef * powX10 * powY10;
  const unitDisp = isEn ? v10.unitEn : v10.unitEl;
  qList.push({
    id: 10,
    title: isEn ? 'Application Problem with a Monomial' : 'Πρόβλημα Εφαρμογής Μονωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>
          {isEn
            ? 'A measured quantity is given by the monomial'
            : 'Ένα μετρούμενο μέγεθος δίνεται από το μονώνυμο'}
        </span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{v10.coef} ·</span>
          <Pow base="x" exp={v10.expX} />
          <span>·</span>
          <Pow base="y" exp={v10.expY} />
        </span>
        <span className="whitespace-nowrap font-mono font-bold">
          {isEn ? `for x ＝ ${v10.x} and y ＝ ${v10.y}.` : `για x ＝ ${v10.x} και y ＝ ${v10.y}.`}
        </span>
        <span>{isEn ? `What is its value in ${unitDisp}?` : `Ποια είναι η τιμή του σε ${unitDisp};`}</span>
      </span>
    ),
    type: 'input',
    unit: unitDisp,
    correct: val10,
    tableData: [
      {
        label: isEn ? 'Substitution' : 'Αντικατάσταση',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{v10.coef} ·</span>
            <Pow base={v10.x} exp={v10.expX} />
            <span>·</span>
            <Pow base={v10.y} exp={v10.expY} />
          </span>
        )
      },
      {
        label: isEn ? 'Result' : 'Αποτέλεσμα',
        details: `${v10.coef} · ${powX10} · ${powY10} ＝ ${val10} ${unitDisp}`
      }
    ],
    explanation: isEn
      ? `Evaluating at x ＝ ${v10.x} and y ＝ ${v10.y} gives ${val10} ${unitDisp}.`
      : `Με αντικατάσταση x ＝ ${v10.x} και y ＝ ${v10.y} προκύπτει ${val10} ${unitDisp}.`
  });

  return qList;
}

export default function MononimaExercises() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/08-mononima-ask`;

  const [seeds, setSeeds] = useState([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const [userAnswers, setUserAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const loadNewSet = useCallback(() => {
    const nextSeeds = Array.from({ length: 10 }, () => Math.floor(Math.random() * 100));
    setSeeds(nextSeeds);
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
          { '@type': 'ListItem', position: 3, name: t.breadcrumbChapter, item: `${baseUrl}/g-gymnasiou/08-mononima` },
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
      backUrl="/g-gymnasiou/08-mononima"
      backText={t.backNav}
      showAds={true}
      actionButton={
        <Link
          href="/g-gymnasiou/08-mononima"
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <span className="px-2.5 py-1 bg-white/10 rounded-full text-indigo-200 text-[11px] sm:text-xs font-bold uppercase tracking-wider border border-white/10">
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
            <h2 className="text-xl sm:text-3xl font-black text-slate-900 mb-2">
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
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs sm:text-sm shrink-0">
                      {idx + 1}
                    </span>
                    <h3 className="font-bold text-sm sm:text-lg text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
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

                <div className="text-slate-800 text-xs sm:text-base leading-relaxed mb-4 sm:mb-6 font-medium break-words [overflow-wrap:anywhere]">
                  {q.prompt}
                </div>

                <div className="mb-2 min-w-0">
                  {q.type === 'tf' && (
                    <div className="grid grid-cols-2 gap-2 sm:gap-3 max-w-xs sm:max-w-md">
                      {q.options.map((opt) => {
                        const isSelected = userAnswers[q.id] === opt;
                        return (
                          <button
                            type="button"
                            key={opt}
                            disabled={submitted}
                            onClick={() => handleAnswerChange(q.id, opt)}
                            className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm border transition-all ${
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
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
                            <span className="break-words [overflow-wrap:anywhere] whitespace-normal leading-snug flex-1 font-semibold text-xs sm:text-sm">
                              {q.renderOption ? q.renderOption(opt) : opt}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {q.type === 'input' && (
                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3 w-full sm:max-w-xs">
                      <input
                        type="text"
                        disabled={submitted}
                        value={userAnswers[q.id] || ''}
                        onChange={(e) => {
                          const sanitized = sanitizeInput(e.target.value);
                          handleAnswerChange(q.id, sanitized);
                        }}
                        placeholder={t.placeholderInput}
                        className="w-full px-3.5 py-2 sm:px-4 sm:py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono font-bold text-slate-900 text-xs sm:text-sm"
                      />
                      {q.unit && (
                        <span className="text-xs sm:text-sm font-bold text-slate-500 whitespace-nowrap">
                          {q.unit}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {submitted && (
                  <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-slate-200 space-y-3 min-w-0">
                    {q.tableData && q.tableData.length > 0 && (
                      <div className="w-full rounded-xl border border-slate-200 bg-white overflow-hidden">
                        <table className="w-full table-fixed text-xs text-left">
                          <thead className="bg-slate-100 text-slate-700 font-bold">
                            <tr>
                              <th className="p-2 border-b break-words">{t.tableColStep}</th>
                              <th className="p-2 border-b break-words">{t.tableColDetails}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-[11px] sm:text-xs">
                            {q.tableData.map((row, rIdx) => (
                              <tr key={rIdx}>
                                <td className="p-2 font-semibold text-slate-800 break-words">{row.label}</td>
                                <td className="p-2 font-mono text-indigo-900 break-words [overflow-wrap:anywhere]">
                                  {row.details}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    <div className="p-3 sm:p-4 bg-slate-100/70 rounded-xl sm:rounded-2xl text-xs sm:text-sm text-slate-800 leading-relaxed min-w-0">
                      <div className="font-bold text-slate-900 mb-1 flex flex-wrap items-center gap-1.5">
                        <span>{t.correctAnswerLabel}</span>
                        <span className="font-mono text-emerald-700 font-bold inline-flex items-center whitespace-nowrap gap-1">
                          {q.renderOption ? q.renderOption(q.correct) : q.correct} {q.unit || ''}
                        </span>
                      </div>
                      <div className="mt-1 break-words [overflow-wrap:anywhere]">{q.explanation}</div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Sticky Bottom Score Bar */}
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 text-white px-3 sm:px-6 py-2.5 sm:py-3.5 shadow-2xl">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
            <div className="min-w-0">
              {!submitted ? (
                <div className="text-[11px] sm:text-sm font-bold text-slate-300 truncate">
                  {toCleanUppercase(t.footerAnswered)}:{' '}
                  <span className="text-indigo-400 font-black">{answeredCount}</span> / {questions.length}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-3 text-[11px] sm:text-sm font-black">
                  <span className="text-emerald-400">
                    {toCleanUppercase(t.footerScore)}: {score} / {questions.length}
                  </span>
                  <span className="hidden xs:inline text-slate-500">|</span>
                  <span className="text-indigo-300">{Math.round((score / questions.length) * 100)}%</span>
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