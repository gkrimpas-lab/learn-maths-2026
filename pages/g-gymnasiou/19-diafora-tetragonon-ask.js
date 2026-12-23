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

const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Παραγοντοποίηση Διαφοράς Τετραγώνων | Γ' Γυμνασίου",
    pageDesc: "Διαδραστικές ασκήσεις και προβλήματα στην παραγοντοποίηση διαφοράς τετραγώνων για τη Γ' Γυμνασίου με δεξαμενές εκδοχών και αναλυτικές λύσεις.",
    backNav: "Θεωρία Κεφ. 17",
    navTheoryBtn: "ΘΕΩΡΙΑ",
    headerBadge: "ΑΣΚΗΣΕΙΣ • ΚΕΦΑΛΑΙΟ 17 • Γ' ΓΥΜΝΑΣΙΟΥ",
    headerTitle: "Παραγοντοποίηση: Διαφορά Τετραγώνων",
    headerDesc: "10 δυναμικές ερωτήσεις και προβλήματα από δεξαμενές πολλαπλών εκδοχών. Απαντήστε και πατήστε «Έλεγχος».",
    btnNewSet: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    resultTitle: "Αποτέλεσμα:",
    feedbackHigh: "Εξαιρετική επίδοση! Κατανοείτε σε βάθος την παραγοντοποίηση διαφοράς τετραγώνων.",
    feedbackMid: "Πολύ καλή προσπάθεια! Μελετήστε τα αναλυτικά βήματα πράξεων παρακάτω στα σημεία που δυσκολευτήκατε.",
    feedbackLow: "Χρειάζεται λίγη ακόμη εξάσκηση. Δείτε τη θεωρία της διαφοράς τετραγώνων και ξαναδοκιμάστε!",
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
    breadcrumbChapter: "Παραγοντοποίηση: Διαφορά Τετραγώνων",
    breadcrumbExercises: "Ασκήσεις Διαφοράς Τετραγώνων"
  },
  en: {
    pageTitle: "Exercises: Factoring Difference of Squares | Grade 9",
    pageDesc: "Interactive exercises and problems on factoring a difference of squares for Grade 9 with multi-variant pools and step-by-step solutions.",
    backNav: "Theory Ch. 17",
    navTheoryBtn: "THEORY",
    headerBadge: "EXERCISES • CHAPTER 17 • GRADE 9",
    headerTitle: "Factorization: Difference of Squares",
    headerDesc: "10 dynamic questions and problems drawn from multi-variant pools. Answer and click 'Check'.",
    btnNewSet: "NEW EXERCISES",
    resultTitle: "Result:",
    feedbackHigh: "Excellent work! You thoroughly understand factoring a difference of squares.",
    feedbackMid: "Good effort! Review the detailed step-by-step operations below for any items you missed.",
    feedbackLow: "Needs a bit more practice. Check the theory on difference of squares and try a new set!",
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
    breadcrumbChapter: "Factorization: Difference of Squares",
    breadcrumbExercises: "Difference of Squares Exercises"
  }
};

// 10 εκδοχές ανά ερώτηση
const Q1_VARIANTS = [
  { isTrue: true, mode: 'formula' },
  { isTrue: false, mode: 'sumNotDiff' },
  { isTrue: true, mode: 'evenExp' },
  { isTrue: false, mode: 'forgetCoefRoot' },
  { isTrue: true, mode: 'commonFactorFirst' },
  { isTrue: false, mode: 'sameSignFactors' },
  { isTrue: true, mode: 'reversedOrder' },
  { isTrue: false, mode: 'confuseSquareDiff' },
  { isTrue: true, mode: 'fastCalc' },
  { isTrue: true, mode: 'verifyDistributive' }
];

