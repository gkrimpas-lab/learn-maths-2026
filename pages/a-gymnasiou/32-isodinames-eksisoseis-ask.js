import React, { useState, useEffect, useMemo } from 'react';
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

// Δύναμη (<Pow base="..." exp="..." />) — χωρίς ^ ή εκθέτες Unicode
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

// Καθαρό HTML κατακόρυφο κλάσμα για χρήση σε HTML strings
const fracHtml = (num, den, small = true) => {
  const sizeClass = small ? 'text-[0.8em]' : 'text-[0.86em]';
  return (
    `<span class="inline-grid grid-rows-[1fr_auto_1fr] items-center justify-items-center whitespace-nowrap align-middle mx-0.5 font-mono ${sizeClass} leading-none">` +
    `<span class="px-1 pb-0.5 text-center">${num}</span>` +
    `<span class="w-full border-t border-current my-0.5" aria-hidden="true"></span>` +
    `<span class="px-1 pt-0.5 text-center">${den}</span>` +
    `</span>`
  );
};

const shuffleArray = (array) => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[j], arr[i]] = [arr[i], arr[j]];
  }
  return arr;
};

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const makeUniqueOptions = (correct, wrongCandidates) => {
  const unique = new Set([String(correct)]);
  for (const opt of wrongCandidates) {
    if (opt !== undefined && opt !== null && String(opt).trim() !== '') {
      unique.add(String(opt));
    }
    if (unique.size === 4) break;
  }
  let idx = 1;
  while (unique.size < 4) {
    unique.add(`${String(correct)} (${idx})`);
    idx += 1;
  }
  return shuffleArray(Array.from(unique));
};

// Επεξηγηματικό σχήμα SVG στη λύση μετά την υποβολή
function SolutionDiagram({ spec, locale }) {
  if (!spec) return null;
  const isEn = locale === 'en';
  const signStr = spec.constant >= 0 ? `＋ ${spec.constant}` : `－ ${Math.abs(spec.constant)}`;
  const netLeftCoeff = spec.netCoeff;
  const netRightVal = spec.netRhs;

  return (
    <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
      <svg
        viewBox="0 0 640 155"
        role="img"
        aria-label={spec.ariaLabel}
        className="w-full max-w-[600px] h-auto mx-auto block select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <rect x="28" y="28" width="245" height="98" rx="12" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
        <text x="150" y="54" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
          {isEn ? 'SIMPLIFIED LHS' : 'ΑΠΛΟΠΟΙΗΜΕΝΟ 1ο ΜΕΛΟΣ'}
        </text>
        <text x="150" y="90" fill="#ffffff" fontSize="16" fontWeight="bold" textAnchor="middle">
          {`${netLeftCoeff} · x`}
        </text>
        <text x="150" y="113" fill="#94a3b8" fontSize="10" fontWeight="bold" textAnchor="middle">
          {spec.rawHint}
        </text>

        <path d="M 282 77 L 358 77" stroke="#f59e0b" strokeWidth="2.5" fill="none" />
        <polygon points="358,77 348,72 348,82" fill="#f59e0b" />
        <text x="320" y="64" fill="#fbbf24" fontSize="10" fontWeight="bold" textAnchor="middle">
          {isEn ? 'EQUIVALENT' : 'ΙΣΟΔΥΝΑΜΗ'}
        </text>

        <rect x="367" y="28" width="245" height="98" rx="12" fill="#1e293b" stroke="#34d399" strokeWidth="2" />
        <text x="489" y="54" fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="middle">
          {isEn ? 'SOLUTION' : 'ΛΥΣΗ'}
        </text>
        <text x="489" y="90" fill="#ffffff" fontSize="17" fontWeight="bold" textAnchor="middle">
          {`x ＝ ${spec.rootVal}`}
        </text>
        <text x="489" y="113" fill="#fcd34d" fontSize="10" fontWeight="bold" textAnchor="middle">
          {`${netLeftCoeff}·x ＝ ${netRightVal} (${signStr !== '＋ 0' ? signStr : 'x'})`}
        </text>
      </svg>
    </div>
  );
}

