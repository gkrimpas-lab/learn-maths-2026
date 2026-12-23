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

function formatMidSigned(val, suffix = '') {
  if (val < 0) return `－ ${Math.abs(val)}${suffix}`;
  return `＋ ${val}${suffix}`;
}

const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Παραγοντοποίηση με Ομαδοποίηση | Γ' Γυμνασίου",
    pageDesc: "Διαδραστικές ασκήσεις και προβλήματα στην παραγοντοποίηση πολυωνύμων με ομαδοποίηση όρων για τη Γ' Γυμνασίου με δεξαμενές εκδοχών και αναλυτικές λύσεις.",
    backNav: "Θεωρία Κεφ. 16",
    navTheoryBtn: "ΘΕΩΡΙΑ",
    headerBadge: "ΑΣΚΗΣΕΙΣ • ΚΕΦΑΛΑΙΟ 16 • Γ' ΓΥΜΝΑΣΙΟΥ",
    headerTitle: "Παραγοντοποίηση: Ομαδοποίηση Όρων",
    headerDesc: "10 δυναμικές ερωτήσεις και προβλήματα από δεξαμενές πολλαπλών εκδοχών. Απαντήστε και πατήστε «Έλεγχος».",
    btnNewSet: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    resultTitle: "Αποτέλεσμα:",
    feedbackHigh: "Εξαιρετική επίδοση! Κατανοείτε σε βάθος την παραγοντοποίηση με ομαδοποίηση όρων.",
    feedbackMid: "Πολύ καλή προσπάθεια! Μελετήστε τα αναλυτικά βήματα πράξεων παρακάτω στα σημεία που δυσκολευτήκατε.",
    feedbackLow: "Χρειάζεται λίγη ακόμη εξάσκηση. Δείτε τη θεωρία της ομαδοποίησης και ξαναδοκιμάστε!",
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
    breadcrumbChapter: "Παραγοντοποίηση: Ομαδοποίηση Όρων",
    breadcrumbExercises: "Ασκήσεις Ομαδοποίησης"
  },
  en: {
    pageTitle: "Exercises: Factoring by Grouping | Grade 9",
    pageDesc: "Interactive exercises and problems on factoring polynomials by grouping for Grade 9 with multi-variant pools and step-by-step solutions.",
    backNav: "Theory Ch. 16",
    navTheoryBtn: "THEORY",
    headerBadge: "EXERCISES • CHAPTER 16 • GRADE 9",
    headerTitle: "Factorization: Factoring by Grouping",
    headerDesc: "10 dynamic questions and problems drawn from multi-variant pools. Answer and click 'Check'.",
    btnNewSet: "NEW EXERCISES",
    resultTitle: "Result:",
    feedbackHigh: "Excellent work! You thoroughly understand factoring polynomials by grouping.",
    feedbackMid: "Good effort! Review the detailed step-by-step operations below for any items you missed.",
    feedbackLow: "Needs a bit more practice. Check the theory on factoring by grouping and try a new set!",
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
    breadcrumbChapter: "Factorization: Factoring by Grouping",
    breadcrumbExercises: "Grouping Exercises"
  }
};

// 10 εκδοχές ανά ερώτηση (Q1..Q10)
const Q1_VARIANTS = [
  { isTrue: true, mode: 'fourTerms' },
  { isTrue: false, mode: 'differentParens' },
  { isTrue: true, mode: 'rearrange' },
  { isTrue: false, mode: 'negSignMistake' },
  { isTrue: true, mode: 'checkDistributive' },
  { isTrue: false, mode: 'mustHaveAllCommon' },
  { isTrue: true, mode: 'factorOutMinus' },
  { isTrue: true, mode: 'twoSteps' },
  { isTrue: false, mode: 'onlyFirstPair' },
  { isTrue: true, mode: 'identicalParens' }
];

