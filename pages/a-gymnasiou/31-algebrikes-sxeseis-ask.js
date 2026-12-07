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
  let fallbackIdx = 1;
  while (unique.size < 4) {
    unique.add(`${String(correct)} (${fallbackIdx})`);
    fallbackIdx += 1;
  }
  return shuffleArray(Array.from(unique));
};

// Σχήμα SVG για την εκφώνηση ή την επεξηγηματική λύση
function EquationDiagram({ spec, locale, revealSolution = false }) {
  if (!spec) return null;
  const isEn = locale === 'en';

  if (spec.kind === 'scale') {
    const { coeff, constant, rhs, xValue, ariaLabel } = spec;
    const leftVal = coeff * xValue + constant;
    const balanced = leftVal === rhs;
    const angle = balanced ? 0 : Math.max(-9, Math.min(9, (leftVal - rhs) * 1.2));

    return (
      <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
        <svg
          viewBox="0 0 600 175"
          role="img"
          aria-label={ariaLabel}
          className="w-full max-w-[560px] h-auto mx-auto block select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <rect x="260" y="152" width="80" height="12" rx="4" fill="#334155" />
          <polygon points="300,56 282,152 318,152" fill="#475569" />
          <circle cx="300" cy="56" r="7" fill="#f59e0b" />
          <g transform={`rotate(${revealSolution ? angle : 0} 300 56)`}>
            <line x1="130" y1="56" x2="470" y2="56" stroke="#94a3b8" strokeWidth="4" />
            <rect x="65" y="102" width="130" height="36" rx="8" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            <line x1="130" y1="56" x2="90" y2="102" stroke="#64748b" strokeWidth="2" />
            <line x1="130" y1="56" x2="170" y2="102" stroke="#64748b" strokeWidth="2" />
            <text x="130" y="124" fill="#e0f2fe" fontSize="13" fontWeight="bold" textAnchor="middle">
              {revealSolution
                ? `${coeff}·(${xValue}) ＋ ${constant} ＝ ${leftVal}`
                : `${coeff}·x ＋ ${constant}`}
            </text>

            <rect x="405" y="102" width="130" height="36" rx="8" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <line x1="470" y1="56" x2="430" y2="102" stroke="#64748b" strokeWidth="2" />
            <line x1="470" y1="56" x2="510" y2="102" stroke="#64748b" strokeWidth="2" />
            <text x="470" y="124" fill="#fef3c7" fontSize="13" fontWeight="bold" textAnchor="middle">
              {rhs}
            </text>
          </g>
          <text x="300" y="24" fill="#cbd5e1" fontSize="11" fontWeight="bold" textAnchor="middle">
            {revealSolution
              ? balanced
                ? isEn
                  ? `BALANCED (x ＝ ${xValue})`
                  : `ΙΣΟΡΡΟΠΙΑ (x ＝ ${xValue})`
                : isEn
                ? `NOT BALANCED (x ＝ ${xValue})`
                : `ΑΝΙΣΟΡΡΟΠΙΑ (x ＝ ${xValue})`
              : isEn
              ? 'BALANCE MODEL'
              : 'ΜΟΝΤΕΛΟ ΖΥΓΑΡΙΑΣ'}
          </text>
        </svg>
      </div>
    );
  }

  if (spec.kind === 'square') {
    const { perimeter, side, ariaLabel } = spec;
    return (
      <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
        <svg
          viewBox="0 0 600 175"
          role="img"
          aria-label={ariaLabel}
          className="w-full max-w-[560px] h-auto mx-auto block select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <rect x="245" y="34" width="110" height="110" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
          <text x="300" y="22" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="middle">
            {revealSolution ? `${side}` : 'x'}
          </text>
          <text x="300" y="162" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="middle">
            {revealSolution ? `${side}` : 'x'}
          </text>
          <text x="232" y="93" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="end">
            {revealSolution ? `${side}` : 'x'}
          </text>
          <text x="368" y="93" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="start">
            {revealSolution ? `${side}` : 'x'}
          </text>
          <text x="485" y="88" fill="#fbbf24" fontSize="12" fontWeight="bold" textAnchor="middle">
            {isEn ? `P ＝ ${perimeter}` : `Π ＝ ${perimeter}`}
          </text>
        </svg>
      </div>
    );
  }

  if (spec.kind === 'rectangle') {
    const { perimeter, width, length, ariaLabel } = spec;
    return (
      <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
        <svg
          viewBox="0 0 600 175"
          role="img"
          aria-label={ariaLabel}
          className="w-full max-w-[560px] h-auto mx-auto block select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <rect x="210" y="42" width="180" height="90" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
          <text x="300" y="30" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="middle">
            {revealSolution ? `${length}` : 'x'}
          </text>
          <text x="300" y="148" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="middle">
            {revealSolution ? `${length}` : 'x'}
          </text>
          <text x="198" y="92" fill="#fbbf24" fontSize="12" fontWeight="bold" textAnchor="end">
            {width}
          </text>
          <text x="402" y="92" fill="#fbbf24" fontSize="12" fontWeight="bold" textAnchor="start">
            {width}
          </text>
          <text x="495" y="64" fill="#e2e8f0" fontSize="11" fontWeight="bold" textAnchor="middle">
            {isEn ? `P ＝ ${perimeter}` : `Π ＝ ${perimeter}`}
          </text>
        </svg>
      </div>
    );
  }

  // Προεπιλεγμένο διάγραμμα εξίσωσης / αντικατάστασης
  const { coeff, constant, rhs, solutionX, ariaLabel } = spec;
  const signStr = constant >= 0 ? `＋ ${constant}` : `－ ${Math.abs(constant)}`;
  return (
    <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
      <svg
        viewBox="0 0 600 160"
        role="img"
        aria-label={ariaLabel}
        className="w-full max-w-[560px] h-auto mx-auto block select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <rect x="60" y="34" width="210" height="90" rx="12" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
        <text x="165" y="62" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
          {isEn ? 'LEFT SIDE' : '1ο ΜΕΛΟΣ'}
        </text>
        <text x="165" y="94" fill="#ffffff" fontSize="16" fontWeight="bold" textAnchor="middle">
          {revealSolution
            ? `${coeff}·(${solutionX}) ${signStr} ＝ ${rhs}`
            : `${coeff}·x ${signStr}`}
        </text>

        <circle cx="300" cy="79" r="22" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
        <text x="300" y="85" fill="#fbbf24" fontSize="18" fontWeight="bold" textAnchor="middle">
          ＝
        </text>

        <rect x="330" y="34" width="210" height="90" rx="12" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
        <text x="435" y="62" fill="#fcd34d" fontSize="11" fontWeight="bold" textAnchor="middle">
          {isEn ? 'RIGHT SIDE' : '2ο ΜΕΛΟΣ'}
        </text>
        <text x="435" y="94" fill="#ffffff" fontSize="18" fontWeight="bold" textAnchor="middle">
          {revealSolution ? `${rhs} (x ＝ ${solutionX})` : `${rhs}`}
        </text>
      </svg>
    </div>
  );
}

