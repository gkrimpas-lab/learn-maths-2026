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
  if (den === 0) return { exact: false, isInt: false, num: 0, den: 1, val: 0 };
  if (num === 0) return { exact: true, isInt: true, num: 0, den: 1, val: 0 };
  const sign = (num < 0) !== (den < 0) ? -1 : 1;
  const aNum = Math.abs(num);
  const aDen = Math.abs(den);
  const g = gcdInt(aNum, aDen);
  const sNum = sign * (aNum / g);
  const sDen = aDen / g;
  return {
    exact: true,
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
    pageTitle: "Επίλυση Ρεαλιστικών Προβλημάτων με Εξισώσεις 1ου Βαθμού | Κεφ. 12 | Β' Γυμνασίου",
    metaDesc:
      "Μεθοδολογία επίλυσης ρεαλιστικών προβλημάτων με εξισώσεις πρώτου βαθμού στη Β' Γυμνασίου: επιλογή αγνώστου, διατύπωση εξίσωσης, λύση, έλεγχος και απάντηση.",
    chapterBadge: "ΚΕΦΑΛΑΙΟ 12 • Β' ΓΥΜΝΑΣΙΟΥ",
    backText: "Β' Γυμνασίου",
    exercisesBtn: "ΑΣΚΗΣΕΙΣ",
    solve12Btn: "ΛΥΣΕ 12 ΑΣΚΗΣΕΙΣ",
    labBtn: "ΕΡΓΑΣΤΗΡΙΟ ΜΟΝΤΕΛΟΠΟΙΗΣΗΣ",
    heroTitle: "Μεθοδολογία Επίλυσης Ρεαλιστικών Προβλημάτων με Εξισώσεις Πρώτου Βαθμού",
    heroDesc:
      "Μάθε πώς μετατρέπουμε μια καθημερινή ή γεωμετρική κατάσταση σε αλγεβρική εξίσωση πρώτου βαθμού, πώς τη λύνουμε με ασφάλεια και πώς ελέγχουμε αν το αποτέλεσμα βγάζει ρεαλιστικό νόημα.",
    card1Title: "Βήμα 1 και 2: Επιλογή Αγνώστου και Έκφραση Ποσοτήτων",
    card1Body:
      "Διαβάζουμε προσεκτικά τι ζητά το πρόβλημα και ορίζουμε με σαφήνεια τον άγνωστο x (μαζί με τη μονάδα μέτρησης, π.χ. €, km, kg, cm). Εκφράζουμε τις υπόλοιπες ποσότητες του προβλήματος με όρους του x.",
    card1Ex1: "Αν η τιμή ενός εισιτηρίου είναι x €, τότε 4 εισιτήρια κοστίζουν 4x €.",
    card1Ex2: "Αν το πλάτος ορθογωνίου είναι x cm και το μήκος κατά 5 cm μεγαλύτερο, το μήκος είναι (x ＋ 5) cm.",
    card2Title: "Βήμα 3: Διατύπωση Εξίσωσης από τη Σχέση των Ποσοτήτων",
    card2Body:
      "Εντοπίζουμε τη λέξη ή την έννοια που συνδέει δύο ποσότητες με ισότητα («συνολικά», «όσο και», «ίσο με», «περίμετρος», «υπόλοιπο»).",
    card2Rule: "Αριστερό μέλος (ποσότητα με x) ＝ Δεξί μέλος (γνωστή τιμή ή δεύτερη ποσότητα)",
    card2Tip: "Πάντα χρησιμοποιούμε τις ίδιες μονάδες μέτρησης και στα δύο μέλη της εξίσωσης!",
    card3Title: "Βήμα 4: Επίλυση της Εξίσωσης",
    card3Body:
      "Λύνουμε την εξίσωση πρώτου βαθμού εφαρμόζοντας τις ιδιότητες της ισότητας / αντίθετες πράξεις με σωστή σειρά και προσοχή στα πρόσημα.",
    card3Ex1: "Παράδειγμα 1: 3x ＋ 6 ＝ 27",
    card3Ex2: "Παράδειγμα 2: 2(x － 4) ＝ 18",
    card3Ex3: "Παράδειγμα 3: 5x － 9 ＝ 2x ＋ 12",
    card4Title: "Βήμα 5 και 6: Έλεγχος στην Κατάσταση και Τελική Απάντηση",
    card4Body:
      "Ελέγχουμε αν η τιμή του x ικανοποιεί όλα τα δεδομένα της εκφώνησης και αν είναι ρεαλιστική (π.χ. μήκος, ηλικία ή πλήθος τεμαχίων δεν είναι αρνητικός αριθμός), και γράφουμε πλήρη απάντηση με μονάδες.",
    card4SvgAria: "Διάγραμμα 6 βημάτων μοντελοποίησης προβλήματος με εξίσωση",
    svgFlowStep1: "1. x και Όροι",
    svgFlowStep2: "2. Εξίσωση",
    svgFlowStep3: "3. Έλεγχος",
    labBadge: "ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ ΜΟΝΤΕΛΟΠΟΙΗΣΗΣ",
    labTitle: "Εργαστήριο Μετατροπής Κειμένου σε Εξίσωση και Λύση προβλήματος",
    labDesc:
      "Επίλεξε ρεαλιστικό σενάριο, ρύθμισε τις παραμέτρους με τα sliders και παρακολούθησε πώς διαμορφώνεται η εξίσωση, λύνεται το x και υπολογίζονται οι επιμέρους ποσότητες.",
    scen1Tab: "1. Αγορές και Πάγιο",
    scen2Tab: "2. Περίμετρος Ορθογωνίου",
    scen3Tab: "3. Ταχύτητα και Απόσταση",
    statementBadge: "ΕΚΦΩΝΗΣΗ ΠΡΟΒΛΗΜΑΤΟΣ",
    sliderQtyLabel: "Πλήθος / Συντελεστής (α):",
    sliderFixedLabel: "Σταθερή προσθήκη (β):",
    sliderTotalLabel: "Συνολικό αποτέλεσμα (γ):",
    sliderExtraSideLabel: "Διαφορά μήκους − πλάτους (δ):",
    sliderPerimLabel: "Περίμετρος (Π):",
    sliderSpeedLabel: "Ταχύτητα (km/h):",
    sliderExtraKmLabel: "Επιπλέον απόσταση (km):",
    sliderTotalKmLabel: "Συνολική απόσταση (km):",
    eqBoxTitle: "Διατυπωμένη Εξίσωση",
    solBoxTitle: "Λύση & Ερμηνεία",
    lengthShort: "Μήκος",
    perimSym: "Π",
    labSvgAria: "Διάγραμμα μοντελοποίησης ρεαλιστικού προβλήματος",
    problemsHeading: "Λυμένα Προβλήματα Εφαρμογής",
    prob1Badge: "ΠΡΟΒΛΗΜΑ 1 • ΚΟΣΤΟΣ ΚΑΙ ΚΑΤΑΝΟΜΗ",
    prob1Title:
      "Ένα σχολείο οργανώνει εκπαιδευτική επίσκεψη. Η ενοικίαση του λεωφορείου κοστίζει 180 € και κάθε μαθητής πληρώνει 12 € για εισιτήρια/δραστηριότητες. Αν το συνολικό κόστος που συγκεντρώθηκε είναι 468 €, πόσοι μαθητές (x) συμμετείχαν;",
    prob1SvgAria: "Σχήμα κατανομής κόστους 180 + 12x = 468",
    prob1Step1: "1. Άγνωστος x",
    prob1Step1Val: "x ＝ πλήθος μαθητών",
    prob1Step2: "2. Εξίσωση",
    prob1Step3: "3. Επίλυση",
    prob1Step4: "4. Έλεγχος",
    prob1Final: "Τελική Απάντηση: Συμμετείχαν x ＝ 24 μαθητές.",
    prob2Badge: "ΠΡΟΒΛΗΜΑ 2 • ΓΕΩΜΕΤΡΙΚΟ ΠΡΟΒΛΗΜΑ",
    prob2Title:
      "Σε ένα ορθογώνιο παραλληλόγραμμο το μήκος είναι κατά 7 cm μεγαλύτερο από το πλάτος x. Αν η περίμετρος του ορθογωνίου είναι 54 cm, να βρείτε το πλάτος x και το μήκος του.",
    prob2SvgAria: "Ορθογώνιο με πλάτος x και μήκος x + 7",
    prob2Step1: "1. Πλευρές με όρους του x",
    prob2Step1Val: "Πλάτος: x cm, Μήκος: (x ＋ 7) cm",
    prob2Step2: "2. Εξίσωση περιμέτρου",
    prob2Step3: "3. Επίλυση για το x",
    prob2Step4: "4. Εύρεση μήκους & έλεγχος",
    prob2Step4Val: "Μήκος ＝ 10 ＋ 7 ＝ 17 cm, Π ＝ 2(10＋17) ＝ 54",
    prob2Final: "Τελική Απάντηση: Το πλάτος είναι x ＝ 10 cm και το μήκος είναι 17 cm.",
    colStep: "Βήμα",
    colAnalysis: "Ανάλυση / Υπολογισμός",
    alertTitle: "Προσοχή! Τα 3 πιο Κλασικά Λάθη στα Προβλήματα με Εξισώσεις",
    err1Bold: "Λάθος ορισμός αγνώστου:",
    err1Text: "Δεν ξεκαθαρίζουμε τι ακριβώς παριστάνει το x (π.χ. μπερδεύουμε το πλάτος με το μήκος ή την τιμή τεμαχίου με το σύνολο).",
    err2Bold: "Ασύμβατες μονάδες μέτρησης:",
    err2Text: "Προσθέτουμε ή εξισώνουμε ποσότητες σε διαφορετικές μονάδες (π.χ. λεπτά με ώρες ή cm με m) χωρίς πρώτα να τις μετατρέψουμε.",
    err3Bold: "Παράλειψη ελέγχου ρεαλιστικότητας:",
    err3Text: "Δεν ελέγχουμε αν η λύση βγάζει νόημα στην εκφώνηση (π.χ. αρνητικός αριθμός μαθητών ή μήκους).",
    bottomTitle: "Έτοιμος να λύσεις ρεαλιστικά προβλήματα με εξισώσεις;",
    bottomDesc:
      "Δοκίμασε τις δυνάμεις σου σε 12 δυναμικές ασκήσεις με προβλήματα και μοντελοποίηση.",
    bottomBtn: "ΞΕΚΙΝΑ ΤΙΣ ΑΣΚΗΣΕΙΣ",
    schemaName: "Επίλυση Ρεαλιστικών Προβλημάτων με Εξισώσεις Πρώτου Βαθμού",
  },
  en: {
    pageTitle: "Solving Real-World Problems with Linear Equations | Ch. 12 | 8th Grade",
    metaDesc:
      "Methodology for solving real-world problems with first-degree equations in Grade 8: defining the unknown, setting up the equation, solving, checking, and answering.",
    chapterBadge: "CHAPTER 12 • 8TH GRADE",
    backText: "Grade 8",
    exercisesBtn: "EXERCISES",
    solve12Btn: "SOLVE 12 EXERCISES",
    labBtn: "MODELING LAB",
    heroTitle: "Methodology for Solving Real-World Problems with Linear Equations",
    heroDesc:
      "Learn how to translate an everyday or geometric situation into a first-degree equation, solve it accurately, and check whether the result makes real-world sense.",
    card1Title: "Steps 1 and 2: Defining the Unknown and Expressing Quantities",
    card1Body:
      "Read carefully what the problem asks and define unknown x clearly (with its unit, such as €, km, kg, cm). Express the remaining quantities in terms of x.",
    card1Ex1: "If one ticket costs x €, then 4 tickets cost 4x €.",
    card1Ex2: "If rectangle width is x cm and length is 5 cm longer, length is (x ＋ 5) cm.",
    card2Title: "Step 3: Setting Up the Equation",
    card2Body:
      "Identify the relationship of equality between quantities ('total', 'equals', 'the same as', 'perimeter', 'remaining').",
    card2Rule: "Left side (expression in x) ＝ Right side (known value or second expression)",
    card2Tip: "Always use matching units on both sides of the equation!",
    card3Title: "Step 4: Solving the Equation",
    card3Body:
      "Solve the first-degree equation using properties of equality / inverse operations in proper order and with careful signs.",
    card3Ex1: "Example 1: 3x ＋ 6 ＝ 27",
    card3Ex2: "Example 2: 2(x － 4) ＝ 18",
    card3Ex3: "Example 3: 5x － 9 ＝ 2x ＋ 12",
    card4Title: "Steps 5 and 6: Checking Context and Final Answer",
    card4Body:
      "Check that x satisfies every condition in the problem and is realistic (lengths, ages, or counts cannot be negative), then state the final answer with units.",
    card4SvgAria: "Diagram of modeling a word problem with an equation",
    svgFlowStep1: "1. x and Terms",
    svgFlowStep2: "2. Equation",
    svgFlowStep3: "3. Check",
    labBadge: "INTERACTIVE MODELING LAB",
    labTitle: "Text-to-Equation and Solution Lab",
    labDesc:
      "Choose a real-world scenario, adjust parameters with the sliders, and watch how the equation forms, solves for x, and computes all quantities.",
    scen1Tab: "1. Fixed and Per-Unit Cost",
    scen2Tab: "2. Rectangle Perimeter",
    scen3Tab: "3. Speed and Distance",
    statementBadge: "PROBLEM STATEMENT",
    sliderQtyLabel: "Multiplier / per-unit (a):",
    sliderFixedLabel: "Fixed addend (b):",
    sliderTotalLabel: "Total amount (c):",
    sliderExtraSideLabel: "Length − width difference (d):",
    sliderPerimLabel: "Perimeter (P):",
    sliderSpeedLabel: "Speed (km/h):",
    sliderExtraKmLabel: "Extra distance (km):",
    sliderTotalKmLabel: "Total distance (km):",
    eqBoxTitle: "Formed Equation",
    solBoxTitle: "Solution & Interpretation",
    lengthShort: "Length",
    perimSym: "P",
    labSvgAria: "Diagram modeling a real-world equation problem",
    problemsHeading: "Solved Application Problems",
    prob1Badge: "PROBLEM 1 • COST AND ALLOCATION",
    prob1Title:
      "A school organizes a field trip. Bus rental costs 180 € and each student pays 12 € for activities. If the total collected is 468 €, how many students (x) joined?",
    prob1SvgAria: "Cost model diagram for 180 + 12x = 468",
    prob1Step1: "1. Unknown x",
    prob1Step1Val: "x ＝ number of students",
    prob1Step2: "2. Equation",
    prob1Step3: "3. Solution",
    prob1Step4: "4. Check",
    prob1Final: "Final Answer: x ＝ 24 students joined.",
    prob2Badge: "PROBLEM 2 • GEOMETRY PROBLEM",
    prob2Title:
      "In a rectangle, the length is 7 cm longer than the width x. If the perimeter of the rectangle is 54 cm, find the width x and the length.",
    prob2SvgAria: "Rectangle with width x and length x + 7",
    prob2Step1: "1. Sides in terms of x",
    prob2Step1Val: "Width: x cm, Length: (x ＋ 7) cm",
    prob2Step2: "2. Perimeter equation",
    prob2Step3: "3. Solve for x",
    prob2Step4: "4. Find length & check",
    prob2Step4Val: "Length ＝ 10 ＋ 7 ＝ 17 cm, P ＝ 2(10＋17) ＝ 54",
    prob2Final: "Final Answer: The width is x ＝ 10 cm and the length is 17 cm.",
    colStep: "Step",
    colAnalysis: "Analysis / Calculation",
    alertTitle: "Watch Out! Top 3 Classic Mistakes in Equation Word Problems",
    err1Bold: "Unclear definition of x:",
    err1Text: "Not stating clearly what x stands for (confusing width with length, or unit price with total).",
    err2Bold: "Mismatched units:",
    err2Text: "Combining quantities in different units (such as minutes and hours, or cm and m) without converting first.",
    err3Bold: "Skipping realism check:",
    err3Text: "Not checking whether the solution makes sense in context (such as negative counts or lengths).",
    bottomTitle: "Ready to solve real-world problems with equations?",
    bottomDesc:
      "Test your skills on 12 dynamic word problems and modeling exercises.",
    bottomBtn: "START EXERCISES",
    schemaName: "Solving Real-World Problems with Linear Equations",
  },
};

