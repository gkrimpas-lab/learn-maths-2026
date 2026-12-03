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
    pageTitle: "Ασκήσεις: Άγνωστος Διαιρετέος - ΣΤ' Δημοτικού | LearnMaths.gr",
    pageDesc:
      "Διαδραστικές ασκήσεις με 10 θέματα (12 παραλλαγές το καθένα) και αυτόματη βαθμολόγηση στην επίλυση εξισώσεων με άγνωστο διαιρετέο (x : α = β) για τη ΣΤ' Δημοτικού.",
    backText: "ΣΤ' Δημοτικού",
    theoryNav: "Θεωρία",
    badge: "ΚΕΦΑΛΑΙΟ 37 • ΣΤ' ΔΗΜΟΤΙΚΟΥ • ΕΞΑΣΚΗΣΗ",
    title: "Διαδραστικές Ασκήσεις: Άγνωστος Διαιρετέος (x : α ＝ β)",
    desc: "Λύσε τα 10 δυναμικά θέματα για να εξασκηθείς στην επίλυση εξισώσεων διαίρεσης με φυσικούς αριθμούς, δεκαδικούς, κλάσματα και προβλήματα καθημερινότητας.",
    newQuestions: "Νέες Ασκήσεις",
    exercise: "Άσκηση",
    trueBtn: "Σωστό",
    falseBtn: "Λάθος",
    inputPlaceholder: "Απάντηση...",
    inputPlaceholderDecimal: "π.χ. 3,5",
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
    pageTitle: "Exercises: Unknown Dividend - 6th Grade | LearnMaths.gr",
    pageDesc:
      "Interactive 10-question practice test (12 variants each) with automated scoring on solving equations with an unknown dividend (x : a = b) for 6th Grade.",
    backText: "6th Grade",
    theoryNav: "Theory",
    badge: "CHAPTER 37 • 6TH GRADE • PRACTICE",
    title: "Interactive Exercises: Unknown Dividend (x : a ＝ b)",
    desc: "Solve the 10 dynamic problems to practice solving division equations with whole numbers, decimals, fractions, and practical word problems.",
    newQuestions: "New Exercises",
    exercise: "Exercise",
    trueBtn: "True",
    falseBtn: "False",
    inputPlaceholder: "Type your answer...",
    inputPlaceholderDecimal: "e.g. 3.5",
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
  const a = randInt(3, 8);
  const b = randInt(6, 24);
  const x = a * b;

  const titles = {
    1: isEn ? 'Sharing Money among Friends' : 'Μοιρασιά Χρημάτων σε Φίλους',
    2: isEn ? 'Sharing Juice into Pitchers' : 'Μοίρασμα Χυμού σε Κανάτες',
    3: isEn ? 'Sacks of Flour in a Warehouse' : 'Σακιά Αλευριού σε Αποθήκη',
    4: isEn ? 'Books on Library Shelves' : 'Βιβλία σε Ράφια Βιβλιοθήκης',
    5: isEn ? 'Pizza Slices at a Party' : 'Κομμάτια Πίτσας σε Πάρτι',
    6: isEn ? 'Roll of Fabric for Uniforms' : 'Ρολό Υφάσματος για Στολές',
  };

  const units = {
    1: '€',
    2: isEn ? 'liters' : 'λίτρα',
    3: isEn ? 'kg' : 'κιλά',
    4: isEn ? 'books' : 'βιβλία',
    5: isEn ? 'slices' : 'κομμάτια',
    6: isEn ? 'meters' : 'μέτρα',
  };

  const prompts = {
    1: isEn
      ? `An amount of money x was shared equally among ${a} friends. If each friend received ${b} €, what was the initial amount (x)?`
      : `Ένα χρηματικό ποσό x μοιράστηκε εξίσου σε ${a} φίλους. Αν ο καθένας πήρε ${b} €, ποιο ήταν το αρχικό ποσό (x);`,
    2: isEn
      ? `A barrel held x liters of juice. It was divided equally into ${a} pitchers, filling each with ${b} liters. How many liters did the barrel hold originally (x)?`
      : `Ένα βαρέλι περιείχε x λίτρα χυμό. Μοιράστηκε ισόποσα σε ${a} κανάτες και κάθε κανάτα γέμισε με ${b} λίτρα. Πόσα λίτρα χυμό είχε αρχικά το βαρέλι (x);`,
    3: isEn
      ? `A warehouse had x kg of flour packed into ${a} equal sacks. If each sack contained ${b} kg, how many kg was the flour in total?`
      : `Μια αποθήκη είχε x κιλά αλεύρι συσκευασμένα σε ${a} ίσα σακιά. Αν το κάθε σακί περιείχε ${b} κιλά, πόσα κιλά ήταν συνολικά το αλεύρι;`,
    4: isEn
      ? `In a library, x books were arranged equally on ${a} shelves. If each shelf holds ${b} books, how many books are there in total (x)?`
      : `Σε μια βιβλιοθήκη τοποθετήθηκαν x βιβλία σε ${a} ίσα ράφια. Αν κάθε ράφι χωράει ${b} βιβλία, πόσα είναι συνολικά τα βιβλία (x);`,
    5: isEn
      ? `At a party, x pizza slices were shared equally among ${a} groups. If each group received ${b} slices, how many slices were there originally (x)?`
      : `Σε ένα πάρτι x κομμάτια πίτσας μοιράστηκαν ισόποσα σε ${a} παρέες. Αν κάθε παρέα πήρε ${b} κομμάτια, πόσα ήταν συνολικά τα κομμάτια (x);`,
    6: isEn
      ? `From a roll of fabric x meters long, ${a} identical uniforms were tailored, using ${b} meters for each. How long was the original roll?`
      : `Από ένα ρολό υφάσματος x μέτρων ράφτηκαν ${a} ίδιες στολές, χρησιμοποιώντας ${b} μέτρα για την καθεμία. Πόσα μέτρα ήταν το αρχικό ρολό;`,
  };

  const u = units[mode];
  const correctVal = `${x} ${u}`;
  const candidateWrongs = [x + a * 2, Math.max(1, x - a), a + b, x + 12].filter((v) => v !== x);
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
      { item: isEn ? 'Equation' : 'Εξίσωση', formula: `x : ${a} ＝ ${b}`, val: `x ＝ ${a} · ${b}` },
      { item: isEn ? 'Dividend x' : 'Διαιρετέος x', formula: `${a} · ${b}`, val: `${x} ${u}` },
    ],
    explain: `x : ${a} ＝ ${b} ⇒ x ＝ ${a} · ${b} ＝ ${x} ${u}.`,
  };
}

