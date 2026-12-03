export type MaterialKind = 'Slides' | 'Typed notes' | 'Handwritten notes';
export type DeskMaterial = {
  id: string;
  title: string;
  kind: MaterialKind;
  pages: number | null;
  detail: string;
  sample: boolean;
};

// Authored interface fixtures, never presented as institute teaching material.
export const sampleMaterials: DeskMaterial[] = [
  {
    id: 'sample-algorithms',
    title: 'Algorithms & complexity',
    kind: 'Slides',
    pages: 3,
    detail: 'Sample slides · Programming fundamentals',
    sample: true,
  },
  {
    id: 'sample-binary',
    title: 'Working through binary search',
    kind: 'Typed notes',
    pages: 2,
    detail: 'Sample notes · Worked examples',
    sample: true,
  },
  {
    id: 'sample-revision',
    title: 'Revision notes · Week 02',
    kind: 'Handwritten notes',
    pages: null,
    detail: 'Sample placeholder · No handwriting processed',
    sample: true,
  },
];

export const sampleQuestion = 'Why is binary search O(log n)?';
export const flashcards = [
  {
    question: 'What happens to the search space after each binary search comparison?',
    answer:
      'It is roughly halved. The next comparison only needs to consider one side of the sorted sequence.',
  },
  {
    question: 'What must be true of a sequence before binary search can be used?',
    answer: 'It must be sorted according to the same ordering used by the search.',
  },
  {
    question: 'Why does repeatedly halving n lead to logarithmic time?',
    answer:
      'After k halvings, about n / 2ᵏ elements remain. Reaching one element takes about log₂(n) halvings.',
  },
];

export const quizQuestions = [
  {
    question: 'Which condition does binary search require?',
    options: ['Distinct values', 'A sorted sequence', 'An even number of items'],
    correct: 1,
    explanation: 'Sorting lets each comparison rule out one half of the remaining sequence.',
  },
  {
    question: 'After one comparison, roughly how much of the search space remains?',
    options: ['One half', 'All of it', 'One item'],
    correct: 0,
    explanation: 'Only the half that could contain the target needs to be searched next.',
  },
  {
    question: 'What is the worst-case time complexity with constant-time indexed access?',
    options: ['O(n²)', 'O(n)', 'O(log n)'],
    correct: 2,
    explanation: 'The number of halvings grows logarithmically with the size of the sequence.',
  },
];
