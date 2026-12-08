import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Layout from '../../components/Layout';

// ============================================================================
// ΚΑΘΑΡΙΣΜΟΣ ΤΟΝΩΝ ΓΙΑ ΚΕΦΑΛΑΙΑ (Διατηρείται μόνο το Α')
// ============================================================================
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

// ============================================================================
// ΜΕΤΑΤΡΟΠΗ ΠΕΡΙΕΧΟΜΕΝΟΥ ΣΕ ΚΑΘΑΡΟ ΑΠΛΟ ΚΕΙΜΕΝΟ ΓΙΑ JSON-LD
// ============================================================================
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

// ============================================================================
// HELPER ΓΙΑ ΚΑΤΑΚΟΡΥΦΗ ΚΛΑΣΜΑΤΙΚΗ ΜΟΡΦΗ ΣΕ HTML STRINGS
// ============================================================================
const fracHtml = (num, den, isNeg = false, small = false) => {
  const numStr = String(num);
  const denStr = String(den);
  const hasMinus = numStr.startsWith('-') || denStr.startsWith('-') || isNeg;
  const displayNum = numStr.replace(/^-/, '');
  const displayDen = denStr.replace(/^-/, '');
  const sizeClass = small ? 'text-[0.8em]' : 'text-[0.86em]';

  return (
    `<span class="inline-grid grid-rows-[1fr_auto_1fr] items-center justify-items-center whitespace-nowrap align-middle mx-0.5 font-mono ${sizeClass} leading-none">` +
    (hasMinus ? `<span class="row-span-3 self-center pr-1 font-bold">－</span>` : ``) +
    `<span class="px-1 pb-0.5 leading-none">${displayNum}</span>` +
    `<span aria-hidden="true" class="w-full h-[1.5px] bg-current my-[1px]"></span>` +
    `<span class="px-1 pt-0.5 leading-none">${displayDen}</span>` +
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
    const numVal = parseInt(String(correct).replace(/[^0-9]/g, ''), 10);
    if (!isNaN(numVal)) {
      const unit = String(correct).includes('cm') ? ' cm' : String(correct).includes('°') ? '°' : '';
      unique.add(`${numVal + count * 5}${unit}`);
    } else {
      unique.add(`${correct} (${count})`);
    }
    count += 1;
  }
  return shuffleArray(Array.from(unique));
};

// ============================================================================
// ΕΠΕΞΗΓΗΜΑΤΙΚΟ ΣΧΗΜΑ SVG ΣΤΗ ΛΥΣΗ (ΜΟΝΟ ΜΕΤΑ ΤΗΝ ΥΠΟΒΟΛΗ)
// ============================================================================
function ParallelLinesDiagram({ spec, locale }) {
  if (!spec) return null;
  const isEn = locale === 'en';
  const kind = spec.kind || 'transversal';

  // Τεμνόμενες ή παράλληλες ευθείες
  if (kind === 'relative') {
    return (
      <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
        <svg
          viewBox="0 0 620 155"
          role="img"
          aria-label={spec.ariaLabel}
          className="w-full max-w-[580px] h-auto mx-auto block select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          {spec.mode === 'parallel' ? (
            <>
              <line x1="120" y1="48" x2="500" y2="48" stroke="#38bdf8" strokeWidth="3" />
              <line x1="120" y1="104" x2="500" y2="104" stroke="#f59e0b" strokeWidth="3" />
              <text x="105" y="52" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="end">
                {isEn ? 'l₁' : 'ε₁'}
              </text>
              <text x="105" y="108" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="end">
                {isEn ? 'l₂' : 'ε₂'}
              </text>
            </>
          ) : spec.mode === 'intersect' ? (
            <>
              <line x1="150" y1="30" x2="470" y2="118" stroke="#38bdf8" strokeWidth="3" />
              <line x1="150" y1="118" x2="470" y2="30" stroke="#f59e0b" strokeWidth="3" />
              <circle cx="310" cy="74" r="5.5" fill="#34d399" />
              <text x="310" y="56" fill="#6ee7b7" fontSize="12" fontWeight="bold" textAnchor="middle">
                {isEn ? 'P' : 'Σ'}
              </text>
            </>
          ) : (
            <>
              <line x1="120" y1="74" x2="500" y2="74" stroke="#38bdf8" strokeWidth="3.5" />
              <line x1="120" y1="80" x2="500" y2="80" stroke="#34d399" strokeWidth="2.5" strokeDasharray="8 4" />
            </>
          )}
          <text x="310" y="142" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.summary}
          </text>
        </svg>
      </div>
    );
  }

  // Δύο παράλληλες ευθείες που τέμνονται από τρίτη (τέμνουσα)
  return (
    <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
      <svg
        viewBox="0 0 620 175"
        role="img"
        aria-label={spec.ariaLabel}
        className="w-full max-w-[580px] h-auto mx-auto block select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Παράλληλες ευθείες */}
        <line x1="90" y1="48" x2="530" y2="48" stroke="#38bdf8" strokeWidth="3" />
        <line x1="90" y1="124" x2="530" y2="124" stroke="#38bdf8" strokeWidth="3" />

        {/* Τέμνουσα ευθεία */}
        <line x1="215" y1="18" x2="405" y2="152" stroke="#f59e0b" strokeWidth="3" />

        <text x="76" y="52" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="end">
          {isEn ? 'l₁' : 'ε₁'}
        </text>
        <text x="76" y="128" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="end">
          {isEn ? 'l₂' : 'ε₂'}
        </text>

        <text x="275" y="40" fill="#fde68a" fontSize="11.5" fontWeight="bold" textAnchor="middle">
          {spec.topAngle || ''}
        </text>
        <text x="358" y="116" fill="#6ee7b7" fontSize="11.5" fontWeight="bold" textAnchor="middle">
          {spec.bottomAngle || ''}
        </text>

        <text x="310" y="166" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
          {spec.summary}
        </text>
      </svg>
    </div>
  );
}

