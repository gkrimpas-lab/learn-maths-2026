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
const fracHtml = (num, den, isNeg = false, small = true) => {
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

const unitSpanHtml = (text) =>
  `<span class="inline-flex items-center gap-1.5 whitespace-nowrap">${text}</span>`;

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
  let count = 1;
  while (unique.size < 4) {
    unique.add(String(Number(correct) + count));
    count += 1;
  }
  return shuffleArray(Array.from(unique));
};

// Επεξηγηματικό σχήμα SVG στη λύση μετά την υποβολή
function SolutionDiagram({ spec, locale }) {
  if (!spec) return null;
  const isEn = locale === 'en';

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
          {isEn ? 'MODEL EQUATION' : 'ΜΟΝΤΕΛΟ ΕΞΙΣΩΣΗΣ'}
        </text>
        <text x="150" y="90" fill="#ffffff" fontSize="15" fontWeight="bold" textAnchor="middle">
          {spec.equationText}
        </text>
        <text x="150" y="113" fill="#94a3b8" fontSize="10" fontWeight="bold" textAnchor="middle">
          {spec.variableText}
        </text>

        <path d="M 282 77 L 358 77" stroke="#f59e0b" strokeWidth="2.5" fill="none" />
        <polygon points="358,77 348,72 348,82" fill="#f59e0b" />
        <text x="320" y="64" fill="#fbbf24" fontSize="10" fontWeight="bold" textAnchor="middle">
          {isEn ? 'SOLVE' : 'ΕΠΙΛΥΣΗ'}
        </text>

        <rect x="367" y="28" width="245" height="98" rx="12" fill="#1e293b" stroke="#34d399" strokeWidth="2" />
        <text x="489" y="54" fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="middle">
          {isEn ? 'ANSWER' : 'ΑΠΑΝΤΗΣΗ'}
        </text>
        <text x="489" y="90" fill="#ffffff" fontSize="16" fontWeight="bold" textAnchor="middle">
          {spec.answerText}
        </text>
        <text x="489" y="113" fill="#fcd34d" fontSize="10" fontWeight="bold" textAnchor="middle">
          {spec.checkText}
        </text>
      </svg>
    </div>
  );
}

// Συγκεντρωτικό λεξικό I18N (el / en)
const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Προβλήματα με Εξισώσεις α·x ＋ β ＝ γ | Α' Γυμνασίου",
    pageDescription:
      "12 επιλεγμένα ρεαλιστικά προβλήματα καθημερινής ζωής και γεωμετρίας με εξισώσεις 1ου βαθμού για την Α' Γυμνασίου.",
    backText: "Α' Γυμνασίου",
    theoryBtn: "ΘΕΩΡΙΑ",
    chapterBadge: "Α' ΓΥΜΝΑΣΙΟΥ • ΚΕΦΑΛΑΙΟ 30 • ΕΞΑΣΚΗΣΗ",
    mainTitle: "Προβλήματα με Εξισώσεις α·x ＋ β ＝ γ",
    mainSubtitle:
      "Επίλυσε 12 αυτόνομα ρεαλιστικά προβλήματα από την καθημερινή ζωή και τη γεωμετρία. Πάτησε «ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ» για βαθμολογία, αρχική εξίσωση και επεξηγηματικό σχήμα.",
    problemBadge: "ΠΡΟΒΛΗΜΑ",
    placeholderInput: "Γράψε την απάντηση...",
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
    breadcrumbCurrent: "Ασκήσεις: Προβλήματα με Εξισώσεις α·x ＋ β ＝ γ",
  },
  en: {
    pageTitle: "Exercises: Word Problems with Equations a·x ＋ b ＝ c | Grade 7 Math",
    pageDescription:
      "12 selected real-world and geometric application problems with linear equations for Grade 7 Math.",
    backText: "Grade 7 Math",
    theoryBtn: "THEORY",
    chapterBadge: "GRADE 7 • CHAPTER 30 • PRACTICE",
    mainTitle: "Word Problems with Equations a·x ＋ b ＝ c",
    mainSubtitle:
      "Solve 12 standalone real-world and geometry problems. Click 'CHECK ANSWERS' to see your score, model equations, and step-by-step solutions.",
    problemBadge: "PROBLEM",
    placeholderInput: "Type your answer...",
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
    breadcrumbCurrent: "Exercises: Word Problems with Equations a·x ＋ b ＝ c",
  },
};

