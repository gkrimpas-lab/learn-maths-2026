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
    const baseNum = Number(String(correct).replace(/[^0-9.-]/g, '')) || 5;
    unique.add(`${baseNum + count * 2}`);
    count++;
  }
  return shuffleArray(Array.from(unique));
};

// ============================================================================
// ΔΥΝΑΜΙΚΑ SVG ΣΧΗΜΑΤΑ ΔΙΑΝΥΣΜΑΤΩΝ ΓΙΑ ΤΙΣ ΑΝΑΛΥΤΙΚΕΣ ΛΥΣΕΙΣ
// ============================================================================
function buildVectorSvg({
  locale = 'el',
  mode = 'single',
  magU = 5,
  magV = 5,
  angleDeg = 0,
  footerText = '',
  ariaLabel = '',
}) {
  const isEn = locale === 'en';
  const safeAria =
    ariaLabel ||
    (isEn
      ? 'Vector diagram illustrating magnitude, direction, and sense'
      : 'Διάγραμμα διανύσματος που απεικονίζει μέτρο, διεύθυνση και φορά');

  const buildArrowHead = (x, y, deg, color) => {
    const rad = (deg * Math.PI) / 180;
    const headLen = 10;
    const p1x = Number((x - headLen * Math.cos(rad - 0.42)).toFixed(1));
    const p1y = Number((y + headLen * Math.sin(rad - 0.42)).toFixed(1));
    const p2x = Number((x - headLen * Math.cos(rad + 0.42)).toFixed(1));
    const p2y = Number((y + headLen * Math.sin(rad + 0.42)).toFixed(1));
    return `<polygon points="${x},${y} ${p1x},${p1y} ${p2x},${p2y}" fill="${color}" />`;
  };

  if (mode === 'compare') {
    const len = 90;
    const uStart = { x: 80, y: 66 };
    const uEnd = { x: uStart.x + len, y: uStart.y };

    let vStart = { x: 140, y: 122 };
    let vEnd = { x: vStart.x + len, y: vStart.y };
    let vDeg = 0;
    let vColor = '#34d399';

    if (angleDeg === 180) {
      vStart = { x: 230, y: 122 };
      vEnd = { x: vStart.x - len, y: vStart.y };
      vDeg = 180;
      vColor = '#f59e0b';
    } else if (angleDeg !== 0) {
      const rad = (angleDeg * Math.PI) / 180;
      vStart = { x: 130, y: 138 };
      vEnd = {
        x: Number((vStart.x + len * Math.cos(rad)).toFixed(1)),
        y: Number((vStart.y - len * Math.sin(rad)).toFixed(1)),
      };
      vDeg = -angleDeg;
      vColor = '#38bdf8';
    }

    const defaultFooter =
      footerText ||
      (isEn
        ? `u (||u|| = ${magU}) & v (||v|| = ${magV})`
        : `u (||u|| = ${magU}) & v (||v|| = ${magV})`);

    return `
      <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
        <svg viewBox="0 0 360 184" role="img" aria-label="${safeAria}" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
          <line x1="${uStart.x}" y1="${uStart.y}" x2="${uEnd.x}" y2="${uEnd.y}" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" />
          ${buildArrowHead(uEnd.x, uEnd.y, 0, '#38bdf8')}
          <circle cx="${uStart.x}" cy="${uStart.y}" r="3.8" fill="#ffffff" />
          <text x="${(uStart.x + uEnd.x) / 2}" y="${uStart.y - 9}" fill="#7dd3fc" font-size="11" font-weight="bold" text-anchor="middle">u</text>

          <line x1="${vStart.x}" y1="${vStart.y}" x2="${vEnd.x}" y2="${vEnd.y}" stroke="${vColor}" stroke-width="3" stroke-linecap="round" />
          ${buildArrowHead(vEnd.x, vEnd.y, vDeg, vColor)}
          <circle cx="${vStart.x}" cy="${vStart.y}" r="3.8" fill="#ffffff" />
          <text x="${(vStart.x + vEnd.x) / 2 + 10}" y="${Math.min(vStart.y, vEnd.y) - 8}" fill="${vColor}" font-size="11" font-weight="bold" text-anchor="middle">v</text>

          <text x="180" y="176" fill="#cbd5e1" font-size="11" font-weight="bold" text-anchor="middle">${defaultFooter}</text>
        </svg>
      </div>
    `;
  }

  const lenPx = Math.max(36, Math.min(125, 32 + magU * 7));
  const rad = (angleDeg * Math.PI) / 180;
  const cx = 180;
  const cy = 92;
  const startX = Number((cx - (lenPx / 2) * Math.cos(rad)).toFixed(1));
  const startY = Number((cy + (lenPx / 2) * Math.sin(rad)).toFixed(1));
  const endX = Number((cx + (lenPx / 2) * Math.cos(rad)).toFixed(1));
  const endY = Number((cy - (lenPx / 2) * Math.sin(rad)).toFixed(1));

  const defaultFooter =
    footerText ||
    (isEn
      ? `Vector u • ||u|| = ${magU} • Angle = ${angleDeg}°`
      : `Διάνυσμα u • ||u|| = ${magU} • Κλίση = ${angleDeg}°`);

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 184" role="img" aria-label="${safeAria}" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        <line x1="40" y1="${cy}" x2="320" y2="${cy}" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="4 3" />
        <line x1="${startX}" y1="${startY}" x2="${endX}" y2="${endY}" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round" />
        ${buildArrowHead(endX, endY, -angleDeg, '#38bdf8')}
        <circle cx="${startX}" cy="${startY}" r="4" fill="#ffffff" />
        <text x="${startX}" y="${startY + 15}" fill="#cbd5e1" font-size="11" font-weight="bold" text-anchor="middle">${isEn ? 'A' : 'Α'}</text>
        <text x="${endX}" y="${endY - 9}" fill="#7dd3fc" font-size="11" font-weight="bold" text-anchor="middle">u (||u|| = ${magU})</text>
        <text x="180" y="176" fill="#cbd5e1" font-size="11" font-weight="bold" text-anchor="middle">${defaultFooter}</text>
      </svg>
    </div>
  `;
}

// ============================================================================
// ΣΥΓΚΕΝΤΡΩΤΙΚΟ ΑΝΤΙΚΕΙΜΕΝΟ I18N (el / en)
// ============================================================================
const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Διανύσματα, Χαρακτηριστικά, Ίσα & Αντίθετα | Β' Γυμνασίου",
    pageDesc:
      "12 επιλεγμένες ασκήσεις και προβλήματα σε μονόμετρα και διανυσματικά μεγέθη, χαρακτηριστικά διανύσματος, ίσα και αντίθετα διανύσματα για τη Β' Γυμνασίου.",
    navGrade: "Β' Γυμνασίου",
    theoryBtn: 'ΘΕΩΡΙΑ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Ασκήσεις: Διανύσματα',
    bannerBadge: "ΚΕΦΑΛΑΙΟ 04 • Β' ΓΥΜΝΑΣΙΟΥ • ΕΞΑΣΚΗΣΗ",
    bannerTitle: 'Διανύσματα: Μονόμετρα & Διανυσματικά Μεγέθη, Χαρακτηριστικά, Ίσα & Αντίθετα',
    bannerSubtitle:
      'Επίλυσε τις παρακάτω 12 επιλεγμένες ασκήσεις σε μονόμετρα και διανυσματικά μεγέθη, μέτρο, διεύθυνση, φορά, ίσα και αντίθετα διανύσματα. Στο τέλος πάτησε «ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ» για να δεις τη βαθμολογία σου και αναλυτικές λύσεις με σχήματα.',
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
    schemaDefaultExplanation: 'Αναλυτική επίλυση βήμα προς βήμα σύμφωνα με τη θεωρία των διανυσμάτων.',
  },
  en: {
    pageTitle: 'Exercises: Vectors, Properties, Equal & Opposite Vectors | Grade 8',
    pageDesc:
      '12 selected exercises and word problems on scalar and vector quantities, vector characteristics, equal and opposite vectors for Grade 8.',
    navGrade: 'Grade 8',
    theoryBtn: 'THEORY',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Exercises: Vectors',
    bannerBadge: 'CHAPTER 04 • 8TH GRADE • PRACTICE',
    bannerTitle: 'Vectors: Scalar & Vector Quantities, Properties, Equal & Opposite Vectors',
    bannerSubtitle:
      'Solve the 12 selected exercises on scalar and vector quantities, magnitude, direction, sense, equal and opposite vectors. Click "CHECK ANSWERS" at the end to see your score and step-by-step solutions with diagrams.',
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
    schemaDefaultExplanation: 'Step-by-step solution based on vector theory.',
  },
};

// ============================================================================
// 12 ΘΕΜΑΤΙΚΕΣ ΔΕΞΑΜΕΝΕΣ ΕΡΩΤΗΣΕΩΝ (10 ΕΚΔΟΧΕΣ ΑΝΑ ΘΕΣΗ = 120 ΕΡΩΤΗΣΕΙΣ)
// ============================================================================

// Θέση 1: Μονόμετρα vs Διανυσματικά Μεγέθη (10 MCQ)
const POOL_1_SCALAR_VS_VECTOR_MCQ = [
  {
    elQ: 'Ποιο από τα παρακάτω μεγέθη είναι <strong>διανυσματικό μέγεθος</strong>;',
    enQ: 'Which of the following is a <strong>vector quantity</strong>?',
    elAns: 'Η δύναμη',
    enAns: 'Force',
    elWrong: ['Η μάζα', 'Ο χρόνος', 'Η θερμοκρασία'],
    enWrong: ['Mass', 'Time', 'Temperature'],
    elExp: 'Η δύναμη χαρακτηρίζεται από μέτρο, διεύθυνση και φορά, επομένως είναι <strong>διανυσματικό μέγεθος</strong>.',
    enExp: 'Force has magnitude, direction, and sense, so it is a <strong>vector quantity</strong>.',
  },
  {
    elQ: 'Ποιο από τα παρακάτω μεγέθη είναι <strong>μονόμετρο (βαθμωτό) μέγεθος</strong>;',
    enQ: 'Which of the following is a <strong>scalar quantity</strong>?',
    elAns: 'Η μάζα',
    enAns: 'Mass',
    elWrong: ['Η μετατόπιση', 'Η ταχύτητα', 'Η δύναμη'],
    enWrong: ['Displacement', 'Velocity', 'Force'],
    elExp: 'Η μάζα προσδιορίζεται πλήρως από έναν αριθμό και μια μονάδα μέτρησης (π.χ. 5 kg), άρα είναι <strong>μονόμετρο μέγεθος</strong>.',
    enExp: 'Mass is completely determined by a number and unit (e.g., 5 kg), so it is a <strong>scalar quantity</strong>.',
  },
  {
    elQ: 'Η <strong>μετατόπιση</strong> ενός αντικειμένου από το σημείο Α στο σημείο Β είναι:',
    enQ: 'The <strong>displacement</strong> of an object from point A to point B is:',
    elAns: 'Διανυσματικό μέγεθος',
    enAns: 'A vector quantity',
    elWrong: ['Μονόμετρο μέγεθος', 'Αριθμός χωρίς μονάδα', 'Μόνο μήκος τόξου'],
    enWrong: ['A scalar quantity', 'A unitless number', 'Only an arc length'],
    elExp: 'Η μετατόπιση έχει μέτρο, διεύθυνση και φορά (από το Α προς το Β), άρα είναι <strong>διανυσματικό μέγεθος</strong>.',
    enExp: 'Displacement has magnitude, direction, and sense (from A to B), so it is a <strong>vector quantity</strong>.',
  },
  {
    elQ: 'Ο <strong>χρόνος</strong> που διαρκεί μια διαδρομή είναι:',
    enQ: 'The <strong>time</strong> elapsed during a trip is:',
    elAns: 'Μονόμετρο μέγεθος',
    enAns: 'A scalar quantity',
    elWrong: ['Διανυσματικό μέγεθος', 'Διάνυσμα με φορά', 'Δύναμη'],
    enWrong: ['A vector quantity', 'A directed vector', 'A force'],
    elExp: 'Ο χρόνος ορίζεται με αριθμό και μονάδα (π.χ. 15 s) χωρίς διεύθυνση ή φορά, επομένως είναι <strong>μονόμετρο μέγεθος</strong>.',
    enExp: 'Time is specified by a number and unit (e.g., 15 s) with no direction or sense, so it is a <strong>scalar quantity</strong>.',
  },
  {
    elQ: 'Ποια τριάδα στοιχείων χαρακτηρίζει πλήρως ένα <strong>διάνυσμα</strong>;',
    enQ: 'Which triple of properties completely characterizes a <strong>vector</strong>?',
    elAns: 'Μέτρο, διεύθυνση και φορά',
    enAns: 'Magnitude, direction, and sense',
    elWrong: ['Μήκος, εμβαδόν και περίμετρος', 'Αρχή, μέσο και γωνία', 'Μάζα, χρόνος και ταχύτητα'],
    enWrong: ['Length, area, and perimeter', 'Start, midpoint, and angle', 'Mass, time, and speed'],
    elExp: 'Κάθε διάνυσμα χαρακτηρίζεται από το <strong>μέτρο</strong> του, τη <strong>διεύθυνσή</strong> του και τη <strong>φορά</strong> του.',
    enExp: 'Every vector is characterized by its <strong>magnitude</strong>, <strong>direction</strong>, and <strong>sense</strong>.',
  },
  {
    elQ: 'Η <strong>θερμοκρασία</strong> ενός δωματίου (π.χ. 21 °C) αποτελεί παράδειγμα:',
    enQ: 'The <strong>temperature</strong> of a room (e.g., 21 °C) is an example of:',
    elAns: 'Μονόμετρου μεγέθους',
    enAns: 'A scalar quantity',
    elWrong: ['Διανυσματικού μεγέθους', 'Αντίθετου διανύσματος', 'Ίσων διανυσμάτων'],
    enWrong: ['A vector quantity', 'An opposite vector', 'Equal vectors'],
    elExp: 'Η θερμοκρασία δίνεται από έναν αριθμό και μονάδα μέτρησης (°C), άρα είναι <strong>μονόμετρο μέγεθος</strong>.',
    enExp: 'Temperature is given by a number and unit (°C), making it a <strong>scalar quantity</strong>.',
  },
  {
    elQ: 'Πότε δύο διανύσματα u και v είναι <strong>ίσα</strong> (u ＝ v);',
    enQ: 'When are two vectors u and v <strong>equal</strong> (u ＝ v)?',
    elAns: 'Όταν έχουν ίδιο μέτρο, ίδια διεύθυνση και ίδια φορά',
    enAns: 'When they have equal magnitude, same direction, and same sense',
    elWrong: [
        'Όταν έχουν μόνο το ίδιο μέτρο',
        'Όταν έχουν το ίδιο μέτρο και αντίθετη φορά',
        'Μόνο όταν ξεκινούν από το ίδιο σημείο',
      ],
    enWrong: [
        'When they only have equal magnitude',
        'When they have equal magnitude and opposite sense',
        'Only when they start at the same point',
      ],
    elExp: 'Δύο διανύσματα είναι ίσα όταν έχουν <strong>ίδιο μέτρο</strong>, <strong>ίδια διεύθυνση</strong> και <strong>ίδια φορά</strong>.',
    enExp: 'Two vectors are equal when they have <strong>equal magnitude</strong>, <strong>same direction</strong>, and <strong>same sense</strong>.',
  },
  {
    elQ: 'Πότε δύο διανύσματα u και w είναι <strong>αντίθετα</strong> (w ＝ −u);',
    enQ: 'When are two vectors u and w <strong>opposite</strong> (w ＝ −u)?',
    elAns: 'Όταν έχουν ίδιο μέτρο, ίδια διεύθυνση και αντίθετη φορά',
    enAns: 'When they have equal magnitude, same direction, and opposite sense',
    elWrong: [
        'Όταν έχουν άνισο μέτρο και ίδια φορά',
        'Όταν έχουν κάθετες διευθύνσεις',
        'Όταν έχουν διαφορετικό μέτρο και αντίθετη φορά',
      ],
    enWrong: [
        'When they have unequal magnitude and same sense',
        'When they have perpendicular directions',
        'When they have different magnitude and opposite sense',
      ],
    elExp: 'Αντίθετα διανύσματα έχουν <strong>ίδιο μέτρο</strong> και <strong>ίδια διεύθυνση</strong>, αλλά <strong>αντίθετη φορά</strong>.',
    enExp: 'Opposite vectors have <strong>equal magnitude</strong> and <strong>same direction</strong>, but <strong>opposite sense</strong>.',
  },
  {
    elQ: 'Αν τα σημεία Α και Β είναι διάφορα, ποια σχέση συνδέει τα διανύσματα <strong>AB</strong> και <strong>BA</strong>;',
    enQ: 'If A and B are distinct points, what relation connects vectors <strong>AB</strong> and <strong>BA</strong>?',
    elAns: 'Είναι αντίθετα διανύσματα (AB ＝ −BA)',
    enAns: 'They are opposite vectors (AB ＝ −BA)',
    elWrong: ['Είναι ίσα διανύσματα', 'Έχουν διαφορετική διεύθυνση', 'Έχουν άνισο μέτρο'],
    enWrong: ['They are equal vectors', 'They have different direction', 'They have unequal magnitude'],
    elExp: 'Τα διανύσματα AB και BA έχουν το ίδιο μέτρο και την ίδια διεύθυνση, αλλά αντίθετη φορά, άρα είναι <strong>αντίθετα</strong>.',
    enExp: 'Vectors AB and BA share magnitude and direction but have opposite sense, so they are <strong>opposite</strong>.',
  },
  {
    elQ: 'Ποιο από τα παρακάτω είναι πάντα <strong>μη αρνητικός αριθμός</strong> για κάθε διάνυσμα u;',
    enQ: 'Which of the following is always a <strong>non-negative number</strong> for any vector u?',
    elAns: 'Το μέτρο του διανύσματος ||u||',
    enAns: 'The magnitude of the vector ||u||',
    elWrong: ['Η φορά του διανύσματος', 'Η διεύθυνση του διανύσματος', 'Το τέλος του διανύσματος'],
    enWrong: ['The sense of the vector', 'The direction of the vector', 'The terminal point'],
    elExp: 'Το <strong>μέτρο ||u||</strong> παριστάνει το μήκος του τμήματος και είναι πάντα ≥ 0.',
    enExp: '<strong>Magnitude ||u||</strong> represents segment length and is always ≥ 0.',
  },
].map((item, idx) => (locale) => {
  const isEn = locale === 'en';
  const correct = isEn ? item.enAns : item.elAns;
  const wrong = isEn ? item.enWrong : item.elWrong;
  return {
    type: 'mcq',
    topic: isEn ? 'SCALAR & VECTOR CONCEPTS' : 'ΜΟΝΟΜΕΤΡΑ & ΔΙΑΝΥΣΜΑΤΑ',
    question: isEn ? item.enQ : item.elQ,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">${isEn ? 'Theory Note:' : 'Θεωρητικό Σημείο:'}</div><div>${isEn ? item.enExp : item.elExp}</div>${buildVectorSvg({ locale, magU: 4 + (idx % 5), angleDeg: 15, footerText: isEn ? 'Magnitude, Direction & Sense' : 'Μέτρο, Διεύθυνση & Φορά' })}</div>`,
  };
});

