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
    pageTitle: "Γραφική Παράσταση Συνάρτησης και Καρτεσιανές Συντεταγμένες | Κεφ. 14 | Β' Γυμνασίου",
    metaDesc:
      "Μάθε τις καρτεσιανές συντεταγμένες (x, y), τα τέσσερα τεταρτημόρια και τη γραφική παράσταση συνάρτησης στη Β' Γυμνασίου με διαδραστικό επίπεδο.",
    chapterBadge: "ΚΕΦΑΛΑΙΟ 14 • Β' ΓΥΜΝΑΣΙΟΥ",
    backText: "Β' Γυμνασίου",
    exercisesBtn: "ΑΣΚΗΣΕΙΣ",
    solve12Btn: "ΛΥΣΕ 12 ΑΣΚΗΣΕΙΣ",
    labBtn: "ΚΑΡΤΕΣΙΑΝΟ ΕΡΓΑΣΤΗΡΙΟ",
    heroTitle: "Γραφική Παράσταση Συνάρτησης και Καρτεσιανές Συντεταγμένες",
    heroDesc:
      "Ανακάλυψε πώς απεικονίζουμε κάθε ζεύγος (x, y) στο καρτεσιανό επίπεδο, τι σημαίνουν οι συντεταγμένες ενός σημείου Μ(x, y) και πώς σχηματίζεται η γραφική παράσταση μιας συνάρτησης.",
    card1Title: "Καρτεσιανό Σύστημα Συντεταγμένων και Ζεύγος (x, y)",
    card1Body:
      "Δύο κάθετοι άξονες που τέμνονται στην αρχή των αξόνων Ο(0, 0) ορίζουν το καρτεσιανό επίπεδο: ο οριζόντιος άξονας x (τετμημένη) και ο κατακόρυφος άξονας y (τεταγμένη).",
    card1Rule: "Σημείο Μ(x, y): Η 1η συντεταγμένη x διαβάζεται στον οριζόντιο άξονα και η 2η συντεταγμένη y στον κατακόρυφο άξονα.",
    card1SvgAria: "Καρτεσιανό σύστημα αξόνων με σημείο Μ(3, 2)",
    card2Title: "Τα Τέσσερα Τεταρτημόρια του Επιπέδου",
    card2Body:
      "Οι άξονες χωρίζουν το επίπεδο σε 4 τεταρτημόρια (1ο, 2ο, 3ο, 4ο), ανάλογα με τα πρόσημα των συντεταγμένων x και y:",
    card2Q12: "1ο Τεταρτημόριο: x > 0, y > 0  |  2ο Τεταρτημόριο: x < 0, y > 0",
    card2Q34: "3ο Τεταρτημόριο: x < 0, y < 0  |  4ο Τεταρτημόριο: x > 0, y < 0",
    card2Tip: "Σημεία πάνω στους άξονες έχουν τη μία συντεταγμένη ίση με 0 (π.χ. (4, 0) στον x, (0, -3) στον y).",
    card2SvgAria: "Καρτεσιανό επίπεδο με τα πρόσημα των συντεταγμένων (x, y) σε κάθε τεταρτημόριο",
    card3Title: "Γραφική Παράσταση Συνάρτησης",
    card3Body:
      "Γραφική παράσταση μιας συνάρτησης ονομάζεται το σύνολο όλων των σημείων Μ(x, y) του επιπέδου των οποίων οι συντεταγμένες ικανοποιούν τον τύπο της συνάρτησης.",
    card3Rule: "Κάθε σημείο (x, y) που ανήκει στη γραφική παράσταση επαληθεύει τον τύπο y ＝ αx ＋ β.",
    card4Title: "Διαδικασία Σχεδίασης Γραφικής Παράστασης",
    card4Body:
      "Για να σχεδιάσουμε τη γραφική παράσταση μιας γραμμικής συνάρτησης: (1) φτιάχνουμε πίνακα τιμών με 2–3 τιμές του x, (2) σημειώνουμε τα αντίστοιχα σημεία (x, y) στο καρτεσιανό επίπεδο και (3) τα ενώνουμε με ευθεία γραμμή.",
    card4Tip: "Με 2 σωστά υπολογισμένα σημεία ορίζεται ήδη η ευθεία, ενώ το 3ο σημείο λειτουργεί σαν έλεγχος!",
    labBadge: "ΔΙΑΔΡΑΣΤΙΚΟ ΚΑΡΤΕΣΙΑΝΟ ΕΡΓΑΣΤΗΡΙΟ",
    labTitle: "Εργαστήριο Καρτεσιανών Συντεταγμένων και Γραφικής Παράστασης",
    labDesc:
      "Επίλεξε λειτουργία (εξερεύνηση σημείου Μ(x, y) ή γραφική παράσταση συνάρτησης y ＝ αx ＋ β), μετακίνησε τα sliders και δες το καρτεσιανό επίπεδο να ενημερώνεται άμεσα.",
    tabPoint: "1. Σημείο Μ(x, y) και Τεταρτημόριο",
    tabGraph: "2. Γραφική Παράσταση y ＝ αx ＋ β",
    sliderPtX: "Τετμημένη x:",
    sliderPtY: "Τεταγμένη y:",
    sliderCoefA: "Συντελεστής α:",
    sliderCoefB: "Σταθερός όρος β:",
    sliderActiveX: "Επιλεγμένο x στη γραφική:",
    quadLabel: "Θέση σημείου:",
    quad1: "1ο Τεταρτημόριο (x > 0, y > 0)",
    quad2: "2ο Τεταρτημόριο (x < 0, y > 0)",
    quad3: "3ο Τεταρτημόριο (x < 0, y < 0)",
    quad4: "4ο Τεταρτημόριο (x > 0, y < 0)",
    quadOrigin: "Αρχή των αξόνων Ο(0, 0)",
    quadAxisX: "Πάνω στον άξονα x (y ＝ 0)",
    quadAxisY: "Πάνω στον άξονα y (x ＝ 0)",
    cartesianAria: "Διαδραστικό καρτεσιανό επίπεδο",
    problemsHeading: "Λυμένα Προβλήματα Εφαρμογής",
    prob1Badge: "ΠΡΟΒΛΗΜΑ 1 • ΣΗΜΕΙΑ ΣΤΟ ΚΑΡΤΕΣΙΑΝΟ ΕΠΙΠΕΔΟ",
    prob1Title:
      "Δίνονται τα σημεία Α(2, 3), Β(-3, 2) και Γ(-2, -3). (α) Σε ποιο τεταρτημόριο βρίσκεται το καθένα; (β) Ανήκει το σημείο Δ(2, 5) στη γραφική παράσταση της συνάρτησης y ＝ 2x ＋ 1;",
    prob1SvgAria: "Καρτεσιανό επίπεδο με τα σημεία Α(2, 3), Β(-3, 2), Γ(-2, -3) και Δ(2, 5)",
    prob1Step1: "1. Τεταρτημόρια σημείων",
    prob1Step1Val: "Α(2, 3) → 1ο, Β(-3, 2) → 2ο, Γ(-2, -3) → 3ο",
    prob1Step2: "2. Έλεγχος Δ(2, 5) στο y ＝ 2x ＋ 1",
    prob1Step2Val: "Για x ＝ 2: y ＝ 2 · 2 ＋ 1 ＝ 5",
    prob1Step3: "3. Σύγκριση με την τεταγμένη 5",
    prob1Step3Val: "5 ＝ 5 → Το Δ(2, 5) ανήκει στη γραφική παράσταση",
    prob1Final: "Τελική Απάντηση: Το Α είναι στο 1ο, το Β στο 2ο, το Γ στο 3ο τεταρτημόριο και το Δ(2, 5) ανήκει στη γραφική παράσταση y ＝ 2x ＋ 1.",
    prob2Badge: "ΠΡΟΒΛΗΜΑ 2 • ΓΡΑΦΙΚΗ ΠΑΡΑΣΤΑΣΗ ΣΥΝΑΡΤΗΣΗΣ",
    prob2Title:
      "Δίνεται η συνάρτηση y ＝ x ＋ 2. (α) Συμπληρώστε πίνακα τιμών για x ＝ -2, 0, 2. (β) Βρείτε ποια τεταγμένη y αντιστοιχεί στο x ＝ 3 στη γραφική παράστασή της.",
    prob2SvgAria: "Γραφική παράσταση της ευθείας y = x + 2 με σημεία (-2, 0), (0, 2), (2, 4), (3, 5)",
    prob2Step1: "1. Πίνακας τιμών",
    prob2Step1Val: "(-2, 0), (0, 2), (2, 4)",
    prob2Step2: "2. Τιμή για x ＝ 3",
    prob2Step2Val: "y ＝ 3 ＋ 2 ＝ 5",
    prob2Step3: "3. Σημείο γραφικής παράστασης",
    prob2Step3Val: "Το σημείο (3, 5) βρίσκεται πάνω στην ευθεία",
    prob2Final: "Τελική Απάντηση: Τα σημεία (-2, 0), (0, 2), (2, 4) ανήκουν στην ευθεία και για x ＝ 3 βρίσκουμε y ＝ 5.",
    colStep: "Βήμα",
    colAnalysis: "Ανάλυση",
    alertTitle: "Προσοχή! Τα 3 πιο Κλασικά Λάθη στις Καρτεσιανές Συντεταγμένες",
    err1Bold: "Αντιστροφή x και y:",
    err1Text: "Στο σημείο Μ(2, 5) το 2 είναι στον οριζόντιο άξονα x και το 5 στον κατακόρυφο άξονα y (όχι ανάποδα).",
    err2Bold: "Λάθος πρόσημα στα τεταρτημόρια:",
    err2Text: "Στο 2ο τεταρτημόριο το x είναι αρνητικό και το y θετικό (-, +), ενώ στο 4ο τεταρτημόριο το x είναι θετικό και το y αρνητικό (+, -).",
    err3Bold: "Έλεγχος ανήκει/δεν ανήκει:",
    err3Text: "Για να ανήκει το (x₀, y₀) στη γραφική παράσταση της y ＝ αx ＋ β, πρέπει αντικαθιστώντας το x₀ να προκύπτει ακριβώς το y₀.",
    bottomTitle: "Έτοιμος να εξασκηθείς στη γραφική παράσταση συνάρτησης;",
    bottomDesc:
      "Λύσε 12 δυναμικές ασκήσεις πάνω στις καρτεσιανές συντεταγμένες, τα τεταρτημόρια και τις γραφικές παραστάσεις.",
    bottomBtn: "ΞΕΚΙΝΑ ΤΙΣ ΑΣΚΗΣΕΙΣ",
    schemaName: "Γραφική Παράσταση Συνάρτησης και Καρτεσιανές Συντεταγμένες",
  },
  en: {
    pageTitle: "Graph of a Function and Cartesian Coordinates | Ch. 14 | 8th Grade",
    metaDesc:
      "Learn Cartesian coordinates (x, y), the four quadrants, and the graph of a function in Grade 8 with an interactive coordinate plane.",
    chapterBadge: "CHAPTER 14 • 8TH GRADE",
    backText: "Grade 8",
    exercisesBtn: "EXERCISES",
    solve12Btn: "SOLVE 12 EXERCISES",
    labBtn: "COORDINATE LAB",
    heroTitle: "Graph of a Function and Cartesian Coordinates",
    heroDesc:
      "Discover how pairs (x, y) are plotted on the Cartesian plane, what coordinates M(x, y) mean, and how the graph of a function is formed.",
    card1Title: "Cartesian Coordinate System & Ordered Pair (x, y)",
    card1Body:
      "Two perpendicular axes intersecting at origin O(0, 0) define the Cartesian plane: the horizontal x-axis (abscissa) and the vertical y-axis (ordinate).",
    card1Rule: "Point M(x, y): The 1st coordinate x is read on the horizontal axis and the 2nd coordinate y on the vertical axis.",
    card1SvgAria: "Cartesian coordinate plane showing point M(3, 2)",
    card2Title: "The Four Quadrants of the Plane",
    card2Body:
      "The axes divide the plane into 4 quadrants (Q1, Q2, Q3, Q4) according to the signs of x and y:",
    card2Q12: "Quadrant I: x > 0, y > 0  |  Quadrant II: x < 0, y > 0",
    card2Q34: "Quadrant III: x < 0, y < 0  |  Quadrant IV: x > 0, y < 0",
    card2Tip: "Points lying on an axis have one coordinate equal to 0 (e.g. (4, 0) on x-axis, (0, -3) on y-axis).",
    card2SvgAria: "Cartesian plane showing coordinate signs (x, y) in each quadrant",
    card3Title: "Graph of a Function",
    card3Body:
      "The graph of a function is the set of all points M(x, y) in the plane whose coordinates satisfy the function formula.",
    card3Rule: "Every point (x, y) on the graph satisfies the rule y ＝ ax ＋ b.",
    card4Title: "Steps to Plot the Graph of a Function",
    card4Body:
      "To sketch the graph of a linear function: (1) make a table of values with 2–3 values of x, (2) plot the points (x, y) on the coordinate plane, and (3) connect them with a straight line.",
    card4Tip: "Two accurate points determine the line, while a third point serves as a check!",
    labBadge: "INTERACTIVE CARTESIAN LAB",
    labTitle: "Cartesian Coordinates and Function Graph Lab",
    labDesc:
      "Select a mode (explore point M(x, y) or plot function y ＝ ax ＋ b), adjust the sliders, and watch the coordinate plane update live.",
    tabPoint: "1. Point M(x, y) & Quadrant",
    tabGraph: "2. Graph of y ＝ ax ＋ b",
    sliderPtX: "Abscissa x:",
    sliderPtY: "Ordinate y:",
    sliderCoefA: "Coefficient a:",
    sliderCoefB: "Constant b:",
    sliderActiveX: "Selected x on graph:",
    quadLabel: "Point location:",
    quad1: "Quadrant I (x > 0, y > 0)",
    quad2: "Quadrant II (x < 0, y > 0)",
    quad3: "Quadrant III (x < 0, y < 0)",
    quad4: "Quadrant IV (x > 0, y < 0)",
    quadOrigin: "Origin O(0, 0)",
    quadAxisX: "On x-axis (y ＝ 0)",
    quadAxisY: "On y-axis (x ＝ 0)",
    cartesianAria: "Interactive Cartesian coordinate plane",
    problemsHeading: "Solved Application Problems",
    prob1Badge: "PROBLEM 1 • POINTS ON THE CARTESIAN PLANE",
    prob1Title:
      "Given points A(2, 3), B(-3, 2), and C(-2, -3): (a) Which quadrant is each in? (b) Does point D(2, 5) lie on the graph of y ＝ 2x ＋ 1?",
    prob1SvgAria: "Cartesian plane with points A(2, 3), B(-3, 2), C(-2, -3), and D(2, 5)",
    prob1Step1: "1. Quadrants of points",
    prob1Step1Val: "A(2, 3) → Q1, B(-3, 2) → Q2, C(-2, -3) → Q3",
    prob1Step2: "2. Check D(2, 5) in y ＝ 2x ＋ 1",
    prob1Step2Val: "For x ＝ 2: y ＝ 2 · 2 ＋ 1 ＝ 5",
    prob1Step3: "3. Compare with ordinate 5",
    prob1Step3Val: "5 ＝ 5 → D(2, 5) lies on the graph",
    prob1Final: "Final Answer: A is in Q1, B in Q2, C in Q3, and D(2, 5) lies on the graph of y ＝ 2x ＋ 1.",
    prob2Badge: "PROBLEM 2 • GRAPH OF A FUNCTION",
    prob2Title:
      "Given y ＝ x ＋ 2: (a) Complete a table of values for x ＝ -2, 0, 2. (b) Find which ordinate y corresponds to x ＝ 3 on its graph.",
    prob2SvgAria: "Graph of line y = x + 2 with points (-2, 0), (0, 2), (2, 4), (3, 5)",
    prob2Step1: "1. Table of values",
    prob2Step1Val: "(-2, 0), (0, 2), (2, 4)",
    prob2Step2: "2. Value for x ＝ 3",
    prob2Step2Val: "y ＝ 3 ＋ 2 ＝ 5",
    prob2Step3: "3. Point on the graph",
    prob2Step3Val: "Point (3, 5) lies on the line",
    prob2Final: "Final Answer: Points (-2, 0), (0, 2), (2, 4) lie on the line and for x ＝ 3 we get y ＝ 5.",
    colStep: "Step",
    colAnalysis: "Analysis",
    alertTitle: "Watch Out! Top 3 Classic Mistakes with Cartesian Coordinates",
    err1Bold: "Swapping x and y:",
    err1Text: "In point M(2, 5), 2 is on the horizontal x-axis and 5 is on the vertical y-axis (not reversed).",
    err2Bold: "Wrong quadrant signs:",
    err2Text: "Quadrant II has (-, +), while Quadrant IV has (+, -).",
    err3Bold: "Checking if a point lies on a graph:",
    err3Text: "For (x₀, y₀) to lie on y ＝ ax ＋ b, substituting x₀ must give y₀.",
    bottomTitle: "Ready to practice graphing functions?",
    bottomDesc:
      "Solve 12 dynamic exercises on Cartesian coordinates, quadrants, and function graphs.",
    bottomBtn: "START EXERCISES",
    schemaName: "Graph of a Function and Cartesian Coordinates",
  },
};