// ============================================================================
// 12 ΔΕΞΑΜΕΝΕΣ (ΚΑΘΕΜΙΑ ΜΕ ≥10 ΕΚΔΟΣΕΙΣ & ΤΥΧΑΙΑ ΝΟΥΜΕΡΑ)
// ============================================================================

// Δεξαμενή 1: Προβλήματα Μεταφορών & Ενοικίασης (10 εκδοχές)
const POOL_1_TRANSPORT = Array.from({ length: 10 }, (_, i) => {
  return (locale) => {
    const a = 2 + (i % 4);
    const b = 3 + ((i * 2) % 8);
    const x = randInt(5, 18);
    const total = a * x + b;
    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΜΕΤΑΦΟΡΕΣ' : 'PROBLEMS: TRANSPORTATION',
      question:
        locale === 'el'
          ? `Ένα ταξί έχει πάγια χρέωση ${unitSpanHtml(`${b} €`)} και χρεώνει ${unitSpanHtml(`${a} €`)} για κάθε χιλιόμετρο. Αν ο επιβάτης πλήρωσε ${unitSpanHtml(`${total} €`)}, πόσα χιλιόμετρα διένυσε;`
          : `A taxi charges a ${unitSpanHtml(`${b} €`)} base fare plus ${unitSpanHtml(`${a} €`)} per kilometer. If a passenger paid ${unitSpanHtml(`${total} €`)}, how many kilometers did they travel?`,
      correctAnswer: String(x),
      solution:
        locale === 'el'
          ? `Αρχική εξίσωση: ${a} · x ＋ ${b} ＝ ${total} ➔ ${a} · x ＝ ${total - b} ➔ x ＝ ${fracHtml(total - b, a)} ＝ ${x} km.`
          : `Initial equation: ${a} · x ＋ ${b} ＝ ${total} ➔ ${a} · x ＝ ${total - b} ➔ x ＝ ${fracHtml(total - b, a)} ＝ ${x} km.`,
      solutionDiagram: {
        equationText: `${a} · x ＋ ${b} ＝ ${total}`,
        variableText: locale === 'el' ? 'x: χιλιόμετρα' : 'x: kilometers',
        answerText: `x ＝ ${x} km`,
        checkText: `${a} · ${x} ＋ ${b} ＝ ${total}`,
        ariaLabel: locale === 'el' ? `Λύση διαδρομής ${x} km` : `Trip solution ${x} km`,
      },
    };
  };
});

// Δεξαμενή 2: Προβλήματα Ηλικιών (10 εκδοχές)
const POOL_2_AGES = Array.from({ length: 10 }, (_, i) => {
  return (locale) => {
    const diff = 18 + i * 2;
    const sonAge = randInt(7, 15);
    const sum = 2 * sonAge + diff;
    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΗΛΙΚΙΕΣ' : 'PROBLEMS: AGES',
      question:
        locale === 'el'
          ? `Ένας πατέρας είναι κατά ${diff} χρόνια μεγαλύτερος από τον γιο του. Αν το άθροισμα των ηλικιών τους είναι ${sum} έτη, πόσων ετών είναι ο γιος;`
          : `A father is ${diff} years older than his son. If the sum of their ages is ${sum} years, how old is the son?`,
      correctAnswer: String(sonAge),
      solution:
        locale === 'el'
          ? `Αρχική εξίσωση: x ＋ (x ＋ ${diff}) ＝ ${sum} ➔ 2 · x ＋ ${diff} ＝ ${sum} ➔ 2 · x ＝ ${sum - diff} ➔ x ＝ ${sonAge} έτη.`
          : `Initial equation: x ＋ (x ＋ ${diff}) ＝ ${sum} ➔ 2 · x ＋ ${diff} ＝ ${sum} ➔ 2 · x ＝ ${sum - diff} ➔ x ＝ ${sonAge} years.`,
      solutionDiagram: {
        equationText: `2 · x ＋ ${diff} ＝ ${sum}`,
        variableText: locale === 'el' ? 'x: ηλικία γιου' : 'x: son age',
        answerText: `x ＝ ${sonAge}`,
        checkText: `${sonAge} ＋ ${sonAge + diff} ＝ ${sum}`,
        ariaLabel: locale === 'el' ? `Ηλικία γιου ${sonAge}` : `Son age ${sonAge}`,
      },
    };
  };
});