// Συγκεντρωτικό λεξικό I18N (el / en)
const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Ισοδύναμες Εξισώσεις & Επίλυση | Α' Γυμνασίου",
    pageDescription:
      "12 απαιτητικές ασκήσεις και προβλήματα στις ισοδύναμες εξισώσεις, τη μεταφορά όρων και την επίλυση για την Α' Γυμνασίου με δεξαμενές εκδοχών και αναλυτικές λύσεις.",
    backText: "Α' Γυμνασίου",
    theoryBtn: "ΘΕΩΡΙΑ",
    chapterBadge: "Α' ΓΥΜΝΑΣΙΟΥ • ΚΕΦΑΛΑΙΟ 28 • ΕΞΑΣΚΗΣΗ",
    mainTitle: "Ισοδύναμες Εξισώσεις & Επίλυση",
    mainSubtitle:
      "Επίλυσε 10 απαιτητικές ασκήσεις ισοδυναμίας εξισώσεων (με όρους και στα δύο μέλη, αρνητικούς συντελεστές, παρενθέσεις και κλάσματα) και 2 σύνθετα προβλήματα.",
    problemBadge: "ΠΡΟΒΛΗΜΑ",
    placeholderInput: "π.χ. －4 ή 7",
    correctBadge: "ΣΩΣΤΟ",
    wrongBadge: "ΛΑΘΟΣ",
    correctAnswerLabel: "ΣΩΣΤΗ ΑΠΑΝΤΗΣΗ:",
    checkAnswersBtn: "ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ",
    newExercisesBtn: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    finalScoreLabel: "ΤΕΛΙΚΟ ΣΚΟΡ",
    progressLabel: "ΠΡΟΟΔΟΣ",
    successRateLabel: "ΕΠΙΤΥΧΙΑ",
    retryBtn: "ΕΠΑΝΑΛΗΨΗ",
    checkBtnShort: "ΕΛΕΓΧΟΣ",
    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Α' Γυμνασίου",
    breadcrumbCurrent: "Ασκήσεις: Ισοδύναμες Εξισώσεις & Επίλυση",
  },
  en: {
    pageTitle: "Exercises: Equivalent Equations & Solving | Grade 7 Math",
    pageDescription:
      "12 challenging exercises and word problems on equivalent equations, transposing terms, and solving for Grade 7 Math with multi-variant pools and solutions.",
    backText: "Grade 7 Math",
    theoryBtn: "THEORY",
    chapterBadge: "GRADE 7 • CHAPTER 28 • PRACTICE",
    mainTitle: "Equivalent Equations & Solving",
    mainSubtitle:
      "Solve 10 challenging equation-equivalence exercises (variables on both sides, negative coefficients, parentheses, and fractions) plus 2 multi-step problems.",
    problemBadge: "PROBLEM",
    placeholderInput: "e.g. －4 or 7",
    correctBadge: "CORRECT",
    wrongBadge: "INCORRECT",
    correctAnswerLabel: "CORRECT ANSWER:",
    checkAnswersBtn: "CHECK ANSWERS",
    newExercisesBtn: "NEW EXERCISES",
    finalScoreLabel: "FINAL SCORE",
    progressLabel: "PROGRESS",
    successRateLabel: "SUCCESS RATE",
    retryBtn: "RETRY",
    checkBtnShort: "CHECK",
    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 7 Math",
    breadcrumbCurrent: "Exercises: Equivalent Equations & Solving",
  },
};

