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
    pageTitle: "Επίκεντρη Γωνία, Εγγεγραμμένη Γωνία & Η Σχέση Μεταξύ Τους | Β' Γυμνασίου",
    pageDesc:
      'Επίκεντρη γωνία και αντίστοιχο τόξο, εγγεγραμμένη γωνία σε κύκλο, σχέση μέτρου επίκεντρης και εγγεγραμμένης γωνίας και εγγεγραμμένη γωνία σε ημικύκλιο για τη Β Γυμνασίου.',
    navGrade: "Β' Γυμνασίου",
    exercisesBtn: 'ΑΣΚΗΣΕΙΣ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Επίκεντρη & Εγγεγραμμένη Γωνία',
    bannerBadge: "ΚΕΦΑΛΑΙΟ 01 • Β' ΓΥΜΝΑΣΙΟΥ • ΘΕΩΡΙΑ & ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ",
    bannerTitle: 'Επίκεντρη Γωνία, Εγγεγραμμένη Γωνία & Η Σχέση Μεταξύ Τους',
    bannerSubtitle:
      'Εξερευνούμε διαδραστικά τις έννοιες της επίκεντρης και της εγγεγραμμένης γωνίας στον κύκλο, τη σχέση ανάμεσα στα μέτρα τους, τις εγγεγραμμένες γωνίες στο ίδιο τόξο και την εγγεγραμμένη γωνία σε ημικύκλιο.',

    // Ενότητα 1
    sec1Title: 'Επίκεντρη Γωνία, Εγγεγραμμένη Γωνία & Αντίστοιχο Τόξο',
    card1Badge: '1. ΕΠΙΚΕΝΤΡΗ ΓΩΝΙΑ',
    card1Title: 'Κορυφή στο Κέντρο Ο',
    card1Text:
      'Γωνία που έχει κορυφή το κέντρο Ο του κύκλου και πλευρές δύο ακτίνες (π.χ. ΟΑ και ΟΒ). Το μέτρο της ισούται με το μέτρο του τόξου που ορίζει (όταν το τόξο είναι μικρότερο από ημικύκλιο).',
    card2Badge: '2. ΕΓΓΕΓΡΑΜΜΕΝΗ ΓΩΝΙΑ',
    card2Title: 'Κορυφή πάνω στον Κύκλο',
    card2Text:
      'Γωνία που έχει κορυφή ένα σημείο Μ πάνω στον κύκλο και πλευρές δύο χορδές του κύκλου (π.χ. ΜΑ και ΜΒ) που τέμνουν τον κύκλο στα άκρα του τόξου.',
    card3Badge: '3. ΒΑΣΙΚΟ ΘΕΩΡΗΜΑ',
    card3Title: 'Η Σχέση Μεταξύ Τους',
    card3Text:
      'Κάθε εγγεγραμμένη γωνία ισούται με το μισό της επίκεντρης γωνίας που βαίνει στο ίδιο τόξο:',
    card4Badge: '4. ΗΜΙΚΥΚΛΙΟ (90°)',
    card4Title: 'Ορθή Γωνία σε Διάμετρο',
    card4Text:
      'Κάθε εγγεγραμμένη γωνία που βαίνει σε ημικύκλιο (δηλαδή οι πλευρές της περνούν από τα άκρα μιας διαμέτρου) είναι ορθή (90°).',

    lab1Title:
      '🛠️ Εργαστήριο 1: Μεταβολή Επίκεντρης Γωνίας & Άμεση Σύγκριση με Εγγεγραμμένη Γωνία',
    lblCentralAngle: 'ΕΠΙΚΕΝΤΡΗ ΓΩΝΙΑ',
    lblInscribedPos: 'ΘΕΣΗ ΚΟΡΥΦΗΣ Μ',
    lab1VisualHeader: 'ΚΥΚΛΟΣ ΜΕ ΚΕΝΤΡΟ Ο • ΕΠΙΚΕΝΤΡΗ & ΕΓΓΕΓΡΑΜΜΕΝΗ',
    svgLab1Aria: 'Διαδραστικό διάγραμμα επίκεντρης γωνίας και εγγεγραμμένης γωνίας στον κύκλο',
    badgeCentral: 'ΕΠΙΚΕΝΤΡΗ:',
    badgeInscribed: 'ΕΓΓΕΓΡΑΜΜΕΝΗ:',
    svgCentralTag: 'Επίκεντρη',
    svgInscribedTag: 'Εγγεγραμμένη',
    svgArcTag: 'Τόξο ΑΒ',
    lab1FormulaLead: 'Σχέση γωνιών στο ίδιο τόξο:',
    lab1CentralRelationLead: 'Αντίστροφη σχέση:',
    lab1Note:
      'Όσο κινείται το σημείο Μ πάνω στο μεγάλο τόξο ΑΒ (χωρίς να συμπέσει με τα Α ή Β), το μέτρο της εγγεγραμμένης γωνίας παραμένει σταθερό και ίσο με το μισό της επίκεντρης γωνίας.',

    // Ενότητα 2
    sec2Title: 'Ιδιότητες Εγγεγραμμένων Γωνιών & Εγγεγραμμένη σε Ημικύκλιο',
    prop1Title: 'Εγγεγραμμένες Γωνίες στο Ίδιο Τόξο',
    prop1Text:
      'Δύο ή περισσότερες εγγεγραμμένες γωνίες που βαίνουν στο ίδιο τόξο είναι ίσες μεταξύ τους, επειδή καθεμία ισούται με το μισό της ίδιας επίκεντρης γωνίας.',
    prop2Title: 'Εγγεγραμμένη Γωνία σε Ημικύκλιο',
    prop2Text:
      'Αν το τόξο στο οποίο βαίνει μια εγγεγραμμένη γωνία είναι ημικύκλιο (επίκεντρη γωνία 180°), τότε η εγγεγραμμένη γωνία είναι πάντα 90° (ορθή), σχηματίζοντας ορθογώνιο τρίγωνο.',

    tableHeaders: [
      'ΕΝΝΟΙΑ / ΠΕΡΙΠΤΩΣΗ',
      'ΘΕΣΗ ΚΟΡΥΦΗΣ',
      'ΣΧΕΣΗ ΜΕ ΤΟ ΤΟΞΟ / ΕΠΙΚΕΝΤΡΗ',
      'ΠΡΑΚΤΙΚΗ ΣΗΜΕΙΩΣΗ',
    ],
    tableRows: [
      [
        'Επίκεντρη γωνία',
        'Στο κέντρο Ο του κύκλου',
        'Ισοδύναμη με το μέτρο του αντίστοιχου τόξου',
        'Ορίζει το τόξο πάνω στο οποίο βαίνουν και οι εγγεγραμμένες γωνίες',
      ],
      [
        'Εγγεγραμμένη γωνία',
        'Πάνω στον κύκλο',
        'Ίση με το μισό της επίκεντρης γωνίας στο ίδιο τόξο',
        'Αν η επίκεντρη είναι 84°, η εγγεγραμμένη είναι 42°',
      ],
      [
        'Εγγεγραμμένη σε ημικύκλιο',
        'Πάνω στον κύκλο (διάμετρος ΑΒ ως βάση)',
        'Μισό της ευθύγραμμης γωνίας 180°',
        'Πάντα 90°• χρήσιμη για απόδειξη ορθής γωνίας',
      ],
    ],

    lab2Title:
      '🛠️ Εργαστήριο 2: Πολλαπλές Εγγεγραμμένες Γωνίες & Λειτουργία Ημικυκλίου (180°)',
    btnStandardArc: 'ΤΥΧΑΙΟ ΤΟΞΟ',
    btnSemicircle: 'ΗΜΙΚΥΚΛΙΟ (180°)',
    btnSameArcCompare: 'ΔΥΟ ΕΓΓΕΓΡΑΜΜΕΝΕΣ (Μ₁, Μ₂)',
    svgLab2Aria: 'Διαδραστικό εργαστήριο εγγεγραμμένων γωνιών και ημικυκλίου',
    lab2InfoSemicircle:
      'Λειτουργία Ημικυκλίου: Το τόξο ΑΒ είναι ημικύκλιο (επίκεντρη γωνία 180°), οπότε η εγγεγραμμένη γωνία στο Μ είναι ακριβώς 90° (ορθή γωνία).',
    lab2InfoMulti:
      'Δύο Εγγεγραμμένες Γωνίες (Μ₁ και Μ₂): Και οι δύο βαίνουν στο ίδιο τόξο ΑΒ, άρα έχουν ακριβώς το ίδιο μέτρο (ίσο με το μισό της επίκεντρης γωνίας).',
    lab2InfoStandard:
      'Επισκόπηση Τόξου: Η επίκεντρη γωνία και η εγγεγραμμένη γωνία ορίζονται πάνω στο ίδιο τόξο ΑΒ.',

    // Ενότητα 3
    sec3Title: 'Παραδείγματα με Προβλήματα',
    prob1Badge: 'ΠΡΟΒΛΗΜΑ 1 • ΣΧΕΣΗ ΕΠΙΚΕΝΤΡΗΣ & ΕΓΓΕΓΡΑΜΜΕΝΗΣ',
    prob1Title: 'Εύρεση Επίκεντρης και Εγγεγραμμένης Γωνίας σε Κύκλο',
    prob1Desc:
      'Σε κύκλο με κέντρο Ο, η εγγεγραμμένη γωνία ΑΜΒ βαίνει στο τόξο ΑΒ και έχει μέτρο 34°. Να βρείτε το μέτρο της επίκεντρης γωνίας ΑΟΒ και το μέτρο της εγγεγραμμένης γωνίας ΑΝΒ που βαίνει στο ίδιο τόξο.',
    solTitle: 'Αναλυτική Λύση:',
    prob1Step1Lead: '1. Μέτρο επίκεντρης γωνίας ΑΟΒ: Επειδή ΑΜΒ',
    prob1Step1Mid: '· ΑΟΒ, προκύπτει ΑΟΒ',
    prob1Step2Lead: '2. Μέτρο εγγεγραμμένης γωνίας ΑΝΒ: Επειδή βαίνει στο ίδιο τόξο ΑΒ με την ΑΜΒ, ισχύει ΑΝΒ ＝ ΑΜΒ',

    prob2Badge: 'ΠΡΟΒΛΗΜΑ 2 • ΗΜΙΚΥΚΛΙΟ & ΑΛΓΕΒΡΑΙΚΗ ΕΞΙΣΩΣΗ',
    prob2Title: 'Εγγεγραμμένη Γωνία σε Ημικύκλιο και Άγνωστος x',
    prob2Desc:
      'Το ΑΒ είναι διάμετρος κύκλου με κέντρο Ο και το σημείο Γ βρίσκεται πάνω στον κύκλο. Αν η γωνία ΒΑΓ έχει μέτρο (2x ＋ 10)° και η γωνία ΑΒΓ έχει μέτρο (x ＋ 20)°, να υπολογίσετε την τιμή του x.',
    prob2Step1Lead: '1. Επειδή το ΑΒ είναι διάμετρος, η εγγεγραμμένη γωνία ΑΓΒ βαίνει σε ημικύκλιο, άρα ΑΓΒ',
    prob2Step2Lead: '2. Στο τρίγωνο ΑΒΓ το άθροισμα των γωνιών είναι 180°:',
    prob2Step2AfterEq: '➔ 3x ＋ 120°',
    prob2Step3Lead: '3. Άρα 3x ＝ 60° και x',
  },
  en: {
    pageTitle: 'Central Angle, Inscribed Angle & Their Relationship | Grade 8',
    pageDesc:
      'Central angle and intercepted arc, inscribed angle in a circle, the central-inscribed angle relationship, and angles inscribed in a semicircle for Grade 8.',
    navGrade: 'Grade 8',
    exercisesBtn: 'EXERCISES',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Central & Inscribed Angles',
    bannerBadge: 'CHAPTER 01 • 8TH GRADE • THEORY & INTERACTIVE LAB',
    bannerTitle: 'Central Angle, Inscribed Angle & Their Relationship',
    bannerSubtitle:
      'Explore interactively central and inscribed angles in a circle, the relationship between their measures, equal inscribed angles on the same arc, and an angle inscribed in a semicircle.',

    // Section 1
    sec1Title: 'Central Angle, Inscribed Angle & Intercepted Arc',
    card1Badge: '1. CENTRAL ANGLE',
    card1Title: 'Vertex at Center O',
    card1Text:
      'An angle whose vertex is the center O of a circle and whose sides are two radii (e.g., OA and OB). Its measure equals the measure of its intercepted arc (for minor arcs).',
    card2Badge: '2. INSCRIBED ANGLE',
    card2Title: 'Vertex on the Circle',
    card2Text:
      'An angle whose vertex M lies on the circle and whose sides are two chords (e.g., MA and MB) intersecting the circle at the endpoints of the arc.',
    card3Badge: '3. KEY THEOREM',
    card3Title: 'Measure Relationship',
    card3Text:
      'Every inscribed angle equals half the measure of the central angle intercepting the same arc:',
    card4Badge: '4. SEMICIRCLE (90°)',
    card4Title: 'Right Angle on a Diameter',
    card4Text:
      'Every inscribed angle intercepting a semicircle (with sides passing through the endpoints of a diameter) is a right angle (90°).',

    lab1Title:
      '🛠️ Lab 1: Adjust Central Angle & Compare Directly with Inscribed Angle',
    lblCentralAngle: 'CENTRAL ANGLE',
    lblInscribedPos: 'VERTEX M POSITION',
    lab1VisualHeader: 'CIRCLE CENTERED AT O • CENTRAL & INSCRIBED',
    svgLab1Aria: 'Interactive diagram of central angle and inscribed angle in a circle',
    badgeCentral: 'CENTRAL:',
    badgeInscribed: 'INSCRIBED:',
    svgCentralTag: 'Central',
    svgInscribedTag: 'Inscribed',
    svgArcTag: 'Arc AB',
    lab1FormulaLead: 'Same-arc angle relation:',
    lab1CentralRelationLead: 'Inverse relation:',
    lab1Note:
      'As point M moves along the major arc AB (without coinciding with A or B), the inscribed angle measure stays constant and equals half the central angle.',

    // Section 2
    sec2Title: 'Inscribed Angle Properties & Semicircle Case',
    prop1Title: 'Inscribed Angles on the Same Arc',
    prop1Text:
      'Two or more inscribed angles intercepting the same arc are equal in measure because each equals half of the same central angle.',
    prop2Title: 'Angle Inscribed in a Semicircle',
    prop2Text:
      'When the intercepted arc of an inscribed angle is a semicircle (central angle 180°), the inscribed angle is always 90° (right angle), forming a right triangle.',

    tableHeaders: [
      'CONCEPT / CASE',
      'VERTEX LOCATION',
      'RELATION TO ARC / CENTRAL ANGLE',
      'PRACTICAL TAKEAWAY',
    ],
    tableRows: [
      [
        'Central angle',
        'At center O of the circle',
        'Equal in measure to its intercepted arc',
        'Defines the arc shared with inscribed angles',
      ],
      [
        'Inscribed angle',
        'On the circle',
        'Half of the central angle on the same arc',
        'If central is 84°, inscribed is 42°',
      ],
      [
        'Inscribed in semicircle',
        'On the circle (diameter AB as base)',
        'Half of a 180° straight central angle',
        'Always 90°• useful for proving right angles',
      ],
    ],

    lab2Title:
      '🛠️ Lab 2: Multiple Inscribed Angles & Semicircle Mode (180°)',
    btnStandardArc: 'CUSTOM ARC',
    btnSemicircle: 'SEMICIRCLE (180°)',
    btnSameArcCompare: 'TWO INSCRIBED (M₁, M₂)',
    svgLab2Aria: 'Interactive lab for multiple inscribed angles and semicircle',
    lab2InfoSemicircle:
      'Semicircle Mode: Arc AB is a semicircle (180° central angle), so the inscribed angle at M is strictly 90° (a right angle).',
    lab2InfoMulti:
      'Two Inscribed Angles (M₁ and M₂): Both intercept the same arc AB, so they have the exact same measure (half of the central angle).',
    lab2InfoStandard:
      'Arc View: Central angle and inscribed angle are defined over the same arc AB.',

    // Section 3
    sec3Title: 'Worked Problem Examples',
    prob1Badge: 'PROBLEM 1 • CENTRAL & INSCRIBED RELATIONSHIP',
    prob1Title: 'Finding Central and Inscribed Angles in a Circle',
    prob1Desc:
      'In a circle with center O, inscribed angle AMB intercepts arc AB and measures 34°. Find the measure of central angle AOB and the measure of inscribed angle ANB intercepting the same arc.',
    solTitle: 'Step-by-Step Solution:',
    prob1Step1Lead: '1. Measure of central angle AOB: Since AMB',
    prob1Step1Mid: '· AOB, we get AOB',
    prob1Step2Lead: '2. Measure of inscribed angle ANB: Intercepting the same arc AB as AMB, ANB ＝ AMB',

    prob2Badge: 'PROBLEM 2 • SEMICIRCLE & ALGEBRAIC EQUATION',
    prob2Title: 'Angle Inscribed in a Semicircle and Unknown x',
    prob2Desc:
      'Segment AB is a diameter of a circle with center O, and point C lies on the circle. If angle BAC measures (2x ＋ 10)° and angle ABC measures (x ＋ 20)°, find the value of x.',
    prob2Step1Lead: '1. Since AB is a diameter, inscribed angle ACB intercepts a semicircle, so ACB',
    prob2Step2Lead: '2. In triangle ABC, angle sum is 180°:',
    prob2Step2AfterEq: '➔ 3x ＋ 120°',
    prob2Step3Lead: '3. Therefore 3x ＝ 60° and x',
  },
};