// Δεξαμενή 3: Προβλήματα Περιμέτρου Ορθογωνίου (10 εκδοχές)
const POOL_3_RECT_PERIMETER = Array.from({ length: 10 }, (_, i) => {
  return (locale) => {
    const diff = 3 + i;
    const width = randInt(5, 18);
    const perimeter = 4 * width + 2 * diff;
    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΓΕΩΜΕΤΡΙΑ' : 'PROBLEMS: GEOMETRY',
      question:
        locale === 'el'
          ? `Ένα ορθογώνιο οικόπεδο έχει μήκος κατά ${unitSpanHtml(`${diff} m`)} μεγαλύτερο από το πλάτος του. Αν η περίμετρος είναι ${unitSpanHtml(`${perimeter} m`)}, ποιο είναι το πλάτος του σε μέτρα;`
          : `A rectangular plot has length ${unitSpanHtml(`${diff} m`)} greater than its width. If the perimeter is ${unitSpanHtml(`${perimeter} m`)}, what is its width in meters?`,
      correctAnswer: String(width),
      solution:
        locale === 'el'
          ? `Αρχική εξίσωση: 2 · x ＋ 2 · (x ＋ ${diff}) ＝ ${perimeter} ➔ 4 · x ＋ ${2 * diff} ＝ ${perimeter} ➔ 4 · x ＝ ${perimeter - 2 * diff} ➔ x ＝ ${width} m.`
          : `Initial equation: 2 · x ＋ 2 · (x ＋ ${diff}) ＝ ${perimeter} ➔ 4 · x ＋ ${2 * diff} ＝ ${perimeter} ➔ 4 · x ＝ ${perimeter - 2 * diff} ➔ x ＝ ${width} m.`,
      solutionDiagram: {
        equationText: `4 · x ＋ ${2 * diff} ＝ ${perimeter}`,
        variableText: locale === 'el' ? 'x: πλάτος (m)' : 'x: width (m)',
        answerText: `x ＝ ${width} m`,
        checkText: `P ＝ ${perimeter} m`,
        ariaLabel: locale === 'el' ? `Πλάτος ορθογωνίου ${width} m` : `Rectangle width ${width} m`,
      },
    };
  };
});