// ============================================================================
// ΣΥΓΚΕΝΤΡΩΤΙΚΟ ΑΝΤΙΚΕΙΜΕΝΟ I18N (el / en)
// ============================================================================
const I18N = {
  el: {
    metaTitle: "Ασκήσεις: Σχετικές Θέσεις Ευθειών & Γωνίες Παραλλήλων | Α' Γυμνασίου",
    metaDesc:
      "12 επιλεγμένες ασκήσεις σε παράλληλες ευθείες, απόσταση παραλλήλων, εντός εναλλάξ, αντίστοιχες και εντός επί τα αυτά γωνίες για την Α' Γυμνασίου.",
    navGrade: "Α' Γυμνασίου",
    btnTheory: 'ΘΕΩΡΙΑ',
    badge: "Α' ΓΥΜΝΑΣΙΟΥ • ΚΕΦΑΛΑΙΟ ΓΕΩΜΕΤΡΙΑΣ 04 • ΕΞΑΣΚΗΣΗ",
    title: 'Σχετικές Θέσεις Ευθειών & Γωνίες Παραλλήλων: Ασκήσεις',
    subtitle:
      'Επίλυσε 12 αυτόνομες ασκήσεις στις παράλληλες ευθείες, στα ζεύγη γωνιών και στα κριτήρια παραλληλίας. Πάτησε «ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ» για βαθμολογία και επεξηγηματικά σχήματα.',
    checkBtn: 'ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ',
    newBtn: 'ΝΕΕΣ ΑΣΚΗΣΕΙΣ',
    btnCheckShort: 'ΕΛΕΓΧΟΣ',
    placeholder: 'Γράψε την απάντηση...',
    finalScore: 'ΤΕΛΙΚΟ ΣΚΟΡ',
    progress: 'ΠΡΟΟΔΟΣ',
    success: 'ΕΠΙΤΥΧΙΑ',
    retry: 'ΕΠΑΝΑΛΗΨΗ',
    correctLabel: 'ΣΩΣΤΟ',
    wrongLabel: 'ΛΑΘΟΣ',
    correctAnswerLabel: 'ΣΩΣΤΗ ΑΠΑΝΤΗΣΗ:',
    problemBadge: 'ΠΡΟΒΛΗΜΑ',
    breadcrumbHome: 'Αρχική',
    breadcrumbCurrent: 'Ασκήσεις: Σχετικές Θέσεις Ευθειών & Γωνίες Παραλλήλων',
  },
  en: {
    metaTitle: 'Exercises: Lines Relative Positions & Parallel Angles | Grade 7',
    metaDesc:
      '12 selected exercises on parallel lines, distance between parallels, alternate interior, corresponding, and consecutive interior angles for Grade 7.',
    navGrade: 'Grade 7',
    btnTheory: 'THEORY',
    badge: 'GRADE 7 • GEOMETRY CHAPTER 04 • PRACTICE',
    title: 'Lines Relative Positions & Parallel Angles: Exercises',
    subtitle:
      'Solve 12 standalone exercises on parallel lines, angle pairs, and parallelism criteria. Click "CHECK ANSWERS" for your score and explanatory diagrams.',
    checkBtn: 'CHECK ANSWERS',
    newBtn: 'NEW EXERCISES',
    btnCheckShort: 'CHECK',
    placeholder: 'Enter your answer...',
    finalScore: 'FINAL SCORE',
    progress: 'PROGRESS',
    success: 'SUCCESS',
    retry: 'RETRY',
    correctLabel: 'CORRECT',
    wrongLabel: 'WRONG',
    correctAnswerLabel: 'CORRECT ANSWER:',
    problemBadge: 'PROBLEM',
    breadcrumbHome: 'Home',
    breadcrumbCurrent: 'Exercises: Lines Relative Positions & Parallel Angles',
  },
};

// ============================================================================
// 12 ΔΕΞΑΜΕΝΕΣ (≥10 ΕΚΔΟΣΕΙΣ ΑΝΑ ΔΕΞΑΜΕΝΗ ΜΕ i18n)
// ============================================================================

const POOL_1_REL_POSITIONS = [
  (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΣΧΕΤΙΚΕΣ ΘΕΣΕΙΣ: ΠΑΡΑΛΛΗΛΕΣ' : 'RELATIVE POSITIONS: PARALLEL',
    question:
      loc === 'el'
        ? 'Δύο ευθείες στο ίδιο επίπεδο που <strong>δεν έχουν κανένα κοινό σημείο</strong> ονομάζονται:'
        : 'Two lines in the same plane that <strong>have no common points</strong> are called:',
    options: makeUniqueOptions(
      loc === 'el' ? 'Παράλληλες ευθείες' : 'Parallel lines',
      [
        loc === 'el' ? 'Τεμνόμενες ευθείες' : 'Intersecting lines',
        loc === 'el' ? 'Κάθετες ευθείες' : 'Perpendicular lines',
        loc === 'el' ? 'Ταυτιζόμενες ευθείες' : 'Coincident lines',
      ]
    ),
    correctAnswer: loc === 'el' ? 'Παράλληλες ευθείες' : 'Parallel lines',
    solution:
      loc === 'el'
        ? 'Δύο ευθείες του ίδιου επιπέδου χωρίς κανένα κοινό σημείο είναι παράλληλες.'
        : 'Two lines in the same plane with no common points are parallel.',
    diagram: {
      kind: 'relative',
      mode: 'parallel',
      summary: loc === 'el' ? 'Παράλληλες ευθείες ε₁ // ε₂' : 'Parallel lines l₁ // l₂',
      ariaLabel: loc === 'el' ? 'Δύο παράλληλες ευθείες' : 'Two parallel lines',
    },
  }),
  (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΣΧΕΤΙΚΕΣ ΘΕΣΕΙΣ: ΤΕΜΝΟΜΕΝΕΣ' : 'RELATIVE POSITIONS: INTERSECTING',
    question:
      loc === 'el'
        ? 'Πόσα κοινά σημεία έχουν δύο <strong>τεμνόμενες</strong> ευθείες στο επίπεδο;'
        : 'How many points of intersection do two <strong>intersecting</strong> lines have in a plane?',
    options: makeUniqueOptions(
      loc === 'el' ? 'Ακριβώς 1 κοινό σημείο' : 'Exactly 1 common point',
      [
        loc === 'el' ? '2 κοινά σημεία' : '2 common points',
        loc === 'el' ? 'Άπειρα κοινά σημεία' : 'Infinitely many common points',
        loc === 'el' ? 'Κανένα κοινό σημείο' : 'No common points',
      ]
    ),
    correctAnswer: loc === 'el' ? 'Ακριβώς 1 κοινό σημείο' : 'Exactly 1 common point',
    solution:
      loc === 'el'
        ? 'Δύο τεμνόμενες ευθείες έχουν ακριβώς 1 κοινό σημείο.'
        : 'Two intersecting lines share exactly 1 common point.',
    diagram: {
      kind: 'relative',
      mode: 'intersect',
      summary: loc === 'el' ? '1 κοινό σημείο τομής' : '1 common intersection point',
      ariaLabel: loc === 'el' ? 'Δύο τεμνόμενες ευθείες' : 'Two intersecting lines',
    },
  }),
  ...Array.from({ length: 8 }, (_, i) => (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΣΧΕΤΙΚΕΣ ΘΕΣΕΙΣ: ΤΑΥΤΙΖΟΜΕΝΕΣ' : 'RELATIVE POSITIONS: COINCIDENT',
    question:
      loc === 'el'
        ? 'Αν δύο ευθείες έχουν <strong>δύο διαφορετικά κοινά σημεία</strong> στο επίπεδο, τότε:'
        : 'If two lines share <strong>two distinct points</strong> in a plane, then:',
    options: makeUniqueOptions(
      loc === 'el' ? 'Ταυτίζονται πλήρως (έχουν άπειρα κοινά σημεία)' : 'They are coincident (share infinitely many points)',
      [
        loc === 'el' ? 'Είναι παράλληλες' : 'They are parallel',
        loc === 'el' ? 'Είναι κάθετες' : 'They are perpendicular',
        loc === 'el' ? 'Τέμνονται υπό οξεία γωνία' : 'They intersect at an acute angle',
      ]
    ),
    correctAnswer:
      loc === 'el' ? 'Ταυτίζονται πλήρως (έχουν άπειρα κοινά σημεία)' : 'They are coincident (share infinitely many points)',
    solution:
      loc === 'el'
        ? 'Από δύο σημεία περνά μία ευθεία, οπότε οι δύο ευθείες ταυτίζονται.'
        : 'Through two points passes one line, so the two lines coincide.',
    diagram: {
      kind: 'relative',
      mode: 'coincident',
      summary: loc === 'el' ? 'Ταυτιζόμενες ευθείες' : 'Coincident lines',
      ariaLabel: loc === 'el' ? 'Ταυτιζόμενες ευθείες στο επίπεδο' : 'Coincident lines in plane',
    },
  })),
];

