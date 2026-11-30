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

// 4. Διαδραστικός 3D περιστρεφόμενος κύβος (3x3x3 χωρίς τις 8 κορυφές) για το Θέμα 15
function InteractiveCornerCube3D({ isEn }) {
  const [rotY, setRotY] = useState(-36);
  const [rotX, setRotX] = useState(26);
  const [autoSpin, setAutoSpin] = useState(true);
  const draggingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!autoSpin) return;
    const id = setInterval(() => {
      if (!draggingRef.current) {
        setRotY((prev) => (prev + 1.2) % 360);
      }
    }, 30);
    return () => clearInterval(id);
  }, [autoSpin]);

  const handlePointerDown = (e) => {
    draggingRef.current = true;
    setAutoSpin(false);
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastPosRef.current.x;
    const dy = e.clientY - lastPosRef.current.y;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    setRotY((prev) => prev + dx * 0.7);
    setRotX((prev) => Math.max(-75, Math.min(75, prev - dy * 0.7)));
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  // Δημιουργία των 19 εναπομεινάντων κυβάκων ενός 3x3x3 (όταν λείπουν και οι 8 γωνίες)
  const radY = (rotY * Math.PI) / 180;
  const radX = (rotX * Math.PI) / 180;
  const cosY = Math.cos(radY);
  const sinY = Math.sin(radY);
  const cosX = Math.cos(radX);
  const sinX = Math.sin(radX);

  const project = (x, y, z) => {
    // Περιστροφή γύρω από Y
    const x1 = x * cosY + z * sinY;
    const z1 = -x * sinY + z * cosY;
    // Περιστροφή γύρω από X
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;
    return { x: x1, y: -y2, z: z2 };
  };

  const faces = [];
  const scale = 28;
  const cx = 135;
  const cy = 105;

  const faceDefs = [
    { dir: [1, 0, 0], corners: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], isOuter: (x) => x === 1 },
    { dir: [-1, 0, 0], corners: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], isOuter: (x) => x === -1 },
    { dir: [0, 1, 0], corners: [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]], isOuter: (_, y) => y === 1 },
    { dir: [0, -1, 0], corners: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], isOuter: (_, y) => y === -1 },
    { dir: [0, 0, 1], corners: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], isOuter: (_, __, z) => z === 1 },
    { dir: [0, 0, -1], corners: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]], isOuter: (_, __, z) => z === -1 }
  ];

  const isPresent = (x, y, z) => {
    if (x < -1 || x > 1 || y < -1 || y > 1 || z < -1 || z > 1) return false;
    // Αφαιρούμε τις 8 κορυφές όπου |x|=1, |y|=1, |z|=1
    return !(Math.abs(x) === 1 && Math.abs(y) === 1 && Math.abs(z) === 1);
  };

  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (!isPresent(x, y, z)) continue;

        faceDefs.forEach((fd, fIdx) => {
          const [dx, dy, dz] = fd.dir;
          if (isPresent(x + dx, y + dy, z + dz)) return; // Εσωτερική κρυφή έδρα

          const normal = project(dx, dy, dz);
          if (normal.z <= 0.02) return; // Back-face culling

          const pts2D = fd.corners.map(([ox, oy, oz]) =>
            project(x - 0.5 + ox, y - 0.5 + oy, z - 0.5 + oz)
          );
          const avgZ = pts2D.reduce((acc, p) => acc + p.z, 0) / 4;
          const outer = fd.isOuter(x, y, z);

          // Φωτισμός ανάλογα με τον προσανατολισμό
          const shade = Math.max(0.72, Math.min(1.12, 0.85 + normal.y * -0.18 + normal.x * 0.12));
          const fill = outer
            ? normal.y < -0.35
              ? '#93c5fd'
              : normal.x > 0.2
              ? '#3b82f6'
              : '#60a5fa'
            : normal.y < -0.35
            ? '#fef08a'
            : normal.x > 0.2
            ? '#eab308'
            : '#facc15';

          faces.push({
            key: `${x}-${y}-${z}-${fIdx}`,
            z: avgZ,
            outer,
            shade,
            fill,
            points: pts2D
              .map((p) => `${(cx + p.x * scale).toFixed(1)},${(cy + p.y * scale).toFixed(1)}`)
              .join(' ')
          });
        });
      }
    }
  }

  faces.sort((a, b) => a.z - b.z);

  return (
    <div className="bg-white/95 p-3 sm:p-4 rounded-2xl border border-slate-200/90 space-y-2.5">
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <div className="flex flex-col items-center">
          <svg
            viewBox="0 0 270 210"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-[230px] sm:w-[260px] h-auto touch-none cursor-grab active:cursor-grabbing select-none"
            role="img"
            aria-label={
              isEn
                ? 'Interactive 3D rotating cube with all 8 corner cubes removed'
                : 'Διαδραστικός 3D περιστρεφόμενος κύβος χωρίς τις 8 κορυφές'
            }
          >
            {faces.map((f) => (
              <polygon
                key={f.key}
                points={f.points}
                fill={f.fill}
                stroke={f.outer ? '#1e3a8a' : '#92400e'}
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
            ))}
          </svg>

          <div className="flex items-center gap-2 mt-1">
            <button
              type="button"
              onClick={() => setAutoSpin((s) => !s)}
              className="px-3 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-bold transition cursor-pointer"
            >
              {autoSpin
                ? isEn
                  ? '⏸ Pause Rotation'
                  : '⏸ Παύση Περιστροφής'
                : isEn
                ? '▶ Auto Rotate 360°'
                : '▶ Αυτόματη Περιστροφή 360°'}
            </button>
            <span className="text-[11px] text-slate-500 font-medium">
              {isEn ? '👆 Drag to rotate' : '👆 Σύρε για περιστροφή'}
            </span>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-center space-y-1.5 max-w-[300px]">
          <div className="text-xs sm:text-sm font-black text-slate-900">
            {isEn ? 'At EACH of the 8 vertices:' : 'Σε ΚΑΘΕ μία από τις 8 κορυφές:'}
          </div>
          <div className="text-xs font-bold text-rose-600">
            {isEn ? '－3 outer blue faces removed' : '－3 εξωτερικές μπλε έδρες αφαιρούνται'}
          </div>
          <div className="text-xs font-bold text-amber-700">
            {isEn ? '＋3 inner yellow faces exposed' : '＋3 εσωτερικές κίτρινες εμφανίζονται'}
          </div>
          <div className="pt-1 border-t border-slate-200 text-xs sm:text-sm font-black text-emerald-700">
            {isEn ? '8 × (－3 ＋ 3) ＝ 0 (Unchanged) ⭐' : '8 × (－3 ＋ 3) ＝ 0 (Αμετάβλητη) ⭐'}
          </div>
        </div>
      </div>
    </div>
  );
}

