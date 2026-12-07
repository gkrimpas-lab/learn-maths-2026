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
    pageTitle: "Περιγραφή Μετασχηματισμών σε Μοτίβα & Πλακοστρώσεις, Δημιουργία Πλακόστρωσης & Περιστροφική Συμμετρία | Β' Γυμνασίου",
    pageDesc:
      'Αναγνώριση και περιγραφή μετασχηματισμών σε γεωμετρικά μοτίβα, σχέδια, έργα τέχνης και πλακοστρώσεις, δημιουργία πλακόστρωσης, περιστροφική συμμετρία και προβλήματα στη Β Γυμνασίου.',
    navGrade: "Β' Γυμνασίου",
    exercisesBtn: 'ΑΣΚΗΣΕΙΣ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Περιγραφή Μετασχηματισμών & Πλακοστρώσεις',
    bannerBadge: "ΚΕΦΑΛΑΙΟ 08 • Β' ΓΥΜΝΑΣΙΟΥ • ΘΕΩΡΙΑ & ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ",
    bannerTitle: 'Περιγραφή Μετασχηματισμών, Πλακοστρώσεις & Περιστροφική Συμμετρία',
    bannerSubtitle:
      'Εξερευνούμε διαδραστικά πώς αναγνωρίζουμε και περιγράφουμε μετασχηματισμούς σε μοτίβα, σχέδια και έργα τέχνης, πώς δημιουργούμε πλακοστρώσεις και πότε ένα σχήμα έχει περιστροφική συμμετρία.',

    // Ενότητα 1
    sec1Title: 'Μετασχηματισμοί σε Μοτίβα, Έργα Τέχνης & Πλακοστρώσεις',
    card1Badge: '1. ΠΕΡΙΓΡΑΦΗ ΜΕΤΑΣΧΗΜΑΤΙΣΜΩΝ',
    card1Title: 'Παράλληλη Μεταφορά, Στροφή & Συμμετρία',
    card1Text:
      'Σε ένα γεωμετρικό μοτίβο, σχέδιο ή έργο τέχνης, επαναλαμβανόμενα στοιχεία συνδέονται με παράλληλη μεταφορά (κατά διάνυσμα), στροφή (γύρω από κέντρο κατά γωνία) ή αξονική/κεντρική συμμετρία.',
    card2Badge: '2. ΤΙ ΕΙΝΑΙ ΠΛΑΚΟΣΤΡΩΣΗ',
    card2Title: 'Κάλυψη Επιπέδου χωρίς Κενά & Επικαλύψεις',
    card2Text:
      'Πλακόστρωση ονομάζεται η κάλυψη του επιπέδου με ένα ή περισσότερα γεωμετρικά σχήματα (πλακίδια) ώστε να μην μένουν κενά και να μην υπάρχουν επικαλύψεις.',
    card3Badge: '3. ΔΗΜΙΟΥΡΓΙΑ ΠΛΑΚΟΣΤΡΩΣΗΣ',
    card3Title: 'Γωνίες γύρω από Κάθε Κορυφή = 360°',
    card3Text:
      'Για να συναντώνται αρμονικά πλακίδια σε μια κορυφή χωρίς κενά ή επικαλύψεις, το άθροισμα των εσωτερικών γωνιών που συναντώνται εκεί πρέπει να είναι 360° (π.χ. 6 ισόπλευρα τρίγωνα των 60°, 4 τετράγωνα των 90°, 3 κανονικά εξάγωνα των 120°).',
    card4Badge: '4. ΠΕΡΙΣΤΡΟΦΙΚΗ ΣΥΜΜΕΤΡΙΑ',
    card4Title: 'Ταύτιση με Στροφή μικρότερη από 360°',
    card4Text:
      'Ένα σχήμα έχει περιστροφική συμμετρία αν περιστρέφεται γύρω από ένα κέντρο Ο κατά γωνία μικρότερη από 360° και ταυτίζεται με τον εαυτό του (τάξη n, γωνία 360° / n).',

    lab1Title:
      '🛠️ Εργαστήριο 1: Δημιουργία Πλακόστρωσης με Επανάληψη Σχημάτων',
    lblTileShape: 'ΕΠΙΛΟΓΗ ΣΧΗΜΑΤΟΣ / ΜΟΤΙΒΟΥ',
    tileChevron: 'ΔΙΠΛΟ ΒΕΛΟΣ / ΚΥΜΑ (60° • 6 ΣΤΗΝ ΚΟΡΥΦΗ)',
    tileRhombus: 'ΡΟΜΒΟΙ ΠΛΑΚΟΣΤΡΩΣΗΣ (120° & 60°)',
    tileHex: 'ΚΑΝΟΝΙΚΑ ΕΞΑΓΩΝΑ (120° • 3 ΣΤΗΝ ΚΟΡΥΦΗ)',
    tileSquare: 'ΤΕΤΡΑΓΩΝΑ (90° • 4 ΣΤΗΝ ΚΟΡΥΦΗ)',
    lblTileCount: 'ΠΛΗΘΟΣ ΕΠΑΝΑΛΗΨΕΩΝ ΣΧΗΜΑΤΟΣ (1 – 24)',
    lab1VisualHeader: 'ΠΛΑΚΟΣΤΡΩΣΗ & ΕΠΑΝΑΛΑΜΒΑΝΟΜΕΝΑ ΣΧΗΜΑΤΑ',
    svgLab1Aria: 'Διαδραστικό διάγραμμα δημιουργίας πλακόστρωσης με προσθήκη ίδιων γεωμετρικών σχημάτων',
    badgeTileCount: 'ΣΧΗΜΑΤΑ:',
    lab1OkMsg:
      'Καθώς αυξάνεις το πλήθος στο slider, προστίθενται περισσότερα ίδια σχήματα που εφαρμόζουν αρμονικά το ένα δίπλα στο άλλο χωρίς κενά και επικαλύψεις.',

    // Ενότητα 2
    sec2Title: 'Περιστροφική Συμμετρία σε Σχήματα & Μοτίβα',
    prop1Title: 'Τάξη Περιστροφικής Συμμετρίας (n) & Γωνία Στροφής',
    prop1Text:
      'Αν ένα σχήμα ταυτίζεται με τον εαυτό του n φορές μέσα σε μια πλήρη στροφή 360°, λέμε ότι έχει περιστροφική συμμετρία τάξης n και η μικρότερη θετική γωνία περιστροφής του είναι 360° / n.',
    prop2Title: 'Σύνδεση με την Κεντρική Συμμετρία (180°)',
    prop2Text:
      'Όταν μια γωνία περιστροφικής συμμετρίας είναι 180° (δηλαδή το n είναι άρτιος αριθμός, όπως n ＝ 2 ή n ＝ 4 ή n ＝ 6), το σχήμα έχει και κέντρο συμμετρίας.',

    tableHeaders: [
      'ΣΧΗΜΑ / ΜΟΤΙΒΟ',
      'ΓΩΝΙΑ ΕΣΩΤΕΡΙΚΗ / ΣΤΡΟΦΗΣ',
      'ΠΛΑΚΟΣΤΡΩΣΗ / ΤΑΞΗ n',
      'ΣΥΜΠΕΡΑΣΜΑ',
    ],
    tableRows: [
      ['Ισόπλευρο τρίγωνο', 'Εσωτερική γωνία 60° • Στροφή 120°', 'Πλακίδιο πλακόστρωσης • Τάξη n ＝ 3', 'Καλύπτει επίπεδο (6 × 60° ＝ 360°)'],
      ['Τετράγωνο', 'Εσωτερική γωνία 90° • Στροφή 90°', 'Πλακίδιο πλακόστρωσης • Τάξη n ＝ 4', 'Καλύπτει επίπεδο & έχει κέντρο'],
      ['Κανονικό εξάγωνο', 'Εσωτερική γωνία 120° • Στροφή 60°', 'Πλακίδιο πλακόστρωσης • Τάξη n ＝ 6', 'Καλύπτει επίπεδο & έχει κέντρο'],
      ['Κανονικό πεντάγωνο', 'Εσωτερική γωνία 108° • Στροφή 72°', 'Όχι μόνο του • Τάξη n ＝ 5', '360° δεν διαιρείται με 108°'],
    ],

    lab2Title:
      '🛠️ Εργαστήριο 2: Περιστροφική Συμμετρία Κανονικού Σχήματος',
    lblPolySides: 'ΠΛΗΘΟΣ ΠΛΕΥΡΩΝ / ΣΥΜΜΕΤΡΙΩΝ (n)',
    lblTurnAngle: 'ΓΩΝΙΑ ΠΕΡΙΣΤΡΟΦΗΣ (ΜΟΙΡΕΣ • ΒΗΜΑ 1°)',
    svgLab2Aria: 'Διαδραστικό διάγραμμα περιστροφικής συμμετρίας κανονικού σχήματος γύρω από το κέντρο του',
    lab2InfoLead: 'Για n ＝',
    lab2InfoMid: 'η βασική γωνία περιστροφικής συμμετρίας είναι',
    lab2InfoEnd: 'Στις 360° το σχήμα ταυτίζεται με τον εαυτό του',

    // Ενότητα 3
    sec3Title: 'Παραδείγματα με Προβλήματα',
    prob1Badge: 'ΠΡΟΒΛΗΜΑ 1 • ΔΗΜΙΟΥΡΓΙΑ ΠΛΑΚΟΣΤΡΩΣΗΣ & ΓΩΝΙΕΣ',
    prob1Title: 'Πόσα Κανονικά Εξάγωνα Συναντώνται σε Μια Κορυφή Πλακόστρωσης;',
    prob1Desc:
      'Σε μια πλακόστρωση με ίσα κανονικά εξάγωνα, κάθε εσωτερική γωνία του εξαγώνου είναι 120°. Πόσα κανονικά εξάγωνα συναντώνται σε κάθε κορυφή ώστε να καλύπτεται πλήρως η γωνία των 360°;',
    solTitle: 'Αναλυτική Λύση:',
    prob1Step1Lead: '1. Γύρω από μια κορυφή πλακόστρωσης το πλήρες άνοιγμα είναι 360°.',
    prob1Step2Lead: '2. Διαιρούμε τη συνολική γωνία των 360° με την εσωτερική γωνία του κανονικού εξαγώνου (120°):',

    prob2Badge: 'ΠΡΟΒΛΗΜΑ 2 • ΠΕΡΙΣΤΡΟΦΙΚΗ ΣΥΜΜΕΤΡΙΑ ΣΕ ΣΧΕΔΙΟ',
    prob2Title: 'Γωνία Περιστροφικής Συμμετρίας σε Έργο με 8 Ισότιμους Κλάδους',
    prob2Desc:
      'Ένα διακοσμητικό σχέδιο αποτελείται από 8 ίσους κλάδους συμμετρικά διαταγμένους γύρω από το κέντρο του. Ποια είναι η μικρότερη θετική γωνία κατά την οποία μπορούμε να το περιστρέψουμε ώστε να ταυτιστεί με τον εαυτό του;',
    solTitle: 'Αναλυτική Λύση:',
    prob2Step1Lead: '1. Το σχέδιο επαναλαμβάνεται 8 φορές σε μια πλήρη στροφή 360° (τάξη n ＝ 8).',
    prob2Step2Lead: '2. Μικρότερη γωνία περιστροφικής συμμετρίας:',
  },
  en: {
    pageTitle: 'Describing Transformations in Patterns & Tessellations, Creating Tessellations & Rotational Symmetry | Grade 8',
    pageDesc:
      'Identifying and describing transformations in geometric patterns, designs, artworks, and tessellations, creating tessellations, rotational symmetry, and problems for Grade 8.',
    navGrade: 'Grade 8',
    exercisesBtn: 'EXERCISES',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Describing Transformations & Tessellations',
    bannerBadge: 'CHAPTER 08 • 8TH GRADE • THEORY & INTERACTIVE LAB',
    bannerTitle: 'Describing Transformations, Tessellations & Rotational Symmetry',
    bannerSubtitle:
      'Explore interactively how to recognize and describe transformations in patterns, designs, and artworks, how to create tessellations, and when a figure has rotational symmetry.',

    // Section 1
    sec1Title: 'Transformations in Patterns, Artworks & Tessellations',
    card1Badge: '1. DESCRIBING TRANSFORMATIONS',
    card1Title: 'Translation, Rotation & Symmetry',
    card1Text:
      'In a geometric pattern, design, or artwork, repeated motifs relate through translation (by a vector), rotation (around a center by an angle), or axial/central symmetry.',
    card2Badge: '2. WHAT IS A TESSELLATION',
    card2Title: 'Tiling the Plane Without Gaps or Overlaps',
    card2Text:
      'A tessellation (tiling) covers the plane using one or more geometric shapes (tiles) with no gaps and no overlaps.',
    card3Badge: '3. CREATING A TESSELLATION',
    card3Title: 'Vertex Angle Sum = 360°',
    card3Text:
      'For tiles meeting at a vertex to fit with no gaps or overlaps, their interior angles at that vertex must sum to 360° (e.g., 6 equilateral triangles of 60°, 4 squares of 90°, 3 regular hexagons of 120°).',
    card4Badge: '4. ROTATIONAL SYMMETRY',
    card4Title: 'Matching Itself in Less Than 360°',
    card4Text:
      'A figure has rotational symmetry if rotating it around a center O by an angle less than 360° maps it onto itself (order n, angle 360° / n).',

    lab1Title:
      '🛠️ Lab 1: Creating a Tessellation by Repeating Shapes',
    lblTileShape: 'SELECT SHAPE / MOTIF',
    tileChevron: 'CHEVRON / WAVE TILE (60° • 6 AT VERTEX)',
    tileRhombus: 'TESSELLATION RHOMBI (120° & 60°)',
    tileHex: 'REGULAR HEXAGONS (120° • 3 AT VERTEX)',
    tileSquare: 'SQUARES (90° • 4 AT VERTEX)',
    lblTileCount: 'NUMBER OF REPEATED SHAPES (1 – 24)',
    lab1VisualHeader: 'TESSELLATION & REPEATED SHAPES',
    svgLab1Aria: 'Interactive tessellation diagram adding identical geometric shapes',
    badgeTileCount: 'SHAPES:',
    lab1OkMsg:
      'As you move the slider, more identical shapes are added side by side with no gaps and no overlaps.',

    // Section 2
    sec2Title: 'Rotational Symmetry in Shapes & Patterns',
    prop1Title: 'Order of Rotational Symmetry (n) & Rotation Angle',
    prop1Text:
      'If a figure maps onto itself n times in a full 360° turn, it has rotational symmetry of order n, and its smallest positive angle of rotation is 360° / n.',
    prop2Title: 'Connection to Central Symmetry (180°)',
    prop2Text:
      'Whenever a rotational symmetry angle is 180° (meaning n is even, such as n ＝ 2, n ＝ 4, or n ＝ 6), the figure also has a center of symmetry.',

    tableHeaders: [
      'SHAPE / PATTERN',
      'INTERIOR / TURN ANGLE',
      'TESSELLATION / ORDER n',
      'TAKEAWAY',
    ],
    tableRows: [
      ['Equilateral triangle', 'Interior 60° • Turn 120°', 'Tessellates • Order n ＝ 3', 'Covers plane (6 × 60° ＝ 360°)'],
      ['Square', 'Interior 90° • Turn 90°', 'Tessellates • Order n ＝ 4', 'Covers plane & has center'],
      ['Regular hexagon', 'Interior 120° • Turn 60°', 'Tessellates • Order n ＝ 6', 'Covers plane & has center'],
      ['Regular pentagon', 'Interior 108° • Turn 72°', 'Not alone • Order n ＝ 5', '360° is not divisible by 108°'],
    ],

    lab2Title:
      '🛠️ Lab 2: Rotational Symmetry of a Regular Figure',
    lblPolySides: 'NUMBER OF SIDES / SYMMETRIES (n)',
    lblTurnAngle: 'ROTATION ANGLE (DEGREES • 1° STEP)',
    svgLab2Aria: 'Interactive diagram of rotational symmetry of a regular figure around its center',
    lab2InfoLead: 'For n ＝',
    lab2InfoMid: 'the basic rotational symmetry angle is',
    lab2InfoEnd: 'In 360° the figure matches itself',

    // Section 3
    sec3Title: 'Worked Problem Examples',
    prob1Badge: 'PROBLEM 1 • CREATING A TESSELLATION & ANGLES',
    prob1Title: 'How Many Regular Hexagons Meet at a Tessellation Vertex?',
    prob1Desc:
      'In a tessellation made of congruent regular hexagons, each interior angle of a hexagon is 120°. How many regular hexagons meet at each vertex to complete 360°?',
    solTitle: 'Step-by-Step Solution:',
    prob1Step1Lead: '1. Around a tessellation vertex, a full turn is 360°.',
    prob1Step2Lead: '2. Divide 360° by the interior angle of a regular hexagon (120°):',

    prob2Badge: 'PROBLEM 2 • ROTATIONAL SYMMETRY IN A DESIGN',
    prob2Title: 'Rotational Symmetry Angle of an 8-Branch Design',
    prob2Desc:
      'A decorative design consists of 8 identical branches symmetrically arranged around its center. What is the smallest positive angle by which we can rotate it to map onto itself?',
    solTitle: 'Step-by-Step Solution:',
    prob2Step1Lead: '1. The design repeats 8 times in a full 360° rotation (order n ＝ 8).',
    prob2Step2Lead: '2. Smallest rotational symmetry angle:',
  },
};

