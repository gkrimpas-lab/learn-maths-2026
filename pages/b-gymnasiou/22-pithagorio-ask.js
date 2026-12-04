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
    unique.add(`${Number(String(correct).replace(/[^0-9.-]/g, '') || 5) + count}`);
    count++;
  }
  return shuffleArray(Array.from(unique));
};

// ============================================================================
// ΔΥΝΑΜΙΚΑ SVG ΣΧΗΜΑΤΑ ΓΙΑ ΤΙΣ ΑΝΑΛΥΤΙΚΕΣ ΛΥΣΕΙΣ ΠΥΘΑΓΟΡΕΙΟΥ ΘΕΩΡΗΜΑΤΟΣ
// ============================================================================
function buildTriangleSvg({
  locale = 'el',
  legA = 3,
  legB = 4,
  hypC = 5,
  isRight = true,
  footerText = '',
  ariaLabel = '',
}) {
  const isEn = locale === 'en';
  const lblA = isEn ? 'a' : 'α';
  const lblB = isEn ? 'b' : 'β';
  const lblC = isEn ? 'c' : 'γ';

  const safeA = Math.max(1, Number(legA) || 3);
  const safeB = Math.max(1, Number(legB) || 4);
  const safeC = Math.max(1, Number(hypC) || 5);

  const maxDim = Math.max(safeA, safeB, safeC, 1);
  const scale = 92 / maxDim;

  const x0 = 125;
  const y0 = 148;
  const x1 = Number((x0 + safeA * scale).toFixed(1));
  const y1 = y0;
  const x2 = x0;
  const y2 = Number((y0 - safeB * scale).toFixed(1));

  const safeAria =
    ariaLabel ||
    (isEn
      ? 'Triangle diagram illustrating side lengths and Pythagorean relation'
      : 'Γεωμετρικό σχήμα τριγώνου με πλευρές και έλεγχο Πυθαγόρειου θεωρήματος');

  const defaultFooter =
    footerText ||
    (isEn
      ? `${lblA} = ${safeA}, ${lblB} = ${safeB}, ${lblC} = ${safeC}`
      : `${lblA} = ${safeA}, ${lblB} = ${safeB}, ${lblC} = ${safeC}`);

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 184" role="img" aria-label="${safeAria}" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        <polygon points="${x0},${y0} ${x1},${y1} ${x2},${y2}" fill="#1e1b4b" fill-opacity="0.75" stroke="${isRight ? '#38bdf8' : '#f43f5e'}" stroke-width="2.6" />
        ${
          isRight
            ? `<polyline points="${x0},${y0 - 11} ${x0 + 11},${y0 - 11} ${x0 + 11},${y0}" fill="none" stroke="#6ee7b7" stroke-width="1.8" />`
            : ''
        }
        <line x1="${x2}" y1="${y2}" x2="${x1}" y2="${y1}" stroke="#f59e0b" stroke-width="3" />
        <text x="${(x0 + x1) / 2}" y="${y0 + 16}" fill="#7dd3fc" font-size="11" font-weight="bold" text-anchor="middle">${lblA} = ${safeA}</text>
        <text x="${x0 - 10}" y="${(y0 + y2) / 2}" fill="#6ee7b7" font-size="11" font-weight="bold" text-anchor="end">${lblB} = ${safeB}</text>
        <text x="${(x1 + x2) / 2 + 10}" y="${(y1 + y2) / 2 - 4}" fill="#fde68a" font-size="11" font-weight="bold">${lblC} = ${safeC}</text>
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
    pageTitle: "Ασκήσεις: Πυθαγόρειο Θεώρημα & Αντίστροφο | Β' Γυμνασίου",
    pageDesc:
      "12 επιλεγμένες ασκήσεις και προβλήματα σε Πυθαγόρειο θεώρημα, υπολογισμό υποτείνουσας ή κάθετης πλευράς, πυθαγόρειες τριάδες και αντίστροφο Πυθαγόρειου θεωρήματος για τη Β' Γυμνασίου.",
    navGrade: "Β' Γυμνασίου",
    theoryBtn: 'ΘΕΩΡΙΑ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Ασκήσεις: Πυθαγόρειο Θεώρημα & Αντίστροφο',
    bannerBadge: "ΚΕΦΑΛΑΙΟ 03 • Β' ΓΥΜΝΑΣΙΟΥ • ΕΞΑΣΚΗΣΗ",
    bannerTitle: 'Πυθαγόρειο Θεώρημα & Αντίστροφο Πυθαγόρειου Θεωρήματος',
    bannerSubtitle:
      'Επίλυσε τις παρακάτω 12 επιλεγμένες ασκήσεις σε ορθογώνια τρίγωνα, υποτείνουσα, κάθετες πλευρές και αντίστροφο Πυθαγόρειο θεώρημα. Στο τέλος πάτησε «ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ» για να δεις τη βαθμολογία σου και αναλυτικές λύσεις με σχήματα.',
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
    schemaDefaultExplanation: 'Αναλυτική επίλυση βήμα προς βήμα σύμφωνα με το Πυθαγόρειο θεώρημα ή το αντίστροφό του.',
  },
  en: {
    pageTitle: 'Exercises: Pythagorean Theorem & Converse | Grade 8',
    pageDesc:
      '12 selected exercises and word problems on the Pythagorean theorem, finding hypotenuse or leg lengths, Pythagorean triples, and the converse of the Pythagorean theorem for Grade 8.',
    navGrade: 'Grade 8',
    theoryBtn: 'THEORY',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Exercises: Pythagorean Theorem & Converse',
    bannerBadge: 'CHAPTER 03 • 8TH GRADE • PRACTICE',
    bannerTitle: 'Pythagorean Theorem & Converse of the Pythagorean Theorem',
    bannerSubtitle:
      'Solve the 12 selected exercises on right triangles, hypotenuse, legs, and the converse of the Pythagorean theorem. Click "CHECK ANSWERS" at the end to see your score and step-by-step solutions with diagrams.',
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
    schemaDefaultExplanation: 'Step-by-step solution based on the Pythagorean theorem or its converse.',
  },
};

// ============================================================================
// 12 ΘΕΜΑΤΙΚΕΣ ΔΕΞΑΜΕΝΕΣ ΕΡΩΤΗΣΕΩΝ (10 ΕΚΔΟΧΕΣ ΑΝΑ ΘΕΣΗ = 120 ΕΡΩΤΗΣΕΙΣ)
// ============================================================================

