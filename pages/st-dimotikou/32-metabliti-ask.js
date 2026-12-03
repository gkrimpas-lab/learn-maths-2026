import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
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

function extractPlainText(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractPlainText).join(' ');
  if (React.isValidElement(node)) {
    return extractPlainText(node.props?.children);
  }
  return '';
}

function ensureFourUniqueOptions(correctOption, distractors) {
  const out = [correctOption];
  const seen = new Set([extractPlainText(correctOption.label).trim()]);
  for (const item of distractors) {
    const key = extractPlainText(item.label).trim();
    if (key && !seen.has(key)) {
      seen.add(key);
      out.push(item);
    }
    if (out.length === 4) break;
  }
  let idx = 1;
  while (out.length < 4) {
    const fallback = String(idx * 5 + 3);
    if (!seen.has(fallback)) {
      seen.add(fallback);
      out.push({ id: `fb_${idx}`, label: <span className="font-mono">{fallback}</span> });
    }
    idx += 1;
  }
  return out.sort(() => Math.random() - 0.5);
}

// Αφαίρεση τόνων για κεφαλαία (εξαιρείται το ΣΤ')
function toCleanUppercase(str) {
  if (!str) return '';
  const cleaned = String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
  return cleaned.replace(/\bΣΤ\b/g, "ΣΤ'");
}

function Frac({ num, den, small = false, className = '' }) {
  return (
    <span
      className={`inline-grid grid-rows-[1fr_auto_1fr] items-center justify-items-center whitespace-nowrap align-middle font-mono ${
        small ? 'text-[0.8em] mx-0.5' : 'text-[0.86em] mx-1'
      } leading-none shrink-0 max-w-full ${className}`}
    >
      <span className="px-1 pb-0.5 whitespace-nowrap font-semibold">{num}</span>
      <span className="w-full border-t border-current leading-none" />
      <span className="px-1 pt-0.5 whitespace-nowrap font-semibold">{den}</span>
    </span>
  );
}

function sanitizeNumericInput(val = '') {
  let cleaned = String(val).trim().replace(',', '.').replace(/[^0-9.\-]/g, '');
  if (cleaned.indexOf('-') > 0) {
    cleaned = cleaned.replace(/-/g, '');
  }
  const parts = cleaned.split('.');
  if (parts.length > 2) {
    cleaned = `${parts[0]}.${parts.slice(1).join('')}`;
  }
  return cleaned.slice(0, 12);
}

function parseNumericAnswer(val) {
  const cleaned = sanitizeNumericInput(val);
  if (!cleaned || cleaned === '-' || cleaned === '.') return NaN;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : NaN;
}

const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Η Έννοια της Μεταβλητής - ΣΤ' Δημοτικού | LearnMaths.gr",
    metaDesc:
      "Διαδραστικές ασκήσεις με 10 δυναμικά θέματα (12 παραλλαγές το καθένα) και αυτόματη βαθμολόγηση στην έννοια της μεταβλητής και τις αλγεβρικές παραστάσεις για τη ΣΤ' Δημοτικού.",
    chapterBadge: "ΚΕΦΑΛΑΙΟ 32 • ΣΤ' ΔΗΜΟΤΙΚΟΥ • ΕΞΑΣΚΗΣΗ",
    backText: "ΣΤ' Δημοτικού",
    theoryBtn: "Θεωρία",
    heroTitle: "Διαδραστικές Ασκήσεις: Η Έννοια της Μεταβλητής",
    heroDesc:
      "Λύσε τα 10 δυναμικά θέματα για να εξασκηθείς στον υπολογισμό αριθμητικής τιμής, στη μετάφραση λεκτικών εκφράσεων σε παραστάσεις με x και στα αλγεβρικά προβλήματα.",
    newBtn: "Νέες Ασκήσεις",
    exercisePrefix: "Άσκηση",
    inputPlaceholder: "Γράψε το αποτέλεσμα...",
    trueBtn: "Σωστό",
    falseBtn: "Λάθος",
    colItem: "Στοιχείο",
    colFormula: "Ανάλυση / Τύπος",
    colVal: "Τιμή",
    correctAnswerPrefix: "Σωστή απάντηση:",
    wrongAnswerPrefix: "Χρειάζεται προσοχή. Σωστή απάντηση:",
    solHeading: "Αναλυτική Λύση",
    checkBtn: "Έλεγχος Απαντήσεων",
    scoreLabel: "Σκορ",
    answeredLabel: "Απαντήθηκαν",
    pctLabel: "Ποσοστό",
    footerHint: "Απάντησε και στις 10 ερωτήσεις και πάτησε «Έλεγχος Απαντήσεων»!",
  },
  en: {
    pageTitle: "Exercises: Concept of a Variable - 6th Grade | LearnMaths.gr",
    metaDesc:
      "Interactive exercises with 10 dynamic items (12 variants each) and automatic grading on variables and algebraic expressions for 6th Grade.",
    chapterBadge: "CHAPTER 32 • 6TH GRADE • PRACTICE",
    backText: "6th Grade",
    theoryBtn: "Theory",
    heroTitle: "Interactive Exercises: Concept of a Variable",
    heroDesc:
      "Solve all 10 dynamic items to practice evaluating expressions, translating word phrases into expressions with x, and solving word problems.",
    newBtn: "New Exercises",
    exercisePrefix: "Exercise",
    inputPlaceholder: "Type the answer...",
    trueBtn: "True",
    falseBtn: "False",
    colItem: "Item",
    colFormula: "Step / Formula",
    colVal: "Value",
    correctAnswerPrefix: "Correct answer:",
    wrongAnswerPrefix: "Needs review. Correct answer:",
    solHeading: "Step-by-Step Solution",
    checkBtn: "Check Answers",
    scoreLabel: "Score",
    answeredLabel: "Answered",
    pctLabel: "Percentage",
    footerHint: "Answer all 10 questions and press 'Check Answers'!",
  },
};

// ---------------------------------------------------------
// ΔΕΞΑΜΕΝΕΣ ΔΥΝΑΜΙΚΩΝ ΠΡΟΒΛΗΜΑΤΩΝ (Q9 & Q10 — 12 ΠΑΡΑΛΛΑΓΕΣ ΤΟ ΚΑΘΕΝΑ)
// ---------------------------------------------------------

