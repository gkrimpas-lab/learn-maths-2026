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

const I18N = {
  el: {
    pageTitle: "Η Συνάρτηση y ＝ αx, Ανάλογα Ποσά και Κλίση Ευθείας | Κεφάλαιο 15 | Β' Γυμνασίου",
    metaDesc:
      "Αναλυτική μελέτη της συνάρτησης y = αx στη Β' Γυμνασίου: ανάλογα ποσά, συμμεταβολή μεγεθών, ευθεία που διέρχεται από την αρχή των αξόνων Ο(0, 0) και κλίση ευθείας α.",
    chapterBadge: "ΚΕΦΑΛΑΙΟ 15 • Β' ΓΥΜΝΑΣΙΟΥ",
    backText: "Β' Γυμνασίου",
    exercisesBtn: "ΑΣΚΗΣΕΙΣ",
    solve12Btn: "ΛΥΣΕ 12 ΑΣΚΗΣΕΙΣ",
    labBtn: "ΕΡΓΑΣΤΗΡΙΟ ΚΛΙΣΗΣ",
    heroTitle: "Η Συνάρτηση y ＝ αx: Ανάλογα Ποσά, Συμμεταβολή και Κλίση Ευθείας",
    heroDesc:
      "Μελέτησε αναλυτικά τη συνάρτηση αναλογίας y ＝ αx (με α ≠ 0), δες γιατί η γραφική της παράσταση είναι ευθεία που διέρχεται πάντα από την αρχή των αξόνων Ο(0, 0) και κατανόησε πώς ο συντελεστής α καθορίζει την κλίση της.",
    card1Title: "Ανάλογα Ποσά και Συνάρτηση y ＝ αx (α ≠ 0)",
    card1Body:
      "Δύο μεταβλητά ποσά x και y λέγονται ανάλογα όταν ο λόγος τους είναι σταθερός και ίσος με έναν μη μηδενικό αριθμό α (συντελεστής αναλογίας). Τότε συνδέονται με τον τύπο y ＝ αx.",
    card1Rule1: "Συντελεστής αναλογίας: α ＝",
    card1Rule2: "Αν το x πολλαπλασιαστεί με έναν αριθμό κ, και το y πολλαπλασιάζεται με τον ίδιο αριθμό κ.",
    card2Title: "Ευθεία που Διέρχεται από την Αρχή των Αξόνων Ο(0, 0)",
    card2Body:
      "Η γραφική παράσταση κάθε συνάρτησης της μορφής y ＝ αx είναι μια ευθεία γραμμή που περνά υποχρεωτικά από την αρχή των αξόνων Ο(0, 0), γιατί για x ＝ 0 έχουμε y ＝ α · 0 ＝ 0.",
    card2Tip: "Για να σχεδιάσουμε την ευθεία y ＝ αx αρκεί να βρούμε ένα ακόμη σημείο της, π.χ. το Α(1, α), και να ενώσουμε το Ο(0, 0) με το Α(1, α).",
    card3Title: "Κλίση της Ευθείας (Ο Ρόλος του Συντελεστή α)",
    card3Body:
      "Ο αριθμός α ονομάζεται κλίση (ή συντελεστής διεύθυνσης) της ευθείας y ＝ αx και δείχνει κατά πόσο μεταβάλλεται το y όταν το x αυξάνεται κατά 1 μονάδα:",
    card3Pos: "Αν α > 0: Η ευθεία ανεβαίνει (1ο και 3ο τεταρτημόριο) — όσο αυξάνεται το x, αυξάνεται και το y.",
    card3Neg: "Αν α < 0: Η ευθεία κατεβαίνει (2ο και 4ο τεταρτημόριο) — όσο αυξάνεται το x, μειώνεται το y.",
    card4Title: "Σύγκριση Κλίσεων και Συμμεταβολή Μεγεθών",
    card4Body:
      "Όσο μεγαλύτερη είναι η απόλυτη τιμή |α|, τόσο πιο απότομη είναι η ευθεία (πιο κοντά στον άξονα y). Όσο μικρότερη είναι η |α|, τόσο πιο ομαλή είναι η κλίση της (πιο κοντά στον άξονα x).",
    card4SvgAria: "Σύγκριση ευθειών y = 2x, y = x και y = -x που διέρχονται από την αρχή των αξόνων",
    labBadge: "ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ ΚΛΙΣΗΣ & ΑΝΑΛΟΓΙΑΣ",
    labTitle: "Εργαστήριο Ευθείας y ＝ αx και Κλίσης α",
    labDesc:
      "Ρύθμισε την κλίση α (θετική ή αρνητική, ακέραια ή δεκαδική) και μετακίνησε το x (από -10 έως +10) για να παρατηρήσεις το τρίγωνο κλίσης, τη συμμεταβολή του y και το σταθερό λόγο y / x.",
    sliderALabel: "Κλίση ευθείας α (α ≠ 0):",
    sliderXLabel: "Τιμή ανεξάρτητης μεταβλητής x:",
    slopeStatusPos: "Θετική κλίση (α > 0): Η ευθεία ανεβαίνει (1ο και 3ο τεταρτημόριο)",
    slopeStatusNeg: "Αρνητική κλίση (α < 0): Η ευθεία κατεβαίνει (2ο και 4ο τεταρτημόριο)",
    tableColX: "x",
    tableColY: "y ＝ αx",
    tableColRatio: "Λόγος y / x",
    labSvgAria: "Διαδραστικό καρτεσιανό επίπεδο για τη συνάρτηση y = αx",
    problemsHeading: "Λυμένα Προβλήματα Εφαρμογής",
    prob1Badge: "ΠΡΟΒΛΗΜΑ 1 • ΑΝΑΛΟΓΑ ΠΟΣΑ ΚΑΙ ΚΛΙΣΗ",
    prob1Title:
      "Ένα αυτοκίνητο κινείται με σταθερή ταχύτητα 80 km/h. Η απόσταση y (σε km) που διανύει σε χρόνο x (σε ώρες) δίνεται από τον τύπο y ＝ 80x. (α) Να βρείτε την κλίση α της ευθείας και τι εκφράζει. (β) Ποια απόσταση διανύει σε x ＝ 2,5 ώρες;",
    prob1SvgAria: "Γραφική παράσταση απόστασης-χρόνου y = 80x",
    prob1Step1: "1. Σχέση αναλογίας και κλίση",
    prob1Step1Val: "y ＝ 80x ⇒ κλίση α ＝ 80 (η ταχύτητα 80 km/h)",
    prob1Step2: "2. Διέλευση από αρχή αξόνων",
    prob1Step2Val: "Για x ＝ 0 ⇒ y ＝ 0 (0 km σε 0 ώρες)",
    prob1Step3: "3. Απόσταση για x ＝ 2,5 h",
    prob1Step3Val: "y ＝ 80 · 2,5 ＝ 200 km",
    prob1Final: "Τελική Απάντηση: Η κλίση είναι α ＝ 80 (80 km ανά ώρα) και σε 2,5 ώρες διανύει y ＝ 200 km.",
    prob2Badge: "ΠΡΟΒΛΗΜΑ 2 • ΕΥΡΕΣΗ ΚΛΙΣΗΣ ΑΠΟ ΣΗΜΕΙΟ",
    prob2Title:
      "Η γραφική παράσταση μιας συνάρτησης αναλογίας y ＝ αx διέρχεται από το σημείο Α(-2, 6). (α) Να βρείτε την κλίση α και τον τύπο της συνάρτησης. (β) Να εξετάσετε αν το σημείο Β(3, -9) ανήκει στην ευθεία.",
    prob2SvgAria: "Ευθεία y = -3x που διέρχεται από τα σημεία (-2, 6), (0, 0) και (3, -9)",
    prob2Step1: "1. Εύρεση κλίσης α από το Α(-2, 6)",
    prob2Step2: "2. Τύπος της συνάρτησης",
    prob2Step2Val: "y ＝ -3x",
    prob2Step3: "3. Έλεγχος σημείου Β(3, -9)",
    prob2Step3Val: "Για x ＝ 3: y ＝ -3 · 3 ＝ -9 ⇒ Το Β(3, -9) ανήκει",
    prob2Final: "Τελική Απάντηση: Η κλίση είναι α ＝ -3, ο τύπος είναι y ＝ -3x και το σημείο Β(3, -9) ανήκει στην ευθεία.",
    colStep: "Βήμα",
    colAnalysis: "Ανάλυση / Υπολογισμός",
    alertTitle: "Προσοχή! Τα 3 πιο Κλασικά Λάθη στη Συνάρτηση y ＝ αx",
    err1Bold: "Υπολογισμός κλίσης ανάποδα (x / y αντί για y / x):",
    err1Text: "Για ένα σημείο Α(2, 6) της ευθείας y ＝ αx, η κλίση είναι α ＝ 6 / 2 ＝ 3 (όχι 2 / 6).",
    err2Bold: "Ξεχνάμε ότι περνά από το Ο(0, 0):",
    err2Text: "Κάθε ευθεία της μορφής y ＝ αx διέρχεται υποχρεωτικά από την αρχή των αξόνων Ο(0, 0).",
    err3Bold: "Αγνόηση του προσήμου της κλίσης α:",
    err3Text: "Όταν α < 0, η ευθεία βρίσκεται στο 2ο και 4ο τεταρτημόριο και φθίνει (κατεβαίνει από αριστερά προς τα δεξιά).",
    bottomTitle: "Έτοιμος να εξασκηθείς στη συνάρτηση y ＝ αx και την κλίση;",
    bottomDesc:
      "Λύσε 12 δυναμικές ασκήσεις πάνω στα ανάλογα ποσά, την κλίση ευθείας και τη γραφική παράσταση y ＝ αx.",
    bottomBtn: "ΞΕΚΙΝΑ ΤΙΣ ΑΣΚΗΣΕΙΣ",
    schemaName: "Η Συνάρτηση y = αx, Ανάλογα Ποσά και Κλίση Ευθείας",
  },
  en: {
    pageTitle: "The Function y ＝ ax, Proportional Quantities and Slope | Chapter 15 | 8th Grade",
    metaDesc:
      "Detailed study of y = ax in Grade 8: proportional quantities, covariation, line passing through the origin O(0, 0), and slope a.",
    chapterBadge: "CHAPTER 15 • 8TH GRADE",
    backText: "Grade 8",
    exercisesBtn: "EXERCISES",
    solve12Btn: "SOLVE 12 EXERCISES",
    labBtn: "SLOPE LAB",
    heroTitle: "The Function y ＝ ax: Proportional Quantities, Covariation and Slope",
    heroDesc:
      "Explore the proportional function y ＝ ax (a ≠ 0) in detail, see why its graph is always a straight line through the origin O(0, 0), and understand how coefficient a determines its slope.",
    card1Title: "Proportional Quantities and Function y ＝ ax (a ≠ 0)",
    card1Body:
      "Two varying quantities x and y are proportional when their ratio y / x equals a constant non-zero number a (constant of proportionality). They satisfy y ＝ ax.",
    card1Rule1: "Constant of proportionality: a ＝",
    card1Rule2: "If x is multiplied by a factor k, y is also multiplied by the exact same factor k.",
    card2Title: "Line Passing Through the Origin O(0, 0)",
    card2Body:
      "The graph of every function y ＝ ax is a straight line passing through the origin O(0, 0), because when x ＝ 0 we get y ＝ a · 0 ＝ 0.",
    card2Tip: "To draw y ＝ ax, just find one more point such as A(1, a) and connect O(0, 0) to A(1, a).",
    card3Title: "Slope of the Line (Role of Coefficient a)",
    card3Body:
      "Number a is called the slope of the line y ＝ ax and measures how much y changes when x increases by 1 unit:",
    card3Pos: "If a > 0: The line rises (Quadrants I and III) — as x increases, y increases.",
    card3Neg: "If a < 0: The line falls (Quadrants II and IV) — as x increases, y decreases.",
    card4Title: "Comparing Slopes and Covariation",
    card4Body:
      "The larger the absolute value |a|, the steeper the line (closer to the y-axis). The smaller |a| is, the gentler the slope (closer to the x-axis).",
    card4SvgAria: "Comparison of lines y = 2x, y = x, and y = -x passing through the origin",
    labBadge: "INTERACTIVE SLOPE AND PROPORTION LAB",
    labTitle: "Line y ＝ ax and Slope a Exploration Lab",
    labDesc:
      "Adjust slope a (positive or negative, integer or decimal) and move x (from -10 to +10) to observe the slope triangle, covariation in y, and the constant ratio y / x.",
    sliderALabel: "Line slope a (a ≠ 0):",
    sliderXLabel: "Independent variable x:",
    slopeStatusPos: "Positive slope (a > 0): Line rises (Quadrants I and III)",
    slopeStatusNeg: "Negative slope (a < 0): Line falls (Quadrants II and IV)",
    tableColX: "x",
    tableColY: "y ＝ ax",
    tableColRatio: "Ratio y / x",
    labSvgAria: "Interactive Cartesian plane for the function y = ax",
    problemsHeading: "Solved Application Problems",
    prob1Badge: "PROBLEM 1 • PROPORTIONAL QUANTITIES AND SLOPE",
    prob1Title:
      "A car travels at a constant speed of 80 km/h. The distance y (in km) covered in x hours is given by y ＝ 80x. (a) Find the slope a and explain its meaning. (b) How far does it travel in x ＝ 2.5 hours?",
    prob1SvgAria: "Distance-time graph y = 80x",
    prob1Step1: "1. Proportional rule & slope",
    prob1Step1Val: "y ＝ 80x ⇒ slope a ＝ 80 (speed of 80 km/h)",
    prob1Step2: "2. Passes through origin",
    prob1Step2Val: "At x ＝ 0 ⇒ y ＝ 0 (0 km in 0 hours)",
    prob1Step3: "3. Distance for x ＝ 2.5 h",
    prob1Step3Val: "y ＝ 80 · 2.5 ＝ 200 km",
    prob1Final: "Final Answer: The slope is a ＝ 80 (80 km per hour) and in 2.5 hours it travels y ＝ 200 km.",
    prob2Badge: "PROBLEM 2 • FINDING SLOPE FROM A POINT",
    prob2Title:
      "The graph of a proportional function y ＝ ax passes through point A(-2, 6). (a) Find the slope a and the function formula. (b) Determine whether point B(3, -9) lies on the line.",
    prob2SvgAria: "Line y = -3x passing through (-2, 6), (0, 0), and (3, -9)",
    prob2Step1: "1. Find slope a from A(-2, 6)",
    prob2Step2: "2. Function formula",
    prob2Step2Val: "y ＝ -3x",
    prob2Step3: "3. Check point B(3, -9)",
    prob2Step3Val: "At x ＝ 3: y ＝ -3 · 3 ＝ -9 ⇒ B(3, -9) lies on the line",
    prob2Final: "Final Answer: The slope is a ＝ -3, the formula is y ＝ -3x, and point B(3, -9) lies on the line.",
    colStep: "Step",
    colAnalysis: "Analysis / Calculation",
    alertTitle: "Watch Out! Top 3 Classic Mistakes with y ＝ ax",
    err1Bold: "Inverting the slope ratio (x / y instead of y / x):",
    err1Text: "For point A(2, 6) on y ＝ ax, the slope is a ＝ 6 / 2 ＝ 3 (not 2 / 6).",
    err2Bold: "Forgetting it passes through O(0, 0):",
    err2Text: "Every line y ＝ ax passes through the origin O(0, 0).",
    err3Bold: "Ignoring the sign of slope a:",
    err3Text: "When a < 0, the line lies in Quadrants II and IV and falls from left to right.",
    bottomTitle: "Ready to practice y ＝ ax and slope?",
    bottomDesc:
      "Solve 12 dynamic exercises on proportional quantities, slope, and graphs of y ＝ ax.",
    bottomBtn: "START EXERCISES",
    schemaName: "The Function y = ax, Proportional Quantities & Slope",
  },
};

