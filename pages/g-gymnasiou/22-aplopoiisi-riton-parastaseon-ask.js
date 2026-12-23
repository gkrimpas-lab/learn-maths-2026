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
    <span className={`inline-flex flex-col items-stretch justify-center text-center leading-none ${small ? 'text-[0.82em]' : 'text-[0.92em]'}`}>
      <span className="px-1.5 pb-[3px] whitespace-nowrap">{num}</span>
      <span className="w-full border-t-[1.8px] border-current block" />
      <span className="px-1.5 pt-[3px] whitespace-nowrap">{den}</span>
    </span>
  </span>
);

const Cancel = ({ children }) => (
  <span className="relative inline-block px-0.5 text-rose-600 font-bold">
    <span>{children}</span>
    <span
      aria-hidden="true"
      className="pointer-events-none absolute left-0 right-0 top-1/2 border-t-2 border-rose-500 -rotate-12"
    />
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
    if (node.type === Frac) return `(${extractPlainText(node.props.num)}) / (${extractPlainText(node.props.den)})`;
    if (node.type === Pow) return `${extractPlainText(node.props.base)}^${extractPlainText(node.props.exp)}`;
    return extractPlainText(node.props?.children);
  }
  return '';
}

function renderRationalKey(opt, small = true) {
  if (typeof opt !== 'string') return opt;
  if (opt.startsWith('frac:')) {
    const [, num, den] = opt.split(':');
    return <Frac num={num.replace('+', ' ＋ ').replace('-', ' － ')} den={den.replace('+', ' ＋ ').replace('-', ' － ')} small={small} />;
  }
  return opt.replace('+', ' ＋ ').replace('-', ' － ');
}

const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Ρητές Παραστάσεις & Απλοποίηση | Γ' Γυμνασίου",
    pageDesc: "Διαδραστικές ασκήσεις και προβλήματα στην απλοποίηση ρητών παραστάσεων για τη Γ' Γυμνασίου με αναλυτικά βήματα.",
    backNav: "Θεωρία Κεφ. 20",
    navTheoryBtn: "ΘΕΩΡΙΑ",
    headerBadge: "ΑΣΚΗΣΕΙΣ • ΚΕΦΑΛΑΙΟ 20 • Γ' ΓΥΜΝΑΣΙΟΥ",
    headerTitle: "Ρητές Παραστάσεις & Απλοποίηση",
    headerDesc: "10 δυναμικές ερωτήσεις και προβλήματα με αυτόματη εναλλαγή σε κάθε refresh.",
    btnNewSet: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    resultTitle: "Αποτέλεσμα:",
    feedbackHigh: "Εξαιρετική επίδοση! Κατανοείτε σε βάθος τις ρητές παραστάσεις.",
    feedbackMid: "Πολύ καλή προσπάθεια! Δείτε τα αναλυτικά βήματα παρακάτω.",
    feedbackLow: "Χρειάζεται λίγη ακόμη εξάσκηση. Μελετήστε τη θεωρία και δοκιμάστε ξανά!",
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
    breadcrumbChapter: "Ρητές Παραστάσεις & Απλοποίηση",
    breadcrumbExercises: "Ασκήσεις Ρητών Παραστάσεων"
  },
  en: {
    pageTitle: "Exercises: Rational Expressions | Grade 9",
    pageDesc: "Interactive exercises and problems on simplifying rational expressions for Grade 9 with step-by-step solutions.",
    backNav: "Theory Ch. 20",
    navTheoryBtn: "THEORY",
    headerBadge: "EXERCISES • CHAPTER 20 • GRADE 9",
    headerTitle: "Rational Expressions & Simplification",
    headerDesc: "10 dynamic questions and problems with automatic refresh.",
    btnNewSet: "NEW EXERCISES",
    resultTitle: "Result:",
    feedbackHigh: "Excellent work! You thoroughly understand rational expressions.",
    feedbackMid: "Good effort! Review the step-by-step solutions below.",
    feedbackLow: "Needs more practice. Check the theory and try again!",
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
    breadcrumbChapter: "Rational Expressions & Simplification",
    breadcrumbExercises: "Rational Expressions Exercises"
  }
};

const PARAMS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12];

