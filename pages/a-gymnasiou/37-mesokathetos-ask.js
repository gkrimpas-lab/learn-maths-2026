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
    `<span class="px-1 pb-0.5 text-center">${displayNum}</span>` +
    `<span aria-hidden="true" class="w-full h-[1.5px] bg-current my-[1px]"></span>` +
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
function GeometryDiagram({ spec, locale }) {
  if (!spec) return null;
  const isEn = locale === 'en';
  const kind = spec.kind || 'bisector_line';

  // 1. Μεσοκάθετος τμήματος ΑΒ και ισαπόσταση σημείου Μ
  if (kind === 'bisector_line') {
    return (
      <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
        <svg
          viewBox="0 0 620 175"
          role="img"
          aria-label={spec.ariaLabel}
          className="w-full max-w-[580px] h-auto mx-auto block select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <line x1="150" y1="126" x2="470" y2="126" stroke="#38bdf8" strokeWidth="3" />
          <line x1="310" y1="22" x2="310" y2="152" stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="6 4" />
          <line x1="150" y1="126" x2="310" y2="46" stroke="#34d399" strokeWidth="2" />
          <line x1="470" y1="126" x2="310" y2="46" stroke="#34d399" strokeWidth="2" />

          <circle cx="150" cy="126" r="5" fill="#7dd3fc" />
          <text x="136" y="130" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="end">
            {isEn ? 'A' : 'Α'}
          </text>

          <circle cx="470" cy="126" r="5" fill="#7dd3fc" />
          <text x="484" y="130" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="start">
            {isEn ? 'B' : 'Β'}
          </text>

          <circle cx="310" cy="46" r="5.5" fill="#fbbf24" />
          <text x="326" y="42" fill="#fde68a" fontSize="12" fontWeight="bold">
            {isEn ? 'M' : 'Μ'}
          </text>

          <text x="218" y="76" fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.leftDist || ''}
          </text>
          <text x="402" y="76" fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.rightDist || ''}
          </text>
          <text x="310" y="166" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.summary}
          </text>
        </svg>
      </div>
    );
  }

  // 2. Απόσταση σημείου από ευθεία ή παράλληλες ευθείες
  if (kind === 'distance') {
    return (
      <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
        <svg
          viewBox="0 0 620 165"
          role="img"
          aria-label={spec.ariaLabel}
          className="w-full max-w-[580px] h-auto mx-auto block select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <line x1="110" y1="118" x2="510" y2="118" stroke="#38bdf8" strokeWidth="3" />
          {spec.parallel ? (
            <line x1="110" y1="42" x2="510" y2="42" stroke="#818cf8" strokeWidth="3" />
          ) : (
            <circle cx="260" cy="42" r="5.5" fill="#fbbf24" />
          )}
          <line x1="260" y1="42" x2="260" y2="118" stroke="#34d399" strokeWidth="3" />
          {!spec.parallel && (
            <line x1="260" y1="42" x2="410" y2="118" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5 4" />
          )}
          <text x="275" y="84" fill="#6ee7b7" fontSize="12" fontWeight="bold">
            {spec.perpLabel}
          </text>
          {!spec.parallel && spec.obliqueLabel && (
            <text x="355" y="80" fill="#fde68a" fontSize="11" fontWeight="bold">
              {spec.obliqueLabel}
            </text>
          )}
          <text x="310" y="148" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.summary}
          </text>
        </svg>
      </div>
    );
  }

  // 3. Διχοτόμος γωνίας και απόσταση από τις πλευρές
  if (kind === 'angle_bisector') {
    return (
      <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
        <svg
          viewBox="0 0 620 170"
          role="img"
          aria-label={spec.ariaLabel}
          className="w-full max-w-[580px] h-auto mx-auto block select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <line x1="150" y1="136" x2="470" y2="136" stroke="#38bdf8" strokeWidth="3" />
          <line x1="150" y1="136" x2="430" y2="28" stroke="#38bdf8" strokeWidth="3" />
          <line x1="150" y1="136" x2="465" y2="82" stroke="#34d399" strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="340" cy="103" r="5" fill="#fbbf24" />
          <text x="134" y="140" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="end">
            {isEn ? 'O' : 'Ο'}
          </text>
          <text x="356" y="100" fill="#fde68a" fontSize="11" fontWeight="bold">
            {spec.pointLabel || ''}
          </text>
          <text x="360" y="154" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.summary}
          </text>
        </svg>
      </div>
    );
  }

  // 4. Ισοσκελές ή ισόπλευρο τρίγωνο
  return (
    <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
      <svg
        viewBox="0 0 620 175"
        role="img"
        aria-label={spec.ariaLabel}
        className="w-full max-w-[580px] h-auto mx-auto block select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <polygon
          points="310,24 195,136 425,136"
          fill="#1e293b"
          stroke="#38bdf8"
          strokeWidth="2.5"
        />
        {spec.showHeight && (
          <line x1="310" y1="24" x2="310" y2="136" stroke="#34d399" strokeWidth="2" strokeDasharray="5 4" />
        )}
        <text x="310" y="16" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="middle">
          {spec.topLabel}
        </text>
        <text x="216" y="128" fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="start">
          {spec.leftAngle}
        </text>
        <text x="404" y="128" fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="end">
          {spec.rightAngle}
        </text>
        <text x="310" y="162" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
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
    metaTitle: "Ασκήσεις: Μεσοκάθετος, Αποστάσεις & Τρίγωνα | Α' Γυμνασίου",
    metaDesc:
      "12 δυναμικές ασκήσεις και προβλήματα σε μεσοκάθετο, απόσταση σημείου από ευθεία, διχοτόμο, ισοσκελές και ισόπλευρο τρίγωνο για την Α' Γυμνασίου.",
    navGrade: "Α' Γυμνασίου",
    btnTheory: 'ΘΕΩΡΙΑ',
    badge: "Α' ΓΥΜΝΑΣΙΟΥ • ΚΕΦΑΛΑΙΟ ΓΕΩΜΕΤΡΙΑΣ 03 • ΕΞΑΣΚΗΣΗ",
    title: 'Μεσοκάθετος, Αποστάσεις & Τρίγωνα: Ασκήσεις',
    subtitle:
      'Επίλυσε 12 αυτόνομες ασκήσεις στη μεσοκάθετο, στις αποστάσεις, στη διχοτόμο και στα τρίγωνα. Πάτησε «ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ» για βαθμολογία και επεξηγηματικά σχήματα.',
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
    breadcrumbCurrent: 'Ασκήσεις: Μεσοκάθετος, Αποστάσεις & Τρίγωνα',
  },
  en: {
    metaTitle: 'Exercises: Perpendicular Bisector, Distances & Triangles | Grade 7',
    metaDesc:
      '12 dynamic exercises and problems on perpendicular bisector, point-to-line distance, bisector property, isosceles and equilateral triangles.',
    navGrade: 'Grade 7',
    btnTheory: 'THEORY',
    badge: 'GRADE 7 • GEOMETRY CHAPTER 03 • PRACTICE',
    title: 'Perpendicular Bisector, Distances & Triangles: Exercises',
    subtitle:
      'Solve 12 standalone exercises on perpendicular bisectors, distances, angle bisectors, and triangles. Click "CHECK ANSWERS" for your score and explanatory diagrams.',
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
    breadcrumbCurrent: 'Exercises: Perpendicular Bisector, Distances & Triangles',
  },
};

