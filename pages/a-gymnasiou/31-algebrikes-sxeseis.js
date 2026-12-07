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

// Μετατροπή πλούσιου/JSX περιεχομένου σε καθαρό απλό κείμενο για JSON-LD
function extractPlainText(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractPlainText).join(' ').replace(/\s+/g, ' ').trim();
  if (typeof node === 'object' && node.props) {
    return extractPlainText(node.props.children);
  }
  return '';
}

// Κατακόρυφο κλάσμα (<Frac num="..." den="..." small={false} />)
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

// Σύνθετο κλάσμα (<ComplexFrac num="..." den="..." />)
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

// Δύναμη (<Pow base="..." exp="..." />) — χωρίς ^ ή Unicode εκθέτες
function Pow({ base, exp, className = '' }) {
  return (
    <span className={`inline-flex items-baseline whitespace-nowrap align-baseline ${className}`}>
      <span>{base}</span>
      <sup className="text-[0.72em] leading-none ml-0.5 font-semibold">{exp}</sup>
    </span>
  );
}

// Τετραγωνική ρίζα (<Radical>...</Radical>) — inline SVG + vinculum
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

const PRESET_EQUATIONS = [
  { id: 'eq1', a: 2, b: 3, c: 11, candidates: [1, 2, 3, 4, 5] },
  { id: 'eq2', a: 3, b: -4, c: 11, candidates: [2, 3, 4, 5, 6] },
  { id: 'eq3', a: 4, b: 2, c: 18, candidates: [2, 3, 4, 5, 6] },
];

