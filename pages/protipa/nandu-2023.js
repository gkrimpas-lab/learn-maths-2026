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
    metaTitle: '32η Μαθηματική Ολυμπιάδα Ñandú (2023) – Και τα 3 Επίπεδα | LearnMaths.gr',
    metaDesc: 'Διαδραστικά τεστ από τη 32η Μαθηματική Ολυμπιάδα Ñandú (2023) της Αργεντινής για Πρώτο, Δεύτερο και Τρίτο Επίπεδο το ένα κάτω από το άλλο, με 4 επιλογές και αναλυτικές λύσεις.',
    backText: 'Θέματα Προτύπων',
    heroBadge: '32Η ΜΑΘΗΜΑΤΙΚΗ ΟΛΥΜΠΙΑΔΑ ÑANDÚ (2023) • ΑΡΓΕΝΤΙΝΗ',
    heroTitle: 'Ολυμπιάδα Μαθηματικών Ñandú 2023 – Και τα 3 Επίπεδα',
    heroSubtitle: 'Δες και λύσε και τα 3 επίπεδα της 32ης Μαθηματικής Ολυμπιάδας Ñandú (2023) το ένα κάτω από το άλλο, με 4 απαντήσεις πολλαπλής επιλογής ανά θέμα, χρονόμετρο και αναλυτικές λύσεις με σχήματα.',
    answeredLabel: 'Απαντημένες:',
    scoringLabel: 'Βαθμολογία:',
    scoringValue: (pts, max) => `${pts} μόρια / σωστό (Άριστα: ${max})`,
    timerOn: "⏳ Χρονόμετρο: Ενεργό (60')",
    timerOff: '⏳ Χρονόμετρο: Ανενεργό',
    resultTitle: 'Ολοκλήρωση Τεστ Ñandú 2023!',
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
    schemaCurrent: 'Ολυμπιάδα Μαθηματικών Ñandú 2023'
  },
  en: {
    metaTitle: '32nd Ñandú Mathematics Olympiad (2023) – All 3 Levels | LearnMaths.gr',
    metaDesc: 'Interactive practice problems from the 32nd Argentine Ñandú Mathematics Olympiad (2023) across Primer, Segundo, and Tercer Nivel stacked vertically with 4 options and solutions.',
    backText: 'Model Schools Prep',
    heroBadge: '32ND ÑANDÚ MATHEMATICS OLYMPIAD (2023) • ARGENTINA',
    heroTitle: 'Ñandú Mathematics Olympiad 2023 – All 3 Levels',
    heroSubtitle: 'View and solve all 3 levels of the 32nd Ñandú Mathematics Olympiad (2023) stacked vertically, with 4 multiple-choice options per problem, timer, and step-by-step solutions with diagrams.',
    answeredLabel: 'Answered:',
    scoringLabel: 'Scoring:',
    scoringValue: (pts, max) => `${pts} pts / correct (Max: ${max})`,
    timerOn: "⏳ Timer: Active (60')",
    timerOff: '⏳ Timer: Disabled',
    resultTitle: 'Ñandú 2023 Test Completed!',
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
    schemaCurrent: 'Ñandú Mathematics Olympiad 2023'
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
            ? 'Agustín buys screws and nuts at a hardware store. He bought 18 screws, 1 nut for each screw, plus 6 more nuts, paying $888. If instead he had bought 18 screws and twice as many nuts as screws, he would have paid $972. How much does each screw cost, and how much does each nut cost?'
            : 'Ο Αγουστίν αγοράζει βίδες και παξιμάδια. Αγόρασε 18 βίδες, ένα παξιμάδι για κάθε βίδα και επιπλέον 6 ακόμα παξιμάδια, πληρώνοντας 888 $. Αν αντί γι’ αυτό είχε αγοράσει 18 βίδες και διπλάσια παξιμάδια από τις βίδες, θα είχε πληρώσει 972 $. Πόσο κοστίζει κάθε βίδα και πόσο κάθε παξιμάδι;',
          options: isEn
            ? [
                'Screw: $34; Nut: $23',
                'Screw: $32; Nut: $24',
                'Screw: $36; Nut: $21',
                'Screw: $30; Nut: $25'
              ]
            : [
                'Βίδα: 34 $· Παξιμάδι: 23 $',
                'Βίδα: 32 $· Παξιμάδι: 24 $',
                'Βίδα: 36 $· Παξιμάδι: 21 $',
                'Βίδα: 30 $· Παξιμάδι: 25 $'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Screw: $34; Nut: $23">
                  <rect x="25" y="16" width="265" height="56" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">1st buy: 18 screws ＋ 24 nuts ＝ $888</text>
                  <text x="157.5" y="58" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">2nd buy: 18 screws ＋ 36 nuts ＝ $972</text>

                  <rect x="310" y="16" width="265" height="56" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Extra 12 nuts cost: 972 － 888 ＝ $84</text>
                  <text x="442.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Screw: $34 • Nut: $23 ⭐</text>

                  <rect x="115" y="86" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="107" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Screw: $34 • Nut: $23 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• First purchase has 18 screws and 18 ＋ 6 ＝ <strong>24 nuts</strong> ($888); the second has 18 screws and 2 · 18 ＝ <strong>36 nuts</strong> ($972).</div>
                <div className="text-emerald-700 font-bold">Screw: $34; Nut: $23.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Βίδα: 34 $ και Παξιμάδι: 23 $">
                  <rect x="25" y="16" width="265" height="56" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">1η αγορά: 18 βίδες ＋ 24 παξιμ. ＝ 888 $</text>
                  <text x="157.5" y="58" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">2η αγορά: 18 βίδες ＋ 36 παξιμ. ＝ 972 $</text>

                  <rect x="310" y="16" width="265" height="56" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Διαφορά 12 παξιμαδιών: 972 － 888 ＝ 84 $</text>
                  <text x="442.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Βίδα: 34 $ • Παξιμάδι: 23 $ ⭐</text>

                  <rect x="115" y="86" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="107" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Βίδα: 34 $ • Παξιμάδι: 23 $ ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Στην πρώτη αγορά έχει 18 βίδες και 18 ＋ 6 ＝ <strong>24 παξιμάδια</strong> (888 $), ενώ στη δεύτερη 18 βίδες και 2 · 18 ＝ <strong>36 παξιμάδια</strong> (972 $).</div>
                <div className="text-emerald-700 font-bold">Βίδα: 34 $· Παξιμάδι: 23 $.</div>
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
                In the figure below, BD ＝ AB, AB ＝ 2·AD, triangle BCD is equilateral, and the perimeter of triangle ABD is 130 cm. What is the perimeter of triangle BCD, and what is the perimeter of quadrilateral ABCD?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 380 265" className="w-full h-auto max-w-[330px] mx-auto block select-none font-sans" role="img" aria-label="Equilateral triangle BCD and triangle ABD below it">
                  <polygon points="180,28 95,155 275,155" fill="#dbeafe" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2.2" strokeLinejoin="round" />
                  <polygon points="95,155 122,225 275,155" fill="#eff6ff" fillOpacity="0.65" stroke="#1e293b" strokeWidth="2.2" strokeLinejoin="round" />

                  <circle cx="180" cy="28" r="4" fill="#0f172a" />
                  <text x="180" y="17" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>

                  <circle cx="95" cy="155" r="4" fill="#0f172a" />
                  <text x="76" y="159" fontSize="13.5" fontWeight="black" fill="#0f172a">D</text>

                  <circle cx="275" cy="155" r="4" fill="#0f172a" />
                  <text x="292" y="159" fontSize="13.5" fontWeight="black" fill="#0f172a">B</text>

                  <circle cx="122" cy="225" r="4" fill="#0f172a" />
                  <text x="122" y="246" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Στο διπλανό σχήμα δίνονται: ΒΔ ＝ ΑΒ, ΑΒ ＝ 2·ΑΔ, το τρίγωνο ΒΓΔ είναι ισόπλευρο και η περίμετρος του ΑΒΔ είναι 130 cm. Ποια είναι η περίμετρος του ΒΓΔ και ποια η περίμετρος του τετραπλεύρου ΑΒΓΔ;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 380 265" className="w-full h-auto max-w-[330px] mx-auto block select-none font-sans" role="img" aria-label="Ισόπλευρο τρίγωνο ΒΓΔ και τρίγωνο ΑΒΔ από κάτω">
                  <polygon points="180,28 95,155 275,155" fill="#dbeafe" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2.2" strokeLinejoin="round" />
                  <polygon points="95,155 122,225 275,155" fill="#eff6ff" fillOpacity="0.65" stroke="#1e293b" strokeWidth="2.2" strokeLinejoin="round" />

                  <circle cx="180" cy="28" r="4" fill="#0f172a" />
                  <text x="180" y="17" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>

                  <circle cx="95" cy="155" r="4" fill="#0f172a" />
                  <text x="76" y="159" fontSize="13.5" fontWeight="black" fill="#0f172a">Δ</text>

                  <circle cx="275" cy="155" r="4" fill="#0f172a" />
                  <text x="292" y="159" fontSize="13.5" fontWeight="black" fill="#0f172a">Β</text>

                  <circle cx="122" cy="225" r="4" fill="#0f172a" />
                  <text x="122" y="246" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                'Perim(BCD)=156 cm; Perim(ABCD)=182 cm',
                'Perim(BCD)=150 cm; Perim(ABCD)=175 cm',
                'Perim(BCD)=162 cm; Perim(ABCD)=188 cm',
                'Perim(BCD)=144 cm; Perim(ABCD)=170 cm'
              ]
            : [
                'Περ.(ΒΓΔ)=156 cm· Περ.(ΑΒΓΔ)=182 cm',
                'Περ.(ΒΓΔ)=150 cm· Περ.(ΑΒΓΔ)=175 cm',
                'Περ.(ΒΓΔ)=162 cm· Περ.(ΑΒΓΔ)=188 cm',
                'Περ.(ΒΓΔ)=144 cm· Περ.(ΑΒΓΔ)=170 cm'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 190" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="AD = 26 cm, AB = BD = BC = CD = 52 cm, Perim(BCD) = 156 cm, Perim(ABCD) = 182 cm">
                  <polygon points="145,24 75,126 225,126" fill="#dbeafe" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
                  <polygon points="75,126 98,172 225,126" fill="#dcfce7" fillOpacity="0.55" stroke="#15803d" strokeWidth="2" strokeLinejoin="round" />

                  <text x="145" y="14" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>
                  <text x="61" y="130" fontSize="11.5" fontWeight="black" fill="#0f172a">D</text>
                  <text x="239" y="130" fontSize="11.5" fontWeight="black" fill="#0f172a">B</text>
                  <text x="98" y="185" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>

                  <text x="92" y="72" fontSize="11" fontWeight="bold" fill="#1d4ed8">52</text>
                  <text x="202" y="72" fontSize="11" fontWeight="bold" fill="#1d4ed8">52</text>
                  <text x="150" y="121" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">52</text>
                  <text x="68" y="156" fontSize="11" fontWeight="black" fill="#15803d">26</text>
                  <text x="172" y="160" fontSize="11" fontWeight="bold" fill="#15803d">52</text>

                  <rect x="305" y="24" width="270" height="142" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="440" y="52" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">5 × AD ＝ 130 ➔ AD ＝ 26 cm</text>
                  <text x="440" y="78" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">AB ＝ BD ＝ BC ＝ CD ＝ 52 cm</text>
                  <text x="440" y="108" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Perim(BCD) ＝ 3 × 52 ＝ 156 cm</text>
                  <text x="440" y="138" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Perim(ABCD) ＝ 26＋52＋52＋52 ＝ 182 cm ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Let AD ＝ x; then AB ＝ BD ＝ 2x. Perimeter of ABD is x ＋ 2x ＋ 2x ＝ 5x ＝ 130 ➔ <strong>AD ＝ 26 cm</strong> and <strong>AB ＝ BD ＝ 52 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Equilateral BCD has side 52 cm ➔ Perim(BCD) ＝ 156 cm; Perim(ABCD) ＝ 26 ＋ 52 ＋ 52 ＋ 52 ＝ 182 cm.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 190" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="ΑΔ = 26 cm, ΑΒ = ΒΔ = ΒΓ = ΓΔ = 52 cm, Περ.(ΒΓΔ) = 156 cm, Περ.(ΑΒΓΔ) = 182 cm">
                  <polygon points="145,24 75,126 225,126" fill="#dbeafe" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
                  <polygon points="75,126 98,172 225,126" fill="#dcfce7" fillOpacity="0.55" stroke="#15803d" strokeWidth="2" strokeLinejoin="round" />

                  <text x="145" y="14" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>
                  <text x="61" y="130" fontSize="11.5" fontWeight="black" fill="#0f172a">Δ</text>
                  <text x="239" y="130" fontSize="11.5" fontWeight="black" fill="#0f172a">Β</text>
                  <text x="98" y="185" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>

                  <text x="92" y="72" fontSize="11" fontWeight="bold" fill="#1d4ed8">52</text>
                  <text x="202" y="72" fontSize="11" fontWeight="bold" fill="#1d4ed8">52</text>
                  <text x="150" y="121" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">52</text>
                  <text x="68" y="156" fontSize="11" fontWeight="black" fill="#15803d">26</text>
                  <text x="172" y="160" fontSize="11" fontWeight="bold" fill="#15803d">52</text>

                  <rect x="305" y="24" width="270" height="142" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="440" y="52" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">5 × ΑΔ ＝ 130 ➔ ΑΔ ＝ 26 cm</text>
                  <text x="440" y="78" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">ΑΒ ＝ ΒΔ ＝ ΒΓ ＝ ΓΔ ＝ 52 cm</text>
                  <text x="440" y="108" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Περ.(ΒΓΔ) ＝ 3 × 52 ＝ 156 cm</text>
                  <text x="440" y="138" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Περ.(ΑΒΓΔ) ＝ 26＋52＋52＋52 ＝ 182 cm ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Έστω ΑΔ ＝ χ· τότε ΑΒ ＝ ΒΔ ＝ 2χ. Η περίμετρος του ΑΒΔ είναι χ ＋ 2χ ＋ 2χ ＝ 5χ ＝ 130 ➔ <strong>ΑΔ ＝ 26 cm</strong> και <strong>ΑΒ ＝ ΒΔ ＝ 52 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Το ισόπλευρο ΒΓΔ έχει πλευρά 52 cm ➔ Περ.(ΒΓΔ) ＝ 156 cm· Περ.(ΑΒΓΔ) ＝ 26 ＋ 52 ＋ 52 ＋ 52 ＝ 182 cm.</div>
              </div>
            </div>
          )
        },
        {
          key: 'L1-Q3',
          numberLabel: 3,
          group: isEn ? LEVELS[0].badgeEn : LEVELS[0].badgeEl,
          prompt: isEn
            ? 'Malena wants to paint a flag with three horizontal stripes of different colors: top stripe can be red, green, blue, or black; middle stripe can be gray, brown, white, or black; bottom stripe can be light blue, fuchsia, or black. In how many different ways can she paint the flag?'
            : 'Η Μαλένα θέλει να βάψει μια σημαία με τρεις οριζόντιες λωρίδες διαφορετικού χρώματος: η πάνω μπορεί να είναι κόκκινη, πράσινη, μπλε ή μαύρη· η μεσαία γκρι, καφέ, λευκή ή μαύρη· η κάτω γαλάζια, φούξια ή μαύρη. Με πόσους διαφορετικούς τρόπους μπορεί να τη βάψει;',
          options: isEn
            ? ['36 ways', '38 ways', '42 ways', '48 ways']
            : ['36 τρόποι', '38 τρόποι', '42 τρόποι', '48 τρόποι'],
          correctKey: 'B',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Total 4 x 4 x 3 = 48 minus 10 flags where black appears twice = 38 ways">
                  <rect x="25" y="16" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">All color choices: 4 × 4 × 3 ＝ 48</text>
                  <text x="157.5" y="58" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#dc2626">Black is the only shared color across stripes</text>

                  <rect x="310" y="16" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Repeated black cases: 3＋3＋4 ＝ 10</text>
                  <text x="442.5" y="58" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">Valid flags: 48 － 10 ＝ 38 ⭐</text>

                  <rect x="125" y="84" width="350" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="105" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Total valid ways: 38 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Unconstrained choices: 4 × 4 × 3 ＝ <strong>48</strong>. Only <strong>black</strong> is available on all three stripes.</div>
                <div className="text-emerald-700 font-bold">Black appears twice in 3 × 3 (top & mid) ＋ 3 × 1 (top & bot) ＋ 3 × 1 (mid & bot) ＝ 10 cases ➔ 48 － 10 ＝ 38 ways.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Σύνολο 4 x 4 x 3 = 48 μείον 10 σημαίες με διπλό μαύρο = 38 τρόποι">
                  <rect x="25" y="16" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Όλοι οι συνδυασμοί: 4 × 4 × 3 ＝ 48</text>
                  <text x="157.5" y="58" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#dc2626">Μόνο το μαύρο υπάρχει και στις 3 λωρίδες</text>

                  <rect x="310" y="16" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Διπλό μαύρο: 3＋3＋4 ＝ 10 περιπτώσεις</text>
                  <text x="442.5" y="58" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">Έγκυρες σημαίες: 48 － 10 ＝ 38 ⭐</text>

                  <rect x="125" y="84" width="350" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="105" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Σύνολο έγκυρων τρόπων: 38 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Χωρίς περιορισμούς: 4 × 4 × 3 ＝ <strong>48</strong>. Μόνο το <strong>μαύρο</strong> εμφανίζεται και στις τρεις λίστες.</div>
                <div className="text-emerald-700 font-bold">Το μαύρο επαναλαμβάνεται σε 3 × 3 (πάνω & μέση) ＋ 3 × 1 (πάνω & κάτω) ＋ 3 × 1 (μέση & κάτω) ＝ 10 περιπτώσεις ➔ 48 － 10 ＝ 38 τρόποι.</div>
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
            ? "At Pedro's kiosk, bags of 3 candies cost $5 and bags of 7 candies cost $10. Yesterday they collected $175 from candy bags and sold 120 candies in total. How many bags of 3 candies and how many bags of 7 candies were sold?"
            : 'Στο περίπτερο του Πέδρο τα σακουλάκια των 3 καραμελών κοστίζουν 5 $ και των 7 καραμελών 10 $. Χθες εισέπραξαν 175 $ και πούλησαν συνολικά 120 καραμέλες. Πόσα σακουλάκια των 3 καραμελών και πόσα των 7 καραμελών πουλήθηκαν;',
          options: isEn
            ? [
                '5 bags of 3; 15 bags of 7',
                '12 bags of 3; 12 bags of 7',
                '9 bags of 3; 13 bags of 7',
                '8 bags of 3; 14 bags of 7'
              ]
            : [
                '5 σακουλάκια των 3· 15 των 7',
                '12 σακουλάκια των 3· 12 των 7',
                '9 σακουλάκια των 3· 13 των 7',
                '8 σακουλάκια των 3· 14 των 7'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="5 bags of 3 candies and 15 bags of 7 candies">
                  <rect x="25" y="16" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">5 bags of 3: 5 × 3 ＝ 15 candies ($25)</text>
                  <text x="157.5" y="58" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">15 bags of 7: 15 × 7 ＝ 105 candies ($150)</text>

                  <rect x="310" y="16" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Candies: 15 ＋ 105 ＝ 120</text>
                  <text x="442.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Revenue: $25 ＋ $150 ＝ $175 ⭐</text>

                  <rect x="115" y="84" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="105" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">5 bags of 3 • 15 bags of 7 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Let x be bags of 3 candies and y be bags of 7 candies: 3x ＋ 7y ＝ 120 and 5x ＋ 10y ＝ 175 (so x ＋ 2y ＝ 35).</div>
                <div className="text-emerald-700 font-bold">From x ＝ 35 － 2y: 3(35 － 2y) ＋ 7y ＝ 120 ➔ 105 ＋ y ＝ 120 ➔ y ＝ 15 bags of 7 and x ＝ 5 bags of 3.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="5 σακουλάκια των 3 και 15 σακουλάκια των 7">
                  <rect x="25" y="16" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">5 σακ. των 3: 5 × 3 ＝ 15 καραμ. (25 $)</text>
                  <text x="157.5" y="58" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">15 σακ. των 7: 15 × 7 ＝ 105 καραμ. (150 $)</text>

                  <rect x="310" y="16" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Καραμέλες: 15 ＋ 105 ＝ 120</text>
                  <text x="442.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Είσπραξη: 25 $ ＋ 150 $ ＝ 175 $ ⭐</text>

                  <rect x="115" y="84" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="105" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">5 σακουλάκια των 3 • 15 των 7 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Έστω χ τα σακουλάκια των 3 και ψ των 7: 3χ ＋ 7ψ ＝ 120 και 5χ ＋ 10ψ ＝ 175 (άρα χ ＋ 2ψ ＝ 35).</div>
                <div className="text-emerald-700 font-bold">Από το χ ＝ 35 － 2ψ: 3(35 － 2ψ) ＋ 7ψ ＝ 120 ➔ 105 ＋ ψ ＝ 120 ➔ ψ ＝ 15 σακουλάκια των 7 και χ ＝ 5 των 3.</div>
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
                In the figure below, ABGF is a square, ACDE is a rectangle, perimeter of ABGF is 36 cm, AC ＝ 5·AB, and EF ＝ 5·FA. What is the perimeter of rectangle ACDE, and what is its area?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 380 265" className="w-full h-auto max-w-[330px] mx-auto block select-none font-sans" role="img" aria-label="Rectangle ACDE with small square ABGF at bottom right corner">
                  <rect x="65" y="30" width="260" height="190" fill="#eff6ff" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2.3" />
                  <rect x="275" y="170" width="50" height="50" fill="#dbeafe" fillOpacity="0.7" stroke="#1e293b" strokeWidth="2" />

                  <text x="65" y="20" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>
                  <text x="325" y="20" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>
                  <text x="262" y="168" fontSize="13" fontWeight="black" fill="#0f172a">G</text>
                  <text x="336" y="172" fontSize="13" fontWeight="black" fill="#0f172a">B</text>
                  <text x="65" y="242" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">E</text>
                  <text x="275" y="242" fontSize="13" fontWeight="black" textAnchor="middle" fill="#0f172a">F</text>
                  <text x="325" y="242" fontSize="13" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Στο διπλανό σχήμα δίνονται: το ΑΒΗΦ είναι τετράγωνο, το ΑΓΔΕ είναι ορθογώνιο, περίμετρος του ΑΒΗΦ ＝ 36 cm, ΑΓ ＝ 5·ΑΒ και ΕΦ ＝ 5·ΦΑ. Ποια είναι η περίμετρος του ορθογωνίου ΑΓΔΕ και ποιο το εμβαδόν του;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 380 265" className="w-full h-auto max-w-[330px] mx-auto block select-none font-sans" role="img" aria-label="Ορθογώνιο ΑΓΔΕ με μικρό τετράγωνο ΑΒΗΦ κάτω δεξιά">
                  <rect x="65" y="30" width="260" height="190" fill="#eff6ff" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2.3" />
                  <rect x="275" y="170" width="50" height="50" fill="#dbeafe" fillOpacity="0.7" stroke="#1e293b" strokeWidth="2" />

                  <text x="65" y="20" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>
                  <text x="325" y="20" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>
                  <text x="262" y="168" fontSize="13" fontWeight="black" fill="#0f172a">Η</text>
                  <text x="336" y="172" fontSize="13" fontWeight="black" fill="#0f172a">Β</text>
                  <text x="65" y="242" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Ε</text>
                  <text x="275" y="242" fontSize="13" fontWeight="black" textAnchor="middle" fill="#0f172a">Φ</text>
                  <text x="325" y="242" fontSize="13" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                'Perim(ACDE)=126 cm; Area(ACDE)=810 cm²',
                'Perim(ACDE)=108 cm; Area(ACDE)=648 cm²',
                'Perim(ACDE)=144 cm; Area(ACDE)=972 cm²',
                'Perim(ACDE)=120 cm; Area(ACDE)=720 cm²'
              ]
            : [
                'Περ.(ΑΓΔΕ)=126 cm· Εμβ.(ΑΓΔΕ)=810 cm²',
                'Περ.(ΑΓΔΕ)=108 cm· Εμβ.(ΑΓΔΕ)=648 cm²',
                'Περ.(ΑΓΔΕ)=144 cm· Εμβ.(ΑΓΔΕ)=972 cm²',
                'Περ.(ΑΓΔΕ)=120 cm· Εμβ.(ΑΓΔΕ)=720 cm²'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="ABGF side = 9 cm, AC = 45 cm, AE = 18 cm, Perim(ACDE) = 126 cm, Area(ACDE) = 810 cm²">
                  <rect x="45" y="28" width="220" height="125" fill="#dcfce7" fillOpacity="0.55" stroke="#15803d" strokeWidth="2" />
                  <rect x="225" y="113" width="40" height="40" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.8" />
                  <text x="155" y="20" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#14532d">AC ＝ 45 cm</text>
                  <text x="25" y="96" fontSize="11.5" fontWeight="black" fill="#14532d">18</text>
                  <text x="245" y="137" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">9×9</text>

                  <rect x="305" y="24" width="270" height="140" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="440" y="50" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">ABGF side ＝ 36 : 4 ＝ 9 cm</text>
                  <text x="440" y="76" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">AC ＝ 45 cm • AE ＝ 9 ＋ 9 ＝ 18 cm</text>
                  <text x="440" y="106" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Perim(ACDE) ＝ 2×(45＋18) ＝ 126 cm</text>
                  <text x="440" y="136" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Area(ACDE) ＝ 45 × 18 ＝ 810 cm² ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Square ABGF side: 36 : 4 ＝ <strong>9 cm</strong>; AC ＝ 5 × 9 ＝ <strong>45 cm</strong>.</div>
                <div>• Since EF ＝ 5·FA and ABGF is a square, AE ＝ 2 × 9 ＝ <strong>18 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Perim(ACDE) ＝ 2 × (45 ＋ 18) ＝ 126 cm; Area(ACDE) ＝ 45 × 18 ＝ 810 cm².</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Πλευρά ΑΒΗΦ = 9 cm, ΑΓ = 45 cm, ΑΕ = 18 cm, Περ.(ΑΓΔΕ) = 126 cm, Εμβ.(ΑΓΔΕ) = 810 cm²">
                  <rect x="45" y="28" width="220" height="125" fill="#dcfce7" fillOpacity="0.55" stroke="#15803d" strokeWidth="2" />
                  <rect x="225" y="113" width="40" height="40" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.8" />
                  <text x="155" y="20" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#14532d">ΑΓ ＝ 45 cm</text>
                  <text x="25" y="96" fontSize="11.5" fontWeight="black" fill="#14532d">18</text>
                  <text x="245" y="137" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">9×9</text>

                  <rect x="305" y="24" width="270" height="140" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="440" y="50" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Πλευρά ΑΒΗΦ ＝ 36 : 4 ＝ 9 cm</text>
                  <text x="440" y="76" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">ΑΓ ＝ 45 cm • ΑΕ ＝ 9 ＋ 9 ＝ 18 cm</text>
                  <text x="440" y="106" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Περ.(ΑΓΔΕ) ＝ 2×(45＋18) ＝ 126 cm</text>
                  <text x="440" y="136" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Εμβ.(ΑΓΔΕ) ＝ 45 × 18 ＝ 810 cm² ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Πλευρά τετραγώνου ΑΒΗΦ: 36 : 4 ＝ <strong>9 cm</strong>· ΑΓ ＝ 5 × 9 ＝ <strong>45 cm</strong>.</div>
                <div>• Αφού ΕΦ ＝ 5·ΦΑ και το ΑΒΗΦ είναι τετράγωνο, ΑΕ ＝ 2 × 9 ＝ <strong>18 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Περ.(ΑΓΔΕ) ＝ 2 × (45 ＋ 18) ＝ 126 cm· Εμβ.(ΑΓΔΕ) ＝ 45 × 18 ＝ 810 cm².</div>
              </div>
            </div>
          )
        },
        {
          key: 'L2-Q3',
          numberLabel: 3,
          group: isEn ? LEVELS[1].badgeEn : LEVELS[1].badgeEl,
          prompt: isEn
            ? 'Gabriela wants to write all 3-digit numbers with no 0 digit, all odd digits (1, 3, 5, 7, 9), and the first digit greater than the last digit. How many numbers does Gabriela write?'
            : 'Η Γκαμπριέλα θέλει να γράψει όλους τους τριψήφιους αριθμούς χωρίς το 0, με όλα τα ψηφία περιττά (1, 3, 5, 7, 9) και με το πρώτο ψηφίο μεγαλύτερο από το τελευταίο. Πόσους αριθμούς γράφει;',
          options: isEn
            ? ['40 numbers', '50 numbers', '60 numbers', '75 numbers']
            : ['40 αριθμούς', '50 αριθμούς', '60 αριθμούς', '75 αριθμούς'],
          correctKey: 'B',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="10 pairs of odd digits x 5 middle odd digits = 50 three-digit numbers">
                  <rect x="25" y="18" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Pairs (h, u) with h ＞ u from 5 odds</text>
                  <text x="157.5" y="60" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">(5 × 4) : 2 ＝ 10 pairs</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Middle odd digit: 5 choices</text>
                  <text x="442.5" y="60" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">10 × 5 ＝ 50 numbers ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">Odd digits: (1, 3, 5, 7, 9) • Any middle odd digit fits between h and u</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• From the 5 odd digits (1, 3, 5, 7, 9), there are (5 × 4) : 2 ＝ <strong>10</strong> pairs with hundreds ＞ units.</div>
                <div className="text-emerald-700 font-bold">For each pair, the middle digit can be any of the 5 odd digits: 10 × 5 ＝ 50 numbers.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="10 ζεύγη περιττών ψηφίων x 5 μεσαία περιττά ψηφία = 50 αριθμοί">
                  <rect x="25" y="18" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Ζεύγη με εκατ. ＞ μον. από 5 περιττά</text>
                  <text x="157.5" y="60" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">(5 × 4) : 2 ＝ 10 ζεύγη</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Μεσαίο περιττό ψηφίο: 5 επιλογές</text>
                  <text x="442.5" y="60" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">10 × 5 ＝ 50 αριθμοί ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">Περιττά ψηφία: (1, 3, 5, 7, 9) • Κάθε μεσαίο περιττό είναι έγκυρο</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Από τα 5 περιττά ψηφία (1, 3, 5, 7, 9) υπάρχουν (5 × 4) : 2 ＝ <strong>10</strong> ζεύγη με εκατοντάδες ＞ μονάδες.</div>
                <div className="text-emerald-700 font-bold">Για κάθε ζεύγος, το μεσαίο ψηφίο έχει 5 περιττές επιλογές: 10 × 5 ＝ 50 αριθμοί.</div>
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
            <div className="space-y-3">
              <p>
                Lorena has two stacks of nested cups. A stack of 68 cups is 208 cm tall, and a stack of 34 cups is 106 cm tall. What is the height of one cup, and what is the height of a stack of 50 cups?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 320 215" className="w-full h-auto max-w-[270px] mx-auto block select-none font-sans" role="img" aria-label="Stack of 3 nested cups">
                  <polygon points="105,35 215,35 207,62 113,62" fill="#eff6ff" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
                  <polygon points="105,62 215,62 207,89 113,89" fill="#eff6ff" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
                  <polygon points="105,89 215,89 194,182 126,182" fill="#dbeafe" fillOpacity="0.65" stroke="#1e293b" strokeWidth="2.2" strokeLinejoin="round" />
                  <text x="160" y="203" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#334155">
                    {isEn ? 'Stack of 3 cups' : 'Στοίβα 3 ποτηριών'}
                  </text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Η Λορένα έχει στοίβες από ποτήρια που μπαίνουν το ένα μέσα στο άλλο. Μια στοίβα 68 ποτηριών έχει ύψος 208 cm και μια στοίβα 34 ποτηριών έχει ύψος 106 cm. Πόσο ύψος έχει κάθε ποτήρι και πόσο μια στοίβα 50 ποτηριών;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 320 215" className="w-full h-auto max-w-[270px] mx-auto block select-none font-sans" role="img" aria-label="Στοίβα 3 ποτηριών">
                  <polygon points="105,35 215,35 207,62 113,62" fill="#eff6ff" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
                  <polygon points="105,62 215,62 207,89 113,89" fill="#eff6ff" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
                  <polygon points="105,89 215,89 194,182 126,182" fill="#dbeafe" fillOpacity="0.65" stroke="#1e293b" strokeWidth="2.2" strokeLinejoin="round" />
                  <text x="160" y="203" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#334155">Στοίβα 3 ποτηριών</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                '1 cup: 8 cm; 50 cups: 154 cm',
                '1 cup: 6 cm; 50 cups: 152 cm',
                '1 cup: 10 cm; 50 cups: 158 cm',
                '1 cup: 8 cm; 50 cups: 160 cm'
              ]
            : [
                '1 ποτήρι: 8 cm· 50 ποτήρια: 154 cm',
                '1 ποτήρι: 6 cm· 50 ποτήρια: 152 cm',
                '1 ποτήρι: 10 cm· 50 ποτήρια: 158 cm',
                '1 ποτήρι: 8 cm· 50 ποτήρια: 160 cm'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="1 cup = 8 cm; 50 cups = 154 cm">
                  <rect x="25" y="16" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">34 extra cups add 208 － 106 ＝ 102 cm</text>
                  <text x="157.5" y="58" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Each nested step adds 102 : 34 ＝ 3 cm</text>

                  <rect x="310" y="16" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">1 cup ＝ 8 cm</text>
                  <text x="442.5" y="58" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">50 cups ＝ 154 cm ⭐</text>

                  <rect x="115" y="84" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="105" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">1 cup: 8 cm • 50 cups: 154 cm ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Adding 68 － 34 ＝ <strong>34 cups</strong> increases height by 208 － 106 ＝ <strong>102 cm</strong>, so each extra cup adds 102 : 34 ＝ <strong>3 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">1 cup ＝ 8 cm; 50 cups ＝ 154 cm.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="1 ποτήρι = 8 cm· 50 ποτήρια = 154 cm">
                  <rect x="25" y="16" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">34 ποτήρια προσθέτουν 208 － 106 ＝ 102 cm</text>
                  <text x="157.5" y="58" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Κάθε επιπλέον ποτήρι προσθέτει 102 : 34 ＝ 3 cm</text>

                  <rect x="310" y="16" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">1 ποτήρι ＝ 8 cm</text>
                  <text x="442.5" y="58" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">50 ποτήρια ＝ 154 cm ⭐</text>

                  <rect x="115" y="84" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="105" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">1 ποτήρι: 8 cm • 50 ποτήρια: 154 cm ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Τα 68 － 34 ＝ <strong>34 επιπλέον ποτήρια</strong> αυξάνουν το ύψος κατά 208 － 106 ＝ <strong>102 cm</strong>, άρα κάθε επιπλέον ποτήρι προσθέτει 102 : 34 ＝ <strong>3 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">1 ποτήρι ＝ 8 cm· 50 ποτήρια ＝ 154 cm.</div>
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
                The figure below is divided into 4 equal squares and a rectangle ABCD. The perimeter of the whole figure is 88 cm, and the perimeter of rectangle ABCD is 56 cm. What is the area of the whole figure, and what is the area of triangle ABC?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 440 230" className="w-full h-auto max-w-[390px] mx-auto block select-none font-sans" role="img" aria-label="Figure with 4 equal squares on left and right of rectangle ABCD and diagonal AC">
                  <rect x="45" y="45" width="75" height="150" fill="#dbeafe" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2" />
                  <line x1="45" y1="120" x2="120" y2="120" stroke="#1e293b" strokeWidth="2" />

                  <rect x="120" y="45" width="160" height="150" fill="#eff6ff" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.3" />
                  <line x1="120" y1="195" x2="280" y2="45" stroke="#1e293b" strokeWidth="2.2" />

                  <rect x="280" y="45" width="75" height="150" fill="#dbeafe" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2" />
                  <line x1="280" y1="120" x2="355" y2="120" stroke="#1e293b" strokeWidth="2" />

                  <text x="120" y="34" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>
                  <text x="280" y="34" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>
                  <text x="120" y="215" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>
                  <text x="280" y="215" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">B</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Το διπλανό σχήμα είναι χωρισμένο σε 4 ίσα τετράγωνα και ένα ορθογώνιο ΑΒΓΔ. Η περίμετρος του σχήματος είναι 88 cm και του ΑΒΓΔ είναι 56 cm. Ποιο είναι το εμβαδόν όλου του σχήματος και ποιο το εμβαδόν του τριγώνου ΑΒΓ;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 440 230" className="w-full h-auto max-w-[390px] mx-auto block select-none font-sans" role="img" aria-label="Σχήμα με 4 ίσα τετράγωνα αριστερά και δεξιά του ορθογωνίου ΑΒΓΔ και διαγώνιο ΑΓ">
                  <rect x="45" y="45" width="75" height="150" fill="#dbeafe" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2" />
                  <line x1="45" y1="120" x2="120" y2="120" stroke="#1e293b" strokeWidth="2" />

                  <rect x="120" y="45" width="160" height="150" fill="#eff6ff" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.3" />
                  <line x1="120" y1="195" x2="280" y2="45" stroke="#1e293b" strokeWidth="2.2" />

                  <rect x="280" y="45" width="75" height="150" fill="#dbeafe" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2" />
                  <line x1="280" y1="120" x2="355" y2="120" stroke="#1e293b" strokeWidth="2" />

                  <text x="120" y="34" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>
                  <text x="280" y="34" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>
                  <text x="120" y="215" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>
                  <text x="280" y="215" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Β</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                'Whole area=320 cm²; Area(ABC)=96 cm²',
                'Whole area=300 cm²; Area(ABC)=84 cm²',
                'Whole area=352 cm²; Area(ABC)=112 cm²',
                'Whole area=288 cm²; Area(ABC)=96 cm²'
              ]
            : [
                'Εμβ. σχήματος=320 cm²· Εμβ.(ΑΒΓ)=96 cm²',
                'Εμβ. σχήματος=300 cm²· Εμβ.(ΑΒΓ)=84 cm²',
                'Εμβ. σχήματος=352 cm²· Εμβ.(ΑΒΓ)=112 cm²',
                'Εμβ. σχήματος=288 cm²· Εμβ.(ΑΒΓ)=96 cm²'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Whole area = 320 cm², Area(ABC) = 96 cm²">
                  <rect x="35" y="34" width="48" height="96" fill="#dbeafe" stroke="#1e293b" strokeWidth="1.8" />
                  <line x1="35" y1="82" x2="83" y2="82" stroke="#1e293b" strokeWidth="1.8" />
                  <rect x="83" y="34" width="110" height="96" fill="#dcfce7" fillOpacity="0.6" stroke="#15803d" strokeWidth="2" />
                  <line x1="83" y1="130" x2="193" y2="34" stroke="#15803d" strokeWidth="2" />
                  <rect x="193" y="34" width="48" height="96" fill="#dbeafe" stroke="#1e293b" strokeWidth="1.8" />
                  <line x1="193" y1="82" x2="241" y2="82" stroke="#1e293b" strokeWidth="1.8" />

                  <text x="83" y="24" fontSize="11" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>
                  <text x="193" y="24" fontSize="11" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>
                  <text x="83" y="146" fontSize="11" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>
                  <text x="193" y="146" fontSize="11" fontWeight="black" textAnchor="middle" fill="#0f172a">B</text>
                  <text x="138" y="146" fontSize="11" fontWeight="black" textAnchor="middle" fill="#15803d">AB＝12</text>

                  <rect x="275" y="22" width="300" height="142" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="425" y="48" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">4 squares (4×16) ＋ ABCD (192) ＝ 320 cm²</text>
                  <text x="425" y="76" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">Square side ＝ 4 cm; AB ＝ 12 cm, BC ＝ 16 cm</text>
                  <text x="425" y="106" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Whole area ＝ 4×16 ＋ 12×16 ＝ 320 cm²</text>
                  <text x="425" y="136" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Area(ABC) ＝ (12 × 16) : 2 ＝ 96 cm² ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Each of the 4 small squares has side <strong>4 cm</strong> (area 16 cm² each), and rectangle ABCD measures 12 cm × 16 cm (area 192 cm²).</div>
                <div className="text-emerald-700 font-bold">Whole area ＝ 4 × 16 ＋ 192 ＝ 320 cm²; Area(ABC) ＝ <Frac num="1" den="2" /> × 12 × 16 ＝ 96 cm².</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Εμβαδόν σχήματος = 320 cm², Εμβαδόν ΑΒΓ = 96 cm²">
                  <rect x="35" y="34" width="48" height="96" fill="#dbeafe" stroke="#1e293b" strokeWidth="1.8" />
                  <line x1="35" y1="82" x2="83" y2="82" stroke="#1e293b" strokeWidth="1.8" />
                  <rect x="83" y="34" width="110" height="96" fill="#dcfce7" fillOpacity="0.6" stroke="#15803d" strokeWidth="2" />
                  <line x1="83" y1="130" x2="193" y2="34" stroke="#15803d" strokeWidth="2" />
                  <rect x="193" y="34" width="48" height="96" fill="#dbeafe" stroke="#1e293b" strokeWidth="1.8" />
                  <line x1="193" y1="82" x2="241" y2="82" stroke="#1e293b" strokeWidth="1.8" />

                  <text x="83" y="24" fontSize="11" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>
                  <text x="193" y="24" fontSize="11" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>
                  <text x="83" y="146" fontSize="11" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>
                  <text x="193" y="146" fontSize="11" fontWeight="black" textAnchor="middle" fill="#0f172a">Β</text>
                  <text x="138" y="146" fontSize="11" fontWeight="black" textAnchor="middle" fill="#15803d">ΑΒ＝12</text>

                  <rect x="275" y="22" width="300" height="142" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="425" y="48" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">Κάθε τετράγωνο έχει πλευρά 4 cm (εμβ. 16 cm²)</text>
                  <text x="425" y="76" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">Ορθογώνιο ΑΒΓΔ: 12 cm × 16 cm (εμβ. 192 cm²)</text>
                  <text x="425" y="106" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Εμβ. σχήματος ＝ 4×16 ＋ 192 ＝ 320 cm²</text>
                  <text x="425" y="136" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Εμβ.(ΑΒΓ) ＝ (12 × 16) : 2 ＝ 96 cm² ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Κάθε ένα από τα 4 τετράγωνα έχει πλευρά <strong>4 cm</strong> (εμβαδόν 16 cm² το καθένα) και το ορθογώνιο ΑΒΓΔ διαστάσεις 12 cm × 16 cm (εμβαδόν 192 cm²).</div>
                <div className="text-emerald-700 font-bold">Εμβαδόν σχήματος ＝ 4 × 16 ＋ 192 ＝ 320 cm²· Εμβαδόν ΑΒΓ ＝ <Frac num="1" den="2" /> × 12 × 16 ＝ 96 cm².</div>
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
                Pablo has 2 black counters, 1 blue counter, 1 green counter, 1 red counter, and 1 white counter. He wants to place them, one per square, in the 2×3 board below so that the two black counters are in squares that share neither a vertex nor a side. In how many different ways can he do this?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 270 140" className="w-full h-auto max-w-[230px] mx-auto block select-none" role="img" aria-label="2 by 3 grid">
                  {[0, 1].map((r) =>
                    [0, 1, 2].map((c) => (
                      <rect
                        key={`${r}-${c}`}
                        x={30 + c * 70}
                        y={20 + r * 50}
                        width="70"
                        height="50"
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
                Ο Πάμπλο έχει 2 μαύρες μάρκες, 1 μπλε, 1 πράσινη, 1 κόκκινη και 1 λευκή. Θέλει να τις τοποθετήσει, μία σε κάθε τετράγωνο, στον πίνακα 2×3 ώστε οι δύο μαύρες μάρκες να μην έχουν κοινή ούτε κορυφή ούτε πλευρά μεταξύ τους. Με πόσους διαφορετικούς τρόπους μπορεί να το κάνει;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 270 140" className="w-full h-auto max-w-[230px] mx-auto block select-none" role="img" aria-label="Πίνακας 2 επί 3">
                  {[0, 1].map((r) =>
                    [0, 1, 2].map((c) => (
                      <rect
                        key={`${r}-${c}`}
                        x={30 + c * 70}
                        y={20 + r * 50}
                        width="70"
                        height="50"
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
            ? ['48 ways', '72 ways', '96 ways', '120 ways']
            : ['48 τρόποι', '72 τρόποι', '96 τρόποι', '120 τρόποι'],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Non-adjacent pairs in 2x3 grid: 2 pairs x 4! = 48 ways">
                  {[0, 1].map((r) =>
                    [0, 1, 2].map((c) => {
                      const isBlack = (r === 0 && c === 0) || (r === 1 && c === 2);
                      return (
                        <g key={`${r}-${c}`}>
                          <rect x={30 + c * 42} y={24 + r * 42} width="42" height="42" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
                          {isBlack && <circle cx={51 + c * 42} cy={45 + r * 42} r="12" fill="#0f172a" />}
                        </g>
                      );
                    })
                  )}

                  <rect x="180" y="18" width="395" height="94" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="377.5" y="44" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Pairs sharing no edge or vertex: 2 pairs</text>
                  <text x="377.5" y="68" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">(top-left & bottom-right, or bottom-left & top-right)</text>
                  <text x="377.5" y="96" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">2 pairs × 4! (24) ＝ 48 ways ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• In a 2×3 grid, the only pairs of squares without a shared side or vertex are opposite corners: <strong>2 pairs</strong>.</div>
                <div className="text-emerald-700 font-bold">The 4 distinct colored counters fill the remaining 4 squares in 4! ＝ 24 ways ➔ 2 × 24 ＝ 48 ways.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Ζεύγη χωρίς κοινή πλευρά ή κορυφή σε πίνακα 2x3: 2 ζεύγη x 4! = 48 τρόποι">
                  {[0, 1].map((r) =>
                    [0, 1, 2].map((c) => {
                      const isBlack = (r === 0 && c === 0) || (r === 1 && c === 2);
                      return (
                        <g key={`${r}-${c}`}>
                          <rect x={30 + c * 42} y={24 + r * 42} width="42" height="42" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" />
                          {isBlack && <circle cx={51 + c * 42} cy={45 + r * 42} r="12" fill="#0f172a" />}
                        </g>
                      );
                    })
                  )}

                  <rect x="180" y="18" width="395" height="94" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="377.5" y="44" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Ζεύγη χωρίς κοινή πλευρά ή κορυφή: 2 ζεύγη</text>
                  <text x="377.5" y="68" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">(πάνω αριστερά & κάτω δεξιά, ή κάτω αριστερά & πάνω δεξιά)</text>
                  <text x="377.5" y="96" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">2 ζεύγη × 4! (24) ＝ 48 τρόποι ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Στον πίνακα 2×3, τα μόνα ζεύγη τετραγώνων χωρίς κοινή πλευρά ή κορυφή είναι τα διαγώνια άκρα: <strong>2 ζεύγη</strong>.</div>
                <div className="text-emerald-700 font-bold">Οι 4 διαφορετικές χρωματιστές μάρκες μπαίνουν στα υπόλοιπα 4 τετράγωνα με 4! ＝ 24 τρόπους ➔ 2 × 24 ＝ 48 τρόποι.</div>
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

export default function Nandu2023Page() {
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
        { '@type': 'ListItem', position: 3, name: t.schemaCurrent, item: `${baseUrl}/protipa/nandu-2023` }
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