// Θέση 2: Μέτρο Αντίθετου Διανύσματος (10 Input)
const POOL_2_OPPOSITE_MAGNITUDE = [3, 4, 5, 6, 7, 8, 9, 10, 12, 15].map((m) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΜΕΤΡΟ ΑΝΤΙΘΕΤΟΥ ΔΙΑΝΥΣΜΑΤΟΣ' : 'OPPOSITE VECTOR MAGNITUDE',
    question:
      locale === 'el'
        ? `Ένα διάνυσμα <strong>u</strong> έχει μέτρο <strong>||u|| ＝ ${numFmt(m)}</strong>. Πόσο είναι το μέτρο του αντίθετου διανύσματος <strong>−u</strong>;`
        : `A vector <strong>u</strong> has magnitude <strong>||u|| ＝ ${numFmt(m)}</strong>. What is the magnitude of the opposite vector <strong>−u</strong>?`,
    correctAnswer: String(m),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Τα αντίθετα διανύσματα έχουν ίσο μέτρο.</div><div class="flex flex-wrap items-center gap-1.5"><span>Άρα ||−u|| ＝ ||u||</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(m)}.</strong></div>${buildVectorSvg({ locale, mode: 'compare', magU: m, magV: m, angleDeg: 180, footerText: `||u|| = ||−u|| = ${numFmt(m)}` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Opposite vectors have equal magnitude.</div><div class="flex flex-wrap items-center gap-1.5"><span>Thus ||−u|| ＝ ||u||</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(m)}.</strong></div>${buildVectorSvg({ locale, mode: 'compare', magU: m, magV: m, angleDeg: 180, footerText: `||u|| = ||−u|| = ${numFmt(m)}` })}</div>`,
  };
});

// Θέση 3: Μέτρο Ίσου Διανύσματος (10 Input)
const POOL_3_EQUAL_MAGNITUDE = [2, 4, 5, 6, 8, 9, 11, 12, 14, 16].map((m) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΜΕΤΡΟ ΙΣΟΥ ΔΙΑΝΥΣΜΑΤΟΣ' : 'EQUAL VECTOR MAGNITUDE',
    question:
      locale === 'el'
        ? `Δύο διανύσματα <strong>u</strong> και <strong>v</strong> είναι ίσα (<strong>u ＝ v</strong>). Αν το μέτρο του <strong>u</strong> είναι <strong>${numFmt(m)} cm</strong>, πόσο είναι το μέτρο του <strong>v</strong> σε cm;`
        : `Two vectors <strong>u</strong> and <strong>v</strong> are equal (<strong>u ＝ v</strong>). If the magnitude of <strong>u</strong> is <strong>${numFmt(m)} cm</strong>, what is the magnitude of <strong>v</strong> in cm?`,
    correctAnswer: String(m),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Ίσα διανύσματα (u ＝ v) ➔ ίσο μέτρο.</div><div class="flex flex-wrap items-center gap-1.5"><span>Άρα ||v|| ＝ ||u||</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(m)} cm.</strong></div>${buildVectorSvg({ locale, mode: 'compare', magU: m, magV: m, angleDeg: 0, footerText: `u = v • ||v|| = ${numFmt(m)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Equal vectors (u ＝ v) ➔ equal magnitude.</div><div class="flex flex-wrap items-center gap-1.5"><span>Thus ||v|| ＝ ||u||</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(m)} cm.</strong></div>${buildVectorSvg({ locale, mode: 'compare', magU: m, magV: m, angleDeg: 0, footerText: `u = v • ||v|| = ${numFmt(m)} cm` })}</div>`,
  };
});

// Θέση 4: Αναγνώριση Σχέσης Δύο Διανυσμάτων από Χαρακτηριστικά (10 MCQ)
const CASES_4 = [
  { rel: 'equal', magSame: true, dirSame: true, senseSame: true },
  { rel: 'opposite', magSame: true, dirSame: true, senseSame: false },
  { rel: 'neither', magSame: false, dirSame: true, senseSame: true },
  { rel: 'neither', magSame: true, dirSame: false, senseSame: true },
  { rel: 'equal', magSame: true, dirSame: true, senseSame: true },
  { rel: 'opposite', magSame: true, dirSame: true, senseSame: false },
  { rel: 'neither', magSame: false, dirSame: false, senseSame: false },
  { rel: 'neither', magSame: false, dirSame: true, senseSame: false },
  { rel: 'equal', magSame: true, dirSame: true, senseSame: true },
  { rel: 'opposite', magSame: true, dirSame: true, senseSame: false },
];

const POOL_4_RELATION_MCQ = CASES_4.map((c, idx) => (locale) => {
  const isEn = locale === 'en';
  const magTxt = isEn ? (c.magSame ? 'equal magnitude' : 'different magnitude') : (c.magSame ? 'ίδιο μέτρο' : 'διαφορετικό μέτρο');
  const dirTxt = isEn ? (c.dirSame ? 'same direction' : 'different direction') : (c.dirSame ? 'ίδια διεύθυνση' : 'διαφορετική διεύθυνση');
  const senseTxt = isEn ? (c.senseSame ? 'same sense' : 'opposite sense') : (c.senseSame ? 'ίδια φορά' : 'αντίθετη φορά');

  const correct = isEn
    ? c.rel === 'equal'
      ? 'Equal vectors'
      : c.rel === 'opposite'
      ? 'Opposite vectors'
      : 'Neither equal nor opposite'
    : c.rel === 'equal'
    ? 'Ίσα διανύσματα'
    : c.rel === 'opposite'
    ? 'Αντίθετα διανύσματα'
    : 'Ούτε ίσα ούτε αντίθετα';

  const wrong = isEn
    ? ['Equal vectors', 'Opposite vectors', 'Neither equal nor opposite']
    : ['Ίσα διανύσματα', 'Αντίθετα διανύσματα', 'Ούτε ίσα ούτε αντίθετα'];

  const svgAngle = c.rel === 'equal' ? 0 : c.rel === 'opposite' ? 180 : 28;

  return {
    type: 'mcq',
    topic: isEn ? 'COMPARING TWO VECTORS' : 'ΣΥΓΚΡΙΣΗ ΔΥΟ ΔΙΑΝΥΣΜΑΤΩΝ',
    question: isEn
      ? `Two vectors u and v have <strong>${magTxt}</strong>, <strong>${dirTxt}</strong>, and <strong>${senseTxt}</strong>. How are they related?`
      : `Δύο διανύσματα u και v έχουν <strong>${magTxt}</strong>, <strong>${dirTxt}</strong> και <strong>${senseTxt}</strong>. Τι σχέση έχουν μεταξύ τους;`,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">${magTxt} • ${dirTxt} • ${senseTxt}.</div><div>${isEn ? 'Conclusion:' : 'Συμπέρασμα:'} <strong>${correct}</strong>.</div>${buildVectorSvg({ locale, mode: 'compare', magU: 5 + (idx % 3), magV: c.magSame ? 5 + (idx % 3) : 8, angleDeg: svgAngle })}</div>`,
  };
});

