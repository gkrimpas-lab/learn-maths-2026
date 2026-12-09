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
    pageTitle: "Πολυώνυμα | Θεωρία Γ' Γυμνασίου",
    pageDesc: "Αναλυτική θεωρία για πολυώνυμα, διώνυμα, τριώνυμα, αναγωγή όμοιων όρων, βαθμό πολυωνύμου, κανονική μορφή και σταθερό όρο με διαδραστικό εργαστήριο.",
    backNav: "Γ' Γυμνασίου",
    heroBadge: "ΚΕΦΑΛΑΙΟ 08 • Γ' ΓΥΜΝΑΣΙΟΥ",
    heroTitle: "Πολυώνυμα",
    heroDesc: "Πώς συνδυάζονται μη όμοια μονώνυμα σε πολυώνυμα, διώνυμα και τριώνυμα, τι σημαίνει αναγωγή όμοιων όρων, κανονική (φθίνουσα) μορφή και πώς βρίσκουμε τον βαθμό του πολυωνύμου.",
    btnExercises: "ΑΣΚΗΣΕΙΣ",
    btnGoExercises: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    card1Badge: "1",
    card1Title: "Πολυώνυμα, Διώνυμα, Τριώνυμα και Αναγωγή",
    polyDef: "Πολυώνυμο ονομάζεται κάθε αλγεβρική παράσταση που είναι άθροισμα μονωνύμων που δεν είναι όμοια μεταξύ τους. Κάθε μονώνυμο λέγεται όρος του πολυωνύμου.",
    binomial: "Διώνυμο",
    binomialDesc: "Πολυώνυμο με ακριβώς 2 μη όμοιους όρους.",
    trinomial: "Τριώνυμο",
    trinomialDesc: "Πολυώνυμο με ακριβώς 3 μη όμοιους όρους.",
    reductionTitle: "Αναγωγή όμοιων όρων:",
    reductionDesc: "Προσθέτουμε ή αφαιρούμε τους συντελεστές των όμοιων όρων κρατώντας το ίδιο κύριο μέρος, ώστε να φτάσουμε στην ανηγμένη μορφή του πολυωνύμου.",

    card2Badge: "2",
    card2Title: "Βαθμός Πολυωνύμου, Κανονική Μορφή και Σταθερός Όρος",
    card2Intro: "Πριν βρούμε τον βαθμό ενός πολυωνύμου, κάνουμε πρώτα όλες τις αναγωγές όμοιων όρων:",
    polyDegreeRuleTitle: "Κανόνας βαθμού:",
    polyDegreeRuleDesc: "Ο βαθμός του ανηγμένου πολυωνύμου ισούται με τον μεγαλύτερο βαθμό ανάμεσα στους όρους του.",
    stdFormTitle: "Κανονική (φθίνουσα) μορφή:",
    stdFormDesc: "Γράφουμε τους όρους κατά φθίνουσες δυνάμεις της μεταβλητής:",
    constTermTitle: "Σταθερός όρος:",
    constTermDesc: "Ο όρος βαθμού 0 χωρίς μεταβλητή (στο παράδειγμα: －9).",

    labBadge: "ΕΡΓΑΣΤΗΡΙΟ ΠΟΛΥΩΝΥΜΩΝ",
    labTitle: "Εξερεύνηση Πολυωνύμου P(x) ＝ a · x² ＋ b · x ＋ c",
    labDesc: "Μετακίνησε τους δείκτες για να δεις τον τύπο, τον βαθμό, την ανάλυση των όρων και την τιμή P(x).",
    sliderLabelA: "Συντελεστής δευτεροβάθμιου όρου (a):",
    sliderLabelB: "Συντελεστής πρωτοβάθμιου όρου (b):",
    sliderLabelC: "Σταθερός όρος (c):",
    sliderLabelX: "Τιμή μεταβλητής (x):",
    polyFormTitle: "ΜΟΡΦΗ ΠΟΛΥΩΝΥΜΟΥ",
    typeBadgeLabel: "Τύπος",
    degBadgeLabel: "Βαθμός",
    valBadgeLabel: "Τιμή P",
    termBreakdownTitle: "ΑΝΑΛΥΣΗ ΟΡΩΝ ΓΙΑ",
    constantLabel: "σταθερός όρος",
    polyZero: "ΜΗΔΕΝΙΚΟ ΠΟΛΥΩΝΥΜΟ",
    polyMono: "ΜΟΝΩΝΥΜΟ",
    polyBino: "ΔΙΩΝΥΜΟ",
    polyTrino: "ΤΡΙΩΝΥΜΟ",
    degNone: "ΧΩΡΙΣ ΒΑΘΜΟ (0)",
    degSecond: "2ος ΒΑΘΜΟΣ",
    degFirst: "1ος ΒΑΘΜΟΣ",
    degZero: "0ος ΒΑΘΜΟΣ (ΣΤΑΘΕΡΟ)",

    solvedTitle: "Λυμένα Προβλήματα Πολυωνύμων",
    prob1Badge: "ΠΡΟΒΛΗΜΑ 1: ΑΝΑΓΩΓΗ ΚΑΙ ΒΑΘΜΟΣ",
    prob1Title: "Απλοποίηση, φθίνουσα διάταξη και εύρεση βαθμού",
    prob1DescPre: "Δίνεται το πολυώνυμο:",
    prob1DescPost: "Να γραφεί στην ανηγμένη μορφή του κατά φθίνουσες δυνάμεις του x και να βρεθούν ο βαθμός και ο σταθερός όρος του.",
    prob1ColPower: "Δύναμη",
    prob1ColTerms: "Όμοιοι Όροι",
    prob1ColResult: "Αποτέλεσμα",
    prob1ResReduced: "Ανηγμένη μορφή:",
    prob1ResDeg: "Βαθμός: 3ος βαθμός.",
    prob1ResConst: "Σταθερός όρος: －8.",

    prob2Badge: "ΠΡΟΒΛΗΜΑ 2: ΓΕΩΜΕΤΡΙΚΗ ΕΦΑΡΜΟΓΗ",
    prob2Title: "Περίμετρος και Εμβαδόν Ορθογωνίου ως Πολυώνυμα",
    prob2DescPre: "Ένα ορθογώνιο έχει μήκος",
    prob2DescMid: "και πλάτος",
    prob2DescPost: "(με x σε μέτρα, x ＞ 0).",
    prob2DescQ1: "α) Εκφράστε την περίμετρο Π(x) ως πολυώνυμο.",
    prob2DescQ2: "β) Εκφράστε το εμβαδόν E(x) ως πολυώνυμο και βρείτε τον βαθμό του.",
    prob2ColMeasure: "Μέγεθος",
    prob2ColFormula: "Τύπος",
    prob2ColCalculation: "Πολυώνυμο",
    prob2RowPerimeter: "Περίμετρος Π(x)",
    prob2RowArea: "Εμβαδόν E(x)",
    prob2ResPerimeter: "Περίμετρος Π(x): 6 · x ＋ 10 (Διώνυμο 1ου βαθμού).",
    prob2ResArea: "Εμβαδόν E(x): 2 · x² ＋ 5 · x (Διώνυμο 2ου βαθμού).",
    prob2SvgAria: "Σχήμα ορθογωνίου με μήκος 2x + 5 και πλάτος x",
    prob2SvgTitle: "Ορθογώνιο με διαστάσεις L ＝ 2 · x ＋ 5 και W ＝ x",

    alertTitle: "ΠΡΟΣΟΧΗ: ΣΥΝΗΘΗ ΛΑΘΗ ΣΤΑ ΠΟΛΥΩΝΥΜΑ",
    alert1Title: "Βαθμός πριν την αναγωγή:",
    alert1DescPre: "Στο",
    alert1DescPost: "οι όροι με x³ αλληλοαναιρούνται (2 － 2 ＝ 0), οπότε το πολυώνυμο είναι 1ου βαθμού και όχι 3ου.",
    alert2Title: "Πρόσημο σταθερού όρου:",
    alert2DescPre: "Στο",
    alert2DescPost: "ο σταθερός όρος είναι －9 (με το πρόσημο μείον).",
    alert3Title: "Σύνθετα κλασματικά μέτρα:",
    alert3DescPre: "Όταν εμφανίζεται παράσταση μορφής",
    alert3DescPost: "εκτελούμε πρώτα τις πράξεις στον αριθμητή και στον παρονομαστή.",
    alert4Title: "Μη όμοιοι όροι:",
    alert4Desc: "Δεν προσθέτουμε όρους με διαφορετικούς εκθέτες στο x (π.χ. το 2 · x² ＋ 3 · x μένει ως διώνυμο).",

    bottomTitle: "Εξασκηθείτε στα Πολυώνυμα!",
    bottomDesc: "Δοκιμάστε τις γνώσεις σας σε διαδραστικές ασκήσεις και προβλήματα με δεξαμενές εκδοχών και άμεση ανατροφοδότηση.",
    bottomBtn: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ ΠΟΛΥΩΝΥΜΩΝ",

    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Πολυώνυμα"
  },
  en: {
    pageTitle: "Polynomials | Grade 9 Theory",
    pageDesc: "Complete theory on polynomials, binomials, trinomials, combining like terms, polynomial degree, standard descending form, and constant terms with an interactive lab.",
    backNav: "Grade 9",
    heroBadge: "CHAPTER 08 • GRADE 9",
    heroTitle: "Polynomials",
    heroDesc: "How non-like monomials combine into polynomials, binomials, and trinomials, what combining like terms and standard descending form mean, and how to find a polynomial's degree.",
    btnExercises: "EXERCISES",
    btnGoExercises: "GO TO EXERCISES",

    card1Badge: "1",
    card1Title: "Polynomials, Binomials, Trinomials & Simplifying",
    polyDef: "A polynomial is any algebraic expression that is a sum of non-like monomials. Each monomial is called a term of the polynomial.",
    binomial: "Binomial",
    binomialDesc: "A polynomial with exactly 2 non-like terms.",
    trinomial: "Trinomial",
    trinomialDesc: "A polynomial with exactly 3 non-like terms.",
    reductionTitle: "Combining like terms:",
    reductionDesc: "Add or subtract the coefficients of like terms while keeping the literal part to reach the reduced form of the polynomial.",

    card2Badge: "2",
    card2Title: "Polynomial Degree, Standard Form & Constant Term",
    card2Intro: "Before finding the degree of a polynomial, always combine all like terms first:",
    polyDegreeRuleTitle: "Degree rule:",
    polyDegreeRuleDesc: "The degree of a simplified polynomial equals the highest degree among its terms.",
    stdFormTitle: "Standard (descending) form:",
    stdFormDesc: "Write terms ordered by descending powers of the variable:",
    constTermTitle: "Constant term:",
    constTermDesc: "The degree-0 term with no variable (in the example: －9).",

    labBadge: "POLYNOMIALS LAB",
    labTitle: "Polynomial Explorer P(x) ＝ a · x² ＋ b · x ＋ c",
    labDesc: "Adjust the sliders to view the type, degree, term breakdown, and value P(x).",
    sliderLabelA: "Quadratic term coefficient (a):",
    sliderLabelB: "Linear term coefficient (b):",
    sliderLabelC: "Constant term (c):",
    sliderLabelX: "Variable value (x):",
    polyFormTitle: "POLYNOMIAL FORM",
    typeBadgeLabel: "Type",
    degBadgeLabel: "Degree",
    valBadgeLabel: "Value P",
    termBreakdownTitle: "TERMS BREAKDOWN FOR",
    constantLabel: "constant term",
    polyZero: "ZERO POLYNOMIAL",
    polyMono: "MONOMIAL",
    polyBino: "BINOMIAL",
    polyTrino: "TRINOMIAL",
    degNone: "NO DEGREE (0)",
    degSecond: "DEGREE 2",
    degFirst: "DEGREE 1",
    degZero: "DEGREE 0 (CONSTANT)",

    solvedTitle: "Solved Polynomial Problems",
    prob1Badge: "PROBLEM 1: SIMPLIFYING & DEGREE",
    prob1Title: "Simplifying, descending order, and degree",
    prob1DescPre: "Given the polynomial:",
    prob1DescPost: "Write it in reduced form in descending powers of x and find its degree and constant term.",
    prob1ColPower: "Power",
    prob1ColTerms: "Like Terms",
    prob1ColResult: "Result",
    prob1ResReduced: "Reduced form:",
    prob1ResDeg: "Degree: 3rd degree.",
    prob1ResConst: "Constant term: －8.",

    prob2Badge: "PROBLEM 2: GEOMETRIC APPLICATION",
    prob2Title: "Rectangle Perimeter & Area as Polynomials",
    prob2DescPre: "A rectangle has length",
    prob2DescMid: "and width",
    prob2DescPost: "(with x in meters, x ＞ 0).",
    prob2DescQ1: "a) Express the perimeter P(x) as a polynomial.",
    prob2DescQ2: "b) Express the area A(x) as a polynomial and find its degree.",
    prob2ColMeasure: "Quantity",
    prob2ColFormula: "Formula",
    prob2ColCalculation: "Polynomial",
    prob2RowPerimeter: "Perimeter P(x)",
    prob2RowArea: "Area A(x)",
    prob2ResPerimeter: "Perimeter P(x): 6 · x ＋ 10 (1st-degree binomial).",
    prob2ResArea: "Area A(x): 2 · x² ＋ 5 · x (2nd-degree binomial).",
    prob2SvgAria: "Diagram of a rectangle with length 2x + 5 and width x",
    prob2SvgTitle: "Rectangle with dimensions L ＝ 2 · x ＋ 5 and W ＝ x",

    alertTitle: "CAUTION: COMMON PITFALLS WITH POLYNOMIALS",
    alert1Title: "Degree before simplifying:",
    alert1DescPre: "In",
    alert1DescPost: "the x³ terms cancel out (2 － 2 ＝ 0), so the polynomial has degree 1, not 3.",
    alert2Title: "Sign of the constant term:",
    alert2DescPre: "In",
    alert2DescPost: "the constant term is －9 (including the minus sign).",
    alert3Title: "Compound fractional expressions:",
    alert3DescPre: "When an expression has the form",
    alert3DescPost: "simplify the numerator and denominator first.",
    alert4Title: "Non-like terms:",
    alert4Desc: "Do not add terms with different powers of x (for example, 2 · x² ＋ 3 · x stays a binomial).",

    bottomTitle: "Practice Polynomials!",
    bottomDesc: "Test your skills with interactive exercises and problems drawn from multi-variant pools with instant feedback.",
    bottomBtn: "GO TO POLYNOMIAL EXERCISES",

    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Polynomials"
  }
};