function buildStandardProblem(isEn) {
  const scenario = randInt(1, 12);
  const x = randInt(3, 9);
  const coeff = randInt(2, 6);
  const base = randInt(3, 15);
  const moveCost = coeff * x;
  const total = moveCost + base;

  const titles = {
    1: isEn ? 'Taxi Fare' : 'Χρέωση Ταξί',
    2: isEn ? 'Cinema & Popcorn' : 'Εισιτήριο Κινηματογράφου & Ποπ Κορν',
    3: isEn ? 'Gym Membership' : 'Συνδρομή Γυμναστηρίου',
    4: isEn ? 'Pottery Studio' : 'Εργαστήριο Κεραμικής',
    5: isEn ? 'Go-Kart Track' : 'Πίστα Καρτ',
    6: isEn ? 'Courier Parcel' : 'Αποστολή Δέματος Courier',
    7: isEn ? 'Kayak Rental' : 'Ενοικίαση Καγιάκ',
    8: isEn ? 'Art Workshop' : 'Εργαστήριο Ζωγραφικής',
    9: isEn ? 'Skate Park Pass' : 'Πάσο Skate Park',
    10: isEn ? 'Library Printing' : 'Εκτυπώσεις Βιβλιοθήκης',
    11: isEn ? 'Boat Tour' : 'Βαρκάδα',
    12: isEn ? 'Music Practice Room' : 'Αίθουσα Μουσικής Προπόνησης',
  };

  const unitLabels = {
    1: isEn ? 'km' : 'χλμ.',
    2: isEn ? 'boxes' : 'κουτιά',
    3: isEn ? 'classes' : 'μαθήματα',
    4: isEn ? 'hours' : 'ώρες',
    5: isEn ? 'laps' : 'γύροι',
    6: isEn ? 'kg' : 'κιλά',
    7: isEn ? 'hours' : 'ώρες',
    8: isEn ? 'sessions' : 'συναντήσεις',
    9: isEn ? 'visits' : 'επισκέψεις',
    10: isEn ? 'pages' : 'σελίδες',
    11: isEn ? 'hours' : 'ώρες',
    12: isEn ? 'hours' : 'ώρες',
  };

  const prompts = {
    1: isEn
      ? `A taxi charges a fixed base fare of ${base} € plus ${coeff} € per kilometer (x). Total cost is ${coeff}x ＋ ${base}. How much is a ${x} km ride?`
      : `Σε ένα ταξί η πάγια χρέωση εκκίνησης είναι ${base} € και για κάθε χιλιόμετρο (x) η χρέωση είναι ${coeff} €. Η συνολική χρέωση δίνεται από την παράσταση ${coeff}x ＋ ${base}. Πόσα ευρώ θα πληρώσουμε για διαδρομή ${x} χιλιομέτρων;`,
    2: isEn
      ? `A cinema ticket costs ${base} € and each popcorn box (x) costs ${coeff} €. Total cost is ${coeff}x ＋ ${base}. How much does a viewer pay for ${x} popcorn boxes?`
      : `Σε έναν κινηματογράφο το εισιτήριο εισόδου κοστίζει ${base} € και κάθε κουτί ποπ κορν (x) κοστίζει ${coeff} €. Το συνολικό κόστος εκφράζεται ως ${coeff}x ＋ ${base}. Πόσο θα πληρώσει ένας θεατής αν αγοράσει ${x} κουτιά ποπ κορν;`,
    3: isEn
      ? `A gym plan has a ${base} € base fee plus ${coeff} € per special class (x). Monthly cost is ${coeff}x ＋ ${base}. How much does a member pay for ${x} classes?`
      : `Μια συνδρομή στο γυμναστήριο έχει πάγιο ${base} € και ${coeff} € για κάθε ειδικό μάθημα (x). Το κόστος δίνεται από την παράσταση ${coeff}x ＋ ${base}. Πόσα ευρώ θα πληρώσει ένα μέλος για ${x} μαθήματα;`,
    4: isEn
      ? `A pottery studio charges a ${base} € registration fee plus ${coeff} € per wheel hour (x). Total cost is ${coeff}x ＋ ${base}. How much is ${x} hours of use?`
      : `Σε ένα εργαστήριο κεραμικής η εγγραφή κοστίζει ${base} € και κάθε ώρα χρήσης τροχού (x) κοστίζει ${coeff} €. Η συνολική χρέωση είναι ${coeff}x ＋ ${base}. Πόσα ευρώ θα πληρώσουμε για ${x} ώρες χρήσης;`,
    5: isEn
      ? `A go-kart track charges ${base} € entry plus ${coeff} € per lap (x). Total cost is ${coeff}x ＋ ${base}. How much does ${x} laps cost?`
      : `Σε μια πίστα καρτ η είσοδος κοστίζει ${base} € και κάθε γύρος (x) χρεώνεται με ${coeff} €. Η συνολική δαπάνη εκφράζεται ως ${coeff}x ＋ ${base}. Πόσο θα κοστίσει αν ένας οδηγός κάνει ${x} γύρους;`,
    6: isEn
      ? `A courier charges ${base} € base shipping plus ${coeff} € per kg (x). Total cost is ${coeff}x ＋ ${base}. How much is a ${x} kg parcel?`
      : `Μια εταιρεία courier χρεώνει πάγια αποστολή ${base} € και επιπλέον ${coeff} € για κάθε κιλό βάρους του δέματος (x). Η συνολική χρέωση είναι ${coeff}x ＋ ${base}. Πόσο θα κοστίσει η αποστολή ενός δέματος βάρους ${x} κιλών;`,
    7: isEn
      ? `Kayak rental costs ${base} € equipment fee plus ${coeff} € per hour (x). Total cost is ${coeff}x ＋ ${base}. How much for ${x} hours?`
      : `Η ενοικίαση καγιάκ έχει πάγιο εξοπλισμού ${base} € και ${coeff} € ανά ώρα (x). Το συνολικό κόστος δίνεται από ${coeff}x ＋ ${base}. Πόσο κοστίζει για ${x} ώρες;`,
    8: isEn
      ? `An art workshop charges ${base} € for materials plus ${coeff} € per session (x). Total cost is ${coeff}x ＋ ${base}. How much for ${x} sessions?`
      : `Ένα εργαστήριο ζωγραφικής χρεώνει ${base} € για υλικά και ${coeff} € ανά συνάντηση (x). Το συνολικό κόστος είναι ${coeff}x ＋ ${base}. Πόσα ευρώ θα πληρώσουμε για ${x} συναντήσεις;`,
    9: isEn
      ? `A skate park card costs ${base} € plus ${coeff} € per visit (x). Total cost is ${coeff}x ＋ ${base}. How much for ${x} visits?`
      : `Μια κάρτα skate park κοστίζει ${base} € και ${coeff} € ανά επίσκεψη (x). Το συνολικό κόστος είναι ${coeff}x ＋ ${base}. Πόσα ευρώ θα κοστίσουν ${x} επισκέψεις;`,
    10: isEn
      ? `Printing setup costs ${base} € plus ${coeff} € per printed page set (x). Total cost is ${coeff}x ＋ ${base}. How much for x ＝ ${x}?`
      : `Η προετοιμασία εκτύπωσης κοστίζει ${base} € και κάθε μονάδα εκτύπωσης (x) κοστίζει ${coeff} €. Το κόστος είναι ${coeff}x ＋ ${base}. Πόσο κοστίζει για x ＝ ${x};`,
    11: isEn
      ? `A boat tour charges ${base} € boarding plus ${coeff} € per hour (x). Total cost is ${coeff}x ＋ ${base}. How much for ${x} hours?`
      : `Μια βαρκάδα χρεώνει ${base} € επιβίβαση και ${coeff} € ανά ώρα (x). Το συνολικό ποσό είναι ${coeff}x ＋ ${base}. Πόσα ευρώ θα κοστίσει για ${x} ώρες;`,
    12: isEn
      ? `A music practice room charges ${base} € booking fee plus ${coeff} € per hour (x). Total cost is ${coeff}x ＋ ${base}. How much for ${x} hours?`
      : `Μια αίθουσα μουσικής χρεώνει ${base} € κράτηση και ${coeff} € ανά ώρα (x). Το κόστος είναι ${coeff}x ＋ ${base}. Πόσα ευρώ θα κοστίσει για ${x} ώρες;`,
  };

  const correctOpt = { id: 'ok', label: <span className="font-mono">{total} €</span> };
  const distractors = [
    { id: 'd1', label: <span className="font-mono">{total + coeff} €</span> },
    { id: 'd2', label: <span className="font-mono">{moveCost} €</span> },
    { id: 'd3', label: <span className="font-mono">{Math.max(1, total - 2)} €</span> },
  ];

  return {
    title: titles[scenario],
    prompt: prompts[scenario],
    options: ensureFourUniqueOptions(correctOpt, distractors),
    correctId: 'ok',
    correctDisplay: correctOpt.label,
    tableData: [
      { item: isEn ? 'Variable x' : 'Μεταβλητή x', formula: `${x} ${unitLabels[scenario]}`, val: `${x}` },
      { item: isEn ? 'Variable term' : 'Μεταβλητός όρος', formula: `${coeff} · ${x} €`, val: `${moveCost} €` },
      { item: isEn ? 'Fixed amount' : 'Σταθερό ποσό', formula: `${base} €`, val: `${base} €` },
      { item: isEn ? 'Total' : 'Σύνολο', formula: `${moveCost} ＋ ${base} €`, val: `${total} €` },
    ],
    explain: isEn
      ? `Substitute x ＝ ${x}: ${coeff} · ${x} ＋ ${base} ＝ ${moveCost} ＋ ${base} ＝ ${total} €.`
      : `Αντικαθιστούμε το x με το ${x} στην παράσταση: ${coeff} · ${x} ＋ ${base} ＝ ${moveCost} ＋ ${base} ＝ ${total} €.`,
  };
}