const POOL_2_PARALLEL_DISTANCE = Array.from({ length: 10 }, (_, i) => (loc) => {
  const dist = 6 + i;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΑΠΟΣΤΑΣΗ ΠΑΡΑΛΛΗΛΩΝ' : 'DISTANCE OF PARALLELS',
    question:
      loc === 'el'
        ? `Δύο παράλληλες ευθείες ε₁ // ε₂ απέχουν σε ένα σημείο απόσταση ${unitSpanHtml(`${numFmt(dist)} cm`)}. Ποιο είναι το μήκος ενός άλλου κάθετου τμήματος ανάμεσα στις δύο ευθείες σε cm;`
        : `Two parallel lines l₁ // l₂ are separated by a distance of ${unitSpanHtml(`${numFmt(dist)} cm`)} at one point. What is the length of another perpendicular segment between the lines in cm?`,
    correctAnswer: String(dist),
    solution:
      loc === 'el'
        ? `Η απόσταση παράλληλων ευθειών είναι σταθερή: ${numFmt(dist)} cm.`
        : `Distance between parallel lines is constant: ${numFmt(dist)} cm.`,
    diagram: {
      kind: 'relative',
      mode: 'parallel',
      summary: `${numFmt(dist)} cm`,
      ariaLabel: loc === 'el' ? `Απόσταση παράλληλων ευθειών ${numFmt(dist)} cm` : `Distance between parallels ${numFmt(dist)} cm`,
    },
  };
});

const POOL_3_ALT_INTERIOR_INPUT = Array.from({ length: 10 }, (_, i) => (loc) => {
  const angle = 42 + i * 3;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΕΝΤΟΣ ΕΝΑΛΛΑΞ ΓΩΝΙΕΣ' : 'ALTERNATE INTERIOR ANGLES',
    question:
      loc === 'el'
        ? `Παράλληλες ε₁ // ε₂ τέμνονται από ε₃. Αν μία εσωτερική γωνία είναι ${unitSpanHtml(`${numFmt(angle)}°`)}, πόσο είναι η <strong>εντός εναλλάξ</strong> γωνία της σε μοίρες;`
        : `Parallel lines l₁ // l₂ are cut by l₃. If one interior angle is ${unitSpanHtml(`${numFmt(angle)}°`)}, what is its <strong>alternate interior</strong> angle in degrees?`,
    correctAnswer: String(angle),
    solution:
      loc === 'el'
        ? `Οι εντός εναλλάξ γωνίες παραλλήλων είναι ίσες: ${numFmt(angle)}°.`
        : `Alternate interior angles of parallels are equal: ${numFmt(angle)}°.`,
    diagram: {
      kind: 'transversal',
      topAngle: `${numFmt(angle)}°`,
      bottomAngle: `${numFmt(angle)}°`,
      summary: `${numFmt(angle)}° ＝ ${numFmt(angle)}°`,
      ariaLabel: loc === 'el' ? `Εντός εναλλάξ γωνίες ${numFmt(angle)}°` : `Alternate interior angles of ${numFmt(angle)}°`,
    },
  };
});

const POOL_4_CORRESPONDING_INPUT = Array.from({ length: 10 }, (_, i) => (loc) => {
  const angle = 54 + i * 2;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΕΝΤΟΣ ΕΚΤΟΣ ΚΑΙ ΕΠΙ ΤΑ ΑΥΤΑ' : 'CORRESPONDING ANGLES',
    question:
      loc === 'el'
        ? `Παράλληλες ευθείες τέμνονται από τέμνουσα. Αν μία γωνία είναι ${unitSpanHtml(`${numFmt(angle)}°`)}, πόσο είναι η <strong>αντίστοιχη (εντός, εκτός και επί τα αυτά)</strong> της σε μοίρες;`
        : `Parallel lines are cut by a transversal. If one angle is ${unitSpanHtml(`${numFmt(angle)}°`)}, what is its <strong>corresponding</strong> angle in degrees?`,
    correctAnswer: String(angle),
    solution:
      loc === 'el'
        ? `Οι αντίστοιχες γωνίες παραλλήλων είναι ίσες: ${numFmt(angle)}°.`
        : `Corresponding angles of parallel lines are equal: ${numFmt(angle)}°.`,
    diagram: {
      kind: 'transversal',
      topAngle: `${numFmt(angle)}°`,
      bottomAngle: `${numFmt(angle)}°`,
      summary: `${numFmt(angle)}° ＝ ${numFmt(angle)}°`,
      ariaLabel: loc === 'el' ? `Αντίστοιχες γωνίες ${numFmt(angle)}°` : `Corresponding angles of ${numFmt(angle)}°`,
    },
  };
});

