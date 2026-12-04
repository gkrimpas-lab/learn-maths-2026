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
    unique.add(`${Number(String(correct).replace(/[^0-9.-]/g, '') || 6) + count}°`);
    count++;
  }
  return shuffleArray(Array.from(unique));
};

// ============================================================================
// ΔΥΝΑΜΙΚΑ SVG ΣΧΗΜΑΤΑ ΓΙΑ ΤΙΣ ΑΝΑΛΥΤΙΚΕΣ ΛΥΣΕΙΣ ΚΑΝΟΝΙΚΩΝ ΠΟΛΥΓΩΝΩΝ
// ============================================================================
function buildPolygonSvg({
  locale = 'el',
  sides = 6,
  mode = 'fullPolygon',
  centralDeg = 60,
  interiorDeg = 120,
  footerText = '',
  ariaLabel = '',
}) {
  const isEn = locale === 'en';
  const cx = 180;
  const cy = 92;
  const r = 62;
  const safeSides = Math.max(3, Math.min(24, Number(sides) || 6));

  const safeAria =
    ariaLabel ||
    (isEn
      ? 'Geometric diagram of a regular polygon inscribed in its circumscribed circle'
      : 'Γεωμετρικό σχήμα κανονικού πολυγώνου εγγεγραμμένου στον περιγεγραμμένο κύκλο του');

  const defaultFooter =
    footerText ||
    (isEn
      ? `n = ${safeSides} • Central ω = ${centralDeg}° • Interior ε = ${interiorDeg}°`
      : `ν = ${safeSides} • Κεντρική ω = ${centralDeg}° • Εσωτερική ε = ${interiorDeg}°`);

  // Λειτουργία 1: Ισοσκελές τρίγωνο ΟΑΒ (ακτίνες ΟΑ, ΟΒ και πλευρά ΑΒ)
  if (mode === 'triangleOAB') {
    const halfSpan = Math.min(85, Math.max(12, centralDeg / 2));
    const angA = ((90 + halfSpan) * Math.PI) / 180;
    const angB = ((90 - halfSpan) * Math.PI) / 180;
    const ptA = {
      x: Number((cx + r * Math.cos(angA)).toFixed(1)),
      y: Number((cy + r * Math.sin(angA)).toFixed(1)),
    };
    const ptB = {
      x: Number((cx + r * Math.cos(angB)).toFixed(1)),
      y: Number((cy + r * Math.sin(angB)).toFixed(1)),
    };
    const lblA = isEn ? 'A' : 'Α';

    return `
      <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
        <svg viewBox="0 0 360 184" role="img" aria-label="${safeAria}" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="#0f172a" stroke="#475569" stroke-width="2" stroke-dasharray="4 4" />
          <polygon points="${cx},${cy} ${ptA.x},${ptA.y} ${ptB.x},${ptB.y}" fill="#1e1b4b" fill-opacity="0.75" stroke="#f59e0b" stroke-width="2.4" />
          <line x1="${ptA.x}" y1="${ptA.y}" x2="${ptB.x}" y2="${ptB.y}" stroke="#38bdf8" stroke-width="3.2" />
          <circle cx="${cx}" cy="${cy}" r="4.2" fill="#f59e0b" />
          <text x="${cx}" y="${cy - 9}" fill="#fde68a" font-size="11" font-weight="bold" text-anchor="middle">O (ω = ${centralDeg}°)</text>
          <circle cx="${ptA.x}" cy="${ptA.y}" r="4.5" fill="#ffffff" />
          <text x="${ptA.x - 12}" y="${ptA.y + 13}" fill="#ffffff" font-size="12" font-weight="bold">${lblA}</text>
          <circle cx="${ptB.x}" cy="${ptB.y}" r="4.5" fill="#ffffff" />
          <text x="${ptB.x + 8}" y="${ptB.y + 13}" fill="#ffffff" font-size="12" font-weight="bold">B</text>
          <text x="180" y="176" fill="#cbd5e1" font-size="11" font-weight="bold" text-anchor="middle">${defaultFooter}</text>
        </svg>
      </div>
    `;
  }

  // Προεπιλεγμένη Λειτουργία: Πλήρες κανονικό ν-γωνο εγγεγραμμένο σε κύκλο
  const pts = [];
  for (let k = 0; k < safeSides; k++) {
    const angleRad = ((-90 + (360 / safeSides) * k) * Math.PI) / 180;
    pts.push({
      x: Number((cx + r * Math.cos(angleRad)).toFixed(1)),
      y: Number((cy + r * Math.sin(angleRad)).toFixed(1)),
    });
  }
  const pointsAttr = pts.map((p) => `${p.x},${p.y}`).join(' ');
  const p0 = pts[0];
  const p1 = pts[1];

  return `
    <div class="mt-3 p-2.5 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <svg viewBox="0 0 360 184" role="img" aria-label="${safeAria}" class="w-full max-w-[360px] h-auto mx-auto block select-none font-mono">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="#0f172a" stroke="#475569" stroke-width="2" stroke-dasharray="5 4" />
        <polygon points="${pointsAttr}" fill="#1e1b4b" fill-opacity="0.7" stroke="#38bdf8" stroke-width="2.5" />
        <line x1="${cx}" y1="${cy}" x2="${p0.x}" y2="${p0.y}" stroke="#f59e0b" stroke-width="2" />
        <line x1="${cx}" y1="${cy}" x2="${p1.x}" y2="${p1.y}" stroke="#f59e0b" stroke-width="2" />
        <circle cx="${p0.x}" cy="${p0.y}" r="5" fill="none" stroke="#34d399" stroke-width="2" />
        <text x="${p0.x + 9}" y="${p0.y - 3}" fill="#6ee7b7" font-size="11" font-weight="bold">ε = ${interiorDeg}°</text>
        <circle cx="${cx}" cy="${cy}" r="4" fill="#f59e0b" />
        <text x="${cx + 9}" y="${cy + 4}" fill="#fde68a" font-size="11" font-weight="bold">O (ω = ${centralDeg}°)</text>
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
    pageTitle: "Ασκήσεις: Κανονικά Πολύγωνα, Κεντρική & Εσωτερική Γωνία | Β' Γυμνασίου",
    pageDesc:
      "12 επιλεγμένες ασκήσεις και προβλήματα σε κανονικά πολύγωνα, κεντρική γωνία (360°/ν), εσωτερική γωνία, περιγεγραμμένο κύκλο και πλήθος πλευρών για τη Β' Γυμνασίου.",
    navGrade: "Β' Γυμνασίου",
    theoryBtn: 'ΘΕΩΡΙΑ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Ασκήσεις: Κανονικά Πολύγωνα',
    bannerBadge: "ΚΕΦΑΛΑΙΟ 02 • Β' ΓΥΜΝΑΣΙΟΥ • ΕΞΑΣΚΗΣΗ",
    bannerTitle: 'Κανονικά Πολύγωνα: Κεντρική Γωνία, Εσωτερική Γωνία & Περιγεγραμμένος Κύκλος',
    bannerSubtitle:
      'Επίλυσε τις παρακάτω 12 επιλεγμένες ασκήσεις σε κανονικά πολύγωνα, κεντρική γωνία, εσωτερική γωνία και περιγεγραμμένο κύκλο. Στο τέλος πάτησε «ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ» για να δεις τη βαθμολογία σου και αναλυτικές λύσεις με σχήματα.',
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
    schemaDefaultExplanation: 'Αναλυτική επίλυση βήμα προς βήμα σύμφωνα με τη θεωρία των κανονικών πολυγώνων.',
  },
  en: {
    pageTitle: 'Exercises: Regular Polygons, Central & Interior Angles | Grade 8',
    pageDesc:
      '12 selected exercises and word problems on regular polygons, central angles (360°/n), interior angles, circumscribed circles, and finding the number of sides for Grade 8.',
    navGrade: 'Grade 8',
    theoryBtn: 'THEORY',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Exercises: Regular Polygons',
    bannerBadge: 'CHAPTER 02 • 8TH GRADE • PRACTICE',
    bannerTitle: 'Regular Polygons: Central Angle, Interior Angle & Circumscribed Circle',
    bannerSubtitle:
      'Solve the 12 selected exercises on regular polygons, central angles, interior angles, and circumscribed circles. Click "CHECK ANSWERS" at the end to see your score and step-by-step solutions with diagrams.',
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
    schemaDefaultExplanation: 'Step-by-step solution based on regular polygon theorems.',
  },
};

// ============================================================================
// 12 ΘΕΜΑΤΙΚΕΣ ΔΕΞΑΜΕΝΕΣ ΕΡΩΤΗΣΕΩΝ (10 ΕΚΔΟΧΕΣ ΑΝΑ ΘΕΣΗ = 120 ΕΡΩΤΗΣΕΙΣ)
// ============================================================================

// Θέση 1: Θεωρητικές Έννοιες Κανονικών Πολυγώνων & Περιγεγραμμένου Κύκλου (10 MCQ)
const POOL_1_CONCEPTS_MCQ = [
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΟΡΙΣΜΟΣ ΚΑΝΟΝΙΚΟΥ ΠΟΛΥΓΩΝΟΥ' : 'REGULAR POLYGON DEFINITION',
    question:
      locale === 'el'
        ? 'Ποιες ιδιότητες πρέπει να έχει ένα κυρτό πολύγωνο ώστε να ονομάζεται <strong>κανονικό πολύγωνο</strong>;'
        : 'Which properties must a convex polygon satisfy to be called a <strong>regular polygon</strong>?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Όλες τις πλευρές ίσες και όλες τις γωνίες ίσες' : 'All sides equal and all angles equal',
      locale === 'el'
        ? [
            'Μόνο όλες τις πλευρές ίσες μεταξύ τους',
            'Μόνο όλες τις γωνίες ίσες μεταξύ τους',
            'Άρτιο πλήθος πλευρών και γωνιών',
          ]
        : [
            'Only all sides equal to each other',
            'Only all angles equal to each other',
            'An even number of sides and angles',
          ]
    ),
    correctAnswer:
      locale === 'el' ? 'Όλες τις πλευρές ίσες και όλες τις γωνίες ίσες' : 'All sides equal and all angles equal',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Ορισμός Κανονικού Πολυγώνου:</div><div>Κανονικό πολύγωνο λέγεται ένα κυρτό πολύγωνο που έχει <strong>όλες τις πλευρές του ίσες</strong> και <strong>όλες τις εσωτερικές γωνίες του ίσες</strong> (π.χ. ισόπλευρο τρίγωνο, τετράγωνο, κανονικό εξάγωνο).</div>${buildPolygonSvg({ locale, sides: 6, centralDeg: 60, interiorDeg: 120 })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Definition of Regular Polygon:</div><div>A regular polygon is a convex polygon with <strong>all sides equal</strong> and <strong>all interior angles equal</strong> (e.g., equilateral triangle, square, regular hexagon).</div>${buildPolygonSvg({ locale, sides: 6, centralDeg: 60, interiorDeg: 120 })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΠΕΡΙΓΕΓΡΑΜΜΕΝΟΣ ΚΥΚΛΟΣ' : 'CIRCUMSCRIBED CIRCLE',
    question:
      locale === 'el'
        ? 'Πώς ονομάζεται ο κύκλος στον οποίο ανήκουν <strong>όλες οι κορυφές</strong> ενός κανονικού πολυγώνου;'
        : 'What is the circle called that passes through <strong>all vertices</strong> of a regular polygon?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Περιγεγραμμένος κύκλος του πολυγώνου' : 'Circumscribed circle of the polygon',
      locale === 'el'
        ? [
            'Εγγεγραμμένος κύκλος του πολυγώνου',
            'Εφαπτόμενος κύκλος πλευρών',
            'Ομόκεντρος κύκλος κορυφών',
          ]
        : [
            'Inscribed circle of the polygon',
            'Tangent side circle',
            'Concentric vertex circle',
          ]
    ),
    correctAnswer:
      locale === 'el' ? 'Περιγεγραμμένος κύκλος του πολυγώνου' : 'Circumscribed circle of the polygon',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Περιγεγραμμένος Κύκλος:</div><div>Όταν όλες οι κορυφές ενός πολυγώνου βρίσκονται πάνω σε έναν κύκλο, το πολύγωνο λέγεται <strong>εγγεγραμμένο</strong> στον κύκλο και ο κύκλος λέγεται <strong>περιγεγραμμένος κύκλος</strong> του πολυγώνου.</div>${buildPolygonSvg({ locale, sides: 5, centralDeg: 72, interiorDeg: 108 })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Circumscribed Circle:</div><div>When all vertices of a polygon lie on a circle, the polygon is <strong>inscribed</strong> in the circle, and the circle is called the <strong>circumscribed circle</strong>.</div>${buildPolygonSvg({ locale, sides: 5, centralDeg: 72, interiorDeg: 108 })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΤΥΠΟΣ ΚΕΝΤΡΙΚΗΣ ΓΩΝΙΑΣ' : 'CENTRAL ANGLE FORMULA',
    question:
      locale === 'el'
        ? 'Ποιος τύπος δίνει το μέτρο της <strong>κεντρικής γωνίας ω</strong> ενός κανονικού ν-γώνου;'
        : 'Which formula gives the measure of the <strong>central angle ω</strong> of a regular n-gon?',
    options: makeUniqueOptions(
      locale === 'el' ? 'ω ＝ 360° / ν' : 'ω ＝ 360° / n',
      locale === 'el'
        ? ['ω ＝ 180° / ν', 'ω ＝ (ν － 2) · 180°', 'ω ＝ 360° · ν']
        : ['ω ＝ 180° / n', 'ω ＝ (n － 2) · 180°', 'ω ＝ 360° · n']
    ),
    correctAnswer: locale === 'el' ? 'ω ＝ 360° / ν' : 'ω ＝ 360° / n',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Κεντρική Γωνία:</div><div class="flex flex-wrap items-center gap-1.5"><span>Οι ν ίσες κεντρικές γωνίες μοιράζονται τις 360° του κύκλου: ω ＝</span>${fracHtml('360°', 'ν', true)}</div>${buildPolygonSvg({ locale, sides: 8, centralDeg: 45, interiorDeg: 135 })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Central Angle:</div><div class="flex flex-wrap items-center gap-1.5"><span>The n equal central angles divide the 360° circle equally: ω ＝</span>${fracHtml('360°', 'n', true)}</div>${buildPolygonSvg({ locale, sides: 8, centralDeg: 45, interiorDeg: 135 })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΣΧΕΣΗ ΚΕΝΤΡΙΚΗΣ & ΕΣΩΤΕΡΙΚΗΣ' : 'CENTRAL & INTERIOR RELATION',
    question:
      locale === 'el'
        ? 'Σε κάθε κανονικό πολύγωνο, το άθροισμα της εσωτερικής γωνίας ε και της κεντρικής γωνίας ω ισούται πάντοτε με:'
        : 'In every regular polygon, the sum of an interior angle ε and a central angle ω always equals:',
    options: makeUniqueOptions('180°', ['360°', '90°', '270°']),
    correctAnswer: '180°',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Παραπληρωματικές Γωνίες:</div><div>Σε κάθε κανονικό ν-γωνο ισχύει <strong>ε ＋ ω ＝ 180°</strong>, δηλαδή ε ＝ 180° － ω.</div>${buildPolygonSvg({ locale, mode: 'triangleOAB', sides: 6, centralDeg: 60, interiorDeg: 120 })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Supplementary Angles:</div><div>In every regular n-gon, <strong>ε ＋ ω ＝ 180°</strong>, meaning ε ＝ 180° － ω.</div>${buildPolygonSvg({ locale, mode: 'triangleOAB', sides: 6, centralDeg: 60, interiorDeg: 120 })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΚΑΝΟΝΙΚΟ ΤΕΤΡΑΠΛΕΥΡΟ' : 'REGULAR QUADRILATERAL',
    question:
      locale === 'el'
        ? 'Ποιο τετράπλευρο είναι <strong>κανονικό πολύγωνο</strong>;'
        : 'Which quadrilateral is a <strong>regular polygon</strong>?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Το τετράγωνο' : 'Square',
      locale === 'el'
        ? ['Ο ρόμβος', 'Το ορθογώνιο παραλληλόγραμμο', 'Το ισοσκελές τραπέζιο']
        : ['Rhombus', 'Rectangle', 'Isosceles trapezoid']
    ),
    correctAnswer: locale === 'el' ? 'Το τετράγωνο' : 'Square',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Τετράγωνο (ν ＝ 4):</div><div>Μόνο το <strong>τετράγωνο</strong> έχει ταυτόχρονα όλες τις πλευρές ίσες και όλες τις γωνίες ίσες (90°).</div>${buildPolygonSvg({ locale, sides: 4, centralDeg: 90, interiorDeg: 90 })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Square (n ＝ 4):</div><div>Only a <strong>square</strong> has both all four sides equal and all four angles equal (90°).</div>${buildPolygonSvg({ locale, sides: 4, centralDeg: 90, interiorDeg: 90 })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΚΑΝΟΝΙΚΟ ΤΡΙΓΩΝΟ' : 'REGULAR TRIANGLE',
    question:
      locale === 'el'
        ? 'Ποιο τρίγωνο είναι <strong>κανονικό πολύγωνο</strong> και πόσες μοίρες είναι η κεντρική του γωνία;'
        : 'Which triangle is a <strong>regular polygon</strong> and what is its central angle?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Το ισόπλευρο τρίγωνο με ω ＝ 120°' : 'Equilateral triangle with ω ＝ 120°',
      locale === 'el'
        ? [
            'Το ισοσκελές τρίγωνο με ω ＝ 90°',
            'Το ισόπλευρο τρίγωνο με ω ＝ 60°',
            'Το ορθογώνιο τρίγωνο με ω ＝ 120°',
          ]
        : [
            'Isosceles triangle with ω ＝ 90°',
            'Equilateral triangle with ω ＝ 60°',
            'Right triangle with ω ＝ 120°',
          ]
    ),
    correctAnswer:
      locale === 'el' ? 'Το ισόπλευρο τρίγωνο με ω ＝ 120°' : 'Equilateral triangle with ω ＝ 120°',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Ισόπλευρο Τρίγωνο (ν ＝ 3):</div><div class="flex flex-wrap items-center gap-1.5"><span>Έχει κεντρική γωνία ω ＝</span>${fracHtml('360°', 3, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ 120°</strong><span>και εσωτερική ε ＝ 60°.</span></div>${buildPolygonSvg({ locale, sides: 3, centralDeg: 120, interiorDeg: 60 })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Equilateral Triangle (n ＝ 3):</div><div class="flex flex-wrap items-center gap-1.5"><span>Its central angle is ω ＝</span>${fracHtml('360°', 3, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ 120°</strong><span>and interior angle ε ＝ 60°.</span></div>${buildPolygonSvg({ locale, sides: 3, centralDeg: 120, interiorDeg: 60 })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΙΣΟΣΚΕΛΕΣ ΤΡΙΓΩΝΟ ΟΑΒ' : 'ISOSCELES TRIANGLE OAB',
    question:
      locale === 'el'
        ? 'Αν ΑΒ είναι μια πλευρά κανονικού πολυγώνου εγγεγραμμένου σε κύκλο με κέντρο Ο, τι είδους τρίγωνο είναι πάντα το <strong>ΟΑΒ</strong>;'
        : 'If AB is a side of a regular polygon inscribed in a circle with center O, what type of triangle is <strong>OAB</strong> always?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Ισοσκελές (με ΟΑ ＝ ΟΒ ＝ ακτίνα κύκλου)' : 'Isosceles (with OA ＝ OB ＝ circle radius)',
      locale === 'el'
        ? ['Πάντα ισόπλευρο', 'Πάντα ορθογώνιο', 'Σκαληνό']
        : ['Always equilateral', 'Always right-angled', 'Scalene']
    ),
    correctAnswer:
      locale === 'el' ? 'Ισοσκελές (με ΟΑ ＝ ΟΒ ＝ ακτίνα κύκλου)' : 'Isosceles (with OA ＝ OB ＝ circle radius)',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Τρίγωνο ΟΑΒ:</div><div>Τα τμήματα ΟΑ και ΟΒ είναι ακτίνες του περιγεγραμμένου κύκλου (ΟΑ ＝ ΟΒ ＝ R), οπότε το τρίγωνο ΟΑΒ είναι <strong>ισοσκελές</strong>.</div>${buildPolygonSvg({ locale, mode: 'triangleOAB', sides: 5, centralDeg: 72, interiorDeg: 108 })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Triangle OAB:</div><div>Segments OA and OB are radii of the circumscribed circle (OA ＝ OB ＝ R), so triangle OAB is <strong>isosceles</strong>.</div>${buildPolygonSvg({ locale, mode: 'triangleOAB', sides: 5, centralDeg: 72, interiorDeg: 108 })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΜΕΤΑΒΟΛΗ ΜΕ ΤΟ ν' : 'BEHAVIOR AS n INCREASES',
    question:
      locale === 'el'
        ? 'Καθώς αυξάνεται το πλήθος των πλευρών <strong>ν</strong> ενός κανονικού πολυγώνου:'
        : 'As the number of sides <strong>n</strong> of a regular polygon increases:',
    options: makeUniqueOptions(
      locale === 'el' ? 'Η κεντρική γωνία μικραίνει και η εσωτερική μεγαλώνει' : 'Central angle decreases and interior angle increases',
      locale === 'el'
        ? [
            'Και οι δύο γωνίες μεγαλώνουν',
            'Η κεντρική γωνία μεγαλώνει και η εσωτερική μικραίνει',
            'Και οι δύο γωνίες παραμένουν σταθερές',
          ]
        : [
            'Both angles increase',
            'Central angle increases and interior angle decreases',
            'Both angles remain constant',
          ]
    ),
    correctAnswer:
      locale === 'el' ? 'Η κεντρική γωνία μικραίνει και η εσωτερική μεγαλώνει' : 'Central angle decreases and interior angle increases',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Μεταβολή Γωνιών:</div><div>Όσο μεγαλώνει το ν, το κλάσμα 360° / ν (κεντρική γωνία) <strong>μικραίνει</strong>, ενώ η εσωτερική 180° － ω <strong>μεγαλώνει</strong> πλησιάζοντας τις 180°.</div>${buildPolygonSvg({ locale, sides: 12, centralDeg: 30, interiorDeg: 150 })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Angle Variation:</div><div>As n grows, 360° / n (central angle) <strong>decreases</strong>, while interior angle 180° － ω <strong>increases</strong> toward 180°.</div>${buildPolygonSvg({ locale, sides: 12, centralDeg: 30, interiorDeg: 150 })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΙΣΟΤΗΤΑ ΚΕΝΤΡΙΚΗΣ & ΕΣΩΤΕΡΙΚΗΣ' : 'EQUAL CENTRAL & INTERIOR ANGLES',
    question:
      locale === 'el'
        ? 'Σε ποιο κανονικό πολύγωνο η <strong>κεντρική γωνία</strong> και η <strong>εσωτερική γωνία</strong> είναι ίσες μεταξύ τους;'
        : 'In which regular polygon are the <strong>central angle</strong> and <strong>interior angle</strong> equal to each other?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Στο τετράγωνο (90° και 90°)' : 'Square (90° and 90°)',
      locale === 'el'
        ? [
            'Στο κανονικό εξάγωνο (60° και 60°)',
            'Στο ισόπλευρο τρίγωνο (60° και 60°)',
            'Στο κανονικό πεντάγωνο (72° και 72°)',
          ]
        : [
            'Regular hexagon (60° and 60°)',
            'Equilateral triangle (60° and 60°)',
            'Regular pentagon (72° and 72°)',
          ]
    ),
    correctAnswer: locale === 'el' ? 'Στο τετράγωνο (90° και 90°)' : 'Square (90° and 90°)',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Εξίσωση ε ＝ ω:</div><div>Επειδή ε ＋ ω ＝ 180° και ε ＝ ω, προκύπτει 2ω ＝ 180° ➔ ω ＝ 90°, άρα ν ＝ 360° / 90° ＝ <strong>4 (τετράγωνο)</strong>.</div>${buildPolygonSvg({ locale, sides: 4, centralDeg: 90, interiorDeg: 90 })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Equation ε ＝ ω:</div><div>Since ε ＋ ω ＝ 180° and ε ＝ ω, we get 2ω ＝ 180° ➔ ω ＝ 90°, so n ＝ 360° / 90° ＝ <strong>4 (square)</strong>.</div>${buildPolygonSvg({ locale, sides: 4, centralDeg: 90, interiorDeg: 90 })}</div>`,
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΕΓΓΡΑΦΗ ΣΕ ΚΥΚΛΟ' : 'INSCRIBING IN A CIRCLE',
    question:
      locale === 'el'
        ? 'Για να κατασκευάσουμε ένα κανονικό εξάγωνο εγγεγραμμένο σε κύκλο, σε πόσα <strong>ίσα τόξα</strong> διαιρούμε τον κύκλο;'
        : 'To construct a regular hexagon inscribed in a circle, into how many <strong>equal arcs</strong> do we divide the circle?',
    options: makeUniqueOptions(
      locale === 'el' ? '6 ίσα τόξα των 60°' : '6 equal arcs of 60° each',
      locale === 'el'
        ? ['6 ίσα τόξα των 120°', '12 ίσα τόξα των 30°', '6 ίσα τόξα των 45°']
        : ['6 equal arcs of 120° each', '12 equal arcs of 30° each', '6 equal arcs of 45° each']
    ),
    correctAnswer: locale === 'el' ? '6 ίσα τόξα των 60°' : '6 equal arcs of 60° each',
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Κατασκευή Εξαγώνου:</div><div class="flex flex-wrap items-center gap-1.5"><span>Διαιρούμε τις 360° σε 6 ίσα τόξα των</span>${fracHtml('360°', 6, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ 60°.</strong></div>${buildPolygonSvg({ locale, sides: 6, centralDeg: 60, interiorDeg: 120 })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100">Hexagon Construction:</div><div class="flex flex-wrap items-center gap-1.5"><span>We divide 360° into 6 equal arcs of</span>${fracHtml('360°', 6, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ 60°.</strong></div>${buildPolygonSvg({ locale, sides: 6, centralDeg: 60, interiorDeg: 120 })}</div>`,
  }),
];

// Θέση 2: Υπολογισμός Κεντρικής Γωνίας ω = 360° / ν (10 Input)
const POOL_2_CENTRAL_ANGLE_CALC = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18].map((n) => (locale) => {
  const omega = 360 / n;
  const eps = 180 - omega;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΚΕΝΤΡΙΚΗ ΓΩΝΙΑ ΠΟΛΥΓΩΝΟΥ' : 'POLYGON CENTRAL ANGLE',
    question:
      locale === 'el'
        ? `Πόσες μοίρες είναι η <strong>κεντρική γωνία ω</strong> ενός κανονικού πολυγώνου με <strong>ν ＝ ${numFmt(n)} πλευρές</strong>;`
        : `How many degrees is the <strong>central angle ω</strong> of a regular polygon with <strong>n ＝ ${numFmt(n)} sides</strong>?`,
    correctAnswer: String(omega),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Δεδομένα: Πλήθος πλευρών ν ＝ ${numFmt(n)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>Κεντρική γωνία: ω ＝</span>${fracHtml('360°', numFmt(n), true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(omega)}°.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Given: Number of sides n ＝ ${numFmt(n)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>Central angle: ω ＝</span>${fracHtml('360°', numFmt(n), true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(omega)}°.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`,
  };
});

// Θέση 3: Υπολογισμός Εσωτερικής Γωνίας ε από ν (10 Input)
const POOL_3_INTERIOR_ANGLE_CALC = [3, 4, 5, 6, 8, 9, 10, 12, 15, 20].map((n) => (locale) => {
  const omega = 360 / n;
  const eps = 180 - omega;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΕΣΩΤΕΡΙΚΗ ΓΩΝΙΑ ΠΟΛΥΓΩΝΟΥ' : 'POLYGON INTERIOR ANGLE',
    question:
      locale === 'el'
        ? `Να υπολογίσετε το μέτρο της <strong>εσωτερικής γωνίας ε</strong> (σε μοίρες) ενός κανονικού πολυγώνου με <strong>ν ＝ ${numFmt(n)} πλευρές</strong>.`
        : `Find the measure of the <strong>interior angle ε</strong> (in degrees) of a regular polygon with <strong>n ＝ ${numFmt(n)} sides</strong>.`,
    correctAnswer: String(eps),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Πλήθος πλευρών: ν ＝ ${numFmt(n)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>1. Κεντρική γωνία: ω ＝</span>${fracHtml('360°', numFmt(n), true)}<span class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(omega)}°.</span></div><div class="flex flex-wrap items-center gap-1.5"><span>2. Εσωτερική γωνία: ε ＝ 180° － ${numFmt(omega)}°</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(eps)}°.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Number of sides: n ＝ ${numFmt(n)}.</div><div class="flex flex-wrap items-center gap-1.5"><span>1. Central angle: ω ＝</span>${fracHtml('360°', numFmt(n), true)}<span class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(omega)}°.</span></div><div class="flex flex-wrap items-center gap-1.5"><span>2. Interior angle: ε ＝ 180° － ${numFmt(omega)}°</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(eps)}°.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`,
  };
});

// Θέση 4: Εύρεση Πλήθους Πλευρών ν από Κεντρική Γωνία (10 Input)
const POOL_4_SIDES_FROM_CENTRAL = [120, 90, 72, 60, 45, 40, 36, 30, 24, 20].map((omega) => (locale) => {
  const n = 360 / omega;
  const eps = 180 - omega;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΕΥΡΕΣΗ ΠΛΗΘΟΥΣ ΠΛΕΥΡΩΝ (ν)' : 'FIND NUMBER OF SIDES (n)',
    question:
      locale === 'el'
        ? `Ένα κανονικό πολύγωνο έχει κεντρική γωνία <strong>ω ＝ ${numFmt(omega)}°</strong>. Πόσες πλευρές (<strong>ν</strong>) έχει το πολύγωνο;`
        : `A regular polygon has a central angle of <strong>ω ＝ ${numFmt(omega)}°</strong>. How many sides (<strong>n</strong>) does the polygon have?`,
    correctAnswer: String(n),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Δεδομένα: Κεντρική γωνία ω ＝ ${numFmt(omega)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>Πλήθος πλευρών: ν ＝</span>${fracHtml('360°', `${numFmt(omega)}°`, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(n)}.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Given: Central angle ω ＝ ${numFmt(omega)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>Number of sides: n ＝</span>${fracHtml('360°', `${numFmt(omega)}°`, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(n)}.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`,
  };
});

// Θέση 5: Εύρεση Πλήθους Πλευρών ν από Εσωτερική Γωνία (10 Input)
const POOL_5_SIDES_FROM_INTERIOR = [60, 90, 108, 120, 135, 140, 144, 150, 156, 160].map((eps) => (locale) => {
  const omega = 180 - eps;
  const n = 360 / omega;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΕΥΡΕΣΗ ΠΛΗΘΟΥΣ ΠΛΕΥΡΩΝ (ν)' : 'FIND NUMBER OF SIDES (n)',
    question:
      locale === 'el'
        ? `Κάθε εσωτερική γωνία ενός κανονικού πολυγώνου είναι <strong>ε ＝ ${numFmt(eps)}°</strong>. Πόσες πλευρές (<strong>ν</strong>) έχει το πολύγωνο;`
        : `Each interior angle of a regular polygon measures <strong>ε ＝ ${numFmt(eps)}°</strong>. How many sides (<strong>n</strong>) does the polygon have?`,
    correctAnswer: String(n),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Δεδομένα: Εσωτερική γωνία ε ＝ ${numFmt(eps)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>1. Κεντρική γωνία: ω ＝ 180° － ${numFmt(eps)}°</span><span class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(omega)}°.</span></div><div class="flex flex-wrap items-center gap-1.5"><span>2. Πλήθος πλευρών: ν ＝</span>${fracHtml('360°', `${numFmt(omega)}°`, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(n)}.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Given: Interior angle ε ＝ ${numFmt(eps)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>1. Central angle: ω ＝ 180° － ${numFmt(eps)}°</span><span class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(omega)}°.</span></div><div class="flex flex-wrap items-center gap-1.5"><span>2. Number of sides: n ＝</span>${fracHtml('360°', `${numFmt(omega)}°`, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(n)}.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`,
  };
});

// Θέση 6: Εύρεση Εσωτερικής από Κεντρική Γωνία (10 MCQ)
const POOL_6_INTERIOR_FROM_CENTRAL_MCQ = [120, 90, 72, 60, 45, 40, 36, 30, 24, 18].map((omega) => (locale) => {
  const eps = 180 - omega;
  const n = 360 / omega;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'mcq',
    topic: locale === 'el' ? 'ΕΣΩΤΕΡΙΚΗ ΑΠΟ ΚΕΝΤΡΙΚΗ ΓΩΝΙΑ' : 'INTERIOR FROM CENTRAL ANGLE',
    question:
      locale === 'el'
        ? `Αν η κεντρική γωνία ενός κανονικού πολυγώνου είναι <strong>ω ＝ ${numFmt(omega)}°</strong>, πόσες μοίρες είναι η εσωτερική του γωνία <strong>ε</strong>;`
        : `If the central angle of a regular polygon is <strong>ω ＝ ${numFmt(omega)}°</strong>, how many degrees is its interior angle <strong>ε</strong>?`,
    options: makeUniqueOptions(`${numFmt(eps)}°`, [
      `${numFmt(omega)}°`,
      `${numFmt(360 - omega)}°`,
      `${numFmt(90 - omega / 2)}°`,
    ]),
    correctAnswer: `${numFmt(eps)}°`,
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Σχέση: ε ＋ ω ＝ 180° (με ω ＝ ${numFmt(omega)}°).</div><div class="flex flex-wrap items-center gap-1.5"><span>Άρα ε ＝ 180° － ${numFmt(omega)}°</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(eps)}°.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Relation: ε ＋ ω ＝ 180° (with ω ＝ ${numFmt(omega)}°).</div><div class="flex flex-wrap items-center gap-1.5"><span>Hence ε ＝ 180° － ${numFmt(omega)}°</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(eps)}°.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`,
  };
});

// Θέση 7: Εύρεση Κεντρικής από Εσωτερική Γωνία (10 Input)
const POOL_7_CENTRAL_FROM_INTERIOR = [60, 90, 108, 120, 135, 140, 144, 150, 156, 162].map((eps) => (locale) => {
  const omega = 180 - eps;
  const n = 360 / omega;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΚΕΝΤΡΙΚΗ ΑΠΟ ΕΣΩΤΕΡΙΚΗ ΓΩΝΙΑ' : 'CENTRAL FROM INTERIOR ANGLE',
    question:
      locale === 'el'
        ? `Ένα κανονικό πολύγωνο έχει κάθε εσωτερική γωνία ίση με <strong>ε ＝ ${numFmt(eps)}°</strong>. Πόσες μοίρες είναι η κεντρική γωνία <strong>ω</strong> του πολυγώνου;`
        : `A regular polygon has each interior angle equal to <strong>ε ＝ ${numFmt(eps)}°</strong>. How many degrees is the central angle <strong>ω</strong> of the polygon?`,
    correctAnswer: String(omega),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Δεδομένα: Εσωτερική γωνία ε ＝ ${numFmt(eps)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>Επειδή ε ＋ ω ＝ 180°, έχουμε ω ＝ 180° － ${numFmt(eps)}°</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(omega)}°.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Given: Interior angle ε ＝ ${numFmt(eps)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>Since ε ＋ ω ＝ 180°, we get ω ＝ 180° － ${numFmt(eps)}°</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(omega)}°.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`,
  };
});

// Θέση 8: Γωνία Βάσης ΟΑΒ στο Ισοσκελές Τρίγωνο Ακτίνων (10 Input)
const POOL_8_BASE_ANGLE_OAB = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18].map((n) => (locale) => {
  const omega = 360 / n;
  const baseAngle = (180 - omega) / 2;
  const eps = 180 - omega;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΤΡΙΓΩΝΟ ΑΚΤΙΝΩΝ ΟΑΒ' : 'RADII TRIANGLE OAB',
    question:
      locale === 'el'
        ? `Ένα κανονικό πολύγωνο με <strong>ν ＝ ${numFmt(n)} πλευρές</strong> είναι εγγεγραμμένο σε κύκλο με κέντρο Ο. Αν ΑΒ είναι μία πλευρά του, πόσες μοίρες είναι η γωνία <strong>ΟΑΒ</strong> του τριγώνου ΟΑΒ;`
        : `A regular polygon with <strong>n ＝ ${numFmt(n)} sides</strong> is inscribed in a circle centered at O. If AB is one of its sides, how many degrees is angle <strong>OAB</strong> of triangle OAB?`,
    correctAnswer: String(baseAngle),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">1. Κεντρική γωνία ΑΟΒ ＝ 360° / ${numFmt(n)} ＝ ${numFmt(omega)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. Στο ισοσκελές τρίγωνο ΟΑΒ (ΟΑ ＝ ΟΒ): ΟΑΒ ＝</span>${fracHtml(`180° － ${numFmt(omega)}°`, 2, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(baseAngle)}°.</strong></div>${buildPolygonSvg({ locale, mode: 'triangleOAB', sides: n, centralDeg: omega, interiorDeg: eps, footerText: `ν = ${numFmt(n)} • ω = ${numFmt(omega)}° • ΟΑΒ = ${numFmt(baseAngle)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">1. Central angle AOB ＝ 360° / ${numFmt(n)} ＝ ${numFmt(omega)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. In isosceles triangle OAB (OA ＝ OB): OAB ＝</span>${fracHtml(`180° － ${numFmt(omega)}°`, 2, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(baseAngle)}°.</strong></div>${buildPolygonSvg({ locale, mode: 'triangleOAB', sides: n, centralDeg: omega, interiorDeg: eps, footerText: `n = ${numFmt(n)} • ω = ${numFmt(omega)}° • OAB = ${numFmt(baseAngle)}°` })}</div>`,
  };
});

// Θέση 9: Εύρεση Κανονικού Πολυγώνου από Δεδομένη Γωνία (10 MCQ)
const POOL_9_IDENTIFY_POLYGON_MCQ = [
  { n: 3, eps: 60, nameEl: 'Ισόπλευρο τρίγωνο (3 πλευρές)', nameEn: 'Equilateral triangle (3 sides)' },
  { n: 4, eps: 90, nameEl: 'Τετράγωνο (4 πλευρές)', nameEn: 'Square (4 sides)' },
  { n: 5, eps: 108, nameEl: 'Κανονικό πεντάγωνο (5 πλευρές)', nameEn: 'Regular pentagon (5 sides)' },
  { n: 6, eps: 120, nameEl: 'Κανονικό εξάγωνο (6 πλευρές)', nameEn: 'Regular hexagon (6 sides)' },
  { n: 8, eps: 135, nameEl: 'Κανονικό οκτάγωνο (8 πλευρές)', nameEn: 'Regular octagon (8 sides)' },
  { n: 9, eps: 140, nameEl: 'Κανονικό εννεάγωνο (9 πλευρές)', nameEn: 'Regular nonagon (9 sides)' },
  { n: 10, eps: 144, nameEl: 'Κανονικό δεκάγωνο (10 πλευρές)', nameEn: 'Regular decagon (10 sides)' },
  { n: 12, eps: 150, nameEl: 'Κανονικό δωδεκάγωνο (12 πλευρές)', nameEn: 'Regular dodecagon (12 sides)' },
  { n: 15, eps: 156, nameEl: 'Κανονικό 15-γωνο (15 πλευρές)', nameEn: 'Regular 15-gon (15 sides)' },
  { n: 18, eps: 160, nameEl: 'Κανονικό 18-γωνο (18 πλευρές)', nameEn: 'Regular 18-gon (18 sides)' },
].map((item) => (locale) => {
  const omega = 180 - item.eps;
  const correct = locale === 'el' ? item.nameEl : item.nameEn;
  const wrongPool =
    locale === 'el'
      ? [
          'Κανονικό πεντάγωνο (5 πλευρές)',
          'Κανονικό εξάγωνο (6 πλευρές)',
          'Κανονικό οκτάγωνο (8 πλευρές)',
          'Κανονικό δεκάγωνο (10 πλευρές)',
          'Κανονικό δωδεκάγωνο (12 πλευρές)',
        ].filter((w) => w !== correct)
      : [
          'Regular pentagon (5 sides)',
          'Regular hexagon (6 sides)',
          'Regular octagon (8 sides)',
          'Regular decagon (10 sides)',
          'Regular dodecagon (12 sides)',
        ].filter((w) => w !== correct);

  return {
    type: 'mcq',
    topic: locale === 'el' ? 'ΑΝΑΓΝΩΡΙΣΗ ΚΑΝΟΝΙΚΟΥ ΠΟΛΥΓΩΝΟΥ' : 'IDENTIFY REGULAR POLYGON',
    question:
      locale === 'el'
        ? `Ποιο κανονικό πολύγωνο έχει εσωτερική γωνία <strong>${item.eps}°</strong>;`
        : `Which regular polygon has an interior angle of <strong>${item.eps}°</strong>?`,
    options: makeUniqueOptions(correct, wrongPool),
    correctAnswer: correct,
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">1. Κεντρική γωνία: ω ＝ 180° － ${item.eps}° ＝ ${omega}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. Πλήθος πλευρών: ν ＝</span>${fracHtml('360°', `${omega}°`, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${item.n}</strong><span>(${correct}).</span></div>${buildPolygonSvg({ locale, sides: item.n, centralDeg: omega, interiorDeg: item.eps })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">1. Central angle: ω ＝ 180° － ${item.eps}° ＝ ${omega}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. Number of sides: n ＝</span>${fracHtml('360°', `${omega}°`, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${item.n}</strong><span>(${correct}).</span></div>${buildPolygonSvg({ locale, sides: item.n, centralDeg: omega, interiorDeg: item.eps })}</div>`,
  };
});

// Θέση 10: Άθροισμα Εσωτερικών Γωνιών Κανονικού ν-γώνου (10 Input)
const POOL_10_SUM_INTERIOR = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (locale) => {
  const sumDeg = (n - 2) * 180;
  const omega = Math.round((360 / n) * 10) / 10;
  const eps = Math.round((180 - 360 / n) * 10) / 10;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΑΘΡΟΙΣΜΑ ΕΣΩΤΕΡΙΚΩΝ ΓΩΝΙΩΝ' : 'SUM OF INTERIOR ANGLES',
    question:
      locale === 'el'
        ? `Πόσες μοίρες είναι το <strong>άθροισμα όλων των εσωτερικών γωνιών</strong> ενός κανονικού πολυγώνου με <strong>ν ＝ ${numFmt(n)} πλευρές</strong>;`
        : `What is the <strong>sum of all interior angles</strong> (in degrees) of a regular polygon with <strong>n ＝ ${numFmt(n)} sides</strong>?`,
    correctAnswer: String(sumDeg),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Τύπος αθροίσματος: Σ ＝ (ν － 2) · 180°.</div><div class="flex flex-wrap items-center gap-1.5"><span>Για ν ＝ ${numFmt(n)}: Σ ＝ (${numFmt(n)} － 2) · 180° ＝ ${numFmt(n - 2)} · 180°</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(sumDeg)}°.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps, footerText: `ν = ${numFmt(n)} • Άθροισμα = (${numFmt(n)} − 2) · 180° = ${numFmt(sumDeg)}°` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Sum formula: S ＝ (n － 2) · 180°.</div><div class="flex flex-wrap items-center gap-1.5"><span>For n ＝ ${numFmt(n)}: S ＝ (${numFmt(n)} － 2) · 180° ＝ ${numFmt(n - 2)} · 180°</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(sumDeg)}°.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps, footerText: `n = ${numFmt(n)} • Sum = (${numFmt(n)} − 2) · 180° = ${numFmt(sumDeg)}°` })}</div>`,
  };
});

// Θέση 11: Πρόβλημα - Σχέση Πολλαπλασίου Εσωτερικής & Κεντρικής Γωνίας (10 Input)
const POOL_11_PROBLEM_RATIO_ANGLES = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11].map((k) => (locale) => {
  // ε = k * ω και ε + ω = 180° => (k + 1) * ω = 180° => ν = 360° / ω = 2 * (k + 1)
  const n = 2 * (k + 1);
  const omega = 360 / n;
  const eps = 180 - omega;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ: ΛΟΓΟΣ ΕΣΩΤΕΡΙΚΗΣ & ΚΕΝΤΡΙΚΗΣ' : 'PROBLEM: RATIO OF INTERIOR & CENTRAL',
    question:
      locale === 'el'
        ? `Σε ένα κανονικό πολύγωνο, η εσωτερική γωνία ε είναι <strong>${k === 1 ? 'ίση με' : `${numFmt(k)} φορές μεγαλύτερη από`}</strong> την κεντρική γωνία ω (δηλαδή ε ＝ ${numFmt(k)} · ω). Πόσες πλευρές (<strong>ν</strong>) έχει αυτό το κανονικό πολύγωνο;`
        : `In a regular polygon, interior angle ε is <strong>${k === 1 ? 'equal to' : `${numFmt(k)} times`}</strong> the central angle ω (i.e., ε ＝ ${numFmt(k)} · ω). How many sides (<strong>n</strong>) does this regular polygon have?`,
    correctAnswer: String(n),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Δεδομένα: ε ＝ ${numFmt(k)} · ω και ε ＋ ω ＝ 180°.</div><div class="flex flex-wrap items-center gap-1.5"><span>1. Αντικαθιστούμε: ${numFmt(k)}ω ＋ ω ＝ 180° ➔ ${numFmt(k + 1)}ω ＝ 180° ➔ ω ＝</span>${fracHtml('180°', numFmt(k + 1), true)}<span class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(omega)}°.</span></div><div class="flex flex-wrap items-center gap-1.5"><span>2. Πλήθος πλευρών: ν ＝</span>${fracHtml('360°', `${numFmt(omega)}°`, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(n)}.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">Given: ε ＝ ${numFmt(k)} · ω and ε ＋ ω ＝ 180°.</div><div class="flex flex-wrap items-center gap-1.5"><span>1. Substitute: ${numFmt(k)}ω ＋ ω ＝ 180° ➔ ${numFmt(k + 1)}ω ＝ 180° ➔ ω ＝</span>${fracHtml('180°', numFmt(k + 1), true)}<span class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(omega)}°.</span></div><div class="flex flex-wrap items-center gap-1.5"><span>2. Number of sides: n ＝</span>${fracHtml('360°', `${numFmt(omega)}°`, true)}<strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(n)}.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: eps })}</div>`,
  };
});

