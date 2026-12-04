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
// ΟΝΟΜΑΤΑ ΚΑΝΟΝΙΚΩΝ ν-ΓΩΝΩΝ (3 έως 12 πλευρές + γενικό ν-γωνο)
// ============================================================================
const POLYGON_NAMES = {
  el: {
    3: 'Ισόπλευρο Τρίγωνο',
    4: 'Τετράγωνο',
    5: 'Κανονικό Πεντάγωνο',
    6: 'Κανονικό Εξάγωνο',
    7: 'Κανονικό Επτάγωνο',
    8: 'Κανονικό Οκτάγωνο',
    9: 'Κανονικό Εννεάγωνο',
    10: 'Κανονικό Δεκάγωνο',
    11: 'Κανονικό Ενδεκάγωνο',
    12: 'Κανονικό Δωδεκάγωνο',
  },
  en: {
    3: 'Equilateral Triangle',
    4: 'Square',
    5: 'Regular Pentagon',
    6: 'Regular Hexagon',
    7: 'Regular Heptagon',
    8: 'Regular Octagon',
    9: 'Regular Nonagon',
    10: 'Regular Decagon',
    11: 'Regular Hendecagon',
    12: 'Regular Dodecagon',
  },
};

function formatAngleValue(deg, isEn) {
  const rounded = Math.round(deg * 100) / 100;
  return Number(rounded).toLocaleString(isEn ? 'en-US' : 'el-GR', {
    maximumFractionDigits: 2,
  });
}

