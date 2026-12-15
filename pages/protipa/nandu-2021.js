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
    metaTitle: '30ή Μαθηματική Ολυμπιάδα Ñandú (2021) – Και τα 3 Επίπεδα | LearnMaths.gr',
    metaDesc: 'Διαδραστικά τεστ από τη 30ή Μαθηματική Ολυμπιάδα Ñandú (2021) της Αργεντινής για Πρώτο, Δεύτερο και Τρίτο Επίπεδο το ένα κάτω από το άλλο, με 4 επιλογές και αναλυτικές λύσεις.',
    backText: 'Θέματα Προτύπων',
    heroBadge: '30Η ΜΑΘΗΜΑΤΙΚΗ ΟΛΥΜΠΙΑΔΑ ÑANDÚ (2021) • ΑΡΓΕΝΤΙΝΗ',
    heroTitle: 'Ολυμπιάδα Μαθηματικών Ñandú 2021 – Και τα 3 Επίπεδα',
    heroSubtitle: 'Δες και λύσε και τα 3 επίπεδα της 30ής Μαθηματικής Ολυμπιάδας Ñandú (2021) το ένα κάτω από το άλλο, με 4 απαντήσεις πολλαπλής επιλογής ανά θέμα, χρονόμετρο και αναλυτικές λύσεις με σχήματα.',
    answeredLabel: 'Απαντημένες:',
    scoringLabel: 'Βαθμολογία:',
    scoringValue: (pts, max) => `${pts} μόρια / σωστό (Άριστα: ${max})`,
    timerOn: "⏳ Χρονόμετρο: Ενεργό (60')",
    timerOff: '⏳ Χρονόμετρο: Ανενεργό',
    resultTitle: 'Ολοκλήρωση Τεστ Ñandú 2021!',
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
    schemaCurrent: 'Ολυμπιάδα Μαθηματικών Ñandú 2021'
  },
  en: {
    metaTitle: '30th Ñandú Mathematics Olympiad (2021) – All 3 Levels | LearnMaths.gr',
    metaDesc: 'Interactive practice problems from the 30th Argentine Ñandú Mathematics Olympiad (2021) across Primer, Segundo, and Tercer Nivel stacked vertically with 4 options and solutions.',
    backText: 'Model Schools Prep',
    heroBadge: '30TH ÑANDÚ MATHEMATICS OLYMPIAD (2021) • ARGENTINA',
    heroTitle: 'Ñandú Mathematics Olympiad 2021 – All 3 Levels',
    heroSubtitle: 'View and solve all 3 levels of the 30th Ñandú Mathematics Olympiad (2021) stacked vertically, with 4 multiple-choice options per problem, timer, and step-by-step solutions with diagrams.',
    answeredLabel: 'Answered:',
    scoringLabel: 'Scoring:',
    scoringValue: (pts, max) => `${pts} pts / correct (Max: ${max})`,
    timerOn: "⏳ Timer: Active (60')",
    timerOff: '⏳ Timer: Disabled',
    resultTitle: 'Ñandú 2021 Test Completed!',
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
    schemaCurrent: 'Ñandú Mathematics Olympiad 2021'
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
          prompt: isEn ? (
            <span>
              Diego had 747 stickers. Yesterday he gave away <Frac num="1" den="3" /> of what he had. Today, of what remained, he gave away <Frac num="1" den="6" />. How many stickers does he have now?
            </span>
          ) : (
            <span>
              Ο Ντιέγκο είχε 747 αυτοκόλλητα. Χθες χάρισε το <Frac num="1" den="3" /> από όσα είχε. Σήμερα, από όσα του είχαν απομείνει, χάρισε το <Frac num="1" den="6" />. Πόσα αυτοκόλλητα έχει τώρα;
            </span>
          ),
          options: isEn
            ? ['395 stickers', '415 stickers', '425 stickers', '450 stickers']
            : ['395 αυτοκόλλητα', '415 αυτοκόλλητα', '425 αυτοκόλλητα', '450 αυτοκόλλητα'],
          correctKey: 'B',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="747 minus 1/3 (249) = 498 left yesterday; today 1/6 of 498 = 83 given -> 498 - 83 = 415 left">
                  <rect x="25" y="16" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Yesterday: 747 : 3 ＝ 249 given</text>
                  <text x="157.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Left yesterday: 747 － 249 ＝ 498</text>

                  <rect x="310" y="16" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Today: 498 : 6 ＝ 83 given</text>
                  <text x="442.5" y="58" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">Now: 498 － 83 ＝ 415 stickers ⭐</text>

                  <rect x="115" y="84" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="105" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Now Diego has: 415 stickers ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Step 1 (Yesterday): He gave away <Frac num="1" den="3" /> of 747 ＝ 747 : 3 ＝ <strong>249 stickers</strong>.</div>
                <div>• Step 2 (Remaining after yesterday): 747 － 249 ＝ <strong>498 stickers</strong>.</div>
                <div>• Step 3 (Today): He gave away <Frac num="1" den="6" /> of 498 ＝ 498 : 6 ＝ <strong>83 stickers</strong>.</div>
                <div className="text-emerald-700 font-bold">Step 4 (Final total): 498 － 83 ＝ 415 stickers.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="747 μείον 1/3 (249) = 498 έμειναν χθες· σήμερα 1/6 των 498 = 83 -> 498 - 83 = 415">
                  <rect x="25" y="16" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Χθες: 747 : 3 ＝ 249 χάρισε</text>
                  <text x="157.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Υπόλοιπο χθες: 747 － 249 ＝ 498</text>

                  <rect x="310" y="16" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Σήμερα: 498 : 6 ＝ 83 χάρισε</text>
                  <text x="442.5" y="58" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">Τώρα: 498 － 83 ＝ 415 αυτοκόλλητα ⭐</text>

                  <rect x="115" y="84" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="105" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Τώρα ο Ντιέγκο έχει: 415 αυτοκόλλητα ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• 1ο βήμα (Χθες): Χάρισε το <Frac num="1" den="3" /> των 747 ＝ 747 : 3 ＝ <strong>249 αυτοκόλλητα</strong>.</div>
                <div>• 2ο βήμα (Υπόλοιπο χθες): Του έμειναν 747 － 249 ＝ <strong>498 αυτοκόλλητα</strong>.</div>
                <div>• 3ο βήμα (Σήμερα): Χάρισε το <Frac num="1" den="6" /> των 498 ＝ 498 : 6 ＝ <strong>83 αυτοκόλλητα</strong>.</div>
                <div className="text-emerald-700 font-bold">4ο βήμα (Τελικό υπόλοιπο): 498 － 83 ＝ 415 αυτοκόλλητα.</div>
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
                The figure below is divided into a square C and a rectangle R. Square C has perimeter 96 cm, and the whole figure has perimeter 132 cm. How long are the shorter sides of rectangle R, and what is the perimeter of rectangle R?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 380 230" className="w-full h-auto max-w-[330px] mx-auto block select-none font-sans" role="img" aria-label="Square C and adjacent rectangle R">
                  <rect x="65" y="38" width="140" height="140" fill="#eff6ff" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.3" />
                  <rect x="205" y="38" width="110" height="140" fill="#fef3c7" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2.3" />

                  <text x="135" y="116" fontSize="22" fontWeight="black" textAnchor="middle" fill="#1e3a8a">C</text>
                  <text x="260" y="116" fontSize="22" fontWeight="black" textAnchor="middle" fill="#92400e">R</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Το διπλανό σχήμα είναι χωρισμένο σε ένα τετράγωνο Τ και ένα ορθογώνιο Ο. Το τετράγωνο Τ έχει περίμετρο 96 cm και ολόκληρο το σχήμα έχει περίμετρο 132 cm. Πόσο μετρούν οι μικρότερες πλευρές του ορθογωνίου Ο και ποια είναι η περίμετρός του;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 380 230" className="w-full h-auto max-w-[330px] mx-auto block select-none font-sans" role="img" aria-label="Τετράγωνο Τ και διπλανό ορθογώνιο Ο">
                  <rect x="65" y="38" width="140" height="140" fill="#eff6ff" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.3" />
                  <rect x="205" y="38" width="110" height="140" fill="#fef3c7" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2.3" />

                  <text x="135" y="116" fontSize="22" fontWeight="black" textAnchor="middle" fill="#1e3a8a">Τ</text>
                  <text x="260" y="116" fontSize="22" fontWeight="black" textAnchor="middle" fill="#92400e">Ο</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                'Shorter side: 6 cm; Perim(R): 60 cm',
                'Shorter side: 9 cm; Perim(R): 66 cm',
                'Shorter side: 6 cm; Perim(R): 54 cm',
                'Shorter side: 12 cm; Perim(R): 72 cm'
              ]
            : [
                'Μικρότερη πλευρά: 6 cm· Περ.(Ο): 60 cm',
                'Μικρότερη πλευρά: 9 cm· Περ.(Ο): 66 cm',
                'Μικρότερη πλευρά: 6 cm· Περ.(Ο): 54 cm',
                'Μικρότερη πλευρά: 12 cm· Περ.(Ο): 72 cm'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 180" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Square side = 24 cm, R shorter side = 6 cm, Perim(R) = 60 cm">
                  <rect x="45" y="28" width="115" height="115" fill="#eff6ff" stroke="#1e293b" strokeWidth="2" />
                  <rect x="160" y="28" width="70" height="115" fill="#dcfce7" fillOpacity="0.6" stroke="#15803d" strokeWidth="2" />
                  <text x="102.5" y="92" fontSize="14" fontWeight="black" textAnchor="middle" fill="#1e3a8a">24×24</text>
                  <text x="195" y="159" fontSize="11" fontWeight="black" textAnchor="middle" fill="#15803d">6 cm</text>
                  <text x="242" y="90" fontSize="11" fontWeight="black" fill="#15803d">24</text>

                  <rect x="295" y="24" width="280" height="136" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="435" y="52" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Square side ＝ 96 : 4 ＝ 24 cm</text>
                  <text x="435" y="78" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">Longer side of R ＝ 24 cm</text>
                  <text x="435" y="108" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Shorter side of R ＝ 6 cm</text>
                  <text x="435" y="138" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Perim(R) ＝ 2×(6＋24) ＝ 60 cm ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Step 1: Each side of square C is 96 : 4 ＝ <strong>24 cm</strong>.</div>
                <div>• Step 2: The longer side of rectangle R matches the side of square C (<strong>24 cm</strong>), while the shorter side of R is <strong>6 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Step 3: Perimeter of R ＝ 2 × (6 ＋ 24) ＝ 2 × 30 ＝ 60 cm.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 180" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Πλευρά τετραγώνου = 24 cm, μικρότερη πλευρά Ο = 6 cm, Περ.(Ο) = 60 cm">
                  <rect x="45" y="28" width="115" height="115" fill="#eff6ff" stroke="#1e293b" strokeWidth="2" />
                  <rect x="160" y="28" width="70" height="115" fill="#dcfce7" fillOpacity="0.6" stroke="#15803d" strokeWidth="2" />
                  <text x="102.5" y="92" fontSize="14" fontWeight="black" textAnchor="middle" fill="#1e3a8a">24×24</text>
                  <text x="195" y="159" fontSize="11" fontWeight="black" textAnchor="middle" fill="#15803d">6 cm</text>
                  <text x="242" y="90" fontSize="11" fontWeight="black" fill="#15803d">24</text>

                  <rect x="295" y="24" width="280" height="136" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="435" y="52" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Πλευρά τετραγώνου ＝ 96 : 4 ＝ 24 cm</text>
                  <text x="435" y="78" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">Μεγάλη πλευρά Ο ＝ 24 cm</text>
                  <text x="435" y="108" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Μικρότερη πλευρά Ο ＝ 6 cm</text>
                  <text x="435" y="138" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Περ.(Ο) ＝ 2×(6＋24) ＝ 60 cm ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• 1ο βήμα: Η πλευρά του τετραγώνου Τ είναι 96 : 4 ＝ <strong>24 cm</strong>.</div>
                <div>• 2ο βήμα: Η μεγάλη πλευρά του ορθογωνίου Ο είναι ίση με την πλευρά του τετραγώνου (<strong>24 cm</strong>), ενώ η μικρότερη πλευρά του είναι <strong>6 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">3ο βήμα: Περίμετρος του Ο ＝ 2 × (6 ＋ 24) ＝ 2 × 30 ＝ 60 cm.</div>
              </div>
            </div>
          )
        },
        {
          key: 'L1-Q3',
          numberLabel: 3,
          group: isEn ? LEVELS[0].badgeEn : LEVELS[0].badgeEl,
          prompt: isEn
            ? 'Andrea wants to list all 3-digit numbers with all three digits different, where the 1st digit is in (1, 2, 3, 4), the 2nd digit is in (4, 5, 6), and the 3rd digit is in (6, 7, 8, 9). How many numbers are in Andrea’s list?'
            : 'Η Αντρέα θέλει να γράψει τη λίστα όλων των τριψήφιων αριθμών με και τα τρία ψηφία διαφορετικά, όπου το 1ο ψηφίο μπορεί να είναι 1, 2, 3 ή 4, το 2ο ψηφίο 4, 5 ή 6 και το 3ο ψηφίο 6, 7, 8 ή 9. Πόσοι αριθμοί υπάρχουν στη λίστα της Αντρέα;',
          options: isEn
            ? ['36 numbers', '38 numbers', '40 numbers', '48 numbers']
            : ['36 αριθμοί', '38 αριθμοί', '40 αριθμοί', '48 αριθμοί'],
          correctKey: 'B',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Total 4 x 3 x 4 = 48 minus 10 numbers with duplicate digits = 38 numbers">
                  <rect x="25" y="18" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">All combinations: 4 × 3 × 4 ＝ 48</text>
                  <text x="157.5" y="60" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Shared digits: 4 (1st & 2nd) and 6 (2nd & 3rd)</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Repeated-digit cases: 4 ＋ 6 ＝ 10</text>
                  <text x="442.5" y="60" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">Distinct digits: 48 － 10 ＝ 38 ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">4 with 1st=2nd=4, plus 6 with 2nd=3rd=6 (no overlap since 4≠6)</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Step 1: Total combinations without distinct-digit restriction: 4 × 3 × 4 ＝ <strong>48</strong>.</div>
                <div>• Step 2: Subtract 1 × 1 × 4 ＝ <strong>4 numbers</strong> where 1st ＝ 2nd ＝ 4 (446, 447, 448, 449).</div>
                <div>• Step 3: Subtract 4 × 1 × 1 ＝ <strong>6 numbers</strong> where 2nd ＝ 3rd ＝ 6 (166, 266, 366, 466 — total 10 repeated cases).</div>
                <div className="text-emerald-700 font-bold">Step 4: 48 － 10 ＝ 38 numbers with all three digits distinct.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Σύνολο 4 x 3 x 4 = 48 μείον 10 αριθμούς με επαναλαμβανόμενο ψηφίο = 38 αριθμοί">
                  <rect x="25" y="18" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Όλοι οι συνδυασμοί: 4 × 3 × 4 ＝ 48</text>
                  <text x="157.5" y="60" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Κοινά ψηφία: 4 (1ο & 2ο) και 6 (2ο & 3ο)</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Με ίδιο ψηφίο: 4 ＋ 6 ＝ 10 περιπτώσεις</text>
                  <text x="442.5" y="60" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">Διαφορετικά ψηφία: 48 － 10 ＝ 38 ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">4 με 1ο=2ο=4 και 6 με 2ο=3ο=6 (δεν επικαλύπτονται αφού 4≠6)</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• 1ο βήμα: Όλοι οι δυνατοί συνδυασμοί χωρίς περιορισμό είναι 4 × 3 × 4 ＝ <strong>48</strong>.</div>
                <div>• 2ο βήμα: Αφαιρούμε τις 4 περιπτώσεις με διπλό 4 (446, 447, 448, 449) και τις 6 περιπτώσεις με διπλό 6 (σύνολο 10 μη έγκυροι).</div>
                <div className="text-emerald-700 font-bold">3ο βήμα: 48 － 10 ＝ 38 έγκυροι αριθμοί.</div>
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
            ? 'With the money in her wallet, Agustina can buy 5 identical sandwiches and have $110 left over. To buy 8 identical sandwiches, she is short by $280. How much does each sandwich cost, and how much money does Agustina have in her wallet?'
            : 'Με τα χρήματα που έχει στο πορτοφόλι της, η Αγουστίνα μπορεί να αγοράσει 5 όμοια σάντουιτς και της περισσεύουν 110 $. Για να αγοράσει 8 όμοια σάντουιτς, της λείπουν 280 $. Πόσο κοστίζει κάθε σάντουιτς και πόσα χρήματα έχει στο πορτοφόλι της;',
          options: isEn
            ? [
                'Sandwich: $130; Wallet: $760',
                'Sandwich: $120; Wallet: $710',
                'Sandwich: $140; Wallet: $810',
                'Sandwich: $125; Wallet: $735'
              ]
            : [
                'Σάντουιτς: 130 $· Πορτοφόλι: 760 $',
                'Σάντουιτς: 120 $· Πορτοφόλι: 710 $',
                'Σάντουιτς: 140 $· Πορτοφόλι: 810 $',
                'Σάντουιτς: 125 $· Πορτοφόλι: 735 $'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="3 extra sandwiches cost 110 + 280 = 390 -> 1 sandwich = $130; wallet = 5*130 + 110 = $760">
                  <rect x="25" y="16" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">3 extra sandwiches: 110 ＋ 280 ＝ $390</text>
                  <text x="157.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">1 sandwich ＝ 390 : 3 ＝ $130</text>

                  <rect x="310" y="16" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">5 sandwiches cost: 5 × $130 ＝ $650</text>
                  <text x="442.5" y="58" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">Wallet: 650 ＋ 110 ＝ $760 ⭐</text>

                  <rect x="115" y="84" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="105" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Sandwich: $130 • Wallet: $760 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Step 1: Going from 5 to 8 sandwiches (8 － 5 ＝ <strong>3 extra sandwiches</strong>) requires her $110 leftover plus $280 more ＝ <strong>$390</strong>.</div>
                <div>• Step 2: Cost of 1 sandwich ＝ 390 : 3 ＝ <strong className="text-emerald-700">$130</strong>.</div>
                <div className="text-emerald-700 font-bold">Step 3: Money in wallet ＝ 5 × 130 ＋ 110 ＝ 650 ＋ 110 ＝ $760.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="3 επιπλέον σάντουιτς κοστίζουν 110 + 280 = 390 -> 1 σάντουιτς = 130 $· πορτοφόλι = 5*130 + 110 = 760 $">
                  <rect x="25" y="16" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">3 επιπλέον σάντουιτς: 110 ＋ 280 ＝ 390 $</text>
                  <text x="157.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">1 σάντουιτς ＝ 390 : 3 ＝ 130 $</text>

                  <rect x="310" y="16" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">5 σάντουιτς κοστίζουν: 5 × 130 $ ＝ 650 $</text>
                  <text x="442.5" y="58" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">Πορτοφόλι: 650 ＋ 110 ＝ 760 $ ⭐</text>

                  <rect x="115" y="84" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="105" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Σάντουιτς: 130 $ • Πορτοφόλι: 760 $ ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• 1ο βήμα: Για να πάρει 8 － 5 ＝ <strong>3 επιπλέον σάντουιτς</strong>, χρειάζεται τα 110 $ που της περισσεύουν και επιπλέον 280 $, δηλαδή 110 ＋ 280 ＝ <strong>390 $</strong>.</div>
                <div>• 2ο βήμα: Τιμή 1 σάντουιτς ＝ 390 : 3 ＝ <strong className="text-emerald-700">130 $</strong>.</div>
                <div className="text-emerald-700 font-bold">3ο βήμα: Χρήματα στο πορτοφόλι ＝ 5 × 130 ＋ 110 ＝ 650 ＋ 110 ＝ 760 $.</div>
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
                In the figure below, which has perimeter 98 cm, ABCE is a rectangle, AB ＝ 4·AE, and CDE is an equilateral triangle. What is the perimeter of rectangle ABCE, and what is its area?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 380 250" className="w-full h-auto max-w-[330px] mx-auto block select-none font-sans" role="img" aria-label="Rectangle ABCE with equilateral triangle CDE above it">
                  <rect x="85" y="155" width="210" height="52" fill="#eff6ff" fillOpacity="0.65" stroke="#1e293b" strokeWidth="2.3" />
                  <polygon points="190,28 85,155 295,155" fill="#dbeafe" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2.3" strokeLinejoin="round" />

                  <circle cx="190" cy="28" r="4" fill="#0f172a" />
                  <text x="190" y="17" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>

                  <circle cx="85" cy="155" r="4" fill="#0f172a" />
                  <text x="68" y="154" fontSize="13.5" fontWeight="black" fill="#0f172a">E</text>

                  <circle cx="295" cy="155" r="4" fill="#0f172a" />
                  <text x="312" y="154" fontSize="13.5" fontWeight="black" fill="#0f172a">C</text>

                  <circle cx="85" cy="207" r="4" fill="#0f172a" />
                  <text x="68" y="216" fontSize="13.5" fontWeight="black" fill="#0f172a">A</text>

                  <circle cx="295" cy="207" r="4" fill="#0f172a" />
                  <text x="312" y="216" fontSize="13.5" fontWeight="black" fill="#0f172a">B</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Στο διπλανό σχήμα, που έχει περίμετρο 98 cm, το ΑΒΓΕ είναι ορθογώνιο, ΑΒ ＝ 4·ΑΕ και το ΓΔΕ είναι ισόπλευρο τρίγωνο. Ποια είναι η περίμετρος του ΑΒΓΕ και ποιο το εμβαδόν του;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 380 250" className="w-full h-auto max-w-[330px] mx-auto block select-none font-sans" role="img" aria-label="Ορθογώνιο ΑΒΓΕ με ισόπλευρο τρίγωνο ΓΔΕ από πάνω">
                  <rect x="85" y="155" width="210" height="52" fill="#eff6ff" fillOpacity="0.65" stroke="#1e293b" strokeWidth="2.3" />
                  <polygon points="190,28 85,155 295,155" fill="#dbeafe" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2.3" strokeLinejoin="round" />

                  <circle cx="190" cy="28" r="4" fill="#0f172a" />
                  <text x="190" y="17" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>

                  <circle cx="85" cy="155" r="4" fill="#0f172a" />
                  <text x="68" y="154" fontSize="13.5" fontWeight="black" fill="#0f172a">Ε</text>

                  <circle cx="295" cy="155" r="4" fill="#0f172a" />
                  <text x="312" y="154" fontSize="13.5" fontWeight="black" fill="#0f172a">Γ</text>

                  <circle cx="85" cy="207" r="4" fill="#0f172a" />
                  <text x="68" y="216" fontSize="13.5" fontWeight="black" fill="#0f172a">Α</text>

                  <circle cx="295" cy="207" r="4" fill="#0f172a" />
                  <text x="312" y="216" fontSize="13.5" fontWeight="black" fill="#0f172a">Β</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                'Perim(ABCE)=70 cm; Area(ABCE)=196 cm²',
                'Perim(ABCE)=60 cm; Area(ABCE)=144 cm²',
                'Perim(ABCE)=80 cm; Area(ABCE)=256 cm²',
                'Perim(ABCE)=70 cm; Area(ABCE)=160 cm²'
              ]
            : [
                'Περ.(ΑΒΓΕ)=70 cm· Εμβ.(ΑΒΓΕ)=196 cm²',
                'Περ.(ΑΒΓΕ)=60 cm· Εμβ.(ΑΒΓΕ)=144 cm²',
                'Περ.(ΑΒΓΕ)=80 cm· Εμβ.(ΑΒΓΕ)=256 cm²',
                'Περ.(ΑΒΓΕ)=70 cm· Εμβ.(ΑΒΓΕ)=160 cm²'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="AE = 7 cm, AB = EC = 28 cm, Perim(ABCE) = 70 cm, Area(ABCE) = 196 cm²">
                  <rect x="45" y="118" width="185" height="42" fill="#dcfce7" fillOpacity="0.6" stroke="#15803d" strokeWidth="2" />
                  <polygon points="137.5,28 45,118 230,118" fill="#eff6ff" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
                  <text x="137.5" y="176" fontSize="11" fontWeight="black" textAnchor="middle" fill="#15803d">AB ＝ 28 cm</text>
                  <text x="24" y="143" fontSize="11" fontWeight="black" fill="#15803d">7</text>

                  <rect x="295" y="24" width="280" height="140" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="435" y="50" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">Outer perim: 14 × AE ＝ 98 ➔ AE ＝ 7 cm</text>
                  <text x="435" y="76" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">AB ＝ 4 × 7 ＝ 28 cm</text>
                  <text x="435" y="106" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Perim(ABCE) ＝ 2×(28＋7) ＝ 70 cm</text>
                  <text x="435" y="136" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Area(ABCE) ＝ 28 × 7 ＝ 196 cm² ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Step 1: Let AE ＝ BC ＝ x. Since AB ＝ 4·AE, we have AB ＝ EC ＝ 4x, and because triangle CDE is equilateral, CD ＝ DE ＝ EC ＝ 4x.</div>
                <div>• Step 2: The outer perimeter of the figure is AE ＋ AB ＋ BC ＋ CD ＋ DE ＝ x ＋ 4x ＋ x ＋ 4x ＋ 4x ＝ 14x ＝ 98 ➔ <strong>AE ＝ 7 cm</strong> and <strong>AB ＝ 28 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Step 3: Perim(ABCE) ＝ 2 × (28 ＋ 7) ＝ 70 cm; Area(ABCE) ＝ 28 × 7 ＝ 196 cm².</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="ΑΕ = 7 cm, ΑΒ = ΕΓ = 28 cm, Περ.(ΑΒΓΕ) = 70 cm, Εμβ.(ΑΒΓΕ) = 196 cm²">
                  <rect x="45" y="118" width="185" height="42" fill="#dcfce7" fillOpacity="0.6" stroke="#15803d" strokeWidth="2" />
                  <polygon points="137.5,28 45,118 230,118" fill="#eff6ff" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
                  <text x="137.5" y="176" fontSize="11" fontWeight="black" textAnchor="middle" fill="#15803d">ΑΒ ＝ 28 cm</text>
                  <text x="24" y="143" fontSize="11" fontWeight="black" fill="#15803d">7</text>

                  <rect x="295" y="24" width="280" height="140" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="435" y="50" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">Εξωτ. περ.: 14 × ΑΕ ＝ 98 ➔ ΑΕ ＝ 7 cm</text>
                  <text x="435" y="76" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">ΑΒ ＝ 4 × 7 ＝ 28 cm</text>
                  <text x="435" y="106" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Περ.(ΑΒΓΕ) ＝ 2×(28＋7) ＝ 70 cm</text>
                  <text x="435" y="136" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Εμβ.(ΑΒΓΕ) ＝ 28 × 7 ＝ 196 cm² ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• 1ο βήμα: Έστω ΑΕ ＝ ΒΓ ＝ χ. Επειδή ΑΒ ＝ 4·ΑΕ, έχουμε ΑΒ ＝ ΕΓ ＝ 4χ, και αφού το τρίγωνο ΓΔΕ είναι ισόπλευρο, ΓΔ ＝ ΔΕ ＝ ΕΓ ＝ 4χ.</div>
                <div>• 2ο βήμα: Η εξωτερική περίμετρος του σχήματος είναι ΑΕ ＋ ΑΒ ＋ ΒΓ ＋ ΓΔ ＋ ΔΕ ＝ χ ＋ 4χ ＋ χ ＋ 4χ ＋ 4χ ＝ 14χ ＝ 98 ➔ <strong>ΑΕ ＝ 7 cm</strong> και <strong>ΑΒ ＝ 28 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">3ο βήμα: Περ.(ΑΒΓΕ) ＝ 2 × (28 ＋ 7) ＝ 70 cm· Εμβ.(ΑΒΓΕ) ＝ 28 × 7 ＝ 196 cm².</div>
              </div>
            </div>
          )
        },
        {
          key: 'L2-Q3',
          numberLabel: 3,
          group: isEn ? LEVELS[1].badgeEn : LEVELS[1].badgeEl,
          prompt: isEn ? (
            <div className="space-y-3">
              <p>
                In this 3-square strip, Dani wants to write a digit from 1 to 9 in each square so that the sum of the three digits is 12. In how many different ways can Dani fill the strip?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 240 80" className="w-full h-auto max-w-[200px] mx-auto block select-none" role="img" aria-label="Strip of 3 squares">
                  {[0, 1, 2].map((c) => (
                    <rect key={c} x={24 + c * 64} y="16" width="64" height="48" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
                  ))}
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Σε αυτόν τον πίνακα των τριών τετραγώνων, ο Ντάνι θέλει να γράψει σε καθένα ένα ψηφίο από το 1 έως το 9 ώστε το άθροισμα των τριών ψηφίων να είναι 12. Με πόσους διαφορετικούς τρόπους μπορεί να τον συμπληρώσει;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 240 80" className="w-full h-auto max-w-[200px] mx-auto block select-none" role="img" aria-label="Πίνακας 3 τετραγώνων">
                  {[0, 1, 2].map((c) => (
                    <rect key={c} x={24 + c * 64} y="16" width="64" height="48" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
                  ))}
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? ['55 ways', '60 ways', '66 ways', '72 ways']
            : ['55 τρόποι', '60 τρόποι', '66 τρόποι', '72 τρόποι'],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="11 gaps between 12 ones -> 55 ways for 3 positive digits summing to 12">
                  <rect x="25" y="18" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Positive compositions of 12 into 3 parts: 55</text>
                  <text x="157.5" y="60" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Every part is at least 1 and at most 9</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Valid 3-digit sums of 12:</text>
                  <text x="442.5" y="60" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">55 ways ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">No single digit exceeds 9 while keeping all three positive and summing to 12</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Step 1: Representing 12 as twelve 1s in a row creates <strong>11 gaps</strong> between consecutive 1s.</div>
                <div>• Step 2: Choosing 2 gaps to split into 3 positive numbers gives (11 × 10) : 2 ＝ <strong>55</strong> ordered triples.</div>
                <div className="text-emerald-700 font-bold">Step 3: Total valid ways ＝ 55 ways.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Διατεταγμένες τριάδες θετικών ακεραίων με άθροισμα 12 = 55 τρόποι">
                  <rect x="25" y="18" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Διατεταγμένες τριάδες θετικών με άθροισμα 12: 55</text>
                  <text x="157.5" y="60" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Κάθε ψηφίο είναι από 1 έως 9</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Έγκυροι τρόποι συμπλήρωσης:</text>
                  <text x="442.5" y="60" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">55 τρόποι ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">Επιλογή 2 από τα 11 κενά ανάμεσα σε 12 άσσους ＝ (11 × 10) : 2 ＝ 55</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• 1ο βήμα: Γράφουμε 12 άσσους στη σειρά, οπότε δημιουργούνται <strong>11 κενά</strong> ανάμεσά τους.</div>
                <div>• 2ο βήμα: Επιλέγουμε 2 από τα 11 κενά για να χωρίσουμε τους 12 άσσους σε 3 θετικούς αριθμούς: (11 × 10) : 2 ＝ <strong>55</strong> διατεταγμένες τριάδες.</div>
                <div className="text-emerald-700 font-bold">3ο βήμα: Σύνολο τρόπων ＝ 55 τρόποι.</div>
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
            ? 'In a bookstore, there is a promotion: "Buy 3 pencils, pay for 2 pencils." Susana bought 25 pencils and 6 notebooks and paid $1,045; Manuel bought 25 pencils and 9 notebooks and paid $1,270. How much does each notebook cost, and how much does each pencil cost?'
            : 'Σε ένα βιβλιοπωλείο υπάρχει η προσφορά: «Αν αγοράσετε 3 μολύβια, πληρώνετε τα 2». Η Σουσάνα αγόρασε 25 μολύβια και 6 τετράδια και πλήρωσε 1.045 $· ο Μανουέλ αγόρασε 25 μολύβια και 9 τετράδια και πλήρωσε 1.270 $. Πόσο κοστίζει κάθε τετράδιο και πόσο κάθε μολύβι;',
          options: isEn
            ? [
                'Notebook: $75; Pencil: $35',
                'Notebook: $70; Pencil: $37',
                'Notebook: $80; Pencil: $33',
                'Notebook: $75; Pencil: $38'
              ]
            : [
                'Τετράδιο: 75 $· Μολύβι: 35 $',
                'Τετράδιο: 70 $· Μολύβι: 37 $',
                'Τετράδιο: 80 $· Μολύβι: 33 $',
                'Τετράδιο: 75 $· Μολύβι: 38 $'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="3 notebooks = 1270 - 1045 = 225 -> 1 notebook = $75; 25 pencils = 8*3 + 1 = 25 -> paid for 17 pencils: 595 / 17 = $35">
                  <rect x="25" y="16" width="265" height="56" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">3 notebooks: 1,270 － 1,045 ＝ $225</text>
                  <text x="157.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">1 notebook ＝ 225 : 3 ＝ $75</text>

                  <rect x="310" y="16" width="265" height="56" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">25 pencils (8×2＋1) ＝ 17 paid pencils</text>
                  <text x="442.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">(1,045 － 450) : 17 ＝ $35 ⭐</text>

                  <rect x="115" y="86" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="107" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Notebook: $75 • Pencil: $35 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Step 1: 9 － 6 ＝ <strong>3 extra notebooks</strong> cost 1,270 － 1,045 ＝ <strong>$225</strong> ➔ 1 notebook ＝ 225 : 3 ＝ <strong className="text-emerald-700">$75</strong>.</div>
                <div>• Step 2: Susana's 6 notebooks cost 6 × 75 ＝ <strong>$450</strong>, so her 25 pencils cost 1,045 － 450 ＝ <strong>$595</strong>.</div>
                <div className="text-emerald-700 font-bold">Step 3: 25 ＝ 8 × 3 ＋ 1 pencils ➔ she pays for 8 × 2 ＋ 1 ＝ 17 pencils ➔ 1 pencil ＝ 595 : 17 ＝ $35.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="3 τετράδια = 1.270 - 1.045 = 225 -> 1 τετράδιο = 75 $· 25 μολύβια = 17 χρεώσιμα: 595 / 17 = 35 $">
                  <rect x="25" y="16" width="265" height="56" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">3 τετράδια: 1.270 － 1.045 ＝ 225 $</text>
                  <text x="157.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">1 τετράδιο ＝ 225 : 3 ＝ 75 $</text>

                  <rect x="310" y="16" width="265" height="56" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">25 μολύβια (8×2＋1) ＝ 17 μολύβια</text>
                  <text x="442.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">(1.045 － 450) : 17 ＝ 35 $ ⭐</text>

                  <rect x="115" y="86" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="107" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Τετράδιο: 75 $ • Μολύβι: 35 $ ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• 1ο βήμα: Τα 9 － 6 ＝ <strong>3 επιπλέον τετράδια</strong> κοστίζουν 1.270 － 1.045 ＝ <strong>225 $</strong> ➔ 1 τετράδιο ＝ 225 : 3 ＝ <strong className="text-emerald-700">75 $</strong>.</div>
                <div>• 2ο βήμα: Τα 6 τετράδια της Σουσάνας κοστίζουν 6 × 75 ＝ <strong>450 $</strong>, άρα τα 25 μολύβια κοστίζουν 1.045 － 450 ＝ <strong>595 $</strong>.</div>
                <div className="text-emerald-700 font-bold">3ο βήμα: 25 ＝ 8 × 3 ＋ 1 μολύβια ➔ πληρώνει 8 × 2 ＋ 1 ＝ 17 μολύβια ➔ 1 μολύβι ＝ 595 : 17 ＝ 35 $.</div>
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
                In the figure below, ABCD is a rectangle, AB ＝ 3·BC, M is the midpoint of AB, N is the midpoint of AD, P is the midpoint of CD, O is the midpoint of segment MP, and the perimeter of AMPD is 80 cm. What is the perimeter of AMON, and what is the area of BCPO?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 420 220" className="w-full h-auto max-w-[370px] mx-auto block select-none font-sans" role="img" aria-label="Rectangle ABCD with midpoints M, N, P and O">
                  <rect x="65" y="35" width="290" height="145" fill="#eff6ff" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.3" />
                  <line x1="210" y1="35" x2="210" y2="180" stroke="#1e293b" strokeWidth="2" />

                  <circle cx="65" cy="35" r="3.5" fill="#0f172a" />
                  <text x="65" y="24" fontSize="13" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>

                  <circle cx="210" cy="35" r="3.5" fill="#0f172a" />
                  <text x="210" y="24" fontSize="13" fontWeight="black" textAnchor="middle" fill="#0f172a">P</text>

                  <circle cx="355" cy="35" r="3.5" fill="#0f172a" />
                  <text x="355" y="24" fontSize="13" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>

                  <circle cx="65" cy="107.5" r="3.5" fill="#0f172a" />
                  <text x="48" y="112" fontSize="13" fontWeight="black" fill="#0f172a">N</text>

                  <circle cx="210" cy="107.5" r="3.5" fill="#0f172a" />
                  <text x="225" y="112" fontSize="13" fontWeight="black" fill="#0f172a">O</text>

                  <circle cx="65" cy="180" r="3.5" fill="#0f172a" />
                  <text x="65" y="200" fontSize="13" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>

                  <circle cx="210" cy="180" r="3.5" fill="#0f172a" />
                  <text x="210" y="200" fontSize="13" fontWeight="black" textAnchor="middle" fill="#0f172a">M</text>

                  <circle cx="355" cy="180" r="3.5" fill="#0f172a" />
                  <text x="355" y="200" fontSize="13" fontWeight="black" textAnchor="middle" fill="#0f172a">B</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Στο διπλανό σχήμα δίνονται: το ΑΒΓΔ είναι ορθογώνιο, ΑΒ ＝ 3·ΒΓ, το Μ είναι το μέσο του ΑΒ, το Ν είναι το μέσο του ΑΔ, το Π είναι το μέσο του ΓΔ, το Ο είναι το μέσο του ΜΠ και η περίμετρος του ΑΜΠΔ είναι 80 cm. Ποια είναι η περίμετρος του ΑΜΟΝ και ποιο το εμβαδόν του ΒΓΠΟ;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 420 220" className="w-full h-auto max-w-[370px] mx-auto block select-none font-sans" role="img" aria-label="Ορθογώνιο ΑΒΓΔ με μέσα Μ, Ν, Π και Ο">
                  <rect x="65" y="35" width="290" height="145" fill="#eff6ff" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.3" />
                  <line x1="210" y1="35" x2="210" y2="180" stroke="#1e293b" strokeWidth="2" />

                  <circle cx="65" cy="35" r="3.5" fill="#0f172a" />
                  <text x="65" y="24" fontSize="13" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>

                  <circle cx="210" cy="35" r="3.5" fill="#0f172a" />
                  <text x="210" y="24" fontSize="13" fontWeight="black" textAnchor="middle" fill="#0f172a">Π</text>

                  <circle cx="355" cy="35" r="3.5" fill="#0f172a" />
                  <text x="355" y="24" fontSize="13" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>

                  <circle cx="65" cy="107.5" r="3.5" fill="#0f172a" />
                  <text x="48" y="112" fontSize="13" fontWeight="black" fill="#0f172a">Ν</text>

                  <circle cx="210" cy="107.5" r="3.5" fill="#0f172a" />
                  <text x="225" y="112" fontSize="13" fontWeight="black" fill="#0f172a">Ο</text>

                  <circle cx="65" cy="180" r="3.5" fill="#0f172a" />
                  <text x="65" y="200" fontSize="13" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>

                  <circle cx="210" cy="180" r="3.5" fill="#0f172a" />
                  <text x="210" y="200" fontSize="13" fontWeight="black" textAnchor="middle" fill="#0f172a">Μ</text>

                  <circle cx="355" cy="180" r="3.5" fill="#0f172a" />
                  <text x="355" y="200" fontSize="13" fontWeight="black" textAnchor="middle" fill="#0f172a">Β</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                'Perim(AMON)=64 cm; Area(BCPO)=288 cm²',
                'Perim(AMON)=56 cm; Area(BCPO)=256 cm²',
                'Perim(AMON)=64 cm; Area(BCPO)=320 cm²',
                'Perim(AMON)=60 cm; Area(BCPO)=288 cm²'
              ]
            : [
                'Περ.(ΑΜΟΝ)=64 cm· Εμβ.(ΒΓΠΟ)=288 cm²',
                'Περ.(ΑΜΟΝ)=56 cm· Εμβ.(ΒΓΠΟ)=256 cm²',
                'Περ.(ΑΜΟΝ)=64 cm· Εμβ.(ΒΓΠΟ)=320 cm²',
                'Περ.(ΑΜΟΝ)=60 cm· Εμβ.(ΒΓΠΟ)=288 cm²'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 205" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Solved rectangle AMON (24 x 8 cm, Perim = 64 cm) and right trapezoid BCPO (bases 16 and 8, height 24, Area = 288 cm²)">
                  <rect x="40" y="34" width="230" height="125" fill="#f8fafc" stroke="#1e293b" strokeWidth="2" />
                  <rect x="40" y="96.5" width="115" height="62.5" fill="#dcfce7" stroke="#15803d" strokeWidth="2" />
                  <polygon points="270,159 270,34 155,34 155,96.5" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2.2" />
                  <line x1="155" y1="34" x2="155" y2="159" stroke="#1e293b" strokeWidth="1.8" />

                  <text x="40" y="24" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>
                  <text x="155" y="24" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0f172a">P</text>
                  <text x="270" y="24" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>
                  <text x="26" y="100" fontSize="11.5" fontWeight="black" fill="#0f172a">N</text>
                  <text x="143" y="92" fontSize="11.5" fontWeight="black" fill="#0f172a">O</text>
                  <text x="40" y="176" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>
                  <text x="155" y="176" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0f172a">M</text>
                  <text x="270" y="176" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0f172a">B</text>

                  <text x="97.5" y="174" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#15803d">24</text>
                  <text x="212.5" y="174" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">24</text>
                  <text x="25" y="132" fontSize="10.5" fontWeight="black" fill="#15803d">8</text>
                  <text x="163" y="68" fontSize="10.5" fontWeight="black" fill="#1d4ed8">8</text>
                  <text x="283" y="100" fontSize="10.5" fontWeight="black" fill="#1d4ed8">16</text>
                  <text x="97.5" y="132" fontSize="11" fontWeight="black" textAnchor="middle" fill="#14532d">AMON</text>
                  <text x="220" y="88" fontSize="11" fontWeight="black" textAnchor="middle" fill="#1e3a8a">288 cm²</text>

                  <rect x="302" y="22" width="276" height="158" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="440" y="48" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">5 × BC ＝ 80 ➔ BC ＝ 16 cm, AB ＝ 48 cm</text>
                  <text x="440" y="74" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">AM ＝ MB ＝ 24 cm • AN ＝ OP ＝ 8 cm</text>
                  <text x="440" y="106" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Perim(AMON) ＝ 2×(24＋8) ＝ 64 cm</text>
                  <text x="440" y="136" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Trapezoid BCPO: (16＋8)×24 : 2</text>
                  <text x="440" y="160" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Area(BCPO) ＝ 288 cm² ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Step 1: Let BC ＝ AD ＝ MP ＝ h. Since AB ＝ 3·BC ＝ 3h and M, P are midpoints, AM ＝ DP ＝ 1.5h.</div>
                <div>• Step 2: Perim(AMPD) ＝ 1.5h ＋ h ＋ 1.5h ＋ h ＝ 5h ＝ 80 ➔ <strong>BC ＝ 16 cm</strong>, <strong>AB ＝ 48 cm</strong>, <strong>AM ＝ MB ＝ 24 cm</strong>, and <strong>AN ＝ MO ＝ OP ＝ 8 cm</strong>.</div>
                <div>• Step 3: Rectangle AMON measures 24 cm × 8 cm ➔ Perim(AMON) ＝ 2 × (24 ＋ 8) ＝ <strong className="text-emerald-700">64 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Step 4: Right trapezoid BCPO has bases BC ＝ 16 cm and OP ＝ 8 cm, and height MB ＝ 24 cm ➔ Area(BCPO) ＝ ((16 ＋ 8) × 24) : 2 ＝ 288 cm².</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 205" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Λυμένο ορθογώνιο ΑΜΟΝ (24 x 8 cm, Περ. = 64 cm) και ορθογώνιο τραπέζιο ΒΓΠΟ (βάσεις 16 και 8, ύψος 24, Εμβ. = 288 cm²)">
                  <rect x="40" y="34" width="230" height="125" fill="#f8fafc" stroke="#1e293b" strokeWidth="2" />
                  <rect x="40" y="96.5" width="115" height="62.5" fill="#dcfce7" stroke="#15803d" strokeWidth="2" />
                  <polygon points="270,159 270,34 155,34 155,96.5" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2.2" />
                  <line x1="155" y1="34" x2="155" y2="159" stroke="#1e293b" strokeWidth="1.8" />

                  <text x="40" y="24" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>
                  <text x="155" y="24" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Π</text>
                  <text x="270" y="24" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>
                  <text x="26" y="100" fontSize="11.5" fontWeight="black" fill="#0f172a">Ν</text>
                  <text x="143" y="92" fontSize="11.5" fontWeight="black" fill="#0f172a">Ο</text>
                  <text x="40" y="176" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>
                  <text x="155" y="176" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Μ</text>
                  <text x="270" y="176" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Β</text>

                  <text x="97.5" y="174" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#15803d">24</text>
                  <text x="212.5" y="174" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">24</text>
                  <text x="25" y="132" fontSize="10.5" fontWeight="black" fill="#15803d">8</text>
                  <text x="163" y="68" fontSize="10.5" fontWeight="black" fill="#1d4ed8">8</text>
                  <text x="283" y="100" fontSize="10.5" fontWeight="black" fill="#1d4ed8">16</text>
                  <text x="97.5" y="132" fontSize="11" fontWeight="black" textAnchor="middle" fill="#14532d">ΑΜΟΝ</text>
                  <text x="220" y="88" fontSize="11" fontWeight="black" textAnchor="middle" fill="#1e3a8a">288 cm²</text>

                  <rect x="302" y="22" width="276" height="158" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="440" y="48" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">5 × ΒΓ ＝ 80 ➔ ΒΓ ＝ 16 cm, ΑΒ ＝ 48 cm</text>
                  <text x="440" y="74" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">ΑΜ ＝ ΜΒ ＝ 24 cm • ΑΝ ＝ ΟΠ ＝ 8 cm</text>
                  <text x="440" y="106" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Περ.(ΑΜΟΝ) ＝ 2×(24＋8) ＝ 64 cm</text>
                  <text x="440" y="136" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Τραπέζιο ΒΓΠΟ: (16＋8)×24 : 2</text>
                  <text x="440" y="160" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Εμβ.(ΒΓΠΟ) ＝ 288 cm² ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• 1ο βήμα: Έστω ΒΓ ＝ ΑΔ ＝ ΜΠ ＝ υ. Επειδή ΑΒ ＝ 3·ΒΓ ＝ 3υ και τα Μ, Π είναι μέσα, έχουμε ΑΜ ＝ ΔΠ ＝ 1,5υ.</div>
                <div>• 2ο βήμα: Περ.(ΑΜΠΔ) ＝ 1,5υ ＋ υ ＋ 1,5υ ＋ υ ＝ 5υ ＝ 80 ➔ <strong>ΒΓ ＝ 16 cm</strong>, <strong>ΑΒ ＝ 48 cm</strong>, <strong>ΑΜ ＝ ΜΒ ＝ 24 cm</strong> και <strong>ΑΝ ＝ ΜΟ ＝ ΟΠ ＝ 8 cm</strong>.</div>
                <div>• 3ο βήμα: Το ορθογώνιο ΑΜΟΝ έχει διαστάσεις 24 cm × 8 cm ➔ Περ.(ΑΜΟΝ) ＝ 2 × (24 ＋ 8) ＝ <strong className="text-emerald-700">64 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">4ο βήμα: Το ορθογώνιο τραπέζιο ΒΓΠΟ έχει βάσεις ΒΓ ＝ 16 cm και ΟΠ ＝ 8 cm και ύψος ΜΒ ＝ 24 cm ➔ Εμβ.(ΒΓΠΟ) ＝ ((16 ＋ 8) × 24) : 2 ＝ 288 cm².</div>
              </div>
            </div>
          )
        },
        {
          key: 'L3-Q3',
          numberLabel: 3,
          group: isEn ? LEVELS[2].badgeEn : LEVELS[2].badgeEl,
          prompt: isEn
            ? 'All numbers between 101 and 2021 are listed such that the first digit equals the last digit and the sum of all digits is an odd number. How many numbers are in this list?'
            : 'Γράφεται η λίστα όλων των αριθμών μεταξύ 101 και 2021 που έχουν το πρώτο ψηφίο ίσο με το τελευταίο και το άθροισμα των ψηφίων τους περιττό αριθμό. Πόσοι αριθμοί υπάρχουν σε αυτή τη λίστα;',
          options: isEn
            ? ['45 numbers', '50 numbers', '55 numbers', '60 numbers']
            : ['45 αριθμοί', '50 αριθμοί', '55 αριθμοί', '60 αριθμοί'],
          correctKey: 'C',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="3-digit palindromes (101..999) + 4-digit numbers (1001..2021) with first = last and odd digit sum = 55 numbers">
                  <rect x="25" y="18" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">3-digit (a b a): 9 choices for a × 5 odd b ＝ 45</text>
                  <text x="157.5" y="60" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">4-digit (1 b c 1): 10 odd pairs (b＋c) ＝ 10</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">45 ＋ 10 (none in 2000–2021)</text>
                  <text x="442.5" y="60" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">55 numbers ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">Since first ＝ last digit, their sum is even, so inner digit(s) must have an odd sum</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Step 1 (3-digit numbers aba, a ≠ 0): Since a ＋ a ＝ 2a is even, the middle digit b must be odd (1, 3, 5, 7, 9): 9 × 5 ＝ <strong>45 numbers</strong>.</div>
                <div>• Step 2 (4-digit numbers 1bc1 from 1001 to 1991): Since 1 ＋ 1 ＝ 2 is even, b ＋ c must be odd, giving <strong>10 numbers</strong> in the range.</div>
                <div>• Step 3 (2000 to 2021): Only 2002 and 2012 have first ＝ last ＝ 2, with digit sums 4 and 5; 2012 is included in the count.</div>
                <div className="text-emerald-700 font-bold">Step 4: Total ＝ 45 ＋ 10 ＝ 55 numbers.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Τριψήφιοι (45) + τετραψήφιοι (10) μεταξύ 101 και 2021 με πρώτο = τελευταίο ψηφίο και περιττό άθροισμα = 55 αριθμοί">
                  <rect x="25" y="18" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Τριψήφιοι (α β α): 9 για α × 5 περιττά β ＝ 45</text>
                  <text x="157.5" y="60" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Τετραψήφιοι (1001–2021): ＋ 10 αριθμοί</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Σύνολο έγκυρων αριθμών: 45 ＋ 10</text>
                  <text x="442.5" y="60" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">55 αριθμοί ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">Επειδή πρώτο ＝ τελευταίο ψηφίο, το άθροισμά τους είναι άρτιο, άρα τα ενδιάμεσα έχουν περιττό άθροισμα</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• 1ο βήμα (Τριψήφιοι της μορφής αβα, α ≠ 0): Επειδή α ＋ α ＝ 2α (άρτιος), το μεσαίο ψηφίο β πρέπει να είναι περιττό (1, 3, 5, 7, 9). Έχουμε 9 επιλογές για το α και 5 για το β ➔ 9 × 5 ＝ <strong>45 αριθμοί</strong>.</div>
                <div>• 2ο βήμα (Τετραψήφιοι από 1001 έως 2021): Το 1ο και το τελευταίο ψηφίο είναι ίσα (1...1 ή 2...2), οπότε τα ενδιάμεσα ψηφία πρέπει να έχουν περιττό άθροισμα, δίνοντας <strong>10 επιπλέον αριθμούς</strong>.</div>
                <div className="text-emerald-700 font-bold">3ο βήμα: Σύνολο ＝ 45 ＋ 10 ＝ 55 αριθμοί.</div>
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

export default function Nandu2021Page() {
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
        { '@type': 'ListItem', position: 3, name: t.schemaCurrent, item: `${baseUrl}/protipa/nandu-2021` }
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