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
      unique.add(`${numVal + count * 5}°`);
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
function AngleDiagram({ spec, locale }) {
  if (!spec) return null;
  const isEn = locale === 'en';
  const kind = spec.kind || 'single';

  // Κατακορυφήν γωνίες από δύο τεμνόμενες ευθείες
  if (kind === 'vertical') {
    return (
      <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
        <svg
          viewBox="0 0 620 165"
          role="img"
          aria-label={spec.ariaLabel}
          className="w-full max-w-[580px] h-auto mx-auto block select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <line x1="140" y1="32" x2="480" y2="132" stroke="#38bdf8" strokeWidth="3" />
          <line x1="140" y1="132" x2="480" y2="32" stroke="#f59e0b" strokeWidth="3" />
          <circle cx="310" cy="82" r="5" fill="#ffffff" />
          <text x="382" y="86" fill="#6ee7b7" fontSize="12" fontWeight="bold" textAnchor="middle">
            {spec.angLabel}
          </text>
          <text x="238" y="86" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">
            {spec.oppLabel}
          </text>
          <text x="310" y="152" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.summary}
          </text>
        </svg>
      </div>
    );
  }

  // Διχοτόμος γωνίας
  if (kind === 'bisector') {
    return (
      <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
        <svg
          viewBox="0 0 620 170"
          role="img"
          aria-label={spec.ariaLabel}
          className="w-full max-w-[580px] h-auto mx-auto block select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <line x1="180" y1="138" x2="440" y2="138" stroke="#38bdf8" strokeWidth="3" />
          <line x1="180" y1="138" x2="360" y2="28" stroke="#38bdf8" strokeWidth="3" />
          <line x1="180" y1="138" x2="425" y2="76" stroke="#34d399" strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="180" cy="138" r="5" fill="#fbbf24" />
          <text x="164" y="144" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="end">
            {isEn ? 'O' : 'Ο'}
          </text>
          <text x="348" y="116" fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.half1}
          </text>
          <text x="355" y="131" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.half2}
          </text>
          <text x="310" y="160" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.summary}
          </text>
        </svg>
      </div>
    );
  }

  // Εφεξής ή διαδοχικές γωνίες πάνω σε ευθεία / ορθή γωνία
  if (kind === 'pair') {
    return (
      <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
        <svg
          viewBox="0 0 620 165"
          role="img"
          aria-label={spec.ariaLabel}
          className="w-full max-w-[580px] h-auto mx-auto block select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <line x1="140" y1="126" x2="480" y2="126" stroke="#38bdf8" strokeWidth="3" />
          <line x1="310" y1="126" x2="215" y2="34" stroke="#f59e0b" strokeWidth="3" />
          {spec.thirdRay && (
            <line x1="310" y1="126" x2="415" y2="38" stroke="#34d399" strokeWidth="2.5" />
          )}
          <circle cx="310" cy="126" r="5" fill="#fbbf24" />
          <text x="255" y="106" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.part1}
          </text>
          <text x="350" y="106" fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.part2}
          </text>
          <text x="310" y="150" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.summary}
          </text>
        </svg>
      </div>
    );
  }

  // Απλή γωνία / είδος γωνίας
  return (
    <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
      <svg
        viewBox="0 0 620 160"
        role="img"
        aria-label={spec.ariaLabel}
        className="w-full max-w-[580px] h-auto mx-auto block select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <line x1="180" y1="124" x2="450" y2="124" stroke="#38bdf8" strokeWidth="3" />
        <line
          x1="180"
          y1="124"
          x2={spec.endX || 390}
          y2={spec.endY || 34}
          stroke="#f59e0b"
          strokeWidth="3"
        />
        <circle cx="180" cy="124" r="5" fill="#fbbf24" />
        <text x="164" y="128" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="end">
          {isEn ? 'O' : 'Ο'}
        </text>
        <text x="320" y="88" fill="#6ee7b7" fontSize="12" fontWeight="bold" textAnchor="middle">
          {spec.badge}
        </text>
        <text x="310" y="146" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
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
    metaTitle: "Ασκήσεις: Γωνίες, Είδη & Σχέσεις Γωνιών | Α' Γυμνασίου",
    metaDesc:
      "12 δυναμικές ασκήσεις και προβλήματα σε είδη γωνιών, εφεξής, συμπληρωματικές, παραπληρωματικές, κατακορυφήν και διχοτόμο για την Α' Γυμνασίου.",
    navGrade: "Α' Γυμνασίου",
    btnTheory: 'ΘΕΩΡΙΑ',
    badge: "Α' ΓΥΜΝΑΣΙΟΥ • ΚΕΦΑΛΑΙΟ ΓΕΩΜΕΤΡΙΑΣ 02 • ΕΞΑΣΚΗΣΗ",
    title: 'Γωνίες: Είδη, Σχέσεις & Προβλήματα',
    subtitle:
      'Επίλυσε 12 αυτόνομες ασκήσεις σε είδη γωνιών, συμπληρωματικές, παραπληρωματικές, κατακορυφήν και διχοτόμο. Πάτησε «ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ» για βαθμολογία και επεξηγηματικά σχήματα.',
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
    breadcrumbCurrent: 'Ασκήσεις: Γωνίες, Είδη & Σχέσεις Γωνιών',
  },
  en: {
    metaTitle: 'Exercises: Angles, Types & Relations | Grade 7',
    metaDesc:
      '12 dynamic exercises and problems on angle types, adjacent, complementary, supplementary, vertically opposite angles and bisector for Grade 7.',
    navGrade: 'Grade 7',
    btnTheory: 'THEORY',
    badge: 'GRADE 7 • GEOMETRY CHAPTER 02 • PRACTICE',
    title: 'Angles: Types, Relations & Problems',
    subtitle:
      'Solve 12 standalone exercises on angle types, complementary, supplementary, vertically opposite angles and bisectors. Click "CHECK ANSWERS" for your score and explanatory diagrams.',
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
    breadcrumbCurrent: 'Exercises: Angles, Types & Relations',
  },
};

