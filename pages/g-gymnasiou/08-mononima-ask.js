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

function MonomialXY({ coef, ex, ey }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <span>{`${formatSigned(coef)} ·`}</span>
      {ex === 1 ? <span>x</span> : <Pow base="x" exp={ex} />}
      <span>·</span>
      {ey === 1 ? <span>y</span> : <Pow base="y" exp={ey} />}
    </span>
  );
}

const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Μονώνυμα | Γ' Γυμνασίου",
    pageDesc: "Διαδραστικές ασκήσεις και προβλήματα στα μονώνυμα για τη Γ' Γυμνασίου με δεξαμενές εκδοχών, αναλυτικές πράξεις και βαθμολόγηση.",
    backNav: "Θεωρία Κεφ. 07",
    navTheoryBtn: "ΘΕΩΡΙΑ",
    headerBadge: "ΑΣΚΗΣΕΙΣ • ΚΕΦΑΛΑΙΟ 07 • Γ' ΓΥΜΝΑΣΙΟΥ",
    headerTitle: "Μονώνυμα: Εξάσκηση & Προβλήματα",
    headerDesc: "10 δυναμικές ερωτήσεις και προβλήματα από δεξαμενές πολλαπλών εκδοχών. Απαντήστε και πατήστε «Έλεγχος».",
    btnNewSet: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    resultTitle: "Αποτέλεσμα:",
    feedbackHigh: "Εξαιρετική επίδοση! Κατανοείτε σε βάθος τα μονώνυμα, τον βαθμό, τα όμοια μονώνυμα και τις πράξεις.",
    feedbackMid: "Πολύ καλή προσπάθεια! Μελετήστε τα αναλυτικά βήματα πράξεων παρακάτω στα σημεία που δυσκολευτήκατε.",
    feedbackLow: "Χρειάζεται λίγη ακόμη εξάσκηση. Δείτε τη θεωρία των μονωνύμων και ξαναδοκιμάστε!",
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
    yesLabel: "Ναι, είναι μονώνυμο",
    noLabel: "Όχι, δεν είναι μονώνυμο",
    degreeSuffix: "ος βαθμός",
    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Μονώνυμα",
    breadcrumbExercises: "Ασκήσεις Μονωνύμων"
  },
  en: {
    pageTitle: "Exercises: Monomials | Grade 9",
    pageDesc: "Interactive exercises and problems on monomials for Grade 9 with multi-variant pools, step-by-step operations, and grading.",
    backNav: "Theory Ch. 07",
    navTheoryBtn: "THEORY",
    headerBadge: "EXERCISES • CHAPTER 07 • GRADE 9",
    headerTitle: "Monomials: Practice & Problems",
    headerDesc: "10 dynamic questions and problems drawn from multi-variant pools. Answer and click 'Check'.",
    btnNewSet: "NEW EXERCISES",
    resultTitle: "Result:",
    feedbackHigh: "Excellent work! You thoroughly understand monomials, their degree, like monomials, and operations.",
    feedbackMid: "Good effort! Review the detailed step-by-step operations below for any items you missed.",
    feedbackLow: "Needs a bit more practice. Check the theory on monomials and try a new set!",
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
    yesLabel: "Yes, it is a monomial",
    noLabel: "No, it is not a monomial",
    degreeSuffix: "th degree",
    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Monomials",
    breadcrumbExercises: "Monomials Exercises"
  }
};

// 10 εκδοχές για Q1 (Σωστό / Λάθος - Έννοια & ιδιότητες μονωνύμων)
const Q1_VARIANTS = [
  { isTrue: true, mode: 'monomialDef' },
  { isTrue: false, mode: 'varInDenominator' },
  { isTrue: true, mode: 'degreeSumExponents' },
  { isTrue: false, mode: 'varUnderRadical' },
  { isTrue: true, mode: 'likeMonomialsDef' },
  { isTrue: false, mode: 'sumNotMonomial' },
  { isTrue: true, mode: 'constDegreeZero' },
  { isTrue: true, mode: 'oppositeMonomials' },
  { isTrue: false, mode: 'zeroMonomialDegree' },
  { isTrue: true, mode: 'multExponentsAdd' }
];