function renderQ1Statement(v, isEn, mult) {
  const k = 2 + (mult % 8);
  if (v.mode === 'formula') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'For all real numbers a and b:' : 'Για κάθε πραγματικό αριθμό α και β ισχύει:'}</span>
        <span className="font-mono font-bold"><Pow base="α" exp="2" /> － <Pow base="β" exp="2" /> ＝ (α － β) · (α ＋ β).</span>
      </span>
    );
  }
  if (v.mode === 'sumNotDiff') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The expression' : 'Η παράσταση'}</span>
        <span className="font-mono font-bold"><Pow base="x" exp="2" /> ＋ {k * k}</span>
        <span>{isEn ? `factors into (x － ${k})(x ＋ ${k}).` : `παραγοντοποιείται ως διαφορά τετραγώνων (x － ${k})(x ＋ ${k}).`}</span>
      </span>
    );
  }
  if (v.mode === 'evenExp') {
    return isEn
      ? 'A monomial variable raised to an even natural exponent (like x² or x⁴) is a perfect square.'
      : 'Μια μεταβλητή με άρτιο φυσικό εκθέτη (όπως x² ή x⁴) είναι τέλειο τετράγωνο.';
  }
  if (v.mode === 'forgetCoefRoot') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Factoring' : 'Η παραγοντοποίηση της παράστασης'}</span>
        <span className="font-mono font-bold">{k * k}·<Pow base="x" exp="2" /> － 1</span>
        <span>{isEn ? `gives (${k * k}·x － 1)(${k * k}·x ＋ 1).` : `δίνει (${k * k}·x － 1)(${k * k}·x ＋ 1).`}</span>
      </span>
    );
  }
  if (v.mode === 'commonFactorFirst') {
    return isEn
      ? 'We should always check for a common factor first before applying the difference of squares formula.'
      : 'Πρέπει πάντα να ελέγχουμε πρώτα αν υπάρχει κοινός παράγοντας πριν εφαρμόσουμε τη διαφορά τετραγώνων.';
  }
  if (v.mode === 'sameSignFactors') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Factoring' : 'Η παραγοντοποίηση του'}</span>
        <span className="font-mono font-bold"><Pow base="x" exp="2" /> － {k * k}</span>
        <span>{isEn ? `gives (x － ${k})(x － ${k}).` : `δίνει (x － ${k})(x － ${k}).`}</span>
      </span>
    );
  }
  if (v.mode === 'reversedOrder') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The expression' : 'Η παράσταση'}</span>
        <span className="font-mono font-bold">{k * k} － <Pow base="x" exp="2" /></span>
        <span>{isEn ? `factors into (${k} － x)(${k} ＋ x).` : `παραγοντοποιείται σε (${k} － x)(${k} ＋ x).`}</span>
      </span>
    );
  }
  if (v.mode === 'confuseSquareDiff') {
    return isEn
      ? 'The identity α² － β² is the same as (α － β)².'
      : 'Η παράσταση α² － β² ταυτίζεται με το (α － β)².';
  }
  if (v.mode === 'fastCalc') {
    return isEn
      ? 'The difference of squares formula can be used to compute numerical expressions like 52² － 48² mentally.'
      : 'Ο τύπος διαφοράς τετραγώνων βοηθά στον γρήγορο υπολογισμό παραστάσεων όπως 52² － 48².';
  }
  return isEn
    ? 'Expanding (α － β)(α ＋ β) verifies the factorization of α² － β².'
    : 'Η ανάπτυξη του γινομένου (α － β)(α ＋ β) επαληθεύει την παραγοντοποίηση του α² － β².';
}

