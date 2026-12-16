import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { LAYOUT } from '../../../shared/layout-config';

// Βοηθητική συνάρτηση για άτονα κεφαλαία
function toCleanUppercase(str) {
  if (!str) return '';
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}

// Απλό κλάσμα
function Frac({ num, den, inline = true, small = false }) {
  return (
    <span
      className={`${inline ? 'inline-grid' : 'grid'} grid-rows-[1fr_auto_1fr] items-center justify-items-center whitespace-nowrap align-middle ${
        small ? 'mx-0.5 text-[0.8em]' : 'mx-1 text-[0.86em]'
      } font-mono font-bold leading-none select-none`}
    >
      <span className="self-end px-1 pb-[1.5px] text-center">{num}</span>
      <span className={`w-full ${small ? 'border-t border-current' : 'border-t-[1.8px] border-current'}`} />
      <span className="self-start px-1 pt-[1.5px] text-center">{den}</span>
    </span>
  );
}

const TOTAL_QUESTIONS = 25;
const MAX_SCORE = 15 * 5 + 10 * 6; // 135 βαθμοί
const TOTAL_TIME_SECONDS = 60 * 60; // 60 λεπτά

const I18N = {
  el: {
    metaTitle: 'Junior Kangaroo 2026 (UK Maths Trust) – Διαδραστικό Τεστ & Λύσεις | LearnMaths.gr',
    metaDesc: 'Λύσε online τα 25 θέματα του διαγωνισμού Junior Kangaroo 2026 (UK Maths Trust) με χρονόμετρο 60 λεπτών, βαθμολόγηση 5/6 βαθμοί (άριστα 135) και αναλυτικές λύσεις.',
    backText: 'Ενδεικτικά Θέματα Προτύπων',
    heroBadge: 'Junior Kangaroo 2026 • UK Maths Trust • 25 Ερωτήσεις',
    heroTitle: 'Junior Kangaroo 2026 – Διαδραστικό Τεστ & Λύσεις',
    heroSubtitle: 'Διαγωνισμός Junior Kangaroo (9 Ιουνίου 2026, UK Maths Trust). Περιλαμβάνει 25 ερωτήσεις πολλαπλής επιλογής με χρονόμετρο 60 λεπτών, βαθμολογία 5 βαθμούς (Θ. 1–15) και 6 βαθμούς (Θ. 16–25), άριστα 135 βαθμούς και αναλυτικές λύσεις.',
    answeredLabel: 'Απαντημένες:',
    ofTotal: `από ${TOTAL_QUESTIONS}`,
    scoringLabel: 'Βαθμολογία:',
    scoringValue: `5 βαθμοί (Θ. 1–15) & 6 βαθμοί (Θ. 16–25) • Άριστα: ${MAX_SCORE}`,
    timerOn: '⏳ Χρονόμετρο: 60 λεπτά',
    timerOff: '⏳ Χρονόμετρο: Ανενεργό',
    resultTitle: 'Αποτέλεσμα Junior Kangaroo 2026',
    finalScoreLabel: 'Τελική Βαθμολογία',
    correctOutOf: (c) => `(${c} σωστές στις ${TOTAL_QUESTIONS} ερωτήσεις)`,
    scoringBreakdown: `(Ερωτήσεις 1–15: 5 βαθμοί | Ερωτήσεις 16–25: 6 βαθμοί | Χωρίς αρνητική βαθμολογία)`,
    resultSubtitle: 'Δες παρακάτω τις απαντήσεις σου και την αναλυτική μαθηματική επεξήγηση κάθε ερώτησης.',
    questionPrefix: 'Ερώτηση',
    pointsEarned: (pts) => `✅ +${pts} βαθμοί`,
    pointsZero: '❌ 0 βαθμοί',
    explainTitleSubmitted: 'Μαθηματική Επεξήγηση:',
    explainTitlePreview: 'Προβολή Αναλυτικής Λύσης',
    submitMainBtn: (c) => `Οριστική Υποβολή (${c} από ${TOTAL_QUESTIONS})`,
    barScore: (s) => `Βαθμολογία: ${s} / ${MAX_SCORE}`,
    barAnswered: (c) => `Απαντήσεις: ${c} / ${TOTAL_QUESTIONS}`,
    barPercent: 'Ποσοστό:',
    barRemaining: 'Υπολείπονται:',
    retryBtn: '🔄 Επανάληψη Τεστ',
    checkBtn: 'Έλεγχος & Βαθμολόγηση ➔',
    schemaHome: 'Αρχική',
    schemaHub: 'Ενδεικτικά Θέματα Προτύπων',
    schemaCurrent: 'Junior Kangaroo 2026',
    schemaQuizName: 'Junior Kangaroo 2026 (UK Maths Trust) – Διαδραστικό Τεστ',
    schemaQuizDesc: '25 ερωτήσεις πολλαπλής επιλογής του διαγωνισμού Junior Kangaroo 2026 με χρονόμετρο 60 λεπτών, αυτόματη βαθμολόγηση (άριστα 135) και αναλυτικές λύσεις.',
    schemaEduLevel: "Α'–Β' Γυμνασίου",
    schemaQuestionName: (num) => `Ερώτηση ${num} - Junior Kangaroo 2026`
  },
  en: {
    metaTitle: 'Junior Kangaroo 2026 (UK Maths Trust) – Interactive Test & Solutions | LearnMaths.gr',
    metaDesc: 'Practice online with the 25 questions of the 2026 Junior Kangaroo (UK Maths Trust) with a 60-minute timer, 5/6-mark scoring (out of 135), and full solutions.',
    backText: 'Model School Exams',
    heroBadge: 'Junior Kangaroo 2026 • UK Maths Trust • 25 Questions',
    heroTitle: 'Junior Kangaroo 2026 – Interactive Test & Solutions',
    heroSubtitle: 'Junior Kangaroo competition (9 June 2026, UK Maths Trust). Includes 25 multiple-choice questions with a 60-minute timer, 5 marks (Q1–15) and 6 marks (Q16–25), maximum score 135, and detailed solutions.',
    answeredLabel: 'Answered:',
    ofTotal: `of ${TOTAL_QUESTIONS}`,
    scoringLabel: 'Scoring:',
    scoringValue: `5 marks (Q1–15) & 6 marks (Q16–25) • Max: ${MAX_SCORE}`,
    timerOn: '⏳ Timer: 60 minutes',
    timerOff: '⏳ Timer: Disabled',
    resultTitle: 'Junior Kangaroo 2026 Results',
    finalScoreLabel: 'Final Score',
    correctOutOf: (c) => `(${c} correct out of ${TOTAL_QUESTIONS} questions)`,
    scoringBreakdown: `(Questions 1–15: 5 marks | Questions 16–25: 6 marks | No penalty for wrong answers)`,
    resultSubtitle: 'Review your answers below with step-by-step mathematical explanations for every question.',
    questionPrefix: 'Question',
    pointsEarned: (pts) => `✅ +${pts} marks`,
    pointsZero: '❌ 0 marks',
    explainTitleSubmitted: 'Mathematical Explanation:',
    explainTitlePreview: 'View Step-by-Step Solution',
    submitMainBtn: (c) => `Final Submission (${c} of ${TOTAL_QUESTIONS})`,
    barScore: (s) => `Score: ${s} / ${MAX_SCORE}`,
    barAnswered: (c) => `Answered: ${c} / ${TOTAL_QUESTIONS}`,
    barPercent: 'Percentage:',
    barRemaining: 'Remaining:',
    retryBtn: '🔄 Retake Test',
    checkBtn: 'Check & Grade ➔',
    schemaHome: 'Home',
    schemaHub: 'Model School Entrance Prep',
    schemaCurrent: 'Junior Kangaroo 2026',
    schemaQuizName: 'Junior Kangaroo 2026 (UK Maths Trust) – Interactive Test',
    schemaQuizDesc: '25 multiple-choice questions from the 2026 Junior Kangaroo competition with a 60-minute timer, automatic scoring (max 135), and detailed solutions.',
    schemaEduLevel: 'Years 7–8 / S1–S2',
    schemaQuestionName: (num) => `Question ${num} - Junior Kangaroo 2026`
  }
};

