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
    if (isStringOrNumber(val)) return String(val).trim().replace(/^-/, '');
    return val;
  };

  return (
    <span className={`inline-flex items-center align-middle mx-0.5 sm:mx-1 font-mono shrink-0 max-w-full ${className}`}>
      {isNegative && <span className="mr-0.5 text-sm sm:text-base font-bold select-none">－</span>}
      <span className={`inline-flex flex-col items-stretch justify-center text-center leading-none ${small ? 'text-[0.8em]' : 'text-[0.86em]'}`}>
        <span className="px-1 pb-[2px] whitespace-nowrap">{renderContent(num)}</span>
        <span className="w-full border-t border-current block" />
        <span className="px-1 pt-[2px] whitespace-nowrap">{renderContent(den)}</span>
      </span>
    </span>
  );
};

const ComplexFrac = ({ num, den, className = '' }) => (
  <span className={`inline-flex flex-col items-stretch justify-center align-middle mx-1 font-mono text-center leading-none shrink-0 max-w-full ${className}`}>
    <span className="px-1.5 pb-1 whitespace-nowrap">{num}</span>
    <span className="w-full border-t-[2.4px] border-current block" />
    <span className="px-1.5 pt-1 whitespace-nowrap">{den}</span>
  </span>
);

function Pow({ base, exp, className = '' }) {
  return (
    <span className={`inline-flex items-baseline whitespace-nowrap ${className}`}>
      <span>{base}</span>
      <sup className="text-[0.72em] leading-none ml-0.5">{exp}</sup>
    </span>
  );
}

const Radical = ({ children, className = '' }) => (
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
  if (Array.isArray(node)) return node.map(extractPlainText).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  if (React.isValidElement(node)) {
    const type = node.type;
    const props = node.props || {};
    if (type === Frac || type === ComplexFrac) return `(${extractPlainText(props.num)} / ${extractPlainText(props.den)})`;
    if (type === Pow) return `${extractPlainText(props.base)}^${extractPlainText(props.exp)}`;
    if (type === Radical) return `sqrt(${extractPlainText(props.children)})`;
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
        <span>{formatSigned(a)}·</span>
        <Pow base="x" exp="2" />
      </span>
    );
  return (
    <span className="inline-flex flex-wrap items-center gap-1 break-words [overflow-wrap:anywhere]">
      {firstTerm}
      <span className="whitespace-nowrap">{formatMidSigned(b, '·x')}</span>
      <span className="whitespace-nowrap">{formatMidSigned(c)}</span>
    </span>
  );
}

const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Ανάπτυγμα Τετραγώνου | Γ' Γυμνασίου",
    pageDesc: "Διαδραστικές ασκήσεις και προβλήματα στο ανάπτυγμα τετραγώνου (α ± β)² για τη Γ' Γυμνασίου με δεξαμενές εκδοχών και αναλυτικές λύσεις.",
    backNav: "Θεωρία Κεφ. 18",
    navTheoryBtn: "ΘΕΩΡΙΑ",
    headerBadge: "ΑΣΚΗΣΕΙΣ • ΚΕΦΑΛΑΙΟ 18 • Γ' ΓΥΜΝΑΣΙΟΥ",
    headerTitle: "Ανάπτυγμα Τετραγώνου: Εξάσκηση & Προβλήματα",
    headerDesc: "10 δυναμικές ερωτήσεις και προβλήματα από δεξαμενές πολλαπλών εκδοχών. Απαντήστε και πατήστε «Έλεγχος».",
    btnNewSet: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    resultTitle: "Αποτέλεσμα:",
    feedbackHigh: "Εξαιρετική επίδοση! Κατανοείτε σε βάθος το ανάπτυγμα τετραγώνου αθροίσματος και διαφοράς.",
    feedbackMid: "Πολύ καλή προσπάθεια! Μελετήστε τα αναλυτικά βήματα πράξεων παρακάτω στα σημεία που δυσκολευτήκατε.",
    feedbackLow: "Χρειάζεται λίγη ακόμη εξάσκηση. Δείτε τη θεωρία του αναπτύγματος τετραγώνου και ξαναδοκιμάστε!",
    btnRetry: "ΔΟΚΙΜΑΣΤΕ ΝΕΟ ΣΕΤ",
    badgeCorrect: "✓ Σωστό",
    badgeIncorrect: "✗ Λάθος",
    placeholderInput: "Απάντηση...",
    tableColStep: "Βήμα Λύσης",
    tableColDetails: "Αναλυτικές Πράξεις",
    correctAnswerLabel: "Σωστή Απάντηση:",
    footerAnswered: "ΑΠΑΝΤΗΘΗΚΑΝ",
    footerScore: "ΣΚΟΡ",
    btnCheck: "ΕΛΕΓΧΟΣ",
    trueLabel: "Σωστό",
    falseLabel: "Λάθος",
    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Ανάπτυγμα Τετραγώνου",
    breadcrumbExercises: "Ασκήσεις Αναπτύγματος Τετραγώνου"
  },
  en: {
    pageTitle: "Exercises: Square Expansion | Grade 9",
    pageDesc: "Interactive exercises and problems on expanding binomial squares (a ± b)² for Grade 9 with multi-variant pools and step-by-step solutions.",
    backNav: "Theory Ch. 18",
    navTheoryBtn: "THEORY",
    headerBadge: "EXERCISES • CHAPTER 18 • GRADE 9",
    headerTitle: "Square Expansion: Practice & Problems",
    headerDesc: "10 dynamic questions and problems drawn from multi-variant pools. Answer and click 'Check'.",
    btnNewSet: "NEW EXERCISES",
    resultTitle: "Result:",
    feedbackHigh: "Excellent work! You thoroughly understand expanding binomial squares of sums and differences.",
    feedbackMid: "Good effort! Review the detailed step-by-step operations below for any items you missed.",
    feedbackLow: "Needs a bit more practice. Check the theory on square expansion and try a new set!",
    btnRetry: "TRY NEW SET",
    badgeCorrect: "✓ Correct",
    badgeIncorrect: "✗ Incorrect",
    placeholderInput: "Answer...",
    tableColStep: "Solution Step",
    tableColDetails: "Detailed Operations",
    correctAnswerLabel: "Correct Answer:",
    footerAnswered: "ANSWERED",
    footerScore: "SCORE",
    btnCheck: "CHECK",
    trueLabel: "True",
    falseLabel: "False",
    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Square Expansion",
    breadcrumbExercises: "Square Expansion Exercises"
  }
};