function renderQ1Statement(v, isEn, mult) {
  const k = 2 + (mult % 7);
  if (v.mode === 'fourTerms') {
    return isEn
      ? 'Factoring by grouping is commonly used for polynomials with 4 terms that do not share one common factor across all terms.'
      : 'Η μέθοδος της ομαδοποίησης χρησιμοποιείται συνήθως σε πολυώνυμα με 4 όρους που δεν έχουν κοινό παράγοντα σε όλους τους όρους.';
  }
  if (v.mode === 'differentParens') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'In' : 'Στην παράσταση'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`x · (x ＋ ${k}) ＋ 2 · (x － ${k})`}</span>
        <span>{isEn ? `the parenthesis (x ＋ ${k}) is a common factor.` : `η παρένθεση (x ＋ ${k}) είναι κοινός παράγοντας.`}</span>
      </span>
    );
  }
  if (v.mode === 'rearrange') {
    return isEn
      ? 'If grouping (1st, 2nd) and (3rd, 4th) fails, we can rearrange the terms and group (1st, 3rd) and (2nd, 4th).'
      : 'Αν η ομαδοποίηση (1ος, 2ος) και (3ος, 4ος) δεν πετύχει, μπορούμε να αλλάξουμε σειρά και να ομαδοποιήσουμε (1ος, 3ος) και (2ος, 4ος).';
  }
  if (v.mode === 'negSignMistake') {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? `Factoring out －${k} from` : `Βγάζοντας κοινό παράγοντα το －${k} από το`}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`－${k} · x － ${2 * k}`}</span>
        <span>{isEn ? 'gives' : 'προκύπτει'}</span>
        <span className="whitespace-nowrap font-mono font-bold">{`－${k} · (x － 2)`}</span>
        <span>.</span>
      </span>
    );
  }
  if (v.mode === 'checkDistributive') {
    return isEn
      ? 'Multiplying the two final parentheses via the distributive property verifies a grouping factorization.'
      : 'Ο πολλαπλασιασμός των δύο τελικών παρενθέσεων με επιμεριστική ιδιότητα επαληθεύει την ομαδοποίηση.';
  }
  if (v.mode === 'mustHaveAllCommon') {
    return isEn
      ? 'We can only use grouping when all 4 terms share the same variable.'
      : 'Μπορούμε να κάνουμε ομαδοποίηση μόνο όταν και οι 4 όροι περιέχουν την ίδια μεταβλητή.';
  }
  if (v.mode === 'factorOutMinus') {
    return isEn
      ? 'Factoring out －1 from a binomial inverts the signs of both terms inside the parentheses.'
      : 'Βγάζοντας κοινό παράγοντα το －1 από ένα διώνυμο, αλλάζουν πρόσημο και οι δύο όροι μέσα στην παρένθεση.';
  }
  if (v.mode === 'twoSteps') {
    return isEn
      ? 'Grouping applies the common-factor method twice: once per group, and once for the shared parenthesis.'
      : 'Η ομαδοποίηση εφαρμόζει τη μέθοδο του κοινού παράγοντα δύο φορές: μία σε κάθε ομάδα και μία για την κοινή παρένθεση.';
  }
  if (v.mode === 'onlyFirstPair') {
    return isEn
      ? 'A polynomial is completely factored once we extract a common factor from only the first two terms.'
      : 'Ένα πολυώνυμο είναι πλήρως παραγοντοποιημένο μόλις βγάλουμε κοινό παράγοντα μόνο από τους δύο πρώτους όρους.';
  }
  return isEn
    ? 'After factoring each group, both groups must produce the exact same parenthesis to complete the factorization.'
    : 'Μετά την παραγοντοποίηση κάθε ομάδας, πρέπει να προκύψει η ίδια ακριβώς παρένθεση για να ολοκληρωθεί η ομαδοποίηση.';
}

function getQ1Explanation(v, isEn, mult) {
  const k = 2 + (mult % 7);
  if (v.mode === 'fourTerms') {
    return isEn
      ? 'True: When a 4-term polynomial has no single factor in all 4 terms, we split it into two pairs and factor each pair separately.'
      : 'Σωστό: Όταν ένα τετραώνυμο δεν έχει κοινό παράγοντα σε όλους τους όρους, το χωρίζουμε σε δύο ζεύγη και βγάζουμε κοινό παράγοντα από κάθε ζεύγος ξεχωριστά.';
  }
  if (v.mode === 'differentParens') {
    return isEn
      ? `False: The parentheses (x ＋ ${k}) and (x － ${k}) are NOT identical because of the opposite sign, so they cannot be factored out together.`
      : `Λάθος: Οι παρενθέσεις (x ＋ ${k}) και (x － ${k}) ΔΕΝ είναι ίδιες λόγω του αντίθετου προσήμου, άρα δεν μπορούν να βγουν κοινός παράγοντας.`;
  }
  if (v.mode === 'rearrange') {
    return isEn
      ? 'True: Addition is commutative, so we can reorder terms to form pairs that reveal the same parenthesis.'
      : 'Σωστό: Επειδή η πρόσθεση είναι αντιμεταθετική, μπορούμε να αλλάξουμε τη σειρά των όρων ώστε να προκύψει ίδια παρένθεση στα δύο ζεύγη.';
  }
  if (v.mode === 'negSignMistake') {
    return isEn
      ? `False: Factoring out －${k} flips both signs: －${k}·x － ${2 * k} ＝ －${k}·(x ＋ 2), NOT －${k}·(x － 2).`
      : `Λάθος: Όταν βγάζουμε αρνητικό κοινό παράγοντα (－${k}), αλλάζουν πρόσημο και οι δύο όροι μέσα στην παρένθεση: －${k}·x － ${2 * k} ＝ －${k}·(x ＋ 2), και ΟΧΙ －${k}·(x － 2).`;
  }
  if (v.mode === 'checkDistributive') {
    return isEn
      ? 'True: Expanding the final product (a ＋ b)(c ＋ d) must give back all 4 original terms ac ＋ ad ＋ bc ＋ bd.'
      : 'Σωστό: Αν πολλαπλασιάσουμε τις δύο τελικές παρενθέσεις (α ＋ β)(γ ＋ δ), πρέπει να ξαναβρούμε και τους 4 αρχικούς όρους αγ ＋ αδ ＋ βγ ＋ βδ.';
  }
  if (v.mode === 'mustHaveAllCommon') {
    return isEn
      ? 'False: Grouping works even when terms contain different variables (e.g., ax ＋ ay ＋ bx ＋ by ＝ (x ＋ y)(a ＋ b)) or include a constant term.'
      : 'Λάθος: Η ομαδοποίηση δουλεύει ακόμα κι όταν οι όροι έχουν διαφορετικές μεταβλητές (π.χ. αx ＋ αy ＋ βx ＋ βy ＝ (x ＋ y)(α ＋ β)) ή σταθερό όρο.';
  }
  if (v.mode === 'factorOutMinus') {
    return isEn
      ? 'True: For example, －x ＋ 5 ＝ －1·(x － 5), and checking by distributing gives －x ＋ 5.'
      : 'Σωστό: Για παράδειγμα, －x ＋ 5 ＝ －1·(x － 5). Κάνοντας επαλήθευση με επιμεριστική ιδιότητα ξαναβρίσκουμε το －x ＋ 5.';
  }
  if (v.mode === 'twoSteps') {
    return isEn
      ? 'True: Step 1 extracts a common factor inside each group. Step 2 extracts the shared binomial parenthesis.'
      : 'Σωστό: Στο 1ο στάδιο βγάζουμε κοινό παράγοντα μέσα σε κάθε ομάδα. Στο 2ο στάδιο βγάζουμε κοινό παράγοντα την ίδια παρένθεση.';
  }
  if (v.mode === 'onlyFirstPair') {
    return isEn
      ? 'False: A polynomial is fully factored only when the entire expression is written as a product of factors, not a sum.'
      : 'Λάθος: Ένα πολυώνυμο είναι παραγοντοποιημένο μόνο όταν όλη η παράσταση έχει γραφτεί ως γινόμενο παραγόντων και όχι ως άθροισμα.';
  }
  return isEn
    ? 'True: Only when both groups produce the exact same parenthesis can we factor it out to finish.'
    : 'Σωστό: Μόνο αν και οι δύο ομάδες εμφανίσουν ακριβώς την ίδια παρένθεση μπορούμε να την εξάγουμε και να ολοκληρώσουμε την παραγοντοποίηση.';
}

