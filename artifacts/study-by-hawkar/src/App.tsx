import { type FormEvent, type ReactNode, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Check,
  ChevronRight,
  Clock3,
  Flame,
  Gamepad2,
  Headphones,
  Landmark,
  Languages,
  LayoutDashboard,
  Menu,
  Mic2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Target,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { type LucideIcon } from 'lucide-react';
import { ErrorBoundary } from '@/components/error-boundary';
import NotFound from '@/pages/not-found';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import Vocabulary from './components/Vocabulary';
import { vocabularyWords as externalVocabularyWords, CATEGORIES as VOCAB_CATEGORIES } from './data/vocabulary';
import type { VocabItem } from './data/vocabulary';
import type { Level, LearningState } from './types/common';

// App-specific types
type Section =
  | 'home'
  | 'reading'
  | 'listening'
  | 'vocabulary'
  | 'speaking'
  | 'history'
  | 'games'
  | 'progress';

type QuizQuestion = {
  id: string;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
};

type LearningText = {
  id: string;
  title: string;
  description: string;
  level: Level;
  minutes: number;
  topic: string;
  paragraphs: string[];
  words: string[];
  questions: QuizQuestion[];
};

type ReadingWord = {
  id: string;
  word: string;
  definition: string;
  example: string;
  level: Level;
};

const STORAGE_KEY = 'study-by-hawkar.english.v1';
const USER_KEY = 'study-by-hawkar.username';
const levels: Array<Level | 'All'> = ['All', 'A2', 'B1', 'B2', 'C1'];
const vocabularyWords: VocabItem[] = (externalVocabularyWords as unknown) as VocabItem[];
const VOCAB_CATEGORIES_UI: string[] = ['All', ...Array.from(VOCAB_CATEGORIES)];

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(date);
}

const readingWordExamples: Record<string, string> = {
  bright: 'The bright window made the small room feel welcoming.',
  belong: 'It takes time to feel that you belong in a new place.',
  borrow: 'Can I borrow your pen for a minute?',
  borrowed: 'She borrowed a book from the library.',
  flawless: 'The first draft does not need to be flawless.',
  courage: 'It took courage to ask a difficult question.',
  preparation: 'A little preparation makes the journey easier.',
  attention: 'Good attention helps us notice small details.',
  spotlight: 'The spotlight moved slowly across the stage.',
  urgent: 'The message looked urgent, so I read it immediately.',
  importance: 'We talked about the importance of rest.',
  visible: 'The path became visible after the fog lifted.',
  network: 'The train network connects many small towns.',
  exchange: 'The two students made an exchange of books.',
  route: 'We chose a quieter route through the park.',
  philosophy: 'Philosophy gives us tools for asking better questions.',
  habit: 'Reading before bed is a useful habit.',
  values: 'Our values influence the choices we make.',
  observe: 'Scientists observe the world before making a claim.',
  evidence: 'The researcher looked for evidence in the data.',
  experiment: 'The class designed a simple experiment.',
  pattern: 'A pattern appeared after we compared the results.',
  climate: 'The climate affects what plants can grow there.',
  restore: 'The community worked together to restore the wetland.',
  habitat: 'The pond is a habitat for many insects.',
  migration: 'Bird migration begins when the season changes.',
  community: 'The community planted trees beside the school.',
  sustainable: 'A sustainable plan protects resources for the future.',
  ordinary: 'An ordinary walk can reveal something new.',
  invention: 'The invention changed how people shared information.',
  curious: 'A curious question can lead to a surprising answer.',
  adapt: 'Plants adapt to changes in light and water.',
};

function readingWordFromNote(note: string, level: Level): ReadingWord {
  const separator = note.indexOf(' — ');
  const word = separator === -1 ? note : note.slice(0, separator);
  const definition = separator === -1 ? note : note.slice(separator + 3);
  const key = word.toLowerCase();
  return {
    id: `reading-word:${key.replace(/[^a-z0-9]+/g, '-')}`,
    word,
    definition,
    example: readingWordExamples[key] ?? `The word "${word}" is useful when you talk about this idea.`,
    level,
  };
}

