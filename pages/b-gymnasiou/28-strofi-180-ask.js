import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';

// ============================================================================
// HELPER ΓΙΑ ΚΑΤΑΚΟΡΥΦΗ ΚΛΑΣΜΑΤΙΚΗ ΜΟΡΦΗ (inline-grid 3 γραμμών)
// ============================================================================
const fracHtml = (num, den, small = false) => {
  const sizeClass = small ? 'text-[0.8em]' : 'text-[0.86em]';
  return `<span class="inline-grid grid-rows-[1fr_auto_1fr] items-center justify-items-center whitespace-nowrap align-middle mx-0.5 font-mono leading-none ${sizeClass}"><span class="px-1 pb-0.5 leading-none">${num}</span><span aria-hidden="true" class="w-full h-[1.5px] bg-current my-[1px]"></span><span class="px-1 pt-0.5 leading-none">${den}</span></span>`;
};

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
// ΚΑΘΑΡΙΣΜΟΣ HTML ΓΙΑ JSON-LD SCHEMA (extractPlainText)
// ============================================================================
function extractPlainText(html) {
  if (!html) return '';
  return String(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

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
    if (opt !== undefined && opt !== null && opt !== '') {
      unique.add(String(opt));
    }
    if (unique.size === 4) break;
  }
  let count = 1;
  while (unique.size < 4) {
    const baseNum = Number(String(correct).replace(/[^0-9.-]/g, '')) || 6;
    unique.add(`${baseNum + count * 2}`);
    count++;
  }
  return shuffleArray(Array.from(unique));
};

// ============================================================================
// ΣΧΗΜΑΤΑ ΔΕΔΟΜΕΝΩΝ ΓΙΑ ΤΗΝ ΕΚΦΩΝΗΣΗ (ΧΩΡΙΣ ΑΠΟΚΑΛΥΨΗ ΤΗΣ ΑΠΑΝΤΗΣΗΣ)
// ============================================================================
function buildGivenPointCenterSvg({
  locale = 'el',
  ptLabel = 'M',
  centerLabel = 'O',
  labelText = '',
  ariaLabel = '',
}) {
  const isEn = locale === 'en';
  const safeAria =
    ariaLabel ||
    (isEn
      ? `Diagram showing point ${ptLabel} and center ${centerLabel}`
      : `Σχήμα δεδομένων με σημείο ${ptLabel} και κέντρο ${centerLabel}`);

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 128" role="img" aria-label="${safeAria}" class="w-full max-w-[340px] h-auto mx-auto block select-none font-mono">
        <line x1="90" y1="62" x2="210" y2="62" stroke="#38bdf8" stroke-width="2.4" />
        <circle cx="90" cy="62" r="4.5" fill="#38bdf8" />
        <text x="90" y="48" fill="#7dd3fc" font-size="11.5" font-weight="bold" text-anchor="middle">${ptLabel}</text>

        <circle cx="210" cy="62" r="4.8" fill="#f59e0b" />
        <text x="210" y="80" fill="#fde68a" font-size="11.5" font-weight="bold" text-anchor="middle">${centerLabel}</text>

        ${
          labelText
            ? `<text x="150" y="46" fill="#cbd5e1" font-size="10.5" font-weight="bold" text-anchor="middle">${labelText}</text>`
            : ''
        }
        <text x="180" y="114" fill="#94a3b8" font-size="10" text-anchor="middle">${
          isEn ? 'Given data only' : 'Μόνο τα δεδομένα της άσκησης'
        }</text>
      </svg>
    </div>
  `;
}

function buildGivenParallelogramSvg({
  locale = 'el',
  diagLabel = '',
  sideLabel = '',
  ariaLabel = '',
}) {
  const isEn = locale === 'en';
  const lblA = isEn ? 'A' : 'Α';
  const lblB = 'B';
  const lblC = isEn ? 'C' : 'Γ';
  const lblD = isEn ? 'D' : 'Δ';

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 144" role="img" aria-label="${
        ariaLabel || (isEn ? 'Parallelogram diagram' : 'Σχήμα παραλληλογράμμου')
      }" class="w-full max-w-[340px] h-auto mx-auto block select-none font-mono">
        <polygon points="105,36 225,36 255,104 135,104" fill="#1e1b4b" fill-opacity="0.6" stroke="#38bdf8" stroke-width="2.2" />
        <line x1="105" y1="36" x2="255" y2="104" stroke="#64748b" stroke-width="1.4" stroke-dasharray="3 3" />
        <line x1="225" y1="36" x2="135" y2="104" stroke="#64748b" stroke-width="1.4" stroke-dasharray="3 3" />
        <circle cx="180" cy="70" r="4" fill="#f59e0b" />
        <text x="180" y="61" fill="#fde68a" font-size="10.5" font-weight="bold" text-anchor="middle">O</text>

        <text x="98" y="32" fill="#7dd3fc" font-size="10.5" font-weight="bold" text-anchor="end">${lblA}</text>
        <text x="232" y="32" fill="#7dd3fc" font-size="10.5" font-weight="bold">${lblB}</text>
        <text x="262" y="110" fill="#7dd3fc" font-size="10.5" font-weight="bold">${lblC}</text>
        <text x="128" y="110" fill="#7dd3fc" font-size="10.5" font-weight="bold" text-anchor="end">${lblD}</text>

        ${
          diagLabel
            ? `<text x="180" y="128" fill="#cbd5e1" font-size="10" font-weight="bold" text-anchor="middle">${diagLabel}</text>`
            : ''
        }
        ${
          sideLabel
            ? `<text x="165" y="25" fill="#cbd5e1" font-size="10" font-weight="bold" text-anchor="middle">${sideLabel}</text>`
            : ''
        }
      </svg>
    </div>
  `;
}

