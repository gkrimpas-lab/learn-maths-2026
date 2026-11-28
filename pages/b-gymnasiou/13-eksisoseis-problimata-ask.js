import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';

// --- Βοηθητική Συνάρτηση για Άτονα Κεφαλαία (διατηρεί το Β') ---
function toCleanUppercase(str) {
  if (!str) return '';
  const parts = String(str).split(/(Β')/g);
  return parts
    .map((part) => {
      if (part === "Β'") return "Β'";
      return part.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
    })
    .join('');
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

// --- Custom Μαθηματικά Components ---
function Angle({ children, className = '', ariaLabel = 'angle symbol' }) {
  return (
    <span className={`relative inline-block leading-none mx-[1px] ${className}`}>
      <svg
        viewBox="0 0 12 6"
        className="w-[0.75em] h-[0.36em] absolute -top-[0.38em] left-1/2 -translate-x-1/2 text-current overflow-visible pointer-events-none"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        role="img"
        aria-label={ariaLabel}
      >
        <path d="M1 5 L6 1 L11 5" />
      </svg>
      <span>{children}</span>
    </span>
  );
}

function Arc({ children, className = '', ariaLabel = 'arc symbol' }) {
  return (
    <span className={`relative inline-block leading-none mx-[1px] ${className}`}>
      <svg
        viewBox="0 0 16 6"
        className="w-[0.95em] h-[0.36em] absolute -top-[0.4em] left-1/2 -translate-x-1/2 text-current overflow-visible pointer-events-none"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        role="img"
        aria-label={ariaLabel}
      >
        <path d="M1 5 Q8 0.5 15 5" />
      </svg>
      <span>{children}</span>
    </span>
  );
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

function ComplexFrac({ num, den, className = '' }) {
  return (
    <span
      className={`inline-grid grid-rows-[1fr_auto_1fr] items-center justify-items-center whitespace-nowrap align-middle font-mono text-[0.9em] mx-1.5 leading-none shrink-0 max-w-full ${className}`}
    >
      <span className="px-1.5 pb-0.5 whitespace-nowrap font-semibold">{num}</span>
      <span className="w-full border-t-[2.4px] border-current leading-none" />
      <span className="px-1.5 pt-0.5 whitespace-nowrap font-semibold">{den}</span>
    </span>
  );
}

function Radical({ children, className = '', ariaLabel = 'square root' }) {
  return (
    <span
      className={`inline-flex items-stretch align-middle font-mono shrink-0 select-none mx-0.5 ${className}`}
    >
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
        aria-label={ariaLabel}
      >
        <path d="M 1 13.5 L 4 13.5 L 7.5 22.8 L 13.6 0.8" />
      </svg>
      <span className="border-t-[1.9px] border-current pl-0.5 pr-1 pt-0.5 pb-[1px] leading-none inline-flex items-center text-[0.95em] font-semibold">
        {children}
      </span>
    </span>
  );
}

function Pow({ base, exp, parens = false, className = '' }) {
  return (
    <span className={`inline-flex items-baseline font-mono leading-none mx-[1px] ${className}`}>
      {parens ? (
        <span className="inline-flex items-center">
          <span>(</span>
          {base}
          <span>)</span>
        </span>
      ) : (
        <span>{base}</span>
      )}
      <sup className="text-[0.72em] font-bold leading-none ml-[1px] -top-[0.45em] relative">
        {exp}
      </sup>
    </span>
  );
}

function sanitizeInput(val = '') {
  return String(val)
    .trim()
    .replace(',', '.')
    .replace(/[^0-9.\-]/g, '');
}

function parseNumericAnswer(val) {
  const cleaned = sanitizeInput(val);
  if (!cleaned || cleaned === '-' || cleaned === '.') return NaN;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : NaN;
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
    const fallback = `${idx * 4 + 3}`;
    if (!seen.has(fallback)) {
      seen.add(fallback);
      out.push({ id: `fb_${idx}`, label: <span className="font-mono">x ＝ {fallback}</span> });
    }
    idx += 1;
  }
  return out.sort(() => Math.random() - 0.5);
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function gcdInt(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function reduceFraction(num, den) {
  if (den === 0) return { isInt: false, num: 0, den: 1, val: 0 };
  if (num === 0) return { isInt: true, num: 0, den: 1, val: 0 };
  const sign = (num < 0) !== (den < 0) ? -1 : 1;
  const aNum = Math.abs(num);
  const aDen = Math.abs(den);
  const g = gcdInt(aNum, aDen);
  const sNum = sign * (aNum / g);
  const sDen = aDen / g;
  return {
    isInt: sDen === 1,
    num: sNum,
    den: sDen,
    val: sNum / sDen,
  };
}

function fmtSigned(val) {
  return val >= 0 ? `＋ ${val}` : `－ ${Math.abs(val)}`;
}

const I18N = {
  el: {
    pageTitle: "Ασκήσεις: Επίλυση Ρεαλιστικών Προβλημάτων με Εξισώσεις | Κεφ. 12 | Β' Γυμνασίου",
    metaDesc:
      "12 απαιτητικές δυναμικές ασκήσεις (με 6–7 παραλλαγές η καθεμία) στη Β' Γυμνασίου για την επίλυση ρεαλιστικών προβλημάτων με εξισώσεις πρώτου βαθμού.",
    chapterBadge: "ΚΕΦΑΛΑΙΟ 12 • Β' ΓΥΜΝΑΣΙΟΥ",
    backText: "Θεωρία",
    title: "Ασκήσεις: Επίλυση Ρεαλιστικών Προβλημάτων με Εξισώσεις 1ου Βαθμού",
    subtitle:
      "Λύσε τις 12 απαιτητικές ασκήσεις με προβλήματα και πάτησε «Έλεγχος» στη μπάρα στο κάτω μέρος για βαθμολογία και αναλυτική λύση.",
    newBtn: "ΝΕΕΣ ΑΣΚΗΣΕΙΣ",
    trueBtn: "Σωστό",
    falseBtn: "Λάθος",
    inputPlaceholder: "Αριθμός...",
    correctPrefix: "Σωστή απάντηση:",
    wrongPrefix: "Χρειάζεται προσοχή. Σωστή απάντηση:",
    solHeading: "Αναλυτική Λύση",
    colStep: "Βήμα",
    colOp: "Ενέργεια",
    colRes: "Αποτέλεσμα",
    diagramAria: "Διάγραμμα λύσης προβλήματος",
    answeredLabel: "Απαντήθηκαν",
    checkBtn: "ΕΛΕΓΧΟΣ",
    scoreLabel: "Βαθμολογία",
  },
  en: {
    pageTitle: "Exercises: Solving Word Problems with Linear Equations | Ch. 12 | 8th Grade",
    metaDesc:
      "12 challenging dynamic Grade 8 exercises (6–7 variants each) on solving real-world word problems with first-degree equations.",
    chapterBadge: "CHAPTER 12 • 8TH GRADE",
    backText: "Theory",
    title: "Exercises: Solving Real-World Problems with Linear Equations",
    subtitle:
      "Solve all 12 challenging word problems and press 'Check' in the bottom bar for your score and step-by-step solutions.",
    newBtn: "NEW EXERCISES",
    trueBtn: "True",
    falseBtn: "False",
    inputPlaceholder: "Number...",
    correctPrefix: "Correct answer:",
    wrongPrefix: "Needs review. Correct answer:",
    solHeading: "Step-by-Step Solution",
    colStep: "Step",
    colOp: "Action",
    colRes: "Result",
    diagramAria: "Problem solution diagram",
    answeredLabel: "Answered",
    checkBtn: "CHECK",
    scoreLabel: "Score",
  },
};

function buildQuestions(locale) {
  const isEn = locale === 'en';
  const list = [];

  // =========================================================================
  // Q1 (input) — 6 παραλλαγές σύνθετων προβλημάτων κόστους / προϋπολογισμού
  // =========================================================================
  {
    const v = randInt(1, 6);
    if (v === 1) {
      const unitPrice = randInt(6, 19);
      const count = randInt(8, 28);
      const fixed = randInt(35, 220);
      const total = unitPrice * count + fixed;
      list.push({
        id: 'q1',
        type: 'input',
        unit: isEn ? 'items' : 'τεμάχια',
        prompt: isEn
          ? `A fixed setup fee is ${fixed} € and each unit costs ${unitPrice} €. Total cost is ${total} €. How many units (x) were bought?`
          : `Το πάγιο κόστος είναι ${fixed} € και κάθε τεμάχιο κοστίζει ${unitPrice} €. Το συνολικό κόστος είναι ${total} €. Πόσα τεμάχια (x) αγοράστηκαν;`,
        correctNumber: count,
        correctDisplay: <span className="font-mono">x ＝ {count}</span>,
        explanation: `${fixed} ＋ ${unitPrice}x ＝ ${total} ⇔ ${unitPrice}x ＝ ${total - fixed} ⇔ x ＝ ${count}.`,
        tableData: [
          { step: '1', op: isEn ? 'Equation' : 'Εξίσωση', res: `${fixed} ＋ ${unitPrice}x ＝ ${total}` },
          { step: '2', op: isEn ? 'Solve for x' : 'Λύση για x', res: `x ＝ ${count}` },
        ],
        diagram: { left: `${fixed} ＋ ${unitPrice}x`, mid: `${total} €`, right: `x ＝ ${count}` },
      });
    } else if (v === 2) {
      const discount = randInt(8, 25);
      const qty = randInt(3, 7);
      const x = randInt(14, 38);
      const total = qty * (x - discount);
      list.push({
        id: 'q1',
        type: 'input',
        unit: '€',
        prompt: isEn
          ? `${qty} tickets each get a ${discount} € discount off the original price x €. Total paid is ${total} €. Find x.`
          : `${qty} εισιτήρια έχουν έκπτωση ${discount} € το καθένα από την αρχική τιμή x €. Το συνολικό ποσό είναι ${total} €. Βρες το x.`,
        correctNumber: x,
        correctDisplay: <span className="font-mono">x ＝ {x}</span>,
        explanation: `${qty}(x － ${discount}) ＝ ${total} ⇔ x － ${discount} ＝ ${total / qty} ⇔ x ＝ ${x}.`,
        tableData: [
          { step: '1', op: isEn ? 'Divide by quantity' : 'Διαίρεση με το πλήθος', res: `x － ${discount} ＝ ${total / qty}` },
          { step: '2', op: isEn ? 'Add discount' : 'Προσθήκη έκπτωσης', res: `x ＝ ${x}` },
        ],
        diagram: { left: `${qty}(x－${discount})`, mid: `${total} €`, right: `x ＝ ${x}` },
      });
    } else if (v === 3) {
      const baseA = randInt(40, 120);
      const rateA = randInt(12, 24);
      const baseB = baseA + randInt(30, 90);
      const rateB = rateA - randInt(4, 9);
      const diffRate = rateA - rateB;
      const x = randInt(5, 16);
      const adjBaseB = baseA + diffRate * x;
      list.push({
        id: 'q1',
        type: 'input',
        unit: isEn ? 'days' : 'ημέρες',
        prompt: isEn
          ? `Rental A costs ${baseA} € + ${rateA} € per day (x). Rental B costs ${adjBaseB} € + ${rateB} € per day (x). For what x are both equal?`
          : `Η ενοικίαση Α χρεώνει ${baseA} € ＋ ${rateA} € ανά ημέρα (x), ενώ η Β χρεώνει ${adjBaseB} € ＋ ${rateB} € ανά ημέρα (x). Για ποιο x ισούνται;`,
        correctNumber: x,
        correctDisplay: <span className="font-mono">x ＝ {x}</span>,
        explanation: `${baseA} ＋ ${rateA}x ＝ ${adjBaseB} ＋ ${rateB}x ⇔ ${diffRate}x ＝ ${adjBaseB - baseA} ⇔ x ＝ ${x}.`,
        tableData: [
          { step: '1', op: isEn ? 'Balance terms' : 'Ισοστάθμιση όρων', res: `${diffRate}x ＝ ${adjBaseB - baseA}` },
          { step: '2', op: isEn ? 'Divide' : 'Διαίρεση', res: `x ＝ ${x}` },
        ],
        diagram: { left: `${baseA}＋${rateA}x`, mid: `${adjBaseB}＋${rateB}x`, right: `x ＝ ${x}` },
      });
    } else if (v === 4) {
      const x = randInt(10, 35);
      const p1 = randInt(5, 12);
      const p2 = randInt(3, 8);
      const extra = randInt(15, 50);
      const total = p1 * x + p2 * x + extra;
      list.push({
        id: 'q1',
        type: 'input',
        unit: '',
        prompt: isEn
          ? `A school buys ${p1}x notebooks and ${p2}x pens plus ${extra} € for supplies, paying ${total} € in total. Find x.`
          : `Ένα σχολείο αγοράζει ${p1}x τετράδια και ${p2}x στυλό συν ${extra} € αναλώσιμα, πληρώνοντας συνολικά ${total} €. Βρες το x.`,
        correctNumber: x,
        correctDisplay: <span className="font-mono">x ＝ {x}</span>,
        explanation: `${p1 + p2}x ＋ ${extra} ＝ ${total} ⇔ ${p1 + p2}x ＝ ${total - extra} ⇔ x ＝ ${x}.`,
        tableData: [
          { step: '1', op: isEn ? 'Combine x terms' : 'Αναγωγή ομοίων όρων', res: `${p1 + p2}x ＋ ${extra} ＝ ${total}` },
          { step: '2', op: isEn ? 'Solve for x' : 'Λύση για x', res: `x ＝ ${x}` },
        ],
        diagram: { left: `${p1 + p2}x＋${extra}`, mid: `${total} €`, right: `x ＝ ${x}` },
      });
    } else if (v === 5) {
      const startMoney = randInt(120, 320);
      const dailySpend = randInt(12, 28);
      const x = randInt(4, 10);
      const leftMoney = startMoney - dailySpend * x;
      list.push({
        id: 'q1',
        type: 'input',
        unit: isEn ? 'days' : 'ημέρες',
        prompt: isEn
          ? `Starting with ${startMoney} €, someone spends ${dailySpend} € per day for x days and has ${leftMoney} € left. Find x.`
          : `Ξεκινώντας με ${startMoney} €, κάποιος ξοδεύει ${dailySpend} € την ημέρα για x ημέρες και του μένουν ${leftMoney} €. Βρες το x.`,
        correctNumber: x,
        correctDisplay: <span className="font-mono">x ＝ {x}</span>,
        explanation: `${startMoney} － ${dailySpend}x ＝ ${leftMoney} ⇔ ${dailySpend}x ＝ ${startMoney - leftMoney} ⇔ x ＝ ${x}.`,
        tableData: [
          { step: '1', op: isEn ? 'Remaining equation' : 'Εξίσωση υπολοίπου', res: `${startMoney} － ${dailySpend}x ＝ ${leftMoney}` },
          { step: '2', op: isEn ? 'Solve for x' : 'Λύση για x', res: `x ＝ ${x}` },
        ],
        diagram: { left: `${startMoney}－${dailySpend}x`, mid: `${leftMoney} €`, right: `x ＝ ${x}` },
      });
    } else {
      const x = randInt(8, 24);
      const a = randInt(3, 6);
      const bonus = randInt(10, 35);
      const total = a * x + bonus;
      list.push({
        id: 'q1',
        type: 'input',
        unit: '€',
        prompt: isEn
          ? `${a} similar items cost x € each, and a bundle discount of ${bonus} € is added to a ${total + bonus} € cart (net ${total} €). Find x.`
          : `${a} όμοια είδη κοστίζουν x € το καθένα και με επιπλέον επιβάρυνση ${bonus} € το σύνολο διαμορφώνεται στα ${total} €. Βρες το x.`,
        correctNumber: x,
        correctDisplay: <span className="font-mono">x ＝ {x}</span>,
        explanation: `${a}x ＋ ${bonus} ＝ ${total} ⇔ ${a}x ＝ ${total - bonus} ⇔ x ＝ ${x}.`,
        tableData: [
          { step: '1', op: isEn ? 'Equation' : 'Εξίσωση', res: `${a}x ＋ ${bonus} ＝ ${total}` },
          { step: '2', op: isEn ? 'Solve for x' : 'Λύση για x', res: `x ＝ ${x}` },
        ],
        diagram: { left: `${a}x＋${bonus}`, mid: `${total} €`, right: `x ＝ ${x}` },
      });
    }
  }

  // =========================================================================
  // Q2 (tf) — 6 παραλλαγές Σωστό/Λάθος σε διατύπωση εξισώσεων & μονάδων
  // =========================================================================
  {
    const v = randInt(1, 6);
    const isTrue = Math.random() > 0.5;
    if (v === 1) {
      const price = randInt(4, 12);
      const note = randInt(2, 6);
      const qty = randInt(2, 5);
      const total = qty * price + note;
      const eqShown = isTrue ? `${qty}x ＋ ${note} ＝ ${total}` : `${qty}x － ${note} ＝ ${total}`;
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: isEn
          ? `True or False: ${qty} books at x € each plus a ${note} € notebook totaling ${total} € gives ${eqShown}.`
          : `Σωστό ή Λάθος: ${qty} βιβλία αξίας x € το καθένα και ένα τετράδιο ${note} €, με σύνολο ${total} €, δίνουν την εξίσωση ${eqShown}.`,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: `${qty}x ＋ ${note} ＝ ${total}.`,
        tableData: [{ step: '1', op: isEn ? 'Model' : 'Μοντέλο', res: `${qty}x ＋ ${note} ＝ ${total}` }],
        diagram: { left: `${qty}x＋${note}`, mid: `${total} €`, right: isTrue ? 'Σωστό' : 'Λάθος' },
      });
    } else if (v === 2) {
      // Παγίδα μονάδων: 30 min = 0.5 h ή 1.5 m = 150 cm
      const speed = 60;
      const dist = 90;
      const eqShown = isTrue ? '60x ＝ 90' : '60x ＝ 1.5';
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: isEn
          ? `True or False: Traveling at ${speed} km/h for x hours to cover ${dist} km is modeled by ${eqShown}.`
          : `Σωστό ή Λάθος: Η κίνηση με ταχύτητα ${speed} km/h για x ώρες ώστε να καλυφθεί απόσταση ${dist} km εκφράζεται με ${eqShown}.`,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn
          ? 'Distance is speed × time, so 60x ＝ 90 (in km).'
          : 'Η απόσταση είναι ταχύτητα × χρόνος, άρα 60x ＝ 90 (σε km).',
        tableData: [{ step: '1', op: isEn ? 'Distance = rate × time' : 'Απόσταση = ταχύτητα × χρόνος', res: '60x ＝ 90' }],
        diagram: { left: '60x km', mid: '90 km', right: isTrue ? 'Σωστό' : 'Λάθος' },
      });
    } else if (v === 3) {
      const diff = randInt(4, 10);
      const eqShown = isTrue ? `x ＋ ${diff}` : `${diff} － x`;
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: isEn
          ? `True or False: If width is x cm and length is ${diff} cm longer, the length is ${eqShown} cm.`
          : `Σωστό ή Λάθος: Αν το πλάτος είναι x cm και το μήκος είναι κατά ${diff} cm μεγαλύτερο, το μήκος είναι ${eqShown} cm.`,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn ? `Longer by ${diff} means adding ${diff}: x ＋ ${diff}.` : `Μεγαλύτερο κατά ${diff} σημαίνει πρόσθεση: x ＋ ${diff}.`,
        tableData: [{ step: '1', op: isEn ? 'Length' : 'Μήκος', res: `x ＋ ${diff}` }],
        diagram: { left: `x ＋ ${diff}`, mid: isEn ? 'Length' : 'Μήκος', right: isTrue ? 'Σωστό' : 'Λάθος' },
      });
    } else if (v === 4) {
      const perim = randInt(40, 80);
      const eqShown = isTrue ? `2(x ＋ x ＋ 5) ＝ ${perim}` : `x(x ＋ 5) ＝ ${perim}`;
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: isEn
          ? `True or False: A rectangle with sides x and (x ＋ 5) and perimeter ${perim} satisfies ${eqShown}.`
          : `Σωστό ή Λάθος: Ένα ορθογώνιο με πλευρές x και (x ＋ 5) και περίμετρο ${perim} περιγράφεται από ${eqShown}.`,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn ? 'Perimeter is twice the sum of adjacent sides.' : 'Η περίμετρος ισούται με το διπλάσιο του αθροίσματος δύο διαδοχικών πλευρών.',
        tableData: [{ step: '1', op: isEn ? 'Perimeter' : 'Περίμετρος', res: `2(2x ＋ 5) ＝ ${perim}` }],
        diagram: { left: '2(2x＋5)', mid: `${perim}`, right: isTrue ? 'Σωστό' : 'Λάθος' },
      });
    } else if (v === 5) {
      const k = randInt(3, 9);
      const eqShown = isTrue ? `x － ${k}` : `${k} － x`;
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: isEn
          ? `True or False: '${k} less than x' is written algebraically as ${eqShown}.`
          : `Σωστό ή Λάθος: Η φράση «${k} λιγότερα από το x» γράφεται αλγεβρικά ως ${eqShown}.`,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn ? `'${k} less than x' means start with x and subtract ${k}: x － ${k}.` : `«${k} λιγότερα από το x» σημαίνει ξεκινώ από το x και αφαιρώ ${k}: x － ${k}.`,
        tableData: [{ step: '1', op: isEn ? 'Expression' : 'Έκφραση', res: `x － ${k}` }],
        diagram: { left: `${k} ${isEn ? 'less than' : 'λιγότερα από'} x`, mid: `x － ${k}`, right: isTrue ? 'Σωστό' : 'Λάθος' },
      });
    } else {
      const m = randInt(2, 6);
      const eqShown = isTrue ? `${m}x` : `x ＋ ${m}`;
      list.push({
        id: 'q2',
        type: 'tf',
        prompt: isEn
          ? `True or False: '${m} times x' is written as ${eqShown}.`
          : `Σωστό ή Λάθος: Το «${m}-πλάσιο του x» γράφεται ως ${eqShown}.`,
        correctBool: isTrue,
        correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
        explanation: isEn ? `${m} times x is ${m}x.` : `Το ${m}-πλάσιο του x είναι ${m}x.`,
        tableData: [{ step: '1', op: isEn ? 'Product' : 'Γινόμενο', res: `${m}x` }],
        diagram: { left: `${m} × x`, mid: `${m}x`, right: isTrue ? 'Σωστό' : 'Λάθος' },
      });
    }
  }

  // =========================================================================
  // Q3 (mcq) — 6 παραλλαγές γεωμετρικών προβλημάτων (ορθογώνιο, τρίγωνο, τραπέζιο)
  // =========================================================================
  {
    const v = randInt(1, 6);
    if (v <= 3) {
      const x = randInt(6, 16);
      const diff = randInt(3, 10);
      const perim = 4 * x + 2 * diff;
      const correctOpt = { id: 'ok', label: <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">x ＝ {x} cm</span> };
      const distractors = [
        { id: 'd1', label: <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">x ＝ {x + diff} cm</span> },
        { id: 'd2', label: <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">x ＝ {Math.max(1, x - 2)} cm</span> },
        { id: 'd3', label: <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">x ＝ {perim / 2} cm</span> },
      ];
      list.push({
        id: 'q3',
        type: 'mcq',
        prompt: isEn
          ? `A rectangle has width x cm and length (x ＋ ${diff}) cm. Its perimeter is ${perim} cm. Find width x.`
          : `Ένα ορθογώνιο έχει πλάτος x cm, μήκος (x ＋ ${diff}) cm και περίμετρο ${perim} cm. Βρες το πλάτος x.`,
        options: ensureFourUniqueOptions(correctOpt, distractors),
        correctId: 'ok',
        correctDisplay: correctOpt.label,
        explanation: `4x ＋ ${2 * diff} ＝ ${perim} ⇔ 4x ＝ ${4 * x} ⇔ x ＝ ${x} cm.`,
        tableData: [
          { step: '1', op: isEn ? 'Perimeter' : 'Περίμετρος', res: `4x ＋ ${2 * diff} ＝ ${perim}` },
          { step: '2', op: isEn ? 'Width x' : 'Πλάτος x', res: `x ＝ ${x} cm` },
        ],
        diagram: { left: `4x＋${2 * diff}`, mid: `${perim} cm`, right: `x ＝ ${x} cm` },
      });
    } else {
      const x = randInt(5, 14);
      const base = randInt(6, 15);
      const perim = 2 * x + base;
      const correctOpt = { id: 'ok', label: <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">x ＝ {x} cm</span> };
      const distractors = [
        { id: 'd1', label: <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">x ＝ {perim - base} cm</span> },
        { id: 'd2', label: <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">x ＝ {x + 3} cm</span> },
        { id: 'd3', label: <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">x ＝ {Math.max(1, x - 2)} cm</span> },
      ];
      list.push({
        id: 'q3',
        type: 'mcq',
        prompt: isEn
          ? `An isosceles triangle has two equal sides of length x cm and base ${base} cm. Its perimeter is ${perim} cm. Find x.`
          : `Ένα ισοσκελές τρίγωνο έχει δύο ίσες πλευρές μήκους x cm και βάση ${base} cm. Η περίμετρός του είναι ${perim} cm. Βρες το x.`,
        options: ensureFourUniqueOptions(correctOpt, distractors),
        correctId: 'ok',
        correctDisplay: correctOpt.label,
        explanation: `2x ＋ ${base} ＝ ${perim} ⇔ 2x ＝ ${2 * x} ⇔ x ＝ ${x} cm.`,
        tableData: [
          { step: '1', op: isEn ? 'Perimeter' : 'Περίμετρος', res: `2x ＋ ${base} ＝ ${perim}` },
          { step: '2', op: isEn ? 'Side x' : 'Πλευρά x', res: `x ＝ ${x} cm` },
        ],
        diagram: { left: `2x＋${base}`, mid: `${perim} cm`, right: `x ＝ ${x} cm` },
      });
    }
  }

  // =========================================================================
  // Q4 (input) — 6 παραλλαγές ηλικιών & διαδοχικών σχέσεων
  // =========================================================================
  {
    const v = randInt(1, 6);
    const x = randInt(8, 22);
    const years = randInt(3, 10);
    const mult = randInt(2, 3);
    const rhs = mult * (x + years);
    list.push({
      id: 'q4',
      type: 'input',
      unit: isEn ? 'years' : 'έτη',
      prompt: isEn
        ? `In ${years} years, a person's age will be (x ＋ ${years}). If ${mult} times that future age equals ${rhs}, find current age x.`
        : `Σε ${years} χρόνια η ηλικία ενός ατόμου θα είναι (x ＋ ${years}). Αν το ${mult}-πλάσιο αυτής της ηλικίας ισούται με ${rhs}, βρες την τωρινή ηλικία x.`,
      correctNumber: x,
      correctDisplay: <span className="font-mono">x ＝ {x}</span>,
      explanation: `${mult}(x ＋ ${years}) ＝ ${rhs} ⇔ x ＋ ${years} ＝ ${rhs / mult} ⇔ x ＝ ${x}.`,
      tableData: [
        { step: '1', op: isEn ? 'Equation' : 'Εξίσωση', res: `${mult}(x ＋ ${years}) ＝ ${rhs}` },
        { step: '2', op: isEn ? 'Current age' : 'Τωρινή ηλικία', res: `x ＝ ${x}` },
      ],
      diagram: { left: `${mult}(x＋${years})`, mid: `${rhs}`, right: `x ＝ ${x}` },
    });
  }

  // =========================================================================
  // Q5 (mcq) — 6 παραλλαγές κίνησης / ταχύτητας / αποστάσεων (με κλάσμα όπου χρειάζεται)
  // =========================================================================
  {
    const v = randInt(1, 6);
    const speed = randInt(40, 100);
    const extra = randInt(10, 60);
    if (v <= 4) {
      const hours = randInt(2, 6);
      const totalKm = speed * hours + extra;
      const correctOpt = { id: 'ok', label: <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">x ＝ {hours} h</span> };
      const distractors = [
        { id: 'd1', label: <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">x ＝ {hours + 1} h</span> },
        { id: 'd2', label: <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">x ＝ {Math.max(1, hours - 1)} h</span> },
        { id: 'd3', label: <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">x ＝ {totalKm - extra} h</span> },
      ];
      list.push({
        id: 'q5',
        type: 'mcq',
        prompt: isEn
          ? `A car drives at ${speed} km/h for x hours and then covers ${extra} km more, totaling ${totalKm} km. Find x.`
          : `Ένα αυτοκίνητο κινείται με ${speed} km/h για x ώρες και διανύει ακόμη ${extra} km, φτάνοντας συνολικά τα ${totalKm} km. Βρες το x.`,
        options: ensureFourUniqueOptions(correctOpt, distractors),
        correctId: 'ok',
        correctDisplay: correctOpt.label,
        explanation: `${speed}x ＋ ${extra} ＝ ${totalKm} ⇔ ${speed}x ＝ ${totalKm - extra} ⇔ x ＝ ${hours} h.`,
        tableData: [
          { step: '1', op: isEn ? 'Equation' : 'Εξίσωση', res: `${speed}x ＋ ${extra} ＝ ${totalKm}` },
          { step: '2', op: isEn ? 'Time x' : 'Χρόνος x', res: `x ＝ ${hours} h` },
        ],
        diagram: { left: `${speed}x＋${extra}`, mid: `${totalKm} km`, right: `x ＝ ${hours} h` },
      });
    } else {
      const diffKm = randInt(15, speed - 5);
      const fr = reduceFraction(diffKm, speed);
      const totalKm = extra + diffKm;
      const correctOpt = {
        id: 'ok',
        label: (
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">
            <span>x ＝</span>
            <Frac num={fr.num} den={fr.den} small />
            <span>h</span>
          </span>
        ),
      };
      const distractors = [
        {
          id: 'd1',
          label: (
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">
              <span>x ＝</span>
              <Frac num={fr.den} den={Math.max(1, fr.num)} small />
              <span>h</span>
            </span>
          ),
        },
        { id: 'd2', label: <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">x ＝ {diffKm} h</span> },
        { id: 'd3', label: <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono">x ＝ {speed} h</span> },
      ];
      list.push({
        id: 'q5',
        type: 'mcq',
        prompt: isEn
          ? `A car drives at ${speed} km/h for x hours plus ${extra} km, covering ${totalKm} km in total. Express x in hours as a fraction.`
          : `Ένα αυτοκίνητο κινείται με ${speed} km/h για x ώρες συν ${extra} km, καλύπτοντας συνολικά ${totalKm} km. Βρες το x σε ώρες ως κλάσμα.`,
        options: ensureFourUniqueOptions(correctOpt, distractors),
        correctId: 'ok',
        correctDisplay: correctOpt.label,
        explanation: `${speed}x ＝ ${diffKm} ⇔ x ＝ ${fr.num}/${fr.den} h.`,
        tableData: [
          { step: '1', op: isEn ? 'Subtract extra km' : 'Αφαίρεση επιπλέον km', res: `${speed}x ＝ ${diffKm}` },
          { step: '2', op: isEn ? 'Fraction form' : 'Μορφή κλάσματος', res: <Frac num={fr.num} den={fr.den} small /> },
        ],
        diagram: { left: `${speed}x`, mid: `${diffKm} km`, right: `${fr.num}/${fr.den} h` },
      });
    }
  }

  // =========================================================================
  // Q6 (tf) — 6 παραλλαγές ελέγχου ρεαλιστικότητας & συνθηκών προβλήματος
  // =========================================================================
  {
    const v = randInt(1, 6);
    const isTrue = Math.random() > 0.5;
    const stmt = isTrue
      ? isEn
        ? 'In a word problem where x represents a number of students, a negative solution like x ＝ -3 is rejected as unrealistic.'
        : 'Σε ένα πρόβλημα όπου το x παριστάνει πλήθος μαθητών, μια αρνητική λύση όπως x ＝ -3 απορρίπτεται ως μη ρεαλιστική.'
      : isEn
      ? 'A side length of a rectangle in a real-world problem can validly be x ＝ -6 cm.'
      : 'Το μήκος πλευράς ενός ορθογωνίου σε ρεαλιστικό πρόβλημα μπορεί να είναι x ＝ -6 cm.';
    list.push({
      id: 'q6',
      type: 'tf',
      prompt: <span>{isEn ? 'True or False: ' : 'Σωστό ή Λάθος: '}{stmt}</span>,
      correctBool: isTrue,
      correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
      explanation: isTrue
        ? isEn ? 'Counts and lengths in real problems are non-negative.' : 'Τα πλήθη και τα μήκη σε ρεαλιστικά προβλήματα δεν είναι αρνητικά.'
        : isEn ? 'Lengths cannot be negative.' : 'Τα μήκη δεν μπορούν να είναι αρνητικά.',
      tableData: [{ step: '1', op: isEn ? 'Realism check' : 'Έλεγχος ρεαλιστικότητας', res: isTrue ? 'x ≥ 0' : 'x > 0' }],
      diagram: { left: isEn ? 'Context' : 'Συνθήκη', mid: isTrue ? 'x ≥ 0' : 'x ＝ -6', right: isTrue ? 'Σωστό' : 'Λάθος' },
    });
  }

  // =========================================================================
  // Q7 (input) — 6 παραλλαγές κατανομής / δεξαμενής / αποθεμάτων
  // =========================================================================
  {
    const parts = randInt(3, 7);
    const q = randInt(6, 18);
    const safeX = parts * q;
    const lost = randInt(2, 9);
    const rem = q - lost;
    list.push({
      id: 'q7',
      type: 'input',
      unit: isEn ? 'L' : 'λίτρα',
      prompt: isEn
        ? `A tank with x liters is split into ${parts} equal parts, and ${lost} liters are removed from each part, leaving ${rem} liters per part. Find x.`
        : `Μια δεξαμενή με x λίτρα χωρίζεται σε ${parts} ίσα μέρη και από κάθε μέρος αφαιρούνται ${lost} λίτρα, οπότε μένουν ${rem} λίτρα ανά μέρος. Βρες το x.`,
      correctNumber: safeX,
      correctDisplay: <span className="font-mono">x ＝ {safeX}</span>,
      explanation: `(x : ${parts}) － ${lost} ＝ ${rem} ⇔ x : ${parts} ＝ ${q} ⇔ x ＝ ${safeX}.`,
      tableData: [
        { step: '1', op: isEn ? 'Add removed liters' : 'Προσθήκη αφαιρεθέντων', res: `x : ${parts} ＝ ${q}` },
        { step: '2', op: isEn ? 'Multiply by parts' : 'Πολλαπλασιασμός με μέρη', res: `x ＝ ${safeX}` },
      ],
      diagram: { left: `(x:${parts})－${lost}`, mid: `${rem}`, right: `x ＝ ${safeX}` },
    });
  }

  // =========================================================================
  // Q8 (mcq) — 6 παραλλαγές σύγκρισης δύο ποσοτήτων
  // =========================================================================
  {
    const x = randInt(4, 14);
    const a1 = randInt(4, 7);
    const a2 = randInt(2, 3);
    const diff = (a1 - a2) * x;
    const b1 = randInt(5, 20);
    const b2 = b1 + diff;
    const correctOpt = { id: 'ok', label: <span className="font-mono">x ＝ {x}</span> };
    const distractors = [
      { id: 'd1', label: <span className="font-mono">x ＝ {x + 2}</span> },
      { id: 'd2', label: <span className="font-mono">x ＝ {Math.max(1, x - 1)}</span> },
      { id: 'd3', label: <span className="font-mono">x ＝ {b2 - b1}</span> },
    ];
    list.push({
      id: 'q8',
      type: 'mcq',
      prompt: isEn
        ? `Option A gives ${a1}x ＋ ${b1} and Option B gives ${a2}x ＋ ${b2}. For which value of x are both equal?`
        : `Η επιλογή Α δίνει ${a1}x ＋ ${b1} και η επιλογή Β δίνει ${a2}x ＋ ${b2}. Για ποια τιμή του x οι δύο εκφράσεις ισούνται;`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: `${a1}x ＋ ${b1} ＝ ${a2}x ＋ ${b2} ⇔ ${a1 - a2}x ＝ ${b2 - b1} ⇔ x ＝ ${x}.`,
      tableData: [
        { step: '1', op: isEn ? 'Equation' : 'Εξίσωση', res: `${a1}x ＋ ${b1} ＝ ${a2}x ＋ ${b2}` },
        { step: '2', op: isEn ? 'Solution' : 'Λύση', res: `x ＝ ${x}` },
      ],
      diagram: { left: `${a1}x＋${b1}`, mid: `${a2}x＋${b2}`, right: `x ＝ ${x}` },
    });
  }

  // =========================================================================
  // Q9 (tf) — 6 παραλλαγές λεκτικής μετάφρασης
  // =========================================================================
  {
    const isTrue = Math.random() > 0.5;
    const k = randInt(3, 9);
    const stmt = isTrue
      ? isEn
        ? `'${k} more than twice x' is written as 2x ＋ ${k}.`
        : `Η φράση «${k} περισσότερα από το διπλάσιο του x» γράφεται 2x ＋ ${k}.`
      : isEn
      ? `'${k} less than x' is written as ${k} － x.`
      : `Η φράση «${k} λιγότερα από το x» γράφεται ${k} － x.`;
    list.push({
      id: 'q9',
      type: 'tf',
      prompt: <span>{isEn ? 'True or False: ' : 'Σωστό ή Λάθος: '}{stmt}</span>,
      correctBool: isTrue,
      correctDisplay: <span>{isTrue ? (isEn ? 'True' : 'Σωστό') : isEn ? 'False' : 'Λάθος'}</span>,
      explanation: isTrue
        ? isEn ? `Twice x is 2x, plus ${k} gives 2x ＋ ${k}.` : `Το διπλάσιο του x είναι 2x και συν ${k} δίνει 2x ＋ ${k}.`
        : isEn ? `'${k} less than x' is x － ${k}, not ${k} － x.` : `Το «${k} λιγότερα από το x» είναι x － ${k}, όχι ${k} － x.`,
      tableData: [{ step: '1', op: isEn ? 'Expression' : 'Έκφραση', res: isTrue ? `2x ＋ ${k}` : `x － ${k}` }],
      diagram: { left: isEn ? 'Phrase' : 'Φράση', mid: isTrue ? `2x＋${k}` : `x－${k}`, right: isTrue ? 'Σωστό' : 'Λάθος' },
    });
  }

  // =========================================================================
  // Q10 (input) — 6 παραλλαγές πολλαπλών πακέτων & υπολοίπων
  // =========================================================================
  {
    const x = randInt(6, 18);
    const packs = randInt(2, 5);
    const perPack = randInt(2, 4);
    const loose = randInt(4, 16);
    const totalItems = packs * perPack * x + loose;
    list.push({
      id: 'q10',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `There are ${packs} boxes, each with ${perPack} packs of x items, plus ${loose} loose items. Total: ${totalItems}. Find x.`
        : `Υπάρχουν ${packs} κιβώτια, καθένα με ${perPack} πακέτα των x τεμαχίων, και ακόμη ${loose} μεμονωμένα τεμάχια. Σύνολο: ${totalItems}. Βρες το x.`,
      correctNumber: x,
      correctDisplay: <span className="font-mono">x ＝ {x}</span>,
      explanation: `${packs * perPack}x ＋ ${loose} ＝ ${totalItems} ⇔ ${packs * perPack}x ＝ ${totalItems - loose} ⇔ x ＝ ${x}.`,
      tableData: [
        { step: '1', op: isEn ? 'Equation' : 'Εξίσωση', res: `${packs * perPack}x ＋ ${loose} ＝ ${totalItems}` },
        { step: '2', op: isEn ? 'Solve for x' : 'Λύση για x', res: `x ＝ ${x}` },
      ],
      diagram: { left: `${packs * perPack}x＋${loose}`, mid: `${totalItems}`, right: `x ＝ ${x}` },
    });
  }

  // =========================================================================
  // Q11 (mcq) — 6 παραλλαγές μοντελοποίησης εξίσωσης από κείμενο
  // =========================================================================
  {
    const a = randInt(2, 6);
    const b = randInt(3, 12);
    const c = randInt(25, 75);
    const correctOpt = { id: 'ok', label: <span className="font-mono">{a}x ＋ {b} ＝ {c}</span> };
    const distractors = [
      { id: 'd1', label: <span className="font-mono">{a}x － {b} ＝ {c}</span> },
      { id: 'd2', label: <span className="font-mono">x ＋ {a + b} ＝ {c}</span> },
      { id: 'd3', label: <span className="font-mono">{b}x ＋ {a} ＝ {c}</span> },
    ];
    list.push({
      id: 'q11',
      type: 'mcq',
      prompt: isEn
        ? `Which equation models: "${a} times x, increased by ${b}, equals ${c}"?`
        : `Ποια εξίσωση εκφράζει τη φράση: «Το ${a}-πλάσιο του x, αυξημένο κατά ${b}, ισούται με ${c}»;`,
      options: ensureFourUniqueOptions(correctOpt, distractors),
      correctId: 'ok',
      correctDisplay: correctOpt.label,
      explanation: `${a}x ＋ ${b} ＝ ${c}.`,
      tableData: [{ step: '1', op: isEn ? 'Equation' : 'Εξίσωση', res: `${a}x ＋ ${b} ＝ ${c}` }],
      diagram: { left: `${a}x ＋ ${b}`, mid: `${c}`, right: 'OK' },
    });
  }

  // =========================================================================
  // Q12 (input) — 6 παραλλαγές σύνθετων αριθμητικών/λεκτικών προβλημάτων
  // =========================================================================
  {
    const x = randInt(5, 15);
    const mult = randInt(2, 5);
    const sub = randInt(2, 8);
    const rhs = mult * (x - sub);
    list.push({
      id: 'q12',
      type: 'input',
      unit: '',
      prompt: isEn
        ? `Subtract ${sub} from a number x, multiply the result by ${mult}, and you get ${rhs}. Find x.`
        : `Αφαιρούμε ${sub} από έναν αριθμό x, πολλαπλασιάζουμε τη διαφορά με το ${mult} και βρίσκουμε ${rhs}. Βρες το x.`,
      correctNumber: x,
      correctDisplay: <span className="font-mono">x ＝ {x}</span>,
      explanation: `${mult}(x － ${sub}) ＝ ${rhs} ⇔ x － ${sub} ＝ ${rhs / mult} ⇔ x ＝ ${x}.`,
      tableData: [
        { step: '1', op: isEn ? 'Equation' : 'Εξίσωση', res: `${mult}(x － ${sub}) ＝ ${rhs}` },
        { step: '2', op: isEn ? 'Solve for x' : 'Λύση για x', res: `x ＝ ${x}` },
      ],
      diagram: { left: `${mult}(x－${sub})`, mid: `${rhs}`, right: `x ＝ ${x}` },
    });
  }

  return list;
}

export default function EksisoseisProblimataExercisesPage() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const t = I18N[locale];

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const generateNewSet = useCallback(() => {
    setQuestions(buildQuestions(locale));
    setAnswers({});
    setSubmitted(false);
    setScore(0);
  }, [locale]);

  useEffect(() => {
    generateNewSet();
  }, [generateNewSet]);

  const handleSelect = (qId, val) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const isAnswered = (q) => {
    const v = answers[q.id];
    if (q.type === 'tf') return typeof v === 'boolean';
    if (q.type === 'mcq') return Boolean(v);
    if (q.type === 'input') return !Number.isNaN(parseNumericAnswer(v));
    return false;
  };

  const isCorrect = (q) => {
    const v = answers[q.id];
    if (q.type === 'tf') return v === q.correctBool;
    if (q.type === 'mcq') return v === q.correctId;
    if (q.type === 'input') {
      const parsed = parseNumericAnswer(v);
      return !Number.isNaN(parsed) && Math.abs(parsed - q.correctNumber) < 1e-6;
    }
    return false;
  };

  const handleCheck = () => {
    let total = 0;
    for (const q of questions) {
      if (isCorrect(q)) total += 1;
    }
    setScore(total);
    setSubmitted(true);
  };

  const answeredCount = questions.filter(isAnswered).length;
  const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  const baseUrl = locale === 'en' ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Quiz',
    name: extractPlainText(t.title),
    description: extractPlainText(t.metaDesc),
    inLanguage: locale,
    educationalLevel: "Β' ΓΥΜΝΑΣΙΟΥ",
    typicalAgeRange: '13-14',
    isAccessibleForFree: true,
    url: `${baseUrl}/b-gymnasiou/13-eksisoseis-problimata-ask`,
    provider: {
      '@id': 'https://learnmaths.gr/#organization',
    },
    hasPart: questions.map((q, idx) => ({
      '@type': 'Question',
      position: idx + 1,
      text: extractPlainText(q.prompt),
      acceptedAnswer: {
        '@type': 'Answer',
        position: 1,
        text: extractPlainText(q.correctDisplay),
        answerExplanation: extractPlainText(q.explanation),
      },
      suggestedAnswer:
        q.type === 'mcq'
          ? q.options.map((opt, oIdx) => ({
              '@type': 'Answer',
              position: oIdx + 1,
              text: extractPlainText(opt.label),
            }))
          : undefined,
    })),
  };

  const actionButton = (
    <Link
      href="/b-gymnasiou/13-eksisoseis-problimata"
      locale={locale}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs sm:text-sm shadow-sm transition-colors"
    >
      <span>{toCleanUppercase(t.backText)}</span>
    </Link>
  );

  return (
    <Layout
      title={t.pageTitle}
      description={t.metaDesc}
      jsonLd={jsonLd}
      actionButton={actionButton}
      backUrl="/b-gymnasiou/13-eksisoseis-problimata"
      backText={t.backText}
    >
      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] 8k:max-w-[5120px] mx-auto px-3 sm:px-6 lg:px-12 2xl:px-16 4k:px-24 8k:px-32 py-4 sm:py-6 pb-28 sm:pb-36 overflow-x-hidden text-slate-800 box-border">
        {/* Header */}
        <section className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 sm:p-8 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 min-w-0">
          <div className="min-w-0">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-extrabold tracking-wide mb-2">
              <span>{toCleanUppercase(t.chapterBadge)}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 mb-1.5 break-words [overflow-wrap:anywhere]">
              {t.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 break-words [overflow-wrap:anywhere]">
              {t.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={generateNewSet}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs sm:text-sm shadow transition-all cursor-pointer"
          >
            <span>{toCleanUppercase(t.newBtn)}</span>
          </button>
        </section>

        {/* Questions List */}
        <section className="space-y-6 min-w-0">
          {questions.map((q, idx) => {
            const ok = submitted && isCorrect(q);

            return (
              <article
                key={q.id}
                className={`rounded-3xl border bg-white p-5 sm:p-7 shadow-sm transition-colors min-w-0 ${
                  submitted
                    ? ok
                      ? 'border-emerald-300'
                      : 'border-rose-300'
                    : 'border-slate-200'
                }`}
              >
                <div className="flex items-start gap-3.5 mb-4 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white font-black flex items-center justify-center text-sm shrink-0">
                    {idx + 1}
                  </span>
                  <div className="text-base sm:text-lg font-bold text-slate-900 leading-snug break-words [overflow-wrap:anywhere] min-w-0">
                    {q.prompt}
                  </div>
                </div>

                {q.type === 'tf' && (
                  <div className="flex flex-wrap gap-3 sm:pl-12">
                    {[
                      { val: true, text: t.trueBtn },
                      { val: false, text: t.falseBtn },
                    ].map((opt) => {
                      const active = answers[q.id] === opt.val;
                      return (
                        <button
                          key={String(opt.val)}
                          type="button"
                          disabled={submitted}
                          onClick={() => handleSelect(q.id, opt.val)}
                          className={`px-5 py-2.5 rounded-2xl text-sm font-extrabold border transition-all cursor-pointer ${
                            active
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                              : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-indigo-300'
                          }`}
                        >
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>
                )}

                {q.type === 'mcq' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:pl-12 min-w-0">
                    {q.options.map((opt) => {
                      const active = answers[q.id] === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={submitted}
                          onClick={() => handleSelect(q.id, opt.id)}
                          className={`px-4 py-3 rounded-2xl text-left text-sm sm:text-base font-bold border transition-all cursor-pointer min-w-0 break-words [overflow-wrap:anywhere] ${
                            active
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                              : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-indigo-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {q.type === 'input' && (
                  <div className="flex flex-wrap items-center gap-2.5 sm:pl-12">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono font-black text-slate-800">
                      x ＝
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      disabled={submitted}
                      value={answers[q.id] ?? ''}
                      onChange={(e) => handleSelect(q.id, e.target.value)}
                      placeholder={t.inputPlaceholder}
                      className="w-40 sm:w-48 rounded-2xl border border-slate-300 bg-white px-4 py-2.5 text-sm sm:text-base font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {q.unit ? (
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold text-slate-600">
                        {q.unit}
                      </span>
                    ) : null}
                  </div>
                )}

                {/* No-Giveaway Feedback: εμφανίζεται μόνο μετά την υποβολή */}
                {submitted && (
                  <div className="mt-5 pt-4 border-t border-slate-100 space-y-3 sm:pl-12 min-w-0">
                    <div
                      className={`inline-flex flex-wrap items-center gap-x-1.5 gap-y-1 rounded-2xl px-4 py-2 text-xs sm:text-sm font-extrabold break-words [overflow-wrap:anywhere] max-w-full ${
                        ok ? 'bg-emerald-100 text-emerald-950' : 'bg-rose-100 text-rose-950'
                      }`}
                    >
                      <span>{ok ? t.correctPrefix : t.wrongPrefix}</span>
                      <span>{q.correctDisplay}</span>
                    </div>

                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3 min-w-0">
                      <div className="text-sm font-black text-slate-900">{t.solHeading}</div>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed break-words [overflow-wrap:anywhere]">
                        {q.explanation}
                      </p>

                      {q.diagram && (
                        <div className="w-full overflow-hidden rounded-xl bg-white border border-slate-200 px-3 py-2 flex justify-center">
                          <svg
                            viewBox="0 0 360 44"
                            className="w-full max-w-[360px] h-auto block select-none"
                            role="img"
                            aria-label={t.diagramAria}
                          >
                            <rect x="4" y="6" width="114" height="32" rx="7" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.4" />
                            <text x="61" y="26" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1e1b4b" fontFamily="monospace">
                              {q.diagram.left}
                            </text>
                            <text x="129" y="26" textAnchor="middle" fontSize="12" fontWeight="900" fill="#475569" fontFamily="monospace">
                              ＝
                            </text>
                            <rect x="140" y="6" width="96" height="32" rx="7" fill="#f8fafc" stroke="#64748b" strokeWidth="1.4" />
                            <text x="188" y="26" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0f172a" fontFamily="monospace">
                              {q.diagram.mid}
                            </text>
                            <text x="247" y="26" textAnchor="middle" fontSize="12" fontWeight="900" fill="#059669" fontFamily="monospace">
                              ⇔
                            </text>
                            <rect x="258" y="6" width="98" height="32" rx="7" fill="#ecfdf5" stroke="#059669" strokeWidth="1.5" />
                            <text x="307" y="26" textAnchor="middle" fontSize="11" fontWeight="900" fill="#064e3b" fontFamily="monospace">
                              {q.diagram.right}
                            </text>
                          </svg>
                        </div>
                      )}

                      {q.tableData && q.tableData.length > 0 && (
                        <div className="hidden sm:block overflow-hidden rounded-xl border border-slate-200 bg-white">
                          <table className="w-full table-fixed text-xs sm:text-sm text-left">
                            <thead className="bg-slate-100 text-slate-800 font-extrabold">
                              <tr>
                                <th className="w-16 px-3 py-2">{t.colStep}</th>
                                <th className="w-1/2 px-3 py-2">{t.colOp}</th>
                                <th className="px-3 py-2">{t.colRes}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 font-mono">
                              {q.tableData.map((row) => (
                                <tr key={row.step}>
                                  <td className="px-3 py-2 font-bold text-indigo-700 break-words [overflow-wrap:anywhere]">
                                    {row.step}
                                  </td>
                                  <td className="px-3 py-2 font-sans text-slate-700 break-words [overflow-wrap:anywhere]">
                                    {row.op}
                                  </td>
                                  <td className="px-3 py-2 font-bold text-slate-900 break-words [overflow-wrap:anywhere]">
                                    <span className="inline-flex flex-wrap items-center gap-1.5">
                                      {row.res}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      </div>

      {/* Sticky Bottom Score Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 shadow-xl">
        <div className="w-full max-w-[1920px] 2xl:max-w-[2560px] 4k:max-w-[3840px] 8k:max-w-[5120px] mx-auto px-3 sm:px-6 lg:px-12 2xl:px-16 4k:px-24 8k:px-32 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-sm sm:text-base font-extrabold text-slate-800">
            <span>
              {t.answeredLabel}: {answeredCount} / {questions.length}
            </span>
            {submitted && (
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-100 text-emerald-950 px-3.5 py-1 text-sm font-black">
                {t.scoreLabel}: {score} / {questions.length} ({pct}%)
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleCheck}
            className="rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black px-6 py-2.5 text-sm sm:text-base shadow transition-all cursor-pointer"
          >
            {toCleanUppercase(t.checkBtn)}
          </button>
        </div>
      </div>
    </Layout>
  );
}