function getQ1Explanation(v, isEn, mult) {
  const k = 2 + (mult % 8);
  if (v.mode === 'formula') {
    return isEn
      ? 'True: Reading the identity (α － β)(α ＋ β) ＝ α² － β² in reverse gives the difference-of-squares factoring formula.'
      : 'Σωστό: Διαβάζοντας την ταυτότητα (α － β)(α ＋ β) ＝ α² － β² αντίστροφα, παίρνουμε τον βασικό τύπο παραγοντοποίησης διαφοράς τετραγώνων.';
  }
  if (v.mode === 'sumNotDiff') {
    return isEn
      ? `False: x² ＋ ${k * k} is a SUM of squares (plus sign), not a difference. It cannot be factored over the real numbers.`
      : `Λάθος: Το x² ＋ ${k * k} είναι ΑΘΡΟΙΣΜΑ τετραγώνων (πρόσημο ＋) και όχι διαφορά. Δεν παραγοντοποιείται στους πραγματικούς αριθμούς.`;
  }
  if (v.mode === 'evenExp') {
    return isEn
      ? 'True: Any even power can be written as a square, e.g. x² ＝ (x)² and x⁴ ＝ (x²)².'
      : 'Σωστό: Κάθε άρτια δύναμη γράφεται ως τετράγωνο, π.χ. x² ＝ (x)² και x⁴ ＝ (x²)².';
  }
  if (v.mode === 'forgetCoefRoot') {
    return isEn
      ? `False: We must take the square root of the coefficient ${k * k} too. Since ${k * k}x² ＝ (${k}x)², the correct factorization is (${k}x － 1)(${k}x ＋ 1).`
      : `Λάθος: Πρέπει να πάρουμε την τετραγωνική ρίζα και του συντελεστή ${k * k}. Αφού ${k * k}x² ＝ (${k}x)², η σωστή παραγοντοποίηση είναι (${k}x － 1)(${k}x ＋ 1).`;
  }
  if (v.mode === 'commonFactorFirst') {
    return isEn
      ? 'True: For example, in 2x² － 18, neither term is a perfect square, but factoring out 2 reveals 2(x² － 9) ＝ 2(x － 3)(x ＋ 3).'
      : 'Σωστό: Για παράδειγμα, στο 2x² － 18 οι όροι δεν είναι τέλεια τετράγωνα, αλλά βγάζοντας κοινό παράγοντα το 2 εμφανίζεται το 2(x² － 9) ＝ 2(x － 3)(x ＋ 3).';
  }
  if (v.mode === 'sameSignFactors') {
    return isEn
      ? `False: (x － ${k})(x － ${k}) equals (x － ${k})² ＝ x² － ${2 * k}x ＋ ${k * k}. For x² － ${k * k} the two factors must have opposite signs: (x － ${k})(x ＋ ${k}).`
      : `Λάθος: Το (x － ${k})(x － ${k}) ισούται με (x － ${k})² ＝ x² － ${2 * k}x ＋ ${k * k}. Για το x² － ${k * k} οι παρενθέσεις πρέπει να έχουν αντίθετα πρόσημα: (x － ${k})(x ＋ ${k}).`;
  }
  if (v.mode === 'reversedOrder') {
    return isEn
      ? `True: Here the first base is ${k} and the second base is x, so ${k * k} － x² ＝ (${k} － x)(${k} ＋ x). Order matters in the subtraction factor.`
      : `Σωστό: Εδώ η 1η βάση είναι το ${k} και η 2η το x, άρα ${k * k} － x² ＝ (${k} － x)(${k} ＋ x). Η σειρά έχει σημασία στην παρένθεση της διαφοράς.`;
  }
  if (v.mode === 'confuseSquareDiff') {
    return isEn
      ? 'False: (α － β)² expands to α² － 2αβ ＋ β², which has three terms and is NOT equal to α² － β².'
      : 'Λάθος: Το (α － β)² αναπτύσσεται σε α² － 2αβ ＋ β² (τριώνυμο) και ΔΕΝ ταυτίζεται με τη διαφορά τετραγώνων α² － β².';
  }
  if (v.mode === 'fastCalc') {
    return isEn
      ? 'True: 52² － 48² ＝ (52 － 48)(52 ＋ 48) ＝ 4 × 100 ＝ 400, which is much faster than squaring each number.'
      : 'Σωστό: 52² － 48² ＝ (52 － 48)(52 ＋ 48) ＝ 4 × 100 ＝ 400, πολύ πιο γρήγορα από το να υψώναμε κάθε αριθμό στο τετράγωνο.';
  }
  return isEn
    ? 'True: Expanding (α － β)(α ＋ β) gives α² ＋ αβ － αβ － β² ＝ α² － β², confirming the factorization.'
    : 'Σωστό: Αναπτύσσοντας το (α － β)(α ＋ β) παίρνουμε α² ＋ αβ － αβ － β² ＝ α² － β², οπότε επαληθεύεται η παραγοντοποίηση.';
}

const Q2_VARIANTS = [{ b: 3 }, { b: 4 }, { b: 5 }, { b: 6 }, { b: 7 }, { b: 8 }, { b: 9 }, { b: 10 }, { b: 2 }, { b: 11 }];
const Q3_VARIANTS = [{ a: 2, b: 3 }, { a: 3, b: 2 }, { a: 4, b: 1 }, { a: 5, b: 2 }, { a: 2, b: 5 }, { a: 3, b: 4 }, { a: 4, b: 3 }, { a: 6, b: 1 }, { a: 3, b: 5 }, { a: 5, b: 3 }];
const Q4_VARIANTS = [{ b: 3 }, { b: 4 }, { b: 5 }, { b: 6 }, { b: 7 }, { b: 8 }, { b: 9 }, { b: 10 }, { b: 11 }, { b: 12 }];
const Q5_VARIANTS = [{ k: 2, b: 3 }, { k: 3, b: 2 }, { k: 4, b: 3 }, { k: 5, b: 2 }, { k: 2, b: 5 }, { k: 3, b: 4 }, { k: 4, b: 2 }, { k: 5, b: 3 }, { k: 6, b: 2 }, { k: 7, b: 2 }];
const Q6_VARIANTS = [{ m: 2, b: 3 }, { m: 3, b: 2 }, { m: 4, b: 5 }, { m: 5, b: 1 }, { m: 6, b: 2 }, { m: 7, b: 3 }, { m: 8, b: 1 }, { m: 9, b: 2 }, { m: 10, b: 3 }, { m: 11, b: 2 }];
const Q7_VARIANTS = [{ b: 4 }, { b: 5 }, { b: 6 }, { b: 7 }, { b: 8 }, { b: 9 }, { b: 10 }, { b: 11 }, { b: 12 }, { b: 13 }];
const Q8_VARIANTS = [{ a: 15, b: 5 }, { a: 23, b: 17 }, { a: 34, b: 26 }, { a: 42, b: 38 }, { a: 53, b: 47 }, { a: 64, b: 36 }, { a: 72, b: 28 }, { a: 81, b: 19 }, { a: 55, b: 45 }, { a: 35, b: 25 }];
const Q9_VARIANTS = [{ b: 3 }, { b: 4 }, { b: 5 }, { b: 6 }, { b: 7 }, { b: 8 }, { b: 9 }, { b: 10 }, { b: 2 }, { b: 11 }];
const Q10_VARIANTS = [{ k: 3, x: 5 }, { k: 4, x: 6 }, { k: 5, x: 7 }, { k: 2, x: 6 }, { k: 6, x: 8 }, { k: 3, x: 7 }, { k: 4, x: 8 }, { k: 5, x: 9 }, { k: 2, x: 8 }, { k: 7, x: 9 }];