// 10 εκδοχές ανά ερώτηση
const Q1_VARIANTS = [
  { isTrue: true, mode: 'sumFormula' },
  { isTrue: false, mode: 'missingMidSum' },
  { isTrue: true, mode: 'diffFormula' },
  { isTrue: false, mode: 'negLastTerm' },
  { isTrue: true, mode: 'alwaysPosLast' },
  { isTrue: false, mode: 'forgetCoefSq' },
  { isTrue: true, mode: 'symmetryDiff' },
  { isTrue: false, mode: 'confuseDiffSquares' },
  { isTrue: true, mode: 'trinomial' },
  { isTrue: true, mode: 'fastNum' }
];

function renderQ1Statement(v, isEn, mult) {
  const k = 2 + (mult % 8);
  if (v.mode === 'sumFormula') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'For all real numbers a and b:' : 'Για κάθε α και β ισχύει:'}</span>
        <span className="font-mono font-bold"><Pow base="(α ＋ β)" exp="2" /> ＝ <Pow base="α" exp="2" /> ＋ 2·α·β ＋ <Pow base="β" exp="2" />.</span>
      </span>
    );
  }
  if (v.mode === 'missingMidSum') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expanding' : 'Αναπτύσσοντας το'}</span>
        <span className="font-mono font-bold"><Pow base={`(x ＋ ${k})`} exp="2" /></span>
        <span>{isEn ? `gives x² ＋ ${k * k}.` : `προκύπτει x² ＋ ${k * k}.`}</span>
      </span>
    );
  }
  if (v.mode === 'diffFormula') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'For all real numbers a and b:' : 'Για κάθε α και β ισχύει:'}</span>
        <span className="font-mono font-bold"><Pow base="(α － β)" exp="2" /> ＝ <Pow base="α" exp="2" /> － 2·α·β ＋ <Pow base="β" exp="2" />.</span>
      </span>
    );
  }
  if (v.mode === 'negLastTerm') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The constant term of' : 'Ο σταθερός όρος του'}</span>
        <span className="font-mono font-bold"><Pow base={`(x － ${k})`} exp="2" /></span>
        <span>{isEn ? `is －${k * k}.` : `είναι －${k * k}.`}</span>
      </span>
    );
  }
  if (v.mode === 'alwaysPosLast') {
    return isEn
      ? 'In both (α ＋ β)² and (α － β)², the last term β² is positive.'
      : 'Τόσο στο (α ＋ β)² όσο και στο (α － β)², ο τελευταίος όρος β² είναι θετικός.';
  }
  if (v.mode === 'forgetCoefSq') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expanding' : 'Το ανάπτυγμα του'}</span>
        <span className="font-mono font-bold"><Pow base={`(${k}·x ＋ 1)`} exp="2" /></span>
        <span>{isEn ? `gives ${k}·x² ＋ ${2 * k}·x ＋ 1.` : `είναι ${k}·x² ＋ ${2 * k}·x ＋ 1.`}</span>
      </span>
    );
  }
  if (v.mode === 'symmetryDiff') {
    return isEn
      ? 'For all real numbers a and b, (a － b)² ＝ (b － a)².'
      : 'Για κάθε πραγματικό αριθμό α και β ισχύει (α － β)² ＝ (β － α)².';
  }
  if (v.mode === 'confuseDiffSquares') {
    return isEn
      ? 'The expansion of (a － b)² is equal to a² － b².'
      : 'Το ανάπτυγμα του (α － β)² ισούται με α² － β².';
  }
  if (v.mode === 'trinomial') {
    return isEn
      ? 'The square of a binomial with two non-zero terms expands into a trinomial.'
      : 'Το τετράγωνο ενός διωνύμου με δύο μη μηδενικούς όρους αναπτύσσεται σε τριώνυμο.';
  }
  return isEn
    ? 'We can compute 102² mentally using (100 ＋ 2)² ＝ 10,000 ＋ 400 ＋ 4 ＝ 10,404.'
    : 'Μπορούμε να υπολογίσουμε το 102² εύκολα γράφοντας (100 ＋ 2)² ＝ 10.000 ＋ 400 ＋ 4 ＝ 10.404.';
}

