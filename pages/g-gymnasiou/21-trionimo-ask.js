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

const Frac = ({ num, den, small = false, className = '' }) => (
  <span className={`inline-flex items-center align-middle mx-0.5 sm:mx-1 font-mono shrink-0 max-w-full ${className}`}>
    <span className={`inline-flex flex-col items-stretch justify-center text-center leading-none ${small ? 'text-[0.8em]' : 'text-[0.86em]'}`}>
      <span className="px-1 pb-[2px] whitespace-nowrap">{num}</span>
      <span className="w-full border-t border-current block" />
      <span className="px-1 pt-[2px] whitespace-nowrap">{den}</span>
    </span>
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
    if (next % 10 === prev % 10) next = (next + 1 + randomInt(9)) % 100000;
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
  for (const cand of deterministicOrder(candidates, seed)) {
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
    if (node.type === Frac) return `(${extractPlainText(node.props.num)} / ${extractPlainText(node.props.den)})`;
    if (node.type === Pow) return `${extractPlainText(node.props.base)}^${extractPlainText(node.props.exp)}`;
    return extractPlainText(node.props?.children);
  }
  return '';
}

function fmtMid(val, suffix = '') {
  if (val < 0) return `－ ${Math.abs(val)}${suffix}`;
  return `＋ ${val}${suffix}`;
}

function fmtPair(b, g) {
  const sB = b >= 0 ? `＋ ${b}` : `－ ${Math.abs(b)}`;
  const sG = g >= 0 ? `＋ ${g}` : `－ ${Math.abs(g)}`;
  return `(x ${sB}) · (x ${sG})`;
}

const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Παραγοντοποίηση Τριωνύμου | Γ' Γυμνασίου",
    pageDesc: "Διαδραστικές ασκήσεις και προβλήματα στο τριώνυμο x² ＋ (β＋γ)x ＋ βγ για τη Γ' Γυμνασίου με δεξαμενές εκδοχών και αναλυτικές λύσεις.",
    backNav: "Θεωρία Κεφ. 19",
    navTheoryBtn: "ΘΕΩΡΙΑ",
    headerBadge: "ΑΣΚΗΣΕΙΣ • ΚΕΦΑΛΑΙΟ 19 • Γ' ΓΥΜΝΑΣΙΟΥ",
    headerTitle: "Παραγοντοποίηση Τριωνύμου",
    headerDesc: "10 δυναμικές ερωτήσεις και προβλήματα από δεξαμενές πολλαπλών εκδοχών. Απαντήστε και πατήστε «Έλεγχος».",
    btnNewSet: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    resultTitle: "Αποτέλεσμα:",
    feedbackHigh: "Εξαιρετική επίδοση! Κατανοείτε σε βάθος την παραγοντοποίηση τριωνύμου.",
    feedbackMid: "Πολύ καλή προσπάθεια! Μελετήστε τα αναλυτικά βήματα παρακάτω.",
    feedbackLow: "Χρειάζεται λίγη ακόμη εξάσκηση. Δείτε τη θεωρία και ξαναδοκιμάστε!",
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
    breadcrumbChapter: "Παραγοντοποίηση Τριωνύμου",
    breadcrumbExercises: "Ασκήσεις Τριωνύμου"
  },
  en: {
    pageTitle: "Exercises: Factoring Trinomials | Grade 9",
    pageDesc: "Interactive exercises on factoring trinomials x² ＋ (b＋c)x ＋ bc for Grade 9 with step-by-step solutions.",
    backNav: "Theory Ch. 19",
    navTheoryBtn: "THEORY",
    headerBadge: "EXERCISES • CHAPTER 19 • GRADE 9",
    headerTitle: "Factoring Trinomials",
    headerDesc: "10 dynamic questions drawn from multi-variant pools. Answer and click 'Check'.",
    btnNewSet: "NEW EXERCISES",
    resultTitle: "Result:",
    feedbackHigh: "Excellent work! You thoroughly understand factoring trinomials.",
    feedbackMid: "Good effort! Review the step-by-step operations below.",
    feedbackLow: "Needs more practice. Review the theory and try a new set!",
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
    breadcrumbChapter: "Factoring Trinomials",
    breadcrumbExercises: "Trinomial Exercises"
  }
};

const Q1_VARIANTS = [
  { isTrue: true, mode: 'posBoth' },
  { isTrue: false, mode: 'negProdSame' },
  { isTrue: true, mode: 'negBoth' },
  { isTrue: false, mode: 'wrongSum' },
  { isTrue: true, mode: 'oppSigns' },
  { isTrue: true, mode: 'verify' },
  { isTrue: false, mode: 'swapSigns' },
  { isTrue: true, mode: 'groupingLink' },
  { isTrue: false, mode: 'alwaysPos' },
  { isTrue: true, mode: 'zeroCase' }
];