function buildQuestionsFromSeeds(seeds, isEn, t) {
  const qList = [];

  // Q1
  const s0 = seeds[0] ?? 0;
  const v1 = Q1_VARIANTS[s0 % Q1_VARIANTS.length];
  const mult1 = Math.floor(s0 / 10);
  qList.push({
    id: 1,
    title: isEn ? 'Difference of Squares Concepts' : 'Έννοια & Κανόνες Διαφοράς Τετραγώνων',
    prompt: renderQ1Statement(v1, isEn, mult1),
    type: 'tf',
    correct: v1.isTrue ? t.trueLabel : t.falseLabel,
    options: [t.trueLabel, t.falseLabel],
    explanation: getQ1Explanation(v1, isEn, mult1)
  });

  // Q2: x² - b²
  const s1 = seeds[1] ?? 1;
  const b2 = Q2_VARIANTS[s1 % Q2_VARIANTS.length].b + (Math.floor(s1 / 10) % 5);
  const q2Correct = `1|${b2}|-`;
  const q2Distractors = [`1|${b2}|+`, `1|${b2 * b2}|-`, `1|${b2}|same`, `2|${b2}|-`];
  qList.push({
    id: 2,
    title: isEn ? 'Factoring x² － b²' : 'Παραγοντοποίηση του x² － b²',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Factor completely:' : 'Παραγοντοποιήστε πλήρως:'}</span>
        <span className="font-mono font-bold"><Pow base="x" exp="2" /> － {b2 * b2}</span>
      </span>
    ),
    type: 'mcq',
    correct: q2Correct,
    options: buildFourUniqueOptions(q2Correct, q2Distractors, s1),
    renderOption: (opt) => {
      const [aa, bb, mode] = opt.split('|');
      const xTerm = aa === '1' ? 'x' : `${aa}·x`;
      if (mode === '+') return <span>({xTerm} ＋ {bb}) · ({xTerm} ＋ {bb})</span>;
      if (mode === 'same') return <span>({xTerm} － {bb}) · ({xTerm} － {bb})</span>;
      return <span>({xTerm} － {bb}) · ({xTerm} ＋ {bb})</span>;
    },
    tableData: [
      { label: isEn ? '1. Write as squares' : '1. Μορφή α² － β²', details: <span><Pow base="x" exp="2" /> － <Pow base={b2} exp="2" /></span> },
      { label: isEn ? '2. Identify bases' : '2. Εύρεση βάσεων α, β', details: <span>α ＝ x, β ＝ {b2}</span> },
      { label: isEn ? '3. Apply (α － β)(α ＋ β)' : '3. Εφαρμογή ταυτότητας', details: <span>(x － {b2}) · (x ＋ {b2})</span> }
    ],
    explanation: isEn
      ? `Since ${b2 * b2} ＝ ${b2}², we have a difference of squares with bases α ＝ x and β ＝ ${b2}. Applying α² － β² ＝ (α － β)(α ＋ β) gives (x － ${b2})(x ＋ ${b2}).`
      : `Επειδή το ${b2 * b2} είναι το τετράγωνο του ${b2} (${b2}² ＝ ${b2 * b2}), γράφουμε την παράσταση ως x² － ${b2}². Εφαρμόζοντας τον τύπο α² － β² ＝ (α － β)(α ＋ β) με α ＝ x και β ＝ ${b2}, παίρνουμε (x － ${b2})(x ＋ ${b2}).`
  });

  // Q3: (a·x)² - b²
  const s2 = seeds[2] ?? 2;
  const v3 = Q3_VARIANTS[s2 % Q3_VARIANTS.length];
  const a3 = v3.a + (Math.floor(s2 / 10) % 3);
  const b3 = v3.b + (Math.floor(s2 / 30) % 3);
  const q3Correct = `${a3}|${b3}`;
  const q3Distractors = [`${a3 * a3}|${b3}`, `${a3}|${b3 * b3}`, `${b3}|${a3}`, `${a3 + 1}|${b3}`];
  qList.push({
    id: 3,
    title: isEn ? 'Factoring a²·x² － b²' : 'Παραγοντοποίηση του a²·x² － b²',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Factor completely:' : 'Παραγοντοποιήστε πλήρως:'}</span>
        <span className="font-mono font-bold">{a3 * a3}·<Pow base="x" exp="2" /> － {b3 * b3}</span>
      </span>
    ),
    type: 'mcq',
    correct: q3Correct,
    options: buildFourUniqueOptions(q3Correct, q3Distractors, s2),
    renderOption: (opt) => {
      const [aa, bb] = opt.split('|');
      return <span>({aa}·x － {bb}) · ({aa}·x ＋ {bb})</span>;
    },
    tableData: [
      { label: isEn ? '1. Square roots of both terms' : '1. Μετατροπή σε τετράγωνα', details: <span>({a3}·x)² － {b3}²</span> },
      { label: isEn ? '2. Identify bases' : '2. Εύρεση βάσεων α, β', details: <span>α ＝ {a3}·x, β ＝ {b3}</span> },
      { label: isEn ? '3. Apply (α － β)(α ＋ β)' : '3. Εφαρμογή ταυτότητας', details: <span>({a3}·x － {b3}) · ({a3}·x ＋ {b3})</span> }
    ],
    explanation: isEn
      ? `The first term is (${a3}x)² (taking the square root of BOTH ${a3 * a3} and x²), and the second term is ${b3}². So (${a3}x － ${b3})(${a3}x ＋ ${b3}).`
      : `Στον 1ο όρο παίρνουμε τη ρίζα και του αριθμού ${a3 * a3} και του x², οπότε ${a3 * a3}x² ＝ (${a3}x)². Ο 2ος όρος είναι ${b3}². Εφαρμόζοντας τον τύπο παίρνουμε (${a3}x － ${b3})(${a3}x ＋ ${b3}).`
  });

  // Q4: b² - x² (reversed order)
  const s3 = seeds[3] ?? 3;
  const b4 = Q4_VARIANTS[s3 % Q4_VARIANTS.length].b + (Math.floor(s3 / 10) % 4);
  const q4Correct = `${b4}|rev`;
  const q4Distractors = [`${b4}|norm`, `${b4 * b4}|rev`, `${b4}|same`, `${b4 + 1}|rev`];
  qList.push({
    id: 4,
    title: isEn ? 'Reversed Difference b² － x²' : 'Αντίστροφη Διαφορά b² － x²',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Factor:' : 'Παραγοντοποιήστε:'}</span>
        <span className="font-mono font-bold">{b4 * b4} － <Pow base="x" exp="2" /></span>
      </span>
    ),
    type: 'mcq',
    correct: q4Correct,
    options: buildFourUniqueOptions(q4Correct, q4Distractors, s3),
    renderOption: (opt) => {
      const [bb, mode] = opt.split('|');
      if (mode === 'norm') return <span>(x － {bb}) · (x ＋ {bb})</span>;
      if (mode === 'same') return <span>({bb} － x) · ({bb} － x)</span>;
      return <span>({bb} － x) · ({bb} ＋ x)</span>;
    },
    tableData: [
      { label: isEn ? '1. Write as squares' : '1. Μορφή α² － β²', details: <span><Pow base={b4} exp="2" /> － <Pow base="x" exp="2" /></span> },
      { label: isEn ? '2. Keep term order' : '2. Εύρεση βάσεων (με τη σειρά)', details: <span>α ＝ {b4}, β ＝ x</span> },
      { label: isEn ? '3. Apply (α － β)(α ＋ β)' : '3. Εφαρμογή ταυτότητας', details: <span>({b4} － x) · ({b4} ＋ x)</span> }
    ],
    explanation: isEn
      ? `The positive term comes first, so α ＝ ${b4} and β ＝ x. Keeping the order gives (${b4} － x)(${b4} ＋ x), NOT (x － ${b4})(x ＋ ${b4}).`
      : `Ο θετικός όρος είναι πρώτος, άρα α ＝ ${b4} και β ＝ x. Κρατώντας τη σειρά στη διαφορά, παίρνουμε (${b4} － x)(${b4} ＋ x) και ΟΧΙ (x － ${b4})(x ＋ ${b4}).`
  });

  // Q5: Common factor + difference of squares: k·x² - k·b²
  const s4 = seeds[4] ?? 4;
  const v5 = Q5_VARIANTS[s4 % Q5_VARIANTS.length];
  const k5 = v5.k + (Math.floor(s4 / 10) % 4);
  const q5Correct = `${k5}|${v5.b}`;
  const q5Distractors = [`${k5}|${v5.b * v5.b}`, `1|${v5.b}`, `${k5 + 1}|${v5.b}`, `${k5}|${v5.b + 1}`];
  qList.push({
    id: 5,
    title: isEn ? 'Common Factor & Difference of Squares' : 'Κοινός Παράγοντας & Διαφορά Τετραγώνων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Factor completely:' : 'Παραγοντοποιήστε πλήρως:'}</span>
        <span className="font-mono font-bold">{k5}·<Pow base="x" exp="2" /> － {k5 * v5.b * v5.b}</span>
      </span>
    ),
    type: 'mcq',
    correct: q5Correct,
    options: buildFourUniqueOptions(q5Correct, q5Distractors, s4),
    renderOption: (opt) => {
      const [kk, bb] = opt.split('|');
      return <span>{kk === '1' ? '' : `${kk} · `}(x － {bb}) · (x ＋ {bb})</span>;
    },
    tableData: [
      { label: isEn ? '1. Extract common factor' : '1. Εξαγωγή κοινού παράγοντα', details: <span>{k5} · (<Pow base="x" exp="2" /> － {v5.b * v5.b})</span> },
      { label: isEn ? '2. Recognize squares' : '2. Μορφή α² － β² μέσα στην παρένθεση', details: <span>{k5} · (<Pow base="x" exp="2" /> － <Pow base={v5.b} exp="2" />)</span> },
      { label: isEn ? '3. Factor completely' : '3. Τελικό γινόμενο', details: <span>{k5} · (x － {v5.b}) · (x ＋ {v5.b})</span> }
    ],
    explanation: isEn
      ? `First check for a common factor: both terms are divisible by ${k5}, giving ${k5}·(x² － ${v5.b * v5.b}). Then factor the difference of squares inside the parenthesis to get ${k5}·(x － ${v5.b})(x ＋ ${v5.b}).`
      : `Πρώτα βλέπουμε ότι και οι δύο όροι διαιρούνται με το ${k5}, οπότε βγάζουμε κοινό παράγοντα: ${k5}·(x² － ${v5.b * v5.b}). Μέσα στην παρένθεση εμφανίζεται διαφορά τετραγώνων (x² － ${v5.b}²), άρα τελικά ${k5}·(x － ${v5.b})(x ＋ ${v5.b}).`
  });

  // Q6: Input - positive root m in (m·x)² - b²
  const s5 = seeds[5] ?? 5;
  const v6 = Q6_VARIANTS[s5 % Q6_VARIANTS.length];
  const m6 = v6.m + (Math.floor(s5 / 10) % 4);
  qList.push({
    id: 6,
    title: isEn ? 'Finding the Coefficient in Factored Form' : 'Εύρεση Συντελεστή στην Παραγοντοποίηση',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'If' : 'Αν ισχύει'}</span>
        <span className="font-mono font-bold">{m6 * m6}·<Pow base="x" exp="2" /> － {v6.b * v6.b} ＝ (m·x － {v6.b})·(m·x ＋ {v6.b})</span>
        <span>{isEn ? 'with m ＞ 0, find m.' : 'με m ＞ 0, βρείτε το m.'}</span>
      </span>
    ),
    type: 'input',
    correct: m6,
    tableData: [
      { label: isEn ? '1. Expand right side' : '1. Ανάπτυγμα δεξιού μέλους', details: <span>(m·x)² － {v6.b}² ＝ m²·<Pow base="x" exp="2" /> － {v6.b * v6.b}</span> },
      { label: isEn ? '2. Match x² coefficients' : '2. Εξίσωση συντελεστών του x²', details: <span>m² ＝ {m6 * m6}</span> },
      { label: isEn ? '3. Take positive root (m ＞ 0)' : '3. Θετική τετραγωνική ρίζα', details: <span>m ＝ <Radical>{m6 * m6}</Radical> ＝ {m6}</span> }
    ],
    explanation: isEn
      ? `Expanding the right side gives m²x² － ${v6.b * v6.b}. Matching the x² coefficients yields m² ＝ ${m6 * m6}. Since m ＞ 0, we take the positive square root m ＝ ${m6}.`
      : `Αναπτύσσοντας το δεξιό μέλος παίρνουμε m²x² － ${v6.b * v6.b}. Εξισώνοντας τους συντελεστές του x² έχουμε m² ＝ ${m6 * m6}. Επειδή m ＞ 0, κρατάμε τη θετική ρίζα m ＝ ${m6}.`
  });

  // Q7: Input - positive number b in x² - b²
  const s6 = seeds[6] ?? 6;
  const b7 = Q7_VARIANTS[s6 % Q7_VARIANTS.length].b + (Math.floor(s6 / 10) % 5);
  qList.push({
    id: 7,
    title: isEn ? 'Finding the Constant in Factored Form' : 'Εύρεση Σταθεράς στην Παραγοντοποίηση',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'If' : 'Αν ισχύει'}</span>
        <span className="font-mono font-bold"><Pow base="x" exp="2" /> － {b7 * b7} ＝ (x － b)·(x ＋ b)</span>
        <span>{isEn ? 'with b ＞ 0, find b.' : 'με b ＞ 0, βρείτε το b.'}</span>
      </span>
    ),
    type: 'input',
    correct: b7,
    tableData: [
      { label: isEn ? '1. Expand right side' : '1. Ανάπτυγμα δεξιού μέλους', details: <span>(x － b)·(x ＋ b) ＝ <Pow base="x" exp="2" /> － b²</span> },
      { label: isEn ? '2. Match constant terms' : '2. Εξίσωση σταθερών όρων', details: <span>b² ＝ {b7 * b7}</span> },
      { label: isEn ? '3. Take positive root (b ＞ 0)' : '3. Θετική τετραγωνική ρίζα', details: <span>b ＝ <Radical>{b7 * b7}</Radical> ＝ {b7}</span> }
    ],
    explanation: isEn
      ? `By identity, (x － b)(x ＋ b) ＝ x² － b². Comparing with x² － ${b7 * b7} gives b² ＝ ${b7 * b7}. Since b ＞ 0, we obtain b ＝ ${b7}.`
      : `Από την ταυτότητα, (x － b)(x ＋ b) ＝ x² － b². Συγκρίνοντας με το x² － ${b7 * b7} βρίσκουμε b² ＝ ${b7 * b7}. Αφού b ＞ 0, προκύπτει b ＝ ${b7}.`
  });

  // Q8: Problem - Fast calculation a² - b²
  const s7 = seeds[7] ?? 7;
  const v8 = Q8_VARIANTS[s7 % Q8_VARIANTS.length];
  const shift8 = Math.floor(s7 / 10) % 5;
  const a8 = v8.a + shift8;
  const b8 = v8.b + shift8;
  const ans8 = (a8 - b8) * (a8 + b8);
  qList.push({
    id: 8,
    title: isEn ? 'Fast Calculation of a² － b²' : 'Γρήγορος Υπολογισμός του α² － β²',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Use difference of squares to compute:' : 'Υπολογίστε με διαφορά τετραγώνων:'}</span>
        <span className="font-mono font-bold"><Pow base={a8} exp="2" /> － <Pow base={b8} exp="2" /></span>
      </span>
    ),
    type: 'input',
    correct: ans8,
    tableData: [
      { label: isEn ? '1. Apply α² － β²' : '1. Εφαρμογή ταυτότητας', details: <span>({a8} － {b8}) · ({a8} ＋ {b8})</span> },
      { label: isEn ? '2. Compute parentheses' : '2. Πράξεις στις παρενθέσεις', details: <span>{a8 - b8} · {a8 + b8}</span> },
      { label: isEn ? '3. Multiply' : '3. Τελικό γινόμενο', details: <span>{ans8}</span> }
    ],
    explanation: isEn
      ? `Instead of computing each square, apply α² － β² ＝ (α － β)(α ＋ β): first find the difference (${a8} － ${b8} ＝ ${a8 - b8}) and the sum (${a8} ＋ ${b8} ＝ ${a8 + b8}), then multiply: ${a8 - b8} × ${a8 + b8} ＝ ${ans8}.`
      : `Αντί να υπολογίσουμε κάθε τετράγωνο χωριστά, εφαρμόζουμε α² － β² ＝ (α － β)(α ＋ β): βρίσκουμε τη διαφορά (${a8} － ${b8} ＝ ${a8 - b8}) και το άθροισμα (${a8} ＋ ${b8} ＝ ${a8 + b8}) και πολλαπλασιάζουμε: ${a8 - b8} × ${a8 + b8} ＝ ${ans8}.`
  });

  // Q9: Problem - Rectangle dimensions from area x² - b²
  const s8 = seeds[8] ?? 8;
  const b9 = Q9_VARIANTS[s8 % Q9_VARIANTS.length].b + (Math.floor(s8 / 10) % 4);
  const q9Correct = `${b9}`;
  const q9Distractors = [`${b9 * b9}`, `${b9 + 2}`, `${Math.max(1, b9 - 1)}`];
  qList.push({
    id: 9,
    title: isEn ? 'Rectangle Length from Area' : 'Μήκος Ορθογωνίου από Εμβαδόν',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'A rectangle has area' : 'Ένα ορθογώνιο έχει εμβαδόν'}</span>
        <span className="font-mono font-bold">E(x) ＝ <Pow base="x" exp="2" /> － {b9 * b9}</span>
        <span>{isEn ? `and width (x － ${b9}) (x ＞ ${b9}). What is its length?` : `και πλάτος (x － ${b9}) (x ＞ ${b9}). Ποιο είναι το μήκος του;`}</span>
      </span>
    ),
    type: 'mcq',
    correct: q9Correct,
    options: buildFourUniqueOptions(q9Correct, q9Distractors, s8),
    renderOption: (opt) => <span>x ＋ {opt}</span>,
    tableData: [
      { label: isEn ? '1. Area formula' : '1. Τύπος εμβαδού', details: <span>E(x) ＝ {isEn ? 'Width × Length' : 'Πλάτος × Μήκος'}</span> },
      { label: isEn ? '2. Factor E(x)' : '2. Παραγοντοποίηση E(x)', details: <span><Pow base="x" exp="2" /> － <Pow base={b9} exp="2" /> ＝ (x － {b9}) · (x ＋ {b9})</span> },
      { label: isEn ? '3. Identify length' : '3. Εύρεση μήκους', details: <span>{isEn ? 'Length' : 'Μήκος'} ＝ x ＋ {b9}</span> }
    ],
    explanation: isEn
      ? `Factoring the area as a difference of squares gives E(x) ＝ (x － ${b9})(x ＋ ${b9}). Since one side (width) is (x － ${b9}), the other side (length) must be (x ＋ ${b9}).`
      : `Παραγοντοποιούμε το εμβαδόν ως διαφορά τετραγώνων: E(x) ＝ (x － ${b9})(x ＋ ${b9}). Αφού η μία διάσταση (πλάτος) είναι (x － ${b9}), η άλλη διάσταση (μήκος) είναι (x ＋ ${b9}).`
  });

  // Q10: Problem - Area difference of two squares
  const s9 = seeds[9] ?? 9;
  const v10 = Q10_VARIANTS[s9 % Q10_VARIANTS.length];
  const x10 = v10.x + (Math.floor(s9 / 10) % 4);
  const ans10 = (x10 - v10.k) * (x10 + v10.k);
  qList.push({
    id: 10,
    title: isEn ? 'Shaded Region Between Two Squares' : 'Εμβαδόν Μεταξύ Δύο Τετραγώνων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>
          {isEn
            ? `A square of side ${v10.k} m is cut out from a larger square of side x m. Find the remaining area in sq. m. when x ＝ ${x10}.`
            : `Από ένα τετράγωνο πλευράς x μ. αφαιρούμε ένα μικρότερο τετράγωνο πλευράς ${v10.k} μ. Βρείτε το υπόλοιπο εμβαδόν σε τ.μ. όταν x ＝ ${x10}.`}
        </span>
      </span>
    ),
    type: 'input',
    unit: isEn ? 'sq. m.' : 'τ.μ.',
    correct: ans10,
    tableData: [
      { label: isEn ? '1. Remaining area' : '1. Παράσταση υπολοίπου εμβαδού', details: <span>E(x) ＝ <Pow base="x" exp="2" /> － <Pow base={v10.k} exp="2" /></span> },
      { label: isEn ? '2. Factor by difference of squares' : '2. Παραγοντοποίηση', details: <span>E(x) ＝ (x － {v10.k}) · (x ＋ {v10.k})</span> },
      { label: isEn ? `3. Substitute x ＝ ${x10}` : `3. Αντικατάσταση x ＝ ${x10}`, details: <span>({x10} － {v10.k}) · ({x10} ＋ {v10.k}) ＝ {x10 - v10.k} · {x10 + v10.k} ＝ {ans10}</span> }
    ],
    explanation: isEn
      ? `The remaining area is the big square minus the small square: x² － ${v10.k}². Factoring gives (x － ${v10.k})(x ＋ ${v10.k}). For x ＝ ${x10}, we calculate (${x10} － ${v10.k})(${x10} ＋ ${v10.k}) ＝ ${x10 - v10.k} × ${x10 + v10.k} ＝ ${ans10} sq. m.`
      : `Το υπόλοιπο εμβαδόν είναι το μεγάλο τετράγωνο μείον το μικρό: x² － ${v10.k}². Παραγοντοποιούμε σε (x － ${v10.k})(x ＋ ${v10.k}). Για x ＝ ${x10} έχουμε (${x10} － ${v10.k})(${x10} ＋ ${v10.k}) ＝ ${x10 - v10.k} × ${x10 + v10.k} ＝ ${ans10} τ.μ.`
  });

  return qList;
}

export default function DiaforaTetragononFactorExercises() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/19-diafora-tetragonon-ask`;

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
          { '@type': 'ListItem', position: 3, name: t.breadcrumbChapter, item: `${baseUrl}/g-gymnasiou/19-diafora-tetragonon` },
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
      backUrl="/g-gymnasiou/19-diafora-tetragonon"
      backText={t.backNav}
      showAds={true}
      actionButton={
        <Link
          href="/g-gymnasiou/19-diafora-tetragonon"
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
