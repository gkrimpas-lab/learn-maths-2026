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

const ComplexFrac = ({ num, den, className = '' }) => (
  <span className={`inline-flex flex-col items-stretch justify-center align-middle mx-1 font-mono text-center leading-none shrink-0 max-w-full ${className}`}>
    <span className="px-1.5 pb-1 whitespace-nowrap">{num}</span>
    <span className="w-full border-t-[2.4px] border-current block" />
    <span className="px-1.5 pt-1 whitespace-nowrap">{den}</span>
  </span>
);

function Pow({ base, exp, className = '' }) {
  return (
    <span className={`inline-flex items-baseline whitespace-nowrap ${className}`}>
      <span>{base}</span>
      <sup className="text-[0.72em] leading-none ml-0.5">{exp}</sup>
    </span>
  );
}

const Radical = ({ children, className = '' }) => (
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
      onChange(Math.max(min, Math.min(max, Math.round(rawVal))));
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
          <div className="h-full transition-all duration-75" style={{ width: `${percentage}%`, backgroundColor: color }} />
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
    pageTitle: "Ανάπτυγμα Τετραγώνου | Θεωρία Γ' Γυμνασίου",
    pageDesc: "Αναλυτική θεωρία για το ανάπτυγμα τετραγώνου αθροίσματος και διαφοράς (α ± β)² ＝ α² ± 2αβ ＋ β² για τη Γ' Γυμνασίου με διαδραστικό εργαστήριο και λυμένα προβλήματα.",
    backNav: "Γ' Γυμνασίου",
    heroBadge: "ΚΕΦΑΛΑΙΟ 18 • Γ' ΓΥΜΝΑΣΙΟΥ",
    heroTitle: "Ανάπτυγμα Τετραγώνου",
    heroDesc: "Μάθετε πώς αναπτύσσουμε το τετράγωνο ενός αθροίσματος (α ＋ β)² και το τετράγωνο μιας διαφοράς (α － β)² χρησιμοποιώντας τα τρία μέρη της ταυτότητας: πρώτο τετράγωνο, διπλάσιο γινόμενο και δεύτερο τετράγωνο.",
    btnExercises: "ΑΣΚΗΣΕΙΣ",
    btnGoExercises: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    card1Badge: "1",
    card1Title: "Τετράγωνο Αθροίσματος (α ＋ β)²",
    card1DefTitle: "Ταυτότητα:",
    card1DefDesc: "Το τετράγωνο του αθροίσματος δύο όρων ισούται με το τετράγωνο του πρώτου, συν το διπλάσιο γινόμενο των δύο όρων, συν το τετράγωνο του δεύτερου.",
    card1ExampleLabel: "Παράδειγμα:",

    card2Badge: "2",
    card2Title: "Τετράγωνο Διαφοράς (α － β)²",
    card2DefTitle: "Ταυτότητα:",
    card2DefDesc: "Το τετράγωνο της διαφοράς δύο όρων διαφέρει μόνο στο πρόσημο του μεσαίου όρου (－2·α·β), ενώ τα δύο τετράγωνα παραμένουν πάντα θετικά.",
    card2ExampleLabel: "Παράδειγμα:",

    card3Badge: "3",
    card3Title: "Συνδυασμός & Έλεγχος",
    card3Desc: "Όταν ο πρώτος όρος έχει συντελεστή (π.χ. 3·x), υψώνουμε στο τετράγωνο ΚΑΙ τον αριθμό ΚΑΙ τη μεταβλητή: (3·x)² ＝ 9·x².",
    card3Note: "Ενιαίος κανόνας: (α ± β)² ＝ α² ± 2·α·β ＋ β²",

    labBadge: "ΕΡΓΑΣΤΗΡΙΟ ΚΛΙΜΑΚΑΣ",
    labTitle: "Διαδραστικό Εργαστήριο: (a · x ± b)²",
    labDesc: "Επιλέξτε πρόσημο (＋ ή －) και ρυθμίστε τους συντελεστές a και b για να δείτε πώς αλλάζει η γεωμετρική κλίμακα και το αναλυτικό τριώνυμο.",
    presetsLabel: "Γρήγορα παραδείγματα:",
    sumBtn: "Άθροισμα (＋)",
    diffBtn: "Διαφορά (－)",
    sliderA: "Συντελεστής a (στο a·x):",
    sliderB: "Αριθμός b (σταθερός όρος):",
    tableColStep: "Όρος Ταυτότητας",
    tableColExpr: "Υπολογισμός",
    rowFirst: "1. Πρώτο τετράγωνο (α²)",
    rowMid: "2. Διπλάσιο γινόμενο (±2·α·β)",
    rowLast: "3. Δεύτερο τετράγωνο (β²)",
    labFinalHeader: "ΠΛΗΡΕΣ ΑΝΑΠΤΥΓΜΑ",
    checkLine: "Έλεγχος εμβαδού για x ＝ 10:",
    svgSumTitle: "Συνολικό τετράγωνο (a·x ＋ b)² σε 4 περιοχές",
    svgDiffTitle: "Αφαίρεση λωρίδων b από (a·x)² με επαναφορά b²",

    solvedTitle: "Λυμένα Προβλήματα Αναπτύγματος",
    prob1Badge: "ΠΡΟΒΛΗΜΑ 1: ΓΡΗΓΟΡΟΣ ΑΡΙΘΜΗΤΙΚΟΣ ΥΠΟΛΟΓΙΣΜΟΣ",
    prob1Title: "Υπολογισμός 103² και 98² με ταυτότητα",
    prob1Desc: "Χρησιμοποιήστε το ανάπτυγμα τετραγώνου για να υπολογίσετε εύκολα τα:",
    prob1ColStep: "Παράσταση",
    prob1ColOps: "Ανάπτυγμα",
    prob1ColRes: "Τιμή",

    prob2Badge: "ΠΡΟΒΛΗΜΑ 2: ΓΕΩΜΕΤΡΙΚΗ ΕΦΑΡΜΟΓΗ ΕΜΒΑΔΟΥ",
    prob2Title: "Αύξηση πλευράς τετραγώνου",
    prob2DescPre: "Ένα τετράγωνο έχει πλευρά x μέτρα. Αν αυξήσουμε κάθε πλευρά του κατά 5 μέτρα, να εκφραστεί το νέο εμβαδόν E(x) ως ανηγμένο τριώνυμο και να βρεθεί για x ＝ 10.",
    prob2ColStep: "Βήμα",
    prob2ColOps: "Πράξεις",
    prob2S1: "1. Νέο εμβαδόν",
    prob2S2: "2. Ανάπτυγμα",
    prob2S3: "3. Για x ＝ 10",
    prob2ResFinal: "Νέο εμβαδόν για x ＝ 10:",

    alertTitle: "ΠΡΟΣΟΧΗ: ΤΟ ΠΙΟ ΣΥΧΝΟ ΛΑΘΟΣ",
    alert1Title: "Μην ξεχνάτε ποτέ το διπλάσιο γινόμενο (2·α·β):",
    alert1Desc: "Το (x ＋ 5)² ΔΕΝ ισούται με x² ＋ 25, αλλά με x² ＋ 10·x ＋ 25.",
    alert2Title: "Το τελευταίο τετράγωνο (β²) είναι ΠΑΝΤΑ θετικό:",
    alert2Desc: "Στο (x － 4)² γράφουμε ＋16 (όχι －16), δηλαδή x² － 8·x ＋ 16.",
    alert3Title: "Ύψωση στο τετράγωνο όλου του όρου:",
    alert3Desc: "Στο (2·x ＋ 3)² ο πρώτος όρος είναι 4·x² (και όχι 2·x²).",

    bottomTitle: "Εξασκηθείτε στο Ανάπτυγμα Τετραγώνου!",
    bottomDesc: "Δοκιμάστε τις γνώσεις σας σε 10 δυναμικές ασκήσεις και προβλήματα με δεξαμενές εκδοχών και αυτόματη εναλλαγή σε κάθε refresh.",
    bottomBtn: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Ανάπτυγμα Τετραγώνου"
  },
  en: {
    pageTitle: "Square Expansion | Grade 9 Theory",
    pageDesc: "Complete theory on expanding the square of a sum and difference (a ± b)² ＝ a² ± 2ab ＋ b² for Grade 9 with an interactive lab and solved problems.",
    backNav: "Grade 9",
    heroBadge: "CHAPTER 18 • GRADE 9",
    heroTitle: "Square Expansion (Binomial Square)",
    heroDesc: "Learn how to expand the square of a sum (a ＋ b)² and the square of a difference (a － b)² using the three terms: first square, double product, and second square.",
    btnExercises: "EXERCISES",
    btnGoExercises: "GO TO EXERCISES",

    card1Badge: "1",
    card1Title: "Square of a Sum (a ＋ b)²",
    card1DefTitle: "Identity:",
    card1DefDesc: "The square of the sum of two terms equals the square of the first, plus twice their product, plus the square of the second.",
    card1ExampleLabel: "Example:",

    card2Badge: "2",
    card2Title: "Square of a Difference (a － b)²",
    card2DefTitle: "Identity:",
    card2DefDesc: "The square of the difference of two terms differs only in the sign of the middle term (－2·a·b), while both squares stay positive.",
    card2ExampleLabel: "Example:",

    card3Badge: "3",
    card3Title: "Coefficients & Verification",
    card3Desc: "When the first term has a coefficient (e.g., 3·x), square BOTH the number AND the variable: (3·x)² ＝ 9·x².",
    card3Note: "Unified rule: (a ± b)² ＝ a² ± 2·a·b ＋ b²",

    labBadge: "SCALED LAB",
    labTitle: "Interactive Lab: (a · x ± b)²",
    labDesc: "Select the sign (＋ or －) and adjust coefficients a and b to see how the geometric scale and trinomial expansion change.",
    presetsLabel: "Quick presets:",
    sumBtn: "Sum (＋)",
    diffBtn: "Difference (－)",
    sliderA: "Coefficient a (in a·x):",
    sliderB: "Number b (constant term):",
    tableColStep: "Identity Term",
    tableColExpr: "Calculation",
    rowFirst: "1. First square (a²)",
    rowMid: "2. Double product (±2·a·b)",
    rowLast: "3. Second square (b²)",
    labFinalHeader: "FULL EXPANSION",
    checkLine: "Area check at x ＝ 10:",
    svgSumTitle: "Total square (a·x ＋ b)² split into 4 regions",
    svgDiffTitle: "Removing strips of width b from (a·x)² and restoring b²",

    solvedTitle: "Solved Square Expansion Problems",
    prob1Badge: "PROBLEM 1: FAST NUMERICAL CALCULATION",
    prob1Title: "Computing 103² and 98² with identities",
    prob1Desc: "Use square expansion to easily compute:",
    prob1ColStep: "Expression",
    prob1ColOps: "Expansion",
    prob1ColRes: "Value",

    prob2Badge: "PROBLEM 2: GEOMETRIC AREA APPLICATION",
    prob2Title: "Increasing the side of a square",
    prob2DescPre: "A square has side length x meters. If each side is increased by 5 meters, express the new area E(x) as a trinomial and evaluate it at x ＝ 10.",
    prob2ColStep: "Step",
    prob2ColOps: "Operations",
    prob2S1: "1. New area",
    prob2S2: "2. Expansion",
    prob2S3: "3. At x ＝ 10",
    prob2ResFinal: "New area at x ＝ 10:",

    alertTitle: "CAUTION: MOST COMMON MISTAKE",
    alert1Title: "Never forget the double product (2·a·b):",
    alert1Desc: "(x ＋ 5)² does NOT equal x² ＋ 25, it equals x² ＋ 10·x ＋ 25.",
    alert2Title: "The last square (b²) is ALWAYS positive:",
    alert2Desc: "In (x － 4)² we write ＋16 (not －16), i.e. x² － 8·x ＋ 16.",
    alert3Title: "Square the entire first term:",
    alert3Desc: "In (2·x ＋ 3)² the first term is 4·x² (not 2·x²).",

    bottomTitle: "Practice Square Expansion!",
    bottomDesc: "Test your skills with 10 dynamic exercises and problems drawn from multi-variant pools that refresh automatically.",
    bottomBtn: "GO TO EXERCISES",

    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Square Expansion"
  }
};

