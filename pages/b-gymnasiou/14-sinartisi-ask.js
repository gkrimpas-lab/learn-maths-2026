import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';

// --- Βοηθητική Συνάρτηση για Άτονα Κεφαλαία (διατηρεί το Β') ---
function toCleanUppercase(str) {
  if (!str) return '';
  const parts = String(str).split(/(Β')/g);
  return parts
    .map((part) => {
      if (part === "Β'") return "Β'";
      return part.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
    })
    .join('');
}

function extractPlainText(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractPlainText).join(' ');
  if (React.isValidElement(node)) {
    return extractPlainText(node.props?.children);
  }
  return '';
}

// --- Custom Μαθηματικά Components ---
function Angle({ children, className = '', ariaLabel = 'angle symbol' }) {
  return (
    <span className={`relative inline-block leading-none mx-[1px] ${className}`}>
      <svg
        viewBox="0 0 12 6"
        className="w-[0.75em] h-[0.36em] absolute -top-[0.38em] left-1/2 -translate-x-1/2 text-current overflow-visible pointer-events-none"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        role="img"
        aria-label={ariaLabel}
      >
        <path d="M1 5 L6 1 L11 5" />
      </svg>
      <span>{children}</span>
    </span>
  );
}

function Arc({ children, className = '', ariaLabel = 'arc symbol' }) {
  return (
    <span className={`relative inline-block leading-none mx-[1px] ${className}`}>
      <svg
        viewBox="0 0 16 6"
        className="w-[0.95em] h-[0.36em] absolute -top-[0.4em] left-1/2 -translate-x-1/2 text-current overflow-visible pointer-events-none"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        role="img"
        aria-label={ariaLabel}
      >
        <path d="M1 5 Q8 0.5 15 5" />
      </svg>
      <span>{children}</span>
    </span>
  );
}

function Frac({ num, den, small = false, className = '' }) {
  return (
    <span
      className={`inline-grid grid-rows-[1fr_auto_1fr] items-center justify-items-center whitespace-nowrap align-middle font-mono ${
        small ? 'text-[0.8em] mx-0.5' : 'text-[0.86em] mx-1'
      } leading-none shrink-0 max-w-full ${className}`}
    >
      <span className="px-1 pb-0.5 whitespace-nowrap font-semibold">{num}</span>
      <span className="w-full border-t border-current leading-none" />
      <span className="px-1 pt-0.5 whitespace-nowrap font-semibold">{den}</span>
    </span>
  );
}

function ComplexFrac({ num, den, className = '' }) {
  return (
    <span
      className={`inline-grid grid-rows-[1fr_auto_1fr] items-center justify-items-center whitespace-nowrap align-middle font-mono text-[0.9em] mx-1.5 leading-none shrink-0 max-w-full ${className}`}
    >
      <span className="px-1.5 pb-0.5 whitespace-nowrap font-semibold">{num}</span>
      <span className="w-full border-t-[2.4px] border-current leading-none" />
      <span className="px-1.5 pt-0.5 whitespace-nowrap font-semibold">{den}</span>
    </span>
  );
}

function Radical({ children, className = '', ariaLabel = 'square root' }) {
  return (
    <span
      className={`inline-flex items-stretch align-middle font-mono shrink-0 select-none mx-0.5 ${className}`}
    >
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
        role="img"
        aria-label={ariaLabel}
      >
        <path d="M 1 13.5 L 4 13.5 L 7.5 22.8 L 13.6 0.8" />
      </svg>
      <span className="border-t-[1.9px] border-current pl-0.5 pr-1 pt-0.5 pb-[1px] leading-none inline-flex items-center text-[0.95em] font-semibold">
        {children}
      </span>
    </span>
  );
}

function Pow({ base, exp, parens = false, className = '' }) {
  return (
    <span className={`inline-flex items-baseline font-mono leading-none mx-[1px] ${className}`}>
      {parens ? (
        <span className="inline-flex items-center">
          <span>(</span>
          {base}
          <span>)</span>
        </span>
      ) : (
        <span>{base}</span>
      )}
      <sup className="text-[0.72em] font-bold leading-none ml-[1px] -top-[0.45em] relative">
        {exp}
      </sup>
    </span>
  );
}

function sanitizeInput(val = '') {
  return String(val)
    .trim()
    .replace(',', '.')
    .replace(/[^0-9.\-]/g, '');
}

function parseNumericAnswer(val) {
  const cleaned = sanitizeInput(val);
  if (!cleaned || cleaned === '-' || cleaned === '.') return NaN;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : NaN;
}

function ensureFourUniqueOptions(correctOption, distractors) {
  const out = [correctOption];
  const seen = new Set([extractPlainText(correctOption.label).trim()]);
  for (const item of distractors) {
    const key = extractPlainText(item.label).trim();
    if (key && !seen.has(key)) {
      seen.add(key);
      out.push(item);
    }
    if (out.length === 4) break;
  }
  let idx = 1;
  while (out.length < 4) {
    const fallback = `${idx * 3 + 2}`;
    if (!seen.has(fallback)) {
      seen.add(fallback);
      out.push({ id: `fb_${idx}`, label: <span className="font-mono">{fallback}</span> });
    }
    idx += 1;
  }
  return out.sort(() => Math.random() - 0.5);
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function gcdInt(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function reduceFraction(num, den) {
  if (den === 0) return { isInt: false, num: 0, den: 1, val: 0 };
  if (num === 0) return { isInt: true, num: 0, den: 1, val: 0 };
  const sign = (num < 0) !== (den < 0) ? -1 : 1;
  const aNum = Math.abs(num);
  const aDen = Math.abs(den);
  const g = gcdInt(aNum, aDen);
  const sNum = sign * (aNum / g);
  const sDen = aDen / g;
  return {
    isInt: sDen === 1,
    num: sNum,
    den: sDen,
    val: sNum / sDen,
  };
}

function fmtSigned(val) {
  return val >= 0 ? `＋ ${val}` : `－ ${Math.abs(val)}`;
}

const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Έννοια Συνάρτησης, Συμμεταβολή & Πίνακας Τιμών | Κεφ. 13 | Β' Γυμνασίου",
    metaDesc:
      "12 απαιτητικές δυναμικές ασκήσεις (με 10 παραλλαγές η καθεμία) στη Β' Γυμνασίου πάνω στη συμμεταβολή μεγεθών, την ανεξάρτητη/εξαρτημένη μεταβλητή και τον πίνακα τιμών συνάρτησης.",
    chapterBadge: "ΚΕΦΑΛΑΙΟ 13 • Β' ΓΥΜΝΑΣΙΟΥ",
    backText: "Θεωρία",
    title: "Ασκήσεις: Έννοια Συνάρτησης, Συμμεταβολή & Πίνακας Τιμών",
    subtitle:
      "Λύσε τις 12 απαιτητικές ασκήσεις και πάτησε «Έλεγχος» στη μπάρα στο κάτω μέρος για βαθμολογία και αναλυτική λύση.",
    newBtn: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    trueBtn: "Σωστό",
    falseBtn: "Λάθος",
    inputPlaceholder: "Αριθμός...",
    correctPrefix: "Σωστή απάντηση:",
    wrongPrefix: "Χρειάζεται προσοχή. Σωστή απάντηση:",
    solHeading: "Αναλυτική Λύση",
    colStep: "Βήμα",
    colOp: "Ενέργεια",
    colRes: "Αποτέλεσμα",
    diagramAria: "Διάγραμμα συνάρτησης",
    answeredLabel: "Απαντήθηκαν",
    checkBtn: "ΕΛΕΓΧΟΣ",
    scoreLabel: "Βαθμολογία",
  },
  en: {
    pageTitle: "Exercises: Concept of a Function, Covariation & Table of Values | Ch. 13 | 8th Grade",
    metaDesc:
      "12 challenging dynamic Grade 8 exercises (10 variants each) on covariation, independent and dependent variables, and tables of values.",
    chapterBadge: "CHAPTER 13 • 8TH GRADE",
    backText: "Theory",
    title: "Exercises: Concept of a Function, Covariation & Table of Values",
    subtitle:
      "Solve all 12 challenging exercises and press 'Check' in the bottom bar for your score and step-by-step solutions.",
    newBtn: "NEW EXERCISES",
    trueBtn: "True",
    falseBtn: "False",
    inputPlaceholder: "Number...",
    correctPrefix: "Correct answer:",
    wrongPrefix: "Needs review. Correct answer:",
    solHeading: "Step-by-Step Solution",
    colStep: "Step",
    colOp: "Action",
    colRes: "Result",
    diagramAria: "Function diagram",
    answeredLabel: "Answered",
    checkBtn: "CHECK",
    scoreLabel: "Score",
  },
};

function buildQuestions(locale) {
  const isEn = locale === 'en';
  const list = [];

  // =========================================================================
  // Q1 (input) — 10 παραλλαγές υπολογισμού y με θετικούς/αρνητικούς όρους & παρενθέσεις
  // =========================================================================
  {
    const v = randInt(1, 10);
    if (v <= 5) {
      const a = v % 2 === 0 ? -randInt(2, 6) : randInt(2, 7);
      const b = randInt(-9, 10);
      const x = v <= 2 ? -randInt(1, 6) : randInt(-2, 7);
      const y = a * x + b;
      list.push({
        id: 'q1',
        type: 'input',
        unit: '',
        prompt: isEn
          ? `In the table of values for y ＝ ${a}x ${fmtSigned(b)}, find y when x ＝ ${x}:`
          : `Στον πίνακα τιμών της συνάρτησης y ＝ ${a}x ${fmtSigned(b)}, βρες το y για x ＝ ${x}:`,
        correctNumber: y,
        correctDisplay: <span className="font-mono">y ＝ {y}</span>,
        explanation: isEn
          ? `Substitute x ＝ ${x} into y ＝ ${a}x ${fmtSigned(b)}: y ＝ (${a}) · (${x}) ${fmtSigned(b)} ＝ ${y}.`
          : `Αντικαθιστούμε x ＝ ${x} στον τύπο y ＝ ${a}x ${fmtSigned(b)}: y ＝ (${a}) · (${x}) ${fmtSigned(b)} ＝ ${y}.`,
        tableData: [
          { step: '1', op: isEn ? 'Substitute x' : 'Αντικατάσταση x', res: `(${a})·(${x}) ${fmtSigned(b)}` },
          { step: '2', op: isEn ? 'Dependent value y' : 'Τιμή εξαρτημένης y', res: `y ＝ ${y}` },
        ],
        diagram: { left: `x ＝ ${x}`, mid: `${a}x${fmtSigned(b)}`, right: `y ＝ ${y}` },
      });
    } else if (v <= 8) {
      const a = v === 7 ? -randInt(2, 5) : randInt(2, 5);
      const shift = randInt(-5, 6);
      const x = randInt(-3, 6);
      const y = a * (x + shift);
      list.push({
        id: 'q1',
        type: 'input',
        unit: '',
        prompt: isEn
          ? `For y ＝ ${a}(x ${fmtSigned(shift)}), find y when x ＝ ${x}:`
          : `Για τη συνάρτηση y ＝ ${a}(x ${fmtSigned(shift)}), βρες το y όταν x ＝ ${x}:`,
        correctNumber: y,
        correctDisplay: <span className="font-mono">y ＝ {y}</span>,
        explanation: isEn
          ? `First compute ${x} ${fmtSigned(shift)} ＝ ${x + shift}, then multiply by ${a}: y ＝ ${y}.`
          : `Πρώτα υπολογίζουμε ${x} ${fmtSigned(shift)} ＝ ${x + shift} και έπειτα πολλαπλασιάζουμε με ${a}: y ＝ ${y}.`,
        tableData: [
          { step: '1', op: isEn ? 'Parentheses first' : 'Πρώτα η παρένθεση', res: `${x + shift}` },
          { step: '2', op: isEn ? 'Dependent value y' : 'Τιμή εξαρτημένης y', res: `y ＝ ${y}` },
        ],
        diagram: { left: `x ＝ ${x}`, mid: `${a}(x${fmtSigned(shift)})`, right: `y ＝ ${y}` },
      });
    } else {
      const c = randInt(6, 18);
      const a = randInt(2, 5);
      const x = randInt(-3, 5);
      const y = c - a * x;
      list.push({
        id: 'q1',
        type: 'input',
        unit: '',
        prompt: isEn
          ? `For y ＝ ${c} － ${a}x, find y when x ＝ ${x}:`
          : `Για τη συνάρτηση y ＝ ${c} － ${a}x, βρες το y όταν x ＝ ${x}:`,
        correctNumber: y,
        correctDisplay: <span className="font-mono">y ＝ {y}</span>,
        explanation: isEn
          ? `Compute ${a} · (${x}) ＝ ${a * x}, then ${c} － (${a * x}) ＝ ${y}.`
          : `Υπολογίζουμε ${a} · (${x}) ＝ ${a * x} και έπειτα ${c} － (${a * x}) ＝ ${y}.`,
        tableData: [
          { step: '1', op: isEn ? 'Product term' : 'Όρος γινομένου', res: `${a * x}` },
          { step: '2', op: isEn ? 'Dependent value y' : 'Τιμή εξαρτημένης y', res: `y ＝ ${y}` },
        ],
        diagram: { left: `x ＝ ${x}`, mid: `${c}－${a}x`, right: `y ＝ ${y}` },
      });
    }
  }

  // =========================================================================
  // Q2 (tf) — 10 παραλλαγές Σωστό/Λάθος για μεταβλητές, συμμεταβολή & ορισμό συνάρτησης
  // =========================================================================
  {
    const v = randInt(1, 10);
    const isTrue = Math.random() > 0.5;
    if (v <= 4) {
      const rate = randInt(2, 7);
      const stmt = isTrue
        ? isEn
          ? `In y ＝ ${rate}x, x is the independent variable and y is the dependent variable.`
          : `Στη σχέση y ＝ ${rate}x, το x είναι η ανεξάρτητη μεταβλητή και το y η εξαρτημένη μεταβλητή.`
        : isEn
        ? `In y ＝ ${rate}x, y is the independent variable and x is the dependent variable.`
        : `Στη σχέση y ＝ ${rate}x, το y είναι η ανεξάρτητη μεταβλητή και το x η εξαρτημένη μεταβλητή.`;
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: <span>{isEn ? 'True or False: ' : 'Σωστό ή Λάθος: '}{stmt}</span>,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn
          ? 'x is the independent variable and y is the dependent variable because y depends on x.'
          : 'Το x είναι η ανεξάρτητη μεταβλητή και το y εξαρτάται από το x.',
        tableData: [{ step: '1', op: isEn ? 'Independent variable' : 'Ανεξάρτητη μεταβλητή', res: 'x' }],
        diagram: { left: 'x', mid: `y ＝ ${rate}x`, right: isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος' },
      });
    } else if (v <= 7) {
      const stmt = isTrue
        ? isEn
          ? 'In a function table of values, each value of x corresponds to one and only one value of y.'
          : 'Στον πίνακα τιμών μιας συνάρτησης, σε κάθε τιμή του x αντιστοιχεί μία και μοναδική τιμή του y.'
        : isEn
        ? 'A function can assign two different values of y to the exact same value of x.'
        : 'Μια συνάρτηση μπορεί να αντιστοιχίζει δύο διαφορετικές τιμές του y στην ίδια τιμή του x.';
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: <span>{isEn ? 'True or False: ' : 'Σωστό ή Λάθος: '}{stmt}</span>,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn
          ? 'By definition of a function, each value of x has one and only one corresponding value of y.'
          : 'Σύμφωνα με τον ορισμό της συνάρτησης, κάθε x έχει μία και μοναδική τιμή y.',
        tableData: [
          {
            step: '1',
            op: isEn ? 'Uniqueness of y' : 'Μοναδικότητα y',
            res: isTrue ? '1 x → 1 y' : isEn ? '1 x → 2 y (invalid)' : '1 x → 2 y ✕',
          },
        ],
        diagram: { left: 'x', mid: 'f(x)', right: isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος' },
      });
    } else {
      const x0 = randInt(1, 6);
      const y1 = randInt(2, 7);
      const y2 = y1 + randInt(1, 5);
      const stmt = isTrue
        ? isEn
          ? `A table containing both (x ＝ ${x0}, y ＝ ${y1}) and (x ＝ ${x0}, y ＝ ${y2}) does not represent a function.`
          : `Ένας πίνακας που περιέχει ταυτόχρονα (x ＝ ${x0}, y ＝ ${y1}) και (x ＝ ${x0}, y ＝ ${y2}) δεν παριστάνει συνάρτηση.`
        : isEn
        ? `A table containing both (x ＝ ${x0}, y ＝ ${y1}) and (x ＝ ${x0}, y ＝ ${y2}) is a valid function.`
        : `Ένας πίνακας που περιέχει ταυτόχρονα (x ＝ ${x0}, y ＝ ${y1}) και (x ＝ ${x0}, y ＝ ${y2}) είναι έγκυρη συνάρτηση.`;
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: <span>{isEn ? 'True or False: ' : 'Σωστό ή Λάθος: '}{stmt}</span>,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn
          ? `The same input x ＝ ${x0} cannot give two different outputs (${y1} and ${y2}) in a function.`
          : `Η ίδια είσοδος x ＝ ${x0} δεν μπορεί να δίνει δύο διαφορετικές τιμές y (${y1} και ${y2}) σε συνάρτηση.`,
        tableData: [{ step: '1', op: `x ＝ ${x0}`, res: `${y1} ≠ ${y2}` }],
        diagram: { left: `x ＝ ${x0}`, mid: `${y1} & ${y2}`, right: isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος' },
      });
    }
  }

  // =========================================================================
  // Q3 (mcq) — 10 παραλλαγές εύρεσης τύπου συνάρτησης από τιμές πίνακα τιμών
  // =========================================================================
  {
    const v = randInt(1, 10);
    const a = v % 2 === 0 ? -randInt(2, 5) : randInt(2, 6);
    const b = randInt(-6, 8);
    const x1 = 0;
    const y1 = b;
    const x2 = 2;
    const y2 = 2 * a + b;
    const correctOpt = { id: 'ok', label: <span className="font-mono">y ＝ {a}x {fmtSigned(b)}</span> };
    const distractors = [
      { id: 'd1', label: <span className="font-mono">y ＝ {-a}x {fmtSigned(b)}</span> },
      { id: 'd2', label: <span className="font-mono">y ＝ {a}x {fmtSigned(-b)}</span> },
      { id: 'd3', label: <span className="font-mono">y ＝ x {fmtSigned(b)}</span> },
    ];
    list.push({
      id: 'q3',
      type: 'mcq',
      prompt: isEn
        ? `From a table of values, for x ＝ ${x1} we have y ＝ ${y1}, and for x ＝ ${x2} we have y ＝ ${y2}. Which formula matches?`
        : `Από πίνακα τιμών γνωρίζουμε ότι για x ＝ ${x1} είναι y ＝ ${y1} και για x ＝ ${x2} είναι y ＝ ${y2}. Ποιος τύπος συνάρτησης ταιριάζει;`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: isEn
        ? `Check y ＝ ${a}x ${fmtSigned(b)}: for x ＝ ${x1}, y ＝ ${y1}; for x ＝ ${x2}, y ＝ (${a})·${x2} ${fmtSigned(b)} ＝ ${y2}.`
        : `Επαλήθευση με y ＝ ${a}x ${fmtSigned(b)}: για x ＝ ${x1} είναι y ＝ ${y1} και για x ＝ ${x2} είναι y ＝ (${a})·${x2} ${fmtSigned(b)} ＝ ${y2}.`,
      tableData: [
        { step: '1', op: `x ＝ ${x1}`, res: `y ＝ ${y1}` },
        { step: '2', op: `x ＝ ${x2}`, res: `y ＝ ${y2}` },
      ],
      diagram: { left: `(${x1},${y1})`, mid: `(${x2},${y2})`, right: `${a}x${fmtSigned(b)}` },
    });
  }

  // =========================================================================
  // Q4 (input) — 10 παραλλαγές συμμεταβολής (Δy όταν αλλάζει το x κατά Δx)
  // =========================================================================
  {
    const a = randInt(-6, 7);
    const safeA = a === 0 ? 4 : a;
    const b = randInt(-8, 10);
    const dx = randInt(1, 5);
    const dy = safeA * dx;
    list.push({
      id: 'q4',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `For the function y ＝ ${safeA}x ${fmtSigned(b)}, if x increases by ${dx}, what is the change Δy in y?`
        : `Στη συνάρτηση y ＝ ${safeA}x ${fmtSigned(b)}, αν το x αυξηθεί κατά ${dx}, ποια είναι η μεταβολή Δy του y;`,
      correctNumber: dy,
      correctDisplay: <span className="font-mono">Δy ＝ {dy}</span>,
      explanation: isEn
        ? `When x changes by Δx ＝ ${dx}, y changes by Δy ＝ (${safeA}) · ${dx} ＝ ${dy}.`
        : `Όταν το x μεταβάλλεται κατά Δx ＝ ${dx}, το y μεταβάλλεται κατά Δy ＝ (${safeA}) · ${dx} ＝ ${dy}.`,
      tableData: [
        { step: '1', op: isEn ? 'Change in x (Δx)' : 'Μεταβολή Δx', res: `${dx}` },
        { step: '2', op: isEn ? 'Change in y (Δy ＝ a · Δx)' : 'Μεταβολή Δy ＝ α · Δx', res: `${dy}` },
      ],
      diagram: { left: `Δx ＝ ${dx}`, mid: `× (${safeA})`, right: `Δy ＝ ${dy}` },
    });
  }

  // =========================================================================
  // Q5 (mcq) — 10 παραλλαγές προβλήματος συμμεταβολής (χρέωση / κόστος / περίμετρος)
  // =========================================================================
  {
    const fixed = randInt(5, 22);
    const perUnit = randInt(2, 9);
    const xVal = randInt(3, 9);
    const yVal = fixed + perUnit * xVal;
    const correctOpt = { id: 'ok', label: <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">y ＝ {yVal} €</span> };
    const distractors = [
      { id: 'd1', label: <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">y ＝ {perUnit * xVal} €</span> },
      { id: 'd2', label: <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">y ＝ {yVal + perUnit} €</span> },
      { id: 'd3', label: <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">y ＝ {fixed + xVal} €</span> },
    ];
    list.push({
      id: 'q5',
      type: 'mcq',
      prompt: isEn
        ? `Total cost y (in €) is given by y ＝ ${perUnit}x ＋ ${fixed}, where x is the number of items. Find y for x ＝ ${xVal}.`
        : `Το συνολικό κόστος y (σε €) δίνεται από τον τύπο y ＝ ${perUnit}x ＋ ${fixed}, όπου x το πλήθος τεμαχίων. Βρες το y για x ＝ ${xVal}.`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: isEn
        ? `Substitute x ＝ ${xVal}: y ＝ ${perUnit} · ${xVal} ＋ ${fixed} ＝ ${yVal} €.`
        : `Αντικαθιστούμε x ＝ ${xVal}: y ＝ ${perUnit} · ${xVal} ＋ ${fixed} ＝ ${yVal} €.`,
      tableData: [
        { step: '1', op: isEn ? 'Formula' : 'Τύπος', res: `y ＝ ${perUnit}x ＋ ${fixed}` },
        { step: '2', op: `x ＝ ${xVal}`, res: `y ＝ ${yVal} €` },
      ],
      diagram: { left: `x ＝ ${xVal}`, mid: `${perUnit}x＋${fixed}`, right: `${yVal} €` },
    });
  }

  // =========================================================================
  // Q6 (tf) — 10 παραλλαγές αναγνώρισης σχέσης ως συνάρτησης
  // =========================================================================
  {
    const isFunc = Math.random() > 0.5;
    const polygons = [
      { k: 3, el: 'ισόπλευρου τριγώνου', en: 'equilateral triangle' },
      { k: 4, el: 'τετραγώνου', en: 'square' },
      { k: 5, el: 'κανονικού πενταγώνου', en: 'regular pentagon' },
      { k: 6, el: 'κανονικού εξαγώνου', en: 'regular hexagon' },
      { k: 8, el: 'κανονικού οκταγώνου', en: 'regular octagon' },
    ];
    const poly = polygons[randInt(0, polygons.length - 1)];
    const k = poly.k;

    const stmt = isFunc
      ? isEn
        ? `The perimeter y of a ${poly.en} of side x is a function of x (y ＝ ${k}x).`
        : `Η περίμετρος y ενός ${poly.el} πλευράς x είναι συνάρτηση του x (y ＝ ${k}x).`
      : isEn
      ? 'If for x ＝ 3 a rule gives both y ＝ 5 and y ＝ 9, it is a function.'
      : 'Αν για x ＝ 3 ένας κανόνας δίνει ταυτόχρονα y ＝ 5 και y ＝ 9, αποτελεί συνάρτηση.';

    list.push({
      id: 'q6',
      type: 'tf',
      prompt: <span>{isEn ? 'True or False: ' : 'Σωστό ή Λάθος: '}{stmt}</span>,
      correctBool: isFunc,
      correctDisplay: <span>{isFunc ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
      explanation: isFunc
        ? isEn
          ? `Each side length x gives one unique perimeter y ＝ ${k}x.`
          : `Κάθε πλευρά x δίνει μία και μοναδική περίμετρο y ＝ ${k}x.`
        : isEn
        ? 'A function cannot assign two different values of y to the same value of x.'
        : 'Μια συνάρτηση δεν μπορεί να δίνει δύο διαφορετικές τιμές y για το ίδιο x.',
      tableData: [
        {
          step: '1',
          op: isEn ? 'Function check' : 'Έλεγχος συνάρτησης',
          res: isFunc ? `y ＝ ${k}x` : isEn ? 'x＝3 → 5 & 9 (not fn)' : 'x＝3 → 5 & 9 ✕',
        },
      ],
      diagram: {
        left: 'x',
        mid: isFunc ? `${k}x` : '5 & 9',
        right: isFunc ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος',
      },
    });
  }

  // =========================================================================
  // Q7 (input) — 10 παραλλαγές εύρεσης x όταν δίνεται το y
  // =========================================================================
  {
    const a = randInt(2, 6);
    const b = randInt(-6, 9);
    const x = randInt(-3, 8);
    const y = a * x + b;
    list.push({
      id: 'q7',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `Given y ＝ ${a}x ${fmtSigned(b)}, find the value of x when y ＝ ${y}.`
        : `Δίνεται η συνάρτηση y ＝ ${a}x ${fmtSigned(b)}. Βρες την τιμή του x όταν y ＝ ${y}.`,
      correctNumber: x,
      correctDisplay: <span className="font-mono">x ＝ {x}</span>,
      explanation: isEn
        ? `Set y ＝ ${y}: ${y} ＝ ${a}x ${fmtSigned(b)} ⇔ ${a}x ＝ ${y - b} ⇔ x ＝ ${x}.`
        : `Θέτουμε y ＝ ${y}: ${y} ＝ ${a}x ${fmtSigned(b)} ⇔ ${a}x ＝ ${y - b} ⇔ x ＝ ${x}.`,
      tableData: [
        { step: '1', op: isEn ? 'Substitute y' : 'Αντικατάσταση y', res: `${a}x ${fmtSigned(b)} ＝ ${y}` },
        { step: '2', op: isEn ? 'Solve for x' : 'Λύση για x', res: `x ＝ ${x}` },
      ],
      diagram: { left: `y ＝ ${y}`, mid: `${a}x${fmtSigned(b)}`, right: `x ＝ ${x}` },
    });
  }

  // =========================================================================
  // Q8 (mcq) — 10 παραλλαγές συμπλήρωσης κελιού πίνακα τιμών (ακέραιοι & κλάσματα)
  // =========================================================================
  {
    const v = randInt(1, 10);
    if (v <= 6) {
      const a = v % 2 === 0 ? -randInt(2, 5) : randInt(2, 6);
      const b = randInt(-5, 8);
      const xTarget = randInt(-2, 6);
      const yTarget = a * xTarget + b;
      const correctOpt = { id: 'ok', label: <span className="font-mono">y ＝ {yTarget}</span> };
      const distractors = [
        { id: 'd1', label: <span className="font-mono">y ＝ {yTarget + a}</span> },
        { id: 'd2', label: <span className="font-mono">y ＝ {yTarget - b}</span> },
        { id: 'd3', label: <span className="font-mono">y ＝ {a * (xTarget + b)}</span> },
      ];
      list.push({
        id: 'q8',
        type: 'mcq',
        prompt: isEn
          ? `Complete the value table for y ＝ ${a}x ${fmtSigned(b)} when x ＝ ${xTarget}:`
          : `Συμπλήρωσε τον πίνακα τιμών της συνάρτησης y ＝ ${a}x ${fmtSigned(b)} για x ＝ ${xTarget}:`,
        options: ensureFourUniqueOptions(correctOpt, distractors),
        correctId: 'ok',
        correctDisplay: correctOpt.label,
        explanation: isEn
          ? `Compute y ＝ (${a}) · (${xTarget}) ${fmtSigned(b)} ＝ ${yTarget}.`
          : `Υπολογίζουμε y ＝ (${a}) · (${xTarget}) ${fmtSigned(b)} ＝ ${yTarget}.`,
        tableData: [
          { step: '1', op: `x ＝ ${xTarget}`, res: `(${a})·(${xTarget}) ${fmtSigned(b)}` },
          { step: '2', op: 'y', res: `${yTarget}` },
        ],
        diagram: { left: `x ＝ ${xTarget}`, mid: `${a}x${fmtSigned(b)}`, right: `y ＝ ${yTarget}` },
      });
    } else {
      const den = randInt(3, 6);
      const numBase = randInt(1, 5);
      const xTarget = randInt(1, 4);
      const rawNum = numBase * xTarget + 1;
      const fr = reduceFraction(rawNum, den);
      const correctOpt = {
        id: 'ok',
        label: fr.isInt ? (
          <span className="font-mono">y ＝ {fr.val}</span>
        ) : (
          <span className="inline-flex items-center gap-1 font-mono">
            <span>y ＝</span>
            <Frac num={fr.num} den={fr.den} small />
          </span>
        ),
      };
      const distractors = [
        {
          id: 'd1',
          label: (
            <span className="inline-flex items-center gap-1 font-mono">
              <span>y ＝</span>
              <Frac num={fr.den} den={Math.max(1, fr.num)} small />
            </span>
          ),
        },
        { id: 'd2', label: <span className="font-mono">y ＝ {rawNum}</span> },
        { id: 'd3', label: <span className="font-mono">y ＝ {numBase * xTarget}</span> },
      ];
      list.push({
        id: 'q8',
        type: 'mcq',
        prompt: isEn
          ? `Find y for x ＝ ${xTarget} when y ＝ (${numBase}x ＋ 1) : ${den}:`
          : `Βρες το y για x ＝ ${xTarget} στη σχέση y ＝ (${numBase}x ＋ 1) : ${den}:`,
        options: ensureFourUniqueOptions(correctOpt, distractors),
        correctId: 'ok',
        correctDisplay: correctOpt.label,
        explanation: isEn
          ? `Substitute x ＝ ${xTarget}: y ＝ (${numBase}·${xTarget} ＋ 1) / ${den} ＝ ${rawNum}/${den}.`
          : `Αντικαθιστούμε x ＝ ${xTarget}: y ＝ (${numBase}·${xTarget} ＋ 1) / ${den} ＝ ${rawNum}/${den}.`,
        tableData: [{ step: '1', op: `x ＝ ${xTarget}`, res: <Frac num={fr.num} den={fr.den} small /> }],
        diagram: { left: `x ＝ ${xTarget}`, mid: `(${numBase}x＋1)/${den}`, right: `${fr.num}/${fr.den}` },
      });
    }
  }

  // =========================================================================
  // Q9 (tf) — 10 παραλλαγές Σωστό/Λάθος σε τιμές πίνακα τιμών
  // =========================================================================
  {
    const a = randInt(2, 6);
    const b = randInt(-5, 8);
    const xTest = randInt(-2, 6);
    const trueY = a * xTest + b;
    const isTrue = Math.random() > 0.5;
    const shownY = isTrue ? trueY : trueY + randInt(1, 4);
    list.push({
      id: 'q9',
      type: 'tf',
      prompt: isEn
        ? `True or False: For y ＝ ${a}x ${fmtSigned(b)}, the pair (x ＝ ${xTest}, y ＝ ${shownY}) belongs to its table of values.`
        : `Σωστό ή Λάθος: Στη συνάρτηση y ＝ ${a}x ${fmtSigned(b)}, το ζεύγος (x ＝ ${xTest}, y ＝ ${shownY}) ανήκει στον πίνακα τιμών της.`,
      correctBool: isTrue,
      correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
      explanation: isEn
        ? `For x ＝ ${xTest}, y ＝ ${a}·(${xTest}) ${fmtSigned(b)} ＝ ${trueY}.`
        : `Για x ＝ ${xTest}, y ＝ ${a}·(${xTest}) ${fmtSigned(b)} ＝ ${trueY}.`,
      tableData: [{ step: '1', op: `x ＝ ${xTest}`, res: `y ＝ ${trueY}` }],
      diagram: { left: `x ＝ ${xTest}`, mid: `y ＝ ${shownY}`, right: isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος' },
    });
  }

// =========================================================================
  // Q10 (input) — 10 παραλλαγές αξίας νομισμάτων / χαρτονομισμάτων / αποταμίευσης
  // =========================================================================
  {
    const coinValues = [1, 2];
    const billValues = [5, 10, 20];
    const useCoin = Math.random() > 0.5;
    const valEach = useCoin
      ? coinValues[randInt(0, coinValues.length - 1)]
      : billValues[randInt(0, billValues.length - 1)];
    const x = randInt(4, 16);
    const extra = randInt(2, 15);
    const y = valEach * x + extra;
    const unitWordEl = useCoin ? 'κέρματα' : 'χαρτονομίσματα';
    const unitWordEn = useCoin ? 'coins' : 'banknotes';

    list.push({
      id: 'q10',
      type: 'input',
      unit: '€',
      prompt: isEn
        ? `A piggy bank has ${extra} € plus x ${unitWordEn} of ${valEach} € each. Total money y (in €) is y ＝ ${valEach}x ＋ ${extra}. Find y for x ＝ ${x}.`
        : `Ένας κουμπαράς έχει ${extra} € και x ${unitWordEl} των ${valEach} €. Το συνολικό ποσό y (σε €) δίνεται από y ＝ ${valEach}x ＋ ${extra}. Βρες το y για x ＝ ${x}.`,
      correctNumber: y,
      correctDisplay: <span className="font-mono">y ＝ {y}</span>,
      explanation: isEn
        ? `Substitute x ＝ ${x}: y ＝ ${valEach} · ${x} ＋ ${extra} ＝ ${y} €.`
        : `Αντικαθιστούμε x ＝ ${x}: y ＝ ${valEach} · ${x} ＋ ${extra} ＝ ${y} €.`,
      tableData: [
        { step: '1', op: `x ＝ ${x}`, res: `${valEach}·${x} ＋ ${extra}` },
        { step: '2', op: isEn ? 'Total y' : 'Σύνολο y', res: `y ＝ ${y} €` },
      ],
      diagram: { left: `x ＝ ${x}`, mid: `${valEach}x＋${extra}`, right: `${y} €` },
    });
  }
  // =========================================================================
  // Q11 (mcq) — 10 παραλλαγές ερμηνείας συμμεταβολής με αναλυτική αλγεβρική απόδειξη
  // =========================================================================
  {
    const k = randInt(-6, 6);
    const safeK = k === 0 ? 3 : k;
    const c = randInt(2, 9);
    const dx = randInt(1, 4);
    const dy = safeK * dx;
    const kParen = safeK < 0 ? `(${safeK})` : `${safeK}`;

    const correctOpt = {
      id: 'ok',
      label: (
        <span>
          {dy >= 0
            ? isEn
              ? `y increases by ${dy}`
              : `Το y αυξάνεται κατά ${dy}`
            : isEn
            ? `y decreases by ${Math.abs(dy)}`
            : `Το y μειώνεται κατά ${Math.abs(dy)}`}
        </span>
      ),
    };
    const distractors = [
      {
        id: 'd1',
        label: (
          <span>
            {dy >= 0
              ? isEn
                ? `y decreases by ${dy}`
                : `Το y μειώνεται κατά ${dy}`
              : isEn
              ? `y increases by ${Math.abs(dy)}`
              : `Το y αυξάνεται κατά ${Math.abs(dy)}`}
          </span>
        ),
      },
      { id: 'd2', label: <span>{isEn ? `y increases by ${dx}` : `Το y αυξάνεται κατά ${dx}`}</span> },
      { id: 'd3', label: <span>{isEn ? 'y stays unchanged' : 'Το y μένει σταθερό'}</span> },
    ];

    list.push({
      id: 'q11',
      type: 'mcq',
      prompt: isEn
        ? `In y ＝ ${safeK}x ＋ ${c}, when x increases by ${dx}, how does y change?`
        : `Στη συνάρτηση y ＝ ${safeK}x ＋ ${c}, όταν το x αυξάνεται κατά ${dx}, πώς μεταβάλλεται το y;`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: isEn
        ? `Initial value: y₁ ＝ ${safeK}x ＋ ${c}. Replacing x with (x ＋ ${dx}) gives y₂ ＝ ${kParen}(x ＋ ${dx}) ＋ ${c} ＝ ${safeK}x ${fmtSigned(dy)} ＋ ${c}. Subtracting y₂ － y₁ ＝ (${safeK}x ${fmtSigned(dy)} ＋ ${c}) － (${safeK}x ＋ ${c}) ＝ ${dy}, so y ${dy >= 0 ? `increases by ${dy}` : `decreases by ${Math.abs(dy)}`}.`
        : `Αρχική τιμή: y₁ ＝ ${safeK}x ＋ ${c}. Αντικαθιστούμε το x με (x ＋ ${dx}): y₂ ＝ ${kParen}(x ＋ ${dx}) ＋ ${c} ＝ ${safeK}x ${fmtSigned(dy)} ＋ ${c}. Βρίσκουμε τη διαφορά: Δy ＝ y₂ － y₁ ＝ (${safeK}x ${fmtSigned(dy)} ＋ ${c}) － (${safeK}x ＋ ${c}) ＝ ${dy}, άρα το y ${dy >= 0 ? `αυξάνεται κατά ${dy}` : `μειώνεται κατά ${Math.abs(dy)}`}.`,
      tableData: [
        {
          step: '1',
          op: isEn ? 'Initial value y₁' : 'Αρχική τιμή y₁',
          res: `y₁ ＝ ${safeK}x ＋ ${c}`,
        },
        {
          step: '2',
          op: isEn ? `Substitute x → x ＋ ${dx}` : `Αντικατάσταση x → x ＋ ${dx}`,
          res: `y₂ ＝ ${kParen}(x ＋ ${dx}) ＋ ${c} ＝ ${safeK}x ${fmtSigned(dy)} ＋ ${c}`,
        },
        {
          step: '3',
          op: isEn ? 'Compute change Δy ＝ y₂ － y₁' : 'Υπολογισμός μεταβολής Δy ＝ y₂ － y₁',
          res: `Δy ＝ ${kParen} · ${dx} ＝ ${dy}`,
        },
      ],
      diagram: { left: `Δx ＝ ＋${dx}`, mid: `${kParen} · ${dx}`, right: `Δy ＝ ${dy}` },
    });
  }

  // =========================================================================
  // Q12 (input) — 10 παραλλαγές αναλυτικού υπολογισμού από σύνθετο τύπο συνάρτησης
  // =========================================================================
  {
    const a = randInt(2, 6) * (Math.random() > 0.65 ? -1 : 1);
    const b = randInt(-7, 8);
    const safeB = b === 0 ? 4 : b;
    const x = randInt(-4, 7);
    const isParen = randInt(1, 2) === 1;
    const xParen = x < 0 ? `(${x})` : `${x}`;
    const aParen = a < 0 ? `(${a})` : `${a}`;

    if (isParen) {
      const innerSum = x + safeB;
      const innerParen = innerSum < 0 ? `(${innerSum})` : `${innerSum}`;
      const y = a * innerSum;
      const rule = `y ＝ ${a}(x ${fmtSigned(safeB)})`;

      list.push({
        id: 'q12',
        type: 'input',
        unit: '',
        prompt: isEn
          ? `Given ${rule}, find y when x ＝ ${x}.`
          : `Δίνεται η συνάρτηση ${rule}. Βρες το y για x ＝ ${x}.`,
        correctNumber: y,
        correctDisplay: <span className="font-mono">y ＝ {y}</span>,
        explanation: isEn
          ? `Substitute x ＝ ${x}: y ＝ ${a}(${xParen} ${fmtSigned(safeB)}). First compute inside the parentheses: ${xParen} ${fmtSigned(safeB)} ＝ ${innerSum}. Then multiply by ${a}: y ＝ ${aParen} · ${innerParen} ＝ ${y}.`
          : `Αντικαθιστούμε x ＝ ${x}: y ＝ ${a}(${xParen} ${fmtSigned(safeB)}). Πρώτα υπολογίζουμε την παρένθεση: ${xParen} ${fmtSigned(safeB)} ＝ ${innerSum}. Στη συνέχεια πολλαπλασιάζουμε με το ${a}: y ＝ ${aParen} · ${innerParen} ＝ ${y}.`,
        tableData: [
          {
            step: '1',
            op: isEn ? `Substitute x ＝ ${x}` : `Αντικατάσταση x ＝ ${x}`,
            res: `y ＝ ${a}(${xParen} ${fmtSigned(safeB)})`,
          },
          {
            step: '2',
            op: isEn ? 'Compute inside parentheses' : 'Πράξη μέσα στην παρένθεση',
            res: `${xParen} ${fmtSigned(safeB)} ＝ ${innerSum}`,
          },
          {
            step: '3',
            op: isEn ? `Multiply by ${a}` : `Πολλαπλασιασμός με ${a}`,
            res: `y ＝ ${aParen} · ${innerParen} ＝ ${y}`,
          },
        ],
        diagram: { left: `x ＝ ${x}`, mid: `${aParen} · ${innerParen}`, right: `y ＝ ${y}` },
      });
    } else {
      const prod = a * x;
      const y = prod + safeB;
      const rule = `y ＝ ${a}x ${fmtSigned(safeB)}`;

      list.push({
        id: 'q12',
        type: 'input',
        unit: '',
        prompt: isEn
          ? `Compute y from ${rule} when x ＝ ${x}:`
          : `Υπολόγισε το y από τον τύπο ${rule} όταν x ＝ ${x}:`,
        correctNumber: y,
        correctDisplay: <span className="font-mono">y ＝ {y}</span>,
        explanation: isEn
          ? `Substitute x ＝ ${x}: y ＝ ${aParen} · ${xParen} ${fmtSigned(safeB)}. Perform multiplication first: ${aParen} · ${xParen} ＝ ${prod}. Then add/subtract: y ＝ ${prod} ${fmtSigned(safeB)} ＝ ${y}.`
          : `Αντικαθιστούμε x ＝ ${x}: y ＝ ${aParen} · ${xParen} ${fmtSigned(safeB)}. Κάνουμε πρώτα τον πολλαπλασιασμό: ${aParen} · ${xParen} ＝ ${prod}. Έπειτα εκτελούμε την πρόσθεση/αφαίρεση: y ＝ ${prod} ${fmtSigned(safeB)} ＝ ${y}.`,
        tableData: [
          {
            step: '1',
            op: isEn ? `Substitute x ＝ ${x}` : `Αντικατάσταση x ＝ ${x}`,
            res: `y ＝ ${aParen} · ${xParen} ${fmtSigned(safeB)}`,
          },
          {
            step: '2',
            op: isEn ? 'Perform multiplication first' : 'Πρώτα ο πολλαπλασιασμός',
            res: `${aParen} · ${xParen} ＝ ${prod}`,
          },
          {
            step: '3',
            op: isEn ? 'Final addition / subtraction' : 'Τελική πρόσθεση / αφαίρεση',
            res: `y ＝ ${prod} ${fmtSigned(safeB)} ＝ ${y}`,
          },
        ],
        diagram: { left: `x ＝ ${x}`, mid: `${prod} ${fmtSigned(safeB)}`, right: `y ＝ ${y}` },
      });
    }
  }
  return list;
}

export default function SinartisiExercisesPage() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const t = I18N[locale];

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const generateNewSet = useCallback(() => {
    setQuestions(buildQuestions(locale));
    setAnswers({});
    setSubmitted(false);
    setScore(0);
  }, [locale]);

  useEffect(() => {
    generateNewSet();
  }, [generateNewSet]);

  const handleSelect = (qId, val) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const isAnswered = (q) => {
    const v = answers[q.id];
    if (q.type === 'tf') return typeof v === 'boolean';
    if (q.type === 'mcq') return Boolean(v);
    if (q.type === 'input') return !Number.isNaN(parseNumericAnswer(v));
    return false;
  };

  const isCorrect = (q) => {
    const v = answers[q.id];
    if (q.type === 'tf') return v === q.correctBool;
    if (q.type === 'mcq') return v === q.correctId;
    if (q.type === 'input') {
      const parsed = parseNumericAnswer(v);
      return !Number.isNaN(parsed) && Math.abs(parsed - q.correctNumber) < 1e-6;
    }
    return false;
  };

  const handleCheck = () => {
    let total = 0;
    for (const q of questions) {
      if (isCorrect(q)) total += 1;
    }
    setScore(total);
    setSubmitted(true);
  };

  const answeredCount = questions.filter(isAnswered).length;
  const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  const baseUrl = locale === 'en' ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Quiz',
    name: extractPlainText(t.title),
    description: extractPlainText(t.metaDesc),
    inLanguage: locale,
    educationalLevel: "Β' ΓΥΜΝΑΣΙΟΥ",
    typicalAgeRange: '13-14',
    isAccessibleForFree: true,
    url: `${baseUrl}/b-gymnasiou/14-sinartisi-ask`,
    provider: {
      '@id': 'https://learnmaths.gr/#organization',
    },
    hasPart: questions.map((q, idx) => ({
      '@type': 'Question',
      position: idx + 1,
      text: extractPlainText(q.prompt),
      acceptedAnswer: {
        '@type': 'Answer',
        position: 1,
        text: extractPlainText(q.correctDisplay),
        answerExplanation: extractPlainText(q.explanation),
      },
      suggestedAnswer:
        q.type === 'mcq'
          ? q.options.map((opt, oIdx) => ({
              '@type': 'Answer',
              position: oIdx + 1,
              text: extractPlainText(opt.label),
            }))
          : undefined,
    })),
  };

  const actionButton = (
    <Link
      href="/b-gymnasiou/14-sinartisi"
      locale={locale}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs sm:text-sm shadow-sm transition-colors"
    >
      <span>{toCleanUppercase(t.backText)}</span>
    </Link>
  );

  return (
    <Layout
      title={t.pageTitle}
      description={t.metaDesc}
      jsonLd={jsonLd}
      actionButton={actionButton}
      backUrl="/b-gymnasiou/14-sinartisi"
      backText={t.backText}
    >
      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] 8k:max-w-[5120px] mx-auto px-3 sm:px-6 lg:px-12 2xl:px-16 4k:px-24 8k:px-32 py-4 sm:py-6 pb-28 sm:pb-36 overflow-x-hidden text-slate-800 box-border">
        {/* Header */}
        <section className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 sm:p-8 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 min-w-0">
          <div className="min-w-0">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-extrabold tracking-wide mb-2">
              <span>{toCleanUppercase(t.chapterBadge)}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 mb-1.5 break-words [overflow-wrap:anywhere]">
              {t.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 break-words [overflow-wrap:anywhere]">
              {t.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={generateNewSet}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs sm:text-sm shadow transition-all cursor-pointer"
          >
            <span>{toCleanUppercase(t.newBtn)}</span>
          </button>
        </section>

        {/* Questions List */}
        <section className="space-y-6 min-w-0">
          {questions.map((q, idx) => {
            const ok = submitted && isCorrect(q);

            return (
              <article
                key={q.id}
                className={`rounded-3xl border bg-white p-5 sm:p-7 shadow-sm transition-colors min-w-0 ${
                  submitted
                    ? ok
                      ? 'border-emerald-300'
                      : 'border-rose-300'
                    : 'border-slate-200'
                }`}
              >
                <div className="flex items-start gap-3.5 mb-4 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white font-black flex items-center justify-center text-sm shrink-0">
                    {idx + 1}
                  </span>
                  <div className="text-base sm:text-lg font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere] min-w-0">
                    {q.prompt}
                  </div>
                </div>

                {q.type === 'tf' && (
                  <div className="flex flex-wrap gap-3 sm:pl-12">
                    {[
                      { val: true, text: t.trueBtn },
                      { val: false, text: t.falseBtn },
                    ].map((opt) => {
                      const active = answers[q.id] === opt.val;
                      return (
                        <button
                          key={String(opt.val)}
                          type="button"
                          disabled={submitted}
                          onClick={() => handleSelect(q.id, opt.val)}
                          className={`px-5 py-2.5 rounded-2xl text-sm font-extrabold border transition-all cursor-pointer ${
                            active
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                              : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-indigo-300'
                          }`}
                        >
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>
                )}

                {q.type === 'mcq' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:pl-12 min-w-0">
                    {q.options.map((opt) => {
                      const active = answers[q.id] === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={submitted}
                          onClick={() => handleSelect(q.id, opt.id)}
                          className={`px-4 py-3 rounded-2xl text-left text-sm sm:text-base font-bold border transition-all cursor-pointer min-w-0 break-words [overflow-wrap:anywhere] ${
                            active
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                              : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-indigo-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {q.type === 'input' && (
                  <div className="flex flex-wrap items-center gap-2.5 sm:pl-12">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono font-black text-slate-800">
                      ＝
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      disabled={submitted}
                      value={answers[q.id] ?? ''}
                      onChange={(e) => handleSelect(q.id, e.target.value)}
                      placeholder={t.inputPlaceholder}
                      className="w-40 sm:w-48 rounded-2xl border border-slate-300 bg-white px-4 py-2.5 text-sm sm:text-base font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {q.unit ? (
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold text-slate-600">
                        {q.unit}
                      </span>
                    ) : null}
                  </div>
                )}

                {/* No-Giveaway Feedback: εμφανίζεται μόνο μετά την υποβολή */}
                {submitted && (
                  <div className="mt-5 pt-4 border-t border-slate-100 space-y-3 sm:pl-12 min-w-0">
                    <div
                      className={`inline-flex flex-wrap items-center gap-x-1.5 gap-y-1 rounded-2xl px-4 py-2 text-xs sm:text-sm font-extrabold break-words [overflow-wrap:anywhere] max-w-full ${
                        ok ? 'bg-emerald-100 text-emerald-950' : 'bg-rose-100 text-rose-950'
                      }`}
                    >
                      <span>{ok ? t.correctPrefix : t.wrongPrefix}</span>
                      <span>{q.correctDisplay}</span>
                    </div>

                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3 min-w-0">
                      <div className="text-sm font-black text-slate-900">{t.solHeading}</div>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed break-words [overflow-wrap:anywhere]">
                        {q.explanation}
                      </p>

                      {q.diagram && (
                        <div className="w-full overflow-hidden rounded-xl bg-white border border-slate-200 px-3 py-2 flex justify-center">
                          <svg
                            viewBox="0 0 360 44"
                            className="w-full max-w-[360px] h-auto block select-none"
                            role="img"
                            aria-label={t.diagramAria}
                          >
                            <rect x="4" y="6" width="104" height="32" rx="7" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.4" />
                            <text x="56" y="26" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1e1b4b" fontFamily="monospace">
                              {q.diagram.left}
                            </text>
                            <text x="119" y="26" textAnchor="middle" fontSize="12" fontWeight="900" fill="#475569" fontFamily="monospace">
                              →
                            </text>
                            <rect x="130" y="6" width="114" height="32" rx="7" fill="#f8fafc" stroke="#64748b" strokeWidth="1.4" />
                            <text x="187" y="26" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0f172a" fontFamily="monospace">
                              {q.diagram.mid}
                            </text>
                            <text x="255" y="26" textAnchor="middle" fontSize="12" fontWeight="900" fill="#059669" fontFamily="monospace">
                              →
                            </text>
                            <rect x="266" y="6" width="90" height="32" rx="7" fill="#ecfdf5" stroke="#059669" strokeWidth="1.5" />
                            <text x="311" y="26" textAnchor="middle" fontSize="11" fontWeight="900" fill="#064e3b" fontFamily="monospace">
                              {q.diagram.right}
                            </text>
                          </svg>
                        </div>
                      )}

                      {q.tableData && q.tableData.length > 0 && (
                        <div className="hidden sm:block overflow-hidden rounded-xl border border-slate-200 bg-white">
                          <table className="w-full table-fixed text-xs sm:text-sm text-left">
                            <thead className="bg-slate-100 text-slate-800 font-extrabold">
                              <tr>
                                <th className="w-16 px-3 py-2">{t.colStep}</th>
                                <th className="w-1/2 px-3 py-2">{t.colOp}</th>
                                <th className="px-3 py-2">{t.colRes}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 font-mono">
                              {q.tableData.map((row) => (
                                <tr key={row.step}>
                                  <td className="px-3 py-2 font-bold text-indigo-700 break-words [overflow-wrap:anywhere]">
                                    {row.step}
                                  </td>
                                  <td className="px-3 py-2 font-sans text-slate-700 break-words [overflow-wrap:anywhere]">
                                    {row.op}
                                  </td>
                                  <td className="px-3 py-2 font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
                                    <span className="inline-flex flex-wrap items-center gap-1.5">
                                      {row.res}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      </div>

      {/* Sticky Bottom Score Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 shadow-xl">
        <div className="w-full max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] 8k:max-w-[5120px] mx-auto px-3 sm:px-6 lg:px-12 2xl:px-16 4k:px-24 8k:px-32 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-sm sm:text-base font-extrabold text-slate-800">
            <span>
              {t.answeredLabel}: {answeredCount} / {questions.length}
            </span>
            {submitted && (
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-100 text-emerald-950 px-3.5 py-1 text-sm font-black">
                {t.scoreLabel}: {score} / {questions.length} ({pct}%)
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleCheck}
            className="rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black px-6 py-2.5 text-sm sm:text-base shadow transition-all cursor-pointer"
          >
            {toCleanUppercase(t.checkBtn)}
          </button>
        </div>
      </div>
    </Layout>
  );
}