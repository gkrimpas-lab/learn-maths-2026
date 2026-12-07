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
    pageTitle: "Μετασχηματισμός Στροφής: Κέντρο, Γωνία & Φορά Περιστροφής, Ισότητα Σχημάτων | Β' Γυμνασίου",
    pageDesc:
      'Έννοια του μετασχηματισμού της στροφής, κέντρο και γωνία στροφής, φορά περιστροφής, εύρεση κέντρου και γωνίας στροφής και ισότητα σχημάτων στη Β Γυμνασίου.',
    navGrade: "Β' Γυμνασίου",
    exercisesBtn: 'ΑΣΚΗΣΕΙΣ',
    breadcrumbHome: 'Αρχική',
    breadcrumbGrade: "Β' Γυμνασίου",
    breadcrumbTopic: 'Μετασχηματισμός Στροφής',
    bannerBadge: "ΚΕΦΑΛΑΙΟ 07 • Β' ΓΥΜΝΑΣΙΟΥ • ΘΕΩΡΙΑ & ΔΙΑΔΡΑΣΤΙΚΟ ΕΡΓΑΣΤΗΡΙΟ",
    bannerTitle: 'Μετασχηματισμός Στροφής: Κέντρο, Γωνία & Φορά Περιστροφής, Ισότητα Σχημάτων',
    bannerSubtitle:
      'Εξερευνούμε διαδραστικά τον μετασχηματισμό της στροφής γύρω από κέντρο Ο κατά γωνία φ, τη φορά περιστροφής, τον τρόπο εύρεσης κέντρου και γωνίας στροφής και την ισότητα των σχημάτων.',

    // Ενότητα 1
    sec1Title: 'Έννοια της Στροφής, Χαρακτηριστικά & Ισότητα Σχημάτων',
    card1Badge: '1. ΜΕΤΑΣΧΗΜΑΤΙΣΜΟΣ ΣΤΡΟΦΗΣ',
    card1Title: 'Κέντρο Ο, Γωνία φ & Φορά',
    card1Text:
      'Στροφή γύρω από σταθερό σημείο Ο (κέντρο στροφής) κατά γωνία μέτρου φ και καθορισμένη φορά φέρνει κάθε σημείο Μ σε θέση Μ′ ώστε ΟΜ′ ＝ ΟΜ και η γωνία ΜΟΜ′ να έχει μέτρο φ.',
    card2Badge: '2. ΦΟΡΑ ΠΕΡΙΣΤΡΟΦΗΣ',
    card2Title: 'Θετική (+) ή Αρνητική (−) Φορά',
    card2Text:
      'Στη γεωμετρία και τα μαθηματικά, η αριστερόστροφη φορά (αντίθετη των δεικτών του ρολογιού) θεωρείται θετική (+), ενώ η δεξιόστροφη φορά (ίδια με τους δείκτες του ρολογιού) θεωρείται αρνητική (−).',
    card3Badge: '3. ΙΣΟΤΗΤΑ ΣΧΗΜΑΤΩΝ',
    card3Title: 'Η Στροφή Είναι Ισομετρία',
    card3Text:
      'Η στροφή διατηρεί τις αποστάσεις ανάμεσα σε κάθε ζεύγος σημείων, άρα διατηρεί τα μήκη των πλευρών, τα μέτρα των γωνιών και το εμβαδόν. Το σχήμα που προκύπτει είναι ίσο με το αρχικό.',
    card4Badge: '4. ΕΥΡΕΣΗ ΚΕΝΤΡΟΥ & ΓΩΝΙΑΣ',
    card4Title: 'Πώς Βρίσκουμε Κέντρο & Γωνία;',
    card4Text:
      'Το κέντρο στροφής Ο ισαπέχει από κάθε σημείο Μ και την εικόνα του Μ′ (ΟΜ ＝ ΟΜ′). Η γωνία στροφής είναι η γωνία ΜΟΜ′ (με την αντίστοιχη φορά από το Μ στο Μ′).',

    lab1Title:
      '🛠️ Εργαστήριο 1: Στροφή Σχήματος ΑΒΓ γύρω από το Κέντρο Ο κατά Γωνία φ',
    lblAngleDeg: 'ΓΩΝΙΑ ΣΤΡΟΦΗΣ φ (ΜΟΙΡΕΣ • ΒΗΜΑ 1°)',
    lblDirMode: 'ΦΟΡΑ ΠΕΡΙΣΤΡΟΦΗΣ',
    btnCounterClockwise: 'ΑΡΙΣΤΕΡΟΣΤΡΟΦΗ (+)',
    btnClockwise: 'ΔΕΞΙΟΣΤΡΟΦΗ (−)',
    btnResetRot: 'ΕΠΑΝΑΦΟΡΑ (60°)',
    lab1VisualHeader: 'ΑΡΧΙΚΟ ΑΒΓ & ΣΤΡΑΜΜΕΝΟ Α′Β′Γ′ ΓΥΡΩ ΑΠΟ Ο',
    svgLab1Aria: 'Διαδραστικό διάγραμμα μετασχηματισμού στροφής τριγώνου ΑΒΓ γύρω από κέντρο Ο',
    badgeAngle: 'ΓΩΝΙΑ φ:',
    lab1DistRule: 'Ισότητα αποστάσεων από το κέντρο Ο:',
    lab1CongruenceRule: 'Ισότητα σχημάτων:',
    lab1Note:
      'Κάθε κορυφή του τριγώνου διαγράφει κυκλικό τόξο με κέντρο το Ο και ακτίνα ίση με την απόστασή της από το Ο, κατά γωνία μέτρου |φ|.',

    // Ενότητα 2
    sec2Title: 'Εύρεση Κέντρου & Γωνίας Στροφής — Σύγκριση',
    prop1Title: 'Εύρεση του Κέντρου Στροφής Ο',
    prop1Text:
      'Αν γνωρίζουμε δύο ζεύγη αντίστοιχων σημείων (Α → Α′ και Β → Β′), το κέντρο στροφής Ο βρίσκεται στη μεσοκάθετο του ΑΑ′ και στη μεσοκάθετο του ΒΒ′ (ή στην τομή των μεσοκαθέτων τους).',
    prop2Title: 'Εύρεση του Μέτρου & της Φοράς της Γωνίας Στροφής',
    prop2Text:
      'Η γωνία στροφής ορίζεται από την ακτίνα ΟΜ προς την ακτίνα ΟΜ′. Το μέτρο της είναι το μέτρο της γωνίας ΜΟΜ′ (π.χ. 90°, 180°) και η φορά της δείχνει αν η περιστροφή έγινε αριστερόστροφα ή δεξιόστροφα.',

    tableHeaders: [
      'ΣΤΟΙΧΕΙΟ ΣΤΡΟΦΗΣ',
      'ΟΡΙΣΜΟΣ / ΚΑΝΟΝΑΣ',
      'ΠΑΡΑΔΕΙΓΜΑ',
      'ΣΗΜΑΝΤΙΚΗ ΙΔΙΟΤΗΤΑ',
    ],
    tableRows: [
      ['Κέντρο στροφής Ο', 'Σταθερό σημείο περιστροφής', 'ΟΜ ＝ ΟΜ′ για κάθε σημείο Μ', 'Το Ο μένει ακίνητο'],
      ['Γωνία στροφής φ', 'Μέτρο γωνίας ΜΟΜ′', 'Στροφή 90° ή 180°', 'Καθορίζει το άνοιγμα στροφής'],
      ['Φορά περιστροφής', 'Αριστερόστροφη (+) ή δεξιόστροφη (−)', '−90° ＝ ＋270° (ίδια θέση)', 'Δείχνει κατεύθυνση στροφής'],
      ['Ισότητα σχημάτων', 'Διατήρηση αποστάσεων & γωνιών', 'Α′Β′Γ′ ίσο με ΑΒΓ', 'Η στροφή είναι ισομετρία'],
    ],

    lab2Title:
      '🛠️ Εργαστήριο 2: Εύρεση Γωνίας ΜΟΜ′ & Ισοδύναμες Στροφές',
    btnRot90: 'ΣΤΡΟΦΗ ＋90°',
    btnRot180: 'ΣΤΡΟΦΗ 180°',
    btnRotMinus90: 'ΣΤΡΟΦΗ −90°',
    svgLab2Aria: 'Διαδραστικό διάγραμμα γωνίας στροφής ΜΟΜ′ γύρω από το κέντρο Ο',
    lab2Info90:
      'Στροφή ＋90°: Το σημείο Μ περιστρέφεται αριστερόστροφα κατά 90° γύρω από το Ο (ΟΜ′ ＝ ΟΜ και ΜΟΜ′ ＝ 90°).',
    lab2Info180:
      'Στροφή 180°: Το σημείο Μ φτάνει στο διαμετρικά απέναντι σημείο Μ′ με κέντρο το Ο (η ευθεία ΜΟΜ′ είναι ευθύγραμμη, 180°).',
    lab2InfoMinus90:
      'Στροφή −90°: Το σημείο Μ περιστρέφεται δεξιόστροφα κατά 90° γύρω από το Ο (ισοδυναμεί με αριστερόστροφη στροφή ＋270°).',

    // Ενότητα 3
    sec3Title: 'Παραδείγματα με Προβλήματα',
    prob1Badge: 'ΠΡΟΒΛΗΜΑ 1 • ΣΤΡΟΦΗ ΣΗΜΕΙΟΥ & ΙΣΟΤΗΤΑ ΑΠΟΣΤΑΣΕΩΝ',
    prob1Title: 'Απόσταση Σημείου και Εικόνας του από το Κέντρο Στροφής',
    prob1Desc:
      'Το σημείο Α απέχει 8 cm από το κέντρο στροφής Ο. Αν το σημείο Α′ είναι η εικόνα του Α ύστερα από στροφή γύρω από το Ο κατά γωνία 75° (αριστερόστροφα), πόση είναι η απόσταση ΟΑ′ και πόσες μοίρες είναι η γωνία ΑΟΑ′;',
    solTitle: 'Αναλυτική Λύση:',
    prob1Step1Lead: '1. Στη στροφή με κέντρο Ο, κάθε σημείο και η εικόνα του ισαπέχουν από το Ο: ΟΑ′ ＝ ΟΑ',
    prob1Step2Lead: '2. Η γωνία στροφής ΑΟΑ′ έχει μέτρο ίσο με τη γωνία στροφής:',

    prob2Badge: 'ΠΡΟΒΛΗΜΑ 2 • ΙΣΟΤΗΤΑ ΣΧΗΜΑΤΩΝ ΜΕΤΑ ΑΠΟ ΣΤΡΟΦΗ',
    prob2Title: 'Περίμετρος και Εμβαδόν Τριγώνου Μετά από Στροφή',
    prob2Desc:
      'Ένα τρίγωνο ΑΒΓ έχει πλευρές 6 cm, 8 cm, 10 cm και εμβαδόν 24 τ.εκ. Υφίσταται στροφή κατά −90° γύρω από σημείο Ο και μετασχηματίζεται στο τρίγωνο Α′Β′Γ′. Ποια είναι η περίμετρος και το εμβαδόν του Α′Β′Γ′;',
    solTitle: 'Αναλυτική Λύση:',
    prob2Step1Lead: '1. Η στροφή είναι ισομετρία, οπότε το τρίγωνο Α′Β′Γ′ είναι ίσο με το ΑΒΓ (πλευρές 6 cm, 8 cm, 10 cm).',
    prob2Step2Lead: '2. Περίμετρος Α′Β′Γ′: 6 ＋ 8 ＋ 10',
    prob2Step3Lead: '3. Εμβαδόν Α′Β′Γ′ (διατηρείται):',
  },
  en: {
    pageTitle: 'Rotation Transformation: Center, Angle & Direction, Congruence | Grade 8',
    pageDesc:
      'Concept of a rotation transformation, center and angle of rotation, direction of rotation, finding center and angle, and congruence of figures for Grade 8.',
    navGrade: 'Grade 8',
    exercisesBtn: 'EXERCISES',
    breadcrumbHome: 'Home',
    breadcrumbGrade: 'Grade 8',
    breadcrumbTopic: 'Rotation Transformation',
    bannerBadge: 'CHAPTER 07 • 8TH GRADE • THEORY & INTERACTIVE LAB',
    bannerTitle: 'Rotation Transformation: Center, Angle & Direction, Congruence',
    bannerSubtitle:
      'Explore interactively rotation around center O by angle φ, direction of rotation, finding the center and angle of rotation, and congruence of figures.',

    // Section 1
    sec1Title: 'Concept of Rotation, Properties & Congruence of Figures',
    card1Badge: '1. ROTATION TRANSFORMATION',
    card1Title: 'Center O, Angle φ & Direction',
    card1Text:
      'A rotation around fixed point O (center of rotation) by angle φ and a specified direction maps each point M to M′ so that OM′ ＝ OM and angle MOM′ measures φ.',
    card2Badge: '2. DIRECTION OF ROTATION',
    card2Title: 'Counterclockwise (+) or Clockwise (−)',
    card2Text:
      'In mathematics, counterclockwise rotation is taken as positive (+), whereas clockwise rotation is taken as negative (−).',
    card3Badge: '3. CONGRUENCE OF FIGURES',
    card3Title: 'Rotation Is an Isometry',
    card3Text:
      'Rotation preserves distances between every pair of points, so it preserves side lengths, angle measures, and area. The rotated figure is congruent to the original.',
    card4Badge: '4. FINDING CENTER & ANGLE',
    card4Title: 'How to Locate Center & Angle?',
    card4Text:
      'Center O is equidistant from each point M and its image M′ (OM ＝ OM′). The rotation angle is angle MOM′ (with its direction from M to M′).',

    lab1Title:
      '🛠️ Lab 1: Rotating Triangle ABC Around Center O by Angle φ',
    lblAngleDeg: 'ROTATION ANGLE |φ| (DEGREES • 1° STEP)',
    lblDirMode: 'ROTATION DIRECTION',
    btnCounterClockwise: 'COUNTERCLOCKWISE (+)',
    btnClockwise: 'CLOCKWISE (−)',
    btnResetRot: 'RESET (60°)',
    lab1VisualHeader: 'ORIGINAL ABC & ROTATED A′B′C′ AROUND O',
    svgLab1Aria: 'Interactive diagram rotating triangle ABC around center O',
    badgeAngle: 'ANGLE φ:',
    lab1DistRule: 'Equal distance from center O:',
    lab1CongruenceRule: 'Figure congruence:',
    lab1Note:
      'Each vertex traces a circular arc centered at O with radius equal to its distance from O by angle |φ|.',

    // Section 2
    sec2Title: 'Finding Center & Angle of Rotation — Comparison',
    prop1Title: 'Finding the Center of Rotation O',
    prop1Text:
      'Given two pairs of corresponding points (A → A′ and B → B′), center O lies on the perpendicular bisector of AA′ and the perpendicular bisector of BB′ (at their intersection).',
    prop2Title: 'Finding Rotation Angle & Direction',
    prop2Text:
      'The rotation angle is formed from ray OM to ray OM′. Its measure is angle MOM′ (e.g., 90°, 180°) and its direction is counterclockwise or clockwise.',

    tableHeaders: [
      'ROTATION ELEMENT',
      'DEFINITION / RULE',
      'EXAMPLE',
      'KEY PROPERTY',
    ],
    tableRows: [
      ['Center of rotation O', 'Fixed point of rotation', 'OM ＝ OM′ for every point M', 'O stays fixed'],
      ['Rotation angle φ', 'Measure of angle MOM′', 'Rotation by 90° or 180°', 'Sets turn amount'],
      ['Rotation direction', 'Counterclockwise (+) or clockwise (−)', '−90° ＝ ＋270° (same spot)', 'Sets turn direction'],
      ['Figure congruence', 'Preserves distances & angles', 'A′B′C′ congruent to ABC', 'Rotation is an isometry'],
    ],

    lab2Title:
      '🛠️ Lab 2: Angle MOM′ & Equivalent Rotations',
    btnRot90: 'ROTATE ＋90°',
    btnRot180: 'ROTATE 180°',
    btnRotMinus90: 'ROTATE −90°',
    svgLab2Aria: 'Interactive diagram of rotation angle MOM′ around center O',
    lab2Info90:
      'Rotation ＋90°: Point M rotates counterclockwise by 90° around O (OM′ ＝ OM and MOM′ ＝ 90°).',
    lab2Info180:
      'Rotation 180°: Point M moves to the diametrically opposite point M′ across O (MOM′ forms a straight 180° angle).',
    lab2InfoMinus90:
      'Rotation −90°: Point M rotates clockwise by 90° around O (equivalent to counterclockwise ＋270°).',

    // Section 3
    sec3Title: 'Worked Problem Examples',
    prob1Badge: 'PROBLEM 1 • POINT ROTATION & EQUAL DISTANCES',
    prob1Title: 'Distance of Point and Image from Center of Rotation',
    prob1Desc:
      'Point A is 8 cm from center of rotation O. If A′ is the image of A after a 75° counterclockwise rotation around O, what is distance OA′ and what is angle AOA′?',
    solTitle: 'Step-by-Step Solution:',
    prob1Step1Lead: '1. In a rotation centered at O, a point and its image are equidistant from O: OA′ ＝ OA',
    prob1Step2Lead: '2. Rotation angle AOA′ equals the rotation angle:',

    prob2Badge: 'PROBLEM 2 • CONGRUENCE OF FIGURES UNDER ROTATION',
    prob2Title: 'Perimeter and Area of a Triangle After Rotation',
    prob2Desc:
      'Triangle ABC has side lengths 6 cm, 8 cm, 10 cm and area 24 sq. cm. It undergoes a −90° rotation around point O to become triangle A′B′C′. What are the perimeter and area of A′B′C′?',
    solTitle: 'Step-by-Step Solution:',
    prob2Step1Lead: '1. Rotation is an isometry, so triangle A′B′C′ is congruent to ABC (sides 6 cm, 8 cm, 10 cm).',
    prob2Step2Lead: '2. Perimeter of A′B′C′: 6 ＋ 8 ＋ 10',
    prob2Step3Lead: '3. Area of A′B′C′ (preserved):',
  },
};