// Θέση 12: Ρεαλιστικό Πρόβλημα - Πλακόστρωση / Περίμετρος Κανονικού Πολυγώνου σε Κύκλο (10 Input)
const POOL_12_PROBLEM_TILING_PERIMETER = [
  { eps: 120, sideCm: 5 },
  { eps: 135, sideCm: 4 },
  { eps: 144, sideCm: 3 },
  { eps: 150, sideCm: 6 },
  { eps: 108, sideCm: 7 },
  { eps: 120, sideCm: 8 },
  { eps: 135, sideCm: 6 },
  { eps: 140, sideCm: 5 },
  { eps: 144, sideCm: 4 },
  { eps: 150, sideCm: 5 },
].map((item) => (locale) => {
  const omega = 180 - item.eps;
  const n = 360 / omega;
  const perimeter = n * item.sideCm;
  const numFmt = (v) => Number(v).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑ: ΠΕΡΙΜΕΤΡΟΣ ΚΑΝΟΝΙΚΟΥ ΠΛΑΚΙΔΙΟΥ' : 'PROBLEM: REGULAR TILE PERIMETER',
    question:
      locale === 'el'
        ? `Ένα διακοσμητικό πλακίδιο έχει σχήμα κανονικού πολυγώνου με κάθε εσωτερική του γωνία <strong>${numFmt(item.eps)}°</strong> και μήκος κάθε πλευράς <strong>${numFmt(item.sideCm)} cm</strong>. Ποια είναι η <strong>περίμετρος</strong> του πλακιδίου σε cm;`
        : `A decorative tile has the shape of a regular polygon with each interior angle equal to <strong>${numFmt(item.eps)}°</strong> and side length <strong>${numFmt(item.sideCm)} cm</strong>. What is the <strong>perimeter</strong> of the tile in cm?`,
    correctAnswer: String(perimeter),
    solution:
      locale === 'el'
        ? `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">1. Κεντρική γωνία: ω ＝ 180° － ${numFmt(item.eps)}° ＝ ${numFmt(omega)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. Πλήθος πλευρών: ν ＝</span>${fracHtml('360°', `${numFmt(omega)}°`, true)}<span class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(n)} πλευρές.</span></div><div class="flex flex-wrap items-center gap-1.5"><span>3. Περίμετρος: Π ＝ ${numFmt(n)} · ${numFmt(item.sideCm)} cm</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(perimeter)} cm.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: item.eps, footerText: `ν = ${numFmt(n)} πλευρές × ${numFmt(item.sideCm)} cm = ${numFmt(perimeter)} cm` })}</div>`
        : `<div class="space-y-2 leading-loose"><div class="font-bold text-indigo-950 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 font-mono">1. Central angle: ω ＝ 180° － ${numFmt(item.eps)}° ＝ ${numFmt(omega)}°.</div><div class="flex flex-wrap items-center gap-1.5"><span>2. Number of sides: n ＝</span>${fracHtml('360°', `${numFmt(omega)}°`, true)}<span class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(n)} sides.</span></div><div class="flex flex-wrap items-center gap-1.5"><span>3. Perimeter: P ＝ ${numFmt(n)} · ${numFmt(item.sideCm)} cm</span><strong class="inline-flex items-center gap-1 whitespace-nowrap">＝ ${numFmt(perimeter)} cm.</strong></div>${buildPolygonSvg({ locale, sides: n, centralDeg: omega, interiorDeg: item.eps, footerText: `n = ${numFmt(n)} sides × ${numFmt(item.sideCm)} cm = ${numFmt(perimeter)} cm` })}</div>`,
  };
});

// Συγκέντρωση των 12 δεξαμενών (10 παραλλαγές η καθεμία)
const POOLS = [
  POOL_1_CONCEPTS_MCQ,
  POOL_2_CENTRAL_ANGLE_CALC,
  POOL_3_INTERIOR_ANGLE_CALC,
  POOL_4_SIDES_FROM_CENTRAL,
  POOL_5_SIDES_FROM_INTERIOR,
  POOL_6_INTERIOR_FROM_CENTRAL_MCQ,
  POOL_7_CENTRAL_FROM_INTERIOR,
  POOL_8_BASE_ANGLE_OAB,
  POOL_9_IDENTIFY_POLYGON_MCQ,
  POOL_10_SUM_INTERIOR,
  POOL_11_PROBLEM_RATIO_ANGLES,
  POOL_12_PROBLEM_TILING_PERIMETER,
];

export default function KanonikaPoligonaAsk() {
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
  const pageUrl = `${baseUrl}/b-gymnasiou/21-kanonika-poligona-ask`;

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
          href="/b-gymnasiou/21-kanonika-poligona"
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