function buildQuestionsFromSeeds(seeds, isEn, t) {
  const qList = [];

  // Q1: T/F
  const s0 = seeds[0] ?? 0;
  const k1 = PARAMS[s0 % PARAMS.length];
  const isTrue1 = s0 % 2 === 0;
  qList.push({
    id: 1,
    title: isEn ? 'Domain & Simplification' : 'Περιορισμοί & Απλοποίηση',
    prompt: isTrue1 ? (
      <span className="inline-flex flex-wrap items-center gap-1">
        <span>{isEn ? 'In' : 'Στη ρητή παράσταση'}</span>
        <Frac num={<span><Pow base="x" exp="2" /> － {k1 * k1}</span>} den={`x － ${k1}`} small />
        <span>{isEn ? `, x ＝ ${k1} is excluded.` : `, το x ＝ ${k1} αποκλείεται.`}</span>
      </span>
    ) : (
      <span className="inline-flex flex-wrap items-center gap-1">
        <span>{isEn ? 'In' : 'Στην παράσταση'}</span>
        <Frac num={`x ＋ ${k1}`} den="x" small />
        <span>{isEn ? `, you can cancel x to get ${k1}.` : ` μπορούμε να διαγράψουμε το x και να μείνει ${k1}.`}</span>
      </span>
    ),
    type: 'tf',
    correct: isTrue1 ? t.trueLabel : t.falseLabel,
    options: [t.trueLabel, t.falseLabel],
    tableData: isTrue1
      ? [
          { label: isEn ? '1. Original denominator' : '1. Αρχικός παρονομαστής', details: <span>x － {k1} ≠ 0 ➔ x ≠ {k1}</span> },
          { label: isEn ? '2. Factor & cancel' : '2. Παραγοντοποίηση & διαγραφή', details: <Frac num={<span><Cancel>(x－{k1})</Cancel>·(x＋{k1})</span>} den={<Cancel>x－{k1}</Cancel>} small /> },
          { label: isEn ? '3. Simplified form' : '3. Απλοποιημένη μορφή', details: <span>x ＋ {k1} ({isEn ? 'for' : 'για'} x ≠ {k1})</span> }
        ]
      : [
          { label: isEn ? '1. Check numerator' : '1. Έλεγχος αριθμητή', details: <span>x ＋ {k1} {isEn ? 'is a sum, not a product' : 'είναι άθροισμα, όχι γινόμενο'}</span> },
          { label: isEn ? '2. Cancellation rule' : '2. Κανόνας διαγραφής', details: <span>{isEn ? 'Cannot cancel x inside a sum' : 'Δεν διαγράφουμε το x μέσα σε άθροισμα'}</span> }
        ],
    explanation: isTrue1
      ? (isEn
        ? `True: Setting the original denominator x － ${k1} ＝ 0 gives x ＝ ${k1}, which must be excluded before canceling (x － ${k1}).`
        : `Σωστό: Μηδενίζοντας τον αρχικό παρονομαστή x － ${k1} ＝ 0 βρίσκουμε x ＝ ${k1}, που αποκλείεται πριν διαγράψουμε το (x － ${k1}).`)
      : (isEn
        ? `False: In (x ＋ ${k1})/x, x is an additive term in the numerator, so it cannot be canceled.`
        : `Λάθος: Στο (x ＋ ${k1})/x το x στον αριθμητή είναι όρος αθροίσματος και όχι παράγοντας γινομένου, άρα δεν διαγράφεται.`)
  });

  // Q2..Q6: MCQ simplifications
  for (let i = 1; i <= 5; i += 1) {
    const s = seeds[i] ?? i;
    const k = PARAMS[s % PARAMS.length];
    const m = k + 2;
    const correct = `x+${m}`;
    const distractors = [`x-${m}`, `x+${k}`, `frac:1:x+${m}`];
    qList.push({
      id: i + 1,
      title: isEn ? `Simplify Rational Expression #${i}` : `Απλοποίηση Ρητής Παράστασης #${i}`,
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1.5 font-mono font-bold">
          <span>{isEn ? 'Simplify:' : 'Απλοποιήστε:'}</span>
          <Frac
            num={<span><Pow base="x" exp="2" /> ＋ {k + m}x ＋ {k * m}</span>}
            den={`x ＋ ${k}`}
          />
        </span>
      ),
      type: 'mcq',
      correct,
      options: buildFourUniqueOptions(correct, distractors, s),
      renderOption: (opt) => renderRationalKey(opt, true),
      tableData: [
        { label: isEn ? '1. Domain restriction' : '1. Περιορισμός', details: <span>x ＋ {k} ≠ 0 ➔ x ≠ －{k}</span> },
        { label: isEn ? '2. Factor numerator' : '2. Παραγοντοποίηση αριθμητή', details: <span><Pow base="x" exp="2" /> ＋ {k + m}x ＋ {k * m} ＝ (x ＋ {k})(x ＋ {m})</span> },
        { label: isEn ? '3. Cancel (x ＋ k)' : '3. Διαγραφή κοινού παράγοντα', details: <Frac num={<span><Cancel>(x＋{k})</Cancel>·(x＋{m})</span>} den={<Cancel>x＋{k}</Cancel>} small /> }
      ],
      explanation: isEn
        ? `Because ${k} ＋ ${m} ＝ ${k + m} and ${k}·${m} ＝ ${k * m}, the numerator factors as (x ＋ ${k})(x ＋ ${m}). Canceling (x ＋ ${k}) leaves x ＋ ${m} (x ≠ －${k}).`
        : `Επειδή ${k} ＋ ${m} ＝ ${k + m} και ${k}·${m} ＝ ${k * m}, ο αριθμητής γράφεται (x ＋ ${k})(x ＋ ${m}). Διαγράφοντας το (x ＋ ${k}) μένει x ＋ ${m} (για x ≠ －${k}).`
    });
  }

  // Q7: Input excluded value
  const s6 = seeds[6] ?? 6;
  const k7 = PARAMS[s6 % PARAMS.length];
  qList.push({
    id: 7,
    title: isEn ? 'Excluded Value' : 'Απαγορευμένη Τιμή',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1">
        <span>{isEn ? 'Which value of x is excluded in' : 'Ποια τιμή του x αποκλείεται στην παράσταση'}</span>
        <Frac num="5" den={`x － ${k7}`} small />
        <span>{isEn ? '?' : ';'}</span>
      </span>
    ),
    type: 'input',
    correct: k7,
    tableData: [
      { label: isEn ? '1. Denominator condition' : '1. Συνθήκη ορισμού', details: <span>x － {k7} ≠ 0</span> },
      { label: isEn ? '2. Solve for x' : '2. Επίλυση εξίσωσης', details: <span>x － {k7} ＝ 0 ➔ x ＝ {k7}</span> }
    ],
    explanation: isEn
      ? `The denominator vanishes when x － ${k7} ＝ 0, i.e., x ＝ ${k7}.`
      : `Ο παρονομαστής μηδενίζεται όταν x － ${k7} ＝ 0, δηλαδή για x ＝ ${k7}.`
  });

  // Q8: Input evaluate (x² - k²) / (x - k)
  const s7 = seeds[7] ?? 7;
  const k8 = (s7 % 6) + 2;
  const x8 = k8 + 5;
  qList.push({
    id: 8,
    title: isEn ? 'Evaluate After Simplifying' : 'Υπολογισμός Μετά την Απλοποίηση',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1">
        <span>{isEn ? 'Simplify' : 'Απλοποιήστε το'}</span>
        <Frac num={<span><Pow base="x" exp="2" /> － {k8 * k8}</span>} den={`x － ${k8}`} small />
        <span>{isEn ? `and find its value at x ＝ ${x8}.` : `και βρείτε την τιμή του για x ＝ ${x8}.`}</span>
      </span>
    ),
    type: 'input',
    correct: x8 + k8,
    tableData: [
      { label: isEn ? '1. Factor & cancel' : '1. Παραγοντοποίηση & διαγραφή', details: <Frac num={<span><Cancel>(x－{k8})</Cancel>·(x＋{k8})</span>} den={<Cancel>x－{k8}</Cancel>} small /> },
      { label: isEn ? '2. Simplified form' : '2. Απλοποιημένη μορφή', details: <span>x ＋ {k8} ({isEn ? 'for' : 'για'} x ≠ {k8})</span> },
      { label: isEn ? `3. Substitute x ＝ ${x8}` : `3. Αντικατάσταση x ＝ ${x8}`, details: <span>{x8} ＋ {k8} ＝ {x8 + k8}</span> }
    ],
    explanation: isEn
      ? `First factor x² － ${k8 * k8} ＝ (x － ${k8})(x ＋ ${k8}) and cancel (x － ${k8}) to get x ＋ ${k8}. Then substitute x ＝ ${x8}: ${x8} ＋ ${k8} ＝ ${x8 + k8}.`
      : `Πρώτα παραγοντοποιούμε το x² － ${k8 * k8} ＝ (x － ${k8})(x ＋ ${k8}) και διαγράφουμε το (x － ${k8}), οπότε μένει x ＋ ${k8}. Έπειτα αντικαθιστούμε x ＝ ${x8}: ${x8} ＋ ${k8} ＝ ${x8 + k8}.`
  });

  // Q9: Problem speed
  const s8 = seeds[8] ?? 8;
  const k9 = (s8 % 5) + 3;
  const x9 = k9 + 10;
  qList.push({
    id: 9,
    title: isEn ? 'Average Speed Problem' : 'Πρόβλημα Μέσης Ταχύτητας',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1">
        <span>
          {isEn
            ? `Distance is x² － ${k9 * k9} km in x － ${k9} h. Find speed v(x) ＝`
            : `Απόσταση x² － ${k9 * k9} km σε χρόνο x － ${k9} h. Βρείτε την ταχύτητα v(x) ＝`}
        </span>
        <Frac num={<span><Pow base="x" exp="2" /> － {k9 * k9}</span>} den={`x － ${k9}`} small />
        <span>{isEn ? `at x ＝ ${x9}.` : `για x ＝ ${x9}.`}</span>
      </span>
    ),
    type: 'input',
    unit: 'km/h',
    correct: x9 + k9,
    tableData: [
      { label: isEn ? '1. Speed ratio' : '1. Τύπος ταχύτητας', details: <Frac num={<span><Pow base="x" exp="2" /> － {k9 * k9}</span>} den={`x － ${k9}`} small /> },
      { label: isEn ? '2. Simplify' : '2. Απλοποίηση', details: <span>v(x) ＝ x ＋ {k9} km/h (x ＞ {k9})</span> },
      { label: isEn ? `3. Substitute x ＝ ${x9}` : `3. Αντικατάσταση x ＝ ${x9}`, details: <span>v({x9}) ＝ {x9} ＋ {k9} ＝ {x9 + k9} km/h</span> }
    ],
    explanation: isEn
      ? `Simplifying v(x) ＝ [(x－${k9})(x＋${k9})]/(x－${k9}) gives x ＋ ${k9} km/h. At x ＝ ${x9}, v(${x9}) ＝ ${x9 + k9} km/h.`
      : `Απλοποιώντας το v(x) ＝ [(x－${k9})(x＋${k9})]/(x－${k9}) προκύπτει v(x) ＝ x ＋ ${k9} km/h. Για x ＝ ${x9}, v(${x9}) ＝ ${x9 + k9} km/h.`
  });

  // Q10: Problem ratio
  const s9 = seeds[9] ?? 9;
  const k10 = (s9 % 5) + 2;
  const x10 = k10 + 6;
  qList.push({
    id: 10,
    title: isEn ? 'Ratio Problem' : 'Πρόβλημα Αναλογίας',
    prompt: (
      <span className="inline-flex flex-wrap items-center gap-1">
        <span>{isEn ? 'Ratio' : 'Αναλογία'}</span>
        <Frac num={<span><Pow base="x" exp="2" /> － {k10 * k10}</span>} den={`x ＋ ${k10}`} small />
        <span>{isEn ? `. Evaluate at x ＝ ${x10}.` : `. Υπολογίστε για x ＝ ${x10}.`}</span>
      </span>
    ),
    type: 'input',
    correct: x10 - k10,
    tableData: [
      { label: isEn ? '1. Domain restriction' : '1. Περιορισμός', details: <span>x ＋ {k10} ≠ 0 ➔ x ≠ －{k10}</span> },
      { label: isEn ? '2. Factor & cancel' : '2. Παραγοντοποίηση & διαγραφή', details: <Frac num={<span>(x－{k10})·<Cancel>(x＋{k10})</Cancel></span>} den={<Cancel>x＋{k10}</Cancel>} small /> },
      { label: isEn ? `3. Substitute x ＝ ${x10}` : `3. Αντικατάσταση x ＝ ${x10}`, details: <span>{x10} － {k10} ＝ {x10 - k10}</span> }
    ],
    explanation: isEn
      ? `After canceling (x ＋ ${k10}), the ratio equals x － ${k10} (for x ≠ －${k10}). At x ＝ ${x10}, ${x10} － ${k10} ＝ ${x10 - k10}.`
      : `Μετά τη διαγραφή του (x ＋ ${k10}), η αναλογία ισούται με x － ${k10} (για x ≠ －${k10}). Για x ＝ ${x10}, ${x10} － ${k10} ＝ ${x10 - k10}.`
  });

  return qList;
}

