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

// Συγκεντρωτικό λεξικό I18N (el / en)
const I18N = {
  el: {
    pageTitle: "Ισοδύναμες Εξισώσεις & Επίλυση | Α' Γυμνασίου",
    pageDescription:
      "Ισοδύναμες εξισώσεις, ιδιότητες της ισότητας, κανόνας μεταφοράς όρων και διαδραστικά εργαστήρια επίλυσης και επαλήθευσης για την Α' Γυμνασίου.",
    backText: "Α' Γυμνασίου",
    exercisesBtn: "ΑΣΚΗΣΕΙΣ",
    chapterBadge: "Α' ΓΥΜΝΑΣΙΟΥ • ΚΕΦΑΛΑΙΟ 28 • ΘΕΩΡΙΑ & ΕΡΓΑΣΤΗΡΙΑ",
    mainTitle: "Ισοδύναμες Εξισώσεις & Κανόνες Επίλυσης",
    mainSubtitle:
      "Μαθαίνουμε πότε δύο εξισώσεις είναι ισοδύναμες, πώς εφαρμόζουμε τις ιδιότητες της ισότητας και πώς χρησιμοποιούμε τη μεταφορά όρων για να βρίσκουμε τη λύση.",
    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Α' Γυμνασίου",
    breadcrumbCurrent: "Ισοδύναμες Εξισώσεις & Επίλυση",

    // Section 1
    sec1Title: "Η Έννοια των Ισοδύναμων Εξισώσεων",
    sec1P1Prefix: "Δύο εξισώσεις με τον ίδιο άγνωστο ονομάζονται",
    sec1EquivWord: "ισοδύναμες",
    sec1P1Suffix: "όταν έχουν ακριβώς τις ίδιες λύσεις (ή ρίζες).",
    sec1EgTitle: "Για παράδειγμα, οι παρακάτω εξισώσεις:",
    sec1EgEquivNotePrefix: "είναι όλες",
    sec1EgEquivNoteSuffix: "μεταξύ τους, γιατί καθεμία έχει την ίδια λύση",
    sec1GoalTitle: "ΣΤΟΧΟΣ ΕΠΙΛΥΣΗΣ",
    sec1GoalP1:
      "Ξεκινάμε από μια αρχική εξίσωση και εφαρμόζουμε κανόνες ισότητας ώστε να καταλήξουμε στη μορφή:",
    sec1TargetFormat: "x ＝ (αριθμός)",

    // Section 2
    sec2Title: "Ιδιότητες της Ισότητας & Μεταφορά Όρων",
    rule1Badge: "ΚΑΝΟΝΑΣ 1",
    rule1Title: "Πρόσθεση ή Αφαίρεση του ίδιου Αριθμού",
    rule1P1:
      "Αν προσθέσουμε ή αφαιρέσουμε τον ίδιο αριθμό και στα δύο μέλη μιας εξίσωσης, προκύπτει ισοδύναμη εξίσωση.",
    rule1Condition: "Αν α ＝ β, τότε:",
    rule1FormulaAdd: "α ＋ γ ＝ β ＋ γ",
    rule1And: "και",
    rule1FormulaSub: "α － γ ＝ β － γ",
    rule1Tip:
      "Μεταφορά όρου: Μπορούμε να μεταφέρουμε έναν όρο από το ένα μέλος στο άλλο αλλάζοντας το πρόσημό του.",

    rule2Badge: "ΚΑΝΟΝΑΣ 2",
    rule2Title: "Πολλαπλασιασμός ή Διαίρεση με Μη Μηδενικό Αριθμό",
    rule2P1:
      "Αν πολλαπλασιάσουμε ή διαιρέσουμε και τα δύο μέλη με τον ίδιο αριθμό διάφορο του μηδενός, προκύπτει ισοδύναμη εξίσωση.",
    rule2Condition: "Αν α ＝ β και γ ≠ 0, τότε:",
    rule2Mult: "α · γ ＝ β · γ",
    rule2DivLabel: "και",
    rule2Tip:
      "Απομόνωση του x: Διαιρούμε και τα δύο μέλη με τον συντελεστή του αγνώστου.",

    // Section 3 - Lab 1 (Guided Step-by-Step Property Simulator)
    sec3Title: "Εργαστήριο 1: Εφαρμογή Ιδιοτήτων Ισότητας Βήμα-Βήμα",
    sec3Desc:
      "Ρύθμισε την αρχική εξίσωση και επίλεξε ποια πράξη εφαρμόζεται και στα δύο μέλη ώστε να απομονώσεις τον άγνωστο x.",
    coeffALabel: "ΣΥΝΤΕΛΕΣΤΗΣ (α)",
    constBLabel: "ΣΤΑΘΕΡΟΣ (β)",
    targetCLabel: "2Ο ΜΕΛΟΣ (γ)",
    actionStep1Btn: (bVal) =>
      bVal >= 0 ? `Αφαίρεσε ${bVal} και από τα 2 μέλη` : `Πρόσθεσε ${Math.abs(bVal)} και στα 2 μέλη`,
    actionStep2Btn: (aVal) => `Διαίρεσε και τα 2 μέλη με ${aVal}`,
    resetStepsBtn: "Επαναφορά Βημάτων",
    chainTitle: "ΙΣΟΔΥΝΑΜΕΣ ΜΟΡΦΕΣ ΕΞΙΣΩΣΗΣ",
    step0Label: "Αρχική εξίσωση",
    step1DoneLabel: "Μετά την πράξη στον σταθερό όρο",
    step2DoneLabel: "Τελική ισοδύναμη εξίσωση",
    pendingStepNote: "Επίλεξε την κατάλληλη πράξη για να προχωρήσεις στο επόμενο ισοδύναμο βήμα.",

    // Section 4 - Lab 2 (Visual Term Transposition & Candidate Check)
    sec4Title: "Εργαστήριο 2: Οπτική Μεταφορά Όρου & Έλεγχος Τιμής x",
    sec4Desc:
      "Παρατήρησε στο διάγραμμα πώς μεταφέρεται ο όρος από το 1ο μέλος στο 2ο μέλος και έλεγξε μια τιμή του x.",
    transposeSvgAria: "Διάγραμμα μεταφοράς σταθερού όρου από το 1ο μέλος στο 2ο μέλος εξίσωσης",
    svgLhsTitle: "1ο ΜΕΛΟΣ",
    svgRhsTitle: "2ο ΜΕΛΟΣ",
    svgMovedArrow: "ΜΕΤΑΦΟΡΑ (ΑΛΛΑΓΗ ΠΡΟΣΗΜΟΥ)",
    testXLabel: "ΔΟΚΙΜΗ x",
    checkResultTrue: (xVal, lhs, rhs) =>
      `Για x ＝ ${xVal}, το 1ο μέλος είναι ${lhs} και το 2ο μέλος ${rhs}. Η ισότητα ισχύει!`,
    checkResultFalse: (xVal, lhs, rhs) =>
      `Για x ＝ ${xVal}, το 1ο μέλος δίνει ${lhs} ενώ το 2ο μέλος είναι ${rhs}. Δεν επαληθεύεται.`,

    // Summary Table
    tableTitle: "Σύνοψη Κανόνων Ισοδυναμίας",
    thRule: "Κανόνας / Στάδιο",
    thAction: "Τι Κάνουμε",
    thResult: "Αποτέλεσμα",
    rows: [
      {
        rule: "Ιδιομορφία ίσων μελών",
        action: "Προσθέτουμε ή αφαιρούμε τον ίδιο αριθμό και στα δύο μέλη",
        result: "Διατηρείται η ισοδυναμία",
      },
      {
        rule: "Μεταφορά όρου",
        action: "Μεταφέρουμε όρο στο άλλο μέλος με αντίθετο πρόσημο",
        result: "Μαζεύουμε τους όρους πιο εύκολα",
      },
      {
        rule: "Διαίρεση με συντελεστή",
        action: "Διαιρούμε και τα δύο μέλη με τον συντελεστή του x",
        result: "Μένει μόνο του το x",
      },
    ],
  },
  en: {
    pageTitle: "Equivalent Equations & Solving Rules | Grade 7 Math",
    pageDescription:
      "Equivalent equations, properties of equality, transposing terms, and interactive solving and verification labs for Grade 7 Math.",
    backText: "Grade 7 Math",
    exercisesBtn: "EXERCISES",
    chapterBadge: "GRADE 7 • CHAPTER 28 • THEORY & LABS",
    mainTitle: "Equivalent Equations & Solving Rules",
    mainSubtitle:
      "Learn when equations are equivalent, apply equality properties to both sides, and use term transposition to isolate the unknown.",
    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 7 Math",
    breadcrumbCurrent: "Equivalent Equations & Solving Rules",

    // Section 1
    sec1Title: "The Concept of Equivalent Equations",
    sec1P1Prefix: "Two equations with the same unknown are called",
    sec1EquivWord: "equivalent",
    sec1P1Suffix: "when they have the exact same solutions (or roots).",
    sec1EgTitle: "For example, these equations:",
    sec1EgEquivNotePrefix: "are all",
    sec1EgEquivNoteSuffix: "to one another because each has the solution",
    sec1GoalTitle: "SOLVING GOAL",
    sec1GoalP1:
      "Start from an initial equation and apply equality rules step by step until reaching:",
    sec1TargetFormat: "x ＝ (number)",

    // Section 2
    sec2Title: "Properties of Equality & Transposing Terms",
    rule1Badge: "RULE 1",
    rule1Title: "Adding or Subtracting the Same Number",
    rule1P1:
      "Adding or subtracting the same number on both sides yields an equivalent equation.",
    rule1Condition: "If a ＝ b, then:",
    rule1FormulaAdd: "a ＋ c ＝ b ＋ c",
    rule1And: "and",
    rule1FormulaSub: "a － c ＝ b － c",
    rule1Tip:
      "Transposing a term: Moving a term to the other side reverses its sign.",

    rule2Badge: "RULE 2",
    rule2Title: "Multiplying or Dividing by a Non-Zero Number",
    rule2P1:
      "Multiplying or dividing both sides by the same non-zero number yields an equivalent equation.",
    rule2Condition: "If a ＝ b and c ≠ 0, then:",
    rule2Mult: "a · c ＝ b · c",
    rule2DivLabel: "and",
    rule2Tip:
      "Isolating x: Divide both sides by the coefficient multiplying x.",

    // Section 3 - Lab 1
    sec3Title: "Lab 1: Step-by-Step Equality Property Simulator",
    sec3Desc:
      "Set the equation parameters and apply operations to both sides step by step to isolate x.",
    coeffALabel: "COEFFICIENT (a)",
    constBLabel: "CONSTANT (b)",
    targetCLabel: "RHS VALUE (c)",
    actionStep1Btn: (bVal) =>
      bVal >= 0 ? `Subtract ${bVal} from both sides` : `Add ${Math.abs(bVal)} to both sides`,
    actionStep2Btn: (aVal) => `Divide both sides by ${aVal}`,
    resetStepsBtn: "Reset Steps",
    chainTitle: "EQUIVALENT EQUATIONS CHAIN",
    step0Label: "Initial equation",
    step1DoneLabel: "After handling constant term",
    step2DoneLabel: "Final equivalent equation",
    pendingStepNote: "Choose the next operation to advance the equivalent equation chain.",

    // Section 4 - Lab 2
    sec4Title: "Lab 2: Visual Term Transposition & Value Check",
    sec4Desc:
      "See how the constant term moves across the equals sign and test a candidate value for x.",
    transposeSvgAria: "Diagram showing transposition of a constant term across the equals sign",
    svgLhsTitle: "LEFT SIDE",
    svgRhsTitle: "RIGHT SIDE",
    svgMovedArrow: "TRANSPOSE (FLIP SIGN)",
    testXLabel: "TEST x",
    checkResultTrue: (xVal, lhs, rhs) =>
      `For x ＝ ${xVal}, LHS equals ${lhs} and RHS equals ${rhs}. The equality holds!`,
    checkResultFalse: (xVal, lhs, rhs) =>
      `For x ＝ ${xVal}, LHS gives ${lhs} while RHS is ${rhs}. Equality does not hold.`,

    // Summary Table
    tableTitle: "Summary of Equivalence Rules",
    thRule: "Rule / Stage",
    thAction: "Operation",
    thResult: "Effect",
    rows: [
      {
        rule: "Same operation on both sides",
        action: "Add or subtract the same number to both sides",
        result: "Equivalence is preserved",
      },
      {
        rule: "Term transposition",
        action: "Move a term to the other side with opposite sign",
        result: "Simplifies grouping terms",
      },
      {
        rule: "Dividing by coefficient",
        action: "Divide both sides by the coefficient of x",
        result: "Isolates x alone",
      },
    ],
  },
};