function getQ1Explanation(v, isEn, mult) {
  const k = 2 + (mult % 8);
  if (v.mode === 'sumFormula') {
    return isEn
      ? 'True: The square of a sum always has 3 terms: α², ＋2αβ, and ＋β².'
      : 'Σωστό: Το τετράγωνο αθροίσματος έχει πάντα 3 όρους: α², ＋2αβ και ＋β².';
  }
  if (v.mode === 'missingMidSum') {
    return isEn
      ? `False: You missed the double product 2·x·${k} ＝ ${2 * k}x. The correct expansion is x² ＋ ${2 * k}x ＋ ${k * k}.`
      : `Λάθος: Ξέχασες το διπλάσιο γινόμενο 2·x·${k} ＝ ${2 * k}x. Το σωστό ανάπτυγμα είναι x² ＋ ${2 * k}x ＋ ${k * k}.`;
  }
  if (v.mode === 'diffFormula') {
    return isEn
      ? 'True: The square of a difference changes only the middle sign to －2αβ, while β² remains positive.'
      : 'Σωστό: Το τετράγωνο διαφοράς αλλάζει μόνο το μεσαίο πρόσημο σε －2αβ, ενώ το β² παραμένει θετικό.';
  }
  if (v.mode === 'negLastTerm') {
    return isEn
      ? `False: (－${k})² ＝ ＋${k * k}, so the constant term is ALWAYS positive (＋${k * k}).`
      : `Λάθος: Το (－${k})² ισούται με ＋${k * k}, άρα ο σταθερός όρος είναι ΠΑΝΤΑ θετικός (＋${k * k}).`;
  }
  if (v.mode === 'alwaysPosLast') {
    return isEn
      ? 'True: Squaring either ＋β or －β yields a positive number β².'
      : 'Σωστό: Είτε υψώσουμε στο τετράγωνο το ＋β είτε το －β, το αποτέλεσμα β² είναι θετικό.';
  }
  if (v.mode === 'forgetCoefSq') {
    return isEn
      ? `False: You must square the coefficient ${k} too: (${k}x)² ＝ ${k * k}x², so the expansion is ${k * k}x² ＋ ${2 * k}x ＋ 1.`
      : `Λάθος: Υψώνουμε στο τετράγωνο και τον συντελεστή ${k}: (${k}x)² ＝ ${k * k}x², άρα το σωστό ανάπτυγμα είναι ${k * k}x² ＋ ${2 * k}x ＋ 1.`;
  }
  if (v.mode === 'symmetryDiff') {
    return isEn
      ? 'True: Both (a － b)² and (b － a)² expand to a² － 2ab ＋ b².'
      : 'Σωστό: Και τα δύο αναπτύσσονται σε α² － 2αβ ＋ β², επομένως είναι ίσα.';
  }
  if (v.mode === 'confuseDiffSquares') {
    return isEn
      ? 'False: (a － b)² ＝ a² － 2ab ＋ b² (3 terms), whereas a² － b² ＝ (a － b)(a ＋ b).'
      : 'Λάθος: Το (α － β)² ＝ α² － 2αβ ＋ β² (3 όροι), ενώ το α² － β² ＝ (α － β)(α ＋ β).';
  }
  if (v.mode === 'trinomial') {
    return isEn
      ? 'True: First square, double product, and second square give 3 distinct terms.'
      : 'Σωστό: Το πρώτο τετράγωνο, το διπλάσιο γινόμενο και το δεύτερο τετράγωνο δίνουν τριώνυμο.';
  }
  return isEn
    ? 'True: (100 ＋ 2)² ＝ 100² ＋ 2·100·2 ＋ 2² ＝ 10,000 ＋ 400 ＋ 4 ＝ 10,404.'
    : 'Σωστό: (100 ＋ 2)² ＝ 100² ＋ 2·100·2 ＋ 2² ＝ 10.000 ＋ 400 ＋ 4 ＝ 10.404.';
}

