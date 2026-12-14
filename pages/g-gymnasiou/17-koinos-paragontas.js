import React, { useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Layout from '../../components/Layout';

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x || 1;
}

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
        role="img"
        aria-label="Square root symbol"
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
          {value}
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
        <span>{Math.round((min + max) / 2)}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

const I18N = {
  el: {
    pageTitle: "Παραγοντοποίηση: Κοινός Παράγοντας | Θεωρία Γ' Γυμνασίου",
    pageDesc: "Αναλυτική θεωρία για την παραγοντοποίηση πολυωνύμων με κοινό παράγοντα, Μ.Κ.Δ. συντελεστών, κοινές μεταβλητές και παρενθέσεις με διαδραστικό εργαστήριο.",
    backNav: "Γ' Γυμνασίου",
    heroBadge: "ΚΕΦΑΛΑΙΟ 15 • Γ' ΓΥΜΝΑΣΙΟΥ",
    heroTitle: "Παραγοντοποίηση: Κοινός Παράγοντας",
    heroDesc: "Τι σημαίνει παραγοντοποιώ ένα πολυώνυμο; Μάθετε πώς μετατρέπουμε ένα άθροισμα όρων σε γινόμενο παραγόντων εξάγοντας τον κοινό παράγοντα (αριθμό, μεταβλητή ή ολόκληρη παρένθεση).",
    btnExercises: "ΑΣΚΗΣΕΙΣ",
    btnGoExercises: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    card1Badge: "1",
    card1Title: "Η Έννοια της Παραγοντοποίησης",
    card1DefTitle: "Ορισμός Παραγοντοποίησης:",
    card1DefDesc: "Παραγοντοποίηση ενός πολυωνύμου ονομάζεται η διαδικασία με την οποία το γράφουμε ως γινόμενο δύο ή περισσότερων πολυωνύμων μικρότερου βαθμού.",
    card1ReverseTitle: "Αντίστροφη της Επιμεριστικής Ιδιότητας:",
    card1ExpandLabel: "Ανάπτυγμα (Επιμεριστική):",
    card1FactorLabel: "Παραγοντοποίηση (Κοινός Παράγοντας):",

    card2Badge: "2",
    card2Title: "Πώς Βρίσκουμε τον Κοινό Παράγοντα",
    card2Desc: "Για να εξάγουμε τον μέγιστο κοινό παράγοντα από όλους τους όρους ενός πολυωνύμου, ακολουθούμε 3 βήματα:",
    card2Step1: "1. Συντελεστές: Βρίσκουμε τον Μέγιστο Κοινό Διαιρέτη (Μ.Κ.Δ.) των απολύτων τιμών των συντελεστών.",
    card2Step2: "2. Μεταβλητές: Παίρνουμε κάθε κοινή μεταβλητή με τον μικρότερο εκθέτη που εμφανίζεται.",
    card2Step3: "3. Διαίρεση: Διαιρούμε κάθε όρο του πολυωνύμου με τον κοινό παράγοντα για να βρούμε τι μένει μέσα στην παρένθεση.",

    card3Badge: "3",
    card3Title: "Κοινός Παράγοντας Ολόκληρη Παρένθεση",
    card3Desc: "Πολλές φορές ο κοινός παράγοντας δεν είναι ένα απλό μονώνυμο, αλλά μια ολόκληρη αλγεβρική παρένθεση:",
    card3Note: "Ειδική περίπτωση: Αν οι όροι στην παρένθεση είναι αντίθετοι, βγάζουμε κοινό παράγοντα το πλην (－1), π.χ. (β － α) ＝ －(α － β).",

    labBadge: "ΕΡΓΑΣΤΗΡΙΟ ΚΟΙΝΟΥ ΠΑΡΑΓΟΝΤΑ",
    labTitle: "Διαδραστική Παραγοντοποίηση: a · x² ＋ b · x",
    labDesc: "Ρυθμίστε τους συντελεστές a και b για να δείτε τον Μ.Κ.Δ. των συντελεστών, τον κοινό παράγοντα και το γεωμετρικό μοντέλο εμβαδού.",
    sliderLabelA: "Συντελεστής πρώτου όρου (a):",
    sliderLabelB: "Συντελεστής δεύτερου όρου (b):",
    tableColElement: "Στοιχείο",
    tableColResult: "Τιμή / Έκφραση",
    rowGcd: "Μ.Κ.Δ.(a, b)",
    rowCommonFactor: "Κοινός Παράγοντας",
    rowInsideParens: "Όροι εντός παρένθεσης",
    labFinalHeader: "ΠΑΡΑΓΟΝΤΟΠΟΙΗΜΕΝΗ ΜΟΡΦΗ",
    svgAria: "Γεωμετρικό μοντέλο εξαγωγής κοινού παράγοντα",
    svgCaption: "Ενοποίηση δύο ορθογωνίων με κοινό ύψος (κοινό παράγοντα)",

    solvedTitle: "Λυμένα Προβλήματα Παραγοντοποίησης",
    prob1Badge: "ΠΡΟΒΛΗΜΑ 1: ΜΟΝΩΝΥΜΟ & ΠΑΡΕΝΘΕΣΗ ΩΣ ΚΟΙΝΟΣ ΠΑΡΑΓΟΝΤΑΣ",
    prob1Title: "Παραγοντοποίηση πολυωνύμων με κοινό παράγοντα",
    prob1DescPre: "Να παραγοντοποιηθούν τα πολυώνυμα:",
    prob1ColPoly: "Πολυώνυμο",
    prob1ColCommon: "Κοινός Παράγοντας",
    prob1ColFactored: "Παραγοντοποίηση",

    prob2Badge: "ΠΡΟΒΛΗΜΑ 2: ΓΕΩΜΕΤΡΙΚΗ ΕΦΑΡΜΟΓΗ ΕΜΒΑΔΟΥ",
    prob2Title: "Εύρεση άγνωστης διάστασης ορθογωνίου με παραγοντοποίηση",
    prob2DescPre: "Ένα ορθογώνιο χωράφι έχει εμβαδόν",
    prob2DescMid: "και πλάτος",
    prob2DescPost: "(με x ＞ 0). Να εκφραστεί το μήκος L(x) του ορθογωνίου ως πολυώνυμο.",
    prob2ColStep: "Στάδιο",
    prob2ColExpr: "Πράξεις",
    prob2ColResult: "Αποτέλεσμα",
    prob2Step1: "1. Κοινός παράγοντας",
    prob2Step2: "2. Παραγοντοποίηση E(x)",
    prob2Step3: "3. Εύρεση μήκους L(x)",
    prob2ResFinal: "Μήκος ορθογωνίου:",

    alertTitle: "ΠΡΟΣΟΧΗ: ΣΥΝΗΘΗ ΛΑΘΗ ΣΤΟΝ ΚΟΙΝΟ ΠΑΡΑΓΟΝΤΑ",
    alert1Title: "Μην ξεχνάτε τη μονάδα (1) μέσα στην παρένθεση:",
    alert1DescPre: "Όταν ολόκληρος ο όρος είναι ο κοινός παράγοντας, στη θέση του μένει 1 (και ΟΧΙ 0):",
    alert2Title: "Εξαγωγή του ΜΕΓΙΣΤΟΥ κοινού παράγοντα:",
    alert2DescPre: "Στο",
    alert2DescMid: "η παραγοντοποίηση είναι ημιτελής. Ο μέγιστος κοινός παράγοντας είναι 6 · x:",
    alert3Title: "Πρόσημα όταν βγάζουμε αρνητικό κοινό παράγοντα:",
    alert3DescPre: "Όταν εξάγουμε αρνητικό κοινό παράγοντα, αλλάζουν πρόσημο ΟΛΟΙ οι όροι στην παρένθεση:",
    alert4Title: "Έλεγχος με επιμεριστική ιδιότητα:",
    alert4Desc: "Πολλαπλασιάζοντας ξανά τον κοινό παράγοντα με την παρένθεση πρέπει να παίρνουμε το αρχικό πολυώνυμο.",

    bottomTitle: "Εξασκηθείτε στον Κοινό Παράγοντα!",
    bottomDesc: "Δοκιμάστε τις γνώσεις σας σε διαδραστικές ασκήσεις και προβλήματα με δεξαμενές εκδοχών και άμεση ανατροφοδότηση.",
    bottomBtn: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Παραγοντοποίηση: Κοινός Παράγοντας"
  },
  en: {
    pageTitle: "Factorization: Common Factor | Grade 9 Theory",
    pageDesc: "Complete theory on polynomial factorization by taking out the greatest common factor (GCD of coefficients, variables, and parentheses) with an interactive lab.",
    backNav: "Grade 9",
    heroBadge: "CHAPTER 15 • GRADE 9",
    heroTitle: "Factorization: Common Factor",
    heroDesc: "What does it mean to factor a polynomial? Learn how to rewrite a sum of terms as a product of factors by extracting the greatest common factor (number, variable, or entire parenthesis).",
    btnExercises: "EXERCISES",
    btnGoExercises: "GO TO EXERCISES",

    card1Badge: "1",
    card1Title: "Concept of Polynomial Factorization",
    card1DefTitle: "Definition of Factorization:",
    card1DefDesc: "Factoring a polynomial means rewriting it as a product of two or more polynomials of lower degree.",
    card1ReverseTitle: "Reverse of the Distributive Property:",
    card1ExpandLabel: "Expansion (Distributive):",
    card1FactorLabel: "Factorization (Common Factor):",

    card2Badge: "2",
    card2Title: "How to Find the Greatest Common Factor",
    card2Desc: "To extract the greatest common factor from all terms of a polynomial, follow 3 steps:",
    card2Step1: "1. Coefficients: Find the Greatest Common Divisor (GCD) of the absolute values of the coefficients.",
    card2Step2: "2. Variables: Take every common variable raised to its lowest appearing exponent.",
    card2Step3: "3. Division: Divide each term of the polynomial by the common factor to find what remains inside the parentheses.",

    card3Badge: "3",
    card3Title: "Common Factor as an Entire Parenthesis",
    card3Desc: "Often the common factor is not a single monomial, but an entire algebraic expression in parentheses:",
    card3Note: "Special case: If the terms inside parentheses are opposites, factor out －1, e.g. (b － a) ＝ －(a － b).",

    labBadge: "COMMON FACTOR LAB",
    labTitle: "Interactive Factorization: a · x² ＋ b · x",
    labDesc: "Adjust coefficients a and b to inspect the GCD of coefficients, the common factor, and the geometric area model.",
    sliderLabelA: "First term coefficient (a):",
    sliderLabelB: "Second term coefficient (b):",
    tableColElement: "Element",
    tableColResult: "Value / Expression",
    rowGcd: "GCD(a, b)",
    rowCommonFactor: "Common Factor",
    rowInsideParens: "Terms inside parentheses",
    labFinalHeader: "FACTORED FORM",
    svgAria: "Geometric model of factoring out a common factor",
    svgCaption: "Combining two rectangles with shared height (common factor)",

    solvedTitle: "Solved Factorization Problems",
    prob1Badge: "PROBLEM 1: MONOMIAL & PARENTHESIS COMMON FACTORS",
    prob1Title: "Factoring polynomials using a common factor",
    prob1DescPre: "Factor the following polynomials:",
    prob1ColPoly: "Polynomial",
    prob1ColCommon: "Common Factor",
    prob1ColFactored: "Factored Form",

    prob2Badge: "PROBLEM 2: GEOMETRIC RECTANGLE DIMENSION",
    prob2Title: "Finding an unknown rectangle side via factorization",
    prob2DescPre: "A rectangular field has area",
    prob2DescMid: "and width",
    prob2DescPost: "(with x ＞ 0). Express the length L(x) of the rectangle as a polynomial.",
    prob2ColStep: "Stage",
    prob2ColExpr: "Operations",
    prob2ColResult: "Result",
    prob2Step1: "1. Common factor",
    prob2Step2: "2. Factor E(x)",
    prob2Step3: "3. Find length L(x)",
    prob2ResFinal: "Rectangle length:",

    alertTitle: "CAUTION: COMMON PITFALLS WITH COMMON FACTORS",
    alert1Title: "Do not forget the 1 inside the parentheses:",
    alert1DescPre: "When an entire term is the common factor, 1 remains in its place (NOT 0):",
    alert2Title: "Extract the GREATEST common factor:",
    alert2DescPre: "In",
    alert2DescMid: "the factorization is incomplete. The greatest common factor is 6 · x:",
    alert3Title: "Signs when factoring out a negative common factor:",
    alert3DescPre: "When factoring out a negative common factor, ALL signs inside parentheses invert:",
    alert4Title: "Verify via the distributive property:",
    alert4Desc: "Multiplying the common factor back through the parentheses must yield the original polynomial.",

    bottomTitle: "Practice Common Factor Factorization!",
    bottomDesc: "Test your skills with interactive exercises and problems drawn from multi-variant pools with instant feedback.",
    bottomBtn: "GO TO EXERCISES",

    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Factorization: Common Factor"
  }
};

