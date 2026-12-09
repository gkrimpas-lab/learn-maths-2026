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
    pageTitle: "Ασκήσεις: Πολυώνυμα | Γ' Γυμνασίου",
    pageDesc: "Διαδραστικές ασκήσεις και προβλήματα στα πολυώνυμα για τη Γ' Γυμνασίου με δεξαμενές εκδοχών, αναλυτική βαθμολόγηση και βήματα λύσης.",
    backNav: "Θεωρία Κεφ. 08",
    navTheoryBtn: "ΘΕΩΡΙΑ",
    headerBadge: "ΑΣΚΗΣΕΙΣ • ΚΕΦΑΛΑΙΟ 08 • Γ' ΓΥΜΝΑΣΙΟΥ",
    headerTitle: "Πολυώνυμα: Εξάσκηση & Προβλήματα",
    headerDesc: "10 δυναμικές ερωτήσεις και προβλήματα από δεξαμενές πολλαπλών εκδοχών. Απαντήστε και πατήστε «Έλεγχος».",
    btnNewSet: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    resultTitle: "Αποτέλεσμα:",
    feedbackHigh: "Εξαιρετική επίδοση! Κατανοείτε σε βάθος τα πολυώνυμα, την αναγωγή όρων και τον βαθμό.",
    feedbackMid: "Πολύ καλή προσπάθεια! Μελετήστε τα αναλυτικά βήματα παρακάτω στα σημεία που δυσκολευτήκατε.",
    feedbackLow: "Χρειάζεται λίγη ακόμη εξάσκηση. Δείτε τη θεωρία των πολυωνύμων και ξαναδοκιμάστε!",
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
    binomialLabel: "Διώνυμο",
    trinomialLabel: "Τριώνυμο",
    monomialLabel: "Μονώνυμο",
    quadrinomialLabel: "Τετραώνυμο",
    zeroPolyLabel: "Μηδενικό πολυώνυμο",
    degreeSuffix: "ος βαθμός",
    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Πολυώνυμα",
    breadcrumbExercises: "Ασκήσεις Πολυωνύμων"
  },
  en: {
    pageTitle: "Exercises: Polynomials | Grade 9",
    pageDesc: "Interactive exercises and problems on polynomials for Grade 9 with multi-variant pools, detailed grading, and step-by-step solutions.",
    backNav: "Theory Ch. 08",
    navTheoryBtn: "THEORY",
    headerBadge: "EXERCISES • CHAPTER 08 • GRADE 9",
    headerTitle: "Polynomials: Practice & Problems",
    headerDesc: "10 dynamic questions and problems drawn from multi-variant pools. Answer and click 'Check'.",
    btnNewSet: "NEW EXERCISES",
    resultTitle: "Result:",
    feedbackHigh: "Excellent work! You thoroughly understand polynomials, combining like terms, and degree.",
    feedbackMid: "Good effort! Review the detailed steps below for any items you missed.",
    feedbackLow: "Needs a bit more practice. Check the polynomials theory and try a new set!",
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
    binomialLabel: "Binomial",
    trinomialLabel: "Trinomial",
    monomialLabel: "Monomial",
    quadrinomialLabel: "Quadrinomial",
    zeroPolyLabel: "Zero polynomial",
    degreeSuffix: "th degree",
    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Polynomials",
    breadcrumbExercises: "Polynomials Exercises"
  }
};

// 10 εκδοχές για Q1 (Σωστό / Λάθος - Έννοια πολυωνύμου & βαθμού)
const Q1_VARIANTS = [
  { isTrue: true, kind: 'sumNonLike' },
  { isTrue: false, kind: 'degreeBeforeReduce' },
  { isTrue: true, kind: 'binomialTwoTerms' },
  { isTrue: true, kind: 'trinomialThreeTerms' },
  { isTrue: false, kind: 'constZeroNoSign' },
  { isTrue: true, kind: 'highestTermDeg' },
  { isTrue: false, kind: 'addDifferentPowers' },
  { isTrue: true, kind: 'descendingOrder' },
  { isTrue: false, kind: 'zeroPolyHasDeg' },
  { isTrue: true, kind: 'reduceFirst' }
];