function renderQ1Statement(v, isEn, mult) {
  const k1 = 2 + (mult % 7);
  const k2 = 3 + ((mult * 2) % 7);
  if (v.mode === 'monomialDef') {
    return isEn
      ? 'A monomial is an algebraic expression formed by multiplying a known number (coefficient) by variables raised to natural exponents.'
      : 'Μονώνυμο ονομάζεται κάθε αλγεβρική παράσταση που σχηματίζεται από τον πολλαπλασιασμό ενός γνωστού αριθμού (συντελεστή) με μεταβλητές υψωμένες σε φυσικούς εκθέτες.';
  }
  if (v.mode === 'varInDenominator') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The expression' : 'Η παράσταση'}</span>
        <Frac num={`${k1} · x`} den="y" small className="font-mono font-bold" />
        <span>{isEn ? 'is a monomial.' : 'είναι μονώνυμο.'}</span>
      </span>
    );
  }
  if (v.mode === 'degreeSumExponents') {
    return isEn
      ? 'The degree of a non-zero monomial equals the sum of the exponents of all its variables.'
      : 'Ο βαθμός ενός μη μηδενικού μονωνύμου ισούται με το άθροισμα των εκθετών όλων των μεταβλητών του.';
  }
  if (v.mode === 'varUnderRadical') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The expression' : 'Η παράσταση'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${k1} ·`}</span>
          <Radical>x</Radical>
        </span>
        <span>{isEn ? 'is a monomial.' : 'είναι μονώνυμο.'}</span>
      </span>
    );
  }
  if (v.mode === 'likeMonomialsDef') {
    return isEn
      ? 'Non-zero monomials that have the exact same literal part (same variables with the same exponents) are called like monomials.'
      : 'Μη μηδενικά μονώνυμα που έχουν το ίδιο κύριο μέρος (ίδιες μεταβλητές με τους ίδιους εκθέτες) ονομάζονται όμοια μονώνυμα.';
  }
  if (v.mode === 'sumNotMonomial') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The expression' : 'Η παράσταση'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${k1} ·`}</span>
          <Pow base="x" exp="2" />
          <span>{`＋ ${k2} · y`}</span>
        </span>
        <span>{isEn ? 'is a monomial.' : 'είναι μονώνυμο.'}</span>
      </span>
    );
  }
  if (v.mode === 'constDegreeZero') {
    return isEn
      ? 'Every non-zero constant number is a monomial of degree 0.'
      : 'Κάθε μη μηδενικός σταθερός αριθμός θεωρείται μονώνυμο 0ού βαθμού.';
  }
  if (v.mode === 'oppositeMonomials') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The monomials' : 'Τα μονώνυμα'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${k1} ·`}</span>
          <Pow base="x" exp="2" />
          <span>· y</span>
        </span>
        <span>{isEn ? 'and' : 'και'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`－${k1} ·`}</span>
          <Pow base="x" exp="2" />
          <span>· y</span>
        </span>
        <span>{isEn ? 'are opposite monomials.' : 'είναι αντίθετα μονώνυμα.'}</span>
      </span>
    );
  }
  if (v.mode === 'zeroMonomialDegree') {
    return isEn
      ? 'The zero monomial (0) has degree 0.'
      : 'Το μηδενικό μονώνυμο (0) έχει βαθμό 0.';
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span>{isEn ? 'When multiplying two monomials, we multiply their coefficients and add the exponents of identical variables:' : 'Στον πολλαπλασιασμό δύο μονωνύμων πολλαπλασιάζουμε τους συντελεστές και προσθέτουμε τους εκθέτες των ίδιων μεταβλητών:'}</span>
      <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
        <Pow base="x" exp="2" />
        <span>·</span>
        <Pow base="x" exp="3" />
        <span>＝</span>
        <Pow base="x" exp="5" />
      </span>
      <span>.</span>
    </span>
  );
}

// 10 εκδοχές για Q2 (Αναγνώριση μονωνύμου - Ναι / Όχι)
const Q2_VARIANTS = [
  { isMonomial: true, kind: 'prodVars' },
  { isMonomial: false, kind: 'divVar' },
  { isMonomial: true, kind: 'fracCoef' },
  { isMonomial: false, kind: 'sqrtVar' },
  { isMonomial: true, kind: 'singleVar' },
  { isMonomial: false, kind: 'plusVars' },
  { isMonomial: true, kind: 'negCoef' },
  { isMonomial: false, kind: 'negExp' },
  { isMonomial: true, kind: 'radicalCoef' },
  { isMonomial: false, kind: 'sumInDen' }
];

