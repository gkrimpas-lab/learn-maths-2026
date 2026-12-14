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
    ) : (
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <span>{formatSigned(a)} ·</span>
        <Pow base="x" exp="2" />
      </span>
    );
  return (
    <span className="inline-flex flex-wrap items-center gap-1 break-words [overflow-wrap:anywhere]">
      {firstTerm}
      <span className="whitespace-nowrap">{formatMidSigned(b, ' · x')}</span>
      <span className="whitespace-nowrap">{formatMidSigned(c)}</span>
    </span>
  );
}

const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Τετράγωνο Αθροίσματος | Γ' Γυμνασίου",
    pageDesc: "Διαδραστικές ασκήσεις και προβλήματα στις αλγεβρικές ταυτότητες και το τετράγωνο αθροίσματος για τη Γ' Γυμνασίου με δεξαμενές εκδοχών και αναλυτικές πράξεις.",
    backNav: "Θεωρία Κεφ. 12",
    navTheoryBtn: "ΘΕΩΡΙΑ",
    headerBadge: "ΑΣΚΗΣΕΙΣ • ΚΕΦΑΛΑΙΟ 12 • Γ' ΓΥΜΝΑΣΙΟΥ",
    headerTitle: "Ταυτότητες: Τετράγωνο Αθροίσματος",
    headerDesc: "10 δυναμικές ερωτήσεις και προβλήματα από δεξαμενές πολλαπλών εκδοχών. Απαντήστε και πατήστε «Έλεγχος».",
    btnNewSet: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    resultTitle: "Αποτέλεσμα:",
    feedbackHigh: "Εξαιρετική επίδοση! Κατανοείτε σε βάθος τις αλγεβρικές ταυτότητες και το τετράγωνο αθροίσματος.",
    feedbackMid: "Πολύ καλή προσπάθεια! Μελετήστε τα αναλυτικά βήματα πράξεων παρακάτω στα σημεία που δυσκολευτήκατε.",
    feedbackLow: "Χρειάζεται λίγη ακόμη εξάσκηση. Δείτε τη θεωρία για το τετράγωνο αθροίσματος και ξαναδοκιμάστε!",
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
    identityLabel: "Ταυτότητα",
    equationLabel: "Εξίσωση",
    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Ταυτότητες: Τετράγωνο Αθροίσματος",
    breadcrumbExercises: "Ασκήσεις Τετραγώνου Αθροίσματος"
  },
  en: {
    pageTitle: "Exercises: Square of a Sum | Grade 9",
    pageDesc: "Interactive exercises and problems on algebraic identities and the square of a sum for Grade 9 with multi-variant pools and step-by-step operations.",
    backNav: "Theory Ch. 12",
    navTheoryBtn: "THEORY",
    headerBadge: "EXERCISES • CHAPTER 12 • GRADE 9",
    headerTitle: "Identities: Square of a Sum",
    headerDesc: "10 dynamic questions and problems drawn from multi-variant pools. Answer and click 'Check'.",
    btnNewSet: "NEW EXERCISES",
    resultTitle: "Result:",
    feedbackHigh: "Excellent work! You thoroughly understand algebraic identities and the square of a sum.",
    feedbackMid: "Good effort! Review the detailed step-by-step operations below for any items you missed.",
    feedbackLow: "Needs a bit more practice. Check the theory on the square of a sum and try a new set!",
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
    identityLabel: "Identity",
    equationLabel: "Equation",
    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Identities: Square of a Sum",
    breadcrumbExercises: "Square of a Sum Exercises"
  }
};

// 10 εκδοχές για Q1 (Σωστό / Λάθος - Ταυτότητες & (α + β)²)
const Q1_VARIANTS = [
  { isTrue: true, mode: 'identityDef' },
  { isTrue: false, mode: 'missingMiddleTerm' },
  { isTrue: true, mode: 'squareOfSumFormula' },
  { isTrue: false, mode: 'equationIsIdentity' },
  { isTrue: true, mode: 'geometricArea' },
  { isTrue: false, mode: 'forgetSquareCoef' },
  { isTrue: true, mode: 'doubleProductSign' },
  { isTrue: false, mode: 'wrongMiddleCoef' },
  { isTrue: true, mode: 'commutativeSquare' },
  { isTrue: true, mode: 'threeTermExpansion' }
];