function getQ1Explanation(v, isEn) {
  if (v.mode === 'posBoth') {
    return isEn
      ? 'True: In x² ＋ (b＋c)x ＋ bc ＝ (x＋b)(x＋c), the coefficient of x is S ＝ b ＋ c and the constant term is P ＝ b·c.'
      : 'Σωστό: Στο x² ＋ (β＋γ)x ＋ βγ ＝ (x＋β)(x＋γ), ο συντελεστής του x είναι το άθροισμα S ＝ β ＋ γ και ο σταθερός όρος το γινόμενο P ＝ β·γ.';
  }
  if (v.mode === 'negProdSame') {
    return isEn
      ? 'False: When P ＝ b·c is negative, the two numbers must have OPPOSITE signs (one positive, one negative), not both negative.'
      : 'Λάθος: Όταν το γινόμενο P ＝ β·γ είναι αρνητικό, οι δύο αριθμοί είναι ΕΤΕΡΟΣΗΜΟΙ (ένας ＋ και ένας －), όχι και οι δύο αρνητικοί.';
  }
  if (v.mode === 'negBoth') {
    return isEn
      ? 'True: Two negative numbers have a positive product and a negative sum, e.g. (x － 2)(x － 3) ＝ x² － 5x ＋ 6.'
      : 'Σωστό: Δύο αρνητικοί αριθμοί έχουν θετικό γινόμενο και αρνητικό άθροισμα, π.χ. (x － 2)(x － 3) ＝ x² － 5x ＋ 6.';
  }
  if (v.mode === 'wrongSum') {
    return isEn
      ? 'False: Expanding (x ＋ b)(x ＋ c) gives x² ＋ (b ＋ c)x ＋ bc, so the middle coefficient is the sum, not the difference.'
      : 'Λάθος: Αναπτύσσοντας το (x ＋ β)(x ＋ γ) παίρνουμε x² ＋ (β ＋ γ)x ＋ βγ, άρα ο μεσαίος συντελεστής είναι το άθροισμα και όχι η διαφορά.';
  }
  if (v.mode === 'oppSigns') {
    return isEn
      ? 'True: Opposite signs give P ＜ 0, and the factor with larger absolute value determines the sign of S.'
      : 'Σωστό: Τα ετερόσημα δίνουν P ＜ 0, ενώ το πρόσημο του αθροίσματος S το παίρνει ο αριθμός με τη μεγαλύτερη απόλυτη τιμή.';
  }
  if (v.mode === 'verify') {
    return isEn
      ? 'True: Multiplying out (x ＋ b)(x ＋ c) always serves as a quick check for trinomial factorization.'
      : 'Σωστό: Ο πολλαπλασιασμός των παρενθέσεων (x ＋ β)(x ＋ γ) αποτελεί πάντα τον πιο σίγουρο έλεγχο.';
  }
  if (v.mode === 'swapSigns') {
    return isEn
      ? 'False: Swapping the signs of b and c changes the sum S ＝ b ＋ c to －S, so it does not match the original trinomial.'
      : 'Λάθος: Αν αλλάξουμε τα πρόσημα και στους δύο αριθμούς, αλλάζει το άθροισμα S σε －S, οπότε δεν βγαίνει το αρχικό τριώνυμο.';
  }
  if (v.mode === 'groupingLink') {
    return isEn
      ? 'True: Splitting (b＋c)x into bx ＋ cx turns the trinomial into a 4-term expression factored by grouping.'
      : 'Σωστό: Σπάζοντας το (β＋γ)x σε βx ＋ γx, το τριώνυμο γίνεται τετραώνυμο και παραγοντοποιείται με ομαδοποίηση.';
  }
  if (v.mode === 'alwaysPos') {
    return isEn
      ? 'False: A trinomial x² ＋ Sx ＋ P can have a negative constant term P (e.g. x² － 2x － 15).'
      : 'Λάθος: Ένα τριώνυμο x² ＋ Sx ＋ P μπορεί να έχει αρνητικό σταθερό όρο P (π.χ. x² － 2x － 15).';
  }
  return isEn
    ? 'True: If one of b or c is 0, the product P ＝ 0 and the trinomial reduces to x(x ＋ other).'
    : 'Σωστό: Αν ένα από τα β, γ είναι 0, τότε P ＝ 0 και βγάζουμε κοινό παράγοντα το x.';
}

