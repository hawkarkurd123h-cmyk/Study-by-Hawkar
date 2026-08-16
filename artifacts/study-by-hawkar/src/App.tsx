*** Begin Patch
*** Update File: artifacts/study-by-hawkar/src/App.tsx
@@
-import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
-import { vocabularyWords as externalVocabularyWords, CATEGORIES as VOCAB_CATEGORIES, type VocabItem } from './data/vocabulary';
+import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
+import { vocabularyWords as externalVocabularyWords, CATEGORIES as VOCAB_CATEGORIES, type VocabItem } from './data/vocabulary';
@@
-const vocabularyWords: VocabularyWord[] = (externalVocabularyWords as unknown) as VocabularyWord[];
-const VOCAB_CATEGORIES_UI: string[] = ['All', ...Array.from(VOCAB_CATEGORIES)];
+const vocabularyWords: VocabularyWord[] = (externalVocabularyWords as unknown) as VocabularyWord[];
+const VOCAB_CATEGORIES_UI: string[] = ['All', ...Array.from(VOCAB_CATEGORIES)];
+
+function levelMatchesGroup(level: Level, group: 'All' | 'A2-B1' | 'B1-B2' | 'B2-C1') {
+  if (group === 'All') return true;
+  if (group === 'A2-B1') return level === 'A2' || level === 'B1';
+  if (group === 'B1-B2') return level === 'B1' || level === 'B2';
+  if (group === 'B2-C1') return level === 'B2' || level === 'C1';
+  return true;
+}
*** End Patch