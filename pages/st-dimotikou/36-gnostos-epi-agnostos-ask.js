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
    pageTitle: "Ασκήσεις: Άγνωστος Παράγοντας - ΣΤ' Δημοτικού | LearnMaths.gr",
    pageDesc:
      "Διαδραστικές ασκήσεις με 10 θέματα (12 παραλλαγές το καθένα) και αυτόματη βαθμολόγηση στην επίλυση εξισώσεων με άγνωστο παράγοντα γινομένου (α · x = β) για τη ΣΤ' Δημοτικού.",
    backText: "ΣΤ' Δημοτικού",
    theoryNav: "Θεωρία",
    badge: "ΚΕΦΑΛΑΙΟ 36 • ΣΤ' ΔΗΜΟΤΙΚΟΥ • ΕΞΑΣΚΗΣΗ",
    title: "Διαδραστικές Ασκήσεις: Άγνωστος Παράγοντας (α · x ＝ β)",
    desc: "Λύσε τα 10 δυναμικά θέματα για να εξασκηθείς στην επίλυση εξισώσεων πολλαπλασιασμού με φυσικούς αριθμούς, δεκαδικούς, κλάσματα και προβλήματα καθημερινότητας.",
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
    pageTitle: "Exercises: Unknown Factor - 6th Grade | LearnMaths.gr",
    pageDesc:
      "Interactive 10-question practice test (12 variants each) with automated scoring on solving multiplication equations with an unknown factor (a · x = b) for 6th Grade.",
    backText: "6th Grade",
    theoryNav: "Theory",
    badge: "CHAPTER 36 • 6TH GRADE • PRACTICE",
    title: "Interactive Exercises: Unknown Factor (a · x ＝ b)",
    desc: "Solve the 10 dynamic problems to practice solving multiplication equations with natural numbers, decimals, fractions, and practical word problems.",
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
  const a = randInt(4, 9);
  const x = randInt(4, 15);
  const b = a * x;

  const titles = {
    1: isEn ? 'Buying Notebooks' : 'Αγορά Τετραδίων',
    2: isEn ? 'Packing Potatoes into Sacks' : 'Συσκευασία Πατατών σε Σακιά',
    3: isEn ? 'Theater Seats Rows' : 'Καθίσματα σε Θέατρο',
    4: isEn ? 'Crates of Juice Bottles' : 'Κιβώτια με Μπουκάλια Χυμού',
    5: isEn ? 'Amusement Park Tickets' : 'Εισιτήρια Λούνα Παρκ',
    6: isEn ? 'Planting Saplings in Rows' : 'Φύτευση Δενδρυλλίων σε Σειρές',
  };

  const units = {
    1: '€',
    2: isEn ? 'kg' : 'κιλά',
    3: isEn ? 'seats' : 'καθίσματα',
    4: isEn ? 'bottles' : 'μπουκάλια',
    5: '€',
    6: isEn ? 'saplings' : 'δενδρύλλια',
  };

  const prompts = {
    1: isEn
      ? `Kostas bought ${a} identical notebooks (x € each) and paid ${b} € in total. How much did each notebook cost (x)?`
      : `Ο Κώστας αγόρασε ${a} ίδια τετράδια (x € το καθένα) και πλήρωσε συνολικά ${b} €. Πόσο κόστιζε το κάθε τετράδιο (x);`,
    2: isEn
      ? `A farmer packed ${b} kg of potatoes into ${a} identical sacks (x kg each). How many kg did each sack contain?`
      : `Ένας αγρότης συσκεύασε ${b} κιλά πατάτες σε ${a} όμοια σακιά (x κιλά το καθένα). Πόσα κιλά περιείχε το κάθε σακί;`,
    3: isEn
      ? `In a theater there are ${a} equal rows of seats (x seats per row). If there are ${b} seats in total, how many seats does each row have?`
      : `Σε ένα θέατρο υπάρχουν ${a} ίσες σειρές καθισμάτων (x καθίσματα ανά σειρά). Αν συνολικά υπάρχουν ${b} καθίσματα, πόσα καθίσματα έχει κάθε σειρά;`,
    4: isEn
      ? `In a warehouse, ${a} crates hold equal numbers of juice bottles (x bottles per crate). If there are ${b} bottles in total, how many bottles are in each crate?`
      : `Σε μια αποθήκη τοποθετήθηκαν ${a} κιβώτια με ίσο αριθμό από μπουκάλια χυμού (x μπουκάλια το καθένα). Αν όλα μαζί είναι ${b} μπουκάλια, πόσα μπουκάλια έχει κάθε κιβώτιο;`,
    5: isEn
      ? `A group of ${a} friends bought equal tickets for a ride and paid ${b} € in total. How much did each child's ticket cost (x)?`
      : `Μια παρέα ${a} παιδιών αγόρασε ισάριθμα εισιτήρια για ένα παιχνίδι στο λούνα παρκ και πλήρωσε συνολικά ${b} €. Πόσο κόστιζε το εισιτήριο για κάθε παιδί (x);`,
    6: isEn
      ? `An agronomist planted ${b} saplings in ${a} equal rows. How many saplings (x) did he plant in each row?`
      : `Ένας γεωπόνος φύτεψε ${b} δενδρύλλια σε ${a} ίσες σειρές. Πόσα δενδρύλλια (x) φύτεψε σε κάθε σειρά;`,
  };

  const u = units[mode];
  const correctVal = `${x} ${u}`;
  const candidateWrongs = [x + 2, Math.max(1, x - 2), x + 4, a].filter((v) => v !== x);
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
      { item: isEn ? 'Equation' : 'Εξίσωση', formula: `${a} · x ＝ ${b}`, val: `x ＝ ${b} : ${a}` },
      { item: isEn ? 'Unknown factor x' : 'Άγνωστος παράγοντας x', formula: `${b} : ${a}`, val: `${x} ${u}` },
    ],
    explain: `${a} · x ＝ ${b} ⇒ x ＝ ${b} : ${a} ＝ ${x} ${u}.`,
  };
}

