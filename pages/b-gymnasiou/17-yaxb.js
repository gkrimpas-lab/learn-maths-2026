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

function fmtSigned(val) {
  return val >= 0 ? `＋ ${val}` : `－ ${Math.abs(val)}`;
}

const I18N = {
  el: {
    pageTitle: "Γραφική Παράσταση y ＝ αx ＋ β, Παραλληλία και Κλίση | Κεφάλαιο 16 | Β' Γυμνασίου",
    metaDesc:
      "Αναλυτική μελέτη της ευθείας y = αx + β στη Β' Γυμνασίου: παραλληλία προς την y = αx, πίνακας τιμών, μη διέλευση από το Ο(0, 0) όταν β ≠ 0 και κλίση ευθείας α.",
    chapterBadge: "ΚΕΦΑΛΑΙΟ 16 • Β' ΓΥΜΝΑΣΙΟΥ",
    backText: "Β' Γυμνασίου",
    exercisesBtn: "ΑΣΚΗΣΕΙΣ",
    solve12Btn: "ΛΥΣΕ 12 ΑΣΚΗΣΕΙΣ",
    labBtn: "ΕΡΓΑΣΤΗΡΙΟ y ＝ αx ＋ β",
    heroTitle: "Γραφική Παράσταση y＝αx ＋ β: Παραλληλία, Πίνακας Τιμών και Κλίση",
    heroDesc:
      "Μελέτησε αναλυτικά τη συνάρτηση y ＝ αx ＋ β (με α ≠ 0), δες γιατί η ευθεία της είναι παράλληλη στην y ＝ αx, γιατί δεν περνά από την αρχή των αξόνων Ο(0, 0) όταν β ≠ 0, και πώς ορίζεται η κλίση α.",
    card1Title: "Παραλληλία προς την y ＝ αx και Μη Διέλευση από το Ο(0, 0)",
    card1Body:
      "Η γραφική παράσταση της y ＝ αx ＋ β είναι ευθεία παράλληλη στην ευθεία y ＝ αx, μετατοπισμένη κατακόρυφα κατά β μονάδες. Όταν β ≠ 0, για x ＝ 0 είναι y ＝ β ≠ 0, άρα η ευθεία δεν διέρχεται από την αρχή των αξόνων Ο(0, 0).",
    card1Rule: "Για x ＝ 0 παίρνουμε το σημείο τομής με τον άξονα y: (0, β).",
    card1SvgAria: "Παράλληλες ευθείες y = 2x + 2 και y = 2x που δεν τέμνονται",
    card2Title: "Πίνακας Τιμών και Κατασκευή της Ευθείας",
    card2Body:
      "Για να σχεδιάσουμε την ευθεία y ＝ αx ＋ β, συμπληρώνουμε πίνακα τιμών με τουλάχιστον 2 (ή 3 για έλεγχο) τιμές της ανεξάρτητης μεταβλητής x και σημειώνουμε τα σημεία (x, y) στο καρτεσιανό επίπεδο.",
    card2SampleLabel: "Πίνακας τιμών για y ＝ 2x ＋ 1:",
    card3Title: "Κλίση της Ευθείας y ＝ αx ＋ β (Συντελεστής α)",
    card3Body:
      "Ο συντελεστής α είναι η κλίση της ευθείας y ＝ αx ＋ β (η ίδια κλίση με την παράλληλη ευθεία y ＝ αx). Εκφράζει τη μεταβολή Δy του y όταν το x αυξάνεται κατά 1 μονάδα:",
    card3Pos: "Αν α > 0: Η ευθεία ανεβαίνει από αριστερά προς τα δεξιά.",
    card3Neg: "Αν α < 0: Η ευθεία κατεβαίνει από αριστερά προς τα δεξιά.",
    card4Title: "Συμμεταβολή Μεγεθών και Σταθερή Μεταβολή Δy",
    card4Body:
      "Στη συνάρτηση y ＝ αx ＋ β, όταν το x αυξάνεται κατά Δx, το y μεταβάλλεται πάντα κατά Δy ＝ α · Δx (ανεξάρτητα από το β). Όμως y / x δεν είναι σταθερό όταν β ≠ 0.",
    card4Tip: "Όταν β ≠ 0, τα ποσά x και y δεν είναι ανάλογα, παρότι η μεταβολή Δy παραμένει ανάλογη της Δx!",
    labBadge: "ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ y ＝ αx ＋ β",
    labTitle: "Εργαστήριο Παραλληλίας, Κλίσης α και Πίνακα Τιμών",
    labDesc:
      "Ρύθμισε την κλίση α, τον όρο β (βλέποντας τη σύγκριση με την παράλληλη ευθεία y ＝ αx) και τη μεταβλητή x (από -10 έως +10).",
    sliderALabel: "Κλίση ευθείας α (α ≠ 0):",
    sliderBLabel: "Σταθερός όρος β (κατακόρυφη μετατόπιση):",
    sliderXLabel: "Τιμή ανεξάρτητης μεταβλητής x:",
    parallelBadge: "Παράλληλη στην y ＝",
    originStatusNotPass: "β ≠ 0 ⇒ Δεν περνά από το Ο(0, 0), τέμνει τον άξονα y στο (0, β).",
    originStatusPass: "β ＝ 0 ⇒ Περνά από την αρχή των αξόνων Ο(0, 0).",
    tableColX: "x",
    tableColYBase: "y₀ ＝ αx",
    tableColYShift: "y ＝ αx ＋ β",
    labSvgAria: "Διαδραστικό καρτεσιανό επίπεδο με τις παράλληλες ευθείες y = αx + β και y = αx",
    problemsHeading: "Λυμένα Προβλήματα Εφαρμογής",
    prob1Badge: "ΠΡΟΒΛΗΜΑ 1 • ΠΑΡΑΛΛΗΛΗ ΕΥΘΕΙΑ ΚΑΙ ΠΙΝΑΚΑΣ ΤΙΜΩΝ",
    prob1Title:
      "Δίνεται η συνάρτηση y ＝ 2x － 3. (α) Να εξηγήσετε γιατί η γραφική της παράσταση είναι παράλληλη στην y ＝ 2x και δεν περνά από το Ο(0, 0). (β) Συμπληρώστε πίνακα τιμών για x ＝ -1, 0, 2.",
    prob1SvgAria: "Ευθεία y = 2x - 3 παράλληλη στην y = 2x",
    prob1Step1: "1. Κλίση & παραλληλία",
    prob1Step1Val: "Κλίση α ＝ 2 ⇒ παράλληλη στην y ＝ 2x",
    prob1Step2: "2. Έλεγχος για το Ο(0, 0)",
    prob1Step2Val: "Για x ＝ 0: y ＝ 2·0 － 3 ＝ -3 ≠ 0 ⇒ δεν περνά από Ο(0, 0)",
    prob1Step3: "3. Τιμές για x ＝ -1, 0, 2",
    prob1Step3Val: "(-1, -5), (0, -3), (2, 1)",
    prob1Final: "Τελική Απάντηση: Η ευθεία y ＝ 2x － 3 είναι παράλληλη στην y ＝ 2x, δεν περνά από το Ο(0, 0) και δίνει τα σημεία (-1, -5), (0, -3), (2, 1).",
    prob2Badge: "ΠΡΟΒΛΗΜΑ 2 • ΠΑΡΑΛΛΗΛΗ ΕΥΘΕΙΑ ΑΠΟ ΣΗΜΕΙΟ",
    prob2Title:
      "Να βρείτε τον τύπο της συνάρτησης y ＝ αx ＋ β της οποίας η γραφική παράσταση είναι παράλληλη στην ευθεία y ＝ -2x και διέρχεται από το σημείο Α(3, 1).",
    prob2SvgAria: "Ευθεία y = -2x + 7 παράλληλη στην y = -2x που περνά από το Α(3, 1)",
    prob2Step1: "1. Εύρεση κλίσης α από παραλληλία",
    prob2Step1Val: "Παράλληλη στην y ＝ -2x ⇒ α ＝ -2",
    prob2Step2: "2. Εύρεση β από το Α(3, 1)",
    prob2Step2Val: "1 ＝ -2·3 ＋ β ⇒ 1 ＝ -6 ＋ β ⇒ β ＝ 7",
    prob2Step3: "3. Τύπος συνάρτησης",
    prob2Step3Val: "y ＝ -2x ＋ 7 (τέμνει τον άξονα y στο (0, 7))",
    prob2Final: "Τελική Απάντηση: Ο τύπος της συνάρτησης είναι y ＝ -2x ＋ 7.",
    colStep: "Βήμα",
    colAnalysis: "Ανάλυση / Υπολογισμός",
    alertTitle: "Προσοχή! Τα 3 πιο Κλασικά Λάθη στη Συνάρτηση y ＝ αx ＋ β",
    err1Bold: "Νομίζουμε ότι περνά από το Ο(0, 0) όταν β ≠ 0:",
    err1Text: "Για x ＝ 0 η συνάρτηση y ＝ αx ＋ β δίνει y ＝ β, όχι 0 (εκτός αν β ＝ 0).",
    err2Bold: "Μπερδεύουμε το β με την κλίση α:",
    err2Text: "Η κλίση της ευθείας είναι το α (συντελεστής του x), ενώ το β καθορίζει την κατακόρυφη μετατόπιση / τομή (0, β).",
    err3Bold: "Θεωρούμε ότι y / x είναι σταθερό όταν β ≠ 0:",
    err3Text: "Όταν β ≠ 0 ο λόγος y / x αλλάζει ανάλογα με το x, ενώ σταθερή παραμένει η μεταβολή Δy / Δx ＝ α.",
    bottomTitle: "Έτοιμος να λύσεις ασκήσεις πάνω στην y ＝ αx ＋ β;",
    bottomDesc:
      "Δοκίμασε 12 δυναμικές ασκήσεις πάνω στην παραλληλία, τον πίνακα τιμών, την κλίση α και τη μετατόπιση β.",
    bottomBtn: "ΞΕΚΙΝΑ ΤΙΣ ΑΣΚΗΣΕΙΣ",
    schemaName: "Η Γραμμική Συνάρτηση y = αx + β, Παραλληλία & Κλίση Ευθείας",
  },
  en: {
    pageTitle: "Graph of y ＝ ax ＋ b, Parallelism and Slope | Chapter 16 | 8th Grade",
    metaDesc:
      "Detailed study of y = ax + b in Grade 8: parallel to y = ax, table of values, not passing through O(0, 0) when b ≠ 0, and slope a.",
    chapterBadge: "CHAPTER 16 • 8TH GRADE",
    backText: "Grade 8",
    exercisesBtn: "EXERCISES",
    solve12Btn: "SOLVE 12 EXERCISES",
    labBtn: "LAB y ＝ ax ＋ b",
    heroTitle: "Graph of y ＝ ax ＋ b: Parallelism, Table of Values and Slope",
    heroDesc:
      "Study the linear function y ＝ ax ＋ b (a ≠ 0) in detail, see why its graph is parallel to y ＝ ax, why it does not pass through origin O(0, 0) when b ≠ 0, and how slope a works.",
    card1Title: "Parallel to y ＝ ax and Not Passing Through O(0, 0)",
    card1Body:
      "The graph of y ＝ ax ＋ b is a line parallel to y ＝ ax, shifted vertically by b units. When b ≠ 0, at x ＝ 0 we get y ＝ b ≠ 0, so the line does not pass through the origin O(0, 0).",
    card1Rule: "At x ＝ 0 we get the y-intercept point: (0, b).",
    card1SvgAria: "Parallel lines y = 2x + 2 and y = 2x",
    card2Title: "Table of Values and Sketching the Line",
    card2Body:
      "To sketch the line y ＝ ax ＋ b, build a table of values with at least 2 (or 3 for verification) values of independent variable x and plot the pairs (x, y) on the Cartesian plane.",
    card2SampleLabel: "Table of values for y ＝ 2x ＋ 1:",
    card3Title: "Slope of the Line y ＝ ax ＋ b (Coefficient a)",
    card3Body:
      "Coefficient a is the slope of y ＝ ax ＋ b (the same slope as the parallel line y ＝ ax). It represents the change Δy in y when x increases by 1 unit:",
    card3Pos: "If a > 0: The line rises from left to right.",
    card3Neg: "If a < 0: The line falls from left to right.",
    card4Title: "Covariation and Constant Change Δy",
    card4Body:
      "In y ＝ ax ＋ b, when x increases by Δx, y always changes by Δy ＝ a · Δx (regardless of b). However, y / x is not constant when b ≠ 0.",
    card4Tip: "When b ≠ 0, x and y are not proportional, even though change Δy remains proportional to Δx!",
    labBadge: "INTERACTIVE LAB y ＝ ax ＋ b",
    labTitle: "Parallelism, Slope a and Table of Values Lab",
    labDesc:
      "Adjust slope a, shift b (comparing with parallel line y ＝ ax), and move x (from -10 to +10).",
    sliderALabel: "Line slope a (a ≠ 0):",
    sliderBLabel: "Constant term b (vertical shift):",
    sliderXLabel: "Independent variable x:",
    parallelBadge: "Parallel to y ＝",
    originStatusNotPass: "b ≠ 0 ⇒ Does not pass through O(0, 0), crosses y-axis at (0, b).",
    originStatusPass: "b ＝ 0 ⇒ Passes through origin O(0, 0).",
    tableColX: "x",
    tableColYBase: "y₀ ＝ ax",
    tableColYShift: "y ＝ ax ＋ b",
    labSvgAria: "Interactive Cartesian plane with parallel lines y = ax + b and y = ax",
    problemsHeading: "Solved Application Problems",
    prob1Badge: "PROBLEM 1 • PARALLEL LINE & TABLE OF VALUES",
    prob1Title:
      "Given y ＝ 2x － 3: (a) Explain why its graph is parallel to y ＝ 2x and does not pass through O(0, 0). (b) Complete a table of values for x ＝ -1, 0, 2.",
    prob1SvgAria: "Line y = 2x - 3 parallel to y = 2x",
    prob1Step1: "1. Slope & parallelism",
    prob1Step1Val: "Slope a ＝ 2 ⇒ parallel to y ＝ 2x",
    prob1Step2: "2. Check origin O(0, 0)",
    prob1Step2Val: "At x ＝ 0: y ＝ 2·0 － 3 ＝ -3 ≠ 0 ⇒ does not pass through O(0, 0)",
    prob1Step3: "3. Values for x ＝ -1, 0, 2",
    prob1Step3Val: "(-1, -5), (0, -3), (2, 1)",
    prob1Final: "Final Answer: The line y ＝ 2x － 3 is parallel to y ＝ 2x, does not pass through O(0, 0), and passes through (-1, -5), (0, -3), (2, 1).",
    prob2Badge: "PROBLEM 2 • PARALLEL LINE THROUGH A POINT",
    prob2Title:
      "Find the equation y ＝ ax ＋ b whose graph is parallel to y ＝ -2x and passes through point A(3, 1).",
    prob2SvgAria: "Line y = -2x + 7 parallel to y = -2x passing through A(3, 1)",
    prob2Step1: "1. Find slope a from parallelism",
    prob2Step1Val: "Parallel to y ＝ -2x ⇒ a ＝ -2",
    prob2Step2: "2. Find b from A(3, 1)",
    prob2Step2Val: "1 ＝ -2·3 ＋ b ⇒ 1 ＝ -6 ＋ b ⇒ b ＝ 7",
    prob2Step3: "3. Function formula",
    prob2Step3Val: "y ＝ -2x ＋ 7 (crosses y-axis at (0, 7))",
    prob2Final: "Final Answer: The function formula is y ＝ -2x ＋ 7.",
    colStep: "Step",
    colAnalysis: "Analysis / Calculation",
    alertTitle: "Watch Out! Top 3 Classic Mistakes with y ＝ ax ＋ b",
    err1Bold: "Assuming it passes through O(0, 0) when b ≠ 0:",
    err1Text: "At x ＝ 0, y ＝ ax ＋ b gives y ＝ b, not 0 (unless b ＝ 0).",
    err2Bold: "Confusing b with slope a:",
    err2Text: "The slope is a (coefficient of x), while b sets the vertical shift / y-intercept (0, b).",
    err3Bold: "Assuming y / x is constant when b ≠ 0:",
    err3Text: "When b ≠ 0, y / x varies with x, while the rate of change Δy / Δx ＝ a stays constant.",
    bottomTitle: "Ready to solve exercises on y ＝ ax ＋ b?",
    bottomDesc:
      "Try 12 dynamic exercises on parallelism, tables of values, slope a, and shift b.",
    bottomBtn: "START EXERCISES",
    schemaName: "The Linear Function y = ax + b, Parallelism & Slope",
  },
};

