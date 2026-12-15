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
    metaTitle: '33η Μαθηματική Ολυμπιάδα Ñandú (2024) – Και τα 3 Επίπεδα | LearnMaths.gr',
    metaDesc: 'Διαδραστικά τεστ από την 33η Μαθηματική Ολυμπιάδα Ñandú (2024) της Αργεντινής για Πρώτο, Δεύτερο και Τρίτο Επίπεδο το ένα κάτω από το άλλο, με 4 επιλογές και αναλυτικές λύσεις.',
    backText: 'Θέματα Προτύπων',
    heroBadge: '33Η ΜΑΘΗΜΑΤΙΚΗ ΟΛΥΜΠΙΑΔΑ ÑANDÚ (2024) • ΑΡΓΕΝΤΙΝΗ',
    heroTitle: 'Ολυμπιάδα Μαθηματικών Ñandú 2024 – Και τα 3 Επίπεδα',
    heroSubtitle: 'Δες και λύσε και τα 3 επίπεδα της 33ης Μαθηματικής Ολυμπιάδας Ñandú (2024) το ένα κάτω από το άλλο, με 4 απαντήσεις πολλαπλής επιλογής ανά θέμα, χρονόμετρο και αναλυτικές λύσεις με σχήματα.',
    answeredLabel: 'Απαντημένες:',
    scoringLabel: 'Βαθμολογία:',
    scoringValue: (pts, max) => `${pts} μόρια / σωστό (Άριστα: ${max})`,
    timerOn: "⏳ Χρονόμετρο: Ενεργό (60')",
    timerOff: '⏳ Χρονόμετρο: Ανενεργό',
    resultTitle: 'Ολοκλήρωση Τεστ Ñandú 2024!',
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
    schemaCurrent: 'Ολυμπιάδα Μαθηματικών Ñandú 2024'
  },
  en: {
    metaTitle: '33rd Ñandú Mathematics Olympiad (2024) – All 3 Levels | LearnMaths.gr',
    metaDesc: 'Interactive practice problems from the 33rd Argentine Ñandú Mathematics Olympiad (2024) across Primer, Segundo, and Tercer Nivel stacked vertically with 4 options and solutions.',
    backText: 'Model Schools Prep',
    heroBadge: '33RD ÑANDÚ MATHEMATICS OLYMPIAD (2024) • ARGENTINA',
    heroTitle: 'Ñandú Mathematics Olympiad 2024 – All 3 Levels',
    heroSubtitle: 'View and solve all 3 levels of the 33rd Ñandú Mathematics Olympiad (2024) stacked vertically, with 4 multiple-choice options per problem, timer, and step-by-step solutions with diagrams.',
    answeredLabel: 'Answered:',
    scoringLabel: 'Scoring:',
    scoringValue: (pts, max) => `${pts} pts / correct (Max: ${max})`,
    timerOn: "⏳ Timer: Active (60')",
    timerOff: '⏳ Timer: Disabled',
    resultTitle: 'Ñandú 2024 Test Completed!',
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
    schemaCurrent: 'Ñandú Mathematics Olympiad 2024'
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
            ? 'Juani and Bibi went to the vet to buy cat food, sold in bags or boxes. Juani bought 2 bags and 3 boxes for a total of 95 kg, and Bibi bought 4 bags and 7 boxes for a total of 205 kg. How many kg does 1 box hold, and how many kg does 1 bag hold?'
            : 'Ο Χουάνι και η Μπίμπι πήγαν στο κτηνιατρείο για να αγοράσουν τροφή για γάτες, που πωλείται σε σακούλες ή σε κουτιά. Ο Χουάνι αγόρασε 2 σακούλες και 3 κουτιά (συνολικά 95 kg) και η Μπίμπι 4 σακούλες και 7 κουτιά (συνολικά 205 kg). Πόσα kg έχει ένα κουτί και πόσα μια σακούλα;',
          options: isEn
            ? [
                '1 box: 25 kg; 1 bag: 10 kg',
                '1 box: 20 kg; 1 bag: 17.5 kg',
                '1 box: 25 kg; 1 bag: 12 kg',
                '1 box: 30 kg; 1 bag: 5 kg'
              ]
            : [
                '1 κουτί: 25 kg· 1 σακούλα: 10 kg',
                '1 κουτί: 20 kg· 1 σακούλα: 17,5 kg',
                '1 κουτί: 25 kg· 1 σακούλα: 12 kg',
                '1 κουτί: 30 kg· 1 σακούλα: 5 kg'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="2 bags + 3 boxes = 95 kg; 4 bags + 6 boxes = 190 kg; 1 box = 25 kg; 1 bag = 10 kg">
                  <rect x="25" y="16" width="260" height="56" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="155" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">2×(2 bags ＋ 3 boxes) ＝ 4 bags ＋ 6 boxes ＝ 190 kg</text>
                  <text x="155" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Bibi: 4 bags ＋ 7 boxes ＝ 205 kg</text>

                  <rect x="315" y="16" width="260" height="56" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="445" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">1 box ＝ 25 kg (3×25 ＝ 75 kg)</text>
                  <text x="445" y="58" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">2 bags ＝ 95 － 75 ＝ 20 ➔ 1 bag ＝ 10 kg</text>

                  <rect x="125" y="86" width="350" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="107" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">1 box ＝ 25 kg • 1 bag ＝ 10 kg ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Let <strong>b</strong> be the weight of 1 bag and <strong>k</strong> the weight of 1 box: 2b ＋ 3k ＝ 95 and 4b ＋ 7k ＝ 205.</div>
                <div>• Doubling the first gives 4b ＋ 6k ＝ 190; with <strong>k ＝ 25 kg</strong> we have 3k ＝ 75 kg and 2b ＝ 95 － 75 ＝ 20 kg ➔ <strong className="text-emerald-700">b ＝ 10 kg</strong>.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Υπολογισμός κιλών: 1 κουτί = 25 kg και 1 σακούλα = 10 kg">
                  <rect x="25" y="16" width="260" height="56" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="155" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Χουάνι: 2 σακ. ＋ 3 κουτ. ＝ 95 kg</text>
                  <text x="155" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Μπίμπι: 4 σακ. ＋ 7 κουτ. ＝ 205 kg</text>

                  <rect x="315" y="16" width="260" height="56" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="445" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">1 κουτί ＝ 25 kg (3×25 ＝ 75 kg)</text>
                  <text x="445" y="58" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">2 σακ. ＝ 95 － 75 ＝ 20 ➔ 1 σακ. ＝ 10 kg</text>

                  <rect x="125" y="86" width="350" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="107" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">1 κουτί ＝ 25 kg • 1 σακούλα ＝ 10 kg ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Έστω <strong>σ</strong> τα kg της σακούλας και <strong>κ</strong> τα kg του κουτιού: 2σ ＋ 3κ ＝ 95 και 4σ ＋ 7κ ＝ 205.</div>
                <div>• Διπλασιάζοντας του Χουάνι έχουμε 4σ ＋ 6κ ＝ 190· με <strong>κ ＝ 25 kg</strong> έχουμε 3κ ＝ 75 kg και 2σ ＝ 95 － 75 ＝ 20 kg ➔ <strong className="text-emerald-700">σ ＝ 10 kg</strong>.</div>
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
                In the figure below, ABC, ADF, BGE, and DEC are equilateral triangles, AD ＝ DC, BE ＝ EC, and the perimeter of ABC is 54 cm. What is the perimeter of ABED, and what is the perimeter of ABGF?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 460 255" className="w-full h-auto max-w-[410px] mx-auto block select-none font-sans" role="img" aria-label="Equilateral triangles ABC, ADF, and BGE">
                  <polygon
                    points="230,36 90,202 370,202"
                    fill="#eff6ff"
                    fillOpacity="0.6"
                    stroke="#1e293b"
                    strokeWidth="2.3"
                    strokeLinejoin="round"
                  />
                  <line x1="42" y1="142" x2="418" y2="142" stroke="#1e293b" strokeWidth="2.2" />
                  <polygon
                    points="42,142 141,142 90,202"
                    fill="#dbeafe"
                    fillOpacity="0.45"
                    stroke="#1e293b"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <polygon
                    points="319,142 418,142 370,202"
                    fill="#dbeafe"
                    fillOpacity="0.45"
                    stroke="#1e293b"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />

                  <text x="230" y="23" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>
                  <text x="26" y="146" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">F</text>
                  <text x="136" y="128" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>
                  <text x="324" y="128" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">E</text>
                  <text x="434" y="146" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">G</text>
                  <text x="82" y="226" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>
                  <text x="378" y="226" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">B</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Στο διπλανό σχήμα δίνονται: τα ΑΒΓ, ΑΔΦ, ΒΖΕ και ΔΕΓ είναι ισόπλευρα τρίγωνα, ΑΔ ＝ ΔΓ, ΒΕ ＝ ΕΓ και περίμετρος του ΑΒΓ ＝ 54 cm. Ποια είναι η περίμετρος του ΑΒΕΔ και ποια η περίμετρος του ΑΒΖΦ;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 460 255" className="w-full h-auto max-w-[410px] mx-auto block select-none font-sans" role="img" aria-label="Ισόπλευρα τρίγωνα ΑΒΓ, ΑΔΦ και ΒΖΕ">
                  <polygon
                    points="230,36 90,202 370,202"
                    fill="#eff6ff"
                    fillOpacity="0.6"
                    stroke="#1e293b"
                    strokeWidth="2.3"
                    strokeLinejoin="round"
                  />
                  <line x1="42" y1="142" x2="418" y2="142" stroke="#1e293b" strokeWidth="2.2" />
                  <polygon
                    points="42,142 141,142 90,202"
                    fill="#dbeafe"
                    fillOpacity="0.45"
                    stroke="#1e293b"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <polygon
                    points="319,142 418,142 370,202"
                    fill="#dbeafe"
                    fillOpacity="0.45"
                    stroke="#1e293b"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />

                  <text x="230" y="23" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>
                  <text x="26" y="146" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">Φ</text>
                  <text x="136" y="128" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>
                  <text x="324" y="128" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">Ε</text>
                  <text x="434" y="146" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">Ζ</text>
                  <text x="82" y="226" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>
                  <text x="378" y="226" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">Β</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                'Perim(ABED)=45 cm; Perim(ABGF)=63 cm',
                'Perim(ABED)=54 cm; Perim(ABGF)=72 cm',
                'Perim(ABED)=36 cm; Perim(ABGF)=54 cm',
                'Perim(ABED)=48 cm; Perim(ABGF)=60 cm'
              ]
            : [
                'Περ.(ΑΒΕΔ)=45 cm· Περ.(ΑΒΖΦ)=63 cm',
                'Περ.(ΑΒΕΔ)=54 cm· Περ.(ΑΒΖΦ)=72 cm',
                'Περ.(ΑΒΕΔ)=36 cm· Περ.(ΑΒΖΦ)=54 cm',
                'Περ.(ΑΒΕΔ)=48 cm· Περ.(ΑΒΖΦ)=60 cm'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 195" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Solved diagram with vertices A, B, C, D, E, F, G and side lengths 18 cm and 9 cm">
                  <polygon points="150,30 60,155 240,155" fill="#dcfce7" fillOpacity="0.55" stroke="#15803d" strokeWidth="2.2" strokeLinejoin="round" />
                  <line x1="28" y1="108" x2="272" y2="108" stroke="#1e293b" strokeWidth="2" />
                  <polygon points="28,108 94,108 60,155" fill="#dbeafe" fillOpacity="0.55" stroke="#1d4ed8" strokeWidth="1.8" strokeLinejoin="round" />
                  <polygon points="206,108 272,108 240,155" fill="#dbeafe" fillOpacity="0.55" stroke="#1d4ed8" strokeWidth="1.8" strokeLinejoin="round" />

                  <text x="150" y="19" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>
                  <text x="16" y="112" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">F</text>
                  <text x="90" y="96" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>
                  <text x="210" y="96" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">E</text>
                  <text x="284" y="112" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">G</text>
                  <text x="52" y="173" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>
                  <text x="248" y="173" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">B</text>

                  <text x="150" y="175" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#14532d">AB ＝ 18 cm</text>
                  <text x="150" y="102" fontSize="10.5" fontWeight="bold" textAnchor="middle" fill="#15803d">9</text>
                  <text x="61" y="102" fontSize="10.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">9</text>
                  <text x="239" y="102" fontSize="10.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">9</text>
                  <text x="108" y="68" fontSize="10.5" fontWeight="bold" fill="#1d4ed8">9</text>
                  <text x="67" y="135" fontSize="10.5" fontWeight="bold" fill="#1d4ed8">9</text>
                  <text x="192" y="68" fontSize="10.5" fontWeight="bold" fill="#1d4ed8">9</text>
                  <text x="233" y="135" fontSize="10.5" fontWeight="bold" fill="#1d4ed8">9</text>

                  <rect x="305" y="24" width="270" height="146" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="440" y="52" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">ABC side ＝ 54 : 3 ＝ 18 cm</text>
                  <text x="440" y="78" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">AD ＝ AE ＝ BE ＝ BG ＝ 9 cm</text>
                  <text x="440" y="108" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Perim(ABED) ＝ 18＋9＋9＋9 ＝ 45 cm</text>
                  <text x="440" y="138" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Perim(ABGF) ＝ 18＋9＋27＋9 ＝ 63 cm ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Side of equilateral triangle ABC: 54 : 3 ＝ <strong>18 cm</strong>.</div>
                <div>• Since AD ＝ DC and BE ＝ EC, each half is 18 : 2 ＝ <strong>9 cm</strong>, so small equilateral triangles have side <strong>9 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Perim(ABED) ＝ 18 ＋ 9 ＋ 9 ＋ 9 ＝ 45 cm; Perim(ABGF) ＝ 18 ＋ 9 ＋ (9 ＋ 9 ＋ 9) ＋ 9 ＝ 63 cm.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 195" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Λυμένο σχήμα με κορυφές Α, Β, Γ, Δ, Ε, Φ, Ζ και πλευρές 18 cm και 9 cm">
                  <polygon points="150,30 60,155 240,155" fill="#dcfce7" fillOpacity="0.55" stroke="#15803d" strokeWidth="2.2" strokeLinejoin="round" />
                  <line x1="28" y1="108" x2="272" y2="108" stroke="#1e293b" strokeWidth="2" />
                  <polygon points="28,108 94,108 60,155" fill="#dbeafe" fillOpacity="0.55" stroke="#1d4ed8" strokeWidth="1.8" strokeLinejoin="round" />
                  <polygon points="206,108 272,108 240,155" fill="#dbeafe" fillOpacity="0.55" stroke="#1d4ed8" strokeWidth="1.8" strokeLinejoin="round" />

                  <text x="150" y="19" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>
                  <text x="16" y="112" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">Φ</text>
                  <text x="90" y="96" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>
                  <text x="210" y="96" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">Ε</text>
                  <text x="284" y="112" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">Ζ</text>
                  <text x="52" y="173" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>
                  <text x="248" y="173" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">Β</text>

                  <text x="150" y="175" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#14532d">ΑΒ ＝ 18 cm</text>
                  <text x="150" y="102" fontSize="10.5" fontWeight="bold" textAnchor="middle" fill="#15803d">9</text>
                  <text x="61" y="102" fontSize="10.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">9</text>
                  <text x="239" y="102" fontSize="10.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">9</text>
                  <text x="108" y="68" fontSize="10.5" fontWeight="bold" fill="#1d4ed8">9</text>
                  <text x="67" y="135" fontSize="10.5" fontWeight="bold" fill="#1d4ed8">9</text>
                  <text x="192" y="68" fontSize="10.5" fontWeight="bold" fill="#1d4ed8">9</text>
                  <text x="233" y="135" fontSize="10.5" fontWeight="bold" fill="#1d4ed8">9</text>

                  <rect x="305" y="24" width="270" height="146" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="440" y="52" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Πλευρά ΑΒΓ ＝ 54 : 3 ＝ 18 cm</text>
                  <text x="440" y="78" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">ΑΔ ＝ ΑΕ ＝ ΒΕ ＝ ΒΖ ＝ 9 cm</text>
                  <text x="440" y="108" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Περ.(ΑΒΕΔ) ＝ 18＋9＋9＋9 ＝ 45 cm</text>
                  <text x="440" y="138" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Περ.(ΑΒΖΦ) ＝ 18＋9＋27＋9 ＝ 63 cm ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Πλευρά ισόπλευρου τριγώνου ΑΒΓ: 54 : 3 ＝ <strong>18 cm</strong>.</div>
                <div>• Επειδή ΑΔ ＝ ΔΓ και ΒΕ ＝ ΕΓ, κάθε μισό είναι 18 : 2 ＝ <strong>9 cm</strong>, άρα και τα μικρά ισόπλευρα έχουν πλευρά <strong>9 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Περ.(ΑΒΕΔ) ＝ 18 ＋ 9 ＋ 9 ＋ 9 ＝ 45 cm· Περ.(ΑΒΖΦ) ＝ 18 ＋ 9 ＋ (9 ＋ 9 ＋ 9) ＋ 9 ＝ 63 cm.</div>
              </div>
            </div>
          )
        },
        {
          key: 'L1-Q3',
          numberLabel: 3,
          group: isEn ? LEVELS[0].badgeEn : LEVELS[0].badgeEl,
          prompt: isEn
            ? 'Using the digits 3, 4, 5, 6, 7, Javi lists all 3-digit numbers that are odd and have all digits different. How many numbers are in Javi’s list?'
            : 'Με τα ψηφία 3, 4, 5, 6, 7 ο Χάβι γράφει τη λίστα όλων των τριψήφιων αριθμών που είναι περιττοί και έχουν όλα τα ψηφία τους διαφορετικά. Πόσους αριθμούς έχει η λίστα του Χάβι;',
          options: isEn
            ? ['24 numbers', '36 numbers', '48 numbers', '60 numbers']
            : ['24 αριθμούς', '36 αριθμούς', '48 αριθμούς', '60 αριθμούς'],
          correctKey: 'B',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="3-digit odd numbers with distinct digits from 3, 4, 5, 6, 7: 4 hundreds x 3 tens x 3 units = 36">
                  <rect x="35" y="20" width="150" height="52" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="110" y="42" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Hundreds (4 choices)</text>
                  <text x="110" y="61" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1d4ed8">any except units digit</text>

                  <rect x="210" y="20" width="150" height="52" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
                  <text x="285" y="42" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Tens (3 choices)</text>
                  <text x="285" y="61" fontSize="12" fontWeight="black" textAnchor="middle" fill="#b45309">remaining digits</text>

                  <rect x="385" y="20" width="180" height="52" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="475" y="42" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Units (3 odd: 3, 5, 7)</text>
                  <text x="475" y="61" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">4 × 3 × 3 ＝ 36 ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">Each odd ending (3, 5, 7) gives 4 × 3 ＝ 12 numbers ➔ 3 × 12 ＝ 36</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Odd units digit can be 3, 5, or 7 (<strong>3</strong> choices).</div>
                <div>• For each units choice, <strong>4</strong> digits remain for hundreds and <strong>3</strong> for tens ➔ 4 × 3 ＝ <strong>12</strong> numbers.</div>
                <div className="text-emerald-700 font-bold">Total: 3 × 12 ＝ 36 numbers.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Τριψήφιοι περιττοί με διαφορετικά ψηφία από 3, 4, 5, 6, 7: 4 εκατοντάδες x 3 δεκάδες x 3 μονάδες = 36">
                  <rect x="35" y="20" width="150" height="52" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="110" y="42" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Εκατοντάδες (4)</text>
                  <text x="110" y="61" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1d4ed8">εκτός ψηφίου μονάδων</text>

                  <rect x="210" y="20" width="150" height="52" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
                  <text x="285" y="42" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Δεκάδες (3)</text>
                  <text x="285" y="61" fontSize="12" fontWeight="black" textAnchor="middle" fill="#b45309">υπόλοιπα ψηφία</text>

                  <rect x="385" y="20" width="180" height="52" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="475" y="42" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Μονάδες (3, 5, 7)</text>
                  <text x="475" y="61" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">4 × 3 × 3 ＝ 36 ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">Κάθε περιττή κατάληξη (3, 5, 7) δίνει 4 × 3 ＝ 12 αριθμούς ➔ 3 × 12 ＝ 36</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Το ψηφίο των μονάδων μπορεί να είναι 3, 5 ή 7 (<strong>3</strong> επιλογές).</div>
                <div>• Για κάθε επιλογή μονάδων μένουν <strong>4</strong> ψηφία για τις εκατοντάδες και <strong>3</strong> για τις δεκάδες ➔ 4 × 3 ＝ <strong>12</strong> αριθμοί.</div>
                <div className="text-emerald-700 font-bold">Σύνολο: 3 × 12 ＝ 36 αριθμοί.</div>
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
          prompt: isEn ? (
            <span>
              Lucas has a box of stickers. He gives <Frac num="1" den="2" /> to his brother and <Frac num="1" den="6" /> to his sister, leaving 142 stickers. How many stickers did Lucas originally have in the box, and how many did he give to his sister?
            </span>
          ) : (
            <span>
              Ο Λούκας έχει ένα κουτί με αυτοκόλλητα. Χαρίζει τα <Frac num="1" den="2" /> στον αδερφό του και το <Frac num="1" den="6" /> στην αδερφή του, και του μένουν 142 αυτοκόλλητα. Πόσα αυτοκόλλητα είχε αρχικά στο κουτί και πόσα χάρισε στην αδερφή του;
            </span>
          ),
          options: isEn
            ? [
                'Initial: 426; Sister: 71',
                'Initial: 384; Sister: 64',
                'Initial: 456; Sister: 76',
                'Initial: 360; Sister: 60'
              ]
            : [
                'Αρχικά: 426· Αδερφή: 71',
                'Αρχικά: 384· Αδερφή: 64',
                'Αρχικά: 456· Αδερφή: 76',
                'Αρχικά: 360· Αδερφή: 60'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="6 sixths total: 3/6 brother, 1/6 sister (71), 2/6 remaining (142)">
                  {[0, 1, 2, 3, 4, 5].map((i) => {
                    const fill = i < 3 ? '#dbeafe' : i === 3 ? '#fef3c7' : '#86efac';
                    const stroke = i < 3 ? '#2563eb' : i === 3 ? '#d97706' : '#15803d';
                    return (
                      <rect key={i} x={35 + i * 88} y="22" width="82" height="40" rx="7" fill={fill} stroke={stroke} strokeWidth="1.8" />
                    );
                  })}
                  <text x="164" y="47" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1e3a8a">Brother (3/6)</text>
                  <text x="340" y="47" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#92400e">Sister: 71</text>
                  <text x="472" y="47" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#14532d">Left: 142 (2/6)</text>

                  <rect x="115" y="78" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="99" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">1/6 ＝ 142 : 2 ＝ 71 • Initial ＝ 6 × 71 ＝ 426 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Brother gets <Frac num="3" den="6" /> and sister gets <Frac num="1" den="6" />, leaving <Frac num="2" den="6" /> (＝ <Frac num="1" den="3" />) of the box.</div>
                <div className="text-emerald-700 font-bold">
                  <Frac num="2" den="6" /> ＝ 142 ➔ Sister (<Frac num="1" den="6" />) ＝ 71 stickers; Initial ＝ 6 × 71 ＝ 426 stickers.
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="6 έκτα σύνολο: 3/6 αδερφός, 1/6 αδερφή (71), 2/6 υπόλοιπο (142)">
                  {[0, 1, 2, 3, 4, 5].map((i) => {
                    const fill = i < 3 ? '#dbeafe' : i === 3 ? '#fef3c7' : '#86efac';
                    const stroke = i < 3 ? '#2563eb' : i === 3 ? '#d97706' : '#15803d';
                    return (
                      <rect key={i} x={35 + i * 88} y="22" width="82" height="40" rx="7" fill={fill} stroke={stroke} strokeWidth="1.8" />
                    );
                  })}
                  <text x="164" y="47" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1e3a8a">Αδερφός (3/6)</text>
                  <text x="340" y="47" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#92400e">Αδερφή: 71</text>
                  <text x="472" y="47" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#14532d">Μένουν: 142 (2/6)</text>

                  <rect x="115" y="78" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="99" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">1/6 ＝ 142 : 2 ＝ 71 • Αρχικά ＝ 6 × 71 ＝ 426 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Ο αδερφός παίρνει <Frac num="3" den="6" /> και η αδερφή <Frac num="1" den="6" />, άρα μένουν τα <Frac num="2" den="6" /> (＝ <Frac num="1" den="3" />) του κουτιού.</div>
                <div className="text-emerald-700 font-bold">
                  <Frac num="2" den="6" /> ＝ 142 ➔ Αδερφή (<Frac num="1" den="6" />) ＝ 71 αυτοκόλλητα· Αρχικά ＝ 6 × 71 ＝ 426 αυτοκόλλητα.
                </div>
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
                In the figure, ABCD and EFGH are rectangles, each of the four corners of ABCD has a 7 cm square, perimeter of EFGH is 92 cm, and AB ＝ EH. What is the perimeter of ABCD, and what is the area of rectangle EFGH?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 380 275" className="w-full h-auto max-w-[330px] mx-auto block select-none font-sans" role="img" aria-label="Rectangle ABCD with four 7 cm corner squares framing inner rectangle EFGH">
                  <rect x="55" y="25" width="270" height="220" fill="#eff6ff" fillOpacity="0.5" stroke="#1e293b" strokeWidth="2.3" />
                  <rect x="95" y="65" width="190" height="140" fill="#fef3c7" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.2" />
                  <line x1="95" y1="25" x2="95" y2="245" stroke="#475569" strokeWidth="1.5" />
                  <line x1="285" y1="25" x2="285" y2="245" stroke="#475569" strokeWidth="1.5" />
                  <line x1="55" y1="65" x2="325" y2="65" stroke="#475569" strokeWidth="1.5" />
                  <line x1="55" y1="205" x2="325" y2="205" stroke="#475569" strokeWidth="1.5" />

                  <text x="50" y="18" fontSize="13.5" fontWeight="black" fill="#0f172a">D</text>
                  <text x="330" y="18" fontSize="13.5" fontWeight="black" fill="#0f172a">C</text>
                  <text x="50" y="264" fontSize="13.5" fontWeight="black" fill="#0f172a">A</text>
                  <text x="330" y="264" fontSize="13.5" fontWeight="black" fill="#0f172a">B</text>
                  <text x="108" y="84" fontSize="13" fontWeight="black" fill="#0f172a">H</text>
                  <text x="266" y="84" fontSize="13" fontWeight="black" fill="#0f172a">G</text>
                  <text x="108" y="196" fontSize="13" fontWeight="black" fill="#0f172a">E</text>
                  <text x="266" y="196" fontSize="13" fontWeight="black" fill="#0f172a">F</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Στο διπλανό σχήμα δίνονται: τα ΑΒΓΔ και ΕΖΗΘ είναι ορθογώνια, σε καθεμία από τις 4 γωνίες του ΑΒΓΔ υπάρχει τετράγωνο πλευράς 7 cm, περίμετρος ΕΖΗΘ ＝ 92 cm και ΑΒ ＝ ΕΘ. Ποια είναι η περίμετρος του ΑΒΓΔ και ποιο το εμβαδόν του ΕΖΗΘ;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 380 275" className="w-full h-auto max-w-[330px] mx-auto block select-none font-sans" role="img" aria-label="Ορθογώνιο ΑΒΓΔ με τέσσερα γωνιακά τετράγωνα 7 cm και εσωτερικό ορθογώνιο ΕΖΗΘ">
                  <rect x="55" y="25" width="270" height="220" fill="#eff6ff" fillOpacity="0.5" stroke="#1e293b" strokeWidth="2.3" />
                  <rect x="95" y="65" width="190" height="140" fill="#fef3c7" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.2" />
                  <line x1="95" y1="25" x2="95" y2="245" stroke="#475569" strokeWidth="1.5" />
                  <line x1="285" y1="25" x2="285" y2="245" stroke="#475569" strokeWidth="1.5" />
                  <line x1="55" y1="65" x2="325" y2="65" stroke="#475569" strokeWidth="1.5" />
                  <line x1="55" y1="205" x2="325" y2="205" stroke="#475569" strokeWidth="1.5" />

                  <text x="50" y="18" fontSize="13.5" fontWeight="black" fill="#0f172a">Δ</text>
                  <text x="330" y="18" fontSize="13.5" fontWeight="black" fill="#0f172a">Γ</text>
                  <text x="50" y="264" fontSize="13.5" fontWeight="black" fill="#0f172a">Α</text>
                  <text x="330" y="264" fontSize="13.5" fontWeight="black" fill="#0f172a">Β</text>
                  <text x="108" y="84" fontSize="13" fontWeight="black" fill="#0f172a">Θ</text>
                  <text x="266" y="84" fontSize="13" fontWeight="black" fill="#0f172a">Η</text>
                  <text x="108" y="196" fontSize="13" fontWeight="black" fill="#0f172a">Ε</text>
                  <text x="266" y="196" fontSize="13" fontWeight="black" fill="#0f172a">Ζ</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                'Perim(ABCD)=148 cm; Area(EFGH)=480 cm²',
                'Perim(ABCD)=136 cm; Area(EFGH)=420 cm²',
                'Perim(ABCD)=156 cm; Area(EFGH)=520 cm²',
                'Perim(ABCD)=148 cm; Area(EFGH)=450 cm²'
              ]
            : [
                'Περ.(ΑΒΓΔ)=148 cm· Εμβ.(ΕΖΗΘ)=480 cm²',
                'Περ.(ΑΒΓΔ)=136 cm· Εμβ.(ΕΖΗΘ)=420 cm²',
                'Περ.(ΑΒΓΔ)=156 cm· Εμβ.(ΕΖΗΘ)=520 cm²',
                'Περ.(ΑΒΓΔ)=148 cm· Εμβ.(ΕΖΗΘ)=450 cm²'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="EH = 30 cm, EF = 16 cm, Perim(ABCD) = 92 + 8*7 = 148 cm, Area(EFGH) = 30 * 16 = 480 cm²">
                  <rect x="45" y="24" width="210" height="136" fill="#eff6ff" stroke="#1e293b" strokeWidth="2" />
                  <rect x="75" y="48" width="150" height="88" fill="#dcfce7" stroke="#15803d" strokeWidth="2" />
                  <text x="150" y="64" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#14532d">EH ＝ 30 cm</text>
                  <text x="150" y="98" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">480 cm²</text>
                  <text x="235" y="96" fontSize="11.5" fontWeight="black" fill="#14532d">16</text>

                  <rect x="295" y="24" width="280" height="136" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="435" y="52" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Perim(ABCD) ＝ 92 ＋ 8 × 7 ＝ 148 cm</text>
                  <text x="435" y="80" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">EH ＋ EF ＝ 92 : 2 ＝ 46; EH ＝ 30 ➔ EF ＝ 16</text>
                  <text x="435" y="116" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">Area(EFGH) ＝ 30 × 16 ＝ 480 cm² ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Each side of ABCD exceeds the corresponding side of EFGH by 2 × 7 ＝ 14 cm, so Perim(ABCD) ＝ 92 ＋ 4 × 14 ＝ <strong>148 cm</strong>.</div>
                <div>• Semi-perimeter of EFGH is 92 : 2 ＝ 46 cm; since EH ＝ AB ＝ 30 cm, EF ＝ 46 － 30 ＝ <strong>16 cm</strong> ➔ <strong className="text-emerald-700">Area(EFGH) ＝ 30 × 16 ＝ 480 cm²</strong>.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="ΕΘ = 30 cm, ΕΖ = 16 cm, Περ.(ΑΒΓΔ) = 92 + 8*7 = 148 cm, Εμβ.(ΕΖΗΘ) = 30 * 16 = 480 cm²">
                  <rect x="45" y="24" width="210" height="136" fill="#eff6ff" stroke="#1e293b" strokeWidth="2" />
                  <rect x="75" y="48" width="150" height="88" fill="#dcfce7" stroke="#15803d" strokeWidth="2" />
                  <text x="150" y="64" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#14532d">ΕΘ ＝ 30 cm</text>
                  <text x="150" y="98" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">480 cm²</text>
                  <text x="235" y="96" fontSize="11.5" fontWeight="black" fill="#14532d">16</text>

                  <rect x="295" y="24" width="280" height="136" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="435" y="52" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Περ.(ΑΒΓΔ) ＝ 92 ＋ 8 × 7 ＝ 148 cm</text>
                  <text x="435" y="80" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">ΕΘ ＋ ΕΖ ＝ 92 : 2 ＝ 46· ΕΘ ＝ 30 ➔ ΕΖ ＝ 16</text>
                  <text x="435" y="116" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">Εμβ.(ΕΖΗΘ) ＝ 30 × 16 ＝ 480 cm² ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Κάθε πλευρά του ΑΒΓΔ υπερβαίνει την αντίστοιχη του ΕΖΗΘ κατά 2 × 7 ＝ 14 cm, άρα Περ.(ΑΒΓΔ) ＝ 92 ＋ 4 × 14 ＝ <strong>148 cm</strong>.</div>
                <div>• Η ημιπερίμετρος του ΕΖΗΘ είναι 92 : 2 ＝ 46 cm· αφού ΕΘ ＝ ΑΒ ＝ 30 cm, ΕΖ ＝ 46 － 30 ＝ <strong>16 cm</strong> ➔ <strong className="text-emerald-700">Εμβ.(ΕΖΗΘ) ＝ 30 × 16 ＝ 480 cm²</strong>.</div>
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
                Manú has 4 triangular counters, 3 square counters, and 2 round counters. He wants to place them in the 9 numbered squares below (one per square) so that all 4 triangular counters occupy odd-numbered squares (1, 3, 5, 7, 9). In how many ways can he do this?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 540 72" className="w-full h-auto max-w-[500px] mx-auto block select-none font-sans" role="img" aria-label="Numbered strip from 1 to 9">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n, idx) => (
                    <g key={n}>
                      <rect x={15 + idx * 56} y="12" width="56" height="46" fill={n % 2 === 1 ? '#eff6ff' : '#ffffff'} stroke="#1e293b" strokeWidth="2" />
                      <text x={43 + idx * 56} y="41" fontSize="15" fontWeight="black" textAnchor="middle" fill="#0f172a">{n}</text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Ο Μανού έχει 4 τριγωνικές μάρκες, 3 τετράγωνες και 2 στρογγυλές. Θέλει να τις τοποθετήσει στα 9 αριθμημένα τετράγωνα (μία σε κάθε τετράγωνο) ώστε όλες οι τριγωνικές μάρκες να μπουν σε τετράγωνα με περιττούς αριθμούς (1, 3, 5, 7, 9). Με πόσους τρόπους μπορεί να το κάνει;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 540 72" className="w-full h-auto max-w-[500px] mx-auto block select-none font-sans" role="img" aria-label="Αριθμημένος πίνακας από το 1 έως το 9">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n, idx) => (
                    <g key={n}>
                      <rect x={15 + idx * 56} y="12" width="56" height="46" fill={n % 2 === 1 ? '#eff6ff' : '#ffffff'} stroke="#1e293b" strokeWidth="2" />
                      <text x={43 + idx * 56} y="41" fontSize="15" fontWeight="black" textAnchor="middle" fill="#0f172a">{n}</text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? ['300 ways', '420 ways', '600 ways', '840 ways']
            : ['300 τρόποι', '420 τρόποι', '600 τρόποι', '840 τρόποι'],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="5 odd squares for 4 triangles (5 ways), remaining 5 squares permute 3 squares and 2 rounds: 5 x 60 = 300 ways">
                  <rect x="25" y="18" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">4 triangles in 5 odd squares: 5 ways</text>
                  <text x="157.5" y="60" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Remaining 5 squares: 60 arrangements</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Product of choices: 5 × 60</text>
                  <text x="442.5" y="60" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">300 ways ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">5 choices for the unused odd square × 60 arrangements of the remaining 5 counters ＝ 300</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• There are <strong>5</strong> odd squares (1, 3, 5, 7, 9), so <strong>5</strong> choices for which odd square stays free of triangles.</div>
                <div className="text-emerald-700 font-bold">Multiplying the 5 odd-square choices by the 60 arrangements of the remaining 5 counters gives 300 ways.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="5 περιττά τετράγωνα για τις 4 τριγωνικές μάρκες: 5 επιλογές x 60 διατάξεις = 300 τρόποι">
                  <rect x="25" y="18" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">4 τρίγωνα σε 5 περιττά: 5 επιλογές</text>
                  <text x="157.5" y="60" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Υπόλοιπες 5 θέσεις: 60 διατάξεις</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Γινόμενο επιλογών: 5 × 60</text>
                  <text x="442.5" y="60" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">300 τρόποι ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">5 τρόποι επιλογής του περιττού τετραγώνου χωρίς τρίγωνο × 60 διατάξεις ＝ 300</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Υπάρχουν <strong>5</strong> περιττά τετράγωνα (1, 3, 5, 7, 9), άρα <strong>5</strong> επιλογές για το ποιο περιττό θα μείνει χωρίς τριγωνική μάρκα.</div>
                <div className="text-emerald-700 font-bold">Πολλαπλασιάζοντας τις 5 επιλογές με τους 60 τρόπους τοποθέτησης των υπολοίπων 5 μαρκών προκύπτουν 300 τρόποι.</div>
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
              In the school cafeteria, from the weekly orange juice supply: on Monday <Frac num="1" den="4" /> was used, on Tuesday <Frac num="1" den="2" /> of what remained, and on Wednesday <Frac num="1" den="3" /> of what remained, leaving 42 liters. How many liters of orange juice were there initially, and how many liters were used on Wednesday?
            </span>
          ) : (
            <span>
              Στην τραπεζαρία του σχολείου, από την ποσότητα χυμού πορτοκαλιού της εβδομάδας: τη Δευτέρα χρησιμοποιήθηκε το <Frac num="1" den="4" />, την Τρίτη το <Frac num="1" den="2" /> όσων απέμειναν και την Τετάρτη το <Frac num="1" den="3" /> όσων απέμειναν, και έμειναν 42 λίτρα. Πόσα λίτρα υπήρχαν αρχικά και πόσα χρησιμοποιήθηκαν την Τετάρτη;
            </span>
          ),
          options: isEn
            ? [
                'Initial: 168 L; Wednesday: 21 L',
                'Initial: 144 L; Wednesday: 18 L',
                'Initial: 192 L; Wednesday: 24 L',
                'Initial: 126 L; Wednesday: 21 L'
              ]
            : [
                'Αρχικά: 168 L· Τετάρτη: 21 L',
                'Αρχικά: 144 L· Τετάρτη: 18 L',
                'Αρχικά: 192 L· Τετάρτη: 24 L',
                'Αρχικά: 126 L· Τετάρτη: 21 L'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 620 205" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Four large juice jugs showing step-by-step levels: 168 L initial, 126 L after Monday, 63 L after Tuesday, and 42 L left after Wednesday using 21 L">
                  {[
                    { x: 22, title: 'Start', level: '168 L', note: '100% (4/4)', fillRatio: 1, color: '#fb923c', stroke: '#c2410c', text: '#7c2d12' },
                    { x: 174, title: 'After Mon', level: '126 L', note: '-1/4 (-42 L)', fillRatio: 0.75, color: '#fbbf24', stroke: '#b45309', text: '#78350f' },
                    { x: 326, title: 'After Tue', level: '63 L', note: '-1/2 (-63 L)', fillRatio: 0.375, color: '#38bdf8', stroke: '#0369a1', text: '#0c4a6e' },
                    { x: 478, title: 'After Wed', level: '42 L', note: 'Wed: -21 L (1/3)', fillRatio: 0.25, color: '#4ade80', stroke: '#15803d', text: '#14532d' }
                  ].map((jug, idx) => {
                    const jugTop = 44;
                    const jugHeight = 112;
                    const fillH = jugHeight * jug.fillRatio;
                    const fillY = jugTop + jugHeight - fillH;
                    const clipId = `jug-clip-en-${idx}`;

                    return (
                      <g key={idx}>
                        <defs>
                          <clipPath id={clipId}>
                            <path d={`M ${jug.x + 16} ${jugTop} L ${jug.x + 84} ${jugTop} L ${jug.x + 96} ${jugTop + jugHeight} Q ${jug.x + 96} ${jugTop + jugHeight + 10} ${jug.x + 84} ${jugTop + jugHeight + 10} L ${jug.x + 16} ${jugTop + jugHeight + 10} Q ${jug.x + 4} ${jugTop + jugHeight + 10} ${jug.x + 4} ${jugTop + jugHeight} Z`} />
                          </clipPath>
                        </defs>

                        <text x={jug.x + 50} y="20" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">
                          {jug.title}
                        </text>

                        <rect x={jug.x + 28} y="32" width="44" height="12" rx="4" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2" />

                        <path
                          d={`M ${jug.x + 16} ${jugTop} L ${jug.x + 84} ${jugTop} L ${jug.x + 96} ${jugTop + jugHeight} Q ${jug.x + 96} ${jugTop + jugHeight + 10} ${jug.x + 84} ${jugTop + jugHeight + 10} L ${jug.x + 16} ${jugTop + jugHeight + 10} Q ${jug.x + 4} ${jugTop + jugHeight + 10} ${jug.x + 4} ${jugTop + jugHeight} Z`}
                          fill="#f8fafc"
                          stroke="#1e293b"
                          strokeWidth="2.2"
                        />

                        <g clipPath={`url(#${clipId})`}>
                          <rect x={jug.x + 2} y={fillY} width="96" height={fillH + 14} fill={jug.color} fillOpacity="0.82" />
                          <line x1={jug.x + 4} y1={fillY} x2={jug.x + 96} y2={fillY} stroke={jug.stroke} strokeWidth="2.5" />
                        </g>

                        {[0.25, 0.5, 0.75].map((mark, mIdx) => {
                          const my = jugTop + jugHeight * (1 - mark);
                          return (
                            <line
                              key={mIdx}
                              x1={jug.x + 10}
                              y1={my}
                              x2={jug.x + 22}
                              y2={my}
                              stroke="#64748b"
                              strokeWidth="1.3"
                            />
                          );
                        })}

                        <text x={jug.x + 50} y={jugTop + 66} fontSize="14.5" fontWeight="black" textAnchor="middle" fill={jug.text}>
                          {jug.level}
                        </text>

                        <text x={jug.x + 50} y="184" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#334155">
                          {jug.note}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>
                  • On Wednesday, <Frac num="1" den="3" /> was used and <Frac num="2" den="3" /> (＝ 42 L) remained ➔ <strong className="text-emerald-700">21 L</strong> used on Wednesday and 63 L left after Tuesday.
                </div>
                <div>
                  • 63 L was <Frac num="1" den="2" /> of Monday's remainder (126 L), which was <Frac num="3" den="4" /> of initial juice ➔ <strong className="text-emerald-700">168 L</strong> initially.
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 620 205" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Τέσσερις μεγάλες κανάτες χυμού ανά στάδιο: 168 L αρχικά, 126 L μετά τη Δευτέρα, 63 L μετά την Τρίτη και 42 L μετά την Τετάρτη (χρησιμοποιήθηκαν 21 L)">
                  {[
                    { x: 22, title: 'Αρχικά', level: '168 L', note: 'Σύνολο (4/4)', fillRatio: 1, color: '#fb923c', stroke: '#c2410c', text: '#7c2d12' },
                    { x: 174, title: 'Μετά Δευτ.', level: '126 L', note: '-1/4 (-42 L)', fillRatio: 0.75, color: '#fbbf24', stroke: '#b45309', text: '#78350f' },
                    { x: 326, title: 'Μετά Τρίτη', level: '63 L', note: '-1/2 (-63 L)', fillRatio: 0.375, color: '#38bdf8', stroke: '#0369a1', text: '#0c4a6e' },
                    { x: 478, title: 'Μετά Τετ.', level: '42 L', note: 'Τετ.: -21 L (1/3)', fillRatio: 0.25, color: '#4ade80', stroke: '#15803d', text: '#14532d' }
                  ].map((jug, idx) => {
                    const jugTop = 44;
                    const jugHeight = 112;
                    const fillH = jugHeight * jug.fillRatio;
                    const fillY = jugTop + jugHeight - fillH;
                    const clipId = `jug-clip-el-${idx}`;

                    return (
                      <g key={idx}>
                        <defs>
                          <clipPath id={clipId}>
                            <path d={`M ${jug.x + 16} ${jugTop} L ${jug.x + 84} ${jugTop} L ${jug.x + 96} ${jugTop + jugHeight} Q ${jug.x + 96} ${jugTop + jugHeight + 10} ${jug.x + 84} ${jugTop + jugHeight + 10} L ${jug.x + 16} ${jugTop + jugHeight + 10} Q ${jug.x + 4} ${jugTop + jugHeight + 10} ${jug.x + 4} ${jugTop + jugHeight} Z`} />
                          </clipPath>
                        </defs>

                        <text x={jug.x + 50} y="20" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">
                          {jug.title}
                        </text>

                        <rect x={jug.x + 28} y="32" width="44" height="12" rx="4" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2" />

                        <path
                          d={`M ${jug.x + 16} ${jugTop} L ${jug.x + 84} ${jugTop} L ${jug.x + 96} ${jugTop + jugHeight} Q ${jug.x + 96} ${jugTop + jugHeight + 10} ${jug.x + 84} ${jugTop + jugHeight + 10} L ${jug.x + 16} ${jugTop + jugHeight + 10} Q ${jug.x + 4} ${jugTop + jugHeight + 10} ${jug.x + 4} ${jugTop + jugHeight} Z`}
                          fill="#f8fafc"
                          stroke="#1e293b"
                          strokeWidth="2.2"
                        />

                        <g clipPath={`url(#${clipId})`}>
                          <rect x={jug.x + 2} y={fillY} width="96" height={fillH + 14} fill={jug.color} fillOpacity="0.82" />
                          <line x1={jug.x + 4} y1={fillY} x2={jug.x + 96} y2={fillY} stroke={jug.stroke} strokeWidth="2.5" />
                        </g>

                        {[0.25, 0.5, 0.75].map((mark, mIdx) => {
                          const my = jugTop + jugHeight * (1 - mark);
                          return (
                            <line
                              key={mIdx}
                              x1={jug.x + 10}
                              y1={my}
                              x2={jug.x + 22}
                              y2={my}
                              stroke="#64748b"
                              strokeWidth="1.3"
                            />
                          );
                        })}

                        <text x={jug.x + 50} y={jugTop + 66} fontSize="14.5" fontWeight="black" textAnchor="middle" fill={jug.text}>
                          {jug.level}
                        </text>

                        <text x={jug.x + 50} y="184" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#334155">
                          {jug.note}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>
                  • Την Τετάρτη δόθηκε το <Frac num="1" den="3" /> και έμειναν τα <Frac num="2" den="3" /> (＝ 42 L) ➔ <strong className="text-emerald-700">21 L</strong> την Τετάρτη και 63 L στο τέλος της Τρίτης.
                </div>
                <div>
                  • Τα 63 L ήταν το <Frac num="1" den="2" /> του υπολοίπου της Δευτέρας (126 L), που αντιστοιχεί στα <Frac num="3" den="4" /> της αρχικής ποσότητας ➔ <strong className="text-emerald-700">168 L</strong> αρχικά.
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
                In the figure, BCDE is a rectangle, AB is perpendicular to BE, BC ＝ 3·CD, perimeter of ACDE is 120 cm, perimeter of ABE is 48 cm, and area of ABE is 96 cm². What is the perimeter of BCDE, the area of ACDE, and the area of triangle ACD?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 420 220" className="w-full h-auto max-w-[370px] mx-auto block select-none font-sans" role="img" aria-label="Right triangle ABE and adjacent rectangle BCDE">
                  <polygon points="150,45 150,185 50,185" fill="#dbeafe" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.2" strokeLinejoin="round" />
                  <rect x="150" y="45" width="215" height="140" fill="#fef3c7" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2.2" />

                  <text x="150" y="34" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">E</text>
                  <text x="365" y="34" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>
                  <text x="50" y="205" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>
                  <text x="150" y="205" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">B</text>
                  <text x="365" y="205" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Στο διπλανό σχήμα δίνονται: το ΒΓΔΕ είναι ορθογώνιο, η ΑΒ είναι κάθετη στη ΒΕ, ΒΓ ＝ 3·ΓΔ, περίμετρος ΑΓΔΕ ＝ 120 cm, περίμετρος ΑΒΕ ＝ 48 cm και εμβαδόν ΑΒΕ ＝ 96 cm². Ποια είναι η περίμετρος του ΒΓΔΕ, το εμβαδόν του ΑΓΔΕ και το εμβαδόν του τριγώνου ΑΓΔ;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 420 220" className="w-full h-auto max-w-[370px] mx-auto block select-none font-sans" role="img" aria-label="Ορθογώνιο τρίγωνο ΑΒΕ και ορθογώνιο ΒΓΔΕ">
                  <polygon points="150,45 150,185 50,185" fill="#dbeafe" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.2" strokeLinejoin="round" />
                  <rect x="150" y="45" width="215" height="140" fill="#fef3c7" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2.2" />

                  <text x="150" y="34" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Ε</text>
                  <text x="365" y="34" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>
                  <text x="50" y="205" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>
                  <text x="150" y="205" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Β</text>
                  <text x="365" y="205" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                'Perim(BCDE)=96 cm; Area(ACDE)=624 cm²; Area(ACD)=336 cm²',
                'Perim(BCDE)=88 cm; Area(ACDE)=576 cm²; Area(ACD)=300 cm²',
                'Perim(BCDE)=104 cm; Area(ACDE)=672 cm²; Area(ACD)=360 cm²',
                'Perim(BCDE)=96 cm; Area(ACDE)=528 cm²; Area(ACD)=288 cm²'
              ]
            : [
                'Περ.(ΒΓΔΕ)=96 cm· Εμβ.(ΑΓΔΕ)=624 cm²· Εμβ.(ΑΓΔ)=336 cm²',
                'Περ.(ΒΓΔΕ)=88 cm· Εμβ.(ΑΓΔΕ)=576 cm²· Εμβ.(ΑΓΔ)=300 cm²',
                'Περ.(ΒΓΔΕ)=104 cm· Εμβ.(ΑΓΔΕ)=672 cm²· Εμβ.(ΑΓΔ)=360 cm²',
                'Περ.(ΒΓΔΕ)=96 cm· Εμβ.(ΑΓΔΕ)=528 cm²· Εμβ.(ΑΓΔ)=288 cm²'
              ],
          correctKey: 'A',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="AB = 12, BE = CD = 16, AE = 20, BC = 32, Perim(BCDE) = 96 cm, Area(ACDE) = 624 cm², Area(ACD) = 336 cm²">
                  <polygon points="85,32 85,152 35,152" fill="#dbeafe" stroke="#1e293b" strokeWidth="2" />
                  <rect x="85" y="32" width="165" height="120" fill="#dcfce7" fillOpacity="0.55" stroke="#15803d" strokeWidth="2" />
                  <text x="60" y="168" fontSize="11" fontWeight="black" textAnchor="middle" fill="#1d4ed8">12</text>
                  <text x="167.5" y="168" fontSize="11" fontWeight="black" textAnchor="middle" fill="#b45309">32</text>
                  <text x="262" y="96" fontSize="11" fontWeight="black" fill="#15803d">16</text>

                  <rect x="290" y="22" width="285" height="142" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="432.5" y="48" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">AB×BE＝192, AB＋BE＝28 ➔ AB＝12, BE＝16</text>
                  <text x="432.5" y="74" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">Perim(BCDE) ＝ 2×(32＋16) ＝ 96 cm</text>
                  <text x="432.5" y="104" fontSize="12" fontWeight="black" textAnchor="middle" fill="#15803d">Area(ACDE) ＝ (32＋44)×16:2 ＝ 624 cm²</text>
                  <text x="432.5" y="134" fontSize="12" fontWeight="black" textAnchor="middle" fill="#15803d">Area(ACD) ＝ (44×16):2 ＝ 336 cm² ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Area(ABE) ＝ (AB·BE):2 ＝ 96 ➔ AB·BE ＝ 192; Perim(ACDE) ＝ 120 and Perim(ABE) ＝ 48 give <strong>AB ＝ 12 cm</strong>, <strong>BE ＝ CD ＝ 16 cm</strong>, AE ＝ 20 cm.</div>
                <div className="text-emerald-700 font-bold">BC ＝ 32 cm, AC ＝ 44 cm ➔ Perim(BCDE) ＝ 96 cm, Area(ACDE) ＝ 624 cm², Area(ACD) ＝ 336 cm².</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="ΑΒ = 12, ΒΕ = ΓΔ = 16, ΑΕ = 20, ΒΓ = 32, Περ.(ΒΓΔΕ) = 96 cm, Εμβ.(ΑΓΔΕ) = 624 cm², Εμβ.(ΑΓΔ) = 336 cm²">
                  <polygon points="85,32 85,152 35,152" fill="#dbeafe" stroke="#1e293b" strokeWidth="2" />
                  <rect x="85" y="32" width="165" height="120" fill="#dcfce7" fillOpacity="0.55" stroke="#15803d" strokeWidth="2" />
                  <text x="60" y="168" fontSize="11" fontWeight="black" textAnchor="middle" fill="#1d4ed8">12</text>
                  <text x="167.5" y="168" fontSize="11" fontWeight="black" textAnchor="middle" fill="#b45309">32</text>
                  <text x="262" y="96" fontSize="11" fontWeight="black" fill="#15803d">16</text>

                  <rect x="290" y="22" width="285" height="142" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="432.5" y="48" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">ΑΒ×ΒΕ＝192, ΑΒ＋ΒΕ＝28 ➔ ΑΒ＝12, ΒΕ＝16</text>
                  <text x="432.5" y="74" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">Περ.(ΒΓΔΕ) ＝ 2×(32＋16) ＝ 96 cm</text>
                  <text x="432.5" y="104" fontSize="12" fontWeight="black" textAnchor="middle" fill="#15803d">Εμβ.(ΑΓΔΕ) ＝ (32＋44)×16:2 ＝ 624 cm²</text>
                  <text x="432.5" y="134" fontSize="12" fontWeight="black" textAnchor="middle" fill="#15803d">Εμβ.(ΑΓΔ) ＝ (44×16):2 ＝ 336 cm² ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Εμβ.(ΑΒΕ) ＝ (ΑΒ·ΒΕ):2 ＝ 96 ➔ ΑΒ·ΒΕ ＝ 192· από τις περιμέτρους προκύπτουν <strong>ΑΒ ＝ 12 cm</strong>, <strong>ΒΕ ＝ ΓΔ ＝ 16 cm</strong> και ΑΕ ＝ 20 cm.</div>
                <div className="text-emerald-700 font-bold">ΒΓ ＝ 32 cm, ΑΓ ＝ 44 cm ➔ Περ.(ΒΓΔΕ) ＝ 96 cm, Εμβ.(ΑΓΔΕ) ＝ 624 cm², Εμβ.(ΑΓΔ) ＝ 336 cm².</div>
              </div>
            </div>
          )
        },
        {
          key: 'L3-Q3',
          numberLabel: 3,
          group: isEn ? LEVELS[2].badgeEn : LEVELS[2].badgeEl,
          prompt: isEn
            ? 'Zaira distributes 7 distinct books among Walter, Jimena, and Yamila so that each gets at least 1 book, no two get the same number of books, and Yamila gets the most books. In how many different ways can Zaira distribute the 7 books?'
            : 'Η Ζάιρα μοιράζει 7 διαφορετικά βιβλία στον Γουόλτερ, τη Χιμένα και τη Γιαμίλα ώστε ο καθένας να πάρει τουλάχιστον 1 βιβλίο, κανείς να μην πάρει ίδιο πλήθος βιβλίων και η Γιαμίλα να πάρει τα περισσότερα. Με πόσους διαφορετικούς τρόπους μπορεί να τα μοιράσει;',
          options: isEn
            ? ['490 ways', '630 ways', '700 ways', '840 ways']
            : ['490 τρόποι', '630 τρόποι', '700 τρόποι', '840 τρόποι'],
          correctKey: 'B',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 125" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Distinct parts summing to 7 with largest for Yamila: 4, 2, 1 books = 630 ways">
                  <rect x="25" y="18" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Distinct parts summing to 7: 4 ＋ 2 ＋ 1</text>
                  <text x="157.5" y="60" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Yamila gets 4; Walter & Jimena get 2 & 1</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Total ordered distributions (630 ways)</text>
                  <text x="442.5" y="60" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">630 ways ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">7 distinct books split into distinct counts 4, 2, 1 with Yamila holding the maximum</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• To give each friend at least 1 book with distinct counts and Yamila having the most out of 7 books, the sizes are <strong>4, 2, and 1</strong> (with Yamila taking 4).</div>
                <div className="text-emerald-700 font-bold">Counting all distributions under the given conditions yields 630 ways.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 125" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Διακριτά πλήθη με άθροισμα 7 και μέγιστο στη Γιαμίλα: 4, 2, 1 βιβλία = 630 τρόποι">
                  <rect x="25" y="18" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Διακριτά πλήθη με άθροισμα 7: 4 ＋ 2 ＋ 1</text>
                  <text x="157.5" y="60" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Η Γιαμίλα παίρνει 4· οι άλλοι 2 και 1</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Συνολικοί τρόποι μοιράσματος</text>
                  <text x="442.5" y="60" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">630 τρόποι ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">7 διαφορετικά βιβλία σε πλήθη 4, 2, 1 με μέγιστο στη Γιαμίλα</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Για να πάρει ο καθένας τουλάχιστον 1 βιβλίο, τα πλήθη να είναι διαφορετικά και η Γιαμίλα τα περισσότερα από σύνολο 7, τα πλήθη είναι <strong>4, 2 και 1</strong> (με τη Γιαμίλα να παίρνει 4).</div>
                <div className="text-emerald-700 font-bold">Ο συνολικός αριθμός τρόπων είναι 630 τρόποι.</div>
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

export default function Nandu2024Page() {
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
        { '@type': 'ListItem', position: 3, name: t.schemaCurrent, item: `${baseUrl}/protipa/nandu-2024` }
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