function renderQ1Prompt(v, isEn) {
  if (v.kind === 'sumNonLike') {
    return isEn
      ? 'A polynomial is an algebraic expression that is a sum of non-like monomials.'
      : 'Πολυώνυμο ονομάζεται κάθε αλγεβρική παράσταση που είναι άθροισμα μονωνύμων μη όμοιων μεταξύ τους.';
  }
  if (v.kind === 'degreeBeforeReduce') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The degree of' : 'Ο βαθμός του πολυωνύμου'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>P(x) ＝ 3 ·</span>
          <Pow base="x" exp="3" />
          <span>－ 3 ·</span>
          <Pow base="x" exp="3" />
          <span>＋ 4 · x ＋ 1</span>
        </span>
        <span>
          {isEn
            ? 'is always equal to 3 regardless of simplification.'
            : 'είναι πάντα 3 ανεξάρτητα από την αναγωγή ομοίων όρων.'}
        </span>
      </span>
    );
  }
  if (v.kind === 'binomialTwoTerms') {
    return isEn
      ? 'A binomial is a polynomial with exactly 2 non-like terms.'
      : 'Διώνυμο ονομάζεται κάθε πολυώνυμο με ακριβώς 2 μη όμοιους όρους.';
  }
  if (v.kind === 'trinomialThreeTerms') {
    return isEn
      ? 'A trinomial is a polynomial with exactly 3 non-like terms.'
      : 'Τριώνυμο ονομάζεται κάθε πολυώνυμο με ακριβώς 3 μη όμοιους όρους.';
  }
  if (v.kind === 'constZeroNoSign') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'In' : 'Στο πολυώνυμο'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <Pow base="x" exp="2" />
          <span>＋ 3 · x － 6</span>
        </span>
        <span>{isEn ? 'the constant term is 6.' : 'ο σταθερός όρος είναι το 6.'}</span>
      </span>
    );
  }
  if (v.kind === 'highestTermDeg') {
    return isEn
      ? 'The degree of a simplified polynomial equals the greatest degree among its terms.'
      : 'Ο βαθμός ενός ανηγμένου πολυωνύμου ισούται με τον μεγαλύτερο βαθμό των όρων του.';
  }
  if (v.kind === 'addDifferentPowers') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The terms' : 'Οι όροι'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>2 ·</span>
          <Pow base="x" exp="2" />
        </span>
        <span>{isEn ? 'and' : 'και'}</span>
        <span className="whitespace-nowrap font-mono font-bold">3 · x</span>
        <span>{isEn ? 'can be combined into a single monomial.' : 'μπορούν να αναχθούν σε ένα μόνο μονώνυμο.'}</span>
      </span>
    );
  }
  if (v.kind === 'descendingOrder') {
    return isEn
      ? 'Writing a polynomial in standard descending form arranges terms from highest to lowest power of the variable.'
      : 'Η κανονική (φθίνουσα) μορφή ενός πολυωνύμου διατάσσει τους όρους από τη μεγαλύτερη προς τη μικρότερη δύναμη.';
  }
  if (v.kind === 'zeroPolyHasDeg') {
    return isEn
      ? 'The zero polynomial has a well-defined degree equal to 1.'
      : 'Το μηδενικό πολυώνυμο έχει ορισμένο βαθμό ίσο με 1.';
  }
  return isEn
    ? 'We always combine like terms before determining the degree of a polynomial.'
    : 'Πριν προσδιορίσουμε τον βαθμό ενός πολυωνύμου, κάνουμε πρώτα την αναγωγή των ομοίων όρων.';
}

// 10 εκδοχές για Q2 (MCQ - Χαρακτηρισμός διωνύμου / τριωνύμου μετά από αναγωγή)
const Q2_VARIANTS = [
  { cancelA: 3, cancelExp: 2, b: 4, c: -5, kind: 'binomial' },
  { cancelA: 5, cancelExp: 3, b: 2, c: 7, kind: 'binomial' },
  { cancelA: 4, cancelExp: 2, b: 3, c: 1, kind: 'trinomial', extraA2: 2 },
  { cancelA: 6, cancelExp: 2, b: -5, c: 9, kind: 'binomial' },
  { cancelA: 2, cancelExp: 3, b: 6, c: -4, kind: 'binomial' },
  { cancelA: 7, cancelExp: 2, b: 1, c: 3, kind: 'trinomial', extraA2: 3 },
  { cancelA: 8, cancelExp: 3, b: -3, c: 2, kind: 'binomial' },
  { cancelA: 5, cancelExp: 2, b: 4, c: -8, kind: 'trinomial', extraA2: 1 },
  { cancelA: 9, cancelExp: 2, b: 5, c: 6, kind: 'binomial' },
  { cancelA: 4, cancelExp: 3, b: 7, c: -2, kind: 'trinomial', extraA2: 2 }
];

// 10 εκδοχές για Q3 (Input - Συντελεστής όρου μετά από αναγωγή ομοίων όρων)
const Q3_VARIANTS = [
  { a1: 3, a2: 4, b: 2, c: 5, pow: 2 },
  { a1: 7, a2: -2, b: 5, c: 3, pow: 2 },
  { a1: 6, a2: -4, b: 3, c: 8, pow: 3 },
  { a1: 2, a2: 5, b: 1, c: -6, pow: 3 },
  { a1: 8, a2: -3, b: 4, c: 2, pow: 2 },
  { a1: 4, a2: 6, b: -2, c: 9, pow: 2 },
  { a1: 9, a2: -5, b: 3, c: 1, pow: 3 },
  { a1: 5, a2: 3, b: 7, c: -4, pow: 3 },
  { a1: 10, a2: -6, b: 2, c: 5, pow: 2 },
  { a1: 1, a2: 7, b: 4, c: 3, pow: 2 }
];

