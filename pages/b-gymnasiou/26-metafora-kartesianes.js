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
// COMPONENT ΚΛΑΣΜΑΤΟΣ (inline-grid 3 γραμμών)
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

// ============================================================================
// ΣΥΓΚΕΝΤΡΩΤΙΚΟ ΑΝΤΙΚΕΙΜΕΝΟ I18N (el / en)
// ============================================================================
const I18N = {
  el: {
    pageTitle: "Παράλληλη Μεταφορά στο Καρτεσιανό Σύστημα Συντεταγμένων | Β' Γυμνασίου",
    pageDesc:
      'Μετατόπιση σημείων και σχημάτων στο καρτεσιανό επίπεδο συντεταγμένων, κανόνας (x, y) → (x ＋ a, y ＋ b), διαδραστικά εργαστήρια και προβλήματα για τη Β Γυμνασίου.',
    navGrade: "Β' Γυμνασίου",
    exercisesBtn: 'ΑΣΚΗΣΕΙΣ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Μεταφορά στις Καρτεσιανές Συντεταγμένες',
    bannerBadge: "ΚΕΦΑΛΑΙΟ 06 • Β' ΓΥΜΝΑΣΙΟΥ • ΘΕΩΡΙΑ & ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ",
    bannerTitle: 'Παράλληλη Μεταφορά στο Καρτεσιανό Σύστημα Συντεταγμένων',
    bannerSubtitle:
      'Εξερευνούμε διαδραστικά πώς μεταφέρονται σημεία και γεωμετρικά σχήματα στο καρτεσιανό επίπεδο συντεταγμένων με τον κανόνα (x, y) → (x ＋ a, y ＋ b).',

    // Ενότητα 1
    sec1Title: 'Κανόνας Παράλληλης Μεταφοράς στο Καρτεσιανό Επίπεδο',
    card1Badge: '1. ΚΑΡΤΕΣΙΑΝΟ ΕΠΙΠΕΔΟ',
    card1Title: 'Συντεταγμένες (x, y)',
    card1Text:
      'Κάθε σημείο Μ του επιπέδου προσδιορίζεται από ένα ζεύγος συντεταγμένων (x, y) σε σχέση με τους άξονες x′Ox και y′Oy που τέμνονται κάθετα στην αρχή Ο(0, 0).',
    card2Badge: '2. ΔΙΑΝΥΣΜΑ ΜΕΤΑΦΟΡΑΣ (a, b)',
    card2Title: 'Οριζόντια & Κατακόρυφη Μετατόπιση',
    card2Text:
      'Όταν μεταφέρουμε παράλληλα κατά διάνυσμα u με συνιστώσες (a, b), το a δείχνει τη μετατόπιση κατά τον άξονα x (δεξιά αν a ＞ 0, αριστερά αν a ＜ 0) και το b κατά τον άξονα y (πάνω αν b ＞ 0, κάτω αν b ＜ 0).',
    card3Badge: '3. ΒΑΣΙΚΟΣ ΤΥΠΟΣ',
    card3Title: 'Εικόνα Σημείου Μ(x, y)',
    card3Text:
      'Η εικόνα Μ′ του σημείου Μ(x, y) ύστερα από παράλληλη μεταφορά κατά (a, b) έχει συντεταγμένες:',
    card4Badge: '4. ΙΣΟΜΕΤΡΙΑ ΣΤΟ ΠΛΕΓΜΑ',
    card4Title: 'Ίσα Μήκη & Ίσο Εμβαδόν',
    card4Text:
      'Αν μεταφέρουμε κάθε κορυφή ενός σχήματος κατά (a, b), το νέο σχήμα είναι ίσο με το αρχικό (διατηρούνται μήκη πλευρών, μέτρα γωνιών και εμβαδόν).',

    lab1Title:
      '🛠️ Εργαστήριο 1: Μεταφορά Σημείου Μ(x, y) στο Καρτεσιανό Σύστημα',
    lblStartX: 'ΑΡΧΙΚΟ x',
    lblStartY: 'ΑΡΧΙΚΟ y',
    lblShiftA: 'ΜΕΤΑΤΟΠΙΣΗ a',
    lblShiftB: 'ΜΕΤΑΤΟΠΙΣΗ b',
    lab1VisualHeader: 'ΚΑΡΤΕΣΙΑΝΟ ΠΛΕΓΜΑ • Μ(x, y) → Μ′(x ＋ a, y ＋ b)',
    svgLab1Aria: 'Διαδραστικό καρτεσιανό διάγραμμα μεταφοράς σημείου Μ στο Μ′',
    badgeStartPt: 'ΑΡΧΙΚΟ Μ:',
    badgeImagePt: 'ΕΙΚΟΝΑ Μ′:',
    lab1RuleLead: 'Τύπος εικόνας:',
    lab1ResultLead: 'Συντεταγμένες εικόνας Μ′:',
    lab1Note:
      'Προσθέτουμε ξεχωριστά την οριζόντια μετατόπιση a στην τετμημένη x και την κατακόρυφη μετατόπιση b στην τεταγμένη y.',

    // Ενότητα 2
    sec2Title: 'Παράλληλη Μεταφορά Τριγώνου στο Καρτεσιανό Επίπεδο',
    prop1Title: 'Μεταφορά Κάθε Κορυφής Ξεχωριστά',
    prop1Text:
      'Για να μεταφέρουμε ένα τρίγωνο ΑΒΓ κατά διάνυσμα (a, b) στο καρτεσιανό επίπεδο, εφαρμόζουμε τον ίδιο κανόνα (x, y) → (x ＋ a, y ＋ b) και στις τρεις κορυφές Α, Β, Γ.',
    prop2Title: 'Έλεγχος Ισότητας Διανυσμάτων Μετατόπισης',
    prop2Text:
      'Τα διανύσματα ΑΑ′, ΒΒ′ και ΓΓ′ έχουν το καθένα οριζόντια μεταβολή a και κατακόρυφη μεταβολή b, άρα είναι ίσα μεταξύ τους.',

    tableHeaders: [
      'ΑΡΧΙΚΟ ΣΗΜΕΙΟ',
      'ΜΕΤΑΤΟΠΙΣΗ (a, b)',
      'ΥΠΟΛΟΓΙΣΜΟΣ',
      'ΕΙΚΟΝΑ',
    ],
    tableRows: [
      ['Α(2, 1)', '(＋3, ＋2)', '(2 ＋ 3, 1 ＋ 2)', 'Α′(5, 3)'],
      ['Β(4, −1)', '(−2, ＋4)', '(4 − 2, −1 ＋ 4)', 'Β′(2, 3)'],
      ['Γ(0, 3)', '(＋5, −4)', '(0 ＋ 5, 3 − 4)', 'Γ′(5, −1)'],
    ],

    lab2Title:
      '🛠️ Εργαστήριο 2: Μεταφορά Τριγώνου ΑΒΓ σε Πλέγμα Συντεταγμένων',
    lblTriShiftA: 'ΜΕΤΑΤΟΠΙΣΗ a (άξονας x)',
    lblTriShiftB: 'ΜΕΤΑΤΟΠΙΣΗ b (άξονας y)',
    btnPreset1: 'ΜΕΤΑΦΟΡΑ (＋3, ＋2)',
    btnPreset2: 'ΜΕΤΑΦΟΡΑ (−2, ＋2)',
    btnPreset3: 'ΜΕΤΑΦΟΡΑ (＋2, −2)',
    svgLab2Aria: 'Διαδραστικό καρτεσιανό διάγραμμα μεταφοράς τριγώνου ΑΒΓ σε Α′Β′Γ′',
    lab2InfoLead: 'Με μετατόπιση (a, b) ＝',
    lab2InfoBody:
      'κάθε κορυφή του τριγώνου ΑΒΓ μεταφέρεται κατά a στον άξονα x και κατά b στον άξονα y, σχηματίζοντας ίσο τρίγωνο Α′Β′Γ′.',

    // Ενότητα 3
    sec3Title: 'Παραδείγματα με Προβλήματα',
    prob1Badge: 'ΠΡΟΒΛΗΜΑ 1 • ΕΙΚΟΝΑ ΣΗΜΕΙΟΥ ΣΤΟ ΚΑΡΤΕΣΙΑΝΟ ΕΠΙΠΕΔΟ',
    prob1Title: 'Εύρεση Συντεταγμένων Εικόνας Μ′',
    prob1Desc:
      'Δίνεται το σημείο Μ(−2, 4) στο καρτεσιανό σύστημα συντεταγμένων. Ποιες είναι οι συντεταγμένες της εικόνας του Μ′ ύστερα από παράλληλη μεταφορά κατά (a, b) ＝ (＋5, −3);',
    solTitle: 'Αναλυτική Λύση:',
    prob1Step1Lead: '1. Τετμημένη x′: −2 ＋ 5',
    prob1Step2Lead: '2. Τεταγμένη y′: 4 − 3',
    prob1Step3Lead: '3. Άρα οι συντεταγμένες του σημείου Μ′ είναι',

    prob2Badge: 'ΠΡΟΒΛΗΜΑ 2 • ΕΥΡΕΣΗ ΔΙΑΝΥΣΜΑΤΟΣ ΜΕΤΑΦΟΡΑΣ ΑΠΟ ΔΥΟ ΣΗΜΕΙΑ',
    prob2Title: 'Εύρεση Μετατόπισης (a, b) από Αρχή και Εικόνα',
    prob2Desc:
      'Ύστερα από παράλληλη μεταφορά κατά (a, b), το σημείο Α(1, 2) μεταφέρεται στο σημείο Α′(6, −1). Βρείτε τις τιμές του a και του b.',
    solTitle: 'Αναλυτική Λύση:',
    prob2Step1Lead: '1. Για τον άξονα x: 1 ＋ a ＝ 6 ➔ a ＝ 6 − 1',
    prob2Step2Lead: '2. Για τον άξονα y: 2 ＋ b ＝ −1 ➔ b ＝ −1 − 2',
    prob2Step3Lead: '3. Επομένως η μετατόπιση είναι',
  },
  en: {
    pageTitle: 'Translation in the Cartesian Coordinate System | Grade 8',
    pageDesc:
      'Shifting points and figures on the Cartesian coordinate plane, rule (x, y) → (x ＋ a, y ＋ b), interactive labs, and worked problems for Grade 8.',
    navGrade: 'Grade 8',
    exercisesBtn: 'EXERCISES',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Cartesian Translation',
    bannerBadge: 'CHAPTER 06 • 8TH GRADE • THEORY & INTERACTIVE LAB',
    bannerTitle: 'Translation in the Cartesian Coordinate System',
    bannerSubtitle:
      'Explore interactively how points and geometric figures translate on the Cartesian coordinate plane using the rule (x, y) → (x ＋ a, y ＋ b).',

    // Section 1
    sec1Title: 'Translation Rule on the Cartesian Plane',
    card1Badge: '1. CARTESIAN PLANE',
    card1Title: 'Coordinates (x, y)',
    card1Text:
      'Every point M in the plane is given by a coordinate pair (x, y) relative to perpendicular axes x′Ox and y′Oy meeting at origin O(0, 0).',
    card2Badge: '2. SHIFT VECTOR (a, b)',
    card2Title: 'Horizontal & Vertical Shifts',
    card2Text:
      'Under translation by vector (a, b), a gives the shift along the x-axis (right if a ＞ 0, left if a ＜ 0) and b gives the shift along the y-axis (up if b ＞ 0, down if b ＜ 0).',
    card3Badge: '3. CORE FORMULA',
    card3Title: 'Image of Point M(x, y)',
    card3Text:
      'The image M′ of point M(x, y) under translation by (a, b) has coordinates:',
    card4Badge: '4. GRID ISOMETRY',
    card4Title: 'Equal Lengths & Area',
    card4Text:
      'Translating every vertex of a figure by (a, b) produces a congruent figure (side lengths, angle measures, and area are preserved).',

    lab1Title:
      '🛠️ Lab 1: Translating Point M(x, y) in the Cartesian System',
    lblStartX: 'INITIAL x',
    lblStartY: 'INITIAL y',
    lblShiftA: 'SHIFT a',
    lblShiftB: 'SHIFT b',
    lab1VisualHeader: 'CARTESIAN GRID • M(x, y) → M′(x ＋ a, y ＋ b)',
    svgLab1Aria: 'Interactive Cartesian diagram translating point M to M′',
    badgeStartPt: 'INITIAL M:',
    badgeImagePt: 'IMAGE M′:',
    lab1RuleLead: 'Image formula:',
    lab1ResultLead: 'Image coordinates M′:',
    lab1Note:
      'Add horizontal shift a to x-coordinate x and vertical shift b to y-coordinate y.',

    // Section 2
    sec2Title: 'Translating a Triangle on the Cartesian Plane',
    prop1Title: 'Shifting Each Vertex Separately',
    prop1Text:
      'To translate triangle ABC by vector (a, b) on the Cartesian plane, apply the same rule (x, y) → (x ＋ a, y ＋ b) to all three vertices A, B, and C.',
    prop2Title: 'Equal Displacement Vectors',
    prop2Text:
      'Vectors AA′, BB′, and CC′ each have horizontal change a and vertical change b, so they are equal to each other.',

    tableHeaders: [
      'INITIAL POINT',
      'SHIFT (a, b)',
      'COMPUTATION',
      'IMAGE',
    ],
    tableRows: [
      ['A(2, 1)', '(＋3, ＋2)', '(2 ＋ 3, 1 ＋ 2)', 'A′(5, 3)'],
      ['B(4, −1)', '(−2, ＋4)', '(4 − 2, −1 ＋ 4)', 'B′(2, 3)'],
      ['C(0, 3)', '(＋5, −4)', '(0 ＋ 5, 3 − 4)', 'C′(5, −1)'],
    ],

    lab2Title:
      '🛠️ Lab 2: Translating Triangle ABC on a Coordinate Grid',
    lblTriShiftA: 'SHIFT a (x-axis)',
    lblTriShiftB: 'SHIFT b (y-axis)',
    btnPreset1: 'SHIFT (＋3, ＋2)',
    btnPreset2: 'SHIFT (−2, ＋2)',
    btnPreset3: 'SHIFT (＋2, −2)',
    svgLab2Aria: 'Interactive Cartesian diagram translating triangle ABC to A′B′C′',
    lab2InfoLead: 'With shift (a, b) ＝',
    lab2InfoBody:
      'each vertex of triangle ABC shifts by a along x and by b along y, forming congruent triangle A′B′C′.',

    // Section 3
    sec3Title: 'Worked Problem Examples',
    prob1Badge: 'PROBLEM 1 • IMAGE OF A POINT ON THE CARTESIAN PLANE',
    prob1Title: 'Finding Coordinates of Image M′',
    prob1Desc:
      'Point M(−2, 4) is given in the Cartesian coordinate system. What are the coordinates of its image M′ after translation by (a, b) ＝ (＋5, −3)?',
    solTitle: 'Step-by-Step Solution:',
    prob1Step1Lead: '1. x-coordinate x′: −2 ＋ 5',
    prob1Step2Lead: '2. y-coordinate y′: 4 − 3',
    prob1Step3Lead: '3. Therefore the coordinates of M′ are',

    prob2Badge: 'PROBLEM 2 • FINDING SHIFT VECTOR FROM TWO POINTS',
    prob2Title: 'Finding Shift (a, b) from Point and Image',
    prob2Desc:
      'Under translation by (a, b), point A(1, 2) maps to point A′(6, −1). Find the values of a and b.',
    solTitle: 'Step-by-Step Solution:',
    prob2Step1Lead: '1. Along x-axis: 1 ＋ a ＝ 6 ➔ a ＝ 6 − 1',
    prob2Step2Lead: '2. Along y-axis: 2 ＋ b ＝ −1 ➔ b ＝ −1 − 2',
    prob2Step3Lead: '3. Hence the shift is',
  },
};

