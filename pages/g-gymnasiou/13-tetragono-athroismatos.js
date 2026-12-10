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
    pageTitle: "Αλγεβρικές Ταυτότητες: Τετράγωνο Αθροίσματος | Θεωρία Γ' Γυμνασίου",
    pageDesc: "Αναλυτική θεωρία για την έννοια της αλγεβρικής ταυτότητας, το τετράγωνο αθροίσματος (α + β)² = α² + 2αβ + β², την αλγεβρική απόδειξη, τη γεωμετρική ερμηνεία και διαδραστικό εργαστήριο.",
    backNav: "Γ' Γυμνασίου",
    heroBadge: "ΚΕΦΑΛΑΙΟ 12 • Γ' ΓΥΜΝΑΣΙΟΥ",
    heroTitle: "Ταυτότητες: Τετράγωνο Αθροίσματος",
    heroDesc: "Τι είναι η αλγεβρική ταυτότητα και πώς διαφέρει από μια εξίσωση; Ανακαλύψτε το τετράγωνο αθροίσματος δύο όρων μέσα από την αλγεβρική απόδειξη, τη γεωμετρική ερμηνεία εμβαδών, διαδραστικό εργαστήριο και εφαρμογές.",
    btnExercises: "ΑΣΚΗΣΕΙΣ",
    btnGoExercises: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    card1Badge: "1",
    card1Title: "Η Έννοια της Αλγεβρικής Ταυτότητας",
    card1DefTitle: "Ορισμός Ταυτότητας:",
    card1DefDesc: "Αλγεβρική ταυτότητα (ή απλώς ταυτότητα) ονομάζεται κάθε ισότητα που περιέχει μεταβλητές και επαληθεύεται για ΟΛΕΣ τις τιμές των μεταβλητών της.",
    card1CompareTitle: "Διάκριση Ταυτότητας και Εξίσωσης:",
    card1IdentityEg: "Ταυτότητα: 2 · (x ＋ 3) ＝ 2 · x ＋ 6 (ισχύει για κάθε πραγματικό αριθμό x).",
    card1EquationEg: "Εξίσωση: 2 · x ＋ 6 ＝ 10 (ισχύει μόνο για x ＝ 2).",

    card2Badge: "2",
    card2Title: "Τετράγωνο Αθροίσματος & Αλγεβρική Απόδειξη",
    card2Desc: "Για οποιουσδήποτε πραγματικούς αριθμούς ή αλγεβρικές παραστάσεις α και β, το τετράγωνο του αθροίσματός τους ισούται με το τετράγωνο του πρώτου, συν το διπλάσιο γινόμενο των δύο, συν το τετράγωνο του δεύτερου:",
    card2ProofTitle: "Αλγεβρική Απόδειξη:",
    card2VerbalRule: "«Τετράγωνο του πρώτου ＋ 2 · (πρώτος) · (δεύτερος) ＋ τετράγωνο του δεύτερου»",

    card3Badge: "3",
    card3Title: "Γεωμετρική Ερμηνεία του (α ＋ β)²",
    card3Desc: "Αν α ＞ 0 και β ＞ 0, το (α ＋ β)² παριστάνει το εμβαδόν ενός τετραγώνου με πλευρά μήκους α ＋ β. Αν χωρίσουμε κάθε πλευρά σε τμήματα α και β, το μεγάλο τετράγωνο διαμερίζεται σε 4 χωρία:",
    card3Part1: "1. Ένα τετράγωνο πλευράς α με εμβαδόν α².",
    card3Part2: "2. Δύο ίσα ορθογώνια διαστάσεων α και β με συνολικό εμβαδόν α · β ＋ α · β ＝ 2 · α · β.",
    card3Part3: "3. Ένα τετράγωνο πλευράς β με εμβαδόν β².",

    labBadge: "ΕΡΓΑΣΤΗΡΙΟ ΤΕΤΡΑΓΩΝΟΥ ΑΘΡΟΙΣΜΑΤΟΣ",
    labTitle: "Γεωμετρική & Αριθμητική Επαλήθευση: (α ＋ β)²",
    labDesc: "Ρυθμίστε τα μήκη α και β για να δείτε πώς το εμβαδόν του τετραγώνου ισούται πάντοτε με α² ＋ 2 · α · β ＋ β².",
    sliderLabelA: "Μήκος πρώτου τμήματος (α):",
    sliderLabelB: "Μήκος δεύτερου τμήματος (β):",
    svgAria: "Γεωμετρική ερμηνεία ταυτότητας (α + β)²",
    tableColPart: "Γεωμετρικό Τμήμα",
    tableColFormula: "Τύπος",
    tableColValue: "Τιμή",
    rowSquareA: "Τετράγωνο α²",
    rowRectsAB: "Δύο ορθογώνια 2 · α · β",
    rowSquareB: "Τετράγωνο β²",
    labVerifyHeader: "ΕΠΑΛΗΘΕΥΣΗ ΤΑΥΤΟΤΗΤΑΣ",

    solvedTitle: "Λυμένα Προβλήματα Εφαρμογής",
    prob1Badge: "ΠΡΟΒΛΗΜΑ 1: ΑΝΑΠΤΥΓΜΑ ΤΕΤΡΑΓΩΝΟΥ ΑΘΡΟΙΣΜΑΤΟΣ",
    prob1Title: "Ανάπτυγμα αλγεβρικής παράστασης με τη βοήθεια της ταυτότητας",
    prob1DescPre: "Να αναπτυχθεί η παράσταση:",
    prob1DescPost: "εφαρμόζοντας την ταυτότητα του τετραγώνου αθροίσματος.",
    prob1ColStep: "Βήμα",
    prob1ColExpr: "Εφαρμογή Ταυτότητας",
    prob1ColResult: "Αποτέλεσμα",
    prob1Step1: "1. Αναγνώριση όρων",
    prob1Step2: "2. Αντικατάσταση",
    prob1Step3: "3. Υπολογισμός δυνάμεων",
    prob1ResFinal: "Τελικό Ανάπτυγμα:",

    prob2Badge: "ΠΡΟΒΛΗΜΑ 2: ΥΠΟΛΟΓΙΣΜΟΣ ΜΕ ΤΑΥΤΟΤΗΤΑ & ΓΕΩΜΕΤΡΙΑ",
    prob2Title: "Γρήγορος υπολογισμός τετραγώνου αριθμού & επέκταση τετραγώνου",
    prob2DescPre: "α) Να υπολογιστεί το",
    prob2DescMid: "γράφοντας 103 ＝ 100 ＋ 3.",
    prob2DescPost: "β) Τετράγωνο πλευράς x μέτρων αυξάνεται κατά 4 μέτρα σε κάθε διάσταση. Εκφράστε το νέο εμβαδόν E(x) ως πολυώνυμο.",
    prob2ColPart: "Ερώτημα",
    prob2ColMethod: "Ανάλυση με (α ＋ β)²",
    prob2ColResult: "Αποτέλεσμα",
    prob2RowA: "α) 103²",
    prob2RowB: "β) Νέο Εμβαδόν E(x)",
    prob2ResA: "103² ＝ 10.000 ＋ 600 ＋ 9 ＝ 10.609.",
    prob2ResB: "Νέο εμβαδόν: E(x) ＝ x² ＋ 8 · x ＋ 16 τ.μ.",

    alertTitle: "ΠΡΟΣΟΧΗ: ΤΟ ΚΛΑΣΙΚΟ ΛΑΘΟΣ ΣΤΟ ΤΕΤΡΑΓΩΝΟ ΑΘΡΟΙΣΜΑΤΟΣ",
    alert1Title: "Μην ξεχνάτε το διπλάσιο γινόμενο 2 · α · β:",
    alert1DescPre: "Η έκφραση",
    alert1DescMid: "ΔΕΝ ισούται με",
    alert1DescPost: "Πρέπει πάντα να προσθέτουμε και το 2 · α · β:",
    alert2Title: "Ύψωση στο τετράγωνο όλου του όρου:",
    alert2DescPre: "Όταν ο πρώτος όρος είναι γινόμενο, όπως το 3 · x, υψώνουμε στο τετράγωνο ΚΑΙ το 3 ΚΑΙ το x:",
    alert3Title: "Διπλάσιο γινόμενο σε αριθμητικούς συντελεστές:",
    alert3DescPre: "Στο",
    alert3DescMid: "ο μεσαίος όρος είναι",
    alert4Title: "Ταυτότητα vs Εξίσωση:",
    alert4Desc: "Μια ταυτότητα ισχύει για κάθε τιμή των μεταβλητών, ενώ μια εξίσωση ζητά τις συγκεκριμένες τιμές που την επαληθεύουν.",

    bottomTitle: "Εξασκηθείτε στο Τετράγωνο Αθροίσματος!",
    bottomDesc: "Δοκιμάστε τις γνώσεις σας σε διαδραστικές ασκήσεις και προβλήματα με δεξαμενές εκδοχών και άμεση ανατροφοδότηση.",
    bottomBtn: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Ταυτότητες: Τετράγωνο Αθροίσματος"
  },
  en: {
    pageTitle: "Algebraic Identities: Square of a Sum | Grade 9 Theory",
    pageDesc: "Complete theory on algebraic identities, the square of a sum (a + b)² = a² + 2ab + b², algebraic proof, geometric interpretation, and interactive lab.",
    backNav: "Grade 9",
    heroBadge: "CHAPTER 12 • GRADE 9",
    heroTitle: "Identities: Square of a Sum",
    heroDesc: "What is an algebraic identity and how does it differ from an equation? Explore the square of a sum through algebraic proof, geometric area partitioning, an interactive lab, and applied problems.",
    btnExercises: "EXERCISES",
    btnGoExercises: "GO TO EXERCISES",

    card1Badge: "1",
    card1Title: "Concept of an Algebraic Identity",
    card1DefTitle: "Definition of Identity:",
    card1DefDesc: "An algebraic identity (or simply identity) is an equality involving variables that holds true for ALL values of its variables.",
    card1CompareTitle: "Identity vs. Equation:",
    card1IdentityEg: "Identity: 2 · (x ＋ 3) ＝ 2 · x ＋ 6 (holds for every real number x).",
    card1EquationEg: "Equation: 2 · x ＋ 6 ＝ 10 (holds only for x ＝ 2).",

    card2Badge: "2",
    card2Title: "Square of a Sum & Algebraic Proof",
    card2Desc: "For any real numbers or algebraic expressions a and b, the square of their sum equals the square of the first, plus twice the product of the two, plus the square of the second:",
    card2ProofTitle: "Algebraic Proof:",
    card2VerbalRule: "'Square of the first ＋ 2 · (first) · (second) ＋ square of the second'",

    card3Badge: "3",
    card3Title: "Geometric Interpretation of (a ＋ b)²",
    card3Desc: "For a ＞ 0 and b ＞ 0, (a ＋ b)² represents the area of a square with side length a ＋ b. Dividing each side into segments a and b partitions the square into 4 regions:",
    card3Part1: "1. A square of side a with area a².",
    card3Part2: "2. Two congruent rectangles of sides a and b with combined area a · b ＋ a · b ＝ 2 · a · b.",
    card3Part3: "3. A square of side b with area b².",

    labBadge: "SQUARE OF A SUM LAB",
    labTitle: "Geometric & Numerical Verification: (a ＋ b)²",
    labDesc: "Adjust lengths a and b to see how the square's total area always equals a² ＋ 2 · a · b ＋ b².",
    sliderLabelA: "First segment length (a):",
    sliderLabelB: "Second segment length (b):",
    svgAria: "Geometric interpretation of the identity (a + b)²",
    tableColPart: "Geometric Region",
    tableColFormula: "Formula",
    tableColValue: "Value",
    rowSquareA: "Square a²",
    rowRectsAB: "Two rectangles 2 · a · b",
    rowSquareB: "Square b²",
    labVerifyHeader: "IDENTITY VERIFICATION",

    solvedTitle: "Solved Applied Problems",
    prob1Badge: "PROBLEM 1: EXPANDING SQUARE OF A SUM",
    prob1Title: "Expanding an algebraic expression using the identity",
    prob1DescPre: "Expand the expression:",
    prob1DescPost: "using the square of a sum identity.",
    prob1ColStep: "Step",
    prob1ColExpr: "Applying Identity",
    prob1ColResult: "Result",
    prob1Step1: "1. Identify terms",
    prob1Step2: "2. Substitute",
    prob1Step3: "3. Simplify powers",
    prob1ResFinal: "Final Expansion:",

    prob2Badge: "PROBLEM 2: MENTAL CALCULATION & GEOMETRY",
    prob2Title: "Fast numerical square calculation & expanding a square",
    prob2DescPre: "a) Compute",
    prob2DescMid: "by writing 103 ＝ 100 ＋ 3.",
    prob2DescPost: "b) A square of side x meters is extended by 4 meters on each side. Express the new area A(x) as a polynomial.",
    prob2ColPart: "Part",
    prob2ColMethod: "Breakdown with (a ＋ b)²",
    prob2ColResult: "Result",
    prob2RowA: "a) 103²",
    prob2RowB: "b) New Area A(x)",
    prob2ResA: "103² ＝ 10,000 ＋ 600 ＋ 9 ＝ 10,609.",
    prob2ResB: "New area: A(x) ＝ x² ＋ 8 · x ＋ 16 sq. m.",

    alertTitle: "CAUTION: CLASSIC PITFALL IN SQUARE OF A SUM",
    alert1Title: "Never omit the middle term 2 · a · b:",
    alert1DescPre: "The expression",
    alert1DescMid: "does NOT equal",
    alert1DescPost: "Always include 2 · a · b:",
    alert2Title: "Squaring the entire first term:",
    alert2DescPre: "When the first term is a product such as 3 · x, square BOTH 3 AND x:",
    alert3Title: "Middle term with numerical coefficients:",
    alert3DescPre: "In",
    alert3DescMid: "the middle term is",
    alert4Title: "Identity vs. Equation:",
    alert4Desc: "An identity holds for every value of its variables, whereas an equation asks for specific solution values.",

    bottomTitle: "Practice the Square of a Sum!",
    bottomDesc: "Test your skills with interactive exercises and problems drawn from multi-variant pools with instant feedback.",
    bottomBtn: "GO TO EXERCISES",

    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Identities: Square of a Sum"
  }
};

