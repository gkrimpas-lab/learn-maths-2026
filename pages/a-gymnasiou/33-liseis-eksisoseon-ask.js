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

// Καθαρό HTML κατακόρυφο κλάσμα για χρήση μέσα σε HTML strings
const fracHtml = (num, den, small = true, isNeg = false) => {
  const numStr = String(num);
  const denStr = String(den);
  const hasMinus = numStr.startsWith('-') || denStr.startsWith('-') || isNeg;
  const displayNum = numStr.replace(/^-/, '');
  const displayDen = denStr.replace(/^-/, '');
  const sizeClass = small ? 'text-[0.8em]' : 'text-[0.86em]';

  return (
    `<span class="inline-grid grid-rows-[1fr_auto_1fr] items-center justify-items-center whitespace-nowrap align-middle mx-0.5 font-mono ${sizeClass} leading-none">` +
    (hasMinus ? `<span class="row-span-3 self-center pr-1 font-bold">－</span>` : ``) +
    `<span class="px-1 pb-0.5 text-center">${displayNum}</span>` +
    `<span class="w-full border-t border-current my-0.5" aria-hidden="true"></span>` +
    `<span class="px-1 pt-0.5 text-center">${displayDen}</span>` +
    `</span>`
  );
};

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const shuffleArray = (array) => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[j], arr[i]] = [arr[i], arr[j]];
  }
  return arr;
};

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
  const isSpecial = spec.kind === 'special';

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
          {isEn ? 'REDUCED FORM' : 'ΑΝΑΓΜΕΝΗ ΜΟΡΦΗ'}
        </text>
        <text x="150" y="90" fill="#ffffff" fontSize="16" fontWeight="bold" textAnchor="middle">
          {spec.reducedLabel}
        </text>
        <text x="150" y="113" fill="#94a3b8" fontSize="10" fontWeight="bold" textAnchor="middle">
          {spec.hintText}
        </text>

        <path d="M 282 77 L 358 77" stroke="#f59e0b" strokeWidth="2.5" fill="none" />
        <polygon points="358,77 348,72 348,82" fill="#f59e0b" />
        <text x="320" y="64" fill="#fbbf24" fontSize="10" fontWeight="bold" textAnchor="middle">
          {isEn ? 'RESULT' : 'ΑΠΟΤΕΛΕΣΜΑ'}
        </text>

        <rect
          x="367"
          y="28"
          width="245"
          height="98"
          rx="12"
          fill="#1e293b"
          stroke={isSpecial && spec.impossible ? '#fb7185' : '#34d399'}
          strokeWidth="2"
        />
        <text
          x="489"
          y="54"
          fill={isSpecial && spec.impossible ? '#fda4af' : '#6ee7b7'}
          fontSize="11"
          fontWeight="bold"
          textAnchor="middle"
        >
          {spec.outcomeHeader}
        </text>
        <text x="489" y="90" fill="#ffffff" fontSize="16" fontWeight="bold" textAnchor="middle">
          {spec.outcomeMain}
        </text>
        <text x="489" y="113" fill="#fcd34d" fontSize="10" fontWeight="bold" textAnchor="middle">
          {spec.outcomeSub}
        </text>
      </svg>
    </div>
  );
}

