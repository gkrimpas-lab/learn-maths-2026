import { useState, useEffect, useRef, useMemo } from 'react';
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

// Εκθέτης δύναμης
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

function InteractivePaintedCubeQ25({ isEn }) {
  const [rotX, setRotX] = useState(-24);
  const [rotY, setRotY] = useState(38);
  const [highlightBoth, setHighlightBoth] = useState(true);
  const dragRef = useRef({ dragging: false, lastX: 0, lastY: 0 });

  const handlePointerDown = (e) => {
    dragRef.current = {
      dragging: true,
      lastX: e.clientX,
      lastY: e.clientY
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    setRotY((prev) => prev + dx * 0.6);
    setRotX((prev) => Math.max(-85, Math.min(85, prev - dy * 0.6)));
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
  };

  // Διάταξη χρωμάτων:
  // Κόκκινες: Left (x=-1), Right (x=+1), Front (z=+1) -> 2 απέναντι + 1 γειτονική
  // Μπλε:    Top (y=+1), Bottom (y=-1), Back (z=-1)  -> 2 απέναντι + 1 γειτονική
  const isRedFace = (name) => name === 'left' || name === 'right' || name === 'front';

  // Κατασκευή των 6 εδρών, κάθε μία με 4×4 = 16 τετραγωνάκια
  const faces = useMemo(() => {
    const N = 4;
    const step = 2 / N; // από -1 έως +1
    const defs = [
      { name: 'front', u: [1, 0, 0], v: [0, 1, 0], c: [0, 0, 1], normal: [0, 0, 1] },
      { name: 'back', u: [-1, 0, 0], v: [0, 1, 0], c: [0, 0, -1], normal: [0, 0, -1] },
      { name: 'right', u: [0, 0, -1], v: [0, 1, 0], c: [1, 0, 0], normal: [1, 0, 0] },
      { name: 'left', u: [0, 0, 1], v: [0, 1, 0], c: [-1, 0, 0], normal: [-1, 0, 0] },
      { name: 'top', u: [1, 0, 0], v: [0, 0, -1], c: [0, 1, 0], normal: [0, 1, 0] },
      { name: 'bottom', u: [1, 0, 0], v: [0, 0, 1], c: [0, -1, 0], normal: [0, -1, 0] }
    ];

    const radX = (rotX * Math.PI) / 180;
    const radY = (rotY * Math.PI) / 180;
    const cosX = Math.cos(radX);
    const sinX = Math.sin(radX);
    const cosY = Math.cos(radY);
    const sinY = Math.sin(radY);

    const rotate = ([x, y, z]) => {
      // Πρώτα περιστροφή γύρω από Y, μετά γύρω από X
      const x1 = x * cosY + z * sinY;
      const z1 = -x * sinY + z * cosY;
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;
      return [x1, y2, z2];
    };

    const scale = 68;
    const cx = 140;
    const cy = 122;
    const proj = ([x, y, z]) => {
      const dist = 4.6;
      const f = dist / (dist - z);
      return [cx + x * scale * f, cy - y * scale * f];
    };

    const allQuads = [];
    defs.forEach((f) => {
      const rn = rotate(f.normal);
      // Απόκρυψη πίσω εδρών (back-face culling)
      if (rn[2] <= -0.05) return;

      const red = isRedFace(f.name);
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) {
          const u0 = -1 + i * step;
          const u1 = u0 + step;
          const v0 = -1 + j * step;
          const v1 = v0 + step;

          const makePt = (uu, vv) => [
            f.c[0] + uu * f.u[0] + vv * f.v[0],
            f.c[1] + uu * f.u[1] + vv * f.v[1],
            f.c[2] + uu * f.u[2] + vv * f.v[2]
          ];

          const pts3d = [
            makePt(u0, v0),
            makePt(u1, v0),
            makePt(u1, v1),
            makePt(u0, v1)
          ];

          // Υπολογισμός αν το μικρό κυβάκι είναι στην ένωση Κόκκινου + Μπλε
          const center3d = makePt((u0 + u1) / 2, (v0 + v1) / 2);
          const onRed =
            center3d[0] < -0.5 || center3d[0] > 0.5 || center3d[2] > 0.5;
          const onBlue =
            center3d[1] > 0.5 || center3d[1] < -0.5 || center3d[2] < -0.5;
          const isBothRB = onRed && onBlue;

          const rotPts = pts3d.map(rotate);
          const avgZ = (rotPts[0][2] + rotPts[1][2] + rotPts[2][2] + rotPts[3][2]) / 4;
          const pts2d = rotPts.map(proj);

          allQuads.push({
            key: `${f.name}-${i}-${j}`,
            points: pts2d.map((p) => p.join(',')).join(' '),
            avgZ,
            red,
            isBothRB
          });
        }
      }
    });

    return allQuads.sort((a, b) => a.avgZ - b.avgZ);
  }, [rotX, rotY]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-sans">
        <span className="font-bold text-slate-700">
          {isEn
            ? 'Drag to rotate the 4×4×4 painted cube:'
            : 'Σύρε για να περιστρέψεις τον κύβο 4×4×4:'}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setHighlightBoth((v) => !v)}
            className={`px-2.5 py-1 rounded-lg font-bold border transition ${
              highlightBoth
                ? 'bg-amber-100 border-amber-400 text-amber-900'
                : 'bg-slate-100 border-slate-300 text-slate-700'
            }`}
          >
            {isEn ? 'Highlight 24 Red+Blue' : 'Επισήμανση 24 Κόκκινων+Μπλε'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRotX(-24);
              setRotY(38);
            }}
            className="px-2 py-1 rounded-lg bg-slate-100 border border-slate-300 text-slate-700 font-bold"
          >
            {isEn ? 'Reset' : 'Επαναφορά'}
          </button>
        </div>
      </div>

      <svg
        viewBox="0 0 280 244"
        className="w-full max-w-[300px] h-auto mx-auto block cursor-grab active:cursor-grabbing touch-none select-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="img"
        aria-label={
          isEn
            ? 'Interactive 3D 4x4x4 cube with 3 red faces and 3 blue faces'
            : 'Διαδραστικός 3D κύβος 4×4×4 με 3 κόκκινες και 3 μπλε έδρες'
        }
      >
        {faces.map((q) => {
          const fill = q.red ? '#dc2626' : '#2563eb';
          const stroke = highlightBoth && q.isBothRB ? '#facc15' : '#0f172a';
          const strokeWidth = highlightBoth && q.isBothRB ? '2.4' : '1.4';
          return (
            <polygon
              key={q.key}
              points={q.points}
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          );
        })}
      </svg>

      <div className="grid grid-cols-2 gap-3 text-[11px] font-sans text-slate-600 px-1">
        <label className="flex flex-col gap-1">
          <span>{isEn ? 'Vertical tilt' : 'Κατακόρυφη κλίση'}</span>
          <input
            type="range"
            min="-85"
            max="85"
            value={Math.round(rotX)}
            onChange={(e) => setRotX(Number(e.target.value))}
            className="accent-slate-700"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span>{isEn ? 'Horizontal rotate' : 'Οριζόντια περιστροφή'}</span>
          <input
            type="range"
            min="-180"
            max="180"
            value={Math.round(rotY)}
            onChange={(e) => setRotY(Number(e.target.value))}
            className="accent-slate-700"
          />
        </label>
      </div>

      <div className="flex flex-wrap justify-center gap-3 text-[11px] font-sans font-bold text-slate-700">
        <span className="inline-flex items-center gap-1">
          <span className="w-3 h-3 rounded-sm bg-red-600 inline-block" />
          {isEn ? '3 Red faces (L, R, Front)' : '3 Κόκκινες έδρες (Αρ., Δεξ., Μπρ.)'}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-3 h-3 rounded-sm bg-blue-600 inline-block" />
          {isEn ? '3 Blue faces (Top, Bot, Back)' : '3 Μπλε έδρες (Πάνω, Κάτω, Πίσω)'}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-3 h-3 rounded-sm border-2 border-yellow-400 bg-slate-200 inline-block" />
          {isEn ? 'Red + Blue cube (24 total)' : 'Κόκκινο + Μπλε (24 σύνολο)'}
        </span>
      </div>
    </div>
  );
}



const TOTAL_QUESTIONS = 25;
const MAX_SCORE = 15 * 5 + 10 * 6; // 135 βαθμοί
const TOTAL_TIME_SECONDS = 60 * 60; // 60 λεπτά

const I18N = {
  el: {
    metaTitle: 'Junior Kangaroo 2024 (UK Maths Trust) – Διαδραστικό Τεστ & Λύσεις | LearnMaths.gr',
    metaDesc: 'Λύσε online τα 25 θέματα του διαγωνισμού Junior Kangaroo 2024 (UK Maths Trust) με χρονόμετρο 60 λεπτών, βαθμολόγηση 5/6 βαθμοί (άριστα 135) και αναλυτικές λύσεις.',
    backText: 'Ενδεικτικά Θέματα Προτύπων',
    heroBadge: 'Junior Kangaroo 2024 • UK Maths Trust • 25 Ερωτήσεις',
    heroTitle: 'Junior Kangaroo 2024 – Διαδραστικό Τεστ & Λύσεις',
    heroSubtitle: 'Διαγωνισμός Junior Kangaroo (11 Ιουνίου 2024, UK Maths Trust). Περιλαμβάνει 25 ερωτήσεις πολλαπλής επιλογής με χρονόμετρο 60 λεπτών, βαθμολογία 5 βαθμούς (Θ. 1–15) και 6 βαθμούς (Θ. 16–25), άριστα 135 βαθμούς και αναλυτικές λύσεις.',
    answeredLabel: 'Απαντημένες:',
    ofTotal: `από ${TOTAL_QUESTIONS}`,
    scoringLabel: 'Βαθμολογία:',
    scoringValue: `5 βαθμοί (Θ. 1–15) & 6 βαθμοί (Θ. 16–25) • Άριστα: ${MAX_SCORE}`,
    timerOn: '⏳ Χρονόμετρο: 60 λεπτά',
    timerOff: '⏳ Χρονόμετρο: Ανενεργό',
    resultTitle: 'Αποτέλεσμα Junior Kangaroo 2024',
    finalScoreLabel: 'Τελική Βαθμολογία',
    correctOutOf: (c) => `(${c} σωστές στις ${TOTAL_QUESTIONS} ερωτήσεις)`,
    scoringBreakdown: '(Ερωτήσεις 1–15: 5 βαθμοί | Ερωτήσεις 16–25: 6 βαθμοί | Χωρίς αρνητική βαθμολογία)',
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
    schemaCurrent: 'Junior Kangaroo 2024',
    schemaQuizName: 'Junior Kangaroo 2024 (UK Maths Trust) – Διαδραστικό Τεστ',
    schemaQuizDesc: '25 ερωτήσεις πολλαπλής επιλογής του διαγωνισμού Junior Kangaroo 2024 με χρονόμετρο 60 λεπτών, αυτόματη βαθμολόγηση (άριστα 135) και αναλυτικές λύσεις.',
    schemaEduLevel: "Α'–Β' Γυμνασίου"
  },
  en: {
    metaTitle: 'Junior Kangaroo 2024 (UK Maths Trust) – Interactive Test & Solutions | LearnMaths.gr',
    metaDesc: 'Practice online with the 25 questions of the 2024 Junior Kangaroo (UK Maths Trust) with a 60-minute timer, 5/6-mark scoring (out of 135), and full solutions.',
    backText: 'Model School Exams',
    heroBadge: 'Junior Kangaroo 2024 • UK Maths Trust • 25 Questions',
    heroTitle: 'Junior Kangaroo 2024 – Interactive Test & Solutions',
    heroSubtitle: 'Junior Kangaroo competition (11 June 2024, UK Maths Trust). Includes 25 multiple-choice questions with a 60-minute timer, 5 marks (Q1–15) and 6 marks (Q16–25), maximum score 135, and detailed solutions.',
    answeredLabel: 'Answered:',
    ofTotal: `of ${TOTAL_QUESTIONS}`,
    scoringLabel: 'Scoring:',
    scoringValue: `5 marks (Q1–15) & 6 marks (Q16–25) • Max: ${MAX_SCORE}`,
    timerOn: '⏳ Timer: 60 minutes',
    timerOff: '⏳ Timer: Disabled',
    resultTitle: 'Junior Kangaroo 2024 Results',
    finalScoreLabel: 'Final Score',
    correctOutOf: (c) => `(${c} correct out of ${TOTAL_QUESTIONS} questions)`,
    scoringBreakdown: '(Questions 1–15: 5 marks | Questions 16–25: 6 marks | No penalty for wrong answers)',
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
    schemaCurrent: 'Junior Kangaroo 2024',
    schemaQuizName: 'Junior Kangaroo 2024 (UK Maths Trust) – Interactive Test',
    schemaQuizDesc: '25 multiple-choice questions from the 2024 Junior Kangaroo competition with a 60-minute timer, automatic scoring (max 135), and detailed solutions.',
    schemaEduLevel: 'Years 7–8 / S1–S2'
  }
};

