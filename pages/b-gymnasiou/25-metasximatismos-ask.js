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
    const baseNum = Number(String(correct).replace(/[^0-9.-]/g, '')) || 8;
    unique.add(`${baseNum + count * 2}`);
    count++;
  }
  return shuffleArray(Array.from(unique));
};

// ============================================================================
// ΔΥΝΑΜΙΚΑ SVG ΣΧΗΜΑΤΑ ΓΙΑ ΤΙΣ ΑΝΑΛΥΤΙΚΕΣ ΛΥΣΕΙΣ ΜΕΤΑΣΧΗΜΑΤΙΣΜΩΝ
// ============================================================================
function buildTransformSvg({
  locale = 'el',
  mode = 'translation',
  dx = 65,
  dy = -24,
  axisX = 185,
  footerText = '',
  ariaLabel = '',
}) {
  const isEn = locale === 'en';
  const lblA = isEn ? 'A' : 'Α';
  const lblB = 'B';
  const lblC = isEn ? 'C' : 'Γ';
  const lblAp = isEn ? 'A′' : 'Α′';
  const lblBp = isEn ? 'B′' : 'Β′';
  const lblCp = isEn ? 'C′' : 'Γ′';

  const safeAria =
    ariaLabel ||
    (isEn
      ? 'Geometric transformation diagram showing original figure and image'
      : 'Διάγραμμα γεωμετρικού μετασχηματισμού με αρχικό σχήμα και εικόνα');

  if (mode === 'reflection') {
    const pA = { x: 105, y: 56 };
    const pB = { x: 76, y: 128 };
    const pC = { x: 136, y: 128 };

    const rA = { x: Number((2 * axisX - pA.x).toFixed(1)), y: pA.y };
    const rB = { x: Number((2 * axisX - pB.x).toFixed(1)), y: pB.y };
    const rC = { x: Number((2 * axisX - pC.x).toFixed(1)), y: pC.y };

    const defaultFooter =
      footerText ||
      (isEn
        ? 'Axial symmetry across axis e (isometry)'
        : 'Αξονική συμμετρία ως προς άξονα ε (ισομετρία)');

    return `
      <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
        <svg viewBox="0 0 360 176" role="img" aria-label="${safeAria}" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
          <line x1="${axisX}" y1="16" x2="${axisX}" y2="156" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="5 4" />
          <text x="${axisX + 7}" y="26" fill="#fde68a" font-size="11" font-weight="bold">${isEn ? 'e' : 'ε'}</text>

          <line x1="${pA.x}" y1="${pA.y}" x2="${rA.x}" y2="${rA.y}" stroke="#475569" stroke-width="1.4" stroke-dasharray="3 3" />
          <line x1="${pB.x}" y1="${pB.y}" x2="${rB.x}" y2="${rB.y}" stroke="#475569" stroke-width="1.4" stroke-dasharray="3 3" />

          <polygon points="${pA.x},${pA.y} ${pB.x},${pB.y} ${pC.x},${pC.y}" fill="#1e1b4b" fill-opacity="0.7" stroke="#38bdf8" stroke-width="2.3" />
          <text x="${pA.x - 8}" y="${pA.y - 5}" fill="#7dd3fc" font-size="11" font-weight="bold" text-anchor="end">${lblA}</text>
          <text x="${pB.x - 7}" y="${pB.y + 12}" fill="#7dd3fc" font-size="11" font-weight="bold" text-anchor="end">${lblB}</text>
          <text x="${pC.x + 7}" y="${pC.y + 12}" fill="#7dd3fc" font-size="11" font-weight="bold">${lblC}</text>

          <polygon points="${rA.x},${rA.y} ${rB.x},${rB.y} ${rC.x},${rC.y}" fill="#064e3b" fill-opacity="0.6" stroke="#34d399" stroke-width="2.3" />
          <text x="${rA.x + 8}" y="${rA.y - 5}" fill="#6ee7b7" font-size="11" font-weight="bold">${lblAp}</text>
          <text x="${rB.x - 7}" y="${rB.y + 12}" fill="#6ee7b7" font-size="11" font-weight="bold" text-anchor="end">${lblBp}</text>
          <text x="${rC.x + 7}" y="${rC.y + 12}" fill="#6ee7b7" font-size="11" font-weight="bold">${lblCp}</text>

          <text x="180" y="168" fill="#cbd5e1" font-size="10.5" font-weight="bold" text-anchor="middle">${defaultFooter}</text>
        </svg>
      </div>
    `;
  }

  const pA = { x: 85, y: 64 };
  const pB = { x: 60, y: 128 };
  const pC = { x: 118, y: 128 };

  const clampedDx = Math.max(20, Math.min(140, Number(dx) || 65));
  const clampedDy = Math.max(-35, Math.min(15, Number(dy) || -24));

  const tA = { x: Number((pA.x + clampedDx).toFixed(1)), y: Number((pA.y + clampedDy).toFixed(1)) };
  const tB = { x: Number((pB.x + clampedDx).toFixed(1)), y: Number((pB.y + clampedDy).toFixed(1)) };
  const tC = { x: Number((pC.x + clampedDx).toFixed(1)), y: Number((pC.y + clampedDy).toFixed(1)) };

  const defaultFooter =
    footerText ||
    (isEn
      ? 'Translation by vector u (isometry)'
      : 'Παράλληλη μεταφορά κατά διάνυσμα u (ισομετρία)');

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 176" role="img" aria-label="${safeAria}" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        <line x1="${pA.x}" y1="${pA.y}" x2="${tA.x}" y2="${tA.y}" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 3" />
        <text x="${(pA.x + tA.x) / 2}" y="${Math.min(pA.y, tA.y) - 7}" fill="#fde68a" font-size="11" font-weight="bold" text-anchor="middle">u</text>

        <polygon points="${pA.x},${pA.y} ${pB.x},${pB.y} ${pC.x},${pC.y}" fill="#1e1b4b" fill-opacity="0.7" stroke="#38bdf8" stroke-width="2.3" />
        <text x="${pA.x - 8}" y="${pA.y - 5}" fill="#7dd3fc" font-size="11" font-weight="bold" text-anchor="end">${lblA}</text>
        <text x="${pB.x - 7}" y="${pB.y + 12}" fill="#7dd3fc" font-size="11" font-weight="bold" text-anchor="end">${lblB}</text>
        <text x="${pC.x + 7}" y="${pC.y + 12}" fill="#7dd3fc" font-size="11" font-weight="bold">${lblC}</text>

        <polygon points="${tA.x},${tA.y} ${tB.x},${tB.y} ${tC.x},${tC.y}" fill="#064e3b" fill-opacity="0.6" stroke="#34d399" stroke-width="2.3" />
        <text x="${tA.x + 8}" y="${tA.y - 5}" fill="#6ee7b7" font-size="11" font-weight="bold">${lblAp}</text>
        <text x="${tB.x - 7}" y="${tB.y + 12}" fill="#6ee7b7" font-size="11" font-weight="bold" text-anchor="end">${lblBp}</text>
        <text x="${tC.x + 7}" y="${tC.y + 12}" fill="#6ee7b7" font-size="11" font-weight="bold">${lblCp}</text>

        <text x="180" y="168" fill="#cbd5e1" font-size="10.5" font-weight="bold" text-anchor="middle">${defaultFooter}</text>
      </svg>
    </div>
  `;
}

// ============================================================================
// ΣΥΓΚΕΝΤΡΩΤΙΚΟ ΑΝΤΙΚΕΙΜΕΝΟ I18N (el / en)
// ============================================================================
const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Ισομετρία, Αξονική Συμμετρία & Παράλληλη Μεταφορά | Β' Γυμνασίου",
    pageDesc:
      "12 επιλεγμένες ασκήσεις και προβλήματα σε γεωμετρικούς μετασχηματισμούς, ισομετρία, αξονική συμμετρία και παράλληλη μεταφορά κατά διάνυσμα για τη Β' Γυμνασίου.",
    navGrade: "Β' Γυμνασίου",
    theoryBtn: 'ΘΕΩΡΙΑ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Ασκήσεις: Μετασχηματισμοί & Μεταφορά',
    bannerBadge: "ΚΕΦΑΛΑΙΟ 05 • Β' ΓΥΜΝΑΣΙΟΥ • ΕΞΑΣΚΗΣΗ",
    bannerTitle: 'Μετασχηματισμοί: Ισομετρία, Αξονική Συμμετρία & Παράλληλη Μεταφορά',
    bannerSubtitle:
      'Επίλυσε τις παρακάτω 12 επιλεγμένες ασκήσεις σε γεωμετρικούς μετασχηματισμούς, ισομετρίες, αξονική συμμετρία και παράλληλη μεταφορά κατά διάνυσμα. Στο τέλος πάτησε «ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ» για να δεις τη βαθμολογία σου και αναλυτικές λύσεις με σχήματα.',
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
    schemaDefaultExplanation: 'Αναλυτική επίλυση βήμα προς βήμα σύμφωνα με τη θεωρία των μετασχηματισμών.',
  },
  en: {
    pageTitle: 'Exercises: Isometry, Axial Symmetry & Translation | Grade 8',
    pageDesc:
      '12 selected exercises and word problems on geometric transformations, isometry, axial symmetry, and translation by a vector for Grade 8.',
    navGrade: 'Grade 8',
    theoryBtn: 'THEORY',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Exercises: Transformations & Translation',
    bannerBadge: 'CHAPTER 05 • 8TH GRADE • PRACTICE',
    bannerTitle: 'Transformations: Isometry, Axial Symmetry & Translation',
    bannerSubtitle:
      'Solve the 12 selected exercises on geometric transformations, isometries, axial symmetry, and translation by a vector. Click "CHECK ANSWERS" at the end to see your score and step-by-step solutions with diagrams.',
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
    schemaDefaultExplanation: 'Step-by-step solution based on geometric transformation theory.',
  },
};

// ============================================================================
// 12 ΘΕΜΑΤΙΚΕΣ ΔΕΞΑΜΕΝΕΣ ΕΡΩΤΗΣΕΩΝ (10 ΕΚΔΟΧΕΣ ΑΝΑ ΘΕΣΗ = 120 ΕΡΩΤΗΣΕΙΣ)
// ============================================================================

// Θέση 1: Ισομετρία & Βασικές Έννοιες Μετασχηματισμών (10 MCQ)
const POOL_1_ISOMETRY_CONCEPTS_MCQ = [
  {
    elQ: 'Τι διατηρεί αναλλοίωτο κάθε <strong>ισομετρία</strong> στο επίπεδο;',
    enQ: 'What does every <strong>isometry</strong> in the plane preserve?',
    elAns: 'Τις αποστάσεις ανάμεσα σε κάθε ζεύγος σημείων (άρα μήκη, γωνίες και εμβαδά)',
    enAns: 'Distances between every pair of points (so lengths, angles, and areas)',
    elWrong: [
        'Μόνο τη θέση των σημείων',
        'Μόνο το χρώμα των σχημάτων',
        'Διπλασιάζει τα μήκη των πλευρών',
      ],
    enWrong: [
        'Only point positions',
        'Only figure colors',
        'Doubles side lengths',
      ],
    elExp: 'Η <strong>ισομετρία</strong> διατηρεί τις αποστάσεις των σημείων, επομένως το μετασχηματισμένο σχήμα είναι ίσο με το αρχικό.',
    enExp: 'An <strong>isometry</strong> preserves distances between points, so the transformed figure is congruent to the original.',
  },
  {
    elQ: 'Στην <strong>αξονική συμμετρία</strong> ως προς ευθεία ε, τι ρόλο παίζει ο άξονας ε για κάθε ευθύγραμμο τμήμα ΜΜ′;',
    enQ: 'In <strong>axial symmetry</strong> across line e, what role does axis e play for each segment MM′?',
    elAns: 'Είναι η μεσοκάθετος του τμήματος ΜΜ′',
    enAns: 'It is the perpendicular bisector of segment MM′',
    elWrong: ['Είναι παράλληλος στο ΜΜ′', 'Είναι διάμεσος κύκλου', 'Δεν τέμνει το ΜΜ′'],
    enWrong: ['It is parallel to MM′', 'It is a circle diameter', 'It never meets MM′'],
    elExp: 'Ο άξονας συμμετρίας ε είναι <strong>μεσοκάθετος</strong> σε κάθε τμήμα ΜΜ′ που ενώνει σημείο Μ με το συμμετρικό του Μ′.',
    enExp: 'Axis of symmetry e is the <strong>perpendicular bisector</strong> of each segment MM′ joining point M to its image M′.',
  },
  {
    elQ: 'Στην <strong>παράλληλη μεταφορά κατά διάνυσμα u</strong>, ποια σχέση ισχύει για κάθε σημείο Μ και την εικόνα του Μ′;',
    enQ: 'Under <strong>translation by vector u</strong>, what relation holds for every point M and its image M′?',
    elAns: 'Το διάνυσμα ΜΜ′ είναι ίσο με το διάνυσμα u (ΜΜ′ ＝ u)',
    enAns: 'Vector MM′ equals vector u (MM′ ＝ u)',
    elWrong: ['Το Μ′ συμπίπτει πάντα με το Ο', 'Το ΜΜ′ είναι κάθετο στο u', 'Το μέτρο διπλασιάζεται'],
    enWrong: ['M′ always coincides with O', 'MM′ is perpendicular to u', 'Magnitude doubles'],
    elExp: 'Στην παράλληλη μεταφορά κατά διάνυσμα u, κάθε σημείο μετατοπίζεται κατά διάνυσμα <strong>ΜΜ′ ＝ u</strong>.',
    enExp: 'Under translation by vector u, every point shifts by vector <strong>MM′ ＝ u</strong>.',
  },
  {
    elQ: 'Είναι η <strong>παράλληλη μεταφορά</strong> ισομετρία;',
    enQ: 'Is a <strong>translation</strong> an isometry?',
    elAns: 'Ναι, διατηρεί μήκη, γωνίες και εμβαδά',
    enAns: 'Yes, it preserves lengths, angles, and areas',
    elWrong: ['Όχι, αλλάζει τα μήκη', 'Μόνο σε κύκλους', 'Μόνο σε ισόπλευρα τρίγωνα'],
    enWrong: ['No, it changes lengths', 'Only for circles', 'Only for equilateral triangles'],
    elExp: 'Η παράλληλη μεταφορά είναι <strong>ισομετρία</strong>: το μεταφερόμενο σχήμα είναι ίσο με το αρχικό.',
    enExp: 'Translation is an <strong>isometry</strong>: the translated figure is congruent to the original.',
  },
  {
    elQ: 'Είναι η <strong>αξονική συμμετρία</strong> ισομετρία;',
    enQ: 'Is <strong>axial symmetry</strong> an isometry?',
    elAns: 'Ναι, διατηρεί μήκη, γωνίες και εμβαδά',
    enAns: 'Yes, it preserves lengths, angles, and areas',
    elWrong: ['Όχι, μικραίνει τις γωνίες', 'Μόνο σε ευθύγραμμα τμήματα', 'Μόνο όταν ο άξονας περνά από το κέντρο'],
    enWrong: ['No, it shrinks angles', 'Only for segments', 'Only when axis passes through center'],
    elExp: 'Η αξονική συμμετρία είναι <strong>ισομετρία</strong>, καθώς διατηρεί τις αποστάσεις και τα μέτρα των γωνιών.',
    enExp: 'Axial symmetry is an <strong>isometry</strong>, preserving distances and angle measures.',
  },
  {
    elQ: 'Πώς ονομάζεται το σημείο Μ′ στο οποίο μεταφέρεται το σημείο Μ με έναν γεωμετρικό μετασχηματισμό;',
    enQ: 'What is the point M′ called to which point M maps under a geometric transformation?',
    elAns: 'Η εικόνα του σημείου Μ',
    enAns: 'The image of point M',
    elWrong: ['Η βάση του μετασχηματισμού', 'Η κεντρική γωνία του Μ', 'Η υποτείνουσα του Μ'],
    enWrong: ['The base of transformation', 'The central angle of M', 'The hypotenuse of M'],
    elExp: 'Κάθε σημείο Μ αντιστοιχίζεται στην <strong>εικόνα του Μ′</strong>.',
    enExp: 'Each point M corresponds to its <strong>image M′</strong>.',
  },
  {
    elQ: 'Αν ένα τρίγωνο ΑΒΓ υποστεί παράλληλη μεταφορά στο τρίγωνο Α′Β′Γ′, τι ισχύει για τη γωνία Α′Β′Γ′;',
    enQ: 'If triangle ABC undergoes translation to triangle A′B′C′, what holds for angle A′B′C′?',
    elAns: 'Ισούται με τη γωνία ΑΒΓ (Α′Β′Γ′ ＝ ΑΒΓ)',
    enAns: 'It equals angle ABC (A′B′C′ ＝ ABC)',
    elWrong: ['Είναι πάντα 90°', 'Είναι το μισό της ΑΒΓ', 'Είναι το διπλάσιο της ΑΒΓ'],
    enWrong: ['It is always 90°', 'It is half of ABC', 'It is twice ABC'],
    elExp: 'Επειδή η παράλληλη μεταφορά είναι ισομετρία, διατηρεί τα μέτρα των γωνιών: <strong>Α′Β′Γ′ ＝ ΑΒΓ</strong>.',
    enExp: 'Since translation is an isometry, it preserves angle measures: <strong>A′B′C′ ＝ ABC</strong>.',
  },
  {
    elQ: 'Πότε ένα σημείο Μ μένει <strong>αμετάβλητο</strong> (Μ′ ＝ Μ) σε αξονική συμμετρία ως προς ευθεία ε;',
    enQ: 'When does a point M remain <strong>fixed</strong> (M′ ＝ M) under axial symmetry across line e?',
    elAns: 'Όταν το σημείο Μ ανήκει στον άξονα συμμετρίας ε',
    enAns: 'When point M lies on axis of symmetry e',
    elWrong: ['Ποτέ', 'Όταν απέχει 10 cm από τον άξονα', 'Μόνο όταν είναι κορυφή τετραγώνου'],
    enWrong: ['Never', 'When it is 10 cm from the axis', 'Only at a square vertex'],
    elExp: 'Τα σημεία που βρίσκονται πάνω στον άξονα ε έχουν μηδενική απόσταση από αυτόν, άρα <strong>Μ′ ＝ Μ</strong>.',
    enExp: 'Points lying on axis e have zero distance to it, so <strong>M′ ＝ M</strong>.',
  },
  {
    elQ: 'Σε παράλληλη μεταφορά κατά διάνυσμα u, ποια σχέση συνδέει τα διανύσματα μετατόπισης <strong>ΑΑ′</strong> και <strong>ΒΒ′</strong>;',
    enQ: 'Under translation by vector u, what relation connects displacement vectors <strong>AA′</strong> and <strong>BB′</strong>?',
    elAns: 'Είναι ίσα μεταξύ τους (ΑΑ′ ＝ ΒΒ′ ＝ u)',
    enAns: 'They are equal to each other (AA′ ＝ BB′ ＝ u)',
    elWrong: ['Είναι αντίθετα', 'Έχουν άνισο μέτρο', 'Είναι κάθετα'],
    enWrong: ['They are opposite', 'They have unequal magnitude', 'They are perpendicular'],
    elExp: 'Κάθε σημείο μεταφέρεται κατά το ίδιο διάνυσμα u, άρα <strong>ΑΑ′ ＝ ΒΒ′ ＝ u</strong>.',
    enExp: 'Every point shifts by the same vector u, so <strong>AA′ ＝ BB′ ＝ u</strong>.',
  },
  {
    elQ: 'Αν μεταφέρουμε ένα ευθύγραμμο τμήμα παράλληλα με τον εαυτό του κατά διάνυσμα u, πώς είναι η αρχική ευθεία με την εικόνα της;',
    enQ: 'If we translate a line segment by vector u, how is the original line related to its image line?',
    elAns: 'Είναι παράλληλες (ή συμπίπτουν)',
    enAns: 'They are parallel (or coincide)',
    elWrong: ['Είναι πάντα κάθετες σε γωνία 45°', 'Τέμνονται πάντα στο κέντρο Ο', 'Δεν ορίζουν ευθεία'],
    enWrong: ['Always meet at 45°', 'Always intersect at center O', 'Do not form a line'],
    elExp: 'Η παράλληλη μεταφορά μεταφέρει ευθείες σε <strong>παράλληλες ευθείες</strong> (ή στην ίδια ευθεία).',
    enExp: 'Translation maps lines to <strong>parallel lines</strong> (or the same line).',
  },
].map((item, idx) => (locale) => {
  const isEn = locale === 'en';
  const correct = isEn ? item.enAns : item.elAns;
  const wrong = isEn ? item.enWrong : item.elWrong;
  return {
    type: 'mcq',
    topic: isEn ? 'ISOMETRY & TRANSFORMATIONS' : 'ΙΣΟΜΕΤΡΙΑ & ΜΕΤΑΣΧΗΜΑΤΙΣΜΟΙ',
    question: isEn ? item.enQ : item.elQ,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">${isEn ? 'Concept Explanation:' : 'Επεξήγηση:'}</div><div>${isEn ? item.enExp : item.elExp}</div>${buildTransformSvg({ locale, mode: idx % 2 === 0 ? 'translation' : 'reflection' })}</div>`,
  };
});