// ========================================================
// ΔΕΞΑΜΕΝΗ 1: 10 ΑΠΑΙΤΗΤΙΚΕΣ ΑΣΚΗΣΕΙΣ (≥10 ΕΚΔΟΣΕΙΣ Η ΚΑΘΕ ΜΙΑ)
// ========================================================
const CALCULATION_GENERATORS = [
  // 1. Εξίσωση με x και στα δύο μέλη και σταθερούς όρους (Input) — ≥10 εκδοχές
  (locale) => {
    const x = randInt(2, 9);
    const aL = randInt(5, 9);
    const aR = randInt(2, aL - 1);
    const bR = randInt(3, 14);
    const bL = randInt(1, 10);
    const rhsVal = (aL - aR) * x + bR;
    const lhsConstDisplay = bL === 0 ? '' : ` ＋ ${bL}`;
    const targetRight = rhsVal - bL;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΑΓΝΩΣΤΟΣ ΣΤΑ ΔΥΟ ΜΕΛΗ' : 'VARIABLE ON BOTH SIDES',
      question:
        locale === 'el'
          ? `Λύσε την εξίσωση: <strong>${aL} · x${lhsConstDisplay} ＝ ${aR} · x ＋ ${targetRight}</strong>`
          : `Solve: <strong>${aL} · x${lhsConstDisplay} ＝ ${aR} · x ＋ ${targetRight}</strong>`,
      correctAnswer: String(x),
      solution:
        locale === 'el'
          ? `Μεταφέρουμε τους όρους με x αριστερά και τους αριθμούς δεξιά: ${aL - aR} · x ＝ ${rhsVal} ➔ x ＝ ${x}.`
          : `Collect x terms on the left and constants on the right: ${aL - aR} · x ＝ ${rhsVal} ➔ x ＝ ${x}.`,
      solutionDiagram: {
        constant: bL,
        netCoeff: aL - aR,
        netRhs: rhsVal,
        rootVal: x,
        rawHint: `${aL}x － ${aR}x`,
        ariaLabel: locale === 'el' ? `Λύση εξίσωσης x ＝ ${x}` : `Equation solution x ＝ ${x}`,
      },
    };
  },

  // 2. Κλασματική εξίσωση με σταθερό όρο (Input) — ≥10 εκδοχές
  (locale) => {
    const den = randInt(2, 6);
    const rootX = den * randInt(2, 7);
    const addConst = randInt(2, 11);
    const rhs = rootX / den + addConst;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΚΛΑΣΜΑΤΙΚΗ ΕΞΙΣΩΣΗ' : 'FRACTIONAL EQUATION',
      question:
        locale === 'el'
          ? `Βρες το x στην εξίσωση: <strong>${fracHtml('x', den)} ＋ ${addConst} ＝ ${rhs}</strong>`
          : `Find x in the equation: <strong>${fracHtml('x', den)} ＋ ${addConst} ＝ ${rhs}</strong>`,
      correctAnswer: String(rootX),
      solution:
        locale === 'el'
          ? `Πρώτα μεταφέρουμε το ＋${addConst} δεξιά: ${fracHtml('x', den)} ＝ ${rhs - addConst}. Έπειτα πολλαπλασιάζουμε με ${den}: x ＝ ${rootX}.`
          : `First move ＋${addConst} to the right: ${fracHtml('x', den)} ＝ ${rhs - addConst}. Then multiply by ${den}: x ＝ ${rootX}.`,
      solutionDiagram: {
        constant: addConst,
        netCoeff: 1,
        netRhs: (rhs - addConst) * den,
        rootVal: rootX,
        rawHint: `x ： ${den}`,
        ariaLabel: locale === 'el' ? `Κλασματική εξίσωση με λύση ${rootX}` : `Fractional equation with root ${rootX}`,
      },
    };
  },

  // 3. Αρνητικός συντελεστής & μεταφορά όρου (Input) — ≥10 εκδοχές
  (locale) => {
    const xNeg = -randInt(2, 8);
    const coeff = randInt(2, 6);
    const shift = randInt(3, 14);
    const startConst = coeff * Math.abs(xNeg) + shift;
    const rhs = coeff * xNeg + startConst;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΑΡΝΗΤΙΚΗ ΡΙΖΑ & ΠΡΟΣΗΜΑ' : 'NEGATIVE ROOT & SIGNS',
      question:
        locale === 'el'
          ? `Λύσε την εξίσωση: <strong>${startConst} － ${coeff} · x ＝ ${rhs}</strong>`
          : `Solve: <strong>${startConst} － ${coeff} · x ＝ ${rhs}</strong>`,
      correctAnswer: String(xNeg),
      solution:
        locale === 'el'
          ? `Μεταφέρουμε το ${startConst} δεξιά: －${coeff} · x ＝ ${rhs - startConst}. Διαιρούμε με －${coeff}: x ＝ ${xNeg}.`
          : `Move ${startConst} to the right: －${coeff} · x ＝ ${rhs - startConst}. Divide by －${coeff}: x ＝ ${xNeg}.`,
      solutionDiagram: {
        constant: startConst,
        netCoeff: coeff,
        netRhs: coeff * xNeg,
        rootVal: xNeg,
        rawHint: `－${coeff}x`,
        ariaLabel: locale === 'el' ? `Λύση με αρνητική τιμή ${xNeg}` : `Solution with negative value ${xNeg}`,
      },
    };
  },

  // 4. Εξίσωση με παρένθεση & επιμεριστική ιδιότητα (Input) — ≥10 εκδοχές
  (locale) => {
    const mult = randInt(2, 5);
    const x = randInt(2, 9);
    const insideAdd = randInt(2, 7);
    const extra = randInt(1, 8);
    const total = mult * (x + insideAdd) + extra;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΑΡΕΝΘΕΣΕΙΣ & ΕΠΙΛΥΣΗ' : 'PARENTHESES & SOLVING',
      question:
        locale === 'el'
          ? `Λύσε την εξίσωση: <strong>${mult} · (x ＋ ${insideAdd}) ＋ ${extra} ＝ ${total}</strong>`
          : `Solve: <strong>${mult} · (x ＋ ${insideAdd}) ＋ ${extra} ＝ ${total}</strong>`,
      correctAnswer: String(x),
      solution:
        locale === 'el'
          ? `Εφαρμόζουμε επιμεριστική: ${mult}x ＋ ${mult * insideAdd + extra} ＝ ${total} ➔ ${mult}x ＝ ${total - mult * insideAdd - extra} ➔ x ＝ ${x}.`
          : `Expand parentheses: ${mult}x ＋ ${mult * insideAdd + extra} ＝ ${total} ➔ ${mult}x ＝ ${total - mult * insideAdd - extra} ➔ x ＝ ${x}.`,
      solutionDiagram: {
        constant: mult * insideAdd + extra,
        netCoeff: mult,
        netRhs: mult * x,
        rootVal: x,
        rawHint: `${mult}(x ＋ ${insideAdd})`,
        ariaLabel: locale === 'el' ? `Εξίσωση με παρένθεση, x ＝ ${x}` : `Equation with parentheses, x ＝ ${x}`,
      },
    };
  },

  // 5. Ισοδυναμία εξισώσεων με κλάσμα ή πολλαπλασιασμό (MCQ) — ≥10 εκδοχές
  (locale) => {
    const x = randInt(3, 9);
    const a = randInt(2, 6);
    const b = randInt(2, 8);
    const c = a * x - b;
    const correct = `${a} · x ＝ ${c + b}`;
    const wrong = [
      `${a} · x ＝ ${c - b}`,
      `x ＝ ${c + b}`,
      `${a} · x ＋ ${b} ＝ ${c + b}`,
    ];

    return {
      type: 'mcq',
      topic: locale === 'el' ? 'ΙΣΟΔΥΝΑΜΕΣ ΜΟΡΦΕΣ' : 'EQUIVALENT FORMS',
      question:
        locale === 'el'
          ? `Ποια εξίσωση είναι <strong>ισοδύναμη</strong> με την <strong>${a} · x － ${b} ＝ ${c}</strong> μετά από μεταφορά του －${b};`
          : `Which equation is <strong>equivalent</strong> to <strong>${a} · x － ${b} ＝ ${c}</strong> after transposing －${b}?`,
      options: makeUniqueOptions(correct, wrong),
      correctAnswer: correct,
      solution:
        locale === 'el'
          ? `Μεταφέροντας το －${b} στο δεξί μέλος γίνεται ＋${b}, άρα ${a} · x ＝ ${c} ＋ ${b} ＝ ${c + b}.`
          : `Transposing －${b} to the right side yields ＋${b}, so ${a} · x ＝ ${c} ＋ ${b} ＝ ${c + b}.`,
      solutionDiagram: {
        constant: -b,
        netCoeff: a,
        netRhs: c + b,
        rootVal: x,
        rawHint: `${a}x － ${b}`,
        ariaLabel: locale === 'el' ? `Ισοδύναμη εξίσωση ${correct}` : `Equivalent equation ${correct}`,
      },
    };
  },

  // 6. Εξίσωση όπου ο άγνωστος βρίσκεται σε αρνητικό όρο στα δεξιά (Input) — ≥10 εκδοχές
  (locale) => {
    const x = randInt(3, 10);
    const cL = randInt(20, 45);
    const diff = randInt(2, 9);
    const k = randInt(2, 5);
    const rhsConst = cL - k * x - diff;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΜΕΤΑΦΟΡΑ ΑΓΝΩΣΤΟΥ' : 'TRANSPOSING UNKNOWN',
      question:
        locale === 'el'
          ? `Λύσε την εξίσωση: <strong>${cL} ＝ ${rhsConst} ＋ ${k} · x ＋ ${diff}</strong>`
          : `Solve: <strong>${cL} ＝ ${rhsConst} ＋ ${k} · x ＋ ${diff}</strong>`,
      correctAnswer: String(x),
      solution:
        locale === 'el'
          ? `Αναγάγουμε τους αριθμούς δεξιά: ${cL} ＝ ${rhsConst + diff} ＋ ${k} · x ➔ ${k} · x ＝ ${cL - rhsConst - diff} ➔ x ＝ ${x}.`
          : `Combine constants on the right: ${cL} ＝ ${rhsConst + diff} ＋ ${k} · x ➔ ${k} · x ＝ ${cL - rhsConst - diff} ➔ x ＝ ${x}.`,
      solutionDiagram: {
        constant: rhsConst + diff,
        netCoeff: k,
        netRhs: k * x,
        rootVal: x,
        rawHint: `${k}x ＋ ${rhsConst + diff}`,
        ariaLabel: locale === 'el' ? `Λύση εξίσωσης x ＝ ${x}` : `Equation solution x ＝ ${x}`,
      },
    };
  },

  // 7. Σύγκριση λύσεων δύο εξισώσεων (MCQ) — ≥10 εκδοχές
  (locale) => {
    const x1 = randInt(2, 7);
    const x2 = x1 + randInt(1, 4);
    const a1 = randInt(2, 5);
    const b1 = randInt(1, 6);
    const c1 = a1 * x1 + b1;
    const a2 = randInt(2, 5);
    const c2 = a2 * x2;

    const correct =
      locale === 'el'
        ? `Όχι, η πρώτη έχει λύση x ＝ ${x1} και η δεύτερη x ＝ ${x2}`
        : `No, the first has root x ＝ ${x1} and the second x ＝ ${x2}`;
    const wrong =
      locale === 'el'
        ? [
            `Ναι, και οι δύο έχουν λύση x ＝ ${x1}`,
            `Ναι, γιατί ${c1} και ${c2} είναι άρτιοι`,
            `Όχι, καμία δεν έχει λύση`,
          ]
        : [
            `Yes, both have root x ＝ ${x1}`,
            `Yes, because ${c1} and ${c2} are integers`,
            `No, neither has a solution`,
          ];

    return {
      type: 'mcq',
      topic: locale === 'el' ? 'ΚΡΙΤΗΡΙΟ ΙΣΟΔΥΝΑΜΙΑΣ' : 'EQUIVALENCE CRITERION',
      question:
        locale === 'el'
          ? `Είναι ισοδύναμες οι εξισώσεις <strong>${a1} · x ＋ ${b1} ＝ ${c1}</strong> και <strong>${a2} · x ＝ ${c2}</strong>;`
          : `Are <strong>${a1} · x ＋ ${b1} ＝ ${c1}</strong> and <strong>${a2} · x ＝ ${c2}</strong> equivalent?`,
      options: makeUniqueOptions(correct, wrong),
      correctAnswer: correct,
      solution:
        locale === 'el'
          ? `Η πρώτη δίνει x ＝ ${x1}, ενώ η δεύτερη δίνει x ＝ ${x2}. Επειδή δεν έχουν την ίδια λύση, δεν είναι ισοδύναμες.`
          : `The first gives x ＝ ${x1}, while the second gives x ＝ ${x2}. Different roots mean they are not equivalent.`,
      solutionDiagram: {
        constant: b1,
        netCoeff: a1,
        netRhs: c1 - b1,
        rootVal: x1,
        rawHint: `${a1}x ＋ ${b1} ＝ ${c1}`,
        ariaLabel: locale === 'el' ? `Έλεγχος λύσης x ＝ ${x1}` : `Root check x ＝ ${x1}`,
      },
    };
  },

  // 8. Εξίσωση με κλάσμα στο 2ο μέλος (Input) — ≥10 εκδοχές
  (locale) => {
    const den = randInt(2, 6);
    const numRight = den * randInt(3, 9);
    const addVal = randInt(2, 9);
    const x = numRight / den + addVal;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΜΕΤΑΦΟΡΑ & ΚΛΑΣΜΑ' : 'TRANSPOSITION & FRACTION',
      question:
        locale === 'el'
          ? `Λύσε: <strong>x － ${addVal} ＝ ${fracHtml(numRight, den)}</strong>`
          : `Solve: <strong>x － ${addVal} ＝ ${fracHtml(numRight, den)}</strong>`,
      correctAnswer: String(x),
      solution:
        locale === 'el'
          ? `Μεταφέρουμε το －${addVal} δεξιά: x ＝ ${numRight / den} ＋ ${addVal} ＝ ${x}.`
          : `Move －${addVal} to the right: x ＝ ${numRight / den} ＋ ${addVal} ＝ ${x}.`,
      solutionDiagram: {
        constant: -addVal,
        netCoeff: 1,
        netRhs: x,
        rootVal: x,
        rawHint: `x － ${addVal}`,
        ariaLabel: locale === 'el' ? `Λύση εξίσωσης x ＝ ${x}` : `Solution x ＝ ${x}`,
      },
    };
  },

  // 9. Πολλαπλασιασμός όλης της εξίσωσης για απαλοιφή κλάσματος (MCQ) — ≥10 εκδοχές
  (locale) => {
    const den = randInt(3, 8);
    const rhs = randInt(2, 9);
    const correct = locale === 'el' ? `Με το ${den}` : `By ${den}`;
    const wrong =
      locale === 'el'
        ? [`Με το ${rhs}`, `Με το ${den + rhs}`, `Με το 0`]
        : [`By ${rhs}`, `By ${den + rhs}`, `By 0`];

    return {
      type: 'mcq',
      topic: locale === 'el' ? 'ΑΠΑΛΟΙΦΗ ΠΑΡΟΝΟΜΑΣΤΗ' : 'CLEARING DENOMINATOR',
      question:
        locale === 'el'
          ? `Με ποιον αριθμό πολλαπλασιάζουμε και τα δύο μέλη της <strong>${fracHtml('x ＋ 2', den)} ＝ ${rhs}</strong> ώστε να απαλείψουμε τον παρονομαστή;`
          : `By what number do we multiply both sides of <strong>${fracHtml('x ＋ 2', den)} ＝ ${rhs}</strong> to clear the denominator?`,
      options: makeUniqueOptions(correct, wrong),
      correctAnswer: correct,
      solution:
        locale === 'el'
          ? `Πολλαπλασιάζουμε και τα δύο μέλη με τον παρονομαστή ${den}: x ＋ 2 ＝ ${den * rhs} ➔ x ＝ ${den * rhs - 2}.`
          : `Multiply both sides by the denominator ${den}: x ＋ 2 ＝ ${den * rhs} ➔ x ＝ ${den * rhs - 2}.`,
      solutionDiagram: {
        constant: 2,
        netCoeff: 1,
        netRhs: den * rhs - 2,
        rootVal: den * rhs - 2,
        rawHint: `(x ＋ 2) ： ${den}`,
        ariaLabel: locale === 'el' ? `Απαλοιφή παρονομαστή ${den}` : `Clearing denominator ${den}`,
      },
    };
  },

  // 10. Εξίσωση με δύο όρους x και αντίθετα πρόσημα (Input) — ≥10 εκδοχές
  (locale) => {
    const x = randInt(2, 8);
    const k1 = randInt(4, 8);
    const k2 = randInt(2, 5);
    const add1 = randInt(2, 9);
    const rhs = (k1 - k2) * x + add1;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΑΝΑΓΩΓΗ & ΜΕΤΑΦΟΡΑ' : 'COLLECTING & TRANSPOSING',
      question:
        locale === 'el'
          ? `Λύσε: <strong>${k1} · x ＋ ${add1} － ${k2} · x ＝ ${rhs}</strong>`
          : `Solve: <strong>${k1} · x ＋ ${add1} － ${k2} · x ＝ ${rhs}</strong>`,
      correctAnswer: String(x),
      solution:
        locale === 'el'
          ? `Αναγάγουμε τους όρους με x: ${k1 - k2} · x ＋ ${add1} ＝ ${rhs} ➔ ${k1 - k2} · x ＝ ${rhs - add1} ➔ x ＝ ${x}.`
          : `Combine x terms: ${k1 - k2} · x ＋ ${add1} ＝ ${rhs} ➔ ${k1 - k2} · x ＝ ${rhs - add1} ➔ x ＝ ${x}.`,
      solutionDiagram: {
        constant: add1,
        netCoeff: k1 - k2,
        netRhs: rhs - add1,
        rootVal: x,
        rawHint: `${k1 - k2}x ＋ ${add1}`,
        ariaLabel: locale === 'el' ? `Λύση εξίσωσης x ＝ ${x}` : `Equation solution x ＝ ${x}`,
      },
    };
  },
];

