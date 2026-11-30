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
    return extractPlainText(node.props.children, isEn);
  }
  return '';
}

const I18N = {
  el: {
    metaTitle: 'Ενδεικτικά Θέματα Προτύπων 2026 – 3ο Τεστ Προσομοίωσης | LearnMaths.gr',
    metaDesc: '3ο Τεστ Προσομοίωσης με ενδεικτικά θέματα Προτύπων 2026 στα Μαθηματικά: 20 ερωτήσεις πολλαπλής επιλογής, χρονόμετρο 90 λεπτών, βαθμολογία 0–50 και αναλυτικές λύσεις.',
    backText: 'Τεστ Προσομοίωσης 2026',
    heroBadge: 'ΕΝΔΕΙΚΤΙΚΑ ΘΕΜΑΤΑ ΠΡΟΤΥΠΩΝ 2026 • 3Ο ΤΕΣΤ (20 ΘΕΜΑΤΑ)',
    heroTitle: 'Ενδεικτικά Θέματα Προτύπων 2026 – 3ο Τεστ Προσομοίωσης',
    heroSubtitle: 'Εξασκήσου σε 20 προχωρημένα ενδεικτικά θέματα Μαθηματικών για τις εξετάσεις των Προτύπων Σχολείων 2026 με αναλυτικές λύσεις, γεωμετρικά & λογικά σχήματα και πολλαπλούς τρόπους επίλυσης.',
    answeredLabel: 'Απαντημένες:',
    of20: 'από 20',
    scoringLabel: 'Βαθμολογία:',
    scoringValue: '2,5 μόρια / σωστό (Άριστα: 50)',
    timerOn: "⏳ Χρονόμετρο: Ενεργό (90')",
    timerOff: '⏳ Χρονόμετρο: Ανενεργό',
    resultTitle: 'Ολοκλήρωση 3ου Τεστ Προσομοίωσης!',
    finalScoreLabel: 'Τελικό Σκορ',
    correctOutOf: (c) => `(${c} σωστές στις 20 ερωτήσεις)`,
    resultSubtitle: 'Δες παρακάτω αναλυτικά ποιες ερωτήσεις απάντησες σωστά (✅) ή λάθος (❌) μαζί με την αναλυτική μαθηματική λύση και τα σχήματα για κάθε θέμα.',
    questionPrefix: 'Θέμα',
    groupA: 'ΟΜΑΔΑ Α (4 ΕΠΙΛΟΓΕΣ)',
    groupB: 'ΟΜΑΔΑ Β (5 ΕΠΙΛΟΓΕΣ)',
    pointsEarned: '✅ +2,5 μόρια',
    pointsZero: '❌ 0 μόρια',
    explainTitleSubmitted: 'Μαθηματική Επεξήγηση:',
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
    schemaCurrent: '3ο Τεστ Προσομοίωσης – Ενδεικτικά Θέματα 2026',
    schemaQuizName: 'Ενδεικτικά Θέματα Προτύπων 2026 – 3ο Τεστ Προσομοίωσης Μαθηματικών',
    schemaQuizDesc: '3ο Διαγνωστικό Τεστ Προσομοίωσης με ενδεικτικά θέματα Μαθηματικών για τα Πρότυπα Σχολεία 2026: 20 ερωτήσεις πολλαπλής επιλογής, βαθμολογία 0–50 και αναλυτικές λύσεις με SVG σχήματα.',
    schemaEduLevel: "ΣΤ' Δημοτικού",
    schemaQuestionName: (id) => `Ενδεικτικό Θέμα ${id} (3ο Τεστ) - Πρότυπα 2026`
  },
  en: {
    metaTitle: 'Model Schools 2026 Practice – Mock Test 3 | LearnMaths.gr',
    metaDesc: 'Practice with Mock Test 3 of 2026 Model School Mathematics problems: 20 multiple-choice questions, 90-minute timer, 0–50 grading, and step-by-step solutions.',
    backText: 'Mock Tests 2026',
    heroBadge: 'MODEL SCHOOLS 2026 PRACTICE • MOCK TEST 3 (20 QUESTIONS)',
    heroTitle: 'Model Schools 2026 Practice – Mock Test 3',
    heroSubtitle: 'Practice with 20 advanced Model School Mathematics problems for the 2026 entrance exams with detailed solutions, geometric & logical diagrams, and multiple solution methods.',
    answeredLabel: 'Answered:',
    of20: 'of 20',
    scoringLabel: 'Scoring:',
    scoringValue: '2.5 pts / correct (Max: 50)',
    timerOn: "⏳ Timer: Active (90')",
    timerOff: '⏳ Timer: Disabled',
    resultTitle: 'Mock Test 3 Completed!',
    finalScoreLabel: 'Final Score',
    correctOutOf: (c) => `(${c} correct out of 20 questions)`,
    resultSubtitle: 'Review below which questions you answered correctly (✅) or incorrectly (❌), along with the full mathematical explanation and diagrams for each problem.',
    questionPrefix: 'Question',
    groupA: 'GROUP A (4 CHOICES)',
    groupB: 'GROUP B (5 CHOICES)',
    pointsEarned: '✅ +2.5 pts',
    pointsZero: '❌ 0 pts',
    explainTitleSubmitted: 'Mathematical Explanation:',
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
    schemaCurrent: 'Mock Test 3 – 2026 Practice Set',
    schemaQuizName: 'Model Schools 2026 Practice – Mathematics Mock Test 3',
    schemaQuizDesc: '3rd Diagnostic Mock Test with 2026 Model School Mathematics practice problems: 20 multiple-choice questions, 0–50 score, and step-by-step solutions with SVG diagrams.',
    schemaEduLevel: 'Grade 6',
    schemaQuestionName: (id) => `Practice Question ${id} (Test 3) - Model Schools 2026`
  }
};