function buildRegularPolygonSvg({ locale = 'el', sides = 6 }) {
  const isEn = locale === 'en';
  const cx = 180;
  const cy = 66;
  const r = 44;
  const pts = [];
  for (let i = 0; i < sides; i++) {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / sides;
    const x = Number((cx + r * Math.cos(angle)).toFixed(1));
    const y = Number((cy + r * Math.sin(angle)).toFixed(1));
    pts.push(`${x},${y}`);
  }
  const caption = isEn ? `Regular ${sides}-gon` : `Κανονικό ${sides}-γωνο`;

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 136" role="img" aria-label="${caption}" class="w-full max-w-[340px] h-auto mx-auto block select-none font-mono">
        <polygon points="${pts.join(' ')}" fill="#1e1b4b" fill-opacity="0.65" stroke="#38bdf8" stroke-width="2.2" />
        <text x="180" y="126" fill="#cbd5e1" font-size="10.5" font-weight="bold" text-anchor="middle">${caption}</text>
      </svg>
    </div>
  `;
}

// ============================================================================
// ΔΥΝΑΜΙΚΟ SVG ΣΧΗΜΑ ΛΥΣΗΣ (ΕΜΦΑΝΙΖΕΤΑΙ ΜΟΝΟ ΜΕΤΑ ΤΗΝ ΥΠΟΒΟΛΗ)
// ============================================================================
function buildSolutionSym180Svg({
  locale = 'el',
  distOM = 6,
  showShape = false,
  footerText = '',
}) {
  const isEn = locale === 'en';
  const ox = 180;
  const oy = 96;
  const span = Math.max(36, Math.min(115, Number(distOM) * 11));

  const mStart = { x: ox - span, y: oy };
  const mEnd = { x: ox + span, y: oy };

  const defaultFooter =
    footerText ||
    (isEn
      ? `180° rotation around O • OM′ = OM = ${distOM} • MM′ = ${2 * distOM}`
      : `Στροφή 180° γύρω από Ο • ΟΜ′ = ΟΜ = ${distOM} • ΜΜ′ = ${2 * distOM}`);

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 192" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        ${
          showShape
            ? `<polygon points="120,66 220,66 240,126 140,126" fill="#1e1b4b" fill-opacity="0.65" stroke="#38bdf8" stroke-width="2" />`
            : `<line x1="${mStart.x}" y1="${mStart.y}" x2="${mEnd.x}" y2="${mEnd.y}" stroke="#38bdf8" stroke-width="2.5" />`
        }
        <circle cx="${mStart.x}" cy="${mStart.y}" r="4.5" fill="#38bdf8" />
        <text x="${mStart.x}" y="${mStart.y - 9}" fill="#7dd3fc" font-size="11" font-weight="bold" text-anchor="middle">M</text>

        <circle cx="${ox}" cy="${oy}" r="4.8" fill="#f59e0b" />
        <text x="${ox}" y="${oy + 16}" fill="#fde68a" font-size="11.5" font-weight="bold" text-anchor="middle">O</text>

        <circle cx="${mEnd.x}" cy="${mEnd.y}" r="4.5" fill="#34d399" />
        <text x="${mEnd.x}" y="${mEnd.y - 9}" fill="#6ee7b7" font-size="11" font-weight="bold" text-anchor="middle">M′</text>

        <text x="180" y="182" fill="#cbd5e1" font-size="10.5" font-weight="bold" text-anchor="middle">${defaultFooter}</text>
      </svg>
    </div>
  `;
}

// ============================================================================
// ΣΥΓΚΕΝΤΡΩΤΙΚΟ ΑΝΤΙΚΕΙΜΕΝΟ I18N (el / en)
// ============================================================================
const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Στροφή κατά 180° & Σχήματα με Κέντρο Συμμετρίας | Β' Γυμνασίου",
    pageDesc:
      "12 επιλεγμένες ασκήσεις και προβλήματα στη στροφή κατά 180°, κεντρική συμμετρία, σχήματα με ή χωρίς κέντρο συμμετρίας και γεωμετρικές εφαρμογές για τη Β' Γυμνασίου.",
    navGrade: "Β' Γυμνασίου",
    theoryBtn: 'ΘΕΩΡΙΑ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Ασκήσεις: Στροφή 180° & Κέντρο Συμμετρίας',
    bannerBadge: "ΚΕΦΑΛΑΙΟ 08 • Β' ΓΥΜΝΑΣΙΟΥ • ΕΞΑΣΚΗΣΗ",
    bannerTitle: 'Στροφή κατά 180° & Κέντρο Συμμετρίας: Σχήματα με Κέντρο Συμμετρίας',
    bannerSubtitle:
      'Επίλυσε τις παρακάτω 12 επιλεγμένες ασκήσεις στη στροφή κατά 180°, τα σχήματα με κέντρο συμμετρίας και τις ιδιότητες της κεντρικής συμμετρίας. Στο τέλος πάτησε «ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ» για βαθμολογία και αναλυτικές λύσεις με σχήματα.',
    problemBadge: 'ΠΡΟΒΛΗΜΑ',
    inputPlaceholder: 'Γράψε την απάντηση...',
    btnSubmit: 'ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ',
    btnNewExercises: 'ΝΕΕΣ ΑΣΚΗΣΕΙΣ',
    btnRetry: 'ΕΠΑΝΑΛΗΨΗ',
    btnCheck: 'ΕΛΕΓΧΟΣ',
    finalScore: 'ΤΕΛΙΚΟ ΣΚΟΡ',
    progress: 'ΠΡΟΟΔΟΣ',
    successRate: 'ΕΠΙΤΥΧΙΑ',
    correctBadge: 'ΣΩΣΤΟ',
    wrongBadge: 'ΛΑΘΟΣ',
    correctAnswerLabel: 'ΣΩΣΤΗ ΑΠΑΝΤΗΣΗ:',
    schemaDefaultExplanation: 'Αναλυτική επίλυση βήμα προς βήμα στη στροφή κατά 180° και το κέντρο συμμετρίας.',
  },
  en: {
    pageTitle: 'Exercises: 180° Rotation & Figures with a Center of Symmetry | Grade 8',
    pageDesc:
      '12 selected exercises and word problems on 180° rotation, central symmetry, figures with or without a center of symmetry, and geometric applications for Grade 8.',
    navGrade: 'Grade 8',
    theoryBtn: 'THEORY',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Exercises: 180° Rotation & Center of Symmetry',
    bannerBadge: 'CHAPTER 08 • 8TH GRADE • PRACTICE',
    bannerTitle: '180° Rotation & Center of Symmetry: Figures with a Center of Symmetry',
    bannerSubtitle:
      'Solve the 12 selected exercises on 180° rotation, figures with a center of symmetry, and central symmetry properties. Click "CHECK ANSWERS" at the end to see your score and step-by-step solutions with diagrams.',
    problemBadge: 'PROBLEM',
    inputPlaceholder: 'Enter your answer...',
    btnSubmit: 'CHECK ANSWERS',
    btnNewExercises: 'NEW EXERCISES',
    btnRetry: 'RETRY',
    btnCheck: 'CHECK',
    finalScore: 'FINAL SCORE',
    progress: 'PROGRESS',
    successRate: 'SUCCESS',
    correctBadge: 'CORRECT',
    wrongBadge: 'WRONG',
    correctAnswerLabel: 'CORRECT ANSWER:',
    schemaDefaultExplanation: 'Step-by-step solution on 180° rotation and center of symmetry.',
  },
};

// ============================================================================
// 12 ΘΕΜΑΤΙΚΕΣ ΔΕΞΑΜΕΝΕΣ ΕΡΩΤΗΣΕΩΝ (10 ΑΥΤΟΝΟΜΕΣ ΕΚΔΟΧΕΣ ΑΝΑ ΘΕΣΗ)
// ============================================================================

