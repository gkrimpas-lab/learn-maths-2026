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
  const hasDegree = String(correct).includes('°');
  let count = 1;
  while (unique.size < 4) {
    const baseNum = Number(String(correct).replace(/[^0-9.-]/g, '')) || 15;
    unique.add(hasDegree ? `${baseNum + count * 10}°` : `${baseNum + count * 2}`);
    count++;
  }
  return shuffleArray(Array.from(unique));
};

// ============================================================================
// ΔΥΝΑΜΙΚΟ SVG ΣΧΗΜΑ ΣΤΡΟΦΗΣ ΓΙΑ ΤΙΣ ΑΝΑΛΥΤΙΚΕΣ ΛΥΣΕΙΣ
// ============================================================================
function buildRotationSvg({
  locale = 'el',
  angleDeg = 60,
  isClockwise = false,
  footerText = '',
  ariaLabel = '',
}) {
  const isEn = locale === 'en';
  const ox = 180;
  const oy = 96;
  const r = 48;

  const signedDeg = isClockwise ? Math.abs(Number(angleDeg)) : -Math.abs(Number(angleDeg));
  const rad = (signedDeg * Math.PI) / 180;

  const mStart = { x: ox + r, y: oy };
  const mEnd = {
    x: Number((ox + r * Math.cos(rad)).toFixed(1)),
    y: Number((oy + r * Math.sin(rad)).toFixed(1)),
  };

  const safeAria =
    ariaLabel ||
    (isEn
      ? 'Rotation diagram illustrating center O, point M, and rotated image M′'
      : 'Διάγραμμα στροφής με κέντρο Ο, σημείο Μ και εικόνα Μ′');

  const signPrefix = isClockwise ? '−' : '＋';
  const defaultFooter =
    footerText ||
    (isEn
      ? `Center O • Angle ${signPrefix}${Math.abs(Number(angleDeg))}° • OM′ = OM`
      : `Κέντρο Ο • Γωνία ${signPrefix}${Math.abs(Number(angleDeg))}° • ΟΜ′ = ΟΜ`);

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 192" role="img" aria-label="${safeAria}" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        <circle cx="${ox}" cy="${oy}" r="${r}" fill="none" stroke="#334155" stroke-width="1.5" stroke-dasharray="4 4" />
        <line x1="${ox}" y1="${oy}" x2="${mStart.x}" y2="${mStart.y}" stroke="#38bdf8" stroke-width="2.2" />
        <line x1="${ox}" y1="${oy}" x2="${mEnd.x}" y2="${mEnd.y}" stroke="#34d399" stroke-width="2.2" />

        <circle cx="${ox}" cy="${oy}" r="4.2" fill="#f59e0b" />
        <text x="${ox - 11}" y="${oy + 13}" fill="#fde68a" font-size="11" font-weight="bold">O</text>

        <circle cx="${mStart.x}" cy="${mStart.y}" r="4.5" fill="#38bdf8" />
        <text x="${mStart.x + 9}" y="${mStart.y + 4}" fill="#7dd3fc" font-size="11" font-weight="bold">M</text>

        <circle cx="${mEnd.x}" cy="${mEnd.y}" r="4.5" fill="#34d399" />
        <text x="${mEnd.x + 8}" y="${mEnd.y < 32 ? mEnd.y + 14 : mEnd.y - 7}" fill="#6ee7b7" font-size="11" font-weight="bold">M′</text>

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
    pageTitle: "Ασκήσεις: Μετασχηματισμός Στροφής, Κέντρο, Γωνία & Ισότητα Σχημάτων | Β' Γυμνασίου",
    pageDesc:
      "12 επιλεγμένες ασκήσεις και προβλήματα στον μετασχηματισμό της στροφής, εύρεση κέντρου και γωνίας περιστροφής, φορά στροφής και ισότητα σχημάτων για τη Β' Γυμνασίου.",
    navGrade: "Β' Γυμνασίου",
    theoryBtn: 'ΘΕΩΡΙΑ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Ασκήσεις: Μετασχηματισμός Στροφής',
    bannerBadge: "ΚΕΦΑΛΑΙΟ 07 • Β' ΓΥΜΝΑΣΙΟΥ • ΕΞΑΣΚΗΣΗ",
    bannerTitle: 'Μετασχηματισμός Στροφής: Κέντρο, Γωνία & Φορά Περιστροφής, Ισότητα Σχημάτων',
    bannerSubtitle:
      'Επίλυσε τις παρακάτω 12 επιλεγμένες ασκήσεις στον μετασχηματισμό της στροφής, το κέντρο Ο, τη γωνία και φορά περιστροφής και την ισότητα σχημάτων. Στο τέλος πάτησε «ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ» για βαθμολογία και αναλυτικές λύσεις με σχήματα.',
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
    schemaDefaultExplanation: 'Αναλυτική επίλυση βήμα προς βήμα σύμφωνα με τη θεωρία του μετασχηματισμού της στροφής.',
  },
  en: {
    pageTitle: 'Exercises: Rotation Transformation, Center, Angle & Congruence | Grade 8',
    pageDesc:
      '12 selected exercises and word problems on rotation transformation, finding center and angle of rotation, direction of rotation, and congruence for Grade 8.',
    navGrade: 'Grade 8',
    theoryBtn: 'THEORY',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Exercises: Rotation Transformation',
    bannerBadge: 'CHAPTER 07 • 8TH GRADE • PRACTICE',
    bannerTitle: 'Rotation Transformation: Center, Angle & Direction, Congruence',
    bannerSubtitle:
      'Solve the 12 selected exercises on rotation transformation, center O, angle and direction of rotation, and figure congruence. Click "CHECK ANSWERS" at the end to see your score and step-by-step solutions with diagrams.',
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
    schemaDefaultExplanation: 'Step-by-step solution based on rotation transformation theory.',
  },
};