// Συγκεντρωτικό λεξικό I18N (el / en)
const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Αλγεβρικές Σχέσεις & Εξισώσεις | Α' Γυμνασίου",
    pageDescription:
      "12 δυναμικές ασκήσεις και προβλήματα στις αλγεβρικές σχέσεις και τις εξισώσεις για την Α' Γυμνασίου με δεξαμενές εκδόσεων, σχήματα SVG και αναλυτικές λύσεις.",
    backText: "Α' Γυμνασίου",
    theoryBtn: "ΘΕΩΡΙΑ",
    chapterBadge: "Α' ΓΥΜΝΑΣΙΟΥ • ΚΕΦΑΛΑΙΟ 27 • ΕΞΑΣΚΗΣΗ",
    mainTitle: "Αλγεβρικές Σχέσεις & Εξισώσεις",
    mainSubtitle:
      "Επίλυσε 10 ασκήσεις κατανόησης και ελέγχου εξισώσεων καθώς και 2 προβλήματα. Πάτησε «ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ» για βαθμολογία και επεξηγηματικά σχήματα.",
    problemBadge: "ΠΡΟΒΛΗΜΑ",
    placeholderInput: "π.χ. 5 ή 11",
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
    breadcrumbCurrent: "Ασκήσεις: Αλγεβρικές Σχέσεις & Εξισώσεις",
  },
  en: {
    pageTitle: "Exercises: Algebraic Relationships & Equations | Grade 7 Math",
    pageDescription:
      "12 dynamic exercises and word problems on algebraic relationships and equations for Grade 7 Math with multi-variant pools, SVG diagrams, and step-by-step solutions.",
    backText: "Grade 7 Math",
    theoryBtn: "THEORY",
    chapterBadge: "GRADE 7 • CHAPTER 27 • PRACTICE",
    mainTitle: "Algebraic Relationships & Equations",
    mainSubtitle:
      "Solve 10 concept and equation-checking exercises plus 2 word problems. Click 'CHECK ANSWERS' to see your score and explanatory diagrams.",
    problemBadge: "PROBLEM",
    placeholderInput: "e.g. 5 or 11",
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
    breadcrumbCurrent: "Exercises: Algebraic Relationships & Equations",
  },
};

