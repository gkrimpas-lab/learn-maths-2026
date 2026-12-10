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
          {value}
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
        <span>{min}</span>
        <span>{Math.round((min + max) / 2)}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

const I18N = {
  el: {
    pageTitle: "Αλγεβρικές Ταυτότητες: Γινόμενο Αθροίσματος επί Διαφορά | Θεωρία Γ' Γυμνασίου",
    pageDesc: "Αναλυτική θεωρία για το γινόμενο αθροίσματος επί διαφορά (α + β)(α - β) = α² - β², την αλγεβρική απόδειξη, τη γεωμετρική ερμηνεία, διαδραστικό εργαστήριο και λυμένα προβλήματα.",
    backNav: "Γ' Γυμνασίου",
    heroBadge: "ΚΕΦΑΛΑΙΟ 14 • Γ' ΓΥΜΝΑΣΙΟΥ",
    heroTitle: "Ταυτότητες: Γινόμενο Αθροίσματος επί Διαφορά",
    heroDesc: "Πώς υπολογίζουμε το γινόμενο του αθροίσματος δύο όρων επί τη διαφορά τους; Ανακαλύψτε την ταυτότητα (α ＋ β) · (α － β) ＝ α² － β² μέσα από την αλγεβρική απόδειξη, τη γεωμετρική αναδιάταξη εμβαδών, διαδραστικό εργαστήριο και προβλήματα.",
    btnExercises: "ΑΣΚΗΣΕΙΣ",
    btnGoExercises: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    card1Badge: "1",
    card1Title: "Το Γινόμενο Αθροίσματος επί Διαφορά",
    card1Desc: "Για οποιουσδήποτε πραγματικούς αριθμούς ή αλγεβρικές παραστάσεις α και β, το γινόμενο του αθροίσματός τους επί τη διαφορά τους ισούται με το τετράγωνο του πρώτου μείον το τετράγωνο του δεύτερου:",
    card1VerbalRule: "«(Πρώτος ＋ Δεύτερος) · (Πρώτος － Δεύτερος) ＝ (Πρώτος)² － (Δεύτερος)²»",
    card1CommNote: "Επειδή ο πολλαπλασιασμός είναι αντιμεταθετικός, ισχύει επίσης: (α － β) · (α ＋ β) ＝ α² － β².",

    card2Badge: "2",
    card2Title: "Αλγεβρική Απόδειξη της Ταυτότητας",
    card2Desc: "Εφαρμόζοντας την επιμεριστική ιδιότητα και ανάγοντας τους όμοιους όρους, οι μεσαίοι όροι αλληλοαναιρούνται:",
    card2ProofTitle: "Βήματα Αλγεβρικής Απόδειξης:",
    card2CancelNote: "Οι όροι －α · β και ＋β · α είναι αντίθετοι, οπότε το άθροισμά τους είναι 0!",

    card3Badge: "3",
    card3Title: "Γεωμετρική Ερμηνεία του (α ＋ β) · (α － β)",
    card3Desc: "Έστω α ＞ β ＞ 0. Ξεκινάμε από ένα τετράγωνο πλευράς α (εμβαδόν α²) και αφαιρούμε από τη γωνία του ένα μικρότερο τετράγωνο πλευράς β (εμβαδόν β²), οπότε μένει εμβαδόν α² － β²:",
    card3Step1: "1. Το εναπομείναν σχήμα χωρίζεται σε δύο ορθογώνια: ένα διαστάσεων α × (α － β) και ένα διαστάσεων β × (α － β).",
    card3Step2: "2. Μεταφέροντας το κάτω ορθογώνιο δίπλα στο πάνω, σχηματίζεται ένα ενιαίο ορθογώνιο μήκους (α ＋ β) και πλάτους (α － β).",
    card3Step3: "3. Επομένως, το εμβαδόν του νέου ορθογωνίου (α ＋ β) · (α － β) ισούται ακριβώς με α² － β².",

    labBadge: "ΕΡΓΑΣΤΗΡΙΟ ΓΙΝΟΜΕΝΟΥ ΑΘΡΟΙΣΜΑΤΟΣ ΕΠΙ ΔΙΑΦΟΡΑ",
    labTitle: "Γεωμετρική & Αριθμητική Επαλήθευση: (α ＋ β) · (α － β)",
    labDesc: "Ρυθμίστε τα μήκη α και β (α ＞ β) για να δείτε πώς η διαφορά τετραγώνων α² － β² αναδιατάσσεται στο ορθογώνιο (α ＋ β) · (α － β).",
    sliderLabelA: "Πλευρά μεγάλου τετραγώνου (α):",
    sliderLabelB: "Πλευρά αφαιρούμενου τετραγώνου (β):",
    svgAria: "Γεωμετρική ερμηνεία της ταυτότητας (α + β)(α - β) = α² - β²",
    svgTitleLeft: "Αρχικό: α² － β²",
    svgTitleRight: "Αναδιάταξη: (α ＋ β)·(α － β)",
    tableColPart: "Στοιχείο",
    tableColFormula: "Τύπος",
    tableColValue: "Τιμή",
    rowSumFactor: "Άθροισμα (α ＋ β)",
    rowDiffFactor: "Διαφορά (α － β)",
    rowDiffSquares: "Διαφορά τετραγώνων α² － β²",
    labVerifyHeader: "ΕΠΑΛΗΘΕΥΣΗ ΤΑΥΤΟΤΗΤΑΣ",

    solvedTitle: "Λυμένα Προβλήματα Εφαρμογής",
    prob1Badge: "ΠΡΟΒΛΗΜΑ 1: ΑΝΑΠΤΥΓΜΑ ΓΙΝΟΜΕΝΟΥ",
    prob1Title: "Υπολογισμός γινομένου αθροίσματος επί διαφορά",
    prob1DescPre: "Να αναπτυχθεί η παράσταση:",
    prob1DescPost: "εφαρμόζοντας την ταυτότητα του γινομένου αθροίσματος επί διαφορά.",
    prob1ColStep: "Βήμα",
    prob1ColExpr: "Εφαρμογή Ταυτότητας",
    prob1ColResult: "Αποτέλεσμα",
    prob1Step1: "1. Αναγνώριση α και β",
    prob1Step2: "2. Εφαρμογή α² － β²",
    prob1ResFinal: "Τελικό Ανάπτυγμα:",

    prob2Badge: "ΠΡΟΒΛΗΜΑ 2: ΥΠΟΛΟΓΙΣΜΟΣ 104 · 96 & ΓΕΩΜΕΤΡΙΑ",
    prob2Title: "Γρήγορος νοερός πολλαπλασιασμός & εμβαδόν ορθογωνίου",
    prob2DescPre: "α) Να υπολογιστεί το γινόμενο",
    prob2DescMid: "γράφοντας 104 ＝ 100 ＋ 4 και 96 ＝ 100 － 4.",
    prob2DescPost: "β) Ορθογώνιο έχει μήκος (x ＋ 5) μέτρα και πλάτος (x － 5) μέτρα (x ＞ 5). Εκφράστε το εμβαδόν E(x) ως πολυώνυμο.",
    prob2ColPart: "Ερώτημα",
    prob2ColMethod: "Ανάλυση με (α ＋ β)(α － β)",
    prob2ColResult: "Αποτέλεσμα",
    prob2RowA: "α) 104 · 96",
    prob2RowB: "β) Εμβαδόν E(x)",
    prob2ResA: "104 · 96 ＝ 100² － 4² ＝ 10.000 － 16 ＝ 9.984.",
    prob2ResB: "Εμβαδόν ορθογωνίου: E(x) ＝ x² － 25 τ.μ.",

    alertTitle: "ΠΡΟΣΟΧΗ: ΣΥΝΗΘΗ ΛΑΘΗ ΣΤΟ ΓΙΝΟΜΕΝΟ ΑΘΡΟΙΣΜΑΤΟΣ ΕΠΙ ΔΙΑΦΟΡΑ",
    alert1Title: "Πρόσημο ανάμεσα στα δύο τετράγωνα:",
    alert1DescPre: "Στο γινόμενο",
    alert1DescMid: "ανάμεσα στα τετράγωνα μπαίνει πάντα ΠΛΗΝ (－):",
    alert1DescPost: "και ΟΧΙ συν (＋).",
    alert2Title: "Ύψωση στο τετράγωνο όλου του όρου:",
    alert2DescPre: "Όταν ο όρος έχει συντελεστή, όπως το 4 · x, υψώνουμε στο τετράγωνο ΚΑΙ το 4 ΚΑΙ το x:",
    alert3Title: "Σειρά των όρων στη διαφορά:",
    alert3DescPre: "Αν οι όροι είναι γραμμένοι ανάποδα στο άθροισμα, όπως",
    alert3DescMid: "κοιτάμε ποιος όρος έχει το πλην στη διαφορά (εδώ το 3):",
    alert4Title: "Διάκριση από το τετράγωνο διαφοράς:",
    alert4DescPre: "Το",
    alert4DescMid: "δίνει διώνυμο α² － β², ενώ το",
    alert4DescPost: "δίνει τριώνυμο α² － 2 · α · β ＋ β².",

    bottomTitle: "Εξασκηθείτε στο Γινόμενο Αθροίσματος επί Διαφορά!",
    bottomDesc: "Δοκιμάστε τις γνώσεις σας σε διαδραστικές ασκήσεις και προβλήματα με δεξαμενές εκδοχών και άμεση ανατροφοδότηση.",
    bottomBtn: "ΜΕΤΑΒΑΣΗ ΣΤΙΣ ΑΣΚΗΣΕΙΣ",

    breadcrumbHome: "Αρχική",
    breadcrumbGrade: "Γ' Γυμνασίου",
    breadcrumbChapter: "Ταυτότητες: Γινόμενο Αθροίσματος επί Διαφορά"
  },
  en: {
    pageTitle: "Algebraic Identities: Product of a Sum and a Difference | Grade 9 Theory",
    pageDesc: "Complete theory on the product of a sum and a difference (a + b)(a - b) = a² - b², algebraic proof, geometric interpretation, interactive lab, and solved problems.",
    backNav: "Grade 9",
    heroBadge: "CHAPTER 14 • GRADE 9",
    heroTitle: "Identities: Product of a Sum and a Difference",
    heroDesc: "How do we compute the product of the sum of two terms by their difference? Master the identity (a ＋ b) · (a － b) ＝ a² － b² through algebraic proof, geometric area rearrangement, an interactive lab, and problems.",
    btnExercises: "EXERCISES",
    btnGoExercises: "GO TO EXERCISES",

    card1Badge: "1",
    card1Title: "Product of a Sum and a Difference",
    card1Desc: "For any real numbers or algebraic expressions a and b, the product of their sum and their difference equals the square of the first minus the square of the second:",
    card1VerbalRule: "'(First ＋ Second) · (First － Second) ＝ (First)² － (Second)²'",
    card1CommNote: "Because multiplication is commutative, it also holds that: (a － b) · (a ＋ b) ＝ a² － b².",

    card2Badge: "2",
    card2Title: "Algebraic Proof of the Identity",
    card2Desc: "Applying the distributive property and combining like terms causes the middle terms to cancel out completely:",
    card2ProofTitle: "Algebraic Proof Steps:",
    card2CancelNote: "The terms －a · b and ＋b · a are opposites, so their sum is 0!",

    card3Badge: "3",
    card3Title: "Geometric Interpretation of (a ＋ b) · (a － b)",
    card3Desc: "Let a ＞ b ＞ 0. Start with a square of side a (area a²) and remove a smaller corner square of side b (area b²), leaving area a² － b²:",
    card3Step1: "1. The remaining L-shaped region splits into two rectangles: one of size a × (a － b) and one of size b × (a － b).",
    card3Step2: "2. Moving the bottom rectangle next to the top one forms a single rectangle of length (a ＋ b) and width (a － b).",
    card3Step3: "3. Therefore, the area of this new rectangle (a ＋ b) · (a － b) equals a² － b².",

    labBadge: "SUM & DIFFERENCE PRODUCT LAB",
    labTitle: "Geometric & Numerical Verification: (a ＋ b) · (a － b)",
    labDesc: "Adjust lengths a and b (a ＞ b) to see how the difference of squares a² － b² rearranges into the rectangle (a ＋ b) · (a － b).",
    sliderLabelA: "Large square side (a):",
    sliderLabelB: "Removed square side (b):",
    svgAria: "Geometric interpretation of the identity (a + b)(a - b) = a² - b²",
    svgTitleLeft: "Initial: a² － b²",
    svgTitleRight: "Rearranged: (a ＋ b)·(a － b)",
    tableColPart: "Element",
    tableColFormula: "Formula",
    tableColValue: "Value",
    rowSumFactor: "Sum (a ＋ b)",
    rowDiffFactor: "Difference (a － b)",
    rowDiffSquares: "Difference of squares a² － b²",
    labVerifyHeader: "IDENTITY VERIFICATION",

    solvedTitle: "Solved Applied Problems",
    prob1Badge: "PROBLEM 1: EXPANDING PRODUCT",
    prob1Title: "Expanding a product of sum and difference",
    prob1DescPre: "Expand the expression:",
    prob1DescPost: "using the product of a sum and a difference identity.",
    prob1ColStep: "Step",
    prob1ColExpr: "Applying Identity",
    prob1ColResult: "Result",
    prob1Step1: "1. Identify a and b",
    prob1Step2: "2. Apply a² － b²",
    prob1ResFinal: "Final Expansion:",

    prob2Badge: "PROBLEM 2: MENTAL MULTIPLICATION 104 · 96 & GEOMETRY",
    prob2Title: "Fast mental product & rectangle area",
    prob2DescPre: "a) Compute the product",
    prob2DescMid: "by writing 104 ＝ 100 ＋ 4 and 96 ＝ 100 － 4.",
    prob2DescPost: "b) A rectangle has length (x ＋ 5) meters and width (x － 5) meters (x ＞ 5). Express its area A(x) as a polynomial.",
    prob2ColPart: "Part",
    prob2ColMethod: "Breakdown with (a ＋ b)(a － b)",
    prob2ColResult: "Result",
    prob2RowA: "a) 104 · 96",
    prob2RowB: "b) Area A(x)",
    prob2ResA: "104 · 96 ＝ 100² － 4² ＝ 10,000 － 16 ＝ 9,984.",
    prob2ResB: "Rectangle area: A(x) ＝ x² － 25 sq. m.",

    alertTitle: "CAUTION: COMMON PITFALLS IN SUM & DIFFERENCE PRODUCT",
    alert1Title: "Sign between the two squares:",
    alert1DescPre: "In the product",
    alert1DescMid: "a MINUS sign (－) always separates the squares:",
    alert1DescPost: "and NOT a plus sign (＋).",
    alert2Title: "Squaring the entire term:",
    alert2DescPre: "When a term has a coefficient such as 4 · x, square BOTH 4 AND x:",
    alert3Title: "Order of terms in the difference:",
    alert3DescPre: "If the sum terms are written in reverse order, such as",
    alert3DescMid: "follow the order of the difference (here 3 has the minus):",
    alert4Title: "Distinguish from square of a difference:",
    alert4DescPre: "The product",
    alert4DescMid: "gives a binomial a² － b², whereas",
    alert4DescPost: "gives a trinomial a² － 2 · a · b ＋ b².",

    bottomTitle: "Practice Product of a Sum and a Difference!",
    bottomDesc: "Test your skills with interactive exercises and problems drawn from multi-variant pools with instant feedback.",
    bottomBtn: "GO TO EXERCISES",

    breadcrumbHome: "Home",
    breadcrumbGrade: "Grade 9",
    breadcrumbChapter: "Identities: Product of a Sum and a Difference"
  }
};

