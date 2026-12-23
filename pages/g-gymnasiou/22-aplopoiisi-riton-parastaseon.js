import React, { useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Layout from '../../components/Layout';

function toCleanUppercase(str) {
  if (!str) return '';
  const parts = str.split(/(Γ')/g);
  return parts
    .map((part) => {
      if (part === "Γ'") return "Γ'";
      return part.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
    })
    .join('');
}

const Frac = ({ num, den, small = false, className = '' }) => (
  <span className={`inline-flex items-center align-middle mx-0.5 sm:mx-1 font-mono shrink-0 max-w-full ${className}`}>
    <span className={`inline-flex flex-col items-stretch justify-center text-center leading-none ${small ? 'text-[0.82em]' : 'text-[0.92em]'}`}>
      <span className="px-1.5 pb-[3px] whitespace-nowrap">{num}</span>
      <span className="w-full border-t-[1.8px] border-current block" />
      <span className="px-1.5 pt-[3px] whitespace-nowrap">{den}</span>
    </span>
  </span>
);

function Pow({ base, exp, className = '' }) {
  return (
    <span className={`inline-flex items-baseline whitespace-nowrap ${className}`}>
      <span>{base}</span>
      <sup className="text-[0.72em] leading-none ml-0.5">{exp}</sup>
    </span>
  );
}

const Cancel = ({ children }) => (
  <span className="relative inline-block px-0.5 text-rose-600 font-bold">
    <span>{children}</span>
    <span
      aria-hidden="true"
      className="pointer-events-none absolute left-0 right-0 top-1/2 border-t-2 border-rose-500 -rotate-12"
    />
  </span>
);

function CustomSlider({ label, min, max, value, onChange, color = '#4f46e5' }) {
  const trackRef = useRef(null);
  const draggingRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  const percentage = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  const commitValue = useCallback(
    (clientX) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const next = Math.round(min + ratio * (max - min));
      onChange(Math.max(min, Math.min(max, next)));
    },
    [min, max, onChange]
  );

  const handlePointerDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    draggingRef.current = true;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (_) {
      // ignore fallback
    }
    commitValue(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    commitValue(e.clientX);
  };

  const finishDrag = (e) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    try {
      if (e?.pointerId !== undefined && e.currentTarget?.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch (_) {
      // ignore
    }
  };

  return (
    <div className="space-y-1.5 select-none min-w-0 p-3 rounded-xl border border-slate-200 bg-white">
      <div className="flex justify-between items-center text-xs font-semibold text-slate-700 gap-2">
        <span className="break-words [overflow-wrap:anywhere]">{label}</span>
        <span
          className="font-mono font-black px-2 py-0.5 rounded border text-xs sm:text-sm bg-slate-50 shrink-0"
          style={{ color, borderColor: color }}
        >
          {value}
        </span>
      </div>

      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            onChange(Math.min(max, value + 1));
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault();
            onChange(Math.max(min, value - 1));
          }
        }}
        className="relative h-7 flex items-center cursor-pointer group touch-none"
      >
        <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden relative pointer-events-none">
          <div className="h-full transition-all duration-75" style={{ width: `${percentage}%`, backgroundColor: color }} />
        </div>
        <div
          className={`absolute w-5 h-5 bg-white border-2 rounded-full shadow-md transition-transform duration-75 -translate-x-1/2 flex items-center justify-center pointer-events-none ${
            isDragging ? 'scale-125 ring-2 ring-indigo-300' : 'group-hover:scale-110'
          }`}
          style={{ left: `${percentage}%`, borderColor: color }}
        >
          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
        </div>
      </div>
    </div>
  );
}