// Θέση 5: Κλίση / Διεύθυνση Ίσου ή Αντίθετου Διανύσματος (10 Input)
const POOL_5_DIRECTION_ANGLE = [15, 20, 25, 30, 35, 40, 45, 50, 55, 60].map((deg) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΔΙΕΥΘΥΝΣΗ ΔΙΑΝΥΣΜΑΤΟΣ' : 'VECTOR DIRECTION ANGLE',
    question:
      locale === 'el'
        ? `Ένα διάνυσμα <strong>u</strong> σχηματίζει με τον οριζόντιο άξονα γωνία <strong>${numFmt(deg)}°</strong>. Πόσες μοίρες είναι η γωνία κλίσης της ευθείας φορέα ενός διανύσματος <strong>v</strong> που είναι <strong>ίσο</strong> με το <strong>u</strong>;`
        : `A vector <strong>u</strong> makes an angle of <strong>${numFmt(deg)}°</strong> with the horizontal axis. What is the direction angle (in degrees) of a vector <strong>v</strong> that is <strong>equal</strong> to <strong>u</strong>?`,
    correctAnswer: String(deg),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Ίσα διανύσματα ➔ ίδια διεύθυνση.</div><div class="flex flex-wrap items-center gap-1.5"><span>Άρα η γωνία διεύθυνσης είναι</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(deg)}°.</strong></div>${buildVectorSvg({ locale, magU: 5, angleDeg: deg, footerText: `u & v • Κλίση = ${numFmt(deg)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Equal vectors ➔ same direction.</div><div class="flex flex-wrap items-center gap-1.5"><span>Thus the direction angle is</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(deg)}°.</strong></div>${buildVectorSvg({ locale, magU: 5, angleDeg: deg, footerText: `u & v • Angle = ${numFmt(deg)}°` })}</div>`,
  };
});