const Q2_VARIANTS = [{ b: 2, g: 3 }, { b: 3, g: 4 }, { b: 2, g: 5 }, { b: 4, g: 5 }, { b: 1, g: 6 }, { b: 3, g: 5 }, { b: 2, g: 7 }, { b: 4, g: 6 }, { b: 3, g: 6 }, { b: 2, g: 4 }];
const Q3_VARIANTS = [{ b: -2, g: -3 }, { b: -3, g: -4 }, { b: -2, g: -5 }, { b: -4, g: -5 }, { b: -1, g: -6 }, { b: -3, g: -5 }, { b: -2, g: -7 }, { b: -4, g: -6 }, { b: -3, g: -6 }, { b: -2, g: -4 }];
const Q4_VARIANTS = [{ b: -5, g: 2 }, { b: -6, g: 3 }, { b: -7, g: 2 }, { b: -5, g: 3 }, { b: -8, g: 3 }, { b: -6, g: 2 }, { b: -9, g: 4 }, { b: -7, g: 4 }, { b: -8, g: 2 }, { b: -5, g: 4 }];
const Q5_VARIANTS = [{ b: 5, g: -2 }, { b: 6, g: -3 }, { b: 7, g: -2 }, { b: 5, g: -3 }, { b: 8, g: -3 }, { b: 6, g: -2 }, { b: 9, g: -4 }, { b: 7, g: -4 }, { b: 8, g: -2 }, { b: 5, g: -4 }];
const Q6_VARIANTS = [{ b: 2, g: 4 }, { b: 3, g: 5 }, { b: 1, g: 7 }, { b: 4, g: 6 }, { b: 2, g: 6 }, { b: 3, g: 7 }, { b: 5, g: 6 }, { b: 2, g: 8 }, { b: 3, g: 4 }, { b: 4, g: 7 }];
const Q7_VARIANTS = [{ b: 2, g: 5 }, { b: 3, g: 4 }, { b: -2, g: 5 }, { b: -3, g: 6 }, { b: 4, g: 5 }, { b: 1, g: 8 }, { b: -4, g: 7 }, { b: 3, g: 5 }, { b: 2, g: 6 }, { b: -2, g: 7 }];
const Q8_VARIANTS = [{ b: 2, g: 3, x: 5 }, { b: 3, g: 4, x: 4 }, { b: 1, g: 5, x: 6 }, { b: 2, g: 5, x: 3 }, { b: 4, g: 5, x: 2 }, { b: 3, g: 5, x: 4 }, { b: 2, g: 6, x: 3 }, { b: 1, g: 4, x: 7 }, { b: 3, g: 6, x: 2 }, { b: 2, g: 4, x: 5 }];
const Q9_VARIANTS = [{ b: 3, g: 5 }, { b: 2, g: 6 }, { b: 4, g: 7 }, { b: 1, g: 8 }, { b: 3, g: 6 }, { b: 2, g: 5 }, { b: 4, g: 6 }, { b: 5, g: 7 }, { b: 3, g: 4 }, { b: 2, g: 7 }];
const Q10_VARIANTS = [{ b: 2, g: 4, x: 5 }, { b: 3, g: 5, x: 4 }, { b: 1, g: 6, x: 5 }, { b: 2, g: 5, x: 6 }, { b: 3, g: 4, x: 5 }, { b: 2, g: 3, x: 7 }, { b: 4, g: 5, x: 3 }, { b: 1, g: 5, x: 6 }, { b: 3, g: 6, x: 4 }, { b: 2, g: 6, x: 5 }];

