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

function renderFracNode(num, den, small = true) {
  const fr = reduceFraction(num, den);
  if (fr.isInt) {
    return <span className="font-mono">{fr.val}</span>;
  }
  return <Frac num={fr.num} den={fr.den} small={small} />;
}

function fmtSigned(val) {
  return val >= 0 ? `＋ ${val}` : `－ ${Math.abs(val)}`;
}

const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Γραφική Παράσταση y ＝ αx ＋ β, Παραλληλία και Κλίση | Κεφάλαιο 16 | Β' Γυμνασίου",
    metaDesc:
      "12 απαιτητικές δυναμικές ασκήσεις στη Β' Γυμνασίου πάνω στην ευθεία y = αx + β, την παραλληλία στην y = αx, τον πίνακα τιμών και την κλίση α.",
    chapterBadge: "ΚΕΦΑΛΑΙΟ 16 • Β' ΓΥΜΝΑΣΙΟΥ",
    backText: "Θεωρία",
    title: "Ασκήσεις: Γραφική Παράσταση y ＝ αx ＋ β, Παραλληλία και Κλίση",
    subtitle:
      "Λύσε τις 12 ασκήσεις και πάτησε «Έλεγχος» στη μπάρα στο κάτω μέρος για βαθμολογία και αναλυτική λύση.",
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
    diagramAria: "Διάγραμμα γραμμικής συνάρτησης",
    answeredLabel: "Απαντήθηκαν",
    checkBtn: "ΕΛΕΓΧΟΣ",
    scoreLabel: "Βαθμολογία",
  },
  en: {
    pageTitle: "Exercises: Graph of y ＝ ax ＋ b, Parallelism and Slope | Chapter 16 | 8th Grade",
    metaDesc:
      "12 challenging dynamic Grade 8 exercises on y = ax + b, parallelism to y = ax, table of values, and slope a.",
    chapterBadge: "CHAPTER 16 • 8TH GRADE",
    backText: "Theory",
    title: "Exercises: Graph of y ＝ ax ＋ b, Parallelism and Slope",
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
    diagramAria: "Linear function diagram",
    answeredLabel: "Answered",
    checkBtn: "CHECK",
    scoreLabel: "Score",
  },
};