// ============================================================================
// 12 ΘΕΜΑΤΙΚΕΣ ΔΕΞΑΜΕΝΕΣ ΕΡΩΤΗΣΕΩΝ (10 ΕΚΔΟΧΕΣ ΑΝΑ ΘΕΣΗ = 120 ΕΡΩΤΗΣΕΙΣ)
// ============================================================================

// Θέση 1: Θεωρητικές Έννοιες Μετασχηματισμού Στροφής (10 MCQ)
const POOL_1_ROTATION_CONCEPTS_MCQ = [
  {
    elQ: 'Ποια φορά περιστροφής θεωρείται <strong>θετική (+)</strong> στη γεωμετρία;',
    enQ: 'Which direction of rotation is considered <strong>positive (+)</strong> in geometry?',
    elAns: 'Η αριστερόστροφη φορά (αντίθετη των δεικτών του ρολογιού)',
    enAns: 'Counterclockwise direction',
    elWrong: [
      'Η δεξιόστροφη φορά (ίδια με τους δείκτες του ρολογιού)',
      'Μόνο η κατακόρυφη μετατόπιση',
      'Και οι δύο φορές είναι αρνητικές',
    ],
    enWrong: [
      'Clockwise direction',
      'Only vertical shift',
      'Both directions are negative',
    ],
    elExp: 'Η <strong>αριστερόστροφη</strong> περιστροφή (αντίθετα από τους δείκτες του ρολογιού) ορίζεται ως <strong>θετική (+)</strong>.',
    enExp: '<strong>Counterclockwise</strong> rotation is defined as <strong>positive (+)</strong>.',
    deg: 60,
    cw: false,
  },
  {
    elQ: 'Ποια φορά περιστροφής θεωρείται <strong>αρνητική (−)</strong>;',
    enQ: 'Which direction of rotation is considered <strong>negative (−)</strong>?',
    elAns: 'Η δεξιόστροφη φορά (ίδια με τους δείκτες του ρολογιού)',
    enAns: 'Clockwise direction',
    elWrong: [
      'Η αριστερόστροφη φορά',
      'Η στροφή κατά 0°',
      'Η αξονική συμμετρία',
    ],
    enWrong: [
      'Counterclockwise direction',
      'Rotation by 0°',
      'Axial symmetry',
    ],
    elExp: 'Η <strong>δεξιόστροφη</strong> περιστροφή (ίδια με τους δείκτες του ρολογιού) συμβολίζεται με <strong>αρνητικό πρόσημο (−)</strong>.',
    enExp: '<strong>Clockwise</strong> rotation is denoted with a <strong>negative sign (−)</strong>.',
    deg: 60,
    cw: true,
  },
  {
    elQ: 'Σε μια στροφή με κέντρο Ο, ποια σχέση ισχύει πάντα για ένα σημείο Μ και την εικόνα του Μ′;',
    enQ: 'In a rotation centered at O, what relation always holds for point M and its image M′?',
    elAns: 'ΟΜ′ ＝ ΟΜ (ισαπέχουν από το κέντρο στροφής Ο)',
    enAns: 'OM′ ＝ OM (equidistant from center of rotation O)',
    elWrong: [
      'ΟΜ′ ＝ 2 · ΟΜ',
      'ΜΜ′ ＝ ΟΜ πάντα',
      'Το Μ′ συμπίπτει πάντα με το Ο',
    ],
    enWrong: [
      'OM′ ＝ 2 · OM',
      'MM′ ＝ OM always',
      'M′ always coincides with O',
    ],
    elExp: 'Κάθε σημείο Μ και η εικόνα του Μ′ βρίσκονται στον ίδιο κύκλο με κέντρο το Ο, άρα <strong>ΟΜ′ ＝ ΟΜ</strong>.',
    enExp: 'Every point M and its image M′ lie on the same circle centered at O, so <strong>OM′ ＝ OM</strong>.',
    deg: 75,
    cw: false,
  },
  {
    elQ: 'Ποιο σημείο παραμένει <strong>αμετάβλητο (ακίνητο)</strong> σε μια στροφή με κέντρο Ο και γωνία 45°;',
    enQ: 'Which point remains <strong>fixed</strong> under a 45° rotation centered at O?',
    elAns: 'Το κέντρο στροφής Ο',
    enAns: 'The center of rotation O',
    elWrong: [
      'Όλα τα σημεία του επιπέδου',
      'Κανένα σημείο',
      'Μόνο οι κορυφές του τριγώνου',
    ],
    enWrong: [
      'All points in the plane',
      'No point',
      'Only triangle vertices',
    ],
    elExp: 'Το <strong>κέντρο στροφής Ο</strong> είναι το μοναδικό σταθερό σημείο της μη τετριμμένης στροφής.',
    enExp: 'The <strong>center of rotation O</strong> is the unique fixed point of a non-zero rotation.',
    deg: 45,
    cw: false,
  },
  {
    elQ: 'Είναι ο <strong>μετασχηματισμός της στροφής</strong> ισομετρία;',
    enQ: 'Is a <strong>rotation transformation</strong> an isometry?',
    elAns: 'Ναι, διατηρεί αποστάσεις, μήκη πλευρών, γωνίες και εμβαδά',
    enAns: 'Yes, it preserves distances, side lengths, angles, and areas',
    elWrong: [
      'Όχι, αλλάζει το εμβαδόν του σχήματος',
      'Μόνο όταν η γωνία είναι 180°',
      'Μόνο σε κύκλους',
    ],
    enWrong: [
      'No, it changes the figure area',
      'Only when the angle is 180°',
      'Only for circles',
    ],
    elExp: 'Η στροφή είναι <strong>ισομετρία</strong>: το στραμμένο σχήμα είναι ίσο με το αρχικό.',
    enExp: 'Rotation is an <strong>isometry</strong>: the rotated figure is congruent to the original.',
    deg: 90,
    cw: false,
  },
  {
    elQ: 'Πώς μπορούμε να βρούμε το <strong>κέντρο στροφής Ο</strong> αν γνωρίζουμε δύο ζεύγη αντίστοιχων σημείων (Α → Α′ και Β → Β′);',
    enQ: 'How can we find the <strong>center of rotation O</strong> given two pairs of corresponding points (A → A′ and B → B′)?',
    elAns: 'Ως το σημείο τομής των μεσοκαθέτων των τμημάτων ΑΑ′ και ΒΒ′',
    enAns: 'As the intersection of the perpendicular bisectors of segments AA′ and BB′',
    elWrong: [
      'Ως το μέσο του ΑΒ',
      'Προσθέτοντας τις γωνίες Α και Β',
      'Με παράλληλη μεταφορά κατά ΑΒ',
    ],
    enWrong: [
      'As the midpoint of AB',
      'By adding angles A and B',
      'By translating along AB',
    ],
    elExp: 'Επειδή ΟΑ ＝ ΟΑ′ και ΟΒ ＝ ΟΒ′, το Ο ανήκει στις <strong>μεσοκαθέτους</strong> των ΑΑ′ και ΒΒ′.',
    enExp: 'Since OA ＝ OA′ and OB ＝ OB′, O lies on the <strong>perpendicular bisectors</strong> of AA′ and BB′.',
    deg: 70,
    cw: false,
  },
  {
    elQ: 'Αν ένα τρίγωνο ΑΒΓ στραφεί γύρω από το Ο στο τρίγωνο Α′Β′Γ′, τι ισχύει για τα δύο τρίγωνα;',
    enQ: 'If triangle ABC is rotated around O to triangle A′B′C′, what holds for the two triangles?',
    elAns: 'Είναι ίσα (έχουν ίσες πλευρές, ίσες γωνίες και ίσο εμβαδόν)',
    enAns: 'They are congruent (equal sides, equal angles, and equal area)',
    elWrong: [
      'Το Α′Β′Γ′ είναι διπλάσιο από το ΑΒΓ',
      'Έχουν διαφορετική περίμετρο',
      'Είναι όμοια με λόγο 2',
    ],
    enWrong: [
      'A′B′C′ is twice as large as ABC',
      'They have different perimeters',
      'They are similar with ratio 2',
    ],
    elExp: 'Λόγω ισομετρίας, τα τρίγωνα ΑΒΓ και Α′Β′Γ′ είναι <strong>ίσα</strong>.',
    enExp: 'By isometry, triangles ABC and A′B′C′ are <strong>congruent</strong>.',
    deg: 80,
    cw: false,
  },
  {
    elQ: 'Με ποια αριστερόστροφη (+) στροφή ισοδυναμεί μια δεξιόστροφη στροφή κατά <strong>−90°</strong>;',
    enQ: 'Which counterclockwise (+) rotation is equivalent to a clockwise rotation of <strong>−90°</strong>?',
    elAns: '＋270°',
    enAns: '＋270°',
    elWrong: ['＋90°', '＋180°', '＋45°'],
    enWrong: ['＋90°', '＋180°', '＋45°'],
    elExp: 'Επειδή 360° − 90° ＝ 270°, η δεξιόστροφη στροφή −90° φέρνει το σχήμα στην ίδια θέση με την αριστερόστροφη <strong>＋270°</strong>.',
    enExp: 'Since 360° − 90° ＝ 270°, clockwise −90° lands at the same position as counterclockwise <strong>＋270°</strong>.',
    deg: 90,
    cw: true,
  },
  {
    elQ: 'Πώς ορίζεται το μέτρο της <strong>γωνίας στροφής</strong> όταν το σημείο Μ μεταφέρεται στο Μ′ γύρω από το Ο;',
    enQ: 'How is the measure of the <strong>angle of rotation</strong> defined when M rotates to M′ around O?',
    elAns: 'Είναι το μέτρο της γωνίας ΜΟΜ′',
    enAns: 'It is the measure of angle MOM′',
    elWrong: [
      'Είναι το μήκος του τμήματος ΜΜ′',
      'Είναι το εμβαδόν του κύκλου',
      'Είναι πάντα 90°',
    ],
    enWrong: [
      'It is the length of segment MM′',
      'It is the circle area',
      'It is always 90°',
    ],
    elExp: 'Η γωνία στροφής είναι η γωνία <strong>ΜΟΜ′</strong> με κορυφή το κέντρο στροφής Ο.',
    enExp: 'The angle of rotation is angle <strong>MOM′</strong> with vertex at center of rotation O.',
    deg: 65,
    cw: false,
  },
  {
    elQ: 'Αν περιστρέψουμε ένα σχήμα κατά <strong>360°</strong> γύρω από το κέντρο Ο, πού καταλήγει;',
    enQ: 'If we rotate a figure by <strong>360°</strong> around center O, where does it end up?',
    elAns: 'Επανέρχεται ακριβώς στην αρχική του θέση',
    enAns: 'It returns to its exact original position',
    elWrong: [
      'Στη συμμετρική θέση ως προς άξονα',
      'Σε απόσταση 360 cm',
      'Δεν ορίζεται στροφή 360°',
    ],
    enWrong: [
      'At its reflected position',
      'At distance 360 cm',
      'A 360° rotation is undefined',
    ],
    elExp: 'Μια πλήρης περιστροφή <strong>360°</strong> επαναφέρει κάθε σημείο στην αρχική του θέση.',
    enExp: 'A full <strong>360°</strong> rotation returns every point to its original position.',
    deg: 180,
    cw: false,
  },
].map((item) => (locale) => {
  const isEn = locale === 'en';
  const correct = isEn ? item.enAns : item.elAns;
  const wrong = isEn ? item.enWrong : item.elWrong;
  return {
    type: 'mcq',
    topic: isEn ? 'ROTATION CONCEPTS' : 'ΕΝΝΟΙΕΣ ΤΗΣ ΣΤΡΟΦΗΣ',
    question: isEn ? item.enQ : item.elQ,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">${isEn ? 'Concept Explanation:' : 'Επεξήγηση:'}</div><div>${isEn ? item.enExp : item.elExp}</div>${buildRotationSvg({ locale, angleDeg: item.deg, isClockwise: item.cw })}</div>`,
  };
});