function buildHardProblem(isEn) {
  const variant = randInt(1, 12);
  const mode = ((variant - 1) % 6) + 1;

  if (mode === 1) {
    const x = randInt(3, 8);
    const len = 2 * x + 3;
    const wid = x;
    const perim = 2 * (len + wid);
    const unitLen = isEn ? 'cm' : 'εκ.';
    const correctOpt = { id: 'ok', label: <span className="font-mono">{perim} {unitLen}</span> };
    const distractors = [
      { id: 'd1', label: <span className="font-mono">{perim - 4} {unitLen}</span> },
      { id: 'd2', label: <span className="font-mono">{perim + 4} {unitLen}</span> },
      { id: 'd3', label: <span className="font-mono">{len * wid} {unitLen}</span> },
    ];
    return {
      title: isEn ? 'Rectangle Perimeter with Variable' : 'Περίμετρος Ορθογωνίου με Μεταβλητή',
      prompt: isEn
        ? `A rectangle has length (2x ＋ 3) cm and width x cm. What is its perimeter when x ＝ ${x}?`
        : `Ένα ορθογώνιο έχει μήκος (2x ＋ 3) εκ. και πλάτος x εκ. Πόσα εκατοστά είναι η περίμετρος του ορθογωνίου όταν x ＝ ${x};`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      tableData: [
        { item: isEn ? 'Width (x)' : 'Πλάτος (x)', formula: `x ＝ ${x}`, val: `${wid} ${unitLen}` },
        { item: isEn ? 'Length' : 'Μήκος', formula: `2 · ${x} ＋ 3`, val: `${len} ${unitLen}` },
        { item: isEn ? 'Perimeter' : 'Περίμετρος', formula: `2 · (${len} ＋ ${wid})`, val: `${perim} ${unitLen}` },
      ],
      explain: isEn
        ? `For x ＝ ${x}, width is ${wid} cm and length is 2 · ${x} ＋ 3 ＝ ${len} cm. Perimeter is 2 · (${len} ＋ ${wid}) ＝ ${perim} cm.`
        : `Για x ＝ ${x}, το πλάτος είναι ${wid} εκ. και το μήκος 2 · ${x} ＋ 3 ＝ ${len} εκ. Η περίμετρος είναι 2 · (${len} ＋ ${wid}) ＝ ${perim} εκ.`,
    };
  }

  if (mode === 2) {
    const x = randInt(9, 16);
    const age = 3 * x - 2;
    const unitAge = isEn ? 'yrs' : 'έτη';
    const correctOpt = { id: 'ok', label: <span className="font-mono">{age} {unitAge}</span> };
    const distractors = [
      { id: 'd1', label: <span className="font-mono">{age + 2} {unitAge}</span> },
      { id: 'd2', label: <span className="font-mono">{age - 2} {unitAge}</span> },
      { id: 'd3', label: <span className="font-mono">{3 * x} {unitAge}</span> },
    ];
    return {
      title: isEn ? 'Age Expression' : 'Σύνθετη Έκφραση Ηλικιών',
      prompt: isEn
        ? `A father's age is given by 3x － 2, where x is his daughter's age. If the daughter is ${x} years old, how old is the father?`
        : `Η ηλικία ενός πατέρα δίνεται από την παράσταση 3x － 2, όπου x είναι η ηλικία της κόρης του. Αν η κόρη είναι ${x} ετών, πόσων ετών είναι ο πατέρας;`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      tableData: [
        { item: isEn ? 'Daughter age (x)' : 'Ηλικία κόρης (x)', formula: `x ＝ ${x}`, val: `${x}` },
        { item: isEn ? 'Triple age' : 'Τριπλάσιο', formula: `3 · ${x}`, val: `${3 * x}` },
        { item: isEn ? 'Father age' : 'Ηλικία πατέρα', formula: `3 · ${x} － 2`, val: `${age}` },
      ],
      explain: isEn
        ? `Substitute x ＝ ${x}: 3 · ${x} － 2 ＝ ${3 * x} － 2 ＝ ${age}.`
        : `Αντικαθιστούμε x ＝ ${x}: 3 · ${x} － 2 ＝ ${3 * x} － 2 ＝ ${age}.`,
    };
  }

  if (mode === 3) {
    const x = randInt(3, 10);
    const top = 3 * x + 6;
    const res = top / 3;
    const correctOpt = { id: 'ok', label: <span className="font-mono">{res}</span> };
    const distractors = [
      { id: 'd1', label: <span className="font-mono">{res + 2}</span> },
      { id: 'd2', label: <span className="font-mono">{res - 1}</span> },
      { id: 'd3', label: <span className="font-mono">{top}</span> },
    ];
    return {
      title: isEn ? 'Fraction Expression' : 'Παράσταση με Κλάσμα',
      prompt: (
        <span className="inline-flex flex-wrap items-center gap-1">
          <span>{isEn ? 'Evaluate the expression' : 'Υπολόγισε την αριθμητική τιμή της παράστασης'}</span>
          <Frac num="3x ＋ 6" den="3" small />
          <span>{isEn ? `when x ＝ ${x}:` : `όταν x ＝ ${x}:`}</span>
        </span>
      ),
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      tableData: [
        { item: isEn ? 'Numerator' : 'Αριθμητής', formula: `3 · ${x} ＋ 6`, val: `${top}` },
        { item: isEn ? 'Division by 3' : 'Διαίρεση με το 3', formula: `${top} : 3`, val: `${res}` },
      ],
      explain: isEn
        ? `First compute 3 · ${x} ＋ 6 ＝ ${top}, then divide by 3: ${top} : 3 ＝ ${res}.`
        : `Πρώτα υπολογίζουμε 3 · ${x} ＋ 6 ＝ ${top} και έπειτα διαιρούμε με το 3: ${top} : 3 ＝ ${res}.`,
    };
  }

  if (mode === 4) {
    const x = randInt(4, 12);
    const target = 4 * x - 5;
    const correctOpt = { id: 'ok', label: <span className="font-mono">x ＝ {x}</span> };
    const distractors = [
      { id: 'd1', label: <span className="font-mono">x ＝ {x - 1}</span> },
      { id: 'd2', label: <span className="font-mono">x ＝ {x + 1}</span> },
      { id: 'd3', label: <span className="font-mono">x ＝ {x + 2}</span> },
    ];
    return {
      title: isEn ? 'Finding Variable Value' : 'Εύρεση Μεταβλητής',
      prompt: isEn
        ? `For what value of x does the expression 4x － 5 equal ${target}?`
        : `Για ποια τιμή της μεταβλητής x η παράσταση 4x － 5 γίνεται ίση με ${target};`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      tableData: [
        { item: isEn ? 'Equation' : 'Ισότητα', formula: `4x － 5 ＝ ${target}`, val: `4x ＝ ${4 * x}` },
        { item: isEn ? 'Value of x' : 'Τιμή x', formula: `${4 * x} : 4`, val: `${x}` },
      ],
      explain: isEn
        ? `4x － 5 ＝ ${target} ⇔ 4x ＝ ${4 * x} ⇔ x ＝ ${x}.`
        : `4x － 5 ＝ ${target} ⇔ 4x ＝ ${4 * x} ⇔ x ＝ ${x}.`,
    };
  }

  if (mode === 5) {
    const x = randInt(2, 7);
    const y = randInt(2, 6);
    const res = 3 * x + 2 * y;
    const correctOpt = { id: 'ok', label: <span className="font-mono">{res} €</span> };
    const distractors = [
      { id: 'd1', label: <span className="font-mono">{res - 2} €</span> },
      { id: 'd2', label: <span className="font-mono">{res + 3} €</span> },
      { id: 'd3', label: <span className="font-mono">{res + 5} €</span> },
    ];
    return {
      title: isEn ? 'Two-Variable Shopping Cost' : 'Σύνθετο Κόστος με 2 Μεταβλητές',
      prompt: isEn
        ? `A student buys 3 notebooks costing x € each and 2 pens costing y € each (total cost: 3x ＋ 2y). If x ＝ ${x} € and y ＝ ${y} €, how much is the total cost?`
        : `Ένας μαθητής αγόρασε 3 τετράδια αξίας x € το καθένα και 2 στυλό αξίας y € το καθένα (συνολικό κόστος: 3x ＋ 2y). Αν x ＝ ${x} € και y ＝ ${y} €, πόσα ευρώ πλήρωσε συνολικά;`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      tableData: [
        { item: isEn ? 'Notebooks (3x)' : 'Τετράδια (3x)', formula: `3 · ${x} €`, val: `${3 * x} €` },
        { item: isEn ? 'Pens (2y)' : 'Στυλό (2y)', formula: `2 · ${y} €`, val: `${2 * y} €` },
        { item: isEn ? 'Total' : 'Σύνολο', formula: `${3 * x} ＋ ${2 * y} €`, val: `${res} €` },
      ],
      explain: isEn
        ? `Substitute x ＝ ${x} and y ＝ ${y}: 3 · ${x} ＋ 2 · ${y} ＝ ${3 * x} ＋ ${2 * y} ＝ ${res} €.`
        : `Αντικαθιστούμε x ＝ ${x} και y ＝ ${y}: 3 · ${x} ＋ 2 · ${y} ＝ ${3 * x} ＋ ${2 * y} ＝ ${res} €.`,
    };
  }

  const x = randInt(3, 10);
  const inside = x + 5;
  const res = 2 * inside;
  const correctOpt = { id: 'ok', label: <span className="font-mono">{res}</span> };
  const distractors = [
    { id: 'd1', label: <span className="font-mono">{res + 2}</span> },
    { id: 'd2', label: <span className="font-mono">{res - 2}</span> },
    { id: 'd3', label: <span className="font-mono">{res + 5}</span> },
  ];
  return {
    title: isEn ? 'Parentheses Expression' : 'Παράσταση με Παρενθέσεις',
    prompt: isEn
      ? `Calculate the value of 2 · (x ＋ 5) when x ＝ ${x}:`
      : `Υπολόγισε την αριθμητική τιμή της παράστασης 2 · (x ＋ 5) όταν x ＝ ${x}:`,
    options: ensureFourUniqueOptions(correctOpt, distractors),
    correctId: 'ok',
    correctDisplay: correctOpt.label,
    tableData: [
      { item: isEn ? 'Parentheses' : 'Παρενθέσεις', formula: `${x} ＋ 5`, val: `${inside}` },
      { item: isEn ? 'Multiply by 2' : 'Πολλαπλασιασμός επί 2', formula: `2 · ${inside}`, val: `${res}` },
    ],
    explain: isEn
      ? `First compute ${x} ＋ 5 ＝ ${inside}, then multiply by 2: 2 · ${inside} ＝ ${res}.`
      : `Πρώτα εκτελούμε την πράξη μέσα στην παρένθεση: ${x} ＋ 5 ＝ ${inside}. Στη συνέχεια πολλαπλασιάζουμε επί 2: 2 · ${inside} ＝ ${res}.`,
  };
}