const POOL_5_CONSECUTIVE_INTERIOR = Array.from({ length: 10 }, (_, i) => (loc) => {
  const angle1 = 48 + i * 4;
  const angle2 = 180 - angle1;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΕΝΤΟΣ ΚΑΙ ΕΠΙ ΤΑ ΑΥΤΑ' : 'CONSECUTIVE INTERIOR ANGLES',
    question:
      loc === 'el'
        ? `Παράλληλες ευθείες τέμνονται από τρίτη. Αν μία εσωτερική γωνία είναι ${unitSpanHtml(`${numFmt(angle1)}°`)}, πόσο είναι η <strong>εντός και επί τα αυτά</strong> γωνία της σε μοίρες;`
        : `Parallel lines are cut by a transversal. If one interior angle is ${unitSpanHtml(`${numFmt(angle1)}°`)}, what is its <strong>consecutive interior</strong> angle in degrees?`,
    correctAnswer: String(angle2),
    solution:
      loc === 'el'
        ? `180° － ${numFmt(angle1)}° ＝ ${numFmt(angle2)}°.`
        : `180° － ${numFmt(angle1)}° ＝ ${numFmt(angle2)}°.`,
    diagram: {
      kind: 'transversal',
      topAngle: `${numFmt(angle1)}°`,
      bottomAngle: `${numFmt(angle2)}°`,
      summary: `${numFmt(angle1)}° ＋ ${numFmt(angle2)}° ＝ 180°`,
      ariaLabel: loc === 'el' ? `Εντός και επί τα αυτά γωνίες ${numFmt(angle1)}° και ${numFmt(angle2)}°` : `Consecutive interior angles ${numFmt(angle1)}° and ${numFmt(angle2)}°`,
    },
  };
});

const POOL_6_PAIR_SHAPE_MCQ = [
  (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΑΝΑΓΝΩΡΙΣΗ ΖΕΥΓΟΥΣ: ΣΧΗΜΑ Z' : 'PAIR RECOGNITION: SHAPE Z',
    question:
      loc === 'el'
        ? 'Ποιο ζεύγος γωνιών δύο παράλληλων που τέμνονται από τρίτη ευθεία σχηματίζει το γράμμα <strong>«Ζ»</strong>;'
        : 'Which pair of angles formed by two parallel lines and a transversal outlines the letter <strong>"Z"</strong>?',
    options: makeUniqueOptions(
      loc === 'el' ? 'Οι εντός εναλλάξ γωνίες' : 'Alternate interior angles',
      [
        loc === 'el' ? 'Οι εντός και επί τα αυτά γωνίες' : 'Consecutive interior angles',
        loc === 'el' ? 'Οι εντός, εκτός και επί τα αυτά γωνίες' : 'Corresponding angles',
        loc === 'el' ? 'Οι κατακορυφήν γωνίες' : 'Vertically opposite angles',
      ]
    ),
    correctAnswer: loc === 'el' ? 'Οι εντός εναλλάξ γωνίες' : 'Alternate interior angles',
    solution:
      loc === 'el'
        ? 'Οι εντός εναλλάξ γωνίες σχηματίζουν σχήμα Ζ και είναι ίσες.'
        : 'Alternate interior angles form a Z shape and are equal.',
    diagram: {
      kind: 'transversal',
      topAngle: 'Ζ',
      bottomAngle: 'Ζ',
      summary: loc === 'el' ? 'Εντός εναλλάξ (σχήμα Ζ)' : 'Alternate interior (Z shape)',
      ariaLabel: loc === 'el' ? 'Σχήμα Ζ εντός εναλλάξ γωνιών' : 'Z shape of alternate interior angles',
    },
  }),
  (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΑΝΑΓΝΩΡΙΣΗ ΖΕΥΓΟΥΣ: ΣΧΗΜΑ F' : 'PAIR RECOGNITION: SHAPE F',
    question:
      loc === 'el'
        ? 'Ποιο ζεύγος γωνιών δύο παράλληλων που τέμνονται από τρίτη ευθεία σχηματίζει το γράμμα <strong>«F»</strong>;'
        : 'Which pair of angles formed by two parallel lines and a transversal outlines the letter <strong>"F"</strong>?',
    options: makeUniqueOptions(
      loc === 'el' ? 'Οι εντός, εκτός και επί τα αυτά (αντίστοιχες)' : 'Corresponding angles',
      [
        loc === 'el' ? 'Οι εντός εναλλάξ' : 'Alternate interior angles',
        loc === 'el' ? 'Οι εντός και επί τα αυτά' : 'Consecutive interior angles',
        loc === 'el' ? 'Οι παραπληρωματικές εφεξής' : 'Adjacent supplementary angles',
      ]
    ),
    correctAnswer: loc === 'el' ? 'Οι εντός, εκτός και επί τα αυτά (αντίστοιχες)' : 'Corresponding angles',
    solution:
      loc === 'el'
        ? 'Οι αντίστοιχες γωνίες σχηματίζουν σχήμα F και είναι ίσες.'
        : 'Corresponding angles form an F shape and are equal.',
    diagram: {
      kind: 'transversal',
      topAngle: 'F',
      bottomAngle: 'F',
      summary: loc === 'el' ? 'Αντίστοιχες γωνίες (σχήμα F)' : 'Corresponding angles (F shape)',
      ariaLabel: loc === 'el' ? 'Σχήμα F αντίστοιχων γωνιών' : 'F shape of corresponding angles',
    },
  }),
  ...Array.from({ length: 8 }, (_, i) => (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΑΝΑΓΝΩΡΙΣΗ ΖΕΥΓΟΥΣ: ΣΧΗΜΑ C' : 'PAIR RECOGNITION: SHAPE C',
    question:
      loc === 'el'
        ? 'Ποιο ζεύγος γωνιών δύο παράλληλων που τέμνονται από τρίτη ευθεία σχηματίζει το γράμμα <strong>«C» (ή «U»)</strong>;'
        : 'Which pair of angles formed by two parallel lines and a transversal outlines the letter <strong>"C" (or "U")</strong>?',
    options: makeUniqueOptions(
      loc === 'el' ? 'Οι εντός και επί τα αυτά γωνίες' : 'Consecutive interior angles',
      [
        loc === 'el' ? 'Οι εντός εναλλάξ γωνίες' : 'Alternate interior angles',
        loc === 'el' ? 'Οι εντός, εκτός και επί τα αυτά γωνίες' : 'Corresponding angles',
        loc === 'el' ? 'Οι κατακορυφήν γωνίες' : 'Vertically opposite angles',
      ]
    ),
    correctAnswer: loc === 'el' ? 'Οι εντός και επί τα αυτά γωνίες' : 'Consecutive interior angles',
    solution:
      loc === 'el'
        ? 'Οι εντός και επί τα αυτά γωνίες σχηματίζουν σχήμα C και έχουν άθροισμα 180°.'
        : 'Consecutive interior angles form a C shape and sum to 180°.',
    diagram: {
      kind: 'transversal',
      topAngle: 'C',
      bottomAngle: 'C',
      summary: loc === 'el' ? 'Εντός και επί τα αυτά (σχήμα C)' : 'Consecutive interior (C shape)',
      ariaLabel: loc === 'el' ? 'Σχήμα C εντός και επί τα αυτά γωνιών' : 'C shape of consecutive interior angles',
    },
  })),
];

