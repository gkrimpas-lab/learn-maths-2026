import React, { useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Layout from '../../components/Layout';

function toCleanUppercase(str) {
  if (!str) return '';
  const parts = str.split(/(Γ')/g);
  return parts
    .map((part) => {
      if (part === "Γ'") return "Γ'";
      return part.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
    })
    .join('');
}

const Frac = ({ num, den, small = false, className = '' }) => {
  const isStringOrNumber = (val) => typeof val === 'string' || typeof val === 'number';

  const isNumNeg = isStringOrNumber(num) && String(num).trim().startsWith('-');
  const isDenNeg = isStringOrNumber(den) && String(den).trim().startsWith('-');
  const isNegative = (isNumNeg && !isDenNeg) || (!isNumNeg && isDenNeg);

  const renderContent = (val) => {
    if (isStringOrNumber(val)) {
      return String(val).trim().replace(/^-/, '');
    }
    return val;
  };

  return (
    <span
      className={`inline-flex items-center align-middle mx-0.5 sm:mx-1 font-mono shrink-0 max-w-full ${className}`}
    >
      {isNegative && <span className="mr-0.5 text-sm sm:text-base font-bold select-none">－</span>}
      <span
        className={`inline-flex flex-col items-stretch justify-center text-center leading-none ${
          small ? 'text-[0.8em]' : 'text-[0.86em]'
        }`}
      >
        <span className="px-1 pb-[2px] whitespace-nowrap">{renderContent(num)}</span>
        <span className="w-full border-t border-current block" />
        <span className="px-1 pt-[2px] whitespace-nowrap">{renderContent(den)}</span>
      </span>
    </span>
  );
};

const ComplexFrac = ({ num, den, className = '' }) => {
  return (
    <span
      className={`inline-flex flex-col items-stretch justify-center align-middle mx-1 font-mono text-center leading-none shrink-0 max-w-full ${className}`}
    >
      <span className="px-1.5 pb-1 whitespace-nowrap">{num}</span>
      <span className="w-full border-t-[2.4px] border-current block" />
      <span className="px-1.5 pt-1 whitespace-nowrap">{den}</span>
    </span>
  );
};

function Pow({ base, exp, className = '' }) {
  return (
    <span className={`inline-flex items-baseline whitespace-nowrap ${className}`}>
      <span>{base}</span>
      <sup className="text-[0.72em] leading-none ml-0.5">{exp}</sup>
    </span>
  );
}

const Radical = ({ children, className = '' }) => {
  return (
    <span className={`inline-flex items-stretch align-middle mx-0.5 font-mono font-semibold shrink-0 select-none ${className}`}>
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
        aria-hidden="true"
      >
        <path d="M 1 13.5 L 4 13.5 L 7.5 22.8 L 13.6 0.8" />
      </svg>
      <span className="border-t-[1.9px] border-current pl-0.5 pr-1 pt-0.5 pb-[1px] leading-none inline-flex items-center text-[0.95em]">
        {children}
      </span>
    </span>
  );
};

function CustomSlider({ label, min, max, value, onChange, color = '#4f46e5' }) {
  const trackRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const percentage = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  const updateFromPosition = useCallback(
    (clientX) => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const clickX = Math.max(0, Math.min(rect.width, clientX - rect.left));
      const ratio = clickX / rect.width;
      const rawVal = min + ratio * (max - min);
      const steppedVal = Math.round(rawVal);
      onChange(Math.max(min, Math.min(max, steppedVal)));
    },
    [min, max, onChange]
  );

  const handleMouseDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    updateFromPosition(e.clientX);

    const onMouseMove = (moveEvent) => updateFromPosition(moveEvent.clientX);
    const onMouseUp = () => {
      setIsDragging(false);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleTouchStart = (e) => {
    setIsDragging(true);
    if (e.touches[0]) updateFromPosition(e.touches[0].clientX);

    const onTouchMove = (moveEvent) => {
      if (moveEvent.touches[0]) updateFromPosition(moveEvent.touches[0].clientX);
    };
    const onTouchEnd = () => {
      setIsDragging(false);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };

    window.addEventListener('touchmove', onTouchMove);
    window.addEventListener('touchend', onTouchEnd);
  };

  return (
    <div className="space-y-2 select-none min-w-0">
      <div className="flex justify-between items-center text-xs font-semibold text-slate-700 gap-2">
        <span className="break-words [overflow-wrap:anywhere]">{label}</span>
        <span
          className="font-mono font-bold px-2 py-0.5 rounded border text-xs sm:text-sm bg-white shadow-xs shrink-0 whitespace-nowrap"
          style={{ color }}
        >
          {value > 0 ? `＋${value}` : value < 0 ? `－${Math.abs(value)}` : 0}
        </span>
      </div>

      <div
        ref={trackRef}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        className="relative h-6 flex items-center cursor-pointer group"
      >
        <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden relative">
          <div
            className="h-full transition-all duration-75"
            style={{ width: `${percentage}%`, backgroundColor: color }}
          />
        </div>

        <div
          className={`absolute w-5 h-5 bg-white border-2 rounded-full shadow-md transition-transform duration-75 -translate-x-1/2 flex items-center justify-center ${
            isDragging ? 'scale-125 ring-2 ring-indigo-300' : 'group-hover:scale-110'
          }`}
          style={{ left: `${percentage}%`, borderColor: color }}
        >
          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
        </div>
      </div>

      <div className="flex justify-between text-[10px] text-slate-400 font-mono px-0.5">
        <span>{min}</span>
        <span>0</span>
        <span>＋{max}</span>
      </div>
    </div>
  );
}

const I18N = {
  el: {
    pageTitle: "Αφαίρεση Πολυωνύμων | Θεωρία Γ' Γυμνασίου",
    pageDesc: "Αναλυτική θεωρία για την αφαίρεση πολυωνύμων, το αντίθετο πολυώνυμο, την απαλοιφή παρενθέσεων με πρόσημο πλην, την οριζόντια και κάθετη μέθοδο και διαδραστικό εργαστήριο.",
    backNav: "Γ' Γυμνασίου",
    heroBadge: "ΚΕΦΑΛΑΙΟ 10 • Γ' ΓΥΜΝΑΣΙΟΥ",
    heroTitle: "Αφαίρεση Πολυωνύμων",
    heroDesc: "Πώς αφαιρούμε δύο πολυώνυμα; Μάθετε την έννοια του αντίθετου πολυωνύμου, τον κανόνα αλλαγής προσήμων κατά την απαλοιφή παρενθέσεων, την οριζόντια και κάθετη μέθοδο, τον βαθμό της διαφοράς και λυμένα προβλήματα.",
    btnExercises: "ΑΣΚΗΣΕΙΣ",
    btnGoExercises: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    card1Badge: "1",
    card1Title: "Αντίθετο Πολυώνυμο & Ορισμός Αφαίρεσης",
    card1Desc: "Δύο πολυώνυμα λέγονται αντίθετα όταν το άθροισμά τους ισούται με το μηδενικό πολυώνυμο (0). Το αντίθετο του Q(x) συμβολίζεται με －Q(x) και σχηματίζεται αλλάζοντας τα πρόσημα όλων των όρων του.",
    card1RuleTitle: "Ορισμός της Αφαίρεσης Πολυωνύμων:",
    card1RuleDesc: "Η αφαίρεση P(x) － Q(x) ισοδυναμεί με την πρόσθεση του P(x) με το αντίθετο πολυώνυμο －Q(x), δηλαδή διαγράφουμε το πλην και την παρένθεση αντιστρέφοντας όλα τα πρόσημα μέσα σε αυτήν:",

    card2Badge: "2",
    card2Title: "Οριζόντια και Κάθετη Μέθοδος Αφαίρεσης",
    card2Desc: "Εκτελούμε την αφαίρεση πολυωνύμων με δύο ισοδύναμες μεθόδους που οδηγούν στην ίδια ανηγμένη διαφορά:",
    card2HorizTitle: "1. Οριζόντια Διάταξη:",
    card2HorizDesc: "Απαλείφουμε τις παρενθέσεις αλλάζοντας τα πρόσημα όλων των όρων του αφαιρετέου πολυωνύμου και κάνουμε αναγωγή ομοίων όρων.",
    card2VertTitle: "2. Κάθετη Διάταξη (Σε Στήλες):",
    card2VertDesc: "Γράφουμε το P(x) και από κάτω το αντίθετο πολυώνυμο －Q(x) σε κανονική μορφή, στοιχίζοντας τους όμοιους όρους στην ίδια στήλη.",

    card3Badge: "3",
    card3Title: "Βαθμός Διαφοράς Πολυωνύμων",
    card3Desc: "Ο βαθμός της διαφοράς P(x) － Q(x) δεν υπερβαίνει τον μεγαλύτερο από τους βαθμούς των δύο πολυωνύμων:",
    card3DiffTitle: "Διαφορετικοί Βαθμοί:",
    card3DiffDesc: "Αν το ένα πολυώνυμο έχει μεγαλύτερο βαθμό από το άλλο, η διαφορά έχει τον μεγαλύτερο βαθμό.",
    card3SameTitle: "Ίδιοι Βαθμοί & Εξουδετέρωση:",
    card3SameDesc: "Αν οι μεγιστοβάθμιοι όροι είναι ίσοι (π.χ. 4 · x² και 4 · x²), στην αφαίρεση αλληλοαναιρούνται (4 · x² － 4 · x² ＝ 0) και ο βαθμός της διαφοράς μικραίνει.",

    labBadge: "ΕΡΓΑΣΤΗΡΙΟ ΑΦΑΙΡΕΣΗΣ",
    labTitle: "Εργαστήριο Αφαίρεσης Πολυωνύμων: P(x) － Q(x)",
    labDesc: "Ρυθμίστε τους συντελεστές του P(x) και του Q(x) για να δείτε το αντίθετο －Q(x), την απαλοιφή παρενθέσεων, την αναγωγή ανά βαθμό και τη διαφορά P(x) － Q(x).",
    labPCoefs: "ΣΥΝΤΕΛΕΣΤΕΣ ΜΕΙΩΤΕΟΥ P(x)",
    labQCoefs: "ΣΥΝΤΕΛΕΣΤΕΣ ΑΦΑΙΡΕΤΕΟΥ Q(x)",
    labSliderTermX2: "Όρος x²",
    labSliderTermX: "Όρος x",
    labSliderTermConst: "Σταθερός",
    labOppHeader: "ΑΝΤΙΘΕΤΟ ΠΟΛΥΩΝΥΜΟ －Q(x)",
    labReductionHeader: "ΑΝΑΓΩΓΗ ΟΜΟΙΩΝ ΟΡΩΝ ΣΤΗΝ ΑΦΑΙΡΕΣΗ",
    labColTermsX2: "Όροι x²",
    labColTermsX: "Όροι x",
    labColTermsConst: "Σταθεροί",
    labFinalPolyHeader: "ΤΕΛΙΚΗ ΑΝΗΓΜΕΝΗ ΔΙΑΦΟΡΑ P(x) － Q(x)",
    degConstant: "0ός βαθμός (σταθερό)",
    degSecond: "2ος βαθμός",
    degFirst: "1ος βαθμός",
    degZeroPoly: "Χωρίς βαθμό (Μηδενικό)",

    solvedTitle: "Λυμένα Προβλήματα Αφαίρεσης Πολυωνύμων",
    prob1Badge: "ΠΡΟΒΛΗΜΑ 1: ΑΦΑΙΡΕΣΗ & ΕΛΑΤΤΩΣΗ ΒΑΘΜΟΥ",
    prob1Title: "Υπολογισμός διαφοράς πολυωνύμων και εύρεση βαθμού",
    prob1DescPre: "Δίνονται τα πολυώνυμα:",
    prob1DescMid: "και",
    prob1DescPost: "Να βρεθεί η διαφορά A(x) － B(x) στην ανηγμένη μορφή της και ο βαθμός της.",
    prob1ColTerms: "Όροι",
    prob1ColSub: "Αφαίρεση (A － B)",
    prob1ColResult: "Αποτέλεσμα",
    prob1Cancelled: "(εξουδετερώνεται)",
    prob1ResDiff: "Ανηγμένη Διαφορά:",
    prob1ResDeg: "Βαθμός Διαφοράς: 3ος βαθμός (οι όροι x² ήταν ίσοι και μηδενίστηκαν).",

    prob2Badge: "ΠΡΟΒΛΗΜΑ 2: ΓΕΩΜΕΤΡΙΚΟ ΠΡΟΒΛΗΜΑ ΠΕΡΙΜΕΤΡΟΥ",
    prob2Title: "Εύρεση άγνωστης πλευράς τριγώνου με αφαίρεση πολυωνύμων",
    prob2DescPre: "Ένα τρίγωνο έχει περίμετρο",
    prob2DescMid: "και δύο πλευρές με μήκη",
    prob2DescPost: "Να εκφραστεί το μήκος της τρίτης πλευράς γ ως ανηγμένο πολυώνυμο του x.",
    prob2ColStep: "Στάδιο",
    prob2ColExpr: "Αλγεβρική Έκφραση",
    prob2ColCalc: "Υπολογισμός",
    prob2Step1: "1. Άθροισμα α ＋ β",
    prob2Step2: "2. Διαφορά Π(x) － (α ＋ β)",
    prob2Step3: "3. Απαλοιφή & Αναγωγή",
    prob2ResSide: "Μήκος τρίτης πλευράς γ:",
    prob2ResCheck: "Έλεγχος: (2 · x ＋ 5) ＋ (3 · x ＋ 4) ＋ (2 · x ＋ 3) ＝ 7 · x ＋ 12.",

    alertTitle: "ΠΡΟΣΟΧΗ: ΤΟ ΚΛΑΣΙΚΟ ΛΑΘΟΣ ΣΤΗΝ ΑΦΑΙΡΕΣΗ ΠΟΛΥΩΝΥΜΩΝ",
    alert1Title: "Αλλαγή προσήμου σε ΟΛΟΥΣ τους όρους:",
    alert1DescPre: "Όταν έχουμε",
    alert1DescMid: "το πλην αλλάζει το πρόσημο ΚΑΙ του 3 · x ΚΑΙ του －5! Το σωστό είναι",
    alert1DescPost: "και ΟΧΙ －3 · x － 5.",
    alert2Title: "Αφαίρεση αρνητικού συντελεστή:",
    alert2DescPre: "Στην πράξη",
    alert2DescMid: "δύο πλην στη σειρά δίνουν συν:",
    alert2DescPost: ".",
    alert3Title: "Εξουδετέρωση ίσων όρων:",
    alert3DescPre: "Όταν αφαιρούμε ίσους όρους όπως",
    alert3DescPost: "το αποτέλεσμα είναι 0 και ο βαθμός του πολυωνύμου μειώνεται.",
    alert4Title: "Μη πολυωνυμικοί όροι:",
    alert4DescPre: "Παραστάσεις όπως",
    alert4DescPost: "δεν είναι πολυωνυμικοί όροι και δεν αναγάγονται με πολυώνυμα.",

    bottomTitle: "Εξασκηθείτε στην Αφαίρεση Πολυωνύμων!",
    bottomDesc: "Δοκιμάστε τις γνώσεις σας σε διαδραστικές ασκήσεις και προβλήματα με δεξαμενές εκδοχών και άμεση ανατροφοδότηση.",
    bottomBtn: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ ΑΦΑΙΡΕΣΗΣ",

    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Αφαίρεση Πολυωνύμων"
  },
  en: {
    pageTitle: "Subtraction of Polynomials | Grade 9 Theory",
    pageDesc: "Complete theory on polynomial subtraction, opposite polynomials, removing parentheses preceded by a minus sign, horizontal and vertical methods, and interactive lab.",
    backNav: "Grade 9",
    heroBadge: "CHAPTER 10 • GRADE 9",
    heroTitle: "Subtraction of Polynomials",
    heroDesc: "How do we subtract two polynomials? Master the opposite polynomial, sign inversion when removing parentheses preceded by a minus sign, horizontal and vertical methods, degree of a difference, and solved problems.",
    btnExercises: "EXERCISES",
    btnGoExercises: "GO TO EXERCISES",

    card1Badge: "1",
    card1Title: "Opposite Polynomial & Definition of Subtraction",
    card1Desc: "Two polynomials are called opposite when their sum equals the zero polynomial (0). The opposite of Q(x) is denoted by －Q(x) and is formed by reversing the signs of all its terms.",
    card1RuleTitle: "Definition of Polynomial Subtraction:",
    card1RuleDesc: "Subtracting P(x) － Q(x) is equivalent to adding P(x) to the opposite polynomial －Q(x); we drop the minus sign and parentheses while inverting every sign inside:",

    card2Badge: "2",
    card2Title: "Horizontal and Vertical Subtraction Methods",
    card2Desc: "We can perform polynomial subtraction using two equivalent methods that produce the exact same simplified difference:",
    card2HorizTitle: "1. Horizontal Method:",
    card2HorizDesc: "Remove parentheses by reversing the signs of all terms in the subtracted polynomial, then combine like terms.",
    card2VertTitle: "2. Vertical Column Method:",
    card2VertDesc: "Write P(x) and underneath it the opposite polynomial －Q(x) in standard descending form, aligning like terms in the same column.",

    card3Badge: "3",
    card3Title: "Degree of the Difference of Polynomials",
    card3Desc: "The degree of the difference P(x) － Q(x) never exceeds the greater of the two polynomial degrees:",
    card3DiffTitle: "Distinct Degrees:",
    card3DiffDesc: "If one polynomial has higher degree than the other, the difference takes the higher degree.",
    card3SameTitle: "Equal Degrees & Cancellation:",
    card3SameDesc: "If highest-degree terms are equal (e.g. 4 · x² and 4 · x²), they cancel in subtraction (4 · x² － 4 · x² ＝ 0) and the degree decreases.",

    labBadge: "SUBTRACTION LAB",
    labTitle: "Polynomial Subtraction Lab: P(x) － Q(x)",
    labDesc: "Adjust the coefficients of P(x) and Q(x) to inspect －Q(x), parenthesis removal, like-term grouping by degree, and the final difference P(x) － Q(x).",
    labPCoefs: "COEFFICIENTS OF MINUEND P(x)",
    labQCoefs: "COEFFICIENTS OF SUBTRAHEND Q(x)",
    labSliderTermX2: "Term x²",
    labSliderTermX: "Term x",
    labSliderTermConst: "Constant",
    labOppHeader: "OPPOSITE POLYNOMIAL －Q(x)",
    labReductionHeader: "COMBINING LIKE TERMS IN SUBTRACTION",
    labColTermsX2: "x² Terms",
    labColTermsX: "x Terms",
    labColTermsConst: "Constants",
    labFinalPolyHeader: "FINAL SIMPLIFIED DIFFERENCE P(x) － Q(x)",
    degConstant: "Degree 0 (constant)",
    degSecond: "Degree 2",
    degFirst: "Degree 1",
    degZeroPoly: "No degree (Zero Polynomial)",

    solvedTitle: "Solved Polynomial Subtraction Problems",
    prob1Badge: "PROBLEM 1: SUBTRACTION & DEGREE REDUCTION",
    prob1Title: "Computing polynomial difference and finding its degree",
    prob1DescPre: "Given the polynomials:",
    prob1DescMid: "and",
    prob1DescPost: "Find the difference A(x) － B(x) in simplified form and determine its degree.",
    prob1ColTerms: "Terms",
    prob1ColSub: "Subtraction (A － B)",
    prob1ColResult: "Result",
    prob1Cancelled: "(cancels out)",
    prob1ResDiff: "Simplified Difference:",
    prob1ResDeg: "Degree of Difference: 3rd degree (the x² terms were equal and canceled out).",

    prob2Badge: "PROBLEM 2: GEOMETRIC PERIMETER PROBLEM",
    prob2Title: "Finding an unknown triangle side via polynomial subtraction",
    prob2DescPre: "A triangle has perimeter",
    prob2DescMid: "and two sides of lengths",
    prob2DescPost: "Express the length of the third side c as a simplified polynomial in x.",
    prob2ColStep: "Stage",
    prob2ColExpr: "Algebraic Expression",
    prob2ColCalc: "Calculation",
    prob2Step1: "1. Sum a ＋ b",
    prob2Step2: "2. Difference P(x) － (a ＋ b)",
    prob2Step3: "3. Removal & Combining",
    prob2ResSide: "Length of third side c:",
    prob2ResCheck: "Check: (2 · x ＋ 5) ＋ (3 · x ＋ 4) ＋ (2 · x ＋ 3) ＝ 7 · x ＋ 12.",

    alertTitle: "CAUTION: CLASSIC PITFALLS IN POLYNOMIAL SUBTRACTION",
    alert1Title: "Inverting signs across ALL terms:",
    alert1DescPre: "When we have",
    alert1DescMid: "the minus sign reverses BOTH 3 · x AND －5! The correct form is",
    alert1DescPost: "and NOT －3 · x － 5.",
    alert2Title: "Subtracting a negative coefficient:",
    alert2DescPre: "In",
    alert2DescMid: "two minus signs yield a plus:",
    alert2DescPost: ".",
    alert3Title: "Cancellation of equal terms:",
    alert3DescPre: "When subtracting equal terms such as",
    alert3DescPost: "the result is 0 and the degree of the polynomial decreases.",
    alert4Title: "Non-polynomial terms:",
    alert4DescPre: "Expressions such as",
    alert4DescPost: "are not polynomial terms and do not combine with polynomials.",

    bottomTitle: "Practice Polynomial Subtraction!",
    bottomDesc: "Test your skills with interactive exercises and problems drawn from multi-variant pools with instant feedback.",
    bottomBtn: "GO TO SUBTRACTION EXERCISES",

    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Subtraction of Polynomials"
  }
};

export default function AfairesiPolionimonTheory() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/11-afairesi-polionimon`;

  const [a1, setA1] = useState(4);
  const [b1, setB1] = useState(-2);
  const [c1, setC1] = useState(5);

  const [a2, setA2] = useState(1);
  const [b2, setB2] = useState(-4);
  const [c2, setC2] = useState(3);

  const oppA2 = -a2;
  const oppB2 = -b2;
  const oppC2 = -c2;

  const resA = a1 - a2;
  const resB = b1 - b2;
  const resC = c1 - c2;

  let resDegree = t.degConstant;
  if (resA !== 0) resDegree = t.degSecond;
  else if (resB !== 0) resDegree = t.degFirst;
  else if (resC === 0) resDegree = t.degZeroPoly;

  const formatSignedTerm = (val, variable = '') => {
    if (val === 0) return '';
    const sign = val > 0 ? '＋' : '－';
    const abs = Math.abs(val);
    const coefStr = variable ? (abs === 1 ? '' : `${abs} · `) : `${abs}`;
    return `${sign} ${coefStr}${variable}`;
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LearningResource',
        '@id': `${pageUrl}#learning-resource`,
        name: t.pageTitle,
        description: t.pageDesc,
        inLanguage: locale,
        educationalLevel: isEn ? 'Grade 9' : "Γ' Γυμνασίου",
        typicalAgeRange: '14-15',
        isAccessibleForFree: true,
        provider: {
          '@id': 'https://learnmaths.gr/#organization'
        },
        url: pageUrl
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.breadcrumbHome, item: `${baseUrl}/` },
          { '@type': 'ListItem', position: 2, name: t.breadcrumbGrade, item: `${baseUrl}/g-gymnasiou` },
          { '@type': 'ListItem', position: 3, name: t.breadcrumbChapter, item: pageUrl }
        ]
      }
    ]
  };

  return (
    <Layout
      title={t.pageTitle}
      description={t.pageDesc}
      backUrl="/g-gymnasiou"
      backText={t.backNav}
      showAds={true}
      actionButton={
        <Link
          href="/g-gymnasiou/11-afairesii-polionimon-ask"
          locale={locale}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-md transition-all duration-200 whitespace-nowrap"
        >
          <span>🎯 {toCleanUppercase(t.btnExercises)}</span>
        </Link>
      }
    >
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Head>

      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] mx-auto px-3 sm:px-6 lg:px-12 2xl:px-16 4k:px-24 py-4 sm:py-6 pb-28 sm:pb-32 overflow-x-hidden text-slate-800 box-border">
        {/* HERO BANNER */}
        <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-800 to-blue-900 text-white p-5 sm:p-8 lg:p-12 mb-6 sm:mb-10 shadow-xl w-full min-w-0">
          <div className="relative z-10 max-w-4xl min-w-0">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md text-indigo-200 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-3 border border-white/20">
              {toCleanUppercase(t.heroBadge)}
            </div>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3 text-white leading-tight break-words [overflow-wrap:anywhere]">
              {t.heroTitle}
            </h1>
            <p className="text-xs sm:text-base lg:text-lg text-indigo-100 font-medium leading-relaxed mb-5 max-w-3xl break-words [overflow-wrap:anywhere]">
              {t.heroDesc}
            </p>
            <div>
              <Link
                href="/g-gymnasiou/11-afairesii-polionimon-ask"
                locale={locale}
                className="inline-flex items-center justify-center w-full sm:w-auto gap-2 px-5 py-3 bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-bold rounded-xl sm:rounded-2xl shadow-lg transition-transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>🎯 {toCleanUppercase(t.btnGoExercises)}</span>
              </Link>
            </div>
          </div>
          <div className="absolute -right-10 -bottom-10 w-72 sm:w-96 h-72 sm:h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        </section>

        {/* THEORY CARDS */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-8 sm:mb-12 w-full min-w-0">
          {/* CARD 1 */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-colors min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-indigo-100 text-indigo-700 font-black flex items-center justify-center text-sm sm:text-lg shrink-0">
                  {t.card1Badge}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.card1Title}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                {t.card1Desc}
              </p>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 leading-relaxed min-w-0">
                <span className="font-bold text-indigo-900 block mb-1">{t.card1RuleTitle}</span>
                <span className="break-words [overflow-wrap:anywhere]">{t.card1RuleDesc}</span>
                <div className="font-mono text-xs font-bold text-indigo-800 mt-2 p-2.5 bg-white rounded border border-slate-200 inline-flex flex-wrap items-center gap-1">
                  <span>(3 ·</span>
                  <Pow base="x" exp="2" />
                  <span>－ 2 · x ＋ 5) － (</span>
                  <Pow base="x" exp="2" />
                  <span>－ 4 · x ＋ 1) ＝ 2 ·</span>
                  <Pow base="x" exp="2" />
                  <span>＋ 2 · x ＋ 4</span>
                </div>
              </div>
            </div>
          </div>

          {/* CARD 2 */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-colors min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-indigo-100 text-indigo-700 font-black flex items-center justify-center text-sm sm:text-lg shrink-0">
                  {t.card2Badge}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.card2Title}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                {t.card2Desc}
              </p>

              <div className="space-y-2.5 text-xs sm:text-sm min-w-0">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl min-w-0">
                  <div className="font-bold text-slate-900 mb-1">{t.card2HorizTitle}</div>
                  <p className="text-xs text-slate-600 mb-1.5 leading-relaxed break-words [overflow-wrap:anywhere]">
                    {t.card2HorizDesc}
                  </p>
                  <div className="font-mono text-xs text-slate-800 bg-white p-2 rounded border border-slate-200 inline-flex flex-wrap items-center gap-1">
                    <span>(5 ·</span>
                    <Pow base="x" exp="2" />
                    <span>＋ 3) － (2 ·</span>
                    <Pow base="x" exp="2" />
                    <span>－ 4) ＝ 3 ·</span>
                    <Pow base="x" exp="2" />
                    <span>＋ 7</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl min-w-0">
                  <div className="font-bold text-slate-900 mb-1">{t.card2VertTitle}</div>
                  <p className="text-xs text-slate-600 mb-2 leading-relaxed break-words [overflow-wrap:anywhere]">
                    {t.card2VertDesc}
                  </p>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 flex justify-center min-w-0">
                    <table className="font-mono text-xs sm:text-sm text-indigo-950 border-collapse select-none">
                      <tbody>
                        <tr>
                          <td className="w-7 py-1 text-center font-bold" />
                          <td className="px-2 py-1 text-right whitespace-nowrap">
                            <span>5 ·</span>
                            <Pow base="x" exp="2" />
                          </td>
                          <td className="w-8 py-1 text-center font-bold">＋</td>
                          <td className="px-2 py-1 text-right whitespace-nowrap">4 · x</td>
                          <td className="w-8 py-1 text-center font-bold">＋</td>
                          <td className="px-2 py-1 text-right whitespace-nowrap">3</td>
                        </tr>
                        <tr className="border-b-2 border-indigo-900">
                          <td className="w-7 py-1 text-center font-bold text-indigo-700">＋</td>
                          <td className="px-2 py-1 text-right whitespace-nowrap">
                            <span>－2 ·</span>
                            <Pow base="x" exp="2" />
                          </td>
                          <td className="w-8 py-1 text-center font-bold">＋</td>
                          <td className="px-2 py-1 text-right whitespace-nowrap">3 · x</td>
                          <td className="w-8 py-1 text-center font-bold">－</td>
                          <td className="px-2 py-1 text-right whitespace-nowrap">5</td>
                        </tr>
                        <tr className="font-bold text-indigo-700">
                          <td className="w-7 py-1.5 text-center" />
                          <td className="px-2 py-1.5 text-right whitespace-nowrap">
                            <span>3 ·</span>
                            <Pow base="x" exp="2" />
                          </td>
                          <td className="w-8 py-1.5 text-center">＋</td>
                          <td className="px-2 py-1.5 text-right whitespace-nowrap">7 · x</td>
                          <td className="w-8 py-1.5 text-center">－</td>
                          <td className="px-2 py-1.5 text-right whitespace-nowrap">2</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CARD 3 */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-colors min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-indigo-100 text-indigo-700 font-black flex items-center justify-center text-sm sm:text-lg shrink-0">
                  {t.card3Badge}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.card3Title}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                {t.card3Desc}
              </p>

              <div className="bg-indigo-900 text-white rounded-xl sm:rounded-2xl p-3.5 mb-3 text-center shadow-inner font-mono text-xs font-bold break-words">
                {isEn
                  ? 'Degree [ P(x) － Q(x) ] ≤ max { Deg P(x), Deg Q(x) }'
                  : 'Βαθμός [ P(x) － Q(x) ] ≤ μέγ { Βαθμός P(x), Βαθμός Q(x) }'}
              </div>

              <div className="space-y-2 text-xs sm:text-sm text-slate-700">
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl leading-relaxed break-words [overflow-wrap:anywhere]">
                  <strong>{t.card3DiffTitle}</strong> {t.card3DiffDesc}
                </div>
                <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-950 leading-relaxed break-words [overflow-wrap:anywhere]">
                  <strong>{t.card3SameTitle}</strong> {t.card3SameDesc}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* INTERACTIVE SUBTRACTION LAB */}
        <section className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 border border-slate-200 shadow-md mb-8 sm:mb-12 w-full min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-5 border-b border-slate-100">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-1.5">
                🔬 {toCleanUppercase(t.labBadge)}
              </div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 break-words [overflow-wrap:anywhere] flex flex-wrap items-center gap-1.5">
                <span>{isEn ? 'Polynomial Subtraction Lab:' : 'Εργαστήριο Αφαίρεσης Πολυωνύμων:'}</span>
                <span className="whitespace-nowrap font-mono">P(x) － Q(x)</span>
              </h2>
            </div>
            <div className="text-xs text-slate-500 max-w-xs break-words [overflow-wrap:anywhere]">
              {t.labDesc}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start w-full min-w-0">
            <div className="lg:col-span-5 space-y-5 bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200 w-full min-w-0">
              <div>
                <h3 className="text-xs font-black text-indigo-900 uppercase tracking-wider mb-2.5">
                  {toCleanUppercase(t.labPCoefs)}
                </h3>
                <div className="space-y-3.5">
                  <CustomSlider label={`${t.labSliderTermX2} (a₁):`} min={-4} max={4} value={a1} onChange={setA1} color="#4f46e5" />
                  <CustomSlider label={`${t.labSliderTermX} (b₁):`} min={-4} max={4} value={b1} onChange={setB1} color="#4f46e5" />
                  <CustomSlider label={`${t.labSliderTermConst} c₁:`} min={-5} max={5} value={c1} onChange={setC1} color="#4f46e5" />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200">
                <h3 className="text-xs font-black text-blue-900 uppercase tracking-wider mb-2.5">
                  {toCleanUppercase(t.labQCoefs)}
                </h3>
                <div className="space-y-3.5">
                  <CustomSlider label={`${t.labSliderTermX2} (a₂):`} min={-4} max={4} value={a2} onChange={setA2} color="#2563eb" />
                  <CustomSlider label={`${t.labSliderTermX} (b₂):`} min={-4} max={4} value={b2} onChange={setB2} color="#2563eb" />
                  <CustomSlider label={`${t.labSliderTermConst} c₂:`} min={-5} max={5} value={c2} onChange={setC2} color="#2563eb" />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-4 w-full min-w-0">
              <div className="p-4 sm:p-6 bg-indigo-950 text-white rounded-2xl shadow-inner space-y-2 w-full min-w-0">
                <div className="text-xs text-indigo-300 font-mono flex flex-wrap items-center gap-1">
                  <span>P(x) ＝ {a1} ·</span>
                  <Pow base="x" exp="2" />
                  <span>{formatSignedTerm(b1, 'x')} {formatSignedTerm(c1)}</span>
                </div>
                <div className="text-xs text-indigo-300 font-mono flex flex-wrap items-center gap-1">
                  <span>Q(x) ＝ {a2} ·</span>
                  <Pow base="x" exp="2" />
                  <span>{formatSignedTerm(b2, 'x')} {formatSignedTerm(c2)}</span>
                </div>
                <div className="text-xs text-amber-300 font-mono flex flex-wrap items-center gap-1">
                  <span>{toCleanUppercase(t.labOppHeader)}: －Q(x) ＝ {oppA2} ·</span>
                  <Pow base="x" exp="2" />
                  <span>{formatSignedTerm(oppB2, 'x')} {formatSignedTerm(oppC2)}</span>
                </div>
                <div className="pt-2 border-t border-indigo-800 text-xs sm:text-sm lg:text-base font-black font-mono text-emerald-400 leading-relaxed flex flex-wrap items-center gap-1">
                  <span>P(x) － Q(x) ＝ ({a1} ·</span>
                  <Pow base="x" exp="2" />
                  <span>{formatSignedTerm(b1, 'x')} {formatSignedTerm(c1)}) － ({a2} ·</span>
                  <Pow base="x" exp="2" />
                  <span>{formatSignedTerm(b2, 'x')} {formatSignedTerm(c2)})</span>
                </div>
              </div>

              <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-3.5 w-full min-w-0">
                <span className="text-xs font-bold text-slate-700 block uppercase">
                  {toCleanUppercase(t.labReductionHeader)}:
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 text-xs font-mono">
                  <div className="p-2.5 sm:p-3 bg-white rounded-xl border border-slate-200">
                    <span className="font-bold text-slate-500 block mb-1 text-[11px]">{t.labColTermsX2}</span>
                    <span className="text-slate-800 whitespace-nowrap">
                      ({a1} － {a2 < 0 ? `(－${Math.abs(a2)})` : a2}) · x²
                    </span>
                    <div className="mt-1 font-bold text-indigo-700 text-xs sm:text-sm whitespace-nowrap">
                      ＝ {resA} · x²
                    </div>
                  </div>

                  <div className="p-2.5 sm:p-3 bg-white rounded-xl border border-slate-200">
                    <span className="font-bold text-slate-500 block mb-1 text-[11px]">{t.labColTermsX}</span>
                    <span className="text-slate-800 whitespace-nowrap">
                      ({b1} － {b2 < 0 ? `(－${Math.abs(b2)})` : b2}) · x
                    </span>
                    <div className="mt-1 font-bold text-indigo-700 text-xs sm:text-sm whitespace-nowrap">
                      ＝ {resB} · x
                    </div>
                  </div>

                  <div className="p-2.5 sm:p-3 bg-white rounded-xl border border-slate-200">
                    <span className="font-bold text-slate-500 block mb-1 text-[11px]">{t.labColTermsConst}</span>
                    <span className="text-slate-800 whitespace-nowrap">
                      {c1} － {c2 < 0 ? `(－${Math.abs(c2)})` : c2}
                    </span>
                    <div className="mt-1 font-bold text-indigo-700 text-xs sm:text-sm whitespace-nowrap">
                      ＝ {resC}
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-emerald-800 uppercase block mb-0.5">
                      {toCleanUppercase(t.labFinalPolyHeader)}:
                    </span>
                    <div className="text-sm sm:text-base lg:text-lg font-mono font-black text-emerald-950 flex flex-wrap items-center gap-1">
                      {resA !== 0 ? (
                        <span className="whitespace-nowrap">
                          {resA} · <Pow base="x" exp="2" />
                        </span>
                      ) : null}
                      {resB !== 0 ? (
                        <span className="whitespace-nowrap">
                          {resA !== 0 ? formatSignedTerm(resB, 'x') : `${resB} · x`}
                        </span>
                      ) : null}
                      {resC !== 0 ? (
                        <span className="whitespace-nowrap">
                          {resA !== 0 || resB !== 0 ? formatSignedTerm(resC) : `${resC}`}
                        </span>
                      ) : resA === 0 && resB === 0 ? (
                        <span>0</span>
                      ) : null}
                    </div>
                  </div>
                  <div className="shrink-0 px-2.5 py-1 bg-white rounded-lg border border-emerald-300 text-xs font-bold text-emerald-800 font-mono">
                    {resDegree}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SOLVED PROBLEMS */}
        <section className="mb-8 sm:mb-12 w-full min-w-0">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-2.5 sm:w-3 h-6 sm:h-8 bg-indigo-600 rounded-full shrink-0" />
            <h2 className="text-xl sm:text-3xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
              {t.solvedTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 w-full min-w-0">
            {/* PROBLEM 1 */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between min-w-0">
              <div className="min-w-0">
                <span className="inline-block px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold text-[11px] sm:text-xs rounded-full uppercase mb-3">
                  {toCleanUppercase(t.prob1Badge)}
                </span>
                <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-2 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.prob1Title}
                </h3>
                <div className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4 space-y-1 break-words [overflow-wrap:anywhere]">
                  <p>{t.prob1DescPre}</p>
                  <div className="font-mono font-bold text-slate-800 p-2 bg-slate-50 rounded-lg border border-slate-200 inline-flex flex-wrap items-center gap-1">
                    <span>A(x) ＝ 5 ·</span>
                    <Pow base="x" exp="3" />
                    <span>－ 3 ·</span>
                    <Pow base="x" exp="2" />
                    <span>＋ 4 · x － 7</span>
                  </div>
                  <p>{t.prob1DescMid}</p>
                  <div className="font-mono font-bold text-slate-800 p-2 bg-slate-50 rounded-lg border border-slate-200 inline-flex flex-wrap items-center gap-1">
                    <span>B(x) ＝ 2 ·</span>
                    <Pow base="x" exp="3" />
                    <span>－ 3 ·</span>
                    <Pow base="x" exp="2" />
                    <span>－ 6 · x ＋ 1</span>
                  </div>
                  <p>{t.prob1DescPost}</p>
                </div>

                <div className="w-full mb-4 rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full table-fixed text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold">
                      <tr>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob1ColTerms}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob1ColSub}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob1ColResult}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs font-mono">
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">
                          <Pow base="x" exp="3" />
                        </td>
                        <td className="p-2 sm:p-2.5 break-words">5 · x³ － 2 · x³</td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">3 · x³</td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">
                          <Pow base="x" exp="2" />
                        </td>
                        <td className="p-2 sm:p-2.5 break-words">－3 · x² ＋ 3 · x²</td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">0 {t.prob1Cancelled}</td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">
                          <Pow base="x" exp="1" />
                        </td>
                        <td className="p-2 sm:p-2.5 break-words">4 · x ＋ 6 · x</td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">10 · x</td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">
                          <Pow base="x" exp="0" />
                        </td>
                        <td className="p-2 sm:p-2.5 break-words">－7 － 1</td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">－8</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-slate-800 space-y-1 break-words [overflow-wrap:anywhere]">
                  <div>
                    <strong>{t.prob1ResDiff}</strong>{' '}
                    <span className="font-mono font-bold text-emerald-900">A(x) － B(x) ＝ 3 · x³ ＋ 10 · x － 8</span>
                  </div>
                  <div>
                    <strong>{t.prob1ResDeg}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* PROBLEM 2 */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between min-w-0">
              <div className="min-w-0">
                <span className="inline-block px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold text-[11px] sm:text-xs rounded-full uppercase mb-3">
                  {toCleanUppercase(t.prob2Badge)}
                </span>
                <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-2 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.prob2Title}
                </h3>
                <div className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4 space-y-1 break-words [overflow-wrap:anywhere]">
                  <p>
                    {t.prob2DescPre}{' '}
                    <span className="font-mono font-bold text-slate-900 whitespace-nowrap">Π(x) ＝ 7 · x ＋ 12</span>{' '}
                    {t.prob2DescMid}{' '}
                    <span className="font-mono font-bold text-slate-900 whitespace-nowrap">α ＝ 2 · x ＋ 5</span>{' '}
                    {isEn ? 'and' : 'και'}{' '}
                    <span className="font-mono font-bold text-slate-900 whitespace-nowrap">β ＝ 3 · x ＋ 4</span>.
                  </p>
                  <p>{t.prob2DescPost}</p>
                </div>

                <div className="w-full mb-4 rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full table-fixed text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold">
                      <tr>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob2ColStep}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob2ColExpr}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob2ColCalc}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs font-mono">
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob2Step1}</td>
                        <td className="p-2 sm:p-2.5 break-words">(2 · x ＋ 5) ＋ (3 · x ＋ 4)</td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">5 · x ＋ 9</td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob2Step2}</td>
                        <td className="p-2 sm:p-2.5 break-words">(7 · x ＋ 12) － (5 · x ＋ 9)</td>
                        <td className="p-2 sm:p-2.5 break-words">7 · x ＋ 12 － 5 · x － 9</td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob2Step3}</td>
                        <td className="p-2 sm:p-2.5 break-words">(7 － 5) · x ＋ (12 － 9)</td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">2 · x ＋ 3</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-slate-800 space-y-1 break-words [overflow-wrap:anywhere]">
                  <div>
                    <strong>{t.prob2ResSide}</strong>{' '}
                    <span className="font-mono font-bold text-emerald-900">γ ＝ 2 · x ＋ 3</span>.
                  </div>
                  <div>
                    <strong>{t.prob2ResCheck}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ALERT BOX */}
        <section className="bg-amber-50 border-2 border-amber-300 rounded-2xl sm:rounded-3xl p-4 sm:p-7 mb-8 sm:mb-12 shadow-sm min-w-0">
          <div className="flex items-start gap-3 sm:gap-4">
            <span className="text-2xl sm:text-3xl shrink-0">⚠️</span>
            <div className="space-y-2.5 min-w-0">
              <h3 className="text-base sm:text-xl font-black text-amber-950 leading-tight break-words [overflow-wrap:anywhere]">
                {toCleanUppercase(t.alertTitle)}
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-amber-900 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="font-bold shrink-0">•</span>
                  <span className="break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert1Title}</strong> {t.alert1DescPre}{' '}
                    <span className="whitespace-nowrap font-mono font-bold">－ (3 · x － 5)</span>, {t.alert1DescMid}{' '}
                    <span className="whitespace-nowrap font-mono font-bold">－3 · x ＋ 5</span> {t.alert1DescPost}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold shrink-0">•</span>
                  <span className="break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert2Title}</strong> {t.alert2DescPre}{' '}
                    <span className="whitespace-nowrap font-mono font-bold">5 · x － (－2 · x)</span>, {t.alert2DescMid}{' '}
                    <span className="whitespace-nowrap font-mono font-bold">5 · x ＋ 2 · x ＝ 7 · x</span>
                    {t.alert2DescPost}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold shrink-0">•</span>
                  <span className="break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert3Title}</strong> {t.alert3DescPre}{' '}
                    <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
                      <span>4 ·</span>
                      <Pow base="x" exp="2" />
                      <span>－ 4 ·</span>
                      <Pow base="x" exp="2" />
                    </span>
                    , {t.alert3DescPost}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold shrink-0">•</span>
                  <span className="inline-flex flex-wrap items-center gap-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert4Title}</strong> {t.alert4DescPre}{' '}
                    <span className="inline-flex items-center gap-0.5 whitespace-nowrap font-mono font-bold">
                      3 · <Radical>x</Radical>
                    </span>{' '}
                    {t.alert4DescPost}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* BOTTOM CTA */}
        <section className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl sm:rounded-3xl p-6 sm:p-10 text-white text-center shadow-xl flex flex-col items-center justify-center min-w-0">
          <h2 className="text-xl sm:text-3xl font-black mb-2 sm:mb-3 leading-snug break-words [overflow-wrap:anywhere]">
            {t.bottomTitle}
          </h2>
          <p className="text-emerald-100 max-w-2xl text-xs sm:text-base mb-5 sm:mb-6 break-words [overflow-wrap:anywhere]">
            {t.bottomDesc}
          </p>
          <Link
            href="/g-gymnasiou/11-afairesii-polionimon-ask"
            locale={locale}
            className="inline-flex items-center justify-center w-full sm:w-auto gap-2 px-6 py-3.5 bg-white text-emerald-800 font-black rounded-xl sm:rounded-2xl shadow-lg hover:bg-emerald-50 transition-all text-xs sm:text-base"
          >
            <span>🎯 {toCleanUppercase(t.bottomBtn)}</span>
          </Link>
        </section>
      </div>
    </Layout>
  );
}