// ========================================================
// ΔΕΞΑΜΕΝΗ 2: 2 ΣΥΝΘΕΤΑ ΠΡΟΒΛΗΜΑΤΑ (≥10 ΕΚΔΟΣΕΙΣ ΜΕ ΤΥΧΑΙΑ ΝΟΥΜΕΡΑ)
// ========================================================
const WORD_PROBLEM_GENERATORS = [
  // Πρόβλημα 1: Σύγκριση δύο επιλογών / χρεώσεων (≥10 εκδοχές)
  (locale) => {
    const rateA = randInt(4, 8);
    const baseB = randInt(12, 28);
    const rateB = randInt(2, rateA - 1);
    const hours = randInt(5, 12);
    const targetDiff = rateA * hours - (baseB + rateB * hours);

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ: ΣΥΓΚΡΙΣΗ ΧΡΕΩΣΕΩΝ' : 'PROBLEM: RATE COMPARISON',
      question:
        locale === 'el'
          ? `Το πρόγραμμα Α χρεώνει <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${rateA} €</span> ανά ώρα, ενώ το πρόγραμμα Β χρεώνει πάγιο <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${baseB} €</span> συν <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${rateB} €</span> ανά ώρα. Σε πόσες ώρες x το πρόγραμμα Α θα κοστίζει ακριβώς <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${targetDiff} €</span> περισσότερο από το Β;`
          : `Plan A charges <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${rateA} €</span> per hour, while Plan B charges a <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${baseB} €</span> base fee plus <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${rateB} €</span> per hour. For how many hours x will Plan A cost <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${targetDiff} €</span> more than Plan B?`,
      correctAnswer: String(hours),
      solution:
        locale === 'el'
          ? `${rateA}x － (${baseB} ＋ ${rateB}x) ＝ ${targetDiff} ➔ ${rateA - rateB}x ＝ ${baseB + targetDiff} ➔ x ＝ ${hours} ώρες.`
          : `${rateA}x － (${baseB} ＋ ${rateB}x) ＝ ${targetDiff} ➔ ${rateA - rateB}x ＝ ${baseB + targetDiff} ➔ x ＝ ${hours} hours.`,
      solutionDiagram: {
        constant: -baseB,
        netCoeff: rateA - rateB,
        netRhs: baseB + targetDiff,
        rootVal: hours,
        rawHint: `${rateA - rateB}x － ${baseB} ＝ ${targetDiff}`,
        ariaLabel: locale === 'el' ? `Σύγκριση χρεώσεων, x ＝ ${hours}` : `Rate comparison, x ＝ ${hours}`,
      },
    };
  },

  // Πρόβλημα 2: Περίμετρος & σχέση πλευρών σε σχήμα (≥10 εκδοχές)
  (locale) => {
    const width = randInt(4, 12);
    const extraLength = randInt(3, 10);
    const length = width + extraLength;
    const perimeter = 2 * (width + length);

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ: ΓΕΩΜΕΤΡΙΑ' : 'PROBLEM: GEOMETRY',
      question:
        locale === 'el'
          ? `Σε ένα ορθογώνιο το μήκος είναι μεγαλύτερο από το πλάτος x κατά <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${extraLength} m</span>. Αν η περίμετρος του ορθογωνίου είναι <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${perimeter} m</span>, βρες το πλάτος x σε μέτρα:`
          : `In a rectangle, the length exceeds the width x by <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${extraLength} m</span>. If the perimeter is <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${perimeter} m</span>, find the width x in meters:`,
      correctAnswer: String(width),
      solution:
        locale === 'el'
          ? `2 · [x ＋ (x ＋ ${extraLength})] ＝ ${perimeter} ➔ 4x ＋ ${2 * extraLength} ＝ ${perimeter} ➔ 4x ＝ ${perimeter - 2 * extraLength} ➔ x ＝ ${width} m.`
          : `2 · [x ＋ (x ＋ ${extraLength})] ＝ ${perimeter} ➔ 4x ＋ ${2 * extraLength} ＝ ${perimeter} ➔ 4x ＝ ${perimeter - 2 * extraLength} ➔ x ＝ ${width} m.`,
      solutionDiagram: {
        constant: 2 * extraLength,
        netCoeff: 4,
        netRhs: perimeter - 2 * extraLength,
        rootVal: width,
        rawHint: `4x ＋ ${2 * extraLength} ＝ ${perimeter}`,
        ariaLabel: locale === 'el' ? `Περίμετρος ορθογωνίου, x ＝ ${width}` : `Rectangle perimeter, x ＝ ${width}`,
      },
    };
  },
];

