import { useState, useEffect, useRef } from 'react';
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

function extractPlainText(node, isEn = false) {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map((n) => extractPlainText(n, isEn)).join('');
  if (node && typeof node === 'object' && node.props) {
    if (node.props.num !== undefined && node.props.den !== undefined) {
      const n = extractPlainText(node.props.num, isEn).trim();
      const d = extractPlainText(node.props.den, isEn).trim();
      return `${n}/${d}`;
    }
    if (node.type === 'svg') return '';
    return extractPlainText(node.props.children, isEn);
  }
  return '';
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
    metaTitle: '35η Μαθηματική Ολυμπιάδα Ñandú (2026) – Και τα 3 Επίπεδα | LearnMaths.gr',
    metaDesc: 'Διαδραστικά τεστ από την 35η Μαθηματική Ολυμπιάδα Ñandú (2026) της Αργεντινής για Πρώτο, Δεύτερο και Τρίτο Επίπεδο το ένα κάτω από το άλλο, με 4 επιλογές και αναλυτικές λύσεις.',
    backText: 'Θέματα Προτύπων',
    heroBadge: '35Η ΜΑΘΗΜΑΤΙΚΗ ΟΛΥΜΠΙΑΔΑ ÑANDÚ (2026) • ΑΡΓΕΝΤΙΝΗ',
    heroTitle: 'Ολυμπιάδα Μαθηματικών Ñandú 2026 – Και τα 3 Επίπεδα',
    heroSubtitle: 'Δες και λύσε και τα 3 επίπεδα της 35ης Μαθηματικής Ολυμπιάδας Ñandú (2026) το ένα κάτω από το άλλο, με 4 απαντήσεις πολλαπλής επιλογής ανά θέμα, χρονόμετρο και αναλυτικές λύσεις με σχήματα.',
    answeredLabel: 'Απαντημένες:',
    scoringLabel: 'Βαθμολογία:',
    scoringValue: (pts, max) => `${pts} μόρια / σωστό (Άριστα: ${max})`,
    timerOn: "⏳ Χρονόμετρο: Ενεργό (60')",
    timerOff: '⏳ Χρονόμετρο: Ανενεργό',
    resultTitle: 'Ολοκλήρωση Τεστ Ñandú 2026!',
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
    schemaCurrent: 'Ολυμπιάδα Μαθηματικών Ñandú 2026'
  },
  en: {
    metaTitle: '35th Ñandú Mathematics Olympiad (2026) – All 3 Levels | LearnMaths.gr',
    metaDesc: 'Interactive practice problems from the 35th Argentine Ñandú Mathematics Olympiad (2026) across Primer, Segundo, and Tercer Nivel stacked vertically with 4 options and solutions.',
    backText: 'Model Schools Prep',
    heroBadge: '35TH ÑANDÚ MATHEMATICS OLYMPIAD (2026) • ARGENTINA',
    heroTitle: 'Ñandú Mathematics Olympiad 2026 – All 3 Levels',
    heroSubtitle: 'View and solve all 3 levels of the 35th Ñandú Mathematics Olympiad (2026) stacked vertically, with 4 multiple-choice options per problem, timer, and step-by-step solutions with diagrams.',
    answeredLabel: 'Answered:',
    scoringLabel: 'Scoring:',
    scoringValue: (pts, max) => `${pts} pts / correct (Max: ${max})`,
    timerOn: "⏳ Timer: Active (60')",
    timerOff: '⏳ Timer: Disabled',
    resultTitle: 'Ñandú 2026 Test Completed!',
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
    schemaCurrent: 'Ñandú Mathematics Olympiad 2026'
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
            ? 'A box contains counters in three colors: white, black, and red. There are 36 more white counters than black ones, and 27 more red counters than black ones. The white and red counters together total 105. How many counters of each color (white, black, red) are in the box?'
            : 'Σε ένα κουτί υπάρχουν μάρκες σε τρία χρώματα: λευκό, μαύρο και κόκκινο. Οι λευκές μάρκες είναι 36 περισσότερες από τις μαύρες και οι κόκκινες 27 περισσότερες από τις μαύρες. Οι λευκές και οι κόκκινες μάρκες είναι συνολικά 105. Πόσες μάρκες από κάθε χρώμα (λευκές, μαύρες, κόκκινες) υπάρχουν στο κουτί;',
          options: isEn
            ? [
                '57 white, 21 black, 48 red',
                '63 white, 27 black, 42 red',
                '54 white, 18 black, 45 red',
                '60 white, 24 black, 51 red'
              ]
            : [
                '57 λευκές, 21 μαύρες, 48 κόκκινες',
                '63 λευκές, 27 μαύρες, 42 κόκκινες',
                '54 λευκές, 18 μαύρες, 45 κόκκινες',
                '60 λευκές, 24 μαύρες, 51 κόκκινες'
              ],
          correct: isEn ? '57 white, 21 black, 48 red' : '57 λευκές, 21 μαύρες, 48 κόκκινες',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 155" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Bar model for counters: Black = 21, White = 21 + 36 = 57, Red = 21 + 27 = 48">
                  <text x="85" y="34" fontSize="12" fontWeight="bold" textAnchor="end" fill="#0f172a">Black:</text>
                  <rect x="95" y="16" width="120" height="26" rx="6" fill="#334155" />
                  <text x="155" y="34" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#ffffff">B ＝ 21</text>

                  <text x="85" y="72" fontSize="12" fontWeight="bold" textAnchor="end" fill="#0f172a">White:</text>
                  <rect x="95" y="54" width="120" height="26" rx="6" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
                  <text x="155" y="72" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">21</text>
                  <rect x="219" y="54" width="160" height="26" rx="6" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.5" />
                  <text x="299" y="72" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1e3a8a">＋ 36 ➔ Total 57</text>

                  <text x="85" y="110" fontSize="12" fontWeight="bold" textAnchor="end" fill="#0f172a">Red:</text>
                  <rect x="95" y="92" width="120" height="26" rx="6" fill="#fecaca" stroke="#dc2626" strokeWidth="1.5" />
                  <text x="155" y="110" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#7f1d1d">21</text>
                  <rect x="219" y="92" width="130" height="26" rx="6" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.5" />
                  <text x="284" y="110" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#991b1b">＋ 27 ➔ Total 48</text>

                  <rect x="405" y="34" width="175" height="72" rx="12" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="492.5" y="58" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">White ＋ Red ＝ 105</text>
                  <text x="492.5" y="78" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">2B ＝ 105 － 63 ＝ 42</text>
                  <text x="492.5" y="98" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">B ＝ 21 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Let <strong>B</strong> be the number of black counters. White ＝ B ＋ 36 and Red ＝ B ＋ 27.</div>
                <div>• White ＋ Red ＝ (B ＋ 36) ＋ (B ＋ 27) ＝ 2B ＋ 63 ＝ 105 ➔ 2B ＝ 42 ➔ <strong>Black ＝ 21</strong>.</div>
                <div className="text-emerald-700 font-bold text-sm">White ＝ 21 ＋ 36 ＝ 57, Black ＝ 21, Red ＝ 21 ＋ 27 ＝ 48.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 155" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Ραβδόγραμμα μαρκών: Μαύρες = 21, Λευκές = 21 + 36 = 57, Κόκκινες = 21 + 27 = 48">
                  <text x="85" y="34" fontSize="12" fontWeight="bold" textAnchor="end" fill="#0f172a">Μαύρες:</text>
                  <rect x="95" y="16" width="120" height="26" rx="6" fill="#334155" />
                  <text x="155" y="34" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Μ ＝ 21</text>

                  <text x="85" y="72" fontSize="12" fontWeight="bold" textAnchor="end" fill="#0f172a">Λευκές:</text>
                  <rect x="95" y="54" width="120" height="26" rx="6" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
                  <text x="155" y="72" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">21</text>
                  <rect x="219" y="54" width="160" height="26" rx="6" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.5" />
                  <text x="299" y="72" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1e3a8a">＋ 36 ➔ Σύνολο 57</text>

                  <text x="85" y="110" fontSize="12" fontWeight="bold" textAnchor="end" fill="#0f172a">Κόκκινες:</text>
                  <rect x="95" y="92" width="120" height="26" rx="6" fill="#fecaca" stroke="#dc2626" strokeWidth="1.5" />
                  <text x="155" y="110" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#7f1d1d">21</text>
                  <rect x="219" y="92" width="130" height="26" rx="6" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.5" />
                  <text x="284" y="110" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#991b1b">＋ 27 ➔ Σύνολο 48</text>

                  <rect x="405" y="34" width="175" height="72" rx="12" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="492.5" y="58" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Λευκές ＋ Κόκκ. ＝ 105</text>
                  <text x="492.5" y="78" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">2Μ ＝ 105 － 63 ＝ 42</text>
                  <text x="492.5" y="98" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Μ ＝ 21 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Έστω <strong>Μ</strong> οι μαύρες μάρκες. Λευκές ＝ Μ ＋ 36 και Κόκκινες ＝ Μ ＋ 27.</div>
                <div>• Λευκές ＋ Κόκκινες ＝ (Μ ＋ 36) ＋ (Μ ＋ 27) ＝ 2Μ ＋ 63 ＝ 105 ➔ 2Μ ＝ 42 ➔ <strong>Μαύρες ＝ 21</strong>.</div>
                <div className="text-emerald-700 font-bold text-sm">Λευκές ＝ 21 ＋ 36 ＝ 57, Μαύρες ＝ 21, Κόκκινες ＝ 21 ＋ 27 ＝ 48.</div>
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
                In the figure below, BC ＝ 14 cm, AB ＝ AE, and BD ＝ CD ＝ ED. The perimeter of ABDE is 84 cm, the perimeter of BDE is 80 cm, and the perimeter of ABE is 64 cm. What are the perimeters of BCDE and BCD, and the side lengths of ABE?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 430 250" className="w-full h-auto max-w-[380px] mx-auto block select-none font-sans" role="img" aria-label="Diagram with vertices A, B, C, D, E">
                  <polygon points="100,175 205,45 372,108 310,175 205,222" fill="#eff6ff" fillOpacity="0.65" stroke="#1e293b" strokeWidth="2.4" strokeLinejoin="round" />
                  <line x1="100" y1="175" x2="310" y2="175" stroke="#1e293b" strokeWidth="2.4" />
                  <line x1="205" y1="45" x2="310" y2="175" stroke="#1e293b" strokeWidth="2.4" />
                  <circle cx="205" cy="45" r="4" fill="#0f172a" />
                  <text x="208" y="34" fontSize="14" fontWeight="black" fill="#0f172a">D</text>
                  <circle cx="372" cy="108" r="4" fill="#0f172a" />
                  <text x="382" y="106" fontSize="14" fontWeight="black" fill="#0f172a">C</text>
                  <circle cx="310" cy="175" r="4" fill="#0f172a" />
                  <text x="312" y="196" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">B</text>
                  <circle cx="205" cy="222" r="4" fill="#0f172a" />
                  <text x="218" y="232" fontSize="14" fontWeight="black" fill="#0f172a">A</text>
                  <circle cx="100" cy="175" r="4" fill="#0f172a" />
                  <text x="84" y="172" fontSize="14" fontWeight="black" fill="#0f172a">E</text>
                  <text x="355" y="155" fontSize="12" fontWeight="bold" fill="#1d4ed8">BC＝14 cm</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Στο διπλανό σχήμα δίνονται: ΒΓ ＝ 14 cm, ΑΒ ＝ ΑΕ και ΒΔ ＝ ΓΔ ＝ ΕΔ. Η περίμετρος του ΑΒΔΕ είναι 84 cm, του ΒΔΕ είναι 80 cm και του ΑΒΕ είναι 64 cm. Ποια είναι η περίμετρος του ΒΓΔΕ, η περίμετρος του ΒΓΔ και το μήκος καθεμίας από τις πλευρές του ΑΒΕ;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 430 250" className="w-full h-auto max-w-[380px] mx-auto block select-none font-sans" role="img" aria-label="Σχήμα με κορυφές Α, Β, Γ, Δ, Ε">
                  <polygon points="100,175 205,45 372,108 310,175 205,222" fill="#eff6ff" fillOpacity="0.65" stroke="#1e293b" strokeWidth="2.4" strokeLinejoin="round" />
                  <line x1="100" y1="175" x2="310" y2="175" stroke="#1e293b" strokeWidth="2.4" />
                  <line x1="205" y1="45" x2="310" y2="175" stroke="#1e293b" strokeWidth="2.4" />
                  <circle cx="205" cy="45" r="4" fill="#0f172a" />
                  <text x="208" y="34" fontSize="14" fontWeight="black" fill="#0f172a">Δ</text>
                  <circle cx="372" cy="108" r="4" fill="#0f172a" />
                  <text x="382" y="106" fontSize="14" fontWeight="black" fill="#0f172a">Γ</text>
                  <circle cx="310" cy="175" r="4" fill="#0f172a" />
                  <text x="312" y="196" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">Β</text>
                  <circle cx="205" cy="222" r="4" fill="#0f172a" />
                  <text x="218" y="232" fontSize="14" fontWeight="black" fill="#0f172a">Α</text>
                  <circle cx="100" cy="175" r="4" fill="#0f172a" />
                  <text x="84" y="172" fontSize="14" fontWeight="black" fill="#0f172a">Ε</text>
                  <text x="355" y="155" fontSize="12" fontWeight="bold" fill="#1d4ed8">ΒΓ＝14 cm</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                'Perim(BCDE)=94 cm, Perim(BCD)=64 cm, ABE: 17, 17, 30 cm',
                'Perim(BCDE)=90 cm, Perim(BCD)=60 cm, ABE: 16, 16, 32 cm',
                'Perim(BCDE)=98 cm, Perim(BCD)=68 cm, ABE: 18, 18, 28 cm',
                'Perim(BCDE)=88 cm, Perim(BCD)=62 cm, ABE: 17, 17, 26 cm'
              ]
            : [
                'Περ.(ΒΓΔΕ)=94 cm, Περ.(ΒΓΔ)=64 cm, ΑΒΕ: 17, 17, 30 cm',
                'Περ.(ΒΓΔΕ)=90 cm, Περ.(ΒΓΔ)=60 cm, ΑΒΕ: 16, 16, 32 cm',
                'Περ.(ΒΓΔΕ)=98 cm, Περ.(ΒΓΔ)=68 cm, ΑΒΕ: 18, 18, 28 cm',
                'Περ.(ΒΓΔΕ)=88 cm, Περ.(ΒΓΔ)=62 cm, ΑΒΕ: 17, 17, 26 cm'
              ],
          correct: isEn
            ? 'Perim(BCDE)=94 cm, Perim(BCD)=64 cm, ABE: 17, 17, 30 cm'
            : 'Περ.(ΒΓΔΕ)=94 cm, Περ.(ΒΓΔ)=64 cm, ΑΒΕ: 17, 17, 30 cm',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 215" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Solved sides: AB=AE=17 cm, BD=CD=ED=25 cm, BE=30 cm, BC=14 cm">
                  <polygon points="55,155 145,42 285,96 235,155 145,196" fill="#dcfce7" fillOpacity="0.6" stroke="#15803d" strokeWidth="2.2" strokeLinejoin="round" />
                  <line x1="55" y1="155" x2="235" y2="155" stroke="#1d4ed8" strokeWidth="2.2" />
                  <line x1="145" y1="42" x2="235" y2="155" stroke="#1e293b" strokeWidth="2" />

                  <text x="145" y="32" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>
                  <text x="296" y="96" fontSize="12.5" fontWeight="black" fill="#0f172a">C</text>
                  <text x="238" y="172" fontSize="12.5" fontWeight="black" fill="#0f172a">B</text>
                  <text x="145" y="211" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>
                  <text x="42" y="158" fontSize="12.5" fontWeight="black" fill="#0f172a">E</text>

                  <text x="86" y="94" fontSize="11" fontWeight="bold" fill="#b45309">25</text>
                  <text x="218" y="62" fontSize="11" fontWeight="bold" fill="#b45309">25</text>
                  <text x="176" y="106" fontSize="11" fontWeight="bold" fill="#b45309">25</text>
                  <text x="145" y="149" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">30 cm</text>
                  <text x="90" y="186" fontSize="11" fontWeight="bold" fill="#15803d">17</text>
                  <text x="195" y="186" fontSize="11" fontWeight="bold" fill="#15803d">17</text>
                  <text x="272" y="136" fontSize="11" fontWeight="bold" fill="#1d4ed8">14</text>

                  <rect x="320" y="28" width="255" height="162" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="447.5" y="54" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">BE ＝ 30 cm • AB ＝ AE ＝ 17 cm</text>
                  <text x="447.5" y="80" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#b45309">BD ＝ CD ＝ ED ＝ 25 cm</text>
                  <text x="447.5" y="112" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Perim(BCDE) ＝ 14＋25＋25＋30 ＝ 94 cm</text>
                  <text x="447.5" y="138" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Perim(BCD) ＝ 14＋25＋25 ＝ 64 cm</text>
                  <text x="447.5" y="164" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">ABE sides: 17 cm, 17 cm, 30 cm</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Let AB ＝ AE ＝ a, BD ＝ CD ＝ ED ＝ d, and BE ＝ x.</div>
                <div>• 2a ＋ x ＝ 64 and 2d ＋ x ＝ 80. Adding gives 2(a ＋ d) ＝ 84 ➔ a ＋ d ＝ 42, and 2x ＝ 60 ➔ <strong>x ＝ 30 cm</strong>.</div>
                <div>• Then 2a ＝ 34 ➔ <strong>a ＝ 17 cm</strong> and 2d ＝ 50 ➔ <strong>d ＝ 25 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Perim(BCDE) ＝ 14 ＋ 25 ＋ 25 ＋ 30 ＝ 94 cm, Perim(BCD) ＝ 14 ＋ 25 ＋ 25 ＝ 64 cm, ABE sides: 17, 17, 30 cm.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 215" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Υπολογισμένες πλευρές: ΑΒ=ΑΕ=17 cm, ΒΔ=ΓΔ=ΕΔ=25 cm, ΒΕ=30 cm, ΒΓ=14 cm">
                  <polygon points="55,155 145,42 285,96 235,155 145,196" fill="#dcfce7" fillOpacity="0.6" stroke="#15803d" strokeWidth="2.2" strokeLinejoin="round" />
                  <line x1="55" y1="155" x2="235" y2="155" stroke="#1d4ed8" strokeWidth="2.2" />
                  <line x1="145" y1="42" x2="235" y2="155" stroke="#1e293b" strokeWidth="2" />

                  <text x="145" y="32" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>
                  <text x="296" y="96" fontSize="12.5" fontWeight="black" fill="#0f172a">Γ</text>
                  <text x="238" y="172" fontSize="12.5" fontWeight="black" fill="#0f172a">Β</text>
                  <text x="145" y="211" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>
                  <text x="42" y="158" fontSize="12.5" fontWeight="black" fill="#0f172a">Ε</text>

                  <text x="86" y="94" fontSize="11" fontWeight="bold" fill="#b45309">25</text>
                  <text x="218" y="62" fontSize="11" fontWeight="bold" fill="#b45309">25</text>
                  <text x="176" y="106" fontSize="11" fontWeight="bold" fill="#b45309">25</text>
                  <text x="145" y="149" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">30 cm</text>
                  <text x="90" y="186" fontSize="11" fontWeight="bold" fill="#15803d">17</text>
                  <text x="195" y="186" fontSize="11" fontWeight="bold" fill="#15803d">17</text>
                  <text x="272" y="136" fontSize="11" fontWeight="bold" fill="#1d4ed8">14</text>

                  <rect x="320" y="28" width="255" height="162" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="447.5" y="54" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">ΒΕ ＝ 30 cm • ΑΒ ＝ ΑΕ ＝ 17 cm</text>
                  <text x="447.5" y="80" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#b45309">ΒΔ ＝ ΓΔ ＝ ΕΔ ＝ 25 cm</text>
                  <text x="447.5" y="112" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Περ.(ΒΓΔΕ) ＝ 14＋25＋25＋30 ＝ 94 cm</text>
                  <text x="447.5" y="138" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Περ.(ΒΓΔ) ＝ 14＋25＋25 ＝ 64 cm</text>
                  <text x="447.5" y="164" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Πλευρές ΑΒΕ: 17 cm, 17 cm, 30 cm</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Έστω ΑΒ ＝ ΑΕ ＝ α, ΒΔ ＝ ΓΔ ＝ ΕΔ ＝ δ και ΒΕ ＝ χ.</div>
                <div>• 2α ＋ χ ＝ 64 και 2δ ＋ χ ＝ 80. Από την περίμετρο ΑΒΔΕ (84 cm) έχουμε 2α ＋ 2δ ＝ 84 ➔ α ＋ δ ＝ 42 και 2χ ＝ 60 ➔ <strong>χ ＝ 30 cm</strong>.</div>
                <div>• Άρα 2α ＝ 34 ➔ <strong>α ＝ 17 cm</strong> και 2δ ＝ 50 ➔ <strong>δ ＝ 25 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Περ.(ΒΓΔΕ) ＝ 14 ＋ 25 ＋ 25 ＋ 30 ＝ 94 cm, Περ.(ΒΓΔ) ＝ 14 ＋ 25 ＋ 25 ＝ 64 cm, πλευρές ΑΒΕ: 17, 17, 30 cm.</div>
              </div>
            </div>
          )
        },
        {
          key: 'L1-Q3',
          numberLabel: 3,
          group: isEn ? LEVELS[0].badgeEn : LEVELS[0].badgeEl,
          prompt: isEn
            ? 'Ani, Clara, Dani, Emma, Fede, and Mara sit in a row of 6 seats at the cinema. Ani and Mara sit next to each other with Mara to the right of Ani, and Fede sits at one of the two ends of the row. In how many different ways can they choose their seats?'
            : 'Η Άνι, η Κλάρα, ο Ντάνι, η Έμα, ο Φέντε και η Μάρα κάθονται σε μια σειρά με 6 θέσεις. Η Άνι και η Μάρα κάθονται η μία δίπλα στην άλλη, με τη Μάρα στα δεξιά της Άνι, και ο Φέντε κάθεται σε μία άκρη της σειράς. Με πόσους διαφορετικούς τρόπους μπορούν να καθίσουν;',
          options: isEn
            ? ['24 ways', '36 ways', '48 ways', '72 ways']
            : ['24 τρόποι', '36 τρόποι', '48 τρόποι', '72 τρόποι'],
          correct: isEn ? '48 ways' : '48 τρόποι',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="6 cinema seats diagram: Fede at end (2 choices), pair [Ani, Mara] (4 positions), remaining 3 friends (6 ways) = 48 ways">
                  <rect x="30" y="20" width="76" height="44" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
                  <text x="68" y="46" fontSize="12" fontWeight="black" textAnchor="middle" fill="#92400e">Fede</text>

                  <rect x="116" y="20" width="154" height="44" rx="8" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
                  <text x="193" y="46" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1e3a8a">[Ani | Mara]</text>

                  {[0, 1, 2].map((i) => (
                    <g key={i}>
                      <rect x={280 + i * 76} y="20" width="68" height="44" rx="8" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.8" />
                      <text x={314 + i * 76} y="46" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#334155">Seat {i + 4}</text>
                    </g>
                  ))}

                  <rect x="30" y="82" width="170" height="36" rx="9" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
                  <text x="115" y="104" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Ends: 2 choices</text>

                  <rect x="212" y="82" width="175" height="36" rx="9" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.5" />
                  <text x="299.5" y="104" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">[Ani, Mara]: 4 spots</text>

                  <rect x="399" y="82" width="171" height="36" rx="9" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="484.5" y="104" fontSize="12" fontWeight="black" textAnchor="middle" fill="#15803d">2 × 4 × 6 ＝ 48 ways</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Fede has <strong>2</strong> choices (seat 1 or seat 6).</div>
                <div>• The pair [Ani, Mara] has <strong>4</strong> adjacent positions among the remaining 5 seats.</div>
                <div>• The other 3 friends arrange in 3! ＝ <strong>6</strong> ways.</div>
                <div className="text-emerald-700 font-bold">Total: 2 × 4 × 6 ＝ 48 ways.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Διάγραμμα 6 θέσεων: Φέντε στα άκρα (2 επιλογές), ζεύγος [Άνι, Μάρα] (4 θέσεις), υπόλοιποι 3 φίλοι (6 τρόποι) = 48 τρόποι">
                  <rect x="30" y="20" width="76" height="44" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
                  <text x="68" y="46" fontSize="12" fontWeight="black" textAnchor="middle" fill="#92400e">Φέντε</text>

                  <rect x="116" y="20" width="154" height="44" rx="8" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
                  <text x="193" y="46" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1e3a8a">[Άνι | Μάρα]</text>

                  {[0, 1, 2].map((i) => (
                    <g key={i}>
                      <rect x={280 + i * 76} y="20" width="68" height="44" rx="8" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.8" />
                      <text x={314 + i * 76} y="46" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#334155">Θέση {i + 4}</text>
                    </g>
                  ))}

                  <rect x="30" y="82" width="170" height="36" rx="9" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
                  <text x="115" y="104" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Άκρα: 2 επιλογές</text>

                  <rect x="212" y="82" width="175" height="36" rx="9" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.5" />
                  <text x="299.5" y="104" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">[Άνι, Μάρα]: 4 θέσεις</text>

                  <rect x="399" y="82" width="171" height="36" rx="9" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="484.5" y="104" fontSize="12" fontWeight="black" textAnchor="middle" fill="#15803d">2 × 4 × 6 ＝ 48 τρόποι</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Ο Φέντε έχει <strong>2</strong> επιλογές (1η ή 6η θέση).</div>
                <div>• Το ζευγάρι [Άνι, Μάρα] έχει <strong>4</strong> ζεύγη γειτονικών θέσεων στις υπόλοιπες 5 θέσεις.</div>
                <div>• Οι άλλοι 3 φίλοι τοποθετούνται στις υπόλοιπες 3 θέσεις με 3! ＝ <strong>6</strong> τρόπους.</div>
                <div className="text-emerald-700 font-bold">Σύνολο: 2 × 4 × 6 ＝ 48 τρόποι.</div>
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
            ? 'Jazz, Luli, and Sofi collect stickers. Sofi has 19 more stickers than Jazz, and Luli has 27 fewer stickers than Jazz and Sofi combined. All three together have 151 stickers. How many stickers does each one have (Jazz, Luli, Sofi)?'
            : 'Η Τζαζ, η Λούλι και η Σόφι συλλέγουν αυτοκόλλητα. Η Σόφι έχει 19 περισσότερα από την Τζαζ και η Λούλι έχει 27 λιγότερα από όσα έχουν μαζί η Τζαζ και η Σόφι. Και οι τρεις μαζί έχουν 151 αυτοκόλλητα. Πόσα έχει καθεμία (Τζαζ, Λούλι, Σόφι);',
          options: isEn
            ? [
                'Jazz: 35, Luli: 62, Sofi: 54',
                'Jazz: 38, Luli: 65, Sofi: 57',
                'Jazz: 32, Luli: 56, Sofi: 51',
                'Jazz: 40, Luli: 72, Sofi: 59'
              ]
            : [
                'Τζαζ: 35, Λούλι: 62, Σόφι: 54',
                'Τζαζ: 38, Λούλι: 65, Σόφι: 57',
                'Τζαζ: 32, Λούλι: 56, Σόφι: 51',
                'Τζαζ: 40, Λούλι: 72, Σόφι: 59'
              ],
          correct: isEn ? 'Jazz: 35, Luli: 62, Sofi: 54' : 'Τζαζ: 35, Λούλι: 62, Σόφι: 54',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 150" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Sticker bar chart: Jazz = 35, Sofi = 54, Luli = 62, total = 151">
                  <text x="75" y="34" fontSize="12" fontWeight="bold" textAnchor="end" fill="#0f172a">Jazz:</text>
                  <rect x="85" y="16" width="110" height="26" rx="6" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.8" />
                  <text x="140" y="34" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1e3a8a">j ＝ 35</text>

                  <text x="75" y="72" fontSize="12" fontWeight="bold" textAnchor="end" fill="#0f172a">Sofi:</text>
                  <rect x="85" y="54" width="170" height="26" rx="6" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
                  <text x="170" y="72" fontSize="12" fontWeight="black" textAnchor="middle" fill="#92400e">j ＋ 19 ＝ 54</text>

                  <text x="75" y="110" fontSize="12" fontWeight="bold" textAnchor="end" fill="#0f172a">Luli:</text>
                  <rect x="85" y="92" width="195" height="26" rx="6" fill="#fce7f3" stroke="#db2777" strokeWidth="1.8" />
                  <text x="182.5" y="110" fontSize="12" fontWeight="black" textAnchor="middle" fill="#831843">2j － 8 ＝ 62</text>

                  <rect x="330" y="32" width="245" height="72" rx="12" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="452.5" y="56" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">4j ＋ 11 ＝ 151 ➔ 4j ＝ 140</text>
                  <text x="452.5" y="84" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">35 ＋ 62 ＋ 54 ＝ 151 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Let Jazz ＝ j. Sofi ＝ j ＋ 19, and Luli ＝ (j ＋ j ＋ 19) － 27 ＝ 2j － 8.</div>
                <div>• Total: j ＋ (j ＋ 19) ＋ (2j － 8) ＝ 4j ＋ 11 ＝ 151 ➔ 4j ＝ 140 ➔ <strong>j ＝ 35</strong>.</div>
                <div className="text-emerald-700 font-bold">Jazz ＝ 35, Luli ＝ 62, Sofi ＝ 54.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 150" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Ραβδόγραμμα αυτοκόλλητων: Τζαζ = 35, Σόφι = 54, Λούλι = 62, σύνολο = 151">
                  <text x="75" y="34" fontSize="12" fontWeight="bold" textAnchor="end" fill="#0f172a">Τζαζ:</text>
                  <rect x="85" y="16" width="110" height="26" rx="6" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.8" />
                  <text x="140" y="34" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1e3a8a">τ ＝ 35</text>

                  <text x="75" y="72" fontSize="12" fontWeight="bold" textAnchor="end" fill="#0f172a">Σόφι:</text>
                  <rect x="85" y="54" width="170" height="26" rx="6" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
                  <text x="170" y="72" fontSize="12" fontWeight="black" textAnchor="middle" fill="#92400e">τ ＋ 19 ＝ 54</text>

                  <text x="75" y="110" fontSize="12" fontWeight="bold" textAnchor="end" fill="#0f172a">Λούλι:</text>
                  <rect x="85" y="92" width="195" height="26" rx="6" fill="#fce7f3" stroke="#db2777" strokeWidth="1.8" />
                  <text x="182.5" y="110" fontSize="12" fontWeight="black" textAnchor="middle" fill="#831843">2τ － 8 ＝ 62</text>

                  <rect x="330" y="32" width="245" height="72" rx="12" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="452.5" y="56" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">4τ ＋ 11 ＝ 151 ➔ 4τ ＝ 140</text>
                  <text x="452.5" y="84" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">35 ＋ 62 ＋ 54 ＝ 151 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Έστω Τζαζ ＝ τ. Σόφι ＝ τ ＋ 19 και Λούλι ＝ (τ ＋ τ ＋ 19) － 27 ＝ 2τ － 8.</div>
                <div>• Άθροισμα: τ ＋ (τ ＋ 19) ＋ (2τ － 8) ＝ 4τ ＋ 11 ＝ 151 ➔ 4τ ＝ 140 ➔ <strong>τ ＝ 35</strong>.</div>
                <div className="text-emerald-700 font-bold">Τζαζ ＝ 35, Λούλι ＝ 62, Σόφι ＝ 54.</div>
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
                In the figure, AD ＝ CE, CD ＝ BE, AFBE is a rectangle, AC ＝ BC ＝ 25 cm, perimeter of ABC is 80 cm, CD ＝ <Frac num="4" den="5" /> of AB, and AE ＝ <Frac num="3" den="5" /> of AB. What is the area of rectangle AFBE and the area of triangle BCE?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 400 265" className="w-full h-auto max-w-[360px] mx-auto block select-none font-sans" role="img" aria-label="Geometric figure with rectangle AFBE, diagonal AB, extension EC to C, and triangle ACD">
                  <polygon points="130,42 345,95 345,230 130,230 68,212" fill="#eff6ff" fillOpacity="0.6" />
                  <polyline points="130,230 130,42 345,95 345,230 130,230" fill="none" stroke="#1e293b" strokeWidth="2.3" strokeLinejoin="round" />
                  <polyline points="130,42 68,212 130,230" fill="none" stroke="#1e293b" strokeWidth="2.3" strokeLinejoin="round" />
                  <line x1="130" y1="95" x2="345" y2="95" stroke="#1e293b" strokeWidth="2.3" />
                  <line x1="130" y1="230" x2="345" y2="95" stroke="#1e293b" strokeWidth="2.3" />

                  <circle cx="130" cy="42" r="4" fill="#0f172a" />
                  <text x="130" y="30" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>

                  <circle cx="130" cy="95" r="4" fill="#0f172a" />
                  <text x="142" y="88" fontSize="14" fontWeight="black" fill="#0f172a">E</text>

                  <circle cx="345" cy="95" r="4" fill="#0f172a" />
                  <text x="356" y="92" fontSize="14" fontWeight="black" fill="#0f172a">B</text>

                  <circle cx="68" cy="212" r="4" fill="#0f172a" />
                  <text x="52" y="216" fontSize="14" fontWeight="black" fill="#0f172a">D</text>

                  <circle cx="130" cy="230" r="4" fill="#0f172a" />
                  <text x="136" y="250" fontSize="14" fontWeight="black" fill="#0f172a">A</text>

                  <circle cx="345" cy="230" r="4" fill="#0f172a" />
                  <text x="345" y="250" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">F</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Στο σχήμα δίνονται: ΑΔ ＝ ΓΕ, ΓΔ ＝ ΒΕ, το ΑΦΒΕ είναι ορθογώνιο, ΑΓ ＝ ΒΓ ＝ 25 cm, η περίμετρος του ΑΒΓ είναι 80 cm, ΓΔ ＝ <Frac num="4" den="5" /> του ΑΒ και ΑΕ ＝ <Frac num="3" den="5" /> του ΑΒ. Ποιο είναι το εμβαδόν του ορθογωνίου ΑΦΒΕ και το εμβαδόν του τριγώνου ΒΓΕ;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 400 265" className="w-full h-auto max-w-[360px] mx-auto block select-none font-sans" role="img" aria-label="Γεωμετρικό σχήμα με ορθογώνιο ΑΦΒΕ, διαγώνιο ΑΒ, προέκταση ΕΓ και τρίγωνο ΑΓΔ">
                  <polygon points="130,42 345,95 345,230 130,230 68,212" fill="#eff6ff" fillOpacity="0.6" />
                  <polyline points="130,230 130,42 345,95 345,230 130,230" fill="none" stroke="#1e293b" strokeWidth="2.3" strokeLinejoin="round" />
                  <polyline points="130,42 68,212 130,230" fill="none" stroke="#1e293b" strokeWidth="2.3" strokeLinejoin="round" />
                  <line x1="130" y1="95" x2="345" y2="95" stroke="#1e293b" strokeWidth="2.3" />
                  <line x1="130" y1="230" x2="345" y2="95" stroke="#1e293b" strokeWidth="2.3" />

                  <circle cx="130" cy="42" r="4" fill="#0f172a" />
                  <text x="130" y="30" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>

                  <circle cx="130" cy="95" r="4" fill="#0f172a" />
                  <text x="142" y="88" fontSize="14" fontWeight="black" fill="#0f172a">Ε</text>

                  <circle cx="345" cy="95" r="4" fill="#0f172a" />
                  <text x="356" y="92" fontSize="14" fontWeight="black" fill="#0f172a">Β</text>

                  <circle cx="68" cy="212" r="4" fill="#0f172a" />
                  <text x="52" y="216" fontSize="14" fontWeight="black" fill="#0f172a">Δ</text>

                  <circle cx="130" cy="230" r="4" fill="#0f172a" />
                  <text x="136" y="250" fontSize="14" fontWeight="black" fill="#0f172a">Α</text>

                  <circle cx="345" cy="230" r="4" fill="#0f172a" />
                  <text x="345" y="250" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">Φ</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                'Area(AFBE)＝432 cm², Area(BCE)＝84 cm²',
                'Area(AFBE)＝480 cm², Area(BCE)＝96 cm²',
                'Area(AFBE)＝360 cm², Area(BCE)＝72 cm²',
                'Area(AFBE)＝500 cm², Area(BCE)＝84 cm²'
              ]
            : [
                'Εμβ.(ΑΦΒΕ)＝432 cm², Εμβ.(ΒΓΕ)＝84 cm²',
                'Εμβ.(ΑΦΒΕ)＝480 cm², Εμβ.(ΒΓΕ)＝96 cm²',
                'Εμβ.(ΑΦΒΕ)＝360 cm², Εμβ.(ΒΓΕ)＝72 cm²',
                'Εμβ.(ΑΦΒΕ)＝500 cm², Εμβ.(ΒΓΕ)＝84 cm²'
              ],
          correct: isEn
            ? 'Area(AFBE)＝432 cm², Area(BCE)＝84 cm²'
            : 'Εμβ.(ΑΦΒΕ)＝432 cm², Εμβ.(ΒΓΕ)＝84 cm²',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 225" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Solved areas: rectangle AFBE = 24 x 18 = 432 cm², right triangle BCE = (7 x 24)/2 = 84 cm²">
                  <rect x="95" y="75" width="180" height="120" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
                  <polygon points="95,30 275,75 95,75" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
                  <line x1="95" y1="195" x2="275" y2="75" stroke="#1e293b" strokeWidth="1.8" />

                  <text x="95" y="21" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>
                  <text x="82" y="79" fontSize="12" fontWeight="black" fill="#0f172a">E</text>
                  <text x="284" y="79" fontSize="12" fontWeight="black" fill="#0f172a">B</text>
                  <text x="95" y="212" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>
                  <text x="275" y="212" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">F</text>

                  <text x="78" y="56" fontSize="11" fontWeight="black" fill="#b45309">7</text>
                  <text x="74" y="140" fontSize="11.5" fontWeight="bold" fill="#1d4ed8">18</text>
                  <text x="185" y="91" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1e3a8a">24 cm</text>
                  <text x="185" y="148" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">432 cm²</text>
                  <text x="145" y="66" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#92400e">84 cm²</text>

                  <rect x="315" y="28" width="260" height="168" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="445" y="56" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">AB ＝ 80 － 25 － 25 ＝ 30 cm</text>
                  <text x="445" y="82" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">AE ＝ 18 cm • BE ＝ 24 cm</text>
                  <text x="445" y="114" fontSize="13" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Area(AFBE) ＝ 24 × 18 ＝ 432 cm²</text>
                  <text x="445" y="144" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Area(BCE) ＝ (7 × 24) : 2 ＝ 84 cm²</text>
                  <text x="445" y="170" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#475569">(since CE ＝ AC － AE ＝ 25 － 18 ＝ 7 cm)</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• AB ＝ 80 － 25 － 25 ＝ <strong>30 cm</strong>.</div>
                <div>• AE ＝ <Frac num="3" den="5" /> × 30 ＝ <strong>18 cm</strong>, CD ＝ BE ＝ <Frac num="4" den="5" /> × 30 ＝ <strong>24 cm</strong>.</div>
                <div>• Rectangle AFBE area: 24 × 18 ＝ <strong>432 cm²</strong>; EC ＝ 25 － 18 ＝ 7 cm ➔ Area(BCE) ＝ (7 × 24) : 2 ＝ <strong>84 cm²</strong>.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 225" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Υπολογισμένα εμβαδά: ορθογώνιο ΑΦΒΕ = 24 x 18 = 432 cm², ορθογώνιο τρίγωνο ΒΓΕ = (7 x 24)/2 = 84 cm²">
                  <rect x="95" y="75" width="180" height="120" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
                  <polygon points="95,30 275,75 95,75" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
                  <line x1="95" y1="195" x2="275" y2="75" stroke="#1e293b" strokeWidth="1.8" />

                  <text x="95" y="21" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>
                  <text x="82" y="79" fontSize="12" fontWeight="black" fill="#0f172a">Ε</text>
                  <text x="284" y="79" fontSize="12" fontWeight="black" fill="#0f172a">Β</text>
                  <text x="95" y="212" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>
                  <text x="275" y="212" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">Φ</text>

                  <text x="78" y="56" fontSize="11" fontWeight="black" fill="#b45309">7</text>
                  <text x="74" y="140" fontSize="11.5" fontWeight="bold" fill="#1d4ed8">18</text>
                  <text x="185" y="91" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1e3a8a">24 cm</text>
                  <text x="185" y="148" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">432 cm²</text>
                  <text x="145" y="66" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#92400e">84 cm²</text>

                  <rect x="315" y="28" width="260" height="168" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="445" y="56" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">ΑΒ ＝ 80 － 25 － 25 ＝ 30 cm</text>
                  <text x="445" y="82" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">ΑΕ ＝ 18 cm • ΒΕ ＝ 24 cm</text>
                  <text x="445" y="114" fontSize="13" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Εμβ.(ΑΦΒΕ) ＝ 24 × 18 ＝ 432 cm²</text>
                  <text x="445" y="144" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Εμβ.(ΒΓΕ) ＝ (7 × 24) : 2 ＝ 84 cm²</text>
                  <text x="445" y="170" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#475569">(αφού ΓΕ ＝ ΑΓ － ΑΕ ＝ 25 － 18 ＝ 7 cm)</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• ΑΒ ＝ 80 － 25 － 25 ＝ <strong>30 cm</strong>.</div>
                <div>• ΑΕ ＝ <Frac num="3" den="5" /> × 30 ＝ <strong>18 cm</strong> και ΓΔ ＝ ΒΕ ＝ <Frac num="4" den="5" /> × 30 ＝ <strong>24 cm</strong>.</div>
                <div>• Εμβαδόν ΑΦΒΕ: 24 × 18 ＝ <strong>432 cm²</strong>· ΓΕ ＝ 25 － 18 ＝ 7 cm ➔ Εμβαδόν ΒΓΕ ＝ (7 × 24) : 2 ＝ <strong>84 cm²</strong>.</div>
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
                Joaquín wants to place 4 red counters and 4 green counters in the 2×4 grid below (one per square) so that each row contains at least one counter of each color. In how many ways can he do this?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 280 120" className="w-full h-auto max-w-[240px] mx-auto block select-none" role="img" aria-label="2 by 4 grid">
                  {[0, 1].map((r) =>
                    [0, 1, 2, 3].map((c) => (
                      <rect
                        key={`${r}-${c}`}
                        x={40 + c * 50}
                        y={15 + r * 45}
                        width="50"
                        height="45"
                        fill="#ffffff"
                        stroke="#1e293b"
                        strokeWidth="2"
                      />
                    ))
                  )}
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Ο Χοακί θέλει να τοποθετήσει 4 κόκκινες μάρκες και 4 πράσινες μάρκες στον πίνακα 2×4 (μία σε κάθε τετράγωνο), έτσι ώστε σε κάθε σειρά να υπάρχει τουλάχιστον μία μάρκα από κάθε χρώμα. Με πόσους τρόπους μπορεί να το κάνει;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 280 120" className="w-full h-auto max-w-[240px] mx-auto block select-none" role="img" aria-label="Πίνακας 2 επί 4">
                  {[0, 1].map((r) =>
                    [0, 1, 2, 3].map((c) => (
                      <rect
                        key={`${r}-${c}`}
                        x={40 + c * 50}
                        y={15 + r * 45}
                        width="50"
                        height="45"
                        fill="#ffffff"
                        stroke="#1e293b"
                        strokeWidth="2"
                      />
                    ))
                  )}
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? ['62 ways', '66 ways', '68 ways', '70 ways']
            : ['62 τρόποι', '66 τρόποι', '68 τρόποι', '70 τρόποι'],
          correct: isEn ? '66 ways' : '66 τρόποι',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 140" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Valid 2x4 grid example and subtraction of 4 invalid monochrome-row arrangements: 70 - 4 = 66 ways">
                  {[0, 1].map((r) =>
                    [0, 1, 2, 3].map((c) => {
                      const isRed = (r === 0 && c < 2) || (r === 1 && c >= 2);
                      return (
                        <g key={`${r}-${c}`}>
                          <rect x={35 + c * 46} y={24 + r * 42} width="46" height="42" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
                          <circle cx={58 + c * 46} cy={45 + r * 42} r="13" fill={isRed ? '#ef4444' : '#22c55e'} />
                        </g>
                      );
                    })
                  )}
                  <text x="127" y="124" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#475569">Sample valid arrangement</text>

                  <rect x="245" y="18" width="330" height="104" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="410" y="44" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Total combinations (8 choose 4) ＝ 70</text>
                  <text x="410" y="68" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#dc2626">Invalid monochrome rows: － 4 cases</text>
                  <text x="410" y="100" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">Valid ways ＝ 70 － 4 ＝ 66 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Total ways to choose 4 of 8 squares for red counters: (8×7×6×5) : (4×3×2×1) ＝ <strong>70</strong>.</div>
                <div>• Exclude the 4 cases where one row has 4 identical counters (4 red or 4 green in top/bottom row).</div>
                <div className="text-emerald-700 font-bold">Valid ways: 70 － 4 ＝ 66.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 140" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Ενδεικτική έγκυρη τοποθέτηση στον πίνακα 2x4 και αφαίρεση των 4 μονόχρωμων σειρών: 70 - 4 = 66 τρόποι">
                  {[0, 1].map((r) =>
                    [0, 1, 2, 3].map((c) => {
                      const isRed = (r === 0 && c < 2) || (r === 1 && c >= 2);
                      return (
                        <g key={`${r}-${c}`}>
                          <rect x={35 + c * 46} y={24 + r * 42} width="46" height="42" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
                          <circle cx={58 + c * 46} cy={45 + r * 42} r="13" fill={isRed ? '#ef4444' : '#22c55e'} />
                        </g>
                      );
                    })
                  )}
                  <text x="127" y="124" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#475569">Ενδεικτική έγκυρη τοποθέτηση</text>

                  <rect x="245" y="18" width="330" height="104" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="410" y="44" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Συνολικοί συνδυασμοί (4 από 8) ＝ 70</text>
                  <text x="410" y="68" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#dc2626">Άκυρες μονόχρωμες σειρές: － 4</text>
                  <text x="410" y="100" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">Έγκυροι τρόποι ＝ 70 － 4 ＝ 66 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Συνολικοί τρόποι επιλογής 4 από τα 8 τετράγωνα για τις κόκκινες μάρκες: (8×7×6×5) : (4×3×2×1) ＝ <strong>70</strong>.</div>
                <div>• Αφαιρούμε τις 4 περιπτώσεις όπου μία σειρά έχει και τις 4 μάρκες του ίδιου χρώματος.</div>
                <div className="text-emerald-700 font-bold">Έγκυροι τρόποι: 70 － 4 ＝ 66.</div>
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
          prompt: isEn ? (
            <span>
              Luna has a box of coins. She gives <Frac num="1" den="10" /> of the coins to her younger sister, then takes <Frac num="1" den="3" /> of the remaining coins for a friend. Now 792 coins remain in the box. How many coins did she give to her sister and to her friend?
            </span>
          ) : (
            <span>
              Η Λούνα έχει ένα κουτί με νομίσματα. Χαρίζει το <Frac num="1" den="10" /> των νομισμάτων στη μικρή της αδερφή και έπειτα παίρνει το <Frac num="1" den="3" /> των υπολοίπων για μια φίλη της. Τώρα απομένουν 792 νομίσματα. Πόσα χάρισε στη μικρή της αδερφή και πόσα στη φίλη της;
            </span>
          ),
          options: isEn
            ? [
                'Sister: 132, Friend: 396',
                'Sister: 120, Friend: 360',
                'Sister: 144, Friend: 432',
                'Sister: 110, Friend: 330'
              ]
            : [
                'Αδερφή: 132, Φίλη: 396',
                'Αδερφή: 120, Φίλη: 360',
                'Αδερφή: 144, Φίλη: 432',
                'Αδερφή: 110, Φίλη: 330'
              ],
          correct: isEn ? 'Sister: 132, Friend: 396' : 'Αδερφή: 132, Φίλη: 396',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="10 equal shares: 1/10 sister (132), 3/10 friend (396), 6/10 remaining (792)">
                  {Array.from({ length: 10 }).map((_, i) => {
                    const fill = i === 0 ? '#93c5fd' : i < 4 ? '#fde68a' : '#86efac';
                    const stroke = i === 0 ? '#1d4ed8' : i < 4 ? '#d97706' : '#15803d';
                    return (
                      <rect
                        key={i}
                        x={30 + i * 54}
                        y="22"
                        width="50"
                        height="42"
                        rx="6"
                        fill={fill}
                        stroke={stroke}
                        strokeWidth="1.8"
                      />
                    );
                  })}
                  <text x="55" y="47" fontSize="11" fontWeight="black" textAnchor="middle" fill="#1e3a8a">132</text>
                  <text x="163" y="47" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#92400e">3 × 132 ＝ 396</text>
                  <text x="406" y="47" fontSize="12" fontWeight="black" textAnchor="middle" fill="#14532d">6 parts ＝ 792 coins</text>

                  <text x="55" y="82" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">Sister (1/10)</text>
                  <text x="163" y="82" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#b45309">Friend (3/10)</text>
                  <text x="406" y="82" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#15803d">Remaining in box (6/10)</text>

                  <rect x="135" y="96" width="330" height="30" rx="8" fill="#15803d" />
                  <text x="300" y="116" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">1 part ＝ 792 : 6 ＝ 132 ➔ Total ＝ 1320 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>
                  • After giving <Frac num="1" den="10" />, <Frac num="9" den="10" /> remain; after giving <Frac num="1" den="3" /> of that, <Frac num="2" den="3" /> · <Frac num="9" den="10" /> ＝ <Frac num="3" den="5" /> (or <Frac num="6" den="10" />) of initial coins remain.
                </div>
                <div>
                  • <Frac num="3" den="5" /> of total ＝ 792 ➔ total ＝ 792 × 5 : 3 ＝ <strong>1320 coins</strong>.
                </div>
                <div className="text-emerald-700 font-bold text-sm">
                  Sister: <Frac num="1" den="10" /> · 1320 ＝ 132; Remaining: 1188; Friend: <Frac num="1" den="3" /> · 1188 ＝ 396.
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="10 ίσα μερίδια: 1/10 αδερφή (132), 3/10 φίλη (396), 6/10 υπόλοιπο (792)">
                  {Array.from({ length: 10 }).map((_, i) => {
                    const fill = i === 0 ? '#93c5fd' : i < 4 ? '#fde68a' : '#86efac';
                    const stroke = i === 0 ? '#1d4ed8' : i < 4 ? '#d97706' : '#15803d';
                    return (
                      <rect
                        key={i}
                        x={30 + i * 54}
                        y="22"
                        width="50"
                        height="42"
                        rx="6"
                        fill={fill}
                        stroke={stroke}
                        strokeWidth="1.8"
                      />
                    );
                  })}
                  <text x="55" y="47" fontSize="11" fontWeight="black" textAnchor="middle" fill="#1e3a8a">132</text>
                  <text x="163" y="47" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#92400e">3 × 132 ＝ 396</text>
                  <text x="406" y="47" fontSize="12" fontWeight="black" textAnchor="middle" fill="#14532d">6 μέρη ＝ 792 νομίσματα</text>

                  <text x="55" y="82" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">Αδερφή (1/10)</text>
                  <text x="163" y="82" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#b45309">Φίλη (3/10)</text>
                  <text x="406" y="82" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#15803d">Υπόλοιπο στο κουτί (6/10)</text>

                  <rect x="130" y="96" width="340" height="30" rx="8" fill="#15803d" />
                  <text x="300" y="116" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">1 μέρος ＝ 792 : 6 ＝ 132 ➔ Σύνολο ＝ 1320 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>
                  • Μετά το <Frac num="1" den="10" /> μένουν τα <Frac num="9" den="10" />· δίνοντας το <Frac num="1" den="3" /> του υπολοίπου, μένουν τα <Frac num="2" den="3" /> · <Frac num="9" den="10" /> ＝ <Frac num="3" den="5" /> (ή <Frac num="6" den="10" />) των αρχικών.
                </div>
                <div>
                  • Τα <Frac num="3" den="5" /> του συνόλου είναι 792 ➔ σύνολο ＝ 792 × 5 : 3 ＝ <strong>1320 νομίσματα</strong>.
                </div>
                <div className="text-emerald-700 font-bold text-sm">
                  Αδερφή: <Frac num="1" den="10" /> · 1320 ＝ 132· Υπόλοιπο: 1188· Φίλη: <Frac num="1" den="3" /> · 1188 ＝ 396.
                </div>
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
                In the figure, ABEF is a square, ACDF is a rectangle, CE ＝ BC ＋ <Frac num="1" den="2" /> AB, perimeter of ACDF is 154 cm, and perimeter of BCDE is 98 cm. What are the perimeter of ACEF and the area of ACDE?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 390 230" className="w-full h-auto max-w-[350px] mx-auto block select-none font-sans" role="img" aria-label="Rectangle ACDF divided into square ABEF and narrower rectangle BCDE">
                  <rect x="60" y="35" width="270" height="155" fill="#eff6ff" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.3" strokeLinejoin="round" />
                  <line x1="215" y1="35" x2="215" y2="190" stroke="#1e293b" strokeWidth="2.3" />
                  <line x1="60" y1="190" x2="215" y2="35" stroke="#1e293b" strokeWidth="2.1" />
                  <line x1="215" y1="35" x2="330" y2="190" stroke="#1e293b" strokeWidth="2.1" />

                  <circle cx="60" cy="35" r="4" fill="#0f172a" />
                  <text x="60" y="24" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">F</text>

                  <circle cx="215" cy="35" r="4" fill="#0f172a" />
                  <text x="215" y="24" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">E</text>

                  <circle cx="330" cy="35" r="4" fill="#0f172a" />
                  <text x="330" y="24" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>

                  <circle cx="60" cy="190" r="4" fill="#0f172a" />
                  <text x="60" y="210" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>

                  <circle cx="215" cy="190" r="4" fill="#0f172a" />
                  <text x="215" y="210" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">B</text>

                  <circle cx="330" cy="190" r="4" fill="#0f172a" />
                  <text x="330" y="210" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Στο σχήμα δίνονται: το ΑΒΕΦ είναι τετράγωνο, το ΑΓΔΦ είναι ορθογώνιο, ΓΕ ＝ ΒΓ ＋ <Frac num="1" den="2" /> ΑΒ, η περίμετρος του ΑΓΔΦ είναι 154 cm και η περίμετρος του ΒΓΔΕ είναι 98 cm. Ποια είναι η περίμετρος του ΑΓΕΦ και το εμβαδόν του ΑΓΔΕ;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 390 230" className="w-full h-auto max-w-[350px] mx-auto block select-none font-sans" role="img" aria-label="Ορθογώνιο ΑΓΔΦ με αριστερό τετράγωνο ΑΒΕΦ και δεξί στενότερο ορθογώνιο ΒΓΔΕ">
                  <rect x="60" y="35" width="270" height="155" fill="#eff6ff" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.3" strokeLinejoin="round" />
                  <line x1="215" y1="35" x2="215" y2="190" stroke="#1e293b" strokeWidth="2.3" />
                  <line x1="60" y1="190" x2="215" y2="35" stroke="#1e293b" strokeWidth="2.1" />
                  <line x1="215" y1="35" x2="330" y2="190" stroke="#1e293b" strokeWidth="2.1" />

                  <circle cx="60" cy="35" r="4" fill="#0f172a" />
                  <text x="60" y="24" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Φ</text>

                  <circle cx="215" cy="35" r="4" fill="#0f172a" />
                  <text x="215" y="24" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Ε</text>

                  <circle cx="330" cy="35" r="4" fill="#0f172a" />
                  <text x="330" y="24" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>

                  <circle cx="60" cy="190" r="4" fill="#0f172a" />
                  <text x="60" y="210" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>

                  <circle cx="215" cy="190" r="4" fill="#0f172a" />
                  <text x="215" y="210" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Β</text>

                  <circle cx="330" cy="190" r="4" fill="#0f172a" />
                  <text x="330" y="210" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                'Perim(ACEF)＝140 cm, Area(ACDE)＝980 cm²',
                'Perim(ACEF)＝126 cm, Area(ACDE)＝840 cm²',
                'Perim(ACEF)＝148 cm, Area(ACDE)＝1020 cm²',
                'Perim(ACEF)＝132 cm, Area(ACDE)＝910 cm²'
              ]
            : [
                'Περ.(ΑΓΕΦ)＝140 cm, Εμβ.(ΑΓΔΕ)＝980 cm²',
                'Περ.(ΑΓΕΦ)＝126 cm, Εμβ.(ΑΓΔΕ)＝840 cm²',
                'Περ.(ΑΓΕΦ)＝148 cm, Εμβ.(ΑΓΔΕ)＝1020 cm²',
                'Περ.(ΑΓΕΦ)＝132 cm, Εμβ.(ΑΓΔΕ)＝910 cm²'
              ],
          correct: isEn
            ? 'Perim(ACEF)＝140 cm, Area(ACDE)＝980 cm²'
            : 'Περ.(ΑΓΕΦ)＝140 cm, Εμβ.(ΑΓΔΕ)＝980 cm²',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 205" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Solved dimensions: s = 28 cm, b = 21 cm, AC = 49 cm, CE = 35 cm, trapezoid ACDE area = 980 cm²">
                  <rect x="45" y="34" width="240" height="135" fill="#f8fafc" stroke="#1e293b" strokeWidth="2" />
                  <polygon points="45,169 285,169 285,34 182,34" fill="#dcfce7" stroke="#15803d" strokeWidth="2.2" />
                  <line x1="182" y1="34" x2="182" y2="169" stroke="#1e293b" strokeWidth="1.8" strokeDasharray="4 3" />
                  <line x1="45" y1="169" x2="182" y2="34" stroke="#1d4ed8" strokeWidth="2" />

                  <text x="45" y="24" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">F</text>
                  <text x="182" y="24" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">E</text>
                  <text x="285" y="24" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>
                  <text x="45" y="186" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>
                  <text x="182" y="186" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">B</text>
                  <text x="285" y="186" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>

                  <text x="25" y="106" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">28</text>
                  <text x="113" y="185" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">28</text>
                  <text x="233" y="185" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#b45309">21</text>
                  <text x="233" y="26" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#b45309">21</text>
                  <text x="246" y="106" fontSize="11.5" fontWeight="black" fill="#15803d">CE＝35</text>

                  <rect x="315" y="28" width="260" height="148" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="445" y="54" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Square s ＝ 28 cm • BC ＝ 21 cm</text>
                  <text x="445" y="80" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">AC ＝ 49 cm • CE ＝ 21 ＋ 14 ＝ 35 cm</text>
                  <text x="445" y="110" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Perim(ACEF) ＝ 49＋35＋28＋28 ＝ 140 cm</text>
                  <text x="445" y="142" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">Area(ACDE) ＝ (49＋21)×28:2 ＝ 980 cm²</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Let square side AB ＝ s and BC ＝ b. Perim(ACDF) ＝ 4s ＋ 2b ＝ 154 ➔ 2s ＋ b ＝ 77; Perim(BCDE) ＝ 2s ＋ 2b ＝ 98.</div>
                <div>• Subtracting gives <strong>b ＝ 21 cm</strong> and <strong>s ＝ 28 cm</strong>, so AC ＝ 49 cm and CE ＝ 21 ＋ <Frac num="1" den="2" /> · 28 ＝ <strong>35 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Perim(ACEF) ＝ 49 ＋ 35 ＋ 28 ＋ 28 ＝ 140 cm; Area(ACDE) ＝ (21 ＋ 49) × 28 : 2 ＝ 980 cm².</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 205" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Υπολογισμένες διαστάσεις: σ = 28 cm, β = 21 cm, ΑΓ = 49 cm, ΓΕ = 35 cm, εμβαδόν τραπεζίου ΑΓΔΕ = 980 cm²">
                  <rect x="45" y="34" width="240" height="135" fill="#f8fafc" stroke="#1e293b" strokeWidth="2" />
                  <polygon points="45,169 285,169 285,34 182,34" fill="#dcfce7" stroke="#15803d" strokeWidth="2.2" />
                  <line x1="182" y1="34" x2="182" y2="169" stroke="#1e293b" strokeWidth="1.8" strokeDasharray="4 3" />
                  <line x1="45" y1="169" x2="182" y2="34" stroke="#1d4ed8" strokeWidth="2" />

                  <text x="45" y="24" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">Φ</text>
                  <text x="182" y="24" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">Ε</text>
                  <text x="285" y="24" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>
                  <text x="45" y="186" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>
                  <text x="182" y="186" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">Β</text>
                  <text x="285" y="186" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>

                  <text x="25" y="106" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">28</text>
                  <text x="113" y="185" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">28</text>
                  <text x="233" y="185" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#b45309">21</text>
                  <text x="233" y="26" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#b45309">21</text>
                  <text x="246" y="106" fontSize="11.5" fontWeight="black" fill="#15803d">ΓΕ＝35</text>

                  <rect x="315" y="28" width="260" height="148" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="445" y="54" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Τετράγωνο σ ＝ 28 cm • ΒΓ ＝ 21 cm</text>
                  <text x="445" y="80" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">ΑΓ ＝ 49 cm • ΓΕ ＝ 21 ＋ 14 ＝ 35 cm</text>
                  <text x="445" y="110" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Περ.(ΑΓΕΦ) ＝ 49＋35＋28＋28 ＝ 140 cm</text>
                  <text x="445" y="142" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">Εμβ.(ΑΓΔΕ) ＝ (49＋21)×28:2 ＝ 980 cm²</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Έστω πλευρά τετραγώνου ΑΒ ＝ σ και ΒΓ ＝ β. Περ.(ΑΓΔΦ) ＝ 4σ ＋ 2β ＝ 154 ➔ 2σ ＋ β ＝ 77· Περ.(ΒΓΔΕ) ＝ 2σ ＋ 2β ＝ 98.</div>
                <div>• Αφαιρώντας βρίσκουμε <strong>β ＝ 21 cm</strong> και <strong>σ ＝ 28 cm</strong>, άρα ΑΓ ＝ 49 cm και ΓΕ ＝ 21 ＋ <Frac num="1" den="2" /> · 28 ＝ <strong>35 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Περ.(ΑΓΕΦ) ＝ 49 ＋ 35 ＋ 28 ＋ 28 ＝ 140 cm· Εμβ.(ΑΓΔΕ) ＝ (21 ＋ 49) × 28 : 2 ＝ 980 cm².</div>
              </div>
            </div>
          )
        },
        {
          key: 'L3-Q3',
          numberLabel: 3,
          group: isEn ? LEVELS[2].badgeEn : LEVELS[2].badgeEl,
          prompt: isEn ? (
            <div className="space-y-3">
              <p>
                Nina has red, green, and blue pencils to color the 6 small triangles in the figure so that each of triangles ABC and DEF contains all three colors, and any two small triangles sharing a side have different colors. In how many ways can she color them?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 340 245" className="w-full h-auto max-w-[290px] mx-auto block select-none font-sans" role="img" aria-label="Figure of 6 small triangles with C on segment DE and F on segment AB">
                  <line x1="75" y1="38" x2="265" y2="38" stroke="#1e293b" strokeWidth="2.4" />
                  <line x1="75" y1="206" x2="265" y2="206" stroke="#1e293b" strokeWidth="2.4" />
                  <line x1="122" y1="122" x2="218" y2="122" stroke="#1e293b" strokeWidth="2.2" />
                  <line x1="170" y1="38" x2="75" y2="206" stroke="#1e293b" strokeWidth="2.2" />
                  <line x1="170" y1="38" x2="265" y2="206" stroke="#1e293b" strokeWidth="2.2" />
                  <line x1="170" y1="206" x2="75" y2="38" stroke="#1e293b" strokeWidth="2.2" />
                  <line x1="170" y1="206" x2="265" y2="38" stroke="#1e293b" strokeWidth="2.2" />

                  <text x="72" y="27" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>
                  <text x="170" y="27" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>
                  <text x="268" y="27" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">E</text>

                  <text x="72" y="226" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>
                  <text x="170" y="226" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">F</text>
                  <text x="268" y="226" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">B</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Η Νίνα έχει κόκκινο, πράσινο και μπλε μολύβι για να χρωματίσει τα 6 μικρά τρίγωνα του σχήματος ώστε σε καθένα από τα τρίγωνα ΑΒΓ και ΔΕΦ να υπάρχουν και τα τρία χρώματα, και όσα μικρά τρίγωνα έχουν κοινή πλευρά να έχουν διαφορετικό χρώμα. Με πόσους τρόπους μπορεί να το κάνει;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 340 245" className="w-full h-auto max-w-[290px] mx-auto block select-none font-sans" role="img" aria-label="Σχήμα 6 μικρών τριγώνων με το Γ πάνω στη ΔΕ και το Φ πάνω στην ΑΒ">
                  <line x1="75" y1="38" x2="265" y2="38" stroke="#1e293b" strokeWidth="2.4" />
                  <line x1="75" y1="206" x2="265" y2="206" stroke="#1e293b" strokeWidth="2.4" />
                  <line x1="122" y1="122" x2="218" y2="122" stroke="#1e293b" strokeWidth="2.2" />
                  <line x1="170" y1="38" x2="75" y2="206" stroke="#1e293b" strokeWidth="2.2" />
                  <line x1="170" y1="38" x2="265" y2="206" stroke="#1e293b" strokeWidth="2.2" />
                  <line x1="170" y1="206" x2="75" y2="38" stroke="#1e293b" strokeWidth="2.2" />
                  <line x1="170" y1="206" x2="265" y2="38" stroke="#1e293b" strokeWidth="2.2" />

                  <text x="72" y="27" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>
                  <text x="170" y="27" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>
                  <text x="268" y="27" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Ε</text>

                  <text x="72" y="226" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>
                  <text x="170" y="226" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Φ</text>
                  <text x="268" y="226" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Β</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? ['6 ways', '12 ways', '18 ways', '24 ways']
            : ['6 τρόποι', '12 τρόποι', '18 τρόποι', '24 τρόποι'],
          correct: isEn ? '12 ways' : '12 τρόποι',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 205" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Sample valid coloring of the 6 small triangles using Red, Green, and Blue">
                  <polygon points="45,28 135,28 90,105" fill="#fca5a5" stroke="#1e293b" strokeWidth="1.8" />
                  <text x="90" y="56" fontSize="11" fontWeight="black" textAnchor="middle" fill="#7f1d1d">R</text>
                  <polygon points="135,28 90,105 180,105" fill="#86efac" stroke="#1e293b" strokeWidth="1.8" />
                  <text x="135" y="84" fontSize="11" fontWeight="black" textAnchor="middle" fill="#14532d">G</text>
                  <polygon points="135,28 225,28 180,105" fill="#93c5fd" stroke="#1e293b" strokeWidth="1.8" />
                  <text x="180" y="56" fontSize="11" fontWeight="black" textAnchor="middle" fill="#1e3a8a">B</text>

                  <polygon points="45,182 135,182 90,105" fill="#93c5fd" stroke="#1e293b" strokeWidth="1.8" />
                  <text x="90" y="160" fontSize="11" fontWeight="black" textAnchor="middle" fill="#1e3a8a">B</text>
                  <polygon points="135,182 90,105 180,105" fill="#fca5a5" stroke="#1e293b" strokeWidth="1.8" />
                  <text x="135" y="134" fontSize="11" fontWeight="black" textAnchor="middle" fill="#7f1d1d">R</text>
                  <polygon points="135,182 225,182 180,105" fill="#86efac" stroke="#1e293b" strokeWidth="1.8" />
                  <text x="180" y="160" fontSize="11" fontWeight="black" textAnchor="middle" fill="#14532d">G</text>

                  <rect x="255" y="26" width="320" height="154" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="415" y="54" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">1. Top 3 triangles (DEF): 3! ＝ 6 ways</text>
                  <text x="415" y="82" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">2. Bottom 3 triangles (ABC): 2 valid ways</text>
                  <text x="415" y="106" fontSize="11" textAnchor="middle" fill="#475569">(each shares a side with a different top color)</text>
                  <text x="415" y="144" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">Total ＝ 6 × 2 ＝ 12 ways ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• The 3 small triangles of the first group use all 3 colors in 3! ＝ <strong>6</strong> ways.</div>
                <div>• Across the shared boundary, the adjacent small triangle of the second group has a forced color, leaving <strong>2</strong> valid assignments for the remaining two small triangles so all 3 colors appear.</div>
                <div className="text-emerald-700 font-bold">Total: 6 × 2 ＝ 12 ways.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 205" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Ενδεικτικός έγκυρος χρωματισμός των 6 μικρών τριγώνων με Κόκκινο, Πράσινο και Μπλε">
                  <polygon points="45,28 135,28 90,105" fill="#fca5a5" stroke="#1e293b" strokeWidth="1.8" />
                  <text x="90" y="56" fontSize="11" fontWeight="black" textAnchor="middle" fill="#7f1d1d">Κ</text>
                  <polygon points="135,28 90,105 180,105" fill="#86efac" stroke="#1e293b" strokeWidth="1.8" />
                  <text x="135" y="84" fontSize="11" fontWeight="black" textAnchor="middle" fill="#14532d">Π</text>
                  <polygon points="135,28 225,28 180,105" fill="#93c5fd" stroke="#1e293b" strokeWidth="1.8" />
                  <text x="180" y="56" fontSize="11" fontWeight="black" textAnchor="middle" fill="#1e3a8a">Μ</text>

                  <polygon points="45,182 135,182 90,105" fill="#93c5fd" stroke="#1e293b" strokeWidth="1.8" />
                  <text x="90" y="160" fontSize="11" fontWeight="black" textAnchor="middle" fill="#1e3a8a">Μ</text>
                  <polygon points="135,182 90,105 180,105" fill="#fca5a5" stroke="#1e293b" strokeWidth="1.8" />
                  <text x="135" y="134" fontSize="11" fontWeight="black" textAnchor="middle" fill="#7f1d1d">Κ</text>
                  <polygon points="135,182 225,182 180,105" fill="#86efac" stroke="#1e293b" strokeWidth="1.8" />
                  <text x="180" y="160" fontSize="11" fontWeight="black" textAnchor="middle" fill="#14532d">Π</text>

                  <rect x="255" y="26" width="320" height="154" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="415" y="54" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">1. Πάνω 3 τρίγωνα (ΔΕΦ): 3! ＝ 6 τρόποι</text>
                  <text x="415" y="82" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">2. Κάτω 3 τρίγωνα (ΑΒΓ): 2 έγκυροι τρόποι</text>
                  <text x="415" y="106" fontSize="11" textAnchor="middle" fill="#475569">(κάθε γειτονικό τρίγωνο παίρνει διαφορετικό χρώμα)</text>
                  <text x="415" y="144" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">Σύνολο ＝ 6 × 2 ＝ 12 τρόποι ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Τα 3 μικρά τρίγωνα της πρώτης ομάδας παίρνουν και τα 3 χρώματα με 3! ＝ <strong>6</strong> τρόπους.</div>
                <div>• Στο κοινό όριο, το γειτονικό μικρό τρίγωνο της δεύτερης ομάδας περιορίζεται και μένουν <strong>2</strong> έγκυροι τρόποι για τα υπόλοιπα δύο ώστε να εμφανιστούν και τα 3 χρώματα.</div>
                <div className="text-emerald-700 font-bold">Σύνολο: 6 × 2 ＝ 12 τρόποι.</div>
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

export default function Nandu2026Page() {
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
    if (router.isReady && router.query.timer === '0') {
      setTimerEnabled(false);
    }
  }, [router.isReady, router.query]);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setScore(0);
  }, [locale]);

  useEffect(() => {
    if (!timerEnabled || submitted) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [timerEnabled, submitted]);

  const handleSelect = (qKey, optionVal) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qKey]: optionVal }));
  };

  const calculateScore = (currentAnswers) => {
    let s = 0;
    allQuestions.forEach((q) => {
      if (currentAnswers[q.key] === q.correct) s += POINTS_PER_QUESTION;
    });
    return s;
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (submitted) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setScore(calculateScore(answers));
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const answeredCount = Object.keys(answers).length;
  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';

  const schemaData = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.schemaHome, item: `${baseUrl}/` },
        { '@type': 'ListItem', position: 2, name: t.schemaHub, item: `${baseUrl}/protipa/protipa` },
        { '@type': 'ListItem', position: 3, name: t.schemaCurrent, item: `${baseUrl}/protipa/nandu-2026` }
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
        <div className="bg-gradient-to-br from-sky-950 via-sky-800 to-cyan-800 rounded-3xl p-5 sm:p-7 text-white shadow-lg space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1.5">
              <span className="inline-block bg-white/20 px-3 py-0.5 rounded-full text-[11px] font-black tracking-wider text-sky-100">
                {toCleanUppercase(t.heroBadge)}
              </span>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight">
                {t.heroTitle}
              </h1>
            </div>

            {timerEnabled && (
              <div
                className={`px-4 py-2 rounded-2xl font-mono font-black text-base sm:text-lg flex items-center gap-2 shadow-inner ${
                  timeLeft < 300 ? 'bg-rose-500 text-white animate-pulse' : 'bg-white text-sky-950'
                }`}
              >
                <span>⏱️</span>
                <span>{formatTime(timeLeft)}</span>
              </div>
            )}
          </div>

          <p className="text-xs sm:text-sm text-sky-100/95 leading-relaxed max-w-3xl">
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
          <div className="bg-white border-2 border-sky-300 rounded-3xl p-6 shadow-md text-center space-y-3">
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
        <form onSubmit={handleSubmit} className="space-y-10">
          {sections.map((sec) => (
            <section key={sec.levelId} className="space-y-5">
              <div className="bg-sky-50 border-2 border-sky-200 rounded-2xl px-4 py-3 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <h2 className="text-lg sm:text-xl font-black text-sky-950">
                  {sec.title}
                </h2>
                <span className="text-[11px] font-black tracking-wider text-sky-700 uppercase">
                  {toCleanUppercase(sec.badge)}
                </span>
              </div>

              <div className="space-y-6">
                {sec.questions.map((q) => {
                  const userChoice = answers[q.key];
                  const isCorrect = userChoice === q.correct;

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
                          <span className="text-sm font-black">
                            {isCorrect ? t.pointsEarned(POINTS_PER_QUESTION) : t.pointsZero}
                          </span>
                        )}
                      </div>

                      <div className="text-sm sm:text-base text-slate-900 font-bold leading-relaxed break-words">
                        {q.prompt}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        {q.options.map((opt, optIdx) => {
                          const optVal = extractPlainText(opt, isEn);
                          const isSelected = userChoice === optVal;
                          let btnStyle = 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50';

                          if (submitted) {
                            if (optVal === q.correct) {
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
                              onClick={() => handleSelect(q.key, optVal)}
                              className={`p-3 rounded-2xl border text-left text-xs sm:text-sm transition flex items-center gap-3 min-w-0 cursor-pointer ${btnStyle}`}
                            >
                              <span
                                className={`w-6 h-6 rounded-xl flex items-center justify-center font-mono font-black text-xs shrink-0 border ${
                                  isSelected || (submitted && optVal === q.correct)
                                    ? 'bg-white/20 border-white/40 text-white'
                                    : 'bg-slate-100 border-slate-200 text-slate-700'
                                }`}
                              >
                                {String.fromCharCode(65 + optIdx)}
                              </span>
                              <div className="font-mono font-bold leading-normal flex items-center flex-wrap break-words">
                                {opt}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <details
                        open={submitted}
                        className={`group rounded-2xl text-xs sm:text-sm leading-relaxed border transition ${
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
                        <div className="px-3.5 pb-4 sm:px-4 pt-2 border-t border-slate-200/60 font-medium break-words">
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
                  window.scrollTo({ top: 0, behavior: 'smooth' });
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