// Θέση 1: Σχήματα με Κέντρο Συμμετρίας & Ορισμοί (10 MCQ)
const POOL_1_CENTER_SHAPES_MCQ = [
  {
    elQ: 'Ποιο από τα παρακάτω σχήματα <strong>έχει κέντρο συμμετρίας</strong>;',
    enQ: 'Which of the following figures <strong>has a center of symmetry</strong>?',
    elAns: 'Το παραλληλόγραμμο (στο σημείο τομής των διαγωνίων του)',
    enAns: 'A parallelogram (at the intersection of its diagonals)',
    elWrong: [
      'Ένα γενικό σκαληνό τρίγωνο',
      'Ένα κανονικό πεντάγωνο',
      'Ένα ισόπλευρο τρίγωνο',
    ],
    enWrong: [
      'A general scalene triangle',
      'A regular pentagon',
      'An equilateral triangle',
    ],
    elExp: 'Το <strong>παραλληλόγραμμο</strong> ταυτίζεται με τον εαυτό του μετά από στροφή κατά 180° γύρω από το σημείο τομής των διαγωνίων του.',
    enExp: 'A <strong>parallelogram</strong> maps onto itself after a 180° rotation around the intersection of its diagonals.',
    givenDiagramFn: null,
    showShape: true,
  },
  {
    elQ: 'Ποιο από τα παρακάτω σχήματα <strong>δεν έχει κέντρο συμμετρίας</strong>;',
    enQ: 'Which of the following figures <strong>does not have a center of symmetry</strong>?',
    elAns: 'Το κανονικό πεντάγωνο',
    enAns: 'A regular pentagon',
    elWrong: ['Ο κύκλος', 'Το τετράγωνο', 'Το κανονικό εξάγωνο'],
    enWrong: ['A circle', 'A square', 'A regular hexagon'],
    elExp: 'Το κανονικό πεντάγωνο έχει περιττό πλήθος πλευρών (5) και μετά από στροφή 180° δεν ταυτίζεται με την αρχική του θέση.',
    enExp: 'A regular pentagon has an odd number of sides (5) and does not map onto itself after a 180° rotation.',
    givenDiagramFn: null,
    showShape: false,
  },
  {
    elQ: 'Πού βρίσκεται το <strong>κέντρο συμμετρίας</strong> ενός ορθογωνίου ή ρόμβου;',
    enQ: 'Where is the <strong>center of symmetry</strong> of a rectangle or rhombus located?',
    elAns: 'Στο σημείο τομής των διαγωνίων του',
    enAns: 'At the intersection point of its diagonals',
    elWrong: [
      'Στη μέση της μεγαλύτερης πλευράς του',
      'Σε μια κορυφή του',
      'Δεν έχει κέντρο συμμετρίας',
    ],
    enWrong: [
      'At the midpoint of its longest side',
      'At one of its vertices',
      'It has no center of symmetry',
    ],
    elExp: 'Κάθε παραλληλόγραμμο (άρα και το ορθογώνιο, ο ρόμβος και το τετράγωνο) έχει κέντρο συμμετρίας την <strong>τομή των διαγωνίων του</strong>.',
    enExp: 'Every parallelogram (including rectangle, rhombus, and square) has its center of symmetry at the <strong>intersection of its diagonals</strong>.',
    givenDiagramFn: null,
    showShape: true,
  },
  {
    elQ: 'Ποιο είναι το κέντρο συμμετρίας ενός <strong>κύκλου</strong>;',
    enQ: 'What is the center of symmetry of a <strong>circle</strong>?',
    elAns: 'Το κέντρο του κύκλου',
    enAns: 'The center of the circle',
    elWrong: [
      'Κάθε σημείο της περιφέρειάς του',
      'Δεν έχει κέντρο συμμετρίας',
      'Το άκρο μιας ακτίνας του',
    ],
    enWrong: [
      'Every point on its circumference',
      'It has no center of symmetry',
      'An endpoint of a radius',
    ],
    elExp: 'Μια στροφή κατά 180° γύρω από το κέντρο του κύκλου φέρνει κάθε σημείο του κύκλου στο διαμετρικά απέναντί του σημείο.',
    enExp: 'A 180° rotation around the center of a circle maps each point to its diametrically opposite point.',
    givenDiagramFn: null,
    showShape: false,
  },
  {
    elQ: 'Πότε ένα σχήμα έχει <strong>κέντρο συμμετρίας</strong> το σημείο Ο;',
    enQ: 'When does a figure have a <strong>center of symmetry</strong> at point O?',
    elAns: 'Όταν με στροφή κατά 180° γύρω από το Ο ταυτίζεται με τον εαυτό του',
    enAns: 'When a 180° rotation around O maps the figure onto itself',
    elWrong: [
      'Όταν έχει τουλάχιστον μία ορθή γωνία',
      'Όταν έχει 3 πλευρές',
      'Όταν μετακινείται παράλληλα κατά u',
    ],
    enWrong: [
      'When it has at least one right angle',
      'When it has 3 sides',
      'When it translates by vector u',
    ],
    elExp: 'Το Ο είναι κέντρο συμμετρίας αν η στροφή κατά <strong>180°</strong> γύρω από το Ο φέρνει το σχήμα στην ίδια θέση που κατείχε αρχικά.',
    enExp: 'O is a center of symmetry if a <strong>180°</strong> rotation around O maps the figure onto itself.',
    givenDiagramFn: null,
    showShape: true,
  },
].concat(
  [6, 5, 8, 7, 10].map((sides) => {
    const isEven = sides % 2 === 0;
    return {
      elQ: `Ένα κανονικό <strong>${sides}-γωνο</strong> έχει κέντρο συμμετρίας;`,
      enQ: `Does a regular <strong>${sides}-gon</strong> have a center of symmetry?`,
      elAns: isEven
        ? 'Ναι, το κέντρο του κανονικού πολυγώνου'
        : 'Όχι, δεν έχει κέντρο συμμετρίας',
      enAns: isEven
        ? 'Yes, the center of the regular polygon'
        : 'No, it does not have a center of symmetry',
      elWrong: isEven
        ? [
            'Όχι, δεν έχει κέντρο συμμετρίας',
            'Μόνο αν είναι τρίγωνο',
            'Έχει δύο κέντρα συμμετρίας',
          ]
        : [
            'Ναι, το κέντρο του κανονικού πολυγώνου',
            'Ναι, σε κάθε κορυφή του',
            'Έχει άπειρα κέντρα συμμετρίας',
          ],
      enWrong: isEven
        ? [
            'No, it does not have a center of symmetry',
            'Only if it is a triangle',
            'It has two centers of symmetry',
          ]
        : [
            'Yes, the center of the regular polygon',
            'Yes, at each vertex',
            'It has infinitely many centers',
          ],
      elExp: isEven
        ? `Το κανονικό ${sides}-γωνο έχει άρτιο αριθμό πλευρών (${sides}), άρα με στροφή 180° γύρω από το κέντρο του ταυτίζεται με τον εαυτό του.`
        : `Το κανονικό ${sides}-γωνο έχει περιττό αριθμό πλευρών (${sides}), οπότε μετά από στροφή 180° δεν ταυτίζεται με την αρχική του θέση.`,
      enExp: isEven
        ? `A regular ${sides}-gon has an even number of sides (${sides}), so a 180° rotation around its center maps it onto itself.`
        : `A regular ${sides}-gon has an odd number of sides (${sides}), so a 180° rotation does not map it onto itself.`,
      givenDiagramFn: (locale) => buildRegularPolygonSvg({ locale, sides }),
      showShape: false,
    };
  })
).map((item) => (locale) => {
  const isEn = locale === 'en';
  const correct = isEn ? item.enAns : item.elAns;
  const wrong = isEn ? item.enWrong : item.elWrong;
  const diagramHtml = item.givenDiagramFn ? item.givenDiagramFn(locale) : '';
  return {
    type: 'mcq',
    topic: isEn ? 'CENTER OF SYMMETRY SHAPES' : 'ΣΧΗΜΑΤΑ & ΚΕΝΤΡΟ ΣΥΜΜΕΤΡΙΑΣ',
    question: `${isEn ? item.enQ : item.elQ}${diagramHtml}`,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">${isEn ? 'Explanation:' : 'Επεξήγηση:'}</div><div>${isEn ? item.enExp : item.elExp}</div>${buildSolutionSym180Svg({ locale, showShape: item.showShape })}</div>`,
  };
});

