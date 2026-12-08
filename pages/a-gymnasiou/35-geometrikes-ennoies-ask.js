import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Layout from '../../components/Layout';

// Καθαρισμός τόνων στα ελληνικά κεφαλαία (διατηρείται μόνο το Α')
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

// Καθαρό HTML κατακόρυφο κλάσμα για χρήση μέσα σε HTML strings
const fracHtml = (num, den, small = false) => {
  const sizeClass = small ? 'text-[0.8em]' : 'text-[0.86em]';
  return (
    `<span class="inline-grid grid-rows-[1fr_auto_1fr] items-center justify-items-center whitespace-nowrap align-middle mx-0.5 font-mono ${sizeClass} leading-none">` +
    `<span class="px-1 pb-0.5 leading-none">${num}</span>` +
    `<span aria-hidden="true" class="w-full h-[1.5px] bg-current my-[1px]"></span>` +
    `<span class="px-1 pt-0.5 leading-none">${den}</span>` +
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
    unique.add(String(Number(correct) + count));
    count += 1;
  }
  return shuffleArray(Array.from(unique));
};

// ============================================================================
// ΕΠΕΞΗΓΗΜΑΤΙΚΟ ΣΧΗΜΑ SVG ΣΤΗ ΛΥΣΗ (Προσαρμοσμένο σε κάθε γεωμετρική έννοια)
// ============================================================================
function SolutionDiagram({ spec, locale }) {
  if (!spec) return null;
  const isEn = locale === 'en';
  const kind = spec.kind || 'line';

  // 1. Τεθλασμένη γραμμή (π.χ. ΑΒΓΔ)
  if (kind === 'polyline') {
    return (
      <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
        <svg
          viewBox="0 0 620 175"
          role="img"
          aria-label={spec.ariaLabel}
          className="w-full max-w-[580px] h-auto mx-auto block select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <polyline
            points="90,120 235,44 395,112 530,42"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="90" cy="120" r="5.5" fill="#38bdf8" />
          <text x="90" y="142" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="middle">
            {spec.p1 || 'Α'}
          </text>

          <circle cx="235" cy="44" r="5.5" fill="#38bdf8" />
          <text x="235" y="28" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="middle">
            {spec.p2 || 'Β'}
          </text>

          <circle cx="395" cy="112" r="5.5" fill="#38bdf8" />
          <text x="395" y="135" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="middle">
            {spec.p3 || 'Γ'}
          </text>

          <circle cx="530" cy="42" r="5.5" fill="#38bdf8" />
          <text x="530" y="26" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="middle">
            {spec.p4 || 'Δ'}
          </text>

          <text x="150" y="72" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.s1}
          </text>
          <text x="322" y="68" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.s2}
          </text>
          <text x="472" y="92" fill="#fde68a" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.s3}
          </text>

          <text x="310" y="162" fill="#34d399" fontSize="11.5" fontWeight="bold" textAnchor="middle">
            {isEn ? 'RESULT:' : 'ΑΠΟΤΕΛΕΣΜΑ:'} {spec.summary}
          </text>
        </svg>
      </div>
    );
  }

  // 2. Σύγκριση τεθλασμένης γραμμής & ευθύγραμμου τμήματος (συντομότερη διαδρομή)
  if (kind === 'shortest_path') {
    const isFourPoints = Boolean(spec.p4);
    return (
      <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
        <svg
          viewBox="0 0 620 185"
          role="img"
          aria-label={spec.ariaLabel}
          className="w-full max-w-[580px] h-auto mx-auto block select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          {isFourPoints ? (
            <>
              {/* Τεθλασμένη Α-Β-Γ-Δ */}
              <polyline
                points="95,124 225,40 395,40 525,124"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              {/* Ευθύγραμμο τμήμα ΑΔ */}
              <line
                x1="95"
                y1="124"
                x2="525"
                y2="124"
                stroke="#34d399"
                strokeWidth="3.5"
                strokeDasharray="7 4"
              />
              <circle cx="95" cy="124" r="5.5" fill="#38bdf8" />
              <text x="82" y="142" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="middle">
                {spec.p1}
              </text>

              <circle cx="225" cy="40" r="5" fill="#fbbf24" />
              <text x="225" y="25" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">
                {spec.p2}
              </text>

              <circle cx="395" cy="40" r="5" fill="#fbbf24" />
              <text x="395" y="25" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">
                {spec.p3}
              </text>

              <circle cx="525" cy="124" r="5.5" fill="#38bdf8" />
              <text x="538" y="142" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="middle">
                {spec.p4}
              </text>

              <text x="310" y="28" fill="#fbbf24" fontSize="11" fontWeight="bold" textAnchor="middle">
                {spec.polyLabel}
              </text>
              <text x="310" y="146" fill="#6ee7b7" fontSize="11.5" fontWeight="bold" textAnchor="middle">
                {spec.directLabel}
              </text>
            </>
          ) : (
            <>
              {/* Τεθλασμένη Α-Β-Γ */}
              <polyline
                points="110,124 310,36 510,124"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              {/* Ευθύγραμμο τμήμα ΑΓ */}
              <line
                x1="110"
                y1="124"
                x2="510"
                y2="124"
                stroke="#34d399"
                strokeWidth="3.5"
                strokeDasharray="7 4"
              />
              <circle cx="110" cy="124" r="5.5" fill="#38bdf8" />
              <text x="96" y="142" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="middle">
                {spec.p1}
              </text>

              <circle cx="310" cy="36" r="5.5" fill="#fbbf24" />
              <text x="310" y="22" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">
                {spec.p2}
              </text>

              <circle cx="510" cy="124" r="5.5" fill="#38bdf8" />
              <text x="524" y="142" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="middle">
                {spec.p3}
              </text>

              <text x="200" y="68" fill="#fbbf24" fontSize="11" fontWeight="bold" textAnchor="end">
                {spec.s1}
              </text>
              <text x="420" y="68" fill="#fbbf24" fontSize="11" fontWeight="bold" textAnchor="start">
                {spec.s2}
              </text>
              <text x="310" y="146" fill="#6ee7b7" fontSize="11.5" fontWeight="bold" textAnchor="middle">
                {spec.directLabel}
              </text>
            </>
          )}

          <text x="310" y="172" fill="#e2e8f0" fontSize="11.5" fontWeight="bold" textAnchor="middle">
            {isEn ? 'RESULT:' : 'ΑΠΟΤΕΛΕΣΜΑ:'} {spec.summary}
          </text>
        </svg>
      </div>
    );
  }

  // 3. Δέσμη ευθειών από ένα σημείο
  if (kind === 'pencil') {
    return (
      <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
        <svg
          viewBox="0 0 620 155"
          role="img"
          aria-label={spec.ariaLabel}
          className="w-full max-w-[580px] h-auto mx-auto block select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <line x1="130" y1="75" x2="490" y2="75" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1="165" y1="22" x2="455" y2="128" stroke="#818cf8" strokeWidth="2.5" />
          <line x1="165" y1="128" x2="455" y2="22" stroke="#f59e0b" strokeWidth="2.5" />
          <line x1="310" y1="16" x2="310" y2="132" stroke="#34d399" strokeWidth="2" strokeDasharray="5 4" />
          <circle cx="310" cy="75" r="6" fill="#fbbf24" />
          <text x="326" y="66" fill="#fde68a" fontSize="12" fontWeight="bold">
            Α
          </text>
          <text x="310" y="147" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.summary}
          </text>
        </svg>
      </div>
    );
  }

  // 4. Δύο τεμνόμενες ευθείες
  if (kind === 'intersect') {
    return (
      <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
        <svg
          viewBox="0 0 620 155"
          role="img"
          aria-label={spec.ariaLabel}
          className="w-full max-w-[580px] h-auto mx-auto block select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <line x1="140" y1="30" x2="480" y2="120" stroke="#38bdf8" strokeWidth="3" />
          <line x1="140" y1="120" x2="480" y2="30" stroke="#f59e0b" strokeWidth="3" />
          <circle cx="310" cy="75" r="6" fill="#34d399" />
          <text x="310" y="56" fill="#6ee7b7" fontSize="12" fontWeight="bold" textAnchor="middle">
            Σ
          </text>
          <text x="155" y="25" fill="#7dd3fc" fontSize="11" fontWeight="bold">
            ε₁
          </text>
          <text x="155" y="135" fill="#fde68a" fontSize="11" fontWeight="bold">
            ε₂
          </text>
          <text x="310" y="146" fill="#e2e8f0" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.summary}
          </text>
        </svg>
      </div>
    );
  }

  // 5. Επίπεδο από 3 μη συνευθειακά σημεία
  if (kind === 'plane') {
    return (
      <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
        <svg
          viewBox="0 0 620 155"
          role="img"
          aria-label={spec.ariaLabel}
          className="w-full max-w-[580px] h-auto mx-auto block select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <polygon
            points="170,32 490,32 450,122 130,122"
            fill="#1e293b"
            stroke="#38bdf8"
            strokeWidth="2.5"
          />
          <circle cx="240" cy="64" r="5" fill="#fbbf24" />
          <text x="240" y="52" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">
            Α
          </text>
          <circle cx="370" cy="58" r="5" fill="#fbbf24" />
          <text x="370" y="46" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">
            Β
          </text>
          <circle cx="305" cy="98" r="5" fill="#fbbf24" />
          <text x="305" y="114" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">
            Γ
          </text>
          <text x="310" y="144" fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="middle">
            {spec.summary}
          </text>
        </svg>
      </div>
    );
  }

  // 6. Σύγκριση δύο ξεχωριστών τμημάτων ΑΒ και ΓΔ
  if (kind === 'compare') {
    return (
      <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
        <svg
          viewBox="0 0 620 155"
          role="img"
          aria-label={spec.ariaLabel}
          className="w-full max-w-[580px] h-auto mx-auto block select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <line x1="120" y1="46" x2={spec.xEnd1 || 420} y2="46" stroke="#38bdf8" strokeWidth="3.5" />
          <circle cx="120" cy="46" r="5" fill="#fbbf24" />
          <circle cx={spec.xEnd1 || 420} cy="46" r="5" fill="#fbbf24" />
          <text x="105" y="50" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="end">
            Α
          </text>
          <text x={(spec.xEnd1 || 420) + 14} y="50" fill="#7dd3fc" fontSize="12" fontWeight="bold" textAnchor="start">
            Β ({spec.segLeft})
          </text>

          <line x1="120" y1="96" x2={spec.xEnd2 || 340} y2="96" stroke="#f59e0b" strokeWidth="3.5" />
          <circle cx="120" cy="96" r="5" fill="#38bdf8" />
          <circle cx={spec.xEnd2 || 340} cy="96" r="5" fill="#38bdf8" />
          <text x="105" y="100" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="end">
            Γ
          </text>
          <text x={(spec.xEnd2 || 340) + 14} y="100" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="start">
            Δ ({spec.segRight})
          </text>

          <text x="310" y="138" fill="#34d399" fontSize="11.5" fontWeight="bold" textAnchor="middle">
            {isEn ? 'RESULT:' : 'ΑΠΟΤΕΛΕΣΜΑ:'} {spec.summary}
          </text>
        </svg>
      </div>
    );
  }

  // 7. Προεπιλεγμένο ευθύγραμμο σχήμα (ευθεία / ημιευθεία / ευθύγραμμο τμήμα / μέσο)
  return (
    <div className="w-full max-w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-2">
      <svg
        viewBox="0 0 620 140"
        role="img"
        aria-label={spec.ariaLabel}
        className="w-full max-w-[580px] h-auto mx-auto block select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <line x1="70" y1="66" x2="550" y2="66" stroke="#38bdf8" strokeWidth="3" />
        <circle cx="150" cy="66" r="5.5" fill="#fbbf24" />
        <text x="150" y="48" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">
          {spec.pLeft}
        </text>

        {spec.pMid && (
          <>
            <circle cx="310" cy="66" r="5.5" fill="#34d399" />
            <text x="310" y="48" fill="#6ee7b7" fontSize="12" fontWeight="bold" textAnchor="middle">
              {spec.pMid}
            </text>
          </>
        )}

        <circle cx="470" cy="66" r="5.5" fill="#fbbf24" />
        <text x="470" y="48" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">
          {spec.pRight}
        </text>

        <text x="230" y="96" fill="#e2e8f0" fontSize="11" fontWeight="bold" textAnchor="middle">
          {spec.segLeft}
        </text>
        <text x="390" y="96" fill="#e2e8f0" fontSize="11" fontWeight="bold" textAnchor="middle">
          {spec.segRight}
        </text>
        <text x="310" y="124" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
          {isEn ? 'RESULT:' : 'ΑΠΟΤΕΛΕΣΜΑ:'} {spec.summary}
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
    pageTitle: "Ασκήσεις: Βασικές Γεωμετρικές Έννοιες | Α' Γυμνασίου",
    pageDesc:
      "12 επιλεγμένες ασκήσεις και προβλήματα σε σημείο, ευθεία, ημιευθεία, ευθύγραμμο τμήμα, μέσο τμήματος και τεθλασμένες γραμμές για την Α' Γυμνασίου.",
    navGrade: "Α' Γυμνασίου",
    theoryBtn: 'ΘΕΩΡΙΑ',
    bannerBadge: "Α' ΓΥΜΝΑΣΙΟΥ • ΚΕΦΑΛΑΙΟ ΓΕΩΜΕΤΡΙΑΣ 01 • ΕΞΑΣΚΗΣΗ",
    bannerTitle: 'Βασικές Γεωμετρικές Έννοιες & Σχήματα',
    bannerSubtitle:
      'Επίλυσε 12 αυτόνομες ασκήσεις σε ευθείες, τμήματα, μέσα και τεθλασμένες γραμμές. Πάτησε «ΕΛΕΓΧΟΣ ΑΠΑΝΤΗΣΕΩΝ» για βαθμολογία και επεξηγηματικά σχήματα.',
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
    breadcrumbHome: 'Αρχική',
    breadcrumbCurrent: 'Ασκήσεις: Βασικές Γεωμετρικές Έννοιες',
  },
  en: {
    pageTitle: 'Exercises: Basic Geometric Concepts | Grade 7',
    pageDesc:
      '12 dynamic exercises and problems on points, lines, rays, segments, midpoints, and polygonal paths for Grade 7.',
    navGrade: 'Grade 7',
    theoryBtn: 'THEORY',
    bannerBadge: 'GRADE 7 • GEOMETRY CHAPTER 01 • PRACTICE',
    bannerTitle: 'Basic Geometric Concepts & Figures',
    bannerSubtitle:
      'Solve 12 standalone exercises on lines, segments, midpoints, and polygonal chains. Click "CHECK ANSWERS" for your score and explanatory diagrams.',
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
    breadcrumbHome: 'Home',
    breadcrumbCurrent: 'Exercises: Basic Geometric Concepts',
  },
};