// ============================================================================
// 12 ΔΕΞΑΜΕΝΕΣ ΓΙΑ ΤΙΣ ΓΩΝΙΕΣ (≥10 ΕΚΔΟΣΕΙΣ ΑΝΑ ΔΕΞΑΜΕΝΗ ΜΕ i18n)
// ============================================================================

const POOL_1_ANGLE_BASICS = [
  (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΒΑΣΙΚΕΣ ΕΝΝΟΙΕΣ: ΓΩΝΙΑ' : 'BASIC CONCEPTS: ANGLE',
    question:
      loc === 'el'
        ? 'Ποιο γεωμετρικό σχήμα αποτελείται από <strong>δύο ημιευθείες με κοινή αρχή</strong> μαζί με το μέρος του επιπέδου που ορίζουν;'
        : 'Which geometric figure consists of <strong>two rays with a common endpoint</strong> along with the region of the plane they define?',
    options: makeUniqueOptions(
      loc === 'el' ? 'Η γωνία' : 'The angle',
      loc === 'el'
        ? ['Το ευθύγραμμο τμήμα', 'Η ευθεία', 'Η τεθλασμένη γραμμή']
        : ['The line segment', 'The straight line', 'The polygonal chain']
    ),
    correctAnswer: loc === 'el' ? 'Η γωνία' : 'The angle',
    solution:
      loc === 'el'
        ? 'Γωνία σχηματίζουν δύο ημιευθείες με κοινή αρχή (κορυφή).'
        : 'An angle is formed by two rays sharing a common vertex.',
    diagram: {
      kind: 'single',
      endX: 390,
      endY: 34,
      badge: loc === 'el' ? 'Γωνία xÔy' : 'Angle xÔy',
      summary: loc === 'el' ? 'Κορυφή Ο, πλευρές Ox, Oy' : 'Vertex O, sides Ox, Oy',
      ariaLabel: loc === 'el' ? 'Γωνία με κορυφή Ο' : 'Angle with vertex O',
    },
  }),
  (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΣΥΜΒΟΛΙΣΜΟΣ ΓΩΝΙΑΣ' : 'ANGLE NOTATION',
    question:
      loc === 'el'
        ? 'Στη γωνία <strong>xÔy</strong>, ποιο σημείο είναι η <strong>κορυφή</strong> της;'
        : 'In the angle <strong>xÔy</strong>, which point is its <strong>vertex</strong>?',
    options: makeUniqueOptions(
      loc === 'el' ? 'Το σημείο O' : 'Point O',
      loc === 'el'
        ? ['Το σημείο x', 'Το σημείο y', 'Κανένα σημείο']
        : ['Point x', 'Point y', 'None of these']
    ),
    correctAnswer: loc === 'el' ? 'Το σημείο O' : 'Point O',
    solution:
      loc === 'el'
        ? 'Το μεσαίο γράμμα με το καπελάκι (Ô) δηλώνει την κορυφή.'
        : 'The middle letter with the caret (Ô) denotes the vertex.',
    diagram: {
      kind: 'single',
      endX: 390,
      endY: 34,
      badge: 'Ô',
      summary: loc === 'el' ? 'Κορυφή: Ο' : 'Vertex: O',
      ariaLabel: loc === 'el' ? 'Κορυφή Ο της γωνίας xÔy' : 'Vertex O of angle xÔy',
    },
  }),
  ...Array.from({ length: 8 }, (_, i) => (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΠΛΕΥΡΕΣ ΓΩΝΙΑΣ' : 'ANGLE SIDES',
    question:
      loc === 'el'
        ? 'Ποιες είναι οι <strong>πλευρές</strong> της γωνίας <strong>xÔy</strong>;'
        : 'What are the <strong>sides</strong> of the angle <strong>xÔy</strong>?',
    options: makeUniqueOptions(
      loc === 'el' ? 'Οι ημιευθείες Ox και Oy' : 'The rays Ox and Oy',
      loc === 'el'
        ? ['Τα ευθύγραμμα τμήματα Οx και Οy', 'Η ευθεία xy', 'Τα σημεία x και y']
        : ['The line segments Ox and Oy', 'The line xy', 'The points x and y']
    ),
    correctAnswer: loc === 'el' ? 'Οι ημιευθείες Ox και Oy' : 'The rays Ox and Oy',
    solution:
      loc === 'el'
        ? 'Οι πλευρές μιας γωνίας είναι ημιευθείες με κοινή αρχή το Ο.'
        : 'The sides of an angle are rays starting from the common vertex O.',
    diagram: {
      kind: 'single',
      endX: 390,
      endY: 34,
      badge: 'Ox, Oy',
      summary: loc === 'el' ? 'Πλευρές: ημιευθείες Ox και Oy' : 'Sides: rays Ox and Oy',
      ariaLabel: loc === 'el' ? 'Πλευρές Ox και Oy της γωνίας' : 'Sides Ox and Oy of angle',
    },
  })),
];