// Δεξαμενή 4: Προβλήματα Αγορών (10 εκδοχές)
const POOL_4_SHOPPING = Array.from({ length: 10 }, (_, i) => {
  return (locale) => {
    const count = 2 + (i % 5);
    const itemCost = randInt(4, 12);
    const extraItem = randInt(2, 9);
    const bill = count * itemCost + extraItem;
    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΑΓΟΡΕΣ' : 'PROBLEMS: PURCHASES',
      question:
        locale === 'el'
          ? `Αγοράζουμε ${count} όμοια τετράδια και ένα βιβλίο αξίας ${unitSpanHtml(`${extraItem} €`)}, πληρώνοντας συνολικά ${unitSpanHtml(`${bill} €`)}. Πόσα ευρώ κοστίζει το κάθε τετράδιο;`
          : `We buy ${count} identical notebooks and a book worth ${unitSpanHtml(`${extraItem} €`)}, paying ${unitSpanHtml(`${bill} €`)} in total. How much does each notebook cost in euros?`,
      correctAnswer: String(itemCost),
      solution:
        locale === 'el'
          ? `Αρχική εξίσωση: ${count} · x ＋ ${extraItem} ＝ ${bill} ➔ ${count} · x ＝ ${bill - extraItem} ➔ x ＝ ${fracHtml(bill - extraItem, count)} ＝ ${itemCost} €.`
          : `Initial equation: ${count} · x ＋ ${extraItem} ＝ ${bill} ➔ ${count} · x ＝ ${bill - extraItem} ➔ x ＝ ${fracHtml(bill - extraItem, count)} ＝ ${itemCost} €.`,
      solutionDiagram: {
        equationText: `${count} · x ＋ ${extraItem} ＝ ${bill}`,
        variableText: locale === 'el' ? 'x: τιμή τετραδίου (€)' : 'x: notebook price (€)',
        answerText: `x ＝ ${itemCost} €`,
        checkText: `${count} · ${itemCost} ＋ ${extraItem} ＝ ${bill}`,
        ariaLabel: locale === 'el' ? `Τιμή τετραδίου ${itemCost} €` : `Notebook price ${itemCost} €`,
      },
    };
  };
});

// Δεξαμενή 5: Προβλήματα Διαδοχικών Αριθμών (10 εκδοχές)
const POOL_5_CONSECUTIVE = Array.from({ length: 10 }, (_, i) => {
  return (locale) => {
    const startNum = 8 + i * 2;
    const sum = 3 * startNum + 3;
    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΑΡΙΘΜΟΙ' : 'PROBLEMS: NUMBERS',
      question:
        locale === 'el'
          ? `Το άθροισμα τριών διαδοχικών ακεραίων αριθμών είναι ${sum}. Ποιος είναι ο μικρότερος από τους τρεις αριθμούς;`
          : `The sum of three consecutive integers is ${sum}. What is the smallest of the three integers?`,
      correctAnswer: String(startNum),
      solution:
        locale === 'el'
          ? `Αρχική εξίσωση: x ＋ (x ＋ 1) ＋ (x ＋ 2) ＝ ${sum} ➔ 3 · x ＋ 3 ＝ ${sum} ➔ 3 · x ＝ ${sum - 3} ➔ x ＝ ${startNum}.`
          : `Initial equation: x ＋ (x ＋ 1) ＋ (x ＋ 2) ＝ ${sum} ➔ 3 · x ＋ 3 ＝ ${sum} ➔ 3 · x ＝ ${sum - 3} ➔ x ＝ ${startNum}.`,
      solutionDiagram: {
        equationText: `3 · x ＋ 3 ＝ ${sum}`,
        variableText: locale === 'el' ? 'x: μικρότερος αριθμός' : 'x: smallest integer',
        answerText: `x ＝ ${startNum}`,
        checkText: `${startNum} ＋ ${startNum + 1} ＋ ${startNum + 2} ＝ ${sum}`,
        ariaLabel: locale === 'el' ? `Μικρότερος αριθμός ${startNum}` : `Smallest integer ${startNum}`,
      },
    };
  };
});