function renderQ2Expr(v, mult) {
  const c = 2 + (mult % 8);
  const e1 = 2 + (mult % 3);
  const e2 = 1 + ((mult * 2) % 3);
  if (v.kind === 'prodVars') {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <span>{`－${c} ·`}</span>
        <Pow base="x" exp={e1} />
        <span>·</span>
        <Pow base="y" exp={e2} />
      </span>
    );
  }
  if (v.kind === 'divVar') {
    return <Frac num={c} den={<Pow base="x" exp={e1} />} small />;
  }
  if (v.kind === 'fracCoef') {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <Frac num={c} den={c + 3} small />
        <span>·</span>
        <Pow base="x" exp={e1} />
        <span>· y</span>
      </span>
    );
  }
  if (v.kind === 'sqrtVar') {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <span>{`${c} ·`}</span>
        <Radical>x · y</Radical>
      </span>
    );
  }
  if (v.kind === 'singleVar') {
    return <Pow base="x" exp={e1 + 1} />;
  }
  if (v.kind === 'plusVars') {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <span>{`${c} · x － y`}</span>
      </span>
    );
  }
  if (v.kind === 'negCoef') {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <span>{`－${c + 4} · x ·`}</span>
        <Pow base="y" exp={e2 + 1} />
      </span>
    );
  }
  if (v.kind === 'negExp') {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <span>{`${c} ·`}</span>
        <Pow base="x" exp="-2" />
      </span>
    );
  }
  if (v.kind === 'radicalCoef') {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <Radical>{c + 1}</Radical>
        <span>·</span>
        <Pow base="x" exp={e1} />
      </span>
    );
  }
  return <Frac num="x ＋ 1" den={c} small />;
}

// 10 εκδοχές για Q3 (Input - Συντελεστής μονωνύμου)
const Q3_VARIANTS = [
  { c: -7, ex: 3, ey: 2 },
  { c: 12, ex: 2, ey: 4 },
  { c: -1, ex: 4, ey: 1 },
  { c: 9, ex: 1, ey: 5 },
  { c: -15, ex: 2, ey: 3 },
  { c: 1, ex: 3, ey: 3 },
  { c: -11, ex: 5, ey: 2 },
  { c: 14, ex: 2, ey: 2 },
  { c: -8, ex: 3, ey: 4 },
  { c: 16, ex: 4, ey: 1 }
];

// 10 εκδοχές για Q4 (Input - Συνολικός βαθμός μονωνύμου)
const Q4_VARIANTS = [
  { c: 4, ex: 2, ey: 3, ez: 1 },
  { c: -6, ex: 3, ey: 4, ez: 2 },
  { c: 5, ex: 1, ey: 5, ez: 3 },
  { c: -9, ex: 4, ey: 2, ez: 2 },
  { c: 7, ex: 2, ey: 2, ez: 4 },
  { c: -3, ex: 5, ey: 1, ez: 3 },
  { c: 8, ex: 3, ey: 3, ez: 2 },
  { c: -10, ex: 2, ey: 4, ez: 3 },
  { c: 11, ex: 4, ey: 3, ez: 1 },
  { c: -12, ex: 3, ey: 2, ez: 5 }
];

// 10 εκδοχές για Q5 (MCQ - Εύρεση όμοιου μονωνύμου)
const Q5_VARIANTS = [
  { c: 5, ex: 2, ey: 3 },
  { c: -4, ex: 3, ey: 2 },
  { c: 7, ex: 4, ey: 1 },
  { c: -6, ex: 1, ey: 5 },
  { c: 8, ex: 3, ey: 3 },
  { c: -9, ex: 2, ey: 4 },
  { c: 3, ex: 5, ey: 2 },
  { c: -2, ex: 2, ey: 2 },
  { c: 10, ex: 4, ey: 3 },
  { c: -7, ex: 1, ey: 3 }
];

// 10 εκδοχές για Q6 (Input - Αναγωγή ομοίων μονωνύμων)
const Q6_VARIANTS = [
  { c1: 6, c2: -9, c3: 5, ex: 2, ey: 1 },
  { c1: -4, c2: 11, c3: -3, ex: 3, ey: 2 },
  { c1: 8, c2: -5, c3: -7, ex: 2, ey: 2 },
  { c1: -10, c2: 6, c3: 9, ex: 1, ey: 3 },
  { c1: 7, c2: 4, c3: -13, ex: 4, ey: 1 },
  { c1: -5, c2: -8, c3: 15, ex: 2, ey: 3 },
  { c1: 12, c2: -7, c3: -2, ex: 3, ey: 1 },
  { c1: -9, c2: 14, c3: -6, ex: 1, ey: 4 },
  { c1: 5, c2: -11, c3: 8, ex: 2, ey: 4 },
  { c1: -13, c2: 9, c3: 7, ex: 3, ey: 3 }
];