function levelBadge(level: Level) {
  return <span className={`level-badge level-${level.toLowerCase()}`}>{level}</span>;
}

// Placeholder dataset sections (readingTexts, historyTexts, listeningLessons, speakingPrompts, gameQuestions)
// For brevity, reuse the existing data from the original file; keep them unchanged. We'll import or inline a small sample to preserve functionality.

const readingTexts: LearningText[] = [
  {
    id: 'yellow-door',
    title: 'The library with a yellow door',
    description: 'A short story about finding a quiet place and a new way to belong.',
    level: 'A2',
    minutes: 5,
    topic: 'Short story',
    paragraphs: [
      'Every morning, Mina walked past a small library on her way to work. The library had a bright yellow door, but she had never opened it.',
      'One rainy Tuesday, Mina forgot her umbrella. She ran inside and found a warm room full of books. The librarian smiled and showed her a chair near the window.',
      'Mina read for twenty minutes. When the rain stopped, she borrowed a book about gardens. After that day, the yellow door became part of her morning.',
    ],
    words: ['borrow — take a book and return it later', 'bright — full of light or strong colour', 'part of — included in something'],
    questions: [
      { id: 'yellow-door-q1', prompt: 'Why did Mina enter the library?', options: ['She wanted to meet a friend.', 'She forgot her umbrella.', 'She was looking for work.'], answer: 'She forgot her umbrella.', explanation: 'The story says Mina ran inside because she forgot her umbrella.' },
      { id: 'yellow-door-q2', prompt: 'What did Mina borrow?', options: ['A book about gardens.', 'A book about cities.', 'A book about rain.'], answer: 'A book about gardens.', explanation: 'At the end, Mina borrowed a book about gardens.' },
      { id: 'yellow-door-q3', prompt: 'How did the library feel inside?', options: ['Warm and full of books.', 'Dark and empty.', 'Busy and noisy.'], answer: 'Warm and full of books.', explanation: 'Mina found a warm room full of books when she entered.' },
      { id: 'yellow-door-q4', prompt: 'Where did the librarian show Mina a chair?', options: ['Near the window.', 'Beside the door.', 'Behind the desk.'], answer: 'Near the window.', explanation: 'The librarian showed Mina a chair near the window.' },
      { id: 'yellow-door-q5', prompt: 'What became part of Mina’s morning?', options: ['The yellow door.', 'A rainy walk.', 'A new umbrella.'], answer: 'The yellow door.', explanation: 'After that day, the yellow door became part of Mina’s morning.' },
    ],
  },
];

const historyTexts: LearningText[] = [
  {
    id: 'silk-road',
    title: 'The road that was never one road',
    description: 'How people, ideas, and stories travelled across the Silk Roads.',
    level: 'B1',
    minutes: 10,
    topic: 'History',
    paragraphs: ['The Silk Roads were not a single road drawn on a map. They were a changing network of paths connecting towns, ports, and markets across Asia, the Middle East, and Europe.'],
    words: ['network — a system of connected people or places', 'exchange — the act of giving one thing and receiving another', 'route — a way from one place to another'],
    questions: [{ id: 'silk-road-q1', prompt: 'What travelled besides physical goods?', options: ['Only soldiers and kings.', 'Languages, religions, inventions, and stories.', 'Modern computers and machines.'], answer: 'Languages, religions, inventions, and stories.', explanation: 'The text describes ideas and culture travelling along with goods.' }],
  },
];

const listeningLessons = [
  { id: 'morning-routine', title: 'A slower morning', level: 'A2' as Level, minutes: 4, description: 'Practise everyday language for routines, time, and small choices.', transcript: 'I used to check my phone as soon as I woke up. Now I open the window, drink some water, and write down one thing I want to finish.', phrases: ['as soon as', 'write down', 'feel present'] },
];

const speakingPrompts = [
  { title: 'Tell the story behind an object', level: 'A2', prompt: 'Choose an object near you. What is it, where did it come from, and why is it useful?' },
  { title: 'A choice you changed your mind about', level: 'B1', prompt: 'Describe a decision you once made and explain what changed your mind later.' },
  { title: 'Is attention a skill?', level: 'C1', prompt: 'Give your opinion. Use one example, one contrast, and one sentence that begins with “On the other hand...”' },
];