// ============================================================================
// ΣΥΓΚΕΝΤΡΩΤΙΚΟ ΑΝΤΙΚΕΙΜΕΝΟ I18N (el / en)
// ============================================================================
const I18N = {
  el: {
    pageTitle: "Κανονικά Πολύγωνα: Κεντρική Γωνία, Εσωτερική Γωνία & Περιγεγραμμένος Κύκλος | Β' Γυμνασίου",
    pageDesc:
      'Κανονικό πολύγωνο, πολύγωνο εγγεγραμμένο σε κύκλο, περιγεγραμμένος κύκλος πολυγώνου, κεντρική γωνία (360°/ν), εσωτερική γωνία και σχέση τους στη Β Γυμνασίου.',
    navGrade: "Β' Γυμνασίου",
    exercisesBtn: 'ΑΣΚΗΣΕΙΣ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Κανονικά Πολύγωνα',
    bannerBadge: "ΚΕΦΑΛΑΙΟ 02 • Β' ΓΥΜΝΑΣΙΟΥ • ΘΕΩΡΙΑ & ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ",
    bannerTitle: 'Κανονικά Πολύγωνα, Κεντρική Γωνία, Εσωτερική Γωνία & Περιγεγραμμένος Κύκλος',
    bannerSubtitle:
      'Εξερευνούμε διαδραστικά τα κανονικά πολύγωνα, την εγγραφή τους σε κύκλο, τον περιγεγραμμένο κύκλο, την κεντρική γωνία, την εσωτερική γωνία και τη σχέση ανάμεσα σε κεντρική και εσωτερική γωνία.',

    // Ενότητα 1
    sec1Title: 'Κανονικό Πολύγωνο, Εγγεγραμμένο σε Κύκλο & Περιγεγραμμένος Κύκλος',
    card1Badge: '1. ΚΑΝΟΝΙΚΟ ΠΟΛΥΓΩΝΟ',
    card1Title: 'Ίσες Πλευρές & Ίσες Γωνίες',
    card1Text:
      'Κανονικό πολύγωνο ονομάζεται ένα κυρτό πολύγωνο που έχει όλες τις πλευρές του ίσες μεταξύ τους και όλες τις εσωτερικές γωνίες του ίσες μεταξύ τους.',
    card2Badge: '2. ΕΓΓΕΓΡΑΜΜΕΝΟ & ΠΕΡΙΓΕΓΡΑΜΜΕΝΟΣ ΚΥΚΛΟΣ',
    card2Title: 'Κορυφές πάνω στον Κύκλο',
    card2Text:
      'Κάθε κανονικό πολύγωνο είναι εγγεγραμμένο σε έναν κύκλο (όλες οι κορυφές του ανήκουν στον κύκλο). Ο κύκλος αυτός λέγεται περιγεγραμμένος κύκλος του πολυγώνου.',
    card3Badge: '3. ΚΕΝΤΡΙΚΗ ΓΩΝΙΑ (ω)',
    card3Title: 'Κορυφή στο Κέντρο του Κύκλου',
    card3Text:
      'Κεντρική γωνία ενός κανονικού ν-γώνου είναι η γωνία με κορυφή το κέντρο Ο του περιγεγραμμένου κύκλου και πλευρές δύο διαδοχικές ακτίνες (π.χ. ΟΑ και ΟΒ).',
    card4Badge: '4. ΕΣΩΤΕΡΙΚΗ ΓΩΝΙΑ (ε)',
    card4Title: 'Γωνία Ανάμεσα σε Δύο Διαδοχικές Πλευρές',
    card4Text:
      'Εσωτερική γωνία του κανονικού ν-γώνου σχηματίζεται από δύο διαδοχικές πλευρές του. Κάθε εσωτερική γωνία είναι παραπληρωματική της κεντρικής γωνίας:',

    lab1Title:
      '🛠️ Εργαστήριο 1: Μεταβολή Πλήθους Πλευρών (ν) & Υπολογισμός Κεντρικής και Εσωτερικής Γωνίας',
    lblSidesCount: 'ΠΛΗΘΟΣ ΠΛΕΥΡΩΝ (ν)',
    lblShowCentral: 'ΚΕΝΤΡΙΚΗ ΓΩΝΙΑ (ω)',
    lblShowInterior: 'ΕΣΩΤΕΡΙΚΗ ΓΩΝΙΑ (ε)',
    btnShow: 'ΟΡΑΤΗ',
    btnHide: 'ΚΡΥΦΗ',
    lab1VisualHeader: 'ΠΕΡΙΓΕΓΡΑΜΜΕΝΟΣ ΚΥΚΛΟΣ ΜΕ ΚΕΝΤΡΟ Ο',
    svgLab1Aria: 'Διαδραστικό διάγραμμα κανονικού πολυγώνου εγγεγραμμένου σε κύκλο με κεντρική και εσωτερική γωνία',
    badgeCentral: 'ΚΕΝΤΡΙΚΗ:',
    badgeInterior: 'ΕΣΩΤΕΡΙΚΗ:',
    lab1CentralFormulaLead: 'Κεντρική γωνία:',
    lab1InteriorFormulaLead: 'Εσωτερική γωνία:',
    lab1SumFormulaLead: 'Άθροισμα εσωτερικής & κεντρικής:',
    lab1Note:
      'Καθώς αυξάνεται το ν (έως 50), το κανονικό ν-γωνο πλησιάζει όλο και περισσότερο τον περιγεγραμμένο κύκλο, ενώ η κεντρική γωνία μικραίνει και η εσωτερική γωνία πλησιάζει τις 180°.',

    // Ενότητα 2
    sec2Title: 'Η Σχέση Κεντρικής και Εσωτερικής Γωνίας σε Κάθε Κανονικό ν-Γωνο',
    prop1Title: 'Γιατί ε ＋ ω ＝ 180°;',
    prop1Text:
      'Στο ισοσκελές τρίγωνο ΟΑΒ οι γωνίες στη βάση ΑΒ είναι ίσες μεταξύ τους, καθεμία ίση με το μισό της εσωτερικής γωνίας του πολυγώνου (ε / 2). Επειδή το άθροισμα των γωνιών του τριγώνου ΟΑΒ είναι 180°, έχουμε ω ＋ 2 · (ε / 2) ＝ 180°, δηλαδή ε ＋ ω ＝ 180°.',
    prop2Title: 'Άθροισμα Όλων των Εσωτερικών Γωνιών',
    prop2Text:
      'Επειδή κάθε μία από τις ν εσωτερικές γωνίες ισούται με 180° － (360° / ν), το άθροισμα όλων των ν εσωτερικών γωνιών ενός κανονικού ν-γώνου είναι (ν － 2) · 180°.',

    tableHeaders: [
      'ΠΛΗΘΟΣ ΠΛΕΥΡΩΝ (ν)',
      'ΟΝΟΜΑΣΙΑ',
      'ΚΕΝΤΡΙΚΗ ΓΩΝΙΑ (ω)',
      'ΕΣΩΤΕΡΙΚΗ ΓΩΝΙΑ (ε)',
    ],
    tableRows: [
      ['3', 'Ισόπλευρο Τρίγωνο', '120°', '60°'],
      ['4', 'Τετράγωνο', '90°', '90°'],
      ['5', 'Κανονικό Πεντάγωνο', '72°', '108°'],
      ['6', 'Κανονικό Εξάγωνο', '60°', '120°'],
      ['8', 'Κανονικό Οκτάγωνο', '45°', '135°'],
      ['10', 'Κανονικό Δεκάγωνο', '36°', '144°'],
    ],

    lab2Title:
      '🛠️ Εργαστήριο 2: Σύγκριση Κεντρικής & Εσωτερικής Γωνίας σε Τρίγωνο ΟΑΒ',
    btnPresetTriangle: 'ν ＝ 3 (ΤΡΙΓΩΝΟ)',
    btnPresetSquare: 'ν ＝ 4 (ΤΕΤΡΑΓΩΝΟ)',
    btnPresetHexagon: 'ν ＝ 6 (ΕΞΑΓΩΝΟ)',
    svgLab2Aria: 'Διαδραστικό σχήμα ισοσκελούς τριγώνου ΟΑΒ μέσα στον περιγεγραμμένο κύκλο',
    lab2InfoLead: 'Στη θέση ν ＝',
    lab2InfoBody:
      'το τρίγωνο ΟΑΒ έχει πλευρές ακτίνες ΟΑ, ΟΒ και πλευρά του πολυγώνου ΑΒ, με κεντρική γωνία και εσωτερική γωνία που συμπληρώνουν η μία την άλλη στις 180°.',

    // Ενότητα 3
    sec3Title: 'Παραδείγματα με Προβλήματα',
    prob1Badge: 'ΠΡΟΒΛΗΜΑ 1 • ΚΕΝΤΡΙΚΗ & ΕΣΩΤΕΡΙΚΗ ΓΩΝΙΑ ΚΑΝΟΝΙΚΟΥ ΟΚΤΑΓΩΝΟΥ',
    prob1Title: 'Υπολογισμός Κεντρικής και Εσωτερικής Γωνίας σε Κανονικό Οκτάγωνο',
    prob1Desc:
      'Σε ένα κανονικό οκτάγωνο (ν ＝ 8) εγγεγραμμένο σε κύκλο με κέντρο Ο, να υπολογίσετε το μέτρο της κεντρικής γωνίας ω και το μέτρο της εσωτερικής γωνίας ε.',
    solTitle: 'Αναλυτική Λύση:',
    prob1Step1Lead: '1. Κεντρική γωνία (ν ＝ 8): ω ＝',
    prob1Step2Lead: '2. Εσωτερική γωνία: Επειδή ε ＋ ω ＝ 180°, έχουμε ε ＝ 180° － 45°',

    prob2Badge: 'ΠΡΟΒΛΗΜΑ 2 • ΕΥΡΕΣΗ ΠΛΗΘΟΥΣ ΠΛΕΥΡΩΝ ΑΠΟ ΕΣΩΤΕΡΙΚΗ ΓΩΝΙΑ',
    prob2Title: 'Πόσες Πλευρές Έχει Ένα Κανονικό Πολύγωνο με Εσωτερική Γωνία 144°;',
    prob2Desc:
      'Ένα κανονικό πολύγωνο έχει κάθε εσωτερική του γωνία ίση με 144°. Να βρείτε το μέτρο της κεντρικής γωνίας του και το πλήθος ν των πλευρών του.',
    prob2Step1Lead: '1. Κεντρική γωνία: ω ＝ 180° － 144°',
    prob2Step2Lead: '2. Πλήθος πλευρών ν: Επειδή ω ＝ 360° / ν, έχουμε ν ＝',
  },
  en: {
    pageTitle: 'Regular Polygons: Central Angle, Interior Angle & Circumscribed Circle | Grade 8',
    pageDesc:
      'Regular polygon, inscribed polygon in a circle, circumscribed circle, central angle (360°/n), interior angle, and their relationship for Grade 8.',
    navGrade: 'Grade 8',
    exercisesBtn: 'EXERCISES',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Regular Polygons',
    bannerBadge: 'CHAPTER 02 • 8TH GRADE • THEORY & INTERACTIVE LAB',
    bannerTitle: 'Regular Polygons, Central Angle, Interior Angle & Circumscribed Circle',
    bannerSubtitle:
      'Explore interactively regular polygons, inscribing them in a circle, the circumscribed circle, central angle, interior angle, and the relationship between central and interior angles.',

    // Section 1
    sec1Title: 'Regular Polygon, Inscribed in a Circle & Circumscribed Circle',
    card1Badge: '1. REGULAR POLYGON',
    card1Title: 'Equal Sides & Equal Angles',
    card1Text:
      'A regular polygon is a convex polygon whose sides are all equal in length and whose interior angles are all equal in measure.',
    card2Badge: '2. INSCRIBED & CIRCUMSCRIBED CIRCLE',
    card2Title: 'Vertices on the Circle',
    card2Text:
      'Every regular polygon is inscribed in a circle (all of its vertices lie on the circle). This circle is called the circumscribed circle of the polygon.',
    card3Badge: '3. CENTRAL ANGLE (ω)',
    card3Title: 'Vertex at the Center of the Circle',
    card3Text:
      'A central angle of a regular n-gon has its vertex at the center O of the circumscribed circle and two consecutive radii (e.g., OA and OB) as sides.',
    card4Badge: '4. INTERIOR ANGLE (ε)',
    card4Title: 'Angle Between Two Consecutive Sides',
    card4Text:
      'An interior angle of a regular n-gon is formed by two consecutive sides. Each interior angle is supplementary to the central angle:',

    lab1Title:
      '🛠️ Lab 1: Adjust Number of Sides (n) & Compute Central and Interior Angles',
    lblSidesCount: 'NUMBER OF SIDES (n)',
    lblShowCentral: 'CENTRAL ANGLE (ω)',
    lblShowInterior: 'INTERIOR ANGLE (ε)',
    btnShow: 'SHOWN',
    btnHide: 'HIDDEN',
    lab1VisualHeader: 'CIRCUMSCRIBED CIRCLE CENTERED AT O',
    svgLab1Aria: 'Interactive diagram of a regular polygon inscribed in a circle with central and interior angles',
    badgeCentral: 'CENTRAL:',
    badgeInterior: 'INTERIOR:',
    lab1CentralFormulaLead: 'Central angle:',
    lab1InteriorFormulaLead: 'Interior angle:',
    lab1SumFormulaLead: 'Sum of interior & central:',
    lab1Note:
      'As n increases (up to 50), the regular n-gon closely approximates the circumscribed circle, while the central angle decreases and the interior angle approaches 180°.',

    // Section 2
    sec2Title: 'Relationship Between Central and Interior Angles in a Regular n-Gon',
    prop1Title: 'Why ε ＋ ω ＝ 180°?',
    prop1Text:
      'In isosceles triangle OAB, the base angles along side AB are equal, each equal to half of an interior angle (ε / 2). Since the angle sum of triangle OAB is 180°, we have ω ＋ 2 · (ε / 2) ＝ 180°, so ε ＋ ω ＝ 180°.',
    prop2Title: 'Sum of All Interior Angles',
    prop2Text:
      'Because each of the n interior angles equals 180° － (360° / n), the sum of all n interior angles of a regular n-gon is (n － 2) · 180°.',

    tableHeaders: [
      'NUMBER OF SIDES (n)',
      'POLYGON NAME',
      'CENTRAL ANGLE (ω)',
      'INTERIOR ANGLE (ε)',
    ],
    tableRows: [
      ['3', 'Equilateral Triangle', '120°', '60°'],
      ['4', 'Square', '90°', '90°'],
      ['5', 'Regular Pentagon', '72°', '108°'],
      ['6', 'Regular Hexagon', '60°', '120°'],
      ['8', 'Regular Octagon', '45°', '135°'],
      ['10', 'Regular Decagon', '36°', '144°'],
    ],

    lab2Title:
      '🛠️ Lab 2: Comparing Central & Interior Angles in Triangle OAB',
    btnPresetTriangle: 'n ＝ 3 (TRIANGLE)',
    btnPresetSquare: 'n ＝ 4 (SQUARE)',
    btnPresetHexagon: 'n ＝ 6 (HEXAGON)',
    svgLab2Aria: 'Interactive diagram of isosceles triangle OAB inside the circumscribed circle',
    lab2InfoLead: 'For n ＝',
    lab2InfoBody:
      'triangle OAB has sides formed by radii OA, OB and polygon side AB, with central and interior angles that are supplementary (sum to 180°).',

    // Section 3
    sec3Title: 'Worked Problem Examples',
    prob1Badge: 'PROBLEM 1 • CENTRAL & INTERIOR ANGLE OF A REGULAR OCTAGON',
    prob1Title: 'Finding Central and Interior Angles in a Regular Octagon',
    prob1Desc:
      'In a regular octagon (n ＝ 8) inscribed in a circle centered at O, find the measure of central angle ω and the measure of interior angle ε.',
    solTitle: 'Step-by-Step Solution:',
    prob1Step1Lead: '1. Central angle (n ＝ 8): ω ＝',
    prob1Step2Lead: '2. Interior angle: Since ε ＋ ω ＝ 180°, we get ε ＝ 180° － 45°',

    prob2Badge: 'PROBLEM 2 • FINDING NUMBER OF SIDES FROM INTERIOR ANGLE',
    prob2Title: 'How Many Sides Does a Regular Polygon Have if Each Interior Angle is 144°?',
    prob2Desc:
      'A regular polygon has each interior angle equal to 144°. Find the measure of its central angle and the number of sides n.',
    prob2Step1Lead: '1. Central angle: ω ＝ 180° － 144°',
    prob2Step2Lead: '2. Number of sides n: Since ω ＝ 360° / n, we get n ＝',
  },
};