const Q2_VARIANTS = [{ b: 3 }, { b: 4 }, { b: 5 }, { b: 6 }, { b: 7 }, { b: 8 }, { b: 9 }, { b: 10 }, { b: 2 }, { b: 11 }];
const Q3_VARIANTS = [{ b: 3 }, { b: 4 }, { b: 5 }, { b: 6 }, { b: 7 }, { b: 8 }, { b: 9 }, { b: 10 }, { b: 11 }, { b: 12 }];
const Q4_VARIANTS = [{ m: 2, b: 3 }, { m: 3, b: 2 }, { m: 4, b: 3 }, { m: 5, b: 2 }, { m: 3, b: 4 }, { m: 2, b: 5 }, { m: 4, b: 5 }, { m: 6, b: 2 }, { m: 3, b: 5 }, { m: 5, b: 4 }];
const Q5_VARIANTS = [{ m: 2, b: 3 }, { m: 3, b: 2 }, { m: 4, b: 1 }, { m: 5, b: 2 }, { m: 3, b: 4 }, { m: 2, b: 5 }, { m: 4, b: 3 }, { m: 6, b: 1 }, { m: 3, b: 5 }, { m: 5, b: 3 }];
const Q6_VARIANTS = [{ b: 4 }, { b: 5 }, { b: 6 }, { b: 7 }, { b: 8 }, { b: 9 }, { b: 10 }, { b: 11 }, { b: 12 }, { b: 13 }];
const Q7_VARIANTS = [{ m: 2, b: 3 }, { m: 3, b: 2 }, { m: 2, b: 5 }, { m: 3, b: 4 }, { m: 4, b: 1 }, { m: 5, b: 2 }, { m: 2, b: 7 }, { m: 4, b: 3 }, { m: 3, b: 5 }, { m: 6, b: 1 }];
const Q8_VARIANTS = [{ base10: 100, k: 2 }, { base10: 100, k: 3 }, { base10: 100, k: 4 }, { base10: 20, k: 1 }, { base10: 30, k: 2 }, { base10: 40, k: 3 }, { base10: 50, k: 2 }, { base10: 100, k: 5 }, { base10: 20, k: 3 }, { base10: 30, k: 1 }];
const Q9_VARIANTS = [{ base10: 100, k: 2 }, { base10: 100, k: 3 }, { base10: 100, k: 5 }, { base10: 20, k: 1 }, { base10: 30, k: 2 }, { base10: 40, k: 2 }, { base10: 50, k: 1 }, { base10: 100, k: 4 }, { base10: 20, k: 3 }, { base10: 30, k: 4 }];
const Q10_VARIANTS = [{ k: 3, x: 5 }, { k: 4, x: 6 }, { k: 5, x: 7 }, { k: 2, x: 6 }, { k: 6, x: 8 }, { k: 3, x: 7 }, { k: 4, x: 8 }, { k: 5, x: 9 }, { k: 2, x: 8 }, { k: 7, x: 9 }];