// Θέση 6: Εύρεση Αντίθετου Διανύσματος (AB -> BA) (10 MCQ)
const PAIRS_6 = [
  ['AB', 'BA'],
  ['CD', 'DC'],
  ['EF', 'FE'],
  ['KL', 'LK'],
  ['MN', 'NM'],
  ['PQ', 'QP'],
  ['RS', 'SR'],
  ['TU', 'UT'],
  ['XY', 'YX'],
  ['OA', 'AO'],
];

const POOL_6_OPPOSITE_SYMBOL_MCQ = PAIRS_6.map(([first, second]) => (locale) => {
  const isEn = locale === 'en';
  const wrong = [first, `${first} + ${second}`, `2${first}`, '0'];
  return {
    type: 'mcq',
    topic: isEn ? 'OPPOSITE VECTOR AB / BA' : 'ΑΝΤΙΘΕΤΟ ΔΙΑΝΥΣΜΑ',
    question: isEn
      ? `If <strong>${first}</strong> is a non-zero vector, which vector is <strong>opposite</strong> to <strong>${first}</strong>?`
      : `Αν το <strong>${first}</strong> είναι μη μηδενικό διάνυσμα, ποιο διάνυσμα είναι <strong>αντίθετο</strong> του <strong>${first}</strong>;`,
    options: makeUniqueOptions(second, wrong),
    correctAnswer: second,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">${first} ＝ −${second}.</div><div>${isEn ? `Reversing initial and terminal points gives opposite vector <strong>${second}</strong>.` : `Αλλάζοντας αρχή και τέλος προκύπτει το αντίθετο διάνυσμα <strong>${second}</strong>.`}</div>${buildVectorSvg({ locale, mode: 'compare', magU: 6, magV: 6, angleDeg: 180, footerText: `${first} & ${second} (${isEn ? 'opposite sense' : 'αντίθετη φορά'})` })}</div>`,
  };
});