function renderQ1Statement(v, isEn, mult) {
  const k1 = 2 + (mult % 8);
  const k2 = 2 + ((mult * 2) % 7);
  if (v.mode === 'identityDef') {
    return isEn
      ? 'An algebraic identity is an equality with variables that holds true for ALL values of its variables.'
      : 'Αλγεβρική ταυτότητα ονομάζεται κάθε ισότητα με μεταβλητές που επαληθεύεται για ΟΛΕΣ τις τιμές των μεταβλητών της.';
  }
  if (v.mode === 'missingMiddleTerm') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'For every real number x, the expression' : 'Για κάθε πραγματικό αριθμό x, η παράσταση'}</span>
        <Pow base={`(x ＋ ${k1})`} exp="2" className="font-mono font-bold" />
        <span>{isEn ? 'equals' : 'ισούται με'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <Pow base="x" exp="2" />
          <span>{`＋ ${k1 * k1}`}</span>
        </span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'squareOfSumFormula') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'For any real numbers α and β:' : 'Για οποιουσδήποτε πραγματικούς αριθμούς α και β ισχύει:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <Pow base="(α ＋ β)" exp="2" />
          <span>＝</span>
          <Pow base="α" exp="2" />
          <span>＋ 2 · α · β ＋</span>
          <Pow base="β" exp="2" />
        </span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'equationIsIdentity') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The equality' : 'Η ισότητα'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${k2} · x ＋ 1 ＝ ${2 * k2 + 1}`}</span>
        <span>{isEn ? 'is an algebraic identity.' : 'είναι αλγεβρική ταυτότητα.'}</span>
      </span>
    );
  }
  if (v.mode === 'geometricArea') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'A square of side (α ＋ β) has total area equal to' : 'Ένα τετράγωνο πλευράς (α ＋ β) έχει εμβαδόν ίσο με'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <Pow base="α" exp="2" />
          <span>＋ 2 · α · β ＋</span>
          <Pow base="β" exp="2" />
        </span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'forgetSquareCoef') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expanding' : 'Το ανάπτυγμα της παράστασης'}</span>
        <Pow base={`(${k2} · x ＋ 1)`} exp="2" className="font-mono font-bold" />
        <span>{isEn ? 'gives' : 'είναι'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span>{`${k2} ·`}</span>
          <Pow base="x" exp="2" />
          <span>{`＋ ${2 * k2} · x ＋ 1`}</span>
        </span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'doubleProductSign') {
    return isEn
      ? 'In (α ＋ β)², the middle term 2 · α · β is twice the product of the first term α and the second term β.'
      : 'Στην ταυτότητα (α ＋ β)², ο μεσαίος όρος 2 · α · β είναι το διπλάσιο γινόμενο του πρώτου όρου α επί τον δεύτερο όρο β.';
  }
  if (v.mode === 'wrongMiddleCoef') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expanding' : 'Αναπτύσσοντας την παράσταση'}</span>
        <Pow base={`(x ＋ ${k1})`} exp="2" className="font-mono font-bold" />
        <span>{isEn ? 'gives' : 'προκύπτει'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <Pow base="x" exp="2" />
          <span>{`＋ ${k1} · x ＋ ${k1 * k1}`}</span>
        </span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'commutativeSquare') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'For all real numbers α and β:' : 'Για κάθε α και β ισχύει:'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <Pow base="(α ＋ β)" exp="2" />
          <span>＝</span>
          <Pow base="(β ＋ α)" exp="2" />
        </span>
        <span>.</span>
      </span>
    );
  }
  return isEn
    ? 'The square of a sum of two non-zero terms expands into a trinomial.'
    : 'Το τετράγωνο αθροίσματος δύο μη μηδενικών όρων αναπτύσσεται σε τριώνυμο.';
}