// 10 εκδοχές για Q7 (MCQ - Πολλαπλασιασμός δύο μονωνύμων)
const Q7_VARIANTS = [
  { c1: -3, ex1: 2, ey1: 1, c2: 4, ex2: 3, ey2: 2 },
  { c1: 5, ex1: 3, ey1: 2, c2: -2, ex2: 1, ey2: 4 },
  { c1: -4, ex1: 2, ey1: 3, c2: -5, ex2: 2, ey2: 1 },
  { c1: 6, ex1: 1, ey1: 4, c2: -3, ex2: 3, ey2: 2 },
  { c1: -7, ex1: 3, ey1: 1, c2: 2, ex2: 4, ey2: 3 },
  { c1: 2, ex1: 4, ey1: 2, c2: -8, ex2: 2, ey2: 2 },
  { c1: -5, ex1: 2, ey1: 4, c2: -3, ex2: 3, ey2: 1 },
  { c1: 9, ex1: 3, ey1: 3, c2: -2, ex2: 1, ey2: 2 },
  { c1: -6, ex1: 4, ey1: 1, c2: 3, ex2: 2, ey2: 3 },
  { c1: 4, ex1: 2, ey1: 2, c2: 7, ex2: 3, ey2: 4 }
];

// 10 εκδοχές για Q8 (Input - Αριθμητική τιμή μονωνύμου σε x, y)
const Q8_VARIANTS = [
  { c: 3, ex: 2, ey: 1, x: -2, y: 4 },
  { c: -2, ex: 3, ey: 1, x: -2, y: 3 },
  { c: 4, ex: 2, ey: 2, x: 2, y: -3 },
  { c: -5, ex: 2, ey: 1, x: -3, y: 2 },
  { c: 2, ex: 3, ey: 2, x: -2, y: -2 },
  { c: -3, ex: 2, ey: 2, x: 3, y: -1 },
  { c: 6, ex: 1, ey: 3, x: -2, y: -2 },
  { c: -4, ex: 3, ey: 1, x: -2, y: -3 },
  { c: 5, ex: 2, ey: 1, x: -2, y: -4 },
  { c: -2, ex: 2, ey: 3, x: 3, y: -2 }
];

// 10 εκδοχές για Q9 (Problem - Εμβαδόν ορθογωνίου με πλευρές μονώνυμα)
const Q9_VARIANTS = [
  { c1: 4, ex1: 2, c2: 3, ex2: 1 },
  { c1: 5, ex1: 3, c2: 2, ex2: 2 },
  { c1: 6, ex1: 2, c2: 5, ex2: 2 },
  { c1: 3, ex1: 4, c2: 7, ex2: 1 },
  { c1: 8, ex1: 2, c2: 3, ex2: 3 },
  { c1: 7, ex1: 3, c2: 4, ex2: 1 },
  { c1: 9, ex1: 2, c2: 2, ex2: 4 },
  { c1: 5, ex1: 4, c2: 6, ex2: 2 },
  { c1: 4, ex1: 3, c2: 9, ex2: 2 },
  { c1: 10, ex1: 2, c2: 3, ex2: 3 }
];

// 10 εκδοχές για Q10 (Problem - Όγκος ορθογωνίου παραλληλεπιπέδου με ακμές μονώνυμα & τιμή σε x)
const Q10_VARIANTS = [
  { c1: 2, c2: 3, c3: 1, x: 2 },
  { c1: 3, c2: 2, c3: 2, x: 2 },
  { c1: 4, c2: 1, c3: 2, x: 2 },
  { c1: 2, c2: 2, c3: 3, x: 2 },
  { c1: 5, c2: 2, c3: 1, x: 2 },
  { c1: 2, c2: 1, c3: 2, x: 3 },
  { c1: 3, c2: 1, c3: 2, x: 3 },
  { c1: 1, c2: 2, c3: 3, x: 3 },
  { c1: 4, c2: 2, c3: 1, x: 2 },
  { c1: 3, c2: 3, c3: 1, x: 2 }
];

