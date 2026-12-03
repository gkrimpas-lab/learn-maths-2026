import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { LAYOUT } from '../../shared/layout-config';

// Βοηθητική συνάρτηση για άτονα κεφαλαία (διατηρεί μόνο το Α')
function toCleanUppercase(str) {
  if (!str) return '';
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}

// 1. Απλό κλάσμα (ευθυγραμμίζεται απόλυτα στο κέντρο των γραμμάτων της πρότασης & των τελεστών)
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

// 2. Σύνθετο κλάσμα (ευθυγραμμισμένο στο κέντρο με διακριτή κύρια γραμμή)
function ComplexFrac({ num, den }) {
  return (
    <span className="inline-grid grid-rows-[1fr_auto_1fr] items-center justify-items-center align-middle mx-1.5 my-0.5 font-mono font-bold text-[0.9em] leading-none select-none whitespace-nowrap">
      <span className="self-end px-2 pb-[3px] flex items-center justify-center">
        {num}
      </span>
      <span className="w-full border-t-[2.4px] border-current" />
      <span className="self-start px-2 pt-[3px] flex items-center justify-center">
        {den}
      </span>
    </span>
  );
}

// 3. Component για δυνάμεις (χωρίς ^ και χωρίς Unicode εκθέτες)
function Pow({ base, exp }) {
  return (
    <span className="inline-flex items-baseline font-mono whitespace-nowrap">
      <span>{base}</span>
      <sup className="text-[0.72em] leading-none font-bold ml-[1px] -top-[0.45em] relative">
        {exp}
      </sup>
    </span>
  );
}

// Helper για ασφαλή μετατροπή JSX επιλογών/εκφωνήσεων σε απλό κείμενο
function extractPlainText(node, isEn = false) {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map((n) => extractPlainText(n, isEn)).join('');
  if (node && typeof node === 'object' && node.props) {
    if (node.props.num !== undefined && node.props.den !== undefined) {
      const n = extractPlainText(node.props.num, isEn).trim();
      const d = extractPlainText(node.props.den, isEn).trim();
      return `${n}/${d}`;
    }
    if (node.props.base !== undefined && node.props.exp !== undefined) {
      const b = extractPlainText(node.props.base, isEn).trim();
      return `${b}^${node.props.exp}`;
    }
    if (node.type === 'svg') return '';
    return extractPlainText(node.props.children, isEn);
  }
  return '';
}

const I18N = {
  el: {
    metaTitle: 'Ενδεικτικά Θέματα Προτύπων 2026 – 4ο Τεστ Προσομοίωσης | LearnMaths.gr',
    metaDesc: '4ο Τεστ Προσομοίωσης με ενδεικτικά θέματα Προτύπων 2026 στα Μαθηματικά: 20 ερωτήσεις πολλαπλής επιλογής, χρονόμετρο 90 λεπτών, βαθμολογία 0–50 και αναλυτικές λύσεις με σχήματα.',
    backText: 'Τεστ Προσομοίωσης 2026',
    heroBadge: 'ΕΝΔΕΙΚΤΙΚΑ ΘΕΜΑΤΑ ΠΡΟΤΥΠΩΝ 2026 • 4Ο ΤΕΣΤ (20 ΘΕΜΑΤΑ)',
    heroTitle: 'Ενδεικτικά Θέματα Προτύπων 2026 – 4ο Τεστ Προσομοίωσης',
    heroSubtitle: 'Εξασκήσου σε 20 προχωρημένα ενδεικτικά θέματα Μαθηματικών για τις εξετάσεις των Προτύπων Γυμνασίων 2026 με αναλυτικές λύσεις, γεωμετρικά & λογικά σχήματα και πολλαπλούς τρόπους επίλυσης.',
    answeredLabel: 'Απαντημένες:',
    of20: 'από 20',
    scoringLabel: 'Βαθμολογία:',
    scoringValue: '2,5 μόρια / σωστό (Άριστα: 50)',
    timerOn: "⏳ Χρονόμετρο: Ενεργό (90')",
    timerOff: '⏳ Χρονόμετρο: Ανενεργό',
    resultTitle: 'Ολοκλήρωση 4ου Τεστ Προσομοίωσης!',
    finalScoreLabel: 'Τελικό Σκορ',
    correctOutOf: (c) => `(${c} σωστές στις 20 ερωτήσεις)`,
    resultSubtitle: 'Δες παρακάτω αναλυτικά ποιες ερωτήσεις απάντησες σωστά (✅) ή λάθος (❌) μαζί με την αναλυτική μαθηματική λύση και τα επεξηγηματικά σχήματα για κάθε θέμα.',
    questionPrefix: 'Θέμα',
    groupA: 'ΟΜΑΔΑ Α (4 ΕΠΙΛΟΓΕΣ)',
    groupB: 'ΟΜΑΔΑ Β (5 ΕΠΙΛΟΓΕΣ)',
    pointsEarned: '✅ +2,5 μόρια',
    pointsZero: '❌ 0 μόρια',
    explainTitleSubmitted: 'Μαθηματική Επεξήγηση & Σχήμα:',
    explainTitlePreview: 'Προβολή Αναλυτικής Λύσης & Σχήματος',
    submitMainBtn: (c) => `Οριστική Υποβολή Τεστ (${c} από 20)`,
    barScore: (s) => `Σκορ: ${s} / 50`,
    barAnswered: (c) => `Απαντήσεις: ${c} / 20`,
    barPercent: 'Ποσοστό:',
    barRemaining: 'Υπολείπονται:',
    retryBtn: '🔄 Επανάληψη Τεστ',
    checkBtn: 'Έλεγχος & Βαθμολόγηση ➔',
    schemaHome: 'Αρχική',
    schemaHub: 'Ενδεικτικά Θέματα Προτύπων 2026',
    schemaSimHub: 'Τεστ Προσομοίωσης Προτύπων 2026',
    schemaCurrent: '4ο Τεστ Προσομοίωσης – Ενδεικτικά Θέματα 2026',
    schemaQuizName: 'Ενδεικτικά Θέματα Προτύπων 2026 – 4ο Τεστ Προσομοίωσης Μαθηματικών',
    schemaQuizDesc: '4ο Διαγνωστικό Τεστ Προσομοίωσης με ενδεικτικά θέματα Μαθηματικών για τα Πρότυπα Γυμνάσια 2026: 20 ερωτήσεις πολλαπλής επιλογής, βαθμολογία 0–50 και αναλυτικές λύσεις με SVG σχήματα.',
    schemaEduLevel: "ΣΤ' Δημοτικού",
    schemaQuestionName: (id) => `Ενδεικτικό Θέμα ${id} (4ο Τεστ) - Πρότυπα 2026`
  },
  en: {
    metaTitle: 'Model Schools 2026 Practice – Mock Test 4 | LearnMaths.gr',
    metaDesc: 'Practice with Mock Test 4 of 2026 Model School Mathematics problems: 20 multiple-choice questions, 90-minute timer, 0–50 grading, and step-by-step solutions with diagrams.',
    backText: 'Mock Tests 2026',
    heroBadge: 'MODEL SCHOOLS 2026 PRACTICE • MOCK TEST 4 (20 QUESTIONS)',
    heroTitle: 'Model Schools 2026 Practice – Mock Test 4',
    heroSubtitle: 'Practice with 20 advanced Model School Mathematics problems for the 2026 entrance exams with detailed solutions, geometric & logical diagrams, and multiple solution methods.',
    answeredLabel: 'Answered:',
    of20: 'of 20',
    scoringLabel: 'Scoring:',
    scoringValue: '2.5 pts / correct (Max: 50)',
    timerOn: "⏳ Timer: Active (90')",
    timerOff: '⏳ Timer: Disabled',
    resultTitle: 'Mock Test 4 Completed!',
    finalScoreLabel: 'Final Score',
    correctOutOf: (c) => `(${c} correct out of 20 questions)`,
    resultSubtitle: 'Review below which questions you answered correctly (✅) or incorrectly (❌), along with the full mathematical explanation and diagrams for each problem.',
    questionPrefix: 'Question',
    groupA: 'GROUP A (4 CHOICES)',
    groupB: 'GROUP B (5 CHOICES)',
    pointsEarned: '✅ +2.5 pts',
    pointsZero: '❌ 0 pts',
    explainTitleSubmitted: 'Mathematical Explanation & Diagram:',
    explainTitlePreview: 'View Step-by-Step Solution & Diagram',
    submitMainBtn: (c) => `Submit Test (${c} of 20)`,
    barScore: (s) => `Score: ${s} / 50`,
    barAnswered: (c) => `Answered: ${c} / 20`,
    barPercent: 'Percentage:',
    barRemaining: 'Remaining:',
    retryBtn: '🔄 Retake Test',
    checkBtn: 'Check & Grade ➔',
    schemaHome: 'Home',
    schemaHub: 'Model School Entrance 2026 Prep',
    schemaSimHub: 'Model Schools 2026 Mock Tests',
    schemaCurrent: 'Mock Test 4 – 2026 Practice Set',
    schemaQuizName: 'Model Schools 2026 Practice – Mathematics Mock Test 4',
    schemaQuizDesc: '4th Diagnostic Mock Test with 2026 Model School Mathematics practice problems: 20 multiple-choice questions, 0–50 score, and step-by-step solutions with SVG diagrams.',
    schemaEduLevel: 'Grade 6',
    schemaQuestionName: (id) => `Practice Question ${id} (Test 4) - Model Schools 2026`
  }
};

