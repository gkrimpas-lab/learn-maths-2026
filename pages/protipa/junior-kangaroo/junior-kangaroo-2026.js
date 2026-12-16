import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { LAYOUT } from '../../../shared/layout-config';

// Βοηθητική συνάρτηση για άτονα κεφαλαία
function toCleanUppercase(str) {
  if (!str) return '';
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}

// Κάθετο κλάσμα (στοιχισμένο στο κέντρο)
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

const TOTAL_QUESTIONS = 25;
const MAX_SCORE = 15 * 5 + 10 * 6; // 135 βαθμοί
const TOTAL_TIME_SECONDS = 60 * 60; // 60 λεπτά

const I18N = {
  el: {
    metaTitle: 'Junior Kangaroo 2026 (UK Maths Trust) – Διαδραστικό Τεστ & Λύσεις | LearnMaths.gr',
    metaDesc: 'Λύσε online τα 25 θέματα του διαγωνισμού Junior Kangaroo 2026 (UK Maths Trust) με χρονόμετρο 60 λεπτών, βαθμολόγηση 5/6 βαθμοί (άριστα 135) και αναλυτικές λύσεις.',
    backText: 'Ενδεικτικά Θέματα Προτύπων',
    heroBadge: 'Junior Kangaroo 2026 • UK Maths Trust • 25 Ερωτήσεις',
    heroTitle: 'Junior Kangaroo 2026 – Διαδραστικό Τεστ & Λύσεις',
    heroSubtitle: 'Διαγωνισμός Junior Kangaroo (9 Ιουνίου 2026, UK Maths Trust). Περιλαμβάνει 25 ερωτήσεις πολλαπλής επιλογής με χρονόμετρο 60 λεπτών, βαθμολογία 5 βαθμούς (Θ. 1–15) και 6 βαθμούς (Θ. 16–25), άριστα 135 βαθμούς και αναλυτικές λύσεις με σχήματα.',
    answeredLabel: 'Απαντημένες:',
    ofTotal: `από ${TOTAL_QUESTIONS}`,
    scoringLabel: 'Βαθμολογία:',
    scoringValue: `5 βαθμοί (Θ. 1–15) & 6 βαθμοί (Θ. 16–25) • Άριστα: ${MAX_SCORE}`,
    timerOn: '⏳ Χρονόμετρο: 60 λεπτά',
    timerOff: '⏳ Χρονόμετρο: Ανενεργό',
    resultTitle: 'Αποτέλεσμα Junior Kangaroo 2026',
    finalScoreLabel: 'Τελική Βαθμολογία',
    correctOutOf: (c) => `(${c} σωστές στις ${TOTAL_QUESTIONS} ερωτήσεις)`,
    scoringBreakdown: `(Ερωτήσεις 1–15: 5 βαθμοί | Ερωτήσεις 16–25: 6 βαθμοί | Χωρίς αρνητική βαθμολογία)`,
    resultSubtitle: 'Δες παρακάτω τις απαντήσεις σου και την αναλυτική μαθηματική επεξήγηση κάθε ερώτησης.',
    questionPrefix: 'Ερώτηση',
    pointsEarned: (pts) => `✅ +${pts} βαθμοί`,
    pointsZero: '❌ 0 βαθμοί',
    explainTitleSubmitted: 'Μαθηματική Επεξήγηση:',
    explainTitlePreview: 'Προβολή Αναλυτικής Λύσης & Σχήματος',
    submitMainBtn: (c) => `Οριστική Υποβολή (${c} από ${TOTAL_QUESTIONS})`,
    barScore: (s) => `Βαθμολογία: ${s} / ${MAX_SCORE}`,
    barAnswered: (c) => `Απαντήσεις: ${c} / ${TOTAL_QUESTIONS}`,
    barPercent: 'Ποσοστό:',
    barRemaining: 'Υπολείπονται:',
    retryBtn: '🔄 Επανάληψη Τεστ',
    checkBtn: 'Έλεγχος & Βαθμολόγηση ➔',
    schemaHome: 'Αρχική',
    schemaHub: 'Ενδεικτικά Θέματα Προτύπων',
    schemaCurrent: 'Junior Kangaroo 2026',
    schemaQuizName: 'Junior Kangaroo 2026 (UK Maths Trust) – Διαδραστικό Τεστ',
    schemaQuizDesc: '25 ερωτήσεις πολλαπλής επιλογής του διαγωνισμού Junior Kangaroo 2026 με χρονόμετρο 60 λεπτών, αυτόματη βαθμολόγηση (άριστα 135) και αναλυτικές λύσεις.',
    schemaEduLevel: "Α'–Β' Γυμνασίου",
    sofaLabel: 'καναπές',
    loveSeatLabel: 'διθέσιος',
    chairLabel: 'πολυθρόνα'
  },
  en: {
    metaTitle: 'Junior Kangaroo 2026 (UK Maths Trust) – Interactive Test & Solutions | LearnMaths.gr',
    metaDesc: 'Practice online with the 25 questions of the 2026 Junior Kangaroo (UK Maths Trust) with a 60-minute timer, 5/6-mark scoring (out of 135), and full solutions.',
    backText: 'Model School Exams',
    heroBadge: 'Junior Kangaroo 2026 • UK Maths Trust • 25 Questions',
    heroTitle: 'Junior Kangaroo 2026 – Interactive Test & Solutions',
    heroSubtitle: 'Junior Kangaroo competition (9 June 2026, UK Maths Trust). Includes 25 multiple-choice questions with a 60-minute timer, 5 marks (Q1–15) and 6 marks (Q16–25), maximum score 135, and detailed solutions with diagrams.',
    answeredLabel: 'Answered:',
    ofTotal: `of ${TOTAL_QUESTIONS}`,
    scoringLabel: 'Scoring:',
    scoringValue: `5 marks (Q1–15) & 6 marks (Q16–25) • Max: ${MAX_SCORE}`,
    timerOn: '⏳ Timer: 60 minutes',
    timerOff: '⏳ Timer: Disabled',
    resultTitle: 'Junior Kangaroo 2026 Results',
    finalScoreLabel: 'Final Score',
    correctOutOf: (c) => `(${c} correct out of ${TOTAL_QUESTIONS} questions)`,
    scoringBreakdown: `(Questions 1–15: 5 marks | Questions 16–25: 6 marks | No penalty for wrong answers)`,
    resultSubtitle: 'Review your answers below with step-by-step mathematical explanations for every question.',
    questionPrefix: 'Question',
    pointsEarned: (pts) => `✅ +${pts} marks`,
    pointsZero: '❌ 0 marks',
    explainTitleSubmitted: 'Mathematical Explanation:',
    explainTitlePreview: 'View Step-by-Step Solution & Diagram',
    submitMainBtn: (c) => `Final Submission (${c} of ${TOTAL_QUESTIONS})`,
    barScore: (s) => `Score: ${s} / ${MAX_SCORE}`,
    barAnswered: (c) => `Answered: ${c} / ${TOTAL_QUESTIONS}`,
    barPercent: 'Percentage:',
    barRemaining: 'Remaining:',
    retryBtn: '🔄 Retake Test',
    checkBtn: 'Check & Grade ➔',
    schemaHome: 'Home',
    schemaHub: 'Model School Entrance Prep',
    schemaCurrent: 'Junior Kangaroo 2026',
    schemaQuizName: 'Junior Kangaroo 2026 (UK Maths Trust) – Interactive Test',
    schemaQuizDesc: '25 multiple-choice questions from the 2026 Junior Kangaroo competition with a 60-minute timer, automatic scoring (max 135), and detailed solutions.',
    schemaEduLevel: 'Years 7–8 / S1–S2',
    sofaLabel: 'sofa',
    loveSeatLabel: 'love seat',
    chairLabel: 'chair'
  }
};

function renderKangarooSilhouette(facing = 'right', keyPrefix = 'k') {
  const transform = facing === 'left' ? 'translate(54, 0) scale(-1, 1)' : undefined;
  return (
    <g key={keyPrefix} transform={transform}>
      <path
        d="M 10 38 C 7 35, 11 31, 15 33 C 19 30, 23 23, 30 22 C 35 21, 37 16, 36 9 C 36 6, 39 6, 40 9 L 41 13 L 43 8 C 44 6, 46 7, 45 10 L 43 18 C 45 20, 49 21, 52 22 C 53 23, 52 25, 49 25 L 43 26 C 42 30, 39 34, 38 38 L 41 42 L 38 42 L 35 37 C 32 38, 29 40, 27 42 L 24 42 C 26 39, 28 36, 27 33 C 24 33, 21 35, 18 38 C 15 40, 12 39, 10 38 Z"
        fill="#475569"
        stroke="#0f172a"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="44" cy="19.5" r="1.3" fill="#ffffff" />
      <circle cx="44.3" cy="19.5" r="0.7" fill="#0f172a" />
    </g>
  );
}

