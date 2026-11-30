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
    pageTitle: "Ασκήσεις: Η Συνάρτηση y ＝ α/x, Αντιστρόφως Ανάλογα Ποσά και Υπερβολή | Κεφάλαιο 17 | Β' Γυμνασίου",
    metaDesc:
      "12 δυναμικές ασκήσεις στη Β' Γυμνασίου πάνω στην υπερβολή y = α/x, τα αντιστρόφως ανάλογα ποσά και τον πίνακα τιμών.",
    chapterBadge: "ΚΕΦΑΛΑΙΟ 17 • Β' ΓΥΜΝΑΣΙΟΥ",
    backText: "Θεωρία",
    title: "Ασκήσεις: Η Συνάρτηση y ＝ α/x, Αντιστρόφως Ανάλογα Ποσά και Υπερβολή",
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
    diagramAria: "Διάγραμμα υπερβολής",
    answeredLabel: "Απαντήθηκαν",
    checkBtn: "ΕΛΕΓΧΟΣ",
    scoreLabel: "Βαθμολογία",
  },
  en: {
    pageTitle: "Exercises: The Function y ＝ a/x, Inverse Proportionality and Hyperbola | Chapter 17 | 8th Grade",
    metaDesc:
      "12 challenging dynamic Grade 8 exercises on hyperbola y = a/x, inversely proportional quantities, and tables of values.",
    chapterBadge: "CHAPTER 17 • 8TH GRADE",
    backText: "Theory",
    title: "Exercises: The Function y ＝ a/x, Inverse Proportionality and Hyperbola",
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
    diagramAria: "Hyperbola diagram",
    answeredLabel: "Answered",
    checkBtn: "CHECK",
    scoreLabel: "Score",
  },
};