function buildQuestionsFromSeeds(seeds, isEn, t) {
  const qList = [];

  // Q1
  const s0 = seeds[0] ?? 0;
  const v1 = Q1_VARIANTS[s0 % Q1_VARIANTS.length];
  const mult1 = Math.floor(s0 / 10);
  qList.push({
    id: 1,
    title: isEn ? 'Square Expansion Concepts' : 'Έννοια & Κανόνες Αναπτύγματος Τετραγώνου',
    prompt: renderQ1Statement(v1, isEn, mult1),
    type: 'tf',
    correct: v1.isTrue ? t.trueLabel : t.falseLabel,
    options: [t.trueLabel, t.falseLabel],
    explanation: getQ1Explanation(v1, isEn, mult1)
  });

  // Q2: (x + b)² MCQ
  const s1 = seeds[1] ?? 1;
  const b2 = Q2_VARIANTS[s1 % Q2_VARIANTS.length].b + (Math.floor(s1 / 10) % 5);
  const q2Correct = `1|${2 * b2}|${b2 * b2}`;
  const q2Distractors = [`1|${b2}|${b2 * b2}`, `1|${2 * b2}|${b2 * 2}`, `1|${-2 * b2}|${b2 * b2}`, `1|${2 * b2 + 2}|${b2 * b2}`];
  qList.push({
    id: 2,
    title: isEn ? 'Expanding (x ＋ b)²' : 'Ανάπτυγμα του (x ＋ b)²',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expand:' : 'Αναπτύξτε την παράσταση:'}</span>
        <Pow base={`(x ＋ ${b2})`} exp="2" className="font-mono font-bold" />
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
      { label: isEn ? '1. First square' : '1. Πρώτο τετράγωνο', details: <span><Pow base="x" exp="2" /></span> },
      { label: isEn ? '2. Double product' : '2. Διπλάσιο γινόμενο', details: <span>2 · x · {b2} ＝ {2 * b2}·x</span> },
      { label: isEn ? '3. Second square' : '3. Δεύτερο τετράγωνο', details: <span><Pow base={b2} exp="2" /> ＝ {b2 * b2}</span> }
    ],
    explanation: isEn
      ? `Applying (α ＋ β)² ＝ α² ＋ 2αβ ＋ β² with α ＝ x and β ＝ ${b2} gives x² ＋ ${2 * b2}x ＋ ${b2 * b2}.`
      : `Εφαρμόζουμε (α ＋ β)² ＝ α² ＋ 2αβ ＋ β² με α ＝ x και β ＝ ${b2}: 1ος όρος x², μεσαίος 2·x·${b2} ＝ ${2 * b2}x, τελευταίος ${b2}² ＝ ${b2 * b2}.`
  });

  // Q3: (x - b)² MCQ
  const s2 = seeds[2] ?? 2;
  const b3 = Q3_VARIANTS[s2 % Q3_VARIANTS.length].b + (Math.floor(s2 / 10) % 5);
  const q3Correct = `1|${-2 * b3}|${b3 * b3}`;
  const q3Distractors = [`1|${2 * b3}|${b3 * b3}`, `1|${-2 * b3}|${-b3 * b3}`, `1|${-b3}|${b3 * b3}`, `1|${-2 * b3}|${b3 * 2}`];
  qList.push({
    id: 3,
    title: isEn ? 'Expanding (x － b)²' : 'Ανάπτυγμα του (x － b)²',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expand:' : 'Αναπτύξτε την παράσταση:'}</span>
        <Pow base={`(x － ${b3})`} exp="2" className="font-mono font-bold" />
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
      { label: isEn ? '1. First square' : '1. Πρώτο τετράγωνο', details: <span><Pow base="x" exp="2" /></span> },
      { label: isEn ? '2. Double product' : '2. Διπλάσιο γινόμενο', details: <span>－2 · x · {b3} ＝ －{2 * b3}·x</span> },
      { label: isEn ? '3. Second square' : '3. Δεύτερο τετράγωνο', details: <span>(－{b3})² ＝ ＋{b3 * b3}</span> }
    ],
    explanation: isEn
      ? `In (x － ${b3})², the middle term is negative (－${2 * b3}x), while the last term (－${b3})² is positive (＋${b3 * b3}).`
      : `Στο (x － ${b3})² ο μεσαίος όρος είναι αρνητικός (－${2 * b3}x), ενώ ο τελευταίος όρος (－${b3})² είναι θετικός (＋${b3 * b3}).`
  });

  // Q4: Input middle term coeff of (m·x + b)²
  const s3 = seeds[3] ?? 3;
  const v4 = Q4_VARIANTS[s3 % Q4_VARIANTS.length];
  const m4 = v4.m + (Math.floor(s3 / 10) % 4);
  qList.push({
    id: 4,
    title: isEn ? 'Coefficient of x in (m·x ＋ b)²' : 'Συντελεστής του x στο (m·x ＋ b)²',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Find the coefficient of x in' : 'Βρείτε τον συντελεστή του x στο ανάπτυγμα του'}</span>
        <Pow base={`(${m4}·x ＋ ${v4.b})`} exp="2" className="font-mono font-bold" />
        <span>.</span>
      </span>
    ),
    type: 'input',
    correct: 2 * m4 * v4.b,
    tableData: [
      { label: isEn ? '1. Identify α, β' : '1. Αναγνώριση α, β', details: <span>α ＝ {m4}·x, β ＝ {v4.b}</span> },
      { label: isEn ? '2. Double product' : '2. Διπλάσιο γινόμενο', details: <span>2 · ({m4}·x) · {v4.b} ＝ {2 * m4 * v4.b}·x</span> },
      { label: isEn ? '3. Coefficient of x' : '3. Συντελεστής του x', details: <span>{2 * m4 * v4.b}</span> }
    ],
    explanation: isEn
      ? `The middle term is 2·(${m4}x)·${v4.b} ＝ ${2 * m4 * v4.b}x, so the coefficient of x is ${2 * m4 * v4.b}.`
      : `Ο μεσαίος όρος είναι 2·(${m4}x)·${v4.b} ＝ ${2 * m4 * v4.b}x, άρα ο συντελεστής του x είναι ${2 * m4 * v4.b}.`
  });

  // Q5: Input middle term coeff of (m·x - b)²
  const s4 = seeds[4] ?? 4;
  const v5 = Q5_VARIANTS[s4 % Q5_VARIANTS.length];
  const m5 = v5.m + (Math.floor(s4 / 10) % 4);
  qList.push({
    id: 5,
    title: isEn ? 'Coefficient of x in (m·x － b)²' : 'Συντελεστής του x στο (m·x － b)²',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Find the coefficient of x in' : 'Βρείτε τον συντελεστή του x στο ανάπτυγμα του'}</span>
        <Pow base={`(${m5}·x － ${v5.b})`} exp="2" className="font-mono font-bold" />
        <span>.</span>
      </span>
    ),
    type: 'input',
    correct: -2 * m5 * v5.b,
    tableData: [
      { label: isEn ? '1. Identify α, β' : '1. Αναγνώριση α, β', details: <span>α ＝ {m5}·x, β ＝ {v5.b}</span> },
      { label: isEn ? '2. Double product (minus)' : '2. Διπλάσιο γινόμενο (με πλην)', details: <span>－2 · ({m5}·x) · {v5.b} ＝ －{2 * m5 * v5.b}·x</span> },
      { label: isEn ? '3. Coefficient of x' : '3. Συντελεστής του x', details: <span>－{2 * m5 * v5.b}</span> }
    ],
    explanation: isEn
      ? `Because of the minus sign in (${m5}x － ${v5.b})², the middle term is －2·(${m5}x)·${v5.b} ＝ －${2 * m5 * v5.b}x.`
      : `Λόγω του πλην στο (${m5}x － ${v5.b})², ο μεσαίος όρος είναι －2·(${m5}x)·${v5.b} ＝ －${2 * m5 * v5.b}x, άρα ο συντελεστής είναι －${2 * m5 * v5.b}.`
  });

  // Q6: Input constant term in (x - b)²
  const s5 = seeds[5] ?? 5;
  const b6 = Q6_VARIANTS[s5 % Q6_VARIANTS.length].b + (Math.floor(s5 / 10) % 6);
  qList.push({
    id: 6,
    title: isEn ? 'Constant Term of (x － b)²' : 'Σταθερός Όρος του (x － b)²',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'What is the constant term in' : 'Ποιος είναι ο σταθερός όρος στο ανάπτυγμα του'}</span>
        <Pow base={`(x － ${b6})`} exp="2" className="font-mono font-bold" />
        <span>{isEn ? '?' : ';'}</span>
      </span>
    ),
    type: 'input',
    correct: b6 * b6,
    tableData: [
      { label: isEn ? '1. Identify β' : '1. Αναγνώριση β', details: <span>β ＝ －{b6}</span> },
      { label: isEn ? '2. Square β' : '2. Ύψωση στο τετράγωνο', details: <span>(－{b6})² ＝ {b6 * b6}</span> },
      { label: isEn ? '3. Constant term' : '3. Σταθερός όρος', details: <span>＋{b6 * b6}</span> }
    ],
    explanation: isEn
      ? `The constant term is β² ＝ (－${b6})² ＝ ${b6 * b6}.`
      : `Ο σταθερός όρος είναι το τετράγωνο του －${b6}, δηλαδή (－${b6})² ＝ ＋${b6 * b6}.`
  });

  // Q7: MCQ full expansion (m·x + b)²
  const s6 = seeds[6] ?? 6;
  const v7 = Q7_VARIANTS[s6 % Q7_VARIANTS.length];
  const b7 = v7.b + (Math.floor(s6 / 10) % 4);
  const q7Correct = `${v7.m * v7.m}|${2 * v7.m * b7}|${b7 * b7}`;
  const q7Distractors = [`${v7.m}|${2 * v7.m * b7}|${b7 * b7}`, `${v7.m * v7.m}|${v7.m * b7}|${b7 * b7}`, `${v7.m * v7.m}|${-2 * v7.m * b7}|${b7 * b7}`, `${v7.m * v7.m}|${2 * v7.m * b7}|${2 * b7}`];
  qList.push({
    id: 7,
    title: isEn ? 'Full Expansion (m·x ＋ b)²' : 'Πλήρες Ανάπτυγμα (m·x ＋ b)²',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expand:' : 'Αναπτύξτε:'}</span>
        <Pow base={`(${v7.m}·x ＋ ${b7})`} exp="2" className="font-mono font-bold" />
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
      { label: isEn ? '1. First square' : '1. Πρώτο τετράγωνο', details: <span>({v7.m}·x)² ＝ {v7.m * v7.m}·<Pow base="x" exp="2" /></span> },
      { label: isEn ? '2. Double product' : '2. Διπλάσιο γινόμενο', details: <span>2 · ({v7.m}·x) · {b7} ＝ {2 * v7.m * b7}·x</span> },
      { label: isEn ? '3. Second square' : '3. Δεύτερο τετράγωνο', details: <span>{b7}² ＝ {b7 * b7}</span> }
    ],
    explanation: isEn
      ? `Square the whole first term (${v7.m}x)² ＝ ${v7.m * v7.m}x², add 2·(${v7.m}x)·${b7} ＝ ${2 * v7.m * b7}x, and add ${b7}² ＝ ${b7 * b7}.`
      : `Υψώνουμε όλο τον 1ο όρο στο τετράγωνο: (${v7.m}x)² ＝ ${v7.m * v7.m}x². Προσθέτουμε το διπλάσιο γινόμενο 2·(${v7.m}x)·${b7} ＝ ${2 * v7.m * b7}x και το ${b7}² ＝ ${b7 * b7}.`
  });

  // Q8: Problem - Fast square of sum (base10 + k)²
  const s7 = seeds[7] ?? 7;
  const v8 = Q8_VARIANTS[s7 % Q8_VARIANTS.length];
  const k8 = v8.k + (Math.floor(s7 / 10) % 3);
  const num8 = v8.base10 + k8;
  const ans8 = num8 * num8;
  qList.push({
    id: 8,
    title: isEn ? 'Fast Square of a Sum' : 'Γρήγορος Υπολογισμός Τετραγώνου Αθροίσματος',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Use (a ＋ b)² to compute' : 'Υπολογίστε με ταυτότητα αθροίσματος το'}</span>
        <Pow base={num8} exp="2" className="font-mono font-bold" />
        <span>{isEn ? `as (${v8.base10} ＋ ${k8})².` : `ως (${v8.base10} ＋ ${k8})².`}</span>
      </span>
    ),
    type: 'input',
    correct: ans8,
    tableData: [
      { label: isEn ? '1. First square' : '1. Πρώτο τετράγωνο', details: <span><Pow base={v8.base10} exp="2" /> ＝ {v8.base10 * v8.base10}</span> },
      { label: isEn ? '2. Double product' : '2. Διπλάσιο γινόμενο', details: <span>2 · {v8.base10} · {k8} ＝ {2 * v8.base10 * k8}</span> },
      { label: isEn ? '3. Sum all three' : '3. Άθροισμα με k²', details: <span>{v8.base10 * v8.base10} ＋ {2 * v8.base10 * k8} ＋ {k8 * k8} ＝ {ans8}</span> }
    ],
    explanation: isEn
      ? `(${v8.base10} ＋ ${k8})² ＝ ${v8.base10 * v8.base10} ＋ ${2 * v8.base10 * k8} ＋ ${k8 * k8} ＝ ${ans8}.`
      : `Γράφουμε το ${num8}² ως (${v8.base10} ＋ ${k8})² ＝ ${v8.base10 * v8.base10} ＋ ${2 * v8.base10 * k8} ＋ ${k8 * k8} ＝ ${ans8}.`
  });

  // Q9: Problem - Fast square of difference (base10 - k)²
  const s8 = seeds[8] ?? 8;
  const v9 = Q9_VARIANTS[s8 % Q9_VARIANTS.length];
  const k9 = v9.k + (Math.floor(s8 / 10) % 3);
  const num9 = v9.base10 - k9;
  const ans9 = num9 * num9;
  qList.push({
    id: 9,
    title: isEn ? 'Fast Square of a Difference' : 'Γρήγορος Υπολογισμός Τετραγώνου Διαφοράς',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Use (a － b)² to compute' : 'Υπολογίστε με ταυτότητα διαφοράς το'}</span>
        <Pow base={num9} exp="2" className="font-mono font-bold" />
        <span>{isEn ? `as (${v9.base10} － ${k9})².` : `ως (${v9.base10} － ${k9})².`}</span>
      </span>
    ),
    type: 'input',
    correct: ans9,
    tableData: [
      { label: isEn ? '1. First square' : '1. Πρώτο τετράγωνο', details: <span><Pow base={v9.base10} exp="2" /> ＝ {v9.base10 * v9.base10}</span> },
      { label: isEn ? '2. Double product (minus)' : '2. Διπλάσιο γινόμενο (με πλην)', details: <span>－2 · {v9.base10} · {k9} ＝ －{2 * v9.base10 * k9}</span> },
      { label: isEn ? '3. Add k²' : '3. Προσθήκη k²', details: <span>{v9.base10 * v9.base10} － {2 * v9.base10 * k9} ＋ {k9 * k9} ＝ {ans9}</span> }
    ],
    explanation: isEn
      ? `(${v9.base10} － ${k9})² ＝ ${v9.base10 * v9.base10} － ${2 * v9.base10 * k9} ＋ ${k9 * k9} ＝ ${ans9}.`
      : `Γράφουμε το ${num9}² ως (${v9.base10} － ${k9})² ＝ ${v9.base10 * v9.base10} － ${2 * v9.base10 * k9} ＋ ${k9 * k9} ＝ ${ans9}.`
  });

  // Q10: Problem - New square area (x + k)²
  const s9 = seeds[9] ?? 9;
  const v10 = Q10_VARIANTS[s9 % Q10_VARIANTS.length];
  const x10 = v10.x + (Math.floor(s9 / 10) % 4);
  const ans10 = (x10 + v10.k) * (x10 + v10.k);
  qList.push({
    id: 10,
    title: isEn ? 'Expanded Square Area Problem' : 'Πρόβλημα Εμβαδού Τετραγώνου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>
          {isEn
            ? `Each side of a square of side x m is increased by ${v10.k} m. Find the new area in sq. m. when x ＝ ${x10}.`
            : `Κάθε πλευρά ενός τετραγώνου πλευράς x μ. αυξάνεται κατά ${v10.k} μ. Βρείτε το νέο εμβαδόν σε τ.μ. όταν x ＝ ${x10}.`}
        </span>
      </span>
    ),
    type: 'input',
    unit: isEn ? 'sq. m.' : 'τ.μ.',
    correct: ans10,
    tableData: [
      { label: isEn ? '1. New side & area' : '1. Νέα πλευρά & εμβαδόν', details: <span>E(x) ＝ <Pow base={`(x ＋ ${v10.k})`} exp="2" /></span> },
      { label: isEn ? '2. Expand E(x)' : '2. Ανάπτυγμα E(x)', details: <span><Pow base="x" exp="2" /> ＋ {2 * v10.k}·x ＋ {v10.k * v10.k}</span> },
      { label: isEn ? `3. Substitute x ＝ ${x10}` : `3. Αντικατάσταση x ＝ ${x10}`, details: <span>{x10 * x10} ＋ {2 * v10.k * x10} ＋ {v10.k * v10.k} ＝ {ans10}</span> }
    ],
    explanation: isEn
      ? `The new side is x ＋ ${v10.k}, so E(x) ＝ (x ＋ ${v10.k})² ＝ x² ＋ ${2 * v10.k}x ＋ ${v10.k * v10.k}. For x ＝ ${x10}, E(${x10}) ＝ ${ans10} sq. m.`
      : `Η νέα πλευρά είναι x ＋ ${v10.k}, άρα E(x) ＝ (x ＋ ${v10.k})² ＝ x² ＋ ${2 * v10.k}x ＋ ${v10.k * v10.k}. Για x ＝ ${x10}, E(${x10}) ＝ ${ans10} τ.μ.`
  });

  return qList;
}

