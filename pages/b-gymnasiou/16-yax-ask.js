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

const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Η Συνάρτηση y ＝ αx, Ανάλογα Ποσά & Κλίση Ευθείας | Κεφάλαιο 15 | Β' Γυμνασίου",
    metaDesc:
      "12 απαιτητικές δυναμικές ασκήσεις (με 12 παραλλαγές η καθεμία) στη Β' Γυμνασίου πάνω στη συνάρτηση y = αx, τα ανάλογα ποσά, τη διέλευση από το Ο(0, 0) και την κλίση ευθείας.",
    chapterBadge: "ΚΕΦΑΛΑΙΟ 15 • Β' ΓΥΜΝΑΣΙΟΥ",
    backText: "Θεωρία",
    title: "Ασκήσεις: Η Συνάρτηση y ＝ αx, Ανάλογα Ποσά και Κλίση Ευθείας",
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
    diagramAria: "Διάγραμμα συνάρτησης αναλογίας",
    answeredLabel: "Απαντήθηκαν",
    checkBtn: "ΕΛΕΓΧΟΣ",
    scoreLabel: "Βαθμολογία",
  },
  en: {
    pageTitle: "Exercises: The Function y ＝ ax, Proportional Quantities and Slope | Chapter 15 | 8th Grade",
    metaDesc:
      "12 challenging dynamic Grade 8 exercises (12 variants each) on the function y = ax, proportional quantities, origin O(0, 0), and line slope.",
    chapterBadge: "CHAPTER 15 • 8TH GRADE",
    backText: "Theory",
    title: "Exercises: The Function y ＝ ax, Proportional Quantities and Slope",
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
    diagramAria: "Proportional function diagram",
    answeredLabel: "Answered",
    checkBtn: "CHECK",
    scoreLabel: "Score",
  },
};

