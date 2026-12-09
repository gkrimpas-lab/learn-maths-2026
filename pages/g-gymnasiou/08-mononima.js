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

function Radical({ children, className = '' }) {
  return (
    <span className={`inline-flex items-center align-middle font-mono shrink-0 select-none ${className}`}>
      <svg
        viewBox="0 0 12 24"
        className="w-[0.55em] h-[1.18em] shrink-0 text-current overflow-visible"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M1 13 L3.5 13 L6.5 21 L12 2" />
      </svg>
      <span className="border-t-[1.9px] border-current pl-0.5 pr-1 py-0 leading-none text-[0.95em]">
        {children}
      </span>
    </span>
  );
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

function Pow({ base, exp, className = '' }) {
  return (
    <span className={`inline-flex items-baseline whitespace-nowrap ${className}`}>
      <span>{base}</span>
      <sup className="text-[0.72em] leading-none ml-0.5">{exp}</sup>
    </span>
  );
}

function formatSignedNum(n) {
  if (n < 0) return `－${Math.abs(n)}`;
  return `${n}`;
}

function formatBaseWithParens(n) {
  if (n < 0) return `(－${Math.abs(n)})`;
  return `(${n})`;
}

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
    pageTitle: "Μονώνυμα | Θεωρία Γ' Γυμνασίου",
    pageDesc: "Αναλυτική θεωρία για αριθμητικές και αλγεβρικές παραστάσεις, μονώνυμα, συντελεστή, κύριο μέρος, βαθμό, όμοια και αντίθετα μονώνυμα με διαδραστικό εργαστήριο.",
    backNav: "Γ' Γυμνασίου",
    heroBadge: "ΚΕΦΑΛΑΙΟ 07 • Γ' ΓΥΜΝΑΣΙΟΥ",
    heroTitle: "Μονώνυμα",
    heroDesc: "Από τις αριθμητικές και αλγεβρικές παραστάσεις στη δομή του μονωνύμου: συντελεστής, κύριο μέρος, βαθμός ως προς μεταβλητή ή συνολικός, όμοια και αντίθετα μονώνυμα και αριθμητική τιμή.",
    btnExercises: "ΑΣΚΗΣΕΙΣ",
    btnGoExercises: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    card1Badge: "1",
    card1Title: "Παραστάσεις και Η Έννοια του Μονωνύμου",
    numExprTitle: "Αριθμητική παράσταση:",
    numExprDescPre: "Έκφραση με πράξεις μόνο μεταξύ αριθμών (π.χ.",
    numExprDescPost: ").",
    algExprTitle: "Αλγεβρική παράσταση:",
    algExprDescPre: "Έκφραση με πράξεις μεταξύ αριθμών και μεταβλητών (π.χ.",
    algExprDescPost: ").",
    numValTitle: "Αριθμητική τιμή:",
    numValDesc: "Ο αριθμός που προκύπτει όταν αντικαταστήσουμε τις μεταβλητές με συγκεκριμένες τιμές και εκτελέσουμε τις πράξεις.",
    monomialDef: "Μονώνυμο ονομάζεται η ακέραια αλγεβρική παράσταση στην οποία μεταξύ των μεταβλητών εμφανίζεται μόνο ο πολλαπλασιασμός και οι εκθέτες τους είναι φυσικοί αριθμοί (0, 1, 2, ...).",
    anatomyTitle: "ΑΝΑΤΟΜΙΑ ΜΟΝΩΝΥΜΟΥ",
    coefTitle: "Συντελεστής:",
    coefDesc: "Ο αριθμητικός παράγοντας (εδώ: －5).",
    mainPartTitle: "Κύριο μέρος:",
    mainPartDescPre: "Το γινόμενο των μεταβλητών με τους εκθέτες τους (εδώ:",
    mainPartDescPost: ").",
    areMonomials: "ΕΙΝΑΙ ΜΟΝΩΝΥΜΑ",
    notMonomials: "ΔΕΝ ΕΙΝΑΙ ΜΟΝΩΝΥΜΑ",

    card2Badge: "2",
    card2Title: "Βαθμός Μονωνύμου, Όμοια και Αντίθετα",
    card2Intro: "Ο βαθμός καθορίζεται από τους εκθέτες των μεταβλητών στο κύριο μέρος:",
    degVarTitle: "Βαθμός ως προς μία μεταβλητή:",
    degVarDesc: "Ο εκθέτης της συγκεκριμένης μεταβλητής.",
    degVarEgPre: "Στο",
    degVarEgPost: "είναι 3ου βαθμού ως προς x και 2ου ως προς y.",
    degTotalTitle: "Βαθμός ως προς όλες τις μεταβλητές:",
    degTotalDesc: "Το άθροισμα των εκθετών όλων των μεταβλητών του κύριου μέρους.",
    degTotalEgPre: "Στο",
    degTotalEgPost: "είναι",
    likeMon: "Όμοια μονώνυμα:",
    likeMonDescPre: "Έχουν το ίδιο ακριβώς κύριο μέρος (π.χ.",
    likeMonDescMid: "και",
    likeMonDescPost: ").",
    oppMon: "Αντίθετα μονώνυμα:",
    oppMonDescPre: "Είναι όμοια μονώνυμα με αντίθετους συντελεστές (π.χ.",
    oppMonDescMid: "και",
    oppMonDescPost: ").",
    constMon: "Σταθερό μονώνυμο:",
    constMonDescPre: "Κάθε μη μηδενικός αριθμός έχει βαθμό 0 (π.χ.",
    constMonDescPost: ").",
    zeroMon: "Μηδενικό μονώνυμο:",
    zeroMonDesc: "Ο αριθμός 0 δεν έχει ορισμένο βαθμό.",

    labBadge: "ΕΡΓΑΣΤΗΡΙΟ ΜΟΝΩΝΥΜΩΝ",
    labTitle: "Εξερεύνηση Μονωνύμου M(x, y) ＝ c · xᵃ · yᵇ",
    labDesc: "Ρυθμίστε τον συντελεστή, τους εκθέτες και τις τιμές των μεταβλητών για να δείτε τον βαθμό, το αντίθετο μονώνυμο και τα βήματα υπολογισμού της αριθμητικής τιμής.",
    sliderCoef: "Συντελεστής (c):",
    sliderExpX: "Εκθέτης μεταβλητής x (a):",
    sliderExpY: "Εκθέτης μεταβλητής y (b):",
    sliderValX: "Τιμή x:",
    sliderValY: "Τιμή y:",
    monFormTitle: "ΜΟΡΦΗ ΜΟΝΩΝΥΜΟΥ",
    degXLabel: "Βαθμός ως προς x",
    degTotalLabel: "Συνολικός βαθμός",
    valLabel: "Αριθμητική τιμή",
    oppLabel: "ΑΝΤΙΘΕΤΟ ΜΟΝΩΝΥΜΟ",
    stepsTitle: "ΕΝΔΙΑΜΕΣΕΣ ΠΡΑΞΕΙΣ ΓΙΑ",
    step1Label: "1. Αντικατάσταση:",
    step2Label: "2. Δυνάμεις:",
    step3Label: "3. Γινόμενο:",
    undefinedDeg: "ΑΟΡΙΣΤΟΣ",
    degreeSuffix: "ος βαθμός",

    solvedTitle: "Λυμένα Προβλήματα Μονωνύμων",
    prob1Badge: "ΠΡΟΒΛΗΜΑ 1: ΒΑΘΜΟΣ & ΟΜΟΙΑ ΜΟΝΩΝΥΜΑ",
    prob1Title: "Αναγνώριση όμοιων μονωνύμων και υπολογισμός βαθμού",
    prob1Desc: "Δίνονται τα μονώνυμα Μ₁ ＝ 6 · x² · y, Μ₂ ＝ －2 · x² · y και Μ₃ ＝ 6 · x · y². Να βρεθούν ποια είναι όμοια και ποιος είναι ο βαθμός καθενός ως προς κάθε μεταβλητή και συνολικά.",
    prob1ColMon: "Μονώνυμο",
    prob1ColDegX: "Βαθμός / x",
    prob1ColDegY: "Βαθμός / y",
    prob1ColDegTot: "Συνολικός",
    prob1Res: "Τα Μ₁ και Μ₂ είναι όμοια (κύριο μέρος x² · y), ενώ το Μ₃ έχει κύριο μέρος x · y². Ο συνολικός βαθμός είναι 3 για καθένα από τα τρία.",
    prob1SvgAria: "Σχήμα σύγκρισης εκθετών και βαθμών των μονωνύμων Μ₁, Μ₂ και Μ₃",
    prob1SvgTitle: "Σύγκριση εκθετών x και y",

    prob2Badge: "ΠΡΟΒΛΗΜΑ 2: ΑΡΙΘΜΗΤΙΚΗ ΤΙΜΗ ΜΟΝΩΝΥΜΟΥ",
    prob2Title: "Υπολογισμός αριθμητικής τιμής με αρνητική βάση",
    prob2Desc: "Να υπολογιστεί η αριθμητική τιμή του μονωνύμου Α(x, y) ＝ －3 · x² · y όταν x ＝ －2 και y ＝ 4.",
    prob2Step1: "Αντικατάσταση:",
    prob2Step2: "Υπολογισμός δύναμης και γινομένου:",
    prob2Res: "Η αριθμητική τιμή του μονωνύμου είναι －48.",
    prob2SvgAria: "Διάγραμμα υπολογισμού τιμής μονωνύμου από x = -2 και y = 4",
    prob2SvgTitle: "Βήματα υπολογισμού για x ＝ －2, y ＝ 4",

    alertTitle: "ΠΡΟΣΟΧΗ: ΣΥΝΗΘΗ ΛΑΘΗ ΣΤΑ ΜΟΝΩΝΥΜΑ",
    alert1Title: "Αρνητικοί εκθέτες και ρίζες:",
    alert1DescPre: "Παραστάσεις όπως",
    alert1DescMid: "ή",
    alert1DescPost: "δεν είναι μονώνυμα, γιατί οι εκθέτες των μεταβλητών πρέπει να είναι φυσικοί αριθμοί.",
    alert2Title: "Μεταβλητή στον παρονομαστή:",
    alert2DescPre: "Η παράσταση",
    alert2DescMid: "δεν είναι μονώνυμο (διαίρεση με μεταβλητή), ενώ το",
    alert2DescPost: "είναι μονώνυμο με συντελεστή",
    alert3Title: "Μηδενικό μονώνυμο:",
    alert3Desc: "Ο αριθμός 0 δεν έχει βαθμό.",
    alert4Title: "Συντελεστής μονάδας ή μειονός:",
    alert4DescPre: "Στο μονώνυμο",
    alert4DescPost: "ο συντελεστής είναι －1 και ο βαθμός είναι 3.",

    bottomTitle: "Εξασκηθείτε στα Μονώνυμα!",
    bottomDesc: "Δοκιμάστε τις γνώσεις σας σε διαδραστικές ασκήσεις και προβλήματα με δεξαμενές εκδοχών και άμεση ανατροφοδότηση.",
    bottomBtn: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ ΜΟΝΩΝΥΜΩΝ",

    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Μονώνυμα"
  },
  en: {
    pageTitle: "Monomials | Grade 9 Theory",
    pageDesc: "Complete theory on numerical and algebraic expressions, monomials, coefficients, literal parts, degrees, like and opposite monomials with an interactive lab.",
    backNav: "Grade 9",
    heroBadge: "CHAPTER 07 • GRADE 9",
    heroTitle: "Monomials",
    heroDesc: "From numerical and algebraic expressions to monomial structure: coefficient, literal part, single-variable and total degree, like and opposite monomials, and numerical evaluation.",
    btnExercises: "EXERCISES",
    btnGoExercises: "GO TO EXERCISES",

    card1Badge: "1",
    card1Title: "Expressions & Concept of a Monomial",
    numExprTitle: "Numerical expression:",
    numExprDescPre: "An expression containing operations only among numbers (e.g.",
    numExprDescPost: ").",
    algExprTitle: "Algebraic expression:",
    algExprDescPre: "An expression containing operations among numbers and variables (e.g.",
    algExprDescPost: ").",
    numValTitle: "Numerical value:",
    numValDesc: "The number obtained when substituting variables with given values and evaluating the operations.",
    monomialDef: "A monomial is an integer algebraic expression in which only multiplication appears between variables and all variable exponents are natural numbers (0, 1, 2, ...).",
    anatomyTitle: "ANATOMY OF A MONOMIAL",
    coefTitle: "Coefficient:",
    coefDesc: "The numerical factor (here: －5).",
    mainPartTitle: "Literal part:",
    mainPartDescPre: "The product of variables raised to their exponents (here:",
    mainPartDescPost: ").",
    areMonomials: "ARE MONOMIALS",
    notMonomials: "NOT MONOMIALS",

    card2Badge: "2",
    card2Title: "Monomial Degree, Like & Opposite Terms",
    card2Intro: "The degree is determined by the variable exponents in the literal part:",
    degVarTitle: "Degree in one variable:",
    degVarDesc: "The exponent of that specific variable.",
    degVarEgPre: "In",
    degVarEgPost: "it has degree 3 in x and degree 2 in y.",
    degTotalTitle: "Total degree across all variables:",
    degTotalDesc: "The sum of all variable exponents in the literal part.",
    degTotalEgPre: "In",
    degTotalEgPost: "it equals",
    likeMon: "Like monomials:",
    likeMonDescPre: "Have the exact same literal part (e.g.",
    likeMonDescMid: "and",
    likeMonDescPost: ").",
    oppMon: "Opposite monomials:",
    oppMonDescPre: "Like monomials with opposite coefficients (e.g.",
    oppMonDescMid: "and",
    oppMonDescPost: ").",
    constMon: "Constant monomial:",
    constMonDescPre: "Any non-zero number has degree 0 (e.g.",
    constMonDescPost: ").",
    zeroMon: "Zero monomial:",
    zeroMonDesc: "The number 0 has no defined degree.",

    labBadge: "MONOMIALS LAB",
    labTitle: "Monomial Explorer M(x, y) ＝ c · xᵃ · yᵇ",
    labDesc: "Adjust the coefficient, exponents, and variable values to inspect the degree, opposite monomial, and step-by-step numerical evaluation.",
    sliderCoef: "Coefficient (c):",
    sliderExpX: "Exponent of x (a):",
    sliderExpY: "Exponent of y (b):",
    sliderValX: "Value of x:",
    sliderValY: "Value of y:",
    monFormTitle: "MONOMIAL FORM",
    degXLabel: "Degree in x",
    degTotalLabel: "Total degree",
    valLabel: "Numerical value",
    oppLabel: "OPPOSITE MONOMIAL",
    stepsTitle: "STEP-BY-STEP CALCULATION FOR",
    step1Label: "1. Substitution:",
    step2Label: "2. Powers:",
    step3Label: "3. Product:",
    undefinedDeg: "UNDEFINED",
    degreeSuffix: " degree",

    solvedTitle: "Solved Monomial Problems",
    prob1Badge: "PROBLEM 1: DEGREE & LIKE MONOMIALS",
    prob1Title: "Identifying like monomials and finding degrees",
    prob1Desc: "Given the monomials M₁ ＝ 6 · x² · y, M₂ ＝ －2 · x² · y, and M₃ ＝ 6 · x · y², find which ones are like monomials and determine each degree.",
    prob1ColMon: "Monomial",
    prob1ColDegX: "Deg / x",
    prob1ColDegY: "Deg / y",
    prob1ColDegTot: "Total Deg",
    prob1Res: "M₁ and M₂ are like monomials (literal part x² · y), whereas M₃ has literal part x · y². All three have total degree 3.",
    prob1SvgAria: "Diagram comparing x and y exponents of monomials M1, M2, and M3",
    prob1SvgTitle: "Comparison of x and y exponents",

    prob2Badge: "PROBLEM 2: NUMERICAL VALUE OF A MONOMIAL",
    prob2Title: "Evaluating a monomial with a negative base",
    prob2Desc: "Find the numerical value of the monomial A(x, y) ＝ －3 · x² · y when x ＝ －2 and y ＝ 4.",
    prob2Step1: "Substitution:",
    prob2Step2: "Power and product:",
    prob2Res: "The numerical value of the monomial is －48.",
    prob2SvgAria: "Diagram showing monomial evaluation for x = -2 and y = 4",
    prob2SvgTitle: "Evaluation steps for x ＝ －2, y ＝ 4",

    alertTitle: "CAUTION: COMMON PITFALLS WITH MONOMIALS",
    alert1Title: "Negative exponents and radicals:",
    alert1DescPre: "Expressions such as",
    alert1DescMid: "or",
    alert1DescPost: "are not monomials because variable exponents must be natural numbers.",
    alert2Title: "Variable in the denominator:",
    alert2DescPre: "The expression",
    alert2DescMid: "is not a monomial (division by a variable), whereas",
    alert2DescPost: "is a monomial with coefficient",
    alert3Title: "Zero monomial:",
    alert3Desc: "The number 0 has no degree.",
    alert4Title: "Implicit coefficient of －1:",
    alert4DescPre: "In the monomial",
    alert4DescPost: "the coefficient is －1 and the degree is 3.",

    bottomTitle: "Practice Monomials!",
    bottomDesc: "Test your skills with interactive exercises and problems drawn from multi-variant pools with instant feedback.",
    bottomBtn: "GO TO MONOMIAL EXERCISES",

    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Monomials"
  }
};