// ============================================================================
// 12 ΘΕΜΑΤΙΚΕΣ ΔΕΞΑΜΕΝΕΣ (≥10 ΕΚΔΟΣΕΙΣ ΑΝΑ ΔΕΞΑΜΕΝΗ ΜΕ i18n)
// ============================================================================

const POOL_1_MESOKATHETOS_DEF = [
  (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΜΕΣΟΚΑΘΕΤΟΣ: ΟΡΙΣΜΟΣ' : 'PERPENDICULAR BISECTOR: DEFINITION',
    question:
      loc === 'el'
        ? 'Ποια ευθεία ονομάζεται <strong>μεσοκάθετος</strong> ενός ευθύγραμμου τμήματος ΑΒ;'
        : 'Which line is called the <strong>perpendicular bisector</strong> of a line segment AB?',
    options: makeUniqueOptions(
      loc === 'el'
        ? 'Η ευθεία που είναι κάθετη στο ΑΒ και διέρχεται από το μέσο του'
        : 'The line perpendicular to AB passing through its midpoint',
      [
        loc === 'el' ? 'Οποιαδήποτε ευθεία περνά από το μέσο του ΑΒ' : 'Any line passing through the midpoint of AB',
        loc === 'el' ? 'Η ευθεία που ενώνει το Α με το Β' : 'The straight line connecting A and B',
        loc === 'el' ? 'Η ευθεία που είναι παράλληλη στο ΑΒ' : 'The line parallel to AB',
      ]
    ),
    correctAnswer:
      loc === 'el'
        ? 'Η ευθεία που είναι κάθετη στο ΑΒ και διέρχεται από το μέσο του'
        : 'The line perpendicular to AB passing through its midpoint',
    solution:
      loc === 'el'
        ? 'Η μεσοκάθετος είναι κάθετη στο ΑΒ και διέρχεται από το μέσο του.'
        : 'The perpendicular bisector is perpendicular to AB and passes through its midpoint.',
    diagram: {
      kind: 'bisector_line',
      leftDist: 'ΑΜ ＝ ΜΒ',
      rightDist: '90°',
      summary: loc === 'el' ? 'Κάθετη στο μέσο του ΑΒ' : 'Perpendicular at midpoint of AB',
      ariaLabel: loc === 'el' ? 'Μεσοκάθετος ευθύγραμμου τμήματος ΑΒ' : 'Perpendicular bisector of segment AB',
    },
  }),
  ...Array.from({ length: 9 }, (_, i) => (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΜΕΣΟΚΑΘΕΤΟΣ: ΙΔΙΟΤΗΤΕΣ' : 'PERPENDICULAR BISECTOR: PROPERTIES',
    question:
      loc === 'el'
        ? 'Αν μια ευθεία ε τέμνει ένα ευθύγραμμο τμήμα ΑΒ κάθετα αλλά <strong>όχι στο μέσο του</strong>, είναι μεσοκάθετος;'
        : 'If a line l intersects a line segment AB perpendicularly but <strong>not at its midpoint</strong>, is it a perpendicular bisector?',
    options: makeUniqueOptions(
      loc === 'el'
        ? 'Όχι, πρέπει οπωσδήποτε να διέρχεται και από το μέσο'
        : 'No, it must also pass through the midpoint',
      [
        loc === 'el' ? 'Ναι, αρκεί μόνο να είναι κάθετη' : 'Yes, being perpendicular is sufficient',
        loc === 'el' ? 'Ναι, αν το τμήμα είναι μεγαλύτερο από 10 cm' : 'Yes, if the segment is longer than 10 cm',
        loc === 'el' ? 'Εξαρτάται από τη θέση των άκρων' : 'It depends on the position of the endpoints',
      ]
    ),
    correctAnswer:
      loc === 'el'
        ? 'Όχι, πρέπει οπωσδήποτε να διέρχεται και από το μέσο'
        : 'No, it must also pass through the midpoint',
    solution:
      loc === 'el'
        ? 'Πρέπει να περνά από το μέσο του τμήματος και να είναι κάθετη σε αυτό.'
        : 'It must pass through the midpoint and be perpendicular to the segment.',
    diagram: {
      kind: 'bisector_line',
      leftDist: '90°',
      rightDist: loc === 'el' ? 'Όχι μέσο' : 'Not midpoint',
      summary: loc === 'el' ? 'Απαιτείται και το μέσο του τμήματος' : 'Midpoint condition required',
      ariaLabel: loc === 'el' ? 'Έλεγχος ορισμού μεσοκαθέτου' : 'Perpendicular bisector definition diagram',
    },
  })),
];

