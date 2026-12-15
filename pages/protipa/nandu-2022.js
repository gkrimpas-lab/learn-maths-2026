import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { LAYOUT } from '../../shared/layout-config';

function toCleanUppercase(str) {
  if (!str) return '';
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}

function Frac({ num, den, inline = true, small = false }) {
  return (
    <span
      className={`${inline ? 'inline-grid' : 'grid'} grid-rows-[1fr_auto_1fr] items-center justify-items-center whitespace-nowrap align-middle ${
        small ? 'mx-0.5 text-[0.8em]' : 'mx-1 text-[0.86em]'
      } font-mono font-bold leading-none select-none`}
    >
      <span className="self-end px-1 pb-[1.5px] text-center">{num}</span>
      <span className={`w-full ${small ? 'border-t border-current' : 'border-t-[1.8px] border-current'}`} />
      <span className="self-start px-1 pt-[1.5px] text-center">{den}</span>
    </span>
  );
}

const LEVELS = [
  {
    id: 1,
    titleEl: '1ο Επίπεδο (Primer Nivel)',
    titleEn: 'Level 1 (Primer Nivel)',
    badgeEl: 'ΠΡΩΤΟ ΕΠΙΠΕΔΟ • PRIMER NIVEL',
    badgeEn: 'FIRST LEVEL • PRIMER NIVEL'
  },
  {
    id: 2,
    titleEl: '2ο Επίπεδο (Segundo Nivel)',
    titleEn: 'Level 2 (Segundo Nivel)',
    badgeEl: 'ΔΕΥΤΕΡΟ ΕΠΙΠΕΔΟ • SEGUNDO NIVEL',
    badgeEn: 'SECOND LEVEL • SEGUNDO NIVEL'
  },
  {
    id: 3,
    titleEl: '3ο Επίπεδο (Tercer Nivel)',
    titleEn: 'Level 3 (Tercer Nivel)',
    badgeEl: 'ΤΡΙΤΟ ΕΠΙΠΕΔΟ • TERCER NIVEL',
    badgeEn: 'THIRD LEVEL • TERCER NIVEL'
  }
];

const I18N = {
  el: {
    metaTitle: '31η Μαθηματική Ολυμπιάδα Ñandú (2022) – Και τα 3 Επίπεδα | LearnMaths.gr',
    metaDesc: 'Διαδραστικά τεστ από τη 31η Μαθηματική Ολυμπιάδα Ñandú (2022) της Αργεντινής για Πρώτο, Δεύτερο και Τρίτο Επίπεδο το ένα κάτω από το άλλο, με 4 επιλογές και αναλυτικές λύσεις.',
    backText: 'Θέματα Προτύπων',
    heroBadge: '31Η ΜΑΘΗΜΑΤΙΚΗ ΟΛΥΜΠΙΑΔΑ ÑANDÚ (2022) • ΑΡΓΕΝΤΙΝΗ',
    heroTitle: 'Ολυμπιάδα Μαθηματικών Ñandú 2022 – Και τα 3 Επίπεδα',
    heroSubtitle: 'Δες και λύσε και τα 3 επίπεδα της 31ης Μαθηματικής Ολυμπιάδας Ñandú (2022) το ένα κάτω από το άλλο, με 4 απαντήσεις πολλαπλής επιλογής ανά θέμα, χρονόμετρο και αναλυτικές λύσεις με σχήματα.',
    answeredLabel: 'Απαντημένες:',
    scoringLabel: 'Βαθμολογία:',
    scoringValue: (pts, max) => `${pts} μόρια / σωστό (Άριστα: ${max})`,
    timerOn: "⏳ Χρονόμετρο: Ενεργό (60')",
    timerOff: '⏳ Χρονόμετρο: Ανενεργό',
    resultTitle: 'Ολοκλήρωση Τεστ Ñandú 2022!',
    finalScoreLabel: 'Τελικό Σκορ',
    correctOutOf: (c, total) => `(${c} σωστές στις ${total} ερωτήσεις)`,
    resultSubtitle: 'Δες παρακάτω αναλυτικά ποιες ερωτήσεις απάντησες σωστά ή λάθος σε όλα τα επίπεδα μαζί με την επεξήγηση και το σχήμα.',
    questionPrefix: 'Θέμα',
    pointsEarned: (pts) => `✅ +${pts} μόρια`,
    pointsZero: '❌ 0 μόρια',
    explainTitleSubmitted: 'Αναλυτική Λύση & Σχήμα:',
    explainTitlePreview: 'Προβολή Αναλυτικής Λύσης & Σχήματος',
    submitMainBtn: (c, total) => `Οριστική Υποβολή Τεστ (${c} από ${total})`,
    barScore: (s, max) => `Σκορ: ${s} / ${max}`,
    barAnswered: (c, total) => `Απαντήσεις: ${c} / ${total}`,
    barPercent: 'Ποσοστό:',
    barRemaining: 'Υπολείπονται:',
    retryBtn: '🔄 Επανάληψη Τεστ',
    checkBtn: 'Έλεγχος & Βαθμολόγηση ➔',
    schemaHome: 'Αρχική',
    schemaHub: 'Ενδεικτικά Θέματα Προτύπων',
    schemaCurrent: 'Ολυμπιάδα Μαθηματικών Ñandú 2022'
  },
  en: {
    metaTitle: '31st Ñandú Mathematics Olympiad (2022) – All 3 Levels | LearnMaths.gr',
    metaDesc: 'Interactive practice problems from the 31st Argentine Ñandú Mathematics Olympiad (2022) across Primer, Segundo, and Tercer Nivel stacked vertically with 4 options and solutions.',
    backText: 'Model Schools Prep',
    heroBadge: '31ST ÑANDÚ MATHEMATICS OLYMPIAD (2022) • ARGENTINA',
    heroTitle: 'Ñandú Mathematics Olympiad 2022 – All 3 Levels',
    heroSubtitle: 'View and solve all 3 levels of the 31st Ñandú Mathematics Olympiad (2022) stacked vertically, with 4 multiple-choice options per problem, timer, and step-by-step solutions with diagrams.',
    answeredLabel: 'Answered:',
    scoringLabel: 'Scoring:',
    scoringValue: (pts, max) => `${pts} pts / correct (Max: ${max})`,
    timerOn: "⏳ Timer: Active (60')",
    timerOff: '⏳ Timer: Disabled',
    resultTitle: 'Ñandú 2022 Test Completed!',
    finalScoreLabel: 'Final Score',
    correctOutOf: (c, total) => `(${c} correct out of ${total} questions)`,
    resultSubtitle: 'Review below which questions you answered correctly or incorrectly across all levels along with the explanation and diagram.',
    questionPrefix: 'Problem',
    pointsEarned: (pts) => `✅ +${pts} pts`,
    pointsZero: '❌ 0 pts',
    explainTitleSubmitted: 'Step-by-Step Solution & Diagram:',
    explainTitlePreview: 'View Step-by-Step Solution & Diagram',
    submitMainBtn: (c, total) => `Submit Test (${c} of ${total})`,
    barScore: (s, max) => `Score: ${s} / ${max}`,
    barAnswered: (c, total) => `Answered: ${c} / ${total}`,
    barPercent: 'Percentage:',
    barRemaining: 'Remaining:',
    retryBtn: '🔄 Retake Test',
    checkBtn: 'Check & Grade ➔',
    schemaHome: 'Home',
    schemaHub: 'Model School Entrance Prep',
    schemaCurrent: 'Ñandú Mathematics Olympiad 2022'
  }
};