function buildQuestions(locale) {
  const isEn = locale === 'en';
  const list = [];

  // =========================================================================
  // Q1 (input) — 15 παραλλαγές: εύρεση β από σημείο Μ(x₀, y₀) της y = αx + β
  // =========================================================================
  {
    const v = randInt(1, 15);
    const a = v % 2 === 0 ? -randInt(2, 8) : randInt(2, 8);
    const b = randInt(-12, 14);
    const x0 = v <= 7 ? -randInt(1, 6) : randInt(1, 7);
    const y0 = a * x0 + b;
    const prod = a * x0;
    list.push({
      id: 'q1',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `Point M(${x0}, ${y0}) lies on the line y ＝ ${a}x ＋ b. Find b.`
        : `Το σημείο Μ(${x0}, ${y0}) ανήκει στην ευθεία y ＝ ${a}x ＋ β. Βρες το β.`,
      correctNumber: b,
      correctDisplay: <span className="font-mono">β ＝ {b}</span>,
      explanation: isEn
        ? `Substitute x ＝ ${x0} and y ＝ ${y0}: ${y0} ＝ (${a})·(${x0}) ＋ b ⇔ ${y0} ＝ ${prod} ＋ b ⇔ b ＝ ${y0} ${fmtSigned(-prod)} ＝ ${b}.`
        : `Αντικαθιστούμε x ＝ ${x0} και y ＝ ${y0}: ${y0} ＝ (${a})·(${x0}) ＋ β ⇔ ${y0} ＝ ${prod} ＋ β ⇔ β ＝ ${y0} ${fmtSigned(-prod)} ＝ ${b}.`,
      tableData: [
        { step: '1', op: isEn ? 'Substitute (x, y)' : 'Αντικατάσταση (x, y)', res: `${y0} ＝ ${prod} ＋ β` },
        { step: '2', op: isEn ? 'Solve for b' : 'Λύση για β', res: `β ＝ ${y0} ${fmtSigned(-prod)} ＝ ${b}` },
      ],
      diagram: { left: `Μ(${x0}, ${y0})`, mid: `${a}x＋β`, right: `β ＝ ${b}` },
    });
  }

  // =========================================================================
  // Q2 (tf) — 15 παραλλαγές: παραλληλία στην y = αx, διέλευση από Ο(0, 0) & τομή άξονα y
  // =========================================================================
  {
    const v = randInt(1, 15);
    const isTrue = Math.random() > 0.5;
    if (v <= 5) {
      const a = randInt(2, 8) * (v % 2 === 0 ? -1 : 1);
      const b = isTrue ? randInt(1, 8) * (Math.random() > 0.5 ? 1 : -1) : 0;
      const eq = `y ＝ ${a}x ${fmtSigned(b)}`;
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: isEn
          ? `True or False: The graph of ${eq} does NOT pass through origin O(0, 0).`
          : `Σωστό ή Λάθος: Η γραφική παράσταση της ${eq} ΔΕΝ διέρχεται από την αρχή των αξόνων Ο(0, 0).`,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn
          ? `At x ＝ 0, y ＝ ${b}. It does not pass through O(0, 0) if and only if b ≠ 0.`
          : `Για x ＝ 0 είναι y ＝ ${b}. Η ευθεία δεν διέρχεται από το Ο(0, 0) όταν β ≠ 0.`,
        tableData: [{ step: '1', op: 'x ＝ 0', res: `y ＝ ${b}` }],
        diagram: { left: eq, mid: `x＝0 ⇒ y＝${b}`, right: isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος' },
      });
    } else if (v <= 10) {
      const a = randInt(2, 7);
      const b1 = randInt(1, 8);
      const b2 = isTrue ? -randInt(1, 8) : randInt(1, 8);
      const a2 = isTrue ? a : -a;
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: isEn
          ? `True or False: The line y ＝ ${a}x ＋ ${b1} is parallel to y ＝ ${a2}x ${fmtSigned(b2)}.`
          : `Σωστό ή Λάθος: Η ευθεία y ＝ ${a}x ＋ ${b1} είναι παράλληλη στην ευθεία y ＝ ${a2}x ${fmtSigned(b2)}.`,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn
          ? `Parallel lines have equal slopes. Here the slopes are ${a} and ${a2}.`
          : `Οι παράλληλες ευθείες έχουν ίσες κλίσεις. Εδώ οι κλίσεις είναι ${a} και ${a2}.`,
        tableData: [{ step: '1', op: isEn ? 'Compare slopes' : 'Σύγκριση κλίσεων', res: `${a} ${isTrue ? '＝' : '≠'} ${a2}` }],
        diagram: { left: `α₁ ＝ ${a}`, mid: `α₂ ＝ ${a2}`, right: isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος' },
      });
    } else {
      const a = randInt(2, 7);
      const b = randInt(1, 9);
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: isEn
          ? `True or False: The graph of y ＝ ${a}x ＋ ${b} crosses the y-axis at (0, ${isTrue ? b : -b}).`
          : `Σωστό ή Λάθος: Η γραφική παράσταση της y ＝ ${a}x ＋ ${b} τέμνει τον άξονα y στο σημείο (0, ${isTrue ? b : -b}).`,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn
          ? `For x ＝ 0: y ＝ ${a}·0 ＋ ${b} ＝ ${b}, so the y-intercept is (0, ${b}).`
          : `Για x ＝ 0: y ＝ ${a}·0 ＋ ${b} ＝ ${b}, άρα το σημείο τομής με τον άξονα y είναι (0, ${b}).`,
        tableData: [{ step: '1', op: 'x ＝ 0', res: `(0, ${b})` }],
        diagram: { left: 'x ＝ 0', mid: `y ＝ ${b}`, right: isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος' },
      });
    }
  }

  // =========================================================================
  // Q3 (mcq) — 15 παραλλαγές: εύρεση εξίσωσης παράλληλης ευθείας από σημείο
  // =========================================================================
  {
    const a = randInt(-6, 7);
    const safeA = a === 0 ? 3 : a;
    const x0 = randInt(1, 6);
    const bTrue = randInt(-9, 10);
    const y0 = safeA * x0 + bTrue;
    const correctOpt = { id: 'ok', label: <span className="font-mono">y ＝ {safeA}x {fmtSigned(bTrue)}</span> };
    const distractors = [
      { id: 'd1', label: <span className="font-mono">y ＝ {safeA}x {fmtSigned(-bTrue)}</span> },
      { id: 'd2', label: <span className="font-mono">y ＝ {-safeA}x {fmtSigned(bTrue)}</span> },
      { id: 'd3', label: <span className="font-mono">y ＝ {safeA}x</span> },
    ];
    list.push({
      id: 'q3',
      type: 'mcq',
      prompt: isEn
        ? `Find the line parallel to y ＝ ${safeA}x that passes through point A(${x0}, ${y0}).`
        : `Βρες την ευθεία που είναι παράλληλη στην y ＝ ${safeA}x και διέρχεται από το σημείο Α(${x0}, ${y0}).`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: isEn
        ? `Slope is α ＝ ${safeA}. Substitute A(${x0}, ${y0}): ${y0} ＝ (${safeA})·${x0} ＋ β ⇔ β ＝ ${bTrue}, so y ＝ ${safeA}x ${fmtSigned(bTrue)}.`
        : `Η κλίση είναι α ＝ ${safeA}. Αντικαθιστούμε το Α(${x0}, ${y0}): ${y0} ＝ (${safeA})·${x0} ＋ β ⇔ β ＝ ${bTrue}, άρα y ＝ ${safeA}x ${fmtSigned(bTrue)}.`,
      tableData: [
        { step: '1', op: isEn ? 'Parallel slope' : 'Παράλληλη κλίση', res: `α ＝ ${safeA}` },
        { step: '2', op: isEn ? 'Find β' : 'Εύρεση β', res: `β ＝ ${bTrue}` },
      ],
      diagram: { left: `α ＝ ${safeA}`, mid: `Α(${x0}, ${y0})`, right: `β ＝ ${bTrue}` },
    });
  }

  // =========================================================================
  // Q4 (input) — 15 παραλλαγές: συμπλήρωση πίνακα τιμών y = αx + β
  // =========================================================================
  {
    const a = randInt(-6, 7);
    const safeA = a === 0 ? 2 : a;
    const b = randInt(-10, 11);
    const x = randInt(-6, 7);
    const y = safeA * x + b;
    list.push({
      id: 'q4',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `In the table of values for y ＝ ${safeA}x ${fmtSigned(b)}, find y when x ＝ ${x}.`
        : `Στον πίνακα τιμών της συνάρτησης y ＝ ${safeA}x ${fmtSigned(b)}, βρες το y όταν x ＝ ${x}.`,
      correctNumber: y,
      correctDisplay: <span className="font-mono">y ＝ {y}</span>,
      explanation: isEn
        ? `Compute y ＝ (${safeA})·(${x}) ${fmtSigned(b)} ＝ ${safeA * x} ${fmtSigned(b)} ＝ ${y}.`
        : `Υπολογίζουμε y ＝ (${safeA})·(${x}) ${fmtSigned(b)} ＝ ${safeA * x} ${fmtSigned(b)} ＝ ${y}.`,
      tableData: [
        { step: '1', op: isEn ? 'Multiply α · x' : 'Γινόμενο α · x', res: `${safeA * x}` },
        { step: '2', op: isEn ? 'Add β' : 'Προσθήκη β', res: `y ＝ ${y}` },
      ],
      diagram: { left: `x ＝ ${x}`, mid: `${safeA}x${fmtSigned(b)}`, right: `y ＝ ${y}` },
    });
  }

  // =========================================================================
  // Q5 (mcq) — 15 παραλλαγές: κλίση της ευθείας y = αx + β (με <Frac> όπου χρειάζεται)
  // =========================================================================
  {
    const v = randInt(1, 15);
    if (v <= 10) {
      const a = randInt(-8, 8);
      const safeA = a === 0 ? 4 : a;
      const b = randInt(1, 14) * (Math.random() > 0.5 ? 1 : -1);
      const correctOpt = { id: 'ok', label: <span className="font-mono">α ＝ {safeA}</span> };
      const distractors = [
        { id: 'd1', label: <span className="font-mono">α ＝ {b}</span> },
        { id: 'd2', label: <span className="font-mono">α ＝ {-safeA}</span> },
        { id: 'd3', label: <span className="font-mono">α ＝ {safeA + b}</span> },
      ];
      list.push({
        id: 'q5',
        type: 'mcq',
        prompt: isEn
          ? `What is the slope α of the line y ＝ ${safeA}x ${fmtSigned(b)}?`
          : `Ποια είναι η κλίση α της ευθείας y ＝ ${safeA}x ${fmtSigned(b)};`,
        options: ensureFourUniqueOptions(correctOpt, distractors),
        correctId: 'ok',
        correctDisplay: correctOpt.label,
        explanation: isEn
          ? `In y ＝ αx ＋ β, the slope is α ＝ ${safeA}, while the vertical shift is β ＝ ${b}.`
          : `Στη σχέση y ＝ αx ＋ β, η κλίση είναι α ＝ ${safeA} και η κατακόρυφη μετατόπιση είναι β ＝ ${b}.`,
        tableData: [{ step: '1', op: isEn ? 'Coefficient of x' : 'Συντελεστής του x', res: `α ＝ ${safeA}` }],
        diagram: { left: `y ＝ ${safeA}x${fmtSigned(b)}`, mid: `β ＝ ${b}`, right: `α ＝ ${safeA}` },
      });
    } else {
      const numA = randInt(2, 7) * (Math.random() > 0.5 ? 1 : -1);
      const denA = randInt(3, 6);
      const b = randInt(1, 8);
      const fr = reduceFraction(numA, denA);
      const correctOpt = {
        id: 'ok',
        label: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
            <span>α ＝</span>
            <Frac num={fr.num} den={fr.den} small />
          </span>
        ),
      };
      const distractors = [
        {
          id: 'd1',
          label: (
            <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
              <span>α ＝</span>
              <Frac num={fr.den} den={Math.abs(fr.num)} small />
            </span>
          ),
        },
        { id: 'd2', label: <span className="font-mono">α ＝ {b}</span> },
        { id: 'd3', label: <span className="font-mono">α ＝ {fr.num}</span> },
      ];
      list.push({
        id: 'q5',
        type: 'mcq',
        prompt: isEn
          ? `Find the slope α of the line y ＝ (${numA}x) : ${denA} ＋ ${b}:`
          : `Βρες την κλίση α της ευθείας y ＝ (${numA}x) : ${denA} ＋ ${b}:`,
        options: ensureFourUniqueOptions(correctOpt, distractors),
        correctId: 'ok',
        correctDisplay: correctOpt.label,
        explanation: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span>{isEn ? 'Rewrite as y ＝' : 'Γράφουμε ως y ＝'}</span>
            <Frac num={fr.num} den={fr.den} small />
            <span>{`x ＋ ${b}, so slope α ＝`}</span>
            <Frac num={fr.num} den={fr.den} small />
            <span>.</span>
          </span>
        ),
        tableData: [
          {
            step: '1',
            op: isEn ? 'Slope α' : 'Κλίση α',
            res: (
              <span className="inline-flex items-center gap-1">
                <span>α ＝</span>
                <Frac num={fr.num} den={fr.den} small />
              </span>
            ),
          },
        ],
        diagram: { left: `(${numA}x)/${denA}`, mid: `＋ ${b}`, right: `α ＝ ${fr.num}/${fr.den}` },
      });
    }
  }

  // =========================================================================
  // Q6 (tf) — 15 παραλλαγές: έλεγχος αν σημείο ανήκει στην y = αx + β
  // =========================================================================
  {
    const a = randInt(-6, 6);
    const safeA = a === 0 ? 3 : a;
    const b = randInt(-8, 9);
    const x0 = randInt(-5, 6);
    const yTrue = safeA * x0 + b;
    const isTrue = Math.random() > 0.5;
    const yTest = isTrue ? yTrue : yTrue + randInt(1, 5);
    list.push({
      id: 'q6',
      type: 'tf',
      prompt: isEn
        ? `True or False: Point (${x0}, ${yTest}) lies on the graph of y ＝ ${safeA}x ${fmtSigned(b)}.`
        : `Σωστό ή Λάθος: Το σημείο (${x0}, ${yTest}) ανήκει στη γραφική παράσταση της y ＝ ${safeA}x ${fmtSigned(b)}.`,
      correctBool: isTrue,
      correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
      explanation: isEn
        ? `For x ＝ ${x0}: y ＝ (${safeA})·(${x0}) ${fmtSigned(b)} ＝ ${yTrue}. Since ${yTest} ${isTrue ? '＝' : '≠'} ${yTrue}, the point ${isTrue ? 'lies' : 'does not lie'} on the graph.`
        : `Για x ＝ ${x0}: y ＝ (${safeA})·(${x0}) ${fmtSigned(b)} ＝ ${yTrue}. Επειδή ${yTest} ${isTrue ? '＝' : '≠'} ${yTrue}, το σημείο ${isTrue ? 'ανήκει' : 'δεν ανήκει'} στη γραφική παράσταση.`,
      tableData: [{ step: '1', op: `x ＝ ${x0}`, res: `y ＝ ${yTrue}` }],
      diagram: { left: `(${x0}, ${yTest})`, mid: `y ＝ ${yTrue}`, right: isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος' },
    });
  }

  // =========================================================================
  // Q7 (input) — 15 παραλλαγές: εύρεση x όταν δίνεται το y στην y = αx + β
  // =========================================================================
  {
    const a = randInt(2, 7);
    const b = randInt(-9, 10);
    const x = randInt(-5, 7);
    const y = a * x + b;
    const diff = y - b;
    list.push({
      id: 'q7',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `Given y ＝ ${a}x ${fmtSigned(b)}, find x when y ＝ ${y}.`
        : `Δίνεται η συνάρτηση y ＝ ${a}x ${fmtSigned(b)}. Βρες το x όταν y ＝ ${y}.`,
      correctNumber: x,
      correctDisplay: <span className="font-mono">x ＝ {x}</span>,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{`${y} ＝ ${a}x ${fmtSigned(b)} ⇔ ${a}x ＝ ${diff} ⇔ x ＝`}</span>
          <Frac num={diff} den={a} small />
          <span>{`＝ ${x}.`}</span>
        </span>
      ),
      tableData: [
        { step: '1', op: isEn ? 'Isolate ax' : 'Απομόνωση αx', res: `${a}x ＝ ${diff}` },
        {
          step: '2',
          op: isEn ? 'Divide by a' : 'Διαίρεση με α',
          res: (
            <span className="inline-flex items-center gap-1">
              <span>x ＝</span>
              <Frac num={diff} den={a} small />
              <span>{`＝ ${x}`}</span>
            </span>
          ),
        },
      ],
      diagram: { left: `y ＝ ${y}`, mid: `${a}x ＝ ${diff}`, right: `x ＝ ${x}` },
    });
  }

  // =========================================================================
  // Q8 (mcq) — 15 παραλλαγές: συμμεταβολή Δy όταν αλλάζει το x κατά Δx
  // =========================================================================
  {
    const a = randInt(-7, 7);
    const safeA = a === 0 ? 3 : a;
    const b = randInt(-8, 12);
    const dx = randInt(1, 5);
    const dy = safeA * dx;
    const correctOpt = { id: 'ok', label: <span className="font-mono">Δy ＝ {dy}</span> };
    const distractors = [
      { id: 'd1', label: <span className="font-mono">Δy ＝ {-dy}</span> },
      { id: 'd2', label: <span className="font-mono">Δy ＝ {dy + b}</span> },
      { id: 'd3', label: <span className="font-mono">Δy ＝ {dx}</span> },
    ];
    list.push({
      id: 'q8',
      type: 'mcq',
      prompt: isEn
        ? `For y ＝ ${safeA}x ${fmtSigned(b)}, when x increases by Δx ＝ ${dx}, what is Δy?`
        : `Στη συνάρτηση y ＝ ${safeA}x ${fmtSigned(b)}, όταν το x αυξάνεται κατά Δx ＝ ${dx}, ποια είναι η μεταβολή Δy;`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: isEn
        ? `In y ＝ αx ＋ β, Δy ＝ α · Δx ＝ (${safeA}) · ${dx} ＝ ${dy} (β cancels out).`
        : `Στη σχέση y ＝ αx ＋ β, Δy ＝ α · Δx ＝ (${safeA}) · ${dx} ＝ ${dy} (ο σταθερός όρος β απλοποιείται).`,
      tableData: [
        { step: '1', op: 'Δx', res: `${dx}` },
        { step: '2', op: 'Δy ＝ α · Δx', res: `(${safeA}) · ${dx} ＝ ${dy}` },
      ],
      diagram: { left: `Δx ＝ ${dx}`, mid: `× (${safeA})`, right: `Δy ＝ ${dy}` },
    });
  }

  // =========================================================================
  // Q9 (tf) — 15 παραλλαγές: μεταβολή Δy και παραλληλία
  // =========================================================================
  {
    const isTrue = Math.random() > 0.5;
    const a = randInt(2, 6);
    const b = randInt(1, 8);
    const dx = randInt(2, 4);
    const shownDy = isTrue ? a * dx : a * dx + 1;
    list.push({
      id: 'q9',
      type: 'tf',
      prompt: isEn
        ? `True or False: For y ＝ ${a}x ＋ ${b}, increasing x by ${dx} changes y by Δy ＝ ${shownDy}.`
        : `Σωστό ή Λάθος: Στη συνάρτηση y ＝ ${a}x ＋ ${b}, η αύξηση του x κατά ${dx} προκαλεί μεταβολή Δy ＝ ${shownDy}.`,
      correctBool: isTrue,
      correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
      explanation: isEn
        ? `Δy ＝ α · Δx ＝ ${a} · ${dx} ＝ ${a * dx}.`
        : `Δy ＝ α · Δx ＝ ${a} · ${dx} ＝ ${a * dx}.`,
      tableData: [{ step: '1', op: `Δx ＝ ${dx}`, res: `Δy ＝ ${a * dx}` }],
      diagram: { left: `Δx ＝ ${dx}`, mid: `α ＝ ${a}`, right: `Δy ＝ ${a * dx}` },
    });
  }

  // =========================================================================
  // Q10 (input) — 15 παραλλαγές: ρεαλιστικό πρόβλημα με πάγιο β και χρέωση α
  // =========================================================================
  {
    const a = randInt(2, 14);
    const b = randInt(5, 40);
    const x = randInt(2, 12);
    const y = a * x + b;
    list.push({
      id: 'q10',
      type: 'input',
      unit: '€',
      prompt: isEn
        ? `Total charge y (in €) is y ＝ ${a}x ＋ ${b}, where b ＝ ${b} € is the fixed fee and a ＝ ${a} € is the charge per unit x. Find y for x ＝ ${x}.`
        : `Η συνολική χρέωση y (σε €) δίνεται από y ＝ ${a}x ＋ ${b}, όπου β ＝ ${b} € το πάγιο και α ＝ ${a} € η χρέωση ανά μονάδα x. Βρες το y για x ＝ ${x}.`,
      correctNumber: y,
      correctDisplay: <span className="font-mono">y ＝ {y} €</span>,
      explanation: isEn
        ? `Substitute x ＝ ${x}: y ＝ ${a}·${x} ＋ ${b} ＝ ${a * x} ＋ ${b} ＝ ${y} €.`
        : `Αντικαθιστούμε x ＝ ${x}: y ＝ ${a}·${x} ＋ ${b} ＝ ${a * x} ＋ ${b} ＝ ${y} €.`,
      tableData: [
        { step: '1', op: isEn ? 'Variable charge' : 'Μεταβλητή χρέωση', res: `${a}·${x} ＝ ${a * x} €` },
        { step: '2', op: isEn ? 'Add fixed fee' : 'Προσθήκη παγίου', res: `${a * x} ＋ ${b} ＝ ${y} €` },
      ],
      diagram: { left: `x ＝ ${x}`, mid: `${a}x＋${b}`, right: `${y} €` },
    });
  }

  // =========================================================================
  // Q11 (mcq) — 15 παραλλαγές: κλίση α από σημείο με σταθερό όρο β (με <Frac>)
  // =========================================================================
  {
    const x0 = randInt(2, 7);
    const y0 = randInt(1, 6);
    const b = randInt(1, 5);
    const numA = y0 - b;
    const fr = reduceFraction(numA, x0);
    const correctOpt = {
      id: 'ok',
      label: (
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
          <span>α ＝</span>
          {renderFracNode(numA, x0, true)}
        </span>
      ),
    };
    const distractors = [
      {
        id: 'd1',
        label: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
            <span>α ＝</span>
            <Frac num={y0} den={x0} small />
          </span>
        ),
      },
      {
        id: 'd2',
        label: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
            <span>α ＝</span>
            <Frac num={x0} den={Math.max(1, Math.abs(numA))} small />
          </span>
        ),
      },
      { id: 'd3', label: <span className="font-mono">α ＝ {y0 + b}</span> },
    ];
    list.push({
      id: 'q11',
      type: 'mcq',
      prompt: isEn
        ? `Point (${x0}, ${y0}) lies on y ＝ αx ＋ ${b}. Find the slope α.`
        : `Το σημείο (${x0}, ${y0}) ανήκει στην ευθεία y ＝ αx ＋ ${b}. Βρες την κλίση α.`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{`${y0} ＝ α·${x0} ＋ ${b} ⇔ α·${x0} ＝ ${numA} ⇔ α ＝`}</span>
          {renderFracNode(numA, x0, true)}
          <span>.</span>
        </span>
      ),
      tableData: [
        { step: '1', op: isEn ? 'Subtract β' : 'Αφαίρεση β', res: `α·${x0} ＝ ${numA}` },
        {
          step: '2',
          op: isEn ? 'Solve for α' : 'Λύση για α',
          res: (
            <span className="inline-flex items-center gap-1">
              <span>α ＝</span>
              {renderFracNode(numA, x0, true)}
            </span>
          ),
        },
      ],
      diagram: { left: `(${x0}, ${y0})`, mid: `β ＝ ${b}`, right: fr.isInt ? `α ＝ ${fr.val}` : `${fr.num}/${fr.den}` },
    });
  }

  // =========================================================================
  // Q12 (input) — 15 παραλλαγές: υπολογισμός y με αναλυτικά βήματα
  // =========================================================================
  {
    const a = randInt(-6, 7);
    const safeA = a === 0 ? 3 : a;
    const b = randInt(-9, 10);
    const x = randInt(-4, 7);
    const prod = safeA * x;
    const y = prod + b;
    list.push({
      id: 'q12',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `Calculate y for y ＝ ${safeA}x ${fmtSigned(b)} when x ＝ ${x}:`
        : `Υπολόγισε το y για τη συνάρτηση y ＝ ${safeA}x ${fmtSigned(b)} όταν x ＝ ${x}:`,
      correctNumber: y,
      correctDisplay: <span className="font-mono">y ＝ {y}</span>,
      explanation: isEn
        ? `Step 1: Multiply (${safeA})·(${x}) ＝ ${prod}. Step 2: Add/subtract ${b}: ${prod} ${fmtSigned(b)} ＝ ${y}.`
        : `Βήμα 1: Πολλαπλασιάζουμε (${safeA})·(${x}) ＝ ${prod}. Βήμα 2: Προσθέτουμε/αφαιρούμε το ${b}: ${prod} ${fmtSigned(b)} ＝ ${y}.`,
      tableData: [
        { step: '1', op: isEn ? 'Multiplication' : 'Πολλαπλασιασμός', res: `(${safeA})·(${x}) ＝ ${prod}` },
        { step: '2', op: isEn ? 'Final value y' : 'Τελική τιμή y', res: `${prod} ${fmtSigned(b)} ＝ ${y}` },
      ],
      diagram: { left: `x ＝ ${x}`, mid: `${prod}${fmtSigned(b)}`, right: `y ＝ ${y}` },
    });
  }

  return list;
}

export default function YaxbExercisesPage() {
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
    url: `${baseUrl}/b-gymnasiou/17-yaxb-ask`,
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
      href="/b-gymnasiou/17-yaxb"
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
      backUrl="/b-gymnasiou/17-yaxb"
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