// Θέση 2: Μήκος Τμήματος ΜΜ′ όταν το Ο είναι Μέσο (10 Input + Σχήμα Δεδομένων)
const POOL_2_TOTAL_MM = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map((r) => (locale) => {
  const total = 2 * r;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const givenDiagram = buildGivenPointCenterSvg({
    locale,
    ptLabel: 'M',
    centerLabel: 'O',
    labelText: `OM = ${numFmt(r)} cm`,
  });

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΜΗΚΟΣ ΤΜΗΜΑΤΟΣ ΜΜ′ (180°)' : 'SEGMENT LENGTH MM′ (180°)',
    question:
      locale === 'el'
        ? `Το σημείο Μ απέχει <strong>${numFmt(r)} cm</strong> από το κέντρο στροφής Ο. Αν το Μ′ είναι η εικόνα του Μ σε στροφή <strong>180°</strong> γύρω από το Ο, πόσα cm είναι το μήκος του τμήματος <strong>ΜΜ′</strong>;${givenDiagram}`
        : `Point M is <strong>${numFmt(r)} cm</strong> from center of rotation O. If M′ is the image of M under a <strong>180°</strong> rotation around O, what is the length of segment <strong>MM′</strong> in cm?${givenDiagram}`,
    correctAnswer: String(total),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Το Ο είναι μέσο του ΜΜ′, άρα ΟΜ ＝ ΟΜ′ ＝ ${numFmt(r)} cm.</div><div class="flex flex-wrap items-center gap-1.5"><span>ΜΜ′ ＝ 2 · ${numFmt(r)} cm</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(total)} cm.</strong></div>${buildSolutionSym180Svg({ locale, distOM: r })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">O is the midpoint of MM′, so OM ＝ OM′ ＝ ${numFmt(r)} cm.</div><div class="flex flex-wrap items-center gap-1.5"><span>MM′ ＝ 2 · ${numFmt(r)} cm</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(total)} cm.</strong></div>${buildSolutionSym180Svg({ locale, distOM: r })}</div>`,
  };
});

// Θέση 3: Απόσταση ΟΜ από το Δοθέν Μήκος ΜΜ′ (10 Input + Σχήμα Δεδομένων)
const POOL_3_HALF_MM = [4, 6, 8, 10, 12, 14, 16, 18, 20, 24].map((fullLen) => (locale) => {
  const half = fullLen / 2;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const givenDiagram = buildGivenPointCenterSvg({
    locale,
    ptLabel: 'M',
    centerLabel: 'O',
    labelText: locale === 'en' ? `180° around O • MM′ = ${numFmt(fullLen)} cm` : `Στροφή 180° • ΜΜ′ = ${numFmt(fullLen)} cm`,
  });

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΑΠΟΣΤΑΣΗ ΟΜ ΑΠΟ ΜΜ′' : 'DISTANCE OM FROM MM′',
    question:
      locale === 'el'
        ? `Σε στροφή κατά <strong>180°</strong> με κέντρο Ο, το ευθύγραμμο τμήμα ΜΜ′ έχει μήκος <strong>${numFmt(fullLen)} cm</strong>. Πόσα cm απέχει το σημείο Μ από το κέντρο <strong>Ο</strong>;${givenDiagram}`
        : `Under a <strong>180°</strong> rotation centered at O, segment MM′ has length <strong>${numFmt(fullLen)} cm</strong>. How many cm is point M from center <strong>O</strong>?${givenDiagram}`,
    correctAnswer: String(half),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">ΟΜ ＝ ΟΜ′ ＝ ΜΜ′ / 2.</div><div class="flex flex-wrap items-center gap-1.5"><span>Απόσταση ΟΜ:</span>${fracHtml(numFmt(fullLen), 2, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(half)} cm.</strong></div>${buildSolutionSym180Svg({ locale, distOM: half })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">OM ＝ OM′ ＝ MM′ / 2.</div><div class="flex flex-wrap items-center gap-1.5"><span>Distance OM:</span>${fracHtml(numFmt(fullLen), 2, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(half)} cm.</strong></div>${buildSolutionSym180Svg({ locale, distOM: half })}</div>`,
  };
});

// Θέση 4: Διαγώνιος σε Παραλληλόγραμμο (10 Input + Σχήμα Δεδομένων)
const POOL_4_DIAGONAL_HALF = [6, 8, 10, 12, 14, 16, 18, 20, 22, 26].map((diag) => (locale) => {
  const halfDiag = diag / 2;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const givenDiagram = buildGivenParallelogramSvg({
    locale,
    diagLabel: locale === 'en' ? `Diagonal AC = ${numFmt(diag)} cm` : `Διαγώνιος ΑΓ = ${numFmt(diag)} cm`,
  });

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΔΙΑΓΩΝΙΟΣ & ΚΕΝΤΡΟ ΣΥΜΜΕΤΡΙΑΣ' : 'DIAGONAL & SYMMETRY CENTER',
    question:
      locale === 'el'
        ? `Στο παραλληλόγραμμο ΑΒΓΔ το σημείο Ο (τομή των διαγωνίων) είναι κέντρο συμμετρίας. Αν η διαγώνιος ΑΓ έχει μήκος <strong>${numFmt(diag)} cm</strong>, πόσα cm είναι το μήκος του τμήματος <strong>ΟΑ</strong>;${givenDiagram}`
        : `In parallelogram ABCD, point O (intersection of diagonals) is the center of symmetry. If diagonal AC is <strong>${numFmt(diag)} cm</strong> long, what is the length of segment <strong>OA</strong> in cm?${givenDiagram}`,
    correctAnswer: String(halfDiag),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Το Ο είναι το μέσο της διαγωνίου ΑΓ.</div><div class="flex flex-wrap items-center gap-1.5"><span>ΟΑ ＝</span>${fracHtml(numFmt(diag), 2, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(halfDiag)} cm.</strong></div>${buildSolutionSym180Svg({ locale, distOM: halfDiag, showShape: true })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">O is the midpoint of diagonal AC.</div><div class="flex flex-wrap items-center gap-1.5"><span>OA ＝</span>${fracHtml(numFmt(diag), 2, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(halfDiag)} cm.</strong></div>${buildSolutionSym180Svg({ locale, distOM: halfDiag, showShape: true })}</div>`,
  };
});

// Θέση 5: Γωνία Ευθύγραμμης Διάταξης ΜΟΜ′ σε Στροφή 180° (10 Input + Σχήμα Δεδομένων)
const POOL_5_STRAIGHT_ANGLE_180 = Array.from({ length: 10 }, (_, idx) => {
  const d = 3 + idx;
  return (locale) => {
    const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
    const givenDiagram = buildGivenPointCenterSvg({
      locale,
      ptLabel: 'M',
      centerLabel: 'O',
      labelText: `OM = ${numFmt(d)} cm • 180°`,
    });

    return {
      type: 'input',
      topic: locale === 'el' ? 'ΓΩΝΙΑ ΜΟΜ′ ΣΕ ΣΤΡΟΦΗ 180°' : 'ANGLE MOM′ IN 180° ROTATION',
      question:
        locale === 'el'
          ? `Ένα σημείο Μ (με ΟΜ ＝ ${numFmt(d)} cm) μεταφέρεται στο Μ′ με στροφή κατά <strong>180°</strong> γύρω από το Ο. Πόσες μοίρες είναι το μέτρο της γωνίας <strong>ΜΟΜ′</strong>;${givenDiagram}`
          : `Point M (with OM ＝ ${numFmt(d)} cm) rotates to M′ by <strong>180°</strong> around O. How many degrees is the measure of angle <strong>MOM′</strong>?${givenDiagram}`,
      correctAnswer: '180',
      solution:
        locale === 'el'
          ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Η γωνία στροφής είναι 180°.</div><div class="flex flex-wrap items-center gap-1.5"><span>Μέτρο ΜΟΜ′</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ 180°.</strong></div>${buildSolutionSym180Svg({ locale, distOM: d })}</div>`
          : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">The rotation angle is 180°.</div><div class="flex flex-wrap items-center gap-1.5"><span>Measure of MOM′</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ 180°.</strong></div>${buildSolutionSym180Svg({ locale, distOM: d })}</div>`,
    };
  };
});

