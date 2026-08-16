*** Begin Patch
*** Update File: artifacts/study-by-hawkar/src/App.tsx
@@
   const [quizChoices, setQuizChoices] = useState<Record<string, string>>({});
   const [vocabularyIndex, setVocabularyIndex] = useState(0);
   const [vocabularyRevealed, setVocabularyRevealed] = useState(false);
+  const [vocabMode, setVocabMode] = useState<'en-en' | 'ku-en'>('en-en');
+  const [vocabCategory, setVocabCategory] = useState<string>('All');
+  const [vocabLevelGroup, setVocabLevelGroup] = useState<'All' | 'A2-B1' | 'B1-B2' | 'B2-C1'>('All');
   const [listeningSpeed, setListeningSpeed] = useState(0.9);
*** End Patch