const POOL_2_ANGLE_TYPES = [
  (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΕΙΔΗ ΓΩΝΙΩΝ: ΟΡΘΗ' : 'ANGLE TYPES: RIGHT',
    question:
      loc === 'el'
        ? `Πόσες μοίρες ισούται ακριβώς μία <strong>ορθή γωνία</strong>;`
        : `How many degrees is exactly one <strong>right angle</strong>?`,
    options: makeUniqueOptions('90°', ['180°', '45°', '360°']),
    correctAnswer: '90°',
    solution:
      loc === 'el'
        ? 'Η ορθή γωνία είναι ακριβώς 90°.'
        : 'A right angle measures exactly 90°.',
    diagram: {
      kind: 'single',
      endX: 180,
      endY: 24,
      badge: '90°',
      summary: loc === 'el' ? 'Ορθή γωνία ＝ 90°' : 'Right angle ＝ 90°',
      ariaLabel: loc === 'el' ? 'Ορθή γωνία 90 μοιρών' : 'Right angle of 90 degrees',
    },
  }),
  (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΕΙΔΗ ΓΩΝΙΩΝ: ΕΥΘΕΙΑ' : 'ANGLE TYPES: STRAIGHT',
    question:
      loc === 'el'
        ? `Πόσες μοίρες ισούται μία <strong>ευθεία γωνία</strong>;`
        : `How many degrees is a <strong>straight angle</strong>?`,
    options: makeUniqueOptions('180°', ['90°', '360°', '270°']),
    correctAnswer: '180°',
    solution:
      loc === 'el'
        ? 'Η ευθεία γωνία είναι 180°.'
        : 'A straight angle measures 180°.',
    diagram: {
      kind: 'single',
      endX: 120,
      endY: 124,
      badge: '180°',
      summary: loc === 'el' ? 'Ευθεία γωνία ＝ 180°' : 'Straight angle ＝ 180°',
      ariaLabel: loc === 'el' ? 'Ευθεία γωνία 180 μοιρών' : 'Straight angle of 180 degrees',
    },
  }),
  (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΕΙΔΗ ΓΩΝΙΩΝ: ΟΞΕΙΑ' : 'ANGLE TYPES: ACUTE',
    question:
      loc === 'el'
        ? `Μία γωνία με μέτρο ${unitSpanHtml('64°')} ονομάζεται:`
        : `An angle measuring ${unitSpanHtml('64°')} is called:`,
    options: makeUniqueOptions(
      loc === 'el' ? 'Οξεία γωνία' : 'Acute angle',
      loc === 'el'
        ? ['Αμβλεία γωνία', 'Ορθή γωνία', 'Ευθεία γωνία']
        : ['Obtuse angle', 'Right angle', 'Straight angle']
    ),
    correctAnswer: loc === 'el' ? 'Οξεία γωνία' : 'Acute angle',
    solution:
      loc === 'el'
        ? 'Επειδή 0° ＜ 64° ＜ 90°, η γωνία είναι οξεία.'
        : 'Since 0° ＜ 64° ＜ 90°, the angle is acute.',
    diagram: {
      kind: 'single',
      endX: 395,
      endY: 36,
      badge: '64°',
      summary: loc === 'el' ? 'Οξεία γωνία (＜ 90°)' : 'Acute angle (＜ 90°)',
      ariaLabel: loc === 'el' ? 'Οξεία γωνία 64 μοιρών' : 'Acute angle of 64 degrees',
    },
  }),
  (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΕΙΔΗ ΓΩΝΙΩΝ: ΑΜΒΛΕΙΑ' : 'ANGLE TYPES: OBTUSE',
    question:
      loc === 'el'
        ? `Μία γωνία με μέτρο ${unitSpanHtml('125°')} ονομάζεται:`
        : `An angle measuring ${unitSpanHtml('125°')} is called:`,
    options: makeUniqueOptions(
      loc === 'el' ? 'Αμβλεία γωνία' : 'Obtuse angle',
      loc === 'el'
        ? ['Οξεία γωνία', 'Μη κυρτή γωνία', 'Ευθεία γωνία']
        : ['Acute angle', 'Reflex angle', 'Straight angle']
    ),
    correctAnswer: loc === 'el' ? 'Αμβλεία γωνία' : 'Obtuse angle',
    solution:
      loc === 'el'
        ? 'Επειδή 90° ＜ 125° ＜ 180°, η γωνία είναι αμβλεία.'
        : 'Since 90° ＜ 125° ＜ 180°, the angle is obtuse.',
    diagram: {
      kind: 'single',
      endX: 135,
      endY: 42,
      badge: '125°',
      summary: loc === 'el' ? 'Αμβλεία γωνία (μεταξύ 90° και 180°)' : 'Obtuse angle (between 90° and 180°)',
      ariaLabel: loc === 'el' ? 'Αμβλεία γωνία 125 μοιρών' : 'Obtuse angle of 125 degrees',
    },
  }),
  ...Array.from({ length: 6 }, (_, i) => (loc) => {
    const deg = 200 + i * 20;
    const numFmt = Number(deg).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');
    return {
      type: 'mcq',
      topic: loc === 'el' ? 'ΕΙΔΗ ΓΩΝΙΩΝ: ΜΗ ΚΥΡΤΗ' : 'ANGLE TYPES: REFLEX',
      question:
        loc === 'el'
          ? `Μία γωνία με μέτρο ${unitSpanHtml(`${numFmt}°`)} ονομάζεται:`
          : `An angle measuring ${unitSpanHtml(`${numFmt}°`)} is called:`,
      options: makeUniqueOptions(
        loc === 'el' ? 'Μη κυρτή (ανακλώμενη) γωνία' : 'Reflex angle',
        loc === 'el'
          ? ['Αμβλεία γωνία', 'Ευθεία γωνία', 'Πλήρης γωνία']
          : ['Obtuse angle', 'Straight angle', 'Full angle']
      ),
      correctAnswer: loc === 'el' ? 'Μη κυρτή (ανακλώμενη) γωνία' : 'Reflex angle',
      solution:
        loc === 'el'
          ? `Επειδή 180° ＜ ${numFmt}° ＜ 360°, η γωνία είναι μη κυρτή.`
          : `Since 180° ＜ ${numFmt}° ＜ 360°, the angle is a reflex angle.`,
      diagram: {
        kind: 'single',
        endX: 150,
        endY: 50,
        badge: `${numFmt}°`,
        summary: loc === 'el' ? `Μη κυρτή γωνία (${numFmt}°)` : `Reflex angle (${numFmt}°)`,
        ariaLabel: loc === 'el' ? `Μη κυρτή γωνία ${numFmt} μοιρών` : `Reflex angle of ${numFmt} degrees`,
      },
    };
  }),
];

