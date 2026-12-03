import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../../components/Layout';
import { LAYOUT } from '../../shared/layout-config';

// ---------------------------------------------------------
// ΒΟΗΘΗΤΙΚΕΣ ΣΥΝΑΡΤΗΣΕΙΣ & DEFENSIVE CHECKS
// ---------------------------------------------------------

function randInt(min, max) {
  const low = Math.ceil(min);
  const high = Math.floor(max);
  if (high < low) return low;
  return Math.floor(Math.random() * (high - low + 1)) + low;
}

function shuffle(array) {
  if (!Array.isArray(array)) return [];
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function gcd(a, b) {
  let x = Math.abs(Math.round(a || 0));
  let y = Math.abs(Math.round(b || 0));
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function extractPlainText(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractPlainText).join(' ');
  if (React.isValidElement(node)) {
    return extractPlainText(node.props?.children);
  }
  return '';
}

// Αυστηρή συνάρτηση αφαίρεσης τόνων για κεφαλαία (εξαιρείται το ΣΤ')
function toCleanUppercase(str) {
  if (!str) return '';
  const parts = String(str).split(/(ΣΤ')/g);
  return parts
    .map((part) => {
      if (part === "ΣΤ'") return "ΣΤ'";
      return part.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
    })
    .join('');
}

// Helper για εξασφάλιση ακριβώς 4 μοναδικών επιλογών MCQ
function makeUniqueMCQ(correctObj, candidates) {
  const seen = new Set([extractPlainText(correctObj.render).trim()]);
  const result = [correctObj];
  for (const cand of candidates) {
    const key = extractPlainText(cand?.render).trim();
    if (cand && key && !seen.has(key)) {
      seen.add(key);
      result.push(cand);
    }
    if (result.length === 4) break;
  }
  let idx = 1;
  while (result.length < 4) {
    const fallbackVal = String(idx * 9 + 4);
    if (!seen.has(fallbackVal)) {
      seen.add(fallbackVal);
      result.push({
        id: `fb_${idx}`,
        val: fallbackVal,
        render: <span className="font-mono">{fallbackVal}</span>,
      });
    }
    idx += 1;
  }
  return shuffle(result);
}

// Component για κανονική κατακόρυφη μορφή κλάσματος
export function Fraction({ num, den, size = 'md', className = '' }) {
  const sizeClasses = {
    sm: { numDen: 'text-xs sm:text-sm font-bold', line: 'w-full h-0.5' },
    md: { numDen: 'text-sm sm:text-base font-black', line: 'w-full h-0.5' },
    lg: { numDen: 'text-lg sm:text-xl font-black', line: 'w-full h-1' },
  };

  const selected = sizeClasses[size] || sizeClasses.md;

  return (
    <span
      className={`inline-flex flex-col items-center justify-center align-middle font-mono leading-none px-1 shrink-0 ${className}`}
    >
      <span className={`${selected.numDen} pb-0.5 whitespace-nowrap`}>{num}</span>
      <span className={`${selected.line} bg-current rounded-full my-0.5 min-w-[12px]`} />
      <span className={`${selected.numDen} pt-0.5 whitespace-nowrap`}>{den}</span>
    </span>
  );
}

// ---------------------------------------------------------
// ΛΕΞΙΚΟ i18n
// ---------------------------------------------------------

const TRANSLATIONS = {
  el: {
    pageTitle: "Ασκήσεις: Άγνωστος Μειωτέος - ΣΤ' Δημοτικού | LearnMaths.gr",
    pageDesc:
      "Διαδραστικές ασκήσεις με 10 θέματα (12 παραλλαγές το καθένα) και αυτόματη βαθμολόγηση στην επίλυση εξισώσεων με άγνωστο μειωτέο (x - α = β) για τη ΣΤ' Δημοτικού.",
    backText: "ΣΤ' Δημοτικού",
    theoryNav: "Θεωρία",
    badge: "ΚΕΦΑΛΑΙΟ 34 • ΣΤ' ΔΗΜΟΤΙΚΟΥ • ΕΞΑΣΚΗΣΗ",
    title: "Διαδραστικές Ασκήσεις: Άγνωστος Μειωτέος (x － α ＝ β)",
    desc: "Λύσε τα 10 δυναμικά θέματα για να εξασκηθείς στην επίλυση εξισώσεων αφαίρεσης με φυσικούς αριθμούς, δεκαδικούς, κλάσματα και προβλήματα καθημερινότητας.",
    newQuestions: "Νέες Ασκήσεις",
    exercise: "Άσκηση",
    trueBtn: "Σωστό",
    falseBtn: "Λάθος",
    inputPlaceholder: "Γράψε το αποτέλεσμα...",
    inputPlaceholderFraction: "π.χ. 5/7",
    inputPlaceholderDecimal: "π.χ. 7,7",
    tableHeaderElement: "Στοιχείο",
    tableHeaderFormula: "Πράξη / Μέθοδος",
    tableHeaderValue: "Τιμή",
    correctAnswerPrefix: "Σωστή απάντηση:",
    wrongAnswerPrefix: "Χρειάζεται προσοχή. Σωστή απάντηση:",
    solHeading: "Αναλυτική Λύση",
    checkBtn: "Έλεγχος Απαντήσεων",
    scoreBadge: "Σκορ",
    answeredBadge: "Απαντήθηκαν",
    percentage: "Ποσοστό",
    bottomHint: "Απάντησε και στις 10 ερωτήσεις και πάτησε «Έλεγχος Απαντήσεων».",
  },
  en: {
    pageTitle: "Exercises: Unknown Minuend - 6th Grade | LearnMaths.gr",
    pageDesc:
      "Interactive 10-question practice test (12 variants each) with automated scoring on solving subtraction equations with an unknown minuend (x - a = b) for 6th Grade.",
    backText: "6th Grade",
    theoryNav: "Theory",
    badge: "CHAPTER 34 • 6TH GRADE • PRACTICE",
    title: "Interactive Exercises: Unknown Minuend (x － a ＝ b)",
    desc: "Solve the 10 dynamic problems to practice solving subtraction equations with whole numbers, decimals, fractions, and practical word problems.",
    newQuestions: "New Exercises",
    exercise: "Exercise",
    trueBtn: "True",
    falseBtn: "False",
    inputPlaceholder: "Type your answer...",
    inputPlaceholderFraction: "e.g. 5/7",
    inputPlaceholderDecimal: "e.g. 7.7",
    tableHeaderElement: "Element",
    tableHeaderFormula: "Operation / Method",
    tableHeaderValue: "Value",
    correctAnswerPrefix: "Correct answer:",
    wrongAnswerPrefix: "Needs review. Correct answer:",
    solHeading: "Step-by-Step Solution",
    checkBtn: "Check Answers",
    scoreBadge: "Score",
    answeredBadge: "Answered",
    percentage: "Percentage",
    bottomHint: "Answer all 10 questions and press 'Check Answers'.",
  },
};

// ---------------------------------------------------------
// ΔΥΝΑΜΙΚΕΣ ΔΕΞΑΜΕΝΕΣ ΠΡΟΒΛΗΜΑΤΩΝ (Q9 & Q10 — 12 ΠΑΡΑΛΛΑΓΕΣ ΤΟ ΚΑΘΕΝΑ)
// ---------------------------------------------------------

function buildStandardProblem(locale) {
  const isEn = locale === 'en';
  const variant = randInt(1, 12);
  const mode = ((variant - 1) % 6) + 1;
  const sub = randInt(12, 38);
  const rem = randInt(25, 85);
  const total = sub + rem;

  const titles = {
    1: isEn ? 'Reading Book Pages' : 'Ανάγνωση Σελίδων Βιβλίου',
    2: isEn ? 'Students in the School Yard' : 'Μαθητές στην Αυλή του Σχολείου',
    3: isEn ? 'Using Flour from a Sack' : 'Χρήση Αλευριού από Σακί',
    4: isEn ? 'Buying a Book & Remaining Money' : 'Αγορά Βιβλίου και Υπόλοιπο Χρημάτων',
    5: isEn ? 'Gasoline Consumption in a Car' : 'Κατανάλωση Βενζίνης σε Αυτοκίνητο',
    6: isEn ? 'Cutting Length from a Rope' : 'Αφαίρεση Μήκους από Σχοινί',
  };

  const units = {
    1: isEn ? 'pages' : 'σελίδες',
    2: isEn ? 'students' : 'μαθητές',
    3: isEn ? 'kg' : 'κιλά',
    4: '€',
    5: isEn ? 'liters' : 'λίτρα',
    6: isEn ? 'meters' : 'μέτρα',
  };

  const prompts = {
    1: isEn
      ? `A novel has x pages in total. Eleni read ${sub} pages and has ${rem} pages left unread. How many pages does the novel have in total?`
      : `Ένα μυθιστόρημα έχει συνολικά x σελίδες. Η Ελένη διάβασε ${sub} σελίδες και της έμειναν ${rem} σελίδες αδιάβαστες. Πόσες σελίδες έχει συνολικά το μυθιστόρημα;`,
    2: isEn
      ? `There were x students in the yard. ${sub} students entered their classrooms and ${rem} students remained in the yard. How many students were originally in the yard?`
      : `Στην αυλή βρίσκονταν x μαθητές. Μπήκαν στις τάξεις ${sub} μαθητές και στην αυλή έμειναν ${rem} μαθητές. Πόσοι μαθητές βρίσκονταν αρχικά στην αυλή;`,
    3: isEn
      ? `A sack contained x kg of flour. We used ${sub} kg for baking bread and ${rem} kg remained in the sack. How many kg of flour did the sack contain originally?`
      : `Ένα σακί περιείχε x κιλά αλεύρι. Χρησιμοποιήσαμε για ψωμί ${sub} κιλά και στο σακί έμειναν ${rem} κιλά. Πόσα κιλά αλεύρι είχε αρχικά το σακί;`,
    4: isEn
      ? `Petros had an amount of money x. He bought a book costing ${sub} € and was left with ${rem} €. How much money did he have originally?`
      : `Ο Πέτρος είχε ένα χρηματικό ποσό x. Αγόρασε ένα βιβλίο που κόστιζε ${sub} € και του έμειναν ${rem} €. Πόσα χρήματα είχε αρχικά ο Πέτρος;`,
    5: isEn
      ? `A car's tank contained x liters of fuel. During a trip, ${sub} liters were consumed and ${rem} liters remained in the tank. How many liters of fuel were in the tank originally?`
      : `Το ρεζερβουάρ ενός αυτοκινήτου είχε x λίτρα βενζίνη. Κατά τη διάρκεια ενός ταξιδιού καταναλώθηκαν ${sub} λίτρα και στο ρεζερβουάρ έμειναν ${rem} λίτρα. Πόσα λίτρα βενζίνη είχε αρχικά;`,
    6: isEn
      ? `A rope had an initial length of x meters. We cut off a piece of ${sub} meters and the remaining part is ${rem} meters long. What was the initial length of the rope?`
      : `Ένα σχοινί είχε αρχικό μήκος x μέτρα. Κόψαμε ένα κομμάτι μήκους ${sub} μέτρων και το υπόλοιπο τμήμα έχει μήκος ${rem} μέτρα. Πόσο ήταν το αρχικό μήκος του σχοινιού;`,
  };

  const u = units[mode];
  const correctVal = `${total} ${u}`;
  const candidateWrongs = [Math.max(1, rem - sub), total + 10, Math.max(1, total - 10), rem].filter(
    (v) => v !== total
  );
  const optionsRaw = makeUniqueMCQ(
    { id: 'ok', val: correctVal, render: <span className="font-mono">{correctVal}</span> },
    candidateWrongs.map((v, i) => ({
      id: `w${i}`,
      val: `${v} ${u}`,
      render: <span className="font-mono">{`${v} ${u}`}</span>,
    }))
  );

  return {
    title: titles[mode],
    prompt: prompts[mode],
    optionsRaw,
    correctId: 'ok',
    correctDisplay: <span className="font-mono">{correctVal}</span>,
    tableData: [
      {
        item: isEn ? 'Equation (x － a ＝ b)' : 'Εξίσωση (x － α ＝ β)',
        formula: `x － ${sub} ＝ ${rem}`,
        val: `x ＝ ${rem} ＋ ${sub}`,
      },
      {
        item: isEn ? 'Total' : 'Αρχικό σύνολο',
        formula: `${rem} ＋ ${sub}`,
        val: `${total} ${u}`,
      },
    ],
    explain: `x － ${sub} ＝ ${rem} ⇒ x ＝ ${rem} ＋ ${sub} ＝ ${total} ${u}.`,
  };
}

function buildHardProblem(locale) {
  const isEn = locale === 'en';
  const variant = randInt(1, 12);
  const mode = ((variant - 1) % 6) + 1;

  if (mode === 1) {
    const aRaw = randInt(15, 65) / 10;
    const bRaw = randInt(20, 75) / 10;
    const xRaw = Number((aRaw + bRaw).toFixed(1));
    const aStr = isEn ? String(aRaw) : aRaw.toFixed(1).replace('.', ',');
    const bStr = isEn ? String(bRaw) : bRaw.toFixed(1).replace('.', ',');
    const xStr = isEn ? String(xRaw) : xRaw.toFixed(1).replace('.', ',');
    const diffStr = isEn
      ? String(Number(Math.abs(bRaw - aRaw).toFixed(1)))
      : Math.abs(bRaw - aRaw).toFixed(1).replace('.', ',');
    const w1 = isEn ? String(Number((xRaw + 1).toFixed(1))) : (xRaw + 1).toFixed(1).replace('.', ',');
    const w2 = isEn
      ? String(Number(Math.max(0.5, xRaw - 0.5).toFixed(1)))
      : Math.max(0.5, xRaw - 0.5).toFixed(1).replace('.', ',');
    const optionsRaw = makeUniqueMCQ(
      { id: 'ok', val: xStr, render: <span className="font-mono">{xStr}</span> },
      [
        { id: 'w1', val: diffStr, render: <span className="font-mono">{diffStr}</span> },
        { id: 'w2', val: w1, render: <span className="font-mono">{w1}</span> },
        { id: 'w3', val: w2, render: <span className="font-mono">{w2}</span> },
      ]
    );
    return {
      title: isEn ? 'Equation with Decimal Minuend' : 'Εξίσωση με Δεκαδικό Μειωτέο',
      prompt: isEn
        ? `Solve the decimal equation: x － ${aStr} ＝ ${bStr}:`
        : `Λύσε την εξίσωση με δεκαδικούς αριθμούς: x － ${aStr} ＝ ${bStr}:`,
      optionsRaw,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">{xStr}</span>,
      tableData: [
        { item: isEn ? 'Equation' : 'Εξίσωση', formula: `x － ${aStr} ＝ ${bStr}`, val: `x ＝ ${bStr} ＋ ${aStr}` },
        { item: isEn ? 'Decimal addition' : 'Πρόσθεση δεκαδικών', formula: `${bStr} ＋ ${aStr}`, val: xStr },
      ],
      explain: `x ＝ ${bStr} ＋ ${aStr} ＝ ${xStr}.`,
    };
  }

  if (mode === 2) {
    const den = randInt(5, 9);
    const a = randInt(1, Math.floor(den / 2));
    const b = randInt(2, den - 1);
    const xNum = a + b;
    const correctRender = (
      <span className="inline-flex items-center gap-1 font-mono">
        <Fraction num={xNum} den={den} size="sm" />
      </span>
    );
    const optionsRaw = makeUniqueMCQ(
      { id: 'ok', val: `${xNum}/${den}`, render: correctRender },
      [
        {
          id: 'w1',
          val: `${Math.max(1, Math.abs(b - a))}/${den}`,
          render: <Fraction num={Math.max(1, Math.abs(b - a))} den={den} size="sm" />,
        },
        {
          id: 'w2',
          val: `${xNum + 1}/${den}`,
          render: <Fraction num={xNum + 1} den={den} size="sm" />,
        },
        {
          id: 'w3',
          val: `${a}/${den}`,
          render: <Fraction num={a} den={den} size="sm" />,
        },
      ]
    );
    return {
      title: isEn ? 'Equation with Like Fractions' : 'Εξίσωση με Ομώνυμα Κλάσματα',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1.5">
          <span>{isEn ? 'Solve the fraction equation:' : 'Λύσε την εξίσωση με ομώνυμα κλάσματα:'}</span>
          <span>x －</span>
          <Fraction num={a} den={den} size="sm" />
          <span>＝</span>
          <Fraction num={b} den={den} size="sm" />
          <span>:</span>
        </span>
      ),
      optionsRaw,
      correctId: 'ok',
      correctDisplay: correctRender,
      tableData: [
        {
          item: isEn ? 'Equation' : 'Εξίσωση',
          formula: (
            <span className="inline-flex items-center gap-1">
              <span>x －</span>
              <Fraction num={a} den={den} size="sm" />
              <span>＝</span>
              <Fraction num={b} den={den} size="sm" />
            </span>
          ),
          val: (
            <span className="inline-flex items-center gap-1">
              <span>x ＝</span>
              <Fraction num={b} den={den} size="sm" />
              <span>＋</span>
              <Fraction num={a} den={den} size="sm" />
            </span>
          ),
        },
        {
          item: isEn ? 'Addition of numerators' : 'Πρόσθεση αριθμητών',
          formula: (
            <Fraction num={`${b} ＋ ${a}`} den={den} size="sm" />
          ),
          val: correctRender,
        },
      ],
      explain: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>x ＝</span>
          <Fraction num={b} den={den} size="sm" />
          <span>＋</span>
          <Fraction num={a} den={den} size="sm" />
          <span>＝</span>
          <Fraction num={`${b} ＋ ${a}`} den={den} size="sm" />
          <span>＝</span>
          <Fraction num={xNum} den={den} size="sm" />
          <span>.</span>
        </span>
      ),
    };
  }

  if (mode === 3) {
    const a = randInt(8, 20);
    const add = randInt(5, 15);
    const intermediate = randInt(15, 35);
    const total = intermediate + add;
    const x = intermediate + a;
    const candidateWrongs = [x + 5, Math.max(1, x - 4), total + a, intermediate].filter((v) => v !== x);
    const optionsRaw = makeUniqueMCQ(
      { id: 'ok', val: String(x), render: <span className="font-mono">{x}</span> },
      candidateWrongs.map((v, i) => ({
        id: `w${i}`,
        val: String(v),
        render: <span className="font-mono">{v}</span>,
      }))
    );
    return {
      title: isEn ? 'Composite Equation' : 'Σύνθετη Εξίσωση',
      prompt: isEn
        ? `Solve the equation: (x － ${a}) ＋ ${add} ＝ ${total}:`
        : `Λύσε την εξίσωση: (x － ${a}) ＋ ${add} ＝ ${total}:`,
      optionsRaw,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">{x}</span>,
      tableData: [
        {
          item: isEn ? 'Isolate parenthesis' : 'Απομόνωση παρένθεσης',
          formula: `${total} － ${add}`,
          val: `x － ${a} ＝ ${intermediate}`,
        },
        {
          item: isEn ? 'Find minuend' : 'Εύρεση μειωτέου',
          formula: `${intermediate} ＋ ${a}`,
          val: `x ＝ ${x}`,
        },
      ],
      explain: `x － ${a} ＝ ${total} － ${add} ＝ ${intermediate} ⇒ x ＝ ${intermediate} ＋ ${a} ＝ ${x}.`,
    };
  }

  if (mode === 4) {
    const rem = randInt(8, 25);
    const x = randInt(6, 20);
    const total = rem + x;
    const candidateWrongs = [total + rem, x + 2, Math.max(1, x - 2), total].filter((v) => v !== x);
    const optionsRaw = makeUniqueMCQ(
      { id: 'ok', val: String(x), render: <span className="font-mono">x ＝ {x}</span> },
      candidateWrongs.map((v, i) => ({
        id: `w${i}`,
        val: String(v),
        render: <span className="font-mono">x ＝ {v}</span>,
      }))
    );
    return {
      title: isEn ? 'Unknown Subtrahend' : 'Εύρεση Αφαιρετέου',
      prompt: isEn
        ? `Solve the equation where the unknown is the subtrahend: ${total} － x ＝ ${rem}:`
        : `Λύσε την εξίσωση όπου ο άγνωστος είναι αφαιρετέος: ${total} － x ＝ ${rem}:`,
      optionsRaw,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">x ＝ {x}</span>,
      tableData: [
        { item: isEn ? 'Subtrahend formula' : 'Τύπος αφαιρετέου', formula: `${total} － ${rem}`, val: `${x}` },
      ],
      explain: `x ＝ ${total} － ${rem} ＝ ${x}.`,
    };
  }

  if (mode === 5) {
    const sub = randInt(4, 12);
    const rem = randInt(18, 42);
    const x = rem + sub;
    const yearUnit = isEn ? 'years old' : 'ετών';
    const candidateWrongs = [Math.max(1, rem - sub), x + 3, Math.max(1, x - 2), rem].filter((v) => v !== x);
    const optionsRaw = makeUniqueMCQ(
      { id: 'ok', val: `${x} ${yearUnit}`, render: <span className="font-mono">{x} {yearUnit}</span> },
      candidateWrongs.map((v, i) => ({
        id: `w${i}`,
        val: `${v} ${yearUnit}`,
        render: <span className="font-mono">{`${v} ${yearUnit}`}</span>,
      }))
    );
    return {
      title: isEn ? 'Age Word Problem with Minuend' : 'Πρόβλημα Ηλικίας με Μειωτέο',
      prompt: isEn
        ? `${sub} years ago, Nikos's age was ${rem} years. How old is he today (x)?`
        : `Πριν από ${sub} χρόνια η ηλικία του Νίκου ήταν ${rem} ετών. Πόσων ετών είναι σήμερα ο Νίκος (x);`,
      optionsRaw,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">{x} {yearUnit}</span>,
      tableData: [
        { item: isEn ? 'Age equation' : 'Εξίσωση ηλικίας', formula: `x － ${sub} ＝ ${rem}`, val: `x ＝ ${rem} ＋ ${sub}` },
        { item: isEn ? 'Current age' : 'Σημερινή ηλικία', formula: `${rem} ＋ ${sub}`, val: `${x}` },
      ],
      explain: `x － ${sub} ＝ ${rem} ⇒ x ＝ ${rem} ＋ ${sub} ＝ ${x} ${yearUnit}.`,
    };
  }

  const sub = randInt(3, 9);
  const mult = randInt(2, 4);
  const inter = randInt(5, 14);
  const val = inter * mult;
  const x = inter + sub;
  const candidateWrongs = [x + 4, Math.max(1, x - 3), val + sub, inter].filter((v) => v !== x);
  const optionsRaw = makeUniqueMCQ(
    { id: 'ok', val: String(x), render: <span className="font-mono">{x}</span> },
    candidateWrongs.map((v, i) => ({
      id: `w${i}`,
      val: String(v),
      render: <span className="font-mono">{v}</span>,
    }))
  );
  return {
    title: isEn ? 'Equation with Two Operations' : 'Εξίσωση με Δύο Πράξεις',
    prompt: isEn
      ? `Solve the equation: (x － ${sub}) · ${mult} ＝ ${val}:`
      : `Λύσε την εξίσωση: (x － ${sub}) · ${mult} ＝ ${val}:`,
    optionsRaw,
    correctId: 'ok',
    correctDisplay: <span className="font-mono">{x}</span>,
    tableData: [
      { item: isEn ? 'Division step' : 'Πρώτο βήμα (διαίρεση)', formula: `${val} : ${mult}`, val: `x － ${sub} ＝ ${inter}` },
      { item: isEn ? 'Addition step' : 'Δεύτερο βήμα (πρόσθεση)', formula: `${inter} ＋ ${sub}`, val: `x ＝ ${x}` },
    ],
    explain: `x － ${sub} ＝ ${val} : ${mult} ＝ ${inter} ⇒ x ＝ ${inter} ＋ ${sub} ＝ ${x}.`,
  };
}

// ---------------------------------------------------------
// ΔΗΜΙΟΥΡΓΙΑ 10 ΔΥΝΑΜΙΚΩΝ ΕΡΩΤΗΣΕΩΝ (12 ΠΑΡΑΛΛΑΓΕΣ Η ΚΑΘΕΜΙΑ)
// ---------------------------------------------------------

function generateQuestions(locale = 'el') {
  const isEn = locale === 'en';

  // Q1 (12 παραλλαγές): x - a = b με φυσικούς αριθμούς
  const q1A = randInt(12, 50);
  const q1B = randInt(15, 70);
  const q1X = q1B + q1A;

  // Q2 (12 παραλλαγές): x - a = b με μεγαλύτερους φυσικούς αριθμούς
  const q2A = randInt(45, 160);
  const q2B = randInt(55, 240);
  const q2X = q2B + q2A;

  // Q3 (12 παραλλαγές): x - a = b με δεκαδικούς αριθμούς
  const q3A_raw = randInt(12, 85) / 10;
  const q3B_raw = randInt(22, 95) / 10;
  const q3X_raw = Number((q3B_raw + q3A_raw).toFixed(1));
  const q3A = isEn ? String(q3A_raw) : q3A_raw.toFixed(1).replace('.', ',');
  const q3B = isEn ? String(q3B_raw) : q3B_raw.toFixed(1).replace('.', ',');
  const q3Correct = isEn ? String(q3X_raw) : q3X_raw.toFixed(1).replace('.', ',');

  // Q4 (12 παραλλαγές): MCQ σωστού βήματος επίλυσης
  const q4A = randInt(12, 42);
  const q4B = randInt(18, 55);
  const q4CorrectStep = `x ＝ ${q4B} ＋ ${q4A}`;
  const q4Options = makeUniqueMCQ(
    { id: 'ok', val: q4CorrectStep, render: <span className="font-mono">{q4CorrectStep}</span> },
    [
      { id: 'w1', val: `x ＝ ${q4B} － ${q4A}`, render: <span className="font-mono">{`x ＝ ${q4B} － ${q4A}`}</span> },
      { id: 'w2', val: `x ＝ ${q4A} － ${q4B}`, render: <span className="font-mono">{`x ＝ ${q4A} － ${q4B}`}</span> },
      { id: 'w3', val: `x ＝ ${q4B} : ${q4A}`, render: <span className="font-mono">{`x ＝ ${q4B} : ${q4A}`}</span> },
    ]
  );

  // Q5 (12 παραλλαγές): True/False κανόνας άγνωστου μειωτέου
  const q5A = randInt(10, 35);
  const q5B = randInt(15, 45);
  const q5IsTrue = Math.random() > 0.5;
  const q5Text = q5IsTrue
    ? isEn
      ? `In x － ${q5A} ＝ ${q5B}, unknown minuend x is found by addition: x ＝ ${q5B} ＋ ${q5A}.`
      : `Στην εξίσωση x － ${q5A} ＝ ${q5B}, ο άγνωστος μειωτέος x βρίσκεται με πρόσθεση: x ＝ ${q5B} ＋ ${q5A}.`
    : isEn
    ? `In x － ${q5A} ＝ ${q5B}, unknown minuend x is found by subtraction: x ＝ ${q5B} － ${q5A}.`
    : `Στην εξίσωση x － ${q5A} ＝ ${q5B}, ο άγνωστος μειωτέος x βρίσκεται με αφαίρεση: x ＝ ${q5B} － ${q5A}.`;

  // Q6 (12 παραλλαγές): True/False σχέση μεγέθους μειωτέου
  const q6A = randInt(8, 25);
  const q6B = randInt(12, 40);
  const q6IsTrue = Math.random() > 0.5;
  const q6Text = q6IsTrue
    ? isEn
      ? `In x － ${q6A} ＝ ${q6B} (with positive numbers), minuend x is greater than both ${q6A} and ${q6B}.`
      : `Στην εξίσωση x － ${q6A} ＝ ${q6B} (με θετικούς αριθμούς), ο μειωτέος x είναι μεγαλύτερος τόσο από το ${q6A} όσο και από το ${q6B}.`
    : isEn
    ? `In x － ${q6A} ＝ ${q6B}, minuend x is smaller than ${q6B}.`
    : `Στην εξίσωση x － ${q6A} ＝ ${q6B}, ο μειωτέος x είναι μικρότερος από το ${q6B}.`;

  // Q7 (12 παραλλαγές): Εξίσωση με ομώνυμα κλάσματα
  const q7Den = randInt(5, 12);
  const q7N1 = randInt(1, Math.max(2, Math.floor(q7Den / 2)));
  const q7N2 = randInt(2, Math.max(3, q7Den - 1));
  const q7SumN = q7N1 + q7N2;
  const q7G = gcd(q7SumN, q7Den);
  const q7CorrectRaw = `${q7SumN}/${q7Den}`;
  const q7CorrectSimp = q7G > 1 ? `${q7SumN / q7G}/${q7Den / q7G}` : q7CorrectRaw;

  // Q8 (12 παραλλαγές): MCQ επαλήθευσης εξίσωσης
  const q8A = randInt(10, 28);
  const q8B = randInt(20, 50);
  const q8CorrectX = q8B + q8A;
  const candidateWrongs8 = [Math.max(1, q8CorrectX - 5), Math.max(1, q8B - q8A), q8CorrectX + 4, q8CorrectX + 10].filter(
    (v) => v !== q8CorrectX
  );
  const q8Options = makeUniqueMCQ(
    { id: 'ok', val: String(q8CorrectX), render: <span className="font-mono">{q8CorrectX}</span> },
    candidateWrongs8.map((v, i) => ({
      id: `w${i}`,
      val: String(v),
      render: <span className="font-mono">{v}</span>,
    }))
  );

  // Q9 & Q10 (12 παραλλαγές το καθένα): Δυναμικά προβλήματα
  const q9Raw = buildStandardProblem(locale);
  const q10Raw = buildHardProblem(locale);

  const trueLabel = isEn ? 'True' : 'Σωστό';
  const falseLabel = isEn ? 'False' : 'Λάθος';

  return [
    {
      id: 'q1',
      type: 'input',
      inputType: 'number',
      title: isEn ? 'Equation: x － a ＝ b' : 'Εξίσωση: x － α ＝ β',
      prompt: isEn ? `Solve the equation: x － ${q1A} ＝ ${q1B}` : `Λύσε την εξίσωση: x － ${q1A} ＝ ${q1B}`,
      correct: String(q1X),
      correctDisplay: <span className="font-mono">{q1X}</span>,
      explain: `x ＝ ${q1B} ＋ ${q1A} ＝ ${q1X}.`,
    },
    {
      id: 'q2',
      type: 'input',
      inputType: 'number',
      title: isEn ? 'Larger Numbers' : 'Μεγαλύτεροι Αριθμοί',
      prompt: isEn ? `Solve the equation: x － ${q2A} ＝ ${q2B}` : `Λύσε την εξίσωση: x － ${q2A} ＝ ${q2B}`,
      correct: String(q2X),
      correctDisplay: <span className="font-mono">{q2X}</span>,
      explain: `x ＝ ${q2B} ＋ ${q2A} ＝ ${q2X}.`,
    },
    {
      id: 'q3',
      type: 'input',
      inputType: 'decimal',
      title: isEn ? 'Decimal Numbers' : 'Δεκαδικοί Αριθμοί',
      prompt: isEn ? `Solve the equation: x － ${q3A} ＝ ${q3B}` : `Λύσε την εξίσωση: x － ${q3A} ＝ ${q3B}`,
      correct: q3Correct,
      correctDisplay: <span className="font-mono">{q3Correct}</span>,
      explain: `x ＝ ${q3B} ＋ ${q3A} ＝ ${q3Correct}.`,
    },
    {
      id: 'q4',
      type: 'mcq',
      title: isEn ? 'Correct Solution Step' : 'Σωστό Βήμα Επίλυσης',
      prompt: isEn
        ? `What is the correct step to solve x － ${q4A} ＝ ${q4B}?`
        : `Ποιο είναι το σωστό βήμα για να λύσουμε την εξίσωση x － ${q4A} ＝ ${q4B};`,
      options: q4Options,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">{q4CorrectStep}</span>,
      explain: isEn
        ? `To isolate minuend x: ${q4CorrectStep}.`
        : `Για να βρούμε τον άγνωστο μειωτέο x, κάνουμε πρόσθεση: ${q4CorrectStep}.`,
    },
    {
      id: 'q5',
      type: 'tf',
      title: isEn ? 'Minuend Rule' : 'Κανόνας Μειωτέου',
      text: q5Text,
      correct: q5IsTrue,
      correctDisplay: <span>{q5IsTrue ? trueLabel : falseLabel}</span>,
      explain: q5IsTrue
        ? isEn
          ? `Minuend is the initial total, found by adding difference and subtrahend: x ＝ ${q5B} ＋ ${q5A} ＝ ${q5B + q5A}.`
          : `Ο μειωτέος είναι το αρχικό σύνολο, άρα υπολογίζεται προσθέτοντας τη διαφορά και τον αφαιρετέο: x ＝ ${q5B} ＋ ${q5A} ＝ ${q5B + q5A}.`
        : isEn
        ? `To find minuend x, we add (x ＝ ${q5B} ＋ ${q5A}), not subtract.`
        : `Για να βρούμε τον μειωτέο x κάνουμε πρόσθεση (x ＝ ${q5B} ＋ ${q5A}), όχι αφαίρεση.`,
    },
    {
      id: 'q6',
      type: 'tf',
      title: isEn ? 'Minuend Property' : 'Ιδιότητα Μειωτέου',
      text: q6Text,
      correct: q6IsTrue,
      correctDisplay: <span>{q6IsTrue ? trueLabel : falseLabel}</span>,
      explain: q6IsTrue
        ? isEn
          ? `Since x ＝ ${q6B} ＋ ${q6A} ＝ ${q6B + q6A}, minuend x is larger than both ${q6A} and ${q6B}.`
          : `Επειδή x ＝ ${q6B} ＋ ${q6A} ＝ ${q6B + q6A}, ο μειωτέος x είναι μεγαλύτερος τόσο από το ${q6A} όσο και από το ${q6B}.`
        : isEn
        ? `Minuend x equals ${q6B} ＋ ${q6A} ＝ ${q6B + q6A}, which is greater than ${q6B}.`
        : `Ο μειωτέος x ισούται με ${q6B} ＋ ${q6A} ＝ ${q6B + q6A}, άρα είναι μεγαλύτερος από το ${q6B}.`,
    },
    {
      id: 'q7',
      type: 'input',
      inputType: 'fraction',
      title: isEn ? 'Fractions Equation' : 'Εξίσωση με Κλάσματα',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1.5">
          <span>{isEn ? 'Solve fraction equation:' : 'Λύσε την εξίσωση με τα κλάσματα:'}</span>
          <span>x －</span>
          <Fraction num={q7N1} den={q7Den} size="sm" />
          <span>＝</span>
          <Fraction num={q7N2} den={q7Den} size="sm" />
          <span>({isEn ? 'e.g. 5/7' : 'π.χ. 5/7'}):</span>
        </span>
      ),
      correct: q7CorrectRaw,
      altCorrect: q7CorrectSimp,
      correctDisplay: (
        <span className="inline-flex items-center gap-1 font-mono">
          <Fraction num={q7SumN} den={q7Den} size="sm" />
          {q7G > 1 && (
            <>
              <span>＝</span>
              <Fraction num={q7SumN / q7G} den={q7Den / q7G} size="sm" />
            </>
          )}
        </span>
      ),
      explain: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>x ＝</span>
          <Fraction num={q7N2} den={q7Den} size="sm" />
          <span>＋</span>
          <Fraction num={q7N1} den={q7Den} size="sm" />
          <span>＝</span>
          <Fraction num={`${q7N2} ＋ ${q7N1}`} den={q7Den} size="sm" />
          <span>＝</span>
          <Fraction num={q7SumN} den={q7Den} size="sm" />
          {q7G > 1 && (
            <>
              <span>＝</span>
              <Fraction num={q7SumN / q7G} den={q7Den / q7G} size="sm" />
            </>
          )}
          <span>.</span>
        </span>
      ),
    },
    {
      id: 'q8',
      type: 'mcq',
      title: isEn ? 'Equation Verification' : 'Επαλήθευση Εξίσωσης',
      prompt: isEn
        ? `In x － ${q8A} ＝ ${q8B}, which value of x verifies equality?`
        : `Στην εξίσωση x － ${q8A} ＝ ${q8B}, ποια τιμή του x επαληθεύει την ισότητα;`,
      options: q8Options,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">{q8CorrectX}</span>,
      explain: `${q8CorrectX} － ${q8A} ＝ ${q8B}.`,
    },
    {
      id: 'q9',
      type: 'mcq',
      title: `${isEn ? 'Problem' : 'Πρόβλημα'}: ${q9Raw.title}`,
      prompt: q9Raw.prompt,
      options: q9Raw.optionsRaw,
      correctId: q9Raw.correctId,
      correctDisplay: q9Raw.correctDisplay,
      tableData: q9Raw.tableData,
      explain: q9Raw.explain,
    },
    {
      id: 'q10',
      type: 'mcq',
      title: `${isEn ? 'Challenge Problem' : 'Σύνθετο Πρόβλημα'}: ${q10Raw.title}`,
      prompt: q10Raw.prompt,
      options: q10Raw.optionsRaw,
      correctId: q10Raw.correctId,
      correctDisplay: q10Raw.correctDisplay,
      tableData: q10Raw.tableData,
      explain: q10Raw.explain,
    },
  ];
}