// ============================================================================
// 12 ΔΕΞΑΜΕΝΕΣ (ΚΑΘΕΜΙΑ ΜΕ ≥10 ΕΚΔΟΣΕΙΣ & ΤΥΧΑΙΑ ΝΟΥΜΕΡΑ)
// ============================================================================

const POOL_1_BASIC_LINES = [
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΒΑΣΙΚΕΣ ΕΝΝΟΙΕΣ: ΕΥΘΕΙΑ' : 'BASIC CONCEPTS: LINE',
    question:
      locale === 'el'
        ? 'Πόσες ευθείες μπορούν να περάσουν από <strong>δύο διαφορετικά σημεία Α και Β</strong> του επιπέδου;'
        : 'How many distinct straight lines can pass through <strong>two distinct points A and B</strong> on a plane?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Μία και μοναδική ευθεία' : 'Exactly one unique line',
      locale === 'el'
        ? ['Άπειρες ευθείες', 'Καμία ευθεία', 'Ακριβώς δύο ευθείες']
        : ['Infinitely many lines', 'No line', 'Exactly two lines']
    ),
    correctAnswer:
      locale === 'el' ? 'Μία και μοναδική ευθεία' : 'Exactly one unique line',
    solution:
      locale === 'el'
        ? 'Από δύο διακεκριμένα σημεία Α και Β διέρχεται μία και μοναδική ευθεία.'
        : 'Through two distinct points A and B passes exactly one unique straight line.',
    diagram: {
      kind: 'line',
      pLeft: 'Α',
      pMid: '',
      pRight: 'Β',
      segLeft: 'ΑΒ',
      segRight: '',
      summary: locale === 'el' ? 'Μία μοναδική ευθεία' : 'One unique line',
      ariaLabel: locale === 'el' ? 'Ευθεία που διέρχεται από τα σημεία Α και Β' : 'Line passing through A and B',
    },
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΒΑΣΙΚΕΣ ΕΝΝΟΙΕΣ: ΣΗΜΕΙΟ & ΕΥΘΕΙΕΣ' : 'BASIC CONCEPTS: POINT & LINES',
    question:
      locale === 'el'
        ? 'Πόσες ευθείες μπορούν να περάσουν από <strong>ένα μόνο σημείο Α</strong> του επιπέδου;'
        : 'How many distinct straight lines can pass through <strong>a single point A</strong> on a plane?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Άπειρες ευθείες' : 'Infinitely many lines',
      locale === 'el'
        ? ['Μία και μοναδική ευθεία', 'Δύο ευθείες', 'Καμία ευθεία']
        : ['Exactly one line', 'Two lines', 'No line']
    ),
    correctAnswer:
      locale === 'el' ? 'Άπειρες ευθείες' : 'Infinitely many lines',
    solution:
      locale === 'el'
        ? 'Από ένα μόνο σημείο διέρχονται άπειρες ευθείες.'
        : 'Through a single point pass infinitely many lines.',
    diagram: {
      kind: 'pencil',
      summary: locale === 'el' ? 'Άπειρες ευθείες από το Α' : 'Infinitely many lines through A',
      ariaLabel: locale === 'el' ? 'Δέσμη ευθειών που περνούν από το σημείο Α' : 'Pencil of lines through point A',
    },
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΒΑΣΙΚΕΣ ΕΝΝΟΙΕΣ: ΗΜΙΕΥΘΕΙΑ' : 'BASIC CONCEPTS: RAY',
    question:
      locale === 'el'
        ? 'Ποιο από τα παρακάτω γεωμετρικά σχήματα έχει <strong>αρχή αλλά δεν έχει τέλος</strong>;'
        : 'Which geometric figure has <strong>a starting endpoint but no ending point</strong>?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Η ημιευθεία' : 'A ray',
      locale === 'el'
        ? ['Το ευθύγραμμο τμήμα', 'Η ευθεία', 'Το επίπεδο']
        : ['A line segment', 'A straight line', 'A plane']
    ),
    correctAnswer: locale === 'el' ? 'Η ημιευθεία' : 'A ray',
    solution:
      locale === 'el'
        ? 'Η ημιευθεία έχει αρχή αλλά δεν έχει τέλος.'
        : 'A ray has a starting endpoint and no ending point.',
    diagram: {
      kind: 'line',
      pLeft: 'Ο',
      pMid: 'Α',
      pRight: '➔',
      segLeft: locale === 'el' ? 'Αρχή Ο' : 'Origin O',
      segRight: '➔',
      summary: locale === 'el' ? 'Ημιευθεία ΟΑ' : 'Ray OA',
      ariaLabel: locale === 'el' ? 'Ημιευθεία με αρχή Ο' : 'Ray with origin O',
    },
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΒΑΣΙΚΕΣ ΕΝΝΟΙΕΣ: ΑΝΤΙΚΕΙΜΕΝΕΣ ΗΜΙΕΥΘΕΙΕΣ' : 'BASIC CONCEPTS: OPPOSITE RAYS',
    question:
      locale === 'el'
        ? 'Δύο ημιευθείες Οx και Οy στην ίδια ευθεία, με κοινή αρχή το Ο και αντίθετες κατευθύνσεις ονομάζονται:'
        : 'Two rays Ox and Oy on the same line, sharing origin O and pointing in opposite directions, are:',
    options: makeUniqueOptions(
      locale === 'el' ? 'Αντικείμενες ημιευθείες' : 'Opposite rays',
      locale === 'el'
        ? ['Συμπληρωματικές ημιευθείες', 'Παράλληλες ημιευθείες', 'Διαδοχικές ημιευθείες']
        : ['Complementary rays', 'Parallel rays', 'Consecutive rays']
    ),
    correctAnswer: locale === 'el' ? 'Αντικείμενες ημιευθείες' : 'Opposite rays',
    solution:
      locale === 'el'
        ? 'Σημείο Ο πάνω σε ευθεία τη χωρίζει σε δύο αντικείμενες ημιευθείες.'
        : 'Point O on a line divides it into two opposite rays.',
    diagram: {
      kind: 'line',
      pLeft: 'x',
      pMid: 'Ο',
      pRight: 'y',
      segLeft: 'Οx',
      segRight: 'Οy',
      summary: locale === 'el' ? 'Αντικείμενες ημιευθείες Οx, Οy' : 'Opposite rays Ox, Oy',
      ariaLabel: locale === 'el' ? 'Αντικείμενες ημιευθείες Οx και Οy' : 'Opposite rays Ox and Oy',
    },
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΒΑΣΙΚΕΣ ΕΝΝΟΙΕΣ: ΣΥΝΕΥΘΕΙΑΚΑ ΣΗΜΕΙΑ' : 'BASIC CONCEPTS: COLLINEAR POINTS',
    question:
      locale === 'el'
        ? 'Πώς ονομάζονται τρία ή περισσότερα σημεία που βρίσκονται <strong>πάνω στην ίδια ευθεία</strong>;'
        : 'What are three or more points called when they lie <strong>on the same straight line</strong>?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Συνευθειακά σημεία' : 'Collinear points',
      locale === 'el'
        ? ['Διαδοχικά σημεία', 'Συμμετρικά σημεία', 'Ισαπέχοντα σημεία']
        : ['Consecutive points', 'Symmetric points', 'Equidistant points']
    ),
    correctAnswer:
      locale === 'el' ? 'Συνευθειακά σημεία' : 'Collinear points',
    solution:
      locale === 'el'
        ? 'Σημεία που ανήκουν στην ίδια ευθεία ονομάζονται συνευθειακά.'
        : 'Points on the same straight line are collinear.',
    diagram: {
      kind: 'line',
      pLeft: 'Α',
      pMid: 'Β',
      pRight: 'Γ',
      segLeft: 'ΑΒ',
      segRight: 'ΒΓ',
      summary: locale === 'el' ? 'Συνευθειακά σημεία Α, Β, Γ' : 'Collinear points A, B, C',
      ariaLabel: locale === 'el' ? 'Συνευθειακά σημεία Α, Β, Γ' : 'Collinear points A, B, C',
    },
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΒΑΣΙΚΕΣ ΕΝΝΟΙΕΣ: ΕΥΘΥΓΡΑΜΜΟ ΤΜΗΜΑ' : 'BASIC CONCEPTS: LINE SEGMENT',
    question:
      locale === 'el'
        ? 'Ποιο γεωμετρικό σχήμα ορίζεται ανάμεσα σε δύο άκρα Α και Β;'
        : 'Which geometric figure is bounded between two endpoints A and B?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Το ευθύγραμμο τμήμα ΑΒ' : 'Line segment AB',
      locale === 'el'
        ? ['Η ημιευθεία ΑΒ', 'Η ευθεία ΑΒ', 'Η τεθλασμένη γραμμή']
        : ['Ray AB', 'Straight line AB', 'Polygonal chain']
    ),
    correctAnswer:
      locale === 'el' ? 'Το ευθύγραμμο τμήμα ΑΒ' : 'Line segment AB',
    solution:
      locale === 'el'
        ? 'Το ευθύγραμμο τμήμα ΑΒ ορίζεται από τα δύο άκρα του Α και Β.'
        : 'Line segment AB is bounded by endpoints A and B.',
    diagram: {
      kind: 'line',
      pLeft: 'Α',
      pMid: '',
      pRight: 'Β',
      segLeft: locale === 'el' ? 'Τμήμα ΑΒ' : 'Segment AB',
      segRight: '',
      summary: locale === 'el' ? 'Ευθύγραμμο τμήμα ΑΒ' : 'Line segment AB',
      ariaLabel: locale === 'el' ? 'Ευθύγραμμο τμήμα ΑΒ' : 'Line segment AB',
    },
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΒΑΣΙΚΕΣ ΕΝΝΟΙΕΣ: ΕΠΙΠΕΔΟ' : 'BASIC CONCEPTS: PLANE',
    question:
      locale === 'el'
        ? 'Από <strong>τρία μη συνευθειακά σημεία</strong> διέρχεται:'
        : 'Through <strong>three non-collinear points</strong> passes:',
    options: makeUniqueOptions(
      locale === 'el' ? 'Ένα και μοναδικό επίπεδο' : 'Exactly one unique plane',
      locale === 'el'
        ? ['Άπειρα επίπεδα', 'Κανένα επίπεδο', 'Ακριβώς τρία επίπεδα']
        : ['Infinitely many planes', 'No plane', 'Exactly three planes']
    ),
    correctAnswer:
      locale === 'el' ? 'Ένα και μοναδικό επίπεδο' : 'Exactly one unique plane',
    solution:
      locale === 'el'
        ? 'Τρία μη συνευθειακά σημεία ορίζουν ένα μοναδικό επίπεδο.'
        : 'Three non-collinear points determine one unique plane.',
    diagram: {
      kind: 'plane',
      summary: locale === 'el' ? 'Ένα μοναδικό επίπεδο' : 'One unique plane',
      ariaLabel: locale === 'el' ? 'Τρία μη συνευθειακά σημεία που ορίζουν επίπεδο' : 'Three non-collinear points defining a plane',
    },
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΒΑΣΙΚΕΣ ΕΝΝΟΙΕΣ: ΕΥΘΕΙΑ' : 'BASIC CONCEPTS: LINE',
    question:
      locale === 'el'
        ? 'Ποια πρόταση για την <strong>ευθεία</strong> είναι σωστή;'
        : 'Which statement about a <strong>straight line</strong> is correct?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Δεν έχει ούτε αρχή ούτε τέλος' : 'It has neither start nor end',
      locale === 'el'
        ? ['Έχει αρχή αλλά όχι τέλος', 'Έχει αρχή και τέλος', 'Έχει πεπερασμένο μήκος']
        : ['Has start but no end', 'Has both start and end', 'Has finite length']
    ),
    correctAnswer:
      locale === 'el' ? 'Δεν έχει ούτε αρχή ούτε τέλος' : 'It has neither start nor end',
    solution:
      locale === 'el'
        ? 'Η ευθεία εκτείνεται απεριόριστα και προς τις δύο κατευθύνσεις.'
        : 'A line extends infinitely in both directions.',
    diagram: {
      kind: 'line',
      pLeft: '←',
      pMid: 'ε',
      pRight: '→',
      segLeft: '',
      segRight: '',
      summary: locale === 'el' ? 'Απεριόριστη ευθεία ε' : 'Infinite line l',
      ariaLabel: locale === 'el' ? 'Ευθεία χωρίς αρχή και τέλος' : 'Infinite straight line',
    },
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΒΑΣΙΚΕΣ ΕΝΝΟΙΕΣ: ΗΜΙΕΥΘΕΙΑ' : 'BASIC CONCEPTS: RAY',
    question:
      locale === 'el'
        ? 'Πώς συμβολίζουμε μια ημιευθεία με αρχή το σημείο Ο που περνά από το σημείο Α;'
        : 'How do we denote a ray starting at point O and passing through point A?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Ημιευθεία ΟΑ (ή Οx)' : 'Ray OA (or Ox)',
      locale === 'el'
        ? ['Τμήμα [ΟΑ]', 'Ευθεία (ΟΑ)', 'Επίπεδο ΟΑ']
        : ['Segment [OA]', 'Line (OA)', 'Plane OA']
    ),
    correctAnswer:
      locale === 'el' ? 'Ημιευθεία ΟΑ (ή Οx)' : 'Ray OA (or Ox)',
    solution:
      locale === 'el'
        ? 'Αρχή είναι το Ο και κατεύθυνση ορίζει το σημείο Α: ημιευθεία ΟΑ.'
        : 'Origin is O and direction is given by A: ray OA.',
    diagram: {
      kind: 'line',
      pLeft: 'Ο',
      pMid: 'Α',
      pRight: '→',
      segLeft: 'ΟΑ',
      segRight: '',
      summary: locale === 'el' ? 'Ημιευθεία ΟΑ' : 'Ray OA',
      ariaLabel: locale === 'el' ? 'Ημιευθεία ΟΑ' : 'Ray OA',
    },
  }),
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΒΑΣΙΚΕΣ ΕΝΝΟΙΕΣ: ΤΟΜΗ ΕΥΘΕΙΩΝ' : 'BASIC CONCEPTS: LINE INTERSECTION',
    question:
      locale === 'el'
        ? 'Δύο διαφορετικές ευθείες στο ίδιο επίπεδο που τέμνονται, πόσα κοινά σημεία έχουν;'
        : 'How many points do two distinct intersecting lines in the same plane share?',
    options: makeUniqueOptions(
      locale === 'el' ? 'Ακριβώς ένα σημείο' : 'Exactly one point',
      locale === 'el'
        ? ['Δύο σημεία', 'Άπειρα σημεία', 'Κανένα σημείο']
        : ['Two points', 'Infinitely many points', 'No point']
    ),
    correctAnswer:
      locale === 'el' ? 'Ακριβώς ένα σημείο' : 'Exactly one point',
    solution:
      locale === 'el'
        ? 'Δύο τεμνόμενες ευθείες έχουν ακριβώς ένα κοινό σημείο (τομή).'
        : 'Two intersecting lines share exactly one point.',
    diagram: {
      kind: 'intersect',
      summary: locale === 'el' ? 'Ένα σημείο τομής Σ' : 'One intersection point',
      ariaLabel: locale === 'el' ? 'Σημείο τομής δύο ευθειών' : 'Intersection of two lines',
    },
  }),
];