// Θέση 2: Μήκος Μεταφερόμενου Τμήματος (10 Input)
const POOL_2_TRANSLATED_SEGMENT = [4, 5, 6, 7, 8, 9, 10, 11, 12, 15].map((len) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΔΙΑΤΗΡΗΣΗ ΜΗΚΟΥΣ ΣΕ ΜΕΤΑΦΟΡΑ' : 'LENGTH UNDER TRANSLATION',
    question:
      locale === 'el'
        ? `Το ευθύγραμμο τμήμα ΑΒ έχει μήκος <strong>${numFmt(len)} cm</strong> και μεταφέρεται παράλληλα κατά διάνυσμα u στο τμήμα <strong>Α′Β′</strong>. Πόσο είναι το μήκος του <strong>Α′Β′</strong> σε cm;`
        : `Segment AB has length <strong>${numFmt(len)} cm</strong> and is translated by vector u to segment <strong>A′B′</strong>. What is the length of <strong>A′B′</strong> in cm?`,
    correctAnswer: String(len),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Η παράλληλη μεταφορά είναι ισομετρία.</div><div class="flex flex-wrap items-center gap-1.5"><span>Άρα Α′Β′ ＝ ΑΒ</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(len)} cm.</strong></div>${buildTransformSvg({ locale, mode: 'translation', footerText: `ΑΒ = Α′Β′ = ${numFmt(len)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Translation is an isometry.</div><div class="flex flex-wrap items-center gap-1.5"><span>Thus A′B′ ＝ AB</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(len)} cm.</strong></div>${buildTransformSvg({ locale, mode: 'translation', footerText: `AB = A′B′ = ${numFmt(len)} cm` })}</div>`,
  };
});