function getAllSections(locale) {
  const isEn = locale === 'en';

  return [
    // =========================================================
    // ΕΠΙΠΕΔΟ 1 (PRIMER NIVEL)
    // =========================================================
    {
      levelId: 1,
      title: isEn ? LEVELS[0].titleEn : LEVELS[0].titleEl,
      badge: isEn ? LEVELS[0].badgeEn : LEVELS[0].badgeEl,
      questions: [
        {
          key: 'L1-Q1',
          numberLabel: 1,
          group: isEn ? LEVELS[0].badgeEn : LEVELS[0].badgeEl,
          prompt: isEn
            ? 'On Sunday, Fernando had saved $566. On Monday he spent $200 on a gift for his grandmother. On Tuesday he spent half of the money he had left on a gift for his grandfather. On Wednesday he bought a gift for his uncle and had $56 left. How much did he spend on his grandfather’s gift, and how much on his uncle’s gift?'
            : 'Την Κυριακή ο Φερνάντο είχε αποταμιεύσει 566 $. Τη Δευτέρα ξόδεψε 200 $ για ένα δώρο για τη γιαγιά του. Την Τρίτη ξόδεψε τα μισά από τα χρήματα που του είχαν απομείνει για ένα δώρο για τον παππού του. Την Τετάρτη αγόρασε ένα δώρο για τον θείο του και του έμειναν 56 $. Πόσα ξόδεψε για τον παππού του και πόσα για τον θείο του;',
          options: isEn
            ? [
                'Grandfather: $183; Uncle: $127',
                'Grandfather: $180; Uncle: $130',
                'Grandfather: $190; Uncle: $120',
                'Grandfather: $175; Uncle: $135'
              ]
            : [
                'Παππούς: 183 $· Θείος: 127 $',
                'Παππούς: 180 $· Θείος: 130 $',
                'Παππούς: 190 $· Θείος: 120 $',
                'Παππούς: 175 $· Θείος: 135 $'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Sunday 566 -> Monday -200 = 366 -> Tuesday -183 = 183 -> Wednesday -127 = 56">
                  <rect x="25" y="16" width="265" height="56" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">After Mon: 566 － 200 ＝ $366</text>
                  <text x="157.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Tue (Grandfather): 366 : 2 ＝ $183</text>

                  <rect x="310" y="16" width="265" height="56" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Before Wed: $183 left</text>
                  <text x="442.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Wed (Uncle): 183 － 56 ＝ $127 ⭐</text>

                  <rect x="115" y="86" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="107" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Grandfather: $183 • Uncle: $127 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• After Monday's $200 gift, 566 － 200 ＝ <strong>$366</strong> remained.</div>
                <div>• Tuesday's gift for grandfather was <Frac num="1" den="2" /> of $366 ＝ <strong className="text-emerald-700">$183</strong>, leaving $183.</div>
                <div className="text-emerald-700 font-bold">Wednesday's gift for uncle: 183 － 56 ＝ $127.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Κυριακή 566 -> Δευτέρα -200 = 366 -> Τρίτη -183 = 183 -> Τετάρτη -127 = 56">
                  <rect x="25" y="16" width="265" height="56" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Μετά τη Δευτ.: 566 － 200 ＝ 366 $</text>
                  <text x="157.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Τρίτη (Παππούς): 366 : 2 ＝ 183 $</text>

                  <rect x="310" y="16" width="265" height="56" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Πριν την Τετ.: μένουν 183 $</text>
                  <text x="442.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Τετ. (Θείος): 183 － 56 ＝ 127 $ ⭐</text>

                  <rect x="115" y="86" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="107" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Παππούς: 183 $ • Θείος: 127 $ ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Μετά το δώρο της Δευτέρας (200 $), έμειναν 566 － 200 ＝ <strong>366 $</strong>.</div>
                <div>• Το δώρο της Τρίτης για τον παππού ήταν το <Frac num="1" den="2" /> των 366 $ ＝ <strong className="text-emerald-700">183 $</strong> και έμειναν 183 $.</div>
                <div className="text-emerald-700 font-bold">Το δώρο της Τετάρτης για τον θείο: 183 － 56 ＝ 127 $.</div>
              </div>
            </div>
          )
        },
        {
          key: 'L1-Q2',
          numberLabel: 2,
          group: isEn ? LEVELS[0].badgeEn : LEVELS[0].badgeEl,
          prompt: isEn ? (
            <div className="space-y-3">
              <p>
                In the figure below, ABCD is a square, AMND and PBCR are rectangles, M is the midpoint of AB, P is the midpoint of MB, and the perimeter of square ABCD is 96 cm. What is the perimeter of rectangle AMND, and what is the perimeter of rectangle PBCR?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 380 250" className="w-full h-auto max-w-[330px] mx-auto block select-none font-sans" role="img" aria-label="Square ABCD partitioned into rectangles AMND and PBCR">
                  <rect x="95" y="38" width="180" height="180" fill="#eff6ff" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.3" />
                  <line x1="185" y1="38" x2="185" y2="218" stroke="#1e293b" strokeWidth="2" />
                  <line x1="230" y1="38" x2="230" y2="218" stroke="#1e293b" strokeWidth="2" />

                  <text x="95" y="26" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>
                  <text x="185" y="26" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">N</text>
                  <text x="230" y="26" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">R</text>
                  <text x="275" y="26" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>

                  <text x="95" y="238" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>
                  <text x="185" y="238" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">M</text>
                  <text x="230" y="238" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">P</text>
                  <text x="275" y="238" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">B</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Στο διπλανό σχήμα δίνονται: το ΑΒΓΔ είναι τετράγωνο, τα ΑΜΝΔ και ΠΒΓΡ είναι ορθογώνια, το Μ είναι το μέσο του ΑΒ, το Π είναι το μέσο του ΜΒ και η περίμετρος του ΑΒΓΔ είναι 96 cm. Ποια είναι η περίμετρος του ΑΜΝΔ και ποια η περίμετρος του ΠΒΓΡ;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 380 250" className="w-full h-auto max-w-[330px] mx-auto block select-none font-sans" role="img" aria-label="Τετράγωνο ΑΒΓΔ χωρισμένο με ορθογώνια ΑΜΝΔ και ΠΒΓΡ">
                  <rect x="95" y="38" width="180" height="180" fill="#eff6ff" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.3" />
                  <line x1="185" y1="38" x2="185" y2="218" stroke="#1e293b" strokeWidth="2" />
                  <line x1="230" y1="38" x2="230" y2="218" stroke="#1e293b" strokeWidth="2" />

                  <text x="95" y="26" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>
                  <text x="185" y="26" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Ν</text>
                  <text x="230" y="26" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Ρ</text>
                  <text x="275" y="26" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>

                  <text x="95" y="238" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>
                  <text x="185" y="238" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Μ</text>
                  <text x="230" y="238" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Π</text>
                  <text x="275" y="238" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Β</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                'Perim(AMND)=72 cm; Perim(PBCR)=60 cm',
                'Perim(AMND)=68 cm; Perim(PBCR)=56 cm',
                'Perim(AMND)=76 cm; Perim(PBCR)=64 cm',
                'Perim(AMND)=64 cm; Perim(PBCR)=54 cm'
              ]
            : [
                'Περ.(ΑΜΝΔ)=72 cm· Περ.(ΠΒΓΡ)=60 cm',
                'Περ.(ΑΜΝΔ)=68 cm· Περ.(ΠΒΓΡ)=56 cm',
                'Περ.(ΑΜΝΔ)=76 cm· Περ.(ΠΒΓΡ)=64 cm',
                'Περ.(ΑΜΝΔ)=64 cm· Περ.(ΠΒΓΡ)=54 cm'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Square side = 24 cm, AM = 12 cm, PB = 6 cm, Perim(AMND) = 72 cm, Perim(PBCR) = 60 cm">
                  <rect x="45" y="28" width="140" height="140" fill="#dcfce7" fillOpacity="0.45" stroke="#15803d" strokeWidth="2" />
                  <rect x="185" y="28" width="45" height="140" fill="#f8fafc" stroke="#64748b" strokeWidth="1.5" />
                  <rect x="230" y="28" width="35" height="140" fill="#dbeafe" fillOpacity="0.55" stroke="#1d4ed8" strokeWidth="2" />

                  <text x="115" y="182" fontSize="11" fontWeight="black" textAnchor="middle" fill="#15803d">AM＝12</text>
                  <text x="247.5" y="182" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">PB＝6</text>
                  <text x="25" y="102" fontSize="11.5" fontWeight="black" fill="#0f172a">24</text>

                  <rect x="295" y="24" width="280" height="140" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="435" y="52" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Side ＝ 96 : 4 ＝ 24 cm</text>
                  <text x="435" y="78" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">AM ＝ 12 cm • PB ＝ 6 cm</text>
                  <text x="435" y="108" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Perim(AMND) ＝ 2×(12＋24) ＝ 72 cm</text>
                  <text x="435" y="138" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Perim(PBCR) ＝ 2×(6＋24) ＝ 60 cm ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Side of square ABCD: 96 : 4 ＝ <strong>24 cm</strong>.</div>
                <div>• AM ＝ 24 : 2 ＝ <strong>12 cm</strong>; MB ＝ 12 cm ➔ PB ＝ 12 : 2 ＝ <strong>6 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Perim(AMND) ＝ 2 × (12 ＋ 24) ＝ 72 cm; Perim(PBCR) ＝ 2 × (6 ＋ 24) ＝ 60 cm.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Πλευρά τετραγώνου = 24 cm, ΑΜ = 12 cm, ΠΒ = 6 cm, Περ.(ΑΜΝΔ) = 72 cm, Περ.(ΠΒΓΡ) = 60 cm">
                  <rect x="45" y="28" width="140" height="140" fill="#dcfce7" fillOpacity="0.45" stroke="#15803d" strokeWidth="2" />
                  <rect x="185" y="28" width="45" height="140" fill="#f8fafc" stroke="#64748b" strokeWidth="1.5" />
                  <rect x="230" y="28" width="35" height="140" fill="#dbeafe" fillOpacity="0.55" stroke="#1d4ed8" strokeWidth="2" />

                  <text x="115" y="182" fontSize="11" fontWeight="black" textAnchor="middle" fill="#15803d">ΑΜ＝12</text>
                  <text x="247.5" y="182" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">ΠΒ＝6</text>
                  <text x="25" y="102" fontSize="11.5" fontWeight="black" fill="#0f172a">24</text>

                  <rect x="295" y="24" width="280" height="140" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="435" y="52" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Πλευρά ＝ 96 : 4 ＝ 24 cm</text>
                  <text x="435" y="78" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">ΑΜ ＝ 12 cm • ΠΒ ＝ 6 cm</text>
                  <text x="435" y="108" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Περ.(ΑΜΝΔ) ＝ 2×(12＋24) ＝ 72 cm</text>
                  <text x="435" y="138" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Περ.(ΠΒΓΡ) ＝ 2×(6＋24) ＝ 60 cm ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Πλευρά τετραγώνου ΑΒΓΔ: 96 : 4 ＝ <strong>24 cm</strong>.</div>
                <div>• ΑΜ ＝ 24 : 2 ＝ <strong>12 cm</strong>· ΜΒ ＝ 12 cm ➔ ΠΒ ＝ 12 : 2 ＝ <strong>6 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Περ.(ΑΜΝΔ) ＝ 2 × (12 ＋ 24) ＝ 72 cm· Περ.(ΠΒΓΡ) ＝ 2 × (6 ＋ 24) ＝ 60 cm.</div>
              </div>
            </div>
          )
        },
        {
          key: 'L1-Q3',
          numberLabel: 3,
          group: isEn ? LEVELS[0].badgeEn : LEVELS[0].badgeEl,
          prompt: isEn
            ? 'Sebastián wants to list all 3-digit numbers with no 0 digit, where the sum of the first two digits is 9, and the last digit is odd. How many numbers are in Sebastián’s list?'
            : 'Ο Σεμπαστιάν θέλει να γράψει τη λίστα όλων των τριψήφιων αριθμών χωρίς το 0, όπου το άθροισμα των δύο πρώτων ψηφίων είναι 9 και το τελευταίο ψηφίο είναι περιττό. Πόσοι αριθμοί υπάρχουν στη λίστα του Σεμπαστιάν;',
          options: isEn
            ? ['32 numbers', '40 numbers', '45 numbers', '48 numbers']
            : ['32 αριθμοί', '40 αριθμοί', '45 αριθμοί', '48 αριθμοί'],
          correctKey: 'B',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="8 pairs summing to 9 with non-zero digits x 5 odd units digits = 40 numbers">
                  <rect x="25" y="18" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">First two digits sum to 9 (no 0): 8 pairs</text>
                  <text x="157.5" y="60" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">(1,8),(2,7),(3,6),(4,5),(5,4),(6,3),(7,2),(8,1)</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Last odd digit: 5 choices (1, 3, 5, 7, 9)</text>
                  <text x="442.5" y="60" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">8 × 5 ＝ 40 numbers ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">8 pairs for first two digits × 5 odd last digits ＝ 40 numbers</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Non-zero pairs summing to 9: (1,8), (2,7), (3,6), (4,5), (5,4), (6,3), (7,2), (8,1) ➔ <strong>8</strong> pairs.</div>
                <div className="text-emerald-700 font-bold">The last digit can be any of the 5 odd digits (1, 3, 5, 7, 9): 8 × 5 ＝ 40 numbers.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="8 ζεύγη με άθροισμα 9 χωρίς 0 x 5 περιττά ψηφία μονάδων = 40 αριθμοί">
                  <rect x="25" y="18" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Δύο πρώτα ψηφία με άθροισμα 9: 8 ζεύγη</text>
                  <text x="157.5" y="60" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">(1,8),(2,7),(3,6),(4,5),(5,4),(6,3),(7,2),(8,1)</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Τελευταίο περιττό ψηφίο: 5 επιλογές</text>
                  <text x="442.5" y="60" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">8 × 5 ＝ 40 αριθμοί ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">8 ζεύγη πρώτων ψηφίων × 5 περιττά ψηφία (1, 3, 5, 7, 9) ＝ 40 αριθμοί</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Ζεύγη μη μηδενικών ψηφίων με άθροισμα 9: (1,8), (2,7), (3,6), (4,5), (5,4), (6,3), (7,2), (8,1) ➔ <strong>8</strong> ζεύγη.</div>
                <div className="text-emerald-700 font-bold">Το τελευταίο ψηφίο μπορεί να είναι ένα από τα 5 περιττά (1, 3, 5, 7, 9): 8 × 5 ＝ 40 αριθμοί.</div>
              </div>
            </div>
          )
        }
      ]
    },

    // =========================================================
    // ΕΠΙΠΕΔΟ 2 (SEGUNDO NIVEL)
    // =========================================================
    {
      levelId: 2,
      title: isEn ? LEVELS[1].titleEn : LEVELS[1].titleEl,
      badge: isEn ? LEVELS[1].badgeEn : LEVELS[1].badgeEl,
      questions: [
        {
          key: 'L2-Q1',
          numberLabel: 1,
          group: isEn ? LEVELS[1].badgeEn : LEVELS[1].badgeEl,
          prompt: isEn
            ? 'For a party, 30 plastic cups (blue or white) and 4 pitchers were bought. Each blue cup costs $220, each white cup costs $250, and each pitcher costs $500. Total paid was $9,140. How much was paid for the 30 cups, and how many blue and white cups were bought?'
            : 'Για ένα πάρτι αγόρασαν 30 πλαστικά ποτήρια (μπλε ή λευκά) και 4 κανάτες. Κάθε μπλε ποτήρι κοστίζει 220 $, κάθε λευκό 250 $ και κάθε κανάτα 500 $. Συνολικά πλήρωσαν 9.140 $. Πόσα πλήρωσαν για τα 30 ποτήρια και πόσα μπλε και λευκά ποτήρια αγόρασαν;',
          options: isEn
            ? [
                'Cups total: $7,140; 12 blue & 18 white',
                'Cups total: $7,000; 15 blue & 15 white',
                'Cups total: $7,200; 10 blue & 20 white',
                'Cups total: $7,140; 14 blue & 16 white'
              ]
            : [
                'Σύνολο ποτηριών: 7.140 $· 12 μπλε & 18 λευκά',
                'Σύνολο ποτηριών: 7.000 $· 15 μπλε & 15 λευκά',
                'Σύνολο ποτηριών: 7.200 $· 10 μπλε & 20 λευκά',
                'Σύνολο ποτηριών: 7.140 $· 14 μπλε & 16 λευκά'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="4 pitchers = $2000; 30 cups = $7140; 12 blue cups + 18 white cups = 30 cups">
                  <rect x="25" y="16" width="265" height="56" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">4 pitchers × $500 ＝ $2,000</text>
                  <text x="157.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">30 cups: 9,140 － 2,000 ＝ $7,140</text>

                  <rect x="310" y="16" width="265" height="56" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">12 blue ($2,640) ＋ 18 white ($4,500)</text>
                  <text x="442.5" y="58" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Total: $7,140 • 12 blue, 18 white ⭐</text>

                  <rect x="115" y="86" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="107" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Cups: $7,140 • 12 blue & 18 white ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• 4 pitchers cost 4 × 500 ＝ <strong>$2,000</strong>, so the 30 cups cost 9,140 － 2,000 ＝ <strong className="text-emerald-700">$7,140</strong>.</div>
                <div className="text-emerald-700 font-bold">With b blue and (30 － b) white cups: 220b ＋ 250(30 － b) ＝ 7,140 ➔ 30b ＝ 360 ➔ b ＝ 12 blue and 18 white cups.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="4 κανάτες = 2.000 $· 30 ποτήρια = 7.140 $· 12 μπλε + 18 λευκά = 30 ποτήρια">
                  <rect x="25" y="16" width="265" height="56" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">4 κανάτες × 500 $ ＝ 2.000 $</text>
                  <text x="157.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">30 ποτήρια: 9.140 － 2.000 ＝ 7.140 $</text>

                  <rect x="310" y="16" width="265" height="56" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">12 μπλε (2.640 $) ＋ 18 λευκά (4.500 $)</text>
                  <text x="442.5" y="58" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Σύνολο: 7.140 $ • 12 μπλε, 18 λευκά ⭐</text>

                  <rect x="115" y="86" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="107" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Ποτήρια: 7.140 $ • 12 μπλε & 18 λευκά ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Οι 4 κανάτες κοστίζουν 4 × 500 ＝ <strong>2.000 $</strong>, άρα τα 30 ποτήρια κοστίζουν 9.140 － 2.000 ＝ <strong className="text-emerald-700">7.140 $</strong>.</div>
                <div className="text-emerald-700 font-bold">Με μ μπλε και (30 － μ) λευκά: 220μ ＋ 250(30 － μ) ＝ 7.140 ➔ 30μ ＝ 360 ➔ μ ＝ 12 μπλε και 18 λευκά ποτήρια.</div>
              </div>
            </div>
          )
        },
        {
          key: 'L2-Q2',
          numberLabel: 2,
          group: isEn ? LEVELS[1].badgeEn : LEVELS[1].badgeEl,
          prompt: isEn ? (
            <div className="space-y-3">
              <p>
                In the figure below, ABCD is a square, ABMN and PBCR are rectangles, M is the midpoint of BC, AB ＝ 3·PB, and the perimeter of square ABCD is 72 cm. What is the perimeter of rectangle ABMN, and what is the perimeter of rectangle BCRP?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 380 250" className="w-full h-auto max-w-[330px] mx-auto block select-none font-sans" role="img" aria-label="Square ABCD partitioned into rectangles ABMN and PBCR">
                  <rect x="95" y="38" width="180" height="180" fill="#eff6ff" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.3" />
                  <line x1="95" y1="128" x2="275" y2="128" stroke="#1e293b" strokeWidth="2" />
                  <line x1="215" y1="38" x2="215" y2="218" stroke="#1e293b" strokeWidth="2" />

                  <text x="95" y="26" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>
                  <text x="215" y="26" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">R</text>
                  <text x="275" y="26" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>

                  <text x="78" y="132" fontSize="13.5" fontWeight="black" fill="#0f172a">N</text>
                  <text x="290" y="132" fontSize="13.5" fontWeight="black" fill="#0f172a">M</text>

                  <text x="95" y="238" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>
                  <text x="215" y="238" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">P</text>
                  <text x="275" y="238" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">B</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Στο διπλανό σχήμα δίνονται: το ΑΒΓΔ είναι τετράγωνο, τα ΑΒΜΝ και ΠΒΓΡ είναι ορθογώνια, το Μ είναι το μέσο του ΒΓ, ΑΒ ＝ 3·ΠΒ και η περίμετρος του ΑΒΓΔ είναι 72 cm. Ποια είναι η περίμετρος του ΑΒΜΝ και ποια η περίμετρος του ΒΓΡΠ;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 380 250" className="w-full h-auto max-w-[330px] mx-auto block select-none font-sans" role="img" aria-label="Τετράγωνο ΑΒΓΔ με ορθογώνια ΑΒΜΝ και ΠΒΓΡ">
                  <rect x="95" y="38" width="180" height="180" fill="#eff6ff" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.3" />
                  <line x1="95" y1="128" x2="275" y2="128" stroke="#1e293b" strokeWidth="2" />
                  <line x1="215" y1="38" x2="215" y2="218" stroke="#1e293b" strokeWidth="2" />

                  <text x="95" y="26" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>
                  <text x="215" y="26" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Ρ</text>
                  <text x="275" y="26" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>

                  <text x="78" y="132" fontSize="13.5" fontWeight="black" fill="#0f172a">Ν</text>
                  <text x="290" y="132" fontSize="13.5" fontWeight="black" fill="#0f172a">Μ</text>

                  <text x="95" y="238" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>
                  <text x="215" y="238" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Π</text>
                  <text x="275" y="238" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Β</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                'Perim(ABMN)=54 cm; Perim(BCRP)=48 cm',
                'Perim(ABMN)=48 cm; Perim(BCRP)=42 cm',
                'Perim(ABMN)=60 cm; Perim(BCRP)=54 cm',
                'Perim(ABMN)=54 cm; Perim(BCRP)=42 cm'
              ]
            : [
                'Περ.(ΑΒΜΝ)=54 cm· Περ.(ΒΓΡΠ)=48 cm',
                'Περ.(ΑΒΜΝ)=48 cm· Περ.(ΒΓΡΠ)=42 cm',
                'Περ.(ΑΒΜΝ)=60 cm· Περ.(ΒΓΡΠ)=54 cm',
                'Περ.(ΑΒΜΝ)=54 cm· Περ.(ΒΓΡΠ)=42 cm'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Square side = 18 cm, BM = 9 cm, PB = 6 cm, Perim(ABMN) = 54 cm, Perim(BCRP) = 48 cm">
                  <rect x="45" y="28" width="180" height="70" fill="#dcfce7" fillOpacity="0.55" stroke="#15803d" strokeWidth="2" />
                  <rect x="165" y="28" width="60" height="140" fill="#dbeafe" fillOpacity="0.55" stroke="#1d4ed8" strokeWidth="2" />
                  <text x="135" y="182" fontSize="11" fontWeight="black" textAnchor="middle" fill="#0f172a">AB＝18</text>
                  <text x="195" y="182" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">PB＝6</text>
                  <text x="242" y="68" fontSize="10.5" fontWeight="black" fill="#15803d">BM＝9</text>

                  <rect x="295" y="24" width="280" height="140" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="435" y="52" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Side ＝ 72 : 4 ＝ 18 cm</text>
                  <text x="435" y="78" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">BM ＝ 9 cm • PB ＝ 18 : 3 ＝ 6 cm</text>
                  <text x="435" y="108" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Perim(ABMN) ＝ 2×(18＋9) ＝ 54 cm</text>
                  <text x="435" y="138" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Perim(BCRP) ＝ 2×(6＋18) ＝ 48 cm ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Side of square ABCD: 72 : 4 ＝ <strong>18 cm</strong>.</div>
                <div>• M is midpoint of BC ➔ BM ＝ <strong>9 cm</strong>; AB ＝ 3·PB ➔ PB ＝ 18 : 3 ＝ <strong>6 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Perim(ABMN) ＝ 2 × (18 ＋ 9) ＝ 54 cm; Perim(BCRP) ＝ 2 × (6 ＋ 18) ＝ 48 cm.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Πλευρά τετραγώνου = 18 cm, ΒΜ = 9 cm, ΠΒ = 6 cm, Περ.(ΑΒΜΝ) = 54 cm, Περ.(ΒΓΡΠ) = 48 cm">
                  <rect x="45" y="28" width="180" height="70" fill="#dcfce7" fillOpacity="0.55" stroke="#15803d" strokeWidth="2" />
                  <rect x="165" y="28" width="60" height="140" fill="#dbeafe" fillOpacity="0.55" stroke="#1d4ed8" strokeWidth="2" />
                  <text x="135" y="182" fontSize="11" fontWeight="black" textAnchor="middle" fill="#0f172a">ΑΒ＝18</text>
                  <text x="195" y="182" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">ΠΒ＝6</text>
                  <text x="242" y="68" fontSize="10.5" fontWeight="black" fill="#15803d">ΒΜ＝9</text>

                  <rect x="295" y="24" width="280" height="140" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="435" y="52" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Πλευρά ＝ 72 : 4 ＝ 18 cm</text>
                  <text x="435" y="78" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">ΒΜ ＝ 9 cm • ΠΒ ＝ 18 : 3 ＝ 6 cm</text>
                  <text x="435" y="108" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Περ.(ΑΒΜΝ) ＝ 2×(18＋9) ＝ 54 cm</text>
                  <text x="435" y="138" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Περ.(ΒΓΡΠ) ＝ 2×(6＋18) ＝ 48 cm ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Πλευρά τετραγώνου ΑΒΓΔ: 72 : 4 ＝ <strong>18 cm</strong>.</div>
                <div>• Το Μ είναι μέσο του ΒΓ ➔ ΒΜ ＝ <strong>9 cm</strong>· ΑΒ ＝ 3·ΠΒ ➔ ΠΒ ＝ 18 : 3 ＝ <strong>6 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Περ.(ΑΒΜΝ) ＝ 2 × (18 ＋ 9) ＝ 54 cm· Περ.(ΒΓΡΠ) ＝ 2 × (6 ＋ 18) ＝ 48 cm.</div>
              </div>
            </div>
          )
        },
        {
          key: 'L2-Q3',
          numberLabel: 3,
          group: isEn ? LEVELS[1].badgeEn : LEVELS[1].badgeEl,
          prompt: isEn
            ? 'Román wants to list all 4-digit numbers with no 0 digit whose digits add up to 8. How many numbers are in Román’s list?'
            : 'Ο Ρομάν θέλει να γράψει τη λίστα όλων των τετραψήφιων αριθμών χωρίς το 0, των οποίων το άθροισμα των ψηφίων είναι 8. Πόσοι αριθμοί υπάρχουν στη λίστα του Ρομάν;',
          options: isEn
            ? ['28 numbers', '35 numbers', '42 numbers', '56 numbers']
            : ['28 αριθμοί', '35 αριθμοί', '42 αριθμοί', '56 αριθμοί'],
          correctKey: 'B',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="7 gaps between 8 ones -> choose 3 gaps = C(7, 3) = 35 four-digit numbers with non-zero digits summing to 8">
                  <rect x="25" y="18" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">8 ones in a row have 7 gaps between them</text>
                  <text x="157.5" y="60" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Place 3 dividers in 3 of the 7 gaps</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">(7 × 6 × 5) : (3 × 2 × 1)</text>
                  <text x="442.5" y="60" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">35 numbers ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">Every part has at least 1 one, so no digit is 0 and sum is 8</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Representing 8 as eight 1s with no 0 digits means placing 3 dividers in 3 of the <strong>7</strong> gaps between consecutive 1s.</div>
                <div className="text-emerald-700 font-bold">Total: (7 × 6 × 5) : (3 × 2 × 1) ＝ 35 numbers.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="7 κενά ανάμεσα σε 8 άσσους -> επιλογή 3 κενών = 35 τετραψήφιοι με άθροισμα 8 χωρίς 0">
                  <rect x="25" y="18" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">8 άσσοι στη σειρά έχουν 7 κενά ανάμεσά τους</text>
                  <text x="157.5" y="60" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Βάζουμε 3 διαχωριστικά σε 3 από τα 7 κενά</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">(7 × 6 × 5) : (3 × 2 × 1)</text>
                  <text x="442.5" y="60" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">35 αριθμοί ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">Κάθε κομμάτι έχει τουλάχιστον έναν άσσο, άρα κανένα ψηφίο δεν είναι 0</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Το 8 ως άθροισμα 4 θετικών ψηφίων αντιστοιχεί στην τοποθέτηση 3 διαχωριστικών σε 3 από τα <strong>7</strong> κενά ανάμεσα σε 8 άσσους.</div>
                <div className="text-emerald-700 font-bold">Σύνολο: (7 × 6 × 5) : (3 × 2 × 1) ＝ 35 αριθμοί.</div>
              </div>
            </div>
          )
        }
      ]
    },

    // =========================================================
    // ΕΠΙΠΕΔΟ 3 (TERCER NIVEL)
    // =========================================================
    {
      levelId: 3,
      title: isEn ? LEVELS[2].titleEn : LEVELS[2].titleEl,
      badge: isEn ? LEVELS[2].badgeEn : LEVELS[2].badgeEl,
      questions: [
        {
          key: 'L3-Q1',
          numberLabel: 1,
          group: isEn ? LEVELS[2].badgeEn : LEVELS[2].badgeEl,
          prompt: isEn
            ? 'In a bookstore: 1 notebook, 1 eraser, and 12 pencils cost $780; 1 notebook, 1 eraser, and 3 pencils cost $411; on Saturdays notebooks have a 50% discount and cost $125 with the discount. How much does each pencil cost, each notebook without discount, and each eraser?'
            : 'Σε ένα βιβλιοπωλείο: 1 τετράδιο, 1 γόμα και 12 μολύβια κοστίζουν 780 $· 1 τετράδιο, 1 γόμα και 3 μολύβια κοστίζουν 411 $· τα Σάββατα τα τετράδια έχουν έκπτωση 50% και κοστίζουν 125 $. Πόσο κοστίζει κάθε μολύβι, κάθε τετράδιο χωρίς έκπτωση και κάθε γόμα;',
          options: isEn
            ? [
                'Pencil: $41; Notebook: $250; Eraser: $38',
                'Pencil: $40; Notebook: $240; Eraser: $40',
                'Pencil: $42; Notebook: $250; Eraser: $35',
                'Pencil: $39; Notebook: $260; Eraser: $42'
              ]
            : [
                'Μολύβι: 41 $· Τετράδιο: 250 $· Γόμα: 38 $',
                'Μολύβι: 40 $· Τετράδιο: 240 $· Γόμα: 40 $',
                'Μολύβι: 42 $· Τετράδιο: 250 $· Γόμα: 35 $',
                'Μολύβι: 39 $· Τετράδιο: 260 $· Γόμα: 42 $'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="9 pencils = 780 - 411 = 369 -> 1 pencil = $41; notebook = $250; eraser = $38">
                  <rect x="25" y="16" width="265" height="56" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">12 － 3 ＝ 9 pencils: 780 － 411 ＝ $369</text>
                  <text x="157.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">1 pencil ＝ 369 : 9 ＝ $41</text>

                  <rect x="310" y="16" width="265" height="56" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Notebook: 2 × $125 ＝ $250</text>
                  <text x="442.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Eraser: 411 － 250 － 123 ＝ $38 ⭐</text>

                  <rect x="115" y="86" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="107" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Pencil: $41 • Notebook: $250 • Eraser: $38 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Difference of 9 pencils is 780 － 411 ＝ <strong>$369</strong> ➔ each pencil costs 369 : 9 ＝ <strong className="text-emerald-700">$41</strong>.</div>
                <div>• Full-price notebook is 2 × 125 ＝ <strong className="text-emerald-700">$250</strong>; 3 pencils cost 3 × 41 ＝ $123.</div>
                <div className="text-emerald-700 font-bold">Eraser: 411 － 250 － 123 ＝ $38.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="9 μολύβια = 780 - 411 = 369 -> 1 μολύβι = 41 $· τετράδιο = 250 $· γόμα = 38 $">
                  <rect x="25" y="16" width="265" height="56" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">12 － 3 ＝ 9 μολύβια: 780 － 411 ＝ 369 $</text>
                  <text x="157.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">1 μολύβι ＝ 369 : 9 ＝ 41 $</text>

                  <rect x="310" y="16" width="265" height="56" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Τετράδιο: 2 × 125 $ ＝ 250 $</text>
                  <text x="442.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Γόμα: 411 － 250 － 123 ＝ 38 $ ⭐</text>

                  <rect x="115" y="86" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="107" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Μολύβι: 41 $ • Τετράδιο: 250 $ • Γόμα: 38 $ ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Η διαφορά 9 μολυβιών είναι 780 － 411 ＝ <strong>369 $</strong> ➔ κάθε μολύβι κοστίζει 369 : 9 ＝ <strong className="text-emerald-700">41 $</strong>.</div>
                <div>• Το τετράδιο χωρίς έκπτωση κοστίζει 2 × 125 ＝ <strong className="text-emerald-700">250 $</strong>· τα 3 μολύβια κοστίζουν 3 × 41 ＝ 123 $.</div>
                <div className="text-emerald-700 font-bold">Γόμα: 411 － 250 － 123 ＝ 38 $.</div>
              </div>
            </div>
          )
        },
        {
          key: 'L3-Q2',
          numberLabel: 2,
          group: isEn ? LEVELS[2].badgeEn : LEVELS[2].badgeEl,
          prompt: isEn ? (
            <div className="space-y-3">
              <p>
                In the figure below, ACDF is a square, BCDE is a rectangle, AC ＝ 6·BC, AF ＝ 3·AG, and the perimeter of square ACDF is 192 cm. What is the perimeter of rectangle BCDE, and what is the area of triangle EFG?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 380 255" className="w-full h-auto max-w-[330px] mx-auto block select-none font-sans" role="img" aria-label="Square ACDF with adjacent rectangle BCDE and segment EG">
                  <rect x="85" y="35" width="165" height="165" fill="#eff6ff" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.3" />
                  <rect x="250" y="35" width="32" height="165" fill="#fef3c7" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.2" />
                  <line x1="85" y1="145" x2="250" y2="35" stroke="#1e293b" strokeWidth="2.2" />

                  <text x="85" y="24" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">F</text>
                  <text x="250" y="24" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">E</text>
                  <text x="282" y="24" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>

                  <text x="68" y="149" fontSize="13.5" fontWeight="black" fill="#0f172a">G</text>
                  <text x="85" y="222" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>
                  <text x="250" y="222" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">B</text>
                  <text x="282" y="222" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Στο διπλανό σχήμα δίνονται: το ΑΓΔΦ είναι τετράγωνο, το ΒΓΔΕ είναι ορθογώνιο, ΑΓ ＝ 6·ΒΓ, ΑΦ ＝ 3·ΑΗ και περίμετρος του ΑΓΔΦ ＝ 192 cm. Ποια είναι η περίμετρος του ΒΓΔΕ και ποιο το εμβαδόν του τριγώνου ΕΦΗ;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 380 255" className="w-full h-auto max-w-[330px] mx-auto block select-none font-sans" role="img" aria-label="Τετράγωνο ΑΓΔΦ με ορθογώνιο ΒΓΔΕ και τμήμα ΕΗ">
                  <rect x="85" y="35" width="165" height="165" fill="#eff6ff" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.3" />
                  <rect x="250" y="35" width="32" height="165" fill="#fef3c7" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.2" />
                  <line x1="85" y1="145" x2="250" y2="35" stroke="#1e293b" strokeWidth="2.2" />

                  <text x="85" y="24" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Φ</text>
                  <text x="250" y="24" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Ε</text>
                  <text x="282" y="24" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>

                  <text x="68" y="149" fontSize="13.5" fontWeight="black" fill="#0f172a">Η</text>
                  <text x="85" y="222" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>
                  <text x="250" y="222" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Β</text>
                  <text x="282" y="222" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                'Perim(BCDE)=112 cm; Area(EFG)=768 cm²',
                'Perim(BCDE)=104 cm; Area(EFG)=720 cm²',
                'Perim(BCDE)=120 cm; Area(EFG)=800 cm²',
                'Perim(BCDE)=112 cm; Area(EFG)=640 cm²'
              ]
            : [
                'Περ.(ΒΓΔΕ)=112 cm· Εμβ.(ΕΦΗ)=768 cm²',
                'Περ.(ΒΓΔΕ)=104 cm· Εμβ.(ΕΦΗ)=720 cm²',
                'Περ.(ΒΓΔΕ)=120 cm· Εμβ.(ΕΦΗ)=800 cm²',
                'Περ.(ΒΓΔΕ)=112 cm· Εμβ.(ΕΦΗ)=640 cm²'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Square side = 48 cm, BC = 8 cm, FG = 32 cm, Perim(BCDE) = 112 cm, Area(EFG) = 768 cm²">
                  <rect x="45" y="28" width="145" height="145" fill="#eff6ff" stroke="#1e293b" strokeWidth="2" />
                  <rect x="190" y="28" width="32" height="145" fill="#fef3c7" stroke="#1e293b" strokeWidth="2" />
                  <polygon points="45,28 190,28 45,124" fill="#dcfce7" fillOpacity="0.75" stroke="#15803d" strokeWidth="2" />

                  <text x="117.5" y="185" fontSize="11" fontWeight="black" textAnchor="middle" fill="#0f172a">AC＝48</text>
                  <text x="206" y="185" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#b45309">BC＝8</text>
                  <text x="24" y="82" fontSize="11" fontWeight="black" fill="#15803d">FG＝32</text>

                  <rect x="275" y="22" width="300" height="142" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="425" y="48" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">AC ＝ 192 : 4 ＝ 48 cm; BC ＝ 48 : 6 ＝ 8 cm</text>
                  <text x="425" y="74" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">AG ＝ 48 : 3 ＝ 16 cm ➔ FG ＝ 32 cm</text>
                  <text x="425" y="104" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Perim(BCDE) ＝ 2×(8＋48) ＝ 112 cm</text>
                  <text x="425" y="134" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Area(EFG) ＝ (32 × 48) : 2 ＝ 768 cm² ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Side of square ACDF: 192 : 4 ＝ <strong>48 cm</strong>; BC ＝ 48 : 6 ＝ <strong>8 cm</strong>.</div>
                <div>• AG ＝ 48 : 3 ＝ <strong>16 cm</strong>, so FG ＝ 48 － 16 ＝ <strong>32 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Perim(BCDE) ＝ 2 × (8 ＋ 48) ＝ 112 cm; Area(EFG) ＝ <Frac num="1" den="2" /> × 32 × 48 ＝ 768 cm².</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Πλευρά τετραγώνου = 48 cm, ΒΓ = 8 cm, ΦΗ = 32 cm, Περ.(ΒΓΔΕ) = 112 cm, Εμβ.(ΕΦΗ) = 768 cm²">
                  <rect x="45" y="28" width="145" height="145" fill="#eff6ff" stroke="#1e293b" strokeWidth="2" />
                  <rect x="190" y="28" width="32" height="145" fill="#fef3c7" stroke="#1e293b" strokeWidth="2" />
                  <polygon points="45,28 190,28 45,124" fill="#dcfce7" fillOpacity="0.75" stroke="#15803d" strokeWidth="2" />

                  <text x="117.5" y="185" fontSize="11" fontWeight="black" textAnchor="middle" fill="#0f172a">ΑΓ＝48</text>
                  <text x="206" y="185" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#b45309">ΒΓ＝8</text>
                  <text x="24" y="82" fontSize="11" fontWeight="black" fill="#15803d">ΦΗ＝32</text>

                  <rect x="275" y="22" width="300" height="142" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="425" y="48" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">ΑΓ ＝ 192 : 4 ＝ 48 cm· ΒΓ ＝ 48 : 6 ＝ 8 cm</text>
                  <text x="425" y="74" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">ΑΗ ＝ 48 : 3 ＝ 16 cm ➔ ΦΗ ＝ 32 cm</text>
                  <text x="425" y="104" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Περ.(ΒΓΔΕ) ＝ 2×(8＋48) ＝ 112 cm</text>
                  <text x="425" y="134" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Εμβ.(ΕΦΗ) ＝ (32 × 48) : 2 ＝ 768 cm² ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Πλευρά τετραγώνου ΑΓΔΦ: 192 : 4 ＝ <strong>48 cm</strong>· ΒΓ ＝ 48 : 6 ＝ <strong>8 cm</strong>.</div>
                <div>• ΑΗ ＝ 48 : 3 ＝ <strong>16 cm</strong>, άρα ΦΗ ＝ 48 － 16 ＝ <strong>32 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Περ.(ΒΓΔΕ) ＝ 2 × (8 ＋ 48) ＝ 112 cm· Εμβ.(ΕΦΗ) ＝ <Frac num="1" den="2" /> × 32 × 48 ＝ 768 cm².</div>
              </div>
            </div>
          )
        },
        {
          key: 'L3-Q3',
          numberLabel: 3,
          group: isEn ? LEVELS[2].badgeEn : LEVELS[2].badgeEl,
          prompt: isEn
            ? 'Juan wants to write all numbers between 1000 and 2222 that end with the digit 5 and whose sum of digits is an odd number. How many numbers does Juan write?'
            : 'Ο Χουάν θέλει να γράψει όλους τους αριθμούς μεταξύ 1000 και 2222 που τελειώνουν σε 5 και έχουν άθροισμα ψηφίων περιττό αριθμό. Πόσοι αριθμοί γράφει ο Χουάν;',
          options: isEn
            ? ['30 numbers', '35 numbers', '40 numbers', '45 numbers']
            : ['30 αριθμοί', '35 αριθμοί', '40 αριθμοί', '45 αριθμοί'],
          correctKey: 'B',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Numbers from 1000 to 2222 ending in 5 with odd digit sum = 35 numbers">
                  <rect x="25" y="18" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Last digit is 5 (odd), so sum of first 3</text>
                  <text x="157.5" y="60" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">digits must be EVEN for total sum to be odd</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Valid numbers in [1000, 2222]:</text>
                  <text x="442.5" y="60" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">35 numbers ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">Count all 4-digit numbers ending in 5 up to 2215 with odd digit sum ＝ 35</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Since the units digit is <strong>5</strong> (odd), the sum of all four digits is odd precisely when the first three digits have an <strong>even</strong> sum.</div>
                <div className="text-emerald-700 font-bold">Counting all such numbers between 1000 and 2222 gives 35 numbers.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Αριθμοί από 1000 έως 2222 που λήγουν σε 5 με περιττό άθροισμα ψηφίων = 35 αριθμοί">
                  <rect x="25" y="18" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Το τελευταίο ψηφίο είναι 5 (περιττό), άρα τα</text>
                  <text x="157.5" y="60" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">πρώτα 3 ψηφία έχουν άρτιο άθροισμα</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Έγκυροι αριθμοί στο [1000, 2222]:</text>
                  <text x="442.5" y="60" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">35 αριθμοί ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">Πλήθος αριθμών που λήγουν σε 5 με περιττό άθροισμα ψηφίων ＝ 35</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Αφού το ψηφίο μονάδων είναι το <strong>5</strong> (περιττό), το άθροισμα των 4 ψηφίων είναι περιττό όταν τα 3 πρώτα ψηφία έχουν <strong>άρτιο</strong> άθροισμα.</div>
                <div className="text-emerald-700 font-bold">Μετρώντας όλους αυτούς τους αριθμούς μεταξύ 1000 και 2222 προκύπτουν 35 αριθμοί.</div>
              </div>
            </div>
          )
        }
      ]
    }
  ];
}