function getQuadrantText(x, y, t) {
  if (x === 0 && y === 0) return t.quadOrigin;
  if (y === 0) return t.quadAxisX;
  if (x === 0) return t.quadAxisY;
  if (x > 0 && y > 0) return t.quad1;
  if (x < 0 && y > 0) return t.quad2;
  if (x < 0 && y < 0) return t.quad3;
  return t.quad4;
}

export default function GrafikiParastasiTheoryPage() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const t = I18N[locale];

  const [labTab, setLabTab] = useState('point'); // 'point' | 'graph'
  const [ptX, setPtX] = useState(3);
  const [ptY, setPtY] = useState(2);

  const [coefA, setCoefA] = useState(1);
  const [coefB, setCoefB] = useState(2);
  const [graphX, setGraphX] = useState(2);

  const safeA = coefA === 0 ? 1 : coefA;
  const graphY = safeA * graphX + coefB;

  // Καρτεσιανό πλέγμα [-5..5] σε SVG viewBox="0 0 320 260" (κέντρο (160, 130), βήμα 20px)
  const originX = 160;
  const originY = 130;
  const unitPx = 20;
  const toSvgX = (x) => originX + x * unitPx;
  const toSvgY = (y) => originY - y * unitPx;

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
    url: `${baseUrl}/b-gymnasiou/15-grafiki-parastasi-sinartisis`,
    provider: {
      '@id': 'https://learnmaths.gr/#organization',
    },
  };

  const actionButton = (
    <Link
      href="/b-gymnasiou/15-grafiki-parastasi-sinartisis-ask"
      locale={locale}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs sm:text-sm shadow-sm transition-colors"
    >
      <span aria-hidden="true">🎯</span>
      <span>{toCleanUppercase(t.exercisesBtn)}</span>
    </Link>
  );

  const gridTicks = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];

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
                href="/b-gymnasiou/15-grafiki-parastasi-sinartisis-ask"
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
                {t.card1Body}
              </p>

              <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs sm:text-sm font-bold text-indigo-950 mb-4 break-words [overflow-wrap:anywhere]">
                {t.card1Rule}
              </div>

              <div className="w-full overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 p-3">
                <svg
                  viewBox="0 0 320 220"
                  className="w-full max-w-[340px] h-auto mx-auto block select-none"
                  role="img"
                  aria-label={t.card1SvgAria}
                >
                  {gridTicks.map((k) => (
                    <React.Fragment key={k}>
                      <line
                        x1={toSvgX(k)}
                        y1={16}
                        x2={toSvgX(k)}
                        y2={204}
                        stroke="#e2e8f0"
                        strokeWidth="1"
                      />
                      <line
                        x1={36}
                        y1={toSvgY(k)}
                        x2={284}
                        y2={toSvgY(k)}
                        stroke="#e2e8f0"
                        strokeWidth="1"
                      />
                    </React.Fragment>
                  ))}
                  <line x1={32} y1={originY} x2={288} y2={originY} stroke="#1e293b" strokeWidth="2" />
                  <line x1={originX} y1={14} x2={originX} y2={206} stroke="#1e293b" strokeWidth="2" />
                  <text x={282} y={originY - 6} fontSize="11" fontWeight="800" fill="#1e293b" fontFamily="monospace">
                    x
                  </text>
                  <text x={originX + 7} y={24} fontSize="11" fontWeight="800" fill="#1e293b" fontFamily="monospace">
                    y
                  </text>
                  <line
                    x1={toSvgX(3)}
                    y1={toSvgY(2)}
                    x2={toSvgX(3)}
                    y2={originY}
                    stroke="#4f46e5"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={toSvgX(3)}
                    y1={toSvgY(2)}
                    x2={originX}
                    y2={toSvgY(2)}
                    stroke="#059669"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                  <circle cx={toSvgX(3)} cy={toSvgY(2)} r="5" fill="#e11d48" />
                  <text x={toSvgX(3) + 8} y={toSvgY(2) - 6} fontSize="11" fontWeight="900" fill="#9f1239" fontFamily="monospace">
                    Μ(3, 2)
                  </text>
                </svg>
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
                {t.card2Body}
              </p>

              <div className="space-y-2 text-xs sm:text-sm font-mono font-bold mb-3">
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 break-words [overflow-wrap:anywhere]">
                  {t.card2Q12}
                </div>
                <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-950 break-words [overflow-wrap:anywhere]">
                  {t.card2Q34}
                </div>
              </div>

              <div className="w-full overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 p-3 mb-3">
                <svg
                  viewBox="0 0 320 220"
                  className="w-full max-w-[340px] h-auto mx-auto block select-none"
                  role="img"
                  aria-label={t.card2SvgAria}
                >
                  {/* 1ο Τεταρτημόριο: (+, +) */}
                  <rect x="164" y="16" width="140" height="88" rx="8" fill="#ecfdf5" stroke="#a7f3d0" strokeWidth="1" />
                  <text x="234" y="42" textAnchor="middle" fontSize="11" fontWeight="900" fill="#065f46" fontFamily="monospace">
                    {locale === 'en' ? 'Q1' : '1ο Τετ.'}
                  </text>
                  <text x="234" y="64" textAnchor="middle" fontSize="11" fontWeight="900" fill="#064e3b" fontFamily="monospace">
                    (x, y) ＝ (＋, ＋)
                  </text>

                  {/* 2ο Τεταρτημόριο: (-, +) */}
                  <rect x="16" y="16" width="140" height="88" rx="8" fill="#eef2ff" stroke="#c7d2fe" strokeWidth="1" />
                  <text x="86" y="42" textAnchor="middle" fontSize="11" fontWeight="900" fill="#3730a3" fontFamily="monospace">
                    {locale === 'en' ? 'Q2' : '2ο Τετ.'}
                  </text>
                  <text x="86" y="64" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1e1b4b" fontFamily="monospace">
                    (x, y) ＝ (－, ＋)
                  </text>

                  {/* 3ο Τεταρτημόριο: (-, -) */}
                  <rect x="16" y="116" width="140" height="88" rx="8" fill="#fffbeb" stroke="#fde68a" strokeWidth="1" />
                  <text x="86" y="146" textAnchor="middle" fontSize="11" fontWeight="900" fill="#92400e" fontFamily="monospace">
                    {locale === 'en' ? 'Q3' : '3ο Τετ.'}
                  </text>
                  <text x="86" y="168" textAnchor="middle" fontSize="11" fontWeight="900" fill="#78350f" fontFamily="monospace">
                    (x, y) ＝ (－, －)
                  </text>

                  {/* 4ο Τεταρτημόριο: (+, -) */}
                  <rect x="164" y="116" width="140" height="88" rx="8" fill="#fff1f2" stroke="#fecdd3" strokeWidth="1" />
                  <text x="234" y="146" textAnchor="middle" fontSize="11" fontWeight="900" fill="#9f1239" fontFamily="monospace">
                    {locale === 'en' ? 'Q4' : '4ο Τετ.'}
                  </text>
                  <text x="234" y="168" textAnchor="middle" fontSize="11" fontWeight="900" fill="#881337" fontFamily="monospace">
                    (x, y) ＝ (＋, －)
                  </text>

                  {/* Άξονες x και y */}
                  <line x1="12" y1={originY} x2="308" y2={originY} stroke="#1e293b" strokeWidth="2" />
                  <line x1={originX} y1="12" x2={originX} y2="208" stroke="#1e293b" strokeWidth="2" />
                  <text x="302" y={originY - 6} fontSize="11" fontWeight="900" fill="#1e293b" fontFamily="monospace">
                    x
                  </text>
                  <text x={originX + 7} y="22" fontSize="11" fontWeight="900" fill="#1e293b" fontFamily="monospace">
                    y
                  </text>
                </svg>
              </div>

              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm font-bold text-amber-950 break-words [overflow-wrap:anywhere]">
                {t.card2Tip}
              </div>
            </div>
          </article>

          {/* ΚΑΡΤΑ 3 */}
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

              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 font-mono font-bold text-xs sm:text-sm text-amber-950 break-words [overflow-wrap:anywhere]">
                {t.card3Rule}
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

              <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 text-xs sm:text-sm font-bold text-purple-950 break-words [overflow-wrap:anywhere]">
                {t.card4Tip}
              </div>
            </div>
          </article>
        </section>

        {/* 3. ΔΙΑΔΡΑΣΤΙΚΟ ΚΑΡΤΕΣΙΑΝΟ ΕΡΓΑΣΤΗΡΙΟ */}
        <section
          id="interactive-lab"
          className="bg-white rounded-3xl border-2 border-indigo-200 shadow-lg p-5 sm:p-8 mb-10 min-w-0"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-slate-200">
            <div className="min-w-0">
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

            <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-2xl shrink-0">
              <button
                type="button"
                onClick={() => setLabTab('point')}
                className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                  labTab === 'point'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                {t.tabPoint}
              </button>
              <button
                type="button"
                onClick={() => setLabTab('graph')}
                className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                  labTab === 'graph'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                {t.tabGraph}
              </button>
            </div>
          </div>

          {labTab === 'point' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pt-6 items-center min-w-0">
              <div className="lg:col-span-5 space-y-5 min-w-0">
                <div>
                  <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                    <span>{t.sliderPtX}</span>
                    <span className="text-indigo-700 font-black font-mono text-base">
                      x ＝ {ptX}
                    </span>
                  </div>
                  <CustomSlider
                    min={-4}
                    max={4}
                    step={1}
                    value={ptX}
                    onChange={setPtX}
                    accentColor="indigo"
                    ariaLabel={t.sliderPtX}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                    <span>{t.sliderPtY}</span>
                    <span className="text-emerald-700 font-black font-mono text-base">
                      y ＝ {ptY}
                    </span>
                  </div>
                  <CustomSlider
                    min={-4}
                    max={4}
                    step={1}
                    value={ptY}
                    onChange={setPtY}
                    accentColor="emerald"
                    ariaLabel={t.sliderPtY}
                  />
                </div>

                <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-4 space-y-1">
                  <div className="font-mono text-lg sm:text-xl font-black text-indigo-950">
                    Μ({ptX}, {ptY})
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-indigo-800 break-words [overflow-wrap:anywhere]">
                    {t.quadLabel} {getQuadrantText(ptX, ptY, t)}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 min-w-0">
                <div className="w-full overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 p-3">
                  <svg
                    viewBox="0 0 320 240"
                    className="w-full max-w-[360px] h-auto mx-auto block select-none"
                    role="img"
                    aria-label={t.cartesianAria}
                  >
                    {[-4, -3, -2, -1, 1, 2, 3, 4].map((k) => (
                      <React.Fragment key={k}>
                        <line x1={toSvgX(k)} y1={24} x2={toSvgX(k)} y2={216} stroke="#e2e8f0" strokeWidth="1" />
                        <line x1={64} y1={toSvgY(k)} x2={256} y2={toSvgY(k)} stroke="#e2e8f0" strokeWidth="1" />
                      </React.Fragment>
                    ))}
                    <line x1={60} y1={originY} x2={260} y2={originY} stroke="#1e293b" strokeWidth="2" />
                    <line x1={originX} y1={20} x2={originX} y2={220} stroke="#1e293b" strokeWidth="2" />
                    <text x={254} y={originY - 6} fontSize="11" fontWeight="800" fill="#1e293b" fontFamily="monospace">
                      x
                    </text>
                    <text x={originX + 7} y={28} fontSize="11" fontWeight="800" fill="#1e293b" fontFamily="monospace">
                      y
                    </text>
                    <line
                      x1={toSvgX(ptX)}
                      y1={toSvgY(ptY)}
                      x2={toSvgX(ptX)}
                      y2={originY}
                      stroke="#4f46e5"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    <line
                      x1={toSvgX(ptX)}
                      y1={toSvgY(ptY)}
                      x2={originX}
                      y2={toSvgY(ptY)}
                      stroke="#059669"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    <circle cx={toSvgX(ptX)} cy={toSvgY(ptY)} r="5.5" fill="#e11d48" />
                    <text x={toSvgX(ptX) + 8} y={toSvgY(ptY) - 6} fontSize="11" fontWeight="900" fill="#9f1239" fontFamily="monospace">
                      ({ptX}, {ptY})
                    </text>
                  </svg>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pt-6 items-center min-w-0">
              <div className="lg:col-span-5 space-y-5 min-w-0">
                <div>
                  <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                    <span>{t.sliderCoefA}</span>
                    <span className="text-indigo-700 font-black font-mono text-base">
                      α ＝ {safeA}
                    </span>
                  </div>
                  <CustomSlider
                    min={-2}
                    max={2}
                    step={1}
                    value={safeA}
                    onChange={(v) => setCoefA(v === 0 ? 1 : v)}
                    accentColor="indigo"
                    ariaLabel={t.sliderCoefA}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                    <span>{t.sliderCoefB}</span>
                    <span className="text-amber-700 font-black font-mono text-base">
                      β ＝ {coefB}
                    </span>
                  </div>
                  <CustomSlider
                    min={-2}
                    max={2}
                    step={1}
                    value={coefB}
                    onChange={setCoefB}
                    accentColor="amber"
                    ariaLabel={t.sliderCoefB}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                    <span>{t.sliderActiveX}</span>
                    <span className="text-emerald-700 font-black font-mono text-base">
                      x ＝ {graphX}
                    </span>
                  </div>
                  <CustomSlider
                    min={-2}
                    max={2}
                    step={1}
                    value={graphX}
                    onChange={setGraphX}
                    accentColor="emerald"
                    ariaLabel={t.sliderActiveX}
                  />
                </div>

                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-1">
                  <div className="font-mono text-base sm:text-lg font-black text-emerald-950">
                    y ＝ {safeA}x {fmtSigned(coefB)}
                  </div>
                  <div className="font-mono text-sm font-bold text-emerald-800">
                    ({graphX}, {graphY})
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 min-w-0">
                <div className="w-full overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 p-3">
                  <svg
                    viewBox="0 0 320 240"
                    className="w-full max-w-[360px] h-auto mx-auto block select-none"
                    role="img"
                    aria-label={t.cartesianAria}
                  >
                    {[-4, -3, -2, -1, 1, 2, 3, 4].map((k) => (
                      <React.Fragment key={k}>
                        <line x1={toSvgX(k)} y1={24} x2={toSvgX(k)} y2={216} stroke="#e2e8f0" strokeWidth="1" />
                        <line x1={64} y1={toSvgY(k)} x2={256} y2={toSvgY(k)} stroke="#e2e8f0" strokeWidth="1" />
                      </React.Fragment>
                    ))}
                    <line x1={60} y1={originY} x2={260} y2={originY} stroke="#1e293b" strokeWidth="2" />
                    <line x1={originX} y1={20} x2={originX} y2={220} stroke="#1e293b" strokeWidth="2" />
                    <line
                      x1={toSvgX(-3)}
                      y1={toSvgY(safeA * -3 + coefB)}
                      x2={toSvgX(3)}
                      y2={toSvgY(safeA * 3 + coefB)}
                      stroke="#4f46e5"
                      strokeWidth="2.5"
                    />
                    {[-2, -1, 0, 1, 2].map((sx) => {
                      const sy = safeA * sx + coefB;
                      const active = sx === graphX;
                      return (
                        <circle
                          key={sx}
                          cx={toSvgX(sx)}
                          cy={toSvgY(sy)}
                          r={active ? 6 : 4}
                          fill={active ? '#059669' : '#1e1b4b'}
                        />
                      );
                    })}
                    <text x={toSvgX(graphX) + 7} y={toSvgY(graphY) - 6} fontSize="11" fontWeight="900" fill="#064e3b" fontFamily="monospace">
                      ({graphX}, {graphY})
                    </text>
                  </svg>
                </div>
              </div>
            </div>
          )}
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
                    viewBox="0 0 320 220"
                    className="w-full max-w-[340px] h-auto mx-auto block select-none"
                    role="img"
                    aria-label={t.prob1SvgAria}
                  >
                    {[-4, -3, -2, -1, 1, 2, 3, 4].map((k) => (
                      <React.Fragment key={k}>
                        <line x1={toSvgX(k)} y1={16} x2={toSvgX(k)} y2={204} stroke="#e2e8f0" strokeWidth="1" />
                        <line x1={60} y1={toSvgY(k)} x2={260} y2={toSvgY(k)} stroke="#e2e8f0" strokeWidth="1" />
                      </React.Fragment>
                    ))}
                    <line x1={56} y1={originY} x2={264} y2={originY} stroke="#1e293b" strokeWidth="2" />
                    <line x1={originX} y1={14} x2={originX} y2={206} stroke="#1e293b" strokeWidth="2" />
                    <circle cx={toSvgX(2)} cy={toSvgY(3)} r="4.5" fill="#4f46e5" />
                    <text x={toSvgX(2) + 6} y={toSvgY(3) - 4} fontSize="10" fontWeight="800" fill="#1e1b4b" fontFamily="monospace">
                      Α(2,3)
                    </text>
                    <circle cx={toSvgX(-3)} cy={toSvgY(2)} r="4.5" fill="#0284c7" />
                    <text x={toSvgX(-3) - 38} y={toSvgY(2) - 4} fontSize="10" fontWeight="800" fill="#0c4a6e" fontFamily="monospace">
                      Β(-3,2)
                    </text>
                    <circle cx={toSvgX(-2)} cy={toSvgY(-3)} r="4.5" fill="#d97706" />
                    <text x={toSvgX(-2) - 42} y={toSvgY(-3) + 12} fontSize="10" fontWeight="800" fill="#78350f" fontFamily="monospace">
                      Γ(-2,-3)
                    </text>
                    <circle cx={toSvgX(2)} cy={toSvgY(5)} r="4.5" fill="#059669" />
                    <text x={toSvgX(2) + 6} y={toSvgY(5) - 2} fontSize="10" fontWeight="900" fill="#064e3b" fontFamily="monospace">
                      Δ(2,5)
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
                    viewBox="0 0 320 220"
                    className="w-full max-w-[340px] h-auto mx-auto block select-none"
                    role="img"
                    aria-label={t.prob2SvgAria}
                  >
                    {[-4, -3, -2, -1, 1, 2, 3, 4].map((k) => (
                      <React.Fragment key={k}>
                        <line x1={toSvgX(k)} y1={16} x2={toSvgX(k)} y2={204} stroke="#e2e8f0" strokeWidth="1" />
                        <line x1={60} y1={toSvgY(k)} x2={260} y2={toSvgY(k)} stroke="#e2e8f0" strokeWidth="1" />
                      </React.Fragment>
                    ))}
                    <line x1={56} y1={originY} x2={264} y2={originY} stroke="#1e293b" strokeWidth="2" />
                    <line x1={originX} y1={14} x2={originX} y2={206} stroke="#1e293b" strokeWidth="2" />
                    <line
                      x1={toSvgX(-3)}
                      y1={toSvgY(-1)}
                      x2={toSvgX(3)}
                      y2={toSvgY(5)}
                      stroke="#4f46e5"
                      strokeWidth="2.5"
                    />
                    <circle cx={toSvgX(-2)} cy={toSvgY(0)} r="4.5" fill="#059669" />
                    <circle cx={toSvgX(0)} cy={toSvgY(2)} r="4.5" fill="#059669" />
                    <circle cx={toSvgX(2)} cy={toSvgY(4)} r="4.5" fill="#059669" />
                    <circle cx={toSvgX(3)} cy={toSvgY(5)} r="5" fill="#e11d48" />
                    <text x={toSvgX(3) + 6} y={toSvgY(5) - 3} fontSize="10" fontWeight="900" fill="#9f1239" fontFamily="monospace">
                      (3, 5)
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
            href="/b-gymnasiou/15-grafiki-parastasi-sinartisis-ask"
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