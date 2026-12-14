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

function DiffSquaresExpr({ a, c }) {
  const firstTerm = a === 1 ? (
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
      <span className="whitespace-nowrap">{formatMidSigned(c)}</span>
    </span>
  );
}

const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Γινόμενο Αθροίσματος επί Διαφορά | Γ' Γυμνασίου",
    pageDesc: "Διαδραστικές ασκήσεις και προβλήματα στο γινόμενο αθροίσματος επί διαφορά για τη Γ' Γυμνασίου με δεξαμενές εκδοχών, αναλυτικές πράξεις και βαθμολόγηση.",
    backNav: "Θεωρία Κεφ. 14",
    navTheoryBtn: "ΘΕΩΡΙΑ",
    headerBadge: "ΑΣΚΗΣΕΙΣ • ΚΕΦΑΛΑΙΟ 14 • Γ' ΓΥΜΝΑΣΙΟΥ",
    headerTitle: "Ταυτότητες: Γινόμενο Αθροίσματος επί Διαφορά",
    headerDesc: "10 δυναμικές ερωτήσεις και προβλήματα από δεξαμενές πολλαπλών εκδοχών. Απαντήστε και πατήστε «Έλεγχος».",
    btnNewSet: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    resultTitle: "Αποτέλεσμα:",
    feedbackHigh: "Εξαιρετική επίδοση! Κατανοείτε σε βάθος το γινόμενο αθροίσματος επί διαφορά (α ＋ β)(α － β) ＝ α² － β².",
    feedbackMid: "Πολύ καλή προσπάθεια! Μελετήστε τα αναλυτικά βήματα πράξεων παρακάτω στα σημεία που δυσκολευτήκατε.",
    feedbackLow: "Χρειάζεται λίγη ακόμη εξάσκηση. Δείτε τη θεωρία για το γινόμενο αθροίσματος επί διαφορά και ξαναδοκιμάστε!",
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
    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Ταυτότητες: Γινόμενο Αθροίσματος επί Διαφορά",
    breadcrumbExercises: "Ασκήσεις Γινόμενου Αθροίσματος επί Διαφορά"
  },
  en: {
    pageTitle: "Exercises: Product of a Sum and a Difference | Grade 9",
    pageDesc: "Interactive exercises and problems on the product of a sum and a difference for Grade 9 with multi-variant pools, step-by-step operations, and grading.",
    backNav: "Theory Ch. 14",
    navTheoryBtn: "THEORY",
    headerBadge: "EXERCISES • CHAPTER 14 • GRADE 9",
    headerTitle: "Identities: Product of a Sum and a Difference",
    headerDesc: "10 dynamic questions and problems drawn from multi-variant pools. Answer and click 'Check'.",
    btnNewSet: "NEW EXERCISES",
    resultTitle: "Result:",
    feedbackHigh: "Excellent work! You thoroughly understand the product of a sum and a difference (a ＋ b)(a － b) ＝ a² － b².",
    feedbackMid: "Good effort! Review the detailed step-by-step operations below for any items you missed.",
    feedbackLow: "Needs a bit more practice. Check the theory on the product of a sum and a difference and try a new set!",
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
    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Identities: Product of a Sum and a Difference",
    breadcrumbExercises: "Product of Sum and Difference Exercises"
  }
};

// 10 εκδοχές για Q1 (Σωστό / Λάθος - (α + β)(α - β) = α² - β²)
const Q1_VARIANTS = [
  { isTrue: true, mode: 'diffSquaresFormula' },
  { isTrue: false, mode: 'plusBetweenSquares' },
  { isTrue: true, mode: 'middleTermsCancel' },
  { isTrue: false, mode: 'forgetCoefSquare' },
  { isTrue: true, mode: 'commutativeFactors' },
  { isTrue: false, mode: 'reversedOrderMistake' },
  { isTrue: true, mode: 'geometricRectangle' },
  { isTrue: false, mode: 'confuseWithSquareDiff' },
  { isTrue: true, mode: 'binomialResult' },
  { isTrue: true, mode: 'reversedSumOrder' }
];