const POOL_3_COMPLEMENTARY_CALC = Array.from({ length: 10 }, (_, i) => (loc) => {
  const a = 25 + i * 4;
  const comp = 90 - a;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΣΥΜΠΛΗΡΩΜΑΤΙΚΕΣ ΓΩΝΙΕΣ' : 'COMPLEMENTARY ANGLES',
    question:
      loc === 'el'
        ? `Μία γωνία έχει μέτρο ${unitSpanHtml(`${numFmt(a)}°`)}. Ποιο είναι το μέτρο της <strong>συμπληρωματικής</strong> της γωνίας σε μοίρες;`
        : `An angle measures ${unitSpanHtml(`${numFmt(a)}°`)}. What is the measure of its <strong>complementary</strong> angle in degrees?`,
    correctAnswer: String(comp),
    solution:
      loc === 'el'
        ? `90° － ${numFmt(a)}° ＝ ${numFmt(comp)}°.`
        : `90° － ${numFmt(a)}° ＝ ${numFmt(comp)}°.`,
    diagram: {
      kind: 'pair',
      thirdRay: true,
      part1: `${numFmt(a)}°`,
      part2: `${numFmt(comp)}°`,
      summary: `${numFmt(a)}° ＋ ${numFmt(comp)}° ＝ 90°`,
      ariaLabel: loc === 'el' ? `Συμπληρωματικές γωνίες ${numFmt(a)}° και ${numFmt(comp)}°` : `Complementary angles ${numFmt(a)}° and ${numFmt(comp)}°`,
    },
  };
});