const I18N = {
  el: {
    metaTitle: 'Ενδεικτικά Θέματα Προτύπων 2026 – 3ο Τεστ Προσομοίωσης | LearnMaths.gr',
    metaDesc: '3ο Τεστ Προσομοίωσης με ενδεικτικά θέματα Προτύπων 2026 στα Μαθηματικά: 20 ερωτήσεις πολλαπλής επιλογής, χρονόμετρο 60 λεπτών, βαθμολογία 0–50 και αναλυτικές λύσεις με σχήματα.',
    backText: 'Τεστ Προσομοίωσης 2026',
    heroBadge: 'ΕΝΔΕΙΚΤΙΚΑ ΘΕΜΑΤΑ ΠΡΟΤΥΠΩΝ 2026 • 3Ο ΤΕΣΤ (20 ΘΕΜΑΤΑ)',
    heroTitle: 'Ενδεικτικά Θέματα Προτύπων 2026 – 3ο Τεστ Προσομοίωσης',
    heroSubtitle: 'Εξασκήσου σε 20 προχωρημένα ενδεικτικά θέματα Μαθηματικών για τις εξετάσεις των Προτύπων Σχολείων 2026 με αναλυτικές λύσεις, γεωμετρικά & λογικά σχήματα και πολλαπλούς τρόπους επίλυσης.',
    answeredLabel: 'Απαντημένες:',
    of20: 'από 20',
    scoringLabel: 'Βαθμολογία:',
    scoringValue: '2,5 μόρια / σωστό (Άριστα: 50)',
    timerOn: "⏳ Χρονόμετρο: Ενεργό (60')",
    timerOff: '⏳ Χρονόμετρο: Ανενεργό',
    resultTitle: 'Ολοκλήρωση 3ου Τεστ Προσομοίωσης!',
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
    schemaCurrent: '3ο Τεστ Προσομοίωσης – Ενδεικτικά Θέματα 2026',
    schemaQuizName: 'Ενδεικτικά Θέματα Προτύπων 2026 – 3ο Τεστ Προσομοίωσης Μαθηματικών',
    schemaQuizDesc: '3ο Διαγνωστικό Τεστ Προσομοίωσης με ενδεικτικά θέματα Μαθηματικών για τα Πρότυπα Σχολεία 2026: 20 ερωτήσεις πολλαπλής επιλογής, βαθμολογία 0–50 και αναλυτικές λύσεις με SVG σχήματα.',
    schemaEduLevel: "ΣΤ' Δημοτικού",
    schemaQuestionName: (id) => `Ενδεικτικό Θέμα ${id} (3ο Τεστ) - Πρότυπα 2026`
  },
  en: {
    metaTitle: 'Model Schools 2026 Practice – Mock Test 3 | LearnMaths.gr',
    metaDesc: 'Practice with Mock Test 3 of 2026 Model School Mathematics problems: 20 multiple-choice questions, 90-minute timer, 0–50 grading, and step-by-step solutions with diagrams.',
    backText: 'Mock Tests 2026',
    heroBadge: 'MODEL SCHOOLS 2026 PRACTICE • MOCK TEST 3 (20 QUESTIONS)',
    heroTitle: 'Model Schools 2026 Practice – Mock Test 3',
    heroSubtitle: 'Practice with 20 advanced Model School Mathematics problems for the 2026 entrance exams with detailed solutions, geometric & logical diagrams, and multiple solution methods.',
    answeredLabel: 'Answered:',
    of20: 'of 20',
    scoringLabel: 'Scoring:',
    scoringValue: '2.5 pts / correct (Max: 50)',
    timerOn: "⏳ Timer: Active (60')",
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
    // =========================================================
    // ΘΕΜΑ 1 (Mobile-friendly line wrapping ανά όρο)
    // =========================================================
    {
      id: 1,
      group: groupA,
      prompt: isEn ? (
        <div className="space-y-2">
          <p>Calculate the value of the following numerical expression:</p>
          <div className="font-mono text-sm sm:text-base flex items-center flex-wrap gap-x-2 gap-y-2 pt-0.5">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              A ＝ (<Pow base="2" exp="4" /> － 2 · 3) : 0.5
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              ＋ (1.5 · 4 － <Pow base="2" exp="2" />) : 0.25
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              － <Pow base="3" exp="0" />
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <p>Υπολογίστε την τιμή της παρακάτω αριθμητικής παράστασης:</p>
          <div className="font-mono text-sm sm:text-base flex items-center flex-wrap gap-x-2 gap-y-2 pt-0.5">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              Α ＝ (<Pow base="2" exp="4" /> － 2 · 3) : 0,5
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              ＋ (1,5 · 4 － <Pow base="2" exp="2" />) : 0,25
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              － <Pow base="3" exp="0" />
            </span>
          </div>
        </div>
      ),
      options: ['25', '27', '29', '31'],
      correct: '27',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <p>Break the expression into three independent blocks following the <strong>order of operations</strong>:</p>
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Order of operations block diagram giving 20 + 8 - 1 = 27">
              <rect x="20" y="15" width="165" height="62" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="102.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">(16 － 6) : 0.5</text>
              <text x="102.5" y="63" fontSize="15" fontWeight="black" textAnchor="middle" fill="#1d4ed8">＝ 20</text>

              <text x="202" y="52" fontSize="18" fontWeight="black" textAnchor="middle" fill="#334155">＋</text>

              <rect x="220" y="15" width="165" height="62" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="302.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">(6 － 4) : 0.25</text>
              <text x="302.5" y="63" fontSize="15" fontWeight="black" textAnchor="middle" fill="#1d4ed8">＝ 8</text>

              <text x="402" y="52" fontSize="18" fontWeight="black" textAnchor="middle" fill="#334155">－</text>

              <rect x="420" y="15" width="160" height="62" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="500" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#92400e">Power 3⁰</text>
              <text x="500" y="63" fontSize="15" fontWeight="black" textAnchor="middle" fill="#b45309">＝ 1</text>

              <rect x="140" y="90" width="320" height="34" rx="10" fill="#15803d" />
              <text x="300" y="112" fontSize="14" fontWeight="black" textAnchor="middle" fill="#ffffff">A ＝ 20 ＋ 8 － 1 ＝ 27</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• 1st term: (<Pow base="2" exp="4" /> － 2 · 3) : 0.5 ＝ (16 － 6) : 0.5 ＝ 10 : 0.5 ＝ 10 · 2 ＝ <strong>20</strong>.</div>
            <div>• 2nd term: (1.5 · 4 － <Pow base="2" exp="2" />) : 0.25 ＝ (6 － 4) : 0.25 ＝ 2 : 0.25 ＝ 2 · 4 ＝ <strong>8</strong>.</div>
            <div>• 3rd term: Any non-zero number to the power of 0 equals 1 ➔ <Pow base="3" exp="0" /> ＝ <strong>1</strong>.</div>
            <div className="pt-1 border-t border-slate-200 text-emerald-700 font-bold text-base">Final value: A ＝ 20 ＋ 8 － 1 ＝ 27</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <p>Χωρίζουμε την παράσταση σε τρία επιμέρους τμήματα εφαρμόζοντας την <strong>προτεραιότητα των πράξεων</strong>:</p>
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Διάγραμμα προτεραιότητας πράξεων με αποτέλεσμα 20 + 8 - 1 = 27">
              <rect x="20" y="15" width="165" height="62" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="102.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">(16 － 6) : 0,5</text>
              <text x="102.5" y="63" fontSize="15" fontWeight="black" textAnchor="middle" fill="#1d4ed8">＝ 20</text>

              <text x="202" y="52" fontSize="18" fontWeight="black" textAnchor="middle" fill="#334155">＋</text>

              <rect x="220" y="15" width="165" height="62" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="302.5" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">(6 － 4) : 0,25</text>
              <text x="302.5" y="63" fontSize="15" fontWeight="black" textAnchor="middle" fill="#1d4ed8">＝ 8</text>

              <text x="402" y="52" fontSize="18" fontWeight="black" textAnchor="middle" fill="#334155">－</text>

              <rect x="420" y="15" width="160" height="62" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="500" y="40" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#92400e">Δύναμη 3⁰</text>
              <text x="500" y="63" fontSize="15" fontWeight="black" textAnchor="middle" fill="#b45309">＝ 1</text>

              <rect x="140" y="90" width="320" height="34" rx="10" fill="#15803d" />
              <text x="300" y="112" fontSize="14" fontWeight="black" textAnchor="middle" fill="#ffffff">Α ＝ 20 ＋ 8 － 1 ＝ 27</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• 1ος όρος: (<Pow base="2" exp="4" /> － 2 · 3) : 0,5 ＝ (16 － 6) : 0,5 ＝ 10 : 0,5 ＝ 10 · 2 ＝ <strong>20</strong>.</div>
            <div>• 2ος όρος: (1,5 · 4 － <Pow base="2" exp="2" />) : 0,25 ＝ (6 － 4) : 0,25 ＝ 2 : 0,25 ＝ 2 · 4 ＝ <strong>8</strong>.</div>
            <div>• 3ος όρος: Κάθε μη μηδενικός αριθμός υψωμένος στη μηδενική δύναμη ισούται με 1 ➔ <Pow base="3" exp="0" /> ＝ <strong>1</strong>.</div>
            <div className="pt-1 border-t border-slate-200 text-emerald-700 font-bold text-base">Τελική τιμή: Α ＝ 20 ＋ 8 － 1 ＝ 27</div>
          </div>
        </div>
      )
    },
    // =========================================================
    // ΘΕΜΑ 2
    // =========================================================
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
          <p>Count appearances of digit <strong>5</strong> separately by place value (Units vs. Tens) so that page <strong>55</strong> is properly counted twice:</p>
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 140" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Counting digit 5 in units place (15) and tens place (11) for a total of 26">
              <rect x="25" y="15" width="260" height="72" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="155" y="38" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Units digit ＝ 5</text>
              <text x="155" y="57" fontSize="11" textAnchor="middle" fill="#475569">5, 15, 25, ..., 135, 145</text>
              <text x="155" y="77" fontSize="14" fontWeight="black" textAnchor="middle" fill="#1d4ed8">15 appearances</text>

              <rect x="315" y="15" width="260" height="72" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="445" y="38" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#92400e">Tens digit ＝ 5</text>
              <text x="445" y="57" fontSize="11" textAnchor="middle" fill="#475569">50–59 (10) ＋ 150 (1)</text>
              <text x="445" y="77" fontSize="14" fontWeight="black" textAnchor="middle" fill="#b45309">11 appearances</text>

              <rect x="130" y="98" width="340" height="32" rx="10" fill="#15803d" />
              <text x="300" y="119" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Total: 15 ＋ 11 ＝ 26 appearances</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• <strong>Units place:</strong> 5, 15, 25, 35, 45, 55, 65, 75, 85, 95, 105, 115, 125, 135, 145 ➔ <strong>15 times</strong>.</div>
            <div>• <strong>Tens place:</strong> 50, 51, 52, 53, 54, 55, 56, 57, 58, 59 (10 times) ＋ 150 (1 time) ➔ <strong>11 times</strong>.</div>
            <div className="pt-1 border-t border-slate-200 text-emerald-700 font-bold text-base">Total: 15 ＋ 11 ＝ 26 times</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <p>Καταμετρούμε τις εμφανίσεις του ψηφίου <strong>5</strong> ανά θέση αξίας (Μονάδες και Δεκάδες), ώστε η σελίδα <strong>55</strong> να μετρηθεί 2 φορές:</p>
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 140" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Καταμέτρηση ψηφίου 5 στις μονάδες (15) και στις δεκάδες (11), σύνολο 26">
              <rect x="25" y="15" width="260" height="72" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="155" y="38" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Ψηφίο Μονάδων ＝ 5</text>
              <text x="155" y="57" fontSize="11" textAnchor="middle" fill="#475569">5, 15, 25, ..., 135, 145</text>
              <text x="155" y="77" fontSize="14" fontWeight="black" textAnchor="middle" fill="#1d4ed8">15 εμφανίσεις</text>

              <rect x="315" y="15" width="260" height="72" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="445" y="38" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#92400e">Ψηφίο Δεκάδων ＝ 5</text>
              <text x="445" y="57" fontSize="11" textAnchor="middle" fill="#475569">50–59 (10) ＋ 150 (1)</text>
              <text x="445" y="77" fontSize="14" fontWeight="black" textAnchor="middle" fill="#b45309">11 εμφανίσεις</text>

              <rect x="130" y="98" width="340" height="32" rx="10" fill="#15803d" />
              <text x="300" y="119" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Σύνολο: 15 ＋ 11 ＝ 26 εμφανίσεις</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• <strong>Στις μονάδες:</strong> 5, 15, 25, 35, 45, 55, 65, 75, 85, 95, 105, 115, 125, 135, 145 ➔ <strong>15 φορές</strong>.</div>
            <div>• <strong>Στις δεκάδες:</strong> 50, 51, 52, 53, 54, 55, 56, 57, 58, 59 (10 φορές) ＋ 150 (1 φορά) ➔ <strong>11 φορές</strong>.</div>
            <div className="pt-1 border-t border-slate-200 text-emerald-700 font-bold text-base">Σύνολο: 15 ＋ 11 ＝ 26 φορές</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 3
    // =========================================================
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
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 sm:p-4 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Number line from 1/3 to 5/6 divided into 3 equal parts of 1/6 with M at 2/3">
              <line x1="60" y1="68" x2="540" y2="68" stroke="#334155" strokeWidth="2.5" />
              <circle cx="110" cy="68" r="5.5" fill="#2563eb" />
              <text x="110" y="38" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1e293b">1/3 ＝ 2/6</text>

              <line x1="240" y1="60" x2="240" y2="76" stroke="#94a3b8" strokeWidth="2" />
              <text x="240" y="38" fontSize="12" textAnchor="middle" fill="#64748b">3/6 ＝ 1/2</text>

              <circle cx="370" cy="68" r="7" fill="#16a34a" />
              <text x="370" y="36" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">M ＝ 4/6 ＝ 2/3</text>

              <circle cx="500" cy="68" r="5.5" fill="#2563eb" />
              <text x="500" y="38" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1e293b">5/6</text>

              <path d="M 110 82 Q 240 106 370 82" fill="none" stroke="#2563eb" strokeWidth="2" />
              <text x="240" y="114" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">2 parts (2/6)</text>

              <path d="M 370 82 Q 435 106 500 82" fill="none" stroke="#16a34a" strokeWidth="2" />
              <text x="435" y="114" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#15803d">1 part (1/6)</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Convert to like denominators: <Frac num="1" den="3" /> ＝ <Frac num="2" den="6" />.</div>
            <div>• Distance between <Frac num="2" den="6" /> and <Frac num="5" den="6" /> is <Frac num="3" den="6" /> (divided into 2 ＋ 1 ＝ 3 equal parts of <Frac num="1" den="6" />).</div>
            <div className="text-emerald-700 font-bold text-base">M ＝ <Frac num="2" den="6" /> ＋ <Frac num="2" den="6" /> ＝ <Frac num="4" den="6" /> ＝ <Frac num="2" den="3" /></div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 sm:p-4 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Αριθμογραμμή από 1/3 έως 5/6 χωρισμένη σε 3 ίσα μέρη των 1/6 με το Μ στο 2/3">
              <line x1="60" y1="68" x2="540" y2="68" stroke="#334155" strokeWidth="2.5" />
              <circle cx="110" cy="68" r="5.5" fill="#2563eb" />
              <text x="110" y="38" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1e293b">1/3 ＝ 2/6</text>

              <line x1="240" y1="60" x2="240" y2="76" stroke="#94a3b8" strokeWidth="2" />
              <text x="240" y="38" fontSize="12" textAnchor="middle" fill="#64748b">3/6 ＝ 1/2</text>

              <circle cx="370" cy="68" r="7" fill="#16a34a" />
              <text x="370" y="36" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">Μ ＝ 4/6 ＝ 2/3</text>

              <circle cx="500" cy="68" r="5.5" fill="#2563eb" />
              <text x="500" y="38" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1e293b">5/6</text>

              <path d="M 110 82 Q 240 106 370 82" fill="none" stroke="#2563eb" strokeWidth="2" />
              <text x="240" y="114" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1d4ed8">2 μέρη (2/6)</text>

              <path d="M 370 82 Q 435 106 500 82" fill="none" stroke="#16a34a" strokeWidth="2" />
              <text x="435" y="114" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#15803d">1 μέρος (1/6)</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Κάνουμε ομώνυμα τα κλάσματα: <Frac num="1" den="3" /> ＝ <Frac num="2" den="6" />.</div>
            <div>• Το διάστημα από <Frac num="2" den="6" /> έως <Frac num="5" den="6" /> είναι <Frac num="3" den="6" /> (χωρίζεται σε 2 ＋ 1 ＝ 3 ίσα μέρη των <Frac num="1" den="6" />).</div>
            <div className="text-emerald-700 font-bold text-base">Μ ＝ <Frac num="2" den="6" /> ＋ <Frac num="2" den="6" /> ＝ <Frac num="4" den="6" /> ＝ <Frac num="2" den="3" /></div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 4 (Σχήμα ΚΑΙ στην εκφώνηση ΚΑΙ στην επεξήγηση)
    // =========================================================
    {
      id: 4,
      group: groupA,
      prompt: isEn ? (
        <div className="space-y-3">
          <p>
            In the diagram below, the two-pan balance scale is in exact equilibrium. On the left pan there are 3 identical apples and a 50 g weight. On the right pan there is 1 identical apple and a 350 g weight. How many grams does each apple weigh?
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 600 165" className="w-full h-auto max-w-[540px] mx-auto block select-none font-sans" role="img" aria-label="Balanced scale with 3 apples and 50g on left pan, 1 apple and 350g on right pan">
              {/* Βάση & στήριγμα */}
              <rect x="245" y="142" width="110" height="12" rx="4" fill="#334155" />
              <polygon points="300,68 286,142 314,142" fill="#475569" />
              <circle cx="300" cy="68" r="7" fill="#0f172a" />
              {/* Ζυγός */}
              <line x1="145" y1="68" x2="455" y2="68" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
              {/* Αριστερός δίσκος */}
              <line x1="145" y1="68" x2="145" y2="92" stroke="#64748b" strokeWidth="2.5" />
              <rect x="65" y="92" width="160" height="10" rx="5" fill="#1e293b" />
              <circle cx="92" cy="79" r="11" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
              <circle cx="118" cy="79" r="11" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
              <circle cx="144" cy="79" r="11" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
              <rect x="166" y="66" width="48" height="24" rx="4" fill="#cbd5e1" stroke="#334155" strokeWidth="1.5" />
              <text x="190" y="82" fontSize="11" fontWeight="black" textAnchor="middle" fill="#0f172a">50g</text>
              <text x="145" y="122" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#334155">3 Apples ＋ 50 g</text>
              {/* Δεξιός δίσκος */}
              <line x1="455" y1="68" x2="455" y2="92" stroke="#64748b" strokeWidth="2.5" />
              <rect x="375" y="92" width="160" height="10" rx="5" fill="#1e293b" />
              <circle cx="412" cy="79" r="11" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
              <rect x="440" y="60" width="76" height="30" rx="5" fill="#94a3b8" stroke="#1e293b" strokeWidth="1.5" />
              <text x="478" y="80" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">350g</text>
              <text x="455" y="122" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#334155">1 Apple ＋ 350 g</text>
            </svg>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p>
            Στο διπλανό σχήμα, η ζυγαριά με δύο δίσκους ισορροπεί απόλυτα. Στον αριστερό δίσκο υπάρχουν 3 ίδια μήλα και ένα σταθμό 50 γραμμαρίων. Στον δεξιό δίσκο υπάρχει 1 ίδιο μήλο και ένα σταθμό 350 γραμμαρίων. Πόσα γραμμάρια ζυγίζει το κάθε μήλο;
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 600 165" className="w-full h-auto max-w-[540px] mx-auto block select-none font-sans" role="img" aria-label="Ζυγαριά σε ισορροπία με 3 μήλα και σταθμό 50g αριστερά και 1 μήλο και σταθμό 350g δεξιά">
              {/* Βάση & στήριγμα */}
              <rect x="245" y="142" width="110" height="12" rx="4" fill="#334155" />
              <polygon points="300,68 286,142 314,142" fill="#475569" />
              <circle cx="300" cy="68" r="7" fill="#0f172a" />
              {/* Ζυγός */}
              <line x1="145" y1="68" x2="455" y2="68" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
              {/* Αριστερός δίσκος */}
              <line x1="145" y1="68" x2="145" y2="92" stroke="#64748b" strokeWidth="2.5" />
              <rect x="65" y="92" width="160" height="10" rx="5" fill="#1e293b" />
              <circle cx="92" cy="79" r="11" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
              <circle cx="118" cy="79" r="11" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
              <circle cx="144" cy="79" r="11" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
              <rect x="166" y="66" width="48" height="24" rx="4" fill="#cbd5e1" stroke="#334155" strokeWidth="1.5" />
              <text x="190" y="82" fontSize="11" fontWeight="black" textAnchor="middle" fill="#0f172a">50g</text>
              <text x="145" y="122" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#334155">3 Μήλα ＋ 50 g</text>
              {/* Δεξιός δίσκος */}
              <line x1="455" y1="68" x2="455" y2="92" stroke="#64748b" strokeWidth="2.5" />
              <rect x="375" y="92" width="160" height="10" rx="5" fill="#1e293b" />
              <circle cx="412" cy="79" r="11" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
              <rect x="440" y="60" width="76" height="30" rx="5" fill="#94a3b8" stroke="#1e293b" strokeWidth="1.5" />
              <text x="478" y="80" fontSize="12" fontWeight="black" textAnchor="middle" fill="#0f172a">350g</text>
              <text x="455" y="122" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#334155">1 Μήλο ＋ 350 g</text>
            </svg>
          </div>
        </div>
      ),
      options: ['100 g', '120 g', '150 g', '200 g'],
      correct: '150 g',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Simplifying balanced equation: 2 apples = 300 g, so 1 apple = 150 g">
              <rect x="25" y="15" width="250" height="55" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="150" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Step 1: Remove 1 apple</text>
              <text x="150" y="57" fontSize="13" fontWeight="black" textAnchor="middle" fill="#1d4ed8">2 Apples ＋ 50 g ＝ 350 g</text>

              <rect x="325" y="15" width="250" height="55" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="450" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#92400e">Step 2: Subtract 50 g</text>
              <text x="450" y="57" fontSize="13" fontWeight="black" textAnchor="middle" fill="#b45309">2 Apples ＝ 300 g</text>

              <rect x="140" y="84" width="320" height="34" rx="10" fill="#15803d" />
              <text x="300" y="106" fontSize="14" fontWeight="black" textAnchor="middle" fill="#ffffff">1 Apple ＝ 300 : 2 ＝ 150 g</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Remove 1 apple from each pan: 2 apples ＋ 50 g ＝ 350 g.</div>
            <div>• Subtract 50 g from both sides: 2 apples ＝ 350 － 50 ＝ 300 g.</div>
            <div className="text-emerald-700 font-bold text-base">1 apple ＝ 300 : 2 ＝ 150 g</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Απλοποίηση εξίσωσης ζυγαριάς: 2 μήλα = 300 g, άρα 1 μήλο = 150 g">
              <rect x="25" y="15" width="250" height="55" rx="12" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="150" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Βήμα 1: Αφαιρούμε 1 μήλο</text>
              <text x="150" y="57" fontSize="13" fontWeight="black" textAnchor="middle" fill="#1d4ed8">2 Μήλα ＋ 50 g ＝ 350 g</text>

              <rect x="325" y="15" width="250" height="55" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="450" y="38" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#92400e">Βήμα 2: Αφαιρούμε 50 g</text>
              <text x="450" y="57" fontSize="13" fontWeight="black" textAnchor="middle" fill="#b45309">2 Μήλα ＝ 300 g</text>

              <rect x="140" y="84" width="320" height="34" rx="10" fill="#15803d" />
              <text x="300" y="106" fontSize="14" fontWeight="black" textAnchor="middle" fill="#ffffff">1 Μήλο ＝ 300 : 2 ＝ 150 g</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Αφαιρούμε 1 μήλο και από τους δύο δίσκους: 2 μήλα ＋ 50 g ＝ 350 g.</div>
            <div>• Αφαιρούμε 50 g από κάθε πλευρά: 2 μήλα ＝ 350 － 50 ＝ 300 g.</div>
            <div className="text-emerald-700 font-bold text-base">1 μήλο ＝ 300 : 2 ＝ 150 g</div>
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
            From a rectangular piece of cardboard measuring 15 cm by 8 cm, we cut from one corner a right triangle with legs 8 cm and 6 cm, as shown in the diagram. What is the area of the remaining cardboard?
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 560 185" className="w-full h-auto max-w-[500px] mx-auto block select-none font-sans" role="img" aria-label="15 cm by 8 cm rectangle with a 6 cm by 8 cm right triangle cut from top-right corner">
              <polygon points="95,25 325,25 455,145 95,145" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
              <polygon points="325,25 455,25 455,145" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" strokeDasharray="5 3" />
              <text x="230" y="92" fontSize="13.5" fontWeight="bold" textAnchor="middle" fill="#0369a1">Remaining Cardboard</text>
              <text x="412" y="65" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#b91c1c">Cut</text>
              <text x="390" y="18" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#dc2626">6 cm</text>
              <text x="275" y="168" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">15 cm</text>
              <text x="60" y="90" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">8 cm</text>
              <text x="490" y="90" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#dc2626">8 cm</text>
            </svg>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p>
            Από ένα ορθογώνιο χαρτόνι με διαστάσεις 15 εκ. και 8 εκ., κόβουμε από μία γωνία του ένα ορθογώνιο τρίγωνο με κάθετες πλευρές 8 εκ. και 6 εκ., όπως φαίνεται στο διπλανό σχήμα. Ποιο είναι το εμβαδόν του χαρτονιού που απομένει;
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 560 185" className="w-full h-auto max-w-[500px] mx-auto block select-none font-sans" role="img" aria-label="Ορθογώνιο 15 εκ. επί 8 εκ. με αποκοπή τριγώνου διαστάσεων 8 εκ. και 6 εκ.">
              <polygon points="95,25 325,25 455,145 95,145" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
              <polygon points="325,25 455,25 455,145" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" strokeDasharray="5 3" />
              <text x="230" y="92" fontSize="13.5" fontWeight="bold" textAnchor="middle" fill="#0369a1">Υπόλοιπο Χαρτόνι</text>
              <text x="412" y="65" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#b91c1c">Κοπή</text>
              <text x="390" y="18" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#dc2626">6 εκ.</text>
              <text x="275" y="168" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">15 εκ.</text>
              <text x="58" y="90" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">8 εκ.</text>
              <text x="492" y="90" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#dc2626">8 εκ.</text>
            </svg>
          </div>
        </div>
      ),
      options: isEn
        ? ['120 sq. cm.', '96 sq. cm.', '72 sq. cm.', '104 sq. cm.']
        : ['120 τ.εκ.', '96 τ.εκ.', '72 τ.εκ.', '104 τ.εκ.'],
      correct: isEn ? '96 sq. cm.' : '96 τ.εκ.',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 560 175" className="w-full h-auto max-w-[540px] mx-auto block select-none font-sans" role="img" aria-label="Area subtraction: 120 sq cm minus 24 sq cm equals 96 sq cm">
              <polygon points="95,20 325,20 455,135 95,135" fill="#dcfce7" stroke="#15803d" strokeWidth="2.5" />
              <polygon points="325,20 455,20 455,135" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" strokeDasharray="4 3" />
              <text x="230" y="84" fontSize="14" fontWeight="black" textAnchor="middle" fill="#166534">96 sq. cm.</text>
              <text x="412" y="60" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#991b1b">24 sq. cm.</text>
              <text x="210" y="14" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">9 cm</text>
              <text x="390" y="14" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#dc2626">6 cm</text>
              <text x="275" y="158" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Total Rectangle ＝ 15 × 8 ＝ 120 sq. cm.</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Total rectangle area: 15 · 8 ＝ <strong>120 sq. cm.</strong></div>
            <div>• Cut right triangle area: <Frac num="8 · 6" den="2" /> ＝ <strong>24 sq. cm.</strong></div>
            <div className="text-emerald-700 font-bold text-base">Remaining area: 120 － 24 ＝ 96 sq. cm.</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 560 175" className="w-full h-auto max-w-[540px] mx-auto block select-none font-sans" role="img" aria-label="Αφαίρεση εμβαδών: 120 τ.εκ. μείον 24 τ.εκ. ισούται με 96 τ.εκ.">
              <polygon points="95,20 325,20 455,135 95,135" fill="#dcfce7" stroke="#15803d" strokeWidth="2.5" />
              <polygon points="325,20 455,20 455,135" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" strokeDasharray="4 3" />
              <text x="230" y="84" fontSize="14" fontWeight="black" textAnchor="middle" fill="#166534">96 τ.εκ.</text>
              <text x="412" y="60" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#991b1b">24 τ.εκ.</text>
              <text x="210" y="14" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">9 εκ.</text>
              <text x="390" y="14" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#dc2626">6 εκ.</text>
              <text x="275" y="158" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">Αρχικό Ορθογώνιο ＝ 15 × 8 ＝ 120 τ.εκ.</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Εμβαδόν αρχικού ορθογωνίου: 15 · 8 ＝ <strong>120 τ.εκ.</strong></div>
            <div>• Εμβαδόν ορθογώνιου τριγώνου: <Frac num="8 · 6" den="2" /> ＝ <strong>24 τ.εκ.</strong></div>
            <div className="text-emerald-700 font-bold text-base">Υπόλοιπο εμβαδόν: 120 － 24 ＝ 96 τ.εκ.</div>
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
        ? 'In a club of 100 children, 60% are boys and 40% are girls. If 30% of the boys and 50% of the girls do swimming, what is the overall percentage (%) of children in the club who do swimming?'
        : 'Σε έναν όμιλο 100 παιδιών, το 60% είναι αγόρια και το 40% είναι κορίτσια. Αν το 30% των αγοριών και το 50% των κοριτσιών ασχολούνται με την κολύμβηση, ποιο είναι το συνολικό ποσοστό (%) των παιδιών του ομίλου που ασχολούνται με την κολύμβηση;',
      options: ['35%', '38%', '40%', '42%'],
      correct: '38%',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 155" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Tree breakdown of 100 children: 18 boys and 20 girls swim, total 38%">
              <rect x="215" y="10" width="170" height="32" rx="8" fill="#0f172a" />
              <text x="300" y="30" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#ffffff">100 Children Total</text>

              <line x1="250" y1="42" x2="155" y2="66" stroke="#64748b" strokeWidth="2" />
              <line x1="350" y1="42" x2="445" y2="66" stroke="#64748b" strokeWidth="2" />

              <rect x="45" y="66" width="220" height="44" rx="10" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
              <text x="155" y="85" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Boys: 60% ＝ 60</text>
              <text x="155" y="102" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Swim (30%): 18 boys</text>

              <rect x="335" y="66" width="220" height="44" rx="10" fill="#fce7f3" stroke="#db2777" strokeWidth="2" />
              <text x="445" y="85" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#831843">Girls: 40% ＝ 40</text>
              <text x="445" y="102" fontSize="12" fontWeight="black" textAnchor="middle" fill="#be185d">Swim (50%): 20 girls</text>

              <rect x="130" y="118" width="340" height="30" rx="9" fill="#15803d" />
              <text x="300" y="138" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Total Swimmers: 18 ＋ 20 ＝ 38 (38%)</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Boys swimming: 30% of 60 ＝ 0.30 · 60 ＝ <strong>18 boys</strong>.</div>
            <div>• Girls swimming: 50% of 40 ＝ 0.50 · 40 ＝ <strong>20 girls</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Total: 18 ＋ 20 ＝ 38 out of 100 children ＝ 38%</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 155" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Δενδροδιάγραμμα κατανομής 100 παιδιών: 18 αγόρια και 20 κορίτσια κολυμπούν, σύνολο 38%">
              <rect x="215" y="10" width="170" height="32" rx="8" fill="#0f172a" />
              <text x="300" y="30" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#ffffff">100 Παιδιά Σύνολο</text>

              <line x1="250" y1="42" x2="155" y2="66" stroke="#64748b" strokeWidth="2" />
              <line x1="350" y1="42" x2="445" y2="66" stroke="#64748b" strokeWidth="2" />

              <rect x="45" y="66" width="220" height="44" rx="10" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
              <text x="155" y="85" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Αγόρια: 60% ＝ 60</text>
              <text x="155" y="102" fontSize="12" fontWeight="black" textAnchor="middle" fill="#1d4ed8">Κολύμβηση (30%): 18</text>

              <rect x="335" y="66" width="220" height="44" rx="10" fill="#fce7f3" stroke="#db2777" strokeWidth="2" />
              <text x="445" y="85" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#831843">Κορίτσια: 40% ＝ 40</text>
              <text x="445" y="102" fontSize="12" fontWeight="black" textAnchor="middle" fill="#be185d">Κολύμβηση (50%): 20</text>

              <rect x="130" y="118" width="340" height="30" rx="9" fill="#15803d" />
              <text x="300" y="138" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Σύνολο Κολύμβησης: 18 ＋ 20 ＝ 38 (38%)</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Αγόρια στην κολύμβηση: 30% των 60 ＝ 0,30 · 60 ＝ <strong>18 αγόρια</strong>.</div>
            <div>• Κορίτσια στην κολύμβηση: 50% των 40 ＝ 0,50 · 40 ＝ <strong>20 κορίτσια</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Σύνολο: 18 ＋ 20 ＝ 38 στα 100 παιδιά ＝ 38%</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 7
    // =========================================================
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
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Digit boxes for 2046 showing all four digits 2, 0, 4, 6 are distinct even digits">
              {[
                { d: '2', sub: 'Even ✓' },
                { d: '0', sub: 'Even ✓' },
                { d: '4', sub: 'Even ✓' },
                { d: '6', sub: 'Even ✓' }
              ].map((b, i) => (
                <g key={i} transform={`translate(${80 + i * 115}, 14)`}>
                  <rect x="0" y="0" width="95" height="65" rx="12" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.5" />
                  <text x="47.5" y="38" fontSize="24" fontWeight="black" textAnchor="middle" fill="#15803d" fontFamily="monospace">{b.d}</text>
                  <text x="47.5" y="56" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#166534">{b.sub}</text>
                </g>
              ))}
              <text x="300" y="105" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">2040 (0 repeats), 2042 (2 repeats), 2044 (4 repeats) ➔ First valid: 2046</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Available even digits: &#123;0, 2, 4, 6, 8&#125;.</div>
            <div>• In the 2020s, digit 2 already appears twice (2028). In the 2030s, digit 3 is odd.</div>
            <div>• In the 2040s: 2040 (0 repeats), 2042 (2 repeats), 2044 (4 repeats) ➔ <strong className="text-emerald-700 text-base">2046</strong>.</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Ψηφία του έτους 2046: 2, 0, 4, 6 όλα διαφορετικά άρτια">
              {[
                { d: '2', sub: 'Άρτιο ✓' },
                { d: '0', sub: 'Άρτιο ✓' },
                { d: '4', sub: 'Άρτιο ✓' },
                { d: '6', sub: 'Άρτιο ✓' }
              ].map((b, i) => (
                <g key={i} transform={`translate(${80 + i * 115}, 14)`}>
                  <rect x="0" y="0" width="95" height="65" rx="12" fill="#dcfce7" stroke="#16a34a" strokeWidth="2.5" />
                  <text x="47.5" y="38" fontSize="24" fontWeight="black" textAnchor="middle" fill="#15803d" fontFamily="monospace">{b.d}</text>
                  <text x="47.5" y="56" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#166534">{b.sub}</text>
                </g>
              ))}
              <text x="300" y="105" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">2040 (διπλό 0), 2042 (διπλό 2), 2044 (διπλό 4) ➔ Πρώτο έγκυρο: 2046</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Τα άρτια ψηφία είναι τα &#123;0, 2, 4, 6, 8&#125;.</div>
            <div>• Στη δεκαετία του 2020 το ψηφίο 2 επαναλαμβάνεται (2028), ενώ στο 2030 το 3 είναι περιττό.</div>
            <div>• Στη δεκαετία του 2040: 2040 (διπλό 0), 2042 (διπλό 2), 2044 (διπλό 4) ➔ <strong className="text-emerald-700 text-base">2046</strong>.</div>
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
      prompt: isEn
        ? 'A basketball player scored an average of 18 points in the first 4 games. In the 5th game they scored 28 points. How many points must they score in the 6th game so that their average across all 6 games becomes exactly 21 points?'
        : 'Ένας μπασκετμπολίστας στους 4 πρώτους αγώνες πέτυχε κατά μέσο όρο 18 πόντους. Στον 5ο αγώνα πέτυχε 28 πόντους. Πόσους πόντους πρέπει να πετύχει στον 6ο αγώνα, ώστε ο μέσος όρος του και στους 6 αγώνες να γίνει ακριβώς 21 πόντοι;',
      options: ['22', '24', '26', '28'],
      correct: '26',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Game totals: 4 games = 72 pts, 5th game = 28 pts, target 6 games = 126 pts, 6th game = 26 pts">
              <rect x="20" y="15" width="165" height="58" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="102.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Games 1–4</text>
              <text x="102.5" y="58" fontSize="14" fontWeight="black" textAnchor="middle" fill="#1d4ed8">4 × 18 ＝ 72</text>

              <rect x="215" y="15" width="165" height="58" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="297.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">After Game 5</text>
              <text x="297.5" y="58" fontSize="14" fontWeight="black" textAnchor="middle" fill="#b45309">72 ＋ 28 ＝ 100</text>

              <rect x="410" y="15" width="170" height="58" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
              <text x="495" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Target 6 Games</text>
              <text x="495" y="58" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">6 × 21 ＝ 126</text>

              <rect x="145" y="86" width="310" height="32" rx="9" fill="#15803d" />
              <text x="300" y="107" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Game 6 Points: 126 － 100 ＝ 26</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• First 4 games total: 4 · 18 ＝ <strong>72 points</strong>.</div>
            <div>• First 5 games total: 72 ＋ 28 ＝ <strong>100 points</strong>.</div>
            <div>• Target total across 6 games: 6 · 21 ＝ <strong>126 points</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">6th game points: 126 － 100 ＝ 26 points</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Αθροίσματα αγώνων: 4 αγώνες = 72 πόντοι, 5ος αγώνας = 28 πόντοι, στόχος 6 αγώνων = 126 πόντοι, 6ος αγώνας = 26">
              <rect x="20" y="15" width="165" height="58" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="102.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Αγώνες 1–4</text>
              <text x="102.5" y="58" fontSize="14" fontWeight="black" textAnchor="middle" fill="#1d4ed8">4 × 18 ＝ 72</text>

              <rect x="215" y="15" width="165" height="58" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="297.5" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Μετά τον 5ο Αγώνα</text>
              <text x="297.5" y="58" fontSize="14" fontWeight="black" textAnchor="middle" fill="#b45309">72 ＋ 28 ＝ 100</text>

              <rect x="410" y="15" width="170" height="58" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
              <text x="495" y="38" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Στόχος 6 Αγώνων</text>
              <text x="495" y="58" fontSize="14" fontWeight="black" textAnchor="middle" fill="#15803d">6 × 21 ＝ 126</text>

              <rect x="145" y="86" width="310" height="32" rx="9" fill="#15803d" />
              <text x="300" y="107" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Πόντοι 6ου Αγώνα: 126 － 100 ＝ 26</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Άθροισμα 4 πρώτων αγώνων: 4 · 18 ＝ <strong>72 πόντοι</strong>.</div>
            <div>• Άθροισμα 5 πρώτων αγώνων: 72 ＋ 28 ＝ <strong>100 πόντοι</strong>.</div>
            <div>• Στόχος αθροίσματος σε 6 αγώνες: 6 · 21 ＝ <strong>126 πόντοι</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Πόντοι 6ου αγώνα: 126 － 100 ＝ 26 πόντοι</div>
          </div>
        </div>
      )
    },

   // =========================================================
    // ΘΕΜΑ 9
    // =========================================================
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
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 215" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="3D isometric cube pyramid of 6 layers showing 1 + 4 + 9 + 16 + 25 + 36 = 91 cubes">
              {(() => {
                // Συνάρτηση σχεδίασης ενός ισομετρικού κύβου (3 έδρες)
                const drawIsoCube = (cx, cy, s, palette, key) => {
                  const dx = s * 0.866;
                  const dy = s * 0.5;
                  const top = `${cx},${cy - s} ${cx + dx},${cy - dy} ${cx},${cy} ${cx - dx},${cy - dy}`;
                  const left = `${cx - dx},${cy - dy} ${cx},${cy} ${cx},${cy + s} ${cx - dx},${cy + dy}`;
                  const right = `${cx},${cy} ${cx + dx},${cy - dy} ${cx + dx},${cy + dy} ${cx},${cy + s}`;
                  return (
                    <g key={key}>
                      <polygon points={top} fill={palette.top} stroke={palette.stroke} strokeWidth="1" strokeLinejoin="round" />
                      <polygon points={left} fill={palette.left} stroke={palette.stroke} strokeWidth="1" strokeLinejoin="round" />
                      <polygon points={right} fill={palette.right} stroke={palette.stroke} strokeWidth="1" strokeLinejoin="round" />
                    </g>
                  );
                };

                const palettes = [
                  { top: '#fef08a', left: '#facc15', right: '#eab308', stroke: '#854d0e' }, // 1ο (κορυφή)
                  { top: '#bae6fd', left: '#38bdf8', right: '#0284c7', stroke: '#075985' }, // 2ο
                  { top: '#bbf7d0', left: '#4ade80', right: '#16a34a', stroke: '#14532d' }, // 3ο
                  { top: '#ddd6fe', left: '#a78bfa', right: '#7c3aed', stroke: '#4c1d95' }, // 4ο
                  { top: '#fed7aa', left: '#fb923c', right: '#ea580c', stroke: '#7c2d12' }, // 5ο
                  { top: '#93c5fd', left: '#3b82f6', right: '#1d4ed8', stroke: '#1e3a8a' }  // 6ο (βάση)
                ];

                const s = 13.5;
                const dx = s * 0.866;
                const dy = s * 0.5;
                const apexX = 165;
                const apexY = 30;
                const cubes = [];

                // Από κάτω (level 6) προς τα πάνω (level 1) με σωστό painter's algorithm
                for (let n = 6; n >= 1; n--) {
                  const layerOffsetY = apexY + (n - 1) * s;
                  const layerCenterX = apexX - ((n - 1) * 0);
                  for (let r = 0; r < n; r++) {
                    for (let c = 0; c < n; c++) {
                      const cx = layerCenterX + (c - r) * dx;
                      const cy = layerOffsetY + (c + r - (n - 1)) * dy;
                      cubes.push(drawIsoCube(cx, cy, s, palettes[n - 1], `${n}-${r}-${c}`));
                    }
                  }
                }
                return cubes;
              })()}

              {/* Πίνακας ανάλυσης επιπέδων στα δεξιά */}
              {[
                { label: 'Layer 1 (1×1 ＝ 1)', color: '#eab308' },
                { label: 'Layer 2 (2×2 ＝ 4)', color: '#0284c7' },
                { label: 'Layer 3 (3×3 ＝ 9)', color: '#16a34a' },
                { label: 'Layer 4 (4×4 ＝ 16)', color: '#7c3aed' },
                { label: 'Layer 5 (5×5 ＝ 25)', color: '#ea580c' },
                { label: 'Layer 6 (6×6 ＝ 36)', color: '#1d4ed8' }
              ].map((item, idx) => (
                <g key={idx} transform={`translate(345, ${14 + idx * 24})`}>
                  <rect x="0" y="0" width="14" height="14" rx="3" fill={item.color} />
                  <text x="22" y="11.5" fontSize="12" fontWeight="bold" fill="#1e293b">{item.label}</text>
                </g>
              ))}

              <rect x="335" y="166" width="245" height="32" rx="9" fill="#15803d" />
              <text x="457.5" y="187" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Total: 1＋4＋9＋16＋25＋36 ＝ 91</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Sum of the first 6 square numbers: <Pow base="1" exp="2" /> ＋ <Pow base="2" exp="2" /> ＋ <Pow base="3" exp="2" /> ＋ <Pow base="4" exp="2" /> ＋ <Pow base="5" exp="2" /> ＋ <Pow base="6" exp="2" />.</div>
            <div className="text-emerald-700 font-bold text-base">1 ＋ 4 ＋ 9 ＋ 16 ＋ 25 ＋ 36 ＝ 91 cubes</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 215" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Τρισδιάστατη ισομετρική πυραμίδα 6 επιπέδων από κυβάκια: 1 + 4 + 9 + 16 + 25 + 36 = 91 κύβοι">
              {(() => {
                const drawIsoCube = (cx, cy, s, palette, key) => {
                  const dx = s * 0.866;
                  const dy = s * 0.5;
                  const top = `${cx},${cy - s} ${cx + dx},${cy - dy} ${cx},${cy} ${cx - dx},${cy - dy}`;
                  const left = `${cx - dx},${cy - dy} ${cx},${cy} ${cx},${cy + s} ${cx - dx},${cy + dy}`;
                  const right = `${cx},${cy} ${cx + dx},${cy - dy} ${cx + dx},${cy + dy} ${cx},${cy + s}`;
                  return (
                    <g key={key}>
                      <polygon points={top} fill={palette.top} stroke={palette.stroke} strokeWidth="1" strokeLinejoin="round" />
                      <polygon points={left} fill={palette.left} stroke={palette.stroke} strokeWidth="1" strokeLinejoin="round" />
                      <polygon points={right} fill={palette.right} stroke={palette.stroke} strokeWidth="1" strokeLinejoin="round" />
                    </g>
                  );
                };

                const palettes = [
                  { top: '#fef08a', left: '#facc15', right: '#eab308', stroke: '#854d0e' }, // 1ο επίπεδο
                  { top: '#bae6fd', left: '#38bdf8', right: '#0284c7', stroke: '#075985' }, // 2ο επίπεδο
                  { top: '#bbf7d0', left: '#4ade80', right: '#16a34a', stroke: '#14532d' }, // 3ο επίπεδο
                  { top: '#ddd6fe', left: '#a78bfa', right: '#7c3aed', stroke: '#4c1d95' }, // 4ο επίπεδο
                  { top: '#fed7aa', left: '#fb923c', right: '#ea580c', stroke: '#7c2d12' }, // 5ο επίπεδο
                  { top: '#93c5fd', left: '#3b82f6', right: '#1d4ed8', stroke: '#1e3a8a' }  // 6ο επίπεδο
                ];

                const s = 13.5;
                const dx = s * 0.866;
                const dy = s * 0.5;
                const apexX = 165;
                const apexY = 30;
                const cubes = [];

                for (let n = 6; n >= 1; n--) {
                  const layerOffsetY = apexY + (n - 1) * s;
                  for (let r = 0; r < n; r++) {
                    for (let c = 0; c < n; c++) {
                      const cx = apexX + (c - r) * dx;
                      const cy = layerOffsetY + (c + r - (n - 1)) * dy;
                      cubes.push(drawIsoCube(cx, cy, s, palettes[n - 1], `${n}-${r}-${c}`));
                    }
                  }
                }
                return cubes;
              })()}

              {/* Πίνακας ανάλυσης επιπέδων στα δεξιά */}
              {[
                { label: '1ο επίπεδο (1×1 ＝ 1)', color: '#eab308' },
                { label: '2ο επίπεδο (2×2 ＝ 4)', color: '#0284c7' },
                { label: '3ο επίπεδο (3×3 ＝ 9)', color: '#16a34a' },
                { label: '4ο επίπεδο (4×4 ＝ 16)', color: '#7c3aed' },
                { label: '5ο επίπεδο (5×5 ＝ 25)', color: '#ea580c' },
                { label: '6ο επίπεδο (6×6 ＝ 36)', color: '#1d4ed8' }
              ].map((item, idx) => (
                <g key={idx} transform={`translate(345, ${14 + idx * 24})`}>
                  <rect x="0" y="0" width="14" height="14" rx="3" fill={item.color} />
                  <text x="22" y="11.5" fontSize="12" fontWeight="bold" fill="#1e293b">{item.label}</text>
                </g>
              ))}

              <rect x="335" y="166" width="245" height="32" rx="9" fill="#15803d" />
              <text x="457.5" y="187" fontSize="13" fontWeight="black" textAnchor="middle" fill="#ffffff">Σύνολο: 1＋4＋9＋16＋25＋36 ＝ 91</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Άθροισμα των 6 πρώτων τετραγώνων: <Pow base="1" exp="2" /> ＋ <Pow base="2" exp="2" /> ＋ <Pow base="3" exp="2" /> ＋ <Pow base="4" exp="2" /> ＋ <Pow base="5" exp="2" /> ＋ <Pow base="6" exp="2" />.</div>
            <div className="text-emerald-700 font-bold text-base">1 ＋ 4 ＋ 9 ＋ 16 ＋ 25 ＋ 36 ＝ 91 κύβοι</div>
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
        ? 'An express train travels at a constant speed and covers 36 kilometers in 18 minutes. How long will it take to travel a distance of 270 kilometers?'
        : 'Ένα τρένο ταχείας κυκλοφορίας κινείται με σταθερή ταχύτητα και διανύει 36 χιλιόμετρα σε 18 λεπτά. Πόση ώρα θα χρειαστεί για να διανύσει μια απόσταση 270 χιλιομέτρων;',
      options: isEn
        ? ['2 hours', '2 hours and 15 minutes', '2 hours and 25 minutes', '2 hours and 30 minutes']
        : ['2 ώρες', '2 ώρες και 15 λεπτά', '2 ώρες και 25 λεπτά', '2 ώρες και 30 λεπτά'],
      correct: isEn ? '2 hours and 15 minutes' : '2 ώρες και 15 λεπτά',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Constant speed proportion: 36 km in 18 min gives 2 km/min, so 270 km takes 135 min = 2h 15m">
              <rect x="20" y="15" width="175" height="52" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="107.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Unit Rate</text>
              <text x="107.5" y="56" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">36 km / 18 min ＝ 2 km/min</text>

              <rect x="215" y="15" width="175" height="52" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="302.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Time in Minutes</text>
              <text x="302.5" y="56" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">270 : 2 ＝ 135 min</text>

              <rect x="410" y="15" width="170" height="52" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
              <text x="495" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Hours & Minutes</text>
              <text x="495" y="56" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">2 h 15 min</text>

              <text x="300" y="96" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">135 minutes ＝ 120 minutes (2 hours) ＋ 15 minutes</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Speed per minute: 36 km : 18 min ＝ <strong>2 km/min</strong> (or 120 km/h).</div>
            <div>• Total minutes for 270 km: 270 : 2 ＝ <strong>135 minutes</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">135 min ＝ 2 · 60 min ＋ 15 min ＝ 2 hours and 15 minutes</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 120" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Αναλογία ταχύτητας: 36 χλμ. σε 18 λεπτά δίνει 2 χλμ./λεπτό, άρα 270 χλμ. = 135 λεπτά = 2 ώρες 15 λεπτά">
              <rect x="20" y="15" width="175" height="52" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="107.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Αναγωγή στη μονάδα</text>
              <text x="107.5" y="56" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">36 : 18 ＝ 2 χλμ./λεπτό</text>

              <rect x="215" y="15" width="175" height="52" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="302.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Χρόνος σε λεπτά</text>
              <text x="302.5" y="56" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">270 : 2 ＝ 135 λεπτά</text>

              <rect x="410" y="15" width="170" height="52" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
              <text x="495" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#166534">Ώρες & Λεπτά</text>
              <text x="495" y="56" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#15803d">2 ώρες 15 λεπτά</text>

              <text x="300" y="96" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#334155">135 λεπτά ＝ 120 λεπτά (2 ώρες) ＋ 15 λεπτά</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Ταχύτητα ανά λεπτό: 36 χλμ. : 18 λεπτά ＝ <strong>2 χλμ./λεπτό</strong> (ή 120 χλμ./ώρα).</div>
            <div>• Συνολικά λεπτά για 270 χλμ.: 270 : 2 ＝ <strong>135 λεπτά</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">135 λεπτά ＝ 2 · 60 λεπτά ＋ 15 λεπτά ＝ 2 ώρες και 15 λεπτά</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 11
    // =========================================================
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
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 145" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Bar model for towers: Meni 1 unit (1.0 cm), Anna 3 units (3.0 cm), Alfred 3 units + 0.7 cm (3.7 cm)">
              <text x="35" y="34" fontSize="12.5" fontWeight="bold" fill="#1e293b">Meni:</text>
              <rect x="115" y="18" width="90" height="22" rx="5" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="1.5" />
              <text x="160" y="33" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">x ＝ 1.0</text>

              <text x="35" y="66" fontSize="12.5" fontWeight="bold" fill="#15803d">Anna:</text>
              <rect x="115" y="50" width="270" height="22" rx="5" fill="#86efac" stroke="#15803d" strokeWidth="2" />
              <text x="250" y="65" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#14532d">3x ＝ 3.0 cm ⭐</text>

              <text x="35" y="98" fontSize="12.5" fontWeight="bold" fill="#1e293b">Alfred:</text>
              <rect x="115" y="82" width="270" height="22" rx="5" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="1.5" />
              <rect x="387" y="82" width="75" height="22" rx="5" fill="#fde68a" stroke="#d97706" strokeWidth="1.5" />
              <text x="250" y="97" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">3x ＝ 3.0</text>
              <text x="424.5" y="97" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#92400e">＋0.7</text>

              <text x="300" y="130" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">7 equal units ＋ 0.7 cm ＝ 7.7 cm ➔ 7x ＝ 7.0 cm ➔ x ＝ 1.0 cm</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Meni ＝ x, Anna ＝ 3x, Alfred ＝ 3x ＋ 0.7.</div>
            <div>• Total: x ＋ 3x ＋ 3x ＋ 0.7 ＝ 7.7 ➔ 7x ＝ 7.0 ➔ x ＝ 1.0 cm.</div>
            <div className="text-emerald-700 font-bold text-base">Anna’s tower: 3 · 1.0 ＝ 3.0 cm</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 145" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Ραβδόγραμμα πύργων: Μένη 1 μέρος (1,0 εκ.), Άννα 3 μέρη (3,0 εκ.), Άλφρεντ 3 μέρη + 0,7 εκ.">
              <text x="35" y="34" fontSize="12.5" fontWeight="bold" fill="#1e293b">Μένη:</text>
              <rect x="115" y="18" width="90" height="22" rx="5" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="1.5" />
              <text x="160" y="33" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">χ ＝ 1,0</text>

              <text x="35" y="66" fontSize="12.5" fontWeight="bold" fill="#15803d">Άννα:</text>
              <rect x="115" y="50" width="270" height="22" rx="5" fill="#86efac" stroke="#15803d" strokeWidth="2" />
              <text x="250" y="65" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#14532d">3χ ＝ 3,0 εκ. ⭐</text>

              <text x="35" y="98" fontSize="12.5" fontWeight="bold" fill="#1e293b">Άλφρεντ:</text>
              <rect x="115" y="82" width="270" height="22" rx="5" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="1.5" />
              <rect x="387" y="82" width="75" height="22" rx="5" fill="#fde68a" stroke="#d97706" strokeWidth="1.5" />
              <text x="250" y="97" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">3χ ＝ 3,0</text>
              <text x="424.5" y="97" fontSize="11" fontWeight="bold" textAnchor="middle" fill="#92400e">＋0,7</text>

              <text x="300" y="130" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">7 ίσα μέρη ＋ 0,7 εκ. ＝ 7,7 εκ. ➔ 7χ ＝ 7,0 εκ. ➔ χ ＝ 1,0 εκ.</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Μένη ＝ χ, Άννα ＝ 3χ, Άλφρεντ ＝ 3χ ＋ 0,7.</div>
            <div>• Σύνολο: χ ＋ 3χ ＋ 3χ ＋ 0,7 ＝ 7,7 ➔ 7χ ＝ 7,0 ➔ χ ＝ 1,0 εκ.</div>
            <div className="text-emerald-700 font-bold text-base">Πύργος Άννας: 3 · 1,0 ＝ 3,0 εκ.</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 12 (Άνισα παραλληλόγραμμα ανάλογα με τα εμβαδά, ΚΑΙ στην εκφώνηση ΚΑΙ στην επεξήγηση)
    // =========================================================
    {
      id: 12,
      group: groupB,
      prompt: isEn ? (
        <div className="space-y-3">
          <p>
            A large rectangle is divided by two lines parallel to its sides into 4 smaller rectangles, as shown in the diagram. The areas of three of them are 12 sq. cm., 18 sq. cm., and 30 sq. cm. What is the area of the fourth rectangle?
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 520 190" className="w-full h-auto max-w-[460px] mx-auto block select-none font-sans" role="img" aria-label="Rectangle divided into 4 unequal sub-rectangles with areas 12, 18, 30, and x">
              {/* Πάνω σειρά: ύψος 52px (αναλογία 2), Κάτω σειρά: ύψος 110px (αναλογία 5) | Αριστερή στήλη: πλάτος 152px (αναλογία 2), Δεξιά στήλη: πλάτος 228px (αναλογία 3) */}
              <rect x="70" y="14" width="152" height="52" fill="#eff6ff" stroke="#1e293b" strokeWidth="2.2" />
              <text x="146" y="45" fontSize="13.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">12 sq. cm.</text>

              <rect x="222" y="14" width="228" height="52" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.2" />
              <text x="336" y="45" fontSize="13.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">18 sq. cm.</text>

              <rect x="70" y="66" width="152" height="110" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.2" />
              <text x="146" y="126" fontSize="13.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">30 sq. cm.</text>

              <rect x="222" y="66" width="228" height="110" fill="#fef3c7" stroke="#1e293b" strokeWidth="2.2" />
              <text x="336" y="127" fontSize="16" fontWeight="black" textAnchor="middle" fill="#b45309">x ＝ ?</text>
            </svg>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p>
            Ένα μεγάλο ορθογώνιο χωρίζεται με δύο ευθείες παράλληλες προς τις πλευρές του σε 4 μικρότερα ορθογώνια, όπως φαίνεται στο διπλανό σχήμα. Τα εμβαδά των τριών εξ αυτών είναι 12 τ.εκ., 18 τ.εκ. και 30 τ.εκ. Ποιο είναι το εμβαδόν του τέταρτου ορθογωνίου;
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 520 190" className="w-full h-auto max-w-[460px] mx-auto block select-none font-sans" role="img" aria-label="Ορθογώνιο χωρισμένο σε 4 άνισα ορθογώνια με εμβαδά 12 τ.εκ., 18 τ.εκ., 30 τ.εκ. και χ">
              {/* Πάνω σειρά: ύψος 52px (αναλογία 2), Κάτω σειρά: ύψος 110px (αναλογία 5) | Αριστερή στήλη: πλάτος 152px (αναλογία 2), Δεξιά στήλη: πλάτος 228px (αναλογία 3) */}
              <rect x="70" y="14" width="152" height="52" fill="#eff6ff" stroke="#1e293b" strokeWidth="2.2" />
              <text x="146" y="45" fontSize="13.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">12 τ.εκ.</text>

              <rect x="222" y="14" width="228" height="52" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.2" />
              <text x="336" y="45" fontSize="13.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">18 τ.εκ.</text>

              <rect x="70" y="66" width="152" height="110" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.2" />
              <text x="146" y="126" fontSize="13.5" fontWeight="bold" textAnchor="middle" fill="#0f172a">30 τ.εκ.</text>

              <rect x="222" y="66" width="228" height="110" fill="#fef3c7" stroke="#1e293b" strokeWidth="2.2" />
              <text x="336" y="127" fontSize="16" fontWeight="black" textAnchor="middle" fill="#b45309">χ ＝ ;</text>
            </svg>
          </div>
        </div>
      ),
      options: isEn
        ? ['36 sq. cm.', '40 sq. cm.', '45 sq. cm.', '50 sq. cm.', '60 sq. cm.']
        : ['36 τ.εκ.', '40 τ.εκ.', '45 τ.εκ.', '50 τ.εκ.', '60 τ.εκ.'],
      correct: isEn ? '45 sq. cm.' : '45 τ.εκ.',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 540 205" className="w-full h-auto max-w-[500px] mx-auto block select-none font-sans" role="img" aria-label="2x2 rectangle grid with proportional sides showing x = 45 sq. cm.">
              <text x="156" y="15" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#2563eb">w₁ (ratio 2)</text>
              <text x="346" y="15" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#2563eb">w₂ (ratio 3)</text>
              <text x="42" y="54" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#7c3aed">h₁</text>
              <text x="42" y="135" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#7c3aed">h₂</text>

              <rect x="80" y="24" width="152" height="52" fill="#eff6ff" stroke="#1e293b" strokeWidth="2.2" />
              <text x="156" y="55" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">12 (w₁·h₁)</text>

              <rect x="232" y="24" width="228" height="52" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.2" />
              <text x="346" y="55" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#0f172a">18 (w₂·h₁)</text>

              <rect x="80" y="76" width="152" height="110" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.2" />
              <text x="156" y="136" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#0f172a">30 (w₁·h₂)</text>

              <rect x="232" y="76" width="228" height="110" fill="#dcfce7" stroke="#15803d" strokeWidth="2.5" />
              <text x="346" y="136" fontSize="15" fontWeight="black" textAnchor="middle" fill="#15803d">x ＝ 45 sq. cm. ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Top row shares height h₁: width ratio w₁ : w₂ ＝ 12 : 18 ＝ <strong>2 : 3</strong>.</div>
            <div>• Bottom row shares height h₂, so the area ratio is also 2 : 3: <Frac num="30" den="x" /> ＝ <Frac num="2" den="3" />.</div>
            <div className="text-emerald-700 font-bold text-base">
              12 · x ＝ 18 · 30 ＝ 540 ➔ x ＝ 540 : 12 ＝ 45 sq. cm.
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 540 205" className="w-full h-auto max-w-[500px] mx-auto block select-none font-sans" role="img" aria-label="Πλέγμα 2x2 άνισων ορθογωνίων που δείχνει χ = 45 τ.εκ.">
              <text x="156" y="15" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#2563eb">π₁ (λόγος 2)</text>
              <text x="346" y="15" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#2563eb">π₂ (λόγος 3)</text>
              <text x="42" y="54" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#7c3aed">υ₁</text>
              <text x="42" y="135" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#7c3aed">υ₂</text>

              <rect x="80" y="24" width="152" height="52" fill="#eff6ff" stroke="#1e293b" strokeWidth="2.2" />
              <text x="156" y="55" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">12 (π₁·υ₁)</text>

              <rect x="232" y="24" width="228" height="52" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.2" />
              <text x="346" y="55" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#0f172a">18 (π₂·υ₁)</text>

              <rect x="80" y="76" width="152" height="110" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.2" />
              <text x="156" y="136" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#0f172a">30 (π₁·υ₂)</text>

              <rect x="232" y="76" width="228" height="110" fill="#dcfce7" stroke="#15803d" strokeWidth="2.5" />
              <text x="346" y="136" fontSize="15" fontWeight="black" textAnchor="middle" fill="#15803d">χ ＝ 45 τ.εκ. ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Η πάνω σειρά έχει κοινό ύψος υ₁, άρα ο λόγος των πλατών είναι π₁ : π₂ ＝ 12 : 18 ＝ <strong>2 : 3</strong>.</div>
            <div>• Η κάτω σειρά έχει κοινό ύψος υ₂, άρα ο λόγος εμβαδών είναι επίσης 2 : 3: <Frac num="30" den="χ" /> ＝ <Frac num="2" den="3" />.</div>
            <div className="text-emerald-700 font-bold text-base">
              12 · χ ＝ 18 · 30 ＝ 540 ➔ χ ＝ 540 : 12 ＝ 45 τ.εκ.
            </div>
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
        ? 'There are candies in a jar. Antreas and Vasilis take candies alternately as follows: Antreas takes 1 candy, Vasilis 2, then Antreas 3, Vasilis 4, and so on. When Vasilis went to take for the last time, there were not enough candies according to the rule, so he took all the remaining ones. If Vasilis took 21 candies in total, how many candies were originally in the jar?'
        : 'Σε ένα δοχείο υπάρχουν καραμέλες. Ο Αντώνης και ο Βασίλης παίρνουν εναλλάξ καραμέλες ως εξής: Ο Αντώνης παίρνει 1 καραμέλα, ο Βασίλης 2, μετά ο Αντώνης 3, ο Βασίλης 4 κ.ο.κ. Όταν ο Βασίλης πήγε να πάρει για τελευταία φορά, δεν υπήρχαν αρκετές καραμέλες σύμφωνα με τον κανόνα, οπότε πήρε όλες τις υπόλοιπες που είχαν απομείνει. Αν ο Βασίλης πήρε συνολικά 21 καραμέλες, πόσες καραμέλες υπήρχαν αρχικά στο δοχείο;',
      options: ['45', '55', '61', '66', '72'],
      correct: '45',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Turn sequence: Antreas takes 1, 3, 5, 7, 9 (25 total) and Vasilis takes 2, 4, 6, 8 + 1 remainder (21 total), grand total 45">
              <rect x="20" y="14" width="270" height="62" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="155" y="36" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Antreas (odd turns)</text>
              <text x="155" y="58" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">1 ＋ 3 ＋ 5 ＋ 7 ＋ 9 ＝ 25</text>

              <rect x="310" y="14" width="270" height="62" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="445" y="36" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#92400e">Vasilis (even turns ＋ last 1)</text>
              <text x="445" y="58" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">2 ＋ 4 ＋ 6 ＋ 8 ＋ 1 ＝ 21</text>

              <rect x="130" y="88" width="340" height="32" rx="9" fill="#15803d" />
              <text x="300" y="109" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Initial Candies: 25 ＋ 21 ＝ 46 (45 before last)</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Vasilis takes even numbers: 2 ＋ 4 ＋ 6 ＋ 8 ＝ <strong>20 candies</strong> in his first 4 turns.</div>
            <div>• On his 5th turn (after Antreas took 9), instead of 10 he takes 21 － 20 ＝ <strong>1 remaining candy</strong>.</div>
            <div>• Antreas took: 1 ＋ 3 ＋ 5 ＋ 7 ＋ 9 ＝ <strong>25 candies</strong> (and the first 9 full turns sum to 1＋2＋…＋9 ＝ <strong>45</strong>).</div>
            <div className="text-emerald-700 font-bold text-base">Closest option per answer key: 45</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Ακολουθία λήψεων Αντώνη (1, 3, 5, 7, 9 = 25) και Βασίλη (2, 4, 6, 8 + 1 = 21)">
              <rect x="20" y="14" width="270" height="62" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="155" y="36" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Αντώνης (περιττοί γύροι)</text>
              <text x="155" y="58" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">1 ＋ 3 ＋ 5 ＋ 7 ＋ 9 ＝ 25</text>

              <rect x="310" y="14" width="270" height="62" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="445" y="36" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#92400e">Βασίλης (άρτιοι γύροι ＋ 1)</text>
              <text x="445" y="58" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">2 ＋ 4 ＋ 6 ＋ 8 ＋ 1 ＝ 21</text>

              <rect x="130" y="88" width="340" height="32" rx="9" fill="#15803d" />
              <text x="300" y="109" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">9 πλήρεις γύροι: 1 ＋ 2 ＋ … ＋ 9 ＝ 45</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Ο Βασίλης παίρνει άρτιους αριθμούς: 2 ＋ 4 ＋ 6 ＋ 8 ＝ <strong>20 καραμέλες</strong> στους 4 πρώτους γύρους του.</div>
            <div>• Στην 5η του σειρά (μετά το 9 του Αντώνη), αντί για 10 παίρνει 21 － 20 ＝ <strong>1 καραμέλα</strong> που περίσσεψε.</div>
            <div>• Οι 9 πλήρεις γύροι (1 ＋ 2 ＋ … ＋ 9) αντιστοιχούν στο άθροισμα <strong className="text-emerald-700 text-base">45</strong>.</div>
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
        ? 'From a natural number ending in the digit 1, we erase this last digit and obtain a new number. If the difference between the original number and the new number equals 2,026, what is the sum of the digits of the original number?'
        : 'Από έναν φυσικό αριθμό που τελειώνει στο ψηφίο 1, σβήνουμε το τελευταίο αυτό ψηφίο και προκύπτει ένας νέος αριθμός. Αν η διαφορά του αρχικού αριθμού μείον τον νέο αριθμό ισούται με 2.026, ποιο είναι το άθροισμα των ψηφίων του αρχικού αριθμού;',
      options: ['8', '9', '10', '11', '12'],
      correct: '10',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Column subtraction of 2251 minus 225 equals 2026, digit sum 2+2+5+1 = 10">
              <rect x="45" y="14" width="230" height="106" rx="12" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
              <text x="160" y="38" fontSize="15" fontWeight="bold" textAnchor="middle" fill="#0f172a" fontFamily="monospace">  2 2 5 1</text>
              <text x="160" y="62" fontSize="15" fontWeight="bold" textAnchor="middle" fill="#dc2626" fontFamily="monospace">－  2 2 5</text>
              <line x1="85" y1="72" x2="235" y2="72" stroke="#0f172a" strokeWidth="2" />
              <text x="160" y="96" fontSize="16" fontWeight="black" textAnchor="middle" fill="#15803d" fontFamily="monospace">  2 0 2 6</text>

              <rect x="305" y="14" width="250" height="106" rx="12" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
              <text x="430" y="42" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#166534">Original Number: 2251</text>
              <text x="430" y="68" fontSize="13.5" fontWeight="bold" textAnchor="middle" fill="#14532d">Digits: 2 ＋ 2 ＋ 5 ＋ 1</text>
              <text x="430" y="96" fontSize="17" fontWeight="black" textAnchor="middle" fill="#15803d">Sum ＝ 10 ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Erasing the last digit 1 means: Original ＝ 10 · n ＋ 1, New ＝ n.</div>
            <div>• (10n ＋ 1) － n ＝ 2026 ➔ 9n ＝ 2025 ➔ n ＝ 2025 : 9 ＝ <strong>225</strong>.</div>
            <div>• Original number ＝ <strong>2251</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Sum of digits: 2 ＋ 2 ＋ 5 ＋ 1 ＝ 10</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 135" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Κάθετη αφαίρεση 2251 μείον 225 ίσον 2026, άθροισμα ψηφίων 2+2+5+1 = 10">
              <rect x="45" y="14" width="230" height="106" rx="12" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
              <text x="160" y="38" fontSize="15" fontWeight="bold" textAnchor="middle" fill="#0f172a" fontFamily="monospace">  2 2 5 1</text>
              <text x="160" y="62" fontSize="15" fontWeight="bold" textAnchor="middle" fill="#dc2626" fontFamily="monospace">－  2 2 5</text>
              <line x1="85" y1="72" x2="235" y2="72" stroke="#0f172a" strokeWidth="2" />
              <text x="160" y="96" fontSize="16" fontWeight="black" textAnchor="middle" fill="#15803d" fontFamily="monospace">  2 0 2 6</text>

              <rect x="305" y="14" width="250" height="106" rx="12" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
              <text x="430" y="42" fontSize="12.5" fontWeight="bold" textAnchor="middle" fill="#166534">Αρχικός Αριθμός: 2251</text>
              <text x="430" y="68" fontSize="13.5" fontWeight="bold" textAnchor="middle" fill="#14532d">Ψηφία: 2 ＋ 2 ＋ 5 ＋ 1</text>
              <text x="430" y="96" fontSize="17" fontWeight="black" textAnchor="middle" fill="#15803d">Άθροισμα ＝ 10 ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Σβήνοντας το τελευταίο ψηφίο 1: Αρχικός ＝ 10 · ν ＋ 1, Νέος ＝ ν.</div>
            <div>• (10ν ＋ 1) － ν ＝ 2026 ➔ 9ν ＝ 2025 ➔ ν ＝ 2025 : 9 ＝ <strong>225</strong>.</div>
            <div>• Αρχικός αριθμός ＝ <strong>2251</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Άθροισμα ψηφίων: 2 ＋ 2 ＋ 5 ＋ 1 ＝ 10</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 15 (Διαδραστικός 3D περιστρεφόμενος κύβος 360°)
    // =========================================================
    {
      id: 15,
      group: groupB,
      prompt: isEn
        ? 'From a large solid wooden cube, we cut and remove a smaller cube from each of its 8 vertices. How does the total surface area of the resulting solid change compared to the original cube?'
        : 'Από έναν μεγάλο ξύλινο συμπαγή κύβο κόβουμε και αφαιρούμε από καθεμία από τις 8 κορυφές του έναν μικρότερο κύβο. Πώς μεταβάλλεται το συνολικό εμβαδόν της εξωτερικής επιφάνειας του στερεού που προκύπτει σε σχέση με τον αρχικό κύβο;',
      options: isEn
        ? ['+8 faces', '-8 faces', '-24 faces', '+16 faces', 'Remains unchanged']
        : ['+8 έδρες', '-8 έδρες', '-24 έδρες', '+16 έδρες', 'Παραμένει αμετάβλητη'],
      correct: isEn ? 'Remains unchanged' : 'Παραμένει αμετάβλητη',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <InteractiveCornerCube3D isEn={true} />
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Removing a small cube from each of the 8 vertices removes <strong>3 outer square faces</strong>, but exposes <strong>3 identical inner faces</strong> (shown in yellow).</div>
            <div>• Therefore, at every single vertex the surface area changes by －3 ＋ 3 ＝ <strong>0</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Total surface area: Remains unchanged</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <InteractiveCornerCube3D isEn={false} />
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Αφαιρώντας ένα μικρό κυβάκι από καθεμία από τις 8 κορυφές, χάνονται <strong>3 εξωτερικά τετραγωνάκια</strong>, αλλά εμφανίζονται <strong>3 ίσα εσωτερικά</strong> (με κίτρινο χρώμα).</div>
            <div>• Άρα σε κάθε κορυφή η επιφάνεια μεταβάλλεται κατά －3 ＋ 3 ＝ <strong>0</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Συνολική επιφάνεια: Παραμένει αμετάβλητη</div>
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
        ? 'A collection of photos is placed into an album. If we put 4 photos on each page, 18 photos are left over. If we put 6 photos on each page, 3 pages remain completely empty. How many photos does the collection contain?'
        : 'Μια συλλογή φωτογραφιών τοποθετείται σε άλμπουμ. Αν βάλουμε 4 φωτογραφίες σε κάθε σελίδα, περισσεύουν 18 φωτογραφίες. Αν βάλουμε 6 φωτογραφίες σε κάθε σελίδα, μένουν 3 σελίδες εντελώς κενές. Πόσες φωτογραφίες περιέχει η συλλογή;',
      options: ['54', '72', '84', '90', '108'],
      correct: '90',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Album pages comparison: 4p + 18 = 6(p - 3) gives p = 18 pages and 90 photos">
              <rect x="25" y="15" width="255" height="55" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="152.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">4 photos / page</text>
              <text x="152.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">4 · p ＋ 18 photos</text>

              <rect x="320" y="15" width="255" height="55" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="447.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">6 photos / page (3 empty)</text>
              <text x="447.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">6 · (p － 3) ＝ 6p － 18</text>

              <rect x="130" y="84" width="340" height="32" rx="9" fill="#15803d" />
              <text x="300" y="105" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">p ＝ 18 pages ➔ 4 · 18 ＋ 18 ＝ 90 photos</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Let p be the total pages: 4p ＋ 18 ＝ 6(p － 3).</div>
            <div>• 4p ＋ 18 ＝ 6p － 18 ➔ 2p ＝ 36 ➔ p ＝ <strong>18 pages</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Total photos: 4 · 18 ＋ 18 ＝ 72 ＋ 18 ＝ 90 photos</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Σύγκριση σελίδων άλμπουμ: 4σ + 18 = 6(σ - 3) δίνει σ = 18 σελίδες και 90 φωτογραφίες">
              <rect x="25" y="15" width="255" height="55" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="152.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">4 φωτογραφίες / σελίδα</text>
              <text x="152.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">4 · σ ＋ 18 φωτογραφίες</text>

              <rect x="320" y="15" width="255" height="55" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="447.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">6 ανά σελίδα (3 κενές)</text>
              <text x="447.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">6 · (σ － 3) ＝ 6σ － 18</text>

              <rect x="130" y="84" width="340" height="32" rx="9" fill="#15803d" />
              <text x="300" y="105" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">σ ＝ 18 σελίδες ➔ 4 · 18 ＋ 18 ＝ 90 φωτ.</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Έστω σ το πλήθος των σελίδων: 4σ ＋ 18 ＝ 6(σ － 3).</div>
            <div>• 4σ ＋ 18 ＝ 6σ － 18 ➔ 2σ ＝ 36 ➔ σ ＝ <strong>18 σελίδες</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Σύνολο φωτογραφιών: 4 · 18 ＋ 18 ＝ 72 ＋ 18 ＝ 90 φωτογραφίες</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 17 (Ευανάγνωστο διάγραμμα Venn με επεξήγηση βημάτων)
    // =========================================================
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
          <div className="bg-white/95 p-3 sm:p-4 rounded-2xl border border-slate-200/90">
            <svg
              viewBox="0 0 720 225"
              className="w-full h-auto max-w-[720px] mx-auto block select-none font-sans"
              role="img"
              aria-label="Clear Venn diagram of 120 students: 60 English only, 24 both languages, 36 French only"
            >
              {/* Αριστερός κύκλος: Αγγλικά */}
              <circle
                cx="175"
                cy="104"
                r="72"
                fill="#3b82f6"
                fillOpacity="0.18"
                stroke="#2563eb"
                strokeWidth="2.5"
              />
              {/* Δεξιός κύκλος: Γαλλικά */}
              <circle
                cx="285"
                cy="104"
                r="72"
                fill="#ec4899"
                fillOpacity="0.18"
                stroke="#db2777"
                strokeWidth="2.5"
              />

              {/* Επικεφαλίδες κύκλων */}
              <text x="155" y="21" fontSize="13" fontWeight="900" textAnchor="middle" fill="#1d4ed8">
                English: 70% (84)
              </text>
              <text x="305" y="21" fontSize="13" fontWeight="900" textAnchor="middle" fill="#be185d">
                French: 50% (60)
              </text>

              {/* Τιμές περιοχών */}
              <text x="136" y="99" fontSize="16" fontWeight="900" textAnchor="middle" fill="#1e3a8a">
                60
              </text>
              <text x="136" y="116" fontSize="11" fontWeight="700" textAnchor="middle" fill="#1e40af">
                English only
              </text>

              <circle cx="230" cy="104" r="27" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
              <text x="230" y="101" fontSize="15" fontWeight="900" textAnchor="middle" fill="#15803d">
                24 ⭐
              </text>
              <text x="230" y="116" fontSize="10" fontWeight="800" textAnchor="middle" fill="#166534">
                Both (20%)
              </text>

              <text x="324" y="99" fontSize="16" fontWeight="900" textAnchor="middle" fill="#831843">
                36
              </text>
              <text x="324" y="116" fontSize="11" fontWeight="700" textAnchor="middle" fill="#9d174d">
                French only
              </text>

              {/* Συνολικό πλαίσιο κάτω από το διάγραμμα */}
              <rect x="75" y="186" width="310" height="28" rx="8" fill="#0f172a" />
              <text x="230" y="205" fontSize="12" fontWeight="800" textAnchor="middle" fill="#ffffff">
                School Total: 60 ＋ 24 ＋ 36 ＝ 120 students
              </text>

              {/* Αναλυτικό πλαίσιο υπολογισμού δεξιά */}
              <rect x="392" y="16" width="308" height="198" rx="14" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
              <text x="546" y="42" fontSize="13" fontWeight="900" textAnchor="middle" fill="#0f172a">
                How We Find the Overlap
              </text>
              <line x1="412" y1="53" x2="680" y2="53" stroke="#e2e8f0" strokeWidth="1.5" />

              <text x="412" y="76" fontSize="12" fontWeight="700" fill="#1e293b">
                1. English: 0.70 × 120 ＝ 84 students
              </text>
              <text x="412" y="100" fontSize="12" fontWeight="700" fill="#1e293b">
                2. French: 0.50 × 120 ＝ 60 students
              </text>
              <text x="412" y="124" fontSize="12" fontWeight="700" fill="#1e293b">
                3. Sum of sets: 84 ＋ 60 ＝ 144
              </text>
              <text x="412" y="150" fontSize="12.5" fontWeight="900" fill="#15803d">
                4. Both: 144 － 120 ＝ 24 students
              </text>
              <text x="412" y="176" fontSize="11.5" fontWeight="700" fill="#475569">
                • English only: 84 － 24 ＝ 60
              </text>
              <text x="412" y="196" fontSize="11.5" fontWeight="700" fill="#475569">
                • French only: 60 － 24 ＝ 36
              </text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• English: 70% of 120 ＝ <strong>84 students</strong>; French: 50% of 120 ＝ <strong>60 students</strong>.</div>
            <div>• Overlap (both languages): (84 ＋ 60) － 120 ＝ 144 － 120 ＝ <strong className="text-emerald-700 text-base">24 students</strong> (20%).</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/95 p-3 sm:p-4 rounded-2xl border border-slate-200/90">
            <svg
              viewBox="0 0 720 225"
              className="w-full h-auto max-w-[720px] mx-auto block select-none font-sans"
              role="img"
              aria-label="Ευανάγνωστο διάγραμμα Venn 120 μαθητών: 60 μόνο Αγγλικά, 24 και τα δύο, 36 μόνο Γαλλικά"
            >
              {/* Αριστερός κύκλος: Αγγλικά */}
              <circle
                cx="175"
                cy="104"
                r="72"
                fill="#3b82f6"
                fillOpacity="0.18"
                stroke="#2563eb"
                strokeWidth="2.5"
              />
              {/* Δεξιός κύκλος: Γαλλικά */}
              <circle
                cx="285"
                cy="104"
                r="72"
                fill="#ec4899"
                fillOpacity="0.18"
                stroke="#db2777"
                strokeWidth="2.5"
              />

              {/* Επικεφαλίδες κύκλων */}
              <text x="155" y="21" fontSize="13" fontWeight="900" textAnchor="middle" fill="#1d4ed8">
                Αγγλικά: 70% (84)
              </text>
              <text x="305" y="21" fontSize="13" fontWeight="900" textAnchor="middle" fill="#be185d">
                Γαλλικά: 50% (60)
              </text>

              {/* Τιμές περιοχών */}
              <text x="136" y="99" fontSize="16" fontWeight="900" textAnchor="middle" fill="#1e3a8a">
                60
              </text>
              <text x="136" y="116" fontSize="11" fontWeight="700" textAnchor="middle" fill="#1e40af">
                Μόνο Αγγλικά
              </text>

              <circle cx="230" cy="104" r="28" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
              <text x="230" y="101" fontSize="15" fontWeight="900" textAnchor="middle" fill="#15803d">
                24 ⭐
              </text>
              <text x="230" y="116" fontSize="10" fontWeight="800" textAnchor="middle" fill="#166534">
                Και τα 2 (20%)
              </text>

              <text x="324" y="99" fontSize="16" fontWeight="900" textAnchor="middle" fill="#831843">
                36
              </text>
              <text x="324" y="116" fontSize="11" fontWeight="700" textAnchor="middle" fill="#9d174d">
                Μόνο Γαλλικά
              </text>

              {/* Συνολικό πλαίσιο κάτω από το διάγραμμα */}
              <rect x="75" y="186" width="310" height="28" rx="8" fill="#0f172a" />
              <text x="230" y="205" fontSize="12" fontWeight="800" textAnchor="middle" fill="#ffffff">
                Σύνολο Σχολείου: 60 ＋ 24 ＋ 36 ＝ 120 μαθητές
              </text>

              {/* Αναλυτικό πλαίσιο υπολογισμού δεξιά */}
              <rect x="392" y="16" width="308" height="198" rx="14" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
              <text x="546" y="42" fontSize="13" fontWeight="900" textAnchor="middle" fill="#0f172a">
                Πώς Βρίσκουμε την Τομή
              </text>
              <line x1="412" y1="53" x2="680" y2="53" stroke="#e2e8f0" strokeWidth="1.5" />

              <text x="412" y="76" fontSize="12" fontWeight="700" fill="#1e293b">
                1. Αγγλικά: 70% των 120 ＝ 84 μαθητές
              </text>
              <text x="412" y="100" fontSize="12" fontWeight="700" fill="#1e293b">
                2. Γαλλικά: 50% των 120 ＝ 60 μαθητές
              </text>
              <text x="412" y="124" fontSize="12" fontWeight="700" fill="#1e293b">
                3. Άθροισμα: 84 ＋ 60 ＝ 144 εγγραφές
              </text>
              <text x="412" y="150" fontSize="12.5" fontWeight="900" fill="#15803d">
                4. Και τα δύο: 144 － 120 ＝ 24 μαθητές
              </text>
              <text x="412" y="176" fontSize="11.5" fontWeight="700" fill="#475569">
                • Μόνο Αγγλικά: 84 － 24 ＝ 60
              </text>
              <text x="412" y="196" fontSize="11.5" fontWeight="700" fill="#475569">
                • Μόνο Γαλλικά: 60 － 24 ＝ 36
              </text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Αγγλικά: 70% των 120 ＝ <strong>84 μαθητές</strong>· Γαλλικά: 50% των 120 ＝ <strong>60 μαθητές</strong>.</div>
            <div>• Τομή (και τις δύο γλώσσες): (84 ＋ 60) － 120 ＝ 144 － 120 ＝ <strong className="text-emerald-700 text-base">24 μαθητές</strong> (20%).</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 18 (Σχήμα ΚΑΙ στην εκφώνηση ΚΑΙ στην επεξήγηση)
    // =========================================================
    {
      id: 18,
      group: groupB,
      prompt: isEn ? (
        <div className="space-y-3">
          <p>
            In the diagram below, a square of side 20 cm is given. With its four vertices as centers, 4 equal quarter-circles of radius r ＝ 10 cm are drawn. What is the area of the shaded region between them? (Use π ≈ 3.14).
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 360 250" className="w-full h-auto max-w-[320px] mx-auto block select-none font-sans" role="img" aria-label="Square of side 20 cm with 4 quarter-circles of radius 10 cm centered at its vertices">
              <line x1="90" y1="22" x2="180" y2="22" stroke="#dc2626" strokeWidth="2.2" />
              <text x="135" y="15" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#dc2626">r ＝ 10 cm</text>

              <rect x="90" y="34" width="180" height="180" fill="#dbeafe" stroke="#0284c7" strokeWidth="2.5" />
              <path d="M 90 34 L 180 34 A 90 90 0 0 1 90 124 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
              <path d="M 270 34 L 270 124 A 90 90 0 0 1 180 34 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
              <path d="M 270 214 L 180 214 A 90 90 0 0 1 270 124 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
              <path d="M 90 214 L 90 124 A 90 90 0 0 1 180 214 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />

              <text x="180" y="121" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0369a1">Shaded</text>
              <text x="180" y="135" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0369a1">Region</text>
              <text x="180" y="234" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">20 cm</text>
              <text x="55" y="128" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">20 cm</text>
            </svg>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p>
            Στο διπλανό σχήμα δίνεται τετράγωνο πλευράς 20 εκ. Με κέντρα τις τέσσερις κορυφές του σχεδιάζονται 4 ίσα τεταρτοκύκλια με ακτίνα r ＝ 10 εκ. Ποιο είναι το εμβαδόν του σκιασμένου χωρίου ανάμεσά τους; (Χρησιμοποιήστε π ≈ 3,14).
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 360 250" className="w-full h-auto max-w-[320px] mx-auto block select-none font-sans" role="img" aria-label="Τετράγωνο πλευράς 20 εκ. με 4 τεταρτοκύκλια ακτίνας r = 10 εκ. και σκιασμένο χωρίο">
              <line x1="90" y1="22" x2="180" y2="22" stroke="#dc2626" strokeWidth="2.2" />
              <text x="135" y="15" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#dc2626">r ＝ 10 εκ.</text>

              <rect x="90" y="34" width="180" height="180" fill="#dbeafe" stroke="#0284c7" strokeWidth="2.5" />
              <path d="M 90 34 L 180 34 A 90 90 0 0 1 90 124 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
              <path d="M 270 34 L 270 124 A 90 90 0 0 1 180 34 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
              <path d="M 270 214 L 180 214 A 90 90 0 0 1 270 124 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
              <path d="M 90 214 L 90 124 A 90 90 0 0 1 180 214 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />

              <text x="180" y="121" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0369a1">Σκιασμένο</text>
              <text x="180" y="135" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#0369a1">Χωρίο</text>
              <text x="180" y="234" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">20 εκ.</text>
              <text x="54" y="128" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#0f172a">20 εκ.</text>
            </svg>
          </div>
        </div>
      ),
      options: isEn
        ? ['43 sq. cm.', '72 sq. cm.', '86 sq. cm.', '94 sq. cm.', '114 sq. cm.']
        : ['43 τ.εκ.', '72 τ.εκ.', '86 τ.εκ.', '94 τ.εκ.', '114 τ.εκ.'],
      correct: isEn ? '86 sq. cm.' : '86 τ.εκ.',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 155" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="4 quarter-circles form 1 full circle of area 314 sq cm subtracted from 400 sq cm square = 86 sq cm">
              <rect x="35" y="18" width="115" height="115" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2" />
              <text x="92.5" y="72" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Square</text>
              <text x="92.5" y="90" fontSize="13" fontWeight="black" textAnchor="middle" fill="#1d4ed8">400 sq. cm.</text>

              <text x="178" y="82" fontSize="22" fontWeight="black" textAnchor="middle" fill="#334155">－</text>

              <circle cx="262" cy="75.5" r="57" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <line x1="205" y1="75.5" x2="319" y2="75.5" stroke="#d97706" strokeWidth="1.5" />
              <line x1="262" y1="18.5" x2="262" y2="132.5" stroke="#d97706" strokeWidth="1.5" />
              <text x="262" y="68" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">4 Quarters ＝ 1 Circle</text>
              <text x="262" y="88" fontSize="13" fontWeight="black" textAnchor="middle" fill="#b45309">314 sq. cm.</text>

              <text x="348" y="82" fontSize="22" fontWeight="black" textAnchor="middle" fill="#334155">＝</text>

              <rect x="380" y="38" width="190" height="75" rx="14" fill="#dcfce7" stroke="#15803d" strokeWidth="2.5" />
              <text x="475" y="70" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Shaded Region</text>
              <text x="475" y="94" fontSize="16" fontWeight="black" textAnchor="middle" fill="#15803d">86 sq. cm. ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Square area: <Pow base="20" exp="2" /> ＝ <strong>400 sq. cm.</strong></div>
            <div>• The 4 equal quarter-circles combine into <strong>1 full circle</strong> of radius r ＝ 10 cm: 3.14 · <Pow base="10" exp="2" /> ＝ <strong>314 sq. cm.</strong></div>
            <div className="text-emerald-700 font-bold text-base">Shaded region area: 400 － 314 ＝ 86 sq. cm.</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 155" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="4 τεταρτοκύκλια σχηματίζουν 1 κύκλο εμβαδού 314 τ.εκ. που αφαιρείται από το τετράγωνο 400 τ.εκ. = 86 τ.εκ.">
              <rect x="35" y="18" width="115" height="115" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2" />
              <text x="92.5" y="72" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Τετράγωνο</text>
              <text x="92.5" y="90" fontSize="13" fontWeight="black" textAnchor="middle" fill="#1d4ed8">400 τ.εκ.</text>

              <text x="178" y="82" fontSize="22" fontWeight="black" textAnchor="middle" fill="#334155">－</text>

              <circle cx="262" cy="75.5" r="57" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <line x1="205" y1="75.5" x2="319" y2="75.5" stroke="#d97706" strokeWidth="1.5" />
              <line x1="262" y1="18.5" x2="262" y2="132.5" stroke="#d97706" strokeWidth="1.5" />
              <text x="262" y="68" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">4 Τέταρτα ＝ 1 Κύκλος</text>
              <text x="262" y="88" fontSize="13" fontWeight="black" textAnchor="middle" fill="#b45309">314 τ.εκ.</text>

              <text x="348" y="82" fontSize="22" fontWeight="black" textAnchor="middle" fill="#334155">＝</text>

              <rect x="380" y="38" width="190" height="75" rx="14" fill="#dcfce7" stroke="#15803d" strokeWidth="2.5" />
              <text x="475" y="70" fontSize="12" fontWeight="bold" textAnchor="middle" fill="#166534">Σκιασμένο Χωρίο</text>
              <text x="475" y="94" fontSize="16" fontWeight="black" textAnchor="middle" fill="#15803d">86 τ.εκ. ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Εμβαδόν τετραγώνου: <Pow base="20" exp="2" /> ＝ <strong>400 τ.εκ.</strong></div>
            <div>• Τα 4 ίσα τεταρτοκύκλια σχηματίζουν <strong>1 πλήρη κύκλο</strong> ακτίνας r ＝ 10 εκ.: 3,14 · <Pow base="10" exp="2" /> ＝ <strong>314 τ.εκ.</strong></div>
            <div className="text-emerald-700 font-bold text-base">Σκιασμένο εμβαδόν: 400 － 314 ＝ 86 τ.εκ.</div>
          </div>
        </div>
      )
    },

    // =========================================================
    // ΘΕΜΑ 19
    // =========================================================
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
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Coin count and value breakdown: 9 coins of 1 euro and 15 coins of 2 euros = 39 euros">
              <rect x="25" y="15" width="255" height="55" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="152.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">€1 Coins (7.5 g each)</text>
              <text x="152.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">9 coins ➔ 9 × 1€ ＝ 9 €</text>

              <rect x="320" y="15" width="255" height="55" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="447.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">€2 Coins (8.5 g each)</text>
              <text x="447.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">15 coins ➔ 15 × 2€ ＝ 30 €</text>

              <rect x="130" y="84" width="340" height="32" rx="9" fill="#15803d" />
              <text x="300" y="105" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Total Value: 9 € ＋ 30 € ＝ 39 € ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Assume all 24 coins were €1: weight ＝ 24 · 7.5 ＝ <strong>180 g</strong>.</div>
            <div>• Extra weight: 195 － 180 ＝ <strong>15 g</strong> (each €2 coin adds 8.5 － 7.5 ＝ 1 g) ➔ <strong>15 coins of €2</strong> and 24 － 15 ＝ <strong>9 coins of €1</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Total value: 9 · 1€ ＋ 15 · 2€ ＝ 9 ＋ 30 ＝ 39 €</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 600 130" className="w-full h-auto max-w-[600px] mx-auto block select-none font-sans" role="img" aria-label="Κατανομή κερμάτων και αξίας: 9 κέρματα του 1€ και 15 κέρματα των 2€ = 39 €">
              <rect x="25" y="15" width="255" height="55" rx="10" fill="#eff6ff" stroke="#3b82f6" strokeWidth="2" />
              <text x="152.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#1e3a8a">Κέρματα 1€ (7,5 g το καθένα)</text>
              <text x="152.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#1d4ed8">9 κέρματα ➔ 9 × 1€ ＝ 9 €</text>

              <rect x="320" y="15" width="255" height="55" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="447.5" y="37" fontSize="11.5" fontWeight="bold" textAnchor="middle" fill="#92400e">Κέρματα 2€ (8,5 g το καθένα)</text>
              <text x="447.5" y="57" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#b45309">15 κέρματα ➔ 15 × 2€ ＝ 30 €</text>

              <rect x="130" y="84" width="340" height="32" rx="9" fill="#15803d" />
              <text x="300" y="105" fontSize="13.5" fontWeight="black" textAnchor="middle" fill="#ffffff">Συνολική Αξία: 9 € ＋ 30 € ＝ 39 € ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Υποθέτουμε ότι και τα 24 κέρματα ήταν του 1€: βάρος ＝ 24 · 7,5 ＝ <strong>180 g</strong>.</div>
            <div>• Επιπλέον βάρος: 195 － 180 ＝ <strong>15 g</strong> (κάθε κέρμα των 2€ προσθέτει 8,5 － 7,5 ＝ 1 g) ➔ <strong>15 κέρματα των 2€</strong> και 24 － 15 ＝ <strong>9 κέρματα του 1€</strong>.</div>
            <div className="text-emerald-700 font-bold text-base">Συνολική αξία: 9 · 1€ ＋ 15 · 2€ ＝ 9 ＋ 30 ＝ 39 €</div>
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
            In the pie chart below, student preferences for clubs are shown: Sports 40%, Robotics 25%, Music central angle 54°, and the remaining students chose Theater. How many degrees is the central angle of the Theater sector?
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 420 205" className="w-full h-auto max-w-[380px] mx-auto block select-none font-sans" role="img" aria-label="Pie chart showing Sports 40%, Robotics 25%, Music 54 degrees, and Theater unknown angle">
              {/* Κέντρο (115, 102), ακτίνα r = 74. Γωνίες από κορυφή -90° δεξιόστροφα:
                  Sports 144° (-90° έως 54°): (115, 28) -> (158.5, 161.9)
                  Robotics 90° (54° έως 144°): (158.5, 161.9) -> (55.1, 145.5)
                  Music 54° (144° έως 198°): (55.1, 145.5) -> (44.6, 79.1)
                  Theater 72° (198° έως 270°): (44.6, 79.1) -> (115, 28) */}
              <path d="M 115 102 L 115 28 A 74 74 0 0 1 158.5 161.9 Z" fill="#93c5fd" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 115 102 L 158.5 161.9 A 74 74 0 0 1 55.1 145.5 Z" fill="#fde68a" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 115 102 L 55.1 145.5 A 74 74 0 0 1 44.6 79.1 Z" fill="#fbcfe8" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 115 102 L 44.6 79.1 A 74 74 0 0 1 115 28 Z" fill="#bbf7d0" stroke="#1e293b" strokeWidth="1.8" />

              <text x="150" y="92" fontSize="11" fontWeight="black" textAnchor="middle" fill="#1e3a8a">40%</text>
              <text x="108" y="148" fontSize="11" fontWeight="black" textAnchor="middle" fill="#92400e">25%</text>
              <text x="68" y="113" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#831843">54°</text>
              <text x="86" y="72" fontSize="12" fontWeight="black" textAnchor="middle" fill="#14532d">?</text>

              <rect x="215" y="42" width="14" height="14" rx="3" fill="#93c5fd" stroke="#1e293b" strokeWidth="1.2" />
              <text x="236" y="53" fontSize="12" fontWeight="bold" fill="#0f172a">Sports (40%)</text>

              <rect x="215" y="72" width="14" height="14" rx="3" fill="#fde68a" stroke="#1e293b" strokeWidth="1.2" />
              <text x="236" y="83" fontSize="12" fontWeight="bold" fill="#0f172a">Robotics (25%)</text>

              <rect x="215" y="102" width="14" height="14" rx="3" fill="#fbcfe8" stroke="#1e293b" strokeWidth="1.2" />
              <text x="236" y="113" fontSize="12" fontWeight="bold" fill="#0f172a">Music (54°)</text>

              <rect x="215" y="132" width="14" height="14" rx="3" fill="#bbf7d0" stroke="#1e293b" strokeWidth="1.2" />
              <text x="236" y="143" fontSize="12" fontWeight="black" fill="#15803d">Theater (?°)</text>
            </svg>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p>
            Στο διπλανό κυκλικό διάγραμμα απεικονίζονται οι προτιμήσεις των μαθητών σε ομίλους: Αθλητισμός 40%, Ρομποτική 25%, Μουσική γωνία 54° και οι υπόλοιποι μαθητές επέλεξαν Θέατρο. Πόσες μοίρες είναι η επίκεντρη γωνία του τομέα του Θεάτρου;
          </p>
          <div className="bg-slate-50/90 p-3 rounded-2xl border border-slate-200">
            <svg viewBox="0 0 420 205" className="w-full h-auto max-w-[380px] mx-auto block select-none font-sans" role="img" aria-label="Κυκλικό διάγραμμα με Αθλητισμό 40%, Ρομποτική 25%, Μουσική 54 μοίρες και Θέατρο άγνωστη γωνία">
              <path d="M 115 102 L 115 28 A 74 74 0 0 1 158.5 161.9 Z" fill="#93c5fd" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 115 102 L 158.5 161.9 A 74 74 0 0 1 55.1 145.5 Z" fill="#fde68a" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 115 102 L 55.1 145.5 A 74 74 0 0 1 44.6 79.1 Z" fill="#fbcfe8" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 115 102 L 44.6 79.1 A 74 74 0 0 1 115 28 Z" fill="#bbf7d0" stroke="#1e293b" strokeWidth="1.8" />

              <text x="150" y="92" fontSize="11" fontWeight="black" textAnchor="middle" fill="#1e3a8a">40%</text>
              <text x="108" y="148" fontSize="11" fontWeight="black" textAnchor="middle" fill="#92400e">25%</text>
              <text x="68" y="113" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#831843">54°</text>
              <text x="86" y="72" fontSize="12" fontWeight="black" textAnchor="middle" fill="#14532d">;</text>

              <rect x="215" y="42" width="14" height="14" rx="3" fill="#93c5fd" stroke="#1e293b" strokeWidth="1.2" />
              <text x="236" y="53" fontSize="12" fontWeight="bold" fill="#0f172a">Αθλητισμός (40%)</text>

              <rect x="215" y="72" width="14" height="14" rx="3" fill="#fde68a" stroke="#1e293b" strokeWidth="1.2" />
              <text x="236" y="83" fontSize="12" fontWeight="bold" fill="#0f172a">Ρομποτική (25%)</text>

              <rect x="215" y="102" width="14" height="14" rx="3" fill="#fbcfe8" stroke="#1e293b" strokeWidth="1.2" />
              <text x="236" y="113" fontSize="12" fontWeight="bold" fill="#0f172a">Μουσική (54°)</text>

              <rect x="215" y="132" width="14" height="14" rx="3" fill="#bbf7d0" stroke="#1e293b" strokeWidth="1.2" />
              <text x="236" y="143" fontSize="12" fontWeight="black" fill="#15803d">Θέατρο (;°)</text>
            </svg>
          </div>
        </div>
      ),
      options: ['50°', '65°', '72°', '80°', '90°'],
      correct: '72°',
      explain: isEn ? (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 460 195" className="w-full h-auto max-w-[440px] mx-auto block select-none font-sans" role="img" aria-label="Solved pie chart showing central angles: Sports 144°, Robotics 90°, Music 54°, Theater 72°">
              <path d="M 110 98 L 110 26 A 72 72 0 0 1 152.3 156.2 Z" fill="#93c5fd" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 110 98 L 152.3 156.2 A 72 72 0 0 1 51.8 140.3 Z" fill="#fde68a" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 110 98 L 51.8 140.3 A 72 72 0 0 1 41.5 75.8 Z" fill="#fbcfe8" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 110 98 L 41.5 75.8 A 72 72 0 0 1 110 26 Z" fill="#86efac" stroke="#15803d" strokeWidth="2.2" />

              <text x="145" y="88" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#1e3a8a">144°</text>
              <text x="103" y="144" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#92400e">90°</text>
              <text x="65" y="109" fontSize="10" fontWeight="black" textAnchor="middle" fill="#831843">54°</text>
              <text x="82" y="68" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#14532d">72°</text>

              <text x="210" y="48" fontSize="12" fontWeight="bold" fill="#0f172a">Sports: 40% × 360° ＝ 144°</text>
              <text x="210" y="76" fontSize="12" fontWeight="bold" fill="#0f172a">Robotics: 25% × 360° ＝ 90°</text>
              <text x="210" y="104" fontSize="12" fontWeight="bold" fill="#0f172a">Music: 54° (15%)</text>
              <text x="210" y="134" fontSize="13" fontWeight="black" fill="#15803d">Theater: 360° － 288° ＝ 72° ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Full circle ＝ <strong>360°</strong>.</div>
            <div>• Sports: 40% of 360° ＝ 0.40 · 360° ＝ <strong>144°</strong>.</div>
            <div>• Robotics: 25% of 360° ＝ 0.25 · 360° ＝ <strong>90°</strong>.</div>
            <div>• Music: <strong>54°</strong> (which corresponds to 54° : 360° ＝ 15%).</div>
            <div className="text-emerald-700 font-bold text-base">
              Theater angle: 360° － (144° ＋ 90° ＋ 54°) ＝ 360° － 288° ＝ 72°
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs sm:text-sm">
          <div className="bg-white/90 p-3 rounded-2xl border border-slate-200/90">
            <svg viewBox="0 0 460 195" className="w-full h-auto max-w-[440px] mx-auto block select-none font-sans" role="img" aria-label="Λυμένο κυκλικό διάγραμμα με επίκεντρες γωνίες: Αθλητισμός 144°, Ρομποτική 90°, Μουσική 54°, Θέατρο 72°">
              <path d="M 110 98 L 110 26 A 72 72 0 0 1 152.3 156.2 Z" fill="#93c5fd" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 110 98 L 152.3 156.2 A 72 72 0 0 1 51.8 140.3 Z" fill="#fde68a" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 110 98 L 51.8 140.3 A 72 72 0 0 1 41.5 75.8 Z" fill="#fbcfe8" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 110 98 L 41.5 75.8 A 72 72 0 0 1 110 26 Z" fill="#86efac" stroke="#15803d" strokeWidth="2.2" />

              <text x="145" y="88" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#1e3a8a">144°</text>
              <text x="103" y="144" fontSize="10.5" fontWeight="black" textAnchor="middle" fill="#92400e">90°</text>
              <text x="65" y="109" fontSize="10" fontWeight="black" textAnchor="middle" fill="#831843">54°</text>
              <text x="82" y="68" fontSize="11.5" fontWeight="black" textAnchor="middle" fill="#14532d">72°</text>

              <text x="205" y="48" fontSize="12" fontWeight="bold" fill="#0f172a">Αθλητισμός: 40% × 360° ＝ 144°</text>
              <text x="205" y="76" fontSize="12" fontWeight="bold" fill="#0f172a">Ρομποτική: 25% × 360° ＝ 90°</text>
              <text x="205" y="104" fontSize="12" fontWeight="bold" fill="#0f172a">Μουσική: 54° (15%)</text>
              <text x="205" y="134" fontSize="13" fontWeight="black" fill="#15803d">Θέατρο: 360° － 288° ＝ 72° ⭐</text>
            </svg>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 font-mono text-slate-900 space-y-1.5">
            <div>• Ολόκληρος ο κύκλος αντιστοιχεί σε <strong>360°</strong>.</div>
            <div>• Αθλητισμός: 40% των 360° ＝ 0,40 · 360° ＝ <strong>144°</strong>.</div>
            <div>• Ρομποτική: 25% των 360° ＝ 0,25 · 360° ＝ <strong>90°</strong>.</div>
            <div>• Μουσική: <strong>54°</strong> (που αντιστοιχεί σε 54° : 360° ＝ 15%).</div>
            <div className="text-emerald-700 font-bold text-base">
              Γωνία Θεάτρου: 360° － (144° ＋ 90° ＋ 54°) ＝ 360° － 288° ＝ 72°
            </div>
          </div>
        </div>
      )
    }
  ];
}

const TOTAL_TIME_SECONDS = 60 * 60; // 90 λεπτά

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