function buildQuestions(locale) {
  const isEn = locale === 'en';
  const list = [];

  // =========================================================================
  // Q1 (input) — 12 παραλλαγές: εύρεση σταθεράς α από σημείο Α(x, y) της y = α/x
  // =========================================================================
  {
    const x = randInt(2, 8) * (Math.random() > 0.5 ? 1 : -1);
    const y = randInt(2, 8) * (Math.random() > 0.5 ? 1 : -1);
    const a = x * y;
    const yParen = y < 0 ? `(${y})` : `${y}`;
    list.push({
      id: 'q1',
      type: 'input',
      unit: '',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{isEn ? 'The hyperbola y ＝' : 'Η υπερβολή y ＝'}</span>
          <Frac num={isEn ? 'a' : 'α'} den="x" small />
          <span>
            {isEn
              ? `passes through point A(${x}, ${y}). Find constant a.`
              : `διέρχεται από το σημείο Α(${x}, ${y}). Βρες τη σταθερά α.`}
          </span>
        </span>
      ),
      correctNumber: a,
      correctDisplay: <span className="font-mono">{isEn ? `a ＝ ${a}` : `α ＝ ${a}`}</span>,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>
            {isEn
              ? `Since (${x}, ${y}) lies on y ＝`
              : `Επειδή το σημείο (${x}, ${y}) ανήκει στην υπερβολή y ＝`}
          </span>
          <Frac num={isEn ? 'a' : 'α'} den="x" small />
          <span>
            {isEn
              ? `, the constant product is a ＝ x · y ＝ ${x} · ${yParen} ＝ ${a}.`
              : `, το σταθερό γινόμενο είναι α ＝ x · y ＝ ${x} · ${yParen} ＝ ${a}.`}
          </span>
        </span>
      ),
      tableData: [
        { step: '1', op: isEn ? 'Constant product' : 'Σταθερό γινόμενο', res: isEn ? 'a ＝ x · y' : 'α ＝ x · y' },
        { step: '2', op: isEn ? 'Substitute coordinates' : 'Αντικατάσταση', res: `${isEn ? 'a' : 'α'} ＝ ${x} · ${yParen} ＝ ${a}` },
      ],
      diagram: { left: `Α(${x}, ${y})`, mid: 'x · y', right: `${isEn ? 'a' : 'α'} ＝ ${a}` },
    });
  }

  // =========================================================================
  // Q2 (tf) — 12 παραλλαγές: διέλευση από Ο(0, 0), τεταρτημόρια & σταθερό γινόμενο
  // =========================================================================
  {
    const v = randInt(1, 12);
    const isTrue = Math.random() > 0.5;
    if (v <= 4) {
      const a = randInt(2, 12) * (v % 2 === 0 ? -1 : 1);
      const claim = isTrue ? false : true;
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span>{isEn ? 'True or False: The hyperbola y ＝' : 'Σωστό ή Λάθος: Η υπερβολή y ＝'}</span>
            <Frac num={a} den="x" small />
            <span>
              {claim
                ? isEn
                  ? 'passes through the origin O(0, 0).'
                  : 'διέρχεται από την αρχή των αξόνων Ο(0, 0).'
                : isEn
                ? 'does NOT pass through the origin O(0, 0).'
                : 'ΔΕΝ διέρχεται από την αρχή των αξόνων Ο(0, 0).'}
            </span>
          </span>
        ),
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn
          ? 'x cannot equal 0 (division by zero), so the hyperbola never passes through O(0, 0).'
          : 'Το x δεν μπορεί να είναι 0 (διαίρεση με το μηδέν), άρα η υπερβολή δεν διέρχεται ποτέ από το Ο(0, 0).',
        tableData: [{ step: '1', op: isEn ? 'Domain condition' : 'Συνθήκη x', res: 'x ≠ 0 ⇒ Ο(0, 0) ∉' }],
        diagram: { left: 'x ＝ 0', mid: isEn ? 'Undefined' : 'Αδύνατο', right: 'Ο(0, 0) ∉' },
      });
    } else if (v <= 8) {
      const a = isTrue ? -randInt(2, 10) : randInt(2, 10);
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span>{isEn ? 'True or False: The hyperbola y ＝' : 'Σωστό ή Λάθος: Η υπερβολή y ＝'}</span>
            <Frac num={a} den="x" small />
            <span>
              {isEn
                ? 'lies in Quadrants II and IV.'
                : 'βρίσκεται στο 2ο και 4ο τεταρτημόριο.'}
            </span>
          </span>
        ),
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn
          ? `Since a ＝ ${a} ${a < 0 ? '< 0' : '> 0'}, x and y have ${a < 0 ? 'opposite' : 'the same'} signs, placing branches in ${a < 0 ? 'Quadrants II and IV' : 'Quadrants I and III'}.`
          : `Επειδή α ＝ ${a} ${a < 0 ? '< 0' : '> 0'}, τα x και y έχουν ${a < 0 ? 'αντίθετα' : 'το ίδιο'} πρόσημα, άρα οι κλάδοι είναι στο ${a < 0 ? '2ο και 4ο' : '1ο και 3ο'} τεταρτημόριο.`,
        tableData: [{ step: '1', op: isEn ? 'Constant a' : 'Σταθερά α', res: `${a}` }],
        diagram: { left: `${isEn ? 'a' : 'α'} ＝ ${a}`, mid: a < 0 ? '2ο & 4ο' : '1ο & 3ο', right: isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος' },
      });
    } else {
      const x1 = randInt(2, 5);
      const y1 = randInt(3, 7);
      const prod = x1 * y1;
      const x2 = x1 + 1;
      const y2 = isTrue ? prod / x2 : prod / x2 + 1;
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: isEn
          ? `True or False: In an inverse proportion with product ${prod}, if x ＝ ${x2} then y ＝ ${y2}.`
          : `Σωστό ή Λάθος: Σε αντιστρόφως ανάλογα ποσά με σταθερό γινόμενο ${prod}, αν x ＝ ${x2} τότε y ＝ ${y2}.`,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span>{isEn ? `Since x · y ＝ ${prod}, for x ＝ ${x2} we get y ＝` : `Επειδή x · y ＝ ${prod}, για x ＝ ${x2} προκύπτει y ＝`}</span>
            <Frac num={prod} den={x2} small />
            <span>
              ＝
              {renderFracNode(prod, x2, true)}
              .
            </span>
          </span>
        ),
        tableData: [
          {
            step: '1',
            op: `x ＝ ${x2}`,
            res: (
              <span className="inline-flex items-center gap-1">
                <span>y ＝</span>
                <Frac num={prod} den={x2} small />
              </span>
            ),
          },
        ],
        diagram: { left: `x ＝ ${x2}`, mid: `x·y ＝ ${prod}`, right: isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος' },
      });
    }
  }

  // =========================================================================
  // Q3 (mcq) — 12 παραλλαγές: υπολογισμός y από πίνακα τιμών (με <Frac>)
  // =========================================================================
  {
    const a = randInt(2, 12) * (Math.random() > 0.5 ? 1 : -1);
    const x = randInt(2, 7) * (Math.random() > 0.5 ? 1 : -1);
    const xParen = x < 0 ? `(${x})` : `${x}`;
    const fr = reduceFraction(a, x);
    const correctOpt = {
      id: 'ok',
      label: (
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
          <span>y ＝</span>
          {renderFracNode(a, x, true)}
        </span>
      ),
    };
    const distractors = [
      {
        id: 'd1',
        label: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
            <span>y ＝</span>
            <Frac num={x} den={Math.abs(a)} small />
          </span>
        ),
      },
      { id: 'd2', label: <span className="font-mono">y ＝ {a * x}</span> },
      { id: 'd3', label: <span className="font-mono">y ＝ {a - x}</span> },
    ];
    list.push({
      id: 'q3',
      type: 'mcq',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{isEn ? 'In the table of values for y ＝' : 'Στον πίνακα τιμών της συνάρτησης y ＝'}</span>
          <Frac num={a} den="x" small />
          <span>{isEn ? `, find y when x ＝ ${x}:` : `, βρες το y όταν x ＝ ${x}:`}</span>
        </span>
      ),
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{isEn ? `Substitute x ＝ ${x}: y ＝` : `Αντικαθιστούμε x ＝ ${x}: y ＝`}</span>
          <Frac num={a} den={xParen} small />
          <span>＝</span>
          {renderFracNode(a, x, true)}
          <span>.</span>
        </span>
      ),
      tableData: [
        { step: '1', op: `x ＝ ${x}`, res: <Frac num={a} den={xParen} small /> },
        { step: '2', op: 'y', res: renderFracNode(a, x, true) },
      ],
      diagram: { left: `x ＝ ${x}`, mid: `${a} : ${xParen}`, right: fr.isInt ? `${fr.val}` : `${fr.num}/${fr.den}` },
    });
  }

  // =========================================================================
  // Q4 (input) — 12 παραλλαγές: αντιστρόφως ανάλογα ποσά (εύρεση y₂)
  // =========================================================================
  {
    const x1 = randInt(2, 6);
    const y1 = randInt(3, 8);
    const prod = x1 * y1;
    const divisors = [2, 3, 4, 5, 6].filter((d) => prod % d === 0 && d !== x1);
    const x2 = divisors.length > 0 ? divisors[randInt(0, divisors.length - 1)] : x1;
    const y2 = prod / x2;
    list.push({
      id: 'q4',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `Quantities x and y are inversely proportional. If y ＝ ${y1} when x ＝ ${x1}, find y when x ＝ ${x2}.`
        : `Τα ποσά x και y είναι αντιστρόφως ανάλογα. Αν για x ＝ ${x1} είναι y ＝ ${y1}, βρες το y όταν x ＝ ${x2}.`,
      correctNumber: y2,
      correctDisplay: <span className="font-mono">y ＝ {y2}</span>,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>
            {isEn
              ? `Constant product ${isEn ? 'a' : 'α'} ＝ ${x1} · ${y1} ＝ ${prod}. For x ＝ ${x2}, y ＝`
              : `Σταθερό γινόμενο α ＝ ${x1} · ${y1} ＝ ${prod}. Για x ＝ ${x2}, y ＝`}
          </span>
          <Frac num={prod} den={x2} small />
          <span>{`＝ ${y2}.`}</span>
        </span>
      ),
      tableData: [
        { step: '1', op: isEn ? 'Constant product' : 'Σταθερό γινόμενο', res: `${isEn ? 'a' : 'α'} ＝ ${x1}·${y1} ＝ ${prod}` },
        {
          step: '2',
          op: `x ＝ ${x2}`,
          res: (
            <span className="inline-flex items-center gap-1">
              <span>y ＝</span>
              <Frac num={prod} den={x2} small />
              <span>{`＝ ${y2}`}</span>
            </span>
          ),
        },
      ],
      diagram: { left: `(${x1}, ${y1})`, mid: `${isEn ? 'a' : 'α'} ＝ ${prod}`, right: `(${x2}, ${y2})` },
    });
  }

  // =========================================================================
  // Q5 (mcq) — 12 παραλλαγές: τεταρτημόρια κλάδων της υπερβολής
  // =========================================================================
  {
    const isPos = Math.random() > 0.5;
    const a = isPos ? randInt(2, 10) : -randInt(2, 10);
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
      id: 'q5',
      type: 'mcq',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>
            {isEn
              ? 'In which quadrants do the branches of y ＝'
              : 'Σε ποια τεταρτημόρια βρίσκονται οι κλάδοι της υπερβολής y ＝'}
          </span>
          <Frac num={a} den="x" small />
          <span>{isEn ? 'lie?' : ';'}</span>
        </span>
      ),
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: isEn
        ? `Since a ＝ ${a} ${a > 0 ? '> 0' : '< 0'}, x and y have ${a > 0 ? 'the same' : 'opposite'} signs (${a > 0 ? 'Quadrants I and III' : 'Quadrants II and IV'}).`
        : `Επειδή α ＝ ${a} ${a > 0 ? '> 0' : '< 0'}, τα x και y έχουν ${a > 0 ? 'το ίδιο' : 'αντίθετα'} πρόσημα (${a > 0 ? '1ο και 3ο τεταρτημόριο' : '2ο και 4ο τεταρτημόριο'}).`,
      tableData: [{ step: '1', op: isEn ? 'Constant a' : 'Σταθερά α', res: `${a}` }],
      diagram: { left: `${isEn ? 'a' : 'α'} ＝ ${a}`, mid: a > 0 ? 'α > 0' : 'α < 0', right: a > 0 ? '1ο & 3ο' : '2ο & 4ο' },
    });
  }

  // =========================================================================
  // Q6 (tf) — 12 παραλλαγές: έλεγχος αν σημείο ανήκει στην υπερβολή y = α/x
  // =========================================================================
  {
    const x0 = randInt(2, 6) * (Math.random() > 0.5 ? 1 : -1);
    const y0 = randInt(2, 6) * (Math.random() > 0.5 ? 1 : -1);
    const a = x0 * y0;
    const isTrue = Math.random() > 0.5;
    const yTest = isTrue ? y0 : y0 + 1;
    list.push({
      id: 'q6',
      type: 'tf',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{isEn ? 'True or False: Point' : 'Σωστό ή Λάθος: Το σημείο'}</span>
          <span>{`(${x0}, ${yTest})`}</span>
          <span>{isEn ? 'lies on the hyperbola y ＝' : 'ανήκει στην υπερβολή y ＝'}</span>
          <Frac num={a} den="x" small />
          <span>.</span>
        </span>
      ),
      correctBool: isTrue,
      correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
      explanation: isEn
        ? `Product x · y for (${x0}, ${yTest}) is ${x0} · ${yTest} ＝ ${x0 * yTest}, while constant a is ${a}.`
        : `Το γινόμενο x · y για το (${x0}, ${yTest}) είναι ${x0} · ${yTest} ＝ ${x0 * yTest}, ενώ η σταθερά α είναι ${a}.`,
      tableData: [{ step: '1', op: 'x · y', res: `${x0 * yTest} ${isTrue ? '＝' : '≠'} ${a}` }],
      diagram: { left: `(${x0}, ${yTest})`, mid: `${isEn ? 'a' : 'α'} ＝ ${a}`, right: isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος' },
    });
  }

  // =========================================================================
  // Q7 (input) — 12 παραλλαγές: εύρεση x όταν δίνεται το y στην y = α/x
  // =========================================================================
  {
    const x = randInt(2, 8) * (Math.random() > 0.5 ? 1 : -1);
    const y = randInt(2, 7) * (Math.random() > 0.5 ? 1 : -1);
    const a = x * y;
    const yParen = y < 0 ? `(${y})` : `${y}`;
    list.push({
      id: 'q7',
      type: 'input',
      unit: '',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{isEn ? 'Given y ＝' : 'Δίνεται y ＝'}</span>
          <Frac num={a} den="x" small />
          <span>{isEn ? `, find x when y ＝ ${y}.` : `, βρες το x όταν y ＝ ${y}.`}</span>
        </span>
      ),
      correctNumber: x,
      correctDisplay: <span className="font-mono">x ＝ {x}</span>,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{`${y} ＝`}</span>
          <Frac num={a} den="x" small />
          <span>{`⇔ x · ${yParen} ＝ ${a} ⇔ x ＝`}</span>
          <Frac num={a} den={yParen} small />
          <span>{`＝ ${x}.`}</span>
        </span>
      ),
      tableData: [
        { step: '1', op: isEn ? 'Product form' : 'Μορφή γινομένου', res: `x · ${yParen} ＝ ${a}` },
        {
          step: '2',
          op: isEn ? 'Solve for x' : 'Λύση για x',
          res: (
            <span className="inline-flex items-center gap-1">
              <span>x ＝</span>
              <Frac num={a} den={yParen} small />
              <span>{`＝ ${x}`}</span>
            </span>
          ),
        },
      ],
      diagram: { left: `y ＝ ${y}`, mid: `${a} : ${yParen}`, right: `x ＝ ${x}` },
    });
  }

  // =========================================================================
  // Q8 (mcq) — 12 παραλλαγές: συμμεταβολή σε αντιστρόφως ανάλογα ποσά
  // =========================================================================
  {
    const k = randInt(2, 5);
    const correctOpt = { id: 'ok', label: <span>{isEn ? `y is divided by ${k}` : `Το y διαιρείται με το ${k}`}</span> };
    const distractors = [
      { id: 'd1', label: <span>{isEn ? `y is multiplied by ${k}` : `Το y πολλαπλασιάζεται με το ${k}`}</span> },
      { id: 'd2', label: <span>{isEn ? `y increases by ${k}` : `Το y αυξάνεται κατά ${k}`}</span> },
      { id: 'd3', label: <span>{isEn ? 'y stays unchanged' : 'Το y μένει σταθερό'}</span> },
    ];
    list.push({
      id: 'q8',
      type: 'mcq',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{isEn ? 'In y ＝' : 'Στη σχέση y ＝'}</span>
          <Frac num={isEn ? 'a' : 'α'} den="x" small />
          <span>
            {isEn
              ? `, if x is multiplied by ${k}, what happens to y?`
              : `, αν το x πολλαπλασιαστεί με το ${k}, τι συμβαίνει στο y;`}
          </span>
        </span>
      ),
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{isEn ? 'Replacing x with' : 'Αντικαθιστώντας το x με'}</span>
          <span>{`${k}x:`}</span>
          <Frac num={isEn ? 'a' : 'α'} den={`${k}x`} small />
          <span>＝</span>
          <Frac num="1" den={k} small />
          <span>·</span>
          <Frac num={isEn ? 'a' : 'α'} den="x" small />
          <span>
            {isEn
              ? `, so y is divided by ${k}.`
              : `, άρα το y διαιρείται με το ${k}.`}
          </span>
        </span>
      ),
      tableData: [
        {
          step: '1',
          op: `x → ${k}x`,
          res: (
            <span className="inline-flex items-center gap-1">
              <span>y →</span>
              <Frac num="y" den={k} small />
            </span>
          ),
        },
      ],
      diagram: { left: `x · ${k}`, mid: 'x·y ＝ α', right: `y : ${k}` },
    });
  }

  // =========================================================================
  // Q9 (tf) — 12 παραλλαγές: συμμεταβολή σε πίνακα τιμών
  // =========================================================================
  {
    const a = randInt(6, 24);
    const isTrue = Math.random() > 0.5;
    const y2Shown = isTrue ? a / 4 : a / 4 + 1;
    list.push({
      id: 'q9',
      type: 'tf',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{isEn ? 'True or False: For y ＝' : 'Σωστό ή Λάθος: Για τη συνάρτηση y ＝'}</span>
          <Frac num={a} den="x" small />
          <span>{isEn ? `, when x ＝ 4 we get y ＝ ${y2Shown}.` : `, όταν x ＝ 4 προκύπτει y ＝ ${y2Shown}.`}</span>
        </span>
      ),
      correctBool: isTrue,
      correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{isEn ? 'For x ＝ 4: y ＝' : 'Για x ＝ 4: y ＝'}</span>
          <Frac num={a} den="4" small />
          <span>＝</span>
          {renderFracNode(a, 4, true)}
          <span>.</span>
        </span>
      ),
      tableData: [{ step: '1', op: 'x ＝ 4', res: renderFracNode(a, 4, true) }],
      diagram: { left: 'x ＝ 4', mid: `${a} : 4`, right: `y ＝ ${y2Shown}` },
    });
  }

  // =========================================================================
  // Q10 (input) — 12 παραλλαγές: ρεαλιστικό πρόβλημα αντιστρόφως ανάλογων ποσών
  // =========================================================================
  {
    const total = randInt(60, 240);
    const x = randInt(2, 6) * 10;
    const safeTotal = Math.round(total / x) * x;
    const y = safeTotal / x;
    list.push({
      id: 'q10',
      type: 'input',
      unit: isEn ? 'h' : 'ώρες',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>
            {isEn
              ? `Travel time y (in hours) for ${safeTotal} km at speed x (in km/h) is y ＝`
              : `Ο χρόνος y (σε ώρες) για απόσταση ${safeTotal} km με ταχύτητα x (σε km/h) δίνεται από y ＝`}
          </span>
          <Frac num={safeTotal} den="x" small />
          <span>{isEn ? `. Find y when x ＝ ${x}.` : `. Βρες το y όταν x ＝ ${x}.`}</span>
        </span>
      ),
      correctNumber: y,
      correctDisplay: <span className="font-mono">y ＝ {y}</span>,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{`Substitute x ＝ ${x}: y ＝`}</span>
          <Frac num={safeTotal} den={x} small />
          <span>{`＝ ${y}.`}</span>
        </span>
      ),
      tableData: [
        { step: '1', op: `x ＝ ${x}`, res: <Frac num={safeTotal} den={x} small /> },
        { step: '2', op: isEn ? 'Time y' : 'Χρόνος y', res: `${y}` },
      ],
      diagram: { left: `x ＝ ${x}`, mid: `${safeTotal} : ${x}`, right: `y ＝ ${y}` },
    });
  }

  // =========================================================================
  // Q11 (mcq) — 12 παραλλαγές: αναγνώριση τύπου υπερβολής από σημείο (με <Frac>)
  // =========================================================================
  {
    const x0 = randInt(2, 6) * (Math.random() > 0.5 ? 1 : -1);
    const y0 = randInt(2, 6) * (Math.random() > 0.5 ? 1 : -1);
    const a = x0 * y0;
    const correctOpt = {
      id: 'ok',
      label: (
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
          <span>y ＝</span>
          <Frac num={a} den="x" small />
        </span>
      ),
    };
    const distractors = [
      {
        id: 'd1',
        label: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
            <span>y ＝</span>
            <Frac num={-a} den="x" small />
          </span>
        ),
      },
      { id: 'd2', label: <span className="font-mono">y ＝ {a}x</span> },
      {
        id: 'd3',
        label: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
            <span>y ＝</span>
            <Frac num={x0} den="x" small />
          </span>
        ),
      },
    ];
    list.push({
      id: 'q11',
      type: 'mcq',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{isEn ? 'A hyperbola y ＝' : 'Μια υπερβολή y ＝'}</span>
          <Frac num={isEn ? 'a' : 'α'} den="x" small />
          <span>
            {isEn
              ? `passes through (${x0}, ${y0}). What is its equation?`
              : `περνά από το σημείο (${x0}, ${y0}). Ποια είναι η εξίσωσή της;`}
          </span>
        </span>
      ),
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>
            {isEn
              ? `Constant ${isEn ? 'a' : 'α'} ＝ (${x0}) · (${y0}) ＝ ${a}, so y ＝`
              : `Η σταθερά είναι α ＝ (${x0}) · (${y0}) ＝ ${a}, άρα y ＝`}
          </span>
          <Frac num={a} den="x" small />
          <span>.</span>
        </span>
      ),
      tableData: [
        { step: '1', op: `${isEn ? 'a' : 'α'} ＝ x · y`, res: `(${x0}) · (${y0}) ＝ ${a}` },
        {
          step: '2',
          op: isEn ? 'Equation' : 'Εξίσωση',
          res: (
            <span className="inline-flex items-center gap-1">
              <span>y ＝</span>
              <Frac num={a} den="x" small />
            </span>
          ),
        },
      ],
      diagram: { left: `(${x0}, ${y0})`, mid: `${isEn ? 'a' : 'α'} ＝ ${a}`, right: `y ＝ ${a}/x` },
    });
  }

  // =========================================================================
  // Q12 (input) — 12 παραλλαγές: εύρεση σταθεράς α και υπολογισμός y σε άλλο x
  // =========================================================================
  {
    const x1 = randInt(2, 5);
    const y1 = randInt(3, 6);
    const a = x1 * y1;
    const x2 = -randInt(2, 4);
    const y2 = a / x2;
    list.push({
      id: 'q12',
      type: 'input',
      unit: '',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{isEn ? 'The hyperbola y ＝' : 'Η υπερβολή y ＝'}</span>
          <Frac num={isEn ? 'a' : 'α'} den="x" small />
          <span>
            {isEn
              ? `passes through (${x1}, ${y1}) and (${x2}, y). Find y.`
              : `διέρχεται από τα σημεία (${x1}, ${y1}) και (${x2}, y). Βρες το y.`}
          </span>
        </span>
      ),
      correctNumber: y2,
      correctDisplay: <span className="font-mono">y ＝ {y2}</span>,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>
            {isEn
              ? `Step 1: ${isEn ? 'a' : 'α'} ＝ ${x1} · ${y1} ＝ ${a}. Step 2: For x ＝ ${x2}, y ＝`
              : `Βήμα 1: α ＝ ${x1} · ${y1} ＝ ${a}. Βήμα 2: Για x ＝ ${x2}, y ＝`}
          </span>
          <Frac num={a} den={`(${x2})`} small />
          <span>{`＝ ${y2}.`}</span>
        </span>
      ),
      tableData: [
        { step: '1', op: isEn ? 'Constant a' : 'Σταθερά α', res: `${x1} · ${y1} ＝ ${a}` },
        {
          step: '2',
          op: `x ＝ ${x2}`,
          res: (
            <span className="inline-flex items-center gap-1">
              <span>y ＝</span>
              <Frac num={a} den={`(${x2})`} small />
              <span>{`＝ ${y2}`}</span>
            </span>
          ),
        },
      ],
      diagram: { left: `(${x1}, ${y1})`, mid: `${isEn ? 'a' : 'α'} ＝ ${a}`, right: `(${x2}, ${y2})` },
    });
  }

  return list;
}