// 10 εκδοχές για Q4 (MCQ - Βαθμός πολυωνύμου μετά από αναγωγή)
const Q4_VARIANTS = [
  { highCoef: 4, highExp: 3, midCoef: 2, midExp: 2, constVal: 5, cancelsHigh: false },
  { highCoef: 5, highExp: 4, midCoef: 3, midExp: 2, constVal: -1, cancelsHigh: true },
  { highCoef: 6, highExp: 3, midCoef: 4, midExp: 1, constVal: 7, cancelsHigh: false },
  { highCoef: 3, highExp: 3, midCoef: 5, midExp: 2, constVal: 2, cancelsHigh: true },
  { highCoef: 7, highExp: 5, midCoef: 2, midExp: 3, constVal: -4, cancelsHigh: false },
  { highCoef: 8, highExp: 4, midCoef: 6, midExp: 1, constVal: 9, cancelsHigh: true },
  { highCoef: 2, highExp: 4, midCoef: 4, midExp: 2, constVal: 3, cancelsHigh: false },
  { highCoef: 9, highExp: 3, midCoef: 7, midExp: 1, constVal: -2, cancelsHigh: true },
  { highCoef: 5, highExp: 2, midCoef: 3, midExp: 1, constVal: 8, cancelsHigh: false },
  { highCoef: 6, highExp: 5, midCoef: 4, midExp: 2, constVal: 1, cancelsHigh: true }
];

// 10 εκδοχές για Q5 (Input - Σταθερός όρος πολυωνύμου μετά από αναγωγή)
const Q5_VARIANTS = [
  { c1: 8, c2: -3, a: 2, b: 4 },
  { c1: -5, c2: 9, a: 3, b: -2 },
  { c1: 12, c2: -7, a: 4, b: 1 },
  { c1: -9, c2: 4, a: 5, b: 3 },
  { c1: 6, c2: 5, a: 2, b: -3 },
  { c1: -11, c2: 6, a: 3, b: 2 },
  { c1: 14, c2: -9, a: 1, b: 5 },
  { c1: -7, c2: -3, a: 4, b: 2 },
  { c1: 10, c2: -4, a: 2, b: 6 },
  { c1: -6, c2: 11, a: 3, b: -1 }
];

// 10 εκδοχές για Q6 (Input - Αριθμητική τιμή πολυωνύμου P(x))
const Q6_VARIANTS = [
  { a: 2, b: 3, c: 1, x: 2 },
  { a: 3, b: -2, c: 4, x: 2 },
  { a: 1, b: 4, c: -5, x: 3 },
  { a: 2, b: 5, c: -3, x: -1 },
  { a: 4, b: -3, c: 2, x: 1 },
  { a: 3, b: 2, c: -6, x: 2 },
  { a: 2, b: -4, c: 5, x: 3 },
  { a: 1, b: -2, c: 7, x: -2 },
  { a: 5, b: -1, c: -3, x: 2 },
  { a: 2, b: 3, c: -4, x: 3 }
];

// 10 εκδοχές για Q7 (MCQ - Περίμετρος πολυγώνου ως πολυώνυμο)
const Q7_VARIANTS = [
  { sides: 3, a: 2, b: 3, shapeEl: 'ισόπλευρο τρίγωνο', shapeEn: 'equilateral triangle' },
  { sides: 4, a: 3, b: 2, shapeEl: 'τετράγωνο', shapeEn: 'square' },
  { sides: 6, a: 2, b: 1, shapeEl: 'κανονικό εξάγωνο', shapeEn: 'regular hexagon' },
  { sides: 3, a: 4, b: 1, shapeEl: 'ισόπλευρο τρίγωνο', shapeEn: 'equilateral triangle' },
  { sides: 4, a: 2, b: 5, shapeEl: 'τετράγωνο', shapeEn: 'square' },
  { sides: 6, a: 3, b: 2, shapeEl: 'κανονικό εξάγωνο', shapeEn: 'regular hexagon' },
  { sides: 3, a: 5, b: 2, shapeEl: 'ισόπλευρο τρίγωνο', shapeEn: 'equilateral triangle' },
  { sides: 4, a: 5, b: 3, shapeEl: 'τετράγωνο', shapeEn: 'square' },
  { sides: 6, a: 1, b: 4, shapeEl: 'κανονικό εξάγωνο', shapeEn: 'regular hexagon' },
  { sides: 3, a: 3, b: 4, shapeEl: 'ισόπλευρο τρίγωνο', shapeEn: 'equilateral triangle' }
];

