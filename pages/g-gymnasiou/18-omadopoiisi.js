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

const Frac = ({ num, den, small = false, className = '' }) => {
  const isStringOrNumber = (val) => typeof val === 'string' || typeof val === 'number';
  const isNumNeg = isStringOrNumber(num) && String(num).trim().startsWith('-');
  const isDenNeg = isStringOrNumber(den) && String(den).trim().startsWith('-');
  const isNegative = (isNumNeg && !isDenNeg) || (!isNumNeg && isDenNeg);

  const renderContent = (val) => {
    if (isStringOrNumber(val)) return String(val).trim().replace(/^-/, '');
    return val;
  };

  return (
    <span className={`inline-flex items-center align-middle mx-0.5 sm:mx-1 font-mono shrink-0 max-w-full ${className}`}>
      {isNegative && <span className="mr-0.5 text-sm sm:text-base font-bold select-none">－</span>}
      <span className={`inline-flex flex-col items-stretch justify-center text-center leading-none ${small ? 'text-[0.8em]' : 'text-[0.86em]'}`}>
        <span className="px-1 pb-[2px] whitespace-nowrap">{renderContent(num)}</span>
        <span className="w-full border-t border-current block" />
        <span className="px-1 pt-[2px] whitespace-nowrap">{renderContent(den)}</span>
      </span>
    </span>
  );
};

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
  const [isDragging, setIsDragging] = useState(false);

  const percentage = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  const updateFromPosition = useCallback(
    (clientX) => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const clickX = Math.max(0, Math.min(rect.width, clientX - rect.left));
      const ratio = clickX / rect.width;
      const rawVal = min + ratio * (max - min);
      onChange(Math.max(min, Math.min(max, Math.round(rawVal))));
    },
    [min, max, onChange]
  );

  const handleMouseDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    updateFromPosition(e.clientX);

    const onMouseMove = (moveEvent) => updateFromPosition(moveEvent.clientX);
    const onMouseUp = () => {
      setIsDragging(false);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleTouchStart = (e) => {
    setIsDragging(true);
    if (e.touches[0]) updateFromPosition(e.touches[0].clientX);

    const onTouchMove = (moveEvent) => {
      if (moveEvent.touches[0]) updateFromPosition(moveEvent.touches[0].clientX);
    };
    const onTouchEnd = () => {
      setIsDragging(false);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };

    window.addEventListener('touchmove', onTouchMove);
    window.addEventListener('touchend', onTouchEnd);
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
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        className="relative h-6 flex items-center cursor-pointer group"
      >
        <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden relative">
          <div className="h-full transition-all duration-75" style={{ width: `${percentage}%`, backgroundColor: color }} />
        </div>
        <div
          className={`absolute w-5 h-5 bg-white border-2 rounded-full shadow-md transition-transform duration-75 -translate-x-1/2 flex items-center justify-center ${
            isDragging ? 'scale-125 ring-2 ring-indigo-300' : 'group-hover:scale-110'
          }`}
          style={{ left: `${percentage}%`, borderColor: color }}
        >
          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
        </div>
      </div>

      <div className="flex justify-between text-[10px] text-slate-400 font-mono px-0.5">
        <span>{min}</span>
        <span>{Math.round((min + max) / 2)}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

const I18N = {
  el: {
    pageTitle: "Παραγοντοποίηση: Ομαδοποίηση Όρων | Θεωρία Γ' Γυμνασίου",
    pageDesc: "Αναλυτική θεωρία για την παραγοντοποίηση πολυωνύμων με ομαδοποίηση (κοινός παράγοντας κατά ομάδες) για τη Γ' Γυμνασίου με οπτικό εργαστήριο εμβαδού και λυμένα προβλήματα.",
    backNav: "Γ' Γυμνασίου",
    heroBadge: "ΚΕΦΑΛΑΙΟ 16 • Γ' ΓΥΜΝΑΣΙΟΥ",
    heroTitle: "Παραγοντοποίηση με Ομαδοποίηση",
    heroDesc: "Όταν ένα πολυώνυμο με 4 όρους δεν έχει κοινό παράγοντα σε ΟΛΟΥΣ τους όρους, το χωρίζουμε σε ομάδες, βγάζουμε κοινό παράγοντα ανά ομάδα και εξάγουμε την κοινή παρένθεση.",
    btnExercises: "ΑΣΚΗΣΕΙΣ",
    btnGoExercises: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    card1Badge: "1",
    card1Title: "Πότε & Πώς Κάνουμε Ομαδοποίηση",
    card1DefTitle: "Βασική Ιδέα:",
    card1DefDesc: "Χρησιμοποιούμε την ομαδοποίηση όταν ένα πολυώνυμο έχει 4 (ή περισσότερους) όρους που δεν μοιράζονται όλοι έναν κοινό παράγοντα.",
    card1StepsTitle: "Τα 3 Βήματα Ομαδοποίησης:",
    card1Step1: "1. Χωρίζουμε τους όρους σε 2 ομάδες των 2 όρων.",
    card1Step2: "2. Βγάζουμε κοινό παράγοντα σε κάθε ομάδα ξεχωριστά.",
    card1Step3: "3. Εξάγουμε την κοινή παρένθεση που δημιουργήθηκε.",

    card2Badge: "2",
    card2Title: "Αναδιάταξη Όρων",
    card2Desc: "Αν η ομαδοποίηση (1ος, 2ος) και (3ος, 4ος) δεν εμφανίσει ίδια παρένθεση, αλλάζουμε τη σειρά των όρων και δοκιμάζουμε (1ος, 3ος) και (2ος, 4ος).",
    card2ExampleTitle: "Παράδειγμα αναδιάταξης:",

    card3Badge: "3",
    card3Title: "Προσοχή στα Αρνητικά Πρόσημα",
    card3Desc: "Όταν η δεύτερη ομάδα αρχίζει με πλην (－), συχνά βγάζουμε κοινό παράγοντα το αρνητικό πρόσημο (－k) ώστε η παρένθεση να γίνει ίδια με της πρώτης ομάδας.",
    card3Note: "Κανόνας: －k · x － k · α ＝ －k · (x ＋ α)  και  －k · x ＋ k · α ＝ －k · (x － α).",

    labBadge: "ΕΡΓΑΣΤΗΡΙΟ ΕΜΒΑΔΟΥ",
    labTitle: "Διαδραστικό Ορθογώνιο Ομαδοποίησης",
    labDesc: "Κούνησε τα α, β, γ, δ: φωτίζονται ακριβώς τα δύο κομμάτια του εμβαδού που αλλάζουν και φαίνεται η διαφορά τους.",
    presetsLabel: "Παραδείγματα:",
    sliderAlpha: "α (κάθετο κομμάτι 1)",
    sliderBeta: "β (κάθετο κομμάτι 2)",
    sliderGamma: "γ (οριζόντιο κομμάτι 1)",
    sliderDelta: "δ (οριζόντιο κομμάτι 2)",
    changedPill: (k, d) => `Μεταβολή ${k}: ${d > 0 ? `＋${d}` : d}`,
    chainTitle: "Αλυσίδα ομαδοποίησης (σύμβολα & αριθμοί)",
    totalArea: "Συνολικό εμβαδόν",
    svgAria: "Ορθογώνιο χωρισμένο σε 4 υπο-εμβαδά αγ, αδ, βγ, βδ",
    probTitle: "Εφαρμογή σε πρόβλημα",
    probText: (a, b, g, d, total) =>
      `Ένα ορθογώνιο χωρίζεται σε 4 τμήματα με εμβαδά ${a}·${g}, ${a}·${d}, ${b}·${g} και ${b}·${d} τ.μ. Με ομαδοποίηση προκύπτει (${g}＋${d})(${a}＋${b}) ＝ ${g + d}·${a + b} ＝ ${total} τ.μ.`,

    solvedTitle: "Λυμένα Προβλήματα Ομαδοποίησης",
    prob1Badge: "ΠΡΟΒΛΗΜΑ 1: ΟΜΑΔΟΠΟΙΗΣΗ ΜΕ ΑΡΝΗΤΙΚΟ ΠΡΟΣΗΜΟ",
    prob1Title: "Παραγοντοποίηση τετραωνύμου με ομαδοποίηση",
    prob1Desc: "Να παραγοντοποιηθεί πλήρως το πολυώνυμο:",
    prob1ColStep: "Βήμα",
    prob1ColOps: "Πράξεις",
    prob1S1: "1. Ομαδοποίηση",
    prob1S2: "2. Κοινός ανά ομάδα",
    prob1S3: "3. Κοινή παρένθεση",

    prob2Badge: "ΠΡΟΒΛΗΜΑ 2: ΕΜΒΑΔΟ ΟΡΘΟΓΩΝΙΟΥ ΜΕ ΟΜΑΔΟΠΟΙΗΣΗ",
    prob2Title: "Εύρεση διαστάσεων από το εμβαδόν",
    prob2DescPre: "Ένα ορθογώνιο χωράφι έχει εμβαδόν",
    prob2DescPost: "(με x ＞ 0). Βρείτε τις δύο διαστάσεις του με ομαδοποίηση.",
    prob2ColStep: "Βήμα",
    prob2ColOps: "Πράξεις",
    prob2S1: "1. Ομαδοποίηση",
    prob2S2: "2. Κοινός ανά ομάδα",
    prob2S3: "3. Διαστάσεις",
    prob2ResFinal: "Διαστάσεις ορθογωνίου:",

    alertTitle: "ΠΡΟΣΟΧΗ: ΣΥΝΗΘΗ ΛΑΘΗ ΣΤΗΝ ΟΜΑΔΟΠΟΙΗΣΗ",
    alert1Title: "Οι παρενθέσεις πρέπει να είναι ΑΚΡΙΒΩΣ ίδιες:",
    alert1Desc: "Δεν μπορούμε να βγάλουμε κοινή παρένθεση αν η μία είναι (x ＋ 3) και η άλλη (x － 3). Τότε αλλάζουμε ομαδοποίηση ή ελέγχουμε τα πρόσημα.",
    alert2Title: "Αλλαγή προσήμου όταν βγάζουμε αρνητικό παράγοντα:",
    alert2Desc: "Στο －3 · x － 6, αν βγάλουμε －3, μέσα στην παρένθεση γράφουμε (x ＋ 2) και ΟΧΙ (x － 2).",
    alert3Title: "Έλεγχος με επιμεριστική ιδιότητα:",
    alert3Desc: "Πολλαπλασιάζοντας τις δύο τελικές παρενθέσεις πρέπει να ξαναβρίσκουμε και τους 4 αρχικούς όρους.",

    bottomTitle: "Εξασκηθείτε στην Ομαδοποίηση!",
    bottomDesc: "Δοκιμάστε τις γνώσεις σας σε 10 δυναμικές ασκήσεις και προβλήματα με δεξαμενές εκδοχών και αυτόματη εναλλαγή σε κάθε refresh.",
    bottomBtn: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Παραγοντοποίηση: Ομαδοποίηση Όρων"
  },
  en: {
    pageTitle: "Factorization: Factoring by Grouping | Grade 9 Theory",
    pageDesc: "Complete theory on factoring polynomials by grouping for Grade 9 with an interactive area lab and solved problems.",
    backNav: "Grade 9",
    heroBadge: "CHAPTER 16 • GRADE 9",
    heroTitle: "Factoring by Grouping",
    heroDesc: "When a 4-term polynomial has no single common factor across ALL terms, group its terms, factor each group, and extract the common parenthesis.",
    btnExercises: "EXERCISES",
    btnGoExercises: "GO TO EXERCISES",

    card1Badge: "1",
    card1Title: "When & How to Factor by Grouping",
    card1DefTitle: "Core Idea:",
    card1DefDesc: "We use grouping when a polynomial has 4 (or more) terms that do not all share a single common factor.",
    card1StepsTitle: "The 3 Steps of Grouping:",
    card1Step1: "1. Split the terms into 2 groups of 2 terms.",
    card1Step2: "2. Factor out a common factor from each group separately.",
    card1Step3: "3. Factor out the common parenthesis that appears.",

    card2Badge: "2",
    card2Title: "Rearranging Terms",
    card2Desc: "If grouping (1st, 2nd) and (3rd, 4th) does not produce identical parentheses, rearrange the terms and try (1st, 3rd) and (2nd, 4th).",
    card2ExampleTitle: "Rearranging example:",

    card3Badge: "3",
    card3Title: "Watch Out for Negative Signs",
    card3Desc: "When the second group starts with a minus sign (－), we often factor out a negative common factor (－k) so the parenthesis matches the first group.",
    card3Note: "Rule: －k · x － k · a ＝ －k · (x ＋ a)  and  －k · x ＋ k · a ＝ －k · (x － a).",

    labBadge: "AREA LAB",
    labTitle: "Interactive Grouping Rectangle",
    labDesc: "Move a, b, g, d: only the two sub-areas containing that parameter highlight and show their delta.",
    presetsLabel: "Presets:",
    sliderAlpha: "a (vertical part 1)",
    sliderBeta: "b (vertical part 2)",
    sliderGamma: "g (horizontal part 1)",
    sliderDelta: "d (horizontal part 2)",
    changedPill: (k, d) => `${k} delta: ${d > 0 ? `+${d}` : d}`,
    chainTitle: "Grouping chain (symbols & numbers)",
    totalArea: "Total area",
    svgAria: "Rectangle split into 4 sub-areas",
    probTitle: "Word problem application",
    probText: (a, b, g, d, total) =>
      `A rectangle splits into 4 regions of areas ${a}·${g}, ${a}·${d}, ${b}·${g}, and ${b}·${d} sq. m. Grouping gives (${g}＋${d})(${a}＋${b}) ＝ ${g + d}·${a + b} ＝ ${total} sq. m.`,

    solvedTitle: "Solved Grouping Problems",
    prob1Badge: "PROBLEM 1: GROUPING WITH NEGATIVE SIGN",
    prob1Title: "Factoring a 4-term polynomial by grouping",
    prob1Desc: "Factor the following polynomial completely:",
    prob1ColStep: "Step",
    prob1ColOps: "Operations",
    prob1S1: "1. Grouping",
    prob1S2: "2. Common per group",
    prob1S3: "3. Common binomial",

    prob2Badge: "PROBLEM 2: RECTANGLE AREA BY GROUPING",
    prob2Title: "Finding dimensions from area",
    prob2DescPre: "A rectangular field has area",
    prob2DescPost: "(with x ＞ 0). Find its two dimensions by grouping.",
    prob2ColStep: "Step",
    prob2ColOps: "Operations",
    prob2S1: "1. Grouping",
    prob2S2: "2. Common per group",
    prob2S3: "3. Dimensions",
    prob2ResFinal: "Rectangle dimensions:",

    alertTitle: "CAUTION: COMMON PITFALLS IN GROUPING",
    alert1Title: "Parentheses must match EXACTLY:",
    alert1Desc: "You cannot factor out a common binomial if one is (x ＋ 3) and the other is (x － 3). Rearrange the terms or check your signs.",
    alert2Title: "Invert signs when factoring out a negative:",
    alert2Desc: "In －3 · x － 6, factoring out －3 leaves (x ＋ 2) inside parentheses, NOT (x － 2).",
    alert3Title: "Verify via distributive property:",
    alert3Desc: "Multiplying the two final parentheses must recover all 4 original terms.",

    bottomTitle: "Practice Factoring by Grouping!",
    bottomDesc: "Test your skills with 10 dynamic exercises and problems drawn from multi-variant pools that refresh automatically.",
    bottomBtn: "GO TO EXERCISES",

    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Factorization: Factoring by Grouping"
  }
};

export default function OmadopoiisiTheory() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/18-omadopoiisi`;

  const [alpha, setAlpha] = useState(4);
  const [beta, setBeta] = useState(2);
  const [gamma, setGamma] = useState(5);
  const [delta, setDelta] = useState(3);

  const [lastChanged, setLastChanged] = useState({ key: null, delta: 0 });
  const prevRef = useRef({ a: 4, b: 2, g: 5, d: 3 });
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

  const setA = (v) => { setAlpha(v); markChange('a', v); };
  const setB = (v) => { setBeta(v); markChange('b', v); };
  const setG = (v) => { setGamma(v); markChange('g', v); };
  const setD = (v) => { setDelta(v); markChange('d', v); };

  const ag = alpha * gamma;
  const ad = alpha * delta;
  const bg = beta * gamma;
  const bd = beta * delta;
  const totalArea = (alpha + beta) * (gamma + delta);

  const boxX = 95;
  const boxY = 58;
  const boxW = 300;
  const boxH = 190;

  const h1 = Math.round((boxH * alpha) / (alpha + beta));
  const h2 = boxH - h1;
  const w1 = Math.round((boxW * gamma) / (gamma + delta));
  const w2 = boxW - w1;

  const isCellActive = (keys) => Boolean(lastChanged.key && keys.includes(lastChanged.key));

  const symA = isEn ? 'a' : 'α';
  const symB = isEn ? 'b' : 'β';
  const symG = isEn ? 'g' : 'γ';
  const symD = isEn ? 'd' : 'δ';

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
          href="/g-gymnasiou/18-omadopoiisi-ask"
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
                href="/g-gymnasiou/18-omadopoiisi-ask"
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
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 space-y-1.5 min-w-0">
                <div className="font-bold text-slate-900">{t.card1StepsTitle}</div>
                <p className="break-words [overflow-wrap:anywhere]">{t.card1Step1}</p>
                <p className="break-words [overflow-wrap:anywhere]">{t.card1Step2}</p>
                <p className="break-words [overflow-wrap:anywhere]">{t.card1Step3}</p>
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

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs font-bold text-indigo-950 space-y-1 break-words [overflow-wrap:anywhere]">
                <div className="font-sans text-slate-600 font-semibold">{t.card2ExampleTitle}</div>
                <div>{symA}·x ＋ {symB}·y ＋ {symA}·y ＋ {symB}·x</div>
                <div>＝ ({symA}·x ＋ {symA}·y) ＋ ({symB}·x ＋ {symB}·y)</div>
                <div className="text-emerald-800">＝ {symA}·(x ＋ y) ＋ {symB}·(x ＋ y) ＝ (x ＋ y)·({symA} ＋ {symB})</div>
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

        {/* INTERACTIVE AREA LAB */}
        <section className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 border border-slate-200 shadow-md mb-8 sm:mb-12 w-full min-w-0 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-1">
                📐 {toCleanUppercase(t.labBadge)}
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
                { label: '4,2 · 5,3', a: 4, b: 2, g: 5, d: 3 },
                { label: '3,3 · 6,2', a: 3, b: 3, g: 6, d: 2 },
                { label: '5,1 · 4,4', a: 5, b: 1, g: 4, d: 4 }
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => { setA(p.a); setB(p.b); setG(p.g); setD(p.d); }}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-800 font-mono font-bold border border-slate-200 cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* SLIDERS */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 min-w-0">
              <CustomSlider label={t.sliderAlpha} min={1} max={8} value={alpha} onChange={setA} color="#4f46e5" active={lastChanged.key === 'a'} />
              <CustomSlider label={t.sliderBeta} min={1} max={8} value={beta} onChange={setB} color="#0ea5e9" active={lastChanged.key === 'b'} />
              <CustomSlider label={t.sliderGamma} min={1} max={8} value={gamma} onChange={setG} color="#059669" active={lastChanged.key === 'g'} />
              <CustomSlider label={t.sliderDelta} min={1} max={8} value={delta} onChange={setD} color="#d97706" active={lastChanged.key === 'd'} />
            </div>

            {/* SVG + FORMULA CHAIN */}
            <div className="lg:col-span-7 bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-4 min-w-0">
              <div className="flex items-center justify-between gap-2 min-h-[24px]">
                <span className="text-xs font-bold text-slate-600">{t.svgAria}</span>
                {lastChanged.key && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-mono font-black text-[11px] shrink-0">
                    {t.changedPill(lastChanged.key, lastChanged.delta)}
                  </span>
                )}
              </div>

              <svg
                viewBox="0 0 430 295"
                className="w-full h-auto block select-none rounded-xl bg-white border border-slate-200 font-sans"
                role="img"
                aria-label={t.svgAria}
              >
                <text x={boxX + w1 / 2} y="26" textAnchor="middle" fontSize="13" fontWeight="900" fill="#059669">
                  {symG} ＝ {gamma}
                </text>
                <text x={boxX + w1 + w2 / 2} y="26" textAnchor="middle" fontSize="13" fontWeight="900" fill="#d97706">
                  {symD} ＝ {delta}
                </text>
                <line x1={boxX} y1="36" x2={boxX + w1} y2="36" stroke="#059669" strokeWidth="3" />
                <line x1={boxX + w1} y1="36" x2={boxX + boxW} y2="36" stroke="#d97706" strokeWidth="3" />

                <text x="48" y={boxY + h1 / 2 + 4} textAnchor="middle" fontSize="13" fontWeight="900" fill="#4f46e5">
                  {symA}＝{alpha}
                </text>
                <text x="48" y={boxY + h1 + h2 / 2 + 4} textAnchor="middle" fontSize="13" fontWeight="900" fill="#0284c7">
                  {symB}＝{beta}
                </text>
                <line x1="80" y1={boxY} x2="80" y2={boxY + h1} stroke="#4f46e5" strokeWidth="3" />
                <line x1="80" y1={boxY + h1} x2="80" y2={boxY + boxH} stroke="#0284c7" strokeWidth="3" />

                <rect
                  x={boxX} y={boxY} width={w1} height={h1}
                  fill={isCellActive(['a', 'g']) ? '#fef08a' : '#eef2ff'}
                  stroke={isCellActive(['a', 'g']) ? '#d97706' : '#4f46e5'}
                  strokeWidth={isCellActive(['a', 'g']) ? '3' : '1.8'}
                />
                <text x={boxX + w1 / 2} y={boxY + h1 / 2 - 4} textAnchor="middle" fontSize="13" fontWeight="900" fill="#0f172a">
                  {symA}{symG}
                </text>
                <text x={boxX + w1 / 2} y={boxY + h1 / 2 + 15} textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">
                  {ag}
                </text>

                <rect
                  x={boxX + w1} y={boxY} width={w2} height={h1}
                  fill={isCellActive(['a', 'd']) ? '#fef08a' : '#e0f2fe'}
                  stroke={isCellActive(['a', 'd']) ? '#d97706' : '#0284c7'}
                  strokeWidth={isCellActive(['a', 'd']) ? '3' : '1.8'}
                />
                <text x={boxX + w1 + w2 / 2} y={boxY + h1 / 2 - 4} textAnchor="middle" fontSize="13" fontWeight="900" fill="#0f172a">
                  {symA}{symD}
                </text>
                <text x={boxX + w1 + w2 / 2} y={boxY + h1 / 2 + 15} textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">
                  {ad}
                </text>

                <rect
                  x={boxX} y={boxY + h1} width={w1} height={h2}
                  fill={isCellActive(['b', 'g']) ? '#fef08a' : '#ecfdf5'}
                  stroke={isCellActive(['b', 'g']) ? '#d97706' : '#059669'}
                  strokeWidth={isCellActive(['b', 'g']) ? '3' : '1.8'}
                />
                <text x={boxX + w1 / 2} y={boxY + h1 + h2 / 2 - 4} textAnchor="middle" fontSize="13" fontWeight="900" fill="#0f172a">
                  {symB}{symG}
                </text>
                <text x={boxX + w1 / 2} y={boxY + h1 + h2 / 2 + 15} textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">
                  {bg}
                </text>

                <rect
                  x={boxX + w1} y={boxY + h1} width={w2} height={h2}
                  fill={isCellActive(['b', 'd']) ? '#fef08a' : '#fffbeb'}
                  stroke={isCellActive(['b', 'd']) ? '#d97706' : '#d97706'}
                  strokeWidth={isCellActive(['b', 'd']) ? '3' : '1.8'}
                />
                <text x={boxX + w1 + w2 / 2} y={boxY + h1 + h2 / 2 - 4} textAnchor="middle" fontSize="13" fontWeight="900" fill="#0f172a">
                  {symB}{symD}
                </text>
                <text x={boxX + w1 + w2 / 2} y={boxY + h1 + h2 / 2 + 15} textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">
                  {bd}
                </text>

                <text x={boxX + boxW / 2} y="276" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#0f172a">
                  {t.totalArea}: ({alpha}＋{beta})·({gamma}＋{delta}) ＝ {totalArea}
                </text>
              </svg>

              <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-2 font-mono text-xs sm:text-sm">
                <div className="text-[11px] font-sans font-bold uppercase tracking-wider text-slate-400">
                  {t.chainTitle}
                </div>
                <div className="break-words [overflow-wrap:anywhere]">
                  {symA}{symG} ＋ {symA}{symD} ＋ {symB}{symG} ＋ {symB}{symD}
                  {' ＝ '}
                  {symA}({symG} ＋ {symD}) ＋ {symB}({symG} ＋ {symD})
                  {' ＝ '}
                  ({symA} ＋ {symB})({symG} ＋ {symD})
                </div>
                <div className="text-emerald-400 font-black break-words [overflow-wrap:anywhere]">
                  {ag} ＋ {ad} ＋ {bg} ＋ {bd}
                  {' ＝ '}
                  {alpha}({gamma} ＋ {delta}) ＋ {beta}({gamma} ＋ {delta})
                  {' ＝ '}
                  ({alpha} ＋ {beta})({gamma} ＋ {delta}) ＝ {totalArea}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-950 break-words [overflow-wrap:anywhere]">
                <strong className="block mb-0.5">{t.probTitle}</strong>
                {t.probText(gamma, delta, alpha, beta, totalArea)}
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
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between min-w-0">
              <div className="min-w-0">
                <span className="inline-block px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold text-[11px] sm:text-xs rounded-full uppercase mb-3">
                  {toCleanUppercase(t.prob1Badge)}
                </span>
                <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-2 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.prob1Title}
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                  {t.prob1Desc}{' '}
                  <span className="font-mono font-bold text-slate-900">
                    <Pow base="x" exp="3" /> ＋ 2 · <Pow base="x" exp="2" /> － 5 · x － 10
                  </span>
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
                      <tr>
                        <td className="p-2 font-sans font-semibold break-words">{t.prob1S1}</td>
                        <td className="p-2 break-words">(<Pow base="x" exp="3" /> ＋ 2·<Pow base="x" exp="2" />) － (5·x ＋ 10)</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-sans font-semibold break-words">{t.prob1S2}</td>
                        <td className="p-2 font-bold text-indigo-700 break-words"><Pow base="x" exp="2" />·(x ＋ 2) － 5·(x ＋ 2)</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-sans font-semibold break-words">{t.prob1S3}</td>
                        <td className="p-2 font-bold text-emerald-800 break-words">(x ＋ 2) · (<Pow base="x" exp="2" /> － 5)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between min-w-0">
              <div className="min-w-0">
                <span className="inline-block px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold text-[11px] sm:text-xs rounded-full uppercase mb-3">
                  {toCleanUppercase(t.prob2Badge)}
                </span>
                <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-2 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.prob2Title}
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                  {t.prob2DescPre}{' '}
                  <span className="font-mono font-bold text-slate-900">
                    E(x) ＝ <Pow base="x" exp="3" /> ＋ 3 · <Pow base="x" exp="2" /> ＋ 4 · x ＋ 12
                  </span>{' '}
                  {t.prob2DescPost}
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
                      <tr>
                        <td className="p-2 font-sans font-semibold break-words">{t.prob2S1}</td>
                        <td className="p-2 break-words">(<Pow base="x" exp="3" /> ＋ 3·<Pow base="x" exp="2" />) ＋ (4·x ＋ 12)</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-sans font-semibold break-words">{t.prob2S2}</td>
                        <td className="p-2 font-bold text-indigo-700 break-words"><Pow base="x" exp="2" />·(x ＋ 3) ＋ 4·(x ＋ 3)</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-sans font-semibold break-words">{t.prob2S3}</td>
                        <td className="p-2 font-bold text-emerald-800 break-words">(x ＋ 3) · (<Pow base="x" exp="2" /> ＋ 4)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-slate-800 break-words [overflow-wrap:anywhere]">
                  <strong>{t.prob2ResFinal}</strong>{' '}
                  <span className="font-mono font-bold text-emerald-900">
                    (x ＋ 3) {isEn ? 'and' : 'και'} (<Pow base="x" exp="2" /> ＋ 4)
                  </span>
                  .
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ALERT BOX */}
        <section className="bg-amber-50 border-2 border-amber-300 rounded-2xl sm:rounded-3xl p-4 sm:p-7 mb-8 sm:mb-12 shadow-sm w-full min-w-0">
          <div className="flex items-start gap-2.5 sm:gap-4 min-w-0">
            <span className="text-2xl sm:text-3xl shrink-0">⚠️</span>
            <div className="space-y-2.5 min-w-0 flex-1">
              <h3 className="text-base sm:text-xl font-black text-amber-950 leading-tight break-words [overflow-wrap:anywhere]">
                {toCleanUppercase(t.alertTitle)}
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-amber-900 leading-relaxed min-w-0">
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert1Title}</strong> {t.alert1Desc}
                  </span>
                </li>
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert2Title}</strong> {t.alert2Desc}
                  </span>
                </li>
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert3Title}</strong> {t.alert3Desc}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* BOTTOM CTA */}
        <section className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl sm:rounded-3xl p-6 sm:p-10 text-white text-center shadow-xl flex flex-col items-center justify-center min-w-0">
          <h2 className="text-xl sm:text-3xl font-black mb-2 sm:mb-3 leading-snug break-words [overflow-wrap:anywhere]">
            {t.bottomTitle}
          </h2>
          <p className="text-emerald-100 max-w-2xl text-xs sm:text-base mb-5 sm:mb-6 break-words [overflow-wrap:anywhere]">
            {t.bottomDesc}
          </p>
          <Link
            href="/g-gymnasiou/18-omadopoiisi-ask"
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
