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
    pageTitle: "Ασκήσεις: Γραφική Παράσταση Συνάρτησης και Καρτεσιανές Συντεταγμένες | Κεφ. 14 | Β' Γυμνασίου",
    metaDesc:
      "12 απαιτητικές δυναμικές ασκήσεις (με 10 παραλλαγές ανά άσκηση) στη Β' Γυμνασίου πάνω στις καρτεσιανές συντεταγμένες, τα τεταρτημόρια και τη γραφική παράσταση συνάρτησης.",
    chapterBadge: "ΚΕΦΑΛΑΙΟ 14 • Β' ΓΥΜΝΑΣΙΟΥ",
    backText: "Θεωρία",
    title: "Ασκήσεις: Γραφική Παράσταση Συνάρτησης και Καρτεσιανές Συντεταγμένες",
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
    diagramAria: "Διάγραμμα συνάρτησης & συντεταγμένων",
    answeredLabel: "Απαντήθηκαν",
    checkBtn: "ΕΛΕΓΧΟΣ",
    scoreLabel: "Βαθμολογία",
  },
  en: {
    pageTitle: "Exercises: Graph of a Function and Cartesian Coordinates | Ch. 14 | 8th Grade",
    metaDesc:
      "12 challenging dynamic Grade 8 exercises (10 variants each) on Cartesian coordinates, quadrants, and function graphs.",
    chapterBadge: "CHAPTER 14 • 8TH GRADE",
    backText: "Theory",
    title: "Exercises: Graph of a Function and Cartesian Coordinates",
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
    diagramAria: "Function and coordinate diagram",
    answeredLabel: "Answered",
    checkBtn: "CHECK",
    scoreLabel: "Score",
  },
};

