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
    pageTitle: "Μετασχηματισμοί: Ισομετρία, Αξονική Συμμετρία & Παράλληλη Μεταφορά | Β' Γυμνασίου",
    pageDesc:
      'Γεωμετρικός μετασχηματισμός, ισομετρία, υπενθύμιση αξονικής συμμετρίας, παράλληλη μεταφορά σχημάτων και παράλληλη μεταφορά κατά διάνυσμα στη Β Γυμνασίου.',
    navGrade: "Β' Γυμνασίου",
    exercisesBtn: 'ΑΣΚΗΣΕΙΣ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Μετασχηματισμοί & Μεταφορά',
    bannerBadge: "ΚΕΦΑΛΑΙΟ 05 • Β' ΓΥΜΝΑΣΙΟΥ • ΘΕΩΡΙΑ & ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ",
    bannerTitle: 'Μετασχηματισμοί: Ισομετρία, Αξονική Συμμετρία & Παράλληλη Μεταφορά',
    bannerSubtitle:
      'Εξερευνούμε διαδραστικά τους γεωμετρικούς μετασχηματισμούς, την ισομετρία, την υπενθύμιση της αξονικής συμμετρίας και την παράλληλη μεταφορά σχημάτων κατά διάνυσμα.',

    // Ενότητα 1
    sec1Title: 'Γεωμετρικός Μετασχηματισμός, Ισομετρία & Αξονική Συμμετρία',
    card1Badge: '1. ΓΕΩΜΕΤΡΙΚΟΣ ΜΕΤΑΣΧΗΜΑΤΙΣΜΟΣ',
    card1Title: 'Αντιστοίχιση Σημείων & Σχημάτων',
    card1Text:
      'Γεωμετρικός μετασχηματισμός στο επίπεδο είναι μια αντιστοιχία που μεταφέρει κάθε σημείο Μ ενός σχήματος σε ένα αντίστοιχο σημείο Μ′ (την εικόνα του Μ), μετασχηματίζοντας ολόκληρο το σχήμα σε ένα νέο σχήμα.',
    card2Badge: '2. ΙΣΟΜΕΤΡΙΑ',
    card2Title: 'Διατήρηση Αποστάσεων & Γωνιών',
    card2Text:
      'Ισομετρία ονομάζεται ο γεωμετρικός μετασχηματισμός που διατηρεί αναλλοίωτες τις αποστάσεις ανάμεσα σε κάθε ζεύγος σημείων (άρα διατηρεί μήκη ευθύγραμμων τμημάτων, μέτρα γωνιών και εμβαδά).',
    card3Badge: '3. ΑΞΟΝΙΚΗ ΣΥΜΜΕΤΡΙΑ (ΥΠΕΝΘΥΜΙΣΗ)',
    card3Title: 'Κατοπτρική Αντιστοιχία ως προς Άξονα ε',
    card3Text:
      'Στην αξονική συμμετρία ως προς ευθεία ε, ο άξονας ε είναι η μεσοκάθετος κάθε ευθύγραμμου τμήματος ΜΜ′ που ενώνει ένα σημείο Μ με το συμμετρικό του Μ′. Είναι ισομετρία.',
    card4Badge: '4. ΠΑΡΑΛΛΗΛΗ ΜΕΤΑΦΟΡΑ',
    card4Title: 'Μετατόπιση Κατά Διάνυσμα u',
    card4Text:
      'Στην παράλληλη μεταφορά κατά διάνυσμα u, κάθε σημείο Μ μετακινείται σε θέση Μ′ ώστε το διάνυσμα ΜΜ′ να είναι ίσο με το διάνυσμα u (ΜΜ′ ＝ u). Είναι επίσης ισομετρία.',

    lab1Title:
      '🛠️ Εργαστήριο 1: Παράλληλη Μεταφορά Τριγώνου ΑΒΓ κατά Διάνυσμα u',
    lblShiftX: 'ΜΕΤΑΤΟΠΙΣΗ ΔΙΑΝΥΣΜΑΤΟΣ dx',
    lblShiftY: 'ΜΕΤΑΤΟΠΙΣΗ ΔΙΑΝΥΣΜΑΤΟΣ dy',
    btnResetVec: 'ΕΠΑΝΑΦΟΡΑ ΔΙΑΝΥΣΜΑΤΟΣ',
    lab1VisualHeader: 'ΑΡΧΙΚΟ ΤΡΙΓΩΝΟ ΑΒΓ & ΕΙΚΟΝΑ Α′Β′Γ′ (ΜΜ′ ＝ u)',
    svgLab1Aria: 'Διαδραστικό διάγραμμα παράλληλης μεταφοράς τριγώνου ΑΒΓ στο Α′Β′Γ′ κατά διάνυσμα u',
    badgeShift: 'ΔΙΑΝΥΣΜΑ u:',
    lab1RuleSummary: 'Κανόνας μεταφοράς κατά διάνυσμα:',
    lab1InvarianceSummary: 'Διατηρούμενα στοιχεία:',
    lab1Note:
      'Κάθε κορυφή Α, Β, Γ μετακινείται κατά το ίδιο διάνυσμα u στις αντίστοιχες κορυφές Α′, Β′, Γ′, οπότε το τρίγωνο Α′Β′Γ′ είναι ίσο με το αρχικό τρίγωνο ΑΒΓ.',

    // Ενότητα 2
    sec2Title: 'Αξονική Συμμετρία Σχημάτων & Σύγκριση Ισομετριών',
    prop1Title: 'Κοινά Χαρακτηριστικά ως Ισομετρίες',
    prop1Text:
      'Τόσο η αξονική συμμετρία όσο και η παράλληλη μεταφορά διατηρούν τα μήκη των πλευρών, τα μέτρα των γωνιών και το εμβαδόν του σχήματος. Το μετασχηματισμένο σχήμα είναι ίσο με το αρχικό.',
    prop2Title: 'Πώς Κατασκευάζεται το Συμμετρικό Σχήμα ως προς Άξονα ε;',
    prop2Text:
      'Από κάθε κορυφή Μ φέρνουμε κάθετο ευθύγραμμο τμήμα στον άξονα ε και το προεκτείνουμε κατά ίσο μήκος από την άλλη πλευρά του άξονα, βρίσκοντας την εικόνα Μ′.',

    labSymTitle:
      '🛠️ Εργαστήριο 2: Αξονική Συμμετρία Διαφόρων Σχημάτων ως προς Άξονα ε',
    lblShapeSelect: 'ΕΠΙΛΟΓΗ ΣΧΗΜΑΤΟΣ',
    shapeTriangle: 'ΤΡΙΓΩΝΟ ΑΒΓ',
    shapeRectangle: 'ΟΡΘΟΓΩΝΙΟ ΑΒΓΔ',
    shapeTrapezoid: 'ΤΡΑΠΕΖΙΟ ΑΒΓΔ',
    lblAxisPos: 'ΘΕΣΗ ΑΞΟΝΑ ΣΥΜΜΕΤΡΙΑΣ (ε)',
    lblShowGuides: 'ΒΟΗΘΗΤΙΚΕΣ ΚΑΘΕΤΕΣ (ΜΜ′)',
    btnShow: 'ΟΡΑΤΕΣ',
    btnHide: 'ΚΡΥΦΕΣ',
    labSymVisualHeader: 'ΑΡΧΙΚΟ ΣΧΗΜΑ & ΣΥΜΜΕΤΡΙΚΟ ΩΣ ΠΡΟΣ ε',
    svgLabSymAria: 'Διαδραστικό διάγραμμα αξονικής συμμετρίας γεωμετρικών σχημάτων ως προς κατακόρυφο άξονα ε',
    badgeAxis: 'ΑΞΟΝΑΣ ε:',
    labSymNote:
      'Ο άξονας ε είναι μεσοκάθετος σε κάθε τμήμα που ενώνει μια κορυφή με τη συμμετρική της (π.χ. ΑΑ′, ΒΒ′). Το συμμετρικό σχήμα έχει ίσες πλευρές, ίσες γωνίες και ίσο εμβαδόν.',

    tableHeaders: [
      'ΣΤΟΙΧΕΙΟ ΣΥΓΚΡΙΣΗΣ',
      'ΠΑΡΑΛΛΗΛΗ ΜΕΤΑΦΟΡΑ (u)',
      'ΑΞΟΝΙΚΗ ΣΥΜΜΕΤΡΙΑ (ε)',
      'ΣΥΜΠΕΡΑΣΜΑ',
    ],
    tableRows: [
      ['Είδος μετασχηματισμού', 'Ισομετρία', 'Ισομετρία', 'Και οι δύο διατηρούν μήκη & γωνίες'],
      ['Διαδρομή σημείου Μ → Μ′', 'Κατά διάνυσμα ΜΜ′ ＝ u', 'Κάθετα στον άξονα ε (ε μεσοκάθετος ΜΜ′)', 'Μοναδική εικόνα Μ′'],
      ['Σχέση αρχικού & εικόνας', 'Ίσα σχήματα με παράλληλες μετατοπίσεις', 'Ίσα σχήματα συμμετρικά ως προς ε', 'Διατηρείται το εμβαδόν'],
    ],

    // Ενότητα 3
    sec3Title: 'Παραδείγματα με Προβλήματα',
    prob1Badge: 'ΠΡΟΒΛΗΜΑ 1 • ΠΑΡΑΛΛΗΛΗ ΜΕΤΑΦΟΡΑ ΚΑΤΑ ΔΙΑΝΥΣΜΑ',
    prob1Title: 'Μεταφορά Τμήματος και Μέτρο Μετατόπισης',
    prob1Desc:
      'Ένα ευθύγραμμο τμήμα ΑΒ έχει μήκος 7 cm και μεταφέρεται παράλληλα κατά διάνυσμα u με μέτρο ||u|| ＝ 5 cm στο τμήμα Α′Β′. Πόσο είναι το μήκος του Α′Β′ και πόσο το μέτρο του διανύσματος ΑΑ′;',
    solTitle: 'Αναλυτική Λύση:',
    prob1Step1Lead: '1. Η παράλληλη μεταφορά είναι ισομετρία, άρα διατηρεί τα μήκη: Α′Β′ ＝ ΑΒ',
    prob1Step2Lead: '2. Επειδή το σημείο Α μεταφέρεται στο Α′ κατά διάνυσμα u, ισχύει ΑΑ′ ＝ u, άρα ||ΑΑ′|| ＝ ||u||',

    prob2Badge: 'ΠΡΟΒΛΗΜΑ 2 • ΑΞΟΝΙΚΗ ΣΥΜΜΕΤΡΙΑ & ΙΣΟΜΕΤΡΙΑ',
    prob2Title: 'Συμμετρικό Τρίγωνο ως προς Άξονα ε',
    prob2Desc:
      'Το τρίγωνο ΑΒΓ έχει περίμετρο 24 cm και εμβαδόν 24 τ.εκ. Αν το τρίγωνο Α′Β′Γ′ είναι το συμμετρικό του ως προς ευθεία ε, ποια είναι η περίμετρος και το εμβαδόν του Α′Β′Γ′;',
    prob2Step1Lead: '1. Η αξονική συμμετρία είναι ισομετρία, οπότε το τρίγωνο Α′Β′Γ′ είναι ίσο με το τρίγωνο ΑΒΓ.',
    prob2Step2Lead: '2. Διατηρούνται τόσο η περίμετρος όσο και το εμβαδόν: περίμετρος Α′Β′Γ′',
    prob2Step3Lead: '3. Και εμβαδόν Α′Β′Γ′',
  },
  en: {
    pageTitle: 'Transformations: Isometry, Axial Symmetry & Translation | Grade 8',
    pageDesc:
      'Geometric transformation, isometry, axial symmetry review, translation of figures, and translation by a vector for Grade 8.',
    navGrade: 'Grade 8',
    exercisesBtn: 'EXERCISES',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Transformations & Translation',
    bannerBadge: 'CHAPTER 05 • 8TH GRADE • THEORY & INTERACTIVE LAB',
    bannerTitle: 'Transformations: Isometry, Axial Symmetry & Translation',
    bannerSubtitle:
      'Explore interactively geometric transformations, isometry, axial symmetry review, and translating figures by a vector.',

    // Section 1
    sec1Title: 'Geometric Transformation, Isometry & Axial Symmetry',
    card1Badge: '1. GEOMETRIC TRANSFORMATION',
    card1Title: 'Mapping Points & Figures',
    card1Text:
      'A geometric transformation in the plane maps each point M of a figure to a corresponding point M′ (its image), transforming the entire figure into a new figure.',
    card2Badge: '2. ISOMETRY',
    card2Title: 'Preserving Distances & Angles',
    card2Text:
      'An isometry is a geometric transformation that preserves distances between every pair of points (hence preserving segment lengths, angle measures, and areas).',
    card3Badge: '3. AXIAL SYMMETRY (REVIEW)',
    card3Title: 'Reflection Across Axis e',
    card3Text:
      'In axial symmetry across line e, axis e is the perpendicular bisector of segment MM′ joining point M to its symmetric image M′. It is an isometry.',
    card4Badge: '4. TRANSLATION',
    card4Title: 'Shifting by Vector u',
    card4Text:
      'Under translation by vector u, each point M moves to M′ so that vector MM′ equals vector u (MM′ ＝ u). It is also an isometry.',

    lab1Title:
      '🛠️ Lab 1: Translating Triangle ABC by Vector u',
    lblShiftX: 'VECTOR SHIFT dx',
    lblShiftY: 'VECTOR SHIFT dy',
    btnResetVec: 'RESET VECTOR',
    lab1VisualHeader: 'ORIGINAL TRIANGLE ABC & IMAGE A′B′C′ (MM′ ＝ u)',
    svgLab1Aria: 'Interactive diagram translating triangle ABC to A′B′C′ by vector u',
    badgeShift: 'VECTOR u:',
    lab1RuleSummary: 'Vector translation rule:',
    lab1InvarianceSummary: 'Preserved quantities:',
    lab1Note:
      'Each vertex A, B, C shifts by the same vector u to its corresponding vertex A′, B′, C′, so triangle A′B′C′ is congruent to triangle ABC.',

    // Section 2
    sec2Title: 'Axial Symmetry of Figures & Comparing Isometries',
    prop1Title: 'Shared Properties as Isometries',
    prop1Text:
      'Both axial symmetry and translation preserve side lengths, angle measures, and figure area. The transformed figure is congruent to the original.',
    prop2Title: 'How to Construct the Symmetric Image Across Axis e?',
    prop2Text:
      'From each vertex M, drop a perpendicular segment to axis e and extend it by an equal length on the opposite side of the axis to locate image M′.',

    labSymTitle:
      '🛠️ Lab 2: Axial Symmetry of Different Shapes Across Axis e',
    lblShapeSelect: 'SELECT SHAPE',
    shapeTriangle: 'TRIANGLE ABC',
    shapeRectangle: 'RECTANGLE ABCD',
    shapeTrapezoid: 'TRAPEZOID ABCD',
    lblAxisPos: 'SYMMETRY AXIS POSITION (e)',
    lblShowGuides: 'PERPENDICULAR GUIDES (MM′)',
    btnShow: 'SHOWN',
    btnHide: 'HIDDEN',
    labSymVisualHeader: 'ORIGINAL SHAPE & REFLECTION ACROSS e',
    svgLabSymAria: 'Interactive diagram of axial symmetry of geometric shapes across vertical axis e',
    badgeAxis: 'AXIS e:',
    labSymNote:
      'Axis e perpendicularly bisects every segment joining a vertex to its reflected image (e.g., AA′, BB′). The reflected shape has equal side lengths, equal angles, and equal area.',

    tableHeaders: [
      'COMPARISON CRITERION',
      'TRANSLATION (u)',
      'AXIAL SYMMETRY (e)',
      'TAKEAWAY',
    ],
    tableRows: [
      ['Transformation type', 'Isometry', 'Isometry', 'Both preserve lengths & angles'],
      ['Point path M → M′', 'Along vector MM′ ＝ u', 'Perpendicular to axis e (e bisects MM′)', 'Unique image M′'],
      ['Relation to original', 'Congruent shifted figure', 'Congruent reflected figure', 'Area is preserved'],
    ],

    // Section 3
    sec3Title: 'Worked Problem Examples',
    prob1Badge: 'PROBLEM 1 • TRANSLATION BY A VECTOR',
    prob1Title: 'Translating a Segment and Shift Magnitude',
    prob1Desc:
      'Segment AB has length 7 cm and is translated by vector u with magnitude ||u|| ＝ 5 cm to segment A′B′. What is the length of A′B′ and the magnitude of vector AA′?',
    solTitle: 'Step-by-Step Solution:',
    prob1Step1Lead: '1. Translation is an isometry, so it preserves lengths: A′B′ ＝ AB',
    prob1Step2Lead: '2. Since A maps to A′ by vector u, AA′ ＝ u, so ||AA′|| ＝ ||u||',

    prob2Badge: 'PROBLEM 2 • AXIAL SYMMETRY & ISOMETRY',
    prob2Title: 'Symmetric Triangle Across Axis e',
    prob2Desc:
      'Triangle ABC has perimeter 24 cm and area 24 sq. cm. If triangle A′B′C′ is its reflection across line e, what are the perimeter and area of A′B′C′?',
    prob2Step1Lead: '1. Axial symmetry is an isometry, so triangle A′B′C′ is congruent to triangle ABC.',
    prob2Step2Lead: '2. Both perimeter and area are preserved: perimeter of A′B′C′',
    prob2Step3Lead: '3. And area of A′B′C′',
  },
};