const TOTAL_TIME_SECONDS = 60 * 60;
const POINTS_PER_QUESTION = 5;
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function Nandu2022Page() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const sections = getAllSections(locale);
  const allQuestions = sections.flatMap((sec) => sec.questions);
  const totalQuestions = allQuestions.length;
  const maxScore = totalQuestions * POINTS_PER_QUESTION;

  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME_SECONDS);
  const [timerEnabled, setTimerEnabled] = useState(true);
  const timerRef = useRef(null);

  useEffect(() => {
    if (router?.isReady && router.query?.timer === '0') {
      setTimerEnabled(false);
    }
  }, [router?.isReady, router?.query?.timer]);

  const calculateScore = useCallback(
    (currentAnswers) => {
      let s = 0;
      allQuestions.forEach((q) => {
        if (currentAnswers[q.key] === q.correctKey) s += POINTS_PER_QUESTION;
      });
      return s;
    },
    [allQuestions]
  );

  const handleSubmit = useCallback(
    (e) => {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      if (submitted) return;
      if (timerRef.current) clearInterval(timerRef.current);
      setScore(calculateScore(answers));
      setSubmitted(true);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [submitted, calculateScore, answers]
  );

  useEffect(() => {
    if (!timerEnabled || submitted) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerEnabled, submitted, handleSubmit]);

  const handleSelect = (qKey, letterVal) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qKey]: letterVal }));
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const answeredCount = Object.values(answers).filter(Boolean).length;
  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';

  const schemaData = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.schemaHome, item: `${baseUrl}/` },
        { '@type': 'ListItem', position: 2, name: t.schemaHub, item: `${baseUrl}/protipa/protipa` },
        { '@type': 'ListItem', position: 3, name: t.schemaCurrent, item: `${baseUrl}/protipa/nandu-2022` }
      ]
    }
  ];

  return (
    <Layout
      title={t.metaTitle}
      description={t.metaDesc}
      schemaData={schemaData}
      backUrl="/protipa/protipa"
      backText={t.backText}
      hideFooter={true}
    >
      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] mx-auto px-3 sm:px-6 lg:px-12 py-4 sm:py-6 pb-28 sm:pb-36 overflow-x-hidden text-slate-800 space-y-8">

        {/* HERO BANNER */}
        <div className="bg-gradient-to-br from-sky-950 via-sky-800 to-cyan-800 rounded-3xl p-5 sm:p-7 text-white shadow-lg space-y-4 min-w-0">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 min-w-0">
            <div className="space-y-1.5 min-w-0">
              <span className="inline-block bg-white/20 px-3 py-0.5 rounded-full text-[11px] font-black tracking-wider text-sky-100">
                {toCleanUppercase(t.heroBadge)}
              </span>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight break-words [overflow-wrap:anywhere]">
                {t.heroTitle}
              </h1>
            </div>

            {timerEnabled && (
              <div
                className={`px-4 py-2 rounded-2xl font-mono font-black text-base sm:text-lg flex items-center gap-2 shadow-inner shrink-0 ${
                  timeLeft < 300 ? 'bg-rose-500 text-white animate-pulse' : 'bg-white text-sky-950'
                }`}
              >
                <span>⏱️</span>
                <span>{formatTime(timeLeft)}</span>
              </div>
            )}
          </div>

          <p className="text-xs sm:text-sm text-sky-100/95 leading-relaxed max-w-3xl break-words [overflow-wrap:anywhere]">
            {t.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-sky-100 border-t border-white/20 pt-3">
            <span>📝 {t.answeredLabel} <strong>{answeredCount} / {totalQuestions}</strong></span>
            <span>🎯 {t.scoringLabel} <strong>{t.scoringValue(POINTS_PER_QUESTION, maxScore)}</strong></span>
            <span>{timerEnabled ? t.timerOn : t.timerOff}</span>
          </div>
        </div>

        {/* ΑΠΟΤΕΛΕΣΜΑΤΑ */}
        {submitted && (
          <div className="bg-white border-2 border-sky-300 rounded-3xl p-6 shadow-md text-center space-y-3 min-w-0">
            <span className="text-4xl block">🏆</span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">{t.resultTitle}</h2>
            <div className="inline-block bg-sky-50 border border-sky-200 px-6 py-2 rounded-2xl">
              <span className="text-xs font-bold text-sky-900 uppercase block">{t.finalScoreLabel}</span>
              <span className="text-3xl sm:text-4xl font-mono font-black text-sky-700">
                {score} / {maxScore}
              </span>
              <span className="text-xs font-bold text-slate-500 block mt-1">
                {t.correctOutOf(Math.round(score / POINTS_PER_QUESTION), totalQuestions)}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">{t.resultSubtitle}</p>
          </div>
        )}

        {/* ΚΑΙ ΤΑ 3 ΕΠΙΠΕΔΑ ΤΟ ΕΝΑ ΚΑΤΩ ΑΠΟ ΤΟ ΑΛΛΟ */}
        <form onSubmit={handleSubmit} className="space-y-10 min-w-0">
          {sections.map((sec) => (
            <section key={sec.levelId} className="space-y-5 min-w-0">
              <div className="bg-sky-50 border-2 border-sky-200 rounded-2xl px-4 py-3 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 min-w-0">
                <h2 className="text-lg sm:text-xl font-black text-sky-950 break-words [overflow-wrap:anywhere]">
                  {sec.title}
                </h2>
                <span className="text-[11px] font-black tracking-wider text-sky-700 uppercase">
                  {toCleanUppercase(sec.badge)}
                </span>
              </div>

              <div className="space-y-6 min-w-0">
                {sec.questions.map((q) => {
                  const userChoice = answers[q.key];
                  const isCorrect = userChoice === q.correctKey;

                  let cardBorder = 'border-slate-200';
                  if (submitted) {
                    cardBorder = isCorrect ? 'border-emerald-400 bg-emerald-50/30' : 'border-rose-400 bg-rose-50/30';
                  }

                  return (
                    <div
                      key={q.key}
                      className={`bg-white rounded-3xl p-5 sm:p-6 border-2 shadow-sm transition-all space-y-4 min-w-0 ${cardBorder}`}
                    >
                      <div className="flex justify-between items-center gap-2 border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="bg-slate-100 text-slate-800 font-mono font-black text-xs px-3 py-1 rounded-xl">
                            {t.questionPrefix} {q.numberLabel}
                          </span>
                          <span className="text-[10px] font-black tracking-wider text-sky-700">
                            {toCleanUppercase(q.group)}
                          </span>
                        </div>

                        {submitted && (
                          <span className="text-sm font-black shrink-0">
                            {isCorrect ? t.pointsEarned(POINTS_PER_QUESTION) : t.pointsZero}
                          </span>
                        )}
                      </div>

                      <div className="text-sm sm:text-base text-slate-900 font-bold leading-relaxed break-words [overflow-wrap:anywhere] min-w-0">
                        {q.prompt}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 min-w-0">
                        {q.options.map((opt, optIdx) => {
                          const letter = OPTION_LETTERS[optIdx] || String.fromCharCode(65 + optIdx);
                          const isSelected = userChoice === letter;
                          let btnStyle = 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50';

                          if (submitted) {
                            if (letter === q.correctKey) {
                              btnStyle = 'bg-emerald-600 text-white border-emerald-600 shadow-sm font-black';
                            } else if (isSelected && !isCorrect) {
                              btnStyle = 'bg-rose-600 text-white border-rose-600 font-black';
                            } else {
                              btnStyle = 'bg-slate-100 text-slate-400 border-slate-200 opacity-60';
                            }
                          } else if (isSelected) {
                            btnStyle = 'bg-sky-700 text-white border-sky-700 shadow-sm font-black';
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={submitted}
                              onClick={() => handleSelect(q.key, letter)}
                              className={`p-3 rounded-2xl border text-left text-xs sm:text-sm transition flex items-center gap-3 min-w-0 cursor-pointer ${btnStyle}`}
                            >
                              <span
                                className={`w-6 h-6 rounded-xl flex items-center justify-center font-mono font-black text-xs shrink-0 border ${
                                  isSelected || (submitted && letter === q.correctKey)
                                    ? 'bg-white/20 border-white/40 text-white'
                                    : 'bg-slate-100 border-slate-200 text-slate-700'
                                }`}
                              >
                                {letter}
                              </span>
                              <div className="font-mono font-bold leading-normal flex items-center flex-wrap break-words [overflow-wrap:anywhere] min-w-0">
                                {opt}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <details
                        open={submitted}
                        className={`group rounded-2xl text-xs sm:text-sm leading-relaxed border transition min-w-0 ${
                          submitted
                            ? isCorrect
                              ? 'bg-emerald-100/60 text-emerald-950 border-emerald-200'
                              : 'bg-rose-100/60 text-rose-950 border-rose-200'
                            : 'bg-slate-50 text-slate-800 border-slate-200'
                        }`}
                      >
                        <summary className="p-3.5 sm:p-4 font-black cursor-pointer list-none flex items-center justify-between gap-2 select-none">
                          <span className="flex items-center gap-1.5">
                            <span>💡</span>
                            <span>{submitted ? t.explainTitleSubmitted : t.explainTitlePreview}</span>
                          </span>
                          {!submitted && (
                            <span className="text-xs font-bold text-sky-700 group-open:rotate-180 transition-transform">▼</span>
                          )}
                        </summary>
                        <div className="px-3.5 pb-4 sm:px-4 pt-2 border-t border-slate-200/60 font-medium break-words [overflow-wrap:anywhere] min-w-0">
                          {q.explain}
                        </div>
                      </details>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          {!submitted && (
            <div className="flex justify-center pt-4">
              <button
                type="submit"
                className="w-full sm:w-auto bg-[#10b981] hover:bg-[#059669] text-white text-base sm:text-lg font-black px-10 py-4 rounded-2xl shadow-lg transition transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <span>🎯</span>
                <span>{t.submitMainBtn(answeredCount, totalQuestions)}</span>
              </button>
            </div>
          )}
        </form>
      </div>

      {/* BOTTOM BAR */}
      <div className="fixed bottom-0 left-0 w-full bg-slate-900 text-white border-t border-slate-800 shadow-2xl py-3 px-4 sm:px-6 z-50">
        <div className={`${LAYOUT.CONTAINER} flex flex-col sm:flex-row justify-between items-center gap-3`}>
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="bg-amber-400 text-slate-950 font-black px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-mono">
              {submitted ? t.barScore(score, maxScore) : t.barAnswered(answeredCount, totalQuestions)}
            </div>
            {submitted ? (
              <span className="text-xs font-bold text-slate-300">
                {t.barPercent} <strong className="text-emerald-400">{Math.round((score / maxScore) * 100)}%</strong>
              </span>
            ) : (
              <span className="text-xs text-slate-300">
                {t.barRemaining} <strong>{totalQuestions - answeredCount}</strong>
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {timerEnabled && !submitted && (
              <span
                className={`text-xs font-mono font-black px-3 py-1 rounded-lg ${
                  timeLeft < 300 ? 'bg-rose-600 text-white animate-pulse' : 'bg-slate-800 text-slate-200'
                }`}
              >
                ⏱️ {formatTime(timeLeft)}
              </span>
            )}

            {submitted ? (
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setSubmitted(false);
                  setScore(0);
                  setTimeLeft(TOTAL_TIME_SECONDS);
                  if (typeof window !== 'undefined') {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black px-4 py-2 rounded-xl text-xs transition cursor-pointer"
              >
                {t.retryBtn}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-4 py-2 rounded-xl text-xs transition cursor-pointer"
              >
                {t.checkBtn}
              </button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}