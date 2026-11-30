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
    const fallback = `${idx * 7 + 5}`;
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
    pageTitle: "Επαναληπτικό Τεστ (Κεφ. 13–17): Συναρτήσεις και Γραφικές Παραστάσεις | Β' Γυμνασίου",
    metaDesc:
      "Επαναληπτικό σετ 15 δυναμικών ασκήσεων και προβλημάτων στη Β' Γυμνασίου για τα Κεφάλαια 13 έως 17: συνάρτηση, πίνακας τιμών, καρτεσιανές συντεταγμένες, y = αx, y = αx + β και y = α/x.",
    chapterBadge: "ΕΠΑΝΑΛΗΨΗ ΚΕΦΑΛΑΙΩΝ 13–17 • Β' ΓΥΜΝΑΣΙΟΥ",
    backText: "Β' Γυμνασίου",
    title: "Επαναληπτικό Τεστ (Κεφάλαια 13–17): Συναρτήσεις, Κλίση και Γραφικές Παραστάσεις",
    subtitle:
      "Λύσε τις 10 ασκήσεις και τα 5 προβλήματα εφαρμογής και πάτησε «Έλεγχος» για βαθμολογία και αναλυτική λύση.",
    newBtn: "ΝΕΟ ΕΠΑΝΑΛΗΠΤΙΚΟ ΤΕΣΤ",
    part1Tag: "ΜΕΡΟΣ Α • ΑΣΚΗΣΕΙΣ ΑΝΑ ΚΕΦΑΛΑΙΟ (1–10)",
    part2Tag: "ΜΕΡΟΣ Β • ΠΡΟΒΛΗΜΑΤΑ ΕΦΑΡΜΟΓΗΣ (11–15)",
    inputPlaceholder: "Αριθμός...",
    correctPrefix: "Σωστή απάντηση:",
    wrongPrefix: "Χρειάζεται προσοχή. Σωστή απάντηση:",
    solHeading: "Αναλυτική Λύση",
    colStep: "Βήμα",
    colOp: "Ενέργεια",
    colRes: "Αποτέλεσμα",
    diagramAria: "Διάγραμμα λύσης",
    answeredLabel: "Απαντήθηκαν",
    checkBtn: "ΕΛΕΓΧΟΣ",
    scoreLabel: "Βαθμολογία",
  },
  en: {
    pageTitle: "Review Test (Chapter 13–17): Functions and Graphs | 8th Grade",
    metaDesc:
      "Review set of 15 dynamic exercises and word problems in Grade 8 covering Chapters 13 to 17: functions, tables of values, Cartesian coordinates, y = ax, y = ax + b, and y = a/x.",
    chapterBadge: "CHAPTERS 13–17 REVIEW • 8TH GRADE",
    backText: "Grade 8",
    title: "Review Test (Chapter 13–17): Functions, Slope and Graphs",
    subtitle:
      "Solve the 10 exercises and 5 application problems, then press 'Check' for your score and step-by-step solutions.",
    newBtn: "NEW REVIEW TEST",
    part1Tag: "PART A • CHAPTER EXERCISES (1–10)",
    part2Tag: "PART B • APPLICATION PROBLEMS (11–15)",
    inputPlaceholder: "Number...",
    correctPrefix: "Correct answer:",
    wrongPrefix: "Needs review. Correct answer:",
    solHeading: "Step-by-Step Solution",
    colStep: "Step",
    colOp: "Action",
    colRes: "Result",
    diagramAria: "Solution diagram",
    answeredLabel: "Answered",
    checkBtn: "CHECK",
    scoreLabel: "Score",
  },
};