// Συγκεντρωτικό λεξικό I18N (el / en)
const I18N = {
  el: {
    pageTitle: "Αλγεβρικές Σχέσεις & Εξισώσεις | Α' Γυμνασίου",
    pageDescription:
      "Η έννοια της εξίσωσης, ο άγνωστος x, ο συντελεστής του αγνώστου, η ζυγαριά ισορροπίας και η επαλήθευση λύσης με διαδραστικά εργαστήρια για την Α' Γυμνασίου.",
    backText: "Α' Γυμνασίου",
    exercisesBtn: "ΑΣΚΗΣΕΙΣ",
    chapterBadge: "Α' ΓΥΜΝΑΣΙΟΥ • ΚΕΦΑΛΑΙΟ 27 • ΘΕΩΡΙΑ & ΕΡΓΑΣΤΗΡΙΑ",
    mainTitle: "Αλγεβρικές Σχέσεις & Η Έννοια της Εξίσωσης",
    mainSubtitle:
      "Μαθαίνουμε τι είναι μια εξίσωση, πώς ορίζεται ο άγνωστος x και ο συντελεστής του, πώς λειτουργεί η ζυγαριά ισορροπίας και πώς ελέγχουμε αν ένας αριθμός είναι λύση.",
    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Α' Γυμνασίου",
    breadcrumbCurrent: "Αλγεβρικές Σχέσεις & Εξισώσεις",

    // Section 1
    sec1Title: "Τι Είναι η Εξίσωση;",
    sec1DefPrefix: "ονομάζεται μια",
    sec1DefEquality: "ισότητα δύο παραστάσεων",
    sec1DefRest: "(1ο μέλος ＝ 2ο μέλος) που περιέχει τουλάχιστον ένα γράμμα, το οποίο ονομάζεται",
    sec1UnknownWord: "άγνωστος",
    sec1Term1: "1ο Μέλος:",
    sec1Term1Desc: "Η παράσταση αριστερά από το σύμβολο του ίσον (π.χ. 2 · x ＋ 3).",
    sec1Term2: "2ο Μέλος:",
    sec1Term2Desc: "Η παράσταση δεξιά από το σύμβολο του ίσον (π.χ. 11).",
    sec1Term3: "Άγνωστος (x):",
    sec1Term3Desc: "Ο αριθμός του οποίου την τιμή αναζητούμε ώστε να αληθεύει η ισότητα.",
    sec1Term4: "Συντελεστής του Αγνώστου:",
    sec1Term4Desc: "Ο αριθμός που πολλαπλασιάζει τον άγνωστο x (στην παράσταση 2 · x ο συντελεστής είναι το 2).",

    // Callout / Solution definition
    calloutTitle: "ΛΥΣΗ (Η ΡΙΖΑ) ΤΗΣ ΕΞΙΣΩΣΗΣ",
    calloutDesc: "μιας εξίσωσης ονομάζεται ο αριθμός που, όταν μπει στη θέση του αγνώστου,",
    calloutVerify: "επαληθεύει την ισότητα",
    calloutVerifyRest: "(κάνει το 1ο μέλος ίσο με το 2ο μέλος).",
    calloutCheckTitle: "Έλεγχος για την εξίσωση 2 · x ＋ 3 ＝ 11:",
    calloutCheckFailPrefix: "Αν δοκιμάσουμε x ＝ 3:",
    calloutCheckFailRest: "≠ 11 (το 3",
    calloutNotWord: "δεν",
    calloutCheckFailSuffix: "είναι λύση).",
    calloutCheckPassPrefix: "Αν δοκιμάσουμε x ＝ 4:",
    calloutCheckPassRest: "＝ 11 (το 4",
    calloutIsRootWord: "είναι η λύση",
    calloutCheckPassSuffix: "!).",

    // Section 2 - Lab 1 (Balance Scale)
    sec2Title: "Η Εξίσωση ως Ζυγαριά σε Ισορροπία",
    sec2Desc:
      "Μπορούμε να φανταστούμε μια εξίσωση σαν μια ζυγαριά δύο δίσκων. Το σύμβολο του ίσον (＝) σημαίνει ότι ο αριστερός και ο δεξιός δίσκος έχουν ακριβώς το ίδιο βάρος.",
    lab1Heading: "Εργαστήριο 1: Διαδραστική Ζυγαριά Ισορροπίας",
    challengeBtn: "Τυχαία Άσκηση Ισορροπίας",
    boxesLabel: "ΚΟΥΤΙΑ x (ΣΥΝΤΕΛΕΣΤΗΣ α)",
    boxSingular: "κουτί",
    boxPlural: "κουτιά",
    ballsLeftLabel: "ΜΠΑΛΕΣ ΑΡΙΣΤΕΡΑ (β)",
    ballsRightLabel: "ΜΠΑΛΕΣ ΔΕΞΙΑ (γ)",
    tryXLabel: "ΔΟΚΙΜΗ x (ΜΠΑΛΕΣ/ΚΟΥΤΙ)",
    legendBox: "Κουτί x",
    legendBallsLeft: "Μπάλες β",
    legendBallsRight: "Μπάλες γ",
    scaleStatusTitle: "ΚΑΤΑΣΤΑΣΗ ΖΥΓΑΡΙΑΣ",
    balancedStatus: "ΙΣΟΡΡΟΠΙΑ",
    unbalancedStatus: "ΑΝΙΣΟΡΡΟΠΙΑ",
    ballsUnit: "μπάλες",
    eqLabel: "Εξίσωση:",
    testAttemptPrefix: "Δοκιμή τιμής",
    leftPanLabel: "Αριστερός δίσκος:",
    rightPanLabel: "Δεξιός δίσκος:",
    balancedSuccessMsg: (xVal) =>
      `Η ζυγαριά ισορροπεί απόλυτα! Ο αριθμός x ＝ ${xVal} είναι λύση της εξίσωσης.`,
    unbalancedFailMsg: (leftWeight, rightWeight, xVal) =>
      `Η ζυγαριά δεν ισορροπεί (${
        leftWeight > rightWeight ? 'βαρύτερος ο αριστερός δίσκος' : 'βαρύτερος ο δεξιός δίσκος'
      }). Ο αριθμός x ＝ ${xVal} δεν είναι λύση.`,
    scaleSvgAria: "Διαδραστική ζυγαριά ισορροπίας για την αναπαράσταση γραμμικής εξίσωσης με κουτιά x και μπάλες",
    svgLeftPanText: "ΑΡΙΣΤΕΡΟΣ ΔΙΣΚΟΣ",
    svgRightPanText: "ΔΕΞΙΟΣ ΔΙΣΚΟΣ",
    svgPivotText: "ΙΣΟΝ (＝)",

    // Section 3 - Lab 2 (Root Detector & Equality Comparator)
    sec3Title: "Ανιχνευτής Ρίζας & Έλεγχος Ισότητας",
    sec3Desc:
      "Σε αντίθεση με τη ζυγαριά, εδώ ελέγχουμε αλγεβρικά αν μια επιλεγμένη τιμή του x καθιστά το 1ο μέλος ίσο με το 2ο μέλος.",
    lab2Heading: "Εργαστήριο 2: Εργαστήριο Ελέγχου Ρίζας (Δοκιμή Υποψήφιων Τιμών x)",
    presetLabel: "ΕΠΙΛΟΓΗ ΕΞΙΣΩΣΗΣ",
    presetNames: ["Εξίσωση 1", "Εξίσωση 2", "Εξίσωση 3"],
    quickCandidatesLabel: "ΓΡΗΓΟΡΗ ΔΟΚΙΜΗ ΤΙΜΩΝ x",
    coeffLabel: "ΣΥΝΤΕΛΕΣΤΗΣ (α)",
    constLabel: "ΣΤΑΘΕΡΟΣ (β)",
    side2Label: "2Ο ΜΕΛΟΣ (γ)",
    testXLabel: "ΤΙΜΗ x",
    verifyTesterTitle: "ΕΛΕΓΧΟΣ ΑΝΤΙΚΑΤΑΣΤΑΣΗΣ",
    verifiedStatus: "ΙΣΟΤΗΤΑ ΑΛΗΘΗΣ",
    notVerifiedStatus: "ΙΣΟΤΗΤΑ ΨΕΥΔΗΣ",
    side1Label: "1ο μέλος",
    side2ResultLabel: "2ο μέλος",
    verifySuccessMsg: (eqC, userX) =>
      `Το x ＝ ${userX} επαληθεύει την εξίσωση, αφού και τα δύο μέλη ισούνται με ${eqC}.`,
    verifyFailMsg: (leftSideVal, eqC, userX) =>
      `Το x ＝ ${userX} δεν είναι λύση, γιατί το 1ο μέλος δίνει ${leftSideVal} ενώ το 2ο μέλος είναι ${eqC}.`,
    comparatorSvgAria: "Διάγραμμα σύγκρισης του 1ου μέλους και του 2ου μέλους για τη δοκιμαστική τιμή x",
    svgSide1Box: "1ο ΜΕΛΟΣ",
    svgSide2Box: "2ο ΜΕΛΟΣ",

    // Summary Table
    tableTitle: "Συνοπτικός Πίνακας Βασικών Εννοιών",
    thConcept: "Έννοια",
    thExample: "Παράδειγμα",
    thRole: "Ρόλος στην Εξίσωση",
    rows: [
      {
        concept: "Άγνωστος (x)",
        example: "x",
        role: "Παριστάνει τον άγνωστο αριθμό που αναζητούμε.",
      },
      {
        concept: "Συντελεστής",
        example: "2",
        role: "Δείχνει πόσες φορές πολλαπλασιάζεται ο άγνωστος (2 · x).",
      },
      {
        concept: "Λύση / Ρίζα",
        example: "x ＝ 4",
        role: "Η τιμή του x που κάνει το 1ο μέλος ίσο με το 2ο μέλος.",
      },
    ],
  },
  en: {
    pageTitle: "Algebraic Relationships & Equations | Grade 7 Math",
    pageDescription:
      "Understand equations, the unknown x, coefficients, balance scales, and solution verification with interactive Grade 7 math labs.",
    backText: "Grade 7 Math",
    exercisesBtn: "EXERCISES",
    chapterBadge: "GRADE 7 • CHAPTER 27 • THEORY & LABS",
    mainTitle: "Algebraic Relationships & The Concept of an Equation",
    mainSubtitle:
      "Learn what an equation is, how the unknown x and its coefficient work, how balance scales model equality, and how to test candidate solutions.",
    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 7 Math",
    breadcrumbCurrent: "Algebraic Relationships & Equations",

    // Section 1
    sec1Title: "What Is an Equation?",
    sec1DefPrefix: "is a statement that",
    sec1DefEquality: "two expressions are equal",
    sec1DefRest: "(Left-Hand Side ＝ Right-Hand Side) containing at least one variable letter, called the",
    sec1UnknownWord: "unknown",
    sec1Term1: "Left-Hand Side (LHS):",
    sec1Term1Desc: "The expression to the left of the equals sign (e.g. 2 · x ＋ 3).",
    sec1Term2: "Right-Hand Side (RHS):",
    sec1Term2Desc: "The expression to the right of the equals sign (e.g. 11).",
    sec1Term3: "Unknown (x):",
    sec1Term3Desc: "The number whose value we want to find so the equality holds.",
    sec1Term4: "Coefficient of the Unknown:",
    sec1Term4Desc: "The number multiplying the unknown x (in 2 · x the coefficient is 2).",

    // Callout / Solution definition
    calloutTitle: "SOLUTION (OR ROOT) OF AN EQUATION",
    calloutDesc: "of an equation is the number that, when substituted for the unknown,",
    calloutVerify: "satisfies the equality",
    calloutVerifyRest: "(makes the Left-Hand Side equal to the Right-Hand Side).",
    calloutCheckTitle: "Check on the equation 2 · x ＋ 3 ＝ 11:",
    calloutCheckFailPrefix: "Try x ＝ 3:",
    calloutCheckFailRest: "≠ 11 (3 is",
    calloutNotWord: "not",
    calloutCheckFailSuffix: "a solution).",
    calloutCheckPassPrefix: "Try x ＝ 4:",
    calloutCheckPassRest: "＝ 11 (4",
    calloutIsRootWord: "is the solution",
    calloutCheckPassSuffix: "!).",

    // Section 2 - Lab 1 (Balance Scale)
    sec2Title: "An Equation as a Balanced Scale",
    sec2Desc:
      "You can picture an equation like a two-pan scale. The equals sign (＝) means the left pan and the right pan weigh the exact same amount.",
    lab1Heading: "Lab 1: Interactive Balance Scale",
    challengeBtn: "Random Balance Challenge",
    boxesLabel: "BOXES x (COEFFICIENT a)",
    boxSingular: "box",
    boxPlural: "boxes",
    ballsLeftLabel: "BALLS ON LEFT (b)",
    ballsRightLabel: "BALLS ON RIGHT (c)",
    tryXLabel: "TEST x (BALLS/BOX)",
    legendBox: "Box x",
    legendBallsLeft: "Balls b",
    legendBallsRight: "Balls c",
    scaleStatusTitle: "SCALE STATUS",
    balancedStatus: "BALANCED",
    unbalancedStatus: "UNBALANCED",
    ballsUnit: "balls",
    eqLabel: "Equation:",
    testAttemptPrefix: "Testing value",
    leftPanLabel: "Left pan:",
    rightPanLabel: "Right pan:",
    balancedSuccessMsg: (xVal) =>
      `The scale is balanced! The value x ＝ ${xVal} is a solution to the equation.`,
    unbalancedFailMsg: (leftWeight, rightWeight, xVal) =>
      `The scale is out of balance (${
        leftWeight > rightWeight ? 'left pan is heavier' : 'right pan is heavier'
      }). The value x ＝ ${xVal} is not a solution.`,
    scaleSvgAria: "Interactive balance scale showing boxes x and balls for a linear equation",
    svgLeftPanText: "LEFT PAN",
    svgRightPanText: "RIGHT PAN",
    svgPivotText: "EQUALS (＝)",

    // Section 3 - Lab 2 (Root Detector & Equality Comparator)
    sec3Title: "Root Detector & Equality Check",
    sec3Desc:
      "Unlike the scale model, here you test candidate values of x algebraically to see whether the Left-Hand Side equals the Right-Hand Side.",
    lab2Heading: "Lab 2: Root Verification Workbench (Test Candidate Values of x)",
    presetLabel: "PRESET EQUATION",
    presetNames: ["Equation 1", "Equation 2", "Equation 3"],
    quickCandidatesLabel: "QUICK TEST VALUES FOR x",
    coeffLabel: "COEFFICIENT (a)",
    constLabel: "CONSTANT (b)",
    side2Label: "RHS VALUE (c)",
    testXLabel: "TEST x",
    verifyTesterTitle: "SUBSTITUTION CHECK",
    verifiedStatus: "EQUALITY TRUE",
    notVerifiedStatus: "EQUALITY FALSE",
    side1Label: "LHS",
    side2ResultLabel: "RHS",
    verifySuccessMsg: (eqC, userX) =>
      `x ＝ ${userX} solves the equation because both sides equal ${eqC}.`,
    verifyFailMsg: (leftSideVal, eqC, userX) =>
      `x ＝ ${userX} is not a solution because LHS equals ${leftSideVal} while RHS is ${eqC}.`,
    comparatorSvgAria: "Comparison diagram contrasting Left-Hand Side and Right-Hand Side for the selected value of x",
    svgSide1Box: "LEFT SIDE",
    svgSide2Box: "RIGHT SIDE",

    // Summary Table
    tableTitle: "Summary of Key Terms",
    thConcept: "Term",
    thExample: "Example",
    thRole: "Role in the Equation",
    rows: [
      {
        concept: "Unknown (x)",
        example: "x",
        role: "Represents the unknown number we are solving for.",
      },
      {
        concept: "Coefficient",
        example: "2",
        role: "Shows how many times the unknown is multiplied (2 · x).",
      },
      {
        concept: "Solution / Root",
        example: "x ＝ 4",
        role: "The value of x that makes the Left-Hand Side equal the Right-Hand Side.",
      },
    ],
  },
};

