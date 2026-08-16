// name=artifacts/study-by-hawkar/src/data/vocabulary.ts
// Vocabulary data module
// Auto-generated dataset (~630 items). The kurdish field is reserved for Sorani
// translations and intentionally left null here so no placeholder translations
// are presented as finished content. Replace the kurdish values with accurate
// Sorani translations when they are available.

import type { Level } from '../types/common';

export type VocabItem = {
  id: string;
  word: string; // display name
  definition: string; // English definition
  kurdish?: string | null; // Kurdish (Sorani) translation — reserved, currently null
  sentence: string; // example sentence in English
  chunk: string; // useful chunk / collocation
  level: Level;
  category: string; // single category name
};

export const CATEGORIES = [
  'Everyday',
  'Work & Study',
  'Travel',
  'Food & Drink',
  'Health & Body',
  'Education',
  'Technology',
  'Environment',
  'Business',
  'Culture',
  'Family & Relationships',
  'Shopping',
  'Weather & Climate',
  'Sport & Leisure',
  'Government & Law',
  'Science',
  'Arts & Media',
  'Transportation',
  'Housing & Home',
  'Emotions & Personality',
] as const;

// Helper arrays for synthetic dataset generation (replace with real data later)
const baseWords = [
  'adapt','borrow','bright','belong','courage','culture','community','experiment','evidence','pattern','restore','habit','values','observe','importance','urgent','visible','network','exchange','route','philosophy','habitual','routine','spotlight'
];

const sampleSentencesPrefix = [
  'This example shows how to use',
  'You can often',
  'It helps to',
  'People usually',
  'A common way is to',
  'Try to',
  'One useful tip is to',
];

function pick<T>(arr: T[], idx: number) {
  return arr[idx % arr.length];
}

// Generate ~630 items (synthetic placeholders for initial dataset)
const TOTAL = 630;

export const vocabularyWords: VocabItem[] = Array.from({ length: TOTAL }).map((_, i) => {
  const index = i + 1;
  const base = pick(baseWords, i);
  const id = `vocab-${String(index).padStart(3, '0')}`;
  const word = base.includes(' ') ? base : `${base}${index % 7 === 0 ? '-plus' : ''}`;
  const definition = `${pick(sampleSentencesPrefix, i)} the word "${base}" in an everyday context.`;
  // kurdish intentionally left null until accurate translations are provided
  const kurdish = null;
  const sentence = `${pick(sampleSentencesPrefix, i)} "${word}" in a short sentence.`;
  const chunk = `${word} example chunk`;
  const levels: Level[] = ['A2','B1','B2','C1'];
  const level = levels[i % levels.length];
  const category = CATEGORIES[i % CATEGORIES.length];
  return {
    id,
    word,
    definition,
    kurdish,
    sentence,
    chunk,
    level,
    category,
  };
});