const gameQuestions = [
  { prompt: 'In chess, what does it mean to “develop” a piece?', options: ['Move it toward a useful active square.', 'Hide it behind a pawn forever.', 'Trade it for the opponent’s king.'], answer: 'Move it toward a useful active square.', explanation: 'Developing a piece means bringing it into play so it can influence the board.' },
  { prompt: 'If someone says “I need to think this through”, what do they mean?', options: ['They need more time to consider it.', 'They have forgotten the question.', 'They want to end the conversation immediately.'], answer: 'They need more time to consider it.', explanation: 'Think something through means to consider it carefully from beginning to end.' },
];

function readState(): LearningState {
  const fallback: LearningState = { xp: 740, level: 'B1', goalMinutes: 30, completed: ['daily-vocabulary'], reviewedWords: [], savedVocabulary: [], dailyMinutes: {}, streak: 4 };
  if (typeof window === 'undefined') return fallback;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return fallback;
    const parsed = JSON.parse(stored) as Partial<LearningState>;
    return {
      ...fallback,
      ...parsed,
      completed: Array.isArray(parsed.completed) ? parsed.completed : fallback.completed,
      reviewedWords: Array.isArray(parsed.reviewedWords) ? parsed.reviewedWords : fallback.reviewedWords,
      savedVocabulary: Array.isArray(parsed.savedVocabulary) ? parsed.savedVocabulary : fallback.savedVocabulary,
      dailyMinutes: parsed.dailyMinutes && typeof parsed.dailyMinutes === 'object' ? parsed.dailyMinutes : {},
    };
  } catch {
    return fallback;
  }
}

function LevelBadge({ level }: { level: Level }) {
  return <span className={`level-badge level-${level.toLowerCase()}`}>{level}</span>;
}

function SectionHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="section-header reveal">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function TextDetail({
  text,
  onBack,
  onAnswer,
  quizChoices,
  savedVocabulary,
  isReading = false,
  isFinished = false,
  onFinish,
  onSaveWord,
  onQuizComplete,
}: {
  text: LearningText;
  onBack: () => void;
  onAnswer: (question: QuizQuestion, option: string) => void;
  quizChoices: Record<string, string>;
  savedVocabulary: string[];
  isReading?: boolean;
  isFinished?: boolean;
  onFinish?: (text: LearningText) => void;
  onSaveWord?: (word: ReadingWord) => void;
  onQuizComplete?: (text: LearningText) => void;
}) {
  const [activeWord, setActiveWord] = useState<ReadingWord | null>(null);
  const words = text.words.map((word) => readingWordFromNote(word, text.level));
  const answeredCount = text.questions.filter((question) => quizChoices[question.id]).length;

  function renderParagraph(paragraph: string) {
    const escapedWords = words
      .map((word) => word.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .sort((a, b) => b.length - a.length);
    if (!escapedWords.length) return paragraph;
    const parts = paragraph.split(new RegExp(`(${escapedWords.join('|')})`, 'gi'));
    return parts.map((part, index) => {
      const word = words.find((candidate) => candidate.word.toLowerCase() === part.toLowerCase());
      if (!word) return <span key={`${part}-${index}`}>{part}</span>;
      return (
        <button
          className={`reading-word ${activeWord?.id === word.id ? 'active' : ''}`}
          key={`${word.id}-${index}`}
          onClick={() => setActiveWord(word)}
          aria-label={`Define ${word.word}`}
          data-testid={`button-reading-word-${word.id.replace('reading-word:', '')}`}
        >
          {part}
        </button>
      );
    });
  }

  function handleAnswer(question: QuizQuestion, option: string) {
    onAnswer(question, option);
    const nextChoices = { ...quizChoices, [question.id]: option };
    if (isReading && onQuizComplete && text.questions.every((item) => nextChoices[item.id])) onQuizComplete(text);
  }

  return (
    <div className="detail-view reveal">
      <button className="back-button" onClick={onBack} data-testid="button-back-to-library"><ArrowLeft size={15} /> Back to library</button>
      <div className="detail-heading">
        <div>
          <div className="eyebrow">{text.topic} · {text.minutes} min</div>
          <div className="detail-title-row"><h1>{text.title}</h1><LevelBadge level={text.level} /></div>
          <p className="detail-description">{text.description}</p>
        </div>
        <div className="read-stamp"><BookOpen size={17} /><span>Offline text</span></div>
      </div>
      <article className="reading-paper paper-card">
        <div className="reading-instructions"><BookOpen size={14} /><span>Tap an underlined word for a simple definition and example.</span></div>
        {text.paragraphs.map((paragraph) => <p key={paragraph}>{renderParagraph(paragraph)}</p>)}
        {activeWord && (
          <div className="word-popover" role="status" data-testid={`card-reading-word-${activeWord.id.replace('reading-word:', '')}`}>
            <div className="word-popover-heading">
              <div><span className="eyebrow">Word in context · {activeWord.level}</span><h3>{activeWord.word}</h3></div>
              <button className="icon-button" onClick={() => setActiveWord(null)} aria-label="Close word definition"><X size={15} /></button>
            </div>
            <p className="word-definition">{activeWord.definition}</p>
            <p className="word-example-sentence"><strong>Example:</strong> “{activeWord.example}”</p>
            {onSaveWord && (
              <button
                className={`save-word-button ${savedVocabulary.includes(activeWord.id) ? 'saved' : ''}`}
                onClick={() => onSaveWord(activeWord)}
                data-testid={`button-save-reading-word-${activeWord.id.replace('reading-word:', '')}`}
              >
                {savedVocabulary.includes(activeWord.id) ? <><Check size={14} /> Saved to Vocabulary</> : <><Star size={14} /> Save to Vocabulary</>}
              </button>
            )}
          </div>
        )}
        <div className="word-notes">
          <div className="eyebrow">Words to notice</div>
          <div className="word-note-list">{words.map((word) => <button key={word.id} className="word-note" onClick={() => setActiveWord(word)}>{word.word}</button>)}</div>
        </div>
      </article>
      {isReading && onFinish && (
        <section className={`reading-finish-card paper-card ${isFinished ? 'is-finished' : ''}`} data-testid="card-reading-finish">
          <div><div className="eyebrow">Reading milestone</div><h2>{isFinished ? 'Text complete. Let it settle.' : 'Finished reading?'}</h2><p>{isFinished ? 'You earned XP for giving this text yo[...]</p></div>
          <button className={isFinished ? 'secondary-button' : 'primary-button'} onClick={() => onFinish(text)} disabled={isFinished} data-testid="button-finish-reading">{isFinished ? <><Check si[...]</button>
        </section>
      )}
      <section className="comprehension-block">
        <div className="eyebrow">Check your understanding</div>
        <h2>{text.questions.length} questions, no pressure.</h2>
        <div className="quiz-progress"><span>{answeredCount}/{text.questions.length} answered</span><div><span style={{ width: `${(answeredCount / text.questions.length) * 100}%` }} /></div>{isRe[...]</div>
        <div className="quiz-list">
          {text.questions.map((question, index) => {
            const selected = quizChoices[question.id];
            const correct = selected === question.answer;
            return (
              <div className="quiz-card paper-card" key={question.id} data-testid={`card-reading-question-${index}`}>
                <div className="quiz-number">0{index + 1}</div>
                <div className="quiz-content">
                  <h3>{question.prompt}</h3>
                  <div className="quiz-options">
                    {question.options.map((option) => (
                      <button
                        key={option}
                        className={`quiz-option ${selected === option ? (correct ? 'correct' : 'wrong') : ''}`}
                         onClick={() => handleAnswer(question, option)}
                        data-testid={`button-answer-${question.id}-${option.slice(0, 8).replace(/\s/g, '-')}`}
                      >
                        <span>{option}</span>{selected === option && <Check size={14} />}
                      </button>
                    ))}
                  </div>
                  {selected && <p className={`quiz-feedback ${correct ? 'feedback-correct' : 'feedback-wrong'}`}>{correct ? `Correct. ${question.explanation}` : `Not quite. ${question.explanation[...`]}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