const Q2_VARIANTS = [
  { a: 2, b: 3 }, { a: 3, b: 4 }, { a: 4, b: 5 }, { a: 2, b: 5 }, { a: 5, b: 6 },
  { a: 3, b: 5 }, { a: 2, b: 7 }, { a: 4, b: 3 }, { a: 6, b: 2 }, { a: 5, b: 4 }
];
const Q3_VARIANTS = [
  { a: 3, b: 2 }, { a: 4, b: 3 }, { a: 5, b: 2 }, { a: 2, b: 6 }, { a: 6, b: 4 },
  { a: 3, b: 7 }, { a: 4, b: 5 }, { a: 5, b: 3 }, { a: 7, b: 2 }, { a: 2, b: 8 }
];
const Q4_VARIANTS = [
  { a: 2, b: -3 }, { a: 3, b: -4 }, { a: 4, b: -2 }, { a: 5, b: -3 }, { a: 6, b: -2 },
  { a: 2, b: -5 }, { a: 3, b: -6 }, { a: 4, b: -5 }, { a: 5, b: -2 }, { a: 7, b: -3 }
];
const Q5_VARIANTS = [
  { a: -3, b: 2 }, { a: -4, b: 3 }, { a: -5, b: 2 }, { a: -2, b: 7 }, { a: -6, b: 4 },
  { a: -3, b: 5 }, { a: -4, b: 6 }, { a: -5, b: 3 }, { a: -7, b: 2 }, { a: -2, b: 9 }
];
const Q6_VARIANTS = [
  { a: 2, b: 4 }, { a: 3, b: 5 }, { a: 4, b: 2 }, { a: 5, b: 3 }, { a: 6, b: 2 },
  { a: 2, b: 6 }, { a: 3, b: 4 }, { a: 4, b: 5 }, { a: 5, b: 2 }, { a: 7, b: 3 }
];
const Q7_VARIANTS = [
  { a: 2, b: 3, x: 4 }, { a: 3, b: 2, x: 5 }, { a: 4, b: 1, x: 3 }, { a: 2, b: 5, x: 3 }, { a: 3, b: 4, x: 2 },
  { a: 5, b: 2, x: 3 }, { a: 4, b: 3, x: 2 }, { a: 1, b: 6, x: 4 }, { a: 2, b: 4, x: 5 }, { a: 3, b: 5, x: 2 }
];
const Q8_VARIANTS = [
  { a: 2, b: 3 }, { a: 3, b: 4 }, { a: 4, b: 5 }, { a: 5, b: 2 }, { a: 2, b: 6 },
  { a: 3, b: 5 }, { a: 4, b: 3 }, { a: 6, b: 2 }, { a: 5, b: 4 }, { a: 7, b: 2 }
];
const Q9_VARIANTS = [
  { a: 3, b: 2 }, { a: 4, b: 3 }, { a: 5, b: 4 }, { a: 2, b: 5 }, { a: 6, b: 3 },
  { a: 3, b: 5 }, { a: 4, b: 2 }, { a: 5, b: 3 }, { a: 2, b: 7 }, { a: 4, b: 5 }
];
const Q10_VARIANTS = [
  { a: 2, b: 3, x: 3 }, { a: 3, b: 2, x: 2 }, { a: 4, b: 1, x: 3 }, { a: 2, b: 4, x: 2 }, { a: 3, b: 3, x: 2 },
  { a: 5, b: 1, x: 2 }, { a: 1, b: 5, x: 3 }, { a: 2, b: 5, x: 2 }, { a: 4, b: 2, x: 2 }, { a: 3, b: 4, x: 2 }
];