const POOL_2_MIDPOINT_CALC = Array.from({ length: 10 }, (_, i) => (locale) => {
  const ab = 8 + i * 2;
  const am = ab / 2;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΜΕΣΟ ΤΜΗΜΑΤΟΣ' : 'SEGMENT MIDPOINT',
    question:
      locale === 'el'
        ? `Ευθύγραμμο τμήμα ΑΒ έχει μήκος ${unitSpanHtml(`${numFmt(ab)} cm`)}. Αν <strong>Μ</strong> είναι το μέσο του ΑΒ, ποιο είναι το μήκος του <strong>ΑΜ</strong> σε cm;`
        : `Segment AB has length ${unitSpanHtml(`${numFmt(ab)} cm`)}. If <strong>M</strong> is the midpoint of AB, what is the length of <strong>AM</strong> in cm?`,
    correctAnswer: String(am),
    solution:
      locale === 'el'
        ? `ΑΜ ＝ ${fracHtml(ab, 2, true)} ＝ ${numFmt(am)} cm.`
        : `AM ＝ ${fracHtml(ab, 2, true)} ＝ ${numFmt(am)} cm.`,
    diagram: {
      kind: 'line',
      pLeft: 'Α',
      pMid: 'Μ',
      pRight: 'Β',
      segLeft: `${numFmt(am)} cm`,
      segRight: `${numFmt(am)} cm`,
      summary: `ΑΜ ＝ ${numFmt(am)} cm`,
      ariaLabel: locale === 'el' ? `Μέσο Μ τμήματος ΑΒ μήκους ${numFmt(ab)} cm` : `Midpoint M of segment AB of length ${numFmt(ab)} cm`,
    },
  };
});