const POOL_4_SUPPLEMENTARY_CALC = Array.from({ length: 10 }, (_, i) => (loc) => {
  const a = 45 + i * 8;
  const supp = 180 - a;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΠΑΡΑΠΛΗΡΩΜΑΤΙΚΕΣ ΓΩΝΙΕΣ' : 'SUPPLEMENTARY ANGLES',
    question:
      loc === 'el'
        ? `Μία γωνία έχει μέτρο ${unitSpanHtml(`${numFmt(a)}°`)}. Ποιο είναι το μέτρο της <strong>παραπληρωματικής</strong> της γωνίας σε μοίρες;`
        : `An angle measures ${unitSpanHtml(`${numFmt(a)}°`)}. What is the measure of its <strong>supplementary</strong> angle in degrees?`,
    correctAnswer: String(supp),
    solution:
      loc === 'el'
        ? `180° － ${numFmt(a)}° ＝ ${numFmt(supp)}°.`
        : `180° － ${numFmt(a)}° ＝ ${numFmt(supp)}°.`,
    diagram: {
      kind: 'pair',
      thirdRay: false,
      part1: `${numFmt(a)}°`,
      part2: `${numFmt(supp)}°`,
      summary: `${numFmt(a)}° ＋ ${numFmt(supp)}° ＝ 180°`,
      ariaLabel: loc === 'el' ? `Παραπληρωματικές γωνίες ${numFmt(a)}° και ${numFmt(supp)}°` : `Supplementary angles ${numFmt(a)}° and ${numFmt(supp)}°`,
    },
  };
});

const POOL_5_ADJACENT_MCQ = [
  (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΕΦΕΞΗΣ ΓΩΝΙΕΣ' : 'ADJACENT ANGLES',
    question:
      loc === 'el'
        ? 'Δύο γωνίες λέγονται <strong>εφεξής</strong> όταν έχουν:'
        : 'Two angles are called <strong>adjacent</strong> when they have:',
    options: makeUniqueOptions(
      loc === 'el'
        ? 'Κοινή κορυφή, κοινή πλευρά και κανένα κοινό εσωτερικό σημείο'
        : 'Common vertex, common side, and no common interior points',
      [
        loc === 'el' ? 'Μόνο κοινή κορυφή' : 'Only a common vertex',
        loc === 'el' ? 'Κοινή πλευρά και άθροισμα 180°' : 'Common side and a sum of 180°',
        loc === 'el' ? 'Αντικείμενες πλευρές' : 'Opposite sides',
      ]
    ),
    correctAnswer:
      loc === 'el'
        ? 'Κοινή κορυφή, κοινή πλευρά και κανένα κοινό εσωτερικό σημείο'
        : 'Common vertex, common side, and no common interior points',
    solution:
      loc === 'el'
        ? 'Κοινή κορυφή, κοινή πλευρά και χωρίς κοινά εσωτερικά σημεία.'
        : 'Common vertex, common side, and no shared interior points.',
    diagram: {
      kind: 'pair',
      thirdRay: false,
      part1: loc === 'el' ? 'Γωνία 1' : 'Angle 1',
      part2: loc === 'el' ? 'Γωνία 2' : 'Angle 2',
      summary: loc === 'el' ? 'Εφεξής γωνίες με κοινή πλευρά' : 'Adjacent angles sharing a ray',
      ariaLabel: loc === 'el' ? 'Δύο εφεξής γωνίες' : 'Two adjacent angles',
    },
  }),
  ...Array.from({ length: 9 }, (_, i) => (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΔΙΑΔΟΧΙΚΕΣ ΓΩΝΙΕΣ' : 'CONSECUTIVE ANGLES',
    question:
      loc === 'el'
        ? 'Τρεις ή περισσότερες γωνίες στο ίδιο επίπεδο λέγονται <strong>διαδοχικές</strong> όταν:'
        : 'Three or more angles in the same plane are called <strong>consecutive</strong> when:',
    options: makeUniqueOptions(
      loc === 'el' ? 'Ανά δύο είναι εφεξής' : 'Each successive pair is adjacent',
      [
        loc === 'el' ? 'Έχουν όλες άθροισμα 90°' : 'Their sum is always 90°',
        loc === 'el' ? 'Είναι όλες ίσες μεταξύ τους' : 'They are all equal to each other',
        loc === 'el' ? 'Έχουν αντικείμενες πλευρές' : 'They have opposite rays',
      ]
    ),
    correctAnswer: loc === 'el' ? 'Ανά δύο είναι εφεξής' : 'Each successive pair is adjacent',
    solution:
      loc === 'el'
        ? 'Διαδοχικές γωνίες είναι εκείνες που ανά δύο είναι εφεξής.'
        : 'Consecutive angles are adjacent in successive pairs.',
    diagram: {
      kind: 'pair',
      thirdRay: true,
      part1: 'α',
      part2: 'β',
      summary: loc === 'el' ? 'Διαδοχικές γωνίες' : 'Consecutive angles',
      ariaLabel: loc === 'el' ? 'Διαδοχικές γωνίες' : 'Consecutive angles',
    },
  })),
];