// 10 εκδοχές για Q2 (Διάκριση Ταυτότητας vs Εξίσωσης)
const Q2_VARIANTS = [
  { isIdentity: true, expr: 'distributive' },
  { isIdentity: false, expr: 'linearEq1' },
  { isIdentity: true, expr: 'squareSumIdentity' },
  { isIdentity: false, expr: 'quadraticEq' },
  { isIdentity: true, expr: 'likeTermsIdentity' },
  { isIdentity: false, expr: 'linearEq2' },
  { isIdentity: true, expr: 'productBinomials' },
  { isIdentity: false, expr: 'missingDoubleProdEq' },
  { isIdentity: true, expr: 'squareSumCoeff' },
  { isIdentity: false, expr: 'simpleEq3' }
];

function renderQ2Expr(v, mult) {
  const n = 2 + (mult % 7);
  const m = 3 + ((mult * 2) % 6);
  if (v.expr === 'distributive') return `${n} · (x ＋ ${m}) ＝ ${n} · x ＋ ${n * m}`;
  if (v.expr === 'linearEq1') return `${n} · x ＋ 2 ＝ ${2 * n + 2}`;
  if (v.expr === 'squareSumIdentity') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1">
        <Pow base={`(x ＋ ${m})`} exp="2" />
        <span>＝</span>
        <Pow base="x" exp="2" />
        <span>{`＋ ${2 * m} · x ＋ ${m * m}`}</span>
      </span>
    );
  }
  if (v.expr === 'quadraticEq') {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <Pow base="x" exp="2" />
        <span>{`＝ ${m * m}`}</span>
      </span>
    );
  }
  if (v.expr === 'likeTermsIdentity') return `${n} · x ＋ ${m} · x ＝ ${n + m} · x`;
  if (v.expr === 'linearEq2') return `${n + 2} · x － 3 ＝ ${n} · x ＋ 9`;
  if (v.expr === 'productBinomials') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1">
        <span>{`(x ＋ 1) · (x ＋ ${m}) ＝`}</span>
        <Pow base="x" exp="2" />
        <span>{`＋ ${1 + m} · x ＋ ${m}`}</span>
      </span>
    );
  }
  if (v.expr === 'missingDoubleProdEq') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1">
        <Pow base={`(x ＋ ${n})`} exp="2" />
        <span>＝</span>
        <Pow base="x" exp="2" />
        <span>{`＋ ${n * n}`}</span>
      </span>
    );
  }
  if (v.expr === 'squareSumCoeff') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1">
        <Pow base={`(${n} · x ＋ 1)`} exp="2" />
        <span>{`＝ ${n * n} ·`}</span>
        <Pow base="x" exp="2" />
        <span>{`＋ ${2 * n} · x ＋ 1`}</span>
      </span>
    );
  }
  return `${n} · x ＝ ${3 * n}`;
}

// 10 εκδοχές για Q3
const Q3_VARIANTS = [
  { b: 3 },
  { b: 4 },
  { b: 5 },
  { b: 6 },
  { b: 7 },
  { b: 8 },
  { b: 9 },
  { b: 10 },
  { b: 2 },
  { b: 11 }
];

// 10 εκδοχές για Q4
const Q4_VARIANTS = [
  { m: 2, b: 3 },
  { m: 3, b: 2 },
  { m: 4, b: 3 },
  { m: 5, b: 2 },
  { m: 3, b: 4 },
  { m: 2, b: 5 },
  { m: 4, b: 5 },
  { m: 6, b: 2 },
  { m: 3, b: 5 },
  { m: 5, b: 4 }
];

// 10 εκδοχές για Q5
const Q5_VARIANTS = [
  { m: 3, b: 2 },
  { m: 4, b: 1 },
  { m: 5, b: 3 },
  { m: 2, b: 7 },
  { m: 6, b: 1 },
  { m: 7, b: 2 },
  { m: 8, b: 3 },
  { m: 9, b: 1 },
  { m: 10, b: 2 },
  { m: 4, b: 7 }
];

// 10 εκδοχές για Q6
const Q6_VARIANTS = [
  { b: 6 },
  { b: 7 },
  { b: 8 },
  { b: 9 },
  { b: 12 },
  { b: 15 },
  { b: 4 },
  { b: 11 },
  { b: 13 },
  { b: 14 }
];

// 10 εκδοχές για Q7
const Q7_VARIANTS = [
  { m: 2, b: 3 },
  { m: 3, b: 2 },
  { m: 2, b: 5 },
  { m: 3, b: 4 },
  { m: 4, b: 1 },
  { m: 5, b: 2 },
  { m: 2, b: 7 },
  { m: 4, b: 3 },
  { m: 3, b: 5 },
  { m: 6, b: 1 }
];