const POOL_3_FULL_FROM_MID = Array.from({ length: 10 }, (_, i) => (locale) => {
  const am = 5 + i;
  const ab = 2 * am;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΜΕΣΟ ΤΜΗΜΑΤΟΣ' : 'SEGMENT MIDPOINT',
    question:
      locale === 'el'
        ? `Το σημείο <strong>Μ</strong> είναι το μέσο του ΑΒ. Αν <strong>ΜΒ ＝ ${unitSpanHtml(`${numFmt(am)} cm`)}</strong>, ποιο είναι το μήκος του <strong>ΑΒ</strong> σε cm;`
        : `Point <strong>M</strong> is the midpoint of AB. If <strong>MB ＝ ${unitSpanHtml(`${numFmt(am)} cm`)}</strong>, what is the length of <strong>AB</strong> in cm?`,
    correctAnswer: String(ab),
    solution:
      locale === 'el'
        ? `ΑΒ ＝ 2 · ${numFmt(am)} ＝ ${numFmt(ab)} cm.`
        : `AB ＝ 2 · ${numFmt(am)} ＝ ${numFmt(ab)} cm.`,
    diagram: {
      kind: 'line',
      pLeft: 'Α',
      pMid: 'Μ',
      pRight: 'Β',
      segLeft: `${numFmt(am)} cm`,
      segRight: `${numFmt(am)} cm`,
      summary: `ΑΒ ＝ ${numFmt(ab)} cm`,
      ariaLabel: locale === 'el' ? `Τμήμα ΑΒ με ΜΒ ＝ ${numFmt(am)} cm` : `Segment AB with MB ＝ ${numFmt(am)} cm`,
    },
  };
});