// Θέση 2: Απόσταση Εικόνας από το Κέντρο Στροφής ΟΜ′ = ΟΜ (10 Input)
const POOL_2_DISTANCE_FROM_CENTER = [3, 4, 5, 6, 7, 8, 9, 10, 12, 15].map((dist, idx) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const deg = 30 + idx * 12;
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΑΠΟΣΤΑΣΗ ΑΠΟ ΚΕΝΤΡΟ ΣΤΡΟΦΗΣ' : 'DISTANCE FROM ROTATION CENTER',
    question:
      locale === 'el'
        ? `Ένα σημείο Μ απέχει <strong>${numFmt(dist)} cm</strong> από το κέντρο στροφής Ο. Αν το σημείο Μ′ προκύπτει από στροφή του Μ γύρω από το Ο κατά <strong>${numFmt(deg)}°</strong>, πόσα cm είναι η απόσταση <strong>ΟΜ′</strong>;`
        : `Point M is at distance <strong>${numFmt(dist)} cm</strong> from center of rotation O. If M′ is obtained by rotating M around O by <strong>${numFmt(deg)}°</strong>, what is distance <strong>OM′</strong> in cm?`,
    correctAnswer: String(dist),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Στη στροφή ισχύει ΟΜ′ ＝ ΟΜ.</div><div class="flex flex-wrap items-center gap-1.5"><span>Άρα ΟΜ′</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(dist)} cm.</strong></div>${buildRotationSvg({ locale, angleDeg: deg, footerText: `ΟΜ′ = ΟΜ = ${numFmt(dist)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Under rotation, OM′ ＝ OM.</div><div class="flex flex-wrap items-center gap-1.5"><span>Thus OM′</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(dist)} cm.</strong></div>${buildRotationSvg({ locale, angleDeg: deg, footerText: `OM′ = OM = ${numFmt(dist)} cm` })}</div>`,
  };
});