function renderQ1Statement(v, isEn, mult) {
  const k1 = 2 + (mult % 8);
  const k2 = 3 + ((mult * 2) % 8);
  if (v.mode === 'diffSquaresFormula') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'For any real numbers α and β:' : 'Για οποιουσδήποτε πραγματικούς αριθμούς α και β ισχύει:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span>(α ＋ β) · (α － β) ＝</span>
          <Pow base="α" exp="2" />
          <span>－</span>
          <Pow base="β" exp="2" />
        </span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'plusBetweenSquares') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'For all real numbers x:' : 'Για κάθε πραγματικό αριθμό x ισχύει:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span>{`(x ＋ ${k1}) · (x － ${k1}) ＝`}</span>
          <Pow base="x" exp="2" />
          <span>{`＋ ${k1 * k1}`}</span>
        </span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'middleTermsCancel') {
    return isEn
      ? 'When expanding (α ＋ β) · (α － β), the middle terms －α · β and ＋β · α cancel out to 0.'
      : 'Κατά το ανάπτυγμα του (α ＋ β) · (α － β), οι μεσαίοι όροι －α · β και ＋β · α αλληλοαναιρούνται.';
  }
  if (v.mode === 'forgetCoefSquare') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The product' : 'Το γινόμενο'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span>{`(${k1} · x ＋ ${k2}) · (${k1} · x － ${k2})`}</span>
        </span>
        <span>{isEn ? 'equals' : 'ισούται με'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${k1} ·`}</span>
          <Pow base="x" exp="2" />
          <span>{`－ ${k2 * k2}`}</span>
        </span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'commutativeFactors') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'For all real numbers α and β:' : 'Για κάθε α και β ισχύει:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span>(α － β) · (α ＋ β) ＝</span>
          <Pow base="α" exp="2" />
          <span>－</span>
          <Pow base="β" exp="2" />
        </span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'reversedOrderMistake') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The product' : 'Το γινόμενο'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span>{`(${k1} ＋ x) · (${k1} － x)`}</span>
        </span>
        <span>{isEn ? 'equals' : 'ισούται με'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <Pow base="x" exp="2" />
          <span>{`－ ${k1 * k1}`}</span>
        </span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'geometricRectangle') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'For α ＞ β ＞ 0, a rectangle with sides (α ＋ β) and (α － β) has area' : 'Για α ＞ β ＞ 0, ορθογώνιο πλευρών (α ＋ β) και (α － β) έχει εμβαδόν'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <Pow base="α" exp="2" />
          <span>－</span>
          <Pow base="β" exp="2" />
        </span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'confuseWithSquareDiff') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'The product' : 'Το γινόμενο'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`(x ＋ ${k1}) · (x － ${k1})`}</span>
        <span>{isEn ? 'is identical to' : 'ταυτίζεται με το'}</span>
        <Pow base={`(x － ${k1})`} exp="2" className="font-mono font-bold" />
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'binomialResult') {
    return isEn
      ? 'The product of the sum of two non-zero terms by their difference simplifies into a binomial.'
      : 'Το γινόμενο του αθροίσματος δύο μη μηδενικών όρων επί τη διαφορά τους ανάγεται σε διώνυμο.';
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span>{isEn ? `Because ${k1} ＋ x ＝ x ＋ ${k1}, the product` : `Επειδή ${k1} ＋ x ＝ x ＋ ${k1}, το γινόμενο`}</span>
      <span className="whitespace-nowrap font-mono font-bold">{`(${k1} ＋ x) · (x － ${k1})`}</span>
      <span>{isEn ? 'equals' : 'ισούται με'}</span>
      <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
        <Pow base="x" exp="2" />
        <span>{`－ ${k1 * k1}`}</span>
      </span>
      <span>.</span>
    </span>
  );
}

// 10 εκδοχές για Q2 (MCQ - Ανάπτυγμα (x + b)(x - b))
const Q2_VARIANTS = [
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

// 10 εκδοχές για Q3 (Input - Σταθερός όρος στο (x + b)(x - b))
const Q3_VARIANTS = [
  { b: 4 },
  { b: 5 },
  { b: 6 },
  { b: 7 },
  { b: 8 },
  { b: 9 },
  { b: 11 },
  { b: 12 },
  { b: 13 },
  { b: 15 }
];

// 10 εκδοχές για Q4 (Input - Συντελεστής του x² στο (m·x + b)(m·x - b))
const Q4_VARIANTS = [
  { m: 2, b: 3 },
  { m: 3, b: 2 },
  { m: 4, b: 5 },
  { m: 5, b: 2 },
  { m: 6, b: 1 },
  { m: 7, b: 3 },
  { m: 8, b: 5 },
  { m: 9, b: 2 },
  { m: 10, b: 3 },
  { m: 11, b: 4 }
];

// 10 εκδοχές για Q5 (Input - Συντελεστής του x στο (m·x + b)(m·x - b))
const Q5_VARIANTS = [
  { m: 3, b: 4 },
  { m: 5, b: 2 },
  { m: 4, b: 7 },
  { m: 2, b: 9 },
  { m: 6, b: 5 },
  { m: 7, b: 1 },
  { m: 8, b: 3 },
  { m: 9, b: 4 },
  { m: 10, b: 7 },
  { m: 12, b: 5 }
];

// 10 εκδοχές για Q6 (MCQ - Αντίστροφη σειρά (b + x)(b - x))
const Q6_VARIANTS = [
  { b: 3 },
  { b: 4 },
  { b: 5 },
  { b: 6 },
  { b: 7 },
  { b: 8 },
  { b: 9 },
  { b: 10 },
  { b: 2 },
  { b: 12 }
];

// 10 εκδοχές για Q7 (MCQ - Πλήρες ανάπτυγμα (m·x + b)(m·x - b))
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

// 10 εκδοχές για Q8 (Problem - Γρήγορος υπολογισμός (base10 + k)(base10 - k))
const Q8_VARIANTS = [
  { base10: 100, k: 2 },
  { base10: 100, k: 3 },
  { base10: 100, k: 5 },
  { base10: 20, k: 1 },
  { base10: 30, k: 2 },
  { base10: 40, k: 3 },
  { base10: 50, k: 2 },
  { base10: 100, k: 6 },
  { base10: 20, k: 3 },
  { base10: 30, k: 4 }
];

// 10 εκδοχές για Q9 (Problem - Εμβαδόν ορθογωνίου πλευρών (x + k) και (x - k))
const Q9_VARIANTS = [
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

// 10 εκδοχές για Q10 (Problem - Απλοποίηση (x + a)(x - a) + c και τιμή σε x)
const Q10_VARIANTS = [
  { a: 3, c: 9, x: 4 },
  { a: 4, c: 16, x: 5 },
  { a: 2, c: 5, x: 3 },
  { a: 5, c: 20, x: 6 },
  { a: 3, c: -1, x: 4 },
  { a: 4, c: 6, x: 5 },
  { a: 6, c: 36, x: 7 },
  { a: 2, c: -4, x: 5 },
  { a: 5, c: 25, x: 3 },
  { a: 3, c: 4, x: 5 }
];

function buildQuestionsFromSeeds(seeds, isEn, t) {
  const qList = [];

  // Q1 (10 εκδοχές × πολλαπλασιαστής)
  const s0 = seeds[0] ?? 0;
  const v1 = Q1_VARIANTS[s0 % Q1_VARIANTS.length];
  const mult1 = Math.floor(s0 / 10);
  qList.push({
    id: 1,
    title: isEn ? 'Product of Sum and Difference Identity' : 'Ταυτότητα Γινομένου Αθροίσματος επί Διαφορά',
    prompt: renderQ1Statement(v1, isEn, mult1),
    type: 'tf',
    correct: v1.isTrue ? t.trueLabel : t.falseLabel,
    options: [t.trueLabel, t.falseLabel],
    explanation: isEn
      ? 'The identity (α ＋ β) · (α － β) ＝ α² － β² always has a minus sign between the two squares.'
      : 'Η ταυτότητα (α ＋ β) · (α － β) ＝ α² － β² έχει πάντοτε πρόσημο πλην (－) ανάμεσα στα δύο τετράγωνα.'
  });

  // Q2 (10 εκδοχές × 6 μετατοπίσεις b = 60 μοναδικές ασκήσεις)
  const s1 = seeds[1] ?? 1;
  const v2 = Q2_VARIANTS[s1 % Q2_VARIANTS.length];
  const b2 = v2.b + (Math.floor(s1 / 10) % 6);
  const sq2 = b2 * b2;
  const q2Correct = `1|${-sq2}`;
  const q2Distractors = [
    `1|${sq2}`,
    `1|${-2 * b2}`,
    `1|${2 * b2}`,
    `2|${-sq2}`
  ];
  qList.push({
    id: 2,
    title: isEn ? 'Expanding (x ＋ b) · (x － b)' : 'Ανάπτυγμα του (x ＋ b) · (x － b)',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Calculate the product:' : 'Υπολογίστε το γινόμενο:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`(x ＋ ${b2})`}</span>
          <span>·</span>
          <span className="whitespace-nowrap">{`(x － ${b2})`}</span>
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q2Correct,
    options: buildFourUniqueOptions(q2Correct, q2Distractors, s1),
    renderOption: (opt) => {
      const [aa, cc] = opt.split('|').map(Number);
      return <DiffSquaresExpr a={aa} c={cc} />;
    },
    tableData: [
      {
        label: isEn ? 'Apply α² － β²' : 'Εφαρμογή α² － β²',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <Pow base="x" exp="2" />
            <span>－</span>
            <Pow base={b2} exp="2" />
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>＝</span>
              <Pow base="x" exp="2" />
              <span>{`－ ${sq2}`}</span>
            </span>
          </span>
        )
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Using (α ＋ β) · (α － β) ＝ α² － β² gives' : 'Εφαρμόζοντας την ταυτότητα προκύπτει'}</span>
        <span className="font-mono font-bold">
          <DiffSquaresExpr a={1} c={-sq2} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q3 (10 εκδοχές × 7 μετατοπίσεις b = 70 μοναδικές ασκήσεις)
  const s2 = seeds[2] ?? 2;
  const v3 = Q3_VARIANTS[s2 % Q3_VARIANTS.length];
  const b3 = v3.b + (Math.floor(s2 / 10) % 7);
  const ansC3 = -(b3 * b3);
  qList.push({
    id: 3,
    title: isEn ? 'Constant Term of (x ＋ b) · (x － b)' : 'Σταθερός Όρος του (x ＋ b) · (x － b)',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'In the simplified form of' : 'Στην ανηγμένη μορφή της παράστασης'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`(x ＋ ${b3})`}</span>
          <span>·</span>
          <span className="whitespace-nowrap">{`(x － ${b3})`}</span>
        </span>
        <span>
          {isEn
            ? ', what is the constant term?'
            : ', ποιος είναι ο σταθερός όρος;'}
        </span>
      </span>
    ),
    type: 'input',
    correct: ansC3,
    tableData: [
      {
        label: isEn ? 'Constant term －b²' : 'Σταθερός όρος －β²',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>－</span>
            <Pow base={b3} exp="2" />
            <span>{`＝ ${formatSigned(ansC3)}`}</span>
          </span>
        )
      }
    ],
    explanation: isEn
      ? `The constant term is －(${b3})² ＝ ${formatSigned(ansC3)}.`
      : `Ο σταθερός όρος είναι －(${b3})² ＝ ${formatSigned(ansC3)}.`
  });

  // Q4 (10 εκδοχές × 5 μετατοπίσεις m = 50 μοναδικές ασκήσεις)
  const s3 = seeds[3] ?? 3;
  const v4 = Q4_VARIANTS[s3 % Q4_VARIANTS.length];
  const m4 = v4.m + (Math.floor(s3 / 10) % 5);
  const ansA4 = m4 * m4;
  qList.push({
    id: 4,
    title: isEn ? 'Leading Coefficient in (m·x ＋ b) · (m·x － b)' : 'Συντελεστής του x² στο (m·x ＋ b) · (m·x － b)',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'What is the coefficient of ' : 'Ποιος είναι ο συντελεστής του '}</span>
        <Pow base="x" exp="2" className="font-mono font-bold" />
        <span>{isEn ? ' in the product ' : ' στο γινόμενο '}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`(${m4} · x ＋ ${v4.b})`}</span>
          <span>·</span>
          <span className="whitespace-nowrap">{`(${m4} · x － ${v4.b})`}</span>
        </span>
        <span>{isEn ? '?' : ';'}</span>
      </span>
    ),
    type: 'input',
    correct: ansA4,
    tableData: [
      {
        label: isEn ? 'Square of first term' : 'Τετράγωνο πρώτου όρου',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <Pow base={`(${m4} · x)`} exp="2" />
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>{`＝ ${ansA4} ·`}</span>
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
          <Pow base={`(${m4} · x)`} exp="2" />
          <span>{`＝ ${ansA4} ·`}</span>
          <Pow base="x" exp="2" />
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q5 (10 εκδοχές × 5 μετατοπίσεις m = 50 μοναδικές ασκήσεις)
  const s4 = seeds[4] ?? 4;
  const v5 = Q5_VARIANTS[s4 % Q5_VARIANTS.length];
  const m5 = v5.m + (Math.floor(s4 / 10) % 5);
  qList.push({
    id: 5,
    title: isEn ? 'Linear Coefficient in (m·x ＋ b) · (m·x － b)' : 'Συντελεστής του x στο (m·x ＋ b) · (m·x － b)',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'In the simplified form of' : 'Στην ανηγμένη μορφή του γινομένου'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`(${m5} · x ＋ ${v5.b})`}</span>
          <span>·</span>
          <span className="whitespace-nowrap">{`(${m5} · x － ${v5.b})`}</span>
        </span>
        <span>
          {isEn
            ? ', what is the coefficient of x?'
            : ', ποιος είναι ο συντελεστής του x;'}
        </span>
      </span>
    ),
    type: 'input',
    correct: 0,
    tableData: [
      {
        label: isEn ? 'Cancellation of x terms' : 'Εξουδετέρωση όρων x',
        details: <span className="whitespace-nowrap">{`－${m5 * v5.b} · x ＋ ${m5 * v5.b} · x ＝ 0`}</span>
      }
    ],
    explanation: isEn
      ? 'The opposite x terms cancel out completely, so the coefficient of x is 0.'
      : 'Οι αντίθετοι όροι του x αλληλοαναιρούνται πλήρως, οπότε ο συντελεστής του x είναι 0.'
  });

  // Q6 (10 εκδοχές × 6 μετατοπίσεις b = 60 μοναδικές ασκήσεις)
  const s5 = seeds[5] ?? 5;
  const v6 = Q6_VARIANTS[s5 % Q6_VARIANTS.length];
  const b6 = v6.b + (Math.floor(s5 / 10) % 6);
  const sq6 = b6 * b6;
  const q6Correct = `${sq6}|-1`;
  const q6Distractors = [
    `${-sq6}|1`,
    `${sq6}|1`,
    `${-sq6}|-1`,
    `${b6 * 2}|-1`
  ];
  qList.push({
    id: 6,
    title: isEn ? 'Order of Terms in (b ＋ x) · (b － x)' : 'Σειρά Όρων στο (b ＋ x) · (b － x)',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expand the product:' : 'Υπολογίστε το γινόμενο:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`(${b6} ＋ x)`}</span>
          <span>·</span>
          <span className="whitespace-nowrap">{`(${b6} － x)`}</span>
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q6Correct,
    options: buildFourUniqueOptions(q6Correct, q6Distractors, s5),
    renderOption: (opt) => {
      const [cConst, cX2] = opt.split('|').map(Number);
      return (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span className="whitespace-nowrap">{formatSigned(cConst)}</span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>{cX2 < 0 ? '－' : '＋'}</span>
            <Pow base="x" exp="2" />
          </span>
        </span>
      );
    },
    tableData: [
      {
        label: isEn ? 'Identify α and β' : 'Αναγνώριση α και β',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span>{`α ＝ ${b6}, β ＝ x`}</span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>⇒</span>
              <Pow base={b6} exp="2" />
              <span>－</span>
              <Pow base="x" exp="2" />
              <span>{`＝ ${sq6} －`}</span>
              <Pow base="x" exp="2" />
            </span>
          </span>
        )
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Here α ＝' : 'Εδώ πρώτος όρος είναι το'}</span>
        <span className="font-mono font-bold">{b6}</span>
        <span>{isEn ? 'and β ＝ x, giving' : 'και δεύτερος το x, άρα'}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
          <span>{`${sq6} －`}</span>
          <Pow base="x" exp="2" />
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q7 (10 εκδοχές × 5 μετατοπίσεις b = 50 μοναδικές ασκήσεις)
  const s6 = seeds[6] ?? 6;
  const v7 = Q7_VARIANTS[s6 % Q7_VARIANTS.length];
  const b7 = v7.b + (Math.floor(s6 / 10) % 5);
  const a7 = v7.m * v7.m;
  const c7 = -(b7 * b7);
  const q7Correct = `${a7}|${c7}`;
  const q7Distractors = [
    `${a7}|${-c7}`,
    `${v7.m}|${c7}`,
    `${a7}|${-2 * b7}`,
    `${v7.m}|${-c7}`
  ];
  qList.push({
    id: 7,
    title: isEn ? 'Complete Expansion of (m·x ＋ b) · (m·x － b)' : 'Πλήρες Ανάπτυγμα του (m·x ＋ b) · (m·x － b)',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Expand and simplify:' : 'Αναπτύξτε την παράσταση:'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span className="whitespace-nowrap">{`(${v7.m} · x ＋ ${b7})`}</span>
          <span>·</span>
          <span className="whitespace-nowrap">{`(${v7.m} · x － ${b7})`}</span>
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q7Correct,
    options: buildFourUniqueOptions(q7Correct, q7Distractors, s6),
    renderOption: (opt) => {
      const [aa, cc] = opt.split('|').map(Number);
      return <DiffSquaresExpr a={aa} c={cc} />;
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
        label: isEn ? '2. Minus square of second' : '2. Μείον τετράγωνο δεύτερου',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>－</span>
            <Pow base={b7} exp="2" />
            <span>{`＝ ${formatSigned(c7)}`}</span>
          </span>
        )
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Full expansion:' : 'Πλήρες ανάπτυγμα:'}</span>
        <span className="font-mono font-bold">
          <DiffSquaresExpr a={a7} c={c7} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q8 (10 εκδοχές × 4 μετατοπίσεις k = 40 μοναδικά προβλήματα)
  const s7 = seeds[7] ?? 7;
  const v8 = Q8_VARIANTS[s7 % Q8_VARIANTS.length];
  const k8 = v8.k + (Math.floor(s7 / 10) % 4);
  const factorPlus8 = v8.base10 + k8;
  const factorMinus8 = v8.base10 - k8;
  const sqBase8 = v8.base10 * v8.base10;
  const sqK8 = k8 * k8;
  const ans8 = sqBase8 - sqK8;
  qList.push({
    id: 8,
    title: isEn ? 'Mental Product Using Identity' : 'Υπολογισμός Γινομένου Αριθμών με Ταυτότητα',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Use the identity' : 'Χρησιμοποιήστε την ταυτότητα'}</span>
        <span className="whitespace-nowrap font-mono font-bold">(α ＋ β) · (α － β)</span>
        <span>{isEn ? 'to compute' : 'για να υπολογίσετε το γινόμενο'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`${factorPlus8} · ${factorMinus8}`}</span>
        <span>
          {isEn
            ? `by writing (${v8.base10} ＋ ${k8}) · (${v8.base10} － ${k8}).`
            : `γράφοντας (${v8.base10} ＋ ${k8}) · (${v8.base10} － ${k8}).`}
        </span>
      </span>
    ),
    type: 'input',
    correct: ans8,
    tableData: [
      {
        label: isEn ? 'Difference of squares' : 'Διαφορά τετραγώνων',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Pow base={v8.base10} exp="2" />
            <span>－</span>
            <Pow base={k8} exp="2" />
          </span>
        )
      },
      {
        label: isEn ? 'Calculation' : 'Υπολογισμός',
        details: <span className="whitespace-nowrap">{`${sqBase8} － ${sqK8} ＝ ${ans8}`}</span>
      }
    ],
    explanation: isEn
      ? `${factorPlus8} · ${factorMinus8} ＝ (${v8.base10} ＋ ${k8}) · (${v8.base10} － ${k8}) ＝ ${sqBase8} － ${sqK8} ＝ ${ans8}.`
      : `${factorPlus8} · ${factorMinus8} ＝ (${v8.base10} ＋ ${k8}) · (${v8.base10} － ${k8}) ＝ ${sqBase8} － ${sqK8} ＝ ${ans8}.`
  });

  // Q9 (10 εκδοχές × 5 μετατοπίσεις k = 50 μοναδικά προβλήματα)
  const s8 = seeds[8] ?? 8;
  const v9 = Q9_VARIANTS[s8 % Q9_VARIANTS.length];
  const k9 = v9.k + (Math.floor(s8 / 10) % 5);
  const sq9 = k9 * k9;
  const q9Correct = `1|${-sq9}`;
  const q9Distractors = [
    `1|${sq9}`,
    `1|${-2 * k9}`,
    `1|${2 * k9}`,
    `2|${-sq9}`
  ];
  qList.push({
    id: 9,
    title: isEn ? 'Geometric Rectangle Area Problem' : 'Γεωμετρικό Πρόβλημα Εμβαδού Ορθογωνίου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'A rectangle has length' : 'Ένα ορθογώνιο έχει μήκος'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`x ＋ ${k9}`}</span>
        <span>{isEn ? 'and width' : 'και πλάτος'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`x － ${k9}`}</span>
        <span>
          {isEn
            ? ` (with x ＞ ${k9}). Express its area E(x) as a simplified binomial.`
            : ` (με x ＞ ${k9}). Εκφράστε το εμβαδόν του E(x) ως ανηγμένο διώνυμο.`}
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q9Correct,
    options: buildFourUniqueOptions(q9Correct, q9Distractors, s8),
    renderOption: (opt) => {
      const [aa, cc] = opt.split('|').map(Number);
      return <DiffSquaresExpr a={aa} c={cc} />;
    },
    tableData: [
      {
        label: isEn ? 'Area formula' : 'Τύπος εμβαδού',
        details: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span>E(x) ＝</span>
            <span className="whitespace-nowrap">{`(x ＋ ${k9})`}</span>
            <span>·</span>
            <span className="whitespace-nowrap">{`(x － ${k9})`}</span>
          </span>
        )
      },
      {
        label: isEn ? 'Simplified binomial' : 'Ανηγμένο διώνυμο',
        details: <DiffSquaresExpr a={1} c={-sq9} />
      }
    ],
    explanation: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Area E(x) ＝' : 'Το εμβαδόν E(x) ＝'}</span>
        <span className="font-mono font-bold">
          <DiffSquaresExpr a={1} c={-sq9} />
        </span>
        <span>.</span>
      </span>
    )
  });

  // Q10 (10 εκδοχές × 4 μετατοπίσεις x = 40 μοναδικά προβλήματα)
  const s9 = seeds[9] ?? 9;
  const v10 = Q10_VARIANTS[s9 % Q10_VARIANTS.length];
  const x10 = v10.x + (Math.floor(s9 / 10) % 4);
  const const10 = -(v10.a * v10.a) + v10.c;
  const val10 = x10 * x10 + const10;
  qList.push({
    id: 10,
    title: isEn ? 'Simplifying & Evaluating an Expression' : 'Απλοποίηση & Τιμή Αλγεβρικής Παράστασης',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Simplify' : 'Απλοποιήστε την παράσταση'}</span>
        <span className="inline-flex flex-wrap items-center gap-1 font-mono font-bold">
          <span>A(x) ＝</span>
          <span className="whitespace-nowrap">{`(x ＋ ${v10.a})`}</span>
          <span>·</span>
          <span className="whitespace-nowrap">{`(x － ${v10.a})`}</span>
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
        label: isEn ? '1. Expand product' : '1. Ανάπτυγμα γινομένου',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Pow base="x" exp="2" />
            <span>{`－ ${v10.a * v10.a}`}</span>
          </span>
        )
      },
      {
        label: isEn ? '2. Simplified A(x)' : '2. Ανηγμένο A(x)',
        details: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Pow base="x" exp="2" />
            {const10 !== 0 && <span>{formatMidSigned(const10)}</span>}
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
      : `Αναπτύσσοντας το γινόμενο και ανάγοντας τους σταθερούς όρους προκύπτει A(${x10}) ＝ ${val10}.`
  });

  return qList;
}

export default function DiaforaTetragononExercises() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/15-diafora-tetragonon-ask`;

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
          { '@type': 'ListItem', position: 3, name: t.breadcrumbChapter, item: `${baseUrl}/g-gymnasiou/15-diafora-tetragonon` },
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
      backUrl="/g-gymnasiou/15-diafora-tetragonon"
      backText={t.backNav}
      showAds={true}
      actionButton={
        <Link
          href="/g-gymnasiou/15-diafora-tetragonon"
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