export default function IsodinamesEksisoseisAsk() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];
  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';

  const [questions, setQuestions] = useState([]);
  const [userAnswers, setUserAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const generateQuestions = (targetLocale = locale) => {
    const selectedCalcs = CALCULATION_GENERATORS.map((gen, idx) => ({
      id: idx + 1,
      ...gen(targetLocale),
    }));

    const selectedProblems = WORD_PROBLEM_GENERATORS.map((gen, idx) => ({
      id: 11 + idx,
      ...gen(targetLocale),
    }));

    setQuestions(shuffleArray([...selectedCalcs, ...selectedProblems]));
    setUserAnswers({});
    setIsSubmitted(false);
    setScore(0);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    setUserAnswers({});
    setIsSubmitted(false);
    setScore(0);
    generateQuestions(locale);
  }, [locale]);

  const handleInputChange = (id, val) => {
    if (isSubmitted) return;
    let clean = val.replace('.', ',');
    clean = clean.replace(/[^0-9,/,\-x,X,*,+]/g, '');
    if (clean.length > 14) return;
    setUserAnswers((prev) => ({ ...prev, [id]: clean }));
  };

  const handleMCQSelect = (id, option) => {
    if (isSubmitted) return;
    setUserAnswers((prev) => ({ ...prev, [id]: option }));
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (isSubmitted) return;

    let totalCorrect = 0;
    questions.forEach((q) => {
      let userAns = (userAnswers[q.id] || '')
        .trim()
        .toUpperCase()
        .replace(/\s+/g, '')
        .replace(/·/g, '*')
        .replace(/,/g, '.');

      let correctAns = extractPlainText(q.correctAnswer)
        .trim()
        .toUpperCase()
        .replace(/\s+/g, '')
        .replace(/·/g, '*')
        .replace(/,/g, '.');

      userAns = userAns.replace(/^\+/, '');
      correctAns = correctAns.replace(/^\+/, '');

      const parsedUser = parseFloat(userAns);
      const parsedCorrect = parseFloat(correctAns);

      if (
        !isNaN(parsedUser) &&
        !isNaN(parsedCorrect) &&
        userAns === String(parsedUser) &&
        correctAns === String(parsedCorrect)
      ) {
        if (Math.abs(parsedUser - parsedCorrect) <= 0.05) {
          totalCorrect += 1;
        }
      } else if (userAns === correctAns) {
        totalCorrect += 1;
      }
    });

    setScore(totalCorrect);
    setIsSubmitted(true);
  };

  const answeredCount = Object.keys(userAnswers).filter(
    (k) => userAnswers[k] && String(userAnswers[k]).trim() !== ''
  ).length;

  const scorePercentage = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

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
          item: `${baseUrl}/a-gymnasiou/32-isodinames-eksisoseis-ask`,
        },
      ],
    };

    const quizPart = questions.map((q) => {
      const correctText = extractPlainText(q.correctAnswer);
      const wrongList = Array.isArray(q.options)
        ? q.options
            .map((opt) => extractPlainText(opt))
            .filter((optText) => optText !== correctText)
        : [];

      return {
        '@type': 'Question',
        name: extractPlainText(q.question),
        text: extractPlainText(q.question),
        acceptedAnswer: {
          '@type': 'Answer',
          position: 1,
          text: correctText,
          answerExplanation: {
            '@type': 'Answer',
            text: extractPlainText(q.solution),
          },
        },
        ...(wrongList.length > 0
          ? {
              suggestedAnswer: wrongList.map((wrongText, wIdx) => ({
                '@type': 'Answer',
                position: wIdx + 2,
                text: wrongText,
              })),
            }
          : {}),
      };
    });

    const quizSchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Quiz',
          '@id': `${baseUrl}/a-gymnasiou/32-isodinames-eksisoseis-ask#quiz`,
          name: extractPlainText(t.pageTitle),
          description: extractPlainText(t.pageDescription),
          inLanguage: locale,
          educationalLevel: isEn ? 'Grade 7' : "Α' Γυμνασίου",
          typicalAgeRange: '11-12',
          isAccessibleForFree: true,
          provider: {
            '@id': 'https://learnmaths.gr/#organization',
          },
          hasPart: quizPart,
        },
        breadcrumbList,
      ],
    };

    return JSON.stringify(quizSchema);
  }, [baseUrl, isEn, locale, questions, t]);

  return (
    <Layout
      title={t.pageTitle}
      description={t.pageDescription}
      backUrl="/a-gymnasiou"
      backText={t.backText}
      hideFooter={true}
      actionButton={
        <Link
          href="/a-gymnasiou/32-isodinames-eksisoseis"
          locale={locale}
          className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-xs sm:text-sm md:text-base transition-all shadow-md shrink-0"
        >
          <span>{toCleanUppercase(t.theoryBtn)}</span>
        </Link>
      }
    >
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdData }}
        />
      </Head>

      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] mx-auto px-3 sm:px-6 lg:px-12 2xl:px-16 4k:px-24 py-6 pb-32 sm:pb-36 overflow-x-hidden box-border space-y-6 sm:space-y-8">
        {/* Banner Header */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-800 text-white p-5 sm:p-8 lg:p-10 shadow-xl border border-indigo-700/50 min-w-0">
          <div className="max-w-4xl space-y-3 sm:space-y-4 min-w-0">
            <span className="inline-block px-3 py-1 rounded-full text-xs sm:text-sm font-bold tracking-wider bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 break-words [overflow-wrap:anywhere]">
              {toCleanUppercase(t.chapterBadge)}
            </span>
            <h1 className="text-xl sm:text-3xl lg:text-5xl font-black tracking-tight text-white break-words [overflow-wrap:anywhere]">
              {t.mainTitle}
            </h1>
            <p className="text-xs sm:text-base text-indigo-100/90 leading-relaxed break-words [overflow-wrap:anywhere]">
              {t.mainSubtitle}
            </p>
          </div>
        </section>

        {/* Φόρμα Ασκήσεων */}
        <form onSubmit={handleSubmit} className="space-y-6 min-w-0">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 min-w-0">
            {questions.map((q) => {
              const userAns = userAnswers[q.id] || '';
              const cleanUser = userAns
                .trim()
                .toUpperCase()
                .replace(/\s+/g, '')
                .replace(/·/g, '*')
                .replace(/,/g, '.');

              const cleanCorrect = extractPlainText(q.correctAnswer)
                .trim()
                .toUpperCase()
                .replace(/\s+/g, '')
                .replace(/·/g, '*')
                .replace(/,/g, '.');

              const parsedUser = parseFloat(cleanUser);
              const parsedCorrect = parseFloat(cleanCorrect);
              let isCorrect = false;

              if (isSubmitted) {
                if (
                  !isNaN(parsedUser) &&
                  !isNaN(parsedCorrect) &&
                  cleanUser === String(parsedUser) &&
                  cleanCorrect === String(parsedCorrect)
                ) {
                  isCorrect = Math.abs(parsedUser - parsedCorrect) <= 0.05;
                } else {
                  isCorrect = cleanUser === cleanCorrect;
                }
              }

              const isWordProblem = q.id >= 11;

              return (
                <div
                  key={q.id}
                  className={`bg-white rounded-2xl p-4 sm:p-6 border transition-all shadow-sm flex flex-col justify-between space-y-4 min-w-0 max-w-full overflow-hidden ${
                    isWordProblem ? 'border-amber-200 bg-amber-50/20' : 'border-slate-200'
                  } ${
                    isSubmitted
                      ? isCorrect
                        ? 'border-emerald-400 ring-2 ring-emerald-100'
                        : 'border-rose-400 ring-2 ring-rose-100'
                      : 'hover:border-indigo-300'
                  }`}
                >
                  <div className="space-y-3 min-w-0">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5 flex-wrap">
                      <div className="flex items-center gap-2">
                        {isWordProblem && (
                          <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded shrink-0">
                            {toCleanUppercase(t.problemBadge)}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] sm:text-[11px] font-bold tracking-wider text-slate-500 uppercase bg-slate-100 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md break-words [overflow-wrap:anywhere]">
                        {toCleanUppercase(q.topic)}
                      </span>
                    </div>

                    <div
                      className="text-slate-900 font-semibold text-sm sm:text-base md:text-lg leading-snug break-words [overflow-wrap:anywhere]"
                      dangerouslySetInnerHTML={{ __html: q.question }}
                    />
                  </div>

                  {/* Input ή MCQ */}
                  <div className="space-y-2 pt-2 min-w-0">
                    {q.type === 'input' ? (
                      <div className="relative w-full max-w-xs">
                        <input
                          type="text"
                          inputMode="text"
                          maxLength={14}
                          disabled={isSubmitted}
                          placeholder={t.placeholderInput}
                          value={userAns}
                          onChange={(e) => handleInputChange(q.id, e.target.value)}
                          className={`w-full h-11 px-4 text-sm sm:text-base font-bold rounded-xl border transition-all outline-none font-mono ${
                            isSubmitted
                              ? isCorrect
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                                : 'bg-rose-50 border-rose-500 text-rose-950'
                              : 'bg-slate-50 border-slate-300 focus:bg-white focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 text-slate-900'
                          }`}
                        />
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => {
                          const isSelected = userAns === opt;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={isSubmitted}
                              onClick={() => handleMCQSelect(q.id, opt)}
                              className={`min-h-[44px] py-2 px-3 text-xs sm:text-sm font-bold rounded-xl border text-left flex items-center justify-between gap-2 transition-all touch-manipulation active:scale-[0.98] break-words whitespace-normal leading-snug flex-1 ${
                                isSelected
                                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                              } ${isSubmitted ? 'cursor-default' : ''}`}
                            >
                              <span
                                className="break-words [overflow-wrap:anywhere]"
                                dangerouslySetInnerHTML={{ __html: opt }}
                              />
                              {isSelected && <span className="shrink-0 font-bold ml-1">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Feedback, Επεξηγηματικό Σχήμα & Λύση μετά την υποβολή */}
                    {isSubmitted && (
                      <div
                        className={`p-3.5 sm:p-4 rounded-xl text-xs sm:text-sm space-y-2.5 mt-3 border break-words [overflow-wrap:anywhere] ${
                          isCorrect
                            ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                            : 'bg-rose-50/80 border-rose-200 text-rose-950'
                        }`}
                      >
                        {isCorrect ? (
                          <div className="font-black flex items-center gap-1.5 text-emerald-700 text-xs sm:text-sm">
                            <span>{toCleanUppercase(t.correctBadge)}</span>
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            <div className="font-black flex items-center gap-1.5 text-rose-700 text-xs sm:text-sm">
                              <span>{toCleanUppercase(t.wrongBadge)}</span>
                            </div>
                            <div className="text-xs sm:text-sm font-bold text-slate-800 bg-white/80 py-1.5 px-3 rounded-lg border border-rose-200 inline-flex flex-wrap items-center gap-1.5 font-mono break-words [overflow-wrap:anywhere]">
                              <span>{t.correctAnswerLabel}</span>
                              <span
                                className="text-emerald-700 font-black break-words [overflow-wrap:anywhere]"
                                dangerouslySetInnerHTML={{ __html: q.correctAnswer }}
                              />
                            </div>
                          </div>
                        )}

                        <SolutionDiagram spec={q.solutionDiagram} locale={locale} />

                        <div
                          className="text-slate-700 leading-relaxed font-normal pt-1.5 border-t border-slate-200/60 break-words [overflow-wrap:anywhere]"
                          dangerouslySetInnerHTML={{ __html: q.solution }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Κουμπί Ελέγχου / Ανανέωσης εντός σελίδας */}
          <div className="flex justify-center pt-4">
            {!isSubmitted ? (
              <button
                type="submit"
                disabled={answeredCount === 0}
                className="w-full sm:w-auto min-w-[260px] h-12 sm:h-13 px-6 sm:px-8 py-3 bg-indigo-600 hover:bg-indigo-700 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-xs sm:text-sm md:text-base rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span>{toCleanUppercase(t.checkAnswersBtn)}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => generateQuestions(locale)}
                className="w-full sm:w-auto min-w-[260px] h-12 sm:h-13 px-6 sm:px-8 py-3 bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 font-black text-xs sm:text-sm md:text-base rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span>{toCleanUppercase(t.newExercisesBtn)}</span>
              </button>
            )}
          </div>
        </form>
      </div>

      {/* FIXED BOTTOM SCORE BAR */}
      <div className="fixed bottom-0 left-0 w-full z-50 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 text-white py-3 px-3 sm:px-8 shadow-2xl">
        <div className="w-full max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] mx-auto flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-6 min-w-0">
            <div>
              <div className="text-[9px] sm:text-xs text-slate-400 font-bold uppercase tracking-wider">
                {toCleanUppercase(isSubmitted ? t.finalScoreLabel : t.progressLabel)}
              </div>
              <div className="text-sm sm:text-xl font-black text-amber-400 font-mono">
                {isSubmitted ? `${score} / ${questions.length}` : `${answeredCount} / ${questions.length}`}
              </div>
            </div>

            {isSubmitted && (
              <div className="border-l border-slate-700 pl-3 sm:pl-6">
                <div className="text-[9px] sm:text-xs text-slate-400 font-bold uppercase tracking-wider">
                  {toCleanUppercase(t.successRateLabel)}
                </div>
                <div
                  className={`text-sm sm:text-xl font-black font-mono ${
                    scorePercentage >= 80
                      ? 'text-emerald-400'
                      : scorePercentage >= 50
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                >
                  {scorePercentage}%
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => generateQuestions(locale)}
              className="px-2.5 sm:px-4 py-2 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-bold text-xs sm:text-sm rounded-xl border border-slate-700 transition flex items-center gap-1.5"
            >
              <span className="hidden sm:inline">{toCleanUppercase(t.newExercisesBtn)}</span>
              <span className="sm:hidden">{toCleanUppercase(t.retryBtn)}</span>
            </button>

            {!isSubmitted ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={answeredCount === 0}
                className="px-3 sm:px-6 py-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center gap-1.5"
              >
                <span>{toCleanUppercase(t.checkBtnShort)}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => generateQuestions(locale)}
                className="px-3 sm:px-6 py-2 bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-md transition"
              >
                {toCleanUppercase(t.retryBtn)}
              </button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}