const POOL_7_ALT_EXTERIOR_INPUT = Array.from({ length: 10 }, (_, i) => (loc) => {
  const angle = 62 + i * 3;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΕΚΤΟΣ ΕΝΑΛΛΑΞ ΓΩΝΙΕΣ' : 'ALTERNATE EXTERIOR ANGLES',
    question:
      loc === 'el'
        ? `Παράλληλες ευθείες τέμνονται από τρίτη. Αν μία εξωτερική γωνία είναι ${unitSpanHtml(`${numFmt(angle)}°`)}, πόσο είναι η <strong>εκτός εναλλάξ</strong> γωνία της σε μοίρες;`
        : `Parallel lines are cut by a transversal. If one exterior angle is ${unitSpanHtml(`${numFmt(angle)}°`)}, what is its <strong>alternate exterior</strong> angle in degrees?`,
    correctAnswer: String(angle),
    solution:
      loc === 'el'
        ? `Οι εκτός εναλλάξ γωνίες παραλλήλων είναι ίσες: ${numFmt(angle)}°.`
        : `Alternate exterior angles of parallels are equal: ${numFmt(angle)}°.`,
    diagram: {
      kind: 'transversal',
      topAngle: `${numFmt(angle)}°`,
      bottomAngle: `${numFmt(angle)}°`,
      summary: `${numFmt(angle)}° ＝ ${numFmt(angle)}°`,
      ariaLabel: loc === 'el' ? `Εκτός εναλλάξ γωνίες ${numFmt(angle)}°` : `Alternate exterior angles of ${numFmt(angle)}°`,
    },
  };
});

const POOL_8_CONSECUTIVE_EXTERIOR = Array.from({ length: 10 }, (_, i) => (loc) => {
  const a = 55 + i * 2;
  const b = 180 - a;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΕΚΤΟΣ ΚΑΙ ΕΠΙ ΤΑ ΑΥΤΑ' : 'CONSECUTIVE EXTERIOR ANGLES',
    question:
      loc === 'el'
        ? `Παράλληλες ευθείες τέμνονται από τρίτη. Αν μία εξωτερική γωνία είναι ${unitSpanHtml(`${numFmt(a)}°`)}, ποιο είναι το μέτρο της <strong>εκτός και επί τα αυτά</strong> γωνίας της σε μοίρες;`
        : `Parallel lines are cut by a transversal. If one exterior angle is ${unitSpanHtml(`${numFmt(a)}°`)}, what is its <strong>consecutive exterior</strong> angle in degrees?`,
    correctAnswer: String(b),
    solution:
      loc === 'el'
        ? `180° － ${numFmt(a)}° ＝ ${numFmt(b)}°.`
        : `180° － ${numFmt(a)}° ＝ ${numFmt(b)}°.`,
    diagram: {
      kind: 'transversal',
      topAngle: `${numFmt(a)}°`,
      bottomAngle: `${numFmt(b)}°`,
      summary: `${numFmt(a)}° ＋ ${numFmt(b)}° ＝ 180°`,
      ariaLabel: loc === 'el' ? `Εκτός και επί τα αυτά γωνίες ${numFmt(a)}° και ${numFmt(b)}°` : `Consecutive exterior angles ${numFmt(a)}° and ${numFmt(b)}°`,
    },
  };
});