// Θέση 3: Μέτρο Διανύσματος Μετατόπισης ΜΜ′ = u (10 Input)
const POOL_3_SHIFT_MAGNITUDE = [3, 4, 5, 6, 7, 8, 9, 10, 12, 14].map((mag) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΜΕΤΡΟ ΔΙΑΝΥΣΜΑΤΟΣ ΜΕΤΑΦΟΡΑΣ' : 'TRANSLATION VECTOR MAGNITUDE',
    question:
      locale === 'el'
        ? `Ένα σημείο Μ μεταφέρεται στο σημείο Μ′ κατά διάνυσμα <strong>u</strong> με μέτρο <strong>||u|| ＝ ${numFmt(mag)} cm</strong>. Πόσο είναι το μέτρο του διανύσματος <strong>ΜΜ′</strong> σε cm;`
        : `Point M is translated to point M′ by vector <strong>u</strong> with magnitude <strong>||u|| ＝ ${numFmt(mag)} cm</strong>. What is the magnitude of vector <strong>MM′</strong> in cm?`,
    correctAnswer: String(mag),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Ισχύει ΜΜ′ ＝ u.</div><div class="flex flex-wrap items-center gap-1.5"><span>Άρα ||ΜΜ′|| ＝ ||u||</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(mag)} cm.</strong></div>${buildTransformSvg({ locale, mode: 'translation', footerText: `||MM′|| = ||u|| = ${numFmt(mag)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">We have MM′ ＝ u.</div><div class="flex flex-wrap items-center gap-1.5"><span>Thus ||MM′|| ＝ ||u||</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(mag)} cm.</strong></div>${buildTransformSvg({ locale, mode: 'translation', footerText: `||MM′|| = ||u|| = ${numFmt(mag)} cm` })}</div>`,
  };
});