// Θέση 3: Μέτρο Γωνίας Στροφής ΜΟΜ′ (10 Input)
const POOL_3_ROTATION_ANGLE_MEASURE = [25, 35, 45, 50, 60, 75, 90, 110, 120, 135].map((deg, idx) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const isCw = idx % 2 === 1;
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΜΕΤΡΟ ΓΩΝΙΑΣ ΣΤΡΟΦΗΣ' : 'ROTATION ANGLE MEASURE',
    question:
      locale === 'el'
        ? `Ένα σημείο Α περιστρέφεται γύρω από το κέντρο Ο κατά γωνία <strong>${numFmt(deg)}°</strong> (${isCw ? 'δεξιόστροφα' : 'αριστερόστροφα'}) στη θέση Α′. Πόσες μοίρες είναι το μέτρο της γωνίας <strong>ΑΟΑ′</strong>;`
        : `Point A rotates around center O by an angle of <strong>${numFmt(deg)}°</strong> (${isCw ? 'clockwise' : 'counterclockwise'}) to position A′. How many degrees is the measure of angle <strong>AOA′</strong>?`,
    correctAnswer: String(deg),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Η γωνία ΑΟΑ′ έχει μέτρο ίσο με τη γωνία στροφής.</div><div class="flex flex-wrap items-center gap-1.5"><span>Μέτρο ΑΟΑ′:</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(deg)}°.</strong></div>${buildRotationSvg({ locale, angleDeg: deg, isClockwise: isCw, footerText: `ΑΟΑ′ = ${numFmt(deg)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Angle AOA′ equals the angle of rotation.</div><div class="flex flex-wrap items-center gap-1.5"><span>Measure of AOA′:</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(deg)}°.</strong></div>${buildRotationSvg({ locale, angleDeg: deg, isClockwise: isCw, footerText: `AOA′ = ${numFmt(deg)}°` })}</div>`,
  };
});

// Θέση 4: Ισοδύναμες Στροφές (+ / −) (10 MCQ)
const EQUIV_4 = [
  { cw: 90, ccw: 270 },
  { cw: 60, ccw: 300 },
  { cw: 120, ccw: 240 },
  { cw: 45, ccw: 315 },
  { cw: 150, ccw: 210 },
  { cw: 30, ccw: 330 },
  { cw: 135, ccw: 225 },
  { cw: 100, ccw: 260 },
  { cw: 80, ccw: 280 },
  { cw: 110, ccw: 250 },
];