export default function StrofiTheoria() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale] || I18N.el;

  const [angleAbs, setAngleAbs] = useState(60);
  const [isClockwise, setIsClockwise] = useState(false);
  const [lab2Deg, setLab2Deg] = useState(90);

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

  // Εργαστήριο 1: Στροφή τριγώνου ΑΒΓ γύρω από το κέντρο Ο (220, 106) εντός ορίων
  const rotLab1 = useMemo(() => {
    const ox = 220;
    const oy = 106;
    const signedDeg = isClockwise ? angleAbs : -angleAbs;
    const rad = (signedDeg * Math.PI) / 180;

    const rotatePt = (pt) => {
      const dx = pt.x - ox;
      const dy = pt.y - oy;
      const rx = dx * Math.cos(rad) - dy * Math.sin(rad);
      const ry = dx * Math.sin(rad) + dy * Math.cos(rad);
      return {
        x: Number((ox + rx).toFixed(1)),
        y: Number((oy + ry).toFixed(1)),
      };
    };

    const basePts = [
      { x: 156, y: 74 },
      { x: 134, y: 112 },
      { x: 178, y: 112 },
    ];
    const rotPts = basePts.map(rotatePt);

    return {
      ox,
      oy,
      basePts,
      rotPts,
      basePoints: basePts.map((p) => `${p.x},${p.y}`).join(' '),
      rotPoints: rotPts.map((p) => `${p.x},${p.y}`).join(' '),
    };
  }, [angleAbs, isClockwise]);

  // Εργαστήριο 2: Σημείο Μ γύρω από κέντρο Ο (210, 106)
  const rotLab2 = useMemo(() => {
    const ox = 210;
    const oy = 106;
    const r = 56;
    const mStart = { x: ox + r, y: oy };
    const rad = (-lab2Deg * Math.PI) / 180;
    const mEnd = {
      x: Number((ox + r * Math.cos(rad)).toFixed(1)),
      y: Number((oy + r * Math.sin(rad)).toFixed(1)),
    };

    return { ox, oy, r, mStart, mEnd };
  }, [lab2Deg]);

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/b-gymnasiou/27-strofi`;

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
          href="/b-gymnasiou/27-strofi-ask"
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
            1. ΕΝΝΟΙΑ ΣΤΡΟΦΗΣ, ΦΟΡΑ, ΙΣΟΤΗΤΑ ΣΧΗΜΑΤΩΝ & ΕΡΓΑΣΤΗΡΙΟ 1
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

            <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-2 min-w-0">
              <span className="text-[10px] font-black uppercase tracking-wider text-sky-800 bg-sky-100 px-2 py-0.5 rounded inline-block">
                {toCleanUppercase(t.card4Badge)}
              </span>
              <h3 className="font-bold text-slate-900 text-base">{t.card4Title}</h3>
              <p className="text-slate-600 break-words [overflow-wrap:anywhere]">
                {t.card4Text}
              </p>
              <div className="p-2 bg-white rounded-xl border border-sky-200 font-mono text-center font-bold text-sky-950">
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <span>ΟΜ′ ＝ ΟΜ</span>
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
                <div className="space-y-2 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="rotation-angle-slider"
                      className="text-xs font-bold text-indigo-950 uppercase block truncate"
                    >
                      {toCleanUppercase(t.lblAngleDeg)}
                    </label>
                    <span className="text-xs font-mono font-bold text-indigo-700">
                      {`${formatNumber(angleAbs)}°`}
                    </span>
                  </div>
                  <div className="grid grid-cols-[32px_1fr_32px] items-center h-10 w-full gap-1">
                    <button
                      type="button"
                      onClick={(e) => handleStep(setAngleAbs, -1, 0, 180, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                    >
                      －
                    </button>
                    <div className="h-full flex items-center justify-center bg-indigo-50 rounded-lg border border-indigo-200 font-bold text-sm font-mono text-indigo-950">
                      {`${formatNumber(angleAbs)}°`}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleStep(setAngleAbs, 1, 0, 180, e)}
                      className="w-full h-full flex items-center justify-center rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 active:scale-95 text-xs"
                    >
                      ＋
                    </button>
                  </div>
                  <input
                    id="rotation-angle-slider"
                    type="range"
                    min="0"
                    max="180"
                    step="1"
                    value={angleAbs}
                    onChange={(e) => setAngleAbs(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5 min-w-0">
                  <span className="text-xs font-bold text-indigo-950 uppercase block truncate">
                    {toCleanUppercase(t.lblDirMode)}
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setIsClockwise(false)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-black border transition-all active:scale-95 break-words whitespace-normal leading-snug ${
                        !isClockwise
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {toCleanUppercase(t.btnCounterClockwise)}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsClockwise(true)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-black border transition-all active:scale-95 break-words whitespace-normal leading-snug ${
                        isClockwise
                          ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {toCleanUppercase(t.btnClockwise)}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setAngleAbs(60);
                    setIsClockwise(false);
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-white hover:bg-slate-100 active:scale-95 border border-slate-300 font-black text-xs text-slate-800 transition-all"
                >
                  {toCleanUppercase(t.btnResetRot)}
                </button>

                <div className="p-3.5 bg-white rounded-xl border border-slate-200 text-xs sm:text-sm font-mono space-y-2 text-slate-700 min-w-0 max-w-full overflow-hidden">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                    <span className="min-w-0">{t.lab1DistRule}</span>
                    <strong className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>ΟΑ′ ＝ ΟΑ</span>
                    </strong>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full text-emerald-700 font-bold break-words [overflow-wrap:anywhere]">
                    <span className="min-w-0">{t.lab1CongruenceRule}</span>
                    <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                      {isEn ? 'ABC ≅ A′B′C′' : 'ΑΒΓ ίσο με Α′Β′Γ′'}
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
                    <span>{toCleanUppercase(t.badgeAngle)}</span>
                    <span>{`${isClockwise ? '−' : '＋'}${formatNumber(angleAbs)}°`}</span>
                  </span>
                </div>

                <div className="w-full max-w-full overflow-hidden bg-slate-950 rounded-xl border border-slate-800 p-2 sm:p-3 flex justify-center">
                  <svg
                    viewBox="0 0 440 245"
                    role="img"
                    aria-label={t.svgLab1Aria}
                    className="w-full max-w-[420px] h-auto max-h-[255px] mx-auto block select-none"
                  >
                    <line
                      x1={rotLab1.ox}
                      y1={rotLab1.oy}
                      x2={rotLab1.basePts[0].x}
                      y2={rotLab1.basePts[0].y}
                      stroke="#475569"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    <line
                      x1={rotLab1.ox}
                      y1={rotLab1.oy}
                      x2={rotLab1.rotPts[0].x}
                      y2={rotLab1.rotPts[0].y}
                      stroke="#f59e0b"
                      strokeWidth="1.8"
                      strokeDasharray="4 3"
                    />

                    <polygon
                      points={rotLab1.basePoints}
                      fill="#1e1b4b"
                      fillOpacity="0.65"
                      stroke="#38bdf8"
                      strokeWidth="2.4"
                    />
                    <text x={rotLab1.basePts[0].x - 7} y={rotLab1.basePts[0].y - 5} fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="end">
                      {lblA}
                    </text>
                    <text x={rotLab1.basePts[1].x - 7} y={rotLab1.basePts[1].y + 12} fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="end">
                      {lblB}
                    </text>
                    <text x={rotLab1.basePts[2].x + 7} y={rotLab1.basePts[2].y + 12} fill="#7dd3fc" fontSize="11" fontWeight="bold">
                      {lblC}
                    </text>

                    <polygon
                      points={rotLab1.rotPoints}
                      fill="#064e3b"
                      fillOpacity="0.55"
                      stroke="#34d399"
                      strokeWidth="2.4"
                    />
                    <text
                      x={rotLab1.rotPts[0].x}
                      y={rotLab1.rotPts[0].y > rotLab1.oy ? rotLab1.rotPts[0].y + 14 : rotLab1.rotPts[0].y - 6}
                      fill="#6ee7b7"
                      fontSize="11"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {lblAp}
                    </text>
                    <text x={rotLab1.rotPts[1].x - 7} y={rotLab1.rotPts[1].y + 12} fill="#6ee7b7" fontSize="11" fontWeight="bold" textAnchor="end">
                      {lblBp}
                    </text>
                    <text x={rotLab1.rotPts[2].x + 7} y={rotLab1.rotPts[2].y + 12} fill="#6ee7b7" fontSize="11" fontWeight="bold">
                      {lblCp}
                    </text>

                    <circle cx={rotLab1.ox} cy={rotLab1.oy} r="4.5" fill="#f59e0b" />
                    <text x={rotLab1.ox + 9} y={rotLab1.oy + 13} fill="#fde68a" fontSize="12" fontWeight="bold">
                      O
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
            2. ΕΥΡΕΣΗ ΚΕΝΤΡΟΥ & ΓΩΝΙΑΣ ΣΤΡΟΦΗΣ, ΠΙΝΑΚΑΣ & ΕΡΓΑΣΤΗΡΙΟ 2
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

          {/* Πίνακας Στοιχείων Στροφής (w-full table-fixed) */}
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

          {/* ΕΡΓΑΣΤΗΡΙΟ 2: ΓΩΝΙΑ ΜΟΜ′ */}
          <div className="pt-2 space-y-5 min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
              {t.lab2Title}
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 min-w-0">
                {[
                  { deg: 90, label: t.btnRot90 },
                  { deg: 180, label: t.btnRot180 },
                  { deg: -90, label: t.btnRotMinus90 },
                ].map((item) => (
                  <button
                    key={item.deg}
                    type="button"
                    onClick={() => setLab2Deg(item.deg)}
                    className={`py-2.5 px-3 rounded-xl font-black text-xs border transition-all active:scale-95 break-words whitespace-normal leading-snug ${
                      lab2Deg === item.deg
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
                    viewBox="0 0 420 210"
                    role="img"
                    aria-label={t.svgLab2Aria}
                    className="w-full max-w-[400px] h-auto max-h-[220px] mx-auto block select-none"
                  >
                    <circle
                      cx={rotLab2.ox}
                      cy={rotLab2.oy}
                      r={rotLab2.r}
                      fill="none"
                      stroke="#334155"
                      strokeWidth="1.6"
                      strokeDasharray="4 4"
                    />
                    <line
                      x1={rotLab2.ox}
                      y1={rotLab2.oy}
                      x2={rotLab2.mStart.x}
                      y2={rotLab2.mStart.y}
                      stroke="#38bdf8"
                      strokeWidth="2.4"
                    />
                    <line
                      x1={rotLab2.ox}
                      y1={rotLab2.oy}
                      x2={rotLab2.mEnd.x}
                      y2={rotLab2.mEnd.y}
                      stroke="#34d399"
                      strokeWidth="2.4"
                    />
                    <circle cx={rotLab2.ox} cy={rotLab2.oy} r="4.5" fill="#f59e0b" />
                    <text x={rotLab2.ox - 12} y={rotLab2.oy + 14} fill="#fde68a" fontSize="12" fontWeight="bold">
                      O
                    </text>

                    <circle cx={rotLab2.mStart.x} cy={rotLab2.mStart.y} r="5" fill="#38bdf8" />
                    <text x={rotLab2.mStart.x + 10} y={rotLab2.mStart.y + 4} fill="#7dd3fc" fontSize="12" fontWeight="bold">
                      M
                    </text>

                    <circle cx={rotLab2.mEnd.x} cy={rotLab2.mEnd.y} r="5" fill="#34d399" />
                    <text x={rotLab2.mEnd.x + 8} y={rotLab2.mEnd.y - 8} fill="#6ee7b7" fontSize="12" fontWeight="bold">
                      M′
                    </text>
                  </svg>
                </div>

                <div className="p-3.5 bg-white/10 rounded-xl border border-white/10 text-xs sm:text-sm font-sans text-slate-200 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {lab2Deg === 90
                    ? t.lab2Info90
                    : lab2Deg === 180
                    ? t.lab2Info180
                    : t.lab2InfoMinus90}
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
                    <span>＝ 8 cm.</span>
                  </strong>
                </div>
                <div className="text-emerald-700 font-bold flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob1Step2Lead}</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>ΑΟΑ′ ＝ 75°.</span>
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
                    <span>＝ 24 cm.</span>
                  </strong>
                </div>
                <div className="text-emerald-700 font-bold flex flex-wrap items-center gap-x-1.5 gap-y-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  <span className="min-w-0">{t.prob2Step3Lead}</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>{isEn ? '24 sq. cm.' : '24 τ.εκ.'}</span>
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