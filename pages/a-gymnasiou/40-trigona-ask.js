import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Layout from '../../components/Layout';

// Καθαρισμός τόνων για κεφαλαία (διατηρείται μόνο το Α')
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

// Ομαδοποίηση αριθμού/όρου με μονάδα ώστε να μη μένει ορφανή μονάδα σε νέα γραμμή
const unitSpanHtml = (text) =>
  `<span class="inline-flex items-center gap-1.5 whitespace-nowrap">${text}</span>`;

// Component Γωνίας (το γράμμα μένει στη γραμμή, το σύμβολο γωνίας τοποθετείται από πάνω)
function Angle({ children, className = '' }) {
  return (
    <span className={`relative inline-block leading-none mx-[1px] ${className}`}>
      <svg
        viewBox="0 0 12 6"
        className="w-[0.75em] h-[0.36em] absolute -top-[0.38em] left-1/2 -translate-x-1/2 text-current overflow-visible pointer-events-none"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M1 5 L6 1 L11 5" />
      </svg>
      <span>{children}</span>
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

// Κατακόρυφο κλάσμα (<Frac num="..." den="..." small={false} />)
function Frac({ num, den, small = false, className = '' }) {
  const sizeClass = small ? 'text-[0.8em]' : 'text-[0.86em]';
  return (
    <span
      className={`inline-grid grid-rows-[1fr_auto_1fr] items-center justify-items-center whitespace-nowrap align-middle mx-0.5 font-mono ${sizeClass} leading-none ${className}`}
    >
      <span className="px-1 pb-0.5 text-center">{num}</span>
      <span className="w-full border-t border-current my-0.5" aria-hidden="true" />
      <span className="px-1 pt-0.5 text-center">{den}</span>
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

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[j], arr[i]] = [arr[i], arr[j]];
  }
  return arr;
}

function ensureFourUniqueOptions(correct, distractorsGen) {
  const set = new Set([String(correct).trim()]);
  let attempts = 0;
  while (set.size < 4 && attempts < 100) {
    attempts += 1;
    const cand = distractorsGen();
    if (cand !== undefined && cand !== null && String(cand).trim() !== '') {
      set.add(String(cand).trim());
    }
  }
  let fallbackCount = 1;
  while (set.size < 4) {
    set.add(`${correct} (${fallbackCount})`);
    fallbackCount += 1;
  }
  return shuffle(Array.from(set));
}

// Βοηθητική συνάρτηση για σχεδίαση τόξου γωνίας σε SVG γύρω από κορυφή V προς σημεία P1, P2
function makeAngleArcPath(vertex, p1, p2, radius = 22) {
  const [vx, vy] = vertex;
  const a1 = Math.atan2(p1[1] - vy, p1[0] - vx);
  const a2 = Math.atan2(p2[1] - vy, p2[0] - vx);

  let diff = a2 - a1;
  while (diff <= -Math.PI) diff += Math.PI * 2;
  while (diff > Math.PI) diff -= Math.PI * 2;

  const startX = vx + radius * Math.cos(a1);
  const startY = vy + radius * Math.sin(a1);
  const endX = vx + radius * Math.cos(a2);
  const endY = vy + radius * Math.sin(a2);
  const sweepFlag = diff >= 0 ? 1 : 0;

  const midAngle = a1 + diff / 2;
  const labelDist = radius + 14;
  const labelX = vx + labelDist * Math.cos(midAngle);
  const labelY = vy + labelDist * Math.sin(midAngle);

  return {
    d: `M ${startX.toFixed(1)} ${startY.toFixed(1)} A ${radius} ${radius} 0 0 ${sweepFlag} ${endX.toFixed(1)} ${endY.toFixed(1)}`,
    labelX: Number(labelX.toFixed(1)),
    labelY: Number(labelY.toFixed(1)),
  };
}

// Επεξηγηματικό σχήμα SVG τριγώνου στη λύση μετά την υποβολή
function TriangleDiagram({ spec, locale }) {
  if (!spec) return null;
  const isEn = locale === 'en';
  const kind = spec.kind || 'scalene';

  if (kind === 'right') {
    const vTop = [190, 34];
    const vBl = [190, 142];
    const vBr = [430, 142];
    const topArc = spec.topArc ? makeAngleArcPath(vTop, vBl, vBr, 22) : null;
    const brArc = spec.brArc ? makeAngleArcPath(vBr, vTop, vBl, 24) : null;

    return (
      <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
        <svg
          viewBox="0 0 620 185"
          role="img"
          aria-label={spec.ariaLabel}
          className="w-full max-w-[580px] h-auto mx-auto block select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <polygon
            points="190,142 190,34 430,142"
            fill="#1e293b"
            stroke="#38bdf8"
            strokeWidth="2.5"
          />
          <polyline
            points="190,126 206,126 206,142"
            fill="none"
            stroke="#34d399"
            strokeWidth="2"
          />
          {spec.showBlAngle && (
            <text x="216" y="122" fill="#6ee7b7" fontSize="10.5" fontWeight="bold">
              90°
            </text>
          )}

          {topArc && (
            <>
              <path d={topArc.d} fill="none" stroke="#fbbf24" strokeWidth="2" />
              <text
                x={topArc.labelX + 6}
                y={topArc.labelY + 2}
                fill="#fde68a"
                fontSize="11"
                fontWeight="bold"
                textAnchor="start"
              >
                {spec.topArc}
              </text>
            </>
          )}

          {brArc && (
            <>
              <path d={brArc.d} fill="none" stroke="#fbbf24" strokeWidth="2" />
              <text
                x={brArc.labelX - 8}
                y={brArc.labelY - 2}
                fill="#fde68a"
                fontSize="11"
                fontWeight="bold"
                textAnchor="end"
              >
                {spec.brArc}
              </text>
            </>
          )}

          {/* Ετικέτες πλευρών στα μέσα τους */}
          {spec.leftSideLabel && (
            <text x="174" y="92" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="end">
              {spec.leftSideLabel}
            </text>
          )}
          {spec.bottomSideLabel && (
            <text x="310" y="158" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="middle">
              {spec.bottomSideLabel}
            </text>
          )}
          {spec.rightSideLabel && (
            <text x="328" y="78" fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="start">
              {spec.rightSideLabel}
            </text>
          )}

          {/* Ονόματα κορυφών (όταν δίνεται κορυφή, όχι μοίρες) */}
          {spec.topVertex && (
            <text x="184" y="25" fill="#cbd5e1" fontSize="11" fontWeight="bold" textAnchor="end">
              {spec.topVertex}
            </text>
          )}
          {spec.bottomLeftVertex && (
            <text x="176" y="148" fill="#cbd5e1" fontSize="11" fontWeight="bold" textAnchor="end">
              {spec.bottomLeftVertex}
            </text>
          )}
          {spec.bottomRightVertex && (
            <text x="442" y="148" fill="#cbd5e1" fontSize="11" fontWeight="bold" textAnchor="start">
              {spec.bottomRightVertex}
            </text>
          )}

          <text x="310" y="177" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.summary}
          </text>
        </svg>
      </div>
    );
  }

  const shapes = {
    equilateral: {
      top: [310, 26],
      bl: [238, 150],
      br: [382, 150],
      leftMid: [262, 86],
      rightMid: [358, 86],
      bottomMid: [310, 165],
    },
    isosceles: {
      top: [310, 24],
      bl: [220, 148],
      br: [400, 148],
      leftMid: [252, 84],
      rightMid: [368, 84],
      bottomMid: [310, 164],
    },
    scalene: {
      top: [248, 26],
      bl: [175, 148],
      br: [445, 148],
      leftMid: [198, 84],
      rightMid: [360, 82],
      bottomMid: [310, 164],
    },
    obtuse: {
      top: [195, 42],
      bl: [245, 148],
      br: [445, 148],
      leftMid: [206, 96],
      rightMid: [332, 88],
      bottomMid: [345, 164],
    },
  };

  const geom = shapes[kind] || shapes.scalene;
  const polyPoints = `${geom.top[0]},${geom.top[1]} ${geom.bl[0]},${geom.bl[1]} ${geom.br[0]},${geom.br[1]}`;

  const topArc = spec.topArc ? makeAngleArcPath(geom.top, geom.bl, geom.br, 22) : null;
  const blArc = spec.blArc ? makeAngleArcPath(geom.bl, geom.br, geom.top, 24) : null;
  const brArc = spec.brArc ? makeAngleArcPath(geom.br, geom.top, geom.bl, 24) : null;

  return (
    <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
      <svg
        viewBox="0 0 620 185"
        role="img"
        aria-label={spec.ariaLabel}
        className="w-full max-w-[580px] h-auto mx-auto block select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <polygon
          points={polyPoints}
          fill="#1e293b"
          stroke="#38bdf8"
          strokeWidth="2.5"
        />
        {spec.showBisector && (
          <line
            x1={geom.top[0]}
            y1={geom.top[1]}
            x2={(geom.bl[0] + geom.br[0]) / 2}
            y2={geom.bl[1]}
            stroke="#34d399"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
        )}

        {/* Εσωτερικά γωνιακά τόξα & μοίρες */}
        {topArc && (
          <>
            <path d={topArc.d} fill="none" stroke="#fbbf24" strokeWidth="2" />
            <text
              x={topArc.labelX}
              y={topArc.labelY + 4}
              fill="#fde68a"
              fontSize="10.5"
              fontWeight="bold"
              textAnchor="middle"
            >
              {spec.topArc}
            </text>
          </>
        )}

        {blArc && (
          <>
            <path d={blArc.d} fill="none" stroke="#34d399" strokeWidth="2" />
            <text
              x={blArc.labelX + 8}
              y={blArc.labelY - 2}
              fill="#6ee7b7"
              fontSize="10.5"
              fontWeight="bold"
              textAnchor="start"
            >
              {spec.blArc}
            </text>
          </>
        )}

        {brArc && (
          <>
            <path d={brArc.d} fill="none" stroke="#34d399" strokeWidth="2" />
            <text
              x={brArc.labelX - 8}
              y={brArc.labelY - 2}
              fill="#6ee7b7"
              fontSize="10.5"
              fontWeight="bold"
              textAnchor="end"
            >
              {spec.brArc}
            </text>
          </>
        )}

        {/* Ονόματα κορυφών (όταν ζητούνται κορυφές) */}
        {spec.topVertex && (
          <text
            x={geom.top[0]}
            y={geom.top[1] - 8}
            fill="#cbd5e1"
            fontSize="11"
            fontWeight="bold"
            textAnchor="middle"
          >
            {spec.topVertex}
          </text>
        )}
        {spec.bottomLeftVertex && (
          <text
            x={geom.bl[0] - 10}
            y={geom.bl[1] + 4}
            fill="#cbd5e1"
            fontSize="11"
            fontWeight="bold"
            textAnchor="end"
          >
            {spec.bottomLeftVertex}
          </text>
        )}
        {spec.bottomRightVertex && (
          <text
            x={geom.br[0] + 10}
            y={geom.br[1] + 4}
            fill="#cbd5e1"
            fontSize="11"
            fontWeight="bold"
            textAnchor="start"
          >
            {spec.bottomRightVertex}
          </text>
        )}

        {/* Μήκη / ονόματα πλευρών (στα μέσα των 3 πλευρών) */}
        {spec.leftSideLabel && (
          <text
            x={geom.leftMid[0]}
            y={geom.leftMid[1]}
            fill="#fde68a"
            fontSize="11"
            fontWeight="bold"
            textAnchor="end"
          >
            {spec.leftSideLabel}
          </text>
        )}
        {spec.rightSideLabel && (
          <text
            x={geom.rightMid[0]}
            y={geom.rightMid[1]}
            fill="#fde68a"
            fontSize="11"
            fontWeight="bold"
            textAnchor="start"
          >
            {spec.rightSideLabel}
          </text>
        )}
        {spec.bottomSideLabel && (
          <text
            x={geom.bottomMid[0]}
            y={geom.bottomMid[1]}
            fill="#6ee7b7"
            fontSize="11"
            fontWeight="bold"
            textAnchor="middle"
          >
            {spec.bottomSideLabel}
          </text>
        )}

        <text x="310" y="178" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
          {spec.summary || (isEn ? 'Triangle' : 'Τρίγωνο')}
        </text>
      </svg>
    </div>
  );
}

