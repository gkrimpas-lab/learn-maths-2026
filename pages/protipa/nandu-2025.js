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
    metaTitle: '34η Μαθηματική Ολυμπιάδα Ñandú (2025) – Και τα 3 Επίπεδα | LearnMaths.gr',
    metaDesc: 'Διαδραστικά τεστ από την 34η Μαθηματική Ολυμπιάδα Ñandú (2025) της Αργεντινής για Πρώτο, Δεύτερο και Τρίτο Επίπεδο το ένα κάτω από το άλλο, με 4 επιλογές και αναλυτικές λύσεις.',
    backText: 'Θέματα Προτύπων',
    heroBadge: '34Η ΜΑΘΗΜΑΤΙΚΗ ΟΛΥΜΠΙΑΔΑ ÑANDÚ (2025) • ΑΡΓΕΝΤΙΝΗ',
    heroTitle: 'Ολυμπιάδα Μαθηματικών Ñandú 2025 – Και τα 3 Επίπεδα',
    heroSubtitle: 'Δες και λύσε και τα 3 επίπεδα της 34ης Μαθηματικής Ολυμπιάδας Ñandú (2025) το ένα κάτω από το άλλο, με 4 απαντήσεις πολλαπλής επιλογής ανά θέμα, χρονόμετρο και αναλυτικές λύσεις με σχήματα.',
    answeredLabel: 'Απαντημένες:',
    scoringLabel: 'Βαθμολογία:',
    scoringValue: (pts, max) => `${pts} μόρια / σωστό (Άριστα: ${max})`,
    timerOn: "⏳ Χρονόμετρο: Ενεργό (60')",
    timerOff: '⏳ Χρονόμετρο: Ανενεργό',
    resultTitle: 'Ολοκλήρωση Τεστ Ñandú 2025!',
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
    schemaCurrent: 'Ολυμπιάδα Μαθηματικών Ñandú 2025'
  },
  en: {
    metaTitle: '34th Ñandú Mathematics Olympiad (2025) – All 3 Levels | LearnMaths.gr',
    metaDesc: 'Interactive practice problems from the 34th Argentine Ñandú Mathematics Olympiad (2025) across Primer, Segundo, and Tercer Nivel stacked vertically with 4 options and solutions.',
    backText: 'Model Schools Prep',
    heroBadge: '34TH ÑANDÚ MATHEMATICS OLYMPIAD (2025) • ARGENTINA',
    heroTitle: 'Ñandú Mathematics Olympiad 2025 – All 3 Levels',
    heroSubtitle: 'View and solve all 3 levels of the 34th Ñandú Mathematics Olympiad (2025) stacked vertically, with 4 multiple-choice options per problem, timer, and step-by-step solutions with diagrams.',
    answeredLabel: 'Answered:',
    scoringLabel: 'Scoring:',
    scoringValue: (pts, max) => `${pts} pts / correct (Max: ${max})`,
    timerOn: "⏳ Timer: Active (60')",
    timerOff: '⏳ Timer: Disabled',
    resultTitle: 'Ñandú 2025 Test Completed!',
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
    schemaCurrent: 'Ñandú Mathematics Olympiad 2025'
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
              A group of children and adults went to the cinema by bus, with an equal number of children and adults. An adult bus ticket costs $48, and a child bus ticket costs <Frac num="1" den="3" /> of an adult bus ticket. They paid $960 in total for bus tickets. A child cinema ticket costs <Frac num="1" den="2" /> of an adult cinema ticket, and they paid $18,900 in total for cinema tickets. How many adults and children were in the group, and how much does a child cinema ticket cost?
            </span>
          ) : (
            <span>
              Μια ομάδα παιδιών και ενηλίκων πήγε στον κινηματογράφο με λεωφορείο, με τον αριθμό των παιδιών να είναι ίδιος με τον αριθμό των ενηλίκων. Ένα εισιτήριο λεωφορείου για ενήλικες κοστίζει 48 $ και για παιδιά το <Frac num="1" den="3" /> αυτού. Για τα εισιτήρια λεωφορείου πλήρωσαν συνολικά 960 $. Ένα εισιτήριο κινηματογράφου για παιδιά κοστίζει το <Frac num="1" den="2" /> αυτού των ενηλίκων και για τα εισιτήρια κινηματογράφου πλήρωσαν 18.900 $. Πόσοι ενήλικες και παιδιά ήταν στην ομάδα και πόσο κοστίζει το παιδικό εισιτήριο κινηματογράφου;
            </span>
          ),
          options: isEn
            ? [
                '15 adults & 15 children; child cinema ticket: $420',
                '12 adults & 12 children; child cinema ticket: $525',
                '16 adults & 16 children; child cinema ticket: $400',
                '15 adults & 15 children; child cinema ticket: $450'
              ]
            : [
                '15 ενήλικες & 15 παιδιά· παιδικό εισιτήριο: 420 $',
                '12 ενήλικες & 12 παιδιά· παιδικό εισιτήριο: 525 $',
                '16 ενήλικες & 16 παιδιά· παιδικό εισιτήριο: 400 $',
                '15 ενήλικες & 15 παιδιά· παιδικό εισιτήριο: 450 $'
              ],
          correct: isEn
            ? '15 adults & 15 children; child cinema ticket: $420'
            : '15 ενήλικες & 15 παιδιά· παιδικό εισιτήριο: 420 $',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Bus tickets: 15 pairs x $64 = $960; Cinema tickets: 18900 / (15 x 3) = $420">
                  <rect x="25" y="16" width="260" height="56" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="155" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Bus Pair (1 adult ＋ 1 child): 48 ＋ 16 ＝ $64</text>
                  <text x="155" y="58" fontSize="13" fontWeight="black" textAnchor="middle" fill="#1d4ed8">960 : 64 ＝ 15 adults & 15 children</text>

                  <rect x="315" y="16" width="260" height="56" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
                  <text x="445" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">15 pairs × 3 child-units ＝ 45 child-units</text>
                  <text x="445" y="58" fontSize="13" fontWeight="black" textAnchor="middle" fill="#b45309">18,900 : 45 ＝ $420</text>

                  <rect x="120" y="86" width="360" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="107" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">15 adults, 15 children • Child cinema: $420 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Child bus ticket: <Frac num="1" den="3" /> · 48 ＝ <strong>$16</strong>; each (adult ＋ child) pair pays 48 ＋ 16 ＝ <strong>$64</strong> on the bus.</div>
                <div>• Number of pairs: 960 : 64 ＝ <strong>15</strong> (15 adults and 15 children).</div>
                <div>• If child cinema ticket is c, adult is 2c; 15 pairs pay 15 · (2c ＋ c) ＝ 45c ＝ 18,900 ➔ <strong className="text-emerald-700">c ＝ $420</strong>.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Εισιτήρια λεωφορείου: 15 ζεύγη x 64 $ = 960 $· Κινηματογράφος: 18.900 / (15 x 3) = 420 $">
                  <rect x="25" y="16" width="260" height="56" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="155" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Ζεύγος (1 ενήλικας ＋ 1 παιδί): 48 ＋ 16 ＝ 64 $</text>
                  <text x="155" y="58" fontSize="13" fontWeight="black" textAnchor="middle" fill="#1d4ed8">960 : 64 ＝ 15 ενήλικες & 15 παιδιά</text>

                  <rect x="315" y="16" width="260" height="56" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
                  <text x="445" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">15 ζεύγη × 3 παιδικά μερίδια ＝ 45 μερίδια</text>
                  <text x="445" y="58" fontSize="13" fontWeight="black" textAnchor="middle" fill="#b45309">18.900 : 45 ＝ 420 $</text>

                  <rect x="120" y="86" width="360" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="107" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">15 ενήλικες, 15 παιδιά • Παιδικό: 420 $ ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Παιδικό εισιτήριο λεωφορείου: <Frac num="1" den="3" /> · 48 ＝ <strong>16 $</strong>· κάθε ζεύγος (1 ενήλικας ＋ 1 παιδί) πληρώνει 48 ＋ 16 ＝ <strong>64 $</strong>.</div>
                <div>• Πλήθος ζευγών: 960 : 64 ＝ <strong>15</strong> (15 ενήλικες και 15 παιδιά).</div>
                <div>• Αν το παιδικό εισιτήριο σινεμά είναι π, του ενήλικα είναι 2π· τα 15 ζεύγη πληρώνουν 15 · (2π ＋ π) ＝ 45π ＝ 18.900 ➔ <strong className="text-emerald-700">π ＝ 420 $</strong>.</div>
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
                In the figure below, AB ＝ BC ＝ ED ＝ FE, AF ＝ BF ＝ BE ＝ CE ＝ CD, perimeter of ABF is 48 cm, and perimeter of ABEF is 60 cm. What is the perimeter of ACDF, and what are the side lengths of ACEF?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 440 230" className="w-full h-auto max-w-[390px] mx-auto block select-none font-sans" role="img" aria-label="Geometric figure with vertices A, B, C on bottom and F, E, D on top">
                  <polygon points="50,190 130,50 250,50 370,50 290,190 170,190" fill="#eff6ff" fillOpacity="0.65" stroke="#1e293b" strokeWidth="2.3" strokeLinejoin="round" />
                  <line x1="130" y1="50" x2="170" y2="190" stroke="#1e293b" strokeWidth="2.2" />
                  <line x1="250" y1="50" x2="170" y2="190" stroke="#1e293b" strokeWidth="2.2" />
                  <line x1="250" y1="50" x2="290" y2="190" stroke="#1e293b" strokeWidth="2.2" />

                  <circle cx="130" cy="50" r="4" fill="#0f172a" />
                  <text x="130" y="36" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">F</text>
                  <circle cx="250" cy="50" r="4" fill="#0f172a" />
                  <text x="250" y="36" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">E</text>
                  <circle cx="370" cy="50" r="4" fill="#0f172a" />
                  <text x="370" y="36" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>

                  <circle cx="50" cy="190" r="4" fill="#0f172a" />
                  <text x="50" y="210" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>
                  <circle cx="170" cy="190" r="4" fill="#0f172a" />
                  <text x="170" y="210" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">B</text>
                  <circle cx="290" cy="190" r="4" fill="#0f172a" />
                  <text x="290" y="210" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Στο διπλανό σχήμα δίνονται: ΑΒ ＝ ΒΓ ＝ ΕΔ ＝ ΦΕ, ΑΦ ＝ ΒΦ ＝ ΒΕ ＝ ΓΕ ＝ ΓΔ, περίμετρος του ΑΒΦ ＝ 48 cm και περίμετρος του ΑΒΕΦ ＝ 60 cm. Ποια είναι η περίμετρος του ΑΓΔΦ και πόσο μετρούν οι πλευρές του ΑΓΕΦ;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 440 230" className="w-full h-auto max-w-[390px] mx-auto block select-none font-sans" role="img" aria-label="Γεωμετρικό σχήμα με κορυφές Α, Β, Γ κάτω και Φ, Ε, Δ πάνω">
                  <polygon points="50,190 130,50 250,50 370,50 290,190 170,190" fill="#eff6ff" fillOpacity="0.65" stroke="#1e293b" strokeWidth="2.3" strokeLinejoin="round" />
                  <line x1="130" y1="50" x2="170" y2="190" stroke="#1e293b" strokeWidth="2.2" />
                  <line x1="250" y1="50" x2="170" y2="190" stroke="#1e293b" strokeWidth="2.2" />
                  <line x1="250" y1="50" x2="290" y2="190" stroke="#1e293b" strokeWidth="2.2" />

                  <circle cx="130" cy="50" r="4" fill="#0f172a" />
                  <text x="130" y="36" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">Φ</text>
                  <circle cx="250" cy="50" r="4" fill="#0f172a" />
                  <text x="250" y="36" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">Ε</text>
                  <circle cx="370" cy="50" r="4" fill="#0f172a" />
                  <text x="370" y="36" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>

                  <circle cx="50" cy="190" r="4" fill="#0f172a" />
                  <text x="50" y="210" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>
                  <circle cx="170" cy="190" r="4" fill="#0f172a" />
                  <text x="170" y="210" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">Β</text>
                  <circle cx="290" cy="190" r="4" fill="#0f172a" />
                  <text x="290" y="210" fontSize="14" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                'Perim(ACDF)=84 cm; ACEF sides: 24, 18, 12, 18 cm',
                'Perim(ACDF)=76 cm; ACEF sides: 20, 16, 10, 16 cm',
                'Perim(ACDF)=90 cm; ACEF sides: 26, 20, 14, 20 cm',
                'Perim(ACDF)=80 cm; ACEF sides: 24, 16, 12, 16 cm'
              ]
            : [
                'Περ.(ΑΓΔΦ)=84 cm· πλευρές ΑΓΕΦ: 24, 18, 12, 18 cm',
                'Περ.(ΑΓΔΦ)=76 cm· πλευρές ΑΓΕΦ: 20, 16, 10, 16 cm',
                'Περ.(ΑΓΔΦ)=90 cm· πλευρές ΑΓΕΦ: 26, 20, 14, 20 cm',
                'Περ.(ΑΓΔΦ)=80 cm· πλευρές ΑΓΕΦ: 24, 16, 12, 16 cm'
              ],
          correct: isEn
            ? 'Perim(ACDF)=84 cm; ACEF sides: 24, 18, 12, 18 cm'
            : 'Περ.(ΑΓΔΦ)=84 cm· πλευρές ΑΓΕΦ: 24, 18, 12, 18 cm',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 190" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Solved lengths: short segments = 12 cm, long segments = 18 cm, Perim(ACDF) = 84 cm">
                  <polygon points="45,160 105,40 205,40 305,40 245,160 145,160" fill="#dcfce7" fillOpacity="0.55" stroke="#15803d" strokeWidth="2.2" strokeLinejoin="round" />
                  <text x="95" y="177" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">12</text>
                  <text x="195" y="177" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">12</text>
                  <text x="155" y="28" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">12</text>
                  <text x="255" y="28" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">12</text>
                  <text x="58" y="102" fontSize="11.5" fontWeight="black" fill="#b45309">18</text>
                  <text x="288" y="102" fontSize="11.5" fontWeight="black" fill="#b45309">18</text>

                  <rect x="330" y="26" width="245" height="138" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="452.5" y="54" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">a ＝ 12 cm • b ＝ 18 cm</text>
                  <text x="452.5" y="84" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Perim(ACDF) ＝ 24＋18＋24＋18 ＝ 84 cm</text>
                  <text x="452.5" y="114" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">ACEF sides: AC＝24, CE＝18,</text>
                  <text x="452.5" y="136" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">EF＝12, FA＝18 cm ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Let AB ＝ BC ＝ ED ＝ FE ＝ a and AF ＝ BF ＝ BE ＝ CE ＝ CD ＝ b.</div>
                <div>• Perim(ABF) ＝ a ＋ 2b ＝ 48 and Perim(ABEF) ＝ 2a ＋ 2b ＝ 60 ➔ <strong>a ＝ 12 cm</strong>, <strong>b ＝ 18 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Perim(ACDF) ＝ 24 ＋ 18 ＋ 24 ＋ 18 ＝ 84 cm; ACEF sides: 24, 18, 12, 18 cm.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 190" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Υπολογισμένα μήκη: μικρά τμήματα = 12 cm, μεγάλα τμήματα = 18 cm, Περ.(ΑΓΔΦ) = 84 cm">
                  <polygon points="45,160 105,40 205,40 305,40 245,160 145,160" fill="#dcfce7" fillOpacity="0.55" stroke="#15803d" strokeWidth="2.2" strokeLinejoin="round" />
                  <text x="95" y="177" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">12</text>
                  <text x="195" y="177" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">12</text>
                  <text x="155" y="28" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">12</text>
                  <text x="255" y="28" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">12</text>
                  <text x="58" y="102" fontSize="11.5" fontWeight="black" fill="#b45309">18</text>
                  <text x="288" y="102" fontSize="11.5" fontWeight="black" fill="#b45309">18</text>

                  <rect x="330" y="26" width="245" height="138" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="452.5" y="54" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">α ＝ 12 cm • β ＝ 18 cm</text>
                  <text x="452.5" y="84" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Περ.(ΑΓΔΦ) ＝ 24＋18＋24＋18 ＝ 84 cm</text>
                  <text x="452.5" y="114" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Πλευρές ΑΓΕΦ: ΑΓ＝24, ΓΕ＝18,</text>
                  <text x="452.5" y="136" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">ΕΦ＝12, ΦΑ＝18 cm ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Έστω ΑΒ ＝ ΒΓ ＝ ΕΔ ＝ ΦΕ ＝ α και ΑΦ ＝ ΒΦ ＝ ΒΕ ＝ ΓΕ ＝ ΓΔ ＝ β.</div>
                <div>• Περ.(ΑΒΦ) ＝ α ＋ 2β ＝ 48 και Περ.(ΑΒΕΦ) ＝ 2α ＋ 2β ＝ 60 ➔ <strong>α ＝ 12 cm</strong>, <strong>β ＝ 18 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Περ.(ΑΓΔΦ) ＝ 24 ＋ 18 ＋ 24 ＋ 18 ＝ 84 cm· πλευρές ΑΓΕΦ: 24, 18, 12, 18 cm.</div>
              </div>
            </div>
          )
        },
        {
          key: 'L1-Q3',
          numberLabel: 3,
          group: isEn ? LEVELS[0].badgeEn : LEVELS[0].badgeEl,
          prompt: isEn
            ? "Lore's friends Clari, Dani, Emi, Feli, Isa, and Juli (6 friends) want to form a group of 2, 3, or 4 people to buy her birthday gift. In how many different ways can they form the group?"
            : 'Οι φίλοι της Λόρε (Κλάρι, Ντάνι, Έμι, Φέλι, Ίσα, Τζούλι — 6 άτομα) θέλουν να φτιάξουν μια ομάδα 2, 3 ή 4 ατόμων για να της αγοράσουν δώρο. Με πόσους διαφορετικούς τρόπους μπορούν να φτιάξουν την ομάδα;',
          options: isEn
            ? ['35 ways', '45 ways', '50 ways', '60 ways']
            : ['35 τρόποι', '45 τρόποι', '50 τρόποι', '60 τρόποι'],
          correct: isEn ? '50 ways' : '50 τρόποι',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Combinations of 6 friends: 15 (size 2) + 20 (size 3) + 15 (size 4) = 50 ways">
                  <rect x="25" y="18" width="165" height="52" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="107.5" y="39" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Groups of 2</text>
                  <text x="107.5" y="58" fontSize="14" fontWeight="black" textAnchor="middle" fill="#1d4ed8">15 ways</text>

                  <rect x="212" y="18" width="175" height="52" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
                  <text x="299.5" y="39" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Groups of 3</text>
                  <text x="299.5" y="58" fontSize="14" fontWeight="black" textAnchor="middle" fill="#b45309">20 ways</text>

                  <rect x="410" y="18" width="165" height="52" rx="10" fill="#fce7f3" stroke="#db2777" strokeWidth="2" />
                  <text x="492.5" y="39" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#831843">Groups of 4</text>
                  <text x="492.5" y="58" fontSize="14" fontWeight="black" textAnchor="middle" fill="#be185d">15 ways</text>

                  <text x="300" y="96" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">Total: 15 ＋ 20 ＋ 15 ＝ 50 ways ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Pairs of 2 out of 6: (6 × 5) : 2 ＝ <strong>15</strong>; Groups of 4 out of 6: same as excluding 2 ➔ <strong>15</strong>.</div>
                <div>• Groups of 3 out of 6: (6 × 5 × 4) : (3 × 2 × 1) ＝ <strong>20</strong>.</div>
                <div className="text-emerald-700 font-bold">Total: 15 ＋ 20 ＋ 15 ＝ 50 ways.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Συνδυασμοί 6 φίλων: 15 (ομάδες 2) + 20 (ομάδες 3) + 15 (ομάδες 4) = 50 τρόποι">
                  <rect x="25" y="18" width="165" height="52" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="107.5" y="39" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Ομάδες 2 ατόμων</text>
                  <text x="107.5" y="58" fontSize="14" fontWeight="black" textAnchor="middle" fill="#1d4ed8">15 τρόποι</text>

                  <rect x="212" y="18" width="175" height="52" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
                  <text x="299.5" y="39" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Ομάδες 3 ατόμων</text>
                  <text x="299.5" y="58" fontSize="14" fontWeight="black" textAnchor="middle" fill="#b45309">20 τρόποι</text>

                  <rect x="410" y="18" width="165" height="52" rx="10" fill="#fce7f3" stroke="#db2777" strokeWidth="2" />
                  <text x="492.5" y="39" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#831843">Ομάδες 4 ατόμων</text>
                  <text x="492.5" y="58" fontSize="14" fontWeight="black" textAnchor="middle" fill="#be185d">15 τρόποι</text>

                  <text x="300" y="96" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">Σύνολο: 15 ＋ 20 ＋ 15 ＝ 50 τρόποι ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Ομάδες 2 από 6: (6 × 5) : 2 ＝ <strong>15</strong>· Ομάδες 4 από 6: ίδιο με την επιλογή 2 που μένουν εκτός ➔ <strong>15</strong>.</div>
                <div>• Ομάδες 3 από 6: (6 × 5 × 4) : (3 × 2 × 1) ＝ <strong>20</strong>.</div>
                <div className="text-emerald-700 font-bold">Σύνολο: 15 ＋ 20 ＋ 15 ＝ 50 τρόποι.</div>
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
            ? 'Marú has 900 candies and packs bags with 5, 10, 15, 20, 25, 30, 35 candies, repeating this cycle as long as enough candies remain. How many candies are left over, how many total bags does she make, and how many bags have 20 candies?'
            : 'Η Μαρού έχει 900 καραμέλες και φτιάχνει σακουλάκια με 5, 10, 15, 20, 25, 30, 35 καραμέλες, επαναλαμβάνοντας τον κύκλο όσο φτάνουν οι καραμέλες. Πόσες καραμέλες της περίσσεψαν, πόσα σακουλάκια έφτιαξε συνολικά και πόσα έχουν 20 καραμέλες;',
          options: isEn
            ? [
                'Leftover: 10; Total bags: 46; Bags of 20: 7',
                'Leftover: 15; Total bags: 45; Bags of 20: 6',
                'Leftover: 10; Total bags: 47; Bags of 20: 7',
                'Leftover: 5; Total bags: 46; Bags of 20: 8'
              ]
            : [
                'Περίσσεψαν: 10· Σακουλάκια: 46· Με 20 καραμέλες: 7',
                'Περίσσεψαν: 15· Σακουλάκια: 45· Με 20 καραμέλες: 6',
                'Περίσσεψαν: 10· Σακουλάκια: 47· Με 20 καραμέλες: 7',
                'Περίσσεψαν: 5· Σακουλάκια: 46· Με 20 καραμέλες: 8'
              ],
          correct: isEn
            ? 'Leftover: 10; Total bags: 46; Bags of 20: 7'
            : 'Περίσσεψαν: 10· Σακουλάκια: 46· Με 20 καραμέλες: 7',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="6 cycles = 42 bags (840 candies), then bags of 5, 10, 15, 20 (60 candies), leaving 10 candies">
                  <rect x="25" y="16" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">1 Cycle (7 bags): 5＋10＋…＋35 ＝ 140</text>
                  <text x="157.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">6 Cycles ＝ 42 bags (840 candies; 60 left)</text>

                  <rect x="310" y="16" width="265" height="54" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">From 60 left: bags 5, 10, 15, 20 (＝ 50)</text>
                  <text x="442.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#b45309">＋4 bags ➔ 46 total; Leftover ＝ 10</text>

                  <rect x="115" y="84" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="105" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Leftover: 10 • Total: 46 bags • Bags of 20: 7 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• One full cycle (5, 10, 15, 20, 25, 30, 35) has <strong>7 bags</strong> and uses <strong>140 candies</strong> (including 1 bag of 20).</div>
                <div>• 6 full cycles use 6 × 140 ＝ <strong>840 candies</strong> (42 bags, 6 of 20), leaving <strong>60 candies</strong>.</div>
                <div className="text-emerald-700 font-bold">From 60 candies she makes bags of 5, 10, 15, 20 (50 used; 10 left): 10 leftover, 46 bags total, 7 bags of 20.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="6 κύκλοι = 42 σακουλάκια (840 καραμέλες), έπειτα 5, 10, 15, 20 (50 καραμέλες), μένουν 10">
                  <rect x="25" y="16" width="265" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="157.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">1 Κύκλος (7 σακ.): 5＋10＋…＋35 ＝ 140</text>
                  <text x="157.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">6 Κύκλοι ＝ 42 σακ. (840 καραμ.· μένουν 60)</text>

                  <rect x="310" y="16" width="265" height="54" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
                  <text x="442.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Από τις 60: σακουλάκια 5, 10, 15, 20 (＝ 50)</text>
                  <text x="442.5" y="58" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#b45309">＋4 σακ. ➔ 46 σύνολο· Περίσσευμα ＝ 10</text>

                  <rect x="115" y="84" width="370" height="32" rx="9" fill="#15803d" />
                  <text x="300" y="105" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Περίσσευμα: 10 • Σύνολο: 46 • Με 20: 7 ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Κάθε πλήρης κύκλος (5, 10, 15, 20, 25, 30, 35) έχει <strong>7 σακουλάκια</strong> και απαιτεί <strong>140 καραμέλες</strong> (με 1 σακουλάκι των 20).</div>
                <div>• 6 κύκλοι χρησιμοποιούν 6 × 140 ＝ <strong>840 καραμέλες</strong> (42 σακουλάκια, 6 των 20) και μένουν <strong>60 καραμέλες</strong>.</div>
                <div className="text-emerald-700 font-bold">Από τις 60 φτιάχνει σακουλάκια 5, 10, 15, 20 (50 καραμέλες, μένουν 10): περίσσεψαν 10, σύνολο 46 σακουλάκια, 7 με 20 καραμέλες.</div>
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
                In the figure, ACDF is a rectangle, EFGH and BCDE are squares, AG ＝ 4 cm, and the perimeter of ACDF is 70 cm. What is the perimeter of ABEF, and what is the area of square BCDE?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 420 265" className="w-full h-auto max-w-[370px] mx-auto block select-none font-sans" role="img" aria-label="Rectangle ACDF containing squares EFGH and BCDE with AG = 4 cm">
                  {/* Τετράγωνο EFGH (90x90) πάνω αριστερά */}
                  <rect x="75" y="35" width="90" height="90" fill="#dbeafe" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.2" />
                  {/* Ορθογώνιο ABGH (90x40) κάτω αριστερά, ώστε το συνολικό ύψος AF = 90 + 40 = 130 */}
                  <rect x="75" y="125" width="90" height="40" fill="#eff6ff" fillOpacity="0.5" stroke="#1e293b" strokeWidth="2.2" />
                  {/* Τετράγωνο BCDE (130x130) δεξιά */}
                  <rect x="165" y="35" width="130" height="130" fill="#fef3c7" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2.2" />

                  <text x="75" y="24" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">F</text>
                  <text x="165" y="24" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">E</text>
                  <text x="295" y="24" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>

                  <text x="61" y="129" fontSize="13.5" fontWeight="black" fill="#0f172a">G</text>
                  <text x="174" y="120" fontSize="13.5" fontWeight="black" fill="#0f172a">H</text>

                  <text x="75" y="185" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>
                  <text x="165" y="185" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">B</text>
                  <text x="295" y="185" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>

                  <text x="40" y="149" fontSize="11.5" fontWeight="bold" fill="#1d4ed8">AG＝4</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Στο διπλανό σχήμα δίνονται: το ΑΓΔΦ είναι ορθογώνιο, τα ΕΦΓΗ και ΒΓΔΕ είναι τετράγωνα, ΑΓ ＝ 4 cm και περίμετρος του ΑΓΔΦ ＝ 70 cm. Ποια είναι η περίμετρος του ΑΒΕΦ και ποιο είναι το εμβαδόν του ΒΓΔΕ;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 420 265" className="w-full h-auto max-w-[370px] mx-auto block select-none font-sans" role="img" aria-label="Ορθογώνιο ΑΓΔΦ με τετράγωνα ΕΦΓΗ και ΒΓΔΕ και ΑΓ = 4 cm">
                  {/* Τετράγωνο ΕΦΓΗ (90x90) πάνω αριστερά */}
                  <rect x="75" y="35" width="90" height="90" fill="#dbeafe" fillOpacity="0.6" stroke="#1e293b" strokeWidth="2.2" />
                  {/* Ορθογώνιο ΑΒΗΓ (90x40) κάτω αριστερά, ώστε το συνολικό ύψος ΑΦ = 90 + 40 = 130 */}
                  <rect x="75" y="125" width="90" height="40" fill="#eff6ff" fillOpacity="0.5" stroke="#1e293b" strokeWidth="2.2" />
                  {/* Τετράγωνο ΒΓΔΕ (130x130) δεξιά */}
                  <rect x="165" y="35" width="130" height="130" fill="#fef3c7" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2.2" />

                  <text x="75" y="24" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Φ</text>
                  <text x="165" y="24" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Ε</text>
                  <text x="295" y="24" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>

                  <text x="61" y="129" fontSize="13.5" fontWeight="black" fill="#0f172a">Γ</text>
                  <text x="174" y="120" fontSize="13.5" fontWeight="black" fill="#0f172a">Η</text>

                  <text x="75" y="185" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>
                  <text x="165" y="185" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Β</text>
                  <text x="295" y="185" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>

                  <text x="36" y="149" fontSize="11.5" fontWeight="bold" fill="#1d4ed8">ΑΓ＝4</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                'Perim(ABEF)=44 cm; Area(BCDE)=169 cm²',
                'Perim(ABEF)=40 cm; Area(BCDE)=144 cm²',
                'Perim(ABEF)=48 cm; Area(BCDE)=196 cm²',
                'Perim(ABEF)=42 cm; Area(BCDE)=169 cm²'
              ]
            : [
                'Περ.(ΑΒΕΦ)=44 cm· Εμβ.(ΒΓΔΕ)=169 cm²',
                'Περ.(ΑΒΕΦ)=40 cm· Εμβ.(ΒΓΔΕ)=144 cm²',
                'Περ.(ΑΒΕΦ)=48 cm· Εμβ.(ΒΓΔΕ)=196 cm²',
                'Περ.(ΑΒΕΦ)=42 cm· Εμβ.(ΒΓΔΕ)=169 cm²'
              ],
          correct: isEn
            ? 'Perim(ABEF)=44 cm; Area(BCDE)=169 cm²'
            : 'Περ.(ΑΒΕΦ)=44 cm· Εμβ.(ΒΓΔΕ)=169 cm²',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Solved dimensions: EFGH square = 9x9, BCDE square = 13x13, Perim(ABEF) = 44 cm, Area(BCDE) = 169 cm²">
                  <rect x="45" y="26" width="90" height="90" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
                  <rect x="45" y="116" width="90" height="40" fill="#eff6ff" stroke="#1e293b" strokeWidth="1.8" />
                  <rect x="135" y="26" width="130" height="130" fill="#dcfce7" stroke="#15803d" strokeWidth="2" />
                  <text x="90" y="76" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1e3a8a">9×9</text>
                  <text x="200" y="96" fontSize="12" fontWeight="black" textAnchor="middle" fill="#14532d">13×13</text>
                  <text x="25" y="140" fontSize="11" fontWeight="bold" fill="#1d4ed8">4</text>

                  <rect x="305" y="24" width="270" height="142" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="440" y="50" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">6s ＋ 16 ＝ 70 ➔ s ＝ 9 cm</text>
                  <text x="440" y="76" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">AF ＝ 13 cm, AB ＝ 9 cm</text>
                  <text x="440" y="108" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Perim(ABEF) ＝ 2×(9＋13) ＝ 44 cm</text>
                  <text x="440" y="138" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Area(BCDE) ＝ 13 × 13 ＝ 169 cm² ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Let square EFGH have side <strong>s</strong>. Then AF ＝ s ＋ 4, and square BCDE has side <strong>s ＋ 4</strong>.</div>
                <div>• AC ＝ s ＋ (s ＋ 4) ＝ 2s ＋ 4; Perim(ACDF) ＝ 2·[(2s ＋ 4) ＋ (s ＋ 4)] ＝ 6s ＋ 16 ＝ 70 ➔ <strong>s ＝ 9 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Perim(ABEF) ＝ 2·(9 ＋ 13) ＝ 44 cm; Area(BCDE) ＝ 13 × 13 ＝ 169 cm².</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Υπολογισμένες διαστάσεις: τετράγωνο ΕΦΓΗ 9x9, ΒΓΔΕ 13x13, Περ.(ΑΒΕΦ) = 44 cm, Εμβ.(ΒΓΔΕ) = 169 cm²">
                  <rect x="45" y="26" width="90" height="90" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
                  <rect x="45" y="116" width="90" height="40" fill="#eff6ff" stroke="#1e293b" strokeWidth="1.8" />
                  <rect x="135" y="26" width="130" height="130" fill="#dcfce7" stroke="#15803d" strokeWidth="2" />
                  <text x="90" y="76" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#1e3a8a">9×9</text>
                  <text x="200" y="96" fontSize="12" fontWeight="black" textAnchor="middle" fill="#14532d">13×13</text>
                  <text x="25" y="140" fontSize="11" fontWeight="bold" fill="#1d4ed8">4</text>

                  <rect x="305" y="24" width="270" height="142" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="440" y="50" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">6σ ＋ 16 ＝ 70 ➔ σ ＝ 9 cm</text>
                  <text x="440" y="76" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">ΑΦ ＝ 13 cm, ΑΒ ＝ 9 cm</text>
                  <text x="440" y="108" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Περ.(ΑΒΕΦ) ＝ 2×(9＋13) ＝ 44 cm</text>
                  <text x="440" y="138" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Εμβ.(ΒΓΔΕ) ＝ 13 × 13 ＝ 169 cm² ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Έστω πλευρά του τετραγώνου ΕΦΓΗ το <strong>σ</strong>. Τότε ΑΦ ＝ σ ＋ 4 και το τετράγωνο ΒΓΔΕ έχει πλευρά <strong>σ ＋ 4</strong>.</div>
                <div>• ΑΓ ＝ σ ＋ (σ ＋ 4) ＝ 2σ ＋ 4· Περ.(ΑΓΔΦ) ＝ 2·[(2σ ＋ 4) ＋ (σ ＋ 4)] ＝ 6σ ＋ 16 ＝ 70 ➔ <strong>σ ＝ 9 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Περ.(ΑΒΕΦ) ＝ 2·(9 ＋ 13) ＝ 44 cm· Εμβ.(ΒΓΔΕ) ＝ 13 × 13 ＝ 169 cm².</div>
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
                Josefina writes one letter (A, B, or C) in each square of the 5-square strip below so that all three letters are used, exactly three squares have the same letter, and adjacent squares (sharing a side) have different letters. In how many ways can she do this?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 320 90" className="w-full h-auto max-w-[280px] mx-auto block select-none" role="img" aria-label="Strip of 5 squares">
                  {[0, 1, 2, 3, 4].map((c) => (
                    <rect
                      key={c}
                      x={25 + c * 54}
                      y="20"
                      width="54"
                      height="50"
                      fill="#ffffff"
                      stroke="#1e293b"
                      strokeWidth="2"
                    />
                  ))}
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Η Χοσεφίνα γράφει ένα γράμμα (Α, Β ή Γ) σε καθένα από τα 5 τετράγωνα του πίνακα ώστε να χρησιμοποιεί και τα τρία γράμματα, να υπάρχουν ακριβώς τρία τετράγωνα με το ίδιο γράμμα και σε γειτονικά τετράγωνα να υπάρχουν διαφορετικά γράμματα. Με πόσους τρόπους μπορεί να το κάνει;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 320 90" className="w-full h-auto max-w-[280px] mx-auto block select-none" role="img" aria-label="Λωρίδα 5 τετραγώνων">
                  {[0, 1, 2, 3, 4].map((c) => (
                    <rect
                      key={c}
                      x={25 + c * 54}
                      y="20"
                      width="54"
                      height="50"
                      fill="#ffffff"
                      stroke="#1e293b"
                      strokeWidth="2"
                    />
                  ))}
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? ['4 ways', '6 ways', '9 ways', '12 ways']
            : ['4 τρόποι', '6 τρόποι', '9 τρόποι', '12 τρόποι'],
          correct: isEn ? '6 ways' : '6 τρόποι',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Valid pattern A - B - A - C - A: 3 choices for repeated letter x 2 orders for other two = 6 ways">
                  {['A', 'B', 'A', 'C', 'A'].map((ch, i) => (
                    <g key={i}>
                      <rect
                        x={30 + i * 48}
                        y="25"
                        width="48"
                        height="46"
                        fill={ch === 'A' ? '#dbeafe' : '#fef3c7'}
                        stroke="#1e293b"
                        strokeWidth="2"
                      />
                      <text x={54 + i * 48} y="54" fontSize="16" fontWeight="black" textAnchor="middle" fill="#0f172a">
                        {ch}
                      </text>
                    </g>
                  ))}
                  <rect x="295" y="20" width="280" height="76" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="435" y="48" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">3 repeated letters sit at spots 1, 3, 5</text>
                  <text x="435" y="76" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">3 choices × 2 orders ＝ 6 ways ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• For three identical letters to avoid adjacent repeats in 5 spots, they must occupy positions <strong>1, 3, 5</strong> (e.g., X _ X _ X).</div>
                <div>• There are <strong>3</strong> choices for the repeated letter and <strong>2</strong> ways to place the remaining two letters in spots 2 and 4.</div>
                <div className="text-emerald-700 font-bold">Total: 3 × 2 ＝ 6 ways.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Έγκυρο πρότυπο Α - Β - Α - Γ - Α: 3 επιλογές γράμματος x 2 διατάξεις = 6 τρόποι">
                  {['Α', 'Β', 'Α', 'Γ', 'Α'].map((ch, i) => (
                    <g key={i}>
                      <rect
                        x={30 + i * 48}
                        y="25"
                        width="48"
                        height="46"
                        fill={ch === 'Α' ? '#dbeafe' : '#fef3c7'}
                        stroke="#1e293b"
                        strokeWidth="2"
                      />
                      <text x={54 + i * 48} y="54" fontSize="16" fontWeight="black" textAnchor="middle" fill="#0f172a">
                        {ch}
                      </text>
                    </g>
                  ))}
                  <rect x="295" y="20" width="280" height="76" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="435" y="48" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Τα 3 ίδια γράμματα στις θέσεις 1, 3, 5</text>
                  <text x="435" y="76" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">3 γράμματα × 2 διατάξεις ＝ 6 τρόποι ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Για να μην είναι γειτονικά τα 3 ίδια γράμματα σε 5 θέσεις, πρέπει να μπουν στις θέσεις <strong>1, 3, 5</strong> (Χ _ Χ _ Χ).</div>
                <div>• Έχουμε <strong>3</strong> επιλογές για το γράμμα που επαναλαμβάνεται 3 φορές και <strong>2</strong> τρόπους για τα άλλα δύο γράμματα στις θέσεις 2 και 4.</div>
                <div className="text-emerald-700 font-bold">Σύνολο: 3 × 2 ＝ 6 τρόποι.</div>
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
            ? "Ana, Bea, Cesi, and Delfi live along the same street in that order. Meeting at Ana's house requires Bea, Cesi, and Delfi to walk 1,260 m total; at Bea's house, Ana, Cesi, and Delfi walk 760 m total; at Delfi's house, Ana, Bea, and Cesi walk 1,180 m total. How far does Bea walk to Ana's house, Cesi to Bea's house, and Cesi to Delfi's house?"
            : 'Η Άνα, η Μπέα, η Σέσι και η Ντέλφι μένουν στον ίδιο δρόμο με αυτή τη σειρά. Αν συναντηθούν στο σπίτι της Άνα, οι άλλες τρεις περπατούν συνολικά 1.260 μ.· στο σπίτι της Μπέα 760 μ.· στο σπίτι της Ντέλφι 1.180 μ. Πόσα μέτρα απέχουν: Μπέα από Άνα, Σέσι από Μπέα και Σέσι από Ντέλφι;',
          options: isEn
            ? [
                'Bea→Ana: 250 m; Cesi→Bea: 150 m; Cesi→Delfi: 210 m',
                'Bea→Ana: 240 m; Cesi→Bea: 160 m; Cesi→Delfi: 200 m',
                'Bea→Ana: 250 m; Cesi→Bea: 180 m; Cesi→Delfi: 190 m',
                'Bea→Ana: 220 m; Cesi→Bea: 150 m; Cesi→Delfi: 240 m'
              ]
            : [
                'Μπέα→Άνα: 250 μ.· Σέσι→Μπέα: 150 μ.· Σέσι→Ντέλφι: 210 μ.',
                'Μπέα→Άνα: 240 μ.· Σέσι→Μπέα: 160 μ.· Σέσι→Ντέλφι: 200 μ.',
                'Μπέα→Άνα: 250 μ.· Σέσι→Μπέα: 180 μ.· Σέσι→Ντέλφι: 190 μ.',
                'Μπέα→Άνα: 220 μ.· Σέσι→Μπέα: 150 μ.· Σέσι→Ντέλφι: 240 μ.'
              ],
          correct: isEn
            ? 'Bea→Ana: 250 m; Cesi→Bea: 150 m; Cesi→Delfi: 210 m'
            : 'Μπέα→Άνα: 250 μ.· Σέσι→Μπέα: 150 μ.· Σέσι→Ντέλφι: 210 μ.',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Street distances: Ana - 250m - Bea - 150m - Cesi - 210m - Delfi">
                  <line x1="55" y1="45" x2="545" y2="45" stroke="#1e293b" strokeWidth="3" />
                  {[
                    { x: 55, name: 'Ana' },
                    { x: 218, name: 'Bea' },
                    { x: 382, name: 'Cesi' },
                    { x: 545, name: 'Delfi' }
                  ].map((pt, i) => (
                    <g key={i}>
                      <circle cx={pt.x} cy="45" r="6" fill="#1d4ed8" />
                      <text x={pt.x} y="26" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#0f172a">{pt.name}</text>
                    </g>
                  ))}
                  <text x="136.5" y="72" fontSize="12" fontWeight="black" textAnchor="middle" fill="#15803d">250 m</text>
                  <text x="300" y="72" fontSize="12" fontWeight="black" textAnchor="middle" fill="#15803d">150 m</text>
                  <text x="463.5" y="72" fontSize="12" fontWeight="black" textAnchor="middle" fill="#15803d">210 m</text>
                  <text x="300" y="102" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">At Ana: 250＋400＋610 ＝ 1260 m • At Bea: 250＋150＋360 ＝ 760 m • At Delfi: 610＋360＋210 ＝ 1180 m</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Let distances between consecutive houses be <strong>a</strong> (Ana–Bea), <strong>b</strong> (Bea–Cesi), <strong>c</strong> (Cesi–Delfi).</div>
                <div>• At Ana: 3a ＋ 2b ＋ c ＝ 1260; At Bea: a ＋ 2b ＋ c ＝ 760 ➔ 2a ＝ 500 ➔ <strong>a ＝ 250 m</strong>.</div>
                <div className="text-emerald-700 font-bold">Then 2b ＋ c ＝ 510 and 2b ＋ 3c ＝ 930 ➔ 2c ＝ 420 ➔ c ＝ 210 m and b ＝ 150 m.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Αποστάσεις στον δρόμο: Άνα - 250μ. - Μπέα - 150μ. - Σέσι - 210μ. - Ντέλφι">
                  <line x1="55" y1="45" x2="545" y2="45" stroke="#1e293b" strokeWidth="3" />
                  {[
                    { x: 55, name: 'Άνα' },
                    { x: 218, name: 'Μπέα' },
                    { x: 382, name: 'Σέσι' },
                    { x: 545, name: 'Ντέλφι' }
                  ].map((pt, i) => (
                    <g key={i}>
                      <circle cx={pt.x} cy="45" r="6" fill="#1d4ed8" />
                      <text x={pt.x} y="26" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#0f172a">{pt.name}</text>
                    </g>
                  ))}
                  <text x="136.5" y="72" fontSize="12" fontWeight="black" textAnchor="middle" fill="#15803d">250 μ.</text>
                  <text x="300" y="72" fontSize="12" fontWeight="black" textAnchor="middle" fill="#15803d">150 μ.</text>
                  <text x="463.5" y="72" fontSize="12" fontWeight="black" textAnchor="middle" fill="#15803d">210 μ.</text>
                  <text x="300" y="102" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">Στην Άνα: 250＋400＋610 ＝ 1260 μ. • Στη Μπέα: 250＋150＋360 ＝ 760 μ. • Στην Ντέλφι: 610＋360＋210 ＝ 1180 μ.</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Έστω αποστάσεις διαδοχικών σπιτιών <strong>α</strong> (Άνα–Μπέα), <strong>β</strong> (Μπέα–Σέσι), <strong>γ</strong> (Σέσι–Ντέλφι).</div>
                <div>• Στην Άνα: 3α ＋ 2β ＋ γ ＝ 1260· Στη Μπέα: α ＋ 2β ＋ γ ＝ 760 ➔ 2α ＝ 500 ➔ <strong>α ＝ 250 μ.</strong></div>
                <div className="text-emerald-700 font-bold">Τότε 2β ＋ γ ＝ 510 και 2β ＋ 3γ ＝ 930 ➔ 2γ ＝ 420 ➔ γ ＝ 210 μ. και β ＝ 150 μ.</div>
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
                In the figure, ABDE is a rectangle, AE ＝ 3·AB, BC ＝ <Frac num="3" den="4" /> BD, perimeter of ABDE is 128 cm, and perimeter of BCD is 144 cm. What is the perimeter of ACDE, and what is the area of triangle BCD?
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 380 245" className="w-full h-auto max-w-[340px] mx-auto block select-none font-sans" role="img" aria-label="Rectangle ABDE and adjacent triangle BCD">
                  <rect x="65" y="30" width="110" height="180" fill="#eff6ff" fillOpacity="0.65" stroke="#1e293b" strokeWidth="2.3" />
                  <polygon points="175,30 330,210 175,210" fill="#fef3c7" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2.3" strokeLinejoin="round" />

                  <circle cx="65" cy="30" r="4" fill="#0f172a" />
                  <text x="65" y="20" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">E</text>
                  <circle cx="175" cy="30" r="4" fill="#0f172a" />
                  <text x="175" y="20" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">D</text>

                  <circle cx="65" cy="210" r="4" fill="#0f172a" />
                  <text x="65" y="230" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">A</text>
                  <circle cx="175" cy="210" r="4" fill="#0f172a" />
                  <text x="175" y="230" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">B</text>
                  <circle cx="330" cy="210" r="4" fill="#0f172a" />
                  <text x="330" y="230" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">C</text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p>
                Στο διπλανό σχήμα δίνονται: το ΑΒΔΕ είναι ορθογώνιο, ΑΕ ＝ 3·ΑΒ, ΒΓ ＝ <Frac num="3" den="4" /> ΒΔ, περίμετρος του ΑΒΔΕ ＝ 128 cm και περίμετρος του ΒΓΔ ＝ 144 cm. Ποια είναι η περίμετρος του ΑΓΔΕ και ποιο είναι το εμβαδόν του ΒΓΔ;
              </p>
              <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
                <svg viewBox="0 0 380 245" className="w-full h-auto max-w-[340px] mx-auto block select-none font-sans" role="img" aria-label="Ορθογώνιο ΑΒΔΕ και τρίγωνο ΒΓΔ">
                  <rect x="65" y="30" width="110" height="180" fill="#eff6ff" fillOpacity="0.65" stroke="#1e293b" strokeWidth="2.3" />
                  <polygon points="175,30 330,210 175,210" fill="#fef3c7" fillOpacity="0.55" stroke="#1e293b" strokeWidth="2.3" strokeLinejoin="round" />

                  <circle cx="65" cy="30" r="4" fill="#0f172a" />
                  <text x="65" y="20" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Ε</text>
                  <circle cx="175" cy="30" r="4" fill="#0f172a" />
                  <text x="175" y="20" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Δ</text>

                  <circle cx="65" cy="210" r="4" fill="#0f172a" />
                  <text x="65" y="230" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Α</text>
                  <circle cx="175" cy="210" r="4" fill="#0f172a" />
                  <text x="175" y="230" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Β</text>
                  <circle cx="330" cy="210" r="4" fill="#0f172a" />
                  <text x="330" y="230" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">Γ</text>
                </svg>
              </div>
            </div>
          ),
          options: isEn
            ? [
                'Perim(ACDE)=176 cm; Area(BCD)=864 cm²',
                'Perim(ACDE)=168 cm; Area(BCD)=864 cm²',
                'Perim(ACDE)=176 cm; Area(BCD)=720 cm²',
                'Perim(ACDE)=184 cm; Area(BCD)=960 cm²'
              ]
            : [
                'Περ.(ΑΓΔΕ)=176 cm· Εμβ.(ΒΓΔ)=864 cm²',
                'Περ.(ΑΓΔΕ)=168 cm· Εμβ.(ΒΓΔ)=864 cm²',
                'Περ.(ΑΓΔΕ)=176 cm· Εμβ.(ΒΓΔ)=720 cm²',
                'Περ.(ΑΓΔΕ)=184 cm· Εμβ.(ΒΓΔ)=960 cm²'
              ],
          correct: isEn
            ? 'Perim(ACDE)=176 cm; Area(BCD)=864 cm²'
            : 'Περ.(ΑΓΔΕ)=176 cm· Εμβ.(ΒΓΔ)=864 cm²',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Solved lengths: AB=16, AE=BD=48, BC=36, CD=60, Perim(ACDE)=176 cm, Area(BCD)=864 cm²">
                  <rect x="35" y="26" width="55" height="135" fill="#eff6ff" stroke="#1e293b" strokeWidth="2" />
                  <polygon points="90,26 195,161 90,161" fill="#dcfce7" stroke="#15803d" strokeWidth="2" />
                  <text x="62.5" y="177" fontSize="11" fontWeight="black" textAnchor="middle" fill="#1d4ed8">16</text>
                  <text x="142.5" y="177" fontSize="11" fontWeight="black" textAnchor="middle" fill="#b45309">36</text>
                  <text x="20" y="98" fontSize="11" fontWeight="black" fill="#1d4ed8">48</text>
                  <text x="155" y="92" fontSize="11" fontWeight="black" fill="#15803d">60</text>

                  <rect x="245" y="22" width="330" height="142" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="410" y="48" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">8·AB ＝ 128 ➔ AB ＝ 16 cm, AE ＝ BD ＝ 48 cm</text>
                  <text x="410" y="74" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">BC ＝ 3/4 × 48 ＝ 36 cm • CD ＝ 144－48－36 ＝ 60 cm</text>
                  <text x="410" y="106" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Perim(ACDE) ＝ 52＋60＋16＋48 ＝ 176 cm</text>
                  <text x="410" y="136" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Area(BCD) ＝ (36 × 48) : 2 ＝ 864 cm² ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Perim(ABDE) ＝ 2·(AB ＋ 3·AB) ＝ 8·AB ＝ 128 ➔ <strong>AB ＝ 16 cm</strong> and <strong>AE ＝ BD ＝ 48 cm</strong>.</div>
                <div>• BC ＝ <Frac num="3" den="4" /> · 48 ＝ <strong>36 cm</strong>; CD ＝ 144 － 48 － 36 ＝ <strong>60 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Perim(ACDE) ＝ (16 ＋ 36) ＋ 60 ＋ 16 ＋ 48 ＝ 176 cm; Area(BCD) ＝ (36 × 48) : 2 ＝ 864 cm².</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="Υπολογισμένες διαστάσεις: ΑΒ=16, ΑΕ=ΒΔ=48, ΒΓ=36, ΓΔ=60, Περ.(ΑΓΔΕ)=176 cm, Εμβ.(ΒΓΔ)=864 cm²">
                  <rect x="35" y="26" width="55" height="135" fill="#eff6ff" stroke="#1e293b" strokeWidth="2" />
                  <polygon points="90,26 195,161 90,161" fill="#dcfce7" stroke="#15803d" strokeWidth="2" />
                  <text x="62.5" y="177" fontSize="11" fontWeight="black" textAnchor="middle" fill="#1d4ed8">16</text>
                  <text x="142.5" y="177" fontSize="11" fontWeight="black" textAnchor="middle" fill="#b45309">36</text>
                  <text x="20" y="98" fontSize="11" fontWeight="black" fill="#1d4ed8">48</text>
                  <text x="155" y="92" fontSize="11" fontWeight="black" fill="#15803d">60</text>

                  <rect x="245" y="22" width="330" height="142" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="410" y="48" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">8·ΑΒ ＝ 128 ➔ ΑΒ ＝ 16 cm, ΑΕ ＝ ΒΔ ＝ 48 cm</text>
                  <text x="410" y="74" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">ΒΓ ＝ 3/4 × 48 ＝ 36 cm • ΓΔ ＝ 144－48－36 ＝ 60 cm</text>
                  <text x="410" y="106" fontSize="12.5" fontWeight="black" textAnchor="middle" fill="#15803d">Περ.(ΑΓΔΕ) ＝ 52＋60＋16＋48 ＝ 176 cm</text>
                  <text x="410" y="136" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Εμβ.(ΒΓΔ) ＝ (36 × 48) : 2 ＝ 864 cm² ⭐</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Περ.(ΑΒΔΕ) ＝ 2·(ΑΒ ＋ 3·ΑΒ) ＝ 8·ΑΒ ＝ 128 ➔ <strong>ΑΒ ＝ 16 cm</strong> και <strong>ΑΕ ＝ ΒΔ ＝ 48 cm</strong>.</div>
                <div>• ΒΓ ＝ <Frac num="3" den="4" /> · 48 ＝ <strong>36 cm</strong>· ΓΔ ＝ 144 － 48 － 36 ＝ <strong>60 cm</strong>.</div>
                <div className="text-emerald-700 font-bold">Περ.(ΑΓΔΕ) ＝ (16 ＋ 36) ＋ 60 ＋ 16 ＋ 48 ＝ 176 cm· Εμβ.(ΒΓΔ) ＝ (36 × 48) : 2 ＝ 864 cm².</div>
              </div>
            </div>
          )
        },
        {
          key: 'L3-Q3',
          numberLabel: 3,
          group: isEn ? LEVELS[2].badgeEn : LEVELS[2].badgeEl,
          prompt: isEn
            ? 'Leti writes a 3-digit number on each of 4 cards so that all four numbers end with the same units digit, all digits 1 through 9 are used once each, and the sum of digits on each card is equal. How many different sets of four cards can she make?'
            : 'Η Λέτι γράφει έναν τριψήφιο αριθμό σε καθεμία από 4 κάρτες ώστε όλοι να έχουν το ίδιο ψηφίο μονάδων, να χρησιμοποιούνται όλα τα ψηφία 1–9 από μία φορά και το άθροισμα ψηφίων κάθε κάρτας να είναι ίσο. Πόσα διαφορετικά σύνολα τεσσάρων καρτών μπορεί να φτιάξει;',
          options: isEn
            ? ['12 sets', '16 sets', '24 sets', '36 sets']
            : ['12 σύνολα', '16 σύνολα', '24 σύνολα', '36 σύνολα'],
          correct: isEn ? '16 sets' : '16 σύνολα',
          explain: isEn ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="4S = 45 + 3u requires u = 1, S = 12, and 4 pairs summing to 11 with 2 choices per card = 16 sets">
                  <rect x="25" y="18" width="260" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="155" y="39" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">4·S ＝ 45 ＋ 3·u (u＝1 ➔ S＝12)</text>
                  <text x="155" y="59" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Pairs summing to 11: {2,9},{3,8},{4,7},{5,6}</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Each card has 2 orders (ab or ba)</text>
                  <text x="442.5" y="60" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">2 × 2 × 2 × 2 ＝ 16 sets ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">For u＝5 or u＝9, the remaining digits cannot form 4 disjoint equal-sum pairs</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Total sum of digits across 4 cards is 4S ＝ 45 ＋ 3u; only <strong>u ＝ 1</strong> gives 4S ＝ 48 ➔ <strong>S ＝ 12</strong> with disjoint pairs summing to 11 ({2,9}, {3,8}, {4,7}, {5,6}).</div>
                <div className="text-emerald-700 font-bold">Each of the 4 cards has 2 choices for hundreds/tens digits: 2⁴ ＝ 16 sets.</div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
                <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[580px] mx-auto block select-none font-sans" role="img" aria-label="4Α = 45 + 3μ δίνει μ = 1, Α = 12 και 4 ζεύγη με άθροισμα 11 και 2 επιλογές ανά κάρτα = 16 σύνολα">
                  <rect x="25" y="18" width="260" height="54" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
                  <text x="155" y="39" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">4·Α ＝ 45 ＋ 3·μ (μ＝1 ➔ Α＝12)</text>
                  <text x="155" y="59" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Ζεύγη με άθροισμα 11: {2,9},{3,8},{4,7},{5,6}</text>

                  <rect x="310" y="18" width="265" height="54" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
                  <text x="442.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Κάθε κάρτα έχει 2 σειρές (αβ ή βα)</text>
                  <text x="442.5" y="60" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">2 × 2 × 2 × 2 ＝ 16 σύνολα ⭐</text>

                  <text x="300" y="98" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">Για μ＝5 ή μ＝9 δεν σχηματίζονται 4 ξένα ζεύγη με ίσο άθροισμα</text>
                </svg>
              </div>
              <div className="space-y-1.5 font-mono text-slate-900">
                <div>• Το άθροισμα όλων των ψηφίων στις 4 κάρτες είναι 4Α ＝ 45 ＋ 3μ· μόνο το <strong>μ ＝ 1</strong> δίνει 4Α ＝ 48 ➔ <strong>Α ＝ 12</strong> με ξένα ζεύγη αθροίσματος 11 ({2,9}, {3,8}, {4,7}, {5,6}).</div>
                <div className="text-emerald-700 font-bold">Κάθε μία από τις 4 κάρτες έχει 2 διατάξεις για εκατοντάδες/δεκάδες: 2⁴ ＝ 16 σύνολα.</div>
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

export default function Nandu2025Page() {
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
        { '@type': 'ListItem', position: 3, name: t.schemaCurrent, item: `${baseUrl}/protipa/nandu-2025` }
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