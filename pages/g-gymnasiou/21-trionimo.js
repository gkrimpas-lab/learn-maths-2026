import React, { useState, useRef, useCallback, useEffect } from 'react';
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

function Pow({ base, exp, className = '' }) {
  return (
    <span className={`inline-flex items-baseline whitespace-nowrap ${className}`}>
      <span>{base}</span>
      <sup className="text-[0.72em] leading-none ml-0.5">{exp}</sup>
    </span>
  );
}

function CustomSlider({ label, min, max, value, onChange, color = '#4f46e5', active = false }) {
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
      // fallback if synthetic event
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
    <div
      className={`space-y-1.5 select-none min-w-0 p-3 rounded-xl border transition-colors ${
        active ? 'bg-white border-amber-400 shadow-xs' : 'bg-white/80 border-slate-200'
      }`}
    >
      <div className="flex justify-between items-center text-xs font-semibold text-slate-700 gap-2">
        <span className="break-words [overflow-wrap:anywhere]">{label}</span>
        <span
          className="font-mono font-black px-2 py-0.5 rounded border text-xs sm:text-sm bg-slate-50 shrink-0"
          style={{ color, borderColor: active ? color : '#e2e8f0' }}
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

      <div className="flex justify-between text-[10px] text-slate-400 font-mono px-0.5">
        <span>{min}</span>
        <span>0</span>
        <span>{max}</span>
      </div>
    </div>
  );
}


function fmtMid(val, suffix = '') {
  if (val === 0) return '';
  if (val < 0) return `－ ${Math.abs(val)}${suffix}`;
  return `＋ ${val}${suffix}`;
}

