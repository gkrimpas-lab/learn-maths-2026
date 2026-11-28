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
    pageTitle: "Έννοια Συνάρτησης, Συμμεταβολή και Πίνακας Τιμών | Κεφ. 13 | Β' Γυμνασίου",
    metaDesc:
      "Μάθε την έννοια της συνάρτησης στη Β' Γυμνασίου: συμμεταβολή μεγεθών, ανεξάρτητη και εξαρτημένη μεταβλητή, τύπος συνάρτησης και πίνακας τιμών.",
    chapterBadge: "ΚΕΦΑΛΑΙΟ 13 • Β' ΓΥΜΝΑΣΙΟΥ",
    backText: "Β' Γυμνασίου",
    exercisesBtn: "ΑΣΚΗΣΕΙΣ",
    solve12Btn: "ΛΥΣΕ 12 ΑΣΚΗΣΕΙΣ",
    labBtn: "ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ",
    heroTitle: "Έννοια της Συνάρτησης, Συμμεταβολή Μεγεθών και Πίνακας Τιμών",
    heroDesc:
      "Ανακάλυψε πώς μεταβάλλονται ταυτόχρονα δύο μεγέθη (συμμεταβολή), ποια είναι η ανεξάρτητη και ποια η εξαρτημένη μεταβλητή, τι σημαίνει ότι σε κάθε τιμή του x αντιστοιχεί μία και μοναδική τιμή του y και πώς οργανώνουμε ζεύγη τιμών σε πίνακα τιμών.",
    card1Title: "Συμμεταβολή Μεγεθών και Έννοια Συνάρτησης",
    card1Body:
      "Όταν δύο μεγέθη μεταβάλλονται ταυτόχρονα και η τιμή του ενός καθορίζεται με συγκεκριμένο κανόνα από την τιμή του άλλου, λέμε ότι το δεύτερο μέγεθος είναι συνάρτηση του πρώτου.",
    card1Rule: "Συνάρτηση: Κανόνας αντιστοίχισης όπου σε κάθε τιμή του x αντιστοιχεί μία και μοναδική τιμή του y.",
    card1SvgAria: "Διάγραμμα αντιστοίχισης ανεξάρτητης μεταβλητής x σε εξαρτημένη μεταβλητή y",
    svgIndepBox: "Ανεξάρτητη x",
    svgRuleBox: "Κανόνας f",
    svgDepBox: "Εξαρτημένη y",
    card2Title: "Ανεξάρτητη και Εξαρτημένη Μεταβλητή",
    card2Body:
      "Στη σχέση y ＝ αx ＋ β, το x ονομάζεται ανεξάρτητη μεταβλητή (μπορούμε να του δίνουμε τιμές) και το y ονομάζεται εξαρτημένη μεταβλητή (η τιμή του εξαρτάται από το x).",
    card2Ex1: "Παράδειγμα: Αν 1 kg μήλα κοστίζει 2 €, το κόστος y (σε €) εξαρτάται από τα κιλά x: y ＝ 2x.",
    card2Tip: "Αν το x αυξάνεται κατά 1 kg, το y αυξάνεται κατά 2 €.",
    card3Title: "Πίνακας Τιμών Συνάρτησης",
    card3Body:
      "Πίνακας τιμών είναι ένας πίνακας όπου καταγράφουμε επιλεγμένες τιμές της ανεξάρτητης μεταβλητής x και τις αντίστοιχες τιμές της εξαρτημένης μεταβλητής y που προκύπτουν από τον τύπο.",
    card3SampleLabel: "Για y ＝ 2x ＋ 1:",
    card4Title: "Πότε Μια Αντιστοίχιση Είναι ή Δεν Είναι Συνάρτηση",
    card4Body:
      "Για να είναι μια αντιστοίχιση συνάρτηση, κάθε τιμή της ανεξάρτητης μεταβλητής x πρέπει να οδηγεί σε μία και μόνο τιμή της εξαρτημένης μεταβλητής y.",
    card4Ok: "Συνάρτηση: Σε κάθε ώρα x αντιστοιχεί μία συγκεκριμένη απόσταση y ＝ 60x km.",
    card4No: "Όχι συνάρτηση: Αν μια τιμή x προσπαθεί να δώσει δύο διαφορετικές τιμές y ταυτόχρονα.",
    labBadge: "ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ ΣΥΝΑΡΤΗΣΗΣ",
    labTitle: "Εργαστήριο Συμμεταβολής και Δυναμικού Πίνακα Τιμών",
    labDesc:
      "Επίλεξε τύπο συνάρτησης, ρύθμισε τους συντελεστές α, β και μετακίνησε τον δείκτη x για να δεις τη συμμεταβολή του y και τον συμπληρωμένο πίνακα τιμών.",
    fnLinearTab: "1. Γραμμικός τύπος (y ＝ αx ＋ β)",
    fnPropTab: "2. Αναλογική σχέση (y ＝ αx)",
    fnOffsetTab: "3. Μετατόπιση (y ＝ x ＋ β)",
    sliderALabel: "Συντελεστής α:",
    sliderBLabel: "Σταθερός όρος β:",
    sliderXLabel: "Επιλεγμένη τιμή x:",
    activePairLabel: "Ενεργό ζεύγος (x, y):",
    tableTitle: "Πίνακας Τιμών",
    colIndep: "x (ανεξάρτητη)",
    colDep: "y (εξαρτημένη)",
    labSvgAria: "Διάγραμμα συμμεταβολής της ανεξάρτητης μεταβλητής x και της εξαρτημένης y",
    problemsHeading: "Λυμένα Προβλήματα Εφαρμογής",
    prob1Badge: "ΠΡΟΒΛΗΜΑ 1 • ΣΥΜΜΕΤΑΒΟΛΗ ΚΑΙ ΠΙΝΑΚΑΣ ΤΙΜΩΝ",
    prob1Title:
      "Ένα ταξί έχει αρχική χρέωση (σημαία) 3 € και χρεώνει 1,5 € ανά χιλιόμετρο. (α) Γράψτε τον τύπο της συνάρτησης που δίνει το συνολικό κόμιστρο y (σε €) σε συνάρτηση με τα χιλιόμετρα x. (β) Συμπληρώστε τον πίνακα τιμών για x ＝ 0, 2, 4, 6 km.",
    prob1SvgAria: "Διάγραμμα χρέωσης ταξί y = 1.5x + 3",
    prob1Step1: "1. Μεταβλητές",
    prob1Step1Val: "x: χιλιόμετρα (ανεξάρτητη), y: κόμιστρο σε € (εξαρτημένη)",
    prob1Step2: "2. Τύπος συνάρτησης",
    prob1Step2Val: "y ＝ 1,5x ＋ 3",
    prob1Step3: "3. Τιμές για x ＝ 0, 2, 4, 6",
    prob1Step3Val: "x＝0 → y＝3 €, x＝2 → y＝6 €, x＝4 → y＝9 €, x＝6 → y＝12 €",
    prob1Final: "Τελική Απάντηση: Ο τύπος είναι y ＝ 1,5x ＋ 3 και οι αντίστοιχες τιμές του y είναι 3, 6, 9, 12 (€).",
    prob2Badge: "ΠΡΟΒΛΗΜΑ 2 • ΓΕΩΜΕΤΡΙΚΗ ΣΥΜΜΕΤΑΒΟΛΗ",
    prob2Title:
      "Ένα ισόπλευρο τρίγωνο έχει πλευρά μήκους x cm. Η περίμετρός του y (σε cm) δίνεται από τον τύπο y ＝ 3x. Αν αυξήσουμε την πλευρά x κατά 2 cm, κατά πόσο αυξάνεται η περίμετρος y;",
    prob2SvgAria: "Ισόπλευρο τρίγωνο πλευράς x και περίμετρος y = 3x",
    prob2Step1: "1. Ανεξάρτητη και εξαρτημένη",
    prob2Step1Val: "x: πλευρά (ανεξάρτητη), y: περίμετρος (εξαρτημένη)",
    prob2Step2: "2. Αρχική περίμετρος",
    prob2Step2Val: "y₁ ＝ 3x",
    prob2Step3: "3. Νέα περίμετρος (πλευρά x ＋ 2)",
    prob2Step3Val: "y₂ ＝ 3(x ＋ 2) ＝ 3x ＋ 6",
    prob2Step4: "4. Μεταβολή περιμέτρου",
    prob2Step4Val: "y₂ － y₁ ＝ (3x ＋ 6) － 3x ＝ 6 cm",
    prob2Final: "Τελική Απάντηση: Η περίμετρος y αυξάνεται κατά 6 cm.",
    colStep: "Βήμα",
    colAnalysis: "Ανάλυση",
    alertTitle: "Προσοχή! Τα 3 πιο Κλασικά Λάθη στη Συνάρτηση και τον Πίνακα Τιμών",
    err1Bold: "Μπέρδεμα ανεξάρτητης και εξαρτημένης μεταβλητής:",
    err1Text: "Το x είναι η είσοδος/ανεξάρτητη μεταβλητή και το y είναι το αποτέλεσμα που εξαρτάται από το x (όχι το αντίστροφο).",
    err2Bold: "Λάθος σειρά πράξεων στον τύπο:",
    err2Text: "Στον τύπο y ＝ 2x ＋ 3 για x ＝ 4 κάνουμε πρώτα 2 · 4 ＝ 8 και μετά ＋ 3 ＝ 11 (όχι 2 · (4 ＋ 3)).",
    err3Bold: "Δύο τιμές y για το ίδιο x:",
    err3Text: "Σε μια συνάρτηση κάθε τιμή του x δίνει μόνο μία τιμή του y.",
    bottomTitle: "Έτοιμος να δοκιμάσεις τις δυνάμεις σου;",
    bottomDesc:
      "Λύσε 12 δυναμικές ασκήσεις πάνω στη συμμεταβολή μεγεθών, τις μεταβλητές και τον πίνακα τιμών.",
    bottomBtn: "ΞΕΚΙΝΑ ΤΙΣ ΑΣΚΗΣΕΙΣ",
    schemaName: "Έννοια της Συνάρτησης, Συμμεταβολή Μεγεθών και Πίνακας Τιμών",
  },
  en: {
    pageTitle: "Concept of a Function, Covariation and Table of Values | Ch. 13 | 8th Grade",
    metaDesc:
      "Learn the concept of a function in Grade 8: covariation of quantities, independent and dependent variables, function rule, and table of values.",
    chapterBadge: "CHAPTER 13 • 8TH GRADE",
    backText: "Grade 8",
    exercisesBtn: "EXERCISES",
    solve12Btn: "SOLVE 12 EXERCISES",
    labBtn: "FUNCTION LAB",
    heroTitle: "Concept of a Function, Covariation of Quantities and Table of Values",
    heroDesc:
      "Discover how two quantities vary together (covariation), which variable is independent and which is dependent, why each input x gives a single output y, and how to build a table of values.",
    card1Title: "Covariation of Quantities and Concept of a Function",
    card1Body:
      "When two quantities vary together and the value of one is determined by a specific rule from the other, the second quantity is a function of the first.",
    card1Rule: "Function: A correspondence rule assigning to each value of x one and only one value of y.",
    card1SvgAria: "Mapping diagram from independent variable x to dependent variable y",
    svgIndepBox: "Independent x",
    svgRuleBox: "Rule f",
    svgDepBox: "Dependent y",
    card2Title: "Independent and Dependent Variables",
    card2Body:
      "In y ＝ ax ＋ b, x is the independent variable (chosen freely) and y is the dependent variable (its value depends on x).",
    card2Ex1: "Example: If 1 kg of apples costs 2 €, total cost y (in €) depends on weight x: y ＝ 2x.",
    card2Tip: "When x increases by 1 kg, y increases by 2 €.",
    card3Title: "Table of Values of a Function",
    card3Body:
      "A table of values lists chosen values of the independent variable x and the corresponding values of the dependent variable y computed from the formula.",
    card3SampleLabel: "For y ＝ 2x ＋ 1:",
    card4Title: "When a Correspondence Is or Is Not a Function",
    card4Body:
      "For a correspondence to be a function, each value of the independent variable x must lead to one and only one value of y.",
    card4Ok: "Function: Each hour x gives a unique distance y ＝ 60x km.",
    card4No: "Not a function: If one value of x tries to produce two different values of y at once.",
    labBadge: "INTERACTIVE FUNCTION LAB",
    labTitle: "Covariation and Live Table of Values Lab",
    labDesc:
      "Pick a function rule, adjust coefficients a and b, and move slider x to observe covariation in y and the live table of values.",
    fnLinearTab: "1. Linear rule (y ＝ ax ＋ b)",
    fnPropTab: "2. Proportional rule (y ＝ ax)",
    fnOffsetTab: "3. Shift rule (y ＝ x ＋ b)",
    sliderALabel: "Coefficient a:",
    sliderBLabel: "Constant b:",
    sliderXLabel: "Selected value x:",
    activePairLabel: "Active pair (x, y):",
    tableTitle: "Table of Values",
    colIndep: "x (independent)",
    colDep: "y (dependent)",
    labSvgAria: "Diagram showing covariation of independent variable x and dependent variable y",
    problemsHeading: "Solved Application Problems",
    prob1Badge: "PROBLEM 1 • COVARIATION AND TABLE OF VALUES",
    prob1Title:
      "A taxi has a base fare of 3 € plus 1.5 € per kilometer. (a) Write the function formula for total fare y (in €) in terms of distance x (in km). (b) Complete the table of values for x ＝ 0, 2, 4, 6 km.",
    prob1SvgAria: "Taxi fare model diagram y = 1.5x + 3",
    prob1Step1: "1. Variables",
    prob1Step1Val: "x: distance in km (independent), y: fare in € (dependent)",
    prob1Step2: "2. Function rule",
    prob1Step2Val: "y ＝ 1.5x ＋ 3",
    prob1Step3: "3. Values for x ＝ 0, 2, 4, 6",
    prob1Step3Val: "x＝0 → y＝3 €, x＝2 → y＝6 €, x＝4 → y＝9 €, x＝6 → y＝12 €",
    prob1Final: "Final Answer: The formula is y ＝ 1.5x ＋ 3 and the corresponding y values are 3, 6, 9, 12 (€).",
    prob2Badge: "PROBLEM 2 • GEOMETRIC COVARIATION",
    prob2Title:
      "An equilateral triangle has side length x cm. Its perimeter y (in cm) is given by y ＝ 3x. If side x increases by 2 cm, by how much does perimeter y increase?",
    prob2SvgAria: "Equilateral triangle with side x and perimeter y = 3x",
    prob2Step1: "1. Independent & dependent",
    prob2Step1Val: "x: side (independent), y: perimeter (dependent)",
    prob2Step2: "2. Initial perimeter",
    prob2Step2Val: "y₁ ＝ 3x",
    prob2Step3: "3. New perimeter (side x ＋ 2)",
    prob2Step3Val: "y₂ ＝ 3(x ＋ 2) ＝ 3x ＋ 6",
    prob2Step4: "4. Perimeter change",
    prob2Step4Val: "y₂ － y₁ ＝ (3x ＋ 6) － 3x ＝ 6 cm",
    prob2Final: "Final Answer: Perimeter y increases by 6 cm.",
    colStep: "Step",
    colAnalysis: "Analysis",
    alertTitle: "Watch Out! Top 3 Classic Mistakes with Functions and Tables of Values",
    err1Bold: "Mixing up independent and dependent variables:",
    err1Text: "x is the input/independent variable and y is the output depending on x (not the reverse).",
    err2Bold: "Wrong order of operations in the formula:",
    err2Text: "In y ＝ 2x ＋ 3 for x ＝ 4, compute 2 · 4 ＝ 8 first, then ＋ 3 ＝ 11.",
    err3Bold: "Two y values for the same x:",
    err3Text: "In a function, each value of x gives only one value of y.",
    bottomTitle: "Ready to test your skills?",
    bottomDesc:
      "Solve 12 dynamic exercises on covariation, variables, and tables of values.",
    bottomBtn: "START EXERCISES",
    schemaName: "Concept of a Function, Covariation of Quantities & Table of Values",
  },
};

