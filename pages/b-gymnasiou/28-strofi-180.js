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
    pageTitle: "Στροφή κατά 180° & Κέντρο Συμμετρίας: Σχήματα με Κέντρο Συμμετρίας | Β' Γυμνασίου",
    pageDesc:
      'Μετασχηματισμός στροφής κατά 180 μοίρες, κεντρική συμμετρία, σχήματα με κέντρο συμμετρίας, κέντρα συμμετρίας διαφόρων σχημάτων και προβλήματα στη Β Γυμνασίου.',
    navGrade: "Β' Γυμνασίου",
    exercisesBtn: 'ΑΣΚΗΣΕΙΣ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Στροφή κατά 180° & Κέντρο Συμμετρίας',
    bannerBadge: "ΚΕΦΑΛΑΙΟ 08 • Β' ΓΥΜΝΑΣΙΟΥ • ΘΕΩΡΙΑ & ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ",
    bannerTitle: 'Στροφή κατά 180° & Κέντρο Συμμετρίας: Σχήματα με Κέντρο Συμμετρίας',
    bannerSubtitle:
      'Εξερευνούμε διαδραστικά τη στροφή κατά 180° (ημιπεριστροφή), πότε ένα σχήμα έχει κέντρο συμμετρίας, ποια σχήματα διαθέτουν κέντρο συμμετρίας και πώς λύνουμε σχετικά προβλήματα.',

    // Ενότητα 1
    sec1Title: 'Στροφή κατά 180° & Έννοια του Κέντρου Συμμετρίας',
    card1Badge: '1. ΣΤΡΟΦΗ ΚΑΤΑ 180°',
    card1Title: 'Σημείο Μ & Συμμετρικό του Μ′',
    card1Text:
      'Στη στροφή κατά 180° γύρω από σημείο Ο, κάθε σημείο Μ μεταφέρεται σε σημείο Μ′ ώστε το Ο να είναι το μέσο του ευθύγραμμου τμήματος ΜΜ′ (ΟΜ′ ＝ ΟΜ και τα Μ, Ο, Μ′ είναι συνευθειακά).',
    card2Badge: '2. ΣΧΗΜΑ ΜΕ ΚΕΝΤΡΟ ΣΥΜΜΕΤΡΙΑΣ',
    card2Title: 'Ταύτιση με τον Εαυτό του μετά από 180°',
    card2Text:
      'Ένα σχήμα λέγεται ότι έχει κέντρο συμμετρίας το σημείο Ο αν ύστερα από στροφή κατά 180° γύρω από το Ο ταυτίζεται πλήρως με τον εαυτό του.',
    card3Badge: '3. ΣΧΗΜΑΤΑ ΜΕ ΚΕΝΤΡΟ ΣΥΜΜΕΤΡΙΑΣ',
    card3Title: 'Παραλληλόγραμμο, Κύκλος, Κανονικό Άρτιο ν-γωνο',
    card3Text:
      'Κέντρο συμμετρίας έχουν το παραλληλόγραμμο (και επομένως ο ρόμβος, το ορθογώνιο και το τετράγωνο, στο σημείο τομής των διαγωνίων τους), ο κύκλος (το κέντρο του) και κάθε κανονικό πολύγωνο με άρτιο αριθμό πλευρών.',
    card4Badge: '4. ΣΧΗΜΑΤΑ ΧΩΡΙΣ ΚΕΝΤΡΟ ΣΥΜΜΕΤΡΙΑΣ',
    card4Title: 'Πότε Δεν Υπάρχει Κέντρο Συμμετρίας;',
    card4Text:
      'Ένα σχήμα δεν έχει κέντρο συμμετρίας αν η στροφή κατά 180° γύρω από οποιοδήποτε σημείο το φέρνει σε διαφορετική θέση από την αρχική (π.χ. ένα γενικό τρίγωνο, ένα σχήμα «L» ή ένα κανονικό πεντάγωνο).',

    lab1Title:
      '🛠️ Εργαστήριο 1: Στροφή Σχήματος κατά 180° & Κέντρο Συμμετρίας',
    lblSelectShape: 'ΕΠΙΛΟΓΗ ΣΧΗΜΑΤΟΣ',
    shapeParallelogram: 'ΠΑΡΑΛΛΗΛΟΓΡΑΜΜΟ (ΚΕΝΤΡΟ Ο)',
    shapeRectangle: 'ΟΡΘΟΓΩΝΙΟ (ΚΕΝΤΡΟ Ο)',
    shapeSquare: 'ΤΕΤΡΑΓΩΝΟ (ΚΕΝΤΡΟ Ο)',
    shapeZ: 'ΣΧΗΜΑ «Ζ» (ΚΕΝΤΡΟ Ο)',
    shapeL: 'ΣΧΗΜΑ «L» (ΧΩΡΙΣ ΚΕΝΤΡΟ)',
    shapeTriangle: 'ΤΡΙΓΩΝΟ (ΧΩΡΙΣ ΚΕΝΤΡΟ)',
    lblRotSlider: 'ΓΩΝΙΑ ΠΕΡΙΣΤΡΟΦΗΣ ΓΥΡΩ ΑΠΟ Ο (0° – 180° • ΒΗΜΑ 1°)',
    btnSnap180: 'ΣΤΡΟΦΗ ΑΚΡΙΒΩΣ 180°',
    btnReset0: 'ΕΠΑΝΑΦΟΡΑ (0°)',
    lab1VisualHeader: 'ΕΛΕΓΧΟΣ ΣΤΡΟΦΗΣ ΓΥΡΩ ΑΠΟ ΣΗΜΕΙΟ Ο',
    svgLab1Aria: 'Διαδραστικό διάγραμμα στροφής σχήματος γύρω από σημείο Ο έως 180 μοίρες',
    badgeRot: 'ΠΕΡΙΣΤΡΟΦΗ:',
    lab1HasCenterMsg:
      'Στις 180° γύρω από το Ο, το σχήμα ταυτίζεται με την αρχική του θέση: το Ο είναι κέντρο συμμετρίας.',
    lab1NoCenterMsg:
      'Στις 180° γύρω από το Ο, το σχήμα δεν ταυτίζεται με την αρχική του θέση: δεν έχει κέντρο συμμετρίας.',

    // Ενότητα 2
    sec2Title: 'Κέντρα Συμμετρίας Διαφόρων Σχημάτων',
    prop1Title: 'Πού Βρίσκεται το Κέντρο Συμμετρίας σε Τετράπλευρα;',
    prop1Text:
      'Στο παραλληλόγραμμο, στον ρόμβο, στο ορθογώνιο και στο τετράγωνο, οι διαγώνιοι διχοτομούνται αμοιβαία. Το σημείο τομής των διαγωνίων τους είναι το κέντρο συμμετρίας του σχήματος.',
    prop2Title: 'Τι Ισχύει για τα Κανονικά Πολύγωνα;',
    prop2Text:
      'Κάθε κανονικό πολύγωνο με άρτιο πλήθος πλευρών (τετράγωνο, κανονικό εξάγωνο, κανονικό οκτάγωνο) έχει κέντρο συμμετρίας το κέντρο του περιγεγραμμένου κύκλου του. Τα κανονικά πολύγωνα με περιττό πλήθος πλευρών (ισόπλευρο τρίγωνο, κανονικό πεντάγωνο) δεν έχουν κέντρο συμμετρίας.',

    tableHeaders: [
      'ΓΕΩΜΕΤΡΙΚΟ ΣΧΗΜΑ',
      'ΚΕΝΤΡΟ ΣΥΜΜΕΤΡΙΑΣ;',
      'ΘΕΣΗ ΚΕΝΤΡΟΥ ΣΥΜΜΕΤΡΙΑΣ',
      'ΠΑΡΑΤΗΡΗΣΗ',
    ],
    tableRows: [
      ['Παραλληλόγραμμο / Ρόμβος / Ορθογώνιο / Τετράγωνο', 'Ναι', 'Τομή διαγωνίων', 'Διχοτομούνται οι διαγώνιοι'],
      ['Κύκλος', 'Ναι', 'Κέντρο του κύκλου', 'Διαμετρικά σημεία αντιστοιχούνται'],
      ['Κανονικό εξάγωνο (6 πλευρές)', 'Ναι', 'Κέντρο πολυγώνου', 'Άρτιος αριθμός πλευρών'],
      ['Γενικό τρίγωνο / Σχήμα «L» / Κανονικό πεντάγωνο', 'Όχι', 'Δεν υπάρχει', 'Δεν ταυτίζεται μετά από 180°'],
    ],

    lab2Title:
      '🛠️ Εργαστήριο 2: Διαμετρικά Αντίθετα Σημεία σε Στροφή 180° (Ο Μέσο ΜΜ′)',
    lblDistOM: 'ΑΠΟΣΤΑΣΗ ΟΜ (CM)',
    svgLab2Aria: 'Διαδραστικό διάγραμμα κεντρικής συμμετρίας όπου το Ο είναι μέσο του ΜΜ′',
    lab2InfoLead: 'Στη στροφή κατά 180° με κέντρο Ο, το Ο είναι μέσο του ΜΜ′, άρα ΟΜ′ ＝ ΟΜ ＝',
    lab2InfoTail: 'και το συνολικό μήκος ΜΜ′ ισούται με',

    // Ενότητα 3
    sec3Title: 'Παραδείγματα με Προβλήματα',
    prob1Badge: 'ΠΡΟΒΛΗΜΑ 1 • Ο ΜΕΣΟ ΤΜΗΜΑΤΟΣ ΣΕ ΣΤΡΟΦΗ 180°',
    prob1Title: 'Μήκος Τμήματος ΜΜ′ σε Κεντρική Συμμετρία',
    prob1Desc:
      'Το σημείο Μ απέχει 7 cm από το κέντρο στροφής Ο. Αν το σημείο Μ′ είναι η εικόνα του Μ με στροφή κατά 180° γύρω από το Ο, πόσο είναι το μήκος του τμήματος ΜΜ′;',
    solTitle: 'Αναλυτική Λύση:',
    prob1Step1Lead: '1. Στη στροφή κατά 180° γύρω από το Ο, το Ο είναι το μέσο του ΜΜ′, άρα ΟΜ′ ＝ ΟΜ',
    prob1Step2Lead: '2. Τα σημεία Μ, Ο, Μ′ είναι συνευθειακά, οπότε ΜΜ′ ＝ ΟΜ ＋ ΟΜ′ ＝ 7 ＋ 7',

    prob2Badge: 'ΠΡΟΒΛΗΜΑ 2 • ΚΕΝΤΡΟ ΣΥΜΜΕΤΡΙΑΣ ΣΕ ΠΑΡΑΛΛΗΛΟΓΡΑΜΜΟ',
    prob2Title: 'Διαγώνιος Παραλληλογράμμου & Κέντρο Συμμετρίας',
    prob2Desc:
      'Στο παραλληλόγραμμο ΑΒΓΔ οι διαγώνιοι ΑΓ και ΒΔ τέμνονται στο σημείο Ο (κέντρο συμμετρίας). Αν η διαγώνιος ΑΓ έχει μήκος 16 cm, πόσο είναι το μήκος του τμήματος ΟΑ και του τμήματος ΟΓ;',
    solTitle: 'Αναλυτική Λύση:',
    prob2Step1Lead: '1. Το Ο είναι το κέντρο συμμετρίας του παραλληλογράμμου και το μέσο της διαγωνίου ΑΓ.',
    prob2Step2Lead: '2. Επομένως ΟΑ ＝ ΟΓ ＝',
  },
  en: {
    pageTitle: '180° Rotation & Center of Symmetry: Figures with a Center of Symmetry | Grade 8',
    pageDesc:
      '180-degree rotation transformation, central symmetry, figures with a center of symmetry, centers of symmetry of shapes, and problems for Grade 8.',
    navGrade: 'Grade 8',
    exercisesBtn: 'EXERCISES',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: '180° Rotation & Center of Symmetry',
    bannerBadge: 'CHAPTER 08 • 8TH GRADE • THEORY & INTERACTIVE LAB',
    bannerTitle: '180° Rotation & Center of Symmetry: Figures with a Center of Symmetry',
    bannerSubtitle:
      'Explore interactively 180° rotation (half-turn), when a figure has a center of symmetry, which shapes have point symmetry, and how to solve related problems.',

    // Section 1
    sec1Title: '180° Rotation & Concept of Center of Symmetry',
    card1Badge: '1. 180° ROTATION',
    card1Title: 'Point M & Symmetric Image M′',
    card1Text:
      'Under a 180° rotation around point O, each point M maps to M′ so that O is the midpoint of segment MM′ (OM′ ＝ OM and M, O, M′ are collinear).',
    card2Badge: '2. CENTER OF SYMMETRY',
    card2Title: 'Self-Coincidence After 180°',
    card2Text:
      'A figure has a center of symmetry at point O if a 180° rotation around O maps the figure onto itself.',
    card3Badge: '3. SHAPES WITH CENTER OF SYMMETRY',
    card3Title: 'Parallelogram, Circle, Even Regular Polygon',
    card3Text:
      'A center of symmetry exists for a parallelogram (and hence rhombus, rectangle, and square, at the intersection of diagonals), a circle (its center), and any regular polygon with an even number of sides.',
    card4Badge: '4. SHAPES WITHOUT CENTER OF SYMMETRY',
    card4Title: 'When Is There No Center of Symmetry?',
    card4Text:
      'A figure has no center of symmetry if a 180° rotation around any point places it in a different position from its original (e.g., a general triangle, an L-shape, or a regular pentagon).',

    lab1Title:
      '🛠️ Lab 1: Rotating a Shape by 180° & Center of Symmetry',
    lblSelectShape: 'SELECT SHAPE',
    shapeParallelogram: 'PARALLELOGRAM (CENTER O)',
    shapeRectangle: 'RECTANGLE (CENTER O)',
    shapeSquare: 'SQUARE (CENTER O)',
    shapeZ: 'Z-SHAPE (CENTER O)',
    shapeL: 'L-SHAPE (NO CENTER)',
    shapeTriangle: 'TRIANGLE (NO CENTER)',
    lblRotSlider: 'ROTATION ANGLE AROUND O (0° – 180° • 1° STEP)',
    btnSnap180: 'SNAP TO 180°',
    btnReset0: 'RESET (0°)',
    lab1VisualHeader: 'ROTATION TEST AROUND POINT O',
    svgLab1Aria: 'Interactive diagram rotating a shape around point O up to 180 degrees',
    badgeRot: 'ROTATION:',
    lab1HasCenterMsg:
      'At 180° around O, the shape coincides with its original position: O is a center of symmetry.',
    lab1NoCenterMsg:
      'At 180° around O, the shape does not map onto itself: it has no center of symmetry.',

    // Section 2
    sec2Title: 'Centers of Symmetry of Various Shapes',
    prop1Title: 'Where Is the Center of Symmetry in Quadrilaterals?',
    prop1Text:
      'In a parallelogram, rhombus, rectangle, and square, diagonals bisect each other. The intersection point of the diagonals is the center of symmetry.',
    prop2Title: 'What Holds for Regular Polygons?',
    prop2Text:
      'Every regular polygon with an even number of sides (square, regular hexagon, regular octagon) has a center of symmetry at its center. Regular polygons with an odd number of sides (equilateral triangle, regular pentagon) do not.',

    tableHeaders: [
      'GEOMETRIC SHAPE',
      'CENTER OF SYMMETRY?',
      'LOCATION OF CENTER',
      'NOTE',
    ],
    tableRows: [
      ['Parallelogram / Rhombus / Rectangle / Square', 'Yes', 'Intersection of diagonals', 'Diagonals bisect each other'],
      ['Circle', 'Yes', 'Center of the circle', 'Diametrically opposite points match'],
      ['Regular hexagon (6 sides)', 'Yes', 'Center of polygon', 'Even number of sides'],
      ['General triangle / L-shape / Regular pentagon', 'No', 'None', 'Does not coincide after 180°'],
    ],

    lab2Title:
      '🛠️ Lab 2: Opposite Points Under 180° Rotation (O Midpoint of MM′)',
    lblDistOM: 'DISTANCE OM (CM)',
    svgLab2Aria: 'Interactive diagram of central symmetry where O is midpoint of MM′',
    lab2InfoLead: 'Under a 180° rotation centered at O, O is the midpoint of MM′, so OM′ ＝ OM ＝',
    lab2InfoTail: 'and total segment length MM′ equals',

    // Section 3
    sec3Title: 'Worked Problem Examples',
    prob1Badge: 'PROBLEM 1 • O AS MIDPOINT UNDER 180° ROTATION',
    prob1Title: 'Length of Segment MM′ Under Central Symmetry',
    prob1Desc:
      'Point M is 7 cm from center of rotation O. If M′ is the image of M under a 180° rotation around O, what is the length of segment MM′?',
    solTitle: 'Step-by-Step Solution:',
    prob1Step1Lead: '1. Under a 180° rotation around O, O is the midpoint of MM′, so OM′ ＝ OM',
    prob1Step2Lead: '2. Points M, O, M′ are collinear, so MM′ ＝ OM ＋ OM′ ＝ 7 ＋ 7',

    prob2Badge: 'PROBLEM 2 • CENTER OF SYMMETRY IN A PARALLELOGRAM',
    prob2Title: 'Diagonal of a Parallelogram & Center of Symmetry',
    prob2Desc:
      'In parallelogram ABCD, diagonals AC and BD intersect at point O (center of symmetry). If diagonal AC is 16 cm long, what are the lengths of OA and OC?',
    solTitle: 'Step-by-Step Solution:',
    prob2Step1Lead: '1. Point O is the center of symmetry of the parallelogram and the midpoint of diagonal AC.',
    prob2Step2Lead: '2. Therefore OA ＝ OC ＝',
  },
};