function buildQuestions(locale) {
  const isEn = locale === 'en';
  const list = [];

  // =========================================================================
  // ΚΕΦΑΛΑΙΟ 13 — Άσκηση 1 (input, 10 παραλλαγές): Πίνακας τιμών & εξαρτημένη μεταβλητή y
  // =========================================================================
  {
    const v = randInt(1, 10);
    const a = v % 2 === 0 ? -randInt(2, 6) : randInt(2, 6);
    const b = randInt(-8, 9);
    const x = v <= 5 ? -randInt(1, 5) : randInt(1, 7);
    const prod = a * x;
    const y = prod + b;
    const aParen = a < 0 ? `(${a})` : `${a}`;
    const xParen = x < 0 ? `(${x})` : `${x}`;
    list.push({
      id: 'q1',
      chapterTag: isEn ? 'Ch. 13 • Table of Values' : 'Κεφ. 13 • Πίνακας Τιμών',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `In the table of values for y ＝ ${a}x ${fmtSigned(b)}, find the dependent variable y when independent variable x ＝ ${x}.`
        : `Στον πίνακα τιμών της συνάρτησης y ＝ ${a}x ${fmtSigned(b)}, βρες την εξαρτημένη μεταβλητή y όταν η ανεξάρτητη μεταβλητή είναι x ＝ ${x}.`,
      correctNumber: y,
      correctDisplay: <span className="font-mono">y ＝ {y}</span>,
      explanation: isEn
        ? `Substitute x ＝ ${x}: y ＝ ${aParen} · ${xParen} ${fmtSigned(b)} ＝ ${prod} ${fmtSigned(b)} ＝ ${y}.`
        : `Αντικαθιστούμε x ＝ ${x}: y ＝ ${aParen} · ${xParen} ${fmtSigned(b)} ＝ ${prod} ${fmtSigned(b)} ＝ ${y}.`,
      tableData: [
        { step: '1', op: isEn ? 'Substitute x' : 'Αντικατάσταση x', res: `${aParen} · ${xParen} ${fmtSigned(b)}` },
        { step: '2', op: isEn ? 'Compute y' : 'Υπολογισμός y', res: `${prod} ${fmtSigned(b)} ＝ ${y}` },
      ],
      diagram: { left: `x ＝ ${x}`, mid: `${a}x${fmtSigned(b)}`, right: `y ＝ ${y}` },
    });
  }

  // =========================================================================
  // ΚΕΦΑΛΑΙΟ 13 — Άσκηση 2 (mcq, 10 παραλλαγές): Εύρεση τύπου συνάρτησης από ζεύγη πίνακα τιμών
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
      { id: 'd3', label: <span className="font-mono">y ＝ {b}x {fmtSigned(a)}</span> },
    ];
    list.push({
      id: 'q2',
      chapterTag: isEn ? 'Ch. 13 • Covariation & Rule' : 'Κεφ. 13 • Συμμεταβολή & Τύπος',
      type: 'mcq',
      prompt: isEn
        ? `From a function table of values, x ＝ ${x1} gives y ＝ ${y1} and x ＝ ${x2} gives y ＝ ${y2}. Which formula matches?`
        : `Από πίνακα τιμών συνάρτησης γνωρίζουμε ότι για x ＝ ${x1} είναι y ＝ ${y1} και για x ＝ ${x2} είναι y ＝ ${y2}. Ποιος τύπος ταιριάζει;`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: isEn
        ? `At x ＝ 0 we get y ＝ ${y1}, and for Δx ＝ 2 we get Δy ＝ ${y2 - y1}, so a ＝ ${a} and y ＝ ${a}x ${fmtSigned(b)}.`
        : `Για x ＝ 0 έχουμε y ＝ ${y1}, ενώ για μεταβολή Δx ＝ 2 έχουμε Δy ＝ ${y2 - y1}, άρα α ＝ ${a} και y ＝ ${a}x ${fmtSigned(b)}.`,
      tableData: [
        { step: '1', op: 'x ＝ 0', res: `y ＝ ${y1}` },
        { step: '2', op: 'x ＝ 2', res: `y ＝ (${a})·2 ${fmtSigned(b)} ＝ ${y2}` },
      ],
      diagram: { left: `(0, ${y1})`, mid: `(2, ${y2})`, right: `y＝${a}x${fmtSigned(b)}` },
    });
  }

  // =========================================================================
  // ΚΕΦΑΛΑΙΟ 14 — Άσκηση 3 (mcq, 10 παραλλαγές): Καρτεσιανές συντεταγμένες & Τεταρτημόρια
  // =========================================================================
  {
    const x = randInt(1, 9) * (Math.random() > 0.5 ? 1 : -1);
    const y = randInt(1, 9) * (Math.random() > 0.5 ? 1 : -1);
    const trueQ = x > 0 && y > 0 ? 1 : x < 0 && y > 0 ? 2 : x < 0 && y < 0 ? 3 : 4;
    const labels = {
      1: isEn ? 'Quadrant I (＋, ＋)' : '1ο Τεταρτημόριο (＋, ＋)',
      2: isEn ? 'Quadrant II (－, ＋)' : '2ο Τεταρτημόριο (－, ＋)',
      3: isEn ? 'Quadrant III (－, －)' : '3ο Τεταρτημόριο (－, －)',
      4: isEn ? 'Quadrant IV (＋, －)' : '4ο Τεταρτημόριο (＋, －)',
    };
    const ptName = isEn ? `P(${x}, ${y})` : `Π(${x}, ${y})`;
    const correctOpt = { id: `q${trueQ}`, label: <span>{labels[trueQ]}</span> };
    const distractors = [1, 2, 3, 4]
      .filter((n) => n !== trueQ)
      .map((n) => ({ id: `q${n}`, label: <span>{labels[n]}</span> }));
    list.push({
      id: 'q3',
      chapterTag: isEn ? 'Ch. 14 • Cartesian Plane' : 'Κεφ. 14 • Καρτεσιανό Επίπεδο',
      type: 'mcq',
      prompt: isEn
        ? `In which quadrant of the Cartesian plane does point P(${x}, ${y}) lie?`
        : `Σε ποιο τεταρτημόριο του καρτεσιανού επιπέδου βρίσκεται το σημείο Π(${x}, ${y});`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: `q${trueQ}`,
      correctDisplay: correctOpt.label,
      explanation: isEn
        ? `Abscissa x ＝ ${x} (${x > 0 ? '＋' : '－'}) and ordinate y ＝ ${y} (${y > 0 ? '＋' : '－'}), so ${ptName} is in ${labels[trueQ]}.`
        : `Η τετμημένη x ＝ ${x} (${x > 0 ? '＋' : '－'}) και η τεταγμένη y ＝ ${y} (${y > 0 ? '＋' : '－'}), άρα το ${ptName} βρίσκεται στο ${labels[trueQ]}.`,
      tableData: [{ step: '1', op: ptName, res: labels[trueQ] }],
      diagram: { left: `x: ${x > 0 ? '＋' : '－'}`, mid: `y: ${y > 0 ? '＋' : '－'}`, right: isEn ? `Q${trueQ}` : `${trueQ}ο Τετ.` },
    });
  }

  // =========================================================================
  // ΚΕΦΑΛΑΙΟ 14 — Άσκηση 4 (input, 10 παραλλαγές): Συντεταγμένη σημείου πάνω στη γραφική παράσταση
  // =========================================================================
  {
    const a = randInt(-4, 5);
    const safeA = a === 0 ? 3 : a;
    const b = randInt(-7, 8);
    const x = randInt(-4, 6);
    const y = safeA * x + b;
    const diff = y - b;
    const aDen = safeA < 0 ? `(${safeA})` : `${safeA}`;
    list.push({
      id: 'q4',
      chapterTag: isEn ? 'Ch. 14 • Graph of a Function' : 'Κεφ. 14 • Γραφική Παράσταση',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `Point M(x, ${y}) lies on the graph of y ＝ ${safeA}x ${fmtSigned(b)}. Find its abscissa x.`
        : `Το σημείο Μ(x, ${y}) ανήκει στη γραφική παράσταση της y ＝ ${safeA}x ${fmtSigned(b)}. Βρες την τετμημένη x.`,
      correctNumber: x,
      correctDisplay: <span className="font-mono">x ＝ {x}</span>,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{`${y} ＝ ${safeA}x ${fmtSigned(b)} ⇔ ${safeA}x ＝ ${diff} ⇔ x ＝`}</span>
          <Frac num={diff} den={aDen} small />
          <span>{`＝ ${x}.`}</span>
        </span>
      ),
      tableData: [
        { step: '1', op: `y ＝ ${y}`, res: `${safeA}x ＝ ${diff}` },
        {
          step: '2',
          op: isEn ? 'Abscissa x' : 'Τετμημένη x',
          res: (
            <span className="inline-flex items-center gap-1">
              <span>x ＝</span>
              <Frac num={diff} den={aDen} small />
              <span>{`＝ ${x}`}</span>
            </span>
          ),
        },
      ],
      diagram: { left: `y ＝ ${y}`, mid: `${safeA}x ＝ ${diff}`, right: `x ＝ ${x}` },
    });
  }

  // =========================================================================
  // ΚΕΦΑΛΑΙΟ 15 — Άσκηση 5 (input, 10 παραλλαγές): Κλίση α της ευθείας y = αx από σημείο
  // =========================================================================
  {
    const a = randInt(-7, 8);
    const safeA = a === 0 ? 4 : a;
    const x = randInt(-5, 6);
    const safeX = x === 0 ? 3 : x;
    const y = safeA * safeX;
    const xParen = safeX < 0 ? `(${safeX})` : `${safeX}`;
    const ptLabel = isEn ? `A(${safeX}, ${y})` : `Α(${safeX}, ${y})`;
    const slopeSym = isEn ? 'a' : 'α';
    const originLabel = isEn ? 'O(0, 0)' : 'Ο(0, 0)';
    list.push({
      id: 'q5',
      chapterTag: isEn ? 'Ch. 15 • Line y ＝ ax & Slope' : 'Κεφ. 15 • Ευθεία y ＝ αx & Κλίση',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `The proportional line y ＝ ax passes through the origin O(0, 0) and point A(${safeX}, ${y}). Find the slope a.`
        : `Η ευθεία αναλογίας y ＝ αx διέρχεται από την αρχή των αξόνων Ο(0, 0) και το σημείο Α(${safeX}, ${y}). Βρες την κλίση α.`,
      correctNumber: safeA,
      correctDisplay: <span className="font-mono">{`${slopeSym} ＝ ${safeA}`}</span>,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>
            {isEn
              ? `Passing through ${originLabel} and ${ptLabel} gives slope a ＝`
              : `Η διέλευση από το ${originLabel} και το ${ptLabel} δίνει κλίση α ＝`}
          </span>
          <Frac num={y} den={xParen} small />
          <span>{`＝ ${safeA}.`}</span>
        </span>
      ),
      tableData: [
        {
          step: '1',
          op: isEn ? 'Slope ratio' : 'Λόγος κλίσης',
          res: (
            <span className="inline-flex items-center gap-1">
              <span>{`${slopeSym} ＝`}</span>
              <Frac num="y" den="x" small />
              <span>＝</span>
              <Frac num={y} den={xParen} small />
            </span>
          ),
        },
        { step: '2', op: isEn ? 'Result' : 'Αποτέλεσμα', res: `${slopeSym} ＝ ${safeA}` },
      ],
      diagram: { left: ptLabel, mid: `${y} : ${xParen}`, right: `${slopeSym} ＝ ${safeA}` },
    });
  }

  // =========================================================================
  // ΚΕΦΑΛΑΙΟ 15 — Άσκηση 6 (mcq, 10 παραλλαγές): Κλασματική κλίση y = αx
  // =========================================================================
  {
    const x = randInt(3, 9) * (Math.random() > 0.5 ? 1 : -1);
    const y = randInt(2, 10) * (Math.random() > 0.5 ? 1 : -1);
    const xParen = x < 0 ? `(${x})` : `${x}`;
    const fr = reduceFraction(y, x);
    const slopeSym = isEn ? 'a' : 'α';
    const correctOpt = {
      id: 'ok',
      label: (
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
          <span>{`${slopeSym} ＝`}</span>
          {renderFracNode(y, x, true)}
        </span>
      ),
    };
    const distractors = [
      {
        id: 'd1',
        label: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
            <span>{`${slopeSym} ＝`}</span>
            <Frac num={x} den={y} small />
          </span>
        ),
      },
      {
        id: 'd2',
        label: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
            <span>{`${slopeSym} ＝`}</span>
            {renderFracNode(-y, x, true)}
          </span>
        ),
      },
      { id: 'd3', label: <span className="font-mono">{`${slopeSym} ＝ ${y - x}`}</span> },
    ];
    list.push({
      id: 'q6',
      chapterTag: isEn ? 'Ch. 15 • Proportional Quantities' : 'Κεφ. 15 • Ανάλογα Ποσά',
      type: 'mcq',
      prompt: isEn
        ? `Quantities x and y are proportional (y ＝ ax). If y ＝ ${y} when x ＝ ${x}, what is the slope a?`
        : `Τα ποσά x και y είναι ανάλογα (y ＝ αx). Αν για x ＝ ${x} είναι y ＝ ${y}, ποια είναι η κλίση α;`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{isEn ? 'Slope a ＝' : 'Κλίση α ＝'}</span>
          <Frac num={y} den={xParen} small />
          <span>＝</span>
          {renderFracNode(y, x, true)}
          <span>.</span>
        </span>
      ),
      tableData: [
        {
          step: '1',
          op: isEn ? 'Slope a ＝ y / x' : 'Κλίση α ＝ y / x',
          res: (
            <span className="inline-flex items-center gap-1">
              <span>{`${slopeSym} ＝`}</span>
              <Frac num={y} den={xParen} small />
              <span>＝</span>
              {renderFracNode(y, x, true)}
            </span>
          ),
        },
      ],
      diagram: { left: `(${x}, ${y})`, mid: `${slopeSym} ＝ y : x`, right: fr.isInt ? `${fr.val}` : `${fr.num}/${fr.den}` },
    });
  }

  // =========================================================================
  // ΚΕΦΑΛΑΙΟ 16 — Άσκηση 7 (mcq, 10 παραλλαγές): Παράλληλη ευθεία στη y = αx από σημείο
  // =========================================================================
  {
    const a = randInt(-5, 6);
    const safeA = a === 0 ? 3 : a;
    const x0 = randInt(1, 5);
    const bTrue = randInt(-7, 8);
    const safeB = bTrue === 0 ? 4 : bTrue;
    const y0 = safeA * x0 + safeB;
    const slopeSym = isEn ? 'a' : 'α';
    const shiftSym = isEn ? 'b' : 'β';
    const ptLabel = isEn ? `A(${x0}, ${y0})` : `Α(${x0}, ${y0})`;
    const correctOpt = { id: 'ok', label: <span className="font-mono">y ＝ {safeA}x {fmtSigned(safeB)}</span> };
    const distractors = [
      { id: 'd1', label: <span className="font-mono">y ＝ {safeA}x {fmtSigned(-safeB)}</span> },
      { id: 'd2', label: <span className="font-mono">y ＝ {-safeA}x {fmtSigned(safeB)}</span> },
      { id: 'd3', label: <span className="font-mono">y ＝ {safeA}x</span> },
    ];
    list.push({
      id: 'q7',
      chapterTag: isEn ? 'Ch. 16 • Parallel Lines y ＝ ax ＋ b' : 'Κεφ. 16 • Παράλληλη Ευθεία y ＝ αx ＋ β',
      type: 'mcq',
      prompt: isEn
        ? `Find the equation of the line parallel to y ＝ ${safeA}x passing through point A(${x0}, ${y0}).`
        : `Βρες την εξίσωση της ευθείας που είναι παράλληλη στην y ＝ ${safeA}x και διέρχεται από το σημείο Α(${x0}, ${y0}).`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: isEn
        ? `Parallel lines share slope a ＝ ${safeA}. From ${ptLabel}: ${y0} ＝ (${safeA})·${x0} ＋ b ⇔ b ＝ ${safeB}.`
        : `Οι παράλληλες ευθείες έχουν ίση κλίση α ＝ ${safeA}. Από το ${ptLabel}: ${y0} ＝ (${safeA})·${x0} ＋ β ⇔ β ＝ ${safeB}.`,
      tableData: [
        { step: '1', op: isEn ? 'Parallel slope' : 'Παράλληλη κλίση', res: `${slopeSym} ＝ ${safeA}` },
        { step: '2', op: isEn ? 'Find b' : 'Εύρεση β', res: `${shiftSym} ＝ ${safeB}` },
      ],
      diagram: { left: `${slopeSym} ＝ ${safeA}`, mid: ptLabel, right: `y＝${safeA}x${fmtSigned(safeB)}` },
    });
  }

  // =========================================================================
  // ΚΕΦΑΛΑΙΟ 16 — Άσκηση 8 (input, 10 παραλλαγές): Εύρεση β από σημείο της y = αx + β
  // =========================================================================
  {
    const a = randInt(-6, 6);
    const safeA = a === 0 ? 2 : a;
    const b = randInt(-9, 10);
    const safeB = b === 0 ? 5 : b;
    const x0 = randInt(-4, 5);
    const y0 = safeA * x0 + safeB;
    const prod = safeA * x0;
    const shiftSym = isEn ? 'b' : 'β';
    const originLabel = isEn ? 'O(0, 0)' : 'Ο(0, 0)';
    list.push({
      id: 'q8',
      chapterTag: isEn ? 'Ch. 16 • y-Intercept & Shift b' : 'Κεφ. 16 • Κατακόρυφη Μετατόπιση β',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `The line y ＝ ${safeA}x ＋ b does not pass through O(0, 0) and passes through (${x0}, ${y0}). Find b.`
        : `Η ευθεία y ＝ ${safeA}x ＋ β δεν διέρχεται από το Ο(0, 0) και περνά από το (${x0}, ${y0}). Βρες το β.`,
      correctNumber: safeB,
      correctDisplay: <span className="font-mono">{`${shiftSym} ＝ ${safeB}`}</span>,
      explanation: isEn
        ? `Since b ≠ 0, it does not pass through ${originLabel}. Substituting (${x0}, ${y0}): ${y0} ＝ (${safeA})·(${x0}) ＋ b ⇔ ${y0} ＝ ${prod} ＋ b ⇔ b ＝ ${safeB}.`
        : `Επειδή β ≠ 0, δεν περνά από το ${originLabel}. Αντικαθιστώντας (${x0}, ${y0}): ${y0} ＝ (${safeA})·(${x0}) ＋ β ⇔ ${y0} ＝ ${prod} ＋ β ⇔ β ＝ ${safeB}.`,
      tableData: [
        { step: '1', op: isEn ? 'Substitute' : 'Αντικατάσταση', res: `${y0} ＝ ${prod} ＋ ${shiftSym}` },
        { step: '2', op: isEn ? 'Solve for b' : 'Λύση για β', res: `${shiftSym} ＝ ${safeB}` },
      ],
      diagram: { left: `(${x0}, ${y0})`, mid: `${y0} ＝ ${prod}${fmtSigned(safeB)}`, right: `${shiftSym} ＝ ${safeB}` },
    });
  }

  // =========================================================================
  // ΚΕΦΑΛΑΙΟ 17 — Άσκηση 9 (input, 10 παραλλαγές): Σταθερά α υπερβολής y = α/x
  // =========================================================================
  {
    const x0 = randInt(2, 7) * (Math.random() > 0.5 ? 1 : -1);
    const y0 = randInt(2, 7) * (Math.random() > 0.5 ? 1 : -1);
    const a = x0 * y0;
    const yParen = y0 < 0 ? `(${y0})` : `${y0}`;
    const constSym = isEn ? 'a' : 'α';
    const ptLabel = isEn ? `A(${x0}, ${y0})` : `Α(${x0}, ${y0})`;
    list.push({
      id: 'q9',
      chapterTag: isEn ? 'Ch. 17 • Hyperbola y ＝ a/x' : 'Κεφ. 17 • Υπερβολή y ＝ α/x',
      type: 'input',
      unit: '',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{isEn ? 'The hyperbola y ＝' : 'Η υπερβολή y ＝'}</span>
          <Frac num={constSym} den="x" small />
          <span>
            {isEn
              ? `passes through point A(${x0}, ${y0}). Find constant a.`
              : `διέρχεται από το σημείο Α(${x0}, ${y0}). Βρες τη σταθερά α.`}
          </span>
        </span>
      ),
      correctNumber: a,
      correctDisplay: <span className="font-mono">{`${constSym} ＝ ${a}`}</span>,
      explanation: isEn
        ? `Constant product: a ＝ x · y ＝ ${x0} · ${yParen} ＝ ${a}.`
        : `Σταθερό γινόμενο: α ＝ x · y ＝ ${x0} · ${yParen} ＝ ${a}.`,
      tableData: [{ step: '1', op: `${constSym} ＝ x · y`, res: `${x0} · ${yParen} ＝ ${a}` }],
      diagram: { left: ptLabel, mid: 'x · y', right: `${constSym} ＝ ${a}` },
    });
  }

  // =========================================================================
  // ΚΕΦΑΛΑΙΟ 17 — Άσκηση 10 (mcq, 10 παραλλαγές): Πίνακας τιμών υπερβολής με <Frac>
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
      {
        id: 'd3',
        label: (
          <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
            <span>y ＝</span>
            {renderFracNode(-a, x, true)}
          </span>
        ),
      },
    ];
    list.push({
      id: 'q10',
      chapterTag: isEn ? 'Ch. 17 • Inverse Table of Values' : 'Κεφ. 17 • Πίνακας Τιμών Υπερβολής',
      type: 'mcq',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{isEn ? 'In the table of values for y ＝' : 'Στον πίνακα τιμών της υπερβολής y ＝'}</span>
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
      tableData: [{ step: '1', op: `x ＝ ${x}`, res: renderFracNode(a, x, true) }],
      diagram: { left: `x ＝ ${x}`, mid: `${a} : ${xParen}`, right: fr.isInt ? `${fr.val}` : `${fr.num}/${fr.den}` },
    });
  }

  // =========================================================================
  // ΠΡΟΒΛΗΜΑ 11 (ΚΕΦΑΛΑΙΟ 13 • input, 10 παραλλαγές): Ρεαλιστική συμμεταβολή & πίνακας τιμών
  // =========================================================================
  {
    const base = randInt(4, 15);
    const rate = randInt(2, 6);
    const x = randInt(3, 12);
    const y = base + rate * x;
    list.push({
      id: 'q11',
      isProblem: true,
      chapterTag: isEn ? 'Problem • Ch. 13 (Function & Covariation)' : 'Πρόβλημα • Κεφ. 13 (Συνάρτηση & Συμμεταβολή)',
      type: 'input',
      unit: '€',
      prompt: isEn
        ? `A bike rental charges a ${base} € deposit plus ${rate} € per hour (x). Total cost y (in €) is y ＝ ${rate}x ＋ ${base}. Find total cost y for x ＝ ${x} hours.`
        : `Μια ενοικίαση ποδηλάτου χρεώνει εγγύηση ${base} € και ${rate} € ανά ώρα (x). Το συνολικό ποσό y (σε €) δίνεται από y ＝ ${rate}x ＋ ${base}. Βρες το συνολικό ποσό y για x ＝ ${x} ώρες.`,
      correctNumber: y,
      correctDisplay: <span className="font-mono">y ＝ {y} €</span>,
      explanation: isEn
        ? `For x ＝ ${x} hours, hourly charge is ${rate} · ${x} ＝ ${rate * x} €, so total cost is y ＝ ${rate * x} ＋ ${base} ＝ ${y} €.`
        : `Για x ＝ ${x} ώρες, η χρέωση ωρών είναι ${rate} · ${x} ＝ ${rate * x} €, άρα το συνολικό ποσό είναι y ＝ ${rate * x} ＋ ${base} ＝ ${y} €.`,
      tableData: [
        { step: '1', op: isEn ? 'Hourly charge' : 'Χρέωση ωρών', res: `${rate} · ${x} ＝ ${rate * x} €` },
        { step: '2', op: isEn ? 'Total y' : 'Σύνολο y', res: `${rate * x} ＋ ${base} ＝ ${y} €` },
      ],
      diagram: { left: `x ＝ ${x} ${isEn ? 'h' : 'ώρ.'}`, mid: `${rate}x＋${base}`, right: `${y} €` },
    });
  }

  // =========================================================================
  // ΠΡΟΒΛΗΜΑ 12 (ΚΕΦΑΛΑΙΟ 14 • mcq, 10 παραλλαγές): Γραφική παράσταση στο καρτεσιανό επίπεδο
  // =========================================================================
  {
    const a = randInt(2, 4);
    const b = randInt(1, 5);
    const x0 = randInt(2, 5);
    const y0 = a * x0 + b;
    const correctOpt = { id: 'ok', label: <span className="font-mono">({x0}, {y0})</span> };
    const distractors = [
      { id: 'd1', label: <span className="font-mono">({y0}, {x0})</span> },
      { id: 'd2', label: <span className="font-mono">({x0}, {y0 + 2})</span> },
      { id: 'd3', label: <span className="font-mono">({x0 + 1}, {y0})</span> },
    ];
    list.push({
      id: 'q12',
      isProblem: true,
      chapterTag: isEn ? 'Problem • Ch. 14 (Cartesian Graph)' : 'Πρόβλημα • Κεφ. 14 (Γραφική Παράσταση)',
      type: 'mcq',
      prompt: isEn
        ? `A drone's altitude y (in m) at time x (in s) follows y ＝ ${a}x ＋ ${b}. Which point (x, y) lies on its Cartesian graph at x ＝ ${x0} s?`
        : `Το ύψος y (σε m) ενός drone τη χρονική στιγμή x (σε s) ακολουθεί τον τύπο y ＝ ${a}x ＋ ${b}. Ποιο σημείο (x, y) ανήκει στη γραφική παράσταση για x ＝ ${x0} s;`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: isEn
        ? `At x ＝ ${x0}, y ＝ ${a} · ${x0} ＋ ${b} ＝ ${y0}, so the point on the graph is (${x0}, ${y0}).`
        : `Για x ＝ ${x0} έχουμε y ＝ ${a} · ${x0} ＋ ${b} ＝ ${y0}, άρα το σημείο της γραφικής παράστασης είναι το (${x0}, ${y0}).`,
      tableData: [{ step: '1', op: `x ＝ ${x0}`, res: `(${x0}, ${y0})` }],
      diagram: { left: `x ＝ ${x0}`, mid: `y ＝ ${y0}`, right: `(${x0}, ${y0})` },
    });
  }

  // =========================================================================
  // ΠΡΟΒΛΗΜΑ 13 (ΚΕΦΑΛΑΙΟ 15 • input, 10 παραλλαγές): Ανάλογα ποσά & κλίση y = αx
  // =========================================================================
  {
    const speed = randInt(60, 110);
    const t1 = randInt(2, 4);
    const d1 = speed * t1;
    const t2 = randInt(5, 8);
    const d2 = speed * t2;
    const slopeSym = isEn ? 'a' : 'α';
    list.push({
      id: 'q13',
      isProblem: true,
      chapterTag: isEn ? 'Problem • Ch. 15 (Proportionality y ＝ ax)' : 'Πρόβλημα • Κεφ. 15 (Αναλογία y ＝ αx)',
      type: 'input',
      unit: 'km',
      prompt: isEn
        ? `A train travels at constant speed so distance y (in km) is proportional to time x (in h) via y ＝ ax. If it covers ${d1} km in ${t1} hours, how many km does it cover in ${t2} hours?`
        : `Ένα τρένο κινείται με σταθερή ταχύτητα ώστε η απόσταση y (σε km) να είναι ανάλογη του χρόνου x (σε ώρες) με τύπο y ＝ αx. Αν διανύει ${d1} km σε ${t1} ώρες, πόσα km διανύει σε ${t2} ώρες;`,
      correctNumber: d2,
      correctDisplay: <span className="font-mono">y ＝ {d2} km</span>,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>
            {isEn ? `Slope (speed) ${slopeSym} ＝` : `Κλίση (ταχύτητα) ${slopeSym} ＝`}
          </span>
          <Frac num={d1} den={t1} small />
          <span>
            {isEn
              ? `＝ ${speed} km/h. In ${t2} hours: y ＝ ${speed} · ${t2} ＝ ${d2} km.`
              : `＝ ${speed} km/h. Σε ${t2} ώρες: y ＝ ${speed} · ${t2} ＝ ${d2} km.`}
          </span>
        </span>
      ),
      tableData: [
        {
          step: '1',
          op: isEn ? 'Slope a (speed)' : 'Κλίση α (ταχύτητα)',
          res: (
            <span className="inline-flex items-center gap-1">
              <span>{`${slopeSym} ＝`}</span>
              <Frac num={d1} den={t1} small />
              <span>{`＝ ${speed}`}</span>
            </span>
          ),
        },
        { step: '2', op: `x ＝ ${t2} ${isEn ? 'h' : 'ώρ.'}`, res: `y ＝ ${speed} · ${t2} ＝ ${d2} km` },
      ],
      diagram: { left: `(${t1}, ${d1})`, mid: `${slopeSym} ＝ ${speed}`, right: `${d2} km` },
    });
  }

  // =========================================================================
  // ΠΡΟΒΛΗΜΑ 14 (ΚΕΦΑΛΑΙΟ 16 • mcq, 10 παραλλαγές): Παράλληλες ευθείες y = αx + β σε τιμολόγηση
  // =========================================================================
  {
    const a = randInt(3, 8);
    const b1 = randInt(5, 12);
    const b2 = b1 + randInt(4, 10);
    const slopeSym = isEn ? 'a' : 'α';
    const shiftSym = isEn ? 'b' : 'β';
    const correctOpt = { id: 'ok', label: <span className="font-mono">y ＝ {a}x ＋ {b2}</span> };
    const distractors = [
      { id: 'd1', label: <span className="font-mono">y ＝ {b2}x ＋ {a}</span> },
      { id: 'd2', label: <span className="font-mono">y ＝ {a + b2}x</span> },
      { id: 'd3', label: <span className="font-mono">y ＝ {a}x － {b2}</span> },
    ];
    list.push({
      id: 'q14',
      isProblem: true,
      chapterTag: isEn ? 'Problem • Ch. 16 (Linear Model y ＝ ax ＋ b)' : 'Πρόβλημα • Κεφ. 16 (Γραμμικό Μοντέλο y ＝ αx ＋ β)',
      type: 'mcq',
      prompt: isEn
        ? `Plan A charges y ＝ ${a}x ＋ ${b1} €. Plan B has the exact same per-unit rate (parallel graph) but a ${b2} € fixed fee (y-intercept (0, ${b2})). What is Plan B's formula?`
        : `Το πακέτο Α χρεώνει y ＝ ${a}x ＋ ${b1} €. Το πακέτο Β έχει την ίδια χρέωση ανά μονάδα (παράλληλη ευθεία) αλλά πάγιο ${b2} € (τομή (0, ${b2})). Ποιος είναι ο τύπος του πακέτου Β;`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: isEn
        ? `Parallel graph means same slope a ＝ ${a}. With fixed fee b ＝ ${b2}, the formula is y ＝ ${a}x ＋ ${b2}.`
        : `Παράλληλη ευθεία σημαίνει ίδια κλίση α ＝ ${a}. Με πάγιο β ＝ ${b2}, ο τύπος είναι y ＝ ${a}x ＋ ${b2}.`,
      tableData: [
        { step: '1', op: isEn ? 'Same slope' : 'Ίδια κλίση', res: `${slopeSym} ＝ ${a}` },
        { step: '2', op: isEn ? 'New fixed fee' : 'Νέο πάγιο', res: `${shiftSym} ＝ ${b2} ⇒ y ＝ ${a}x ＋ ${b2}` },
      ],
      diagram: { left: `${slopeSym} ＝ ${a}`, mid: `(0, ${b2})`, right: `y＝${a}x＋${b2}` },
    });
  }

  // =========================================================================
  // ΠΡΟΒΛΗΜΑ 15 (ΚΕΦΑΛΑΙΟ 17 • input, 10 παραλλαγές): Αντιστρόφως ανάλογα ποσά & υπερβολή y = α/x
  // =========================================================================
  {
    const workers1 = randInt(3, 6);
    const days1 = randInt(4, 10);
    const totalWork = workers1 * days1;
    const candidates = [2, 3, 4, 5, 6, 8, 10, 12].filter((w) => totalWork % w === 0 && w !== workers1);
    const workers2 = candidates.length > 0 ? candidates[randInt(0, candidates.length - 1)] : workers1;
    const days2 = totalWork / workers2;
    const constSym = isEn ? 'a' : 'α';
    const unitDays = isEn ? 'days' : 'ημ.';
    list.push({
      id: 'q15',
      isProblem: true,
      chapterTag: isEn ? 'Problem • Ch. 17 (Inverse Proportionality y ＝ a/x)' : 'Πρόβλημα • Κεφ. 17 (Αντίστροφη Αναλογία y ＝ α/x)',
      type: 'input',
      unit: isEn ? 'days' : 'ημέρες',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>
            {isEn
              ? `${workers1} technicians complete a project in ${days1} days. Assuming inverse proportionality y ＝`
              : `${workers1} τεχνικοί ολοκληρώνουν ένα έργο σε ${days1} ημέρες. Με αντιστρόφως ανάλογη σχέση y ＝`}
          </span>
          <Frac num={constSym} den="x" small />
          <span>
            {isEn
              ? `, how many days (y) will ${workers2} technicians need?`
              : `, πόσες ημέρες (y) θα χρειαστούν ${workers2} τεχνικοί;`}
          </span>
        </span>
      ),
      correctNumber: days2,
      correctDisplay: <span className="font-mono">y ＝ {days2}</span>,
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>
            {isEn
              ? `Constant product a ＝ ${workers1} · ${days1} ＝ ${totalWork}. For x ＝ ${workers2}, y ＝`
              : `Σταθερό γινόμενο α ＝ ${workers1} · ${days1} ＝ ${totalWork}. Για x ＝ ${workers2}, y ＝`}
          </span>
          <Frac num={totalWork} den={workers2} small />
          <span>{`＝ ${days2}.`}</span>
        </span>
      ),
      tableData: [
        { step: '1', op: isEn ? 'Constant product' : 'Σταθερό γινόμενο', res: `${constSym} ＝ ${workers1} · ${days1} ＝ ${totalWork}` },
        {
          step: '2',
          op: `x ＝ ${workers2}`,
          res: (
            <span className="inline-flex items-center gap-1">
              <span>y ＝</span>
              <Frac num={totalWork} den={workers2} small />
              <span>{`＝ ${days2}`}</span>
            </span>
          ),
        },
      ],
      diagram: { left: `(${workers1}, ${days1})`, mid: `${constSym} ＝ ${totalWork}`, right: `${days2} ${unitDays}` },
    });
  }

  return list;
}

