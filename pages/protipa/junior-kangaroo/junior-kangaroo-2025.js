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

const TOTAL_QUESTIONS = 25;
const MAX_SCORE = 15 * 5 + 10 * 6; // 135 βαθμοί
const TOTAL_TIME_SECONDS = 60 * 60; // 60 λεπτά

const I18N = {
  el: {
    metaTitle: 'Junior Kangaroo 2025 (UK Maths Trust) – Διαδραστικό Τεστ & Λύσεις | LearnMaths.gr',
    metaDesc: 'Λύσε online τα 25 θέματα του διαγωνισμού Junior Kangaroo 2025 (UK Maths Trust) με χρονόμετρο 60 λεπτών, βαθμολόγηση 5/6 βαθμοί (άριστα 135) και αναλυτικές λύσεις.',
    backText: 'Ενδεικτικά Θέματα Προτύπων',
    heroBadge: 'Junior Kangaroo 2025 • UK Maths Trust • 25 Ερωτήσεις',
    heroTitle: 'Junior Kangaroo 2025 – Διαδραστικό Τεστ & Λύσεις',
    heroSubtitle: 'Διαγωνισμός Junior Kangaroo (10 Ιουνίου 2025, UK Maths Trust). Περιλαμβάνει 25 ερωτήσεις πολλαπλής επιλογής με χρονόμετρο 60 λεπτών, βαθμολογία 5 βαθμούς (Θ. 1–15) και 6 βαθμούς (Θ. 16–25), άριστα 135 βαθμούς και αναλυτικές λύσεις.',
    answeredLabel: 'Απαντημένες:',
    ofTotal: `από ${TOTAL_QUESTIONS}`,
    scoringLabel: 'Βαθμολογία:',
    scoringValue: `5 βαθμοί (Θ. 1–15) & 6 βαθμοί (Θ. 16–25) • Άριστα: ${MAX_SCORE}`,
    timerOn: '⏳ Χρονόμετρο: 60 λεπτά',
    timerOff: '⏳ Χρονόμετρο: Ανενεργό',
    resultTitle: 'Αποτέλεσμα Junior Kangaroo 2025',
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
    schemaCurrent: 'Junior Kangaroo 2025',
    schemaQuizName: 'Junior Kangaroo 2025 (UK Maths Trust) – Διαδραστικό Τεστ',
    schemaQuizDesc: '25 ερωτήσεις πολλαπλής επιλογής του διαγωνισμού Junior Kangaroo 2025 με χρονόμετρο 60 λεπτών, αυτόματη βαθμολόγηση (άριστα 135) και αναλυτικές λύσεις.',
    schemaEduLevel: "Α'–Β' Γυμνασίου"
  },
  en: {
    metaTitle: 'Junior Kangaroo 2025 (UK Maths Trust) – Interactive Test & Solutions | LearnMaths.gr',
    metaDesc: 'Practice online with the 25 questions of the 2025 Junior Kangaroo (UK Maths Trust) with a 60-minute timer, 5/6-mark scoring (out of 135), and full solutions.',
    backText: 'Model School Exams',
    heroBadge: 'Junior Kangaroo 2025 • UK Maths Trust • 25 Questions',
    heroTitle: 'Junior Kangaroo 2025 – Interactive Test & Solutions',
    heroSubtitle: 'Junior Kangaroo competition (10 June 2025, UK Maths Trust). Includes 25 multiple-choice questions with a 60-minute timer, 5 marks (Q1–15) and 6 marks (Q16–25), maximum score 135, and detailed solutions.',
    answeredLabel: 'Answered:',
    ofTotal: `of ${TOTAL_QUESTIONS}`,
    scoringLabel: 'Scoring:',
    scoringValue: `5 marks (Q1–15) & 6 marks (Q16–25) • Max: ${MAX_SCORE}`,
    timerOn: '⏳ Timer: 60 minutes',
    timerOff: '⏳ Timer: Disabled',
    resultTitle: 'Junior Kangaroo 2025 Results',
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
    schemaCurrent: 'Junior Kangaroo 2025',
    schemaQuizName: 'Junior Kangaroo 2025 (UK Maths Trust) – Interactive Test',
    schemaQuizDesc: '25 multiple-choice questions from the 2025 Junior Kangaroo competition with a 60-minute timer, automatic scoring (max 135), and detailed solutions.',
    schemaEduLevel: 'Years 7–8 / S1–S2'
  }
};