export default function PerigrafiMetasximatismonTheoria() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale] || I18N.el;

  const [tileMode, setTileMode] = useState('chevron');
  const [tileCount, setTileCount] = useState(4);

  const [orderN, setOrderN] = useState(6);
  const [turnDeg, setTurnDeg] = useState(60);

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

  // Εργαστήριο 1: Δημιουργία πλακόστρωσης χωρίς κενά έως 24 σχήματα
  const lab1Data = useMemo(() => {
    const count = Math.max(1, Math.min(24, Number(tileCount) || 1));
    const items = [];
    const cols = 8;

    if (tileMode === 'chevron') {
      // Επαναλαμβανόμενα κεκλιμένα πλακίδια / κύματα που εφάπτονται απόλυτα χωρίς κενά
      const w = 36;
      const h = 34;
      const skew = 10;
      const startX = 64;
      const startY = 44;

      for (let i = 0; i < count; i++) {
        const row = Math.floor(i / cols);
        const col = i % cols;
        const x0 = startX + col * w;
        const y0 = startY + row * h;

        // Κάθε κομμάτι έχει πάνω πλευρά [x0, x0+w] και κάτω πλευρά [x0+skew, x0+w+skew]
        // ώστε το διπλανό κομμάτι στο col+1 να κουμπώνει ακριβώς δίπλα του χωρίς κενό
        const pts = `${x0},${y0} ${x0 + w},${y0} ${x0 + w + skew},${y0 + h} ${x0 + skew},${y0 + h}`;
        items.push({
          key: `chev-${i}`,
          points: pts,
          fill: (row + col) % 2 === 0 ? '#0284c7' : '#0d9488',
          stroke: '#bae6fd',
        });
      }
    } else if (tileMode === 'rhombus') {
      // Ρόμβοι που κουμπώνουν πλευρά-πλευρά χωρίς κενά
      const rx = 20;
      const ry = 13;
      const startX = 64;
      const startY = 42;

      for (let i = 0; i < count; i++) {
        const row = Math.floor(i / cols);
        const col = i % cols;
        const cx = startX + col * (2 * rx) + (row % 2 === 1 ? rx : 0);
        const cy = startY + row * ry;

        const pts = `${cx},${cy - ry} ${cx + rx},${cy} ${cx},${cy + ry} ${cx - rx},${cy}`;
        items.push({
          key: `rhom-${i}`,
          points: pts,
          fill: (row + col) % 2 === 0 ? '#7c3aed' : '#d97706',
          stroke: '#ddd6fe',
        });
      }
    } else if (tileMode === 'hex') {
      // Κανονικά εξάγωνα σε συνεχές πλέγμα χωρίς κενά
      const rHex = 15;
      const dxHex = 1.5 * rHex;
      const dyHex = Math.sqrt(3) * rHex;
      const startX = 68;
      const startY = 52;

      for (let i = 0; i < count; i++) {
        const row = Math.floor(i / cols);
        const col = i % cols;
        const cx = startX + col * dxHex;
        const cy = startY + row * dyHex + (col % 2 === 1 ? dyHex / 2 : 0);

        const pts = [];
        for (let k = 0; k < 6; k++) {
          const ang = (Math.PI / 3) * k;
          const px = Number((cx + rHex * Math.cos(ang)).toFixed(1));
          const py = Number((cy + rHex * Math.sin(ang)).toFixed(1));
          pts.push(`${px},${py}`);
        }
        items.push({
          key: `hex-${i}`,
          points: pts.join(' '),
          fill: (row + col) % 2 === 0 ? '#0f766e' : '#2563eb',
          stroke: '#99f6e4',
        });
      }
    } else {
      // Τετράγωνα σε συνεχές πλέγμα χωρίς κενά
      const size = 32;
      const startX = 76;
      const startY = 44;

      for (let i = 0; i < count; i++) {
        const row = Math.floor(i / cols);
        const col = i % cols;
        const x0 = startX + col * size;
        const y0 = startY + row * size;

        items.push({
          key: `sq-${i}`,
          points: `${x0},${y0} ${x0 + size},${y0} ${x0 + size},${y0 + size} ${x0},${y0 + size}`,
          fill: (row + col) % 2 === 0 ? '#1d4ed8' : '#059669',
          stroke: '#93c5fd',
        });
      }
    }

    return { count, items };
  }, [tileMode, tileCount]);

  // Εργαστήριο 2: Κανονικό πολύγωνο τάξης n στραμμένο κατά turnDeg
  const lab2Data = useMemo(() => {
    const cx = 220;
    const cy = 114;
    const r = 52;
    const baseAngleDeg = Math.round(360 / orderN);
    const rad = (-turnDeg * Math.PI) / 180;

    const pts = [];
    for (let i = 0; i < orderN; i++) {
      const theta = -Math.PI / 2 + (2 * Math.PI * i) / orderN + rad;
      const x = Number((cx + r * Math.cos(theta)).toFixed(1));
      const y = Number((cy + r * Math.sin(theta)).toFixed(1));
      pts.push(`${x},${y}`);
    }

    return { cx, cy, baseAngleDeg, points: pts.join(' ') };
  }, [orderN, turnDeg]);

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/b-gymnasiou/29-perigrafi-metasximatismon`;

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
          href="/b-gymnasiou/29-perigrafi-metasximatismon-ask"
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
            1. ΜΕΤΑΣΧΗΜΑΤΙΣΜΟΙ ΣΕ ΜΟΤΙΒΑ, ΠΛΑΚΟΣΤΡΩΣΕΙΣ & ΕΡΓΑΣΤΗΡΙΟ 1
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
            </div>
          </div>

          {/* ΕΡΓΑΣΤΗΡΙΟ 1: ΠΛΑΚΟΣΤΡΩΣΗ */}
          <div className="pt-2 space-y-5 min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
              {t.lab1Title}
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-4 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
                <div className="space-y-1.5 min-w-0">
                  <span className="text-xs font-bold text-indigo-950 uppercase block truncate">
                    {toCleanUppercase(t.lblTileShape)}
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { id: 'chevron', label: t.tileChevron },
                      { id: 'rhombus', label: t.tileRhombus },
                      { id: 'hex', label: t.tileHex },
                      { id: 'square', label: t.tileSquare },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTileMode(item.id)}
                        className={`py-2 px-3 rounded-xl font-black text-xs border transition-all active:scale-95 break-words whitespace-normal leading-snug ${
                          tileMode === item.id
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
                      htmlFor="tessellation-count-slider"
                      className="text-xs font-bold text-indigo-950 uppercase block truncate"
                    >
                      {toCleanUppercase(t.lblTileCount)}
                    </label>
                    <span className="text-xs font-mono font-bold text-indigo-700">
                      {formatNumber(lab1Data.count)}
                    </span>
                  </div>
                  <div className="grid grid-cols-[32px_1fr_32px] items-center h-10 w-full gap-1">
                    <button
                      type="button"
                      onClick={(e) => handleStep(setTileCount, -1, 1, 24, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                    >
                      －
                    </button>
                    <div className="h-full flex items-center justify-center bg-indigo-50 rounded-lg border border-indigo-200 font-bold text-sm font-mono text-indigo-950">
                      {formatNumber(lab1Data.count)}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleStep(setTileCount, 1, 1, 24, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                    >
                      ＋
                    </button>
                  </div>
                  <input
                    id="tessellation-count-slider"
                    type="range"
                    min="1"
                    max="24"
                    step="1"
                    value={tileCount}
                    onChange={(e) => setTileCount(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-slate-900 text-white space-y-4 shadow-md font-mono min-w-0 overflow-hidden">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs uppercase tracking-wider text-indigo-300 font-bold font-sans">
                    {toCleanUppercase(t.lab1VisualHeader)}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 font-sans text-xs font-black inline-flex items-center gap-1 whitespace-nowrap">
                    <span>{toCleanUppercase(t.badgeTileCount)}</span>
                    <span>{`${formatNumber(lab1Data.count)} / 24`}</span>
                  </span>
                </div>

                <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-2 sm:p-3 flex justify-center">
                  <svg
                    viewBox="0 0 440 230"
                    role="img"
                    aria-label={t.svgLab1Aria}
                    className="w-full max-w-[420px] h-auto max-h-[240px] mx-auto block select-none"
                  >
                    {lab1Data.items.map((item) => (
                      <polygon
                        key={item.key}
                        points={item.points}
                        fill={item.fill}
                        fillOpacity="0.85"
                        stroke={item.stroke}
                        strokeWidth="1.8"
                      />
                    ))}
                  </svg>
                </div>

                <div className="p-3.5 bg-white/10 rounded-xl border border-white/10 text-xs sm:text-sm font-sans text-slate-200 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {t.lab1OkMsg}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            2. ΠΕΡΙΣΤΡΟΦΙΚΗ ΣΥΜΜΕΤΡΙΑ, ΠΙΝΑΚΑΣ & ΕΡΓΑΣΤΗΡΙΟ 2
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

          {/* Πίνακας Πλακοστρώσεων & Περιστροφικής Συμμετρίας (w-full table-fixed) */}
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

          {/* ΕΡΓΑΣΤΗΡΙΟ 2: ΠΕΡΙΣΤΡΟΦΙΚΗ ΣΥΜΜΕΤΡΙΑ */}
          <div className="pt-2 space-y-5 min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
              {t.lab2Title}
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-4 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
                <div className="space-y-1.5 min-w-0">
                  <label className="text-xs font-bold text-indigo-950 uppercase block truncate">
                    {toCleanUppercase(t.lblPolySides)}
                  </label>
                  <div className="grid grid-cols-[32px_1fr_32px] items-center h-10 w-full gap-1">
                    <button
                      type="button"
                      onClick={(e) => handleStep(setOrderN, -1, 3, 10, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                    >
                      －
                    </button>
                    <div className="h-full flex items-center justify-center bg-indigo-50 rounded-lg border border-indigo-200 font-bold text-sm font-mono text-indigo-950">
                      {formatNumber(orderN)}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleStep(setOrderN, 1, 3, 10, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                    >
                      ＋
                    </button>
                  </div>
                </div>

                <div className="space-y-2 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="rot-sym-slider"
                      className="text-xs font-bold text-indigo-950 uppercase block truncate"
                    >
                      {toCleanUppercase(t.lblTurnAngle)}
                    </label>
                    <span className="text-xs font-mono font-bold text-indigo-700">
                      {`${formatNumber(turnDeg)}°`}
                    </span>
                  </div>
                  <input
                    id="rot-sym-slider"
                    type="range"
                    min="0"
                    max="360"
                    step="1"
                    value={turnDeg}
                    onChange={(e) => setTurnDeg(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-slate-900 text-white space-y-4 shadow-md font-mono min-w-0 overflow-hidden">
                <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-2 sm:p-3 flex justify-center">
                  <svg
                    viewBox="0 0 440 228"
                    role="img"
                    aria-label={t.svgLab2Aria}
                    className="w-full max-w-[420px] h-auto max-h-[238px] mx-auto block select-none"
                  >
                    <polygon
                      points={lab2Data.points}
                      fill="#1e1b4b"
                      fillOpacity="0.65"
                      stroke="#34d399"
                      strokeWidth="2.5"
                    />
                    <circle cx={lab2Data.cx} cy={lab2Data.cy} r="4.5" fill="#f59e0b" />
                  </svg>
                </div>

                <div className="p-3.5 bg-white/10 rounded-xl border border-white/10 text-xs sm:text-sm font-sans text-slate-200 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {`${t.lab2InfoLead} ${formatNumber(orderN)}, ${t.lab2InfoMid} ${formatNumber(lab2Data.baseAngleDeg)}°. ${t.lab2InfoEnd} (${formatNumber(orderN)} × ${formatNumber(lab2Data.baseAngleDeg)}° ＝ 360°).`}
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
                <div className="text-emerald-700 font-bold flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob1Step2Lead}</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <Frac num="360°" den="120°" small />
                    <span>＝ 3 εξάγωνα.</span>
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
                    <Frac num="360°" den="8" small />
                    <span>＝ 45°.</span>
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