function renderQuestionSvg(svgType, locale) {
  const isEn = locale === 'en';

      if (svgType === 'q1') {
    const sectors = ['G', 'A', 'R', 'O', 'O', 'K', 'A', 'N'];
    const labels = isEn ? ['A', 'B', 'C', 'D', 'E'] : ['Α', 'Β', 'Γ', 'Δ', 'Ε'];

    const views = [
      { left: 'G', mid: 'N', right: 'A', midRot: 0, leftRot: -125, rightRot: 125, leftFlip: false },
      { left: 'K', mid: 'O', right: 'O', midRot: 0, leftRot: -125, rightRot: 125, leftFlip: false },
      { left: 'R', mid: 'A', right: 'G', midRot: 180, leftRot: -125, rightRot: 125, leftFlip: true },
      { left: 'A', mid: 'G', right: 'N', midRot: 180, leftRot: -125, rightRot: 125, leftFlip: false },
      { left: 'O', mid: 'R', right: 'A', midRot: 180, leftRot: -125, rightRot: 125, leftFlip: false }
    ];

    return (
      <div className="space-y-4 p-3 sm:p-4 bg-slate-50 rounded-2xl border border-slate-200">
        {/* Επάνω όψη (κάτοψη) ομπρέλας */}
        <div className="flex justify-center">
          <svg
            viewBox="0 0 180 180"
            className="w-full max-w-[175px] h-auto select-none font-sans"
            role="img"
            aria-label={isEn ? 'Top view of umbrella with KANGAROO' : 'Επάνω όψη ομπρέλας με τη λέξη KANGAROO'}
          >
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
              const r = 74;
              const rad1 = ((angle - 90) * Math.PI) / 180;
              const rad2 = ((angle + 45 - 90) * Math.PI) / 180;
              const x1 = 90 + r * Math.cos(rad1);
              const y1 = 90 + r * Math.sin(rad1);
              const x2 = 90 + r * Math.cos(rad2);
              const y2 = 90 + r * Math.sin(rad2);
              const midRad = ((angle + 22.5 - 90) * Math.PI) / 180;
              const qx = 90 + (r * 0.72) * Math.cos(midRad);
              const qy = 90 + (r * 0.72) * Math.sin(midRad);
              const tx = 90 + 44 * Math.cos(midRad);
              const ty = 90 + 44 * Math.sin(midRad);

              return (
                <g key={i}>
                  <path
                    d={`M 90 90 L ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)} Z`}
                    fill="#ffffff"
                    stroke="#0f172a"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  <text
                    x={tx}
                    y={ty}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="16"
                    fontWeight="700"
                    fill="#0f172a"
                    transform={`rotate(${angle + 22.5} ${tx} ${ty})`}
                  >
                    {sectors[i]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* 5 Πλαϊνές όψεις Α - Ε */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-3 border-t border-slate-200">
          {views.map((v, idx) => (
            <div key={idx} className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
              <span className="text-xs font-black text-slate-800 self-start mb-1">{labels[idx]}</span>
              <svg viewBox="0 0 110 105" className="w-full max-w-[96px] h-auto select-none font-sans">
                {/* Μύτη & λαβή ομπρέλας */}
                <rect x="52" y="8" width="6" height="4" rx="1" fill="#0f172a" />
                <line x1="55" y1="68" x2="55" y2="96" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />

                {/* Κεντρικό φύλλο */}
                <path
                  d="M 55 12 Q 40 34 36 66 Q 55 58 74 66 Q 70 34 55 12 Z"
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth="1.5"
                />
                {/* Αριστερό φύλλο */}
                <path
                  d="M 55 12 Q 28 18 14 40 Q 28 48 36 66 Q 40 34 55 12 Z"
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth="1.5"
                />
                {/* Δεξί φύλλο */}
                <path
                  d="M 55 12 Q 82 18 96 40 Q 82 48 74 66 Q 70 34 55 12 Z"
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth="1.5"
                />
                {/* Εσωτερικές ακτίνες κορυφής */}
                <path d="M 55 12 Q 36 14 22 25" fill="none" stroke="#0f172a" strokeWidth="1.1" />
                <path d="M 55 12 Q 74 14 88 25" fill="none" stroke="#0f172a" strokeWidth="1.1" />

                {/* Γράμματα */}
                <g transform={`translate(29, 36) rotate(${v.leftRot})${v.leftFlip ? ' scale(-1, 1)' : ''}`}>
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="13"
                    fontWeight="700"
                    fill="#0f172a"
                  >
                    {v.left}
                  </text>
                </g>
                <text
                  x="55"
                  y="45"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="17"
                  fontWeight="700"
                  fill="#0f172a"
                  transform={`rotate(${v.midRot} 55 45)`}
                >
                  {v.mid}
                </text>
                <text
                  x="81"
                  y="36"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="13"
                  fontWeight="700"
                  fill="#0f172a"
                  transform={`rotate(${v.rightRot} 81 36)`}
                >
                  {v.right}
                </text>
              </svg>
            </div>
          ))}
        </div>
      </div>
    );
  }



  if (svgType === 'q2') {
    // 0: λευκό, 1: γκρι, 2: μαύρο
    const grid = [
      [0, 1, 1],
      [1, 2, 0],
      [0, 2, 2]
    ];
    const colors = ['#ffffff', '#cbd5e1', '#334155'];
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 150 150" className="w-full max-w-[160px] h-auto select-none" role="img" aria-label={isEn ? '3x3 grid of white, grey, and black squares' : 'Πλέγμα 3×3 με λευκά, γκρι και μαύρα τετράγωνα'}>
          {grid.map((row, r) =>
            row.map((val, c) => (
              <rect key={`${r}-${c}`} x={15 + c * 40} y={15 + r * 40} width="40" height="40" fill={colors[val]} stroke="#0f172a" strokeWidth="2" />
            ))
          )}
        </svg>
      </div>
    );
  }

    if (svgType === 'q8') {
    const stripW = 230;
    const overlapW = 56;
    const leftX = 24;
    const topStripY = 44;
    const botStripY = 66;
    const finalStripY = 108;
    const stripH = 16;

    const overlapStartX = leftX + stripW - overlapW;
    const secondStripX = overlapStartX;
    const finalW = stripW * 2 - overlapW;

    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg
          viewBox="0 0 460 144"
          className="w-full max-w-[500px] h-auto select-none font-mono mx-auto block"
          role="img"
          aria-label={
            isEn
              ? 'Two paper strips overlapping by 10 cm to form a combined strip'
              : 'Δύο λωρίδες χαρτιού με επικάλυψη 10 cm που σχηματίζουν ενιαία λωρίδα'
          }
        >
          <defs>
            <pattern
              id="overlapHatchQ8"
              width="7"
              height="7"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <line x1="0" y1="0" x2="0" y2="7" stroke="#0f172a" strokeWidth="1.6" />
            </pattern>
            <marker
              id="dimArrowStartQ8"
              viewBox="0 0 10 10"
              refX="2"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 10 1 L 0 5 L 10 9 z" fill="#0f172a" />
            </marker>
            <marker
              id="dimArrowEndQ8"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a" />
            </marker>
          </defs>

          {/* Γραμμές μέτρησης 10 cm */}
          <line
            x1={overlapStartX}
            y1="12"
            x2={overlapStartX}
            y2={topStripY}
            stroke="#0f172a"
            strokeWidth="1.6"
          />
          <line
            x1={overlapStartX + overlapW}
            y1="12"
            x2={overlapStartX + overlapW}
            y2={topStripY}
            stroke="#0f172a"
            strokeWidth="1.6"
          />
          <line
            x1={overlapStartX}
            y1="20"
            x2={overlapStartX + overlapW}
            y2="20"
            stroke="#0f172a"
            strokeWidth="1.5"
            markerStart="url(#dimArrowStartQ8)"
            markerEnd="url(#dimArrowEndQ8)"
          />
          <rect
            x={overlapStartX + overlapW / 2 - 28}
            y="6"
            width="56"
            height="18"
            rx="4"
            fill="#f8fafc"
          />
          <text
            x={overlapStartX + overlapW / 2}
            y="19"
            textAnchor="middle"
            fontSize="13.5"
            fontWeight="900"
            fill="#0f172a"
          >
            10 cm
          </text>

          {/* Πάνω λωρίδα */}
          <rect
            x={leftX}
            y={topStripY}
            width={stripW}
            height={stripH}
            fill="#ffffff"
            stroke="#0f172a"
            strokeWidth="2.1"
          />
          <line
            x1={overlapStartX}
            y1={topStripY}
            x2={overlapStartX}
            y2={topStripY + stripH}
            stroke="#0f172a"
            strokeWidth="1.5"
            strokeDasharray="3 2.5"
          />

          {/* Κάτω λωρίδα */}
          <rect
            x={secondStripX}
            y={botStripY}
            width={stripW}
            height={stripH}
            fill="#ffffff"
            stroke="#0f172a"
            strokeWidth="2.1"
          />
          <line
            x1={overlapStartX + overlapW}
            y1={botStripY}
            x2={overlapStartX + overlapW}
            y2={botStripY + stripH}
            stroke="#0f172a"
            strokeWidth="1.5"
            strokeDasharray="3 2.5"
          />

          {/* Ενιαία κολλημένη λωρίδα με σκιασμένη επικάλυψη */}
          <rect
            x={leftX}
            y={finalStripY}
            width={finalW}
            height={stripH}
            fill="#ffffff"
            stroke="#0f172a"
            strokeWidth="2.1"
          />
          <rect
            x={overlapStartX}
            y={finalStripY}
            width={overlapW}
            height={stripH}
            fill="url(#overlapHatchQ8)"
            stroke="#0f172a"
            strokeWidth="1.6"
          />
        </svg>
      </div>
    );
  }


    if (svgType === 'q9') {
    const shiftX = 8; // Μετατόπιση της 2ης και 3ης σειράς προς τα δεξιά
    const squares = [
      { x: 70 + shiftX, y: 20 },                                // Πάνω σειρά: 1 τετράγωνο
      { x: 50 + shiftX, y: 60 }, { x: 90 + shiftX, y: 60 },     // Μεσαία σειρά: 2 τετράγωνα (πιο δεξιά)
      { x: 30, y: 100 }, { x: 70, y: 100 }, { x: 110, y: 100 }  // Κάτω σειρά: 3 τετράγωνα (βάση)
    ];
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg
          viewBox="0 0 180 160"
          className="w-full max-w-[190px] h-auto select-none"
          role="img"
          aria-label={isEn ? 'Pyramid figure made of six unit squares' : 'Πυραμιδικό σχήμα από έξι τετράγωνα πλευράς 1 cm'}
        >
          {squares.map((sq, i) => (
            <rect
              key={i}
              x={sq.x}
              y={sq.y}
              width="40"
              height="40"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="2.2"
            />
          ))}
        </svg>
      </div>
    );
  }


  if (svgType === 'q12') {
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 220 130" className="w-full max-w-[240px] h-auto select-none font-serif italic" role="img" aria-label={isEn ? 'Rectangle PQRS divided into four congruent rectangles' : 'Ορθογώνιο PQRS διαιρεμένο σε τέσσερα ίσα ορθογώνια'}>
          <rect x="36" y="22" width="148" height="84" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
          <line x1="73" y1="22" x2="73" y2="106" stroke="#0f172a" strokeWidth="1.8" />
          <line x1="147" y1="22" x2="147" y2="106" stroke="#0f172a" strokeWidth="1.8" />
          <line x1="73" y1="64" x2="147" y2="64" stroke="#0f172a" strokeWidth="1.8" />
          <text x="20" y="24" fontSize="14" fontWeight="700" fill="#0f172a">R</text>
          <text x="188" y="24" fontSize="14" fontWeight="700" fill="#0f172a">Q</text>
          <text x="20" y="116" fontSize="14" fontWeight="700" fill="#0f172a">S</text>
          <text x="188" y="116" fontSize="14" fontWeight="700" fill="#0f172a">P</text>
        </svg>
      </div>
    );
  }

    if (svgType === 'q15') {
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 280 128" className="w-full max-w-[330px] h-auto select-none font-serif" role="img" aria-label={isEn ? 'Three connected triangles with red and blue coloured edges and segment x' : 'Τρία ενωμένα τρίγωνα με κόκκινες και μπλε πλευρές και το τμήμα x'}>
          {/* Υπόλοιπα 6 τμήματα (ουδέτερα) */}
          <line x1="65" y1="30" x2="135" y2="30" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="30" y1="85" x2="65" y2="30" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="65" y1="30" x2="100" y2="85" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="135" y1="30" x2="100" y2="85" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="135" y1="30" x2="170" y2="85" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="205" y1="30" x2="170" y2="85" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
          

          {/* Ήδη βαμμένα τμήματα: 2 κόκκινα κάτω + 1 μπλε πάνω δεξιά */}
          <line x1="30" y1="85" x2="100" y2="85" stroke="#dc2626" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="100" y1="85" x2="170" y2="85" stroke="#dc2626" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="135" y1="30" x2="205" y2="30" stroke="#2563eb" strokeWidth="5.5" strokeLinecap="round" />

          {/* Ετικέτες */}
          <text x="100" y="20" textAnchor="middle" fontSize="15" fontStyle="italic" fontWeight="700" fill="#0f172a">x</text>
          <text x="170" y="20" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1d4ed8">{isEn ? 'blue' : 'μπλε'}</text>
          <text x="65" y="108" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#b91c1c">{isEn ? 'red' : 'κόκκινο'}</text>
          <text x="135" y="108" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#b91c1c">{isEn ? 'red' : 'κόκκινο'}</text>
        </svg>
      </div>
    );
  }


    if (svgType === 'q17') {
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <div className="bg-white px-8 py-4 rounded-xl border border-slate-200 font-serif italic text-xl leading-relaxed text-slate-900 select-none">
          <div className="grid grid-cols-4 gap-x-2 text-center items-center">
            <span />
            <span />
            <span />
            <span>X</span>

            <span className="not-italic text-left pr-1">+</span>
            <span />
            <span />
            <span>X</span>

            <span className="not-italic text-left pr-1">+</span>
            <span />
            <span>Y</span>
            <span>Y</span>

            <div className="col-span-4 border-t-2 border-slate-900 my-1" />

            <span />
            <span>Z</span>
            <span>Z</span>
            <span>Z</span>
          </div>
        </div>
      </div>
    );
  }


  if (svgType === 'q20') {
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 210 185" className="w-full max-w-[220px] h-auto select-none font-serif italic" role="img" aria-label={isEn ? 'Cube with vertices P, Q, R, S, T, U, V' : 'Κύβος με κορυφές P, Q, R, S, T, U, V'}>
          <polygon points="55,45 125,25 168,55 98,75" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
          <polygon points="55,45 98,75 98,155 55,125" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2" />
          <polygon points="98,75 168,55 168,135 98,155" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2" />
          <text x="40" y="45" fontSize="14" fill="#0f172a">P</text>
          <text x="124" y="20" fontSize="14" fill="#0f172a">S</text>
          <text x="174" y="56" fontSize="14" fill="#0f172a">R</text>
          <text x="96" y="68" fontSize="14" fill="#0f172a">Q</text>
          <text x="38" y="138" fontSize="14" fill="#0f172a">T</text>
          <text x="96" y="174" fontSize="14" fill="#0f172a">U</text>
          <text x="174" y="146" fontSize="14" fill="#0f172a">V</text>
        </svg>
      </div>
    );
  }

    if (svgType === 'q22') {
    const cells = 7;
    const cellW = 54;
    const cellH = 54;
    const gridX = 216;
    const gridY = 36;

    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg
          viewBox="0 0 612 126"
          className="w-full max-w-[660px] h-auto select-none mx-auto block"
          role="img"
          aria-label={
            isEn
              ? 'Three kangaroos facing a row of seven empty cells'
              : 'Τρία καγκουρό μπροστά από μια σειρά επτά κενών κελιών'
          }
        >
          <defs>
            <linearGradient id="rooGradQ22" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ea7a3c" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            {/* Ενιαία, καθαρή σιλουέτα καγκουρό που κοιτάζει προς τα δεξιά */}
            <g id="kangaroo-q22">
              {/* Πίσω πόδι */}
              <path
                d="M 28 60
                   C 34 62, 36 69, 32 74
                   L 44 74
                   C 46 74, 46 78, 43 78
                   L 25 78
                   C 22 78, 22 75, 24 73
                   L 27 69
                   C 23 67, 22 63, 24 60 Z"
                fill="#9a3412"
              />
              {/* Ουρά + κορμός + λαιμός + κεφάλι + αυτί (όλα ενιαία) */}
              <path
                d="M 2 69
                   C 12 69, 19 63, 23 53
                   C 25 46, 29 38, 34 32
                   L 36 22
                   L 33 10
                   C 33 8, 36 8, 37 11
                   L 39 18
                   L 41 11
                   C 42 8, 45 9, 44 12
                   L 42 20
                   L 49 23
                   C 51 24, 51 27, 48 27
                   L 41 27
                   L 39 34
                   C 43 39, 44 47, 42 54
                   C 40 60, 36 65, 31 68
                   C 29 70, 26 71, 24 71
                   C 17 74, 9 75, 2 73
                   C 0 72, 0 69, 2 69 Z"
                fill="url(#rooGradQ22)"
                stroke="#7c2d12"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              {/* Κρεμ κοιλιά */}
              <path
                d="M 38 41 C 42 45, 42 54, 37 61 C 34 59, 34 50, 38 41 Z"
                fill="#fef3c7"
              />
              {/* Μπροστινό χεράκι */}
              <path
                d="M 39 39 L 47 43 L 45 47"
                fill="none"
                stroke="#7c2d12"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Μάτι & μύτη */}
              <circle cx="42" cy="23" r="1.4" fill="#0f172a" />
              <circle cx="49" cy="24.5" r="1.2" fill="#0f172a" />
            </g>
          </defs>

          {/* 3 Καγκουρό που κοιτάζουν προς τα 7 κελιά */}
          <use href="#kangaroo-q22" x="12" y="20" />
          <use href="#kangaroo-q22" x="76" y="20" />
          <use href="#kangaroo-q22" x="140" y="20" />

          {/* Σειρά 7 κενών κελιών */}
          {Array.from({ length: cells }).map((_, i) => (
            <rect
              key={i}
              x={gridX + i * cellW}
              y={gridY}
              width={cellW}
              height={cellH}
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="2.4"
            />
          ))}
          <rect
            x={gridX}
            y={gridY}
            width={cells * cellW}
            height={cellH}
            fill="none"
            stroke="#0f172a"
            strokeWidth="3.6"
          />
        </svg>
      </div>
    );
  }


  return null;
}