// Δεξαμενή 6: Προβλήματα Αποταμίευσης (10 εκδοχές)
const POOL_6_SAVINGS = Array.from({ length: 10 }, (_, i) => {
  return (locale) => {
    const weekly = 10 + (i % 6) * 3;
    const initial = randInt(15, 45);
    const weeks = randInt(4, 10);
    const goal = weekly * weeks + initial;
    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΑΠΟΤΑΜΙΕΥΣΗ' : 'PROBLEMS: SAVINGS',
      question:
        locale === 'el'
          ? `Ένας μαθητής έχει ${unitSpanHtml(`${initial} €`)} και αποταμιεύει ${unitSpanHtml(`${weekly} €`)} κάθε εβδομάδα. Σε πόσες εβδομάδες θα φτάσει τα ${unitSpanHtml(`${goal} €`)};`
          : `A student has ${unitSpanHtml(`${initial} €`)} and saves ${unitSpanHtml(`${weekly} €`)} each week. In how many weeks will they reach ${unitSpanHtml(`${goal} €`)}?`,
      correctAnswer: String(weeks),
      solution:
        locale === 'el'
          ? `Αρχική εξίσωση: ${weekly} · x ＋ ${initial} ＝ ${goal} ➔ ${weekly} · x ＝ ${goal - initial} ➔ x ＝ ${fracHtml(goal - initial, weekly)} ＝ ${weeks} εβδομάδες.`
          : `Initial equation: ${weekly} · x ＋ ${initial} ＝ ${goal} ➔ ${weekly} · x ＝ ${goal - initial} ➔ x ＝ ${fracHtml(goal - initial, weekly)} ＝ ${weeks} weeks.`,
      solutionDiagram: {
        equationText: `${weekly} · x ＋ ${initial} ＝ ${goal}`,
        variableText: locale === 'el' ? 'x: εβδομάδες' : 'x: weeks',
        answerText: `x ＝ ${weeks}`,
        checkText: `${weekly} · ${weeks} ＋ ${initial} ＝ ${goal}`,
        ariaLabel: locale === 'el' ? `Εβδομάδες αποταμίευσης ${weeks}` : `Savings weeks ${weeks}`,
      },
    };
  };
});

// Δεξαμενή 7: Προβλήματα Ισοσκελούς Τριγώνου (10 εκδοχές)
const POOL_7_TRIANGLE = Array.from({ length: 10 }, (_, i) => {
  return (locale) => {
    const base = 8 + i * 2;
    const leg = randInt(11, 22);
    const perimeter = 2 * leg + base;
    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΓΕΩΜΕΤΡΙΑ' : 'PROBLEMS: GEOMETRY',
      question:
        locale === 'el'
          ? `Ισοσκελές τρίγωνο έχει βάση ${unitSpanHtml(`${base} cm`)} και περίμετρο ${unitSpanHtml(`${perimeter} cm`)}. Πόσα εκατοστά είναι καθεμία από τις δύο ίσες πλευρές του;`
          : `An isosceles triangle has base ${unitSpanHtml(`${base} cm`)} and perimeter ${unitSpanHtml(`${perimeter} cm`)}. How many cm is each of its two equal sides?`,
      correctAnswer: String(leg),
      solution:
        locale === 'el'
          ? `Αρχική εξίσωση: 2 · x ＋ ${base} ＝ ${perimeter} ➔ 2 · x ＝ ${perimeter - base} ➔ x ＝ ${fracHtml(perimeter - base, 2)} ＝ ${leg} cm.`
          : `Initial equation: 2 · x ＋ ${base} ＝ ${perimeter} ➔ 2 · x ＝ ${perimeter - base} ➔ x ＝ ${fracHtml(perimeter - base, 2)} ＝ ${leg} cm.`,
      solutionDiagram: {
        equationText: `2 · x ＋ ${base} ＝ ${perimeter}`,
        variableText: locale === 'el' ? 'x: ίση πλευρά (cm)' : 'x: equal side (cm)',
        answerText: `x ＝ ${leg} cm`,
        checkText: `2 · ${leg} ＋ ${base} ＝ ${perimeter}`,
        ariaLabel: locale === 'el' ? `Ίση πλευρά ${leg} cm` : `Equal side ${leg} cm`,
      },
    };
  };
});