// 10 εκδοχές για Q8
const Q8_VARIANTS = [
  { base10: 100, k: 2 },
  { base10: 100, k: 4 },
  { base10: 100, k: 5 },
  { base10: 20, k: 3 },
  { base10: 30, k: 2 },
  { base10: 40, k: 1 },
  { base10: 50, k: 2 },
  { base10: 100, k: 6 },
  { base10: 20, k: 4 },
  { base10: 30, k: 3 }
];

// 10 εκδοχές για Q9
const Q9_VARIANTS = [
  { k: 3 },
  { k: 5 },
  { k: 4 },
  { k: 6 },
  { k: 7 },
  { k: 8 },
  { k: 2 },
  { k: 9 },
  { k: 10 },
  { k: 12 }
];

// 10 εκδοχές για Q10
const Q10_VARIANTS = [
  { a: 3, k: -6, c: 1, x: 4 },
  { a: 4, k: -8, c: 4, x: 5 },
  { a: 2, k: 3, c: -4, x: 3 },
  { a: 5, k: -10, c: -5, x: 6 },
  { a: 3, k: 2, c: 1, x: 2 },
  { a: 4, k: -2, c: -6, x: 3 },
  { a: 6, k: -12, c: -16, x: 5 },
  { a: 2, k: 4, c: 2, x: 4 },
  { a: 5, k: -4, c: -5, x: 2 },
  { a: 3, k: -3, c: 2, x: 4 }
];

