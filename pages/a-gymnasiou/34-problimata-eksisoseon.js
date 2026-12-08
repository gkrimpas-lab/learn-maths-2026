import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Layout from '../../components/Layout';

// Καθαρισμός τόνων στα ελληνικά κεφαλαία (διατηρείται μόνο το Α')
function toCleanUppercase(str) {
  if (!str) return '';
  const parts = str.split(/(Α')/g);
  return parts
    .map((part) => {
      if (part === "Α'") return "Α'";
      return part.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
    })
    .join('');
}

// Μετατροπή περιεχομένου σε καθαρό απλό κείμενο για JSON-LD
function extractPlainText(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  if (Array.isArray(node)) {
    return node.map(extractPlainText).join(' ').replace(/\s+/g, ' ').trim();
  }
  if (typeof node === 'object' && node.props) {
    return extractPlainText(node.props.children);
  }
  return '';
}

// ============================================================================
// ΜΑΘΗΜΑΤΙΚΑ CUSTOM COMPONENTS (Frac, ComplexFrac, Pow, Radical)
// ============================================================================
function Frac({ num, den, small = false, isNeg = false, className = '' }) {
  const numStr = String(num);
  const denStr = String(den);
  const hasMinus = numStr.startsWith('-') || denStr.startsWith('-') || isNeg;
  const displayNum = numStr.replace(/^-/, '');
  const displayDen = denStr.replace(/^-/, '');
  const sizeClass = small ? 'text-[0.8em]' : 'text-[0.86em]';

  return (
    <span
      className={`inline-grid grid-rows-[1fr_auto_1fr] items-center justify-items-center whitespace-nowrap align-middle mx-0.5 font-mono ${sizeClass} leading-none ${className}`}
    >
      {hasMinus && (
        <span className="row-span-3 self-center pr-1 font-bold">－</span>
      )}
      <span className="px-1 pb-0.5 text-center">{displayNum}</span>
      <span className="w-full border-t border-current my-0.5" aria-hidden="true" />
      <span className="px-1 pt-0.5 text-center">{displayDen}</span>
    </span>
  );
}

function ComplexFrac({ num, den, className = '' }) {
  return (
    <span
      className={`inline-grid grid-rows-[1fr_auto_1fr] items-center justify-items-center whitespace-nowrap align-middle mx-1 font-mono text-[0.88em] leading-none ${className}`}
    >
      <span className="px-1.5 pb-1 text-center">{num}</span>
      <span className="w-full border-t-[2.4px] border-current my-0.5" aria-hidden="true" />
      <span className="px-1.5 pt-1 text-center">{den}</span>
    </span>
  );
}

function Pow({ base, exp, className = '' }) {
  return (
    <span className={`inline-flex items-baseline whitespace-nowrap align-baseline ${className}`}>
      <span>{base}</span>
      <sup className="text-[0.72em] leading-none ml-0.5 font-semibold">{exp}</sup>
    </span>
  );
}

function Radical({ children, className = '' }) {
  return (
    <span className={`inline-flex items-stretch align-middle whitespace-nowrap mx-0.5 ${className}`}>
      <svg
        viewBox="0 0 16 28"
        className="w-3.5 h-[1.25em] shrink-0 self-end text-current"
        role="img"
        aria-label="√"
      >
        <polyline
          points="1,16 5,25 11,3 16,3"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="border-t-[1.6px] border-current pt-0.5 px-0.5 leading-none">
        {children}
      </span>
    </span>
  );
}

const gcd = (a, b) => {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
};

// ============================================================================
// ΣΥΓΚΕΝΤΡΩΤΙΚΟ ΛΕΞΙΚΟ I18N (el / en)
// ============================================================================
const I18N = {
  el: {
    metaTitle: "Προβλήματα με Εξισώσεις α·x ＋ β ＝ γ | Α' Γυμνασίου",
    metaDesc:
      "Επίλυση προβλημάτων καθημερινής ζωής με εξισώσεις, μεθοδολογία τεσσάρων σταδίων, κλασματική επίλυση και διαδραστικά εργαστήρια για την Α' Γυμνασίου.",
    backText: "Α' Γυμνασίου",
    exercisesBtn: "ΑΣΚΗΣΕΙΣ",
    chapterBadge: "Α' ΓΥΜΝΑΣΙΟΥ • ΚΕΦΑΛΑΙΟ 30 • ΘΕΩΡΙΑ & ΕΡΓΑΣΤΗΡΙΑ",
    mainTitle: "Επίλυση Προβλημάτων με Εξισώσεις",
    mainSubtitle:
      "Μαθαίνουμε πώς μετατρέπουμε προβλήματα της καθημερινής ζωής (αγορές, χρεώσεις υπηρεσιών, ηλικίες, γεωμετρικά σχήματα) σε εξισώσεις της μορφής α·x ＋ β ＝ γ και βρίσκουμε μεθοδικά τη λύση.",
    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Α' Γυμνασίου",
    breadcrumbCurrent: "Προβλήματα με Εξισώσεις α·x ＋ β ＝ γ",

    // Section 1
    sec1Title: "Τα 4 Στάδια για την Επίλυση κάθε Προβλήματος",
    stage1Badge: "ΣΤΑΔΙΟ 1",
    stage1Title: "Επιλογή Αγνώστου",
    stage1Desc:
      "Διαβάζουμε προσεκτικά την εκφώνηση, ξεχωρίζουμε τα δεδομένα και ορίζουμε με ένα γράμμα (συνήθως x) την ποσότητα που αναζητούμε, μαζί με τη μονάδα μέτρησης.",
    stage1Example: "«Έστω x τα χιλιόμετρα»",

    stage2Badge: "ΣΤΑΔΙΟ 2",
    stage2Title: "Κατασκευή Εξίσωσης",
    stage2Desc:
      "Μεταφράζουμε τις λεκτικές σχέσεις της εκφώνησης σε αλγεβρική ισότητα δύο μελών.",
    stage2Formula: "α · x ＋ β ＝ γ",

    stage3Badge: "ΣΤΑΔΙΟ 3",
    stage3Title: "Επίλυση Εξίσωσης",
    stage3Desc:
      "Χωρίζουμε γνωστούς από αγνώστους, κάνουμε αναγωγή ομοίων όρων και διαιρούμε με τον συντελεστή του x γράφοντας το αποτέλεσμα σε μορφή κλάσματος.",

    stage4Badge: "ΣΤΑΔΙΟ 4",
    stage4Title: "Έλεγχος & Απάντηση",
    stage4Desc:
      "Ελέγχουμε αν η λύση ταιριάζει στη λογική του προβλήματος (π.χ. θετικό μήκος ή πλήθος αντικειμένων) και γράφουμε την απάντηση με μονάδες.",
    stage4Example: "«Διανύθηκαν 12 km»",

    // Section 2: Lab 1
    sec2Title: "Εργαστήριο 1: Πρόβλημα Μεταφοράς (Κόστος Διαδρομής)",
    promptPrefix: "Εκφώνηση:",
    taxiPart1: "Ένα ταξί έχει πάγια χρέωση εκκίνησης ",
    taxiPart2: " και χρεώνει ",
    taxiPart3: " για κάθε χιλιόμετρο. Αν ο επιβάτης πλήρωσε συνολικά ",
    taxiPart4: " πόσα χιλιόμετρα διένυσε;",
    chargePerKmLabel: "ΧΡΕΩΣΗ/KM (α)",
    baseFareLabel: "ΠΑΓΙΟ (β)",
    totalCostLabel: "ΣΥΝΟΛΟ (γ)",
    flowTitle: "ΡΟΗ ΕΠΙΛΥΣΗΣ ΜΕ ΕΞΙΣΩΣΗ",
    resultBadge: (val) => `ΑΠΟΤΕΛΕΣΜΑ: ${val} KM`,
    taxiStage12Title: "Στάδιο 1 & 2: Ορισμός Αγνώστου & Εξίσωση",
    taxiStage12Desc: "Έστω x τα χιλιόμετρα της διαδρομής.",
    taxiStage3Title: "Στάδιο 3: Επίλυση της Εξίσωσης",
    taxiStage4Title: "Στάδιο 4: Επαλήθευση & Τελική Απάντηση",
    taxiVerificationCheck: (a, km, b, total) =>
      `Έλεγχος: ${a} · ${km} ＋ ${b} ＝ ${total} €.`,
    taxiFinalAnswer: (km) =>
      `Απάντηση: Ο επιβάτης διένυσε ${km} χιλιόμετρα.`,

    // Section 3: Lab 2
    sec3Title: "Εργαστήριο 2: Γεωμετρικό Πρόβλημα Περιμέτρου Ορθογωνίου",
    rectPart1: "Ένα ορθογώνιο οικόπεδο έχει μήκος κατά ",
    rectPart2: " μεγαλύτερο από το πλάτος του. Αν η περίμετρος είναι ",
    rectPart3: " ποιες είναι οι διαστάσεις του;",
    rectDiffLabel: "ΔΙΑΦΟΡΑ ΜΗΚΟΥΣ － ΠΛΑΤΟΥΣ (m)",
    perimeterLabel: "ΠΕΡΙΜΕΤΡΟΣ Π (m)",
    rectWidthSummary: "Πλάτος: x",
    rectLengthSummary: (d) => `Μήκος: x ＋ ${d}`,
    rectPerimeterSummary: (d, constB) => `Περίμετρος: 2 · x ＋ 2 · (x ＋ ${d}) ＝ 4 · x ＋ ${constB}`,
    geoModelingBadge: "ΓΕΩΜΕΤΡΙΚΟ ΣΧΗΜΑ & ΕΞΙΣΩΣΗ",
    rectSvgAria: "Γεωμετρικό σχήμα ορθογωνίου με πλάτος x και μήκος x συν διαφορά",
    rectLengthTop: (d, val, valid) =>
      valid ? `Μήκος: x ＋ ${d} ＝ ${val} m` : `Μήκος: x ＋ ${d}`,
    rectLengthBottom: (d) => `x ＋ ${d} m`,
    rectWidthSide: (val, valid) => (valid ? `${val} m` : 'x m'),
    rectWidthUnit: "m (Πλάτος)",
    rectLengthResult: (w, d, l) => `Μήκος: ${w} ＋ ${d} ＝ ${l} m.`,
    rectInvalidWarning: "Η περίμετρος είναι πολύ μικρή για τη συγκεκριμένη διαφορά μήκους (πρέπει Π > 2 · διαφορά).",

    // Section 4: Categories
    sec4Title: "Χαρακτηριστικές Κατηγορίες Προβλημάτων",
    cat1Badge: "ΚΑΤΗΓΟΡΙΑ 1",
    cat1Title: "Διαδοχικοί Αριθμοί",
    cat1Desc: "Διαδοχικοί ακέραιοι συμβολίζονται ως x, x ＋ 1, x ＋ 2.",
    cat1Example: "x ＋ (x ＋ 1) ＝ 45 ➔ 2 · x ＋ 1 ＝ 45 ➔ x ＝ 22",

    cat2Badge: "ΚΑΤΗΓΟΡΙΑ 2",
    cat2Title: "Ηλικίες",
    cat2Desc: "Η διαφορά ηλικιών δύο προσώπων μένει σταθερή στο πέρασμα των χρόνων.",
    cat2Example: "x ＋ (x ＋ 26) ＝ 40 ➔ 2 · x ＝ 14 ➔ x ＝ 7 έτη",

    cat3Badge: "ΚΑΤΗΓΟΡΙΑ 3",
    cat3Title: "Καταμερισμός Ποσού",
    cat3Desc: "Ένα ποσό κατανέμεται σε μέρη με αλγεβρική σχέση μεταξύ τους.",
    cat3Example: "x ＋ 2 · x ＋ 10 ＝ 100 ➔ 3 · x ＝ 90 ➔ x ＝ 30 €",

    // Summary Table
    tableTitle: "Συνοπτικός Οδηγός Μετάφρασης Εκφώνησης σε Εξίσωση",
    thPhrase: "Φράση στην Εκφώνηση",
    thAlgebra: "Αλγεβρική Έκφραση",
    thMeaning: "Σημασία",
    rows: [
      {
        phrase: "Μεγαλύτερος κατά β",
        algebra: "x ＋ β",
        meaning: "Προσθέτουμε τη διαφορά β στον άγνωστο x",
      },
      {
        phrase: "Μικρότερος κατά β",
        algebra: "x － β",
        meaning: "Αφαιρούμε τη διαφορά β από τον άγνωστο x",
      },
      {
        phrase: "απλάσιος ενός μεγέθους",
        algebra: "α · x",
        meaning: "Πολλαπλασιάζουμε τον άγνωστο x επί α",
      },
    ],
  },
  en: {
    metaTitle: "Word Problems with Equations a·x ＋ b ＝ c | Grade 7 Math",
    metaDesc:
      "Solving real-world problems with linear equations, 4-stage methodology, fractional solving, and interactive laboratories for Grade 7 Math.",
    backText: "Grade 7 Math",
    exercisesBtn: "EXERCISES",
    chapterBadge: "GRADE 7 • CHAPTER 30 • THEORY & LABS",
    mainTitle: "Solving Word Problems with Equations",
    mainSubtitle:
      "Learn how to translate real-life scenarios (purchases, service fees, ages, geometric figures) into linear equations of the form a·x ＋ b ＝ c and solve them step by step.",
    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 7 Math",
    breadcrumbCurrent: "Word Problems with Equations a·x ＋ b ＝ c",

    // Section 1
    sec1Title: "The 4 Stages of Problem Solving",
    stage1Badge: "STAGE 1",
    stage1Title: "Identify the Variable",
    stage1Desc:
      "Read the statement carefully, identify given values, and assign a variable (usually x) to the unknown quantity along with its unit.",
    stage1Example: '"Let x be the distance in km"',

    stage2Badge: "STAGE 2",
    stage2Title: "Formulate the Equation",
    stage2Desc:
      "Translate verbal conditions into an algebraic equality of two sides.",
    stage2Formula: "a · x ＋ b ＝ c",

    stage3Badge: "STAGE 3",
    stage3Title: "Solve the Equation",
    stage3Desc:
      "Separate variables and constants, collect like terms, and divide by the coefficient of x in fractional form.",

    stage4Badge: "STAGE 4",
    stage4Title: "Verify & State Answer",
    stage4Desc:
      "Check that the solution makes sense in context (e.g. positive length or valid count) and write the final answer with units.",
    stage4Example: '"Distance traveled was 12 km"',

    // Section 2: Lab 1
    sec2Title: "Lab 1: Transportation Cost Problem (Taxi Ride)",
    promptPrefix: "Problem statement:",
    taxiPart1: "A taxi charges a base fee of ",
    taxiPart2: " plus ",
    taxiPart3: " per kilometer traveled. If a passenger paid ",
    taxiPart4: " in total, how many kilometers did they travel?",
    chargePerKmLabel: "RATE/KM (a)",
    baseFareLabel: "BASE FEE (b)",
    totalCostLabel: "TOTAL (c)",
    flowTitle: "EQUATION SOLVING FLOW",
    resultBadge: (val) => `RESULT: ${val} KM`,
    taxiStage12Title: "Stages 1 & 2: Define Variable & Equation",
    taxiStage12Desc: "Let x be the distance in kilometers.",
    taxiStage3Title: "Stage 3: Solve the Equation",
    taxiStage4Title: "Stage 4: Verification & Final Answer",
    taxiVerificationCheck: (a, km, b, total) =>
      `Check: ${a} · ${km} ＋ ${b} ＝ ${total} €.`,
    taxiFinalAnswer: (km) =>
      `Answer: The passenger traveled ${km} kilometers.`,

    // Section 3: Lab 2
    sec3Title: "Lab 2: Geometric Rectangle Perimeter Problem",
    rectPart1: "A rectangular plot has length ",
    rectPart2: " greater than its width. If its perimeter is ",
    rectPart3: " what are its dimensions?",
    rectDiffLabel: "LENGTH MINUS WIDTH (m)",
    perimeterLabel: "PERIMETER P (m)",
    rectWidthSummary: "Width: x",
    rectLengthSummary: (d) => `Length: x ＋ ${d}`,
    rectPerimeterSummary: (d, constB) => `Perimeter: 2 · x ＋ 2 · (x ＋ ${d}) ＝ 4 · x ＋ ${constB}`,
    geoModelingBadge: "GEOMETRIC MODEL & EQUATION",
    rectSvgAria: "Rectangle diagram showing width x and length x plus difference",
    rectLengthTop: (d, val, valid) =>
      valid ? `Length: x ＋ ${d} ＝ ${val} m` : `Length: x ＋ ${d}`,
    rectLengthBottom: (d) => `x ＋ ${d} m`,
    rectWidthSide: (val, valid) => (valid ? `${val} m` : 'x m'),
    rectWidthUnit: "m (Width)",
    rectLengthResult: (w, d, l) => `Length: ${w} ＋ ${d} ＝ ${l} m.`,
    rectInvalidWarning: "The perimeter is too small for this length difference (P must exceed 2 · difference).",

    // Section 4: Categories
    sec4Title: "Common Categories of Word Problems",
    cat1Badge: "CATEGORY 1",
    cat1Title: "Consecutive Integers",
    cat1Desc: "Consecutive integers are written as x, x ＋ 1, x ＋ 2.",
    cat1Example: "x ＋ (x ＋ 1) ＝ 45 ➔ 2 · x ＋ 1 ＝ 45 ➔ x ＝ 22",

    cat2Badge: "CATEGORY 2",
    cat2Title: "Age Problems",
    cat2Desc: "The age difference between two people stays constant over time.",
    cat2Example: "x ＋ (x ＋ 26) ＝ 40 ➔ 2 · x ＝ 14 ➔ x ＝ 7 years",

    cat3Badge: "CATEGORY 3",
    cat3Title: "Allocating Amounts",
    cat3Desc: "A total amount is split into parts linked by algebraic relations.",
    cat3Example: "x ＋ 2 · x ＋ 10 ＝ 100 ➔ 3 · x ＝ 90 ➔ x ＝ 30 €",

    // Summary Table
    tableTitle: "Summary Guide from Words to Equations",
    thPhrase: "Phrase in Problem",
    thAlgebra: "Algebraic Expression",
    thMeaning: "Meaning",
    rows: [
      {
        phrase: "Greater by b",
        algebra: "x ＋ b",
        meaning: "Add difference b to unknown x",
      },
      {
        phrase: "Less by b",
        algebra: "x － b",
        meaning: "Subtract difference b from unknown x",
      },
      {
        phrase: "a times a quantity",
        algebra: "a · x",
        meaning: "Multiply unknown x by a",
      },
    ],
  },
};

export default function ProblimataEksisoseonTheoria() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];
  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';

  const formatNumber = (num) => {
    if (num === undefined || num === null || isNaN(num)) return '0';
    return Number(num).toLocaleString(isEn ? 'en-US' : 'el-GR');
  };

  // Lab 1 state: Taxi problem
  const [taxiPerKm, setTaxiPerKm] = useState(2);
  const [taxiBase, setTaxiBase] = useState(4);
  const [taxiTotal, setTaxiTotal] = useState(28);

  // Lab 2 state: Rectangle perimeter problem
  const [rectDiff, setRectDiff] = useState(6);
  const [rectPerimeter, setRectPerimeter] = useState(52);

  const handleStep = (setter, delta, min, max, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setter((prev) => Math.max(min, Math.min(max, prev + delta)));
  };

  // Lab 1 calculations
  const taxiDistNumerator = useMemo(() => taxiTotal - taxiBase, [taxiTotal, taxiBase]);
  const taxiGcd = useMemo(() => gcd(taxiDistNumerator, taxiPerKm), [taxiDistNumerator, taxiPerKm]);
  const taxiSimpNum = useMemo(() => Math.abs(taxiDistNumerator) / taxiGcd, [taxiDistNumerator, taxiGcd]);
  const taxiSimpDen = useMemo(() => Math.abs(taxiPerKm) / taxiGcd, [taxiPerKm, taxiGcd]);
  const isTaxiInteger = taxiSimpDen === 1;
  const taxiFinalKm = useMemo(() => {
    if (taxiPerKm === 0) return 0;
    return Number((taxiDistNumerator / taxiPerKm).toFixed(2));
  }, [taxiDistNumerator, taxiPerKm]);

  // Lab 2 calculations
  const rectConstB = useMemo(() => 2 * rectDiff, [rectDiff]);
  const rectNumerator = useMemo(() => rectPerimeter - rectConstB, [rectPerimeter, rectConstB]);
  const rectWidthX = useMemo(() => Number((rectNumerator / 4).toFixed(2)), [rectNumerator]);
  const rectLengthVal = useMemo(() => Number((rectWidthX + rectDiff).toFixed(2)), [rectWidthX, rectDiff]);
  const isRectValid = rectWidthX > 0;

  const jsonLdData = useMemo(() => {
    const breadcrumbList = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: t.breadcrumbHome,
          item: `${baseUrl}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: t.breadcrumbGrade,
          item: `${baseUrl}/a-gymnasiou`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: t.breadcrumbCurrent,
          item: `${baseUrl}/a-gymnasiou/34-problimata-eksisoseon`,
        },
      ],
    };

    const resourceSchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'LearningResource',
          '@id': `${baseUrl}/a-gymnasiou/34-problimata-eksisoseon#learning-resource`,
          name: extractPlainText(t.mainTitle),
          description: extractPlainText(t.metaDesc),
          inLanguage: locale,
          educationalLevel: isEn ? 'Grade 7' : "Α' Γυμνασίου",
          typicalAgeRange: '12-13',
          isAccessibleForFree: true,
          provider: {
            '@id': 'https://learnmaths.gr/#organization',
          },
        },
        breadcrumbList,
      ],
    };

    return JSON.stringify(resourceSchema);
  }, [baseUrl, isEn, locale, t]);

  return (
    <Layout
      title={t.metaTitle}
      description={t.metaDesc}
      backUrl="/a-gymnasiou"
      backText={t.backText}
      showAds={true}
      actionButton={
        <Link
          href="/a-gymnasiou/34-problimata-eksisoseon-ask"
          locale={locale}
          className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs sm:text-sm md:text-base transition-all shadow-md shrink-0"
        >
          <span>{toCleanUppercase(t.exercisesBtn)}</span>
        </Link>
      }
    >
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdData }}
        />
      </Head>

      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] mx-auto px-3 sm:px-6 lg:px-12 2xl:px-16 4k:px-24 py-6 pb-28 sm:pb-36 overflow-x-hidden box-border space-y-8 sm:space-y-12">
        {/* Banner Header */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-800 text-white p-5 sm:p-8 lg:p-12 shadow-xl border border-indigo-700/50 min-w-0">
          <div className="max-w-4xl space-y-3 sm:space-y-4 min-w-0">
            <span className="inline-block px-3 py-1 rounded-full text-xs sm:text-sm font-bold tracking-wider bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 break-words [overflow-wrap:anywhere]">
              {toCleanUppercase(t.chapterBadge)}
            </span>
            <h1 className="text-xl sm:text-3xl lg:text-5xl font-black tracking-tight text-white break-words [overflow-wrap:anywhere]">
              {t.mainTitle}
            </h1>
            <p className="text-xs sm:text-base lg:text-lg text-indigo-100/90 leading-relaxed break-words [overflow-wrap:anywhere]">
              {t.mainSubtitle}
            </p>
          </div>
        </section>

        {/* 1. ΤΑ 4 ΣΤΑΔΙΑ ΕΠΙΛΥΣΗΣ ΠΡΟΒΛΗΜΑΤΟΣ */}
        <section className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 shadow-sm border border-slate-200/80 space-y-6 min-w-0">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900 flex items-center gap-3 break-words [overflow-wrap:anywhere]">
              <span className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 text-indigo-600 font-extrabold text-base sm:text-lg shrink-0">
                1
              </span>
              <span>{t.sec1Title}</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 text-slate-700 text-xs sm:text-sm leading-relaxed min-w-0">
            <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-2.5 flex flex-col justify-between min-w-0">
              <div className="space-y-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded inline-block">
                  {toCleanUppercase(t.stage1Badge)}
                </span>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base break-words [overflow-wrap:anywhere]">
                  {t.stage1Title}
                </h3>
                <p className="text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {t.stage1Desc}
                </p>
              </div>
              <div className="p-2 bg-white rounded-lg border border-indigo-100 text-indigo-950 font-bold text-center font-mono text-xs break-words [overflow-wrap:anywhere]">
                {t.stage1Example}
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-2.5 flex flex-col justify-between min-w-0">
              <div className="space-y-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-sky-700 bg-sky-100 px-2 py-0.5 rounded inline-block">
                  {toCleanUppercase(t.stage2Badge)}
                </span>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base break-words [overflow-wrap:anywhere]">
                  {t.stage2Title}
                </h3>
                <p className="text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {t.stage2Desc}
                </p>
              </div>
              <div className="p-2 bg-white rounded-lg border border-sky-100 text-sky-950 font-bold text-center font-mono text-xs whitespace-nowrap">
                {t.stage2Formula}
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2.5 flex flex-col justify-between min-w-0">
              <div className="space-y-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded inline-block">
                  {toCleanUppercase(t.stage3Badge)}
                </span>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base break-words [overflow-wrap:anywhere]">
                  {t.stage3Title}
                </h3>
                <p className="text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {t.stage3Desc}
                </p>
              </div>
              <div className="p-1.5 bg-white rounded-lg border border-amber-100 text-amber-950 font-bold text-center font-mono text-xs flex items-center justify-center whitespace-nowrap">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span>x ＝</span>
                  <Frac num={isEn ? 'c － b' : 'γ － β'} den={isEn ? 'a' : 'α'} />
                </span>
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2.5 flex flex-col justify-between min-w-0">
              <div className="space-y-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded inline-block">
                  {toCleanUppercase(t.stage4Badge)}
                </span>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base break-words [overflow-wrap:anywhere]">
                  {t.stage4Title}
                </h3>
                <p className="text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {t.stage4Desc}
                </p>
              </div>
              <div className="p-2 bg-white rounded-lg border border-emerald-100 text-emerald-950 font-bold text-center font-mono text-xs break-words [overflow-wrap:anywhere]">
                {t.stage4Example}
              </div>
            </div>
          </div>
        </section>

        {/* 2. ΕΡΓΑΣΤΗΡΙΟ 1: ΠΡΟΒΛΗΜΑ ΚΟΣΤΟΥΣ ΜΕΤΑΦΟΡΑΣ (ΤΑΞΙ) */}
        <section className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 shadow-sm border border-slate-200/80 space-y-8 min-w-0">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900 flex items-center gap-3 break-words [overflow-wrap:anywhere]">
              <span className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 text-indigo-600 font-extrabold text-base sm:text-lg shrink-0">
                2
              </span>
              <span>{t.sec2Title}</span>
            </h2>
          </div>

          <div className="space-y-2 text-slate-700 text-xs sm:text-sm md:text-base leading-relaxed break-words [overflow-wrap:anywhere]">
            <p className="flex flex-wrap items-baseline gap-1">
              <strong>{t.promptPrefix}</strong>
              <span>{t.taxiPart1}</span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold">{formatNumber(taxiBase)} €</span>
              <span>{t.taxiPart2}</span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold">{formatNumber(taxiPerKm)} €</span>
              <span>{t.taxiPart3}</span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold">{formatNumber(taxiTotal)} €,</span>
              <span>{t.taxiPart4}</span>
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start min-w-0">
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
              <div className="space-y-1 min-w-0">
                <label className="text-[10px] font-bold text-indigo-900 uppercase block break-words [overflow-wrap:anywhere]">
                  {toCleanUppercase(t.chargePerKmLabel)}
                </label>
                <div className="grid grid-cols-[30px_1fr_30px] items-center h-10 w-full gap-1">
                  <button
                    type="button"
                    onClick={(e) => handleStep(setTaxiPerKm, -1, 1, 6, e)}
                    className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                  >
                    －
                  </button>
                  <div className="h-full flex items-center justify-center bg-indigo-50 rounded-lg border border-indigo-200 font-bold text-sm font-mono text-indigo-950 whitespace-nowrap">
                    {formatNumber(taxiPerKm)} €
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleStep(setTaxiPerKm, 1, 1, 6, e)}
                    className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                  >
                    ＋
                  </button>
                </div>
              </div>

              <div className="space-y-1 min-w-0">
                <label className="text-[10px] font-bold text-slate-500 uppercase block break-words [overflow-wrap:anywhere]">
                  {toCleanUppercase(t.baseFareLabel)}
                </label>
                <div className="grid grid-cols-[30px_1fr_30px] items-center h-10 w-full gap-1">
                  <button
                    type="button"
                    onClick={(e) => handleStep(setTaxiBase, -1, 1, 10, e)}
                    className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                  >
                    －
                  </button>
                  <div className="h-full flex items-center justify-center bg-white rounded-lg border border-slate-200 font-bold text-sm font-mono text-slate-800 whitespace-nowrap">
                    {formatNumber(taxiBase)} €
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleStep(setTaxiBase, 1, 1, 10, e)}
                    className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                  >
                    ＋
                  </button>
                </div>
              </div>

              <div className="space-y-1 min-w-0">
                <label className="text-[10px] font-bold text-amber-700 uppercase block break-words [overflow-wrap:anywhere]">
                  {toCleanUppercase(t.totalCostLabel)}
                </label>
                <div className="grid grid-cols-[30px_1fr_30px] items-center h-10 w-full gap-1">
                  <button
                    type="button"
                    onClick={(e) => handleStep(setTaxiTotal, -2, 10, 60, e)}
                    className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                  >
                    －
                  </button>
                  <div className="h-full flex items-center justify-center bg-amber-50 rounded-lg border border-amber-200 font-bold text-sm font-mono text-amber-950 whitespace-nowrap">
                    {formatNumber(taxiTotal)} €
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleStep(setTaxiTotal, 2, 10, 60, e)}
                    className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                  >
                    ＋
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-slate-900 text-white space-y-4 shadow-md font-mono min-w-0">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-[10px] sm:text-xs uppercase tracking-wider text-indigo-300 font-bold font-sans">
                  {toCleanUppercase(t.flowTitle)}
                </span>
                <span className="px-2.5 sm:px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 font-sans">
                  {toCleanUppercase(t.resultBadge(formatNumber(taxiFinalKm)))}
                </span>
              </div>

              <div className="space-y-3 font-sans text-xs sm:text-sm">
                <div className="p-3 bg-white/10 rounded-xl border border-white/10 space-y-1">
                  <div className="text-slate-400 font-bold uppercase text-[10px] break-words [overflow-wrap:anywhere]">
                    {t.taxiStage12Title}
                  </div>
                  <div className="text-slate-200 break-words [overflow-wrap:anywhere]">
                    {t.taxiStage12Desc}
                  </div>
                  <div className="text-amber-300 font-mono font-bold text-sm sm:text-base pt-0.5 inline-flex items-center gap-1.5 whitespace-nowrap">
                    {taxiPerKm} · x ＋ {taxiBase} ＝ {taxiTotal}
                  </div>
                </div>

                <div className="p-3 bg-white/5 rounded-xl border border-white/10 space-y-1.5">
                  <div className="text-slate-400 font-bold uppercase text-[10px] break-words [overflow-wrap:anywhere]">
                    {t.taxiStage3Title}
                  </div>
                  <div className="text-slate-200 font-mono flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      {taxiPerKm} · x ＝ {taxiTotal} － {taxiBase}
                    </span>
                    <span>➔</span>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      {taxiPerKm} · x ＝ {taxiDistNumerator}
                    </span>
                  </div>
                  <div className="font-mono text-emerald-400 text-sm sm:text-base font-bold flex items-center flex-wrap gap-2 pt-1">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <span>x ＝</span>
                      <Frac num={taxiDistNumerator} den={taxiPerKm} />
                    </span>
                    {!isTaxiInteger && (
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <span>＝</span>
                        <Frac num={taxiSimpNum} den={taxiSimpDen} />
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      ＝ {formatNumber(taxiFinalKm)} km
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-white/5 rounded-xl border border-white/10 text-emerald-300 space-y-1">
                  <div className="text-slate-400 font-bold uppercase text-[10px] break-words [overflow-wrap:anywhere]">
                    {t.taxiStage4Title}
                  </div>
                  <div className="break-words [overflow-wrap:anywhere]">
                    {t.taxiVerificationCheck(taxiPerKm, formatNumber(taxiFinalKm), taxiBase, taxiTotal)}
                  </div>
                  <div className="font-bold text-white break-words [overflow-wrap:anywhere]">
                    {t.taxiFinalAnswer(formatNumber(taxiFinalKm))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. ΕΡΓΑΣΤΗΡΙΟ 2: ΓΕΩΜΕΤΡΙΚΟ ΠΡΟΒΛΗΜΑ ΠΕΡΙΜΕΤΡΟΥ */}
        <section className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 shadow-sm border border-slate-200/80 space-y-8 min-w-0">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900 flex items-center gap-3 break-words [overflow-wrap:anywhere]">
              <span className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 text-indigo-600 font-extrabold text-base sm:text-lg shrink-0">
                3
              </span>
              <span>{t.sec3Title}</span>
            </h2>
          </div>

          <div className="space-y-2 text-slate-700 text-xs sm:text-sm md:text-base leading-relaxed break-words [overflow-wrap:anywhere]">
            <p className="flex flex-wrap items-baseline gap-1">
              <strong>{t.promptPrefix}</strong>
              <span>{t.rectPart1}</span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold">{formatNumber(rectDiff)} m</span>
              <span>{t.rectPart2}</span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold">{formatNumber(rectPerimeter)} m,</span>
              <span>{t.rectPart3}</span>
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center min-w-0">
            <div className="lg:col-span-5 space-y-4 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
              <div className="space-y-1 min-w-0">
                <label className="text-[10px] font-bold text-indigo-900 uppercase block break-words [overflow-wrap:anywhere]">
                  {toCleanUppercase(t.rectDiffLabel)}
                </label>
                <div className="grid grid-cols-[36px_1fr_36px] items-center h-10 w-full gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleStep(setRectDiff, -1, 1, 15, e)}
                    className="w-full h-full flex items-center justify-center rounded-xl bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-sm text-slate-800"
                  >
                    －
                  </button>
                  <div className="h-full flex items-center justify-center bg-indigo-50 rounded-xl border border-indigo-200 font-bold text-sm font-mono text-indigo-950 whitespace-nowrap">
                    ＋{formatNumber(rectDiff)} m
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleStep(setRectDiff, 1, 1, 15, e)}
                    className="w-full h-full flex items-center justify-center rounded-xl bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-sm text-slate-800"
                  >
                    ＋
                  </button>
                </div>
              </div>

              <div className="space-y-1 min-w-0">
                <label className="text-[10px] font-bold text-amber-700 uppercase block break-words [overflow-wrap:anywhere]">
                  {toCleanUppercase(t.perimeterLabel)}
                </label>
                <div className="grid grid-cols-[36px_1fr_36px] items-center h-10 w-full gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleStep(setRectPerimeter, -4, 24, 120, e)}
                    className="w-full h-full flex items-center justify-center rounded-xl bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-sm text-slate-800"
                  >
                    －
                  </button>
                  <div className="h-full flex items-center justify-center bg-amber-50 rounded-xl border border-amber-200 font-bold text-sm font-mono text-amber-950 whitespace-nowrap">
                    {isEn ? 'P' : 'Π'} ＝ {formatNumber(rectPerimeter)} m
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleStep(setRectPerimeter, 4, 24, 120, e)}
                    className="w-full h-full flex items-center justify-center rounded-xl bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-sm text-slate-800"
                  >
                    ＋
                  </button>
                </div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1 break-words [overflow-wrap:anywhere]">
                <div>{t.rectWidthSummary}</div>
                <div>{t.rectLengthSummary(rectDiff)}</div>
                <div>{t.rectPerimeterSummary(rectDiff, rectConstB)}</div>
              </div>
            </div>

            <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-slate-900 text-white space-y-4 shadow-md font-mono min-w-0">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-[10px] sm:text-xs uppercase tracking-wider text-indigo-300 font-bold font-sans">
                  {toCleanUppercase(t.geoModelingBadge)}
                </span>
                <span className="px-2.5 sm:px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 font-sans">
                  {isEn ? 'P' : 'Π'} ＝ {formatNumber(rectPerimeter)} M
                </span>
              </div>

              <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-3 sm:p-4 flex justify-center items-center">
                <svg
                  viewBox="0 0 420 175"
                  role="img"
                  aria-label={t.rectSvgAria}
                  className="w-full max-w-[380px] h-auto mx-auto block select-none"
                  preserveAspectRatio="xMidYMid meet"
                >
                  <rect x="75" y="34" width="250" height="95" rx="6" fill="#1e1b4b" stroke="#38bdf8" strokeWidth="2.5" />
                  <text x="200" y="22" fill="#38bdf8" fontSize="11" fontWeight="bold" textAnchor="middle">
                    {t.rectLengthTop(rectDiff, formatNumber(rectLengthVal), isRectValid)}
                  </text>
                  <text x="200" y="148" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
                    {t.rectLengthBottom(rectDiff)}
                  </text>
                  <text x="68" y="85" fill="#fbbf24" fontSize="11" fontWeight="bold" textAnchor="end">
                    {t.rectWidthSide(formatNumber(rectWidthX), isRectValid)}
                  </text>
                  <text x="332" y="85" fill="#fbbf24" fontSize="11" fontWeight="bold" textAnchor="start">
                    {t.rectWidthSide(formatNumber(rectWidthX), isRectValid)}
                  </text>
                </svg>
              </div>

              <div className="p-3 sm:p-3.5 bg-white/10 rounded-xl border border-white/10 text-xs sm:text-sm font-sans space-y-1.5 text-slate-200 break-words [overflow-wrap:anywhere]">
                <div className="font-mono text-amber-300 font-bold text-sm sm:text-base inline-flex items-center gap-1.5 whitespace-nowrap">
                  4 · x ＋ {rectConstB} ＝ {rectPerimeter}
                </div>
                <div className="font-mono text-indigo-200 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    4 · x ＝ {rectPerimeter} － {rectConstB}
                  </span>
                  <span>➔</span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    4 · x ＝ {rectNumerator}
                  </span>
                </div>
                {isRectValid ? (
                  <div className="pt-1 text-emerald-300 space-y-1.5">
                    <div className="flex items-center flex-wrap font-mono font-bold text-sm sm:text-base gap-1.5">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <span>x ＝</span>
                        <Frac num={rectNumerator} den={4} />
                      </span>
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        ＝ {formatNumber(rectWidthX)} {t.rectWidthUnit}
                      </span>
                    </div>
                    <div className="break-words [overflow-wrap:anywhere]">
                      {t.rectLengthResult(
                        formatNumber(rectWidthX),
                        formatNumber(rectDiff),
                        formatNumber(rectLengthVal)
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-rose-400 font-bold pt-1 break-words [overflow-wrap:anywhere]">
                    {t.rectInvalidWarning}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 4. ΣΥΝΗΘΗ ΠΑΡΑΔΕΙΓΜΑΤΑ ΠΡΟΒΛΗΜΑΤΩΝ */}
        <section className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 shadow-sm border border-slate-200/80 space-y-6 min-w-0">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900 flex items-center gap-3 break-words [overflow-wrap:anywhere]">
              <span className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 text-indigo-600 font-extrabold text-base sm:text-lg shrink-0">
                4
              </span>
              <span>{t.sec4Title}</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 text-slate-700 text-xs sm:text-sm leading-relaxed min-w-0">
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 min-w-0">
              <div className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider">
                {toCleanUppercase(t.cat1Badge)}
              </div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base break-words [overflow-wrap:anywhere]">
                {t.cat1Title}
              </h3>
              <p className="text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">
                {t.cat1Desc}
              </p>
              <div className="p-2.5 bg-white rounded-xl border border-slate-200 font-mono text-[11px] text-slate-800 break-words [overflow-wrap:anywhere]">
                {t.cat1Example}
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 min-w-0">
              <div className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider">
                {toCleanUppercase(t.cat2Badge)}
              </div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base break-words [overflow-wrap:anywhere]">
                {t.cat2Title}
              </h3>
              <p className="text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">
                {t.cat2Desc}
              </p>
              <div className="p-2.5 bg-white rounded-xl border border-slate-200 font-mono text-[11px] text-slate-800 break-words [overflow-wrap:anywhere]">
                {t.cat2Example}
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 min-w-0">
              <div className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider">
                {toCleanUppercase(t.cat3Badge)}
              </div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base break-words [overflow-wrap:anywhere]">
                {t.cat3Title}
              </h3>
              <p className="text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">
                {t.cat3Desc}
              </p>
              <div className="p-2.5 bg-white rounded-xl border border-slate-200 font-mono text-[11px] text-slate-800 break-words [overflow-wrap:anywhere]">
                {t.cat3Example}
              </div>
            </div>
          </div>
        </section>

        {/* 5. ΠΙΝΑΚΑΣ ΜΕΤΑΦΡΑΣΗΣ ΕΚΦΩΝΗΣΗΣ */}
        <section className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 shadow-sm border border-slate-200/80 space-y-4 min-w-0">
          <h2 className="text-lg sm:text-2xl font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
            {t.tableTitle}
          </h2>
          <div className="w-full min-w-0">
            <table className="w-full table-fixed border-collapse border border-slate-200 text-xs sm:text-sm text-left">
              <thead>
                <tr className="bg-slate-100 text-slate-900">
                  <th className="p-2.5 sm:p-3 border border-slate-200 font-bold break-words [overflow-wrap:anywhere]">
                    {t.thPhrase}
                  </th>
                  <th className="p-2.5 sm:p-3 border border-slate-200 font-bold break-words [overflow-wrap:anywhere]">
                    {t.thAlgebra}
                  </th>
                  <th className="p-2.5 sm:p-3 border border-slate-200 font-bold break-words [overflow-wrap:anywhere]">
                    {t.thMeaning}
                  </th>
                </tr>
              </thead>
              <tbody>
                {t.rows.map((row) => (
                  <tr key={row.phrase} className="odd:bg-white even:bg-slate-50/60">
                    <td className="p-2.5 sm:p-3 border border-slate-200 font-semibold text-slate-900 break-words [overflow-wrap:anywhere]">
                      {row.phrase}
                    </td>
                    <td className="p-2.5 sm:p-3 border border-slate-200 font-mono text-indigo-900 break-words [overflow-wrap:anywhere]">
                      {row.algebra}
                    </td>
                    <td className="p-2.5 sm:p-3 border border-slate-200 text-slate-700 break-words [overflow-wrap:anywhere]">
                      {row.meaning}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </Layout>
  );
}