const POOL_4_EQUIVALENT_ROTATION_MCQ = EQUIV_4.map(({ cw, ccw }) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const correct = `＋${numFmt(ccw)}°`;
  const wrong = [`＋${numFmt(cw)}°`, `＋${numFmt(180 - cw)}°`, `＋360°`];

  return {
    type: 'mcq',
    topic: locale === 'el' ? 'ΙΣΟΔΥΝΑΜΕΣ ΣΤΡΟΦΕΣ' : 'EQUIVALENT ROTATIONS',
    question:
      locale === 'el'
        ? `Μια δεξιόστροφη στροφή κατά <strong>−${numFmt(cw)}°</strong> γύρω από το κέντρο Ο φέρνει το σχήμα στην ίδια τελική θέση με ποια αριστερόστροφη (+) στροφή;`
        : `A clockwise rotation of <strong>−${numFmt(cw)}°</strong> around center O brings a figure to the same final position as which counterclockwise (+) rotation?`,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">360° − ${numFmt(cw)}° ＝ ${numFmt(ccw)}°.</div><div>Ισοδυναμεί με αριστερόστροφη στροφή <strong>${correct}</strong>.</div>${buildRotationSvg({ locale, angleDeg: cw, isClockwise: true, footerText: `−${numFmt(cw)}° ≡ ＋${numFmt(ccw)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">360° − ${numFmt(cw)}° ＝ ${numFmt(ccw)}°.</div><div>It is equivalent to counterclockwise rotation <strong>${correct}</strong>.</div>${buildRotationSvg({ locale, angleDeg: cw, isClockwise: true, footerText: `−${numFmt(cw)}° ≡ ＋${numFmt(ccw)}°` })}</div>`,
  };
});

// Θέση 5: Ισότητα Πλευρών Μετά από Στροφή (10 Input)
const POOL_5_SIDE_AFTER_ROTATION = [4, 5, 6, 7, 8, 9, 10, 11, 12, 14].map((side, idx) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const deg = 40 + idx * 10;
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΙΣΟΤΗΤΑ ΠΛΕΥΡΩΝ ΣΕ ΣΤΡΟΦΗ' : 'SIDE EQUALITY UNDER ROTATION',
    question:
      locale === 'el'
        ? `Στο τρίγωνο ΑΒΓ η πλευρά ΑΒ έχει μήκος <strong>${numFmt(side)} cm</strong>. Αν το τρίγωνο στραφεί κατά <strong>${numFmt(deg)}°</strong> γύρω από σημείο Ο στο τρίγωνο Α′Β′Γ′, πόσα cm είναι το μήκος της πλευράς <strong>Α′Β′</strong>;`
        : `In triangle ABC, side AB measures <strong>${numFmt(side)} cm</strong>. If the triangle is rotated by <strong>${numFmt(deg)}°</strong> around point O to triangle A′B′C′, what is the length of side <strong>A′B′</strong> in cm?`,
    correctAnswer: String(side),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Η στροφή είναι ισομετρία ➔ Α′Β′ ＝ ΑΒ.</div><div class="flex flex-wrap items-center gap-1.5"><span>Άρα Α′Β′</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(side)} cm.</strong></div>${buildRotationSvg({ locale, angleDeg: deg, footerText: `Α′Β′ = ΑΒ = ${numFmt(side)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Rotation is an isometry ➔ A′B′ ＝ AB.</div><div class="flex flex-wrap items-center gap-1.5"><span>Thus A′B′</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(side)} cm.</strong></div>${buildRotationSvg({ locale, angleDeg: deg, footerText: `A′B′ = AB = ${numFmt(side)} cm` })}</div>`,
  };
});

// Θέση 6: Ισότητα Γωνιών Σχήματος Μετά από Στροφή (10 Input)
const POOL_6_ANGLE_AFTER_ROTATION = [30, 35, 42, 48, 55, 60, 68, 75, 82, 95].map((ang, idx) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const rotDeg = 50 + idx * 10;
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΙΣΟΤΗΤΑ ΓΩΝΙΩΝ ΣΕ ΣΤΡΟΦΗ' : 'ANGLE EQUALITY UNDER ROTATION',
    question:
      locale === 'el'
        ? `Σε τρίγωνο ΑΒΓ η γωνία Α έχει μέτρο <strong>${numFmt(ang)}°</strong>. Μετά από στροφή του τριγώνου κατά <strong>${numFmt(rotDeg)}°</strong> στο Α′Β′Γ′, πόσες μοίρες είναι η γωνία <strong>Α′</strong>;`
        : `In triangle ABC, angle A measures <strong>${numFmt(ang)}°</strong>. After rotating the triangle by <strong>${numFmt(rotDeg)}°</strong> to A′B′C′, how many degrees is angle <strong>A′</strong>?`,
    correctAnswer: String(ang),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Η στροφή διατηρεί τα μέτρα των γωνιών του σχήματος.</div><div class="flex flex-wrap items-center gap-1.5"><span>Άρα Α′ ＝ Α</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(ang)}°.</strong></div>${buildRotationSvg({ locale, angleDeg: rotDeg, footerText: `Γωνία Α′ = Γωνία Α = ${numFmt(ang)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Rotation preserves angle measures of the figure.</div><div class="flex flex-wrap items-center gap-1.5"><span>Thus A′ ＝ A</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(ang)}°.</strong></div>${buildRotationSvg({ locale, angleDeg: rotDeg, footerText: `Angle A′ = Angle A = ${numFmt(ang)}°` })}</div>`,
  };
});

// Θέση 7: Εύρεση Γωνίας Στροφής σε Κανονικό Πολύγωνο (10 Input)
const POOL_7_REGULAR_POLYGON_ROTATION = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18].map((n) => (locale) => {
  const stepDeg = 360 / n;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΣΤΡΟΦΗ ΚΑΝΟΝΙΚΟΥ ΠΟΛΥΓΩΝΟΥ' : 'REGULAR POLYGON ROTATION',
    question:
      locale === 'el'
        ? `Ποια είναι η μικρότερη θετική γωνία στροφής (σε μοίρες) γύρω από το κέντρο ενός κανονικού <strong>${numFmt(n)}-γώνου</strong> ώστε κάθε κορυφή του να μεταφερθεί στην αμέσως επόμενη κορυφή;`
        : `What is the smallest positive rotation angle (in degrees) around the center of a regular <strong>${numFmt(n)}-gon</strong> that maps each vertex to its adjacent vertex?`,
    correctAnswer: String(stepDeg),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Η γωνία ισούται με την κεντρική γωνία: 360° / ${numFmt(n)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>Γωνία στροφής:</span>${fracHtml('360°', numFmt(n), true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(stepDeg)}°.</strong></div>${buildRotationSvg({ locale, angleDeg: Math.min(180, stepDeg), footerText: `360° / ${numFmt(n)} = ${numFmt(stepDeg)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">The angle equals the central angle: 360° / ${numFmt(n)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>Rotation angle:</span>${fracHtml('360°', numFmt(n), true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(stepDeg)}°.</strong></div>${buildRotationSvg({ locale, angleDeg: Math.min(180, stepDeg), footerText: `360° / ${numFmt(n)} = ${numFmt(stepDeg)}°` })}</div>`,
  };
});