export default function IsodinamesEksisoseisTheoria() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];
  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';

  const formatNumber = (num) => {
    if (num === undefined || num === null || isNaN(num)) return '0';
    return Number(num).toLocaleString(isEn ? 'en-US' : 'el-GR');
  };

  // Lab 1 state: Step-by-step equation solver
  const [initA, setInitA] = useState(3);
  const [initB, setInitB] = useState(5);
  const [initC, setInitC] = useState(17);
  const [appliedStep, setAppliedStep] = useState(0); // 0: initial, 1: constant handled, 2: divided by a

  // Lab 2 state: Visual transposition & candidate check
  const [testX, setTestX] = useState(4);

  const handleParamChange = (setter, delta, min, max, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setter((prev) => Math.max(min, Math.min(max, prev + delta)));
    setAppliedStep(0);
  };

  const diffRight = useMemo(() => initC - initB, [initC, initB]);
  const exactRoot = useMemo(() => {
    if (initA === 0) return null;
    return Number((diffRight / initA).toFixed(2));
  }, [diffRight, initA]);

  const testedLhs = useMemo(() => initA * testX + initB, [initA, testX, initB]);
  const isTestedRoot = testedLhs === initC;

  const movedTermDisplay = initB >= 0 ? `－ ${initB}` : `＋ ${Math.abs(initB)}`;
  const initialSignDisplay = initB >= 0 ? `＋ ${initB}` : `－ ${Math.abs(initB)}`;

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
          item: `${baseUrl}/a-gymnasiou/32-isodinames-eksisoseis`,
        },
      ],
    };

    const resourceSchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'LearningResource',
          '@id': `${baseUrl}/a-gymnasiou/32-isodinames-eksisoseis#learning-resource`,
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

    return JSON.stringify(resourceSchema);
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
          href="/a-gymnasiou/32-isodinames-eksisoseis-ask"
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

        {/* 1. ΙΣΟΔΥΝΑΜΕΣ ΕΞΙΣΩΣΕΙΣ */}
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
                {t.sec1P1Prefix} <strong>{t.sec1EquivWord}</strong> {t.sec1P1Suffix}
              </p>
              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-950 font-bold text-xs sm:text-sm space-y-2 break-words [overflow-wrap:anywhere]">
                <div>{t.sec1EgTitle}</div>
                <div className="font-mono text-sm sm:text-base text-indigo-900">2 · x ＋ 4 ＝ 10</div>
                <div className="font-mono text-sm sm:text-base text-indigo-900">2 · x ＝ 6</div>
                <div className="font-mono text-sm sm:text-base text-indigo-900">x ＝ 3</div>
                <div className="text-slate-600 pt-1 font-sans leading-relaxed flex flex-wrap items-center gap-1.5">
                  <span>{t.sec1EgEquivNotePrefix}</span>
                  <strong>{t.sec1EquivWord}</strong>
                  <span>{t.sec1EgEquivNoteSuffix}</span>
                  <strong className="font-mono text-indigo-900 inline-flex items-center gap-1.5 whitespace-nowrap">
                    x ＝ 3
                  </strong>
                  <span>.</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200 space-y-3 text-xs sm:text-sm min-w-0">
              <div className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                {toCleanUppercase(t.sec1GoalTitle)}
              </div>
              <p className="text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">
                {t.sec1GoalP1}
              </p>
              <div className="p-3 bg-white rounded-xl border border-slate-200 font-mono text-center font-bold text-indigo-700 text-sm sm:text-base break-words [overflow-wrap:anywhere]">
                {t.sec1TargetFormat}
              </div>
            </div>
          </div>
        </section>

        {/* 2. ΚΑΝΟΝΕΣ ΙΣΟΤΗΤΑΣ */}
        <section className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 shadow-sm border border-slate-200/80 space-y-6 min-w-0">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900 flex items-center gap-3 break-words [overflow-wrap:anywhere]">
              <span className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 text-indigo-600 font-extrabold text-base sm:text-lg shrink-0">
                2
              </span>
              <span>{t.sec2Title}</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-slate-700 text-xs sm:text-sm leading-relaxed min-w-0">
            <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3 flex flex-col justify-between min-w-0">
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded inline-block">
                  {toCleanUppercase(t.rule1Badge)}
                </span>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base md:text-lg break-words [overflow-wrap:anywhere]">
                  {t.rule1Title}
                </h3>
                <p className="text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {t.rule1P1}
                </p>
                <div className="p-3 bg-white rounded-xl border border-indigo-200 font-mono text-center font-bold text-indigo-900 text-xs sm:text-sm space-y-1.5 break-words [overflow-wrap:anywhere]">
                  <div>{t.rule1Condition}</div>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">{t.rule1FormulaAdd}</span>
                    <span className="font-sans text-xs text-slate-500">{t.rule1And}</span>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">{t.rule1FormulaSub}</span>
                  </div>
                </div>
              </div>
              <div className="p-2.5 bg-white/80 rounded-xl border border-indigo-100 font-sans text-xs text-indigo-950 font-medium break-words [overflow-wrap:anywhere]">
                {t.rule1Tip}
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3 flex flex-col justify-between min-w-0">
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 bg-amber-100 px-2 py-0.5 rounded inline-block">
                  {toCleanUppercase(t.rule2Badge)}
                </span>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base md:text-lg break-words [overflow-wrap:anywhere]">
                  {t.rule2Title}
                </h3>
                <p className="text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {t.rule2P1}
                </p>
                <div className="p-3 bg-white rounded-xl border border-amber-200 font-mono text-center font-bold text-amber-900 text-xs sm:text-sm space-y-2 break-words [overflow-wrap:anywhere]">
                  <div>{t.rule2Condition}</div>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">{t.rule2Mult}</span>
                    <span className="font-sans text-xs text-slate-500">{t.rule2DivLabel}</span>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <Frac num={isEn ? 'a' : 'α'} den={isEn ? 'c' : 'γ'} />
                      <span>＝</span>
                      <Frac num={isEn ? 'b' : 'β'} den={isEn ? 'c' : 'γ'} />
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-2.5 bg-white/80 rounded-xl border border-amber-100 font-sans text-xs text-amber-950 font-medium break-words [overflow-wrap:anywhere]">
                {t.rule2Tip}
              </div>
            </div>
          </div>
        </section>

        {/* 3. ΕΡΓΑΣΤΗΡΙΟ 1: ΒΗΜΑ-ΒΗΜΑ ΕΦΑΡΜΟΓΗ ΙΔΙΟΤΗΤΩΝ ΙΣΟΤΗΤΑΣ */}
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start min-w-0">
            {/* Ρυθμιστές παραμέτρων & κουμπιά πράξεων (5 cols) */}
            <div className="lg:col-span-5 space-y-4 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1 min-w-0">
                  <label className="text-[10px] font-bold text-indigo-900 uppercase block break-words [overflow-wrap:anywhere]">
                    {toCleanUppercase(t.coeffALabel)}
                  </label>
                  <div className="grid grid-cols-[28px_1fr_28px] items-center h-9 w-full gap-1">
                    <button
                      type="button"
                      onClick={(e) => handleParamChange(setInitA, -1, 1, 8, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                    >
                      －
                    </button>
                    <div className="h-full flex items-center justify-center bg-indigo-50 rounded-lg border border-indigo-200 font-bold text-xs font-mono text-indigo-950 whitespace-nowrap">
                      {formatNumber(initA)}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleParamChange(setInitA, 1, 1, 8, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                    >
                      ＋
                    </button>
                  </div>
                </div>

                <div className="space-y-1 min-w-0">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block break-words [overflow-wrap:anywhere]">
                    {toCleanUppercase(t.constBLabel)}
                  </label>
                  <div className="grid grid-cols-[28px_1fr_28px] items-center h-9 w-full gap-1">
                    <button
                      type="button"
                      onClick={(e) => handleParamChange(setInitB, -1, -15, 15, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                    >
                      －
                    </button>
                    <div className="h-full flex items-center justify-center bg-white rounded-lg border border-slate-200 font-bold text-xs font-mono text-slate-800 whitespace-nowrap">
                      {initB >= 0 ? `＋${formatNumber(initB)}` : formatNumber(initB)}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleParamChange(setInitB, 1, -15, 15, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                    >
                      ＋
                    </button>
                  </div>
                </div>

                <div className="space-y-1 min-w-0">
                  <label className="text-[10px] font-bold text-amber-700 uppercase block break-words [overflow-wrap:anywhere]">
                    {toCleanUppercase(t.targetCLabel)}
                  </label>
                  <div className="grid grid-cols-[28px_1fr_28px] items-center h-9 w-full gap-1">
                    <button
                      type="button"
                      onClick={(e) => handleParamChange(setInitC, -1, -20, 30, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                    >
                      －
                    </button>
                    <div className="h-full flex items-center justify-center bg-amber-50 rounded-lg border border-amber-200 font-bold text-xs font-mono text-amber-950 whitespace-nowrap">
                      {formatNumber(initC)}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleParamChange(setInitC, 1, -20, 30, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                    >
                      ＋
                    </button>
                  </div>
                </div>
              </div>

              {/* Κουμπιά εφαρμογής ιδιοτήτων */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  disabled={appliedStep >= 1}
                  onClick={() => setAppliedStep(1)}
                  className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 disabled:text-slate-600 text-white font-bold text-xs transition-all text-left"
                >
                  {t.actionStep1Btn(initB)}
                </button>
                <button
                  type="button"
                  disabled={appliedStep < 1 || appliedStep >= 2}
                  onClick={() => setAppliedStep(2)}
                  className="w-full py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-300 disabled:text-slate-600 text-slate-950 font-bold text-xs transition-all text-left"
                >
                  {t.actionStep2Btn(initA)}
                </button>
                <button
                  type="button"
                  onClick={() => setAppliedStep(0)}
                  className="w-full py-2 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-semibold text-xs transition-all"
                >
                  {t.resetStepsBtn}
                </button>
              </div>
            </div>

            {/* Αλυσίδα ισοδύναμων εξισώσεων (7 cols) */}
            <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-slate-900 text-white space-y-4 shadow-md font-mono min-w-0">
              <div className="text-[10px] sm:text-xs uppercase tracking-wider text-indigo-300 font-bold font-sans">
                {toCleanUppercase(t.chainTitle)}
              </div>

              <div className="p-3 bg-white/10 rounded-xl border border-white/10 text-xs sm:text-sm font-sans space-y-1">
                <div className="text-slate-400 font-bold">{t.step0Label}</div>
                <div className="font-mono text-sm sm:text-base font-bold text-amber-300 inline-flex items-center gap-1.5 whitespace-nowrap">
                  {initA} · x {initialSignDisplay} ＝ {initC}
                </div>
              </div>

              {appliedStep >= 1 && (
                <div className="p-3 bg-white/5 rounded-xl border border-indigo-400/30 text-xs sm:text-sm font-sans space-y-1">
                  <div className="text-indigo-300 font-bold">{t.step1DoneLabel}</div>
                  <div className="font-mono text-sm sm:text-base font-bold text-sky-300 inline-flex items-center gap-1.5 whitespace-nowrap">
                    {initA} · x ＝ {diffRight}
                  </div>
                </div>
              )}

              {appliedStep >= 2 && (
                <div className="p-3.5 bg-emerald-500/20 rounded-xl border border-emerald-400/40 text-xs sm:text-sm font-sans space-y-1.5">
                  <div className="text-emerald-300 font-bold">{t.step2DoneLabel}</div>
                  <div className="font-mono text-base sm:text-xl font-black text-emerald-300 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      x ＝ <Frac num={diffRight} den={initA} />
                    </span>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      ＝ {formatNumber(exactRoot)}
                    </span>
                  </div>
                </div>
              )}

              {appliedStep < 2 && (
                <div className="text-xs font-sans text-slate-400 break-words [overflow-wrap:anywhere]">
                  {t.pendingStepNote}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 4. ΕΡΓΑΣΤΗΡΙΟ 2: ΟΠΤΙΚΗ ΜΕΤΑΦΟΡΑ ΟΡΟΥ & ΕΛΕΓΧΟΣ ΤΙΜΗΣ x */}
        <section className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 shadow-sm border border-slate-200/80 space-y-6 min-w-0">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900 flex items-center gap-3 break-words [overflow-wrap:anywhere]">
              <span className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 text-indigo-600 font-extrabold text-base sm:text-lg shrink-0">
                4
              </span>
              <span>{t.sec4Title}</span>
            </h2>
          </div>

          <p className="text-slate-700 text-xs sm:text-sm md:text-base leading-relaxed break-words [overflow-wrap:anywhere]">
            {t.sec4Desc}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center min-w-0">
            {/* Δοκιμή τιμής x (4 cols) */}
            <div className="lg:col-span-4 space-y-3 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
              <label className="text-[10px] font-bold text-sky-800 uppercase block break-words [overflow-wrap:anywhere]">
                {toCleanUppercase(t.testXLabel)}
              </label>
              <div className="grid grid-cols-[32px_1fr_32px] items-center h-10 w-full gap-1">
                <button
                  type="button"
                  onClick={(e) => handleParamChange(setTestX, -1, -10, 15, e)}
                  className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                >
                  －
                </button>
                <div className="h-full flex items-center justify-center bg-sky-50 rounded-lg border border-sky-200 font-bold text-sm font-mono text-sky-950 whitespace-nowrap">
                  x ＝ {formatNumber(testX)}
                </div>
                <button
                  type="button"
                  onClick={(e) => handleParamChange(setTestX, 1, -10, 15, e)}
                  className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs text-slate-800"
                >
                  ＋
                </button>
              </div>
              <div
                className={`p-3 rounded-xl border text-xs font-bold break-words [overflow-wrap:anywhere] ${
                  isTestedRoot
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-amber-50 border-amber-300 text-amber-900'
                }`}
              >
                {isTestedRoot
                  ? t.checkResultTrue(testX, testedLhs, initC)
                  : t.checkResultFalse(testX, testedLhs, initC)}
              </div>
            </div>

            {/* Διάγραμμα μεταφοράς όρου SVG (8 cols) */}
            <div className="lg:col-span-8 w-full max-w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 p-3">
              <svg
                viewBox="0 0 660 190"
                role="img"
                aria-label={t.transposeSvgAria}
                className="w-full max-w-[660px] h-auto mx-auto block select-none"
                preserveAspectRatio="xMidYMid meet"
              >
                <rect x="30" y="32" width="250" height="120" rx="14" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
                <text x="155" y="58" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="middle">
                  {t.svgLhsTitle}
                </text>
                <text x="155" y="96" fill="#ffffff" fontSize="18" fontWeight="bold" textAnchor="middle">
                  {initA} · x {initialSignDisplay}
                </text>
                <text x="155" y="128" fill="#94a3b8" fontSize="11" fontWeight="bold" textAnchor="middle">
                  x ＝ {testX} ➔ {testedLhs}
                </text>

                <path d="M 285 88 L 375 88" stroke="#f59e0b" strokeWidth="3" fill="none" />
                <polygon points="375,88 364,82 364,94" fill="#f59e0b" />
                <text x="330" y="72" fill="#fbbf24" fontSize="10" fontWeight="bold" textAnchor="middle">
                  {t.svgMovedArrow}
                </text>
                <text x="330" y="112" fill="#fde68a" fontSize="13" fontWeight="bold" textAnchor="middle">
                  {movedTermDisplay}
                </text>

                <rect x="380" y="32" width="250" height="120" rx="14" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
                <text x="505" y="58" fill="#fcd34d" fontSize="12" fontWeight="bold" textAnchor="middle">
                  {t.svgRhsTitle}
                </text>
                <text x="505" y="96" fill="#ffffff" fontSize="18" fontWeight="bold" textAnchor="middle">
                  {initC} {movedTermDisplay} ＝ {diffRight}
                </text>
                <text x="505" y="128" fill="#34d399" fontSize="11" fontWeight="bold" textAnchor="middle">
                  {isEn ? 'Target:' : 'Στόχος:'} {initC}
                </text>
              </svg>
            </div>
          </div>
        </section>

        {/* 5. ΠΙΝΑΚΑΣ ΣΥΝΟΨΗΣ */}
        <section className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 shadow-sm border border-slate-200/80 space-y-4 min-w-0">
          <h2 className="text-lg sm:text-2xl font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
            {t.tableTitle}
          </h2>
          <div className="w-full min-w-0">
            <table className="w-full table-fixed border-collapse border border-slate-200 text-xs sm:text-sm text-left">
              <thead>
                <tr className="bg-slate-100 text-slate-900">
                  <th className="p-2.5 sm:p-3 border border-slate-200 font-bold break-words [overflow-wrap:anywhere]">
                    {t.thRule}
                  </th>
                  <th className="p-2.5 sm:p-3 border border-slate-200 font-bold break-words [overflow-wrap:anywhere]">
                    {t.thAction}
                  </th>
                  <th className="p-2.5 sm:p-3 border border-slate-200 font-bold break-words [overflow-wrap:anywhere]">
                    {t.thResult}
                  </th>
                </tr>
              </thead>
              <tbody>
                {t.rows.map((row) => (
                  <tr key={row.rule} className="odd:bg-white even:bg-slate-50/60">
                    <td className="p-2.5 sm:p-3 border border-slate-200 font-semibold text-slate-900 break-words [overflow-wrap:anywhere]">
                      {row.rule}
                    </td>
                    <td className="p-2.5 sm:p-3 border border-slate-200 text-slate-700 break-words [overflow-wrap:anywhere]">
                      {row.action}
                    </td>
                    <td className="p-2.5 sm:p-3 border border-slate-200 text-indigo-900 font-medium break-words [overflow-wrap:anywhere]">
                      {row.result}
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