function buildQuestionsFromSeeds(seeds, isEn, t) {
  const qList = [];

  // Q1 (10 εκδοχές × πολλαπλασιαστής)
  const s0 = seeds[0] ?? 0;
  const v1 = Q1_VARIANTS[s0 % Q1_VARIANTS.length];
  const mult1 = Math.floor(s0 / 10);
  qList.push({
    id: 1,
    title: isEn ? 'Algebraic Identities & Square of a Sum' : 'Αλγεβρικές Ταυτότητες & Τετράγωνο Αθροίσματος',
    prompt: renderQ1Statement(v1, isEn, mult1),
    type: 'tf',
    correct: v1.isTrue ? t.trueLabel : t.falseLabel,
    options: [t.trueLabel, t.falseLabel],
    explanation: isEn
      ? 'An identity holds for every value of its variables, and (α ＋ β)² ＝ α² ＋ 2 · α · β ＋ β² always includes the double-product term 2 · α · β.'
      : 'Η ταυτότητα επαληθεύεται για κάθε τιμή των μεταβλητών της και το ανάπτυγμα (α ＋ β)² ＝ α² ＋ 2 · α · β ＋ β² περιλαμβάνει πάντοτε το διπλάσιο γινόμενο 2 · α · β.'
  });

  // Q2 (10 εκδοχές × πολλαπλασιαστής)
  const s1 = seeds[1] ?? 1;
  const v2 = Q2_VARIANTS[s1 % Q2_VARIANTS.length];
  const mult2 = Math.floor(s1 / 10);
  qList.push({
    id: 2,
    title: isEn ? 'Identity vs. Equation' : 'Διάκριση Ταυτότητας και Εξίσωσης',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Classify the equality:' : 'Χαρακτηρίστε την ισότητα:'}</span>
        <span className="font-mono font-bold">{renderQ2Expr(v2, mult2)}</span>
      </span>
    ),
    type: 'tf',
    correct: v2.isIdentity ? t.identityLabel : t.equationLabel,
    options: [t.identityLabel, t.equationLabel],
    explanation: v2.isIdentity
      ? isEn
        ? 'The left and right sides are algebraically equivalent for every real number x, so it is an identity.'
        : 'Τα δύο μέλη είναι αλγεβρικά ίσα για κάθε πραγματικό αριθμό x, επομένως είναι ταυτότητα.'
      : isEn
      ? 'The equality holds only for specific values of x (not for all real numbers), so it is an equation.'
      : 'Η ισότητα επαληθεύεται μόνο για συγκεκριμένες τιμές του x (όχι για κάθε πραγματικό αριθμό), επομένως είναι εξίσωση.'
  });

  // Q3 (10 εκδοχές × 6 μετατοπίσεις b = 60 μοναδικές ασκήσεις)
  const s2 = seeds[2] ?? 2;
  const v3 = Q3_VARIANTS[s2 % Q3_VARIANTS.length];
  const b3 = v3.b + (Math.floor(s2 / 10) % 6);
  const mid3 = 2 * b3;
  const sq3 = b3 * b3;
  const q3Correct = `1|${mid3}|${sq3}`;
  const q3Distractors = [
    `1|${b3}|${sq3}`,
    `1|${mid3}|${b3 * 2}`,
    `1|${mid3 + 2}|${sq3}`,
    `1|${sq3}|${mid3}`
  ];
  qList.push({
    id: 3,
    title: isEn ? 'Expanding (x ＋ b)²' : 'Ανάπτυγμα του (x ＋ b)²',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expand the expression:' : 'Αναπτύξτε την παράσταση:'}</span>
        <Pow base={`(x ＋ ${b3})`} exp="2" className="font-mono font-bold" />
      </span>
    ),
    type: 'mcq',
    correct: q3Correct,
    options: buildFourUniqueOptions(q3Correct, q3Distractors, s2),
    renderOption: (opt) => {
      const [aa, bb, cc] = opt.split('|').map(Number);
      return <QuadraticExpr a={aa} b={bb} c={cc} />;
    },
    tableData: [
      {
        label: isEn ? 'Double product 2·x·b' : 'Διπλάσιο γινόμενο 2·x·b',
        details: <span className="whitespace-nowrap">{`2 · x · ${b3} ＝ ${mid3} · x`}</span>
      },
      {
        label: isEn ? 'Square of second term' : 'Τετράγωνο δεύτερου όρου',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Pow base={b3} exp="2" />
            <span>{`＝ ${sq3}`}</span>
          </span>
        )
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Using the identity gives' : 'Εφαρμόζοντας την ταυτότητα προκύπτει'}</span>
        <span className="font-mono font-bold">
          <QuadraticExpr a={1} b={mid3} c={sq3} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q4 (10 εκδοχές × 5 μετατοπίσεις m = 50 μοναδικές ασκήσεις)
  const s3 = seeds[3] ?? 3;
  const v4 = Q4_VARIANTS[s3 % Q4_VARIANTS.length];
  const m4 = v4.m + (Math.floor(s3 / 10) % 5);
  const mid4 = 2 * m4 * v4.b;
  qList.push({
    id: 4,
    title: isEn ? 'Middle Term Coefficient in (m·x ＋ b)²' : 'Συντελεστής του x στο (m·x ＋ b)²',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'In the expanded form of' : 'Στο ανάπτυγμα της παράστασης'}</span>
        <Pow base={`(${m4} · x ＋ ${v4.b})`} exp="2" className="font-mono font-bold" />
        <span>
          {isEn
            ? ', what is the coefficient of x?'
            : ', ποιος είναι ο συντελεστής του x;'}
        </span>
      </span>
    ),
    type: 'input',
    correct: mid4,
    tableData: [
      {
        label: isEn ? 'Double product 2·α·β' : 'Διπλάσιο γινόμενο 2·α·β',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`2 · (${m4} · x) · ${v4.b}`}</span>
            <span className="whitespace-nowrap">{`＝ ${mid4} · x`}</span>
          </span>
        )
      }
    ],
    explanation: isEn
      ? `The middle term is 2 · (${m4} · x) · ${v4.b} ＝ ${mid4} · x, so the coefficient is ${mid4}.`
      : `Ο μεσαίος όρος είναι 2 · (${m4} · x) · ${v4.b} ＝ ${mid4} · x, άρα ο συντελεστής είναι ${mid4}.`
  });

  // Q5 (10 εκδοχές × 5 μετατοπίσεις m = 50 μοναδικές ασκήσεις)
  const s4 = seeds[4] ?? 4;
  const v5 = Q5_VARIANTS[s4 % Q5_VARIANTS.length];
  const m5 = v5.m + (Math.floor(s4 / 10) % 5);
  const firstSq5 = m5 * m5;
  qList.push({
    id: 5,
    title: isEn ? 'Leading Coefficient in (m·x ＋ b)²' : 'Συντελεστής του x² στο (m·x ＋ b)²',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'What is the coefficient of ' : 'Ποιος είναι ο συντελεστής του '}</span>
        <Pow base="x" exp="2" className="font-mono font-bold" />
        <span>{isEn ? ' in the expansion of ' : ' στο ανάπτυγμα του '}</span>
        <Pow base={`(${m5} · x ＋ ${v5.b})`} exp="2" className="font-mono font-bold" />
        <span>{isEn ? '?' : ';'}</span>
      </span>
    ),
    type: 'input',
    correct: firstSq5,
    tableData: [
      {
        label: isEn ? 'Square of first term' : 'Τετράγωνο πρώτου όρου',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <Pow base={`(${m5} · x)`} exp="2" />
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>{`＝ ${firstSq5} ·`}</span>
              <Pow base="x" exp="2" />
            </span>
          </span>
        )
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Squaring the first term gives' : 'Υψώνοντας τον πρώτο όρο στο τετράγωνο προκύπτει'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <Pow base={`(${m5} · x)`} exp="2" />
          <span>{`＝ ${firstSq5} ·`}</span>
          <Pow base="x" exp="2" />
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q6 (10 εκδοχές × 6 μετατοπίσεις b = 60 μοναδικές ασκήσεις)
  const s5 = seeds[5] ?? 5;
  const v6 = Q6_VARIANTS[s5 % Q6_VARIANTS.length];
  const b6 = v6.b + (Math.floor(s5 / 10) % 6);
  const ansMid6 = 2 * b6;
  const sq6 = b6 * b6;
  qList.push({
    id: 6,
    title: isEn ? 'Missing Coefficient in Identity' : 'Συμπλήρωση Κενού Συντελεστή',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Find the missing positive number k so that' : 'Βρείτε τον θετικό αριθμό k ώστε να ισχύει η ταυτότητα'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <Pow base={`(x ＋ ${b6})`} exp="2" />
          <span>＝</span>
          <Pow base="x" exp="2" />
          <span className="whitespace-nowrap">＋ k · x</span>
          <span className="whitespace-nowrap">{`＋ ${sq6}`}</span>
        </span>
        <span>.</span>
      </span>
    ),
    type: 'input',
    correct: ansMid6,
    tableData: [
      {
        label: isEn ? 'Middle term k · x' : 'Μεσαίος όρος k · x',
        details: <span className="whitespace-nowrap">{`k · x ＝ 2 · x · ${b6} ＝ ${ansMid6} · x`}</span>
      }
    ],
    explanation: isEn
      ? `The middle term is 2 · x · ${b6} ＝ ${ansMid6} · x, so k ＝ ${ansMid6}.`
      : `Ο μεσαίος όρος της ταυτότητας είναι 2 · x · ${b6} ＝ ${ansMid6} · x, άρα k ＝ ${ansMid6}.`
  });

  // Q7 (10 εκδοχές × 5 μετατοπίσεις b = 50 μοναδικές ασκήσεις)
  const s6 = seeds[6] ?? 6;
  const v7 = Q7_VARIANTS[s6 % Q7_VARIANTS.length];
  const b7 = v7.b + (Math.floor(s6 / 10) % 5);
  const a7 = v7.m * v7.m;
  const mid7 = 2 * v7.m * b7;
  const c7 = b7 * b7;
  const q7Correct = `${a7}|${mid7}|${c7}`;
  const q7Distractors = [
    `${v7.m}|${mid7}|${c7}`,
    `${a7}|${v7.m * b7}|${c7}`,
    `${a7}|${mid7}|${b7 * 2}`,
    `${a7 + 1}|${mid7}|${c7}`
  ];
  qList.push({
    id: 7,
    title: isEn ? 'Complete Expansion of (m·x ＋ b)²' : 'Πλήρες Ανάπτυγμα του (m·x ＋ b)²',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expand and simplify:' : 'Αναπτύξτε την παράσταση:'}</span>
        <Pow base={`(${v7.m} · x ＋ ${b7})`} exp="2" className="font-mono font-bold" />
      </span>
    ),
    type: 'mcq',
    correct: q7Correct,
    options: buildFourUniqueOptions(q7Correct, q7Distractors, s6),
    renderOption: (opt) => {
      const [aa, bb, cc] = opt.split('|').map(Number);
      return <QuadraticExpr a={aa} b={bb} c={cc} />;
    },
    tableData: [
      {
        label: isEn ? '1. Square of first' : '1. Τετράγωνο πρώτου',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Pow base={`(${v7.m} · x)`} exp="2" />
            <span>{`＝ ${a7} ·`}</span>
            <Pow base="x" exp="2" />
          </span>
        )
      },
      {
        label: isEn ? '2. Double product' : '2. Διπλάσιο γινόμενο',
        details: <span className="whitespace-nowrap">{`2 · (${v7.m} · x) · ${b7} ＝ ${mid7} · x`}</span>
      },
      {
        label: isEn ? '3. Square of second' : '3. Τετράγωνο δεύτερου',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Pow base={b7} exp="2" />
            <span>{`＝ ${c7}`}</span>
          </span>
        )
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Full expansion:' : 'Πλήρες ανάπτυγμα:'}</span>
        <span className="font-mono font-bold">
          <QuadraticExpr a={a7} b={mid7} c={c7} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q8 (10 εκδοχές × 4 μετατοπίσεις k = 40 μοναδικά προβλήματα)
  const s7 = seeds[7] ?? 7;
  const v8 = Q8_VARIANTS[s7 % Q8_VARIANTS.length];
  const k8 = v8.k + (Math.floor(s7 / 10) % 4);
  const num8 = v8.base10 + k8;
  const sqBase8 = v8.base10 * v8.base10;
  const midNum8 = 2 * v8.base10 * k8;
  const sqK8 = k8 * k8;
  const ans8 = sqBase8 + midNum8 + sqK8;
  qList.push({
    id: 8,
    title: isEn ? 'Numerical Square Using Identity' : 'Υπολογισμός Τετραγώνου Αριθμού με Ταυτότητα',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Use the identity' : 'Χρησιμοποιήστε την ταυτότητα'}</span>
        <Pow base="(α ＋ β)" exp="2" className="font-mono font-bold" />
        <span>{isEn ? 'to compute' : 'για να υπολογίσετε το'}</span>
        <Pow base={num8} exp="2" className="font-mono font-bold" />
        <span>
          {isEn
            ? `by writing ${num8} ＝ ${v8.base10} ＋ ${k8}.`
            : `γράφοντας ${num8} ＝ ${v8.base10} ＋ ${k8}.`}
        </span>
      </span>
    ),
    type: 'input',
    correct: ans8,
    tableData: [
      {
        label: isEn ? 'Breakdown' : 'Ανάπτυγμα ταυτότητας',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <Pow base={v8.base10} exp="2" />
            <span className="whitespace-nowrap">{`＋ 2 · ${v8.base10} · ${k8}`}</span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>＋</span>
              <Pow base={k8} exp="2" />
            </span>
          </span>
        )
      },
      {
        label: isEn ? 'Sum of terms' : 'Άθροισμα όρων',
        details: <span className="whitespace-nowrap">{`${sqBase8} ＋ ${midNum8} ＋ ${sqK8} ＝ ${ans8}`}</span>
      }
    ],
    explanation: isEn
      ? `${num8}² ＝ (${v8.base10} ＋ ${k8})² ＝ ${sqBase8} ＋ ${midNum8} ＋ ${sqK8} ＝ ${ans8}.`
      : `${num8}² ＝ (${v8.base10} ＋ ${k8})² ＝ ${sqBase8} ＋ ${midNum8} ＋ ${sqK8} ＝ ${ans8}.`
  });

  // Q9 (10 εκδοχές × 5 μετατοπίσεις k = 50 μοναδικά προβλήματα)
  const s8 = seeds[8] ?? 8;
  const v9 = Q9_VARIANTS[s8 % Q9_VARIANTS.length];
  const k9 = v9.k + (Math.floor(s8 / 10) % 5);
  const b9 = 2 * k9;
  const c9 = k9 * k9;
  const q9Correct = `1|${b9}|${c9}`;
  const q9Distractors = [
    `1|${k9}|${c9}`,
    `1|${b9}|${k9 * 2}`,
    `1|${b9 + 2}|${c9}`,
    `1|${c9}|${b9}`
  ];
  qList.push({
    id: 9,
    title: isEn ? 'Geometric Square Area Problem' : 'Γεωμετρικό Πρόβλημα Εμβαδού Τετραγώνου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'A square has side length' : 'Ένα τετράγωνο έχει πλευρά μήκους'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`x ＋ ${k9}`}</span>
        <span>
          {isEn
            ? '. Express its area E(x) as a simplified trinomial.'
            : '. Εκφράστε το εμβαδόν του E(x) ως ανηγμένο τριώνυμο.'}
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
        label: isEn ? 'Area formula' : 'Τύπος εμβαδού',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>E(x) ＝</span>
            <Pow base={`(x ＋ ${k9})`} exp="2" />
          </span>
        )
      },
      {
        label: isEn ? 'Expanded trinomial' : 'Ανηγμένο τριώνυμο',
        details: <QuadraticExpr a={1} b={b9} c={c9} />
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Area E(x) ＝' : 'Το εμβαδόν E(x) ＝'}</span>
        <span className="font-mono font-bold">
          <QuadraticExpr a={1} b={b9} c={c9} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q10 (10 εκδοχές × 4 μετατοπίσεις x = 40 μοναδικά προβλήματα)
  const s9 = seeds[9] ?? 9;
  const v10 = Q10_VARIANTS[s9 % Q10_VARIANTS.length];
  const x10 = v10.x + (Math.floor(s9 / 10) % 4);
  const lin10 = 2 * v10.a + v10.k;
  const const10 = v10.a * v10.a + v10.c;
  const val10 = x10 * x10 + lin10 * x10 + const10;
  qList.push({
    id: 10,
    title: isEn ? 'Simplifying & Evaluating an Expression' : 'Απλοποίηση & Τιμή Αλγεβρικής Παράστασης',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Simplify' : 'Απλοποιήστε την παράσταση'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span>A(x) ＝</span>
          <Pow base={`(x ＋ ${v10.a})`} exp="2" />
          <span className="whitespace-nowrap">{formatMidSigned(v10.k, ' · x')}</span>
          <span className="whitespace-nowrap">{formatMidSigned(v10.c)}</span>
        </span>
        <span>
          {isEn
            ? ` and calculate A(${x10}).`
            : ` και υπολογίστε την τιμή A(${x10}).`}
        </span>
      </span>
    ),
    type: 'input',
    correct: val10,
    tableData: [
      {
        label: isEn ? '1. Expand square' : '1. Ανάπτυγμα τετραγώνου',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <Pow base="x" exp="2" />
            <span className="whitespace-nowrap">{`＋ ${2 * v10.a} · x`}</span>
            <span className="whitespace-nowrap">{`＋ ${v10.a * v10.a}`}</span>
          </span>
        )
      },
      {
        label: isEn ? '2. Simplified A(x)' : '2. Ανηγμένο A(x)',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <Pow base="x" exp="2" />
            {lin10 !== 0 && <span className="whitespace-nowrap">{formatMidSigned(lin10, ' · x')}</span>}
            {const10 !== 0 && <span className="whitespace-nowrap">{formatMidSigned(const10)}</span>}
          </span>
        )
      },
      {
        label: isEn ? `3. Value A(${x10})` : `3. Τιμή A(${x10})`,
        details: <span className="whitespace-nowrap">{`A(${x10}) ＝ ${val10}`}</span>
      }
    ],
    explanation: isEn
      ? `Expanding and combining like terms gives A(${x10}) ＝ ${val10}.`
      : `Αναπτύσσοντας το τετράγωνο και ανάγοντας τους όμοιους όρους προκύπτει A(${x10}) ＝ ${val10}.`
  });

  return qList;
}

export default function TetragonoAthroismatosExercises() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/13-tetragono-athroismatos-ask`;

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
          { '@type': 'ListItem', position: 3, name: t.breadcrumbChapter, item: `${baseUrl}/g-gymnasiou/13-tetragono-athroismatos` },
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
      backUrl="/g-gymnasiou/13-tetragono-athroismatos"
      backText={t.backNav}
      showAds={true}
      actionButton={
        <Link
          href="/g-gymnasiou/13-tetragono-athroismatos"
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