// Θέση 6: Αυτόνομες Ερωτήσεις Κεντρικής Συμμετρίας (10 MCQ)
const POOL_6_RECOGNIZE_SHAPE_MCQ = [
  {
    elQ: 'Ποιο τετράπλευρο έχει οπωσδήποτε κέντρο συμμετρίας την τομή των διαγωνίων του;',
    enQ: 'Which quadrilateral always has a center of symmetry at the intersection of its diagonals?',
    elAns: 'Κάθε παραλληλόγραμμο',
    enAns: 'Every parallelogram',
    elWrong: ['Κάθε τραπέζιο', 'Κάθε γενικό τετράπλευρο', 'Κάθε τρίγωνο'],
    enWrong: ['Every trapezoid', 'Every general quadrilateral', 'Every triangle'],
  },
  {
    elQ: 'Ποιο από τα παρακάτω σχήματα έχει άπειρους άξονες συμμετρίας και <strong>ένα</strong> κέντρο συμμετρίας;',
    enQ: 'Which figure has infinitely many axes of symmetry and <strong>one</strong> center of symmetry?',
    elAns: 'Ο κύκλος',
    enAns: 'A circle',
    elWrong: ['Το ορθογώνιο', 'Το σκαληνό τρίγωνο', 'Το ευθύγραμμο τμήμα'],
    enWrong: ['A rectangle', 'A scalene triangle', 'A line segment'],
  },
  {
    elQ: 'Ποιο σχήμα έχει κέντρο συμμετρίας το μέσο του;',
    enQ: 'Which figure has a center of symmetry at its midpoint?',
    elAns: 'Κάθε ευθύγραμμο τμήμα',
    enAns: 'Every line segment',
    elWrong: ['Κάθε ημιευθεία', 'Κάθε οξεία γωνία', 'Κάθε ισόπλευρο τρίγωνο'],
    enWrong: ['Every ray', 'Every acute angle', 'Every equilateral triangle'],
  },
].concat(
  [3, 4, 5, 6, 7, 8, 9].map((d) => ({
    elQ: `Στην κεντρική συμμετρία με κέντρο Ο, το σημείο Α (με ΟΑ ＝ ${d} cm) αντιστοιχίζεται στο σημείο Α′. Τι ισχύει για τα σημεία Α, Ο και Α′;`,
    enQ: `In central symmetry with center O, point A (with OA ＝ ${d} cm) maps to point A′. What holds for points A, O, and A′?`,
    elAns: 'Είναι συνευθειακά και ΟΑ ＝ ΟΑ′',
    enAns: 'They are collinear and OA ＝ OA′',
    elWrong: [
      'Σχηματίζουν πάντα τρίγωνο με ΟΑ′ ＝ 2 · ΟΑ',
      'Απέχουν άνισα από το Ο',
      'Δεν ανήκουν στην ίδια ευθεία ποτέ',
    ],
    enWrong: [
      'Always form a triangle with OA′ ＝ 2 · OA',
      'Have unequal distances from O',
      'Never lie on the same line',
    ],
  }))
).map((item) => (locale) => {
  const isEn = locale === 'en';
  const correct = isEn ? item.enAns : item.elAns;
  const wrong = isEn ? item.enWrong : item.elWrong;
  return {
    type: 'mcq',
    topic: isEn ? 'SYMMETRY PROPERTIES' : 'ΙΔΙΟΤΗΤΕΣ ΚΕΝΤΡΙΚΗΣ ΣΥΜΜΕΤΡΙΑΣ',
    question: `${isEn ? item.enQ : item.elQ}${buildGivenPointCenterSvg({ locale, ptLabel: isEn ? 'A' : 'Α', centerLabel: 'O' })}`,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">${isEn ? 'Conclusion:' : 'Συμπέρασμα:'}</div><div><strong>${correct}</strong>.</div>${buildSolutionSym180Svg({ locale, distOM: 6 })}</div>`,
  };
});

// Θέση 7: Διατήρηση Πλευράς σε Στροφή 180° (10 Input + Σχήμα Δεδομένων)
const POOL_7_SIDE_180 = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13].map((side) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const givenDiagram = buildGivenParallelogramSvg({
    locale,
    sideLabel: locale === 'en' ? `Side AB = ${numFmt(side)} cm` : `Πλευρά ΑΒ = ${numFmt(side)} cm`,
  });

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΔΙΑΤΗΡΗΣΗ ΠΛΕΥΡΑΣ ΣΕ 180°' : 'SIDE LENGTH IN 180° ROTATION',
    question:
      locale === 'el'
        ? `Στο παραλληλόγραμμο ΑΒΓΔ η πλευρά ΑΒ έχει μήκος <strong>${numFmt(side)} cm</strong>. Πόσα cm έχει η απέναντι πλευρά <strong>ΓΔ</strong> που αντιστοιχεί στην ΑΒ με στροφή κατά 180° γύρω από το κέντρο Ο;${givenDiagram}`
        : `In parallelogram ABCD, side AB has length <strong>${numFmt(side)} cm</strong>. How many cm is opposite side <strong>CD</strong> corresponding to AB under a 180° rotation around center O?${givenDiagram}`,
    correctAnswer: String(side),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Η στροφή 180° είναι ισομετρία.</div><div class="flex flex-wrap items-center gap-1.5"><span>Άρα ΓΔ ＝ ΑΒ</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(side)} cm.</strong></div>${buildSolutionSym180Svg({ locale, distOM: side, showShape: true })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">A 180° rotation is an isometry.</div><div class="flex flex-wrap items-center gap-1.5"><span>Thus CD ＝ AB</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(side)} cm.</strong></div>${buildSolutionSym180Svg({ locale, distOM: side, showShape: true })}</div>`,
  };
});