// Θέση 4: Διατήρηση Μέτρου Γωνίας σε Μεταφορά ή Αξονική Συμμετρία (10 MCQ)
const POOL_4_ANGLE_PRESERVED_MCQ = [35, 42, 48, 55, 60, 65, 72, 80, 90, 110].map((deg, idx) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const isReflection = idx % 2 === 1;
  return {
    type: 'mcq',
    topic: locale === 'el' ? 'ΔΙΑΤΗΡΗΣΗ ΓΩΝΙΑΣ ΣΕ ΙΣΟΜΕΤΡΙΑ' : 'ANGLE PRESERVED IN ISOMETRY',
    question:
      locale === 'el'
        ? `Μια γωνία έχει μέτρο <strong>${numFmt(deg)}°</strong> και μετασχηματίζεται με <strong>${isReflection ? 'αξονική συμμετρία' : 'παράλληλη μεταφορά'}</strong>. Πόσες μοίρες είναι η συμμετρική/μεταφερόμενη γωνία;`
        : `An angle measures <strong>${numFmt(deg)}°</strong> and undergoes <strong>${isReflection ? 'axial symmetry' : 'translation'}</strong>. How many degrees is the resulting angle?`,
    options: makeUniqueOptions(`${numFmt(deg)}°`, [
      `${numFmt(180 - deg)}°`,
      `${numFmt(Math.max(10, deg / 2))}°`,
      `${numFmt(Math.min(170, deg + 15))}°`,
    ]),
    correctAnswer: `${numFmt(deg)}°`,
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Η ισομετρία διατηρεί τα μέτρα των γωνιών.</div><div>Η νέα γωνία παραμένει <strong>${numFmt(deg)}°</strong>.</div>${buildTransformSvg({ locale, mode: isReflection ? 'reflection' : 'translation' })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Isometries preserve angle measures.</div><div>The resulting angle remains <strong>${numFmt(deg)}°</strong>.</div>${buildTransformSvg({ locale, mode: isReflection ? 'reflection' : 'translation' })}</div>`,
  };
});

// Θέση 5: Συνολική Απόσταση ΜΜ′ στην Αξονική Συμμετρία (10 Input)
const POOL_5_SYMMETRY_TOTAL_DIST = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map((d) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const total = 2 * d;
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΑΠΟΣΤΑΣΗ ΣΕ ΑΞΟΝΙΚΗ ΣΥΜΜΕΤΡΙΑ' : 'AXIAL SYMMETRY DISTANCE',
    question:
      locale === 'el'
        ? `Ένα σημείο Μ απέχει <strong>${numFmt(d)} cm</strong> από τον άξονα συμμετρίας ε. Πόσα cm είναι το μήκος του τμήματος <strong>ΜΜ′</strong> που ενώνει το Μ με το συμμετρικό του Μ′;`
        : `Point M is at distance <strong>${numFmt(d)} cm</strong> from symmetry axis e. What is the length of segment <strong>MM′</strong> joining M to its symmetric image M′ in cm?`,
    correctAnswer: String(total),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Ο άξονας ε είναι μεσοκάθετος του ΜΜ′.</div><div class="flex flex-wrap items-center gap-1.5"><span>Άρα ΜΜ′ ＝ 2 · ${numFmt(d)} cm</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(total)} cm.</strong></div>${buildTransformSvg({ locale, mode: 'reflection', footerText: `Απόσταση από ε: ${numFmt(d)} cm • ΜΜ′ = ${numFmt(total)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Axis e is the perpendicular bisector of MM′.</div><div class="flex flex-wrap items-center gap-1.5"><span>Thus MM′ ＝ 2 · ${numFmt(d)} cm</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(total)} cm.</strong></div>${buildTransformSvg({ locale, mode: 'reflection', footerText: `Distance to e: ${numFmt(d)} cm • MM′ = ${numFmt(total)} cm` })}</div>`,
  };
});

// Θέση 6: Απόσταση Συμμετρικού Σημείου από τον Άξονα ε (10 Input)
const POOL_6_DIST_TO_AXIS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13].map((d) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΑΠΟΣΤΑΣΗ ΑΠΟ ΑΞΟΝΑ ε' : 'DISTANCE TO AXIS e',
    question:
      locale === 'el'
        ? `Το σημείο Α′ είναι το συμμετρικό του Α ως προς άξονα ε και το τμήμα ΑΑ′ έχει μήκος <strong>${numFmt(2 * d)} cm</strong>. Πόσα cm απέχει το σημείο Α από τον άξονα ε;`
        : `Point A′ is the reflection of A across axis e, and segment AA′ has length <strong>${numFmt(2 * d)} cm</strong>. How many cm is point A from axis e?`,
    correctAnswer: String(d),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Ο άξονας ε διχοτομεί το ΑΑ′.</div><div class="flex flex-wrap items-center gap-1.5"><span>Απόσταση:</span>${fracHtml(numFmt(2 * d), 2)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(d)} cm.</strong></div>${buildTransformSvg({ locale, mode: 'reflection', footerText: `ΑΑ′ = ${numFmt(2 * d)} cm • Απόσταση = ${numFmt(d)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Axis e bisects AA′.</div><div class="flex flex-wrap items-center gap-1.5"><span>Distance:</span>${fracHtml(numFmt(2 * d), 2)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(d)} cm.</strong></div>${buildTransformSvg({ locale, mode: 'reflection', footerText: `AA′ = ${numFmt(2 * d)} cm • Distance = ${numFmt(d)} cm` })}</div>`,
  };
});

// Θέση 7: Διατήρηση Εμβαδού σε Μετασχηματισμούς (10 Input)
const POOL_7_AREA_PRESERVED = [12, 15, 18, 20, 24, 28, 30, 36, 40, 48].map((area, idx) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const isReflection = idx % 2 === 1;
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΔΙΑΤΗΡΗΣΗ ΕΜΒΑΔΟΥ' : 'AREA PRESERVATION',
    question:
      locale === 'el'
        ? `Ένα σχήμα έχει εμβαδόν <strong>${numFmt(area)} τ.εκ.</strong> και μετασχηματίζεται με <strong>${isReflection ? 'αξονική συμμετρία' : 'παράλληλη μεταφορά'}</strong>. Πόσα τ.εκ. είναι το εμβαδόν του νέου σχήματος;`
        : `A figure has area <strong>${numFmt(area)} sq. cm</strong> and undergoes <strong>${isReflection ? 'axial symmetry' : 'translation'}</strong>. What is the area of the new figure in sq. cm?`,
    correctAnswer: String(area),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Ισομετρία ➔ διατηρείται το εμβαδόν.</div><div class="flex flex-wrap items-center gap-1.5"><span>Νέο εμβαδόν:</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(area)} τ.εκ.</strong></div>${buildTransformSvg({ locale, mode: isReflection ? 'reflection' : 'translation', footerText: `Εμβαδόν = ${numFmt(area)} τ.εκ.` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Isometry ➔ area is preserved.</div><div class="flex flex-wrap items-center gap-1.5"><span>New area:</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(area)} sq. cm.</strong></div>${buildTransformSvg({ locale, mode: isReflection ? 'reflection' : 'translation', footerText: `Area = ${numFmt(area)} sq. cm` })}</div>`,
  };
});

// Θέση 8: Διατήρηση Περιμέτρου σε Μετασχηματισμούς (10 Input)
const POOL_8_PERIMETER_PRESERVED = [16, 18, 20, 24, 28, 30, 32, 36, 40, 44].map((perim, idx) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const isReflection = idx % 2 === 1;
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΔΙΑΤΗΡΗΣΗ ΠΕΡΙΜΕΤΡΟΥ' : 'PERIMETER PRESERVATION',
    question:
      locale === 'el'
        ? `Ένα πολύγωνο έχει περίμετρο <strong>${numFmt(perim)} cm</strong> και μετασχηματίζεται με <strong>${isReflection ? 'αξονική συμμετρία' : 'παράλληλη μεταφορά'}</strong>. Πόσα cm είναι η περίμετρος της εικόνας του;`
        : `A polygon has perimeter <strong>${numFmt(perim)} cm</strong> and undergoes <strong>${isReflection ? 'axial symmetry' : 'translation'}</strong>. What is the perimeter of its image in cm?`,
    correctAnswer: String(perim),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Ισομετρία ➔ διατηρούνται τα μήκη των πλευρών.</div><div class="flex flex-wrap items-center gap-1.5"><span>Περίμετρος εικόνας:</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(perim)} cm.</strong></div>${buildTransformSvg({ locale, mode: isReflection ? 'reflection' : 'translation', footerText: `Περίμετρος = ${numFmt(perim)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Isometry ➔ side lengths are preserved.</div><div class="flex flex-wrap items-center gap-1.5"><span>Image perimeter:</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(perim)} cm.</strong></div>${buildTransformSvg({ locale, mode: isReflection ? 'reflection' : 'translation', footerText: `Perimeter = ${numFmt(perim)} cm` })}</div>`,
  };
});

// Θέση 9: Αναγνώριση Είδους Μετασχηματισμού από Περιγραφή (10 MCQ)
const POOL_9_IDENTIFY_TRANSFORM_MCQ = [
  {
    elQ: 'Κάθε σημείο Μ μετακινείται σε θέση Μ′ ώστε ΜΜ′ ＝ u. Ποιος μετασχηματισμός είναι;',
    enQ: 'Each point M moves to M′ such that MM′ ＝ u. Which transformation is this?',
    elAns: 'Παράλληλη μεταφορά κατά διάνυσμα u',
    enAns: 'Translation by vector u',
    elWrong: ['Αξονική συμμετρία', 'Διπλασιασμός σχήματος', 'Δεν είναι ισομετρία'],
    enWrong: ['Axial symmetry', 'Figure doubling', 'Not an isometry'],
    mode: 'translation',
  },
  {
    elQ: 'Κάθε σημείο Μ αντιστοιχίζεται σε σημείο Μ′ ώστε η ευθεία ε να είναι μεσοκάθετος του ΜΜ′. Ποιος μετασχηματισμός είναι;',
    enQ: 'Each point M maps to M′ so that line e is the perpendicular bisector of MM′. Which transformation is this?',
    elAns: 'Αξονική συμμετρία ως προς άξονα ε',
    enAns: 'Axial symmetry across axis e',
    elWrong: ['Παράλληλη μεταφορά κατά διάνυσμα', 'Αλλαγή εμβαδού', 'Δεν διατηρεί γωνίες'],
    enWrong: ['Translation by vector', 'Area change', 'Does not preserve angles'],
    mode: 'reflection',
  },
  {
    elQ: 'Ένα σχήμα μεταφέρεται παράλληλα χωρίς περιστροφή ή κατοπτρισμό, διατηρώντας όλα τα μήκη και τις γωνίες. Πώς χαρακτηρίζεται η αντιστοιχία;',
    enQ: 'A figure shifts parallel to itself without flipping or rotating, keeping all lengths and angles. How is this mapping classified?',
    elAns: 'Παράλληλη μεταφορά (και ισομετρία)',
    enAns: 'Translation (and an isometry)',
    elWrong: ['Μόνο αξονική συμμετρία', 'Μη ισομετρική αντιστοιχία', 'Αλλαγή κλίμακας'],
    enWrong: ['Only axial symmetry', 'Non-isometric mapping', 'Scaling'],
    mode: 'translation',
  },
  {
    elQ: 'Αν ο άξονας ε περνά από τη μέση κάθε ευθύγραμμου τμήματος ΜΜ′ κάθετα σε αυτό, έχουμε:',
    enQ: 'If axis e passes through the midpoint of every segment MM′ perpendicular to it, we have:',
    elAns: 'Αξονική συμμετρία ως προς άξονα ε',
    enAns: 'Axial symmetry across axis e',
    elWrong: ['Παράλληλη μεταφορά', 'Αύξηση μέτρου κατά 2', 'Μείωση εμβαδού'],
    enWrong: ['Translation', 'Magnitude increase by 2', 'Area reduction'],
    mode: 'reflection',
  },
  {
    elQ: 'Ένα τρίγωνο ΑΒΓ μεταφέρεται κατά διάνυσμα u στο Α′Β′Γ′ με ΑΑ′ ＝ ΒΒ′ ＝ ΓΓ′ ＝ u. Τι είδους μετασχηματισμός είναι;',
    enQ: 'Triangle ABC translates by vector u to A′B′C′ with AA′ ＝ BB′ ＝ CC′ ＝ u. What transformation is this?',
    elAns: 'Παράλληλη μεταφορά κατά διάνυσμα u',
    enAns: 'Translation by vector u',
    elWrong: ['Αξονική συμμετρία', 'Αλλαγή σχήματος', 'Δεν διατηρεί πλευρές'],
    enWrong: ['Axial symmetry', 'Shape change', 'Does not preserve sides'],
    mode: 'translation',
  },
].concat(
  Array.from({ length: 5 }, (_, k) => ({
    elQ: `Σε ισομετρία (${k + 1}η περίπτωση), η απόσταση δύο σημείων Α και Β είναι ίση με την απόσταση Α′Β′. Αυτό ισχύει σε:`,
    enQ: `In an isometry (case ${k + 1}), distance AB equals distance A′B′. This holds in:`,
    elAns: 'Και στην παράλληλη μεταφορά και στην αξονική συμμετρία',
    enAns: 'Both translation and axial symmetry',
    elWrong: ['Μόνο στην παράλληλη μεταφορά', 'Μόνο στην αξονική συμμετρία', 'Σε κανέναν γεωμετρικό μετασχηματισμό'],
    enWrong: ['Translation only', 'Axial symmetry only', 'Neither transformation'],
    mode: k % 2 === 0 ? 'translation' : 'reflection',
  }))
).map((item) => (locale) => {
  const isEn = locale === 'en';
  const correct = isEn ? item.enAns : item.elAns;
  const wrong = isEn ? item.enWrong : item.elWrong;
  return {
    type: 'mcq',
    topic: isEn ? 'IDENTIFY TRANSFORMATION' : 'ΑΝΑΓΝΩΡΙΣΗ ΜΕΤΑΣΧΗΜΑΤΙΣΜΟΥ',
    question: isEn ? item.enQ : item.elQ,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution: `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">${isEn ? 'Conclusion:' : 'Συμπέρασμα:'}</div><div><strong>${correct}</strong>.</div>${buildTransformSvg({ locale, mode: item.mode })}</div>`,
  };
});

// Θέση 10: Πρόβλημα 1 - Δύο Διαδοχικές Παράλληλες Μεταφορές (10 Input)
const POOL_10_PROB_TWO_SHIFTS = Array.from({ length: 10 }, (_, idx) => (locale) => {
  const s1 = 4 + idx;
  const s2 = 3 + (idx % 4);
  const total = s1 + s2;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ • ΔΙΑΔΟΧΙΚΕΣ ΜΕΤΑΦΟΡΕΣ' : 'PROBLEM • SUCCESSIVE TRANSLATIONS',
    question:
      locale === 'el'
        ? `Ένα σημείο Μ μεταφέρεται κατά διάνυσμα u₁ (μέτρου <strong>${numFmt(s1)} cm</strong>) στην ίδια οριζόντια κατεύθυνση και έπειτα κατά διάνυσμα u₂ (μέτρου <strong>${numFmt(s2)} cm</strong>) στην ίδια φορά. Πόσα cm είναι το συνολικό μήκος της μετατόπισης;`
        : `Point M translates by vector u₁ (magnitude <strong>${numFmt(s1)} cm</strong>) along a horizontal line and then by vector u₂ (magnitude <strong>${numFmt(s2)} cm</strong>) in the same sense. What is the total shift distance in cm?`,
    correctAnswer: String(total),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Ίδια διεύθυνση και ίδια φορά ➔ αθροίζονται τα μέτρα.</div><div class="flex flex-wrap items-center gap-1.5"><span>Συνολική μετατόπιση: ${numFmt(s1)} ＋ ${numFmt(s2)} cm</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(total)} cm.</strong></div>${buildTransformSvg({ locale, mode: 'translation', footerText: `${numFmt(s1)} + ${numFmt(s2)} = ${numFmt(total)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Same direction and same sense ➔ magnitudes add.</div><div class="flex flex-wrap items-center gap-1.5"><span>Total shift: ${numFmt(s1)} ＋ ${numFmt(s2)} cm</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(total)} cm.</strong></div>${buildTransformSvg({ locale, mode: 'translation', footerText: `${numFmt(s1)} + ${numFmt(s2)} = ${numFmt(total)} cm` })}</div>`,
  };
});

// Θέση 11: Πρόβλημα 2 - Συμμετρικό Τρίγωνο & Περίμετρος / Πλευρά (10 Input)
const POOL_11_PROB_SYMMETRIC_SIDE = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((side) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ • ΣΥΜΜΕΤΡΙΚΗ ΠΛΕΥΡΑ' : 'PROBLEM • SYMMETRIC SIDE',
    question:
      locale === 'el'
        ? `Στο τρίγωνο ΑΒΓ η πλευρά ΑΒ έχει μήκος <strong>${numFmt(side)} cm</strong>. Αν το τρίγωνο Α′Β′Γ′ είναι συμμετρικό του ΑΒΓ ως προς ευθεία ε, πόσα cm είναι το μήκος της αντίστοιχης πλευράς <strong>Α′Β′</strong>;`
        : `In triangle ABC, side AB measures <strong>${numFmt(side)} cm</strong>. If triangle A′B′C′ is symmetric to ABC across line e, how many cm long is corresponding side <strong>A′B′</strong>?`,
    correctAnswer: String(side),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Η αξονική συμμετρία είναι ισομετρία.</div><div class="flex flex-wrap items-center gap-1.5"><span>Άρα Α′Β′ ＝ ΑΒ</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(side)} cm.</strong></div>${buildTransformSvg({ locale, mode: 'reflection', footerText: `Α′Β′ = ΑΒ = ${numFmt(side)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Axial symmetry is an isometry.</div><div class="flex flex-wrap items-center gap-1.5"><span>Thus A′B′ ＝ AB</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(side)} cm.</strong></div>${buildTransformSvg({ locale, mode: 'reflection', footerText: `A′B′ = AB = ${numFmt(side)} cm` })}</div>`,
  };
});

// Θέση 12: Πρόβλημα 3 - Μεταφορά Τετραγώνου & Εμβαδόν (10 Input)
const POOL_12_PROB_SQUARE_TRANSLATION = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map((side) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const area = side * side;
  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ • ΜΕΤΑΦΟΡΑ ΤΕΤΡΑΓΩΝΟΥ' : 'PROBLEM • TRANSLATING A SQUARE',
    question:
      locale === 'el'
        ? `Ένα τετράγωνο έχει πλευρά <strong>${numFmt(side)} cm</strong> και μεταφέρεται παράλληλα κατά διάνυσμα u. Πόσα τ.εκ. είναι το <strong>εμβαδόν</strong> του μεταφερόμενου τετραγώνου;`
        : `A square has side length <strong>${numFmt(side)} cm</strong> and is translated by vector u. What is the <strong>area</strong> of the translated square in sq. cm?`,
    correctAnswer: String(area),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Η μεταφορά διατηρεί το εμβαδόν (Ε ＝ πλευρά²).</div><div class="flex flex-wrap items-center gap-1.5"><span>Εμβαδόν: ${numFmt(side)}²</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(area)} τ.εκ.</strong></div>${buildTransformSvg({ locale, mode: 'translation', footerText: `Ε = ${numFmt(side)}² = ${numFmt(area)} τ.εκ.` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Translation preserves area (Area ＝ side²).</div><div class="flex flex-wrap items-center gap-1.5"><span>Area: ${numFmt(side)}²</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(area)} sq. cm.</strong></div>${buildTransformSvg({ locale, mode: 'translation', footerText: `Area = ${numFmt(side)}² = ${numFmt(area)} sq. cm` })}</div>`,
  };
});

// Συγκέντρωση των 12 δεξαμενών (10 παραλλαγές η καθεμία)
const POOLS = [
  POOL_1_ISOMETRY_CONCEPTS_MCQ,
  POOL_2_TRANSLATED_SEGMENT,
  POOL_3_SHIFT_MAGNITUDE,
  POOL_4_ANGLE_PRESERVED_MCQ,
  POOL_5_SYMMETRY_TOTAL_DIST,
  POOL_6_DIST_TO_AXIS,
  POOL_7_AREA_PRESERVED,
  POOL_8_PERIMETER_PRESERVED,
  POOL_9_IDENTIFY_TRANSFORM_MCQ,
  POOL_10_PROB_TWO_SHIFTS,
  POOL_11_PROB_SYMMETRIC_SIDE,
  POOL_12_PROB_SQUARE_TRANSLATION,
];

export default function MetasximatismosAsk() {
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
  const pageUrl = `${baseUrl}/b-gymnasiou/25-metasximatismos-ask`;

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
          href="/b-gymnasiou/25-metasximatismos"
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