// ========================================================
// ΔΕΞΑΜΕΝΗ 1: 10 ΑΥΤΟΝΟΜΕΣ ΑΣΚΗΣΕΙΣ (≥10 ΕΚΔΟΣΕΙΣ Η ΚΑΘΕ ΜΙΑ)
// ========================================================
const CALCULATION_GENERATORS = [
  // 1. Ορισμός εξίσωσης (MCQ) — 10 παραλλαγές διατύπωσης/παραδειγμάτων
  (locale) => {
    const variantsEl = [
      {
        q: 'Ποια πρόταση περιγράφει σωστά τι είναι μια <strong>εξίσωση</strong>;',
        sol: 'Εξίσωση είναι μια ισότητα δύο παραστάσεων (με σύμβολο ＝) που περιέχει τουλάχιστον έναν άγνωστο.',
      },
      {
        q: 'Τι ονομάζουμε <strong>εξίσωση</strong> στην Άλγεβρα;',
        sol: 'Μια εξίσωση συνδέει δύο παραστάσεις με το σύμβολο ＝ και περιέχει άγνωστο αριθμό (π.χ. x).',
      },
      {
        q: 'Ποιο από τα παρακάτω αποτελεί <strong>εξίσωση</strong>;',
        sol: 'Μόνο η ισότητα που περιέχει άγνωστο γράμμα αποτελεί εξίσωση.',
      },
      {
        q: 'Γιατί η έκφραση <strong>3 · x ＋ 2</strong> δεν είναι εξίσωση;',
        sol: 'Δεν περιέχει το σύμβολο της ισότητας (＝) ούτε δεύτερο μέλος.',
      },
      {
        q: 'Γιατί η ισότητα <strong>7 ＋ 5 ＝ 12</strong> δεν είναι εξίσωση με άγνωστο;',
        sol: 'Περιέχει μόνο γνωστούς αριθμούς και κανέναν άγνωστο.',
      },
      {
        q: 'Ποιο χαρακτηριστικό είναι απαραίτητο ώστε μια ισότητα να είναι <strong>εξίσωση</strong>;',
        sol: 'Να υπάρχει το σύμβολο ＝ και τουλάχιστον ένας άγνωστος (όπως το x).',
      },
      {
        q: 'Ποια από τις παρακάτω παραστάσεις είναι <strong>εξίσωση</strong>;',
        sol: 'Η ισότητα με άγνωστο x και σύμβολο ＝ είναι εξίσωση.',
      },
      {
        q: 'Τι δηλώνει το σύμβολο <strong>＝</strong> μέσα σε μια εξίσωση;',
        sol: 'Δηλώνει ότι το 1ο μέλος ισούται με το 2ο μέλος.',
      },
      {
        q: 'Ποια περιγραφή ταιριάζει σε μια <strong>εξίσωση</strong>;',
        sol: 'Ισότητα παραστάσεων που περιέχει άγνωστο.',
      },
      {
        q: 'Ποιο ζευγάρι περιγράφει σωστά μια <strong>εξίσωση</strong>;',
        sol: 'Δύο μέλη ενωμένα με ＝ και τουλάχιστον ένας άγνωστος.',
      },
    ];
    const variantsEn = [
      {
        q: 'Which statement correctly defines an <strong>equation</strong>?',
        sol: 'An equation is an equality of two expressions (with ＝) containing at least one unknown.',
      },
      {
        q: 'What is an <strong>equation</strong> in algebra?',
        sol: 'An equation equates two expressions using ＝ and includes an unknown variable (e.g., x).',
      },
      {
        q: 'Which of the following is an <strong>equation</strong>?',
        sol: 'Only an equality with an unknown variable forms an equation.',
      },
      {
        q: 'Why is <strong>3 · x ＋ 2</strong> not an equation?',
        sol: 'It has no equals sign (＝) and no right-hand side.',
      },
      {
        q: 'Why is <strong>7 ＋ 5 ＝ 12</strong> not an equation with an unknown?',
        sol: 'It contains only known numbers and no unknown variable.',
      },
      {
        q: 'What feature makes an equality an <strong>equation</strong>?',
        sol: 'An equals sign ＝ together with at least one unknown such as x.',
      },
      {
        q: 'Which expression below represents an <strong>equation</strong>?',
        sol: 'An equality with unknown x and ＝ is an equation.',
      },
      {
        q: 'What does the symbol <strong>＝</strong> mean in an equation?',
        sol: 'It means the left-hand side equals the right-hand side.',
      },
      {
        q: 'Which description fits an <strong>equation</strong>?',
        sol: 'An equality of expressions containing an unknown.',
      },
      {
        q: 'Which pair describes an <strong>equation</strong> accurately?',
        sol: 'Two sides linked by ＝ with at least one unknown.',
      },
    ];
    const idx = randInt(0, 9);
    const v = locale === 'el' ? variantsEl[idx] : variantsEn[idx];
    const correct =
      locale === 'el'
        ? 'Ισότητα δύο παραστάσεων με τουλάχιστον έναν άγνωστο'
        : 'An equality of two expressions with at least one unknown';
    const wrong =
      locale === 'el'
        ? [
            'Αριθμητική πράξη χωρίς σύμβολο ＝',
            'Ανισότητα με σύμβολο μεγαλύτερου ή μικρότερου',
            'Γινόμενο δύο γνωστών αριθμών',
          ]
        : [
            'Arithmetic operation with no ＝ sign',
            'Inequality using greater-than or less-than signs',
            'Product of two known numbers',
          ];

    return {
      type: 'mcq',
      topic: locale === 'el' ? 'ΟΡΙΣΜΟΣ ΕΞΙΣΩΣΗΣ' : 'DEFINITION OF EQUATION',
      question: v.q,
      options: makeUniqueOptions(correct, wrong),
      correctAnswer: correct,
      solution: v.sol,
      diagram: {
        kind: 'equation',
        coeff: 3,
        constant: 2,
        rhs: 11,
        solutionX: 3,
        ariaLabel:
          locale === 'el'
            ? 'Διάγραμμα 1ου και 2ου μέλους εξίσωσης'
            : 'Diagram of left and right sides of an equation',
      },
    };
  },

  // 2. Συντελεστής του αγνώστου (Input) — ≥10 εκδοχές με τυχαίους αριθμούς
  (locale) => {
    const a = randInt(2, 12);
    const b = randInt(1, 15);
    const x = randInt(1, 8);
    const c = a * x + b;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΣΥΝΤΕΛΕΣΤΗΣ ΑΓΝΩΣΤΟΥ' : 'COEFFICIENT OF UNKNOWN',
      question:
        locale === 'el'
          ? `Στην εξίσωση <strong>${a} · x ＋ ${b} ＝ ${c}</strong>, ποιος είναι ο συντελεστής του αγνώστου;`
          : `In the equation <strong>${a} · x ＋ ${b} ＝ ${c}</strong>, what is the coefficient of the unknown?`,
      correctAnswer: String(a),
      solution:
        locale === 'el'
          ? `Ο συντελεστής του αγνώστου x είναι ο αριθμός που τον πολλαπλασιάζει, δηλαδή το ${a}.`
          : `The coefficient of the unknown x is the number multiplying it, which is ${a}.`,
      diagram: {
        kind: 'equation',
        coeff: a,
        constant: b,
        rhs: c,
        solutionX: x,
        ariaLabel:
          locale === 'el'
            ? `Εξίσωση ${a}x ＋ ${b} ＝ ${c}`
            : `Equation ${a}x ＋ ${b} ＝ ${c}`,
      },
    };
  },

  // 3. 2ο μέλος εξίσωσης (Input) — ≥10 εκδοχές
  (locale) => {
    const a = randInt(2, 9);
    const b = randInt(1, 10);
    const x = randInt(2, 9);
    const c = a * x - b;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΜΕΛΗ ΕΞΙΣΩΣΗΣ' : 'SIDES OF EQUATION',
      question:
        locale === 'el'
          ? `Στην εξίσωση <strong>${a} · x － ${b} ＝ ${c}</strong>, ποιος αριθμός αποτελεί το <strong>2ο μέλος</strong>;`
          : `In the equation <strong>${a} · x － ${b} ＝ ${c}</strong>, what number is the <strong>right-hand side</strong>?`,
      correctAnswer: String(c),
      solution:
        locale === 'el'
          ? `Το 2ο μέλος βρίσκεται δεξιά από το σύμβολο ＝ και είναι το ${c}.`
          : `The right-hand side is to the right of ＝, which is ${c}.`,
      diagram: {
        kind: 'equation',
        coeff: a,
        constant: -b,
        rhs: c,
        solutionX: x,
        ariaLabel:
          locale === 'el'
            ? `2ο μέλος εξίσωσης ${c}`
            : `Right-hand side ${c}`,
      },
    };
  },

  // 4. Επαλήθευση λύσης (Input) — ≥10 εκδοχές
  (locale) => {
    const a = randInt(2, 8);
    const b = randInt(1, 12);
    const x = randInt(2, 10);
    const c = a * x + b;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΕΛΕΓΧΟΣ ΛΥΣΗΣ' : 'SOLUTION CHECK',
      question:
        locale === 'el'
          ? `Ποιος αριθμός είναι η <strong>λύση</strong> της εξίσωσης <strong>${a} · x ＋ ${b} ＝ ${c}</strong>;`
          : `What number is the <strong>solution</strong> to the equation <strong>${a} · x ＋ ${b} ＝ ${c}</strong>?`,
      correctAnswer: String(x),
      solution:
        locale === 'el'
          ? `Με x ＝ ${x}: ${a} · ${x} ＋ ${b} ＝ ${a * x} ＋ ${b} ＝ ${c}. Άρα η λύση είναι το ${x}.`
          : `For x ＝ ${x}: ${a} · ${x} ＋ ${b} ＝ ${a * x} ＋ ${b} ＝ ${c}. So the solution is ${x}.`,
      diagram: {
        kind: 'scale',
        coeff: a,
        constant: b,
        rhs: c,
        xValue: x,
        ariaLabel:
          locale === 'el'
            ? `Ζυγαριά για την εξίσωση ${a}x ＋ ${b} ＝ ${c}`
            : `Scale for equation ${a}x ＋ ${b} ＝ ${c}`,
      },
    };
  },

  // 5. Μετάφραση φράσης σε εξίσωση (MCQ) — ≥10 εκδοχές
  (locale) => {
    const mult = randInt(2, 6);
    const diff = randInt(2, 9);
    const x = randInt(3, 8);
    const res = mult * x - diff;
    const correct = `${mult} · x － ${diff} ＝ ${res}`;
    const wrong = [
      `${mult} · x ＋ ${diff} ＝ ${res}`,
      `x － ${diff} ＝ ${res}`,
      `${mult} ＋ x ＝ ${res}`,
    ];

    return {
      type: 'mcq',
      topic: locale === 'el' ? 'ΜΕΤΑΦΡΑΣΗ ΣΕ ΕΞΙΣΩΣΗ' : 'TRANSLATING TO EQUATION',
      question:
        locale === 'el'
          ? `Ποια εξίσωση αντιστοιχεί στη φράση: «Το ${mult}πλάσιο ενός αριθμού x μειωμένο κατά ${diff} ισούται με ${res}»;`
          : `Which equation matches: "${mult} times a number x decreased by ${diff} equals ${res}"?`,
      options: makeUniqueOptions(correct, wrong),
      correctAnswer: correct,
      solution:
        locale === 'el'
          ? `Το ${mult}πλάσιο του x είναι ${mult} · x, μειωμένο κατά ${diff} δίνει ${mult} · x － ${diff}, και ισούται με ${res}.`
          : `${mult} times x is ${mult} · x, decreased by ${diff} gives ${mult} · x － ${diff}, equal to ${res}.`,
      diagram: {
        kind: 'equation',
        coeff: mult,
        constant: -diff,
        rhs: res,
        solutionX: x,
        ariaLabel:
          locale === 'el'
            ? `Εξίσωση ${correct}`
            : `Equation ${correct}`,
      },
    };
  },

  // 6. Έλεγχος αν δοσμένο x είναι λύση (MCQ) — ≥10 εκδοχές
  (locale) => {
    const a = randInt(2, 7);
    const b = randInt(1, 9);
    const trueX = randInt(2, 8);
    const c = a * trueX + b;
    const isTrueCase = randInt(0, 1) === 1;
    const testedX = isTrueCase ? trueX : trueX + 1;
    const computedLhs = a * testedX + b;

    const correct = isTrueCase
      ? locale === 'el'
        ? `Ναι, γιατί ${a} · ${testedX} ＋ ${b} ＝ ${c}`
        : `Yes, because ${a} · ${testedX} ＋ ${b} ＝ ${c}`
      : locale === 'el'
      ? `Όχι, γιατί ${a} · ${testedX} ＋ ${b} ＝ ${computedLhs} ≠ ${c}`
      : `No, because ${a} · ${testedX} ＋ ${b} ＝ ${computedLhs} ≠ ${c}`;

    const wrong =
      locale === 'el'
        ? [
            `Ναι, γιατί ${a} ＋ ${testedX} ＝ ${c}`,
            `Όχι, γιατί η λύση είναι το ${c}`,
            `Ναι, σε κάθε εξίσωση κάθε x είναι λύση`,
          ]
        : [
            `Yes, because ${a} ＋ ${testedX} ＝ ${c}`,
            `No, because the solution is ${c}`,
            `Yes, every x solves any equation`,
          ];

    return {
      type: 'mcq',
      topic: locale === 'el' ? 'ΕΛΕΓΧΟΣ ΡΙΖΑΣ' : 'ROOT CHECK',
      question:
        locale === 'el'
          ? `Είναι το <strong>x ＝ ${testedX}</strong> λύση της εξίσωσης <strong>${a} · x ＋ ${b} ＝ ${c}</strong>;`
          : `Is <strong>x ＝ ${testedX}</strong> a solution to <strong>${a} · x ＋ ${b} ＝ ${c}</strong>?`,
      options: makeUniqueOptions(correct, wrong),
      correctAnswer: correct,
      solution:
        locale === 'el'
          ? `Αντικαθιστούμε x ＝ ${testedX}: ${a} · ${testedX} ＋ ${b} ＝ ${computedLhs}. Η σωστή λύση είναι x ＝ ${trueX}.`
          : `Substituting x ＝ ${testedX}: ${a} · ${testedX} ＋ ${b} ＝ ${computedLhs}. The true solution is x ＝ ${trueX}.`,
      diagram: {
        kind: 'scale',
        coeff: a,
        constant: b,
        rhs: c,
        xValue: testedX,
        ariaLabel:
          locale === 'el'
            ? `Έλεγχος x ＝ ${testedX} στη ζυγαριά`
            : `Checking x ＝ ${testedX} on scale`,
      },
    };
  },

  // 7. Απλή πολλαπλασιαστική εξίσωση (Input) — ≥10 εκδοχές
  (locale) => {
    const a = randInt(2, 11);
    const x = randInt(2, 12);
    const c = a * x;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΕΥΡΕΣΗ ΡΙΖΑΣ' : 'FINDING ROOT',
      question:
        locale === 'el'
          ? `Βρες τη λύση της εξίσωσης: <strong>${a} · x ＝ ${c}</strong>`
          : `Find the solution to the equation: <strong>${a} · x ＝ ${c}</strong>`,
      correctAnswer: String(x),
      solution:
        locale === 'el'
          ? `Ψάχνουμε τον αριθμό x ώστε ${a} · x ＝ ${c}. Επειδή ${c} ： ${a} ＝ ${x}, έχουμε x ＝ ${x}.`
          : `We find x such that ${a} · x ＝ ${c}. Since ${c} ： ${a} ＝ ${x}, x ＝ ${x}.`,
      diagram: {
        kind: 'equation',
        coeff: a,
        constant: 0,
        rhs: c,
        solutionX: x,
        ariaLabel:
          locale === 'el'
            ? `Εξίσωση ${a}x ＝ ${c}`
            : `Equation ${a}x ＝ ${c}`,
      },
    };
  },

  // 8. Σταθερός όρος στο 1ο μέλος (Input) — ≥10 εκδοχές
  (locale) => {
    const a = randInt(2, 9);
    const b = randInt(3, 25);
    const x = randInt(1, 7);
    const c = a * x + b;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΣΤΑΘΕΡΟΣ ΟΡΟΣ' : 'CONSTANT TERM',
      question:
        locale === 'el'
          ? `Στην εξίσωση <strong>${a} · x ＋ ${b} ＝ ${c}</strong>, ποιος είναι ο <strong>σταθερός όρος</strong> του 1ου μέλους;`
          : `In the equation <strong>${a} · x ＋ ${b} ＝ ${c}</strong>, what is the <strong>constant term</strong> on the left-hand side?`,
      correctAnswer: String(b),
      solution:
        locale === 'el'
          ? `Στο 1ο μέλος (${a} · x ＋ ${b}), ο σταθερός όρος χωρίς μεταβλητή είναι το ${b}.`
          : `On the left-hand side (${a} · x ＋ ${b}), the constant term without a variable is ${b}.`,
      diagram: {
        kind: 'equation',
        coeff: a,
        constant: b,
        rhs: c,
        solutionX: x,
        ariaLabel:
          locale === 'el'
            ? `Σταθερός όρος ${b} στην εξίσωση`
            : `Constant term ${b} in equation`,
      },
    };
  },

  // 9. Πρόσθεση με άγνωστο (Input) — ≥10 εκδοχές
  (locale) => {
    const b = randInt(4, 18);
    const x = randInt(5, 25);
    const c = x + b;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΕΞΙΣΩΣΗ ΜΕ ΠΡΟΣΘΕΣΗ' : 'ADDITION EQUATION',
      question:
        locale === 'el'
          ? `Βρες τη λύση της εξίσωσης: <strong>x ＋ ${b} ＝ ${c}</strong>`
          : `Find the solution to the equation: <strong>x ＋ ${b} ＝ ${c}</strong>`,
      correctAnswer: String(x),
      solution:
        locale === 'el'
          ? `Αφαιρούμε ${b} και από τα δύο μέλη: x ＝ ${c} － ${b} ＝ ${x}.`
          : `Subtract ${b} from both sides: x ＝ ${c} － ${b} ＝ ${x}.`,
      diagram: {
        kind: 'scale',
        coeff: 1,
        constant: b,
        rhs: c,
        xValue: x,
        ariaLabel:
          locale === 'el'
            ? `Εξίσωση x ＋ ${b} ＝ ${c}`
            : `Equation x ＋ ${b} ＝ ${c}`,
      },
    };
  },

  // 10. Κλασματική / κλασματικός συντελεστής ή διαίρεση (MCQ) — ≥10 εκδοχές
  (locale) => {
    const denom = randInt(2, 6);
    const x = denom * randInt(2, 7);
    const rhs = x / denom;
    const correct = `x ： ${denom} ＝ ${rhs}`;
    const wrong = [
      `${denom} · x ＝ ${rhs}`,
      `x － ${denom} ＝ ${rhs}`,
      `${rhs} ： ${denom} ＝ x`,
    ];

    return {
      type: 'mcq',
      topic: locale === 'el' ? 'ΔΙΑΙΡΕΣΗ & ΕΞΙΣΩΣΗ' : 'DIVISION & EQUATION',
      question:
        locale === 'el'
          ? `Ποια εξίσωση εκφράζει ότι το <Frac num="x" den={denom} small /> (το ${denom}ο μέρος του x) ισούται με ${rhs};`
          : `Which equation states that <Frac num="x" den={denom} small /> equals ${rhs}?`,
      options: makeUniqueOptions(correct, wrong),
      correctAnswer: correct,
      solution:
        locale === 'el'
          ? `Το <Frac num="x" den={denom} small /> γράφεται ως x ： ${denom}, άρα x ： ${denom} ＝ ${rhs} (με λύση x ＝ ${x}).`
          : `<Frac num="x" den={denom} small /> is written as x ： ${denom}, giving x ： ${denom} ＝ ${rhs} (solution x ＝ ${x}).`,
      diagram: {
        kind: 'equation',
        coeff: 1,
        constant: 0,
        rhs,
        solutionX: x,
        ariaLabel:
          locale === 'el'
            ? `Κλασματική σχέση με ${denom}`
            : `Fractional relation with ${denom}`,
      },
    };
  },
];