const POOL_9_PARALLEL_CRITERIA_MCQ = Array.from({ length: 10 }, (_, i) => (loc) => {
  const ang1 = 65 + (i % 5) * 5;
  const isParallel = i % 2 === 0;
  const ang2 = isParallel ? ang1 : ang1 + 8;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  const correct = isParallel
    ? loc === 'el' ? 'Ναι, είναι παράλληλες' : 'Yes, they are parallel'
    : loc === 'el' ? 'Όχι, δεν είναι παράλληλες' : 'No, they are not parallel';

  const wrongOption = isParallel
    ? loc === 'el' ? 'Όχι, δεν είναι παράλληλες' : 'No, they are not parallel'
    : loc === 'el' ? 'Ναι, είναι παράλληλες' : 'Yes, they are parallel';

  return {
    type: 'mcq',
    topic: loc === 'el' ? 'ΚΡΙΤΗΡΙΟ ΠΑΡΑΛΛΗΛΙΑΣ' : 'PARALLELISM CRITERION',
    question:
      loc === 'el'
        ? `Δύο ευθείες ε₁ και ε₂ τέμνονται από τρίτη ευθεία σχηματίζοντας γωνίες εντός εναλλάξ ${unitSpanHtml(`${numFmt(ang1)}°`)} και ${unitSpanHtml(`${numFmt(ang2)}°`)}. Είναι οι ε₁ και ε₂ παράλληλες;`
        : `Two lines l₁ and l₂ are cut by a transversal forming alternate interior angles of ${unitSpanHtml(`${numFmt(ang1)}°`)} and ${unitSpanHtml(`${numFmt(ang2)}°`)}. Are l₁ and l₂ parallel?`,
    options: makeUniqueOptions(correct, [
      wrongOption,
      loc === 'el' ? 'Είναι πάντοτε κάθετες' : 'They are always perpendicular',
      loc === 'el' ? 'Δεν μπορούμε να γνωρίζουμε' : 'Cannot be determined',
    ]),
    correctAnswer: correct,
    solution:
      loc === 'el'
        ? isParallel
          ? `Επειδή ${numFmt(ang1)}° ＝ ${numFmt(ang2)}°, οι ευθείες είναι παράλληλες.`
          : `Επειδή ${numFmt(ang1)}° ≠ ${numFmt(ang2)}°, οι ευθείες δεν είναι παράλληλες.`
        : isParallel
        ? `Since ${numFmt(ang1)}° ＝ ${numFmt(ang2)}°, the lines are parallel.`
        : `Since ${numFmt(ang1)}° ≠ ${numFmt(ang2)}°, the lines are not parallel.`,
    diagram: {
      kind: 'transversal',
      topAngle: `${numFmt(ang1)}°`,
      bottomAngle: `${numFmt(ang2)}°`,
      summary: correct,
      ariaLabel: loc === 'el' ? `Κριτήριο παραλληλίας με γωνίες ${numFmt(ang1)}° και ${numFmt(ang2)}°` : `Parallelism check with ${numFmt(ang1)}° and ${numFmt(ang2)}°`,
    },
  };
});

const POOL_10_ACUTE_TO_OBTUSE = Array.from({ length: 10 }, (_, i) => (loc) => {
  const acute = 38 + i * 4;
  const obtuse = 180 - acute;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΥΠΟΛΟΓΙΣΜΟΣ 8 ΓΩΝΙΩΝ' : 'CALCULATION OF 8 ANGLES',
    question:
      loc === 'el'
        ? `Σε δύο παράλληλες με τέμνουσα, μία οξεία γωνία είναι ${unitSpanHtml(`${numFmt(acute)}°`)}. Πόσο είναι καθεμία από τις <strong>αμβλείες γωνίες</strong> σε μοίρες;`
        : `In two parallel lines cut by a transversal, one acute angle is ${unitSpanHtml(`${numFmt(acute)}°`)}. What is each <strong>obtuse angle</strong> in degrees?`,
    correctAnswer: String(obtuse),
    solution:
      loc === 'el'
        ? `180° － ${numFmt(acute)}° ＝ ${numFmt(obtuse)}°.`
        : `180° － ${numFmt(acute)}° ＝ ${numFmt(obtuse)}°.`,
    diagram: {
      kind: 'transversal',
      topAngle: `${numFmt(acute)}°`,
      bottomAngle: `${numFmt(obtuse)}°`,
      summary: `${numFmt(obtuse)}°`,
      ariaLabel: loc === 'el' ? `Αμβλεία γωνία ${numFmt(obtuse)}° σε παράλληλες με τέμνουσα` : `Obtuse angle ${numFmt(obtuse)}° in parallel lines`,
    },
  };
});

const POOL_11_REAL_TRUSS_PROBLEM = Array.from({ length: 10 }, (_, i) => (loc) => {
  const angle = 46 + i * 3;
  const supp = 180 - angle;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΜΕΤΑΛΛΙΚΟ ΖΕΥΚΤΟ' : 'PROBLEMS: STEEL TRUSS',
    question:
      loc === 'el'
        ? `Σε μεταλλικό δικτύωμα γέφυρας δύο οριζόντιες δοκοί ε₁ // ε₂ τέμνονται από λοξή δοκό. Αν η οξεία γωνία στην κάτω δοκό είναι ${unitSpanHtml(`${numFmt(angle)}°`)}, πόσο είναι η <strong>εντός και επί τα αυτά</strong> αμβλεία γωνία στην πάνω δοκό σε μοίρες;`
        : `In a bridge truss, two horizontal beams l₁ // l₂ are cut by an inclined brace. If the acute angle on the lower beam is ${unitSpanHtml(`${numFmt(angle)}°`)}, what is the <strong>consecutive interior</strong> obtuse angle on the upper beam in degrees?`,
    correctAnswer: String(supp),
    solution:
      loc === 'el'
        ? `180° － ${numFmt(angle)}° ＝ ${numFmt(supp)}°.`
        : `180° － ${numFmt(angle)}° ＝ ${numFmt(supp)}°.`,
    diagram: {
      kind: 'transversal',
      topAngle: `${numFmt(supp)}°`,
      bottomAngle: `${numFmt(angle)}°`,
      summary: `${numFmt(supp)}°`,
      ariaLabel: loc === 'el' ? `Δοκοί δικτυώματος με γωνίες ${numFmt(supp)}° και ${numFmt(angle)}°` : `Truss beams with angles ${numFmt(supp)}° and ${numFmt(angle)}°`,
    },
  };
});

const POOL_12_REAL_ALIGNMENT = Array.from({ length: 10 }, (_, i) => (loc) => {
  const targetAngle = 58 + i * 2;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΕΥΘΥΓΡΑΜΜΙΣΗ' : 'PROBLEMS: ALIGNMENT',
    question:
      loc === 'el'
        ? `Δύο γραμμές ε₁, ε₂ ρυθμίζονται παράλληλες. Μια ευθεία οδηγός τέμνει την ε₁ υπό γωνία ${unitSpanHtml(`${numFmt(targetAngle)}°`)}. Σε πόσες μοίρες πρέπει να οριστεί η <strong>εντός εναλλάξ</strong> γωνία στην ε₂;`
        : `Two rows l₁, l₂ are aligned parallel. A guide line intersects l₁ at ${unitSpanHtml(`${numFmt(targetAngle)}°`)}. At how many degrees should the <strong>alternate interior</strong> angle on l₂ be set?`,
    correctAnswer: String(targetAngle),
    solution:
      loc === 'el'
        ? `Για παραλληλία οι εντός εναλλάξ γωνίες είναι ίσες: ${numFmt(targetAngle)}°.`
        : `For parallelism, alternate interior angles are equal: ${numFmt(targetAngle)}°.`,
    diagram: {
      kind: 'transversal',
      topAngle: `${numFmt(targetAngle)}°`,
      bottomAngle: `${numFmt(targetAngle)}°`,
      summary: `${numFmt(targetAngle)}°`,
      ariaLabel: loc === 'el' ? `Ευθυγράμμιση παράλληλων γραμμών υπό ${numFmt(targetAngle)}°` : `Parallel alignment at ${numFmt(targetAngle)}°`,
    },
  };
});