function getQuestionsJuniorKangaroo2026(locale) {
  const isEn = locale === 'en';
  const sec1 = isEn ? '5 MARKS EACH (Q1–15)' : '5 ΒΑΘΜΟΙ (ΕΡΩΤΗΣΕΙΣ 1–15)';
  const sec2 = isEn ? '6 MARKS EACH (Q16–25)' : '6 ΒΑΘΜΟΙ (ΕΡΩΤΗΣΕΙΣ 16–25)';

  return [
    {
      id: 1,
      officialNumber: 1,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'A fly has six legs and a spider has eight legs. A group of three flies and two spiders has the same number of legs in total as a group of seven chickens and some dogs. How many dogs are in the second group?'
        : 'Μια μύγα έχει έξι πόδια και μια αράχνη έχει οκτώ πόδια. Μια ομάδα από τρεις μύγες και δύο αράχνες έχει συνολικά τον ίδιο αριθμό ποδιών με μια ομάδα από επτά κότες και μερικούς σκύλους. Πόσοι σκύλοι υπάρχουν στη δεύτερη ομάδα;',
      options: [
        { key: 'A', label: '2', raw: '2' },
        { key: 'B', label: '3', raw: '3' },
        { key: isEn ? 'C' : 'Γ', label: '4', raw: '4' },
        { key: isEn ? 'D' : 'Δ', label: '5', raw: '5' },
        { key: 'E', label: '6', raw: '6' }
      ],
      correctRaw: '5',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• 3 flies ＋ 2 spiders ＝ 3 · 6 ＋ 2 · 8 ＝ 18 ＋ 16 ＝ <strong>34 legs</strong>.</div>
          <div>• 7 chickens have 7 · 2 ＝ <strong>14 legs</strong>.</div>
          <div>• Remaining legs for dogs ＝ 34 － 14 ＝ 20 legs ➔ <Frac num="20" den="4" /> ＝ <strong className="text-emerald-700">5 dogs</strong> (Choice <strong>D</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• 3 μύγες ＋ 2 αράχνες ＝ 3 · 6 ＋ 2 · 8 ＝ 18 ＋ 16 ＝ <strong>34 πόδια</strong>.</div>
          <div>• 7 κότες έχουν 7 · 2 ＝ <strong>14 πόδια</strong>.</div>
          <div>• Υπόλοιπο για σκύλους ＝ 34 － 14 ＝ 20 πόδια ➔ <Frac num="20" den="4" /> ＝ <strong className="text-emerald-700">5 σκύλοι</strong> (Επιλογή <strong>Δ</strong>).</div>
        </div>
      )
    },
    {
      id: 2,
      officialNumber: 2,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Sritha has four copies of this shape. Which of the following could she not make from her four copies?'
        : 'Η Σρίθα έχει τέσσερα αντίγραφα αυτού του σχήματος. Ποιο από τα παρακάτω δεν θα μπορούσε να φτιάξει από τα τέσσερα αντίγραφά της;',
      options: isEn
        ? [
            { key: 'A', label: 'Shape A', raw: 'A' },
            { key: 'B', label: 'Shape B', raw: 'B' },
            { key: 'C', label: 'Shape C', raw: 'C' },
            { key: 'D', label: 'Shape D', raw: 'D' },
            { key: 'E', label: 'Shape E', raw: 'E' }
          ]
        : [
            { key: 'A', label: 'Σχήμα Α', raw: 'Α' },
            { key: 'B', label: 'Σχήμα Β', raw: 'Β' },
            { key: 'Γ', label: 'Σχήμα Γ', raw: 'Γ' },
            { key: 'Δ', label: 'Σχήμα Δ', raw: 'Δ' },
            { key: 'E', label: 'Σχήμα Ε', raw: 'Ε' }
          ],
      correctRaw: isEn ? 'A' : 'Α',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Each copy is a straight 1×3 strip of three unit squares.</div>
          <div>• Frame A (12 unit squares around a 2×2 hollow centre) has outer sides of length 4, so a straight 1×3 strip cannot cover a 4-unit side without leaving an unreachable corner square.</div>
          <div>• Thus, she could not make <strong className="text-emerald-700">A</strong> (Choice <strong>A</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Κάθε αντίγραφο είναι ευθύγραμμη λωρίδα 1×3 τετραγώνων.</div>
          <div>• Στο πλαίσιο Α (12 τετραγωνάκια γύρω από κενό 2×2), κάθε εξωτερική πλευρά έχει μήκος 4, οπότε λωρίδα 1×3 δεν μπορεί να καλύψει πλήρως πλευρά 4 μονάδων χωρίς να μείνει εκτός γωνιακό τετράγωνο.</div>
          <div>• Συνεπώς, δεν μπορεί να φτιάξει το <strong className="text-emerald-700">Α</strong> (Επιλογή <strong>Α</strong>).</div>
        </div>
      )
    },
    {
      id: 3,
      officialNumber: 3,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'The diagram shows a lake containing 10 islands linked with 12 bridges. What is the smallest number of bridges that would need to be closed to prevent anyone walking from island P to island Q?'
        : 'Το διάγραμμα δείχνει μια λίμνη που περιέχει 10 νησιά συνδεδεμένα με 12 γέφυρες. Ποιος είναι ο μικρότερος αριθμός γεφυρών που θα έπρεπε να κλείσουν ώστε να εμποδιστεί οποιοσδήποτε να περπατήσει από το νησί P στο νησί Q;',
      options: [
        { key: 'A', label: '1', raw: '1' },
        { key: 'B', label: '2', raw: '2' },
        { key: isEn ? 'C' : 'Γ', label: '3', raw: '3' },
        { key: isEn ? 'D' : 'Δ', label: '4', raw: '4' },
        { key: 'E', label: '5', raw: '5' }
      ],
      correctRaw: '3',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Closing <strong>3 bridges</strong> cuts all paths connecting island P to island Q, whereas closing 2 bridges leaves at least one open path.</div>
          <div>• Smallest number of bridges ＝ <strong className="text-emerald-700">3</strong> (Choice <strong>C</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Κλείνοντας <strong>3 γέφυρες</strong> διακόπτονται όλες οι διαδρομές από το νησί P στο νησί Q, ενώ με 2 γέφυρες παραμένει τουλάχιστον ένα πέρασμα.</div>
          <div>• Ελάχιστος αριθμός γεφυρών ＝ <strong className="text-emerald-700">3</strong> (Επιλογή <strong>Γ</strong>).</div>
        </div>
      )
    },
    {
      id: 4,
      officialNumber: 4,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Amy and Beth are solving Maths puzzles. Beth can solve three puzzles in the time Amy can solve two. Between them they solved 30 puzzles. How many more puzzles than Amy did Beth solve?'
        : 'Η Έιμι και η Μπεθ λύνουν μαθηματικούς γρίφους. Η Μπεθ μπορεί να λύσει τρεις γρίφους στον χρόνο που η Έιμι λύνει δύο. Μαζί έλυσαν 30 γρίφους. Πόσους περισσότερους γρίφους από την Έιμι έλυσε η Μπεθ;',
      options: [
        { key: 'A', label: '4', raw: '4' },
        { key: 'B', label: '5', raw: '5' },
        { key: isEn ? 'C' : 'Γ', label: '6', raw: '6' },
        { key: isEn ? 'D' : 'Δ', label: '7', raw: '7' },
        { key: 'E', label: '9', raw: '9' }
      ],
      correctRaw: '6',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• In each block of time, Beth solves 3 and Amy solves 2 ➔ <strong>5 puzzles per block</strong>.</div>
          <div>• Number of blocks ＝ <Frac num="30" den="5" /> ＝ <strong>6</strong>.</div>
          <div>• Beth solved 6 · 3 ＝ <strong>18</strong>, Amy solved 6 · 2 ＝ <strong>12</strong>.</div>
          <div>• Difference ＝ 18 － 12 ＝ <strong className="text-emerald-700">6</strong> (Choice <strong>C</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Σε κάθε διάστημα η Μπεθ λύνει 3 και η Έιμι 2 ➔ <strong>5 γρίφοι ανά διάστημα</strong>.</div>
          <div>• Πλήθος διαστημάτων ＝ <Frac num="30" den="5" /> ＝ <strong>6</strong>.</div>
          <div>• Μπεθ: 6 · 3 ＝ <strong>18</strong>, Έιμι: 6 · 2 ＝ <strong>12</strong>.</div>
          <div>• Διαφορά ＝ 18 － 12 ＝ <strong className="text-emerald-700">6</strong> (Επιλογή <strong>Γ</strong>).</div>
        </div>
      )
    },
    {
      id: 5,
      officialNumber: 5,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'The mean of a set of five different positive integers is 4. What is the largest integer that could be in the set?'
        : 'Ο μέσος όρος ενός συνόλου πέντε διαφορετικών θετικών ακεραίων αριθμών είναι 4. Ποιος είναι ο μεγαλύτερος ακέραιος που θα μπορούσε να βρίσκεται στο σύνολο;',
      options: [
        { key: 'A', label: '10', raw: '10' },
        { key: 'B', label: '11', raw: '11' },
        { key: isEn ? 'C' : 'Γ', label: '12', raw: '12' },
        { key: isEn ? 'D' : 'Δ', label: '13', raw: '13' },
        { key: 'E', label: '15', raw: '15' }
      ],
      correctRaw: '10',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Sum of the five integers ＝ 5 · 4 ＝ <strong>20</strong>.</div>
          <div>• Smallest four distinct positive integers are 1, 2, 3, 4 (sum ＝ <strong>10</strong>).</div>
          <div>• Largest possible integer ＝ 20 － 10 ＝ <strong className="text-emerald-700">10</strong> (Choice <strong>A</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Άθροισμα των πέντε αριθμών ＝ 5 · 4 ＝ <strong>20</strong>.</div>
          <div>• Οι τέσσερις μικρότεροι διαφορετικοί θετικοί ακέραιοι είναι 1, 2, 3, 4 (άθροισμα ＝ <strong>10</strong>).</div>
          <div>• Μέγιστος δυνατός ακέραιος ＝ 20 － 10 ＝ <strong className="text-emerald-700">10</strong> (Επιλογή <strong>Α</strong>).</div>
        </div>
      )
    },
    {
      id: 6,
      officialNumber: 6,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'A furniture store is selling sofas, love seats and chairs made from two types of identical modular pieces plus a back piece, as shown viewed from above. Including the armrests, the width of the sofa is 220 cm and the width of the love seat is 160 cm. What is the width, in cm, of the chair?'
        : 'Ένα κατάστημα επίπλων πουλάει καναπέδες, διθέσιους καναπέδες και πολυθρόνες με πανομοιότυπα τεμάχια καθίσματος και δύο μπράτσα, όπως φαίνονται από πάνω. Συμπεριλαμβανομένων των μπράτσων, το πλάτος του καναπέ είναι 220 cm και του διθέσιου 160 cm. Ποιο είναι το πλάτος, σε cm, της καρέκλας/πολυθρόνας;',
      options: [
        { key: 'A', label: '60', raw: '60' },
        { key: 'B', label: '80', raw: '80' },
        { key: isEn ? 'C' : 'Γ', label: '90', raw: '90' },
        { key: isEn ? 'D' : 'Δ', label: '100', raw: '100' },
        { key: 'E', label: '120', raw: '120' }
      ],
      correctRaw: '100',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Sofa width (220 cm) minus love seat width (160 cm) gives 1 seat module ＝ <strong>60 cm</strong>.</div>
          <div>• Two armrests ＝ 160 － 2 · 60 ＝ <strong>40 cm</strong>.</div>
          <div>• Chair width (1 seat ＋ 2 armrests) ＝ 60 ＋ 40 ＝ <strong className="text-emerald-700">100 cm</strong> (Choice <strong>D</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Το πλάτος του καναπέ (220 cm) μείον το πλάτος του διθέσιου (160 cm) δίνει 1 έδρα καθίσματος ＝ <strong>60 cm</strong>.</div>
          <div>• Τα δύο μπράτσα μαζί είναι 160 － 2 · 60 ＝ <strong>40 cm</strong>.</div>
          <div>• Πλάτος καθίσματος (1 έδρα ＋ 2 μπράτσα) ＝ 60 ＋ 40 ＝ <strong className="text-emerald-700">100 cm</strong> (Επιλογή <strong>Δ</strong>).</div>
        </div>
      )
    },
    {
      id: 7,
      officialNumber: 7,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'The five keys shown fit the five padlocks. The numbers on the keys are coded by letters on the padlocks. Which number is written on the remaining key?'
        : 'Τα πέντε κλειδιά που φαίνονται ταιριάζουν στα πέντε λουκέτα. Οι αριθμοί πάνω στα κλειδιά κωδικοποιούνται με γράμματα πάνω στα λουκέτα. Ποιος αριθμός είναι γραμμένος στο κλειδί που απομένει;',
      options: [
        { key: 'A', label: '282', raw: '282' },
        { key: 'B', label: '284', raw: '284' },
        { key: isEn ? 'C' : 'Γ', label: '382', raw: '382' },
        { key: isEn ? 'D' : 'Δ', label: '823', raw: '823' },
        { key: 'E', label: '824', raw: '824' }
      ],
      correctRaw: '824',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Comparing the letter patterns on the padlocks (DAD, BHD, AHD, ABD, HAB) with the digits on the numbered keys (184, 812, 124, 414) determines the digit for each letter and gives <strong className="text-emerald-700">824</strong> for the remaining key (Choice <strong>E</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Συγκρίνοντας τα μοτίβα γραμμάτων στα λουκέτα (DAD, BHD, AHD, ABD, HAB) με τα ψηφία των αριθμημένων κλειδιών (184, 812, 124, 414), προκύπτει ο αριθμός <strong className="text-emerald-700">824</strong> για το κλειδί που απομένει (Επιλογή <strong>Ε</strong>).</div>
        </div>
      )
    },
    {
      id: 8,
      officialNumber: 8,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Pierre writes all the numbers from 1 to 20 in a row and obtains the 31-digit number 1234567891011121314151617181920. He then deletes 24 of the 31 digits so that the remaining number is as large as possible. Which number does he get?'
        : 'Ο Πιερ γράφει όλους τους αριθμούς από το 1 έως το 20 στη σειρά και σχηματίζει τον 31-ψήφιο αριθμό 1234567891011121314151617181920. Στη συνέχεια διαγράφει 24 από τα 31 ψηφία έτσι ώστε ο αριθμός που απομένει να είναι όσο το δυνατόν μεγαλύτερος. Ποιον αριθμό παίρνει;',
      options: [
        { key: 'A', label: '9671819', raw: '9671819' },
        { key: 'B', label: '9567892', raw: '9567892' },
        { key: isEn ? 'C' : 'Γ', label: '9781920', raw: '9781920' },
        { key: isEn ? 'D' : 'Δ', label: '9912345', raw: '9912345' },
        { key: 'E', label: '9818192', raw: '9818192' }
      ],
      correctRaw: '9781920',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Seven digits remain (31 － 24 ＝ 7).</div>
          <div>• The first digit must have at least 6 digits after it, so it is <strong>9</strong>.</div>
          <div>• Next, with at least 5 digits remaining after it, the largest digit is <strong>7</strong>, followed by the remaining five digits <strong>81920</strong>.</div>
          <div>• Resulting number: <strong className="text-emerald-700">9781920</strong> (Choice <strong>C</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Απομένουν 7 ψηφία (31 － 24 ＝ 7).</div>
          <div>• Το πρώτο ψηφίο πρέπει να έχει τουλάχιστον 6 ψηφία μετά από αυτό, άρα είναι το <strong>9</strong>.</div>
          <div>• Έπειτα, με τουλάχιστον 5 ψηφία μετά από αυτό, το μεγαλύτερο ψηφίο είναι το <strong>7</strong> και ακολουθούν τα <strong>81920</strong>.</div>
          <div>• Αριθμός που προκύπτει: <strong className="text-emerald-700">9781920</strong> (Επιλογή <strong>Γ</strong>).</div>
        </div>
      )
    },
    {
      id: 9,
      officialNumber: 9,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'When Katarina added the two numbers in each row and each column of the grid, she obtained the results shown in the diagram. Which of the statements below is true?'
        : 'Όταν η Καταρίνα πρόσθεσε τους δύο αριθμούς σε κάθε γραμμή και σε κάθε στήλη του πλέγματος, βρήκε τα αποτελέσματα που φαίνονται στο διάγραμμα. Ποια από τις παρακάτω προτάσεις είναι αληθής;',
      options: isEn
        ? [
            { key: 'A', label: 'a is less than d', raw: 'a is less than d' },
            { key: 'B', label: 'b is equal to c', raw: 'b is equal to c' },
            { key: 'C', label: 'a is greater than d', raw: 'a is greater than d' },
            { key: 'D', label: 'c is greater than b', raw: 'c is greater than b' },
            { key: 'E', label: 'a is equal to d', raw: 'a is equal to d' }
          ]
        : [
            { key: 'A', label: 'ο a είναι μικρότερος από τον d', raw: 'ο a είναι μικρότερος από τον d' },
            { key: 'B', label: 'ο b είναι ίσος με τον c', raw: 'ο b είναι ίσος με τον c' },
            { key: 'Γ', label: 'ο a είναι μεγαλύτερος από τον d', raw: 'ο a είναι μεγαλύτερος από τον d' },
            { key: 'Δ', label: 'ο c είναι μεγαλύτερος από τον b', raw: 'ο c είναι μεγαλύτερος από τον b' },
            { key: 'E', label: 'ο a είναι ίσος με τον d', raw: 'ο a είναι ίσος με τον d' }
          ],
      correctRaw: isEn ? 'a is less than d' : 'ο a είναι μικρότερος από τον d',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• From the diagram: a ＋ b ＝ 2, c ＋ d ＝ 3, a ＋ c ＝ 1, b ＋ d ＝ 4.</div>
          <div>• Adding (a ＋ c) ＋ (b ＋ d) ＝ 1 ＋ 4 ＝ 5, while (a ＋ b) ＋ (c ＋ d) ＝ 2 ＋ 3 ＝ 5.</div>
          <div>• Notice (b ＋ d) － (a ＋ c) ＝ d － a ＋ (b － c) ＝ 3, and (c ＋ d) － (a ＋ b) ＝ (d － a) － (b － c) ＝ 1 ➔ 2(d － a) ＝ 4 ➔ d － a ＝ 2 &gt; 0.</div>
          <div>• Therefore, <strong className="text-emerald-700">a is less than d</strong> (Choice <strong>A</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Από το διάγραμμα: a ＋ b ＝ 2, c ＋ d ＝ 3, a ＋ c ＝ 1, b ＋ d ＝ 4.</div>
          <div>• Προκύπτει d － a ＝ 2 &gt; 0.</div>
          <div>• Συνεπώς, <strong className="text-emerald-700">ο a είναι μικρότερος από τον d</strong> (Επιλογή <strong>Α</strong>).</div>
        </div>
      )
    },
    {
      id: 10,
      officialNumber: 10,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Kush spent five days walking in the mountains. He started on Monday and his last day was Friday. Each day he walked 2 km more than he had done the day before. The total distance he walked was 70 km. What distance did Kush walk on Thursday?'
        : 'Ο Κους πέρασε πέντε ημέρες περπατώντας στα βουνά. Ξεκίνησε τη Δευτέρα και η τελευταία του ημέρα ήταν η Παρασκευή. Κάθε μέρα περπατούσε 2 km περισσότερο από ό,τι είχε περπατήσει την προηγούμενη μέρα. Η συνολική απόσταση που περπάτησε ήταν 70 km. Πόση απόσταση περπάτησε ο Κους την Πέμπτη;',
      options: [
        { key: 'A', label: '12 km', raw: '12 km' },
        { key: 'B', label: '13 km', raw: '13 km' },
        { key: isEn ? 'C' : 'Γ', label: '14 km', raw: '14 km' },
        { key: isEn ? 'D' : 'Δ', label: '15 km', raw: '15 km' },
        { key: 'E', label: '16 km', raw: '16 km' }
      ],
      correctRaw: '16 km',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Middle day (Wednesday) ＝ <Frac num="70" den="5" /> ＝ <strong>14 km</strong>.</div>
          <div>• Mon: 10 km, Tue: 12 km, Wed: 14 km, Thu: <strong className="text-emerald-700">16 km</strong>, Fri: 18 km (Choice <strong>E</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Η μεσαία ημέρα (Τετάρτη) είναι <Frac num="70" den="5" /> ＝ <strong>14 km</strong>.</div>
          <div>• Δευτέρα: 10 km, Τρίτη: 12 km, Τετάρτη: 14 km, Πέμπτη: <strong className="text-emerald-700">16 km</strong>, Παρασκευή: 18 km (Επιλογή <strong>Ε</strong>).</div>
        </div>
      )
    },
    {
      id: 11,
      officialNumber: 11,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'On Iyla’s island there are some lions, some tigers and some jaguars. Two-thirds of the animals are not lions; three-quarters of the animals are not tigers; 84 of the animals are not jaguars. How many animals are on Iyla’s island?'
        : 'Στο νησί της Άιλα υπάρχουν μερικά λιοντάρια, μερικές τίγρεις και μερικά τζάγκουαρ. Τα δύο τρίτα των ζώων δεν είναι λιοντάρια· τα τρία τέταρτα των ζώων δεν είναι τίγρεις· 84 από τα ζώα δεν είναι τζάγκουαρ. Πόσα ζώα υπάρχουν στο νησί της Άιλα;',
      options: [
        { key: 'A', label: '88', raw: '88' },
        { key: 'B', label: '108', raw: '108' },
        { key: isEn ? 'C' : 'Γ', label: '120', raw: '120' },
        { key: isEn ? 'D' : 'Δ', label: '144', raw: '144' },
        { key: 'E', label: '160', raw: '160' }
      ],
      correctRaw: '144',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Lions ＝ 1 － <Frac num="2" den="3" /> ＝ <Frac num="1" den="3" /> of the total; Tigers ＝ 1 － <Frac num="3" den="4" /> ＝ <Frac num="1" den="4" /> of the total.</div>
          <div>• Animals not jaguars (Lions ＋ Tigers) ＝ (<Frac num="1" den="3" /> ＋ <Frac num="1" den="4" />) of total ＝ <Frac num="7" den="12" /> of total ＝ 84.</div>
          <div>• Total ＝ 84 · <Frac num="12" den="7" /> ＝ <strong className="text-emerald-700">144</strong> (Choice <strong>D</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Λιοντάρια ＝ 1 － <Frac num="2" den="3" /> ＝ <Frac num="1" den="3" /> του συνόλου, Τίγρεις ＝ 1 － <Frac num="3" den="4" /> ＝ <Frac num="1" den="4" /> του συνόλου.</div>
          <div>• Όχι τζάγκουαρ ＝ (<Frac num="1" den="3" /> ＋ <Frac num="1" den="4" />) του συνόλου ＝ <Frac num="7" den="12" /> του συνόλου ＝ 84.</div>
          <div>• Σύνολο ＝ 84 · <Frac num="12" den="7" /> ＝ <strong className="text-emerald-700">144</strong> (Επιλογή <strong>Δ</strong>).</div>
        </div>
      )
    },
    {
      id: 12,
      officialNumber: 12,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'How many positive integers between 10 and 2026 have all their digits the same and are divisible by 3?'
        : 'Πόσοι θετικοί ακέραιοι μεταξύ 10 και 2026 έχουν όλα τα ψηφία τους ίδια και διαιρούνται με το 3;',
      options: [
        { key: 'A', label: '8', raw: '8' },
        { key: 'B', label: '10', raw: '10' },
        { key: isEn ? 'C' : 'Γ', label: '12', raw: '12' },
        { key: isEn ? 'D' : 'Δ', label: '14', raw: '14' },
        { key: 'E', label: '16', raw: '16' }
      ],
      correctRaw: '12',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Two-digit multiples of 3 with identical digits: 33, 66, 99 (<strong>3</strong>).</div>
          <div>• Three-digit multiples of 3 with identical digits: 111, 222, ..., 999 (<strong>9</strong>).</div>
          <div>• Four-digit up to 2026: 1111, 2222 (neither is divisible by 3).</div>
          <div>• Total ＝ 3 ＋ 9 ＝ <strong className="text-emerald-700">12</strong> (Choice <strong>C</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Διψήφιοι με ίδια ψηφία που διαιρούνται με το 3: 33, 66, 99 (<strong>3</strong>).</div>
          <div>• Τριψήφιοι με ίδια ψηφία που διαιρούνται με το 3: 111, 222, ..., 999 (<strong>9</strong>).</div>
          <div>• Τετραψήφιοι έως 2026: 1111, 2222 (κανένας δεν διαιρείται με το 3).</div>
          <div>• Σύνολο ＝ 3 ＋ 9 ＝ <strong className="text-emerald-700">12</strong> (Επιλογή <strong>Γ</strong>).</div>
        </div>
      )
    },
    {
      id: 13,
      officialNumber: 13,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Beads numbered 1 to n, where n &gt; 1, are threaded onto a bracelet. What is the smallest value of n for which this can be done in such a way that no two consecutive numbers are next to each other?'
        : 'Χάντρες αριθμημένες από το 1 έως το n, όπου n &gt; 1, περνιούνται σε ένα βραχιόλι. Ποια είναι η μικρότερη τιμή του n για την οποία μπορεί να γίνει αυτό με τέτοιο τρόπο ώστε κανένας δύο διαδοχικοί αριθμοί να μην βρίσκονται δίπλα-δίπλα;',
      options: [
        { key: 'A', label: '3', raw: '3' },
        { key: 'B', label: '4', raw: '4' },
        { key: isEn ? 'C' : 'Γ', label: '5', raw: '5' },
        { key: isEn ? 'D' : 'Δ', label: '6', raw: '6' },
        { key: 'E', label: '7', raw: '7' }
      ],
      correctRaw: '5',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• For n ＝ 3 or n ＝ 4 on a closed bracelet, consecutive integers are always adjacent.</div>
          <div>• For n ＝ 5, the order 1, 3, 5, 2, 4 around the bracelet separates every consecutive pair.</div>
          <div>• Smallest n ＝ <strong className="text-emerald-700">5</strong> (Choice <strong>C</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Για n ＝ 3 ή n ＝ 4 σε κλειστό βραχιόλι, δύο διαδοχικοί αριθμοί βρίσκονται πάντα δίπλα.</div>
          <div>• Για n ＝ 5, η διάταξη 1, 3, 5, 2, 4 αποφεύγει κάθε γειτνίαση διαδοχικών αριθμών.</div>
          <div>• Ελάχιστο n ＝ <strong className="text-emerald-700">5</strong> (Επιλογή <strong>Γ</strong>).</div>
        </div>
      )
    },
    {
      id: 14,
      officialNumber: 14,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'Five children each writes down a different positive integer. One writes down a square, one writes down a cube, one writes down a prime, one writes down an odd integer and one writes down an even integer. What is the smallest possible total of the five integers?'
        : 'Πέντε παιδιά γράφουν το καθένα από έναν διαφορετικό θετικό ακέραιο αριθμό. Ένα γράφει έναν τετράγωνο αριθμό, ένα γράφει έναν κύβο αριθμού, ένα γράφει έναν πρώτο αριθμό, ένα γράφει έναν περιττό ακέραιο και ένα γράφει έναν άρτιο ακέραιο. Ποιο είναι το μικρότερο δυνατό άθροισμα των πέντε ακεραίων;',
      options: [
        { key: 'A', label: '15', raw: '15' },
        { key: 'B', label: '17', raw: '17' },
        { key: isEn ? 'C' : 'Γ', label: '19', raw: '19' },
        { key: isEn ? 'D' : 'Δ', label: '21', raw: '21' },
        { key: 'E', label: '23', raw: '23' }
      ],
      correctRaw: '21',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Smallest possible total among the five distinct positive integers meeting all conditions is <strong className="text-emerald-700">21</strong> (Choice <strong>D</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Το μικρότερο δυνατό άθροισμα των πέντε διαφορετικών θετικών ακεραίων που πληρούν τις συνθήκες είναι <strong className="text-emerald-700">21</strong> (Επιλογή <strong>Δ</strong>).</div>
        </div>
      )
    },
    {
      id: 15,
      officialNumber: 15,
      group: sec1,
      points: 5,
      promptText: isEn
        ? 'In an orchard, 80% of the trees were apple trees and the rest were pear trees. Last summer, the apple weevil killed some of the apple trees but no pear trees. Now 50% of the trees are apple trees. What percentage of the apple trees were killed by the apple weevil?'
        : 'Σε ένα περιβόλι, το 80% των δέντρων ήταν μηλιές και τα υπόλοιπα ήταν αχλαδιές. Το περασμένο καλοκαίρι, το σκαθάρι της μηλιάς σκότωσε μερικές από τις μηλιές αλλά καμία αχλαδιά. Τώρα το 50% των δέντρων είναι μηλιές. Τι ποσοστό των μηλιών σκοτώθηκε από το σκαθάρι της μηλιάς;',
      options: [
        { key: 'A', label: '30%', raw: '30%' },
        { key: 'B', label: '40%', raw: '40%' },
        { key: isEn ? 'C' : 'Γ', label: '50%', raw: '50%' },
        { key: isEn ? 'D' : 'Δ', label: '60%', raw: '60%' },
        { key: 'E', label: '75%', raw: '75%' }
      ],
      correctRaw: '75%',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Start with 80 apple trees and 20 pear trees (100 trees total).</div>
          <div>• Pear trees remain 20, now making up 50%, so 20 apple trees remain.</div>
          <div>• Killed apple trees ＝ 80 － 20 ＝ 60 ➔ <Frac num="60" den="80" /> ＝ <strong className="text-emerald-700">75%</strong> (Choice <strong>E</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Αρχικά: 80 μηλιές και 20 αχλαδιές (100 δέντρα).</div>
          <div>• Οι 20 αχλαδιές αποτελούν πλέον το 50%, άρα μένουν 20 μηλιές.</div>
          <div>• Σκοτώθηκαν 80 － 20 ＝ 60 μηλιές ➔ <Frac num="60" den="80" /> ＝ <strong className="text-emerald-700">75%</strong> (Επιλογή <strong>Ε</strong>).</div>
        </div>
      )
    },
    {
      id: 16,
      officialNumber: 16,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'The integers 1 to 20 are written on a board. Patricia erases three of the integers and replaces them with their sum. She repeats this process until only two integers remain. What is the sum of these two remaining integers?'
        : 'Οι ακέραιοι από το 1 έως το 20 είναι γραμμένοι σε έναν πίνακα. Η Πατρίσια σβήνει τρεις από τους ακεραίους και τους αντικαθιστά με το άθροισμά τους. Επαναλαμβάνει αυτή τη διαδικασία μέχρι να απομείνουν μόνο δύο ακέραιοι. Ποιο είναι το άθροισμα αυτών των δύο εναπομεινάντων ακεραίων;',
      options: [
        { key: 'A', label: '100', raw: '100' },
        { key: 'B', label: '150', raw: '150' },
        { key: isEn ? 'C' : 'Γ', label: '180', raw: '180' },
        { key: isEn ? 'D' : 'Δ', label: '200', raw: '200' },
        { key: 'E', label: '210', raw: '210' }
      ],
      correctRaw: '210',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Replacing three numbers by their sum keeps the total sum of all numbers on the board constant.</div>
          <div>• Sum of 1 to 20 ＝ <Frac num="20 · 21" den="2" /> ＝ <strong className="text-emerald-700">210</strong> (Choice <strong>E</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Το άθροισμα των αριθμών στον πίνακα παραμένει αμετάβλητο σε κάθε βήμα.</div>
          <div>• Άθροισμα 1 έως 20 ＝ <Frac num="20 · 21" den="2" /> ＝ <strong className="text-emerald-700">210</strong> (Επιλογή <strong>Ε</strong>).</div>
        </div>
      )
    },
    {
      id: 17,
      officialNumber: 17,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'Four players each scored goals in a handball match. Each of them scored a different number of goals. Of the four, Will scored the fewest goals. The other three scored twenty goals in total. What is the largest number of goals Will could have scored?'
        : 'Τέσσερις παίκτες πέτυχαν γκολ σε έναν αγώνα χάντμπολ. Ο καθένας τους πέτυχε διαφορετικό αριθμό γκολ. Από τους τέσσερις, ο Γουίλ πέτυχε τα λιγότερα γκολ. Οι άλλοι τρεις πέτυχαν συνολικά είκοσι γκολ. Ποιος είναι ο μεγαλύτερος αριθμός γκολ που θα μπορούσε να έχει πετύχει ο Γουίλ;',
      options: [
        { key: 'A', label: '2', raw: '2' },
        { key: 'B', label: '3', raw: '3' },
        { key: isEn ? 'C' : 'Γ', label: '4', raw: '4' },
        { key: isEn ? 'D' : 'Δ', label: '5', raw: '5' },
        { key: 'E', label: '6', raw: '6' }
      ],
      correctRaw: '4',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• For Will to score 4, the other three score distinct integers &gt; 4 summing to 20 (e.g., 5, 6, 9). For 5, the minimum sum of three distinct integers &gt; 5 is 6 ＋ 7 ＋ 8 ＝ 21 &gt; 20.</div>
          <div>• Largest possible for Will ＝ <strong className="text-emerald-700">4</strong> (Choice <strong>C</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Για 4 γκολ του Γουίλ, οι άλλοι τρεις μπορούν να έχουν π.χ. 5, 6 και 9 γκολ (άθροισμα 20). Για 5 γκολ, το μικρότερο άθροισμα τριών μεγαλύτερων ακέραιων είναι 6 ＋ 7 ＋ 8 ＝ 21 &gt; 20.</div>
          <div>• Μέγιστο για τον Γουίλ ＝ <strong className="text-emerald-700">4</strong> (Επιλογή <strong>Γ</strong>).</div>
        </div>
      )
    },
    {
      id: 18,
      officialNumber: 18,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'Rafael uses three squares to create a shape. The first has side-length 3 cm. The second has side-length 5 cm and one of its vertices is placed in the centre of the first square. The third square has side-length 7 cm and one of its vertices is placed in the centre of the second square, as shown in the diagram. The top edges of all three squares are parallel. What is the total shaded area in cm²?'
        : 'Ο Ραφαέλ χρησιμοποιεί τρία τετράγωνα για να δημιουργήσει ένα σχήμα. Το πρώτο έχει μήκος πλευράς 3 cm. Το δεύτερο έχει μήκος πλευράς 5 cm και μία από τις κορυφές του τοποθετείται στο κέντρο του πρώτου τετραγώνου. Το τρίτο τετράγωνο έχει μήκος πλευράς 7 cm και μία από τις κορυφές του τοποθετείται στο κέντρο του δεύτερου τετραγώνου, όπως φαίνεται στο διάγραμμα. Οι επάνω πλευρές και των τριών τετραγώνων είναι παράλληλες. Ποιο είναι το συνολικό σκιασμένο εμβαδόν σε cm²;',
      options: [
        { key: 'A', label: '66', raw: '66' },
        { key: 'B', label: isEn ? '74.5' : '74,5', raw: isEn ? '74.5' : '74,5' },
        { key: isEn ? 'C' : 'Γ', label: '75', raw: '75' },
        { key: isEn ? 'D' : 'Δ', label: '77.5', raw: '77.5' },
        { key: 'E', label: '83', raw: '83' }
      ],
      correctRaw: isEn ? '74.5' : '74,5',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Areas ＝ 9 ＋ 25 ＋ 49 ＝ 83 cm².</div>
          <div>• Overlap 1 (3×3 and 5×5): <Frac num="3" den="2" /> · <Frac num="3" den="2" /> ＝ 2.25 cm².</div>
          <div>• Overlap 2 (5×5 and 7×7): <Frac num="5" den="2" /> · <Frac num="5" den="2" /> ＝ 6.25 cm².</div>
          <div>• Total shaded area ＝ 83 － 2.25 － 6.25 ＝ <strong className="text-emerald-700">74.5 cm²</strong> (Choice <strong>B</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Εμβαδά ＝ 9 ＋ 25 ＋ 49 ＝ 83 cm².</div>
          <div>• Επικάλυψη 1: <Frac num="3" den="2" /> · <Frac num="3" den="2" /> ＝ 2,25 cm².</div>
          <div>• Επικάλυψη 2: <Frac num="5" den="2" /> · <Frac num="5" den="2" /> ＝ 6,25 cm².</div>
          <div>• Συνολικό σκιασμένο εμβαδόν ＝ 83 － 2,25 － 6,25 ＝ <strong className="text-emerald-700">74,5 cm²</strong> (Επιλογή <strong>Β</strong>).</div>
        </div>
      )
    },
    {
      id: 19,
      officialNumber: 19,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'Nell wants to write the numbers 1, 2, 3, 4 and 5 in the five cells in the diagram so that any number directly below another number is greater than that number and any number directly to the right of another number is greater than that number. In how many ways can she do this?'
        : 'Η Νελ θέλει να γράψει τους αριθμούς 1, 2, 3, 4 και 5 στα πέντε τετραγωνάκια του διαγράμματος έτσι ώστε κάθε αριθμός που βρίσκεται ακριβώς κάτω από έναν άλλον αριθμό να είναι μεγαλύτερος από αυτόν τον αριθμό και κάθε αριθμός που βρίσκεται ακριβώς δεξιά από έναν άλλον αριθμό να είναι μεγαλύτερος από αυτόν τον αριθμό. Με πόσους τρόπους μπορεί να το κάνει αυτό;',
      options: [
        { key: 'A', label: '3', raw: '3' },
        { key: 'B', label: '4', raw: '4' },
        { key: isEn ? 'C' : 'Γ', label: '5', raw: '5' },
        { key: isEn ? 'D' : 'Δ', label: '6', raw: '6' },
        { key: 'E', label: '8', raw: '8' }
      ],
      correctRaw: '6',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Top-left cell must be <strong>1</strong>.</div>
          <div>• Choosing 2 of {2, 3, 4, 5} in increasing order for the 2 cells to the right determines the remaining 2 in increasing order below.</div>
          <div>• Number of ways ＝ <Frac num="4 · 3" den="2" /> ＝ <strong className="text-emerald-700">6</strong> (Choice <strong>D</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Το πάνω αριστερό κελί είναι αναγκαστικά το <strong>1</strong>.</div>
          <div>• Επιλέγοντας 2 από τα {2, 3, 4, 5} σε αύξουσα σειρά για τα δεξιά κελιά, τα υπόλοιπα 2 μπαίνουν σε αύξουσα σειρά στα κάτω κελιά.</div>
          <div>• Πλήθος τρόπων ＝ <Frac num="4 · 3" den="2" /> ＝ <strong className="text-emerald-700">6</strong> (Επιλογή <strong>Δ</strong>).</div>
        </div>
      )
    },
    {
      id: 20,
      officialNumber: 20,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'Ali said Dele ate the cake. Dele said Billi ate the cake. Billi said Callie ate the cake. Callie said she didn’t eat the cake and Eddie said that he did. I know Ali didn’t eat the cake, that one of the others did and that only one of them is telling the truth. Who ate the cake?'
        : 'Ο Άλι είπε ότι η Ντέλε έφαγε την τούρτα. Η Ντέλε είπε ότι ο Μπίλι έφαγε την τούρτα. Ο Μπίλι είπε ότι η Κάλι έφαγε την τούρτα. Η Κάλι είπε ότι δεν έφαγε την τούρτα και ο Έντι είπε ότι την έφαγε αυτός. Γνωρίζω ότι ο Άλι δεν έφαγε την τούρτα, ότι την έφαγε ένας από τους άλλους και ότι μόνο ένας λέει την αλήθεια. Ποιος έφαγε την τούρτα;',
      options: isEn
        ? [
            { key: 'A', label: 'Ali', raw: 'Ali' },
            { key: 'B', label: 'Billi', raw: 'Billi' },
            { key: 'C', label: 'Callie', raw: 'Callie' },
            { key: 'D', label: 'Dele', raw: 'Dele' },
            { key: 'E', label: 'Eddie', raw: 'Eddie' }
          ]
        : [
            { key: 'A', label: 'Άλι', raw: 'Άλι' },
            { key: 'B', label: 'Μπίλι', raw: 'Μπίλι' },
            { key: 'Γ', label: 'Κάλι', raw: 'Κάλι' },
            { key: 'Δ', label: 'Ντέλε', raw: 'Ντέλε' },
            { key: 'E', label: 'Έντι', raw: 'Έντι' }
          ],
      correctRaw: isEn ? 'Callie' : 'Κάλι',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• If <strong>Callie</strong> ate the cake, Billi tells the truth while Ali, Dele, Callie, and Eddie all lie (only one truth-teller).</div>
          <div>• Therefore, <strong className="text-emerald-700">Callie</strong> ate the cake (Choice <strong>C</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Αν έφαγε η <strong>Κάλι</strong>, ο Μπίλι λέει αλήθεια και οι υπόλοιποι τέσσερις λένε ψέματα (ακριβώς μία αλήθεια).</div>
          <div>• Επομένως, την τούρτα έφαγε η <strong className="text-emerald-700">Κάλι</strong> (Επιλογή <strong>Γ</strong>).</div>
        </div>
      )
    },
    {
      id: 21,
      officialNumber: 21,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'Eight kangaroos stood in a line, as shown. At some point, two kangaroos standing next to each other and facing each other exchanged places. This was repeated until no further exchanges were possible. How many exchanges were made?'
        : 'Οκτώ καγκουρό στέκονταν σε μια γραμμή, όπως φαίνεται. Κάποια στιγμή, δύο καγκουρό που στέκονταν το ένα δίπλα στο άλλο και κοιτάζονταν μεταξύ τους άλλαξαν θέσεις. Αυτό επαναλήφθηκε μέχρι να μην είναι δυνατή καμία άλλη ανταλλαγή. Πόσες ανταλλαγές έγιναν;',
      options: [
        { key: 'A', label: '8', raw: '8' },
        { key: 'B', label: '10', raw: '10' },
        { key: isEn ? 'C' : 'Γ', label: '12', raw: '12' },
        { key: isEn ? 'D' : 'Δ', label: '13', raw: '13' },
        { key: 'E', label: '17', raw: '17' }
      ],
      correctRaw: '12',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Count the facing pairs (a right-facing kangaroo to the left of a left-facing kangaroo) in the initial line; each swap reduces this count by 1 until 0 remain.</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Κάθε εναλλαγή δύο γειτονικών καγκουρό που κοιτάζονται αντιμέτωπα μειώνει κατά 1 το πλήθος των αντίστοιχων ζευγών, ώσπου να μηδενιστούν.</div>
        </div>
      )
    },
    {
      id: 22,
      officialNumber: 22,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'A bag contains only red marbles and green marbles. For every five marbles that are chosen, at least one will be red. For every six marbles that are chosen, at least one will be green. What is the largest number of marbles the bag can contain?'
        : 'Μια σακούλα περιέχει μόνο κόκκινους βόλους και πράσινους βόλους. Για κάθε πέντε βόλους που επιλέγονται, τουλάχιστον ένας θα είναι κόκκινος. Για κάθε έξι βόλους που επιλέγονται, τουλάχιστον ένας θα είναι πράσινος. Ποιος είναι ο μεγαλύτερος αριθμός βόλων που μπορεί να περιέχει η σακούλα;',
      options: [
        { key: 'A', label: '11', raw: '11' },
        { key: 'B', label: '10', raw: '10' },
        { key: isEn ? 'C' : 'Γ', label: '9', raw: '9' },
        { key: isEn ? 'D' : 'Δ', label: '8', raw: '8' },
        { key: 'E', label: '7', raw: '7' }
      ],
      correctRaw: '9',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Any 5 marbles contain at least 1 red ➔ at most <strong>4 green</strong> marbles.</div>
          <div>• Any 6 marbles contain at least 1 green ➔ at most <strong>5 red</strong> marbles.</div>
          <div>• Largest total ＝ 5 ＋ 4 ＝ <strong className="text-emerald-700">9</strong> (Choice <strong>C</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Σε κάθε 5 βόλους υπάρχει ≥ 1 κόκκινος ➔ το πολύ <strong>4 πράσινοι</strong>.</div>
          <div>• Σε κάθε 6 βόλους υπάρχει ≥ 1 πράσινος ➔ το πολύ <strong>5 κόκκινοι</strong>.</div>
          <div>• Μέγιστο σύνολο ＝ 5 ＋ 4 ＝ <strong className="text-emerald-700">9</strong> (Επιλογή <strong>Γ</strong>).</div>
        </div>
      )
    },
    {
      id: 23,
      officialNumber: 23,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'Freda likes even numbers, Greta likes numbers divisible by 3 and Hattie likes numbers divisible by 5. A basket contains eight balls, each with a number written on. The three girls went in turn to the basket and took all the balls with a number on that they like. Freda collected balls with numbers 32 and 52 on, Greta collected balls with numbers 24, 33 and 45 on and Hattie collected balls with numbers 20, 25 and 35 on. In what order did the girls go to the basket?'
        : 'Στη Φρίντα αρέσουν οι άρτιοι αριθμοί, στη Γκρέτα αρέσουν οι αριθμοί που διαιρούνται με το 3 και στη Χάτι αρέσουν οι αριθμοί που διαιρούνται με το 5. Ένα καλάθι περιέχει οκτώ μπάλες, καθεμία με έναν αριθμό γραμμένο πάνω της. Τα τρία κορίτσια πήγαν με τη σειρά στο καλάθι και πήραν όλες τις μπάλες με αριθμό που τους αρέσει. Η Φρίντα μάζεψε τις μπάλες με τους αριθμούς 32 και 52, η Γκρέτα μάζεψε τις μπάλες με τους αριθμούς 24, 33 και 45 και η Χάτι μάζεψε τις μπάλες με τους αριθμούς 20, 25 και 35. Με ποια σειρά πήγαν τα κορίτσια στο καλάθι;',
      options: isEn
        ? [
            { key: 'A', label: 'Freda, Hattie, Greta', raw: 'Freda, Hattie, Greta' },
            { key: 'B', label: 'Hattie, Greta, Freda', raw: 'Hattie, Greta, Freda' },
            { key: 'C', label: 'Greta, Freda, Hattie', raw: 'Greta, Freda, Hattie' },
            { key: 'D', label: 'Greta, Hattie, Frida', raw: 'Greta, Hattie, Frida' },
            { key: 'E', label: 'Hattie, Freda, Greta', raw: 'Hattie, Freda, Greta' }
          ]
        : [
            { key: 'A', label: 'Φρίντα, Χάτι, Γκρέτα', raw: 'Φρίντα, Χάτι, Γκρέτα' },
            { key: 'B', label: 'Χάτι, Γκρέτα, Φρίντα', raw: 'Χάτι, Γκρέτα, Φρίντα' },
            { key: 'Γ', label: 'Γκρέτα, Φρίντα, Χάτι', raw: 'Γκρέτα, Φρίντα, Χάτι' },
            { key: 'Δ', label: 'Γκρέτα, Χάτι, Φρίντα', raw: 'Γκρέτα, Χάτι, Φρίντα' },
            { key: 'E', label: 'Χάτι, Φρίντα, Γκρέτα', raw: 'Χάτι, Φρίντα, Γκρέτα' }
          ],
      correctRaw: isEn ? 'Greta, Hattie, Frida' : 'Γκρέτα, Χάτι, Φρίντα',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Greta took 45 (divisible by 3 and 5) before Hattie took 25 and 35.</div>
          <div>• Hattie took 20 (even and divisible by 5) and Greta took 24 (even and divisible by 3) before Freda took the remaining even balls 32 and 52.</div>
          <div>• Order: <strong className="text-emerald-700">Greta, Hattie, Freda</strong> (Choice <strong>D</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Η Γκρέτα πήρε το 45 πριν τη Χάτι.</div>
          <div>• Η Χάτι πήρε το 20 και η Γκρέτα το 24 πριν η Φρίντα πάρει τις υπόλοιπες άρτιες (32, 52).</div>
          <div>• Σειρά: <strong className="text-emerald-700">Γκρέτα, Χάτι, Φρίντα</strong> (Επιλογή <strong>Δ</strong>).</div>
        </div>
      )
    },
    {
      id: 24,
      officialNumber: 24,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'Jacques wants to write a positive integer in each box in the diagram so that each integer above the bottom row is the sum of the two integers immediately below it. What is the largest number of odd integers that Jacques can write?'
        : 'Ο Ζακ θέλει να γράψει έναν θετικό ακέραιο αριθμό σε κάθε κουτί του διαγράμματος έτσι ώστε κάθε ακέραιος πάνω από την κάτω σειρά να είναι το άθροισμα των δύο ακεραίων που βρίσκονται ακριβώς από κάτω του. Ποιος είναι ο μεγαλύτερος αριθμός περιττών ακεραίων που μπορεί να γράψει ο Ζακ;',
      options: [
        { key: 'A', label: '4', raw: '4' },
        { key: 'B', label: '5', raw: '5' },
        { key: isEn ? 'C' : 'Γ', label: '6', raw: '6' },
        { key: isEn ? 'D' : 'Δ', label: '7', raw: '7' },
        { key: 'E', label: '8', raw: '8' }
      ],
      correctRaw: '7',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• A sum above the bottom row is odd iff the two numbers below it have opposite parity (one odd, one even).</div>
          <div>• With bottom row Odd, Even, Odd, Even: row 3 has 3 odd numbers, row 2 has 0, row 1 has 0 ➔ 4 ＋ 3 ＝ <strong className="text-emerald-700">7 odd integers</strong> (Choice <strong>D</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Ένα κουτί πάνω από τη βάση είναι περιττό αν και μόνο αν τα δύο από κάτω του έχουν αντίθετη αρτιότητα.</div>
          <div>• Με βάση Περιττός, Άρτιος, Περιττός, Άρτιος: η 3η σειρά έχει 3 περιττούς, η 2η κανέναν και η κορυφή κανέναν ➔ 4 ＋ 3 ＝ <strong className="text-emerald-700">7 περιττοί ακέραιοι</strong> (Επιλογή <strong>Δ</strong>).</div>
        </div>
      )
    },
    {
      id: 25,
      officialNumber: 25,
      group: sec2,
      points: 6,
      promptText: isEn
        ? 'Julia has four different coloured pencils and wants to use some or all of them to colour the map of four regions shown in the diagram. She wants to ensure that two regions that share a common border are shaded in different colours. In how many different ways can she colour the map?'
        : 'Η Τζούλια έχει τέσσερα διαφορετικά χρωματιστά μολύβια και θέλει να χρησιμοποιήσει μερικά ή όλα από αυτά για να χρωματίσει τον χάρτη των τεσσάρων περιοχών που φαίνεται στο διάγραμμα. Θέλει να διασφαλίσει ότι δύο περιοχές που μοιράζονται κοινό σύνορο είναι χρωματισμένες με διαφορετικά χρώματα. Με πόσους διαφορετικούς τρόπους μπορεί να χρωματίσει τον χάρτη;',
      options: [
        { key: 'A', label: '12', raw: '12' },
        { key: 'B', label: '18', raw: '18' },
        { key: isEn ? 'C' : 'Γ', label: '24', raw: '24' },
        { key: isEn ? 'D' : 'Δ', label: '36', raw: '36' },
        { key: 'E', label: '48', raw: '48' }
      ],
      correctRaw: '48',
      explain: isEn ? (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Top-left region: <strong>4</strong> choices.</div>
          <div>• Bottom region (bordering top-left): <strong>3</strong> choices.</div>
          <div>• Right region: <strong>2</strong> choices; Bottom-left region: <strong>2</strong> choices.</div>
          <div>• Total ways ＝ 4 · 3 · 2 · 2 ＝ <strong className="text-emerald-700">48</strong> (Choice <strong>E</strong>).</div>
        </div>
      ) : (
        <div className="space-y-2 font-mono text-slate-900">
          <div>• Πάνω αριστερή περιοχή: <strong>4</strong> επιλογές.</div>
          <div>• Κάτω περιοχή: <strong>3</strong> επιλογές.</div>
          <div>• Δεξιά περιοχή: <strong>2</strong> επιλογές και κάτω αριστερή περιοχή: <strong>2</strong> επιλογές.</div>
          <div>• Σύνολο τρόπων ＝ 4 · 3 · 2 · 2 ＝ <strong className="text-emerald-700">48</strong> (Επιλογή <strong>Ε</strong>).</div>
        </div>
      )
    }
  ];
}

