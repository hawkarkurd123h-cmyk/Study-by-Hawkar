*** Begin Patch
*** Update File: artifacts/study-by-hawkar/src/App.tsx
@@
-import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
+import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
+import { vocabularyWords as externalVocabularyWords, CATEGORIES as VOCAB_CATEGORIES, type VocabItem } from './data/vocabulary';
@@
-type VocabularyWord = {
-  id: string;
-  word: string;
-  definition: string;
-  chunk: string;
-  sentence: string;
-  level: Level;
- };
+type VocabularyWord = {
+  id: string;
+  word: string;
+  definition: string;
+  chunk: string;
+  sentence: string;
+  level: Level;
+  // external module includes kurdish and category
+};
@@
-const vocabularyWords: VocabularyWord[] = [
-  { id: 'make-room', word: 'make room for', definition: 'to allow time, space, or attention for something', chunk: 'make room for a new idea', sentence: 'A short walk can make room for a better i[...]
-  { id: 'come-across', word: 'come across', definition: 'to find something or meet someone by chance', chunk: 'come across an old letter', sentence: 'I came across a useful phrase while reading.'[...]
-  { id: 'keep-in-mind', word: 'keep in mind', definition: 'to remember or consider something', chunk: 'keep in mind that...', sentence: 'Keep in mind that progress is rarely a straight line.', le[...]
-  { id: 'subtle', word: 'subtle', definition: 'small but important and not easy to notice', chunk: 'a subtle difference', sentence: 'The author makes a subtle difference between fear and caution.[...]
-  { id: 'follow-through', word: 'follow-through', definition: 'the action of finishing what you started', chunk: 'show real follow-through', sentence: 'Good intentions matter, but follow-through [...]
-  { id: 'take-for-granted', word: 'take for granted', definition: 'to fail to appreciate something because it feels normal', chunk: 'never take it for granted', sentence: 'We should not take quie[...]
-];
+// Use external vocabulary module (keeps App.tsx small)
+const vocabularyWords: VocabularyWord[] = (externalVocabularyWords as unknown) as VocabularyWord[];
+const VOCAB_CATEGORIES_UI: string[] = ['All', ...Array.from(VOCAB_CATEGORIES)];
*** End Patch