export default function KoinosParagontasTheory() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/17-koinos-paragontas`;

  const [coefA, setCoefA] = useState(6);
  const [coefB, setCoefB] = useState(9);

  const g = gcd(coefA, coefB);
  const quotA = coefA / g;
  const quotB = coefB / g;

  const commonFactorStr = g === 1 ? 'x' : `${g} · x`;
  const innerFirstStr = quotA === 1 ? 'x' : `${quotA} · x`;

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
          href="/g-gymnasiou/17-koinos-paragontas-ask"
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
                href="/g-gymnasiou/17-koinos-paragontas-ask"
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
            <div className="min-w-0 space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-indigo-100 text-indigo-700 font-black flex items-center justify-center text-sm sm:text-lg shrink-0">
                  {t.card1Badge}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.card1Title}
                </h2>
              </div>

              <div className="p-3 bg-indigo-50/70 border border-indigo-100 rounded-xl text-xs sm:text-sm text-slate-700 leading-relaxed min-w-0">
                <span className="font-bold text-indigo-950 block mb-1">{t.card1DefTitle}</span>
                <span className="break-words [overflow-wrap:anywhere]">{t.card1DefDesc}</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 space-y-1.5 min-w-0">
                <div className="font-bold text-slate-900">{t.card1ReverseTitle}</div>
                <div className="font-mono text-indigo-900 break-words [overflow-wrap:anywhere]">
                  <span className="font-sans text-slate-500 block">{t.card1ExpandLabel}</span>
                  <span>3 · x · (2 · x ＋ 5) ＝ 6 · <Pow base="x" exp="2" /> ＋ 15 · x</span>
                </div>
                <div className="font-mono font-bold text-emerald-900 pt-1 break-words [overflow-wrap:anywhere]">
                  <span className="font-sans font-normal text-slate-500 block">{t.card1FactorLabel}</span>
                  <span>6 · <Pow base="x" exp="2" /> ＋ 15 · x ＝ 3 · x · (2 · x ＋ 5)</span>
                </div>
              </div>
            </div>
          </div>

          {/* CARD 2 */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-colors min-w-0">
            <div className="min-w-0 space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-indigo-100 text-indigo-700 font-black flex items-center justify-center text-sm sm:text-lg shrink-0">
                  {t.card2Badge}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.card2Title}
                </h2>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">
                {t.card2Desc}
              </p>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 space-y-1.5 min-w-0">
                <p className="break-words [overflow-wrap:anywhere]">{t.card2Step1}</p>
                <p className="break-words [overflow-wrap:anywhere]">{t.card2Step2}</p>
                <p className="break-words [overflow-wrap:anywhere]">{t.card2Step3}</p>
                <div className="mt-2 p-2 bg-white rounded border border-slate-200 font-mono font-bold text-indigo-950 break-words [overflow-wrap:anywhere]">
                  8 · <Pow base="x" exp="3" /> － 12 · <Pow base="x" exp="2" /> ＝ 4 · <Pow base="x" exp="2" /> · (2 · x － 3)
                </div>
              </div>
            </div>
          </div>

          {/* CARD 3 */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-colors min-w-0">
            <div className="min-w-0 space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-indigo-100 text-indigo-700 font-black flex items-center justify-center text-sm sm:text-lg shrink-0">
                  {t.card3Badge}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.card3Title}
                </h2>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">
                {t.card3Desc}
              </p>

              <div className="p-3 bg-indigo-50/60 border border-indigo-100 rounded-xl font-mono text-xs font-bold text-indigo-950 space-y-1 break-words [overflow-wrap:anywhere]">
                <div>5 · (x ＋ 2) ＋ y · (x ＋ 2)</div>
                <div className="text-indigo-700">＝ (x ＋ 2) · (5 ＋ y)</div>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-950 leading-relaxed break-words [overflow-wrap:anywhere]">
                {t.card3Note}
              </div>
            </div>
          </div>
        </div>

        {/* INTERACTIVE LAB */}
        <section className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 border border-slate-200 shadow-md mb-8 sm:mb-12 w-full min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-5 border-b border-slate-100">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-1.5">
                🧩 {toCleanUppercase(t.labBadge)}
              </div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
                {t.labTitle}
              </h2>
            </div>
            <div className="text-xs text-slate-500 max-w-xs break-words [overflow-wrap:anywhere]">
              {t.labDesc}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start w-full min-w-0">
            <div className="lg:col-span-5 space-y-5 bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200 w-full min-w-0">
              <div className="space-y-4">
                <CustomSlider label={t.sliderLabelA} min={2} max={12} value={coefA} onChange={setCoefA} color="#4f46e5" />
                <CustomSlider label={t.sliderLabelB} min={2} max={12} value={coefB} onChange={setCoefB} color="#059669" />
              </div>

              <div className="w-full rounded-xl border border-slate-200 bg-white overflow-hidden">
                <table className="w-full table-fixed text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold">
                    <tr>
                      <th className="p-2 border-b break-words">{t.tableColElement}</th>
                      <th className="p-2 border-b break-words">{t.tableColResult}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono">
                    <tr>
                      <td className="p-2 font-sans font-semibold text-slate-800 break-words">{t.rowGcd}</td>
                      <td className="p-2 font-bold text-indigo-700">{g}</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-sans font-semibold text-slate-800 break-words">{t.rowCommonFactor}</td>
                      <td className="p-2 font-bold text-emerald-700">{commonFactorStr}</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-sans font-semibold text-slate-800 break-words">{t.rowInsideParens}</td>
                      <td className="p-2 font-bold text-indigo-900">{`(${innerFirstStr} ＋ ${quotB})`}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1 min-w-0">
                <span className="text-[11px] font-bold text-emerald-800 uppercase block">
                  {toCleanUppercase(t.labFinalHeader)}:
                </span>
                <div className="text-xs sm:text-sm font-mono font-black text-emerald-950 break-words [overflow-wrap:anywhere]">
                  <span>{coefA} · <Pow base="x" exp="2" /> ＋ {coefB} · x ＝ {commonFactorStr} · ({innerFirstStr} ＋ {quotB})</span>
                </div>
              </div>
            </div>

            {/* SVG Rectangle Factorization Model */}
            <div className="lg:col-span-7 bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200 flex flex-col items-center justify-center w-full min-w-0">
              <svg
                viewBox="0 0 380 210"
                role="img"
                aria-label={t.svgAria}
                className="w-full max-w-[480px] h-auto mx-auto block select-none rounded-xl bg-white border border-slate-200"
              >
                <text x="190" y="22" textAnchor="middle" fill="#1e293b" fontSize="11" fontWeight="800">
                  {t.svgCaption}
                </text>

                {/* Shared Height Label (Common Factor) */}
                <text x="48" y="106" textAnchor="end" fill="#047857" fontSize="12" fontWeight="800">
                  {commonFactorStr}
                </text>
                <line x1="56" y1="54" x2="56" y2="150" stroke="#059669" strokeWidth="2" />

                {/* Left Rectangle: coefA * x^2 */}
                <rect x="66" y="54" width="144" height="96" fill="#e0e7ff" stroke="#4338ca" strokeWidth="1.8" />
                <text x="138" y="98" textAnchor="middle" fill="#312e81" fontSize="13" fontWeight="800">
                  {coefA} · x²
                </text>
                <text x="138" y="116" textAnchor="middle" fill="#4f46e5" fontSize="11" fontWeight="700">
                  ({commonFactorStr}) · ({innerFirstStr})
                </text>
                <text x="138" y="168" textAnchor="middle" fill="#312e81" fontSize="12" fontWeight="800">
                  {innerFirstStr}
                </text>

                {/* Right Rectangle: coefB * x */}
                <rect x="210" y="54" width="134" height="96" fill="#d1fae5" stroke="#059669" strokeWidth="1.8" />
                <text x="277" y="98" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="800">
                  {coefB} · x
                </text>
                <text x="277" y="116" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700">
                  ({commonFactorStr}) · {quotB}
                </text>
                <text x="277" y="168" textAnchor="middle" fill="#065f46" fontSize="12" fontWeight="800">
                  ＋ {quotB}
                </text>

                {/* Total Width Bracket */}
                <line x1="66" y1="180" x2="344" y2="180" stroke="#1e293b" strokeWidth="1.5" />
                <text x="205" y="196" textAnchor="middle" fill="#1e293b" fontSize="12" fontWeight="800">
                  {innerFirstStr} ＋ {quotB}
                </text>
              </svg>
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
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4 break-words [overflow-wrap:anywhere]">
                  {t.prob1DescPre}
                </p>

                <div className="w-full mb-4 rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full table-fixed text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold">
                      <tr>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob1ColPoly}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob1ColCommon}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob1ColFactored}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs font-mono">
                      <tr>
                        <td className="p-2 sm:p-2.5 break-words">
                          12 · <Pow base="x" exp="3" /> － 18 · <Pow base="x" exp="2" /> ＋ 6 · x
                        </td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">6 · x</td>
                        <td className="p-2 sm:p-2.5 font-bold text-emerald-800 break-words">
                          6 · x · (2 · <Pow base="x" exp="2" /> － 3 · x ＋ 1)
                        </td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 break-words">
                          x · (x － 4) ＋ 3 · (x － 4)
                        </td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">(x － 4)</td>
                        <td className="p-2 sm:p-2.5 font-bold text-emerald-800 break-words">
                          (x － 4) · (x ＋ 3)
                        </td>
                      </tr>
                    </tbody>
                  </table>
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
                    <span className="font-mono font-bold text-slate-900">
                      E(x) ＝ 6 · <Pow base="x" exp="2" /> ＋ 15 · x
                    </span>{' '}
                    {t.prob2DescMid}{' '}
                    <span className="font-mono font-bold text-slate-900">W(x) ＝ 3 · x</span>{' '}
                    {t.prob2DescPost}
                  </p>
                </div>

                <div className="w-full mb-4 rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full table-fixed text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold">
                      <tr>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob2ColStep}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob2ColExpr}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob2ColResult}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs font-mono">
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob2Step1}</td>
                        <td className="p-2 sm:p-2.5 break-words">Μ.Κ.Δ.(6, 15) ＝ 3, min exp ＝ 1</td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">3 · x</td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob2Step2}</td>
                        <td className="p-2 sm:p-2.5 break-words">6 · <Pow base="x" exp="2" /> ＋ 15 · x</td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">3 · x · (2 · x ＋ 5)</td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob2Step3}</td>
                        <td className="p-2 sm:p-2.5 break-words">E(x) ＝ W(x) · L(x)</td>
                        <td className="p-2 sm:p-2.5 font-bold text-emerald-800 break-words">2 · x ＋ 5</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-slate-800 break-words [overflow-wrap:anywhere]">
                  <strong>{t.prob2ResFinal}</strong>{' '}
                  <span className="font-mono font-bold text-emerald-900">L(x) ＝ 2 · x ＋ 5</span>.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ALERT BOX */}
        <section className="bg-amber-50 border-2 border-amber-300 rounded-2xl sm:rounded-3xl p-4 sm:p-7 mb-8 sm:mb-12 shadow-sm w-full min-w-0">
          <div className="flex items-start gap-2.5 sm:gap-4 min-w-0">
            <span className="text-2xl sm:text-3xl shrink-0">⚠️</span>
            <div className="space-y-2.5 min-w-0 flex-1">
              <h3 className="text-base sm:text-xl font-black text-amber-950 leading-tight break-words [overflow-wrap:anywhere]">
                {toCleanUppercase(t.alertTitle)}
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-amber-900 leading-relaxed min-w-0">
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert1Title}</strong> {t.alert1DescPre}{' '}
                    <span className="font-mono font-bold">
                      4 · <Pow base="x" exp="2" /> ＋ 4 · x ＝ 4 · x · (x ＋ 1)
                    </span>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert2Title}</strong> {t.alert2DescPre}{' '}
                    <span className="font-mono font-bold">
                      12 · <Pow base="x" exp="2" /> ＋ 18 · x ＝ 3 · x · (4 · x ＋ 6)
                    </span>{' '}
                    {t.alert2DescMid}{' '}
                    <span className="font-mono font-bold">6 · x · (2 · x ＋ 3)</span>.
                  </span>
                </li>
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert3Title}</strong> {t.alert3DescPre}{' '}
                    <span className="font-mono font-bold">
                      －5 · <Pow base="x" exp="2" /> － 10 · x ＝ －5 · x · (x ＋ 2)
                    </span>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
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
            href="/g-gymnasiou/17-koinos-paragontas-ask"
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