// Θέση 7: Άθροισμα Μέτρων Δύο Ίσων Διανυσμάτων (10 Input)
const POOL_7_SUM_EQUAL_MAGS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map((m) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const sum = 2 * m;
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΑΘΡΟΙΣΜΑ ΜΕΤΡΩΝ' : 'SUM OF MAGNITUDES',
    question:
      locale === 'el'
        ? `Δύο ίσα διανύσματα <strong>u</strong> και <strong>v</strong> έχουν το καθένα μέτρο <strong>${numFmt(m)}</strong>. Πόσο είναι το άθροισμα των μέτρων τους <strong>||u|| ＋ ||v||</strong>;`
        : `Two equal vectors <strong>u</strong> and <strong>v</strong> each have magnitude <strong>${numFmt(m)}</strong>. What is the sum of their magnitudes <strong>||u|| ＋ ||v||</strong>?`,
    correctAnswer: String(sum),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">||u|| ＝ ${numFmt(m)} και ||v|| ＝ ${numFmt(m)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>||u|| ＋ ||v|| ＝ ${numFmt(m)} ＋ ${numFmt(m)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(sum)}.</strong></div>${buildVectorSvg({ locale, mode: 'compare', magU: m, magV: m, angleDeg: 0, footerText: `${numFmt(m)} + ${numFmt(m)} = ${numFmt(sum)}` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">||u|| ＝ ${numFmt(m)} and ||v|| ＝ ${numFmt(m)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>||u|| ＋ ||v|| ＝ ${numFmt(m)} ＋ ${numFmt(m)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(sum)}.</strong></div>${buildVectorSvg({ locale, mode: 'compare', magU: m, magV: m, angleDeg: 0, footerText: `${numFmt(m)} + ${numFmt(m)} = ${numFmt(sum)}` })}</div>`,
  };
});

// Θέση 8: Διαφορά Μέτρων Δύο Αντίθετων Διανυσμάτων (10 Input)
const POOL_8_DIFF_OPPOSITE_MAGS = [3, 5, 6, 7, 8, 9, 10, 12, 14, 15].map((m) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΔΙΑΦΟΡΑ ΜΕΤΡΩΝ ΑΝΤΙΘΕΤΩΝ' : 'MAGNITUDE DIFFERENCE',
    question:
      locale === 'el'
        ? `Αν τα διανύσματα <strong>u</strong> και <strong>v</strong> είναι αντίθετα και το μέτρο του καθενός είναι <strong>${numFmt(m)}</strong>, πόσο ισούται η διαφορά των μέτρων τους <strong>||u|| － ||v||</strong>;`
        : `If vectors <strong>u</strong> and <strong>v</strong> are opposite and each has magnitude <strong>${numFmt(m)}</strong>, what is the difference of their magnitudes <strong>||u|| － ||v||</strong>?`,
    correctAnswer: '0',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">||u|| ＝ ${numFmt(m)} και ||v|| ＝ ${numFmt(m)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>||u|| － ||v|| ＝ ${numFmt(m)} － ${numFmt(m)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ 0.</strong></div>${buildVectorSvg({ locale, mode: 'compare', magU: m, magV: m, angleDeg: 180, footerText: `${numFmt(m)} − ${numFmt(m)} = 0` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">||u|| ＝ ${numFmt(m)} and ||v|| ＝ ${numFmt(m)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>||u|| － ||v|| ＝ ${numFmt(m)} － ${numFmt(m)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ 0.</strong></div>${buildVectorSvg({ locale, mode: 'compare', magU: m, magV: m, angleDeg: 180, footerText: `${numFmt(m)} − ${numFmt(m)} = 0` })}</div>`,
  };
});