const POOL_2_MESOKATHETOS_PROPERTY = Array.from({ length: 10 }, (_, i) => (loc) => {
  const dist = 7 + i * 2;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΧΑΡΑΚΤΗΡΙΣΤΙΚΗ ΙΔΙΟΤΗΤΑ ΜΕΣΟΚΑΘΕΤΟΥ' : 'PROPERTY OF PERPENDICULAR BISECTOR',
    question:
      loc === 'el'
        ? `Το σημείο Μ ανήκει στη μεσοκάθετο του ΑΒ. Αν <strong>ΜΑ ＝ ${unitSpanHtml(`${numFmt(dist)} cm`)}</strong>, ποιο είναι το μήκος της απόστασης <strong>ΜΒ</strong> σε cm;`
        : `Point M lies on the perpendicular bisector of AB. If <strong>MA ＝ ${unitSpanHtml(`${numFmt(dist)} cm`)}</strong>, what is the length of <strong>MB</strong> in cm?`,
    correctAnswer: String(dist),
    solution:
      loc === 'el'
        ? `Κάθε σημείο της μεσοκαθέτου ισαπέχει από τα άκρα: ΜΒ ＝ ΜΑ ＝ ${numFmt(dist)} cm.`
        : `Points on the perpendicular bisector are equidistant from endpoints: MB ＝ MA ＝ ${numFmt(dist)} cm.`,
    diagram: {
      kind: 'bisector_line',
      leftDist: `${numFmt(dist)} cm`,
      rightDist: `${numFmt(dist)} cm`,
      summary: `ΜΒ ＝ ${numFmt(dist)} cm`,
      ariaLabel: loc === 'el' ? `Ισαπόσταση ΜΑ ＝ ΜΒ ＝ ${numFmt(dist)} cm` : `Equidistant MA ＝ MB ＝ ${numFmt(dist)} cm`,
    },
  };
});