// ---------------------------------------------------------
// ΔΗΜΙΟΥΡΓΙΑ 10 ΔΥΝΑΜΙΚΩΝ ΕΡΩΤΗΣΕΩΝ (12 ΠΑΡΑΛΛΑΓΕΣ Η ΚΑΘΕΜΙΑ)
// ---------------------------------------------------------

function generateQuestions(locale) {
  const isEn = locale === 'en';

  // Q1: Input (12 παραλλαγές) - Υπολογισμός Αριθμητικής Τιμής (ax + b)
  const q1A = randInt(2, 6);
  const q1B = randInt(2, 10);
  const q1X = randInt(2, 8);
  const q1Res = q1A * q1X + q1B;

  // Q2: Input (12 παραλλαγές) - Υπολογισμός Αριθμητικής Τιμής με αφαίρεση (ax - b)
  const q2A = randInt(3, 7);
  const q2X = randInt(4, 8);
  const q2B = randInt(2, Math.max(3, q2A * q2X - 4));
  const q2Res = q2A * q2X - q2B;

  // Q3: MCQ (12 παραλλαγές) - Μετάφραση λεκτικής φράσης σε μαθηματική έκφραση με x (με <Frac>)
  const q3Pool = [
    {
      phrase: isEn ? 'Triple a number increased by 5' : 'Το τριπλάσιο ενός αριθμού αυξημένο κατά 5',
      okLabel: <span className="font-mono">3x ＋ 5</span>,
      wrongs: [
        <span className="inline-flex items-center gap-1 font-mono"><Frac num="x" den="3" small /><span>＋ 5</span></span>,
        <span className="font-mono">3 · (x － 5)</span>,
        <span className="font-mono">3x － 5</span>,
      ],
      explain: isEn
        ? 'Triple a number is 3x and increased by 5 gives 3x ＋ 5.'
        : 'Το τριπλάσιο ενός αριθμού είναι 3x και αυξημένο κατά 5 δίνει 3x ＋ 5.',
    },
    {
      phrase: isEn ? 'Twice a number decreased by 4' : 'Το διπλάσιο ενός αριθμού ελαττωμένο κατά 4',
      okLabel: <span className="font-mono">2x － 4</span>,
      wrongs: [
        <span className="font-mono">2x ＋ 4</span>,
        <span className="inline-flex items-center gap-1 font-mono"><Frac num="x" den="2" small /><span>－ 4</span></span>,
        <span className="font-mono">2 · (x ＋ 4)</span>,
      ],
      explain: isEn
        ? 'Twice a number is 2x and decreased by 4 gives 2x － 4.'
        : 'Το διπλάσιο ενός αριθμού είναι 2x και ελαττωμένο κατά 4 δίνει 2x － 4.',
    },
    {
      phrase: isEn ? 'Half a number increased by 7' : 'Το μισό ενός αριθμού αυξημένο κατά 7',
      okLabel: <span className="inline-flex items-center gap-1 font-mono"><Frac num="x" den="2" small /><span>＋ 7</span></span>,
      wrongs: [
        <span className="font-mono">2x ＋ 7</span>,
        <span className="inline-flex items-center gap-1 font-mono"><Frac num="x" den="7" small /><span>＋ 2</span></span>,
        <span className="font-mono">2 · (x － 7)</span>,
      ],
      explain: isEn
        ? 'Half a number is the fraction with x in the numerator and 2 in the denominator, plus 7.'
        : 'Το μισό ενός αριθμού είναι το κλάσμα με αριθμητή x και παρονομαστή 2, αυξημένο κατά 7.',
    },
    {
      phrase: isEn ? 'Four times a number increased by 2' : 'Το τετραπλάσιο ενός αριθμού αυξημένο κατά 2',
      okLabel: <span className="font-mono">4x ＋ 2</span>,
      wrongs: [
        <span className="font-mono">4x － 2</span>,
        <span className="inline-flex items-center gap-1 font-mono"><Frac num="x" den="4" small /><span>＋ 2</span></span>,
        <span className="font-mono">4 · (x ＋ 2)</span>,
      ],
      explain: isEn
        ? 'Four times a number is 4x and increased by 2 gives 4x ＋ 2.'
        : 'Το τετραπλάσιο ενός αριθμού είναι 4x και αυξημένο κατά 2 δίνει 4x ＋ 2.',
    },
    {
      phrase: isEn ? 'Five times a number decreased by 3' : 'Το πενταπλάσιο ενός αριθμού ελαττωμένο κατά 3',
      okLabel: <span className="font-mono">5x － 3</span>,
      wrongs: [
        <span className="font-mono">5x ＋ 3</span>,
        <span className="inline-flex items-center gap-1 font-mono"><Frac num="x" den="5" small /><span>－ 3</span></span>,
        <span className="font-mono">5 · (x ＋ 3)</span>,
      ],
      explain: isEn
        ? 'Five times a number is 5x and decreased by 3 gives 5x － 3.'
        : 'Το πενταπλάσιο ενός αριθμού είναι 5x και ελαττωμένο κατά 3 δίνει 5x － 3.',
    },
    {
      phrase: isEn ? 'A third of a number increased by 6' : 'Το ένα τρίτο ενός αριθμού αυξημένο κατά 6',
      okLabel: <span className="inline-flex items-center gap-1 font-mono"><Frac num="x" den="3" small /><span>＋ 6</span></span>,
      wrongs: [
        <span className="font-mono">3x ＋ 6</span>,
        <span className="inline-flex items-center gap-1 font-mono"><Frac num="x" den="6" small /><span>＋ 3</span></span>,
        <span className="font-mono">3x － 6</span>,
      ],
      explain: isEn
        ? 'A third of x is the fraction over 3, increased by 6.'
        : 'Το ένα τρίτο του x είναι το κλάσμα με παρονομαστή 3, αυξημένο κατά 6.',
    },
  ];
  const q3Item = q3Pool[randInt(0, q3Pool.length - 1)];
  const q3Options = ensureFourUniqueOptions(
    { id: 'ok', label: q3Item.okLabel },
    q3Item.wrongs.map((w, i) => ({ id: `w${i}`, label: w }))
  );

  // Q4: MCQ (12 παραλλαγές) - Εύρεση της τιμής του x ώστε η παράσταση να έχει συγκεκριμένο αποτέλεσμα
  const q4A = randInt(2, 5);
  const q4B = randInt(1, 7);
  const q4X = randInt(2, 7);
  const q4Target = q4A * q4X + q4B;
  const q4CorrectOpt = { id: 'ok', label: <span className="font-mono">{q4X}</span> };
  const q4Distractors = [
    { id: 'd1', label: <span className="font-mono">{q4X + 1}</span> },
    { id: 'd2', label: <span className="font-mono">{Math.max(1, q4X - 1)}</span> },
    { id: 'd3', label: <span className="font-mono">{q4X + 2}</span> },
  ];
  const q4Options = ensureFourUniqueOptions(q4CorrectOpt, q4Distractors);

  // Q5: True/False (12 παραλλαγές) - Παράλειψη συμβόλου πολλαπλασιασμού
  const q5Coeff = randInt(2, 9);
  const q5IsTrue = Math.random() > 0.5;
  const q5Text = q5IsTrue
    ? isEn
      ? `In algebra, the expression ${q5Coeff}x means ${q5Coeff} · x (${q5Coeff} times x).`
      : `Στην άλγεβρα, η παράσταση ${q5Coeff}x σημαίνει ${q5Coeff} · x (${q5Coeff} φορές το x).`
    : isEn
    ? `In algebra, the expression ${q5Coeff}x means ${q5Coeff} ＋ x.`
    : `Στην άλγεβρα, η παράσταση ${q5Coeff}x σημαίνει ${q5Coeff} ＋ x.`;

  // Q6: True/False (12 παραλλαγές) - Ορισμός μεταβλητής
  const q6IsTrue = Math.random() > 0.5;
  const q6Text = q6IsTrue
    ? isEn
      ? 'A variable (such as x) can take different numerical values.'
      : 'Μια μεταβλητή (όπως το x) μπορεί να πάρει διάφορες αριθμητικές τιμές.'
    : isEn
    ? 'A variable (such as x) always has one fixed value and never changes.'
    : 'Μια μεταβλητή (όπως το x) έχει πάντοτε την ίδια ακριβώς σταθερή τιμή και δεν αλλάζει ποτέ.';

  // Q7: Input (12 παραλλαγές) - Παράσταση με δύο μεταβλητές: 2x + 3y
  const q7X = randInt(2, 6);
  const q7Y = randInt(1, 5);
  const q7Res = 2 * q7X + 3 * q7Y;

  // Q8: MCQ (12 παραλλαγές) - Απλό γινόμενο μεταβλητής
  const q8X = randInt(3, 8);
  const q8A = randInt(2, 6);
  const q8Res = q8A * q8X;
  const q8CorrectOpt = { id: 'ok', label: <span className="font-mono">{q8Res}</span> };
  const q8Distractors = [
    { id: 'd1', label: <span className="font-mono">{q8Res + 2}</span> },
    { id: 'd2', label: <span className="font-mono">{Math.max(1, q8Res - 3)}</span> },
    { id: 'd3', label: <span className="font-mono">{q8Res + 5}</span> },
  ];
  const q8Options = ensureFourUniqueOptions(q8CorrectOpt, q8Distractors);

  // Q9 & Q10: Δυναμικά προβλήματα (12 παραλλαγές το καθένα)
  const q9Raw = buildStandardProblem(isEn);
  const q10Raw = buildHardProblem(isEn);

  const trueLabel = isEn ? 'True' : 'Σωστό';
  const falseLabel = isEn ? 'False' : 'Λάθος';

  return [
    {
      id: 'q1',
      type: 'input',
      title: isEn ? 'Evaluating Expression' : 'Υπολογισμός Τιμής',
      prompt: isEn
        ? `Evaluate the expression ${q1A}x ＋ ${q1B} for x ＝ ${q1X}:`
        : `Υπολόγισε την αριθμητική τιμή της παράστασης ${q1A}x ＋ ${q1B} για x ＝ ${q1X}:`,
      correctNumber: q1Res,
      correctDisplay: <span className="font-mono">{q1Res}</span>,
      explain: isEn
        ? `Substitute x ＝ ${q1X}: ${q1A} · ${q1X} ＋ ${q1B} ＝ ${q1A * q1X} ＋ ${q1B} ＝ ${q1Res}.`
        : `Αντικαθιστούμε το x με το ${q1X}: ${q1A} · ${q1X} ＋ ${q1B} ＝ ${q1A * q1X} ＋ ${q1B} ＝ ${q1Res}.`,
    },
    {
      id: 'q2',
      type: 'input',
      title: isEn ? 'Expression with Subtraction' : 'Παράσταση με Αφαίρεση',
      prompt: isEn
        ? `Evaluate the expression ${q2A}x － ${q2B} for x ＝ ${q2X}:`
        : `Υπολόγισε την τιμή της παράστασης ${q2A}x － ${q2B} για x ＝ ${q2X}:`,
      correctNumber: q2Res,
      correctDisplay: <span className="font-mono">{q2Res}</span>,
      explain: isEn
        ? `Substitute x ＝ ${q2X}: ${q2A} · ${q2X} － ${q2B} ＝ ${q2A * q2X} － ${q2B} ＝ ${q2Res}.`
        : `Αντικαθιστούμε το x με το ${q2X}: ${q2A} · ${q2X} － ${q2B} ＝ ${q2A * q2X} － ${q2B} ＝ ${q2Res}.`,
    },
    {
      id: 'q3',
      type: 'mcq',
      title: isEn ? 'Words to Algebraic Expression' : 'Λεκτική σε Αλγεβρική Έκφραση',
      prompt: isEn
        ? `Which algebraic expression represents: "${q3Item.phrase}"?`
        : `Ποια αλγεβρική παράσταση εκφράζει τη φράση: «${q3Item.phrase}»;`,
      options: q3Options,
      correctId: 'ok',
      correctDisplay: q3Item.okLabel,
      explain: q3Item.explain,
    },
    {
      id: 'q4',
      type: 'mcq',
      title: isEn ? 'Finding Variable x' : 'Εύρεση Μεταβλητής',
      prompt: isEn
        ? `For which value of x does ${q4A}x ＋ ${q4B} equal ${q4Target}?`
        : `Για ποια τιμή του x η παράσταση ${q4A}x ＋ ${q4B} ισούται με ${q4Target};`,
      options: q4Options,
      correctId: 'ok',
      correctDisplay: q4CorrectOpt.label,
      explain: isEn
        ? `For x ＝ ${q4X}: ${q4A} · ${q4X} ＋ ${q4B} ＝ ${q4A * q4X} ＋ ${q4B} ＝ ${q4Target}.`
        : `Για x ＝ ${q4X}, έχουμε: ${q4A} · ${q4X} ＋ ${q4B} ＝ ${q4A * q4X} ＋ ${q4B} ＝ ${q4Target}.`,
    },
    {
      id: 'q5',
      type: 'tf',
      title: isEn ? 'Multiplication Notation' : 'Συμβολισμός Πολλαπλασιασμού',
      text: q5Text,
      correct: q5IsTrue,
      correctDisplay: <span>{q5IsTrue ? trueLabel : falseLabel}</span>,
      explain: q5IsTrue
        ? isEn
          ? `A number written next to a variable (${q5Coeff}x) means multiplication (${q5Coeff} · x).`
          : `Ένας αριθμός δίπλα σε μεταβλητή (${q5Coeff}x) δηλώνει πολλαπλασιασμό (${q5Coeff} · x).`
        : isEn
        ? `${q5Coeff}x means ${q5Coeff} · x (multiplication), not ${q5Coeff} ＋ x.`
        : `Η παράσταση ${q5Coeff}x σημαίνει ${q5Coeff} · x (πολλαπλασιασμό) και όχι ${q5Coeff} ＋ x.`,
    },
    {
      id: 'q6',
      type: 'tf',
      title: isEn ? 'Definition of Variable' : 'Ορισμός Μεταβλητής',
      text: q6Text,
      correct: q6IsTrue,
      correctDisplay: <span>{q6IsTrue ? trueLabel : falseLabel}</span>,
      explain: q6IsTrue
        ? isEn
          ? 'A variable represents a quantity that can take different values.'
          : 'Η μεταβλητή παριστάνει μέγεθος που μπορεί να παίρνει διαφορετικές τιμές.'
        : isEn
        ? 'A variable can take many different numerical values rather than staying fixed.'
        : 'Μια μεταβλητή μπορεί να πάρει διάφορες τιμές· δεν μένει πάντα σταθερή.',
    },
    {
      id: 'q7',
      type: 'input',
      title: isEn ? 'Two Variables' : 'Δύο Μεταβλητές',
      prompt: isEn
        ? `Evaluate 2x ＋ 3y when x ＝ ${q7X} and y ＝ ${q7Y}:`
        : `Υπολόγισε την τιμή της παράστασης 2x ＋ 3y όταν x ＝ ${q7X} και y ＝ ${q7Y}:`,
      correctNumber: q7Res,
      correctDisplay: <span className="font-mono">{q7Res}</span>,
      explain: isEn
        ? `Substitute: 2 · ${q7X} ＋ 3 · ${q7Y} ＝ ${2 * q7X} ＋ ${3 * q7Y} ＝ ${q7Res}.`
        : `Αντικαθιστούμε: 2 · ${q7X} ＋ 3 · ${q7Y} ＝ ${2 * q7X} ＋ ${3 * q7Y} ＝ ${q7Res}.`,
    },
    {
      id: 'q8',
      type: 'mcq',
      title: isEn ? 'Simple Product with Variable' : 'Απλό Γινόμενο Μεταβλητής',
      prompt: isEn
        ? `What is the value of ${q8A}x when x ＝ ${q8X}?`
        : `Ποια είναι η τιμή της παράστασης ${q8A}x όταν x ＝ ${q8X};`,
      options: q8Options,
      correctId: 'ok',
      correctDisplay: q8CorrectOpt.label,
      explain: isEn
        ? `Compute: ${q8A} · ${q8X} ＝ ${q8Res}.`
        : `Υπολογίζουμε: ${q8A} · ${q8X} ＝ ${q8Res}.`,
    },
    {
      id: 'q9',
      type: 'mcq',
      title: `${isEn ? 'Problem' : 'Πρόβλημα'}: ${q9Raw.title}`,
      prompt: q9Raw.prompt,
      options: q9Raw.options,
      correctId: q9Raw.correctId,
      correctDisplay: q9Raw.correctDisplay,
      tableData: q9Raw.tableData,
      explain: q9Raw.explain,
    },
    {
      id: 'q10',
      type: 'mcq',
      title: `${isEn ? 'Complex Problem' : 'Σύνθετο Πρόβλημα'}: ${q10Raw.title}`,
      prompt: q10Raw.prompt,
      options: q10Raw.options,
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

export default function MetablitiExercisesPage() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const t = I18N[locale];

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
      setAnswers((prev) => ({ ...prev, [id]: sanitizeNumericInput(rawValue) }));
    } else {
      setAnswers((prev) => ({ ...prev, [id]: rawValue }));
    }
  };

  const isQuestionAnswered = (q) => {
    const v = answers[q.id];
    if (q.type === 'tf') return typeof v === 'boolean';
    if (q.type === 'mcq') return Boolean(v);
    if (q.type === 'input') return !Number.isNaN(parseNumericAnswer(v));
    return false;
  };

  const isQuestionCorrect = (q) => {
    const userVal = answers[q.id];
    if (q.type === 'input') {
      const parsed = parseNumericAnswer(userVal);
      return !Number.isNaN(parsed) && Math.abs(parsed - q.correctNumber) < 1e-6;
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

  const answeredCount = questions.filter(isQuestionAnswered).length;
  const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  return (
    <Layout
      title={t.pageTitle}
      description={t.metaDesc}
      backUrl="/st-dimotikou"
      backText={t.backText}
      showAds={false}
      hideFooter={true}
      actionButton={
        <Link
          href="/st-dimotikou/32-metabliti"
          locale={locale}
          className="inline-flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-bold border border-blue-200 transition shrink-0"
        >
          <span>📖</span>
          <span>{toCleanUppercase(t.theoryBtn)}</span>
        </Link>
      }
    >
      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] 8k:max-w-[5120px] mx-auto px-3 sm:px-6 lg:px-12 2xl:px-16 4k:px-24 8k:px-32 py-6 pb-28 sm:pb-36 overflow-x-hidden space-y-8 box-border">
        {/* HERO BANNER */}
        <section className="bg-gradient-to-br from-indigo-950 via-blue-900 to-sky-900 text-white p-5 sm:p-8 2xl:p-12 rounded-3xl shadow-xl relative overflow-hidden min-w-0">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10 min-w-0">
            <div className="space-y-2 max-w-3xl min-w-0">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs sm:text-sm font-semibold text-sky-200">
                <span>{toCleanUppercase(t.chapterBadge)}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl 2xl:text-5xl font-black tracking-tight leading-tight break-words [overflow-wrap:anywhere]">
                {t.heroTitle}
              </h1>
              <p className="text-sky-100 text-xs sm:text-sm md:text-base leading-relaxed break-words [overflow-wrap:anywhere]">
                {t.heroDesc}
              </p>
            </div>

            <button
              type="button"
              onClick={loadNewSet}
              className="px-5 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-2xl font-black shadow-md transition transform active:scale-95 text-xs sm:text-sm 2xl:text-base flex items-center gap-2 shrink-0 touch-manipulation cursor-pointer"
            >
              <span>🔄</span>
              <span>{toCleanUppercase(t.newBtn)}</span>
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
                        {toCleanUppercase(`${t.exercisePrefix} ${qNum}`)} • {toCleanUppercase(q.title)}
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
                              {opt.label}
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
                          inputMode="decimal"
                          maxLength={12}
                          disabled={submitted}
                          value={answers[q.id] ?? ''}
                          onChange={(e) => handleAnswerChange(q.id, e.target.value, 'input')}
                          placeholder={t.inputPlaceholder}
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
                                <th className="w-1/3 p-1.5 break-words [overflow-wrap:anywhere]">{toCleanUppercase(t.colItem)}</th>
                                <th className="w-1/3 p-1.5 break-words [overflow-wrap:anywhere]">{toCleanUppercase(t.colFormula)}</th>
                                <th className="w-1/3 p-1.5 break-words [overflow-wrap:anywhere]">{toCleanUppercase(t.colVal)}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-mono">
                              {q.tableData.map((row, rIdx) => (
                                <tr key={rIdx}>
                                  <td className="p-1.5 font-sans font-bold text-slate-900 break-words [overflow-wrap:anywhere]">{row.item}</td>
                                  <td className="p-1.5 text-indigo-700 break-words [overflow-wrap:anywhere]">{row.formula}</td>
                                  <td className="p-1.5 font-black text-emerald-700 break-words [overflow-wrap:anywhere]">{row.val}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      <div className="p-3 rounded-2xl bg-slate-50 text-slate-800 border border-slate-200 text-xs sm:text-sm font-medium leading-relaxed break-words [overflow-wrap:anywhere]">
                        <p className="font-bold mb-1">{t.solHeading}</p>
                        <p>{q.explain}</p>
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
              <span>{submitted ? toCleanUppercase(t.scoreLabel) : toCleanUppercase(t.answeredLabel)}:</span>
              <span className="font-mono text-lg sm:text-xl md:text-2xl">{answeredCount} / {questions.length}</span>
            </div>
            {submitted && (
              <>
                <span className="font-mono text-sm sm:text-base font-black text-amber-300">
                  {score} / {questions.length}
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-300">
                  {toCleanUppercase(t.pctLabel)}:{' '}
                  <span className="text-emerald-400 font-black text-sm sm:text-base">
                    {pct}%
                  </span>
                </span>
              </>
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
                <span>{toCleanUppercase(t.newBtn)}</span>
              </button>
            ) : (
              <p className="text-xs text-slate-400 hidden sm:block">
                {t.footerHint}
              </p>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}