export default function MetaforaKartesianesTheoria() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale] || I18N.el;

  const [px, setPx] = useState(2);
  const [py, setPy] = useState(1);
  const [shiftA, setShiftA] = useState(3);
  const [shiftB, setShiftB] = useState(2);

  const [triA, setTriA] = useState(3);
  const [triB, setTriB] = useState(2);

  const formatSigned = (num) => {
    const rounded = Math.round(Number(num) * 100) / 100;
    const absStr = Math.abs(rounded).toLocaleString(isEn ? 'en-US' : 'el-GR');
    if (rounded < 0) return `−${absStr}`;
    return absStr;
  };

  const handleStep = (setter, delta, min, max, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setter((prev) => Math.max(min, Math.min(max, prev + delta)));
  };

  // Συντεταγμένες σημείου Μ και εικόνας Μ′
  const imgX = px + shiftA;
  const imgY = py + shiftB;

  // Συντεταγμένες σημείου Μ και εικόνας Μ′ με μεγαλύτερο ύψος καμβά
    const ptSvg = useMemo(() => {
    const cx = 230;
    const cy = 140;
    const unit = 20;

    const toSvg = (x, y) => ({
        x: Number((cx + x * unit).toFixed(1)),
        y: Number((cy - y * unit).toFixed(1)),
    });

    const mStart = toSvg(px, py);
    const mEnd = toSvg(imgX, imgY);

    return { cx, cy, unit, mStart, mEnd };
    }, [px, py, imgX, imgY]);

    

    // Τρίγωνο ΑΒΓ και εικόνα Α′Β′Γ′ στο καρτεσιανό πλέγμα με μεγαλύτερο ύψος
  const triGrid = useMemo(() => {
    const cx = 230;
    const cy = 140;
    const unit = 20;

    const toSvg = (x, y) => ({
      x: Number((cx + x * unit).toFixed(1)),
      y: Number((cy - y * unit).toFixed(1)),
    });

    const baseCoords = [
      { x: -3, y: -1 },
      { x: -1, y: -1 },
      { x: -2, y: 2 },
    ];

    const shiftedCoords = baseCoords.map((p) => ({
      x: p.x + triA,
      y: p.y + triB,
    }));

    const baseSvg = baseCoords.map((p) => toSvg(p.x, p.y));
    const shiftedSvg = shiftedCoords.map((p) => toSvg(p.x, p.y));

    return {
      cx,
      cy,
      unit,
      baseSvg,
      shiftedSvg,
      basePoints: baseSvg.map((p) => `${p.x},${p.y}`).join(' '),
      shiftedPoints: shiftedSvg.map((p) => `${p.x},${p.y}`).join(' '),
    };
  }, [triA, triB]);

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/b-gymnasiou/26-metafora-kartesianes`;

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
          href="/b-gymnasiou/25-metasximatismos-ask"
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
            1. ΚΑΝΟΝΑΣ ΚΑΡΤΕΣΙΑΝΗΣ ΜΕΤΑΦΟΡΑΣ & ΕΡΓΑΣΤΗΡΙΟ 1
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

            <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-2 min-w-0">
              <span className="text-[10px] font-black uppercase tracking-wider text-sky-800 bg-sky-100 px-2 py-0.5 rounded inline-block">
                {toCleanUppercase(t.card2Badge)}
              </span>
              <h3 className="font-bold text-slate-900 text-base">{t.card2Title}</h3>
              <p className="text-slate-600 break-words [overflow-wrap:anywhere]">
                {t.card2Text}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2 min-w-0">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded inline-block">
                {toCleanUppercase(t.card3Badge)}
              </span>
              <h3 className="font-bold text-slate-900 text-base">{t.card3Title}</h3>
              <p className="text-slate-600 break-words [overflow-wrap:anywhere]">
                {t.card3Text}
              </p>
              <div className="p-2 bg-white rounded-xl border border-amber-200 font-mono text-center font-bold text-amber-950">
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <span>(x, y) → (x ＋ a, y ＋ b)</span>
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
            </div>
          </div>

          {/* ΕΡΓΑΣΤΗΡΙΟ 1: ΜΕΤΑΦΟΡΑ ΣΗΜΕΙΟΥ Μ(x, y) */}
          <div className="pt-2 space-y-5 min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
              {t.lab1Title}
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-4 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <label className="text-xs font-bold text-indigo-950 uppercase block truncate">
                      {toCleanUppercase(t.lblStartX)}
                    </label>
                    <div className="grid grid-cols-[28px_1fr_28px] items-center h-9 w-full gap-1">
                      <button
                        type="button"
                        onClick={(e) => handleStep(setPx, -1, -4, 4, e)}
                        className="w-full h-full flex items-center justify-center rounded bg-white border border-slate-300 font-bold text-xs active:scale-95"
                      >
                        －
                      </button>
                      <div className="h-full flex items-center justify-center bg-indigo-50 rounded border border-indigo-200 font-bold text-xs font-mono text-indigo-950">
                        {formatSigned(px)}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleStep(setPx, 1, -4, 4, e)}
                        className="w-full h-full flex items-center justify-center rounded bg-white border border-slate-300 font-bold text-xs active:scale-95"
                      >
                        ＋
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <label className="text-xs font-bold text-indigo-950 uppercase block truncate">
                      {toCleanUppercase(t.lblStartY)}
                    </label>
                    <div className="grid grid-cols-[28px_1fr_28px] items-center h-9 w-full gap-1">
                      <button
                        type="button"
                        onClick={(e) => handleStep(setPy, -1, -3, 3, e)}
                        className="w-full h-full flex items-center justify-center rounded bg-white border border-slate-300 font-bold text-xs active:scale-95"
                      >
                        －
                      </button>
                      <div className="h-full flex items-center justify-center bg-indigo-50 rounded border border-indigo-200 font-bold text-xs font-mono text-indigo-950">
                        {formatSigned(py)}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleStep(setPy, 1, -3, 3, e)}
                        className="w-full h-full flex items-center justify-center rounded bg-white border border-slate-300 font-bold text-xs active:scale-95"
                      >
                        ＋
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <label className="text-xs font-bold text-amber-900 uppercase block truncate">
                      {toCleanUppercase(t.lblShiftA)}
                    </label>
                    <div className="grid grid-cols-[28px_1fr_28px] items-center h-9 w-full gap-1">
                      <button
                        type="button"
                        onClick={(e) => handleStep(setShiftA, -1, -4, 4, e)}
                        className="w-full h-full flex items-center justify-center rounded bg-white border border-slate-300 font-bold text-xs active:scale-95"
                      >
                        －
                      </button>
                      <div className="h-full flex items-center justify-center bg-amber-50 rounded border border-amber-200 font-bold text-xs font-mono text-amber-950">
                        {formatSigned(shiftA)}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleStep(setShiftA, 1, -4, 4, e)}
                        className="w-full h-full flex items-center justify-center rounded bg-white border border-slate-300 font-bold text-xs active:scale-95"
                      >
                        ＋
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <label className="text-xs font-bold text-amber-900 uppercase block truncate">
                      {toCleanUppercase(t.lblShiftB)}
                    </label>
                    <div className="grid grid-cols-[28px_1fr_28px] items-center h-9 w-full gap-1">
                      <button
                        type="button"
                        onClick={(e) => handleStep(setShiftB, -1, -3, 3, e)}
                        className="w-full h-full flex items-center justify-center rounded bg-white border border-slate-300 font-bold text-xs active:scale-95"
                      >
                        －
                      </button>
                      <div className="h-full flex items-center justify-center bg-amber-50 rounded border border-amber-200 font-bold text-xs font-mono text-amber-950">
                        {formatSigned(shiftB)}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleStep(setShiftB, 1, -3, 3, e)}
                        className="w-full h-full flex items-center justify-center rounded bg-white border border-slate-300 font-bold text-xs active:scale-95"
                      >
                        ＋
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-white rounded-xl border border-slate-200 text-xs sm:text-sm font-mono space-y-2 text-slate-700 min-w-0 max-w-full overflow-hidden">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                    <span className="min-w-0">{t.lab1RuleLead}</span>
                    <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>{`(${formatSigned(px)}, ${formatSigned(py)}) → (${formatSigned(imgX)}, ${formatSigned(imgY)})`}</span>
                    </strong>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full text-emerald-700 font-bold break-words [overflow-wrap:anywhere]">
                    <span className="min-w-0">{t.lab1ResultLead}</span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>{`Μ′(${formatSigned(imgX)}, ${formatSigned(imgY)})`}</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-slate-900 text-white space-y-4 shadow-md font-mono min-w-0 overflow-hidden">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs uppercase tracking-wider text-indigo-300 font-bold font-sans">
                    {toCleanUppercase(t.lab1VisualHeader)}
                  </span>
                  <div className="flex items-center gap-2 flex-wrap font-sans text-xs font-black">
                    <span className="px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30 inline-flex items-center gap-1 whitespace-nowrap">
                      <span>{toCleanUppercase(t.badgeStartPt)}</span>
                      <span>{`(${formatSigned(px)}, ${formatSigned(py)})`}</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 inline-flex items-center gap-1 whitespace-nowrap">
                      <span>{toCleanUppercase(t.badgeImagePt)}</span>
                      <span>{`(${formatSigned(imgX)}, ${formatSigned(imgY)})`}</span>
                    </span>
                  </div>
                </div>

                <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-2 sm:p-3 flex justify-center">
                <svg
                    viewBox="0 0 460 280"
                    role="img"
                    aria-label={t.svgLab1Aria}
                    className="w-full max-w-[440px] h-auto max-h-[300px] mx-auto block select-none"
                >
                    {/* Άξονες x και y */}
                    <line x1="20" y1={ptSvg.cy} x2="440" y2={ptSvg.cy} stroke="#475569" strokeWidth="1.6" />
                    <line x1={ptSvg.cx} y1="14" x2={ptSvg.cx} y2="266" stroke="#475569" strokeWidth="1.6" />
                    <text x="430" y={ptSvg.cy - 7} fill="#94a3b8" fontSize="12" fontWeight="bold">x</text>
                    <text x={ptSvg.cx + 8} y="25" fill="#94a3b8" fontSize="12" fontWeight="bold">y</text>

                    {/* Διαδρομή μεταφοράς */}
                    <line
                    x1={ptSvg.mStart.x}
                    y1={ptSvg.mStart.y}
                    x2={ptSvg.mEnd.x}
                    y2={ptSvg.mEnd.y}
                    stroke="#f59e0b"
                    strokeWidth="2.4"
                    strokeDasharray="4 3"
                    />

                    {/* Αρχικό σημείο Μ */}
                    <circle cx={ptSvg.mStart.x} cy={ptSvg.mStart.y} r="5.5" fill="#38bdf8" />
                    <text
                    x={ptSvg.mStart.x}
                    y={ptSvg.mStart.y - 10}
                    fill="#7dd3fc"
                    fontSize="12"
                    fontWeight="bold"
                    textAnchor="middle"
                    >
                    {`M(${formatSigned(px)}, ${formatSigned(py)})`}
                    </text>

                    {/* Εικόνα Μ′ */}
                    <circle cx={ptSvg.mEnd.x} cy={ptSvg.mEnd.y} r="5.5" fill="#34d399" />
                    <text
                    x={ptSvg.mEnd.x}
                    y={ptSvg.mEnd.y < 36 ? ptSvg.mEnd.y + 18 : ptSvg.mEnd.y - 10}
                    fill="#6ee7b7"
                    fontSize="12"
                    fontWeight="bold"
                    textAnchor="middle"
                    >
                    {`M′(${formatSigned(imgX)}, ${formatSigned(imgY)})`}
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
            2. ΜΕΤΑΦΟΡΑ ΤΡΙΓΩΝΟΥ ΣΤΟ ΠΛΕΓΜΑ, ΠΙΝΑΚΑΣ & ΕΡΓΑΣΤΗΡΙΟ 2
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

            <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2 min-w-0">
              <h3 className="font-bold text-slate-900 text-base">{t.prop2Title}</h3>
              <p className="text-slate-600 break-words [overflow-wrap:anywhere]">
                {t.prop2Text}
              </p>
            </div>
          </div>

          {/* Πίνακας Συντεταγμένων (w-full table-fixed) */}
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
                          cIdx === 3 ? 'font-bold text-emerald-700' : ''
                        } ${cIdx === 0 ? 'font-bold text-slate-900' : ''}`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ΕΡΓΑΣΤΗΡΙΟ 2: ΜΕΤΑΦΟΡΑ ΤΡΙΓΩΝΟΥ */}
          <div className="pt-2 space-y-5 min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
              {t.lab2Title}
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-3 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setTriA(3);
                    setTriB(2);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs transition-all active:scale-95"
                >
                  {toCleanUppercase(t.btnPreset1)}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTriA(-2);
                    setTriB(2);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-black text-xs transition-all active:scale-95"
                >
                  {toCleanUppercase(t.btnPreset2)}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTriA(2);
                    setTriB(-2);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-black text-xs transition-all active:scale-95"
                >
                  {toCleanUppercase(t.btnPreset3)}
                </button>
              </div>

              <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-slate-900 text-white space-y-4 shadow-md font-mono min-w-0 overflow-hidden">
                <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-2 sm:p-3 flex justify-center">
                <svg
                    viewBox="0 0 460 280"
                    role="img"
                    aria-label={t.svgLab2Aria}
                    className="w-full max-w-[440px] h-auto max-h-[300px] mx-auto block select-none"
                >
                    <line x1="20" y1={triGrid.cy} x2="440" y2={triGrid.cy} stroke="#475569" strokeWidth="1.6" />
                    <line x1={triGrid.cx} y1="14" x2={triGrid.cx} y2="266" stroke="#475569" strokeWidth="1.6" />
                    <text x="430" y={triGrid.cy - 7} fill="#94a3b8" fontSize="12" fontWeight="bold">x</text>
                    <text x={triGrid.cx + 8} y="25" fill="#94a3b8" fontSize="12" fontWeight="bold">y</text>

                    <polygon
                    points={triGrid.basePoints}
                    fill="#1e1b4b"
                    fillOpacity="0.65"
                    stroke="#38bdf8"
                    strokeWidth="2.5"
                    />
                    <polygon
                    points={triGrid.shiftedPoints}
                    fill="#064e3b"
                    fillOpacity="0.6"
                    stroke="#34d399"
                    strokeWidth="2.5"
                    />
                    <line
                    x1={triGrid.baseSvg[2].x}
                    y1={triGrid.baseSvg[2].y}
                    x2={triGrid.shiftedSvg[2].x}
                    y2={triGrid.shiftedSvg[2].y}
                    stroke="#f59e0b"
                    strokeWidth="2.2"
                    strokeDasharray="4 3"
                    />
                </svg>
                </div>

                <div className="p-3.5 bg-white/10 rounded-xl border border-white/10 text-xs sm:text-sm font-sans text-slate-200 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {`${t.lab2InfoLead} (${formatSigned(triA)}, ${formatSigned(triB)}), ${t.lab2InfoBody}`}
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
                  <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>＝ 3</span>
                  </strong>
                </div>
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob1Step2Lead}</span>
                  <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>＝ 1</span>
                  </strong>
                </div>
                <div className="text-emerald-700 font-bold flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob1Step3Lead}</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>Μ′(3, 1).</span>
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
                    <span>＝ 5</span>
                  </strong>
                </div>
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob2Step2Lead}</span>
                  <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>＝ −3</span>
                  </strong>
                </div>
                <div className="text-emerald-700 font-bold flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob2Step3Lead}</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>(a, b) ＝ (5, −3).</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}