const POOL_3_POINT_TO_LINE = Array.from({ length: 10 }, (_, i) => (loc) => {
  const perp = 6 + i;
  const oblique = perp + 2 + (i % 4);
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'mcq',
    topic: loc === 'el' ? 'ΑΠΟΣΤΑΣΗ ΣΗΜΕΙΟΥ ΑΠΟ ΕΥΘΕΙΑ' : 'DISTANCE FROM POINT TO LINE',
    question:
      loc === 'el'
        ? `Από σημείο Α φέρνουμε κάθετο <strong>ΑΗ ＝ ${unitSpanHtml(`${numFmt(perp)} cm`)}</strong> προς ευθεία ε και πλάγιο <strong>ΑΒ ＝ ${unitSpanHtml(`${numFmt(oblique)} cm`)}</strong>. Ποια είναι η <strong>απόσταση</strong> του Α από την ευθεία ε;`
        : `From point A, perpendicular <strong>AH ＝ ${unitSpanHtml(`${numFmt(perp)} cm`)}</strong> is drawn to line l, and oblique <strong>AB ＝ ${unitSpanHtml(`${numFmt(oblique)} cm`)}</strong>. What is the <strong>distance</strong> from A to line l?`,
    options: makeUniqueOptions(
      `${numFmt(perp)} cm`,
      [`${numFmt(oblique)} cm`, `${numFmt(perp + oblique)} cm`, `${numFmt(oblique - perp + 2)} cm`]
    ),
    correctAnswer: `${numFmt(perp)} cm`,
    solution:
      loc === 'el'
        ? `Η απόσταση σημείου από ευθεία είναι το μήκος του κάθετου τμήματος: ${numFmt(perp)} cm.`
        : `Distance from a point to a line is the length of the perpendicular segment: ${numFmt(perp)} cm.`,
    diagram: {
      kind: 'distance',
      parallel: false,
      perpLabel: `${numFmt(perp)} cm`,
      obliqueLabel: `${numFmt(oblique)} cm`,
      summary: loc === 'el' ? `Απόσταση ＝ ${numFmt(perp)} cm` : `Distance ＝ ${numFmt(perp)} cm`,
      ariaLabel: loc === 'el' ? `Κάθετη απόσταση ${numFmt(perp)} cm από ευθεία` : `Perpendicular distance ${numFmt(perp)} cm to line`,
    },
  };
});

const POOL_4_PARALLEL_DIST = Array.from({ length: 10 }, (_, i) => (loc) => {
  const dist = 5 + i * 1.5;
  const numFmt = (n) =>
    Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US', {
      minimumFractionDigits: Number.isInteger(n) ? 0 : 1,
      maximumFractionDigits: 1,
    });
  const distStr = numFmt(dist);

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΑΠΟΣΤΑΣΗ ΠΑΡΑΛΛΗΛΩΝ ΕΥΘΕΙΩΝ' : 'DISTANCE BETWEEN PARALLELS',
    question:
      loc === 'el'
        ? `Δύο παράλληλες ευθείες ε₁ και ε₂ απέχουν ${unitSpanHtml(`${distStr} cm`)}. Πόση είναι η απόστασή τους σε οποιοδήποτε άλλο σημείο σε cm;`
        : `Two parallel lines l₁ and l₂ are ${unitSpanHtml(`${distStr} cm`)} apart. What is the distance between them at any other point in cm?`,
    correctAnswer: String(dist),
    solution:
      loc === 'el'
        ? `Η απόσταση παράλληλων ευθειών είναι σταθερή: ${distStr} cm.`
        : `The distance between parallel lines is constant: ${distStr} cm.`,
    diagram: {
      kind: 'distance',
      parallel: true,
      perpLabel: `${distStr} cm`,
      summary: `${distStr} cm`,
      ariaLabel: loc === 'el' ? `Σταθερή απόσταση ${distStr} cm παράλληλων ευθειών` : `Constant distance ${distStr} cm between parallels`,
    },
  };
});

const POOL_5_BISECTOR_PROPERTY = Array.from({ length: 10 }, (_, i) => (loc) => {
  const d = 4 + i;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΙΔΙΟΤΗΤΑ ΔΙΧΟΤΟΜΟΥ ΓΩΝΙΑΣ' : 'ANGLE BISECTOR PROPERTY',
    question:
      loc === 'el'
        ? `Σημείο Σ ανήκει στη διχοτόμο της γωνίας xÔy. Αν η απόστασή του από την Ox είναι ${unitSpanHtml(`${numFmt(d)} cm`)}, ποια είναι η απόστασή του από την Oy σε cm;`
        : `Point P lies on the bisector of angle xÔy. If its distance from Ox is ${unitSpanHtml(`${numFmt(d)} cm`)}, what is its distance from Oy in cm?`,
    correctAnswer: String(d),
    solution:
      loc === 'el'
        ? `Κάθε σημείο της διχοτόμου ισαπέχει από τις πλευρές της γωνίας: ${numFmt(d)} cm.`
        : `Every point on the angle bisector is equidistant from its sides: ${numFmt(d)} cm.`,
    diagram: {
      kind: 'angle_bisector',
      pointLabel: loc === 'el' ? `Σ (${numFmt(d)} cm)` : `P (${numFmt(d)} cm)`,
      summary: `${numFmt(d)} cm`,
      ariaLabel: loc === 'el' ? `Ισαπόσταση σημείου διχοτόμου ${numFmt(d)} cm` : `Bisector equidistant point ${numFmt(d)} cm`,
    },
  };
});