// Δεξαμενή 8: Προβλήματα Υπηρεσιών / Χρεώσεων (10 εκδοχές)
const POOL_8_SERVICES = Array.from({ length: 10 }, (_, i) => {
  return (locale) => {
    const callout = 16 + i * 2;
    const hourly = randInt(10, 18);
    const hours = randInt(3, 7);
    const pay = hourly * hours + callout;
    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΥΠΗΡΕΣΙΕΣ' : 'PROBLEMS: SERVICES',
      question:
        locale === 'el'
          ? `Ένας τεχνικός χρεώνει ${unitSpanHtml(`${callout} €`)} επίσκεψη και ${unitSpanHtml(`${hourly} €`)} ανά ώρα. Αν πλήρωσε κανείς ${unitSpanHtml(`${pay} €`)}, πόσες ώρες εργάστηκε;`
          : `A technician charges ${unitSpanHtml(`${callout} €`)} per visit plus ${unitSpanHtml(`${hourly} €`)} per hour. If the total paid was ${unitSpanHtml(`${pay} €`)}, how many hours did they work?`,
      correctAnswer: String(hours),
      solution:
        locale === 'el'
          ? `Αρχική εξίσωση: ${hourly} · x ＋ ${callout} ＝ ${pay} ➔ ${hourly} · x ＝ ${pay - callout} ➔ x ＝ ${fracHtml(pay - callout, hourly)} ＝ ${hours} ώρες.`
          : `Initial equation: ${hourly} · x ＋ ${callout} ＝ ${pay} ➔ ${hourly} · x ＝ ${pay - callout} ➔ x ＝ ${fracHtml(pay - callout, hourly)} ＝ ${hours} hours.`,
      solutionDiagram: {
        equationText: `${hourly} · x ＋ ${callout} ＝ ${pay}`,
        variableText: locale === 'el' ? 'x: ώρες εργασίας' : 'x: hours worked',
        answerText: `x ＝ ${hours}`,
        checkText: `${hourly} · ${hours} ＋ ${callout} ＝ ${pay}`,
        ariaLabel: locale === 'el' ? `Ώρες εργασίας ${hours}` : `Hours worked ${hours}`,
      },
    };
  };
});

// Δεξαμενή 9: Προβλήματα Κατανάλωσης / Μείωσης (10 εκδοχές)
const POOL_9_CONSUMPTION = Array.from({ length: 10 }, (_, i) => {
  return (locale) => {
    const rate = 3 + (i % 4);
    const hours = randInt(4, 11);
    const remaining = randInt(18, 45);
    const initial = remaining + rate * hours;
    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΚΑΤΑΝΑΛΩΣΗ' : 'PROBLEMS: CONSUMPTION',
      question:
        locale === 'el'
          ? `Μια δεξαμενή έχει ${unitSpanHtml(`${initial} L`)} νερό και αδειάζει κατά ${unitSpanHtml(`${rate} L`)} κάθε λεπτό. Μετά από πόσα λεπτά θα έχει ${unitSpanHtml(`${remaining} L`)};`
          : `A tank holds ${unitSpanHtml(`${initial} L`)} of water and drains by ${unitSpanHtml(`${rate} L`)} per minute. After how many minutes will it hold ${unitSpanHtml(`${remaining} L`)}?`,
      correctAnswer: String(hours),
      solution:
        locale === 'el'
          ? `Αρχική εξίσωση: ${initial} － ${rate} · x ＝ ${remaining} ➔ ${rate} · x ＝ ${initial - remaining} ➔ x ＝ ${fracHtml(initial - remaining, rate)} ＝ ${hours} λεπτά.`
          : `Initial equation: ${initial} － ${rate} · x ＝ ${remaining} ➔ ${rate} · x ＝ ${initial - remaining} ➔ x ＝ ${fracHtml(initial - remaining, rate)} ＝ ${hours} minutes.`,
      solutionDiagram: {
        equationText: `${initial} － ${rate} · x ＝ ${remaining}`,
        variableText: locale === 'el' ? 'x: λεπτά' : 'x: minutes',
        answerText: `x ＝ ${hours}`,
        checkText: `${initial} － ${rate} · ${hours} ＝ ${remaining}`,
        ariaLabel: locale === 'el' ? `Λεπτά εκκένωσης ${hours}` : `Drain time ${hours} min`,
      },
    };
  };
});