export default function PolionimaTheory() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/09-polionima`;

  const [coefA, setCoefA] = useState(2);
  const [coefB, setCoefB] = useState(-3);
  const [coefC, setCoefC] = useState(5);
  const [valX, setValX] = useState(2);

  const nonZeroTerms = [coefA !== 0, coefB !== 0, coefC !== 0].filter(Boolean).length;

  let polyType = t.polyZero;
  if (nonZeroTerms === 1) polyType = t.polyMono;
  else if (nonZeroTerms === 2) polyType = t.polyBino;
  else if (nonZeroTerms === 3) polyType = t.polyTrino;

  let polyDegree = t.degNone;
  if (coefA !== 0) polyDegree = t.degSecond;
  else if (coefB !== 0) polyDegree = t.degFirst;
  else if (coefC !== 0) polyDegree = t.degZero;

  const termAVal = coefA * Math.pow(valX, 2);
  const termBVal = coefB * valX;
  const termCVal = coefC;
  const totalVal = termAVal + termBVal + termCVal;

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
          href="/g-gymnasiou/09-polionima-ask"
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
                href="/g-gymnasiou/09-polionima-ask"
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

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                {t.polyDef}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3 text-xs sm:text-sm">
                <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl min-w-0">
                  <div className="font-bold text-indigo-900 mb-1">{t.binomial}</div>
                  <p className="text-xs text-slate-600 break-words [overflow-wrap:anywhere]">{t.binomialDesc}</p>
                  <div className="font-mono font-bold text-indigo-700 mt-1 text-xs whitespace-nowrap">2 · x ＋ 5</div>
                </div>
                <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl min-w-0">
                  <div className="font-bold text-indigo-900 mb-1">{t.trinomial}</div>
                  <p className="text-xs text-slate-600 break-words [overflow-wrap:anywhere]">{t.trinomialDesc}</p>
                  <div className="font-mono font-bold text-indigo-700 mt-1 text-xs inline-flex items-center gap-1 whitespace-nowrap">
                    <span>3 ·</span>
                    <Pow base="x" exp="2" />
                    <span>－ 4 · x ＋ 7</span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 leading-relaxed break-words [overflow-wrap:anywhere]">
                <strong>{t.reductionTitle}</strong> {t.reductionDesc}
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

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-3 text-xs sm:text-sm text-amber-950 break-words [overflow-wrap:anywhere]">
                <strong>{t.polyDegreeRuleTitle}</strong> {t.polyDegreeRuleDesc}
              </div>

              <div className="space-y-2 text-xs sm:text-sm text-slate-700">
                <div className="p-2.5 sm:p-3 bg-slate-50 border border-slate-200 rounded-xl break-words [overflow-wrap:anywhere]">
                  <strong>{t.stdFormTitle}</strong> {t.stdFormDesc}
                  <div className="font-mono font-bold text-indigo-700 mt-1 inline-flex flex-wrap items-center gap-1">
                    <span>P(x) ＝ 5 ·</span>
                    <Pow base="x" exp="3" />
                    <span>－ 2 ·</span>
                    <Pow base="x" exp="2" />
                    <span>＋ 7 · x － 9</span>
                  </div>
                </div>
                <div className="p-2.5 sm:p-3 bg-slate-50 border border-slate-200 rounded-xl break-words [overflow-wrap:anywhere]">
                  <strong>{t.constTermTitle}</strong> {t.constTermDesc}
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
                <span>{isEn ? 'Polynomial Explorer' : 'Εξερεύνηση Πολυωνύμου'}</span>
                <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono">
                  <span>P(x) ＝ a ·</span>
                  <Pow base="x" exp="2" />
                  <span>＋ b · x ＋ c</span>
                </span>
              </h2>
            </div>
            <div className="text-xs text-slate-500 max-w-xs break-words [overflow-wrap:anywhere]">
              {t.labDesc}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start w-full min-w-0">
            <div className="lg:col-span-5 space-y-4 bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200 w-full min-w-0">
              <CustomSlider label={t.sliderLabelA} min={-5} max={5} value={coefA} onChange={setCoefA} color="#4f46e5" />
              <CustomSlider label={t.sliderLabelB} min={-5} max={5} value={coefB} onChange={setCoefB} color="#4f46e5" />
              <CustomSlider label={t.sliderLabelC} min={-5} max={5} value={coefC} onChange={setCoefC} color="#4f46e5" />
              <div className="pt-2 border-t border-slate-200">
                <CustomSlider label={t.sliderLabelX} min={-3} max={3} value={valX} onChange={setValX} color="#059669" />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-4 w-full min-w-0">
              <div className="p-4 sm:p-6 bg-indigo-950 text-white rounded-2xl shadow-inner text-center w-full min-w-0">
                <span className="text-[10px] sm:text-xs uppercase tracking-wider text-indigo-300 font-bold block mb-2">
                  {toCleanUppercase(t.polyFormTitle)}
                </span>
                <div className="text-base sm:text-xl lg:text-2xl font-mono font-black tracking-wide py-1 inline-flex flex-wrap items-center justify-center gap-1.5">
                  <span>P(x) ＝</span>
                  {coefA !== 0 ? (
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <span>{coefA} ·</span>
                      <Pow base="x" exp="2" />
                    </span>
                  ) : null}
                  {coefB > 0 ? (
                    <span className="whitespace-nowrap">
                      {coefA !== 0 ? `＋ ${coefB} · x` : `${coefB} · x`}
                    </span>
                  ) : coefB < 0 ? (
                    <span className="whitespace-nowrap">－ {Math.abs(coefB)} · x</span>
                  ) : null}
                  {coefC > 0 ? (
                    <span className="whitespace-nowrap">
                      {coefA !== 0 || coefB !== 0 ? `＋ ${coefC}` : `${coefC}`}
                    </span>
                  ) : coefC < 0 ? (
                    <span className="whitespace-nowrap">－ {Math.abs(coefC)}</span>
                  ) : coefA === 0 && coefB === 0 ? (
                    <span>0</span>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 text-center">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl min-w-0">
                  <span className="text-[10px] sm:text-xs text-slate-500 font-semibold block mb-0.5">{t.typeBadgeLabel}</span>
                  <span className="text-xs sm:text-sm font-bold text-indigo-900 break-words">{polyType}</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl min-w-0">
                  <span className="text-[10px] sm:text-xs text-slate-500 font-semibold block mb-0.5">{t.degBadgeLabel}</span>
                  <span className="text-xs sm:text-sm font-bold text-indigo-900 break-words">{polyDegree}</span>
                </div>
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl min-w-0">
                  <span className="text-[10px] sm:text-xs text-emerald-700 font-semibold block mb-0.5">
                    {t.valBadgeLabel}({valX})
                  </span>
                  <span className="text-xs sm:text-sm font-black text-emerald-800 break-words">{totalVal}</span>
                </div>
              </div>

              <div className="bg-slate-50 p-3 sm:p-4 rounded-xl border border-slate-200 w-full min-w-0">
                <span className="text-xs font-bold text-slate-600 block mb-2 uppercase break-words">
                  {toCleanUppercase(`${t.termBreakdownTitle} x ＝ ${valX}`)}:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-xs text-center">
                  <div className="p-2.5 bg-indigo-50 border border-indigo-200 rounded-lg">
                    <span className="text-indigo-900 font-bold inline-flex items-center justify-center gap-0.5 mb-0.5">
                      <span>a ·</span>
                      <Pow base="x" exp="2" />
                    </span>
                    <span className="text-indigo-700 block break-words">
                      {coefA} · ({valX})² ＝ {termAVal}
                    </span>
                  </div>
                  <div className="p-2.5 bg-indigo-50 border border-indigo-200 rounded-lg">
                    <span className="text-indigo-900 font-bold block mb-0.5">b · x</span>
                    <span className="text-indigo-700 block break-words">
                      {coefB} · ({valX}) ＝ {termBVal}
                    </span>
                  </div>
                  <div className="p-2.5 bg-indigo-50 border border-indigo-200 rounded-lg">
                    <span className="text-indigo-900 font-bold block mb-0.5">c ({t.constantLabel})</span>
                    <span className="text-indigo-700 block break-words">{termCVal}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SOLVED PROBLEMS */}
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
                  {t.prob1DescPre}{' '}
                  <span className="font-mono font-bold text-slate-900 inline-flex flex-wrap items-center gap-1 my-1 p-2 bg-slate-50 rounded-lg border border-slate-200">
                    <span>A(x) ＝ 4 ·</span>
                    <Pow base="x" exp="3" />
                    <span>－ 2 ·</span>
                    <Pow base="x" exp="2" />
                    <span>＋ 5 · x －</span>
                    <Pow base="x" exp="3" />
                    <span>＋ 6 ·</span>
                    <Pow base="x" exp="2" />
                    <span>－ 8</span>
                  </span>{' '}
                  {t.prob1DescPost}
                </p>

                <div className="w-full mb-4 rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full table-fixed text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold">
                      <tr>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob1ColPower}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob1ColTerms}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob1ColResult}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs font-mono">
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">
                          <Pow base="x" exp="3" />
                        </td>
                        <td className="p-2 sm:p-2.5 break-words">4 · x³ － 1 · x³</td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">3 · x³</td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">
                          <Pow base="x" exp="2" />
                        </td>
                        <td className="p-2 sm:p-2.5 break-words">－2 · x² ＋ 6 · x²</td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">4 · x²</td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">
                          <Pow base="x" exp="1" />
                        </td>
                        <td className="p-2 sm:p-2.5 break-words">5 · x</td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">5 · x</td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">
                          <Pow base="x" exp="0" />
                        </td>
                        <td className="p-2 sm:p-2.5 break-words">－8</td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">－8</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-slate-800 space-y-1 break-words [overflow-wrap:anywhere]">
                  <div>
                    <strong>{t.prob1ResReduced}</strong>{' '}
                    <span className="font-mono font-bold text-emerald-900">A(x) ＝ 3 · x³ ＋ 4 · x² ＋ 5 · x － 8</span>
                  </div>
                  <div>
                    <strong>{t.prob1ResDeg}</strong>
                  </div>
                  <div>
                    <strong>{t.prob1ResConst}</strong>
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
                    <span className="font-mono font-bold text-slate-900 whitespace-nowrap">L ＝ 2 · x ＋ 5</span>{' '}
                    {t.prob2DescMid}{' '}
                    <span className="font-mono font-bold text-slate-900 whitespace-nowrap">W ＝ x</span>{' '}
                    {t.prob2DescPost}
                  </p>
                  <p>{t.prob2DescQ1}</p>
                  <p>{t.prob2DescQ2}</p>
                </div>

                <svg
                  viewBox="0 0 420 140"
                  role="img"
                  aria-label={t.prob2SvgAria}
                  className="w-full max-w-[440px] h-auto mx-auto block select-none mb-4 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <text x="210" y="20" textAnchor="middle" fill="#1e293b" fontSize="12" fontWeight="700">
                    {t.prob2SvgTitle}
                  </text>
                  <rect x="95" y="34" width="230" height="72" rx="4" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="210" y="50" textAnchor="middle" fill="#312e81" fontSize="12" fontWeight="700">
                    2 · x ＋ 5
                  </text>
                  <text x="84" y="74" textAnchor="end" fill="#0f766e" fontSize="12" fontWeight="700">
                    x
                  </text>
                </svg>

                <div className="w-full mb-4 rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full table-fixed text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold">
                      <tr>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob2ColMeasure}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob2ColFormula}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob2ColCalculation}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs font-mono">
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob2RowPerimeter}</td>
                        <td className="p-2 sm:p-2.5 break-words">2 · (L ＋ W)</td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">6 · x ＋ 10</td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob2RowArea}</td>
                        <td className="p-2 sm:p-2.5 break-words">L · W</td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">2 · x² ＋ 5 · x</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-slate-800 space-y-1 break-words [overflow-wrap:anywhere]">
                  <div>
                    <strong>{t.prob2ResPerimeter}</strong>
                  </div>
                  <div>
                    <strong>{t.prob2ResArea}</strong>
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
                    <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold text-amber-950">
                      <span>P(x) ＝ 2 ·</span>
                      <Pow base="x" exp="3" />
                      <span>－ 2 ·</span>
                      <Pow base="x" exp="3" />
                      <span>＋ x ＋ 1</span>
                    </span>
                    , {t.alert1DescPost}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold shrink-0">•</span>
                  <span className="break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert2Title}</strong> {t.alert2DescPre}{' '}
                    <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono font-bold text-amber-950">
                      <span>5 ·</span>
                      <Pow base="x" exp="3" />
                      <span>－ 2 ·</span>
                      <Pow base="x" exp="2" />
                      <span>＋ 7 · x － 9</span>
                    </span>{' '}
                    {t.alert2DescPost}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold shrink-0">•</span>
                  <span className="break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert3Title}</strong> {t.alert3DescPre}{' '}
                    <ComplexFrac num="x ＋ 1" den="2" />{' '}
                    {t.alert3DescPost}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold shrink-0">•</span>
                  <span className="break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert4Title}</strong> {t.alert4Desc}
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
            href="/g-gymnasiou/09-polionima-ask"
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