const POOL_4_COORDINATE_DIST = Array.from({ length: 10 }, (_, i) => (locale) => {
  const a = 2 + (i % 4);
  const dist = 5 + ((i * 3) % 10);
  const b = a + dist;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΑΠΟΣΤΑΣΗ ΣΗΜΕΙΩΝ' : 'DISTANCE BETWEEN POINTS',
    question:
      locale === 'el'
        ? `Σε άξονα το Α είναι στο ${unitSpanHtml(`${numFmt(a)} cm`)} και το Β στο ${unitSpanHtml(`${numFmt(b)} cm`)}. Ποια είναι η απόσταση <strong>ΑΒ</strong> σε cm;`
        : `On an axis, A is at ${unitSpanHtml(`${numFmt(a)} cm`)} and B is at ${unitSpanHtml(`${numFmt(b)} cm`)}. What is distance <strong>AB</strong> in cm?`,
    correctAnswer: String(dist),
    solution:
      locale === 'el'
        ? `ΑΒ ＝ ${numFmt(b)} － ${numFmt(a)} ＝ ${numFmt(dist)} cm.`
        : `AB ＝ ${numFmt(b)} － ${numFmt(a)} ＝ ${numFmt(dist)} cm.`,
    diagram: {
      kind: 'line',
      pLeft: `Α(${numFmt(a)})`,
      pMid: '',
      pRight: `Β(${numFmt(b)})`,
      segLeft: `${numFmt(dist)} cm`,
      segRight: '',
      summary: `ΑΒ ＝ ${numFmt(dist)} cm`,
      ariaLabel: locale === 'el' ? `Απόσταση μεταξύ θέσεων ${numFmt(a)} και ${numFmt(b)}` : `Distance between ${numFmt(a)} and ${numFmt(b)}`,
    },
  };
});

const POOL_5_COLLINEAR_SUM = Array.from({ length: 10 }, (_, i) => (locale) => {
  const ab = 4 + (i % 6);
  const bc = 3 + ((i * 2) % 6);
  const cd = 5 + ((i * 3) % 7);
  const total = ab + bc + cd;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΔΙΑΔΟΧΙΚΑ ΤΜΗΜΑΤΑ' : 'CONSECUTIVE SEGMENTS',
    question:
      locale === 'el'
        ? `Σε ευθεία διαδοχικά σημεία Α, Β, Γ, Δ έχουν ΑΒ ＝ ${unitSpanHtml(`${numFmt(ab)} cm`)}, ΒΓ ＝ ${unitSpanHtml(`${numFmt(bc)} cm`)} και ΓΔ ＝ ${unitSpanHtml(`${numFmt(cd)} cm`)}. Πόσο είναι το <strong>ΑΔ</strong> σε cm;`
        : `Collinear points A, B, C, D have AB ＝ ${unitSpanHtml(`${numFmt(ab)} cm`)}, BC ＝ ${unitSpanHtml(`${numFmt(bc)} cm`)}, and CD ＝ ${unitSpanHtml(`${numFmt(cd)} cm`)}. What is <strong>AD</strong> in cm?`,
    correctAnswer: String(total),
    solution:
      locale === 'el'
        ? `ΑΔ ＝ ${numFmt(ab)} ＋ ${numFmt(bc)} ＋ ${numFmt(cd)} ＝ ${numFmt(total)} cm.`
        : `AD ＝ ${numFmt(ab)} ＋ ${numFmt(bc)} ＋ ${numFmt(cd)} ＝ ${numFmt(total)} cm.`,
    diagram: {
      kind: 'line',
      pLeft: 'Α',
      pMid: 'Β, Γ',
      pRight: 'Δ',
      segLeft: `${numFmt(ab)} cm`,
      segRight: `${numFmt(bc + cd)} cm`,
      summary: `ΑΔ ＝ ${numFmt(total)} cm`,
      ariaLabel: locale === 'el' ? `Συνολικό ευθύγραμμο τμήμα ΑΔ ＝ ${numFmt(total)} cm` : `Total straight segment AD ＝ ${numFmt(total)} cm`,
    },
  };
});