function buildQuestionsFromSeeds(seeds, isEn, t) {
  const qList = [];

  // Q1: T/F
  const s0 = seeds[0] ?? 0;
  const v1 = Q1_VARIANTS[s0 % Q1_VARIANTS.length];
  qList.push({
    id: 1,
    title: isEn ? 'Trinomial Factoring Rules' : 'Κανόνες Παραγοντοποίησης Τριωνύμου',
    prompt: v1.isTrue
      ? (isEn ? 'In x² ＋ (b＋c)x ＋ bc ＝ (x＋b)(x＋c), the sum of b and c equals the coefficient of x.' : 'Στο x² ＋ (β＋γ)x ＋ βγ ＝ (x＋β)(x＋γ), το άθροισμα β＋γ είναι ο συντελεστής του x.')
      : (isEn ? 'If the constant term P ＝ b·c is negative, both b and c must be negative.' : 'Αν ο σταθερός όρος P ＝ β·γ είναι αρνητικός, τότε και οι δύο αριθμοί β και γ είναι αρνητικοί.'),
    type: 'tf',
    correct: v1.isTrue ? t.trueLabel : t.falseLabel,
    options: [t.trueLabel, t.falseLabel],
    explanation: getQ1Explanation(v1, isEn)
  });

  // Q2: Both positive MCQ
  const s1 = seeds[1] ?? 1;
  const v2 = Q2_VARIANTS[s1 % Q2_VARIANTS.length];
  const b2 = v2.b + (Math.floor(s1 / 10) % 3);
  const g2 = v2.g + (Math.floor(s1 / 30) % 3);
  const q2Correct = `${b2}|${g2}`;
  const q2Distractors = [`${-b2}|${-g2}`, `${b2}|${-g2}`, `${b2 + 1}|${g2}`, `${b2}|${g2 + 1}`];
  qList.push({
    id: 2,
    title: isEn ? 'Positive Trinomial' : 'Τριώνυμο με Θετικούς Όρους',
    prompt: <span className="font-mono font-bold"><Pow base="x" exp="2" /> {fmtMid(b2 + g2, '·x')} {fmtMid(b2 * g2)}</span>,
    type: 'mcq',
    correct: q2Correct,
    options: buildFourUniqueOptions(q2Correct, q2Distractors, s1),
    renderOption: (opt) => { const [bb, gg] = opt.split('|').map(Number); return <span>{fmtPair(bb, gg)}</span>; },
    tableData: [
      { label: isEn ? '1. Target sum & product' : '1. Ζητούμενα S, P', details: <span>S ＝ {b2 + g2}, P ＝ {b2 * g2} (P ＞ 0, S ＞ 0 ➔ {isEn ? 'both positive' : 'ομόσημοι ＋'})</span> },
      { label: isEn ? '2. Split middle term' : '2. Σπάσιμο μεσαίου όρου', details: <span><Pow base="x" exp="2" /> ＋ {b2}x ＋ {g2}x ＋ {b2 * g2}</span> },
      { label: isEn ? '3. Factor by grouping' : '3. Ομαδοποίηση', details: <span>x(x ＋ {b2}) ＋ {g2}(x ＋ {b2}) ＝ {fmtPair(b2, g2)}</span> }
    ],
    explanation: isEn
      ? `We need two positive numbers with sum ${b2 + g2} and product ${b2 * g2}: they are ${b2} and ${g2}, giving ${fmtPair(b2, g2)}.`
      : `Ψάχνουμε δύο θετικούς αριθμούς με άθροισμα ${b2 + g2} και γινόμενο ${b2 * g2}: είναι το ${b2} και το ${g2}, άρα ${fmtPair(b2, g2)}.`
  });

  // Q3: Both negative MCQ
  const s2 = seeds[2] ?? 2;
  const v3 = Q3_VARIANTS[s2 % Q3_VARIANTS.length];
  const q3Correct = `${v3.b}|${v3.g}`;
  const q3Distractors = [`${-v3.b}|${-v3.g}`, `${v3.b}|${-v3.g}`, `${-v3.b}|${v3.g}`, `${v3.b - 1}|${v3.g}`];
  qList.push({
    id: 3,
    title: isEn ? 'Negative Middle, Positive Constant' : 'Αρνητικό Άθροισμα & Θετικό Γινόμενο',
    prompt: <span className="font-mono font-bold"><Pow base="x" exp="2" /> {fmtMid(v3.b + v3.g, '·x')} {fmtMid(v3.b * v3.g)}</span>,
    type: 'mcq',
    correct: q3Correct,
    options: buildFourUniqueOptions(q3Correct, q3Distractors, s2),
    renderOption: (opt) => { const [bb, gg] = opt.split('|').map(Number); return <span>{fmtPair(bb, gg)}</span>; },
    tableData: [
      { label: isEn ? '1. Target sum & product' : '1. Ζητούμενα S, P', details: <span>S ＝ {v3.b + v3.g}, P ＝ {v3.b * v3.g} (P ＞ 0, S ＜ 0 ➔ {isEn ? 'both negative' : 'ομόσημοι －'})</span> },
      { label: isEn ? '2. Split middle term' : '2. Σπάσιμο μεσαίου όρου', details: <span><Pow base="x" exp="2" /> － {Math.abs(v3.b)}x － {Math.abs(v3.g)}x ＋ {v3.b * v3.g}</span> },
      { label: isEn ? '3. Factor by grouping' : '3. Ομαδοποίηση', details: <span>x(x － {Math.abs(v3.b)}) － {Math.abs(v3.g)}(x － {Math.abs(v3.b)}) ＝ {fmtPair(v3.b, v3.g)}</span> }
    ],
    explanation: isEn
      ? `Since P ＝ ${v3.b * v3.g} ＞ 0 and S ＝ ${v3.b + v3.g} ＜ 0, both numbers are negative: ${v3.b} and ${v3.g}.`
      : `Επειδή P ＝ ${v3.b * v3.g} ＞ 0 και S ＝ ${v3.b + v3.g} ＜ 0, και οι δύο αριθμοί είναι αρνητικοί: ${v3.b} και ${v3.g}.`
  });

  // Q4: Opposite signs (negative sum)
  const s3 = seeds[3] ?? 3;
  const v4 = Q4_VARIANTS[s3 % Q4_VARIANTS.length];
  const q4Correct = `${v4.b}|${v4.g}`;
  const q4Distractors = [`${-v4.b}|${-v4.g}`, `${v4.b}|${-v4.g}`, `${-v4.b}|${v4.g}`, `${v4.b - 1}|${v4.g}`];
  qList.push({
    id: 4,
    title: isEn ? 'Opposite Signs (S ＜ 0)' : 'Ετερόσημοι Αριθμοί (S ＜ 0)',
    prompt: <span className="font-mono font-bold"><Pow base="x" exp="2" /> {fmtMid(v4.b + v4.g, '·x')} {fmtMid(v4.b * v4.g)}</span>,
    type: 'mcq',
    correct: q4Correct,
    options: buildFourUniqueOptions(q4Correct, q4Distractors, s3),
    renderOption: (opt) => { const [bb, gg] = opt.split('|').map(Number); return <span>{fmtPair(bb, gg)}</span>; },
    tableData: [
      { label: isEn ? '1. Target sum & product' : '1. Ζητούμενα S, P', details: <span>S ＝ {v4.b + v4.g}, P ＝ {v4.b * v4.g} (P ＜ 0 ➔ {isEn ? 'opposite signs' : 'ετερόσημοι'})</span> },
      { label: isEn ? '2. Sign of larger magnitude' : '2. Πρόσημο μεγαλύτερου', details: <span>|β| ＞ |γ| ➔ β ＝ {v4.b}, γ ＝ ＋{v4.g}</span> },
      { label: isEn ? '3. Factored form' : '3. Παραγοντοποίηση', details: <span>{fmtPair(v4.b, v4.g)}</span> }
    ],
    explanation: isEn
      ? `Product P ＝ ${v4.b * v4.g} ＜ 0 means opposite signs; sum S ＝ ${v4.b + v4.g} ＜ 0 means the larger magnitude (${Math.abs(v4.b)}) is negative.`
      : `Το γινόμενο P ＝ ${v4.b * v4.g} ＜ 0 δείχνει ετερόσημους, και το άθροισμα S ＝ ${v4.b + v4.g} ＜ 0 δείχνει ότι ο μεγαλύτερος κατ' απόλυτη τιμή (${Math.abs(v4.b)}) είναι αρνητικός.`
  });

  // Q5: Opposite signs (positive sum)
  const s4 = seeds[4] ?? 4;
  const v5 = Q5_VARIANTS[s4 % Q5_VARIANTS.length];
  const q5Correct = `${v5.b}|${v5.g}`;
  const q5Distractors = [`${-v5.b}|${-v5.g}`, `${v5.b}|${-v5.g}`, `${-v5.b}|${v5.g}`, `${v5.b + 1}|${v5.g}`];
  qList.push({
    id: 5,
    title: isEn ? 'Opposite Signs (S ＞ 0)' : 'Ετερόσημοι Αριθμοί (S ＞ 0)',
    prompt: <span className="font-mono font-bold"><Pow base="x" exp="2" /> {fmtMid(v5.b + v5.g, '·x')} {fmtMid(v5.b * v5.g)}</span>,
    type: 'mcq',
    correct: q5Correct,
    options: buildFourUniqueOptions(q5Correct, q5Distractors, s4),
    renderOption: (opt) => { const [bb, gg] = opt.split('|').map(Number); return <span>{fmtPair(bb, gg)}</span>; },
    tableData: [
      { label: isEn ? '1. Target sum & product' : '1. Ζητούμενα S, P', details: <span>S ＝ {v5.b + v5.g}, P ＝ {v5.b * v5.g} (P ＜ 0 ➔ {isEn ? 'opposite signs' : 'ετερόσημοι'})</span> },
      { label: isEn ? '2. Sign of larger magnitude' : '2. Πρόσημο μεγαλύτερου', details: <span>|β| ＞ |γ| ➔ β ＝ ＋{v5.b}, γ ＝ {v5.g}</span> },
      { label: isEn ? '3. Factored form' : '3. Παραγοντοποίηση', details: <span>{fmtPair(v5.b, v5.g)}</span> }
    ],
    explanation: isEn
      ? `Product P ＝ ${v5.b * v5.g} ＜ 0 means opposite signs; sum S ＝ ${v5.b + v5.g} ＞ 0 means the larger magnitude (${v5.b}) is positive.`
      : `Το γινόμενο P ＝ ${v5.b * v5.g} ＜ 0 δείχνει ετερόσημους, και το άθροισμα S ＝ ${v5.b + v5.g} ＞ 0 δείχνει ότι ο μεγαλύτερος κατ' απόλυτη τιμή (${v5.b}) είναι θετικός.`
  });

  // Q6: Input missing coefficient S
  const s5 = seeds[5] ?? 5;
  const v6 = Q6_VARIANTS[s5 % Q6_VARIANTS.length];
  qList.push({
    id: 6,
    title: isEn ? 'Find Sum Coefficient S' : 'Εύρεση Συντελεστή S',
    prompt: (
      <span>
        {isEn ? 'If ' : 'Αν '} <span className="font-mono font-bold"><Pow base="x" exp="2" /> ＋ S·x ＋ {v6.b * v6.g} ＝ {fmtPair(v6.b, v6.g)}</span> {isEn ? ', find S.' : ', βρείτε το S.'}
      </span>
    ),
    type: 'input',
    correct: v6.b + v6.g,
    tableData: [
      { label: isEn ? '1. Expand product' : '1. Ανάπτυγμα γινομένου', details: <span>(x ＋ {v6.b})(x ＋ {v6.g}) ＝ <Pow base="x" exp="2" /> ＋ ({v6.b} ＋ {v6.g})x ＋ {v6.b * v6.g}</span> },
      { label: isEn ? '2. Match x coefficient' : '2. Εξίσωση συντελεστή x', details: <span>S ＝ {v6.b} ＋ {v6.g} ＝ {v6.b + v6.g}</span> }
    ],
    explanation: isEn
      ? `Expanding (x ＋ ${v6.b})(x ＋ ${v6.g}) shows that S ＝ ${v6.b} ＋ ${v6.g} ＝ ${v6.b + v6.g}.`
      : `Αναπτύσσοντας το (x ＋ ${v6.b})(x ＋ ${v6.g}) βλέπουμε ότι S ＝ ${v6.b} ＋ ${v6.g} ＝ ${v6.b + v6.g}.`
  });

  // Q7: Input missing constant P
  const s6 = seeds[6] ?? 6;
  const v7 = Q7_VARIANTS[s6 % Q7_VARIANTS.length];
  qList.push({
    id: 7,
    title: isEn ? 'Find Constant Term P' : 'Εύρεση Σταθερού Όρου P',
    prompt: (
      <span>
        {isEn ? 'If ' : 'Αν '} <span className="font-mono font-bold"><Pow base="x" exp="2" /> {fmtMid(v7.b + v7.g, '·x')} ＋ P ＝ {fmtPair(v7.b, v7.g)}</span> {isEn ? ', find P.' : ', βρείτε το P.'}
      </span>
    ),
    type: 'input',
    correct: v7.b * v7.g,
    tableData: [
      { label: isEn ? '1. Expand product' : '1. Ανάπτυγμα γινομένου', details: <span>{fmtPair(v7.b, v7.g)} ＝ <Pow base="x" exp="2" /> {fmtMid(v7.b + v7.g, '·x')} ＋ ({v7.b})·({v7.g})</span> },
      { label: isEn ? '2. Match constant term' : '2. Εξίσωση σταθερού όρου', details: <span>P ＝ ({v7.b}) · ({v7.g}) ＝ {v7.b * v7.g}</span> }
    ],
    explanation: isEn
      ? `The constant term P is the product of the two numbers: (${v7.b})·(${v7.g}) ＝ ${v7.b * v7.g}.`
      : `Ο σταθερός όρος P είναι το γινόμενο των δύο αριθμών: (${v7.b})·(${v7.g}) ＝ ${v7.b * v7.g}.`
  });

  // Q8: Input evaluate trinomial
  const s7 = seeds[7] ?? 7;
  const v8 = Q8_VARIANTS[s7 % Q8_VARIANTS.length];
  const ans8 = (v8.x + v8.b) * (v8.x + v8.g);
  qList.push({
    id: 8,
    title: isEn ? 'Evaluate Using Factors' : 'Υπολογισμός Τιμής με Παραγοντοποίηση',
    prompt: (
      <span>
        {isEn ? 'Factor and evaluate ' : 'Παραγοντοποιήστε και βρείτε την τιμή της '}
        <span className="font-mono font-bold"><Pow base="x" exp="2" /> {fmtMid(v8.b + v8.g, '·x')} {fmtMid(v8.b * v8.g)}</span>
        {isEn ? ` at x ＝ ${v8.x}.` : ` για x ＝ ${v8.x}.`}
      </span>
    ),
    type: 'input',
    correct: ans8,
    tableData: [
      { label: isEn ? '1. Factor trinomial' : '1. Παραγοντοποίηση', details: <span>{fmtPair(v8.b, v8.g)}</span> },
      { label: isEn ? `2. Substitute x ＝ ${v8.x}` : `2. Αντικατάσταση x ＝ ${v8.x}`, details: <span>({v8.x + v8.b}) · ({v8.x + v8.g})</span> },
      { label: isEn ? '3. Multiply' : '3. Αποτέλεσμα', details: <span>{ans8}</span> }
    ],
    explanation: isEn
      ? `Factoring gives ${fmtPair(v8.b, v8.g)}. For x ＝ ${v8.x}, (${v8.x + v8.b})·(${v8.x + v8.g}) ＝ ${ans8}.`
      : `Με παραγοντοποίηση έχουμε ${fmtPair(v8.b, v8.g)}. Για x ＝ ${v8.x}, υπολογίζουμε (${v8.x + v8.b})·(${v8.x + v8.g}) ＝ ${ans8}.`
  });

  // Q9: MCQ rectangle side from area
  const s8 = seeds[8] ?? 8;
  const v9 = Q9_VARIANTS[s8 % Q9_VARIANTS.length];
  const q9Correct = `${v9.g}`;
  const q9Distractors = [`${v9.b}`, `${v9.g + 1}`, `${v9.g + 2}`];
  qList.push({
    id: 9,
    title: isEn ? 'Rectangle Length Problem' : 'Πρόβλημα Μήκους Ορθογωνίου',
    prompt: (
      <span>
        {isEn ? 'A rectangle has area ' : 'Ένα ορθογώνιο έχει εμβαδόν '}
        <span className="font-mono font-bold"><Pow base="x" exp="2" /> ＋ {v9.b + v9.g}·x ＋ {v9.b * v9.g}</span>
        {isEn ? ` and width (x ＋ ${v9.b}). What is its length?` : ` και πλάτος (x ＋ ${v9.b}). Ποιο είναι το μήκος του;`}
      </span>
    ),
    type: 'mcq',
    correct: q9Correct,
    options: buildFourUniqueOptions(q9Correct, q9Distractors, s8),
    renderOption: (opt) => <span>x ＋ {opt}</span>,
    tableData: [
      { label: isEn ? '1. Target S, P' : '1. Ζητούμενα S, P', details: <span>S ＝ {v9.b + v9.g}, P ＝ {v9.b * v9.g}</span> },
      { label: isEn ? '2. Factor E(x)' : '2. Παραγοντοποίηση E(x)', details: <span>E(x) ＝ (x ＋ {v9.b}) · (x ＋ {v9.g})</span> },
      { label: isEn ? '3. Identify length' : '3. Μήκος', details: <span>x ＋ {v9.g}</span> }
    ],
    explanation: isEn
      ? `Since E(x) ＝ (x ＋ ${v9.b})(x ＋ ${v9.g}) and the width is (x ＋ ${v9.b}), the length is x ＋ ${v9.g}.`
      : `Αφού E(x) ＝ (x ＋ ${v9.b})(x ＋ ${v9.g}) και το πλάτος είναι (x ＋ ${v9.b}), η άλλη διάσταση (μήκος) είναι x ＋ ${v9.g}.`
  });

  // Q10: Problem perimeter at x
  const s9 = seeds[9] ?? 9;
  const v10 = Q10_VARIANTS[s9 % Q10_VARIANTS.length];
  const side1 = v10.x + v10.b;
  const side2 = v10.x + v10.g;
  const perim10 = 2 * (side1 + side2);
  qList.push({
    id: 10,
    title: isEn ? 'Rectangle Perimeter Problem' : 'Πρόβλημα Περιμέτρου Ορθογωνίου',
    prompt: (
      <span>
        {isEn
          ? `A rectangle has area x² ＋ ${v10.b + v10.g}·x ＋ ${v10.b * v10.g}. Find its perimeter in meters when x ＝ ${v10.x}.`
          : `Ένα ορθογώνιο έχει εμβαδόν x² ＋ ${v10.b + v10.g}·x ＋ ${v10.b * v10.g}. Βρείτε την περίμετρό του σε μέτρα όταν x ＝ ${v10.x}.`}
      </span>
    ),
    type: 'input',
    unit: isEn ? 'm' : 'μ.',
    correct: perim10,
    tableData: [
      { label: isEn ? '1. Factor area' : '1. Παραγοντοποίηση εμβαδού', details: <span>E(x) ＝ (x ＋ {v10.b}) · (x ＋ {v10.g})</span> },
      { label: isEn ? `2. Sides at x ＝ ${v10.x}` : `2. Πλευρές για x ＝ ${v10.x}`, details: <span>{side1} μ. {isEn ? 'and' : 'και'} {side2} μ.</span> },
      { label: isEn ? '3. Perimeter' : '3. Περίμετρος', details: <span>Π ＝ 2 · ({side1} ＋ {side2}) ＝ {perim10} μ.</span> }
    ],
    explanation: isEn
      ? `The sides are x ＋ ${v10.b} ＝ ${side1} m and x ＋ ${v10.g} ＝ ${side2} m, so the perimeter is 2·(${side1} ＋ ${side2}) ＝ ${perim10} m.`
      : `Οι πλευρές είναι x ＋ ${v10.b} ＝ ${side1} μ. και x ＋ ${v10.g} ＝ ${side2} μ., άρα η περίμετρος είναι 2·(${side1} ＋ ${side2}) ＝ ${perim10} μ.`
  });

  return qList;
}