// Θέση 8: Διατήρηση Εμβαδού σε Στροφή 180° (10 Input + Σχήμα Δεδομένων)
const POOL_8_AREA_180 = [12, 16, 20, 24, 28, 32, 36, 40, 45, 50].map((area) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const givenDiagram = buildGivenParallelogramSvg({
    locale,
    diagLabel: locale === 'en' ? `Area = ${numFmt(area)} sq. cm • 180° around O` : `Εμβαδόν = ${numFmt(area)} τ.εκ. • Στροφή 180°`,
  });

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΔΙΑΤΗΡΗΣΗ ΕΜΒΑΔΟΥ ΣΕ 180°' : 'AREA IN 180° ROTATION',
    question:
      locale === 'el'
        ? `Ένα σχήμα με εμβαδόν <strong>${numFmt(area)} τ.εκ.</strong> περιστρέφεται κατά <strong>180°</strong> γύρω από το κέντρο συμμετρίας του Ο. Πόσα τ.εκ. είναι το εμβαδόν του σχήματος μετά τη στροφή;${givenDiagram}`
        : `A figure of area <strong>${numFmt(area)} sq. cm</strong> is rotated by <strong>180°</strong> around its center of symmetry O. What is the area of the figure after the rotation in sq. cm?${givenDiagram}`,
    correctAnswer: String(area),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Η στροφή 180° διατηρεί το εμβαδόν.</div><div class="flex flex-wrap items-center gap-1.5"><span>Εμβαδόν:</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(area)} τ.εκ.</strong></div>${buildSolutionSym180Svg({ locale, distOM: 6, showShape: true })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">A 180° rotation preserves area.</div><div class="flex flex-wrap items-center gap-1.5"><span>Area:</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(area)} sq. cm.</strong></div>${buildSolutionSym180Svg({ locale, distOM: 6, showShape: true })}</div>`,
  };
});

// Θέση 9: Πλήθος Στροφών 180° για Επιστροφή στην Αρχική Θέση (10 MCQ)
const POOL_9_EVEN_180_MCQ = Array.from({ length: 10 }, (_, idx) => {
  const k = idx + 1;
  const isEven = k % 2 === 0;
  return (locale) => {
    const isEn = locale === 'en';
    const numFmt = (v) => Number(v).toLocaleString(isEn ? 'en-US' : 'el-GR');
    const correct = isEn
      ? isEven
        ? 'Yes, it returns to its original position'
        : 'No, it is at the opposite position'
      : isEven
      ? 'Ναι, επιστρέφει στην αρχική του θέση'
      : 'Όχι, βρίσκεται στην απέναντι θέση';

    const wrong = isEn
      ? [
          'Yes, it returns to its original position',
          'No, it is at the opposite position',
          'Only if the figure is a triangle',
        ]
      : [
          'Ναι, επιστρέφει στην αρχική του θέση',
          'Όχι, βρίσκεται στην απέναντι θέση',
          'Μόνο αν το σχήμα είναι τρίγωνο',
        ];

    return {
      type: 'mcq',
      topic: isEn ? 'REPEATED 180° ROTATIONS' : 'ΔΙΑΔΟΧΙΚΕΣ ΣΤΡΟΦΕΣ 180°',
      question: `${
        isEn
          ? `A point M is rotated by 180° around O <strong>${numFmt(k)}</strong> time(s). Does it return to its starting position?`
          : `Ένα σημείο Μ περιστρέφεται κατά 180° γύρω από το Ο <strong>${numFmt(k)}</strong> φορά/φορές. Επιστρέφει στην αρχική του θέση;`
      }${buildGivenPointCenterSvg({
        locale,
        ptLabel: 'M',
        centerLabel: 'O',
        labelText: isEn ? `${numFmt(k)} × 180°` : `${numFmt(k)} × 180°`,
      })}`,
      options: makeUniqueOptions(correct, wrong),
      correctAnswer: correct,
      solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">${isEven ? `Άρτιος αριθμός (${numFmt(k)}) στροφών 180° ➔ πλήρης κύκλος.` : `Περιττός αριθμός (${numFmt(k)}) στροφών 180° ➔ απέναντι σημείο.`}</div><div><strong>${correct}</strong>.</div>${buildSolutionSym180Svg({ locale, distOM: 6 })}</div>`,
    };
  };
});

// Θέση 10: Πρόβλημα 1 - Συνολικό Μήκος Διαγωνίου από το Μισό (10 Input)
const POOL_10_PROB_FULL_DIAG = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((oa) => (locale) => {
  const ac = 2 * oa;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const givenDiagram = buildGivenParallelogramSvg({
    locale,
    diagLabel: locale === 'en' ? `OA = ${numFmt(oa)} cm` : `ΟΑ = ${numFmt(oa)} cm`,
  });

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ • ΟΛΟΚΛΗΡΗ ΔΙΑΓΩΝΙΟΣ' : 'PROBLEM • FULL DIAGONAL',
    question:
      locale === 'el'
        ? `Στο παραλληλόγραμμο ΑΒΓΔ το σημείο Ο είναι το κέντρο συμμετρίας του. Αν το τμήμα ΟΑ έχει μήκος <strong>${numFmt(oa)} cm</strong>, πόσα cm είναι το μήκος ολόκληρης της διαγωνίου <strong>ΑΓ</strong>;${givenDiagram}`
        : `In parallelogram ABCD, point O is its center of symmetry. If segment OA is <strong>${numFmt(oa)} cm</strong> long, how many cm is the entire diagonal <strong>AC</strong>?${givenDiagram}`,
    correctAnswer: String(ac),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">ΟΑ ＝ ΟΓ ＝ ${numFmt(oa)} cm και Ο είναι το μέσο του ΑΓ.</div><div class="flex flex-wrap items-center gap-1.5"><span>ΑΓ ＝ 2 · ${numFmt(oa)} cm</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(ac)} cm.</strong></div>${buildSolutionSym180Svg({ locale, distOM: oa, showShape: true })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">OA ＝ OC ＝ ${numFmt(oa)} cm and O is the midpoint of AC.</div><div class="flex flex-wrap items-center gap-1.5"><span>AC ＝ 2 · ${numFmt(oa)} cm</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(ac)} cm.</strong></div>${buildSolutionSym180Svg({ locale, distOM: oa, showShape: true })}</div>`,
  };
});

// Θέση 11: Πρόβλημα 2 - Περίμετρος Παραλληλογράμμου (10 Input)
const PAIRS_11 = [
  { a: 4, b: 6 },
  { a: 5, b: 7 },
  { a: 6, b: 8 },
  { a: 3, b: 9 },
  { a: 7, b: 9 },
  { a: 8, b: 10 },
  { a: 4, b: 8 },
  { a: 5, b: 9 },
  { a: 6, b: 10 },
  { a: 7, b: 11 },
];

const POOL_11_PROB_PARALLELOGRAM_PERIM = PAIRS_11.map(({ a, b }) => (locale) => {
  const perim = 2 * (a + b);
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const givenDiagram = buildGivenParallelogramSvg({
    locale,
    sideLabel: locale === 'en' ? `Sides: ${numFmt(a)} cm & ${numFmt(b)} cm` : `Πλευρές: ${numFmt(a)} cm & ${numFmt(b)} cm`,
  });

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ • ΠΕΡΙΜΕΤΡΟΣ ΠΑΡΑΛΛΗΛΟΓΡΑΜΜΟΥ' : 'PROBLEM • PARALLELOGRAM PERIMETER',
    question:
      locale === 'el'
        ? `Ένα παραλληλόγραμμο έχει κέντρο συμμετρίας το Ο και δύο διαδοχικές πλευρές μήκους <strong>${numFmt(a)} cm</strong> και <strong>${numFmt(b)} cm</strong>. Πόσα cm είναι η περίμετρος του παραλληλογράμμου;${givenDiagram}`
        : `A parallelogram has center of symmetry O and two consecutive sides of lengths <strong>${numFmt(a)} cm</strong> and <strong>${numFmt(b)} cm</strong>. What is the perimeter of the parallelogram in cm?${givenDiagram}`,
    correctAnswer: String(perim),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Οι απέναντι πλευρές του παραλληλογράμμου είναι ίσες.</div><div class="flex flex-wrap items-center gap-1.5"><span>Περίμετρος: 2 · (${numFmt(a)} ＋ ${numFmt(b)})</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(perim)} cm.</strong></div>${buildSolutionSym180Svg({ locale, distOM: 6, showShape: true })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Opposite sides of a parallelogram are equal.</div><div class="flex flex-wrap items-center gap-1.5"><span>Perimeter: 2 · (${numFmt(a)} ＋ ${numFmt(b)})</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(perim)} cm.</strong></div>${buildSolutionSym180Svg({ locale, distOM: 6, showShape: true })}</div>`,
  };
});