// Θέση 8: Διατήρηση Εμβαδού Σχήματος Μετά από Στροφή (10 Input)
const POOL_8_AREA_AFTER_ROTATION = [14, 18, 20, 24, 28, 32, 36, 42, 48, 54].map((area, idx) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const deg = 35 + idx * 14;
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΕΜΒΑΔΟΝ ΜΕΤΑ ΑΠΟ ΣΤΡΟΦΗ' : 'AREA AFTER ROTATION',
    question:
      locale === 'el'
        ? `Ένα πολύγωνο έχει εμβαδόν <strong>${numFmt(area)} τ.εκ.</strong> και υφίσταται στροφή κατά <strong>${numFmt(deg)}°</strong> γύρω από σημείο Ο. Πόσα τ.εκ. είναι το εμβαδόν του στραμμένου πολυγώνου;`
        : `A polygon has area <strong>${numFmt(area)} sq. cm</strong> and is rotated by <strong>${numFmt(deg)}°</strong> around point O. What is the area of the rotated polygon in sq. cm?`,
    correctAnswer: String(area),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Η στροφή είναι ισομετρία ➔ διατηρείται το εμβαδόν.</div><div class="flex flex-wrap items-center gap-1.5"><span>Εμβαδόν:</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(area)} τ.εκ.</strong></div>${buildRotationSvg({ locale, angleDeg: deg, footerText: `Εμβαδόν = ${numFmt(area)} τ.εκ.` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Rotation is an isometry ➔ area is preserved.</div><div class="flex flex-wrap items-center gap-1.5"><span>Area:</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(area)} sq. cm.</strong></div>${buildRotationSvg({ locale, angleDeg: deg, footerText: `Area = ${numFmt(area)} sq. cm` })}</div>`,
  };
});

// Θέση 9: Εύρεση Κέντρου & Γωνίας από Περιγραφή (10 MCQ)
const POOL_9_FIND_CENTER_ANGLE_MCQ = [
  {
    elQ: 'Ένα τμήμα ΟΑ μήκους 5 cm περιστρέφεται γύρω από το Ο κατά 90° αριστερόστροφα στη θέση ΟΑ′. Τι τρίγωνο είναι το ΑΟΑ′;',
    enQ: 'Segment OA of length 5 cm rotates 90° counterclockwise around O to OA′. What kind of triangle is AOA′?',
    elAns: 'Ορθογώνιο ισοσκελές τρίγωνο (ΟΑ ＝ ΟΑ′ και ΑΟΑ′ ＝ 90°)',
    enAns: 'Isosceles right triangle (OA ＝ OA′ and AOA′ ＝ 90°)',
    elWrong: [
      'Ισόπλευρο τρίγωνο',
      'Αμβλυγώνιο τρίγωνο',
      'Σκαληνό τρίγωνο',
    ],
    enWrong: [
      'Equilateral triangle',
      'Obtuse triangle',
      'Scalene triangle',
    ],
    deg: 90,
    cw: false,
  },
  {
    elQ: 'Αν ΟΜ ＝ ΟΜ′ ＝ 6 cm και η γωνία ΜΟΜ′ είναι 60°, τι τρίγωνο σχηματίζουν τα σημεία Μ, Ο και Μ′;',
    enQ: 'If OM ＝ OM′ ＝ 6 cm and angle MOM′ is 60°, what kind of triangle do points M, O, and M′ form?',
    elAns: 'Ισόπλευρο τρίγωνο',
    enAns: 'Equilateral triangle',
    elWrong: [
      'Ορθογώνιο τρίγωνο',
      'Αμβλυγώνιο τρίγωνο',
      'Δεν σχηματίζουν τρίγωνο',
    ],
    enWrong: [
      'Right triangle',
      'Obtuse triangle',
      'They do not form a triangle',
    ],
    deg: 60,
    cw: false,
  },
  {
    elQ: 'Αν ένα σημείο Μ στραφεί γύρω από το Ο κατά 180° στο σημείο Μ′, πού βρίσκεται το κέντρο Ο σε σχέση με το τμήμα ΜΜ′;',
    enQ: 'If point M rotates 180° around O to point M′, where is center O relative to segment MM′?',
    elAns: 'Είναι το μέσο του ευθύγραμμου τμήματος ΜΜ′',
    enAns: 'It is the midpoint of segment MM′',
    elWrong: [
      'Βρίσκεται εκτός της ευθείας ΜΜ′',
      'Συμπίπτει με το Μ',
      'Απέχει 2 · ΜΜ′ από το Μ',
    ],
    enWrong: [
      'It lies off line MM′',
      'It coincides with M',
      'It is 2 · MM′ away from M',
    ],
    deg: 180,
    cw: false,
  },
  {
    elQ: 'Για να βρούμε το κέντρο στροφής Ο που φέρνει το τμήμα ΑΒ στο Α′Β′, ποιες ευθείες αρκεί να τέμνουμε;',
    enQ: 'To find the center of rotation O that maps segment AB to A′B′, which lines suffice to intersect?',
    elAns: 'Τις μεσοκαθέτους των τμημάτων ΑΑ′ και ΒΒ′',
    enAns: 'The perpendicular bisectors of segments AA′ and BB′',
    elWrong: [
      'Τις διαγωνίους του ΑΒ',
      'Τις ευθείες ΑΒ και Α′Β′ πάντα',
      'Τις διχοτόμους των γωνιών Α και Β',
    ],
    enWrong: [
      'The diagonals of AB',
      'Lines AB and A′B′ always',
      'The angle bisectors of A and B',
    ],
    deg: 70,
    cw: false,
  },
  {
    elQ: 'Όταν ο λεπτοδείκτης ενός ρολογιού κινείται από το 12 στο 3, ποια είναι η γωνία και η φορά περιστροφής του;',
    enQ: 'When the minute hand of a clock moves from 12 to 3, what is its angle and direction of rotation?',
    elAns: '90° δεξιόστροφα (−90°)',
    enAns: '90° clockwise (−90°)',
    elWrong: [
      '90° αριστερόστροφα (＋90°)',
      '180° δεξιόστροφα',
      '60° δεξιόστροφα',
    ],
    enWrong: [
      '90° counterclockwise (＋90°)',
      '180° clockwise',
      '60° clockwise',
    ],
    deg: 90,
    cw: true,
  },
].concat(
  Array.from({ length: 5 }, (_, k) => {
    const mins = (k + 1) * 5;
    const deg = mins * 6;
    return {
      elQ: `Ο λεπτοδείκτης ενός ρολογιού προχωρά κατά <strong>${mins} λεπτά</strong>. Πόσες μοίρες περιστρέφεται (δεξιόστροφα);`,
      enQ: `The minute hand of a clock advances by <strong>${mins} minutes</strong>. How many degrees does it rotate (clockwise)?`,
      elAns: `${deg}°`,
      enAns: `${deg}°`,
      elWrong: [`${deg + 15}°`, `${Math.max(5, deg - 15)}°`, `${mins}°`],
      enWrong: [`${deg + 15}°`, `${Math.max(5, deg - 15)}°`, `${mins}°`],
      deg,
      cw: true,
    };
  })
).map((item) => (locale) => {
  const isEn = locale === 'en';
  const correct = isEn ? item.enAns : item.elAns;
  const wrong = isEn ? item.enWrong : item.elWrong;
  return {
    type: 'mcq',
    topic: isEn ? 'CENTER & ANGLE OF ROTATION' : 'ΚΕΝΤΡΟ & ΓΩΝΙΑ ΣΤΡΟΦΗΣ',
    question: isEn ? item.enQ : item.elQ,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">${isEn ? 'Conclusion:' : 'Συμπέρασμα:'}</div><div><strong>${correct}</strong>.</div>${buildRotationSvg({ locale, angleDeg: item.deg, isClockwise: item.cw })}</div>`,
  };
});