export default function YaxTheoryPage() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const t = I18N[locale];

  const [slopeA, setSlopeA] = useState(1.5);
  const [xVal, setXVal] = useState(4);

  const safeA = slopeA === 0 ? 0.5 : slopeA;
  const yVal = Number((safeA * xVal).toFixed(4));

  // Δυναμική κλίμακα ώστε να φαίνεται πάντα το σημείο (xVal, yVal)
  const maxCoord = Math.max(10, Math.abs(xVal), Math.abs(yVal));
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

  const baseSamples = [-6, -2, 2, 6];
  const sampleXs = baseSamples.includes(xVal)
    ? baseSamples
    : [...baseSamples, xVal].sort((a, b) => a - b);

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
    url: `${baseUrl}/b-gymnasiou/16-yax`,
    provider: {
      '@id': 'https://learnmaths.gr/#organization',
    },
  };

  const actionButton = (
    <Link
      href="/b-gymnasiou/16-yax-ask"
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
                href="/b-gymnasiou/16-yax-ask"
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

              <div className="space-y-2 text-xs sm:text-sm">
                <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-200 font-mono font-black text-indigo-950 flex flex-wrap items-center gap-1.5">
                  <span>{t.card1Rule1}</span>
                  <Frac num="y" den="x" small />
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
                {t.card2Body}
              </p>

              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-bold text-emerald-950 break-words [overflow-wrap:anywhere]">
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
                  {[-4, -3, -2, -1, 1, 2, 3, 4].map((k) => (
                    <React.Fragment key={k}>
                      <line x1={160 + k * 20} y1={14} x2={160 + k * 20} y2={186} stroke="#e2e8f0" strokeWidth="1" />
                      <line x1={64} y1={100 - k * 20} x2={256} y2={100 - k * 20} stroke="#e2e8f0" strokeWidth="1" />
                    </React.Fragment>
                  ))}
                  <line x1="60" y1="100" x2="260" y2="100" stroke="#1e293b" strokeWidth="2" />
                  <line x1="160" y1="12" x2="160" y2="188" stroke="#1e293b" strokeWidth="2" />
                  {/* y = 2x */}
                  <line x1={160 - 2 * 20} y1={100 + 4 * 20} x2={160 + 2 * 20} y2={100 - 4 * 20} stroke="#4f46e5" strokeWidth="2.4" />
                  <text x="206" y="24" fontSize="10" fontWeight="900" fill="#3730a3" fontFamily="monospace">
                    y＝2x
                  </text>
                  {/* y = x */}
                  <line x1={160 - 4 * 20} y1={100 + 4 * 20} x2={160 + 4 * 20} y2={100 - 4 * 20} stroke="#059669" strokeWidth="2.2" />
                  <text x="236" y="42" fontSize="10" fontWeight="900" fill="#065f46" fontFamily="monospace">
                    y＝x
                  </text>
                  {/* y = -x */}
                  <line x1={160 - 4 * 20} y1={100 - 4 * 20} x2={160 + 4 * 20} y2={100 + 4 * 20} stroke="#e11d48" strokeWidth="2.2" />
                  <text x="72" y="34" fontSize="10" fontWeight="900" fill="#9f1239" fontFamily="monospace">
                    y＝-x
                  </text>
                  <circle cx="160" cy="100" r="4" fill="#0f172a" />
                </svg>
              </div>
            </div>
          </article>
        </section>

        {/* 3. ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ ΚΛΙΣΗΣ & ΑΝΑΛΟΓΙΑΣ */}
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
            {/* Αριστερή στήλη: Sliders & Πίνακας */}
            <div className="lg:col-span-5 space-y-5 min-w-0">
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

              <div
                className={`rounded-2xl p-4 border text-xs sm:text-sm font-bold space-y-1.5 ${
                  safeA > 0
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-rose-50 border-rose-200 text-rose-950'
                }`}
              >
                <div className="font-mono text-lg sm:text-xl font-black">
                  y ＝ {safeA}x &nbsp;|&nbsp; ({xVal}, {yVal})
                </div>
                <div className="break-words [overflow-wrap:anywhere]">
                  {safeA > 0 ? t.slopeStatusPos : t.slopeStatusNeg}
                </div>
              </div>

              {/* Πίνακας τιμών & λόγου y/x */}
              <div className="overflow-hidden rounded-2xl border border-slate-200">
                <table className="w-full table-fixed text-xs text-center font-mono">
                  <thead className="bg-slate-100 text-slate-800 font-extrabold">
                    <tr>
                      <th className="px-2 py-2">{t.tableColX}</th>
                      <th className="px-2 py-2">{t.tableColY}</th>
                      <th className="px-2 py-2">{t.tableColRatio}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {sampleXs.map((sx) => {
                      const sy = Number((safeA * sx).toFixed(4));
                      const active = sx === xVal;
                      return (
                        <tr key={sx} className={active ? 'bg-indigo-50 font-black text-indigo-950' : 'bg-white'}>
                          <td className="px-2 py-1.5">{sx}</td>
                          <td className="px-2 py-1.5">{sy}</td>
                          <td className="px-2 py-1.5 text-emerald-700">{safeA}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Δεξιά στήλη: Μεγαλύτερο Διαδραστικό Καρτεσιανό Επίπεδο (-10 έως +10, δυναμική κλίμακα) */}
            <div className="lg:col-span-7 min-w-0 space-y-2">
              <div className="w-full overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 p-3 sm:p-5">
                <svg
                  viewBox="0 0 460 360"
                  className="w-full max-w-[540px] h-auto mx-auto block select-none"
                  role="img"
                  aria-label={t.labSvgAria}
                >
                  <defs>
                    <clipPath id="yax-grid-clip">
                      <rect x="80" y="30" width="300" height="300" />
                    </clipPath>
                  </defs>

                  {/* Πλέγμα */}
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

                  {/* Άξονες x και y */}
                  <line x1={74} y1={originY} x2={388} y2={originY} stroke="#1e293b" strokeWidth="2.2" />
                  <line x1={originX} y1={24} x2={originX} y2={336} stroke="#1e293b" strokeWidth="2.2" />
                  <text x={394} y={originY + 4} fontSize="13" fontWeight="900" fill="#1e293b" fontFamily="monospace">
                    x
                  </text>
                  <text x={originX + 7} y={22} fontSize="13" fontWeight="900" fill="#1e293b" fontFamily="monospace">
                    y
                  </text>

                  {/* Ενδείξεις κλίμακας */}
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

                  {/* Ευθεία y = αx & Τρίγωνο κλίσης κομμένα στα όρια */}
                  <g clipPath="url(#yax-grid-clip)">
                    <line
                      x1={toSvgX(-scaleBound)}
                      y1={toSvgY(safeA * -scaleBound)}
                      x2={toSvgX(scaleBound)}
                      y2={toSvgY(safeA * scaleBound)}
                      stroke={safeA > 0 ? '#4f46e5' : '#e11d48'}
                      strokeWidth="3"
                    />

                    {/* Τρίγωνο κλίσης από (0,0) -> (1,0) -> (1,α) */}
                    <line
                      x1={originX}
                      y1={originY}
                      x2={toSvgX(1)}
                      y2={originY}
                      stroke="#d97706"
                      strokeWidth="2.2"
                      strokeDasharray="3 2"
                    />
                    <line
                      x1={toSvgX(1)}
                      y1={originY}
                      x2={toSvgX(1)}
                      y2={toSvgY(safeA)}
                      stroke="#059669"
                      strokeWidth="2.2"
                      strokeDasharray="3 2"
                    />

                    {/* Προβολές ενεργού σημείου */}
                    {xVal !== 0 && (
                      <>
                        <line
                          x1={toSvgX(xVal)}
                          y1={toSvgY(yVal)}
                          x2={toSvgX(xVal)}
                          y2={originY}
                          stroke="#64748b"
                          strokeWidth="1.3"
                          strokeDasharray="3 3"
                        />
                        <line
                          x1={toSvgX(xVal)}
                          y1={toSvgY(yVal)}
                          x2={originX}
                          y2={toSvgY(yVal)}
                          stroke="#64748b"
                          strokeWidth="1.3"
                          strokeDasharray="3 3"
                        />
                      </>
                    )}
                  </g>

                  {/* Αρχή αξόνων Ο(0, 0) */}
                  <circle cx={originX} cy={originY} r="4.5" fill="#0f172a" />

                  {/* Ενεργό σημείο (x, αx) — πάντα ορατό μέσα στο σχήμα */}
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
                    <line x1="40" y1="168" x2="290" y2="168" stroke="#1e293b" strokeWidth="2" />
                    <line x1="56" y1="20" x2="56" y2="184" stroke="#1e293b" strokeWidth="2" />
                    <line x1="56" y1="168" x2="256" y2="36" stroke="#4f46e5" strokeWidth="2.8" />
                    <circle cx="56" cy="168" r="4.5" fill="#0f172a" />
                    <text x="64" y="182" fontSize="10" fontWeight="800" fill="#1e293b" fontFamily="monospace">
                      Ο(0,0)
                    </text>
                    <circle cx="136" cy="115" r="4.5" fill="#059669" />
                    <text x="144" y="118" fontSize="10" fontWeight="800" fill="#064e3b" fontFamily="monospace">
                      (1, 80)
                    </text>
                    <circle cx="256" cy="36" r="5" fill="#e11d48" />
                    <text x="180" y="32" fontSize="10.5" fontWeight="900" fill="#9f1239" fontFamily="monospace">
                      (2.5, 200)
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
                    <line x1="40" y1="100" x2="280" y2="100" stroke="#1e293b" strokeWidth="2" />
                    <line x1="160" y1="16" x2="160" y2="184" stroke="#1e293b" strokeWidth="2" />
                    <line x1="112" y1="28" x2="208" y2="172" stroke="#e11d48" strokeWidth="2.6" />
                    <circle cx="120" cy="40" r="4.5" fill="#4f46e5" />
                    <text x="58" y="38" fontSize="10" fontWeight="900" fill="#1e1b4b" fontFamily="monospace">
                      Α(-2, 6)
                    </text>
                    <circle cx="160" cy="100" r="4" fill="#0f172a" />
                    <circle cx="202" cy="163" r="4.5" fill="#059669" />
                    <text x="208" y="166" fontSize="10" fontWeight="900" fill="#064e3b" fontFamily="monospace">
                      Β(3, -9)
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
                        <td className="px-4 py-3 break-words [overflow-wrap:anywhere]">
                          <span className="inline-flex flex-wrap items-center gap-1.5">
                            <span>α ＝</span>
                            <Frac num="6" den="-2" small />
                            <span>＝ -3</span>
                          </span>
                        </td>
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
                    <div className="font-mono">α ＝ 6 : (-2) ＝ -3 ⇒ y ＝ -3x</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="font-extrabold text-amber-800 mb-1">{t.prob2Step3}</div>
                    <div className="font-mono">{t.prob2Step3Val}</div>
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
            href="/b-gymnasiou/16-yax-ask"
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