// Τεθλασμένη γραμμή ΑΒΓΔ -> Σχεδιάζεται πραγματική τεθλασμένη γραμμή (kind: 'polyline')
const POOL_6_POLYLINE_LEN = Array.from({ length: 10 }, (_, i) => (locale) => {
  const s1 = 3 + (i % 5);
  const s2 = 4 + ((i * 2) % 5);
  const s3 = 5 + ((i * 3) % 6);
  const sum = s1 + s2 + s3;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΤΕΘΛΑΣΜΕΝΗ ΓΡΑΜΜΗ' : 'POLYGONAL PATH',
    question:
      locale === 'el'
        ? `Τεθλασμένη γραμμή ΑΒΓΔ έχει τμήματα ${unitSpanHtml(`${numFmt(s1)} m`)}, ${unitSpanHtml(`${numFmt(s2)} m`)} και ${unitSpanHtml(`${numFmt(s3)} m`)}. Ποιο είναι το συνολικό μήκος της σε μέτρα;`
        : `Polygonal chain ABCD has segments ${unitSpanHtml(`${numFmt(s1)} m`)}, ${unitSpanHtml(`${numFmt(s2)} m`)}, and ${unitSpanHtml(`${numFmt(s3)} m`)}. What is its total length in meters?`,
    correctAnswer: String(sum),
    solution:
      locale === 'el'
        ? `L ＝ ${numFmt(s1)} ＋ ${numFmt(s2)} ＋ ${numFmt(s3)} ＝ ${numFmt(sum)} m.`
        : `L ＝ ${numFmt(s1)} ＋ ${numFmt(s2)} ＋ ${numFmt(s3)} ＝ ${numFmt(sum)} m.`,
    diagram: {
      kind: 'polyline',
      p1: 'Α',
      p2: 'Β',
      p3: 'Γ',
      p4: 'Δ',
      s1: `${numFmt(s1)} m`,
      s2: `${numFmt(s2)} m`,
      s3: `${numFmt(s3)} m`,
      summary: `L ＝ ${numFmt(sum)} m`,
      ariaLabel: locale === 'el' ? `Τεθλασμένη γραμμή ΑΒΓΔ συνολικού μήκους ${numFmt(sum)} m` : `Polygonal chain ABCD of total length ${numFmt(sum)} m`,
    },
  };
});

// Σύγκριση συντομότερης διαδρομής (ευθύγραμμο τμήμα) & τεθλασμένης -> Σχεδιάζονται ΚΑΙ ΟΙ ΔΥΟ (kind: 'shortest_path')
const POOL_7_SHORTEST_PATH_MCQ = [
  (locale) => ({
    type: 'mcq',
    topic: locale === 'el' ? 'ΣΥΝΤΟΜΟΤΕΡΗ ΔΙΑΔΡΟΜΗ' : 'SHORTEST PATH',
    question:
      locale === 'el'
        ? 'Αν Α, Β, Γ δεν βρίσκονται στην ίδια ευθεία, ποια σχέση ισχύει;'
        : 'If A, B, and C are not collinear, which relationship holds?',
    options: makeUniqueOptions(
      locale === 'el' ? 'ΑΓ ＜ ΑΒ ＋ ΒΓ' : 'AC ＜ AB ＋ BC',
      locale === 'el'
        ? ['ΑΓ ＝ ΑΒ ＋ ΒΓ', 'ΑΓ ＞ ΑΒ ＋ ΒΓ', 'ΑΓ ＝ 2 · (ΑΒ ＋ ΒΓ)']
        : ['AC ＝ AB ＋ BC', 'AC ＞ AB ＋ BC', 'AC ＝ 2 · (AB ＋ BC)']
    ),
    correctAnswer: locale === 'el' ? 'ΑΓ ＜ ΑΒ ＋ ΒΓ' : 'AC ＜ AB ＋ BC',
    solution:
      locale === 'el'
        ? 'Το ευθύγραμμο τμήμα ΑΓ είναι συντομότερο από την τεθλασμένη ΑΒ ＋ ΒΓ.'
        : 'Straight segment AC is shorter than polygonal path AB ＋ BC.',
    diagram: {
      kind: 'shortest_path',
      p1: 'Α',
      p2: 'Β',
      p3: 'Γ',
      s1: 'ΑΒ',
      s2: 'ΒΓ',
      directLabel: locale === 'el' ? 'Ευθύγραμμο ΑΓ (συντομότερο)' : 'Straight AC (shortest)',
      summary: locale === 'el' ? 'ΑΓ ＜ ΑΒ ＋ ΒΓ' : 'AC ＜ AB ＋ BC',
      ariaLabel: locale === 'el' ? 'Σύγκριση ευθύγραμμου τμήματος ΑΓ και τεθλασμένης ΑΒΓ' : 'Comparison of straight segment AC and polygonal path ABC',
    },
  }),
  ...Array.from({ length: 9 }, (_, i) => (locale) => {
    const polyLen = 18 + i * 2;
    const validDirect = polyLen - (3 + (i % 3));
    const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

    return {
      type: 'mcq',
      topic: locale === 'el' ? 'ΣΥΝΤΟΜΟΤΕΡΗ ΔΙΑΔΡΟΜΗ' : 'SHORTEST PATH',
      question:
        locale === 'el'
          ? `Μια τεθλασμένη γραμμή ΑΒΓΔ έχει μήκος ${unitSpanHtml(`${numFmt(polyLen)} cm`)}. Ποιο μπορεί να είναι το μήκος του ευθύγραμμου τμήματος ΑΔ ανάμεσα στα άκρα της;`
          : `A polygonal chain ABCD has length ${unitSpanHtml(`${numFmt(polyLen)} cm`)}. Which could be the length of the straight segment AD between its endpoints?`,
      options: makeUniqueOptions(
        `${numFmt(validDirect)} cm`,
        [`${numFmt(polyLen)} cm`, `${numFmt(polyLen + 3)} cm`, `${numFmt(polyLen + 6)} cm`]
      ),
      correctAnswer: `${numFmt(validDirect)} cm`,
      solution:
        locale === 'el'
          ? `Το ευθύγραμμο τμήμα ΑΔ είναι μικρότερο από την τεθλασμένη (${numFmt(polyLen)} cm), άρα ${numFmt(validDirect)} cm.`
          : `The straight segment AD is shorter than the polygonal chain (${numFmt(polyLen)} cm), so ${numFmt(validDirect)} cm.`,
      diagram: {
        kind: 'shortest_path',
        p1: 'Α',
        p2: 'Β',
        p3: 'Γ',
        p4: 'Δ',
        polyLabel: locale === 'el' ? `Τεθλασμένη ΑΒΓΔ ＝ ${numFmt(polyLen)} cm` : `Polygonal ABCD ＝ ${numFmt(polyLen)} cm`,
        directLabel: locale === 'el' ? `Ευθύγραμμο ΑΔ ＝ ${numFmt(validDirect)} cm` : `Straight AD ＝ ${numFmt(validDirect)} cm`,
        summary: `${numFmt(validDirect)} cm ＜ ${numFmt(polyLen)} cm`,
        ariaLabel: locale === 'el' ? `Τεθλασμένη ΑΒΓΔ μήκους ${numFmt(polyLen)} cm και ευθύγραμμο ΑΔ μήκους ${numFmt(validDirect)} cm` : `Polygonal ABCD of ${numFmt(polyLen)} cm and straight AD of ${numFmt(validDirect)} cm`,
      },
    };
  }),
];