// Θέση 9: Συνθήκη Ισότητας Διανυσμάτων (10 MCQ)
const POOL_9_EQUALITY_CONDITION_MCQ = Array.from({ length: 10 }, (_, idx) => (locale) => {
  const isEn = locale === 'en';
  const k = 2 + idx;
  const correct = isEn
    ? 'Same magnitude, same direction, and same sense'
    : 'Ίδιο μέτρο, ίδια διεύθυνση και ίδια φορά';
  const wrong = isEn
    ? [
        'Only same magnitude',
        'Same magnitude and opposite sense',
        'Different direction and same sense',
      ]
    : [
        'Μόνο ίδιο μέτρο',
        'Ίδιο μέτρο και αντίθετη φορά',
        'Διαφορετική διεύθυνση και ίδια φορά',
      ];
  return {
    type: 'mcq',
    topic: isEn ? 'VECTOR EQUALITY RULE' : 'ΚΑΝΟΝΑΣ ΙΣΟΤΗΤΑΣ',
    question: isEn
      ? `For two vectors <strong>u</strong> and <strong>v</strong> (each of length ${k} units) to satisfy <strong>u ＝ v</strong>, what must hold?`
      : `Για να ισχύει <strong>u ＝ v</strong> ανάμεσα σε δύο διανύσματα <strong>u</strong> και <strong>v</strong> (μήκους ${k} μονάδων το καθένα), τι πρέπει να ισχύει;`,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">${isEn ? 'Vector Equality:' : 'Ισότητα Διανυσμάτων:'}</div><div><strong>${correct}</strong>.</div>${buildVectorSvg({ locale, mode: 'compare', magU: k, magV: k, angleDeg: 0 })}</div>`,
  };
});