const POOL_6_ISOSCELES_BASE = Array.from({ length: 10 }, (_, i) => (loc) => {
  const vertex = 30 + i * 6;
  const base = (180 - vertex) / 2;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΙΣΟΣΚΕΛΕΣ: ΓΩΝΙΕΣ ΒΑΣΗΣ' : 'ISOSCELES: BASE ANGLES',
    question:
      loc === 'el'
        ? `Σε ισοσκελές τρίγωνο ΑΒΓ (ΑΒ ＝ ΑΓ), η γωνία κορυφής είναι <strong>Â ＝ ${unitSpanHtml(`${numFmt(vertex)}°`)}</strong>. Πόσο είναι καθεμία από τις <strong>γωνίες της βάσης</strong> σε μοίρες;`
        : `In isosceles triangle ABC (AB ＝ AC), vertex angle <strong>Â ＝ ${unitSpanHtml(`${numFmt(vertex)}°`)}</strong>. What is each <strong>base angle</strong> in degrees?`,
    correctAnswer: String(base),
    solution:
      loc === 'el'
        ? `Β̂ ＝ Γ̂ ＝ ${fracHtml(`180° － ${numFmt(vertex)}°`, 2, false, true)} ＝ ${numFmt(base)}°.`
        : `B̂ ＝ Ĉ ＝ ${fracHtml(`180° － ${numFmt(vertex)}°`, 2, false, true)} ＝ ${numFmt(base)}°.`,
    diagram: {
      kind: 'triangle',
      showHeight: false,
      topLabel: `Â ＝ ${numFmt(vertex)}°`,
      leftAngle: `${numFmt(base)}°`,
      rightAngle: `${numFmt(base)}°`,
      summary: `${numFmt(base)}°`,
      ariaLabel: loc === 'el' ? `Ισοσκελές τρίγωνο με κορυφή ${numFmt(vertex)}° και βάση ${numFmt(base)}°` : `Isosceles triangle with vertex ${numFmt(vertex)}° and base ${numFmt(base)}°`,
    },
  };
});

const POOL_7_ISOSCELES_VERTEX = Array.from({ length: 10 }, (_, i) => (loc) => {
  const base = 50 + i * 2;
  const vertex = 180 - 2 * base;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΙΣΟΣΚΕΛΕΣ: ΓΩΝΙΑ ΚΟΡΥΦΗΣ' : 'ISOSCELES: VERTEX ANGLE',
    question:
      loc === 'el'
        ? `Σε ισοσκελές τρίγωνο ΑΒΓ (ΑΒ ＝ ΑΓ), καθεμία γωνία βάσης είναι ${unitSpanHtml(`${numFmt(base)}°`)}. Πόσο είναι η <strong>γωνία κορυφής Â</strong> σε μοίρες;`
        : `In isosceles triangle ABC (AB ＝ AC), each base angle is ${unitSpanHtml(`${numFmt(base)}°`)}. What is <strong>vertex angle Â</strong> in degrees?`,
    correctAnswer: String(vertex),
    solution:
      loc === 'el'
        ? `Â ＝ 180° － 2 · ${numFmt(base)}° ＝ ${numFmt(vertex)}°.`
        : `Â ＝ 180° － 2 · ${numFmt(base)}° ＝ ${numFmt(vertex)}°.`,
    diagram: {
      kind: 'triangle',
      showHeight: false,
      topLabel: `Â ＝ ${numFmt(vertex)}°`,
      leftAngle: `${numFmt(base)}°`,
      rightAngle: `${numFmt(base)}°`,
      summary: `Â ＝ ${numFmt(vertex)}°`,
      ariaLabel: loc === 'el' ? `Ισοσκελές τρίγωνο με γωνία κορυφής ${numFmt(vertex)}°` : `Isosceles triangle with vertex angle ${numFmt(vertex)}°`,
    },
  };
});