export default function SinartisiTheoryPage() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const t = I18N[locale];

  const [fnMode, setFnMode] = useState('linear'); // 'linear' | 'prop' | 'offset'
  const [coefA, setCoefA] = useState(2);
  const [termB, setTermB] = useState(1);
  const [xVal, setXVal] = useState(2);

  const effA = fnMode === 'offset' ? 1 : coefA === 0 ? 2 : coefA;
  const effB = fnMode === 'prop' ? 0 : termB;

  const evalY = (x) => Number((effA * x + effB).toFixed(4));
  const currentY = evalY(xVal);

  // Όλες οι 9 ακέραιες τιμές του slider [-2..6] χωράνε σε SVG και πίνακα
  const xSamples = [-2, -1, 0, 1, 2, 3, 4, 5, 6];

  const sampleRows = [0, 1, 2, 3].map((x) => ({
    x,
    y: 2 * x + 1,
  }));

  const formulaText =
    fnMode === 'prop'
      ? `y ＝ ${effA}x`
      : fnMode === 'offset'
      ? `y ＝ x ${fmtSigned(effB)}`
      : `y ＝ ${effA}x ${fmtSigned(effB)}`;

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
    url: `${baseUrl}/b-gymnasiou/14-sinartisi`,
    provider: {
      '@id': 'https://learnmaths.gr/#organization',
    },
  };

  const actionButton = (
    <Link
      href="/b-gymnasiou/14-sinartisi-ask"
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
                href="/b-gymnasiou/14-sinartisi-ask"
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
                  viewBox="0 0 420 74"
                  className="w-full h-auto max-w-full block select-none"
                  role="img"
                  aria-label={t.card1SvgAria}
                >
                  <rect x="8" y="14" width="124" height="44" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
                  <text x="70" y="41" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1e1b4b" fontFamily="monospace">
                    {t.svgIndepBox}
                  </text>
                  <line x1="136" y1="36" x2="156" y2="36" stroke="#4f46e5" strokeWidth="2.2" />
                  <polygon points="156,31 164,36 156,41" fill="#4f46e5" />
                  <rect x="168" y="14" width="84" height="44" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
                  <text x="210" y="41" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#78350f" fontFamily="monospace">
                    {t.svgRuleBox}
                  </text>
                  <line x1="256" y1="36" x2="276" y2="36" stroke="#059669" strokeWidth="2.2" />
                  <polygon points="276,31 284,36 276,41" fill="#059669" />
                  <rect x="288" y="14" width="124" height="44" rx="10" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
                  <text x="350" y="41" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#064e3b" fontFamily="monospace">
                    {t.svgDepBox}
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

              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 font-mono text-xs sm:text-sm font-bold text-emerald-950 mb-3 break-words [overflow-wrap:anywhere]">
                {t.card2Ex1}
              </div>

              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm font-bold text-amber-950 break-words [overflow-wrap:anywhere]">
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
                <h2 className="text-lg sm:text-xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
                  {t.card3Title}
                </h2>
              </div>

              <p className="text-slate-700 text-sm sm:text-base leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                {t.card3Body}
              </p>

              <div className="text-xs sm:text-sm font-mono font-extrabold text-indigo-900 mb-2">
                {t.card3SampleLabel}
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200">
                <table className="w-full table-fixed text-xs sm:text-sm text-center font-mono">
                  <tbody className="divide-y divide-slate-200">
                    <tr className="bg-indigo-50/70 font-extrabold text-indigo-950">
                      <td className="w-24 px-2 py-2.5 border-r border-slate-200">x</td>
                      {sampleRows.map((r) => (
                        <td key={r.x} className="px-2 py-2.5 border-r last:border-r-0 border-slate-200">
                          {r.x}
                        </td>
                      ))}
                    </tr>
                    <tr className="bg-white font-bold text-slate-900">
                      <td className="w-24 px-2 py-2.5 border-r border-slate-200 bg-emerald-50/70 text-emerald-900 font-extrabold">
                        y
                      </td>
                      {sampleRows.map((r) => (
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

              <div className="space-y-2 text-xs sm:text-sm">
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 font-semibold break-words [overflow-wrap:anywhere]">
                  {t.card4Ok}
                </div>
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-950 font-semibold break-words [overflow-wrap:anywhere]">
                  {t.card4No}
                </div>
              </div>
            </div>
          </article>
        </section>

        {/* 3. ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ ΣΥΜΜΕΤΑΒΟΛΗΣ & ΠΙΝΑΚΑ ΤΙΜΩΝ */}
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
                onClick={() => setFnMode('linear')}
                className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                  fnMode === 'linear'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                {t.fnLinearTab}
              </button>
              <button
                type="button"
                onClick={() => setFnMode('prop')}
                className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                  fnMode === 'prop'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                {t.fnPropTab}
              </button>
              <button
                type="button"
                onClick={() => setFnMode('offset')}
                className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                  fnMode === 'offset'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                {t.fnOffsetTab}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pt-6 items-start min-w-0">
            {/* Αριστερή στήλη: Sliders */}
            <div className="lg:col-span-5 space-y-5 min-w-0">
              {fnMode !== 'offset' && (
                <div>
                  <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                    <span>{t.sliderALabel}</span>
                    <span className="text-indigo-700 font-black font-mono text-base">
                      α ＝ {effA}
                    </span>
                  </div>
                  <CustomSlider
                    min={-5}
                    max={5}
                    step={1}
                    value={effA}
                    onChange={(v) => setCoefA(v === 0 ? 1 : v)}
                    accentColor="indigo"
                    ariaLabel={t.sliderALabel}
                  />
                </div>
              )}

              {fnMode !== 'prop' && (
                <div>
                  <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                    <span>{t.sliderBLabel}</span>
                    <span className="text-amber-700 font-black font-mono text-base">
                      β ＝ {effB}
                    </span>
                  </div>
                  <CustomSlider
                    min={-8}
                    max={8}
                    step={1}
                    value={effB}
                    onChange={setTermB}
                    accentColor="amber"
                    ariaLabel={t.sliderBLabel}
                  />
                </div>
              )}

              <div>
                <div className="flex items-center justify-between text-sm font-bold text-slate-700 mb-1">
                  <span>{t.sliderXLabel}</span>
                  <span className="text-emerald-700 font-black font-mono text-base">
                    x ＝ {xVal}
                  </span>
                </div>
                <CustomSlider
                  min={-2}
                  max={6}
                  step={1}
                  value={xVal}
                  onChange={setXVal}
                  accentColor="emerald"
                  ariaLabel={t.sliderXLabel}
                />
              </div>

              <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-extrabold text-indigo-950">
                  {t.activePairLabel}
                </span>
                <span className="font-mono text-base sm:text-lg font-black text-indigo-700">
                  ({xVal}, {currentY})
                </span>
              </div>
            </div>

            {/* Δεξιά στήλη: Τύπος, Διάγραμμα Συμμεταβολής & Πίνακας Τιμών */}
            <div className="lg:col-span-7 min-w-0 space-y-4">
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="font-mono text-lg sm:text-2xl font-black text-slate-900">
                  {formulaText}
                </div>
                <div className="font-mono text-sm sm:text-base font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-xl">
                  x ＝ {xVal} → y ＝ {currentY}
                </div>
              </div>

              {/* Δυναμικό SVG Συμμεταβολής με compact κουτάκια για να χωράνε όλες οι τιμές (-2 έως 6) */}
              <div className="w-full overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 p-3">
                <svg
                  viewBox="0 0 420 92"
                  className="w-full h-auto max-w-full block select-none"
                  role="img"
                  aria-label={t.labSvgAria}
                >
                  <line x1="24" y1="68" x2="394" y2="68" stroke="#64748b" strokeWidth="2" />
                  <line x1="40" y1="14" x2="40" y2="76" stroke="#64748b" strokeWidth="2" />
                  {xSamples.map((sx, idx) => {
                    const cx = 62 + idx * 38;
                    const isSelected = sx === xVal;
                    return (
                      <g key={sx}>
                        <circle
                          cx={cx}
                          cy="68"
                          r={isSelected ? 6 : 4}
                          fill={isSelected ? '#059669' : '#4f46e5'}
                        />
                        <text
                          x={cx}
                          y="85"
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight={isSelected ? '900' : '700'}
                          fill={isSelected ? '#064e3b' : '#334155'}
                          fontFamily="monospace"
                        >
                          {sx}
                        </text>
                        <rect
                          x={cx - 15}
                          y="20"
                          width="30"
                          height="24"
                          rx="5"
                          fill={isSelected ? '#ecfdf5' : '#ffffff'}
                          stroke={isSelected ? '#059669' : '#cbd5e1'}
                          strokeWidth={isSelected ? '2' : '1.3'}
                        />
                        <text
                          x={cx}
                          y="35"
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="900"
                          fill={isSelected ? '#064e3b' : '#1e293b'}
                          fontFamily="monospace"
                        >
                          {evalY(sx)}
                        </text>
                      </g>
                    );
                  })}
                  <text x="18" y="36" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#059669" fontFamily="monospace">
                    y
                  </text>
                  <text x="406" y="72" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#4f46e5" fontFamily="monospace">
                    x
                  </text>
                </svg>
              </div>

              {/* Δυναμικός Πίνακας Τιμών (-2 έως 6) */}
              <div className="overflow-hidden rounded-2xl border border-slate-200">
                <table className="w-full table-fixed text-[11px] sm:text-xs text-center font-mono">
                  <tbody className="divide-y divide-slate-200">
                    <tr className="bg-indigo-50/70 font-extrabold text-indigo-950">
                      <td className="w-24 sm:w-32 px-1.5 py-2 border-r border-slate-200 break-words [overflow-wrap:anywhere]">
                        {t.colIndep}
                      </td>
                      {xSamples.map((sx) => (
                        <td
                          key={sx}
                          className={`px-1 py-2 border-r last:border-r-0 border-slate-200 ${
                            sx === xVal ? 'bg-emerald-200/70 text-emerald-950' : ''
                          }`}
                        >
                          {sx}
                        </td>
                      ))}
                    </tr>
                    <tr className="bg-white font-bold text-slate-900">
                      <td className="w-24 sm:w-32 px-1.5 py-2 border-r border-slate-200 bg-emerald-50/70 text-emerald-900 font-extrabold break-words [overflow-wrap:anywhere]">
                        {t.colDep}
                      </td>
                      {xSamples.map((sx) => (
                        <td
                          key={sx}
                          className={`px-1 py-2 border-r last:border-r-0 border-slate-200 ${
                            sx === xVal ? 'bg-emerald-100 text-emerald-950 font-black' : ''
                          }`}
                        >
                          {evalY(sx)}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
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
                    viewBox="0 0 360 112"
                    className="w-full h-auto max-w-full block select-none"
                    role="img"
                    aria-label={t.prob1SvgAria}
                  >
                    <rect x="16" y="16" width="112" height="36" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
                    <text x="72" y="39" textAnchor="middle" fontSize="12" fontWeight="800" fill="#78350f" fontFamily="monospace">
                      3 €
                    </text>
                    <rect x="136" y="16" width="208" height="36" rx="8" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
                    <text x="240" y="39" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e1b4b" fontFamily="monospace">
                      ＋ 1,5 · x €
                    </text>
                    <rect x="16" y="60" width="328" height="36" rx="8" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
                    <text x="180" y="83" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#064e3b" fontFamily="monospace">
                      y ＝ 1,5x ＋ 3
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
                    <div className="font-extrabold text-indigo-800 mb-1">{t.prob1Step2}</div>
                    <div className="font-mono">{t.prob1Step2Val}</div>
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
                    viewBox="0 0 360 124"
                    className="w-full h-auto max-w-full block select-none"
                    role="img"
                    aria-label={t.prob2SvgAria}
                  >
                    <polygon points="180,14 96,92 264,92" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                    <text x="180" y="72" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1e1b4b" fontFamily="monospace">
                      y ＝ 3x
                    </text>
                    <text x="180" y="110" textAnchor="middle" fontSize="12" fontWeight="800" fill="#059669" fontFamily="monospace">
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
                        <td className="px-4 py-3 break-words [overflow-wrap:anywhere]">{t.prob2Step2Val}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-sans font-bold text-slate-800 break-words [overflow-wrap:anywhere]">
                          {t.prob2Step3}
                        </td>
                        <td className="px-4 py-3 break-words [overflow-wrap:anywhere]">{t.prob2Step3Val}</td>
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
                    <div className="font-extrabold text-amber-800 mb-1">{t.prob2Step3}</div>
                    <div className="font-mono">{t.prob2Step3Val}</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="font-extrabold text-amber-800 mb-1">{t.prob2Step4}</div>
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
            href="/b-gymnasiou/14-sinartisi-ask"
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