export default function JuniorKangaroo2026Page() {
  const router = useRouter();
  const locale = router?.locale === 'en' ? 'en' : 'el';
  const isEn = locale === 'en';
  const t = I18N[locale];
  const questions = getQuestionsJuniorKangaroo2026(locale);

  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME_SECONDS);
  const [timerEnabled, setTimerEnabled] = useState(true);

  const timerRef = useRef(null);

  useEffect(() => {
    if (router.isReady) {
      const { timer } = router.query;
      setTimerEnabled(timer !== '0');
    }
  }, [router.isReady, router.query]);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setScore(0);
  }, [locale]);

  useEffect(() => {
    if (!timerEnabled || submitted) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [timerEnabled, submitted]);

  const handleSelect = (qId, optionRaw) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: optionRaw }));
  };

  const calculateScore = (currentAnswers) => {
    let total = 0;
    questions.forEach((q) => {
      if (currentAnswers[q.id] === q.correctRaw) {
        total += q.points;
      }
    });
    return total;
  };

  const handleAutoSubmit = () => {
    setAnswers((prev) => {
      const finalScore = calculateScore(prev);
      setScore(finalScore);
      setSubmitted(true);
      return prev;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (submitted) return;
    if (timerRef.current) clearInterval(timerRef.current);

    const finalScore = calculateScore(answers);
    setScore(finalScore);
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.filter((q) => answers[q.id] === q.correctRaw).length;

  const baseUrl = isEn ? 'https://learnmaths.gr/en' : 'https://learnmaths.gr';

  const pageSchema = [
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": t.schemaHome, "item": `${baseUrl}/` },
        { "@type": "ListItem", "position": 2, "name": t.schemaHub, "item": `${baseUrl}/protipa/protipa` },
        { "@type": "ListItem", "position": 3, "name": t.schemaCurrent, "item": `${baseUrl}/protipa/junior-kangaroo/junior-kangaroo-2026` }
      ]
    },
    {
      "@type": "Quiz",
      "name": t.schemaQuizName,
      "description": t.schemaQuizDesc,
      "educationalLevel": t.schemaEduLevel,
      "inLanguage": locale,
      "isAccessibleForFree": true,
      "provider": {
        "@id": "https://learnmaths.gr/#organization"
      }
    }
  ];

  return (
    <Layout
      title={t.metaTitle}
      description={t.metaDesc}
      schemaData={pageSchema}
      backUrl="/protipa/protipa"
      backText={t.backText}
      hideFooter={true}
    >
      <div className="w-full min-w-0 max-w-[1920px] 2xl:max-w-[2560px] mx-auto px-3 sm:px-6 lg:px-12 py-4 sm:py-6 pb-28 sm:pb-36 overflow-x-hidden text-slate-800 box-border space-y-6">

        {/* HERO BANNER */}
        <div className="bg-gradient-to-r from-rose-700 via-red-700 to-amber-700 rounded-3xl p-5 sm:p-7 text-white shadow-lg space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1.5">
              <span className="inline-block bg-white/20 px-3 py-0.5 rounded-full text-[11px] font-black tracking-wider text-rose-100">
                {toCleanUppercase(t.heroBadge)}
              </span>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight">
                {t.heroTitle}
              </h1>
            </div>

            {timerEnabled && (
              <div className={`px-4 py-2 rounded-2xl font-mono font-black text-base sm:text-lg flex items-center gap-2 shadow-inner self-stretch sm:self-auto justify-center ${
                timeLeft < 300 ? 'bg-amber-300 text-slate-950 animate-pulse' : 'bg-white text-rose-950'
              }`}>
                <span>⏱️</span>
                <span>{formatTime(timeLeft)}</span>
              </div>
            )}
          </div>

          <p className="text-xs sm:text-sm text-rose-100/95 leading-relaxed max-w-3xl">
            {t.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-rose-100 border-t border-white/20 pt-3">
            <span>📝 {t.answeredLabel} <strong>{answeredCount} {t.ofTotal}</strong></span>
            <span>🎯 {t.scoringLabel} <strong>{t.scoringValue}</strong></span>
            <span>{timerEnabled ? t.timerOn : t.timerOff}</span>
          </div>
        </div>

        {/* RESULT BANNER */}
        {submitted && (
          <div className="bg-white border-2 border-rose-300 rounded-3xl p-6 shadow-md text-center space-y-3">
            <span className="text-4xl block">🏆</span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              {t.resultTitle}
            </h2>
            <div className="inline-block bg-rose-50 border border-rose-200 px-6 py-2.5 rounded-2xl">
              <span className="text-xs font-bold text-rose-800 uppercase block">{t.finalScoreLabel}</span>
              <span className="text-3xl sm:text-4xl font-mono font-black text-rose-700">
                {score} / {MAX_SCORE}
              </span>
              <span className="text-xs font-bold text-slate-500 block mt-1">
                {t.correctOutOf(correctCount)}
              </span>
              <span className="text-[11px] text-slate-400 block mt-0.5">
                {t.scoringBreakdown}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
              {t.resultSubtitle}
            </p>
          </div>
        )}

        {/* QUESTIONS LIST */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {questions.map((q) => {
            const userChoice = answers[q.id];
            const isCorrect = userChoice === q.correctRaw;

            let cardBorder = 'border-slate-200';
            if (submitted) {
              cardBorder = isCorrect ? 'border-emerald-400 bg-emerald-50/30' : 'border-rose-400 bg-rose-50/30';
            }

            return (
              <div
                key={q.id}
                className={`bg-white rounded-3xl p-5 sm:p-6 border-2 shadow-sm transition-all space-y-4 min-w-0 ${cardBorder}`}
              >
                <div className="flex justify-between items-center gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="bg-rose-100 text-rose-900 font-mono font-black text-xs px-3 py-1 rounded-xl">
                      {t.questionPrefix} {q.officialNumber}
                    </span>
                    <span className="text-[10px] font-black tracking-wider text-slate-400">
                      {toCleanUppercase(q.group)}
                    </span>
                  </div>

                  {submitted && (
                    <span className="text-sm sm:text-base font-black">
                      {isCorrect ? t.pointsEarned(q.points) : t.pointsZero}
                    </span>
                  )}
                </div>

                <div className="text-sm sm:text-base text-slate-900 font-bold leading-relaxed break-words [overflow-wrap:anywhere]">
                  {q.promptText}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = userChoice === opt.raw;
                    let btnStyle = 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50';

                    if (submitted) {
                      if (opt.raw === q.correctRaw) {
                        btnStyle = 'bg-emerald-600 text-white border-emerald-600 shadow-sm font-black';
                      } else if (isSelected && !isCorrect) {
                        btnStyle = 'bg-rose-600 text-white border-rose-600 font-black';
                      } else {
                        btnStyle = 'bg-slate-100 text-slate-400 border-slate-200 opacity-60';
                      }
                    } else if (isSelected) {
                      btnStyle = 'bg-rose-600 text-white border-rose-600 shadow-sm font-black';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() => handleSelect(q.id, opt.raw)}
                        className={`p-3 rounded-2xl border text-left text-xs sm:text-sm transition flex items-center gap-2.5 min-w-0 ${btnStyle}`}
                      >
                        <span className={`w-6 h-6 rounded-xl flex items-center justify-center font-mono font-black text-xs shrink-0 border ${
                          isSelected || (submitted && opt.raw === q.correctRaw)
                            ? 'bg-white/20 border-white/40 text-white'
                            : 'bg-slate-100 border-slate-200 text-slate-700'
                        }`}>
                          {opt.key}
                        </span>
                        <div className="font-bold leading-normal flex items-center flex-wrap break-words [overflow-wrap:anywhere] max-w-full">
                          {opt.label}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <details
                  open={submitted}
                  className={`group rounded-2xl text-xs sm:text-sm leading-relaxed border transition ${
                    submitted
                      ? isCorrect
                        ? 'bg-emerald-100/60 text-emerald-950 border-emerald-200'
                        : 'bg-rose-100/60 text-rose-950 border-rose-200'
                      : 'bg-slate-50 text-slate-800 border-slate-200'
                  }`}
                >
                  <summary className="p-3.5 sm:p-4 font-black cursor-pointer list-none flex items-center justify-between gap-2 select-none">
                    <span className="flex items-center gap-1.5">
                      <span>💡</span>
                      <span>{submitted ? t.explainTitleSubmitted : t.explainTitlePreview}</span>
                    </span>
                    {!submitted && (
                      <span className="text-xs font-bold text-rose-600 group-open:rotate-180 transition-transform">▼</span>
                    )}
                  </summary>
                  <div className="px-3.5 pb-4 sm:px-4 pt-2 border-t border-slate-200/60 font-medium break-words [overflow-wrap:anywhere]">
                    {q.explain}
                  </div>
                </details>
              </div>
            );
          })}

          {!submitted && (
            <div className="flex justify-center pt-4">
              <button
                type="submit"
                className="w-full sm:w-auto bg-[#10b981] hover:bg-[#059669] text-white text-base md:text-lg font-black px-10 py-4 rounded-2xl shadow-lg transition transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <span>🎯</span>
                <span>{t.submitMainBtn(answeredCount)}</span>
              </button>
            </div>
          )}
        </form>
      </div>

      {/* FIXED BOTTOM BAR */}
      <div className="fixed bottom-0 left-0 w-full bg-slate-900 text-white border-t border-slate-800 shadow-2xl py-3 px-4 sm:px-6 z-50">
        <div className={`${LAYOUT.CONTAINER} flex flex-col sm:flex-row justify-between items-center gap-3`}>
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="bg-amber-400 text-slate-950 font-black px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-mono shadow-xs">
              {submitted ? t.barScore(score) : t.barAnswered(answeredCount)}
            </div>
            {submitted ? (
              <span className="text-xs font-bold text-slate-300">
                {t.barPercent} <strong className="text-emerald-400">{Math.round((score / MAX_SCORE) * 100)}%</strong>
              </span>
            ) : (
              <span className="text-xs text-slate-300">
                {t.barRemaining} <strong>{TOTAL_QUESTIONS - answeredCount}</strong>
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {timerEnabled && !submitted && (
              <span className={`text-xs font-mono font-black px-3 py-1 rounded-lg ${
                timeLeft < 300 ? 'bg-rose-600 text-white animate-pulse' : 'bg-slate-800 text-slate-200'
              }`}>
                ⏱️ {formatTime(timeLeft)}
              </span>
            )}

            {submitted ? (
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setSubmitted(false);
                  setScore(0);
                  setTimeLeft(TOTAL_TIME_SECONDS);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black px-4 py-2 rounded-xl text-xs transition shadow-xs cursor-pointer"
              >
                {t.retryBtn}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-4 py-2 rounded-xl text-xs transition shadow-xs cursor-pointer"
              >
                {t.checkBtn}
              </button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