function buildHardProblem(locale) {
  const isEn = locale === 'en';
  const variant = randInt(1, 12);
  const mode = ((variant - 1) % 6) + 1;

  if (mode === 1) {
    const a = randInt(3, 7);
    const bRaw = randInt(15, 55) / 10;
    const xRaw = Number((a * bRaw).toFixed(1));
    const bStr = isEn ? String(bRaw) : bRaw.toFixed(1).replace('.', ',');
    const xStr = isEn ? String(xRaw) : xRaw.toFixed(1).replace('.', ',');
    const w1 = isEn ? String(Number((xRaw + 2).toFixed(1))) : (xRaw + 2).toFixed(1).replace('.', ',');
    const w2 = isEn
      ? String(Number(Math.max(0.5, xRaw - 1.5).toFixed(1)))
      : Math.max(0.5, xRaw - 1.5).toFixed(1).replace('.', ',');
    const w3 = isEn ? String(Number((a + bRaw).toFixed(1))) : (a + bRaw).toFixed(1).replace('.', ',');
    const optionsRaw = makeUniqueMCQ(
      { id: 'ok', val: xStr, render: <span className="font-mono">{xStr}</span> },
      [
        { id: 'w1', val: w1, render: <span className="font-mono">{w1}</span> },
        { id: 'w2', val: w2, render: <span className="font-mono">{w2}</span> },
        { id: 'w3', val: w3, render: <span className="font-mono">{w3}</span> },
      ]
    );
    return {
      title: isEn ? 'Equation with Decimal Quotient' : 'Εξίσωση με Δεκαδικό Πηλίκο',
      prompt: isEn
        ? `Solve the equation with a decimal: x : ${a} ＝ ${bStr}:`
        : `Λύσε την εξίσωση με δεκαδικό αριθμό: x : ${a} ＝ ${bStr}:`,
      optionsRaw,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">{xStr}</span>,
      tableData: [
        { item: isEn ? 'Equation' : 'Εξίσωση', formula: `x : ${a} ＝ ${bStr}`, val: `x ＝ ${a} · ${bStr}` },
        { item: isEn ? 'Multiplication' : 'Πολλαπλασιασμός', formula: `${a} · ${bStr}`, val: xStr },
      ],
      explain: `x ＝ ${a} · ${bStr} ＝ ${xStr}.`,
    };
  }

  if (mode === 2) {
    const den = randInt(2, 5);
    const x = randInt(3, 8);
    const b = x * den;
    const candidateWrongs = [b * den, x + 2, Math.max(1, x - 2), x + 4].filter((v) => v !== x);
    const optionsRaw = makeUniqueMCQ(
      { id: 'ok', val: String(x), render: <span className="font-mono">{x}</span> },
      candidateWrongs.map((v, i) => ({
        id: `w${i}`,
        val: String(v),
        render: <span className="font-mono">{v}</span>,
      }))
    );
    return {
      title: isEn ? 'Equation with Fraction as Divisor' : 'Εξίσωση με Κλάσμα ως Διαιρέτη',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1.5">
          <span>{isEn ? 'Solve equation with fraction divisor:' : 'Λύσε την εξίσωση με κλάσμα:'}</span>
          <span>x :</span>
          <Fraction num="1" den={den} size="sm" />
          <span>{`＝ ${b}:`}</span>
        </span>
      ),
      optionsRaw,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">{x}</span>,
      tableData: [
        {
          item: isEn ? 'Equation' : 'Εξίσωση',
          formula: (
            <span className="inline-flex items-center gap-1">
              <span>x :</span>
              <Fraction num="1" den={den} size="sm" />
              <span>{`＝ ${b}`}</span>
            </span>
          ),
          val: (
            <span className="inline-flex items-center gap-1">
              <span>{`x ＝ ${b} ·`}</span>
              <Fraction num="1" den={den} size="sm" />
            </span>
          ),
        },
        {
          item: isEn ? 'Result' : 'Αποτέλεσμα',
          formula: <Fraction num={b} den={den} size="sm" />,
          val: `${x}`,
        },
      ],
      explain: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{`x ＝ ${b} ·`}</span>
          <Fraction num="1" den={den} size="sm" />
          <span>＝</span>
          <Fraction num={b} den={den} size="sm" />
          <span>{`＝ ${x}.`}</span>
        </span>
      ),
    };
  }

  if (mode === 3) {
    const a = randInt(2, 6);
    const add = randInt(3, 10);
    const inter = randInt(5, 14);
    const total = inter + add;
    const x = a * inter;
    const candidateWrongs = [x + 3, Math.max(1, x - 5), total * a, x + 6].filter((v) => v !== x);
    const optionsRaw = makeUniqueMCQ(
      { id: 'ok', val: String(x), render: <span className="font-mono">{x}</span> },
      candidateWrongs.map((v, i) => ({
        id: `w${i}`,
        val: String(v),
        render: <span className="font-mono">{v}</span>,
      }))
    );
    return {
      title: isEn ? 'Composite Equation with Addition' : 'Σύνθετη Εξίσωση με Πρόσθεση',
      prompt: isEn
        ? `Solve the composite equation: (x : ${a}) ＋ ${add} ＝ ${total}:`
        : `Λύσε τη σύνθετη εξίσωση: (x : ${a}) ＋ ${add} ＝ ${total}:`,
      optionsRaw,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">{x}</span>,
      tableData: [
        { item: isEn ? 'Step 1 (subtract addend)' : '1ο Βήμα (αφαίρεση προσθετέου)', formula: `${total} － ${add}`, val: `x : ${a} ＝ ${inter}` },
        { item: isEn ? 'Step 2 (multiply by divisor)' : '2ο Βήμα (πολλαπλασιασμός)', formula: `${a} · ${inter}`, val: `x ＝ ${x}` },
      ],
      explain: `x : ${a} ＝ ${total} － ${add} ＝ ${inter} ⇒ x ＝ ${a} · ${inter} ＝ ${x}.`,
    };
  }

  if (mode === 4) {
    const a = randInt(3, 7);
    const sub = randInt(2, 8);
    const inter = randInt(5, 14);
    const rem = inter - sub;
    const x = a * inter;
    const candidateWrongs = [x + 5, Math.max(1, x - 5), Math.max(1, rem * a), x + 10].filter((v) => v !== x);
    const optionsRaw = makeUniqueMCQ(
      { id: 'ok', val: String(x), render: <span className="font-mono">{x}</span> },
      candidateWrongs.map((v, i) => ({
        id: `w${i}`,
        val: String(v),
        render: <span className="font-mono">{v}</span>,
      }))
    );
    return {
      title: isEn ? 'Composite Equation with Subtraction' : 'Σύνθετη Εξίσωση με Αφαίρεση',
      prompt: isEn
        ? `Solve the composite equation: (x : ${a}) － ${sub} ＝ ${rem}:`
        : `Λύσε τη σύνθετη εξίσωση: (x : ${a}) － ${sub} ＝ ${rem}:`,
      optionsRaw,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">{x}</span>,
      tableData: [
        { item: isEn ? 'Step 1 (add subtrahend)' : '1ο Βήμα (πρόσθεση αφαιρετέου)', formula: `${rem} ＋ ${sub}`, val: `x : ${a} ＝ ${inter}` },
        { item: isEn ? 'Step 2 (multiply by divisor)' : '2ο Βήμα (πολλαπλασιασμός)', formula: `${a} · ${inter}`, val: `x ＝ ${x}` },
      ],
      explain: `x : ${a} ＝ ${rem} ＋ ${sub} ＝ ${inter} ⇒ x ＝ ${a} · ${inter} ＝ ${x}.`,
    };
  }

  if (mode === 5) {
    const denB = randInt(2, 4);
    const numB = randInt(1, denB - 1);
    const k = randInt(2, 5);
    const a = k * denB;
    const x = k * numB;
    const g = gcd(a * numB, denB);
    const candidateWrongs = [x + 2, Math.max(1, x - 1), a, x + 4].filter((v) => v !== x);
    const optionsRaw = makeUniqueMCQ(
      { id: 'ok', val: String(x), render: <span className="font-mono">{x}</span> },
      candidateWrongs.map((v, i) => ({
        id: `w${i}`,
        val: String(v),
        render: <span className="font-mono">{v}</span>,
      }))
    );
    return {
      title: isEn ? 'Equation with Fraction in Quotient' : 'Εξίσωση με Κλάσμα στο Πηλίκο',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1.5">
          <span>{isEn ? 'Solve the equation:' : 'Λύσε την εξίσωση:'}</span>
          <span>{`x : ${a} ＝`}</span>
          <Fraction num={numB} den={denB} size="sm" />
          <span>:</span>
        </span>
      ),
      optionsRaw,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">{x}</span>,
      tableData: [
        {
          item: isEn ? 'Equation' : 'Εξίσωση',
          formula: (
            <span className="inline-flex items-center gap-1">
              <span>{`x : ${a} ＝`}</span>
              <Fraction num={numB} den={denB} size="sm" />
            </span>
          ),
          val: (
            <span className="inline-flex items-center gap-1">
              <span>{`x ＝ ${a} ·`}</span>
              <Fraction num={numB} den={denB} size="sm" />
            </span>
          ),
        },
        {
          item: isEn ? 'Calculation' : 'Υπολογισμός',
          formula: <Fraction num={a * numB} den={denB} size="sm" />,
          val: `${x}${g > 0 ? '' : ''}`,
        },
      ],
      explain: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{`x ＝ ${a} ·`}</span>
          <Fraction num={numB} den={denB} size="sm" />
          <span>＝</span>
          <Fraction num={a * numB} den={denB} size="sm" />
          <span>{`＝ ${x}.`}</span>
        </span>
      ),
    };
  }

  const a = randInt(3, 6);
  const b = randInt(15, 45);
  const x = a * b;
  const candidateWrongs = [Math.max(1, x - 20), x + 25, x + 10, b].filter((v) => v !== x);
  const optionsRaw = makeUniqueMCQ(
    { id: 'ok', val: `${x} €`, render: <span className="font-mono">{`${x} €`}</span> },
    candidateWrongs.map((v, i) => ({
      id: `w${i}`,
      val: `${v} €`,
      render: <span className="font-mono">{`${v} €`}</span>,
    }))
  );
  return {
    title: isEn ? 'Equal Shares Problem' : 'Πρόβλημα Ίσων Μεριδίων',
    prompt: isEn
      ? `An amount x is split equally into ${a} parts and each part is ${b} €. What is the total amount x?`
      : `Ένα ποσό x χωρίζεται σε ${a} ίσα μέρη και κάθε μέρος είναι ${b} €. Ποιο είναι ολόκληρο το ποσό x;`,
    optionsRaw,
    correctId: 'ok',
    correctDisplay: <span className="font-mono">{`${x} €`}</span>,
    tableData: [
      { item: isEn ? 'Equation' : 'Εξίσωση', formula: `x : ${a} ＝ ${b}`, val: `x ＝ ${a} · ${b}` },
      { item: isEn ? 'Total amount' : 'Συνολικό ποσό', formula: `${a} · ${b} €`, val: `${x} €` },
    ],
    explain: `x : ${a} ＝ ${b} ⇒ x ＝ ${a} · ${b} ＝ ${x} €.`,
  };
}

