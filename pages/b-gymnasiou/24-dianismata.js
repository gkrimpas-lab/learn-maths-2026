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

function Radical({ children, className = '' }) {
  return (
    <span
      className={`inline-flex items-stretch whitespace-nowrap align-middle mx-0.5 font-mono ${className}`}
    >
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
// ΣΥΓΚΕΝΤΡΩΤΙΚΟ ΑΝΤΙΚΕΙΜΕΝΟ I18N (el / en)
// ============================================================================
const I18N = {
  el: {
    pageTitle: "Διανύσματα: Μονόμετρα & Διανυσματικά Μεγέθη, Χαρακτηριστικά, Ίσα & Αντίθετα | Β' Γυμνασίου",
    pageDesc:
      'Έννοια διανύσματος, μονόμετρα και διανυσματικά μεγέθη, μέτρο, διεύθυνση και φορά διανύσματος, ίσα και αντίθετα διανύσματα με διαδραστικά εργαστήρια και προβλήματα.',
    navGrade: "Β' Γυμνασίου",
    exercisesBtn: 'ΑΣΚΗΣΕΙΣ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Διανύσματα',
    bannerBadge: "ΚΕΦΑΛΑΙΟ 04 • Β' ΓΥΜΝΑΣΙΟΥ • ΘΕΩΡΙΑ & ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ",
    bannerTitle: 'Διανύσματα: Μονόμετρα & Διανυσματικά Μεγέθη, Χαρακτηριστικά, Ίσα & Αντίθετα',
    bannerSubtitle:
      'Εξερευνούμε διαδραστικά την έννοια του διανύσματος, τη διαφορά ανάμεσα σε μονόμετρα και διανυσματικά μεγέθη, τα τρία χαρακτηριστικά του διανύσματος και τα ίσα ή αντίθετα διανύσματα.',

    // Ενότητα 1
    sec1Title: 'Μονόμετρα & Διανυσματικά Μεγέθη — Τα Χαρακτηριστικά του Διανύσματος',
    card1Badge: '1. ΜΟΝΟΜΕΤΡΑ ΜΕΓΕΘΗ',
    card1Title: 'Ορίζονται με Έναν Αριθμό & Μονάδα',
    card1Text:
      'Μονόμετρα (ή βαθμωτά) μεγέθη είναι εκείνα που προσδιορίζονται πλήρως από έναν αριθμό και μια μονάδα μέτρησης, όπως η μάζα (5 kg), ο χρόνος (20 s), η θερμοκρασία (22 °C) ή το εμβαδόν (16 τ.εκ.).',
    card2Badge: '2. ΔΙΑΝΥΣΜΑΤΙΚΑ ΜΕΓΕΘΗ',
    card2Title: 'Χρειάζονται και Κατεύθυνση (Διεύθυνση & Φορά)',
    card2Text:
      'Διανυσματικά μεγέθη είναι εκείνα που για να προσδιοριστούν πλήρως δεν αρκεί μόνο το μέτρο τους, αλλά απαιτούν επιπλέον κατεύθυνση (διεύθυνση και φορά), όπως η μετατόπιση, η ταχύτητα ή η δύναμη.',
    card3Badge: '3. ΤΑ 3 ΧΑΡΑΚΤΗΡΙΣΤΙΚΑ',
    card3Title: 'Μέτρο, Διεύθυνση & Φορά',
    card3Text:
      'Κάθε διάνυσμα AB (με αρχή το Α και τέλος το Β) χαρακτηρίζεται από: (α) το μέτρο του (το μήκος του τμήματος AB, συμβολίζεται ||AB|| ή AB), (β) τη διεύθυνσή του (η ευθεία που το φέρει ή παράλληλες ευθείες) και (γ) τη φορά του (από την αρχή προς το τέλος).',
    card4Badge: '4. ΙΣΑ & ΑΝΤΙΘΕΤΑ ΔΙΑΝΥΣΜΑΤΑ',
    card4Title: 'Σύγκριση Δύο Διανυσμάτων',
    card4Text:
      'Δύο διανύσματα λέγονται ίσα αν έχουν το ίδιο μέτρο, την ίδια διεύθυνση και την ίδια φορά. Λέγονται αντίθετα αν έχουν το ίδιο μέτρο, την ίδια διεύθυνση και αντίθετη φορά.',

    lab1Title:
      '🛠️ Εργαστήριο 1: Μεταβολή Μέτρου, Κλίσης (Διεύθυνσης) & Φοράς Διανύσματος',
    lblMagnitude: 'ΜΕΤΡΟ ||u|| (ΜΟΝΑΔΕΣ)',
    lblAngleDir: 'ΔΙΕΥΘΥΝΣΗ (ΚΛΙΣΗ)',
    lblSense: 'ΦΟΡΑ ΔΙΑΝΥΣΜΑΤΟΣ',
    btnSenseForward: 'ΠΡΟΣ ΤΟ ΤΕΛΟΣ (+)',
    btnSenseReverse: 'ΑΝΤΙΘΕΤΗ ΦΟΡΑ (−)',
    lab1VisualHeader: 'ΔΙΑΝΥΣΜΑ u • ΜΕΤΡΟ, ΔΙΕΥΘΥΝΣΗ & ΦΟΡΑ',
    svgLab1Aria: 'Διαδραστικό διάγραμμα διανύσματος με μεταβολή μέτρου, διεύθυνσης και φοράς',
    badgeMag: 'ΜΕΤΡΟ:',
    badgeDir: 'ΚΛΙΣΗ:',
    badgeSense: 'ΦΟΡΑ:',
    senseForwardText: 'Θετική (προς τα δεξιά/επάνω)',
    senseReverseText: 'Αντίθετη (προς τα αριστερά/κάτω)',
    lab1MagSummary: 'Μέτρο του διανύσματος:',
    lab1DirSummary: 'Διεύθυνση (ευθεία φορέας):',
    lab1SenseSummary: 'Φορά:',
    lab1Note:
      'Όταν αλλάζει μόνο η φορά ενός διανύσματος, το μέτρο και η διεύθυνσή του παραμένουν ίδια, ενώ αλλάζει η κατεύθυνση κίνησης από την αρχή προς το τέλος.',

    // Ενότητα 2
    sec2Title: 'Ίσα Διανύσματα & Αντίθετα Διανύσματα',
    prop1Title: 'Πότε Δύο Διανύσματα Είναι Ίσα;',
    prop1Text:
      'Δύο διανύσματα u και v είναι ίσα (u ＝ v) όταν έχουν ίσο μέτρο (||u|| ＝ ||v||), ίδια διεύθυνση (βρίσκονται στην ίδια ή σε παράλληλες ευθείες) και ίδια φορά. Δεν χρειάζεται να έχουν κοινή αρχή!',
    prop2Title: 'Πότε Δύο Διανύσματα Είναι Αντίθετα;',
    prop2Text:
      'Δύο διανύσματα u και w είναι αντίθετα (w ＝ −u) όταν έχουν ίσο μέτρο και ίδια διεύθυνση, αλλά αντίθετη φορά. Για παράδειγμα, τα διανύσματα AB και BA έχουν το ίδιο μέτρο και την ίδια διεύθυνση, αλλά αντίθετη φορά.',

    tableHeaders: [
      'ΣΧΕΣΗ ΔΙΑΝΥΣΜΑΤΩΝ',
      'ΜΕΤΡΟ',
      'ΔΙΕΥΘΥΝΣΗ',
      'ΦΟΡΑ',
    ],
    tableRows: [
      ['Ίσα διανύσματα (u ＝ v)', 'Ίσο', 'Ίδια (παράλληλη)', 'Ίδια'],
      ['Αντίθετα διανύσματα (w ＝ −u)', 'Ίσο', 'Ίδια (παράλληλη)', 'Αντίθετη'],
      ['Ίδιας διεύθυνσης, άνισου μέτρου', 'Διάφορο', 'Ίδια (παράλληλη)', 'Ίδια ή αντίθετη'],
      ['Διαφορετικής διεύθυνσης', 'Ίσο ή διάφορο', 'Διαφορετική', 'Δεν συμπίπτει'],
    ],

    lab2Title:
      '🛠️ Εργαστήριο 2: Σύγκριση Δύο Διανυσμάτων (Ίσα, Αντίθετα ή Διάφορης Διεύθυνσης)',
    btnModeEqual: 'ΙΣΑ ΔΙΑΝΥΣΜΑΤΑ (u ＝ v)',
    btnModeOpposite: 'ΑΝΤΙΘΕΤΑ ΔΙΑΝΥΣΜΑΤΑ (v ＝ −u)',
    btnModeDiffDir: 'ΔΙΑΦΟΡΕΤΙΚΗ ΔΙΕΥΘΥΝΣΗ',
    svgLab2Aria: 'Διαδραστικό διάγραμμα σύγκρισης δύο διανυσμάτων u και v',
    lab2InfoEqual:
      'Τα διανύσματα u και v έχουν το ίδιο μήκος, παράλληλη διεύθυνση και ίδια φορά, επομένως είναι ίσα (u ＝ v).',
    lab2InfoOpposite:
      'Τα διανύσματα u και v έχουν το ίδιο μήκος και παράλληλη διεύθυνση, αλλά αντίθετη φορά, επομένως είναι αντίθετα (v ＝ −u).',
    lab2InfoDiffDir:
      'Τα διανύσματα u και v έχουν διαφορετικές διευθύνσεις (κλίσεις), επομένως δεν είναι ούτε ίσα ούτε αντίθετα.',

    // Ενότητα 3
    sec3Title: 'Παραδείγματα με Προβλήματα',
    prob1Badge: 'ΠΡΟΒΛΗΜΑ 1 • ΧΑΡΑΚΤΗΡΙΣΤΙΚΑ ΔΙΑΝΥΣΜΑΤΟΣ & ΜΕΤΑΤΟΠΙΣΗ',
    prob1Title: 'Περίπατος σε Δύο Στάδια με Διανύσματα Μετατόπισης',
    prob1Desc:
      'Ένας πεζοπόρος ξεκινά από το σημείο Α και κινείται ανατολικά κατά 6 km έως το σημείο Β, έπειτα στρίβει και κινείται βόρεια κατά 8 km έως το σημείο Γ. Ποιο είναι το μέτρο του διανύσματος της ευθείας μετατόπισης ΑΓ;',
    solTitle: 'Αναλυτική Λύση:',
    prob1Step1Lead: '1. Η διαδρομή Α → Β → Γ σχηματίζει ορθογώνιο τρίγωνο με κάθετες 6 km και 8 km.',
    prob1Step2Lead: '2. Το μέτρο της μετατόπισης ΑΓ είναι η υποτείνουσα:',
    prob1Step2Eq: '||ΑΓ||² ＝ 6² ＋ 8² ＝ 36 ＋ 64',
    prob1Step3Lead: '3. Συνεπώς το μέτρο του διανύσματος ΑΓ είναι ||ΑΓ|| ＝',

    prob2Badge: 'ΠΡΟΒΛΗΜΑ 2 • ΙΣΑ ΚΑΙ ΑΝΤΙΘΕΤΑ ΔΙΑΝΥΣΜΑΤΑ',
    prob2Title: 'Αναγνώριση Ίσων και Αντίθετων Διανυσμάτων σε Παραλληλόγραμμο',
    prob2Desc:
      'Στο παραλληλόγραμμο ΑΒΓΔ δίνονται τα διανύσματα ΑΒ, ΓΔ και ΔΑ. Ποιο διάνυσμα είναι ίσο με το ΑΒ και ποιο είναι αντίθετο του ΑΒ;',
    prob2Step1Lead: '1. Στο παραλληλόγραμμο οι απέναντι πλευρές είναι ίσες και παράλληλες (ΑΒ ＝ ΔΓ με ίδια φορά), άρα το ίσο με το ΑΒ διάνυσμα είναι το',
    prob2Step2Lead: '2. Το διάνυσμα που έχει το ίδιο μέτρο και την ίδια διεύθυνση με το ΑΒ αλλά αντίθετη φορά είναι το',
  },
  en: {
    pageTitle: 'Vectors: Scalar & Vector Quantities, Properties, Equal & Opposite Vectors | Grade 8',
    pageDesc:
      'Concept of a vector, scalar and vector quantities, magnitude, direction and sense of a vector, equal and opposite vectors with interactive labs and problems.',
    navGrade: 'Grade 8',
    exercisesBtn: 'EXERCISES',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Vectors',
    bannerBadge: 'CHAPTER 04 • 8TH GRADE • THEORY & INTERACTIVE LAB',
    bannerTitle: 'Vectors: Scalar & Vector Quantities, Properties, Equal & Opposite Vectors',
    bannerSubtitle:
      'Explore interactively the concept of a vector, the difference between scalar and vector quantities, the three characteristics of a vector, and equal or opposite vectors.',

    // Section 1
    sec1Title: 'Scalar & Vector Quantities — Characteristics of a Vector',
    card1Badge: '1. SCALAR QUANTITIES',
    card1Title: 'Defined by a Number & Unit',
    card1Text:
      'Scalar quantities are completely determined by a single number and a unit of measurement, such as mass (5 kg), time (20 s), temperature (22 °C), or area (16 sq. cm).',
    card2Badge: '2. VECTOR QUANTITIES',
    card2Title: 'Also Require Direction & Sense',
    card2Text:
      'Vector quantities require direction (line of action and sense) in addition to magnitude to be completely described, such as displacement, velocity, or force.',
    card3Badge: '3. THE 3 CHARACTERISTICS',
    card3Title: 'Magnitude, Direction & Sense',
    card3Text:
      'Every vector AB (from initial point A to terminal point B) has: (a) magnitude (length of segment AB, written ||AB|| or AB), (b) direction (the line along or parallel to AB), and (c) sense (from A toward B).',
    card4Badge: '4. EQUAL & OPPOSITE VECTORS',
    card4Title: 'Comparing Two Vectors',
    card4Text:
      'Two vectors are equal if they have the same magnitude, same direction, and same sense. They are opposite if they have the same magnitude, same direction, and opposite sense.',

    lab1Title:
      '🛠️ Lab 1: Adjust Magnitude, Direction (Slope) & Sense of a Vector',
    lblMagnitude: 'MAGNITUDE ||u|| (UNITS)',
    lblAngleDir: 'DIRECTION (ANGLE)',
    lblSense: 'VECTOR SENSE',
    btnSenseForward: 'FORWARD (+)',
    btnSenseReverse: 'OPPOSITE SENSE (−)',
    lab1VisualHeader: 'VECTOR u • MAGNITUDE, DIRECTION & SENSE',
    svgLab1Aria: 'Interactive diagram of a vector with adjustable magnitude, direction, and sense',
    badgeMag: 'MAGNITUDE:',
    badgeDir: 'ANGLE:',
    badgeSense: 'SENSE:',
    senseForwardText: 'Positive (toward arrowhead)',
    senseReverseText: 'Reversed (opposite orientation)',
    lab1MagSummary: 'Vector magnitude:',
    lab1DirSummary: 'Direction (line of action):',
    lab1SenseSummary: 'Sense:',
    lab1Note:
      'When only the sense of a vector reverses, its magnitude and line of direction stay unchanged while the arrow points in the opposite direction.',

    // Section 2
    sec2Title: 'Equal Vectors & Opposite Vectors',
    prop1Title: 'When Are Two Vectors Equal?',
    prop1Text:
      'Two vectors u and v are equal (u ＝ v) when they have equal magnitude (||u|| ＝ ||v||), same direction (same or parallel lines), and same sense. They do not need the same starting point!',
    prop2Title: 'When Are Two Vectors Opposite?',
    prop2Text:
      'Two vectors u and w are opposite (w ＝ −u) when they have equal magnitude and same direction, but opposite sense. For instance, vectors AB and BA share magnitude and direction but have opposite sense.',

    tableHeaders: [
      'VECTOR RELATION',
      'MAGNITUDE',
      'DIRECTION',
      'SENSE',
    ],
    tableRows: [
      ['Equal vectors (u ＝ v)', 'Equal', 'Same (parallel)', 'Same'],
      ['Opposite vectors (w ＝ −u)', 'Equal', 'Same (parallel)', 'Opposite'],
      ['Same direction, different length', 'Different', 'Same (parallel)', 'Same or opposite'],
      ['Different direction', 'Equal or different', 'Different', 'Does not match'],
    ],

    lab2Title:
      '🛠️ Lab 2: Compare Two Vectors (Equal, Opposite, or Different Direction)',
    btnModeEqual: 'EQUAL VECTORS (u ＝ v)',
    btnModeOpposite: 'OPPOSITE VECTORS (v ＝ −u)',
    btnModeDiffDir: 'DIFFERENT DIRECTION',
    svgLab2Aria: 'Interactive diagram comparing two vectors u and v',
    lab2InfoEqual:
      'Vectors u and v have equal length, parallel direction, and the same sense, so they are equal vectors (u ＝ v).',
    lab2InfoOpposite:
      'Vectors u and v have equal length and parallel direction, but opposite sense, so they are opposite vectors (v ＝ −u).',
    lab2InfoDiffDir:
      'Vectors u and v have different directions (slopes), so they are neither equal nor opposite.',

    // Section 3
    sec3Title: 'Worked Problem Examples',
    prob1Badge: 'PROBLEM 1 • VECTOR CHARACTERISTICS & DISPLACEMENT',
    prob1Title: 'Two-Leg Walk Using Displacement Vectors',
    prob1Desc:
      'A hiker starts at point A and walks 6 km east to point B, then turns and walks 8 km north to point C. What is the magnitude of the direct displacement vector AC?',
    solTitle: 'Step-by-Step Solution:',
    prob1Step1Lead: '1. Path A → B → C forms a right triangle with legs 6 km and 8 km.',
    prob1Step2Lead: '2. The magnitude of displacement AC is the hypotenuse:',
    prob1Step2Eq: '||AC||² ＝ 6² ＋ 8² ＝ 36 ＋ 64',
    prob1Step3Lead: '3. Therefore the magnitude of vector AC is ||AC|| ＝',

    prob2Badge: 'PROBLEM 2 • EQUAL AND OPPOSITE VECTORS',
    prob2Title: 'Identifying Equal and Opposite Vectors in a Parallelogram',
    prob2Desc:
      'In parallelogram ABCD, consider vectors AB, DC, and BA. Which vector is equal to AB, and which vector is opposite to AB?',
    prob2Step1Lead: '1. In a parallelogram, opposite sides are equal and parallel (AB ＝ DC with matching sense), so the vector equal to AB is',
    prob2Step2Lead: '2. The vector with the same magnitude and line of direction as AB but opposite sense is',
  },
};

export default function DianismataTheoria() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale] || I18N.el;

  const [mag, setMag] = useState(5);
  const [angleDeg, setAngleDeg] = useState(25);
  const [reverseSense, setReverseSense] = useState(false);
  const [compareMode, setCompareMode] = useState('equal');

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

  // Γεωμετρία SVG Εργαστηρίου 1 (διάνυσμα u με αρχή και βέλος)
  const vecLab1 = useMemo(() => {
    const lenPx = 28 + ((mag - 1) / 9) * 105;
    const rad = ((reverseSense ? angleDeg + 180 : angleDeg) * Math.PI) / 180;
    const cx = 210;
    const cy = 110;

    const startX = Number((cx - (lenPx / 2) * Math.cos(rad)).toFixed(1));
    const startY = Number((cy + (lenPx / 2) * Math.sin(rad)).toFixed(1));
    const endX = Number((cx + (lenPx / 2) * Math.cos(rad)).toFixed(1));
    const endY = Number((cy - (lenPx / 2) * Math.sin(rad)).toFixed(1));

    const headLen = 10;
    const leftWingX = Number((endX - headLen * Math.cos(rad - 0.42)).toFixed(1));
    const leftWingY = Number((endY + headLen * Math.sin(rad - 0.42)).toFixed(1));
    const rightWingX = Number((endX - headLen * Math.cos(rad + 0.42)).toFixed(1));
    const rightWingY = Number((endY + headLen * Math.sin(rad + 0.42)).toFixed(1));

    return {
      startX,
      startY,
      endX,
      endY,
      headPoints: `${endX},${endY} ${leftWingX},${leftWingY} ${rightWingX},${rightWingY}`,
    };
  }, [mag, angleDeg, reverseSense]);

  // Γεωμετρία SVG Εργαστηρίου 2 (σύγκριση δύο διανυσμάτων u και v)
  const vecLab2 = useMemo(() => {
  const len = 96;
  const uStart = { x: 85, y: 72 };
  const uEnd = { x: uStart.x + len, y: uStart.y };

  const makeArrowHead = (x, y, angleDeg) => {
    const rad = (angleDeg * Math.PI) / 180;
    const headLen = 10;
    // Στο SVG: +x δεξιά, +y κάτω -> dx = cos(rad), dy = sin(rad)
    const p1x = Number((x - headLen * Math.cos(rad - 0.42)).toFixed(1));
    const p1y = Number((y - headLen * Math.sin(rad - 0.42)).toFixed(1));
    const p2x = Number((x - headLen * Math.cos(rad + 0.42)).toFixed(1));
    const p2y = Number((y - headLen * Math.sin(rad + 0.42)).toFixed(1));
    return `${x},${y} ${p1x},${p1y} ${p2x},${p2y}`;
  };

  const uHead = makeArrowHead(uEnd.x, uEnd.y, 0);

  if (compareMode === 'equal') {
    const vStart = { x: 145, y: 132 };
    const vEnd = { x: vStart.x + len, y: vStart.y };
    return {
      uStart,
      uEnd,
      uHead,
      vStart,
      vEnd,
      vHead: makeArrowHead(vEnd.x, vEnd.y, 0),
      vColor: '#34d399',
    };
  }

  if (compareMode === 'opposite') {
    const vStart = { x: 241, y: 132 };
    const vEnd = { x: vStart.x - len, y: vStart.y };
    return {
      uStart,
      uEnd,
      uHead,
      vStart,
      vEnd,
      vHead: makeArrowHead(vEnd.x, vEnd.y, 180),
      vColor: '#f59e0b',
    };
  }

  // Διαφορετική διεύθυνση (κλίση −32° προς τα πάνω-δεξιά στο SVG)
  const vAngleDeg = -32;
  const vRad = (vAngleDeg * Math.PI) / 180;
  const vStart = { x: 135, y: 148 };
  const vEnd = {
    x: Number((vStart.x + len * Math.cos(vRad)).toFixed(1)),
    y: Number((vStart.y + len * Math.sin(vRad)).toFixed(1)),
  };

  return {
    uStart,
    uEnd,
    uHead,
    vStart,
    vEnd,
    vHead: makeArrowHead(vEnd.x, vEnd.y, vAngleDeg),
    vColor: '#38bdf8',
  };
  }, [compareMode]);

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/b-gymnasiou/24-dianismata`;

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
          href="/b-gymnasiou/24-dianismata-ask"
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
            1. ΜΟΝΟΜΕΤΡΑ & ΔΙΑΝΥΣΜΑΤΙΚΑ ΜΕΓΕΘΗ, ΧΑΡΑΚΤΗΡΙΣΤΙΚΑ & ΕΡΓΑΣΤΗΡΙΟ 1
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
              <div className="p-2 bg-white rounded-xl border border-amber-200 font-mono text-center font-bold text-amber-950 flex items-center justify-center flex-wrap gap-1.5 min-w-0">
                <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                  <span>||u|| ≥ 0</span>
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
                  <span>u ＝ v</span>
                  <span>•</span>
                  <span>w ＝ −u</span>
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
                  <label className="text-xs font-bold text-indigo-950 uppercase block truncate">
                    {toCleanUppercase(t.lblMagnitude)}
                  </label>
                  <div className="grid grid-cols-[32px_1fr_32px] items-center h-10 w-full gap-1">
                    <button
                      type="button"
                      onClick={(e) => handleStep(setMag, -1, 1, 10, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                    >
                      －
                    </button>
                    <div className="h-full flex items-center justify-center bg-indigo-50 rounded-lg border border-indigo-200 font-bold text-sm font-mono text-indigo-950">
                      {formatNumber(mag)}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleStep(setMag, 1, 1, 10, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                    >
                      ＋
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="vector-angle-slider"
                      className="text-xs font-bold text-indigo-950 uppercase block truncate"
                    >
                      {toCleanUppercase(t.lblAngleDir)}
                    </label>
                    <span className="text-xs font-mono font-bold text-indigo-700">
                      {`${formatNumber(angleDeg)}°`}
                    </span>
                  </div>
                  <input
                    id="vector-angle-slider"
                    type="range"
                    min="-60"
                    max="60"
                    step="5"
                    value={angleDeg}
                    onChange={(e) => setAngleDeg(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5 min-w-0">
                  <span className="text-xs font-bold text-indigo-950 uppercase block truncate">
                    {toCleanUppercase(t.lblSense)}
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setReverseSense(false)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-black border transition-all active:scale-95 break-words whitespace-normal leading-snug ${
                        !reverseSense
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {toCleanUppercase(t.btnSenseForward)}
                    </button>
                    <button
                      type="button"
                      onClick={() => setReverseSense(true)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-black border transition-all active:scale-95 break-words whitespace-normal leading-snug ${
                        reverseSense
                          ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {toCleanUppercase(t.btnSenseReverse)}
                    </button>
                  </div>
                </div>

                <div className="p-3.5 bg-white rounded-xl border border-slate-200 text-xs sm:text-sm font-mono space-y-2 text-slate-700 min-w-0 max-w-full overflow-hidden">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                    <span className="min-w-0">{t.lab1MagSummary}</span>
                    <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>||u|| ＝ {formatNumber(mag)}</span>
                    </strong>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                    <span className="min-w-0">{t.lab1DirSummary}</span>
                    <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>{`${formatNumber(angleDeg)}°`}</span>
                    </strong>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full text-emerald-700 font-bold break-words [overflow-wrap:anywhere]">
                    <span className="min-w-0">{t.lab1SenseSummary}</span>
                    <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                      {reverseSense ? t.senseReverseText : t.senseForwardText}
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
                      <span>{toCleanUppercase(t.badgeMag)}</span>
                      <span>{formatNumber(mag)}</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30 inline-flex items-center gap-1 whitespace-nowrap">
                      <span>{toCleanUppercase(t.badgeDir)}</span>
                      <span>{`${formatNumber(angleDeg)}°`}</span>
                    </span>
                  </div>
                </div>

                <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-2 sm:p-3 flex justify-center">
                  <svg
                    viewBox="0 0 420 205"
                    role="img"
                    aria-label={t.svgLab1Aria}
                    className="w-full max-w-[400px] h-auto max-h-[215px] mx-auto block select-none"
                  >
                    <line
                      x1="35"
                      y1="110"
                      x2="385"
                      y2="110"
                      stroke="#1e293b"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                    <line
                      x1="210"
                      y1="25"
                      x2="210"
                      y2="185"
                      stroke="#1e293b"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />

                    <line
                      x1={vecLab1.startX}
                      y1={vecLab1.startY}
                      x2={vecLab1.endX}
                      y2={vecLab1.endY}
                      stroke={reverseSense ? '#f59e0b' : '#38bdf8'}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    <polygon
                      points={vecLab1.headPoints}
                      fill={reverseSense ? '#f59e0b' : '#38bdf8'}
                    />

                    <circle cx={vecLab1.startX} cy={vecLab1.startY} r="4.5" fill="#ffffff" />
                    <text
                      x={vecLab1.startX}
                      y={vecLab1.startY + 16}
                      fill="#cbd5e1"
                      fontSize="11"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {isEn ? 'A' : 'Α'}
                    </text>

                    <text
                      x={vecLab1.endX}
                      y={vecLab1.endY - 10}
                      fill={reverseSense ? '#fde68a' : '#7dd3fc'}
                      fontSize="12"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {`u (||u|| = ${formatNumber(mag)})`}
                    </text>

                    <text
                      x="210"
                      y="194"
                      fill="#cbd5e1"
                      fontSize="11"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {`${toCleanUppercase(t.badgeMag)} ${formatNumber(mag)} • ${toCleanUppercase(t.badgeSense)} ${reverseSense ? '−' : '+'}`}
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
            2. ΙΣΑ & ΑΝΤΙΘΕΤΑ ΔΙΑΝΥΣΜΑΤΑ, ΠΙΝΑΚΑΣ & ΕΡΓΑΣΤΗΡΙΟ 2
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
            <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2 min-w-0">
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

          {/* Πίνακας Σύγκρισης Διανυσμάτων (w-full table-fixed) */}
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
                  { id: 'equal', label: t.btnModeEqual },
                  { id: 'opposite', label: t.btnModeOpposite },
                  { id: 'diffDir', label: t.btnModeDiffDir },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCompareMode(item.id)}
                    className={`py-2.5 px-3 rounded-xl font-black text-xs border transition-all active:scale-95 break-words whitespace-normal leading-snug ${
                      compareMode === item.id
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
  viewBox="0 0 400 190"
  role="img"
  aria-label={t.svgLab2Aria}
  className="w-full max-w-[380px] h-auto max-h-[200px] mx-auto block select-none"
>
  {/* Διάνυσμα u */}
  <line
    x1={vecLab2.uStart.x}
    y1={vecLab2.uStart.y}
    x2={vecLab2.uEnd.x}
    y2={vecLab2.uEnd.y}
    stroke="#38bdf8"
    strokeWidth="3.2"
    strokeLinecap="round"
  />
  <polygon points={vecLab2.uHead} fill="#38bdf8" />
  <circle cx={vecLab2.uStart.x} cy={vecLab2.uStart.y} r="4" fill="#ffffff" />
  <text
    x={(vecLab2.uStart.x + vecLab2.uEnd.x) / 2}
    y={vecLab2.uStart.y - 10}
    fill="#7dd3fc"
    fontSize="12"
    fontWeight="bold"
    textAnchor="middle"
  >
    u
  </text>

  {/* Διάνυσμα v */}
  <line
    x1={vecLab2.vStart.x}
    y1={vecLab2.vStart.y}
    x2={vecLab2.vEnd.x}
    y2={vecLab2.vEnd.y}
    stroke={vecLab2.vColor}
    strokeWidth="3.2"
    strokeLinecap="round"
  />
  <polygon points={vecLab2.vHead} fill={vecLab2.vColor} />
  <circle cx={vecLab2.vStart.x} cy={vecLab2.vStart.y} r="4" fill="#ffffff" />
  <text
    x={(vecLab2.vStart.x + vecLab2.vEnd.x) / 2 + 12}
    y={(vecLab2.vStart.y + vecLab2.vEnd.y) / 2 - 8}
    fill={vecLab2.vColor}
    fontSize="12"
    fontWeight="bold"
    textAnchor="middle"
  >
    v
  </text>
</svg>
                </div>

                <div className="p-3.5 bg-white/10 rounded-xl border border-white/10 text-xs sm:text-sm font-sans text-slate-200 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {compareMode === 'equal'
                    ? t.lab2InfoEqual
                    : compareMode === 'opposite'
                    ? t.lab2InfoOpposite
                    : t.lab2InfoDiffDir}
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
                  <span className="min-w-0">{t.prob1Step2Lead}</span>
                  <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>{t.prob1Step2Eq}</span>
                    <span>＝ 100.</span>
                  </strong>
                </div>
                <div className="text-emerald-700 font-bold flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob1Step3Lead}</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <Radical>100</Radical>
                    <span>＝ 10 km.</span>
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
                    <span>{isEn ? 'DC.' : 'ΔΓ.'}</span>
                  </strong>
                </div>
                <div className="text-emerald-700 font-bold flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob2Step2Lead}</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>{isEn ? 'BA (＝ −AB).' : 'ΒΑ (＝ −ΑΒ).'}</span>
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