// ---------------------------------------------------------
// ΚΥΡΙΟ COMPONENT ΣΕΛΙΔΑΣ
// ---------------------------------------------------------

export default function AgnostosKaiAfairesiExercisesPage() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const t = TRANSLATIONS[locale];

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const loadNewSet = useCallback(() => {
    const qList = generateQuestions(locale);
    setQuestions(qList);
    const initialAnswers = {};
    qList.forEach((q) => {
      initialAnswers[q.id] = q.type === 'tf' ? null : '';
    });
    setAnswers(initialAnswers);
    setSubmitted(false);
    setScore(0);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [locale]);

  useEffect(() => {
    loadNewSet();
  }, [loadNewSet]);

  const handleAnswerChange = (id, rawValue, type) => {
    if (submitted) return;
    if (type === 'input') {
      const q = questions.find((item) => item.id === id);
      let sanitized = String(rawValue);
      if (q?.inputType === 'number') {
        sanitized = sanitized.replace(/[^0-9\-]/g, '');
        if (sanitized.indexOf('-') > 0) sanitized = sanitized.replace(/-/g, '');
      } else if (q?.inputType === 'decimal') {
        sanitized = sanitized.replace(/\./g, ',').replace(/[^0-9,\-]/g, '');
        if (sanitized.indexOf('-') > 0) sanitized = sanitized.replace(/-/g, '');
        const parts = sanitized.split(',');
        if (parts.length > 2) sanitized = `${parts[0]},${parts.slice(1).join('')}`;
      } else if (q?.inputType === 'fraction') {
        sanitized = sanitized.replace(/[^0-9/\-]/g, '');
        const parts = sanitized.split('/');
        if (parts.length > 2) sanitized = `${parts[0]}/${parts.slice(1).join('')}`;
      }
      if (sanitized.length > 10) {
        sanitized = sanitized.slice(0, 10);
      }
      setAnswers((prev) => ({ ...prev, [id]: sanitized }));
    } else {
      setAnswers((prev) => ({ ...prev, [id]: rawValue }));
    }
  };

  const isQuestionCorrect = (q) => {
    const userVal = answers[q.id];
    if (q.type === 'input') {
      if (typeof userVal !== 'string') return false;
      const cleanUser = userVal
        .replace(/\./g, ',')
        .replace(/\s+/g, '')
        .replace(/^x[=＝]/i, '')
        .trim()
        .toLowerCase();
      const cleanTarget = q.correct
        .replace(/\./g, ',')
        .replace(/\s+/g, '')
        .replace(/^x[=＝]/i, '')
        .trim()
        .toLowerCase();
      const cleanAlt = q.altCorrect
        ? q.altCorrect
            .replace(/\./g, ',')
            .replace(/\s+/g, '')
            .replace(/^x[=＝]/i, '')
            .trim()
            .toLowerCase()
        : null;

      if (cleanUser === cleanTarget || (cleanAlt && cleanUser === cleanAlt)) return true;

      if (q.inputType === 'decimal' || q.inputType === 'number') {
        const numUser = parseFloat(cleanUser.replace(',', '.'));
        const numTarget = parseFloat(cleanTarget.replace(',', '.'));
        return !isNaN(numUser) && !isNaN(numTarget) && Math.abs(numUser - numTarget) < 0.05;
      }

      if (q.inputType === 'fraction') {
        const parseFraction = (str) => {
          if (!str) return NaN;
          if (str.includes('/')) {
            const [n, d] = str.split('/').map(Number);
            return d !== 0 ? n / d : NaN;
          }
          return Number(str.replace(',', '.'));
        };
        const u = parseFraction(cleanUser);
        const tVal = parseFraction(cleanTarget);
        return !isNaN(u) && !isNaN(tVal) && Math.abs(u - tVal) < 1e-6;
      }

      return false;
    }
    if (q.type === 'mcq') {
      return userVal === q.correctId;
    }
    if (q.type === 'tf') {
      return userVal === q.correct;
    }
    return false;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitted || questions.length === 0) return;

    let total = 0;
    questions.forEach((q) => {
      if (isQuestionCorrect(q)) total += 1;
    });

    setScore(total);
    setSubmitted(true);
  };

  const getCardStyle = (q) => {
    if (!submitted) return 'bg-white border-slate-200 shadow-sm';
    return isQuestionCorrect(q)
      ? 'bg-emerald-50/70 border-emerald-400 shadow-md ring-1 ring-emerald-400'
      : 'bg-rose-50/70 border-rose-400 shadow-md ring-1 ring-rose-400';
  };

  const answeredCount = Object.values(answers).filter(
    (val) => val !== undefined && val !== null && String(val).trim() !== ''
  ).length;

  return (
    <Layout
      title={t.pageTitle}
      description={t.pageDesc}
      backUrl="/st-dimotikou"
      backText={t.backText}
      showAds={false}
      hideFooter={true}
      actionButton={
        <Link
          href="/st-dimotikou/34-agnostos-kai-afairesi"
          locale={locale}
          className="inline-flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-bold border border-blue-200 transition shrink-0"
        >
          <span>📖</span>
          <span>{toCleanUppercase(t.theoryNav)}</span>
        </Link>
      }
    >
      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] 8k:max-w-[5120px] mx-auto px-3 sm:px-6 lg:px-12 2xl:px-16 4k:px-24 8k:px-32 py-6 pb-28 sm:pb-36 overflow-x-hidden space-y-8 box-border">
        {/* HERO BANNER */}
        <section className="bg-gradient-to-br from-indigo-950 via-blue-900 to-sky-900 text-white p-5 sm:p-8 2xl:p-12 rounded-3xl shadow-xl relative overflow-hidden min-w-0">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10 min-w-0">
            <div className="space-y-2 max-w-3xl min-w-0">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs sm:text-sm font-semibold text-sky-200">
                <span>{t.badge}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl 2xl:text-5xl font-black tracking-tight leading-tight break-words [overflow-wrap:anywhere]">
                {t.title}
              </h1>
              <p className="text-sky-100 text-xs sm:text-sm md:text-base leading-relaxed break-words [overflow-wrap:anywhere]">
                {t.desc}
              </p>
            </div>

            <button
              type="button"
              onClick={loadNewSet}
              className="px-5 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-2xl font-black shadow-md transition transform active:scale-95 text-xs sm:text-sm 2xl:text-base flex items-center gap-2 shrink-0 touch-manipulation cursor-pointer"
            >
              <span>🔄</span>
              <span>{toCleanUppercase(t.newQuestions)}</span>
            </button>
          </div>
        </section>

        {/* ΦΟΡΜΑ ΜΕ ΤΙΣ 10 ΕΡΩΤΗΣΕΙΣ */}
        <form onSubmit={handleSubmit} className="space-y-8 min-w-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 2xl:gap-8 min-w-0">
            {questions.map((q, idx) => {
              const qNum = idx + 1;
              const ok = submitted && isQuestionCorrect(q);
              return (
                <div
                  key={q.id}
                  className={`p-5 sm:p-7 rounded-3xl border flex flex-col justify-between transition-all min-w-0 ${getCardStyle(q)}`}
                >
                  <div className="min-w-0">
                    {/* CARD HEADER */}
                    <div className="flex justify-between items-center gap-2 mb-3">
                      <span className="text-xs font-black px-3 py-1 bg-sky-100 text-sky-900 rounded-full tracking-wider break-words [overflow-wrap:anywhere]">
                        {toCleanUppercase(`${t.exercise} ${qNum}: ${q.title}`)}
                      </span>
                      {submitted && (
                        <span className="text-xl shrink-0">
                          {ok ? '✅' : '❌'}
                        </span>
                      )}
                    </div>

                    {/* PROMPT (NO-GIVEAWAY: ΜΟΝΟ ΕΚΦΩΝΗΣΗ) */}
                    <div className="text-slate-800 text-sm sm:text-base leading-relaxed font-semibold mb-4 break-words [overflow-wrap:anywhere]">
                      {q.type === 'tf' ? `«${q.text}»` : q.prompt}
                    </div>

                    {/* INPUTS / OPTIONS */}
                    {q.type === 'mcq' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3 min-w-0">
                        {q.options.map((opt) => {
                          const isSelected = answers[q.id] === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              disabled={submitted}
                              onClick={() => handleAnswerChange(q.id, opt.id, 'mcq')}
                              className={`p-3 rounded-2xl text-xs sm:text-sm font-mono font-bold border text-center transition touch-manipulation active:scale-95 break-words [overflow-wrap:anywhere] whitespace-normal leading-snug flex items-center justify-center min-h-[48px] cursor-pointer ${
                                isSelected
                                  ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-300'
                                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              {opt.render}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {q.type === 'input' && (
                      <div className="space-y-2 mb-3">
                        <input
                          key={`input-${q.id}`}
                          autoComplete="off"
                          spellCheck="false"
                          type="text"
                          inputMode={
                            q.inputType === 'fraction'
                              ? 'text'
                              : q.inputType === 'decimal'
                              ? 'decimal'
                              : 'numeric'
                          }
                          disabled={submitted}
                          value={answers[q.id] || ''}
                          onChange={(e) => handleAnswerChange(q.id, e.target.value, 'input')}
                          placeholder={
                            q.inputType === 'fraction'
                              ? t.inputPlaceholderFraction
                              : q.inputType === 'decimal'
                              ? t.inputPlaceholderDecimal
                              : t.inputPlaceholder
                          }
                          className="w-full p-3 bg-white border-2 border-slate-200 rounded-2xl font-bold text-center text-base sm:text-lg focus:border-indigo-500 outline-none disabled:bg-slate-100 font-mono tracking-wider shadow-inner"
                        />
                      </div>
                    )}

                    {q.type === 'tf' && (
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <button
                          type="button"
                          disabled={submitted}
                          onClick={() => handleAnswerChange(q.id, true, 'tf')}
                          className={`py-3 rounded-2xl font-black text-xs sm:text-sm border transition touch-manipulation active:scale-95 cursor-pointer ${
                            answers[q.id] === true
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-300'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50'
                          }`}
                        >
                          👍 {toCleanUppercase(t.trueBtn)}
                        </button>
                        <button
                          type="button"
                          disabled={submitted}
                          onClick={() => handleAnswerChange(q.id, false, 'tf')}
                          className={`py-3 rounded-2xl font-black text-xs sm:text-sm border transition touch-manipulation active:scale-95 cursor-pointer ${
                            answers[q.id] === false
                              ? 'bg-rose-600 text-white border-rose-600 shadow-md ring-2 ring-rose-300'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-rose-50'
                          }`}
                        >
                          👎 {toCleanUppercase(t.falseBtn)}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* POST-SUBMISSION FEEDBACK & TABLEDATA (NO-GIVEAWAY) */}
                  {submitted && (
                    <div className="mt-4 pt-3 border-t border-slate-200/70 space-y-3 min-w-0">
                      <div
                        className={`inline-flex flex-wrap items-center gap-x-1.5 gap-y-1 rounded-2xl px-3.5 py-2 text-xs font-extrabold break-words [overflow-wrap:anywhere] max-w-full ${
                          ok ? 'bg-emerald-100 text-emerald-950' : 'bg-rose-100 text-rose-950'
                        }`}
                      >
                        <span>{ok ? t.correctAnswerPrefix : t.wrongAnswerPrefix}</span>
                        <span>{q.correctDisplay}</span>
                      </div>

                      {q.tableData && q.tableData.length > 0 && (
                        <div className="hidden sm:block overflow-hidden bg-white/90 p-2.5 rounded-2xl border border-slate-200">
                          <table className="w-full table-fixed text-xs text-left text-slate-700">
                            <thead>
                              <tr className="border-b border-slate-200 font-black text-slate-500">
                                <th className="w-1/3 p-1.5 break-words [overflow-wrap:anywhere]">
                                  {toCleanUppercase(t.tableHeaderElement)}
                                </th>
                                <th className="w-1/3 p-1.5 break-words [overflow-wrap:anywhere]">
                                  {toCleanUppercase(t.tableHeaderFormula)}
                                </th>
                                <th className="w-1/3 p-1.5 break-words [overflow-wrap:anywhere]">
                                  {toCleanUppercase(t.tableHeaderValue)}
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-mono">
                              {q.tableData.map((row, rIdx) => (
                                <tr key={rIdx}>
                                  <td className="p-1.5 font-sans font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
                                    {row.item}
                                  </td>
                                  <td className="p-1.5 text-indigo-700 break-words [overflow-wrap:anywhere]">
                                    {row.formula}
                                  </td>
                                  <td className="p-1.5 font-black text-emerald-700 break-words [overflow-wrap:anywhere]">
                                    {row.val}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      <div className="p-3 rounded-2xl bg-slate-50 text-slate-800 border border-slate-200 text-xs sm:text-sm font-medium leading-relaxed break-words [overflow-wrap:anywhere]">
                        <p className="font-bold mb-1">{t.solHeading}</p>
                        <div>{q.explain}</div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* ΚΟΥΜΠΙ ΥΠΟΒΟΛΗΣ */}
          {!submitted && (
            <div className="flex justify-center pt-4">
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-base sm:text-lg font-black px-8 sm:px-10 py-4 rounded-2xl shadow-xl transition transform hover:scale-105 active:scale-95 flex items-center gap-2.5 touch-manipulation cursor-pointer"
              >
                <span className="text-xl">🎯</span>
                <span>{toCleanUppercase(t.checkBtn)}</span>
              </button>
            </div>
          )}
        </form>
      </div>

      {/* FIXED BOTTOM SCORE FOOTER */}
      <div className="fixed bottom-0 left-0 w-full bg-slate-900 text-white border-t border-slate-800 shadow-2xl py-3.5 px-4 sm:px-6 z-50">
        <div className={`${LAYOUT.CONTAINER} flex flex-col sm:flex-row justify-between items-center gap-3`}>
          {/* SCORE & PERCENTAGE */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            <div className="bg-amber-400 text-slate-950 font-black px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-sm sm:text-base md:text-lg flex items-center gap-2 shadow-sm">
              <span>🏆</span>
              <span>{submitted ? toCleanUppercase(t.scoreBadge) : toCleanUppercase(t.answeredBadge)}:</span>
              <span className="font-mono text-lg sm:text-xl md:text-2xl">
                {submitted ? `${score} / 10` : `${answeredCount} / 10`}
              </span>
            </div>
            {submitted && (
              <span className="text-xs sm:text-sm font-bold text-slate-300">
                {toCleanUppercase(t.percentage)}:{' '}
                <span className="text-emerald-400 font-black text-sm sm:text-base">
                  {Math.round((score / 10) * 100)}%
                </span>
              </span>
            )}
          </div>

          {/* GUIDANCE OR RESTART */}
          <div className="flex items-center gap-3">
            {submitted ? (
              <button
                type="button"
                onClick={loadNewSet}
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black px-5 py-2 sm:px-6 sm:py-2.5 rounded-xl shadow-md transition active:scale-95 text-xs sm:text-sm 2xl:text-base flex items-center gap-2 touch-manipulation cursor-pointer"
              >
                <span>🔄</span>
                <span>{toCleanUppercase(t.newQuestions)}</span>
              </button>
            ) : (
              <p className="text-xs text-slate-400 hidden sm:block">
                {t.bottomHint}
              </p>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}