function getQuestions(locale) {
  const isEn = locale === 'en';
  const groupA = isEn ? 'GROUP A (4 CHOICES)' : 'ΟΜΑΔΑ Α (4 ΕΠΙΛΟΓΕΣ)';
  const groupB = isEn ? 'GROUP B (5 CHOICES)' : 'ΟΜΑΔΑ Β (5 ΕΠΙΛΟΓΕΣ)';

  return [
    {
      id: 1,
      group: groupA,
      prompt: isEn ? (
        <div className="space-y-2">
          <p>Calculate the value of the following numerical expression:</p>
          <div className="font-mono text-sm sm:text-base flex items-center flex-wrap gap-x-1.5 gap-y-2 pt-0.5">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              A ＝ (<Pow base="2" exp="4" /> － 2 · 3) : 0.5 ＋ (1.5 · 4 － <Pow base="2" exp="2" />) : 0.25 － <Pow base="3" exp="0" />
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <p>Υπολογίστε την τιμή της παρακάτω αριθμητικής παράστασης:</p>
          <div className="font-mono text-sm sm:text-base flex items-center flex-wrap gap-x-1.5 gap-y-2 pt-0.5">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              Α ＝ (<Pow base="2" exp="4" /> － 2 · 3) : 0,5 ＋ (1,5 · 4 － <Pow base="2" exp="2" />) : 0,25 － <Pow base="3" exp="0" />
            </span>
          </div>
        </div>
      ),
      options: ['25', '27', '29', '31'],
      correct: '27',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• First bracket: (<Pow base="2" exp="4" /> － 6) ＝ 16 － 6 ＝ 10 ➔ 10 : 0.5 ＝ <strong>20</strong>.</div>
            <div>• Second bracket: (6 － <Pow base="2" exp="2" />) ＝ 6 － 4 ＝ 2 ➔ 2 : 0.25 ＝ <strong>8</strong>.</div>
            <div>• Power: <Pow base="3" exp="0" /> ＝ <strong>1</strong>.</div>
            <div className="pt-1 border-t border-slate-200 text-emerald-700 font-bold text-base">
              A ＝ 20 ＋ 8 － 1 ＝ 27
            </div>
          </div>
          <p>Therefore, the value of the expression is <strong>27</strong>.</p>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Πρώτη παρένθεση: (<Pow base="2" exp="4" /> － 6) ＝ 16 － 6 ＝ 10 ➔ 10 : 0,5 ＝ <strong>20</strong>.</div>
            <div>• Δεύτερη παρένθεση: (6 － <Pow base="2" exp="2" />) ＝ 6 － 4 ＝ 2 ➔ 2 : 0,25 ＝ <strong>8</strong>.</div>
            <div>• Δύναμη: <Pow base="3" exp="0" /> ＝ <strong>1</strong>.</div>
            <div className="pt-1 border-t border-slate-200 text-emerald-700 font-bold text-base">
              Α ＝ 20 ＋ 8 － 1 ＝ 27
            </div>
          </div>
          <p>Επομένως, η τιμή της παράστασης είναι το <strong>27</strong>.</p>
        </div>
      )
    },
    {
      id: 2,
      group: groupA,
      prompt: isEn
        ? 'In the page numbers of a book from page 1 to page 150 inclusive, how many times does the digit 5 appear in total?'
        : 'Στις σελίδες ενός βιβλίου από τη σελίδα 1 έως και τη σελίδα 150, πόσες φορές συνολικά εμφανίζεται το ψηφίο 5 στην αρίθμηση;',
      options: ['25', '28', '26', '15'],
      correct: '26',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Units digit 5: 5, 15, 25, ..., 145 ➔ <strong>15 times</strong>.</div>
            <div>• Tens digit 5: 50–59 (10 times) ＋ 150 (1 time) ➔ <strong>11 times</strong>.</div>
            <div className="pt-1 border-t border-slate-200 text-emerald-700 font-bold text-base">
              Total: 15 ＋ 11 ＝ 26 times
            </div>
          </div>
          <p>Therefore, the digit 5 appears <strong>26 times</strong> in total.</p>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Ψηφίο μονάδων 5: 5, 15, 25, ..., 145 ➔ <strong>15 φορές</strong>.</div>
            <div>• Ψηφίο δεκάδων 5: 50–59 (10 φορές) ＋ 150 (1 φορά) ➔ <strong>11 φορές</strong>.</div>
            <div className="pt-1 border-t border-slate-200 text-emerald-700 font-bold text-base">
              Σύνολο: 15 ＋ 11 ＝ 26 φορές
            </div>
          </div>
          <p>Επομένως, το ψηφίο 5 εμφανίζεται συνολικά <strong>26 φορές</strong>.</p>
        </div>
      )
    },
    {
      id: 3,
      group: groupA,
      prompt: isEn ? (
        <span>
          On the number line, point M lies between the fractions <Frac num="1" den="3" /> and <Frac num="5" den="6" />. If the distance of point M from <Frac num="1" den="3" /> is twice its distance from <Frac num="5" den="6" />, which fraction does M represent?
        </span>
      ) : (
        <span>
          Στην αριθμογραμμή, το σημείο Μ βρίσκεται ανάμεσα στα κλάσματα <Frac num="1" den="3" /> και <Frac num="5" den="6" />. Αν η απόσταση του σημείου Μ από το <Frac num="1" den="3" /> είναι διπλάσια από την απόστασή του από το <Frac num="5" den="6" />, ποιο κλάσμα παριστάνει το Μ;
        </span>
      ),
      options: [
        <Frac num="1" den="2" />,
        <Frac num="7" den="12" />,
        <Frac num="2" den="3" />,
        <Frac num="3" den="4" />
      ],
      correct: '2/3',
      explain: isEn ? (
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 sm:p-4 rounded-2xl border border-slate-200/90 my-2">
            <svg
              viewBox="0 0 600 130"
              className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans"
              role="img"
              aria-label="Number line from 1/3 to 5/6 with point M at 2/3"
            >
              <line x1="50" y1="68" x2="550" y2="68" stroke="#334155" strokeWidth="2.5" />
              <circle cx="100" cy="68" r="5" fill="#2563eb" />
              <text x="100" y="38" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1e293b">1/3 (2/6)</text>

              <circle cx="400" cy="68" r="6.5" fill="#16a34a" />
              <text x="400" y="38" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">M ＝ 2/3 (4/6)</text>

              <circle cx="500" cy="68" r="5" fill="#2563eb" />
              <text x="500" y="38" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1e293b">5/6</text>

              <text x="250" y="96" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">2 parts (2/6)</text>
              <text x="450" y="96" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#15803d">1 part (1/6)</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Total interval: <Frac num="5" den="6" /> － <Frac num="2" den="6" /> ＝ <Frac num="3" den="6" /> (3 equal parts of <Frac num="1" den="6" />).</div>
            <div>• Ratio of distances 2 : 1 means 2 parts from <Frac num="1" den="3" /> and 1 part from <Frac num="5" den="6" />.</div>
            <div className="text-emerald-700 font-bold text-base">
              M ＝ <Frac num="5" den="6" /> － <Frac num="1" den="6" /> ＝ <Frac num="4" den="6" /> ＝ <Frac num="2" den="3" />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 sm:p-4 rounded-2xl border border-slate-200/90 my-2">
            <svg
              viewBox="0 0 600 130"
              className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans"
              role="img"
              aria-label="Αριθμογραμμή από 1/3 έως 5/6 με το σημείο Μ στο 2/3"
            >
              <line x1="50" y1="68" x2="550" y2="68" stroke="#334155" strokeWidth="2.5" />
              <circle cx="100" cy="68" r="5" fill="#2563eb" />
              <text x="100" y="38" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1e293b">1/3 (2/6)</text>

              <circle cx="400" cy="68" r="6.5" fill="#16a34a" />
              <text x="400" y="38" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">Μ ＝ 2/3 (4/6)</text>

              <circle cx="500" cy="68" r="5" fill="#2563eb" />
              <text x="500" y="38" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1e293b">5/6</text>

              <text x="250" y="96" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">2 μέρη (2/6)</text>
              <text x="450" y="96" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#15803d">1 μέρος (1/6)</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Συνολικό διάστημα: <Frac num="5" den="6" /> － <Frac num="2" den="6" /> ＝ <Frac num="3" den="6" /> (3 ίσα μέρη των <Frac num="1" den="6" />).</div>
            <div>• Λόγος αποστάσεων 2 : 1 σημαίνει 2 μέρη από το <Frac num="1" den="3" /> και 1 μέρος από το <Frac num="5" den="6" />.</div>
            <div className="text-emerald-700 font-bold text-base">
              Μ ＝ <Frac num="5" den="6" /> － <Frac num="1" den="6" /> ＝ <Frac num="4" den="6" /> ＝ <Frac num="2" den="3" />
            </div>
          </div>
        </div>
      )
    },
    {
      id: 4,
      group: groupA,
      prompt: isEn
        ? 'In the diagram, the two-pan balance scale is in exact equilibrium. On the left pan there are 3 identical apples and a 50 g weight. On the right pan there is 1 identical apple and a 350 g weight. How many grams does each apple weigh?'
        : 'Στο διπλανό σχήμα, η ζυγαριά με δύο δίσκους ισορροπεί απόλυτα. Στον αριστερό δίσκο υπάρχουν 3 ίδια μήλα και ένα σταθμό 50 γραμμαρίων. Στον δεξιό δίσκο υπάρχει 1 ίδιο μήλο και ένα σταθμό 350 γραμμαρίων. Πόσα γραμμάρια ζυγίζει το κάθε μήλο;',
      options: ['100 g', '120 g', '150 g', '200 g'],
      correct: '150 g',
      explain: isEn ? (
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 sm:p-4 rounded-2xl border border-slate-200/90 my-2">
            <svg
              viewBox="0 0 600 150"
              className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans"
              role="img"
              aria-label="Balanced scale with 3 apples and 50g on the left and 1 apple and 350g on the right"
            >
              <line x1="120" y1="65" x2="480" y2="65" stroke="#0f172a" strokeWidth="4" />
              <polygon points="300,65 282,125 318,125" fill="#64748b" />
              <rect x="85" y="42" width="160" height="20" rx="6" fill="#fef2f2" stroke="#dc2626" strokeWidth="2" />
              <text x="165" y="56" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#991b1b">3 Apples ＋ 50 g</text>
              <rect x="355" y="42" width="160" height="20" rx="6" fill="#eff6ff" stroke="#2563eb" strokeWidth="2" />
              <text x="435" y="56" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#1e40af">1 Apple ＋ 350 g</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Remove 1 apple from both sides: 2 apples ＋ 50 g ＝ 350 g.</div>
            <div>• Subtract 50 g from both sides: 2 apples ＝ 300 g.</div>
            <div className="text-emerald-700 font-bold text-base">1 apple ＝ 300 : 2 ＝ 150 g</div>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 sm:p-4 rounded-2xl border border-slate-200/90 my-2">
            <svg
              viewBox="0 0 600 150"
              className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans"
              role="img"
              aria-label="Ζυγαριά σε ισορροπία με 3 μήλα και 50g αριστερά και 1 μήλο και 350g δεξιά"
            >
              <line x1="120" y1="65" x2="480" y2="65" stroke="#0f172a" strokeWidth="4" />
              <polygon points="300,65 282,125 318,125" fill="#64748b" />
              <rect x="85" y="42" width="160" height="20" rx="6" fill="#fef2f2" stroke="#dc2626" strokeWidth="2" />
              <text x="165" y="56" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#991b1b">3 Μήλα ＋ 50 g</text>
              <rect x="355" y="42" width="160" height="20" rx="6" fill="#eff6ff" stroke="#2563eb" strokeWidth="2" />
              <text x="435" y="56" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#1e40af">1 Μήλο ＋ 350 g</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Αφαιρούμε 1 μήλο και από τους δύο δίσκους: 2 μήλα ＋ 50 g ＝ 350 g.</div>
            <div>• Αφαιρούμε 50 g από κάθε πλευρά: 2 μήλα ＝ 300 g.</div>
            <div className="text-emerald-700 font-bold text-base">1 μήλο ＝ 300 : 2 ＝ 150 g</div>
          </div>
        </div>
      )
    },
    {
      id: 5,
      group: groupA,
      prompt: isEn
        ? 'From a rectangular piece of cardboard measuring 15 cm by 8 cm, we cut from one corner a right triangle with legs 8 cm and 6 cm, as shown in the diagram. What is the area of the remaining cardboard?'
        : 'Από ένα ορθογώνιο χαρτόνι με διαστάσεις 15 εκ. και 8 εκ., κόβουμε από μία γωνία του ένα ορθογώνιο τρίγωνο με κάθετες πλευρές 8 εκ. και 6 εκ., όπως φαίνεται στο διπλανό σχήμα. Ποιο είναι το εμβαδόν του χαρτονιού που απομένει;',
      options: isEn
        ? ['120 sq. cm.', '96 sq. cm.', '72 sq. cm.', '104 sq. cm.']
        : ['120 τ.εκ.', '96 τ.εκ.', '72 τ.εκ.', '104 τ.εκ.'],
      correct: isEn ? '96 sq. cm.' : '96 τ.εκ.',
      explain: isEn ? (
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 sm:p-4 rounded-2xl border border-slate-200/90 my-2">
            <svg
              viewBox="0 0 560 175"
              className="w-full h-auto max-w-[560px] mx-auto block select-none font-sans"
              role="img"
              aria-label="15 cm by 8 cm rectangle with a 6 cm by 8 cm corner triangle cut out"
            >
              <rect x="90" y="25" width="360" height="110" fill="#dcfce7" stroke="#15803d" strokeWidth="2.5" />
              <polygon points="316,25 450,25 450,135" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" strokeDasharray="4 3" />
              <text x="200" y="86" fontSize="14" fontWeight="bold" textAnchor="middle" fill="#166534">Remaining (96 sq. cm.)</text>
              <text x="405" y="65" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#991b1b">Cut (24)</text>
              <text x="270" y="154" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">15 cm</text>
              <text x="55" y="85" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">8 cm</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Rectangle area: 15 · 8 ＝ <strong>120 sq. cm.</strong></div>
            <div>• Cut right triangle area: <Frac num="8 · 6" den="2" /> ＝ <strong>24 sq. cm.</strong></div>
            <div className="text-emerald-700 font-bold text-base">Remaining area: 120 － 24 ＝ 96 sq. cm.</div>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 sm:p-4 rounded-2xl border border-slate-200/90 my-2">
            <svg
              viewBox="0 0 560 175"
              className="w-full h-auto max-w-[560px] mx-auto block select-none font-sans"
              role="img"
              aria-label="Ορθογώνιο 15 εκ. επί 8 εκ. με αποκοπή τριγώνου διαστάσεων 8 εκ. και 6 εκ."
            >
              <rect x="90" y="25" width="360" height="110" fill="#dcfce7" stroke="#15803d" strokeWidth="2.5" />
              <polygon points="316,25 450,25 450,135" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" strokeDasharray="4 3" />
              <text x="200" y="86" fontSize="14" fontWeight="bold" textAnchor="middle" fill="#166534">Υπόλοιπο (96 τ.εκ.)</text>
              <text x="405" y="65" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#991b1b">Κοπή (24)</text>
              <text x="270" y="154" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">15 εκ.</text>
              <text x="52" y="85" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">8 εκ.</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Εμβαδόν ορθογωνίου: 15 · 8 ＝ <strong>120 τ.εκ.</strong></div>
            <div>• Εμβαδόν ορθογώνιου τριγώνου: <Frac num="8 · 6" den="2" /> ＝ <strong>24 τ.εκ.</strong></div>
            <div className="text-emerald-700 font-bold text-base">Υπόλοιπο εμβαδόν: 120 － 24 ＝ 96 τ.εκ.</div>
          </div>
        </div>
      )
    },
    {
      id: 6,
      group: groupA,
      prompt: isEn
        ? 'In a club of 100 children, 60% are boys and 40% are girls. If 30% of the boys and 50% of the girls do swimming, what is the overall percentage (%) of children in the club who do swimming?'
        : 'Σε έναν όμιλο 100 παιδιών, το 60% είναι αγόρια και το 40% είναι κορίτσια. Αν το 30% των αγοριών και το 50% των κοριτσιών ασχολούνται με την κολύμβηση, ποιο είναι το συνολικό ποσοστό (%) των παιδιών του ομίλου που ασχολούνται με την κολύμβηση;',
      options: ['35%', '38%', '40%', '42%'],
      correct: '38%',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Boys swimming: 30% of 60 ＝ <strong>18 boys</strong>.</div>
            <div>• Girls swimming: 50% of 40 ＝ <strong>20 girls</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">
              Total swimmers: 18 ＋ 20 ＝ 38 out of 100 ＝ 38%
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Αγόρια στην κολύμβηση: 30% των 60 ＝ <strong>18 αγόρια</strong>.</div>
            <div>• Κορίτσια στην κολύμβηση: 50% των 40 ＝ <strong>20 κορίτσια</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">
              Σύνολο κολύμβησης: 18 ＋ 20 ＝ 38 στα 100 ＝ 38%
            </div>
          </div>
        </div>
      )
    },
    {
      id: 7,
      group: groupA,
      prompt: isEn
        ? 'What is the immediately following year after 2026 that is written using exclusively distinct even digits?'
        : 'Ποιο είναι το αμέσως επόμενο έτος μετά το 2026, το οποίο γράφεται χρησιμοποιώντας αποκλειστικά διαφορετικά μεταξύ τους άρτια ψηφία;',
      options: ['2042', '2046', '2048', '2064'],
      correct: '2046',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Even digits are 0, 2, 4, 6, 8.</div>
            <div>• 2042 has digit 2 twice (not distinct).</div>
            <div className="text-emerald-700 font-bold text-base">
              2046 uses digits 2, 0, 4, 6 (all distinct and even) ➔ 2046
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Τα άρτια ψηφία είναι τα 0, 2, 4, 6, 8.</div>
            <div>• Το 2042 επαναλαμβάνει το ψηφίο 2 (δεν είναι όλα διαφορετικά).</div>
            <div className="text-emerald-700 font-bold text-base">
              Το 2046 έχει τα ψηφία 2, 0, 4, 6 (όλα άρτια και διαφορετικά) ➔ 2046
            </div>
          </div>
        </div>
      )
    },
    {
      id: 8,
      group: groupA,
      prompt: isEn
        ? 'A basketball player scored an average of 18 points in the first 4 games. In the 5th game they scored 28 points. How many points must they score in the 6th game so that their average across all 6 games becomes exactly 21 points?'
        : 'Ένας μπασκετμπολίστας στους 4 πρώτους αγώνες πέτυχε κατά μέσο όρο 18 πόντους. Στον 5ο αγώνα πέτυχε 28 πόντους. Πόσους πόντους πρέπει να πετύχει στον 6ο αγώνα, ώστε ο μέσος όρος του και στους 6 αγώνες να γίνει ακριβώς 21 πόντοι;',
      options: ['22', '24', '26', '28'],
      correct: '26',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Sum of first 4 games: 4 · 18 ＝ <strong>72 points</strong>.</div>
            <div>• Sum of first 5 games: 72 ＋ 28 ＝ <strong>100 points</strong>.</div>
            <div>• Target total for 6 games: 6 · 21 ＝ <strong>126 points</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">6th game points: 126 － 100 ＝ 26</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Άθροισμα 4 πρώτων αγώνων: 4 · 18 ＝ <strong>72 πόντοι</strong>.</div>
            <div>• Άθροισμα 5 πρώτων αγώνων: 72 ＋ 28 ＝ <strong>100 πόντοι</strong>.</div>
            <div>• Στόχος αθροίσματος σε 6 αγώνες: 6 · 21 ＝ <strong>126 πόντοι</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Πόντοι 6ου αγώνα: 126 － 100 ＝ 26</div>
          </div>
        </div>
      )
    },
    {
      id: 9,
      group: groupA,
      prompt: isEn ? (
        <span>
          We stack cubes in layers forming a solid square pyramid with 6 layers. The top 1st layer (apex) has 1 cube (<Pow base="1" exp="2" />), the 2nd layer has 4 cubes (<Pow base="2" exp="2" />), the 3rd layer has 9 cubes (<Pow base="3" exp="2" />), and so on. How many cubes are needed in total for the entire 6-layer pyramid?
        </span>
      ) : (
        <span>
          Στοιβάζουμε κύβους σε επίπεδα σχηματίζοντας μία συμπαγή τετραγωνική πυραμίδα με 6 επίπεδα. Στο ανώτερο 1ο επίπεδο (κορυφή) υπάρχει 1 κύβος (<Pow base="1" exp="2" />), στο 2ο επίπεδο 4 κύβοι (<Pow base="2" exp="2" />), στο 3ο επίπεδο 9 κύβοι (<Pow base="3" exp="2" />) κ.ο.κ. Πόσοι κύβοι χρειάζονται συνολικά για ολόκληρη την πυραμίδα των 6 επιπέδων;
        </span>
      ),
      options: ['77', '85', '91', '98'],
      correct: '91',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Sum of squares from <Pow base="1" exp="2" /> to <Pow base="6" exp="2" />:</div>
            <div>1 ＋ 4 ＋ 9 ＋ 16 ＋ 25 ＋ 36 ＝ <strong className="text-emerald-700 text-base">91 cubes</strong>.</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Άθροισμα τετραγώνων από <Pow base="1" exp="2" /> έως <Pow base="6" exp="2" />:</div>
            <div>1 ＋ 4 ＋ 9 ＋ 16 ＋ 25 ＋ 36 ＝ <strong className="text-emerald-700 text-base">91 κύβοι</strong>.</div>
          </div>
        </div>
      )
    },
    {
      id: 10,
      group: groupA,
      prompt: isEn
        ? 'An express train travels at a constant speed and covers 36 kilometers in 18 minutes. How long will it take to travel a distance of 270 kilometers?'
        : 'Ένα τρένο ταχείας κυκλοφορίας κινείται με σταθερή ταχύτητα και διανύει 36 χιλιόμετρα σε 18 λεπτά. Πόση ώρα θα χρειαστεί για να διανύσει μια απόσταση 270 χιλιομέτρων;',
      options: isEn
        ? ['2 hours', '2 hours and 15 minutes', '2 hours and 25 minutes', '2 hours and 30 minutes']
        : ['2 ώρες', '2 ώρες και 15 λεπτά', '2 ώρες και 25 λεπτά', '2 ώρες και 30 λεπτά'],
      correct: isEn ? '2 hours and 15 minutes' : '2 ώρες και 15 λεπτά',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Speed: 36 km in 18 min ➔ <strong>2 km per minute</strong> (or 120 km/h).</div>
            <div>• Time for 270 km: 270 : 2 ＝ <strong>135 minutes</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">
              135 min ＝ 120 min ＋ 15 min ＝ 2 hours and 15 minutes
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Ταχύτητα: 36 χλμ. σε 18 λεπτά ➔ <strong>2 χλμ. ανά λεπτό</strong> (ή 120 χλμ./ώρα).</div>
            <div>• Χρόνος για 270 χλμ.: 270 : 2 ＝ <strong>135 λεπτά</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">
              135 λεπτά ＝ 120 λεπτά ＋ 15 λεπτά ＝ 2 ώρες και 15 λεπτά
            </div>
          </div>
        </div>
      )
    },
    {
      id: 11,
      group: groupB,
      prompt: isEn
        ? 'Three children, Anna, Meni, and Alfred, built towers out of blocks. Anna’s tower is three times as tall as Meni’s. Alfred’s tower is 0.7 cm taller than Anna’s. If the total height of all three towers together is 7.7 cm, what is the height of Anna’s tower?'
        : 'Τρία παιδιά, η Άννα, η Μένη και ο Άλφρεντ, έφτιαξαν πύργους με κυβάκια. Ο πύργος της Άννας έχει τριπλάσιο ύψος από αυτόν της Μένης. Ο πύργος του Άλφρεντ είναι ψηλότερος από της Άννας κατά 0,7 εκ. Αν το συνολικό ύψος και των τριών πύργων μαζί είναι 7,7 εκ., ποιο είναι το ύψος του πύργου της Άννας;',
      options: isEn
        ? ['1.0 cm', '2.1 cm', '3.0 cm', '3.7 cm', '4.2 cm']
        : ['1,0 εκ.', '2,1 εκ.', '3,0 εκ.', '3,7 εκ.', '4,2 εκ.'],
      correct: isEn ? '3.0 cm' : '3,0 εκ.',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Meni ＝ x, Anna ＝ 3x, Alfred ＝ 3x ＋ 0.7.</div>
            <div>• Total: x ＋ 3x ＋ (3x ＋ 0.7) ＝ 7.7 ➔ 7x ＝ 7.0 ➔ x ＝ 1.0 cm.</div>
            <div className="text-emerald-700 font-bold text-base">Anna’s tower: 3 · 1.0 ＝ 3.0 cm</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Μένη ＝ χ, Άννα ＝ 3χ, Άλφρεντ ＝ 3χ ＋ 0,7.</div>
            <div>• Σύνολο: χ ＋ 3χ ＋ (3χ ＋ 0,7) ＝ 7,7 ➔ 7χ ＝ 7,0 ➔ χ ＝ 1,0 εκ.</div>
            <div className="text-emerald-700 font-bold text-base">Πύργος Άννας: 3 · 1,0 ＝ 3,0 εκ.</div>
          </div>
        </div>
      )
    },
    {
      id: 12,
      group: groupB,
      prompt: isEn
        ? 'A large rectangle is divided by two lines parallel to its sides into 4 smaller rectangles, as shown in the diagram. The areas of three of them are 12 sq. cm., 18 sq. cm., and 30 sq. cm. What is the area of the fourth rectangle?'
        : 'Ένα μεγάλο ορθογώνιο χωρίζεται με δύο ευθείες παράλληλες προς τις πλευρές του σε 4 μικρότερα ορθογώνια, όπως φαίνεται στο διπλανό σχήμα. Τα εμβαδά των τριών εξ αυτών είναι 12 τ.εκ., 18 τ.εκ. και 30 τ.εκ. Ποιο είναι το εμβαδόν του τέταρτου ορθογωνίου;',
      options: isEn
        ? ['36 sq. cm.', '40 sq. cm.', '45 sq. cm.', '50 sq. cm.', '60 sq. cm.']
        : ['36 τ.εκ.', '40 τ.εκ.', '45 τ.εκ.', '50 τ.εκ.', '60 τ.εκ.'],
      correct: isEn ? '45 sq. cm.' : '45 τ.εκ.',
      explain: isEn ? (
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 sm:p-4 rounded-2xl border border-slate-200/90 my-2">
            <svg
              viewBox="0 0 520 170"
              className="w-full h-auto max-w-[520px] mx-auto block select-none font-sans"
              role="img"
              aria-label="2 by 2 grid of rectangles with areas 12, 18, 30, and x"
            >
              <rect x="60" y="20" width="400" height="130" fill="#f8fafc" stroke="#0f172a" strokeWidth="2.5" />
              <line x1="260" y1="20" x2="260" y2="150" stroke="#0f172a" strokeWidth="2" />
              <line x1="60" y1="85" x2="460" y2="85" stroke="#0f172a" strokeWidth="2" />
              <text x="160" y="57" fontSize="14" fontWeight="bold" textAnchor="middle" fill="#1e293b">12</text>
              <text x="360" y="57" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">x ＝ 45</text>
              <text x="160" y="122" fontSize="14" fontWeight="bold" textAnchor="middle" fill="#1e293b">30</text>
              <text x="360" y="122" fontSize="14" fontWeight="bold" textAnchor="middle" fill="#1e293b">18</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• In a 2×2 grid of rectangles sharing side lengths, opposite products are equal:</div>
            <div className="text-emerald-700 font-bold text-base">
              12 · x ＝ 30 · 18 ＝ 540 ➔ x ＝ 540 : 12 ＝ 45 sq. cm.
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 sm:p-4 rounded-2xl border border-slate-200/90 my-2">
            <svg
              viewBox="0 0 520 170"
              className="w-full h-auto max-w-[520px] mx-auto block select-none font-sans"
              role="img"
              aria-label="Πλέγμα 2x2 ορθογωνίων με εμβαδά 12, 18, 30 και χ"
            >
              <rect x="60" y="20" width="400" height="130" fill="#f8fafc" stroke="#0f172a" strokeWidth="2.5" />
              <line x1="260" y1="20" x2="260" y2="150" stroke="#0f172a" strokeWidth="2" />
              <line x1="60" y1="85" x2="460" y2="85" stroke="#0f172a" strokeWidth="2" />
              <text x="160" y="57" fontSize="14" fontWeight="bold" textAnchor="middle" fill="#1e293b">12 τ.εκ.</text>
              <text x="360" y="57" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">χ ＝ 45 τ.εκ.</text>
              <text x="160" y="122" fontSize="14" fontWeight="bold" textAnchor="middle" fill="#1e293b">30 τ.εκ.</text>
              <text x="360" y="122" fontSize="14" fontWeight="bold" textAnchor="middle" fill="#1e293b">18 τ.εκ.</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Σε πλέγμα 2×2 ορθογωνίων με κοινές διαστάσεις, τα διαγώνια γινόμενα εμβαδών είναι ίσα:</div>
            <div className="text-emerald-700 font-bold text-base">
              12 · χ ＝ 30 · 18 ＝ 540 ➔ χ ＝ 540 : 12 ＝ 45 τ.εκ.
            </div>
          </div>
        </div>
      )
    },
    {
      id: 13,
      group: groupB,
      prompt: isEn
        ? 'There are candies in a jar. Antreas and Vasilis take candies alternately as follows: Antreas takes 1 candy, Vasilis 2, then Antreas 3, Vasilis 4, and so on. When Vasilis went to take for the last time, there were not enough candies according to the rule, so he took all the remaining ones. If Vasilis took 21 candies in total, how many candies were originally in the jar?'
        : 'Σε ένα δοχείο υπάρχουν καραμέλες. Ο Αντώνης και ο Βασίλης παίρνουν εναλλάξ καραμέλες ως εξής: Ο Αντώνης παίρνει 1 καραμέλα, ο Βασίλης 2, μετά ο Αντώνης 3, ο Βασίλης 4 κ.ο.κ. Όταν ο Βασίλης πήγε να πάρει για τελευταία φορά, δεν υπήρχαν αρκετές καραμέλες σύμφωνα με τον κανόνα, οπότε πήρε όλες τις υπόλοιπες που είχαν απομείνει. Αν ο Βασίλης πήρε συνολικά 21 καραμέλες, πόσες καραμέλες υπήρχαν αρχικά στο δοχείο;',
      options: ['45', '55', '61', '66', '72'],
      correct: '66',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Sum of consecutive natural numbers up to 11:</div>
            <div className="text-emerald-700 font-bold text-base">
              1 ＋ 2 ＋ 3 ＋ 4 ＋ 5 ＋ 6 ＋ 7 ＋ 8 ＋ 9 ＋ 10 ＋ 11 ＝ 66
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Το άθροισμα των διαδοχικών φυσικών αριθμών έως το 11 δίνει:</div>
            <div className="text-emerald-700 font-bold text-base">
              1 ＋ 2 ＋ 3 ＋ 4 ＋ 5 ＋ 6 ＋ 7 ＋ 8 ＋ 9 ＋ 10 ＋ 11 ＝ 66
            </div>
          </div>
        </div>
      )
    },
    {
      id: 14,
      group: groupB,
      prompt: isEn
        ? 'From a natural number ending in the digit 1, we erase this last digit and obtain a new number. If the difference between the original number and the new number equals 2,026, what is the sum of the digits of the original number?'
        : 'Από έναν φυσικό αριθμό που τελειώνει στο ψηφίο 1, σβήνουμε το τελευταίο αυτό ψηφίο και προκύπτει ένας νέος αριθμός. Αν η διαφορά του αρχικού αριθμού μείον τον νέο αριθμό ισούται με 2.026, ποιο είναι το άθροισμα των ψηφίων του αρχικού αριθμού;',
      options: ['8', '9', '10', '11', '12'],
      correct: '10',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Original number ＝ 10n ＋ 1, new number ＝ n.</div>
            <div>• (10n ＋ 1) － n ＝ 2026 ➔ 9n ＝ 2025 ➔ n ＝ 225.</div>
            <div>• Original number is <strong>2251</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Sum of digits: 2 ＋ 2 ＋ 5 ＋ 1 ＝ 10</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Αρχικός αριθμός ＝ 10ν ＋ 1, νέος αριθμός ＝ ν.</div>
            <div>• (10ν ＋ 1) － ν ＝ 2026 ➔ 9ν ＝ 2025 ➔ ν ＝ 225.</div>
            <div>• Ο αρχικός αριθμός είναι το <strong>2251</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Άθροισμα ψηφίων: 2 ＋ 2 ＋ 5 ＋ 1 ＝ 10</div>
          </div>
        </div>
      )
    },
    {
      id: 15,
      group: groupB,
      prompt: isEn
        ? 'From a large solid wooden cube, we cut and remove a smaller cube from each of its 8 vertices. How does the total surface area of the resulting solid change compared to the original cube?'
        : 'Από έναν μεγάλο ξύλινο συμπαγή κύβο κόβουμε και αφαιρούμε από καθεμία από τις 8 κορυφές του έναν μικρότερο κύβο. Πώς μεταβάλλεται το συνολικό εμβαδόν της εξωτερικής επιφάνειας του στερεού που προκύπτει σε σχέση με τον αρχικό κύβο;',
      options: isEn
        ? ['+8 faces', '-8 faces', '-24 faces', '+16 faces', 'Remains unchanged']
        : ['+8 έδρες', '-8 έδρες', '-24 έδρες', '+16 έδρες', 'Παραμένει αμετάβλητη'],
      correct: isEn ? '+8 faces' : '+8 έδρες',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Each of the 8 corners contributes 1 new exposed face area unit.</div>
            <div className="text-emerald-700 font-bold text-base">Total change: 8 · (＋1 face) ＝ ＋8 faces</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Κάθε μία από τις 8 κορυφές προσθέτει 1 νέα εκτεθειμένη έδρα.</div>
            <div className="text-emerald-700 font-bold text-base">Συνολική μεταβολή: 8 · (＋1 έδρα) ＝ ＋8 έδρες</div>
          </div>
        </div>
      )
    },
    {
      id: 16,
      group: groupB,
      prompt: isEn
        ? 'A collection of photos is placed into an album. If we put 4 photos on each page, 18 photos are left over. If we put 6 photos on each page, 3 pages remain completely empty. How many photos does the collection contain?'
        : 'Μια συλλογή φωτογραφιών τοποθετείται σε άλμπουμ. Αν βάλουμε 4 φωτογραφίες σε κάθε σελίδα, περισσεύουν 18 φωτογραφίες. Αν βάλουμε 6 φωτογραφίες σε κάθε σελίδα, μένουν 3 σελίδες εντελώς κενές. Πόσες φωτογραφίες περιέχει η συλλογή;',
      options: ['54', '72', '84', '90', '108'],
      correct: '90',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Let s be the number of pages: 4s ＋ 18 ＝ 6(s － 3).</div>
            <div>• 4s ＋ 18 ＝ 6s － 18 ➔ 2s ＝ 36 ➔ s ＝ 18 pages.</div>
            <div className="text-emerald-700 font-bold text-base">Photos: 4 · 18 ＋ 18 ＝ 90 photos</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Έστω σ ο αριθμός σελίδων: 4σ ＋ 18 ＝ 6(σ － 3).</div>
            <div>• 4σ ＋ 18 ＝ 6σ － 18 ➔ 2σ ＝ 36 ➔ σ ＝ 18 σελίδες.</div>
            <div className="text-emerald-700 font-bold text-base">Φωτογραφίες: 4 · 18 ＋ 18 ＝ 90 φωτογραφίες</div>
          </div>
        </div>
      )
    },
    {
      id: 17,
      group: groupB,
      prompt: isEn
        ? 'In a school with 120 students, 70% learn English and 50% learn French. If every student learns at least one of the two languages, how many students learn both languages?'
        : 'Σε ένα σχολείο με 120 μαθητές, το 70% μαθαίνει Αγγλικά και το 50% μαθαίνει Γαλλικά. Αν κάθε μαθητής μαθαίνει τουλάχιστον μία από τις δύο γλώσσες, πόσοι μαθητές μαθαίνουν και τις δύο γλώσσες;',
      options: ['12', '18', '24', '30', '36'],
      correct: '24',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• English: 70% of 120 ＝ <strong>84 students</strong>.</div>
            <div>• French: 50% of 120 ＝ <strong>60 students</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">
              Both languages: (84 ＋ 60) － 120 ＝ 144 － 120 ＝ 24 students
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Αγγλικά: 70% των 120 ＝ <strong>84 μαθητές</strong>.</div>
            <div>• Γαλλικά: 50% των 120 ＝ <strong>60 μαθητές</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">
              Και τις δύο γλώσσες: (84 ＋ 60) － 120 ＝ 144 － 120 ＝ 24 μαθητές
            </div>
          </div>
        </div>
      )
    },
    {
      id: 18,
      group: groupB,
      prompt: isEn
        ? 'In the diagram, a square of side 20 cm is given. With its four vertices as centers, 4 equal quarter-circles of radius r ＝ 10 cm are drawn. What is the area of the shaded region between them? (Use π ≈ 3.14).'
        : 'Στο διπλανό σχήμα δίνεται τετράγωνο πλευράς 20 εκ. Με κέντρα τις τέσσερις κορυφές του σχεδιάζονται 4 ίσα τεταρτοκύκλια με ακτίνα r ＝ 10 εκ. Ποιο είναι το εμβαδόν του σκιασμένου χωρίου ανάμεσά τους; (Χρησιμοποιήστε π ≈ 3,14).',
      options: isEn
        ? ['43 sq. cm.', '72 sq. cm.', '86 sq. cm.', '94 sq. cm.', '114 sq. cm.']
        : ['43 τ.εκ.', '72 τ.εκ.', '86 τ.εκ.', '94 τ.εκ.', '114 τ.εκ.'],
      correct: isEn ? '86 sq. cm.' : '86 τ.εκ.',
      explain: isEn ? (
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 sm:p-4 rounded-2xl border border-slate-200/90 my-2">
            <svg
              viewBox="0 0 320 260"
              className="w-full h-auto max-w-[320px] mx-auto block select-none font-sans"
              role="img"
              aria-label="Square of side 20 cm with 4 quarter-circles of radius 10 cm and central shaded region"
            >
              <rect x="70" y="30" width="180" height="180" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
              <path d="M 70 30 L 160 30 A 90 90 0 0 1 70 120 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="1.8" />
              <path d="M 250 30 L 250 120 A 90 90 0 0 1 160 30 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="1.8" />
              <path d="M 250 210 L 160 210 A 90 90 0 0 1 250 120 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="1.8" />
              <path d="M 70 210 L 70 120 A 90 90 0 0 1 160 210 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="1.8" />
              <text x="160" y="124" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0369a1">Shaded</text>
              <text x="160" y="232" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">20 cm</text>
              <text x="38" y="124" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">20 cm</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Square area: <Pow base="20" exp="2" /> ＝ <strong>400 sq. cm.</strong></div>
            <div>• 4 quarter-circles ＝ 1 full circle (r ＝ 10 cm): 3.14 · <Pow base="10" exp="2" /> ＝ <strong>314 sq. cm.</strong></div>
            <div className="text-emerald-700 font-bold text-base">Shaded area: 400 － 314 ＝ 86 sq. cm.</div>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 sm:p-4 rounded-2xl border border-slate-200/90 my-2">
            <svg
              viewBox="0 0 320 260"
              className="w-full h-auto max-w-[320px] mx-auto block select-none font-sans"
              role="img"
              aria-label="Τετράγωνο πλευράς 20 εκ. με 4 τεταρτοκύκλια ακτίνας 10 εκ. και σκιασμένο κεντρικό χωρίο"
            >
              <rect x="70" y="30" width="180" height="180" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
              <path d="M 70 30 L 160 30 A 90 90 0 0 1 70 120 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="1.8" />
              <path d="M 250 30 L 250 120 A 90 90 0 0 1 160 30 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="1.8" />
              <path d="M 250 210 L 160 210 A 90 90 0 0 1 250 120 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="1.8" />
              <path d="M 70 210 L 70 120 A 90 90 0 0 1 160 210 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="1.8" />
              <text x="160" y="124" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0369a1">Σκιασμένο</text>
              <text x="160" y="232" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">20 εκ.</text>
              <text x="36" y="124" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">20 εκ.</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Εμβαδόν τετραγώνου: <Pow base="20" exp="2" /> ＝ <strong>400 τ.εκ.</strong></div>
            <div>• 4 τεταρτοκύκλια ＝ 1 πλήρης κύκλος (r ＝ 10 εκ.): 3,14 · <Pow base="10" exp="2" /> ＝ <strong>314 τ.εκ.</strong></div>
            <div className="text-emerald-700 font-bold text-base">Σκιασμένο εμβαδόν: 400 － 314 ＝ 86 τ.εκ.</div>
          </div>
        </div>
      )
    },
    {
      id: 19,
      group: groupB,
      prompt: isEn
        ? 'A piggy bank contains only €1 and €2 coins. There are 24 coins in total. A €1 coin weighs 7.5 grams, while a €2 coin weighs 8.5 grams. If the total weight of all coins is 195 grams, what is the total monetary value of the coins in the piggy bank?'
        : 'Ένας κουμπαράς περιέχει μόνο κέρματα του 1€ και των 2€. Το σύνολο των κερμάτων είναι 24. Ένα κέρμα του 1€ ζυγίζει 7,5 γραμμάρια, ενώ ένα κέρμα των 2€ ζυγίζει 8,5 γραμμάρια. Αν το συνολικό βάρος όλων των κερμάτων είναι 195 γραμμάρια, ποια είναι η συνολική χρηματική αξία των κερμάτων στον κουμπαρά;',
      options: ['33 €', '36 €', '39 €', '42 €', '45 €'],
      correct: '39 €',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• If all 24 coins were €1: weight ＝ 24 · 7.5 ＝ <strong>180 g</strong>.</div>
            <div>• Extra weight: 195 － 180 ＝ 15 g (each €2 coin adds 8.5 － 7.5 ＝ 1 g) ➔ <strong>15 coins of €2</strong> and <strong>9 coins of €1</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">
              Total value: 9 · 1€ ＋ 15 · 2€ ＝ 9 ＋ 30 ＝ 39 €
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Αν όλα τα 24 κέρματα ήταν του 1€: βάρος ＝ 24 · 7,5 ＝ <strong>180 g</strong>.</div>
            <div>• Διαφορά βάρους: 195 － 180 ＝ 15 g (κάθε κέρμα των 2€ προσθέτει 8,5 － 7,5 ＝ 1 g) ➔ <strong>15 κέρματα των 2€</strong> και <strong>9 κέρματα του 1€</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">
              Συνολική αξία: 9 · 1€ ＋ 15 · 2€ ＝ 9 ＋ 30 ＝ 39 €
            </div>
          </div>
        </div>
      )
    },
    {
      id: 20,
      group: groupB,
      prompt: isEn
        ? 'The pie chart shows student preferences for clubs: Sports 40%, Robotics 25%, Music central angle 54°, and the remaining students chose Theater. How many degrees is the central angle of the Theater sector?'
        : 'Στο κυκλικό διάγραμμα απεικονίζονται οι προτιμήσεις των μαθητών σε ομίλους: Αθλητισμός 40%, Ρομποτική 25%, Μουσική γωνία 54° και οι υπόλοιποι μαθητές επέλεξαν Θέατρο. Πόσες μοίρες είναι η επίκεντρη γωνία του τομέα του Θεάτρου;',
      options: ['50°', '65°', '72°', '80°', '90°'],
      correct: '72°',
      explain: isEn ? (
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 sm:p-4 rounded-2xl border border-slate-200/90 my-2">
            <svg
              viewBox="0 0 360 190"
              className="w-full h-auto max-w-[360px] mx-auto block select-none font-sans"
              role="img"
              aria-label="Pie chart with Sports 40%, Robotics 25%, Music 54 degrees, and Theater 72 degrees"
            >
              <circle cx="95" cy="95" r="68" fill="#dbeafe" stroke="#1e293b" strokeWidth="2" />
              <path d="M 95 95 L 95 27 A 68 68 0 0 1 150 135 Z" fill="#93c5fd" stroke="#1e293b" strokeWidth="1.5" />
              <path d="M 95 95 L 150 135 A 68 68 0 0 1 40 135 Z" fill="#bbf7d0" stroke="#1e293b" strokeWidth="1.5" />
              <text x="190" y="55" fontSize="12" fontWeight="bold" fill="#0f172a">Sports: 40% (144°)</text>
              <text x="190" y="80" fontSize="12" fontWeight="bold" fill="#0f172a">Robotics: 25% (90°)</text>
              <text x="190" y="105" fontSize="12" fontWeight="bold" fill="#0f172a">Music: 54°</text>
              <text x="190" y="132" fontSize="12.5" fontWeight="black" fill="#15803d">Theater: 72°</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Sports: 40% of 360° ＝ <strong>144°</strong>.</div>
            <div>• Robotics: 25% of 360° ＝ <strong>90°</strong>.</div>
            <div>• Music: <strong>54°</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">
              Theater angle: 360° － (144° ＋ 90° ＋ 54°) ＝ 360° － 288° ＝ 72°
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 sm:p-4 rounded-2xl border border-slate-200/90 my-2">
            <svg
              viewBox="0 0 360 190"
              className="w-full h-auto max-w-[360px] mx-auto block select-none font-sans"
              role="img"
              aria-label="Κυκλικό διάγραμμα με Αθλητισμό 40%, Ρομποτική 25%, Μουσική 54 μοίρες και Θέατρο 72 μοίρες"
            >
              <circle cx="95" cy="95" r="68" fill="#dbeafe" stroke="#1e293b" strokeWidth="2" />
              <path d="M 95 95 L 95 27 A 68 68 0 0 1 150 135 Z" fill="#93c5fd" stroke="#1e293b" strokeWidth="1.5" />
              <path d="M 95 95 L 150 135 A 68 68 0 0 1 40 135 Z" fill="#bbf7d0" stroke="#1e293b" strokeWidth="1.5" />
              <text x="185" y="55" fontSize="12" fontWeight="bold" fill="#0f172a">Αθλητισμός: 40% (144°)</text>
              <text x="185" y="80" fontSize="12" fontWeight="bold" fill="#0f172a">Ρομποτική: 25% (90°)</text>
              <text x="185" y="105" fontSize="12" fontWeight="bold" fill="#0f172a">Μουσική: 54°</text>
              <text x="185" y="132" fontSize="12.5" fontWeight="black" fill="#15803d">Θέατρο: 72°</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Αθλητισμός: 40% των 360° ＝ <strong>144°</strong>.</div>
            <div>• Ρομποτική: 25% των 360° ＝ <strong>90°</strong>.</div>
            <div>• Μουσική: <strong>54°</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">
              Γωνία Θεάτρου: 360° － (144° ＋ 90° ＋ 54°) ＝ 360° － 288° ＝ 72°
            </div>
          </div>
        </div>
      )
    }
  ];
}

const TOTAL_TIME_SECONDS = 90 * 60; // 90 λεπτά

export default function TritoTestProsomoiosisPage() {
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

  const schemaProtoTest3 = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.schemaHome, item: `${baseUrl}/` },
        { '@type': 'ListItem', position: 2, name: t.schemaHub, item: `${baseUrl}/protipa/protipa` },
        { '@type': 'ListItem', position: 3, name: t.schemaSimHub, item: `${baseUrl}/protipa/test-prosomoiosis` },
        { '@type': 'ListItem', position: 4, name: t.schemaCurrent, item: `${baseUrl}/protipa/03-trito-test` }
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
      schemaData={schemaProtoTest3}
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
