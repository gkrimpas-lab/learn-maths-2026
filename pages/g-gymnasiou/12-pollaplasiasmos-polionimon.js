import React, { useState, useRef, useCallback } from 'react';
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
    if (isStringOrNumber(val)) {
      return String(val).trim().replace(/^-/, '');
    }
    return val;
  };

  return (
    <span
      className={`inline-flex items-center align-middle mx-0.5 sm:mx-1 font-mono shrink-0 max-w-full ${className}`}
    >
      {isNegative && <span className="mr-0.5 text-sm sm:text-base font-bold select-none">－</span>}
      <span
        className={`inline-flex flex-col items-stretch justify-center text-center leading-none ${
          small ? 'text-[0.8em]' : 'text-[0.86em]'
        }`}
      >
        <span className="px-1 pb-[2px] whitespace-nowrap">{renderContent(num)}</span>
        <span className="w-full border-t border-current block" />
        <span className="px-1 pt-[2px] whitespace-nowrap">{renderContent(den)}</span>
      </span>
    </span>
  );
};

const ComplexFrac = ({ num, den, className = '' }) => {
  return (
    <span
      className={`inline-flex flex-col items-stretch justify-center align-middle mx-1 font-mono text-center leading-none shrink-0 max-w-full ${className}`}
    >
      <span className="px-1.5 pb-1 whitespace-nowrap">{num}</span>
      <span className="w-full border-t-[2.4px] border-current block" />
      <span className="px-1.5 pt-1 whitespace-nowrap">{den}</span>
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

const Radical = ({ children, className = '' }) => {
  return (
    <span className={`inline-flex items-stretch align-middle mx-0.5 font-mono font-semibold shrink-0 select-none ${className}`}>
      <svg
        viewBox="0 0 14 24"
        className="w-[0.6em] self-stretch shrink-0 text-current overflow-visible"
        preserveAspectRatio="none"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        role="img"
        aria-label="Square root symbol"
      >
        <path d="M 1 13.5 L 4 13.5 L 7.5 22.8 L 13.6 0.8" />
      </svg>
      <span className="border-t-[1.9px] border-current pl-0.5 pr-1 pt-0.5 pb-[1px] leading-none inline-flex items-center text-[0.95em]">
        {children}
      </span>
    </span>
  );
};

function CustomSlider({ label, min, max, value, onChange, color = '#4f46e5' }) {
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
      const steppedVal = Math.round(rawVal);
      onChange(Math.max(min, Math.min(max, steppedVal)));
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
    <div className="space-y-2 select-none min-w-0">
      <div className="flex justify-between items-center text-xs font-semibold text-slate-700 gap-2">
        <span className="break-words [overflow-wrap:anywhere]">{label}</span>
        <span
          className="font-mono font-bold px-2 py-0.5 rounded border text-xs sm:text-sm bg-white shadow-xs shrink-0 whitespace-nowrap"
          style={{ color }}
        >
          ＋{value}
        </span>
      </div>

      <div
        ref={trackRef}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        className="relative h-6 flex items-center cursor-pointer group"
      >
        <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden relative">
          <div
            className="h-full transition-all duration-75"
            style={{ width: `${percentage}%`, backgroundColor: color }}
          />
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
        <span>＋{min}</span>
        <span>＋{Math.round((min + max) / 2)}</span>
        <span>＋{max}</span>
      </div>
    </div>
  );
}

const I18N = {
  el: {
    pageTitle: "Πολλαπλασιασμός Πολυωνύμων | Θεωρία Γ' Γυμνασίου",
    pageDesc: "Αναλυτική θεωρία για τον πολλαπλασιασμό μονωνύμων και πολυωνύμων, την επιμεριστική ιδιότητα, τα αλγεβρικά πλακίδια, τον βαθμό γινομένου και λυμένα προβλήματα.",
    backNav: "Γ' Γυμνασίου",
    heroBadge: "ΚΕΦΑΛΑΙΟ 11 • Γ' ΓΥΜΝΑΣΙΟΥ",
    heroTitle: "Πολλαπλασιασμός Πολυωνύμων",
    heroDesc: "Πώς πολλαπλασιάζουμε μονώνυμα και πολυώνυμα; Κατακτήστε τον κανόνα γινομένου δυνάμεων, την επιμεριστική ιδιότητα, τη γεωμετρική αναπαράσταση με αλγεβρικά πλακίδια, τον βαθμό του γινομένου και λυμένα προβλήματα.",
    btnExercises: "ΑΣΚΗΣΕΙΣ",
    btnGoExercises: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    card1Badge: "1",
    card1Title: "Πολλαπλασιασμός Μονωνύμων & Μονωνύμου με Πολυώνυμο",
    card1MonRuleTitle: "Γινόμενο δύο μονωνύμων:",
    card1MonRuleDesc: "Πολλαπλασιάζουμε τους συντελεστές μεταξύ τους και τις δυνάμεις των ίδιων μεταβλητών προσθέτοντας τους εκθέτες τους:",
    card1DistTitle: "Επιμεριστική Ιδιότητα (Μονώνυμο · Πολυώνυμο):",
    card1DistDesc: "Πολλαπλασιάζουμε το μονώνυμο με ΚΑΘΕ όρο του πολυωνύμου ξεχωριστά και προσθέτουμε τα γινόμενα:",

    card2Badge: "2",
    card2Title: "Πολλαπλασιασμός Πολυωνύμου με Πολυώνυμο",
    card2Desc: "Για να πολλαπλασιάσουμε δύο πολυώνυμα P(x) και Q(x), πολλαπλασιάζουμε κάθε όρο του πρώτου με κάθε όρο του δεύτερου και στη συνέχεια κάνουμε αναγωγή των ομοίων όρων:",
    card2StepsTitle: "Βήματα Πολλαπλασιασμού:",
    card2Step1: "1. Εφαρμόζουμε διαδοχικά την επιμεριστική ιδιότητα (κάθε όρος του πρώτου επί κάθε όρο του δεύτερου).",
    card2Step2: "2. Προσέχουμε τα πρόσημα των γινομένων (ομόσημα δίνουν ＋, ετερόσημα δίνουν －).",
    card2Step3: "3. Εκτελούμε αναγωγή ομοίων όρων και γράφουμε το γινόμενο στην ανηγμένη μορφή.",

    card3Badge: "3",
    card3Title: "Βαθμός Γινομένου Πολυωνύμων",
    card3Desc: "Όταν πολλαπλασιάζουμε δύο μη μηδενικά πολυώνυμα P(x) και Q(x), ο μεγιστοβάθμιος όρος του γινομένου δεν μηδενίζεται ποτέ:",
    card3RuleBox: "Βαθμός [ P(x) · Q(x) ] ＝ Βαθμός P(x) ＋ Βαθμός Q(x)",
    card3EgTitle: "Παράδειγμα Βαθμού:",
    card3EgDesc: "Αν το P(x) είναι 2ου βαθμού και το Q(x) είναι 3ου βαθμού, τότε το γινόμενο P(x) · Q(x) είναι υποχρεωτικά 2 ＋ 3 ＝ 5ου βαθμού.",
    card3ZeroNote: "Αν ένα από τα δύο πολυώνυμα είναι το μηδενικό πολυώνυμο (0), το γινόμενο είναι 0 και δεν έχει ορισμένο βαθμό.",

    labBadge: "ΕΡΓΑΣΤΗΡΙΟ ΑΛΓΕΒΡΙΚΩΝ ΠΛΑΚΙΔΙΩΝ",
    labTitle: "Γεωμετρικό Μοντέλο Γινομένου: (x ＋ a) · (x ＋ b)",
    labDesc: "Ρυθμίστε τα μήκη a και b για να δείτε πώς το εμβαδόν του ορθογωνίου χωρίζεται σε 4 αλγεβρικά πλακίδια (x², a·x, b·x, a·b).",
    sliderLabelA: "Μήκος προσθήκης πλάτους (a):",
    sliderLabelB: "Μήκος προσθήκης ύψους (b):",
    svgAria: "Αλγεβρικά πλακίδια για το γινόμενο (x + a)(x + b)",
    tileSquareLabel: "Τετράγωνο x²",
    tileRectRightLabel: "Πλακίδια a · x",
    tileRectBottomLabel: "Πλακίδια b · x",
    tileUnitLabel: "Μοναδιαία πλακίδια a · b",
    tableColTile: "Αλγεβρικό Πλακίδιο",
    tableColDims: "Διαστάσεις",
    tableColArea: "Εμβαδόν",
    labTotalAreaHeader: "ΣΥΝΟΛΙΚΟ ΕΜΒΑΔΟΝ (ΑΝΗΓΜΕΝΟ ΤΡΙΩΝΥΜΟ)",
    labDegreeBadge: "2ος βαθμός",

    solvedTitle: "Λυμένα Προβλήματα Πολλαπλασιασμού Πολυωνύμων",
    prob1Badge: "ΠΡΟΒΛΗΜΑ 1: ΓΙΝΟΜΕΝΟ ΔΙΩΝΥΜΟΥ & ΤΡΙΩΝΥΜΟΥ",
    prob1Title: "Πολλαπλασιασμός πολυωνύμων, αναγωγή και βαθμός",
    prob1DescPre: "Δίνονται τα πολυώνυμα:",
    prob1DescMid: "και",
    prob1DescPost: "Να υπολογιστεί το γινόμενο A(x) · B(x) στην ανηγμένη του μορφή και να βρεθεί ο βαθμός του.",
    prob1ColStep: "Στάδιο",
    prob1ColExpr: "Πράξεις",
    prob1ColResult: "Αποτέλεσμα",
    prob1Step1: "1. Πολλαπλασιασμός με 2 · x",
    prob1Step2: "2. Πολλαπλασιασμός με －3",
    prob1Step3: "3. Άθροισμα & Αναγωγή",
    prob1ResProd: "Ανηγμένο Γινόμενο:",
    prob1ResDeg: "Βαθμός Γινομένου: 1 ＋ 2 ＝ 3ος βαθμός.",

    prob2Badge: "ΠΡΟΒΛΗΜΑ 2: ΓΕΩΜΕΤΡΙΚΟ ΕΜΒΑΔΟΝ ΟΡΘΟΓΩΝΙΟΥ",
    prob2Title: "Εμβαδόν ορθογωνίου ως γινόμενο δύο διωνύμων",
    prob2DescPre: "Ένα ορθογώνιο χωράφι έχει μήκος",
    prob2DescMid: "και πλάτος",
    prob2DescPost: "(με x ＞ 1). Να εκφραστεί το εμβαδόν E(x) ως ανηγμένο πολυώνυμο και να υπολογιστεί για x ＝ 4.",
    prob2SvgAria: "Ορθογώνιο με μήκος 3x + 2 και πλάτος 2x - 1",
    prob2SvgTitle: "Ορθογώνιο διαστάσεων L ＝ 3 · x ＋ 2 και W ＝ 2 · x － 1",
    prob2ColStep: "Στάδιο",
    prob2ColExpr: "Αλγεβρική Έκφραση",
    prob2ColCalc: "Υπολογισμός",
    prob2Step1: "1. Γινόμενο E(x) ＝ L · W",
    prob2Step2: "2. Ανάπτυγμα",
    prob2Step3: "3. Αναγωγή ομοίων όρων",
    prob2ResArea: "Εμβαδόν E(x):",
    prob2ResVal: "Τιμή για x ＝ 4: E(4) ＝ 6 · 16 ＋ 4 － 2 ＝ 98 τ.μ.",

    alertTitle: "ΠΡΟΣΟΧΗ: ΣΥΝΗΘΗ ΛΑΘΗ ΣΤΟΝ ΠΟΛΛΑΠΛΑΣΙΑΣΜΟ ΠΟΛΥΩΝΥΜΩΝ",
    alert1Title: "Πρόσθεση εκθετών στον πολλαπλασιασμό:",
    alert1DescPre: "Όταν πολλαπλασιάζουμε δυνάμεις της ίδιας μεταβλητής, προσθέτουμε τους εκθέτες:",
    alert1DescMid: "και ΟΧΙ",
    alert2Title: "Παράλειψη όρων στο γινόμενο διωνύμων:",
    alert2DescPre: "Στο γινόμενο",
    alert2DescMid: "προκύπτουν 4 επιμέρους γινόμενα:",
    alert2DescPost: "(όχι μόνο x² ＋ 6!).",
    alert3Title: "Πρόσημα στην επιμεριστική ιδιότητα:",
    alert3DescPre: "Όταν πολλαπλασιάζουμε με αρνητικό μονώνυμο, όπως",
    alert3DescMid: "αλλάζουν πρόσημο ΟΛΟΙ οι όροι:",
    alert4Title: "Διάκριση πρόσθεσης και πολλαπλασιασμού:",
    alert4DescPre: "Στην πρόσθεση",
    alert4DescMid: "ενώ στον πολλαπλασιασμό",

    bottomTitle: "Εξασκηθείτε στον Πολλαπλασιασμό Πολυωνύμων!",
    bottomDesc: "Δοκιμάστε τις γνώσεις σας σε διαδραστικές ασκήσεις και προβλήματα με δεξαμενές εκδοχών και άμεση ανατροφοδότηση.",
    bottomBtn: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ ΠΟΛΛΑΠΛΑΣΙΑΣΜΟΥ",

    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Πολλαπλασιασμός Πολυωνύμων"
  },
  en: {
    pageTitle: "Multiplication of Polynomials | Grade 9 Theory",
    pageDesc: "Complete theory on multiplying monomials and polynomials, the distributive property, algebra tiles, degree of a product, and solved problems.",
    backNav: "Grade 9",
    heroBadge: "CHAPTER 11 • GRADE 9",
    heroTitle: "Multiplication of Polynomials",
    heroDesc: "How do we multiply monomials and polynomials? Master the product of powers rule, the distributive property, visual modeling with algebra tiles, the degree of a product, and solved problems.",
    btnExercises: "EXERCISES",
    btnGoExercises: "GO TO EXERCISES",

    card1Badge: "1",
    card1Title: "Multiplying Monomials & Monomial by Polynomial",
    card1MonRuleTitle: "Product of two monomials:",
    card1MonRuleDesc: "Multiply their coefficients together and multiply powers of the same variables by adding their exponents:",
    card1DistTitle: "Distributive Property (Monomial · Polynomial):",
    card1DistDesc: "Multiply the monomial by EVERY term of the polynomial separately and add the resulting products:",

    card2Badge: "2",
    card2Title: "Multiplying a Polynomial by a Polynomial",
    card2Desc: "To multiply two polynomials P(x) and Q(x), multiply each term of the first polynomial by each term of the second, then combine like terms:",
    card2StepsTitle: "Multiplication Steps:",
    card2Step1: "1. Apply the distributive property repeatedly (every term of the first times every term of the second).",
    card2Step2: "2. Pay close attention to signs (like signs give ＋, unlike signs give －).",
    card2Step3: "3. Combine like terms and write the product in simplified descending form.",

    card3Badge: "3",
    card3Title: "Degree of the Product of Polynomials",
    card3Desc: "When multiplying two non-zero polynomials P(x) and Q(x), the highest-degree term never cancels out:",
    card3RuleBox: "Degree [ P(x) · Q(x) ] ＝ Deg P(x) ＋ Deg Q(x)",
    card3EgTitle: "Degree Example:",
    card3EgDesc: "If P(x) has degree 2 and Q(x) has degree 3, their product P(x) · Q(x) necessarily has degree 2 ＋ 3 ＝ 5.",
    card3ZeroNote: "If either polynomial is the zero polynomial (0), the product is 0 and its degree is undefined.",

    labBadge: "ALGEBRA TILES LAB",
    labTitle: "Geometric Product Model: (x ＋ a) · (x ＋ b)",
    labDesc: "Adjust lengths a and b to see how the rectangle area splits into 4 algebra tile regions (x², a·x, b·x, a·b).",
    sliderLabelA: "Width extension (a):",
    sliderLabelB: "Height extension (b):",
    svgAria: "Algebra tiles diagram for the product (x + a)(x + b)",
    tileSquareLabel: "Square x²",
    tileRectRightLabel: "Tiles a · x",
    tileRectBottomLabel: "Tiles b · x",
    tileUnitLabel: "Unit tiles a · b",
    tableColTile: "Algebra Tile Region",
    tableColDims: "Dimensions",
    tableColArea: "Area",
    labTotalAreaHeader: "TOTAL AREA (SIMPLIFIED TRINOMIAL)",
    labDegreeBadge: "2nd degree",

    solvedTitle: "Solved Polynomial Multiplication Problems",
    prob1Badge: "PROBLEM 1: BINOMIAL TIMES TRINOMIAL",
    prob1Title: "Multiplying polynomials, simplifying, and degree",
    prob1DescPre: "Given the polynomials:",
    prob1DescMid: "and",
    prob1DescPost: "Compute the product A(x) · B(x) in simplified form and determine its degree.",
    prob1ColStep: "Stage",
    prob1ColExpr: "Operations",
    prob1ColResult: "Result",
    prob1Step1: "1. Multiply by 2 · x",
    prob1Step2: "2. Multiply by －3",
    prob1Step3: "3. Sum & Combine",
    prob1ResProd: "Simplified Product:",
    prob1ResDeg: "Degree of Product: 1 ＋ 2 ＝ 3rd degree.",

    prob2Badge: "PROBLEM 2: GEOMETRIC RECTANGLE AREA",
    prob2Title: "Rectangle area as a product of two binomials",
    prob2DescPre: "A rectangular plot has length",
    prob2DescMid: "and width",
    prob2DescPost: "(with x ＞ 1). Express its area A(x) as a simplified polynomial and evaluate it at x ＝ 4.",
    prob2SvgAria: "Rectangle with length 3x + 2 and width 2x - 1",
    prob2SvgTitle: "Rectangle with dimensions L ＝ 3 · x ＋ 2 and W ＝ 2 · x － 1",
    prob2ColStep: "Stage",
    prob2ColExpr: "Algebraic Expression",
    prob2ColCalc: "Calculation",
    prob2Step1: "1. Product A(x) ＝ L · W",
    prob2Step2: "2. Expansion",
    prob2Step3: "3. Combine like terms",
    prob2ResArea: "Area A(x):",
    prob2ResVal: "Value at x ＝ 4: A(4) ＝ 6 · 16 ＋ 4 － 2 ＝ 98 sq. m.",

    alertTitle: "CAUTION: COMMON PITFALLS IN POLYNOMIAL MULTIPLICATION",
    alert1Title: "Adding exponents when multiplying powers:",
    alert1DescPre: "When multiplying powers of the same variable, add the exponents:",
    alert1DescMid: "and NOT",
    alert2Title: "Omitting cross terms in binomial multiplication:",
    alert2DescPre: "In the product",
    alert2DescMid: "there are 4 partial products:",
    alert2DescPost: "(not just x² ＋ 6!).",
    alert3Title: "Signs in the distributive property:",
    alert3DescPre: "When multiplying by a negative monomial, such as",
    alert3DescMid: "ALL signs invert:",
    alert4Title: "Addition vs. multiplication:",
    alert4DescPre: "In addition",
    alert4DescMid: "whereas in multiplication",

    bottomTitle: "Practice Polynomial Multiplication!",
    bottomDesc: "Test your skills with interactive exercises and problems drawn from multi-variant pools with instant feedback.",
    bottomBtn: "GO TO MULTIPLICATION EXERCISES",

    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Multiplication of Polynomials"
  }
};

export default function PollaplasiasmosPolionimonTheory() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/12-pollaplasiasmos-polionimon`;

  const [tileA, setTileA] = useState(3);
  const [tileB, setTileB] = useState(2);

  const sumAB = tileA + tileB;
  const prodAB = tileA * tileB;

  const originX = 64;
  const originY = 44;
  const xLen = 130;
  const unitPx = 22;
  const widthA = tileA * unitPx;
  const heightB = tileB * unitPx;
  const totalW = xLen + widthA;
  const totalH = xLen + heightB;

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
        provider: {
          '@id': 'https://learnmaths.gr/#organization'
        },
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
          href="/g-gymnasiou/12-pollaplasiasmos-polionimon-ask"
          locale={locale}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-md transition-all duration-200 whitespace-nowrap"
        >
          <span>🎯 {toCleanUppercase(t.btnExercises)}</span>
        </Link>
      }
    >
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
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
                href="/g-gymnasiou/12-pollaplasiasmos-polionimon-ask"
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
          {/* CARD 1 */}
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

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 leading-relaxed min-w-0">
                <span className="font-bold text-indigo-900 block mb-1">{t.card1MonRuleTitle}</span>
                <span className="break-words [overflow-wrap:anywhere]">{t.card1MonRuleDesc}</span>
                <div className="font-mono text-xs font-bold text-indigo-800 mt-2 p-2.5 bg-white rounded border border-slate-200 inline-flex flex-wrap items-center gap-1">
                  <span>(3 ·</span>
                  <Pow base="x" exp="2" />
                  <span>) · (－4 ·</span>
                  <Pow base="x" exp="3" />
                  <span>) ＝ －12 ·</span>
                  <Pow base="x" exp="5" />
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 leading-relaxed min-w-0">
                <span className="font-bold text-indigo-900 block mb-1">{t.card1DistTitle}</span>
                <span className="break-words [overflow-wrap:anywhere]">{t.card1DistDesc}</span>
                <div className="font-mono text-xs font-bold text-indigo-800 mt-2 p-2.5 bg-white rounded border border-slate-200 inline-flex flex-wrap items-center gap-1">
                  <span>2 · x · (3 ·</span>
                  <Pow base="x" exp="2" />
                  <span>－ 4 · x ＋ 5) ＝ 6 ·</span>
                  <Pow base="x" exp="3" />
                  <span>－ 8 ·</span>
                  <Pow base="x" exp="2" />
                  <span>＋ 10 · x</span>
                </div>
              </div>
            </div>
          </div>

          {/* CARD 2 */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-colors min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-indigo-100 text-indigo-700 font-black flex items-center justify-center text-sm sm:text-lg shrink-0">
                  {t.card2Badge}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.card2Title}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                {t.card2Desc}
              </p>

              <div className="p-3 bg-indigo-50/60 border border-indigo-100 rounded-xl mb-3 font-mono text-xs font-bold text-indigo-950 inline-flex flex-wrap items-center gap-1">
                <span>(x ＋ 2) · (x ＋ 3) ＝</span>
                <Pow base="x" exp="2" />
                <span>＋ 3 · x ＋ 2 · x ＋ 6 ＝</span>
                <Pow base="x" exp="2" />
                <span>＋ 5 · x ＋ 6</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 space-y-1.5 min-w-0">
                <div className="font-bold text-slate-900">{t.card2StepsTitle}</div>
                <p className="break-words [overflow-wrap:anywhere]">{t.card2Step1}</p>
                <p className="break-words [overflow-wrap:anywhere]">{t.card2Step2}</p>
                <p className="break-words [overflow-wrap:anywhere]">{t.card2Step3}</p>
              </div>
            </div>
          </div>

          {/* CARD 3 */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-colors min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-indigo-100 text-indigo-700 font-black flex items-center justify-center text-sm sm:text-lg shrink-0">
                  {t.card3Badge}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.card3Title}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3 break-words [overflow-wrap:anywhere]">
                {t.card3Desc}
              </p>

              <div className="bg-indigo-900 text-white rounded-xl sm:rounded-2xl p-3.5 mb-3 text-center shadow-inner font-mono text-xs font-bold break-words">
                {t.card3RuleBox}
              </div>

              <div className="space-y-2 text-xs sm:text-sm text-slate-700">
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl leading-relaxed break-words [overflow-wrap:anywhere]">
                  <strong>{t.card3EgTitle}</strong> {t.card3EgDesc}
                </div>
                <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-950 leading-relaxed break-words [overflow-wrap:anywhere]">
                  {t.card3ZeroNote}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* INTERACTIVE ALGEBRA TILES LAB */}
        <section className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 border border-slate-200 shadow-md mb-8 sm:mb-12 w-full min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-5 border-b border-slate-100">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-1.5">
                🧩 {toCleanUppercase(t.labBadge)}
              </div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 break-words [overflow-wrap:anywhere] flex flex-wrap items-center gap-1.5">
                <span>{t.labTitle}</span>
              </h2>
            </div>
            <div className="text-xs text-slate-500 max-w-xs break-words [overflow-wrap:anywhere]">
              {t.labDesc}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start w-full min-w-0">
            {/* Controls & Area Breakdown Table */}
            <div className="lg:col-span-5 space-y-5 bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200 w-full min-w-0">
              <div className="space-y-4">
                <CustomSlider label={t.sliderLabelA} min={1} max={5} value={tileA} onChange={setTileA} color="#4f46e5" />
                <CustomSlider label={t.sliderLabelB} min={1} max={5} value={tileB} onChange={setTileB} color="#059669" />
              </div>

              <div className="w-full rounded-xl border border-slate-200 bg-white overflow-hidden">
                <table className="w-full table-fixed text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold">
                    <tr>
                      <th className="p-2 border-b break-words">{t.tableColTile}</th>
                      <th className="p-2 border-b break-words">{t.tableColDims}</th>
                      <th className="p-2 border-b break-words">{t.tableColArea}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono">
                    <tr>
                      <td className="p-2 font-sans font-semibold text-indigo-900 break-words">{t.tileSquareLabel}</td>
                      <td className="p-2 whitespace-nowrap">x · x</td>
                      <td className="p-2 font-bold text-indigo-700 whitespace-nowrap">
                        <Pow base="x" exp="2" />
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2 font-sans font-semibold text-sky-900 break-words">{t.tileRectRightLabel}</td>
                      <td className="p-2 whitespace-nowrap">{tileA} · x</td>
                      <td className="p-2 font-bold text-sky-700 whitespace-nowrap">{tileA} · x</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-sans font-semibold text-emerald-900 break-words">{t.tileRectBottomLabel}</td>
                      <td className="p-2 whitespace-nowrap">x · {tileB}</td>
                      <td className="p-2 font-bold text-emerald-700 whitespace-nowrap">{tileB} · x</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-sans font-semibold text-amber-900 break-words">{t.tileUnitLabel}</td>
                      <td className="p-2 whitespace-nowrap">{tileA} · {tileB}</td>
                      <td className="p-2 font-bold text-amber-700 whitespace-nowrap">{prodAB}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-wrap items-center justify-between gap-2 min-w-0">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold text-emerald-800 uppercase block mb-0.5">
                    {toCleanUppercase(t.labTotalAreaHeader)}:
                  </span>
                  <div className="text-sm sm:text-base font-mono font-black text-emerald-950 flex flex-wrap items-center gap-1">
                    <span>(x ＋ {tileA}) · (x ＋ {tileB}) ＝</span>
                    <Pow base="x" exp="2" />
                    <span>＋ {sumAB} · x ＋ {prodAB}</span>
                  </div>
                </div>
                <span className="shrink-0 px-2.5 py-1 bg-white rounded-lg border border-emerald-300 text-xs font-bold text-emerald-800 font-mono">
                  {t.labDegreeBadge}
                </span>
              </div>
            </div>

            {/* Interactive SVG Algebra Tiles Canvas */}
            <div className="lg:col-span-7 bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200 flex flex-col items-center justify-center w-full min-w-0">
              <svg
                viewBox="0 0 360 320"
                role="img"
                aria-label={t.svgAria}
                className="w-full max-w-[460px] h-auto mx-auto block select-none rounded-xl bg-white border border-slate-200"
              >
                <text x={originX + xLen / 2} y="24" textAnchor="middle" fill="#312e81" fontSize="13" fontWeight="800">
                  x
                </text>
                <line x1={originX} y1="31" x2={originX + xLen} y2="31" stroke="#4f46e5" strokeWidth="1.5" />

                <text x={originX + xLen + widthA / 2} y="24" textAnchor="middle" fill="#0369a1" fontSize="13" fontWeight="800">
                  {tileA}
                </text>
                <line x1={originX + xLen} y1="31" x2={originX + totalW} y2="31" stroke="#0284c7" strokeWidth="1.5" />

                <text x="42" y={originY + xLen / 2 + 4} textAnchor="middle" fill="#312e81" fontSize="13" fontWeight="800">
                  x
                </text>
                <line x1="53" y1={originY} x2="53" y2={originY + xLen} stroke="#4f46e5" strokeWidth="1.5" />

                <text x="42" y={originY + xLen + heightB / 2 + 4} textAnchor="middle" fill="#047857" fontSize="13" fontWeight="800">
                  {tileB}
                </text>
                <line x1="53" y1={originY + xLen} x2="53" y2={originY + totalH} stroke="#059669" strokeWidth="1.5" />

                <rect
                  x={originX}
                  y={originY}
                  width={xLen}
                  height={xLen}
                  fill="#e0e7ff"
                  stroke="#4338ca"
                  strokeWidth="1.6"
                />
                <text
                  x={originX + xLen / 2}
                  y={originY + xLen / 2 + 5}
                  textAnchor="middle"
                  fill="#312e81"
                  fontSize="16"
                  fontWeight="800"
                >
                  x²
                </text>

                {Array.from({ length: tileA }, (_, idx) => (
                  <g key={`col-${idx}`}>
                    <rect
                      x={originX + xLen + idx * unitPx}
                      y={originY}
                      width={unitPx}
                      height={xLen}
                      fill="#e0f2fe"
                      stroke="#0284c7"
                      strokeWidth="1.2"
                    />
                    <text
                      x={originX + xLen + idx * unitPx + unitPx / 2}
                      y={originY + xLen / 2 + 4}
                      textAnchor="middle"
                      fill="#0369a1"
                      fontSize="11"
                      fontWeight="700"
                    >
                      x
                    </text>
                  </g>
                ))}

                {Array.from({ length: tileB }, (_, rIdx) => (
                  <g key={`row-${rIdx}`}>
                    <rect
                      x={originX}
                      y={originY + xLen + rIdx * unitPx}
                      width={xLen}
                      height={unitPx}
                      fill="#d1fae5"
                      stroke="#059669"
                      strokeWidth="1.2"
                    />
                    <text
                      x={originX + xLen / 2}
                      y={originY + xLen + rIdx * unitPx + unitPx / 2 + 4}
                      textAnchor="middle"
                      fill="#065f46"
                      fontSize="11"
                      fontWeight="700"
                    >
                      x
                    </text>
                  </g>
                ))}

                {Array.from({ length: tileB }, (_, rIdx) =>
                  Array.from({ length: tileA }, (__, cIdx) => (
                    <g key={`unit-${rIdx}-${cIdx}`}>
                      <rect
                        x={originX + xLen + cIdx * unitPx}
                        y={originY + xLen + rIdx * unitPx}
                        width={unitPx}
                        height={unitPx}
                        fill="#fef3c7"
                        stroke="#d97706"
                        strokeWidth="1.2"
                      />
                      <text
                        x={originX + xLen + cIdx * unitPx + unitPx / 2}
                        y={originY + xLen + rIdx * unitPx + unitPx / 2 + 4}
                        textAnchor="middle"
                        fill="#92400e"
                        fontSize="10"
                        fontWeight="700"
                      >
                        1
                      </text>
                    </g>
                  ))
                )}

                <rect
                  x={originX}
                  y={originY}
                  width={totalW}
                  height={totalH}
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="2"
                />
              </svg>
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
            {/* PROBLEM 1 */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between min-w-0">
              <div className="min-w-0">
                <span className="inline-block px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold text-[11px] sm:text-xs rounded-full uppercase mb-3">
                  {toCleanUppercase(t.prob1Badge)}
                </span>
                <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-2 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.prob1Title}
                </h3>
                <div className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4 space-y-1 break-words [overflow-wrap:anywhere]">
                  <p>{t.prob1DescPre}</p>
                  <div className="font-mono font-bold text-slate-800 p-2 bg-slate-50 rounded-lg border border-slate-200 inline-flex flex-wrap items-center gap-1">
                    <span>A(x) ＝ 2 · x － 3</span>
                  </div>
                  <p>{t.prob1DescMid}</p>
                  <div className="font-mono font-bold text-slate-800 p-2 bg-slate-50 rounded-lg border border-slate-200 inline-flex flex-wrap items-center gap-1">
                    <span>B(x) ＝</span>
                    <Pow base="x" exp="2" />
                    <span>＋ 4 · x － 5</span>
                  </div>
                  <p>{t.prob1DescPost}</p>
                </div>

                <div className="w-full mb-4 rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full table-fixed text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold">
                      <tr>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob1ColStep}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob1ColExpr}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob1ColResult}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs font-mono">
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob1Step1}</td>
                        <td className="p-2 sm:p-2.5 break-words">
                          <span>2 · x · (</span>
                          <Pow base="x" exp="2" />
                          <span>＋ 4 · x － 5)</span>
                        </td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">
                          <span>2 ·</span>
                          <Pow base="x" exp="3" />
                          <span>＋ 8 ·</span>
                          <Pow base="x" exp="2" />
                          <span>－ 10 · x</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob1Step2}</td>
                        <td className="p-2 sm:p-2.5 break-words">
                          <span>－3 · (</span>
                          <Pow base="x" exp="2" />
                          <span>＋ 4 · x － 5)</span>
                        </td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">
                          <span>－3 ·</span>
                          <Pow base="x" exp="2" />
                          <span>－ 12 · x ＋ 15</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob1Step3}</td>
                        <td className="p-2 sm:p-2.5 break-words">
                          <span>2 ·</span>
                          <Pow base="x" exp="3" />
                          <span>＋ (8 － 3) ·</span>
                          <Pow base="x" exp="2" />
                          <span>＋ (－10 － 12) · x ＋ 15</span>
                        </td>
                        <td className="p-2 sm:p-2.5 font-bold text-emerald-800 break-words">
                          <span>2 ·</span>
                          <Pow base="x" exp="3" />
                          <span>＋ 5 ·</span>
                          <Pow base="x" exp="2" />
                          <span>－ 22 · x ＋ 15</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-slate-800 space-y-1 break-words [overflow-wrap:anywhere]">
                  <div>
                    <strong>{t.prob1ResProd}</strong>{' '}
                    <span className="font-mono font-bold text-emerald-900 inline-flex flex-wrap items-center gap-1">
                      <span>A(x) · B(x) ＝ 2 ·</span>
                      <Pow base="x" exp="3" />
                      <span>＋ 5 ·</span>
                      <Pow base="x" exp="2" />
                      <span>－ 22 · x ＋ 15</span>
                    </span>
                  </div>
                  <div>
                    <strong>{t.prob1ResDeg}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* PROBLEM 2 */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between min-w-0">
              <div className="min-w-0">
                <span className="inline-block px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold text-[11px] sm:text-xs rounded-full uppercase mb-3">
                  {toCleanUppercase(t.prob2Badge)}
                </span>
                <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-2 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.prob2Title}
                </h3>
                <div className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4 space-y-1 break-words [overflow-wrap:anywhere]">
                  <p>
                    {t.prob2DescPre}{' '}
                    <span className="font-mono font-bold text-slate-900 whitespace-nowrap">L ＝ 3 · x ＋ 2</span>{' '}
                    {t.prob2DescMid}{' '}
                    <span className="font-mono font-bold text-slate-900 whitespace-nowrap">W ＝ 2 · x － 1</span>{' '}
                    {t.prob2DescPost}
                  </p>
                </div>

                <svg
                  viewBox="0 0 420 140"
                  role="img"
                  aria-label={t.prob2SvgAria}
                  className="w-full max-w-[440px] h-auto mx-auto block select-none mb-4 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <text x="210" y="20" textAnchor="middle" fill="#1e293b" fontSize="12" fontWeight="700">
                    {t.prob2SvgTitle}
                  </text>
                  <rect x="95" y="34" width="230" height="72" rx="4" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="210" y="52" textAnchor="middle" fill="#312e81" fontSize="12" fontWeight="700">
                    3 · x ＋ 2
                  </text>
                  <text x="84" y="74" textAnchor="end" fill="#0f766e" fontSize="12" fontWeight="700">
                    2 · x － 1
                  </text>
                </svg>

                <div className="w-full mb-4 rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full table-fixed text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold">
                      <tr>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob2ColStep}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob2ColExpr}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob2ColCalc}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs font-mono">
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob2Step1}</td>
                        <td className="p-2 sm:p-2.5 break-words">(3 · x ＋ 2) · (2 · x － 1)</td>
                        <td className="p-2 sm:p-2.5 break-words">3 · x · (2 · x － 1) ＋ 2 · (2 · x － 1)</td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob2Step2}</td>
                        <td className="p-2 sm:p-2.5 break-words">
                          <span>6 ·</span>
                          <Pow base="x" exp="2" />
                          <span>－ 3 · x ＋ 4 · x － 2</span>
                        </td>
                        <td className="p-2 sm:p-2.5 break-words">
                          <span>6 ·</span>
                          <Pow base="x" exp="2" />
                          <span>＋ (－3 ＋ 4) · x － 2</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob2Step3}</td>
                        <td className="p-2 sm:p-2.5 break-words">E(x)</td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">
                          <span>6 ·</span>
                          <Pow base="x" exp="2" />
                          <span>＋ x － 2</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-slate-800 space-y-1 break-words [overflow-wrap:anywhere]">
                  <div>
                    <strong>{t.prob2ResArea}</strong>{' '}
                    <span className="font-mono font-bold text-emerald-900 inline-flex flex-wrap items-center gap-1">
                      <span>E(x) ＝ 6 ·</span>
                      <Pow base="x" exp="2" />
                      <span>＋ x － 2</span>
                    </span>
                    .
                  </div>
                  <div>
                    <strong>{t.prob2ResVal}</strong>
                  </div>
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
              <ul className="space-y-2.5 text-xs sm:text-sm text-amber-900 leading-relaxed min-w-0">
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert1Title}</strong> {t.alert1DescPre}{' '}
                    <span className="inline-flex items-center gap-1 font-mono font-bold">
                      <Pow base="x" exp="2" />
                      <span>·</span>
                      <Pow base="x" exp="3" />
                      <span>＝</span>
                      <Pow base="x" exp="5" />
                    </span>{' '}
                    {t.alert1DescMid}{' '}
                    <span className="inline-flex items-center font-mono font-bold">
                      <Pow base="x" exp="6" />
                    </span>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert2Title}</strong> {t.alert2DescPre}{' '}
                    <span className="font-mono font-bold">(x ＋ 2) · (x ＋ 3)</span>{' '}
                    {t.alert2DescMid}{' '}
                    <span className="font-mono font-bold">
                      <Pow base="x" exp="2" /> ＋ 3 · x ＋ 2 · x ＋ 6 ＝ <Pow base="x" exp="2" /> ＋ 5 · x ＋ 6
                    </span>{' '}
                    {t.alert2DescPost}
                  </span>
                </li>
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert3Title}</strong> {t.alert3DescPre}{' '}
                    <span className="font-mono font-bold">－2 · (x － 4)</span>, {t.alert3DescMid}{' '}
                    <span className="font-mono font-bold">－2 · x ＋ 8</span>.
                  </span>
                </li>
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert4Title}</strong> {t.alert4DescPre}{' '}
                    <span className="inline-flex items-center gap-1 font-mono font-bold">
                      <Pow base="x" exp="2" />
                      <span>＋</span>
                      <Pow base="x" exp="2" />
                      <span>＝ 2 ·</span>
                      <Pow base="x" exp="2" />
                    </span>
                    , {t.alert4DescMid}{' '}
                    <span className="inline-flex items-center gap-1 font-mono font-bold">
                      <Pow base="x" exp="2" />
                      <span>·</span>
                      <Pow base="x" exp="2" />
                      <span>＝</span>
                      <Pow base="x" exp="4" />
                    </span>
                    .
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
            href="/g-gymnasiou/12-pollaplasiasmos-polionimon-ask"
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