const I18N = {
  el: {
    pageTitle: "Ρητές Παραστάσεις & Απλοποίηση | Θεωρία Γ' Γυμνασίου",
    pageDesc: "Αναλυτική θεωρία για την έννοια των ρητών παραστάσεων, τους περιορισμούς παρονομαστή και την απλοποίηση τους για τη Γ' Γυμνασίου.",
    backNav: "Γ' Γυμνασίου",
    heroBadge: "ΚΕΦΑΛΑΙΟ 20 • Γ' ΓΥΜΝΑΣΙΟΥ",
    heroTitle: "Ρητές Παραστάσεις & Απλοποίηση",
    heroDesc: "Για να απλοποιήσουμε μια ρητή παράσταση, παραγοντοποιούμε αριθμητή και παρονομαστή και διαγράφουμε μόνο κοινούς παράγοντες.",
    btnExercises: "ΑΣΚΗΣΕΙΣ",
    btnGoExercises: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    card1Badge: "1",
    card1Title: "Τι είναι η Ρητή Παράσταση",
    card1DefTitle: "Ορισμός:",
    card1DefDesc: "Πηλίκο δύο πολυωνύμων P(x) και Q(x), όπου το Q(x) δεν είναι το μηδενικό πολυώνυμο.",
    card1Rule: "Περιορισμός: Διαγράφουμε από το πεδίο ορισμού κάθε τιμή του x που μηδενίζει τον παρονομαστή.",

    card2Badge: "2",
    card2Title: "Κανόνας Απλοποίησης",
    card2Step1: "1. Παραγοντοποιούμε πλήρως τον αριθμητή.",
    card2Step2: "2. Παραγοντοποιούμε πλήρως τον παρονομαστή.",
    card2Step3: "3. Διαγράφουμε κοινούς παράγοντες (όχι μεμονωμένους όρους αθροίσματος).",

    card3Badge: "3",
    card3Title: "Συχνή Παγίδα",
    card3DescPre: "Στην παράσταση",
    card3DescPost: "ΔΕΝ μπορούμε να διαγράψουμε το x, γιατί στον αριθμητή είναι όρος αθροίσματος και όχι παράγοντας γινομένου.",
    card3RightLabel: "Σωστό:",

    labBadge: "ΕΡΓΑΣΤΗΡΙΟ ΑΠΛΟΠΟΙΗΣΗΣ",
    labTitle: "Διαδραστική Απλοποίηση Ρητής Παράστασης",
    labDesc: "Ρύθμισε τις παραμέτρους k και m και επίλεξε τύπο παράστασης για να δεις βήμα-βήμα την απλοποίηση σε κανονική κλασματική μορφή.",
    modeDiffLabel: "Διαφορά τετραγώνων:",
    modeTrinLabel: "Τριώνυμο:",
    sliderK: "Παράμετρος k (κοινός παράγοντας):",
    sliderM: "Παράμετρος m (δεύτερος παράγοντας):",
    domainLabel: "Περιορισμός:",
    simplifiedLabel: "Απλοποιημένη μορφή:",
    evalLabel: "Τιμή για x ＝ 10:",
    stepTitle: "Αναλυτική Απλοποίηση (Κοινός Παράγοντας)",
    step1: "1. Αρχική παράσταση",
    step2: "2. Παραγοντοποίηση & διαγραφή",
    step3: "3. Τελικό αποτέλεσμα",

    solvedTitle: "Λυμένα Προβλήματα",
    prob1Badge: "ΠΡΟΒΛΗΜΑ 1: ΑΛΓΕΒΡΙΚΗ ΑΠΛΟΠΟΙΗΣΗ",
    prob1Title: "Απλοποίηση με διαφορά τετραγώνων",
    prob1Desc: "Να απλοποιηθεί η ρητή παράσταση και να σημειωθεί ο περιορισμός:",

    prob2Badge: "ΠΡΟΒΛΗΜΑ 2: ΠΡΟΒΛΗΜΑ ΑΝΑΛΟΓΙΑΣ / ΤΑΧΥΤΗΤΑΣ",
    prob2Title: "Μέση ταχύτητα σε συνάρτηση με το x",
    prob2Desc: "Ένα όχημα διανύει απόσταση x² － 25 km σε χρόνο x － 5 h (με x ＞ 5). Βρείτε τη μέση ταχύτητά του σε km/h και υπολογίστε τη για x ＝ 15.",
    prob2Res: "Μέση ταχύτητα: v(x) ＝ x ＋ 5 km/h  ➔  για x ＝ 15: 20 km/h.",

    alertTitle: "ΠΡΟΣΟΧΗ ΣΤΗΝ ΑΠΛΟΠΟΙΗΣΗ",
    alert1: "Δεν απλοποιούμε όρους που προστίθενται ή αφαιρούνται μέσα σε άθροισμα.",
    alert2: "Ο περιορισμός Q(x) ≠ 0 ελέγχεται στον ΑΡΧΙΚΟ παρονομαστή πριν τη διαγραφή.",
    alert3: "Αν μετά την απλοποίηση μείνει 1 στον αριθμητή, το κρατάμε υποχρεωτικά.",

    bottomTitle: "Εξασκηθείτε στις Ρητές Παραστάσεις!",
    bottomDesc: "Λύστε 10 δυναμικές ασκήσεις και προβλήματα με αυτόματη εναλλαγή σε κάθε refresh.",
    bottomBtn: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Ρητές Παραστάσεις & Απλοποίηση"
  },
  en: {
    pageTitle: "Rational Expressions & Simplification | Grade 9 Theory",
    pageDesc: "Theory on rational expressions, domain restrictions, and simplification for Grade 9 with an interactive lab and word problems.",
    backNav: "Grade 9",
    heroBadge: "CHAPTER 20 • GRADE 9",
    heroTitle: "Rational Expressions & Simplification",
    heroDesc: "To simplify a rational expression, factor the numerator and denominator and cancel only common factors.",
    btnExercises: "EXERCISES",
    btnGoExercises: "GO TO EXERCISES",

    card1Badge: "1",
    card1Title: "What Is a Rational Expression",
    card1DefTitle: "Definition:",
    card1DefDesc: "A ratio of two polynomials P(x) and Q(x), where Q(x) is not the zero polynomial.",
    card1Rule: "Domain restriction: Exclude any x-value that makes the denominator zero.",

    card2Badge: "2",
    card2Title: "Simplification Rule",
    card2Step1: "1. Factor the numerator completely.",
    card2Step2: "2. Factor the denominator completely.",
    card2Step3: "3. Cancel common factors (never individual terms of a sum).",

    card3Badge: "3",
    card3Title: "Common Pitfall",
    card3DescPre: "In",
    card3DescPost: "you CANNOT cancel x, because in the numerator it is a term of a sum, not a product factor.",
    card3RightLabel: "Correct:",

    labBadge: "SIMPLIFICATION LAB",
    labTitle: "Interactive Rational Expression Lab",
    labDesc: "Adjust k and m and switch modes to see the step-by-step simplification in proper fraction form.",
    modeDiffLabel: "Difference of squares:",
    modeTrinLabel: "Trinomial:",
    sliderK: "Parameter k (common factor):",
    sliderM: "Parameter m (second factor):",
    domainLabel: "Restriction:",
    simplifiedLabel: "Simplified form:",
    evalLabel: "Value at x ＝ 10:",
    stepTitle: "Step-by-Step Simplification (Common Factor)",
    step1: "1. Original expression",
    step2: "2. Factor & cancel",
    step3: "3. Final result",

    solvedTitle: "Solved Problems",
    prob1Badge: "PROBLEM 1: ALGEBRAIC SIMPLIFICATION",
    prob1Title: "Simplifying with difference of squares",
    prob1Desc: "Simplify the rational expression and state the restriction:",

    prob2Badge: "PROBLEM 2: RATE WORD PROBLEM",
    prob2Title: "Average speed in terms of x",
    prob2Desc: "A vehicle travels x² － 25 km in x － 5 h (with x ＞ 5). Find its average speed in km/h and evaluate at x ＝ 15.",
    prob2Res: "Average speed: v(x) ＝ x ＋ 5 km/h  ➔  at x ＝ 15: 20 km/h.",

    alertTitle: "WATCH OUT WHEN SIMPLIFYING",
    alert1: "Never cancel terms inside a sum or difference.",
    alert2: "Check Q(x) ≠ 0 on the ORIGINAL denominator before canceling.",
    alert3: "Keep 1 in the numerator if everything else cancels.",

    bottomTitle: "Practice Rational Expressions!",
    bottomDesc: "Solve 10 dynamic exercises and word problems with automatic refresh.",
    bottomBtn: "GO TO EXERCISES",

    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Rational Expressions & Simplification"
  }
};