const I18N = {
  el: {
    pageTitle: "Παραγοντοποίηση Τριωνύμου x² ＋ (β＋γ)x ＋ βγ | Θεωρία Γ' Γυμνασίου",
    pageDesc: "Αναλυτική θεωρία για το τριώνυμο της μορφής x² ＋ (β＋γ)x ＋ βγ ＝ (x＋β)(x＋γ) για τη Γ' Γυμνασίου με εργαστήριο εμβαδού και λυμένα προβλήματα.",
    backNav: "Γ' Γυμνασίου",
    heroBadge: "ΚΕΦΑΛΑΙΟ 19 • Γ' ΓΥΜΝΑΣΙΟΥ",
    heroTitle: "Παραγοντοποίηση Τριωνύμου: x² ＋ (β＋γ)x ＋ βγ",
    heroDesc: "Μαθαίνουμε να γράφουμε ένα τριώνυμο της μορφής x² ＋ S·x ＋ P ως γινόμενο (x ＋ β)(x ＋ γ), βρίσκοντας δύο αριθμούς β και γ με άθροισμα S και γινόμενο P.",
    btnExercises: "ΑΣΚΗΣΕΙΣ",
    btnGoExercises: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    card1Badge: "1",
    card1Title: "Η Ταυτότητα Αθροίσματος – Γινομένου",
    card1DefTitle: "Βασικός Τύπος:",
    card1DefDesc: "Ψάχνουμε δύο αριθμούς β και γ ώστε το άθροισμά τους να είναι ο συντελεστής του x και το γινόμενό τους να είναι ο σταθερός όρος.",
    card1ExampleLabel: "Παράδειγμα:",

    card2Badge: "2",
    card2Title: "Οδηγός Προσήμων για τα β και γ",
    card2Desc: "Το πρόσημο του γινομένου P ＝ β·γ και του αθροίσματος S ＝ β＋γ μάς δείχνει αμέσως τα πρόσημα των δύο αριθμών:",
    card2Row1: "P ＞ 0, S ＞ 0  ➔  β ＞ 0 και γ ＞ 0 (και οι δύο θετικοί)",
    card2Row2: "P ＞ 0, S ＜ 0  ➔  β ＜ 0 και γ ＜ 0 (και οι δύο αρνητικοί)",
    card2Row3: "P ＜ 0  ➔  ετερόσημοι (ο μεγαλύτερος κατ' απόλυτη τιμή παίρνει το πρόσημο του S)",

    card3Badge: "3",
    card3Title: "Σχέση με την Ομαδοποίηση",
    card3Desc: "Αντικαθιστώντας το (β＋γ)x με βx ＋ γx, το τριώνυμο γίνεται τετραώνυμο και παραγοντοποιείται με ομαδοποίηση:",
    card3Note: "x² ＋ βx ＋ γx ＋ βγ ＝ x(x ＋ β) ＋ γ(x ＋ β) ＝ (x ＋ β)(x ＋ γ)",

    labBadge: "ΕΡΓΑΣΤΗΡΙΟ ΕΜΒΑΔΟΥ & ΠΡΟΣΗΜΩΝ",
    labTitle: "Διαδραστικό Τριώνυμο: (x ＋ β)(x ＋ γ)",
    labDesc: "Κούνησε τα β και γ για να δεις αμέσως ποια κομμάτια του ορθογωνίου αλλάζουν, πώς ενημερώνεται το άθροισμα S και το γινόμενο P.",
    presetsLabel: "Παραδείγματα:",
    sliderBeta: "β (1ος αριθμός)",
    sliderGamma: "γ (2ος αριθμός)",
    changedPill: (k, d) => `Μεταβολή ${k}: ${d > 0 ? `＋${d}` : d}`,
    sumLabel: "Άθροισμα S ＝ β ＋ γ",
    prodLabel: "Γινόμενο P ＝ β · γ",
    chainTitle: "Αλυσίδα παραγοντοποίησης",
    svgAria: "Ορθογώνιο χωρισμένο σε 4 περιοχές: x², βx, γx, βγ",

    solvedTitle: "Λυμένα Προβλήματα Τριωνύμου",
    prob1Badge: "ΠΡΟΒΛΗΜΑ 1: ΕΥΡΕΣΗ ΑΡΙΘΜΩΝ ΜΕ ΑΡΝΗΤΙΚΟ ΠΡΟΣΗΜΟ",
    prob1Title: "Παραγοντοποίηση με ετερόσημους αριθμούς",
    prob1Desc: "Να παραγοντοποιηθεί το τριώνυμο:",
    prob1ColStep: "Βήμα",
    prob1ColOps: "Πράξεις",
    prob1S1: "1. Ζητούμενα S, P",
    prob1S2: "2. Επιλογή β, γ",
    prob1S3: "3. Τελικό γινόμενο",

    prob2Badge: "ΠΡΟΒΛΗΜΑ 2: ΓΕΩΜΕΤΡΙΚΗ ΕΦΑΡΜΟΓΗ ΕΜΒΑΔΟΥ",
    prob2Title: "Διαστάσεις ορθογωνίου από τριώνυμο",
    prob2DescPre: "Ένα ορθογώνιο έχει εμβαδόν",
    prob2DescPost: "(με x ＞ 0). Βρείτε τις δύο πλευρές του (μήκος και πλάτος).",
    prob2ColStep: "Βήμα",
    prob2ColOps: "Πράξεις",
    prob2S1: "1. Ζητούμενα S, P",
    prob2S2: "2. Επιλογή β, γ",
    prob2S3: "3. Διαστάσεις",
    prob2ResFinal: "Πλευρές ορθογωνίου:",

    alertTitle: "ΠΡΟΣΟΧΗ: ΣΥΝΗΘΗ ΛΑΘΗ ΣΤΟ ΤΡΙΩΝΥΜΟ",
    alert1Title: "Μπερδέματα στα πρόσημα όταν P ＜ 0:",
    alert1Desc: "Στο x² － 2x － 15 θέλουμε γινόμενο －15 και άθροισμα －2. Άρα β ＝ －5 και γ ＝ ＋3 (όχι ＋5 και －3).",
    alert2Title: "Επαλήθευση πάντα με το γινόμενο:",
    alert2Desc: "Αναπτύσσοντας το (x ＋ β)(x ＋ γ) πρέπει να ξαναβρίσκουμε το αρχικό τριώνυμο.",
    alert3Title: "Κοινός παράγοντας πρώτα:",
    alert3Desc: "Αν υπάρχει συντελεστής μπροστά από το x² (π.χ. 2x² ＋ 10x ＋ 12), βγάζουμε πρώτα το 2: 2(x² ＋ 5x ＋ 6).",

    bottomTitle: "Εξασκηθείτε στο Τριώνυμο!",
    bottomDesc: "Δοκιμάστε τις γνώσεις σας σε 10 δυναμικές ασκήσεις και προβλήματα με δεξαμενές εκδοχών και αυτόματη εναλλαγή σε κάθε refresh.",
    bottomBtn: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Παραγοντοποίηση Τριωνύμου"
  },
  en: {
    pageTitle: "Factoring Trinomials x² ＋ (b＋c)x ＋ bc | Grade 9 Theory",
    pageDesc: "Complete theory on factoring trinomials of the form x² ＋ (b＋c)x ＋ bc ＝ (x＋b)(x＋c) for Grade 9 with an interactive area lab and solved problems.",
    backNav: "Grade 9",
    heroBadge: "CHAPTER 19 • GRADE 9",
    heroTitle: "Factoring Trinomials: x² ＋ (b＋c)x ＋ bc",
    heroDesc: "Learn to write a trinomial x² ＋ S·x ＋ P as (x ＋ b)(x ＋ c) by finding two numbers b and c with sum S and product P.",
    btnExercises: "EXERCISES",
    btnGoExercises: "GO TO EXERCISES",

    card1Badge: "1",
    card1Title: "Sum–Product Identity",
    card1DefTitle: "Core Formula:",
    card1DefDesc: "We look for two numbers b and c whose sum equals the coefficient of x and whose product equals the constant term.",
    card1ExampleLabel: "Example:",

    card2Badge: "2",
    card2Title: "Sign Guide for b and c",
    card2Desc: "The signs of P ＝ b·c and S ＝ b＋c immediately tell us the signs of the two numbers:",
    card2Row1: "P ＞ 0, S ＞ 0  ➔  b ＞ 0 and c ＞ 0 (both positive)",
    card2Row2: "P ＞ 0, S ＜ 0  ➔  b ＜ 0 and c ＜ 0 (both negative)",
    card2Row3: "P ＜ 0  ➔  opposite signs (larger magnitude takes the sign of S)",

    card3Badge: "3",
    card3Title: "Connection to Grouping",
    card3Desc: "Splitting (b＋c)x into bx ＋ cx turns the trinomial into a 4-term polynomial factored by grouping:",
    card3Note: "x² ＋ bx ＋ cx ＋ bc ＝ x(x ＋ b) ＋ c(x ＋ b) ＝ (x ＋ b)(x ＋ c)",

    labBadge: "AREA & SIGNS LAB",
    labTitle: "Interactive Trinomial: (x ＋ b)(x ＋ c)",
    labDesc: "Move b and c to see which regions of the rectangle change and how the sum S and product P update live.",
    presetsLabel: "Presets:",
    sliderBeta: "b (1st number)",
    sliderGamma: "c (2nd number)",
    changedPill: (k, d) => `${k} delta: ${d > 0 ? `+${d}` : d}`,
    sumLabel: "Sum S ＝ b ＋ c",
    prodLabel: "Product P ＝ b · c",
    chainTitle: "Factoring chain",
    svgAria: "Rectangle split into 4 regions: x², bx, cx, bc",

    solvedTitle: "Solved Trinomial Problems",
    prob1Badge: "PROBLEM 1: OPPOSITE SIGNS",
    prob1Title: "Factoring with opposite-sign numbers",
    prob1Desc: "Factor the trinomial:",
    prob1ColStep: "Step",
    prob1ColOps: "Operations",
    prob1S1: "1. Target S, P",
    prob1S2: "2. Choose b, c",
    prob1S3: "3. Final product",

    prob2Badge: "PROBLEM 2: GEOMETRIC AREA APPLICATION",
    prob2Title: "Rectangle dimensions from a trinomial",
    prob2DescPre: "A rectangle has area",
    prob2DescPost: "(with x ＞ 0). Find its two side lengths (length and width).",
    prob2ColStep: "Step",
    prob2ColOps: "Operations",
    prob2S1: "1. Target S, P",
    prob2S2: "2. Choose b, c",
    prob2S3: "3. Dimensions",
    prob2ResFinal: "Rectangle sides:",

    alertTitle: "CAUTION: COMMON TRINOMIAL MISTAKES",
    alert1Title: "Sign mix-ups when P ＜ 0:",
    alert1Desc: "In x² － 2x － 15 we need product －15 and sum －2, so b ＝ －5 and c ＝ ＋3 (not ＋5 and －3).",
    alert2Title: "Always verify by expanding:",
    alert2Desc: "Expanding (x ＋ b)(x ＋ c) must return the original trinomial.",
    alert3Title: "Common factor first:",
    alert3Desc: "If x² has a coefficient (e.g. 2x² ＋ 10x ＋ 12), factor out 2 first: 2(x² ＋ 5x ＋ 6).",

    bottomTitle: "Practice Factoring Trinomials!",
    bottomDesc: "Test your skills with 10 dynamic exercises and problems drawn from multi-variant pools that refresh automatically.",
    bottomBtn: "GO TO EXERCISES",

    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Factoring Trinomials"
  }
};