// Θέση 10: Πρόβλημα 1 - Δύο Διαδοχικές Στροφές γύρω από το Ίδιο Κέντρο Ο (10 Input)
const POOL_10_PROB_TWO_ROTATIONS = Array.from({ length: 10 }, (_, idx) => (locale) => {
  const r1 = 25 + idx * 5;
  const r2 = 30 + (idx % 4) * 10;
  const total = r1 + r2;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ • ΔΙΑΔΟΧΙΚΕΣ ΣΤΡΟΦΕΣ' : 'PROBLEM • SUCCESSIVE ROTATIONS',
    question:
      locale === 'el'
        ? `Ένα σχήμα περιστρέφεται γύρω από το κέντρο Ο αριστερόστροφα κατά <strong>${numFmt(r1)}°</strong> και στη συνέχεια αριστερόστροφα κατά <strong>${numFmt(r2)}°</strong>. Πόσες μοίρες είναι η συνολική γωνία στροφής;`
        : `A figure rotates counterclockwise around center O by <strong>${numFmt(r1)}°</strong> and then counterclockwise by <strong>${numFmt(r2)}°</strong>. What is the total angle of rotation in degrees?`,
    correctAnswer: String(total),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Ίδιο κέντρο Ο και ίδια φορά ➔ αθροίζονται οι γωνίες.</div><div class="flex flex-wrap items-center gap-1.5"><span>Συνολική γωνία: ${numFmt(r1)}° ＋ ${numFmt(r2)}°</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(total)}°.</strong></div>${buildRotationSvg({ locale, angleDeg: Math.min(180, total), footerText: `${numFmt(r1)}° + ${numFmt(r2)}° = ${numFmt(total)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Same center O and same direction ➔ angles add.</div><div class="flex flex-wrap items-center gap-1.5"><span>Total angle: ${numFmt(r1)}° ＋ ${numFmt(r2)}°</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(total)}°.</strong></div>${buildRotationSvg({ locale, angleDeg: Math.min(180, total), footerText: `${numFmt(r1)}° + ${numFmt(r2)}° = ${numFmt(total)}°` })}</div>`,
  };
});

// Θέση 11: Πρόβλημα 2 - Περίμετρος Τριγώνου Μετά από Στροφή (10 Input)
const TRIPLES_11 = [
  { a: 3, b: 4, c: 5 },
  { a: 5, b: 6, c: 7 },
  { a: 6, b: 8, c: 10 },
  { a: 5, b: 12, c: 13 },
  { a: 7, b: 8, c: 9 },
  { a: 4, b: 7, c: 9 },
  { a: 8, b: 10, c: 12 },
  { a: 9, b: 12, c: 15 },
  { a: 6, b: 9, c: 11 },
  { a: 10, b: 12, c: 14 },
];

const POOL_11_PROB_PERIMETER_ROTATION = TRIPLES_11.map(({ a, b, c }, idx) => (locale) => {
  const perim = a + b + c;
  const deg = 45 + idx * 12;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ • ΠΕΡΙΜΕΤΡΟΣ ΜΕΤΑ ΤΗ ΣΤΡΟΦΗ' : 'PROBLEM • PERIMETER AFTER ROTATION',
    question:
      locale === 'el'
        ? `Ένα τρίγωνο ΑΒΓ έχει πλευρές <strong>${numFmt(a)} cm</strong>, <strong>${numFmt(b)} cm</strong> και <strong>${numFmt(c)} cm</strong>. Υφίσταται στροφή κατά <strong>−${numFmt(deg)}°</strong> γύρω από σημείο Ο στο τρίγωνο Α′Β′Γ′. Πόσα cm είναι η <strong>περίμετρος</strong> του Α′Β′Γ′;`
        : `Triangle ABC has sides <strong>${numFmt(a)} cm</strong>, <strong>${numFmt(b)} cm</strong>, and <strong>${numFmt(c)} cm</strong>. It rotates by <strong>−${numFmt(deg)}°</strong> around point O to triangle A′B′C′. What is the <strong>perimeter</strong> of A′B′C′ in cm?`,
    correctAnswer: String(perim),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Η στροφή διατηρεί τα μήκη των πλευρών (ισομετρία).</div><div class="flex flex-wrap items-center gap-1.5"><span>Περίμετρος: ${numFmt(a)} ＋ ${numFmt(b)} ＋ ${numFmt(c)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(perim)} cm.</strong></div>${buildRotationSvg({ locale, angleDeg: deg, isClockwise: true, footerText: `Π = ${numFmt(a)} + ${numFmt(b)} + ${numFmt(c)} = ${numFmt(perim)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Rotation preserves side lengths (isometry).</div><div class="flex flex-wrap items-center gap-1.5"><span>Perimeter: ${numFmt(a)} ＋ ${numFmt(b)} ＋ ${numFmt(c)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(perim)} cm.</strong></div>${buildRotationSvg({ locale, angleDeg: deg, isClockwise: true, footerText: `P = ${numFmt(a)} + ${numFmt(b)} + ${numFmt(c)} = ${numFmt(perim)} cm` })}</div>`,
  };
});

// Θέση 12: Πρόβλημα 3 - Απόσταση ΜΜ′ σε Στροφή 180° γύρω από το Ο (10 Input)
const POOL_12_PROB_HALF_TURN_DIST = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((r) => (locale) => {
  const dist = 2 * r;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ • ΣΤΡΟΦΗ 180° (ΗΜΙΠΕΡΙΣΤΡΟΦΗ)' : 'PROBLEM • 180° HALF-TURN',
    question:
      locale === 'el'
        ? `Ένα σημείο Μ απέχει <strong>${numFmt(r)} cm</strong> από το κέντρο στροφής Ο. Αν το σημείο Μ′ προκύψει από στροφή του Μ γύρω από το Ο κατά <strong>180°</strong>, πόσα cm είναι το μήκος του ευθύγραμμου τμήματος <strong>ΜΜ′</strong>;`
        : `Point M is <strong>${numFmt(r)} cm</strong> from center of rotation O. If M′ is the image of M under a <strong>180°</strong> rotation around O, what is the length of segment <strong>MM′</strong> in cm?`,
    correctAnswer: String(dist),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Σε στροφή 180°, το Ο είναι το μέσο του ΜΜ′ (ΟΜ ＝ ΟΜ′ ＝ ${numFmt(r)} cm).</div><div class="flex flex-wrap items-center gap-1.5"><span>ΜΜ′ ＝ 2 · ${numFmt(r)} cm</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(dist)} cm.</strong></div>${buildRotationSvg({ locale, angleDeg: 180, footerText: `ΜΜ′ = ${numFmt(r)} + ${numFmt(r)} = ${numFmt(dist)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Under a 180° rotation, O is the midpoint of MM′ (OM ＝ OM′ ＝ ${numFmt(r)} cm).</div><div class="flex flex-wrap items-center gap-1.5"><span>MM′ ＝ 2 · ${numFmt(r)} cm</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(dist)} cm.</strong></div>${buildRotationSvg({ locale, angleDeg: 180, footerText: `MM′ = ${numFmt(r)} + ${numFmt(r)} = ${numFmt(dist)} cm` })}</div>`,
  };
});

// Συγκέντρωση των 12 δεξαμενών (10 παραλλαγές η καθεμία)
const POOLS = [
  POOL_1_ROTATION_CONCEPTS_MCQ,
  POOL_2_DISTANCE_FROM_CENTER,
  POOL_3_ROTATION_ANGLE_MEASURE,
  POOL_4_EQUIVALENT_ROTATION_MCQ,
  POOL_5_SIDE_AFTER_ROTATION,
  POOL_6_ANGLE_AFTER_ROTATION,
  POOL_7_REGULAR_POLYGON_ROTATION,
  POOL_8_AREA_AFTER_ROTATION,
  POOL_9_FIND_CENTER_ANGLE_MCQ,
  POOL_10_PROB_TWO_ROTATIONS,
  POOL_11_PROB_PERIMETER_ROTATION,
  POOL_12_PROB_HALF_TURN_DIST,
];

export default function StrofiAsk() {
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
  const pageUrl = `${baseUrl}/b-gymnasiou/27-strofi-ask`;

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
          href="/b-gymnasiou/27-strofi"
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