const POOLS = [
  POOL_1_REL_POSITIONS,
  POOL_2_PARALLEL_DISTANCE,
  POOL_3_ALT_INTERIOR_INPUT,
  POOL_4_CORRESPONDING_INPUT,
  POOL_5_CONSECUTIVE_INTERIOR,
  POOL_6_PAIR_SHAPE_MCQ,
  POOL_7_ALT_EXTERIOR_INPUT,
  POOL_8_CONSECUTIVE_EXTERIOR,
  POOL_9_PARALLEL_CRITERIA_MCQ,
  POOL_10_ACUTE_TO_OBTUSE,
  POOL_11_REAL_TRUSS_PROBLEM,
  POOL_12_REAL_ALIGNMENT,
];

export default function TheseisEutheionAsk() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale] || I18N.el;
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
    let clean = val.replace(/\./g, ',');
    clean = clean.replace(/[^0-9,]/g, '');

    const commaCount = (clean.match(/,/g) || []).length;
    if (commaCount > 1) {
      const parts = clean.split(',');
      clean = `${parts[0]},${parts.slice(1).join('')}`;
    }

    if (clean.length > 10) return;

    setUserAnswers((prev) => ({ ...prev, [id]: clean }));
  };

  const handleMCQSelect = (id, option) => {
    if (isSubmitted) return;
    setUserAnswers((prev) => ({ ...prev, [id]: option }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitted) return;

    let totalCorrect = 0;
    questions.forEach((q) => {
      const rawUser = userAnswers[q.id] || '';
      const rawCorrect = extractPlainText(q.correctAnswer || '');

      if (q.type === 'input') {
        const numUser = parseFloat(String(rawUser).trim().replace(/\s+/g, '').replace(/,/g, '.'));
        const numCorrect = parseFloat(String(rawCorrect).trim().replace(/\s+/g, '').replace(/,/g, '.'));

        if (!isNaN(numUser) && !isNaN(numCorrect)) {
          if (Math.abs(numUser - numCorrect) <= 0.05) {
            totalCorrect += 1;
          }
        }
      } else {
        const cleanUser = String(rawUser).trim().toUpperCase().replace(/\s+/g, '');
        const cleanCorrect = String(rawCorrect).trim().toUpperCase().replace(/\s+/g, '');
        if (cleanUser === cleanCorrect) {
          totalCorrect += 1;
        }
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
          name: t.navGrade,
          item: `${baseUrl}/a-gymnasiou`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: t.breadcrumbCurrent,
          item: `${baseUrl}/a-gymnasiou/38-theseis-eutheion-ask`,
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
          '@id': `${baseUrl}/a-gymnasiou/38-theseis-eutheion-ask#quiz`,
          name: extractPlainText(t.metaTitle),
          description: extractPlainText(t.metaDesc),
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
      title={t.metaTitle}
      description={t.metaDesc}
      backUrl="/a-gymnasiou"
      backText={t.navGrade}
      hideFooter={true}
      actionButton={
        <Link
          href="/a-gymnasiou/38-theseis-eutheion"
          locale={locale}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-xs sm:text-sm transition-all shadow-md shrink-0"
        >
          <span>{toCleanUppercase(t.btnTheory)}</span>
        </Link>
      }
    >
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdData }}
        />
      </Head>

      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] mx-auto px-3 sm:px-6 lg:px-12 2xl:px-16 4k:px-24 py-6 pb-32 sm:pb-36 space-y-8 overflow-x-hidden box-border">
        {/* Banner Header */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-800 text-white p-5 sm:p-10 shadow-xl border border-indigo-700/50 min-w-0">
          <div className="max-w-4xl space-y-3 min-w-0">
            <span className="inline-block px-3 py-1 rounded-full text-xs sm:text-sm font-bold tracking-wider bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 break-words [overflow-wrap:anywhere]">
              {toCleanUppercase(t.badge)}
            </span>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white break-words [overflow-wrap:anywhere]">
              {t.title}
            </h1>
            <p className="text-sm sm:text-base text-indigo-100/90 leading-relaxed break-words [overflow-wrap:anywhere]">
              {t.subtitle}
            </p>
          </div>
        </section>

        {/* Φόρμα Ασκήσεων */}
        <form onSubmit={handleSubmit} className="space-y-6 min-w-0">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 sm:gap-6 min-w-0">
            {questions.map((q) => {
              const rawUser = userAnswers[q.id] || '';
              const rawCorrect = extractPlainText(q.correctAnswer || '');

              let isCorrect = false;
              if (isSubmitted) {
                if (q.type === 'input') {
                  const numUser = parseFloat(String(rawUser).trim().replace(/\s+/g, '').replace(/,/g, '.'));
                  const numCorrect = parseFloat(String(rawCorrect).trim().replace(/\s+/g, '').replace(/,/g, '.'));
                  if (!isNaN(numUser) && !isNaN(numCorrect)) {
                    isCorrect = Math.abs(numUser - numCorrect) <= 0.05;
                  }
                } else {
                  isCorrect =
                    String(rawUser).trim().toUpperCase().replace(/\s+/g, '') ===
                    String(rawCorrect).trim().toUpperCase().replace(/\s+/g, '');
                }
              }

              const isProblem = q.id >= 11;

              return (
                <div
                  key={q.id}
                  className={`bg-white rounded-2xl p-4 sm:p-6 border transition-all shadow-sm flex flex-col justify-between space-y-4 min-w-0 overflow-hidden ${
                    isProblem ? 'border-amber-200 bg-amber-50/15' : 'border-slate-200'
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
                        {isProblem && (
                          <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded shrink-0">
                            {toCleanUppercase(t.problemBadge)}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase bg-slate-100 px-2.5 py-1 rounded-md break-words [overflow-wrap:anywhere]">
                        {toCleanUppercase(q.topic)}
                      </span>
                    </div>

                    <div
                      className="text-slate-900 font-semibold text-base sm:text-lg leading-snug break-words [overflow-wrap:anywhere]"
                      dangerouslySetInnerHTML={{ __html: q.question }}
                    />
                  </div>

                  {/* Χειριστήρια Απάντησης */}
                  <div className="space-y-2 pt-2 min-w-0">
                    {q.type === 'input' ? (
                      <div className="relative w-full max-w-xs min-w-0">
                        <input
                          type="text"
                          inputMode="decimal"
                          maxLength={10}
                          disabled={isSubmitted}
                          placeholder={t.placeholder}
                          value={rawUser}
                          onChange={(e) => handleInputChange(q.id, e.target.value)}
                          className={`w-full h-11 px-4 text-base font-bold rounded-xl border transition-all outline-none font-mono ${
                            isSubmitted
                              ? isCorrect
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                                : 'bg-rose-50 border-rose-500 text-rose-950'
                              : 'bg-slate-50 border-slate-300 focus:bg-white focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 text-slate-900'
                          }`}
                        />
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0">
                        {q.options.map((opt, oIdx) => {
                          const isSelected = rawUser === opt;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={isSubmitted}
                              onClick={() => handleMCQSelect(q.id, opt)}
                              className={`min-h-[44px] py-2.5 px-3 text-xs sm:text-sm font-bold rounded-xl border text-left flex items-center justify-between transition-all touch-manipulation active:scale-[0.98] break-words whitespace-normal leading-snug flex-1 min-w-0 ${
                                isSelected
                                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                              } ${isSubmitted ? 'cursor-default' : ''}`}
                            >
                              <span
                                className="break-words [overflow-wrap:anywhere]"
                                dangerouslySetInnerHTML={{ __html: opt }}
                              />
                              {isSelected && <span className="ml-2 shrink-0">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Feedback, Επεξηγηματικό Σχήμα & Λύση μετά την υποβολή */}
                    {isSubmitted && (
                      <div
                        className={`p-4 rounded-xl text-xs sm:text-sm space-y-3 mt-3 border min-w-0 overflow-hidden ${
                          isCorrect
                            ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                            : 'bg-rose-50/80 border-rose-200 text-rose-950'
                        }`}
                      >
                        {isCorrect ? (
                          <div className="font-black flex items-center gap-1.5 text-emerald-700 text-sm sm:text-base">
                            <span>{toCleanUppercase(t.correctLabel)}</span>
                          </div>
                        ) : (
                          <div className="space-y-1.5 min-w-0">
                            <div className="font-black flex items-center gap-1.5 text-rose-700 text-sm sm:text-base">
                              <span>{toCleanUppercase(t.wrongLabel)}</span>
                            </div>
                            <div className="text-xs sm:text-sm font-bold text-slate-800 bg-white/90 py-1.5 px-3 rounded-lg border border-rose-200 inline-flex flex-wrap items-center gap-1.5 font-mono break-words [overflow-wrap:anywhere]">
                              <span>{toCleanUppercase(t.correctAnswerLabel)}</span>
                              <span
                                className="text-emerald-700 font-black"
                                dangerouslySetInnerHTML={{ __html: q.correctAnswer }}
                              />
                            </div>
                          </div>
                        )}

                        <ParallelLinesDiagram spec={q.diagram} locale={locale} />

                        <div
                          className="text-slate-700 leading-loose font-normal pt-2 border-t border-slate-200/60 break-words [overflow-wrap:anywhere] max-w-full"
                          dangerouslySetInnerHTML={{ __html: q.solution }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Κουμπιά Υποβολής / Ανανέωσης Εντός Σελίδας */}
          <div className="flex justify-center pt-4">
            {!isSubmitted ? (
              <button
                type="submit"
                disabled={answeredCount === 0}
                className="w-full sm:w-auto min-w-[260px] h-13 px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-sm sm:text-base rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span>{toCleanUppercase(t.checkBtn)}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => generateQuestions(locale)}
                className="w-full sm:w-auto min-w-[260px] h-13 px-8 py-3.5 bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 font-black text-sm sm:text-base rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span>{toCleanUppercase(t.newBtn)}</span>
              </button>
            )}
          </div>
        </form>
      </div>

      {/* FIXED BOTTOM SCORE BAR */}
      <div className="fixed bottom-0 left-0 w-full z-50 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 text-white py-3 px-3 sm:px-8 shadow-2xl">
        <div className="max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] mx-auto flex items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-6 min-w-0">
            <div>
              <div className="text-[10px] sm:text-xs text-slate-400 font-bold uppercase tracking-wider truncate">
                {isSubmitted ? toCleanUppercase(t.finalScore) : toCleanUppercase(t.progress)}
              </div>
              <div className="text-base sm:text-xl font-black text-amber-400 font-mono">
                {isSubmitted ? `${score} / ${questions.length}` : `${answeredCount} / ${questions.length}`}
              </div>
            </div>

            {isSubmitted && (
              <div className="border-l border-slate-700 pl-3 sm:pl-6 hidden xs:block">
                <div className="text-[10px] sm:text-xs text-slate-400 font-bold uppercase tracking-wider">
                  {toCleanUppercase(t.success)}
                </div>
                <div
                  className={`text-base sm:text-xl font-black font-mono ${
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
              className="px-3 sm:px-4 py-2 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-bold text-xs sm:text-sm rounded-xl border border-slate-700 transition flex items-center gap-1.5"
            >
              <span className="hidden sm:inline">{toCleanUppercase(t.newBtn)}</span>
              <span className="sm:hidden">{toCleanUppercase(t.retry)}</span>
            </button>

            {!isSubmitted ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={answeredCount === 0}
                className="px-4 sm:px-6 py-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center gap-1.5"
              >
                <span>{toCleanUppercase(t.btnCheckShort)}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => generateQuestions(locale)}
                className="px-4 sm:px-6 py-2 bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-md transition"
              >
                {toCleanUppercase(t.retry)}
              </button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}