function buildQuestions(locale) {
  const isEn = locale === 'en';
  const list = [];

  // =========================================================================
  // Q1 (input) — 10 παραλλαγές: τεταγμένη y σημείου πάνω στη γραφική παράσταση
  // =========================================================================
  {
    const v = randInt(1, 10);
    const a = v % 2 === 0 ? -randInt(2, 6) : randInt(2, 6);
    const b = randInt(-9, 10);
    const x = v <= 5 ? -randInt(1, 6) : randInt(0, 6);
    const isParen = v % 5 === 0;
    const formulaLabel = isParen
      ? `y ＝ ${a}(x ${fmtSigned(b)})`
      : `y ＝ ${a}x ${fmtSigned(b)}`;
    const y = isParen ? a * (x + b) : a * x + b;
    list.push({
      id: 'q1',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `Point M(${x}, y) lies on the graph of ${formulaLabel}. Find y.`
        : `Το σημείο Μ(${x}, y) ανήκει στη γραφική παράσταση της ${formulaLabel}. Βρες το y.`,
      correctNumber: y,
      correctDisplay: <span className="font-mono">y ＝ {y}</span>,
      explanation: isEn
        ? `Substitute x ＝ ${x} into ${formulaLabel} to obtain y ＝ ${y}.`
        : `Αντικαθιστούμε x ＝ ${x} στη σχέση ${formulaLabel} και βρίσκουμε y ＝ ${y}.`,
      tableData: [
        { step: '1', op: isEn ? 'Substitute x' : 'Αντικατάσταση x', res: `x ＝ ${x}` },
        { step: '2', op: isEn ? 'Ordinate y' : 'Τεταγμένη y', res: `${y}` },
      ],
      diagram: { left: `x ＝ ${x}`, mid: formulaLabel, right: `(${x}, ${y})` },
    });
  }

  // =========================================================================
  // Q2 (tf) — 10 παραλλαγές: τεταρτημόρια, άξονες & αρχή αξόνων
  // =========================================================================
  {
    const v = randInt(1, 10);
    const isTrue = Math.random() > 0.5;
    if (v <= 4) {
      const x = -randInt(1, 7);
      const y = randInt(1, 7);
      const qClaim = isTrue ? 2 : 4;
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: isEn
          ? `True or False: Point (${x}, ${y}) lies in Quadrant ${qClaim}.`
          : `Σωστό ή Λάθος: Το σημείο (${x}, ${y}) βρίσκεται στο ${qClaim}ο τεταρτημόριο.`,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn
          ? `Since x < 0 and y > 0, point (${x}, ${y}) is in Quadrant 2.`
          : `Επειδή x < 0 και y > 0, το σημείο (${x}, ${y}) βρίσκεται στο 2ο τεταρτημόριο.`,
        tableData: [{ step: '1', op: isEn ? 'Signs (x, y)' : 'Πρόσημα (x, y)', res: '(-, +) → Q2 / 2ο' }],
        diagram: { left: `(${x}, ${y})`, mid: 'x < 0, y > 0', right: isEn ? 'Q2' : '2ο Τετ.' },
      });
    } else if (v <= 8) {
      const k = randInt(1, 8) * (v % 2 === 0 ? -1 : 1);
      const pt = isTrue ? `(${k}, 0)` : `(0, ${k})`;
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: isEn
          ? `True or False: Point ${pt} lies on the horizontal x-axis.`
          : `Σωστό ή Λάθος: Το σημείο ${pt} βρίσκεται πάνω στον οριζόντιο άξονα x.`,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn
          ? isTrue
            ? 'Points on the x-axis have second coordinate y ＝ 0.'
            : 'Points with x ＝ 0 lie on the vertical y-axis.'
          : isTrue
          ? 'Τα σημεία πάνω στον άξονα x έχουν τεταγμένη y ＝ 0.'
          : 'Τα σημεία με x ＝ 0 βρίσκονται στον κατακόρυφο άξονα y.',
        tableData: [{ step: '1', op: pt, res: isTrue ? 'y ＝ 0' : 'x ＝ 0' }],
        diagram: { left: pt, mid: isTrue ? 'y ＝ 0' : 'x ＝ 0', right: isTrue ? 'Σωστό' : 'Λάθος' },
      });
    } else {
      const pt = isTrue ? '(0, 0)' : '(0, 4)';
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: isEn
          ? `True or False: Point ${pt} is the origin of the Cartesian axes.`
          : `Σωστό ή Λάθος: Το σημείο ${pt} είναι η αρχή των καρτεσιανών αξόνων.`,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn
          ? 'The origin is O(0, 0) where both axes intersect.'
          : 'Η αρχή των αξόνων είναι το σημείο Ο(0, 0) όπου τέμνονται οι δύο άξονες.',
        tableData: [{ step: '1', op: isEn ? 'Origin' : 'Αρχή αξόνων', res: 'O(0, 0)' }],
        diagram: { left: pt, mid: 'O(0, 0)', right: isTrue ? 'Σωστό' : 'Λάθος' },
      });
    }
  }

  // =========================================================================
  // Q3 (mcq) — 10 παραλλαγές: σε ποιο τεταρτημόριο βρίσκεται το σημείο
  // =========================================================================
  {
    const x = randInt(1, 8) * (Math.random() > 0.5 ? 1 : -1);
    const y = randInt(1, 8) * (Math.random() > 0.5 ? 1 : -1);
    const trueQ = x > 0 && y > 0 ? 1 : x < 0 && y > 0 ? 2 : x < 0 && y < 0 ? 3 : 4;
    const labels = {
      1: isEn ? 'Quadrant I' : '1ο Τεταρτημόριο',
      2: isEn ? 'Quadrant II' : '2ο Τεταρτημόριο',
      3: isEn ? 'Quadrant III' : '3ο Τεταρτημόριο',
      4: isEn ? 'Quadrant IV' : '4ο Τεταρτημόριο',
    };
    const correctOpt = { id: `q${trueQ}`, label: <span>{labels[trueQ]}</span> };
    const distractors = [1, 2, 3, 4]
      .filter((qNum) => qNum !== trueQ)
      .map((qNum) => ({ id: `q${qNum}`, label: <span>{labels[qNum]}</span> }));
    list.push({
      id: 'q3',
      type: 'mcq',
      prompt: isEn
        ? `In which quadrant is point P(${x}, ${y}) located?`
        : `Σε ποιο τεταρτημόριο βρίσκεται το σημείο Π(${x}, ${y});`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: `q${trueQ}`,
      correctDisplay: correctOpt.label,
      explanation: isEn
        ? `Abscissa x is ${x > 0 ? 'positive' : 'negative'} and ordinate y is ${y > 0 ? 'positive' : 'negative'} → ${labels[trueQ]}.`
        : `Η τετμημένη x είναι ${x > 0 ? 'θετική' : 'αρνητική'} και η τεταγμένη y είναι ${y > 0 ? 'θετική' : 'αρνητική'} → ${labels[trueQ]}.`,
      tableData: [{ step: '1', op: `(${x}, ${y})`, res: labels[trueQ] }],
      diagram: { left: `x: ${x > 0 ? '+' : '-'}`, mid: `y: ${y > 0 ? '+' : '-'}`, right: labels[trueQ] },
    });
  }

  // =========================================================================
  // Q4 (input) — 10 παραλλαγές: τετμημένη x όταν δίνεται το y (με κλάσμα αν δεν διαιρείται ακριβώς)
  // =========================================================================
  {
    const v = randInt(1, 10);
    const a = randInt(2, 6);
    const b = randInt(-6, 8);
    if (v <= 7) {
      const x = randInt(-4, 6);
      const y = a * x + b;
      list.push({
        id: 'q4',
        type: 'input',
        unit: '',
        prompt: isEn
          ? `Point (x, ${y}) lies on the graph of y ＝ ${a}x ${fmtSigned(b)}. Find x.`
          : `Το σημείο (x, ${y}) ανήκει στη γραφική παράσταση της y ＝ ${a}x ${fmtSigned(b)}. Βρες το x.`,
        correctNumber: x,
        correctDisplay: <span className="font-mono">x ＝ {x}</span>,
        explanation: `${y} ＝ ${a}x ${fmtSigned(b)} ⇔ ${a}x ＝ ${y - b} ⇔ x ＝ ${x}.`,
        tableData: [
          { step: '1', op: `y ＝ ${y}`, res: `${a}x ${fmtSigned(b)} ＝ ${y}` },
          { step: '2', op: isEn ? 'Abscissa x' : 'Τετμημένη x', res: `${x}` },
        ],
        diagram: { left: `y ＝ ${y}`, mid: `${a}x${fmtSigned(b)}`, right: `x ＝ ${x}` },
      });
    } else {
      // Χρησιμοποιούμε input με δεκαδικό ή ακέραιο όταν διαιρείται ακριβώς (π.χ. x = -2)
      const x = -randInt(1, 5);
      const y = -a * x + b;
      list.push({
        id: 'q4',
        type: 'input',
        unit: '',
        prompt: isEn
          ? `Point (x, ${y}) lies on the graph of y ＝ -${a}x ${fmtSigned(b)}. Find x.`
          : `Το σημείο (x, ${y}) ανήκει στη γραφική παράσταση της y ＝ -${a}x ${fmtSigned(b)}. Βρες το x.`,
        correctNumber: x,
        correctDisplay: <span className="font-mono">x ＝ {x}</span>,
        explanation: `${y} ＝ -${a}x ${fmtSigned(b)} ⇔ -${a}x ＝ ${y - b} ⇔ x ＝ ${x}.`,
        tableData: [
          { step: '1', op: `y ＝ ${y}`, res: `-${a}x ${fmtSigned(b)} ＝ ${y}` },
          { step: '2', op: isEn ? 'Abscissa x' : 'Τετμημένη x', res: `${x}` },
        ],
        diagram: { left: `y ＝ ${y}`, mid: `-${a}x${fmtSigned(b)}`, right: `x ＝ ${x}` },
      });
    }
  }

  // =========================================================================
  // Q5 (mcq) — 10 παραλλαγές: ποιο σημείο ανήκει στη γραφική παράσταση (με κλάσματα/αρνητικούς)
  // =========================================================================
  {
    const v = randInt(1, 10);
    const a = v % 2 === 0 ? -randInt(2, 4) : randInt(2, 5);
    const b = randInt(-4, 7);
    const x0 = randInt(-2, 4);
    const y0 = a * x0 + b;
    const correctOpt = { id: 'ok', label: <span className="font-mono">({x0}, {y0})</span> };
    const distractors = [
      { id: 'd1', label: <span className="font-mono">({x0}, {y0 + 1})</span> },
      { id: 'd2', label: <span className="font-mono">({x0 + 1}, {y0})</span> },
      { id: 'd3', label: <span className="font-mono">({x0}, {y0 - 2})</span> },
    ];
    list.push({
      id: 'q5',
      type: 'mcq',
      prompt: isEn
        ? `Which point lies on the graph of y ＝ ${a}x ${fmtSigned(b)}?`
        : `Ποιο σημείο ανήκει στη γραφική παράσταση της συνάρτησης y ＝ ${a}x ${fmtSigned(b)};`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: isEn
        ? `For x ＝ ${x0}, y ＝ (${a})·(${x0}) ${fmtSigned(b)} ＝ ${y0}, giving (${x0}, ${y0}).`
        : `Για x ＝ ${x0} είναι y ＝ (${a})·(${x0}) ${fmtSigned(b)} ＝ ${y0}, άρα (${x0}, ${y0}).`,
      tableData: [{ step: '1', op: `x ＝ ${x0}`, res: `(${x0}, ${y0})` }],
      diagram: { left: `x ＝ ${x0}`, mid: `${a}x${fmtSigned(b)}`, right: `(${x0}, ${y0})` },
    });
  }

  // =========================================================================
  // Q6 (tf) — 10 παραλλαγές: έλεγχος ανήκει/δεν ανήκει στη γραφική παράσταση
  // =========================================================================
  {
    const a = randInt(-4, 5);
    const safeA = a === 0 ? 3 : a;
    const b = randInt(-5, 7);
    const x0 = randInt(-3, 5);
    const yTrue = safeA * x0 + b;
    const isTrue = Math.random() > 0.5;
    const yTest = isTrue ? yTrue : yTrue + randInt(1, 4);
    list.push({
      id: 'q6',
      type: 'tf',
      prompt: isEn
        ? `True or False: Point (${x0}, ${yTest}) lies on the graph of y ＝ ${safeA}x ${fmtSigned(b)}.`
        : `Σωστό ή Λάθος: Το σημείο (${x0}, ${yTest}) ανήκει στη γραφική παράσταση της y ＝ ${safeA}x ${fmtSigned(b)}.`,
      correctBool: isTrue,
      correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
      explanation: isEn
        ? `For x ＝ ${x0}, the function gives y ＝ ${yTrue}.`
        : `Για x ＝ ${x0} η συνάρτηση δίνει y ＝ ${yTrue}.`,
      tableData: [{ step: '1', op: `x ＝ ${x0}`, res: `y ＝ ${yTrue}` }],
      diagram: { left: `(${x0}, ${yTest})`, mid: `y ＝ ${yTrue}`, right: isTrue ? 'Σωστό' : 'Λάθος' },
    });
  }

  // =========================================================================
  // Q7 (input) — 10 παραλλαγές: τεταγμένη y από τύπο γραμμικής συνάρτησης
  // =========================================================================
  {
    const a = randInt(2, 7);
    const b = randInt(-8, 9);
    const x = randInt(-4, 6);
    const y = a * x + b;
    list.push({
      id: 'q7',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `Find the y-coordinate of the point on y ＝ ${a}x ${fmtSigned(b)} with abscissa x ＝ ${x}:`
        : `Βρες την τεταγμένη y του σημείου της γραφικής παράστασης y ＝ ${a}x ${fmtSigned(b)} με τετμημένη x ＝ ${x}:`,
      correctNumber: y,
      correctDisplay: <span className="font-mono">y ＝ {y}</span>,
      explanation: `y ＝ ${a} · (${x}) ${fmtSigned(b)} ＝ ${y}.`,
      tableData: [{ step: '1', op: `x ＝ ${x}`, res: `y ＝ ${y}` }],
      diagram: { left: `x ＝ ${x}`, mid: `${a}x${fmtSigned(b)}`, right: `y ＝ ${y}` },
    });
  }

  // =========================================================================
  // Q8 (mcq) — 10 παραλλαγές: τομές με άξονες & κλασματικές τιμές
  // =========================================================================
  {
    const v = randInt(1, 10);
    if (v <= 6) {
      const a = randInt(2, 6);
      const b = randInt(-6, 8);
      const correctOpt = { id: 'ok', label: <span className="font-mono">(0, {b})</span> };
      const distractors = [
        { id: 'd1', label: <span className="font-mono">({b}, 0)</span> },
        { id: 'd2', label: <span className="font-mono">(0, {a})</span> },
        { id: 'd3', label: <span className="font-mono">({a}, {b})</span> },
      ];
      list.push({
        id: 'q8',
        type: 'mcq',
        prompt: isEn
          ? `At which point does the graph of y ＝ ${a}x ${fmtSigned(b)} intersect the vertical y-axis (x ＝ 0)?`
          : `Σε ποιο σημείο τέμνει η γραφική παράσταση της y ＝ ${a}x ${fmtSigned(b)} τον κατακόρυφο άξονα y (x ＝ 0);`,
        options: ensureFourUniqueOptions(correctOpt, distractors),
        correctId: 'ok',
        correctDisplay: correctOpt.label,
        explanation: `Για x ＝ 0: y ＝ ${a} · 0 ${fmtSigned(b)} ＝ ${b}, άρα (0, ${b}).`,
        tableData: [{ step: '1', op: 'x ＝ 0', res: `(0, ${b})` }],
        diagram: { left: 'x ＝ 0', mid: `${a}(0)${fmtSigned(b)}`, right: `(0, ${b})` },
      });
    } else {
      const den = randInt(3, 6);
      const numC = randInt(1, 4);
      const x0 = randInt(1, 4);
      const rawNum = numC * x0 + 1;
      const fr = reduceFraction(rawNum, den);
      const correctOpt = {
        id: 'ok',
        label: fr.isInt ? (
          <span className="font-mono">({x0}, {fr.val})</span>
        ) : (
          <span className="inline-flex items-center gap-1 font-mono">
            <span>({x0},</span>
            <Frac num={fr.num} den={fr.den} small />
            <span>)</span>
          </span>
        ),
      };
      const distractors = [
        {
          id: 'd1',
          label: (
            <span className="inline-flex items-center gap-1 font-mono">
              <span>({x0},</span>
              <Frac num={fr.den} den={Math.max(1, fr.num)} small />
              <span>)</span>
            </span>
          ),
        },
        { id: 'd2', label: <span className="font-mono">({x0}, {rawNum})</span> },
        { id: 'd3', label: <span className="font-mono">({fr.num}, {x0})</span> },
      ];
      list.push({
        id: 'q8',
        type: 'mcq',
        prompt: isEn
          ? `Which point has x ＝ ${x0} on the graph of y ＝ (${numC}x ＋ 1) : ${den}?`
          : `Ποιο σημείο έχει x ＝ ${x0} στη γραφική παράσταση της y ＝ (${numC}x ＋ 1) : ${den};`,
        options: ensureFourUniqueOptions(correctOpt, distractors),
        correctId: 'ok',
        correctDisplay: correctOpt.label,
        explanation: `Για x ＝ ${x0}: y ＝ (${numC}·${x0} ＋ 1) / ${den} ＝ ${rawNum}/${den}.`,
        tableData: [{ step: '1', op: `x ＝ ${x0}`, res: <Frac num={fr.num} den={fr.den} small /> }],
        diagram: { left: `x ＝ ${x0}`, mid: `(${numC}x＋1)/${den}`, right: `${fr.num}/${fr.den}` },
      });
    }
  }

  // =========================================================================
  // Q9 (tf) — 10 παραλλαγές: Σωστό/Λάθος για άξονες & συντεταγμένες
  // =========================================================================
  {
    const isTrue = Math.random() > 0.5;
    const m = randInt(2, 9);
    const stmt = isTrue
      ? isEn
        ? `Point (${m}, 0) lies on the horizontal x-axis.`
        : `Το σημείο (${m}, 0) βρίσκεται πάνω στον οριζόντιο άξονα x.`
      : isEn
      ? `Point (0, ${m}) lies on the horizontal x-axis.`
      : `Το σημείο (0, ${m}) βρίσκεται πάνω στον οριζόντιο άξονα x.`;
    list.push({
      id: 'q9',
      type: 'tf',
      prompt: <span>{isEn ? 'True or False: ' : 'Σωστό ή Λάθος: '}{stmt}</span>,
      correctBool: isTrue,
      correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
      explanation: isTrue
        ? isEn
          ? `Point (${m}, 0) has ordinate y ＝ 0, so it lies on the x-axis.`
          : `Το (${m}, 0) έχει τεταγμένη y ＝ 0, άρα ανήκει στον άξονα x.`
        : isEn
        ? `Point (0, ${m}) has abscissa x ＝ 0, so it lies on the y-axis.`
        : `Το (0, ${m}) έχει τετμημένη x ＝ 0, άρα ανήκει στον άξονα y.`,
      tableData: [{ step: '1', op: isEn ? 'Axis check' : 'Έλεγχος άξονα', res: isTrue ? 'y ＝ 0' : 'x ＝ 0' }],
      diagram: { left: isTrue ? `(${m},0)` : `(0,${m})`, mid: isTrue ? 'x-axis' : 'y-axis', right: isTrue ? 'Σωστό' : 'Λάθος' },
    });
  }

  // =========================================================================
  // Q10 (input) — 10 παραλλαγές: ρεαλιστικά προβλήματα γραφικής παράστασης
  // =========================================================================
  {
    const rate = randInt(3, 10);
    const base = randInt(5, 20);
    const x = randInt(2, 9);
    const y = rate * x + base;
    list.push({
      id: 'q10',
      type: 'input',
      unit: '€',
      prompt: isEn
        ? `Total cost y (in €) follows y ＝ ${rate}x ＋ ${base}. Find y corresponding to x ＝ ${x} on its graph.`
        : `Το κόστος y (σε €) ακολουθεί τη σχέση y ＝ ${rate}x ＋ ${base}. Βρες την τιμή y που αντιστοιχεί στο x ＝ ${x} στη γραφική παράσταση.`,
      correctNumber: y,
      correctDisplay: <span className="font-mono">y ＝ {y}</span>,
      explanation: `y ＝ ${rate} · ${x} ＋ ${base} ＝ ${y} €.`,
      tableData: [{ step: '1', op: `x ＝ ${x}`, res: `y ＝ ${y} €` }],
      diagram: { left: `x ＝ ${x}`, mid: `${rate}x＋${base}`, right: `${y} €` },
    });
  }

  // =========================================================================
  // Q11 (mcq) — 10 παραλλαγές: συμμεταβολή πάνω στη γραφική παράσταση
  // =========================================================================
  {
    const k = randInt(-5, 6);
    const safeK = k === 0 ? 3 : k;
    const dx = randInt(1, 4);
    const dy = safeK * dx;
    const correctOpt = {
      id: 'ok',
      label: (
        <span>
          {dy >= 0
            ? isEn
              ? `Increases by ${dy}`
              : `Αυξάνεται κατά ${dy}`
            : isEn
            ? `Decreases by ${Math.abs(dy)}`
            : `Μειώνεται κατά ${Math.abs(dy)}`}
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
                ? `Decreases by ${dy}`
                : `Μειώνεται κατά ${dy}`
              : isEn
              ? `Increases by ${Math.abs(dy)}`
              : `Αυξάνεται κατά ${Math.abs(dy)}`}
          </span>
        ),
      },
      { id: 'd2', label: <span>{isEn ? `Increases by ${dx}` : `Αυξάνεται κατά ${dx}`}</span> },
      { id: 'd3', label: <span>{isEn ? 'Does not change' : 'Δεν αλλάζει'}</span> },
    ];
    list.push({
      id: 'q11',
      type: 'mcq',
      prompt: isEn
        ? `Along the graph of y ＝ ${safeK}x ＋ 2, when x increases by ${dx}, how does y change?`
        : `Κατά μήκος της γραφικής παράστασης y ＝ ${safeK}x ＋ 2, όταν το x αυξάνεται κατά ${dx}, πώς μεταβάλλεται το y;`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: `Δy ＝ (${safeK}) · ${dx} ＝ ${dy}.`,
      tableData: [{ step: '1', op: `Δx ＝ ${dx}`, res: `Δy ＝ ${dy}` }],
      diagram: { left: `Δx ＝ ${dx}`, mid: `× (${safeK})`, right: `Δy ＝ ${dy}` },
    });
  }

  // =========================================================================
  // Q12 (input) — 10 παραλλαγές: τεταγμένη y σε ευθεία y = ax + b
  // =========================================================================
  {
    const a = randInt(-4, 5);
    const safeA = a === 0 ? 1 : a;
    const b = randInt(-6, 8);
    const x = randInt(-4, 6);
    const y = safeA * x + b;
    list.push({
      id: 'q12',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `Point (${x}, y) lies on the line y ＝ ${safeA}x ${fmtSigned(b)}. Find y.`
        : `Το σημείο (${x}, y) βρίσκεται πάνω στην ευθεία y ＝ ${safeA}x ${fmtSigned(b)}. Βρες το y.`,
      correctNumber: y,
      correctDisplay: <span className="font-mono">y ＝ {y}</span>,
      explanation: `y ＝ (${safeA}) · (${x}) ${fmtSigned(b)} ＝ ${y}.`,
      tableData: [{ step: '1', op: `x ＝ ${x}`, res: `y ＝ ${y}` }],
      diagram: { left: `x ＝ ${x}`, mid: `${safeA}x${fmtSigned(b)}`, right: `y ＝ ${y}` },
    });
  }

  return list;
}

export default function GrafikiParastasiExercisesPage() {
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
    url: `${baseUrl}/b-gymnasiou/15-grafiki-parastasi-sinartisis-ask`,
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
      href="/b-gymnasiou/15-grafiki-parastasi-sinartisis"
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
      backUrl="/b-gymnasiou/15-grafiki-parastasi-sinartisis"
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