export default function AnaptigmaTetragonouExercises() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/20-anaptigma-tetragonou-ask`;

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
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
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
        provider: { '@id': 'https://learnmaths.gr/#organization' },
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
              answerExplanation: { '@type': 'AnswerExplanation', text: extractPlainText(sq.explanation) }
            },
            suggestedAnswer: wrongTexts.map((wt, wIdx) => ({ '@type': 'Answer', position: wIdx + 2, text: wt }))
          };
        })
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.breadcrumbHome, item: `${baseUrl}/` },
          { '@type': 'ListItem', position: 2, name: t.breadcrumbGrade, item: `${baseUrl}/g-gymnasiou` },
          { '@type': 'ListItem', position: 3, name: t.breadcrumbChapter, item: `${baseUrl}/g-gymnasiou/20-anaptigma-tetragonou` },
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
    if (parts.length > 2) sanitized = `${parts[0]},${parts.slice(1).join('')}`;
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
        if (!isNaN(parsedUser) && Math.abs(parsedUser - parsedCorrect) <= 0.05) s += 1;
      } else if (String(uAns).trim() === String(q.correct).trim()) {
        s += 1;
      }
    });
    setScore(s);
    setSubmitted(true);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const answeredCount = Object.keys(userAnswers).filter(
    (k) => userAnswers[k] !== '' && userAnswers[k] !== undefined
  ).length;

  return (
    <Layout
      title={t.pageTitle}
      description={t.pageDesc}
      backUrl="/g-gymnasiou/20-anaptigma-tetragonou"
      backText={t.backNav}
      showAds={true}
      actionButton={
        <Link
          href="/g-gymnasiou/20-anaptigma-tetragonou"
          locale={locale}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-md transition-all duration-200 whitespace-nowrap"
        >
          <span>📖 {toCleanUppercase(t.navTheoryBtn)}</span>
        </Link>
      }
    >
      <Head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(quizJsonLd) }} />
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
                        onChange={(e) => handleAnswerChange(q.id, sanitizeInput(e.target.value))}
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