const POOL_6_VERT_ANGLES = Array.from({ length: 10 }, (_, i) => (loc) => {
  const ang = 40 + i * 5;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΚΑΤΑΚΟΡΥΦΗΝ ΓΩΝΙΕΣ' : 'VERTICALLY OPPOSITE ANGLES',
    question:
      loc === 'el'
        ? `Δύο ευθείες τέμνονται και σχηματίζουν μία γωνία ${unitSpanHtml(`${numFmt(ang)}°`)}. Πόσες μοίρες είναι η <strong>κατακορυφήν</strong> της γωνία;`
        : `Two lines intersect forming an angle of ${unitSpanHtml(`${numFmt(ang)}°`)}. How many degrees is its <strong>vertically opposite</strong> angle?`,
    correctAnswer: String(ang),
    solution:
      loc === 'el'
        ? `Οι κατακορυφήν γωνίες είναι ίσες, άρα ${numFmt(ang)}°.`
        : `Vertically opposite angles are equal, so ${numFmt(ang)}°.`,
    diagram: {
      kind: 'vertical',
      angLabel: `${numFmt(ang)}°`,
      oppLabel: `${numFmt(ang)}°`,
      summary: loc === 'el' ? `Κατακορυφήν γωνίες ίσες με ${numFmt(ang)}°` : `Opposite angles equal to ${numFmt(ang)}°`,
      ariaLabel: loc === 'el' ? `Κατακορυφήν γωνίες ${numFmt(ang)} μοιρών` : `Vertically opposite angles of ${numFmt(ang)} degrees`,
    },
  };
});

const POOL_7_BISECTOR_HALF = Array.from({ length: 10 }, (_, i) => (loc) => {
  const mainAng = 50 + i * 6;
  const half = mainAng / 2;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΔΙΧΟΤΟΜΟΣ ΓΩΝΙΑΣ' : 'ANGLE BISECTOR',
    question:
      loc === 'el'
        ? `Γωνία xÔy έχει μέτρο ${unitSpanHtml(`${numFmt(mainAng)}°`)}. Η ημιευθεία Οδ είναι η <strong>διχοτόμος</strong> της. Πόσο είναι το μέτρο της γωνίας <strong>xÔδ</strong> σε μοίρες;`
        : `Angle xÔy measures ${unitSpanHtml(`${numFmt(mainAng)}°`)}. Ray Od is its <strong>bisector</strong>. What is the measure of angle <strong>xÔδ</strong> in degrees?`,
    correctAnswer: String(half),
    solution:
      loc === 'el'
        ? `xÔδ ＝ ${fracHtml(numFmt(mainAng), 2)} ＝ ${numFmt(half)}°.`
        : `xÔδ ＝ ${fracHtml(numFmt(mainAng), 2)} ＝ ${numFmt(half)}°.`,
    diagram: {
      kind: 'bisector',
      half1: `${numFmt(half)}°`,
      half2: `${numFmt(half)}°`,
      summary: `xÔδ ＝ ${numFmt(half)}°`,
      ariaLabel: loc === 'el' ? `Διχοτόμος γωνίας ${numFmt(mainAng)}°` : `Angle bisector of ${numFmt(mainAng)}°`,
    },
  };
});

const POOL_8_BISECTOR_FULL = Array.from({ length: 10 }, (_, i) => (loc) => {
  const half = 22 + i * 3;
  const full = half * 2;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΔΙΧΟΤΟΜΟΣ ΓΩΝΙΑΣ' : 'ANGLE BISECTOR',
    question:
      loc === 'el'
        ? `Η ημιευθεία Οδ είναι διχοτόμος της xÔy. Αν <strong>δÔy ＝ ${unitSpanHtml(`${numFmt(half)}°`)}</strong>, ποιο είναι το μέτρο της <strong>xÔy</strong> σε μοίρες;`
        : `Ray Od bisects xÔy. If <strong>δÔy ＝ ${unitSpanHtml(`${numFmt(half)}°`)}</strong>, what is the measure of <strong>xÔy</strong> in degrees?`,
    correctAnswer: String(full),
    solution:
      loc === 'el'
        ? `xÔy ＝ 2 · ${numFmt(half)}° ＝ ${numFmt(full)}°.`
        : `xÔy ＝ 2 · ${numFmt(half)}° ＝ ${numFmt(full)}°.`,
    diagram: {
      kind: 'bisector',
      half1: `${numFmt(half)}°`,
      half2: `${numFmt(half)}°`,
      summary: `xÔy ＝ ${numFmt(full)}°`,
      ariaLabel: loc === 'el' ? `Ολόκληρη γωνία ${numFmt(full)}° με διχοτόμο` : `Full angle ${numFmt(full)}° with bisector`,
    },
  };
});