const POOL_8_DOUBLE_MIDPOINT = Array.from({ length: 10 }, (_, i) => (locale) => {
  const ab = 8 + i * 2;
  const bc = 12 + i * 2;
  const m1b = ab / 2;
  const bm2 = bc / 2;
  const m1m2 = m1b + bm2;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΣΥΝΘΕΤΑ ΜΕΣΑ' : 'COMPLEX MIDPOINTS',
    question:
      locale === 'el'
        ? `Διαδοχικά τμήματα ΑΒ ＝ ${unitSpanHtml(`${numFmt(ab)} cm`)} και ΒΓ ＝ ${unitSpanHtml(`${numFmt(bc)} cm`)} έχουν μέσα <strong>Μ₁</strong> (του ΑΒ) και <strong>Μ₂</strong> (του ΒΓ). Πόσο είναι το <strong>Μ₁Μ₂</strong> σε cm;`
        : `Consecutive segments AB ＝ ${unitSpanHtml(`${numFmt(ab)} cm`)} and BC ＝ ${unitSpanHtml(`${numFmt(bc)} cm`)} have midpoints <strong>M₁</strong> (of AB) and <strong>M₂</strong> (of BC). What is <strong>M₁M₂</strong> in cm?`,
    correctAnswer: String(m1m2),
    solution:
      locale === 'el'
        ? `Μ₁Μ₂ ＝ ${numFmt(m1b)} ＋ ${numFmt(bm2)} ＝ ${numFmt(m1m2)} cm.`
        : `M₁M₂ ＝ ${numFmt(m1b)} ＋ ${numFmt(bm2)} ＝ ${numFmt(m1m2)} cm.`,
    diagram: {
      kind: 'line',
      pLeft: 'Μ₁',
      pMid: 'Β',
      pRight: 'Μ₂',
      segLeft: `${numFmt(m1b)} cm`,
      segRight: `${numFmt(bm2)} cm`,
      summary: `Μ₁Μ₂ ＝ ${numFmt(m1m2)} cm`,
      ariaLabel: locale === 'el' ? `Απόσταση Μ₁Μ₂ ＝ ${numFmt(m1m2)} cm` : `Distance M₁M₂ ＝ ${numFmt(m1m2)} cm`,
    },
  };
});

const POOL_9_COMPARISON_MCQ = Array.from({ length: 10 }, (_, i) => (locale) => {
  const len1 = 8 + (i % 5);
  const diff = 1 + (i % 4);
  const isGreater = i % 2 === 0;
  const len2 = isGreater ? len1 - diff : len1 + diff;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  const correct = isGreater
    ? locale === 'el'
      ? 'ΑΒ ＞ ΓΔ'
      : 'AB ＞ CD'
    : locale === 'el'
    ? 'ΑΒ ＜ ΓΔ'
    : 'AB ＜ CD';

  const wrong = isGreater
    ? locale === 'el'
      ? ['ΑΒ ＜ ΓΔ', 'ΑΒ ＝ ΓΔ', 'ΑΒ ＋ ΓΔ ＝ 0']
      : ['AB ＜ CD', 'AB ＝ CD', 'AB ＋ CD ＝ 0']
    : locale === 'el'
    ? ['ΑΒ ＞ ΓΔ', 'ΑΒ ＝ ΓΔ', 'ΑΒ ＋ ΓΔ ＝ 0']
    : ['AB ＞ CD', 'AB ＝ CD', 'AB ＋ CD ＝ 0'];

  return {
    type: 'mcq',
    topic: locale === 'el' ? 'ΣΥΓΚΡΙΣΗ ΤΜΗΜΑΤΩΝ' : 'SEGMENT COMPARISON',
    question:
      locale === 'el'
        ? `Αν ΑΒ ＝ ${unitSpanHtml(`${numFmt(len1)} cm`)} και ΓΔ ＝ ${unitSpanHtml(`${numFmt(len2)} cm`)}, ποια σχέση ισχύει;`
        : `If AB ＝ ${unitSpanHtml(`${numFmt(len1)} cm`)} and CD ＝ ${unitSpanHtml(`${numFmt(len2)} cm`)}, which relation holds?`,
    options: makeUniqueOptions(correct, wrong),
    correctAnswer: correct,
    solution:
      locale === 'el'
        ? `${numFmt(len1)} ${isGreater ? '＞' : '＜'} ${numFmt(len2)}, άρα ${correct}.`
        : `${numFmt(len1)} ${isGreater ? '＞' : '＜'} ${numFmt(len2)}, so ${correct}.`,
    diagram: {
      kind: 'compare',
      xEnd1: isGreater ? 430 : 320,
      xEnd2: isGreater ? 320 : 430,
      segLeft: `${numFmt(len1)} cm`,
      segRight: `${numFmt(len2)} cm`,
      summary: correct,
      ariaLabel: locale === 'el' ? `Σύγκριση ευθυγράμμων τμημάτων ${correct}` : `Comparison of segments ${correct}`,
    },
  };
});

const POOL_10_SUBTRACTION = Array.from({ length: 10 }, (_, i) => (locale) => {
  const ac = 18 + i * 2;
  const ab = 6 + ((i * 2) % 7);
  const bc = ac - ab;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΜΗΚΟΣ ΤΜΗΜΑΤΟΣ' : 'SEGMENT LENGTH',
    question:
      locale === 'el'
        ? `Σε ευθεία το Β είναι ανάμεσα στα Α και Γ. Αν ΑΓ ＝ ${unitSpanHtml(`${numFmt(ac)} cm`)} και ΑΒ ＝ ${unitSpanHtml(`${numFmt(ab)} cm`)}, πόσο είναι το <strong>ΒΓ</strong> σε cm;`
        : `On a line, B is between A and C. If AC ＝ ${unitSpanHtml(`${numFmt(ac)} cm`)} and AB ＝ ${unitSpanHtml(`${numFmt(ab)} cm`)}, what is <strong>BC</strong> in cm?`,
    correctAnswer: String(bc),
    solution:
      locale === 'el'
        ? `ΒΓ ＝ ${numFmt(ac)} － ${numFmt(ab)} ＝ ${numFmt(bc)} cm.`
        : `BC ＝ ${numFmt(ac)} － ${numFmt(ab)} ＝ ${numFmt(bc)} cm.`,
    diagram: {
      kind: 'line',
      pLeft: 'Α',
      pMid: 'Β',
      pRight: 'Γ',
      segLeft: `${numFmt(ab)} cm`,
      segRight: `${numFmt(bc)} cm`,
      summary: `ΒΓ ＝ ${numFmt(bc)} cm`,
      ariaLabel: locale === 'el' ? `Τμήμα ΒΓ ＝ ${numFmt(bc)} cm` : `Segment BC ＝ ${numFmt(bc)} cm`,
    },
  };
});