function getQuestions(locale) {
  const isEn = locale === 'en';
  const groupA = isEn ? 'GROUP A (4 CHOICES)' : 'ΟΜΑΔΑ Α (4 ΕΠΙΛΟΓΕΣ)';
  const groupB = isEn ? 'GROUP B (5 CHOICES)' : 'ΟΜΑΔΑ Β (5 ΕΠΙΛΟΓΕΣ)';

  return [
    // =========================================================
    // ΘΕΜΑ 1
    // =========================================================
    {
      id: 1,
      group: groupA,
      prompt: isEn ? (
        <div className="space-y-2">
          <p>Calculate the value of the following numerical expression:</p>
          <div className="font-mono text-sm sm:text-base flex items-center flex-wrap gap-x-2 gap-y-2 pt-0.5">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              A ＝ (<Pow base="4" exp="2" /> － 2 · 5) · 2.5
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              ＋ (0.8 : 0.04 － 15) : 0.5
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              － <Pow base="2" exp="3" />
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <p>Να υπολογιστεί η τιμή της παρακάτω αριθμητικής παράστασης:</p>
          <div className="font-mono text-sm sm:text-base flex items-center flex-wrap gap-x-2 gap-y-2 pt-0.5">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              Α ＝ (<Pow base="4" exp="2" /> － 2 · 5) · 2,5
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              ＋ (0,8 : 0,04 － 15) : 0,5
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              － <Pow base="2" exp="3" />
            </span>
          </div>
        </div>
      ),
      options: ['13', '17', '21', '25'],
      correct: '17',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Order of operations blocks: 15 + 10 - 8 = 17">
              <rect x="20" y="15" width="165" height="62" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="102.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">(16 － 10) · 2.5</text>
              <text x="102.5" y="63" fontSize="15" fontWeight="black" textAnchor="middle" fill="#1d4ed8">＝ 15</text>

              <text x="202" y="52" fontSize="18" fontWeight="black" textAnchor="middle" fill="#334155">＋</text>

              <rect x="220" y="15" width="165" height="62" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="302.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">(20 － 15) : 0.5</text>
              <text x="302.5" y="63" fontSize="15" fontWeight="black" textAnchor="middle" fill="#1d4ed8">＝ 10</text>

              <text x="402" y="52" fontSize="18" fontWeight="black" textAnchor="middle" fill="#334155">－</text>

              <rect x="420" y="15" width="160" height="62" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="500" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#92400e">Power 2³</text>
              <text x="500" y="63" fontSize="15" fontWeight="black" textAnchor="middle" fill="#b45309">＝ 8</text>

              <rect x="140" y="90" width="320" height="34" rx="10" fill="#15803d" />
              <text x="300" y="112" fontSize="14" fontWeight="black" textAnchor="middle" fill="#ffffff">A ＝ 15 ＋ 10 － 8 ＝ 17</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• 1st block: (<Pow base="4" exp="2" /> － 2 · 5) · 2.5 ＝ (16 － 10) · 2.5 ＝ 6 · 2.5 ＝ <strong>15</strong>.</div>
            <div>• 2nd block: (0.8 : 0.04 － 15) : 0.5 ＝ (20 － 15) : 0.5 ＝ 5 : 0.5 ＝ 5 · 2 ＝ <strong>10</strong>.</div>
            <div>• 3rd block: <Pow base="2" exp="3" /> ＝ <strong>8</strong>.</div>
            <div className="pt-1 border-t border-slate-200 text-emerald-700 font-bold text-base">Final value: A ＝ 15 ＋ 10 － 8 ＝ 17</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Διάγραμμα προτεραιότητας πράξεων: 15 + 10 - 8 = 17">
              <rect x="20" y="15" width="165" height="62" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="102.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">(16 － 10) · 2,5</text>
              <text x="102.5" y="63" fontSize="15" fontWeight="black" textAnchor="middle" fill="#1d4ed8">＝ 15</text>

              <text x="202" y="52" fontSize="18" fontWeight="black" textAnchor="middle" fill="#334155">＋</text>

              <rect x="220" y="15" width="165" height="62" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="302.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">(20 － 15) : 0,5</text>
              <text x="302.5" y="63" fontSize="15" fontWeight="black" textAnchor="middle" fill="#1d4ed8">＝ 10</text>

              <text x="402" y="52" fontSize="18" fontWeight="black" textAnchor="middle" fill="#334155">－</text>

              <rect x="420" y="15" width="160" height="62" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="500" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#92400e">Δύναμη 2³</text>
              <text x="500" y="63" fontSize="15" fontWeight="black" textAnchor="middle" fill="#b45309">＝ 8</text>

              <rect x="140" y="90" width="320" height="34" rx="10" fill="#15803d" />
              <text x="300" y="112" fontSize="14" fontWeight="black" textAnchor="middle" fill="#ffffff">Α ＝ 15 ＋ 10 － 8 ＝ 17</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• 1ος όρος: (<Pow base="4" exp="2" /> － 2 · 5) · 2,5 ＝ (16 － 10) · 2,5 ＝ 6 · 2,5 ＝ <strong>15</strong>.</div>
            <div>• 2ος όρος: (0,8 : 0,04 － 15) : 0,5 ＝ (20 － 15) : 0,5 ＝ 5 : 0,5 ＝ 5 · 2 ＝ <strong>10</strong>.</div>
            <div>• 3ος όρος: <Pow base="2" exp="3" /> ＝ <strong>8</strong>.</div>
            <div className="pt-1 border-t border-slate-200 text-emerald-700 font-bold text-base">Τελική τιμή: Α ＝ 15 ＋ 10 － 8 ＝ 17</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 2 (Σχήμα ΚΑΙ στην εκφώνηση ΚΑΙ στην επεξήγηση)
    // =========================================================
    {
      id: 2,
      group: groupA,
      prompt: isEn ? (
        <div className="space-y-3">
          <p>
            On the number line below, point A corresponds to the fraction <Frac num="1" den="4" /> and point B to <Frac num="3" den="4" />. Point M is the exact midpoint of segment AB. Point X lies between M and B such that distance MX equals <Frac num="1" den="3" /> of distance MB. Which number does point X correspond to?
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[540px] mx-auto block select-none font-sans" role="img" aria-label="Number line with A at 1/4, midpoint M, point X one-third of the way from M to B, and B at 3/4">
              <line x1="60" y1="62" x2="540" y2="62" stroke="#334155" strokeWidth="2.5" />
              <circle cx="120" cy="62" r="5.5" fill="#2563eb" />
              <text x="120" y="34" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">A (1/4)</text>

              <circle cx="300" cy="62" r="5.5" fill="#0f172a" />
              <text x="300" y="34" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#0f172a">M (Midpoint)</text>

              <circle cx="360" cy="62" r="6.5" fill="#d97706" />
              <text x="360" y="34" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">X (?)</text>

              <circle cx="480" cy="62" r="5.5" fill="#2563eb" />
              <text x="480" y="34" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">B (3/4)</text>

              <line x1="420" y1="56" x2="420" y2="68" stroke="#94a3b8" strokeWidth="2" />
              <text x="390" y="94" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">MX ＝ 1/3 MB</text>
            </svg>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p>
            Στη διπλανή αριθμογραμμή, το σημείο Α αντιστοιχεί στο κλάσμα <Frac num="1" den="4" /> και το σημείο Β στο <Frac num="3" den="4" />. Το σημείο Μ είναι το ακριβές μέσο του ευθύγραμμου τμήματος ΑΒ. Το σημείο Χ βρίσκεται ανάμεσα στο Μ και το Β, τέτοιο ώστε η απόσταση ΜΧ να ισούται με το <Frac num="1" den="3" /> της απόστασης ΜΒ. Σε ποιον αριθμό αντιστοιχεί το σημείο Χ;
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[540px] mx-auto block select-none font-sans" role="img" aria-label="Αριθμογραμμή με Α στο 1/4, μέσο Μ, σημείο Χ στο 1/3 του ΜΒ και Β στο 3/4">
              <line x1="60" y1="62" x2="540" y2="62" stroke="#334155" strokeWidth="2.5" />
              <circle cx="120" cy="62" r="5.5" fill="#2563eb" />
              <text x="120" y="34" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Α (1/4)</text>

              <circle cx="300" cy="62" r="5.5" fill="#0f172a" />
              <text x="300" y="34" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#0f172a">Μ (μέσο)</text>

              <circle cx="360" cy="62" r="6.5" fill="#d97706" />
              <text x="360" y="34" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">Χ (;)</text>

              <circle cx="480" cy="62" r="5.5" fill="#2563eb" />
              <text x="480" y="34" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Β (3/4)</text>

              <line x1="420" y1="56" x2="420" y2="68" stroke="#94a3b8" strokeWidth="2" />
              <text x="390" y="94" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#475569">ΜΧ ＝ 1/3 ΜΒ</text>
            </svg>
          </div>
        </div>
      ),
      options: [
        <Frac num="5" den="12" />,
        <Frac num="7" den="12" />,
        <Frac num="2" den="3" />,
        <Frac num="5" den="8" />
      ],
      correct: '7/12',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Solved number line with twelfths showing M = 6/12 and X = 7/12">
              <line x1="60" y1="62" x2="540" y2="62" stroke="#334155" strokeWidth="2.5" />
              <circle cx="120" cy="62" r="5.5" fill="#2563eb" />
              <text x="120" y="32" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">A ＝ 1/4 ＝ 3/12</text>

              <circle cx="300" cy="62" r="5.5" fill="#0f172a" />
              <text x="300" y="32" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">M ＝ 2/4 ＝ 6/12</text>

              <circle cx="360" cy="62" r="7" fill="#16a34a" />
              <text x="360" y="32" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">X ＝ 7/12 ⭐</text>

              <circle cx="480" cy="62" r="5.5" fill="#2563eb" />
              <text x="480" y="32" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">B ＝ 3/4 ＝ 9/12</text>

              <text x="390" y="96" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#15803d">MB ＝ 3/12 ➔ MX ＝ 1/12</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Midpoint M of <Frac num="1" den="4" /> and <Frac num="3" den="4" /> is <Frac num="2" den="4" /> ＝ <Frac num="6" den="12" />.</div>
            <div>• Length MB ＝ <Frac num="3" den="4" /> － <Frac num="2" den="4" /> ＝ <Frac num="1" den="4" /> ＝ <Frac num="3" den="12" />.</div>
            <div>• MX ＝ <Frac num="1" den="3" /> of <Frac num="3" den="12" /> ＝ <Frac num="1" den="12" />.</div>
            <div className="text-emerald-700 font-bold text-base">X ＝ <Frac num="6" den="12" /> ＋ <Frac num="1" den="12" /> ＝ <Frac num="7" den="12" /></div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Λυμένη αριθμογραμμή με δωδέκατα που δείχνει Μ = 6/12 και Χ = 7/12">
              <line x1="60" y1="62" x2="540" y2="62" stroke="#334155" strokeWidth="2.5" />
              <circle cx="120" cy="62" r="5.5" fill="#2563eb" />
              <text x="120" y="32" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Α ＝ 1/4 ＝ 3/12</text>

              <circle cx="300" cy="62" r="5.5" fill="#0f172a" />
              <text x="300" y="32" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">Μ ＝ 2/4 ＝ 6/12</text>

              <circle cx="360" cy="62" r="7" fill="#16a34a" />
              <text x="360" y="32" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">Χ ＝ 7/12 ⭐</text>

              <circle cx="480" cy="62" r="5.5" fill="#2563eb" />
              <text x="480" y="32" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Β ＝ 3/4 ＝ 9/12</text>

              <text x="390" y="96" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#15803d">ΜΒ ＝ 3/12 ➔ ΜΧ ＝ 1/12</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Το μέσο Μ των <Frac num="1" den="4" /> και <Frac num="3" den="4" /> είναι το <Frac num="2" den="4" /> ＝ <Frac num="6" den="12" />.</div>
            <div>• Απόσταση ΜΒ ＝ <Frac num="3" den="4" /> － <Frac num="2" den="4" /> ＝ <Frac num="1" den="4" /> ＝ <Frac num="3" den="12" />.</div>
            <div>• ΜΧ ＝ <Frac num="1" den="3" /> του <Frac num="3" den="12" /> ＝ <Frac num="1" den="12" />.</div>
            <div className="text-emerald-700 font-bold text-base">Χ ＝ <Frac num="6" den="12" /> ＋ <Frac num="1" den="12" /> ＝ <Frac num="7" den="12" /></div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 3 (Σχήμα ΚΑΙ στην εκφώνηση ΚΑΙ στην επεξήγηση)
    // =========================================================
    {
      id: 3,
      group: groupA,
      prompt: isEn ? (
        <div className="space-y-3">
          <p>
            Students built the gate shape shown below using 10 equal-sized square cardboards. If the total area of the entire shape is 160 sq. cm., what is the outer perimeter of the shape?
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 420 185" className="w-full h-auto max-w-[360px] mx-auto block select-none font-sans" role="img" aria-label="Gate made of 10 equal squares: 4 on top row, 3 on left pillar, 3 on right pillar">
              {[
                // Πάνω δοκάρι (4 τετράγωνα)
                [0, 0], [1, 0], [2, 0], [3, 0],
                // Αριστερή κολόνα (3 τετράγωνα)
                [0, 1], [0, 2], [0, 3],
                // Δεξιά κολόνα (3 τετράγωνα)
                [3, 1], [3, 2], [3, 3]
              ].map(([c, r], idx) => (
                <rect
                  key={idx}
                  x={130 + c * 36}
                  y={16 + r * 36}
                  width="36"
                  height="36"
                  fill="#dbeafe"
                  stroke="#1d4ed8"
                  strokeWidth="2"
                />
              ))}
              <text x="202" y="176" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">
                10 Equal Squares (Total Area ＝ 160 sq. cm.)
              </text>
            </svg>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p>
            Οι μαθητές κατασκεύασαν το διπλανό σχήμα πύλης χρησιμοποιώντας 10 τετράγωνα χαρτόνια ίσου μεγέθους. Αν το συνολικό εμβαδόν όλου του σχήματος είναι 160 τ.εκ., πόση είναι η εξωτερική περίμετρος του σχήματος;
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 420 185" className="w-full h-auto max-w-[360px] mx-auto block select-none font-sans" role="img" aria-label="Σχήμα πύλης από 10 ίσα τετράγωνα: 4 πάνω, 3 αριστερά και 3 δεξιά">
              {[
                [0, 0], [1, 0], [2, 0], [3, 0],
                [0, 1], [0, 2], [0, 3],
                [3, 1], [3, 2], [3, 3]
              ].map(([c, r], idx) => (
                <rect
                  key={idx}
                  x={130 + c * 36}
                  y={16 + r * 36}
                  width="36"
                  height="36"
                  fill="#dbeafe"
                  stroke="#1d4ed8"
                  strokeWidth="2"
                />
              ))}
              <text x="202" y="176" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">
                10 Ίσα Τετράγωνα (Εμβαδόν ＝ 160 τ.εκ.)
              </text>
            </svg>
          </div>
        </div>
      ),
      options: isEn
        ? ['64 cm', '72 cm', '80 cm', '88 cm']
        : ['64 εκ.', '72 εκ.', '80 εκ.', '88 εκ.'],
      correct: isEn ? '88 cm' : '88 εκ.',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 560 185" className="w-full h-auto max-w-[520px] mx-auto block select-none font-sans" role="img" aria-label="Perimeter count around the 10-square gate: 22 unit sides times 4 cm = 88 cm">
              {[
                [0, 0], [1, 0], [2, 0], [3, 0],
                [0, 1], [0, 2], [0, 3],
                [3, 1], [3, 2], [3, 3]
              ].map(([c, r], idx) => (
                <rect
                  key={idx}
                  x={55 + c * 34}
                  y={22 + r * 34}
                  width="34"
                  height="34"
                  fill="#dcfce7"
                  stroke="#86efac"
                  strokeWidth="1.2"
                />
              ))}
              {/* Έντονο εξωτερικό περίγραμμα 22 πλευρών */}
              <polygon
                points="55,22 191,22 191,158 157,158 157,56 89,56 89,158 55,158"
                fill="none"
                stroke="#dc2626"
                strokeWidth="3"
              />
              <rect x="235" y="24" width="295" height="132" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
              <text x="382.5" y="50" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">1 square ＝ 160 : 10 ＝ 16 sq. cm.</text>
              <text x="382.5" y="75" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">Side length ＝ 4 cm</text>
              <text x="382.5" y="100" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#dc2626">Outer edges: 4＋4＋1＋3＋2＋3＋1＋4 ＝ 22</text>
              <text x="382.5" y="132" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">Perimeter ＝ 22 × 4 ＝ 88 cm ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Area of 1 square: 160 : 10 ＝ <strong>16 sq. cm.</strong> ➔ side length ＝ <strong>4 cm</strong>.</div>
            <div>• Counting outer unit edges: top (4) ＋ left (4) ＋ right (4) ＋ inner gate (3 ＋ 2 ＋ 3) ＋ two feet (1 ＋ 1) ＝ <strong>22 edges</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Outer perimeter: 22 · 4 ＝ 88 cm</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 560 185" className="w-full h-auto max-w-[520px] mx-auto block select-none font-sans" role="img" aria-label="Καταμέτρηση εξωτερικής περιμέτρου πύλης: 22 πλευρές των 4 εκ. = 88 εκ.">
              {[
                [0, 0], [1, 0], [2, 0], [3, 0],
                [0, 1], [0, 2], [0, 3],
                [3, 1], [3, 2], [3, 3]
              ].map(([c, r], idx) => (
                <rect
                  key={idx}
                  x={55 + c * 34}
                  y={22 + r * 34}
                  width="34"
                  height="34"
                  fill="#dcfce7"
                  stroke="#86efac"
                  strokeWidth="1.2"
                />
              ))}
              <polygon
                points="55,22 191,22 191,158 157,158 157,56 89,56 89,158 55,158"
                fill="none"
                stroke="#dc2626"
                strokeWidth="3"
              />
              <rect x="235" y="24" width="295" height="132" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
              <text x="382.5" y="50" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">1 τετράγωνο ＝ 160 : 10 ＝ 16 τ.εκ.</text>
              <text x="382.5" y="75" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">Πλευρά τετραγώνου ＝ 4 εκ.</text>
              <text x="382.5" y="100" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#dc2626">Εξωτ. πλευρές: 4＋4＋1＋3＋2＋3＋1＋4 ＝ 22</text>
              <text x="382.5" y="132" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">Περίμετρος ＝ 22 × 4 ＝ 88 εκ. ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Εμβαδόν 1 τετραγώνου: 160 : 10 ＝ <strong>16 τ.εκ.</strong> ➔ πλευρά ＝ <strong>4 εκ.</strong></div>
            <div>• Εξωτερικές πλευρές τετραγώνων: πάνω (4) ＋ αριστερά (4) ＋ δεξιά (4) ＋ εσωτερικό άνοιγμα (3 ＋ 2 ＋ 3) ＋ κάτω βάσεις (1 ＋ 1) ＝ <strong>22 πλευρές</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Εξωτερική περίμετρος: 22 · 4 ＝ 88 εκ.</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 4
    // =========================================================
    {
      id: 4,
      group: groupA,
      prompt: isEn
        ? 'A warehouse has 500 kg of fruit. 40% are apples, 35% are oranges, and the rest are pears. If 50% of the apples and 20% of the oranges are sold, how many kilograms of fruit remain in total in the warehouse?'
        : 'Μια αποθήκη διαθέτει 500 κιλά φρούτα. Το 40% είναι μήλα, το 35% είναι πορτοκάλια και τα υπόλοιπα είναι αχλάδια. Αν πουληθεί το 50% της ποσότητας των μήλων και το 20% της ποσότητας των πορτοκαλιών, πόσα κιλά φρούτα απομένουν συνολικά στην αποθήκη;',
      options: ['325 kg', '350 kg', '365 kg', '380 kg'],
      correct: '365 kg',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 140" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Fruit inventory remaining: 100 kg apples + 140 kg oranges + 125 kg pears = 365 kg">
              <rect x="20" y="15" width="175" height="68" rx="10" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" />
              <text x="107.5" y="36" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#991b1b">Apples: 40% ＝ 200 kg</text>
              <text x="107.5" y="54" fontSize="11" textAnchor="middle" fill="#b91c1c">Sold 50% (100 kg)</text>
              <text x="107.5" y="73" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Left: 100 kg</text>

              <rect x="212" y="15" width="175" height="68" rx="10" fill="#ffedd5" stroke="#ea580c" strokeWidth="2" />
              <text x="299.5" y="36" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#9a3412">Oranges: 35% ＝ 175 kg</text>
              <text x="299.5" y="54" fontSize="11" textAnchor="middle" fill="#c2410c">Sold 20% (35 kg)</text>
              <text x="299.5" y="73" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Left: 140 kg</text>

              <rect x="405" y="15" width="175" height="68" rx="10" fill="#fef9c3" stroke="#ca8a04" strokeWidth="2" />
              <text x="492.5" y="36" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#854d0e">Pears: 25% ＝ 125 kg</text>
              <text x="492.5" y="54" fontSize="11" textAnchor="middle" fill="#a16207">Sold 0% (0 kg)</text>
              <text x="492.5" y="73" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Left: 125 kg</text>

              <rect x="130" y="96" width="340" height="32" rx="9" fill="#15803d" />
              <text x="300" y="117" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Remaining: 100 ＋ 140 ＋ 125 ＝ 365 kg</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Initial: Apples 40% · 500 ＝ <strong>200 kg</strong>, Oranges 35% · 500 ＝ <strong>175 kg</strong>, Pears 25% · 500 ＝ <strong>125 kg</strong>.</div>
            <div>• Sold: 50% of 200 ＝ <strong>100 kg</strong> apples, 20% of 175 ＝ <strong>35 kg</strong> oranges (Total sold: 135 kg).</div>
            <div className="text-emerald-700 font-bold text-base">Remaining: 500 － 135 ＝ 365 kg</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 140" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Υπόλοιπο φρούτων: 100 κιλά μήλα + 140 κιλά πορτοκάλια + 125 κιλά αχλάδια = 365 κιλά">
              <rect x="20" y="15" width="175" height="68" rx="10" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" />
              <text x="107.5" y="36" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#991b1b">Μήλα: 40% ＝ 200 kg</text>
              <text x="107.5" y="54" fontSize="11" textAnchor="middle" fill="#b91c1c">Πωλήθηκαν 50% (100 kg)</text>
              <text x="107.5" y="73" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Μένουν: 100 kg</text>

              <rect x="212" y="15" width="175" height="68" rx="10" fill="#ffedd5" stroke="#ea580c" strokeWidth="2" />
              <text x="299.5" y="36" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#9a3412">Πορτοκάλια: 35% ＝ 175 kg</text>
              <text x="299.5" y="54" fontSize="11" textAnchor="middle" fill="#c2410c">Πωλήθηκαν 20% (35 kg)</text>
              <text x="299.5" y="73" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Μένουν: 140 kg</text>

              <rect x="405" y="15" width="175" height="68" rx="10" fill="#fef9c3" stroke="#ca8a04" strokeWidth="2" />
              <text x="492.5" y="36" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#854d0e">Αχλάδια: 25% ＝ 125 kg</text>
              <text x="492.5" y="54" fontSize="11" textAnchor="middle" fill="#a16207">Πωλήθηκαν 0% (0 kg)</text>
              <text x="492.5" y="73" fontSize="13" fontWeight="black" textAnchor="middle" fill="#15803d">Μένουν: 125 kg</text>

              <rect x="130" y="96" width="340" height="32" rx="9" fill="#15803d" />
              <text x="300" y="117" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Υπόλοιπο: 100 ＋ 140 ＋ 125 ＝ 365 kg</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Αρχικά: Μήλα 40% · 500 ＝ <strong>200 kg</strong>, Πορτοκάλια 35% · 500 ＝ <strong>175 kg</strong>, Αχλάδια 25% · 500 ＝ <strong>125 kg</strong>.</div>
            <div>• Πωλήθηκαν: 50% των 200 ＝ <strong>100 kg</strong> μήλα, 20% των 175 ＝ <strong>35 kg</strong> πορτοκάλια (Σύνολο: 135 kg).</div>
            <div className="text-emerald-700 font-bold text-base">Απομένουν: 500 － 135 ＝ 365 kg</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 5 (Σχήμα ΚΑΙ στην εκφώνηση ΚΑΙ στην επεξήγηση)
    // =========================================================
    {
      id: 5,
      group: groupA,
      prompt: isEn ? (
        <div className="space-y-3">
          <p>
            On the balanced scale below, the left pan holds 2 identical boxes X and 4 weights of 20 g each. The right pan holds 1 box X and a 150 g weight. How much do the two boxes X weigh together?
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 600 165" className="w-full h-auto max-w-[540px] mx-auto block select-none font-sans" role="img" aria-label="Balanced scale with 2 boxes X and four 20g weights on left pan, 1 box X and 150g on right pan">
              <rect x="245" y="142" width="110" height="12" rx="4" fill="#334155" />
              <polygon points="300,68 286,142 314,142" fill="#475569" />
              <circle cx="300" cy="68" r="7" fill="#0f172a" />
              <line x1="145" y1="68" x2="455" y2="68" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />

              {/* Αριστερός δίσκος */}
              <line x1="145" y1="68" x2="145" y2="92" stroke="#64748b" strokeWidth="2.5" />
              <rect x="55" y="92" width="180" height="10" rx="5" fill="#1e293b" />
              <rect x="65" y="64" width="32" height="28" rx="4" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="1.5" />
              <text x="81" y="83" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">X</text>
              <rect x="103" y="64" width="32" height="28" rx="4" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="1.5" />
              <text x="119" y="83" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">X</text>
              <rect x="142" y="72" width="40" height="20" rx="3" fill="#cbd5e1" stroke="#334155" strokeWidth="1.2" />
              <text x="162" y="86" fontSize="9.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">2×20g</text>
              <rect x="186" y="72" width="40" height="20" rx="3" fill="#cbd5e1" stroke="#334155" strokeWidth="1.2" />
              <text x="206" y="86" fontSize="9.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">2×20g</text>
              <text x="145" y="122" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#334155">2X ＋ 4 × 20 g</text>

              {/* Δεξιός δίσκος */}
              <line x1="455" y1="68" x2="455" y2="92" stroke="#64748b" strokeWidth="2.5" />
              <rect x="365" y="92" width="180" height="10" rx="5" fill="#1e293b" />
              <rect x="395" y="64" width="34" height="28" rx="4" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="1.5" />
              <text x="412" y="83" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">X</text>
              <rect x="440" y="60" width="76" height="32" rx="5" fill="#94a3b8" stroke="#1e293b" strokeWidth="1.5" />
              <text x="478" y="81" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">150g</text>
              <text x="455" y="122" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#334155">1X ＋ 150 g</text>
            </svg>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p>
            Στη διπλανή ζυγαριά που ισορροπεί, στον αριστερό δίσκο υπάρχουν 2 πανομοιότυπα κουτιά Χ και 4 σταθμά των 20 γραμμαρίων το καθένα. Στον δεξιό δίσκο υπάρχει 1 κουτί Χ και ένα σταθμό των 150 γραμμαρίων. Πόσο ζυγίζουν συνολικά τα δύο κουτιά Χ μαζί;
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 600 165" className="w-full h-auto max-w-[540px] mx-auto block select-none font-sans" role="img" aria-label="Ζυγαριά που ισορροπεί με 2 κουτιά Χ και 4 σταθμά 20g αριστερά και 1 κουτί Χ και 150g δεξιά">
              <rect x="245" y="142" width="110" height="12" rx="4" fill="#334155" />
              <polygon points="300,68 286,142 314,142" fill="#475569" />
              <circle cx="300" cy="68" r="7" fill="#0f172a" />
              <line x1="145" y1="68" x2="455" y2="68" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />

              <line x1="145" y1="68" x2="145" y2="92" stroke="#64748b" strokeWidth="2.5" />
              <rect x="55" y="92" width="180" height="10" rx="5" fill="#1e293b" />
              <rect x="65" y="64" width="32" height="28" rx="4" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="1.5" />
              <text x="81" y="83" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Χ</text>
              <rect x="103" y="64" width="32" height="28" rx="4" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="1.5" />
              <text x="119" y="83" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Χ</text>
              <rect x="142" y="72" width="40" height="20" rx="3" fill="#cbd5e1" stroke="#334155" strokeWidth="1.2" />
              <text x="162" y="86" fontSize="9.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">2×20g</text>
              <rect x="186" y="72" width="40" height="20" rx="3" fill="#cbd5e1" stroke="#334155" strokeWidth="1.2" />
              <text x="206" y="86" fontSize="9.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">2×20g</text>
              <text x="145" y="122" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#334155">2Χ ＋ 4 × 20 g</text>

              <line x1="455" y1="68" x2="455" y2="92" stroke="#64748b" strokeWidth="2.5" />
              <rect x="365" y="92" width="180" height="10" rx="5" fill="#1e293b" />
              <rect x="395" y="64" width="34" height="28" rx="4" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="1.5" />
              <text x="412" y="83" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Χ</text>
              <rect x="440" y="60" width="76" height="32" rx="5" fill="#94a3b8" stroke="#1e293b" strokeWidth="1.5" />
              <text x="478" y="81" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">150g</text>
              <text x="455" y="122" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#334155">1Χ ＋ 150 g</text>
            </svg>
          </div>
        </div>
      ),
      options: ['70 g', '90 g', '140 g', '150 g'],
      correct: '140 g',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Equation solution: X = 70g, so 2X = 140g">
              <rect x="25" y="15" width="255" height="55" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="152.5" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">1. Remove 1 box X</text>
              <text x="152.5" y="57" fontSize="13" fontWeight="black" textAnchor="middle" fill="#1d4ed8">X ＋ 80 g ＝ 150 g</text>

              <rect x="320" y="15" width="255" height="55" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="447.5" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#92400e">2. One box X</text>
              <text x="447.5" y="57" fontSize="13" fontWeight="black" textAnchor="middle" fill="#b45309">X ＝ 150 － 80 ＝ 70 g</text>

              <rect x="135" y="84" width="330" height="34" rx="10" fill="#15803d" />
              <text x="300" y="106" fontSize="14" fontWeight="black" textAnchor="middle" fill="#ffffff">Two boxes together: 2X ＝ 2 × 70 ＝ 140 g ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Left pan: 2X ＋ 4 · 20 ＝ 2X ＋ 80 g; Right pan: X ＋ 150 g.</div>
            <div>• Remove 1 box X from both sides: X ＋ 80 ＝ 150 ➔ X ＝ <strong>70 g</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Both boxes together: 2X ＝ 2 · 70 ＝ 140 g</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Λύση εξίσωσης ζυγαριάς: Χ = 70g, άρα 2Χ = 140g">
              <rect x="25" y="15" width="255" height="55" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="152.5" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">1. Αφαιρούμε 1 κουτί Χ</text>
              <text x="152.5" y="57" fontSize="13" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Χ ＋ 80 g ＝ 150 g</text>

              <rect x="320" y="15" width="255" height="55" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="447.5" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#92400e">2. Βάρος ενός κουτιού Χ</text>
              <text x="447.5" y="57" fontSize="13" fontWeight="black" textAnchor="middle" fill="#b45309">Χ ＝ 150 － 80 ＝ 70 g</text>

              <rect x="135" y="84" width="330" height="34" rx="10" fill="#15803d" />
              <text x="300" y="106" fontSize="14" fontWeight="black" textAnchor="middle" fill="#ffffff">Δύο κουτιά μαζί: 2Χ ＝ 2 × 70 ＝ 140 g ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Αριστερός δίσκος: 2Χ ＋ 4 · 20 ＝ 2Χ ＋ 80 g· Δεξιός δίσκος: Χ ＋ 150 g.</div>
            <div>• Αφαιρούμε 1 κουτί Χ και από τις δύο πλευρές: Χ ＋ 80 ＝ 150 ➔ Χ ＝ <strong>70 g</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Τα δύο κουτιά μαζί ζυγίζουν: 2Χ ＝ 2 · 70 ＝ 140 g</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 6
    // =========================================================
    {
      id: 6,
      group: groupA,
      prompt: isEn
        ? 'The four-digit natural number 2A3B is divisible by both 4 and 9. If B is the largest possible even digit, what is the value of digit A?'
        : 'Ο τετραψήφιος φυσικός αριθμός 2Α3Β διαιρείται ταυτόχρονα με το 4 και με το 9. Αν το Β είναι το μεγαλύτερο δυνατό άρτιο ψηφίο, ποια είναι η τιμή του ψηφίου Α;',
      options: ['2', '5', '7', '9'],
      correct: '7',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Four-digit number 2736 divisible by 4 and 9 with B = 6 and A = 7">
              {[
                { d: '2', sub: 'Thousands' },
                { d: 'A ＝ 7', sub: 'Hundreds ⭐', target: true },
                { d: '3', sub: 'Tens' },
                { d: 'B ＝ 6', sub: '36 : 4 ✓', fixed: true }
              ].map((b, i) => (
                <g key={i} transform={`translate(${40 + i * 135}, 12)`}>
                  <rect x="0" y="0" width="115" height="68" rx="12" fill={b.target ? '#dcfce7' : b.fixed ? '#eff6ff' : '#f8fafc'} stroke={b.target ? '#16a34a' : b.fixed ? '#3b82f6' : '#cbd5e1'} strokeWidth="2.2" />
                  <text x="57.5" y="38" fontSize="20" fontWeight="black" textAnchor="middle" fill={b.target ? '#15803d' : b.fixed ? '#1d4ed8' : '#0f172a'} fontFamily="monospace">{b.d}</text>
                  <text x="57.5" y="57" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#475569">{b.sub}</text>
                </g>
              ))}
              <rect x="75" y="92" width="450" height="32" rx="9" fill="#0f172a" />
              <text x="300" y="113" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#ffffff">Sum of digits: 2 ＋ A ＋ 3 ＋ 6 ＝ 11 ＋ A ＝ 18 ➔ A ＝ 7</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• <strong>Divisibility by 4:</strong> Last two digits 3B must be divisible by 4 ➔ 32 or 36. Largest even digit is <strong>B ＝ 6</strong> (36 : 4 ＝ 9).</div>
            <div>• <strong>Divisibility by 9:</strong> Digit sum 2 ＋ A ＋ 3 ＋ 6 ＝ 11 ＋ A must be a multiple of 9 (18) ➔ <strong className="text-emerald-700 text-base">A ＝ 7</strong>.</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Τετραψήφιος αριθμός 2736 διαιρείται με 4 και 9 με Β = 6 και Α = 7">
              {[
                { d: '2', sub: 'Χιλιάδες' },
                { d: 'Α ＝ 7', sub: 'Εκατοντάδες ⭐', target: true },
                { d: '3', sub: 'Δεκάδες' },
                { d: 'Β ＝ 6', sub: '36 : 4 ✓', fixed: true }
              ].map((b, i) => (
                <g key={i} transform={`translate(${40 + i * 135}, 12)`}>
                  <rect x="0" y="0" width="115" height="68" rx="12" fill={b.target ? '#dcfce7' : b.fixed ? '#eff6ff' : '#f8fafc'} stroke={b.target ? '#16a34a' : b.fixed ? '#3b82f6' : '#cbd5e1'} strokeWidth="2.2" />
                  <text x="57.5" y="38" fontSize="20" fontWeight="black" textAnchor="middle" fill={b.target ? '#15803d' : b.fixed ? '#1d4ed8' : '#0f172a'} fontFamily="monospace">{b.d}</text>
                  <text x="57.5" y="57" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#475569">{b.sub}</text>
                </g>
              ))}
              <rect x="75" y="92" width="450" height="32" rx="9" fill="#0f172a" />
              <text x="300" y="113" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#ffffff">Άθροισμα ψηφίων: 2 ＋ Α ＋ 3 ＋ 6 ＝ 11 ＋ Α ＝ 18 ➔ Α ＝ 7</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• <strong>Κριτήριο του 4:</strong> Ο διψήφιος αριθμός 3Β διαιρείται με το 4 ➔ 32 ή 36. Το μεγαλύτερο δυνατό άρτιο ψηφίο είναι το <strong>Β ＝ 6</strong> (36 : 4 ＝ 9).</div>
            <div>• <strong>Κριτήριο του 9:</strong> Άθροισμα ψηφίων 2 ＋ Α ＋ 3 ＋ 6 ＝ 11 ＋ Α ＝ 18 ➔ <strong className="text-emerald-700 text-base">Α ＝ 7</strong>.</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 7 (Σχήμα ΚΑΙ στην εκφώνηση ΚΑΙ στην επεξήγηση)
    // =========================================================
    {
      id: 7,
      group: groupA,
      prompt: isEn ? (
        <div className="space-y-3">
          <p>
            The bar chart below shows the number of visitors to a museum per hour from 9:00 a.m. to 1:00 p.m. What is the percentage increase (%) in the number of visitors from 10:00 a.m. to 11:00 a.m.?
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 540 205" className="w-full h-auto max-w-[480px] mx-auto block select-none font-sans" role="img" aria-label="Bar chart of museum visitors per hour: 9:00 = 200, 10:00 = 300, 11:00 = 450, 12:00 = 800, 13:00 = 600">
              <text x="270" y="20" fontSize="13" fontWeight="black" textAnchor="middle" fill="#0f172a">Museum Visitors per Hour</text>
              {[0, 200, 400, 600, 800].map((val, idx) => {
                const y = 165 - (val / 800) * 125;
                return (
                  <g key={idx}>
                    <line x1="75" y1={y} x2="495" y2={y} stroke="#e2e8f0" strokeWidth="1.2" />
                    <text x="65" y={y + 4} fontSize="10.5" fontWeight="bold" textAnchor="end" fill="#64748b">{val}</text>
                  </g>
                );
              })}
              {[
                { time: '9:00', val: 200, color: '#94a3b8' },
                { time: '10:00', val: 300, color: '#3b82f6' },
                { time: '11:00', val: 450, color: '#16a34a' },
                { time: '12:00', val: 800, color: '#94a3b8' },
                { time: '13:00', val: 600, color: '#94a3b8' }
              ].map((b, i) => {
                const h = (b.val / 800) * 125;
                const y = 165 - h;
                const x = 98 + i * 80;
                return (
                  <g key={i}>
                    <rect x={x} y={y} width="46" height={h} rx="5" fill={b.color} />
                    <text x={x + 23} y={y - 5} fontSize="11" fontWeight="black" textAnchor="middle" fill="#0f172a">{b.val}</text>
                    <text x={x + 23} y="184" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#334155">{b.time}</text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p>
            Στο διπλανό ραβδόγραμμα παρουσιάζεται ο αριθμός των επισκεπτών ενός μουσείου ανά ώρα από τις 9:00 π.μ. έως τις 13:00 μ.μ. Ποιο είναι το ποσοστό αύξησης (%) του αριθμού των επισκεπτών από τις 10:00 π.μ. στις 11:00 π.μ.;
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 540 205" className="w-full h-auto max-w-[480px] mx-auto block select-none font-sans" role="img" aria-label="Ραβδόγραμμα επισκεπτών μουσείου ανά ώρα: 9:00 = 200, 10:00 = 300, 11:00 = 450, 12:00 = 800, 13:00 = 600">
              <text x="270" y="20" fontSize="13" fontWeight="black" textAnchor="middle" fill="#0f172a">Επισκέπτες Μουσείου ανά Ώρα</text>
              {[0, 200, 400, 600, 800].map((val, idx) => {
                const y = 165 - (val / 800) * 125;
                return (
                  <g key={idx}>
                    <line x1="75" y1={y} x2="495" y2={y} stroke="#e2e8f0" strokeWidth="1.2" />
                    <text x="65" y={y + 4} fontSize="10.5" fontWeight="bold" textAnchor="end" fill="#64748b">{val}</text>
                  </g>
                );
              })}
              {[
                { time: '9:00', val: 200, color: '#94a3b8' },
                { time: '10:00', val: 300, color: '#3b82f6' },
                { time: '11:00', val: 450, color: '#16a34a' },
                { time: '12:00', val: 800, color: '#94a3b8' },
                { time: '13:00', val: 600, color: '#94a3b8' }
              ].map((b, i) => {
                const h = (b.val / 800) * 125;
                const y = 165 - h;
                const x = 98 + i * 80;
                return (
                  <g key={i}>
                    <rect x={x} y={y} width="46" height={h} rx="5" fill={b.color} />
                    <text x={x + 23} y={y - 5} fontSize="11" fontWeight="black" textAnchor="middle" fill="#0f172a">{b.val}</text>
                    <text x={x + 23} y="184" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#334155">{b.time}</text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      ),
      options: isEn
        ? ['25%', '33.3%', '50%', '66.7%']
        : ['25%', '33,3%', '50%', '66,7%'],
      correct: '50%',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Percentage increase from 300 to 450 is +150 out of 300 = 50%">
              <rect x="25" y="15" width="170" height="55" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="110" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">10:00 a.m. (Base)</text>
              <text x="110" y="57" fontSize="14" fontWeight="black" textAnchor="middle" fill="#1d4ed8">300 visitors</text>

              <rect x="215" y="15" width="170" height="55" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="300" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#92400e">11:00 a.m. (New)</text>
              <text x="300" y="57" fontSize="14" fontWeight="black" textAnchor="middle" fill="#b45309">450 (＋150)</text>

              <rect x="405" y="15" width="170" height="55" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
              <text x="490" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Increase %</text>
              <text x="490" y="57" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">150 / 300 ＝ 50%</text>

              <text x="300" y="96" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">150 is exactly half (50%) of the initial 300 visitors</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Increase in visitors: 450 － 300 ＝ <strong>150 visitors</strong>.</div>
            <div>• Percentage increase: <Frac num="150" den="300" /> ＝ <Frac num="1" den="2" /> ＝ <strong className="text-emerald-700 text-base">50%</strong>.</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Ποσοστό αύξησης από 300 σε 450: +150 στους 300 = 50%">
              <rect x="25" y="15" width="170" height="55" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="110" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">10:00 π.μ. (Αρχικό)</text>
              <text x="110" y="57" fontSize="14" fontWeight="black" textAnchor="middle" fill="#1d4ed8">300 επισκέπτες</text>

              <rect x="215" y="15" width="170" height="55" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="300" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#92400e">11:00 π.μ. (Νέο)</text>
              <text x="300" y="57" fontSize="14" fontWeight="black" textAnchor="middle" fill="#b45309">450 (＋150)</text>

              <rect x="405" y="15" width="170" height="55" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
              <text x="490" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Ποσοστό Αύξησης</text>
              <text x="490" y="57" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">150 / 300 ＝ 50%</text>

              <text x="300" y="96" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">Οι 150 είναι ακριβώς το μισό (50%) των 300 αρχικών επισκεπτών</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Αύξηση επισκεπτών: 450 － 300 ＝ <strong>150 επισκέπτες</strong>.</div>
            <div>• Ποσοστιαία αύξηση: <Frac num="150" den="300" /> ＝ <Frac num="1" den="2" /> ＝ <strong className="text-emerald-700 text-base">50%</strong>.</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 8
    // =========================================================
    {
      id: 8,
      group: groupA,
      prompt: isEn ? (
        <span>
          Petros is reading a 240-page book. On the first day, he reads <Frac num="1" den="4" /> of the book. On the second day, he reads <Frac num="2" den="3" /> of the remaining pages. How many pages are still left for him to finish the entire book?
        </span>
      ) : (
        <span>
          Ο Πέτρος διαβάζει ένα βιβλίο 240 σελίδων. Την πρώτη μέρα διαβάζει το <Frac num="1" den="4" /> του βιβλίου. Τη δεύτερη μέρα διαβάζει τα <Frac num="2" den="3" /> των υπόλοιπων σελίδων. Πόσες σελίδες του απομένουν ακόμα να διαβάσει για να τελειώσει ολόκληρο το βιβλίο;
        </span>
      ),
      options: ['40', '60', '80', '100'],
      correct: '60',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 115" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="240-page bar split into 4 quarters of 60 pages: Day 1 = 60, Day 2 = 120, Remaining = 60">
              {[
                { label: 'Day 1 (60)', fill: '#93c5fd', stroke: '#1d4ed8', text: '#1e3a8a' },
                { label: 'Day 2 (60)', fill: '#fde68a', stroke: '#d97706', text: '#92400e' },
                { label: 'Day 2 (60)', fill: '#fde68a', stroke: '#d97706', text: '#92400e' },
                { label: 'Left: 60 ⭐', fill: '#86efac', stroke: '#15803d', text: '#14532d' }
              ].map((seg, i) => (
                <g key={i} transform={`translate(${40 + i * 130}, 16)`}>
                  <rect x="0" y="0" width="126" height="48" rx="8" fill={seg.fill} stroke={seg.stroke} strokeWidth="2" />
                  <text x="63" y="29" fontSize="12.5" fontWeight="black" textAnchor="middle" fill={seg.text}>{seg.label}</text>
                </g>
              ))}
              <text x="300" y="92" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                Each quarter ＝ 240 : 4 ＝ 60 pages ➔ 1 quarter (60 pages) remains
              </text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Day 1: <Frac num="1" den="4" /> of 240 ＝ <strong>60 pages</strong> ➔ Remaining ＝ 240 － 60 ＝ <strong>180 pages</strong>.</div>
            <div>• Day 2: <Frac num="2" den="3" /> of 180 ＝ <strong>120 pages</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Remaining pages: 180 － 120 ＝ 60 pages</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 115" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Ραβδόγραμμα 240 σελίδων χωρισμένο σε 4 τέταρτα των 60 σελίδων: 1η μέρα 60, 2η μέρα 120, υπόλοιπο 60">
              {[
                { label: '1η μέρα (60)', fill: '#93c5fd', stroke: '#1d4ed8', text: '#1e3a8a' },
                { label: '2η μέρα (60)', fill: '#fde68a', stroke: '#d97706', text: '#92400e' },
                { label: '2η μέρα (60)', fill: '#fde68a', stroke: '#d97706', text: '#92400e' },
                { label: 'Υπόλοιπο: 60 ⭐', fill: '#86efac', stroke: '#15803d', text: '#14532d' }
              ].map((seg, i) => (
                <g key={i} transform={`translate(${40 + i * 130}, 16)`}>
                  <rect x="0" y="0" width="126" height="48" rx="8" fill={seg.fill} stroke={seg.stroke} strokeWidth="2" />
                  <text x="63" y="29" fontSize="12" fontWeight="black" textAnchor="middle" fill={seg.text}>{seg.label}</text>
                </g>
              ))}
              <text x="300" y="92" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">
                Κάθε τέταρτο ＝ 240 : 4 ＝ 60 σελίδες ➔ Απομένει 1 τέταρτο (60 σελίδες)
              </text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• 1η μέρα: <Frac num="1" den="4" /> των 240 ＝ <strong>60 σελίδες</strong> ➔ Υπόλοιπο ＝ 240 － 60 ＝ <strong>180 σελίδες</strong>.</div>
            <div>• 2η μέρα: <Frac num="2" den="3" /> των 180 ＝ <strong>120 σελίδες</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Απομένουν: 180 － 120 ＝ 60 σελίδες</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 9 (Σχήμα ΚΑΙ στην εκφώνηση ΚΑΙ στην επεξήγηση)
    // =========================================================
    {
      id: 9,
      group: groupA,
      prompt: isEn ? (
        <div className="space-y-3">
          <p>
            The diagram below shows the first three steps of a pattern made of rectangular arrangements of cubes: Step 1 (1×2 ＝ 2 cubes), Step 2 (2×3 ＝ 6 cubes), Step 3 (3×4 ＝ 12 cubes), and so on. How many cubes will be needed to build the 10th step?
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 540 155" className="w-full h-auto max-w-[480px] mx-auto block select-none font-sans" role="img" aria-label="Cube pattern steps: Step 1 (1x2 = 2), Step 2 (2x3 = 6), Step 3 (3x4 = 12)">
              {/* Βήμα 1: 1x2 */}
              {[0, 1].map((c) => (
                <rect key={`s1-${c}`} x={65 + c * 28} y={88} width="26" height="26" rx="4" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="1.8" />
              ))}
              <text x="93" y="136" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Step 1 (1×2 ＝ 2)</text>

              {/* Βήμα 2: 2x3 */}
              {[0, 1].map((r) =>
                [0, 1, 2].map((c) => (
                  <rect key={`s2-${r}-${c}`} x={205 + c * 28} y={60 + r * 28} width="26" height="26" rx="4" fill="#fde68a" stroke="#d97706" strokeWidth="1.8" />
                ))
              )}
              <text x="247" y="136" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Step 2 (2×3 ＝ 6)</text>

              {/* Βήμα 3: 3x4 */}
              {[0, 1, 2].map((r) =>
                [0, 1, 2, 3].map((c) => (
                  <rect key={`s3-${r}-${c}`} x={365 + c * 28} y={32 + r * 28} width="26" height="26" rx="4" fill="#bbf7d0" stroke="#15803d" strokeWidth="1.8" />
                ))
              )}
              <text x="421" y="136" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Step 3 (3×4 ＝ 12)</text>
            </svg>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p>
            Στο διπλανό σχήμα παρουσιάζονται τα τρία πρώτα βήματα ενός μοτίβου από ορθογώνιες διατάξεις κύβων: Βήμα 1 (1×2 ＝ 2 κύβοι), Βήμα 2 (2×3 ＝ 6 κύβοι), Βήμα 3 (3×4 ＝ 12 κύβοι) κ.ο.κ. Πόσοι κύβοι θα χρειαστούν για την κατασκευή του 10ου βήματος;
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 540 155" className="w-full h-auto max-w-[480px] mx-auto block select-none font-sans" role="img" aria-label="Μοτίβο κύβων: Βήμα 1 (1x2 = 2), Βήμα 2 (2x3 = 6), Βήμα 3 (3x4 = 12)">
              {[0, 1].map((c) => (
                <rect key={`s1-${c}`} x={65 + c * 28} y={88} width="26" height="26" rx="4" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="1.8" />
              ))}
              <text x="93" y="136" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Βήμα 1 (1×2 ＝ 2)</text>

              {[0, 1].map((r) =>
                [0, 1, 2].map((c) => (
                  <rect key={`s2-${r}-${c}`} x={205 + c * 28} y={60 + r * 28} width="26" height="26" rx="4" fill="#fde68a" stroke="#d97706" strokeWidth="1.8" />
                ))
              )}
              <text x="247" y="136" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Βήμα 2 (2×3 ＝ 6)</text>

              {[0, 1, 2].map((r) =>
                [0, 1, 2, 3].map((c) => (
                  <rect key={`s3-${r}-${c}`} x={365 + c * 28} y={32 + r * 28} width="26" height="26" rx="4" fill="#bbf7d0" stroke="#15803d" strokeWidth="1.8" />
                ))
              )}
              <text x="421" y="136" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Βήμα 3 (3×4 ＝ 12)</text>
            </svg>
          </div>
        </div>
      ),
      options: ['90', '100', '110', '120'],
      correct: '110',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 125" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Pattern rule: Step n has n rows by (n+1) columns, so Step 10 has 10 x 11 = 110 cubes">
              <rect x="25" y="16" width="250" height="56" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="150" y="39" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">General Rule for Step n</text>
              <text x="150" y="59" fontSize="14" fontWeight="black" textAnchor="middle" fill="#1d4ed8">n × (n ＋ 1) cubes</text>

              <rect x="315" y="16" width="260" height="56" rx="12" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.2" />
              <text x="445" y="39" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">For n ＝ 10 (10th Step)</text>
              <text x="445" y="59" fontSize="15" fontWeight="black" textAnchor="middle" fill="#15803d">10 × 11 ＝ 110 cubes ⭐</text>

              <text x="300" y="102" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">Step 1: 1×2＝2 • Step 2: 2×3＝6 • Step 3: 3×4＝12 • ... • Step 10: 10×11＝110</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• At step <strong>n</strong>, the rectangle has <strong>n</strong> rows and <strong>n ＋ 1</strong> columns.</div>
            <div className="text-emerald-700 font-bold text-base">10th step (n ＝ 10): 10 · 11 ＝ 110 cubes</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 125" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Κανόνας μοτίβου: Βήμα ν έχει ν x (ν+1) κύβους, άρα Βήμα 10 = 10 x 11 = 110">
              <rect x="25" y="16" width="250" height="56" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="150" y="39" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Γενικός Κανόνας Βήματος ν</text>
              <text x="150" y="59" fontSize="14" fontWeight="black" textAnchor="middle" fill="#1d4ed8">ν × (ν ＋ 1) κύβοι</text>

              <rect x="315" y="16" width="260" height="56" rx="12" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.2" />
              <text x="445" y="39" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Για ν ＝ 10 (10ο Βήμα)</text>
              <text x="445" y="59" fontSize="15" fontWeight="black" textAnchor="middle" fill="#15803d">10 × 11 ＝ 110 κύβοι ⭐</text>

              <text x="300" y="102" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">Βήμα 1: 1×2＝2 • Βήμα 2: 2×3＝6 • Βήμα 3: 3×4＝12 • ... • Βήμα 10: 10×11＝110</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Στο βήμα <strong>ν</strong>, το ορθογώνιο έχει <strong>ν</strong> γραμμές και <strong>ν ＋ 1</strong> στήλες.</div>
            <div className="text-emerald-700 font-bold text-base">10ο βήμα (ν ＝ 10): 10 · 11 ＝ 110 κύβοι</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 10
    // =========================================================
    {
      id: 10,
      group: groupA,
      prompt: isEn
        ? 'In a Euclidean division, the divisor is 14 and the quotient is 15. What is the difference between the maximum and minimum possible values of the dividend D?'
        : 'Σε μια Ευκλείδεια διαίρεση ο διαιρέτης είναι το 14 και το πηλίκο είναι το 15. Ποια είναι η διαφορά μεταξύ της μέγιστης και της ελάχιστης δυνατής τιμής που μπορεί να πάρει ο διαιρετέος Δ;',
      options: ['11', '13', '14', '15'],
      correct: '13',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 125" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Euclidean division D = 14 x 15 + r with r from 0 to 13, difference = 13">
              <rect x="25" y="15" width="250" height="56" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="150" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Minimum D (r ＝ 0)</text>
              <text x="150" y="58" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">14 × 15 ＋ 0 ＝ 210</text>

              <rect x="325" y="15" width="250" height="56" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="450" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#92400e">Maximum D (r ＝ 13)</text>
              <text x="450" y="58" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">14 × 15 ＋ 13 ＝ 223</text>

              <rect x="135" y="84" width="330" height="32" rx="9" fill="#15803d" />
              <text x="300" y="105" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Difference: 223 － 210 ＝ 13 ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• By Euclidean division: D ＝ 14 · 15 ＋ r, where 0 ≤ r ＜ 14.</div>
            <div>• Minimum dividend (r ＝ 0): <strong>210</strong>; Maximum dividend (r ＝ 13): <strong>223</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Difference: 223 － 210 ＝ 13</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 125" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Ευκλείδεια διαίρεση Δ = 14 x 15 + υ με υ από 0 έως 13, διαφορά = 13">
              <rect x="25" y="15" width="250" height="56" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="150" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Ελάχιστος Δ (υ ＝ 0)</text>
              <text x="150" y="58" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">14 × 15 ＋ 0 ＝ 210</text>

              <rect x="325" y="15" width="250" height="56" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="450" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#92400e">Μέγιστος Δ (υ ＝ 13)</text>
              <text x="450" y="58" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">14 × 15 ＋ 13 ＝ 223</text>

              <rect x="135" y="84" width="330" height="32" rx="9" fill="#15803d" />
              <text x="300" y="105" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Διαφορά: 223 － 210 ＝ 13 ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Στην Ευκλείδεια διαίρεση: Δ ＝ 14 · 15 ＋ υ, με 0 ≤ υ ＜ 14.</div>
            <div>• Ελάχιστος διαιρετέος (υ ＝ 0): <strong>210</strong>· Μέγιστος διαιρετέος (υ ＝ 13): <strong>223</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Διαφορά: 223 － 210 ＝ 13</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 11 (Σχήμα ΚΑΙ στην εκφώνηση ΚΑΙ στην επεξήγηση)
    // =========================================================
    {
      id: 11,
      group: groupB,
      prompt: isEn ? (
        <div className="space-y-3">
          <p>
            Two identical rectangles measuring 12 cm × 4 cm are placed perpendicular to each other so that they overlap symmetrically forming a cross. Their common overlap is a square of side 4 cm. What is the total area of the resulting shape?
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 360 210" className="w-full h-auto max-w-[320px] mx-auto block select-none font-sans" role="img" aria-label="Symmetric cross formed by two overlapping 12 cm by 4 cm rectangles with a 4x4 central square">
              <rect x="84" y="81" width="192" height="48" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
              <rect x="156" y="15" width="48" height="180" fill="#dbeafe" fillOpacity="0.8" stroke="#1d4ed8" strokeWidth="2" />
              <rect x="156" y="81" width="48" height="48" fill="#fde68a" stroke="#d97706" strokeWidth="2" />
              <text x="180" y="109" fontSize="11" fontWeight="black" textAnchor="middle" fill="#92400e">4×4</text>
              <text x="120" y="75" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">12 cm</text>
              <text x="296" y="109" fontSize="11.5" fontWeight="bold" fill="#0f172a">4 cm</text>
            </svg>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p>
            Δύο πανομοιότυπα ορθογώνια διαστάσεων 12 εκ. × 4 εκ. τοποθετούνται κάθετα μεταξύ τους ώστε να επικαλύπτονται συμμετρικά σχηματίζοντας σταυρό. Το κοινό τους μέρος είναι ένα τετράγωνο πλευράς 4 εκ. Ποιο είναι το συνολικό εμβαδόν του σχήματος που προκύπτει;
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 360 210" className="w-full h-auto max-w-[320px] mx-auto block select-none font-sans" role="img" aria-label="Συμμετρικός σταυρός από δύο ορθογώνια 12 εκ. επί 4 εκ. με κοινό τετράγωνο 4x4">
              <rect x="84" y="81" width="192" height="48" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
              <rect x="156" y="15" width="48" height="180" fill="#dbeafe" fillOpacity="0.8" stroke="#1d4ed8" strokeWidth="2" />
              <rect x="156" y="81" width="48" height="48" fill="#fde68a" stroke="#d97706" strokeWidth="2" />
              <text x="180" y="109" fontSize="11" fontWeight="black" textAnchor="middle" fill="#92400e">4×4</text>
              <text x="120" y="75" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">12 εκ.</text>
              <text x="296" y="109" fontSize="11.5" fontWeight="bold" fill="#0f172a">4 εκ.</text>
            </svg>
          </div>
        </div>
      ),
      options: isEn
        ? ['72 sq. cm.', '80 sq. cm.', '84 sq. cm.', '96 sq. cm.', '100 sq. cm.']
        : ['72 τ.εκ.', '80 τ.εκ.', '84 τ.εκ.', '96 τ.εκ.', '100 τ.εκ.'],
      correct: isEn ? '80 sq. cm.' : '80 τ.εκ.',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 125" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Area of cross: 48 + 48 - 16 = 80 sq. cm.">
              <rect x="20" y="15" width="175" height="56" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="107.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Two Rectangles</text>
              <text x="107.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">48 ＋ 48 ＝ 96 sq. cm.</text>

              <rect x="212" y="15" width="175" height="56" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="299.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Overlap Square (4×4)</text>
              <text x="299.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">－ 16 sq. cm.</text>

              <rect x="405" y="15" width="175" height="56" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.2" />
              <text x="492.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Cross Area</text>
              <text x="492.5" y="57" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">80 sq. cm. ⭐</text>

              <text x="300" y="102" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">Or 5 equal 4×4 squares (1 center ＋ 4 arms) ＝ 5 × 16 ＝ 80 sq. cm.</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Area of each rectangle: 12 · 4 ＝ <strong>48 sq. cm.</strong></div>
            <div>• Subtract the double-counted 4×4 overlap (<strong>16 sq. cm.</strong>):</div>
            <div className="text-emerald-700 font-bold text-base">Total area: 48 ＋ 48 － 16 ＝ 80 sq. cm.</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 125" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Εμβαδόν σταυρού: 48 + 48 - 16 = 80 τ.εκ.">
              <rect x="20" y="15" width="175" height="56" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="107.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Δύο Ορθογώνια</text>
              <text x="107.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">48 ＋ 48 ＝ 96 τ.εκ.</text>

              <rect x="212" y="15" width="175" height="56" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="299.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Επικάλυψη (4×4)</text>
              <text x="299.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">－ 16 τ.εκ.</text>

              <rect x="405" y="15" width="175" height="56" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.2" />
              <text x="492.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Εμβαδόν Σταυρού</text>
              <text x="492.5" y="57" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">80 τ.εκ. ⭐</text>

              <text x="300" y="102" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">Ή 5 ίσα τετράγωνα 4×4 (1 κέντρο ＋ 4 άκρα) ＝ 5 × 16 ＝ 80 τ.εκ.</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Εμβαδόν κάθε ορθογωνίου: 12 · 4 ＝ <strong>48 τ.εκ.</strong></div>
            <div>• Αφαιρούμε το κοινό τετράγωνο 4×4 (<strong>16 τ.εκ.</strong>) που μετρήθηκε 2 φορές:</div>
            <div className="text-emerald-700 font-bold text-base">Συνολικό εμβαδόν: 48 ＋ 48 － 16 ＝ 80 τ.εκ.</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 12
    // =========================================================
    {
      id: 12,
      group: groupB,
      prompt: isEn
        ? 'On a circular track, three runners start simultaneously from the starting line in the same direction. The first completes one full lap in 40 seconds, the second in 60 seconds, and the third in 75 seconds. After how many minutes will they all meet again for the first time at the starting line?'
        : 'Σε έναν κυκλικό στίβο τρεις δρομείς ξεκινούν ταυτόχρονα από την αφετηρία προς την ίδια κατεύθυνση. Ο πρώτος κάνει έναν πλήρη γύρο σε 40 δευτερόλεπτα, ο δεύτερος σε 60 δευτερόλεπτα και ο τρίτος σε 75 δευτερόλεπτα. Μετά από πόσα λεπτά της ώρας θα συναντηθούν ξανά για πρώτη φορά όλοι μαζί στην αφετηρία;',
      options: isEn
        ? ['6 minutes', '8 minutes', '10 minutes', '12 minutes', '15 minutes']
        : ['6 λεπτά', '8 λεπτά', '10 λεπτά', '12 λεπτά', '15 λεπτά'],
      correct: isEn ? '10 minutes' : '10 λεπτά',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="LCM of 40, 60, and 75 seconds equals 600 seconds = 10 minutes">
              <rect x="25" y="14" width="250" height="62" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="150" y="36" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Prime Factorizations</text>
              <text x="150" y="58" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1d4ed8">40＝2³·5 | 60＝2²·3·5 | 75＝3·5²</text>

              <rect x="315" y="14" width="260" height="62" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="445" y="36" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#92400e">LCM(40, 60, 75)</text>
              <text x="445" y="58" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">2³ · 3 · 5² ＝ 600 sec</text>

              <rect x="135" y="88" width="330" height="32" rx="9" fill="#15803d" />
              <text x="300" y="109" fontSize="14" fontWeight="black" textAnchor="middle" fill="#ffffff">600 seconds : 60 ＝ 10 minutes ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• LCM(40, 60, 75) ＝ <Pow base="2" exp="3" /> · 3 · <Pow base="5" exp="2" /> ＝ 8 · 3 · 25 ＝ <strong>600 seconds</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">In minutes: 600 : 60 ＝ 10 minutes</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Ε.Κ.Π.(40, 60, 75) = 600 δευτερόλεπτα = 10 λεπτά">
              <rect x="25" y="14" width="250" height="62" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="150" y="36" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Ανάλυση σε Πρώτους</text>
              <text x="150" y="58" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1d4ed8">40＝2³·5 | 60＝2²·3·5 | 75＝3·5²</text>

              <rect x="315" y="14" width="260" height="62" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="445" y="36" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#92400e">Ε.Κ.Π.(40, 60, 75)</text>
              <text x="445" y="58" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">2³ · 3 · 5² ＝ 600 δευτ.</text>

              <rect x="135" y="88" width="330" height="32" rx="9" fill="#15803d" />
              <text x="300" y="109" fontSize="14" fontWeight="black" textAnchor="middle" fill="#ffffff">600 δευτερόλεπτα : 60 ＝ 10 λεπτά ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Ε.Κ.Π.(40, 60, 75) ＝ <Pow base="2" exp="3" /> · 3 · <Pow base="5" exp="2" /> ＝ 8 · 3 · 25 ＝ <strong>600 δευτερόλεπτα</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Μετατροπή σε λεπτά: 600 : 60 ＝ 10 λεπτά</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 13
    // =========================================================
    {
      id: 13,
      group: groupB,
      prompt: isEn
        ? 'A teacher wants to distribute stickers to her students. If she gives each student 5 stickers, she has 18 stickers left over. However, if she wants to give each student 7 stickers, she is short by 12 stickers. How many stickers does the teacher have in total?'
        : 'Μια εκπαιδευτικός θέλει να μοιράσει αυτοκόλλητα στους μαθητές της. Αν δώσει σε κάθε μαθητή 5 αυτοκόλλητα, της περισσεύουν 18 αυτοκόλλητα. Αν όμως θελήσει να δώσει σε κάθε μαθητή 7 αυτοκόλλητα, τότε της λείπουν 12 αυτοκόλλητα. Πόσα είναι συνολικά τα αυτοκόλλητα της εκπαιδευτικού;',
      options: ['85', '90', '93', '98', '105'],
      correct: '93',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Sticker distribution: 5s + 18 = 7s - 12 gives s = 15 students and 93 stickers">
              <rect x="25" y="15" width="255" height="55" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="152.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Difference in stickers</text>
              <text x="152.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">18 ＋ 12 ＝ 30 stickers</text>

              <rect x="320" y="15" width="255" height="55" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="447.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Number of students</text>
              <text x="447.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">30 : (7 － 5) ＝ 15 students</text>

              <rect x="130" y="84" width="340" height="32" rx="9" fill="#15803d" />
              <text x="300" y="105" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Stickers: 5 × 15 ＋ 18 ＝ 93 stickers ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Giving 2 extra stickers per student requires 18 ＋ 12 ＝ <strong>30 extra stickers</strong> ➔ 30 : 2 ＝ <strong>15 students</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Total stickers: 5 · 15 ＋ 18 ＝ 75 ＋ 18 ＝ 93 stickers</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Διανομή αυτοκόλλητων: 5μ + 18 = 7μ - 12 δίνει 15 μαθητές και 93 αυτοκόλλητα">
              <rect x="25" y="15" width="255" height="55" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="152.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Συνολική διαφορά αυτοκόλλητων</text>
              <text x="152.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">18 ＋ 12 ＝ 30 αυτοκόλλητα</text>

              <rect x="320" y="15" width="255" height="55" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="447.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Πλήθος μαθητών</text>
              <text x="447.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">30 : (7 － 5) ＝ 15 μαθητές</text>

              <rect x="130" y="84" width="340" height="32" rx="9" fill="#15803d" />
              <text x="300" y="105" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Αυτοκόλλητα: 5 × 15 ＋ 18 ＝ 93 ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Για να πάρει κάθε μαθητής 7 － 5 ＝ 2 επιπλέον αυτοκόλλητα, χρειάζονται 18 ＋ 12 ＝ <strong>30 αυτοκόλλητα</strong> ➔ 30 : 2 ＝ <strong>15 μαθητές</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Συνολικά αυτοκόλλητα: 5 · 15 ＋ 18 ＝ 75 ＋ 18 ＝ 93</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 14
    // =========================================================
    {
      id: 14,
      group: groupB,
      prompt: isEn
        ? 'Three teams participate in a robotics competition: Team A with 10 students has an average score of 16. Team B with 10 students has an average score of 18. Team C with 5 students has an average score of 14. What is the overall average score of all 25 students?'
        : 'Σε έναν διαγωνισμό ρομποτικής συμμετέχουν τρεις ομάδες: Η Ομάδα Α με 10 μαθητές έχει μέσο όρο βαθμολογίας 16. Η Ομάδα Β με 10 μαθητές έχει μέσο όρο βαθμολογίας 18. Η Ομάδα Γ με 5 μαθητές έχει μέσο όρο βαθμολογίας 14. Ποιος είναι ο συνολικός μέσος όρος βαθμολογίας και των 25 μαθητών;',
      options: isEn
        ? ['15.8', '16.0', '16.4', '16.8', '17.0']
        : ['15,8', '16,0', '16,4', '16,8', '17,0'],
      correct: '16.4',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Weighted average: (160 + 180 + 70) / 25 = 410 / 25 = 16.4">
              <rect x="20" y="15" width="175" height="55" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="107.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Team A (10 × 16)</text>
              <text x="107.5" y="57" fontSize="14" fontWeight="black" textAnchor="middle" fill="#1d4ed8">160 pts</text>

              <rect x="212" y="15" width="175" height="55" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="299.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Team B (10 × 18)</text>
              <text x="299.5" y="57" fontSize="14" fontWeight="black" textAnchor="middle" fill="#b45309">180 pts</text>

              <rect x="405" y="15" width="175" height="55" rx="10" fill="#fce7f3" stroke="#db2777" strokeWidth="2" />
              <text x="492.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#831843">Team C (5 × 14)</text>
              <text x="492.5" y="57" fontSize="14" fontWeight="black" textAnchor="middle" fill="#be185d">70 pts</text>

              <rect x="130" y="84" width="340" height="32" rx="9" fill="#15803d" />
              <text x="300" y="105" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Average ＝ 410 : 25 ＝ 16.4 ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Total score: 10 · 16 ＋ 10 · 18 ＋ 5 · 14 ＝ 160 ＋ 180 ＋ 70 ＝ <strong>410</strong>.</div>
            <div>• Total students: 10 ＋ 10 ＋ 5 ＝ <strong>25</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Weighted average: <Frac num="410" den="25" /> ＝ 16.4</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Σταθμισμένος μέσος όρος: (160 + 180 + 70) / 25 = 410 / 25 = 16,4">
              <rect x="20" y="15" width="175" height="55" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="107.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Ομάδα Α (10 × 16)</text>
              <text x="107.5" y="57" fontSize="14" fontWeight="black" textAnchor="middle" fill="#1d4ed8">160 μον.</text>

              <rect x="212" y="15" width="175" height="55" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="299.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Ομάδα Β (10 × 18)</text>
              <text x="299.5" y="57" fontSize="14" fontWeight="black" textAnchor="middle" fill="#b45309">180 μον.</text>

              <rect x="405" y="15" width="175" height="55" rx="10" fill="#fce7f3" stroke="#db2777" strokeWidth="2" />
              <text x="492.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#831843">Ομάδα Γ (5 × 14)</text>
              <text x="492.5" y="57" fontSize="14" fontWeight="black" textAnchor="middle" fill="#be185d">70 μον.</text>

              <rect x="130" y="84" width="340" height="32" rx="9" fill="#15803d" />
              <text x="300" y="105" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Μέσος Όρος ＝ 410 : 25 ＝ 16,4 ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Συνολική βαθμολογία: 10 · 16 ＋ 10 · 18 ＋ 5 · 14 ＝ 160 ＋ 180 ＋ 70 ＝ <strong>410</strong>.</div>
            <div>• Σύνολο μαθητών: 10 ＋ 10 ＋ 5 ＝ <strong>25</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Συνολικός μέσος όρος: <Frac num="410" den="25" /> ＝ 16,4</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 15 (Σχήμα ΚΑΙ στην εκφώνηση ΚΑΙ στην επεξήγηση)
    // =========================================================
    {
      id: 15,
      group: groupB,
      prompt: isEn ? (
        <div className="space-y-3">
          <p>
            The diagram below shows a quarter-circle (a quarter of a circular disk) with radius R ＝ 14 cm. Using π ≈ <Frac num="22" den="7" />, what is the total perimeter of the shape?
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 340 205" className="w-full h-auto max-w-[300px] mx-auto block select-none font-sans" role="img" aria-label="Quarter-circle of radius R = 14 cm">
              <path d="M 95 165 L 95 35 A 130 130 0 0 1 225 165 Z" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2.5" />
              <rect x="95" y="151" width="14" height="14" fill="none" stroke="#1d4ed8" strokeWidth="1.5" />
              <text x="62" y="104" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">R ＝ 14 cm</text>
              <text x="160" y="186" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">R ＝ 14 cm</text>
              <text x="208" y="82" fontSize="12" fontWeight="black" fill="#1d4ed8">Arc ＝ ?</text>
            </svg>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p>
            Στο διπλανό σχήμα απεικονίζεται ένα τεταρτοκύκλιο (τέταρτο κυκλικού δίσκου) με ακτίνα R ＝ 14 εκ. Χρησιμοποιώντας για το π την προσέγγιση π ≈ <Frac num="22" den="7" />, ποια είναι η συνολική περίμετρος του σχήματος;
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 340 205" className="w-full h-auto max-w-[300px] mx-auto block select-none font-sans" role="img" aria-label="Τεταρτοκύκλιο ακτίνας R = 14 εκ.">
              <path d="M 95 165 L 95 35 A 130 130 0 0 1 225 165 Z" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2.5" />
              <rect x="95" y="151" width="14" height="14" fill="none" stroke="#1d4ed8" strokeWidth="1.5" />
              <text x="60" y="104" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">R ＝ 14 εκ.</text>
              <text x="160" y="186" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">R ＝ 14 εκ.</text>
              <text x="208" y="82" fontSize="12" fontWeight="black" fill="#1d4ed8">Τόξο ＝ ;</text>
            </svg>
          </div>
        </div>
      ),
      options: isEn
        ? ['22 cm', '36 cm', '44 cm', '50 cm', '64 cm']
        : ['22 εκ.', '36 εκ.', '44 εκ.', '50 εκ.', '64 εκ.'],
      correct: isEn ? '50 cm' : '50 εκ.',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Perimeter of quarter-circle: Arc 22 cm + two radii 14 + 14 = 50 cm">
              <rect x="20" y="15" width="175" height="55" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="107.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Full Circle (2·π·R)</text>
              <text x="107.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">2 × 22/7 × 14 ＝ 88 cm</text>

              <rect x="212" y="15" width="175" height="55" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="299.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Quarter Arc (88 : 4)</text>
              <text x="299.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">22 cm</text>

              <rect x="405" y="15" width="175" height="55" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.2" />
              <text x="492.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Arc ＋ 2 Radii</text>
              <text x="492.5" y="57" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">22 ＋ 14 ＋ 14 ＝ 50 cm</text>

              <text x="300" y="102" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">Remember to include BOTH straight radii along with the curved arc!</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Full circle circumference: 2 · <Frac num="22" den="7" /> · 14 ＝ <strong>88 cm</strong>.</div>
            <div>• Quarter-circle arc: 88 : 4 ＝ <strong>22 cm</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Total perimeter: 22 ＋ 14 ＋ 14 ＝ 50 cm</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Περίμετρος τεταρτοκυκλίου: Τόξο 22 εκ. + δύο ακτίνες 14 + 14 = 50 εκ.">
              <rect x="20" y="15" width="175" height="55" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="107.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Πλήρης Κύκλος (2·π·R)</text>
              <text x="107.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">2 × 22/7 × 14 ＝ 88 εκ.</text>

              <rect x="212" y="15" width="175" height="55" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="299.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Τόξο 1/4 (88 : 4)</text>
              <text x="299.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">22 εκ.</text>

              <rect x="405" y="15" width="175" height="55" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.2" />
              <text x="492.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Τόξο ＋ 2 Ακτίνες</text>
              <text x="492.5" y="57" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">22 ＋ 14 ＋ 14 ＝ 50 εκ.</text>

              <text x="300" y="102" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">Προσθέτουμε το μήκος του τόξου ΚΑΙ τις δύο ευθύγραμμες ακτίνες!</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Περίμετρος πλήρους κύκλου: 2 · <Frac num="22" den="7" /> · 14 ＝ <strong>88 εκ.</strong></div>
            <div>• Μήκος τόξου τεταρτοκυκλίου: 88 : 4 ＝ <strong>22 εκ.</strong></div>
            <div className="text-emerald-700 font-bold text-base">Συνολική περίμετρος: 22 ＋ 14 ＋ 14 ＝ 50 εκ.</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 16
    // =========================================================
    {
      id: 16,
      group: groupB,
      prompt: isEn
        ? 'The original price of a computer initially increased by 20%, and then, due to a discount, the new price decreased by 25%. If the final selling price of the computer was 180 €, what was its original price?'
        : 'Η αρχική τιμή ενός ηλεκτρονικού υπολογιστή αυξήθηκε αρχικά κατά 20%, αλλά στη συνέχεια, λόγω έκπτωσης, η νέα τιμή μειώθηκε κατά 25%. Αν η τελική τιμή πώλησης του υπολογιστή διαμορφώθηκε στα 180 €, ποια ήταν η αρχική τιμή του;',
      options: ['180 €', '190 €', '200 €', '210 €', '220 €'],
      correct: '200 €',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Price chain: 200 euros +20% -> 240 euros -25% -> 180 euros">
              <rect x="25" y="18" width="160" height="56" rx="12" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.2" />
              <text x="105" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Original (100%)</text>
              <text x="105" y="60" fontSize="15" fontWeight="black" textAnchor="middle" fill="#15803d">200 € ⭐</text>

              <text x="203" y="50" fontSize="12" fontWeight="black" textAnchor="middle" fill="#2563eb">＋20%</text>

              <rect x="220" y="18" width="160" height="56" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="300" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">After Increase (120%)</text>
              <text x="300" y="60" fontSize="15" fontWeight="black" textAnchor="middle" fill="#1d4ed8">240 €</text>

              <text x="398" y="50" fontSize="12" fontWeight="black" textAnchor="middle" fill="#dc2626">－25%</text>

              <rect x="415" y="18" width="160" height="56" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="495" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Final (90%)</text>
              <text x="495" y="60" fontSize="15" fontWeight="black" textAnchor="middle" fill="#b45309">180 €</text>

              <text x="300" y="102" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">1.20 × 0.75 ＝ 0.90 ➔ 90% of Original ＝ 180 € ➔ Original ＝ 200 €</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Net factor: 1.20 · 0.75 ＝ <strong>0.90</strong> (90% of original price).</div>
            <div className="text-emerald-700 font-bold text-base">Original price: 180 : 0.90 ＝ 200 €</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Αλυσίδα τιμών: 200 € +20% -> 240 € -25% -> 180 €">
              <rect x="25" y="18" width="160" height="56" rx="12" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.2" />
              <text x="105" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Αρχική (100%)</text>
              <text x="105" y="60" fontSize="15" fontWeight="black" textAnchor="middle" fill="#15803d">200 € ⭐</text>

              <text x="203" y="50" fontSize="12" fontWeight="black" textAnchor="middle" fill="#2563eb">＋20%</text>

              <rect x="220" y="18" width="160" height="56" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="300" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Μετά την αύξηση (120%)</text>
              <text x="300" y="60" fontSize="15" fontWeight="black" textAnchor="middle" fill="#1d4ed8">240 €</text>

              <text x="398" y="50" fontSize="12" fontWeight="black" textAnchor="middle" fill="#dc2626">－25%</text>

              <rect x="415" y="18" width="160" height="56" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="495" y="40" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Τελική (90%)</text>
              <text x="495" y="60" fontSize="15" fontWeight="black" textAnchor="middle" fill="#b45309">180 €</text>

              <text x="300" y="102" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">1,20 × 0,75 ＝ 0,90 ➔ Το 90% της αρχικής ＝ 180 € ➔ Αρχική ＝ 200 €</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Συνολικός συντελεστής: 1,20 · 0,75 ＝ <strong>0,90</strong> (το 90% της αρχικής τιμής).</div>
            <div className="text-emerald-700 font-bold text-base">Αρχική τιμή: 180 : 0,90 ＝ 200 €</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 17
    // =========================================================
    {
      id: 17,
      group: groupB,
      prompt: isEn
        ? 'A rectangular tank has a base length of 2.5 m and a width of 2 m and contains water. We drop solid stones with a total volume of 0.25 cubic meters (250 liters) into the tank, and they are completely submerged. By how many centimeters (cm) will the water level in the tank rise?'
        : 'Μια ορθογώνια δεξαμενή έχει μήκος βάσης 2,5 μ. και πλάτος 2 μ. και περιέχει νερό. Ρίχνουμε μέσα στη δεξαμενή συμπαγείς πέτρες συνολικού όγκου 0,25 κ.μ. (250 λίτρων) οι οποίες βυθίζονται πλήρως. Κατά πόσα εκατοστά (εκ.) θα ανέβει η στάθμη του νερού στη δεξαμενή;',
      options: isEn
        ? ['2 cm', '4 cm', '5 cm', '8 cm', '10 cm']
        : ['2 εκ.', '4 εκ.', '5 εκ.', '8 εκ.', '10 εκ.'],
      correct: isEn ? '5 cm' : '5 εκ.',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Water level rise: 0.25 cubic meters / 5 sq meters = 0.05 m = 5 cm">
              <rect x="20" y="15" width="175" height="55" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="107.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Base Area</text>
              <text x="107.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">2.5 × 2 ＝ 5 sq. m.</text>

              <rect x="212" y="15" width="175" height="55" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="299.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Height Rise (V : Area)</text>
              <text x="299.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">0.25 : 5 ＝ 0.05 m</text>

              <rect x="405" y="15" width="175" height="55" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.2" />
              <text x="492.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">In Centimeters</text>
              <text x="492.5" y="57" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">0.05 × 100 ＝ 5 cm ⭐</text>

              <text x="300" y="102" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">Displaced water volume ＝ Stone volume ＝ 0.25 m³</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Tank base area: 2.5 · 2 ＝ <strong>5 sq. m.</strong></div>
            <div>• Water rise in meters: 0.25 : 5 ＝ <strong>0.05 m</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">In centimeters: 0.05 · 100 ＝ 5 cm</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Άνοδος στάθμης νερού: 0,25 κ.μ. / 5 τ.μ. = 0,05 μ. = 5 εκ.">
              <rect x="20" y="15" width="175" height="55" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="107.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Εμβαδόν Βάσης</text>
              <text x="107.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">2,5 × 2 ＝ 5 τ.μ.</text>

              <rect x="212" y="15" width="175" height="55" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="299.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Άνοδος (Όγκος : Βάση)</text>
              <text x="299.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">0,25 : 5 ＝ 0,05 μ.</text>

              <rect x="405" y="15" width="175" height="55" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.2" />
              <text x="492.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Σε Εκατοστά</text>
              <text x="492.5" y="57" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">0,05 × 100 ＝ 5 εκ. ⭐</text>

              <text x="300" y="102" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">Όγκος εκτοπισμένου νερού ＝ Όγκος πετρών ＝ 0,25 κ.μ.</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Εμβαδόν βάσης δεξαμενής: 2,5 · 2 ＝ <strong>5 τ.μ.</strong></div>
            <div>• Άνοδος στάθμης σε μέτρα: 0,25 : 5 ＝ <strong>0,05 μ.</strong></div>
            <div className="text-emerald-700 font-bold text-base">Μετατροπή σε εκατοστά: 0,05 · 100 ＝ 5 εκ.</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 18
    // =========================================================
    {
      id: 18,
      group: groupB,
      prompt: isEn
        ? 'On a board, the expression 1 ＋ 2 ＋ 3 ＋ 4 ＋ 5 ＋ 6 ＋ 7 ＋ 8 ＝ 24 is written. This equality is false, but it becomes true if we change exactly one plus sign (＋) to a minus sign (－). Between which two numbers is the (＋) that must be replaced by (－)?'
        : 'Σε έναν πίνακα είναι γραμμένη η παράσταση: 1 ＋ 2 ＋ 3 ＋ 4 ＋ 5 ＋ 6 ＋ 7 ＋ 8 ＝ 24. Η ισότητα αυτή είναι λανθασμένη, αλλά γίνεται σωστή αν αλλάξουμε ακριβώς ένα σύμβολο πρόσθεσης (＋) σε σύμβολο αφαίρεσης (－). Μεταξύ ποιών δύο αριθμών βρίσκεται το (＋) που πρέπει να αντικατασταθεί με (－);',
      options: isEn
        ? ['between 3 and 4', 'between 4 and 5', 'between 5 and 6', 'between 6 and 7', 'between 7 and 8']
        : ['μεταξύ 3 και 4', 'μεταξύ 4 και 5', 'μεταξύ 5 και 6', 'μεταξύ 6 και 7', 'μεταξύ 7 και 8'],
      correct: isEn ? 'between 5 and 6' : 'μεταξύ 5 και 6',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 125" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Changing +6 to -6 reduces sum 36 by 12 to reach 24">
              <rect x="20" y="15" width="175" height="55" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="107.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">All Plus Sum</text>
              <text x="107.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">1＋2＋…＋8 ＝ 36</text>

              <rect x="212" y="15" width="175" height="55" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="299.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Excess Over 24</text>
              <text x="299.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">36 － 24 ＝ 12</text>

              <rect x="405" y="15" width="175" height="55" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.2" />
              <text x="492.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Flipped Number</text>
              <text x="492.5" y="57" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">12 : 2 ＝ 6 (－6) ⭐</text>

              <text x="300" y="102" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">1 ＋ 2 ＋ 3 ＋ 4 ＋ 5 － 6 ＋ 7 ＋ 8 ＝ 24 (sign between 5 and 6)</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Sum with all plus signs: 1 ＋ 2 ＋ 3 ＋ 4 ＋ 5 ＋ 6 ＋ 7 ＋ 8 ＝ <strong>36</strong>.</div>
            <div>• Flipping ＋x to －x reduces the sum by <strong>2x</strong>: 36 － 24 ＝ 12 ➔ 2x ＝ 12 ➔ x ＝ <strong>6</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">The sign before 6 is between 5 and 6</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 125" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Η αλλαγή του +6 σε -6 μειώνει το άθροισμα 36 κατά 12 και δίνει 24">
              <rect x="20" y="15" width="175" height="55" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="107.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Άθροισμα με όλα ＋</text>
              <text x="107.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">1＋2＋…＋8 ＝ 36</text>

              <rect x="212" y="15" width="175" height="55" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="299.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Διαφορά από το 24</text>
              <text x="299.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">36 － 24 ＝ 12</text>

              <rect x="405" y="15" width="175" height="55" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.2" />
              <text x="492.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Αριθμός που αλλάζει</text>
              <text x="492.5" y="57" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">12 : 2 ＝ 6 (－6) ⭐</text>

              <text x="300" y="102" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">1 ＋ 2 ＋ 3 ＋ 4 ＋ 5 － 6 ＋ 7 ＋ 8 ＝ 24 (σύμβολο μεταξύ 5 και 6)</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Άθροισμα με όλα τα σύμβολα (＋): 1 ＋ 2 ＋ 3 ＋ 4 ＋ 5 ＋ 6 ＋ 7 ＋ 8 ＝ <strong>36</strong>.</div>
            <div>• Αλλάζοντας το ＋χ σε －χ το άθροισμα μειώνεται κατά <strong>2χ</strong>: 36 － 24 ＝ 12 ➔ 2χ ＝ 12 ➔ χ ＝ <strong>6</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Το σύμβολο πριν το 6 βρίσκεται μεταξύ 5 και 6</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 19 (Σχήμα ΚΑΙ στην εκφώνηση ΚΑΙ στην επεξήγηση)
    // =========================================================
    {
      id: 19,
      group: groupB,
      prompt: isEn ? (
        <div className="space-y-3">
          <p>
            The numbers 1, 2, 3, 4, 5, 6 are placed in the 6 circles of an equilateral triangle (one at each vertex and one at the midpoint of each side) so that the sum of the three numbers along each side is the same and equal to S. If the numbers 1, 2, and 3 are placed at the three vertices, what is the value of the common sum S?
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 320 195" className="w-full h-auto max-w-[270px] mx-auto block select-none font-sans" role="img" aria-label="Magic triangle with vertices 1, 2, 3 and unknown midpoints">
              <polygon points="160,28 75,168 245,168" fill="none" stroke="#334155" strokeWidth="2.5" />
              <circle cx="160" cy="28" r="18" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
              <text x="160" y="34" fontSize="14" fontWeight="black" textAnchor="middle" fill="#ffffff">1</text>

              <circle cx="75" cy="168" r="18" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
              <text x="75" y="174" fontSize="14" fontWeight="black" textAnchor="middle" fill="#ffffff">2</text>

              <circle cx="245" cy="168" r="18" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
              <text x="245" y="174" fontSize="14" fontWeight="black" textAnchor="middle" fill="#ffffff">3</text>

              <circle cx="117.5" cy="98" r="17" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
              <text x="117.5" y="103" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">?</text>

              <circle cx="202.5" cy="98" r="17" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
              <text x="202.5" y="103" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">?</text>

              <circle cx="160" cy="168" r="17" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
              <text x="160" y="173" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">?</text>
            </svg>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p>
            Οι αριθμοί 1, 2, 3, 4, 5, 6 τοποθετούνται στους 6 κύκλους ενός ισόπλευρου τριγώνου (ένας σε κάθε κορυφή και ένας στο μέσο κάθε πλευράς), έτσι ώστε το άθροισμα των τριών αριθμών σε κάθε πλευρά να είναι το ίδιο και ίσο με S. Αν στις τρεις κορυφές έχουν τοποθετηθεί οι αριθμοί 1, 2 και 3, ποια είναι η τιμή του κοινού αθροίσματος S;
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 320 195" className="w-full h-auto max-w-[270px] mx-auto block select-none font-sans" role="img" aria-label="Μαγικό τρίγωνο με κορυφές 1, 2, 3 και άγνωστα μέσα πλευρών">
              <polygon points="160,28 75,168 245,168" fill="none" stroke="#334155" strokeWidth="2.5" />
              <circle cx="160" cy="28" r="18" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
              <text x="160" y="34" fontSize="14" fontWeight="black" textAnchor="middle" fill="#ffffff">1</text>

              <circle cx="75" cy="168" r="18" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
              <text x="75" y="174" fontSize="14" fontWeight="black" textAnchor="middle" fill="#ffffff">2</text>

              <circle cx="245" cy="168" r="18" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
              <text x="245" y="174" fontSize="14" fontWeight="black" textAnchor="middle" fill="#ffffff">3</text>

              <circle cx="117.5" cy="98" r="17" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
              <text x="117.5" y="103" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">;</text>

              <circle cx="202.5" cy="98" r="17" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
              <text x="202.5" y="103" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">;</text>

              <circle cx="160" cy="168" r="17" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
              <text x="160" y="173" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#0f172a">;</text>
            </svg>
          </div>
        </div>
      ),
      options: ['8', '9', '10', '11', '12'],
      correct: '9',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[560px] mx-auto block select-none font-sans" role="img" aria-label="Solved magic triangle with sides 1+6+2=9, 1+5+3=9, and 2+4+3=9">
              <polygon points="130,24 55,156 205,156" fill="none" stroke="#16a34a" strokeWidth="2.5" />
              <circle cx="130" cy="24" r="16" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
              <text x="130" y="29" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">1</text>
              <circle cx="55" cy="156" r="16" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
              <text x="55" y="161" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">2</text>
              <circle cx="205" cy="156" r="16" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
              <text x="205" y="161" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">3</text>

              <circle cx="92.5" cy="90" r="16" fill="#86efac" stroke="#15803d" strokeWidth="2" />
              <text x="92.5" y="95" fontSize="13" fontWeight="black" textAnchor="middle" fill="#14532d">6</text>
              <circle cx="167.5" cy="90" r="16" fill="#86efac" stroke="#15803d" strokeWidth="2" />
              <text x="167.5" y="95" fontSize="13" fontWeight="black" textAnchor="middle" fill="#14532d">5</text>
              <circle cx="130" cy="156" r="16" fill="#86efac" stroke="#15803d" strokeWidth="2" />
              <text x="130" y="161" fontSize="13" fontWeight="black" textAnchor="middle" fill="#14532d">4</text>

              <rect x="245" y="20" width="330" height="142" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
              <text x="410" y="46" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Sum of all 6 numbers: 1＋2＋3＋4＋5＋6 ＝ 21</text>
              <text x="410" y="72" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#dc2626">Vertices (1, 2, 3) are counted twice: ＋(1＋2＋3) ＝ ＋6</text>
              <text x="410" y="98" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">3 · S ＝ 21 ＋ 6 ＝ 27</text>
              <text x="410" y="134" fontSize="15" fontWeight="black" textAnchor="middle" fill="#15803d">S ＝ 27 : 3 ＝ 9 ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Adding the 3 sides counts each vertex twice: 3S ＝ (1 ＋ 2 ＋ 3 ＋ 4 ＋ 5 ＋ 6) ＋ (1 ＋ 2 ＋ 3) ＝ 21 ＋ 6 ＝ <strong>27</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Common side sum: S ＝ 27 : 3 ＝ 9</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 185" className="w-full h-auto max-w-[560px] mx-auto block select-none font-sans" role="img" aria-label="Λυμένο μαγικό τρίγωνο με πλευρές 1+6+2=9, 1+5+3=9 και 2+4+3=9">
              <polygon points="130,24 55,156 205,156" fill="none" stroke="#16a34a" strokeWidth="2.5" />
              <circle cx="130" cy="24" r="16" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
              <text x="130" y="29" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">1</text>
              <circle cx="55" cy="156" r="16" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
              <text x="55" y="161" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">2</text>
              <circle cx="205" cy="156" r="16" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
              <text x="205" y="161" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">3</text>

              <circle cx="92.5" cy="90" r="16" fill="#86efac" stroke="#15803d" strokeWidth="2" />
              <text x="92.5" y="95" fontSize="13" fontWeight="black" textAnchor="middle" fill="#14532d">6</text>
              <circle cx="167.5" cy="90" r="16" fill="#86efac" stroke="#15803d" strokeWidth="2" />
              <text x="167.5" y="95" fontSize="13" fontWeight="black" textAnchor="middle" fill="#14532d">5</text>
              <circle cx="130" cy="156" r="16" fill="#86efac" stroke="#15803d" strokeWidth="2" />
              <text x="130" y="161" fontSize="13" fontWeight="black" textAnchor="middle" fill="#14532d">4</text>

              <rect x="245" y="20" width="330" height="142" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
              <text x="410" y="46" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Άθροισμα των 6 αριθμών: 1＋2＋3＋4＋5＋6 ＝ 21</text>
              <text x="410" y="72" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#dc2626">Οι κορυφές (1, 2, 3) μετριούνται 2 φορές: ＋6</text>
              <text x="410" y="98" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">3 · S ＝ 21 ＋ 6 ＝ 27</text>
              <text x="410" y="134" fontSize="15" fontWeight="black" textAnchor="middle" fill="#15803d">S ＝ 27 : 3 ＝ 9 ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Προσθέτοντας τις 3 πλευρές, οι κορυφές (1, 2, 3) προστίθενται 2 φορές: 3S ＝ (1 ＋ 2 ＋ 3 ＋ 4 ＋ 5 ＋ 6) ＋ (1 ＋ 2 ＋ 3) ＝ 21 ＋ 6 ＝ <strong>27</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Κοινό άθροισμα πλευράς: S ＝ 27 : 3 ＝ 9</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 20 (Σχήμα ΚΑΙ στην εκφώνηση ΚΑΙ στην επεξήγηση)
    // =========================================================
    {
      id: 20,
      group: groupB,
      prompt: isEn ? (
        <div className="space-y-3">
          <p>
            In a school of 180 students, their mode of transportation was recorded: 45 students come on foot, 60 by bus, 30 by bicycle, and the remaining by car. In the pie chart representing these data, how many degrees (°) is the central angle of the sector for students commuting by Car?
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 430 205" className="w-full h-auto max-w-[390px] mx-auto block select-none font-sans" role="img" aria-label="Pie chart of student commute: Bus 60 (33%), On foot 45 (25%), Bicycle 30 (17%), Car 45 (25%, unknown angle)">
              {/* Κέντρο (115, 102), r = 74.
                  Bus 120° (-90° -> 30°): (115,28) -> (179.1, 139)
                  Bicycle 60° (30° -> 90°): (179.1, 139) -> (115, 176)
                  On foot 90° (90° -> 180°): (115, 176) -> (41, 102)
                  Car 90° (180° -> 270°): (41, 102) -> (115, 28) */}
              <path d="M 115 102 L 115 28 A 74 74 0 0 1 179.1 139 Z" fill="#fde68a" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 115 102 L 179.1 139 A 74 74 0 0 1 115 176 Z" fill="#86efac" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 115 102 L 115 176 A 74 74 0 0 1 41 102 Z" fill="#93c5fd" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 115 102 L 41 102 A 74 74 0 0 1 115 28 Z" fill="#fda4af" stroke="#1e293b" strokeWidth="1.8" />

              <text x="150" y="84" fontSize="11" fontWeight="black" textAnchor="middle" fill="#92400e">33%</text>
              <text x="136" y="148" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#14532d">17%</text>
              <text x="82" y="138" fontSize="11" fontWeight="black" textAnchor="middle" fill="#1e3a8a">25%</text>
              <text x="82" y="72" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#881337">x° ＝ ?</text>

              <rect x="215" y="40" width="14" height="14" rx="3" fill="#fda4af" stroke="#1e293b" strokeWidth="1.2" />
              <text x="236" y="51" fontSize="12" fontWeight="black" fill="#be123c">Car (x° ＝ ?)</text>

              <rect x="215" y="70" width="14" height="14" rx="3" fill="#93c5fd" stroke="#1e293b" strokeWidth="1.2" />
              <text x="236" y="81" fontSize="12" fontWeight="bold" fill="#0f172a">On foot (45)</text>

              <rect x="215" y="100" width="14" height="14" rx="3" fill="#fde68a" stroke="#1e293b" strokeWidth="1.2" />
              <text x="236" y="111" fontSize="12" fontWeight="bold" fill="#0f172a">Bus (60)</text>

              <rect x="215" y="130" width="14" height="14" rx="3" fill="#86efac" stroke="#1e293b" strokeWidth="1.2" />
              <text x="236" y="141" fontSize="12" fontWeight="bold" fill="#0f172a">Bicycle (30)</text>
            </svg>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p>
            Σε ένα σχολείο 180 μαθητών καταγράφηκε ο τρόπος μετακίνησής τους: 45 μαθητές έρχονται πεζοί, 60 με λεωφορείο, 30 με ποδήλατο και οι υπόλοιποι με αυτοκίνητο. Στο κυκλικό διάγραμμα που αναπαριστά τα δεδομένα αυτά, πόσες μοίρες (°) είναι η επίκεντρη γωνία του τομέα για τους μαθητές που μετακινούνται με Αυτοκίνητο;
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 430 205" className="w-full h-auto max-w-[390px] mx-auto block select-none font-sans" role="img" aria-label="Κυκλικό διάγραμμα μετακίνησης: Λεωφορείο 60 (33%), Πεζοί 45 (25%), Ποδήλατο 30 (17%), Αυτοκίνητο 45 (25%, άγνωστη γωνία)">
              <path d="M 115 102 L 115 28 A 74 74 0 0 1 179.1 139 Z" fill="#fde68a" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 115 102 L 179.1 139 A 74 74 0 0 1 115 176 Z" fill="#86efac" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 115 102 L 115 176 A 74 74 0 0 1 41 102 Z" fill="#93c5fd" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 115 102 L 41 102 A 74 74 0 0 1 115 28 Z" fill="#fda4af" stroke="#1e293b" strokeWidth="1.8" />

              <text x="150" y="84" fontSize="11" fontWeight="black" textAnchor="middle" fill="#92400e">33%</text>
              <text x="136" y="148" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#14532d">17%</text>
              <text x="82" y="138" fontSize="11" fontWeight="black" textAnchor="middle" fill="#1e3a8a">25%</text>
              <text x="82" y="72" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#881337">x° ＝ ;</text>

              <rect x="215" y="40" width="14" height="14" rx="3" fill="#fda4af" stroke="#1e293b" strokeWidth="1.2" />
              <text x="236" y="51" fontSize="12" fontWeight="black" fill="#be123c">Αυτοκίνητο (x° ＝ ;)</text>

              <rect x="215" y="70" width="14" height="14" rx="3" fill="#93c5fd" stroke="#1e293b" strokeWidth="1.2" />
              <text x="236" y="81" fontSize="12" fontWeight="bold" fill="#0f172a">Πεζοί (45)</text>

              <rect x="215" y="100" width="14" height="14" rx="3" fill="#fde68a" stroke="#1e293b" strokeWidth="1.2" />
              <text x="236" y="111" fontSize="12" fontWeight="bold" fill="#0f172a">Λεωφορείο (60)</text>

              <rect x="215" y="130" width="14" height="14" rx="3" fill="#86efac" stroke="#1e293b" strokeWidth="1.2" />
              <text x="236" y="141" fontSize="12" fontWeight="bold" fill="#0f172a">Ποδήλατο (30)</text>
            </svg>
          </div>
        </div>
      ),
      options: ['60°', '75°', '90°', '100°', '120°'],
      correct: '90°',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 125" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Car commuters: 180 - 135 = 45 students (25% of 180), central angle 90 degrees">
              <rect x="20" y="15" width="175" height="55" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="107.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Car Students</text>
              <text x="107.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">180 － 135 ＝ 45</text>

              <rect x="212" y="15" width="175" height="55" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="299.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Share of School</text>
              <text x="299.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">45 / 180 ＝ 1/4 (25%)</text>

              <rect x="405" y="15" width="175" height="55" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.2" />
              <text x="492.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Central Angle</text>
              <text x="492.5" y="57" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">360° : 4 ＝ 90° ⭐</text>

              <text x="300" y="102" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">Each student corresponds to 360° : 180 ＝ 2° ➔ 45 × 2° ＝ 90°</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Students by Car: 180 － (45 ＋ 60 ＋ 30) ＝ 180 － 135 ＝ <strong>45 students</strong>.</div>
            <div>• Fraction of total: <Frac num="45" den="180" /> ＝ <Frac num="1" den="4" /> (25%).</div>
            <div className="text-emerald-700 font-bold text-base">Central angle: <Frac num="1" den="4" /> · 360° ＝ 90°</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 125" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Μαθητές με αυτοκίνητο: 180 - 135 = 45 μαθητές (25% του 180), γωνία 90 μοίρες">
              <rect x="20" y="15" width="175" height="55" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="107.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Μαθητές με Αυτοκίνητο</text>
              <text x="107.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">180 － 135 ＝ 45</text>

              <rect x="212" y="15" width="175" height="55" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="299.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Ποσοστό Σχολείου</text>
              <text x="299.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">45 / 180 ＝ 1/4 (25%)</text>

              <rect x="405" y="15" width="175" height="55" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.2" />
              <text x="492.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Επίκεντρη Γωνία</text>
              <text x="492.5" y="57" fontSize="14.5" fontWeight="black" textAnchor="middle" fill="#15803d">360° : 4 ＝ 90° ⭐</text>

              <text x="300" y="102" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">Κάθε μαθητής αντιστοιχεί σε 360° : 180 ＝ 2° ➔ 45 × 2° ＝ 90°</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Μαθητές με Αυτοκίνητο: 180 － (45 ＋ 60 ＋ 30) ＝ 180 － 135 ＝ <strong>45 μαθητές</strong>.</div>
            <div>• Μέρος του συνόλου: <Frac num="45" den="180" /> ＝ <Frac num="1" den="4" /> (25%).</div>
            <div className="text-emerald-700 font-bold text-base">Επίκεντρη γωνία: <Frac num="1" den="4" /> · 360° ＝ 90°</div>
          </div>
        </div>
      )
    }
  ];
}

const TOTAL_TIME_SECONDS = 90 * 60; // 90 λεπτά

export default function TetartoTestProsomoiosisPage() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];
  const questions = getQuestions(locale);

  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME_SECONDS);
  const [timerEnabled, setTimerEnabled] = useState(true);

  const timerRef = useRef(null);

  // Ανάγνωση του query param `timer` (0 ή 1)
  useEffect(() => {
    if (router.isReady) {
      const { timer } = router.query;
      if (timer === '0') {
        setTimerEnabled(false);
      } else {
        setTimerEnabled(true);
      }
    }
  }, [router.isReady, router.query]);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setScore(0);
  }, [locale]);

  // Αντίστροφη μέτρηση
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

  const handleSelect = (qId, option) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: option }));
  };

  const calculateScore = (currentAnswers) => {
    let s = 0;
    questions.forEach((q) => {
      if (currentAnswers[q.id] === q.correct) {
        s += 2.5; // 2,5 μόρια ανά σωστή απάντηση (20 θέματα = σύνολο 50)
      }
    });
    return s;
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
  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';

  const schemaProtoTest4 = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.schemaHome, item: `${baseUrl}/` },
        { '@type': 'ListItem', position: 2, name: t.schemaHub, item: `${baseUrl}/protipa/protipa` },
        { '@type': 'ListItem', position: 3, name: t.schemaSimHub, item: `${baseUrl}/protipa/test-prosomoiosis` },
        { '@type': 'ListItem', position: 4, name: t.schemaCurrent, item: `${baseUrl}/protipa/04-tetarto-test` }
      ]
    },
    {
      '@type': 'Quiz',
      name: t.schemaQuizName,
      description: t.schemaQuizDesc,
      educationalLevel: t.schemaEduLevel,
      typicalAgeRange: '11-12',
      inLanguage: locale,
      isAccessibleForFree: true,
      provider: {
        '@id': 'https://learnmaths.gr/#organization'
      },
      hasPart: questions.map((q) => {
        const cleanPrompt = extractPlainText(q.prompt, isEn).replace(/\s+/g, ' ').trim();
        const cleanExplain = extractPlainText(q.explain, isEn).replace(/\s+/g, ' ').trim();
        const optStrings = q.options.map((o) => extractPlainText(o, isEn));
        const wrongOpts = optStrings.filter((o) => o !== q.correct);

        return {
          '@type': 'Question',
          eduQuestionType: 'Multiple choice',
          name: t.schemaQuestionName(q.id),
          text: cleanPrompt,
          typicalAgeRange: '11-12',
          acceptedAnswer: {
            '@type': 'Answer',
            text: q.correct,
            answerExplanation: {
              '@type': 'Comment',
              text: cleanExplain
            }
          },
          suggestedAnswer: wrongOpts.map((w, idx) => ({
            '@type': 'Answer',
            position: idx + 1,
            text: w
          }))
        };
      })
    }
  ];

  return (
    <Layout
      title={t.metaTitle}
      description={t.metaDesc}
      schemaData={schemaProtoTest4}
      backUrl="/protipa/test-prosomoiosis"
      backText={t.backText}
      hideFooter={true}
    >
      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] mx-auto px-3 sm:px-6 lg:px-12 2xl:px-16 4k:px-24 py-4 sm:py-6 pb-28 sm:pb-36 overflow-x-hidden text-slate-800 box-border space-y-6">

        {/* HERO BANNER & TIMER HEADER */}
        <div className="bg-gradient-to-br from-indigo-950 via-blue-900 to-sky-900 rounded-3xl p-5 sm:p-7 text-white shadow-lg space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1.5">
              <span className="inline-block bg-white/20 px-3 py-0.5 rounded-full text-[11px] font-black tracking-wider text-sky-200">
                {toCleanUppercase(t.heroBadge)}
              </span>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight">
                {t.heroTitle}
              </h1>
            </div>

            {timerEnabled && (
              <div
                className={`px-4 py-2 rounded-2xl font-mono font-black text-base sm:text-lg flex items-center gap-2 shadow-inner self-stretch sm:self-auto justify-center ${
                  timeLeft < 300 ? 'bg-rose-500 text-white animate-pulse' : 'bg-white text-indigo-950'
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
            <span>📝 {t.answeredLabel} <strong>{answeredCount} {t.of20}</strong></span>
            <span>🎯 {t.scoringLabel} <strong>{t.scoringValue}</strong></span>
            <span>{timerEnabled ? t.timerOn : t.timerOff}</span>
          </div>
        </div>

        {/* FEEDBACK BANNER ΜΕΤΑ ΤΗΝ ΥΠΟΒΟΛΗ */}
        {submitted && (
          <div className="bg-white border-2 border-indigo-300 rounded-3xl p-6 shadow-md text-center space-y-3">
            <span className="text-4xl block">🏆</span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              {t.resultTitle}
            </h2>
            <div className="inline-block bg-indigo-50 border border-indigo-200 px-6 py-2 rounded-2xl">
              <span className="text-xs font-bold text-indigo-800 uppercase block">{t.finalScoreLabel}</span>
              <span className="text-3xl sm:text-4xl font-mono font-black text-indigo-600">
                {score} / 50
              </span>
              <span className="text-xs font-bold text-slate-500 block mt-1">
                {t.correctOutOf(Math.round(score / 2.5))}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
              {t.resultSubtitle}
            </p>
          </div>
        )}

        {/* LIST OF 20 QUESTIONS */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {questions.map((q) => {
            const userChoice = answers[q.id];
            const isCorrect = userChoice === q.correct;

            let cardBorder = 'border-slate-200';
            if (submitted) {
              cardBorder = isCorrect ? 'border-emerald-400 bg-emerald-50/30' : 'border-rose-400 bg-rose-50/30';
            }

            return (
              <div
                key={q.id}
                className={`bg-white rounded-3xl p-5 sm:p-6 border-2 shadow-sm transition-all space-y-4 min-w-0 ${cardBorder}`}
              >
                {/* ΚΕΦΑΛΙΔΑ ΕΡΩΤΗΣΗΣ */}
                <div className="flex justify-between items-center gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="bg-slate-100 text-slate-800 font-mono font-black text-xs px-3 py-1 rounded-xl">
                      {t.questionPrefix} {q.id}
                    </span>
                    <span className="text-[10px] font-black tracking-wider text-slate-400">
                      {toCleanUppercase(q.group)}
                    </span>
                  </div>

                  {submitted && (
                    <span className="text-sm sm:text-base font-black">
                      {isCorrect ? t.pointsEarned : t.pointsZero}
                    </span>
                  )}
                </div>

                {/* ΕΚΦΩΝΗΣΗ */}
                <div className="text-sm sm:text-base text-slate-900 font-bold leading-relaxed break-words [overflow-wrap:anywhere]">
                  {q.prompt}
                </div>

                {/* ΕΠΙΛΟΓΕΣ */}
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
                      btnStyle = 'bg-indigo-600 text-white border-indigo-600 shadow-sm font-black';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() => handleSelect(q.id, optVal)}
                        className={`p-3 rounded-2xl border text-left text-xs sm:text-sm transition flex items-center gap-3 min-w-0 ${btnStyle}`}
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
                        <div className="font-mono font-bold leading-normal flex items-center flex-wrap break-words [overflow-wrap:anywhere] max-w-full">
                          {opt}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* ΕΠΕΞΗΓΗΣΗ: Πάντα στο DOM για SEO (σε <details> πριν την υποβολή, ανοιχτή μετά) */}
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
                      <span className="text-xs font-bold text-indigo-600 group-open:rotate-180 transition-transform">▼</span>
                    )}
                  </summary>
                  <div className="px-3.5 pb-4 sm:px-4 pt-2 border-t border-slate-200/60 font-medium break-words [overflow-wrap:anywhere]">
                    {q.explain}
                  </div>
                </details>
              </div>
            );
          })}

          {/* ΚΟΥΜΠΙ ΥΠΟΒΟΛΗΣ */}
          {!submitted && (
            <div className="flex justify-center pt-4">
              <button
                type="submit"
                className="w-full sm:w-auto bg-[#10b981] hover:bg-[#059669] text-white text-base sm:text-lg font-black px-10 py-4 rounded-2xl shadow-lg transition transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <span>🎯</span>
                <span>{t.submitMainBtn(answeredCount)}</span>
              </button>
            </div>
          )}
        </form>

      </div>

      {/* FIXED BOTTOM SCORE & TIMER BAR */}
      <div className="fixed bottom-0 left-0 w-full bg-slate-900 text-white border-t border-slate-800 shadow-2xl py-3 px-4 sm:px-6 z-50">
        <div className={`${LAYOUT.CONTAINER} flex flex-col sm:flex-row justify-between items-center gap-3`}>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="bg-amber-400 text-slate-950 font-black px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-mono shadow-xs">
              {submitted ? t.barScore(score) : t.barAnswered(answeredCount)}
            </div>
            {submitted ? (
              <span className="text-xs font-bold text-slate-300">
                {t.barPercent} <strong className="text-emerald-400">{Math.round((score / 50) * 100)}%</strong>
              </span>
            ) : (
              <span className="text-xs text-slate-300">
                {t.barRemaining} <strong>{20 - answeredCount}</strong>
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