// Συγκεντρωτικό λεξικό I18N (el / en)
const I18N = {
  el: {
    metaTitle: "Ασκήσεις: Τα Τρίγωνα | Α' Γυμνασίου",
    metaDesc:
      "Διαδραστικές ασκήσεις στα τρίγωνα της Α' Γυμνασίου: πρωτεύοντα στοιχεία, κατηγορίες ως προς τις πλευρές και τις γωνίες, υπολογισμοί και προβλήματα.",
    backNav: "Α' Γυμνασίου",
    theoryBtn: "ΘΕΩΡΙΑ",
    heroBadge: "ΑΣΚΗΣΕΙΣ • ΚΕΦΑΛΑΙΟ 05 • Α' ΓΥΜΝΑΣΙΟΥ",
    heroTitle: "Τα Τρίγωνα: Εξάσκηση",
    heroDesc:
      "12 δυναμικές ερωτήσεις και προβλήματα στα πρωτεύοντα στοιχεία και τις κατηγορίες τριγώνων. Απάντησε και πάτησε «Έλεγχος».",
    btnNewSet: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    btnTryNewSet: "ΔΟΚΙΜΑΣΤΕ ΝΕΟ ΣΕΤ",
    scoreLabel: "Αποτέλεσμα",
    scoreGreat:
      "Εξαιρετική επίδοση! Κατέχεις πλήρως τα πρωτεύοντα στοιχεία και την ταξινόμηση των τριγώνων.",
    scoreGood:
      "Πολύ καλή προσπάθεια! Μελέτησε τα αναλυτικά βήματα παρακάτω στα σημεία που δυσκολεύτηκες.",
    scoreNeedWork:
      "Χρειάζεται λίγη επανάληψη ακόμα στα πρωτεύοντα στοιχεία και τις κατηγορίες τριγώνων!",
    correctBadge: "Σωστό",
    wrongBadge: "Λάθος",
    answeredLabel: "ΑΠΑΝΤΗΘΗΚΑΝ",
    checkBtn: "ΕΛΕΓΧΟΣ",
    correctAnswerTitle: "Σωστή Απάντηση:",
    tableStep: "Στοιχείο / Βήμα",
    tableAnalysis: "Ανάλυση Δεδομένων",
    problemBadge: "ΠΡΟΒΛΗΜΑ",
    breadcrumbHome: "Αρχική",
    breadcrumbCurrent: "Ασκήσεις: Τα Τρίγωνα",
  },
  en: {
    metaTitle: "Exercises: Triangles | Grade 7",
    metaDesc:
      "Interactive Grade 7 geometry exercises on triangles: primary elements, classification by sides and angles, and applied problems.",
    backNav: "Grade 7 Math",
    theoryBtn: "THEORY",
    heroBadge: "EXERCISES • CHAPTER 05 • GRADE 7",
    heroTitle: "Triangles: Practice",
    heroDesc:
      "12 dynamic questions and problems on primary elements and triangle classification. Answer and press 'Check'.",
    btnNewSet: "NEW EXERCISES",
    btnTryNewSet: "TRY NEW SET",
    scoreLabel: "Score",
    scoreGreat:
      "Outstanding performance! You have mastered the primary elements and classification of triangles.",
    scoreGood:
      "Very good effort! Review the detailed steps below for any questions you missed.",
    scoreNeedWork:
      "Needs a bit more review on primary elements and triangle categories!",
    correctBadge: "Correct",
    wrongBadge: "Wrong",
    answeredLabel: "ANSWERED",
    checkBtn: "CHECK",
    correctAnswerTitle: "Correct Answer:",
    tableStep: "Element / Step",
    tableAnalysis: "Data Analysis",
    problemBadge: "PROBLEM",
    breadcrumbHome: "Home",
    breadcrumbCurrent: "Exercises: Triangles",
  },
};