export default function TetragonoAthroismatosTheory() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/13-tetragono-athroismatos`;

  const [segA, setSegA] = useState(4);
  const [segB, setSegB] = useState(2);

  const sumAB = segA + segB;
  const totalSquare = sumAB * sumAB;
  const aSq = segA * segA;
  const twoAB = 2 * segA * segB;
  const bSq = segB * segB;

  // Διαστάσεις SVG αναλογικές με segA και segB (χωρίς κενά/επικαλύψεις)
  const originX = 56;
  const originY = 44;
  const totalPx = 228;
  const pxA = Math.round((segA / sumAB) * totalPx);
  const pxB = totalPx - pxA;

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
          href="/g-gymnasiou/13-tetragono-athroismatos-ask"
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
                href="/g-gymnasiou/13-tetragono-athroismatos-ask"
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
          {/* CARD 1: Έννοια Ταυτότητας */}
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

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 space-y-2 min-w-0">
                <div className="font-bold text-slate-900">{t.card1CompareTitle}</div>
                <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg font-mono text-xs text-emerald-950 break-words [overflow-wrap:anywhere]">
                  ✓ {t.card1IdentityEg}
                </div>
                <div className="p-2 bg-white border border-slate-200 rounded-lg font-mono text-xs text-slate-800 break-words [overflow-wrap:anywhere]">
                  • {t.card1EquationEg}
                </div>
              </div>
            </div>
          </div>

          {/* CARD 2: Τετράγωνο Αθροίσματος & Αλγεβρική Απόδειξη */}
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

              <div className="p-3.5 bg-indigo-900 text-white rounded-xl sm:rounded-2xl text-center shadow-inner font-mono text-xs sm:text-sm font-black">
                <span className="inline-flex flex-wrap items-center justify-center gap-1">
                  <Pow base="(α ＋ β)" exp="2" />
                  <span>＝</span>
                  <Pow base="α" exp="2" />
                  <span>＋ 2 · α · β ＋</span>
                  <Pow base="β" exp="2" />
                </span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 space-y-1.5 min-w-0">
                <div className="font-bold text-slate-900">{t.card2ProofTitle}</div>
                <div className="font-mono text-indigo-950 space-y-1 break-words [overflow-wrap:anywhere]">
                  <div>
                    <Pow base="(α ＋ β)" exp="2" /> ＝ (α ＋ β) · (α ＋ β)
                  </div>
                  <div>
                    ＝ <Pow base="α" exp="2" /> ＋ α · β ＋ β · α ＋ <Pow base="β" exp="2" />
                  </div>
                  <div className="font-bold text-indigo-700">
                    ＝ <Pow base="α" exp="2" /> ＋ 2 · α · β ＋ <Pow base="β" exp="2" />
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 pt-1 break-words [overflow-wrap:anywhere]">
                  {t.card2VerbalRule}
                </p>
              </div>
            </div>
          </div>

          {/* CARD 3: Γεωμετρική Ερμηνεία */}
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

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 space-y-1.5 min-w-0">
                <p className="break-words [overflow-wrap:anywhere]">
                  <Pow base="α" exp="2" className="font-mono font-bold text-indigo-800" /> — {t.card3Part1}
                </p>
                <p className="break-words [overflow-wrap:anywhere]">
                  <span className="font-mono font-bold text-sky-800">2 · α · β</span> — {t.card3Part2}
                </p>
                <p className="break-words [overflow-wrap:anywhere]">
                  <Pow base="β" exp="2" className="font-mono font-bold text-amber-800" /> — {t.card3Part3}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* INTERACTIVE LAB */}
        <section className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 border border-slate-200 shadow-md mb-8 sm:mb-12 w-full min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-5 border-b border-slate-100">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-1.5">
                🟧 {toCleanUppercase(t.labBadge)}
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
            {/* Controls & Numerical Breakdown */}
            <div className="lg:col-span-5 space-y-5 bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200 w-full min-w-0">
              <div className="space-y-4">
                <CustomSlider label={t.sliderLabelA} min={1} max={6} value={segA} onChange={setSegA} color="#4f46e5" />
                <CustomSlider label={t.sliderLabelB} min={1} max={6} value={segB} onChange={setSegB} color="#d97706" />
              </div>

              <div className="w-full rounded-xl border border-slate-200 bg-white overflow-hidden">
                <table className="w-full table-fixed text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold">
                    <tr>
                      <th className="p-2 border-b break-words">{t.tableColPart}</th>
                      <th className="p-2 border-b break-words">{t.tableColFormula}</th>
                      <th className="p-2 border-b break-words">{t.tableColValue}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono">
                    <tr>
                      <td className="p-2 font-sans font-semibold text-indigo-900 break-words">{t.rowSquareA}</td>
                      <td className="p-2 whitespace-nowrap">
                        <Pow base={segA} exp="2" />
                      </td>
                      <td className="p-2 font-bold text-indigo-700 whitespace-nowrap">{aSq}</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-sans font-semibold text-sky-900 break-words">{t.rowRectsAB}</td>
                      <td className="p-2 whitespace-nowrap">2 · {segA} · {segB}</td>
                      <td className="p-2 font-bold text-sky-700 whitespace-nowrap">{twoAB}</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-sans font-semibold text-amber-900 break-words">{t.rowSquareB}</td>
                      <td className="p-2 whitespace-nowrap">
                        <Pow base={segB} exp="2" />
                      </td>
                      <td className="p-2 font-bold text-amber-700 whitespace-nowrap">{bSq}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1 min-w-0">
                <span className="text-[11px] font-bold text-emerald-800 uppercase block">
                  {toCleanUppercase(t.labVerifyHeader)}:
                </span>
                <div className="text-xs sm:text-sm font-mono font-black text-emerald-950 break-words [overflow-wrap:anywhere]">
                  <Pow base={`(${segA} ＋ ${segB})`} exp="2" /> ＝ <Pow base={sumAB} exp="2" /> ＝ {totalSquare}
                </div>
                <div className="text-xs sm:text-sm font-mono font-bold text-indigo-900 break-words [overflow-wrap:anywhere]">
                  <Pow base={segA} exp="2" /> ＋ 2 · {segA} · {segB} ＋ <Pow base={segB} exp="2" /> ＝ {aSq} ＋ {twoAB} ＋ {bSq} ＝ {totalSquare}
                </div>
              </div>
            </div>

            {/* Interactive SVG Geometric Square Diagram */}
            <div className="lg:col-span-7 bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200 flex flex-col items-center justify-center w-full min-w-0">
              <svg
                viewBox="0 0 340 310"
                role="img"
                aria-label={t.svgAria}
                className="w-full max-w-[440px] h-auto mx-auto block select-none rounded-xl bg-white border border-slate-200"
              >
                {/* Top segment labels */}
                <text x={originX + pxA / 2} y="24" textAnchor="middle" fill="#312e81" fontSize="13" fontWeight="800">
                  α ＝ {segA}
                </text>
                <line x1={originX} y1="31" x2={originX + pxA} y2="31" stroke="#4f46e5" strokeWidth="1.6" />

                <text x={originX + pxA + pxB / 2} y="24" textAnchor="middle" fill="#b45309" fontSize="13" fontWeight="800">
                  β ＝ {segB}
                </text>
                <line x1={originX + pxA} y1="31" x2={originX + totalPx} y2="31" stroke="#d97706" strokeWidth="1.6" />

                {/* Left segment labels */}
                <text x="28" y={originY + pxA / 2 + 4} textAnchor="middle" fill="#312e81" fontSize="12" fontWeight="800">
                  α＝{segA}
                </text>
                <line x1="48" y1={originY} x2="48" y2={originY + pxA} stroke="#4f46e5" strokeWidth="1.6" />

                <text x="28" y={originY + pxA + pxB / 2 + 4} textAnchor="middle" fill="#b45309" fontSize="12" fontWeight="800">
                  β＝{segB}
                </text>
                <line x1="48" y1={originY + pxA} x2="48" y2={originY + totalPx} stroke="#d97706" strokeWidth="1.6" />

                {/* 1. Square a^2 (top-left) */}
                <rect
                  x={originX}
                  y={originY}
                  width={pxA}
                  height={pxA}
                  fill="#e0e7ff"
                  stroke="#4338ca"
                  strokeWidth="1.6"
                />
                <text
                  x={originX + pxA / 2}
                  y={originY + pxA / 2 + 5}
                  textAnchor="middle"
                  fill="#312e81"
                  fontSize="14"
                  fontWeight="800"
                >
                  α² ＝ {aSq}
                </text>

                {/* 2. Rectangle a*b (top-right) */}
                <rect
                  x={originX + pxA}
                  y={originY}
                  width={pxB}
                  height={pxA}
                  fill="#e0f2fe"
                  stroke="#0284c7"
                  strokeWidth="1.6"
                />
                <text
                  x={originX + pxA + pxB / 2}
                  y={originY + pxA / 2 + 4}
                  textAnchor="middle"
                  fill="#0369a1"
                  fontSize="12"
                  fontWeight="800"
                >
                  α·β＝{segA * segB}
                </text>

                {/* 3. Rectangle a*b (bottom-left) */}
                <rect
                  x={originX}
                  y={originY + pxA}
                  width={pxA}
                  height={pxB}
                  fill="#e0f2fe"
                  stroke="#0284c7"
                  strokeWidth="1.6"
                />
                <text
                  x={originX + pxA / 2}
                  y={originY + pxA + pxB / 2 + 4}
                  textAnchor="middle"
                  fill="#0369a1"
                  fontSize="12"
                  fontWeight="800"
                >
                  α·β＝{segA * segB}
                </text>

                {/* 4. Square b^2 (bottom-right) */}
                <rect
                  x={originX + pxA}
                  y={originY + pxA}
                  width={pxB}
                  height={pxB}
                  fill="#fef3c7"
                  stroke="#d97706"
                  strokeWidth="1.6"
                />
                <text
                  x={originX + pxA + pxB / 2}
                  y={originY + pxA + pxB / 2 + 4}
                  textAnchor="middle"
                  fill="#92400e"
                  fontSize="12"
                  fontWeight="800"
                >
                  β²＝{bSq}
                </text>

                {/* Outer square border */}
                <rect
                  x={originX}
                  y={originY}
                  width={totalPx}
                  height={totalPx}
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="2.2"
                />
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
                <div className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4 space-y-1 break-words [overflow-wrap:anywhere]">
                  <p>{t.prob1DescPre}</p>
                  <div className="font-mono font-bold text-slate-800 p-2 bg-slate-50 rounded-lg border border-slate-200 inline-flex items-center gap-1">
                    <Pow base="(3 · x ＋ 4)" exp="2" />
                  </div>
                  <p>{t.prob1DescPost}</p>
                </div>

                <div className="w-full mb-4 rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full table-fixed text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold">
                      <tr>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob1ColStep}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob1ColExpr}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob1ColResult}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs font-mono">
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob1Step1}</td>
                        <td className="p-2 sm:p-2.5 break-words">α ＝ 3 · x, β ＝ 4</td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">
                          <Pow base="(α ＋ β)" exp="2" />
                        </td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob1Step2}</td>
                        <td className="p-2 sm:p-2.5 break-words">
                          <Pow base="(3 · x)" exp="2" /> ＋ 2 · (3 · x) · 4 ＋ <Pow base="4" exp="2" />
                        </td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">
                          9 · <Pow base="x" exp="2" /> ＋ 24 · x ＋ 16
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-slate-800 space-y-1 break-words [overflow-wrap:anywhere]">
                  <div>
                    <strong>{t.prob1ResFinal}</strong>{' '}
                    <span className="font-mono font-bold text-emerald-900">
                      <Pow base="(3 · x ＋ 4)" exp="2" /> ＝ 9 · <Pow base="x" exp="2" /> ＋ 24 · x ＋ 16
                    </span>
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
                    <Pow base="103" exp="2" className="font-mono font-bold text-slate-900" />{' '}
                    {t.prob2DescMid}
                  </p>
                  <p>{t.prob2DescPost}</p>
                </div>

                <div className="w-full mb-4 rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full table-fixed text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold">
                      <tr>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob2ColPart}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob2ColMethod}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob2ColResult}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs font-mono">
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob2RowA}</td>
                        <td className="p-2 sm:p-2.5 break-words">
                          <Pow base="100" exp="2" /> ＋ 2 · 100 · 3 ＋ <Pow base="3" exp="2" />
                        </td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">10.609</td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob2RowB}</td>
                        <td className="p-2 sm:p-2.5 break-words">
                          <Pow base="(x ＋ 4)" exp="2" /> ＝ <Pow base="x" exp="2" /> ＋ 2 · x · 4 ＋ <Pow base="4" exp="2" />
                        </td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">
                          <Pow base="x" exp="2" /> ＋ 8 · x ＋ 16
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-slate-800 space-y-1 break-words [overflow-wrap:anywhere]">
                  <div>
                    <strong>{t.prob2ResA}</strong>
                  </div>
                  <div>
                    <strong>{t.prob2ResB}</strong>
                  </div>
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
                    <Pow base="(α ＋ β)" exp="2" className="font-mono font-bold" />{' '}
                    {t.alert1DescMid}{' '}
                    <span className="font-mono font-bold">
                      <Pow base="α" exp="2" /> ＋ <Pow base="β" exp="2" />
                    </span>
                    . {t.alert1DescPost}{' '}
                    <span className="font-mono font-bold">
                      <Pow base="α" exp="2" /> ＋ 2 · α · β ＋ <Pow base="β" exp="2" />
                    </span>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert2Title}</strong> {t.alert2DescPre}{' '}
                    <span className="font-mono font-bold">
                      <Pow base="(3 · x)" exp="2" /> ＝ 9 · <Pow base="x" exp="2" />
                    </span>{' '}
                    (και όχι 3 · <Pow base="x" exp="2" className="font-mono font-bold" />).
                  </span>
                </li>
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert3Title}</strong> {t.alert3DescPre}{' '}
                    <Pow base="(x ＋ 5)" exp="2" className="font-mono font-bold" />{' '}
                    {t.alert3DescMid}{' '}
                    <span className="font-mono font-bold">2 · x · 5 ＝ 10 · x</span>.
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
            href="/g-gymnasiou/13-tetragono-athroismatos-ask"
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