function renderQuestionSvg(svgType, locale) {
  const isEn = locale === 'en';
  const t = I18N[locale];

  // Ερώτηση 2: Τρίφυλλο κομμάτι 1x3 και σχήματα Α, Β, Γ, Δ, Ε
  if (svgType === 'q2') {
    const labels = isEn ? ['A', 'B', 'C', 'D', 'E'] : ['Α', 'Β', 'Γ', 'Δ', 'Ε'];
    return (
      <div className="space-y-4 p-3 sm:p-4 bg-slate-50 rounded-2xl border border-slate-200">
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 110 36" className="w-full max-w-[120px] h-auto select-none mx-auto block" role="img" aria-label={isEn ? '1 by 3 strip' : 'Κομμάτι 1 επί 3'}>
            {[0, 1, 2].map((i) => (
              <rect key={i} x={10 + i * 30} y={4} width={30} height={28} fill="#cbd5e1" stroke="#1e293b" strokeWidth="2.2" />
            ))}
          </svg>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-slate-200 items-end">
          {/* A: 4x4 hollow frame (12 squares) */}
          <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex flex-col items-center">
            <span className="text-xs font-black text-slate-800 mb-1 self-start">{labels[0]}</span>
            <svg viewBox="0 0 92 92" className="w-full max-w-[82px] h-auto select-none">
              {[0, 1, 2, 3].map((r) =>
                [0, 1, 2, 3].map((c) => {
                  if (r !== 0 && r !== 3 && c !== 0 && c !== 3) return null;
                  return <rect key={`${r}-${c}`} x={6 + c * 20} y={6 + r * 20} width={20} height={20} fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.8" />;
                })
              )}
            </svg>
          </div>

          {/* B: 3x4 filled rectangle (12 squares) */}
          <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex flex-col items-center">
            <span className="text-xs font-black text-slate-800 mb-1 self-start">{labels[1]}</span>
            <svg viewBox="0 0 92 72" className="w-full max-w-[82px] h-auto select-none">
              {[0, 1, 2].map((r) =>
                [0, 1, 2, 3].map((c) => (
                  <rect key={`${r}-${c}`} x={6 + c * 20} y={6 + r * 20} width={20} height={20} fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.8" />
                ))
              )}
            </svg>
          </div>

          {/* C: 4 top-left (cols 0-3), 4 bottom-left (cols 0-3), 1 center (col 3), 3 right-middle (cols 4-6) = 12 squares */}
          <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex flex-col items-center">
            <span className="text-xs font-black text-slate-800 mb-1 self-start">{labels[2]}</span>
            <svg viewBox="0 0 152 72" className="w-full max-w-[126px] h-auto select-none">
              {[0, 1, 2, 3].map((c) => (
                <rect key={`ct-${c}`} x={6 + c * 20} y={6} width={20} height={20} fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.8" />
              ))}
              {[3, 4, 5, 6].map((c) => (
                <rect key={`cm-${c}`} x={6 + c * 20} y={26} width={20} height={20} fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.8" />
              ))}
              {[0, 1, 2, 3].map((c) => (
                <rect key={`cb-${c}`} x={6 + c * 20} y={46} width={20} height={20} fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.8" />
              ))}
            </svg>
          </div>

          {/* D: Base of 7 (cols 0-6), col 3 has 2 above (rows 1,2), col 6 has 3 above (rows 0,1,2) = 12 squares */}
          <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex flex-col items-center">
            <span className="text-xs font-black text-slate-800 mb-1 self-start">{labels[3]}</span>
            <svg viewBox="0 0 152 92" className="w-full max-w-[126px] h-auto select-none">
              {[0, 1, 2, 3, 4, 5, 6].map((c) => (
                <rect key={`db-${c}`} x={6 + c * 20} y={66} width={20} height={20} fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.8" />
              ))}
              <rect x={6 + 3 * 20} y={46} width={20} height={20} fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.8" />
              <rect x={6 + 3 * 20} y={26} width={20} height={20} fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.8" />
              <rect x={6 + 6 * 20} y={46} width={20} height={20} fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.8" />
              <rect x={6 + 6 * 20} y={26} width={20} height={20} fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.8" />
              <rect x={6 + 6 * 20} y={6} width={20} height={20} fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.8" />
            </svg>
          </div>

          {/* E: Top prong cols 0-3 (4), middle cols 2-5 (4), bottom prong cols 0-3 (4) = 12 squares */}
          <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex flex-col items-center col-span-2 sm:col-span-1">
            <span className="text-xs font-black text-slate-800 mb-1 self-start">{labels[4]}</span>
            <svg viewBox="0 0 132 72" className="w-full max-w-[114px] h-auto select-none">
              {[0, 1, 2, 3].map((c) => (
                <rect key={`et-${c}`} x={6 + c * 20} y={6} width={20} height={20} fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.8" />
              ))}
              {[2, 3, 4, 5].map((c) => (
                <rect key={`em-${c}`} x={6 + c * 20} y={26} width={20} height={20} fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.8" />
              ))}
              {[0, 1, 2, 3].map((c) => (
                <rect key={`eb-${c}`} x={6 + c * 20} y={46} width={20} height={20} fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.8" />
              ))}
            </svg>
          </div>
        </div>
      </div>
    );
  }

  // Ερώτηση 3: Λίμνη με 10 νησιά και 12 γέφυρες από P σε Q
  if (svgType === 'q3') {
    const islands = [
      { id: 'P', cx: 52, cy: 92, rx: 22, ry: 17, label: 'P' },
      { id: 'n1', cx: 112, cy: 34, rx: 19, ry: 11 },
      { id: 'n2', cx: 192, cy: 36, rx: 21, ry: 12 },
      { id: 'n3', cx: 268, cy: 54, rx: 22, ry: 12 },
      { id: 'c1', cx: 132, cy: 86, rx: 14, ry: 11 },
      { id: 'c2', cx: 188, cy: 108, rx: 20, ry: 11 },
      { id: 'n4', cx: 84, cy: 146, rx: 18, ry: 11 },
      { id: 'n5', cx: 146, cy: 158, rx: 20, ry: 12 },
      { id: 'n6', cx: 222, cy: 160, rx: 16, ry: 12 },
      { id: 'Q', cx: 280, cy: 118, rx: 22, ry: 17, label: 'Q' }
    ];
    // Ακριβώς 12 γέφυρες όπως στο σχήμα της εκφώνησης
    const bridges = [
      [52, 92, 112, 34],   // P - n1
      [52, 92, 132, 86],   // P - c1
      [52, 92, 84, 146],   // P - n4 (γέφυρα 1)
      [112, 34, 192, 36],  // n1 - n2
      [192, 36, 268, 54],  // n2 - n3 (γέφυρα 3)
      [192, 36, 132, 86],  // n2 - c1
      [268, 54, 280, 118], // n3 - Q (γέφυρα 4)
      [146, 158, 188, 108],// n5 - c2
      [188, 108, 280, 118],// c2 - Q
      [84, 146, 146, 158], // n4 - n5 (γέφυρα 2)
      [146, 158, 222, 160],// n5 - n6
      [222, 160, 280, 118] // n6 - Q
    ];
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 330 192" className="w-full max-w-[360px] h-auto select-none mx-auto block" role="img" aria-label={isEn ? 'Lake with 10 islands and 12 bridges from P to Q' : 'Λίμνη με 10 νησιά και 12 γέφυρες από το P στο Q'}>
          <rect x="10" y="10" width="310" height="172" rx="22" fill="#cbd5e1" />
          {bridges.map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
          ))}
          {islands.map((isl) => (
            <g key={isl.id}>
              <ellipse cx={isl.cx} cy={isl.cy} rx={isl.rx} ry={isl.ry} fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
              {isl.label && (
                <text x={isl.cx} y={isl.cy + 5} textAnchor="middle" fontSize="14" fontWeight="900" fill="#0f172a">
                  {isl.label}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
    );
  }
  // Ερώτηση 6: Καναπές (220 cm), Διθέσιος (160 cm), Πολυθρόνα (?)
  if (svgType === 'q6') {
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 390 115" className="w-full max-w-[420px] h-auto select-none font-sans mx-auto block" role="img" aria-label={isEn ? 'Sofa, love seat, and chair widths' : 'Πλάτη καναπέ, διθέσιου και πολυθρόνας'}>
          <text x="72" y="18" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">{t.sofaLabel}</text>
          <rect x="12" y="24" width="120" height="12" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.6" />
          <rect x="12" y="36" width="14" height="44" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.6" />
          <rect x="26" y="36" width="30" height="44" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
          <rect x="56" y="36" width="30" height="44" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
          <rect x="86" y="36" width="32" height="44" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
          <rect x="118" y="36" width="14" height="44" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.6" />
          <text x="72" y="99" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0f172a">220 cm</text>

          <text x="206" y="18" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">{t.loveSeatLabel}</text>
          <rect x="160" y="24" width="92" height="12" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.6" />
          <rect x="160" y="36" width="14" height="44" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.6" />
          <rect x="174" y="36" width="32" height="44" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
          <rect x="206" y="36" width="32" height="44" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
          <rect x="238" y="36" width="14" height="44" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.6" />
          <text x="206" y="99" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0f172a">160 cm</text>

          <text x="318" y="18" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">{t.chairLabel}</text>
          <rect x="284" y="24" width="68" height="12" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.6" />
          <rect x="284" y="36" width="14" height="44" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.6" />
          <rect x="298" y="36" width="40" height="44" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
          <rect x="338" y="36" width="14" height="44" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.6" />
          <text x="318" y="99" textAnchor="middle" fontSize="13" fontWeight="900" fill="#be123c">?</text>
        </svg>
      </div>
    );
  }

  // Ερώτηση 7: 5 λουκέτα και 5 κλειδιά
  if (svgType === 'q7') {
    const padlocks = [
      { code: 'DAD', x: 18, y: 16 },
      { code: 'BHD', x: 96, y: 16 },
      { code: 'AHD', x: 18, y: 74 },
      { code: 'ABD', x: 96, y: 74 },
      { code: 'HAB', x: 174, y: 74 }
    ];
    const keys = [
      { num: '184', x: 256, y: 14 },
      { num: '812', x: 334, y: 14 },
      { num: '124', x: 256, y: 72 },
      { num: '?', x: 318, y: 72, highlight: true },
      { num: '414', x: 380, y: 72 }
    ];
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 445 122" className="w-full max-w-[460px] h-auto select-none font-mono mx-auto block" role="img" aria-label={isEn ? 'Five padlocks and five numbered keys' : 'Πέντε λουκέτα και πέντε αριθμημένα κλειδιά'}>
          {padlocks.map((p) => (
            <g key={p.code} transform={`translate(${p.x}, ${p.y})`}>
              <path d="M 12 14 C 12 2, 42 2, 42 14" fill="none" stroke="#334155" strokeWidth="3.5" />
              <rect x="4" y="13" width="46" height="24" rx="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
              <text x="27" y="29" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0f172a">{p.code}</text>
            </g>
          ))}
          {keys.map((k) => (
            <g key={`${k.num}-${k.x}`} transform={`translate(${k.x}, ${k.y})`}>
              <rect x="2" y="11" width="14" height="4" fill="#0f172a" />
              <rect x="4" y="5" width="3" height="6" fill="#0f172a" />
              <rect x="10" y="7" width="3" height="4" fill="#0f172a" />
              <ellipse
                cx="34"
                cy="13"
                rx="18"
                ry="11"
                fill={k.highlight ? '#fef3c7' : '#ffffff'}
                stroke={k.highlight ? '#be123c' : '#0f172a'}
                strokeWidth={k.highlight ? '2.5' : '2'}
              />
              <text x="34" y="17" textAnchor="middle" fontSize="11.5" fontWeight="900" fill={k.highlight ? '#be123c' : '#0f172a'}>
                {k.num}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  // Ερώτηση 9: Πλέγμα 2x2 με αθροίσματα γραμμών και στηλών
  if (svgType === 'q9') {
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 180 155" className="w-full max-w-[190px] h-auto select-none font-serif italic mx-auto block" role="img" aria-label={isEn ? '2 by 2 grid with row sums 2, 3 and column sums 1, 4' : 'Πλέγμα 2 επί 2 με αθροίσματα γραμμών 2, 3 και στηλών 1, 4'}>
          <rect x="24" y="14" width="44" height="44" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
          <rect x="68" y="14" width="44" height="44" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
          <rect x="24" y="58" width="44" height="44" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
          <rect x="68" y="58" width="44" height="44" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />

          <text x="46" y="42" textAnchor="middle" fontSize="18" fill="#0f172a">a</text>
          <text x="90" y="42" textAnchor="middle" fontSize="18" fill="#0f172a">b</text>
          <text x="46" y="86" textAnchor="middle" fontSize="18" fill="#0f172a">c</text>
          <text x="90" y="86" textAnchor="middle" fontSize="18" fill="#0f172a">d</text>

          <line x1="112" y1="36" x2="138" y2="36" stroke="#0f172a" strokeWidth="1.6" />
          <polygon points="145,36 136,32 136,40" fill="#0f172a" />
          <text x="155" y="41" fontStyle="normal" fontWeight="800" fontSize="15" fill="#0f172a">2</text>

          <line x1="112" y1="80" x2="138" y2="80" stroke="#0f172a" strokeWidth="1.6" />
          <polygon points="145,80 136,76 136,84" fill="#0f172a" />
          <text x="155" y="85" fontStyle="normal" fontWeight="800" fontSize="15" fill="#0f172a">3</text>

          <line x1="46" y1="102" x2="46" y2="122" stroke="#0f172a" strokeWidth="1.6" />
          <polygon points="46,129 42,120 50,120" fill="#0f172a" />
          <text x="46" y="146" textAnchor="middle" fontStyle="normal" fontWeight="800" fontSize="15" fill="#0f172a">1</text>

          <line x1="90" y1="102" x2="90" y2="122" stroke="#0f172a" strokeWidth="1.6" />
          <polygon points="90,129 86,120 94,120" fill="#0f172a" />
          <text x="90" y="146" textAnchor="middle" fontStyle="normal" fontWeight="800" fontSize="15" fill="#0f172a">4</text>
        </svg>
      </div>
    );
  }

  // Ερώτηση 18: Τρία επικαλυπτόμενα τετράγωνα 3 cm, 5 cm, 7 cm
  if (svgType === 'q18') {
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 210 195" className="w-full max-w-[230px] h-auto select-none font-mono mx-auto block" role="img" aria-label={isEn ? 'Three overlapping squares of sides 3 cm, 5 cm, and 7 cm' : 'Τρία τετράγωνα με πλευρές 3 cm, 5 cm και 7 cm'}>
          <rect x="16" y="24" width="42" height="42" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.8" />
          <rect x="37" y="45" width="70" height="70" fill="#94a3b8" fillOpacity="0.65" stroke="#0f172a" strokeWidth="1.8" />
          <rect x="72" y="80" width="98" height="98" fill="#64748b" fillOpacity="0.55" stroke="#0f172a" strokeWidth="1.8" />

          <text x="37" y="18" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0f172a">3 cm</text>
          <text x="72" y="127" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0f172a">5 cm</text>
          <text x="121" y="190" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0f172a">7 cm</text>
        </svg>
      </div>
    );
  }

  // Ερώτηση 19: Σχήμα 5 κελιών
  if (svgType === 'q19') {
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 130 130" className="w-full max-w-[140px] h-auto select-none mx-auto block" role="img" aria-label={isEn ? 'Five cells arranged in an L shape' : 'Πέντε τετραγωνάκια σε διάταξη Γ'}>
          <rect x="16" y="14" width="32" height="32" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
          <rect x="48" y="14" width="32" height="32" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
          <rect x="80" y="14" width="32" height="32" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
          <rect x="16" y="46" width="32" height="32" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
          <rect x="16" y="78" width="32" height="32" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  // Ερώτηση 21: Οκτώ καγκουρό σε σειρά
  if (svgType === 'q21') {
    const dirs = ['right', 'right', 'right', 'left', 'right', 'left', 'left', 'left'];
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 460 56" className="w-full max-w-[520px] h-auto select-none mx-auto block" role="img" aria-label={isEn ? 'Eight kangaroos standing in a line' : 'Οκτώ καγκουρό σε μια γραμμή'}>
          {dirs.map((d, idx) => (
            <g key={idx} transform={`translate(${6 + idx * 56}, 4)`}>
              {renderKangarooSilhouette(d, `k-${idx}`)}
            </g>
          ))}
        </svg>
      </div>
    );
  }

  // Ερώτηση 24: Πυραμίδα 4 σειρών (4, 3, 2, 1 κουτιά)
  if (svgType === 'q24') {
    const bw = 44;
    const bh = 24;
    const rows = [
      { count: 1, y: 12 },
      { count: 2, y: 36 },
      { count: 3, y: 60 },
      { count: 4, y: 84 }
    ];
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 210 120" className="w-full max-w-[230px] h-auto select-none mx-auto block" role="img" aria-label={isEn ? 'Four-row number pyramid' : 'Πυραμίδα αριθμών τεσσάρων σειρών'}>
          {rows.map((row, rIdx) => {
            const totalW = row.count * bw;
            const startX = (210 - totalW) / 2;
            return Array.from({ length: row.count }).map((_, cIdx) => (
              <rect
                key={`${rIdx}-${cIdx}`}
                x={startX + cIdx * bw}
                y={row.y}
                width={bw}
                height={bh}
                fill="#ffffff"
                stroke="#0f172a"
                strokeWidth="2"
              />
            ));
          })}
        </svg>
      </div>
    );
  }

  // Ερώτηση 25: Χάρτης τεσσάρων γειτονικών περιοχών
  if (svgType === 'q25') {
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 220 155" className="w-full max-w-[240px] h-auto select-none mx-auto block" role="img" aria-label={isEn ? 'Map of four regions sharing borders' : 'Χάρτης τεσσάρων περιοχών με κοινά σύνορα'}>
          <path
            d="M 24 88 C 16 62, 28 24, 62 18 C 92 14, 118 20, 148 16 L 122 48 C 122 72, 134 94, 112 106 C 92 114, 72 96, 52 104 Z"
            fill="#f8fafc"
            stroke="#0f172a"
            strokeWidth="2"
          />
          <path
            d="M 148 16 C 176 26, 202 36, 198 66 C 194 94, 184 114, 152 114 L 118 104 C 134 92, 122 72, 122 48 Z"
            fill="#f1f5f9"
            stroke="#0f172a"
            strokeWidth="2"
          />
          <path
            d="M 24 88 L 52 104 C 58 118, 56 132, 46 138 C 28 134, 20 112, 24 88 Z"
            fill="#e2e8f0"
            stroke="#0f172a"
            strokeWidth="2"
          />
          <path
            d="M 52 104 C 72 96, 92 114, 112 106 L 118 104 L 152 114 C 132 132, 92 144, 46 138 C 56 132, 58 118, 52 104 Z"
            fill="#f8fafc"
            stroke="#0f172a"
            strokeWidth="2"
          />
        </svg>
      </div>
    );
  }

  return null;
}

function getQuestionsJuniorKangaroo2026(locale) {
  const isEn = locale === 'en';
  const sec1 = isEn ? '5 MARKS EACH (Q1–15)' : '5 ΒΑΘΜΟΙ (ΕΡΩΤΗΣΕΙΣ 1–15)';
  const sec2 = isEn ? '6 MARKS EACH (Q16–25)' : '6 ΒΑΘΜΟΙ (ΕΡΩΤΗΣΕΙΣ 16–25)';

  return [
    {
      id: 1,
      officialNumber: 1,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'A fly has six legs and a spider has eight legs. A group of three flies and two spiders has the same number of legs in total as a group of seven chickens and some dogs. How many dogs are in the second group?'
        : 'Μια μύγα έχει έξι πόδια και μια αράχνη έχει οκτώ πόδια. Μια ομάδα από τρεις μύγες και δύο αράχνες έχει συνολικά τον ίδιο αριθμό ποδιών με μια ομάδα από επτά κότες και μερικούς σκύλους. Πόσοι σκύλοι υπάρχουν στη δεύτερη ομάδα;',
      options: [
        { key: 'A', label: '2', raw: '2' },
        { key: 'B', label: '3', raw: '3' },
        { key: isEn ? 'C' : 'Γ', label: '4', raw: '4' },
        { key: isEn ? 'D' : 'Δ', label: '5', raw: '5' },
        { key: 'E', label: '6', raw: '6' }
      ],
      correctRaw: '5',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Three flies and two spiders have 3 · 6 ＋ 2 · 8 ＝ 18 ＋ 16 ＝ <strong>34 legs</strong> in total.</div>
          <div>2. Seven chickens have 7 · 2 ＝ <strong>14 legs</strong> in total.</div>
          <div>3. The dogs therefore have 34 － 14 ＝ <strong>20 legs</strong> in total.</div>
          <div>4. Since each dog has 4 legs, the number of dogs is <Frac num="20" den="4" /> ＝ <strong className="text-emerald-700">5</strong> (Choice <strong>D</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Οι τρεις μύγες και οι δύο αράχνες έχουν συνολικά 3 · 6 ＋ 2 · 8 ＝ 18 ＋ 16 ＝ <strong>34 πόδια</strong>.</div>
          <div>2. Οι επτά κότες έχουν συνολικά 7 · 2 ＝ <strong>14 πόδια</strong>.</div>
          <div>3. Συνεπώς, οι σκύλοι έχουν συνολικά 34 － 14 ＝ <strong>20 πόδια</strong>.</div>
          <div>4. Επειδή κάθε σκύλος έχει 4 πόδια, ο αριθμός των σκύλων είναι <Frac num="20" den="4" /> ＝ <strong className="text-emerald-700">5</strong> (Επιλογή <strong>Δ</strong>).</div>
        </div>
      )
    },
    {
      id: 2,
      officialNumber: 2,
      group: sec1,
      points: 5,
      hasSvg: 'q2',
      promptText: isEn
        ? 'Sritha has four copies of this shape. Which of the following could she not make from her four copies?'
        : 'Η Σρίθα έχει τέσσερα αντίγραφα αυτού του σχήματος. Ποιο από τα παρακάτω σχήματα δεν μπορεί να φτιάξει από τα τέσσερα αντίγραφά της;',
      options: isEn
        ? [
            { key: 'A', label: 'A', raw: 'A' },
            { key: 'B', label: 'B', raw: 'B' },
            { key: 'C', label: 'C', raw: 'C' },
            { key: 'D', label: 'D', raw: 'D' },
            { key: 'E', label: 'E', raw: 'E' }
          ]
        : [
            { key: 'A', label: 'Α', raw: 'Α' },
            { key: 'B', label: 'Β', raw: 'Β' },
            { key: 'Γ', label: 'Γ', raw: 'Γ' },
            { key: 'Δ', label: 'Δ', raw: 'Δ' },
            { key: 'E', label: 'Ε', raw: 'Ε' }
          ],
      correctRaw: isEn ? 'E' : 'Ε',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. In shape <strong>E</strong>, the two squares at the ends of the two left &ldquo;prongs&rdquo; and the two squares at the end of the right &ldquo;spike&rdquo; can only be filled with horizontal copies of the 1×3 shape.</div>
          <div>2. However, this leaves three disconnected squares (marked with <strong>×</strong>), which cannot be filled by the fourth copy of the 1×3 shape.</div>
          <div>3. The diagrams below show how <strong>A, B, C, and D</strong> can each be formed with four 1×3 copies, while <strong>E</strong> cannot (Choice <strong>E</strong>).</div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2">
            {/* A ✓ */}
            <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-black text-emerald-700 self-start">A ✓</span>
              <svg viewBox="0 0 88 88" className="w-full max-w-[80px] h-auto select-none mt-1">
                <rect x="4" y="4" width="60" height="20" fill="#fca5a5" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="24" y1="4" x2="24" y2="24" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="44" y1="4" x2="44" y2="24" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="64" y="4" width="20" height="60" fill="#93c5fd" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="64" y1="24" x2="84" y2="24" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="64" y1="44" x2="84" y2="44" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="24" y="64" width="60" height="20" fill="#86efac" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="44" y1="64" x2="44" y2="84" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="64" y1="64" x2="64" y2="84" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="4" y="24" width="20" height="60" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="4" y1="44" x2="24" y2="44" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="4" y1="64" x2="24" y2="64" stroke="#0f172a" strokeWidth="1.2" />
              </svg>
            </div>

            {/* B ✓ */}
            <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-black text-emerald-700 self-start">B ✓</span>
              <svg viewBox="0 0 88 68" className="w-full max-w-[80px] h-auto select-none mt-1">
                {[
                  { x: 4, fill: '#fca5a5' },
                  { x: 24, fill: '#93c5fd' },
                  { x: 44, fill: '#86efac' },
                  { x: 64, fill: '#fde047' }
                ].map((col, idx) => (
                  <g key={idx}>
                    <rect x={col.x} y="4" width="20" height="60" fill={col.fill} stroke="#0f172a" strokeWidth="1.5" />
                    <line x1={col.x} y1="24" x2={col.x + 20} y2="24" stroke="#0f172a" strokeWidth="1.2" />
                    <line x1={col.x} y1="44" x2={col.x + 20} y2="44" stroke="#0f172a" strokeWidth="1.2" />
                  </g>
                ))}
              </svg>
            </div>

            {/* C ✓ */}
            <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-black text-emerald-700 self-start">C ✓</span>
              <svg viewBox="0 0 148 68" className="w-full max-w-[116px] h-auto select-none mt-1">
                <rect x="4" y="4" width="60" height="20" fill="#fca5a5" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="24" y1="4" x2="24" y2="24" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="44" y1="4" x2="44" y2="24" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="4" y="44" width="60" height="20" fill="#93c5fd" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="24" y1="44" x2="24" y2="64" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="44" y1="44" x2="44" y2="64" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="64" y="4" width="20" height="60" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="64" y1="24" x2="84" y2="24" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="64" y1="44" x2="84" y2="44" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="84" y="24" width="60" height="20" fill="#86efac" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="104" y1="24" x2="104" y2="44" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="124" y1="24" x2="124" y2="44" stroke="#0f172a" strokeWidth="1.2" />
              </svg>
            </div>

            {/* D ✓ */}
            <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-black text-emerald-700 self-start">D ✓</span>
              <svg viewBox="0 0 148 88" className="w-full max-w-[116px] h-auto select-none mt-1">
                <rect x="4" y="64" width="60" height="20" fill="#fca5a5" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="24" y1="64" x2="24" y2="84" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="44" y1="64" x2="44" y2="84" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="64" y="24" width="20" height="60" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="64" y1="44" x2="84" y2="44" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="64" y1="64" x2="84" y2="64" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="84" y="64" width="60" height="20" fill="#93c5fd" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="104" y1="64" x2="104" y2="84" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="124" y1="64" x2="124" y2="84" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="124" y="4" width="20" height="60" fill="#86efac" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="124" y1="24" x2="144" y2="24" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="124" y1="44" x2="144" y2="44" stroke="#0f172a" strokeWidth="1.2" />
              </svg>
            </div>

            {/* E ✗ */}
            <div className="bg-rose-50/70 p-2 rounded-xl border border-rose-300 flex flex-col items-center col-span-2 sm:col-span-1">
              <span className="text-[11px] font-black text-rose-800 self-start">E ✗</span>
              <svg viewBox="0 0 128 68" className="w-full max-w-[106px] h-auto select-none mt-1 font-sans">
                <rect x="4" y="4" width="60" height="20" fill="#fca5a5" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="24" y1="4" x2="24" y2="24" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="44" y1="4" x2="44" y2="24" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="64" y="4" width="20" height="20" fill="#fee2e2" stroke="#0f172a" strokeWidth="1.5" />
                <text x="74" y="18" textAnchor="middle" fontSize="12" fontWeight="900" fill="#dc2626">×</text>
                <rect x="44" y="24" width="20" height="20" fill="#fee2e2" stroke="#0f172a" strokeWidth="1.5" />
                <text x="54" y="38" textAnchor="middle" fontSize="12" fontWeight="900" fill="#dc2626">×</text>
                <rect x="64" y="24" width="60" height="20" fill="#86efac" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="84" y1="24" x2="84" y2="44" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="104" y1="24" x2="104" y2="44" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="4" y="44" width="60" height="20" fill="#93c5fd" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="24" y1="44" x2="24" y2="64" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="44" y1="44" x2="44" y2="64" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="64" y="44" width="20" height="20" fill="#fee2e2" stroke="#0f172a" strokeWidth="1.5" />
                <text x="74" y="58" textAnchor="middle" fontSize="12" fontWeight="900" fill="#dc2626">×</text>
              </svg>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Στο σχήμα <strong>Ε</strong>, τα δύο τετράγωνα στα άκρα των δύο αριστερών «προεξοχών» και τα δύο τετράγωνα στο άκρο της δεξιάς «μύτης» μπορούν να καλυφθούν μόνο με οριζόντια αντίγραφα του σχήματος των τριών τετραγώνων.</div>
          <div>2. Όμως, έτσι μένουν τρία τετράγωνα που δεν είναι ενωμένα μεταξύ τους (με <strong>×</strong>), άρα δεν μπορούν να καλυφθούν από το τέταρτο αντίγραφο.</div>
          <div>3. Τα παρακάτω σχήματα δείχνουν έναν τρόπο με τον οποίο φτιάχνεται καθένα από τα <strong>Α, Β, Γ, Δ</strong> με τέσσερα κομμάτια 1×3, ενώ το <strong>Ε</strong> δεν μπορεί να φτιαχτεί (Επιλογή <strong>Ε</strong>).</div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2">
            {/* Α ✓ */}
            <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-black text-emerald-700 self-start">Α ✓</span>
              <svg viewBox="0 0 88 88" className="w-full max-w-[80px] h-auto select-none mt-1">
                <rect x="4" y="4" width="60" height="20" fill="#fca5a5" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="24" y1="4" x2="24" y2="24" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="44" y1="4" x2="44" y2="24" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="64" y="4" width="20" height="60" fill="#93c5fd" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="64" y1="24" x2="84" y2="24" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="64" y1="44" x2="84" y2="44" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="24" y="64" width="60" height="20" fill="#86efac" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="44" y1="64" x2="44" y2="84" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="64" y1="64" x2="64" y2="84" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="4" y="24" width="20" height="60" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="4" y1="44" x2="24" y2="44" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="4" y1="64" x2="24" y2="64" stroke="#0f172a" strokeWidth="1.2" />
              </svg>
            </div>

            {/* Β ✓ */}
            <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-black text-emerald-700 self-start">Β ✓</span>
              <svg viewBox="0 0 88 68" className="w-full max-w-[80px] h-auto select-none mt-1">
                {[
                  { x: 4, fill: '#fca5a5' },
                  { x: 24, fill: '#93c5fd' },
                  { x: 44, fill: '#86efac' },
                  { x: 64, fill: '#fde047' }
                ].map((col, idx) => (
                  <g key={idx}>
                    <rect x={col.x} y="4" width="20" height="60" fill={col.fill} stroke="#0f172a" strokeWidth="1.5" />
                    <line x1={col.x} y1="24" x2={col.x + 20} y2="24" stroke="#0f172a" strokeWidth="1.2" />
                    <line x1={col.x} y1="44" x2={col.x + 20} y2="44" stroke="#0f172a" strokeWidth="1.2" />
                  </g>
                ))}
              </svg>
            </div>

            {/* Γ ✓ */}
            <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-black text-emerald-700 self-start">Γ ✓</span>
              <svg viewBox="0 0 148 68" className="w-full max-w-[116px] h-auto select-none mt-1">
                <rect x="4" y="4" width="60" height="20" fill="#fca5a5" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="24" y1="4" x2="24" y2="24" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="44" y1="4" x2="44" y2="24" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="4" y="44" width="60" height="20" fill="#93c5fd" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="24" y1="44" x2="24" y2="64" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="44" y1="44" x2="44" y2="64" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="64" y="4" width="20" height="60" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="64" y1="24" x2="84" y2="24" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="64" y1="44" x2="84" y2="44" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="84" y="24" width="60" height="20" fill="#86efac" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="104" y1="24" x2="104" y2="44" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="124" y1="24" x2="124" y2="44" stroke="#0f172a" strokeWidth="1.2" />
              </svg>
            </div>

            {/* Δ ✓ */}
            <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-black text-emerald-700 self-start">Δ ✓</span>
              <svg viewBox="0 0 148 88" className="w-full max-w-[116px] h-auto select-none mt-1">
                <rect x="4" y="64" width="60" height="20" fill="#fca5a5" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="24" y1="64" x2="24" y2="84" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="44" y1="64" x2="44" y2="84" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="64" y="24" width="20" height="60" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="64" y1="44" x2="84" y2="44" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="64" y1="64" x2="84" y2="64" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="84" y="64" width="60" height="20" fill="#93c5fd" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="104" y1="64" x2="104" y2="84" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="124" y1="64" x2="124" y2="84" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="124" y="4" width="20" height="60" fill="#86efac" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="124" y1="24" x2="144" y2="24" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="124" y1="44" x2="144" y2="44" stroke="#0f172a" strokeWidth="1.2" />
              </svg>
            </div>

            {/* Ε ✗ */}
            <div className="bg-rose-50/70 p-2 rounded-xl border border-rose-300 flex flex-col items-center col-span-2 sm:col-span-1">
              <span className="text-[11px] font-black text-rose-800 self-start">Ε ✗</span>
              <svg viewBox="0 0 128 68" className="w-full max-w-[106px] h-auto select-none mt-1 font-sans">
                <rect x="4" y="4" width="60" height="20" fill="#fca5a5" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="24" y1="4" x2="24" y2="24" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="44" y1="4" x2="44" y2="24" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="64" y="4" width="20" height="20" fill="#fee2e2" stroke="#0f172a" strokeWidth="1.5" />
                <text x="74" y="18" textAnchor="middle" fontSize="12" fontWeight="900" fill="#dc2626">×</text>
                <rect x="44" y="24" width="20" height="20" fill="#fee2e2" stroke="#0f172a" strokeWidth="1.5" />
                <text x="54" y="38" textAnchor="middle" fontSize="12" fontWeight="900" fill="#dc2626">×</text>
                <rect x="64" y="24" width="60" height="20" fill="#86efac" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="84" y1="24" x2="84" y2="44" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="104" y1="24" x2="104" y2="44" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="4" y="44" width="60" height="20" fill="#93c5fd" stroke="#0f172a" strokeWidth="1.5" />
                <line x1="24" y1="44" x2="24" y2="64" stroke="#0f172a" strokeWidth="1.2" />
                <line x1="44" y1="44" x2="44" y2="64" stroke="#0f172a" strokeWidth="1.2" />
                <rect x="64" y="44" width="20" height="20" fill="#fee2e2" stroke="#0f172a" strokeWidth="1.5" />
                <text x="74" y="58" textAnchor="middle" fontSize="12" fontWeight="900" fill="#dc2626">×</text>
              </svg>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 3,
      officialNumber: 3,
      group: sec1,
      points: 5,
      hasSvg: 'q3',
      promptText: isEn
        ? 'The diagram shows a lake containing 10 islands linked with 12 bridges. What is the smallest number of bridges that would need to be closed to prevent anyone walking from island P to island Q?'
        : 'Το διάγραμμα δείχνει μια λίμνη που περιέχει 10 νησιά συνδεδεμένα με 12 γέφυρες. Ποιος είναι ο μικρότερος αριθμός γεφυρών που θα έπρεπε να κλείσουν ώστε να εμποδιστεί οποιοσδήποτε να περπατήσει από το νησί P στο νησί Q;',
      options: [
        { key: 'A', label: '1', raw: '1' },
        { key: 'B', label: '2', raw: '2' },
        { key: isEn ? 'C' : 'Γ', label: '3', raw: '3' },
        { key: isEn ? 'D' : 'Δ', label: '4', raw: '4' },
        { key: 'E', label: '5', raw: '5' }
      ],
      correctRaw: '2',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. There are two distinct directions of travel from island P to island Q that do not intersect: an &ldquo;upper&rdquo; route (starting with one of the two upper bridges from P) and a &ldquo;lower&rdquo; route (starting with the lowest bridge from P, labelled <strong>1</strong>). Closing only one bridge cannot prevent travel from P to Q.</div>
          <div>2. Closing either bridge <strong>1</strong> or <strong>2</strong> together with either bridge <strong>3</strong> or <strong>4</strong> closes both the upper and lower routes and prevents anyone from walking from P to Q.</div>
          <div>3. Therefore, the smallest number of bridges that could be closed is <strong className="text-emerald-700">2</strong> (Choice <strong>B</strong>).</div>
          <svg viewBox="0 0 330 192" className="w-full max-w-[340px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans">
            <rect x="8" y="8" width="314" height="176" rx="20" fill="#cbd5e1" />
            {[
              [52, 92, 112, 34],
              [52, 92, 132, 86],
              [52, 92, 84, 146],
              [112, 34, 192, 36],
              [192, 36, 268, 54],
              [192, 36, 132, 86],
              [268, 54, 280, 118],
              [146, 158, 188, 108],
              [188, 108, 280, 118],
              [84, 146, 146, 158],
              [146, 158, 222, 160],
              [222, 160, 280, 118]
            ].map(([x1, y1, x2, y2], i) => (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
            ))}
            {[
              { id: 'P', cx: 52, cy: 92, rx: 22, ry: 17, label: 'P' },
              { id: 'n1', cx: 112, cy: 34, rx: 19, ry: 11 },
              { id: 'n2', cx: 192, cy: 36, rx: 21, ry: 12 },
              { id: 'n3', cx: 268, cy: 54, rx: 22, ry: 12 },
              { id: 'c1', cx: 132, cy: 86, rx: 14, ry: 11 },
              { id: 'c2', cx: 188, cy: 108, rx: 20, ry: 11 },
              { id: 'n4', cx: 84, cy: 146, rx: 18, ry: 11 },
              { id: 'n5', cx: 146, cy: 158, rx: 20, ry: 12 },
              { id: 'n6', cx: 222, cy: 160, rx: 16, ry: 12 },
              { id: 'Q', cx: 280, cy: 118, rx: 22, ry: 17, label: 'Q' }
            ].map((isl) => (
              <g key={isl.id}>
                <ellipse cx={isl.cx} cy={isl.cy} rx={isl.rx} ry={isl.ry} fill="#ffffff" stroke="#0f172a" strokeWidth="1.7" />
                {isl.label && (
                  <text x={isl.cx} y={isl.cy + 5} textAnchor="middle" fontSize="13" fontWeight="900" fill="#0f172a">
                    {isl.label}
                  </text>
                )}
              </g>
            ))}
            {/* Labels 1, 2, 3, 4 */}
            <text x="54" y="128" fontSize="12" fontWeight="900" fill="#0f172a">1</text>
            <text x="112" y="168" fontSize="12" fontWeight="900" fill="#0f172a">2</text>
            <text x="234" y="34" fontSize="12" fontWeight="900" fill="#0f172a">3</text>
            <text x="284" y="84" fontSize="12" fontWeight="900" fill="#0f172a">4</text>
            {/* Closed bridges 2 and 4 highlighted with red X */}
            <g stroke="#dc2626" strokeWidth="2.8">
              <line x1="110" y1="146" x2="120" y2="156" /><line x1="120" y1="146" x2="110" y2="156" />
              <line x1="269" y1="81" x2="279" y2="91" /><line x1="279" y1="81" x2="269" y2="91" />
            </g>
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Υπάρχουν δύο διακριτές κατευθύνσεις μετάβασης από το νησί P στο νησί Q που δεν τέμνονται: μία «άνω» διαδρομή (που ξεκινά από μία από τις δύο πάνω γέφυρες από το P) και μία «κάτω» διαδρομή (που ξεκινά από την κατώτερη γέφυρα από το P, με αριθμό <strong>1</strong>). Κλείνοντας μόνο μία γέφυρα δεν εμποδίζεται η μετάβαση.</div>
          <div>2. Κλείνοντας είτε τη γέφυρα <strong>1</strong> είτε τη γέφυρα <strong>2</strong> μαζί με είτε τη γέφυρα <strong>3</strong> είτε τη γέφυρα <strong>4</strong>, κλείνουν και η άνω και η κάτω διαδρομή και κανείς δεν μπορεί να πάει από το P στο Q.</div>
          <div>3. Επομένως, ο μικρότερος αριθμός γεφυρών που θα έπρεπε να κλείσουν είναι <strong className="text-emerald-700">2</strong> (Επιλογή <strong>Β</strong>).</div>
          <svg viewBox="0 0 330 192" className="w-full max-w-[340px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans">
            <rect x="8" y="8" width="314" height="176" rx="20" fill="#cbd5e1" />
            {[
              [52, 92, 112, 34],
              [52, 92, 132, 86],
              [52, 92, 84, 146],
              [112, 34, 192, 36],
              [192, 36, 268, 54],
              [192, 36, 132, 86],
              [268, 54, 280, 118],
              [146, 158, 188, 108],
              [188, 108, 280, 118],
              [84, 146, 146, 158],
              [146, 158, 222, 160],
              [222, 160, 280, 118]
            ].map(([x1, y1, x2, y2], i) => (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
            ))}
            {[
              { id: 'P', cx: 52, cy: 92, rx: 22, ry: 17, label: 'P' },
              { id: 'n1', cx: 112, cy: 34, rx: 19, ry: 11 },
              { id: 'n2', cx: 192, cy: 36, rx: 21, ry: 12 },
              { id: 'n3', cx: 268, cy: 54, rx: 22, ry: 12 },
              { id: 'c1', cx: 132, cy: 86, rx: 14, ry: 11 },
              { id: 'c2', cx: 188, cy: 108, rx: 20, ry: 11 },
              { id: 'n4', cx: 84, cy: 146, rx: 18, ry: 11 },
              { id: 'n5', cx: 146, cy: 158, rx: 20, ry: 12 },
              { id: 'n6', cx: 222, cy: 160, rx: 16, ry: 12 },
              { id: 'Q', cx: 280, cy: 118, rx: 22, ry: 17, label: 'Q' }
            ].map((isl) => (
              <g key={isl.id}>
                <ellipse cx={isl.cx} cy={isl.cy} rx={isl.rx} ry={isl.ry} fill="#ffffff" stroke="#0f172a" strokeWidth="1.7" />
                {isl.label && (
                  <text x={isl.cx} y={isl.cy + 5} textAnchor="middle" fontSize="13" fontWeight="900" fill="#0f172a">
                    {isl.label}
                  </text>
                )}
              </g>
            ))}
            <text x="54" y="128" fontSize="12" fontWeight="900" fill="#0f172a">1</text>
            <text x="112" y="168" fontSize="12" fontWeight="900" fill="#0f172a">2</text>
            <text x="234" y="34" fontSize="12" fontWeight="900" fill="#0f172a">3</text>
            <text x="284" y="84" fontSize="12" fontWeight="900" fill="#0f172a">4</text>
            <g stroke="#dc2626" strokeWidth="2.8">
              <line x1="110" y1="146" x2="120" y2="156" /><line x1="120" y1="146" x2="110" y2="156" />
              <line x1="269" y1="81" x2="279" y2="91" /><line x1="279" y1="81" x2="269" y2="91" />
            </g>
          </svg>
        </div>
      )
    },
    {
      id: 4,
      officialNumber: 4,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Amy and Beth are solving Maths puzzles. Beth can solve three puzzles in the time Amy can solve two. Between them they solved 30 puzzles. How many more puzzles than Amy did Beth solve?'
        : 'Η Έιμι και η Μπεθ λύνουν μαθηματικούς γρίφους. Η Μπεθ μπορεί να λύσει τρεις γρίφους στον χρόνο που η Έιμι λύνει δύο. Μαζί έλυσαν 30 γρίφους. Πόσους περισσότερους γρίφους από την Έιμι έλυσε η Μπεθ;',
      options: [
        { key: 'A', label: '4', raw: '4' },
        { key: 'B', label: '5', raw: '5' },
        { key: isEn ? 'C' : 'Γ', label: '6', raw: '6' },
        { key: isEn ? 'D' : 'Δ', label: '7', raw: '7' },
        { key: 'E', label: '9', raw: '9' }
      ],
      correctRaw: '6',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. In each block of time where Beth solves 3 and Amy solves 2, they solve 3 ＋ 2 ＝ <strong>5 puzzles</strong> together.</div>
          <div>2. Since they solved 30 puzzles in total, there are <Frac num="30" den="5" /> ＝ <strong>6 blocks of time</strong>.</div>
          <div>3. In each block Beth solves 1 more puzzle than Amy, so she solved 6 · 1 ＝ <strong className="text-emerald-700">6</strong> more puzzles than Amy (Choice <strong>C</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Σε κάθε χρονικό διάστημα που η Μπεθ λύνει 3 και η Έιμι 2, λύνουν μαζί 3 ＋ 2 ＝ <strong>5 γρίφους</strong>.</div>
          <div>2. Αφού έλυσαν συνολικά 30 γρίφους, το πλήθος των διαστημάτων είναι <Frac num="30" den="5" /> ＝ <strong>6</strong>.</div>
          <div>3. Σε κάθε διάστημα η Μπεθ λύνει 1 γρίφο περισσότερο από την Έιμι, άρα έλυσε <strong className="text-emerald-700">6</strong> περισσότερους γρίφους συνολικά (Επιλογή <strong>Γ</strong>).</div>
        </div>
      )
    },
    {
      id: 5,
      officialNumber: 5,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'The mean of a set of five different positive integers is 4. What is the largest integer that could be in the set?'
        : 'Ο μέσος όρος ενός συνόλου πέντε διαφορετικών θετικών ακεραίων αριθμών είναι 4. Ποιος είναι ο μεγαλύτερος ακέραιος που θα μπορούσε να βρίσκεται στο σύνολο;',
      options: [
        { key: 'A', label: '10', raw: '10' },
        { key: 'B', label: '11', raw: '11' },
        { key: isEn ? 'C' : 'Γ', label: '12', raw: '12' },
        { key: isEn ? 'D' : 'Δ', label: '13', raw: '13' },
        { key: 'E', label: '15', raw: '15' }
      ],
      correctRaw: '10',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Since the mean of the five positive integers is 4, their total is 5 · 4 ＝ <strong>20</strong>.</div>
          <div>2. The smallest possible total of four different positive integers is 1 ＋ 2 ＋ 3 ＋ 4 ＝ <strong>10</strong>.</div>
          <div>3. Hence, the largest integer that could be in the set is 20 － 10 ＝ <strong className="text-emerald-700">10</strong> (Choice <strong>A</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Αφού ο μέσος όρος των πέντε θετικών ακεραίων είναι 4, το άθροισμά τους είναι 5 · 4 ＝ <strong>20</strong>.</div>
          <div>2. Το μικρότερο δυνατό άθροισμα τεσσάρων διαφορετικών θετικών ακεραίων είναι 1 ＋ 2 ＋ 3 ＋ 4 ＝ <strong>10</strong>.</div>
          <div>3. Συνεπώς, ο μεγαλύτερος ακέραιος του συνόλου μπορεί να είναι 20 － 10 ＝ <strong className="text-emerald-700">10</strong> (Επιλογή <strong>Α</strong>).</div>
        </div>
      )
    },
    {
      id: 6,
      officialNumber: 6,
      group: sec1,
      points: 5,
      hasSvg: 'q6',
      promptText: isEn
        ? 'A furniture store is selling sofas, love seats and chairs made from two types of identical modular pieces plus a back piece, as shown viewed from above. Including the armrests, the width of the sofa is 220 cm and the width of the love seat is 160 cm. What is the width, in cm, of the chair?'
        : 'Ένα κατάστημα επίπλων πουλάει καναπέδες, διθέσιους καναπέδες και πολυθρόνες με πανομοιότυπα τεμάχια καθίσματος και δύο μπράτσα, όπως φαίνονται από πάνω. Συμπεριλαμβανομένων των μπράτσων, το πλάτος του καναπέ είναι 220 cm και του διθέσιου 160 cm. Ποιο είναι το πλάτος, σε cm, της πολυθρόνας;',
      options: [
        { key: 'A', label: '60', raw: '60' },
        { key: 'B', label: '80', raw: '80' },
        { key: isEn ? 'C' : 'Γ', label: '90', raw: '90' },
        { key: isEn ? 'D' : 'Δ', label: '100', raw: '100' },
        { key: 'E', label: '120', raw: '120' }
      ],
      correctRaw: '100',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. The difference between the width of the sofa and the width of the love seat is 220 － 160 ＝ <strong>60 cm</strong>.</div>
          <div>2. Since the sofa has one more seat than the love seat and the love seat has one more seat than the chair, the chair is also 60 cm narrower than the love seat.</div>
          <div>3. Width of the chair ＝ 160 － 60 ＝ <strong className="text-emerald-700">100 cm</strong> (Choice <strong>D</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Η διαφορά ανάμεσα στο πλάτος του καναπέ και του διθέσιου είναι 220 － 160 ＝ <strong>60 cm</strong>.</div>
          <div>2. Επειδή ο καναπές έχει μία θέση περισσότερη από τον διθέσιο και ο διθέσιος μία θέση περισσότερη από την πολυθρόνα, η πολυθρόνα είναι επίσης 60 cm στενότερη από τον διθέσιο.</div>
          <div>3. Πλάτος πολυθρόνας ＝ 160 － 60 ＝ <strong className="text-emerald-700">100 cm</strong> (Επιλογή <strong>Δ</strong>).</div>
        </div>
      )
    },
    {
      id: 7,
      officialNumber: 7,
      group: sec1,
      points: 5,
      hasSvg: 'q7',
      promptText: isEn
        ? 'The five keys shown fit the five padlocks. The numbers on the keys are coded by letters on the padlocks. Which number is written on the remaining key?'
        : 'Τα πέντε κλειδιά που φαίνονται ταιριάζουν στα πέντε λουκέτα. Οι αριθμοί πάνω στα κλειδιά κωδικοποιούνται με γράμματα πάνω στα λουκέτα. Ποιος αριθμός είναι γραμμένος στο κλειδί που απομένει;',
      options: [
        { key: 'A', label: '282', raw: '282' },
        { key: 'B', label: '284', raw: '284' },
        { key: isEn ? 'C' : 'Γ', label: '382', raw: '382' },
        { key: isEn ? 'D' : 'Δ', label: '823', raw: '823' },
        { key: 'E', label: '824', raw: '824' }
      ],
      correctRaw: '284',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Only <strong>DAD</strong> has the first and third letters identical, matching <strong>414</strong> ➔ <strong>D ＝ 4</strong> and <strong>A ＝ 1</strong>.</div>
          <div>2. The padlocks <strong>ABD</strong> and <strong>AHD</strong> (starting with A, ending with D) match <strong>124</strong> and <strong>184</strong>, so <strong>B</strong> and <strong>H</strong> are <strong>2</strong> and <strong>8</strong> in some order.</div>
          <div>3. The remaining numbered key <strong>812</strong> is coded by <strong>HAB</strong> (not BAH), giving <strong>H ＝ 8</strong> and <strong>B ＝ 2</strong>.</div>
          <div>4. Therefore, <strong>BHD</strong> corresponds to <strong className="text-emerald-700">284</strong> (Choice <strong>B</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Μόνο το <strong>DAD</strong> έχει ίδιο πρώτο και τρίτο γράμμα, που αντιστοιχεί στο <strong>414</strong> ➔ <strong>D ＝ 4</strong> και <strong>A ＝ 1</strong>.</div>
          <div>2. Τα λουκέτα <strong>ABD</strong> και <strong>AHD</strong> αντιστοιχούν στα <strong>124</strong> και <strong>184</strong>, οπότε τα <strong>B</strong> και <strong>H</strong> είναι το <strong>2</strong> και το <strong>8</strong>.</div>
          <div>3. Το κλειδί <strong>812</strong> κωδικοποιείται ως <strong>HAB</strong> (υπάρχει στα λουκέτα), άρα <strong>H ＝ 8</strong> και <strong>B ＝ 2</strong>.</div>
          <div>4. Συνεπώς, το λουκέτο <strong>BHD</strong> αντιστοιχεί στο <strong className="text-emerald-700">284</strong> (Επιλογή <strong>Β</strong>).</div>
        </div>
      )
    },
    {
      id: 8,
      officialNumber: 8,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Pierre writes all the numbers from 1 to 20 in a row and obtains the 31-digit number 1234567891011121314151617181920. He then deletes 24 of the 31 digits so that the remaining number is as large as possible. Which number does he get?'
        : 'Ο Πιερ γράφει όλους τους αριθμούς από το 1 έως το 20 στη σειρά και σχηματίζει τον 31-ψήφιο αριθμό 1234567891011121314151617181920. Στη συνέχεια διαγράφει 24 από τα 31 ψηφία έτσι ώστε ο αριθμός που απομένει να είναι όσο το δυνατόν μεγαλύτερος. Ποιον αριθμό παίρνει;',
      options: [
        { key: 'A', label: '9671819', raw: '9671819' },
        { key: 'B', label: '9567892', raw: '9567892' },
        { key: isEn ? 'C' : 'Γ', label: '9781920', raw: '9781920' },
        { key: isEn ? 'D' : 'Δ', label: '9912345', raw: '9912345' },
        { key: 'E', label: '9818192', raw: '9818192' }
      ],
      correctRaw: '9781920',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Deleting 24 of 31 digits leaves a <strong>7-digit</strong> number. The first digit must be <strong>9</strong> (deleting 12345678).</div>
          <div>2. The second 9 is only 3 digits from the end, and the first 8 after it is only 5 digits from the end, so neither can be the second digit of a 7-digit number.</div>
          <div>3. Choosing <strong>7</strong> leaves six digits <strong>181920</strong>; choosing <strong>8</strong> next leaves <strong className="text-emerald-700">9781920</strong> (Choice <strong>C</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Διαγράφοντας 24 από τα 31 ψηφία μένει αριθμός <strong>7 ψηφίων</strong>. Το πρώτο ψηφίο είναι το <strong>9</strong> (σβήνοντας τα 12345678).</div>
          <div>2. Το επόμενο 9 απέχει μόνο 3 ψηφία από το τέλος και το επόμενο 8 απέχει 5 ψηφία, οπότε δεν αρκούν για να συμπληρωθούν 7 ψηφία.</div>
          <div>3. Επιλέγοντας το <strong>7</strong> μένουν τα 6 ψηφία <strong>181920</strong> και διαλέγοντας το <strong>8</strong> προκύπτει ο αριθμός <strong className="text-emerald-700">9781920</strong> (Επιλογή <strong>Γ</strong>).</div>
        </div>
      )
    },
    {
      id: 9,
      officialNumber: 9,
      group: sec1,
      points: 5,
      hasSvg: 'q9',
      promptText: isEn
        ? 'When Katarina added the two numbers in each row and each column of the grid, she obtained the results shown in the diagram. Which of the statements below is true?'
        : 'Όταν η Καταρίνα πρόσθεσε τους δύο αριθμούς σε κάθε γραμμή και σε κάθε στήλη του πλέγματος, βρήκε τα αποτελέσματα που φαίνονται στο διάγραμμα. Ποια από τις παρακάτω προτάσεις είναι αληθής;',
      options: isEn
        ? [
            { key: 'A', label: 'a is less than d', raw: 'a is less than d' },
            { key: 'B', label: 'b is equal to c', raw: 'b is equal to c' },
            { key: 'C', label: 'a is greater than d', raw: 'a is greater than d' },
            { key: 'D', label: 'c is greater than b', raw: 'c is greater than b' },
            { key: 'E', label: 'a is equal to d', raw: 'a is equal to d' }
          ]
        : [
            { key: 'A', label: 'ο a είναι μικρότερος από τον d', raw: 'ο a είναι μικρότερος από τον d' },
            { key: 'B', label: 'ο b είναι ίσος με τον c', raw: 'ο b είναι ίσος με τον c' },
            { key: 'Γ', label: 'ο a είναι μεγαλύτερος από τον d', raw: 'ο a είναι μεγαλύτερος από τον d' },
            { key: 'Δ', label: 'ο c είναι μεγαλύτερος από τον b', raw: 'ο c είναι μεγαλύτερος από τον b' },
            { key: 'E', label: 'ο a είναι ίσος με τον d', raw: 'ο a είναι ίσος με τον d' }
          ],
      correctRaw: isEn ? 'a is less than d' : 'ο a είναι μικρότερος από τον d',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. First row gives a ＋ b ＝ 2 and first column gives a ＋ c ＝ 1, so b ＝ c ＋ 1 (b &gt; c; B and D are false).</div>
          <div>2. First column gives a ＋ c ＝ 1 and second row gives c ＋ d ＝ 3, so d ＝ a ＋ 2.</div>
          <div>3. Hence <strong className="text-emerald-700">a is less than d</strong> (Choice <strong>A</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Η πρώτη γραμμή δίνει a ＋ b ＝ 2 και η πρώτη στήλη a ＋ c ＝ 1, άρα b ＝ c ＋ 1 (οπότε b &gt; c και οι Β, Δ είναι ψευδείς).</div>
          <div>2. Η πρώτη στήλη δίνει a ＋ c ＝ 1 και η δεύτερη γραμμή c ＋ d ＝ 3, άρα d ＝ a ＋ 2.</div>
          <div>3. Συνεπώς, <strong className="text-emerald-700">ο a είναι μικρότερος από τον d</strong> (Επιλογή <strong>Α</strong>).</div>
        </div>
      )
    },
    {
      id: 10,
      officialNumber: 10,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Kush spent five days walking in the mountains. He started on Monday and his last day was Friday. Each day he walked 2 km more than he had done the day before. The total distance he walked was 70 km. What distance did Kush walk on Thursday?'
        : 'Ο Κους πέρασε πέντε ημέρες περπατώντας στα βουνά. Ξεκίνησε τη Δευτέρα και η τελευταία του ημέρα ήταν η Παρασκευή. Κάθε μέρα περπατούσε 2 km περισσότερο από ό,τι είχε περπατήσει την προηγούμενη μέρα. Η συνολική απόσταση που περπάτησε ήταν 70 km. Πόση απόσταση περπάτησε ο Κους την Πέμπτη;',
      options: [
        { key: 'A', label: '12 km', raw: '12 km' },
        { key: 'B', label: '13 km', raw: '13 km' },
        { key: isEn ? 'C' : 'Γ', label: '14 km', raw: '14 km' },
        { key: isEn ? 'D' : 'Δ', label: '15 km', raw: '15 km' },
        { key: 'E', label: '16 km', raw: '16 km' }
      ],
      correctRaw: '16 km',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Let Monday’s distance be x km: x ＋ (x ＋ 2) ＋ (x ＋ 4) ＋ (x ＋ 6) ＋ (x ＋ 8) ＝ 70.</div>
          <div>2. Thus 5x ＋ 20 ＝ 70 ➔ x ＝ 10.</div>
          <div>3. Distance on Thursday ＝ x ＋ 6 ＝ <strong className="text-emerald-700">16 km</strong> (Choice <strong>E</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Έστω x km η απόσταση της Δευτέρας: x ＋ (x ＋ 2) ＋ (x ＋ 4) ＋ (x ＋ 6) ＋ (x ＋ 8) ＝ 70.</div>
          <div>2. Προκύπτει 5x ＋ 20 ＝ 70 ➔ x ＝ 10.</div>
          <div>3. Η απόσταση της Πέμπτης είναι x ＋ 6 ＝ <strong className="text-emerald-700">16 km</strong> (Επιλογή <strong>Ε</strong>).</div>
        </div>
      )
    },
    {
      id: 11,
      officialNumber: 11,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'On Iyla’s island there are some lions, some tigers and some jaguars. Two-thirds of the animals are not lions; three-quarters of the animals are not tigers; 84 of the animals are not jaguars. How many animals are on Iyla’s island?'
        : 'Στο νησί της Άιλα υπάρχουν μερικά λιοντάρια, μερικές τίγρεις και μερικά τζάγκουαρ. Τα δύο τρίτα των ζώων δεν είναι λιοντάρια· τα τρία τέταρτα των ζώων δεν είναι τίγρεις· 84 από τα ζώα δεν είναι τζάγκουαρ. Πόσα ζώα υπάρχουν στο νησί της Άιλα;',
      options: [
        { key: 'A', label: '88', raw: '88' },
        { key: 'B', label: '108', raw: '108' },
        { key: isEn ? 'C' : 'Γ', label: '120', raw: '120' },
        { key: isEn ? 'D' : 'Δ', label: '144', raw: '144' },
        { key: 'E', label: '160', raw: '160' }
      ],
      correctRaw: '144',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Let y be the total number of animals: <Frac num="1" den="3" />y are lions and <Frac num="1" den="4" />y are tigers.</div>
          <div>2. The 84 animals that are not jaguars are lions or tigers: <Frac num="1" den="3" />y ＋ <Frac num="1" den="4" />y ＝ <Frac num="7" den="12" />y ＝ 84.</div>
          <div>3. Solving gives y ＝ <strong className="text-emerald-700">144</strong> (Choice <strong>D</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Έστω y το σύνολο των ζώων: τα <Frac num="1" den="3" />y είναι λιοντάρια και τα <Frac num="1" den="4" />y είναι τίγρεις.</div>
          <div>2. Τα 84 ζώα που δεν είναι τζάγκουαρ είναι λιοντάρια ή τίγρεις: <Frac num="1" den="3" />y ＋ <Frac num="1" den="4" />y ＝ <Frac num="7" den="12" />y ＝ 84.</div>
          <div>3. Λύνοντας ως προς y προκύπτει y ＝ <strong className="text-emerald-700">144</strong> (Επιλογή <strong>Δ</strong>).</div>
        </div>
      )
    },
    {
      id: 12,
      officialNumber: 12,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'How many positive integers between 10 and 2026 have all their digits the same and are divisible by 3?'
        : 'Πόσοι θετικοί ακέραιοι μεταξύ 10 και 2026 έχουν όλα τα ψηφία τους ίδια και διαιρούνται με το 3;',
      options: [
        { key: 'A', label: '8', raw: '8' },
        { key: 'B', label: '10', raw: '10' },
        { key: isEn ? 'C' : 'Γ', label: '12', raw: '12' },
        { key: isEn ? 'D' : 'Δ', label: '14', raw: '14' },
        { key: 'E', label: '16', raw: '16' }
      ],
      correctRaw: '12',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Two-digit numbers with equal digits divisible by 3: 33, 66, 99 (<strong>3</strong>).</div>
          <div>2. All nine 3-digit numbers with equal digits (111 to 999) are divisible by 3 (<strong>9</strong>).</div>
          <div>3. Four-digit numbers less than 2026 with equal digits: 1111, 2222 (neither is divisible by 3).</div>
          <div>4. Total ＝ 3 ＋ 9 ＝ <strong className="text-emerald-700">12</strong> (Choice <strong>C</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Διψήφιοι με ίδια ψηφία που διαιρούνται με το 3: 33, 66, 99 (<strong>3</strong>).</div>
          <div>2. Και οι εννέα τριψήφιοι με ίδια ψηφία (111 έως 999) διαιρούνται με το 3 (<strong>9</strong>).</div>
          <div>3. Τετραψήφιοι μικρότεροι του 2026 με ίδια ψηφία: 1111, 2222 (κανένας δεν διαιρείται με το 3).</div>
          <div>4. Σύνολο ＝ 3 ＋ 9 ＝ <strong className="text-emerald-700">12</strong> (Επιλογή <strong>Γ</strong>).</div>
        </div>
      )
    },
        {
      id: 13,
      officialNumber: 13,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Beads numbered 1 to n, where n > 1, are threaded onto a bracelet. What is the smallest value of n for which this can be done in such a way that no two consecutive numbers are next to each other?'
        : 'Χάντρες αριθμημένες από το 1 έως το n, όπου n > 1, περνιούνται σε ένα βραχιόλι. Ποια είναι η μικρότερη τιμή του n για την οποία μπορεί να γίνει αυτό με τέτοιο τρόπο ώστε κανένας αριθμός να μην βρίσκεται δίπλα στον αμέσως επόμενό του;',
      options: [
        { key: 'A', label: '3', raw: '3' },
        { key: 'B', label: '4', raw: '4' },
        { key: isEn ? 'C' : 'Γ', label: '5', raw: '5' },
        { key: isEn ? 'D' : 'Δ', label: '6', raw: '6' },
        { key: 'E', label: '7', raw: '7' }
      ],
      correctRaw: '5',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. For n ＝ 3, bead 2 is next to both 1 and 3. For n ＝ 4, bead 2 has only two neighbours on the bracelet, so at least one of 1 or 3 is adjacent to it.</div>
          <div>2. For n ＝ 5, bead 2 can sit between 4 and 5, followed around the bracelet by 1 next to 4 and 3 next to 5.</div>
          <div>3. Smallest value of n ＝ <strong className="text-emerald-700">5</strong> (Choice <strong>C</strong>).</div>
          <svg viewBox="0 0 130 120" className="w-full max-w-[135px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans">
            <circle cx="65" cy="60" r="34" fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="3 2" />
            {[
              { n: '1', x: 65, y: 24 },
              { n: '4', x: 99, y: 48 },
              { n: '2', x: 86, y: 88 },
              { n: '5', x: 44, y: 88 },
              { n: '3', x: 31, y: 48 }
            ].map((b) => (
              <g key={b.n}>
                <circle cx={b.x} cy={b.y} r="11" fill="#e0f2fe" stroke="#0f172a" strokeWidth="1.6" />
                <text x={b.x} y={b.y + 4} textAnchor="middle" fontSize="11" fontWeight="900" fill="#0f172a">{b.n}</text>
              </g>
            ))}
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Για n ＝ 3, η χάντρα 2 βρίσκεται δίπλα και στην 1 και στην 3. Για n ＝ 4, η χάντρα 2 έχει δύο γειτονικές χάντρες στο βραχιόλι, οπότε τουλάχιστον μία από τις 1 ή 3 θα είναι δίπλα της.</div>
          <div>2. Για n ＝ 5, η χάντρα 2 μπορεί να μπει ανάμεσα στις 4 και 5, και το βραχιόλι συμπληρώνεται με την 1 δίπλα στην 4 και την 3 δίπλα στην 5.</div>
          <div>3. Μικρότερη τιμή του n ＝ <strong className="text-emerald-700">5</strong> (Επιλογή <strong>Γ</strong>).</div>
          <svg viewBox="0 0 130 120" className="w-full max-w-[135px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans">
            <circle cx="65" cy="60" r="34" fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="3 2" />
            {[
              { n: '1', x: 65, y: 24 },
              { n: '4', x: 99, y: 48 },
              { n: '2', x: 86, y: 88 },
              { n: '5', x: 44, y: 88 },
              { n: '3', x: 31, y: 48 }
            ].map((b) => (
              <g key={b.n}>
                <circle cx={b.x} cy={b.y} r="11" fill="#e0f2fe" stroke="#0f172a" strokeWidth="1.6" />
                <text x={b.x} y={b.y + 4} textAnchor="middle" fontSize="11" fontWeight="900" fill="#0f172a">{b.n}</text>
              </g>
            ))}
          </svg>
        </div>
      )
    },
    {
      id: 14,
      officialNumber: 14,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Five children each writes down a different positive integer. One writes down a square, one writes down a cube, one writes down a prime, one writes down an odd integer and one writes down an even integer. What is the smallest possible total of the five integers?'
        : 'Πέντε παιδιά γράφουν το καθένα από έναν διαφορετικό θετικό ακέραιο αριθμό. Ένα γράφει έναν τετράγωνο αριθμό, ένα γράφει έναν κύβο αριθμού, ένα γράφει έναν πρώτο αριθμό, ένα γράφει έναν περιττό ακέραιο και ένα γράφει έναν άρτιο ακέραιο. Ποιο είναι το μικρότερο δυνατό άθροισμα των πέντε ακεραίων;',
      options: [
        { key: 'A', label: '15', raw: '15' },
        { key: 'B', label: '17', raw: '17' },
        { key: isEn ? 'C' : 'Γ', label: '19', raw: '19' },
        { key: isEn ? 'D' : 'Δ', label: '21', raw: '21' },
        { key: 'E', label: '23', raw: '23' }
      ],
      correctRaw: '15',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. The smallest possible total of five distinct positive integers is 1 ＋ 2 ＋ 3 ＋ 4 ＋ 5 ＝ <strong>15</strong>.</div>
          <div>2. Here <strong>1</strong> is a cube (1³), <strong>2</strong> is even, <strong>4</strong> is a square (2²), and <strong>3</strong> and <strong>5</strong> are odd and prime.</div>
          <div>3. Smallest possible total ＝ <strong className="text-emerald-700">15</strong> (Choice <strong>A</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Το μικρότερο δυνατό άθροισμα πέντε διαφορετικών θετικών ακεραίων είναι 1 ＋ 2 ＋ 3 ＋ 4 ＋ 5 ＝ <strong>15</strong>.</div>
          <div>2. Το <strong>1</strong> είναι κύβος (1³), το <strong>2</strong> είναι άρτιος, το <strong>4</strong> είναι τετράγωνο (2²) και τα <strong>3</strong> και <strong>5</strong> είναι περιττοί και πρώτοι.</div>
          <div>3. Μικρότερο δυνατό άθροισμα ＝ <strong className="text-emerald-700">15</strong> (Επιλογή <strong>Α</strong>).</div>
        </div>
      )
    },
    {
      id: 15,
      officialNumber: 15,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'In an orchard, 80% of the trees were apple trees and the rest were pear trees. Last summer, the apple weevil killed some of the apple trees but no pear trees. Now 50% of the trees are apple trees. What percentage of the apple trees were killed by the apple weevil?'
        : 'Σε ένα περιβόλι, το 80% των δέντρων ήταν μηλιές και τα υπόλοιπα ήταν αχλαδιές. Το περασμένο καλοκαίρι, το σκαθάρι της μηλιάς σκότωσε μερικές από τις μηλιές αλλά καμία αχλαδιά. Τώρα το 50% των δέντρων είναι μηλιές. Τι ποσοστό των μηλιών σκοτώθηκε από το σκαθάρι της μηλιάς;',
      options: [
        { key: 'A', label: '30%', raw: '30%' },
        { key: 'B', label: '40%', raw: '40%' },
        { key: isEn ? 'C' : 'Γ', label: '50%', raw: '50%' },
        { key: isEn ? 'D' : 'Δ', label: '60%', raw: '60%' },
        { key: 'E', label: '75%', raw: '75%' }
      ],
      correctRaw: '75%',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Suppose there were 100 trees originally: <strong>80 apple trees</strong> and <strong>20 pear trees</strong>.</div>
          <div>2. Now 50% are apple trees and 50% are pear trees. Since pear trees remained 20, there are <strong>20 apple trees</strong> left.</div>
          <div>3. Killed apple trees ＝ 80 － 20 ＝ 60 ➔ <Frac num="60" den="80" /> · 100% ＝ <strong className="text-emerald-700">75%</strong> (Choice <strong>E</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Έστω αρχικά 100 δέντρα: <strong>80 μηλιές</strong> και <strong>20 αχλαδιές</strong>.</div>
          <div>2. Τώρα το 50% είναι μηλιές και το 50% αχλαδιές. Αφού οι αχλαδιές έμειναν 20, απομένουν <strong>20 μηλιές</strong>.</div>
          <div>3. Σκοτώθηκαν 80 － 20 ＝ 60 μηλιές ➔ <Frac num="60" den="80" /> · 100% ＝ <strong className="text-emerald-700">75%</strong> (Επιλογή <strong>Ε</strong>).</div>
        </div>
      )
    },
    {
      id: 16,
      officialNumber: 16,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'The integers 1 to 20 are written on a board. Patricia erases three of the integers and replaces them with their sum. She repeats this process until only two integers remain. What is the sum of these two remaining integers?'
        : 'Οι ακέραιοι από το 1 έως το 20 είναι γραμμένοι σε έναν πίνακα. Η Πατρίσια σβήνει τρεις από τους ακεραίους και τους αντικαθιστά με το άθροισμά τους. Επαναλαμβάνει αυτή τη διαδικασία μέχρι να απομείνουν μόνο δύο ακέραιοι. Ποιο είναι το άθροισμα αυτών των δύο εναπομεινάντων ακεραίων;',
      options: [
        { key: 'A', label: '100', raw: '100' },
        { key: 'B', label: '150', raw: '150' },
        { key: isEn ? 'C' : 'Γ', label: '180', raw: '180' },
        { key: isEn ? 'D' : 'Δ', label: '200', raw: '200' },
        { key: 'E', label: '210', raw: '210' }
      ],
      correctRaw: '210',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Replacing three numbers with their sum does not change the total sum of all numbers on the board.</div>
          <div>2. Sum of integers from 1 to 20 ＝ <Frac num="20 · 21" den="2" /> ＝ <strong className="text-emerald-700">210</strong> (Choice <strong>E</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Η αντικατάσταση τριών αριθμών με το άθροισμά τους δεν αλλάζει το συνολικό άθροισμα των αριθμών στον πίνακα.</div>
          <div>2. Άθροισμα των ακεραίων από το 1 έως το 20 ＝ <Frac num="20 · 21" den="2" /> ＝ <strong className="text-emerald-700">210</strong> (Επιλογή <strong>Ε</strong>).</div>
        </div>
      )
    },
    {
      id: 17,
      officialNumber: 17,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'Four players each scored goals in a handball match. Each of them scored a different number of goals. Of the four, Will scored the fewest goals. The other three scored twenty goals in total. What is the largest number of goals Will could have scored?'
        : 'Τέσσερις παίκτες πέτυχαν γκολ σε έναν αγώνα χάντμπολ. Ο καθένας τους πέτυχε διαφορετικό αριθμό γκολ. Από τους τέσσερις, ο Γουίλ πέτυχε τα λιγότερα γκολ. Οι άλλοι τρεις πέτυχαν συνολικά είκοσι γκολ. Ποιος είναι ο μεγαλύτερος αριθμός γκολ που θα μπορούσε να έχει πετύχει ο Γουίλ;',
      options: [
        { key: 'A', label: '2', raw: '2' },
        { key: 'B', label: '3', raw: '3' },
        { key: isEn ? 'C' : 'Γ', label: '4', raw: '4' },
        { key: isEn ? 'D' : 'Δ', label: '5', raw: '5' },
        { key: 'E', label: '6', raw: '6' }
      ],
      correctRaw: '4',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. The other three players score distinct integers greater than Will’s score and sum to 20.</div>
          <div>2. Their minimum cannot be 6 or more since 6 ＋ 7 ＋ 8 ＝ 21 &gt; 20, whereas 5 is possible (e.g., 5, 6, 9 or 5, 7, 8).</div>
          <div>3. Thus, the largest number of goals Will could have scored is <strong className="text-emerald-700">4</strong> (Choice <strong>C</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Οι άλλοι τρεις παίκτες έχουν διαφορετικούς ακέραιους μεγαλύτερους από τα γκολ του Γουίλ με άθροισμα 20.</div>
          <div>2. Το μικρότερο από τα τρία δεν μπορεί να είναι ≥ 6 γιατί 6 ＋ 7 ＋ 8 ＝ 21 &gt; 20, ενώ το 5 είναι δυνατό (π.χ. 5, 6, 9).</div>
          <div>3. Άρα ο μεγαλύτερος αριθμός γκολ του Γουίλ είναι <strong className="text-emerald-700">4</strong> (Επιλογή <strong>Γ</strong>).</div>
        </div>
      )
    },
    {
      id: 18,
      officialNumber: 18,
      group: sec2,
      points: 6,
      hasSvg: 'q18',
      promptText: isEn
        ? 'Rafael uses three squares to create a shape. The first has side-length 3 cm. The second has side-length 5 cm and one of its vertices is placed in the centre of the first square. The third square has side-length 7 cm and one of its vertices is placed in the centre of the second square, as shown in the diagram. The top edges of all three squares are parallel. What is the total shaded area in cm²?'
        : 'Ο Ραφαέλ χρησιμοποιεί τρία τετράγωνα για να δημιουργήσει ένα σχήμα. Το πρώτο έχει μήκος πλευράς 3 cm. Το δεύτερο έχει μήκος πλευράς 5 cm και μία από τις κορυφές του τοποθετείται στο κέντρο του πρώτου τετραγώνου. Το τρίτο τετράγωνο έχει μήκος πλευράς 7 cm και μία από τις κορυφές του τοποθετείται στο κέντρο του δεύτερου τετραγώνου, όπως φαίνεται στο διάγραμμα. Οι επάνω πλευρές και των τριών τετραγώνων είναι παράλληλες. Ποιο είναι το συνολικό σκιασμένο εμβαδόν σε cm²;',
      options: [
        { key: 'A', label: '66', raw: '66' },
        { key: 'B', label: isEn ? '74.5' : '74,5', raw: isEn ? '74.5' : '74,5' },
        { key: isEn ? 'C' : 'Γ', label: '75', raw: '75' },
        { key: isEn ? 'D' : 'Δ', label: '77.5', raw: '77.5' },
        { key: 'E', label: '83', raw: '83' }
      ],
      correctRaw: isEn ? '74.5' : '74,5',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Because the top edges are parallel, each overlap is a square with side length half of the upper square: <strong>1.5 cm</strong> and <strong>2.5 cm</strong>.</div>
          <div>2. Total shaded area ＝ 3² ＋ 5² ＋ 7² － 1.5² － 2.5² ＝ 9 ＋ 25 ＋ 49 － 2.25 － 6.25 ＝ <strong className="text-emerald-700">74.5 cm²</strong> (Choice <strong>B</strong>).</div>
          <svg viewBox="0 0 180 125" className="w-full max-w-[190px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2">
            <rect x="20" y="16" width="36" height="36" fill="none" stroke="#64748b" strokeWidth="1.5" />
            <rect x="38" y="34" width="60" height="60" fill="none" stroke="#64748b" strokeWidth="1.5" />
            <rect x="38" y="34" width="18" height="18" fill="#ef4444" fillOpacity="0.35" stroke="#dc2626" strokeWidth="1.8" />
            <rect x="68" y="64" width="30" height="30" fill="#2563eb" fillOpacity="0.3" stroke="#1d4ed8" strokeWidth="1.8" />
            <text x="47" y="47" textAnchor="middle" fontSize="8" fontWeight="900" fill="#991b1b">2.25</text>
            <text x="83" y="82" textAnchor="middle" fontSize="8" fontWeight="900" fill="#1e40af">6.25</text>
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Επειδή οι επάνω πλευρές είναι παράλληλες, κάθε επικάλυψη είναι τετράγωνο με πλευρά ίση με το μισό του πάνω τετραγώνου: <strong>1,5 cm</strong> και <strong>2,5 cm</strong>.</div>
          <div>2. Συνολικό σκιασμένο εμβαδόν ＝ 3² ＋ 5² ＋ 7² － 1,5² － 2,5² ＝ 9 ＋ 25 ＋ 49 － 2,25 － 6,25 ＝ <strong className="text-emerald-700">74,5 cm²</strong> (Επιλογή <strong>Β</strong>).</div>
          <svg viewBox="0 0 180 125" className="w-full max-w-[190px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2">
            <rect x="20" y="16" width="36" height="36" fill="none" stroke="#64748b" strokeWidth="1.5" />
            <rect x="38" y="34" width="60" height="60" fill="none" stroke="#64748b" strokeWidth="1.5" />
            <rect x="38" y="34" width="18" height="18" fill="#ef4444" fillOpacity="0.35" stroke="#dc2626" strokeWidth="1.8" />
            <rect x="68" y="64" width="30" height="30" fill="#2563eb" fillOpacity="0.3" stroke="#1d4ed8" strokeWidth="1.8" />
            <text x="47" y="47" textAnchor="middle" fontSize="8" fontWeight="900" fill="#991b1b">2,25</text>
            <text x="83" y="82" textAnchor="middle" fontSize="8" fontWeight="900" fill="#1e40af">6,25</text>
          </svg>
        </div>
      )
    },
    {
      id: 19,
      officialNumber: 19,
      group: sec2,
      points: 6,
      hasSvg: 'q19',
      promptText: isEn
        ? 'Nell wants to write the numbers 1, 2, 3, 4 and 5 in the five cells in the diagram so that any number directly below another number is greater than that number and any number directly to the right of another number is greater than that number. In how many ways can she do this?'
        : 'Η Νελ θέλει να γράψει τους αριθμούς 1, 2, 3, 4 και 5 στα πέντε τετραγωνάκια του διαγράμματος έτσι ώστε κάθε αριθμός που βρίσκεται ακριβώς κάτω από έναν άλλον αριθμό να είναι μεγαλύτερος από αυτόν τον αριθμό και κάθε αριθμός που βρίσκεται ακριβώς δεξιά από έναν άλλον αριθμό να είναι μεγαλύτερος από αυτόν τον αριθμό. Με πόσους τρόπους μπορεί να το κάνει αυτό;',
      options: [
        { key: 'A', label: '3', raw: '3' },
        { key: 'B', label: '4', raw: '4' },
        { key: isEn ? 'C' : 'Γ', label: '5', raw: '5' },
        { key: isEn ? 'D' : 'Δ', label: '6', raw: '6' },
        { key: 'E', label: '8', raw: '8' }
      ],
      correctRaw: '6',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. The top-left cell is above two cells and to the left of two cells, so it must contain <strong>1</strong>.</div>
          <div>2. The number <strong>2</strong> must go either immediately to the right of 1 or immediately below 1.</div>
          <div>3. If 2 goes to the right, there are 3 choices (3, 4, 5) for the rightmost cell, fixing the remaining two below in increasing order (3 ways); similarly 3 ways when 2 goes below ➔ 3 ＋ 3 ＝ <strong className="text-emerald-700">6</strong> ways (Choice <strong>D</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Το πάνω αριστερό κελί βρίσκεται πάνω από δύο κελιά και αριστερά από δύο κελιά, άρα περιέχει αναγκαστικά το <strong>1</strong>.</div>
          <div>2. Ο αριθμός <strong>2</strong> μπαίνει είτε αμέσως δεξιά από το 1 είτε αμέσως κάτω από το 1.</div>
          <div>3. Αν το 2 μπει δεξιά, υπάρχουν 3 επιλογές (3, 4, 5) για το τέρμα δεξιά κελί και η διάταξη των άλλων δύο κάτω καθορίζεται μονοσήμαντα (3 τρόποι)· ομοίως 3 τρόποι αν το 2 μπει κάτω ➔ 3 ＋ 3 ＝ <strong className="text-emerald-700">6</strong> τρόποι (Επιλογή <strong>Δ</strong>).</div>
        </div>
      )
    },
    {
      id: 20,
      officialNumber: 20,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'Ali said Dele ate the cake. Dele said Billi ate the cake. Billi said Callie ate the cake. Callie said she didn’t eat the cake and Eddie said that he did. I know Ali didn’t eat the cake, that one of the others did and that only one of them is telling the truth. Who ate the cake?'
        : 'Ο Άλι είπε ότι η Ντέλε έφαγε την τούρτα. Η Ντέλε είπε ότι ο Μπίλι έφαγε την τούρτα. Ο Μπίλι είπε ότι η Κάλι έφαγε την τούρτα. Η Κάλι είπε ότι δεν έφαγε την τούρτα και ο Έντι είπε ότι την έφαγε αυτός. Γνωρίζω ότι ο Άλι δεν έφαγε την τούρτα, ότι την έφαγε ένας από τους άλλους και ότι μόνο ένας από αυτούς λέει την αλήθεια. Ποιος έφαγε την τούρτα;',
      options: isEn
        ? [
            { key: 'A', label: 'Ali', raw: 'Ali' },
            { key: 'B', label: 'Billi', raw: 'Billi' },
            { key: 'C', label: 'Callie', raw: 'Callie' },
            { key: 'D', label: 'Dele', raw: 'Dele' },
            { key: 'E', label: 'Eddie', raw: 'Eddie' }
          ]
        : [
            { key: 'A', label: 'Άλι', raw: 'Άλι' },
            { key: 'B', label: 'Μπίλι', raw: 'Μπίλι' },
            { key: 'Γ', label: 'Κάλι', raw: 'Κάλι' },
            { key: 'Δ', label: 'Ντέλε', raw: 'Ντέλε' },
            { key: 'E', label: 'Έντι', raw: 'Έντι' }
          ],
      correctRaw: isEn ? 'Callie' : 'Κάλι',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. If Callie tells the truth (she didn’t eat it), everyone else lies, meaning none of Dele, Billi, Eddie, or Ali ate the cake—contradiction.</div>
          <div>2. Thus Callie is lying, so <strong className="text-emerald-700">Callie</strong> ate the cake and only Billi tells the truth (Choice <strong>C</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Αν η Κάλι λέει αλήθεια (δεν έφαγε την τούρτα), όλοι οι άλλοι λένε ψέματα, οπότε κανείς από τους Ντέλε, Μπίλι, Έντι, Άλι δεν την έφαγε — άτοπο.</div>
          <div>2. Άρα η Κάλι λέει ψέματα, επομένως την τούρτα έφαγε η <strong className="text-emerald-700">Κάλι</strong> και μόνο ο Μπίλι λέει αλήθεια (Επιλογή <strong>Γ</strong>).</div>
        </div>
      )
    },
    {
      id: 21,
      officialNumber: 21,
      group: sec2,
      points: 6,
      hasSvg: 'q21',
      promptText: isEn
        ? 'Eight kangaroos stood in a line, as shown. At some point, two kangaroos standing next to each other and facing each other exchanged places. This was repeated until no further exchanges were possible. How many exchanges were made?'
        : 'Οκτώ καγκουρό στέκονταν σε μια γραμμή, όπως φαίνεται. Κάποια στιγμή, δύο καγκουρό που στέκονταν το ένα δίπλα στο άλλο και κοιτάζονταν μεταξύ τους άλλαξαν θέσεις. Αυτό επαναλήφθηκε μέχρι να μην είναι δυνατή καμία άλλη ανταλλαγή. Πόσες ανταλλαγές έγιναν;',
      options: [
        { key: 'A', label: '8', raw: '8' },
        { key: 'B', label: '10', raw: '10' },
        { key: isEn ? 'C' : 'Γ', label: '12', raw: '12' },
        { key: isEn ? 'D' : 'Δ', label: '13', raw: '13' },
        { key: 'E', label: '17', raw: '17' }
      ],
      correctRaw: '13',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. The three left-facing kangaroos swap past right-facing kangaroos until all three reach the left end of the line.</div>
          <div>2. The first left-facing kangaroo has 3 right-facing kangaroos to its left (<strong>3</strong> exchanges), while each of the two left-facing kangaroos at the right end has 5 right-facing kangaroos to its left (<strong>5</strong> exchanges each).</div>
          <div>3. Total exchanges ＝ 3 ＋ 5 ＋ 5 ＝ <strong className="text-emerald-700">13</strong> (Choice <strong>D</strong>).</div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-black text-slate-700 self-start mb-1">Start (3R, 1L, 1R, 3L)</span>
              <svg viewBox="0 0 460 56" className="w-full h-auto select-none">
                {['right', 'right', 'right', 'left', 'right', 'left', 'left', 'left'].map((d, idx) => (
                  <g key={idx} transform={`translate(${6 + idx * 56}, 4)`}>
                    {renderKangarooSilhouette(d, `sol-start-${idx}`)}
                  </g>
                ))}
              </svg>
            </div>

            <div className="bg-emerald-50/60 p-2.5 rounded-xl border border-emerald-300 flex flex-col items-center">
              <span className="text-[11px] font-black text-emerald-800 self-start mb-1">End after 13 swaps (3L, 5R)</span>
              <svg viewBox="0 0 460 56" className="w-full h-auto select-none">
                {['left', 'left', 'left', 'right', 'right', 'right', 'right', 'right'].map((d, idx) => (
                  <g key={idx} transform={`translate(${6 + idx * 56}, 4)`}>
                    {renderKangarooSilhouette(d, `sol-end-${idx}`)}
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Τα τρία καγκουρό που κοιτούν αριστερά αλλάζουν θέσεις με όσα κοιτούν δεξιά μέχρι να βρεθούν και τα τρία στο αριστερό άκρο.</div>
          <div>2. Το πρώτο καγκουρό που κοιτάζει αριστερά έχει 3 δεξιόστροφα αριστερά του (<strong>3</strong> ανταλλαγές), ενώ καθένα από τα δύο δεξιά καγκουρό που κοιτούν αριστερά έχει 5 δεξιόστροφα αριστερά του (<strong>5</strong> ανταλλαγές το καθένα).</div>
          <div>3. Συνολικές ανταλλαγές ＝ 3 ＋ 5 ＋ 5 ＝ <strong className="text-emerald-700">13</strong> (Επιλογή <strong>Δ</strong>).</div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-black text-slate-700 self-start mb-1">Αρχική διάταξη</span>
              <svg viewBox="0 0 460 56" className="w-full h-auto select-none">
                {['right', 'right', 'right', 'left', 'right', 'left', 'left', 'left'].map((d, idx) => (
                  <g key={idx} transform={`translate(${6 + idx * 56}, 4)`}>
                    {renderKangarooSilhouette(d, `sol-start-el-${idx}`)}
                  </g>
                ))}
              </svg>
            </div>

            <div className="bg-emerald-50/60 p-2.5 rounded-xl border border-emerald-300 flex flex-col items-center">
              <span className="text-[11px] font-black text-emerald-800 self-start mb-1">Τελική διάταξη (13 ανταλλαγές)</span>
              <svg viewBox="0 0 460 56" className="w-full h-auto select-none">
                {['left', 'left', 'left', 'right', 'right', 'right', 'right', 'right'].map((d, idx) => (
                  <g key={idx} transform={`translate(${6 + idx * 56}, 4)`}>
                    {renderKangarooSilhouette(d, `sol-end-el-${idx}`)}
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 22,
      officialNumber: 22,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'A bag contains only red marbles and green marbles. For every five marbles that are chosen, at least one will be red. For every six marbles that are chosen, at least one will be green. What is the largest number of marbles the bag can contain?'
        : 'Μια σακούλα περιέχει μόνο κόκκινους βόλους και πράσινους βόλους. Για κάθε πέντε βόλους που επιλέγονται, τουλάχιστον ένας θα είναι κόκκινος. Για κάθε έξι βόλους που επιλέγονται, τουλάχιστον ένας θα είναι πράσινος. Ποιος είναι ο μεγαλύτερος αριθμός βόλων που μπορεί να περιέχει η σακούλα;',
      options: [
        { key: 'A', label: '11', raw: '11' },
        { key: 'B', label: '10', raw: '10' },
        { key: isEn ? 'C' : 'Γ', label: '9', raw: '9' },
        { key: isEn ? 'D' : 'Δ', label: '8', raw: '8' },
        { key: 'E', label: '7', raw: '7' }
      ],
      correctRaw: '9',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Since at least one red marble appears in every group of 5, there are at most <strong>4 green marbles</strong>.</div>
          <div>2. Since at least one green marble appears in every group of 6, there are at most <strong>5 red marbles</strong>.</div>
          <div>3. Largest total number of marbles ＝ 4 ＋ 5 ＝ <strong className="text-emerald-700">9</strong> (Choice <strong>C</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Επειδή σε κάθε πεντάδα βόλων υπάρχει τουλάχιστον ένας κόκκινος, η σακούλα έχει το πολύ <strong>4 πράσινους βόλους</strong>.</div>
          <div>2. Επειδή σε κάθε εξάδα βόλων υπάρχει τουλάχιστον ένας πράσινος, η σακούλα έχει το πολύ <strong>5 κόκκινους βόλους</strong>.</div>
          <div>3. Μέγιστος αριθμός βόλων ＝ 4 ＋ 5 ＝ <strong className="text-emerald-700">9</strong> (Επιλογή <strong>Γ</strong>).</div>
        </div>
      )
    },
    {
      id: 23,
      officialNumber: 23,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'Freda likes even numbers, Greta likes numbers divisible by 3 and Hattie likes numbers divisible by 5. A basket contains eight balls, each with a number written on. The three girls went in turn to the basket and took all the balls with a number on that they like. Freda collected balls with numbers 32 and 52 on, Greta collected balls with numbers 24, 33 and 45 on and Hattie collected balls with numbers 20, 25 and 35 on. In what order did the girls go to the basket?'
        : 'Στη Φρίντα αρέσουν οι άρτιοι αριθμοί, στη Γκρέτα αρέσουν οι αριθμοί που διαιρούνται με το 3 και στη Χάτι αρέσουν οι αριθμοί που διαιρούνται με το 5. Ένα καλάθι περιέχει οκτώ μπάλες, καθεμία με έναν αριθμό γραμμένο πάνω της. Τα τρία κορίτσια πήγαν με τη σειρά στο καλάθι και πήραν όλες τις μπάλες με αριθμό που τους αρέσει. Η Φρίντα μάζεψε τις μπάλες με τους αριθμούς 32 και 52, η Γκρέτα μάζεψε τις μπάλες με τους αριθμούς 24, 33 και 45 και η Χάτι μάζεψε τις μπάλες με τους αριθμούς 20, 25 και 35. Με ποια σειρά πήγαν τα κορίτσια στο καλάθι;',
      options: isEn
        ? [
            { key: 'A', label: 'Freda, Hattie, Greta', raw: 'Freda, Hattie, Greta' },
            { key: 'B', label: 'Hattie, Greta, Freda', raw: 'Hattie, Greta, Freda' },
            { key: 'C', label: 'Greta, Freda, Hattie', raw: 'Greta, Freda, Hattie' },
            { key: 'D', label: 'Greta, Hattie, Freda', raw: 'Greta, Hattie, Freda' },
            { key: 'E', label: 'Hattie, Freda, Greta', raw: 'Hattie, Freda, Greta' }
          ]
        : [
            { key: 'A', label: 'Φρίντα, Χάτι, Γκρέτα', raw: 'Φρίντα, Χάτι, Γκρέτα' },
            { key: 'B', label: 'Χάτι, Γκρέτα, Φρίντα', raw: 'Χάτι, Γκρέτα, Φρίντα' },
            { key: 'Γ', label: 'Γκρέτα, Φρίντα, Χάτι', raw: 'Γκρέτα, Φρίντα, Χάτι' },
            { key: 'Δ', label: 'Γκρέτα, Χάτι, Φρίντα', raw: 'Γκρέτα, Χάτι, Φρίντα' },
            { key: 'E', label: 'Χάτι, Φρίντα, Γκρέτα', raw: 'Χάτι, Φρίντα, Γκρέτα' }
          ],
      correctRaw: isEn ? 'Greta, Hattie, Freda' : 'Γκρέτα, Χάτι, Φρίντα',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Greta collected 24 (even and divisible by 3) and 45 (divisible by 5 and 3), so <strong>Greta went first</strong>.</div>
          <div>2. Hattie collected 20 (even and divisible by 5), so <strong>Hattie went before Freda</strong>.</div>
          <div>3. Order: <strong className="text-emerald-700">Greta, Hattie, Freda</strong> (Choice <strong>D</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Η Γκρέτα πήρε το 24 (άρτιος και πολλαπλάσιο του 3) και το 45 (πολλαπλάσιο του 5 και του 3), άρα η <strong>Γκρέτα πήγε πρώτη</strong>.</div>
          <div>2. Η Χάτι πήρε το 20 (άρτιος και πολλαπλάσιο του 5), οπότε η <strong>Χάτι πήγε πριν από τη Φρίντα</strong>.</div>
          <div>3. Σειρά: <strong className="text-emerald-700">Γκρέτα, Χάτι, Φρίντα</strong> (Επιλογή <strong>Δ</strong>).</div>
        </div>
      )
    },
    {
      id: 24,
      officialNumber: 24,
      group: sec2,
      points: 6,
      hasSvg: 'q24',
      promptText: isEn
        ? 'Jacques wants to write a positive integer in each box in the diagram so that each integer above the bottom row is the sum of the two integers immediately below it. What is the largest number of odd integers that Jacques can write?'
        : 'Ο Ζακ θέλει να γράψει έναν θετικό ακέραιο αριθμό σε κάθε κουτί του διαγράμματος έτσι ώστε κάθε ακέραιος πάνω από την κάτω σειρά να είναι το άθροισμα των δύο ακεραίων που βρίσκονται ακριβώς από κάτω του. Ποιος είναι ο μεγαλύτερος αριθμός περιττών ακεραίων που μπορεί να γράψει ο Ζακ;',
      options: [
        { key: 'A', label: '4', raw: '4' },
        { key: 'B', label: '5', raw: '5' },
        { key: isEn ? 'C' : 'Γ', label: '6', raw: '6' },
        { key: isEn ? 'D' : 'Δ', label: '7', raw: '7' },
        { key: 'E', label: '8', raw: '8' }
      ],
      correctRaw: '7',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. A sum of two integers is odd only when one is odd and one is even.</div>
          <div>2. There must be at least one even integer (e) in each of the bottom two rows and at least one in the top two rows, so at least 1 ＋ 1 ＋ 1 ＝ 3 even integers, giving at most 10 － 3 ＝ <strong className="text-emerald-700">7</strong> odd integers (Choice <strong>D</strong>).</div>
          <svg viewBox="0 0 180 96" className="w-full max-w-[190px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans">
            {[
              { row: ['e'], y: 4 },
              { row: ['e', 'o'], y: 24 },
              { row: ['o', 'e', 'o'], y: 44 },
              { row: ['o', 'o', 'e', 'o'], y: 64 }
            ].map((r, ri) => {
              const sx = (180 - r.row.length * 32) / 2;
              return r.row.map((val, ci) => (
                <g key={`${ri}-${ci}`}>
                  <rect x={sx + ci * 32} y={r.y} width={32} height={20} fill={val === 'o' ? '#dcfce7' : '#f1f5f9'} stroke="#0f172a" strokeWidth="1.4" />
                  <text x={sx + ci * 32 + 16} y={r.y + 14} textAnchor="middle" fontSize="10" fontWeight="900" fill={val === 'o' ? '#15803d' : '#475569'}>{val}</text>
                </g>
              ));
            })}
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Για να προκύψει περιττός ακέραιος ως άθροισμα δύο ακεραίων, ο ένας πρέπει να είναι περιττός και ο άλλος άρτιος.</div>
          <div>2. Υπάρχει τουλάχιστον ένας άρτιος (Ά) σε καθεμία από τις δύο κάτω σειρές και τουλάχιστον ένας στις δύο πάνω σειρές, άρα τουλάχιστον 1 ＋ 1 ＋ 1 ＝ 3 άρτιοι και το πολύ 10 － 3 ＝ <strong className="text-emerald-700">7</strong> περιττοί (Επιλογή <strong>Δ</strong>).</div>
          <svg viewBox="0 0 180 96" className="w-full max-w-[190px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans">
            {[
              { row: ['Ά'], y: 4 },
              { row: ['Ά', 'Π'], y: 24 },
              { row: ['Π', 'Ά', 'Π'], y: 44 },
              { row: ['Π', 'Π', 'Ά', 'Π'], y: 64 }
            ].map((r, ri) => {
              const sx = (180 - r.row.length * 32) / 2;
              return r.row.map((val, ci) => (
                <g key={`${ri}-${ci}`}>
                  <rect x={sx + ci * 32} y={r.y} width={32} height={20} fill={val === 'Π' ? '#dcfce7' : '#f1f5f9'} stroke="#0f172a" strokeWidth="1.4" />
                  <text x={sx + ci * 32 + 16} y={r.y + 14} textAnchor="middle" fontSize="10" fontWeight="900" fill={val === 'Π' ? '#15803d' : '#475569'}>{val}</text>
                </g>
              ));
            })}
          </svg>
        </div>
      )
    },
    {
      id: 25,
      officialNumber: 25,
      group: sec2,
      points: 6,
      hasSvg: 'q25',
      promptText: isEn
        ? 'Julia has four different coloured pencils and wants to use some or all of them to colour the map of four regions shown in the diagram. She wants to ensure that two regions that share a common border are shaded in different colours. In how many different ways can she colour the map?'
        : 'Η Τζούλια έχει τέσσερα διαφορετικά χρωματιστά μολύβια και θέλει να χρησιμοποιήσει μερικά ή όλα από αυτά για να χρωματίσει τον χάρτη των τεσσάρων περιοχών που φαίνεται στο διάγραμμα. Θέλει να διασφαλίσει ότι δύο περιοχές που μοιράζονται κοινό σύνορο είναι χρωματισμένες με διαφορετικά χρώματα. Με πόσους διαφορετικούς τρόπους μπορεί να χρωματίσει τον χάρτη;',
      options: [
        { key: 'A', label: '12', raw: '12' },
        { key: 'B', label: '18', raw: '18' },
        { key: isEn ? 'C' : 'Γ', label: '24', raw: '24' },
        { key: isEn ? 'D' : 'Δ', label: '36', raw: '36' },
        { key: 'E', label: '48', raw: '48' }
      ],
      correctRaw: '48',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Label the regions P (top-left), Q (bottom-right), R (right), and S (bottom-left).</div>
          <div>2. P has <strong>4</strong> choices; Q borders P so it has <strong>3</strong> choices; R borders both P and Q so it has <strong>2</strong> choices; S borders P and R (not Q) so it also has <strong>2</strong> choices.</div>
          <div>3. Total ways ＝ 4 · 3 · 2 · 2 ＝ <strong className="text-emerald-700">48</strong> (Choice <strong>E</strong>).</div>

          <svg viewBox="0 0 220 155" className="w-full max-w-[210px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans">
            <path
              d="M 24 88 C 16 62, 28 24, 62 18 C 92 14, 118 20, 148 16 L 122 48 C 122 72, 134 94, 112 106 C 92 114, 72 96, 52 104 Z"
              fill="#fca5a5"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <path
              d="M 148 16 C 176 26, 202 36, 198 66 C 194 94, 184 114, 152 114 L 118 104 C 134 92, 122 72, 122 48 Z"
              fill="#86efac"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <path
              d="M 24 88 L 52 104 C 58 118, 56 132, 46 138 C 28 134, 20 112, 24 88 Z"
              fill="#fde047"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <path
              d="M 52 104 C 72 96, 92 114, 112 106 L 118 104 L 152 114 C 132 132, 92 144, 46 138 C 56 132, 58 118, 52 104 Z"
              fill="#93c5fd"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <text x="74" y="60" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0f172a">P (4)</text>
            <text x="158" y="68" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0f172a">R (2)</text>
            <text x="38" y="116" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0f172a">S (2)</text>
            <text x="104" y="124" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0f172a">Q (3)</text>
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Ονομάζουμε τις περιοχές P (πάνω αριστερά), Q (κάτω δεξιά), R (δεξιά) και S (κάτω αριστερά).</div>
          <div>2. Η P έχει <strong>4</strong> επιλογές, η Q (συνορεύει με P) έχει <strong>3</strong> επιλογές, η R (συνορεύει με P και Q) έχει <strong>2</strong> επιλογές και η S (συνορεύει με P και R, όχι με Q) έχει επίσης <strong>2</strong> επιλογές.</div>
          <div>3. Συνολικοί τρόποι ＝ 4 · 3 · 2 · 2 ＝ <strong className="text-emerald-700">48</strong> (Επιλογή <strong>Ε</strong>).</div>

          <svg viewBox="0 0 220 155" className="w-full max-w-[210px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans">
            <path
              d="M 24 88 C 16 62, 28 24, 62 18 C 92 14, 118 20, 148 16 L 122 48 C 122 72, 134 94, 112 106 C 92 114, 72 96, 52 104 Z"
              fill="#fca5a5"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <path
              d="M 148 16 C 176 26, 202 36, 198 66 C 194 94, 184 114, 152 114 L 118 104 C 134 92, 122 72, 122 48 Z"
              fill="#86efac"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <path
              d="M 24 88 L 52 104 C 58 118, 56 132, 46 138 C 28 134, 20 112, 24 88 Z"
              fill="#fde047"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <path
              d="M 52 104 C 72 96, 92 114, 112 106 L 118 104 L 152 114 C 132 132, 92 144, 46 138 C 56 132, 58 118, 52 104 Z"
              fill="#93c5fd"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <text x="74" y="60" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0f172a">P (4)</text>
            <text x="158" y="68" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0f172a">R (2)</text>
            <text x="38" y="116" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0f172a">S (2)</text>
            <text x="104" y="124" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0f172a">Q (3)</text>
          </svg>
        </div>
      )
    }
  ];
}

export default function JuniorKangaroo2026Page() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];
  const questions = getQuestionsJuniorKangaroo2026(locale);

  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME_SECONDS);
  const [timerEnabled, setTimerEnabled] = useState(true);

  const timerRef = useRef(null);

  useEffect(() => {
    if (router.isReady) {
      const { timer } = router.query;
      setTimerEnabled(timer !== '0');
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
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [timerEnabled, submitted]);

  const handleSelect = (qId, optionRaw) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: optionRaw }));
  };

  const calculateScore = (currentAnswers) => {
    let total = 0;
    questions.forEach((q) => {
      if (currentAnswers[q.id] === q.correctRaw) {
        total += q.points;
      }
    });
    return total;
  };

  const handleAutoSubmit = () => {
    setAnswers((prev) => {
      const finalScore = calculateScore(prev);
      setScore(finalScore);
      setSubmitted(true);
      return prev;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (submitted) return;
    if (timerRef.current) clearInterval(timerRef.current);

    const finalScore = calculateScore(answers);
    setScore(finalScore);
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.filter((q) => answers[q.id] === q.correctRaw).length;

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';

  const pageSchema = [
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": t.schemaHome, "item": `${baseUrl}/` },
        { "@type": "ListItem", "position": 2, "name": t.schemaHub, "item": `${baseUrl}/protipa/protipa` },
        { "@type": "ListItem", "position": 3, "name": t.schemaCurrent, "item": `${baseUrl}/protipa/junior-kangaroo/junior-kangaroo-2026` }
      ]
    },
    {
      "@type": "Quiz",
      "name": t.schemaQuizName,
      "description": t.schemaQuizDesc,
      "educationalLevel": t.schemaEduLevel,
      "inLanguage": locale,
      "isAccessibleForFree": true,
      "provider": {
        "@id": "https://learnmaths.gr/#organization"
      }
    }
  ];

  return (
    <Layout
      title={t.metaTitle}
      description={t.metaDesc}
      schemaData={pageSchema}
      backUrl="/protipa/protipa"
      backText={t.backText}
      hideFooter={true}
    >
      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] mx-auto px-3 sm:px-6 lg:px-12 py-4 sm:py-6 pb-28 sm:pb-36 overflow-x-hidden text-slate-800 box-border space-y-6">

        {/* HERO BANNER */}
        <div className="bg-gradient-to-r from-rose-700 via-red-700 to-amber-700 rounded-3xl p-5 sm:p-7 text-white shadow-lg space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1.5">
              <span className="inline-block bg-white/20 px-3 py-0.5 rounded-full text-[11px] font-black tracking-wider text-rose-100">
                {toCleanUppercase(t.heroBadge)}
              </span>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight">
                {t.heroTitle}
              </h1>
            </div>

            {timerEnabled && (
              <div className={`px-4 py-2 rounded-2xl font-mono font-black text-base sm:text-lg flex items-center gap-2 shadow-inner self-stretch sm:self-auto justify-center ${
                timeLeft < 300 ? 'bg-amber-300 text-slate-950 animate-pulse' : 'bg-white text-rose-950'
              }`}>
                <span>⏱️</span>
                <span>{formatTime(timeLeft)}</span>
              </div>
            )}
          </div>

          <p className="text-xs sm:text-sm text-rose-100/95 leading-relaxed max-w-3xl">
            {t.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-rose-100 border-t border-white/20 pt-3">
            <span>📝 {t.answeredLabel} <strong>{answeredCount} {t.ofTotal}</strong></span>
            <span>🎯 {t.scoringLabel} <strong>{t.scoringValue}</strong></span>
            <span>{timerEnabled ? t.timerOn : t.timerOff}</span>
          </div>
        </div>

        {/* RESULT BANNER */}
        {submitted && (
          <div className="bg-white border-2 border-rose-300 rounded-3xl p-6 shadow-md text-center space-y-3">
            <span className="text-4xl block">🏆</span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              {t.resultTitle}
            </h2>
            <div className="inline-block bg-rose-50 border border-rose-200 px-6 py-2.5 rounded-2xl">
              <span className="text-xs font-bold text-rose-800 uppercase block">{t.finalScoreLabel}</span>
              <span className="text-3xl sm:text-4xl font-mono font-black text-rose-700">
                {score} / {MAX_SCORE}
              </span>
              <span className="text-xs font-bold text-slate-500 block mt-1">
                {t.correctOutOf(correctCount)}
              </span>
              <span className="text-[11px] text-slate-400 block mt-0.5">
                {t.scoringBreakdown}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
              {t.resultSubtitle}
            </p>
          </div>
        )}

        {/* QUESTIONS LIST */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {questions.map((q) => {
            const userChoice = answers[q.id];
            const isCorrect = userChoice === q.correctRaw;

            let cardBorder = 'border-slate-200';
            if (submitted) {
              cardBorder = isCorrect ? 'border-emerald-400 bg-emerald-50/30' : 'border-rose-400 bg-rose-50/30';
            }

            return (
              <div
                key={q.id}
                className={`bg-white rounded-3xl p-5 sm:p-6 border-2 shadow-sm transition-all space-y-4 min-w-0 ${cardBorder}`}
              >
                <div className="flex justify-between items-center gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="bg-rose-100 text-rose-900 font-mono font-black text-xs px-3 py-1 rounded-xl">
                      {t.questionPrefix} {q.officialNumber}
                    </span>
                    <span className="text-[10px] font-black tracking-wider text-slate-400">
                      {toCleanUppercase(q.group)}
                    </span>
                  </div>

                  {submitted && (
                    <span className="text-sm sm:text-base font-black">
                      {isCorrect ? t.pointsEarned(q.points) : t.pointsZero}
                    </span>
                  )}
                </div>

                <div className="text-sm sm:text-base text-slate-900 font-bold leading-relaxed break-words [overflow-wrap:anywhere]">
                  {q.promptText}
                </div>

                {q.hasSvg && renderQuestionSvg(q.hasSvg, locale)}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = userChoice === opt.raw;
                    let btnStyle = 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50';

                    if (submitted) {
                      if (opt.raw === q.correctRaw) {
                        btnStyle = 'bg-emerald-600 text-white border-emerald-600 shadow-sm font-black';
                      } else if (isSelected && !isCorrect) {
                        btnStyle = 'bg-rose-600 text-white border-rose-600 font-black';
                      } else {
                        btnStyle = 'bg-slate-100 text-slate-400 border-slate-200 opacity-60';
                      }
                    } else if (isSelected) {
                      btnStyle = 'bg-rose-600 text-white border-rose-600 shadow-sm font-black';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() => handleSelect(q.id, opt.raw)}
                        className={`p-3 rounded-2xl border text-left text-xs sm:text-sm transition flex items-center gap-2.5 min-w-0 ${btnStyle}`}
                      >
                        <span className={`w-6 h-6 rounded-xl flex items-center justify-center font-mono font-black text-xs shrink-0 border ${
                          isSelected || (submitted && opt.raw === q.correctRaw)
                            ? 'bg-white/20 border-white/40 text-white'
                            : 'bg-slate-100 border-slate-200 text-slate-700'
                        }`}>
                          {opt.key}
                        </span>
                        <div className="font-bold leading-normal flex items-center flex-wrap break-words [overflow-wrap:anywhere] max-w-full">
                          {opt.label}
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
                      <span className="text-xs font-bold text-rose-600 group-open:rotate-180 transition-transform">▼</span>
                    )}
                  </summary>
                  <div className="px-3.5 pb-4 sm:px-4 pt-2 border-t border-slate-200/60 font-medium break-words [overflow-wrap:anywhere]">
                    {q.explain}
                  </div>
                </details>
              </div>
            );
          })}

          {!submitted && (
            <div className="flex justify-center pt-4">
              <button
                type="submit"
                className="w-full sm:w-auto bg-[#10b981] hover:bg-[#059669] text-white text-base md:text-lg font-black px-10 py-4 rounded-2xl shadow-lg transition transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <span>🎯</span>
                <span>{t.submitMainBtn(answeredCount)}</span>
              </button>
            </div>
          )}
        </form>
      </div>

      {/* FIXED BOTTOM BAR */}
      <div className="fixed bottom-0 left-0 w-full bg-slate-900 text-white border-t border-slate-800 shadow-2xl py-3 px-4 sm:px-6 z-50">
        <div className={`${LAYOUT.CONTAINER} flex flex-col sm:flex-row justify-between items-center gap-3`}>
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="bg-amber-400 text-slate-950 font-black px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-mono shadow-xs">
              {submitted ? t.barScore(score) : t.barAnswered(answeredCount)}
            </div>
            {submitted ? (
              <span className="text-xs font-bold text-slate-300">
                {t.barPercent} <strong className="text-emerald-400">{Math.round((score / MAX_SCORE) * 100)}%</strong>
              </span>
            ) : (
              <span className="text-xs text-slate-300">
                {t.barRemaining} <strong>{TOTAL_QUESTIONS - answeredCount}</strong>
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {timerEnabled && !submitted && (
              <span className={`text-xs font-mono font-black px-3 py-1 rounded-lg ${
                timeLeft < 300 ? 'bg-rose-600 text-white animate-pulse' : 'bg-slate-800 text-slate-200'
              }`}>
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
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black px-4 py-2 rounded-xl text-xs transition shadow-xs cursor-pointer"
              >
                {t.retryBtn}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-4 py-2 rounded-xl text-xs transition shadow-xs cursor-pointer"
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