export default function MononimaTheory() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/08-mononima`;

  const [coefC, setCoefC] = useState(-3);
  const [expA, setExpA] = useState(2);
  const [expB, setExpB] = useState(1);
  const [valX, setValX] = useState(2);
  const [valY, setValY] = useState(1);

  const totalDeg = expA + expB;
  const isZeroMonomial = coefC === 0;
  const powXVal = Math.pow(valX, expA);
  const powYVal = Math.pow(valY, expB);
  const numVal = coefC * powXVal * powYVal;
  const oppCoef = coefC === 0 ? 0 : -coefC;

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
          href="/g-gymnasiou/08-mononima-ask"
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
                href="/g-gymnasiou/08-mononima-ask"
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
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 lg:gap-8 mb-8 sm:mb-12 w-full min-w-0">
          {/* CARD 1 */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-colors min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-indigo-100 text-indigo-700 font-black flex items-center justify-center text-sm sm:text-lg shrink-0">
                  {t.card1Badge}
                </span>
                <h2 className="text-lg sm:text-2xl font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.card1Title}
                </h2>
              </div>

              <div className="space-y-2 mb-4 text-xs sm:text-sm text-slate-700">
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl leading-relaxed break-words [overflow-wrap:anywhere]">
                  <strong className="text-slate-900">{t.numExprTitle}</strong> {t.numExprDescPre}{' '}
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono font-bold text-indigo-900">
                    <span>3 ·</span>
                    <Pow base="4" exp="2" />
                    <span>－ 5</span>
                  </span>
                  {t.numExprDescPost}
                </div>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl leading-relaxed break-words [overflow-wrap:anywhere]">
                  <strong className="text-slate-900">{t.algExprTitle}</strong> {t.algExprDescPre}{' '}
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono font-bold text-indigo-900">
                    <span>2 ·</span>
                    <Pow base="x" exp="2" />
                    <span>＋ 3 · x － 7</span>
                  </span>
                  {t.algExprDescPost}
                </div>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl leading-relaxed break-words [overflow-wrap:anywhere]">
                  <strong className="text-slate-900">{t.numValTitle}</strong> {t.numValDesc}
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                {t.monomialDef}
              </p>

              <div className="bg-indigo-50/60 rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-indigo-100 mb-3 min-w-0">
                <h3 className="font-bold text-indigo-900 mb-1.5 text-xs sm:text-sm uppercase tracking-wider flex flex-wrap items-center gap-1.5">
                  <span>{toCleanUppercase(t.anatomyTitle)}:</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
                    <span>－5 ·</span>
                    <Pow base="x" exp="2" />
                    <span>·</span>
                    <Pow base="y" exp="3" />
                  </span>
                </h3>
                <ul className="space-y-1 text-xs sm:text-sm text-slate-700">
                  <li className="flex items-start gap-1.5">
                    <span className="text-indigo-600 font-bold shrink-0">•</span>
                    <span className="break-words [overflow-wrap:anywhere]">
                      <strong>{t.coefTitle}</strong> {t.coefDesc}
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-indigo-600 font-bold shrink-0">•</span>
                    <span className="break-words [overflow-wrap:anywhere]">
                      <strong>{t.mainPartTitle}</strong> {t.mainPartDescPre}{' '}
                      <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold text-indigo-950">
                        <Pow base="x" exp="2" />
                        <span>·</span>
                        <Pow base="y" exp="3" />
                      </span>
                      {t.mainPartDescPost}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl min-w-0">
                  <span className="font-bold text-emerald-800 block mb-1">✓ {toCleanUppercase(t.areMonomials)}:</span>
                  <span className="text-slate-700 font-mono inline-flex flex-wrap items-center gap-1.5">
                    <span className="whitespace-nowrap">7,</span>
                    <span className="whitespace-nowrap">－3 · x,</span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <Frac num="1" den="2" small />
                      <span>·</span>
                      <Pow base="x" exp="2" />
                      <span>· y,</span>
                    </span>
                    <span className="whitespace-nowrap">
                      <Pow base="x" exp="3" />
                    </span>
                  </span>
                </div>
                <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl min-w-0">
                  <span className="font-bold text-rose-800 block mb-1">✗ {toCleanUppercase(t.notMonomials)}:</span>
                  <span className="text-slate-700 font-mono inline-flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center whitespace-nowrap">
                      <Frac num="3" den="x" small />,
                    </span>
                    <span className="whitespace-nowrap">x ＋ y,</span>
                    <span className="inline-flex items-center whitespace-nowrap">
                      <span>4 ·</span>
                      <Pow base="x" exp="－2" />
                      <span>,</span>
                    </span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <span>4 ·</span>
                      <Radical>x</Radical>
                    </span>
                  </span>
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
                <h2 className="text-lg sm:text-2xl font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.card2Title}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                {t.card2Intro}
              </p>

              <div className="space-y-2 mb-3 text-xs sm:text-sm">
                <div className="p-2.5 sm:p-3 bg-slate-50 border border-slate-200 rounded-xl leading-relaxed break-words [overflow-wrap:anywhere]">
                  <span className="font-bold text-slate-900">{t.degVarTitle}</span> {t.degVarDesc}
                  <div className="text-indigo-900 mt-1 font-mono font-bold flex flex-wrap items-center gap-1.5">
                    <span>{t.degVarEgPre}</span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <span>4 ·</span>
                      <Pow base="x" exp="3" />
                      <span>·</span>
                      <Pow base="y" exp="2" />
                    </span>
                    <span>{t.degVarEgPost}</span>
                  </div>
                </div>
                <div className="p-2.5 sm:p-3 bg-slate-50 border border-slate-200 rounded-xl leading-relaxed break-words [overflow-wrap:anywhere]">
                  <span className="font-bold text-slate-900">{t.degTotalTitle}</span> {t.degTotalDesc}
                  <div className="text-indigo-900 mt-1 font-mono font-bold flex flex-wrap items-center gap-1.5">
                    <span>{t.degTotalEgPre}</span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <span>4 ·</span>
                      <Pow base="x" exp="3" />
                      <span>·</span>
                      <Pow base="y" exp="2" />
                    </span>
                    <span>{t.degTotalEgPost}</span>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <span>3 ＋ 2 ＝ 5</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50/70 border border-blue-200 rounded-xl sm:rounded-2xl p-3 sm:p-4 text-xs sm:text-sm text-slate-700 space-y-1.5 break-words [overflow-wrap:anywhere]">
                <div>
                  <strong>{t.likeMon}</strong> {t.likeMonDescPre}{' '}
                  <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold text-blue-950">
                    <span>3 ·</span>
                    <Pow base="x" exp="2" />
                    <span>· y</span>
                  </span>{' '}
                  {t.likeMonDescMid}{' '}
                  <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold text-blue-950">
                    <span>－7 ·</span>
                    <Pow base="x" exp="2" />
                    <span>· y</span>
                  </span>
                  {t.likeMonDescPost}
                </div>
                <div>
                  <strong>{t.oppMon}</strong> {t.oppMonDescPre}{' '}
                  <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold text-blue-950">
                    <span>5 ·</span>
                    <Pow base="x" exp="3" />
                  </span>{' '}
                  {t.oppMonDescMid}{' '}
                  <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold text-blue-950">
                    <span>－5 ·</span>
                    <Pow base="x" exp="3" />
                  </span>
                  {t.oppMonDescPost}
                </div>
                <div>
                  <strong>{t.constMon}</strong> {t.constMonDescPre}{' '}
                  <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold text-blue-950">
                    <span>8 ＝ 8 ·</span>
                    <Pow base="x" exp="0" />
                  </span>
                  {t.constMonDescPost}
                </div>
                <div>
                  <strong>{t.zeroMon}</strong> {t.zeroMonDesc}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* INTERACTIVE LAB */}
        <section className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 border border-slate-200 shadow-md mb-8 sm:mb-12 w-full min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-5 border-b border-slate-100">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-1.5">
                🔬 {toCleanUppercase(t.labBadge)}
              </div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 break-words [overflow-wrap:anywhere] flex flex-wrap items-center gap-1.5">
                <span>{isEn ? 'Monomial Explorer' : 'Εξερεύνηση Μονωνύμου'}</span>
                <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
                  <span>M(x, y) ＝ c ·</span>
                  <Pow base="x" exp="a" />
                  <span>·</span>
                  <Pow base="y" exp="b" />
                </span>
              </h2>
            </div>
            <div className="text-xs text-slate-500 max-w-xs break-words [overflow-wrap:anywhere]">
              {t.labDesc}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start w-full min-w-0">
            <div className="lg:col-span-5 space-y-4 bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200 w-full min-w-0">
              <CustomSlider label={t.sliderCoef} min={-5} max={5} value={coefC} onChange={setCoefC} color="#4f46e5" />
              <CustomSlider label={t.sliderExpX} min={0} max={5} value={expA} onChange={setExpA} color="#4f46e5" />
              <CustomSlider label={t.sliderExpY} min={0} max={5} value={expB} onChange={setExpB} color="#4f46e5" />
              <div className="pt-2 border-t border-slate-200 space-y-4">
                <CustomSlider label={t.sliderValX} min={-3} max={3} value={valX} onChange={setValX} color="#059669" />
                <CustomSlider label={t.sliderValY} min={-3} max={3} value={valY} onChange={setValY} color="#059669" />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-4 w-full min-w-0">
              <div className="p-4 sm:p-6 bg-indigo-950 text-white rounded-2xl shadow-inner text-center w-full min-w-0">
                <span className="text-[10px] sm:text-xs uppercase tracking-wider text-indigo-300 font-bold block mb-2">
                  {toCleanUppercase(t.monFormTitle)}
                </span>
                <div className="text-lg sm:text-2xl lg:text-3xl font-mono font-black tracking-wide py-1 inline-flex flex-wrap items-center justify-center gap-1.5">
                  <span>M(x, y) ＝ {formatSignedNum(coefC)} ·</span>
                  <Pow base="x" exp={expA} />
                  <span>·</span>
                  <Pow base="y" exp={expB} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 text-center">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl min-w-0">
                  <span className="text-[10px] sm:text-xs text-slate-500 font-semibold block mb-0.5">{t.degXLabel}</span>
                  <span className="text-xs sm:text-sm font-bold text-indigo-900 break-words">
                    {isZeroMonomial ? t.undefinedDeg : `${expA}${t.degreeSuffix}`}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl min-w-0">
                  <span className="text-[10px] sm:text-xs text-slate-500 font-semibold block mb-0.5">{t.degTotalLabel}</span>
                  <span className="text-xs sm:text-sm font-bold text-indigo-900 break-words">
                    {isZeroMonomial ? t.undefinedDeg : `${totalDeg}${t.degreeSuffix}`}
                  </span>
                </div>
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl min-w-0">
                  <span className="text-[10px] sm:text-xs text-emerald-700 font-semibold block mb-0.5">
                    {t.valLabel} ({formatSignedNum(valX)}, {formatSignedNum(valY)})
                  </span>
                  <span className="text-xs sm:text-sm font-black text-emerald-800 break-words">
                    {formatSignedNum(numVal)}
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 p-3 sm:p-4 rounded-xl border border-slate-200 w-full min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-600 uppercase">{toCleanUppercase(t.oppLabel)}:</span>
                <span className="font-mono font-bold text-sm text-indigo-900 inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span>{formatSignedNum(oppCoef)} ·</span>
                  <Pow base="x" exp={expA} />
                  <span>·</span>
                  <Pow base="y" exp={expB} />
                </span>
              </div>

              {/* STEP-BY-STEP SUBSTITUTION & EVALUATION */}
              <div className="bg-emerald-50/60 p-3.5 sm:p-4 rounded-xl border border-emerald-200 w-full min-w-0 space-y-2.5">
                <span className="text-xs font-bold text-emerald-900 block uppercase break-words [overflow-wrap:anywhere]">
                  {toCleanUppercase(`${t.stepsTitle} x ＝ ${formatSignedNum(valX)}, y ＝ ${formatSignedNum(valY)}`)}:
                </span>

                <div className="space-y-2 font-mono text-xs sm:text-sm">
                  <div className="p-2.5 bg-white border border-emerald-100 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 min-w-0">
                    <span className="font-sans text-xs font-semibold text-slate-500 shrink-0">
                      {t.step1Label}
                    </span>
                    <div className="font-bold text-slate-800 inline-flex flex-wrap items-center gap-1.5 break-words">
                      <span className="whitespace-nowrap">
                        M({formatSignedNum(valX)}, {formatSignedNum(valY)}) ＝ {formatSignedNum(coefC)} ·
                      </span>
                      <Pow base={formatBaseWithParens(valX)} exp={expA} />
                      <span>·</span>
                      <Pow base={formatBaseWithParens(valY)} exp={expB} />
                    </div>
                  </div>

                  <div className="p-2.5 bg-white border border-emerald-100 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 min-w-0">
                    <span className="font-sans text-xs font-semibold text-slate-500 shrink-0">
                      {t.step2Label}
                    </span>
                    <div className="font-bold text-indigo-900 inline-flex flex-wrap items-center gap-1.5 whitespace-nowrap">
                      <span>
                        ＝ {formatSignedNum(coefC)} · {formatSignedNum(powXVal)} · {formatSignedNum(powYVal)}
                      </span>
                    </div>
                  </div>

                  <div className="p-2.5 bg-emerald-100/70 border border-emerald-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 min-w-0">
                    <span className="font-sans text-xs font-semibold text-emerald-900 shrink-0">
                      {t.step3Label}
                    </span>
                    <div className="font-black text-emerald-900 text-sm sm:text-base whitespace-nowrap">
                      ＝ {formatSignedNum(numVal)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SOLVED PROBLEMS WITH SVG */}
        <section className="mb-8 sm:mb-12 w-full min-w-0">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-2.5 sm:w-3 h-6 sm:h-8 bg-indigo-600 rounded-full" />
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
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4 break-words [overflow-wrap:anywhere]">
                  {t.prob1Desc}
                </p>

                <svg
                  viewBox="0 0 420 150"
                  role="img"
                  aria-label={t.prob1SvgAria}
                  className="w-full max-w-[440px] h-auto mx-auto block select-none mb-4 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <text x="210" y="24" textAnchor="middle" fill="#1e293b" fontSize="13" fontWeight="700">
                    {t.prob1SvgTitle}
                  </text>
                  <line x1="30" y1="122" x2="390" y2="122" stroke="#94a3b8" strokeWidth="1.5" />

                  <rect x="65" y="62" width="26" height="60" rx="4" fill="#4f46e5" />
                  <text x="78" y="55" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700">2</text>
                  <rect x="95" y="92" width="26" height="30" rx="4" fill="#0ea5e9" />
                  <text x="108" y="85" textAnchor="middle" fill="#0369a1" fontSize="11" fontWeight="700">1</text>
                  <text x="93" y="138" textAnchor="middle" fill="#334155" fontSize="12" fontWeight="700">M₁</text>

                  <rect x="180" y="62" width="26" height="60" rx="4" fill="#4f46e5" />
                  <text x="193" y="55" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700">2</text>
                  <rect x="210" y="92" width="26" height="30" rx="4" fill="#0ea5e9" />
                  <text x="223" y="85" textAnchor="middle" fill="#0369a1" fontSize="11" fontWeight="700">1</text>
                  <text x="208" y="138" textAnchor="middle" fill="#334155" fontSize="12" fontWeight="700">M₂</text>

                  <rect x="295" y="92" width="26" height="30" rx="4" fill="#4f46e5" />
                  <text x="308" y="85" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700">1</text>
                  <rect x="325" y="62" width="26" height="60" rx="4" fill="#0ea5e9" />
                  <text x="338" y="55" textAnchor="middle" fill="#0369a1" fontSize="11" fontWeight="700">2</text>
                  <text x="323" y="138" textAnchor="middle" fill="#334155" fontSize="12" fontWeight="700">M₃</text>
                </svg>

                <div className="w-full mb-4 rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full table-fixed text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold">
                      <tr>
                        <th className="p-2 border-b break-words">{t.prob1ColMon}</th>
                        <th className="p-2 border-b break-words">{t.prob1ColDegX}</th>
                        <th className="p-2 border-b break-words">{t.prob1ColDegY}</th>
                        <th className="p-2 border-b break-words">{t.prob1ColDegTot}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-mono">
                      <tr>
                        <td className="p-2 break-words">M₁</td>
                        <td className="p-2">2</td>
                        <td className="p-2">1</td>
                        <td className="p-2 font-bold text-indigo-700">3</td>
                      </tr>
                      <tr>
                        <td className="p-2 break-words">M₂</td>
                        <td className="p-2">2</td>
                        <td className="p-2">1</td>
                        <td className="p-2 font-bold text-indigo-700">3</td>
                      </tr>
                      <tr>
                        <td className="p-2 break-words">M₃</td>
                        <td className="p-2">1</td>
                        <td className="p-2">2</td>
                        <td className="p-2 font-bold text-indigo-700">3</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-slate-800 break-words [overflow-wrap:anywhere]">
                  {t.prob1Res}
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
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4 break-words [overflow-wrap:anywhere]">
                  {t.prob2Desc}
                </p>

                <svg
                  viewBox="0 0 420 150"
                  role="img"
                  aria-label={t.prob2SvgAria}
                  className="w-full max-w-[440px] h-auto mx-auto block select-none mb-4 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <text x="210" y="24" textAnchor="middle" fill="#1e293b" fontSize="13" fontWeight="700">
                    {t.prob2SvgTitle}
                  </text>
                  <rect x="24" y="54" width="104" height="58" rx="8" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.5" />
                  <text x="76" y="78" textAnchor="middle" fill="#312e81" fontSize="12" fontWeight="700">x ＝ －2</text>
                  <text x="76" y="98" textAnchor="middle" fill="#4f46e5" fontSize="12" fontWeight="700">(－2)² ＝ 4</text>

                  <line x1="128" y1="83" x2="156" y2="83" stroke="#64748b" strokeWidth="2" />

                  <rect x="156" y="54" width="108" height="58" rx="8" fill="#f0fdf4" stroke="#059669" strokeWidth="1.5" />
                  <text x="210" y="78" textAnchor="middle" fill="#065f46" fontSize="12" fontWeight="700">－3 · 4 · 4</text>
                  <text x="210" y="98" textAnchor="middle" fill="#059669" fontSize="12" fontWeight="700">－12 · 4</text>

                  <line x1="264" y1="83" x2="292" y2="83" stroke="#64748b" strokeWidth="2" />

                  <rect x="292" y="54" width="104" height="58" rx="8" fill="#ecfdf5" stroke="#047857" strokeWidth="1.5" />
                  <text x="344" y="88" textAnchor="middle" fill="#064e3b" fontSize="14" fontWeight="800">＝ －48</text>
                </svg>

                <div className="space-y-2 text-xs sm:text-sm text-slate-700 mb-4">
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl break-words [overflow-wrap:anywhere]">
                    <strong>{t.prob2Step1}</strong>{' '}
                    <span className="font-mono font-bold">－3 · (－2)² · 4</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl break-words [overflow-wrap:anywhere]">
                    <strong>{t.prob2Step2}</strong>{' '}
                    <span className="font-mono font-bold">－3 · 4 · 4 ＝ －48</span>
                  </div>
                </div>

                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-slate-800 font-bold break-words [overflow-wrap:anywhere]">
                  {t.prob2Res}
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
                    <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
                      <span>3 ·</span>
                      <Pow base="x" exp="－1" />
                    </span>{' '}
                    {t.alert1DescMid}{' '}
                    <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold">
                      <span>2 ·</span>
                      <Radical>x</Radical>
                    </span>{' '}
                    {t.alert1DescPost}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold shrink-0">•</span>
                  <span className="break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert2Title}</strong> {t.alert2DescPre}{' '}
                    <Frac num="4" den="x" small />{' '}
                    {t.alert2DescMid}{' '}
                    <Frac num="x" den="4" small />{' '}
                    {t.alert2DescPost}{' '}
                    <Frac num="1" den="4" small />.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold shrink-0">•</span>
                  <span className="break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert3Title}</strong> {t.alert3Desc}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold shrink-0">•</span>
                  <span className="break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert4Title}</strong> {t.alert4DescPre}{' '}
                    <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold text-amber-950">
                      <span>－</span>
                      <Pow base="x" exp="3" />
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
            href="/g-gymnasiou/08-mononima-ask"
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