export default function KanonikaPoligonaTheoria() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale] || I18N.el;

  const [sides, setSides] = useState(6);
  const [showCentral, setShowCentral] = useState(true);
  const [showInterior, setShowInterior] = useState(true);
  const [lab2Sides, setLab2Sides] = useState(6);

  const centralDeg = useMemo(() => 360 / sides, [sides]);
  const interiorDeg = useMemo(() => 180 - centralDeg, [centralDeg]);

  const lab2CentralDeg = useMemo(() => 360 / lab2Sides, [lab2Sides]);
  const lab2InteriorDeg = useMemo(() => 180 - lab2CentralDeg, [lab2CentralDeg]);

  const formatNumber = (num) => {
    return Number(num).toLocaleString(isEn ? 'en-US' : 'el-GR');
  };

  const handleStepSides = (delta, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setSides((prev) => Math.max(3, Math.min(50, prev + delta)));
  };

  const polyLab1 = useMemo(() => {
    const cx = 220;
    const cy = 114;
    const r = 74;
    const pts = [];
    for (let k = 0; k < sides; k++) {
      const angleRad = ((-90 + (360 / sides) * k) * Math.PI) / 180;
      pts.push({
        x: Number((cx + r * Math.cos(angleRad)).toFixed(1)),
        y: Number((cy + r * Math.sin(angleRad)).toFixed(1)),
      });
    }
    const pointsAttr = pts.map((p) => `${p.x},${p.y}`).join(' ');
    const p0 = pts[0];
    const p1 = pts[1];
    return { cx, cy, r, pts, pointsAttr, p0, p1 };
  }, [sides]);

  const triLab2 = useMemo(() => {
    const cx = 210;
    const cy = 115;
    const r = 72;
    const halfSpan = lab2CentralDeg / 2;
    const angA = ((90 + halfSpan) * Math.PI) / 180;
    const angB = ((90 - halfSpan) * Math.PI) / 180;
    const ptA = {
      x: Number((cx + r * Math.cos(angA)).toFixed(1)),
      y: Number((cy + r * Math.sin(angA)).toFixed(1)),
    };
    const ptB = {
      x: Number((cx + r * Math.cos(angB)).toFixed(1)),
      y: Number((cy + r * Math.sin(angB)).toFixed(1)),
    };
    return { cx, cy, r, ptA, ptB };
  }, [lab2CentralDeg]);

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/b-gymnasiou/21-kanonika-poligona`;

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

  const currentPolygonName =
    (POLYGON_NAMES[locale] && POLYGON_NAMES[locale][sides]) ||
    (isEn ? `Regular ${sides}-gon` : `Κανονικό ${sides}-γωνο`);

  const centralDisplay = formatAngleValue(centralDeg, isEn);
  const interiorDisplay = formatAngleValue(interiorDeg, isEn);

  return (
    <Layout
      title={t.pageTitle}
      description={t.pageDesc}
      backUrl="/b-gymnasiou"
      backText={t.navGrade}
      showAds={true}
      actionButton={
        <Link
          href="/b-gymnasiou/21-kanonika-poligona-ask"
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
            1. ΚΑΝΟΝΙΚΟ ΠΟΛΥΓΩΝΟ, ΠΕΡΙΓΕΓΡΑΜΜΕΝΟΣ ΚΥΚΛΟΣ & ΕΡΓΑΣΤΗΡΙΟ 1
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

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 min-w-0">
              <span className="text-[10px] font-black uppercase tracking-wider text-sky-700 bg-sky-100 px-2 py-0.5 rounded inline-block">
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
              <div className="p-2 bg-white rounded-xl border border-amber-200 font-mono text-center font-bold text-amber-950 flex items-center justify-center flex-wrap gap-1.5 min-w-0">
                <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                  <span>ω</span>
                  <span>＝</span>
                  <Frac num="360°" den={isEn ? 'n' : 'ν'} small />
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
                  <span>ε ＋ ω ＝ 180°</span>
                </span>
              </div>
            </div>
          </div>

          {/* ΕΡΓΑΣΤΗΡΙΟ 1 ΜΕ SLIDER 3 ΕΩΣ 50 */}
          <div className="pt-2 space-y-5 min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
              {t.lab1Title}
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-4 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
                <div className="space-y-2.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="polygon-sides-slider"
                      className="text-xs font-bold text-indigo-950 uppercase block"
                    >
                      {toCleanUppercase(t.lblSidesCount)}
                    </label>
                    <span className="text-[11px] font-mono font-bold text-slate-500">
                      3 – 50
                    </span>
                  </div>

                  <div className="grid grid-cols-[36px_1fr_36px] items-center h-11 w-full gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => handleStepSides(-1, e)}
                      className="w-full h-full flex items-center justify-center rounded-xl bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-sm"
                    >
                      －
                    </button>
                    <div className="h-full flex items-center justify-center px-2 bg-indigo-50 rounded-xl border border-indigo-200 font-bold text-xs sm:text-sm font-mono text-indigo-950 truncate">
                      {`${formatNumber(sides)} (${currentPolygonName})`}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleStepSides(1, e)}
                      className="w-full h-full flex items-center justify-center rounded-xl bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-sm"
                    >
                      ＋
                    </button>
                  </div>

                  <div className="pt-1 space-y-1">
                    <input
                      id="polygon-sides-slider"
                      type="range"
                      min="3"
                      max="50"
                      step="1"
                      value={sides}
                      onChange={(e) => setSides(Number(e.target.value))}
                      className="w-full accent-indigo-600 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] font-mono text-slate-500 px-0.5">
                      <span>3</span>
                      <span>15</span>
                      <span>30</span>
                      <span>50</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowCentral((prev) => !prev)}
                    className={`p-2.5 rounded-xl text-xs font-black border transition-all active:scale-95 break-words whitespace-normal ${
                      showCentral
                        ? 'bg-amber-500/20 text-amber-950 border-amber-400'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    <div>{toCleanUppercase(t.lblShowCentral)}</div>
                    <div className="text-[10px] mt-0.5">
                      {toCleanUppercase(showCentral ? t.btnShow : t.btnHide)}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowInterior((prev) => !prev)}
                    className={`p-2.5 rounded-xl text-xs font-black border transition-all active:scale-95 break-words whitespace-normal ${
                      showInterior
                        ? 'bg-sky-500/20 text-sky-950 border-sky-400'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    <div>{toCleanUppercase(t.lblShowInterior)}</div>
                    <div className="text-[10px] mt-0.5">
                      {toCleanUppercase(showInterior ? t.btnShow : t.btnHide)}
                    </div>
                  </button>
                </div>

                <div className="p-3.5 bg-white rounded-xl border border-slate-200 text-xs sm:text-sm font-mono space-y-2 text-slate-700 min-w-0 max-w-full overflow-hidden">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                    <span className="min-w-0">{t.lab1CentralFormulaLead}</span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>ω ＝</span>
                      <Frac num="360°" den={formatNumber(sides)} small />
                    </span>
                    <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>{`＝ ${centralDisplay}°`}</span>
                    </strong>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                    <span className="min-w-0">{t.lab1InteriorFormulaLead}</span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>{`ε ＝ 180° － ${centralDisplay}°`}</span>
                    </span>
                    <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>{`＝ ${interiorDisplay}°`}</span>
                    </strong>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full text-emerald-700 font-bold break-words [overflow-wrap:anywhere]">
                    <span className="min-w-0">{t.lab1SumFormulaLead}</span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>{`${interiorDisplay}° ＋ ${centralDisplay}°`}</span>
                      <span>＝ 180°.</span>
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
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 inline-flex items-center gap-1 whitespace-nowrap">
                      <span>{toCleanUppercase(t.badgeCentral)}</span>
                      <span>{`${centralDisplay}°`}</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30 inline-flex items-center gap-1 whitespace-nowrap">
                      <span>{toCleanUppercase(t.badgeInterior)}</span>
                      <span>{`${interiorDisplay}°`}</span>
                    </span>
                  </div>
                </div>

                <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-2 sm:p-3 flex justify-center">
                  <svg
                    viewBox="0 0 460 226"
                    role="img"
                    aria-label={t.svgLab1Aria}
                    className="w-full max-w-[440px] h-auto max-h-[240px] mx-auto block select-none"
                  >
                    <circle
                      cx={polyLab1.cx}
                      cy={polyLab1.cy}
                      r={polyLab1.r}
                      fill="#0f172a"
                      stroke="#475569"
                      strokeWidth="2.2"
                      strokeDasharray="5 4"
                    />

                    <polygon
                      points={polyLab1.pointsAttr}
                      fill="#1e1b4b"
                      fillOpacity="0.65"
                      stroke="#38bdf8"
                      strokeWidth={sides > 24 ? '2' : '2.8'}
                    />

                    {showCentral && sides <= 30 && (
                      <g>
                        <line
                          x1={polyLab1.cx}
                          y1={polyLab1.cy}
                          x2={polyLab1.p0.x}
                          y2={polyLab1.p0.y}
                          stroke="#f59e0b"
                          strokeWidth="2.2"
                        />
                        <line
                          x1={polyLab1.cx}
                          y1={polyLab1.cy}
                          x2={polyLab1.p1.x}
                          y2={polyLab1.p1.y}
                          stroke="#f59e0b"
                          strokeWidth="2.2"
                        />
                        <text
                          x={polyLab1.cx + 12}
                          y={polyLab1.cy - 6}
                          fill="#fde68a"
                          fontSize="12"
                          fontWeight="bold"
                        >
                          {`ω = ${centralDisplay}°`}
                        </text>
                      </g>
                    )}

                    {showInterior && sides <= 24 && (
                      <g>
                        <circle
                          cx={polyLab1.p0.x}
                          cy={polyLab1.p0.y}
                          r="6"
                          fill="none"
                          stroke="#34d399"
                          strokeWidth="2.4"
                        />
                        <text
                          x={polyLab1.p0.x + 10}
                          y={polyLab1.p0.y - 4}
                          fill="#6ee7b7"
                          fontSize="12"
                          fontWeight="bold"
                        >
                          {`ε = ${interiorDisplay}°`}
                        </text>
                      </g>
                    )}

                    <circle cx={polyLab1.cx} cy={polyLab1.cy} r="4" fill="#f59e0b" />
                    <text
                      x={polyLab1.cx - 12}
                      y={polyLab1.cy + 14}
                      fill="#fde68a"
                      fontSize="12"
                      fontWeight="bold"
                    >
                      O
                    </text>

                    <text x="230" y="214" fill="#cbd5e1" fontSize="12" fontWeight="bold" textAnchor="middle">
                      {`${currentPolygonName} • ν = ${formatNumber(sides)}`}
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
            2. ΣΧΕΣΗ ΚΕΝΤΡΙΚΗΣ & ΕΣΩΤΕΡΙΚΗΣ ΓΩΝΙΑΣ, ΠΙΝΑΚΑΣ & ΕΡΓΑΣΤΗΡΙΟ 2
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
                          cIdx === 1 ? 'font-sans font-bold text-slate-900' : ''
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
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
                {[
                  { n: 3, label: t.btnPresetTriangle },
                  { n: 4, label: t.btnPresetSquare },
                  { n: 6, label: t.btnPresetHexagon },
                ].map((item) => (
                  <button
                    key={item.n}
                    type="button"
                    onClick={() => setLab2Sides(item.n)}
                    className={`py-2.5 px-3 rounded-xl font-black text-xs border transition-all active:scale-95 break-words whitespace-normal leading-snug ${
                      lab2Sides === item.n
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {toCleanUppercase(item.label)}
                  </button>
                ))}
              </div>

              <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-slate-900 text-white space-y-4 shadow-md font-mono min-w-0 overflow-hidden">
                <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-2 sm:p-3 flex justify-center">
                  <svg
                    viewBox="0 0 420 205"
                    role="img"
                    aria-label={t.svgLab2Aria}
                    className="w-full max-w-[400px] h-auto max-h-[215px] mx-auto block select-none"
                  >
                    <circle
                      cx={triLab2.cx}
                      cy={triLab2.cy}
                      r={triLab2.r}
                      fill="#0f172a"
                      stroke="#475569"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                    />

                    <polygon
                      points={`${triLab2.cx},${triLab2.cy} ${triLab2.ptA.x},${triLab2.ptA.y} ${triLab2.ptB.x},${triLab2.ptB.y}`}
                      fill="#1e1b4b"
                      fillOpacity="0.7"
                      stroke="#f59e0b"
                      strokeWidth="2.5"
                    />

                    <line
                      x1={triLab2.ptA.x}
                      y1={triLab2.ptA.y}
                      x2={triLab2.ptB.x}
                      y2={triLab2.ptB.y}
                      stroke="#38bdf8"
                      strokeWidth="3.5"
                    />

                    <circle cx={triLab2.cx} cy={triLab2.cy} r="4.5" fill="#f59e0b" />
                    <text x={triLab2.cx} y={triLab2.cy - 10} fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">
                      {`O (ω = ${formatNumber(lab2CentralDeg)}°)`}
                    </text>

                    <circle cx={triLab2.ptA.x} cy={triLab2.ptA.y} r="5" fill="#ffffff" />
                    <text x={triLab2.ptA.x - 12} y={triLab2.ptA.y + 14} fill="#ffffff" fontSize="12" fontWeight="bold">
                      {isEn ? 'A' : 'Α'}
                    </text>

                    <circle cx={triLab2.ptB.x} cy={triLab2.ptB.y} r="5" fill="#ffffff" />
                    <text x={triLab2.ptB.x + 10} y={triLab2.ptB.y + 14} fill="#ffffff" fontSize="12" fontWeight="bold">
                      B
                    </text>

                    <text x="210" y="196" fill="#cbd5e1" fontSize="12" fontWeight="bold" textAnchor="middle">
                      {`${isEn ? 'Central' : 'Κεντρική'}: ${formatNumber(lab2CentralDeg)}° • ${isEn ? 'Interior' : 'Εσωτερική'}: ${formatNumber(lab2InteriorDeg)}°`}
                    </text>
                  </svg>
                </div>

                <div className="p-3.5 bg-white/10 rounded-xl border border-white/10 text-xs sm:text-sm font-sans text-slate-200 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {`${t.lab2InfoLead} ${formatNumber(lab2Sides)} ${t.lab2InfoBody}`}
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
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <Frac num="360°" den="8" small />
                  </span>
                  <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>＝ 45°.</span>
                  </strong>
                </div>
                <div className="text-emerald-700 font-bold flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob1Step2Lead}</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>＝ 135°.</span>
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
                    <span>＝ 36°.</span>
                  </strong>
                </div>
                <div className="text-emerald-700 font-bold flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob2Step2Lead}</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <Frac num="360°" den="36°" small />
                  </span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>＝ 10.</span>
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