// Θέση 1: Θεωρητικές Έννοιες Πυθαγόρειου & Αντιστρόφου (10 MCQ)
const POOL_1_CONCEPTS_MCQ = [
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΠΥΘΑΓΟΡΕΙΟ ΘΕΩΡΗΜΑ' : 'PYTHAGOREAN THEOREM',
    question:
      locale === 'el'
        ? 'Σε ένα ορθογώνιο τρίγωνο με κάθετες πλευρές α, β και υποτείνουσα γ, ποια σχέση ισχύει πάντα;'
        : 'In a right triangle with legs a, b and hypotenuse c, which relation always holds?',
    options: makeUniqueOptions(
      locale === 'el' ? 'α² ＋ β² ＝ γ²' : 'a² ＋ b² ＝ c²',
      locale === 'el' ? ['α ＋ β ＝ γ', 'α² － β² ＝ γ²', '2α ＋ 2β ＝ γ²'] : ['a ＋ b ＝ c', 'a² － b² ＝ c²', '2a ＋ 2b ＝ c²']
    ),
    correctAnswer: locale === 'el' ? 'α² ＋ β² ＝ γ²' : 'a² ＋ b² ＝ c²',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Πυθαγόρειο Θεώρημα:</div><div>Το τετράγωνο της υποτείνουσας ισούται με το άθροισμα των τετραγώνων των δύο καθέτων πλευρών: <strong>α² ＋ β² ＝ γ²</strong>.</div>${buildTriangleSvg({ locale, legA: 3, legB: 4, hypC: 5, isRight: true, footerText: 'α² + β² = γ² (3² + 4² = 5²)' })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Pythagorean Theorem:</div><div>The square of the hypotenuse equals the sum of the squares of the two legs: <strong>a² ＋ b² ＝ c²</strong>.</div>${buildTriangleSvg({ locale, legA: 3, legB: 4, hypC: 5, isRight: true, footerText: 'a² + b² = c² (3² + 4² = 5²)' })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΥΠΟΤΕΙΝΟΥΣΑ ΟΡΘΟΓΩΝΙΟΥ ΤΡΙΓΩΝΟΥ' : 'HYPOTENUSE OF RIGHT TRIANGLE',
    question:
      locale === 'el'
        ? 'Πώς ονομάζεται η πλευρά ενός ορθογώνιου τριγώνου που βρίσκεται <strong>απέναντι από την ορθή γωνία</strong>;'
        : 'What is the side of a right triangle called that lies <strong>opposite the right angle</strong>?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Υποτείνουσα' : 'Hypotenuse',
      locale === 'el' ? ['Κάθετη πλευρά', 'Βάση τριγώνου', 'Διάμεσος'] : ['Leg', 'Base', 'Median']
    ),
    correctAnswer: locale === 'el' ? 'Υποτείνουσα' : 'Hypotenuse',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Υποτείνουσα:</div><div>Η πλευρά απέναντι από τη γωνία των 90° λέγεται <strong>υποτείνουσα</strong> και είναι πάντοτε η μεγαλύτερη πλευρά του ορθογώνιου τριγώνου.</div>${buildTriangleSvg({ locale, legA: 6, legB: 8, hypC: 10, isRight: true })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Hypotenuse:</div><div>The side opposite the 90° angle is called the <strong>hypotenuse</strong> and is always the longest side of a right triangle.</div>${buildTriangleSvg({ locale, legA: 6, legB: 8, hypC: 10, isRight: true })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΑΝΤΙΣΤΡΟΦΟ ΠΥΘΑΓΟΡΕΙΟΥ' : 'CONVERSE OF PYTHAGOREAN',
    question:
      locale === 'el'
        ? 'Τι μας επιτρέπει να συμπεράνουμε το <strong>αντίστροφο Πυθαγόρειο θεώρημα</strong> όταν σε ένα τρίγωνο με πλευρές α, β και μεγαλύτερη πλευρά γ ισχύει α² ＋ β² ＝ γ²;'
        : 'What does the <strong>converse of the Pythagorean theorem</strong> allow us to conclude when a triangle with sides a, b and longest side c satisfies a² ＋ b² ＝ c²?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Ότι το τρίγωνο είναι ορθογώνιο' : 'That the triangle is right-angled',
      locale === 'el'
        ? ['Ότι το τρίγωνο είναι ισόπλευρο', 'Ότι το τρίγωνο είναι οξυγώνιο', 'Ότι α ＝ β ＝ γ']
        : ['That the triangle is equilateral', 'That the triangle is acute', 'That a ＝ b ＝ c']
    ),
    correctAnswer:
      locale === 'el' ? 'Ότι το τρίγωνο είναι ορθογώνιο' : 'That the triangle is right-angled',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Αντίστροφο Πυθαγόρειο Θεώρημα:</div><div>Αν σε ένα τρίγωνο ισχύει α² ＋ β² ＝ γ², τότε το τρίγωνο είναι <strong>ορθογώνιο</strong> με υποτείνουσα γ.</div>${buildTriangleSvg({ locale, legA: 5, legB: 12, hypC: 13, isRight: true, footerText: '5² + 12² = 13² ➔ Ορθογώνιο τρίγωνο' })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Converse Theorem:</div><div>If a triangle satisfies a² ＋ b² ＝ c², then the triangle is <strong>right-angled</strong> with hypotenuse c.</div>${buildTriangleSvg({ locale, legA: 5, legB: 12, hypC: 13, isRight: true, footerText: '5² + 12² = 13² ➔ Right triangle' })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΠΥΘΑΓΟΡΕΙΕΣ ΤΡΙΑΔΕΣ' : 'PYTHAGOREAN TRIPLES',
    question:
      locale === 'el'
        ? 'Ποια από τις παρακάτω τριάδες μηκών πλευρών ορίζει <strong>ορθογώνιο τρίγωνο</strong>;'
        : 'Which of the following side-length triples forms a <strong>right triangle</strong>?',
    options: makeUniqueOptions('5 cm, 12 cm, 13 cm', ['4 cm, 5 cm, 6 cm', '3 cm, 5 cm, 7 cm', '6 cm, 7 cm, 9 cm']),
    correctAnswer: '5 cm, 12 cm, 13 cm',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Έλεγχος (5, 12, 13):</div><div>Ισχύει 5² ＋ 12² ＝ 25 ＋ 144 ＝ 169 ＝ 13², άρα ορίζει <strong>ορθογώνιο τρίγωνο</strong>.</div>${buildTriangleSvg({ locale, legA: 5, legB: 12, hypC: 13, isRight: true })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Check (5, 12, 13):</div><div>Since 5² ＋ 12² ＝ 25 ＋ 144 ＝ 169 ＝ 13², it forms a <strong>right triangle</strong>.</div>${buildTriangleSvg({ locale, legA: 5, legB: 12, hypC: 13, isRight: true })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΜΗ ΟΡΘΟΓΩΝΙΟ ΤΡΙΓΩΝΟ' : 'NON-RIGHT TRIANGLE',
    question:
      locale === 'el'
        ? 'Αν σε ένα τρίγωνο με πλευρές 4, 5 και 6 έχουμε 4² ＋ 5² ＝ 41 και 6² ＝ 36, τι συμπεραίνουμε;'
        : 'If in a triangle with sides 4, 5, and 6 we have 4² ＋ 5² ＝ 41 and 6² ＝ 36, what do we conclude?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Δεν είναι ορθογώνιο (41 ≠ 36)' : 'Not a right triangle (41 ≠ 36)',
      locale === 'el' ? ['Είναι ορθογώνιο', 'Είναι ισόπλευρο', 'Είναι αμβλυγώνιο'] : ['It is right-angled', 'It is equilateral', 'It is obtuse']
    ),
    correctAnswer:
      locale === 'el' ? 'Δεν είναι ορθογώνιο (41 ≠ 36)' : 'Not a right triangle (41 ≠ 36)',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Αντίστροφο Πυθαγόρειο:</div><div>Επειδή 4² ＋ 5² ＝ 41 και 6² ＝ 36 (41 ≠ 36), το τρίγωνο <strong>δεν είναι ορθογώνιο</strong>.</div>${buildTriangleSvg({ locale, legA: 4, legB: 5, hypC: 6, isRight: false, footerText: '4² + 5² = 41 ≠ 36 = 6² ➔ Όχι ορθογώνιο' })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Converse Check:</div><div>Since 4² ＋ 5² ＝ 41 and 6² ＝ 36 (41 ≠ 36), the triangle is <strong>not right-angled</strong>.</div>${buildTriangleSvg({ locale, legA: 4, legB: 5, hypC: 6, isRight: false, footerText: '4² + 5² = 41 ≠ 36 = 6² ➔ Not right' })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΕΥΡΕΣΗ ΚΑΘΕΤΗΣ' : 'FINDING A LEG',
    question:
      locale === 'el'
        ? 'Σε ορθογώνιο τρίγωνο με κάθετες α, β και υποτείνουσα γ, πώς γράφεται ο τύπος για το <strong>β²</strong>;'
        : 'In a right triangle with legs a, b and hypotenuse c, how is <strong>b²</strong> expressed?',
    options: makeUniqueOptions(
      locale === 'el' ? 'β² ＝ γ² － α²' : 'b² ＝ c² － a²',
      locale === 'el' ? ['β² ＝ γ² ＋ α²', 'β² ＝ α² － γ²', 'β² ＝ (γ － α)²'] : ['b² ＝ c² ＋ a²', 'b² ＝ a² － c²', 'b² ＝ (c － a)²']
    ),
    correctAnswer: locale === 'el' ? 'β² ＝ γ² － α²' : 'b² ＝ c² － a²',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Μεταφορά Όρων:</div><div>Από το α² ＋ β² ＝ γ² αφαιρούμε α² και στα δύο μέλη: <strong>β² ＝ γ² － α²</strong>.</div>${buildTriangleSvg({ locale, legA: 6, legB: 8, hypC: 10, isRight: true })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Rearranging:</div><div>From a² ＋ b² ＝ c², subtract a² from both sides: <strong>b² ＝ c² － a²</strong>.</div>${buildTriangleSvg({ locale, legA: 6, legB: 8, hypC: 10, isRight: true })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΜΕΓΑΛΥΤΕΡΗ ΠΛΕΥΡΑ' : 'LONGEST SIDE',
    question:
      locale === 'el'
        ? 'Ποια πλευρά είναι πάντοτε η μεγαλύτερη σε ένα ορθογώνιο τρίγωνο;'
        : 'Which side is always the longest in a right triangle?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Η υποτείνουσα' : 'The hypotenuse',
      locale === 'el' ? ['Η μικρότερη κάθετη πλευρά', 'Κάθε κάθετη πλευρά', 'Καμία, εξαρτάται από το χρώμα'] : ['The shorter leg', 'Either leg', 'None']
    ),
    correctAnswer: locale === 'el' ? 'Η υποτείνουσα' : 'The hypotenuse',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Ιδιότητα Υποτείνουσας:</div><div>Επειδή γ² ＝ α² ＋ β², η υποτείνουσα γ είναι μεγαλύτερη από καθεμία από τις δύο κάθετες πλευρές α και β.</div>${buildTriangleSvg({ locale, legA: 3, legB: 4, hypC: 5, isRight: true })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Hypotenuse Property:</div><div>Since c² ＝ a² ＋ b², hypotenuse c is longer than each of legs a and b.</div>${buildTriangleSvg({ locale, legA: 3, legB: 4, hypC: 5, isRight: true })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΠΟΛΛΑΠΛΑΣΙΑ ΠΥΘΑΓΟΡΕΙΑΣ ΤΡΙΑΔΑΣ' : 'MULTIPLE OF PYTHAGOREAN TRIPLE',
    question:
      locale === 'el'
        ? 'Αν πολλαπλασιάσουμε τις πλευρές του ορθογώνιου τριγώνου (3, 4, 5) επί 2, παίρνουμε την τριάδα (6, 8, 10). Τι τρίγωνο σχηματίζει;'
        : 'Multiplying the sides of right triangle (3, 4, 5) by 2 gives (6, 8, 10). What kind of triangle does it form?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Ορθογώνιο τρίγωνο' : 'Right triangle',
      locale === 'el' ? ['Ισόπλευρο τρίγωνο', 'Αμβλυγώνιο τρίγωνο', 'Δεν σχηματίζει τρίγωνο'] : ['Equilateral triangle', 'Obtuse triangle', 'Not a triangle']
    ),
    correctAnswer: locale === 'el' ? 'Ορθογώνιο τρίγωνο' : 'Right triangle',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Έλεγχος (6, 8, 10):</div><div>Ισχύει 6² ＋ 8² ＝ 36 ＋ 64 ＝ 100 ＝ 10², άρα σχηματίζει <strong>ορθογώνιο τρίγωνο</strong>.</div>${buildTriangleSvg({ locale, legA: 6, legB: 8, hypC: 10, isRight: true })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Check (6, 8, 10):</div><div>Since 6² ＋ 8² ＝ 36 ＋ 64 ＝ 100 ＝ 10², it forms a <strong>right triangle</strong>.</div>${buildTriangleSvg({ locale, legA: 6, legB: 8, hypC: 10, isRight: true })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΟΡΘΗ ΓΩΝΙΑ ΣΤΟ ΑΝΤΙΣΤΡΟΦΟ' : 'RIGHT ANGLE IN CONVERSE',
    question:
      locale === 'el'
        ? 'Αν σε ένα τρίγωνο με πλευρές α, β και γ ισχύει α² ＋ β² ＝ γ², πού βρίσκεται η ορθή γωνία (90°);'
        : 'If a triangle with sides a, b, and c satisfies a² ＋ b² ＝ c², where is the 90° right angle located?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Απέναντι από την πλευρά γ' : 'Opposite side c',
      locale === 'el' ? ['Απέναντι από την πλευρά α', 'Απέναντι από την πλευρά β', 'Δεν υπάρχει ορθή γωνία'] : ['Opposite side a', 'Opposite side b', 'No right angle']
    ),
    correctAnswer: locale === 'el' ? 'Απέναντι από την πλευρά γ' : 'Opposite side c',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Θέση Ορθής Γωνίας:</div><div>Σύμφωνα με το αντίστροφο Πυθαγόρειο θεώρημα, η ορθή γωνία βρίσκεται <strong>απέναντι από τη μεγαλύτερη πλευρά γ</strong> (την υποτείνουσα).</div>${buildTriangleSvg({ locale, legA: 3, legB: 4, hypC: 5, isRight: true })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Right Angle Position:</div><div>By the converse of the Pythagorean theorem, the right angle lies <strong>opposite the longest side c</strong> (the hypotenuse).</div>${buildTriangleSvg({ locale, legA: 3, legB: 4, hypC: 5, isRight: true })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΕΦΑΡΜΟΓΗ ΤΟΥ ΑΝΤΙΣΤΡΟΦΟΥ' : 'PURPOSE OF CONVERSE',
    question:
      locale === 'el'
        ? 'Ποιος είναι ο βασικός σκοπός χρήσης του <strong>αντίστροφου Πυθαγόρειου θεωρήματος</strong>;'
        : 'What is the main purpose of using the <strong>converse of the Pythagorean theorem</strong>?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Να ελέγξουμε αν ένα τρίγωνο είναι ορθογώνιο γνωρίζοντας τις πλευρές του' : 'To test whether a triangle is right-angled given its side lengths',
      locale === 'el'
        ? ['Να υπολογίσουμε το εμβαδόν κύκλου', 'Να βρούμε την κεντρική γωνία πολυγώνου', 'Να μετρήσουμε τόξο κύκλου']
        : ['To compute circle area', 'To find a polygon central angle', 'To measure a circle arc']
    ),
    correctAnswer:
      locale === 'el' ? 'Να ελέγξουμε αν ένα τρίγωνο είναι ορθογώνιο γνωρίζοντας τις πλευρές του' : 'To test whether a triangle is right-angled given its side lengths',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Χρήση Αντιστρόφου:</div><div>Όταν γνωρίζουμε τα μήκη των τριών πλευρών ενός τριγώνου και θέλουμε να ελέγξουμε αν σχηματίζει ορθή γωνία, εφαρμόζουμε το <strong>αντίστροφο Πυθαγόρειο θεώρημα</strong>.</div>${buildTriangleSvg({ locale, legA: 8, legB: 15, hypC: 17, isRight: true, footerText: '8² + 15² = 64 + 225 = 289 = 17²' })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Using the Converse:</div><div>When all three side lengths are known and we want to check for a right angle, we apply the <strong>converse of the Pythagorean theorem</strong>.</div>${buildTriangleSvg({ locale, legA: 8, legB: 15, hypC: 17, isRight: true, footerText: '8² + 15² = 64 + 225 = 289 = 17²' })}</div>`,
  }),
];

// Θέση 2: Υπολογισμός Υποτείνουσας γ από Κάθετες α, β (10 Input)
const POOL_2_HYPOTENUSE_CALC = [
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
].map((item) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const sqA = item.a * item.a;
  const sqB = item.b * item.b;
  const sum = sqA + sqB;

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΥΠΟΛΟΓΙΣΜΟΣ ΥΠΟΤΕΙΝΟΥΣΑΣ' : 'HYPOTENUSE CALCULATION',
    question:
      locale === 'el'
        ? `Σε ένα ορθογώνιο τρίγωνο οι κάθετες πλευρές έχουν μήκη <strong>α ＝ ${numFmt(item.a)} cm</strong> και <strong>β ＝ ${numFmt(item.b)} cm</strong>. Ποιο είναι το μήκος της υποτείνουσας <strong>γ</strong> σε cm;`
        : `In a right triangle, the legs measure <strong>a ＝ ${numFmt(item.a)} cm</strong> and <strong>b ＝ ${numFmt(item.b)} cm</strong>. What is the length of the hypotenuse <strong>c</strong> in cm?`,
    correctAnswer: String(item.c),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Πυθαγόρειο Θεώρημα: γ² ＝ α² ＋ β².</div><div class="flex flex-wrap items-center gap-1.5"><span>γ² ＝ ${numFmt(item.a)}² ＋ ${numFmt(item.b)}² ＝ ${numFmt(sqA)} ＋ ${numFmt(sqB)}</span><span class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(sum)}.</span></div><div class="flex flex-wrap items-center gap-1.5"><span>Παίρνουμε ρίζα: γ ＝ √${numFmt(sum)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.c)} cm.</strong></div>${buildTriangleSvg({ locale, legA: item.a, legB: item.b, hypC: item.c, isRight: true })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Pythagorean Theorem: c² ＝ a² ＋ b².</div><div class="flex flex-wrap items-center gap-1.5"><span>c² ＝ ${numFmt(item.a)}² ＋ ${numFmt(item.b)}² ＝ ${numFmt(sqA)} ＋ ${numFmt(sqB)}</span><span class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(sum)}.</span></div><div class="flex flex-wrap items-center gap-1.5"><span>Take square root: c ＝ √${numFmt(sum)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.c)} cm.</strong></div>${buildTriangleSvg({ locale, legA: item.a, legB: item.b, hypC: item.c, isRight: true })}</div>`,
  };
});

// Θέση 3: Υπολογισμός Κάθετης Πλευράς από Υποτείνουσα & Άλλη Κάθετη (10 Input)
const POOL_3_LEG_CALC = [
  { a: 3, c: 5, b: 4 },
  { a: 6, c: 10, b: 8 },
  { a: 5, c: 13, b: 12 },
  { a: 8, c: 17, b: 15 },
  { a: 9, c: 15, b: 12 },
  { a: 12, c: 20, b: 16 },
  { a: 7, c: 25, b: 24 },
  { a: 10, c: 26, b: 24 },
  { a: 15, c: 25, b: 20 },
  { a: 18, c: 30, b: 24 },
].map((item) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const sqA = item.a * item.a;
  const sqC = item.c * item.c;
  const diff = sqC - sqA;

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΥΠΟΛΟΓΙΣΜΟΣ ΚΑΘΕΤΗΣ ΠΛΕΥΡΑΣ' : 'LEG CALCULATION',
    question:
      locale === 'el'
        ? `Σε ορθογώνιο τρίγωνο η υποτείνουσα είναι <strong>γ ＝ ${numFmt(item.c)} cm</strong> και η μία κάθετη πλευρά είναι <strong>α ＝ ${numFmt(item.a)} cm</strong>. Ποιο είναι το μήκος της άλλης κάθετης πλευράς <strong>β</strong> σε cm;`
        : `In a right triangle, the hypotenuse is <strong>c ＝ ${numFmt(item.c)} cm</strong> and one leg is <strong>a ＝ ${numFmt(item.a)} cm</strong>. What is the length of the other leg <strong>b</strong> in cm?`,
    correctAnswer: String(item.b),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">β² ＝ γ² － α².</div><div class="flex flex-wrap items-center gap-1.5"><span>β² ＝ ${numFmt(item.c)}² － ${numFmt(item.a)}² ＝ ${numFmt(sqC)} － ${numFmt(sqA)}</span><span class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(diff)}.</span></div><div class="flex flex-wrap items-center gap-1.5"><span>Παίρνουμε ρίζα: β ＝ √${numFmt(diff)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.b)} cm.</strong></div>${buildTriangleSvg({ locale, legA: item.a, legB: item.b, hypC: item.c, isRight: true })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">b² ＝ c² － a².</div><div class="flex flex-wrap items-center gap-1.5"><span>b² ＝ ${numFmt(item.c)}² － ${numFmt(item.a)}² ＝ ${numFmt(sqC)} － ${numFmt(sqA)}</span><span class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(diff)}.</span></div><div class="flex flex-wrap items-center gap-1.5"><span>Take square root: b ＝ √${numFmt(diff)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.b)} cm.</strong></div>${buildTriangleSvg({ locale, legA: item.a, legB: item.b, hypC: item.c, isRight: true })}</div>`,
  };
});

// Θέση 4: Έλεγχος Αν Τριάδα Πλευρών Ορίζει Ορθογώνιο Τρίγωνο (10 MCQ)
const POOL_4_CONVERSE_CHECK_MCQ = [
  { s1: 3, s2: 4, s3: 5, isRight: true },
  { s1: 4, s2: 5, s3: 6, isRight: false },
  { s1: 6, s2: 8, s3: 10, isRight: true },
  { s1: 5, s2: 6, s3: 8, isRight: false },
  { s1: 5, s2: 12, s3: 13, isRight: true },
  { s1: 7, s2: 8, s3: 10, isRight: false },
  { s1: 8, s2: 15, s3: 17, isRight: true },
  { s1: 3, s2: 6, s3: 7, isRight: false },
  { s1: 9, s2: 12, s3: 15, isRight: true },
  { s1: 6, s2: 9, s3: 11, isRight: false },
].map((item) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const left = item.s1 * item.s1 + item.s2 * item.s2;
  const right = item.s3 * item.s3;
  const correct = locale === 'el'
    ? (item.isRight ? 'Ναι, είναι ορθογώνιο' : 'Όχι, δεν είναι ορθογώνιο')
    : (item.isRight ? 'Yes, it is a right triangle' : 'No, it is not a right triangle');

  return {
    type: 'mcq',
    topic: locale === 'el' ? 'ΑΝΤΙΣΤΡΟΦΟ ΠΥΘΑΓΟΡΕΙΟΥ' : 'CONVERSE TEST',
    question:
      locale === 'el'
        ? `Ένα τρίγωνο έχει πλευρές <strong>${numFmt(item.s1)} cm</strong>, <strong>${numFmt(item.s2)} cm</strong> και <strong>${numFmt(item.s3)} cm</strong>. Είναι ορθογώνιο;`
        : `A triangle has sides of <strong>${numFmt(item.s1)} cm</strong>, <strong>${numFmt(item.s2)} cm</strong>, and <strong>${numFmt(item.s3)} cm</strong>. Is it a right triangle?`,
    options: makeUniqueOptions(
      correct,
      locale === 'el'
        ? ['Ναι, είναι ορθογώνιο', 'Όχι, δεν είναι ορθογώνιο', 'Είναι ισόπλευρο']
        : ['Yes, it is a right triangle', 'No, it is not a right triangle', 'It is equilateral']
    ),
    correctAnswer: correct,
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">${numFmt(item.s1)}² ＋ ${numFmt(item.s2)}² ＝ ${numFmt(left)} και ${numFmt(item.s3)}² ＝ ${numFmt(right)}.</div><div>Επειδή ${numFmt(left)} ${item.isRight ? '＝' : '≠'} ${numFmt(right)}, το τρίγωνο <strong>${item.isRight ? 'είναι ορθογώνιο' : 'δεν είναι ορθογώνιο'}</strong>.</div>${buildTriangleSvg({ locale, legA: item.s1, legB: item.s2, hypC: item.s3, isRight: item.isRight, footerText: `${numFmt(left)} ${item.isRight ? '=' : '≠'} ${numFmt(right)}` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">${numFmt(item.s1)}² ＋ ${numFmt(item.s2)}² ＝ ${numFmt(left)} and ${numFmt(item.s3)}² ＝ ${numFmt(right)}.</div><div>Since ${numFmt(left)} ${item.isRight ? '＝' : '≠'} ${numFmt(right)}, the triangle is <strong>${item.isRight ? 'a right triangle' : 'not a right triangle'}</strong>.</div>${buildTriangleSvg({ locale, legA: item.s1, legB: item.s2, hypC: item.s3, isRight: item.isRight, footerText: `${numFmt(left)} ${item.isRight ? '=' : '≠'} ${numFmt(right)}` })}</div>`,
  };
});

// Θέση 5: Άθροισμα Τετραγώνων Καθέτων α² + β² (10 Input)
const POOL_5_SUM_OF_SQUARES = [
  { a: 3, b: 4 },
  { a: 5, b: 12 },
  { a: 6, b: 8 },
  { a: 8, b: 15 },
  { a: 7, b: 24 },
  { a: 2, b: 3 },
  { a: 4, b: 5 },
  { a: 1, b: 2 },
  { a: 6, b: 7 },
  { a: 9, b: 12 },
].map((item) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const sqA = item.a * item.a;
  const sqB = item.b * item.b;
  const sum = sqA + sqB;
  const cApprox = Math.round(Math.sqrt(sum) * 10) / 10;

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΑΘΡΟΙΣΜΑ ΤΕΤΡΑΓΩΝΩΝ' : 'SUM OF SQUARES',
    question:
      locale === 'el'
        ? `Σε ορθογώνιο τρίγωνο οι κάθετες πλευρές είναι <strong>α ＝ ${numFmt(item.a)}</strong> και <strong>β ＝ ${numFmt(item.b)}</strong>. Πόσο ισούται το άθροισμα <strong>α² ＋ β²</strong>;`
        : `In a right triangle, the legs are <strong>a ＝ ${numFmt(item.a)}</strong> and <strong>b ＝ ${numFmt(item.b)}</strong>. What is the sum <strong>a² ＋ b²</strong>?`,
    correctAnswer: String(sum),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">α² ＋ β² ＝ ${numFmt(item.a)}² ＋ ${numFmt(item.b)}².</div><div class="flex flex-wrap items-center gap-1.5"><span>Υπολογίζουμε: ${numFmt(sqA)} ＋ ${numFmt(sqB)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(sum)}.</strong></div>${buildTriangleSvg({ locale, legA: item.a, legB: item.b, hypC: cApprox, isRight: true, footerText: `α² + β² = ${numFmt(sqA)} + ${numFmt(sqB)} = ${numFmt(sum)}` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">a² ＋ b² ＝ ${numFmt(item.a)}² ＋ ${numFmt(item.b)}².</div><div class="flex flex-wrap items-center gap-1.5"><span>Calculate: ${numFmt(sqA)} ＋ ${numFmt(sqB)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(sum)}.</strong></div>${buildTriangleSvg({ locale, legA: item.a, legB: item.b, hypC: cApprox, isRight: true, footerText: `a² + b² = ${numFmt(sqA)} + ${numFmt(sqB)} = ${numFmt(sum)}` })}</div>`,
  };
});

// Θέση 6: Εύρεση Αγνώστου x με Πυθαγόρειο Θεώρημα (10 Input)
const POOL_6_UNKNOWN_X_PYTHAGORAS = [
  { a: 6, b: 8, x: 10, askHyp: true },
  { a: 9, b: 12, x: 15, askHyp: true },
  { a: 12, b: 16, x: 20, askHyp: true },
  { a: 15, b: 20, x: 25, askHyp: true },
  { a: 8, b: 15, x: 17, askHyp: true },
  { a: 5, c: 13, x: 12, askHyp: false },
  { a: 8, c: 10, x: 6, askHyp: false },
  { a: 12, c: 15, x: 9, askHyp: false },
  { a: 16, c: 20, x: 12, askHyp: false },
  { a: 24, c: 25, x: 7, askHyp: false },
].map((item) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  if (item.askHyp) {
    const sqA = item.a * item.a;
    const sqB = item.b * item.b;
    const sum = sqA + sqB;
    return {
      type: 'input',
      topic: locale === 'el' ? 'ΕΞΙΣΩΣΗ ΜΕ ΠΥΘΑΓΟΡΕΙΟ' : 'PYTHAGOREAN EQUATION',
      question:
        locale === 'el'
          ? `Σε ορθογώνιο τρίγωνο οι κάθετες πλευρές είναι <strong>${numFmt(item.a)}</strong> και <strong>${numFmt(item.b)}</strong>, ενώ η υποτείνουσα είναι <strong>x</strong>. Βρες την τιμή του <strong>x</strong>.`
          : `In a right triangle, the legs are <strong>${numFmt(item.a)}</strong> and <strong>${numFmt(item.b)}</strong>, and the hypotenuse is <strong>x</strong>. Find the value of <strong>x</strong>.`,
      correctAnswer: String(item.x),
      solution:
        locale === 'el'
          ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">x² ＝ ${numFmt(item.a)}² ＋ ${numFmt(item.b)}² ＝ ${numFmt(sum)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>Άρα x ＝ √${numFmt(sum)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.x)}.</strong></div>${buildTriangleSvg({ locale, legA: item.a, legB: item.b, hypC: item.x, isRight: true })}</div>`
          : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">x² ＝ ${numFmt(item.a)}² ＋ ${numFmt(item.b)}² ＝ ${numFmt(sum)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>So x ＝ √${numFmt(sum)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.x)}.</strong></div>${buildTriangleSvg({ locale, legA: item.a, legB: item.b, hypC: item.x, isRight: true })}</div>`,
    };
  }

  const sqA = item.a * item.a;
  const sqC = item.c * item.c;
  const diff = sqC - sqA;

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΕΞΙΣΩΣΗ ΜΕ ΠΥΘΑΓΟΡΕΙΟ' : 'PYTHAGOREAN EQUATION',
    question:
      locale === 'el'
        ? `Σε ορθογώνιο τρίγωνο η μία κάθετη είναι <strong>${numFmt(item.a)}</strong>, η άλλη κάθετη είναι <strong>x</strong> και η υποτείνουσα είναι <strong>${numFmt(item.c)}</strong>. Βρες την τιμή του <strong>x</strong>.`
        : `In a right triangle, one leg is <strong>${numFmt(item.a)}</strong>, the other leg is <strong>x</strong>, and the hypotenuse is <strong>${numFmt(item.c)}</strong>. Find the value of <strong>x</strong>.`,
    correctAnswer: String(item.x),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">x² ＋ ${numFmt(item.a)}² ＝ ${numFmt(item.c)}² ➔ x² ＝ ${numFmt(sqC)} － ${numFmt(sqA)} ＝ ${numFmt(diff)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>Άρα x ＝ √${numFmt(diff)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.x)}.</strong></div>${buildTriangleSvg({ locale, legA: item.a, legB: item.x, hypC: item.c, isRight: true })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">x² ＋ ${numFmt(item.a)}² ＝ ${numFmt(item.c)}² ➔ x² ＝ ${numFmt(sqC)} － ${numFmt(sqA)} ＝ ${numFmt(diff)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>So x ＝ √${numFmt(diff)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.x)}.</strong></div>${buildTriangleSvg({ locale, legA: item.a, legB: item.x, hypC: item.c, isRight: true })}</div>`,
  };
});

// Θέση 7: Περίμετρος Ορθογώνιου Τριγώνου (10 Input)
const POOL_7_PERIMETER_RIGHT_TRIANGLE = [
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
].map((item) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const perim = item.a + item.b + item.c;

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΕΡΙΜΕΤΡΟΣ ΤΡΙΓΩΝΟΥ' : 'TRIANGLE PERIMETER',
    question:
      locale === 'el'
        ? `Σε ορθογώνιο τρίγωνο οι κάθετες πλευρές είναι <strong>${numFmt(item.a)} cm</strong> και <strong>${numFmt(item.b)} cm</strong>, ενώ η υποτείνουσα είναι <strong>${numFmt(item.c)} cm</strong>. Ποια είναι η <strong>περίμετρος</strong> του τριγώνου σε cm;`
        : `In a right triangle, the legs are <strong>${numFmt(item.a)} cm</strong> and <strong>${numFmt(item.b)} cm</strong>, and the hypotenuse is <strong>${numFmt(item.c)} cm</strong>. What is the <strong>perimeter</strong> of the triangle in cm?`,
    correctAnswer: String(perim),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Πλευρές: ${numFmt(item.a)} cm, ${numFmt(item.b)} cm, ${numFmt(item.c)} cm.</div><div class="flex flex-wrap items-center gap-1.5"><span>Περίμετρος: Π ＝ ${numFmt(item.a)} ＋ ${numFmt(item.b)} ＋ ${numFmt(item.c)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(perim)} cm.</strong></div>${buildTriangleSvg({ locale, legA: item.a, legB: item.b, hypC: item.c, isRight: true, footerText: `Π = ${numFmt(item.a)} + ${numFmt(item.b)} + ${numFmt(item.c)} = ${numFmt(perim)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Sides: ${numFmt(item.a)} cm, ${numFmt(item.b)} cm, ${numFmt(item.c)} cm.</div><div class="flex flex-wrap items-center gap-1.5"><span>Perimeter: P ＝ ${numFmt(item.a)} ＋ ${numFmt(item.b)} ＋ ${numFmt(item.c)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(perim)} cm.</strong></div>${buildTriangleSvg({ locale, legA: item.a, legB: item.b, hypC: item.c, isRight: true, footerText: `P = ${numFmt(item.a)} + ${numFmt(item.b)} + ${numFmt(item.c)} = ${numFmt(perim)} cm` })}</div>`,
  };
});

// Θέση 8: Εύρεση Τρίτης Πλευράς για Ορθογώνιο Τρίγωνο (10 MCQ)
const POOL_8_MISSING_SIDE_FOR_RIGHT_MCQ = [
  { a: 3, b: 4, ans: '5 cm', wrong: ['6 cm', '7 cm', '12 cm'] },
  { a: 6, b: 8, ans: '10 cm', wrong: ['12 cm', '14 cm', '9 cm'] },
  { a: 5, b: 12, ans: '13 cm', wrong: ['15 cm', '17 cm', '14 cm'] },
  { a: 8, b: 15, ans: '17 cm', wrong: ['19 cm', '20 cm', '21 cm'] },
  { a: 9, b: 12, ans: '15 cm', wrong: ['18 cm', '21 cm', '14 cm'] },
  { a: 7, b: 24, ans: '25 cm', wrong: ['26 cm', '28 cm', '31 cm'] },
  { a: 12, b: 16, ans: '20 cm', wrong: ['22 cm', '24 cm', '28 cm'] },
  { a: 10, b: 24, ans: '26 cm', wrong: ['28 cm', '30 cm', '34 cm'] },
  { a: 15, b: 20, ans: '25 cm', wrong: ['30 cm', '35 cm', '27 cm'] },
  { a: 18, b: 24, ans: '30 cm', wrong: ['32 cm', '36 cm', '42 cm'] },
].map((item) => (locale) => {
  const cVal = Number(item.ans.replace(/[^0-9]/g, ''));
  return {
    type: 'mcq',
    topic: locale === 'el' ? 'ΣΥΜΠΛΗΡΩΣΗ ΤΡΙΑΔΑΣ' : 'COMPLETE RIGHT TRIPLE',
    question:
      locale === 'el'
        ? `Δύο πλευρές ενός ορθογώνιου τριγώνου είναι <strong>${item.a} cm</strong> και <strong>${item.b} cm</strong>. Ποιο μπορεί να είναι το μήκος της τρίτης πλευράς (υποτείνουσας);`
        : `Two sides of a right triangle are <strong>${item.a} cm</strong> and <strong>${item.b} cm</strong>. What can be the length of the third side (hypotenuse)?`,
    options: makeUniqueOptions(item.ans, item.wrong),
    correctAnswer: item.ans,
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">${item.a}² ＋ ${item.b}² ＝ ${cVal}².</div><div>Η υποτείνουσα ισούται με <strong>${item.ans}</strong>.</div>${buildTriangleSvg({ locale, legA: item.a, legB: item.b, hypC: cVal, isRight: true })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">${item.a}² ＋ ${item.b}² ＝ ${cVal}².</div><div>The hypotenuse equals <strong>${item.ans}</strong>.</div>${buildTriangleSvg({ locale, legA: item.a, legB: item.b, hypC: cVal, isRight: true })}</div>`,
  };
});

// Θέση 9: Εμβαδόν Τετραγώνου Υποτείνουσας (10 Input)
const POOL_9_HYPOTENUSE_SQUARE_AREA = [
  { a: 3, b: 4, areaC: 25, c: 5 },
  { a: 6, b: 8, areaC: 100, c: 10 },
  { a: 5, b: 12, areaC: 169, c: 13 },
  { a: 8, b: 15, areaC: 289, c: 17 },
  { a: 9, b: 12, areaC: 225, c: 15 },
  { a: 7, b: 24, areaC: 625, c: 25 },
  { a: 1, b: 1, areaC: 2, c: 1.4 },
  { a: 2, b: 4, areaC: 20, c: 4.5 },
  { a: 3, b: 6, areaC: 45, c: 6.7 },
  { a: 4, b: 8, areaC: 80, c: 8.9 },
].map((item) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const sqA = item.a * item.a;
  const sqB = item.b * item.b;

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΕΜΒΑΔΟΝ ΤΕΤΡΑΓΩΝΟΥ ΥΠΟΤΕΙΝΟΥΣΑΣ' : 'HYPOTENUSE SQUARE AREA',
    question:
      locale === 'el'
        ? `Πάνω στις κάθετες πλευρές ενός ορθογώνιου τριγώνου (μήκους <strong>${numFmt(item.a)} cm</strong> και <strong>${numFmt(item.b)} cm</strong>) σχηματίζονται τετράγωνα. Πόσο είναι το <strong>εμβαδόν</strong> του τετραγώνου που σχηματίζεται πάνω στην υποτείνουσα (σε τ.εκ.);`
        : `Squares are drawn on the legs of a right triangle (lengths <strong>${numFmt(item.a)} cm</strong> and <strong>${numFmt(item.b)} cm</strong>). What is the <strong>area</strong> of the square on the hypotenuse (in sq. cm)?`,
    correctAnswer: String(item.areaC),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Εμβαδόν υποτείνουσας ＝ Εμβαδόν α ＋ Εμβαδόν β.</div><div class="flex flex-wrap items-center gap-1.5"><span>Υπολογίζουμε: ${numFmt(item.a)}² ＋ ${numFmt(item.b)}² ＝ ${numFmt(sqA)} ＋ ${numFmt(sqB)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.areaC)} τ.εκ.</strong></div>${buildTriangleSvg({ locale, legA: item.a, legB: item.b, hypC: item.c, isRight: true, footerText: `Εμβαδόν γ = ${numFmt(sqA)} + ${numFmt(sqB)} = ${numFmt(item.areaC)}` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Hypotenuse square area ＝ Area a ＋ Area b.</div><div class="flex flex-wrap items-center gap-1.5"><span>Calculate: ${numFmt(item.a)}² ＋ ${numFmt(item.b)}² ＝ ${numFmt(sqA)} ＋ ${numFmt(sqB)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.areaC)} sq. cm.</strong></div>${buildTriangleSvg({ locale, legA: item.a, legB: item.b, hypC: item.c, isRight: true, footerText: `Area c = ${numFmt(sqA)} + ${numFmt(sqB)} = ${numFmt(item.areaC)}` })}</div>`,
  };
});

// Θέση 10: Έλεγχος Αν Τρίγωνο Είναι Ορθογώνιο σε Δεδομένη Τριάδα (10 Input - Υπολογισμός α² + β²)
const POOL_10_CONVERSE_LEFT_SUM = [
  { s1: 3, s2: 4, s3: 5 },
  { s1: 6, s2: 8, s3: 10 },
  { s1: 5, s2: 12, s3: 13 },
  { s1: 8, s2: 15, s3: 17 },
  { s1: 9, s2: 12, s3: 15 },
  { s1: 12, s2: 16, s3: 20 },
  { s1: 7, s2: 24, s3: 25 },
  { s1: 10, s2: 24, s3: 26 },
  { s1: 15, s2: 20, s3: 25 },
  { s1: 18, s2: 24, s3: 30 },
].map((item) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const sq1 = item.s1 * item.s1;
  const sq2 = item.s2 * item.s2;
  const sum = sq1 + sq2;

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΕΛΕΓΧΟΣ ΜΕ ΑΝΤΙΣΤΡΟΦΟ' : 'CONVERSE SUM CHECK',
    question:
      locale === 'el'
        ? `Για να ελέγξουμε με το αντίστροφο Πυθαγόρειο θεώρημα αν το τρίγωνο με πλευρές <strong>${numFmt(item.s1)}</strong>, <strong>${numFmt(item.s2)}</strong> και <strong>${numFmt(item.s3)}</strong> είναι ορθογώνιο, πόσο είναι το άθροισμα <strong>${numFmt(item.s1)}² ＋ ${numFmt(item.s2)}²</strong>;`
        : `To test with the converse of the Pythagorean theorem whether the triangle with sides <strong>${numFmt(item.s1)}</strong>, <strong>${numFmt(item.s2)}</strong>, and <strong>${numFmt(item.s3)}</strong> is right-angled, what is the sum <strong>${numFmt(item.s1)}² ＋ ${numFmt(item.s2)}²</strong>?`,
    correctAnswer: String(sum),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Άθροισμα δύο μικρότερων τετραγώνων:</div><div class="flex flex-wrap items-center gap-1.5"><span>${numFmt(item.s1)}² ＋ ${numFmt(item.s2)}² ＝ ${numFmt(sq1)} ＋ ${numFmt(sq2)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(sum)}</strong><span>(που ισούται με ${numFmt(item.s3)}²).</span></div>${buildTriangleSvg({ locale, legA: item.s1, legB: item.s2, hypC: item.s3, isRight: true })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Sum of two smaller squares:</div><div class="flex flex-wrap items-center gap-1.5"><span>${numFmt(item.s1)}² ＋ ${numFmt(item.s2)}² ＝ ${numFmt(sq1)} ＋ ${numFmt(sq2)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(sum)}</strong><span>(which equals ${numFmt(item.s3)}²).</span></div>${buildTriangleSvg({ locale, legA: item.s1, legB: item.s2, hypC: item.s3, isRight: true })}</div>`,
  };
});

// Θέση 11: Πρόβλημα - Σκάλα σε Τοίχο (10 Input)
const POOL_11_PROBLEM_LADDER = [
  { base: 3, hyp: 5, height: 4 },
  { base: 6, hyp: 10, height: 8 },
  { base: 5, hyp: 13, height: 12 },
  { base: 8, hyp: 17, height: 15 },
  { base: 9, hyp: 15, height: 12 },
  { base: 12, hyp: 20, height: 16 },
  { base: 7, hyp: 25, height: 24 },
  { base: 10, hyp: 26, height: 24 },
  { base: 15, hyp: 25, height: 20 },
  { base: 18, hyp: 30, height: 24 },
].map((item) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const sqBase = item.base * item.base;
  const sqHyp = item.hyp * item.hyp;
  const diff = sqHyp - sqBase;

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ: ΣΚΑΛΑ ΣΕ ΤΟΙΧΟ' : 'PROBLEM: LADDER AGAINST WALL',
    question:
      locale === 'el'
        ? `Μια σκάλα μήκους <strong>${numFmt(item.hyp)} m</strong> ακουμπά σε κατακόρυφο τοίχο, ενώ η βάση της απέχει <strong>${numFmt(item.base)} m</strong> από τον τοίχο. Σε τι ύψος (σε m) φτάνει η κορυφή της σκάλας;`
        : `A ladder of length <strong>${numFmt(item.hyp)} m</strong> leans against a vertical wall with its base <strong>${numFmt(item.base)} m</strong> from the wall. How high (in m) does the top of the ladder reach?`,
    correctAnswer: String(item.height),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">ύψος² ＋ ${numFmt(item.base)}² ＝ ${numFmt(item.hyp)}².</div><div class="flex flex-wrap items-center gap-1.5"><span>ύψος² ＝ ${numFmt(sqHyp)} － ${numFmt(sqBase)}</span><span class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(diff)}.</span></div><div class="flex flex-wrap items-center gap-1.5"><span>ύψος ＝ √${numFmt(diff)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.height)} m.</strong></div>${buildTriangleSvg({ locale, legA: item.base, legB: item.height, hypC: item.hyp, isRight: true, footerText: `Βάση ${numFmt(item.base)} m • Ύψος ${numFmt(item.height)} m • Σκάλα ${numFmt(item.hyp)} m` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">height² ＋ ${numFmt(item.base)}² ＝ ${numFmt(item.hyp)}².</div><div class="flex flex-wrap items-center gap-1.5"><span>height² ＝ ${numFmt(sqHyp)} － ${numFmt(sqBase)}</span><span class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(diff)}.</span></div><div class="flex flex-wrap items-center gap-1.5"><span>height ＝ √${numFmt(diff)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.height)} m.</strong></div>${buildTriangleSvg({ locale, legA: item.base, legB: item.height, hypC: item.hyp, isRight: true, footerText: `Base ${numFmt(item.base)} m • Height ${numFmt(item.height)} m • Ladder ${numFmt(item.hyp)} m` })}</div>`,
  };
});

// Θέση 12: Πρόβλημα - Διαγώνιος Ορθογώνιου Πλαισίου / Γηπέδου (10 Input)
const POOL_12_PROBLEM_DIAGONAL = [
  { w: 6, h: 8, d: 10 },
  { w: 3, h: 4, d: 5 },
  { w: 5, h: 12, d: 13 },
  { w: 8, h: 15, d: 17 },
  { w: 9, h: 12, d: 15 },
  { w: 12, h: 16, d: 20 },
  { w: 7, h: 24, d: 25 },
  { w: 10, h: 24, d: 26 },
  { w: 15, h: 20, d: 25 },
  { w: 18, h: 24, d: 30 },
].map((item) => (locale) => {
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');
  const sqW = item.w * item.w;
  const sqH = item.h * item.h;
  const sum = sqW + sqH;

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ: ΔΙΑΓΩΝΙΟΣ ΟΡΘΟΓΩΝΙΟΥ' : 'PROBLEM: RECTANGLE DIAGONAL',
    question:
      locale === 'el'
        ? `Ένα ορθογώνιο πλαίσιο έχει διαστάσεις <strong>${numFmt(item.w)} m</strong> και <strong>${numFmt(item.h)} m</strong>. Πόσα μέτρα είναι η <strong>διαγώνιος</strong> του πλαισίου;`
        : `A rectangular frame has dimensions <strong>${numFmt(item.w)} m</strong> and <strong>${numFmt(item.h)} m</strong>. How many meters long is the <strong>diagonal</strong> of the frame?`,
    correctAnswer: String(item.d),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Διαγώνιος² ＝ ${numFmt(item.w)}² ＋ ${numFmt(item.h)}².</div><div class="flex flex-wrap items-center gap-1.5"><span>Διαγώνιος² ＝ ${numFmt(sqW)} ＋ ${numFmt(sqH)}</span><span class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(sum)}.</span></div><div class="flex flex-wrap items-center gap-1.5"><span>Διαγώνιος ＝ √${numFmt(sum)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.d)} m.</strong></div>${buildTriangleSvg({ locale, legA: item.w, legB: item.h, hypC: item.d, isRight: true, footerText: `Διαγώνιος = √${numFmt(sum)} = ${numFmt(item.d)} m` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Diagonal² ＝ ${numFmt(item.w)}² ＋ ${numFmt(item.h)}².</div><div class="flex flex-wrap items-center gap-1.5"><span>Diagonal² ＝ ${numFmt(sqW)} ＋ ${numFmt(sqH)}</span><span class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(sum)}.</span></div><div class="flex flex-wrap items-center gap-1.5"><span>Diagonal ＝ √${numFmt(sum)}</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(item.d)} m.</strong></div>${buildTriangleSvg({ locale, legA: item.w, legB: item.h, hypC: item.d, isRight: true, footerText: `Diagonal = √${numFmt(sum)} = ${numFmt(item.d)} m` })}</div>`,
  };
});

// Συγκέντρωση των 12 δεξαμενών (10 παραλλαγές η καθεμία)
const POOLS = [
  POOL_1_CONCEPTS_MCQ,
  POOL_2_HYPOTENUSE_CALC,
  POOL_3_LEG_CALC,
  POOL_4_CONVERSE_CHECK_MCQ,
  POOL_5_SUM_OF_SQUARES,
  POOL_6_UNKNOWN_X_PYTHAGORAS,
  POOL_7_PERIMETER_RIGHT_TRIANGLE,
  POOL_8_MISSING_SIDE_FOR_RIGHT_MCQ,
  POOL_9_HYPOTENUSE_SQUARE_AREA,
  POOL_10_CONVERSE_LEFT_SUM,
  POOL_11_PROBLEM_LADDER,
  POOL_12_PROBLEM_DIAGONAL,
];

export default function PithagorioAsk() {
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
  const pageUrl = `${baseUrl}/b-gymnasiou/22-pithagorio-ask`;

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
          href="/b-gymnasiou/22-pithagorio"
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

              const isProblem = q.id >= 11;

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