export default function YaDiaXExercisesPage() {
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
    url: `${baseUrl}/b-gymnasiou/18-ya-dia-x-ask`,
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
      href="/b-gymnasiou/18-ya-dia-x"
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
      backUrl="/b-gymnasiou/18-ya-dia-x"
      backText={t.backText}
    >
      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] 8k:max-w-[5120px] mx-auto px-3 sm:px-6 lg:px-12 2xl:px-16 4k:px-24 8k:px-32 py-4 sm:py-6 pb-28 sm:pb-36 overflow-x-hidden text-slate-800 box-border">
        {/* Header */}
        <section className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 sm:p-8 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 min-w-0">
          <div className="min-w-0">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-extrabold tracking-wide mb-2">
              <span>{toCleanUppercase(t.chapterBadge)}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 mb-1.5 break-words [overflow-wrap:anywhere] inline-flex flex-wrap items-center gap-x-2">
              <span>{locale === 'en' ? 'Exercises: The Function y ＝' : 'Ασκήσεις: Η Συνάρτηση y ＝'}</span>
              <Frac num={locale === 'en' ? 'a' : 'α'} den="x" />
              <span>
                {locale === 'en'
                  ? ', Inverse Proportionality and Hyperbola'
                  : ', Αντιστρόφως Ανάλογα Ποσά και Υπερβολή'}
              </span>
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