export default function AplopoiisiRitonParastaseonTheory() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/22-aplopoiisi-riton-parastaseon`;

  const [mode, setMode] = useState('diff');
  const [paramK, setParamK] = useState(4);
  const [paramM, setParamM] = useState(3);

  const sampleX = 10;
  const isDiff = mode === 'diff';
  const simplifiedExpr = isDiff ? `x ＋ ${paramK}` : `x ＋ ${paramM}`;
  const excludedVal = isDiff ? paramK : -paramK;
  const evalVal = isDiff ? sampleX + paramK : sampleX + paramM;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LearningResource',
        '@id': `${pageUrl}#learning-resource`,
        name: t.pageTitle,
        description: t.pageDesc,
        inLanguage: locale,
        educationalLevel: isEn ? 'Grade 9' : "Γ' Γυμνασίου",
        typicalAgeRange: '14-15',
        isAccessibleForFree: true,
        provider: { '@id': 'https://learnmaths.gr/#organization' },
        url: pageUrl
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.breadcrumbHome, item: `${baseUrl}/` },
          { '@type': 'ListItem', position: 2, name: t.breadcrumbGrade, item: `${baseUrl}/g-gymnasiou` },
          { '@type': 'ListItem', position: 3, name: t.breadcrumbChapter, item: pageUrl }
        ]
      }
    ]
  };

  return (
    <Layout
      title={t.pageTitle}
      description={t.pageDesc}
      backUrl="/g-gymnasiou"
      backText={t.backNav}
      showAds={true}
      actionButton={
        <Link
          href="/g-gymnasiou/22-aplopoiisi-riton-parastaseon-ask"
          locale={locale}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-md transition-all whitespace-nowrap"
        >
          <span>🎯 {toCleanUppercase(t.btnExercises)}</span>
        </Link>
      }
    >
      <Head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </Head>

      <div className="w-full min-w-0 max-w-[1920px] mx-auto px-3 sm:px-6 lg:px-12 py-4 sm:py-6 pb-28 overflow-x-hidden text-slate-800 space-y-8">
        {/* HERO */}
        <section className="rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-800 to-blue-900 text-white p-5 sm:p-8 shadow-xl">
          <span className="inline-block px-2.5 py-1 rounded-full bg-white/10 text-indigo-200 text-[11px] font-bold uppercase tracking-wider mb-2">
            {toCleanUppercase(t.heroBadge)}
          </span>
          <h1 className="text-2xl sm:text-4xl font-black mb-2">{t.heroTitle}</h1>
          <p className="text-indigo-100 text-xs sm:text-base max-w-3xl mb-4 flex flex-wrap items-center gap-1">
            <span>{isEn ? 'A rational expression has the form' : 'Μια ρητή παράσταση έχει τη μορφή'}</span>
            <Frac num="P(x)" den="Q(x)" small className="text-white" />
            <span>{isEn ? 'with Q(x) ≠ 0.' : 'με Q(x) ≠ 0.'}</span>{' '}
            <span>{t.heroDesc}</span>
          </p>
          <Link
            href="/g-gymnasiou/22-aplopoiisi-riton-parastaseon-ask"
            locale={locale}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-bold rounded-xl shadow"
          >
            <span>🎯 {toCleanUppercase(t.btnGoExercises)}</span>
          </Link>
        </section>

        {/* THEORY CARDS */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 font-black flex items-center justify-center">{t.card1Badge}</span>
              <h2 className="text-lg font-bold text-slate-900">{t.card1Title}</h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600"><strong>{t.card1DefTitle}</strong> {t.card1DefDesc}</p>
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 font-mono text-xs font-bold text-indigo-950">
              {t.card1Rule}
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 font-black flex items-center justify-center">{t.card2Badge}</span>
              <h2 className="text-lg font-bold text-slate-900">{t.card2Title}</h2>
            </div>
            <ul className="text-xs sm:text-sm text-slate-700 space-y-1.5">
              <li>{t.card2Step1}</li>
              <li>{t.card2Step2}</li>
              <li>{t.card2Step3}</li>
            </ul>
          </div>

          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 font-black flex items-center justify-center">{t.card3Badge}</span>
              <h2 className="text-lg font-bold text-slate-900">{t.card3Title}</h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 flex flex-wrap items-center gap-1">
              <span>{t.card3DescPre}</span>
              <Frac num="x ＋ 2" den="x" small className="text-slate-900 font-bold" />
              <span>{t.card3DescPost}</span>
            </p>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 font-mono text-xs sm:text-sm font-bold text-amber-950 flex flex-wrap items-center gap-1">
              <span>{t.card3RightLabel}</span>
              <Frac num={<span><Pow base="x" exp="2" /> － 9</span>} den="x － 3" small />
              <span>＝</span>
              <Frac num={<span><Cancel>(x－3)</Cancel>·(x＋3)</span>} den={<Cancel>x－3</Cancel>} small />
              <span>＝ x ＋ 3</span>
              <span className="text-[11px] font-sans text-amber-800">(x ≠ 3)</span>
            </div>
          </div>
        </div>

        {/* INTERACTIVE LAB */}
        <section className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-md space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <span className="inline-block px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold uppercase tracking-wider mb-1">
              ➗ {toCleanUppercase(t.labBadge)}
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">{t.labTitle}</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{t.labDesc}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* CONTROLS */}
            <div className="lg:col-span-5 space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => setMode('diff')}
                  className={`px-3 py-2.5 rounded-xl font-bold text-xs sm:text-sm border text-left cursor-pointer flex flex-wrap items-center gap-2 transition ${
                    isDiff ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>{t.modeDiffLabel}</span>
                  <Frac
                    num={<span><Pow base="x" exp="2" /> － <Pow base="k" exp="2" /></span>}
                    den="x － k"
                    small
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setMode('trin')}
                  className={`px-3 py-2.5 rounded-xl font-bold text-xs sm:text-sm border text-left cursor-pointer flex flex-wrap items-center gap-2 transition ${
                    !isDiff ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>{t.modeTrinLabel}</span>
                  <Frac
                    num={<span><Pow base="x" exp="2" /> ＋ (k＋m)x ＋ km</span>}
                    den="x ＋ k"
                    small
                  />
                </button>
              </div>

              <CustomSlider label={t.sliderK} min={1} max={8} value={paramK} onChange={setParamK} color="#4f46e5" />
              {!isDiff && (
                <CustomSlider label={t.sliderM} min={1} max={8} value={paramM} onChange={setParamM} color="#059669" />
              )}

              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1 font-mono text-xs sm:text-sm">
                <div><strong>{t.domainLabel}</strong> x ≠ {excludedVal}</div>
                <div className="font-black text-emerald-950">{t.simplifiedLabel} {simplifiedExpr}</div>
                <div className="text-slate-700">{t.evalLabel} {evalVal}</div>
              </div>
            </div>

            {/* CLEAN FRACTION CHAIN (NO GIANT SVG) */}
            <div className="lg:col-span-7 bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-5 flex flex-col justify-center">
              <div className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-500 text-center">
                {t.stepTitle}
              </div>

              {/* Single-line equation view */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs flex flex-wrap items-center justify-center gap-x-2 gap-y-4 text-base sm:text-xl font-mono font-bold text-slate-900">
                <Frac
                  num={
                    isDiff ? (
                      <span><Pow base="x" exp="2" /> － {paramK * paramK}</span>
                    ) : (
                      <span><Pow base="x" exp="2" /> ＋ {paramK + paramM}x ＋ {paramK * paramM}</span>
                    )
                  }
                  den={isDiff ? `x － ${paramK}` : `x ＋ ${paramK}`}
                />
                <span className="text-slate-400 font-black">＝</span>
                <Frac
                  num={
                    isDiff ? (
                      <span className="inline-flex items-center gap-1">
                        <Cancel>(x － {paramK})</Cancel>
                        <span>·</span>
                        <span className="text-emerald-700">(x ＋ {paramK})</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <Cancel>(x ＋ {paramK})</Cancel>
                        <span>·</span>
                        <span className="text-emerald-700">(x ＋ {paramM})</span>
                      </span>
                    )
                  }
                  den={<Cancel>{isDiff ? `x － ${paramK}` : `x ＋ ${paramK}`}</Cancel>}
                />
                <span className="text-slate-400 font-black">＝</span>
                <span className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-black">
                  {simplifiedExpr}
                </span>
              </div>

              {/* Compact step summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-white border border-slate-200">
                  <div className="font-bold text-slate-500 mb-1">{t.step1}</div>
                  <div className="font-mono font-bold text-slate-900">
                    {t.domainLabel} <span className="text-rose-600">x ≠ {excludedVal}</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200">
                  <div className="font-bold text-slate-500 mb-1">{t.step2}</div>
                  <div className="font-mono font-bold text-rose-600">
                    {isDiff ? `(x － ${paramK})` : `(x ＋ ${paramK})`}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="font-bold text-emerald-800 mb-1">{t.step3}</div>
                  <div className="font-mono font-black text-emerald-900">{simplifiedExpr}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SOLVED PROBLEMS */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-sm space-y-3">
            <span className="inline-block px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
              {toCleanUppercase(t.prob1Badge)}
            </span>
            <h3 className="text-lg font-bold text-slate-900">{t.prob1Title}</h3>
            <p className="text-xs sm:text-sm text-slate-600">{t.prob1Desc}</p>
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm sm:text-base font-mono font-bold text-emerald-950 flex flex-wrap items-center gap-1.5">
              <Frac num={<span><Pow base="x" exp="2" /> － 4</span>} den="x － 2" />
              <span>＝</span>
              <Frac num={<span><Cancel>(x － 2)</Cancel>·(x ＋ 2)</span>} den={<Cancel>x － 2</Cancel>} />
              <span>＝ x ＋ 2</span>
              <span className="text-xs font-sans text-emerald-800">(x ≠ 2)</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-sm space-y-3">
            <span className="inline-block px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
              {toCleanUppercase(t.prob2Badge)}
            </span>
            <h3 className="text-lg font-bold text-slate-900">{t.prob2Title}</h3>
            <p className="text-xs sm:text-sm text-slate-600">{t.prob2Desc}</p>
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-mono font-bold text-emerald-950 flex flex-wrap items-center gap-1.5">
              <span>v(x) ＝</span>
              <Frac num={<span><Pow base="x" exp="2" /> － 25</span>} den="x － 5" />
              <span>＝ x ＋ 5</span>
              <span className="text-xs font-sans text-emerald-800">➔ v(15) ＝ 20 km/h</span>
            </div>
          </div>
        </section>

        {/* ALERT BOX */}
        <section className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-5 sm:p-7">
          <h3 className="text-lg font-black text-amber-950 mb-2">⚠️ {toCleanUppercase(t.alertTitle)}</h3>
          <ul className="space-y-1.5 text-xs sm:text-sm text-amber-900 list-disc pl-5">
            <li>{t.alert1}</li>
            <li>{t.alert2}</li>
            <li>{t.alert3}</li>
          </ul>
        </section>

        {/* BOTTOM CTA */}
        <section className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-6 sm:p-10 text-white text-center shadow-xl">
          <h2 className="text-2xl sm:text-3xl font-black mb-2">{t.bottomTitle}</h2>
          <p className="text-emerald-100 text-xs sm:text-base max-w-2xl mx-auto mb-5">{t.bottomDesc}</p>
          <Link
            href="/g-gymnasiou/22-aplopoiisi-riton-parastaseon-ask"
            locale={locale}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-emerald-800 font-black rounded-2xl shadow hover:bg-emerald-50"
          >
            <span>🎯 {toCleanUppercase(t.bottomBtn)}</span>
          </Link>
        </section>
      </div>
    </Layout>
  );
}