export default function TrionimoTheory() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/21-trionimo`;

  const [beta, setBeta] = useState(3);
  const [gamma, setGamma] = useState(5);

  const [lastChanged, setLastChanged] = useState({ key: null, delta: 0 });
  const prevRef = useRef({ b: 3, g: 5 });
  const timerRef = useRef(null);

  const markChange = useCallback((key, nextVal) => {
    const prevVal = prevRef.current[key];
    const diff = nextVal - prevVal;
    prevRef.current = { ...prevRef.current, [key]: nextVal };
    if (diff !== 0) {
      setLastChanged({ key, delta: diff });
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setLastChanged((c) => (c.key === key ? { key: null, delta: 0 } : c));
      }, 1700);
    }
  }, []);

  useEffect(() => () => timerRef.current && clearTimeout(timerRef.current), []);

  const setB = (v) => { setBeta(v); markChange('b', v); };
  const setG = (v) => { setGamma(v); markChange('g', v); };

  const sumS = beta + gamma;
  const prodP = beta * gamma;
  const symB = isEn ? 'b' : 'β';
  const symG = isEn ? 'c' : 'γ';

  const isCellActive = (keys) => Boolean(lastChanged.key && keys.includes(lastChanged.key));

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
          href="/g-gymnasiou/21-trionimo-ask"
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

      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] mx-auto px-3 sm:px-6 lg:px-12 2xl:px-16 4k:px-24 py-4 sm:py-6 pb-28 sm:pb-32 overflow-x-hidden text-slate-800 box-border">
        {/* HERO BANNER */}
        <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-800 to-blue-900 text-white p-5 sm:p-8 lg:p-12 mb-6 sm:mb-10 shadow-xl w-full min-w-0">
          <div className="relative z-10 max-w-4xl min-w-0">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md text-indigo-200 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-3 border border-white/20">
              {toCleanUppercase(t.heroBadge)}
            </div>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3 text-white leading-tight break-words [overflow-wrap:anywhere]">
              {t.heroTitle}
            </h1>
            <p className="text-xs sm:text-base lg:text-lg text-indigo-100 font-medium leading-relaxed mb-5 max-w-3xl break-words [overflow-wrap:anywhere]">
              {t.heroDesc}
            </p>
            <div>
              <Link
                href="/g-gymnasiou/21-trionimo-ask"
                locale={locale}
                className="inline-flex items-center justify-center w-full sm:w-auto gap-2 px-5 py-3 bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-bold rounded-xl sm:rounded-2xl shadow-lg transition-transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>🎯 {toCleanUppercase(t.btnGoExercises)}</span>
              </Link>
            </div>
          </div>
          <div className="absolute -right-10 -bottom-10 w-72 sm:w-96 h-72 sm:h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        </section>

        {/* THEORY CARDS */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-8 sm:mb-12 w-full min-w-0">
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-colors min-w-0">
            <div className="min-w-0 space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-indigo-100 text-indigo-700 font-black flex items-center justify-center text-sm sm:text-lg shrink-0">
                  {t.card1Badge}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.card1Title}
                </h2>
              </div>

              <div className="p-3 bg-indigo-50/70 border border-indigo-100 rounded-xl text-xs sm:text-sm text-slate-700 leading-relaxed min-w-0">
                <span className="font-bold text-indigo-950 block mb-1">{t.card1DefTitle}</span>
                <span className="break-words [overflow-wrap:anywhere]">{t.card1DefDesc}</span>
                <div className="mt-2 font-mono font-black text-indigo-900 text-xs sm:text-sm break-words">
                  <Pow base="x" exp="2" /> ＋ ({symB}＋{symG})·x ＋ {symB}·{symG} ＝ (x ＋ {symB})·(x ＋ {symG})
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs font-bold text-slate-800 break-words">
                <span className="font-sans text-slate-500 block mb-0.5">{t.card1ExampleLabel}</span>
                <Pow base="x" exp="2" /> ＋ 7·x ＋ 12 ＝ (x ＋ 3)·(x ＋ 4)
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-colors min-w-0">
            <div className="min-w-0 space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-indigo-100 text-indigo-700 font-black flex items-center justify-center text-sm sm:text-lg shrink-0">
                  {t.card2Badge}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.card2Title}
                </h2>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">
                {t.card2Desc}
              </p>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 space-y-1.5 font-mono font-semibold min-w-0">
                <p className="break-words">{t.card2Row1}</p>
                <p className="break-words">{t.card2Row2}</p>
                <p className="break-words">{t.card2Row3}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-colors min-w-0">
            <div className="min-w-0 space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-indigo-100 text-indigo-700 font-black flex items-center justify-center text-sm sm:text-lg shrink-0">
                  {t.card3Badge}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.card3Title}
                </h2>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">
                {t.card3Desc}
              </p>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl font-mono text-xs font-bold text-amber-950 break-words [overflow-wrap:anywhere]">
                {t.card3Note}
              </div>
            </div>
          </div>
        </div>

        {/* INTERACTIVE LAB */}
        <section className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 border border-slate-200 shadow-md mb-8 sm:mb-12 w-full min-w-0 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-1">
                🧩 {toCleanUppercase(t.labBadge)}
              </div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
                {t.labTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5 break-words [overflow-wrap:anywhere]">
                {t.labDesc}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs shrink-0">
              <span className="text-slate-500 font-semibold">{t.presetsLabel}</span>
              {[
                { label: '3, 5', b: 3, g: 5 },
                { label: '-2, 6', b: -2, g: 6 },
                { label: '-4, -3', b: -4, g: -3 }
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => { setB(p.b); setG(p.g); }}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-800 font-mono font-bold border border-slate-200 cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 min-w-0">
              <CustomSlider label={t.sliderBeta} min={-8} max={8} value={beta} onChange={setB} color="#4f46e5" active={lastChanged.key === 'b'} />
              <CustomSlider label={t.sliderGamma} min={-8} max={8} value={gamma} onChange={setG} color="#059669" active={lastChanged.key === 'g'} />

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <div className="p-3 bg-white rounded-xl border border-slate-200 text-center">
                  <div className="text-[11px] font-bold text-slate-500">{t.sumLabel}</div>
                  <div className="text-xl font-mono font-black text-indigo-700 mt-0.5">{sumS}</div>
                </div>
                <div className="p-3 bg-white rounded-xl border border-slate-200 text-center">
                  <div className="text-[11px] font-bold text-slate-500">{t.prodLabel}</div>
                  <div className="text-xl font-mono font-black text-emerald-700 mt-0.5">{prodP}</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-4 min-w-0">
              <div className="flex items-center justify-between gap-2 min-h-[24px]">
                <span className="text-xs font-bold text-slate-600">{t.svgAria}</span>
                {lastChanged.key && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-mono font-black text-[11px] shrink-0">
                    {t.changedPill(lastChanged.key === 'b' ? symB : symG, lastChanged.delta)}
                  </span>
                )}
              </div>

              <svg
                viewBox="0 0 430 245"
                className="w-full h-auto block select-none rounded-xl bg-white border border-slate-200 font-sans"
                role="img"
                aria-label={t.svgAria}
              >
                {/* Top dimensions */}
                <text x="155" y="28" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1e293b">x</text>
                <text x="305" y="28" textAnchor="middle" fontSize="13" fontWeight="900" fill="#059669">{symG} ＝ {gamma}</text>

                {/* Left dimensions */}
                <text x="64" y="96" textAnchor="end" fontSize="13" fontWeight="900" fill="#1e293b">x</text>
                <text x="64" y="182" textAnchor="end" fontSize="13" fontWeight="900" fill="#4f46e5">{symB} ＝ {beta}</text>

                {/* 4 cells */}
                <rect x="80" y="42" width="150" height="96" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
                <text x="155" y="96" textAnchor="middle" fontSize="16" fontWeight="900" fill="#1e3a8a">x²</text>

                <rect
                  x="230" y="42" width="150" height="96"
                  fill={isCellActive(['g']) ? '#fef08a' : '#ecfdf5'}
                  stroke={isCellActive(['g']) ? '#d97706' : '#059669'}
                  strokeWidth={isCellActive(['g']) ? '3' : '1.8'}
                />
                <text x="305" y="96" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#065f46">
                  {gamma}·x
                </text>

                <rect
                  x="80" y="138" width="150" height="80"
                  fill={isCellActive(['b']) ? '#fef08a' : '#e0f2fe'}
                  stroke={isCellActive(['b']) ? '#d97706' : '#0284c7'}
                  strokeWidth={isCellActive(['b']) ? '3' : '1.8'}
                />
                <text x="155" y="183" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#075985">
                  {beta}·x
                </text>

                <rect
                  x="230" y="138" width="150" height="80"
                  fill={isCellActive(['b', 'g']) ? '#fef08a' : '#fffbeb'}
                  stroke="#d97706"
                  strokeWidth={isCellActive(['b', 'g']) ? '3' : '1.8'}
                />
                <text x="305" y="183" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#92400e">
                  {prodP}
                </text>
              </svg>

              <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-1.5 font-mono text-xs sm:text-sm">
                <div className="text-[11px] font-sans font-bold uppercase tracking-wider text-slate-400">
                  {t.chainTitle}
                </div>
                <div className="text-emerald-400 font-black break-words [overflow-wrap:anywhere]">
                  x² {fmtMid(sumS, '·x')} {fmtMid(prodP)} ＝ (x {beta >= 0 ? `＋ ${beta}` : `－ ${Math.abs(beta)}`}) · (x {gamma >= 0 ? `＋ ${gamma}` : `－ ${Math.abs(gamma)}`})
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SOLVED PROBLEMS */}
        <section className="mb-8 sm:mb-12 w-full min-w-0">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-2.5 sm:w-3 h-6 sm:h-8 bg-indigo-600 rounded-full shrink-0" />
            <h2 className="text-xl sm:text-3xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
              {t.solvedTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 w-full min-w-0">
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm min-w-0">
              <span className="inline-block px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold text-[11px] sm:text-xs rounded-full uppercase mb-3">
                {toCleanUppercase(t.prob1Badge)}
              </span>
              <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-2">{t.prob1Title}</h3>
              <p className="text-slate-600 text-xs sm:text-sm mb-3">
                {t.prob1Desc} <span className="font-mono font-bold text-slate-900"><Pow base="x" exp="2" /> － 2·x － 15</span>
              </p>
              <div className="w-full rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full table-fixed text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold">
                    <tr>
                      <th className="w-2/5 p-2 border-b break-words">{t.prob1ColStep}</th>
                      <th className="w-3/5 p-2 border-b break-words">{t.prob1ColOps}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono text-xs">
                    <tr><td className="p-2 font-sans font-semibold">{t.prob1S1}</td><td className="p-2">S ＝ －2, P ＝ －15</td></tr>
                    <tr><td className="p-2 font-sans font-semibold">{t.prob1S2}</td><td className="p-2 font-bold text-indigo-700">{symB} ＝ －5, {symG} ＝ ＋3</td></tr>
                    <tr><td className="p-2 font-sans font-semibold">{t.prob1S3}</td><td className="p-2 font-bold text-emerald-800">(x － 5)·(x ＋ 3)</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm min-w-0">
              <span className="inline-block px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold text-[11px] sm:text-xs rounded-full uppercase mb-3">
                {toCleanUppercase(t.prob2Badge)}
              </span>
              <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-2">{t.prob2Title}</h3>
              <p className="text-slate-600 text-xs sm:text-sm mb-3">
                {t.prob2DescPre} <span className="font-mono font-bold text-slate-900">E(x) ＝ <Pow base="x" exp="2" /> ＋ 7·x ＋ 12</span> {t.prob2DescPost}
              </p>
              <div className="w-full mb-3 rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full table-fixed text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold">
                    <tr>
                      <th className="w-2/5 p-2 border-b break-words">{t.prob2ColStep}</th>
                      <th className="w-3/5 p-2 border-b break-words">{t.prob2ColOps}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono text-xs">
                    <tr><td className="p-2 font-sans font-semibold">{t.prob2S1}</td><td className="p-2">S ＝ 7, P ＝ 12</td></tr>
                    <tr><td className="p-2 font-sans font-semibold">{t.prob2S2}</td><td className="p-2 font-bold text-indigo-700">{symB} ＝ 3, {symG} ＝ 4</td></tr>
                    <tr><td className="p-2 font-sans font-semibold">{t.prob2S3}</td><td className="p-2 font-bold text-emerald-800">(x ＋ 3)·(x ＋ 4)</td></tr>
                  </tbody>
                </table>
              </div>
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-slate-800">
                <strong>{t.prob2ResFinal}</strong> <span className="font-mono font-bold text-emerald-900">(x ＋ 3) {isEn ? 'and' : 'και'} (x ＋ 4)</span>.
              </div>
            </div>
          </div>
        </section>

        {/* ALERT BOX */}
        <section className="bg-amber-50 border-2 border-amber-300 rounded-2xl sm:rounded-3xl p-4 sm:p-7 mb-8 sm:mb-12 shadow-sm w-full min-w-0">
          <div className="flex items-start gap-2.5 sm:gap-4 min-w-0">
            <span className="text-2xl sm:text-3xl shrink-0">⚠️</span>
            <div className="space-y-2.5 min-w-0 flex-1">
              <h3 className="text-base sm:text-xl font-black text-amber-950">{toCleanUppercase(t.alertTitle)}</h3>
              <ul className="space-y-2 text-xs sm:text-sm text-amber-900">
                <li><strong>{t.alert1Title}</strong> {t.alert1Desc}</li>
                <li><strong>{t.alert2Title}</strong> {t.alert2Desc}</li>
                <li><strong>{t.alert3Title}</strong> {t.alert3Desc}</li>
              </ul>
            </div>
          </div>
        </section>

        {/* BOTTOM CTA */}
        <section className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl sm:rounded-3xl p-6 sm:p-10 text-white text-center shadow-xl flex flex-col items-center">
          <h2 className="text-xl sm:text-3xl font-black mb-2">{t.bottomTitle}</h2>
          <p className="text-emerald-100 max-w-2xl text-xs sm:text-base mb-5">{t.bottomDesc}</p>
          <Link
            href="/g-gymnasiou/21-trionimo-ask"
            locale={locale}
            className="inline-flex items-center justify-center w-full sm:w-auto gap-2 px-6 py-3.5 bg-white text-emerald-800 font-black rounded-xl sm:rounded-2xl shadow-lg hover:bg-emerald-50 transition-all text-xs sm:text-base"
          >
            <span>🎯 {toCleanUppercase(t.bottomBtn)}</span>
          </Link>
        </section>
      </div>
    </Layout>
  );
}