export default function Strofi180Theoria() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale] || I18N.el;

  const [shapeType, setShapeType] = useState('parallelogram');
  const [rotDeg, setRotDeg] = useState(0);
  const [distOM, setDistOM] = useState(7);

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

  // Εργαστήριο 1: Στροφή επιλεγμένου σχήματος γύρω από το κέντρο Ο (220, 118) κατά rotDeg (0° - 180°)
  const lab1Geom = useMemo(() => {
    const ox = 220;
    const oy = 118;
    const rad = (-rotDeg * Math.PI) / 180;

    const rotatePt = (pt) => {
      const dx = pt.x - ox;
      const dy = pt.y - oy;
      return {
        x: Number((ox + dx * Math.cos(rad) - dy * Math.sin(rad)).toFixed(1)),
        y: Number((oy + dx * Math.sin(rad) + dy * Math.cos(rad)).toFixed(1)),
      };
    };

    let basePts = [];
    let hasCenter = false;

    if (shapeType === 'parallelogram') {
      basePts = [
        { x: 172, y: 92 },
        { x: 254, y: 92 },
        { x: 268, y: 144 },
        { x: 186, y: 144 },
      ];
      hasCenter = true;
    } else if (shapeType === 'rectangle') {
      basePts = [
        { x: 176, y: 92 },
        { x: 264, y: 92 },
        { x: 264, y: 144 },
        { x: 176, y: 144 },
      ];
      hasCenter = true;
    } else if (shapeType === 'square') {
      basePts = [
        { x: 194, y: 92 },
        { x: 246, y: 92 },
        { x: 246, y: 144 },
        { x: 194, y: 144 },
      ];
      hasCenter = true;
    } else if (shapeType === 'zShape') {
      // Κεντροσυμμετρικό σχήμα «Ζ» γύρω από (220, 118)
      basePts = [
        { x: 184, y: 84 },
        { x: 256, y: 84 },
        { x: 256, y: 104 },
        { x: 224, y: 104 },
        { x: 256, y: 152 },
        { x: 184, y: 152 },
        { x: 184, y: 132 },
        { x: 216, y: 132 },
      ];
      hasCenter = true;
    } else if (shapeType === 'lShape') {
      // Σχήμα «L» χωρίς κέντρο συμμετρίας
      basePts = [
        { x: 170, y: 78 },
        { x: 194, y: 78 },
        { x: 194, y: 128 },
        { x: 246, y: 128 },
        { x: 246, y: 150 },
        { x: 170, y: 150 },
      ];
      hasCenter = false;
    } else {
      // Τρίγωνο εκτός κέντρου (χωρίς κέντρο συμμετρίας)
      basePts = [
        { x: 168, y: 84 },
        { x: 146, y: 134 },
        { x: 194, y: 134 },
      ];
      hasCenter = false;
    }

    const rotPts = basePts.map(rotatePt);

    return {
      ox,
      oy,
      basePoints: basePts.map((p) => `${p.x},${p.y}`).join(' '),
      rotPoints: rotPts.map((p) => `${p.x},${p.y}`).join(' '),
      hasCenter,
    };
  }, [shapeType, rotDeg]);

  // Εργαστήριο 2: Σημείο Μ, κέντρο Ο και Μ′ (180° -> ΜΟΜ′ ευθύγραμμο με Ο μέσο)
  const lab2Geom = useMemo(() => {
    const ox = 210;
    const oy = 105;
    const halfSpan = Math.min(145, Math.max(32, distOM * 9.5));
    return {
      ox,
      oy,
      mStart: { x: ox - halfSpan, y: oy },
      mEnd: { x: ox + halfSpan, y: oy },
      totalMM: 2 * distOM,
    };
  }, [distOM]);

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/b-gymnasiou/28-strofi-180`;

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
          href="/b-gymnasiou/28-strofi-180-ask"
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
            1. ΣΤΡΟΦΗ ΚΑΤΑ 180°, ΚΕΝΤΡΟ ΣΥΜΜΕΤΡΙΑΣ & ΕΡΓΑΣΤΗΡΙΟ 1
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

            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2 min-w-0">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded inline-block">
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
            </div>

            <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-2 min-w-0">
              <span className="text-[10px] font-black uppercase tracking-wider text-sky-800 bg-sky-100 px-2 py-0.5 rounded inline-block">
                {toCleanUppercase(t.card4Badge)}
              </span>
              <h3 className="font-bold text-slate-900 text-base">{t.card4Title}</h3>
              <p className="text-slate-600 break-words [overflow-wrap:anywhere]">
                {t.card4Text}
              </p>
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
                  <span className="text-xs font-bold text-indigo-950 uppercase block truncate">
                    {toCleanUppercase(t.lblSelectShape)}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { id: 'parallelogram', label: t.shapeParallelogram },
                      { id: 'rectangle', label: t.shapeRectangle },
                      { id: 'square', label: t.shapeSquare },
                      { id: 'zShape', label: t.shapeZ },
                      { id: 'lShape', label: t.shapeL },
                      { id: 'triangle', label: t.shapeTriangle },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setShapeType(item.id)}
                        className={`py-2 px-2.5 rounded-xl font-black text-[11px] border transition-all active:scale-95 break-words whitespace-normal leading-snug ${
                          shapeType === item.id
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {toCleanUppercase(item.label)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="rot180-slider"
                      className="text-xs font-bold text-indigo-950 uppercase block truncate"
                    >
                      {toCleanUppercase(t.lblRotSlider)}
                    </label>
                    <span className="text-xs font-mono font-bold text-indigo-700">
                      {`${formatNumber(rotDeg)}°`}
                    </span>
                  </div>
                  <input
                    id="rot180-slider"
                    type="range"
                    min="0"
                    max="180"
                    step="1"
                    value={rotDeg}
                    onChange={(e) => setRotDeg(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRotDeg(180)}
                    className="py-2 px-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-all active:scale-95"
                  >
                    {toCleanUppercase(t.btnSnap180)}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRotDeg(0)}
                    className="py-2 px-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-black text-xs transition-all active:scale-95"
                  >
                    {toCleanUppercase(t.btnReset0)}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-slate-900 text-white space-y-4 shadow-md font-mono min-w-0 overflow-hidden">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs uppercase tracking-wider text-indigo-300 font-bold font-sans">
                    {toCleanUppercase(t.lab1VisualHeader)}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 font-sans text-xs font-black inline-flex items-center gap-1 whitespace-nowrap">
                    <span>{toCleanUppercase(t.badgeRot)}</span>
                    <span>{`${formatNumber(rotDeg)}°`}</span>
                  </span>
                </div>

                <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-2 sm:p-3 flex justify-center">
                  <svg
                    viewBox="0 0 440 236"
                    role="img"
                    aria-label={t.svgLab1Aria}
                    className="w-full max-w-[420px] h-auto max-h-[246px] mx-auto block select-none"
                  >
                    {/* Αρχικό σχήμα */}
                    <polygon
                      points={lab1Geom.basePoints}
                      fill="#1e1b4b"
                      fillOpacity="0.65"
                      stroke="#38bdf8"
                      strokeWidth="2.4"
                    />

                    {/* Στραμμένο σχήμα */}
                    <polygon
                      points={lab1Geom.rotPoints}
                      fill="#064e3b"
                      fillOpacity="0.55"
                      stroke="#34d399"
                      strokeWidth="2.4"
                    />

                    {/* Κέντρο Ο */}
                    <circle cx={lab1Geom.ox} cy={lab1Geom.oy} r="4.5" fill="#f59e0b" />
                    <text x={lab1Geom.ox + 8} y={lab1Geom.oy + 13} fill="#fde68a" fontSize="12" fontWeight="bold">
                      O
                    </text>
                  </svg>
                </div>

                <div className="p-3.5 bg-white/10 rounded-xl border border-white/10 text-xs sm:text-sm font-sans text-slate-200 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {lab1Geom.hasCenter ? t.lab1HasCenterMsg : t.lab1NoCenterMsg}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            2. ΚΕΝΤΡΑ ΣΥΜΜΕΤΡΙΑΣ ΣΧΗΜΑΤΩΝ, ΠΙΝΑΚΑΣ & ΕΡΓΑΣΤΗΡΙΟ 2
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

          {/* Πίνακας Κέντρων Συμμετρίας (w-full table-fixed) */}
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

          {/* ΕΡΓΑΣΤΗΡΙΟ 2: Ο ΜΕΣΟ ΤΟΥ ΜΜ′ */}
          <div className="pt-2 space-y-5 min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
              {t.lab2Title}
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-3 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="om-length-slider"
                    className="text-xs font-bold text-indigo-950 uppercase block truncate"
                  >
                    {toCleanUppercase(t.lblDistOM)}
                  </label>
                  <span className="text-xs font-mono font-bold text-indigo-700">
                    {`${formatNumber(distOM)} cm`}
                  </span>
                </div>
                <div className="grid grid-cols-[32px_1fr_32px] items-center h-10 w-full gap-1">
                  <button
                    type="button"
                    onClick={(e) => handleStep(setDistOM, -1, 1, 15, e)}
                    className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                  >
                    －
                  </button>
                  <div className="h-full flex items-center justify-center bg-indigo-50 rounded-lg border border-indigo-200 font-bold text-sm font-mono text-indigo-950">
                    {formatNumber(distOM)}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleStep(setDistOM, 1, 1, 15, e)}
                    className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                  >
                    ＋
                  </button>
                </div>
                <input
                  id="om-length-slider"
                  type="range"
                  min="1"
                  max="15"
                  step="1"
                  value={distOM}
                  onChange={(e) => setDistOM(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-slate-900 text-white space-y-4 shadow-md font-mono min-w-0 overflow-hidden">
                <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-2 sm:p-3 flex justify-center">
                  <svg
                    viewBox="0 0 420 190"
                    role="img"
                    aria-label={t.svgLab2Aria}
                    className="w-full max-w-[400px] h-auto max-h-[200px] mx-auto block select-none"
                  >
                    <line
                      x1={lab2Geom.mStart.x}
                      y1={lab2Geom.mStart.y}
                      x2={lab2Geom.mEnd.x}
                      y2={lab2Geom.mEnd.y}
                      stroke="#38bdf8"
                      strokeWidth="3"
                    />
                    <circle cx={lab2Geom.mStart.x} cy={lab2Geom.mStart.y} r="5" fill="#38bdf8" />
                    <text x={lab2Geom.mStart.x} y={lab2Geom.mStart.y - 10} fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">
                      M
                    </text>

                    <circle cx={lab2Geom.ox} cy={lab2Geom.oy} r="5" fill="#f59e0b" />
                    <text x={lab2Geom.ox} y={lab2Geom.oy + 18} fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">
                      O
                    </text>

                    <circle cx={lab2Geom.mEnd.x} cy={lab2Geom.mEnd.y} r="5" fill="#34d399" />
                    <text x={lab2Geom.mEnd.x} y={lab2Geom.mEnd.y - 10} fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="middle">
                      M′
                    </text>
                  </svg>
                </div>

                <div className="p-3.5 bg-white/10 rounded-xl border border-white/10 text-xs sm:text-sm font-sans text-slate-200 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {`${t.lab2InfoLead} ${formatNumber(distOM)} cm, ${t.lab2InfoTail} ${formatNumber(lab2Geom.totalMM)} cm.`}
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
                    <span>＝ 7 cm.</span>
                  </strong>
                </div>
                <div className="text-emerald-700 font-bold flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob1Step2Lead}</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>＝ 14 cm.</span>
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
                </div>
                <div className="text-emerald-700 font-bold flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob2Step2Lead}</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <Frac num="16" den="2" small />
                    <span>＝ 8 cm.</span>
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