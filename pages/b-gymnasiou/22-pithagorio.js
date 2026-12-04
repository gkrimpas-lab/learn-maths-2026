import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';

// ============================================================================
// ΚΑΘΑΡΙΣΜΟΣ ΤΟΝΩΝ ΓΙΑ ΚΕΦΑΛΑΙΑ (Διατηρείται μόνο το Α')
// ============================================================================
function toCleanUppercase(str) {
  if (!str) return '';
  const parts = str.split(/(Α')/g);
  return parts
    .map((part) => {
      if (part === "Α'") return "Α'";
      return part.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
    })
    .join('');
}

// ============================================================================
// ΜΑΘΗΜΑΤΙΚΑ COMPONENTS (Frac, Pow, Radical)
// ============================================================================
function Frac({ num, den, small = false, className = '' }) {
  const sizeClass = small ? 'text-[0.8em]' : 'text-[0.86em]';
  return (
    <span
      className={`inline-grid grid-rows-[1fr_auto_1fr] items-center justify-items-center whitespace-nowrap align-middle mx-0.5 font-mono leading-none ${sizeClass} ${className}`}
    >
      <span className="px-1 pb-0.5 leading-none">{num}</span>
      <span
        aria-hidden="true"
        className="w-full h-[1.5px] bg-current my-[1px]"
      />
      <span className="px-1 pt-0.5 leading-none">{den}</span>
    </span>
  );
}

function Pow({ base, exp, className = '' }) {
  return (
    <span className={`inline-flex items-baseline whitespace-nowrap font-mono ${className}`}>
      <span>{base}</span>
      <sup className="text-[0.72em] leading-none ml-0.5 font-bold">{exp}</sup>
    </span>
  );
}

function Radical({ children, className = '' }) {
  return (
    <span className={`inline-flex items-stretch whitespace-nowrap align-middle mx-0.5 font-mono ${className}`}>
      <svg
        viewBox="0 0 12 22"
        preserveAspectRatio="none"
        role="img"
        aria-label="√"
        className="w-3 h-auto shrink-0 select-none block"
      >
        <polyline
          points="0.5,12.5 4.2,20.5 9.8,1 12,1"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="border-t-[1.6px] border-current px-1 pt-[1px] pb-[1px] leading-none flex items-center">
        {children}
      </span>
    </span>
  );
}

// ============================================================================
// ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ ΤΕΤΡΑΓΩΝΩΝ ΠΛΕΥΡΩΝ ΠΥΘΑΓΟΡΕΙΟΥ ΘΕΩΡΗΜΑΤΟΣ
// ============================================================================
function SquaresLab({ locale = 'el' }) {
  const isEn = locale === 'en';
  const [legA, setLegA] = useState(3);
  const [legB, setLegB] = useState(4);

  const handleStep = (setter, delta, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setter((prev) => Math.max(1, Math.min(12, prev + delta)));
  };

  const formatNum = (val) => {
    const rounded = Math.round(Number(val) * 100) / 100;
    return rounded.toLocaleString(isEn ? 'en-US' : 'el-GR', {
      maximumFractionDigits: 2,
    });
  };

  const geom = useMemo(() => {
    const areaA = legA * legA;
    const areaB = legB * legB;
    const areaC = areaA + areaB;
    const hypC = Math.sqrt(areaC);

    const xA = 0;
    const yA = legB;
    const x0 = 0;
    const y0 = 0;
    const xB = legA;
    const yB = 0;

    const sqApts = [
      { x: xA, y: yA },
      { x: x0, y: y0 },
      { x: x0 - legB, y: y0 },
      { x: xA - legB, y: yA },
    ];

    const sqBpts = [
      { x: x0, y: y0 },
      { x: xB, y: yB },
      { x: xB, y: yB - legA },
      { x: x0, y: y0 - legA },
    ];

    const sqCpts = [
      { x: xA, y: yA },
      { x: xB, y: yB },
      { x: xB + legB, y: yB + legA },
      { x: xA + legB, y: yA + legA },
    ];

    const allPts = [
      { x: xA, y: yA },
      { x: x0, y: y0 },
      { x: xB, y: yB },
      ...sqApts,
      ...sqBpts,
      ...sqCpts,
    ];

    const minX = Math.min(...allPts.map((p) => p.x));
    const maxX = Math.max(...allPts.map((p) => p.x));
    const minY = Math.min(...allPts.map((p) => p.y));
    const maxY = Math.max(...allPts.map((p) => p.y));

    const spanX = Math.max(maxX - minX, 1);
    const spanY = Math.max(maxY - minY, 1);
    const scale = Math.min(390 / spanX, 185 / spanY);

    const centerWorldX = (minX + maxX) / 2;
    const centerWorldY = (minY + maxY) / 2;

    const toSvg = (pt) => ({
      x: Number((230 + (pt.x - centerWorldX) * scale).toFixed(1)),
      y: Number((116 - (pt.y - centerWorldY) * scale).toFixed(1)),
    });

    const centroid = (poly) => ({
      x: Number((poly.reduce((acc, p) => acc + p.x, 0) / poly.length).toFixed(1)),
      y: Number((poly.reduce((acc, p) => acc + p.y, 0) / poly.length).toFixed(1)),
    });

    const svgA = sqApts.map(toSvg);
    const svgB = sqBpts.map(toSvg);
    const svgC = sqCpts.map(toSvg);
    const triSvg = [toSvg({ x: x0, y: y0 }), toSvg({ x: xB, y: yB }), toSvg({ x: xA, y: yA })];

    return {
      areaA,
      areaB,
      areaC,
      hypC,
      polyA: svgA.map((p) => `${p.x},${p.y}`).join(' '),
      polyB: svgB.map((p) => `${p.x},${p.y}`).join(' '),
      polyC: svgC.map((p) => `${p.x},${p.y}`).join(' '),
      polyTri: triSvg.map((p) => `${p.x},${p.y}`).join(' '),
      centerA: centroid(svgA),
      centerB: centroid(svgB),
      centerC: centroid(svgC),
    };
  }, [legA, legB]);

  const pctA = Math.round((geom.areaA / geom.areaC) * 100);
  const pctB = 100 - pctA;

  const lblA = isEn ? 'a' : 'α';
  const lblB = isEn ? 'b' : 'β';
  const lblC = isEn ? 'c' : 'γ';

  return (
    <div className="pt-2 space-y-5 min-w-0">
      <h3 className="text-base sm:text-lg font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
        {isEn
          ? '🛠️ Interactive Lab: Squares on the Sides & Area Sum (Area A + Area B = Area C)'
          : '🛠️ Εργαστήριο Τετραγώνων: Εμβαδά Πλευρών & Άθροισμα (Εμβαδόν α + Εμβαδόν β = Εμβαδόν γ)'}
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5 min-w-0">
              <label className="text-xs font-bold text-indigo-950 uppercase block truncate">
                {isEn ? 'SIDE a' : 'ΠΛΕΥΡΑ α'}
              </label>
              <div className="grid grid-cols-[30px_1fr_30px] items-center h-10 w-full gap-1">
                <button
                  type="button"
                  onClick={(e) => handleStep(setLegA, -1, e)}
                  className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                >
                  －
                </button>
                <div className="h-full flex items-center justify-center bg-indigo-50 rounded-lg border border-indigo-200 font-bold text-sm font-mono text-indigo-950">
                  {formatNum(legA)}
                </div>
                <button
                  type="button"
                  onClick={(e) => handleStep(setLegA, 1, e)}
                  className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                >
                  ＋
                </button>
              </div>
            </div>

            <div className="space-y-1.5 min-w-0">
              <label className="text-xs font-bold text-indigo-950 uppercase block truncate">
                {isEn ? 'SIDE b' : 'ΠΛΕΥΡΑ β'}
              </label>
              <div className="grid grid-cols-[30px_1fr_30px] items-center h-10 w-full gap-1">
                <button
                  type="button"
                  onClick={(e) => handleStep(setLegB, -1, e)}
                  className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                >
                  －
                </button>
                <div className="h-full flex items-center justify-center bg-indigo-50 rounded-lg border border-indigo-200 font-bold text-sm font-mono text-indigo-950">
                  {formatNum(legB)}
                </div>
                <button
                  type="button"
                  onClick={(e) => handleStep(setLegB, 1, e)}
                  className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                >
                  ＋
                </button>
              </div>
            </div>
          </div>

          <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-3 font-mono text-xs sm:text-sm min-w-0 max-w-full overflow-hidden">
            <div className="font-sans font-bold text-indigo-950 text-xs uppercase tracking-wide">
              {isEn ? 'Area Balance (Hypotenuse Square)' : 'Ισορροπία Εμβαδών (Τετράγωνο Υποτείνουσας)'}
            </div>

            <div className="w-full h-6 rounded-lg overflow-hidden flex border border-slate-300 bg-slate-100">
              <div
                style={{ width: `${pctA}%` }}
                className="bg-sky-500 text-white text-[11px] font-bold flex items-center justify-center transition-all duration-200 truncate px-1"
              >
                {formatNum(geom.areaA)}
              </div>
              <div
                style={{ width: `${pctB}%` }}
                className="bg-emerald-500 text-white text-[11px] font-bold flex items-center justify-center transition-all duration-200 truncate px-1"
              >
                {formatNum(geom.areaB)}
              </div>
            </div>

            <div className="space-y-1.5">
               

                <div className="w-full h-6 rounded-lg overflow-hidden flex border border-amber-400/70 bg-amber-50">
                    <div
                    style={{ width: '100%' }}
                    className="bg-amber-500 text-slate-950 text-[11px] font-black flex items-center justify-center transition-all duration-200 truncate px-1"
                    >
                    {isEn
                        ? `Total Area (${lblC}): ${formatNum(geom.areaC)}`
                        : `Συνολικό Εμβαδόν (${lblC}): ${formatNum(geom.areaC)}`}
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere] text-slate-800">
              <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 text-sky-700 font-bold">
                <span>{isEn ? 'Area' : 'Εμβ.'} {lblA} ＝ {formatNum(geom.areaA)}</span>
              </span>
              <span>＋</span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 text-emerald-700 font-bold">
                <span>{isEn ? 'Area' : 'Εμβ.'} {lblB} ＝ {formatNum(geom.areaB)}</span>
              </span>
              <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 text-amber-700">
                <span>＝ {formatNum(geom.areaC)} ({isEn ? 'Area' : 'Εμβ.'} {lblC})</span>
              </strong>
            </div>

            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere] text-slate-600 text-xs">
              <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                <span>{lblC}</span>
                <span>＝</span>
                <Radical>{formatNum(geom.areaC)}</Radical>
                <span>＝ {formatNum(geom.hypC)}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-slate-900 text-white space-y-4 shadow-md font-mono min-w-0 overflow-hidden">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs uppercase tracking-wider text-indigo-300 font-bold font-sans">
              {isEn ? 'SQUARES ON SIDES OF RIGHT TRIANGLE' : 'ΤΕΤΡΑΓΩΝΑ ΠΑΝΩ ΣΤΙΣ ΠΛΕΥΡΕΣ ΟΡΘΟΓΩΝΙΟΥ ΤΡΙΓΩΝΟΥ'}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 font-sans text-xs font-black inline-flex items-center gap-1 whitespace-nowrap">
              <span>{isEn ? 'AREA' : 'ΕΜΒΑΔΟΝ'} {toCleanUppercase(lblC)}:</span>
              <span>{formatNum(geom.areaC)}</span>
            </span>
          </div>

          <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-2 sm:p-3 flex justify-center">
            <svg
              viewBox="0 0 460 232"
              role="img"
              aria-label={
                isEn
                  ? 'Right triangle with squares built on both legs and the hypotenuse showing area equality'
                  : 'Ορθογώνιο τρίγωνο με τα τετράγωνα που σχηματίζονται στις κάθετες πλευρές και στην υποτείνουσα'
              }
              className="w-full max-w-[440px] h-auto max-h-[245px] mx-auto block select-none"
            >
              <polygon
                points={geom.polyB}
                fill="#0284c7"
                fillOpacity="0.32"
                stroke="#38bdf8"
                strokeWidth="2.2"
              />
              <text
                x={geom.centerB.x}
                y={geom.centerB.y + 4}
                fill="#7dd3fc"
                fontSize="12"
                fontWeight="bold"
                textAnchor="middle"
              >
                {formatNum(geom.areaA)}
              </text>

              <polygon
                points={geom.polyA}
                fill="#059669"
                fillOpacity="0.32"
                stroke="#34d399"
                strokeWidth="2.2"
              />
              <text
                x={geom.centerA.x}
                y={geom.centerA.y + 4}
                fill="#6ee7b7"
                fontSize="12"
                fontWeight="bold"
                textAnchor="middle"
              >
                {formatNum(geom.areaB)}
              </text>

              <polygon
                points={geom.polyC}
                fill="#d97706"
                fillOpacity="0.32"
                stroke="#f59e0b"
                strokeWidth="2.4"
              />
              <text
                x={geom.centerC.x}
                y={geom.centerC.y + 4}
                fill="#fde68a"
                fontSize="12"
                fontWeight="bold"
                textAnchor="middle"
              >
                {formatNum(geom.areaC)}
              </text>

              <polygon
                points={geom.polyTri}
                fill="#1e1b4b"
                fillOpacity="0.88"
                stroke="#ffffff"
                strokeWidth="2.4"
              />

              <text
                x="230"
                y="222"
                fill="#cbd5e1"
                fontSize="11"
                fontWeight="bold"
                textAnchor="middle"
              >
                {isEn
                  ? `Square a (${formatNum(geom.areaA)}) + Square b (${formatNum(geom.areaB)}) = Square c (${formatNum(geom.areaC)})`
                  : `Τετράγωνο α (${formatNum(geom.areaA)}) + Τετράγωνο β (${formatNum(geom.areaB)}) = Τετράγωνο γ (${formatNum(geom.areaC)})`}
              </text>
            </svg>
          </div>

            <div className="space-y-1.5">
                <div className="w-full h-6 rounded-lg overflow-hidden flex border border-slate-300 bg-slate-100">
                    <div
                    style={{ width: `${pctA}%` }}
                    className="bg-sky-500 text-white text-[11px] font-bold flex items-center justify-center transition-all duration-200 truncate px-1"
                    >
                    {formatNum(geom.areaA)}
                    </div>
                    <div
                    style={{ width: `${pctB}%` }}
                    className="bg-emerald-500 text-white text-[11px] font-bold flex items-center justify-center transition-all duration-200 truncate px-1"
                    >
                    {formatNum(geom.areaB)}
                    </div>
                </div>

                <div className="w-full h-6 rounded-lg overflow-hidden flex border border-amber-400/70 bg-amber-50">
                    <div
                    style={{ width: '100%' }}
                    className="bg-amber-500 text-slate-950 text-[11px] font-black flex items-center justify-center transition-all duration-200 truncate px-1"
                    >
                    {isEn
                        ? `Total Area (${lblC}): ${formatNum(geom.areaC)}`
                        : `Συνολικό Εμβαδόν (${lblC}): ${formatNum(geom.areaC)}`}
                    </div>
                </div>
            </div>

          <div className="p-3.5 bg-white/10 rounded-xl border border-white/10 text-xs sm:text-sm font-sans text-slate-200 leading-relaxed break-words [overflow-wrap:anywhere]">
            {isEn
              ? 'Each square grows proportionally to its side squared. The orange square on the hypotenuse always has area equal to the sum of the blue and green squares on the legs.'
              : 'Κάθε τετράγωνο μεγαλώνει ανάλογα με το τετράγωνο της πλευράς του. Το πορτοκαλί τετράγωνο της υποτείνουσας έχει πάντα εμβαδόν ίσο με το άθροισμα του μπλε και του πράσινου τετραγώνου.'}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// ΣΥΓΚΕΝΤΡΩΤΙΚΟ ΑΝΤΙΚΕΙΜΕΝΟ I18N (el / en)
// ============================================================================
const I18N = {
  el: {
    pageTitle: "Πυθαγόρειο Θεώρημα & Αντίστροφο Πυθαγόρειου Θεωρήματος | Β' Γυμνασίου",
    pageDesc:
      'Ορθογώνιο τρίγωνο, υποτείνουσα και κάθετες πλευρές, Πυθαγόρειο θεώρημα, αντίστροφο Πυθαγόρειου θεωρήματος και αναγνώριση ορθογώνιου τριγώνου στη Β Γυμνασίου.',
    navGrade: "Β' Γυμνασίου",
    exercisesBtn: 'ΑΣΚΗΣΕΙΣ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Πυθαγόρειο Θεώρημα & Αντίστροφο',
    bannerBadge: "ΚΕΦΑΛΑΙΟ 03 • Β' ΓΥΜΝΑΣΙΟΥ • ΘΕΩΡΙΑ & ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ",
    bannerTitle: 'Πυθαγόρειο Θεώρημα & Αντίστροφο Πυθαγόρειου Θεωρήματος',
    bannerSubtitle:
      'Εξερευνούμε διαδραστικά το ορθογώνιο τρίγωνο, την υποτείνουσα και τις κάθετες πλευρές, το Πυθαγόρειο θεώρημα και το αντίστροφο Πυθαγόρειο θεώρημα για τον έλεγχο ορθογώνιου τριγώνου.',

    // Ενότητα 1
    sec1Title: 'Ορθογώνιο Τρίγωνο & Πυθαγόρειο Θεώρημα',
    card1Badge: '1. ΟΡΘΟΓΩΝΙΟ ΤΡΙΓΩΝΟ',
    card1Title: 'Υποτείνουσα & Κάθετες Πλευρές',
    card1Text:
      'Σε ένα ορθογώνιο τρίγωνο, η πλευρά που βρίσκεται απέναντι από την ορθή γωνία (90°) λέγεται υποτείνουσα (η μεγαλύτερη πλευρά), ενώ οι άλλες δύο λέγονται κάθετες πλευρές.',
    card2Badge: '2. ΠΥΘΑΓΟΡΕΙΟ ΘΕΩΡΗΜΑ',
    card2Title: 'Τετράγωνο Υποτείνουσας',
    card2Text:
      'Σε κάθε ορθογώνιο τρίγωνο, το τετράγωνο του μήκους της υποτείνουσας ισούται με το άθροισμα των τετραγώνων των μηκών των δύο καθέτων πλευρών:',
    card3Badge: '3. ΕΥΡΕΣΗ ΚΑΘΕΤΗΣ',
    card3Title: 'Αφαίρεση Τετραγώνων',
    card3Text:
      'Αν γνωρίζουμε την υποτείνουσα γ και τη μία κάθετη πλευρά α, βρίσκουμε την άλλη κάθετη πλευρά β αφαιρώντας τα τετράγωνα:',
    card4Badge: '4. ΠΥΘΑΓΟΡΕΙΕΣ ΤΡΙΑΔΕΣ',
    card4Title: 'Ακέραια Μήκη Πλευρών',
    card4Text:
      'Τριάδες θετικών ακεραίων (α, β, γ) με α² ＋ β² ＝ γ² ονομάζονται πυθαγόρειες τριάδες, όπως οι (3, 4, 5), (5, 12, 13) και (6, 8, 10).',

    lab1Title:
      '🛠️ Εργαστήριο 1: Μεταβολή Καθέτων Πλευρών (α, β) & Υπολογισμός Υποτείνουσας (γ)',
    lblLegA: 'ΚΑΘΕΤΗ ΠΛΕΥΡΑ α',
    lblLegB: 'ΚΑΘΕΤΗ ΠΛΕΥΡΑ β',
    lab1VisualHeader: 'ΟΡΘΟΓΩΝΙΟ ΤΡΙΓΩΝΟ • ΕΛΕΓΧΟΣ α² ＋ β² ＝ γ²',
    svgLab1Aria: 'Διαδραστικό διάγραμμα ορθογώνιου τριγώνου με κάθετες πλευρές α, β και υποτείνουσα γ',
    badgeHypotenuse: 'ΥΠΟΤΕΙΝΟΥΣΑ γ:',
    lab1SqA: 'Τετράγωνο α²:',
    lab1SqB: 'Τετράγωνο β²:',
    lab1SumSq: 'Άθροισμα α² ＋ β² ＝ γ²:',
    lab1HypVal: 'Μήκος υποτείνουσας γ:',
    lab1Note:
      'Όσο αλλάζουν τα μήκη α και β των καθέτων πλευρών, η υποτείνουσα γ ισούται πάντοτε με την τετραγωνική ρίζα του αθροίσματος α² ＋ β².',

    // Ενότητα 2
    sec2Title: 'Αντίστροφο Πυθαγόρειου Θεωρήματος',
    prop1Title: 'Τι Λέει το Αντίστροφο Πυθαγόρειο Θεώρημα;',
    prop1Text:
      'Αν σε ένα τρίγωνο με πλευρές α, β και μεγαλύτερη πλευρά γ ισχύει α² ＋ β² ＝ γ², τότε το τρίγωνο είναι ορθογώνιο (με ορθή γωνία απέναντι από την πλευρά γ).',
    prop2Title: 'Πότε Δεν Είναι Ορθογώνιο;',
    prop2Text:
      'Αν α² ＋ β² ≠ γ², τότε το τρίγωνο δεν είναι ορθογώνιο. Συγκεκριμένα, αν γ² ＜ α² ＋ β² είναι οξυγώνιο και αν γ² ＞ α² ＋ β² είναι αμβλυγώνιο.',

    tableHeaders: [
      'ΠΛΕΥΡΕΣ (α, β, γ)',
      'ΥΠΟΛΟΓΙΣΜΟΣ α² ＋ β²',
      'ΣΥΓΚΡΙΣΗ ΜΕ γ²',
      'ΣΥΜΠΕΡΑΣΜΑ',
    ],
    tableRows: [
      ['3, 4, 5', '9 ＋ 16 ＝ 25', '25 ＝ 25', 'Ορθογώνιο τρίγωνο'],
      ['5, 12, 13', '25 ＋ 144 ＝ 169', '169 ＝ 169', 'Ορθογώνιο τρίγωνο'],
      ['4, 5, 6', '16 ＋ 25 ＝ 41', '36 ＜ 41', 'Δεν είναι ορθογώνιο (οξυγώνιο)'],
      ['5, 6, 8', '25 ＋ 36 ＝ 61', '64 ＞ 61', 'Δεν είναι ορθογώνιο (αμβλυγώνιο)'],
    ],

    lab2Title:
      '🛠️ Εργαστήριο 2: Έλεγχος Τριγώνου με το Αντίστροφο Πυθαγόρειο Θεώρημα',
    lblSide1: 'ΠΛΕΥΡΑ 1',
    lblSide2: 'ΠΛΕΥΡΑ 2',
    lblSide3: 'ΠΛΕΥΡΑ 3',
    svgLab2Aria: 'Διαδραστικό διάγραμμα ελέγχου τριγώνου με το αντίστροφο Πυθαγόρειο θεώρημα',
    statusRight: 'ΟΡΘΟΓΩΝΙΟ ΤΡΙΓΩΝΟ (α² ＋ β² ＝ γ²)',
    statusNotRight: 'ΟΧΙ ΟΡΘΟΓΩΝΙΟ (α² ＋ β² ≠ γ²)',
    lab2InfoRight:
      'Ισχύει α² ＋ β² ＝ γ², επομένως σύμφωνα με το αντίστροφο Πυθαγόρειο θεώρημα το τρίγωνο είναι ορθογώνιο με υποτείνουσα τη μεγαλύτερη πλευρά.',
    lab2InfoNotRight:
      'Δεν ισχύει α² ＋ β² ＝ γ², επομένως σύμφωνα με το αντίστροφο Πυθαγόρειο θεώρημα το τρίγωνο δεν είναι ορθογώνιο.',

    // Ενότητα 3
    sec3Title: 'Παραδείγματα με Προβλήματα',
    prob1Badge: 'ΠΡΟΒΛΗΜΑ 1 • ΕΦΑΡΜΟΓΗ ΠΥΘΑΓΟΡΕΙΟΥ ΘΕΩΡΗΜΑΤΟΣ',
    prob1Title: 'Σκάλα Ακουμπισμένη σε Κατακόρυφο Τοίχο',
    prob1Desc:
      'Μια σκάλα μήκους 10 m ακουμπά σε κατακόρυφο τοίχο, ενώ η βάση της απέχει 6 m από τον τοίχο. Σε τι ύψος από το έδαφος φτάνει η κορυφή της σκάλας;',
    solTitle: 'Αναλυτική Λύση:',
    prob1Step1Lead: '1. Στο ορθογώνιο τρίγωνο η υποτείνουσα είναι 10 m και η μία κάθετη 6 m:',
    prob1Step1Eq: 'β² ＋ 6² ＝ 10² ➔ β² ＋ 36 ＝ 100',
    prob1Step2Lead: '2. Αφαιρούμε το 36: β² ＝ 100 － 36',
    prob1Step3Lead: '3. Παίρνουμε τετραγωνική ρίζα: β ＝',

    prob2Badge: 'ΠΡΟΒΛΗΜΑ 2 • ΑΝΤΙΣΤΡΟΦΟ ΠΥΘΑΓΟΡΕΙΟΥ ΘΕΩΡΗΜΑΤΟΣ',
    prob2Title: 'Έλεγχος Ορθογώνιας Γωνίας σε Κατασκευή',
    prob2Desc:
      'Ένας τεχνίτης μετρά τις πλευρές ενός τριγώνου σε ξύλινη κατασκευή και βρίσκει μήκη 6 cm, 8 cm και 10 cm. Σχηματίζεται ορθή γωνία ανάμεσα στις δύο μικρότερες πλευρές;',
    prob2Step1Lead: '1. Υπολογίζουμε το άθροισμα των τετραγώνων των δύο μικρότερων πλευρών:',
    prob2Step1Eq: '6² ＋ 8² ＝ 36 ＋ 64',
    prob2Step2Lead: '2. Συγκρίνουμε με το τετράγωνο της μεγαλύτερης πλευράς: 10²',
    prob2Step3Lead: '3. Επειδή 6² ＋ 8² ＝ 10², το τρίγωνο είναι ορθογώνιο και σχηματίζεται ορθή γωνία 90°.',
  },
  en: {
    pageTitle: 'Pythagorean Theorem & Converse of the Pythagorean Theorem | Grade 8',
    pageDesc:
      'Right triangle, hypotenuse and legs, Pythagorean theorem, converse of the Pythagorean theorem, and testing for a right triangle in Grade 8.',
    navGrade: 'Grade 8',
    exercisesBtn: 'EXERCISES',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Pythagorean Theorem & Converse',
    bannerBadge: 'CHAPTER 03 • 8TH GRADE • THEORY & INTERACTIVE LAB',
    bannerTitle: 'Pythagorean Theorem & Converse of the Pythagorean Theorem',
    bannerSubtitle:
      'Explore interactively the right triangle, hypotenuse and legs, the Pythagorean theorem, and the converse of the Pythagorean theorem to test whether a triangle is right-angled.',

    // Section 1
    sec1Title: 'Right Triangle & Pythagorean Theorem',
    card1Badge: '1. RIGHT TRIANGLE',
    card1Title: 'Hypotenuse & Legs',
    card1Text:
      'In a right triangle, the side opposite the 90° right angle is called the hypotenuse (the longest side), while the other two sides are called legs.',
    card2Badge: '2. PYTHAGOREAN THEOREM',
    card2Title: 'Square of Hypotenuse',
    card2Text:
      'In any right triangle, the square of the length of the hypotenuse equals the sum of the squares of the lengths of the two legs:',
    card3Badge: '3. FINDING A LEG',
    card3Title: 'Subtracting Squares',
    card3Text:
      'If hypotenuse c and one leg a are known, the other leg b is found by subtracting the squares:',
    card4Badge: '4. PYTHAGOREAN TRIPLES',
    card4Title: 'Integer Side Lengths',
    card4Text:
      'Triples of positive integers (a, b, c) satisfying a² ＋ b² ＝ c² are called Pythagorean triples, such as (3, 4, 5), (5, 12, 13), and (6, 8, 10).',

    lab1Title:
      '🛠️ Lab 1: Adjust Legs (a, b) & Compute Hypotenuse (c)',
    lblLegA: 'LEG a',
    lblLegB: 'LEG b',
    lab1VisualHeader: 'RIGHT TRIANGLE • CHECKING a² ＋ b² ＝ c²',
    svgLab1Aria: 'Interactive diagram of a right triangle with legs a, b and hypotenuse c',
    badgeHypotenuse: 'HYPOTENUSE c:',
    lab1SqA: 'Square a²:',
    lab1SqB: 'Square b²:',
    lab1SumSq: 'Sum a² ＋ b² ＝ c²:',
    lab1HypVal: 'Hypotenuse length c:',
    lab1Note:
      'As legs a and b change, hypotenuse c always equals the square root of the sum a² ＋ b².',

    // Section 2
    sec2Title: 'Converse of the Pythagorean Theorem',
    prop1Title: 'What Does the Converse Say?',
    prop1Text:
      'If in a triangle with sides a, b and longest side c we have a² ＋ b² ＝ c², then the triangle is right-angled (with the right angle opposite side c).',
    prop2Title: 'When Is It Not Right-Angled?',
    prop2Text:
      'If a² ＋ b² ≠ c², the triangle is not right-angled. Specifically, c² ＜ a² ＋ b² indicates an acute triangle, while c² ＞ a² ＋ b² indicates an obtuse triangle.',

    tableHeaders: [
      'SIDES (a, b, c)',
      'COMPUTE a² ＋ b²',
      'COMPARE WITH c²',
      'CONCLUSION',
    ],
    tableRows: [
      ['3, 4, 5', '9 ＋ 16 ＝ 25', '25 ＝ 25', 'Right triangle'],
      ['5, 12, 13', '25 ＋ 144 ＝ 169', '169 ＝ 169', 'Right triangle'],
      ['4, 5, 6', '16 ＋ 25 ＝ 41', '36 ＜ 41', 'Not right (acute triangle)'],
      ['5, 6, 8', '25 ＋ 36 ＝ 61', '64 ＞ 61', 'Not right (obtuse triangle)'],
    ],

    lab2Title:
      '🛠️ Lab 2: Test Any Triangle Using the Converse of the Pythagorean Theorem',
    lblSide1: 'SIDE 1',
    lblSide2: 'SIDE 2',
    lblSide3: 'SIDE 3',
    svgLab2Aria: 'Interactive diagram testing a triangle with the converse of the Pythagorean theorem',
    statusRight: 'RIGHT TRIANGLE (a² ＋ b² ＝ c²)',
    statusNotRight: 'NOT RIGHT TRIANGLE (a² ＋ b² ≠ c²)',
    lab2InfoRight:
      'Since a² ＋ b² ＝ c², by the converse of the Pythagorean theorem the triangle is right-angled with the longest side as hypotenuse.',
    lab2InfoNotRight:
      'Since a² ＋ b² ≠ c², by the converse of the Pythagorean theorem the triangle is not right-angled.',

    // Section 3
    sec3Title: 'Worked Problem Examples',
    prob1Badge: 'PROBLEM 1 • APPLYING THE PYTHAGOREAN THEOREM',
    prob1Title: 'Ladder Leaning Against a Vertical Wall',
    prob1Desc:
      'A 10 m ladder leans against a vertical wall with its base 6 m away from the wall. How high up the wall does the top of the ladder reach?',
    solTitle: 'Step-by-Step Solution:',
    prob1Step1Lead: '1. In the right triangle, hypotenuse is 10 m and one leg is 6 m:',
    prob1Step1Eq: 'b² ＋ 6² ＝ 10² ➔ b² ＋ 36 ＝ 100',
    prob1Step2Lead: '2. Subtract 36: b² ＝ 100 － 36',
    prob1Step3Lead: '3. Take the square root: b ＝',

    prob2Badge: 'PROBLEM 2 • CONVERSE OF THE PYTHAGOREAN THEOREM',
    prob2Title: 'Checking a Right Corner in a Frame',
    prob2Desc:
      'A builder measures the sides of a triangular wooden frame as 6 cm, 8 cm, and 10 cm. Does a right angle form between the two shorter sides?',
    prob2Step1Lead: '1. Compute the sum of squares of the two shorter sides:',
    prob2Step1Eq: '6² ＋ 8² ＝ 36 ＋ 64',
    prob2Step2Lead: '2. Compare with the square of the longest side: 10²',
    prob2Step3Lead: '3. Since 6² ＋ 8² ＝ 10², the triangle is right-angled and forms a 90° right angle.',
  },
};

export default function PithagorioTheoria() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale] || I18N.el;

  const [legA, setLegA] = useState(6);
  const [legB, setLegB] = useState(8);

  const [s1, setS1] = useState(3);
  const [s2, setS2] = useState(4);
  const [s3, setS3] = useState(5);

  const formatNumber = (num) => {
    const rounded = Math.round(Number(num) * 100) / 100;
    return rounded.toLocaleString(isEn ? 'en-US' : 'el-GR', {
      maximumFractionDigits: 2,
    });
  };

  const handleStep = (setter, delta, min, max, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setter((prev) => Math.max(min, Math.min(max, prev + delta)));
  };

  const sqA = useMemo(() => legA * legA, [legA]);
  const sqB = useMemo(() => legB * legB, [legB]);
  const sumSq = useMemo(() => sqA + sqB, [sqA, sqB]);
  const hypC = useMemo(() => Math.sqrt(sumSq), [sumSq]);

  const triLab1 = useMemo(() => {
    const maxDim = Math.max(legA, legB, 1);
    const scale = 110 / maxDim;
    const baseW = Math.max(40, legA * scale);
    const heightH = Math.max(40, legB * scale);

    const startX = 135;
    const startY = 165;
    const ptRightAngle = { x: startX, y: startY };
    const ptB = { x: Number((startX + baseW).toFixed(1)), y: startY };
    const ptA = { x: startX, y: Number((startY - heightH).toFixed(1)) };

    return { ptRightAngle, ptA, ptB };
  }, [legA, legB]);

  const converseEval = useMemo(() => {
    const sorted = [s1, s2, s3].sort((x, y) => x - y);
    const small1 = sorted[0];
    const small2 = sorted[1];
    const largest = sorted[2];
    const leftSum = small1 * small1 + small2 * small2;
    const rightSq = largest * largest;
    const isRight = leftSum === rightSq;

    const maxSide = Math.max(largest, 1);
    const scale = 105 / maxSide;
    const x0 = 135;
    const y0 = 162;
    const x1 = Number((x0 + small1 * scale).toFixed(1));
    const y1 = y0;
    const x2 = x0;
    const y2 = Number((y0 - small2 * scale).toFixed(1));

    return { small1, small2, largest, leftSum, rightSq, isRight, x0, y0, x1, y1, x2, y2 };
  }, [s1, s2, s3]);

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/b-gymnasiou/22-pithagorio`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: t.breadcrumbHome,
            item: `${baseUrl}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: t.breadcrumbGrade,
            item: `${baseUrl}/b-gymnasiou`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: t.breadcrumbTopic,
            item: pageUrl,
          },
        ],
      },
      {
        '@type': 'LearningResource',
        name: t.pageTitle,
        description: t.pageDesc,
        url: pageUrl,
        inLanguage: locale,
        educationalLevel: t.navGrade,
        isAccessibleForFree: true,
        provider: {
          '@id': 'https://learnmaths.gr/#organization',
        },
      },
    ],
  };

  return (
    <Layout
      title={t.pageTitle}
      description={t.pageDesc}
      backUrl="/b-gymnasiou"
      backText={t.navGrade}
      showAds={true}
      actionButton={
        <Link
          href="/b-gymnasiou/22-pithagorio-ask"
          locale={locale}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs sm:text-sm transition-all shadow-md shrink-0"
        >
          <span>🎯</span>
          <span>{toCleanUppercase(t.exercisesBtn)}</span>
        </Link>
      }
    >
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Head>

      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] mx-auto px-3 sm:px-6 lg:px-12 2xl:px-16 4k:px-24 py-6 sm:py-10 space-y-10 sm:space-y-16 overflow-x-hidden box-border">
        {/* Banner Header */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-800 text-white p-5 sm:p-10 lg:p-14 shadow-xl border border-indigo-700/50 min-w-0">
          <div className="max-w-4xl space-y-4 min-w-0">
            <span className="inline-block px-3 py-1 rounded-full text-xs sm:text-sm font-bold tracking-wider bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 break-words [overflow-wrap:anywhere]">
              {toCleanUppercase(t.bannerBadge)}
            </span>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white break-words [overflow-wrap:anywhere]">
              {t.bannerTitle}
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-indigo-100/90 leading-relaxed break-words [overflow-wrap:anywhere]">
              {t.bannerSubtitle}
            </p>
          </div>
        </section>

        {/* ====================================================================
            1. ΟΡΘΟΓΩΝΙΟ ΤΡΙΓΩΝΟ, ΠΥΘΑΓΟΡΕΙΟ ΘΕΩΡΗΜΑ & ΕΡΓΑΣΤΗΡΙΑ
           ==================================================================== */}
        <section className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 shadow-sm border border-slate-200/80 space-y-8 min-w-0 overflow-hidden">
          <div className="border-b border-slate-100 pb-4 min-w-0">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 flex items-center gap-3 break-words [overflow-wrap:anywhere]">
              <span className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 text-indigo-600 font-extrabold text-base sm:text-lg shrink-0">
                1
              </span>
              <span className="min-w-0">{t.sec1Title}</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm leading-relaxed text-slate-700">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 min-w-0">
              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded inline-block">
                {toCleanUppercase(t.card1Badge)}
              </span>
              <h3 className="font-bold text-slate-900 text-base">{t.card1Title}</h3>
              <p className="text-slate-600 break-words [overflow-wrap:anywhere]">
                {t.card1Text}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2 min-w-0">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded inline-block">
                {toCleanUppercase(t.card2Badge)}
              </span>
              <h3 className="font-bold text-slate-900 text-base">{t.card2Title}</h3>
              <p className="text-slate-600 break-words [overflow-wrap:anywhere]">
                {t.card2Text}
              </p>
              <div className="p-2 bg-white rounded-xl border border-amber-200 font-mono text-center font-bold text-amber-950 flex items-center justify-center flex-wrap gap-1.5 min-w-0">
                <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                  <Pow base={isEn ? 'a' : 'α'} exp="2" />
                  <span>＋</span>
                  <Pow base={isEn ? 'b' : 'β'} exp="2" />
                  <span>＝</span>
                  <Pow base={isEn ? 'c' : 'γ'} exp="2" />
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-2 min-w-0">
              <span className="text-[10px] font-black uppercase tracking-wider text-sky-800 bg-sky-100 px-2 py-0.5 rounded inline-block">
                {toCleanUppercase(t.card3Badge)}
              </span>
              <h3 className="font-bold text-slate-900 text-base">{t.card3Title}</h3>
              <p className="text-slate-600 break-words [overflow-wrap:anywhere]">
                {t.card3Text}
              </p>
              <div className="p-2 bg-white rounded-xl border border-sky-200 font-mono text-center font-bold text-sky-950 flex items-center justify-center flex-wrap gap-1.5 min-w-0">
                <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                  <Pow base={isEn ? 'b' : 'β'} exp="2" />
                  <span>＝</span>
                  <Pow base={isEn ? 'c' : 'γ'} exp="2" />
                  <span>－</span>
                  <Pow base={isEn ? 'a' : 'α'} exp="2" />
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2 min-w-0">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded inline-block">
                {toCleanUppercase(t.card4Badge)}
              </span>
              <h3 className="font-bold text-slate-900 text-base">{t.card4Title}</h3>
              <p className="text-slate-600 break-words [overflow-wrap:anywhere]">
                {t.card4Text}
              </p>
              <div className="p-2 bg-white rounded-xl border border-emerald-200 font-mono text-center font-bold text-emerald-800">
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <span>(3, 4, 5) • (5, 12, 13)</span>
                </span>
              </div>
            </div>
          </div>

          {/* Διαδραστικό Εργαστήριο Τετραγώνων στις Πλευρές */}
          <SquaresLab locale={locale} />

          {/* ΕΡΓΑΣΤΗΡΙΟ 1 */}
          <div className="pt-2 space-y-5 min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
              {t.lab1Title}
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-4 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <label className="text-xs font-bold text-indigo-950 uppercase block truncate">
                      {toCleanUppercase(t.lblLegA)}
                    </label>
                    <div className="grid grid-cols-[32px_1fr_32px] items-center h-10 w-full gap-1">
                      <button
                        type="button"
                        onClick={(e) => handleStep(setLegA, -1, 1, 15, e)}
                        className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                      >
                        －
                      </button>
                      <div className="h-full flex items-center justify-center bg-indigo-50 rounded-lg border border-indigo-200 font-bold text-sm font-mono text-indigo-950">
                        {formatNumber(legA)}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleStep(setLegA, 1, 1, 15, e)}
                        className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                      >
                        ＋
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <label className="text-xs font-bold text-indigo-950 uppercase block truncate">
                      {toCleanUppercase(t.lblLegB)}
                    </label>
                    <div className="grid grid-cols-[32px_1fr_32px] items-center h-10 w-full gap-1">
                      <button
                        type="button"
                        onClick={(e) => handleStep(setLegB, -1, 1, 15, e)}
                        className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                      >
                        －
                      </button>
                      <div className="h-full flex items-center justify-center bg-indigo-50 rounded-lg border border-indigo-200 font-bold text-sm font-mono text-indigo-950">
                        {formatNumber(legB)}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleStep(setLegB, 1, 1, 15, e)}
                        className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                      >
                        ＋
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-white rounded-xl border border-slate-200 text-xs sm:text-sm font-mono space-y-2 text-slate-700 min-w-0 max-w-full overflow-hidden">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                    <span className="min-w-0">{t.lab1SqA}</span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <Pow base={formatNumber(legA)} exp="2" />
                      <strong>＝ {formatNumber(sqA)}</strong>
                    </span>
                    <span>•</span>
                    <span className="min-w-0">{t.lab1SqB}</span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <Pow base={formatNumber(legB)} exp="2" />
                      <strong>＝ {formatNumber(sqB)}</strong>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                    <span className="min-w-0">{t.lab1SumSq}</span>
                    <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>{`${formatNumber(sqA)} ＋ ${formatNumber(sqB)} ＝ ${formatNumber(sumSq)}`}</span>
                    </strong>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full text-emerald-700 font-bold break-words [overflow-wrap:anywhere]">
                    <span className="min-w-0">{t.lab1HypVal}</span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>γ ＝</span>
                      <Radical>{formatNumber(sumSq)}</Radical>
                      <span>＝ {formatNumber(hypC)}</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-slate-900 text-white space-y-4 shadow-md font-mono min-w-0 overflow-hidden">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs uppercase tracking-wider text-indigo-300 font-bold font-sans">
                    {toCleanUppercase(t.lab1VisualHeader)}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 font-sans text-xs font-black inline-flex items-center gap-1 whitespace-nowrap">
                    <span>{toCleanUppercase(t.badgeHypotenuse)}</span>
                    <span>{formatNumber(hypC)}</span>
                  </span>
                </div>

                <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-2 sm:p-3 flex justify-center">
                  <svg
                    viewBox="0 0 420 205"
                    role="img"
                    aria-label={t.svgLab1Aria}
                    className="w-full max-w-[400px] h-auto max-h-[215px] mx-auto block select-none"
                  >
                    <polygon
                      points={`${triLab1.ptRightAngle.x},${triLab1.ptRightAngle.y} ${triLab1.ptB.x},${triLab1.ptB.y} ${triLab1.ptA.x},${triLab1.ptA.y}`}
                      fill="#1e1b4b"
                      fillOpacity="0.7"
                      stroke="#38bdf8"
                      strokeWidth="2.8"
                    />

                    <polyline
                      points={`${triLab1.ptRightAngle.x},${triLab1.ptRightAngle.y - 12} ${triLab1.ptRightAngle.x + 12},${triLab1.ptRightAngle.y - 12} ${triLab1.ptRightAngle.x + 12},${triLab1.ptRightAngle.y}`}
                      fill="none"
                      stroke="#6ee7b7"
                      strokeWidth="2"
                    />

                    <line
                      x1={triLab1.ptA.x}
                      y1={triLab1.ptA.y}
                      x2={triLab1.ptB.x}
                      y2={triLab1.ptB.y}
                      stroke="#f59e0b"
                      strokeWidth="3.5"
                    />

                    <text
                      x={triLab1.ptRightAngle.x - 14}
                      y={(triLab1.ptRightAngle.y + triLab1.ptA.y) / 2}
                      fill="#7dd3fc"
                      fontSize="12"
                      fontWeight="bold"
                      textAnchor="end"
                    >
                      {`${isEn ? 'b' : 'β'} = ${formatNumber(legB)}`}
                    </text>

                    <text
                      x={(triLab1.ptRightAngle.x + triLab1.ptB.x) / 2}
                      y={triLab1.ptRightAngle.y + 18}
                      fill="#7dd3fc"
                      fontSize="12"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {`${isEn ? 'a' : 'α'} = ${formatNumber(legA)}`}
                    </text>

                    <text
                      x={(triLab1.ptA.x + triLab1.ptB.x) / 2 + 12}
                      y={(triLab1.ptA.y + triLab1.ptB.y) / 2 - 6}
                      fill="#fde68a"
                      fontSize="12"
                      fontWeight="bold"
                    >
                      {`${isEn ? 'c' : 'γ'} = ${formatNumber(hypC)}`}
                    </text>
                  </svg>
                </div>

                <div className="p-3.5 bg-white/10 rounded-xl border border-white/10 text-xs sm:text-sm font-sans text-slate-200 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {t.lab1Note}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            2. ΑΝΤΙΣΤΡΟΦΟ ΠΥΘΑΓΟΡΕΙΟΥ ΘΕΩΡΗΜΑΤΟΣ, ΠΙΝΑΚΑΣ & ΕΡΓΑΣΤΗΡΙΟ 2
           ==================================================================== */}
        <section className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 shadow-sm border border-slate-200/80 space-y-8 min-w-0 overflow-hidden">
          <div className="border-b border-slate-100 pb-4 min-w-0">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 flex items-center gap-3 break-words [overflow-wrap:anywhere]">
              <span className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 text-indigo-600 font-extrabold text-base sm:text-lg shrink-0">
                2
              </span>
              <span className="min-w-0">{t.sec2Title}</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs sm:text-sm leading-relaxed text-slate-700">
            <div className="p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-2 min-w-0">
              <h3 className="font-bold text-slate-900 text-base">{t.prop1Title}</h3>
              <p className="text-slate-600 break-words [overflow-wrap:anywhere]">
                {t.prop1Text}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2 min-w-0">
              <h3 className="font-bold text-slate-900 text-base">{t.prop2Title}</h3>
              <p className="text-slate-600 break-words [overflow-wrap:anywhere]">
                {t.prop2Text}
              </p>
            </div>
          </div>

          <div className="w-full min-w-0">
            <table className="w-full table-fixed border-collapse rounded-2xl overflow-hidden border border-slate-200 text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-900 text-white">
                  {t.tableHeaders.map((hdr, idx) => (
                    <th
                      key={idx}
                      className="p-3 text-left font-bold tracking-wide border-b border-slate-700 break-words [overflow-wrap:anywhere]"
                    >
                      {toCleanUppercase(hdr)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-slate-700 font-mono">
                {t.tableRows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/80">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`p-3 align-top break-words [overflow-wrap:anywhere] ${
                          cIdx === 3 ? 'font-sans font-bold text-slate-900' : ''
                        } ${cIdx === 0 ? 'font-bold text-indigo-700' : ''}`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ΕΡΓΑΣΤΗΡΙΟ 2 */}
          <div className="pt-2 space-y-5 min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
              {t.lab2Title}
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-4 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1 min-w-0">
                    <label className="text-[10px] font-bold text-indigo-950 uppercase block truncate">
                      {toCleanUppercase(t.lblSide1)}
                    </label>
                    <div className="grid grid-cols-[24px_1fr_24px] items-center h-9 w-full gap-1">
                      <button
                        type="button"
                        onClick={(e) => handleStep(setS1, -1, 1, 15, e)}
                        className="w-full h-full flex items-center justify-center rounded bg-white border border-slate-300 font-bold text-xs active:scale-95"
                      >
                        －
                      </button>
                      <div className="h-full flex items-center justify-center bg-indigo-50 rounded border border-indigo-200 font-bold text-xs font-mono text-indigo-950">
                        {formatNumber(s1)}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleStep(setS1, 1, 1, 15, e)}
                        className="w-full h-full flex items-center justify-center rounded bg-white border border-slate-300 font-bold text-xs active:scale-95"
                      >
                        ＋
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1 min-w-0">
                    <label className="text-[10px] font-bold text-indigo-950 uppercase block truncate">
                      {toCleanUppercase(t.lblSide2)}
                    </label>
                    <div className="grid grid-cols-[24px_1fr_24px] items-center h-9 w-full gap-1">
                      <button
                        type="button"
                        onClick={(e) => handleStep(setS2, -1, 1, 15, e)}
                        className="w-full h-full flex items-center justify-center rounded bg-white border border-slate-300 font-bold text-xs active:scale-95"
                      >
                        －
                      </button>
                      <div className="h-full flex items-center justify-center bg-indigo-50 rounded border border-indigo-200 font-bold text-xs font-mono text-indigo-950">
                        {formatNumber(s2)}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleStep(setS2, 1, 1, 15, e)}
                        className="w-full h-full flex items-center justify-center rounded bg-white border border-slate-300 font-bold text-xs active:scale-95"
                      >
                        ＋
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1 min-w-0">
                    <label className="text-[10px] font-bold text-indigo-950 uppercase block truncate">
                      {toCleanUppercase(t.lblSide3)}
                    </label>
                    <div className="grid grid-cols-[24px_1fr_24px] items-center h-9 w-full gap-1">
                      <button
                        type="button"
                        onClick={(e) => handleStep(setS3, -1, 1, 15, e)}
                        className="w-full h-full flex items-center justify-center rounded bg-white border border-slate-300 font-bold text-xs active:scale-95"
                      >
                        －
                      </button>
                      <div className="h-full flex items-center justify-center bg-indigo-50 rounded border border-indigo-200 font-bold text-xs font-mono text-indigo-950">
                        {formatNumber(s3)}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleStep(setS3, 1, 1, 15, e)}
                        className="w-full h-full flex items-center justify-center rounded bg-white border border-slate-300 font-bold text-xs active:scale-95"
                      >
                        ＋
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-white rounded-xl border border-slate-200 text-xs sm:text-sm font-mono space-y-2 text-slate-700 min-w-0 max-w-full overflow-hidden">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                    <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <Pow base={formatNumber(converseEval.small1)} exp="2" />
                      <span>＋</span>
                      <Pow base={formatNumber(converseEval.small2)} exp="2" />
                      <strong>＝ {formatNumber(converseEval.leftSum)}</strong>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                    <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <Pow base={formatNumber(converseEval.largest)} exp="2" />
                      <strong>＝ {formatNumber(converseEval.rightSq)}</strong>
                    </span>
                    <span
                      className={`font-bold ${
                        converseEval.isRight ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {converseEval.isRight
                        ? `(${formatNumber(converseEval.leftSum)} ＝ ${formatNumber(converseEval.rightSq)})`
                        : `(${formatNumber(converseEval.leftSum)} ≠ ${formatNumber(converseEval.rightSq)})`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-slate-900 text-white space-y-4 shadow-md font-mono min-w-0 overflow-hidden">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs uppercase tracking-wider text-indigo-300 font-bold font-sans">
                    {toCleanUppercase(t.lblSide1)} / {toCleanUppercase(t.lblSide3)}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full font-sans text-xs font-black border inline-flex items-center gap-1 whitespace-nowrap ${
                      converseEval.isRight
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                        : 'bg-rose-500/20 text-rose-300 border-rose-400/30'
                    }`}
                  >
                    <span>
                      {toCleanUppercase(converseEval.isRight ? t.statusRight : t.statusNotRight)}
                    </span>
                  </span>
                </div>

                <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-2 sm:p-3 flex justify-center">
                  <svg
                    viewBox="0 0 420 205"
                    role="img"
                    aria-label={t.svgLab2Aria}
                    className="w-full max-w-[400px] h-auto max-h-[215px] mx-auto block select-none"
                  >
                    <polygon
                      points={`${converseEval.x0},${converseEval.y0} ${converseEval.x1},${converseEval.y1} ${converseEval.x2},${converseEval.y2}`}
                      fill="#1e1b4b"
                      fillOpacity="0.65"
                      stroke={converseEval.isRight ? '#34d399' : '#f43f5e'}
                      strokeWidth="2.6"
                    />

                    <text
                      x={(converseEval.x0 + converseEval.x1) / 2}
                      y={converseEval.y0 + 18}
                      fill="#cbd5e1"
                      fontSize="12"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {formatNumber(converseEval.small1)}
                    </text>

                    <text
                      x={converseEval.x0 - 12}
                      y={(converseEval.y0 + converseEval.y2) / 2}
                      fill="#cbd5e1"
                      fontSize="12"
                      fontWeight="bold"
                      textAnchor="end"
                    >
                      {formatNumber(converseEval.small2)}
                    </text>

                    <text
                      x={(converseEval.x1 + converseEval.x2) / 2 + 12}
                      y={(converseEval.y1 + converseEval.y2) / 2 - 4}
                      fill="#fde68a"
                      fontSize="12"
                      fontWeight="bold"
                    >
                      {formatNumber(converseEval.largest)}
                    </text>
                  </svg>
                </div>

                <div className="p-3.5 bg-white/10 rounded-xl border border-white/10 text-xs sm:text-sm font-sans text-slate-200 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {converseEval.isRight ? t.lab2InfoRight : t.lab2InfoNotRight}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            3. ΠΑΡΑΔΕΙΓΜΑΤΑ ΜΕ ΠΡΟΒΛΗΜΑΤΑ
           ==================================================================== */}
        <section className="bg-white rounded-3xl p-4 sm:p-8 lg:p-10 shadow-sm border border-slate-200/80 space-y-6 min-w-0 overflow-hidden">
          <div className="border-b border-slate-100 pb-4 min-w-0">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 flex items-center gap-3 break-words [overflow-wrap:anywhere]">
              <span className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 text-indigo-600 font-extrabold text-base sm:text-lg shrink-0">
                3
              </span>
              <span className="min-w-0">{t.sec3Title}</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-slate-700 text-xs sm:text-sm leading-relaxed">
            {/* Πρόβλημα 1 */}
            <div className="p-5 sm:p-6 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-3 min-w-0">
              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 bg-indigo-100 px-2.5 py-0.5 rounded inline-block">
                {toCleanUppercase(t.prob1Badge)}
              </span>
              <h3 className="font-bold text-slate-900 text-base sm:text-lg break-words [overflow-wrap:anywhere]">
                {t.prob1Title}
              </h3>
              <p className="text-slate-600 break-words [overflow-wrap:anywhere]">
                {t.prob1Desc}
              </p>
              <div className="p-3.5 bg-white rounded-xl border border-indigo-100 font-mono text-xs sm:text-sm space-y-2.5 text-slate-800 min-w-0 max-w-full overflow-hidden">
                <div className="font-sans font-bold text-indigo-950">
                  {t.solTitle}
                </div>
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob1Step1Lead}</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>{t.prob1Step1Eq}</span>
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob1Step2Lead}</span>
                  <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>＝ 64</span>
                  </strong>
                </div>
                <div className="text-emerald-700 font-bold flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob1Step3Lead}</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <Radical>64</Radical>
                    <span>＝ 8 m.</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Πρόβλημα 2 */}
            <div className="p-5 sm:p-6 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-3 min-w-0">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded inline-block">
                {toCleanUppercase(t.prob2Badge)}
              </span>
              <h3 className="font-bold text-slate-900 text-base sm:text-lg break-words [overflow-wrap:anywhere]">
                {t.prob2Title}
              </h3>
              <p className="text-slate-600 break-words [overflow-wrap:anywhere]">
                {t.prob2Desc}
              </p>
              <div className="p-3.5 bg-white rounded-xl border border-amber-100 font-mono text-xs sm:text-sm space-y-2.5 text-slate-800 min-w-0 max-w-full overflow-hidden">
                <div className="font-sans font-bold text-amber-950">
                  {t.solTitle}
                </div>
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob2Step1Lead}</span>
                  <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>{t.prob2Step1Eq}</span>
                    <span>＝ 100.</span>
                  </strong>
                </div>
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob2Step2Lead}</span>
                  <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>＝ 100.</span>
                  </strong>
                </div>
                <div className="text-emerald-700 font-bold flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob2Step3Lead}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}