// Δεξαμενή 10: Προβλήματα Συσκευασίας (10 εκδοχές)
const POOL_10_PACKAGING = Array.from({ length: 10 }, (_, i) => {
  return (locale) => {
    const perBox = 4 + (i % 5);
    const boxes = randInt(7, 15);
    const extra = randInt(2, 8);
    const total = perBox * boxes + extra;
    return {
      type: 'input',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΣΥΣΚΕΥΑΣΙΑ' : 'PROBLEMS: PACKAGING',
      question:
        locale === 'el'
          ? `Έχουμε ${unitSpanHtml(`${total} kg`)} φρούτα. Κρατάμε ${unitSpanHtml(`${extra} kg`)} και τα υπόλοιπα τα βάζουμε σε κιβώτια των ${unitSpanHtml(`${perBox} kg`)}. Πόσα κιβώτια γεμίζουν;`
          : `We have ${unitSpanHtml(`${total} kg`)} of fruit. We set aside ${unitSpanHtml(`${extra} kg`)} and pack the rest into ${unitSpanHtml(`${perBox} kg`)} boxes. How many boxes are filled?`,
      correctAnswer: String(boxes),
      solution:
        locale === 'el'
          ? `Αρχική εξίσωση: ${perBox} · x ＋ ${extra} ＝ ${total} ➔ ${perBox} · x ＝ ${total - extra} ➔ x ＝ ${fracHtml(total - extra, perBox)} ＝ ${boxes} κιβώτια.`
          : `Initial equation: ${perBox} · x ＋ ${extra} ＝ ${total} ➔ ${perBox} · x ＝ ${total - extra} ➔ x ＝ ${fracHtml(total - extra, perBox)} ＝ ${boxes} boxes.`,
      solutionDiagram: {
        equationText: `${perBox} · x ＋ ${extra} ＝ ${total}`,
        variableText: locale === 'el' ? 'x: κιβώτια' : 'x: boxes',
        answerText: `x ＝ ${boxes}`,
        checkText: `${perBox} · ${boxes} ＋ ${extra} ＝ ${total}`,
        ariaLabel: locale === 'el' ? `Πλήθος κιβωτίων ${boxes}` : `Number of boxes ${boxes}`,
      },
    };
  };
});

// Δεξαμενή 11: Προβλήματα Πολλαπλάσιων (MCQ, 10 εκδοχές)
const POOL_11_MULTIPLES_MCQ = Array.from({ length: 10 }, (_, i) => {
  return (locale) => {
    const mult = 2 + (i % 4);
    const add = randInt(4, 12);
    const x = randInt(6, 15);
    const target = mult * x + add;
    const correct = String(x);
    const options = makeUniqueOptions(correct, [
      String(x + 2),
      String(x - 1),
      String(x + 4),
    ]);
    return {
      type: 'mcq',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΑΡΙΘΜΟΙ' : 'PROBLEMS: NUMBERS',
      question:
        locale === 'el'
          ? `Αν πολλαπλασιάσουμε έναν αριθμό x με το ${mult} και προσθέσουμε ${add}, παίρνουμε ${target}. Ποιος είναι ο αριθμός x;`
          : `If we multiply a number x by ${mult} and add ${add}, we get ${target}. What is the number x?`,
      options,
      correctAnswer: correct,
      solution:
        locale === 'el'
          ? `Αρχική εξίσωση: ${mult} · x ＋ ${add} ＝ ${target} ➔ ${mult} · x ＝ ${target - add} ➔ x ＝ ${x}.`
          : `Initial equation: ${mult} · x ＋ ${add} ＝ ${target} ➔ ${mult} · x ＝ ${target - add} ➔ x ＝ ${x}.`,
      solutionDiagram: {
        equationText: `${mult} · x ＋ ${add} ＝ ${target}`,
        variableText: locale === 'el' ? 'x: άγνωστος αριθμός' : 'x: unknown number',
        answerText: `x ＝ ${x}`,
        checkText: `${mult} · ${x} ＋ ${add} ＝ ${target}`,
        ariaLabel: locale === 'el' ? `Λύση x ＝ ${x}` : `Solution x ＝ ${x}`,
      },
    };
  };
});