// Συγκεντρωτικό λεξικό I18N (el / en)
const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Επίλυση Εξισώσεων α·x ＋ β ＝ γ | Α' Γυμνασίου",
    pageDescription:
      "12 δυναμικές ασκήσεις και προβλήματα στην επίλυση εξισώσεων 1ου βαθμού με παρενθέσεις, κλάσματα και προβλήματα για την Α' Γυμνασίου.",
    backText: "Α' Γυμνασίου",
    theoryBtn: "ΘΕΩΡΙΑ",
    chapterBadge: "Α' ΓΥΜΝΑΣΙΟΥ • ΚΕΦΑΛΑΙΟ 29 • ΕΞΑΣΚΗΣΗ",
    mainTitle: "Επίλυση Εξισώσεων α·x ＋ β ＝ γ",
    mainSubtitle:
      "Επίλυσε 10 αυτόνομες ασκήσεις επίλυσης εξισώσεων (με παρενθέσεις, κλάσματα, όρους x και στα δύο μέλη και ειδικές περιπτώσεις) καθώς και 2 προβλήματα.",
    problemBadge: "ΠΡΟΒΛΗΜΑ",
    placeholderInput: "π.χ. 7 ή －3",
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
    breadcrumbCurrent: "Ασκήσεις: Επίλυση Εξισώσεων α·x ＋ β ＝ γ",
  },
  en: {
    pageTitle: "Exercises: Solving Equations a·x ＋ b ＝ c | Grade 7 Math",
    pageDescription:
      "12 dynamic exercises and word problems on solving first-degree equations with parentheses, fractions, and applications for Grade 7 Math.",
    backText: "Grade 7 Math",
    theoryBtn: "THEORY",
    chapterBadge: "GRADE 7 • CHAPTER 29 • PRACTICE",
    mainTitle: "Solving Equations a·x ＋ b ＝ c",
    mainSubtitle:
      "Solve 10 standalone equation-solving tasks (parentheses, fractions, variables on both sides, and special cases) plus 2 real-world problems.",
    problemBadge: "PROBLEM",
    placeholderInput: "e.g. 7 or －3",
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
    breadcrumbCurrent: "Exercises: Solving Equations a·x ＋ b ＝ c",
  },
};