const POOL_8_EQUILATERAL_PROPERTIES = [
  (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΙΣΟΠΛΕΥΡΟ ΤΡΙΓΩΝΟ: ΓΩΝΙΕΣ' : 'EQUILATERAL TRIANGLE: ANGLES',
    question:
      loc === 'el'
        ? 'Πόσες μοίρες είναι καθεμία από τις γωνίες ενός <strong>ισόπλευρου τριγώνου</strong>;'
        : 'How many degrees is each angle of an <strong>equilateral triangle</strong>?',
    options: makeUniqueOptions('60°', ['90°', '45°', '180°']),
    correctAnswer: '60°',
    solution:
      loc === 'el'
        ? `Κάθε γωνία ισόπλευρου τριγώνου ισούται με ${fracHtml('180°', 3, false, true)} ＝ 60°.`
        : `Each angle of an equilateral triangle equals ${fracHtml('180°', 3, false, true)} ＝ 60°.`,
    diagram: {
      kind: 'triangle',
      showHeight: false,
      topLabel: '60°',
      leftAngle: '60°',
      rightAngle: '60°',
      summary: '60°',
      ariaLabel: loc === 'el' ? 'Ισόπλευρο τρίγωνο με γωνίες 60°' : 'Equilateral triangle with 60° angles',
    },
  }),
  (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΙΣΟΠΛΕΥΡΟ ΤΡΙΓΩΝΟ: ΑΞΟΝΕΣ ΣΥΜΜΕΤΡΙΑΣ' : 'EQUILATERAL: AXES OF SYMMETRY',
    question:
      loc === 'el'
        ? 'Πόσους <strong>άξονες συμμετρίας</strong> έχει ένα ισόπλευρο τρίγωνο;'
        : 'How many <strong>axes of symmetry</strong> does an equilateral triangle have?',
    options: makeUniqueOptions(
      loc === 'el' ? '3 άξονες συμμετρίας' : '3 axes of symmetry',
      loc === 'el'
        ? ['1 άξονα συμμετρίας', '2 άξονες συμμετρίας', 'Κανέναν άξονα συμμετρίας']
        : ['1 axis of symmetry', '2 axes of symmetry', 'No axis of symmetry']
    ),
    correctAnswer: loc === 'el' ? '3 άξονες συμμετρίας' : '3 axes of symmetry',
    solution:
      loc === 'el'
        ? 'Το ισόπλευρο τρίγωνο έχει 3 άξονες συμμετρίας.'
        : 'An equilateral triangle has 3 axes of symmetry.',
    diagram: {
      kind: 'triangle',
      showHeight: true,
      topLabel: '60°',
      leftAngle: '60°',
      rightAngle: '60°',
      summary: loc === 'el' ? '3 άξονες συμμετρίας' : '3 axes of symmetry',
      ariaLabel: loc === 'el' ? 'Άξονας συμμετρίας ισόπλευρου τριγώνου' : 'Symmetry line of equilateral triangle',
    },
  }),
  ...Array.from({ length: 8 }, (_, i) => (loc) => ({
    type: 'mcq',
    topic: loc === 'el' ? 'ΙΣΟΣΚΕΛΕΣ: ΑΞΟΝΕΣ ΣΥΜΜΕΤΡΙΑΣ' : 'ISOSCELES: AXES OF SYMMETRY',
    question:
      loc === 'el'
        ? 'Πόσους <strong>άξονες συμμετρίας</strong> έχει ένα ισοσκελές (μη ισόπλευρο) τρίγωνο;'
        : 'How many <strong>axes of symmetry</strong> does an isosceles (non-equilateral) triangle have?',
    options: makeUniqueOptions(
      loc === 'el' ? '1 άξονα συμμετρίας' : '1 axis of symmetry',
      loc === 'el'
        ? ['2 άξονες συμμετρίας', '3 άξονες συμμετρίας', 'Άπειρους άξονες συμμετρίας']
        : ['2 axes of symmetry', '3 axes of symmetry', 'Infinitely many axes']
    ),
    correctAnswer: loc === 'el' ? '1 άξονα συμμετρίας' : '1 axis of symmetry',
    solution:
      loc === 'el'
        ? 'Το ισοσκελές τρίγωνο έχει 1 άξονα συμμετρίας (τη μεσοκάθετο της βάσης).'
        : 'An isosceles triangle has 1 axis of symmetry (perpendicular bisector of the base).',
    diagram: {
      kind: 'triangle',
      showHeight: true,
      topLabel: loc === 'el' ? 'Κορυφή' : 'Vertex',
      leftAngle: loc === 'el' ? 'Βάση' : 'Base',
      rightAngle: loc === 'el' ? 'Βάση' : 'Base',
      summary: loc === 'el' ? '1 άξονας συμμετρίας' : '1 axis of symmetry',
      ariaLabel: loc === 'el' ? 'Άξονας συμμετρίας ισοσκελούς τριγώνου' : 'Axis of symmetry of isosceles triangle',
    },
  })),
];