// ========================================================
// ΔΕΞΑΜΕΝΗ 2: 2 ΠΡΟΒΛΗΜΑΤΑ (≥10 ΕΚΔΟΣΕΙΣ ΜΕ ΤΥΧΑΙΑ ΝΟΥΜΕΡΑ ΚΑΘΕ ΕΝΑ)
// ========================================================
const WORD_PROBLEM_GENERATORS = [
  // Πρόβλημα 1: Περίμετρος τετραγώνου / ορθογωνίου (≥10 εκδοχές με τυχαίους αριθμούς)
  (locale) => {
    const isSquare = randInt(0, 1) === 0;
    if (isSquare) {
      const side = randInt(4, 15);
      const perimeter = 4 * side;
      return {
        type: 'input',
        topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ: ΓΕΩΜΕΤΡΙΑ' : 'PROBLEM: GEOMETRY',
        question:
          locale === 'el'
            ? `Η περίμετρος ενός τετραγώνου είναι <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${perimeter} m</span>. Πόσα μέτρα είναι η πλευρά x του;`
            : `The perimeter of a square is <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${perimeter} m</span>. How many meters is its side x?`,
        correctAnswer: String(side),
        solution:
          locale === 'el'
            ? `Έστω x η πλευρά. Η περίμετρος είναι 4 · x ＝ ${perimeter}, άρα x ＝ ${perimeter} ： 4 ＝ ${side} m.`
            : `Let x be the side. Perimeter is 4 · x ＝ ${perimeter}, so x ＝ ${perimeter} ： 4 ＝ ${side} m.`,
        diagram: {
          kind: 'square',
          perimeter,
          side,
          ariaLabel:
            locale === 'el'
              ? `Τετράγωνο με περίμετρο ${perimeter} m`
              : `Square with perimeter ${perimeter} m`,
        },
      };
    }

    const width = randInt(3, 10);
    const length = randInt(6, 16);
    const perimeter = 2 * (width + length);
    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ: ΓΕΩΜΕΤΡΙΑ' : 'PROBLEM: GEOMETRY',
      question:
        locale === 'el'
          ? `Η περίμετρος ορθογωνίου είναι <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${perimeter} m</span> και το πλάτος του <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${width} m</span>. Πόσα μέτρα είναι το μήκος x του;`
          : `A rectangle has perimeter <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${perimeter} m</span> and width <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${width} m</span>. What is its length x in meters?`,
      correctAnswer: String(length),
      solution:
        locale === 'el'
          ? `2 · x ＋ 2 · ${width} ＝ ${perimeter} ➔ 2 · x ＋ ${2 * width} ＝ ${perimeter} ➔ 2 · x ＝ ${
              perimeter - 2 * width
            } ➔ x ＝ ${length} m.`
          : `2 · x ＋ 2 · ${width} ＝ ${perimeter} ➔ 2 · x ＋ ${2 * width} ＝ ${perimeter} ➔ 2 · x ＝ ${
              perimeter - 2 * width
            } ➔ x ＝ ${length} m.`,
      diagram: {
        kind: 'rectangle',
        perimeter,
        width,
        length,
        ariaLabel:
          locale === 'el'
            ? `Ορθογώνιο με περίμετρο ${perimeter} m και πλάτος ${width} m`
            : `Rectangle with perimeter ${perimeter} m and width ${width} m`,
      },
    };
  },

  // Πρόβλημα 2: Αγορές / αποταμίευση (≥10 εκδοχές με τυχαίους αριθμούς)
  (locale) => {
    const count = randInt(2, 6);
    const fixedCost = randInt(2, 15);
    const unitPrice = randInt(3, 12);
    const total = count * unitPrice + fixedCost;

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ: ΑΓΟΡΕΣ' : 'PROBLEM: PURCHASES',
      question:
        locale === 'el'
          ? `Αγοράζουμε ${count} όμοια τετράδια τιμής x € το καθένα και ένα βιβλίο <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${fixedCost} €</span>, πληρώνοντας συνολικά <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${total} €</span>. Πόσα ευρώ κάνει το κάθε τετράδιο;`
          : `We buy ${count} identical notebooks at x € each and a book for <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${fixedCost} €</span>, paying <span className="inline-flex items-center gap-1.5 whitespace-nowrap">${total} €</span> in total. How many euros does each notebook cost?`,
      correctAnswer: String(unitPrice),
      solution:
        locale === 'el'
          ? `Η εξίσωση είναι ${count} · x ＋ ${fixedCost} ＝ ${total}. Αφαιρώντας ${fixedCost} €: ${count} · x ＝ ${
              total - fixedCost
            } € ➔ x ＝ ${unitPrice} €.`
          : `The equation is ${count} · x ＋ ${fixedCost} ＝ ${total}. Subtracting ${fixedCost} €: ${count} · x ＝ ${
              total - fixedCost
            } € ➔ x ＝ ${unitPrice} €.`,
      diagram: {
        kind: 'scale',
        coeff: count,
        constant: fixedCost,
        rhs: total,
        xValue: unitPrice,
        ariaLabel:
          locale === 'el'
            ? `Μοντέλο κόστους ${count}x ＋ ${fixedCost} ＝ ${total}`
            : `Cost model ${count}x ＋ ${fixedCost} ＝ ${total}`,
      },
    };
  },
];

export default function AlgebrikesSxeseisAsk() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];
  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';

  const [questions, setQuestions] = useState([]);
  const [userAnswers, setUserAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  // Παραγωγή: 10 αυτόνομες ασκήσεις + 2 προβλήματα = 12 συνολικά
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
          item: `${baseUrl}/a-gymnasiou/31-algebrikes-sxeseis-ask`,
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
          '@id': `${baseUrl}/a-gymnasiou/31-algebrikes-sxeseis-ask#quiz`,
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
          href="/a-gymnasiou/31-algebrikes-sxeseis"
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

                    {/* Σχήμα SVG στην εκφώνηση χωρίς αποκάλυψη απάντησης */}
                    <EquationDiagram spec={q.diagram} locale={locale} revealSolution={false} />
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

                        <EquationDiagram spec={q.diagram} locale={locale} revealSolution={true} />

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