export default function TrionimoExercises() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/21-trionimo-ask`;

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
        hasPart: sampleQuestions.map((sq, idx) => ({
          '@type': 'Question',
          position: idx + 1,
          name: extractPlainText(sq.prompt) || sq.title,
          text: extractPlainText(sq.prompt) || sq.title
        }))
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.breadcrumbHome, item: `${baseUrl}/` },
          { '@type': 'ListItem', position: 2, name: t.breadcrumbGrade, item: `${baseUrl}/g-gymnasiou` },
          { '@type': 'ListItem', position: 3, name: t.breadcrumbChapter, item: `${baseUrl}/g-gymnasiou/21-trionimo` },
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
      if (uAns === undefined || uAns === '') return;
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

  const answeredCount = Object.keys(userAnswers).filter((k) => userAnswers[k] !== '' && userAnswers[k] !== undefined).length;

  return (
    <Layout
      title={t.pageTitle}
      description={t.pageDesc}
      backUrl="/g-gymnasiou/21-trionimo"
      backText={t.backNav}
      showAds={true}
      actionButton={
        <Link
          href="/g-gymnasiou/21-trionimo"
          locale={locale}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-md transition-all whitespace-nowrap"
        >
          <span>📖 {toCleanUppercase(t.navTheoryBtn)}</span>
        </Link>
      }
    >
      <Head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(quizJsonLd) }} />
      </Head>

      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] mx-auto px-3 sm:px-6 lg:px-12 py-4 sm:py-6 pb-28 overflow-x-hidden text-slate-800 space-y-6 box-border">
        <section className="bg-gradient-to-r from-indigo-900 to-blue-900 text-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0">
          <div className="min-w-0">
            <span className="inline-block px-2.5 py-1 bg-white/10 rounded-full text-indigo-200 text-[11px] font-bold uppercase tracking-wider border border-white/10">
              {toCleanUppercase(t.headerBadge)}
            </span>
            <h1 className="text-xl sm:text-3xl font-black mt-2">{t.headerTitle}</h1>
            <p className="text-indigo-200 text-xs sm:text-base mt-1">{t.headerDesc}</p>
          </div>
          <button
            type="button"
            onClick={loadNewSet}
            className="w-full sm:w-auto px-4 py-2.5 bg-white text-indigo-900 hover:bg-indigo-50 font-bold rounded-xl shadow text-xs sm:text-sm whitespace-nowrap cursor-pointer shrink-0"
          >
            🔄 {toCleanUppercase(t.btnNewSet)}
          </button>
        </section>

        {submitted && (
          <section className="p-5 sm:p-8 bg-white border-2 border-indigo-200 rounded-2xl sm:rounded-3xl shadow-lg text-center">
            <h2 className="text-xl sm:text-3xl font-black text-slate-900 mb-2">
              {t.resultTitle} <span className="font-mono">{score} / {questions.length} ({Math.round((score / questions.length) * 100)}%)</span>
            </h2>
            <p className="text-slate-600 text-xs sm:text-base max-w-xl mx-auto mb-4">
              {score >= 8 ? t.feedbackHigh : score >= 5 ? t.feedbackMid : t.feedbackLow}
            </p>
            <button type="button" onClick={loadNewSet} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl sm:rounded-2xl cursor-pointer">
              🔄 {toCleanUppercase(t.btnRetry)}
            </button>
          </section>
        )}

        <div className="space-y-4 sm:space-y-6">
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
                  submitted ? (isCorrect ? 'border-emerald-300 bg-emerald-50/20' : 'border-rose-300 bg-rose-50/20') : 'border-slate-200 shadow-sm'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs sm:text-sm shrink-0">
                      {idx + 1}
                    </span>
                    <h3 className="font-bold text-sm sm:text-lg text-slate-900">{q.title}</h3>
                  </div>
                  {submitted && (
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] sm:text-xs font-bold ${isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                      {isCorrect ? t.badgeCorrect : t.badgeIncorrect}
                    </span>
                  )}
                </div>

                <div className="text-slate-800 text-xs sm:text-base mb-4 font-medium break-words">{q.prompt}</div>

                {q.type === 'tf' && (
                  <div className="grid grid-cols-2 gap-2.5 max-w-md">
                    {q.options.map((opt) => (
                      <button
                        type="button"
                        key={opt}
                        disabled={submitted}
                        onClick={() => handleAnswerChange(q.id, opt)}
                        className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm border ${
                          userAnswers[q.id] === opt ? 'bg-indigo-600 text-white border-indigo-600 shadow' : 'bg-slate-50 text-slate-700 border-slate-200'
                        } ${submitted ? 'cursor-default' : 'cursor-pointer'}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}

                {q.type === 'mcq' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt) => (
                      <button
                        type="button"
                        key={opt}
                        disabled={submitted}
                        onClick={() => handleAnswerChange(q.id, opt)}
                        className={`p-3 sm:p-3.5 rounded-xl sm:rounded-2xl text-left border font-mono font-bold text-xs sm:text-sm flex items-center gap-2.5 ${
                          userAnswers[q.id] === opt ? 'bg-indigo-600 text-white border-indigo-600 shadow' : 'bg-slate-50 text-slate-700 border-slate-200'
                        } ${submitted ? 'cursor-default' : 'cursor-pointer'}`}
                      >
                        <span>{q.renderOption ? q.renderOption(opt) : opt}</span>
                      </button>
                    ))}
                  </div>
                )}

                {q.type === 'input' && (
                  <div className="flex items-center gap-2 max-w-xs">
                    <input
                      type="text"
                      disabled={submitted}
                      value={userAnswers[q.id] || ''}
                      onChange={(e) => handleAnswerChange(q.id, sanitizeInput(e.target.value))}
                      placeholder={t.placeholderInput}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-xs sm:text-sm"
                    />
                    {q.unit && <span className="text-xs sm:text-sm font-bold text-slate-500">{q.unit}</span>}
                  </div>
                )}

                {submitted && (
                  <div className="mt-4 pt-4 border-t border-slate-200 space-y-3">
                    {q.tableData && q.tableData.length > 0 && (
                      <div className="w-full rounded-xl border border-slate-200 bg-white overflow-hidden">
                        <table className="w-full table-fixed text-xs text-left">
                          <thead className="bg-slate-100 text-slate-700 font-bold">
                            <tr>
                              <th className="w-2/5 p-2 border-b break-words">{t.tableColStep}</th>
                              <th className="w-3/5 p-2 border-b break-words">{t.tableColDetails}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-[11px] sm:text-xs">
                            {q.tableData.map((row, rIdx) => (
                              <tr key={rIdx}>
                                <td className="p-2 font-semibold text-slate-800 break-words align-top">{row.label}</td>
                                <td className="p-2 font-mono text-indigo-900 break-words align-top">{row.details}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    <div className="p-3 sm:p-4 bg-slate-100/70 rounded-xl sm:rounded-2xl text-xs sm:text-sm text-slate-800">
                      <strong>{t.correctAnswerLabel}</strong>{' '}
                      <span className="font-mono text-emerald-700 font-bold">
                        {q.renderOption ? q.renderOption(q.correct) : q.correct} {q.unit || ''}
                      </span>
                      <div className="mt-1 text-slate-700">{q.explanation}</div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 text-white px-4 py-3 shadow-2xl">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="text-xs sm:text-sm font-bold">
              {!submitted ? (
                <span>{toCleanUppercase(t.footerAnswered)}: <span className="text-indigo-400">{answeredCount}</span> / {questions.length}</span>
              ) : (
                <span className="text-emerald-400">{toCleanUppercase(t.footerScore)}: {score} / {questions.length}</span>
              )}
            </div>
            {!submitted ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={answeredCount === 0}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm ${
                  answeredCount > 0 ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer' : 'bg-slate-800 text-slate-500'
                }`}
              >
                {toCleanUppercase(t.btnCheck)}
              </button>
            ) : (
              <button type="button" onClick={loadNewSet} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs sm:text-sm cursor-pointer">
                {toCleanUppercase(t.btnNewSet)}
              </button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