export default function GoniesTheoria() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale] || I18N.el;

  const [centralDeg, setCentralDeg] = useState(84);
  const [vertexPos, setVertexPos] = useState(235);
  const [lab2Mode, setLab2Mode] = useState('sameArc');

  const inscribedDeg = useMemo(() => centralDeg / 2, [centralDeg]);

  const formatNumber = (num) => {
    return Number(num).toLocaleString(isEn ? 'en-US' : 'el-GR');
  };

  const handleStepCentral = (delta, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setCentralDeg((prev) => Math.max(20, Math.min(160, prev + delta)));
  };

  const geoLab1 = useMemo(() => {
    const cx = 220;
    const cy = 118;
    const r = 74;
    const toRad = (deg) => (deg * Math.PI) / 180;

    const halfSpan = centralDeg / 2;
    const angA = 90 + halfSpan;
    const angB = 90 - halfSpan;

    const ptA = {
      x: Number((cx + r * Math.cos(toRad(angA))).toFixed(1)),
      y: Number((cy + r * Math.sin(toRad(angA))).toFixed(1)),
    };
    const ptB = {
      x: Number((cx + r * Math.cos(toRad(angB))).toFixed(1)),
      y: Number((cy + r * Math.sin(toRad(angB))).toFixed(1)),
    };

    const angM = 215 + ((vertexPos - 180) / 110) * 110;
    const ptM = {
      x: Number((cx + r * Math.cos(toRad(angM))).toFixed(1)),
      y: Number((cy + r * Math.sin(toRad(angM))).toFixed(1)),
    };

    const largeArcFlag = centralDeg > 180 ? 1 : 0;
    const arcPathAB = `M ${ptB.x} ${ptB.y} A ${r} ${r} 0 ${largeArcFlag} 1 ${ptA.x} ${ptA.y}`;

    return { cx, cy, r, ptA, ptB, ptM, arcPathAB };
  }, [centralDeg, vertexPos]);

  const geoLab2 = useMemo(() => {
    const cx = 210;
    const cy = 115;
    const r = 72;
    const toRad = (deg) => (deg * Math.PI) / 180;

    const isSemi = lab2Mode === 'semicircle';
    const activeCentral = isSemi ? 180 : 96;
    const activeInscribed = activeCentral / 2;

    const ptA = isSemi
      ? { x: cx - r, y: cy }
      : {
          x: Number((cx + r * Math.cos(toRad(138))).toFixed(1)),
          y: Number((cy + r * Math.sin(toRad(138))).toFixed(1)),
        };
    const ptB = isSemi
      ? { x: cx + r, y: cy }
      : {
          x: Number((cx + r * Math.cos(toRad(42))).toFixed(1)),
          y: Number((cy + r * Math.sin(toRad(42))).toFixed(1)),
        };

    const ptM1 = {
      x: Number((cx + r * Math.cos(toRad(230))).toFixed(1)),
      y: Number((cy + r * Math.sin(toRad(230))).toFixed(1)),
    };
    const ptM2 = {
      x: Number((cx + r * Math.cos(toRad(305))).toFixed(1)),
      y: Number((cy + r * Math.sin(toRad(305))).toFixed(1)),
    };

    const arcAB = `M ${ptB.x} ${ptB.y} A ${r} ${r} 0 0 1 ${ptA.x} ${ptA.y}`;

    return { cx, cy, r, isSemi, activeCentral, activeInscribed, ptA, ptB, ptM1, ptM2, arcAB };
  }, [lab2Mode]);

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/b-gymnasiou/20-gonies`;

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
          href="/b-gymnasiou/20-gonies-ask"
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
            1. ΕΠΙΚΕΝΤΡΗ ΓΩΝΙΑ, ΕΓΓΕΓΡΑΜΜΕΝΗ ΓΩΝΙΑ & ΕΡΓΑΣΤΗΡΙΟ 1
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
                  <span>φ</span>
                  <span>＝</span>
                  <Frac num="1" den="2" small />
                  <span>· ω</span>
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
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span>{isEn ? 'Angle' : 'Γωνία'}</span>
                  <span>＝ 90°</span>
                </span>
              </div>
            </div>
          </div>

          {/* ΕΡΓΑΣΤΗΡΙΟ 1 */}
          <div className="pt-2 space-y-5 min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
              {t.lab1Title}
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-4 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
                <div className="space-y-1.5 min-w-0">
                  <label className="text-xs font-bold text-indigo-950 uppercase block">
                    {toCleanUppercase(t.lblCentralAngle)}
                  </label>
                  <div className="grid grid-cols-[36px_1fr_36px] items-center h-11 w-full gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => handleStepCentral(-2, e)}
                      className="w-full h-full flex items-center justify-center rounded-xl bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-sm"
                    >
                      －
                    </button>
                    <div className="h-full flex items-center justify-center bg-indigo-50 rounded-xl border border-indigo-200 font-bold text-sm font-mono text-indigo-950">
                      {`${formatNumber(centralDeg)}°`}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleStepCentral(2, e)}
                      className="w-full h-full flex items-center justify-center rounded-xl bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-sm"
                    >
                      ＋
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <label className="text-xs font-bold text-indigo-950 uppercase block">
                    {toCleanUppercase(t.lblInscribedPos)}
                  </label>
                  <input
                    type="range"
                    min="180"
                    max="290"
                    value={vertexPos}
                    onChange={(e) => setVertexPos(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="p-3.5 bg-white rounded-xl border border-slate-200 text-xs sm:text-sm font-mono space-y-2 text-slate-700 min-w-0 max-w-full overflow-hidden">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                    <span className="min-w-0">{t.lab1FormulaLead}</span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>＝</span>
                      <Frac num="1" den="2" small />
                      <span>· {formatNumber(centralDeg)}°</span>
                    </span>
                    <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>＝ {formatNumber(inscribedDeg)}°</span>
                    </strong>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full text-slate-600 break-words [overflow-wrap:anywhere]">
                    <span className="min-w-0">{t.lab1CentralRelationLead}</span>
                    <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>2 · {formatNumber(inscribedDeg)}°</span>
                      <span>＝ {formatNumber(centralDeg)}°</span>
                    </strong>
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
                      <span>{`${formatNumber(centralDeg)}°`}</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30 inline-flex items-center gap-1 whitespace-nowrap">
                      <span>{toCleanUppercase(t.badgeInscribed)}</span>
                      <span>{`${formatNumber(inscribedDeg)}°`}</span>
                    </span>
                  </div>
                </div>

                <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-2 sm:p-3 flex justify-center">
                  <svg
                    viewBox="0 0 460 230"
                    role="img"
                    aria-label={t.svgLab1Aria}
                    className="w-full max-w-[440px] h-auto max-h-[240px] mx-auto block select-none"
                  >
                    <circle
                      cx={geoLab1.cx}
                      cy={geoLab1.cy}
                      r={geoLab1.r}
                      fill="#0f172a"
                      stroke="#475569"
                      strokeWidth="2.5"
                    />

                    <path
                      d={geoLab1.arcPathAB}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />

                    <line
                      x1={geoLab1.cx}
                      y1={geoLab1.cy}
                      x2={geoLab1.ptA.x}
                      y2={geoLab1.ptA.y}
                      stroke="#f59e0b"
                      strokeWidth="2.5"
                      strokeDasharray="5 3"
                    />
                    <line
                      x1={geoLab1.cx}
                      y1={geoLab1.cy}
                      x2={geoLab1.ptB.x}
                      y2={geoLab1.ptB.y}
                      stroke="#f59e0b"
                      strokeWidth="2.5"
                      strokeDasharray="5 3"
                    />

                    <line
                      x1={geoLab1.ptM.x}
                      y1={geoLab1.ptM.y}
                      x2={geoLab1.ptA.x}
                      y2={geoLab1.ptA.y}
                      stroke="#38bdf8"
                      strokeWidth="3"
                    />
                    <line
                      x1={geoLab1.ptM.x}
                      y1={geoLab1.ptM.y}
                      x2={geoLab1.ptB.x}
                      y2={geoLab1.ptB.y}
                      stroke="#38bdf8"
                      strokeWidth="3"
                    />

                    <circle cx={geoLab1.cx} cy={geoLab1.cy} r="5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
                    <text x={geoLab1.cx + 10} y={geoLab1.cy - 6} fill="#fde68a" fontSize="13" fontWeight="bold">
                      O
                    </text>

                    <circle cx={geoLab1.ptA.x} cy={geoLab1.ptA.y} r="5.5" fill="#ffffff" />
                    <text x={geoLab1.ptA.x - 14} y={geoLab1.ptA.y + 14} fill="#ffffff" fontSize="13" fontWeight="bold">
                      {isEn ? 'A' : 'Α'}
                    </text>

                    <circle cx={geoLab1.ptB.x} cy={geoLab1.ptB.y} r="5.5" fill="#ffffff" />
                    <text x={geoLab1.ptB.x + 10} y={geoLab1.ptB.y + 14} fill="#ffffff" fontSize="13" fontWeight="bold">
                      B
                    </text>

                    <circle cx={geoLab1.ptM.x} cy={geoLab1.ptM.y} r="6" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
                    <text x={geoLab1.ptM.x} y={geoLab1.ptM.y - 10} fill="#7dd3fc" fontSize="13" fontWeight="bold" textAnchor="middle">
                      M
                    </text>

                    <text x="230" y="216" fill="#cbd5e1" fontSize="12" fontWeight="bold" textAnchor="middle">
                      {`${t.svgArcTag}: ${formatNumber(centralDeg)}° • ${t.svgInscribedTag}: ${formatNumber(inscribedDeg)}°`}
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
            2. ΙΔΙΟΤΗΤΕΣ, ΠΙΝΑΚΑΣ & ΕΡΓΑΣΤΗΡΙΟ 2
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
              <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                {t.tableRows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/80">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`p-3 align-top break-words [overflow-wrap:anywhere] ${
                          cIdx === 0 ? 'font-bold text-slate-900' : ''
                        }`}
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
                  { id: 'sameArc', label: t.btnSameArcCompare },
                  { id: 'semicircle', label: t.btnSemicircle },
                  { id: 'custom', label: t.btnStandardArc },
                ].map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => setLab2Mode(btn.id)}
                    className={`py-2.5 px-3 rounded-xl font-black text-xs border transition-all active:scale-95 break-words whitespace-normal leading-snug ${
                      lab2Mode === btn.id
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {toCleanUppercase(btn.label)}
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
                      cx={geoLab2.cx}
                      cy={geoLab2.cy}
                      r={geoLab2.r}
                      fill="#0f172a"
                      stroke="#475569"
                      strokeWidth="2.5"
                    />

                    <path
                      d={geoLab2.arcAB}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />

                    <line
                      x1={geoLab2.ptM1.x}
                      y1={geoLab2.ptM1.y}
                      x2={geoLab2.ptA.x}
                      y2={geoLab2.ptA.y}
                      stroke="#38bdf8"
                      strokeWidth="2.5"
                    />
                    <line
                      x1={geoLab2.ptM1.x}
                      y1={geoLab2.ptM1.y}
                      x2={geoLab2.ptB.x}
                      y2={geoLab2.ptB.y}
                      stroke="#38bdf8"
                      strokeWidth="2.5"
                    />

                    {lab2Mode === 'sameArc' && (
                      <g>
                        <line
                          x1={geoLab2.ptM2.x}
                          y1={geoLab2.ptM2.y}
                          x2={geoLab2.ptA.x}
                          y2={geoLab2.ptA.y}
                          stroke="#34d399"
                          strokeWidth="2.2"
                          strokeDasharray="4 3"
                        />
                        <line
                          x1={geoLab2.ptM2.x}
                          y1={geoLab2.ptM2.y}
                          x2={geoLab2.ptB.x}
                          y2={geoLab2.ptB.y}
                          stroke="#34d399"
                          strokeWidth="2.2"
                          strokeDasharray="4 3"
                        />
                        <circle cx={geoLab2.ptM2.x} cy={geoLab2.ptM2.y} r="5" fill="#34d399" stroke="#ffffff" strokeWidth="1.5" />
                        <text x={geoLab2.ptM2.x + 10} y={geoLab2.ptM2.y - 6} fill="#6ee7b7" fontSize="12" fontWeight="bold">
                          M₂
                        </text>
                      </g>
                    )}

                    <circle cx={geoLab2.cx} cy={geoLab2.cy} r="4.5" fill="#f59e0b" />
                    <text x={geoLab2.cx} y={geoLab2.cy + 16} fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">
                      O
                    </text>

                    <circle cx={geoLab2.ptA.x} cy={geoLab2.ptA.y} r="5" fill="#ffffff" />
                    <text x={geoLab2.ptA.x - 12} y={geoLab2.ptA.y + 14} fill="#ffffff" fontSize="12" fontWeight="bold">
                      {isEn ? 'A' : 'Α'}
                    </text>

                    <circle cx={geoLab2.ptB.x} cy={geoLab2.ptB.y} r="5" fill="#ffffff" />
                    <text x={geoLab2.ptB.x + 10} y={geoLab2.ptB.y + 14} fill="#ffffff" fontSize="12" fontWeight="bold">
                      B
                    </text>

                    <circle cx={geoLab2.ptM1.x} cy={geoLab2.ptM1.y} r="5.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
                    <text x={geoLab2.ptM1.x - 12} y={geoLab2.ptM1.y - 8} fill="#7dd3fc" fontSize="12" fontWeight="bold">
                      M₁
                    </text>

                    <text x="210" y="196" fill="#cbd5e1" fontSize="12" fontWeight="bold" textAnchor="middle">
                      {`${t.svgInscribedTag}: ${formatNumber(geoLab2.activeInscribed)}°`}
                    </text>
                  </svg>
                </div>

                <div className="p-3.5 bg-white/10 rounded-xl border border-white/10 text-xs sm:text-sm font-sans text-slate-200 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {lab2Mode === 'semicircle'
                    ? t.lab2InfoSemicircle
                    : lab2Mode === 'sameArc'
                    ? t.lab2InfoMulti
                    : t.lab2InfoStandard}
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
                    <span>＝</span>
                    <Frac num="1" den="2" small />
                  </span>
                  <span className="min-w-0">{t.prob1Step1Mid}</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 font-bold">
                    <span>＝ 2 · 34°</span>
                  </span>
                  <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>＝ 68°.</span>
                  </strong>
                </div>
                <div className="text-emerald-700 font-bold flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob1Step2Lead}</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>＝ 34°.</span>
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
                    <span>＝ 90°.</span>
                  </strong>
                </div>
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob2Step2Lead}</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>(2x ＋ 10°)</span>
                  </span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>＋ (x ＋ 20°)</span>
                  </span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>＋ 90°</span>
                  </span>
                  <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>＝ 180°</span>
                  </strong>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>{t.prob2Step2AfterEq}</span>
                  </span>
                  <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>＝ 180°</span>
                  </strong>
                </div>
                <div className="text-emerald-700 font-bold flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob2Step3Lead}</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>＝ 20°.</span>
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