// Θέση 10: Πρόβλημα 1 - Ευθεία Μετατόπιση σε Ορθή Γωνία (10 Input)
const TRIPLES_10 = [
  { a: 3, b: 4, c: 5 },
  { a: 6, b: 8, c: 10 },
  { a: 5, b: 12, c: 13 },
  { a: 8, b: 15, c: 17 },
  { a: 9, b: 12, c: 15 },
  { a: 12, b: 16, c: 20 },
  { a: 7, b: 24, c: 25 },
  { a: 10, b: 24, c: 26 },
  { a: 15, b: 20, c: 25 },
  { a: 18, b: 24, c: 30 },
];

const POOL_10_PROB_DISPLACEMENT = TRIPLES_10.map((t) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const sumSq = t.a * t.a + t.b * t.b;
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ • ΜΕΤΡΟ ΜΕΤΑΤΟΠΙΣΗΣ' : 'PROBLEM • DISPLACEMENT MAGNITUDE',
    question:
      locale === 'el'
        ? `Ένας δρομέας κινείται ανατολικά κατά <strong>${numFmt(t.a)} km</strong> και έπειτα βόρεια κατά <strong>${numFmt(t.b)} km</strong>. Πόσα km είναι το μέτρο του διανύσματος της ευθείας μετατόπισης από την αρχή στο τέλος;`
        : `A runner moves <strong>${numFmt(t.a)} km</strong> east and then <strong>${numFmt(t.b)} km</strong> north. How many km is the magnitude of the direct displacement vector from start to finish?`,
    correctAnswer: String(t.c),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">||d||² ＝ ${numFmt(t.a)}² ＋ ${numFmt(t.b)}² ＝ ${numFmt(sumSq)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>Άρα ||d|| ＝ √${numFmt(sumSq)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(t.c)} km.</strong></div>${buildVectorSvg({ locale, magU: t.c, angleDeg: 37, footerText: `||d|| = √${numFmt(sumSq)} = ${numFmt(t.c)} km` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">||d||² ＝ ${numFmt(t.a)}² ＋ ${numFmt(t.b)}² ＝ ${numFmt(sumSq)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>So ||d|| ＝ √${numFmt(sumSq)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(t.c)} km.</strong></div>${buildVectorSvg({ locale, magU: t.c, angleDeg: 37, footerText: `||d|| = √${numFmt(sumSq)} = ${numFmt(t.c)} km` })}</div>`,
  };
});

// Θέση 11: Πρόβλημα 2 - Αντίθετες Μετακινήσεις (10 Input)
const POOL_11_PROB_NET_STEP = Array.from({ length: 10 }, (_, idx) => (locale) => {
  const step1 = 8 + idx * 2;
  const step2 = 3 + idx;
  const net = step1 - step2;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ • ΑΝΤΙΘΕΤΕΣ ΚΙΝΗΣΕΙΣ' : 'PROBLEM • OPPOSITE MOTIONS',
    question:
      locale === 'el'
        ? `Ένα όχημα κινείται κατά μήκος ευθείας κατά <strong>${numFmt(step1)} m</strong> προς τα δεξιά και έπειτα επιστρέφει <strong>${numFmt(step2)} m</strong> προς τα αριστερά (αντίθετη φορά). Πόσα μέτρα είναι το μέτρο της τελικής μετατόπισης;`
        : `A vehicle moves along a straight line <strong>${numFmt(step1)} m</strong> to the right and then returns <strong>${numFmt(step2)} m</strong> to the left (opposite sense). What is the magnitude of its net displacement in meters?`,
    correctAnswer: String(net),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Δεξιά: ${numFmt(step1)} m • Αριστερά: ${numFmt(step2)} m.</div><div class="flex flex-wrap items-center gap-1.5"><span>Τελικό μέτρο: ${numFmt(step1)} － ${numFmt(step2)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(net)} m.</strong></div>${buildVectorSvg({ locale, magU: net, angleDeg: 0, footerText: `${numFmt(step1)} − ${numFmt(step2)} = ${numFmt(net)} m` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Right: ${numFmt(step1)} m • Left: ${numFmt(step2)} m.</div><div class="flex flex-wrap items-center gap-1.5"><span>Net magnitude: ${numFmt(step1)} － ${numFmt(step2)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(net)} m.</strong></div>${buildVectorSvg({ locale, magU: net, angleDeg: 0, footerText: `${numFmt(step1)} − ${numFmt(step2)} = ${numFmt(net)} m` })}</div>`,
  };
});