export default function AplopoiisiRitonParastaseonExercises() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/22-aplopoiisi-riton-parastaseon-ask`;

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
          { '@type': 'ListItem', position: 3, name: t.breadcrumbChapter, item: `${baseUrl}/g-gymnasiou/22-aplopoiisi-riton-parastaseon` },
          { '@type': 'ListItem', position: 4, name: t.breadcrumbExercises, item: pageUrl }
        ]
      }
    ]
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
      backUrl="/g-gymnasiou/22-aplopoiisi-riton-parastaseon"
      backText={t.backNav}
      showAds={true}
      actionButton={
        <Link
          href="/g-gymnasiou/22-aplopoiisi-riton-parastaseon"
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

      <div className="w-full min-w-0 max-w-[1920px] mx-auto px-3 sm:px-6 lg:px-12 py-4 sm:py-6 pb-28 overflow-x-hidden text-slate-800 space-y-6 box-border">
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
                        onClick={() => setUserAnswers((p) => ({ ...p, [q.id]: opt }))}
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
                        onClick={() => setUserAnswers((p) => ({ ...p, [q.id]: opt }))}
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
                      onChange={(e) => setUserAnswers((p) => ({ ...p, [q.id]: e.target.value.replace('.', ',').replace(/[^0-9,-]/g, '').slice(0, 10) }))}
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
                      <span className="font-mono text-emerald-700 font-bold inline-flex items-center gap-1">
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