// 10 εκδοχές για Q8 (MCQ - Εμβαδόν ορθογωνίου ως πολυώνυμο)
const Q8_VARIANTS = [
  { k: 3 },
  { k: 4 },
  { k: 5 },
  { k: 6 },
  { k: 7 },
  { k: 8 },
  { k: 2 },
  { k: 9 },
  { k: 10 },
  { k: 12 }
];

// 10 εκδοχές για Q9 (Problem - Υπολογισμός αξίας / κόστους από πολυώνυμο)
const Q9_VARIANTS = [
  { rate: 2, fixed: 4, x: 12, unitEl: '€', unitEn: '€' },
  { rate: 3, fixed: 5, x: 10, unitEl: '€', unitEn: '€' },
  { rate: 4, fixed: 6, x: 8, unitEl: '€', unitEn: '€' },
  { rate: 5, fixed: 10, x: 7, unitEl: '€', unitEn: '€' },
  { rate: 2, fixed: 15, x: 14, unitEl: '€', unitEn: '€' },
  { rate: 6, fixed: 8, x: 5, unitEl: '€', unitEn: '€' },
  { rate: 3, fixed: 12, x: 9, unitEl: '€', unitEn: '€' },
  { rate: 7, fixed: 5, x: 6, unitEl: '€', unitEn: '€' },
  { rate: 4, fixed: 20, x: 11, unitEl: '€', unitEn: '€' },
  { rate: 8, fixed: 10, x: 4, unitEl: '€', unitEn: '€' }
];

// 10 εκδοχές για Q10 (Problem - Εμβαδόν ορθογωνίου σε συγκεκριμένη τιμή x)
const Q10_VARIANTS = [
  { a: 2, b: 3, x: 4, unitEl: 'τ.μ.', unitEn: 'sq. m.' },
  { a: 3, b: 1, x: 3, unitEl: 'τ.μ.', unitEn: 'sq. m.' },
  { a: 2, b: 5, x: 2, unitEl: 'τ.μ.', unitEn: 'sq. m.' },
  { a: 4, b: 2, x: 3, unitEl: 'τ.μ.', unitEn: 'sq. m.' },
  { a: 1, b: 6, x: 4, unitEl: 'τ.μ.', unitEn: 'sq. m.' },
  { a: 3, b: 4, x: 2, unitEl: 'τ.μ.', unitEn: 'sq. m.' },
  { a: 2, b: 1, x: 5, unitEl: 'τ.μ.', unitEn: 'sq. m.' },
  { a: 5, b: 2, x: 2, unitEl: 'τ.μ.', unitEn: 'sq. m.' },
  { a: 3, b: 3, x: 3, unitEl: 'τ.μ.', unitEn: 'sq. m.' },
  { a: 4, b: 1, x: 4, unitEl: 'τ.μ.', unitEn: 'sq. m.' }
];