function buildQuestions(locale) {
  const isEn = locale === 'en';
  const list = [];

  // =========================================================================
  // Q1 (input) — 12 παραλλαγές: εύρεση κλίσης α από σημείο Α(x, y) της y = αx
  // =========================================================================
  {
    const v = randInt(1, 12);
    const a = v % 2 === 0 ? -randInt(2, 9) : randInt(2, 9);
    const x = v <= 6 ? -randInt(1, 6) : randInt(1, 7);
    const y = a * x;
    const xParen = x < 0 ? `(${x})` : `${x}`;
    list.push({
      id: 'q1',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `The line y ＝ ax passes through point A(${x}, ${y}). Find the slope a.`
        : `Η ευθεία y ＝ αx διέρχεται από το σημείο Α(${x}, ${y}). Να βρείτε την κλίση α.`,
      correctNumber: a,
      correctDisplay: <span className="font-mono">α ＝ {a}</span>,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>
            {isEn
              ? `Since A(${x}, ${y}) lies on y ＝ ax, we substitute x ＝ ${x} and y ＝ ${y}: a ＝`
              : `Επειδή το Α(${x}, ${y}) ανήκει στην ευθεία y ＝ αx, αντικαθιστούμε x ＝ ${x} και y ＝ ${y}: α ＝`}
          </span>
          <Frac num={y} den={xParen} small />
          <span>＝ {a}.</span>
        </span>
      ),
      tableData: [
        {
          step: '1',
          op: isEn ? 'Slope definition' : 'Ορισμός κλίσης',
          res: (
            <span className="inline-flex items-center gap-1">
              <span>α ＝</span>
              <Frac num="y" den="x" small />
            </span>
          ),
        },
        {
          step: '2',
          op: isEn ? 'Substitute coordinates' : 'Αντικατάσταση συντεταγμένων',
          res: (
            <span className="inline-flex items-center gap-1">
              <span>α ＝</span>
              <Frac num={y} den={xParen} small />
              <span>＝ {a}</span>
            </span>
          ),
        },
      ],
      diagram: { left: `Α(${x}, ${y})`, mid: `${y} : ${xParen}`, right: `α ＝ ${a}` },
    });
  }

  // =========================================================================
  // Q2 (tf) — 12 παραλλαγές: διέλευση από αρχή αξόνων, πρόσημο κλίσης & αναλογία
  // =========================================================================
  {
    const v = randInt(1, 12);
    const isTrue = Math.random() > 0.5;
    if (v <= 4) {
      const a = randInt(2, 9) * (v % 2 === 0 ? -1 : 1);
      const pt = isTrue ? 'Ο(0, 0)' : `(0, ${Math.abs(a)})`;
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: isEn
          ? `True or False: The graph of y ＝ ${a}x passes through ${pt}.`
          : `Σωστό ή Λάθος: Η γραφική παράσταση της y ＝ ${a}x διέρχεται από το σημείο ${pt}.`,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn
          ? `At x ＝ 0, y ＝ ${a} · 0 ＝ 0, so every line y ＝ ax passes through the origin O(0, 0).`
          : `Για x ＝ 0 είναι y ＝ ${a} · 0 ＝ 0, άρα η ευθεία διέρχεται υποχρεωτικά από την αρχή των αξόνων Ο(0, 0).`,
        tableData: [
          { step: '1', op: 'x ＝ 0', res: `y ＝ ${a} · 0 ＝ 0` },
          { step: '2', op: isEn ? 'Point on line' : 'Σημείο ευθείας', res: 'Ο(0, 0)' },
        ],
        diagram: { left: `y ＝ ${a}x`, mid: 'x＝0 ⇒ y＝0', right: isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος' },
      });
    } else if (v <= 8) {
      const a = isTrue ? -randInt(2, 7) : randInt(2, 7);
      const stmt = isEn
        ? `The line y ＝ ${a}x lies in Quadrants II and IV (falls from left to right).`
        : `Η ευθεία y ＝ ${a}x βρίσκεται στο 2ο και 4ο τεταρτημόριο (κατεβαίνει από αριστερά προς τα δεξιά).`;
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: <span>{isEn ? 'True or False: ' : 'Σωστό ή Λάθος: '}{stmt}</span>,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn
          ? isTrue
            ? `Since slope a ＝ ${a} < 0, x and y have opposite signs, placing the line in Quadrants II and IV.`
            : `Since slope a ＝ ${a} > 0, x and y have the same sign, placing the line in Quadrants I and III.`
          : isTrue
          ? `Επειδή η κλίση α ＝ ${a} < 0, τα x και y έχουν αντίθετα πρόσημα και η ευθεία βρίσκεται στο 2ο και 4ο τεταρτημόριο.`
          : `Επειδή η κλίση α ＝ ${a} > 0, τα x και y έχουν το ίδιο πρόσημο και η ευθεία βρίσκεται στο 1ο και 3ο τεταρτημόριο.`,
        tableData: [
          { step: '1', op: isEn ? 'Slope a' : 'Κλίση α', res: `${a}` },
          { step: '2', op: isEn ? 'Quadrants' : 'Τεταρτημόρια', res: a < 0 ? '2ο & 4ο' : '1ο & 3ο' },
        ],
        diagram: { left: `α ＝ ${a}`, mid: a < 0 ? '2ο & 4ο' : '1ο & 3ο', right: isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος' },
      });
    } else {
      const a = randInt(2, 6);
      const b = isTrue ? 0 : randInt(1, 6);
      const eq = b === 0 ? `y ＝ ${a}x` : `y ＝ ${a}x ＋ ${b}`;
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: isEn
          ? `True or False: In ${eq}, quantities x and y are proportional.`
          : `Σωστό ή Λάθος: Στη σχέση ${eq}, τα ποσά x και y είναι ανάλογα.`,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn
          ? isTrue
            ? `The relation has the form y ＝ ax with constant ratio y / x ＝ ${a}.`
            : `Because of the constant term ＋ ${b}, ratio y / x is not constant, so they are not proportional.`
          : isTrue
          ? `Η σχέση έχει τη μορφή y ＝ αx με σταθερό λόγο y / x ＝ ${a}, άρα τα ποσά είναι ανάλογα.`
          : `Επειδή υπάρχει ο σταθερός όρος ＋ ${b}, ο λόγος y / x δεν είναι σταθερός, άρα δεν είναι ανάλογα ποσά.`,
        tableData: [
          { step: '1', op: isEn ? 'Given relation' : 'Δοσμένη σχέση', res: eq },
          { step: '2', op: isEn ? 'Proportionality' : 'Αναλογία', res: isTrue ? 'y ＝ αx' : 'y ＝ αx ＋ β' },
        ],
        diagram: { left: eq, mid: isTrue ? 'y : x ＝ α' : 'y : x ≠ σταθ.', right: isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος' },
      });
    }
  }

  // =========================================================================
  // Q3 (mcq) — 12 παραλλαγές: κλίση α από σημείο Α(x, y) με κλασματική μορφή <Frac>
  // =========================================================================
  {
    const x = randInt(3, 9) * (Math.random() > 0.5 ? 1 : -1);
    const y = randInt(2, 10) * (Math.random() > 0.5 ? 1 : -1);
    const fr = reduceFraction(y, x);
    const xParen = x < 0 ? `(${x})` : `${x}`;
    const correctOpt = {
      id: 'ok',
      label: (
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
          <span>α ＝</span>
          {renderFracNode(y, x, true)}
        </span>
      ),
    };
    const distractors = [
      {
        id: 'd1',
        label: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
            <span>α ＝</span>
            <Frac num={x} den={y} small />
          </span>
        ),
      },
      {
        id: 'd2',
        label: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
            <span>α ＝</span>
            {renderFracNode(-y, x, true)}
          </span>
        ),
      },
      { id: 'd3', label: <span className="font-mono">α ＝ {y - x}</span> },
    ];
    list.push({
      id: 'q3',
      type: 'mcq',
      prompt: isEn
        ? `Find the slope a of the line y ＝ ax passing through point A(${x}, ${y}).`
        : `Βρες την κλίση α της ευθείας y ＝ αx που διέρχεται από το σημείο Α(${x}, ${y}).`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>
            {isEn
              ? `Divide ordinate y by abscissa x: α ＝`
              : `Διαιρούμε την τεταγμένη y με την τετμημένη x: α ＝`}
          </span>
          <Frac num={y} den={xParen} small />
          <span>＝</span>
          {renderFracNode(y, x, true)}
          <span>.</span>
        </span>
      ),
      tableData: [
        {
          step: '1',
          op: isEn ? 'Slope ratio' : 'Λόγος κλίσης',
          res: (
            <span className="inline-flex items-center gap-1">
              <span>α ＝</span>
              <Frac num={y} den={xParen} small />
            </span>
          ),
        },
        {
          step: '2',
          op: isEn ? 'Simplified form' : 'Απλοποιημένη μορφή',
          res: (
            <span className="inline-flex items-center gap-1">
              <span>α ＝</span>
              {renderFracNode(y, x, true)}
            </span>
          ),
        },
      ],
      diagram: { left: `Α(${x}, ${y})`, mid: `${y} : ${xParen}`, right: fr.isInt ? `α ＝ ${fr.val}` : `${fr.num}/${fr.den}` },
    });
  }

  // =========================================================================
  // Q4 (input) — 12 παραλλαγές: αναλογική συμμεταβολή (εύρεση y₂ από x₁, y₁, x₂)
  // =========================================================================
  {
    const a = randInt(2, 8) * (Math.random() > 0.7 ? -1 : 1);
    const x1 = randInt(2, 6);
    const y1 = a * x1;
    const x2 = randInt(7, 12);
    const y2 = a * x2;
    list.push({
      id: 'q4',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `Quantities x and y are proportional (y ＝ ax). If y ＝ ${y1} when x ＝ ${x1}, find y when x ＝ ${x2}.`
        : `Τα ποσά x και y είναι ανάλογα (y ＝ αx). Αν για x ＝ ${x1} είναι y ＝ ${y1}, βρες το y όταν x ＝ ${x2}.`,
      correctNumber: y2,
      correctDisplay: <span className="font-mono">y ＝ {y2}</span>,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{isEn ? 'Slope a ＝' : 'Κλίση α ＝'}</span>
          <Frac num={y1} den={x1} small />
          <span>
            {isEn
              ? `＝ ${a}. For x ＝ ${x2}, y ＝ (${a}) · ${x2} ＝ ${y2}.`
              : `＝ ${a}. Για x ＝ ${x2}, y ＝ (${a}) · ${x2} ＝ ${y2}.`}
          </span>
        </span>
      ),
      tableData: [
        {
          step: '1',
          op: isEn ? 'Find slope a' : 'Εύρεση κλίσης α',
          res: (
            <span className="inline-flex items-center gap-1">
              <span>α ＝</span>
              <Frac num={y1} den={x1} small />
              <span>＝ {a}</span>
            </span>
          ),
        },
        {
          step: '2',
          op: isEn ? `Compute y for x ＝ ${x2}` : `Υπολογισμός y για x ＝ ${x2}`,
          res: `y ＝ (${a}) · ${x2} ＝ ${y2}`,
        },
      ],
      diagram: { left: `(${x1}, ${y1})`, mid: `α ＝ ${a}`, right: `(${x2}, ${y2})` },
    });
  }

  // =========================================================================
  // Q5 (mcq) — 12 παραλλαγές: σύγκριση κλίσεων / απόλυτης τιμής |α|
  // =========================================================================
  {
    const s1 = randInt(5, 8);
    const s2 = -randInt(3, 4);
    const s3 = randInt(2, 3);
    const s4 = -1;
    const correctOpt = { id: 'ok', label: <span className="font-mono">y ＝ {s1}x</span> };
    const distractors = [
      { id: 'd1', label: <span className="font-mono">y ＝ {s2}x</span> },
      { id: 'd2', label: <span className="font-mono">y ＝ {s3}x</span> },
      { id: 'd3', label: <span className="font-mono">y ＝ {s4}x</span> },
    ];
    list.push({
      id: 'q5',
      type: 'mcq',
      prompt: isEn
        ? 'Which line has the steepest slope (largest absolute value |a|)?'
        : 'Ποια ευθεία έχει την πιο απότομη κλίση (μεγαλύτερη απόλυτη τιμή |α|);',
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: isEn
        ? `Steepness corresponds to |a|. Since |${s1}| ＝ ${s1} is greater than |${s2}|, |${s3}|, and |${s4}|, y ＝ ${s1}x is steepest.`
        : `Η κλίση της ευθείας καθορίζεται από το |α|. Επειδή |${s1}| ＝ ${s1} είναι μεγαλύτερο από τα |${s2}|, |${s3}| και |${s4}|, η ευθεία y ＝ ${s1}x είναι η πιο απότομη.`,
      tableData: [
        { step: '1', op: isEn ? 'Absolute slopes' : 'Απόλυτες κλίσεις', res: `|${s1}| ＝ ${s1}` },
        { step: '2', op: isEn ? 'Steepest line' : 'Πιο απότομη ευθεία', res: `y ＝ ${s1}x` },
      ],
      diagram: { left: `|α| ＝ ${s1}`, mid: `y ＝ ${s1}x`, right: isEn ? 'Steepest' : 'Πιο απότομη' },
    });
  }

  // =========================================================================
  // Q6 (tf) — 12 παραλλαγές: έλεγχος αν σημείο ανήκει στην ευθεία y = αx
  // =========================================================================
  {
    const a = randInt(-6, 6);
    const safeA = a === 0 ? 3 : a;
    const x0 = randInt(-5, 5);
    const yTrue = safeA * x0;
    const isTrue = Math.random() > 0.5;
    const yTest = isTrue ? yTrue : yTrue + randInt(1, 5);
    list.push({
      id: 'q6',
      type: 'tf',
      prompt: isEn
        ? `True or False: Point (${x0}, ${yTest}) lies on the line y ＝ ${safeA}x.`
        : `Σωστό ή Λάθος: Το σημείο (${x0}, ${yTest}) ανήκει στην ευθεία y ＝ ${safeA}x.`,
      correctBool: isTrue,
      correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
      explanation: isEn
        ? `For x ＝ ${x0}, the line gives y ＝ (${safeA}) · (${x0}) ＝ ${yTrue}. Since ${yTest} ${isTrue ? '＝' : '≠'} ${yTrue}, the point ${isTrue ? 'lies' : 'does not lie'} on the line.`
        : `Για x ＝ ${x0} η ευθεία δίνει y ＝ (${safeA}) · (${x0}) ＝ ${yTrue}. Επειδή ${yTest} ${isTrue ? '＝' : '≠'} ${yTrue}, το σημείο ${isTrue ? 'ανήκει' : 'δεν ανήκει'} στην ευθεία.`,
      tableData: [
        { step: '1', op: `x ＝ ${x0}`, res: `y ＝ (${safeA}) · (${x0}) ＝ ${yTrue}` },
        { step: '2', op: isEn ? 'Given ordinate' : 'Δοσμένη τεταγμένη', res: `${yTest} ${isTrue ? '＝' : '≠'} ${yTrue}` },
      ],
      diagram: { left: `(${x0}, ${yTest})`, mid: `y ＝ ${yTrue}`, right: isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος' },
    });
  }

  // =========================================================================
  // Q7 (input) — 12 παραλλαγές: εύρεση x όταν δίνεται το y στην y = αx
  // =========================================================================
  {
    const a = randInt(-7, 7);
    const safeA = a === 0 ? 4 : a;
    const x = randInt(-6, 8);
    const y = safeA * x;
    const aParen = safeA < 0 ? `(${safeA})` : `${safeA}`;
    list.push({
      id: 'q7',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `For the function y ＝ ${safeA}x, find the value of x when y ＝ ${y}.`
        : `Στη συνάρτηση y ＝ ${safeA}x, βρες την τιμή του x όταν y ＝ ${y}.`,
      correctNumber: x,
      correctDisplay: <span className="font-mono">x ＝ {x}</span>,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>
            {isEn
              ? `Substitute y ＝ ${y} into ${y} ＝ ${safeA}x, so x ＝`
              : `Αντικαθιστούμε y ＝ ${y} στη σχέση ${y} ＝ ${safeA}x, άρα x ＝`}
          </span>
          <Frac num={y} den={aParen} small />
          <span>＝ {x}.</span>
        </span>
      ),
      tableData: [
        { step: '1', op: isEn ? 'Equation' : 'Εξίσωση', res: `${y} ＝ ${safeA}x` },
        {
          step: '2',
          op: isEn ? 'Divide by slope a' : 'Διαίρεση με κλίση α',
          res: (
            <span className="inline-flex items-center gap-1">
              <span>x ＝</span>
              <Frac num={y} den={aParen} small />
              <span>＝ {x}</span>
            </span>
          ),
        },
      ],
      diagram: { left: `y ＝ ${y}`, mid: `: ${aParen}`, right: `x ＝ ${x}` },
    });
  }

  // =========================================================================
  // Q8 (mcq) — 12 παραλλαγές: αναγνώριση τύπου y = αx από σημείο
  // =========================================================================
  {
    const a = randInt(-6, 6);
    const safeA = a === 0 ? 3 : a;
    const x0 = randInt(2, 6);
    const y0 = safeA * x0;
    const correctOpt = { id: 'ok', label: <span className="font-mono">y ＝ {safeA}x</span> };
    const distractors = [
      { id: 'd1', label: <span className="font-mono">y ＝ {-safeA}x</span> },
      { id: 'd2', label: <span className="font-mono">y ＝ x ＋ {y0 - x0}</span> },
      { id: 'd3', label: <span className="font-mono">y ＝ {x0}x</span> },
    ];
    list.push({
      id: 'q8',
      type: 'mcq',
      prompt: isEn
        ? `A line through the origin O(0, 0) passes through (${x0}, ${y0}). What is its equation?`
        : `Μια ευθεία που διέρχεται από την αρχή των αξόνων Ο(0, 0) περνά από το (${x0}, ${y0}). Ποια είναι η εξίσωσή της;`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{isEn ? 'Compute slope α ＝' : 'Υπολογίζουμε κλίση α ＝'}</span>
          <Frac num={y0} den={x0} small />
          <span>
            {isEn
              ? `＝ ${safeA}, so the line equation is y ＝ ${safeA}x.`
              : `＝ ${safeA}, άρα η εξίσωση της ευθείας είναι y ＝ ${safeA}x.`}
          </span>
        </span>
      ),
      tableData: [
        {
          step: '1',
          op: isEn ? 'Slope α' : 'Κλίση α',
          res: (
            <span className="inline-flex items-center gap-1">
              <span>α ＝</span>
              <Frac num={y0} den={x0} small />
              <span>＝ {safeA}</span>
            </span>
          ),
        },
        { step: '2', op: isEn ? 'Equation' : 'Εξίσωση', res: `y ＝ ${safeA}x` },
      ],
      diagram: { left: `(${x0}, ${y0})`, mid: `α ＝ ${safeA}`, right: `y ＝ ${safeA}x` },
    });
  }

  // =========================================================================
  // Q9 (tf) — 12 παραλλαγές: συμμεταβολή σε ανάλογα ποσά
  // =========================================================================
  {
    const isTrue = Math.random() > 0.5;
    const k = randInt(2, 6);
    const stmt = isTrue
      ? isEn
        ? `In y ＝ ax (a ≠ 0), if x is multiplied by ${k}, then y is also multiplied by ${k}.`
        : `Στη σχέση y ＝ αx (α ≠ 0), αν το x πολλαπλασιαστεί με ${k}, τότε και το y πολλαπλασιάζεται με ${k}.`
      : isEn
      ? `In y ＝ ax (a ≠ 0), if x is multiplied by ${k}, then y stays unchanged.`
      : `Στη σχέση y ＝ αx (α ≠ 0), αν το x πολλαπλασιαστεί με ${k}, τότε το y παραμένει αμετάβλητο.`;
    list.push({
      id: 'q9',
      type: 'tf',
      prompt: <span>{isEn ? 'True or False: ' : 'Σωστό ή Λάθος: '}{stmt}</span>,
      correctBool: isTrue,
      correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
      explanation: isEn
        ? `Replacing x with ${k}x gives a(${k}x) ＝ ${k}(ax) ＝ ${k}y, so y is multiplied by ${k}.`
        : `Αντικαθιστώντας x με ${k}x παίρνουμε α(${k}x) ＝ ${k}(αx) ＝ ${k}y, άρα το y πολλαπλασιάζεται με ${k}.`,
      tableData: [
        { step: '1', op: isEn ? 'New input' : 'Νέα τιμή x', res: `${k}x` },
        { step: '2', op: isEn ? 'New output' : 'Νέα τιμή y', res: `α(${k}x) ＝ ${k}y` },
      ],
      diagram: { left: `x · ${k}`, mid: 'y ＝ αx', right: `y · ${k}` },
    });
  }

  // =========================================================================
  // Q10 (input) — 12 παραλλαγές: ρεαλιστικά προβλήματα αναλογίας
  // =========================================================================
  {
    const speed = randInt(40, 110);
    const hours = randInt(2, 7);
    const dist = speed * hours;
    list.push({
      id: 'q10',
      type: 'input',
      unit: 'km',
      prompt: isEn
        ? `Distance y (in km) is proportional to time x (in h) via y ＝ ${speed}x. Find the distance covered in x ＝ ${hours} hours.`
        : `Η απόσταση y (σε km) είναι ανάλογη του χρόνου x (σε ώρες) με τύπο y ＝ ${speed}x. Βρες την απόσταση σε x ＝ ${hours} ώρες.`,
      correctNumber: dist,
      correctDisplay: <span className="font-mono">y ＝ {dist} km</span>,
      explanation: isEn
        ? `Slope a ＝ ${speed} represents speed (${speed} km/h). For x ＝ ${hours} h, y ＝ ${speed} · ${hours} ＝ ${dist} km.`
        : `Η κλίση α ＝ ${speed} εκφράζει την ταχύτητα (${speed} km/h). Για x ＝ ${hours} h βρίσκουμε y ＝ ${speed} · ${hours} ＝ ${dist} km.`,
      tableData: [
        { step: '1', op: isEn ? 'Formula & slope' : 'Τύπος & κλίση', res: `y ＝ ${speed}x (α ＝ ${speed})` },
        { step: '2', op: `x ＝ ${hours} h`, res: `y ＝ ${speed} · ${hours} ＝ ${dist} km` },
      ],
      diagram: { left: `x ＝ ${hours} h`, mid: `${speed}x`, right: `${dist} km` },
    });
  }

  // =========================================================================
  // Q11 (mcq) — 12 παραλλαγές: τεταρτημόρια στα οποία βρίσκεται η ευθεία y = αx
  // =========================================================================
  {
    const isPos = Math.random() > 0.5;
    const a = isPos ? randInt(2, 8) : -randInt(2, 8);
    const correctOpt = {
      id: 'ok',
      label: (
        <span>
          {isPos
            ? isEn
              ? 'Quadrants I and III'
              : '1ο και 3ο τεταρτημόριο'
            : isEn
            ? 'Quadrants II and IV'
            : '2ο και 4ο τεταρτημόριο'}
        </span>
      ),
    };
    const distractors = [
      {
        id: 'd1',
        label: (
          <span>
            {isPos
              ? isEn
                ? 'Quadrants II and IV'
                : '2ο και 4ο τεταρτημόριο'
              : isEn
              ? 'Quadrants I and III'
              : '1ο και 3ο τεταρτημόριο'}
          </span>
        ),
      },
      { id: 'd2', label: <span>{isEn ? 'Quadrants I and II' : '1ο και 2ο τεταρτημόριο'}</span> },
      { id: 'd3', label: <span>{isEn ? 'Quadrants III and IV' : '3ο και 4ο τεταρτημόριο'}</span> },
    ];
    list.push({
      id: 'q11',
      type: 'mcq',
      prompt: isEn
        ? `In which quadrants does the graph of y ＝ ${a}x lie?`
        : `Σε ποια τεταρτημόρια βρίσκεται η γραφική παράσταση της συνάρτησης y ＝ ${a}x;`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: isEn
        ? isPos
          ? `Because a ＝ ${a} > 0, for x > 0 we have y > 0 (Quadrant I) and for x < 0 we have y < 0 (Quadrant III).`
          : `Because a ＝ ${a} < 0, for x < 0 we have y > 0 (Quadrant II) and for x > 0 we have y < 0 (Quadrant IV).`
        : isPos
        ? `Επειδή α ＝ ${a} > 0, για x > 0 είναι y > 0 (1ο τεταρτημόριο) και για x < 0 είναι y < 0 (3ο τεταρτημόριο).`
        : `Επειδή α ＝ ${a} < 0, για x < 0 είναι y > 0 (2ο τεταρτημόριο) και για x > 0 είναι y < 0 (4ο τεταρτημόριο).`,
      tableData: [
        { step: '1', op: isEn ? 'Slope sign' : 'Πρόσημο κλίσης', res: isPos ? `α ＝ ${a} > 0` : `α ＝ ${a} < 0` },
        { step: '2', op: isEn ? 'Quadrants' : 'Τεταρτημόρια', res: isPos ? '1ο & 3ο' : '2ο & 4ο' },
      ],
      diagram: { left: `y ＝ ${a}x`, mid: isPos ? 'α > 0' : 'α < 0', right: isPos ? '1ο & 3ο' : '2ο & 4ο' },
    });
  }

  // =========================================================================
  // Q12 (input) — 12 παραλλαγές: εύρεση κλίσης α από ένα σημείο και υπολογισμός y σε άλλο x
  // =========================================================================
  {
    const a = randInt(2, 7);
    const x1 = randInt(2, 5);
    const y1 = a * x1;
    const x2 = -randInt(2, 6);
    const y2 = a * x2;
    list.push({
      id: 'q12',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `The line y ＝ ax passes through (${x1}, ${y1}) and (${x2}, y). Find y.`
        : `Η ευθεία y ＝ αx διέρχεται από τα σημεία (${x1}, ${y1}) και (${x2}, y). Βρες το y.`,
      correctNumber: y2,
      correctDisplay: <span className="font-mono">y ＝ {y2}</span>,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{isEn ? 'Step 1: Slope α ＝' : 'Βήμα 1: Κλίση α ＝'}</span>
          <Frac num={y1} den={x1} small />
          <span>
            {isEn
              ? `＝ ${a}. Step 2: Substitute x ＝ ${x2} into y ＝ ${a}x to get y ＝ ${a} · (${x2}) ＝ ${y2}.`
              : `＝ ${a}. Βήμα 2: Αντικαθιστούμε x ＝ ${x2} στο y ＝ ${a}x και βρίσκουμε y ＝ ${a} · (${x2}) ＝ ${y2}.`}
          </span>
        </span>
      ),
      tableData: [
        {
          step: '1',
          op: isEn ? 'Compute slope α' : 'Υπολογισμός κλίσης α',
          res: (
            <span className="inline-flex items-center gap-1">
              <span>α ＝</span>
              <Frac num={y1} den={x1} small />
              <span>＝ {a}</span>
            </span>
          ),
        },
        {
          step: '2',
          op: isEn ? `Substitute x ＝ ${x2}` : `Αντικατάσταση x ＝ ${x2}`,
          res: `y ＝ ${a} · (${x2}) ＝ ${y2}`,
        },
      ],
      diagram: { left: `(${x1}, ${y1})`, mid: `α ＝ ${a}`, right: `(${x2}, ${y2})` },
    });
  }

  return list;
}

export default function YaxExercisesPage() {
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
    url: `${baseUrl}/b-gymnasiou/16-yax-ask`,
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
      href="/b-gymnasiou/16-yax"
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
      backUrl="/b-gymnasiou/16-yax"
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