export default function YaxbTheoryPage() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const t = I18N[locale];

  const [slopeA, setSlopeA] = useState(2);
  const [shiftB, setShiftB] = useState(3);
  const [xVal, setXVal] = useState(2);

  const safeA = slopeA === 0 ? 1 : slopeA;
  const yBaseVal = Number((safeA * xVal).toFixed(4));
  const yVal = Number((safeA * xVal + shiftB).toFixed(4));

  const maxCoord = Math.max(10, Math.abs(xVal), Math.abs(yVal), Math.abs(yBaseVal), Math.abs(shiftB));
  const scaleBound = Math.ceil(maxCoord / 5) * 5;
  const halfStep = scaleBound / 5;
  const gridRange = [
    -scaleBound,
    -4 * halfStep,
    -3 * halfStep,
    -2 * halfStep,
    -halfStep,
    halfStep,
    2 * halfStep,
    3 * halfStep,
    4 * halfStep,
    scaleBound,
  ];
  const axisLabels = [-scaleBound, -2 * halfStep, 2 * halfStep, scaleBound];

  const originX = 230;
  const originY = 180;
  const halfSpanPx = 150;
  const toSvgX = (x) => originX + (x / scaleBound) * halfSpanPx;
  const toSvgY = (y) => originY - (y / scaleBound) * halfSpanPx;

  const sampleXs = [-2, -1, 0, 1, 2];
  const demoTable = [-1, 0, 1, 2].map((sx) => ({
    x: sx,
    y: 2 * sx + 1,
  }));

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
    url: `${baseUrl}/b-gymnasiou/17-yaxb`,
    provider: {
      '@id': 'https://learnmaths.gr/#organization',
    },
  };

  const actionButton = (
    <Link
      href="/b-gymnasiou/17-yaxb-ask"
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
                {t.heroTitle}
              </h1>
              <p className="text-indigo-100 text-sm sm:text-base lg:text-lg leading-relaxed break-words [overflow-wrap:anywhere]">
                {t.heroDesc}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              <Link
                href="/b-gymnasiou/17-yaxb-ask"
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
          {/* ΚΑΡΤΑ 1: Παραλληλία προς y = αx & Μη διέλευση από Ο(0, 0) */}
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
                {t.card1Body}
              </p>

              <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 font-mono font-bold text-xs sm:text-sm text-indigo-950 mb-4 break-words [overflow-wrap:anywhere]">
                {t.card1Rule}
              </div>

              <div className="w-full overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 p-2.5">
                <svg
                  viewBox="0 0 320 200"
                  className="w-full max-w-[320px] h-auto mx-auto block select-none"
                  role="img"
                  aria-label={t.card1SvgAria}
                >
                  {[-4, -3, -2, -1, 1, 2, 3, 4].map((k) => (
                    <React.Fragment key={k}>
                      <line x1={160 + k * 20} y1={14} x2={160 + k * 20} y2={186} stroke="#e2e8f0" strokeWidth="1" />
                      <line x1={64} y1={100 - k * 20} x2={256} y2={100 - k * 20} stroke="#e2e8f0" strokeWidth="1" />
                    </React.Fragment>
                  ))}
                  <line x1="60" y1="100" x2="260" y2="100" stroke="#1e293b" strokeWidth="2" />
                  <line x1="160" y1="12" x2="160" y2="188" stroke="#1e293b" strokeWidth="2" />
                  {/* y = 2x */}
                  <line x1={160 - 2 * 20} y1={100 + 4 * 20} x2={160 + 2 * 20} y2={100 - 4 * 20} stroke="#64748b" strokeWidth="2" strokeDasharray="4 3" />
                  <text x="208" y="26" fontSize="10" fontWeight="800" fill="#475569" fontFamily="monospace">
                    y＝2x
                  </text>
                  {/* y = 2x + 2 */}
                  <line x1={160 - 3 * 20} y1={100 + 4 * 20} x2={160 + 1 * 20} y2={100 - 4 * 20} stroke="#4f46e5" strokeWidth="2.6" />
                  <text x="166" y="54" fontSize="10" fontWeight="900" fill="#1e1b4b" fontFamily="monospace">
                    y＝2x＋2
                  </text>
                  <circle cx="160" cy="100" r="4" fill="#0f172a" />
                  <circle cx="160" cy={100 - 2 * 20} r="4" fill="#e11d48" />
                </svg>
              </div>
            </div>
          </article>

          {/* ΚΑΡΤΑ 2: Πίνακας Τιμών */}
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
                {t.card2Body}
              </p>

              <div className="text-xs sm:text-sm font-mono font-extrabold text-indigo-900 mb-2">
                {t.card2SampleLabel}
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

          {/* ΚΑΡΤΑ 3: Κλίση της Ευθείας */}
          <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-7 flex flex-col justify-between min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-9 h-9 rounded-xl bg-amber-600 text-white font-black flex items-center justify-center text-base shrink-0">
                  3
                </span>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
                  {t.card3Title}
                </h2>
              </div>

              <p className="text-slate-700 text-sm sm:text-base leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                {t.card3Body}
              </p>

              <div className="space-y-2 text-xs sm:text-sm">
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 font-bold text-emerald-950 break-words [overflow-wrap:anywhere]">
                  {t.card3Pos}
                </div>
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 font-bold text-rose-950 break-words [overflow-wrap:anywhere]">
                  {t.card3Neg}
                </div>
              </div>
            </div>
          </article>

          {/* ΚΑΡΤΑ 4: Συμμεταβολή Μεγεθών */}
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

              <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 text-xs sm:text-sm font-bold text-purple-950 break-words [overflow-wrap:anywhere]">
                {t.card4Tip}
              </div>
            </div>
          </article>
        </section>

        {/* 3. ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ y = αx + β */}
        <section
          id="interactive-lab"
          className="bg-white rounded-3xl border-2 border-indigo-200 shadow-lg p-5 sm:p-8 mb-10 min-w-0"
        >
          <div className="pb-5 border-b border-slate-200 mb-6 min-w-0">
            <span className="inline-block px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-extrabold tracking-wide mb-2">
              {toCleanUppercase(t.labBadge)}
            </span>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
              {t.labTitle}
            </h2>
            <p className="text-sm text-slate-600 mt-1 break-words [overflow-wrap:anywhere]">
              {t.labDesc}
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
                  min={-3}
                  max={3}
                  step={0.5}
                  value={safeA}
                  onChange={(v) => setSlopeA(v === 0 ? 0.5 : v)}
                  accentColor="indigo"
                  ariaLabel={t.sliderALabel}
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                  <span>{t.sliderBLabel}</span>
                  <span className="text-amber-700 font-black font-mono text-base">
                    β ＝ {shiftB}
                  </span>
                </div>
                <CustomSlider
                  min={-6}
                  max={6}
                  step={1}
                  value={shiftB}
                  onChange={setShiftB}
                  accentColor="amber"
                  ariaLabel={t.sliderBLabel}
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
                  onChange={setXVal}
                  accentColor="emerald"
                  ariaLabel={t.sliderXLabel}
                />
              </div>

              <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-4 space-y-1.5 text-xs sm:text-sm font-bold text-indigo-950">
                <div className="font-mono text-lg sm:text-xl font-black text-slate-900">
                  y ＝ {safeA}x {fmtSigned(shiftB)} &nbsp;|&nbsp; ({xVal}, {yVal})
                </div>
                <div className="font-mono text-xs text-slate-600">
                  {t.parallelBadge} {safeA}x
                </div>
                <div className="break-words [overflow-wrap:anywhere]">
                  {shiftB !== 0 ? t.originStatusNotPass : t.originStatusPass}
                </div>
              </div>

              {/* Πίνακας τιμών */}
              <div className="overflow-hidden rounded-2xl border border-slate-200">
                <table className="w-full table-fixed text-xs text-center font-mono">
                  <thead className="bg-slate-100 text-slate-800 font-extrabold">
                    <tr>
                      <th className="px-2 py-2">{t.tableColX}</th>
                      <th className="px-2 py-2">{t.tableColYBase}</th>
                      <th className="px-2 py-2">{t.tableColYShift}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {sampleXs.map((sx) => {
                      const y0 = Number((safeA * sx).toFixed(4));
                      const yS = Number((safeA * sx + shiftB).toFixed(4));
                      const active = sx === xVal;
                      return (
                        <tr key={sx} className={active ? 'bg-emerald-50 font-black text-emerald-950' : 'bg-white'}>
                          <td className="px-2 py-1.5">{sx}</td>
                          <td className="px-2 py-1.5 text-slate-500">{y0}</td>
                          <td className="px-2 py-1.5 text-indigo-900 font-bold">{yS}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Δεξιά στήλη: Διαδραστικό Καρτεσιανό Επίπεδο */}
            <div className="lg:col-span-7 min-w-0 space-y-2">
              <div className="w-full overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 p-3 sm:p-5">
                <svg
                  viewBox="0 0 460 360"
                  className="w-full max-w-[540px] h-auto mx-auto block select-none"
                  role="img"
                  aria-label={t.labSvgAria}
                >
                  <defs>
                    <clipPath id="yaxb-grid-clip">
                      <rect x="80" y="30" width="300" height="300" />
                    </clipPath>
                  </defs>

                  {gridRange.map((k, idx) => {
                    const major = idx === 0 || idx === 4 || idx === 5 || idx === gridRange.length - 1;
                    return (
                      <React.Fragment key={`${k}-${idx}`}>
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

                  <line x1={74} y1={originY} x2={388} y2={originY} stroke="#1e293b" strokeWidth="2.2" />
                  <line x1={originX} y1={24} x2={originX} y2={336} stroke="#1e293b" strokeWidth="2.2" />
                  <text x={394} y={originY + 4} fontSize="13" fontWeight="900" fill="#1e293b" fontFamily="monospace">
                    x
                  </text>
                  <text x={originX + 7} y={22} fontSize="13" fontWeight="900" fill="#1e293b" fontFamily="monospace">
                    y
                  </text>

                  {axisLabels.map((lbl, idx) => (
                    <React.Fragment key={`lbl-${idx}`}>
                      <text
                        x={toSvgX(lbl)}
                        y={originY + 14}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="800"
                        fill="#475569"
                        fontFamily="monospace"
                      >
                        {Number(lbl.toFixed(2))}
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
                        {Number(lbl.toFixed(2))}
                      </text>
                    </React.Fragment>
                  ))}

                  <g clipPath="url(#yaxb-grid-clip)">
                    {/* Παράλληλη ευθεία y = αx */}
                    <line
                      x1={toSvgX(-scaleBound)}
                      y1={toSvgY(safeA * -scaleBound)}
                      x2={toSvgX(scaleBound)}
                      y2={toSvgY(safeA * scaleBound)}
                      stroke="#64748b"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                    />

                    {/* Κύρια ευθεία y = αx + β */}
                    <line
                      x1={toSvgX(-scaleBound)}
                      y1={toSvgY(safeA * -scaleBound + shiftB)}
                      x2={toSvgX(scaleBound)}
                      y2={toSvgY(safeA * scaleBound + shiftB)}
                      stroke="#4f46e5"
                      strokeWidth="3"
                    />
                  </g>

                  {/* Αρχή αξόνων Ο(0, 0) */}
                  <circle cx={originX} cy={originY} r="4.5" fill="#0f172a" />

                  {/* Τομή με τον άξονα y στο (0, β) */}
                  <circle cx={originX} cy={toSvgY(shiftB)} r="5" fill="#d97706" />
                  <text
                    x={originX + 8}
                    y={toSvgY(shiftB) - 6}
                    fontSize="11"
                    fontWeight="900"
                    fill="#92400e"
                    fontFamily="monospace"
                  >
                    (0, {shiftB})
                  </text>

                  {/* Ενεργό σημείο (x, y) */}
                  <circle cx={toSvgX(xVal)} cy={toSvgY(yVal)} r="6" fill="#059669" stroke="#ffffff" strokeWidth="1.5" />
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
                </svg>
              </div>
              <div className="text-xs text-slate-500 font-mono text-center">
                {locale === 'en'
                  ? `Active grid range: [-${scaleBound}, ${scaleBound}]`
                  : `Ενεργό εύρος άξονα: [-${scaleBound}, ${scaleBound}]`}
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
              {t.prob1Title}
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
                    <line x1="40" y1="100" x2="280" y2="100" stroke="#1e293b" strokeWidth="2" />
                    <line x1="160" y1="16" x2="160" y2="184" stroke="#1e293b" strokeWidth="2" />
                    {/* y = 2x */}
                    <line x1="116" y1="12" x2="204" y2="188" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 3" />
                    {/* y = 2x - 3 */}
                    <line x1="131" y1="12" x2="219" y2="188" stroke="#4f46e5" strokeWidth="2.6" />
                    <circle cx="160" cy="100" r="4" fill="#0f172a" />
                    <circle cx="160" cy="130" r="4.5" fill="#d97706" />
                    <text x="168" y="134" fontSize="10" fontWeight="900" fill="#92400e" fontFamily="monospace">
                      (0, -3)
                    </text>
                    <circle cx="180" cy="90" r="4.5" fill="#059669" />
                    <text x="188" y="88" fontSize="10" fontWeight="900" fill="#064e3b" fontFamily="monospace">
                      (2, 1)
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
                    <div className="font-extrabold text-indigo-800 mb-1">{t.prob1Step3}</div>
                    <div className="font-mono">{t.prob1Step3Val}</div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 font-bold text-sm sm:text-base break-words [overflow-wrap:anywhere]">
                  {t.prob1Final}
                </div>
              </div>
            </div>
          </div>

          {/* ΠΡΟΒΛΗΜΑ 2 */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8 min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold mb-3">
              <span>{toCleanUppercase(t.prob2Badge)}</span>
            </div>
            <h3 className="text-base sm:text-lg lg:text-xl font-bold text-slate-900 mb-5 leading-relaxed break-words [overflow-wrap:anywhere]">
              {t.prob2Title}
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
                    <line x1="40" y1="130" x2="280" y2="130" stroke="#1e293b" strokeWidth="2" />
                    <line x1="120" y1="16" x2="120" y2="184" stroke="#1e293b" strokeWidth="2" />
                    {/* y = -2x */}
                    <line x1="70" y1="30" x2="170" y2="180" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 3" />
                    {/* y = -2x + 7 */}
                    <line x1="105" y1="30" x2="205" y2="180" stroke="#e11d48" strokeWidth="2.6" />
                    <circle cx="120" cy="60" r="4.5" fill="#d97706" />
                    <text x="128" y="62" fontSize="10" fontWeight="900" fill="#92400e" fontFamily="monospace">
                      (0, 7)
                    </text>
                    <circle cx="180" cy="110" r="4.5" fill="#059669" />
                    <text x="188" y="112" fontSize="10" fontWeight="900" fill="#064e3b" fontFamily="monospace">
                      Α(3, 1)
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
                        <td className="px-4 py-3 break-words [overflow-wrap:anywhere]">{t.prob2Step2Val}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-sans font-bold text-slate-800 break-words [overflow-wrap:anywhere]">
                          {t.prob2Step3}
                        </td>
                        <td className="px-4 py-3 break-words [overflow-wrap:anywhere]">{t.prob2Step3Val}</td>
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
                    <div className="font-extrabold text-amber-800 mb-1">{t.prob2Step2}</div>
                    <div className="font-mono">{t.prob2Step2Val}</div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 font-bold text-sm sm:text-base break-words [overflow-wrap:anywhere]">
                  {t.prob2Final}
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
            <h2 className="text-lg sm:text-xl lg:text-2xl font-black text-amber-950 break-words [overflow-wrap:anywhere]">
              {t.alertTitle}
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
              <div className="break-words [overflow-wrap:anywhere]">
                <strong>{t.err2Bold}</strong> {t.err2Text}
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
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-black mb-2 break-words [overflow-wrap:anywhere]">
              {t.bottomTitle}
            </h2>
            <p className="text-emerald-100 text-sm sm:text-base break-words [overflow-wrap:anywhere]">
              {t.bottomDesc}
            </p>
          </div>

          <Link
            href="/b-gymnasiou/17-yaxb-ask"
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