// ---------------------------------------------------------
// ΔΗΜΙΟΥΡΓΙΑ 10 ΔΥΝΑΜΙΚΩΝ ΕΡΩΤΗΣΕΩΝ (12 ΠΑΡΑΛΛΑΓΕΣ Η ΚΑΘΕΜΙΑ)
// ---------------------------------------------------------

function generateQuestions(locale = 'el') {
  const isEn = locale === 'en';

  // Q1 (12 παραλλαγές): Βασική εξίσωση x : a = b με φυσικούς αριθμούς
  const q1A = randInt(3, 9);
  const q1B = randInt(4, 15);
  const q1X = q1A * q1B;

  // Q2 (12 παραλλαγές): Εξίσωση x : a = b με μεγαλύτερους φυσικούς αριθμούς
  const q2A = randInt(12, 25);
  const q2B = randInt(8, 22);
  const q2X = q2A * q2B;

  // Q3 (12 παραλλαγές): Εξίσωση με δεκαδικούς αριθμούς: x : a = b
  const q3A = randInt(2, 6);
  const q3B_raw = randInt(12, 65) / 10;
  const q3X_raw = Number((q3A * q3B_raw).toFixed(1));
  const q3B = isEn ? String(q3B_raw) : q3B_raw.toFixed(1).replace('.', ',');
  const q3Correct = isEn ? String(q3X_raw) : q3X_raw.toFixed(1).replace('.', ',');

  // Q4 (12 παραλλαγές): MCQ σωστού βήματος επίλυσης
  const q4A = randInt(4, 12);
  const q4B = randInt(5, 14);
  const q4CorrectStep = `x ＝ ${q4A} · ${q4B}`;
  const q4Options = makeUniqueMCQ(
    { id: 'ok', val: q4CorrectStep, render: <span className="font-mono">{q4CorrectStep}</span> },
    [
      { id: 'w1', val: `x ＝ ${q4B} : ${q4A}`, render: <span className="font-mono">{`x ＝ ${q4B} : ${q4A}`}</span> },
      { id: 'w2', val: `x ＝ ${q4A} : ${q4B}`, render: <span className="font-mono">{`x ＝ ${q4A} : ${q4B}`}</span> },
      { id: 'w3', val: `x ＝ ${q4A} ＋ ${q4B}`, render: <span className="font-mono">{`x ＝ ${q4A} ＋ ${q4B}`}</span> },
    ]
  );

  // Q5 (12 παραλλαγές): True/False κανόνας άγνωστου διαιρετέου
  const q5A = randInt(3, 9);
  const q5B = randInt(4, 12);
  const q5X = q5A * q5B;
  const q5IsTrue = Math.random() > 0.5;
  const q5Text = q5IsTrue
    ? isEn
      ? `In x : ${q5A} ＝ ${q5B}, unknown dividend x is computed by multiplication: x ＝ ${q5A} · ${q5B}.`
      : `Στην εξίσωση x : ${q5A} ＝ ${q5B}, ο άγνωστος διαιρετέος x υπολογίζεται με πολλαπλασιασμό: x ＝ ${q5A} · ${q5B}.`
    : isEn
    ? `In x : ${q5A} ＝ ${q5B}, unknown dividend x is computed by division: x ＝ ${q5B} : ${q5A}.`
    : `Στην εξίσωση x : ${q5A} ＝ ${q5B}, ο άγνωστος διαιρετέος x υπολογίζεται με διαίρεση: x ＝ ${q5B} : ${q5A}.`;

  // Q6 (12 παραλλαγές): True/False μέγεθος διαιρετέου
  const q6A = randInt(3, 8);
  const q6B = randInt(4, 10);
  const q6X = q6A * q6B;
  const q6IsTrue = Math.random() > 0.5;
  const q6Text = q6IsTrue
    ? isEn
      ? `In x : ${q6A} ＝ ${q6B} (with whole numbers > 1), dividend x (${q6X}) is greater than both ${q6A} and ${q6B}.`
      : `Στην εξίσωση x : ${q6A} ＝ ${q6B} (με φυσικούς αριθμούς > 1), ο διαιρετέος x (${q6X}) είναι μεγαλύτερος τόσο από το ${q6A} όσο και από το ${q6B}.`
    : isEn
    ? `In x : ${q6A} ＝ ${q6B}, dividend x is smaller than quotient ${q6B}.`
    : `Στην εξίσωση x : ${q6A} ＝ ${q6B}, ο διαιρετέος x είναι μικρότερος από το πηλίκο ${q6B}.`;

  // Q7 (12 παραλλαγές): Εξίσωση με κλάσματα: x : a/b = c
  const q7Den = randInt(3, 7);
  const q7NumA = randInt(2, 5);
  const q7K = randInt(2, 5);
  const q7B = q7K * q7Den;
  const q7X = q7K * q7NumA;

  // Q8 (12 παραλλαγές): MCQ επαλήθευσης εξίσωσης διαίρεσης
  const q8A = randInt(3, 7);
  const q8B = randInt(5, 11);
  const q8CorrectX = q8A * q8B;
  const candidateWrongs8 = [q8CorrectX + 4, Math.max(1, q8CorrectX - 3), q8A + q8B, q8CorrectX + 6].filter(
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
      title: isEn ? 'Equation: x : a ＝ b' : 'Εξίσωση: x : α ＝ β',
      prompt: isEn ? `Solve the equation: x : ${q1A} ＝ ${q1B}` : `Λύσε την εξίσωση: x : ${q1A} ＝ ${q1B}`,
      correct: String(q1X),
      correctDisplay: <span className="font-mono">{q1X}</span>,
      explain: `x ＝ ${q1A} · ${q1B} ＝ ${q1X}.`,
    },
    {
      id: 'q2',
      type: 'input',
      inputType: 'number',
      title: isEn ? 'Larger Numbers' : 'Μεγαλύτεροι Αριθμοί',
      prompt: isEn ? `Solve the equation: x : ${q2A} ＝ ${q2B}` : `Λύσε την εξίσωση: x : ${q2A} ＝ ${q2B}`,
      correct: String(q2X),
      correctDisplay: <span className="font-mono">{q2X}</span>,
      explain: `x ＝ ${q2A} · ${q2B} ＝ ${q2X}.`,
    },
    {
      id: 'q3',
      type: 'input',
      inputType: 'decimal',
      title: isEn ? 'Decimal Numbers' : 'Δεκαδικοί Αριθμοί',
      prompt: isEn ? `Solve the equation: x : ${q3A} ＝ ${q3B}` : `Λύσε την εξίσωση: x : ${q3A} ＝ ${q3B}`,
      correct: q3Correct,
      correctDisplay: <span className="font-mono">{q3Correct}</span>,
      explain: `x ＝ ${q3A} · ${q3B} ＝ ${q3Correct}.`,
    },
    {
      id: 'q4',
      type: 'mcq',
      title: isEn ? 'Correct Solution Step' : 'Σωστό Βήμα Επίλυσης',
      prompt: isEn
        ? `What is the correct step to solve x : ${q4A} ＝ ${q4B}?`
        : `Ποιο είναι το σωστό βήμα για να λύσουμε την εξίσωση x : ${q4A} ＝ ${q4B};`,
      options: q4Options,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">{q4CorrectStep}</span>,
      explain: isEn
        ? `To isolate dividend x: ${q4CorrectStep}.`
        : `Για να βρούμε τον άγνωστο διαιρετέο x, πολλαπλασιάζουμε τον διαιρέτη με το πηλίκο: ${q4CorrectStep}.`,
    },
    {
      id: 'q5',
      type: 'tf',
      title: isEn ? 'Dividend Rule' : 'Κανόνας Διαιρετέου',
      text: q5Text,
      correct: q5IsTrue,
      correctDisplay: <span>{q5IsTrue ? trueLabel : falseLabel}</span>,
      explain: q5IsTrue
        ? isEn
          ? `Inverse of division is multiplication: x ＝ ${q5A} · ${q5B} ＝ ${q5X}.`
          : `Η αντίστροφη πράξη της διαίρεσης είναι ο πολλαπλασιασμός: x ＝ ${q5A} · ${q5B} ＝ ${q5X}.`
        : isEn
        ? `To find dividend x, we multiply (${q5A} · ${q5B} ＝ ${q5X}), not divide.`
        : `Για να βρούμε τον άγνωστο διαιρετέο x κάνουμε πολλαπλασιασμό (${q5A} · ${q5B} ＝ ${q5X}) και όχι διαίρεση.`,
    },
    {
      id: 'q6',
      type: 'tf',
      title: isEn ? 'Dividend Property' : 'Ιδιότητα Διαιρετέου',
      text: q6Text,
      correct: q6IsTrue,
      correctDisplay: <span>{q6IsTrue ? trueLabel : falseLabel}</span>,
      explain: q6IsTrue
        ? isEn
          ? `Dividend x ＝ ${q6X} is the initial total split into ${q6A} equal parts of ${q6B}, so it is larger than both.`
          : `Ο διαιρετέος x ＝ ${q6X} είναι το αρχικό σύνολο που χωρίστηκε σε ${q6A} ίσα μέρη των ${q6B}, άρα είναι μεγαλύτερος και από τα δύο.`
        : isEn
        ? `Dividend x equals ${q6A} · ${q6B} ＝ ${q6X}, which is greater than ${q6B}.`
        : `Ο διαιρετέος x ισούται με ${q6A} · ${q6B} ＝ ${q6X}, άρα είναι μεγαλύτερος από το ${q6B}.`,
    },
    {
      id: 'q7',
      type: 'input',
      inputType: 'number',
      title: isEn ? 'Fractions Equation' : 'Εξίσωση με Κλάσματα',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1.5">
          <span>{isEn ? 'Solve fraction equation:' : 'Λύσε την εξίσωση με τα κλάσματα:'}</span>
          <span>x :</span>
          <Fraction num={q7NumA} den={q7Den} size="sm" />
          <span>{`＝ ${q7B}:`}</span>
        </span>
      ),
      correct: String(q7X),
      correctDisplay: <span className="font-mono">{q7X}</span>,
      explain: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{`x ＝ ${q7B} ·`}</span>
          <Fraction num={q7NumA} den={q7Den} size="sm" />
          <span>＝</span>
          <Fraction num={q7B * q7NumA} den={q7Den} size="sm" />
          <span>{`＝ ${q7X}.`}</span>
        </span>
      ),
    },
    {
      id: 'q8',
      type: 'mcq',
      title: isEn ? 'Equation Verification' : 'Επαλήθευση Εξίσωσης',
      prompt: isEn
        ? `In x : ${q8A} ＝ ${q8B}, which value of x verifies equality?`
        : `Στην εξίσωση x : ${q8A} ＝ ${q8B}, ποια τιμή του x επαληθεύει την ισότητα;`,
      options: q8Options,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">{q8CorrectX}</span>,
      explain: `${q8CorrectX} : ${q8A} ＝ ${q8B}.`,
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

export default function AgnostosDiaGnostosExercisesPage() {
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

      if (cleanUser === cleanTarget) return true;

      if (q.inputType === 'decimal' || q.inputType === 'number') {
        const numUser = parseFloat(cleanUser.replace(',', '.'));
        const numTarget = parseFloat(cleanTarget.replace(',', '.'));
        return !isNaN(numUser) && !isNaN(numTarget) && Math.abs(numUser - numTarget) < 0.05;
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
          href="/st-dimotikou/37-agnostos-dia-gnostos"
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
                          inputMode={q.inputType === 'decimal' ? 'decimal' : 'numeric'}
                          disabled={submitted}
                          value={answers[q.id] || ''}
                          onChange={(e) => handleAnswerChange(q.id, e.target.value, 'input')}
                          placeholder={q.inputType === 'decimal' ? t.inputPlaceholderDecimal : t.inputPlaceholder}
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