function buildQuestionsFromSeeds(seeds, isEn, t) {
  const qList = [];

  // Q1
  const s0 = seeds[0] ?? 0;
  const v1 = Q1_VARIANTS[s0 % Q1_VARIANTS.length];
  const mult1 = Math.floor(s0 / 10);
  qList.push({
    id: 1,
    title: isEn ? 'Monomial Concepts & Rules' : 'Έννοια & Ιδιότητες Μονωνύμων',
    prompt: renderQ1Statement(v1, isEn, mult1),
    type: 'tf',
    correct: v1.isTrue ? t.trueLabel : t.falseLabel,
    options: [t.trueLabel, t.falseLabel],
    explanation: isEn
      ? 'In a monomial, variables can only have natural exponents (no variables in denominators or under radicals), and its degree is the sum of variable exponents.'
      : 'Στα μονώνυμα οι μεταβλητές έχουν μόνο φυσικούς εκθέτες (όχι στον παρονομαστή ή υπό ρίζα) και ο βαθμός ισούται με το άθροισμα των εκθετών των μεταβλητών.'
  });

  // Q2
  const s1 = seeds[1] ?? 1;
  const v2 = Q2_VARIANTS[s1 % Q2_VARIANTS.length];
  const mult2 = Math.floor(s1 / 10);
  qList.push({
    id: 2,
    title: isEn ? 'Identifying a Monomial' : 'Αναγνώριση Μονωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Is the algebraic expression' : 'Είναι μονώνυμο η αλγεβρική παράσταση'}</span>
        <span className="font-mono font-bold">{renderQ2Expr(v2, mult2)}</span>
        <span>{isEn ? '?' : ';'}</span>
      </span>
    ),
    type: 'tf',
    correct: v2.isMonomial ? t.yesLabel : t.noLabel,
    options: [t.yesLabel, t.noLabel],
    explanation: v2.isMonomial
      ? isEn
        ? 'It consists solely of a real coefficient multiplied by variables with natural exponents, so it is a monomial.'
        : 'Αποτελείται αποκλειστικά από γινόμενο πραγματικού συντελεστή επί δυνάμεις μεταβλητών με φυσικούς εκθέτες, άρα είναι μονώνυμο.'
      : isEn
      ? 'It involves addition/subtraction of terms, a variable in a denominator, a negative exponent, or a variable under a radical, so it is NOT a monomial.'
      : 'Περιέχει πρόσθεση/αφαίρεση όρων, μεταβλητή στον παρονομαστή, αρνητικό εκθέτη ή μεταβλητή υπό ρίζα, άρα ΔΕΝ είναι μονώνυμο.'
  });

  // Q3
  const s2 = seeds[2] ?? 2;
  const v3 = Q3_VARIANTS[s2 % Q3_VARIANTS.length];
  const shift3 = ((Math.floor(s2 / 10) % 5) - 2);
  const c3 = v3.c === 1 || v3.c === -1 ? v3.c : v3.c + shift3;
  qList.push({
    id: 3,
    title: isEn ? 'Coefficient of a Monomial' : 'Συντελεστής Μονωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'What is the coefficient of the monomial' : 'Ποιος είναι ο συντελεστής του μονωνύμου'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          {c3 === -1 ? <span>－</span> : c3 === 1 ? null : <span>{`${formatSigned(c3)} ·`}</span>}
          <Pow base="x" exp={v3.ex} />
          <span>·</span>
          <Pow base="y" exp={v3.ey} />
        </span>
        <span>{isEn ? '?' : ';'}</span>
      </span>
    ),
    type: 'input',
    correct: c3,
    tableData: [
      {
        label: isEn ? 'Coefficient' : 'Συντελεστής',
        details: <span className="whitespace-nowrap">{formatSigned(c3)}</span>
      },
      {
        label: isEn ? 'Literal part' : 'Κύριο μέρος',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Pow base="x" exp={v3.ex} />
            <span>·</span>
            <Pow base="y" exp={v3.ey} />
          </span>
        )
      }
    ],
    explanation: isEn
      ? `The numerical factor multiplying the variables is ${formatSigned(c3)}.`
      : `Ο γνωστός αριθμός που πολλαπλασιάζει το κύριο μέρος είναι ${formatSigned(c3)}.`
  });

  // Q4
  const s3 = seeds[3] ?? 3;
  const v4 = Q4_VARIANTS[s3 % Q4_VARIANTS.length];
  const extraExp4 = Math.floor(s3 / 10) % 3;
  const ez4 = v4.ez + extraExp4;
  const deg4 = v4.ex + v4.ey + ez4;
  qList.push({
    id: 4,
    title: isEn ? 'Total Degree of a Monomial' : 'Συνολικός Βαθμός Μονωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Find the total degree of the monomial' : 'Βρείτε τον συνολικό βαθμό του μονωνύμου'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${formatSigned(v4.c)} ·`}</span>
          <Pow base="x" exp={v4.ex} />
          <span>·</span>
          <Pow base="y" exp={v4.ey} />
          <span>·</span>
          <Pow base="z" exp={ez4} />
        </span>
        <span>.</span>
      </span>
    ),
    type: 'input',
    correct: deg4,
    tableData: [
      {
        label: isEn ? 'Sum of exponents' : 'Άθροισμα εκθετών',
        details: <span className="whitespace-nowrap">{`${v4.ex} ＋ ${v4.ey} ＋ ${ez4} ＝ ${deg4}`}</span>
      }
    ],
    explanation: isEn
      ? `Adding the exponents of x, y, and z gives ${v4.ex} ＋ ${v4.ey} ＋ ${ez4} ＝ ${deg4}.`
      : `Προσθέτοντας τους εκθέτες των x, y και z προκύπτει ${v4.ex} ＋ ${v4.ey} ＋ ${ez4} ＝ ${deg4}.`
  });

  // Q5
  const s4 = seeds[4] ?? 4;
  const v5 = Q5_VARIANTS[s4 % Q5_VARIANTS.length];
  const altCoef5 = -v5.c + 2;
  const q5Correct = `${altCoef5}|${v5.ex}|${v5.ey}`;
  const q5Distractors = [
    `${v5.c}|${v5.ey}|${v5.ex === v5.ey ? v5.ex + 1 : v5.ex}`,
    `${v5.c}|${v5.ex + 1}|${v5.ey}`,
    `${-v5.c}|${v5.ex}|${Math.max(1, v5.ey - 1) === v5.ey ? v5.ey + 1 : Math.max(1, v5.ey - 1)}`,
    `${v5.c + 3}|${v5.ex + 2}|${v5.ey}`
  ];
  qList.push({
    id: 5,
    title: isEn ? 'Identifying Like Monomials' : 'Εντοπισμός Όμοιου Μονωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Which monomial is like' : 'Ποιο από τα παρακάτω μονώνυμα είναι όμοιο με το'}</span>
        <span className="font-mono font-bold">
          <MonomialXY coef={v5.c} ex={v5.ex} ey={v5.ey} />
        </span>
        <span>{isEn ? '?' : ';'}</span>
      </span>
    ),
    type: 'mcq',
    correct: q5Correct,
    options: buildFourUniqueOptions(q5Correct, q5Distractors, s4),
    renderOption: (opt) => {
      const [cc, xx, yy] = opt.split('|').map(Number);
      return <MonomialXY coef={cc} ex={xx} ey={yy} />;
    },
    tableData: [
      {
        label: isEn ? 'Required literal part' : 'Απαιτούμενο κύριο μέρος',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Pow base="x" exp={v5.ex} />
            <span>·</span>
            <Pow base="y" exp={v5.ey} />
          </span>
        )
      }
    ],
    explanation: isEn
      ? `Like monomials must share the exact same exponents for x (${v5.ex}) and y (${v5.ey}), regardless of coefficient.`
      : `Τα όμοια μονώνυμα έχουν ακριβώς τους ίδιους εκθέτες στο x (${v5.ex}) και στο y (${v5.ey}), ανεξάρτητα από τον συντελεστή.`
  });

  // Q6
  const s5 = seeds[5] ?? 5;
  const v6 = Q6_VARIANTS[s5 % Q6_VARIANTS.length];
  const c1_6 = v6.c1 + ((Math.floor(s5 / 10) % 5) - 2);
  const ansC6 = c1_6 + v6.c2 + v6.c3;
  qList.push({
    id: 6,
    title: isEn ? 'Combining Like Monomials' : 'Αναγωγή Όμοιων Μονωνύμων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Simplify' : 'Απλοποιήστε την παράσταση'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <MonomialXY coef={c1_6} ex={v6.ex} ey={v6.ey} />
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${formatMidSigned(v6.c2)} ·`}</span>
            {v6.ex === 1 ? <span>x</span> : <Pow base="x" exp={v6.ex} />}
            <span>·</span>
            {v6.ey === 1 ? <span>y</span> : <Pow base="y" exp={v6.ey} />}
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`${formatMidSigned(v6.c3)} ·`}</span>
            {v6.ex === 1 ? <span>x</span> : <Pow base="x" exp={v6.ex} />}
            <span>·</span>
            {v6.ey === 1 ? <span>y</span> : <Pow base="y" exp={v6.ey} />}
          </span>
        </span>
        <span>
          {isEn
            ? ' and find the resulting coefficient.'
            : ' και βρείτε τον συντελεστή του αποτελέσματος.'}
        </span>
      </span>
    ),
    type: 'input',
    correct: ansC6,
    tableData: [
      {
        label: isEn ? 'Add coefficients' : 'Άθροισμα συντελεστών',
        details: <span className="whitespace-nowrap">{`${formatSigned(c1_6)} ${formatMidSigned(v6.c2)} ${formatMidSigned(v6.c3)} ＝ ${formatSigned(ansC6)}`}</span>
      }
    ],
    explanation: isEn
      ? `Combining the coefficients gives ${formatSigned(c1_6)} ${formatMidSigned(v6.c2)} ${formatMidSigned(v6.c3)} ＝ ${formatSigned(ansC6)}.`
      : `Προσθέτοντας τους συντελεστές προκύπτει ${formatSigned(c1_6)} ${formatMidSigned(v6.c2)} ${formatMidSigned(v6.c3)} ＝ ${formatSigned(ansC6)}.`
  });

  // Q7
  const s6 = seeds[6] ?? 6;
  const v7 = Q7_VARIANTS[s6 % Q7_VARIANTS.length];
  const sc7 = 1 + (Math.floor(s6 / 10) % 2);
  const c1_7 = v7.c1 * sc7;
  const prodC7 = c1_7 * v7.c2;
  const prodEx7 = v7.ex1 + v7.ex2;
  const prodEy7 = v7.ey1 + v7.ey2;
  const q7Correct = `${prodC7}|${prodEx7}|${prodEy7}`;
  const q7Distractors = [
    `${prodC7}|${v7.ex1 * v7.ex2 === prodEx7 ? prodEx7 + 1 : v7.ex1 * v7.ex2}|${prodEy7}`,
    `${-prodC7}|${prodEx7}|${prodEy7}`,
    `${c1_7 + v7.c2 === 0 ? prodC7 + 2 : c1_7 + v7.c2}|${prodEx7}|${prodEy7}`,
    `${prodC7}|${prodEx7}|${prodEy7 + 1}`
  ];
  qList.push({
    id: 7,
    title: isEn ? 'Multiplying Two Monomials' : 'Πολλαπλασιασμός Δύο Μονωνύμων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Calculate the product:' : 'Υπολογίστε το γινόμενο:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="inline-flex items-center whitespace-nowrap">
            <span>(</span>
            <MonomialXY coef={c1_7} ex={v7.ex1} ey={v7.ey1} />
            <span>)</span>
          </span>
          <span>·</span>
          <span className="inline-flex items-center whitespace-nowrap">
            <span>(</span>
            <MonomialXY coef={v7.c2} ex={v7.ex2} ey={v7.ey2} />
            <span>)</span>
          </span>
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q7Correct,
    options: buildFourUniqueOptions(q7Correct, q7Distractors, s6),
    renderOption: (opt) => {
      const [cc, xx, yy] = opt.split('|').map(Number);
      return <MonomialXY coef={cc} ex={xx} ey={yy} />;
    },
    tableData: [
      {
        label: isEn ? 'Coefficients' : 'Γινόμενο συντελεστών',
        details: <span className="whitespace-nowrap">{`(${formatSigned(c1_7)}) · (${formatSigned(v7.c2)}) ＝ ${formatSigned(prodC7)}`}</span>
      },
      {
        label: isEn ? 'Exponents' : 'Άθροισμα εκθετών',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="whitespace-nowrap">{`x: ${v7.ex1} ＋ ${v7.ex2} ＝ ${prodEx7},`}</span>
            <span className="whitespace-nowrap">{`y: ${v7.ey1} ＋ ${v7.ey2} ＝ ${prodEy7}`}</span>
          </span>
        )
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Result:' : 'Αποτέλεσμα:'}</span>
        <span className="font-mono font-bold">
          <MonomialXY coef={prodC7} ex={prodEx7} ey={prodEy7} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q8
  const s7 = seeds[7] ?? 7;
  const v8 = Q8_VARIANTS[s7 % Q8_VARIANTS.length];
  const sc8 = 1 + (Math.floor(s7 / 10) % 2);
  const c8 = v8.c * sc8;
  const px8 = Math.pow(v8.x, v8.ex);
  const py8 = Math.pow(v8.y, v8.ey);
  const ans8 = c8 * px8 * py8;
  qList.push({
    id: 8,
    title: isEn ? 'Numerical Value of a Monomial' : 'Αριθμητική Τιμή Μονωνύμου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Calculate the numerical value of' : 'Υπολογίστε την αριθμητική τιμή του μονωνύμου'}</span>
        <span className="font-mono font-bold">
          <MonomialXY coef={c8} ex={v8.ex} ey={v8.ey} />
        </span>
        <span className="whitespace-nowrap font-mono font-bold">
          {isEn
            ? `for x ＝ ${formatSigned(v8.x)} and y ＝ ${formatSigned(v8.y)}.`
            : `όταν x ＝ ${formatSigned(v8.x)} και y ＝ ${formatSigned(v8.y)}.`}
        </span>
      </span>
    ),
    type: 'input',
    correct: ans8,
    tableData: [
      {
        label: isEn ? 'Substitution' : 'Αντικατάσταση',
        details: (
          <span className="whitespace-nowrap">
            {`${formatSigned(c8)} · (${formatSigned(px8)}) · (${formatSigned(py8)}) ＝ ${formatSigned(ans8)}`}
          </span>
        )
      }
    ],
    explanation: isEn
      ? `Evaluating powers first gives ${formatSigned(c8)} · (${formatSigned(px8)}) · (${formatSigned(py8)}) ＝ ${formatSigned(ans8)}.`
      : `Υπολογίζοντας πρώτα τις δυνάμεις προκύπτει ${formatSigned(c8)} · (${formatSigned(px8)}) · (${formatSigned(py8)}) ＝ ${formatSigned(ans8)}.`
  });

  // Q9
  const s8 = seeds[8] ?? 8;
  const v9 = Q9_VARIANTS[s8 % Q9_VARIANTS.length];
  const c1_9 = v9.c1 + (Math.floor(s8 / 10) % 3);
  const areaCoef9 = c1_9 * v9.c2;
  const areaExp9 = v9.ex1 + v9.ex2;
  const q9Correct = `${areaCoef9}|${areaExp9}`;
  const q9Distractors = [
    `${c1_9 + v9.c2}|${areaExp9}`,
    `${areaCoef9}|${v9.ex1 * v9.ex2 === areaExp9 ? areaExp9 + 1 : v9.ex1 * v9.ex2}`,
    `${areaCoef9}|${areaExp9 + 1}`,
    `${areaCoef9 + 2}|${areaExp9}`
  ];
  qList.push({
    id: 9,
    title: isEn ? 'Rectangle Area with Monomial Sides' : 'Πρόβλημα Εμβαδού Ορθογωνίου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'A rectangle has length' : 'Ένα ορθογώνιο έχει μήκος'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${c1_9} ·`}</span>
          <Pow base="x" exp={v9.ex1} />
        </span>
        <span>{isEn ? 'and width' : 'και πλάτος'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${v9.c2} ·`}</span>
          {v9.ex2 === 1 ? <span>x</span> : <Pow base="x" exp={v9.ex2} />}
        </span>
        <span>
          {isEn
            ? '. Express its area E(x) as a monomial.'
            : '. Εκφράστε το εμβαδόν του E(x) ως μονώνυμο.'}
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q9Correct,
    options: buildFourUniqueOptions(q9Correct, q9Distractors, s8),
    renderOption: (opt) => {
      const [cc, ee] = opt.split('|').map(Number);
      return (
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <span>{`${cc} ·`}</span>
          <Pow base="x" exp={ee} />
        </span>
      );
    },
    tableData: [
      {
        label: isEn ? 'Area E ＝ L · W' : 'Εμβαδόν E ＝ L · W',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`(${c1_9} · ${v9.c2}) ·`}</span>
            <Pow base="x" exp={`${v9.ex1} ＋ ${v9.ex2}`} />
            <span>{`＝ ${areaCoef9} ·`}</span>
            <Pow base="x" exp={areaExp9} />
          </span>
        )
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Area E(x) ＝' : 'Το εμβαδόν E(x) ＝'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${areaCoef9} ·`}</span>
          <Pow base="x" exp={areaExp9} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q10
  const s9 = seeds[9] ?? 9;
  const v10 = Q10_VARIANTS[s9 % Q10_VARIANTS.length];
  const c1_10 = v10.c1 + (Math.floor(s9 / 10) % 2);
  const volCoef10 = c1_10 * v10.c2 * v10.c3;
  const xCube10 = v10.x * v10.x * v10.x;
  const ans10 = volCoef10 * xCube10;
  qList.push({
    id: 10,
    title: isEn ? 'Rectangular Box Volume Problem' : 'Πρόβλημα Όγκου Ορθογωνίου Παραλληλεπιπέδου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'A rectangular box has edges' : 'Ένα ορθογώνιο παραλληλεπίπεδο έχει ακμές'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${c1_10} · x`}</span>
        <span>,</span>
        <span className="whitespace-nowrap font-mono font-bold">{v10.c2 === 1 ? 'x' : `${v10.c2} · x`}</span>
        <span>{isEn ? 'and' : 'και'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{v10.c3 === 1 ? 'x' : `${v10.c3} · x`}</span>
        <span>
          {isEn
            ? `. Find its volume in cubic meters when x ＝ ${v10.x}.`
            : `. Βρείτε τον όγκο του σε κυβικά μέτρα όταν x ＝ ${v10.x}.`}
        </span>
      </span>
    ),
    type: 'input',
    unit: isEn ? 'cu. m.' : 'κ.μ.',
    correct: ans10,
    tableData: [
      {
        label: isEn ? 'Volume monomial' : 'Μονώνυμο όγκου',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{`V(x) ＝ ${volCoef10} ·`}</span>
            <Pow base="x" exp="3" />
          </span>
        )
      },
      {
        label: isEn ? `Evaluate at x ＝ ${v10.x}` : `Τιμή για x ＝ ${v10.x}`,
        details: <span className="whitespace-nowrap">{`V(${v10.x}) ＝ ${volCoef10} · ${xCube10} ＝ ${ans10}`}</span>
      }
    ],
    explanation: isEn
      ? `Volume is V(x) ＝ ${volCoef10} · x^3, so V(${v10.x}) ＝ ${volCoef10} · ${xCube10} ＝ ${ans10} cu. m.`
      : `Ο όγκος είναι V(x) ＝ ${volCoef10} · x³, άρα V(${v10.x}) ＝ ${volCoef10} · ${xCube10} ＝ ${ans10} κ.μ.`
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