function FoldableBoxQ5({ isEn }) {
  const [fold, setFold] = useState(100); // 0 = επίπεδο ανάπτυγμα, 100 = διπλωμένο κουτί
  const [rot, setRot] = useState({ x: 56, z: -32 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef(null);

  const angle = (fold / 100) * 90; // 0° -> 90°
  const size = 64;

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragRef.current = {
      x: e.clientX,
      y: e.clientY,
      rx: rot.x,
      rz: rot.z
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setRot({
      x: Math.max(15, Math.min(82, dragRef.current.rx - dy * 0.35)),
      z: dragRef.current.rz + dx * 0.55
    });
  };

  const handlePointerUp = (e) => {
    if (dragRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch (_) {}
      dragRef.current = null;
    }
    setIsDragging(false);
  };

  const resetView = () => {
    dragRef.current = null;
    setIsDragging(false);
    setRot({ x: 56, z: -32 });
  };

  // ΚΡΙΣΙΜΟ: transformStyle: 'preserve-3d' σε κάθε έδρα ώστε τα παιδιά να μην επιπεδώνονται
  const faceStyle = {
    position: 'absolute',
    width: `${size}px`,
    height: `${size}px`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'Georgia, serif',
    fontWeight: 900,
    fontSize: '22px',
    border: '2px solid #0f172a',
    boxSizing: 'border-box',
    transformStyle: 'preserve-3d',
    WebkitTransformStyle: 'preserve-3d',
    backfaceVisibility: 'visible',
    WebkitBackfaceVisibility: 'visible',
    transition: isDragging ? 'none' : 'transform 220ms ease-out'
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4 select-none">
      {/* Περιοχή 3D περιστροφής */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full h-[230px] sm:h-[250px] flex items-center justify-center bg-slate-50 rounded-xl border border-dashed border-slate-300 cursor-grab active:cursor-grabbing touch-none overflow-hidden"
        style={{ perspective: '950px', WebkitPerspective: '950px' }}
        aria-label={isEn ? 'Interactive 3D foldable open box with base Q' : 'Διαδραστικό 3D αναδιπλούμενο ανοιχτό κουτί με βάση Q'}
      >
        <div
          style={{
            position: 'relative',
            width: `${size}px`,
            height: `${size}px`,
            transformStyle: 'preserve-3d',
            WebkitTransformStyle: 'preserve-3d',
            transform: `rotateX(${rot.x}deg) rotateZ(${rot.z}deg) translateZ(-12px)`,
            transition: isDragging ? 'none' : 'transform 260ms ease-out'
          }}
        >
          {/* Σκιά τραπεζιού κάτω από τη βάση Q */}
          <div
            style={{
              position: 'absolute',
              left: '-18px',
              top: '-18px',
              width: `${size + 36}px`,
              height: `${size + 36}px`,
              borderRadius: '14px',
              background: 'rgba(15, 23, 42, 0.08)',
              transform: 'translateZ(-18px)',
              pointerEvents: 'none'
            }}
          />

          {/* ΒΑΣΗ Q (σταθερή στο τραπέζι) */}
          <div
            style={{
              ...faceStyle,
              left: 0,
              top: 0,
              backgroundColor: '#bbf7d0',
              color: '#14532d',
              transform: 'translateZ(0px)'
            }}
          >
            Q

            {/* Έδρα P (αριστερά από τη Q -> διπλώνει 90° προς τα πάνω) */}
            <div
              style={{
                ...faceStyle,
                left: `-${size}px`,
                top: 0,
                backgroundColor: '#fef3c7',
                color: '#0f172a',
                transformOrigin: '100% 50%',
                transform: `rotateY(${angle}deg)`
              }}
            >
              P
            </div>

            {/* Έδρα R (κάτω από τη Q -> διπλώνει 90° προς τα πάνω) */}
            <div
              style={{
                ...faceStyle,
                left: 0,
                top: `${size}px`,
                backgroundColor: '#dbeafe',
                color: '#0f172a',
                transformOrigin: '50% 0%',
                transform: `rotateX(${angle}deg)`
              }}
            >
              R

              {/* Έδρα S (δεξιά από την R -> διπλώνει 90° ώστε να βρεθεί απέναντι από την P) */}
              <div
                style={{
                  ...faceStyle,
                  left: `${size}px`,
                  top: 0,
                  backgroundColor: '#f1f5f9',
                  color: '#0f172a',
                  transformOrigin: '0% 50%',
                  transform: `rotateY(-${angle}deg)`
                }}
              >
                S

                {/* Έδρα T (δεξιά από την S -> διπλώνει 90° ώστε να βρεθεί απέναντι από την R) */}
                <div
                  style={{
                    ...faceStyle,
                    left: `${size}px`,
                    top: 0,
                    backgroundColor: '#ffe4e6',
                    color: '#0f172a',
                    transformOrigin: '0% 50%',
                    transform: `rotateY(-${angle}deg)`
                  }}
                >
                  T
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Χειριστήρια */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-sans">
        <label className="flex items-center gap-2.5 w-full sm:w-auto flex-1 font-bold text-slate-700">
          <span className="whitespace-nowrap">
            {isEn ? 'Fold:' : 'Δίπλωμα:'}
          </span>
          <input
            type="range"
            min="0"
            max="100"
            value={fold}
            onChange={(e) => setFold(Number(e.target.value))}
            className="w-full accent-emerald-600 cursor-pointer"
          />
          <span className="font-mono text-emerald-700 w-9 text-right">{fold}%</span>
        </label>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFold((prev) => (prev < 50 ? 100 : 0))}
            className="px-3 py-1.5 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-black transition cursor-pointer"
          >
            {fold < 50
              ? (isEn ? 'Fold Box' : 'Δίπλωμα')
              : (isEn ? 'Flatten Net' : 'Άνοιγμα')}
          </button>
          <button
            type="button"
            onClick={resetView}
            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition cursor-pointer"
          >
            {isEn ? 'Reset View' : 'Επαναφορά'}
          </button>
        </div>
      </div>

      <p className="text-[11px] text-slate-500 text-center font-sans">
        {isEn
          ? 'Drag with mouse or finger to rotate in 3D • Drag the slider to fold/unfold.'
          : 'Σύρε με το ποντίκι ή το δάχτυλο για περιστροφή 3D • Χρησιμοποίησε τη μπάρα για δίπλωμα/άνοιγμα.'}
      </p>
    </div>
  );
}

function Cube2x2x2Q20({ isEn }) {
  const [rot, setRot] = useState({ x: -24, y: -38 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef(null);

  const unit = 56;
  const half = unit / 2;

  // Τα 2 μαύρα κυβάκια βρίσκονται στην μπροστινή στρώση (z = 1) διαγώνια:
  // Μπροστά (z=1): 2 μαύρα διαγώνια | Πίσω (z=0): 0 μαύρα (Έδρα Α)
  // Πάνω/Κάτω/Αριστερά/Δεξιά: από 1 μαύρο το καθένα
  const isBlack = (x, y, z) =>
  (x === 0 && y === 0 && z === 1) || (x === 1 && y === 1 && z === 1);


  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragRef.current = { x: e.clientX, y: e.clientY, rx: rot.x, ry: rot.y };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setRot({
      x: Math.max(-85, Math.min(85, dragRef.current.rx - dy * 0.6)),
      y: dragRef.current.ry + dx * 0.6
    });
  };

  const handlePointerUp = (e) => {
    if (dragRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch (_) {}
      dragRef.current = null;
    }
    setIsDragging(false);
  };

  const setView = (rx, ry) => {
    dragRef.current = null;
    setIsDragging(false);
    setRot({ x: rx, y: ry });
  };

  const faceBase = {
    position: 'absolute',
    width: `${unit}px`,
    height: `${unit}px`,
    border: '1.8px solid #0f172a',
    boxSizing: 'border-box',
    backfaceVisibility: 'visible',
    WebkitBackfaceVisibility: 'visible'
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4 select-none">
      {/* Περιοχή 3D περιστροφής */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full h-[220px] sm:h-[240px] flex items-center justify-center bg-slate-50 rounded-xl border border-dashed border-slate-300 cursor-grab active:cursor-grabbing touch-none overflow-hidden"
        style={{ perspective: '900px', WebkitPerspective: '900px' }}
        aria-label={isEn ? 'Interactive 3D 2x2x2 cube' : 'Διαδραστικός 3D κύβος 2×2×2'}
      >
        <div
          style={{
            position: 'relative',
            width: 0,
            height: 0,
            transformStyle: 'preserve-3d',
            WebkitTransformStyle: 'preserve-3d',
            transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
            transition: isDragging ? 'none' : 'transform 300ms ease-out'
          }}
        >
          {[0, 1].map((x) =>
            [0, 1].map((y) =>
              [0, 1].map((z) => {
                const bg = isBlack(x, y, z) ? '#334155' : '#ffffff';
                const tx = x === 0 ? -half : half;
                const ty = y === 0 ? -half : half;
                const tz = z === 0 ? -half : half;

                return (
                  <div
                    key={`${x}-${y}-${z}`}
                    style={{
                      position: 'absolute',
                      left: `-${half}px`,
                      top: `-${half}px`,
                      width: `${unit}px`,
                      height: `${unit}px`,
                      transformStyle: 'preserve-3d',
                      WebkitTransformStyle: 'preserve-3d',
                      transform: `translate3d(${tx}px, ${ty}px, ${tz}px)`
                    }}
                  >
                    <div style={{ ...faceBase, backgroundColor: bg, transform: `translateZ(${half}px)` }} />
                    <div style={{ ...faceBase, backgroundColor: bg, transform: `rotateY(180deg) translateZ(${half}px)` }} />
                    <div style={{ ...faceBase, backgroundColor: bg, transform: `rotateY(90deg) translateZ(${half}px)` }} />
                    <div style={{ ...faceBase, backgroundColor: bg, transform: `rotateY(-90deg) translateZ(${half}px)` }} />
                    <div style={{ ...faceBase, backgroundColor: bg, transform: `rotateX(90deg) translateZ(${half}px)` }} />
                    <div style={{ ...faceBase, backgroundColor: bg, transform: `rotateX(-90deg) translateZ(${half}px)` }} />
                  </div>
                );
              })
            )
          )}
        </div>
      </div>

      {/* Κουμπιά γρήγορης προβολής και των 6 εδρών */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-sans">
        <button type="button" onClick={() => setView(0, 0)} className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer">
          {isEn ? 'Front (2)' : 'Μπροστά (2)'}
        </button>
        <button type="button" onClick={() => setView(0, 180)} className="px-2.5 py-1.5 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-black cursor-pointer">
          {isEn ? 'Back / A (0)' : 'Πίσω / Α (0)'}
        </button>
        <button type="button" onClick={() => setView(-90, 0)} className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer">
          {isEn ? 'Top (1)' : 'Πάνω (1)'}
        </button>
        <button type="button" onClick={() => setView(90, 0)} className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer">
          {isEn ? 'Bottom (1)' : 'Κάτω (1)'}
        </button>
        <button type="button" onClick={() => setView(0, 90)} className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer">
          {isEn ? 'Left (1)' : 'Αριστερά (1)'}
        </button>
        <button type="button" onClick={() => setView(0, -90)} className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer">
          {isEn ? 'Right (1)' : 'Δεξιά (1)'}
        </button>
        <button type="button" onClick={() => setView(-24, -38)} className="px-2.5 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold cursor-pointer">
          {isEn ? 'Reset 3D' : 'Επαναφορά'}
        </button>
      </div>
    </div>
  );
}



function renderQuestionSvg(svgType, locale) {
  const isEn = locale === 'en';

  if (svgType === 'q1') {
    const labels = isEn ? ['A', 'B', 'C', 'D', 'E'] : ['Α', 'Β', 'Γ', 'Δ', 'Ε'];
    return (
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-3 sm:p-4 bg-slate-50 rounded-2xl border border-slate-200">
        <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex flex-col items-center">
          <span className="text-xs font-black text-slate-800 self-start mb-1">{labels[0]}</span>
          <svg viewBox="0 0 80 80" className="w-full max-w-[76px] h-auto select-none" role="img" aria-label={isEn ? 'Sign A: straight right arrow' : 'Πινακίδα Α: ευθύ βέλος δεξιά'}>
            <circle cx="40" cy="40" r="32" fill="#2563eb" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="40" cy="40" r="28" fill="none" stroke="#ffffff" strokeWidth="1.5" />
            <polygon points="58,40 42,27 42,35 22,35 22,45 42,45 42,53" fill="#ffffff" />
          </svg>
        </div>

        <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex flex-col items-center">
          <span className="text-xs font-black text-slate-800 self-start mb-1">{labels[1]}</span>
          <svg viewBox="0 0 80 80" className="w-full max-w-[76px] h-auto select-none" role="img" aria-label={isEn ? 'Sign B: no U-turn' : 'Πινακίδα Β: απαγόρευση αναστροφής'}>
            <circle cx="40" cy="40" r="32" fill="#ffffff" stroke="#dc2626" strokeWidth="6" />
            <path d="M 31 54 L 31 33 C 31 24, 49 24, 49 33 L 49 46" fill="none" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
            <polygon points="49,54 43,44 55,44" fill="#0f172a" />
            <line x1="18" y1="18" x2="62" y2="62" stroke="#dc2626" strokeWidth="5.5" strokeLinecap="round" />
          </svg>
        </div>

        <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex flex-col items-center">
          <span className="text-xs font-black text-slate-800 self-start mb-1">{labels[2]}</span>
          <svg viewBox="0 0 80 80" className="w-full max-w-[76px] h-auto select-none" role="img" aria-label={isEn ? 'Sign C: horizontal white bar on blue circle' : 'Πινακίδα Γ: οριζόντια λευκή λωρίδα σε μπλε κύκλο'}>
            <circle cx="40" cy="40" r="32" fill="#2563eb" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="40" cy="40" r="28" fill="none" stroke="#ffffff" strokeWidth="1.5" />
            <rect x="20" y="34" width="40" height="12" rx="2" fill="#ffffff" />
          </svg>
        </div>

        <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex flex-col items-center">
          <span className="text-xs font-black text-slate-800 self-start mb-1">{labels[3]}</span>
          <svg viewBox="0 0 80 80" className="w-full max-w-[76px] h-auto select-none" role="img" aria-label={isEn ? 'Sign D: curved turn right arrow' : 'Πινακίδα Δ: καμπύλο βέλος δεξιά'}>
            <circle cx="40" cy="40" r="32" fill="#2563eb" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="40" cy="40" r="28" fill="none" stroke="#ffffff" strokeWidth="1.5" />
            <path d="M 27 56 L 27 38 C 27 30, 33 26, 42 26 L 46 26" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="butt" />
            <polygon points="58,26 44,18 44,34" fill="#ffffff" />
          </svg>
        </div>

        <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex flex-col items-center col-span-2 sm:col-span-1">
          <span className="text-xs font-black text-slate-800 self-start mb-1">{labels[4]}</span>
          <svg viewBox="0 0 80 80" className="w-full max-w-[76px] h-auto select-none" role="img" aria-label={isEn ? 'Sign E: car symbol' : 'Πινακίδα Ε: σύμβολο αυτοκινήτου'}>
            <circle cx="40" cy="40" r="32" fill="#2563eb" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="40" cy="40" r="28" fill="none" stroke="#ffffff" strokeWidth="1.5" />
            <polygon points="27,36 31,26 49,26 53,36" fill="#ffffff" />
            <rect x="23" y="36" width="34" height="15" rx="3" fill="#ffffff" />
            <circle cx="29" cy="43" r="2.6" fill="#2563eb" />
            <circle cx="51" cy="43" r="2.6" fill="#2563eb" />
            <rect x="25" y="51" width="6" height="6" rx="1" fill="#ffffff" />
            <rect x="49" y="51" width="6" height="6" rx="1" fill="#ffffff" />
          </svg>
        </div>
      </div>
    );
  }

  if (svgType === 'q2') {
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 150 150" className="w-full max-w-[160px] h-auto select-none font-mono mx-auto block" role="img" aria-label={isEn ? 'Square of side 10 cm with inscribed square formed by joining midpoints' : 'Τετράγωνο πλευράς 10 cm με εγγεγραμμένο τετράγωνο από τα μέσα των πλευρών'}>
          <rect x="25" y="20" width="100" height="100" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
          <polygon points="75,20 125,70 75,120 25,70" fill="#94a3b8" stroke="#0f172a" strokeWidth="2" />
          <text x="75" y="142" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0f172a">10 cm</text>
        </svg>
      </div>
    );
  }

  if (svgType === 'q3') {
    const drawFork = (cx, key) => (
      <g key={key} transform={`translate(${cx}, 16)`}>
        <line x1="-5.5" y1="0" x2="-5.5" y2="20" stroke="#0f172a" strokeWidth="2.1" strokeLinecap="round" />
        <line x1="-1.8" y1="0" x2="-1.8" y2="20" stroke="#0f172a" strokeWidth="2.1" strokeLinecap="round" />
        <line x1="1.8" y1="0" x2="1.8" y2="20" stroke="#0f172a" strokeWidth="2.1" strokeLinecap="round" />
        <line x1="5.5" y1="0" x2="5.5" y2="20" stroke="#0f172a" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M -5.5 20 C -5.5 25, 5.5 25, 5.5 20" fill="none" stroke="#0f172a" strokeWidth="2.1" />
        <path d="M -2.2 24 L -1.4 64 L 1.4 64 L 2.2 24 Z" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.8" strokeLinejoin="round" />
      </g>
    );

    const drawKnife = (cx, key, bladeDir = 'right') => {
      const bladePath =
        bladeDir === 'right'
          ? 'M -1.5 0 C 4.5 5, 5.5 17, 2.2 26 L -1.5 26 Z'
          : 'M 1.5 0 C -4.5 5, -5.5 17, -2.2 26 L 1.5 26 Z';

      return (
        <g key={key} transform={`translate(${cx}, 16)`}>
          <path
            d={bladePath}
            fill="#cbd5e1"
            stroke="#0f172a"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M -1.4 26 L -1.1 64 L 1.1 64 L 1.4 26 Z"
            fill="#e2e8f0"
            stroke="#0f172a"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </g>
      );
    };

    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg
          viewBox="0 0 420 100"
          className="w-full max-w-[460px] h-auto select-none mx-auto block"
          role="img"
          aria-label={
            isEn
              ? 'Three plates: first with two forks, second with knives facing inward, third with knife facing left and fork on the right'
              : 'Τρία πιάτα: πρώτο με δύο πιρούνια, δεύτερο με τα μαχαίρια να κοιτούν προς τα μέσα, τρίτο με το μαχαίρι να κοιτάει αριστερά και πιρούνι δεξιά'
          }
        >
          {drawFork(22, 'p1-l')}
          <circle cx="72" cy="50" r="30" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="72" cy="50" r="22" fill="#f8fafc" stroke="#475569" strokeWidth="1.4" />
          {drawFork(122, 'p1-r')}

          {drawKnife(162, 'p2-l', 'right')}
          <circle cx="212" cy="50" r="30" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="212" cy="50" r="22" fill="#f8fafc" stroke="#475569" strokeWidth="1.4" />
          {drawKnife(262, 'p2-r', 'left')}

          {drawKnife(302, 'p3-l', 'left')}
          <circle cx="352" cy="50" r="30" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="352" cy="50" r="22" fill="#f8fafc" stroke="#475569" strokeWidth="1.4" />
          {drawFork(402, 'p3-r')}
        </svg>
      </div>
    );
  }

  if (svgType === 'q4') {
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 260 120" className="w-full max-w-[300px] h-auto select-none font-sans mx-auto block" role="img" aria-label={isEn ? 'Room layout with four beds and pillows' : 'Διάταξη δωματίου με τέσσερα κρεβάτια και μαξιλάρια'}>
          <rect x="8" y="8" width="244" height="104" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
          <rect x="20" y="18" width="84" height="34" rx="5" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.8" />
          <rect x="24" y="22" width="16" height="26" rx="3" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.4" />
          <rect x="20" y="68" width="84" height="34" rx="5" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.8" />
          <rect x="24" y="72" width="16" height="26" rx="3" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.4" />

          <rect x="156" y="18" width="84" height="34" rx="5" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.8" />
          <rect x="220" y="22" width="16" height="26" rx="3" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.4" />
          <rect x="156" y="68" width="84" height="34" rx="5" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.8" />
          <rect x="220" y="72" width="16" height="26" rx="3" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.4" />
        </svg>
      </div>
    );
  }

  if (svgType === 'q5') {
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg
          viewBox="0 0 175 110"
          className="w-full max-w-[205px] h-auto select-none font-serif mx-auto block"
          role="img"
          aria-label={
            isEn
              ? 'Paper net with squares P and Q on top row and R, S, T on bottom row'
              : 'Ανάπτυγμα χαρτιού με τετράγωνα P και Q στην πάνω σειρά και R, S, T στην κάτω σειρά'
          }
        >
          {[
            { ch: 'P', x: 16, y: 14 },
            { ch: 'Q', x: 56, y: 14 },
            { ch: 'R', x: 56, y: 54 },
            { ch: 'S', x: 96, y: 54 },
            { ch: 'T', x: 136, y: 54 }
          ].map((cell) => (
            <g key={cell.ch}>
              <rect x={cell.x} y={cell.y} width="40" height="40" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
              <text x={cell.x + 20} y={cell.y + 27} textAnchor="middle" fontSize="20" fontWeight="600" fill="#0f172a">
                {cell.ch}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (svgType === 'q6') {
    const labels = isEn ? ['A', 'B', 'C', 'D', 'E'] : ['Α', 'Β', 'Γ', 'Δ', 'Ε'];
    return (
      <div className="space-y-3 p-3 sm:p-4 bg-slate-50 rounded-2xl border border-slate-200">
        <div className="flex justify-center gap-8">
          <svg viewBox="0 0 120 40" className="w-full max-w-[140px] h-auto select-none">
            <rect x="14" y="4" width="32" height="32" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.6" />
            <rect x="74" y="4" width="32" height="32" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.6" />
          </svg>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2 border-t border-slate-200 items-center">
          <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
            <span className="text-xs font-black text-slate-800 self-start">{labels[0]}</span>
            <svg viewBox="0 0 70 75" className="w-full max-w-[70px] h-auto select-none">
              <polygon points="35,8 55,28 55,66 15,66 15,28" fill="#94a3b8"  />
            </svg>
          </div>
          <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
            <span className="text-xs font-black text-slate-800 self-start">{labels[1]}</span>
            <svg viewBox="0 0 76 76" className="w-full max-w-[72px] h-auto select-none">
              <rect x="18" y="18" width="40" height="40" fill="#94a3b8"   />
              <rect x="18" y="18" width="40" height="40" transform="rotate(45 38 38)" fill="#94a3b8"  />
            </svg>
          </div>
          <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
            <span className="text-xs font-black text-slate-800 self-start">{labels[2]}</span>
            <svg viewBox="0 0 84 60" className="w-full max-w-[80px] h-auto select-none">
              <rect x="12" y="14" width="60" height="32" fill="#94a3b8"  />
            </svg>
          </div>
          <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
            <span className="text-xs font-black text-slate-800 self-start">{labels[3]}</span>
            <svg viewBox="0 0 76 76" className="w-full max-w-[72px] h-auto select-none">
              <rect x="14" y="34" width="28" height="28" fill="#94a3b8"  />
              <rect x="34" y="14" width="28" height="28" fill="#94a3b8"  />
            </svg>
          </div>
                    {/* E: Όρθιο τετράγωνο + ίδιο τετράγωνο περιστραμμένο κατά 45° κάτω */}
          <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center col-span-2 sm:col-span-1">
            <span className="text-xs font-black text-slate-800 self-start">{labels[4]}</span>
            <svg viewBox="0 0 76 80" className="w-full max-w-[72px] h-auto select-none">
              <rect x="22" y="8" width="32" height="32" fill="#94a3b8" />
              <rect
                x="22"
                y="32"
                width="32"
                height="32"
                transform="rotate(45 38 48)"
                fill="#94a3b8"
              />
            </svg>
          </div>

        </div>
      </div>
    );
  }

    if (svgType === 'q8') {
    const ticks = Array.from({ length: 24 }, (_, i) => 16 + i * 18);
    const squirrels = [
      { label: 'V', x: 52 },
      { label: 'W', x: 142 }, // Μετακινημένο 1 θέση δεξιά
      { label: 'X', x: 232 },
      { label: 'Y', x: 322 },
      { label: 'Z', x: 394 }
    ];
    const nuts = [34, 88, 214, 268, 340, 376];
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 460 72" className="w-full max-w-[500px] h-auto select-none font-mono mx-auto block" role="img" aria-label={isEn ? 'Line with five squirrels V, W, X, Y, Z and six nuts' : 'Γραμμή με πέντε σκιούρους V, W, X, Y, Z και έξι καρύδια'}>
          <line x1="10" y1="32" x2="450" y2="32" stroke="#0f172a" strokeWidth="2" />
          {ticks.map((tx, idx) => (
            <line key={idx} x1={tx} y1="27" x2={tx} y2="37" stroke="#334155" strokeWidth="1.5" />
          ))}
          {nuts.map((nx, idx) => (
            <g key={idx} transform={`translate(${nx}, 32)`} stroke="#0f172a" strokeWidth="2.4">
              <line x1="-5" y1="-5" x2="5" y2="5" />
              <line x1="5" y1="-5" x2="-5" y2="5" />
            </g>
          ))}
          {squirrels.map((sq) => (
            <g key={sq.label}>
              <polygon points={`${sq.x},25 ${sq.x + 7},32 ${sq.x},39 ${sq.x - 7},32`} fill="#0f172a" />
              <text x={sq.x} y="56" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0f172a">{sq.label}</text>
            </g>
          ))}
        </svg>
      </div>
    );
  }


    if (svgType === 'q14') {
    // Αρχικό ορθογώνιο PQRS: x in [76, 186], y in [56, 132]
    const rx = 76;
    const ry = 56;
    const rw = 110;
    const rh = 76;

    // Προστιθέμενα ορθογώνια κεντραρισμένα στις κορυφές P(rx,ry), Q(rx,ry+rh), S(rx+rw,ry)
    const rects = [
      { id: 'P', cx: rx, cy: ry, w: 56, h: 68 },          // πάνω αριστερά
      { id: 'Q', cx: rx, cy: ry + rh, w: 58, h: 42 },     // κάτω αριστερά
      { id: 'S', cx: rx + rw, cy: ry, w: 50, h: 36 }      // πάνω δεξιά
    ];

    // Εξωτερικό περίγραμμα του νέου σχήματος (συνεχής διαδρομή με παχιά γραμμή)
    const outerOutline = [
      `M ${rx - 28} ${ry + 34}`,
      `L ${rx - 28} ${ry - 34}`,
      `L ${rx + 28} ${ry - 34}`,
      `L ${rx + 28} ${ry - 18}`,
      `L ${rx + rw - 25} ${ry - 18}`,
      `L ${rx + rw + 25} ${ry - 18}`,
      `L ${rx + rw + 25} ${ry + 18}`,
      `L ${rx + rw} ${ry + 18}`,
      `L ${rx + rw} ${ry + rh}`,
      `L ${rx + 29} ${ry + rh}`,
      `L ${rx + 29} ${ry + rh + 21}`,
      `L ${rx - 29} ${ry + rh + 21}`,
      `L ${rx - 29} ${ry + rh - 21}`,
      `L ${rx} ${ry + rh - 21}`,
      `L ${rx} ${ry + 34}`,
      'Z'
    ].join(' ');

    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg
          viewBox="0 0 250 185"
          className="w-full max-w-[270px] h-auto select-none font-serif italic mx-auto block"
          role="img"
          aria-label={
            isEn
              ? 'Rectangle PQRS with three rectangles centered at vertices P, Q, and S'
              : 'Ορθογώνιο PQRS με τρία ορθογώνια κεντραρισμένα στις κορυφές P, Q και S'
          }
        >
          {/* Αρχικό ορθογώνιο PQRS */}
          <rect
            x={rx}
            y={ry}
            width={rw}
            height={rh}
            fill="#ffffff"
            stroke="#0f172a"
            strokeWidth="1.5"
          />

          {/* Τρία ορθογώνια κεντραρισμένα στις κορυφές P, Q, S */}
          {rects.map((r) => (
            <rect
              key={r.id}
              x={r.cx - r.w / 2}
              y={r.cy - r.h / 2}
              width={r.w}
              height={r.h}
              fill="#f8fafc"
              fillOpacity="0.65"
              stroke="#0f172a"
              strokeWidth="1.5"
            />
          ))}

          {/* Εξωτερικό περίγραμμα του νέου σχήματος */}
          <path
            d={outerOutline}
            fill="none"
            stroke="#0f172a"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />

          {/* Ετικέτες κορυφών */}
          <text x={rx - 18} y={ry - 6} fontSize="15" fontWeight="700" fill="#0f172a">P</text>
          <text x={rx - 20} y={ry + rh + 12} fontSize="15" fontWeight="700" fill="#0f172a">Q</text>
          <text x={rx + rw + 6} y={ry + rh + 14} fontSize="15" fontWeight="700" fill="#0f172a">R</text>
          <text x={rx + rw + 10} y={ry + 6} fontSize="15" fontWeight="700" fill="#0f172a">S</text>
        </svg>
      </div>
    );
  }


  if (svgType === 'q16') {
    return (
      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 80 70" className="w-full max-w-[85px] h-auto select-none" role="img" aria-label={isEn ? 'L-shaped piece of 4 unit squares' : 'Σχήμα τεσσάρων τετραγωνιδίων'}>
          <rect x="14" y="10" width="20" height="20" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2" />
          <rect x="14" y="30" width="20" height="20" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2" />
          <rect x="34" y="30" width="20" height="20" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2" />
          <rect x="54" y="30" width="20" height="20" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2" />
        </svg>
        <svg viewBox="0 0 115 115" className="w-full max-w-[125px] h-auto select-none" role="img" aria-label={isEn ? '5 by 5 square grid' : 'Τετράγωνο πλέγμα 5 επί 5'}>
          {Array.from({ length: 5 }).map((_, r) =>
            Array.from({ length: 5 }).map((__, c) => (
              <rect key={`${r}-${c}`} x={8 + c * 20} y={8 + r * 20} width="20" height="20" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.6" />
            ))
          )}
        </svg>
      </div>
    );
  }

  if (svgType === 'q18') {
    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 210 155" className="w-full max-w-[230px] h-auto select-none mx-auto block" role="img" aria-label={isEn ? 'Arrangement of seven equilateral triangular tiles' : 'Διάταξη επτά ισόπλευρων τριγωνικών πλακιδίων'}>
          <polygon points="36,52 62,14 88,52" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.8" />
          <polygon points="62,14 114,14 88,52" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.8" />
          <polygon points="114,14 140,52 88,52" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.8" />
          <polygon points="88,52 140,52 114,90" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.8" />
          <polygon points="140,52 192,52 166,90" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.8" />
          <polygon points="114,90 166,90 140,128" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.8" />
          <polygon points="140,52 166,90 114,90" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.6" />
        </svg>
      </div>
    );
  }

  if (svgType === 'q20') {
    const faces = [
      [1, 0, 0, 1],
      [0, 0, 1, 0],
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 1]
    ];
    const opts = [
      [0, 0, 0, 0],
      [0, 0, 1, 0],
      [0, 1, 0, 1],
      [0, 1, 1, 0],
      [0, 1, 1, 1]
    ];
    const labels = isEn ? ['A', 'B', 'C', 'D', 'E'] : ['Α', 'Β', 'Γ', 'Δ', 'Ε'];
    return (
      <div className="space-y-3 p-3 sm:p-4 bg-slate-50 rounded-2xl border border-slate-200">
        <div className="flex flex-wrap justify-center gap-3">
          {faces.map((f, idx) => (
            <svg key={idx} viewBox="0 0 44 44" className="w-11 h-11 select-none">
              {[0, 1].map((r) =>
                [0, 1].map((c) => {
                  const isBlack = f[r * 2 + c] === 1;
                  return (
                    <rect
                      key={`${r}-${c}`}
                      x={4 + c * 18}
                      y={4 + r * 18}
                      width="18"
                      height="18"
                      fill={isBlack ? '#334155' : '#ffffff'}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                  );
                })
              )}
            </svg>
          ))}
        </div>
        <div className="grid grid-cols-5 gap-2 pt-2 border-t border-slate-200">
          {opts.map((o, idx) => (
            <div key={idx} className="bg-white p-1.5 rounded-xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-black text-slate-700 mb-1">{labels[idx]}</span>
              <svg viewBox="0 0 44 44" className="w-10 h-10 select-none">
                {[0, 1].map((r) =>
                  [0, 1].map((c) => {
                    const isBlack = o[r * 2 + c] === 1;
                    return (
                      <rect
                        key={`${r}-${c}`}
                        x={4 + c * 18}
                        y={4 + r * 18}
                        width="18"
                        height="18"
                        fill={isBlack ? '#334155' : '#ffffff'}
                        stroke="#0f172a"
                        strokeWidth="1.5"
                      />
                    );
                  })
                )}
              </svg>
            </div>
          ))}
        </div>
      </div>
    );
  }

    if (svgType === 'q22') {
    const cx = 130;
    const cy = 128;
    const r = 92; // ακτίνα κορυφών του κανονικού πενταγώνου
    const nodeR = 21;

    // 5 κορυφές του κανονικού πενταγώνου (ξεκινώντας από πάνω: -90°, βήμα 72°)
    const vertices = Array.from({ length: 5 }, (_, i) => {
      const angle = (-90 + i * 72) * (Math.PI / 180);
      return {
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle)
      };
    });

    // 10 κόμβοι δεξιόστροφα: εναλλάξ κορυφή, μέσο πλευράς
    const labels = [
      { label: '7', empty: false },
      { label: '', empty: true },
      { label: 'X', empty: false, italic: true },
      { label: '2', empty: false },
      { label: '', empty: true },
      { label: '6', empty: false },
      { label: '', empty: true },
      { label: '1', empty: false },
      { label: '', empty: true },
      { label: '3', empty: false }
    ];

    const coords = labels.map((item, i) => {
      const vIdx = Math.floor(i / 2);
      if (i % 2 === 0) {
        // Κορυφή πενταγώνου
        return { ...item, x: vertices[vIdx].x, y: vertices[vIdx].y };
      }
      // Μέσο πλευράς ανάμεσα στη vIdx και στην επόμενη κορυφή
      const nextIdx = (vIdx + 1) % 5;
      return {
        ...item,
        x: (vertices[vIdx].x + vertices[nextIdx].x) / 2,
        y: (vertices[vIdx].y + vertices[nextIdx].y) / 2
      };
    });

    const pentagonPoints = vertices.map((v) => `${v.x.toFixed(2)},${v.y.toFixed(2)}`).join(' ');

    return (
      <div className="flex justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg
          viewBox="0 0 260 250"
          className="w-full max-w-[290px] h-auto select-none mx-auto block font-serif"
          role="img"
          aria-label={
            isEn
              ? 'Regular pentagon with 10 circles on its vertices and midpoints containing 7, X, 2, 6, 1, 3'
              : 'Κανονικό πεντάγωνο με 10 κύκλους στις κορυφές και στα μέσα των πλευρών με τους αριθμούς 7, X, 2, 6, 1, 3'
          }
        >
          {/* Περίγραμμα πενταγώνου από κάτω */}
          <polygon
            points={pentagonPoints}
            fill="none"
            stroke="#0f172a"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* 10 κυκλάκια από πάνω */}
          {coords.map((p, i) => (
            <g key={`node-${i}`}>
              <circle
                cx={p.x}
                cy={p.y}
                r={nodeR}
                fill={p.label === 'X' ? '#f8fafc' : '#ffffff'}
                stroke="#0f172a"
                strokeWidth="2.1"
              />
              {!p.empty && (
                <text
                  x={p.x}
                  y={p.y + 7.5}
                  textAnchor="middle"
                  fontSize="22"
                  fontStyle={p.italic ? 'italic' : 'normal'}
                  fontWeight={p.italic ? '700' : '500'}
                  fill="#0f172a"
                >
                  {p.label}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
    );
  }


  return null;
}

function getQuestionsJuniorKangaroo2025(locale) {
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
        ? 'Which of the following traffic signs has the greatest number of lines of symmetry?'
        : 'Ποια από τις παρακάτω πινακίδες κυκλοφορίας έχει τον μεγαλύτερο αριθμό αξόνων συμμετρίας;',
      options: isEn
        ? [
            { key: 'A', label: 'Sign A', raw: 'A' },
            { key: 'B', label: 'Sign B', raw: 'B' },
            { key: 'C', label: 'Sign C', raw: 'C' },
            { key: 'D', label: 'Sign D', raw: 'D' },
            { key: 'E', label: 'Sign E', raw: 'E' }
          ]
        : [
            { key: 'A', label: 'Πινακίδα Α', raw: 'Α' },
            { key: 'B', label: 'Πινακίδα Β', raw: 'Β' },
            { key: 'Γ', label: 'Πινακίδα Γ', raw: 'Γ' },
            { key: 'Δ', label: 'Πινακίδα Δ', raw: 'Δ' },
            { key: 'E', label: 'Πινακίδα Ε', raw: 'Ε' }
          ],
      correctRaw: isEn ? 'C' : 'Γ',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Signs <strong>B</strong> and <strong>D</strong> have <strong>0</strong> lines of symmetry.</div>
          <div>2. Signs <strong>A</strong> (horizontal axis) and <strong>E</strong> (vertical axis) each have <strong>1</strong> line of symmetry.</div>
          <div>3. Sign <strong>C</strong> has <strong className="text-emerald-700">2</strong> lines of symmetry (both horizontal and vertical), so it has the greatest number (Choice <strong>C</strong>).</div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2 font-sans">
            <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-black text-slate-700 self-start">A • 1 axis</span>
              <svg viewBox="0 0 80 80" className="w-full max-w-[74px] h-auto select-none mt-1">
                <circle cx="40" cy="40" r="30" fill="#2563eb" stroke="#0f172a" strokeWidth="2" />
                <polygon points="56,40 42,28 42,35 24,35 24,45 42,45 42,52" fill="#ffffff" />
                <line x1="6" y1="40" x2="74" y2="40" stroke="#dc2626" strokeWidth="2.2" strokeDasharray="4 2.5" />
              </svg>
            </div>
            <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-black text-slate-700 self-start">B • 0 axes</span>
              <svg viewBox="0 0 80 80" className="w-full max-w-[74px] h-auto select-none mt-1">
                <circle cx="40" cy="40" r="30" fill="#ffffff" stroke="#dc2626" strokeWidth="5" />
                <path d="M 32 53 L 32 34 C 32 26, 48 26, 48 34 L 48 45" fill="none" stroke="#0f172a" strokeWidth="4" />
                <polygon points="48,53 43,44 53,44" fill="#0f172a" />
                <line x1="20" y1="20" x2="60" y2="60" stroke="#dc2626" strokeWidth="4.5" />
              </svg>
            </div>
            <div className="bg-emerald-50/70 p-2 rounded-xl border border-emerald-300 flex flex-col items-center">
              <span className="text-[11px] font-black text-emerald-800 self-start">C ✓ • 2 axes</span>
              <svg viewBox="0 0 80 80" className="w-full max-w-[74px] h-auto select-none mt-1">
                <circle cx="40" cy="40" r="30" fill="#2563eb" stroke="#0f172a" strokeWidth="2" />
                <rect x="21" y="34" width="38" height="12" rx="2" fill="#ffffff" />
                <line x1="6" y1="40" x2="74" y2="40" stroke="#dc2626" strokeWidth="2.2" strokeDasharray="4 2.5" />
                <line x1="40" y1="6" x2="40" y2="74" stroke="#dc2626" strokeWidth="2.2" strokeDasharray="4 2.5" />
              </svg>
            </div>
            <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-black text-slate-700 self-start">D • 0 axes</span>
              <svg viewBox="0 0 80 80" className="w-full max-w-[74px] h-auto select-none mt-1">
                <circle cx="40" cy="40" r="30" fill="#2563eb" stroke="#0f172a" strokeWidth="2" />
                <path d="M 28 54 L 28 38 C 28 31, 33 27, 41 27 L 45 27" fill="none" stroke="#ffffff" strokeWidth="6" />
                <polygon points="56,27 44,20 44,34" fill="#ffffff" />
              </svg>
            </div>
            <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center col-span-2 sm:col-span-1">
              <span className="text-[11px] font-black text-slate-700 self-start">E • 1 axis</span>
              <svg viewBox="0 0 80 80" className="w-full max-w-[74px] h-auto select-none mt-1">
                <circle cx="40" cy="40" r="30" fill="#2563eb" stroke="#0f172a" strokeWidth="2" />
                <polygon points="28,36 32,27 48,27 52,36" fill="#ffffff" />
                <rect x="24" y="36" width="32" height="14" rx="2.5" fill="#ffffff" />
                <circle cx="30" cy="43" r="2.3" fill="#2563eb" />
                <circle cx="50" cy="43" r="2.3" fill="#2563eb" />
                <rect x="26" y="50" width="5.5" height="5.5" fill="#ffffff" />
                <rect x="48.5" y="50" width="5.5" height="5.5" fill="#ffffff" />
                <line x1="40" y1="6" x2="40" y2="74" stroke="#dc2626" strokeWidth="2.2" strokeDasharray="4 2.5" />
              </svg>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Οι πινακίδες <strong>Β</strong> και <strong>Δ</strong> έχουν <strong>0</strong> άξονες συμμετρίας.</div>
          <div>2. Οι πινακίδες <strong>Α</strong> (οριζόντιος άξονας) και <strong>Ε</strong> (κατακόρυφος άξονας) έχουν από <strong>1</strong> άξονα συμμετρίας.</div>
          <div>3. Η πινακίδα <strong>Γ</strong> έχει <strong className="text-emerald-700">2</strong> άξονες συμμετρίας (οριζόντιο και κατακόρυφο), άρα έχει τον μεγαλύτερο αριθμό (Επιλογή <strong>Γ</strong>).</div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2 font-sans">
            <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-black text-slate-700 self-start">Α • 1 άξονας</span>
              <svg viewBox="0 0 80 80" className="w-full max-w-[74px] h-auto select-none mt-1">
                <circle cx="40" cy="40" r="30" fill="#2563eb" stroke="#0f172a" strokeWidth="2" />
                <polygon points="56,40 42,28 42,35 24,35 24,45 42,45 42,52" fill="#ffffff" />
                <line x1="6" y1="40" x2="74" y2="40" stroke="#dc2626" strokeWidth="2.2" strokeDasharray="4 2.5" />
              </svg>
            </div>
            <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-black text-slate-700 self-start">Β • 0 άξονες</span>
              <svg viewBox="0 0 80 80" className="w-full max-w-[74px] h-auto select-none mt-1">
                <circle cx="40" cy="40" r="30" fill="#ffffff" stroke="#dc2626" strokeWidth="5" />
                <path d="M 32 53 L 32 34 C 32 26, 48 26, 48 34 L 48 45" fill="none" stroke="#0f172a" strokeWidth="4" />
                <polygon points="48,53 43,44 53,44" fill="#0f172a" />
                <line x1="20" y1="20" x2="60" y2="60" stroke="#dc2626" strokeWidth="4.5" />
              </svg>
            </div>
            <div className="bg-emerald-50/70 p-2 rounded-xl border border-emerald-300 flex flex-col items-center">
              <span className="text-[11px] font-black text-emerald-800 self-start">Γ ✓ • 2 άξονες</span>
              <svg viewBox="0 0 80 80" className="w-full max-w-[74px] h-auto select-none mt-1">
                <circle cx="40" cy="40" r="30" fill="#2563eb" stroke="#0f172a" strokeWidth="2" />
                <rect x="21" y="34" width="38" height="12" rx="2" fill="#ffffff" />
                <line x1="6" y1="40" x2="74" y2="40" stroke="#dc2626" strokeWidth="2.2" strokeDasharray="4 2.5" />
                <line x1="40" y1="6" x2="40" y2="74" stroke="#dc2626" strokeWidth="2.2" strokeDasharray="4 2.5" />
              </svg>
            </div>
            <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center">
              <span className="text-[11px] font-black text-slate-700 self-start">Δ • 0 άξονες</span>
              <svg viewBox="0 0 80 80" className="w-full max-w-[74px] h-auto select-none mt-1">
                <circle cx="40" cy="40" r="30" fill="#2563eb" stroke="#0f172a" strokeWidth="2" />
                <path d="M 28 54 L 28 38 C 28 31, 33 27, 41 27 L 45 27" fill="none" stroke="#ffffff" strokeWidth="6" />
                <polygon points="56,27 44,20 44,34" fill="#ffffff" />
              </svg>
            </div>
            <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col items-center col-span-2 sm:col-span-1">
              <span className="text-[11px] font-black text-slate-700 self-start">Ε • 1 άξονας</span>
              <svg viewBox="0 0 80 80" className="w-full max-w-[74px] h-auto select-none mt-1">
                <circle cx="40" cy="40" r="30" fill="#2563eb" stroke="#0f172a" strokeWidth="2" />
                <polygon points="28,36 32,27 48,27 52,36" fill="#ffffff" />
                <rect x="24" y="36" width="32" height="14" rx="2.5" fill="#ffffff" />
                <circle cx="30" cy="43" r="2.3" fill="#2563eb" />
                <circle cx="50" cy="43" r="2.3" fill="#2563eb" />
                <rect x="26" y="50" width="5.5" height="5.5" fill="#ffffff" />
                <rect x="48.5" y="50" width="5.5" height="5.5" fill="#ffffff" />
                <line x1="40" y1="6" x2="40" y2="74" stroke="#dc2626" strokeWidth="2.2" strokeDasharray="4 2.5" />
              </svg>
            </div>
          </div>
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
        ? 'Joseph draws a square with side-length 10 cm. He joins the midpoints of the sides to make a smaller square, as shown in the diagram. What is the area, in cm², of the smaller square?'
        : 'Ο Τζόζεφ σχεδιάζει ένα τετράγωνο με μήκος πλευράς 10 cm. Ενώνει τα μέσα των πλευρών του για να σχηματίσει ένα μικρότερο τετράγωνο, όπως φαίνεται στο διάγραμμα. Ποιο είναι το εμβαδόν, σε cm², του μικρότερου τετραγώνου;',
      options: [
        { key: 'A', label: '10', raw: '10' },
        { key: 'B', label: '20', raw: '20' },
        { key: isEn ? 'C' : 'Γ', label: '30', raw: '30' },
        { key: isEn ? 'D' : 'Δ', label: '40', raw: '40' },
        { key: 'E', label: '50', raw: '50' }
      ],
      correctRaw: '50',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Each vertex of the smaller square is at the midpoint of a side, so it is <strong>5 cm</strong> from the corners of the 10 cm square.</div>
          <div>2. This forms four equal right-angled triangles, each with area <Frac num="1" den="2" /> · 5 · 5 ＝ <strong>12.5 cm²</strong>.</div>
          <div>3. Area of smaller square ＝ 10 · 10 － 4 · 12.5 ＝ 100 － 50 ＝ <strong className="text-emerald-700">50 cm²</strong> (Choice <strong>E</strong>).</div>

          <svg viewBox="0 0 180 175" className="w-full max-w-[190px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans">
            <rect x="30" y="24" width="120" height="120" fill="#fef3c7" stroke="#0f172a" strokeWidth="2" />
            <polygon points="90,24 150,84 90,144 30,84" fill="#bbf7d0" stroke="#0f172a" strokeWidth="2" />
            <text x="51" y="47" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#92400e">12.5</text>
            <text x="129" y="47" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#92400e">12.5</text>
            <text x="51" y="128" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#92400e">12.5</text>
            <text x="129" y="128" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#92400e">12.5</text>
            <text x="90" y="88" textAnchor="middle" fontSize="13" fontWeight="900" fill="#15803d">50 cm²</text>
            <text x="60" y="16" textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">5 cm</text>
            <text x="120" y="16" textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">5 cm</text>
            <text x="14" y="56" textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">5</text>
            <text x="14" y="116" textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">5</text>
            <text x="90" y="164" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0f172a">10 cm</text>
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Κάθε κορυφή του μικρότερου τετραγώνου είναι στο μέσο μιας πλευράς, άρα απέχει <strong>5 cm</strong> από τις γωνίες του μεγάλου τετραγώνου των 10 cm.</div>
          <div>2. Έτσι σχηματίζονται τέσσερα ίσα ορθογώνια τρίγωνα, με εμβαδόν <Frac num="1" den="2" /> · 5 · 5 ＝ <strong>12,5 cm²</strong> το καθένα.</div>
          <div>3. Εμβαδόν μικρότερου τετραγώνου ＝ 10 · 10 － 4 · 12,5 ＝ 100 － 50 ＝ <strong className="text-emerald-700">50 cm²</strong> (Επιλογή <strong>Ε</strong>).</div>

          <svg viewBox="0 0 180 175" className="w-full max-w-[190px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans">
            <rect x="30" y="24" width="120" height="120" fill="#fef3c7" stroke="#0f172a" strokeWidth="2" />
            <polygon points="90,24 150,84 90,144 30,84" fill="#bbf7d0" stroke="#0f172a" strokeWidth="2" />
            <text x="51" y="47" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#92400e">12,5</text>
            <text x="129" y="47" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#92400e">12,5</text>
            <text x="51" y="128" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#92400e">12,5</text>
            <text x="129" y="128" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#92400e">12,5</text>
            <text x="90" y="88" textAnchor="middle" fontSize="13" fontWeight="900" fill="#15803d">50 cm²</text>
            <text x="60" y="16" textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">5 cm</text>
            <text x="120" y="16" textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">5 cm</text>
            <text x="14" y="56" textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">5</text>
            <text x="14" y="116" textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">5</text>
            <text x="90" y="164" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0f172a">10 cm</text>
          </svg>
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
        ? 'Millie’s mother likes her to set the table with a knife on the right-hand side of the plate and a fork on the left-hand side. Starting with the arrangement in the diagram, what is the smallest number of times Millie needs to swap the positions of a knife and a fork in order to satisfy her mother?'
        : 'Στη μητέρα της Μίλι αρέσει εκείνη να στρώνει το τραπέζι βάζοντας ένα μαχαίρι στη δεξιά πλευρά του πιάτου και ένα πιρούνι στην αριστερή πλευρά. Ξεκινώντας από τη διάταξη του διαγράμματος, ποιος είναι ο μικρότερος αριθμός φορών που πρέπει η Μίλι να ανταλλάξει τις θέσεις ενός μαχαιριού και ενός πιρουνιού ώστε να ικανοποιήσει τη μητέρα της;',
      options: [
        { key: 'A', label: '1', raw: '1' },
        { key: 'B', label: '2', raw: '2' },
        { key: isEn ? 'C' : 'Γ', label: '3', raw: '3' },
        { key: isEn ? 'D' : 'Δ', label: '5', raw: '5' },
        { key: 'E', label: '6', raw: '6' }
      ],
      correctRaw: '2',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Four items of cutlery are in the wrong place: the <strong>right fork</strong> on plate 1, the <strong>left knife</strong> on plate 2, and both the <strong>knife and fork</strong> on plate 3.</div>
          <div>2. Each swap fixes at most 2 misplaced items, so at least <Frac num="4" den="2" /> ＝ <strong className="text-emerald-700">2</strong> swaps are needed: <strong>Swap ①</strong> exchanges the right fork of plate 1 with the left knife of plate 2, and <strong>Swap ②</strong> exchanges the knife and fork of plate 3 (Choice <strong>B</strong>).</div>

          <svg
            viewBox="0 0 520 175"
            className="w-full max-w-[540px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Diagram showing the two swaps needed to set all three plates correctly"
          >
            <defs>
              <marker id="swapArr1En" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626" />
              </marker>
              <marker id="swapArr2En" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563eb" />
              </marker>
            </defs>

            <text x="260" y="18" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#0f172a">
              2 Swaps: ① Right Fork (Plate 1) ↔ Left Knife (Plate 2)  |  ② Knife ↔ Fork (Plate 3)
            </text>

            <g transform="translate(0, 26)">
              <g transform="translate(28, 6)" stroke="#15803d">
                <line x1="-4" y1="0" x2="-4" y2="14" strokeWidth="1.8" />
                <line x1="0" y1="0" x2="0" y2="14" strokeWidth="1.8" />
                <line x1="4" y1="0" x2="4" y2="14" strokeWidth="1.8" />
                <line x1="0" y1="14" x2="0" y2="46" strokeWidth="2.6" />
              </g>
              <circle cx="74" cy="34" r="22" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.8" />
              <g transform="translate(120, 6)" stroke="#dc2626">
                <line x1="-4" y1="0" x2="-4" y2="14" strokeWidth="1.8" />
                <line x1="0" y1="0" x2="0" y2="14" strokeWidth="1.8" />
                <line x1="4" y1="0" x2="4" y2="14" strokeWidth="1.8" />
                <line x1="0" y1="14" x2="0" y2="46" strokeWidth="2.6" />
              </g>
              <text x="74" y="72" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#334155">Plate 1</text>
            </g>

            <g transform="translate(0, 26)">
              <g transform="translate(192, 6)">
                <path d="M -1 0 C 4 4, 4 13, 1.5 18 L -1 18 Z" fill="#fca5a5" stroke="#dc2626" strokeWidth="1.6" />
                <line x1="0" y1="18" x2="0" y2="52" stroke="#dc2626" strokeWidth="2.6" />
              </g>
              <circle cx="238" cy="34" r="22" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.8" />
              <g transform="translate(284, 6)">
                <path d="M 1 0 C -4 4, -4 13, -1.5 18 L 1 18 Z" fill="#bbf7d0" stroke="#15803d" strokeWidth="1.6" />
                <line x1="0" y1="18" x2="0" y2="52" stroke="#15803d" strokeWidth="2.6" />
              </g>
              <text x="238" y="72" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#334155">Plate 2</text>
            </g>

            <g transform="translate(0, 26)">
              <g transform="translate(356, 6)">
                <path d="M 1 0 C -4 4, -4 13, -1.5 18 L 1 18 Z" fill="#bfdbfe" stroke="#2563eb" strokeWidth="1.6" />
                <line x1="0" y1="18" x2="0" y2="52" stroke="#2563eb" strokeWidth="2.6" />
              </g>
              <circle cx="402" cy="34" r="22" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.8" />
              <g transform="translate(448, 6)" stroke="#2563eb">
                <line x1="-4" y1="0" x2="-4" y2="14" strokeWidth="1.8" />
                <line x1="0" y1="0" x2="0" y2="14" strokeWidth="1.8" />
                <line x1="4" y1="0" x2="4" y2="14" strokeWidth="1.8" />
                <line x1="0" y1="14" x2="0" y2="46" strokeWidth="2.6" />
              </g>
              <text x="402" y="72" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#334155">Plate 3</text>
            </g>

            <path
              d="M 120 106 C 120 138, 192 138, 192 106"
              fill="none"
              stroke="#dc2626"
              strokeWidth="2.2"
              markerStart="url(#swapArr1En)"
              markerEnd="url(#swapArr1En)"
            />
            <rect x="145" y="120" width="22" height="16" rx="4" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.2" />
            <text x="156" y="132" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#b91c1c">①</text>

            <path
              d="M 356 106 C 356 138, 448 138, 448 106"
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.2"
              markerStart="url(#swapArr2En)"
              markerEnd="url(#swapArr2En)"
            />
            <rect x="391" y="120" width="22" height="16" rx="4" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.2" />
            <text x="402" y="132" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#1d4ed8">②</text>

            <rect x="40" y="146" width="440" height="22" rx="6" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.2" />
            <text x="260" y="161" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#166534">
              After 2 swaps: Every plate has Fork (left) • Plate • Knife (right) ✓
            </text>
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Τέσσερα μαχαιροπίρουνα βρίσκονται σε λάθος θέση: το <strong>δεξί πιρούνι</strong> στο 1ο πιάτο, το <strong>αριστερό μαχαίρι</strong> στο 2ο πιάτο και το <strong>μαχαίρι με το πιρούνι</strong> στο 3ο πιάτο.</div>
          <div>2. Κάθε ανταλλαγή διορθώνει το πολύ 2 θέσεις, άρα χρειάζονται τουλάχιστον <Frac num="4" den="2" /> ＝ <strong className="text-emerald-700">2</strong> αλλαγές: η <strong>Αλλαγή ①</strong> ανταλλάσσει το δεξί πιρούνι του 1ου πιάτου με το αριστερό μαχαίρι του 2ου πιάτου, και η <strong>Αλλαγή ②</strong> ανταλλάσσει το μαχαίρι και το πιρούνι του 3ου πιάτου (Επιλογή <strong>Β</strong>).</div>

          <svg
            viewBox="0 0 520 175"
            className="w-full max-w-[540px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Διάγραμμα που δείχνει τις δύο αλλαγές για το σωστό στρώσιμο των τριών πιάτων"
          >
            <defs>
              <marker id="swapArr1El" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626" />
              </marker>
              <marker id="swapArr2El" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563eb" />
              </marker>
            </defs>

            <text x="260" y="18" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#0f172a">
              2 Αλλαγές: ① Δεξί Πιρούνι (1ο) ↔ Αριστερό Μαχαίρι (2ο)  |  ② Μαχαίρι ↔ Πιρούνι (3ο)
            </text>

            <g transform="translate(0, 26)">
              <g transform="translate(28, 6)" stroke="#15803d">
                <line x1="-4" y1="0" x2="-4" y2="14" strokeWidth="1.8" />
                <line x1="0" y1="0" x2="0" y2="14" strokeWidth="1.8" />
                <line x1="4" y1="0" x2="4" y2="14" strokeWidth="1.8" />
                <line x1="0" y1="14" x2="0" y2="46" strokeWidth="2.6" />
              </g>
              <circle cx="74" cy="34" r="22" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.8" />
              <g transform="translate(120, 6)" stroke="#dc2626">
                <line x1="-4" y1="0" x2="-4" y2="14" strokeWidth="1.8" />
                <line x1="0" y1="0" x2="0" y2="14" strokeWidth="1.8" />
                <line x1="4" y1="0" x2="4" y2="14" strokeWidth="1.8" />
                <line x1="0" y1="14" x2="0" y2="46" strokeWidth="2.6" />
              </g>
              <text x="74" y="72" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#334155">1ο Πιάτο</text>
            </g>

            <g transform="translate(0, 26)">
              <g transform="translate(192, 6)">
                <path d="M -1 0 C 4 4, 4 13, 1.5 18 L -1 18 Z" fill="#fca5a5" stroke="#dc2626" strokeWidth="1.6" />
                <line x1="0" y1="18" x2="0" y2="52" stroke="#dc2626" strokeWidth="2.6" />
              </g>
              <circle cx="238" cy="34" r="22" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.8" />
              <g transform="translate(284, 6)">
                <path d="M 1 0 C -4 4, -4 13, -1.5 18 L 1 18 Z" fill="#bbf7d0" stroke="#15803d" strokeWidth="1.6" />
                <line x1="0" y1="18" x2="0" y2="52" stroke="#15803d" strokeWidth="2.6" />
              </g>
              <text x="238" y="72" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#334155">2ο Πιάτο</text>
            </g>

            <g transform="translate(0, 26)">
              <g transform="translate(356, 6)">
                <path d="M 1 0 C -4 4, -4 13, -1.5 18 L 1 18 Z" fill="#bfdbfe" stroke="#2563eb" strokeWidth="1.6" />
                <line x1="0" y1="18" x2="0" y2="52" stroke="#2563eb" strokeWidth="2.6" />
              </g>
              <circle cx="402" cy="34" r="22" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.8" />
              <g transform="translate(448, 6)" stroke="#2563eb">
                <line x1="-4" y1="0" x2="-4" y2="14" strokeWidth="1.8" />
                <line x1="0" y1="0" x2="0" y2="14" strokeWidth="1.8" />
                <line x1="4" y1="0" x2="4" y2="14" strokeWidth="1.8" />
                <line x1="0" y1="14" x2="0" y2="46" strokeWidth="2.6" />
              </g>
              <text x="402" y="72" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#334155">3ο Πιάτο</text>
            </g>

            <path
              d="M 120 106 C 120 138, 192 138, 192 106"
              fill="none"
              stroke="#dc2626"
              strokeWidth="2.2"
              markerStart="url(#swapArr1El)"
              markerEnd="url(#swapArr1El)"
            />
            <rect x="145" y="120" width="22" height="16" rx="4" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.2" />
            <text x="156" y="132" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#b91c1c">①</text>

            <path
              d="M 356 106 C 356 138, 448 138, 448 106"
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.2"
              markerStart="url(#swapArr2El)"
              markerEnd="url(#swapArr2El)"
            />
            <rect x="391" y="120" width="22" height="16" rx="4" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.2" />
            <text x="402" y="132" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#1d4ed8">②</text>

            <rect x="40" y="146" width="440" height="22" rx="6" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.2" />
            <text x="260" y="161" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#166534">
              Μετά από 2 αλλαγές: Και στα 3 πιάτα Πιρούνι (αριστερά) • Πιάτο • Μαχαίρι (δεξιά) ✓
            </text>
          </svg>
        </div>
      )
    },
    {
      id: 4,
      officialNumber: 4,
      group: sec1,
      points: 5,
      hasSvg: 'q4',
      promptText: isEn
        ? 'On the left-hand side of the room, Jia and Lottie are sleeping with their heads on the pillows and facing each other. On the right-hand side of the room, Anaya and Isla are sleeping with their heads on the pillows with their backs to each other. How many of the girls are sleeping with their right ear on their pillow?'
        : 'Στην αριστερή πλευρά του δωματίου, η Τζία και η Λότι κοιμούνται με το κεφάλι τους στα μαξιλάρια και κοιτάζονται μεταξύ τους. Στη δεξιά πλευρά του δωματίου, η Ανάγια και η Ίσλα κοιμούνται με το κεφάλι τους στα μαξιλάρια έχοντας γυρισμένες τις πλάτες τους η μία στην άλλη. Πόσα από τα κορίτσια κοιμούνται έχοντας το δεξί τους αυτί πάνω στο μαξιλάρι τους;',
      options: [
        { key: 'A', label: '0', raw: '0' },
        { key: 'B', label: '1', raw: '1' },
        { key: isEn ? 'C' : 'Γ', label: '2', raw: '2' },
        { key: isEn ? 'D' : 'Δ', label: '3', raw: '3' },
        { key: 'E', label: '4', raw: '4' }
      ],
      correctRaw: '2',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Jia and Lottie face each other, so <strong>1</strong> of them has her right ear on the pillow.</div>
          <div>2. Anaya and Isla have their backs to each other, so <strong>1</strong> of them also has her right ear on the pillow.</div>
          <div>3. Total ＝ 1 ＋ 1 ＝ <strong className="text-emerald-700">2</strong> girls (Choice <strong>C</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Η Τζία και η Λότι κοιτάζονται μεταξύ τους, άρα <strong>1</strong> από τις δύο έχει το δεξί αυτί στο μαξιλάρι.</div>
          <div>2. Η Ανάγια και η Ίσλα έχουν γυρισμένες τις πλάτες τους, άρα επίσης <strong>1</strong> από τις δύο έχει το δεξί αυτί στο μαξιλάρι.</div>
          <div>3. Σύνολο ＝ 1 ＋ 1 ＝ <strong className="text-emerald-700">2</strong> κορίτσια (Επιλογή <strong>Γ</strong>).</div>
        </div>
      )
    },
    {
      id: 5,
      officialNumber: 5,
      group: sec1,
      points: 5,
      hasSvg: 'q5',
      promptText: isEn
        ? 'The piece of paper shown is folded along the dotted lines to make an open box. The box is placed on the table with the top open. What is the letter on the face that is on the table?'
        : 'Το κομμάτι χαρτιού που φαίνεται διπλώνεται για να φτιάξει ένα ανοιχτό κουτί. Το κουτί τοποθετείται πάνω στο τραπέζι με το επάνω μέρος του ανοιχτό. Ποιο είναι το γράμμα στην έδρα που ακουμπάει πάνω στο τραπέζι;',
      options: [
        { key: 'A', label: 'P', raw: 'P' },
        { key: 'B', label: 'Q', raw: 'Q' },
        { key: isEn ? 'C' : 'Γ', label: 'R', raw: 'R' },
        { key: isEn ? 'D' : 'Δ', label: 'S', raw: 'S' },
        { key: 'E', label: 'T', raw: 'T' }
      ],
      correctRaw: 'Q',
      explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. When folded into an open box, face <strong>P</strong> is opposite face <strong>S</strong>, and face <strong>R</strong> is opposite face <strong>T</strong>.</div>
          <div>2. No face is opposite face <strong>Q</strong>, so <strong className="text-emerald-700">Q</strong> is the bottom face resting on the table (Choice <strong>B</strong>).</div>
          <FoldableBoxQ5 isEn={true} />
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Όταν διπλωθεί σε ανοιχτό κουτί, η έδρα <strong>P</strong> βρίσκεται απέναντι από την έδρα <strong>S</strong> και η έδρα <strong>R</strong> απέναντι από την έδρα <strong>T</strong>.</div>
          <div>2. Καμία έδρα δεν είναι απέναντι από την έδρα <strong>Q</strong>, επομένως η <strong className="text-emerald-700">Q</strong> είναι η βάση που ακουμπά στο τραπέζι (Επιλογή <strong>Β</strong>).</div>
          <FoldableBoxQ5 isEn={false} />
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
        ? 'Which of the following figures cannot be formed by gluing these two identical squares of paper together?'
        : 'Ποιο από τα παρακάτω σχήματα δεν μπορεί να σχηματιστεί κολλώντας αυτά τα δύο πανομοιότυπα τετράγωνα χαρτιού μεταξύ τους;',
      options: isEn
        ? [
            { key: 'A', label: 'Figure A', raw: 'A' },
            { key: 'B', label: 'Figure B', raw: 'B' },
            { key: 'C', label: 'Figure C', raw: 'C' },
            { key: 'D', label: 'Figure D', raw: 'D' },
            { key: 'E', label: 'Figure E', raw: 'E' }
          ]
        : [
            { key: 'A', label: 'Σχήμα Α', raw: 'Α' },
            { key: 'B', label: 'Σχήμα Β', raw: 'Β' },
            { key: 'Γ', label: 'Σχήμα Γ', raw: 'Γ' },
            { key: 'Δ', label: 'Σχήμα Δ', raw: 'Δ' },
            { key: 'E', label: 'Σχήμα Ε', raw: 'Ε' }
          ],
      correctRaw: isEn ? 'A' : 'Α',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. In <strong>A</strong>, the top triangle would need to be equilateral, yet its top angle is a square corner of <strong>90°</strong> (not 60°).</div>
          <div>2. Figures B, C, D, and E can all be formed from two identical squares, so the answer is <strong className="text-emerald-700">A</strong> (Choice <strong>A</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Στο <strong>Α</strong>, το επάνω τρίγωνο θα έπρεπε να είναι ισόπλευρο, όμως η κορυφαία γωνία του είναι γωνία τετραγώνου <strong>90°</strong> (όχι 60°).</div>
          <div>2. Τα σχήματα Β, Γ, Δ και Ε σχηματίζονται κανονικά από δύο ίσα τετράγωνα, άρα απάντηση είναι το <strong className="text-emerald-700">Α</strong> (Επιλογή <strong>Α</strong>).</div>
        </div>
      )
    },
    {
      id: 7,
      officialNumber: 7,
      group: sec1,
      points: 5,
      promptText: isEn
        ? '2025 is a square. How many distinct primes divide exactly into 2025?'
        : 'Το 2025 είναι τετράγωνος αριθμός. Πόσοι διαφορετικοί πρώτοι αριθμοί διαιρούν ακριβώς το 2025;',
      options: [
        { key: 'A', label: '1', raw: '1' },
        { key: 'B', label: '2', raw: '2' },
        { key: isEn ? 'C' : 'Γ', label: '3', raw: '3' },
        { key: isEn ? 'D' : 'Δ', label: '4', raw: '4' },
        { key: 'E', label: '5', raw: '5' }
      ],
      correctRaw: '2',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Since 2025 ＝ 45² and 45 ＝ 3 · 3 · 5, the prime factorisation is 2025 ＝ <Pow base="3" exp="4" /> · <Pow base="5" exp="2" />.</div>
          <div>2. Only <strong>2</strong> distinct prime numbers (3 and 5) divide 2025 (Choice <strong>B</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Επειδή 2025 ＝ 45² και 45 ＝ 3 · 3 · 5, η ανάλυση σε γινόμενο πρώτων παραγόντων είναι 2025 ＝ <Pow base="3" exp="4" /> · <Pow base="5" exp="2" />.</div>
          <div>2. Μόνο <strong>2</strong> διαφορετικοί πρώτοι αριθμοί (το 3 και το 5) διαιρούν το 2025 (Επιλογή <strong>Β</strong>).</div>
        </div>
      )
    },
    {
      id: 8,
      officialNumber: 8,
      group: sec1,
      points: 5,
      hasSvg: 'q8',
      promptText: isEn
        ? 'Five squirrels V, W, X, Y and Z are sitting on the line shown below. There are six nuts on the line, marked with crosses. At one instant, the five squirrels start running towards the nearest nut at the same speed. As soon as a squirrel reaches a nut, it picks it up and starts running towards the next nearest nut. Which squirrel will get two nuts?'
        : 'Πέντε σκιούροι V, W, X, Y και Z κάθονται πάνω στη γραμμή που φαίνεται παρακάτω. Υπάρχουν έξι καρύδια πάνω στη γραμμή, σημειωμένα με σταυρούς. Την ίδια στιγμή, οι πέντε σκιούροι ξεκινούν να τρέχουν προς το πλησιέστερο καρύδι με την ίδια ταχύτητα. Μόλις ένας σκιούρος φτάσει σε ένα καρύδι, το μαζεύει και αρχίζει να τρέχει προς το επόμενο πλησιέστερο καρύδι. Ποιος σκιούρος θα πάρει δύο καρύδια;',
      options: [
        { key: 'A', label: 'V', raw: 'V' },
        { key: 'B', label: 'W', raw: 'W' },
        { key: isEn ? 'C' : 'Γ', label: 'X', raw: 'X' },
        { key: isEn ? 'D' : 'Δ', label: 'Y', raw: 'Y' },
        { key: 'E', label: 'Z', raw: 'Z' }
      ],
      correctRaw: 'X',
            explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. After <strong>1 unit step</strong>, squirrels <strong>V, X, Y</strong>, and <strong>Z</strong> each reach their nearest nut (1 step away), while <strong>W</strong> is now 2 steps away from its nearest nut (so W will reach it before V, who is 3 steps away).</div>
          <div>2. The only remaining nut is at position between X and Y. From their new positions, <strong>X</strong> is <strong>3 steps</strong> away, <strong>Y</strong> is <strong>4 steps</strong> away, and <strong>Z</strong> is <strong>6 steps</strong> away.</div>
          <div>3. Therefore, squirrel <strong className="text-emerald-700">X</strong> reaches the last nut first and gets two nuts (Choice <strong>C</strong>).</div>

          <svg viewBox="0 0 460 112" className="w-full max-w-[500px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans">
            <text x="230" y="16" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0f172a">
              After 1 step (V, X, Y, Z picked up 1 nut each)
            </text>
            {/* Axis */}
            <line x1="10" y1="54" x2="450" y2="54" stroke="#0f172a" strokeWidth="2" />
            {Array.from({ length: 24 }, (_, i) => 16 + i * 18).map((tx, idx) => (
              <line key={idx} x1={tx} y1="49" x2={tx} y2="59" stroke="#64748b" strokeWidth="1.3" />
            ))}
            {/* Remaining 2 nuts: x=88 (for W) and x=268 (contested by X, Y, Z) */}
            <g transform="translate(88, 54)" stroke="#2563eb" strokeWidth="2.5">
              <line x1="-5" y1="-5" x2="5" y2="5" /><line x1="5" y1="-5" x2="-5" y2="5" />
            </g>
            <g transform="translate(268, 54)" stroke="#dc2626" strokeWidth="2.8">
              <line x1="-6" y1="-6" x2="6" y2="6" /><line x1="6" y1="-6" x2="-6" y2="6" />
            </g>
            {/* Distance arcs */}
            <path d="M 88 44 Q 106 30 124 44" fill="none" stroke="#2563eb" strokeWidth="1.5" strokeDasharray="3 2" />
            <text x="106" y="34" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#1d4ed8">2</text>

            <path d="M 214 44 Q 241 26 268 44" fill="none" stroke="#15803d" strokeWidth="1.8" />
            <text x="241" y="32" textAnchor="middle" fontSize="10" fontWeight="900" fill="#15803d">3 ✓</text>

            <path d="M 268 44 Q 304 20 340 44" fill="none" stroke="#64748b" strokeWidth="1.4" strokeDasharray="3 2" />
            <text x="304" y="28" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#475569">4</text>

            <path d="M 268 88 Q 322 108 376 88" fill="none" stroke="#94a3b8" strokeWidth="1.3" strokeDasharray="3 2" />
            <text x="322" y="106" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#64748b">6</text>

            {/* Squirrels at new positions after 1 step */}
            {[
              { label: 'V', x: 34, color: '#334155' },
              { label: 'W', x: 124, color: '#2563eb' },
              { label: 'X', x: 214, color: '#15803d' },
              { label: 'Y', x: 340, color: '#334155' },
              { label: 'Z', x: 376, color: '#334155' }
            ].map((sq) => (
              <g key={sq.label}>
                <polygon points={`${sq.x},47 ${sq.x + 7},54 ${sq.x},61 ${sq.x - 7},54`} fill={sq.color} />
                <text x={sq.x} y="78" textAnchor="middle" fontSize="13" fontWeight="900" fill={sq.color}>{sq.label}</text>
              </g>
            ))}
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Μετά από <strong>1 βήμα</strong>, οι σκίουροι <strong>V, X, Y</strong> και <strong>Z</strong> φτάνουν στο πλησιέστερο καρύδι τους (σε απόσταση 1 βήματος), ενώ ο <strong>W</strong> απέχει πλέον 2 βήματα από το δικό του (θα το φτάσει πριν από τον V που απέχει 3 βήματα).</div>
          <div>2. Το μοναδικό καρύδι που απομένει είναι αυτό ανάμεσα στους X και Y. Από τις νέες τους θέσεις, ο <strong>X</strong> απέχει <strong>3 βήματα</strong>, ο <strong>Y</strong> απέχει <strong>4 βήματα</strong> και ο <strong>Z</strong> απέχει <strong>6 βήματα</strong>.</div>
          <div>3. Συνεπώς, ο σκίουρος <strong className="text-emerald-700">X</strong> φτάνει πρώτος και παίρνει δύο καρύδια (Επιλογή <strong>Γ</strong>).</div>

          <svg viewBox="0 0 460 112" className="w-full max-w-[500px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans">
            <text x="230" y="16" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0f172a">
              Μετά από 1 βήμα (οι V, X, Y, Z πήραν από 1 καρύδι)
            </text>
            {/* Άξονας */}
            <line x1="10" y1="54" x2="450" y2="54" stroke="#0f172a" strokeWidth="2" />
            {Array.from({ length: 24 }, (_, i) => 16 + i * 18).map((tx, idx) => (
              <line key={idx} x1={tx} y1="49" x2={tx} y2="59" stroke="#64748b" strokeWidth="1.3" />
            ))}
            {/* Εναπομείναντα 2 καρύδια */}
            <g transform="translate(88, 54)" stroke="#2563eb" strokeWidth="2.5">
              <line x1="-5" y1="-5" x2="5" y2="5" /><line x1="5" y1="-5" x2="-5" y2="5" />
            </g>
            <g transform="translate(268, 54)" stroke="#dc2626" strokeWidth="2.8">
              <line x1="-6" y1="-6" x2="6" y2="6" /><line x1="6" y1="-6" x2="-6" y2="6" />
            </g>
            {/* Τόξα αποστάσεων */}
            <path d="M 88 44 Q 106 30 124 44" fill="none" stroke="#2563eb" strokeWidth="1.5" strokeDasharray="3 2" />
            <text x="106" y="34" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#1d4ed8">2</text>

            <path d="M 214 44 Q 241 26 268 44" fill="none" stroke="#15803d" strokeWidth="1.8" />
            <text x="241" y="32" textAnchor="middle" fontSize="10" fontWeight="900" fill="#15803d">3 ✓</text>

            <path d="M 268 44 Q 304 20 340 44" fill="none" stroke="#64748b" strokeWidth="1.4" strokeDasharray="3 2" />
            <text x="304" y="28" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#475569">4</text>

            <path d="M 268 88 Q 322 108 376 88" fill="none" stroke="#94a3b8" strokeWidth="1.3" strokeDasharray="3 2" />
            <text x="322" y="106" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#64748b">6</text>

            {/* Νέες θέσεις σκίουρων */}
            {[
              { label: 'V', x: 34, color: '#334155' },
              { label: 'W', x: 124, color: '#2563eb' },
              { label: 'X', x: 214, color: '#15803d' },
              { label: 'Y', x: 340, color: '#334155' },
              { label: 'Z', x: 376, color: '#334155' }
            ].map((sq) => (
              <g key={sq.label}>
                <polygon points={`${sq.x},47 ${sq.x + 7},54 ${sq.x},61 ${sq.x - 7},54`} fill={sq.color} />
                <text x={sq.x} y="78" textAnchor="middle" fontSize="13" fontWeight="900" fill={sq.color}>{sq.label}</text>
              </g>
            ))}
          </svg>
        </div>
      )

    },
    {
      id: 9,
      officialNumber: 9,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'There are 30 students in a class. They sit in pairs so that each boy is sitting next to a girl and exactly half of the girls are sitting next to a boy. How many boys are there in the class?'
        : 'Υπάρχουν 30 μαθητές σε μια τάξη. Κάθονται ανά ζευγάρια έτσι ώστε κάθε αγόρι να κάθεται δίπλα σε ένα κορίτσι και ακριβώς τα μισά κορίτσια να κάθονται δίπλα σε ένα αγόρι. Πόσα αγόρια υπάρχουν στην τάξη;',
      options: [
        { key: 'A', label: '25', raw: '25' },
        { key: 'B', label: '20', raw: '20' },
        { key: isEn ? 'C' : 'Γ', label: '15', raw: '15' },
        { key: isEn ? 'D' : 'Δ', label: '10', raw: '10' },
        { key: 'E', label: '5', raw: '5' }
      ],
      correctRaw: '10',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Let x be the number of boys. Each boy sits next to a girl, so x girls sit next to a boy.</div>
          <div>2. Since x is half of all girls, there are 2x girls, giving 3x ＝ 30 ➔ x ＝ <strong className="text-emerald-700">10</strong> boys (Choice <strong>D</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Έστω x τα αγόρια. Κάθε αγόρι κάθεται δίπλα σε ένα κορίτσι, άρα x κορίτσια κάθονται δίπλα σε αγόρι.</div>
          <div>2. Επειδή το x είναι τα μισά κορίτσια, υπάρχουν 2x κορίτσια, άρα 3x ＝ 30 ➔ x ＝ <strong className="text-emerald-700">10</strong> αγόρια (Επιλογή <strong>Δ</strong>).</div>
        </div>
      )
    },
    {
      id: 10,
      officialNumber: 10,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'The number 2581953764 is written on a strip of paper. Dilraj cuts the strip twice and gets three numbers. Then he adds these three numbers. What is the smallest possible sum he could get?'
        : 'Ο αριθμός 2581953764 είναι γραμμένος σε μια λωρίδα χαρτιού. Ο Ντιλράζ κόβει τη λωρίδα δύο φορές και παίρνει τρεις αριθμούς. Στη συνέχεια προσθέτει αυτούς τους τρεις αριθμούς. Ποιο είναι το μικρότερο δυνατό άθροισμα που θα μπορούσε να πάρει;',
      options: [
        { key: 'A', label: '2675', raw: '2675' },
        { key: 'B', label: '2975', raw: '2975' },
        { key: isEn ? 'C' : 'Γ', label: '2978', raw: '2978' },
        { key: isEn ? 'D' : 'Δ', label: '4217', raw: '4217' },
        { key: 'E', label: '4298', raw: '4298' }
      ],
      correctRaw: '2975',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Splitting 2581953764 into three numbers with a 4-digit number in the middle gives 258 ＋ 1953 ＋ 764 ＝ <strong className="text-emerald-700">2975</strong>.</div>
          <div>2. Any other split gives a larger sum (e.g., 2581 ＋ 953 ＋ 764 ＝ 4298, 258 ＋ 195 ＋ 3764 ＝ 4217). Smallest sum ＝ <strong className="text-emerald-700">2975</strong> (Choice <strong>B</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Κόβοντας τον αριθμό 2581953764 σε τρεις αριθμούς με τον τετραψήφιο στη μέση, έχουμε 258 ＋ 1953 ＋ 764 ＝ <strong className="text-emerald-700">2975</strong>.</div>
          <div>2. Κάθε άλλη τομή δίνει μεγαλύτερο άθροισμα (π.χ. 258 ＋ 195 ＋ 3764 ＝ 4217). Μικρότερο άθροισμα ＝ <strong className="text-emerald-700">2975</strong> (Επιλογή <strong>Β</strong>).</div>
        </div>
      )
    },
    {
      id: 11,
      officialNumber: 11,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'My granny bought enough cat food to last her four cats for twelve days. However, on her way home, she found two stray cats and brought them home. Each cat was given the same amount of food each day. How many days did her cat food last?'
        : 'Η γιαγιά μου αγόρασε αρκετή τροφή για γάτες ώστε να φτάσει για τις τέσσερις γάτες της για δώδεκα ημέρες. Ωστόσο, στον δρόμο της επιστροφής για το σπίτι, βρήκε δύο αδέσποτες γάτες και τις έφερε σπίτι. Σε κάθε γάτα δινόταν η ίδια ποσότητα τροφής κάθε μέρα. Για πόσες ημέρες έφτασε τελικά η τροφή για τις γάτες;',
      options: [
        { key: 'A', label: '8', raw: '8' },
        { key: 'B', label: '7', raw: '7' },
        { key: isEn ? 'C' : 'Γ', label: '6', raw: '6' },
        { key: isEn ? 'D' : 'Δ', label: '5', raw: '5' },
        { key: 'E', label: '4', raw: '4' }
      ],
      correctRaw: '8',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Total food equals 4 · 12 ＝ 48 cat-days.</div>
          <div>2. Shared among 4 ＋ 2 ＝ 6 cats, it lasts <Frac num="48" den="6" /> ＝ <strong className="text-emerald-700">8</strong> days (Choice <strong>A</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Η συνολική τροφή αντιστοιχεί σε 4 · 12 ＝ 48 «γάτο-ημέρες».</div>
          <div>2. Με 4 ＋ 2 ＝ 6 γάτες, η τροφή φτάνει για <Frac num="48" den="6" /> ＝ <strong className="text-emerald-700">8</strong> ημέρες (Επιλογή <strong>Α</strong>).</div>
        </div>
      )
    },
    {
      id: 12,
      officialNumber: 12,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Each letter in the eight-digit integer ‘BENJAMIN’ represents one of the digits 1, 2, 3, 4, 5, 6 or 7. Different letters represent different digits. The integer ‘BENJAMIN’ is odd and divisible by 3. Which digit is represented by N?'
        : 'Κάθε γράμμα στον οκταψήφιο ακέραιο «BENJAMIN» παριστάνει ένα από τα ψηφία 1, 2, 3, 4, 5, 6 ή 7. Διαφορετικά γράμματα παριστάνουν διαφορετικά ψηφία. Ο ακέραιος «BENJAMIN» είναι περιττός και διαιρείται με το 3. Ποιο ψηφίο παριστάνεται από το N;',
      options: [
        { key: 'A', label: '1', raw: '1' },
        { key: 'B', label: '3', raw: '3' },
        { key: isEn ? 'C' : 'Γ', label: '4', raw: '4' },
        { key: isEn ? 'D' : 'Δ', label: '5', raw: '5' },
        { key: 'E', label: '7', raw: '7' }
      ],
      correctRaw: '5',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. In BENJAMIN, N appears twice and the other digits 1..7 once each, so the digit sum is (1 ＋ 2 ＋ 3 ＋ 4 ＋ 5 ＋ 6 ＋ 7) ＋ N ＝ 28 ＋ N.</div>
          <div>2. Since the number is odd, N is odd (1, 3, 5, or 7), giving sums 29, 31, 33, or 35; only <strong>33</strong> is divisible by 3, so N ＝ <strong className="text-emerald-700">5</strong> (Choice <strong>D</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Στο BENJAMIN το N εμφανίζεται δύο φορές και τα υπόλοιπα ψηφία 1..7 από μία φορά, οπότε το άθροισμα ψηφίων είναι 28 ＋ N.</div>
          <div>2. Επειδή ο αριθμός είναι περιττός, το N είναι περιττό (1, 3, 5 ή 7), δίνοντας αθροίσματα 29, 31, 33 ή 35· μόνο το <strong>33</strong> διαιρείται με το 3, άρα N ＝ <strong className="text-emerald-700">5</strong> (Επιλογή <strong>Δ</strong>).</div>
        </div>
      )
    },
    {
      id: 13,
      officialNumber: 13,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Tim, Tom and Jim are triplets. Their brother Carl is three years younger. Which of the following could be the sum of the ages of the four brothers?'
        : 'Ο Τιμ, ο Τομ και ο Τζιμ είναι τρίδυμα. Ο αδελφός τους Καρλ είναι τρία χρόνια μικρότερος. Ποιος από τους παρακάτω αριθμούς θα μπορούσε να είναι το άθροισμα των ηλικιών των τεσσάρων αδελφών;',
      options: [
        { key: 'A', label: '53', raw: '53' },
        { key: 'B', label: '54', raw: '54' },
        { key: isEn ? 'C' : 'Γ', label: '56', raw: '56' },
        { key: isEn ? 'D' : 'Δ', label: '59', raw: '59' },
        { key: 'E', label: '63', raw: '63' }
      ],
      correctRaw: '53',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Let the triplets each be x years old; Carl is x － 3, so the sum of ages is 4x － 3.</div>
          <div>2. Only <strong className="text-emerald-700">53</strong> has the form 4x － 3 (for 4x ＝ 56 ➔ x ＝ 14, Carl ＝ 11) (Choice <strong>A</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Έστω x η ηλικία καθενός από τα τρίδυμα· ο Καρλ είναι x － 3, οπότε το άθροισμα είναι 4x － 3.</div>
          <div>2. Μόνο το <strong className="text-emerald-700">53</strong> γράφεται ως 4x － 3 (για 4x ＝ 56 ➔ x ＝ 14, Καρλ ＝ 11) (Επιλογή <strong>Α</strong>).</div>
        </div>
      )
    },
    {
      id: 14,
      officialNumber: 14,
      group: sec1,
      points: 5,
      hasSvg: 'q14',
      promptText: isEn
        ? 'The perimeter of the rectangle PQRS is 30 cm. A new shape is formed by placing three other rectangles so that their centres are at the points P, Q and S, as shown in the diagram. The sum of the perimeters of the three added rectangles is 20 cm. What is the total perimeter of the new shape?'
        : 'Η περίμετρος του ορθογωνίου PQRS είναι 30 cm. Ένα νέο σχήμα σχηματίζεται τοποθετώντας τρία άλλα ορθογώνια έτσι ώστε τα κέντρα τους να βρίσκονται στα σημεία P, Q και S, όπως φαίνεται στο διάγραμμα. Το άθροισμα των περιμέτρων των τριών προστιθέμενων ορθογωνίων είναι 20 cm. Ποια είναι η συνολική περίμετρος του νέου σχήματος;',
      options: [
        { key: 'A', label: '50 cm', raw: '50 cm' },
        { key: 'B', label: '45 cm', raw: '45 cm' },
        { key: isEn ? 'C' : 'Γ', label: '40 cm', raw: '40 cm' },
        { key: isEn ? 'D' : 'Δ', label: '35 cm', raw: '35 cm' },
        { key: 'E', label: '33 cm', raw: '33 cm' }
      ],
      correctRaw: '40 cm',
            explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Consider the effect on the total perimeter of adding a rectangle with centre <strong>P</strong>. Suppose this rectangle has dimensions <strong>2x cm × 2y cm</strong>, as shown in the diagram.</div>
          <div>2. Adding this rectangle adds <strong>(x ＋ 2y ＋ 2x ＋ y) cm</strong> to the total perimeter (its outer boundary) and removes <strong>(x ＋ y) cm</strong> from the total perimeter (the two inner segments meeting at P).</div>
          <div>3. Hence, the overall effect is to increase the total perimeter by:<br />(x ＋ 2y ＋ 2x ＋ y) － (x ＋ y) ＝ <strong>(2x ＋ 2y) cm</strong>, which is exactly <Frac num="1" den="2" /> of the perimeter of the added rectangle <strong>(4x ＋ 4y) cm</strong>.</div>
          <div>4. The same reasoning applies to the rectangles centred at <strong>Q</strong> and <strong>S</strong>. Since the sum of the perimeters of the three added rectangles is 20 cm, the total perimeter increases by <Frac num="1" den="2" /> · 20 ＝ <strong>10 cm</strong>.</div>
          <div>5. Therefore, the total perimeter of the new shape is 30 ＋ 10 ＝ <strong className="text-emerald-700">40 cm</strong> (Choice <strong>C</strong>).</div>

          <svg
            viewBox="0 0 240 150"
            className="w-full max-w-[260px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Added 2x by 2y rectangle centered at the top-left vertex P of the dashed rectangle PQRS"
          >
            {/* Original PQRS dashed outline: top-left vertex at P(64, 54) */}
            <rect x="64" y="54" width="142" height="72" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />

            {/* Added 2x (76) by 2y (56) rectangle centered at P(64, 54) -> (26, 26) to (102, 82) */}
            <rect x="26" y="26" width="76" height="56" fill="#dbeafe" fillOpacity="0.45" stroke="#1d4ed8" strokeWidth="2.2" />

            {/* Overlapping inner region (x=38 by y=28) from P(64, 54) to (102, 82) */}
            <rect x="64" y="54" width="38" height="28" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.8" />

            {/* Top-left vertex P (red dot) */}
            <circle cx="64" cy="54" r="4" fill="#dc2626" />
            <text x="53" y="48" fontSize="11" fontWeight="900" fill="#dc2626">P</text>

            {/* Dimension labels */}
            <text x="64" y="18" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1e3a8a">2x</text>
            <text x="15" y="58" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1e3a8a">2y</text>
            <text x="83" y="50" textAnchor="middle" fontSize="9" fontWeight="800" fill="#991b1b">x</text>
            <text x="110" y="71" textAnchor="middle" fontSize="9" fontWeight="800" fill="#991b1b">y</text>

            <text x="154" y="142" textAnchor="middle" fontSize="10" fontWeight="900" fill="#15803d">ΔP = ½ · P_rect</text>
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Εξετάζουμε την επίδραση στη συνολική περίμετρο όταν προσθέτουμε ένα ορθογώνιο με κέντρο την κορυφή <strong>P</strong>. Έστω ότι το ορθογώνιο αυτό έχει διαστάσεις <strong>2x cm × 2y cm</strong>, όπως φαίνεται στο σχήμα.</div>
          <div>2. Η προσθήκη του αυξάνει τη συνολική περίμετρο κατά <strong>(x ＋ 2y ＋ 2x ＋ y) cm</strong> (τα εξωτερικά τμήματα) και αφαιρεί <strong>(x ＋ y) cm</strong> από τη συνολική περίμετρο (τα δύο εσωτερικά τμήματα που συναντώνται στο P).</div>
          <div>3. Επομένως, η συνολική επίδραση είναι αύξηση της περιμέτρου κατά:<br />(x ＋ 2y ＋ 2x ＋ y) － (x ＋ y) ＝ <strong>(2x ＋ 2y) cm</strong>, που είναι ακριβώς το <Frac num="1" den="2" /> της περιμέτρου του προστιθέμενου ορθογωνίου <strong>(4x ＋ 4y) cm</strong>.</div>
          <div>4. Ο ίδιος συλλογισμός ισχύει και για τα ορθογώνια με κέντρα στα <strong>Q</strong> και <strong>S</strong>. Επειδή το άθροισμα των περιμέτρων των τριών προστιθέμενων ορθογωνίων είναι 20 cm, η συνολική περίμετρος αυξάνεται κατά <Frac num="1" den="2" /> · 20 ＝ <strong>10 cm</strong>.</div>
          <div>5. Άρα, η συνολική περίμετρος του νέου σχήματος είναι 30 ＋ 10 ＝ <strong className="text-emerald-700">40 cm</strong> (Επιλογή <strong>Γ</strong>).</div>

          <svg
            viewBox="0 0 240 150"
            className="w-full max-w-[260px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Προστιθέμενο ορθογώνιο 2x επί 2y με κέντρο την πάνω αριστερή κορυφή P του διακεκομμένου ορθογωνίου PQRS"
          >
            {/* Αρχικό PQRS με διακεκομμένη: πάνω αριστερή κορυφή στο P(64, 54) */}
            <rect x="64" y="54" width="142" height="72" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />

            {/* Προστιθέμενο ορθογώνιο 2x (76) επί 2y (56) με κέντρο στο P(64, 54) -> (26, 26) έως (102, 82) */}
            <rect x="26" y="26" width="76" height="56" fill="#dbeafe" fillOpacity="0.45" stroke="#1d4ed8" strokeWidth="2.2" />

            {/* Εσωτερικό ορθογώνιο επικάλυψης (x=38 επί y=28) από το P(64, 54) έως (102, 82) */}
            <rect x="64" y="54" width="38" height="28" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.8" />

            {/* Πάνω αριστερή κορυφή P (κόκκινη τελεία) */}
            <circle cx="64" cy="54" r="4" fill="#dc2626" />
            <text x="53" y="48" fontSize="11" fontWeight="900" fill="#dc2626">P</text>

            {/* Διαστάσεις */}
            <text x="64" y="18" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1e3a8a">2x</text>
            <text x="15" y="58" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1e3a8a">2y</text>
            <text x="83" y="50" textAnchor="middle" fontSize="9" fontWeight="800" fill="#991b1b">x</text>
            <text x="110" y="71" textAnchor="middle" fontSize="9" fontWeight="800" fill="#991b1b">y</text>

            <text x="154" y="142" textAnchor="middle" fontSize="10" fontWeight="900" fill="#15803d">ΔΠ = ½ · Π_ορθογ.</text>
          </svg>
        </div>
      )
    },

    {
      id: 15,
      officialNumber: 15,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Run Ze writes down all the integers with the following properties: the first digit is 1; each of the following digits is at least as large as the digit before it; the sum of the digits of the integer is 5. How many integers does he write?'
        : 'Ο Ραν Ζε γράφει όλους τους ακεραίους με τις ακόλουθες ιδιότητες: το πρώτο ψηφίο είναι 1· καθένα από τα επόμενα ψηφία είναι τουλάχιστον τόσο μεγάλο όσο το ψηφίο που προηγείται· το άθροισμα των ψηφίων του ακεραίου είναι 5. Πόσους ακεραίους γράφει;',
      options: [
        { key: 'A', label: '9', raw: '9' },
        { key: 'B', label: '8', raw: '8' },
        { key: isEn ? 'C' : 'Γ', label: '7', raw: '7' },
        { key: isEn ? 'D' : 'Δ', label: '6', raw: '6' },
        { key: 'E', label: '5', raw: '5' }
      ],
      correctRaw: '5',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Non-decreasing digits starting with 1 and summing to 5: <strong>11111</strong>, <strong>1112</strong>, <strong>113</strong>, <strong>122</strong>, <strong>14</strong>.</div>
          <div>2. There are <strong className="text-emerald-700">5</strong> such integers in total (Choice <strong>E</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>1. Μη φθίνοντα ψηφία από το 1 με άθροισμα 5: <strong>11111</strong>, <strong>1112</strong>, <strong>113</strong>, <strong>122</strong>, <strong>14</strong>.</div>
          <div>2. Υπάρχουν συνολικά <strong className="text-emerald-700">5</strong> τέτοιοι ακέραιοι (Επιλογή <strong>Ε</strong>).</div>
        </div>
      )
    },
    {
      id: 16,
      officialNumber: 16,
      group: sec2,
      points: 6,
      hasSvg: 'q16',
      promptText: isEn
        ? 'What is the largest number of shapes of this form that can be cut out from the 5 × 5 square shown on the right?'
        : 'Ποιος είναι ο μέγιστος αριθμός σχημάτων αυτής της μορφής που μπορούν να κοπούν από το τετράγωνο 5 × 5 που φαίνεται δεξιά;',
      options: [
        { key: 'A', label: '2', raw: '2' },
        { key: 'B', label: '4', raw: '4' },
        { key: isEn ? 'C' : 'Γ', label: '5', raw: '5' },
        { key: isEn ? 'D' : 'Δ', label: '6', raw: '6' },
        { key: 'E', label: '7', raw: '7' }
      ],
      correctRaw: '6',
            explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Each piece is an L-tetromino of 4 unit squares. A 5×5 square has 25 unit squares (25 ＝ 4 · 6 ＋ 1).</div>
          <div>2. At most <strong className="text-emerald-700">6</strong> identical pieces can be cut out, leaving the <strong>centre square</strong> empty, as shown below (Choice <strong>D</strong>).</div>

          <svg
            viewBox="0 0 180 180"
            className="w-full max-w-[205px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="5 by 5 grid packed with 6 coloured L-tetrominoes and 1 empty centre square"
          >
            {[
              // Piece 1 (rose): (0,0), (0,1), (1,0), (2,0)
              { r: 0, c: 0, fill: '#fda4af', label: '1' },
              { r: 0, c: 1, fill: '#fda4af', label: '1' },
              { r: 1, c: 0, fill: '#fda4af', label: '1' },
              { r: 2, c: 0, fill: '#fda4af', label: '1' },
              // Piece 2 (amber): (0,2), (0,3), (0,4), (1,4)
              { r: 0, c: 2, fill: '#fcd34d', label: '2' },
              { r: 0, c: 3, fill: '#fcd34d', label: '2' },
              { r: 0, c: 4, fill: '#fcd34d', label: '2' },
              { r: 1, c: 4, fill: '#fcd34d', label: '2' },
              // Piece 3 (emerald): (2,4), (3,4), (4,3), (4,4)
              { r: 2, c: 4, fill: '#6ee7b7', label: '3' },
              { r: 3, c: 4, fill: '#6ee7b7', label: '3' },
              { r: 4, c: 3, fill: '#6ee7b7', label: '3' },
              { r: 4, c: 4, fill: '#6ee7b7', label: '3' },
              // Piece 4 (sky): (3,0), (4,0), (4,1), (4,2)
              { r: 3, c: 0, fill: '#7dd3fc', label: '4' },
              { r: 4, c: 0, fill: '#7dd3fc', label: '4' },
              { r: 4, c: 1, fill: '#7dd3fc', label: '4' },
              { r: 4, c: 2, fill: '#7dd3fc', label: '4' },
              // Piece 5 (violet): (1,1), (1,2), (2,1), (3,1)
              { r: 1, c: 1, fill: '#c4b5fd', label: '5' },
              { r: 1, c: 2, fill: '#c4b5fd', label: '5' },
              { r: 2, c: 1, fill: '#c4b5fd', label: '5' },
              { r: 3, c: 1, fill: '#c4b5fd', label: '5' },
              // Piece 6 (orange): (1,3), (2,3), (3,2), (3,3)
              { r: 1, c: 3, fill: '#fdba74', label: '6' },
              { r: 2, c: 3, fill: '#fdba74', label: '6' },
              { r: 3, c: 2, fill: '#fdba74', label: '6' },
              { r: 3, c: 3, fill: '#fdba74', label: '6' }
            ].map((cell, i) => (
              <g key={i}>
                <rect
                  x={15 + cell.c * 30}
                  y={15 + cell.r * 30}
                  width="30"
                  height="30"
                  fill={cell.fill}
                  stroke="#0f172a"
                  strokeWidth="1.5"
                />
                <text
                  x={30 + cell.c * 30}
                  y={34 + cell.r * 30}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="900"
                  fill="#0f172a"
                >
                  {cell.label}
                </text>
              </g>
            ))}

            {/* Empty centre cell (2,2) */}
            <rect
              x={15 + 2 * 30}
              y={15 + 2 * 30}
              width="30"
              height="30"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="1.8"
            />
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Κάθε κομμάτι είναι ένα L-τετραμινό 4 τετραγώνων. Το πλέγμα 5×5 έχει 25 τετραγωνάκια (25 ＝ 4 · 6 ＋ 1).</div>
          <div>2. Μπορούν να κοπούν το πολύ <strong className="text-emerald-700">6</strong> πανομοιότυπα κομμάτια, αφήνοντας κενό το <strong>κεντρικό τετραγωνάκι</strong>, όπως φαίνεται παρακάτω (Επιλογή <strong>Δ</strong>).</div>

          <svg
            viewBox="0 0 180 180"
            className="w-full max-w-[205px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Πλέγμα 5 επί 5 με 6 έγχρωμα L-τετραμινά και κενό το κεντρικό τετραγωνάκι"
          >
            {[
              // Κομμάτι 1 (κοραλί/ροζ): (0,0), (0,1), (1,0), (2,0)
              { r: 0, c: 0, fill: '#fda4af', label: '1' },
              { r: 0, c: 1, fill: '#fda4af', label: '1' },
              { r: 1, c: 0, fill: '#fda4af', label: '1' },
              { r: 2, c: 0, fill: '#fda4af', label: '1' },
              // Κομμάτι 2 (κίτρινο): (0,2), (0,3), (0,4), (1,4)
              { r: 0, c: 2, fill: '#fcd34d', label: '2' },
              { r: 0, c: 3, fill: '#fcd34d', label: '2' },
              { r: 0, c: 4, fill: '#fcd34d', label: '2' },
              { r: 1, c: 4, fill: '#fcd34d', label: '2' },
              // Κομμάτι 3 (πράσινο): (2,4), (3,4), (4,3), (4,4)
              { r: 2, c: 4, fill: '#6ee7b7', label: '3' },
              { r: 3, c: 4, fill: '#6ee7b7', label: '3' },
              { r: 4, c: 3, fill: '#6ee7b7', label: '3' },
              { r: 4, c: 4, fill: '#6ee7b7', label: '3' },
              // Κομμάτι 4 (γαλάζιο): (3,0), (4,0), (4,1), (4,2)
              { r: 3, c: 0, fill: '#7dd3fc', label: '4' },
              { r: 4, c: 0, fill: '#7dd3fc', label: '4' },
              { r: 4, c: 1, fill: '#7dd3fc', label: '4' },
              { r: 4, c: 2, fill: '#7dd3fc', label: '4' },
              // Κομμάτι 5 (μωβ): (1,1), (1,2), (2,1), (3,1)
              { r: 1, c: 1, fill: '#c4b5fd', label: '5' },
              { r: 1, c: 2, fill: '#c4b5fd', label: '5' },
              { r: 2, c: 1, fill: '#c4b5fd', label: '5' },
              { r: 3, c: 1, fill: '#c4b5fd', label: '5' },
              // Κομμάτι 6 (πορτοκαλί): (1,3), (2,3), (3,2), (3,3)
              { r: 1, c: 3, fill: '#fdba74', label: '6' },
              { r: 2, c: 3, fill: '#fdba74', label: '6' },
              { r: 3, c: 2, fill: '#fdba74', label: '6' },
              { r: 3, c: 3, fill: '#fdba74', label: '6' }
            ].map((cell, i) => (
              <g key={i}>
                <rect
                  x={15 + cell.c * 30}
                  y={15 + cell.r * 30}
                  width="30"
                  height="30"
                  fill={cell.fill}
                  stroke="#0f172a"
                  strokeWidth="1.5"
                />
                <text
                  x={30 + cell.c * 30}
                  y={34 + cell.r * 30}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="900"
                  fill="#0f172a"
                >
                  {cell.label}
                </text>
              </g>
            ))}

            {/* Κενό κεντρικό τετραγωνάκι (2,2) */}
            <rect
              x={15 + 2 * 30}
              y={15 + 2 * 30}
              width="30"
              height="30"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="1.8"
            />
          </svg>
        </div>
      )
    },

    {
      id: 17,
      officialNumber: 17,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'Luigi opened a small restaurant. His friend Giacomo gave him some square tables and some chairs. When he tried to arrange all the tables as single tables with four chairs each, he found he had six chairs too few. When he decided to arrange the tables in pairs with six chairs for each pair of tables, he found he had four chairs left over. How many tables did Luigi receive from Giacomo?'
        : 'Ο Λουίτζι άνοιξε ένα μικρό εστιατόριο. Ο φίλος του Τζάκομο του έδωσε μερικά τετράγωνα τραπέζια και μερικές καρέκλες. Όταν προσπάθησε να τοποθετήσει όλα τα τραπέζια ως μονά τραπέζια με τέσσερις καρέκλες το καθένα, διαπίστωσε ότι του έλειπαν έξι καρέκλες. Όταν αποφάσισε να τοποθετήσει τα τραπέζια ανά ζευγάρια με έξι καρέκλες για κάθε ζευγάρι τραπεζιών, διαπίστωσε ότι του περίσσευαν τέσσερις καρέκλες. Πόσα τραπέζια έλαβε ο Λουίτζι από τον Τζάκομο;',
      options: [
        { key: 'A', label: '8', raw: '8' },
        { key: 'B', label: '10', raw: '10' },
        { key: isEn ? 'C' : 'Γ', label: '12', raw: '12' },
        { key: isEn ? 'D' : 'Δ', label: '14', raw: '14' },
        { key: 'E', label: '16', raw: '16' }
      ],
      correctRaw: '10',
            explain: isEn ? (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Let the number of tables be <strong>2x</strong>. Since Luigi has six chairs too few when he arranges four chairs around each table, the total number of chairs he has is 4 × 2x － 6 ＝ <strong>8x － 6</strong>.</div>
          <div>2. When he arranges the tables in pairs, he will have <strong>x</strong> pairs. Since he has four chairs left over when he arranges six chairs around each pair of tables, the total number of chairs he has is given by <strong>6x ＋ 4</strong>.</div>
          <div>3. Equating the two expressions for the total number of chairs gives 8x － 6 ＝ 6x ＋ 4, so 2x ＝ <strong className="text-emerald-700">10</strong>. Therefore, the number of tables Luigi received is <strong className="text-emerald-700">10</strong> (Choice <strong>B</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Έστω <strong>2x</strong> το πλήθος των τραπεζιών. Επειδή στον Λουίτζι λείπουν έξι καρέκλες όταν βάζει τέσσερις καρέκλες γύρω από κάθε τραπέζι, ο συνολικός αριθμός καρεκλών που έχει είναι 4 × 2x － 6 ＝ <strong>8x － 6</strong>.</div>
          <div>2. Όταν τοποθετεί τα τραπέζια ανά ζευγάρια, θα έχει <strong>x</strong> ζευγάρια. Επειδή του περισσεύουν τέσσερις καρέκλες όταν βάζει έξι καρέκλες γύρω από κάθε ζευγάρι τραπεζιών, ο συνολικός αριθμός καρεκλών που έχει δίνεται από την παράσταση <strong>6x ＋ 4</strong>.</div>
          <div>3. Εξισώνοντας τις δύο εκφράσεις για το σύνολο των καρεκλών έχουμε 8x － 6 ＝ 6x ＋ 4, άρα 2x ＝ <strong className="text-emerald-700">10</strong>. Συνεπώς, ο αριθμός των τραπεζιών που έλαβε ο Λουίτζι είναι <strong className="text-emerald-700">10</strong> (Επιλογή <strong>Β</strong>).</div>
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
        ? 'Lily wants to make a large triangle from small triangular tiles. She has already put some tiles together, as shown in the diagram. What is the smallest number of small tiles that she now needs to complete a large triangle?'
        : 'Η Λίλι θέλει να φτιάξει ένα μεγάλο τρίγωνο από μικρά τριγωνικά πλακίδια. Έχει ήδη ενώσει μερικά πλακίδια, όπως φαίνεται στο διάγραμμα. Ποιος είναι ο μικρότερος αριθμός μικρών πλακιδίων που χρειάζεται τώρα για να ολοκληρώσει ένα μεγάλο τρίγωνο;',
      options: [
        { key: 'A', label: '5', raw: '5' },
        { key: 'B', label: '9', raw: '9' },
        { key: isEn ? 'C' : 'Γ', label: '12', raw: '12' },
        { key: isEn ? 'D' : 'Δ', label: '15', raw: '15' },
        { key: 'E', label: '18', raw: '18' }
      ],
      correctRaw: '9',
            explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. The smallest completed large triangle has rows of 7, 5, 3, and 1 unit triangles, so 7 ＋ 5 ＋ 3 ＋ 1 ＝ <strong>16</strong> small tiles.</div>
          <div>2. Since <strong>7</strong> grey tiles are already placed, she needs 16 － 7 ＝ <strong className="text-emerald-700">9</strong> white tiles to complete it (Choice <strong>B</strong>).</div>

          <svg
            viewBox="0 0 260 220"
            className="w-full max-w-[280px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Inverted large equilateral triangle of 16 small tiles with 7 grey tiles already placed and 9 white tiles needed"
          >
            {(() => {
              const s = 58;
              const h = (s * Math.sqrt(3)) / 2;
              const x0 = 14;
              const y0 = 10;

              const pt = (row, col) => {
                const x = x0 + row * (s / 2) + col * s;
                const y = y0 + row * h;
                return `${x.toFixed(2)},${y.toFixed(2)}`;
              };

              // 7 grey tiles matching the official solution
              const greySet = new Set([
                '0-0-up',
                '0-1-down',
                '0-1-up',
                '1-1-down',
                '1-1-up',
                '1-2-down',
                '2-1-down'
              ]);

              const tiles = [];
              for (let r = 0; r < 4; r++) {
                const count = 4 - r;
                for (let c = 0; c < count; c++) {
                  // Down-pointing (inverted) triangle
                  const downKey = `${r}-${c}-down`;
                  tiles.push({
                    key: downKey,
                    pts: `${pt(r, c)} ${pt(r, c + 1)} ${pt(r + 1, c)}`,
                    grey: greySet.has(downKey)
                  });

                  // Up-pointing (upright) triangle
                  if (c < count - 1) {
                    const upKey = `${r}-${c}-up`;
                    tiles.push({
                      key: upKey,
                      pts: `${pt(r + 1, c)} ${pt(r, c + 1)} ${pt(r + 1, c + 1)}`,
                      grey: greySet.has(upKey)
                    });
                  }
                }
              }

              return tiles.map((tile) => (
                <polygon
                  key={tile.key}
                  points={tile.pts}
                  fill={tile.grey ? '#cbd5e1' : '#ffffff'}
                  stroke="#0f172a"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
              ));
            })()}
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Το μικρότερο ολοκληρωμένο μεγάλο τρίγωνο έχει σειρές 7, 5, 3 και 1 μικρών τριγώνων, δηλαδή 7 ＋ 5 ＋ 3 ＋ 1 ＝ <strong>16</strong> πλακίδια.</div>
          <div>2. Εφόσον υπάρχουν ήδη <strong>7</strong> γκρι πλακίδια, χρειάζεται 16 － 7 ＝ <strong className="text-emerald-700">9</strong> λευκά πλακίδια για να το ολοκληρώσει (Επιλογή <strong>Β</strong>).</div>

          <svg
            viewBox="0 0 260 220"
            className="w-full max-w-[280px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Ανεστραμμένο μεγάλο ισόπλευρο τρίγωνο 16 πλακιδίων με 7 γκρι τοποθετημένα και 9 λευκά που λείπουν"
          >
            {(() => {
              const s = 58;
              const h = (s * Math.sqrt(3)) / 2;
              const x0 = 14;
              const y0 = 10;

              const pt = (row, col) => {
                const x = x0 + row * (s / 2) + col * s;
                const y = y0 + row * h;
                return `${x.toFixed(2)},${y.toFixed(2)}`;
              };

              // 7 γκρι πλακίδια σύμφωνα με την επίσημη λύση
              const greySet = new Set([
                '0-0-up',
                '0-1-down',
                '0-1-up',
                '1-1-down',
                '1-1-up',
                '1-2-down',
                '2-1-down'
              ]);

              const tiles = [];
              for (let r = 0; r < 4; r++) {
                const count = 4 - r;
                for (let c = 0; c < count; c++) {
                  const downKey = `${r}-${c}-down`;
                  tiles.push({
                    key: downKey,
                    pts: `${pt(r, c)} ${pt(r, c + 1)} ${pt(r + 1, c)}`,
                    grey: greySet.has(downKey)
                  });

                  if (c < count - 1) {
                    const upKey = `${r}-${c}-up`;
                    tiles.push({
                      key: upKey,
                      pts: `${pt(r + 1, c)} ${pt(r, c + 1)} ${pt(r + 1, c + 1)}`,
                      grey: greySet.has(upKey)
                    });
                  }
                }
              }

              return tiles.map((tile) => (
                <polygon
                  key={tile.key}
                  points={tile.pts}
                  fill={tile.grey ? '#cbd5e1' : '#ffffff'}
                  stroke="#0f172a"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
              ));
            })()}
          </svg>
        </div>
      )

    },
    {
      id: 19,
      officialNumber: 19,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'Three vertices of the rectangle PQRS are at P(1, 1), Q(7, 4) and R(5, 8). What are the co-ordinates of S?'
        : 'Τρεις κορυφές του ορθογωνίου PQRS βρίσκονται στα σημεία P(1, 1), Q(7, 4) και R(5, 8). Ποιες είναι οι συντεταγμένες του S;',
      options: [
        { key: 'A', label: '(−1, 4)', raw: '(-1, 4)' },
        { key: 'B', label: '(0, 5)', raw: '(0, 5)' },
        { key: isEn ? 'C' : 'Γ', label: '(−2, 6)', raw: '(-2, 6)' },
        { key: isEn ? 'D' : 'Δ', label: '(−1, 5)', raw: '(-1, 5)' },
        { key: 'E', label: '(−1, 6)', raw: '(-1, 6)' }
      ],
      correctRaw: '(-1, 5)',
            explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. From <strong>P(1, 1)</strong> to <strong>Q(7, 4)</strong> is <strong>＋6</strong> units right and <strong>＋3</strong> units up.</div>
          <div>2. Since PQRS is a rectangle, the opposite side SR has the same shift as PQ. Subtracting (6, 3) from <strong>R(5, 8)</strong> gives <strong>S</strong> ＝ (5 － 6, 8 － 3) ＝ <strong className="text-emerald-700">(−1, 5)</strong> (Choice <strong>D</strong>).</div>

          <svg
            viewBox="0 0 280 280"
            className="w-full max-w-[320px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Coordinate plane showing rectangle PQRS with P(1,1), Q(7,4), R(5,8), and S(-1,5)"
          >
            {(() => {
              const step = 22;
              const ox = 72; // x = 0
              const oy = 236; // y = 0
              const px = (x) => ox + x * step;
              const py = (y) => oy - y * step;

              return (
                <g>
                  {/* Grid lines */}
                  {Array.from({ length: 11 }, (_, i) => i - 2).map((gx) => (
                    <line key={`vx-${gx}`} x1={px(gx)} y1={py(9)} x2={px(gx)} y2={py(-1)} stroke="#e2e8f0" strokeWidth="1" />
                  ))}
                  {Array.from({ length: 11 }, (_, i) => i - 1).map((gy) => (
                    <line key={`hz-${gy}`} x1={px(-2)} y1={py(gy)} x2={px(8)} y2={py(gy)} stroke="#e2e8f0" strokeWidth="1" />
                  ))}

                  {/* Axes */}
                  <defs>
                    <marker id="axisArrowQ19En" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a" />
                    </marker>
                  </defs>
                  <line x1={px(-2.2)} y1={oy} x2={px(8.4)} y2={oy} stroke="#0f172a" strokeWidth="1.8" markerEnd="url(#axisArrowQ19En)" />
                  <line x1={ox} y1={py(-1.2)} x2={ox} y2={py(9.4)} stroke="#0f172a" strokeWidth="1.8" markerEnd="url(#axisArrowQ19En)" />
                  <text x={px(8.5)} y={oy + 4} fontSize="11" fontWeight="900" fontStyle="italic" fill="#0f172a">x</text>
                  <text x={ox - 10} y={py(9.3)} fontSize="11" fontWeight="900" fontStyle="italic" fill="#0f172a">y</text>

                  {/* Axis ticks & labels */}
                  {[-1, 1, 3, 5, 7].map((gx) => (
                    <text key={`tx-${gx}`} x={px(gx)} y={oy + 12} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#475569">{gx}</text>
                  ))}
                  {[1, 2, 4, 5, 6, 8].map((gy) => (
                    <text key={`ty-${gy}`} x={ox - 7} y={py(gy) + 3} textAnchor="end" fontSize="8.5" fontWeight="700" fill="#475569">{gy}</text>
                  ))}

                  {/* Rectangle PQRS */}
                  <polygon
                    points={`${px(1)},${py(1)} ${px(7)},${py(4)} ${px(5)},${py(8)} ${px(-1)},${py(5)}`}
                    fill="#dbeafe"
                    fillOpacity="0.45"
                    stroke="#1d4ed8"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />

                  {/* Shift guides (+6, +3) */}
                  <path d={`M ${px(1)} ${py(1)} L ${px(7)} ${py(1)} L ${px(7)} ${py(4)}`} fill="none" stroke="#dc2626" strokeWidth="1.4" strokeDasharray="3.5 2.5" />
                  <text x={px(4)} y={py(1) + 11} textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#b91c1c">+6</text>
                  <text x={px(7) + 11} y={py(2.5) + 3} textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#b91c1c">+3</text>

                  <path d={`M ${px(-1)} ${py(5)} L ${px(5)} ${py(5)} L ${px(5)} ${py(8)}`} fill="none" stroke="#15803d" strokeWidth="1.4" strokeDasharray="3.5 2.5" />
                  <text x={px(2)} y={py(5) + 11} textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#15803d">+6</text>
                  <text x={px(5) + 11} y={py(6.5) + 3} textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#15803d">+3</text>

                  {/* Vertices */}
                  <circle cx={px(1)} cy={py(1)} r="3.8" fill="#1d4ed8" />
                  <text x={px(1) - 4} y={py(1) + 13} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0f172a">P(1, 1)</text>

                  <circle cx={px(7)} cy={py(4)} r="3.8" fill="#1d4ed8" />
                  <text x={px(7) + 4} y={py(4) - 7} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0f172a">Q(7, 4)</text>

                  <circle cx={px(5)} cy={py(8)} r="3.8" fill="#1d4ed8" />
                  <text x={px(5)} y={py(8) - 8} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0f172a">R(5, 8)</text>

                  <circle cx={px(-1)} cy={py(5)} r="4.6" fill="#16a34a" stroke="#ffffff" strokeWidth="1.5" />
                  <text x={px(-1) + 4} y={py(5) - 9} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#15803d">S(−1, 5)</text>
                </g>
              );
            })()}
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Από το <strong>P(1, 1)</strong> στο <strong>Q(7, 4)</strong> μετακινούμαστε <strong>＋6</strong> μονάδες δεξιά και <strong>＋3</strong> μονάδες πάνω.</div>
          <div>2. Επειδή το PQRS είναι ορθογώνιο, η απέναντι πλευρά SR έχει την ίδια μετατόπιση με την PQ. Αφαιρώντας (6, 3) από το <strong>R(5, 8)</strong> παίρνουμε <strong>S</strong> ＝ (5 － 6, 8 － 3) ＝ <strong className="text-emerald-700">(−1, 5)</strong> (Επιλογή <strong>Δ</strong>).</div>

          <svg
            viewBox="0 0 280 280"
            className="w-full max-w-[320px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Άξονες συντεταγμένων με το ορθογώνιο PQRS και τις κορυφές P(1,1), Q(7,4), R(5,8) και S(-1,5)"
          >
            {(() => {
              const step = 22;
              const ox = 72; // x = 0
              const oy = 236; // y = 0
              const px = (x) => ox + x * step;
              const py = (y) => oy - y * step;

              return (
                <g>
                  {/* Πλέγμα */}
                  {Array.from({ length: 11 }, (_, i) => i - 2).map((gx) => (
                    <line key={`vx-${gx}`} x1={px(gx)} y1={py(9)} x2={px(gx)} y2={py(-1)} stroke="#e2e8f0" strokeWidth="1" />
                  ))}
                  {Array.from({ length: 11 }, (_, i) => i - 1).map((gy) => (
                    <line key={`hz-${gy}`} x1={px(-2)} y1={py(gy)} x2={px(8)} y2={py(gy)} stroke="#e2e8f0" strokeWidth="1" />
                  ))}

                  {/* Άξονες */}
                  <defs>
                    <marker id="axisArrowQ19El" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a" />
                    </marker>
                  </defs>
                  <line x1={px(-2.2)} y1={oy} x2={px(8.4)} y2={oy} stroke="#0f172a" strokeWidth="1.8" markerEnd="url(#axisArrowQ19El)" />
                  <line x1={ox} y1={py(-1.2)} x2={ox} y2={py(9.4)} stroke="#0f172a" strokeWidth="1.8" markerEnd="url(#axisArrowQ19El)" />
                  <text x={px(8.5)} y={oy + 4} fontSize="11" fontWeight="900" fontStyle="italic" fill="#0f172a">x</text>
                  <text x={ox - 10} y={py(9.3)} fontSize="11" fontWeight="900" fontStyle="italic" fill="#0f172a">y</text>

                  {/* Αριθμήσεις αξόνων */}
                  {[-1, 1, 3, 5, 7].map((gx) => (
                    <text key={`tx-${gx}`} x={px(gx)} y={oy + 12} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#475569">{gx}</text>
                  ))}
                  {[1, 2, 4, 5, 6, 8].map((gy) => (
                    <text key={`ty-${gy}`} x={ox - 7} y={py(gy) + 3} textAnchor="end" fontSize="8.5" fontWeight="700" fill="#475569">{gy}</text>
                  ))}

                  {/* Ορθογώνιο PQRS */}
                  <polygon
                    points={`${px(1)},${py(1)} ${px(7)},${py(4)} ${px(5)},${py(8)} ${px(-1)},${py(5)}`}
                    fill="#dbeafe"
                    fillOpacity="0.45"
                    stroke="#1d4ed8"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />

                  {/* Οδηγοί μετατόπισης (+6, +3) */}
                  <path d={`M ${px(1)} ${py(1)} L ${px(7)} ${py(1)} L ${px(7)} ${py(4)}`} fill="none" stroke="#dc2626" strokeWidth="1.4" strokeDasharray="3.5 2.5" />
                  <text x={px(4)} y={py(1) + 11} textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#b91c1c">+6</text>
                  <text x={px(7) + 11} y={py(2.5) + 3} textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#b91c1c">+3</text>

                  <path d={`M ${px(-1)} ${py(5)} L ${px(5)} ${py(5)} L ${px(5)} ${py(8)}`} fill="none" stroke="#15803d" strokeWidth="1.4" strokeDasharray="3.5 2.5" />
                  <text x={px(2)} y={py(5) + 11} textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#15803d">+6</text>
                  <text x={px(5) + 11} y={py(6.5) + 3} textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#15803d">+3</text>

                  {/* Κορυφές */}
                  <circle cx={px(1)} cy={py(1)} r="3.8" fill="#1d4ed8" />
                  <text x={px(1) - 4} y={py(1) + 13} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0f172a">P(1, 1)</text>

                  <circle cx={px(7)} cy={py(4)} r="3.8" fill="#1d4ed8" />
                  <text x={px(7) + 4} y={py(4) - 7} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0f172a">Q(7, 4)</text>

                  <circle cx={px(5)} cy={py(8)} r="3.8" fill="#1d4ed8" />
                  <text x={px(5)} y={py(8) - 8} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0f172a">R(5, 8)</text>

                  <circle cx={px(-1)} cy={py(5)} r="4.6" fill="#16a34a" stroke="#ffffff" strokeWidth="1.5" />
                  <text x={px(-1) + 4} y={py(5) - 9} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#15803d">S(−1, 5)</text>
                </g>
              );
            })()}
          </svg>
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
        ? 'A large cube was built from eight equally-sized small cubes, some of which were painted black and some painted white. Five of the faces of the large cube are shown in the diagram. What does the sixth face of the large cube look like?'
        : 'Ένας μεγάλος κύβος κατασκευάστηκε από οκτώ ίσους μικρούς κύβους, μερικοί από τους οποίους ήταν βαμμένοι μαύροι και μερικοί λευκοί. Πέντε από τις έδρες του μεγάλου κύβου φαίνονται στο διάγραμμα. Πώς μοιάζει η έκτη έδρα του μεγάλου κύβου;',
      options: isEn
        ? [
            { key: 'A', label: 'Face A', raw: 'A' },
            { key: 'B', label: 'Face B', raw: 'B' },
            { key: 'C', label: 'Face C', raw: 'C' },
            { key: 'D', label: 'Face D', raw: 'D' },
            { key: 'E', label: 'Face E', raw: 'E' }
          ]
        : [
            { key: 'A', label: 'Έδρα Α', raw: 'Α' },
            { key: 'B', label: 'Έδρα Β', raw: 'Β' },
            { key: 'Γ', label: 'Έδρα Γ', raw: 'Γ' },
            { key: 'Δ', label: 'Έδρα Δ', raw: 'Δ' },
            { key: 'E', label: 'Έδρα Ε', raw: 'Ε' }
          ],
      correctRaw: isEn ? 'A' : 'Α',
            explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Each small cube contributes 3 visible faces across the large cube, so the total number of black squares across all 6 faces is a multiple of 3. The 5 given faces show 2 ＋ 1 ＋ 1 ＋ 1 ＋ 1 ＝ 6 black squares, so the 6th face has 0 or 3 black squares.</div>
          <div>2. Both black small cubes sit on the front layer, so rotating the cube to the back face reveals an all-white face <strong className="text-emerald-700">A</strong> (Choice <strong>A</strong>).</div>
          <Cube2x2x2Q20 isEn={true} />
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Κάθε μικρός κύβος εμφανίζεται σε 3 έδρες, οπότε το σύνολο των μαύρων τετραγώνων και στις 6 έδρες είναι πολλαπλάσιο του 3. Οι 5 έδρες έχουν 2 ＋ 1 ＋ 1 ＋ 1 ＋ 1 ＝ 6 μαύρα, άρα η 6η έδρα έχει 0 ή 3 μαύρα.</div>
          <div>2. Και τα 2 μαύρα κυβάκια βρίσκονται στην μπροστινή πλευρά· περιστρέφοντας τον κύβο στην πίσω έδρα φαίνεται καθαρά η ολόλευκη έδρα <strong className="text-emerald-700">Α</strong> (Επιλογή <strong>Α</strong>).</div>
          <Cube2x2x2Q20 isEn={false} />
        </div>
      )

    },
    {
      id: 21,
      officialNumber: 21,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'A rectangular swimming pool of length 20 m is surrounded on all four sides by a path 2 m wide. The area of the path is the same as the area of the pool. What is the width, in metres, of the pool?'
        : 'Μια ορθογώνια πισίνα μήκους 20 m περιβάλλεται και στις τέσσερις πλευρές της από έναν διάδρομο πλάτους 2 m. Το εμβαδόν του διαδρόμου είναι ίσο με το εμβαδόν της πισίνας. Ποιο είναι το πλάτος, σε μέτρα, της πισίνας;',
      options: [
        { key: 'A', label: isEn ? '6.5' : '6,5', raw: isEn ? '6.5' : '6,5' },
        { key: 'B', label: '6', raw: '6' },
        { key: isEn ? 'C' : 'Γ', label: isEn ? '5.5' : '5,5', raw: isEn ? '5.5' : '5,5' },
        { key: isEn ? 'D' : 'Δ', label: '5', raw: '5' },
        { key: 'E', label: isEn ? '4.5' : '4,5', raw: isEn ? '4.5' : '4,5' }
      ],
      correctRaw: '6',
            explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Let the width of the pool be <strong>Y m</strong>. Since the pool is <strong>20 m</strong> long and the path around it is <strong>2 m</strong> wide, the length of the outer rectangle formed by the pool and the path is (2 ＋ 20 ＋ 2) ＝ <strong>24 m</strong> and its width is <strong>(Y ＋ 4) m</strong>.</div>
          <div>2. The area of the path equals the area of the pool, so:<br />24 · (Y ＋ 4) － 20 · Y ＝ 20 · Y</div>
          <div>3. Simplifying gives:<br />24Y ＋ 96 ＝ 40Y ⇒ 16Y ＝ 96 ⇒ Y ＝ <strong className="text-emerald-700">6</strong>.</div>
          <div>4. Therefore, the width of the pool is <strong className="text-emerald-700">6 m</strong>.</div>

          <svg
            viewBox="0 0 320 190"
            className="w-full max-w-[360px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Rectangular pool 20 m by Y m surrounded by a 2 m wide path forming a 24 m by Y+4 m outer rectangle"
          >
            {/* Outer rectangle: path + pool (24m x (Y+4)m) -> scaled: 240 x 100 */}
            <rect
              x="40"
              y="46"
              width="240"
              height="100"
              fill="#fde68a"
              fillOpacity="0.6"
              stroke="#0f172a"
              strokeWidth="2.2"
            />

            {/* Inner rectangle: pool (20m x Ym) -> margin 20px = 2m all around */}
            <rect
              x="60"
              y="66"
              width="200"
              height="60"
              fill="#bae6fd"
              stroke="#0369a1"
              strokeWidth="2"
            />

            {/* Pool labels */}
            <text x="160" y="94" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0c4a6e">
              Pool
            </text>
            <text x="160" y="111" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0369a1">
              20 m × Y m (＝ 6 m)
            </text>

            {/* Outer length label (24 m) */}
            <line x1="40" y1="28" x2="280" y2="28" stroke="#0f172a" strokeWidth="1.2" />
            <line x1="40" y1="23" x2="40" y2="33" stroke="#0f172a" strokeWidth="1.2" />
            <line x1="280" y1="23" x2="280" y2="33" stroke="#0f172a" strokeWidth="1.2" />
            <rect x="115" y="18" width="90" height="18" fill="#ffffff" />
            <text x="160" y="31" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0f172a">
              2 + 20 + 2 = 24 m
            </text>

            {/* Outer width label (Y + 4 m) */}
            <line x1="296" y1="46" x2="296" y2="146" stroke="#0f172a" strokeWidth="1.2" />
            <line x1="291" y1="46" x2="301" y2="46" stroke="#0f172a" strokeWidth="1.2" />
            <line x1="291" y1="146" x2="301" y2="146" stroke="#0f172a" strokeWidth="1.2" />
            <text
              x="309"
              y="96"
              textAnchor="middle"
              fontSize="10"
              fontWeight="900"
              fill="#0f172a"
              transform="rotate(-90 309 96)"
            >
              Y + 4 m
            </text>

            {/* Path width indicators (2 m) */}
            <text x="50" y="100" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#92400e">
              2m
            </text>
            <text x="270" y="100" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#92400e">
              2m
            </text>
            <text x="160" y="59" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#92400e">
              2 m (path)
            </text>
            <text x="160" y="139" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#92400e">
              2 m
            </text>

            {/* Caption */}
            <text x="160" y="172" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#15803d">
              Area(path) = Area(pool) ⇒ 24(Y + 4) − 20Y = 20Y ⇒ Y = 6 m
            </text>
          </svg>
        </div>
      ) : (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Έστω <strong>Y m</strong> το πλάτος της πισίνας. Επειδή η πισίνα έχει μήκος <strong>20 m</strong> και το μονοπάτι γύρω της έχει πλάτος <strong>2 m</strong>, το εξωτερικό ορθογώνιο (πισίνα + μονοπάτι) έχει μήκος (2 ＋ 20 ＋ 2) ＝ <strong>24 m</strong> και πλάτος <strong>(Y ＋ 4) m</strong>.</div>
          <div>2. Το εμβαδόν του μονοπατιού ισούται με το εμβαδόν της πισίνας, άρα:<br />24 · (Y ＋ 4) － 20 · Y ＝ 20 · Y</div>
          <div>3. Λύνοντας την εξίσωση:<br />24Y ＋ 96 ＝ 40Y ⇒ 16Y ＝ 96 ⇒ Y ＝ <strong className="text-emerald-700">6</strong>.</div>
          <div>4. Συνεπώς, το πλάτος της πισίνας είναι <strong className="text-emerald-700">6 m</strong>.</div>

          <svg
            viewBox="0 0 320 190"
            className="w-full max-w-[360px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-sans"
            role="img"
            aria-label="Ορθογώνια πισίνα 20 m επί Y m με περιμετρικό μονοπάτι πλάτους 2 m και εξωτερικό ορθογώνιο 24 m επί Y+4 m"
          >
            {/* Εξωτερικό ορθογώνιο: μονοπάτι + πισίνα */}
            <rect
              x="40"
              y="46"
              width="240"
              height="100"
              fill="#fde68a"
              fillOpacity="0.6"
              stroke="#0f172a"
              strokeWidth="2.2"
            />

            {/* Εσωτερικό ορθογώνιο: πισίνα */}
            <rect
              x="60"
              y="66"
              width="200"
              height="60"
              fill="#bae6fd"
              stroke="#0369a1"
              strokeWidth="2"
            />

            {/* Ετικέτες πισίνας */}
            <text x="160" y="94" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0c4a6e">
              Πισίνα
            </text>
            <text x="160" y="111" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0369a1">
              20 m × Y m (＝ 6 m)
            </text>

            {/* Εξωτερικό μήκος (24 m) */}
            <line x1="40" y1="28" x2="280" y2="28" stroke="#0f172a" strokeWidth="1.2" />
            <line x1="40" y1="23" x2="40" y2="33" stroke="#0f172a" strokeWidth="1.2" />
            <line x1="280" y1="23" x2="280" y2="33" stroke="#0f172a" strokeWidth="1.2" />
            <rect x="115" y="18" width="90" height="18" fill="#ffffff" />
            <text x="160" y="31" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0f172a">
              2 + 20 + 2 = 24 m
            </text>

            {/* Εξωτερικό πλάτος (Y + 4 m) */}
            <line x1="296" y1="46" x2="296" y2="146" stroke="#0f172a" strokeWidth="1.2" />
            <line x1="291" y1="46" x2="301" y2="46" stroke="#0f172a" strokeWidth="1.2" />
            <line x1="291" y1="146" x2="301" y2="146" stroke="#0f172a" strokeWidth="1.2" />
            <text
              x="309"
              y="96"
              textAnchor="middle"
              fontSize="10"
              fontWeight="900"
              fill="#0f172a"
              transform="rotate(-90 309 96)"
            >
              Y + 4 m
            </text>

            {/* Ενδείξεις πλάτους μονοπατιού (2 m) */}
            <text x="50" y="100" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#92400e">
              2m
            </text>
            <text x="270" y="100" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#92400e">
              2m
            </text>
            <text x="160" y="59" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#92400e">
              2 m (μονοπάτι)
            </text>
            <text x="160" y="139" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#92400e">
              2 m
            </text>

            {/* Λεζάντα εξίσωσης */}
            <text x="160" y="172" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#15803d">
              Ε(μονοπατιού) = Ε(πισίνας) ⇒ 24(Y + 4) − 20Y = 20Y ⇒ Y = 6 m
            </text>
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
        ? 'Kirsten wrote numbers in five of the ten circles arranged around a pentagon, as shown in the diagram. She wants to write a number in each of the remaining five circles so that the sums of the three numbers along each side of the pentagon are equal. Which number should she write in the circle marked X?'
        : 'Η Κίρστεν έγραψε αριθμούς σε πέντε από τους δέκα κύκλους που είναι διατεταγμένοι γύρω από ένα πεντάγωνο, όπως φαίνεται στο διάγραμμα. Θέλει να γράψει έναν αριθμό σε καθέναν από τους υπόλοιπους πέντε κύκλους έτσι ώστε τα αθροίσματα των τριών αριθμών κατά μήκος κάθε πλευράς του πενταγώνου να είναι ίσα. Ποιον αριθμό πρέπει να γράψει στον κύκλο που σημειώνεται με X;',
      options: [
        { key: 'A', label: '7', raw: '7' },
        { key: 'B', label: '8', raw: '8' },
        { key: isEn ? 'C' : 'Γ', label: '11', raw: '11' },
        { key: isEn ? 'D' : 'Δ', label: '13', raw: '13' },
        { key: 'E', label: '15', raw: '15' }
      ],
      correctRaw: '13',
            explain: isEn ? (
        <div className="space-y-3 font-mono text-slate-900">
          <div>1. Let the numbers to be written in the remaining five circles be <strong>p</strong>, <strong>q</strong>, <strong>r</strong>, <strong>t</strong>, and <strong>X</strong>, as shown in the diagram.</div>
          <div>2. Since the sum of the three numbers along each side of the pentagon is equal, we have:<br />
            • 7 ＋ 3 ＋ p ＝ p ＋ 1 ＋ q ⇒ <strong>q ＝ 9</strong><br />
            • q ＋ 6 ＋ r ＝ r ＋ 2 ＋ X ⇒ X ＋ 2 ＝ q ＋ 6 ＝ 9 ＋ 6 ＝ 15
          </div>
          <div>3. Therefore, the number Kirsten should write in the circle marked <strong>X</strong> is <strong className="text-emerald-700">13</strong>.</div>
          <div className="text-xs text-slate-600">
            Note: The remaining three numbers are not uniquely determined, but satisfy <strong>t ＝ p － 10</strong> and <strong>r ＝ p － 5</strong> for whatever value is chosen for p.
          </div>

          <svg
            viewBox="0 0 260 250"
            className="w-full max-w-[280px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-serif"
            role="img"
            aria-label="Regular pentagon with 10 circles labelled 7, t, X, 2, r, 6, q, 1, p, 3"
          >
            {(() => {
              const cx = 130;
              const cy = 128;
              const r = 90;
              const nodeR = 21;

              const vertices = Array.from({ length: 5 }, (_, i) => {
                const angle = (-90 + i * 72) * (Math.PI / 180);
                return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
              });

              const labels = [
                { label: '7', type: 'given' },
                { label: 't', type: 'var' },
                { label: 'X', type: 'target' },
                { label: '2', type: 'given' },
                { label: 'r', type: 'var' },
                { label: '6', type: 'given' },
                { label: 'q', type: 'solved' },
                { label: '1', type: 'given' },
                { label: 'p', type: 'var' },
                { label: '3', type: 'given' }
              ];

              const coords = labels.map((item, i) => {
                const vIdx = Math.floor(i / 2);
                if (i % 2 === 0) {
                  return { ...item, x: vertices[vIdx].x, y: vertices[vIdx].y };
                }
                const nextIdx = (vIdx + 1) % 5;
                return {
                  ...item,
                  x: (vertices[vIdx].x + vertices[nextIdx].x) / 2,
                  y: (vertices[vIdx].y + vertices[nextIdx].y) / 2
                };
              });

              const pentagonPoints = vertices.map((v) => `${v.x.toFixed(2)},${v.y.toFixed(2)}`).join(' ');

              return (
                <g>
                  <polygon points={pentagonPoints} fill="none" stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
                  {coords.map((pt, i) => {
                    const fill =
                      pt.type === 'target' ? '#dcfce7' :
                      pt.type === 'solved' ? '#dbeafe' :
                      pt.type === 'var' ? '#fef3c7' : '#ffffff';
                    const stroke =
                      pt.type === 'target' ? '#15803d' :
                      pt.type === 'solved' ? '#1d4ed8' : '#0f172a';
                    const textColor =
                      pt.type === 'target' ? '#14532d' :
                      pt.type === 'solved' ? '#1e3a8a' : '#0f172a';
                    return (
                      <g key={`n-${i}`}>
                        <circle cx={pt.x} cy={pt.y} r={nodeR} fill={fill} stroke={stroke} strokeWidth="2.1" />
                        <text
                          x={pt.x}
                          y={pt.y + 7.5}
                          textAnchor="middle"
                          fontSize="21"
                          fontStyle={pt.type === 'given' ? 'normal' : 'italic'}
                          fontWeight={pt.type === 'target' ? '700' : '500'}
                          fill={textColor}
                        >
                          {pt.label}
                        </text>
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
          <div>1. Έστω <strong>p</strong>, <strong>q</strong>, <strong>r</strong>, <strong>t</strong> και <strong>X</strong> οι αριθμοί που θα γραφτούν στους υπόλοιπους πέντε κύκλους, όπως φαίνεται στο σχήμα.</div>
          <div>2. Επειδή το άθροισμα των τριών αριθμών σε κάθε πλευρά του πενταγώνου είναι ίσο, έχουμε:<br />
            • 7 ＋ 3 ＋ p ＝ p ＋ 1 ＋ q ⇒ <strong>q ＝ 9</strong><br />
            • q ＋ 6 ＋ r ＝ r ＋ 2 ＋ X ⇒ X ＋ 2 ＝ q ＋ 6 ＝ 9 ＋ 6 ＝ 15
          </div>
          <div>3. Επομένως, ο αριθμός που πρέπει να γραφτεί στον κύκλο με την ένδειξη <strong>X</strong> είναι το <strong className="text-emerald-700">13</strong>.</div>
          <div className="text-xs text-slate-600">
            Σημείωση: Οι υπόλοιποι τρεις αριθμοί δεν προσδιορίζονται μονοσήμαντα, αλλά ικανοποιούν τις σχέσεις <strong>t ＝ p － 10</strong> και <strong>r ＝ p － 5</strong> για οποιαδήποτε τιμή επιλεγεί για το p.
          </div>

          <svg
            viewBox="0 0 260 250"
            className="w-full max-w-[280px] h-auto select-none mx-auto block bg-white rounded-xl border border-slate-200 p-2 font-serif"
            role="img"
            aria-label="Κανονικό πεντάγωνο με 10 κύκλους με τις ενδείξεις 7, t, X, 2, r, 6, q, 1, p, 3"
          >
            {(() => {
              const cx = 130;
              const cy = 128;
              const r = 90;
              const nodeR = 21;

              const vertices = Array.from({ length: 5 }, (_, i) => {
                const angle = (-90 + i * 72) * (Math.PI / 180);
                return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
              });

              const labels = [
                { label: '7', type: 'given' },
                { label: 't', type: 'var' },
                { label: 'X', type: 'target' },
                { label: '2', type: 'given' },
                { label: 'r', type: 'var' },
                { label: '6', type: 'given' },
                { label: 'q', type: 'solved' },
                { label: '1', type: 'given' },
                { label: 'p', type: 'var' },
                { label: '3', type: 'given' }
              ];

              const coords = labels.map((item, i) => {
                const vIdx = Math.floor(i / 2);
                if (i % 2 === 0) {
                  return { ...item, x: vertices[vIdx].x, y: vertices[vIdx].y };
                }
                const nextIdx = (vIdx + 1) % 5;
                return {
                  ...item,
                  x: (vertices[vIdx].x + vertices[nextIdx].x) / 2,
                  y: (vertices[vIdx].y + vertices[nextIdx].y) / 2
                };
              });

              const pentagonPoints = vertices.map((v) => `${v.x.toFixed(2)},${v.y.toFixed(2)}`).join(' ');

              return (
                <g>
                  <polygon points={pentagonPoints} fill="none" stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
                  {coords.map((pt, i) => {
                    const fill =
                      pt.type === 'target' ? '#dcfce7' :
                      pt.type === 'solved' ? '#dbeafe' :
                      pt.type === 'var' ? '#fef3c7' : '#ffffff';
                    const stroke =
                      pt.type === 'target' ? '#15803d' :
                      pt.type === 'solved' ? '#1d4ed8' : '#0f172a';
                    const textColor =
                      pt.type === 'target' ? '#14532d' :
                      pt.type === 'solved' ? '#1e3a8a' : '#0f172a';
                    return (
                      <g key={`n-${i}`}>
                        <circle cx={pt.x} cy={pt.y} r={nodeR} fill={fill} stroke={stroke} strokeWidth="2.1" />
                        <text
                          x={pt.x}
                          y={pt.y + 7.5}
                          textAnchor="middle"
                          fontSize="21"
                          fontStyle={pt.type === 'given' ? 'normal' : 'italic'}
                          fontWeight={pt.type === 'target' ? '700' : '500'}
                          fill={textColor}
                        >
                          {pt.label}
                        </text>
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
    {
      id: 23,
      officialNumber: 23,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'Joey is playing with his calculator. He starts with the number 12 and then multiplies or divides by 2 or by 3 until he has done 60 calculations. Which of the following could not be his answer?'
        : 'Ο Τζόι παίζει με την αριθμομηχανή του. Ξεκινά με τον αριθμό 12 και στη συνέχεια πολλαπλασιάζει ή διαιρεί με το 2 ή με το 3 μέχρι να κάνει 60 πράξεις. Ποιος από τους παρακάτω αριθμούς δεν θα μπορούσε να είναι το αποτέλεσμα του;',
      options: [
        { key: 'A', label: '12', raw: '12' },
        { key: 'B', label: '18', raw: '18' },
        { key: isEn ? 'C' : 'Γ', label: '36', raw: '36' },
        { key: isEn ? 'D' : 'Δ', label: '72', raw: '72' },
        { key: 'E', label: '108', raw: '108' }
      ],
      correctRaw: '36',
            explain: isEn ? (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Note first that any number can be left unchanged after <strong>two calculations</strong> by either multiplying by 2 and dividing by 2 (or vice versa), or multiplying by 3 and dividing by 3 (or vice versa).</div>
          <div>2. It is impossible to add or remove powers of 2 by multiplying or dividing by 3 (and vice versa). Hence Joey can only leave a number unchanged if he multiplies by 2 as often as he divides by 2, and multiplies by 3 as often as he divides by 3.</div>
          <div>3. Therefore, an <strong>even</strong> number of calculations can leave a number unchanged, but an <strong>odd</strong> number cannot. Also, the order of the calculations does not affect the final answer.</div>
          <div>4. Starting from <strong>12</strong>, we can check the given values:
            <br />• <strong>12</strong>: left unchanged by <strong>60</strong> (even) calculations — possible.
            <br />• <strong>18</strong>: 12 × 3 ÷ 2 (2 calculations) ＋ <strong>58</strong> (even) — possible.
            <br />• <strong>72</strong>: 12 × 2 × 3 (2 calculations) ＋ <strong>58</strong> (even) — possible.
            <br />• <strong>108</strong>: 12 × 3 × 3 (2 calculations) ＋ <strong>58</strong> (even) — possible.
          </div>
          <div>5. However, <strong>36</strong> ＝ 12 × 3 requires <strong>1</strong> calculation. It cannot be left unchanged by the remaining <strong>59</strong> (odd) calculations, so <strong className="text-emerald-700">36</strong> could not be Joey’s answer (Choice <strong>B</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Παρατηρούμε αρχικά ότι οποιοσδήποτε αριθμός μπορεί να παραμείνει αμετάβλητος μετά από <strong>δύο πράξεις</strong>, είτε πολλαπλασιάζοντας με το 2 και διαιρώντας με το 2 (ή αντίστροφα), είτε πολλαπλασιάζοντας με το 3 και διαιρώντας με το 3 (ή αντίστροφα).</div>
          <div>2. Είναι αδύνατο να προσθέσουμε ή να αφαιρέσουμε δυνάμεις του 2 πολλαπλασιάζοντας ή διαιρώντας με το 3 (και αντίστροφα). Άρα ο Τζόι μπορεί να αφήσει έναν αριθμό αμετάβλητο μόνο αν πολλαπλασιάζει με το 2 όσες φορές διαιρεί με το 2, και πολλαπλασιάζει με το 3 όσες φορές διαιρεί με το 3.</div>
          <div>3. Συνεπώς, ένα <strong>άρτιο</strong> πλήθος πράξεων μπορεί να αφήσει έναν αριθμό αμετάβλητο, ενώ ένα <strong>περιττό</strong> πλήθος όχι. Επιπλέον, η σειρά των πράξεων δεν επηρεάζει το τελικό αποτέλεσμα.</div>
          <div>4. Ξεκινώντας από το <strong>12</strong>, ελέγχουμε τις τιμές:
            <br />• <strong>12</strong>: μένει αμετάβλητο με <strong>60</strong> (άρτιες) πράξεις — εφικτό.
            <br />• <strong>18</strong>: 12 × 3 ÷ 2 (2 πράξεις) ＋ <strong>58</strong> (άρτιες) — εφικτό.
            <br />• <strong>72</strong>: 12 × 2 × 3 (2 πράξεις) ＋ <strong>58</strong> (άρτιες) — εφικτό.
            <br />• <strong>108</strong>: 12 × 3 × 3 (2 πράξεις) ＋ <strong>58</strong> (άρτιες) — εφικτό.
          </div>
          <div>5. Αντίθετα, το <strong>36</strong> ＝ 12 × 3 προκύπτει με <strong>1</strong> πράξη. Δεν μπορεί να μείνει αμετάβλητο με τις υπόλοιπες <strong>59</strong> (περιττές) πράξεις, οπότε το <strong className="text-emerald-700">36</strong> δεν μπορεί να είναι η απάντηση του Τζόι (Επιλογή <strong>Β</strong>).</div>
        </div>
      )

    },
    {
      id: 24,
      officialNumber: 24,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'The digits of the three-digit integer ‘XYZ’ are all different. The sum of the digits of the three-digit integer ‘XXY’ is the two-digit integer ‘YZ’. The sum of the digits of the two-digit integer ‘YZ’ is the one-digit integer ‘Y’. What digit does ‘X’ represent?'
        : 'Τα ψηφία του τριψήφιου ακεραίου «XYZ» είναι όλα διαφορετικά. Το άθροισμα των ψηφίων του τριψήφιου ακεραίου «XXY» είναι ο διψήφιος ακέραιος «YZ». Το άθροισμα των ψηφίων του διψήφιου ακεραίου «YZ» είναι ο μονοψήφιος ακέραιος «Y». Ποιο ψηφίο παριστάνει το «X»;',
      options: [
        { key: 'A', label: '4', raw: '4' },
        { key: 'B', label: '5', raw: '5' },
        { key: isEn ? 'C' : 'Γ', label: '6', raw: '6' },
        { key: isEn ? 'D' : 'Δ', label: '8', raw: '8' },
        { key: 'E', label: '9', raw: '9' }
      ],
      correctRaw: '9',
            explain: isEn ? (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Since the sum of the digits of the two-digit integer <strong>‘YZ’</strong> is the one-digit integer <strong>‘Y’</strong>, we have:
            <br />Y ＋ Z ＝ Y ⇒ <strong>Z ＝ 0</strong>.
          </div>
          <div>2. Because <strong>Z ＝ 0</strong>, the two-digit integer <strong>‘YZ’</strong> ends in <strong>0</strong> (it has <strong>Y</strong> tens and <strong>0</strong> units). Any number ending in 0 is a multiple of <strong>10</strong>, so its value is:
            <br /><strong>10 · Y ＋ 0 ＝ 10Y</strong>.
          </div>
          <div>3. Since the sum of the digits of the three-digit integer <strong>‘XXY’</strong> is the two-digit integer <strong>‘YZ’</strong>, we have:
            <br />X ＋ X ＋ Y ＝ 10Y ⇒ 2X ＋ Y ＝ 10Y ⇒ <strong>2X ＝ 9Y</strong>.
          </div>
          <div>4. Therefore, <strong>2X</strong> is a multiple of <strong>9</strong>. Since <strong>X</strong> is a single digit (and <strong>Y</strong> ≠ 0), we must have <strong className="text-emerald-700">X ＝ 9</strong> and <strong className="text-emerald-700">Y ＝ 2</strong>.</div>
        </div>
      ) : (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Επειδή το άθροισμα των ψηφίων του διψήφιου αριθμού <strong>‘YZ’</strong> είναι ο μονοψήφιος αριθμός <strong>‘Y’</strong>, έχουμε:
            <br />Y ＋ Z ＝ Y ⇒ <strong>Z ＝ 0</strong>.
          </div>
          <div>2. Εφόσον <strong>Z ＝ 0</strong>, ο διψήφιος αριθμός <strong>‘YZ’</strong> τελειώνει σε <strong>0</strong> (έχει <strong>Y</strong> δεκάδες και <strong>0</strong> μονάδες). Κάθε αριθμός που τελειώνει σε 0 είναι πολλαπλάσιο του <strong>10</strong>, οπότε η αξία του είναι:
            <br /><strong>10 · Y ＋ 0 ＝ 10Y</strong>.
          </div>
          <div>3. Επειδή το άθροισμα των ψηφίων του τριψήφιου αριθμού <strong>‘XXY’</strong> είναι ο διψήφιος αριθμός <strong>‘YZ’</strong>, έχουμε:
            <br />X ＋ X ＋ Y ＝ 10Y ⇒ 2X ＋ Y ＝ 10Y ⇒ <strong>2X ＝ 9Y</strong>.
          </div>
          <div>4. Επομένως, το <strong>2X</strong> είναι πολλαπλάσιο του <strong>9</strong>. Εφόσον το <strong>X</strong> είναι ψηφίο (και <strong>Y</strong> ≠ 0), πρέπει να ισχύει <strong className="text-emerald-700">X ＝ 9</strong> και <strong className="text-emerald-700">Y ＝ 2</strong>.</div>
        </div>
      )

    },
    {
      id: 25,
      officialNumber: 25,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'Two three-digit integers have all six of their digits distinct. The first digit of the second integer is twice the last digit of the first integer. What is the smallest possible sum of two such integers?'
        : 'Δύο τριψήφιοι ακέραιοι έχουν και τα έξι ψηφία τους διαφορετικά μεταξύ τους. Το πρώτο ψηφίο του δεύτερου ακεραίου είναι διπλάσιο από το τελευταίο ψηφίο του πρώτου ακεραίου. Ποιο είναι το μικρότερο δυνατό άθροισμα δύο τέτοιων ακεραίων;',
      options: [
        { key: 'A', label: '597', raw: '597' },
        { key: 'B', label: '546', raw: '546' },
        { key: isEn ? 'C' : 'Γ', label: '537', raw: '537' },
        { key: isEn ? 'D' : 'Δ', label: '535', raw: '535' },
        { key: 'E', label: '301', raw: '301' }
      ],
      correctRaw: '537',
            explain: isEn ? (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. To get the <strong>smallest possible sum</strong> of the two integers, we first need the sum of the digits in the <strong>hundreds place</strong> to be as small as possible. There are two cases to consider:</div>
          <div>2. <strong>Case 1 (one hundreds digit is 1):</strong> The other hundreds digit must be twice the last digit of the first integer. Without repeating digits, the smallest possible value for that last digit is <strong>2</strong>, so the other hundreds digit is 2 × 2 ＝ <strong>4</strong>. Here the hundreds sum is <strong>1 ＋ 4 ＝ 5</strong>, and the digits used so far are <strong>1, 2, and 4</strong>.</div>
          <div>3. <strong>Case 2 (neither hundreds digit is 1):</strong> Then <strong>1</strong> can be the last digit of one integer, making the hundreds digit of the other integer 2 × 1 ＝ <strong>2</strong>. The smallest remaining digit for the first hundreds place is <strong>3</strong>. Here the hundreds sum is also <strong>2 ＋ 3 ＝ 5</strong>, and the digits used so far are <strong>1, 2, and 3</strong>.</div>
          <div>4. Since both cases give the same hundreds sum (<strong>5</strong>), we compare the smallest available digits for the <strong>tens places</strong>:
            <br />• <strong>Case 1:</strong> remaining smallest digits are <strong>0</strong> and <strong>3</strong> (sum ＝ <strong>3</strong>).
            <br />• <strong>Case 2:</strong> remaining smallest digits are <strong>0</strong> and <strong>4</strong> (sum ＝ <strong>4</strong>).
          </div>
          <div>5. Since <strong>0 ＋ 3 ＜ 0 ＋ 4</strong>, the smallest sum comes from Case 1 (hundreds digits <strong>1</strong> and <strong>4</strong>). One possible sum giving the minimum value is <strong>102 ＋ 435 ＝</strong> <strong className="text-emerald-700">537</strong>.</div>
        </div>
      ) : (
        <div className="space-y-2.5 font-mono text-slate-900">
          <div>1. Για να έχουμε το <strong>μικρότερο δυνατό άθροισμα</strong> των δύο ακεραίων, πρέπει πρώτα το άθροισμα των ψηφίων στις <strong>εκατοντάδες</strong> να είναι όσο το δυνατόν μικρότερο. Υπάρχουν δύο περιπτώσεις:</div>
          <div>2. <strong>Περίπτωση 1 (το ένα ψηφίο των εκατοντάδων είναι 1):</strong> Το άλλο ψηφίο των εκατοντάδων πρέπει να είναι διπλάσιο από το τελευταίο ψηφίο του πρώτου αριθμού. Χωρίς επανάληψη ψηφίων, η μικρότερη δυνατή τιμή για αυτό το τελευταίο ψηφίο είναι το <strong>2</strong>, άρα το άλλο ψηφίο των εκατοντάδων είναι 2 × 2 ＝ <strong>4</strong>. Εδώ το άθροισμα των εκατοντάδων είναι <strong>1 ＋ 4 ＝ 5</strong> και έχουν χρησιμοποιηθεί τα ψηφία <strong>1, 2 και 4</strong>.</div>
          <div>3. <strong>Περίπτωση 2 (κανένα ψηφίο των εκατοντάδων δεν είναι 1):</strong> Τότε το <strong>1</strong> μπορεί να είναι το τελευταίο ψηφίο του ενός αριθμού, κάνοντας το ψηφίο των εκατοντάδων του άλλου 2 × 1 ＝ <strong>2</strong>. Το μικρότερο διαθέσιμο ψηφίο για τις εκατοντάδες του πρώτου αριθμού είναι το <strong>3</strong>. Εδώ το άθροισμα των εκατοντάδων είναι πάλι <strong>2 ＋ 3 ＝ 5</strong> και έχουν χρησιμοποιηθεί τα ψηφία <strong>1, 2 και 3</strong>.</div>
          <div>4. Επειδή και οι δύο περιπτώσεις δίνουν το ίδιο άθροισμα στις εκατοντάδες (<strong>5</strong>), συγκρίνουμε τα μικρότερα διαθέσιμα ψηφία για τις <strong>δεκάδες</strong>:
            <br />• <strong>Περίπτωση 1:</strong> τα μικρότερα διαθέσιμα είναι τα <strong>0</strong> και <strong>3</strong> (άθροισμα ＝ <strong>3</strong>).
            <br />• <strong>Περίπτωση 2:</strong> τα μικρότερα διαθέσιμα είναι τα <strong>0</strong> και <strong>4</strong> (άθροισμα ＝ <strong>4</strong>).
          </div>
          <div>5. Εφόσον <strong>0 ＋ 3 ＜ 0 ＋ 4</strong>, το μικρότερο άθροισμα προκύπτει από την Περίπτωση 1 (εκατοντάδες <strong>1</strong> και <strong>4</strong>). Ένα πιθανό άθροισμα που δίνει την ελάχιστη τιμή είναι <strong>102 ＋ 435 ＝</strong> <strong className="text-emerald-700">537</strong>.</div>
        </div>
      )

    }
  ];
}

export default function JuniorKangaroo2025Page() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];
  const questions = getQuestionsJuniorKangaroo2025(locale);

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
        { "@type": "ListItem", "position": 3, "name": t.schemaCurrent, "item": `${baseUrl}/protipa/junior-kangaroo/junior-kangaroo-2025` }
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