const POOL_11_REAL_PROBLEM_HIGHWAY = Array.from({ length: 10 }, (_, i) => (locale) => {
  const ab = 60 + i * 4;
  const bc = 40 + i * 2;
  const total = ab + bc;
  const am = total / 2;
  const mb = Math.abs(ab - am);
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΜΕΣΟ ΤΜΗΜΑΤΟΣ' : 'PROBLEMS: MIDPOINT',
    question:
      locale === 'el'
        ? `Σε ευθύγραμμο δρόμο ΑΒ ＝ ${unitSpanHtml(`${numFmt(ab)} km`)} και ΒΓ ＝ ${unitSpanHtml(`${numFmt(bc)} km`)}. Στο μέσο Μ του ΑΓ βρίσκεται σταθμός. Πόσα km απέχει από το Β;`
        : `Along a straight road AB ＝ ${unitSpanHtml(`${numFmt(ab)} km`)} and BC ＝ ${unitSpanHtml(`${numFmt(bc)} km`)}. A station is at midpoint M of AC. How many km is it from B?`,
    correctAnswer: String(mb),
    solution:
      locale === 'el'
        ? `ΑΜ ＝ ${numFmt(am)} km, άρα απόσταση από Β: |${numFmt(ab)} － ${numFmt(am)}| ＝ ${numFmt(mb)} km.`
        : `AM ＝ ${numFmt(am)} km, so distance from B: |${numFmt(ab)} － ${numFmt(am)}| ＝ ${numFmt(mb)} km.`,
    diagram: {
      kind: 'line',
      pLeft: 'Α',
      pMid: 'Μ',
      pRight: 'Γ',
      segLeft: `${numFmt(am)} km`,
      segRight: `${numFmt(am)} km`,
      summary: `${numFmt(mb)} km`,
      ariaLabel: locale === 'el' ? `Απόσταση από Β ＝ ${numFmt(mb)} km` : `Distance from B ＝ ${numFmt(mb)} km`,
    },
  };
});

// Πρόβλημα περίφραξης τεθλασμένης πλευράς -> Σχεδιάζεται τεθλασμένη γραμμή (kind: 'polyline')
const POOL_12_REAL_PROBLEM_FENCE = Array.from({ length: 10 }, (_, i) => (locale) => {
  const s1 = 12 + (i % 8);
  const s2 = 15 + ((i * 2) % 9);
  const s3 = 10 + ((i * 3) % 7);
  const costPerM = 4 + (i % 4);
  const totalM = s1 + s2 + s3;
  const totalCost = totalM * costPerM;
  const numFmt = (n) => Number(n).toLocaleString(locale === 'el' ? 'el-GR' : 'en-US');

  return {
    type: 'input',
    topic: locale === 'el' ? 'ΠΡΟΒΛΗΜΑΤΑ: ΠΕΡΙΦΡΑΞΗ' : 'PROBLEMS: FENCING',
    question:
      locale === 'el'
        ? `Τεθλασμένη πλευρά έχει τμήματα ${unitSpanHtml(`${numFmt(s1)} m`)}, ${unitSpanHtml(`${numFmt(s2)} m`)} και ${unitSpanHtml(`${numFmt(s3)} m`)}. Με κόστος ${unitSpanHtml(`${numFmt(costPerM)} €/m`)}, πόσα ευρώ θα κοστίσει η περίφραξη;`
        : `A polygonal boundary has segments ${unitSpanHtml(`${numFmt(s1)} m`)}, ${unitSpanHtml(`${numFmt(s2)} m`)}, and ${unitSpanHtml(`${numFmt(s3)} m`)}. At ${unitSpanHtml(`${numFmt(costPerM)} €/m`)}, what is the total fencing cost in euros?`,
    correctAnswer: String(totalCost),
    solution:
      locale === 'el'
        ? `Συνολικό μήκος ${numFmt(totalM)} m ➔ ${numFmt(totalM)} · ${numFmt(costPerM)} ＝ ${numFmt(totalCost)} €.`
        : `Total length ${numFmt(totalM)} m ➔ ${numFmt(totalM)} · ${numFmt(costPerM)} ＝ ${numFmt(totalCost)} €.`,
    diagram: {
      kind: 'polyline',
      p1: 'Α',
      p2: 'Β',
      p3: 'Γ',
      p4: 'Δ',
      s1: `${numFmt(s1)} m`,
      s2: `${numFmt(s2)} m`,
      s3: `${numFmt(s3)} m`,
      summary: `${numFmt(totalM)} m ➔ ${numFmt(totalCost)} €`,
      ariaLabel: locale === 'el' ? `Τεθλασμένη περίφραξη ${numFmt(totalM)} m κόστους ${numFmt(totalCost)} €` : `Polygonal fence ${numFmt(totalM)} m costing ${numFmt(totalCost)} €`,
    },
  };
});

const POOLS = [
  POOL_1_BASIC_LINES,
  POOL_2_MIDPOINT_CALC,
  POOL_3_FULL_FROM_MID,
  POOL_4_COORDINATE_DIST,
  POOL_5_COLLINEAR_SUM,
  POOL_6_POLYLINE_LEN,
  POOL_7_SHORTEST_PATH_MCQ,
  POOL_8_DOUBLE_MIDPOINT,
  POOL_9_COMPARISON_MCQ,
  POOL_10_SUBTRACTION,
  POOL_11_REAL_PROBLEM_HIGHWAY,
  POOL_12_REAL_PROBLEM_FENCE,
];

export default function GeometrikesEnnoiesAsk() {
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
          item: `${baseUrl}/a-gymnasiou/35-geometrikes-ennoies-ask`,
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
          '@id': `${baseUrl}/a-gymnasiou/35-geometrikes-ennoies-ask#quiz`,
          name: extractPlainText(t.pageTitle),
          description: extractPlainText(t.pageDesc),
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
      title={t.pageTitle}
      description={t.pageDesc}
      backUrl="/a-gymnasiou"
      backText={t.navGrade}
      hideFooter={true}
      actionButton={
        <Link
          href="/a-gymnasiou/35-geometrikes-ennoies"
          locale={locale}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-xs sm:text-sm transition-all shadow-md shrink-0"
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
              const rawUser = userAnswers[q.id] || '';
              const rawCorrect = extractPlainText(q.correctAnswer || '');

              let isCorrect = false;
              if (isSubmitted) {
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
                          placeholder={t.inputPlaceholder}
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
                            <span>{toCleanUppercase(t.correctBadge)}</span>
                          </div>
                        ) : (
                          <div className="space-y-1.5 min-w-0">
                            <div className="font-black flex items-center gap-1.5 text-rose-700 text-sm sm:text-base">
                              <span>{toCleanUppercase(t.wrongBadge)}</span>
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

                        <SolutionDiagram spec={q.diagram} locale={locale} />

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
                <span>{toCleanUppercase(t.btnSubmit)}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => generateQuestions(locale)}
                className="w-full sm:w-auto min-w-[260px] h-13 px-8 py-3.5 bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 font-black text-sm sm:text-base rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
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
                {isSubmitted ? toCleanUppercase(t.finalScore) : toCleanUppercase(t.progress)}
              </div>
              <div className="text-base sm:text-xl font-black text-amber-400 font-mono">
                {isSubmitted ? `${score} / ${questions.length}` : `${answeredCount} / ${questions.length}`}
              </div>
            </div>

            {isSubmitted && (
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
              onClick={() => generateQuestions(locale)}
              className="px-3 sm:px-4 py-2 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-bold text-xs sm:text-sm rounded-xl border border-slate-700 transition flex items-center gap-1.5"
            >
              <span className="hidden sm:inline">{toCleanUppercase(t.btnNewExercises)}</span>
              <span className="sm:hidden">{toCleanUppercase(t.btnRetry)}</span>
            </button>

            {!isSubmitted ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={answeredCount === 0}
                className="px-4 sm:px-6 py-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center gap-1.5"
              >
                <span>{toCleanUppercase(t.btnCheck)}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => generateQuestions(locale)}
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