// Δεξαμενή 12: Προβλήματα Επιμερισμού (MCQ, 10 εκδοχές)
const POOL_12_MONEY_SPLIT_MCQ = Array.from({ length: 10 }, (_, i) => {
  return (locale) => {
    const diff = 8 + i * 2;
    const smaller = randInt(20, 45);
    const larger = smaller + diff;
    const total = smaller + larger;
    const correct = String(smaller);
    const options = makeUniqueOptions(correct, [
      String(smaller + 6),
      String(smaller - 4),
      String(larger),
    ]);
    return {
      type: 'mcq',
      topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΚΑΤΑΜΕΡΙΣΜΟΣ' : 'PROBLEMS: DISTRIBUTION',
      question:
        locale === 'el'
          ? `Ένα ποσό ${unitSpanHtml(`${total} €`)} μοιράζεται σε δύο μερίδια, ώστε το ένα να είναι κατά ${unitSpanHtml(`${diff} €`)} μεγαλύτερο από το άλλο. Πόσα ευρώ είναι το μικρότερο μερίδιο;`
          : `An amount of ${unitSpanHtml(`${total} €`)} is split into two shares so one is ${unitSpanHtml(`${diff} €`)} greater than the other. How many euros is the smaller share?`,
      options,
      correctAnswer: correct,
      solution:
        locale === 'el'
          ? `Αρχική εξίσωση: x ＋ (x ＋ ${diff}) ＝ ${total} ➔ 2 · x ＋ ${diff} ＝ ${total} ➔ 2 · x ＝ ${total - diff} ➔ x ＝ ${smaller} €.`
          : `Initial equation: x ＋ (x ＋ ${diff}) ＝ ${total} ➔ 2 · x ＋ ${diff} ＝ ${total} ➔ 2 · x ＝ ${total - diff} ➔ x ＝ ${smaller} €.`,
      solutionDiagram: {
        equationText: `2 · x ＋ ${diff} ＝ ${total}`,
        variableText: locale === 'el' ? 'x: μικρότερο μερίδιο (€)' : 'x: smaller share (€)',
        answerText: `x ＝ ${smaller} €`,
        checkText: `${smaller} ＋ ${larger} ＝ ${total}`,
        ariaLabel: locale === 'el' ? `Μικρότερο μερίδιο ${smaller} €` : `Smaller share ${smaller} €`,
      },
    };
  };
});

const POOLS = [
  POOL_1_TRANSPORT,
  POOL_2_AGES,
  POOL_3_RECT_PERIMETER,
  POOL_4_SHOPPING,
  POOL_5_CONSECUTIVE,
  POOL_6_SAVINGS,
  POOL_7_TRIANGLE,
  POOL_8_SERVICES,
  POOL_9_CONSUMPTION,
  POOL_10_PACKAGING,
  POOL_11_MULTIPLES_MCQ,
  POOL_12_MONEY_SPLIT_MCQ,
];

export default function ProblimataEksisoseonAsk() {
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
    const selected = POOLS.map((pool, idx) => {
      const randomGen = pool[Math.floor(Math.random() * pool.length)];
      return {
        id: idx + 1,
        ...randomGen(targetLocale),
      };
    });

    setQuestions(selected);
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
          item: `${baseUrl}/a-gymnasiou/34-problimata-eksisoseon-ask`,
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
          '@id': `${baseUrl}/a-gymnasiou/34-problimata-eksisoseon-ask#quiz`,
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
          href="/a-gymnasiou/34-problimata-eksisoseon"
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

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl p-4 sm:p-6 border transition-all shadow-sm flex flex-col justify-between space-y-4 min-w-0 max-w-full overflow-hidden border-amber-200/80 bg-amber-50/10 ${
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
                        <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded shrink-0">
                          {toCleanUppercase(t.problemBadge)}
                        </span>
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