export default function DiaforaTetragononTheory() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const pageUrl = `${baseUrl}/g-gymnasiou/15-diafora-tetragonon`;

  const [segA, setSegA] = useState(6);
  const [segB, setSegB] = useState(2);

  const sumAB = segA + segB;
  const diffAB = segA - segB;
  const prodVal = sumAB * diffAB;
  const aSq = segA * segA;
  const bSq = segB * segB;

  // Διαστάσεις SVG αναλογικές με segA και segB (χωρίς κενά/επικαλύψεις)
  const scalePx = 18;
  const pxA = segA * scalePx;
  const pxB = segB * scalePx;
  const pxDiff = diffAB * scalePx;

  const leftX = 24;
  const leftY = 42;
  const rightX = 186;
  const rightY = 58;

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
          href="/g-gymnasiou/15-diafora-tetragonon-ask"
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
                href="/g-gymnasiou/15-diafora-tetragonon-ask"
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
          {/* CARD 1: Ταυτότητα (α + β)(α - β) = α² - β² */}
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

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">
                {t.card1Desc}
              </p>

              <div className="p-3.5 bg-indigo-900 text-white rounded-xl sm:rounded-2xl text-center shadow-inner font-mono text-xs sm:text-sm font-black">
                <span className="inline-flex flex-wrap items-center justify-center gap-1">
                  <span>(α ＋ β) · (α － β) ＝</span>
                  <Pow base="α" exp="2" />
                  <span>－</span>
                  <Pow base="β" exp="2" />
                </span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 space-y-1.5 min-w-0">
                <p className="font-semibold text-indigo-950 break-words [overflow-wrap:anywhere]">
                  {t.card1VerbalRule}
                </p>
                <p className="text-slate-600 break-words [overflow-wrap:anywhere]">
                  {t.card1CommNote}
                </p>
              </div>
            </div>
          </div>

          {/* CARD 2: Αλγεβρική Απόδειξη */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-colors min-w-0">
            <div className="min-w-0 space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-indigo-100 text-indigo-700 font-black flex items-center justify-center text-sm sm:text-lg shrink-0">
                  {t.card2Badge}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.card2Title}
                </h2>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">
                {t.card2Desc}
              </p>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 space-y-1.5 min-w-0">
                <div className="font-bold text-slate-900">{t.card2ProofTitle}</div>
                <div className="font-mono text-indigo-950 space-y-1 break-words [overflow-wrap:anywhere]">
                  <div>(α ＋ β) · (α － β)</div>
                  <div>
                    ＝ <Pow base="α" exp="2" /> － α · β ＋ β · α － <Pow base="β" exp="2" />
                  </div>
                  <div className="font-bold text-indigo-700">
                    ＝ <Pow base="α" exp="2" /> － <Pow base="β" exp="2" />
                  </div>
                </div>
                <p className="text-[11px] text-emerald-800 font-semibold pt-1 break-words [overflow-wrap:anywhere]">
                  {t.card2CancelNote}
                </p>
              </div>
            </div>
          </div>

          {/* CARD 3: Γεωμετρική Ερμηνεία */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-colors min-w-0">
            <div className="min-w-0 space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-indigo-100 text-indigo-700 font-black flex items-center justify-center text-sm sm:text-lg shrink-0">
                  {t.card3Badge}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere]">
                  {t.card3Title}
                </h2>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">
                {t.card3Desc}
              </p>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 space-y-1.5 min-w-0">
                <p className="break-words [overflow-wrap:anywhere]">{t.card3Step1}</p>
                <p className="break-words [overflow-wrap:anywhere]">{t.card3Step2}</p>
                <p className="font-semibold text-indigo-950 break-words [overflow-wrap:anywhere]">{t.card3Step3}</p>
              </div>
            </div>
          </div>
        </div>

        {/* INTERACTIVE LAB */}
        <section className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 border border-slate-200 shadow-md mb-8 sm:mb-12 w-full min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-5 border-b border-slate-100">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-1.5">
                🟪 {toCleanUppercase(t.labBadge)}
              </div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 break-words [overflow-wrap:anywhere]">
                {t.labTitle}
              </h2>
            </div>
            <div className="text-xs text-slate-500 max-w-xs break-words [overflow-wrap:anywhere]">
              {t.labDesc}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start w-full min-w-0">
            {/* Controls & Numerical Breakdown */}
            <div className="lg:col-span-5 space-y-5 bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200 w-full min-w-0">
              <div className="space-y-4">
                <CustomSlider label={t.sliderLabelA} min={4} max={8} value={segA} onChange={setSegA} color="#4f46e5" />
                <CustomSlider label={t.sliderLabelB} min={1} max={3} value={segB} onChange={setSegB} color="#0284c7" />
              </div>

              <div className="w-full rounded-xl border border-slate-200 bg-white overflow-hidden">
                <table className="w-full table-fixed text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold">
                    <tr>
                      <th className="p-2 border-b break-words">{t.tableColPart}</th>
                      <th className="p-2 border-b break-words">{t.tableColFormula}</th>
                      <th className="p-2 border-b break-words">{t.tableColValue}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono">
                    <tr>
                      <td className="p-2 font-sans font-semibold text-indigo-900 break-words">{t.rowSumFactor}</td>
                      <td className="p-2 whitespace-nowrap">{segA} ＋ {segB}</td>
                      <td className="p-2 font-bold text-indigo-700 whitespace-nowrap">{sumAB}</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-sans font-semibold text-sky-900 break-words">{t.rowDiffFactor}</td>
                      <td className="p-2 whitespace-nowrap">{segA} － {segB}</td>
                      <td className="p-2 font-bold text-sky-700 whitespace-nowrap">{diffAB}</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-sans font-semibold text-purple-900 break-words">{t.rowDiffSquares}</td>
                      <td className="p-2 whitespace-nowrap">
                        <Pow base={segA} exp="2" /> － <Pow base={segB} exp="2" />
                      </td>
                      <td className="p-2 font-bold text-purple-700 whitespace-nowrap">{aSq} － {bSq} ＝ {prodVal}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1 min-w-0">
                <span className="text-[11px] font-bold text-emerald-800 uppercase block">
                  {toCleanUppercase(t.labVerifyHeader)}:
                </span>
                <div className="text-xs sm:text-sm font-mono font-black text-emerald-950 break-words [overflow-wrap:anywhere]">
                  ({segA} ＋ {segB}) · ({segA} － {segB}) ＝ {sumAB} · {diffAB} ＝ {prodVal}
                </div>
                <div className="text-xs sm:text-sm font-mono font-bold text-indigo-900 break-words [overflow-wrap:anywhere]">
                  <Pow base={segA} exp="2" /> － <Pow base={segB} exp="2" /> ＝ {aSq} － {bSq} ＝ {prodVal}
                </div>
              </div>
            </div>

            {/* Interactive SVG Geometric Rearrangement Diagram */}
            <div className="lg:col-span-7 bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200 flex flex-col items-center justify-center w-full min-w-0">
              <svg
                viewBox="0 0 420 230"
                role="img"
                aria-label={t.svgAria}
                className="w-full max-w-[520px] h-auto mx-auto block select-none rounded-xl bg-white border border-slate-200"
              >
                {/* Left Shape: a^2 - b^2 */}
                <text x={leftX + pxA / 2} y="22" textAnchor="middle" fill="#1e293b" fontSize="11" fontWeight="800">
                  {t.svgTitleLeft}
                </text>
                {/* Top rectangle a x (a - b) */}
                <rect
                  x={leftX}
                  y={leftY}
                  width={pxA}
                  height={pxDiff}
                  fill="#e0e7ff"
                  stroke="#4338ca"
                  strokeWidth="1.5"
                />
                <text
                  x={leftX + pxA / 2}
                  y={leftY + pxDiff / 2 + 4}
                  textAnchor="middle"
                  fill="#312e81"
                  fontSize="10"
                  fontWeight="700"
                >
                  α·(α－β)＝{segA * diffAB}
                </text>
                {/* Bottom-left rectangle (a - b) x b */}
                <rect
                  x={leftX}
                  y={leftY + pxDiff}
                  width={pxDiff}
                  height={pxB}
                  fill="#bae6fd"
                  stroke="#0284c7"
                  strokeWidth="1.5"
                />
                <text
                  x={leftX + pxDiff / 2}
                  y={leftY + pxDiff + pxB / 2 + 4}
                  textAnchor="middle"
                  fill="#0369a1"
                  fontSize="9"
                  fontWeight="700"
                >
                  {diffAB * segB}
                </text>
                {/* Removed corner square b^2 (dashed) */}
                <rect
                  x={leftX + pxDiff}
                  y={leftY + pxDiff}
                  width={pxB}
                  height={pxB}
                  fill="#f8fafc"
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                />
                <text
                  x={leftX + pxDiff + pxB / 2}
                  y={leftY + pxDiff + pxB / 2 + 3}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="9"
                  fontWeight="700"
                >
                  －β²
                </text>

                {/* Arrow */}
                <line x1="164" y1="105" x2="178" y2="105" stroke="#4f46e5" strokeWidth="2" />
                <polygon points="178,101 184,105 178,109" fill="#4f46e5" />

                {/* Right Shape: Unified Rectangle (a + b) x (a - b) */}
                <text x={rightX + (pxA + pxB) / 2} y="22" textAnchor="middle" fill="#1e293b" fontSize="11" fontWeight="800">
                  {t.svgTitleRight}
                </text>
                {/* Left part: a x (a - b) */}
                <rect
                  x={rightX}
                  y={rightY}
                  width={pxA}
                  height={pxDiff}
                  fill="#e0e7ff"
                  stroke="#4338ca"
                  strokeWidth="1.5"
                />
                <text
                  x={rightX + pxA / 2}
                  y={rightY + pxDiff / 2 + 4}
                  textAnchor="middle"
                  fill="#312e81"
                  fontSize="10"
                  fontWeight="700"
                >
                  α·(α－β)
                </text>
                {/* Right rotated part: b x (a - b) */}
                <rect
                  x={rightX + pxA}
                  y={rightY}
                  width={pxB}
                  height={pxDiff}
                  fill="#bae6fd"
                  stroke="#0284c7"
                  strokeWidth="1.5"
                />
                <text
                  x={rightX + pxA + pxB / 2}
                  y={rightY + pxDiff / 2 + 4}
                  textAnchor="middle"
                  fill="#0369a1"
                  fontSize="9"
                  fontWeight="700"
                >
                  β·(α－β)
                </text>

                {/* Dimensions on right rectangle */}
                <text
                  x={rightX + (pxA + pxB) / 2}
                  y={rightY + pxDiff + 18}
                  textAnchor="middle"
                  fill="#1e293b"
                  fontSize="11"
                  fontWeight="800"
                >
                  α ＋ β ＝ {sumAB}
                </text>
                <text
                  x={rightX + (pxA + pxB) / 2}
                  y={rightY - 10}
                  textAnchor="middle"
                  fill="#047857"
                  fontSize="11"
                  fontWeight="800"
                >
                  {t.tableColValue}: {sumAB} · {diffAB} ＝ {prodVal}
                </text>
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
                    <span>(4 · x ＋ 3) · (4 · x － 3)</span>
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
                        <td className="p-2 sm:p-2.5 break-words">α ＝ 4 · x, β ＝ 3</td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">
                          <Pow base="α" exp="2" /> － <Pow base="β" exp="2" />
                        </td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob1Step2}</td>
                        <td className="p-2 sm:p-2.5 break-words">
                          <Pow base="(4 · x)" exp="2" /> － <Pow base="3" exp="2" />
                        </td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">
                          16 · <Pow base="x" exp="2" /> － 9
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-slate-800 space-y-1 break-words [overflow-wrap:anywhere]">
                  <div>
                    <strong>{t.prob1ResFinal}</strong>{' '}
                    <span className="font-mono font-bold text-emerald-900">
                      (4 · x ＋ 3) · (4 · x － 3) ＝ 16 · <Pow base="x" exp="2" /> － 9
                    </span>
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
                    <span className="font-mono font-bold text-slate-900">104 · 96</span>{' '}
                    {t.prob2DescMid}
                  </p>
                  <p>{t.prob2DescPost}</p>
                </div>

                <div className="w-full mb-4 rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full table-fixed text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold">
                      <tr>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob2ColPart}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob2ColMethod}</th>
                        <th className="p-2 sm:p-2.5 border-b break-words">{t.prob2ColResult}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs font-mono">
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob2RowA}</td>
                        <td className="p-2 sm:p-2.5 break-words">
                          (100 ＋ 4) · (100 － 4) ＝ <Pow base="100" exp="2" /> － <Pow base="4" exp="2" />
                        </td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">9.984</td>
                      </tr>
                      <tr>
                        <td className="p-2 sm:p-2.5 font-sans font-semibold break-words">{t.prob2RowB}</td>
                        <td className="p-2 sm:p-2.5 break-words">
                          (x ＋ 5) · (x － 5) ＝ <Pow base="x" exp="2" /> － <Pow base="5" exp="2" />
                        </td>
                        <td className="p-2 sm:p-2.5 font-bold text-indigo-700 break-words">
                          <Pow base="x" exp="2" /> － 25
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs sm:text-sm text-slate-800 space-y-1 break-words [overflow-wrap:anywhere]">
                  <div>
                    <strong>{t.prob2ResA}</strong>
                  </div>
                  <div>
                    <strong>{t.prob2ResB}</strong>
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
                    <span className="font-mono font-bold">(α ＋ β) · (α － β)</span>, {t.alert1DescMid}{' '}
                    <span className="font-mono font-bold">
                      <Pow base="α" exp="2" /> － <Pow base="β" exp="2" />
                    </span>{' '}
                    {t.alert1DescPost}
                  </span>
                </li>
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert2Title}</strong> {t.alert2DescPre}{' '}
                    <span className="font-mono font-bold">
                      (4 · x ＋ 1) · (4 · x － 1) ＝ 16 · <Pow base="x" exp="2" /> － 1
                    </span>{' '}
                    (και όχι 4 · <Pow base="x" exp="2" className="font-mono font-bold" /> － 1).
                  </span>
                </li>
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert3Title}</strong> {t.alert3DescPre}{' '}
                    <span className="font-mono font-bold">(3 ＋ x) · (x － 3) ＝ (x ＋ 3) · (x － 3)</span>, {t.alert3DescMid}{' '}
                    <span className="font-mono font-bold">
                      <Pow base="x" exp="2" /> － 9
                    </span>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-2 min-w-0">
                  <span className="font-bold shrink-0">•</span>
                  <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                    <strong>{t.alert4Title}</strong> {t.alert4DescPre}{' '}
                    <span className="font-mono font-bold">(α ＋ β) · (α － β)</span> {t.alert4DescMid}{' '}
                    <Pow base="(α － β)" exp="2" className="font-mono font-bold" /> {t.alert4DescPost}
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
            href="/g-gymnasiou/15-diafora-tetragonon-ask"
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