export default function AlgebrikesSxeseisTheoria() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];
  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';

  const formatNumber = (num) => {
    if (num === undefined || num === null || isNaN(num)) return '0';
    return Number(num).toLocaleString(isEn ? 'en-US' : 'el-GR');
  };

  // Lab 1 state: Balance Scale (a * x + b = c)
  const [scaleCoeffA, setScaleCoeffA] = useState(2);
  const [scaleConstB, setScaleConstB] = useState(3);
  const [scaleTargetC, setScaleTargetC] = useState(11);
  const [scaleTestX, setScaleTestX] = useState(4);

  // Lab 2 state: Root Detector & Equality Comparator
  const [activePresetId, setActivePresetId] = useState('eq1');
  const [eqA, setEqA] = useState(2);
  const [eqB, setEqB] = useState(3);
  const [eqC, setEqC] = useState(11);
  const [userX, setUserX] = useState(4);

  const activePreset = useMemo(
    () => PRESET_EQUATIONS.find((item) => item.id === activePresetId) || PRESET_EQUATIONS[0],
    [activePresetId]
  );

  const handleStep = (setter, delta, min, max, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setter((prev) => Math.max(min, Math.min(max, prev + delta)));
  };

  const applyPreset = (preset) => {
    setActivePresetId(preset.id);
    setEqA(preset.a);
    setEqB(preset.b);
    setEqC(preset.c);
    setUserX(preset.candidates[0]);
  };

  const generateRandomBalanceChallenge = () => {
    const a = Math.floor(Math.random() * 3) + 2; // 2..4
    const xSol = Math.floor(Math.random() * 5) + 2; // 2..6
    const b = Math.floor(Math.random() * 5) + 1; // 1..5
    const c = a * xSol + b;
    setScaleCoeffA(a);
    setScaleConstB(b);
    setScaleTargetC(c);
    setScaleTestX(Math.max(1, xSol - 1));
  };

  // Lab 1 calculations
  const leftWeight = useMemo(
    () => scaleCoeffA * scaleTestX + scaleConstB,
    [scaleCoeffA, scaleTestX, scaleConstB]
  );
  const rightWeight = scaleTargetC;
  const isBalanced = leftWeight === rightWeight;
  const tiltAngle = useMemo(() => {
    if (leftWeight === rightWeight) return 0;
    const diff = leftWeight - rightWeight;
    return Math.max(-10, Math.min(10, diff * 1.4));
  }, [leftWeight, rightWeight]);

  // Lab 2 calculations
  const leftSideVal = useMemo(() => eqA * userX + eqB, [eqA, userX, eqB]);
  const isRootCorrect = leftSideVal === eqC;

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
          item: `${baseUrl}/a-gymnasiou/31-algebrikes-sxeseis`,
        },
      ],
    };

    const learningResource = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'LearningResource',
          '@id': `${baseUrl}/a-gymnasiou/31-algebrikes-sxeseis#learning-resource`,
          name: extractPlainText(t.mainTitle),
          description: extractPlainText(t.pageDescription),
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

    return JSON.stringify(learningResource);
  }, [baseUrl, isEn, locale, t]);

  return (
    <Layout
      title={t.pageTitle}
      description={t.pageDescription}
      backUrl="/a-gymnasiou"
      backText={t.backText}
      showAds={true}
      actionButton={
        <Link
          href="/a-gymnasiou/31-algebrikes-sxeseis-ask"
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

        {/* 1. ΤΙ ΕΙΝΑΙ Η ΕΞΙΣΩΣΗ */}
        <section className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 shadow-sm border border-slate-200/80 space-y-6 min-w-0">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900 flex items-center gap-3 break-words [overflow-wrap:anywhere]">
              <span className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 text-indigo-600 font-extrabold text-base sm:text-lg shrink-0">
                1
              </span>
              <span>{t.sec1Title}</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 text-slate-700 text-xs sm:text-sm md:text-base leading-relaxed min-w-0">
            <div className="space-y-4 min-w-0">
              <p className="break-words [overflow-wrap:anywhere]">
                <strong>{isEn ? 'Equation' : 'Εξίσωση'}</strong> {t.sec1DefPrefix}{' '}
                <strong>{t.sec1DefEquality}</strong> {t.sec1DefRest}{' '}
                <strong>{t.sec1UnknownWord}</strong>.
              </p>
              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-950 font-black text-center text-lg sm:text-2xl font-mono shadow-sm flex flex-wrap items-center justify-center gap-1.5 w-full min-w-0">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">2 · x ＋ 3</span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">＝ 11</span>
              </div>
              <ul className="list-disc list-inside space-y-2 text-xs sm:text-sm text-slate-600">
                <li className="break-words [overflow-wrap:anywhere]">
                  <strong>{t.sec1Term1}</strong> {t.sec1Term1Desc}
                </li>
                <li className="break-words [overflow-wrap:anywhere]">
                  <strong>{t.sec1Term2}</strong> {t.sec1Term2Desc}
                </li>
                <li className="break-words [overflow-wrap:anywhere]">
                  <strong>{t.sec1Term3}</strong> {t.sec1Term3Desc}
                </li>
                <li className="break-words [overflow-wrap:anywhere]">
                  <strong>{t.sec1Term4}</strong> {t.sec1Term4Desc}
                </li>
              </ul>
            </div>

            {/* Λύση / Ρίζα της Εξίσωσης */}
            <div className="bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200 space-y-3 min-w-0">
              <div className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                {toCleanUppercase(t.calloutTitle)}
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">
                <strong>{isEn ? 'Solution (or Root)' : 'Λύση (ή ρίζα)'}</strong> {t.calloutDesc}{' '}
                <strong>{t.calloutVerify}</strong> {t.calloutVerifyRest}
              </p>
              <div className="p-3 bg-white rounded-xl border border-slate-200 font-mono text-xs sm:text-sm space-y-2 break-words [overflow-wrap:anywhere]">
                <div className="text-indigo-950 font-bold font-sans">
                  {t.calloutCheckTitle}
                </div>
                <div className="text-slate-600 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">{t.calloutCheckFailPrefix}</span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">2 · 3 ＋ 3 ＝ 9</span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    {t.calloutCheckFailRest} <strong>{t.calloutNotWord}</strong> {t.calloutCheckFailSuffix}
                  </span>
                </div>
                <div className="text-emerald-700 font-bold flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">{t.calloutCheckPassPrefix}</span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">2 · 4 ＋ 3 ＝ 11</span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    {t.calloutCheckPassRest} <strong>{t.calloutIsRootWord}</strong>{t.calloutCheckPassSuffix}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Η ΖΥΓΑΡΙΑ ΙΣΟΡΡΟΠΙΑΣ & ΕΡΓΑΣΤΗΡΙΟ 1 */}
        <section className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 shadow-sm border border-slate-200/80 space-y-8 min-w-0">
          <div className="border-b border-slate-100 pb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900 flex items-center gap-3 break-words [overflow-wrap:anywhere]">
              <span className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 text-indigo-600 font-extrabold text-base sm:text-lg shrink-0">
                2
              </span>
              <span>{t.sec2Title}</span>
            </h2>
            <button
              type="button"
              onClick={generateRandomBalanceChallenge}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-bold text-xs sm:text-sm transition-all shadow-sm"
            >
              {t.challengeBtn}
            </button>
          </div>

          <p className="text-slate-700 text-xs sm:text-sm md:text-base leading-relaxed break-words [overflow-wrap:anywhere]">
            {t.sec2Desc}
          </p>

          {/* ΕΡΓΑΣΤΗΡΙΟ 1: ΔΙΑΔΡΑΣΤΙΚΗ ΖΥΓΑΡΙΑ */}
          <div className="pt-2 space-y-5 min-w-0">
            <h3 className="text-sm sm:text-base md:text-lg font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
              {t.lab1Heading}
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start min-w-0">
              {/* Χειριστήρια Steppers (5 cols) */}
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
                <div className="space-y-1 min-w-0">
                  <label className="text-[10px] font-bold text-indigo-900 uppercase block break-words [overflow-wrap:anywhere]">
                    {toCleanUppercase(t.boxesLabel)}
                  </label>
                  <div className="grid grid-cols-[30px_1fr_30px] items-center h-9 w-full gap-1">
                    <button
                      type="button"
                      onClick={(e) => handleStep(setScaleCoeffA, -1, 1, 5, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                    >
                      －
                    </button>
                    <div className="h-full flex items-center justify-center bg-indigo-50 rounded-lg border border-indigo-200 font-bold text-xs font-mono text-indigo-950 px-1 text-center whitespace-nowrap">
                      {scaleCoeffA} {scaleCoeffA === 1 ? t.boxSingular : t.boxPlural}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleStep(setScaleCoeffA, 1, 1, 5, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                    >
                      ＋
                    </button>
                  </div>
                </div>

                <div className="space-y-1 min-w-0">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block break-words [overflow-wrap:anywhere]">
                    {toCleanUppercase(t.ballsLeftLabel)}
                  </label>
                  <div className="grid grid-cols-[30px_1fr_30px] items-center h-9 w-full gap-1">
                    <button
                      type="button"
                      onClick={(e) => handleStep(setScaleConstB, -1, 0, 10, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                    >
                      －
                    </button>
                    <div className="h-full flex items-center justify-center bg-white rounded-lg border border-slate-200 font-bold text-xs font-mono text-slate-800 px-1 text-center whitespace-nowrap">
                      ＋{formatNumber(scaleConstB)} {t.ballsUnit}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleStep(setScaleConstB, 1, 0, 10, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                    >
                      ＋
                    </button>
                  </div>
                </div>

                <div className="space-y-1 min-w-0">
                  <label className="text-[10px] font-bold text-amber-700 uppercase block break-words [overflow-wrap:anywhere]">
                    {toCleanUppercase(t.ballsRightLabel)}
                  </label>
                  <div className="grid grid-cols-[30px_1fr_30px] items-center h-9 w-full gap-1">
                    <button
                      type="button"
                      onClick={(e) => handleStep(setScaleTargetC, -1, 1, 25, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                    >
                      －
                    </button>
                    <div className="h-full flex items-center justify-center bg-amber-50 rounded-lg border border-amber-200 font-bold text-xs font-mono text-amber-950 px-1 text-center whitespace-nowrap">
                      {formatNumber(scaleTargetC)} {t.ballsUnit}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleStep(setScaleTargetC, 1, 1, 25, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                    >
                      ＋
                    </button>
                  </div>
                </div>

                <div className="space-y-1 min-w-0">
                  <label className="text-[10px] font-bold text-sky-700 uppercase block break-words [overflow-wrap:anywhere]">
                    {toCleanUppercase(t.tryXLabel)}
                  </label>
                  <div className="grid grid-cols-[30px_1fr_30px] items-center h-9 w-full gap-1">
                    <button
                      type="button"
                      onClick={(e) => handleStep(setScaleTestX, -1, 0, 15, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                    >
                      －
                    </button>
                    <div className="h-full flex items-center justify-center bg-sky-50 rounded-lg border border-sky-200 font-bold text-xs font-mono text-sky-950 px-1 text-center whitespace-nowrap">
                      x ＝ {formatNumber(scaleTestX)}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleStep(setScaleTestX, 1, 0, 15, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                    >
                      ＋
                    </button>
                  </div>
                </div>

                {/* Υπόμνημα */}
                <div className="sm:col-span-2 pt-2 border-t border-slate-200 grid grid-cols-3 gap-1.5 text-[10px] font-bold text-center">
                  <div className="p-1.5 rounded bg-sky-100 text-sky-900 border border-sky-200 break-words [overflow-wrap:anywhere]">
                    {t.legendBox}: {formatNumber(scaleTestX)}
                  </div>
                  <div className="p-1.5 rounded bg-indigo-100 text-indigo-900 border border-indigo-200 break-words [overflow-wrap:anywhere]">
                    {t.legendBallsLeft}: {formatNumber(scaleConstB)}
                  </div>
                  <div className="p-1.5 rounded bg-amber-100 text-amber-900 border border-amber-200 break-words [overflow-wrap:anywhere]">
                    {t.legendBallsRight}: {formatNumber(scaleTargetC)}
                  </div>
                </div>
              </div>

              {/* Οπτική Ζυγαριά σε SVG (7 cols) */}
              <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-slate-900 text-white space-y-4 shadow-md font-mono min-w-0">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-[10px] sm:text-xs uppercase tracking-wider text-indigo-300 font-bold font-sans">
                    {toCleanUppercase(t.scaleStatusTitle)}
                  </span>
                  <span
                    className={`px-2.5 sm:px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border font-sans ${
                      isBalanced
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                        : 'bg-rose-500/20 text-rose-300 border-rose-400/30'
                    }`}
                  >
                    {toCleanUppercase(isBalanced ? t.balancedStatus : t.unbalancedStatus)}
                  </span>
                </div>

                <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-2 sm:p-3 flex justify-center items-center">
                  <svg
                    viewBox="0 0 740 400"
                    role="img"
                    aria-label={t.scaleSvgAria}
                    className="w-full max-w-[680px] h-auto mx-auto block select-none"
                    preserveAspectRatio="xMidYMid meet"
                  >
                    {/* Βάση & Κολόνα */}
                    <rect x="310" y="360" width="120" height="20" rx="6" fill="#334155" />
                    <polygon points="370,160 340,360 400,360" fill="#475569" stroke="#1e293b" strokeWidth="2" />
                    <circle cx="370" cy="160" r="12" fill="#f59e0b" />
                    <text x="370" y="138" fill="#cbd5e1" fontSize="11" fontWeight="bold" textAnchor="middle">
                      {t.svgPivotText}
                    </text>

                    {/* Κινούμενο σύστημα ζυγού */}
                    <g transform={`rotate(${tiltAngle} 370 160)`} className="transition-transform duration-300">
                      <line x1="140" y1="160" x2="600" y2="160" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />

                      {/* Αριστερός δίσκος */}
                      <g transform="translate(140, 160)">
                        <line x1="0" y1="0" x2="-120" y2="140" stroke="#64748b" strokeWidth="2.5" />
                        <line x1="0" y1="0" x2="120" y2="140" stroke="#64748b" strokeWidth="2.5" />
                        <ellipse cx="0" cy="140" rx="130" ry="22" fill="#1e293b" stroke="#38bdf8" strokeWidth="3" />

                        <g transform="translate(-115, 80)">
                          {Array.from({ length: scaleCoeffA }).map((_, boxIdx) => {
                            const bX = boxIdx * 38;
                            return (
                              <g key={`box-${boxIdx}`}>
                                <rect
                                  x={bX}
                                  y="0"
                                  width="34"
                                  height="55"
                                  rx="4"
                                  fill="#0c4a6e"
                                  stroke="#38bdf8"
                                  strokeWidth="1.5"
                                />
                                <text x={bX + 17} y="13" fill="#38bdf8" fontSize="11" fontWeight="bold" textAnchor="middle">
                                  x
                                </text>
                                {Array.from({ length: Math.min(scaleTestX, 15) }).map((_, bIdx) => (
                                  <circle
                                    key={`bb-${boxIdx}-${bIdx}`}
                                    cx={bX + 7 + (bIdx % 3) * 10}
                                    cy={48 - Math.floor(bIdx / 3) * 8}
                                    r="3.5"
                                    fill="#7dd3fc"
                                  />
                                ))}
                              </g>
                            );
                          })}
                        </g>

                        <g transform={`translate(${-115 + scaleCoeffA * 38 + 10}, 132)`}>
                          {Array.from({ length: scaleConstB }).map((_, bIdx) => (
                            <circle
                              key={`const-b-${bIdx}`}
                              cx={(bIdx % 3) * 14}
                              cy={-6 - Math.floor(bIdx / 3) * 14}
                              r="6"
                              fill="#818cf8"
                              stroke="#c7d2fe"
                              strokeWidth="1"
                            />
                          ))}
                        </g>

                        <text x="0" y="180" fill="#38bdf8" fontSize="12" fontWeight="bold" textAnchor="middle">
                          {t.svgLeftPanText}: {formatNumber(leftWeight)} {t.ballsUnit}
                        </text>
                      </g>

                      {/* Δεξιός δίσκος */}
                      <g transform="translate(600, 160)">
                        <line x1="0" y1="0" x2="-120" y2="140" stroke="#64748b" strokeWidth="2.5" />
                        <line x1="0" y1="0" x2="120" y2="140" stroke="#64748b" strokeWidth="2.5" />
                        <ellipse cx="0" cy="140" rx="130" ry="22" fill="#1e293b" stroke="#f59e0b" strokeWidth="3" />

                        <g transform="translate(-42, 132)">
                          {Array.from({ length: Math.min(scaleTargetC, 25) }).map((_, bIdx) => {
                            const col = bIdx % 7;
                            const row = Math.floor(bIdx / 7);
                            return (
                              <circle
                                key={`target-c-${bIdx}`}
                                cx={col * 14}
                                cy={-6 - row * 14}
                                r="6"
                                fill="#f59e0b"
                                stroke="#fde68a"
                                strokeWidth="1"
                              />
                            );
                          })}
                        </g>

                        <text x="0" y="180" fill="#f59e0b" fontSize="12" fontWeight="bold" textAnchor="middle">
                          {t.svgRightPanText}: {formatNumber(rightWeight)} {t.ballsUnit}
                        </text>
                      </g>
                    </g>
                  </svg>
                </div>

                {/* Επεξήγηση αποτελέσματος */}
                <div className="p-3 sm:p-3.5 bg-white/10 rounded-xl border border-white/10 text-xs sm:text-sm font-sans space-y-2 text-slate-200 break-words [overflow-wrap:anywhere]">
                  <div className="font-mono text-sm sm:text-base font-bold text-amber-300 flex flex-wrap items-center gap-1.5">
                    <span className="font-sans">{t.eqLabel}</span>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      {scaleCoeffA} · x ＋ {scaleConstB} ＝ {scaleTargetC}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <span>{t.testAttemptPrefix}</span>
                      <strong>x ＝ {formatNumber(scaleTestX)}</strong>
                    </div>
                    <div className="font-mono text-xs sm:text-sm flex flex-wrap items-center gap-1.5">
                      <span className="font-sans text-slate-300">{t.leftPanLabel}</span>
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        {scaleCoeffA} · {scaleTestX} ＋ {scaleConstB} ＝ <strong>{formatNumber(leftWeight)}</strong>
                      </span>
                    </div>
                    <div className="font-mono text-xs sm:text-sm flex flex-wrap items-center gap-1.5">
                      <span className="font-sans text-slate-300">{t.rightPanLabel}</span>
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <strong>{formatNumber(rightWeight)}</strong>
                      </span>
                    </div>
                  </div>
                  <div
                    className={
                      isBalanced
                        ? 'text-emerald-400 font-bold pt-1 break-words [overflow-wrap:anywhere]'
                        : 'text-rose-400 font-bold pt-1 break-words [overflow-wrap:anywhere]'
                    }
                  >
                    {isBalanced
                      ? t.balancedSuccessMsg(scaleTestX)
                      : t.unbalancedFailMsg(leftWeight, rightWeight, scaleTestX)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. ΑΝΙΧΝΕΥΤΗΣ ΡΙΖΑΣ & ΕΛΕΓΧΟΣ ΙΣΟΤΗΤΑΣ (ΕΡΓΑΣΤΗΡΙΟ 2) */}
        <section className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 shadow-sm border border-slate-200/80 space-y-6 min-w-0">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900 flex items-center gap-3 break-words [overflow-wrap:anywhere]">
              <span className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 text-indigo-600 font-extrabold text-base sm:text-lg shrink-0">
                3
              </span>
              <span>{t.sec3Title}</span>
            </h2>
          </div>

          <p className="text-slate-700 text-xs sm:text-sm md:text-base leading-relaxed break-words [overflow-wrap:anywhere]">
            {t.sec3Desc}
          </p>

          <h3 className="text-sm sm:text-base md:text-lg font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
            {t.lab2Heading}
          </h3>

          {/* Επιλογή Έτοιμης Εξίσωσης & Γρήγορων Τιμών x */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 min-w-0">
            <div className="space-y-1.5 min-w-0">
              <div className="text-[10px] font-bold uppercase text-indigo-900 tracking-wider">
                {toCleanUppercase(t.presetLabel)}
              </div>
              <div className="flex flex-wrap gap-2">
                {PRESET_EQUATIONS.map((preset, idx) => {
                  const active = preset.id === activePresetId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        active
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {t.presetNames[idx]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5 min-w-0">
              <div className="text-[10px] font-bold uppercase text-sky-800 tracking-wider">
                {toCleanUppercase(t.quickCandidatesLabel)}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activePreset.candidates.map((cand) => {
                  const selected = userX === cand;
                  return (
                    <button
                      key={cand}
                      type="button"
                      onClick={() => setUserX(cand)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all ${
                        selected
                          ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                          : 'bg-white text-slate-800 border-slate-300 hover:bg-sky-50'
                      }`}
                    >
                      x ＝ {cand}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start min-w-0">
            {/* Ρυθμιστές παραμέτρων (5 cols) */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
              <div className="space-y-1 min-w-0">
                <label className="text-[10px] font-bold text-indigo-900 uppercase block break-words [overflow-wrap:anywhere]">
                  {toCleanUppercase(t.coeffLabel)}
                </label>
                <div className="grid grid-cols-[28px_1fr_28px] items-center h-9 w-full gap-1">
                  <button
                    type="button"
                    onClick={(e) => handleStep(setEqA, -1, -6, 6, e)}
                    className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                  >
                    －
                  </button>
                  <div className="h-full flex items-center justify-center bg-white rounded-lg border border-slate-200 font-bold text-xs font-mono text-indigo-950 whitespace-nowrap">
                    {eqA > 0 ? `＋${eqA}` : eqA}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleStep(setEqA, 1, -6, 6, e)}
                    className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                  >
                    ＋
                  </button>
                </div>
              </div>

              <div className="space-y-1 min-w-0">
                <label className="text-[10px] font-bold text-slate-500 uppercase block break-words [overflow-wrap:anywhere]">
                  {toCleanUppercase(t.constLabel)}
                </label>
                <div className="grid grid-cols-[28px_1fr_28px] items-center h-9 w-full gap-1">
                  <button
                    type="button"
                    onClick={(e) => handleStep(setEqB, -1, -15, 15, e)}
                    className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                  >
                    －
                  </button>
                  <div className="h-full flex items-center justify-center bg-white rounded-lg border border-slate-200 font-bold text-xs font-mono text-slate-800 whitespace-nowrap">
                    {eqB > 0 ? `＋${eqB}` : eqB}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleStep(setEqB, 1, -15, 15, e)}
                    className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                  >
                    ＋
                  </button>
                </div>
              </div>

              <div className="space-y-1 min-w-0">
                <label className="text-[10px] font-bold text-amber-700 uppercase block break-words [overflow-wrap:anywhere]">
                  {toCleanUppercase(t.side2Label)}
                </label>
                <div className="grid grid-cols-[28px_1fr_28px] items-center h-9 w-full gap-1">
                  <button
                    type="button"
                    onClick={(e) => handleStep(setEqC, -1, -25, 25, e)}
                    className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                  >
                    －
                  </button>
                  <div className="h-full flex items-center justify-center bg-amber-50 rounded-lg border border-amber-200 font-bold text-xs font-mono text-amber-950 whitespace-nowrap">
                    {eqC > 0 ? `＋${eqC}` : eqC}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleStep(setEqC, 1, -25, 25, e)}
                    className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                  >
                    ＋
                  </button>
                </div>
              </div>

              <div className="space-y-1 min-w-0">
                <label className="text-[10px] font-bold text-sky-700 uppercase block break-words [overflow-wrap:anywhere]">
                  {toCleanUppercase(t.testXLabel)}
                </label>
                <div className="grid grid-cols-[28px_1fr_28px] items-center h-9 w-full gap-1">
                  <button
                    type="button"
                    onClick={(e) => handleStep(setUserX, -1, -15, 15, e)}
                    className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                  >
                    －
                  </button>
                  <div className="h-full flex items-center justify-center bg-sky-50 rounded-lg border border-sky-200 font-bold text-xs font-mono text-sky-950 whitespace-nowrap">
                    x ＝ {userX}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleStep(setUserX, 1, -15, 15, e)}
                    className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                  >
                    ＋
                  </button>
                </div>
              </div>
            </div>

            {/* Οπτικός Συγκριτής Δύο Μελών (7 cols) */}
            <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-slate-900 text-white space-y-4 shadow-md font-mono min-w-0">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-[10px] sm:text-xs uppercase tracking-wider text-indigo-300 font-bold font-sans">
                  {toCleanUppercase(t.verifyTesterTitle)}
                </span>
                <span
                  className={`px-2.5 sm:px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border font-sans ${
                    isRootCorrect
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                      : 'bg-rose-500/20 text-rose-300 border-rose-400/30'
                  }`}
                >
                  {toCleanUppercase(isRootCorrect ? t.verifiedStatus : t.notVerifiedStatus)}
                </span>
              </div>

              {/* Εξίσωση */}
              <div className="p-3.5 bg-white/10 rounded-xl border border-white/10 text-center text-lg sm:text-2xl font-black flex flex-wrap items-center justify-center gap-1.5 w-full min-w-0">
                <span className="text-sky-300 inline-flex items-center gap-1.5 whitespace-nowrap">
                  {eqA} · x {eqB >= 0 ? `＋ ${eqB}` : `－ ${Math.abs(eqB)}`}
                </span>
                <span className="text-amber-400 inline-flex items-center gap-1.5 whitespace-nowrap">
                  ＝ {eqC}
                </span>
              </div>

              {/* SVG Συγκριτής 1ου και 2ου μέλους */}
              <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-2 sm:p-3">
                <svg
                  viewBox="0 0 640 160"
                  role="img"
                  aria-label={t.comparatorSvgAria}
                  className="w-full max-w-[640px] h-auto mx-auto block select-none"
                  preserveAspectRatio="xMidYMid meet"
                >
                  {/* Κάρτα 1ου μέλους */}
                  <rect
                    x="25"
                    y="20"
                    width="240"
                    height="115"
                    rx="14"
                    fill="#1e293b"
                    stroke="#38bdf8"
                    strokeWidth="2.5"
                  />
                  <text x="145" y="45" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="middle">
                    {t.svgSide1Box}
                  </text>
                  <text x="145" y="92" fill="#ffffff" fontSize="26" fontWeight="bold" textAnchor="middle">
                    {leftSideVal}
                  </text>

                  {/* Κεντρικό σύμβολο σύγκρισης */}
                  <circle
                    cx="320"
                    cy="78"
                    r="34"
                    fill={isRootCorrect ? '#064e3b' : '#4c0519'}
                    stroke={isRootCorrect ? '#34d399' : '#fb7185'}
                    strokeWidth="3"
                  />
                  <text
                    x="320"
                    y="87"
                    fill={isRootCorrect ? '#6ee7b7' : '#fda4af'}
                    fontSize="26"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    {isRootCorrect ? '＝' : '≠'}
                  </text>

                  {/* Κάρτα 2ου μέλους */}
                  <rect
                    x="375"
                    y="20"
                    width="240"
                    height="115"
                    rx="14"
                    fill="#1e293b"
                    stroke="#f59e0b"
                    strokeWidth="2.5"
                  />
                  <text x="495" y="45" fill="#fcd34d" fontSize="12" fontWeight="bold" textAnchor="middle">
                    {t.svgSide2Box}
                  </text>
                  <text x="495" y="92" fill="#ffffff" fontSize="26" fontWeight="bold" textAnchor="middle">
                    {eqC}
                  </text>
                </svg>
              </div>

              {/* Αναλυτική αντικατάσταση */}
              <div className="p-3.5 bg-white/5 rounded-xl border border-white/10 text-xs sm:text-sm font-sans space-y-2 text-slate-200 break-words [overflow-wrap:anywhere]">
                <div className="font-mono text-xs sm:text-sm md:text-base text-indigo-200 flex flex-wrap items-center gap-1.5 leading-relaxed">
                  <span className="font-sans">{t.side1Label}</span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    ＝ {eqA} · ({userX}) {eqB >= 0 ? `＋ ${eqB}` : `－ ${Math.abs(eqB)}`}
                  </span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    ＝ <strong>{leftSideVal}</strong>
                  </span>
                </div>
                <div className="font-mono text-xs sm:text-sm md:text-base text-amber-300 flex flex-wrap items-center gap-1.5">
                  <span className="font-sans">{t.side2ResultLabel}</span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    ＝ <strong>{eqC}</strong>
                  </span>
                </div>
              </div>

              <div
                className={`p-3.5 rounded-xl border text-xs sm:text-sm font-sans font-bold break-words [overflow-wrap:anywhere] ${
                  isRootCorrect
                    ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                    : 'bg-rose-500/20 border-rose-400/40 text-rose-300'
                }`}
              >
                {isRootCorrect
                  ? t.verifySuccessMsg(eqC, userX)
                  : t.verifyFailMsg(leftSideVal, eqC, userX)}
              </div>
            </div>
          </div>
        </section>

        {/* 4. ΣΥΝΟΠΤΙΚΟΣ ΠΙΝΑΚΑΣ */}
        <section className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 shadow-sm border border-slate-200/80 space-y-4 min-w-0">
          <h2 className="text-lg sm:text-2xl font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
            {t.tableTitle}
          </h2>
          <div className="w-full min-w-0">
            <table className="w-full table-fixed border-collapse border border-slate-200 text-xs sm:text-sm text-left">
              <thead>
                <tr className="bg-slate-100 text-slate-900">
                  <th className="p-2.5 sm:p-3 border border-slate-200 font-bold break-words [overflow-wrap:anywhere]">
                    {t.thConcept}
                  </th>
                  <th className="p-2.5 sm:p-3 border border-slate-200 font-bold break-words [overflow-wrap:anywhere]">
                    {t.thExample}
                  </th>
                  <th className="p-2.5 sm:p-3 border border-slate-200 font-bold break-words [overflow-wrap:anywhere]">
                    {t.thRole}
                  </th>
                </tr>
              </thead>
              <tbody>
                {t.rows.map((row) => (
                  <tr key={row.concept} className="odd:bg-white even:bg-slate-50/60">
                    <td className="p-2.5 sm:p-3 border border-slate-200 font-semibold text-slate-900 break-words [overflow-wrap:anywhere]">
                      {row.concept}
                    </td>
                    <td className="p-2.5 sm:p-3 border border-slate-200 font-mono text-indigo-900 break-words [overflow-wrap:anywhere]">
                      {row.example}
                    </td>
                    <td className="p-2.5 sm:p-3 border border-slate-200 text-slate-700 break-words [overflow-wrap:anywhere]">
                      {row.role}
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