export default function TrigonaExercises() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const isEl = locale === 'el';
  const t = I18N[locale];
  const locCode = isEl ? 'el-GR' : 'en-US';
  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';

  const [questions, setQuestions] = useState([]);
  const [userAnswers, setUserAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const loadNewSet = (targetLocale = locale) => {
    const elMode = targetLocale === 'el';
    const qList = [];

    // Q1: True / False — 10 εκδοχές
    const q1Variant = randInt(0, 9);
    const q1IsCorrect = q1Variant % 2 === 0;
    const q1PromptsEl = [
      'Τα πρωτεύοντα στοιχεία ενός τριγώνου είναι οι 3 πλευρές και οι 3 εσωτερικές γωνίες του.',
      'Οποιαδήποτε τρία σημεία του επιπέδου, ακόμη κι αν βρίσκονται στην ίδια ευθεία, σχηματίζουν τρίγωνο.',
      'Σε τρίγωνο ΑΒΓ, η πλευρά α βρίσκεται απέναντι από την κορυφή Α και είναι το τμήμα ΒΓ.',
      'Σε τρίγωνο ΑΒΓ, η πλευρά α είναι πάντοτε το ευθύγραμμο τμήμα ΑΒ.',
      'Ένα τρίγωνο έχει 3 κορυφές που δεν βρίσκονται στην ίδια ευθεία.',
      'Ένα τρίγωνο μπορεί να έχει 4 εσωτερικές γωνίες.',
      'Σε τρίγωνο ΔΕΖ, απέναντι από τη γωνία Ε̂ βρίσκεται η πλευρά ΔΖ.',
      'Σε τρίγωνο ΔΕΖ, απέναντι από την κορυφή Δ βρίσκεται η πλευρά ΔΕ.',
      'Το άθροισμα των τριών γωνιών κάθε τριγώνου στο επίπεδο είναι 180°.',
      'Ένα τρίγωνο μπορεί να έχει δύο ορθές γωνίες (90° και 90°).',
    ];
    const q1PromptsEn = [
      'The primary elements of a triangle are its 3 sides and 3 interior angles.',
      'Any three points on a plane, even if collinear, form a triangle.',
      'In triangle ABC, side a lies opposite vertex A and is segment BC.',
      'In triangle ABC, side a is always segment AB.',
      'A triangle has 3 non-collinear vertices.',
      'A triangle can have 4 interior angles.',
      'In triangle DEF, opposite angle Ê lies side DF.',
      'In triangle DEF, opposite vertex D lies side DE.',
      'The sum of the three interior angles of any planar triangle is 180°.',
      'A triangle can have two right angles (90° and 90°).',
    ];

    qList.push({
      id: 1,
      title: elMode ? 'Ορισμός & Πρωτεύοντα Στοιχεία' : 'Definition & Primary Elements',
      prompt: elMode ? q1PromptsEl[q1Variant] : q1PromptsEn[q1Variant],
      type: 'tf',
      correct: q1IsCorrect ? (elMode ? 'Σωστό' : 'True') : (elMode ? 'Λάθος' : 'False'),
      options: elMode ? ['Σωστό', 'Λάθος'] : ['True', 'False'],
      explanation: elMode
        ? 'Τρίγωνο ορίζεται από 3 μη συνευθειακές κορυφές, 3 πλευρές και 3 γωνίες με άθροισμα 180°.'
        : 'A triangle has 3 non-collinear vertices, 3 sides, and 3 interior angles summing to 180°.',
      diagram: {
        kind: 'scalene',
        topVertex: elMode ? 'Α' : 'A',
        bottomLeftVertex: elMode ? 'Β' : 'B',
        bottomRightVertex: elMode ? 'Γ' : 'C',
        leftSideLabel: elMode ? 'γ' : 'c',
        rightSideLabel: elMode ? 'β' : 'b',
        bottomSideLabel: elMode ? 'α' : 'a',
        summary: elMode ? '3 κορυφές, 3 πλευρές, 3 γωνίες' : '3 vertices, 3 sides, 3 angles',
        ariaLabel: elMode ? 'Τρίγωνο με 3 κορυφές και 3 πλευρές' : 'Triangle with 3 vertices and 3 sides',
      },
    });

    // Q2: MCQ — Απέναντι πλευρά / γωνία — ≥10 εκδοχές
    const triNamesEl = [
      { name: 'ΔΕΖ', v: ['Δ', 'Ε', 'Ζ'], sides: ['ΕΖ', 'ΔΖ', 'ΔΕ'] },
      { name: 'ΚΛΜ', v: ['Κ', 'Λ', 'Μ'], sides: ['ΛΜ', 'ΚΜ', 'ΚΛ'] },
      { name: 'ΠΡΣ', v: ['Π', 'Ρ', 'Σ'], sides: ['ΡΣ', 'ΠΣ', 'ΠΡ'] },
      { name: 'ΑΒΓ', v: ['Α', 'Β', 'Γ'], sides: ['ΒΓ', 'ΑΓ', 'ΑΒ'] },
      { name: 'ΖΗΘ', v: ['Ζ', 'Η', 'Θ'], sides: ['ΗΘ', 'ΖΘ', 'ΖΗ'] },
    ];
    const triNamesEn = [
      { name: 'DEF', v: ['D', 'E', 'F'], sides: ['EF', 'DF', 'DE'] },
      { name: 'KLM', v: ['K', 'L', 'M'], sides: ['LM', 'KM', 'KL'] },
      { name: 'PRS', v: ['P', 'R', 'S'], sides: ['RS', 'PS', 'PR'] },
      { name: 'ABC', v: ['A', 'B', 'C'], sides: ['BC', 'AC', 'AB'] },
      { name: 'ZHT', v: ['Z', 'H', 'T'], sides: ['HT', 'ZT', 'ZH'] },
    ];
    const triObj = elMode ? triNamesEl[randInt(0, 4)] : triNamesEn[randInt(0, 4)];
    const targetIdx = randInt(0, 2);
    const targetVertex = triObj.v[targetIdx];
    const oppSide = triObj.sides[targetIdx];
    const vLeft = triObj.v[(targetIdx + 1) % 3];
    const vRight = triObj.v[(targetIdx + 2) % 3];
    const q2Distractors = [
      ...triObj.sides,
      `${targetVertex}${vLeft}`,
      `${vRight}${targetVertex}`,
      elMode ? `Η γωνία ${targetVertex}` : `Angle ∠${targetVertex}`,
    ];

    qList.push({
      id: 2,
      title: elMode ? 'Απέναντι Στοιχεία Τριγώνου' : 'Opposite Elements of a Triangle',
      prompt: elMode
        ? `Στο τρίγωνο ${triObj.name}, ποια πλευρά βρίσκεται απέναντι από την κορυφή ${targetVertex};`
        : `In triangle ${triObj.name}, which side lies opposite to vertex ${targetVertex}?`,
      type: 'mcq',
      correct: oppSide,
      options: ensureFourUniqueOptions(oppSide, () => q2Distractors[randInt(0, q2Distractors.length - 1)]),
      renderOption: (opt) => {
        if (elMode && opt.startsWith('Η γωνία ')) {
          const letter = opt.replace('Η γωνία ', '');
          return (
            <span>
              Η γωνία <Angle>{letter}</Angle>
            </span>
          );
        }
        return opt;
      },
      explanation: elMode
        ? `Απέναντι από την κορυφή ${targetVertex} βρίσκεται η πλευρά ${oppSide}.`
        : `Opposite vertex ${targetVertex} lies side ${oppSide}.`,
      diagram: {
        kind: 'scalene',
        topVertex: targetVertex,
        bottomLeftVertex: vLeft,
        bottomRightVertex: vRight,
        bottomSideLabel: oppSide,
        summary: `${targetVertex} ➔ ${oppSide}`,
        ariaLabel: elMode ? `Τρίγωνο ${triObj.name} με κορυφή ${targetVertex}` : `Triangle ${triObj.name} with vertex ${targetVertex}`,
      },
    });

    // Q3: MCQ — Κατηγορία ως προς τις πλευρές — ≥10 εκδοχές
    const sideCase = randInt(0, 2);
    let leftS;
    let rightS;
    let bottomS;
    let correctSideCat;
    let diagramKindQ3;
    const sideCatsEl = ['Σκαληνό τρίγωνο', 'Ισοσκελές τρίγωνο', 'Ισόπλευρο τρίγωνο'];
    const sideCatsEn = ['Scalene triangle', 'Isosceles triangle', 'Equilateral triangle'];

    if (sideCase === 0) {
      leftS = randInt(4, 6);
      rightS = leftS + randInt(1, 2);
      bottomS = rightS + 2;
      correctSideCat = elMode ? sideCatsEl[0] : sideCatsEn[0];
      diagramKindQ3 = 'scalene';
    } else if (sideCase === 1) {
      const leg = randInt(6, 11);
      const base = randInt(3, 9);
      leftS = leg;
      rightS = leg;
      bottomS = base === leg ? base + 2 : base;
      correctSideCat = elMode ? sideCatsEl[1] : sideCatsEn[1];
      diagramKindQ3 = 'isosceles';
    } else {
      const eq = randInt(4, 12);
      leftS = eq;
      rightS = eq;
      bottomS = eq;
      correctSideCat = elMode ? sideCatsEl[2] : sideCatsEn[2];
      diagramKindQ3 = 'equilateral';
    }

    const q3Distractors = elMode
      ? [...sideCatsEl, 'Ορθογώνιο τρίγωνο', 'Αμβλυγώνιο τρίγωνο']
      : [...sideCatsEn, 'Right triangle', 'Obtuse triangle'];

    qList.push({
      id: 3,
      title: elMode ? 'Κατηγορία ως προς τις Πλευρές' : 'Classification by Side Lengths',
      prompt: elMode
        ? `Ένα τρίγωνο έχει πλευρές μήκους ${unitSpanHtml(`${leftS} cm`)}, ${unitSpanHtml(`${rightS} cm`)} και ${unitSpanHtml(`${bottomS} cm`)}. Πώς χαρακτηρίζεται ως προς τις πλευρές του;`
        : `A triangle has side lengths ${unitSpanHtml(`${leftS} cm`)}, ${unitSpanHtml(`${rightS} cm`)}, and ${unitSpanHtml(`${bottomS} cm`)}. How is it classified by its sides?`,
      type: 'mcq',
      correct: correctSideCat,
      options: ensureFourUniqueOptions(correctSideCat, () => q3Distractors[randInt(0, q3Distractors.length - 1)]),
      explanation: elMode
        ? `Πλευρές ${leftS} cm, ${rightS} cm, ${bottomS} cm ⇒ ${correctSideCat}.`
        : `Sides ${leftS} cm, ${rightS} cm, ${bottomS} cm ⇒ ${correctSideCat}.`,
      diagram: {
        kind: diagramKindQ3,
        leftSideLabel: `${leftS} cm`,
        rightSideLabel: `${rightS} cm`,
        bottomSideLabel: `${bottomS} cm`,
        summary: correctSideCat,
        ariaLabel: elMode ? `Τρίγωνο με πλευρές ${leftS} cm, ${rightS} cm, ${bottomS} cm` : `Triangle with sides ${leftS} cm, ${rightS} cm, ${bottomS} cm`,
      },
    });

    // Q4: MCQ — Κατηγορία ως προς τις γωνίες (με τόξα γωνιών μέσα στο τρίγωνο!)
    const angleCase = randInt(0, 2);
    let g1;
    let g2;
    let g3;
    let correctAngleCat;
    let diagramKindQ4;
    const angleCatsEl = ['Οξυγώνιο τρίγωνο', 'Ορθογώνιο τρίγωνο', 'Αμβλυγώνιο τρίγωνο'];
    const angleCatsEn = ['Acute triangle', 'Right triangle', 'Obtuse triangle'];

    if (angleCase === 0) {
      g1 = randInt(50, 70);
      g2 = randInt(55, 75);
      g3 = 180 - g1 - g2;
      correctAngleCat = elMode ? angleCatsEl[0] : angleCatsEn[0];
      diagramKindQ4 = 'scalene';
    } else if (angleCase === 1) {
      g1 = 90;
      g2 = randInt(25, 65);
      g3 = 90 - g2;
      correctAngleCat = elMode ? angleCatsEl[1] : angleCatsEn[1];
      diagramKindQ4 = 'right';
    } else {
      g1 = randInt(105, 130);
      g2 = randInt(20, 38);
      g3 = 180 - g1 - g2;
      correctAngleCat = elMode ? angleCatsEl[2] : angleCatsEn[2];
      diagramKindQ4 = 'obtuse';
    }

    const q4Distractors = elMode
      ? [...angleCatsEl, 'Ισόπλευρο τρίγωνο', 'Σκαληνό τρίγωνο']
      : [...angleCatsEn, 'Equilateral triangle', 'Scalene triangle'];

    qList.push({
      id: 4,
      title: elMode ? 'Κατηγορία ως προς τις Γωνίες' : 'Classification by Angle Measures',
      prompt: elMode
        ? `Οι γωνίες ενός τριγώνου έχουν μέτρα ${unitSpanHtml(`${g1}°`)}, ${unitSpanHtml(`${g2}°`)} και ${unitSpanHtml(`${g3}°`)}. Πώς χαρακτηρίζεται το τρίγωνο ως προς τις γωνίες του;`
        : `The interior angles of a triangle measure ${unitSpanHtml(`${g1}°`)}, ${unitSpanHtml(`${g2}°`)}, and ${unitSpanHtml(`${g3}°`)}. How is the triangle classified by its angles?`,
      type: 'mcq',
      correct: correctAngleCat,
      options: ensureFourUniqueOptions(correctAngleCat, () => q4Distractors[randInt(0, q4Distractors.length - 1)]),
      explanation: elMode
        ? `Γωνίες ${g1}°, ${g2}°, ${g3}° ⇒ ${correctAngleCat}.`
        : `Angles ${g1}°, ${g2}°, ${g3}° ⇒ ${correctAngleCat}.`,
      diagram:
        diagramKindQ4 === 'right'
          ? {
              kind: 'right',
              showBlAngle: true,
              topArc: `${g2}°`,
              brArc: `${g3}°`,
              summary: correctAngleCat,
              ariaLabel: elMode ? `Ορθογώνιο τρίγωνο με γωνίες 90°, ${g2}°, ${g3}°` : `Right triangle with angles 90°, ${g2}°, ${g3}°`,
            }
          : {
              kind: diagramKindQ4,
              topArc: `${g1}°`,
              blArc: `${g2}°`,
              brArc: `${g3}°`,
              summary: correctAngleCat,
              ariaLabel: elMode ? `Τρίγωνο με γωνίες ${g1}°, ${g2}°, ${g3}°` : `Triangle with angles ${g1}°, ${g2}°, ${g3}°`,
            },
    });

    // Q5: True / False — Ιδιότητες τριγώνων (με τόξα γωνιών μέσα στο τρίγωνο!)
    const q5Variant = randInt(0, 9);
    const q5IsCorrect = q5Variant % 2 === 0;
    const q5PromptsEl = [
      'Κάθε ισόπλευρο τρίγωνο έχει όλες τις γωνίες του ίσες με 60°.',
      'Ένα τρίγωνο μπορεί να έχει δύο αμβλείες γωνίες.',
      'Σε ένα ισοσκελές τρίγωνο οι προσκείμενες γωνίες στη βάση είναι ίσες.',
      'Κάθε ισοσκελές τρίγωνο είναι υποχρεωτικά και ισόπλευρο.',
      'Σε ένα ορθογώνιο τρίγωνο οι δύο οξείες γωνίες έχουν άθροισμα 90°.',
      'Η υποτείνουσα ενός ορθογωνίου τριγώνου βρίσκεται δίπλα στην ορθή γωνία.',
      'Κάθε ισόπλευρο τρίγωνο είναι και ισοσκελές.',
      'Ένα αμβλυγώνιο τρίγωνο μπορεί να έχει και ορθή γωνία 90°.',
      'Σε ένα τρίγωνο απέναντι από μεγαλύτερη πλευρά βρίσκεται μεγαλύτερη γωνία.',
      'Ένα σκαληνό τρίγωνο έχει πάντοτε δύο ίσες πλευρές.',
    ];
    const q5PromptsEn = [
      'Every equilateral triangle has all three angles equal to 60°.',
      'A triangle can have two obtuse angles.',
      'In an isosceles triangle, the base angles are equal.',
      'Every isosceles triangle is necessarily equilateral.',
      'In a right triangle, the two acute angles sum to 90°.',
      'The hypotenuse of a right triangle is adjacent to the right angle.',
      'Every equilateral triangle is also isosceles.',
      'An obtuse triangle can also have a 90° right angle.',
      'In a triangle, a greater side lies opposite a greater angle.',
      'A scalene triangle always has two equal sides.',
    ];

    qList.push({
      id: 5,
      title: elMode ? 'Ιδιότητες Ισοσκελούς & Ισόπλευρου' : 'Properties of Isosceles & Equilateral Triangles',
      prompt: elMode ? q5PromptsEl[q5Variant] : q5PromptsEn[q5Variant],
      type: 'tf',
      correct: q5IsCorrect ? (elMode ? 'Σωστό' : 'True') : (elMode ? 'Λάθος' : 'False'),
      options: elMode ? ['Σωστό', 'Λάθος'] : ['True', 'False'],
      explanation: elMode
        ? 'Το άθροισμα γωνιών τριγώνου είναι 180°, σε ισοσκελές ισούνται οι γωνίες βάσης και σε ισόπλευρο κάθε γωνία είναι 60°.'
        : 'Triangle angles sum to 180°, isosceles triangles have equal base angles, and equilateral triangles have 60° angles.',
      diagram: {
        kind: 'equilateral',
        showBisector: true,
        topArc: '60°',
        blArc: '60°',
        brArc: '60°',
        summary: elMode ? 'Ισόπλευρο τρίγωνο: γωνίες 60°' : 'Equilateral triangle: 60° angles',
        ariaLabel: elMode ? 'Ισόπλευρο τρίγωνο με γωνίες 60°' : 'Equilateral triangle with 60° angles',
      },
    });

    // Q6: MCQ — Υποτείνουσα ορθογωνίου τριγώνου — ≥10 εκδοχές
    const rightConfigsEl = [
      { tri: 'ΑΒΓ', rightLetter: 'Α', hyp: 'ΒΓ', leg1: 'ΑΒ', leg2: 'ΑΓ' },
      { tri: 'ΑΒΓ', rightLetter: 'Β', hyp: 'ΑΓ', leg1: 'ΑΒ', leg2: 'ΒΓ' },
      { tri: 'ΔΕΖ', rightLetter: 'Ε', hyp: 'ΔΖ', leg1: 'ΔΕ', leg2: 'ΕΖ' },
      { tri: 'ΚΛΜ', rightLetter: 'Μ', hyp: 'ΚΛ', leg1: 'ΚΜ', leg2: 'ΛΜ' },
      { tri: 'ΠΡΣ', rightLetter: 'Ρ', hyp: 'ΠΣ', leg1: 'ΠΡ', leg2: 'ΡΣ' },
    ];
    const rightConfigsEn = [
      { tri: 'ABC', rightLetter: 'A', hyp: 'BC', leg1: 'AB', leg2: 'AC' },
      { tri: 'ABC', rightLetter: 'B', hyp: 'AC', leg1: 'AB', leg2: 'BC' },
      { tri: 'DEF', rightLetter: 'E', hyp: 'DF', leg1: 'DE', leg2: 'EF' },
      { tri: 'KLM', rightLetter: 'M', hyp: 'KL', leg1: 'KM', leg2: 'LM' },
      { tri: 'PRS', rightLetter: 'R', hyp: 'PS', leg1: 'PR', leg2: 'RS' },
    ];
    const rCfg = elMode ? rightConfigsEl[randInt(0, 4)] : rightConfigsEn[randInt(0, 4)];
    const q6Distractors = elMode
      ? ['ΑΒ', 'ΑΓ', 'ΒΓ', 'ΔΕ', 'ΕΖ', 'ΔΖ', 'ΚΜ', 'ΛΜ', 'ΚΛ', 'ΠΡ']
      : ['AB', 'AC', 'BC', 'DE', 'EF', 'DF', 'KM', 'LM', 'KL', 'PR'];

    qList.push({
      id: 6,
      title: elMode ? 'Υποτείνουσα Ορθογωνίου Τριγώνου' : 'Hypotenuse of a Right Triangle',
      prompt: elMode ? (
        <span>
          Το τρίγωνο {rCfg.tri} είναι ορθογώνιο με ορθή γωνία <Angle>{rCfg.rightLetter}</Angle> ＝ 90°. Ποια είναι η υποτείνουσά του;
        </span>
      ) : (
        <span>
          Triangle {rCfg.tri} is a right triangle with right angle ∠{rCfg.rightLetter} ＝ 90°. Which side is its hypotenuse?
        </span>
      ),
      type: 'mcq',
      correct: rCfg.hyp,
      options: ensureFourUniqueOptions(rCfg.hyp, () => q6Distractors[randInt(0, q6Distractors.length - 1)]),
      explanation: elMode
        ? `Απέναντι από την ορθή γωνία βρίσκεται η υποτείνουσα ${rCfg.hyp}.`
        : `Opposite the right angle lies the hypotenuse ${rCfg.hyp}.`,
      diagram: {
        kind: 'right',
        showBlAngle: true,
        leftSideLabel: rCfg.leg1,
        bottomSideLabel: rCfg.leg2,
        rightSideLabel: rCfg.hyp,
        bottomLeftVertex: rCfg.rightLetter,
        summary: `${elMode ? 'Υποτείνουσα' : 'Hypotenuse'}: ${rCfg.hyp}`,
        ariaLabel: elMode ? `Ορθογώνιο τρίγωνο ${rCfg.tri} με υποτείνουσα ${rCfg.hyp}` : `Right triangle ${rCfg.tri} with hypotenuse ${rCfg.hyp}`,
      },
    });

    // Q7: MCQ — Αδύνατος συνδυασμός ταξινόμησης — ≥10 εκδοχές
    const q7Correct = elMode ? 'Ορθογώνιο ισόπλευρο τρίγωνο' : 'Right equilateral triangle';
    const q7Distractors = elMode
      ? [
          'Ορθογώνιο ισοσκελές τρίγωνο',
          'Αμβλυγώνιο ισοσκελές τρίγωνο',
          'Οξυγώνιο σκαληνό τρίγωνο',
          'Ορθογώνιο σκαληνό τρίγωνο',
          'Οξυγώνιο ισόπλευρο τρίγωνο',
        ]
      : [
          'Right isosceles triangle',
          'Obtuse isosceles triangle',
          'Acute scalene triangle',
          'Right scalene triangle',
          'Acute equilateral triangle',
        ];

    qList.push({
      id: 7,
      title: elMode ? 'Διπλή Ταξινόμηση Τριγώνων' : 'Dual Classification of Triangles',
      prompt: elMode
        ? 'Ποιο από τα παρακάτω είδη τριγώνων είναι ΑΔΥΝΑΤΟ να υπάρξει;'
        : 'Which of the following types of triangles is IMPOSSIBLE to exist?',
      type: 'mcq',
      correct: q7Correct,
      options: ensureFourUniqueOptions(q7Correct, () => q7Distractors[randInt(0, q7Distractors.length - 1)]),
      explanation: elMode
        ? 'Το ισόπλευρο τρίγωνο έχει πάντα γωνίες 60°, οπότε δεν μπορεί να έχει ορθή γωνία 90°.'
        : 'An equilateral triangle always has 60° angles, so it cannot have a 90° right angle.',
      diagram: {
        kind: 'equilateral',
        topArc: '60°',
        blArc: '60°',
        brArc: '60°',
        summary: elMode ? 'Ισόπλευρο ⇒ πάντα οξυγώνιο' : 'Equilateral ⇒ always acute',
        ariaLabel: elMode ? 'Ισόπλευρο τρίγωνο 60°' : 'Equilateral triangle 60°',
      },
    });

    // Q8: Input — Γωνία βάσης ισοσκελούς — ≥10 εκδοχές
    const vertexAngle = randInt(20, 50) * 2;
    const baseAngle = (180 - vertexAngle) / 2;
    qList.push({
      id: 8,
      title: elMode ? 'Γωνίες Ισοσκελούς Τριγώνου' : 'Angles of an Isosceles Triangle',
      prompt: elMode ? (
        <span>
          Ισοσκελές τρίγωνο ΑΒΓ (ΑΒ ＝ ΑΓ) έχει γωνία κορυφής <Angle>Α</Angle> ＝ {unitSpanHtml(`${vertexAngle}°`)}. Πόσες μοίρες είναι καθεμία γωνία βάσης (<Angle>Β</Angle>, <Angle>Γ</Angle>);
        </span>
      ) : (
        <span>
          Isosceles triangle ABC (AB ＝ AC) has vertex angle ∠A ＝ {unitSpanHtml(`${vertexAngle}°`)}. How many degrees is each base angle (∠B, ∠C)?
        </span>
      ),
      type: 'input',
      correct: baseAngle,
      unit: '°',
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1.5 leading-relaxed break-words [overflow-wrap:anywhere]">
          <span>
            {elMode
              ? 'Οι γωνίες βάσης είναι ίσες και το άθροισμα είναι 180°:'
              : 'Base angles are equal and sum to 180°:'}
          </span>
          <span className="inline-flex items-center gap-1 font-mono">
            <Frac num={`${180 - vertexAngle}°`} den="2" small /> ＝ {baseAngle}°.
          </span>
        </span>
      ),
      diagram: {
        kind: 'isosceles',
        topArc: `${vertexAngle}°`,
        blArc: `${baseAngle}°`,
        brArc: `${baseAngle}°`,
        summary: `${baseAngle}°`,
        ariaLabel: elMode ? `Ισοσκελές τρίγωνο με κορυφή ${vertexAngle}° και βάση ${baseAngle}°` : `Isosceles triangle with vertex ${vertexAngle}° and base ${baseAngle}°`,
      },
    });

    // Q9: Input + tableData — Σκέλος ισοσκελούς από περίμετρο (μήκη πλευρών στα μέσα των πλευρών)
    const baseLen = randInt(4, 10) * 2;
    const legLen = randInt(6, 15);
    const perimIso = baseLen + 2 * legLen;
    qList.push({
      id: 9,
      title: elMode ? 'Περίμετρος & Πλευρές Ισοσκελούς' : 'Perimeter & Sides of Isosceles Triangle',
      prompt: elMode
        ? `Ισοσκελές τρίγωνο έχει περίμετρο ${unitSpanHtml(`${perimIso} cm`)} και βάση ${unitSpanHtml(`${baseLen} cm`)}. Πόσα cm είναι καθένα από τα δύο ίσα σκέλη του;`
        : `An isosceles triangle has perimeter ${unitSpanHtml(`${perimIso} cm`)} and base ${unitSpanHtml(`${baseLen} cm`)}. How many cm is each of its two equal legs?`,
      type: 'input',
      correct: legLen,
      unit: 'cm',
      tableData: [
        {
          label: elMode ? 'Τύπος περιμέτρου' : 'Perimeter formula',
          details: elMode ? `Π ＝ 2 · σκέλος ＋ βάση ＝ ${perimIso} cm` : `P ＝ 2 · leg ＋ base ＝ ${perimIso} cm`,
        },
        {
          label: elMode ? 'Άθροισμα δύο σκελών' : 'Sum of two legs',
          details: `${perimIso} － ${baseLen} ＝ ${2 * legLen} cm`,
        },
        {
          label: elMode ? 'Μήκος ενός σκέλους' : 'Length of one leg',
          details: (
            <span className="inline-flex items-center gap-1">
              <Frac num={2 * legLen} den={2} small /> ＝ {legLen} cm
            </span>
          ),
        },
      ],
      explanation: (
        <span className="inline-flex flex-wrap items-center gap-1.5 leading-relaxed break-words [overflow-wrap:anywhere]">
          <span>
            {elMode
              ? 'Αφαιρούμε τη βάση από την περίμετρο και διαιρούμε με 2:'
              : 'Subtract base from perimeter and divide by 2:'}
          </span>
          <span className="inline-flex items-center gap-1 font-mono">
            <Frac num={2 * legLen} den={2} small /> ＝ {legLen} cm.
          </span>
        </span>
      ),
      diagram: {
        kind: 'isosceles',
        leftSideLabel: `${legLen} cm`,
        rightSideLabel: `${legLen} cm`,
        bottomSideLabel: `${baseLen} cm`,
        summary: `${legLen} cm`,
        ariaLabel: elMode ? `Ισοσκελές τρίγωνο με σκέλη ${legLen} cm και βάση ${baseLen} cm` : `Isosceles triangle with legs ${legLen} cm and base ${baseLen} cm`,
      },
    });

    // Q10: Input + tableData — Άλλη οξεία γωνία ορθογωνίου (με τόξα γωνιών)
    const acuteAng1 = randInt(22, 68);
    const acuteAng2 = 90 - acuteAng1;
    qList.push({
      id: 10,
      title: elMode ? 'Οξείες Γωνίες Ορθογωνίου Τριγώνου' : 'Acute Angles of a Right Triangle',
      prompt: elMode
        ? `Σε ορθογώνιο τρίγωνο, η μία οξεία γωνία είναι ${unitSpanHtml(`${acuteAng1}°`)}. Πόσες μοίρες είναι η άλλη οξεία γωνία του;`
        : `In a right triangle, one acute angle is ${unitSpanHtml(`${acuteAng1}°`)}. How many degrees is the other acute angle?`,
      type: 'input',
      correct: acuteAng2,
      unit: '°',
      tableData: [
        {
          label: elMode ? 'Γνωστές γωνίες' : 'Known angles',
          details: elMode ? `90° (ορθή) και ${acuteAng1}° (οξεία)` : `90° (right) and ${acuteAng1}° (acute)`,
        },
        {
          label: elMode ? 'Άθροισμα οξειών' : 'Sum of acute angles',
          details: '180° － 90° ＝ 90°',
        },
        {
          label: elMode ? 'Ζητούμενη γωνία' : 'Missing angle',
          details: `90° － ${acuteAng1}° ＝ ${acuteAng2}°`,
        },
      ],
      explanation: elMode
        ? `90° － ${acuteAng1}° ＝ ${acuteAng2}°.`
        : `90° － ${acuteAng1}° ＝ ${acuteAng2}°.`,
      diagram: {
        kind: 'right',
        showBlAngle: true,
        topArc: `${acuteAng2}°`,
        brArc: `${acuteAng1}°`,
        summary: `${acuteAng2}°`,
        ariaLabel: elMode ? `Ορθογώνιο τρίγωνο με οξεία γωνία ${acuteAng2}°` : `Right triangle with acute angle ${acuteAng2}°`,
      },
    });

    // Q11: MCQ + tableData — Υπολογισμός 3ης γωνίας & ταξινόμηση (με τόξα γωνιών)
    const kAngle = randInt(25, 42);
    const lAngle = randInt(25, 42);
    const adjK = kAngle === lAngle ? kAngle + 1 : kAngle;
    const adjM = 180 - adjK - lAngle;
    const q11Correct = elMode ? 'Αμβλυγώνιο σκαληνό τρίγωνο' : 'Obtuse scalene triangle';
    const q11Distractors = elMode
      ? [
          'Οξυγώνιο σκαληνό τρίγωνο',
          'Ορθογώνιο σκαληνό τρίγωνο',
          'Αμβλυγώνιο ισοσκελές τρίγωνο',
          'Οξυγώνιο ισοσκελές τρίγωνο',
          'Ορθογώνιο ισοσκελές τρίγωνο',
        ]
      : [
          'Acute scalene triangle',
          'Right scalene triangle',
          'Obtuse isosceles triangle',
          'Acute isosceles triangle',
          'Right isosceles triangle',
        ];

    qList.push({
      id: 11,
      title: elMode ? 'Υπολογισμός 3ης Γωνίας & Χαρακτηρισμός' : 'Finding 3rd Angle & Classification',
      prompt: elMode
        ? `Δύο γωνίες τριγώνου είναι ${unitSpanHtml(`${adjK}°`)} και ${unitSpanHtml(`${lAngle}°`)}. Πώς χαρακτηρίζεται πλήρως το τρίγωνο;`
        : `Two angles of a triangle are ${unitSpanHtml(`${adjK}°`)} and ${unitSpanHtml(`${lAngle}°`)}. How is the triangle fully classified?`,
      type: 'mcq',
      correct: q11Correct,
      options: ensureFourUniqueOptions(q11Correct, () => q11Distractors[randInt(0, q11Distractors.length - 1)]),
      tableData: [
        {
          label: elMode ? 'Υπολογισμός 3ης γωνίας' : '3rd angle calculation',
          details: `180° － (${adjK}° ＋ ${lAngle}°) ＝ ${adjM}°`,
        },
        {
          label: elMode ? 'Είδος ως προς γωνίες' : 'Type by angles',
          details: elMode ? `${adjM}° ＞ 90° ⇒ Αμβλυγώνιο` : `${adjM}° ＞ 90° ⇒ Obtuse`,
        },
        {
          label: elMode ? 'Είδος ως προς πλευρές' : 'Type by sides',
          details: elMode ? 'Άνισες γωνίες ⇒ Σκαληνό' : 'Unequal angles ⇒ Scalene',
        },
      ],
      explanation: elMode
        ? `Η τρίτη γωνία είναι ${adjM}° (αμβλεία) και οι γωνίες είναι άνισες, άρα ${q11Correct}.`
        : `The third angle is ${adjM}° (obtuse) and all angles differ, so it is an ${q11Correct}.`,
      diagram: {
        kind: 'obtuse',
        topArc: `${adjK}°`,
        blArc: `${adjM}°`,
        brArc: `${lAngle}°`,
        summary: q11Correct,
        ariaLabel: elMode ? `Αμβλυγώνιο σκαληνό τρίγωνο με γωνίες ${adjK}°, ${lAngle}° και ${adjM}°` : `Obtuse scalene triangle with angles ${adjK}°, ${lAngle}°, ${adjM}°`,
      },
    });

    // Q12: Input + tableData — Εφαρμογή ισόπλευρου τριγώνου (μήκη στα μέσα των 3 πλευρών)
    const signSide = randInt(15, 45);
    const totalFence = 3 * signSide;
    qList.push({
      id: 12,
      title: elMode ? 'Εφαρμογή: Περίμετρος Ισόπλευρου Τριγώνου' : 'Application: Perimeter of an Equilateral Triangle',
      prompt: elMode
        ? `Τριγωνική πινακίδα έχει σχήμα ισόπλευρου τριγώνου με πλευρά ${unitSpanHtml(`${signSide.toLocaleString(locCode)} cm`)}. Πόσα cm είναι η περίμετρός της;`
        : `A triangular sign is an equilateral triangle with side ${unitSpanHtml(`${signSide.toLocaleString(locCode)} cm`)}. What is its perimeter in cm?`,
      type: 'input',
      correct: totalFence,
      unit: 'cm',
      tableData: [
        {
          label: elMode ? 'Ιδιότητα ισόπλευρου' : 'Equilateral property',
          details: elMode ? '3 ίσες πλευρές' : '3 equal sides',
        },
        {
          label: elMode ? 'Υπολογισμός περιμέτρου' : 'Perimeter calculation',
          details: `Π ＝ 3 · ${signSide.toLocaleString(locCode)} ＝ ${totalFence.toLocaleString(locCode)} cm`,
        },
      ],
      explanation: elMode
        ? `Π ＝ 3 · ${signSide.toLocaleString(locCode)} ＝ ${totalFence.toLocaleString(locCode)} cm.`
        : `P ＝ 3 · ${signSide.toLocaleString(locCode)} ＝ ${totalFence.toLocaleString(locCode)} cm.`,
      diagram: {
        kind: 'equilateral',
        leftSideLabel: `${signSide.toLocaleString(locCode)} cm`,
        rightSideLabel: `${signSide.toLocaleString(locCode)} cm`,
        bottomSideLabel: `${signSide.toLocaleString(locCode)} cm`,
        summary: `${totalFence.toLocaleString(locCode)} cm`,
        ariaLabel: elMode ? `Ισόπλευρη πινακίδα περιμέτρου ${totalFence.toLocaleString(locCode)} cm` : `Equilateral sign with perimeter ${totalFence.toLocaleString(locCode)} cm`,
      },
    });

    setQuestions(qList);
    setUserAnswers({});
    setSubmitted(false);
    setScore(0);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    setUserAnswers({});
    setSubmitted(false);
    setScore(0);
    loadNewSet(locale);
  }, [locale]);

  const handleAnswerChange = (qId, rawVal) => {
    if (submitted) return;
    setUserAnswers((prev) => ({ ...prev, [qId]: rawVal }));
  };

  const sanitizeInput = (val) => {
    let sanitized = val.replace('.', ',').replace(/[^0-9,]/g, '');
    const parts = sanitized.split(',');
    if (parts.length > 2) {
      sanitized = `${parts[0]},${parts.slice(1).join('')}`;
    }
    return sanitized.slice(0, 10);
  };

  const handleSubmit = () => {
    let s = 0;
    questions.forEach((q) => {
      const uAns = userAnswers[q.id];
      if (uAns === undefined || uAns === null || uAns === '') return;

      if (q.type === 'input') {
        const parsedUser = parseFloat(String(uAns).replace(',', '.').trim());
        const parsedCorrect = parseFloat(String(q.correct).replace(',', '.').trim());
        if (!isNaN(parsedUser) && Math.abs(parsedUser - parsedCorrect) <= 0.05) {
          s += 1;
        }
      } else if (String(uAns).trim() === String(q.correct).trim()) {
        s += 1;
      }
    });

    setScore(s);
    setSubmitted(true);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const answeredCount = Object.keys(userAnswers).filter(
    (k) => userAnswers[k] !== '' && userAnswers[k] !== undefined
  ).length;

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
          name: t.backNav,
          item: `${baseUrl}/a-gymnasiou`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: t.breadcrumbCurrent,
          item: `${baseUrl}/a-gymnasiou/40-trigona-ask`,
        },
      ],
    };

    const quizPart = questions.map((q) => {
      const correctText = extractPlainText(q.correct);
      const wrongList = Array.isArray(q.options)
        ? q.options
            .map((opt) => extractPlainText(opt))
            .filter((optText) => optText !== correctText)
        : [];

      return {
        '@type': 'Question',
        name: extractPlainText(q.prompt),
        text: extractPlainText(q.prompt),
        acceptedAnswer: {
          '@type': 'Answer',
          position: 1,
          text: correctText,
          answerExplanation: {
            '@type': 'Answer',
            text: extractPlainText(q.explanation),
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
          '@id': `${baseUrl}/a-gymnasiou/40-trigona-ask#quiz`,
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
      backUrl="/a-gymnasiou/40-trigona"
      backText={t.backNav}
      showAds={true}
      actionButton={
        <Link
          href="/a-gymnasiou/40-trigona"
          locale={locale}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-md transition-all duration-200"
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

      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] mx-auto px-3 sm:px-6 lg:px-12 2xl:px-16 4k:px-24 py-4 sm:py-6 pb-28 sm:pb-36 space-y-8 overflow-x-hidden text-slate-800 box-border">
        {/* Header Banner */}
        <section className="bg-gradient-to-r from-indigo-900 to-blue-900 text-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 mb-6 sm:mb-8 shadow-xl min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0">
            <div className="min-w-0">
              <span className="px-2.5 py-1 bg-white/10 rounded-full text-indigo-200 text-[11px] sm:text-xs font-bold uppercase tracking-wider border border-white/10">
                {toCleanUppercase(t.heroBadge)}
              </span>
              <h1 className="text-xl sm:text-3xl lg:text-4xl font-black mt-2 leading-tight break-words [overflow-wrap:anywhere]">
                {t.heroTitle}
              </h1>
              <p className="text-indigo-200 text-xs sm:text-base mt-1 break-words [overflow-wrap:anywhere]">
                {t.heroDesc}
              </p>
            </div>
            <div className="shrink-0">
              <button
                type="button"
                onClick={() => loadNewSet(locale)}
                className="w-full sm:w-auto px-4 py-2.5 bg-white text-indigo-900 hover:bg-indigo-50 font-bold rounded-xl shadow transition-all duration-150 text-xs sm:text-sm whitespace-nowrap"
              >
                {toCleanUppercase(t.btnNewSet)}
              </button>
            </div>
          </div>
        </section>

        {/* Results Banner */}
        {submitted && (
          <section className="p-5 sm:p-8 bg-white border-2 border-indigo-200 rounded-2xl sm:rounded-3xl shadow-lg mb-6 sm:mb-8 text-center min-w-0">
            <h2 className="text-xl sm:text-3xl font-black text-slate-900 mb-2">
              {t.scoreLabel}: {score} / {questions.length} ({Math.round((score / questions.length) * 100)}%)
            </h2>
            <p className="text-slate-600 text-xs sm:text-base max-w-xl mx-auto mb-4 break-words [overflow-wrap:anywhere]">
              {score >= 10 ? t.scoreGreat : score >= 6 ? t.scoreGood : t.scoreNeedWork}
            </p>
            <button
              type="button"
              onClick={() => loadNewSet(locale)}
              className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl sm:rounded-2xl shadow transition text-xs sm:text-sm"
            >
              {toCleanUppercase(t.btnTryNewSet)}
            </button>
          </section>
        )}

        {/* Λίστα Ερωτήσεων */}
        <div className="space-y-4 sm:space-y-6 min-w-0">
          {questions.map((q) => {
            let isCorrect = false;
            if (submitted) {
              if (q.type === 'input') {
                const u = parseFloat(String(userAnswers[q.id]).replace(',', '.').trim());
                const c = parseFloat(String(q.correct).replace(',', '.').trim());
                isCorrect = !isNaN(u) && Math.abs(u - c) <= 0.05;
              } else {
                isCorrect = String(userAnswers[q.id]).trim() === String(q.correct).trim();
              }
            }

            const isProblem = q.id >= 11;

            return (
              <div
                key={q.id}
                className={`bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border transition-all min-w-0 ${
                  submitted
                    ? isCorrect
                      ? 'border-emerald-300 bg-emerald-50/20'
                      : 'border-rose-300 bg-rose-50/20'
                    : 'border-slate-200 shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isProblem && (
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-black text-[10px] uppercase tracking-wider shrink-0">
                        {toCleanUppercase(t.problemBadge)}
                      </span>
                    )}
                    <h3 className="font-bold text-sm sm:text-lg text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
                      {q.title}
                    </h3>
                  </div>
                  {submitted && (
                    <span
                      className={`px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[11px] sm:text-xs font-bold shrink-0 ${
                        isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {isCorrect ? t.correctBadge : t.wrongBadge}
                    </span>
                  )}
                </div>

                {typeof q.prompt === 'string' ? (
                  <div
                    className="text-slate-800 text-xs sm:text-base leading-relaxed mb-4 sm:mb-6 font-medium break-words [overflow-wrap:anywhere]"
                    dangerouslySetInnerHTML={{ __html: q.prompt }}
                  />
                ) : (
                  <div className="text-slate-800 text-xs sm:text-base leading-relaxed mb-4 sm:mb-6 font-medium break-words [overflow-wrap:anywhere]">
                    {q.prompt}
                  </div>
                )}

                <div className="mb-2 min-w-0">
                  {q.type === 'tf' && (
                    <div className="grid grid-cols-2 gap-2 sm:gap-3 max-w-xs sm:max-w-md">
                      {q.options.map((opt) => {
                        const isSelected = userAnswers[q.id] === opt;
                        return (
                          <button
                            type="button"
                            key={opt}
                            disabled={submitted}
                            onClick={() => handleAnswerChange(q.id, opt)}
                            className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm border transition-all ${
                              isSelected
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {q.type === 'mcq' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 min-w-0">
                      {q.options.map((opt) => {
                        const isSelected = userAnswers[q.id] === opt;
                        return (
                          <button
                            type="button"
                            key={opt}
                            disabled={submitted}
                            onClick={() => handleAnswerChange(q.id, opt)}
                            className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl text-left border flex items-center gap-2.5 transition-all min-h-[48px] sm:min-h-[56px] min-w-0 ${
                              isSelected
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            <span
                              className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                isSelected ? 'border-white bg-white' : 'border-slate-400'
                              }`}
                            >
                              {isSelected && <span className="w-2 h-2 rounded-full bg-indigo-600" />}
                            </span>
                            <span className="break-words [overflow-wrap:anywhere] whitespace-normal leading-snug flex-1 font-semibold text-xs sm:text-sm">
                              {q.renderOption ? q.renderOption(opt) : opt}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {q.type === 'input' && (
                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3 w-full sm:max-w-xs">
                      <input
                        type="text"
                        disabled={submitted}
                        value={userAnswers[q.id] || ''}
                        onChange={(e) => {
                          const sanitized = sanitizeInput(e.target.value);
                          handleAnswerChange(q.id, sanitized);
                        }}
                        placeholder={isEl ? 'Απάντηση...' : 'Answer...'}
                        className="w-full px-3.5 py-2 sm:px-4 sm:py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono font-bold text-slate-900 text-xs sm:text-sm"
                      />
                      {q.unit && (
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs sm:text-sm font-bold text-slate-500">
                          {q.unit}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* FEEDBACK SECTION (Μόνο μετά την υποβολή) */}
                {submitted && (
                  <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-slate-200 space-y-3 min-w-0 overflow-hidden">
                    {q.tableData && q.tableData.length > 0 && (
                      <div className="w-full rounded-xl border border-slate-200 bg-white overflow-hidden">
                        <table className="w-full table-fixed text-xs text-left border-collapse">
                          <thead className="bg-slate-100 text-slate-700 font-bold">
                            <tr>
                              <th className="p-2 sm:p-2.5 border-b border-slate-200 w-1/3 break-words [overflow-wrap:anywhere]">
                                {t.tableStep}
                              </th>
                              <th className="p-2 sm:p-2.5 border-b border-slate-200 w-2/3 break-words [overflow-wrap:anywhere]">
                                {t.tableAnalysis}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-xs">
                            {q.tableData.map((row, rIdx) => (
                              <tr key={rIdx}>
                                <td className="p-2 sm:p-2.5 font-semibold text-slate-800 align-top break-words [overflow-wrap:anywhere]">
                                  {row.label}
                                </td>
                                <td className="p-2 sm:p-2.5 font-mono text-indigo-900 break-words [overflow-wrap:anywhere] align-top">
                                  {row.details}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    <TriangleDiagram spec={q.diagram} locale={locale} />

                    <div className="p-3 sm:p-4 bg-slate-100/70 rounded-xl sm:rounded-2xl text-xs sm:text-sm text-slate-800 leading-relaxed min-w-0">
                      <div className="font-bold text-slate-900 mb-1 flex flex-wrap items-center gap-1.5">
                        <span>{t.correctAnswerTitle}</span>
                        <span className="font-mono text-emerald-700 font-bold inline-flex items-center whitespace-nowrap gap-1">
                          {q.renderOption
                            ? q.renderOption(q.correct)
                            : typeof q.correct === 'number'
                            ? q.correct.toLocaleString(locCode)
                            : q.correct}{' '}
                          {q.unit || ''}
                        </span>
                      </div>
                      <div className="mt-1 break-words [overflow-wrap:anywhere]">{q.explanation}</div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* STICKY BOTTOM SCORE BAR */}
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 text-white px-3 sm:px-6 py-2.5 sm:py-3.5 shadow-2xl">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
            <div className="min-w-0">
              {!submitted ? (
                <div className="text-[11px] sm:text-sm font-bold text-slate-300 truncate">
                  {toCleanUppercase(t.answeredLabel)}:{' '}
                  <span className="text-indigo-400 font-black">{answeredCount}</span> / {questions.length}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-3 text-[11px] sm:text-sm font-black">
                  <span className="text-emerald-400">
                    {toCleanUppercase(isEl ? 'ΣΚΟΡ' : 'SCORE')}: {score} / {questions.length}
                  </span>
                  <span className="hidden xs:inline text-slate-500">|</span>
                  <span className="text-indigo-300">
                    {questions.length > 0 ? Math.round((score / questions.length) * 100) : 0}%
                  </span>
                </div>
              )}
            </div>

            <div className="shrink-0 flex items-center gap-2">
              {!submitted ? (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={answeredCount === 0}
                  className={`px-3.5 py-2 sm:px-6 sm:py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
                    answeredCount > 0
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {toCleanUppercase(t.checkBtn)}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => loadNewSet(locale)}
                  className="px-3.5 py-2 sm:px-6 sm:py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs sm:text-sm shadow-md transition whitespace-nowrap"
                >
                  {toCleanUppercase(t.btnNewSet)}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}