export default function AnaptigmaTetragonouTheory() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/20-anaptigma-tetragonou`;

  const [isSum, setIsSum] = useState(true);
  const [paramA, setParamA] = useState(2);
  const [paramB, setParamB] = useState(3);

  const aSq = paramA * paramA;
  const bSq = paramB * paramB;
  const midCoef = 2 * paramA * paramB;
  const signChar = isSum ? '＋' : '－';
  const firstBaseStr = paramA === 1 ? 'x' : `${paramA}·x`;
  const firstTermStr = aSq === 1 ? 'x²' : `${aSq}·x²`;

  const totalGridPx = 240;
  const ratioA = paramA / (paramA + paramB);
  const sizeA = Math.max(54, Math.min(186, Math.round(totalGridPx * ratioA)));
  const sizeB = totalGridPx - sizeA;

  const originX = 88;
  const originY = 52;

  const sampleX = 10;
  const lhsVal = Math.pow(paramA * sampleX + (isSum ? paramB : -paramB), 2);
  const rhsVal = aSq * sampleX * sampleX + (isSum ? midCoef : -midCoef) * sampleX + bSq;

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
          href="/g-gymnasiou/20-anaptigma-tetragonou-ask"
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
                href="/g-gymnasiou/20-anaptigma-tetragonou-ask"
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
                <div className="mt-2 font-mono font-black text-indigo-900 text-sm">
                  <Pow base="(α ＋ β)" exp="2" /> ＝ <Pow base="α" exp="2" /> ＋ 2·α·β ＋ <Pow base="β" exp="2" />
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs font-bold text-slate-800 break-words">
                <span className="font-sans text-slate-500 block mb-0.5">{t.card1ExampleLabel}</span>
                <Pow base="(x ＋ 4)" exp="2" /> ＝ <Pow base="x" exp="2" /> ＋ 8·x ＋ 16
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

              <div className="p-3 bg-indigo-50/70 border border-indigo-100 rounded-xl text-xs sm:text-sm text-slate-700 leading-relaxed min-w-0">
                <span className="font-bold text-indigo-950 block mb-1">{t.card2DefTitle}</span>
                <span className="break-words [overflow-wrap:anywhere]">{t.card2DefDesc}</span>
                <div className="mt-2 font-mono font-black text-indigo-900 text-sm">
                  <Pow base="(α － β)" exp="2" /> ＝ <Pow base="α" exp="2" /> － 2·α·β ＋ <Pow base="β" exp="2" />
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs font-bold text-slate-800 break-words">
                <span className="font-sans text-slate-500 block mb-0.5">{t.card2ExampleLabel}</span>
                <Pow base="(x － 5)" exp="2" /> ＝ <Pow base="x" exp="2" /> － 10·x ＋ 25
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
        <section className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 border border-slate-200 shadow-md mb-8 sm:mb-12 w-full min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-1">
                📐 {toCleanUppercase(t.labBadge)}
              </div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
                {t.labTitle}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-500 font-semibold mr-1">{t.presetsLabel}</span>
              {[
                { label: '(x+3)²', s: true, a: 1, b: 3 },
                { label: '(2x-5)²', s: false, a: 2, b: 5 },
                { label: '(3x+2)²', s: true, a: 3, b: 2 }
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setIsSum(p.s);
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
            <div className="lg:col-span-5 space-y-5 bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200 w-full min-w-0">
              <p className="text-xs text-slate-500 break-words [overflow-wrap:anywhere]">{t.labDesc}</p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsSum(true)}
                  className={`px-3 py-2 rounded-xl font-bold text-xs border transition cursor-pointer ${
                    isSum ? 'bg-indigo-600 text-white border-indigo-600 shadow' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {t.sumBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setIsSum(false)}
                  className={`px-3 py-2 rounded-xl font-bold text-xs border transition cursor-pointer ${
                    !isSum ? 'bg-rose-600 text-white border-rose-600 shadow' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {t.diffBtn}
                </button>
              </div>

              <CustomSlider label={t.sliderA} min={1} max={6} value={paramA} onChange={setParamA} color="#4f46e5" />
              <CustomSlider label={t.sliderB} min={1} max={10} value={paramB} onChange={setParamB} color="#059669" />

              <div className="w-full rounded-xl border border-slate-200 bg-white overflow-hidden">
                <table className="w-full table-fixed text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold">
                    <tr>
                      <th className="w-1/2 p-2 border-b break-words">{t.tableColStep}</th>
                      <th className="w-1/2 p-2 border-b break-words">{t.tableColExpr}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono text-[11px] sm:text-xs">
                    <tr>
                      <td className="p-2 font-sans font-semibold text-slate-800 break-words">{t.rowFirst}</td>
                      <td className="p-2 font-bold text-indigo-700 break-words">{firstTermStr}</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-sans font-semibold text-slate-800 break-words">{t.rowMid}</td>
                      <td className="p-2 font-bold text-amber-700 break-words">{signChar}{midCoef}·x</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-sans font-semibold text-slate-800 break-words">{t.rowLast}</td>
                      <td className="p-2 font-bold text-emerald-700 break-words">＋{bSq}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1.5 min-w-0">
                <span className="text-[11px] font-bold text-emerald-800 uppercase block">
                  {toCleanUppercase(t.labFinalHeader)}:
                </span>
                <div className="text-xs sm:text-sm font-mono font-black text-emerald-950 break-words [overflow-wrap:anywhere]">
                  ({firstBaseStr} {signChar} {paramB})² ＝ {firstTermStr} {signChar} {midCoef}·x ＋ {bSq}
                </div>
                <div className="text-[11px] font-mono text-emerald-800 break-words">
                  {t.checkLine} {lhsVal} ＝ {rhsVal}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200 flex flex-col items-center justify-center w-full min-w-0">
              <svg
                viewBox="0 0 420 340"
                role="img"
                aria-label={isSum ? t.svgSumTitle : t.svgDiffTitle}
                className="w-full max-w-[480px] h-auto mx-auto block select-none rounded-xl bg-white border border-slate-200"
              >
                <text x="210" y="24" textAnchor="middle" fill="#1e293b" fontSize="11.5" fontWeight="800">
                  {isSum ? t.svgSumTitle : t.svgDiffTitle}
                </text>

                <text x={originX + sizeA / 2} y={originY - 8} textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="800">
                  {firstBaseStr}
                </text>
                <text x={originX + sizeA + sizeB / 2} y={originY - 8} textAnchor="middle" fill="#047857" fontSize="11" fontWeight="800">
                  {paramB}
                </text>

                <text x={originX - 10} y={originY + sizeA / 2 + 4} textAnchor="end" fill="#312e81" fontSize="11" fontWeight="800">
                  {firstBaseStr}
                </text>
                <text x={originX - 10} y={originY + sizeA + sizeB / 2 + 4} textAnchor="end" fill="#047857" fontSize="11" fontWeight="800">
                  {paramB}
                </text>

                <rect
                  x={originX}
                  y={originY}
                  width={sizeA}
                  height={sizeA}
                  fill="#e0e7ff"
                  stroke="#4338ca"
                  strokeWidth="2"
                />
                <text x={originX + sizeA / 2} y={originY + sizeA / 2 + 4} textAnchor="middle" fill="#1e3a8a" fontSize="13" fontWeight="900">
                  {firstTermStr}
                </text>

                <rect
                  x={originX + sizeA}
                  y={originY}
                  width={sizeB}
                  height={sizeA}
                  fill={isSum ? '#fef3c7' : '#fee2e2'}
                  stroke={isSum ? '#d97706' : '#dc2626'}
                  strokeWidth="1.8"
                  strokeDasharray={isSum ? undefined : '4 3'}
                />
                <text
                  x={originX + sizeA + sizeB / 2}
                  y={originY + sizeA / 2 + 4}
                  textAnchor="middle"
                  fill={isSum ? '#92400e' : '#991b1b'}
                  fontSize="11"
                  fontWeight="800"
                >
                  {signChar}{paramA * paramB}·x
                </text>

                <rect
                  x={originX}
                  y={originY + sizeA}
                  width={sizeA}
                  height={sizeB}
                  fill={isSum ? '#fef3c7' : '#fee2e2'}
                  stroke={isSum ? '#d97706' : '#dc2626'}
                  strokeWidth="1.8"
                  strokeDasharray={isSum ? undefined : '4 3'}
                />
                <text
                  x={originX + sizeA / 2}
                  y={originY + sizeA + sizeB / 2 + 4}
                  textAnchor="middle"
                  fill={isSum ? '#92400e' : '#991b1b'}
                  fontSize="11"
                  fontWeight="800"
                >
                  {signChar}{paramA * paramB}·x
                </text>

                <rect
                  x={originX + sizeA}
                  y={originY + sizeA}
                  width={sizeB}
                  height={sizeB}
                  fill="#d1fae5"
                  stroke="#059669"
                  strokeWidth="2"
                />
                <text
                  x={originX + sizeA + sizeB / 2}
                  y={originY + sizeA + sizeB / 2 + 4}
                  textAnchor="middle"
                  fill="#065f46"
                  fontSize="11.5"
                  fontWeight="900"
                >
                  ＋{bSq}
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
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between min-w-0">
              <div className="min-w-0">
                <span className="inline-block px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold text-[11px] sm:text-xs rounded-full uppercase mb-3">
                  {toCleanUppercase(t.prob1Badge)}
                </span>
                <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-2 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.prob1Title}
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                  {t.prob1Desc}
                </p>

                <div className="w-full rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full table-fixed text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold">
                      <tr>
                        <th className="w-1/4 p-2 border-b break-words">{t.prob1ColStep}</th>
                        <th className="w-1/2 p-2 border-b break-words">{t.prob1ColOps}</th>
                        <th className="w-1/4 p-2 border-b break-words">{t.prob1ColRes}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-mono text-xs">
                      <tr>
                        <td className="p-2 font-bold"><Pow base="103" exp="2" /></td>
                        <td className="p-2 break-words">(100 ＋ 3)² ＝ 10.000 ＋ 600 ＋ 9</td>
                        <td className="p-2 font-bold text-emerald-800">10.609</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-bold"><Pow base="98" exp="2" /></td>
                        <td className="p-2 break-words">(100 － 2)² ＝ 10.000 － 400 ＋ 4</td>
                        <td className="p-2 font-bold text-emerald-800">9.604</td>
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
                  {t.prob2DescPre}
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
                        <td className="p-2 break-words">E(x) ＝ <Pow base="(x ＋ 5)" exp="2" /></td>
                      </tr>
                      <tr>
                        <td className="p-2 font-sans font-semibold break-words">{t.prob2S2}</td>
                        <td className="p-2 font-bold text-indigo-700 break-words"><Pow base="x" exp="2" /> ＋ 10·x ＋ 25</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-sans font-semibold break-words">{t.prob2S3}</td>
                        <td className="p-2 font-bold text-emerald-800 break-words">100 ＋ 100 ＋ 25 ＝ 225</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-slate-800 break-words [overflow-wrap:anywhere]">
                  <strong>{t.prob2ResFinal}</strong> <span className="font-mono font-bold text-emerald-900">225 {isEn ? 'sq. m.' : 'τ.μ.'}</span>.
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
            href="/g-gymnasiou/20-anaptigma-tetragonou-ask"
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