export default function Epanalipsi3Page() {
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
    if (q.type === 'mcq') return Boolean(v);
    if (q.type === 'input') return !Number.isNaN(parseNumericAnswer(v));
    return false;
  };

  const isCorrect = (q) => {
    const v = answers[q.id];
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
    url: `${baseUrl}/b-gymnasiou/19-epanalipsi-3`,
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
      href="/b-gymnasiou"
      locale={locale}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs sm:text-sm shadow-sm transition-colors"
    >
      <span>{toCleanUppercase(t.backText)}</span>
    </Link>
  );

  const exerciseItems = questions.slice(0, 10);
  const problemItems = questions.slice(10);

  const renderQuestionCard = (q, globalIdx) => {
    const ok = submitted && isCorrect(q);

    return (
      <article
        key={q.id}
        className={`rounded-3xl border bg-white p-5 sm:p-7 shadow-sm transition-colors min-w-0 ${
          submitted
            ? ok
              ? 'border-emerald-300'
              : 'border-rose-300'
            : q.isProblem
            ? 'border-amber-200'
            : 'border-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2 mb-3 sm:pl-12">
          <span
            className={`px-3 py-1 rounded-full text-xs font-extrabold tracking-wide ${
              q.isProblem
                ? 'bg-amber-100 text-amber-900'
                : 'bg-indigo-50 text-indigo-800'
            }`}
          >
            {q.chapterTag}
          </span>
        </div>

        <div className="flex items-start gap-3.5 mb-4 min-w-0">
          <span
            className={`w-9 h-9 rounded-xl text-white font-black flex items-center justify-center text-sm shrink-0 ${
              q.isProblem ? 'bg-amber-600' : 'bg-indigo-600'
            }`}
          >
            {globalIdx + 1}
          </span>
          <div className="text-base sm:text-lg font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere] min-w-0">
            {q.prompt}
          </div>
        </div>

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
  };

  return (
    <Layout
      title={t.pageTitle}
      description={t.metaDesc}
      jsonLd={jsonLd}
      actionButton={actionButton}
      backUrl="/b-gymnasiou"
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

        {/* ΜΕΡΟΣ Α: 10 Ασκήσεις (2 ανά κεφάλαιο) */}
        <section className="space-y-6 mb-10 min-w-0">
          <div className="inline-flex items-center px-4 py-1.5 rounded-2xl bg-indigo-900 text-white text-xs sm:text-sm font-black tracking-wide">
            <span>{toCleanUppercase(t.part1Tag)}</span>
          </div>
          {exerciseItems.map((q, idx) => renderQuestionCard(q, idx))}
        </section>

        {/* ΜΕΡΟΣ Β: 5 Προβλήματα (1 ανά κεφάλαιο) */}
        <section className="space-y-6 min-w-0">
          <div className="inline-flex items-center px-4 py-1.5 rounded-2xl bg-amber-600 text-white text-xs sm:text-sm font-black tracking-wide">
            <span>{toCleanUppercase(t.part2Tag)}</span>
          </div>
          {problemItems.map((q, idx) => renderQuestionCard(q, idx + 10))}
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