const POOL_9_ISOSCELES_LINES = Array.from({ length: 10 }, (_, i) => (loc) => ({
  type: 'mcq',
  topic: loc === 'el' ? 'ΙΣΟΣΚΕΛΕΣ: ΕΙΔΙΚΕΣ ΕΥΘΕΙΕΣ' : 'ISOSCELES: SPECIAL LINES',
  question:
    loc === 'el'
      ? 'Σε ισοσκελές τρίγωνο ΑΒΓ (ΑΒ ＝ ΑΓ), η <strong>διχοτόμος</strong> της γωνίας κορυφής Â είναι ταυτόχρονα:'
      : 'In isosceles triangle ABC (AB ＝ AC), the <strong>bisector</strong> of vertex angle Â is simultaneously:',
  options: makeUniqueOptions(
    loc === 'el'
      ? 'Ύψος, διάμεσος και μεσοκάθετος της βάσης'
      : 'Altitude, median, and perpendicular bisector of the base',
    [
      loc === 'el' ? 'Μόνο ύψος' : 'Only altitude',
      loc === 'el' ? 'Μόνο διάμεσος' : 'Only median',
      loc === 'el' ? 'Καμία άλλη γραμμή' : 'No other line',
    ]
  ),
  correctAnswer:
    loc === 'el'
      ? 'Ύψος, διάμεσος και μεσοκάθετος της βάσης'
      : 'Altitude, median, and perpendicular bisector of the base',
  solution:
    loc === 'el'
      ? 'Η διχοτόμος από την κορυφή Â συμπίπτει με το ύψος, τη διάμεσο και τη μεσοκάθετο της βάσης.'
      : 'The angle bisector from Â coincides with the altitude, median, and perpendicular bisector of the base.',
  diagram: {
    kind: 'triangle',
    showHeight: true,
    topLabel: 'Â',
    leftAngle: loc === 'el' ? 'Μέσο' : 'Midpoint',
    rightAngle: '90°',
    summary: loc === 'el' ? 'Ύψος, διάμεσος & μεσοκάθετος' : 'Altitude, median & bisector',
    ariaLabel: loc === 'el' ? 'Σύμπτωση ύψους, διαμέσου και μεσοκαθέτου σε ισοσκελές τρίγωνο' : 'Coincidence of altitude, median and bisector in isosceles triangle',
  },
}));

const POOL_10_HALF_VERTEX = Array.from({ length: 10 }, (_, i) => (loc) => {
  const vertex = 40 + i * 4;
  const half = vertex / 2;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΙΣΟΣΚΕΛΕΣ: ΥΨΟΣ & ΔΙΧΟΤΟΜΟΣ' : 'ISOSCELES: ALTITUDE & BISECTOR',
    question:
      loc === 'el'
        ? `Στο ισοσκελές τρίγωνο ΑΒΓ (ΑΒ ＝ ΑΓ), η γωνία κορυφής είναι <strong>Â ＝ ${unitSpanHtml(`${numFmt(vertex)}°`)}</strong>. Φέρνουμε το ύψος ΑΔ. Πόσο είναι το μέτρο της γωνίας <strong>ΒÂΔ</strong> σε μοίρες;`
        : `In isosceles triangle ABC (AB ＝ AC), vertex angle <strong>Â ＝ ${unitSpanHtml(`${numFmt(vertex)}°`)}</strong>. Altitude AD is drawn. What is the measure of angle <strong>BÂD</strong> in degrees?`,
    correctAnswer: String(half),
    solution:
      loc === 'el'
        ? `ΒÂΔ ＝ ${fracHtml(`${numFmt(vertex)}°`, 2, false, true)} ＝ ${numFmt(half)}°.`
        : `BÂD ＝ ${fracHtml(`${numFmt(vertex)}°`, 2, false, true)} ＝ ${numFmt(half)}°.`,
    diagram: {
      kind: 'triangle',
      showHeight: true,
      topLabel: `${numFmt(half)}° | ${numFmt(half)}°`,
      leftAngle: '',
      rightAngle: '',
      summary: `ΒÂΔ ＝ ${numFmt(half)}°`,
      ariaLabel: loc === 'el' ? `Γωνία ΒÂΔ ＝ ${numFmt(half)}° σε ισοσκελές τρίγωνο` : `Angle BÂD ＝ ${numFmt(half)}° in isosceles triangle`,
    },
  };
});