function buildQuestionsFromSeeds(seeds, isEn, t) {
  const qList = [];

  // Q1
  const s0 = seeds[0] ?? 0;
  const v1 = Q1_VARIANTS[s0 % Q1_VARIANTS.length];
  const mult1 = Math.floor(s0 / 10);
  qList.push({
    id: 1,
    title: isEn ? 'Grouping Concepts & Rules' : 'Έννοια & Κανόνες Ομαδοποίησης',
    prompt: renderQ1Statement(v1, isEn, mult1),
    type: 'tf',
    correct: v1.isTrue ? t.trueLabel : t.falseLabel,
    options: [t.trueLabel, t.falseLabel],
    explanation: getQ1Explanation(v1, isEn, mult1)
  });

  // Q2: x³ + a·x² + b·x + a·b = (x + a)(x² + b)
  const s1 = seeds[1] ?? 1;
  const v2 = Q2_VARIANTS[s1 % Q2_VARIANTS.length];
  const a2 = v2.a + (Math.floor(s1 / 10) % 5);
  const b2 = v2.b + (Math.floor(s1 / 50) % 4);
  const q2Correct = `${a2}|${b2}`;
  const q2Distractors = [`${-a2}|${b2}`, `${a2}|${-b2}`, `${b2}|${a2}`, `${a2 + 1}|${b2}`];
  qList.push({
    id: 2,
    title: isEn ? 'Basic Grouping of 4 Terms' : 'Βασική Ομαδοποίηση 4 Όρων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Factor by grouping:' : 'Παραγοντοποιήστε με ομαδοποίηση:'}</span>
        <span className="font-mono font-bold">
          <Pow base="x" exp="3" /> ＋ {a2}·<Pow base="x" exp="2" /> ＋ {b2}·x ＋ {a2 * b2}
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q2Correct,
    options: buildFourUniqueOptions(q2Correct, q2Distractors, s1),
    renderOption: (opt) => {
      const [aa, bb] = opt.split('|').map(Number);
      return (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span className="whitespace-nowrap">{`(x ${formatMidSigned(aa)})`}</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>(</span><Pow base="x" exp="2" /><span>{`${formatMidSigned(bb)})`}</span>
          </span>
        </span>
      );
    },
    tableData: [
      { label: isEn ? '1. Split into 2 groups' : '1. Χωρισμός σε 2 ομάδες', details: <span>(<Pow base="x" exp="3" /> ＋ {a2}·<Pow base="x" exp="2" />) ＋ ({b2}·x ＋ {a2 * b2})</span> },
      { label: isEn ? '2. Common factor per group' : '2. Κοινός παράγοντας ανά ομάδα', details: <span><Pow base="x" exp="2" />·(x ＋ {a2}) ＋ {b2}·(x ＋ {a2})</span> },
      { label: isEn ? '3. Factor out shared bracket' : '3. Εξαγωγή κοινής παρένθεσης', details: <span>(x ＋ {a2}) · (<Pow base="x" exp="2" /> ＋ {b2})</span> }
    ],
    explanation: isEn
      ? `From the first pair we factor out x² leaving (x ＋ ${a2}). From the second pair we factor out ${b2} also leaving (x ＋ ${a2}). Factoring out the shared parenthesis (x ＋ ${a2}) gives (x ＋ ${a2})·(x² ＋ ${b2}).`
      : `Από την 1η ομάδα βγάζουμε κοινό παράγοντα το x² και μένει (x ＋ ${a2}). Από τη 2η ομάδα βγάζουμε το ${b2} και μένει πάλι (x ＋ ${a2}). Τέλος, βγάζουμε κοινή παρένθεση το (x ＋ ${a2}) και παίρνουμε (x ＋ ${a2})·(x² ＋ ${b2}).`
  });

  // Q3: a·x + a·y + b·x + b·y = (x + y)(a + b)
  const s2 = seeds[2] ?? 2;
  const v3 = Q3_VARIANTS[s2 % Q3_VARIANTS.length];
  const a3 = v3.a + (Math.floor(s2 / 10) % 4);
  const b3 = v3.b + (Math.floor(s2 / 40) % 4);
  qList.push({
    id: 3,
    title: isEn ? 'Sum of Coefficients in Grouping' : 'Άθροισμα Συντελεστών Ομαδοποίησης',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Factor' : 'Παραγοντοποιήστε την παράσταση'}</span>
        <span className="font-mono font-bold">{`${a3}·x ＋ ${a3}·y ＋ ${b3}·x ＋ ${b3}·y`}</span>
        <span>{isEn ? 'into k · (x ＋ y). What is k?' : 'στη μορφή k · (x ＋ y). Πόσο είναι το k;'}</span>
      </span>
    ),
    type: 'input',
    correct: a3 + b3,
    tableData: [
      { label: isEn ? '1. Split into 2 groups' : '1. Χωρισμός σε 2 ομάδες', details: <span>{`(${a3}·x ＋ ${a3}·y) ＋ (${b3}·x ＋ ${b3}·y)`}</span> },
      { label: isEn ? '2. Common factor per group' : '2. Κοινός παράγοντας ανά ομάδα', details: <span>{`${a3}·(x ＋ y) ＋ ${b3}·(x ＋ y)`}</span> },
      { label: isEn ? '3. Factor out (x ＋ y)' : '3. Εξαγωγή του (x ＋ y)', details: <span>{`(${a3} ＋ ${b3})·(x ＋ y) ＝ ${a3 + b3}·(x ＋ y)`}</span> }
    ],
    explanation: isEn
      ? `First pair gives ${a3}·(x ＋ y) and second pair gives ${b3}·(x ＋ y). Combining the coefficients of the common parenthesis (x ＋ y) gives (${a3} ＋ ${b3})·(x ＋ y) ＝ ${a3 + b3}·(x ＋ y), so k ＝ ${a3 + b3}.`
      : `Από το 1ο ζεύγος βγάζουμε το ${a3} και παίρνουμε ${a3}·(x ＋ y), ενώ από το 2ο ζεύγος βγάζουμε το ${b3} και παίρνουμε ${b3}·(x ＋ y). Βγάζοντας κοινή παρένθεση το (x ＋ y) έχουμε (${a3} ＋ ${b3})·(x ＋ y) ＝ ${a3 + b3}·(x ＋ y), άρα k ＝ ${a3 + b3}.`
  });

  // Q4: x³ + a·x² - b·x - a·b = (x + a)(x² - b)
  const s3 = seeds[3] ?? 3;
  const v4 = Q4_VARIANTS[s3 % Q4_VARIANTS.length];
  const a4 = v4.a + (Math.floor(s3 / 10) % 4);
  const absB4 = Math.abs(v4.b) + (Math.floor(s3 / 40) % 3);
  const q4Correct = `${a4}|-${absB4}`;
  const q4Distractors = [`${a4}|${absB4}`, `${-a4}|-${absB4}`, `${-a4}|${absB4}`, `${a4}|-${absB4 + 1}`];
  qList.push({
    id: 4,
    title: isEn ? 'Grouping with Negative Second Pair' : 'Ομαδοποίηση με Αρνητική 2η Ομάδα',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Factor by grouping:' : 'Παραγοντοποιήστε με ομαδοποίηση:'}</span>
        <span className="font-mono font-bold">
          <Pow base="x" exp="3" /> ＋ {a4}·<Pow base="x" exp="2" /> － {absB4}·x － {a4 * absB4}
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q4Correct,
    options: buildFourUniqueOptions(q4Correct, q4Distractors, s3),
    renderOption: (opt) => {
      const [aa, bb] = opt.split('|').map(Number);
      return (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span className="whitespace-nowrap">{`(x ${formatMidSigned(aa)})`}</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>(</span><Pow base="x" exp="2" /><span>{`${formatMidSigned(bb)})`}</span>
          </span>
        </span>
      );
    },
    tableData: [
      { label: isEn ? '1. Split into 2 groups' : '1. Χωρισμός σε 2 ομάδες', details: <span>(<Pow base="x" exp="3" /> ＋ {a4}·<Pow base="x" exp="2" />) － ({absB4}·x ＋ {a4 * absB4})</span> },
      { label: isEn ? '2. Factor out x² and －' : '2. Εξαγωγή x² και －', details: <span><Pow base="x" exp="2" />·(x ＋ {a4}) － {absB4}·(x ＋ {a4})</span> },
      { label: isEn ? '3. Factor out (x ＋ a)' : '3. Εξαγωγή κοινής παρένθεσης', details: <span>(x ＋ {a4}) · (<Pow base="x" exp="2" /> － {absB4})</span> }
    ],
    explanation: isEn
      ? `In the second group (－${absB4}x － ${a4 * absB4}), notice the minus sign in front of both terms. We factor out －${absB4} so the signs flip inside parentheses and we get (x ＋ ${a4}), matching the first group.`
      : `Στη 2η ομάδα (－${absB4}x － ${a4 * absB4}) και οι δύο όροι είναι αρνητικοί. Βγάζουμε κοινό παράγοντα το －${absB4} ώστε να αλλάξουν τα πρόσημα μέσα στην παρένθεση και να γίνει (x ＋ ${a4}), ίδια με την 1η ομάδα.`
  });

  // Q5: x³ - a·x² + b·x - a·b = (x - a)(x² + b)
  const s4 = seeds[4] ?? 4;
  const v5 = Q5_VARIANTS[s4 % Q5_VARIANTS.length];
  const absA5 = Math.abs(v5.a) + (Math.floor(s4 / 10) % 4);
  const b5 = v5.b + (Math.floor(s4 / 40) % 4);
  qList.push({
    id: 5,
    title: isEn ? 'Finding Missing Term in Grouping' : 'Εύρεση Όρου στην Ομαδοποίηση',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'If' : 'Αν ισχύει'}</span>
        <span className="font-mono font-bold">
          <Pow base="x" exp="3" /> － {absA5}·<Pow base="x" exp="2" /> ＋ {b5}·x － {absA5 * b5} ＝ (x ＋ k) · (<Pow base="x" exp="2" /> ＋ {b5})
        </span>
        <span>{isEn ? ', find k.' : ', βρείτε το k.'}</span>
      </span>
    ),
    type: 'input',
    correct: -absA5,
    tableData: [
      { label: isEn ? '1. Split into 2 groups' : '1. Χωρισμός σε 2 ομάδες', details: <span>(<Pow base="x" exp="3" /> － {absA5}·<Pow base="x" exp="2" />) ＋ ({b5}·x － {absA5 * b5})</span> },
      { label: isEn ? '2. Common factor per group' : '2. Κοινός παράγοντας ανά ομάδα', details: <span><Pow base="x" exp="2" />·(x － {absA5}) ＋ {b5}·(x － {absA5})</span> },
      { label: isEn ? '3. Compare with (x ＋ k)' : '3. Σύγκριση με (x ＋ k)', details: <span>(x － {absA5})·(<Pow base="x" exp="2" /> ＋ {b5}) ➔ k ＝ －{absA5}</span> }
    ],
    explanation: isEn
      ? `Factoring out x² from the first pair and ＋${b5} from the second pair gives the common parenthesis (x － ${absA5}). Comparing (x － ${absA5}) with (x ＋ k) yields k ＝ －${absA5}.`
      : `Βγάζοντας x² από την 1η ομάδα και ＋${b5} από τη 2η, προκύπτει κοινή παρένθεση (x － ${absA5}). Συγκρίνοντας το (x － ${absA5}) με το (x ＋ k) βρίσκουμε k ＝ －${absA5}.`
  });

  // Q6: Rearranging: x³ + b·x + a·x² + a·b
  const s5 = seeds[5] ?? 5;
  const v6 = Q6_VARIANTS[s5 % Q6_VARIANTS.length];
  const a6 = v6.a + (Math.floor(s5 / 10) % 4);
  const b6 = v6.b + (Math.floor(s5 / 40) % 4);
  const q6Correct = `${a6}|${b6}`;
  const q6Distractors = [`${-a6}|${b6}`, `${a6}|${-b6}`, `${a6 + 1}|${b6}`, `${a6}|${b6 + 2}`];
  qList.push({
    id: 6,
    title: isEn ? 'Grouping with Rearrangement' : 'Ομαδοποίηση με Αναδιάταξη Όρων',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Rearrange and factor:' : 'Αναδιατάξτε και παραγοντοποιήστε:'}</span>
        <span className="font-mono font-bold">
          <Pow base="x" exp="3" /> ＋ {b6}·x ＋ {a6}·<Pow base="x" exp="2" /> ＋ {a6 * b6}
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q6Correct,
    options: buildFourUniqueOptions(q6Correct, q6Distractors, s5),
    renderOption: (opt) => {
      const [aa, bb] = opt.split('|').map(Number);
      return (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span className="whitespace-nowrap">{`(x ${formatMidSigned(aa)})`}</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>(</span><Pow base="x" exp="2" /><span>{`${formatMidSigned(bb)})`}</span>
          </span>
        </span>
      );
    },
    tableData: [
      { label: isEn ? '1. Swap 2nd & 3rd terms' : '1. Αναδιάταξη (2ος ↔ 3ος)', details: <span>(<Pow base="x" exp="3" /> ＋ {a6}·<Pow base="x" exp="2" />) ＋ ({b6}·x ＋ {a6 * b6})</span> },
      { label: isEn ? '2. Common factor per group' : '2. Κοινός παράγοντας ανά ομάδα', details: <span><Pow base="x" exp="2" />·(x ＋ {a6}) ＋ {b6}·(x ＋ {a6})</span> },
      { label: isEn ? '3. Factor out (x ＋ a)' : '3. Εξαγωγή κοινής παρένθεσης', details: <span>(x ＋ {a6}) · (<Pow base="x" exp="2" /> ＋ {b6})</span> }
    ],
    explanation: isEn
      ? `The adjacent pairs don't immediately reveal matching factors, so we reorder to put x³ with ${a6}x² and ${b6}x with ${a6 * b6}. Then factoring each pair yields (x ＋ ${a6})·(x² ＋ ${b6}).`
      : `Αν ομαδοποιήσουμε απευθείας (1ος, 2ος) και (3ος, 4ος), δεν βγαίνει ίδια παρένθεση. Αλλάζουμε σειρά στον 2ο και 3ο όρο, ομαδοποιούμε x³ ＋ ${a6}x² και ${b6}x ＋ ${a6 * b6}, και παίρνουμε κοινή παρένθεση (x ＋ ${a6}).`
  });

  // Q7: Evaluate factored form
  const s6 = seeds[6] ?? 6;
  const v7 = Q7_VARIANTS[s6 % Q7_VARIANTS.length];
  const x7 = v7.x + (Math.floor(s6 / 10) % 2);
  const ans7 = (x7 + v7.a) * (x7 * x7 + v7.b);
  qList.push({
    id: 7,
    title: isEn ? 'Evaluating by Grouping' : 'Αριθμητική Τιμή με Ομαδοποίηση',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Factor by grouping and evaluate' : 'Παραγοντοποιήστε με ομαδοποίηση και βρείτε την τιμή της'}</span>
        <span className="font-mono font-bold">
          <Pow base="x" exp="3" /> ＋ {v7.a}·<Pow base="x" exp="2" /> ＋ {v7.b}·x ＋ {v7.a * v7.b}
        </span>
        <span>{isEn ? `at x ＝ ${x7}.` : `όταν x ＝ ${x7}.`}</span>
      </span>
    ),
    type: 'input',
    correct: ans7,
    tableData: [
      { label: isEn ? '1. Group & factor pairs' : '1. Ομαδοποίηση & εξαγωγή', details: <span><Pow base="x" exp="2" />·(x ＋ {v7.a}) ＋ {v7.b}·(x ＋ {v7.a})</span> },
      { label: isEn ? '2. Factored form' : '2. Παραγοντοποιημένη μορφή', details: <span>(x ＋ {v7.a}) · (<Pow base="x" exp="2" /> ＋ {v7.b})</span> },
      { label: isEn ? `3. Substitute x ＝ ${x7}` : `3. Αντικατάσταση x ＝ ${x7}`, details: <span>({x7} ＋ {v7.a}) · ({x7}² ＋ {v7.b}) ＝ {x7 + v7.a} · {x7 * x7 + v7.b} ＝ {ans7}</span> }
    ],
    explanation: isEn
      ? `First factor into (x ＋ ${v7.a})·(x² ＋ ${v7.b}). Then plug in x ＝ ${x7}: (${x7 + v7.a})·(${x7 * x7 + v7.b}) ＝ ${ans7}.`
      : `Πρώτα παραγοντοποιούμε σε (x ＋ ${v7.a})·(x² ＋ ${v7.b}). Μετά αντικαθιστούμε x ＝ ${x7} και υπολογίζουμε (${x7 + v7.a})·(${x7 * x7 + v7.b}) ＝ ${ans7}, πολύ πιο γρήγορα από το να υπολογίζαμε το x³.`
  });

  // Q8: 2·x³ + 2·a·x² + b·x + a·b = (x + a)(2·x² + b)
  const s7 = seeds[7] ?? 7;
  const v8 = Q8_VARIANTS[s7 % Q8_VARIANTS.length];
  const a8 = v8.a + (Math.floor(s7 / 10) % 4);
  const b8 = v8.b + (Math.floor(s7 / 40) % 3);
  const q8Correct = `${a8}|${b8}`;
  const q8Distractors = [`${-a8}|${b8}`, `${a8}|${-b8}`, `${a8 + 1}|${b8}`, `${b8}|${a8}`];
  qList.push({
    id: 8,
    title: isEn ? 'Grouping with Coefficient 2' : 'Ομαδοποίηση με Συντελεστή 2',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Factor by grouping:' : 'Παραγοντοποιήστε με ομαδοποίηση:'}</span>
        <span className="font-mono font-bold">
          2·<Pow base="x" exp="3" /> ＋ {2 * a8}·<Pow base="x" exp="2" /> ＋ {b8}·x ＋ {a8 * b8}
        </span>
      </span>
    ),
    type: 'mcq',
    correct: q8Correct,
    options: buildFourUniqueOptions(q8Correct, q8Distractors, s7),
    renderOption: (opt) => {
      const [aa, bb] = opt.split('|').map(Number);
      return (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span className="whitespace-nowrap">{`(x ${formatMidSigned(aa)})`}</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span>(2·</span><Pow base="x" exp="2" /><span>{`${formatMidSigned(bb)})`}</span>
          </span>
        </span>
      );
    },
    tableData: [
      { label: isEn ? '1. Split into 2 groups' : '1. Χωρισμός σε 2 ομάδες', details: <span>(2·<Pow base="x" exp="3" /> ＋ {2 * a8}·<Pow base="x" exp="2" />) ＋ ({b8}·x ＋ {a8 * b8})</span> },
      { label: isEn ? '2. Common factor per group' : '2. Κοινός παράγοντας ανά ομάδα', details: <span>2·<Pow base="x" exp="2" />·(x ＋ {a8}) ＋ {b8}·(x ＋ {a8})</span> },
      { label: isEn ? '3. Factor out (x ＋ a)' : '3. Εξαγωγή κοινής παρένθεσης', details: <span>(x ＋ {a8}) · (2·<Pow base="x" exp="2" /> ＋ {b8})</span> }
    ],
    explanation: isEn
      ? `From the first pair (2x³ ＋ ${2 * a8}x²), both the number 2 and x² are common factors, leaving (x ＋ ${a8}). From the second pair we factor out ${b8}, also leaving (x ＋ ${a8}). Thus (x ＋ ${a8})·(2x² ＋ ${b8}).`
      : `Από την 1η ομάδα (2x³ ＋ ${2 * a8}x²) είναι κοινός παράγοντας και ο αριθμός 2 και το x², άρα βγάζουμε 2x² και μένει (x ＋ ${a8}). Από τη 2η ομάδα βγάζουμε το ${b8} και μένει πάλι (x ＋ ${a8}). Τέλος, εξάγουμε το (x ＋ ${a8}) και παίρνουμε (x ＋ ${a8})·(2x² ＋ ${b8}).`
  });

  // Q9: Problem - Rectangle dimensions from E(x) = x³ + a·x² + b·x + a·b
  const s8 = seeds[8] ?? 8;
  const v9 = Q9_VARIANTS[s8 % Q9_VARIANTS.length];
  const a9 = v9.a + (Math.floor(s8 / 10) % 4);
  const b9 = v9.b + (Math.floor(s8 / 40) % 3);
  qList.push({
    id: 9,
    title: isEn ? 'Rectangle Dimension Problem' : 'Πρόβλημα Διάστασης Ορθογωνίου',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'A rectangle has area' : 'Ένα ορθογώνιο έχει εμβαδόν'}</span>
        <span className="font-mono font-bold">
          E(x) ＝ <Pow base="x" exp="3" /> ＋ {a9}·<Pow base="x" exp="2" /> ＋ {b9}·x ＋ {a9 * b9}
        </span>
        <span>{isEn ? `and width (x ＋ ${a9}). Find its length at x ＝ 2.` : `και πλάτος (x ＋ ${a9}). Βρείτε το μήκος του όταν x ＝ 2.`}</span>
      </span>
    ),
    type: 'input',
    correct: 4 + b9,
    tableData: [
      { label: isEn ? '1. Group E(x)' : '1. Ομαδοποίηση E(x)', details: <span><Pow base="x" exp="2" />·(x ＋ {a9}) ＋ {b9}·(x ＋ {a9})</span> },
      { label: isEn ? '2. Find length (Area / Width)' : '2. Εύρεση μήκους', details: <span>E(x) ＝ (x ＋ {a9}) · (<Pow base="x" exp="2" /> ＋ {b9}) ➔ L(x) ＝ <Pow base="x" exp="2" /> ＋ {b9}</span> },
      { label: isEn ? '3. Substitute x ＝ 2' : '3. Αντικατάσταση x ＝ 2', details: <span>L(2) ＝ <Pow base="2" exp="2" /> ＋ {b9} ＝ 4 ＋ {b9} ＝ {4 + b9}</span> }
    ],
    explanation: isEn
      ? `Since Area ＝ Width × Length and E(x) ＝ (x ＋ ${a9})·(x² ＋ ${b9}), the length is L(x) ＝ x² ＋ ${b9}. For x ＝ 2, we get 2² ＋ ${b9} ＝ 4 ＋ ${b9} ＝ ${4 + b9}.`
      : `Επειδή Εμβαδόν ＝ Πλάτος × Μήκος και με ομαδοποίηση βρίσκουμε E(x) ＝ (x ＋ ${a9})·(x² ＋ ${b9}), το μήκος είναι x² ＋ ${b9}. Για x ＝ 2 υπολογίζουμε 2² ＋ ${b9} ＝ 4 ＋ ${b9} ＝ ${4 + b9}.`
  });

  // Q10: Problem - Fast mental calculation via grouping
  const s9 = seeds[9] ?? 9;
  const v10 = Q10_VARIANTS[s9 % Q10_VARIANTS.length];
  const x10 = v10.x + (Math.floor(s9 / 10) % 2);
  const ans10 = (x10 + v10.a) * (x10 * x10 + v10.b);
  qList.push({
    id: 10,
    title: isEn ? 'Polynomial Grouping Evaluation' : 'Πρόβλημα Αποτίμησης με Ομαδοποίηση',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span>{isEn ? 'Find the value of' : 'Βρείτε την τιμή της παράστασης'}</span>
        <span className="font-mono font-bold">
          P(x) ＝ <Pow base="x" exp="3" /> ＋ {v10.a}·<Pow base="x" exp="2" /> ＋ {v10.b}·x ＋ {v10.a * v10.b}
        </span>
        <span>{isEn ? `for x ＝ ${x10} using grouping.` : `για x ＝ ${x10} χρησιμοποιώντας ομαδοποίηση.`}</span>
      </span>
    ),
    type: 'input',
    correct: ans10,
    tableData: [
      { label: isEn ? '1. Group pairs' : '1. Ομαδοποίηση ζευγών', details: <span><Pow base="x" exp="2" />·(x ＋ {v10.a}) ＋ {v10.b}·(x ＋ {v10.a})</span> },
      { label: isEn ? '2. Factored P(x)' : '2. Παραγοντοποιημένο P(x)', details: <span>P(x) ＝ (x ＋ {v10.a}) · (<Pow base="x" exp="2" /> ＋ {v10.b})</span> },
      { label: isEn ? `3. Substitute x ＝ ${x10}` : `3. Αντικατάσταση x ＝ ${x10}`, details: <span>P({x10}) ＝ ({x10} ＋ {v10.a}) · ({x10}² ＋ {v10.b}) ＝ {x10 + v10.a} · {x10 * x10 + v10.b} ＝ {ans10}</span> }
    ],
    explanation: isEn
      ? `Grouping turns P(x) into (x ＋ ${v10.a})·(x² ＋ ${v10.b}). Substituting x ＝ ${x10} yields (${x10 + v10.a})·(${x10 * x10 + v10.b}) ＝ ${ans10}.`
      : `Με ομαδοποίηση το P(x) γράφεται (x ＋ ${v10.a})·(x² ＋ ${v10.b}). Αντικαθιστώντας x ＝ ${x10} έχουμε (${x10} ＋ ${v10.a})·(${x10 * x10} ＋ ${v10.b}) ＝ ${x10 + v10.a}·${x10 * x10 + v10.b} ＝ ${ans10}.`
  });

  return qList;
}

export default function OmadopoiisiExercises() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/18-omadopoiisi-ask`;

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
          { '@type': 'ListItem', position: 3, name: t.breadcrumbChapter, item: `${baseUrl}/g-gymnasiou/18-omadopoiisi` },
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
      backUrl="/g-gymnasiou/18-omadopoiisi"
      backText={t.backNav}
      showAds={true}
      actionButton={
        <Link
          href="/g-gymnasiou/18-omadopoiisi"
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
                          {q.renderOption ? q.renderOption(q.correct) : q.correct}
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