// Θέση 12: Πρόβλημα 3 - Απόσταση Δύο Συμμετρικών Σημείων σε Στροφή 180° (10 Input)
const POOL_12_PROB_SYMMETRIC_PAIR = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((d) => (locale) => {
  const full = 2 * d;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const givenDiagram = buildGivenPointCenterSvg({
    locale,
    ptLabel: locale === 'en' ? 'A' : 'Α',
    centerLabel: 'O',
    labelText: locale === 'en' ? `OA = ${numFmt(d)} cm • 180°` : `ΟΑ = ${numFmt(d)} cm • 180°`,
  });

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ • ΣΥΜΜΕΤΡΙΚΑ ΣΗΜΕΙΑ ΩΣ ΠΡΟΣ Ο' : 'PROBLEM • SYMMETRIC POINTS ACROSS O',
    question:
      locale === 'el'
        ? `Τα σημεία Α και Α′ είναι συμμετρικά ως προς το κέντρο συμμετρίας Ο και απέχουν το καθένα από το Ο κατά <strong>${numFmt(d)} cm</strong>. Πόσα cm είναι η απόσταση ανάμεσα στα σημεία <strong>Α</strong> και <strong>Α′</strong>;${givenDiagram}`
        : `Points A and A′ are symmetric with respect to center of symmetry O, each at distance <strong>${numFmt(d)} cm</strong> from O. How many cm is the distance between points <strong>A</strong> and <strong>A′</strong>?${givenDiagram}`,
    correctAnswer: String(full),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Το Ο είναι το μέσο του ΑΑ′.</div><div class="flex flex-wrap items-center gap-1.5"><span>ΑΑ′ ＝ ${numFmt(d)} ＋ ${numFmt(d)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(full)} cm.</strong></div>${buildSolutionSym180Svg({ locale, distOM: d })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">O is the midpoint of AA′.</div><div class="flex flex-wrap items-center gap-1.5"><span>AA′ ＝ ${numFmt(d)} ＋ ${numFmt(d)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(full)} cm.</strong></div>${buildSolutionSym180Svg({ locale, distOM: d })}</div>`,
  };
});

// Συγκέντρωση των 12 δεξαμενών (10 παραλλαγές η καθεμία)
const POOLS = [
  POOL_1_CENTER_SHAPES_MCQ,
  POOL_2_TOTAL_MM,
  POOL_3_HALF_MM,
  POOL_4_DIAGONAL_HALF,
  POOL_5_STRAIGHT_ANGLE_180,
  POOL_6_RECOGNIZE_SHAPE_MCQ,
  POOL_7_SIDE_180,
  POOL_8_AREA_180,
  POOL_9_EVEN_180_MCQ,
  POOL_10_PROB_FULL_DIAG,
  POOL_11_PROB_PARALLELOGRAM_PERIM,
  POOL_12_PROB_SYMMETRIC_PAIR,
];