// Θέση 12: Πρόβλημα 3 - Συνδυασμός Ίσων Διανυσμάτων (10 Input)
const POOL_12_PROB_EQUAL_CHAIN = Array.from({ length: 10 }, (_, idx) => (locale) => {
  const unit = 4 + idx * 2;
  const total = 3 * unit;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ • ΙΣΑ ΔΙΑΝΥΣΜΑΤΑ' : 'PROBLEM • EQUAL VECTORS',
    question:
      locale === 'el'
        ? `Τρία ίσα διανύσματα <strong>u₁ ＝ u₂ ＝ u₃</strong> έχουν το καθένα μέτρο <strong>${numFmt(unit)} N</strong>. Πόσο είναι το άθροισμα των μέτρων τους <strong>||u₁|| ＋ ||u₂|| ＋ ||u₃||</strong> σε N;`
        : `Three equal vectors <strong>u₁ ＝ u₂ ＝ u₃</strong> each have magnitude <strong>${numFmt(unit)} N</strong>. What is the sum of their magnitudes <strong>||u₁|| ＋ ||u₂|| ＋ ||u₃||</strong> in N?`,
    correctAnswer: String(total),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Κάθε διάνυσμα έχει μέτρο ${numFmt(unit)} N.</div><div class="flex flex-wrap items-center gap-1.5"><span>Άθροισμα μέτρων: 3 · ${numFmt(unit)} N</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(total)} N.</strong></div>${buildVectorSvg({ locale, mode: 'compare', magU: unit, magV: unit, angleDeg: 0, footerText: `3 × ${numFmt(unit)} N = ${numFmt(total)} N` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Each vector has magnitude ${numFmt(unit)} N.</div><div class="flex flex-wrap items-center gap-1.5"><span>Sum of magnitudes: 3 · ${numFmt(unit)} N</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(total)} N.</strong></div>${buildVectorSvg({ locale, mode: 'compare', magU: unit, magV: unit, angleDeg: 0, footerText: `3 × ${numFmt(unit)} N = ${numFmt(total)} N` })}</div>`,
  };
});

// Συγκέντρωση των 12 δεξαμενών (10 παραλλαγές η καθεμία)
const POOLS = [
  POOL_1_SCALAR_VS_VECTOR_MCQ,
  POOL_2_OPPOSITE_MAGNITUDE,
  POOL_3_EQUAL_MAGNITUDE,
  POOL_4_RELATION_MCQ,
  POOL_5_DIRECTION_ANGLE,
  POOL_6_OPPOSITE_SYMBOL_MCQ,
  POOL_7_SUM_EQUAL_MAGS,
  POOL_8_DIFF_OPPOSITE_MAGS,
  POOL_9_EQUALITY_CONDITION_MCQ,
  POOL_10_PROB_DISPLACEMENT,
  POOL_11_PROB_NET_STEP,
  POOL_12_PROB_EQUAL_CHAIN,
];

export default function DianismataAsk() {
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
  const pageUrl = `${baseUrl}/b-gymnasiou/24-dianismata-ask`;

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
          href="/b-gymnasiou/24-dianismata"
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