function buildHardProblem(locale) {
  const isEn = locale === 'en';
  const variant = randInt(1, 12);
  const mode = ((variant - 1) % 6) + 1;

  if (mode === 1) {
    const side = randInt(6, 15);
    const perim = 4 * side;
    const cmUnit = isEn ? 'cm' : 'εκ.';
    const correctVal = `${side} ${cmUnit}`;
    const candidateWrongs = [side + 2, Math.max(1, side - 2), side + 4, side + 1].filter((v) => v !== side);
    const optionsRaw = makeUniqueMCQ(
      { id: 'ok', val: correctVal, render: <span className="font-mono">{correctVal}</span> },
      candidateWrongs.map((v, i) => ({
        id: `w${i}`,
        val: `${v} ${cmUnit}`,
        render: <span className="font-mono">{`${v} ${cmUnit}`}</span>,
      }))
    );
    return {
      title: isEn ? 'Square Perimeter with Unknown Side' : 'Περίμετρος Τετραγώνου με Άγνωστη Πλευρά',
      prompt: isEn
        ? `The perimeter of a square is ${perim} cm. What is the length of its side (x)?`
        : `Η περίμετρος ενός τετραγώνου είναι ${perim} εκατοστά. Πόσα εκατοστά είναι το μήκος της πλευράς του (x);`,
      optionsRaw,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">{correctVal}</span>,
      tableData: [
        { item: isEn ? 'Perimeter equation' : 'Εξίσωση περιμέτρου', formula: `4 · x ＝ ${perim}`, val: `x ＝ ${perim} : 4` },
        { item: isEn ? 'Side length x' : 'Μήκος πλευράς x', formula: `${perim} : 4`, val: `${side} ${cmUnit}` },
      ],
      explain: `4 · x ＝ ${perim} ⇒ x ＝ ${perim} : 4 ＝ ${side} ${cmUnit}.`,
    };
  }

  if (mode === 2) {
    const width = randInt(4, 9);
    const length = randInt(7, 14);
    const area = width * length;
    const mUnit = isEn ? 'm' : 'μ.';
    const sqUnit = isEn ? 'sq.m.' : 'τ.μ.';
    const correctVal = `${length} ${mUnit}`;
    const candidateWrongs = [length + 2, Math.max(1, length - 2), length + 4, width].filter((v) => v !== length);
    const optionsRaw = makeUniqueMCQ(
      { id: 'ok', val: correctVal, render: <span className="font-mono">{correctVal}</span> },
      candidateWrongs.map((v, i) => ({
        id: `w${i}`,
        val: `${v} ${mUnit}`,
        render: <span className="font-mono">{`${v} ${mUnit}`}</span>,
      }))
    );
    return {
      title: isEn ? 'Rectangle Area with Unknown Side' : 'Εμβαδόν Ορθογωνίου με Άγνωστη Πλευρά',
      prompt: isEn
        ? `A rectangular plot has an area of ${area} ${sqUnit} and width of ${width} ${mUnit}. How long is its length (x)?`
        : `Ένα ορθογώνιο οικόπεδο έχει εμβαδόν ${area} τ.μ. και πλάτος ${width} μέτρα. Πόσα μέτρα είναι το μήκος του (x);`,
      optionsRaw,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">{correctVal}</span>,
      tableData: [
        { item: isEn ? 'Area equation' : 'Εξίσωση εμβαδού', formula: `${width} · x ＝ ${area}`, val: `x ＝ ${area} : ${width}` },
        { item: isEn ? 'Length x' : 'Μήκος x', formula: `${area} : ${width}`, val: `${length} ${mUnit}` },
      ],
      explain: `${width} · x ＝ ${area} ⇒ x ＝ ${area} : ${width} ＝ ${length} ${mUnit}.`,
    };
  }

  if (mode === 3) {
    const aRaw = randInt(15, 45) / 10;
    const x = randInt(4, 9);
    const bRaw = Number((aRaw * x).toFixed(1));
    const aStr = isEn ? String(aRaw) : aRaw.toFixed(1).replace('.', ',');
    const bStr = isEn ? String(bRaw) : bRaw.toFixed(1).replace('.', ',');
    const candidateWrongs = [x + 1, Math.max(1, x - 1), x + 2, x + 3].filter((v) => v !== x);
    const optionsRaw = makeUniqueMCQ(
      { id: 'ok', val: String(x), render: <span className="font-mono">{x}</span> },
      candidateWrongs.map((v, i) => ({
        id: `w${i}`,
        val: String(v),
        render: <span className="font-mono">{v}</span>,
      }))
    );
    return {
      title: isEn ? 'Equation with Decimal Factor' : 'Εξίσωση με Δεκαδικό Παράγοντα',
      prompt: isEn ? `Solve the equation: ${aStr} · x ＝ ${bStr}:` : `Λύσε την εξίσωση: ${aStr} · x ＝ ${bStr}:`,
      optionsRaw,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">{x}</span>,
      tableData: [
        { item: isEn ? 'Equation' : 'Εξίσωση', formula: `${aStr} · x ＝ ${bStr}`, val: `x ＝ ${bStr} : ${aStr}` },
        { item: isEn ? 'Value of x' : 'Τιμή x', formula: `${bStr} : ${aStr}`, val: `${x}` },
      ],
      explain: `x ＝ ${bStr} : ${aStr} ＝ ${x}.`,
    };
  }

  if (mode === 4) {
    const num = randInt(2, 4);
    const den = randInt(num + 1, 6);
    const mult = randInt(2, 4);
    const x = mult * den;
    const b = (num * x) / den;
    const candidateWrongs = [x + 3, Math.max(1, x - 3), x + 6, b].filter((v) => v !== x);
    const optionsRaw = makeUniqueMCQ(
      { id: 'ok', val: String(x), render: <span className="font-mono">{x}</span> },
      candidateWrongs.map((v, i) => ({
        id: `w${i}`,
        val: String(v),
        render: <span className="font-mono">{v}</span>,
      }))
    );
    return {
      title: isEn ? 'Equation with Fraction as Coefficient' : 'Εξίσωση με Κλάσμα ως Συντελεστή',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1.5">
          <span>{isEn ? 'Solve the equation:' : 'Λύσε την εξίσωση:'}</span>
          <Fraction num={num} den={den} size="sm" />
          <span>{`· x ＝ ${b}:`}</span>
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
              <Fraction num={num} den={den} size="sm" />
              <span>{`· x ＝ ${b}`}</span>
            </span>
          ),
          val: (
            <span className="inline-flex items-center gap-1">
              <span>{`x ＝ ${b} :`}</span>
              <Fraction num={num} den={den} size="sm" />
            </span>
          ),
        },
        {
          item: isEn ? 'Multiply by reciprocal' : 'Πολλαπλασιασμός με αντίστροφο',
          formula: (
            <span className="inline-flex items-center gap-1">
              <span>{`${b} ·`}</span>
              <Fraction num={den} den={num} size="sm" />
            </span>
          ),
          val: `${x}`,
        },
      ],
      explain: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{`x ＝ ${b} :`}</span>
          <Fraction num={num} den={den} size="sm" />
          <span>{`＝ ${b} ·`}</span>
          <Fraction num={den} den={num} size="sm" />
          <span>{`＝ ${x}.`}</span>
        </span>
      ),
    };
  }

  if (mode === 5) {
    const a = randInt(2, 5);
    const add = randInt(3, 12);
    const x = randInt(4, 9);
    const inter = a * x;
    const total = inter + add;
    const candidateWrongs = [x + 1, Math.max(1, x - 1), x + 2, x + 3].filter((v) => v !== x);
    const optionsRaw = makeUniqueMCQ(
      { id: 'ok', val: String(x), render: <span className="font-mono">{x}</span> },
      candidateWrongs.map((v, i) => ({
        id: `w${i}`,
        val: String(v),
        render: <span className="font-mono">{v}</span>,
      }))
    );
    return {
      title: isEn ? 'Two-Step Equation' : 'Σύνθετη Εξίσωση',
      prompt: isEn
        ? `Solve the equation: ${a}x ＋ ${add} ＝ ${total}:`
        : `Λύσε τη σύνθετη εξίσωση: ${a}x ＋ ${add} ＝ ${total}:`,
      optionsRaw,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">{x}</span>,
      tableData: [
        { item: isEn ? 'Step 1 (subtract constant)' : '1ο Βήμα (αφαίρεση σταθερού)', formula: `${total} － ${add}`, val: `${a}x ＝ ${inter}` },
        { item: isEn ? 'Step 2 (divide by factor)' : '2ο Βήμα (διαίρεση με παράγοντα)', formula: `${inter} : ${a}`, val: `x ＝ ${x}` },
      ],
      explain: `${a}x ＝ ${total} － ${add} ＝ ${inter} ⇒ x ＝ ${inter} : ${a} ＝ ${x}.`,
    };
  }

  const side = randInt(7, 16);
  const perim = 3 * side;
  const cmUnit = isEn ? 'cm' : 'εκ.';
  const correctVal = `${side} ${cmUnit}`;
  const candidateWrongs = [side + 3, Math.max(1, side - 3), side + 5, side - 2].filter((v) => v !== side);
  const optionsRaw = makeUniqueMCQ(
    { id: 'ok', val: correctVal, render: <span className="font-mono">{correctVal}</span> },
    candidateWrongs.map((v, i) => ({
      id: `w${i}`,
      val: `${v} ${cmUnit}`,
      render: <span className="font-mono">{`${v} ${cmUnit}`}</span>,
    }))
  );
  return {
    title: isEn ? 'Equilateral Triangle Perimeter' : 'Περίμετρος Ισόπλευρου Τριγώνου',
    prompt: isEn
      ? `The perimeter of an equilateral triangle is ${perim} cm. What is the length of each side (x)?`
      : `Η περίμετρος ενός ισόπλευρου τριγώνου είναι ${perim} εκατοστά. Πόσο είναι το μήκος της κάθε πλευράς του (x);`,
    optionsRaw,
    correctId: 'ok',
    correctDisplay: <span className="font-mono">{correctVal}</span>,
    tableData: [
      { item: isEn ? 'Perimeter equation' : 'Εξίσωση περιμέτρου', formula: `3 · x ＝ ${perim}`, val: `x ＝ ${perim} : 3` },
      { item: isEn ? 'Side length x' : 'Μήκος πλευράς x', formula: `${perim} : 3`, val: `${side} ${cmUnit}` },
    ],
    explain: `3 · x ＝ ${perim} ⇒ x ＝ ${perim} : 3 ＝ ${side} ${cmUnit}.`,
  };
}