export default function Strofi180Ask() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale] || I18N.el;

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const generateQuestions = () => {
    const selected = POOLS.map((pool, idx) => {
      const randomGen = pool[Math.floor(Math.random() * pool.length)];
      return {
        id: idx + 1,
        ...randomGen(locale),
      };
    });

    setQuestions(selected);
    setAnswers({});
    setSubmitted(false);
    setScore(0);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    generateQuestions();
  }, [locale]);

  const handleInputChange = (id, val) => {
    if (submitted) return;
    let clean = val.replace(/\./g, ',');
    clean = clean.replace(/[^0-9,]/g, '');

    const commaCount = (clean.match(/,/g) || []).length;
    if (commaCount > 1) {
      const parts = clean.split(',');
      clean = parts[0] + ',' + parts.slice(1).join('');
    }

    if (clean.length > 10) return;

    setAnswers((prev) => ({ ...prev, [id]: clean }));
  };

  const handleMCQSelect = (id, option) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [id]: option }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitted) return;

    let totalCorrect = 0;
    questions.forEach((q) => {
      const rawUser = answers[q.id] || '';
      const rawCorrect = q.correctAnswer || '';

      if (q.type === 'input') {
        const numUser = parseFloat(rawUser.replace(/\s+/g, '').replace(/,/g, '.'));
        const numCorrect = parseFloat(rawCorrect.replace(/\s+/g, '').replace(/,/g, '.'));

        if (!isNaN(numUser) && !isNaN(numCorrect)) {
          if (Math.abs(numUser - numCorrect) <= 0.05) {
            totalCorrect += 1;
          }
        }
      } else {
        const cleanUser = rawUser.trim().toUpperCase().replace(/\s+/g, '');
        const cleanCorrect = rawCorrect.trim().toUpperCase().replace(/\s+/g, '');
        if (cleanUser === cleanCorrect) {
          totalCorrect += 1;
        }
      }
    });

    setScore(totalCorrect);
    setSubmitted(true);
  };

  const answeredCount = Object.keys(answers).filter(
    (k) => answers[k] && String(answers[k]).trim() !== ''
  ).length;

  const scorePercentage = Math.round((score / 12) * 100);

  // Δυναμικό JSON-LD Schema (BreadcrumbList + Quiz)
  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/b-gymnasiou/28-strofi-180-ask`;

  const jsonLd = useMemo(() => {
    const schemaQuestions = questions.map((q) => {
      const cleanQuestionText = extractPlainText(q.question);
      const cleanCorrectText = extractPlainText(q.correctAnswer);
      const cleanExplanation =
        extractPlainText(q.solution) || t.schemaDefaultExplanation;

      const suggestedAnswers =
        q.type === 'mcq' && Array.isArray(q.options)
          ? q.options
              .filter((opt) => extractPlainText(opt) !== cleanCorrectText)
              .map((opt, idx) => ({
                '@type': 'Answer',
                position: idx + 2,
                text: extractPlainText(opt),
              }))
          : [];

      return {
        '@type': 'Question',
        name: extractPlainText(q.topic),
        text: cleanQuestionText,
        acceptedAnswer: {
          '@type': 'Answer',
          position: 1,
          text: cleanCorrectText,
          answerExplanation: {
            '@type': 'Comment',
            text: cleanExplanation,
          },
        },
        ...(suggestedAnswers.length > 0 ? { suggestedAnswer: suggestedAnswers } : {}),
      };
    });

    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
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
              item: `${baseUrl}/b-gymnasiou`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: t.breadcrumbTopic,
              item: pageUrl,
            },
          ],
        },
        {
          '@type': 'Quiz',
          name: t.pageTitle,
          description: t.pageDesc,
          url: pageUrl,
          inLanguage: locale,
          educationalLevel: t.navGrade,
          typicalAgeRange: '13-14',
          isAccessibleForFree: true,
          provider: {
            '@id': 'https://learnmaths.gr/#organization',
          },
          hasPart: schemaQuestions,
        },
      ],
    };
  }, [questions, locale, baseUrl, pageUrl, t]);

  return (
    <Layout
      title={t.pageTitle}
      description={t.pageDesc}
      backUrl="/b-gymnasiou"
      backText={t.navGrade}
      hideFooter={true}
      actionButton={
        <Link
          href="/b-gymnasiou/28-strofi-180"
          locale={locale}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-xs sm:text-sm transition-all shadow-md shrink-0"
        >
          <span>📖</span>
          <span>{toCleanUppercase(t.theoryBtn)}</span>
        </Link>
      }
    >
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Head>

      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] mx-auto px-3 sm:px-6 lg:px-12 2xl:px-16 4k:px-24 py-6 pb-32 sm:pb-36 space-y-8 overflow-x-hidden box-border">
        {/* Banner Header */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-800 text-white p-5 sm:p-10 shadow-xl border border-indigo-700/50 min-w-0">
          <div className="max-w-4xl space-y-3 min-w-0">
            <span className="inline-block px-3 py-1 rounded-full text-xs sm:text-sm font-bold tracking-wider bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 break-words [overflow-wrap:anywhere]">
              {toCleanUppercase(t.bannerBadge)}
            </span>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white break-words [overflow-wrap:anywhere]">
              {t.bannerTitle}
            </h1>
            <p className="text-sm sm:text-base text-indigo-100/90 leading-relaxed break-words [overflow-wrap:anywhere]">
              {t.bannerSubtitle}
            </p>
          </div>
        </section>

        {/* Φόρμα Ασκήσεων */}
        <form onSubmit={handleSubmit} className="space-y-6 min-w-0">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 sm:gap-6 min-w-0">
            {questions.map((q) => {
              const rawUser = answers[q.id] || '';
              const rawCorrect = q.correctAnswer || '';

              let isCorrect = false;
              if (submitted) {
                if (q.type === 'input') {
                  const numUser = parseFloat(rawUser.replace(/\s+/g, '').replace(/,/g, '.'));
                  const numCorrect = parseFloat(rawCorrect.replace(/\s+/g, '').replace(/,/g, '.'));
                  if (!isNaN(numUser) && !isNaN(numCorrect)) {
                    isCorrect = Math.abs(numUser - numCorrect) <= 0.05;
                  }
                } else {
                  isCorrect =
                    rawUser.trim().toUpperCase().replace(/\s+/g, '') ===
                    rawCorrect.trim().toUpperCase().replace(/\s+/g, '');
                }
              }

              const isProblem = q.id >= 10;

              return (
                <div
                  key={q.id}
                  className={`bg-white rounded-2xl p-4 sm:p-6 border transition-all shadow-sm flex flex-col justify-between space-y-4 min-w-0 overflow-hidden ${
                    isProblem ? 'border-amber-200 bg-amber-50/15' : 'border-slate-200'
                  } ${
                    submitted
                      ? isCorrect
                        ? 'border-emerald-400 ring-2 ring-emerald-100'
                        : 'border-rose-400 ring-2 ring-rose-100'
                      : 'hover:border-indigo-300'
                  }`}
                >
                  <div className="space-y-3 min-w-0">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-lg font-extrabold text-xs sm:text-sm shrink-0 ${
                            isProblem ? 'bg-amber-100 text-amber-900' : 'bg-indigo-50 text-indigo-700'
                          }`}
                        >
                          {q.id}
                        </span>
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
                          disabled={submitted}
                          placeholder={t.inputPlaceholder}
                          value={rawUser}
                          onChange={(e) => handleInputChange(q.id, e.target.value)}
                          className={`w-full h-11 px-4 text-base font-bold rounded-xl border transition-all outline-none font-mono ${
                            submitted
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
                              disabled={submitted}
                              onClick={() => handleMCQSelect(q.id, opt)}
                              className={`min-h-[44px] py-2.5 px-3 text-xs sm:text-sm font-bold rounded-xl border text-left flex items-center justify-between transition-all touch-manipulation active:scale-[0.98] break-words whitespace-normal leading-snug flex-1 min-w-0 ${
                                isSelected
                                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                              } ${submitted ? 'cursor-default' : ''}`}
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

                    {/* Feedback & Αναλυτική Λύση με Σχήμα SVG (Εμφάνιση ΜΟΝΟ μετά την υποβολή) */}
                    {submitted && (
                      <div
                        className={`p-4 rounded-xl text-xs sm:text-sm space-y-3 mt-3 border min-w-0 overflow-hidden ${
                          isCorrect
                            ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                            : 'bg-rose-50/80 border-rose-200 text-rose-950'
                        }`}
                      >
                        {isCorrect ? (
                          <div className="font-black flex items-center gap-1.5 text-emerald-700 text-sm sm:text-base">
                            <span>✅</span>
                            <span>{toCleanUppercase(t.correctBadge)}</span>
                          </div>
                        ) : (
                          <div className="space-y-1.5 min-w-0">
                            <div className="font-black flex items-center gap-1.5 text-rose-700 text-sm sm:text-base">
                              <span>❌</span>
                              <span>{toCleanUppercase(t.wrongBadge)}</span>
                            </div>
                            <div className="text-xs sm:text-sm font-bold text-slate-800 bg-white/90 py-1.5 px-3 rounded-lg border border-rose-200 inline-block font-mono break-words [overflow-wrap:anywhere]">
                              {toCleanUppercase(t.correctAnswerLabel)}&nbsp;&nbsp;
                              <span
                                className="text-emerald-700 font-black"
                                dangerouslySetInnerHTML={{ __html: q.correctAnswer }}
                              />
                            </div>
                          </div>
                        )}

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
            {!submitted ? (
              <button
                type="submit"
                disabled={answeredCount === 0}
                className="w-full sm:w-auto min-w-[260px] h-13 px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-sm sm:text-base rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span>🎯</span>
                <span>{toCleanUppercase(t.btnSubmit)}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={generateQuestions}
                className="w-full sm:w-auto min-w-[260px] h-13 px-8 py-3.5 bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 font-black text-sm sm:text-base rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span>🔄</span>
                <span>{toCleanUppercase(t.btnNewExercises)}</span>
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
                {submitted ? toCleanUppercase(t.finalScore) : toCleanUppercase(t.progress)}
              </div>
              <div className="text-base sm:text-xl font-black text-amber-400 font-mono">
                {submitted ? `${score} / 12` : `${answeredCount} / 12`}
              </div>
            </div>

            {submitted && (
              <div className="border-l border-slate-700 pl-3 sm:pl-6 hidden xs:block">
                <div className="text-[10px] sm:text-xs text-slate-400 font-bold uppercase tracking-wider">
                  {toCleanUppercase(t.successRate)}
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
              onClick={generateQuestions}
              className="px-3 sm:px-4 py-2 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-bold text-xs sm:text-sm rounded-xl border border-slate-700 transition flex items-center gap-1.5"
            >
              <span>🔄</span>
              <span className="hidden sm:inline">{toCleanUppercase(t.btnNewExercises)}</span>
            </button>

            {!submitted ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={answeredCount === 0}
                className="px-4 sm:px-6 py-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center gap-1.5"
              >
                <span>🎯</span>
                <span>{toCleanUppercase(t.btnCheck)}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={generateQuestions}
                className="px-4 sm:px-6 py-2 bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-md transition"
              >
                {toCleanUppercase(t.btnRetry)}
              </button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}