const POOL_9_COMPARISON_MCQ = Array.from({ length: 10 }, (_, i) => (loc) => {
  const a = 48 + (i % 6);
  const diff = 2 + (i % 5);
  const isGreater = i % 2 === 0;
  const b = isGreater ? a - diff : a + diff;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  const correct = isGreater ? 'α ＞ β' : 'α ＜ β';
  const wrongCandidates = ['α ＝ β', isGreater ? 'α ＜ β' : 'α ＞ β', 'α ＋ β ＝ 90°'];

  return {
    type: 'mcq',
    topic: loc === 'el' ? 'ΣΥΓΚΡΙΣΗ ΓΩΝΙΩΝ' : 'ANGLE COMPARISON',
    question:
      loc === 'el'
        ? `Δίνονται γωνίες <strong>α ＝ ${unitSpanHtml(`${numFmt(a)}°`)}</strong> και <strong>β ＝ ${unitSpanHtml(`${numFmt(b)}°`)}</strong>. Ποια σχέση ισχύει;`
        : `Given angles <strong>α ＝ ${unitSpanHtml(`${numFmt(a)}°`)}</strong> and <strong>β ＝ ${unitSpanHtml(`${numFmt(b)}°`)}</strong>, which relation holds?`,
    options: makeUniqueOptions(correct, wrongCandidates),
    correctAnswer: correct,
    solution:
      loc === 'el'
        ? `${numFmt(a)}° ${isGreater ? '＞' : '＜'} ${numFmt(b)}°, άρα ${correct}.`
        : `${numFmt(a)}° ${isGreater ? '＞' : '＜'} ${numFmt(b)}°, so ${correct}.`,
    diagram: {
      kind: 'single',
      endX: 390,
      endY: 34,
      badge: `${numFmt(a)}° / ${numFmt(b)}°`,
      summary: correct,
      ariaLabel: loc === 'el' ? `Σύγκριση γωνιών ${correct}` : `Angle comparison ${correct}`,
    },
  };
});

const POOL_10_STRAIGHT_LINE_SUM = Array.from({ length: 10 }, (_, i) => (loc) => {
  const a = 50 + i * 4;
  const b = 60 - i * 2;
  const c = 180 - (a + b);
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΓΩΝΙΕΣ ΣΕ ΕΥΘΕΙΑ' : 'ANGLES ON A STRAIGHT LINE',
    question:
      loc === 'el'
        ? `Τρεις διαδοχικές γωνίες α, β, γ σχηματίζουν ευθεία γωνία ${unitSpanHtml('180°')}. Αν <strong>α ＝ ${unitSpanHtml(`${numFmt(a)}°`)}</strong> και <strong>β ＝ ${unitSpanHtml(`${numFmt(b)}°`)}</strong>, πόσο είναι το μέτρο της γωνίας <strong>γ</strong> σε μοίρες;`
        : `Three consecutive angles α, β, γ form a straight angle of ${unitSpanHtml('180°')}. If <strong>α ＝ ${unitSpanHtml(`${numFmt(a)}°`)}</strong> and <strong>β ＝ ${unitSpanHtml(`${numFmt(b)}°`)}</strong>, what is angle <strong>γ</strong> in degrees?`,
    correctAnswer: String(c),
    solution:
      loc === 'el'
        ? `γ ＝ 180° － (${numFmt(a)}° ＋ ${numFmt(b)}°) ＝ ${numFmt(c)}°.`
        : `γ ＝ 180° － (${numFmt(a)}° ＋ ${numFmt(b)}°) ＝ ${numFmt(c)}°.`,
    diagram: {
      kind: 'pair',
      thirdRay: true,
      part1: `${numFmt(a)}° ＋ ${numFmt(b)}°`,
      part2: `${numFmt(c)}°`,
      summary: `${numFmt(a)}° ＋ ${numFmt(b)}° ＋ ${numFmt(c)}° ＝ 180°`,
      ariaLabel: loc === 'el' ? `Γωνίες πάνω σε ευθεία με γ ＝ ${numFmt(c)}°` : `Angles on straight line with γ ＝ ${numFmt(c)}°`,
    },
  };
});