// ---------------------------------------------------------
// ΔΗΜΙΟΥΡΓΙΑ 10 ΔΥΝΑΜΙΚΩΝ ΕΡΩΤΗΣΕΩΝ (12 ΠΑΡΑΛΛΑΓΕΣ Η ΚΑΘΕΜΙΑ)
// ---------------------------------------------------------

function generateQuestions(locale = 'el') {
  const isEn = locale === 'en';

  // Q1 (12 παραλλαγές): Βασική εξίσωση a · x = b με φυσικούς αριθμούς
  const q1A = randInt(3, 9);
  const q1X = randInt(4, 15);
  const q1B = q1A * q1X;

  // Q2 (12 παραλλαγές): Εξίσωση x · a = b με μεγαλύτερους φυσικούς αριθμούς
  const q2A = randInt(12, 25);
  const q2X = randInt(11, 35);
  const q2B = q2A * q2X;

  // Q3 (12 παραλλαγές): Εξίσωση με δεκαδικούς αριθμούς: a · x = b
  const q3A = randInt(2, 6);
  const q3X_raw = randInt(12, 65) / 10;
  const q3B_raw = Number((q3A * q3X_raw).toFixed(1));
  const q3B = isEn ? String(q3B_raw) : q3B_raw.toFixed(1).replace('.', ',');
  const q3Correct = isEn ? String(q3X_raw) : q3X_raw.toFixed(1).replace('.', ',');

  // Q4 (12 παραλλαγές): MCQ σωστού βήματος επίλυσης
  const q4A = randInt(4, 12);
  const q4X = randInt(5, 14);
  const q4B = q4A * q4X;
  const q4CorrectStep = `x ＝ ${q4B} : ${q4A}`;
  const q4Options = makeUniqueMCQ(
    { id: 'ok', val: q4CorrectStep, render: <span className="font-mono">{q4CorrectStep}</span> },
    [
      { id: 'w1', val: `x ＝ ${q4B} · ${q4A}`, render: <span className="font-mono">{`x ＝ ${q4B} · ${q4A}`}</span> },
      { id: 'w2', val: `x ＝ ${q4B} － ${q4A}`, render: <span className="font-mono">{`x ＝ ${q4B} － ${q4A}`}</span> },
      { id: 'w3', val: `x ＝ ${q4A} : ${q4B}`, render: <span className="font-mono">{`x ＝ ${q4A} : ${q4B}`}</span> },
    ]
  );

  // Q5 (12 παραλλαγές): True/False κανόνας άγνωστου παράγοντα
  const q5A = randInt(3, 9);
  const q5X = randInt(4, 12);
  const q5B = q5A * q5X;
  const q5IsTrue = Math.random() > 0.5;
  const q5Text = q5IsTrue
    ? isEn
      ? `In ${q5A} · x ＝ ${q5B}, unknown factor x is found by division: x ＝ ${q5B} : ${q5A}.`
      : `Στην εξίσωση ${q5A} · x ＝ ${q5B}, ο άγνωστος παράγοντας x βρίσκεται με διαίρεση: x ＝ ${q5B} : ${q5A}.`
    : isEn
    ? `In ${q5A} · x ＝ ${q5B}, unknown factor x is found by multiplication: x ＝ ${q5B} · ${q5A}.`
    : `Στην εξίσωση ${q5A} · x ＝ ${q5B}, ο άγνωστος παράγοντας x βρίσκεται με πολλαπλασιασμό: x ＝ ${q5B} · ${q5A}.`;

  // Q6 (12 παραλλαγές): True/False θέση του αγνώστου x στον πολλαπλασιασμό
  const q6A = randInt(3, 8);
  const q6X = randInt(4, 10);
  const q6B = q6A * q6X;
  const q6IsTrue = Math.random() > 0.5;
  const q6Text = q6IsTrue
    ? isEn
      ? `Equations ${q6A} · x ＝ ${q6B} and x · ${q6A} ＝ ${q6B} give the same value for x.`
      : `Οι εξισώσεις ${q6A} · x ＝ ${q6B} και x · ${q6A} ＝ ${q6B} δίνουν την ίδια τιμή για το x.`
    : isEn
    ? `In x · ${q6A} ＝ ${q6B}, x cannot be found by division.`
    : `Στην εξίσωση x · ${q6A} ＝ ${q6B}, το x δεν μπορεί να βρεθεί με διαίρεση.`;

  // Q7 (12 παραλλαγές): Εξίσωση με κλάσματα: a/b · x = c/b
  const q7Den = randInt(3, 8);
  const q7NumA = randInt(2, 5);
  const q7X = randInt(2, 6);
  const q7NumB = q7NumA * q7X;
  const g7 = gcd(q7NumB, q7Den);

  // Q8 (12 παραλλαγές): MCQ επαλήθευσης εξίσωσης πολλαπλασιασμού
  const q8A = randInt(3, 7);
  const q8X = randInt(6, 13);
  const q8B = q8A * q8X;
  const candidateWrongs8 = [q8X + 2, Math.max(1, q8X - 2), q8X + 4, q8X + 3].filter((v) => v !== q8X);
  const q8Options = makeUniqueMCQ(
    { id: 'ok', val: String(q8X), render: <span className="font-mono">{q8X}</span> },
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
      title: isEn ? 'Equation: a · x ＝ b' : 'Εξίσωση: α · x ＝ β',
      prompt: isEn ? `Solve the equation: ${q1A} · x ＝ ${q1B}` : `Λύσε την εξίσωση: ${q1A} · x ＝ ${q1B}`,
      correct: String(q1X),
      correctDisplay: <span className="font-mono">{q1X}</span>,
      explain: `x ＝ ${q1B} : ${q1A} ＝ ${q1X}.`,
    },
    {
      id: 'q2',
      type: 'input',
      inputType: 'number',
      title: isEn ? 'Equation: x · a ＝ b' : 'Εξίσωση: x · α ＝ β',
      prompt: isEn ? `Solve the equation: x · ${q2A} ＝ ${q2B}` : `Λύσε την εξίσωση: x · ${q2A} ＝ ${q2B}`,
      correct: String(q2X),
      correctDisplay: <span className="font-mono">{q2X}</span>,
      explain: `x ＝ ${q2B} : ${q2A} ＝ ${q2X}.`,
    },
    {
      id: 'q3',
      type: 'input',
      inputType: 'decimal',
      title: isEn ? 'Decimal Numbers' : 'Δεκαδικοί Αριθμοί',
      prompt: isEn ? `Solve the equation: ${q3A} · x ＝ ${q3B}` : `Λύσε την εξίσωση: ${q3A} · x ＝ ${q3B}`,
      correct: q3Correct,
      correctDisplay: <span className="font-mono">{q3Correct}</span>,
      explain: `x ＝ ${q3B} : ${q3A} ＝ ${q3Correct}.`,
    },
    {
      id: 'q4',
      type: 'mcq',
      title: isEn ? 'Correct Solution Step' : 'Σωστό Βήμα Επίλυσης',
      prompt: isEn
        ? `What is the correct step to solve ${q4A} · x ＝ ${q4B}?`
        : `Ποιο είναι το σωστό βήμα για να λύσουμε την εξίσωση ${q4A} · x ＝ ${q4B};`,
      options: q4Options,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">{q4CorrectStep}</span>,
      explain: isEn
        ? `To isolate factor x: ${q4CorrectStep}.`
        : `Για να βρούμε τον άγνωστο παράγοντα x, διαιρούμε το γινόμενο με τον γνωστό παράγοντα: ${q4CorrectStep}.`,
    },
    {
      id: 'q5',
      type: 'tf',
      title: isEn ? 'Unknown Factor Rule' : 'Κανόνας Παράγοντα Γινομένου',
      text: q5Text,
      correct: q5IsTrue,
      correctDisplay: <span>{q5IsTrue ? trueLabel : falseLabel}</span>,
      explain: q5IsTrue
        ? isEn
          ? `Inverse of multiplication is division: x ＝ ${q5B} : ${q5A} ＝ ${q5X}.`
          : `Η αντίστροφη πράξη του πολλαπλασιασμού είναι η διαίρεση: x ＝ ${q5B} : ${q5A} ＝ ${q5X}.`
        : isEn
        ? `To isolate unknown factor x, we divide (${q5B} : ${q5A} ＝ ${q5X}), not multiply.`
        : `Για να βρούμε τον άγνωστο παράγοντα x κάνουμε διαίρεση (${q5B} : ${q5A} ＝ ${q5X}), όχι πολλαπλασιασμό.`,
    },
    {
      id: 'q6',
      type: 'tf',
      title: isEn ? 'Position of Unknown' : 'Θέση του Αγνώστου',
      text: q6Text,
      correct: q6IsTrue,
      correctDisplay: <span>{q6IsTrue ? trueLabel : falseLabel}</span>,
      explain: q6IsTrue
        ? isEn
          ? `Both give x ＝ ${q6B} : ${q6A} ＝ ${q6X}.`
          : `Και στις δύο περιπτώσεις προκύπτει x ＝ ${q6B} : ${q6A} ＝ ${q6X}.`
        : isEn
        ? `In x · ${q6A} ＝ ${q6B}, x is still found by division: x ＝ ${q6B} : ${q6A} ＝ ${q6X}.`
        : `Και στην εξίσωση x · ${q6A} ＝ ${q6B} βρίσκουμε το x με διαίρεση: x ＝ ${q6B} : ${q6A} ＝ ${q6X}.`,
    },
    {
      id: 'q7',
      type: 'input',
      inputType: 'number',
      title: isEn ? 'Fractions Equation' : 'Εξίσωση με Κλάσματα',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1.5">
          <span>{isEn ? 'Solve fraction equation:' : 'Λύσε την εξίσωση με τα κλάσματα:'}</span>
          <Fraction num={q7NumA} den={q7Den} size="sm" />
          <span>· x ＝</span>
          <Fraction num={q7NumB} den={q7Den} size="sm" />
          <span>:</span>
        </span>
      ),
      correct: String(q7X),
      correctDisplay: <span className="font-mono">{q7X}</span>,
      explain: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>x ＝</span>
          <Fraction num={q7NumB} den={q7Den} size="sm" />
          <span>:</span>
          <Fraction num={q7NumA} den={q7Den} size="sm" />
          <span>＝</span>
          <Fraction num={q7NumB} den={q7Den} size="sm" />
          <span>·</span>
          <Fraction num={q7Den} den={q7NumA} size="sm" />
          <span>{`＝ ${q7NumB} : ${q7NumA} ＝ ${q7X}${g7 > 1 ? '' : ''}.`}</span>
        </span>
      ),
    },
    {
      id: 'q8',
      type: 'mcq',
      title: isEn ? 'Equation Verification' : 'Επαλήθευση Εξίσωσης',
      prompt: isEn
        ? `In ${q8A} · x ＝ ${q8B}, which value of x verifies equality?`
        : `Στην εξίσωση ${q8A} · x ＝ ${q8B}, ποια τιμή του x επαληθεύει την ισότητα;`,
      options: q8Options,
      correctId: 'ok',
      correctDisplay: <span className="font-mono">{q8X}</span>,
      explain: `${q8A} · ${q8X} ＝ ${q8B}.`,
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

export default function GnostosEpiAgnostosExercisesPage() {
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
          href="/st-dimotikou/36-gnostos-epi-agnostos"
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