const POOL_11_REAL_MESOKATHETOS = Array.from({ length: 10 }, (_, i) => (loc) => {
  const totalKm = 10 + i * 2;
  const halfKm = totalKm / 2;
  const pipeLen = halfKm + 4;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΜΕΣΟΚΑΘΕΤΟΣ' : 'PROBLEMS: PERPENDICULAR BISECTOR',
    question:
      loc === 'el'
        ? `Δύο χωριά Α και Β απέχουν ${unitSpanHtml(`${numFmt(totalKm)} km`)}. Αντλιοστάσιο βρίσκεται πάνω στη μεσοκάθετο του ΑΒ και ο αγωγός προς το Α είναι ${unitSpanHtml(`${numFmt(pipeLen)} km`)}. Πόσα km αγωγού χρειάζονται για το Β;`
        : `Two villages A and B are ${unitSpanHtml(`${numFmt(totalKm)} km`)} apart. A pump station on the perpendicular bisector of AB has a ${unitSpanHtml(`${numFmt(pipeLen)} km`)} pipe to A. How many km of pipe is needed to B?`,
    correctAnswer: String(pipeLen),
    solution:
      loc === 'el'
        ? `Λόγω ισαπόστασης από τη μεσοκάθετο του ΑΒ, η απόσταση στο Β είναι επίσης ${numFmt(pipeLen)} km.`
        : `By the perpendicular bisector equidistant property, the distance to B is also ${numFmt(pipeLen)} km.`,
    diagram: {
      kind: 'bisector_line',
      leftDist: `${numFmt(pipeLen)} km`,
      rightDist: `${numFmt(pipeLen)} km`,
      summary: `${numFmt(pipeLen)} km`,
      ariaLabel: loc === 'el' ? `Αγωγός ${numFmt(pipeLen)} km προς τα χωριά Α και Β` : `Pipeline ${numFmt(pipeLen)} km to villages A and B`,
    },
  };
});

const POOL_12_REAL_ISOSCELES_PERIM = Array.from({ length: 10 }, (_, i) => (loc) => {
  const base = 10 + i;
  const side = 15 + i;
  const perim = 2 * side + base;
  const numFmt = (n) => Number(n).toLocaleString(loc === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: loc === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΠΕΡΙΜΕΤΡΟΣ ΙΣΟΣΚΕΛΟΥΣ' : 'PROBLEMS: ISOSCELES PERIMETER',
    question:
      loc === 'el'
        ? `Ισοσκελές τρίγωνο έχει βάση ${unitSpanHtml(`${numFmt(base)} cm`)} και ίσες πλευρές ${unitSpanHtml(`${numFmt(side)} cm`)}. Πόσα cm είναι η <strong>περίμετρός</strong> του;`
        : `An isosceles triangle has base ${unitSpanHtml(`${numFmt(base)} cm`)} and equal sides ${unitSpanHtml(`${numFmt(side)} cm`)}. What is its <strong>perimeter</strong> in cm?`,
    correctAnswer: String(perim),
    solution:
      loc === 'el'
        ? `Π ＝ 2 · ${numFmt(side)} ＋ ${numFmt(base)} ＝ ${numFmt(perim)} cm.`
        : `P ＝ 2 · ${numFmt(side)} ＋ ${numFmt(base)} ＝ ${numFmt(perim)} cm.`,
    diagram: {
      kind: 'triangle',
      showHeight: false,
      topLabel: `${numFmt(side)} cm | ${numFmt(side)} cm`,
      leftAngle: '',
      rightAngle: '',
      summary: `${loc === 'el' ? 'Π' : 'P'} ＝ ${numFmt(perim)} cm`,
      ariaLabel: loc === 'el' ? `Περίμετρος ισοσκελούς τριγώνου ${numFmt(perim)} cm` : `Perimeter of isosceles triangle ${numFmt(perim)} cm`,
    },
  };
});

const POOLS = [
  POOL_1_MESOKATHETOS_DEF,
  POOL_2_MESOKATHETOS_PROPERTY,
  POOL_3_POINT_TO_LINE,
  POOL_4_PARALLEL_DIST,
  POOL_5_BISECTOR_PROPERTY,
  POOL_6_ISOSCELES_BASE,
  POOL_7_ISOSCELES_VERTEX,
  POOL_8_EQUILATERAL_PROPERTIES,
  POOL_9_ISOSCELES_LINES,
  POOL_10_HALF_VERTEX,
  POOL_11_REAL_MESOKATHETOS,
  POOL_12_REAL_ISOSCELES_PERIM,
];

export default function MesokathetosAsk() {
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
          item: `${baseUrl}/a-gymnasiou/37-mesokathetos-ask`,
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
          '@id': `${baseUrl}/a-gymnasiou/37-mesokathetos-ask#quiz`,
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
          href="/a-gymnasiou/37-mesokathetos"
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

                        <GeometryDiagram spec={q.diagram} locale={locale} />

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