export default function MetasximatismosTheoria() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale] || I18N.el;

  const [dx, setDx] = useState(85);
  const [dy, setDy] = useState(-30);

  const [symShape, setSymShape] = useState('triangle');
  const [axisX, setAxisX] = useState(210);
  const [showGuides, setShowGuides] = useState(true);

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

  // Εργαστήριο 1: Τρίγωνο ΑΒΓ -> Α′Β′Γ′ με ετικέτες στις κορυφές
  const geoLab1 = useMemo(() => {
    // Κορυφές: A (κορυφή πάνω), B (κάτω αριστερά), Γ/C (κάτω δεξιά)
    const ptA = { x: 118, y: 78 };
    const ptB = { x: 82, y: 148 };
    const ptC = { x: 158, y: 148 };

    const ptAp = { x: Number((ptA.x + dx).toFixed(1)), y: Number((ptA.y + dy).toFixed(1)) };
    const ptBp = { x: Number((ptB.x + dx).toFixed(1)), y: Number((ptB.y + dy).toFixed(1)) };
    const ptCp = { x: Number((ptC.x + dx).toFixed(1)), y: Number((ptC.y + dy).toFixed(1)) };

    // Αιχμή βέλους για το διάνυσμα u από Α σε Α′
    const vecDx = ptAp.x - ptA.x;
    const vecDy = ptAp.y - ptA.y;
    const vecLen = Math.hypot(vecDx, vecDy);
    let arrowPoints = '';
    if (vecLen > 6) {
      const rad = Math.atan2(vecDy, vecDx);
      const headLen = 9;
      const p1x = Number((ptAp.x - headLen * Math.cos(rad - 0.42)).toFixed(1));
      const p1y = Number((ptAp.y - headLen * Math.sin(rad - 0.42)).toFixed(1));
      const p2x = Number((ptAp.x - headLen * Math.cos(rad + 0.42)).toFixed(1));
      const p2y = Number((ptAp.y - headLen * Math.sin(rad + 0.42)).toFixed(1));
      arrowPoints = `${ptAp.x},${ptAp.y} ${p1x},${p1y} ${p2x},${p2y}`;
    }

    return {
      ptA,
      ptB,
      ptC,
      ptAp,
      ptBp,
      ptCp,
      basePoints: `${ptA.x},${ptA.y} ${ptB.x},${ptB.y} ${ptC.x},${ptC.y}`,
      shiftedPoints: `${ptAp.x},${ptAp.y} ${ptBp.x},${ptBp.y} ${ptCp.x},${ptCp.y}`,
      arrowPoints,
      vecLen,
    };
  }, [dx, dy]);

  // Εργαστήριο 2: Αξονική συμμετρία διαφόρων σχημάτων ως προς κατακόρυφο άξονα x = axisX
  const geoSym = useMemo(() => {
    const lbls = isEn ? ['A', 'B', 'C', 'D'] : ['Α', 'Β', 'Γ', 'Δ'];
    const lblsPrime = isEn ? ['A′', 'B′', 'C′', 'D′'] : ['Α′', 'Β′', 'Γ′', 'Δ′'];

    let origVerts = [];
    if (symShape === 'triangle') {
      origVerts = [
        { x: 112, y: 58, label: lbls[0], primeLabel: lblsPrime[0], dyLabel: -8 },
        { x: 76, y: 146, label: lbls[1], primeLabel: lblsPrime[1], dyLabel: 14 },
        { x: 148, y: 146, label: lbls[2], primeLabel: lblsPrime[2], dyLabel: 14 },
      ];
    } else if (symShape === 'rectangle') {
      origVerts = [
        { x: 82, y: 66, label: lbls[0], primeLabel: lblsPrime[0], dyLabel: -8 },
        { x: 146, y: 66, label: lbls[1], primeLabel: lblsPrime[1], dyLabel: -8 },
        { x: 146, y: 142, label: lbls[2], primeLabel: lblsPrime[2], dyLabel: 14 },
        { x: 82, y: 142, label: lbls[3], primeLabel: lblsPrime[3], dyLabel: 14 },
      ];
    } else {
      // Τραπέζιο ΑΒΓΔ
      origVerts = [
        { x: 96, y: 66, label: lbls[0], primeLabel: lblsPrime[0], dyLabel: -8 },
        { x: 138, y: 66, label: lbls[1], primeLabel: lblsPrime[1], dyLabel: -8 },
        { x: 156, y: 142, label: lbls[2], primeLabel: lblsPrime[2], dyLabel: 14 },
        { x: 76, y: 142, label: lbls[3], primeLabel: lblsPrime[3], dyLabel: 14 },
      ];
    }

    const symVerts = origVerts.map((v) => ({
      ...v,
      sx: Number((2 * axisX - v.x).toFixed(1)),
      sy: v.y,
    }));

    return {
      origVerts,
      symVerts,
      origPoints: origVerts.map((v) => `${v.x},${v.y}`).join(' '),
      symPoints: symVerts.map((v) => `${v.sx},${v.sy}`).join(' '),
    };
  }, [symShape, axisX, isEn]);

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/b-gymnasiou/25-metasximatismos`;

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

  const lblA = isEn ? 'A' : 'Α';
  const lblB = 'B';
  const lblC = isEn ? 'C' : 'Γ';
  const lblAp = isEn ? 'A′' : 'Α′';
  const lblBp = isEn ? 'B′' : 'Β′';
  const lblCp = isEn ? 'C′' : 'Γ′';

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
            1. ΓΕΩΜΕΤΡΙΚΟΣ ΜΕΤΑΣΧΗΜΑΤΙΣΜΟΣ, ΙΣΟΜΕΤΡΙΑ, ΑΞΟΝΙΚΗ & ΕΡΓΑΣΤΗΡΙΟ 1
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

            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2 min-w-0">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded inline-block">
                {toCleanUppercase(t.card3Badge)}
              </span>
              <h3 className="font-bold text-slate-900 text-base">{t.card3Title}</h3>
              <p className="text-slate-600 break-words [overflow-wrap:anywhere]">
                {t.card3Text}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2 min-w-0">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded inline-block">
                {toCleanUppercase(t.card4Badge)}
              </span>
              <h3 className="font-bold text-slate-900 text-base">{t.card4Title}</h3>
              <p className="text-slate-600 break-words [overflow-wrap:anywhere]">
                {t.card4Text}
              </p>
              <div className="p-2 bg-white rounded-xl border border-amber-200 font-mono text-center font-bold text-amber-950">
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <span>MM′ ＝ u</span>
                </span>
              </div>
            </div>
          </div>

          {/* ΕΡΓΑΣΤΗΡΙΟ 1 (Κορυφές Α, Β, Γ και Α′, Β′, Γ′) */}
          <div className="pt-2 space-y-5 min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
              {t.lab1Title}
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-4 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <label className="text-xs font-bold text-indigo-950 uppercase block truncate">
                      {toCleanUppercase(t.lblShiftX)}
                    </label>
                    <div className="grid grid-cols-[30px_1fr_30px] items-center h-10 w-full gap-1">
                      <button
                        type="button"
                        onClick={(e) => handleStep(setDx, -15, -30, 160, e)}
                        className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                      >
                        －
                      </button>
                      <div className="h-full flex items-center justify-center bg-indigo-50 rounded-lg border border-indigo-200 font-bold text-sm font-mono text-indigo-950">
                        {formatNumber(dx)}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleStep(setDx, 15, -30, 160, e)}
                        className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                      >
                        ＋
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <label className="text-xs font-bold text-indigo-950 uppercase block truncate">
                      {toCleanUppercase(t.lblShiftY)}
                    </label>
                    <div className="grid grid-cols-[30px_1fr_30px] items-center h-10 w-full gap-1">
                      <button
                        type="button"
                        onClick={(e) => handleStep(setDy, -10, -40, 25, e)}
                        className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                      >
                        －
                      </button>
                      <div className="h-full flex items-center justify-center bg-indigo-50 rounded-lg border border-indigo-200 font-bold text-sm font-mono text-indigo-950">
                        {formatNumber(dy)}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleStep(setDy, 10, -40, 25, e)}
                        className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                      >
                        ＋
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setDx(85);
                    setDy(-30);
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-white hover:bg-slate-100 active:scale-95 border border-slate-300 font-black text-xs text-slate-800 transition-all"
                >
                  {toCleanUppercase(t.btnResetVec)}
                </button>

                <div className="p-3.5 bg-white rounded-xl border border-slate-200 text-xs sm:text-sm font-mono space-y-2 text-slate-700 min-w-0 max-w-full overflow-hidden">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                    <span className="min-w-0">{t.lab1RuleSummary}</span>
                    <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>{`u (${formatNumber(dx)}, ${formatNumber(dy)})`}</span>
                    </strong>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full text-emerald-700 font-bold break-words [overflow-wrap:anywhere]">
                    <span className="min-w-0">{t.lab1InvarianceSummary}</span>
                    <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                      {isEn ? 'Sides, angles & area equal' : 'Πλευρές, γωνίες & εμβαδόν ίσα'}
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
                    <span>{toCleanUppercase(t.badgeShift)}</span>
                    <span>{`(${formatNumber(dx)}, ${formatNumber(dy)})`}</span>
                  </span>
                </div>

                <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-2 sm:p-3 flex justify-center">
                  <svg
                    viewBox="0 0 420 205"
                    role="img"
                    aria-label={t.svgLab1Aria}
                    className="w-full max-w-[400px] h-auto max-h-[215px] mx-auto block select-none"
                  >
                    {/* Αρχικό τρίγωνο ΑΒΓ */}
                    <polygon
                      points={geoLab1.basePoints}
                      fill="#1e1b4b"
                      fillOpacity="0.65"
                      stroke="#38bdf8"
                      strokeWidth="2.5"
                    />
                    <circle cx={geoLab1.ptA.x} cy={geoLab1.ptA.y} r="3.5" fill="#7dd3fc" />
                    <text x={geoLab1.ptA.x - 10} y={geoLab1.ptA.y - 6} fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="end">
                      {lblA}
                    </text>
                    <circle cx={geoLab1.ptB.x} cy={geoLab1.ptB.y} r="3.5" fill="#7dd3fc" />
                    <text x={geoLab1.ptB.x - 10} y={geoLab1.ptB.y + 13} fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="end">
                      {lblB}
                    </text>
                    <circle cx={geoLab1.ptC.x} cy={geoLab1.ptC.y} r="3.5" fill="#7dd3fc" />
                    <text x={geoLab1.ptC.x + 10} y={geoLab1.ptC.y + 13} fill="#7dd3fc" fontSize="11" fontWeight="bold">
                      {lblC}
                    </text>

                    {/* Μεταφερόμενο τρίγωνο Α′Β′Γ′ */}
                    <polygon
                      points={geoLab1.shiftedPoints}
                      fill="#064e3b"
                      fillOpacity="0.55"
                      stroke="#34d399"
                      strokeWidth="2.5"
                    />
                    <circle cx={geoLab1.ptAp.x} cy={geoLab1.ptAp.y} r="3.5" fill="#6ee7b7" />
                    <text x={geoLab1.ptAp.x + 9} y={geoLab1.ptAp.y - 6} fill="#6ee7b7" fontSize="11" fontWeight="bold">
                      {lblAp}
                    </text>
                    <circle cx={geoLab1.ptBp.x} cy={geoLab1.ptBp.y} r="3.5" fill="#6ee7b7" />
                    <text x={geoLab1.ptBp.x - 8} y={geoLab1.ptBp.y + 14} fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="end">
                      {lblBp}
                    </text>
                    <circle cx={geoLab1.ptCp.x} cy={geoLab1.ptCp.y} r="3.5" fill="#6ee7b7" />
                    <text x={geoLab1.ptCp.x + 9} y={geoLab1.ptCp.y + 14} fill="#6ee7b7" fontSize="11" fontWeight="bold">
                      {lblCp}
                    </text>

                    {/* Διάνυσμα μεταφοράς u από Α σε Α′ */}
                    <line
                      x1={geoLab1.ptA.x}
                      y1={geoLab1.ptA.y}
                      x2={geoLab1.ptAp.x}
                      y2={geoLab1.ptAp.y}
                      stroke="#f59e0b"
                      strokeWidth="2.4"
                      strokeDasharray="4 3"
                    />
                    {geoLab1.arrowPoints && (
                      <polygon points={geoLab1.arrowPoints} fill="#f59e0b" />
                    )}
                    <text
                      x={(geoLab1.ptA.x + geoLab1.ptAp.x) / 2}
                      y={Math.min(geoLab1.ptA.y, geoLab1.ptAp.y) - 9}
                      fill="#fde68a"
                      fontSize="12"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      u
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
            2. ΕΡΓΑΣΤΗΡΙΟ ΑΞΟΝΙΚΗΣ ΣΥΜΜΕΤΡΙΑΣ ΔΙΑΦΟΡΩΝ ΣΧΗΜΑΤΩΝ & ΠΙΝΑΚΑΣ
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

          {/* ΕΡΓΑΣΤΗΡΙΟ 2: ΑΞΟΝΙΚΗ ΣΥΜΜΕΤΡΙΑ ΔΙΑΦΟΡΩΝ ΣΧΗΜΑΤΩΝ */}
          <div className="pt-2 space-y-5 min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
              {t.labSymTitle}
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-4 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
                <div className="space-y-1.5 min-w-0">
                  <span className="text-xs font-bold text-indigo-950 uppercase block truncate">
                    {toCleanUppercase(t.lblShapeSelect)}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
                    {[
                      { id: 'triangle', label: t.shapeTriangle },
                      { id: 'rectangle', label: t.shapeRectangle },
                      { id: 'trapezoid', label: t.shapeTrapezoid },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSymShape(item.id)}
                        className={`py-2 px-3 rounded-xl font-black text-xs border transition-all active:scale-95 break-words whitespace-normal leading-snug ${
                          symShape === item.id
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {toCleanUppercase(item.label)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="symmetry-axis-slider"
                      className="text-xs font-bold text-indigo-950 uppercase block truncate"
                    >
                      {toCleanUppercase(t.lblAxisPos)}
                    </label>
                    <span className="text-xs font-mono font-bold text-amber-700">
                      {`x = ${formatNumber(axisX - 210)}`}
                    </span>
                  </div>
                  <input
                    id="symmetry-axis-slider"
                    type="range"
                    min="175"
                    max="245"
                    step="5"
                    value={axisX}
                    onChange={(e) => setAxisX(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setShowGuides((prev) => !prev)}
                  className={`w-full py-2.5 px-3 rounded-xl font-black text-xs border transition-all active:scale-95 ${
                    showGuides
                      ? 'bg-emerald-500/20 text-emerald-950 border-emerald-400'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {`${toCleanUppercase(t.lblShowGuides)}: ${toCleanUppercase(showGuides ? t.btnShow : t.btnHide)}`}
                </button>
              </div>

              <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-slate-900 text-white space-y-4 shadow-md font-mono min-w-0 overflow-hidden">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs uppercase tracking-wider text-indigo-300 font-bold font-sans">
                    {toCleanUppercase(t.labSymVisualHeader)}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 font-sans text-xs font-black inline-flex items-center gap-1 whitespace-nowrap">
                    <span>{toCleanUppercase(t.badgeAxis)}</span>
                    <span>{`x = ${formatNumber(axisX - 210)}`}</span>
                  </span>
                </div>

                <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-2 sm:p-3 flex justify-center">
                  <svg
                    viewBox="0 0 420 200"
                    role="img"
                    aria-label={t.svgLabSymAria}
                    className="w-full max-w-[400px] h-auto max-h-[210px] mx-auto block select-none"
                  >
                    {/* Βοηθητικές κάθετες ΜΜ′ και σύμβολα ορθής γωνίας στον άξονα ε */}
                    {showGuides &&
                      geoSym.symVerts.map((v, idx) => (
                        <g key={idx}>
                          <line
                            x1={v.x}
                            y1={v.y}
                            x2={v.sx}
                            y2={v.sy}
                            stroke="#64748b"
                            strokeWidth="1.4"
                            strokeDasharray="3 3"
                          />
                          <polyline
                            points={`${axisX},${v.y - 6} ${axisX + 6},${v.y - 6} ${axisX + 6},${v.y}`}
                            fill="none"
                            stroke="#fde68a"
                            strokeWidth="1.2"
                          />
                        </g>
                      ))}

                    {/* Κατακόρυφος άξονας συμμετρίας ε */}
                    <line
                      x1={axisX}
                      y1="16"
                      x2={axisX}
                      y2="184"
                      stroke="#f59e0b"
                      strokeWidth="2.5"
                      strokeDasharray="6 4"
                    />
                    <text
                      x={axisX + 8}
                      y="28"
                      fill="#fde68a"
                      fontSize="12"
                      fontWeight="bold"
                    >
                      {isEn ? 'e' : 'ε'}
                    </text>

                    {/* Αρχικό σχήμα */}
                    <polygon
                      points={geoSym.origPoints}
                      fill="#1e1b4b"
                      fillOpacity="0.65"
                      stroke="#38bdf8"
                      strokeWidth="2.5"
                    />
                    {geoSym.origVerts.map((v, idx) => (
                      <g key={`o-${idx}`}>
                        <circle cx={v.x} cy={v.y} r="3.5" fill="#7dd3fc" />
                        <text
                          x={v.x - 8}
                          y={v.y + v.dyLabel}
                          fill="#7dd3fc"
                          fontSize="11"
                          fontWeight="bold"
                          textAnchor="end"
                        >
                          {v.label}
                        </text>
                      </g>
                    ))}

                    {/* Συμμετρικό σχήμα */}
                    <polygon
                      points={geoSym.symPoints}
                      fill="#064e3b"
                      fillOpacity="0.55"
                      stroke="#34d399"
                      strokeWidth="2.5"
                    />
                    {geoSym.symVerts.map((v, idx) => (
                      <g key={`s-${idx}`}>
                        <circle cx={v.sx} cy={v.sy} r="3.5" fill="#6ee7b7" />
                        <text
                          x={v.sx + 8}
                          y={v.sy + v.dyLabel}
                          fill="#6ee7b7"
                          fontSize="11"
                          fontWeight="bold"
                        >
                          {v.primeLabel}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>

                <div className="p-3.5 bg-white/10 rounded-xl border border-white/10 text-xs sm:text-sm font-sans text-slate-200 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {t.labSymNote}
                </div>
              </div>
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
                    <span>＝ 5 cm.</span>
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
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob2Step2Lead}</span>
                  <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>＝ 24 cm,</span>
                  </strong>
                </div>
                <div className="text-emerald-700 font-bold flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob2Step3Lead}</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>{isEn ? '＝ 24 sq. cm.' : '＝ 24 τ.εκ.'}</span>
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