function buildQuestionsFromSeeds(seeds, isEn, t) {
  const qList = [];

  // Q1
  const v1 = Q1_VARIANTS[seeds[0] % Q1_VARIANTS.length];
  qList.push({
    id: 1,
    title: isEn ? 'Polynomial Concepts & Degree' : 'Έννοια Πολυωνύμου & Βαθμού',
    prompt: renderQ1Prompt(v1, isEn),
    type: 'tf',
    correct: v1.isTrue ? t.trueLabel : t.falseLabel,
    options: [t.trueLabel, t.falseLabel],
    explanation: isEn
      ? 'Always simplify like terms first, identify the sign of each term including the constant term, and take the highest degree among simplified terms.'
      : 'Κάνουμε πρώτα αναγωγή ομοίων όρων, προσέχουμε το πρόσημο κάθε όρου μαζί με τον σταθερό όρο και βρίσκουμε τον μεγαλύτερο βαθμό των όρων.'
  });

  // Q2
  const v2 = Q2_VARIANTS[seeds[1] % Q2_VARIANTS.length];
  const isBinomial2 = v2.kind === 'binomial';
  const q2Correct = isBinomial2 ? t.binomialLabel : t.trinomialLabel;
  const q2Candidates = [t.binomialLabel, t.trinomialLabel, t.monomialLabel, t.quadrinomialLabel, t.zeroPolyLabel];
  const dispB2 = v2.b < 0 ? `－ ${Math.abs(v2.b)} · x` : `＋ ${v2.b} · x`;
  const dispC2 = v2.c < 0 ? `－ ${Math.abs(v2.c)}` : `＋ ${v2.c}`;
  const reducedExpr2 = isBinomial2 ? (
    <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
      <span>{v2.b < 0 ? `－${Math.abs(v2.b)} · x` : `${v2.b} · x`}</span>
      <span>{dispC2}</span>
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
      <span>{v2.extraA2} ·</span>
      <Pow base="x" exp="2" />
      <span>{dispB2}</span>
      <span>{dispC2}</span>
    </span>
  );

  qList.push({
    id: 2,
    title: isEn ? 'Classifying Simplified Polynomial' : 'Κατάταξη Ανηγμένου Πολυωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>
          {isEn
            ? 'After combining like terms, how is the polynomial'
            : 'Μετά την αναγωγή των ομοίων όρων, πώς χαρακτηρίζεται το πολυώνυμο'}
        </span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>P(x) ＝ {v2.cancelA} ·</span>
          <Pow base="x" exp={v2.cancelExp} />
          <span>{dispB2}</span>
          <span>{dispC2}</span>
          <span>－ {v2.cancelA} ·</span>
          <Pow base="x" exp={v2.cancelExp} />
          {!isBinomial2 && (
            <>
              <span>＋ {v2.extraA2} ·</span>
              <Pow base="x" exp="2" />
            </>
          )}
        </span>
        <span>{isEn ? '?' : ';'}</span>
      </span>
    ),
    type: 'mcq',
    correct: q2Correct,
    options: buildFourUniqueOptions(q2Correct, q2Candidates, seeds[1]),
    tableData: [
      {
        label: isEn ? 'Cancellation of like terms' : 'Αναγωγή ομοίων όρων',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{v2.cancelA} ·</span>
            <Pow base="x" exp={v2.cancelExp} />
            <span>－ {v2.cancelA} ·</span>
            <Pow base="x" exp={v2.cancelExp} />
            <span>＝ 0</span>
          </span>
        )
      },
      {
        label: isEn ? 'Reduced polynomial' : 'Ανηγμένο πολυώνυμο',
        details: reducedExpr2
      },
      {
        label: isEn ? 'Number of non-like terms' : 'Πλήθος μη όμοιων όρων',
        details: isBinomial2 ? '2' : '3'
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>
          {isEn ? 'Combining like terms gives' : 'Κάνοντας τις πράξεις των ομοίων όρων προκύπτει'}
        </span>
        {reducedExpr2}
        <span>
          {isEn
            ? `, which has ${isBinomial2 ? 2 : 3} non-like terms, so it is a ${q2Correct}.`
            : `, που έχει ${isBinomial2 ? 2 : 3} μη όμοιους όρους, επομένως είναι ${q2Correct}.`}
        </span>
      </span>
    )
  });

  // Q3
  const v3 = Q3_VARIANTS[seeds[2] % Q3_VARIANTS.length];
  const targetCoef3 = v3.a1 + v3.a2;
  const dispA2_3 = v3.a2 < 0 ? `－ ${Math.abs(v3.a2)}` : `＋ ${v3.a2}`;
  const dispB3 = v3.b < 0 ? `－ ${Math.abs(v3.b)}` : `＋ ${v3.b}`;
  const dispC3 = v3.c < 0 ? `－ ${Math.abs(v3.c)}` : `＋ ${v3.c}`;
  qList.push({
    id: 3,
    title: isEn ? 'Combining Like Terms' : 'Αναγωγή Ομοίων Όρων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'In the polynomial' : 'Στο πολυώνυμο'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>A(x) ＝ {v3.a1} ·</span>
          <Pow base="x" exp={v3.pow} />
          <span>{dispA2_3} ·</span>
          <Pow base="x" exp={v3.pow} />
          <span>{dispB3} · x</span>
          <span>{dispC3}</span>
        </span>
        <span>
          {isEn
            ? ', what is the coefficient of x raised to the power '
            : ', ποιος είναι ο συντελεστής του όρου με δύναμη '}
        </span>
        <span className="whitespace-nowrap font-mono font-bold">{v3.pow}</span>
        <span>{isEn ? 'after combining like terms?' : 'μετά την αναγωγή ομοίων όρων;'}</span>
      </span>
    ),
    type: 'input',
    correct: targetCoef3,
    tableData: [
      {
        label: isEn ? 'Like terms' : 'Όμοιοι όροι',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{v3.a1} ·</span>
            <Pow base="x" exp={v3.pow} />
            <span>{dispA2_3} ·</span>
            <Pow base="x" exp={v3.pow} />
          </span>
        )
      },
      {
        label: isEn ? 'Sum of coefficients' : 'Άθροισμα συντελεστών',
        details: `${v3.a1} ${v3.a2 < 0 ? `－ ${Math.abs(v3.a2)}` : `＋ ${v3.a2}`} ＝ ${targetCoef3}`
      }
    ],
    explanation: isEn
      ? `Combining like terms gives (${v3.a1} ${v3.a2 < 0 ? `－ ${Math.abs(v3.a2)}` : `＋ ${v3.a2}`}) ＝ ${targetCoef3}.`
      : `Με αναγωγή των ομοίων όρων προκύπτει συντελεστής ${targetCoef3}.`
  });

  // Q4
  const v4 = Q4_VARIANTS[seeds[3] % Q4_VARIANTS.length];
  const ansDeg4 = v4.cancelsHigh ? v4.midExp : v4.highExp;
  const correctQ4 = `${ansDeg4}${t.degreeSuffix}`;
  const q4Distractors = [1, 2, 3, 4, 5, 6]
    .filter((d) => d !== ansDeg4)
    .map((d) => `${d}${t.degreeSuffix}`);
  qList.push({
    id: 4,
    title: isEn ? 'Degree of a Polynomial' : 'Βαθμός Πολυωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Find the degree of the simplified polynomial' : 'Βρείτε τον βαθμό του ανηγμένου πολυωνύμου'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>P(x) ＝ {v4.highCoef} ·</span>
          <Pow base="x" exp={v4.highExp} />
          <span>＋ {v4.midCoef} ·</span>
          <Pow base="x" exp={v4.midExp} />
          <span>{v4.constVal < 0 ? `－ ${Math.abs(v4.constVal)}` : `＋ ${v4.constVal}`}</span>
          {v4.cancelsHigh && (
            <>
              <span>－ {v4.highCoef} ·</span>
              <Pow base="x" exp={v4.highExp} />
            </>
          )}
        </span>
        <span>.</span>
      </span>
    ),
    type: 'mcq',
    correct: correctQ4,
    options: buildFourUniqueOptions(correctQ4, q4Distractors, seeds[3]),
    explanation: isEn
      ? `After combining like terms, the highest exponent present is ${ansDeg4}, so the polynomial is of the ${correctQ4}.`
      : `Μετά την αναγωγή ομοίων όρων, ο μεγαλύτερος εκθέτης είναι ο ${ansDeg4}, άρα το πολυώνυμο είναι ${correctQ4}.`
  });

  // Q5
  const v5 = Q5_VARIANTS[seeds[4] % Q5_VARIANTS.length];
  const constAns5 = v5.c1 + v5.c2;
  const dispConstAns5 = constAns5 < 0 ? `－${Math.abs(constAns5)}` : `${constAns5}`;
  const dispC2_5 = v5.c2 < 0 ? `－ ${Math.abs(v5.c2)}` : `＋ ${v5.c2}`;
  const dispB5 = v5.b < 0 ? `－ ${Math.abs(v5.b)}` : `＋ ${v5.b}`;
  qList.push({
    id: 5,
    title: isEn ? 'Constant Term of a Polynomial' : 'Σταθερός Όρος Πολυωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'In the polynomial' : 'Στο πολυώνυμο'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>P(x) ＝ {v5.a} ·</span>
          <Pow base="x" exp="2" />
          <span>＋ {v5.c1}</span>
          <span>{dispB5} · x</span>
          <span>{dispC2_5}</span>
        </span>
        <span>
          {isEn
            ? ', what is the constant term after combining like terms?'
            : ', ποιος είναι ο σταθερός όρος μετά την αναγωγή των ομοίων όρων;'}
        </span>
      </span>
    ),
    type: 'input',
    correct: constAns5,
    explanation: isEn
      ? `Adding the constant terms ${v5.c1} and ${v5.c2 < 0 ? `－${Math.abs(v5.c2)}` : v5.c2} gives ${dispConstAns5}.`
      : `Προσθέτοντας τους σταθερούς όρους ${v5.c1} και ${v5.c2 < 0 ? `－${Math.abs(v5.c2)}` : v5.c2} προκύπτει ${dispConstAns5}.`
  });

  // Q6
  const v6 = Q6_VARIANTS[seeds[5] % Q6_VARIANTS.length];
  const xSq6 = v6.x * v6.x;
  const val6 = v6.a * xSq6 + v6.b * v6.x + v6.c;
  const dispB6 = v6.b < 0 ? `－ ${Math.abs(v6.b)} · x` : `＋ ${v6.b} · x`;
  const dispC6 = v6.c < 0 ? `－ ${Math.abs(v6.c)}` : `＋ ${v6.c}`;
  const dispX6 = v6.x < 0 ? `－${Math.abs(v6.x)}` : `${v6.x}`;
  qList.push({
    id: 6,
    title: isEn ? 'Numerical Value of a Polynomial' : 'Αριθμητική Τιμή Πολυωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Calculate P(' : 'Υπολογίστε την τιμή P('}</span>
        <span className="whitespace-nowrap font-mono font-bold">{dispX6}</span>
        <span>{isEn ? ') for the polynomial' : ') για το πολυώνυμο'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>P(x) ＝ {v6.a} ·</span>
          <Pow base="x" exp="2" />
          <span>{dispB6}</span>
          <span>{dispC6}</span>
        </span>
        <span>.</span>
      </span>
    ),
    type: 'input',
    correct: val6,
    tableData: [
      {
        label: isEn ? 'Substitution' : 'Αντικατάσταση',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{v6.a} ·</span>
            <Pow base={v6.x < 0 ? `(－${Math.abs(v6.x)})` : `${v6.x}`} exp="2" />
            <span>{v6.b < 0 ? `－ ${Math.abs(v6.b)} · (${dispX6})` : `＋ ${v6.b} · (${dispX6})`}</span>
            <span>{dispC6}</span>
          </span>
        )
      },
      {
        label: isEn ? 'Result' : 'Αποτέλεσμα',
        details: `${v6.a * xSq6} ${v6.b * v6.x < 0 ? `－ ${Math.abs(v6.b * v6.x)}` : `＋ ${v6.b * v6.x}`} ${v6.c < 0 ? `－ ${Math.abs(v6.c)}` : `＋ ${v6.c}`} ＝ ${val6}`
      }
    ],
    explanation: isEn
      ? `Substituting x ＝ ${dispX6} gives P(${dispX6}) ＝ ${val6}.`
      : `Αντικαθιστώντας x ＝ ${dispX6} προκύπτει P(${dispX6}) ＝ ${val6}.`
  });

  // Q7
  const v7 = Q7_VARIANTS[seeds[6] % Q7_VARIANTS.length];
  const perCoef7 = v7.sides * v7.a;
  const perConst7 = v7.sides * v7.b;
  const q7Correct = `${perCoef7}·x＋${perConst7}`;
  const q7Distractors = [
    `${perCoef7}·x＋${v7.b}`,
    `${v7.a}·x＋${perConst7}`,
    `${perCoef7 * 2}·x＋${perConst7}`,
    `${perCoef7}·x－${perConst7}`
  ];
  qList.push({
    id: 7,
    title: isEn ? 'Perimeter as a Polynomial' : 'Περίμετρος ως Πολυώνυμο',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? `A ${v7.shapeEn} has side length` : `Ένα ${v7.shapeEl} έχει πλευρά μήκους`}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${v7.a} · x ＋ ${v7.b}`}</span>
        <span>
          {isEn
            ? '. Which polynomial expresses its perimeter?'
            : '. Ποιο πολυώνυμο εκφράζει την περίμετρό του;'}
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q7Correct,
    options: buildFourUniqueOptions(q7Correct, q7Distractors, seeds[6]),
    renderOption: (opt) => {
      const [left, right] = opt.split('＋');
      if (right !== undefined) {
        return <span className="whitespace-nowrap">{`${left} ＋ ${right}`}</span>;
      }
      const [mLeft, mRight] = opt.split('－');
      return <span className="whitespace-nowrap">{`${mLeft} － ${mRight}`}</span>;
    },
    explanation: isEn
      ? `Perimeter equals ${v7.sides} · (${v7.a} · x ＋ ${v7.b}) ＝ ${perCoef7} · x ＋ ${perConst7}.`
      : `Η περίμετρος ισούται με ${v7.sides} · (${v7.a} · x ＋ ${v7.b}) ＝ ${perCoef7} · x ＋ ${perConst7}.`
  });

  // Q8
  const v8 = Q8_VARIANTS[seeds[7] % Q8_VARIANTS.length];
  const q8Correct = `x2+${v8.k}x`;
  const q8Distractors = [`x2+${v8.k}`, `2x2+${v8.k}x`, `x2-${v8.k}x`, `${v8.k}x2+x`];
  qList.push({
    id: 8,
    title: isEn ? 'Area of a Rectangle as a Polynomial' : 'Εμβαδόν Ορθογωνίου ως Πολυώνυμο',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'A rectangle has length' : 'Ένα ορθογώνιο έχει μήκος'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`x ＋ ${v8.k}`}</span>
        <span>{isEn ? 'and width' : 'και πλάτος'}</span>
        <span className="whitespace-nowrap font-mono font-bold">x</span>
        <span>
          {isEn
            ? '. Which polynomial expresses its area?'
            : '. Ποιο πολυώνυμο εκφράζει το εμβαδόν του;'}
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q8Correct,
    options: buildFourUniqueOptions(q8Correct, q8Distractors, seeds[7]),
    renderOption: (opt) => {
      if (opt === `x2+${v8.k}x`) {
        return (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Pow base="x" exp="2" />
            <span>{`＋ ${v8.k} · x`}</span>
          </span>
        );
      }
      if (opt === `x2+${v8.k}`) {
        return (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Pow base="x" exp="2" />
            <span>{`＋ ${v8.k}`}</span>
          </span>
        );
      }
      if (opt === `2x2+${v8.k}x`) {
        return (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>2 ·</span>
            <Pow base="x" exp="2" />
            <span>{`＋ ${v8.k} · x`}</span>
          </span>
        );
      }
      if (opt === `x2-${v8.k}x`) {
        return (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Pow base="x" exp="2" />
            <span>{`－ ${v8.k} · x`}</span>
          </span>
        );
      }
      return (
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <span>{`${v8.k} ·`}</span>
          <Pow base="x" exp="2" />
          <span>＋ x</span>
        </span>
      );
    },
    explanation: isEn
      ? `Area equals x · (x ＋ ${v8.k}) ＝ x^2 ＋ ${v8.k} · x.`
      : `Το εμβαδόν ισούται με x · (x ＋ ${v8.k}) ＝ x^2 ＋ ${v8.k} · x.`
  });

  // Q9
  const v9 = Q9_VARIANTS[seeds[8] % Q9_VARIANTS.length];
  const cost9 = v9.rate * v9.x + v9.fixed;
  const unit9 = isEn ? v9.unitEn : v9.unitEl;
  qList.push({
    id: 9,
    title: isEn ? 'Linear Polynomial Cost Problem' : 'Πρόβλημα Κόστους με Πολυώνυμο',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>
          {isEn
            ? 'A service cost is modeled by the polynomial'
            : 'Το κόστος μιας υπηρεσίας δίνεται από το πολυώνυμο'}
        </span>
        <span className="whitespace-nowrap font-mono font-bold">{`K(x) ＝ ${v9.rate} · x ＋ ${v9.fixed}`}</span>
        <span>
          {isEn
            ? `(in ${unit9}) for x ＝ ${v9.x}. How much is the total cost?`
            : `(σε ${unit9}) για x ＝ ${v9.x}. Πόσο είναι το συνολικό κόστος;`}
        </span>
      </span>
    ),
    type: 'input',
    unit: unit9,
    correct: cost9,
    tableData: [
      { label: 'K(x)', details: `${v9.rate} · x ＋ ${v9.fixed}` },
      {
        label: isEn ? 'Calculation' : 'Υπολογισμός',
        details: `${v9.rate} · ${v9.x} ＋ ${v9.fixed} ＝ ${v9.rate * v9.x} ＋ ${v9.fixed} ＝ ${cost9} ${unit9}`
      }
    ],
    explanation: isEn
      ? `For x ＝ ${v9.x}, K(${v9.x}) ＝ ${v9.rate} · ${v9.x} ＋ ${v9.fixed} ＝ ${cost9} ${unit9}.`
      : `Για x ＝ ${v9.x}, K(${v9.x}) ＝ ${v9.rate} · ${v9.x} ＋ ${v9.fixed} ＝ ${cost9} ${unit9}.`
  });

  // Q10
  const v10 = Q10_VARIANTS[seeds[9] % Q10_VARIANTS.length];
  const length10 = v10.a * v10.x + v10.b;
  const area10 = length10 * v10.x;
  const unit10 = isEn ? v10.unitEn : v10.unitEl;
  qList.push({
    id: 10,
    title: isEn ? 'Rectangle Area Problem with Polynomial' : 'Πρόβλημα Εμβαδού Ορθογωνίου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'A rectangle has length' : 'Ένα ορθογώνιο έχει μήκος'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${v10.a} · x ＋ ${v10.b}`}</span>
        <span>{isEn ? 'and width' : 'και πλάτος'}</span>
        <span className="whitespace-nowrap font-mono font-bold">x</span>
        <span>
          {isEn
            ? `. Find its area in ${unit10} when x ＝ ${v10.x}.`
            : `. Βρείτε το εμβαδόν του σε ${unit10} όταν x ＝ ${v10.x}.`}
        </span>
      </span>
    ),
    type: 'input',
    unit: unit10,
    correct: area10,
    tableData: [
      {
        label: isEn ? 'Length L' : 'Μήκος L',
        details: `${v10.a} · ${v10.x} ＋ ${v10.b} ＝ ${length10}`
      },
      {
        label: isEn ? 'Area E ＝ L · x' : 'Εμβαδόν E ＝ L · x',
        details: `${length10} · ${v10.x} ＝ ${area10} ${unit10}`
      }
    ],
    explanation: isEn
      ? `For x ＝ ${v10.x}, length is ${length10} and area is ${length10} · ${v10.x} ＝ ${area10} ${unit10}.`
      : `Για x ＝ ${v10.x}, το μήκος είναι ${length10} και το εμβαδόν είναι ${length10} · ${v10.x} ＝ ${area10} ${unit10}.`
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