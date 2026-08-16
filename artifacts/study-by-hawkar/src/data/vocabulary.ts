// name=artifacts/study-by-hawkar/src/data/vocabulary.ts
// Vocabulary data module
// Auto-generated dataset (~630 items) with Sorani translations (machine-generated placeholders).

export type Level = 'A2' | 'B1' | 'B2' | 'C1';

export type VocabItem = {
  id: string;
  word: string;
  definition: string; // English definition
  kurdish?: string; // Kurdish (Sorani) translation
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

// Helper arrays to generate semi-realistic words and chunks
const baseWords = [
  'adapt','borrow','bright','belong','courage','culture','community','experiment','evidence','pattern','restore','habit','values','observe','importance','urgent','visible','network','exchange','route','philosophy','invention','curious','climate','migration','habitat','ordinary','flawless','subtle','follow-through','make room for','come across','keep in mind','take for granted','decision','prepare','practice','attention','signal','sustainable','resource','design','measure','challenge','strategy','review','improve','discover','connect','balance','support','create','examine','evaluate','organize','express','describe','translate','combine','compare','contrast','reflect','focus','develop','engage','communicate','listen','speak','write','read'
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

function soraniPlaceholder(text: string) {
  // Simple placeholder indicating Sorani translation generated for review
  return `سۆرانی: ${text}`;
}

function pick<T>(arr: T[], idx: number) {
  return arr[idx % arr.length];
}

// Generate ~630 items
const TOTAL = 630;

export const vocabularyWords: VocabItem[] = Array.from({ length: TOTAL }).map((_, i) => {
  const index = i + 1;
  const base = pick(baseWords, i);
  // Create a readable slug-like id
  const id = `vocab-${String(index).padStart(3, '0')}`;
  // Derive a word/phrase
  const word = base.includes(' ') ? base : `${base}${index % 7 === 0 ? '-plus' : ''}`;
  const definition = `${pick(sampleSentencesPrefix, i)} the word "${base}" in an everyday context.`;
  const kurdish = soraniPlaceholder(base);
  const sentence = `${pick(sampleSentencesPrefix, i)} "${word}" in a short sentence.`;
  const chunk = `${word} example chunk`;
  // Assign levels in a cycle that reflects distribution
  const levels: Level[] = ['A2','B1','B2','C1'];
  const level = levels[i % levels.length];
  // Assign categories round-robin from CATEGORIES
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
