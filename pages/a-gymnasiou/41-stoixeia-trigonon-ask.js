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

// Ομαδοποίηση αριθμού/όρου με μονάδα σε HTML strings
const unitSpanHtml = (text) =>
  `<span class="inline-flex items-center gap-1.5 whitespace-nowrap">${text}</span>`;

// Ομαδοποίηση αριθμού/όρου με μονάδα σε JSX στοιχεία
function UnitBadge({ children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap ${className}`}>
      {children}
    </span>
  );
}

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

// Βοηθητικό wrapper για κάθε αυτόνομο επεξηγηματικό SVG σχήμα απάντησης
function AnswerSvgWrapper({ ariaLabel, viewBox = '0 0 640 190', children }) {
  return (
    <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
      <svg
        viewBox={viewBox}
        role="img"
        aria-label={ariaLabel}
        className="w-full max-w-[600px] h-auto mx-auto block select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        {children}
      </svg>
    </div>
  );
}

// Συγκεντρωτικό λεξικό I18N (el / en)
const I18N = {
  el: {
    metaTitle: "Ασκήσεις: Δευτερεύοντα Στοιχεία Τριγώνων | Α' Γυμνασίου",
    metaDesc:
      "Διαδραστικές ασκήσεις Α' Γυμνασίου στα δευτερεύοντα στοιχεία των τριγώνων: διάμεσος, διχοτόμος, έγκεντρο, ύψος και ορθόκεντρο με αναλυτικά βήματα.",
    backNav: "Α' Γυμνασίου",
    theoryBtn: "ΘΕΩΡΙΑ",
    heroBadge: "ΑΣΚΗΣΕΙΣ • ΚΕΦΑΛΑΙΟ 06 • Α' ΓΥΜΝΑΣΙΟΥ",
    heroTitle: "Δευτερεύοντα Στοιχεία Τριγώνων: Εξάσκηση",
    heroDesc:
      "12 δυναμικές ερωτήσεις και προβλήματα σε διαμέσους, διχοτόμους, έγκεντρο, ύψη και ορθόκεντρο. Απάντησε και πάτησε «Έλεγχος».",
    btnNewSet: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    btnTryNewSet: "ΔΟΚΙΜΑΣΤΕ ΝΕΟ ΣΕΤ",
    scoreLabel: "Αποτέλεσμα",
    scoreGreat:
      "Εξαιρετική επίδοση! Κατέχεις πλήρως τις διαμέσους, τις διχοτόμους, το έγκεντρο, τα ύψη και το ορθόκεντρο.",
    scoreGood:
      "Πολύ καλή προσπάθεια! Μελέτησε τα αναλυτικά βήματα παρακάτω στα σημεία που δυσκολεύτηκες.",
    scoreNeedWork:
      "Χρειάζεται λίγη επανάληψη ακόμα στη διάκριση διαμέσου, διχοτόμου και ύψους!",
    correctBadge: "Σωστό",
    wrongBadge: "Λάθος",
    answeredLabel: "ΑΠΑΝΤΗΘΗΚΑΝ",
    checkBtn: "ΕΛΕΓΧΟΣ",
    correctAnswerTitle: "Σωστή Απάντηση:",
    tableStep: "Στοιχείο / Βήμα",
    tableAnalysis: "Ανάλυση Δεδομένων",
    problemBadge: "ΠΡΟΒΛΗΜΑ",
    breadcrumbHome: "Αρχική",
    breadcrumbCurrent: "Ασκήσεις: Δευτερεύοντα Στοιχεία Τριγώνων",
  },
  en: {
    metaTitle: "Exercises: Secondary Elements of Triangles | Grade 7",
    metaDesc:
      "Interactive Grade 7 geometry exercises on secondary elements of triangles: medians, bisectors, incenter, altitudes, and orthocenter.",
    backNav: "Grade 7 Math",
    theoryBtn: "THEORY",
    heroBadge: "EXERCISES • CHAPTER 06 • GRADE 7",
    heroTitle: "Secondary Elements of Triangles: Practice",
    heroDesc:
      "12 dynamic questions and problems on medians, angle bisectors, incenter, altitudes, and orthocenter. Answer and press 'Check'.",
    btnNewSet: "NEW EXERCISES",
    btnTryNewSet: "TRY NEW SET",
    scoreLabel: "Score",
    scoreGreat:
      "Outstanding performance! You have mastered medians, angle bisectors, incenter, altitudes, and orthocenter.",
    scoreGood:
      "Very good effort! Review the detailed steps below for any questions you missed.",
    scoreNeedWork:
      "Needs a bit more review on distinguishing medians, angle bisectors, and altitudes!",
    correctBadge: "Correct",
    wrongBadge: "Wrong",
    answeredLabel: "ANSWERED",
    checkBtn: "CHECK",
    correctAnswerTitle: "Correct Answer:",
    tableStep: "Element / Step",
    tableAnalysis: "Data Analysis",
    problemBadge: "PROBLEM",
    breadcrumbHome: "Home",
    breadcrumbCurrent: "Exercises: Secondary Elements of Triangles",
  },
};

export default function StoixeiaTrigononExercises() {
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

    // ========================================================================
    // Q1: True / False — 10 παραλλαγές, καθεμία με το ΔΙΚΟ ΤΗΣ αυτόνομο SVG
    // ========================================================================
    const q1Variant = randInt(0, 9);
    const q1IsCorrect = q1Variant % 2 === 0;
    const q1PromptsEl = [
      'Διάμεσος ενός τριγώνου είναι το ευθύγραμμο τμήμα που ενώνει μια κορυφή του με το μέσο της απέναντι πλευράς.',
      'Διάμεσος ενός τριγώνου είναι πάντοτε το κάθετο τμήμα από μια κορυφή προς την απέναντι πλευρά.',
      'Οι τρεις διάμεσοι κάθε τριγώνου βρίσκονται πάντοτε στο εσωτερικό του τριγώνου.',
      'Σε αμβλυγώνιο τρίγωνο οι διάμεσοι βρίσκονται έξω από το τρίγωνο.',
      'Διχοτόμος γωνίας τριγώνου ονομάζεται το τμήμα της διχοτόμου της γωνίας μέχρι την απέναντι πλευρά.',
      'Η διχοτόμος χωρίζει μια γωνία σε δύο άνισα μέρη.',
      'Ύψος τριγώνου είναι το κάθετο τμήμα από κορυφή προς την ευθεία της απέναντι πλευράς.',
      'Κάθε ύψος τριγώνου διέρχεται υποχρεωτικά από το μέσο της απέναντι πλευράς.',
      'Σε ισόπλευρο τρίγωνο ύψος, διάμεσος και διχοτόμος από την ίδια κορυφή ταυτίζονται.',
      'Ένα τρίγωνο έχει 3 διαμέσους, 3 διχοτόμους και 3 ύψη.',
    ];
    const q1PromptsEn = [
      'A median of a triangle is the segment joining a vertex to the midpoint of the opposite side.',
      'A median of a triangle is always the perpendicular segment from a vertex to the opposite side.',
      'All three medians of any triangle always lie inside the triangle.',
      'In an obtuse triangle, the medians lie outside the triangle.',
      'An angle bisector of a triangle is the segment of the angle bisector up to the opposite side.',
      'An angle bisector divides an angle into two unequal parts.',
      'An altitude of a triangle is the perpendicular segment from a vertex to the line of the opposite side.',
      'Every altitude of a triangle passes through the midpoint of the opposite side.',
      'In an equilateral triangle, altitude, median, and bisector from the same vertex coincide.',
      'A triangle has 3 medians, 3 angle bisectors, and 3 altitudes.',
    ];
    const q1ExplsEl = [
      'Η διάμεσος ενώνει κορυφή με το μέσο της απέναντι πλευράς.',
      'Το κάθετο τμήμα από κορυφή προς την ευθεία της απέναντι πλευράς είναι το ύψος, ενώ η διάμεσος ενώνει την κορυφή με το μέσο της απέναντι πλευράς.',
      'Κάθε τρίγωνο (οξυγώνιο ή αμβλυγώνιο) έχει 3 διαμέσους που βρίσκονται πάντα στο εσωτερικό του.',
      'Και οι 3 διάμεσοι κάθε αμβλυγώνιου τριγώνου βρίσκονται πάντα στο εσωτερικό του.',
      'Διχοτόμος γωνίας τριγώνου είναι το τμήμα της διχοτόμου της γωνίας έως την απέναντι πλευρά.',
      'Η διχοτόμος διχοτομεί τη γωνία, δηλαδή τη χωρίζει σε δύο ίσες γωνίες.',
      'Ύψος τριγώνου ονομάζεται το κάθετο τμήμα από μια κορυφή προς την ευθεία της απέναντι πλευράς.',
      'Το ύψος είναι κάθετο στην ευθεία της πλευράς· δεν περνά υποχρεωτικά από το μέσο της.',
      'Σε ισόπλευρο τρίγωνο, το ύψος, η διάμεσος και η διχοτόμος από την ίδια κορυφή ταυτίζονται.',
      'Κάθε τρίγωνο έχει 3 διαμέσους, 3 διχοτόμους και 3 ύψη.',
    ];
    const q1ExplsEn = [
      'A median joins a vertex to the midpoint of the opposite side.',
      'The perpendicular segment from a vertex to the opposite side line is an altitude, whereas a median joins the vertex to the midpoint.',
      'Every triangle (acute or obtuse) has 3 medians that always lie inside the triangle.',
      'All 3 medians of any obtuse triangle always lie inside the triangle.',
      'An angle bisector of a triangle is the segment of the angle bisector to the opposite side.',
      'A bisector divides an angle into two equal parts.',
      'An altitude is the perpendicular segment from a vertex to the line of the opposite side.',
      'An altitude is perpendicular to the side line; it does not necessarily pass through the midpoint.',
      'In an equilateral triangle, the altitude, median, and bisector from the same vertex coincide.',
      'Every triangle has 3 medians, 3 angle bisectors, and 3 altitudes.',
    ];

    let q1Svg;
    if (q1Variant === 0 || q1Variant === 1) {
      q1Svg = (
        <AnswerSvgWrapper
          ariaLabel={elMode ? 'Διάμεσος ΑΜ προς το μέσο Μ της ΒΓ' : 'Median AM to midpoint M of BC'}
        >
          <polygon points="245,24 165,142 475,142" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1="245" y1="24" x2="320" y2="142" stroke="#fbbf24" strokeWidth="2.5" />
          {q1Variant === 1 && (
            <>
              <line x1="245" y1="24" x2="245" y2="142" stroke="#34d399" strokeWidth="2" strokeDasharray="5 4" />
              <polyline points="245,130 257,130 257,142" fill="none" stroke="#34d399" strokeWidth="1.8" />
              <text x="234" y="92" fill="#6ee7b7" fontSize="10.5" fontWeight="bold" textAnchor="end">
                {elMode ? 'Ύψος (90°)' : 'Altitude (90°)'}
              </text>
            </>
          )}
          <circle cx="320" cy="142" r="4.5" fill="#fbbf24" />
          <line x1="242" y1="137" x2="242" y2="147" stroke="#fbbf24" strokeWidth="2" />
          <line x1="397" y1="137" x2="397" y2="147" stroke="#fbbf24" strokeWidth="2" />
          <text x="245" y="15" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">
            {elMode ? 'Α' : 'A'}
          </text>
          <text x="150" y="147" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="end">
            {elMode ? 'Β' : 'B'}
          </text>
          <text x="490" y="147" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="start">
            {elMode ? 'Γ' : 'C'}
          </text>
          <text x="320" y="160" fill="#fbbf24" fontSize="11.5" fontWeight="bold" textAnchor="middle">
            {elMode ? 'Μ (ΒΜ ＝ ΜΓ)' : 'M (BM ＝ MC)'}
          </text>
          <text x="320" y="180" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? 'Διάμεσος ΑΜ: ενώνει την Α με το μέσο Μ της ΒΓ' : 'Median AM: joins A to midpoint M of BC'}
          </text>
        </AnswerSvgWrapper>
      );
    } else if (q1Variant === 2 || q1Variant === 3) {
      const a1 = [165, 24], b1 = [70, 140], c1 = [260, 140];
      const mBC1 = [(b1[0] + c1[0]) / 2, 140], mAC1 = [(a1[0] + c1[0]) / 2, (a1[1] + c1[1]) / 2], mAB1 = [(a1[0] + b1[0]) / 2, (a1[1] + b1[1]) / 2];

      const a2 = [372, 52], b2 = [418, 140], c2 = [605, 140];
      const mBC2 = [(b2[0] + c2[0]) / 2, 140], mAC2 = [(a2[0] + c2[0]) / 2, (a2[1] + c2[1]) / 2], mAB2 = [(a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2];

      q1Svg = (
        <AnswerSvgWrapper
          ariaLabel={elMode ? 'Οξυγώνιο και αμβλυγώνιο τρίγωνο με τις 3 διαμέσους τους στο εσωτερικό' : 'Acute and obtuse triangles with all 3 medians inside'}
          viewBox="0 0 640 195"
        >
          <polygon points={`${a1[0]},${a1[1]} ${b1[0]},${b1[1]} ${c1[0]},${c1[1]}`} fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1={a1[0]} y1={a1[1]} x2={mBC1[0]} y2={mBC1[1]} stroke="#fbbf24" strokeWidth="2" />
          <line x1={b1[0]} y1={b1[1]} x2={mAC1[0]} y2={mAC1[1]} stroke="#34d399" strokeWidth="2" />
          <line x1={c1[0]} y1={c1[1]} x2={mAB1[0]} y2={mAB1[1]} stroke="#f472b6" strokeWidth="2" />
          <text x="165" y="162" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? 'Οξυγώνιο (3 διάμεσοι μέσα)' : 'Acute (3 medians inside)'}
          </text>

          <polygon points={`${a2[0]},${a2[1]} ${b2[0]},${b2[1]} ${c2[0]},${c2[1]}`} fill="#1e293b" stroke="#818cf8" strokeWidth="2.5" />
          <line x1={a2[0]} y1={a2[1]} x2={mBC2[0]} y2={mBC2[1]} stroke="#fbbf24" strokeWidth="2" />
          <line x1={b2[0]} y1={b2[1]} x2={mAC2[0]} y2={mAC2[1]} stroke="#34d399" strokeWidth="2" />
          <line x1={c2[0]} y1={c2[1]} x2={mAB2[0]} y2={mAB2[1]} stroke="#f472b6" strokeWidth="2" />
          <path d="M 380 68 A 20 20 0 0 0 392 62" fill="none" stroke="#fbbf24" strokeWidth="2" />
          <text x="366" y="42" fill="#fde68a" fontSize="10.5" fontWeight="bold" textAnchor="middle">
            {'> 90°'}
          </text>
          <text x="488" y="162" fill="#c7d2fe" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? 'Αμβλυγώνιο (3 διάμεσοι μέσα)' : 'Obtuse (3 medians inside)'}
          </text>

          <text x="320" y="184" fill="#34d399" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? 'Και οι 3 διάμεσοι βρίσκονται πάντα στο εσωτερικό κάθε τριγώνου' : 'All 3 medians always lie inside every triangle'}
          </text>
        </AnswerSvgWrapper>
      );
    } else if (q1Variant === 4 || q1Variant === 5) {
      q1Svg = (
        <AnswerSvgWrapper
          ariaLabel={elMode ? 'Διχοτόμος ΑΔ που χωρίζει τη γωνία Α σε δύο ίσα μέρη' : 'Bisector AD dividing angle A into two equal halves'}
        >
          <polygon points="310,22 170,142 450,142" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1="310" y1="22" x2="310" y2="142" stroke="#34d399" strokeWidth="2.5" strokeDasharray="6 4" />
          <path d="M 294 46 A 30 30 0 0 0 310 52" fill="none" stroke="#fbbf24" strokeWidth="2.5" />
          <path d="M 310 52 A 30 30 0 0 0 326 46" fill="none" stroke="#f59e0b" strokeWidth="2.5" />
          <text x="310" y="14" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">{elMode ? 'Α' : 'A'}</text>
          <text x="156" y="146" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="end">{elMode ? 'Β' : 'B'}</text>
          <text x="464" y="146" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="start">{elMode ? 'Γ' : 'C'}</text>
          <text x="310" y="159" fill="#6ee7b7" fontSize="11.5" fontWeight="bold" textAnchor="middle">{elMode ? 'Δ' : 'D'}</text>
          <text x="275" y="45" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="end">{elMode ? 'ΒΑ̂Δ' : '∠BAD'}</text>
          <text x="345" y="45" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="start">{elMode ? 'ΔΑ̂Γ' : '∠DAC'}</text>
          <text x="310" y="180" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? 'Διχοτόμος ΑΔ: χωρίζει τη γωνία Α σε δύο ίσες γωνίες (ΒΑ̂Δ ＝ ΔΑ̂Γ)' : 'Bisector AD: divides ∠A into two equal angles (∠BAD ＝ ∠DAC)'}
          </text>
        </AnswerSvgWrapper>
      );
    } else if (q1Variant === 6 || q1Variant === 7) {
      q1Svg = (
        <AnswerSvgWrapper
          ariaLabel={elMode ? 'Ύψος ΑΥ κάθετο στη βάση ΒΓ' : 'Altitude AH perpendicular to base BC'}
        >
          <polygon points="240,24 165,142 475,142" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1="240" y1="24" x2="240" y2="142" stroke="#34d399" strokeWidth="2.5" />
          <polyline points="240,128 254,128 254,142" fill="none" stroke="#34d399" strokeWidth="2" />
          <text x="240" y="15" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">{elMode ? 'Α' : 'A'}</text>
          <text x="150" y="146" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="end">{elMode ? 'Β' : 'B'}</text>
          <text x="490" y="146" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="start">{elMode ? 'Γ' : 'C'}</text>
          <text x="240" y="159" fill="#6ee7b7" fontSize="11.5" fontWeight="bold" textAnchor="middle">{elMode ? 'Υ (90°)' : 'H (90°)'}</text>
          <text x="310" y="180" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? 'Ύψος ΑΥ ⊥ ΒΓ: σχηματίζει ορθή γωνία 90° με τη βάση' : 'Altitude AH ⊥ BC: forms a 90° right angle with the base'}
          </text>
        </AnswerSvgWrapper>
      );
    } else if (q1Variant === 8) {
      q1Svg = (
        <AnswerSvgWrapper
          ariaLabel={elMode ? 'Ισόπλευρο τρίγωνο όπου ταυτίζονται ύψος, διάμεσος και διχοτόμος' : 'Equilateral triangle where altitude, median, and bisector coincide'}
        >
          <polygon points="310,22 238,144 382,144" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1="310" y1="22" x2="310" y2="144" stroke="#fbbf24" strokeWidth="2.5" />
          <polyline points="310,130 323,130 323,144" fill="none" stroke="#34d399" strokeWidth="2" />
          <path d="M 297 44 A 24 24 0 0 0 310 48" fill="none" stroke="#f472b6" strokeWidth="2" />
          <path d="M 310 48 A 24 24 0 0 0 323 44" fill="none" stroke="#f472b6" strokeWidth="2" />
          <circle cx="310" cy="144" r="4" fill="#fbbf24" />
          <text x="334" y="88" fill="#fde68a" fontSize="11.5" fontWeight="bold" textAnchor="start">
            {elMode ? 'Ύψος ＝ Διάμεσος ＝ Διχοτόμος' : 'Altitude ＝ Median ＝ Bisector'}
          </text>
          <text x="310" y="175" fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? 'Στο ισόπλευρο τρίγωνο ταυτίζονται και τα 3 στοιχεία' : 'In an equilateral triangle all 3 elements coincide'}
          </text>
        </AnswerSvgWrapper>
      );
    } else {
      q1Svg = (
        <AnswerSvgWrapper
          ariaLabel={elMode ? '3 διάμεσοι, 3 διχοτόμοι και 3 ύψη τριγώνου' : '3 medians, 3 angle bisectors, and 3 altitudes of a triangle'}
        >
          <polygon points="115,28 50,136 180,136" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
          <line x1="115" y1="28" x2="115" y2="136" stroke="#fbbf24" strokeWidth="1.8" />
          <line x1="50" y1="136" x2="147.5" y2="82" stroke="#fbbf24" strokeWidth="1.8" />
          <line x1="180" y1="136" x2="82.5" y2="82" stroke="#fbbf24" strokeWidth="1.8" />
          <text x="115" y="158" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? '3 Διάμεσοι' : '3 Medians'}
          </text>

          <polygon points="320,28 255,136 385,136" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
          <line x1="320" y1="28" x2="320" y2="136" stroke="#34d399" strokeWidth="1.8" strokeDasharray="4 3" />
          <line x1="255" y1="136" x2="352" y2="82" stroke="#34d399" strokeWidth="1.8" strokeDasharray="4 3" />
          <line x1="385" y1="136" x2="288" y2="82" stroke="#34d399" strokeWidth="1.8" strokeDasharray="4 3" />
          <text x="320" y="158" fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? '3 Διχοτόμοι' : '3 Bisectors'}
          </text>

          <polygon points="525,28 460,136 590,136" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
          <line x1="525" y1="28" x2="525" y2="136" stroke="#f472b6" strokeWidth="1.8" />
          <line x1="460" y1="136" x2="566" y2="96" stroke="#f472b6" strokeWidth="1.8" />
          <line x1="590" y1="136" x2="484" y2="96" stroke="#f472b6" strokeWidth="1.8" />
          <text x="525" y="158" fill="#f9a8d4" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? '3 Ύψη' : '3 Altitudes'}
          </text>
        </AnswerSvgWrapper>
      );
    }

    qList.push({
      id: 1,
      title: elMode ? 'Ορισμός & Ιδιότητες Διαμέσου' : 'Definition & Properties of a Median',
      prompt: elMode ? q1PromptsEl[q1Variant] : q1PromptsEn[q1Variant],
      type: 'tf',
      correct: q1IsCorrect ? (elMode ? 'Σωστό' : 'True') : (elMode ? 'Λάθος' : 'False'),
      options: elMode ? ['Σωστό', 'Λάθος'] : ['True', 'False'],
      explanation: elMode ? q1ExplsEl[q1Variant] : q1ExplsEn[q1Variant],
      svg: q1Svg,
    });

    // ========================================================================
    // Q2: MCQ — Αναγνώριση δευτερεύοντος στοιχείου (3 αυτόνομα SVG)
    // ========================================================================
    const q2Case = randInt(0, 2);
    const q2Correct = elMode
      ? ['Διάμεσος', 'Διχοτόμος', 'Ύψος'][q2Case]
      : ['Median', 'Angle bisector', 'Altitude'][q2Case];
    const q2Distractors = elMode
      ? ['Διάμεσος', 'Διχοτόμος', 'Ύψος', 'Υποτείνουσα', 'Μεσοκάθετος', 'Βάση']
      : ['Median', 'Angle bisector', 'Altitude', 'Hypotenuse', 'Perpendicular bisector', 'Base'];

    let q2PromptJSX;
    let q2Expl;
    let q2Svg;

    if (q2Case === 0) {
      q2PromptJSX = elMode
        ? 'Σε τρίγωνο ΑΒΓ, το Μ είναι το μέσο της ΒΓ (ΒΜ ＝ ΜΓ). Τι είναι το τμήμα ΑΜ;'
        : 'In triangle ABC, M is the midpoint of BC (BM ＝ MC). What is segment AM?';
      q2Expl = elMode
        ? 'Επειδή ΒΜ ＝ ΜΓ, το Μ είναι το μέσο της ΒΓ, άρα το ΑΜ είναι διάμεσος.'
        : 'Since BM ＝ MC, M is the midpoint of BC, so AM is a median.';
      q2Svg = (
        <AnswerSvgWrapper ariaLabel={elMode ? 'Διάμεσος ΑΜ με ΒΜ ＝ ΜΓ' : 'Median AM with BM ＝ MC'}>
          <polygon points="245,24 165,142 475,142" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1="245" y1="24" x2="320" y2="142" stroke="#fbbf24" strokeWidth="2.5" />
          <circle cx="320" cy="142" r="4.5" fill="#fbbf24" />
          <line x1="242" y1="137" x2="242" y2="147" stroke="#fbbf24" strokeWidth="2" />
          <line x1="397" y1="137" x2="397" y2="147" stroke="#fbbf24" strokeWidth="2" />
          <text x="245" y="15" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">{elMode ? 'Α' : 'A'}</text>
          <text x="150" y="146" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="end">{elMode ? 'Β' : 'B'}</text>
          <text x="490" y="146" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="start">{elMode ? 'Γ' : 'C'}</text>
          <text x="320" y="160" fill="#fbbf24" fontSize="11.5" fontWeight="bold" textAnchor="middle">{elMode ? 'Μ (ΒΜ ＝ ΜΓ)' : 'M (BM ＝ MC)'}</text>
          <text x="320" y="180" fill="#34d399" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? 'ΑΜ ＝ Διάμεσος' : 'AM ＝ Median'}
          </text>
        </AnswerSvgWrapper>
      );
    } else if (q2Case === 1) {
      q2PromptJSX = elMode ? (
        <span>
          Σε τρίγωνο ΑΒΓ, το Δ ανήκει στη ΒΓ ώστε Β<Angle>Α</Angle>Δ ＝ Δ<Angle>Α</Angle>Γ. Τι είναι το τμήμα ΑΔ;
        </span>
      ) : (
        <span>
          In triangle ABC, D lies on BC such that ∠BAD ＝ ∠DAC. What is segment AD?
        </span>
      );
      q2Expl = elMode
        ? 'Το τμήμα ΑΔ χωρίζει τη γωνία Α σε δύο ίσες γωνίες (ΒΑ̂Δ ＝ ΔΑ̂Γ), άρα είναι διχοτόμος.'
        : 'Segment AD divides ∠A into two equal angles (∠BAD ＝ ∠DAC), so it is an angle bisector.';
      q2Svg = (
        <AnswerSvgWrapper ariaLabel={elMode ? 'Διχοτόμος ΑΔ με ίσες γωνίες στην κορυφή Α' : 'Angle bisector AD with equal angles at A'}>
          <polygon points="310,22 170,142 450,142" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1="310" y1="22" x2="310" y2="142" stroke="#34d399" strokeWidth="2.5" strokeDasharray="6 4" />
          <path d="M 294 46 A 30 30 0 0 0 310 52" fill="none" stroke="#fbbf24" strokeWidth="2.5" />
          <path d="M 310 52 A 30 30 0 0 0 326 46" fill="none" stroke="#f59e0b" strokeWidth="2.5" />
          <text x="310" y="14" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">{elMode ? 'Α' : 'A'}</text>
          <text x="156" y="146" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="end">{elMode ? 'Β' : 'B'}</text>
          <text x="464" y="146" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="start">{elMode ? 'Γ' : 'C'}</text>
          <text x="310" y="159" fill="#6ee7b7" fontSize="11.5" fontWeight="bold" textAnchor="middle">{elMode ? 'Δ' : 'D'}</text>
          <text x="275" y="45" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="end">{elMode ? 'ΒΑ̂Δ' : '∠BAD'}</text>
          <text x="345" y="45" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="start">{elMode ? 'ΔΑ̂Γ' : '∠DAC'}</text>
          <text x="310" y="180" fill="#34d399" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? 'ΑΔ ＝ Διχοτόμος (ΒΑ̂Δ ＝ ΔΑ̂Γ)' : 'AD ＝ Angle Bisector (∠BAD ＝ ∠DAC)'}
          </text>
        </AnswerSvgWrapper>
      );
    } else {
      q2PromptJSX = elMode
        ? 'Σε τρίγωνο ΑΒΓ, φέρνουμε ΑΥ κάθετο στη ΒΓ (ΑΥ ⊥ ΒΓ). Τι είναι το ΑΥ;'
        : 'In triangle ABC, AH is drawn perpendicular to BC (AH ⊥ BC). What is AH?';
      q2Expl = elMode
        ? 'Το κάθετο τμήμα ΑΥ από την κορυφή Α προς την απέναντι πλευρά ΒΓ (90°) ονομάζεται ύψος.'
        : 'The perpendicular segment AH from vertex A to opposite side BC (90°) is called an altitude.';
      q2Svg = (
        <AnswerSvgWrapper ariaLabel={elMode ? 'Ύψος ΑΥ κάθετο στη ΒΓ' : 'Altitude AH perpendicular to BC'}>
          <polygon points="240,24 165,142 475,142" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1="240" y1="24" x2="240" y2="142" stroke="#34d399" strokeWidth="2.5" />
          <polyline points="240,128 254,128 254,142" fill="none" stroke="#34d399" strokeWidth="2" />
          <text x="240" y="15" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">{elMode ? 'Α' : 'A'}</text>
          <text x="150" y="146" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="end">{elMode ? 'Β' : 'B'}</text>
          <text x="490" y="146" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="start">{elMode ? 'Γ' : 'C'}</text>
          <text x="240" y="159" fill="#6ee7b7" fontSize="11.5" fontWeight="bold" textAnchor="middle">{elMode ? 'Υ' : 'H'}</text>
          <text x="310" y="180" fill="#34d399" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? 'ΑΥ ＝ Ύψος (ΑΥ ⊥ ΒΓ, 90°)' : 'AH ＝ Altitude (AH ⊥ BC, 90°)'}
          </text>
        </AnswerSvgWrapper>
      );
    }

    qList.push({
      id: 2,
      title: elMode ? 'Αναγνώριση Δευτερεύοντος Στοιχείου' : 'Identifying a Secondary Element',
      prompt: q2PromptJSX,
      type: 'mcq',
      correct: q2Correct,
      options: ensureFourUniqueOptions(q2Correct, () => q2Distractors[randInt(0, q2Distractors.length - 1)]),
      explanation: q2Expl,
      svg: q2Svg,
    });

    // ========================================================================
    // Q3: MCQ — Σημεία τομής: Έγκεντρο, Ορθόκεντρο, Βαρύκεντρο (3 αυτόνομα SVG)
    // ========================================================================
    const q3Case = randInt(0, 2);
    const q3Correct = elMode
      ? ['Έγκεντρο', 'Ορθόκεντρο', 'Βαρύκεντρο'][q3Case]
      : ['Incenter', 'Orthocenter', 'Centroid'][q3Case];
    const q3Distractors = elMode
      ? ['Έγκεντρο', 'Ορθόκεντρο', 'Βαρύκεντρο', 'Περίκεντρο', 'Κορυφή', 'Μέσο πλευράς']
      : ['Incenter', 'Orthocenter', 'Centroid', 'Circumcenter', 'Vertex', 'Midpoint'];

    const q3PromptsEl = [
      'Πώς ονομάζεται το κοινό σημείο τομής των τριών διχοτόμων ενός τριγώνου;',
      'Πώς ονομάζεται το κοινό σημείο από το οποίο διέρχονται οι ευθείες των τριών υψών ενός τριγώνου;',
      'Πώς ονομάζεται το κοινό σημείο τομής των τριών διαμέσων ενός τριγώνου;',
    ];
    const q3PromptsEn = [
      'What is the common intersection point of the three angle bisectors of a triangle?',
      'What is the common point through which the three altitude lines of a triangle pass?',
      'What is the common intersection point of the three medians of a triangle?',
    ];

    let q3Svg;
    if (q3Case === 0) {
      q3Svg = (
        <AnswerSvgWrapper ariaLabel={elMode ? 'Έγκεντρο Ι: τομή των 3 διχοτόμων' : 'Incenter I: intersection of 3 bisectors'}>
          <polygon points="310,50.7 150,136 470,136" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1="310" y1="50.7" x2="310" y2="136" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="5 4" />
          <line x1="150" y1="136" x2="390" y2="76" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="5 4" />
          <line x1="470" y1="136" x2="230" y2="76" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="5 4" />
          <line x1="310" y1="96" x2="310" y2="136" stroke="#34d399" strokeWidth="2.2" />
          <line x1="310" y1="96" x2="291.2" y2="60.7" stroke="#34d399" strokeWidth="2.2" />
          <line x1="310" y1="96" x2="328.8" y2="60.7" stroke="#34d399" strokeWidth="2.2" />
          <circle cx="310" cy="96" r="6" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
          <text x="323" y="92" fill="#fde68a" fontSize="12" fontWeight="bold">{elMode ? 'Ι' : 'I'}</text>
          <text x="310" y="175" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? 'Έγκεντρο (Ι): τομή των 3 διχοτόμων (ίσες αποστάσεις από τις 3 πλευρές)' : 'Incenter (I): intersection of 3 angle bisectors'}
          </text>
        </AnswerSvgWrapper>
      );
    } else if (q3Case === 1) {
      q3Svg = (
        <AnswerSvgWrapper ariaLabel={elMode ? 'Ορθόκεντρο Η: τομή των 3 υψών' : 'Orthocenter H: intersection of 3 altitudes'}>
          <polygon points="310,22 175,142 445,142" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1="310" y1="22" x2="310" y2="142" stroke="#34d399" strokeWidth="2" />
          <line x1="175" y1="142" x2="394" y2="96" stroke="#34d399" strokeWidth="2" />
          <line x1="445" y1="142" x2="226" y2="96" stroke="#34d399" strokeWidth="2" />
          <polyline points="310,130 322,130 322,142" fill="none" stroke="#6ee7b7" strokeWidth="1.6" />
          <circle cx="310" cy="113" r="6" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
          <text x="323" y="110" fill="#fde68a" fontSize="12" fontWeight="bold">{elMode ? 'Η' : 'H'}</text>
          <text x="310" y="175" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? 'Ορθόκεντρο (Η): τομή των ευθειών των 3 υψών' : 'Orthocenter (H): intersection of the 3 altitude lines'}
          </text>
        </AnswerSvgWrapper>
      );
    } else {
      q3Svg = (
        <AnswerSvgWrapper ariaLabel={elMode ? 'Βαρύκεντρο G: τομή των 3 διαμέσων' : 'Centroid G: intersection of 3 medians'}>
          <polygon points="310,22 165,142 455,142" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1="310" y1="22" x2="310" y2="142" stroke="#fbbf24" strokeWidth="2" />
          <line x1="165" y1="142" x2="382.5" y2="82" stroke="#34d399" strokeWidth="2" />
          <line x1="455" y1="142" x2="237.5" y2="82" stroke="#f472b6" strokeWidth="2" />
          <circle cx="310" cy="102" r="6" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
          <text x="323" y="99" fill="#fde68a" fontSize="12" fontWeight="bold">G</text>
          <text x="310" y="175" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? 'Βαρύκεντρο (G): τομή των 3 διαμέσων' : 'Centroid (G): intersection of the 3 medians'}
          </text>
        </AnswerSvgWrapper>
      );
    }

    qList.push({
      id: 3,
      title: elMode ? 'Αξιόλογα Σημεία Τριγώνου' : 'Notable Points of a Triangle',
      prompt: elMode ? q3PromptsEl[q3Case] : q3PromptsEn[q3Case],
      type: 'mcq',
      correct: q3Correct,
      options: ensureFourUniqueOptions(q3Correct, () => q3Distractors[randInt(0, q3Distractors.length - 1)]),
      explanation: elMode
        ? `Το σημείο τομής ονομάζεται ${q3Correct}.`
        : `This intersection point is called the ${q3Correct}.`,
      svg: q3Svg,
    });

    // ========================================================================
    // Q4: MCQ — Θέση ορθοκέντρου ανά είδος τριγώνου (3 αυτόνομα SVG)
    // ========================================================================
    const q4Case = randInt(0, 2);
    const q4Correct = elMode
      ? [
          'Στο εσωτερικό του τριγώνου',
          'Στην κορυφή της ορθής γωνίας',
          'Στο εξωτερικό του τριγώνου',
        ][q4Case]
      : [
          'Strictly inside the triangle',
          'At the vertex of the right angle',
          'Strictly outside the triangle',
        ][q4Case];
    const q4Distractors = elMode
      ? [
          'Στο εσωτερικό του τριγώνου',
          'Στην κορυφή της ορθής γωνίας',
          'Στο εξωτερικό του τριγώνου',
          'Στο μέσο της υποτείνουσας',
          'Στο μέσο της μεγαλύτερης πλευράς',
        ]
      : [
          'Strictly inside the triangle',
          'At the vertex of the right angle',
          'Strictly outside the triangle',
          'At the midpoint of the hypotenuse',
          'At the midpoint of the longest side',
        ];
    const q4PromptsEl = [
      'Πού βρίσκεται το ορθόκεντρο ενός οξυγώνιου τριγώνου;',
      'Πού βρίσκεται το ορθόκεντρο ενός ορθογώνιου τριγώνου;',
      'Πού βρίσκεται το ορθόκεντρο ενός αμβλυγώνιου τριγώνου;',
    ];
    const q4PromptsEn = [
      'Where is the orthocenter of an acute triangle located?',
      'Where is the orthocenter of a right triangle located?',
      'Where is the orthocenter of an obtuse triangle located?',
    ];

    let q4Svg;
    if (q4Case === 0) {
      q4Svg = (
        <AnswerSvgWrapper ariaLabel={elMode ? 'Ορθόκεντρο Η στο εσωτερικό οξυγώνιου τριγώνου' : 'Orthocenter H inside an acute triangle'}>
          <polygon points="310,22 175,142 445,142" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1="310" y1="22" x2="310" y2="142" stroke="#34d399" strokeWidth="2" />
          <line x1="175" y1="142" x2="394" y2="96" stroke="#34d399" strokeWidth="2" />
          <line x1="445" y1="142" x2="226" y2="96" stroke="#34d399" strokeWidth="2" />
          <circle cx="310" cy="113" r="6" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
          <text x="323" y="110" fill="#fde68a" fontSize="12" fontWeight="bold">{elMode ? 'Η' : 'H'}</text>
          <text x="310" y="175" fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? 'Οξυγώνιο τρίγωνο: το ορθόκεντρο Η βρίσκεται στο εσωτερικό του' : 'Acute triangle: orthocenter H is strictly inside'}
          </text>
        </AnswerSvgWrapper>
      );
    } else if (q4Case === 1) {
      q4Svg = (
        <AnswerSvgWrapper ariaLabel={elMode ? 'Ορθόκεντρο στην κορυφή της ορθής γωνίας 90°' : 'Orthocenter at the 90° right-angle vertex'}>
          <polygon points="220,142 220,30 460,142" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
          <polyline points="220,126 236,126 236,142" fill="none" stroke="#34d399" strokeWidth="2.5" />
          <circle cx="220" cy="142" r="6.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
          <text x="204" y="146" fill="#fde68a" fontSize="11.5" fontWeight="bold" textAnchor="end">
            {elMode ? 'Η (90°)' : 'H (90°)'}
          </text>
          <text x="340" y="175" fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? 'Ορθογώνιο τρίγωνο: ορθόκεντρο στην κορυφή της ορθής γωνίας' : 'Right triangle: orthocenter at the right-angle vertex'}
          </text>
        </AnswerSvgWrapper>
      );
    } else {
      q4Svg = (
        <AnswerSvgWrapper
          ariaLabel={elMode ? 'Αμβλυγώνιο τρίγωνο με το ορθόκεντρο Η εκτός του τριγώνου' : 'Obtuse triangle with orthocenter H outside the triangle'}
          viewBox="0 0 640 205"
        >
          <line x1="175" y1="126" x2="290" y2="126" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="5 4" />
          <polygon points="220,36 290,126 510,126" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
          <path d="M 277 109 A 22 22 0 0 1 312 126" fill="none" stroke="#fbbf24" strokeWidth="2" />
          <text x="315" y="108" fill="#fde68a" fontSize="10.5" fontWeight="bold">{'> 90°'}</text>
          <line x1="220" y1="36" x2="220" y2="174" stroke="#34d399" strokeWidth="2" strokeDasharray="5 4" />
          <polyline points="220,114 232,114 232,126" fill="none" stroke="#34d399" strokeWidth="1.8" />
          <line x1="510" y1="126" x2="220" y2="174" stroke="#f472b6" strokeWidth="2" strokeDasharray="5 4" />
          <circle cx="220" cy="174" r="6" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
          <text x="206" y="178" fill="#fde68a" fontSize="11.5" fontWeight="bold" textAnchor="end">
            {elMode ? 'Η (εκτός)' : 'H (outside)'}
          </text>
          <text x="355" y="196" fill="#fda4af" fontSize="11" fontWeight="bold" textAnchor="middle">
            {elMode ? 'Αμβλυγώνιο τρίγωνο: το ορθόκεντρο Η βρίσκεται στο εξωτερικό του' : 'Obtuse triangle: orthocenter H lies outside the triangle'}
          </text>
        </AnswerSvgWrapper>
      );
    }

    qList.push({
      id: 4,
      title: elMode ? 'Θέση του Ορθοκέντρου' : 'Location of the Orthocenter',
      prompt: elMode ? q4PromptsEl[q4Case] : q4PromptsEn[q4Case],
      type: 'mcq',
      correct: q4Correct,
      options: ensureFourUniqueOptions(q4Correct, () => q4Distractors[randInt(0, q4Distractors.length - 1)]),
      explanation: q4Correct,
      svg: q4Svg,
    });

    // ========================================================================
    // Q5: True / False — Ιδιότητα εγκέντρου (ακριβής εγγεγραμμένος κύκλος + 3 διχοτόμοι)
    // ========================================================================
    const q5Variant = randInt(0, 9);
    const q5IsCorrect = q5Variant % 2 === 0;
    const q5PromptsEl = [
      'Το έγκεντρο ισαπέχει από τις τρεις πλευρές του τριγώνου.',
      'Σε αμβλυγώνιο τρίγωνο το έγκεντρο βρίσκεται έξω από το τρίγωνο.',
      'Το έγκεντρο είναι το σημείο τομής των τριών διχοτόμων.',
      'Το έγκεντρο ενός τριγώνου μπορεί να βρίσκεται εκτός του τριγώνου.',
      'Το έγκεντρο είναι κέντρο του εγγεγραμμένου κύκλου του τριγώνου.',
      'Σε ορθογώνιο τρίγωνο το έγκεντρο ταυτίζεται με την κορυφή της ορθής γωνίας.',
      'Οι αποστάσεις του εγκέντρου από τις τρεις πλευρές είναι ίσες.',
      'Το έγκεντρο ορίζεται ως το σημείο τομής των υψών.',
      'Κάθε τρίγωνο έχει μοναδικό έγκεντρο στο εσωτερικό του.',
      'Οι διχοτόμοι δεν τέμνονται σε κοινό σημείο.',
    ];
    const q5PromptsEn = [
      'The incenter is equidistant from all three sides of the triangle.',
      'In an obtuse triangle, the incenter lies outside the triangle.',
      'The incenter is the intersection of the three angle bisectors.',
      'The incenter of a triangle can lie outside the triangle.',
      'The incenter is the center of the triangle’s inscribed circle.',
      'In a right triangle, the incenter coincides with the right-angle vertex.',
      'Distances from the incenter to the three sides are equal.',
      'The incenter is defined as the intersection of altitudes.',
      'Every triangle has a unique incenter inside it.',
      'Angle bisectors do not intersect at a single point.',
    ];

    const q5Svg = (
      <AnswerSvgWrapper
        ariaLabel={elMode ? 'Έγκεντρο Ι ως τομή των 3 διχοτόμων με εγγεγραμμένο κύκλο εφαπτόμενο στις 3 πλευρές' : 'Incenter I as intersection of 3 bisectors with inscribed circle tangent to all 3 sides'}
        viewBox="0 0 640 195"
      >
        <polygon points="310,50.7 150,136 470,136" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
        <circle cx="310" cy="96" r="40" fill="none" stroke="#818cf8" strokeWidth="2.2" />
        <line x1="310" y1="50.7" x2="310" y2="136" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="5 4" />
        <line x1="150" y1="136" x2="390" y2="76" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="5 4" />
        <line x1="470" y1="136" x2="230" y2="76" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="5 4" />
        <line x1="310" y1="96" x2="310" y2="136" stroke="#34d399" strokeWidth="2.2" />
        <line x1="310" y1="96" x2="291.2" y2="60.7" stroke="#34d399" strokeWidth="2.2" />
        <line x1="310" y1="96" x2="328.8" y2="60.7" stroke="#34d399" strokeWidth="2.2" />
        <circle cx="310" cy="136" r="3.5" fill="#34d399" />
        <circle cx="291.2" cy="60.7" r="3.5" fill="#34d399" />
        <circle cx="328.8" cy="60.7" r="3.5" fill="#34d399" />
        <circle cx="310" cy="96" r="5.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
        <text x="322" y="92" fill="#fde68a" fontSize="12" fontWeight="bold">{elMode ? 'Ι' : 'I'}</text>
        <text x="322" y="122" fill="#6ee7b7" fontSize="11" fontWeight="bold">r</text>
        <text x="310" y="182" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
          {elMode ? '3 διχοτόμοι τέμνονται στο Ι • Εγγεγραμμένος κύκλος εφαπτόμενος στις 3 πλευρές' : '3 bisectors meet at I • Inscribed circle tangent to all 3 sides'}
        </text>
      </AnswerSvgWrapper>
    );

    qList.push({
      id: 5,
      title: elMode ? 'Ιδιότητα Εγκέντρου' : 'Property of the Incenter',
      prompt: elMode ? q5PromptsEl[q5Variant] : q5PromptsEn[q5Variant],
      type: 'tf',
      correct: q5IsCorrect ? (elMode ? 'Σωστό' : 'True') : (elMode ? 'Λάθος' : 'False'),
      options: elMode ? ['Σωστό', 'Λάθος'] : ['True', 'False'],
      explanation: elMode
        ? 'Το έγκεντρο Ι (τομή των 3 διχοτόμων) βρίσκεται πάντα στο εσωτερικό, ισαπέχει από τις 3 πλευρές και είναι κέντρο του εγγεγραμμένου κύκλου.'
        : 'The incenter I (intersection of 3 bisectors) always lies inside, is equidistant from all 3 sides, and is the incircle center.',
      svg: q5Svg,
    });

    // ========================================================================
    // Q6: Input — Υπολογισμός τμήματος με διάμεσο (αυτόνομο SVG με τις τιμές)
    // ========================================================================
    const halfSide = randInt(5, 16);
    const fullSide = halfSide * 2;
    const askHalf = randInt(0, 1) === 0;

    const q6Svg = (
      <AnswerSvgWrapper ariaLabel={elMode ? `Διάμεσος ΑΜ στη ΒΓ ＝ ${fullSide} cm με ΒΜ ＝ ΜΓ ＝ ${halfSide} cm` : `Median AM to BC ＝ ${fullSide} cm with BM ＝ MC ＝ ${halfSide} cm`}>
        <polygon points="275,24 165,136 455,136" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
        <line x1="275" y1="24" x2="310" y2="136" stroke="#fbbf24" strokeWidth="2.5" />
        <circle cx="310" cy="136" r="4.5" fill="#34d399" />
        <text x="275" y="15" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">{elMode ? 'Α' : 'A'}</text>
        <text x="150" y="140" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="end">{elMode ? 'Β' : 'B'}</text>
        <text x="470" y="140" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="start">{elMode ? 'Γ' : 'C'}</text>
        <text x="310" y="153" fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="middle">{elMode ? 'Μ' : 'M'}</text>
        <text x="237" y="154" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="middle">{`${halfSide} cm`}</text>
        <text x="382" y="154" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="middle">{`${halfSide} cm`}</text>
        <text x="310" y="178" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
          {`${elMode ? 'ΒΓ' : 'BC'} ＝ ${fullSide} cm  |  ${elMode ? 'ΒΜ ＝ ΜΓ' : 'BM ＝ MC'} ＝ ${halfSide} cm`}
        </text>
      </AnswerSvgWrapper>
    );

    qList.push({
      id: 6,
      title: elMode ? 'Υπολογισμός Μήκους με Διάμεσο' : 'Calculating Length Using a Median',
      prompt: askHalf
        ? elMode
          ? `Σε τρίγωνο ΑΒΓ, η πλευρά ΒΓ είναι ${unitSpanHtml(`${fullSide} cm`)}. Αν ΑΜ είναι η διάμεσος στη ΒΓ, πόσα cm είναι το ΒΜ;`
          : `In triangle ABC, side BC is ${unitSpanHtml(`${fullSide} cm`)}. If AM is the median to BC, how many cm is BM?`
        : elMode
        ? `Σε τρίγωνο ΑΒΓ, η ΑΜ είναι διάμεσος και ΒΜ ＝ ${unitSpanHtml(`${halfSide} cm`)}. Πόσα cm είναι ολόκληρη η πλευρά ΒΓ;`
        : `In triangle ABC, AM is a median and BM ＝ ${unitSpanHtml(`${halfSide} cm`)}. How many cm is the entire side BC?`,
      type: 'input',
      correct: askHalf ? halfSide : fullSide,
      unit: 'cm',
      explanation: askHalf
        ? elMode
          ? `ΒΜ ＝ ${fullSide} ： 2 ＝ ${halfSide} cm.`
          : `BM ＝ ${fullSide} ： 2 ＝ ${halfSide} cm.`
        : elMode
        ? `ΒΓ ＝ 2 · ${halfSide} ＝ ${fullSide} cm.`
        : `BC ＝ 2 · ${halfSide} ＝ ${fullSide} cm.`,
      svg: q6Svg,
    });

    // ========================================================================
    // Q7: Input — Υπολογισμός γωνίας με διχοτόμο (αυτόνομο SVG με τις μοίρες)
    // ========================================================================
    const halfAngle = randInt(18, 44);
    const fullAngle = halfAngle * 2;
    const askHalfAngle = randInt(0, 1) === 0;

    const q7Svg = (
      <AnswerSvgWrapper ariaLabel={elMode ? `Διχοτόμος ΑΔ γωνίας Α ＝ ${fullAngle}° σε δύο γωνίες των ${halfAngle}°` : `Bisector AD of ∠A ＝ ${fullAngle}° into two ${halfAngle}° angles`}>
        <polygon points="310,22 170,142 450,142" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
        <line x1="310" y1="22" x2="310" y2="142" stroke="#34d399" strokeWidth="2.5" strokeDasharray="6 4" />
        <path d="M 294 46 A 30 30 0 0 0 310 52" fill="none" stroke="#fbbf24" strokeWidth="2.5" />
        <path d="M 310 52 A 30 30 0 0 0 326 46" fill="none" stroke="#f59e0b" strokeWidth="2.5" />
        <text x="310" y="14" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">{elMode ? 'Α' : 'A'}</text>
        <text x="156" y="146" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="end">{elMode ? 'Β' : 'B'}</text>
        <text x="464" y="146" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="start">{elMode ? 'Γ' : 'C'}</text>
        <text x="310" y="159" fill="#6ee7b7" fontSize="11.5" fontWeight="bold" textAnchor="middle">{elMode ? 'Δ' : 'D'}</text>
        <text x="276" y="45" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="end">{`${halfAngle}°`}</text>
        <text x="344" y="45" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="start">{`${halfAngle}°`}</text>
        <text x="310" y="180" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
          {`${elMode ? 'Α̂' : '∠A'} ＝ ${fullAngle}°  |  ${elMode ? 'ΒΑ̂Δ ＝ ΔΑ̂Γ' : '∠BAD ＝ ∠DAC'} ＝ ${halfAngle}°`}
        </text>
      </AnswerSvgWrapper>
    );

    qList.push({
      id: 7,
      title: elMode ? 'Υπολογισμός Γωνίας με Διχοτόμο' : 'Calculating Angle Using a Bisector',
      prompt: askHalfAngle
        ? elMode
          ? (
              <span>
                Σε τρίγωνο ΑΒΓ, <Angle>Α</Angle> ＝ <UnitBadge>{fullAngle}°</UnitBadge>. Αν ΑΔ είναι διχοτόμος της <Angle>Α</Angle>, πόσες μοίρες είναι η Β<Angle>Α</Angle>Δ;
              </span>
            )
          : (
              <span>
                In triangle ABC, ∠A ＝ <UnitBadge>{fullAngle}°</UnitBadge>. If AD bisects ∠A, how many degrees is ∠BAD?
              </span>
            )
        : elMode
        ? (
            <span>
              Σε τρίγωνο ΑΒΓ, ΑΔ είναι διχοτόμος της <Angle>Α</Angle> και Β<Angle>Α</Angle>Δ ＝ <UnitBadge>{halfAngle}°</UnitBadge>. Πόσες μοίρες είναι η <Angle>Α</Angle>;
            </span>
          )
        : (
            <span>
              In triangle ABC, AD bisects ∠A and ∠BAD ＝ <UnitBadge>{halfAngle}°</UnitBadge>. How many degrees is ∠A?
            </span>
          ),
      type: 'input',
      correct: askHalfAngle ? halfAngle : fullAngle,
      unit: '°',
      explanation: askHalfAngle
        ? elMode
          ? `ΒΑ̂Δ ＝ ${fullAngle}° ： 2 ＝ ${halfAngle}°.`
          : `∠BAD ＝ ${fullAngle}° ： 2 ＝ ${halfAngle}°.`
        : elMode
        ? `Α̂ ＝ 2 · ${halfAngle}° ＝ ${fullAngle}°.`
        : `∠A ＝ 2 · ${halfAngle}° ＝ ${fullAngle}°.`,
      svg: q7Svg,
    });

    // ========================================================================
    // Q8: MCQ — Ειδική ιδιότητα ισοσκελούς (αυτόνομο SVG ταύτισης των 3)
    // ========================================================================
    const q8Correct = elMode
      ? 'Ταυτίζονται σε ένα ενιαίο ευθύγραμμο τμήμα'
      : 'They coincide into a single line segment';
    const q8Distractors = elMode
      ? [
          'Ταυτίζονται σε ένα ενιαίο ευθύγραμμο τμήμα',
          'Είναι πάντα τρία διαφορετικά τμήματα',
          'Τέμνονται έξω από το τρίγωνο',
          'Είναι παράλληλα μεταξύ τους',
          'Έχουν άθροισμα ίσο με τη βάση',
        ]
      : [
          'They coincide into a single line segment',
          'They are always three distinct segments',
          'They intersect outside the triangle',
          'They are parallel to each other',
          'Their sum equals the base length',
        ];

    const q8Svg = (
      <AnswerSvgWrapper ariaLabel={elMode ? 'Ισοσκελές τρίγωνο ΑΒΓ: ύψος, διάμεσος και διχοτόμος από την Α ταυτίζονται' : 'Isosceles triangle ABC: altitude, median, and bisector from A coincide'}>
        <polygon points="310,22 205,142 415,142" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
        <line x1="310" y1="22" x2="310" y2="142" stroke="#fbbf24" strokeWidth="2.5" />
        <polyline points="310,128 323,128 323,142" fill="none" stroke="#34d399" strokeWidth="2" />
        <path d="M 297 44 A 24 24 0 0 0 310 48" fill="none" stroke="#f472b6" strokeWidth="2" />
        <path d="M 310 48 A 24 24 0 0 0 323 44" fill="none" stroke="#f472b6" strokeWidth="2" />
        <line x1="252" y1="78" x2="262" y2="85" stroke="#38bdf8" strokeWidth="2" />
        <line x1="368" y1="78" x2="358" y2="85" stroke="#38bdf8" strokeWidth="2" />
        <circle cx="310" cy="142" r="4" fill="#fbbf24" />
        <text x="334" y="88" fill="#fde68a" fontSize="11.5" fontWeight="bold" textAnchor="start">
          {elMode ? 'Ύψος ＝ Διάμεσος ＝ Διχοτόμος' : 'Altitude ＝ Median ＝ Bisector'}
        </text>
        <text x="310" y="176" fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="middle">
          {elMode ? 'Στο ισοσκελές (ΑΒ ＝ ΑΓ) ταυτίζονται σε ένα ενιαίο τμήμα' : 'In isosceles (AB ＝ AC) they coincide into one segment'}
        </text>
      </AnswerSvgWrapper>
    );

    qList.push({
      id: 8,
      title: elMode ? 'Ιδιότητα Ισοσκελούς Τριγώνου' : 'Isosceles Triangle Property',
      prompt: elMode
        ? 'Σε ισοσκελές τρίγωνο ΑΒΓ (ΑΒ ＝ ΑΓ), τι ισχύει για το ύψος ΑΥ, τη διάμεσο ΑΜ και τη διχοτόμο ΑΔ προς τη βάση ΒΓ;'
        : 'In isosceles triangle ABC (AB ＝ AC), what holds for altitude AH, median AM, and bisector AD to base BC?',
      type: 'mcq',
      correct: q8Correct,
      options: ensureFourUniqueOptions(q8Correct, () => q8Distractors[randInt(0, q8Distractors.length - 1)]),
      explanation: elMode
        ? 'Στο ισοσκελές τρίγωνο προς τη βάση, το ύψος, η διάμεσος και η διχοτόμος ταυτίζονται.'
        : 'In an isosceles triangle to the base, altitude, median, and angle bisector coincide.',
      svg: q8Svg,
    });

    // ========================================================================
    // Q9: Input + tableData — Ύψος & γωνία κορυφής ισοσκελούς (καθαρό JSX)
    // ========================================================================
    const halfVertex = randInt(18, 38);
    const fullVertex = halfVertex * 2;

    const q9Svg = (
      <AnswerSvgWrapper ariaLabel={elMode ? `Ισοσκελές τρίγωνο με ύψος ΑΥ και γωνία κορυφής ${fullVertex}°` : `Isosceles triangle with altitude AH and vertex angle ${fullVertex}°`}>
        <polygon points="310,22 200,142 420,142" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
        <line x1="310" y1="22" x2="310" y2="142" stroke="#34d399" strokeWidth="2.5" />
        <polyline points="310,128 323,128 323,142" fill="none" stroke="#34d399" strokeWidth="2" />
        <path d="M 294 46 A 28 28 0 0 0 310 50" fill="none" stroke="#fbbf24" strokeWidth="2.5" />
        <path d="M 310 50 A 28 28 0 0 0 326 46" fill="none" stroke="#f59e0b" strokeWidth="2.5" />
        <text x="310" y="14" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">{elMode ? 'Α' : 'A'}</text>
        <text x="186" y="146" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="end">{elMode ? 'Β' : 'B'}</text>
        <text x="434" y="146" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="start">{elMode ? 'Γ' : 'C'}</text>
        <text x="310" y="159" fill="#6ee7b7" fontSize="11.5" fontWeight="bold" textAnchor="middle">{elMode ? 'Υ' : 'H'}</text>
        <text x="276" y="45" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="end">{`${halfVertex}°`}</text>
        <text x="344" y="45" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="start">{`${halfVertex}°`}</text>
        <text x="310" y="180" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
          {`${elMode ? 'Α̂' : '∠A'} ＝ 2 · ${halfVertex}° ＝ ${fullVertex}°`}
        </text>
      </AnswerSvgWrapper>
    );

    qList.push({
      id: 9,
      title: elMode ? 'Ύψος & Γωνία Κορυφής Ισοσκελούς' : 'Altitude & Vertex Angle of Isosceles Triangle',
      prompt: elMode ? (
        <span>
          Σε ισοσκελές τρίγωνο ΑΒΓ (ΑΒ ＝ ΑΓ), φέρνουμε ύψος ΑΥ στη βάση ΒΓ. Αν Β<Angle>Α</Angle>Υ ＝ <UnitBadge>{halfVertex}°</UnitBadge>, πόσες μοίρες είναι η <Angle>Α</Angle>;
        </span>
      ) : (
        <span>
          In isosceles triangle ABC (AB ＝ AC), altitude AH is drawn to base BC. If ∠BAH ＝ <UnitBadge>{halfVertex}°</UnitBadge>, how many degrees is ∠A?
        </span>
      ),
      type: 'input',
      correct: fullVertex,
      unit: '°',
      tableData: [
        {
          label: elMode ? 'Ιδιότητα ισοσκελούς' : 'Isosceles property',
          details: elMode
            ? 'Το ύψος ΑΥ στη βάση είναι και διχοτόμος της κορυφής'
            : 'Altitude AH to base also bisects the vertex angle',
        },
        {
          label: elMode ? 'Υπολογισμός' : 'Calculation',
          details: `2 · ${halfVertex}° ＝ ${fullVertex}°`,
        },
      ],
      explanation: elMode
        ? `Α̂ ＝ 2 · ${halfVertex}° ＝ ${fullVertex}°.`
        : `∠A ＝ 2 · ${halfVertex}° ＝ ${fullVertex}°.`,
      svg: q9Svg,
    });

    // ========================================================================
    // Q10: Input + tableData — Γωνία με ύψος σε τρίγωνο (καθαρό JSX)
    // ========================================================================
    const angleB = randInt(32, 74);
    const angleBAH = 90 - angleB;

    const q10Svg = (
      <AnswerSvgWrapper ariaLabel={elMode ? `Ορθογώνιο τρίγωνο ΑΒΥ με Β ＝ ${angleB}° και ΒΑ̂Υ ＝ ${angleBAH}°` : `Right triangle ABH with ∠B ＝ ${angleB}° and ∠BAH ＝ ${angleBAH}°`}>
        <polygon points="270,24 165,142 465,142" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
        <line x1="270" y1="24" x2="270" y2="142" stroke="#34d399" strokeWidth="2.5" />
        <polyline points="270,128 256,128 256,142" fill="none" stroke="#34d399" strokeWidth="2" />
        <path d="M 192 142 A 27 27 0 0 0 183 122" fill="none" stroke="#fbbf24" strokeWidth="2" />
        <path d="M 252 44 A 24 24 0 0 0 270 48" fill="none" stroke="#f472b6" strokeWidth="2" />
        <text x="270" y="15" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">{elMode ? 'Α' : 'A'}</text>
        <text x="150" y="146" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="end">{elMode ? 'Β' : 'B'}</text>
        <text x="480" y="146" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="start">{elMode ? 'Γ' : 'C'}</text>
        <text x="270" y="159" fill="#6ee7b7" fontSize="11.5" fontWeight="bold" textAnchor="middle">{elMode ? 'Υ (90°)' : 'H (90°)'}</text>
        <text x="200" y="131" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="start">{`${angleB}°`}</text>
        <text x="252" y="64" fill="#f9a8d4" fontSize="11" fontWeight="bold" textAnchor="end">{`${angleBAH}°`}</text>
        <text x="310" y="180" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
          {`${elMode ? 'ΒΑ̂Υ' : '∠BAH'} ＝ 90° － ${angleB}° ＝ ${angleBAH}°`}
        </text>
      </AnswerSvgWrapper>
    );

    qList.push({
      id: 10,
      title: elMode ? 'Υπολογισμός Γωνίας με Ύψος Τριγώνου' : 'Finding an Angle Using an Altitude',
      prompt: elMode ? (
        <span>
          Σε οξυγώνιο τρίγωνο ΑΒΓ, <Angle>Β</Angle> ＝ <UnitBadge>{angleB}°</UnitBadge> και ΑΥ ⊥ ΒΓ. Πόσες μοίρες είναι η Β<Angle>Α</Angle>Υ;
        </span>
      ) : (
        <span>
          In acute triangle ABC, ∠B ＝ <UnitBadge>{angleB}°</UnitBadge> and AH ⊥ BC. How many degrees is ∠BAH?
        </span>
      ),
      type: 'input',
      correct: angleBAH,
      unit: '°',
      tableData: [
        {
          label: elMode ? 'Ορθή γωνία ύψους' : 'Right angle of altitude',
          details: '90°',
        },
        {
          label: elMode ? 'Υπολογισμός' : 'Calculation',
          details: `90° － ${angleB}° ＝ ${angleBAH}°`,
        },
      ],
      explanation: elMode
        ? `ΒΑ̂Υ ＝ 90° － ${angleB}° ＝ ${angleBAH}°.`
        : `∠BAH ＝ 90° － ${angleB}° ＝ ${angleBAH}°.`,
      svg: q10Svg,
    });

    // ========================================================================
    // Q11: MCQ + tableData — Διχοτόμος & άθροισμα γωνιών (καθαρό JSX)
    // ========================================================================
    const angB11 = randInt(48, 72);
    const angC11 = randInt(36, 62);
    const sumBC = angB11 + angC11;
    const adjC11 = (180 - sumBC) % 2 === 0 ? angC11 : angC11 + 1;
    const angA11 = 180 - angB11 - adjC11;
    const halfA11 = angA11 / 2;

    const q11Correct = `${halfA11}°`;
    const q11Distractors = [
      `${angA11}°`,
      `${90 - halfA11}°`,
      `${halfA11 + 10}°`,
      `${Math.abs(angB11 - adjC11)}°`,
      `${halfA11 - 5}°`,
    ];

    const q11Svg = (
      <AnswerSvgWrapper ariaLabel={elMode ? `Τρίγωνο ΑΒΓ με Β ＝ ${angB11}°, Γ ＝ ${adjC11}° και διχοτόμο ΑΔ` : `Triangle ABC with ∠B ＝ ${angB11}°, ∠C ＝ ${adjC11}° and bisector AD`}>
        <polygon points="310,22 165,142 455,142" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
        <line x1="310" y1="22" x2="310" y2="142" stroke="#34d399" strokeWidth="2.5" strokeDasharray="6 4" />
        <path d="M 294 46 A 30 30 0 0 0 310 52" fill="none" stroke="#fbbf24" strokeWidth="2.5" />
        <path d="M 310 52 A 30 30 0 0 0 326 46" fill="none" stroke="#f59e0b" strokeWidth="2.5" />
        <text x="310" y="14" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">{elMode ? 'Α' : 'A'}</text>
        <text x="150" y="146" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="end">{elMode ? 'Β' : 'B'}</text>
        <text x="470" y="146" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="start">{elMode ? 'Γ' : 'C'}</text>
        <text x="310" y="159" fill="#6ee7b7" fontSize="11.5" fontWeight="bold" textAnchor="middle">{elMode ? 'Δ' : 'D'}</text>
        <text x="202" y="132" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="start">{`${angB11}°`}</text>
        <text x="418" y="132" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="end">{`${adjC11}°`}</text>
        <text x="276" y="45" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="end">{`${halfA11}°`}</text>
        <text x="344" y="45" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="start">{`${halfA11}°`}</text>
        <text x="310" y="180" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
          {`${elMode ? 'Α̂' : '∠A'} ＝ ${angA11}°  |  ${elMode ? 'ΓΑ̂Δ' : '∠CAD'} ＝ ${halfA11}°`}
        </text>
      </AnswerSvgWrapper>
    );

    qList.push({
      id: 11,
      title: elMode ? 'Συνδυασμός Διχοτόμου & Αθροίσματος Γωνιών' : 'Angle Bisector & Angle Sum Combined',
      prompt: elMode ? (
        <span>
          Σε τρίγωνο ΑΒΓ, <Angle>Β</Angle> ＝ <UnitBadge>{angB11}°</UnitBadge> και <Angle>Γ</Angle> ＝ <UnitBadge>{adjC11}°</UnitBadge>. Αν ΑΔ είναι διχοτόμος της <Angle>Α</Angle>, πόσο είναι η Γ<Angle>Α</Angle>Δ;
        </span>
      ) : (
        <span>
          In triangle ABC, ∠B ＝ <UnitBadge>{angB11}°</UnitBadge> and ∠C ＝ <UnitBadge>{adjC11}°</UnitBadge>. If AD bisects ∠A, what is ∠CAD?
        </span>
      ),
      type: 'mcq',
      correct: q11Correct,
      options: ensureFourUniqueOptions(q11Correct, () => q11Distractors[randInt(0, q11Distractors.length - 1)]),
      tableData: [
        {
          label: elMode ? 'Γωνία Α' : 'Angle ∠A',
          details: `180° － (${angB11}° ＋ ${adjC11}°) ＝ ${angA11}°`,
        },
        {
          label: elMode ? 'Μισή γωνία (διχοτόμος)' : 'Half angle (bisector)',
          details: (
            <span className="inline-flex items-center gap-1">
              <Frac num={`${angA11}°`} den="2" small /> ＝ {halfA11}°
            </span>
          ),
        },
      ],
      explanation: elMode
        ? `Α̂ ＝ ${angA11}° ⇒ ΓΑ̂Δ ＝ ${halfA11}°.`
        : `∠A ＝ ${angA11}° ⇒ ∠CAD ＝ ${halfA11}°.`,
      svg: q11Svg,
    });

    // ========================================================================
    // Q12: Input + tableData — Περίμετρος ισοσκελούς με διάμεσο (αυτόνομο SVG)
    // ========================================================================
    const legAB = randInt(8, 16);
    const halfBaseBM = randInt(4, 9);
    const fullBaseBC = 2 * halfBaseBM;
    const totalPerim = 2 * legAB + fullBaseBC;

    const q12Svg = (
      <AnswerSvgWrapper ariaLabel={elMode ? `Ισοσκελές τρίγωνο με πλευρές ${legAB} cm, ${legAB} cm και βάση ${fullBaseBC} cm` : `Isosceles triangle with sides ${legAB} cm, ${legAB} cm and base ${fullBaseBC} cm`}>
        <polygon points="310,22 200,136 420,136" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
        <line x1="310" y1="22" x2="310" y2="136" stroke="#fbbf24" strokeWidth="2.5" />
        <circle cx="310" cy="136" r="4.5" fill="#34d399" />
        <text x="242" y="78" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="end">{`${legAB} cm`}</text>
        <text x="378" y="78" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="start">{`${legAB} cm`}</text>
        <text x="255" y="153" fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="middle">{`${halfBaseBM} cm`}</text>
        <text x="365" y="153" fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="middle">{`${halfBaseBM} cm`}</text>
        <text x="310" y="177" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
          {`${elMode ? 'Π' : 'P'} ＝ ${legAB} ＋ ${legAB} ＋ ${fullBaseBC} ＝ ${totalPerim} cm`}
        </text>
      </AnswerSvgWrapper>
    );

    qList.push({
      id: 12,
      title: elMode ? 'Εφαρμογή: Περίμετρος Ισοσκελούς με Διάμεσο' : 'Application: Isosceles Perimeter with Median',
      prompt: elMode
        ? `Ισοσκελές τρίγωνο ΑΒΓ (ΑΒ ＝ ΑΓ) έχει ΑΒ ＝ ${unitSpanHtml(`${legAB} cm`)}. Η ΑΜ είναι διάμεσος στη ΒΓ με ΒΜ ＝ ${unitSpanHtml(`${halfBaseBM} cm`)}. Πόσα cm είναι η περίμετρος του ΑΒΓ;`
        : `Isosceles triangle ABC (AB ＝ AC) has AB ＝ ${unitSpanHtml(`${legAB} cm`)}. Median AM to BC has BM ＝ ${unitSpanHtml(`${halfBaseBM} cm`)}. What is the perimeter of ABC in cm?`,
      type: 'input',
      correct: totalPerim,
      unit: 'cm',
      tableData: [
        {
          label: elMode ? 'Βάση ΒΓ' : 'Base BC',
          details: `2 · ${halfBaseBM} ＝ ${fullBaseBC} cm`,
        },
        {
          label: elMode ? 'Περίμετρος Π' : 'Perimeter P',
          details: `${legAB} ＋ ${legAB} ＋ ${fullBaseBC} ＝ ${totalPerim} cm`,
        },
      ],
      explanation: elMode
        ? `ΒΓ ＝ ${fullBaseBC} cm ⇒ Π ＝ ${totalPerim} cm.`
        : `BC ＝ ${fullBaseBC} cm ⇒ P ＝ ${totalPerim} cm.`,
      svg: q12Svg,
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
          item: `${baseUrl}/a-gymnasiou/41-stoixeia-trigonon-ask`,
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
          '@id': `${baseUrl}/a-gymnasiou/41-stoixeia-trigonon-ask#quiz`,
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
      backUrl="/a-gymnasiou/41-stoixeia-trigonon"
      backText={t.backNav}
      showAds={true}
      actionButton={
        <Link
          href="/a-gymnasiou/41-stoixeia-trigonon"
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
                              {opt}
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

                    {q.svg}

                    <div className="p-3 sm:p-4 bg-slate-100/70 rounded-xl sm:rounded-2xl text-xs sm:text-sm text-slate-800 leading-relaxed min-w-0">
                      <div className="font-bold text-slate-900 mb-1 flex flex-wrap items-center gap-1.5">
                        <span>{t.correctAnswerTitle}</span>
                        <span className="font-mono text-emerald-700 font-bold inline-flex items-center whitespace-nowrap gap-1">
                          {typeof q.correct === 'number'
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