const POOL_11_RATIO_PROBLEM = Array.from({ length: 10 }, (_, i) => (loc) => {
  const ratios = [
    { k: 2, beta: 60, alpha: 120 },
    { k: 3, beta: 45, alpha: 135 },
    { k: 4, beta: 36, alpha: 144 },
    { k: 5, beta: 30, alpha: 150 },
  ];
  const choice = ratios[i % ratios.length];
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΠΑΡΑΠΛΗΡΩΜΑΤΙΚΕΣ & ΛΟΓΟΙ' : 'PROBLEMS: SUPPLEMENTARY & RATIOS',
    question:
      loc === 'el'
        ? `Δύο εφεξής γωνίες α και β είναι παραπληρωματικές (α ＋ β ＝ ${unitSpanHtml('180°')}). Αν α ＝ ${choice.k} · β, ποιο είναι το μέτρο της <strong>μικρότερης γωνίας β</strong> σε μοίρες;`
        : `Two adjacent angles α and β are supplementary (α ＋ β ＝ ${unitSpanHtml('180°')}). If α ＝ ${choice.k} · β, what is the measure of the <strong>smaller angle β</strong> in degrees?`,
    correctAnswer: String(choice.beta),
    solution:
      loc === 'el'
        ? `(${choice.k} ＋ 1) · β ＝ 180° ➔ β ＝ ${fracHtml('180°', choice.k + 1)} ＝ ${numFmt(choice.beta)}°.`
        : `(${choice.k} ＋ 1) · β ＝ 180° ➔ β ＝ ${fracHtml('180°', choice.k + 1)} ＝ ${numFmt(choice.beta)}°.`,
    diagram: {
      kind: 'pair',
      thirdRay: false,
      part1: `${numFmt(choice.alpha)}°`,
      part2: `${numFmt(choice.beta)}°`,
      summary: `β ＝ ${numFmt(choice.beta)}°, α ＝ ${numFmt(choice.alpha)}°`,
      ariaLabel: loc === 'el' ? `Παραπληρωματικές γωνίες ${numFmt(choice.alpha)}° και ${numFmt(choice.beta)}°` : `Supplementary angles ${numFmt(choice.alpha)}° and ${numFmt(choice.beta)}°`,
    },
  };
});

const POOL_12_REAL_OPTICS_PROBLEM = Array.from({ length: 10 }, (_, i) => (loc) => {
  const incAngle = 30 + i * 4;
  const devAngle = 2 * incAngle;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΟΠΤΙΚΗ & ΔΙΧΟΤΟΜΟΣ' : 'PROBLEMS: OPTICS & BISECTOR',
    question:
      loc === 'el'
        ? `Η κάθετος σε επίπεδο κάτοπτρο λειτουργεί ως <strong>διχοτόμος</strong> της γωνίας ανάμεσα στην εισερχόμενη και την ανακλώμενη ακτίνα. Αν η γωνία πρόσπτωσης είναι ${unitSpanHtml(`${numFmt(incAngle)}°`)}, πόσες μοίρες είναι η <strong>συνολική γωνία</strong> ανάμεσα στις δύο ακτίνες;`
        : `The normal to a flat mirror acts as the <strong>bisector</strong> of the angle between incident and reflected rays. If the incidence angle is ${unitSpanHtml(`${numFmt(incAngle)}°`)}, what is the <strong>total angle</strong> between the two rays in degrees?`,
    correctAnswer: String(devAngle),
    solution:
      loc === 'el'
        ? `Συνολική γωνία ＝ 2 · ${numFmt(incAngle)}° ＝ ${numFmt(devAngle)}°.`
        : `Total angle ＝ 2 · ${numFmt(incAngle)}° ＝ ${numFmt(devAngle)}°.`,
    diagram: {
      kind: 'bisector',
      half1: `${numFmt(incAngle)}°`,
      half2: `${numFmt(incAngle)}°`,
      summary: `2 · ${numFmt(incAngle)}° ＝ ${numFmt(devAngle)}°`,
      ariaLabel: loc === 'el' ? `Διχοτόμος γωνίας ανάκλασης ${numFmt(devAngle)}°` : `Reflection angle bisector of ${numFmt(devAngle)}°`,
    },
  };
});

const POOLS = [
  POOL_1_ANGLE_BASICS,
  POOL_2_ANGLE_TYPES,
  POOL_3_COMPLEMENTARY_CALC,
  POOL_4_SUPPLEMENTARY_CALC,
  POOL_5_ADJACENT_MCQ,
  POOL_6_VERT_ANGLES,
  POOL_7_BISECTOR_HALF,
  POOL_8_BISECTOR_FULL,
  POOL_9_COMPARISON_MCQ,
  POOL_10_STRAIGHT_LINE_SUM,
  POOL_11_RATIO_PROBLEM,
  POOL_12_REAL_OPTICS_PROBLEM,
];

export default function GoneiesAsk() {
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
          item: `${baseUrl}/a-gymnasiou/36-goneies-ask`,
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
          '@id': `${baseUrl}/a-gymnasiou/36-goneies-ask#quiz`,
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
          href="/a-gymnasiou/36-goneies"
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

                        <AngleDiagram spec={q.diagram} locale={locale} />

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