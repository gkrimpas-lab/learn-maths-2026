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
    if (isStringOrNumber(val)) return String(val).trim().replace(/^-/, '');
    return val;
  };

  return (
    <span className={`inline-flex items-center align-middle mx-0.5 sm:mx-1 font-mono shrink-0 max-w-full ${className}`}>
      {isNegative && <span className="mr-0.5 text-sm sm:text-base font-bold select-none">－</span>}
      <span className={`inline-flex flex-col items-stretch justify-center text-center leading-none ${small ? 'text-[0.8em]' : 'text-[0.86em]'}`}>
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

function CustomSlider({ label, min, max, value, onChange, color = '#4f46e5' }) {
  const trackRef = useRef(null);
  const draggingRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  const percentage = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  const commitValue = useCallback(
    (clientX) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const next = Math.round(min + ratio * (max - min));
      onChange(Math.max(min, Math.min(max, next)));
    },
    [min, max, onChange]
  );

  const handlePointerDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    draggingRef.current = true;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (_) {
      // ignore fallback
    }
    commitValue(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    commitValue(e.clientX);
  };

  const finishDrag = (e) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    try {
      if (e?.pointerId !== undefined && e.currentTarget?.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch (_) {
      // ignore
    }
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
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            onChange(Math.min(max, value + 1));
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault();
            onChange(Math.max(min, value - 1));
          }
        }}
        className="relative h-7 flex items-center cursor-pointer group touch-none"
      >
        <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden relative pointer-events-none">
          <div className="h-full transition-all duration-75" style={{ width: `${percentage}%`, backgroundColor: color }} />
        </div>
        <div
          className={`absolute w-5 h-5 bg-white border-2 rounded-full shadow-md transition-transform duration-75 -translate-x-1/2 flex items-center justify-center pointer-events-none ${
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
    pageTitle: "Παραγοντοποίηση: Διαφορά Τετραγώνων | Θεωρία Γ' Γυμνασίου",
    pageDesc: "Αναλυτική θεωρία για την παραγοντοποίηση πολυωνύμων με διαφορά τετραγώνων α² － β² ＝ (α － β)(α ＋ β) για τη Γ' Γυμνασίου με διαδραστικό εργαστήριο και λυμένα προβλήματα.",
    backNav: "Γ' Γυμνασίου",
    heroBadge: "ΚΕΦΑΛΑΙΟ 17 • Γ' ΓΥΜΝΑΣΙΟΥ",
    heroTitle: "Παραγοντοποίηση: Διαφορά Τετραγώνων",
    heroDesc: "Διαβάζοντας την ταυτότητα του γινομένου αθροίσματος επί διαφορά αντίστροφα, μετατρέπουμε μια διαφορά δύο τετραγώνων σε γινόμενο δύο παραγόντων.",
    btnExercises: "ΑΣΚΗΣΕΙΣ",
    btnGoExercises: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    card1Badge: "1",
    card1Title: "Ο Τύπος Διαφοράς Τετραγώνων",
    card1DefTitle: "Βασική Ταυτότητα:",
    card1DefDesc: "Η διαφορά των τετραγώνων δύο όρων ισούται με το γινόμενο της διαφοράς τους επί το άθροισμά τους.",
    card1ExamplesTitle: "Άμεσα παραδείγματα:",

    card2Badge: "2",
    card2Title: "Πώς την Αναγνωρίζουμε",
    card2Desc: "Ένα διώνυμο παραγοντοποιείται ως διαφορά τετραγώνων όταν πληροί ταυτόχρονα 3 κριτήρια:",
    card2Step1: "1. Έχει ακριβώς 2 όρους.",
    card2Step2: "2. Οι δύο όροι έχουν αντίθετα πρόσημα (ένας ＋ και ένας －).",
    card2Step3: "3. Και οι δύο όροι είναι τέλεια τετράγωνα (π.χ. 1, 4, 9, 16, 25, x², x⁴).",

    card3Badge: "3",
    card3Title: "Συνδυασμός με Κοινό Παράγοντα",
    card3Desc: "Πρώτα ελέγχουμε πάντα αν υπάρχει κοινός παράγοντας. Αφού τον εξάγουμε, συχνά εμφανίζεται μέσα στην παρένθεση μια διαφορά τετραγώνων!",
    card3Note: "Παράδειγμα: 2·x² － 18 ＝ 2·(x² － 9) ＝ 2·(x － 3)·(x ＋ 3).",

    labBadge: "ΕΡΓΑΣΤΗΡΙΟ ΚΛΙΜΑΚΑΣ",
    labTitle: "Διαδραστικό Εργαστήριο: (a · x)² － b²",
    labDesc: "Αλλάξτε τα a και b για να δείτε πώς μεταβάλλεται το μέγεθος του κομμένου τετραγώνου b², τα ενδιάμεσα αποτελέσματα και το τελικό ορθογώνιο.",
    presetsLabel: "Παραδείγματα:",
    sliderA: "Συντελεστής a (στο a·x):",
    sliderB: "Αριθμός b (στο b²):",
    sampleXLabel: "Δοκιμαστικό x:",
    interimTitle: "Ενδιάμεσα Αποτελέσματα",
    metricA2: "1ο τετράγωνο (a²·x²)",
    metricB2: "2ο τετράγωνο (b²)",
    metricDiff: "Διαφορά (a·x － b)",
    metricSum: "Άθροισμα (a·x ＋ b)",
    tableColStep: "Στάδιο",
    tableColExpr: "Τιμή / Έκφραση",
    rowPoly: "Διαφορά τετραγώνων",
    rowRoots: "Τετραγωνικές βάσεις",
    rowFactored: "Παραγοντοποιημένη μορφή",
    labFinalHeader: "ΤΕΛΙΚΗ ΠΑΡΑΓΟΝΤΟΠΟΙΗΣΗ & ΕΠΑΛΗΘΕΥΣΗ",
    svgTitle: "Σχήμα 3 Σταδίων: Κοπή B² ➔ Μεταφορά Λωρίδας ➔ Ορθογώνιο (A－B)(A＋B)",
    svgStage1: "1. Αρχικό A² (κομμένο B²)",
    svgStage2: "2. Μεταφορά λωρίδας",
    svgStage3: "3. Τελικό ορθογώνιο",

    solvedTitle: "Λυμένα Προβλήματα Διαφοράς Τετραγώνων",
    prob1Badge: "ΠΡΟΒΛΗΜΑ 1: ΚΟΙΝΟΣ ΠΑΡΑΓΟΝΤΑΣ & ΔΙΑΦΟΡΑ ΤΕΤΡΑΓΩΝΩΝ",
    prob1Title: "Πλήρης παραγοντοποίηση πολυωνύμου",
    prob1Desc: "Να παραγοντοποιηθεί πλήρως το πολυώνυμο:",
    prob1ColStep: "Βήμα",
    prob1ColOps: "Πράξεις",
    prob1S1: "1. Κοινός παράγοντας",
    prob1S2: "2. Μορφή α² － β²",
    prob1S3: "3. Τελικό γινόμενο",

    prob2Badge: "ΠΡΟΒΛΗΜΑ 2: ΓΡΗΓΟΡΟΣ ΑΡΙΘΜΗΤΙΚΟΣ ΥΠΟΛΟΓΙΣΜΟΣ",
    prob2Title: "Υπολογισμός 53² － 47² χωρίς κανονικό πολλαπλασιασμό",
    prob2Desc: "Χρησιμοποιήστε την παραγοντοποίηση διαφοράς τετραγώνων για να βρείτε γρήγορα την τιμή της παράστασης:",
    prob2ColStep: "Βήμα",
    prob2ColOps: "Πράξεις",
    prob2S1: "1. Εφαρμογή τύπου",
    prob2S2: "2. Πράξεις παρενθέσεων",
    prob2S3: "3. Αποτέλεσμα",
    prob2ResFinal: "Τελική τιμή:",

    alertTitle: "ΠΡΟΣΟΧΗ: ΣΥΝΗΘΗ ΛΑΘΗ ΣΤΗ ΔΙΑΦΟΡΑ ΤΕΤΡΑΓΩΝΩΝ",
    alert1Title: "Το ΑΘΡΟΙΣΜΑ τετραγώνων (x² ＋ a²) ΔΕΝ παραγοντοποιείται:",
    alert1Desc: "Η παράσταση x² ＋ 9 δεν είναι διαφορά τετραγώνων και δεν γράφεται ως γινόμενο πραγματικών πολυωνύμων.",
    alert2Title: "Μην ξεχνάτε να τετραγωνίζετε ή να ριζώνετε τον συντελεστή:",
    alert2Desc: "Στο 9·x² － 16, η βάση του πρώτου όρου είναι 3·x (όχι 9·x), άρα (3·x － 4)(3·x ＋ 4).",
    alert3Title: "Ελέγχετε πρώτα για κοινό παράγοντα:",
    alert3Desc: "Όπως στο 5·x² － 20, το 5 και το 20 δεν είναι τέλεια τετράγωνα, αλλά μόλις βγει το 5 προκύπτει 5·(x² － 4).",

    bottomTitle: "Εξασκηθείτε στη Διαφορά Τετραγώνων!",
    bottomDesc: "Δοκιμάστε τις γνώσεις σας σε 10 δυναμικές ασκήσεις και προβλήματα με δεξαμενές εκδοχών και αυτόματη εναλλαγή σε κάθε refresh.",
    bottomBtn: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Παραγοντοποίηση: Διαφορά Τετραγώνων"
  },
  en: {
    pageTitle: "Factorization: Difference of Squares | Grade 9 Theory",
    pageDesc: "Complete theory on factoring a difference of squares a² － b² ＝ (a － b)(a ＋ b) for Grade 9 with an interactive lab and solved problems.",
    backNav: "Grade 9",
    heroBadge: "CHAPTER 17 • GRADE 9",
    heroTitle: "Factorization: Difference of Squares",
    heroDesc: "By reading the product-of-sum-and-difference identity in reverse, we turn a difference of two squares into a product of two factors.",
    btnExercises: "EXERCISES",
    btnGoExercises: "GO TO EXERCISES",

    card1Badge: "1",
    card1Title: "The Difference of Squares Formula",
    card1DefTitle: "Core Identity:",
    card1DefDesc: "The difference of the squares of two terms equals the product of their difference and their sum.",
    card1ExamplesTitle: "Direct examples:",

    card2Badge: "2",
    card2Title: "How to Recognize It",
    card2Desc: "A binomial factors as a difference of squares when it meets 3 criteria simultaneously:",
    card2Step1: "1. It has exactly 2 terms.",
    card2Step2: "2. The two terms have opposite signs (one ＋ and one －).",
    card2Step3: "3. Both terms are perfect squares (e.g. 1, 4, 9, 16, 25, x², x⁴).",

    card3Badge: "3",
    card3Title: "Combining with a Common Factor",
    card3Desc: "Always check for a common factor first. After factoring it out, a difference of squares often appears inside the parentheses!",
    card3Note: "Example: 2·x² － 18 ＝ 2·(x² － 9) ＝ 2·(x － 3)·(x ＋ 3).",

    labBadge: "SCALED LAB",
    labTitle: "Interactive Lab: (a · x)² － b²",
    labDesc: "Change a and b to see the cut-out square b², intermediate values, and the rearranged rectangle.",
    presetsLabel: "Presets:",
    sliderA: "Coefficient a (in a·x):",
    sliderB: "Number b (in b²):",
    sampleXLabel: "Sample x:",
    interimTitle: "Intermediate Results",
    metricA2: "1st square (a²·x²)",
    metricB2: "2nd square (b²)",
    metricDiff: "Difference (a·x － b)",
    metricSum: "Sum (a·x ＋ b)",
    tableColStep: "Stage",
    tableColExpr: "Value / Expression",
    rowPoly: "Difference of squares",
    rowRoots: "Square bases",
    rowFactored: "Factored form",
    labFinalHeader: "FINAL FACTORIZATION & CHECK",
    svgTitle: "3-Stage Diagram: Cut B² ➔ Move Strip ➔ Rectangle (A－B)(A＋B)",
    svgStage1: "1. Initial A² (cut B²)",
    svgStage2: "2. Strip moved",
    svgStage3: "3. Final rectangle",

    solvedTitle: "Solved Difference of Squares Problems",
    prob1Badge: "PROBLEM 1: COMMON FACTOR & DIFFERENCE OF SQUARES",
    prob1Title: "Complete polynomial factorization",
    prob1Desc: "Factor the following polynomial completely:",
    prob1ColStep: "Step",
    prob1ColOps: "Operations",
    prob1S1: "1. Common factor",
    prob1S2: "2. Form a² － b²",
    prob1S3: "3. Final product",

    prob2Badge: "PROBLEM 2: FAST NUMERICAL CALCULATION",
    prob2Title: "Calculating 53² － 47² without full multiplication",
    prob2Desc: "Use difference-of-squares factorization to quickly find the value of:",
    prob2ColStep: "Step",
    prob2ColOps: "Operations",
    prob2S1: "1. Apply formula",
    prob2S2: "2. Simplify parentheses",
    prob2S3: "3. Result",
    prob2ResFinal: "Final value:",

    alertTitle: "CAUTION: COMMON PITFALLS",
    alert1Title: "A SUM of squares (x² ＋ a²) does NOT factor:",
    alert1Desc: "The expression x² ＋ 9 is not a difference of squares and cannot be factored over real polynomials.",
    alert2Title: "Take the square root of the coefficient too:",
    alert2Desc: "In 9·x² － 16, the base of the first term is 3·x (not 9·x), giving (3·x － 4)(3·x ＋ 4).",
    alert3Title: "Check for a common factor first:",
    alert3Desc: "In 5·x² － 20, neither 5 nor 20 is a perfect square, but factoring out 5 reveals 5·(x² － 4).",

    bottomTitle: "Practice Difference of Squares!",
    bottomDesc: "Test your skills with 10 dynamic exercises and problems drawn from multi-variant pools that refresh automatically.",
    bottomBtn: "GO TO EXERCISES",

    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Factorization: Difference of Squares"
  }
};

export default function DiaforaTetragononFactorTheory() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/19-diafora-tetragonon`;

  const [paramA, setParamA] = useState(2);
  const [paramB, setParamB] = useState(5);
  const [sampleX, setSampleX] = useState(10);

  const aSq = paramA * paramA;
  const bSq = paramB * paramB;
  const firstBaseStr = paramA === 1 ? 'x' : `${paramA}·x`;
  const firstTermStr = aSq === 1 ? 'x²' : `${aSq}·x²`;

  const valA = paramA * sampleX;
  const valA2 = valA * valA;
  const diffVal = valA - paramB;
  const sumVal = valA + paramB;
  const lhsVal = valA2 - bSq;
  const rhsVal = diffVal * sumVal;

  // Δυναμική κλίμακα για το 3-σταδικό SVG
  const s1Size = 96 + paramA * 4; // 100..120
  const cutRatio = Math.min(0.55, Math.max(0.18, paramB / (paramA * 3.4 + 2.5)));
  const s1Cut = Math.round(s1Size * cutRatio);
  const s1Rem = s1Size - s1Cut;

  const s3H = Math.max(34, Math.round(s1Rem * 0.72));
  const s3W1 = Math.round(s1Size * 0.75);
  const s3W2 = Math.round(s1Cut * 0.85);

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
        provider: { '@id': 'https://learnmaths.gr/#organization' },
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
          href="/g-gymnasiou/19-diafora-tetragonon-ask"
          locale={locale}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-md transition-all duration-200 whitespace-nowrap"
        >
          <span>🎯 {toCleanUppercase(t.btnExercises)}</span>
        </Link>
      }
    >
      <Head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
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
                href="/g-gymnasiou/19-diafora-tetragonon-ask"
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
                <div className="mt-2 font-mono font-black text-indigo-900 text-sm sm:text-base">
                  <Pow base="α" exp="2" /> － <Pow base="β" exp="2" /> ＝ (α － β) · (α ＋ β)
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs font-bold text-slate-800 space-y-1 break-words [overflow-wrap:anywhere]">
                <div className="font-sans text-slate-600 font-semibold">{t.card1ExamplesTitle}</div>
                <div><Pow base="x" exp="2" /> － 16 ＝ (x － 4) · (x ＋ 4)</div>
                <div>9 · <Pow base="x" exp="2" /> － 25 ＝ (3 · x － 5) · (3 · x ＋ 5)</div>
              </div>
            </div>
          </div>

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
              </div>
            </div>
          </div>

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

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl font-mono text-xs font-bold text-amber-950 break-words [overflow-wrap:anywhere]">
                {t.card3Note}
              </div>
            </div>
          </div>
        </div>

        {/* INTERACTIVE LAB */}
        <section className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 border border-slate-200 shadow-md mb-8 sm:mb-12 w-full min-w-0 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-1">
                ⬛ {toCleanUppercase(t.labBadge)}
              </div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
                {t.labTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5 break-words [overflow-wrap:anywhere]">
                {t.labDesc}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs shrink-0">
              <span className="text-slate-500 font-semibold mr-1">{t.presetsLabel}</span>
              {[
                { label: 'x²－9', a: 1, b: 3 },
                { label: '4x²－25', a: 2, b: 5 },
                { label: '9x²－16', a: 3, b: 4 }
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setParamA(p.a);
                    setParamB(p.b);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-800 hover:text-indigo-900 font-mono font-bold border border-slate-200 transition cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start w-full min-w-0">
            {/* LEFT: SLIDERS + INTERIM CARDS */}
            <div className="lg:col-span-5 space-y-4 bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200 w-full min-w-0">
              <CustomSlider label={t.sliderA} min={1} max={6} value={paramA} onChange={setParamA} color="#4f46e5" />
              <CustomSlider label={t.sliderB} min={1} max={10} value={paramB} onChange={setParamB} color="#059669" />

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-xs font-semibold text-slate-600">{t.sampleXLabel}</span>
                <div className="flex gap-1.5">
                  {[5, 10, 20].map((xv) => (
                    <button
                      key={xv}
                      type="button"
                      onClick={() => setSampleX(xv)}
                      className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
                        sampleX === xv ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      x={xv}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interim Results Grid */}
              <div className="space-y-2 pt-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {t.interimTitle} (x ＝ {sampleX})
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-semibold">{t.metricA2}</div>
                    <div className="font-mono font-black text-indigo-700">{valA2}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-semibold">{t.metricB2}</div>
                    <div className="font-mono font-black text-rose-700">{bSq}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-semibold">{t.metricDiff}</div>
                    <div className="font-mono font-black text-slate-900">{diffVal}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-semibold">{t.metricSum}</div>
                    <div className="font-mono font-black text-emerald-700">{sumVal}</div>
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1.5 min-w-0">
                <span className="text-[11px] font-bold text-emerald-800 uppercase block">
                  {toCleanUppercase(t.labFinalHeader)}:
                </span>
                <div className="text-xs sm:text-sm font-mono font-black text-emerald-950 break-words [overflow-wrap:anywhere]">
                  {firstTermStr} － {bSq} ＝ ({firstBaseStr} － {paramB}) · ({firstBaseStr} ＋ {paramB})
                </div>
                <div className="text-xs font-mono text-emerald-900 break-words">
                  {valA2} － {bSq} ＝ {lhsVal}  |  {diffVal} · {sumVal} ＝ {rhsVal}
                </div>
              </div>
            </div>

            {/* RIGHT: 3-STAGE EXPLANATORY SVG */}
            <div className="lg:col-span-7 bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200 flex flex-col items-center justify-center w-full min-w-0 space-y-4">
              <svg
                viewBox="0 0 640 245"
                role="img"
                aria-label={t.svgTitle}
                className="w-full h-auto mx-auto block select-none rounded-xl bg-white border border-slate-200 font-sans"
              >
                <text x="320" y="24" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="900">
                  {t.svgTitle}
                </text>

                {/* STAGE 1 */}
                <text x="86" y="48" textAnchor="middle" fill="#312e81" fontSize="10.5" fontWeight="800">
                  {t.svgStage1}
                </text>
                <rect x={86 - s1Size / 2} y="58" width={s1Size} height={s1Size} fill="#e0e7ff" stroke="#4338ca" strokeWidth="2" />
                <rect
                  x={86 - s1Size / 2 + s1Rem}
                  y={58 + s1Rem}
                  width={s1Cut}
                  height={s1Cut}
                  fill="#fee2e2"
                  stroke="#dc2626"
                  strokeWidth="1.8"
                  strokeDasharray="4 2"
                />
                <text x="86" y={58 + s1Rem / 2 + 4} textAnchor="middle" fill="#1e3a8a" fontSize="10.5" fontWeight="800">
                  {firstTermStr}
                </text>
                <text
                  x={86 - s1Size / 2 + s1Rem + s1Cut / 2}
                  y={58 + s1Rem + s1Cut / 2 + 3}
                  textAnchor="middle"
                  fill="#991b1b"
                  fontSize="9"
                  fontWeight="900"
                >
                  －{bSq}
                </text>
                <text x="86" y="202" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="700">
                  A ＝ {firstBaseStr}, B ＝ {paramB}
                </text>

                {/* Arrow 1 -> 2 */}
                <path d="M 164 118 L 204 118" stroke="#059669" strokeWidth="2.5" markerEnd="none" />
                <polygon points="204,112 216,118 204,124" fill="#059669" />

                {/* STAGE 2 */}
                <text x="302" y="48" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="800">
                  {t.svgStage2}
                </text>
                <rect x={302 - s1Size / 2} y="58" width={s1Size} height={s1Rem} fill="#dbeafe" stroke="#2563eb" strokeWidth="1.8" />
                <text x={302} y={58 + s1Rem / 2 + 4} textAnchor="middle" fill="#1e3a8a" fontSize="10" fontWeight="800">
                  (A－B)·A
                </text>
                <rect
                  x={302 - s1Size / 2}
                  y={58 + s1Rem + 6}
                  width={s1Rem}
                  height={Math.max(18, s1Cut - 6)}
                  fill="#fef3c7"
                  stroke="#d97706"
                  strokeWidth="1.8"
                />
                <text
                  x={302 - s1Size / 2 + s1Rem / 2}
                  y={58 + s1Rem + 6 + Math.max(18, s1Cut - 6) / 2 + 3}
                  textAnchor="middle"
                  fill="#92400e"
                  fontSize="9"
                  fontWeight="800"
                >
                  (A－B)·B
                </text>
                <text x="302" y="202" textAnchor="middle" fill="#059669" fontSize="10" fontWeight="800">
                  {diffVal}·{valA} ＋ {diffVal}·{paramB}
                </text>

                {/* Arrow 2 -> 3 */}
                <path d="M 386 118 L 426 118" stroke="#059669" strokeWidth="2.5" />
                <polygon points="426,112 438,118 426,124" fill="#059669" />

                {/* STAGE 3 */}
                <text x="536" y="48" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="800">
                  {t.svgStage3}
                </text>
                <rect
                  x={536 - (s3W1 + s3W2) / 2}
                  y={118 - s3H / 2}
                  width={s3W1}
                  height={s3H}
                  fill="#d1fae5"
                  stroke="#059669"
                  strokeWidth="2"
                />
                <rect
                  x={536 - (s3W1 + s3W2) / 2 + s3W1}
                  y={118 - s3H / 2}
                  width={s3W2}
                  height={s3H}
                  fill="#a7f3d0"
                  stroke="#047857"
                  strokeWidth="2"
                />
                <text x="536" y="122" textAnchor="middle" fill="#064e3b" fontSize="10" fontWeight="900">
                  ({firstBaseStr}－{paramB})({firstBaseStr}＋{paramB})
                </text>
                <text x="536" y="202" textAnchor="middle" fill="#064e3b" fontSize="10" fontWeight="900">
                  {diffVal} × {sumVal} ＝ {rhsVal}
                </text>
              </svg>

              <div className="w-full rounded-xl border border-slate-200 bg-white overflow-hidden">
                <table className="w-full table-fixed text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold">
                    <tr>
                      <th className="w-2/5 p-2 border-b break-words">{t.tableColStep}</th>
                      <th className="w-3/5 p-2 border-b break-words">{t.tableColExpr}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono text-[11px] sm:text-xs">
                    <tr>
                      <td className="p-2 font-sans font-semibold text-slate-800 break-words">{t.rowPoly}</td>
                      <td className="p-2 font-bold text-slate-900 break-words">{firstTermStr} － {bSq}</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-sans font-semibold text-slate-800 break-words">{t.rowRoots}</td>
                      <td className="p-2 font-bold text-indigo-700 break-words">A ＝ {firstBaseStr}, B ＝ {paramB}</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-sans font-semibold text-slate-800 break-words">{t.rowFactored}</td>
                      <td className="p-2 font-bold text-emerald-700 break-words">({firstBaseStr} － {paramB}) · ({firstBaseStr} ＋ {paramB})</td>
                    </tr>
                  </tbody>
                </table>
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
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between min-w-0">
              <div className="min-w-0">
                <span className="inline-block px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold text-[11px] sm:text-xs rounded-full uppercase mb-3">
                  {toCleanUppercase(t.prob1Badge)}
                </span>
                <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-2 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.prob1Title}
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                  {t.prob1Desc}{' '}
                  <span className="font-mono font-bold text-slate-900">
                    3 · <Pow base="x" exp="3" /> － 48 · x
                  </span>
                </p>

                <div className="w-full rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full table-fixed text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold">
                      <tr>
                        <th className="w-2/5 p-2 border-b break-words">{t.prob1ColStep}</th>
                        <th className="w-3/5 p-2 border-b break-words">{t.prob1ColOps}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-mono text-xs">
                      <tr>
                        <td className="p-2 font-sans font-semibold break-words">{t.prob1S1}</td>
                        <td className="p-2 break-words">3 · x · (<Pow base="x" exp="2" /> － 16)</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-sans font-semibold break-words">{t.prob1S2}</td>
                        <td className="p-2 font-bold text-indigo-700 break-words">3 · x · (<Pow base="x" exp="2" /> － <Pow base="4" exp="2" />)</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-sans font-semibold break-words">{t.prob1S3}</td>
                        <td className="p-2 font-bold text-emerald-800 break-words">3 · x · (x － 4) · (x ＋ 4)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between min-w-0">
              <div className="min-w-0">
                <span className="inline-block px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold text-[11px] sm:text-xs rounded-full uppercase mb-3">
                  {toCleanUppercase(t.prob2Badge)}
                </span>
                <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-2 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.prob2Title}
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                  {t.prob2Desc}{' '}
                  <span className="font-mono font-bold text-slate-900">
                    <Pow base="53" exp="2" /> － <Pow base="47" exp="2" />
                  </span>
                </p>

                <div className="w-full mb-3 rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full table-fixed text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold">
                      <tr>
                        <th className="w-2/5 p-2 border-b break-words">{t.prob2ColStep}</th>
                        <th className="w-3/5 p-2 border-b break-words">{t.prob2ColOps}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-mono text-xs">
                      <tr>
                        <td className="p-2 font-sans font-semibold break-words">{t.prob2S1}</td>
                        <td className="p-2 break-words">(53 － 47) · (53 ＋ 47)</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-sans font-semibold break-words">{t.prob2S2}</td>
                        <td className="p-2 font-bold text-indigo-700 break-words">6 · 100</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-sans font-semibold break-words">{t.prob2S3}</td>
                        <td className="p-2 font-bold text-emerald-800 break-words">600</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-slate-800 break-words [overflow-wrap:anywhere]">
                  <strong>{t.prob2ResFinal}</strong> <span className="font-mono font-bold text-emerald-900">600</span>.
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
              <ul className="space-y-2 text-xs sm:text-sm text-amber-900 leading-relaxed min-w-0">
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert1Title}</strong> {t.alert1Desc}
                  </span>
                </li>
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert2Title}</strong> {t.alert2Desc}
                  </span>
                </li>
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert3Title}</strong> {t.alert3Desc}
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
            href="/g-gymnasiou/19-diafora-tetragonon-ask"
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