// ========================================================
// ΔΕΞΑΜΕΝΗ 1: 10 ΑΣΚΗΣΕΙΣ (≥10 ΕΚΔΟΣΕΙΣ Η ΚΑΘΕ ΜΙΑ)
// ========================================================
const CALCULATION_GENERATORS = [
  // 1. Επίλυση α·x ＋ β ＝ γ με τυχαίους αριθμούς (Input) — ≥10 εκδοχές
  (locale) => {
    const a = randInt(2, 9);
    const x = randInt(2, 11);
    const b = randInt(1, 16);
    const c = a * x + b;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΕΠΙΛΥΣΗ α·x ＋ β ＝ γ' : 'SOLVING a·x ＋ b ＝ c',
      question:
        locale === 'el'
          ? `Λύσε την εξίσωση: <strong>${a} · x ＋ ${b} ＝ ${c}</strong>`
          : `Solve the equation: <strong>${a} · x ＋ ${b} ＝ ${c}</strong>`,
      correctAnswer: String(x),
      solution:
        locale === 'el'
          ? `Μεταφέρουμε το ＋${b} δεξιά: ${a} · x ＝ ${c} － ${b} ＝ ${c - b}, άρα x ＝ ${fracHtml(c - b, a)} ＝ ${x}.`
          : `Transpose ＋${b} to the right: ${a} · x ＝ ${c} － ${b} ＝ ${c - b}, so x ＝ ${fracHtml(c - b, a)} ＝ ${x}.`,
      solutionDiagram: {
        kind: 'normal',
        reducedLabel: `${a} · x ＝ ${c - b}`,
        hintText: `${a}x ＋ ${b} ＝ ${c}`,
        outcomeHeader: locale === 'el' ? 'ΛΥΣΗ' : 'SOLUTION',
        outcomeMain: `x ＝ ${x}`,
        outcomeSub: `${c - b} ： ${a} ＝ ${x}`,
        ariaLabel: locale === 'el' ? `Λύση εξίσωσης x ＝ ${x}` : `Solution x ＝ ${x}`,
      },
    };
  },

  // 2. Επίλυση α·x － β ＝ γ με τυχαίους αριθμούς (Input) — ≥10 εκδοχές
  (locale) => {
    const a = randInt(2, 8);
    const x = randInt(3, 12);
    const b = randInt(2, 15);
    const c = a * x - b;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΕΠΙΛΥΣΗ α·x － β ＝ γ' : 'SOLVING a·x － b ＝ c',
      question:
        locale === 'el'
          ? `Λύσε την εξίσωση: <strong>${a} · x － ${b} ＝ ${c}</strong>`
          : `Solve the equation: <strong>${a} · x － ${b} ＝ ${c}</strong>`,
      correctAnswer: String(x),
      solution:
        locale === 'el'
          ? `Μεταφέρουμε το －${b} δεξιά: ${a} · x ＝ ${c} ＋ ${b} ＝ ${c + b}, άρα x ＝ ${fracHtml(c + b, a)} ＝ ${x}.`
          : `Transpose －${b} to the right: ${a} · x ＝ ${c} ＋ ${b} ＝ ${c + b}, so x ＝ ${fracHtml(c + b, a)} ＝ ${x}.`,
      solutionDiagram: {
        kind: 'normal',
        reducedLabel: `${a} · x ＝ ${c + b}`,
        hintText: `${a}x － ${b} ＝ ${c}`,
        outcomeHeader: locale === 'el' ? 'ΛΥΣΗ' : 'SOLUTION',
        outcomeMain: `x ＝ ${x}`,
        outcomeSub: `${c + b} ： ${a} ＝ ${x}`,
        ariaLabel: locale === 'el' ? `Λύση εξίσωσης x ＝ ${x}` : `Solution x ＝ ${x}`,
      },
    };
  },

  // 3. Αρνητικός συντελεστής －α·x ＋ β ＝ γ (Input) — ≥10 εκδοχές
  (locale) => {
    const a = randInt(2, 7);
    const x = randInt(2, 9);
    const b = randInt(10, 30);
    const c = b - a * x;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΑΡΝΗΤΙΚΟΣ ΣΥΝΤΕΛΕΣΤΗΣ' : 'NEGATIVE COEFFICIENT',
      question:
        locale === 'el'
          ? `Λύσε την εξίσωση: <strong>－${a} · x ＋ ${b} ＝ ${c}</strong>`
          : `Solve the equation: <strong>－${a} · x ＋ ${b} ＝ ${c}</strong>`,
      correctAnswer: String(x),
      solution:
        locale === 'el'
          ? `Μεταφέρουμε το ＋${b} δεξιά: －${a} · x ＝ ${c} － ${b} ＝ －${a * x}, άρα x ＝ ${fracHtml(a * x, a)} ＝ ${x}.`
          : `Transpose ＋${b} to the right: －${a} · x ＝ ${c} － ${b} ＝ －${a * x}, so x ＝ ${fracHtml(a * x, a)} ＝ ${x}.`,
      solutionDiagram: {
        kind: 'normal',
        reducedLabel: `－${a} · x ＝ －${a * x}`,
        hintText: `－${a}x ＋ ${b} ＝ ${c}`,
        outcomeHeader: locale === 'el' ? 'ΛΥΣΗ' : 'SOLUTION',
        outcomeMain: `x ＝ ${x}`,
        outcomeSub: `(－${a * x}) ： (－${a}) ＝ ${x}`,
        ariaLabel: locale === 'el' ? `Λύση εξίσωσης x ＝ ${x}` : `Solution x ＝ ${x}`,
      },
    };
  },

  // 4. Εξίσωση με παρένθεση k·(x ＋ d) ＝ total (Input) — ≥10 εκδοχές
  (locale) => {
    const k = randInt(2, 6);
    const x = randInt(2, 10);
    const d = randInt(2, 8);
    const total = k * (x + d);

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΑΡΕΝΘΕΣΗ & ΕΠΙΜΕΡΙΣΤΙΚΗ' : 'PARENTHESES & DISTRIBUTION',
      question:
        locale === 'el'
          ? `Λύσε την εξίσωση: <strong>${k} · (x ＋ ${d}) ＝ ${total}</strong>`
          : `Solve the equation: <strong>${k} · (x ＋ ${d}) ＝ ${total}</strong>`,
      correctAnswer: String(x),
      solution:
        locale === 'el'
          ? `Ανοίγουμε την παρένθεση: ${k} · x ＋ ${k * d} ＝ ${total} ➔ ${k} · x ＝ ${total - k * d} ➔ x ＝ ${fracHtml(total - k * d, k)} ＝ ${x}.`
          : `Expand parentheses: ${k} · x ＋ ${k * d} ＝ ${total} ➔ ${k} · x ＝ ${total - k * d} ➔ x ＝ ${fracHtml(total - k * d, k)} ＝ ${x}.`,
      solutionDiagram: {
        kind: 'normal',
        reducedLabel: `${k} · x ＝ ${total - k * d}`,
        hintText: `${k}(x ＋ ${d}) ＝ ${total}`,
        outcomeHeader: locale === 'el' ? 'ΛΥΣΗ' : 'SOLUTION',
        outcomeMain: `x ＝ ${x}`,
        outcomeSub: `${total - k * d} ： ${k} ＝ ${x}`,
        ariaLabel: locale === 'el' ? `Λύση εξίσωσης με παρένθεση x ＝ ${x}` : `Solution with parentheses x ＝ ${x}`,
      },
    };
  },

  // 5. Εξίσωση με κλάσμα x/den ＋ add ＝ rhs (Input) — ≥10 εκδοχές
  (locale) => {
    const den = randInt(2, 6);
    const x = den * randInt(2, 8);
    const add = randInt(1, 9);
    const rhs = x / den + add;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΕΞΙΣΩΣΗ ΜΕ ΚΛΑΣΜΑ' : 'EQUATION WITH FRACTION',
      question:
        locale === 'el'
          ? `Λύσε την εξίσωση: <strong>${fracHtml('x', den)} ＋ ${add} ＝ ${rhs}</strong>`
          : `Solve the equation: <strong>${fracHtml('x', den)} ＋ ${add} ＝ ${rhs}</strong>`,
      correctAnswer: String(x),
      solution:
        locale === 'el'
          ? `Μεταφέρουμε το ＋${add} δεξιά: ${fracHtml('x', den)} ＝ ${rhs - add}. Πολλαπλασιάζουμε με ${den}: x ＝ ${x}.`
          : `Transpose ＋${add} to the right: ${fracHtml('x', den)} ＝ ${rhs - add}. Multiply by ${den}: x ＝ ${x}.`,
      solutionDiagram: {
        kind: 'normal',
        reducedLabel: `x ： ${den} ＝ ${rhs - add}`,
        hintText: `x/${den} ＋ ${add} ＝ ${rhs}`,
        outcomeHeader: locale === 'el' ? 'ΛΥΣΗ' : 'SOLUTION',
        outcomeMain: `x ＝ ${x}`,
        outcomeSub: `${rhs - add} · ${den} ＝ ${x}`,
        ariaLabel: locale === 'el' ? `Λύση κλασματικής εξίσωσης x ＝ ${x}` : `Fractional equation solution x ＝ ${x}`,
      },
    };
  },

  // 6. Εξίσωση με x και στα δύο μέλη (Input) — ≥10 εκδοχές
  (locale) => {
    const x = randInt(2, 9);
    const aL = randInt(4, 9);
    const aR = randInt(1, aL - 1);
    const bR = randInt(2, 12);
    const bL = randInt(1, 8);
    const rhsVal = (aL - aR) * x + bR;
    const targetRhs = rhsVal - bL;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΧΩΡΙΣΜΟΣ ΟΡΩΝ' : 'SEPARATING TERMS',
      question:
        locale === 'el'
          ? `Λύσε την εξίσωση: <strong>${aL} · x ＋ ${bL} ＝ ${aR} · x ＋ ${targetRhs}</strong>`
          : `Solve the equation: <strong>${aL} · x ＋ ${bL} ＝ ${aR} · x ＋ ${targetRhs}</strong>`,
      correctAnswer: String(x),
      solution:
        locale === 'el'
          ? `Χωρίζουμε γνωστούς από αγνώστους: ${aL - aR} · x ＝ ${rhsVal} ➔ x ＝ ${fracHtml(rhsVal, aL - aR)} ＝ ${x}.`
          : `Group variables and constants: ${aL - aR} · x ＝ ${rhsVal} ➔ x ＝ ${fracHtml(rhsVal, aL - aR)} ＝ ${x}.`,
      solutionDiagram: {
        kind: 'normal',
        reducedLabel: `${aL - aR} · x ＝ ${rhsVal}`,
        hintText: `${aL}x － ${aR}x ＝ ${rhsVal}`,
        outcomeHeader: locale === 'el' ? 'ΛΥΣΗ' : 'SOLUTION',
        outcomeMain: `x ＝ ${x}`,
        outcomeSub: `${rhsVal} ： ${aL - aR} ＝ ${x}`,
        ariaLabel: locale === 'el' ? `Λύση εξίσωσης x ＝ ${x}` : `Solution x ＝ ${x}`,
      },
    };
  },

  // 7. Άθροισμα κλασμάτων με Ε.Κ.Π. (Input) — ≥10 εκδοχές
  (locale) => {
    const d1 = randInt(2, 4);
    const d2 = d1 === 2 ? randInt(3, 5) : d1 + randInt(1, 3);
    const stepUnit = (d1 + d2) / (d1 * d2) * (d1 * d2);
    const mult = randInt(2, 7);
    const x = d1 * d2 * mult;
    const rhs = ((d1 + d2) * x) / (d1 * d2);

    return {
      type: 'input',
      topic: locale === 'el' ? 'Ε.Κ.Π. ΠΑΡΟΝΟΜΑΣΤΩΝ' : 'LCM OF DENOMINATORS',
      question:
        locale === 'el'
          ? `Λύσε την εξίσωση: <strong>${fracHtml('x', d1)} ＋ ${fracHtml('x', d2)} ＝ ${rhs}</strong>`
          : `Solve the equation: <strong>${fracHtml('x', d1)} ＋ ${fracHtml('x', d2)} ＝ ${rhs}</strong>`,
      correctAnswer: String(x),
      solution:
        locale === 'el'
          ? `Πολλαπλασιάζουμε με το ${d1 * d2}: ${d2}x ＋ ${d1}x ＝ ${rhs * d1 * d2} ➔ ${d1 + d2}x ＝ ${rhs * d1 * d2} ➔ x ＝ ${x}.`
          : `Multiply by ${d1 * d2}: ${d2}x ＋ ${d1}x ＝ ${rhs * d1 * d2} ➔ ${d1 + d2}x ＝ ${rhs * d1 * d2} ➔ x ＝ ${x}.`,
      solutionDiagram: {
        kind: 'normal',
        reducedLabel: `${d1 + d2} · x ＝ ${rhs * d1 * d2}`,
        hintText: `LCM(${d1}, ${d2}) ＝ ${d1 * d2}`,
        outcomeHeader: locale === 'el' ? 'ΛΥΣΗ' : 'SOLUTION',
        outcomeMain: `x ＝ ${x}`,
        outcomeSub: `${rhs * d1 * d2} ： ${d1 + d2} ＝ ${x}`,
        ariaLabel: locale === 'el' ? `Λύση εξίσωσης με κλάσματα x ＝ ${x}` : `Fractional equation root x ＝ ${x}`,
      },
    };
  },

  // 8. Αδύνατη εξίσωση (MCQ) — ≥10 εκδοχές
  (locale) => {
    const k = randInt(2, 6);
    const cLeft = randInt(1, 7);
    const cRight = cLeft + randInt(2, 9);
    const correct =
      locale === 'el'
        ? 'Είναι αδύνατη (δεν έχει καμία λύση)'
        : 'It is impossible (has no solution)';
    const wrong =
      locale === 'el'
        ? [
            'x ＝ 0',
            'Είναι ταυτότητα (άπειρες λύσεις)',
            `x ＝ ${cRight - cLeft}`,
          ]
        : [
            'x ＝ 0',
            'It is an identity (infinitely many solutions)',
            `x ＝ ${cRight - cLeft}`,
          ];

    return {
      type: 'mcq',
      topic: locale === 'el' ? 'ΕΙΔΙΚΕΣ ΠΕΡΙΠΤΩΣΕΙΣ' : 'SPECIAL CASES',
      question:
        locale === 'el'
          ? `Ποια είναι η λύση της εξίσωσης: <strong>${k} · (x ＋ ${cLeft}) ＝ ${k} · x ＋ ${cRight}</strong>;`
          : `What is the solution to: <strong>${k} · (x ＋ ${cLeft}) ＝ ${k} · x ＋ ${cRight}</strong>?`,
      options: makeUniqueOptions(correct, wrong),
      correctAnswer: correct,
      solution:
        locale === 'el'
          ? `Ανοίγουμε την παρένθεση: ${k}x ＋ ${k * cLeft} ＝ ${k}x ＋ ${cRight}. Μεταφέροντας τα x: 0 · x ＝ ${cRight - k * cLeft} ≠ 0, άρα είναι αδύνατη.`
          : `Expand: ${k}x ＋ ${k * cLeft} ＝ ${k}x ＋ ${cRight}. Grouping x gives 0 · x ＝ ${cRight - k * cLeft} ≠ 0, so it is impossible.`,
      solutionDiagram: {
        kind: 'special',
        impossible: true,
        reducedLabel: `0 · x ＝ ${cRight - k * cLeft}`,
        hintText: `${k}x － ${k}x ＝ 0`,
        outcomeHeader: locale === 'el' ? 'ΑΔΥΝΑΤΗ' : 'IMPOSSIBLE',
        outcomeMain: locale === 'el' ? 'Καμία λύση' : 'No solution',
        outcomeSub: `0 · x ≠ ${cRight - k * cLeft}`,
        ariaLabel: locale === 'el' ? 'Αδύνατη εξίσωση' : 'Impossible equation',
      },
    };
  },

  // 9. Ταυτότητα / Αόριστη εξίσωση (MCQ) — ≥10 εκδοχές
  (locale) => {
    const k = randInt(2, 6);
    const d = randInt(2, 8);
    const prod = k * d;
    const correct =
      locale === 'el'
        ? 'Είναι ταυτότητα (επαληθεύεται για κάθε αριθμό x)'
        : 'It is an identity (satisfied by every number x)';
    const wrong =
      locale === 'el'
        ? [
            'Είναι αδύνατη (καμία λύση)',
            'x ＝ 0',
            `x ＝ ${d}`,
          ]
        : [
            'It is impossible (no solution)',
            'x ＝ 0',
            `x ＝ ${d}`,
          ];

    return {
      type: 'mcq',
      topic: locale === 'el' ? 'ΕΙΔΙΚΕΣ ΠΕΡΙΠΤΩΣΕΙΣ' : 'SPECIAL CASES',
      question:
        locale === 'el'
          ? `Ποια είναι η λύση της εξίσωσης: <strong>${k} · (x ＋ ${d}) ＝ ${k} · x ＋ ${prod}</strong>;`
          : `What is the solution to: <strong>${k} · (x ＋ ${d}) ＝ ${k} · x ＋ ${prod}</strong>?`,
      options: makeUniqueOptions(correct, wrong),
      correctAnswer: correct,
      solution:
        locale === 'el'
          ? `Ανοίγουμε την παρένθεση: ${k}x ＋ ${prod} ＝ ${k}x ＋ ${prod}. Προκύπτει 0 · x ＝ 0, που ισχύει για κάθε x (ταυτότητα).`
          : `Expand: ${k}x ＋ ${prod} ＝ ${k}x ＋ ${prod}. We obtain 0 · x ＝ 0, true for every x (identity).`,
      solutionDiagram: {
        kind: 'special',
        impossible: false,
        reducedLabel: '0 · x ＝ 0',
        hintText: `${k}x ＋ ${prod} ＝ ${k}x ＋ ${prod}`,
        outcomeHeader: locale === 'el' ? 'ΤΑΥΤΟΤΗΤΑ' : 'IDENTITY',
        outcomeMain: locale === 'el' ? 'Άπειρες λύσεις' : 'Infinitely many',
        outcomeSub: '0 · x ＝ 0',
        ariaLabel: locale === 'el' ? 'Ταυτότητα εξίσωσης' : 'Identity equation',
      },
    };
  },

  // 10. Αρνητική ρίζα (Input) — ≥10 εκδοχές
  (locale) => {
    const a = randInt(2, 7);
    const xNeg = -randInt(2, 8);
    const b = randInt(10, 28);
    const c = a * xNeg + b;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΑΡΝΗΤΙΚΗ ΡΙΖΑ' : 'NEGATIVE ROOT',
      question:
        locale === 'el'
          ? `Λύσε την εξίσωση: <strong>${a} · x ＋ ${b} ＝ ${c}</strong>`
          : `Solve the equation: <strong>${a} · x ＋ ${b} ＝ ${c}</strong>`,
      correctAnswer: String(xNeg),
      solution:
        locale === 'el'
          ? `Μεταφέρουμε το ＋${b} δεξιά: ${a} · x ＝ ${c - b}, άρα x ＝ ${fracHtml(Math.abs(c - b), a, true, true)} ＝ ${xNeg}.`
          : `Transpose ＋${b} to the right: ${a} · x ＝ ${c - b}, so x ＝ ${fracHtml(Math.abs(c - b), a, true, true)} ＝ ${xNeg}.`,
      solutionDiagram: {
        kind: 'normal',
        reducedLabel: `${a} · x ＝ ${c - b}`,
        hintText: `${a}x ＋ ${b} ＝ ${c}`,
        outcomeHeader: locale === 'el' ? 'ΛΥΣΗ' : 'SOLUTION',
        outcomeMain: `x ＝ ${xNeg}`,
        outcomeSub: `${c - b} ： ${a} ＝ ${xNeg}`,
        ariaLabel: locale === 'el' ? `Λύση εξίσωσης x ＝ ${xNeg}` : `Solution x ＝ ${xNeg}`,
      },
    };
  },
];