export default function EksisoseisProblimataTheoryPage() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const [scen, setScen] = useState('cost'); // 'cost' | 'perim' | 'speed'

  // Scenario 1: a*x + b = c
  const [costA, setCostA] = useState(12);
  const [costB, setCostB] = useState(170);
  const [costC, setCostC] = useState(468);

  // Scenario 2: 2*(x + x + d) = P => 4x + 2d = P
  const [diffSide, setDiffSide] = useState(11);
  const [perimVal, setPerimVal] = useState(64);

  // Scenario 3: v*x + extraKm = totalKm
  const [speedV, setSpeedV] = useState(60);
  const [extraKm, setExtraKm] = useState(30);
  const [totalKm, setTotalKm] = useState(280);

  // Scenario 1 Fraction
  const safeCostA = costA === 0 ? 1 : costA;
  const costDiff = costC - costB;
  const costFrac = reduceFraction(costDiff, safeCostA);

  // Scenario 2 Fraction
  const perimInner = perimVal - 2 * diffSide;
  const widthFrac = reduceFraction(perimInner, 4);

  // Scenario 3 Fraction
  const safeV = speedV === 0 ? 1 : speedV;
  const kmDiff = totalKm - extraKm;
  const hoursFrac = reduceFraction(kmDiff, safeV);

  const dynamicStatement =
    scen === 'cost'
      ? isEn
        ? `A service has a fixed fee of ${costB} € plus ${safeCostA} € per unit (x). If the total cost is ${costC} €, find x.`
        : `Μια αγορά έχει σταθερή επιβάρυνση ${costB} € και επιπλέον ${safeCostA} € ανά τεμάχιο (x). Αν το συνολικό ποσό είναι ${costC} €, να βρείτε το x.`
      : scen === 'perim'
      ? isEn
        ? `A rectangle has width x cm and length (x ＋ ${diffSide}) cm. If its perimeter is ${perimVal} cm, find the width x.`
        : `Ένα ορθογώνιο έχει πλάτος x cm και μήκος (x ＋ ${diffSide}) cm. Αν η περίμετρός του είναι ${perimVal} cm, να βρείτε το πλάτος x.`
      : isEn
      ? `A vehicle travels at ${safeV} km/h for x hours and then covers ${extraKm} km more, reaching ${totalKm} km in total. Find x.`
      : `Ένα όχημα κινείται με σταθερή ταχύτητα ${safeV} km/h για x ώρες και στη συνέχεια διανύει ακόμη ${extraKm} km, φτάνοντας συνολικά τα ${totalKm} km. Να βρείτε το x.`;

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
    url: `${baseUrl}/b-gymnasiou/13-eksisoseis-problimata`,
    provider: {
      '@id': 'https://learnmaths.gr/#organization',
    },
  };

  const actionButton = (
    <Link
      href="/b-gymnasiou/13-eksisoseis-problimata-ask"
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
                href="/b-gymnasiou/13-eksisoseis-problimata-ask"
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
                <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-200 font-semibold text-indigo-950 break-words [overflow-wrap:anywhere]">
                  {t.card1Ex1}
                </div>
                <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 font-semibold text-sky-950 break-words [overflow-wrap:anywhere]">
                  {t.card1Ex2}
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

              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 font-mono font-black text-xs sm:text-sm text-emerald-950 mb-3 break-words [overflow-wrap:anywhere]">
                {t.card2Rule}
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

              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 font-mono font-black text-xs sm:text-sm text-amber-950 space-y-2 break-words [overflow-wrap:anywhere]">
                <div>{t.card3Ex1}</div>
                <div>{t.card3Ex2}</div>
                <div>{t.card3Ex3}</div>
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
                  viewBox="0 0 420 64"
                  className="w-full h-auto max-w-full block select-none"
                  role="img"
                  aria-label={t.card4SvgAria}
                >
                  <rect x="8" y="12" width="124" height="40" rx="8" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.6" />
                  <text x="70" y="36" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e1b4b" fontFamily="monospace">
                    {t.svgFlowStep1}
                  </text>
                  <text x="143" y="36" textAnchor="middle" fontSize="13" fontWeight="900" fill="#4f46e5">
                    →
                  </text>
                  <rect x="154" y="12" width="114" height="40" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="1.6" />
                  <text x="211" y="36" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#78350f" fontFamily="monospace">
                    {t.svgFlowStep2}
                  </text>
                  <text x="279" y="36" textAnchor="middle" fontSize="13" fontWeight="900" fill="#059669">
                    →
                  </text>
                  <rect x="290" y="12" width="122" height="40" rx="8" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
                  <text x="351" y="36" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#064e3b" fontFamily="monospace">
                    {t.svgFlowStep3}
                  </text>
                </svg>
              </div>
            </div>
          </article>
        </section>

        {/* 3. ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ ΜΟΝΤΕΛΟΠΟΙΗΣΗΣ */}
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
                onClick={() => setScen('cost')}
                className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                  scen === 'cost'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                {t.scen1Tab}
              </button>
              <button
                type="button"
                onClick={() => setScen('perim')}
                className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                  scen === 'perim'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                {t.scen2Tab}
              </button>
              <button
                type="button"
                onClick={() => setScen('speed')}
                className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                  scen === 'speed'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                {t.scen3Tab}
              </button>
            </div>
          </div>

          {/* Εκφώνηση Προβλήματος */}
          <div className="mt-5 rounded-2xl bg-indigo-50/80 border border-indigo-200 p-4 sm:p-5 min-w-0">
            <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 mb-1">
              {toCleanUppercase(t.statementBadge)}
            </div>
            <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed break-words [overflow-wrap:anywhere]">
              {dynamicStatement}
            </p>
          </div>

          {scen === 'cost' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pt-6 items-center min-w-0">
              <div className="lg:col-span-5 space-y-5 min-w-0">
                <div>
                  <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                    <span>{t.sliderQtyLabel}</span>
                    <span className="text-indigo-700 font-black font-mono text-base">{safeCostA}</span>
                  </div>
                  <CustomSlider
                    min={2}
                    max={25}
                    step={1}
                    value={safeCostA}
                    onChange={(v) => setCostA(v === 0 ? 1 : v)}
                    accentColor="indigo"
                    ariaLabel={t.sliderQtyLabel}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                    <span>{t.sliderFixedLabel}</span>
                    <span className="text-amber-700 font-black font-mono text-base">{costB} €</span>
                  </div>
                  <CustomSlider
                    min={0}
                    max={300}
                    step={10}
                    value={costB}
                    onChange={setCostB}
                    accentColor="amber"
                    ariaLabel={t.sliderFixedLabel}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                    <span>{t.sliderTotalLabel}</span>
                    <span className="text-emerald-700 font-black font-mono text-base">{costC} €</span>
                  </div>
                  <CustomSlider
                    min={20}
                    max={800}
                    step={2}
                    value={costC}
                    onChange={setCostC}
                    accentColor="emerald"
                    ariaLabel={t.sliderTotalLabel}
                  />
                </div>
              </div>

              <div className="lg:col-span-7 min-w-0 space-y-4">
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                    {t.eqBoxTitle}
                  </div>
                  <div className="font-mono text-lg sm:text-2xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
                    {safeCostA}x {fmtSigned(costB)} ＝ {costC}
                  </div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 pt-2">
                    {t.solBoxTitle}
                  </div>
                  <div className="font-mono text-sm sm:text-base text-slate-800 space-y-1">
                    <div>
                      1) {safeCostA}x ＝ {costC} {fmtSigned(-costB)} ＝ {costDiff}
                    </div>
                    <div className="inline-flex flex-wrap items-center gap-1.5 font-black text-emerald-800">
                      <span>2) x ＝</span>
                      <Frac num={costDiff} den={safeCostA} small />
                      {!costFrac.isInt && Math.abs(costDiff) !== Math.abs(costFrac.num) ? (
                        <span className="inline-flex items-center gap-1">
                          <span>＝</span>
                          <Frac num={costFrac.num} den={costFrac.den} small />
                        </span>
                      ) : null}
                      {costFrac.isInt ? <span>＝ {costFrac.val}</span> : null}
                    </div>
                  </div>
                </div>

                <div className="w-full overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 p-2.5">
                  <svg
                    viewBox="0 0 430 64"
                    className="w-full h-auto max-w-full block select-none"
                    role="img"
                    aria-label={t.labSvgAria}
                  >
                    <rect x="8" y="10" width="156" height="44" rx="9" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.6" />
                    <text x="86" y="37" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e1b4b" fontFamily="monospace">
                      {safeCostA}x {fmtSigned(costB)}
                    </text>
                    <text x="177" y="37" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#475569">
                      ＝
                    </text>
                    <rect x="190" y="10" width="92" height="44" rx="9" fill="#fef3c7" stroke="#d97706" strokeWidth="1.6" />
                    <text x="236" y="37" textAnchor="middle" fontSize="12" fontWeight="800" fill="#78350f" fontFamily="monospace">
                      {costC}
                    </text>
                    <rect x="294" y="10" width="128" height="44" rx="9" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
                    {costFrac.isInt ? (
                      <text x="358" y="37" textAnchor="middle" fontSize="13" fontWeight="900" fill="#064e3b" fontFamily="monospace">
                        x ＝ {costFrac.val}
                      </text>
                    ) : (
                      <g fontFamily="monospace" fontWeight="900" fill="#064e3b">
                        <text x="330" y="37" textAnchor="middle" fontSize="12.5">
                          x ＝
                        </text>
                        <text x="380" y="27" textAnchor="middle" fontSize="11.5">
                          {costFrac.num}
                        </text>
                        <line x1="360" y1="32" x2="400" y2="32" stroke="#064e3b" strokeWidth="1.8" />
                        <text x="380" y="46" textAnchor="middle" fontSize="11.5">
                          {costFrac.den}
                        </text>
                      </g>
                    )}
                  </svg>
                </div>
              </div>
            </div>
          )}

          {scen === 'perim' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pt-6 items-center min-w-0">
              <div className="lg:col-span-5 space-y-5 min-w-0">
                <div>
                  <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                    <span>{t.sliderExtraSideLabel}</span>
                    <span className="text-amber-700 font-black font-mono text-base">{diffSide} cm</span>
                  </div>
                  <CustomSlider
                    min={1}
                    max={15}
                    step={1}
                    value={diffSide}
                    onChange={setDiffSide}
                    accentColor="amber"
                    ariaLabel={t.sliderExtraSideLabel}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                    <span>{t.sliderPerimLabel}</span>
                    <span className="text-indigo-700 font-black font-mono text-base">{perimVal} cm</span>
                  </div>
                  <CustomSlider
                    min={20}
                    max={120}
                    step={2}
                    value={perimVal}
                    onChange={setPerimVal}
                    accentColor="indigo"
                    ariaLabel={t.sliderPerimLabel}
                  />
                </div>
              </div>

              <div className="lg:col-span-7 min-w-0 space-y-4">
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                    {t.eqBoxTitle}
                  </div>
                  <div className="font-mono text-lg sm:text-xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
                    2(x ＋ x ＋ {diffSide}) ＝ {perimVal} ⇔ 4x ＋ {2 * diffSide} ＝ {perimVal}
                  </div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 pt-2">
                    {t.solBoxTitle}
                  </div>
                  <div className="font-mono text-sm sm:text-base text-slate-800 space-y-1">
                    <div>1) 4x ＝ {perimVal} － {2 * diffSide} ＝ {perimInner}</div>
                    <div className="inline-flex flex-wrap items-center gap-1.5 font-black text-emerald-800">
                      <span>2) x ＝</span>
                      <Frac num={perimInner} den={4} small />
                      {!widthFrac.isInt && Math.abs(perimInner) !== Math.abs(widthFrac.num) ? (
                        <span className="inline-flex items-center gap-1">
                          <span>＝</span>
                          <Frac num={widthFrac.num} den={widthFrac.den} small />
                          <span>cm</span>
                        </span>
                      ) : null}
                      {widthFrac.isInt ? <span>＝ {widthFrac.val} cm</span> : null}
                    </div>
                  </div>
                </div>

                <div className="w-full overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 p-3">
                  <svg
                    viewBox="0 0 380 106"
                    className="w-full h-auto max-w-full block select-none"
                    role="img"
                    aria-label={t.labSvgAria}
                  >
                    <rect x="88" y="16" width="214" height="56" rx="8" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                    <text x="195" y="49" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#1e1b4b" fontFamily="monospace">
                      {t.perimSym} ＝ {perimVal} cm
                    </text>
                    <text x="195" y="92" textAnchor="middle" fontSize="12" fontWeight="800" fill="#334155" fontFamily="monospace">
                      {t.lengthShort}: x ＋ {diffSide} cm
                    </text>

                    {widthFrac.isInt ? (
                      <text x="44" y="49" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#059669" fontFamily="monospace">
                        x ＝ {widthFrac.val}
                      </text>
                    ) : (
                      <g fontFamily="monospace" fontWeight="900" fill="#059669">
                        <text x="24" y="49" textAnchor="middle" fontSize="12">
                          x＝
                        </text>
                        <text x="60" y="38" textAnchor="middle" fontSize="11.5">
                          {widthFrac.num}
                        </text>
                        <line x1="44" y1="43" x2="76" y2="43" stroke="#059669" strokeWidth="1.8" />
                        <text x="60" y="57" textAnchor="middle" fontSize="11.5">
                          {widthFrac.den}
                        </text>
                      </g>
                    )}
                  </svg>
                </div>
              </div>
            </div>
          )}

          {scen === 'speed' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pt-6 items-center min-w-0">
              <div className="lg:col-span-5 space-y-5 min-w-0">
                <div>
                  <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                    <span>{t.sliderSpeedLabel}</span>
                    <span className="text-indigo-700 font-black font-mono text-base">{safeV} km/h</span>
                  </div>
                  <CustomSlider
                    min={30}
                    max={120}
                    step={5}
                    value={safeV}
                    onChange={(v) => setSpeedV(v === 0 ? 10 : v)}
                    accentColor="indigo"
                    ariaLabel={t.sliderSpeedLabel}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                    <span>{t.sliderExtraKmLabel}</span>
                    <span className="text-amber-700 font-black font-mono text-base">{extraKm} km</span>
                  </div>
                  <CustomSlider
                    min={0}
                    max={100}
                    step={5}
                    value={extraKm}
                    onChange={setExtraKm}
                    accentColor="amber"
                    ariaLabel={t.sliderExtraKmLabel}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                    <span>{t.sliderTotalKmLabel}</span>
                    <span className="text-emerald-700 font-black font-mono text-base">{totalKm} km</span>
                  </div>
                  <CustomSlider
                    min={60}
                    max={480}
                    step={10}
                    value={totalKm}
                    onChange={setTotalKm}
                    accentColor="emerald"
                    ariaLabel={t.sliderTotalKmLabel}
                  />
                </div>
              </div>

              <div className="lg:col-span-7 min-w-0 space-y-4">
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                    {t.eqBoxTitle}
                  </div>
                  <div className="inline-block rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-emerald-600 p-[2px] shadow-sm">
                    <div className="rounded-[14px] bg-white px-4 py-2 font-mono text-lg sm:text-2xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
                      {safeV}x ＋ {extraKm} ＝ {totalKm}
                    </div>
                  </div>

                  <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 pt-2">
                    {t.solBoxTitle}
                  </div>
                  <div className="font-mono text-sm sm:text-base text-slate-800 space-y-1">
                    <div>1) {safeV}x ＝ {totalKm} － {extraKm} ＝ {kmDiff}</div>
                    <div className="inline-flex flex-wrap items-center gap-1.5 font-black text-emerald-800">
                      <span>2) x ＝</span>
                      <Frac num={kmDiff} den={safeV} small />
                      {!hoursFrac.isInt && Math.abs(kmDiff) !== Math.abs(hoursFrac.num) ? (
                        <span className="inline-flex items-center gap-1">
                          <span>＝</span>
                          <Frac num={hoursFrac.num} den={hoursFrac.den} small />
                          <span>h</span>
                        </span>
                      ) : null}
                      {hoursFrac.isInt ? <span>＝ {hoursFrac.val} h</span> : null}
                    </div>
                  </div>
                </div>

                <div className="w-full overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 p-2.5">
                  <svg
                    viewBox="0 0 430 64"
                    className="w-full h-auto max-w-full block select-none"
                    role="img"
                    aria-label={t.labSvgAria}
                  >
                    <rect x="8" y="10" width="136" height="44" rx="9" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.6" />
                    <text x="76" y="37" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e1b4b" fontFamily="monospace">
                      {safeV}x km
                    </text>
                    <rect x="154" y="10" width="122" height="44" rx="9" fill="#fef3c7" stroke="#d97706" strokeWidth="1.6" />
                    <text x="215" y="37" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#78350f" fontFamily="monospace">
                      ＋ {extraKm} km
                    </text>
                    <rect x="286" y="10" width="136" height="44" rx="9" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
                    {hoursFrac.isInt ? (
                      <text x="354" y="37" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#064e3b" fontFamily="monospace">
                        x ＝ {hoursFrac.val} h
                      </text>
                    ) : (
                      <g fontFamily="monospace" fontWeight="900" fill="#064e3b">
                        <text x="318" y="37" textAnchor="middle" fontSize="12">
                          x ＝
                        </text>
                        <text x="364" y="27" textAnchor="middle" fontSize="11">
                          {hoursFrac.num}
                        </text>
                        <line x1="346" y1="32" x2="382" y2="32" stroke="#064e3b" strokeWidth="1.8" />
                        <text x="364" y="46" textAnchor="middle" fontSize="11">
                          {hoursFrac.den}
                        </text>
                        <text x="401" y="37" textAnchor="middle" fontSize="11.5">
                          h
                        </text>
                      </g>
                    )}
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
                    viewBox="0 0 360 112"
                    className="w-full h-auto max-w-full block select-none"
                    role="img"
                    aria-label={t.prob1SvgAria}
                  >
                    <rect x="16" y="16" width="110" height="36" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
                    <text x="71" y="39" textAnchor="middle" fontSize="12" fontWeight="800" fill="#78350f" fontFamily="monospace">
                      180 €
                    </text>
                    <rect x="134" y="16" width="210" height="36" rx="8" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
                    <text x="239" y="39" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e1b4b" fontFamily="monospace">
                      12 · x €
                    </text>
                    <rect x="16" y="60" width="328" height="36" rx="8" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
                    <text x="180" y="83" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#064e3b" fontFamily="monospace">
                      ＝ 468 €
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
                        <td className="px-4 py-3 break-words [overflow-wrap:anywhere]">180 ＋ 12x ＝ 468</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-sans font-bold text-slate-800 break-words [overflow-wrap:anywhere]">
                          {t.prob1Step3}
                        </td>
                        <td className="px-4 py-3 break-words [overflow-wrap:anywhere]">
                          <span className="inline-flex flex-wrap items-center gap-1.5">
                            <span>12x ＝ 288 ⇔ x ＝</span>
                            <Frac num="288" den="12" small />
                            <span>＝ 24</span>
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-sans font-bold text-slate-800 break-words [overflow-wrap:anywhere]">
                          {t.prob1Step4}
                        </td>
                        <td className="px-4 py-3 break-words [overflow-wrap:anywhere]">180 ＋ 12 · 24 ＝ 180 ＋ 288 ＝ 468</td>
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
                    <div className="font-mono">180 ＋ 12x ＝ 468</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="font-extrabold text-indigo-800 mb-1">{t.prob1Step3}</div>
                    <div className="font-mono">12x ＝ 288 ⇔ x ＝ 24</div>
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
                    viewBox="0 0 360 132"
                    className="w-full h-auto max-w-full block select-none"
                    role="img"
                    aria-label={t.prob2SvgAria}
                  >
                    <rect x="64" y="20" width="224" height="64" rx="6" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                    <text x="176" y="56" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1e1b4b" fontFamily="monospace">
                      {t.perimSym} ＝ 54 cm
                    </text>
                    <text x="176" y="106" textAnchor="middle" fontSize="12" fontWeight="800" fill="#334155" fontFamily="monospace">
                      {t.lengthShort}: x ＋ 7 cm
                    </text>
                    <text x="34" y="56" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#059669" fontFamily="monospace">
                      x cm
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
                        <td className="px-4 py-3 break-words [overflow-wrap:anywhere]">2(x ＋ x ＋ 7) ＝ 54 ⇔ 4x ＋ 14 ＝ 54</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-sans font-bold text-slate-800 break-words [overflow-wrap:anywhere]">
                          {t.prob2Step3}
                        </td>
                        <td className="px-4 py-3 break-words [overflow-wrap:anywhere]">
                          <span className="inline-flex flex-wrap items-center gap-1.5">
                            <span>4x ＝ 40 ⇔ x ＝</span>
                            <Frac num="40" den="4" small />
                            <span>＝ 10</span>
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-sans font-bold text-slate-800 break-words [overflow-wrap:anywhere]">
                          {t.prob2Step4}
                        </td>
                        <td className="px-4 py-3 break-words [overflow-wrap:anywhere]">{t.prob2Step4Val}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="sm:hidden space-y-2.5 text-sm">
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="font-extrabold text-amber-800 mb-1">{t.prob2Step2}</div>
                    <div className="font-mono">4x ＋ 14 ＝ 54</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="font-extrabold text-amber-800 mb-1">{t.prob2Step3}</div>
                    <div className="font-mono">{t.prob2Step4Val}</div>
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
            href="/b-gymnasiou/13-eksisoseis-problimata-ask"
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