function getQuestionsJuniorKangaroo2024(locale) {
  const isEn = locale === 'en';
  const sec1 = isEn ? '5 MARKS EACH (Q1–15)' : '5 ΒΑΘΜΟΙ (ΕΡΩΤΗΣΕΙΣ 1–15)';
  const sec2 = isEn ? '6 MARKS EACH (Q16–25)' : '6 ΒΑΘΜΟΙ (ΕΡΩΤΗΣΕΙΣ 16–25)';

  return [
    {
      id: 1,
      officialNumber: 1,
      group: sec1,
      points: 5,
      hasSvg: 'q1',
      promptText: isEn
        ? 'My umbrella has the word KANGAROO written on top, as shown in the diagram. Which of the following pictures does not represent a view of my umbrella?'
        : 'Η ομπρέλα μου έχει γραμμένη στην επάνω πλευρά της τη λέξη KANGAROO, όπως φαίνεται στο διάγραμμα. Ποια από τις παρακάτω εικόνες δεν παριστάνει μια όψη της ομπρέλας μου;',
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
      correctRaw: isEn ? 'D' : 'Δ',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Around the umbrella clockwise, the letters are <strong>K, A, N, G, A, R, O, O</strong>.</div>
          <div>2. In view <strong>D</strong>, the sequence from left to right does not match the cyclic order around the umbrella.</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Κυκλικά δεξιόστροφα γύρω από την ομπρέλα τα γράμματα είναι <strong>K, A, N, G, A, R, O, O</strong>.</div>
          <div>2. Στην εικόνα <strong>Δ</strong> η διαδοχή των γραμμάτων δεν αντιστοιχεί σε καμία όψη της ομπρέλας (Επιλογή <strong>Δ</strong>).</div>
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
        ? 'Priya painted each of the nine squares shown black, white or grey. What is the smallest number of squares that she would need to repaint so that no two squares with a common side are painted in the same colour?'
        : 'Η Πρίγια έβαψε καθένα από τα εννέα τετράγωνα που φαίνονται μαύρο, λευκό ή γκρι. Ποιος είναι ο μικρότερος αριθμός τετραγώνων που θα χρειαζόταν να ξαναβάψει, ώστε κανένα ζευγάρι τετραγώνων με κοινή πλευρά να μην είναι βαμμένα με το ίδιο χρώμα;',
      options: [
        { key: 'A', label: '2', raw: '2' },
        { key: 'B', label: '3', raw: '3' },
        { key: isEn ? 'C' : 'Γ', label: '4', raw: '4' },
        { key: isEn ? 'D' : 'Δ', label: '5', raw: '5' },
        { key: 'E', label: '6', raw: '6' }
      ],
      correctRaw: '2',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. There are currently two grey squares sharing a side and three black squares in the bottom/centre forming adjacent pairs, so at least <strong>2</strong> repaints are needed.</div>
          <div>2. Repainting the top-right square <strong>black</strong> and the bottom-middle square <strong>grey</strong> eliminates all shared-edge conflicts, so the minimum is <strong className="text-emerald-700">2</strong> (Choice <strong>A</strong>).</div>

          <svg
            viewBox="0 0 156 156"
            className="w-full max-w-[170px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Solved 3x3 grid with top-right repainted black and bottom-middle repainted grey"
          >
            {[
              [0, 1, 2], // row 0: white, grey, black (repainted)
              [1, 2, 0], // row 1: grey, black, white
              [0, 1, 2]  // row 2: white, grey (repainted), black
            ].map((row, r) =>
              row.map((val, c) => {
                const fills = ['#ffffff', '#cbd5e1', '#334155'];
                const isChanged = (r === 0 && c === 2) || (r === 2 && c === 1);
                return (
                  <g key={`${r}-${c}`}>
                    <rect
                      x={12 + c * 44}
                      y={12 + r * 44}
                      width="44"
                      height="44"
                      fill={fills[val]}
                      stroke={isChanged ? '#16a34a' : '#0f172a'}
                      strokeWidth={isChanged ? '3' : '2'}
                    />
                    {isChanged && (
                      <circle
                        cx={12 + c * 44 + 22}
                        cy={12 + r * 44 + 22}
                        r="6"
                        fill="#16a34a"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    )}
                  </g>
                );
              })
            )}
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Υπάρχουν δύο γκρι τετράγωνα με κοινή πλευρά και τριάδα μαύρων τετραγώνων με επαφές, άρα χρειάζονται τουλάχιστον <strong>2</strong> αλλαγές.</div>
          <div>2. Ξαναβάφοντας το πάνω δεξιά τετράγωνο <strong>μαύρο</strong> και το κάτω μεσαίο <strong>γκρι</strong>, κανένα ζεύγος με κοινή πλευρά δεν έχει το ίδιο χρώμα, άρα ο μικρότερος αριθμός είναι <strong className="text-emerald-700">2</strong> (Επιλογή <strong>Α</strong>).</div>

          <svg
            viewBox="0 0 156 156"
            className="w-full max-w-[170px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Διορθωμένο πλέγμα 3×3 με το πάνω δεξιά μαύρο και το κάτω μεσαίο γκρι"
          >
            {[
              [0, 1, 2], // 1η γραμμή: λευκό, γκρι, μαύρο (ξαναβαμμένο)
              [1, 2, 0], // 2η γραμμή: γκρι, μαύρο, λευκό
              [0, 1, 2]  // 3η γραμμή: λευκό, γκρι (ξαναβαμμένο), μαύρο
            ].map((row, r) =>
              row.map((val, c) => {
                const fills = ['#ffffff', '#cbd5e1', '#334155'];
                const isChanged = (r === 0 && c === 2) || (r === 2 && c === 1);
                return (
                  <g key={`${r}-${c}`}>
                    <rect
                      x={12 + c * 44}
                      y={12 + r * 44}
                      width="44"
                      height="44"
                      fill={fills[val]}
                      stroke={isChanged ? '#16a34a' : '#0f172a'}
                      strokeWidth={isChanged ? '3' : '2'}
                    />
                    {isChanged && (
                      <circle
                        cx={12 + c * 44 + 22}
                        cy={12 + r * 44 + 22}
                        r="6"
                        fill="#16a34a"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    )}
                  </g>
                );
              })
            )}
          </svg>
        </div>
      )
    },
    {
      id: 3,
      officialNumber: 3,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'There are 12 ducks on Old McBride’s farm. Three ducks each lay one egg every day, four ducks each lay one egg every other day and five ducks each lay one egg every third day. How many eggs do these 12 ducks lay in a period of 12 days?'
        : 'Υπάρχουν 12 πάπιες στη φάρμα του γέρο ΜακΜπράιντ. Τρεις πάπιες γεννούν η καθεμία από ένα αυγό κάθε μέρα, τέσσερις πάπιες γεννούν η καθεμία από ένα αυγό μέρα παρά μέρα και πέντε πάπιες γεννούν η καθεμία από ένα αυγό κάθε τρεις μέρες. Πόσα αυγά γεννούν αυτές οι 12 πάπιες σε μια περίοδο 12 ημερών;',
      options: [
        { key: 'A', label: '60', raw: '60' },
        { key: 'B', label: '72', raw: '72' },
        { key: isEn ? 'C' : 'Γ', label: '75', raw: '75' },
        { key: isEn ? 'D' : 'Δ', label: '80', raw: '80' },
        { key: 'E', label: '96', raw: '96' }
      ],
      correctRaw: '80',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. 3 × 12 ＝ 36, 4 × 6 ＝ 24, 5 × 4 ＝ 20.</div>
          <div>2. Total ＝ 36 ＋ 24 ＋ 20 ＝ <strong className="text-emerald-700">80</strong> (Choice <strong>D</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. 3 × 12 ＝ 36, 4 × 6 ＝ 24, 5 × 4 ＝ 20.</div>
          <div>2. Σύνολο ＝ 36 ＋ 24 ＋ 20 ＝ <strong className="text-emerald-700">80</strong> αυγά (Επιλογή <strong>Δ</strong>).</div>
        </div>
      )
    },
        // ΕΡΩΤΗΣΗ 4 -> Σωστή: E / 21/10
    {
      id: 4,
      officialNumber: 4,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Which of the following fractions is closest to 2?'
        : 'Ποιο από τα παρακάτω κλάσματα είναι πιο κοντά στο 2;',
      options: [
        { key: 'A', label: <Frac num="17" den="6" />, raw: '17/6' },
        { key: 'B', label: <Frac num="18" den="7" />, raw: '18/7' },
        { key: isEn ? 'C' : 'Γ', label: <Frac num="19" den="8" />, raw: '19/8' },
        { key: isEn ? 'D' : 'Δ', label: <Frac num="20" den="9" />, raw: '20/9' },
        { key: 'E', label: <Frac num="21" den="10" />, raw: '21/10' }
      ],
      correctRaw: '21/10',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>
            1. Distances from 2: <Frac num="5" den="6" />, <Frac num="4" den="7" />, <Frac num="3" den="8" />, <Frac num="2" den="9" />, <Frac num="1" den="10" />.
          </div>
          <div>
            2. Smallest distance is <Frac num="1" den="10" />, so{' '}
            <strong className="text-emerald-700">
              <Frac num="21" den="10" />
            </strong>{' '}
            is closest (Choice <strong>E</strong>).
          </div>

          <svg
            viewBox="0 0 740 175"
            className="w-full max-w-[780px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Number line from 2 to 3 showing 21/10, 20/9, 19/8, 18/7, and 17/6 with decimal values"
          >
            {(() => {
              const x0 = 36;
              const x1 = 704;
              const y = 104;
              const maxVal = 3.0;
              const minVal = 2.0;
              const toX = (val) => x0 + ((val - minVal) / (maxVal - minVal)) * (x1 - x0);

              const items = [
                { num: 21, den: 10, dec: '2.1', best: true, dy: -28 },
                { num: 20, den: 9, dec: '2.22...', best: false, dy: -62 },
                { num: 19, den: 8, dec: '2.375', best: false, dy: -28 },
                { num: 18, den: 7, dec: '2.57...', best: false, dy: -62 },
                { num: 17, den: 6, dec: '2.83...', best: false, dy: -28 }
              ];

              return (
                <g>
                  {/* Highlight closest interval [2, 21/10] */}
                  <line
                    x1={toX(2)}
                    y1={y}
                    x2={toX(21 / 10)}
                    y2={y}
                    stroke="#16a34a"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />

                  {/* Main number line */}
                  <line x1={x0} y1={y} x2={x1} y2={y} stroke="#0f172a" strokeWidth="2.2" />

                  {/* Ticks for 2 and 3 */}
                  {[2, 3].map((v) => (
                    <g key={v}>
                      <line x1={toX(v)} y1={y - 12} x2={toX(v)} y2={y + 12} stroke="#0f172a" strokeWidth="2.5" />
                      <text x={toX(v)} y={y + 32} textAnchor="middle" fontSize="14" fontWeight="900" fill="#0f172a">
                        {v}
                      </text>
                    </g>
                  ))}

                  {/* Distance label for 1/10 */}
                  <text
                    x={(toX(2) + toX(21 / 10)) / 2}
                    y={y + 26}
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="900"
                    fill="#15803d"
                  >
                    +0.1 (closest)
                  </text>

                  {/* Fractions + decimals on number line */}
                  {items.map((it) => {
                    const val = it.num / it.den;
                    const px = toX(val);
                    const color = it.best ? '#15803d' : '#0f172a';
                    return (
                      <g key={`${it.num}/${it.den}`}>
                        <line
                          x1={px}
                          y1={y}
                          x2={px}
                          y2={y + it.dy + 10}
                          stroke={it.best ? '#16a34a' : '#64748b'}
                          strokeWidth={it.best ? '2' : '1.3'}
                          strokeDasharray={it.best ? undefined : '3 2'}
                        />
                        <circle
                          cx={px}
                          cy={y}
                          r={it.best ? '5.5' : '4'}
                          fill={it.best ? '#16a34a' : '#1d4ed8'}
                          stroke="#ffffff"
                          strokeWidth="1.5"
                        />
                        <g transform={`translate(${px}, ${y + it.dy})`}>
                          <text x="-12" y="-8" textAnchor="middle" fontSize="11" fontWeight="900" fill={color}>
                            {it.num}
                          </text>
                          <line x1="-22" y1="-4" x2="-2" y2="-4" stroke={color} strokeWidth="1.5" />
                          <text x="-12" y="9" textAnchor="middle" fontSize="11" fontWeight="900" fill={color}>
                            {it.den}
                          </text>
                          <text x="26" y="0" textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="800" fill={color}>
                            = {it.dec}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </g>
              );
            })()}
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>
            1. Αποστάσεις από το 2: <Frac num="5" den="6" />, <Frac num="4" den="7" />, <Frac num="3" den="8" />, <Frac num="2" den="9" />, <Frac num="1" den="10" />.
          </div>
          <div>
            2. Μικρότερη απόσταση έχει το <Frac num="1" den="10" />, άρα το{' '}
            <strong className="text-emerald-700">
              <Frac num="21" den="10" />
            </strong>{' '}
            είναι πιο κοντά (Επιλογή <strong>Ε</strong>).
          </div>

          <svg
            viewBox="0 0 740 175"
            className="w-full max-w-[780px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Αριθμογραμμή από το 2 έως το 3 με τα κλάσματα και τις δεκαδικές τιμές τους"
          >
            {(() => {
              const x0 = 36;
              const x1 = 704;
              const y = 104;
              const maxVal = 3.0;
              const minVal = 2.0;
              const toX = (val) => x0 + ((val - minVal) / (maxVal - minVal)) * (x1 - x0);

              const items = [
                { num: 21, den: 10, dec: '2,1', best: true, dy: -28 },
                { num: 20, den: 9, dec: '2,22...', best: false, dy: -62 },
                { num: 19, den: 8, dec: '2,375', best: false, dy: -28 },
                { num: 18, den: 7, dec: '2,57...', best: false, dy: -62 },
                { num: 17, den: 6, dec: '2,83...', best: false, dy: -28 }
              ];

              return (
                <g>
                  {/* Επισήμανση μικρότερου διαστήματος [2, 21/10] */}
                  <line
                    x1={toX(2)}
                    y1={y}
                    x2={toX(21 / 10)}
                    y2={y}
                    stroke="#16a34a"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />

                  {/* Κύρια αριθμογραμμή */}
                  <line x1={x0} y1={y} x2={x1} y2={y} stroke="#0f172a" strokeWidth="2.2" />

                  {/* Υποδιαιρέσεις 2 και 3 */}
                  {[2, 3].map((v) => (
                    <g key={v}>
                      <line x1={toX(v)} y1={y - 12} x2={toX(v)} y2={y + 12} stroke="#0f172a" strokeWidth="2.5" />
                      <text x={toX(v)} y={y + 32} textAnchor="middle" fontSize="14" fontWeight="900" fill="#0f172a">
                        {v}
                      </text>
                    </g>
                  ))}

                  {/* Απόσταση +0,1 */}
                  <text
                    x={(toX(2) + toX(21 / 10)) / 2}
                    y={y + 26}
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="900"
                    fill="#15803d"
                  >
                    +0,1 (πιο κοντά)
                  </text>

                  {/* Κλάσματα + δεκαδικοί πάνω στην αριθμογραμμή */}
                  {items.map((it) => {
                    const val = it.num / it.den;
                    const px = toX(val);
                    const color = it.best ? '#15803d' : '#0f172a';
                    return (
                      <g key={`${it.num}/${it.den}`}>
                        <line
                          x1={px}
                          y1={y}
                          x2={px}
                          y2={y + it.dy + 10}
                          stroke={it.best ? '#16a34a' : '#64748b'}
                          strokeWidth={it.best ? '2' : '1.3'}
                          strokeDasharray={it.best ? undefined : '3 2'}
                        />
                        <circle
                          cx={px}
                          cy={y}
                          r={it.best ? '5.5' : '4'}
                          fill={it.best ? '#16a34a' : '#1d4ed8'}
                          stroke="#ffffff"
                          strokeWidth="1.5"
                        />
                        <g transform={`translate(${px}, ${y + it.dy})`}>
                          <text x="-12" y="-8" textAnchor="middle" fontSize="11" fontWeight="900" fill={color}>
                            {it.num}
                          </text>
                          <line x1="-22" y1="-4" x2="-2" y2="-4" stroke={color} strokeWidth="1.5" />
                          <text x="-12" y="9" textAnchor="middle" fontSize="11" fontWeight="900" fill={color}>
                            {it.den}
                          </text>
                          <text x="26" y="0" textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="800" fill={color}>
                            = {it.dec}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </g>
              );
            })()}
          </svg>
        </div>
      )
    },

        // ΕΡΩΤΗΣΗ 5 -> Σωστή: E / 10
    {
      id: 5,
      officialNumber: 5,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Sophie and Arman play a game. The winner of each game gets 3 points and the loser gets 1 point. Arman wins 6 games and Sophie has 18 points in total. How many games do they play?'
        : 'Η Σόφι και ο Αρμάν παίζουν ένα παιχνίδι. Ο νικητής κάθε παρτίδας παίρνει 3 βαθμούς και ο ηττημένος παίρνει 1 βαθμό. Ο Αρμάν κερδίζει 6 παρτίδες και η Σόφι έχει συνολικά 18 βαθμούς. Πόσες παρτίδες παίζουν;',
      options: [
        { key: 'A', label: '6', raw: '6' },
        { key: 'B', label: '7', raw: '7' },
        { key: isEn ? 'C' : 'Γ', label: '8', raw: '8' },
        { key: isEn ? 'D' : 'Δ', label: '9', raw: '9' },
        { key: 'E', label: '10', raw: '10' }
      ],
      correctRaw: '10',
      explain: isEn ? (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Since Armaan wins <strong>6 games</strong>, Sophie loses 6 games. Because the loser gets 1 point per game, Sophie gains <strong>6 × 1 ＝ 6 points</strong> from her losses.</div>
          <div>2. Since Sophie has a total of <strong>18 points</strong>, the number of points she gets from winning games is <strong>18 － 6 ＝ 12 points</strong>.</div>
          <div>3. Each win earns 3 points, so the number of games Sophie wins is <strong>12 ÷ 3 ＝ 4 games</strong>.</div>
          <div>4. Hence, the total number of games they play is <strong>6 ＋ 4 ＝</strong> <strong className="text-emerald-700">10</strong> (Choice <strong>E</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Επειδή ο Αρμάν κερδίζει <strong>6 παρτίδες</strong>, η Σόφι χάνει 6 παρτίδες. Καθώς ο ηττημένος παίρνει 1 βαθμό ανά παρτίδα, η Σόφι κερδίζει <strong>6 × 1 ＝ 6 βαθμούς</strong> από τις ήττες της.</div>
          <div>2. Εφόσον η Σόφι έχει συνολικά <strong>18 βαθμούς</strong>, οι βαθμοί που πήρε από τις νίκες της είναι <strong>18 － 6 ＝ 12 βαθμοί</strong>.</div>
          <div>3. Κάθε νίκη δίνει 3 βαθμούς, άρα το πλήθος των παρτίδων που κέρδισε η Σόφι είναι <strong>12 ÷ 3 ＝ 4 παρτίδες</strong>.</div>
          <div>4. Συνεπώς, ο συνολικός αριθμός παρτίδων που έπαιξαν είναι <strong>6 ＋ 4 ＝</strong> <strong className="text-emerald-700">10</strong> (Επιλογή <strong>Ε</strong>).</div>
        </div>
      )
    },

        // ΕΡΩΤΗΣΗ 6 -> Σωστή: D / 50
    {
      id: 6,
      officialNumber: 6,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Molly and Holly each have a large dog. Molly’s dog and Holly’s dog weigh 80 kg in total. Molly’s dog and a 20 kg bag of dog food weigh the same as Holly’s dog. What is the weight, in kg, of Holly’s dog?'
        : 'Η Μόλι και η Χόλι έχουν η καθεμία έναν μεγάλο σκύλο. Ο σκύλος της Μόλι και ο σκύλος της Χόλι ζυγίζουν συνολικά 80 kg. Ο σκύλος της Μόλι και μια σακούλα 20 kg με σκυλοτροφή ζυγίζουν το ίδιο με τον σκύλο της Χόλι. Ποιο είναι το βάρος, σε kg, του σκύλου της Χόλι;',
      options: [
        { key: 'A', label: '20', raw: '20' },
        { key: 'B', label: '30', raw: '30' },
        { key: isEn ? 'C' : 'Γ', label: '40', raw: '40' },
        { key: isEn ? 'D' : 'Δ', label: '50', raw: '50' },
        { key: 'E', label: '60', raw: '60' }
      ],
      correctRaw: '50',
      explain: isEn ? (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Since Molly’s dog and a <strong>20 kg</strong> bag of food weigh the same as Holly’s dog, we can deduce that Molly’s dog, Holly’s dog and a 20 kg bag of food would weigh <strong>twice</strong> as much as Holly’s dog.</div>
          <div>2. However, we are also told that Molly’s dog and Holly’s dog weigh <strong>80 kg</strong> in total.</div>
          <div>3. Therefore, twice the weight of Holly’s dog is <strong>80 kg ＋ 20 kg ＝ 100 kg</strong>.</div>
          <div>4. Hence, the weight of Holly’s dog is <strong>100 kg ÷ 2 ＝</strong> <strong className="text-emerald-700">50 kg</strong> (Choice <strong>D</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Επειδή ο σκύλος της Μόλι και μια σακούλα σκυλοτροφή <strong>20 kg</strong> ζυγίζουν το ίδιο με τον σκύλο της Χόλι, συμπεραίνουμε ότι ο σκύλος της Μόλι, ο σκύλος της Χόλι και μια σακούλα 20 kg θα ζύγιζαν <strong>διπλάσια</strong> από τον σκύλο της Χόλι.</div>
          <div>2. Όμως γνωρίζουμε επίσης ότι ο σκύλος της Μόλι και ο σκύλος της Χόλι ζυγίζουν συνολικά <strong>80 kg</strong>.</div>
          <div>3. Επομένως, το διπλάσιο του βάρους του σκύλου της Χόλι είναι <strong>80 kg ＋ 20 kg ＝ 100 kg</strong>.</div>
          <div>4. Συνεπώς, το βάρος του σκύλου της Χόλι είναι <strong>100 kg ÷ 2 ＝</strong> <strong className="text-emerald-700">50 kg</strong> (Επιλογή <strong>Δ</strong>).</div>
        </div>
      )
    },

    {
      id: 7,
      officialNumber: 7,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Each plant in the pot on my mum’s windowsill has either two leaves and one flower or five leaves and no flowers. In total, the plants have six flowers and 32 leaves. How many plants are in the pot on my mum’s windowsill?'
        : 'Κάθε φυτό στη γλάστρα στο περβάζι της μαμάς μου έχει είτε δύο φύλλα και ένα λουλούδι είτε πέντε φύλλα και καθόλου λουλούδια. Συνολικά, τα φυτά έχουν έξι λουλούδια και 32 φύλλα. Πόσα φυτά υπάρχουν στη γλάστρα στο περβάζι της μαμάς μου;',
      options: [
        { key: 'A', label: '10', raw: '10' },
        { key: 'B', label: '11', raw: '11' },
        { key: isEn ? 'C' : 'Γ', label: '12', raw: '12' },
        { key: isEn ? 'D' : 'Δ', label: '13', raw: '13' },
        { key: 'E', label: '14', raw: '14' }
      ],
      correctRaw: '10',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. 6 flowering plants have 6 × 2 ＝ 12 leaves.</div>
          <div>2. Remaining 32 － 12 ＝ 20 leaves belong to 20 ÷ 5 ＝ 4 plants ⇒ 6 ＋ 4 ＝ <strong className="text-emerald-700">10</strong> (Choice <strong>A</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Τα 6 φυτά με λουλούδια έχουν 6 × 2 ＝ 12 φύλλα.</div>
          <div>2. Τα υπόλοιπα 32 － 12 ＝ 20 φύλλα αντιστοιχούν σε 4 φυτά ⇒ 6 ＋ 4 ＝ <strong className="text-emerald-700">10</strong> (Επιλογή <strong>Α</strong>).</div>
        </div>
      )
    },
        // ΕΡΩΤΗΣΗ 8 -> Σωστή: B / 4
    {
      id: 8,
      officialNumber: 8,
      group: sec1,
      points: 5,
      hasSvg: 'q8',
      promptText: isEn
        ? 'Alisa has four strips of paper of the same length. She glues two of them together with an overlap of 10 cm to make a strip of length 50 cm. With the other two strips, she wants to make a strip of length 56 cm. What length, in cm, should the overlap be?'
        : 'Η Αλίσα έχει τέσσερις λωρίδες χαρτιού του ίδιου μήκους. Κολλάει τις δύο από αυτές μαζί με επικάλυψη 10 cm για να φτιάξει μια λωρίδα μήκους 50 cm. Με τις άλλες δύο λωρίδες, θέλει να φτιάξει μια λωρίδα μήκους 56 cm. Πόσο μήκος, σε cm, πρέπει να έχει η επικάλυψη;',
      options: [
        { key: 'A', label: '2', raw: '2' },
        { key: 'B', label: '4', raw: '4' },
        { key: isEn ? 'C' : 'Γ', label: '6', raw: '6' },
        { key: isEn ? 'D' : 'Δ', label: '8', raw: '8' },
        { key: 'E', label: '10', raw: '10' }
      ],
      correctRaw: '4',
      explain: isEn ? (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Let the length of a single strip be <strong>L cm</strong>.</div>
          <div>2. From the diagram, gluing two strips together with a <strong>10 cm</strong> overlap gives total length <strong>L ＋ L － 10 ＝ 50</strong>, so <strong>2L ＝ 60</strong>.</div>
          <div>3. Therefore, the length of each strip is <strong>L ＝ 60 ÷ 2 ＝ 30 cm</strong>.</div>
          <div>4. Alisha wants to make a strip of length <strong>56 cm</strong> with her other two strips, so the length of the overlap will be <strong>2 × 30 － 56 ＝ 60 － 56 ＝</strong> <strong className="text-emerald-700">4 cm</strong> (Choice <strong>B</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Έστω <strong>Μ cm</strong> το μήκος κάθε μίας λωρίδας χαρτιού.</div>
          <div>2. Από το διάγραμμα, κολλώντας δύο λωρίδες με επικάλυψη <strong>10 cm</strong> παίρνουμε συνολικό μήκος <strong>Μ ＋ Μ － 10 ＝ 50</strong>, άρα <strong>2Μ ＝ 60</strong>.</div>
          <div>3. Συνεπώς, το μήκος κάθε λωρίδας είναι <strong>Μ ＝ 60 ÷ 2 ＝ 30 cm</strong>.</div>
          <div>4. Με τις άλλες δύο λωρίδες θέλει να φτιάξει μια λωρίδα μήκους <strong>56 cm</strong>, οπότε το μήκος της επικάλυψης θα είναι <strong>2 × 30 － 56 ＝ 60 － 56 ＝</strong> <strong className="text-emerald-700">4 cm</strong> (Επιλογή <strong>Β</strong>).</div>
        </div>
      )
    },

        // ΕΡΩΤΗΣΗ 9 -> Σωστή: D / 12
    {
      id: 9,
      officialNumber: 9,
      group: sec1,
      points: 5,
      hasSvg: 'q9',
      promptText: isEn
        ? 'Elliot drew six squares, each of side-length 1 cm, to make the shape shown. What is the perimeter, in cm, of the shape?'
        : 'Ο Έλιοτ σχεδίασε έξι τετράγωνα, καθένα με μήκος πλευράς 1 cm, για να φτιάξει το σχήμα που φαίνεται. Ποια είναι η περίμετρος, σε cm, του σχήματος;',
      options: [
        { key: 'A', label: '9', raw: '9' },
        { key: 'B', label: '10', raw: '10' },
        { key: isEn ? 'C' : 'Γ', label: '11', raw: '11' },
        { key: isEn ? 'D' : 'Δ', label: '12', raw: '12' },
        { key: 'E', label: '13', raw: '13' }
      ],
      correctRaw: '12',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. The perimeter of the shape can be thought of as being in <strong>six parts</strong>.</div>
          <div>2. The vertical part to the left (<strong className="text-blue-700">3 cm</strong>) and the vertical part to the right (<strong className="text-blue-700">3 cm</strong>) both have length <strong>3 cm</strong>, as does the horizontal part on the bottom (<strong className="text-amber-700">3 cm</strong>).</div>
          <div>3. The final parts of the perimeter are the upper horizontal parts of the squares that have nothing above them:
            <br />• Bottom row (3 squares, partly covered by 2 squares): <strong>3 cm － 2 cm ＝</strong> <strong className="text-emerald-700">1 cm</strong>
            <br />• Middle row (2 squares, partly covered by 1 square): <strong>2 cm － 1 cm ＝</strong> <strong className="text-emerald-700">1 cm</strong>
            <br />• Top row (1 square): <strong className="text-emerald-700">1 cm</strong>
          </div>
          <div>4. Therefore, the total perimeter, in cm, is <strong>3 ＋ 3 ＋ 3 ＋ 1 ＋ 1 ＋ 1 ＝</strong> <strong className="text-emerald-700">12 cm</strong> (Choice <strong>D</strong>).</div>

          <svg
            viewBox="0 0 260 205"
            className="w-full max-w-[300px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Perimeter breakdown showing 3 cm left, 3 cm right, 3 cm bottom, and 1 cm + 1 cm + 1 cm on top"
          >
            {(() => {
              const shiftX = 8;
              const s = 40;
              const topSq = { x: 110 + shiftX, y: 32 };
              const midRow = [{ x: 90 + shiftX, y: 72 }, { x: 130 + shiftX, y: 72 }];
              const botRow = [{ x: 70, y: 112 }, { x: 110, y: 112 }, { x: 150, y: 112 }];

              return (
                <g>
                  {/* Base squares (light outline) */}
                  {[topSq, ...midRow, ...botRow].map((sq, i) => (
                    <rect
                      key={i}
                      x={sq.x}
                      y={sq.y}
                      width={s}
                      height={s}
                      fill="#f8fafc"
                      stroke="#cbd5e1"
                      strokeWidth="1.5"
                    />
                  ))}

                  {/* 1. Bottom horizontal = 3 cm (amber) */}
                  <line x1="70" y1="152" x2="190" y2="152" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
                  <text x="130" y="172" textAnchor="middle" fontSize="12" fontWeight="900" fill="#b45309">
                    3 cm
                  </text>

                  {/* 2. Left vertical steps (total 3 cm, blue) */}
                  <line x1="70" y1="112" x2="70" y2="152" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
                  <line x1={90 + shiftX} y1="72" x2={90 + shiftX} y2="112" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
                  <line x1={110 + shiftX} y1="32" x2={110 + shiftX} y2="72" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
                  <text x="34" y="96" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1d4ed8">
                    1+1+1
                  </text>
                  <text x="34" y="110" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1d4ed8">
                    = 3 cm
                  </text>

                  {/* 3. Right vertical steps (total 3 cm, blue) */}
                  <line x1="190" y1="112" x2="190" y2="152" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
                  <line x1={170 + shiftX} y1="72" x2={170 + shiftX} y2="112" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
                  <line x1={150 + shiftX} y1="32" x2={150 + shiftX} y2="72" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
                  <text x="226" y="96" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1d4ed8">
                    1+1+1
                  </text>
                  <text x="226" y="110" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1d4ed8">
                    = 3 cm
                  </text>

                  {/* 4. Top horizontal exposed segments (emerald = 1 + 1 + 1 = 3 cm) */}
                  {/* Bottom row exposed top */}
                  <line x1="70" y1="112" x2={90 + shiftX} y2="112" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
                  <line x1={170 + shiftX} y1="112" x2="190" y2="112" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
                  {/* Middle row exposed top */}
                  <line x1={90 + shiftX} y1="72" x2={110 + shiftX} y2="72" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
                  <line x1={150 + shiftX} y1="72" x2={170 + shiftX} y2="72" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
                  {/* Top row exposed top */}
                  <line x1={110 + shiftX} y1="32" x2={150 + shiftX} y2="32" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />

                  {/* Top label */}
                  <text x={130 + shiftX} y="22" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#15803d">
                    1 cm
                  </text>
                  <text x={130} y="194" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#15803d">
                    Top parts: 1 + 1 + 1 = 3 cm  ⇒  Total = 12 cm
                  </text>
                </g>
              );
            })()}
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Η περίμετρος του σχήματος μπορεί να χωριστεί σε <strong>έξι μέρη</strong>.</div>
          <div>2. Το αριστερό κατακόρυφο μέρος (<strong className="text-blue-700">3 cm</strong>) και το δεξί κατακόρυφο μέρος (<strong className="text-blue-700">3 cm</strong>) έχουν και τα δύο μήκος <strong>3 cm</strong>, όπως και η οριζόντια βάση κάτω (<strong className="text-amber-700">3 cm</strong>).</div>
          <div>3. Τα υπόλοιπα μέρη είναι τα πάνω οριζόντια τμήματα των τετραγώνων που δεν έχουν τίποτα από πάνω τους:
            <br />• Κάτω σειρά (3 τετράγωνα, μερικώς καλυμμένα από 2): <strong>3 cm － 2 cm ＝</strong> <strong className="text-emerald-700">1 cm</strong>
            <br />• Μεσαία σειρά (2 τετράγωνα, μερικώς καλυμμένα από 1): <strong>2 cm － 1 cm ＝</strong> <strong className="text-emerald-700">1 cm</strong>
            <br />• Πάνω σειρά (1 τετράγωνο): <strong className="text-emerald-700">1 cm</strong>
          </div>
          <div>4. Συνεπώς, η συνολική περίμετρος, σε cm, είναι <strong>3 ＋ 3 ＋ 3 ＋ 1 ＋ 1 ＋ 1 ＝</strong> <strong className="text-emerald-700">12 cm</strong> (Επιλογή <strong>Δ</strong>).</div>

          <svg
            viewBox="0 0 260 205"
            className="w-full max-w-[300px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Ανάλυση περιμέτρου: 3 cm αριστερά, 3 cm δεξιά, 3 cm κάτω και 1 cm + 1 cm + 1 cm πάνω"
          >
            {(() => {
              const shiftX = 8;
              const s = 40;
              const topSq = { x: 110 + shiftX, y: 32 };
              const midRow = [{ x: 90 + shiftX, y: 72 }, { x: 130 + shiftX, y: 72 }];
              const botRow = [{ x: 70, y: 112 }, { x: 110, y: 112 }, { x: 150, y: 112 }];

              return (
                <g>
                  {/* Βασικά τετράγωνα (απαλό περίγραμμα) */}
                  {[topSq, ...midRow, ...botRow].map((sq, i) => (
                    <rect
                      key={i}
                      x={sq.x}
                      y={sq.y}
                      width={s}
                      height={s}
                      fill="#f8fafc"
                      stroke="#cbd5e1"
                      strokeWidth="1.5"
                    />
                  ))}

                  {/* 1. Κάτω βάση = 3 cm (πορτοκαλί) */}
                  <line x1="70" y1="152" x2="190" y2="152" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
                  <text x="130" y="172" textAnchor="middle" fontSize="12" fontWeight="900" fill="#b45309">
                    3 cm
                  </text>

                  {/* 2. Αριστερά κατακόρυφα τμήματα (σύνολο 3 cm, μπλε) */}
                  <line x1="70" y1="112" x2="70" y2="152" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
                  <line x1={90 + shiftX} y1="72" x2={90 + shiftX} y2="112" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
                  <line x1={110 + shiftX} y1="32" x2={110 + shiftX} y2="72" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
                  <text x="34" y="96" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1d4ed8">
                    1+1+1
                  </text>
                  <text x="34" y="110" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1d4ed8">
                    = 3 cm
                  </text>

                  {/* 3. Δεξιά κατακόρυφα τμήματα (σύνολο 3 cm, μπλε) */}
                  <line x1="190" y1="112" x2="190" y2="152" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
                  <line x1={170 + shiftX} y1="72" x2={170 + shiftX} y2="112" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
                  <line x1={150 + shiftX} y1="32" x2={150 + shiftX} y2="72" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
                  <text x="226" y="96" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1d4ed8">
                    1+1+1
                  </text>
                  <text x="226" y="110" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1d4ed8">
                    = 3 cm
                  </text>

                  {/* 4. Πάνω οριζόντια ακάλυπτα τμήματα (πράσινο = 1 + 1 + 1 = 3 cm) */}
                  <line x1="70" y1="112" x2={90 + shiftX} y2="112" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
                  <line x1={170 + shiftX} y1="112" x2="190" y2="112" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
                  <line x1={90 + shiftX} y1="72" x2={110 + shiftX} y2="72" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
                  <line x1={150 + shiftX} y1="72" x2={170 + shiftX} y2="72" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
                  <line x1={110 + shiftX} y1="32" x2={150 + shiftX} y2="32" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />

                  <text x={130 + shiftX} y="22" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#15803d">
                    1 cm
                  </text>
                  <text x={130} y="194" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#15803d">
                    Πάνω μέρη: 1 + 1 + 1 = 3 cm  ⇒  Σύνολο = 12 cm
                  </text>
                </g>
              );
            })()}
          </svg>
        </div>
      )
    },

    {
      id: 10,
      officialNumber: 10,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Each day Freya writes the date in her diary and calculates the sum of the digits she writes. For example, on 11 June, she writes 11/06 and calculates 1 + 1 + 0 + 6 = 8. What is the largest daily sum she calculates during a year?'
        : 'Κάθε μέρα η Φρέγια γράφει την ημερομηνία στο ημερολόγιό της και υπολογίζει το άθροισμα των ψηφίων που γράφει. Για παράδειγμα, στις 11 Ιουνίου, γράφει 11/06 και υπολογίζει 1 + 1 + 0 + 6 = 8. Ποιο είναι το μεγαλύτερο ημερήσιο άθροισμα που υπολογίζει κατά τη διάρκεια ενός έτους;',
      options: [
        { key: 'A', label: '8', raw: '8' },
        { key: 'B', label: '13', raw: '13' },
        { key: isEn ? 'C' : 'Γ', label: '16', raw: '16' },
        { key: isEn ? 'D' : 'Δ', label: '20', raw: '20' },
        { key: 'E', label: '23', raw: '23' }
      ],
      correctRaw: '20',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Maximum month digits sum is 0 ＋ 9 (September) or 1 ＋ 2 (December).</div>
          <div>2. On <strong>29/09</strong>: 2 ＋ 9 ＋ 0 ＋ 9 ＝ <strong className="text-emerald-700">20</strong> (Choice <strong>D</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Στις <strong>29/09</strong> το άθροισμα ψηφίων είναι 2 ＋ 9 ＋ 0 ＋ 9 ＝ <strong className="text-emerald-700">20</strong>.</div>
          <div>2. Στις 29/12 είναι 2＋9＋1＋2 ＝ 14, άρα το μέγιστο είναι <strong className="text-emerald-700">20</strong> (Επιλογή <strong>Δ</strong>).</div>
        </div>
      )
    },
        // ΕΡΩΤΗΣΗ 11 -> Σωστή: D / 29
    {
      id: 11,
      officialNumber: 11,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'On Abdication Street, there are nine houses in a row. At least one person lives in each house. In any two neighbouring houses there are at most six people. What is the greatest number of people who could live on Abdication Street?'
        : 'Στην οδό Παραίτησης (Abdication Street), υπάρχουν εννέα σπίτια στη σειρά. Τουλάχιστον ένα άτομο ζει σε κάθε σπίτι. Σε οποιαδήποτε δύο γειτονικά σπίτια ζουν το πολύ έξι άτομα. Ποιος είναι ο μεγαλύτερος αριθμός ατόμων που θα μπορούσαν να ζουν στην οδό Παραίτησης;',
      options: [
        { key: 'A', label: '23', raw: '23' },
        { key: 'B', label: '25', raw: '25' },
        { key: isEn ? 'C' : 'Γ', label: '27', raw: '27' },
        { key: isEn ? 'D' : 'Δ', label: '29', raw: '29' },
        { key: 'E', label: '31', raw: '31' }
      ],
      correctRaw: '29',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Since there is <strong>at least 1 person</strong> living in each house and there are <strong>at most 6 people</strong> living in any two neighbouring houses, the largest number of people that can live in any single house is <strong>6 － 1 ＝ 5</strong>.</div>
          <div>2. Therefore, the greatest total number of people living on Abdication Street occurs when <strong>5 people</strong> live in the house at one end of the street and <strong>6 people</strong> live in each of the four subsequent pairs of houses along the street.</div>
          <div>3. Hence, the largest number of people who could live on Abdication Street is <strong>5 ＋ 6 ＋ 6 ＋ 6 ＋ 6 ＝</strong> <strong className="text-emerald-700">29</strong> (Choice <strong>D</strong>).</div>
          <div className="text-xs text-slate-600">
            Note: This occurs when the numbers of people in the nine houses are <strong>5, 1, 5, 1, 5, 1, 5, 1, 5</strong>.
          </div>

          <svg
            viewBox="0 0 640 165"
            className="w-full max-w-[680px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Nine houses in a row containing 5, 1, 5, 1, 5, 1, 5, 1, 5 people grouped as 5 + 6 + 6 + 6 + 6 = 29"
          >
            {(() => {
              const counts = [5, 1, 5, 1, 5, 1, 5, 1, 5];
              const w = 52;
              const gap = 14;
              const startX = 28;
              const houseY = 58;
              const houseH = 44;

              return (
                <g>
                  {/* Grouping brackets at bottom: 5 | 1+5 | 1+5 | 1+5 | 1+5 */}
                  {/* First house: 5 */}
                  <line x1={startX} y1={114} x2={startX + w} y2={114} stroke="#15803d" strokeWidth="2.5" />
                  <text x={startX + w / 2} y={131} textAnchor="middle" fontSize="13" fontWeight="900" fill="#15803d">5</text>

                  {/* Four pairs of (1 + 5 = 6) */}
                  {[1, 3, 5, 7].map((idx) => {
                    const xA = startX + idx * (w + gap);
                    const xB = startX + (idx + 1) * (w + gap) + w;
                    return (
                      <g key={`pair-${idx}`}>
                        <line x1={xA} y1={114} x2={xB} y2={114} stroke="#1d4ed8" strokeWidth="2.5" />
                        <line x1={xA} y1={108} x2={xA} y2={114} stroke="#1d4ed8" strokeWidth="2" />
                        <line x1={xB} y1={108} x2={xB} y2={114} stroke="#1d4ed8" strokeWidth="2" />
                        <text x={(xA + xB) / 2} y={131} textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#1d4ed8">
                          1 + 5 = 6
                        </text>
                      </g>
                    );
                  })}

                  {/* Nine houses */}
                  {counts.map((c, i) => {
                    const x = startX + i * (w + gap);
                    const isFive = c === 5;
                    return (
                      <g key={`h-${i}`}>
                        {/* Roof */}
                        <polygon
                          points={`${x - 4},${houseY} ${x + w / 2},${houseY - 26} ${x + w + 4},${houseY}`}
                          fill={isFive ? '#dcfce7' : '#dbeafe'}
                          stroke={isFive ? '#15803d' : '#1d4ed8'}
                          strokeWidth="2"
                          strokeLinejoin="round"
                        />
                        {/* Body */}
                        <rect
                          x={x}
                          y={houseY}
                          width={w}
                          height={houseH}
                          fill={isFive ? '#f0fdf4' : '#eff6ff'}
                          stroke={isFive ? '#15803d' : '#1d4ed8'}
                          strokeWidth="2"
                        />
                        {/* Number of people */}
                        <text
                          x={x + w / 2}
                          y={houseY + 28}
                          textAnchor="middle"
                          fontSize="20"
                          fontWeight="900"
                          fill={isFive ? '#14532d' : '#1e3a8a'}
                        >
                          {c}
                        </text>
                        {/* House index label */}
                        <text
                          x={x + w / 2}
                          y={houseY - 32}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="700"
                          fill="#64748b"
                        >
                          #{i + 1}
                        </text>
                      </g>
                    );
                  })}

                  {/* Total summary */}
                  <text x="320" y="155" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0f172a">
                    Total: 5 + 6 + 6 + 6 + 6 = 29 people
                  </text>
                </g>
              );
            })()}
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Εφόσον ζει <strong>τουλάχιστον 1 άτομο</strong> σε κάθε σπίτι και σε οποιαδήποτε δύο γειτονικά σπίτια ζουν <strong>το πολύ 6 άτομα</strong>, ο μεγαλύτερος αριθμός ατόμων που μπορεί να ζει σε ένα μόνο σπίτι είναι <strong>6 － 1 ＝ 5</strong>.</div>
          <div>2. Επομένως, το μέγιστο δυνατό σύνολο ατόμων στην οδό Παραίτησης προκύπτει όταν ζουν <strong>5 άτομα</strong> στο πρώτο σπίτι (στην άκρη του δρόμου) και <strong>6 άτομα</strong> σε καθένα από τα τέσσερα επόμενα ζευγάρια σπιτιών.</div>
          <div>3. Συνεπώς, ο μεγαλύτερος αριθμός ατόμων που θα μπορούσαν να ζουν στην οδό Παραίτησης είναι <strong>5 ＋ 6 ＋ 6 ＋ 6 ＋ 6 ＝</strong> <strong className="text-emerald-700">29</strong> (Επιλογή <strong>Δ</strong>).</div>
          <div className="text-xs text-slate-600">
            Σημείωση: Αυτό συμβαίνει όταν τα άτομα στα εννέα σπίτια είναι <strong>5, 1, 5, 1, 5, 1, 5, 1, 5</strong>.
          </div>

          <svg
            viewBox="0 0 640 165"
            className="w-full max-w-[680px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Εννέα σπίτια στη σειρά με άτομα 5, 1, 5, 1, 5, 1, 5, 1, 5 ομαδοποιημένα ως 5 + 6 + 6 + 6 + 6 = 29"
          >
            {(() => {
              const counts = [5, 1, 5, 1, 5, 1, 5, 1, 5];
              const w = 52;
              const gap = 14;
              const startX = 28;
              const houseY = 58;
              const houseH = 44;

              return (
                <g>
                  {/* Ομαδοποιήσεις κάτω: 5 | 1+5 | 1+5 | 1+5 | 1+5 */}
                  {/* 1ο σπίτι: 5 */}
                  <line x1={startX} y1={114} x2={startX + w} y2={114} stroke="#15803d" strokeWidth="2.5" />
                  <text x={startX + w / 2} y={131} textAnchor="middle" fontSize="13" fontWeight="900" fill="#15803d">5</text>

                  {/* Τέσσερα ζευγάρια (1 + 5 = 6) */}
                  {[1, 3, 5, 7].map((idx) => {
                    const xA = startX + idx * (w + gap);
                    const xB = startX + (idx + 1) * (w + gap) + w;
                    return (
                      <g key={`pair-${idx}`}>
                        <line x1={xA} y1={114} x2={xB} y2={114} stroke="#1d4ed8" strokeWidth="2.5" />
                        <line x1={xA} y1={108} x2={xA} y2={114} stroke="#1d4ed8" strokeWidth="2" />
                        <line x1={xB} y1={108} x2={xB} y2={114} stroke="#1d4ed8" strokeWidth="2" />
                        <text x={(xA + xB) / 2} y={131} textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#1d4ed8">
                          1 + 5 = 6
                        </text>
                      </g>
                    );
                  })}

                  {/* Εννέα σπίτια */}
                  {counts.map((c, i) => {
                    const x = startX + i * (w + gap);
                    const isFive = c === 5;
                    return (
                      <g key={`h-${i}`}>
                        {/* Σκεπή */}
                        <polygon
                          points={`${x - 4},${houseY} ${x + w / 2},${houseY - 26} ${x + w + 4},${houseY}`}
                          fill={isFive ? '#dcfce7' : '#dbeafe'}
                          stroke={isFive ? '#15803d' : '#1d4ed8'}
                          strokeWidth="2"
                          strokeLinejoin="round"
                        />
                        {/* Σώμα σπιτιού */}
                        <rect
                          x={x}
                          y={houseY}
                          width={w}
                          height={houseH}
                          fill={isFive ? '#f0fdf4' : '#eff6ff'}
                          stroke={isFive ? '#15803d' : '#1d4ed8'}
                          strokeWidth="2"
                        />
                        {/* Πλήθος ατόμων */}
                        <text
                          x={x + w / 2}
                          y={houseY + 28}
                          textAnchor="middle"
                          fontSize="20"
                          fontWeight="900"
                          fill={isFive ? '#14532d' : '#1e3a8a'}
                        >
                          {c}
                        </text>
                        {/* Αριθμός σπιτιού */}
                        <text
                          x={x + w / 2}
                          y={houseY - 32}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="700"
                          fill="#64748b"
                        >
                          #{i + 1}
                        </text>
                      </g>
                    );
                  })}

                  {/* Σύνολο */}
                  <text x="320" y="155" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0f172a">
                    Σύνολο: 5 + 6 + 6 + 6 + 6 = 29 άτομα
                  </text>
                </g>
              );
            })()}
          </svg>
        </div>
      )
    },

        // ΕΡΩΤΗΣΗ 12 -> Σωστή: E / 2
    {
      id: 12,
      officialNumber: 12,
      group: sec1,
      points: 5,
      hasSvg: 'q12',
      promptText: isEn
        ? 'The rectangle PQRS shown is divided into four smaller congruent rectangles. The length of PQ is 1 cm. What is the length, in cm, of RQ?'
        : 'Το ορθογώνιο PQRS που φαίνεται διαιρείται σε τέσσερα μικρότερα ίσα ορθογώνια. Το μήκος του PQ είναι 1 cm. Ποιο είναι το μήκος, σε cm, του RQ;',
      options: [
        { key: 'A', label: '4', raw: '4' },
        { key: 'B', label: isEn ? '3.5' : '3,5', raw: isEn ? '3.5' : '3,5' },
        { key: isEn ? 'C' : 'Γ', label: '3', raw: '3' },
        { key: isEn ? 'D' : 'Δ', label: isEn ? '2.5' : '2,5', raw: isEn ? '2.5' : '2,5' },
        { key: 'E', label: '2', raw: '2' }
      ],
      correctRaw: '2',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. From the diagram, you can see that <strong>twice the length of a shorter side</strong> of the smaller rectangles is the same as the length of <strong>PQ</strong> (<strong>1 cm</strong>).</div>
          <div>2. Since the two vertical rectangles on the left and right have their longer side along <strong>PQ</strong>, the <strong>longer side</strong> of each smaller rectangle is also equal to <strong>PQ ＝ 1 cm</strong>.</div>
          <div>3. The length of <strong>RQ</strong> is equal to the sum of the length of a longer side of the smaller rectangles (<strong>1 cm</strong>) and twice the length of a shorter side of the smaller rectangles (<strong>1 cm</strong>).</div>
          <div>4. Therefore, the length, in cm, of <strong>RQ</strong> is <strong>1 ＋ 1 ＝</strong> <strong className="text-emerald-700">2 cm</strong> (Choice <strong>E</strong>).</div>

          <svg
            viewBox="0 0 320 190"
            className="w-full max-w-[350px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Rectangle PQRS divided into four congruent rectangles showing PQ = 2a = 1 cm and RQ = a + b + a = 2 cm"
          >
            {/* Outer rectangle PQRS: x=56..236 (w=180), y=52..142 (h=90) */}
            <rect x="56" y="52" width="45" height="90" fill="#dbeafe" stroke="#0f172a" strokeWidth="2" />
            <rect x="191" y="52" width="45" height="90" fill="#dbeafe" stroke="#0f172a" strokeWidth="2" />
            <rect x="101" y="52" width="90" height="45" fill="#dcfce7" stroke="#0f172a" strokeWidth="2" />
            <rect x="101" y="97" width="90" height="45" fill="#dcfce7" stroke="#0f172a" strokeWidth="2" />

            {/* Top dimension brackets for RQ */}
            <line x1="56" y1="36" x2="101" y2="36" stroke="#1d4ed8" strokeWidth="2" />
            <text x="78.5" y="30" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1d4ed8">a</text>

            <line x1="101" y1="36" x2="191" y2="36" stroke="#15803d" strokeWidth="2" />
            <text x="146" y="30" textAnchor="middle" fontSize="11" fontWeight="900" fill="#15803d">b = 1 cm</text>

            <line x1="191" y1="36" x2="236" y2="36" stroke="#1d4ed8" strokeWidth="2" />
            <text x="213.5" y="30" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1d4ed8">a</text>

            {/* Right dimension for PQ = 2a = 1 cm */}
            <line x1="250" y1="52" x2="250" y2="142" stroke="#dc2626" strokeWidth="2" />
            <line x1="244" y1="52" x2="256" y2="52" stroke="#dc2626" strokeWidth="1.8" />
            <line x1="244" y1="97" x2="256" y2="97" stroke="#dc2626" strokeWidth="1.5" />
            <line x1="244" y1="142" x2="256" y2="142" stroke="#dc2626" strokeWidth="1.8" />
            <text x="262" y="77" fontSize="10.5" fontWeight="900" fill="#b91c1c">a</text>
            <text x="262" y="122" fontSize="10.5" fontWeight="900" fill="#b91c1c">a</text>
            <text x="278" y="100" fontSize="11" fontWeight="900" fill="#b91c1c">= 1 cm</text>

            {/* Vertices */}
            <text x="38" y="54" fontSize="13.5" fontStyle="italic" fontWeight="700" fill="#0f172a">R</text>
            <text x="241" y="48" fontSize="13.5" fontStyle="italic" fontWeight="700" fill="#0f172a">Q</text>
            <text x="38" y="150" fontSize="13.5" fontStyle="italic" fontWeight="700" fill="#0f172a">S</text>
            <text x="241" y="154" fontSize="13.5" fontStyle="italic" fontWeight="700" fill="#0f172a">P</text>

            {/* Summary bottom */}
            <text x="146" y="174" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#15803d">
              RQ = 2a + b = 1 + 1 = 2 cm
            </text>
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Από το διάγραμμα φαίνεται ότι το <strong>διπλάσιο της μικρής πλευράς</strong> των μικρών ορθογωνίων ισούται με το μήκος της πλευράς <strong>PQ</strong> (<strong>1 cm</strong>).</div>
          <div>2. Επειδή τα δύο κατακόρυφα ορθογώνια αριστερά και δεξιά έχουν τη μεγάλη τους πλευρά κατά μήκος της <strong>PQ</strong>, η <strong>μεγάλη πλευρά</strong> κάθε μικρού ορθογωνίου ισούται επίσης με <strong>PQ ＝ 1 cm</strong>.</div>
          <div>3. Το μήκος της <strong>RQ</strong> ισούται με το άθροισμα της μεγάλης πλευράς (<strong>1 cm</strong>) και του διπλάσιου της μικρής πλευράς (<strong>1 cm</strong>) των μικρών ορθογωνίων.</div>
          <div>4. Συνεπώς, το μήκος, σε cm, της <strong>RQ</strong> είναι <strong>1 ＋ 1 ＝</strong> <strong className="text-emerald-700">2 cm</strong> (Επιλογή <strong>Ε</strong>).</div>

          <svg
            viewBox="0 0 320 190"
            className="w-full max-w-[350px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Ορθογώνιο PQRS διαιρεμένο σε τέσσερα ίσα ορθογώνια με PQ = 2a = 1 cm και RQ = a + b + a = 2 cm"
          >
            {/* Εξωτερικό ορθογώνιο PQRS */}
            <rect x="56" y="52" width="45" height="90" fill="#dbeafe" stroke="#0f172a" strokeWidth="2" />
            <rect x="191" y="52" width="45" height="90" fill="#dbeafe" stroke="#0f172a" strokeWidth="2" />
            <rect x="101" y="52" width="90" height="45" fill="#dcfce7" stroke="#0f172a" strokeWidth="2" />
            <rect x="101" y="97" width="90" height="45" fill="#dcfce7" stroke="#0f172a" strokeWidth="2" />

            {/* Πάνω ενδείξεις για RQ */}
            <line x1="56" y1="36" x2="101" y2="36" stroke="#1d4ed8" strokeWidth="2" />
            <text x="78.5" y="30" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1d4ed8">a</text>

            <line x1="101" y1="36" x2="191" y2="36" stroke="#15803d" strokeWidth="2" />
            <text x="146" y="30" textAnchor="middle" fontSize="11" fontWeight="900" fill="#15803d">b = 1 cm</text>

            <line x1="191" y1="36" x2="236" y2="36" stroke="#1d4ed8" strokeWidth="2" />
            <text x="213.5" y="30" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1d4ed8">a</text>

            {/* Δεξιά ενδείξεις για PQ = 2a = 1 cm */}
            <line x1="250" y1="52" x2="250" y2="142" stroke="#dc2626" strokeWidth="2" />
            <line x1="244" y1="52" x2="256" y2="52" stroke="#dc2626" strokeWidth="1.8" />
            <line x1="244" y1="97" x2="256" y2="97" stroke="#dc2626" strokeWidth="1.5" />
            <line x1="244" y1="142" x2="256" y2="142" stroke="#dc2626" strokeWidth="1.8" />
            <text x="262" y="77" fontSize="10.5" fontWeight="900" fill="#b91c1c">a</text>
            <text x="262" y="122" fontSize="10.5" fontWeight="900" fill="#b91c1c">a</text>
            <text x="278" y="100" fontSize="11" fontWeight="900" fill="#b91c1c">= 1 cm</text>

            {/* Κορυφές */}
            <text x="38" y="54" fontSize="13.5" fontStyle="italic" fontWeight="700" fill="#0f172a">R</text>
            <text x="241" y="48" fontSize="13.5" fontStyle="italic" fontWeight="700" fill="#0f172a">Q</text>
            <text x="38" y="150" fontSize="13.5" fontStyle="italic" fontWeight="700" fill="#0f172a">S</text>
            <text x="241" y="154" fontSize="13.5" fontStyle="italic" fontWeight="700" fill="#0f172a">P</text>

            {/* Σύνοψη */}
            <text x="146" y="174" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#15803d">
              RQ = 2a + b = 1 + 1 = 2 cm
            </text>
          </svg>
        </div>
      )
    },

        // ΕΡΩΤΗΣΗ 13 -> Σωστή: E / 50
    {
      id: 13,
      officialNumber: 13,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Diego noticed that 20% of 30% of a number was 3 less than 30% of 40% of the same number. What was this number?'
        : 'Ο Ντιέγκο παρατήρησε ότι το 20% του 30% ενός αριθμού ήταν κατά 3 μικρότερο από το 30% του 40% του ίδιου αριθμού. Ποιος ήταν αυτός ο αριθμός;',
      options: [
        { key: 'A', label: '30', raw: '30' },
        { key: 'B', label: '35', raw: '35' },
        { key: isEn ? 'C' : 'Γ', label: '40', raw: '40' },
        { key: isEn ? 'D' : 'Δ', label: '45', raw: '45' },
        { key: 'E', label: '50', raw: '50' }
      ],
      correctRaw: '50',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Let the number be <strong>N</strong>. Since <strong>20%</strong>, <strong>30%</strong>, and <strong>40%</strong> have equivalent decimals <strong>0.2</strong>, <strong>0.3</strong>, and <strong>0.4</strong> respectively, we translate the statement into an equation:</div>
          <div>
            <strong>0.2 × 0.3 × N ＝ 0.3 × 0.4 × N － 3</strong>
          </div>
          <div>2. Multiplying the decimals gives:</div>
          <div>
            <strong>0.06 × N ＝ 0.12 × N － 3</strong>
          </div>
          <div>3. Rearranging to isolate the difference between the two parts gives:</div>
          <div>
            <strong>0.12 × N － 0.06 × N ＝ 3 ⇒ 0.06 × N ＝ 3</strong>
          </div>
          <div>4. Therefore, the value of <strong>N</strong> is <strong>3 ÷ 0.06 ＝ 300 ÷ 6 ＝</strong> <strong className="text-emerald-700">50</strong> (Choice <strong>E</strong>).</div>

          <svg
            viewBox="0 0 420 150"
            className="w-full max-w-[460px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Bar model comparing 12% of N and 6% of N, showing the difference 6% of N equals 3"
          >
            {/* Bar 1: 30% of 40% = 12% of N */}
            <text x="16" y="34" fontSize="11.5" fontWeight="900" fill="#1e3a8a">
              30% of 40% = 0.12 × N (12%)
            </text>
            <rect x="16" y="42" width="180" height="28" rx="4" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.8" />
            <rect x="196" y="42" width="180" height="28" rx="4" fill="#dcfce7" stroke="#15803d" strokeWidth="2" />
            <text x="106" y="60" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1e40af">0.06 × N (6%)</text>
            <text x="286" y="60" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#166534">0.06 × N = 3</text>

            {/* Bar 2: 20% of 30% = 6% of N */}
            <text x="16" y="96" fontSize="11.5" fontWeight="900" fill="#1e3a8a">
              20% of 30% = 0.06 × N (6%)
            </text>
            <rect x="16" y="104" width="180" height="28" rx="4" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.8" />
            <text x="106" y="122" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1e40af">0.06 × N (6%)</text>

            {/* Dashed difference bracket */}
            <line x1="196" y1="104" x2="376" y2="104" stroke="#15803d" strokeWidth="1.5" strokeDasharray="4 3" />
            <line x1="196" y1="132" x2="376" y2="132" stroke="#15803d" strokeWidth="1.5" strokeDasharray="4 3" />
            <line x1="376" y1="70" x2="376" y2="132" stroke="#15803d" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="286" y="122" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#15803d">
              Difference = 3
            </text>
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Έστω <strong>Ν</strong> ο άγνωστος αριθμός. Επειδή τα ποσοστά <strong>20%</strong>, <strong>30%</strong> και <strong>40%</strong> ισούνται με τους δεκαδικούς <strong>0,2</strong>, <strong>0,3</strong> και <strong>0,4</strong> αντίστοιχα, η εκφώνηση μεταφράζεται στην εξίσωση:</div>
          <div>
            <strong>0,2 × 0,3 × Ν ＝ 0,3 × 0,4 × Ν － 3</strong>
          </div>
          <div>2. Κάνοντας τους πολλαπλασιασμούς των δεκαδικών παίρνουμε:</div>
          <div>
            <strong>0,06 × Ν ＝ 0,12 × Ν － 3</strong>
          </div>
          <div>3. Συνεπώς, η διαφορά των δύο μερών ισούται με 3:</div>
          <div>
            <strong>0,12 × Ν － 0,06 × Ν ＝ 3 ⇒ 0,06 × Ν ＝ 3</strong>
          </div>
          <div>4. Άρα, η τιμή του <strong>Ν</strong> είναι <strong>3 ÷ 0,06 ＝ 300 ÷ 6 ＝</strong> <strong className="text-emerald-700">50</strong> (Επιλογή <strong>Ε</strong>).</div>

          <svg
            viewBox="0 0 420 150"
            className="w-full max-w-[460px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Ραβδόγραμμα σύγκρισης του 12% του Ν και του 6% του Ν, όπου η διαφορά 6% του Ν ισούται με 3"
          >
            {/* Ράβδος 1: 30% του 40% = 12% του Ν */}
            <text x="16" y="34" fontSize="11.5" fontWeight="900" fill="#1e3a8a">
              30% του 40% = 0,12 × Ν (12%)
            </text>
            <rect x="16" y="42" width="180" height="28" rx="4" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.8" />
            <rect x="196" y="42" width="180" height="28" rx="4" fill="#dcfce7" stroke="#15803d" strokeWidth="2" />
            <text x="106" y="60" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1e40af">0,06 × Ν (6%)</text>
            <text x="286" y="60" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#166534">0,06 × Ν = 3</text>

            {/* Ράβδος 2: 20% του 30% = 6% του Ν */}
            <text x="16" y="96" fontSize="11.5" fontWeight="900" fill="#1e3a8a">
              20% του 30% = 0,06 × Ν (6%)
            </text>
            <rect x="16" y="104" width="180" height="28" rx="4" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.8" />
            <text x="106" y="122" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1e40af">0,06 × Ν (6%)</text>

            {/* Διαφορά (διακεκομμένο πλαίσιο) */}
            <line x1="196" y1="104" x2="376" y2="104" stroke="#15803d" strokeWidth="1.5" strokeDasharray="4 3" />
            <line x1="196" y1="132" x2="376" y2="132" stroke="#15803d" strokeWidth="1.5" strokeDasharray="4 3" />
            <line x1="376" y1="70" x2="376" y2="132" stroke="#15803d" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="286" y="122" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#15803d">
              Διαφορά = 3
            </text>
          </svg>
        </div>
      )
    },

        // ΕΡΩΤΗΣΗ 14 -> Σωστή: E / 26 cm
    {
      id: 14,
      officialNumber: 14,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'The area of a rectangle is 12 cm². The lengths of its sides, measured in cm, are integers. Which of the following could be the perimeter of the rectangle?'
        : 'Το εμβαδόν ενός ορθογωνίου είναι 12 cm². Τα μήκη των πλευρών του, μετρημένα σε cm, είναι ακέραιοι αριθμοί. Ποια από τις παρακάτω τιμές θα μπορούσε να είναι η περίμετρος του ορθογωνίου;',
      options: [
        { key: 'A', label: '18 cm', raw: '18 cm' },
        { key: 'B', label: '20 cm', raw: '20 cm' },
        { key: isEn ? 'C' : 'Γ', label: '22 cm', raw: '22 cm' },
        { key: isEn ? 'D' : 'Δ', label: '24 cm', raw: '24 cm' },
        { key: 'E', label: '26 cm', raw: '26 cm' }
      ],
      correctRaw: '26 cm',
      explain: isEn ? (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. The area of a rectangle is given by <strong>Area ＝ length × width ＝ 12 cm²</strong>.</div>
          <div>2. Since both side-lengths (in cm) are <strong>positive integers</strong>, we list all pairs of whole numbers whose product is 12, and calculate the perimeter <strong>P ＝ 2 × (length ＋ width)</strong> for each case:
            <br />• <strong>Case 1 (1 cm × 12 cm):</strong> P ＝ 2 × (1 ＋ 12) ＝ 2 × 13 ＝ <strong className="text-emerald-700">26 cm</strong>
            <br />• <strong>Case 2 (2 cm × 6 cm):</strong> P ＝ 2 × (2 ＋ 6) ＝ 2 × 8 ＝ <strong>16 cm</strong>
            <br />• <strong>Case 3 (3 cm × 4 cm):</strong> P ＝ 2 × (3 ＋ 4) ＝ 2 × 7 ＝ <strong>14 cm</strong>
          </div>
          <div>3. Comparing the possible perimeters (14 cm, 16 cm, 26 cm) with the given options, the only value that appears is <strong className="text-emerald-700">26 cm</strong> (Choice <strong>E</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Το εμβαδόν ενός ορθογωνίου δίνεται από τον τύπο <strong>Εμβαδόν ＝ μήκος × πλάτος ＝ 12 cm²</strong>.</div>
          <div>2. Επειδή τα μήκη των πλευρών (σε cm) είναι <strong>θετικοί ακέραιοι αριθμοί</strong>, βρίσκουμε όλα τα ζεύγη ακεραίων με γινόμενο 12 και υπολογίζουμε αναλυτικά την περίμετρο <strong>Π ＝ 2 × (μήκος ＋ πλάτος)</strong> για κάθε συνδυασμό:
            <br />• <strong>1ος συνδυασμός (1 cm × 12 cm):</strong> Π ＝ 2 × (1 ＋ 12) ＝ 2 × 13 ＝ <strong className="text-emerald-700">26 cm</strong>
            <br />• <strong>2ος συνδυασμός (2 cm × 6 cm):</strong> Π ＝ 2 × (2 ＋ 6) ＝ 2 × 8 ＝ <strong>16 cm</strong>
            <br />• <strong>3ος συνδυασμός (3 cm × 4 cm):</strong> Π ＝ 2 × (3 ＋ 4) ＝ 2 × 7 ＝ <strong>14 cm</strong>
          </div>
          <div>3. Από τις τρεις δυνατές τιμές περιμέτρου (14 cm, 16 cm, 26 cm), η μόνη που υπάρχει στις επιλογές είναι τα <strong className="text-emerald-700">26 cm</strong> (Επιλογή <strong>Ε</strong>).</div>
        </div>
      )
    },

        // ΕΡΩΤΗΣΗ 15 -> Σωστή: C / μόνο κόκκινο
    {
      id: 15,
      officialNumber: 15,
      group: sec1,
      points: 5,
      hasSvg: 'q15',
      promptText: isEn
        ? 'Mabel wants to colour each of the nine line segments shown red, blue or green. The sides of each triangle must be coloured with three different colours. She has already coloured three of the segments, as shown. What colour can the line segment labelled x be?'
        : 'Η Μέιμπελ θέλει να χρωματίσει καθένα από τα εννέα ευθύγραμμα τμήματα που φαίνονται στο διάγραμμα κόκκινο, μπλε ή πράσινο. Οι πλευρές κάθε τριγώνου πρέπει να χρωματιστούν με τρία διαφορετικά χρώματα. Έχει ήδη χρωματίσει τρία από τα τμήματα, όπως φαίνεται. Τι χρώμα μπορεί να βαφτεί το ευθύγραμμο τμήμα που σημειώνεται με x;',
      options: isEn
        ? [
            { key: 'A', label: 'blue only', raw: 'blue only' },
            { key: 'B', label: 'green only', raw: 'green only' },
            { key: 'C', label: 'red only', raw: 'red only' },
            { key: 'D', label: 'any of red, blue or green', raw: 'any of red, blue or green' },
            { key: 'E', label: 'such a colouring is impossible', raw: 'such a colouring is impossible' }
          ]
        : [
            { key: 'A', label: 'μόνο μπλε', raw: 'μόνο μπλε' },
            { key: 'B', label: 'μόνο πράσινο', raw: 'μόνο πράσινο' },
            { key: 'Γ', label: 'μόνο κόκκινο', raw: 'μόνο κόκκινο' },
            { key: 'Δ', label: 'οποιοδήποτε από κόκκινο, μπλε ή πράσινο', raw: 'οποιοδήποτε από κόκκινο, μπλε ή πράσινο' },
            { key: 'E', label: 'ένας τέτοιος χρωματισμός δεν είναι δυνατός', raw: 'ένας τέτοιος χρωματισμός δεν είναι δυνατός' }
          ],
      correctRaw: isEn ? 'red only' : 'μόνο κόκκινο',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Label the six line segments whose colours are not yet known <strong>p, q, x, r, s</strong> and <strong>t</strong>, as shown in the diagram.</div>
          <div>2. Since the segment labelled <strong>s</strong> is in a triangle with a <strong className="text-red-700">red</strong> side and in a triangle with a <strong className="text-blue-700">blue</strong> side, it must be coloured <strong className="text-emerald-700">green</strong>.</div>
          <div>3. Therefore, the segment labelled <strong>r</strong> must be coloured <strong className="text-blue-700">blue</strong>.</div>
          <div>4. Now consider the segment labelled <strong>q</strong>. This is in a triangle with a side coloured <strong className="text-red-700">red</strong> and in a triangle with a side coloured <strong className="text-blue-700">blue</strong>, so it must be coloured <strong className="text-emerald-700">green</strong>.</div>
          <div>5. Therefore, the segment labelled <strong>x</strong> is in a triangle with a side coloured <strong className="text-emerald-700">green</strong> and a side coloured <strong className="text-blue-700">blue</strong>, so it can <strong className="text-emerald-700">only be coloured red</strong> (Choice <strong>C</strong>).</div>
          <div className="text-xs text-slate-600">
            (For completeness, note that the segment labelled <strong>p</strong> can only be coloured <strong className="text-blue-700">blue</strong> and the segment labelled <strong>t</strong> can only be coloured <strong className="text-red-700">red</strong>.)
          </div>

          <svg
            viewBox="0 0 300 135"
            className="w-full max-w-[360px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-serif"
            role="img"
            aria-label="Solved colouring of the nine line segments labelled p, q, r, s, t, x"
          >
            {/* p (blue) */}
            <line x1="30" y1="90" x2="72" y2="30" stroke="#2563eb" strokeWidth="4.8" strokeLinecap="round" />
            {/* q (green) */}
            <line x1="72" y1="30" x2="114" y2="90" stroke="#16a34a" strokeWidth="4.8" strokeLinecap="round" />
            {/* r (blue) */}
            <line x1="114" y1="90" x2="156" y2="30" stroke="#2563eb" strokeWidth="4.8" strokeLinecap="round" />
            {/* s (green) */}
            <line x1="156" y1="30" x2="198" y2="90" stroke="#16a34a" strokeWidth="4.8" strokeLinecap="round" />
            {/* t (red) */}
            <line x1="198" y1="90" x2="240" y2="30" stroke="#dc2626" strokeWidth="4.8" strokeLinecap="round" />

            {/* Top left: x (red) */}
            <line x1="72" y1="30" x2="156" y2="30" stroke="#dc2626" strokeWidth="4.8" strokeLinecap="round" />
            {/* Top right: given blue */}
            <line x1="156" y1="30" x2="240" y2="30" stroke="#2563eb" strokeWidth="4.8" strokeLinecap="round" />

            {/* Bottom left: given red */}
            <line x1="30" y1="90" x2="114" y2="90" stroke="#dc2626" strokeWidth="4.8" strokeLinecap="round" />
            {/* Bottom right: given red */}
            <line x1="114" y1="90" x2="198" y2="90" stroke="#dc2626" strokeWidth="4.8" strokeLinecap="round" />

            {/* Segment labels */}
            <text x="36" y="58" textAnchor="middle" fontSize="14.5" fontStyle="italic" fontWeight="700" fill="#1d4ed8">p</text>
            <text x="80" y="64" textAnchor="middle" fontSize="14.5" fontStyle="italic" fontWeight="700" fill="#15803d">q</text>
            <text x="122" y="64" textAnchor="middle" fontSize="14.5" fontStyle="italic" fontWeight="700" fill="#1d4ed8">r</text>
            <text x="164" y="64" textAnchor="middle" fontSize="14.5" fontStyle="italic" fontWeight="700" fill="#15803d">s</text>
            <text x="206" y="64" textAnchor="middle" fontSize="14.5" fontStyle="italic" fontWeight="700" fill="#b91c1c">t</text>

            <text x="114" y="20" textAnchor="middle" fontSize="15" fontStyle="italic" fontWeight="700" fill="#b91c1c">x (red)</text>
            <text x="198" y="20" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1d4ed8">blue</text>
            <text x="72" y="112" textAnchor="middle" fontSize="13" fontWeight="700" fill="#b91c1c">red</text>
            <text x="156" y="112" textAnchor="middle" fontSize="13" fontWeight="700" fill="#b91c1c">red</text>
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Ονομάζουμε τα έξι ευθύγραμμα τμήματα των οποίων τα χρώματα δεν γνωρίζουμε ακόμη <strong>p, q, x, r, s</strong> και <strong>t</strong>, όπως φαίνεται στο σχήμα.</div>
          <div>2. Επειδή το τμήμα <strong>s</strong> ανήκει σε ένα τρίγωνο με <strong className="text-red-700">κόκκινη</strong> πλευρά και σε ένα τρίγωνο με <strong className="text-blue-700">μπλε</strong> πλευρά, πρέπει να βαφτεί <strong className="text-emerald-700">πράσινο</strong>.</div>
          <div>3. Συνεπώς, το τμήμα <strong>r</strong> πρέπει να βαφτεί <strong className="text-blue-700">μπλε</strong>.</div>
          <div>4. Τώρα εξετάζουμε το τμήμα <strong>q</strong>: ανήκει σε ένα τρίγωνο με <strong className="text-red-700">κόκκινη</strong> πλευρά και σε ένα τρίγωνο με <strong className="text-blue-700">μπλε</strong> πλευρά, άρα πρέπει να βαφτεί <strong className="text-emerald-700">πράσινο</strong>.</div>
          <div>5. Επομένως, το τμήμα <strong>x</strong> ανήκει σε τρίγωνο με <strong className="text-emerald-700">πράσινη</strong> και <strong className="text-blue-700">μπλε</strong> πλευρά, οπότε μπορεί να βαφτεί <strong className="text-emerald-700">μόνο κόκκινο</strong> (Επιλογή <strong>Γ</strong>).</div>
          <div className="text-xs text-slate-600">
            (Για πληρότητα, σημειώνουμε ότι το τμήμα <strong>p</strong> μπορεί να βαφτεί μόνο <strong className="text-blue-700">μπλε</strong> και το τμήμα <strong>t</strong> μόνο <strong className="text-red-700">κόκκινο</strong>.)
          </div>

          <svg
            viewBox="0 0 300 135"
            className="w-full max-w-[360px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-serif"
            role="img"
            aria-label="Τελικός χρωματισμός των εννέα ευθύγραμμων τμημάτων με ετικέτες p, q, r, s, t, x"
          >
            {/* p (μπλε) */}
            <line x1="30" y1="90" x2="72" y2="30" stroke="#2563eb" strokeWidth="4.8" strokeLinecap="round" />
            {/* q (πράσινο) */}
            <line x1="72" y1="30" x2="114" y2="90" stroke="#16a34a" strokeWidth="4.8" strokeLinecap="round" />
            {/* r (μπλε) */}
            <line x1="114" y1="90" x2="156" y2="30" stroke="#2563eb" strokeWidth="4.8" strokeLinecap="round" />
            {/* s (πράσινο) */}
            <line x1="156" y1="30" x2="198" y2="90" stroke="#16a34a" strokeWidth="4.8" strokeLinecap="round" />
            {/* t (κόκκινο) */}
            <line x1="198" y1="90" x2="240" y2="30" stroke="#dc2626" strokeWidth="4.8" strokeLinecap="round" />

            {/* Πάνω αριστερά: x (κόκκινο) */}
            <line x1="72" y1="30" x2="156" y2="30" stroke="#dc2626" strokeWidth="4.8" strokeLinecap="round" />
            {/* Πάνω δεξιά: δοσμένο μπλε */}
            <line x1="156" y1="30" x2="240" y2="30" stroke="#2563eb" strokeWidth="4.8" strokeLinecap="round" />

            {/* Κάτω αριστερά: δοσμένο κόκκινο */}
            <line x1="30" y1="90" x2="114" y2="90" stroke="#dc2626" strokeWidth="4.8" strokeLinecap="round" />
            {/* Κάτω δεξιά: δοσμένο κόκκινο */}
            <line x1="114" y1="90" x2="198" y2="90" stroke="#dc2626" strokeWidth="4.8" strokeLinecap="round" />

            {/* Ετικέτες τμημάτων */}
            <text x="36" y="58" textAnchor="middle" fontSize="14.5" fontStyle="italic" fontWeight="700" fill="#1d4ed8">p</text>
            <text x="80" y="64" textAnchor="middle" fontSize="14.5" fontStyle="italic" fontWeight="700" fill="#15803d">q</text>
            <text x="122" y="64" textAnchor="middle" fontSize="14.5" fontStyle="italic" fontWeight="700" fill="#1d4ed8">r</text>
            <text x="164" y="64" textAnchor="middle" fontSize="14.5" fontStyle="italic" fontWeight="700" fill="#15803d">s</text>
            <text x="206" y="64" textAnchor="middle" fontSize="14.5" fontStyle="italic" fontWeight="700" fill="#b91c1c">t</text>

            <text x="114" y="20" textAnchor="middle" fontSize="15" fontStyle="italic" fontWeight="700" fill="#b91c1c">x (κόκκινο)</text>
            <text x="198" y="20" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1d4ed8">μπλε</text>
            <text x="72" y="112" textAnchor="middle" fontSize="13" fontWeight="700" fill="#b91c1c">κόκκινο</text>
            <text x="156" y="112" textAnchor="middle" fontSize="13" fontWeight="700" fill="#b91c1c">κόκκινο</text>
          </svg>
        </div>
      )
    },

    {
      id: 16,
      officialNumber: 16,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'A bag contains 3 green apples, 5 yellow apples, 7 green pears and 2 yellow pears. George takes fruit out at random, one at a time. How many fruits must he take out to be sure that he has at least one apple and one pear of the same colour?'
        : 'Μια σακούλα περιέχει 3 πράσινα μήλα, 5 κίτρινα μήλα, 7 πράσινα αχλάδια και 2 κίτρινα αχλάδια. Ο Τζορτζ βγάζει φρούτα στην τύχη, ένα-ένα κάθε φορά. Πόσα φρούτα πρέπει να βγάλει για να είναι σίγουρος ότι έχει τουλάχιστον ένα μήλο και ένα αχλάδι του ίδιου χρώματος;',
      options: [
        { key: 'A', label: '9', raw: '9' },
        { key: 'B', label: '10', raw: '10' },
        { key: isEn ? 'C' : 'Γ', label: '11', raw: '11' },
        { key: isEn ? 'D' : 'Δ', label: '12', raw: '12' },
        { key: 'E', label: '13', raw: '13' }
      ],
      correctRaw: '13',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Worst case without a same-colour pair: all 7 green pears ＋ all 5 yellow apples ＝ 12 fruits.</div>
          <div>2. The next fruit guarantees a match ⇒ 12 ＋ 1 ＝ <strong className="text-emerald-700">13</strong> (Choice <strong>E</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Χειρότερη περίπτωση: όλα τα 7 πράσινα αχλάδια ＋ όλα τα 5 κίτρινα μήλα ＝ 12 φρούτα.</div>
          <div>2. Το επόμενο φρούτο εξασφαλίζει ζευγάρι ίδιου χρώματος ⇒ <strong className="text-emerald-700">13</strong> (Επιλογή <strong>Ε</strong>).</div>
        </div>
      )
    },
        // ΕΡΩΤΗΣΗ 17 -> Σωστή: B / 16
    {
      id: 17,
      officialNumber: 17,
      group: sec2,
      points: 6,
      hasSvg: 'q17',
      promptText: isEn
        ? 'In the addition shown, the same letters represent the same digits and different letters represent different digits. What is the value of X + Y + Z?'
        : 'Στο άθροισμα που φαίνεται, ίδια γράμματα παριστάνουν ίδια ψηφία και διαφορετικά γράμματα παριστάνουν διαφορετικά ψηφία. Ποια είναι η τιμή του X + Y + Z;',
      options: [
        { key: 'A', label: '15', raw: '15' },
        { key: 'B', label: '16', raw: '16' },
        { key: isEn ? 'C' : 'Γ', label: '17', raw: '17' },
        { key: isEn ? 'D' : 'Δ', label: '18', raw: '18' },
        { key: 'E', label: '19', raw: '19' }
      ],
      correctRaw: '16',
      explain: isEn ? (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Since <strong>X ≤ 9</strong> and <strong>YY ≤ 99</strong>, the sum satisfies <strong>ZZZ ＝ X ＋ X ＋ YY ≤ 9 ＋ 9 ＋ 99 ＝ 117</strong>.</div>
          <div>2. Since <strong>ZZZ</strong> is a three-digit number with identical digits and is at most 117, the only possible value for <strong>Z</strong> is <strong>1</strong>, so <strong>ZZZ ＝ 111</strong>.</div>
          <div>3. Now note that the largest sum that can be obtained if <strong>Y ＜ 9</strong> is <strong>88 ＋ 9 ＋ 9 ＝ 106</strong>, which is less than 111.</div>
          <div>4. Hence, we must have <strong>Y ＝ 9</strong>, so the two-digit number is <strong>YY ＝ 99</strong>.</div>
          <div>5. Therefore, <strong>X ＋ X ＝ 111 － 99 ＝ 12</strong>, which gives <strong>X ＝ 6</strong>.</div>
          <div>6. Thus, the value of <strong>X ＋ Y ＋ Z</strong> is <strong>6 ＋ 9 ＋ 1 ＝</strong> <strong className="text-emerald-700">16</strong> (Choice <strong>B</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Επειδή <strong>X ≤ 9</strong> και <strong>YY ≤ 99</strong>, το άθροισμα ικανοποιεί τη σχέση <strong>ZZZ ＝ X ＋ X ＋ YY ≤ 9 ＋ 9 ＋ 99 ＝ 117</strong>.</div>
          <div>2. Καθώς το <strong>ZZZ</strong> είναι τριψήφιος αριθμός με ίδια ψηφία και είναι το πολύ 117, η μόνη δυνατή τιμή του <strong>Z</strong> είναι το <strong>1</strong>, άρα <strong>ZZZ ＝ 111</strong>.</div>
          <div>3. Παρατηρούμε ότι το μεγαλύτερο δυνατό άθροισμα αν <strong>Y ＜ 9</strong> είναι <strong>88 ＋ 9 ＋ 9 ＝ 106</strong>, το οποίο είναι μικρότερο από το 111.</div>
          <div>4. Συνεπώς, πρέπει αναγκαστικά <strong>Y ＝ 9</strong>, οπότε ο διψήφιος αριθμός είναι <strong>YY ＝ 99</strong>.</div>
          <div>5. Επομένως, <strong>X ＋ X ＝ 111 － 99 ＝ 12</strong>, άρα <strong>X ＝ 6</strong>.</div>
          <div>6. Άρα, η τιμή του <strong>X ＋ Y ＋ Z</strong> είναι <strong>6 ＋ 9 ＋ 1 ＝</strong> <strong className="text-emerald-700">16</strong> (Επιλογή <strong>Β</strong>).</div>
        </div>
      )
    },

        // ΕΡΩΤΗΣΗ 18 -> Σωστή: C / 67
    {
      id: 18,
      officialNumber: 18,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'The number 100 is multiplied by either 2 or 3. Either 1 or 2 is then added to the result. Finally, the new result is divided by either 3 or 4. The final answer is an integer. What is this integer?'
        : 'Ο αριθμός 100 πολλαπλασιάζεται είτε με το 2 είτε με το 3. Στο αποτέλεσμα στη συνέχεια προστίθεται είτε 1 είτε 2. Τέλος, το νέο αποτέλεσμα διαιρείται είτε με το 3 είτε με το 4. Το τελικό αποτέλεσμα είναι ένας ακέραιος αριθμός. Ποιος είναι αυτός ο ακέραιος;',
      options: isEn
        ? [
            { key: 'A', label: '50', raw: '50' },
            { key: 'B', label: '51', raw: '51' },
            { key: 'C', label: '67', raw: '67' },
            { key: 'D', label: '68', raw: '68' },
            { key: 'E', label: 'More than one final answer is possible', raw: 'More than one final answer is possible' }
          ]
        : [
            { key: 'A', label: '50', raw: '50' },
            { key: 'B', label: '51', raw: '51' },
            { key: 'Γ', label: '67', raw: '67' },
            { key: 'Δ', label: '68', raw: '68' },
            { key: 'E', label: 'Είναι δυνατές περισσότερες από μία τελικές απαντήσεις', raw: 'Είναι δυνατές περισσότερες από μία τελικές απαντήσεις' }
          ],
      correctRaw: '67',
      explain: isEn ? (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Consider the possible outcomes from each step of the process.</div>
          <div>2. Starting with <strong>100</strong>, the result of the first step (multiplying by 2 or 3) is <strong>200</strong> or <strong>300</strong>.</div>
          <div>3. Then, the result of the second step (adding 1 or 2) is either <strong>201</strong>, <strong>202</strong>, <strong>301</strong>, or <strong>302</strong>.</div>
          <div>4. We are told that the third step involves dividing by <strong>3</strong> or <strong>4</strong> and that the final result is an <strong>integer</strong>. However, none of the possible values (201, 202, 301, 302) are divisible by 4, and only <strong>201</strong> is divisible by 3 (since 2 ＋ 0 ＋ 1 ＝ 3).</div>
          <div>5. Therefore, the final result is <strong>201 ÷ 3 ＝</strong> <strong className="text-emerald-700">67</strong> (Choice <strong>C</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Εξετάζουμε τα πιθανά αποτελέσματα σε κάθε βήμα της διαδικασίας.</div>
          <div>2. Ξεκινώντας από το <strong>100</strong>, το αποτέλεσμα του πρώτου βήματος (πολλαπλασιασμός με το 2 ή το 3) είναι <strong>200</strong> ή <strong>300</strong>.</div>
          <div>3. Στη συνέχεια, το αποτέλεσμα του δεύτερου βήματος (πρόσθεση του 1 ή του 2) είναι ένα από τα <strong>201</strong>, <strong>202</strong>, <strong>301</strong> ή <strong>302</strong>.</div>
          <div>4. Γνωρίζουμε ότι το τρίτο βήμα περιλαμβάνει διαίρεση με το <strong>3</strong> ή το <strong>4</strong> και ότι το τελικό αποτέλεσμα είναι <strong>ακέραιος</strong>. Όμως κανένας από τους αριθμούς (201, 202, 301, 302) δεν διαιρείται ακριβώς με το 4, και μόνο το <strong>201</strong> διαιρείται ακριβώς με το 3 (αφού 2 ＋ 0 ＋ 1 ＝ 3).</div>
          <div>5. Συνεπώς, το τελικό αποτέλεσμα είναι <strong>201 ÷ 3 ＝</strong> <strong className="text-emerald-700">67</strong> (Επιλογή <strong>Γ</strong>).</div>
        </div>
      )
    },

        // ΕΡΩΤΗΣΗ 19 -> Σωστή: B / 61
    {
      id: 19,
      officialNumber: 19,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'In the four-digit number ‘PQRS’, the digits P, Q, R and S are all non-zero and are in increasing order from left to right. What is the largest possible difference ‘QS’ − ‘PR’ between the two two-digit numbers ‘QS’ and ‘PR’?'
        : 'Στον τετραψήφιο αριθμό «PQRS», τα ψηφία P, Q, R και S είναι όλα μη μηδενικά και βρίσκονται σε αύξουσα σειρά από αριστερά προς τα δεξιά. Ποια είναι η μεγαλύτερη δυνατή διαφορά «QS» − «PR» μεταξύ των δύο διψήφιων αριθμών «QS» και «PR»;',
      options: [
        { key: 'A', label: '86', raw: '86' },
        { key: 'B', label: '61', raw: '61' },
        { key: isEn ? 'C' : 'Γ', label: '56', raw: '56' },
        { key: isEn ? 'D' : 'Δ', label: '50', raw: '50' },
        { key: 'E', label: '16', raw: '16' }
      ],
      correctRaw: '61',
      explain: isEn ? (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. The digits are non-zero and strictly increasing, so <strong>1 ≤ P ＜ Q ＜ R ＜ S ≤ 9</strong>.</div>
          <div>2. To make the difference <strong>‘QS’ － ‘PR’</strong> as large as possible, we want <strong>‘QS’</strong> to be as large as possible and <strong>‘PR’</strong> to be as small as possible.</div>
          <div>3. The largest possible value of <strong>‘QS’</strong> occurs when <strong>Q ＝ 7</strong>, which forces <strong>R ＝ 8</strong> and <strong>S ＝ 9</strong> (giving <strong>‘QS’ ＝ 79</strong>).</div>
          <div>4. To make <strong>‘PR’</strong> as small as possible with R ＝ 8, we pick the smallest allowed non-zero digit <strong>P ＝ 1</strong> (giving <strong>‘PR’ ＝ 18</strong>). This yields:
            <br /><strong>‘QS’ － ‘PR’ ＝ 79 － 18 ＝</strong> <strong className="text-emerald-700">61</strong>
          </div>
          <div>5. <strong>Check if Q ＜ 7:</strong> If Q ≤ 6, then <strong>‘QS’ ≤ 69 ＜ 70</strong>. Meanwhile, since P ≥ 1 and R ＞ Q ≥ 2, we have R ≥ 3, so <strong>‘PR’ ≥ 13</strong>. Hence:
            <br /><strong>‘QS’ － ‘PR’ ＜ 70 － 13 ＝ 57</strong> (always smaller than 61).
          </div>
          <div>6. Therefore, the largest possible value of <strong>‘QS’ － ‘PR’</strong> is <strong className="text-emerald-700">61</strong> (Choice <strong>B</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Τα ψηφία είναι μη μηδενικά και σε αυστηρά αύξουσα σειρά, άρα <strong>1 ≤ P ＜ Q ＜ R ＜ S ≤ 9</strong>.</div>
          <div>2. Για να γίνει η διαφορά <strong>«QS» － «PR»</strong> όσο το δυνατόν μεγαλύτερη, θέλουμε το <strong>«QS»</strong> να είναι όσο πιο <strong>μεγάλο</strong> γίνεται και το <strong>«PR»</strong> όσο πιο <strong>μικρό</strong> γίνεται.</div>
          <div>3. Η μεγαλύτερη δυνατή τιμή του <strong>«QS»</strong> προκύπτει όταν <strong>Q ＝ 7</strong>, κάτι που μας υποχρεώνει να έχουμε <strong>R ＝ 8</strong> και <strong>S ＝ 9</strong> (άρα <strong>«QS» ＝ 79</strong>).</div>
          <div>4. Για να είναι το <strong>«PR»</strong> όσο πιο μικρό γίνεται (με R ＝ 8), επιλέγουμε το μικρότερο μη μηδενικό ψηφίο <strong>P ＝ 1</strong> (άρα <strong>«PR» ＝ 18</strong>). Έτσι έχουμε:
            <br /><strong>«QS» － «PR» ＝ 79 － 18 ＝</strong> <strong className="text-emerald-700">61</strong>
          </div>
          <div>5. <strong>Έλεγχος για Q ＜ 7:</strong> Αν Q ≤ 6, τότε <strong>«QS» ≤ 69 ＜ 70</strong>. Ταυτόχρονα, επειδή P ≥ 1 και R ＞ Q ≥ 2, ισχύει R ≥ 3, άρα <strong>«PR» ≥ 13</strong>. Συνεπώς:
            <br /><strong>«QS» － «PR» ＜ 70 － 13 ＝ 57</strong> (πάντα μικρότερο από το 61).
          </div>
          <div>6. Επομένως, η μεγαλύτερη δυνατή τιμή της διαφοράς <strong>«QS» － «PR»</strong> είναι <strong className="text-emerald-700">61</strong> (Επιλογή <strong>Β</strong>).</div>
        </div>
      )
    },

    {
      id: 20,
      officialNumber: 20,
      group: sec2,
      points: 6,
      hasSvg: 'q20',
      promptText: isEn
        ? 'Harvey writes a number on each face of a cube. Then, for each vertex, he adds the numbers on the three faces that meet at that vertex. The answers he gets for vertices R, S and T are 14, 16 and 24, respectively. What answer does he get for vertex U?'
        : 'Ο Χάρβεϊ γράφει έναν αριθμό σε κάθε έδρα ενός κύβου. Στη συνέχεια, για κάθε κορυφή, προσθέτει τους αριθμούς που βρίσκονται στις τρεις έδρες οι οποίες συναντώνται σε αυτή την κορυφή. Τα αθροίσματα που παίρνει για τις κορυφές R, S και T είναι 14, 16 και 24, αντίστοιχα. Ποιο άθροισμα παίρνει για την κορυφή U;',
      options: [
        { key: 'A', label: '15', raw: '15' },
        { key: 'B', label: '19', raw: '19' },
        { key: isEn ? 'C' : 'Γ', label: '22', raw: '22' },
        { key: isEn ? 'D' : 'Δ', label: '24', raw: '24' },
        { key: 'E', label: '26', raw: '26' }
      ],
      correctRaw: '22',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. A cube has <strong>6 faces</strong>. At each vertex, <strong>3 faces</strong> meet.</div>
          <div>2. Since <strong>R</strong> and <strong>T</strong> are <strong>diagonally opposite vertices</strong>, they share no common faces. Therefore, the 3 faces meeting at <strong>R</strong> (Back, Right, Top) and the 3 faces meeting at <strong>T</strong> (Front, Left, Bottom) together make up <strong>all 6 faces</strong> of the cube exactly once.</div>
          <div>3. The exact same is true for the diagonally opposite vertices <strong>S</strong> (Back, Left, Top) and <strong>U</strong> (Front, Right, Bottom). Thus, both pairs add up to the total sum of all 6 faces:
            <br /><strong>R ＋ T ＝ S ＋ U</strong>
          </div>
          <div>4. Substituting the given values (R ＝ 14, S ＝ 16, T ＝ 24):
            <br /><strong>U ＝ R ＋ T － S ＝ 14 ＋ 24 － 16 ＝</strong> <strong className="text-emerald-700">22</strong> (Choice <strong>C</strong>).
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs space-y-1">
            <div className="font-black text-slate-800">Concrete example of a cube:</div>
            <div>Suppose the 6 faces have numbers: <strong>Top ＝ 5</strong>, <strong>Bottom ＝ 7</strong>, <strong>Front ＝ 9</strong>, <strong>Back ＝ 6</strong>, <strong>Left ＝ 5</strong>, <strong>Right ＝ 3</strong> (Total of all 6 faces ＝ <strong>35</strong>? Wait: let&apos;s match R＋T ＝ 38!).</div>
            <div>Let: <strong>Top ＝ 5</strong>, <strong>Bottom ＝ 10</strong>, <strong>Front ＝ 8</strong>, <strong>Back ＝ 6</strong>, <strong>Left ＝ 5</strong>, <strong>Right ＝ 4</strong> (Wait: 6＋4＋5＝15). Better: <strong>Top ＝ 6</strong>, <strong>Bottom ＝ 10</strong>, <strong>Front ＝ 9</strong>, <strong>Back ＝ 5</strong>, <strong>Left ＝ 5</strong>, <strong>Right ＝ 3</strong>:</div>
            <div>• <strong>Vertex R</strong> (Back ＋ Right ＋ Top) ＝ 5 ＋ 3 ＋ 6 ＝ <strong>14</strong> ✓</div>
            <div>• <strong>Vertex S</strong> (Back ＋ Left ＋ Top) ＝ 5 ＋ 5 ＋ 6 ＝ <strong>16</strong> ✓</div>
            <div>• <strong>Vertex T</strong> (Front ＋ Left ＋ Bottom) ＝ 9 ＋ 5 ＋ 10 ＝ <strong>24</strong> ✓</div>
            <div>• <strong>Vertex U</strong> (Front ＋ Right ＋ Bottom) ＝ 9 ＋ 3 ＋ 10 ＝ <strong className="text-emerald-700">22</strong> ✓</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Ένας κύβος έχει <strong>6 έδρες</strong>. Σε κάθε κορυφή συναντώνται <strong>3 έδρες</strong>.</div>
          <div>2. Επειδή οι κορυφές <strong>R</strong> και <strong>T</strong> είναι <strong>διαγώνια απέναντι</strong>, δεν έχουν καμία κοινή έδρα. Έτσι, οι 3 έδρες που συναντώνται στο <strong>R</strong> (Πίσω, Δεξιά, Πάνω) και οι 3 έδρες που συναντώνται στο <strong>T</strong> (Μπροστά, Αριστερά, Κάτω) καλύπτουν <strong>και τις 6 έδρες</strong> του κύβου από μία φορά.</div>
          <div>3. Το ίδιο ακριβώς ισχύει και για τις διαγώνια απέναντι κορυφές <strong>S</strong> (Πίσω, Αριστερά, Πάνω) και <strong>U</strong> (Μπροστά, Δεξιά, Κάτω). Άρα, και τα δύο ζεύγη δίνουν το ίδιο συνολικό άθροισμα:
            <br /><strong>R ＋ T ＝ S ＋ U</strong>
          </div>
          <div>4. Αντικαθιστώντας τις δοσμένες τιμές (R ＝ 14, S ＝ 16, T ＝ 24):
            <br /><strong>U ＝ R ＋ T － S ＝ 14 ＋ 24 － 16 ＝</strong> <strong className="text-emerald-700">22</strong> (Επιλογή <strong>Γ</strong>).
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs space-y-1">
            <div className="font-black text-slate-800">Συγκεκριμένο παράδειγμα κύβου:</div>
            <div>Έστω ότι στις 6 έδρες γράφουμε τους αριθμούς: <strong>Πάνω ＝ 6</strong>, <strong>Κάτω ＝ 10</strong>, <strong>Μπροστά ＝ 9</strong>, <strong>Πίσω ＝ 5</strong>, <strong>Αριστερά ＝ 5</strong>, <strong>Δεξιά ＝ 3</strong> (άθροισμα όλων ＝ <strong>38</strong>):</div>
            <div>• <strong>Κορυφή R</strong> (Πίσω ＋ Δεξιά ＋ Πάνω) ＝ 5 ＋ 3 ＋ 6 ＝ <strong>14</strong> ✓</div>
            <div>• <strong>Κορυφή S</strong> (Πίσω ＋ Αριστερά ＋ Πάνω) ＝ 5 ＋ 5 ＋ 6 ＝ <strong>16</strong> ✓</div>
            <div>• <strong>Κορυφή T</strong> (Μπροστά ＋ Αριστερά ＋ Κάτω) ＝ 9 ＋ 5 ＋ 10 ＝ <strong>24</strong> ✓</div>
            <div>• <strong>Κορυφή U</strong> (Μπροστά ＋ Δεξιά ＋ Κάτω) ＝ 9 ＋ 3 ＋ 10 ＝ <strong className="text-emerald-700">22</strong> ✓</div>
          </div>
        </div>
      )
    },
        // ΕΡΩΤΗΣΗ 21 -> Σωστή: B / 8
    {
      id: 21,
      officialNumber: 21,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'A train has 12 carriages. Each carriage has the same number of compartments. Iliana is travelling in the 7th carriage and in the 50th compartment from the front of the train. How many compartments are in each carriage?'
        : 'Ένα τρένο έχει 12 βαγόνια. Κάθε βαγόνι έχει τον ίδιο αριθμό κουπέ (διαμερισμάτων). Η Ηλιάνα ταξιδεύει στο 7ο βαγόνι και στο 50ό κουπέ από την αρχή του τρένου. Πόσα κουπέ υπάρχουν σε κάθε βαγόνι;',
      options: [
        { key: 'A', label: '7', raw: '7' },
        { key: 'B', label: '8', raw: '8' },
        { key: isEn ? 'C' : 'Γ', label: '9', raw: '9' },
        { key: isEn ? 'D' : 'Δ', label: '10', raw: '10' },
        { key: 'E', label: '12', raw: '12' }
      ],
      correctRaw: '8',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Let the number of compartments in each carriage be <strong>N</strong>.</div>
          <div>2. Since Iliana is in the <strong>7th carriage</strong> and in the <strong>50th compartment</strong> from the front of the train:
            <br />• The first <strong>6 carriages</strong> contain fewer than 50 compartments: <strong>6N ＜ 50</strong>.
            <br />• The first <strong>7 carriages</strong> contain 50 or more compartments: <strong>7N ≥ 50</strong>.
          </div>
          <div>3. Dividing both inequalities gives decimals:
            <br />• N ＜ <Frac num="50" den="6" /> ≈ <strong>8.33</strong>
            <br />• N ≥ <Frac num="50" den="7" /> ≈ <strong>7.14</strong>
          </div>
          <div>4. Combining both results, we have <strong>7.14 ≤ N ＜ 8.33</strong>. The only integer value of <strong>N</strong> that satisfies this is <strong>N ＝</strong> <strong className="text-emerald-700">8</strong> (Choice <strong>B</strong>).</div>

          <svg
            viewBox="0 0 640 165"
            className="w-full max-w-[680px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Train showing carriages 1 to 6 with compartments 1-48 and carriage 7 with compartments 49-56 highlighting compartment 50"
          >
            {/* Track line */}
            <line x1="16" y1="126" x2="624" y2="126" stroke="#334155" strokeWidth="3" strokeLinecap="round" />

            {/* Carriages 1–6 grouped block */}
            <rect x="24" y="54" width="210" height="58" rx="8" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2.2" />
            <text x="129" y="76" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1e3a8a">
              Carriages 1 – 6
            </text>
            <text x="129" y="95" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e40af">
              6 × 8 = 48 compartments (1–48)
            </text>
            <circle cx="58" cy="118" r="8" fill="#0f172a" />
            <circle cx="200" cy="118" r="8" fill="#0f172a" />

            {/* Coupler */}
            <line x1="234" y1="90" x2="256" y2="90" stroke="#0f172a" strokeWidth="4" />

            {/* 7th Carriage zoomed in with 8 compartments (49 to 56) */}
            <rect x="256" y="46" width="356" height="66" rx="8" fill="#f0fdf4" stroke="#15803d" strokeWidth="2.5" />
            <text x="434" y="34" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#15803d">
              7th Carriage (8 compartments: 49 – 56)
            </text>

            {[49, 50, 51, 52, 53, 54, 55, 56].map((num, idx) => {
              const cx = 266 + idx * 42;
              const isIliana = num === 50;
              return (
                <g key={num}>
                  <rect
                    x={cx}
                    y="60"
                    width="36"
                    height="38"
                    rx="5"
                    fill={isIliana ? '#16a34a' : '#ffffff'}
                    stroke={isIliana ? '#14532d' : '#15803d'}
                    strokeWidth={isIliana ? '2.4' : '1.6'}
                  />
                  <text
                    x={cx + 18}
                    y="84"
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="900"
                    fill={isIliana ? '#ffffff' : '#14532d'}
                  >
                    {num}
                  </text>
                  {isIliana && (
                    <text
                      x={cx + 18}
                      y="148"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="900"
                      fill="#15803d"
                    >
                      Iliana ↑
                    </text>
                  )}
                </g>
              );
            })}

            <circle cx="300" cy="118" r="8" fill="#0f172a" />
            <circle cx="570" cy="118" r="8" fill="#0f172a" />
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Έστω <strong>Ν</strong> το πλήθος των κουπέ σε κάθε βαγόνι.</div>
          <div>2. Επειδή η Ηλιάνα ταξιδεύει στο <strong>7ο βαγόνι</strong> και στο <strong>50ό κουπέ</strong> από την αρχή του τρένου:
            <br />• Τα πρώτα <strong>6 βαγόνια</strong> έχουν συνολικά λιγότερα από 50 κουπέ: <strong>6Ν ＜ 50</strong>.
            <br />• Τα πρώτα <strong>7 βαγόνια</strong> έχουν συνολικά 50 ή περισσότερα κουπέ: <strong>7Ν ≥ 50</strong>.
          </div>
          <div>3. Κάνοντας τις διαιρέσεις σε δεκαδική μορφή βρίσκουμε:
            <br />• Ν ＜ <Frac num="50" den="6" /> ≈ <strong>8,33</strong>
            <br />• Ν ≥ <Frac num="50" den="7" /> ≈ <strong>7,14</strong>
          </div>
          <div>4. Συνδυάζοντας τα δύο όρια, έχουμε <strong>7,14 ≤ Ν ＜ 8,33</strong>. Ο μοναδικός ακέραιος αριθμός που ικανοποιεί και τις δύο ανισώσεις είναι το <strong>Ν ＝</strong> <strong className="text-emerald-700">8</strong> (Επιλογή <strong>Β</strong>).</div>

          <svg
            viewBox="0 0 640 165"
            className="w-full max-w-[680px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Τρένο που δείχνει τα βαγόνια 1 έως 6 με τα κουπέ 1-48 και το 7ο βαγόνι με τα κουπέ 49-56 με επισήμανση στο 50ό κουπέ"
          >
            {/* Γραμμή σιδηροδρόμου */}
            <line x1="16" y1="126" x2="624" y2="126" stroke="#334155" strokeWidth="3" strokeLinecap="round" />

            {/* Βαγόνια 1–6 (ομαδοποιημένα) */}
            <rect x="24" y="54" width="210" height="58" rx="8" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2.2" />
            <text x="129" y="76" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1e3a8a">
              Βαγόνια 1 – 6
            </text>
            <text x="129" y="95" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e40af">
              6 × 8 = 48 κουπέ (1–48)
            </text>
            <circle cx="58" cy="118" r="8" fill="#0f172a" />
            <circle cx="200" cy="118" r="8" fill="#0f172a" />

            {/* Σύνδεσμος */}
            <line x1="234" y1="90" x2="256" y2="90" stroke="#0f172a" strokeWidth="4" />

            {/* 7ο Βαγόνι με 8 κουπέ (49 έως 56) */}
            <rect x="256" y="46" width="356" height="66" rx="8" fill="#f0fdf4" stroke="#15803d" strokeWidth="2.5" />
            <text x="434" y="34" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#15803d">
              7ο Βαγόνι (8 κουπέ: 49 – 56)
            </text>

            {[49, 50, 51, 52, 53, 54, 55, 56].map((num, idx) => {
              const cx = 266 + idx * 42;
              const isIliana = num === 50;
              return (
                <g key={num}>
                  <rect
                    x={cx}
                    y="60"
                    width="36"
                    height="38"
                    rx="5"
                    fill={isIliana ? '#16a34a' : '#ffffff'}
                    stroke={isIliana ? '#14532d' : '#15803d'}
                    strokeWidth={isIliana ? '2.4' : '1.6'}
                  />
                  <text
                    x={cx + 18}
                    y="84"
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="900"
                    fill={isIliana ? '#ffffff' : '#14532d'}
                  >
                    {num}
                  </text>
                  {isIliana && (
                    <text
                      x={cx + 18}
                      y="148"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="900"
                      fill="#15803d"
                    >
                      Ηλιάνα ↑
                    </text>
                  )}
                </g>
              );
            })}

            <circle cx="300" cy="118" r="8" fill="#0f172a" />
            <circle cx="570" cy="118" r="8" fill="#0f172a" />
          </svg>
        </div>
      )
    },

    {
      id: 22,
      officialNumber: 22,
      group: sec2,
      points: 6,
      hasSvg: 'q22',
      promptText: isEn
        ? 'In how many ways can three kangaroos be placed in three different cells of the grid shown so that no two neighbouring cells both contain a kangaroo?'
        : 'Με πόσους τρόπους μπορούν να τοποθετηθούν τρία καγκουρό σε τρία διαφορετικά τετράγωνα του πλέγματος που φαίνεται, έτσι ώστε δύο γειτονικά κελιά να μην περιέχουν ταυτόχρονα καγκουρό σε κανένα σημείο του πλέγματος;',
      options: [
        { key: 'A', label: '7', raw: '7' },
        { key: 'B', label: '8', raw: '8' },
        { key: isEn ? 'C' : 'Γ', label: '9', raw: '9' },
        { key: isEn ? 'D' : 'Δ', label: '10', raw: '10' },
        { key: 'E', label: '11', raw: '11' }
      ],
      correctRaw: '10',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Number the seven cells <strong>1 to 7</strong> from left to right, as shown below. We will consider, in turn, the possible arrangements if the first kangaroo from the left is placed in successive cells.</div>

          <svg
            viewBox="0 0 420 72"
            className="w-full max-w-[440px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-serif"
            role="img"
            aria-label="Seven cells numbered 1 to 7 from left to right"
          >
            {[1, 2, 3, 4, 5, 6, 7].map((num, idx) => (
              <g key={num}>
                <rect
                  x={14 + idx * 56}
                  y={12}
                  width={56}
                  height={48}
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth="2"
                />
                <text
                  x={14 + idx * 56 + 28}
                  y={43}
                  textAnchor="middle"
                  fontSize="20"
                  fontWeight="700"
                  fill="#0f172a"
                >
                  {num}
                </text>
              </g>
            ))}
            <rect x="14" y="12" width="392" height="48" fill="none" stroke="#0f172a" strokeWidth="3.2" />
          </svg>

                    <div>2. <strong>First kangaroo in cell 1:</strong> Since no two adjacent cells can both contain a kangaroo, the possible places for the other two kangaroos are:
            <div className="pl-4 mt-1 space-y-0.5">
              <div>• <strong>3 and 5</strong></div>
              <div>• <strong>3 and 6</strong></div>
              <div>• <strong>3 and 7</strong></div>
              <div>• <strong>4 and 6</strong></div>
              <div>• <strong>4 and 7</strong></div>
              <div>• <strong>5 and 7</strong></div>
              <div className="pt-1">→ <strong>6 ways</strong>.</div>
            </div>
          </div>
          <div>3. <strong>First kangaroo in cell 2:</strong> The possible places for the other two kangaroos are:
            <div className="pl-4 mt-1 space-y-0.5">
              <div>• <strong>4 and 6</strong></div>
              <div>• <strong>4 and 7</strong></div>
              <div>• <strong>5 and 7</strong></div>
              <div className="pt-1">→ <strong>3 ways</strong>.</div>
            </div>
          </div>
          <div>4. <strong>First kangaroo in cell 3:</strong> The only possible places for the other two kangaroos are:
            <div className="pl-4 mt-1 space-y-0.5">
              <div>• <strong>5 and 7</strong></div>
              <div className="pt-1">→ <strong>1 way</strong>.</div>
            </div>
          </div>

        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Αριθμούμε τα επτά κελιά από το <strong>1 έως το 7</strong> από αριστερά προς τα δεξιά, όπως φαίνεται παρακάτω. Θα εξετάσουμε διαδοχικά τις πιθανές διατάξεις ανάλογα με το σε ποιο κελί μπαίνει το πρώτο καγκουρό από αριστερά.</div>

          <svg
            viewBox="0 0 420 72"
            className="w-full max-w-[440px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-serif"
            role="img"
            aria-label="Επτά κελιά αριθμημένα από το 1 έως το 7"
          >
            {[1, 2, 3, 4, 5, 6, 7].map((num, idx) => (
              <g key={num}>
                <rect
                  x={14 + idx * 56}
                  y={12}
                  width={56}
                  height={48}
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth="2"
                />
                <text
                  x={14 + idx * 56 + 28}
                  y={43}
                  textAnchor="middle"
                  fontSize="20"
                  fontWeight="700"
                  fill="#0f172a"
                >
                  {num}
                </text>
              </g>
            ))}
            <rect x="14" y="12" width="392" height="48" fill="none" stroke="#0f172a" strokeWidth="3.2" />
          </svg>

                    <div>2. <strong>Πρώτο καγκουρό στο κελί 1:</strong> Επειδή δεν μπορούν να βρίσκονται δύο καγκουρό σε γειτονικά κελιά, οι πιθανές θέσεις για τα άλλα δύο καγκουρό είναι:
            <div className="pl-4 mt-1 space-y-0.5">
              <div>• <strong>3 και 5</strong></div>
              <div>• <strong>3 και 6</strong></div>
              <div>• <strong>3 και 7</strong></div>
              <div>• <strong>4 και 6</strong></div>
              <div>• <strong>4 και 7</strong></div>
              <div>• <strong>5 και 7</strong></div>
              <div className="pt-1">→ <strong>6 τρόποι</strong>.</div>
            </div>
          </div>
          <div>3. <strong>Πρώτο καγκουρό στο κελί 2:</strong> Οι πιθανές θέσεις για τα άλλα δύο καγκουρό είναι:
            <div className="pl-4 mt-1 space-y-0.5">
              <div>• <strong>4 και 6</strong></div>
              <div>• <strong>4 και 7</strong></div>
              <div>• <strong>5 και 7</strong></div>
              <div className="pt-1">→ <strong>3 τρόποι</strong>.</div>
            </div>
          </div>
          <div>4. <strong>Πρώτο καγκουρό στο κελί 3:</strong> Οι μόνες πιθανές θέσεις για τα άλλα δύο καγκουρό είναι:
            <div className="pl-4 mt-1 space-y-0.5">
              <div>• <strong>5 και 7</strong></div>
              <div className="pt-1">→ <strong>1 τρόπος</strong>.</div>
            </div>
          </div>

        </div>
      )
    },
        // ΕΡΩΤΗΣΗ 23 -> Σωστή: D / £150
    {
      id: 23,
      officialNumber: 23,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'Jo, Flo and Mo shared some money. Jo took £10 plus a quarter of what was left. Flo then took £40 plus a quarter of what was then left. Mo took the rest. Jo and Flo received the same amount of money. How much did Mo receive?'
        : 'Η Τζο, η Φλο και ο Μο μοιράστηκαν ένα χρηματικό ποσό. Η Τζο πήρε £10 συν το ένα τέταρτο όσων απέμειναν. Η Φλο πήρε στη συνέχεια £40 συν το ένα τέταρτο όσων απέμειναν τότε. Ο Μο πήρε τα υπόλοιπα. Η Τζο και η Φλο πήραν το ίδιο χρηματικό ποσό. Πόσα χρήματα πήρε ο Μο;',
      options: [
        { key: 'A', label: '£90', raw: '£90' },
        { key: 'B', label: '£100', raw: '£100' },
        { key: isEn ? 'C' : 'Γ', label: '£120', raw: '£120' },
        { key: isEn ? 'D' : 'Δ', label: '£150', raw: '£150' },
        { key: 'E', label: '£180', raw: '£180' }
      ],
      correctRaw: '£150',
      explain: isEn ? (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Let the initial amount of money they shared be <strong>£(4X ＋ 10)</strong>.</div>
          <div className="text-xs text-slate-600">
            <em>Note:</em> Choosing <strong>4X ＋ 10</strong> makes the remaining amount (<strong>4X</strong>) easily divisible by 4 after Jo takes her initial £10.
          </div>
          <div>2. Since Jo took <strong>£10</strong> plus a quarter of what was left (<Frac num="1" den="4" /> of £4X ＝ £X), Jo took <strong>£(X ＋ 10)</strong>, leaving <strong>£3X</strong> for Flo to take her share.</div>
          <div>3. Since Flo took <strong>£40</strong> plus a quarter of what was then left, she took:
            <div className="pl-4 mt-1">
              <strong>£(40 ＋ <Frac num="1" den="4" />(3X － 40))</strong>
            </div>
          </div>
          <div>4. We are told that Jo and Flo took the <strong>same amount</strong>, so:
            <div className="pl-4 mt-1 space-y-1">
              <div><strong>X ＋ 10 ＝ 40 ＋ <Frac num="1" den="4" />(3X － 40)</strong></div>
              <div><strong>X － 30 ＝ <Frac num="1" den="4" />(3X － 40)</strong></div>
              <div><strong>4(X － 30) ＝ 3X － 40</strong></div>
              <div><strong>4X － 120 ＝ 3X － 40</strong></div>
              <div><strong>X ＝ 80</strong></div>
            </div>
          </div>
          <div>5. Therefore, the original sum of money they shared was <strong>£(4 × 80 ＋ 10) ＝ £330</strong>.</div>
          <div>6. Jo took <strong>£(80 ＋ 10) ＝ £90</strong>, and Flo also took <strong>£90</strong>. This left for Mo:
            <div className="pl-4 mt-1">
              <strong>£(330 － 2 × 90) ＝ £(330 － 180) ＝</strong> <strong className="text-emerald-700">£150</strong> (Choice <strong>D</strong>).
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Έστω <strong>£(4X ＋ 10)</strong> το αρχικό χρηματικό ποσό που μοιράστηκαν.</div>
          <div className="text-xs text-slate-600">
            <em>Σημείωση:</em> Επιλέγουμε τη μορφή <strong>4X ＋ 10</strong> ώστε, αφού η Τζο πάρει τα αρχικά £10, το υπόλοιπο ποσό (<strong>4X</strong>) να διαιρείται ακριβώς με το 4.
          </div>
          <div>2. Επειδή η Τζο πήρε <strong>£10</strong> συν το ένα τέταρτο όσων απέμειναν (<Frac num="1" den="4" /> του £4X ＝ £X), συνολικά πήρε <strong>£(X ＋ 10)</strong>, αφήνοντας <strong>£3X</strong> για τη Φλο.</div>
          <div>3. Επειδή η Φλο πήρε <strong>£40</strong> συν το ένα τέταρτο όσων απέμειναν τότε, πήρε:
            <div className="pl-4 mt-1">
              <strong>£(40 ＋ <Frac num="1" den="4" />(3X － 40))</strong>
            </div>
          </div>
          <div>4. Γνωρίζουμε ότι η Τζο και η Φλο πήραν το <strong>ίδιο ποσό</strong>, οπότε:
            <div className="pl-4 mt-1 space-y-1">
              <div><strong>X ＋ 10 ＝ 40 ＋ <Frac num="1" den="4" />(3X － 40)</strong></div>
              <div><strong>X － 30 ＝ <Frac num="1" den="4" />(3X － 40)</strong></div>
              <div><strong>4(X － 30) ＝ 3X － 40</strong></div>
              <div><strong>4X － 120 ＝ 3X － 40</strong></div>
              <div><strong>X ＝ 80</strong></div>
            </div>
          </div>
          <div>5. Συνεπώς, το αρχικό ποσό που μοιράστηκαν ήταν <strong>£(4 × 80 ＋ 10) ＝ £330</strong>.</div>
          <div>6. Η Τζο πήρε <strong>£(80 ＋ 10) ＝ £90</strong>, όσο πήρε και η Φλο (<strong>£90</strong>). Άρα για τον Μο απέμειναν:
            <div className="pl-4 mt-1">
              <strong>£(330 － 2 × 90) ＝ £(330 － 180) ＝</strong> <strong className="text-emerald-700">£150</strong> (Επιλογή <strong>Δ</strong>).
            </div>
          </div>
        </div>
      )
    },

        // ΕΡΩΤΗΣΗ 24 -> Σωστή: D / 9
    {
      id: 24,
      officialNumber: 24,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'Four points lie on a straight line. The six distances between pairs of these points, listed in increasing order, are 2, 3, x, 11, 12 and 14. What is the value of x?'
        : 'Τέσσερα σημεία βρίσκονται πάνω σε μια ευθεία γραμμή. Οι έξι αποστάσεις μεταξύ των ζευγών αυτών των σημείων, γραμμένες σε αύξουσα σειρά, είναι 2, 3, x, 11, 12 και 14. Ποια είναι η τιμή του x;',
      options: [
        { key: 'A', label: '6', raw: '6' },
        { key: 'B', label: '7', raw: '7' },
        { key: isEn ? 'C' : 'Γ', label: '8', raw: '8' },
        { key: isEn ? 'D' : 'Δ', label: '9', raw: '9' },
        { key: 'E', label: '10', raw: '10' }
      ],
      correctRaw: '9',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Consider the straight line with four points labelled <strong>P, Q, R</strong> and <strong>S</strong>, in that order, as shown in the diagram:</div>

          <svg
            viewBox="0 0 460 112"
            className="w-full max-w-[500px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-serif"
            role="img"
            aria-label="Line with four points P, Q, R, S showing PQ = 2, QR = 9, RS = 3 and PS = 14"
          >
            {/* Total span bracket PS = 14 */}
            <line x1="36" y1="26" x2="424" y2="26" stroke="#0f172a" strokeWidth="1.6" />
            <line x1="36" y1="20" x2="36" y2="32" stroke="#0f172a" strokeWidth="1.6" />
            <line x1="424" y1="20" x2="424" y2="32" stroke="#0f172a" strokeWidth="1.6" />
            <rect x="206" y="14" width="48" height="22" rx="4" fill="#ffffff" />
            <text x="230" y="30" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0f172a">
              14
            </text>

            {/* Main line */}
            <line x1="36" y1="64" x2="424" y2="64" stroke="#0f172a" strokeWidth="2.4" />

            {/* Segment labels */}
            <text x="64" y="54" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1d4ed8">2</text>
            <text x="216" y="54" textAnchor="middle" fontSize="14" fontWeight="700" fill="#15803d">9</text>
            <text x="382" y="54" textAnchor="middle" fontSize="13" fontWeight="700" fill="#b45309">3</text>

            {/* Points P, Q, R, S (scaled to 2 : 9 : 3 -> total 388px) */}
            <circle cx="36" cy="64" r="4.5" fill="#0f172a" />
            <text x="36" y="92" textAnchor="middle" fontSize="17" fontStyle="italic" fontWeight="700" fill="#0f172a">P</text>

            <circle cx="91.4" cy="64" r="4.5" fill="#0f172a" />
            <text x="91.4" y="92" textAnchor="middle" fontSize="17" fontStyle="italic" fontWeight="700" fill="#0f172a">Q</text>

            <circle cx="340.8" cy="64" r="4.5" fill="#0f172a" />
            <text x="340.8" y="92" textAnchor="middle" fontSize="17" fontStyle="italic" fontWeight="700" fill="#0f172a">R</text>

            <circle cx="424" cy="64" r="4.5" fill="#0f172a" />
            <text x="424" y="92" textAnchor="middle" fontSize="17" fontStyle="italic" fontWeight="700" fill="#0f172a">S</text>
          </svg>

          <div>2. The distance <strong>PS</strong> must be <strong>14</strong>, as it is the longest distance.</div>
          <div>3. It can be seen that the sums of the pairs of distances <strong>(PQ ＋ QS)</strong> and <strong>(PR ＋ RS)</strong> will also equal <strong>14</strong>. From the given list (2, 3, x, 11, 12, 14), these pairings must be:
            <div className="pl-4 mt-1 space-y-0.5">
              <div>• <strong>2 ＋ 12 ＝ 14</strong></div>
              <div>• <strong>3 ＋ 11 ＝ 14</strong></div>
            </div>
            in some order. This leaves only the middle distance <strong>QR</strong> to find (so <strong>x ＝ QR</strong>).
          </div>
          <div>4. Suppose that the distances <strong>PQ</strong> and <strong>PR</strong> were <strong>2</strong> and <strong>3</strong>. Then the distance <strong>QR</strong> would be <strong>3 － 2 ＝ 1</strong>, which is impossible since the distances are listed in increasing order starting from 2.</div>
          <div>5. Hence, one of the outer segments must be <strong>2</strong> and the other must be <strong>3</strong>:
            <div className="pl-4 mt-1 space-y-0.5">
              <div>• If <strong>PQ ＝ 2</strong> and <strong>RS ＝ 3</strong>, then <strong>PR ＝ 11</strong> and <strong>QS ＝ 12</strong>, so <strong>QR ＝ PR － PQ ＝ 11 － 2 ＝</strong> <strong className="text-emerald-700">9</strong>.</div>
              <div>• Similarly, if <strong>PQ ＝ 3</strong> and <strong>RS ＝ 2</strong>, then <strong>QR ＝ 12 － 3 ＝</strong> <strong className="text-emerald-700">9</strong>.</div>
            </div>
          </div>
          <div>6. In either case, the missing distance is <strong className="text-emerald-700">9</strong> (Choice <strong>D</strong>).</div>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Θεωρούμε την ευθεία με τα τέσσερα σημεία <strong>P, Q, R</strong> και <strong>S</strong>, με αυτή τη σειρά, όπως φαίνεται στο διάγραμμα:</div>

          <svg
            viewBox="0 0 460 112"
            className="w-full max-w-[500px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-serif"
            role="img"
            aria-label="Ευθεία με τέσσερα σημεία P, Q, R, S και αποστάσεις PQ = 2, QR = 9, RS = 3, PS = 14"
          >
            {/* Συνολικό μήκος PS = 14 */}
            <line x1="36" y1="26" x2="424" y2="26" stroke="#0f172a" strokeWidth="1.6" />
            <line x1="36" y1="20" x2="36" y2="32" stroke="#0f172a" strokeWidth="1.6" />
            <line x1="424" y1="20" x2="424" y2="32" stroke="#0f172a" strokeWidth="1.6" />
            <rect x="206" y="14" width="48" height="22" rx="4" fill="#ffffff" />
            <text x="230" y="30" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0f172a">
              14
            </text>

            {/* Κύρια ευθεία */}
            <line x1="36" y1="64" x2="424" y2="64" stroke="#0f172a" strokeWidth="2.4" />

            {/* Αποστάσεις τμημάτων */}
            <text x="64" y="54" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1d4ed8">2</text>
            <text x="216" y="54" textAnchor="middle" fontSize="14" fontWeight="700" fill="#15803d">9</text>
            <text x="382" y="54" textAnchor="middle" fontSize="13" fontWeight="700" fill="#b45309">3</text>

            {/* Σημεία P, Q, R, S */}
            <circle cx="36" cy="64" r="4.5" fill="#0f172a" />
            <text x="36" y="92" textAnchor="middle" fontSize="17" fontStyle="italic" fontWeight="700" fill="#0f172a">P</text>

            <circle cx="91.4" cy="64" r="4.5" fill="#0f172a" />
            <text x="91.4" y="92" textAnchor="middle" fontSize="17" fontStyle="italic" fontWeight="700" fill="#0f172a">Q</text>

            <circle cx="340.8" cy="64" r="4.5" fill="#0f172a" />
            <text x="340.8" y="92" textAnchor="middle" fontSize="17" fontStyle="italic" fontWeight="700" fill="#0f172a">R</text>

            <circle cx="424" cy="64" r="4.5" fill="#0f172a" />
            <text x="424" y="92" textAnchor="middle" fontSize="17" fontStyle="italic" fontWeight="700" fill="#0f172a">S</text>
          </svg>

          <div>2. Η απόσταση <strong>PS</strong> πρέπει να είναι <strong>14</strong>, καθώς είναι η μεγαλύτερη απόσταση.</div>
          <div>3. Τα αθροίσματα των ζευγών <strong>(PQ ＋ QS)</strong> και <strong>(PR ＋ RS)</strong> πρέπει επίσης να ισούνται με <strong>14</strong>. Από τη δοσμένη λίστα (2, 3, x, 11, 12, 14), αυτά τα ζεύγη είναι:
            <div className="pl-4 mt-1 space-y-0.5">
              <div>• <strong>2 ＋ 12 ＝ 14</strong></div>
              <div>• <strong>3 ＋ 11 ＝ 14</strong></div>
            </div>
            με κάποια σειρά. Έτσι απομένει μόνο η μεσαία απόσταση <strong>QR</strong> να βρεθεί (δηλαδή <strong>x ＝ QR</strong>).
          </div>
          <div>4. Αν υποθέσουμε ότι οι αποστάσεις <strong>PQ</strong> και <strong>PR</strong> ήταν <strong>2</strong> και <strong>3</strong>, τότε η απόσταση <strong>QR</strong> θα ήταν <strong>3 － 2 ＝ 1</strong>, κάτι που είναι αδύνατο αφού οι αποστάσεις δίνονται σε αύξουσα σειρά με μικρότερη το 2.</div>
          <div>5. Επομένως, το ένα ακραίο τμήμα πρέπει να είναι <strong>2</strong> και το άλλο <strong>3</strong>:
            <div className="pl-4 mt-1 space-y-0.5">
              <div>• Αν <strong>PQ ＝ 2</strong> και <strong>RS ＝ 3</strong>, τότε <strong>PR ＝ 11</strong> και <strong>QS ＝ 12</strong>, άρα <strong>QR ＝ PR － PQ ＝ 11 － 2 ＝</strong> <strong className="text-emerald-700">9</strong>.</div>
              <div>• Αντίστοιχα, αν <strong>PQ ＝ 3</strong> και <strong>RS ＝ 2</strong>, τότε <strong>QR ＝ 12 － 3 ＝</strong> <strong className="text-emerald-700">9</strong>.</div>
            </div>
          </div>
          <div>6. Σε κάθε περίπτωση, η απόσταση που λείπει είναι <strong className="text-emerald-700">9</strong> (Επιλογή <strong>Δ</strong>).</div>
        </div>
      )
    },

        // ΕΡΩΤΗΣΗ 25 -> Σωστή: D / 24
    {
      id: 25,
      officialNumber: 25,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'A 4 × 4 × 4 cube is made up of 64 smaller 1 × 1 × 1 cubes. Three faces of the large cube are painted red and the other three faces are painted blue. There is no small cube with three faces painted red. How many small cubes have at least one red face and at least one blue face?'
        : 'Ένας κύβος 4 × 4 × 4 αποτελείται από 64 μικρότερους κύβους 1 × 1 × 1. Τρεις έδρες του μεγάλου κύβου βάφονται κόκκινες και οι άλλες τρεις έδρες βάφονται μπλε. Δεν υπάρχει κανένας μικρός κύβος με τρεις κόκκινες έδρες. Πόσοι μικροί κύβοι έχουν τουλάχιστον μία κόκκινη και τουλάχιστον μία μπλε έδρα;',
      options: [
        { key: 'A', label: '16', raw: '16' },
        { key: 'B', label: '20', raw: '20' },
        { key: isEn ? 'C' : 'Γ', label: '22', raw: '22' },
        { key: isEn ? 'D' : 'Δ', label: '24', raw: '24' },
        { key: 'E', label: '26', raw: '26' }
      ],
      correctRaw: '24',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Since there was <strong>no small cube with three faces painted red</strong>, we can deduce that there were not three red faces meeting at a single vertex.</div>
          <div>2. The only way to paint 3 faces red without them all meeting at a vertex is to paint <strong>two opposite faces</strong> and <strong>one further face</strong> red. This third red face shares a common edge with each of the two opposite red faces (creating <strong>2 red–red edges</strong>). Similarly, the 3 blue faces create <strong>2 blue–blue edges</strong>.</div>
          <div>3. The small cubes painted <strong>both red and blue</strong> are the cubes along the edges where a red face meets a blue face, plus every vertex:
            <div className="pl-4 mt-1 space-y-0.5">
              <div>• Every <strong>vertex</strong> of the large cube has both red and blue faces meeting: <strong>8 cubes</strong>.</div>
              <div>• Out of the <strong>12 edges</strong> of the cube, <strong>2</strong> are red–red and <strong>2</strong> are blue–blue, leaving <strong>12 － 2 － 2 ＝ 8</strong> red–blue edges.</div>
              <div>• Each of those 8 edges has <strong>2 inner cubes</strong> (excluding the vertices): <strong>2 × 8 ＝ 16 cubes</strong>.</div>
            </div>
          </div>
          <div>4. Therefore, the total number of small cubes painted both red and blue is:
            <div className="pl-4 mt-1">
              <strong>8 ＋ 2 × (12 － 2 － 2) ＝ 8 ＋ 16 ＝</strong> <strong className="text-emerald-700">24</strong> (Choice <strong>D</strong>).
            </div>
          </div>

          <InteractivePaintedCubeQ25 isEn={true} />
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Επειδή <strong>δεν υπήρχε κανένας μικρός κύβος με τρεις κόκκινες έδρες</strong>, συμπεραίνουμε ότι δεν υπήρχαν τρεις κόκκινες έδρες που να συναντώνται σε μία κορυφή.</div>
          <div>2. Ο μόνος τρόπος να βαφτούν 3 έδρες κόκκινες χωρίς να συναντώνται όλες στην ίδια κορυφή είναι να βαφτούν κόκκινες <strong>δύο απέναντι έδρες</strong> και <strong>μία ακόμα έδρα</strong>. Αυτή η τρίτη κόκκινη έδρα έχει κοινή ακμή με καθεμία από τις δύο απέναντι κόκκινες έδρες (άρα <strong>2 κόκκινες–κόκκινες ακμές</strong>). Αντίστοιχα, οι 3 μπλε έδρες δημιουργούν <strong>2 μπλε–μπλε ακμές</strong>.</div>
          <div>3. Οι μικροί κύβοι που είναι βαμμένοι <strong>και κόκκινοι και μπλε</strong> βρίσκονται πάνω στις κορυφές και στις ακμές όπου συναντώνται μία κόκκινη και μία μπλε έδρα:
            <div className="pl-4 mt-1 space-y-0.5">
              <div>• Σε κάθε <strong>κορυφή</strong> του μεγάλου κύβου συναντώνται κόκκινες και μπλε έδρες: <strong>8 κύβοι</strong>.</div>
              <div>• Από τις <strong>12 ακμές</strong> του κύβου, οι <strong>2</strong> είναι κόκκινες–κόκκινες και οι <strong>2</strong> είναι μπλε–μπλε, οπότε μένουν <strong>12 － 2 － 2 ＝ 8</strong> κόκκινες–μπλε ακμές.</div>
              <div>• Κάθε μία από αυτές τις 8 ακμές έχει <strong>2 εσωτερικούς κύβους</strong> (εκτός των κορυφών): <strong>2 × 8 ＝ 16 κύβοι</strong>.</div>
            </div>
          </div>
          <div>4. Συνεπώς, το συνολικό πλήθος των μικρών κύβων με τουλάχιστον μία κόκκινη και μία μπλε έδρα είναι:
            <div className="pl-4 mt-1">
              <strong>8 ＋ 2 × (12 － 2 － 2) ＝ 8 ＋ 16 ＝</strong> <strong className="text-emerald-700">24</strong> (Επιλογή <strong>Δ</strong>).
            </div>
          </div>

          <InteractivePaintedCubeQ25 isEn={false} />
        </div>
      )
    }

  ];
}

export default function JuniorKangaroo2024Page() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];
  const questions = getQuestionsJuniorKangaroo2024(locale);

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
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.schemaHome, item: `${baseUrl}/` },
        { '@type': 'ListItem', position: 2, name: t.schemaHub, item: `${baseUrl}/protipa/protipa` },
        { '@type': 'ListItem', position: 3, name: t.schemaCurrent, item: `${baseUrl}/protipa/junior-kangaroo/junior-kangaroo-2024` }
      ]
    },
    {
      '@type': 'Quiz',
      name: t.schemaQuizName,
      description: t.schemaQuizDesc,
      educationalLevel: t.schemaEduLevel,
      inLanguage: locale,
      isAccessibleForFree: true,
      provider: {
        '@id': 'https://learnmaths.gr/#organization'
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