// ========================================================
// ΔΕΞΑΜΕΝΗ 2: 2 ΠΡΟΒΛΗΜΑΤΑ (≥10 ΕΚΔΟΣΕΙΣ ΜΕ ΤΥΧΑΙΑ ΝΟΥΜΕΡΑ)
// ========================================================
const WORD_PROBLEM_GENERATORS = [
  // Πρόβλημα 1: Χρέωση / υπηρεσία με πάγιο & μονάδα (≥10 εκδοχές)
  (locale) => {
    const baseFee = randInt(5, 25);
    const unitRate = randInt(3, 12);
    const units = randInt(3, 10);
    const total = baseFee + unitRate * units;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ: ΕΞΙΣΩΣΗ ΠΡΑΞΗΣ' : 'PROBLEM: MODELING EQUATION',
      question:
        locale === 'el'
          ? `Μια υπηρεσία χρεώνει πάγιο <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${baseFee} €</span> και <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${unitRate} €</span> ανά μονάδα. Αν το συνολικό ποσό είναι <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${total} €</span>, πόσες μονάδες x αντιστοιχούν;`
          : `A service charges a <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${baseFee} €</span> base fee plus <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${unitRate} €</span> per unit. If the total amount is <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${total} €</span>, how many units x does that correspond to?`,
      correctAnswer: String(units),
      solution:
        locale === 'el'
          ? `${unitRate} · x ＋ ${baseFee} ＝ ${total} ➔ ${unitRate} · x ＝ ${total - baseFee} ➔ x ＝ ${fracHtml(total - baseFee, unitRate)} ＝ ${units}.`
          : `${unitRate} · x ＋ ${baseFee} ＝ ${total} ➔ ${unitRate} · x ＝ ${total - baseFee} ➔ x ＝ ${fracHtml(total - baseFee, unitRate)} ＝ ${units}.`,
      solutionDiagram: {
        kind: 'normal',
        reducedLabel: `${unitRate} · x ＝ ${total - baseFee}`,
        hintText: `${unitRate}x ＋ ${baseFee} ＝ ${total}`,
        outcomeHeader: locale === 'el' ? 'ΛΥΣΗ' : 'SOLUTION',
        outcomeMain: `x ＝ ${units}`,
        outcomeSub: `${total - baseFee} ： ${unitRate} ＝ ${units}`,
        ariaLabel: locale === 'el' ? `Λύση προβλήματος x ＝ ${units}` : `Problem solution x ＝ ${units}`,
      },
    };
  },

  // Πρόβλημα 2: Περίμετρος σχήματος (≥10 εκδοχές)
  (locale) => {
    const width = randInt(4, 12);
    const diff = randInt(2, 9);
    const length = width + diff;
    const perimeter = 2 * (width + length);

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ: ΓΕΩΜΕΤΡΙΑ' : 'PROBLEM: GEOMETRY',
      question:
        locale === 'el'
          ? `Σε ορθογώνιο το μήκος είναι κατά <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${diff} m</span> μεγαλύτερο από το πλάτος x. Αν η περίμετρος είναι <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${perimeter} m</span>, βρες το πλάτος x σε μέτρα:`
          : `In a rectangle, length is <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${diff} m</span> greater than width x. If the perimeter is <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${perimeter} m</span>, find the width x in meters:`,
      correctAnswer: String(width),
      solution:
        locale === 'el'
          ? `2 · x ＋ 2 · (x ＋ ${diff}) ＝ ${perimeter} ➔ 4 · x ＋ ${2 * diff} ＝ ${perimeter} ➔ 4 · x ＝ ${perimeter - 2 * diff} ➔ x ＝ ${width} m.`
          : `2 · x ＋ 2 · (x ＋ ${diff}) ＝ ${perimeter} ➔ 4 · x ＋ ${2 * diff} ＝ ${perimeter} ➔ 4 · x ＝ ${perimeter - 2 * diff} ➔ x ＝ ${width} m.`,
      solutionDiagram: {
        kind: 'normal',
        reducedLabel: `4 · x ＝ ${perimeter - 2 * diff}`,
        hintText: `P ＝ ${perimeter} m`,
        outcomeHeader: locale === 'el' ? 'ΛΥΣΗ' : 'SOLUTION',
        outcomeMain: `x ＝ ${width} m`,
        outcomeSub: `${perimeter - 2 * diff} ： 4 ＝ ${width}`,
        ariaLabel: locale === 'el' ? `Πλάτος ορθογωνίου x ＝ ${width} m` : `Rectangle width x ＝ ${width} m`,
      },
    };
  },
];

export default function LiseisEksisoseisAsk() {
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
          item: `${baseUrl}/a-gymnasiou/33-liseis-eksisoseon-ask`,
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
          '@id': `${baseUrl}/a-gymnasiou/33-liseis-eksisoseon-ask#quiz`,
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
          href="/a-gymnasiou/33-liseis-eksisoseon"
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
                            <div className="text-xs sm:text-sm font-bold text-slate-800 bg-white/90 py-1.5 px-3 rounded-lg border border-rose-200 inline-flex flex-wrap items-center gap-1.5 font-mono break-words [overflow-wrap:anywhere]">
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
                          className="text-slate-700 leading-loose font-normal pt-2 border-t border-slate-200/60 break-words [overflow-wrap:anywhere]"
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