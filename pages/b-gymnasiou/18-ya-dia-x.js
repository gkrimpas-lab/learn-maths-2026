import React, { useState, useRef, useEffect } from 'react';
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

// --- Custom Slider με πλήρη υποστήριξη Mouse & Touch ---
const CustomSlider = ({
  min,
  max,
  step = 1,
  value,
  onChange,
  accentColor = 'indigo',
  ariaLabel = 'Slider',
}) => {
  const trackRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const updateFromClientX = (clientX) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const raw = min + ratio * (max - min);
    const snapped = Math.round(raw / step) * step;
    const clamped = Math.max(min, Math.min(max, Number(snapped.toFixed(4))));
    onChange(clamped);
  };

  useEffect(() => {
    if (!dragging) return;
    const handleMove = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      updateFromClientX(clientX);
    };
    const handleUp = () => setDragging(false);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchmove', handleMove, { passive: true });
    window.addEventListener('touchend', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleUp);
    };
  }, [dragging, min, max, step]);

  const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;
  const fillClass =
    accentColor === 'emerald'
      ? 'bg-emerald-600'
      : accentColor === 'amber'
      ? 'bg-amber-600'
      : accentColor === 'rose'
      ? 'bg-rose-600'
      : 'bg-indigo-600';
  const ringClass =
    accentColor === 'emerald'
      ? 'border-emerald-600 focus:ring-emerald-300'
      : accentColor === 'amber'
      ? 'border-amber-600 focus:ring-amber-300'
      : accentColor === 'rose'
      ? 'border-rose-600 focus:ring-rose-300'
      : 'border-indigo-600 focus:ring-indigo-300';

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      onMouseDown={(e) => {
        setDragging(true);
        updateFromClientX(e.clientX);
      }}
      onTouchStart={(e) => {
        setDragging(true);
        updateFromClientX(e.touches[0].clientX);
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          e.preventDefault();
          onChange(Math.min(max, Number((value + step).toFixed(4))));
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          e.preventDefault();
          onChange(Math.max(min, Number((value - step).toFixed(4))));
        }
      }}
      className="relative w-full h-8 flex items-center cursor-pointer select-none touch-none"
    >
      <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full ${fillClass} transition-all duration-75`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div
        className={`absolute w-6 h-6 rounded-full bg-white border-4 ${ringClass} shadow-md transform -translate-x-1/2 transition-transform ${
          dragging ? 'scale-110' : 'hover:scale-105'
        }`}
        style={{ left: `${pct}%` }}
      />
    </div>
  );
};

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

// Βοηθητική συνάρτηση δημιουργίας SVG path για κλάδο υπερβολής y = a / x
function buildHyperbolaBranchPath(aVal, sign, scaleBound, toSvgX, toSvgY) {
  const pts = [];
  const steps = 160;
  let started = false;
  for (let i = 0; i <= steps; i++) {
    const frac = i / steps;
    const absX = 0.1 + frac * (scaleBound - 0.1);
    const sx = sign * absX;
    const sy = aVal / sx;
    if (Math.abs(sy) <= scaleBound) {
      pts.push(`${!started ? 'M' : 'L'} ${toSvgX(sx).toFixed(2)} ${toSvgY(sy).toFixed(2)}`);
      started = true;
    }
  }
  return pts.join(' ');
}

const I18N = {
  el: {
    pageTitle: "Η Συνάρτηση y ＝ α/x, Αντιστρόφως Ανάλογα Ποσά και Υπερβολή | Κεφάλαιο 17 | Β' Γυμνασίου",
    metaDesc:
      "Αναλυτική μελέτη της συνάρτησης y = α/x στη Β' Γυμνασίου: αντιστρόφως ανάλογα ποσά, υπερβολή ως γραφική παράσταση, πίνακας τιμών και μη διέλευση από το Ο(0, 0).",
    chapterBadge: "ΚΕΦΑΛΑΙΟ 17 • Β' ΓΥΜΝΑΣΙΟΥ",
    backText: "Β' Γυμνασίου",
    exercisesBtn: "ΑΣΚΗΣΕΙΣ",
    solve12Btn: "ΛΥΣΕ 12 ΑΣΚΗΣΕΙΣ",
    labBtn: "ΕΡΓΑΣΤΗΡΙΟ ΥΠΕΡΒΟΛΗΣ",
    card1Title: "Αντιστρόφως Ανάλογα Ποσά και Σταθερό Γινόμενο x · y ＝ α",
    card1Rule1: "Σταθερό γινόμενο: x · y ＝ α  ⇔  y ＝",
    card1Rule2: "Αν το x πολλαπλασιαστεί με έναν αριθμό κ (κ ≠ 0), το y διαιρείται με τον ίδιο αριθμό κ.",
    card2Title: "Η Γραφική Παράσταση Είναι Υπερβολή (Δεν Περνά από το Ο(0, 0))",
    card2Tip: "Όταν α > 0 οι δύο κλάδοι βρίσκονται στο 1ο και 3ο τεταρτημόριο. Όταν α < 0 βρίσκονται στο 2ο και 4ο τεταρτημόριο.",
    card3Title: "Πίνακας Τιμών Συνάρτησης",
    card4Title: "Συμμεταβολή Μεγεθών και Σχήμα Υπερβολής",
    card4Body:
      "Καθώς αυξάνεται η απόλυτη τιμή |x| (π.χ. x ＝ 1, 2, 3, 4, 6), η απόσταση της υπερβολής από τους άξονες μικραίνει και οι κλάδοι πλησιάζουν ασυμπτωτικά τους άξονες x και y χωρίς να τους αγγίζουν.",
    card4SvgAria: "Διάγραμμα υπερβολής με δύο κλάδους μακριά από την αρχή των αξόνων Ο(0, 0)",
    labBadge: "ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ ΥΠΕΡΒΟΛΗΣ",
    sliderALabel: "Σταθερά αναλογίας α (α ≠ 0):",
    sliderXLabel: "Τιμή ανεξάρτητης μεταβλητής x (x ≠ 0):",
    quadStatusPos: "α > 0: Οι κλάδοι της υπερβολής βρίσκονται στο 1ο και 3ο τεταρτημόριο (δεν περνά από το Ο(0, 0)).",
    quadStatusNeg: "α < 0: Οι κλάδοι της υπερβολής βρίσκονται στο 2ο και 4ο τεταρτημόριο (δεν περνά από το Ο(0, 0)).",
    tableColX: "x",
    tableColProd: "Γινόμενο x · y",
    labSvgAria: "Διαδραστικό καρτεσιανό επίπεδο με τη γραφική παράσταση της υπερβολής",
    problemsHeading: "Λυμένα Προβλήματα Εφαρμογής",
    prob1Badge: "ΠΡΟΒΛΗΜΑ 1 • ΑΝΤΙΣΤΡΟΦΗ ΑΝΑΛΟΓΙΑ ΚΑΙ ΧΡΟΝΟΣ",
    prob1SvgAria: "Υπερβολή χρόνου-ταχύτητας y = 120/x",
    prob1Step1: "1. Σταθερό γινόμενο",
    prob1Step1Val: "x · y ＝ 120 (συνολική απόσταση 120 km)",
    prob1Step2: "2. Τιμές πίνακα",
    prob1Step2Val: "x＝20 → y＝6 h, x＝30 → y＝4 h, x＝40 → y＝3 h, x＝60 → y＝2 h",
    prob1Step3: "3. Διέλευση από Ο(0, 0)",
    prob1Step3Val: "Το x ＝ 0 αποκλείεται (διαίρεση με το 0), άρα δεν περνά από το Ο(0, 0)",
    prob1Final: "Τελική Απάντηση: Οι αντίστοιχοι χρόνοι είναι 6, 4, 3, 2 ώρες και η υπερβολή δεν διέρχεται από το Ο(0, 0) αφού το x ≠ 0.",
    prob2Badge: "ΠΡΟΒΛΗΜΑ 2 • ΕΥΡΕΣΗ ΣΤΑΘΕΡΑΣ α ΥΠΕΡΒΟΛΗΣ",
    prob2SvgAria: "Υπερβολή y = -12/x που διέρχεται από τα σημεία Α(3, -4) και Β(-6, 2)",
    prob2Step1: "1. Σταθερά α από το Α(3, -4)",
    prob2Step1Val: "α ＝ x · y ＝ 3 · (-4) ＝ -12",
    prob2Step2: "2. Τύπος υπερβολής",
    prob2Step3: "3. Τιμή για x ＝ -6",
    colStep: "Βήμα",
    colAnalysis: "Ανάλυση / Υπολογισμός",
    err1Bold: "Νομίζουμε ότι η υπερβολή περνά από το Ο(0, 0):",
    err1Text: "Το x δεν μπορεί να είναι 0, ούτε το y μπορεί να γίνει 0 για πεπερισμένο x (α ≠ 0). Η υπερβολή δεν περνά από το Ο(0, 0).",
    err2Bold: "Συγχέουμε την αντιστρόφως ανάλογη με την ευθέως ανάλογη σχέση:",
    err3Bold: "Λάθος πρόσημα κλάδων:",
    err3Text: "Όταν α < 0, η υπερβολή βρίσκεται στο 2ο και 4ο τεταρτημόριο (όχι στο 1ο και 3ο).",
    bottomDesc:
      "Δοκίμασε 12 δυναμικές ασκήσεις πάνω στα αντιστρόφως ανάλογα ποσά, τον πίνακα τιμών και την υπερβολή.",
    bottomBtn: "ΞΕΚΙΝΑ ΤΙΣ ΑΣΚΗΣΕΙΣ",
    schemaName: "Η Συνάρτηση y = α/x, Αντιστρόφως Ανάλογα Ποσά και Υπερβολή",
  },
  en: {
    pageTitle: "The Function y ＝ a/x, Inverse Proportionality and Hyperbola | Chapter 17 | 8th Grade",
    metaDesc:
      "Detailed study of y = a/x in Grade 8: inversely proportional quantities, hyperbola graph, table of values, and not passing through O(0, 0).",
    chapterBadge: "CHAPTER 17 • 8TH GRADE",
    backText: "Grade 8",
    exercisesBtn: "EXERCISES",
    solve12Btn: "SOLVE 12 EXERCISES",
    labBtn: "HYPERBOLA LAB",
    card1Title: "Inversely Proportional Quantities and Constant Product x · y ＝ a",
    card1Rule1: "Constant product: x · y ＝ a  ⇔  y ＝",
    card1Rule2: "If x is multiplied by k (k ≠ 0), y is divided by the same factor k.",
    card2Title: "The Graph Is a Hyperbola (Does Not Pass Through O(0, 0))",
    card2Tip: "When a > 0, the branches lie in Quadrants I and III. When a < 0, they lie in Quadrants II and IV.",
    card3Title: "Table of Values for Function",
    card4Title: "Covariation and Shape of the Hyperbola",
    card4Body:
      "As |x| increases (e.g. x ＝ 1, 2, 3, 4, 6), the distance from the axes decreases and the branches approach the x- and y-axes asymptotically without touching them.",
    card4SvgAria: "Hyperbola diagram with two branches away from origin O(0, 0)",
    labBadge: "INTERACTIVE HYPERBOLA LAB",
    sliderALabel: "Constant of proportionality a (a ≠ 0):",
    sliderXLabel: "Independent variable x (x ≠ 0):",
    quadStatusPos: "a > 0: Hyperbola branches lie in Quadrants I and III (does not pass through O(0, 0)).",
    quadStatusNeg: "a < 0: Hyperbola branches lie in Quadrants II and IV (does not pass through O(0, 0)).",
    tableColX: "x",
    tableColProd: "Product x · y",
    labSvgAria: "Interactive Cartesian plane showing the hyperbola y = a/x",
    problemsHeading: "Solved Application Problems",
    prob1Badge: "PROBLEM 1 • INVERSE PROPORTIONALITY AND TIME",
    prob1SvgAria: "Speed-time hyperbola y = 120/x",
    prob1Step1: "1. Constant product",
    prob1Step1Val: "x · y ＝ 120 (total distance 120 km)",
    prob1Step2: "2. Table values",
    prob1Step2Val: "x＝20 → y＝6 h, x＝30 → y＝4 h, x＝40 → y＝3 h, x＝60 → y＝2 h",
    prob1Step3: "3. Passing through O(0, 0)",
    prob1Step3Val: "x ＝ 0 is undefined (division by zero), so it never passes through O(0, 0)",
    prob1Final: "Final Answer: The times are 6, 4, 3, 2 hours and the hyperbola does not pass through O(0, 0) since x ≠ 0.",
    prob2Badge: "PROBLEM 2 • FINDING CONSTANT a OF A HYPERBOLA",
    prob2SvgAria: "Hyperbola y = -12/x passing through A(3, -4) and B(-6, 2)",
    prob2Step1: "1. Constant a from A(3, -4)",
    prob2Step1Val: "a ＝ x · y ＝ 3 · (-4) ＝ -12",
    prob2Step2: "2. Hyperbola formula",
    prob2Step3: "3. Value for x ＝ -6",
    colStep: "Step",
    colAnalysis: "Analysis / Calculation",
    err1Bold: "Thinking the hyperbola passes through O(0, 0):",
    err1Text: "x cannot be 0, and y cannot be 0 for finite x (a ≠ 0). The hyperbola does not pass through O(0, 0).",
    err2Bold: "Confusing inverse with direct proportionality:",
    err3Bold: "Wrong quadrant signs:",
    err3Text: "When a < 0, the hyperbola lies in Quadrants II and IV (not I and III).",
    bottomDesc:
      "Try 12 dynamic exercises on inversely proportional quantities, tables of values, and hyperbolas.",
    bottomBtn: "START EXERCISES",
    schemaName: "The Function y = a/x, Inverse Proportionality and Hyperbola",
  },
};

export default function YaDiaXTheoryPage() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const [constA, setConstA] = useState(6);
  const [rawX, setRawX] = useState(2);

  const safeA = constA === 0 ? 6 : constA;
  const xVal = rawX === 0 ? 1 : rawX;
  const yVal = Number((safeA / xVal).toFixed(4));

  // Καρτεσιανό πλέγμα [-12..12] για το Εργαστήριο
  const scaleBound = 12;
  const originX = 230;
  const originY = 180;
  const halfSpanPx = 150;
  const toSvgX = (x) => originX + (x / scaleBound) * halfSpanPx;
  const toSvgY = (y) => originY - (y / scaleBound) * halfSpanPx;

  const gridRange = [-12, -10, -8, -6, -4, -2, 2, 4, 6, 8, 10, 12];
  const axisLabels = [-12, -6, 6, 12];

  const baseSamples = [-6, -2, 2, 6];
  const sampleXs = baseSamples.includes(xVal)
    ? baseSamples
    : [...baseSamples, xVal].sort((a, b) => a - b);

  const demoTable = [2, 3, 4, 6].map((sx) => ({
    x: sx,
    y: 12 / sx,
  }));

  const posBranchPath = buildHyperbolaBranchPath(safeA, 1, scaleBound, toSvgX, toSvgY);
  const negBranchPath = buildHyperbolaBranchPath(safeA, -1, scaleBound, toSvgX, toSvgY);

  // Ακριβείς συντεταγμένες SVG για το Πρόβλημα 2: y = -12 / x σε πλέγμα [-8..8]
  const p2Scale = 8;
  const p2Ox = 160;
  const p2Oy = 100;
  const p2Span = 82;
  const p2X = (x) => p2Ox + (x / p2Scale) * p2Span;
  const p2Y = (y) => p2Oy - (y / p2Scale) * p2Span;
  const p2BranchQ2 = buildHyperbolaBranchPath(-12, -1, p2Scale, p2X, p2Y);
  const p2BranchQ4 = buildHyperbolaBranchPath(-12, 1, p2Scale, p2X, p2Y);

  // Ακριβείς συντεταγμένες SVG για το Πρόβλημα 1: y = 120 / x σε πλέγμα [0..80] × [0..8]
  const p1X = (x) => 56 + (x / 75) * 210;
  const p1Y = (y) => 168 - (y / 7) * 136;
  const p1Pts = [];
  for (let i = 0; i <= 80; i++) {
    const sx = 16 + (i / 80) * 56;
    const sy = 120 / sx;
    if (sy <= 7.2) {
      p1Pts.push(`${p1Pts.length === 0 ? 'M' : 'L'} ${p1X(sx).toFixed(1)} ${p1Y(sy).toFixed(1)}`);
    }
  }
  const p1BranchPath = p1Pts.join(' ');

  const pointInBounds = Math.abs(xVal) <= scaleBound && Math.abs(yVal) <= scaleBound;

  const baseUrl = locale === 'en' ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: extractPlainText(t.schemaName),
    description: extractPlainText(t.metaDesc),
    inLanguage: locale,
    educationalLevel: "Β' ΓΥΜΝΑΣΙΟΥ",
    typicalAgeRange: '13-14',
    isAccessibleForFree: true,
    url: `${baseUrl}/b-gymnasiou/18-ya-dia-x`,
    provider: {
      '@id': 'https://learnmaths.gr/#organization',
    },
  };

  const actionButton = (
    <Link
      href="/b-gymnasiou/18-ya-dia-x-ask"
      locale={locale}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs sm:text-sm shadow-sm transition-colors"
    >
      <span aria-hidden="true">🎯</span>
      <span>{toCleanUppercase(t.exercisesBtn)}</span>
    </Link>
  );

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
        {/* 1. HERO BANNER */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-800 to-blue-900 text-white p-6 sm:p-8 lg:p-10 2xl:p-12 shadow-xl mb-8 min-w-0">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 min-w-0">
            <div className="max-w-3xl min-w-0">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-indigo-100 text-xs sm:text-sm font-extrabold tracking-wider mb-4">
                <span>{toCleanUppercase(t.chapterBadge)}</span>
              </div>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-3 break-words [overflow-wrap:anywhere]">
                {isEn ? (
                  <span className="inline-flex flex-wrap items-center gap-x-2">
                    <span>The Function y ＝</span>
                    <Frac num="a" den="x" />
                    <span>Inverse Proportionality, Hyperbola & Table of Values</span>
                  </span>
                ) : (
                  <span className="inline-flex flex-wrap items-center gap-x-2">
                    <span>Η Συνάρτηση y ＝</span>
                    <Frac num="α" den="x" />
                    <span>Αντιστρόφως Ανάλογα Ποσά, Υπερβολή και Πίνακας Τιμών</span>
                  </span>
                )}
              </h1>
              <p className="text-indigo-100 text-sm sm:text-base lg:text-lg leading-relaxed break-words [overflow-wrap:anywhere]">
                {isEn ? (
                  <span className="inline-flex flex-wrap items-center gap-x-1.5">
                    <span>Study the inverse proportionality function y ＝</span>
                    <Frac num="a" den="x" small />
                    <span>
                      (a ≠ 0) in detail, see why its graph is a hyperbola that never passes through origin O(0, 0), and fill tables of values using constant product x · y ＝ a.
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex flex-wrap items-center gap-x-1.5">
                    <span>Μελέτησε αναλυτικά τη συνάρτηση αντίστροφης αναλογίας y ＝</span>
                    <Frac num="α" den="x" small />
                    <span>
                      (με α ≠ 0), δες γιατί η γραφική της παράσταση είναι υπερβολή που δεν διέρχεται από την αρχή των αξόνων Ο(0, 0) και πώς συμπληρώνεται ο πίνακας τιμών με σταθερό γινόμενο x · y ＝ α.
                    </span>
                  </span>
                )}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              <Link
                href="/b-gymnasiou/18-ya-dia-x-ask"
                locale={locale}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm sm:text-base shadow-lg transition-all"
              >
                <span>{toCleanUppercase(t.solve12Btn)}</span>
                <span aria-hidden="true">→</span>
              </Link>
              <a
                href="#interactive-lab"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm sm:text-base border border-white/20 transition-all"
              >
                <span>{toCleanUppercase(t.labBtn)}</span>
              </a>
            </div>
          </div>
        </section>

        {/* 2. 4 MODULAR CARDS ΘΕΩΡΙΑΣ */}
        <section className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8 mb-10 min-w-0">
          {/* ΚΑΡΤΑ 1 */}
          <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-7 flex flex-col justify-between min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white font-black flex items-center justify-center text-base shrink-0">
                  1
                </span>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
                  {t.card1Title}
                </h2>
              </div>

              <p className="text-slate-700 text-sm sm:text-base leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                {isEn ? (
                  <span className="inline-flex flex-wrap items-center gap-x-1">
                    <span>
                      Two varying quantities x and y are inversely proportional when their product is constant and equal to a non-zero number a. They satisfy y ＝
                    </span>
                    <Frac num="a" den="x" small />
                    <span>(for x ≠ 0).</span>
                  </span>
                ) : (
                  <span className="inline-flex flex-wrap items-center gap-x-1">
                    <span>
                      Δύο μεταβλητά ποσά x και y λέγονται αντιστρόφως ανάλογα όταν το γινόμενό τους παραμένει σταθερό και ίσο με έναν μη μηδενικό αριθμό α. Τότε συνδέονται με τον τύπο y ＝
                    </span>
                    <Frac num="α" den="x" small />
                    <span>(για x ≠ 0).</span>
                  </span>
                )}
              </p>

              <div className="space-y-2 text-xs sm:text-sm">
                <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-200 font-mono font-black text-indigo-950 flex flex-wrap items-center gap-1.5">
                  <span>{t.card1Rule1}</span>
                  <Frac num={isEn ? 'a' : 'α'} den="x" small />
                  <span>(x ≠ 0)</span>
                </div>
                <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 font-semibold text-sky-950 break-words [overflow-wrap:anywhere]">
                  {t.card1Rule2}
                </div>
              </div>
            </div>
          </article>

          {/* ΚΑΡΤΑ 2 */}
          <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-7 flex flex-col justify-between min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-9 h-9 rounded-xl bg-emerald-600 text-white font-black flex items-center justify-center text-base shrink-0">
                  2
                </span>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
                  {t.card2Title}
                </h2>
              </div>

              <p className="text-slate-700 text-sm sm:text-base leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                {isEn ? (
                  <span className="inline-flex flex-wrap items-center gap-x-1">
                    <span>The graph of y ＝</span>
                    <Frac num="a" den="x" small />
                    <span>
                      is called a hyperbola and consists of two branches. Because x cannot be 0 (division by zero), the hyperbola never passes through the origin O(0, 0) or crosses either axis.
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex flex-wrap items-center gap-x-1">
                    <span>Η γραφική παράσταση της y ＝</span>
                    <Frac num="α" den="x" small />
                    <span>
                      ονομάζεται υπερβολή και αποτελείται από δύο κλάδους. Το x δεν μπορεί να πάρει την τιμή 0 (διαίρεση με το μηδέν), γι' αυτό η υπερβολή δεν διέρχεται ποτέ από την αρχή των αξόνων Ο(0, 0) ούτε τέμνει τους άξονες.
                    </span>
                  </span>
                )}
              </p>

              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-bold text-emerald-950 break-words [overflow-wrap:anywhere]">
                {t.card2Tip}
              </div>
            </div>
          </article>

          {/* ΚΑΡΤΑ 3: Πίνακας Τιμών */}
          <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-7 flex flex-col justify-between min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-9 h-9 rounded-xl bg-amber-600 text-white font-black flex items-center justify-center text-base shrink-0">
                  3
                </span>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 break-words [overflow-wrap:anywhere] inline-flex flex-wrap items-center gap-1">
                  <span>{t.card3Title}</span>
                  <span>y ＝</span>
                  <Frac num={isEn ? 'a' : 'α'} den="x" small />
                </h2>
              </div>

              <p className="text-slate-700 text-sm sm:text-base leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                {isEn ? (
                  <span className="inline-flex flex-wrap items-center gap-x-1">
                    <span>In a table of values for y ＝</span>
                    <Frac num="a" den="x" small />
                    <span>
                      , choose values of x (excluding 0) and find y by dividing a by x so that every pair (x, y) satisfies x · y ＝ a.
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex flex-wrap items-center gap-x-1">
                    <span>Στον πίνακα τιμών της y ＝</span>
                    <Frac num="α" den="x" small />
                    <span>
                      επιλέγουμε τιμές για το x (εκτός του 0) και βρίσκουμε το y διαιρώντας το α με το x, έτσι ώστε σε κάθε ζεύγος (x, y) να ισχύει x · y ＝ α.
                    </span>
                  </span>
                )}
              </p>

              <div className="text-xs sm:text-sm font-mono font-extrabold text-indigo-900 mb-2 inline-flex items-center gap-1">
                <span>{isEn ? 'Table of values for y ＝' : 'Πίνακας τιμών για y ＝'}</span>
                <Frac num="12" den="x" small />
                <span>:</span>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200">
                <table className="w-full table-fixed text-xs sm:text-sm text-center font-mono">
                  <tbody className="divide-y divide-slate-200">
                    <tr className="bg-indigo-50/70 font-extrabold text-indigo-950">
                      <td className="w-20 px-2 py-2.5 border-r border-slate-200">x</td>
                      {demoTable.map((r) => (
                        <td key={r.x} className="px-2 py-2.5 border-r last:border-r-0 border-slate-200">
                          {r.x}
                        </td>
                      ))}
                    </tr>
                    <tr className="bg-white font-bold text-slate-900">
                      <td className="w-20 px-2 py-2.5 border-r border-slate-200 bg-emerald-50/70 text-emerald-900 font-extrabold">
                        y
                      </td>
                      {demoTable.map((r) => (
                        <td key={r.x} className="px-2 py-2.5 border-r last:border-r-0 border-slate-200">
                          {r.y}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </article>

          {/* ΚΑΡΤΑ 4 */}
          <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-7 flex flex-col justify-between min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-9 h-9 rounded-xl bg-purple-600 text-white font-black flex items-center justify-center text-base shrink-0">
                  4
                </span>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
                  {t.card4Title}
                </h2>
              </div>

              <p className="text-slate-700 text-sm sm:text-base leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                {t.card4Body}
              </p>

              <div className="w-full overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 p-2.5">
                <svg
                  viewBox="0 0 320 200"
                  className="w-full max-w-[320px] h-auto mx-auto block select-none"
                  role="img"
                  aria-label={t.card4SvgAria}
                >
                  <line x1="40" y1="100" x2="280" y2="100" stroke="#1e293b" strokeWidth="2" />
                  <line x1="160" y1="14" x2="160" y2="186" stroke="#1e293b" strokeWidth="2" />
                  {/* Κλάδος 1ου τεταρτημορίου */}
                  <path
                    d="M 176 22 Q 186 78 268 88"
                    fill="none"
                    stroke="#4f46e5"
                    strokeWidth="2.5"
                  />
                  {/* Κλάδος 3ου τεταρτημορίου */}
                  <path
                    d="M 52 112 Q 134 122 144 178"
                    fill="none"
                    stroke="#4f46e5"
                    strokeWidth="2.5"
                  />
                  <circle cx="160" cy="100" r="4" fill="#0f172a" />
                  <text x="167" y="114" fontSize="10" fontWeight="900" fill="#0f172a" fontFamily="monospace">
                    Ο(0,0)
                  </text>
                </svg>
              </div>
            </div>
          </article>
        </section>

        {/* 3. ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ ΥΠΕΡΒΟΛΗΣ y = α/x */}
        <section
          id="interactive-lab"
          className="bg-white rounded-3xl border-2 border-indigo-200 shadow-lg p-5 sm:p-8 mb-10 min-w-0"
        >
          <div className="pb-5 border-b border-slate-200 mb-6 min-w-0">
            <span className="inline-block px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-extrabold tracking-wide mb-2">
              {toCleanUppercase(t.labBadge)}
            </span>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 break-words [overflow-wrap:anywhere] inline-flex flex-wrap items-center gap-x-2">
              <span>{isEn ? 'Hyperbola y ＝' : 'Εργαστήριο Υπερβολής y ＝'}</span>
              <Frac num={isEn ? 'a' : 'α'} den="x" />
              <span>{isEn ? 'and Table of Values Lab' : 'και Πίνακα Τιμών'}</span>
            </h2>
            <p className="text-sm text-slate-600 mt-1 break-words [overflow-wrap:anywhere]">
              {isEn
                ? 'Adjust proportionality constant a (positive or negative) and variable x (x ≠ 0) to observe the hyperbola, point (x, y), and constant product x · y ＝ a.'
                : 'Ρύθμισε τη σταθερά αναλογίας α (θετική ή αρνητική) και την τιμή x (x ≠ 0) για να παρατηρήσεις την υπερβολή, το σημείο (x, y) και τη σταθερότητα του γινομένου x · y ＝ α.'}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center min-w-0">
            {/* Αριστερή στήλη: Sliders & Πίνακας Τιμών */}
            <div className="lg:col-span-5 space-y-4 min-w-0">
              <div>
                <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                  <span>{t.sliderALabel}</span>
                  <span className="text-indigo-700 font-black font-mono text-base">
                    α ＝ {safeA}
                  </span>
                </div>
                <CustomSlider
                  min={-12}
                  max={12}
                  step={1}
                  value={safeA}
                  onChange={(v) => setConstA(v === 0 ? 1 : v)}
                  accentColor="indigo"
                  ariaLabel={t.sliderALabel}
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                  <span>{t.sliderXLabel}</span>
                  <span className="text-emerald-700 font-black font-mono text-base">
                    x ＝ {xVal}
                  </span>
                </div>
                <CustomSlider
                  min={-10}
                  max={10}
                  step={1}
                  value={xVal}
                  onChange={(v) => setRawX(v === 0 ? 1 : v)}
                  accentColor="emerald"
                  ariaLabel={t.sliderXLabel}
                />
              </div>

              <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-4 space-y-1.5 text-xs sm:text-sm font-bold text-indigo-950">
                <div className="font-mono text-base sm:text-lg font-black text-slate-900 flex flex-wrap items-center gap-1.5">
                  <span>y ＝</span>
                  <Frac num={safeA} den="x" small />
                  <span>&nbsp;|&nbsp; ({xVal}, {renderFracNode(safeA, xVal, true)})</span>
                </div>
                <div className="break-words [overflow-wrap:anywhere]">
                  {safeA > 0 ? t.quadStatusPos : t.quadStatusNeg}
                </div>
              </div>

              {/* Πίνακας τιμών & σταθερού γινομένου x · y */}
              <div className="overflow-hidden rounded-2xl border border-slate-200">
                <table className="w-full table-fixed text-xs text-center font-mono">
                  <thead className="bg-slate-100 text-slate-800 font-extrabold">
                    <tr>
                      <th className="px-2 py-2">{t.tableColX}</th>
                      <th className="px-2 py-2">
                        <span className="inline-flex items-center gap-1">
                          <span>y ＝</span>
                          <Frac num={isEn ? 'a' : 'α'} den="x" small />
                        </span>
                      </th>
                      <th className="px-2 py-2">{t.tableColProd}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {sampleXs.map((sx) => {
                      const active = sx === xVal;
                      return (
                        <tr key={sx} className={active ? 'bg-emerald-50 font-black text-emerald-950' : 'bg-white'}>
                          <td className="px-2 py-1.5">{sx}</td>
                          <td className="px-2 py-1.5 text-indigo-900 font-bold">
                            {renderFracNode(safeA, sx, true)}
                          </td>
                          <td className="px-2 py-1.5 text-emerald-700">{safeA}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Δεξιά στήλη: Διαδραστικό Καρτεσιανό Επίπεδο Υπερβολής */}
            <div className="lg:col-span-7 min-w-0">
              <div className="w-full overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 p-3 sm:p-5">
                <svg
                  viewBox="0 0 460 360"
                  className="w-full max-w-[540px] h-auto mx-auto block select-none"
                  role="img"
                  aria-label={t.labSvgAria}
                >
                  <defs>
                    <clipPath id="hyperbola-clip">
                      <rect x="80" y="30" width="300" height="300" />
                    </clipPath>
                  </defs>

                  {gridRange.map((k) => {
                    const major = k % 6 === 0;
                    return (
                      <React.Fragment key={k}>
                        <line
                          x1={toSvgX(k)}
                          y1={30}
                          x2={toSvgX(k)}
                          y2={330}
                          stroke={major ? '#cbd5e1' : '#e2e8f0'}
                          strokeWidth={major ? '1.3' : '0.9'}
                        />
                        <line
                          x1={80}
                          y1={toSvgY(k)}
                          x2={380}
                          y2={toSvgY(k)}
                          stroke={major ? '#cbd5e1' : '#e2e8f0'}
                          strokeWidth={major ? '1.3' : '0.9'}
                        />
                      </React.Fragment>
                    );
                  })}

                  {/* Άξονες x και y */}
                  <line x1={74} y1={originY} x2={388} y2={originY} stroke="#1e293b" strokeWidth="2.2" />
                  <line x1={originX} y1={24} x2={originX} y2={336} stroke="#1e293b" strokeWidth="2.2" />
                  <text x={394} y={originY + 4} fontSize="13" fontWeight="900" fill="#1e293b" fontFamily="monospace">
                    x
                  </text>
                  <text x={originX + 7} y={22} fontSize="13" fontWeight="900" fill="#1e293b" fontFamily="monospace">
                    y
                  </text>

                  {axisLabels.map((lbl) => (
                    <React.Fragment key={lbl}>
                      <text
                        x={toSvgX(lbl)}
                        y={originY + 14}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="800"
                        fill="#475569"
                        fontFamily="monospace"
                      >
                        {lbl}
                      </text>
                      <text
                        x={originX - 8}
                        y={toSvgY(lbl) + 3.5}
                        textAnchor="end"
                        fontSize="10"
                        fontWeight="800"
                        fill="#475569"
                        fontFamily="monospace"
                      >
                        {lbl}
                      </text>
                    </React.Fragment>
                  ))}

                  {/* Κλάδοι υπερβολής κομμένοι στο πλέγμα */}
                  <g clipPath="url(#hyperbola-clip)">
                    <path
                      d={posBranchPath}
                      fill="none"
                      stroke={safeA > 0 ? '#4f46e5' : '#e11d48'}
                      strokeWidth="3"
                    />
                    <path
                      d={negBranchPath}
                      fill="none"
                      stroke={safeA > 0 ? '#4f46e5' : '#e11d48'}
                      strokeWidth="3"
                    />
                  </g>

                  {/* Αρχή αξόνων Ο(0, 0) */}
                  <circle cx={originX} cy={originY} r="4.5" fill="#0f172a" />

                  {/* Ενεργό σημείο (x, y) */}
                  {pointInBounds && (
                    <>
                      <circle
                        cx={toSvgX(xVal)}
                        cy={toSvgY(yVal)}
                        r="6"
                        fill="#059669"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                      <text
                        x={toSvgX(xVal) > 280 ? toSvgX(xVal) - 8 : toSvgX(xVal) + 8}
                        y={toSvgY(yVal) < 55 ? toSvgY(yVal) + 16 : toSvgY(yVal) - 8}
                        textAnchor={toSvgX(xVal) > 280 ? 'end' : 'start'}
                        fontSize="12"
                        fontWeight="900"
                        fill="#064e3b"
                        fontFamily="monospace"
                      >
                        ({xVal}, {yVal})
                      </text>
                    </>
                  )}
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* 4. 2 ΛΥΜΕΝΑ ΠΡΟΒΛΗΜΑΤΑ ΕΦΑΡΜΟΓΗΣ */}
        <section className="space-y-8 mb-10 min-w-0">
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
            {t.problemsHeading}
          </h2>

          {/* ΠΡΟΒΛΗΜΑ 1 */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8 min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-extrabold mb-3">
              <span>{toCleanUppercase(t.prob1Badge)}</span>
            </div>
            <h3 className="text-base sm:text-lg lg:text-xl font-bold text-slate-900 mb-5 leading-relaxed break-words [overflow-wrap:anywhere]">
              {isEn ? (
                <span className="inline-flex flex-wrap items-center gap-x-1">
                  <span>
                    To travel 120 km at constant speed x (in km/h), time y (in hours) is given by y ＝
                  </span>
                  <Frac num="120" den="x" small />
                  <span>
                    . (a) Complete a table of values for x ＝ 20, 30, 40, 60 km/h. (b) Explain why the graph does not pass through O(0, 0).
                  </span>
                </span>
              ) : (
                <span className="inline-flex flex-wrap items-center gap-x-1">
                  <span>
                    Για να διανύσουμε μια διαδρομή 120 km με σταθερή ταχύτητα x (σε km/h), ο χρόνος y (σε ώρες) δίνεται από τον τύπο y ＝
                  </span>
                  <Frac num="120" den="x" small />
                  <span>
                    . (α) Συμπληρώστε πίνακα τιμών για x ＝ 20, 30, 40, 60 km/h. (β) Εξηγήστε γιατί η γραφική παράσταση δεν περνά από το Ο(0, 0).
                  </span>
                </span>
              )}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start min-w-0">
              <div className="md:col-span-5 min-w-0">
                <div className="w-full overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 p-3">
                  <svg
                    viewBox="0 0 320 200"
                    className="w-full max-w-[320px] h-auto mx-auto block select-none"
                    role="img"
                    aria-label={t.prob1SvgAria}
                  >
                    <line x1="40" y1="168" x2="290" y2="168" stroke="#1e293b" strokeWidth="2" />
                    <line x1="56" y1="20" x2="56" y2="184" stroke="#1e293b" strokeWidth="2" />
                    <path
                      d={p1BranchPath}
                      fill="none"
                      stroke="#4f46e5"
                      strokeWidth="2.6"
                    />
                    <circle cx="56" cy="168" r="4" fill="#0f172a" />
                    <text x="64" y="182" fontSize="10" fontWeight="800" fill="#1e293b" fontFamily="monospace">
                      Ο(0,0)
                    </text>
                    <circle cx={p1X(20)} cy={p1Y(6)} r="4" fill="#059669" />
                    <text x={p1X(20) + 6} y={p1Y(6) + 3} fontSize="9.5" fontWeight="800" fill="#064e3b" fontFamily="monospace">
                      (20, 6)
                    </text>
                    <circle cx={p1X(60)} cy={p1Y(2)} r="4" fill="#059669" />
                    <text x={p1X(60) - 18} y={p1Y(2) - 8} fontSize="9.5" fontWeight="800" fill="#064e3b" fontFamily="monospace">
                      (60, 2)
                    </text>
                  </svg>
                </div>
              </div>

              <div className="md:col-span-7 min-w-0 space-y-4">
                <div className="hidden sm:block overflow-hidden rounded-2xl border border-slate-200">
                  <table className="w-full table-fixed text-sm text-left">
                    <thead className="bg-slate-100 text-slate-800 font-extrabold">
                      <tr>
                        <th className="w-2/5 px-4 py-3 break-words [overflow-wrap:anywhere]">{t.colStep}</th>
                        <th className="w-3/5 px-4 py-3 break-words [overflow-wrap:anywhere]">{t.colAnalysis}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-mono">
                      <tr>
                        <td className="px-4 py-3 font-sans font-bold text-slate-800 break-words [overflow-wrap:anywhere]">
                          {t.prob1Step1}
                        </td>
                        <td className="px-4 py-3 break-words [overflow-wrap:anywhere]">{t.prob1Step1Val}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-sans font-bold text-slate-800 break-words [overflow-wrap:anywhere]">
                          {t.prob1Step2}
                        </td>
                        <td className="px-4 py-3 break-words [overflow-wrap:anywhere]">{t.prob1Step2Val}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-sans font-bold text-slate-800 break-words [overflow-wrap:anywhere]">
                          {t.prob1Step3}
                        </td>
                        <td className="px-4 py-3 break-words [overflow-wrap:anywhere]">{t.prob1Step3Val}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="sm:hidden space-y-2.5 text-sm">
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="font-extrabold text-indigo-800 mb-1">{t.prob1Step1}</div>
                    <div className="font-mono">{t.prob1Step1Val}</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="font-extrabold text-indigo-800 mb-1">{t.prob1Step2}</div>
                    <div className="font-mono">{t.prob1Step2Val}</div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 font-bold text-sm sm:text-base break-words [overflow-wrap:anywhere]">
                  {t.prob1Final}
                </div>
              </div>
            </div>
          </div>

          {/* ΠΡΟΒΛΗΜΑ 2 — Διορθωμένη υπερβολή y = -12 / x (2ο & 4ο τεταρτημόριο) και κανονικά κλάσματα */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8 min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold mb-3">
              <span>{toCleanUppercase(t.prob2Badge)}</span>
            </div>
            <h3 className="text-base sm:text-lg lg:text-xl font-bold text-slate-900 mb-5 leading-relaxed break-words [overflow-wrap:anywhere]">
              {isEn ? (
                <span className="inline-flex flex-wrap items-center gap-x-1">
                  <span>The hyperbola y ＝</span>
                  <Frac num="a" den="x" small />
                  <span>
                    passes through point A(3, -4). (a) Find constant a and the function formula. (b) Find y when x ＝ -6.
                  </span>
                </span>
              ) : (
                <span className="inline-flex flex-wrap items-center gap-x-1">
                  <span>Η υπερβολή της συνάρτησης y ＝</span>
                  <Frac num="α" den="x" small />
                  <span>
                    διέρχεται από το σημείο Α(3, -4). (α) Να βρείτε τη σταθερά α και τον τύπο της συνάρτησης. (β) Να βρείτε το y όταν x ＝ -6.
                  </span>
                </span>
              )}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start min-w-0">
              <div className="md:col-span-5 min-w-0">
                <div className="w-full overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 p-3">
                  <svg
                    viewBox="0 0 320 200"
                    className="w-full max-w-[320px] h-auto mx-auto block select-none"
                    role="img"
                    aria-label={t.prob2SvgAria}
                  >
                    <defs>
                      <clipPath id="prob2-hyperbola-clip">
                        <rect x="74" y="14" width="172" height="172" />
                      </clipPath>
                    </defs>

                    {/* Πλέγμα [-8..8] */}
                    {[-8, -6, -4, -2, 2, 4, 6, 8].map((k) => (
                      <React.Fragment key={k}>
                        <line x1={p2X(k)} y1={14} x2={p2X(k)} y2={186} stroke="#e2e8f0" strokeWidth="1" />
                        <line x1={74} y1={p2Y(k)} x2={246} y2={p2Y(k)} stroke="#e2e8f0" strokeWidth="1" />
                      </React.Fragment>
                    ))}

                    {/* Άξονες x και y */}
                    <line x1="70" y1={p2Oy} x2="252" y2={p2Oy} stroke="#1e293b" strokeWidth="2" />
                    <line x1={p2Ox} y1="12" x2={p2Ox} y2="188" stroke="#1e293b" strokeWidth="2" />
                    <text x="256" y={p2Oy + 3} fontSize="10" fontWeight="900" fill="#1e293b" fontFamily="monospace">
                      x
                    </text>
                    <text x={p2Ox + 6} y="20" fontSize="10" fontWeight="900" fill="#1e293b" fontFamily="monospace">
                      y
                    </text>

                    {/* Σωστοί κλάδοι υπερβολής y = -12/x στο 2ο και 4ο τεταρτημόριο */}
                    <g clipPath="url(#prob2-hyperbola-clip)">
                      <path d={p2BranchQ2} fill="none" stroke="#e11d48" strokeWidth="2.6" />
                      <path d={p2BranchQ4} fill="none" stroke="#e11d48" strokeWidth="2.6" />
                    </g>

                    {/* Αρχή αξόνων Ο(0, 0) */}
                    <circle cx={p2Ox} cy={p2Oy} r="3.5" fill="#0f172a" />

                    {/* Σημείο Β(-6, 2) πάνω στον κλάδο του 2ου τεταρτημορίου */}
                    <circle cx={p2X(-6)} cy={p2Y(2)} r="4.5" fill="#4f46e5" />
                    <text x={p2X(-6) + 6} y={p2Y(2) - 5} fontSize="9.5" fontWeight="900" fill="#1e1b4b" fontFamily="monospace">
                      Β(-6, 2)
                    </text>

                    {/* Σημείο Α(3, -4) ακριβώς πάνω στον κλάδο του 4ου τεταρτημορίου */}
                    <circle cx={p2X(3)} cy={p2Y(-4)} r="4.5" fill="#059669" />
                    <text x={p2X(3) + 6} y={p2Y(-4) + 3} fontSize="9.5" fontWeight="900" fill="#064e3b" fontFamily="monospace">
                      Α(3, -4)
                    </text>
                  </svg>
                </div>
              </div>

              <div className="md:col-span-7 min-w-0 space-y-4">
                <div className="hidden sm:block overflow-hidden rounded-2xl border border-slate-200">
                  <table className="w-full table-fixed text-sm text-left">
                    <thead className="bg-slate-100 text-slate-800 font-extrabold">
                      <tr>
                        <th className="w-2/5 px-4 py-3 break-words [overflow-wrap:anywhere]">{t.colStep}</th>
                        <th className="w-3/5 px-4 py-3 break-words [overflow-wrap:anywhere]">{t.colAnalysis}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-mono">
                      <tr>
                        <td className="px-4 py-3 font-sans font-bold text-slate-800 break-words [overflow-wrap:anywhere]">
                          {t.prob2Step1}
                        </td>
                        <td className="px-4 py-3 break-words [overflow-wrap:anywhere]">{t.prob2Step1Val}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-sans font-bold text-slate-800 break-words [overflow-wrap:anywhere]">
                          {t.prob2Step2}
                        </td>
                        <td className="px-4 py-3 break-words [overflow-wrap:anywhere]">
                          <span className="inline-flex flex-wrap items-center gap-1">
                            <span>y ＝</span>
                            <Frac num="-12" den="x" small />
                            <span>{isEn ? '(Quadrants II & IV)' : '(2ο & 4ο τεταρτημόριο)'}</span>
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-sans font-bold text-slate-800 break-words [overflow-wrap:anywhere]">
                          {t.prob2Step3}
                        </td>
                        <td className="px-4 py-3 break-words [overflow-wrap:anywhere]">
                          <span className="inline-flex flex-wrap items-center gap-1">
                            <span>y ＝</span>
                            <Frac num="-12" den="-6" small />
                            <span>＝ 2</span>
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="sm:hidden space-y-2.5 text-sm">
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="font-extrabold text-amber-800 mb-1">{t.prob2Step1}</div>
                    <div className="font-mono">{t.prob2Step1Val}</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="font-extrabold text-amber-800 mb-1">{t.prob2Step3}</div>
                    <div className="font-mono inline-flex items-center gap-1">
                      <span>y ＝</span>
                      <Frac num="-12" den="-6" small />
                      <span>＝ 2</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 font-bold text-sm sm:text-base break-words [overflow-wrap:anywhere]">
                  {isEn ? (
                    <span className="inline-flex flex-wrap items-center gap-x-1">
                      <span>Final Answer: Constant a ＝ -12, formula is y ＝</span>
                      <Frac num="-12" den="x" small />
                      <span>, and for x ＝ -6 we get y ＝ 2.</span>
                    </span>
                  ) : (
                    <span className="inline-flex flex-wrap items-center gap-x-1">
                      <span>Τελική Απάντηση: Η σταθερά είναι α ＝ -12, ο τύπος είναι y ＝</span>
                      <Frac num="-12" den="x" small />
                      <span>και για x ＝ -6 βρίσκουμε y ＝ 2.</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. YELLOW ALERT BOX */}
        <section className="rounded-3xl bg-amber-50 border-2 border-amber-300 p-5 sm:p-8 mb-10 shadow-sm min-w-0">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-10 h-10 rounded-2xl bg-amber-500 text-white font-black flex items-center justify-center text-xl shrink-0">
              !
            </span>
            <h2 className="text-lg sm:text-xl lg:text-2xl font-black text-amber-950 break-words [overflow-wrap:anywhere] inline-flex flex-wrap items-center gap-x-1.5">
              <span>{isEn ? 'Watch Out! Top 3 Classic Mistakes with y ＝' : 'Προσοχή! Τα 3 πιο Κλασικά Λάθη στη Συνάρτηση y ＝'}</span>
              <Frac num={isEn ? 'a' : 'α'} den="x" small />
            </h2>
          </div>

          <ul className="space-y-3 text-sm sm:text-base text-amber-950">
            <li className="flex items-start gap-2.5">
              <span className="font-black text-amber-600 mt-0.5">✕</span>
              <div className="break-words [overflow-wrap:anywhere]">
                <strong>{t.err1Bold}</strong> {t.err1Text}
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-black text-amber-600 mt-0.5">✕</span>
              <div className="break-words [overflow-wrap:anywhere] inline-flex flex-wrap items-center gap-x-1">
                <strong>{t.err2Bold}</strong>
                <span>
                  {isEn
                    ? 'In inverse proportionality, product x · y ＝ a is constant, not ratio'
                    : 'Στην αντιστρόφως ανάλογη σχέση σταθερό είναι το γινόμενο x · y ＝ α, όχι ο λόγος'}
                </span>
                <Frac num="y" den="x" small />
                <span>.</span>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-black text-amber-600 mt-0.5">✕</span>
              <div className="break-words [overflow-wrap:anywhere]">
                <strong>{t.err3Bold}</strong> {t.err3Text}
              </div>
            </li>
          </ul>
        </section>

        {/* 6. BOTTOM CALLOUT BANNER */}
        <section className="rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-6 sm:p-8 lg:p-10 shadow-lg flex flex-col md:flex-row items-center justify-between gap-6 min-w-0">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-black mb-2 break-words [overflow-wrap:anywhere] inline-flex flex-wrap items-center gap-x-2">
              <span>{isEn ? 'Ready to solve exercises on hyperbola y ＝' : 'Έτοιμος να λύσεις ασκήσεις πάνω στην υπερβολή y ＝'}</span>
              <Frac num={isEn ? 'a' : 'α'} den="x" />
              <span>;</span>
            </h2>
            <p className="text-emerald-100 text-sm sm:text-base break-words [overflow-wrap:anywhere]">
              {t.bottomDesc}
            </p>
          </div>

          <Link
            href="/b-gymnasiou/18-ya-dia-x-ask"
            locale={locale}
            className="shrink-0 inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-white text-emerald-900 hover:bg-emerald-50 font-black text-sm sm:text-base shadow-md transition-all"
          >
            <span>{toCleanUppercase(t.bottomBtn)}</span>
            <span aria-hidden="true">→</span>
          </Link>
        </section>
      </div>
    </Layout>
  );
}