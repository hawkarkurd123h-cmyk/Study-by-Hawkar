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

type Level = 'A2' | 'B1' | 'B2' | 'C1';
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

type LearningState = {
  xp: number;
  level: Level;
  goalMinutes: number;
  completed: string[];
  reviewedWords: string[];
  savedVocabulary: string[];
  dailyMinutes: Record<string, number>;
  streak: number;
};

type VocabularyWord = {
  id: string;
  word: string;
  definition: string;
  chunk: string;
  sentence: string;
  level: Level;
};

const STORAGE_KEY = 'study-by-hawkar.english.v1';
const levels: Array<Level | 'All'> = ['All', 'A2', 'B1', 'B2', 'C1'];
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

const navItems: Array<{ id: Section; label: string; icon: LucideIcon }> = [
  { id: 'home', label: 'Overview', icon: LayoutDashboard },
  { id: 'reading', label: 'Reading', icon: BookOpen },
  { id: 'listening', label: 'Listening', icon: Headphones },
  { id: 'vocabulary', label: 'Vocabulary', icon: Languages },
  { id: 'speaking', label: 'Speaking', icon: Mic2 },
  { id: 'history', label: 'History & Philosophy', icon: Landmark },
  { id: 'games', label: 'Chess & Games', icon: Gamepad2 },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
];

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
      {
        id: 'yellow-door-q1',
        prompt: 'Why did Mina enter the library?',
        options: ['She wanted to meet a friend.', 'She forgot her umbrella.', 'She was looking for work.'],
        answer: 'She forgot her umbrella.',
        explanation: 'The story says Mina ran inside because she forgot her umbrella.',
      },
      {
        id: 'yellow-door-q2',
        prompt: 'What did Mina borrow?',
        options: ['A book about gardens.', 'A book about cities.', 'A book about rain.'],
        answer: 'A book about gardens.',
        explanation: 'At the end, Mina borrowed a book about gardens.',
      },
      {
        id: 'yellow-door-q3',
        prompt: 'How did the library feel inside?',
        options: ['Warm and full of books.', 'Dark and empty.', 'Busy and noisy.'],
        answer: 'Warm and full of books.',
        explanation: 'Mina found a warm room full of books when she entered.',
      },
      {
        id: 'yellow-door-q4',
        prompt: 'Where did the librarian show Mina a chair?',
        options: ['Near the window.', 'Beside the door.', 'Behind the desk.'],
        answer: 'Near the window.',
        explanation: 'The librarian showed Mina a chair near the window.',
      },
      {
        id: 'yellow-door-q5',
        prompt: 'What became part of Mina’s morning?',
        options: ['The yellow door.', 'A rainy walk.', 'A new umbrella.'],
        answer: 'The yellow door.',
        explanation: 'After that day, the yellow door became part of Mina’s morning.',
      },
    ],
  },
  {
    id: 'small-brave-choice',
    title: 'A small, brave choice',
    description: 'An intermediate story about trying something before feeling ready.',
    level: 'B1',
    minutes: 8,
    topic: 'Short story',
    paragraphs: [
      'Leo had practised his presentation many times, but he still felt nervous. The topic was local parks, and he cared about it more than he cared about sounding perfect.',
      'Just before the meeting, his notes fell onto the floor. For a moment, Leo thought about staying silent. Then he took a breath and chose three ideas he could remember.',
      'His talk was not flawless. He paused twice and forgot one number. But people listened, asked questions, and thanked him for making the subject easy to understand. Leo left with a useful lesson: preparation matters, but courage makes room for it.',
    ],
    words: ['flawless — without any mistakes', 'make room for — allow something to happen', 'worth — having enough value to do'],
    questions: [
      {
        id: 'small-brave-q1',
        prompt: 'What happened to Leo’s notes?',
        options: ['He left them at home.', 'They fell onto the floor.', 'A friend borrowed them.'],
        answer: 'They fell onto the floor.',
        explanation: 'The notes fell just before the meeting.',
      },
      {
        id: 'small-brave-q2',
        prompt: 'What is the main lesson of the story?',
        options: ['Presentations should be very long.', 'Perfect notes are more important than ideas.', 'Courage helps preparation become useful.'],
        answer: 'Courage helps preparation become useful.',
        explanation: 'Leo discovers that preparation matters, but courage makes room for it.',
      },
      {
        id: 'small-brave-q3',
        prompt: 'What was Leo’s presentation about?',
        options: ['Local parks.', 'Old libraries.', 'Public transport.'],
        answer: 'Local parks.',
        explanation: 'Leo had practised a presentation about local parks.',
      },
      {
        id: 'small-brave-q4',
        prompt: 'How many ideas did Leo choose to remember?',
        options: ['Three.', 'One.', 'Ten.'],
        answer: 'Three.',
        explanation: 'He took a breath and chose three ideas he could remember.',
      },
      {
        id: 'small-brave-q5',
        prompt: 'How did people respond to Leo’s talk?',
        options: ['They listened and asked questions.', 'They left immediately.', 'They corrected every sentence.'],
        answer: 'They listened and asked questions.',
        explanation: 'People listened, asked questions, and thanked Leo for making the subject clear.',
      },
    ],
  },
  {
    id: 'attention-garden',
    title: 'The garden of attention',
    description: 'A reflective text about choosing what deserves our notice.',
    level: 'C1',
    minutes: 12,
    topic: 'Essay',
    paragraphs: [
      'Attention is often described as a spotlight, but it may be closer to a garden. A spotlight simply points at one object. A garden asks us to decide what to water, what to remove, and what to let grow slowly.',
      'Modern life offers an endless supply of urgent signals. Each one seems to deserve an immediate response, yet urgency is not the same as importance. A thoughtful reader learns to leave a little unclaimed space in the day.',
      'That space is not empty. It is where connections become visible: between one paragraph and the next, between a question and a possible answer, between the person we are today and the person we are practising to become.',
    ],
    words: ['unclaimed — not taken or used by anyone', 'signal — a sign that communicates information', 'become visible — start to be seen or understood'],
    questions: [
      {
        id: 'attention-q1',
        prompt: 'Why does the author compare attention to a garden?',
        options: ['Both need choices and care over time.', 'Both are bright and easy to see.', 'Both grow without human effort.'],
        answer: 'Both need choices and care over time.',
        explanation: 'The garden metaphor focuses on deciding what to water, remove, and let grow.',
      },
      {
        id: 'attention-q2',
        prompt: 'What does the text say about urgency?',
        options: ['It always makes something important.', 'It is not the same as importance.', 'It should be ignored completely.'],
        answer: 'It is not the same as importance.',
        explanation: 'The author separates urgent signals from what is truly important.',
      },
      {
        id: 'attention-q3',
        prompt: 'What does a garden ask us to decide?',
        options: ['What to water, remove, and let grow.', 'Which spotlight to buy.', 'How to answer every signal.'],
        answer: 'What to water, remove, and let grow.',
        explanation: 'The garden image is about choosing what deserves care over time.',
      },
      {
        id: 'attention-q4',
        prompt: 'What does modern life offer an endless supply of?',
        options: ['Urgent signals.', 'Quiet gardens.', 'Unclaimed books.'],
        answer: 'Urgent signals.',
        explanation: 'The second paragraph says modern life offers an endless supply of urgent signals.',
      },
      {
        id: 'attention-q5',
        prompt: 'What can become visible in unclaimed space?',
        options: ['Connections.', 'A faster schedule.', 'A perfect answer.'],
        answer: 'Connections.',
        explanation: 'The final paragraph says connections become visible in that space.',
      },
    ],
  },
  {
    id: 'night-train',
    title: 'The night train',
    description: 'A gentle story about a journey, a conversation, and noticing the ordinary.',
    level: 'A2',
    minutes: 6,
    topic: 'Short story',
    paragraphs: [
      'Nora took the night train to visit her aunt. She sat beside the window and watched the lights move across the dark countryside.',
      'At the next station, an old man joined her carriage. He carried a small paper bag and told Nora that he was travelling to see his first grandchild.',
      'They talked until the train reached the coast. Nora stepped onto the platform feeling less tired. The journey had been ordinary, but the conversation made it feel special.',
    ],
    words: ['carriage — one section of a train', 'countryside — land outside towns and cities', 'ordinary — normal, not special or unusual'],
    questions: [
      {
        id: 'night-train-q1',
        prompt: 'Why was Nora taking the train?',
        options: ['To visit her aunt.', 'To start a new job.', 'To meet a teacher.'],
        answer: 'To visit her aunt.',
        explanation: 'The first sentence tells us that Nora was travelling to visit her aunt.',
      },
      {
        id: 'night-train-q2',
        prompt: 'What did Nora watch from the window?',
        options: ['Lights across the countryside.', 'Boats on the sea.', 'People in a busy market.'],
        answer: 'Lights across the countryside.',
        explanation: 'Nora watched the lights move across the dark countryside.',
      },
      {
        id: 'night-train-q3',
        prompt: 'What did the old man carry?',
        options: ['A small paper bag.', 'A large suitcase.', 'A bunch of flowers.'],
        answer: 'A small paper bag.',
        explanation: 'The story says he carried a small paper bag.',
      },
      {
        id: 'night-train-q4',
        prompt: 'Who was the old man going to see?',
        options: ['His first grandchild.', 'His old friend.', 'His brother.'],
        answer: 'His first grandchild.',
        explanation: 'He was travelling to see his first grandchild.',
      },
      {
        id: 'night-train-q5',
        prompt: 'Why did the journey feel special to Nora?',
        options: ['The conversation changed it.', 'The train was very fast.', 'She found a new job.'],
        answer: 'The conversation changed it.',
        explanation: 'The ordinary journey felt special because of the conversation.',
      },
    ],
  },
  {
    id: 'water-city',
    title: 'The city that learned from water',
    description: 'A history text about how an old city adapted to rivers, floods, and trade.',
    level: 'B1',
    minutes: 8,
    topic: 'History',
    paragraphs: [
      'Many old cities grew beside rivers because water helped people travel, grow food, and exchange goods. But the same river could also bring floods when heavy rain arrived.',
      'In one European city, builders slowly raised streets and improved channels for moving water. They learned from each flood and changed the city a little at a time.',
      'The result was not a perfect plan made in one year. It was a long conversation between people, buildings, and the river. The city survived because its residents learned to adapt instead of pretending nature would stay still.',
    ],
    words: ['adapt — change to work better in new conditions', 'channel — a passage that carries water', 'residents — people who live in a place'],
    questions: [
      {
        id: 'water-city-q1',
        prompt: 'Why did many old cities grow beside rivers?',
        options: ['Rivers supported travel, food, and trade.', 'Rivers made every city safe.', 'Rivers were always easy to control.'],
        answer: 'Rivers supported travel, food, and trade.',
        explanation: 'The first paragraph lists travel, growing food, and exchanging goods.',
      },
      {
        id: 'water-city-q2',
        prompt: 'What problem could the river bring?',
        options: ['Floods after heavy rain.', 'A lack of sunlight.', 'Too many roads.'],
        answer: 'Floods after heavy rain.',
        explanation: 'The text explains that heavy rain could make the river flood.',
      },
      {
        id: 'water-city-q3',
        prompt: 'What did builders improve?',
        options: ['Streets and channels for water.', 'Ships and mountain paths.', 'Markets and theatres.'],
        answer: 'Streets and channels for water.',
        explanation: 'Builders raised streets and improved channels for moving water.',
      },
      {
        id: 'water-city-q4',
        prompt: 'How did the city change?',
        options: ['A little at a time.', 'All at once in one year.', 'Only after the river disappeared.'],
        answer: 'A little at a time.',
        explanation: 'The city adapted gradually by learning from each flood.',
      },
      {
        id: 'water-city-q5',
        prompt: 'What helped the city survive?',
        options: ['Residents learned to adapt.', 'People ignored nature.', 'The river stopped moving.'],
        answer: 'Residents learned to adapt.',
        explanation: 'The final sentence says adaptation helped the city survive.',
      },
    ],
  },
  {
    id: 'question-before-answer',
    title: 'The question before the answer',
    description: 'A practical philosophy text about curiosity, uncertainty, and better decisions.',
    level: 'B2',
    minutes: 9,
    topic: 'Philosophy',
    paragraphs: [
      'When people face a difficult decision, they often search for an answer immediately. Yet a useful answer depends on the question we ask first.',
      'A person who asks “How can I win?” may miss a better question: “What would make this fair?” Someone who asks “How can I finish faster?” may forget to ask whether the work is worth doing at all.',
      'Good questions do not make uncertainty disappear. They give uncertainty a shape we can work with. Curiosity is not a delay before thinking; it is one of the ways thinking begins.',
    ],
    words: ['uncertainty — the feeling of not knowing what will happen', 'fair — treating people equally and reasonably', 'curiosity — a strong wish to learn or know more'],
    questions: [
      {
        id: 'question-before-answer-q1',
        prompt: 'What do people often search for immediately?',
        options: ['An answer.', 'A new job.', 'A quiet room.'],
        answer: 'An answer.',
        explanation: 'The first paragraph says people often search for an answer immediately.',
      },
      {
        id: 'question-before-answer-q2',
        prompt: 'What better question might replace “How can I win?”',
        options: ['What would make this fair?', 'Where is the finish line?', 'Who is watching me?'],
        answer: 'What would make this fair?',
        explanation: 'The text contrasts winning with thinking about fairness.',
      },
      {
        id: 'question-before-answer-q3',
        prompt: 'What might a person forget when trying to finish faster?',
        options: ['Whether the work is worth doing.', 'How to buy a new tool.', 'Who started the work.'],
        answer: 'Whether the work is worth doing.',
        explanation: 'The text says speed can make us forget to question the value of the work.',
      },
      {
        id: 'question-before-answer-q4',
        prompt: 'What do good questions do with uncertainty?',
        options: ['Give it a shape we can work with.', 'Make it disappear forever.', 'Turn it into a simple fact.'],
        answer: 'Give it a shape we can work with.',
        explanation: 'Good questions do not remove uncertainty, but they make it more workable.',
      },
      {
        id: 'question-before-answer-q5',
        prompt: 'How does the author describe curiosity?',
        options: ['A way thinking begins.', 'A reason to avoid decisions.', 'A sign that someone is confused.'],
        answer: 'A way thinking begins.',
        explanation: 'The final sentence calls curiosity one of the ways thinking begins.',
      },
    ],
  },
  {
    id: 'trees-share',
    title: 'How trees share a neighbourhood',
    description: 'An accessible science text about roots, fungi, and cooperation in a forest.',
    level: 'B2',
    minutes: 10,
    topic: 'Science',
    paragraphs: [
      'A forest can look like a collection of separate trees, but underground it may be more connected than we imagine. Tree roots meet threads of fungi that spread through the soil.',
      'These threads can help move water and nutrients between plants. A tree in a sunny place may produce more sugar, while a young tree in the shade may need extra support.',
      'Scientists are still studying exactly how these networks work. The important lesson is not that every forest behaves like a perfect community. It is that living systems often depend on relationships we cannot see from above.',
    ],
    words: ['fungi — living things such as mushrooms and moulds', 'nutrient — a substance that helps a living thing grow', 'network — a group of connected parts'],
    questions: [
      {
        id: 'trees-share-q1',
        prompt: 'What meets tree roots underground?',
        options: ['Threads of fungi.', 'Pieces of glass.', 'Small roads.'],
        answer: 'Threads of fungi.',
        explanation: 'The first paragraph explains that roots meet threads of fungi in the soil.',
      },
      {
        id: 'trees-share-q2',
        prompt: 'What can the fungal threads help move?',
        options: ['Water and nutrients.', 'Sunlight and wind.', 'Leaves and branches.'],
        answer: 'Water and nutrients.',
        explanation: 'The threads can help move water and nutrients between plants.',
      },
      {
        id: 'trees-share-q3',
        prompt: 'Why might a young tree need extra support?',
        options: ['It may be growing in the shade.', 'It may be too close to the sun.', 'It may have too many flowers.'],
        answer: 'It may be growing in the shade.',
        explanation: 'The text compares a sunny tree with a young tree growing in the shade.',
      },
      {
        id: 'trees-share-q4',
        prompt: 'What are scientists still studying?',
        options: ['Exactly how the networks work.', 'How to make every tree identical.', 'Why forests have no relationships.'],
        answer: 'Exactly how the networks work.',
        explanation: 'The third paragraph says scientists are still studying the networks.',
      },
      {
        id: 'trees-share-q5',
        prompt: 'What is the important lesson from the text?',
        options: ['Living systems depend on hidden relationships.', 'Every forest is a perfect community.', 'Trees never compete for resources.'],
        answer: 'Living systems depend on hidden relationships.',
        explanation: 'The final sentence highlights relationships we cannot see from above.',
      },
    ],
  },
  {
    id: 'public-bench',
    title: 'The quiet power of a public bench',
    description: 'A real-world reflection on how small shared spaces can change city life.',
    level: 'C1',
    minutes: 11,
    topic: 'Real world',
    paragraphs: [
      'A public bench seems like a modest object. It does not solve a city’s housing problem, reduce traffic, or produce electricity. Yet it can change who is able to pause in a neighbourhood.',
      'A bench gives an older person a place to rest, a parent somewhere to wait, and a stranger a chance to watch the world without buying anything. These uses are easy to overlook because they are quiet.',
      'Public spaces are often judged by what they produce quickly. A bench suggests another measure: what kinds of meeting, rest, and attention become possible when a place welcomes people without asking them to spend money?',
    ],
    words: ['modest — simple and not impressive in size or appearance', 'overlook — fail to notice or consider', 'measure — a way of judging or comparing something'],
    questions: [
      {
        id: 'public-bench-q1',
        prompt: 'What does the bench not do according to the text?',
        options: ['Solve major city problems.', 'Give people a place to rest.', 'Welcome people without a purchase.'],
        answer: 'Solve major city problems.',
        explanation: 'The opening says the bench does not solve housing, traffic, or energy problems.',
      },
      {
        id: 'public-bench-q2',
        prompt: 'Who might use the bench to rest?',
        options: ['An older person.', 'Only a city worker.', 'A shop owner counting money.'],
        answer: 'An older person.',
        explanation: 'The second paragraph gives an older person as one example.',
      },
      {
        id: 'public-bench-q3',
        prompt: 'Why are the bench’s uses easy to overlook?',
        options: ['They are quiet.', 'They are expensive.', 'They happen only at night.'],
        answer: 'They are quiet.',
        explanation: 'The text says these uses are easy to overlook because they are quiet.',
      },
      {
        id: 'public-bench-q4',
        prompt: 'What do public spaces often get judged by?',
        options: ['What they produce quickly.', 'How many benches they contain.', 'How much silence they create.'],
        answer: 'What they produce quickly.',
        explanation: 'The final paragraph contrasts quick production with slower human benefits.',
      },
      {
        id: 'public-bench-q5',
        prompt: 'What alternative measure does a bench suggest?',
        options: ['The kinds of meeting and rest it makes possible.', 'The amount of electricity it produces.', 'The number of products people buy.'],
        answer: 'The kinds of meeting and rest it makes possible.',
        explanation: 'The final question asks us to measure welcome, rest, meeting, and attention.',
      },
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
    paragraphs: [
      'The Silk Roads were not a single road drawn on a map. They were a changing network of paths connecting towns, ports, and markets across Asia, the Middle East, and Europe.',
      'Merchants carried silk, spices, glass, and paper, but goods were only part of the exchange. Languages, religions, inventions, and stories also moved from one community to another.',
      'The routes changed with weather, politics, and local knowledge. This is why the history of the Silk Roads is also a history of connection: no single place controlled every conversation.',
    ],
    words: ['network — a system of connected people or places', 'exchange — the act of giving one thing and receiving another', 'route — a way from one place to another'],
    questions: [
      {
        id: 'silk-road-q1',
        prompt: 'What travelled besides physical goods?',
        options: ['Only soldiers and kings.', 'Languages, religions, inventions, and stories.', 'Modern computers and machines.'],
        answer: 'Languages, religions, inventions, and stories.',
        explanation: 'The text describes ideas and culture travelling along with goods.',
      },
      {
        id: 'silk-road-q2',
        prompt: 'Why did the routes change?',
        options: ['Because of weather, politics, and local knowledge.', 'Because there was only one map.', 'Because merchants stopped travelling.'],
        answer: 'Because of weather, politics, and local knowledge.',
        explanation: 'The final paragraph lists these forces as reasons for change.',
      },
    ],
  },
  {
    id: 'good-life',
    title: 'What is a good life?',
    description: 'A clear introduction to an old philosophical question.',
    level: 'C1',
    minutes: 12,
    topic: 'Philosophy',
    paragraphs: [
      'When philosophers ask what makes a life good, they are not always asking how to feel happy every minute. They are asking what kind of life is worth choosing, even when it includes effort, uncertainty, and loss.',
      'Aristotle thought a good life involved practising excellent habits. The Stoics focused on the quality of our responses, especially when events were outside our control. Other thinkers have argued that friendship, freedom, knowledge, or service gives life its shape.',
      'There may be no single answer. The question remains useful because it turns a vague wish for “a better life” into a conversation about values. To answer it, we must notice what we admire and what we are willing to practise.',
    ],
    words: ['worth choosing — valuable enough to select', 'habit — an action repeated until it becomes familiar', 'vague — not clearly explained or understood'],
    questions: [
      {
        id: 'good-life-q1',
        prompt: 'What question do philosophers explore here?',
        options: ['How to avoid every difficult feeling.', 'What kind of life is worth choosing.', 'How to become famous quickly.'],
        answer: 'What kind of life is worth choosing.',
        explanation: 'The opening sentence frames the central philosophical question.',
      },
      {
        id: 'good-life-q2',
        prompt: 'Why does the author say the question is useful?',
        options: ['It gives everyone the exact same answer.', 'It turns a vague wish into a conversation about values.', 'It removes the need to make choices.'],
        answer: 'It turns a vague wish into a conversation about values.',
        explanation: 'The final paragraph explains how the question makes values more visible.',
      },
    ],
  },
];

const vocabularyWords: VocabularyWord[] = [
  { id: 'make-room', word: 'make room for', definition: 'to allow time, space, or attention for something', chunk: 'make room for a new idea', sentence: 'A short walk can make room for a better idea.', level: 'B1' },
  { id: 'come-across', word: 'come across', definition: 'to find something or meet someone by chance', chunk: 'come across an old letter', sentence: 'I came across a useful phrase while reading.', level: 'B1' },
  { id: 'keep-in-mind', word: 'keep in mind', definition: 'to remember or consider something', chunk: 'keep in mind that...', sentence: 'Keep in mind that progress is rarely a straight line.', level: 'A2' },
  { id: 'subtle', word: 'subtle', definition: 'small but important and not easy to notice', chunk: 'a subtle difference', sentence: 'The author makes a subtle difference between fear and caution.', level: 'C1' },
  { id: 'follow-through', word: 'follow-through', definition: 'the action of finishing what you started', chunk: 'show real follow-through', sentence: 'Good intentions matter, but follow-through changes the result.', level: 'B2' },
  { id: 'take-for-granted', word: 'take for granted', definition: 'to fail to appreciate something because it feels normal', chunk: 'never take it for granted', sentence: 'We should not take quiet time for granted.', level: 'B2' },
];

const listeningLessons = [
  {
    id: 'morning-routine',
    title: 'A slower morning',
    level: 'A2' as Level,
    minutes: 4,
    description: 'Practise everyday language for routines, time, and small choices.',
    transcript: 'I used to check my phone as soon as I woke up. Now I open the window, drink some water, and write down one thing I want to finish. The morning still moves quickly, but I feel more present in it.',
    phrases: ['as soon as', 'write down', 'feel present'],
  },
  {
    id: 'museum-guide',
    title: 'A guide in the museum',
    level: 'B2' as Level,
    minutes: 7,
    description: 'Listen for detail, contrast, and language used to describe ideas.',
    transcript: 'The painting may look quiet at first, but notice the direction of the hands. They lead your eye towards the open window, where the brightest part of the scene begins. The artist is not only showing a room; they are showing a decision.',
    phrases: ['at first', 'lead your eye', 'not only... but also...'],
  },
];

const speakingPrompts = [
  { title: 'Tell the story behind an object', level: 'A2', prompt: 'Choose an object near you. What is it, where did it come from, and why is it useful?' },
  { title: 'A choice you changed your mind about', level: 'B1', prompt: 'Describe a decision you once made and explain what changed your mind later.' },
  { title: 'Is attention a skill?', level: 'C1', prompt: 'Give your opinion. Use one example, one contrast, and one sentence that begins with “On the other hand...”' },
];

const gameQuestions = [
  {
    prompt: 'In chess, what does it mean to “develop” a piece?',
    options: ['Move it toward a useful active square.', 'Hide it behind a pawn forever.', 'Trade it for the opponent’s king.'],
    answer: 'Move it toward a useful active square.',
    explanation: 'Developing a piece means bringing it into play so it can influence the board.',
  },
  {
    prompt: 'If someone says “I need to think this through”, what do they mean?',
    options: ['They need more time to consider it.', 'They have forgotten the question.', 'They want to end the conversation immediately.'],
    answer: 'They need more time to consider it.',
    explanation: 'Think something through means to consider it carefully from beginning to end.',
  },
  {
    prompt: 'Choose the most natural chunk:',
    options: ['make a decision', 'do a decision', 'put a decision'],
    answer: 'make a decision',
    explanation: 'Make a decision is the natural English collocation.',
  },
];

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(date);
}

function readingWordFromNote(note: string, level: Level): ReadingWord {
  const separator = note.indexOf(' — ');
  const word = separator === -1 ? note : note.slice(0, separator);
  const definition = separator === -1 ? note : note.slice(separator + 3);
  const key = word.toLowerCase();
  return {
    id: `reading-word:${key.replace(/[^a-z0-9]+/g, '-')}`,
    word,
    definition,
    example: readingWordExamples[key] ?? `The word “${word}” is useful when you talk about this idea.`,
    level,
  };
}

function readState(): LearningState {
  const fallback: LearningState = { xp: 740, level: 'B1', goalMinutes: 30, completed: ['daily-vocabulary'], reviewedWords: ['keep-in-mind'], savedVocabulary: [], dailyMinutes: {}, streak: 4 };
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
          <div><div className="eyebrow">Reading milestone</div><h2>{isFinished ? 'Text complete. Let it settle.' : 'Finished reading?'}</h2><p>{isFinished ? 'You earned XP for giving this text your full attention.' : 'Mark the text complete when you have read it once and are ready for the questions.'}</p></div>
          <button className={isFinished ? 'secondary-button' : 'primary-button'} onClick={() => onFinish(text)} disabled={isFinished} data-testid="button-finish-reading">{isFinished ? <><Check size={15} /> Completed</> : <><BookOpen size={15} /> Finish text · +30 XP</>}</button>
        </section>
      )}
      <section className="comprehension-block">
        <div className="eyebrow">Check your understanding</div>
        <h2>{text.questions.length} questions, no pressure.</h2>
        <div className="quiz-progress"><span>{answeredCount}/{text.questions.length} answered</span><div><span style={{ width: `${(answeredCount / text.questions.length) * 100}%` }} /></div>{isReading && answeredCount === text.questions.length && <strong>+30 XP complete</strong>}</div>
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
                  {selected && <p className={`quiz-feedback ${correct ? 'feedback-correct' : 'feedback-wrong'}`}>{correct ? `Correct. ${question.explanation}` : `Not quite. ${question.explanation}`}</p>}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function StudyApp() {
  const now = useMemo(() => new Date(), []);
  const todayKey = dateKey(now);
  const [section, setSection] = useState<Section>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [learning, setLearning] = useState<LearningState>(() => readState());
  const [notice, setNotice] = useState('');
  const [levelFilter, setLevelFilter] = useState<Level | 'All'>('All');
  const [selectedReading, setSelectedReading] = useState<LearningText | null>(null);
  const [selectedHistory, setSelectedHistory] = useState<LearningText | null>(null);
  const [quizChoices, setQuizChoices] = useState<Record<string, string>>({});
  const [vocabularyIndex, setVocabularyIndex] = useState(0);
  const [vocabularyRevealed, setVocabularyRevealed] = useState(false);
  const [listeningSpeed, setListeningSpeed] = useState(0.9);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingSeconds, setSpeakingSeconds] = useState(120);
  const [speakingPromptIndex, setSpeakingPromptIndex] = useState(0);
  const [gameIndex, setGameIndex] = useState(0);
  const [gameChoice, setGameChoice] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(learning));
    } catch {
      setNotice('Your progress is safe for this session, but could not be saved locally.');
    }
  }, [learning]);

  useEffect(() => {
    if (!isSpeaking) return;
    const interval = window.setInterval(() => {
      setSpeakingSeconds((seconds) => {
        if (seconds <= 1) {
          setIsSpeaking(false);
          awardActivity('speaking-timed', 4, 35);
          setNotice('Speaking practice complete. Your ideas count, even when the sentence is still growing.');
          return 120;
        }
        return seconds - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isSpeaking]);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const todayMinutes = learning.dailyMinutes[todayKey] ?? 0;
  const goalPercent = Math.min(100, Math.round((todayMinutes / learning.goalMinutes) * 100));
  const currentVocabulary = vocabularyWords[vocabularyIndex % vocabularyWords.length];
  const currentPrompt = speakingPrompts[speakingPromptIndex];
  const currentGame = gameQuestions[gameIndex];
  const levelName = learning.xp < 400 ? 'Starting out' : learning.xp < 900 ? 'Steady learner' : learning.xp < 1600 ? 'Confident learner' : 'Independent learner';
  const xpInLevel = learning.xp % 1000;
  const xpPercent = Math.round((xpInLevel / 1000) * 100);

  function awardActivity(id: string, minutes: number, xp: number) {
    if (learning.completed.includes(id)) return;
    setLearning((current) => ({
      ...current,
      xp: current.xp + xp,
      completed: [...current.completed, id],
      dailyMinutes: { ...current.dailyMinutes, [todayKey]: (current.dailyMinutes[todayKey] ?? 0) + minutes },
    }));
    setNotice(`+${xp} XP · A little more English is now part of your day.`);
  }

  function changeSection(next: Section) {
    setSection(next);
    setMobileMenuOpen(false);
    setSelectedReading(null);
    setSelectedHistory(null);
    if (next === 'reading' || next === 'history') setLevelFilter(learning.level);
    setNotice('');
  }

  function answerQuestion(question: QuizQuestion, option: string) {
    setQuizChoices((current) => ({ ...current, [question.id]: option }));
    if (option === question.answer) awardActivity(`quiz:${question.id}`, 2, 18);
  }

  function answerGame(option: string) {
    setGameChoice(option);
    if (option === currentGame.answer) awardActivity(`game:${gameIndex}`, 3, 20);
  }

  function readAloud(text: string) {
    if (!('speechSynthesis' in window)) {
      setNotice('Your browser does not offer offline read-aloud, but the transcript is ready below.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = listeningSpeed;
    utterance.onend = () => setNotice('Listening finished. Read the transcript once more and notice one new phrase.');
    window.speechSynthesis.speak(utterance);
    setNotice('Listening now. Let the sentence arrive before you translate it.');
  }

  function toggleSpeaking() {
    if (isSpeaking) {
      setIsSpeaking(false);
    } else {
      setIsSpeaking(true);
      setNotice('Two minutes for your voice. Keep going when the sentence feels imperfect.');
    }
  }

  function resetSpeaking() {
    setIsSpeaking(false);
    setSpeakingSeconds(120);
  }

  function renderNav(mobile = false) {
    return (
      <nav className={mobile ? 'mobile-menu' : 'nav-list'} aria-label="Main navigation">
        <div className="nav-label">{mobile ? 'Learn' : 'Your learning desk'}</div>
        {navItems.map(({ id, label, icon: Icon }) => (
          <button className={`nav-button ${section === id ? 'active' : ''}`} key={id} onClick={() => changeSection(id)} data-testid={`nav-${id}`}>
            <Icon size={16} /><span>{label}</span>
            {id === 'progress' && <span className="nav-xp">{learning.xp} XP</span>}
          </button>
        ))}
      </nav>
    );
  }

  function renderTopline() {
    const currentLabel = navItems.find((item) => item.id === section)?.label ?? 'Overview';
    return (
      <div className="topline reveal">
        <div>
          <div className="eyebrow">Your English practice · {new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(now)}</div>
          <h1 className="page-title">{section === 'home' ? 'Good afternoon, Hawkar.' : currentLabel}</h1>
          <p className="page-intro">{section === 'home' ? 'A little structure for the English you want to carry into the world.' : 'Small, useful practice that stays with you.'}</p>
        </div>
        <div className="topline-pills">
          <div className="xp-pill"><Star size={14} fill="currentColor" /> {learning.xp} XP</div>
          <div className="date-chip"><Clock3 size={14} /> {formatDate(now)}</div>
        </div>
      </div>
    );
  }

  function renderGoalCard() {
    return (
      <section className="goal-card paper-card reveal delay-1" data-testid="card-daily-goal">
        <div className="card-kicker"><span className="kicker-dot" /> Today’s learning goal</div>
        <div className="goal-card-main">
          <div className="goal-ring" style={{ ['--progress' as string]: `${goalPercent * 3.6}deg` }}><div><strong>{todayMinutes}</strong><span>/ {learning.goalMinutes} min</span></div></div>
          <div>
            <h2>{goalPercent >= 100 ? 'Your goal is complete.' : 'Make room for one good session.'}</h2>
            <p>{goalPercent >= 100 ? 'You showed up for your English today. Come back tomorrow with the same gentle confidence.' : 'Read, listen, speak, or review a few words. The goal is a direction, not a test.'}</p>
          </div>
        </div>
        <div className="goal-actions">
          {[20, 30, 45].map((minutes) => <button className={`goal-choice ${learning.goalMinutes === minutes ? 'selected' : ''}`} key={minutes} onClick={() => setLearning((current) => ({ ...current, goalMinutes: minutes }))} data-testid={`button-goal-${minutes}`}>{minutes} min</button>)}
          <button className="light-button" onClick={() => changeSection('reading')} data-testid="button-start-learning"><Play size={13} fill="currentColor" /> Start learning</button>
        </div>
      </section>
    );
  }

  function renderHome() {
    const activities = [
      { id: 'daily-reading', title: 'Read a short story', detail: 'The library with a yellow door', meta: 'A2 · 5 min', icon: BookOpen, section: 'reading' as Section, minutes: 5, xp: 30 },
      { id: 'daily-listening', title: 'Listen for a phrase', detail: 'A slower morning', meta: 'A2 · 4 min', icon: Headphones, section: 'listening' as Section, minutes: 4, xp: 25 },
      { id: 'daily-vocabulary', title: 'Review useful chunks', detail: 'make room for · come across', meta: 'B1 · 6 min', icon: Languages, section: 'vocabulary' as Section, minutes: 6, xp: 25 },
    ];
    return (
      <>
        {renderTopline()}
        {notice && <div className="notice reveal" data-testid="status-notice">{notice}</div>}
        <div className="home-grid">
          {renderGoalCard()}
          <section className="welcome-card paper-card reveal delay-2">
            <div className="card-kicker"><Sparkles size={14} /> A free place to begin</div>
            <h2>English is a practice, not a performance.</h2>
            <p>Everything here works offline and stays on this device. No account, paywall, or subscription—just a few useful pages to return to.</p>
            <div className="home-level-selector">
              <div className="eyebrow">Choose your level</div>
              <div className="level-choice-row">
                {(['A2', 'B1', 'B2', 'C1'] as Level[]).map((level) => (
                  <button className={`home-level-choice ${learning.level === level ? 'selected' : ''}`} key={level} onClick={() => { setLearning((current) => ({ ...current, level })); setLevelFilter(level); }} data-testid={`button-home-level-${level}`}>
                    {level}
                  </button>
                ))}
              </div>
            </div>
            <div className="welcome-foot"><span><Check size={13} /> {learning.streak} day rhythm</span><span><Flame size={13} /> Level {Math.floor(learning.xp / 1000) + 1}</span></div>
          </section>
        </div>
        <section className="feature-section reveal delay-2">
          <div className="section-heading">
            <div><div className="eyebrow">Your English library</div><h2>Choose your next place to go.</h2></div>
            <span>{learning.level} lane · all free</span>
          </div>
          <div className="feature-grid">
            {navItems.filter((item) => item.id !== 'home').map(({ id, label, icon: Icon }, index) => {
              const featureId = id as Exclude<Section, 'home'>;
              const featureCopy: Record<Exclude<Section, 'home'>, string> = {
                reading: 'Stories and ideas with questions to keep you curious.',
                listening: 'Hear the shape of natural sentences offline.',
                vocabulary: 'Useful chunks, examples, and quick review.',
                speaking: 'Two minutes to make your meaning audible.',
                history: 'Big questions from history and philosophy.',
                games: 'Play with strategy, collocations, and focus.',
                progress: 'See your XP, streak, and study time grow.',
              };
              const featureMeta: Record<Exclude<Section, 'home'>, string> = {
                reading: `${learning.level} · 3 texts`,
                listening: '2 lessons',
                vocabulary: `${learning.reviewedWords.length} reviewed`,
                speaking: '2 min prompts',
                history: '2 texts',
                games: '3 challenges',
                progress: `${learning.xp} XP`,
              };
              return (
                <button className={`feature-tile feature-tone-${index + 1}`} key={featureId} onClick={() => changeSection(featureId)} data-testid={`button-feature-${featureId}`}>
                  <span className="feature-tile-icon"><Icon size={22} /></span>
                  <span className="feature-tile-label">{label}</span>
                  <span className="feature-tile-copy">{featureCopy[featureId]}</span>
                  <span className="feature-tile-footer"><span>{featureMeta[featureId]}</span><ChevronRight size={15} /></span>
                </button>
              );
            })}
          </div>
        </section>
        <div className="home-lower-grid">
          <section className="path-card paper-card reveal delay-2">
            <div className="section-heading"><div><div className="eyebrow">A gentle path for today</div><h2>Choose one thing.</h2></div><span>{activities.filter((activity) => learning.completed.includes(activity.id)).length}/3 done</span></div>
            <div className="activity-list">
              {activities.map((activity) => {
                const done = learning.completed.includes(activity.id);
                const Icon = activity.icon;
                return (
                  <button className={`activity-row ${done ? 'done' : ''}`} key={activity.id} onClick={() => changeSection(activity.section)} data-testid={`button-activity-${activity.id}`}>
                    <span className="activity-icon"><Icon size={17} /></span>
                    <span className="activity-copy"><strong>{activity.title}</strong><small>{activity.detail}</small></span>
                    <span className="activity-meta"><span>{activity.meta}</span>{done ? <Check size={15} /> : <ChevronRight size={15} />}</span>
                  </button>
                );
              })}
            </div>
          </section>
          <section className="phrase-card paper-card reveal delay-3">
            <div className="card-kicker"><span className="kicker-dot" /> Phrase to carry</div>
            <blockquote>“Take your time. The idea is still worth saying.”</blockquote>
            <p><strong>take your time</strong> · a kind way to say “you do not need to hurry.”</p>
            <button className="quiet-button" onClick={() => changeSection('vocabulary')} data-testid="button-open-vocabulary">Open vocabulary <ChevronRight size={12} /></button>
          </section>
        </div>
        <section className="featured-section reveal delay-3">
          <div className="section-heading"><div><div className="eyebrow">Open a page</div><h2>Texts for curious minds.</h2></div><button className="quiet-button" onClick={() => changeSection('reading')} data-testid="button-view-all-reading">View all reading <ChevronRight size={12} /></button></div>
          <div className="featured-grid">
            {[readingTexts[1], historyTexts[1]].map((text) => (
              <button className="featured-card paper-card" key={text.id} onClick={() => { text.topic === 'Philosophy' ? setSelectedHistory(text) : setSelectedReading(text); setSection(text.topic === 'Philosophy' ? 'history' : 'reading'); }} data-testid={`button-featured-${text.id}`}>
                <div className="featured-top"><LevelBadge level={text.level} /><span>{text.minutes} min</span></div>
                <h3>{text.title}</h3>
                <p>{text.description}</p>
                <span className="featured-link">Read offline <ArrowLeft size={13} /></span>
              </button>
            ))}
          </div>
        </section>
      </>
    );
  }

  function renderReading() {
    if (selectedReading) return <TextDetail text={selectedReading} onBack={() => setSelectedReading(null)} onAnswer={answerQuestion} quizChoices={quizChoices} savedVocabulary={learning.savedVocabulary} />;
    const filtered = readingTexts.filter((text) => levelFilter === 'All' || text.level === levelFilter);
    return (
      <>
        <SectionHeader eyebrow="Stories, essays, and ideas" title="Read at your own pace." description="Short texts with level labels, useful words, and questions that reward attention." action={<button className="offline-badge" data-testid="status-reading-offline"><BookOpen size={14} /> Works offline</button>} />
        {notice && <div className="notice reveal" data-testid="status-reading-notice">{notice}</div>}
        <div className="filter-row" data-testid="reading-level-filters">{levels.map((level) => <button className={`filter-chip ${levelFilter === level ? 'selected' : ''}`} key={level} onClick={() => setLevelFilter(level)} data-testid={`button-reading-filter-${level}`}>{level === 'All' ? 'All levels' : level}</button>)}</div>
        <div className="library-grid reveal delay-1">
          {filtered.map((text) => {
            const done = learning.completed.includes(`reading:${text.id}`);
            return (
              <button className={`library-card paper-card ${done ? 'completed-card' : ''}`} key={text.id} onClick={() => setSelectedReading(text)} data-testid={`button-open-reading-${text.id}`}>
                <div className="library-top"><LevelBadge level={text.level} /><span>{text.minutes} min</span></div>
                <h2>{text.title}</h2><p>{text.description}</p>
                <div className="library-bottom"><span>{done ? <><Check size={13} /> Read today</> : <><BookOpen size={13} /> {text.topic}</>}</span><ChevronRight size={16} /></div>
              </button>
            );
          })}
        </div>
        <div className="tip-banner reveal delay-2"><Sparkles size={18} /><span><strong>Reading tip:</strong> Do not stop for every unknown word. Read once for the feeling, then return for the detail.</span></div>
      </>
    );
  }

  function renderListening() {
    return (
      <>
        <SectionHeader eyebrow="Your browser as a tiny language lab" title="Listen for the shape of a sentence." description="Offline-friendly listening practice using your device’s built-in voice. Read the transcript after you listen." action={<div className="speed-picker"><span>Voice speed</span>{[0.75, 0.9, 1].map((speed) => <button className={listeningSpeed === speed ? 'selected' : ''} onClick={() => setListeningSpeed(speed)} key={speed} data-testid={`button-speed-${speed}`}>{speed}×</button>)}</div>} />
        {notice && <div className="notice reveal" data-testid="status-listening-notice">{notice}</div>}
        <div className="listening-grid reveal delay-1">
          {listeningLessons.map((lesson) => {
            const done = learning.completed.includes(`listening:${lesson.id}`);
            return (
              <article className="listening-card paper-card" key={lesson.id} data-testid={`card-listening-${lesson.id}`}>
                <div className="library-top"><LevelBadge level={lesson.level} /><span>{lesson.minutes} min</span></div>
                <h2>{lesson.title}</h2><p>{lesson.description}</p>
                <div className="transcript-box"><div className="eyebrow">Transcript</div><p>{lesson.transcript}</p></div>
                <div className="phrase-row">{lesson.phrases.map((phrase) => <span key={phrase}>{phrase}</span>)}</div>
                <div className="listening-actions">
                  <button className="primary-button" onClick={() => { readAloud(lesson.transcript); awardActivity(`listening:${lesson.id}`, lesson.minutes, 25); }} data-testid={`button-play-listening-${lesson.id}`}><Volume2 size={15} /> Read aloud</button>
                  <span className={`done-note ${done ? 'is-done' : ''}`}>{done ? <><Check size={13} /> Practised</> : 'Free · no account needed'}</span>
                </div>
              </article>
            );
          })}
        </div>
        <div className="tip-banner reveal delay-2"><Headphones size={18} /><span><strong>Listening tip:</strong> On the second listen, catch one chunk rather than translating every word.</span></div>
      </>
    );
  }

  function renderVocabulary() {
    const word = currentVocabulary;
    const known = learning.reviewedWords.includes(word.id);
    return (
      <>
        <SectionHeader eyebrow="Words are easier in company" title="Build a vocabulary you can use." description="Review useful chunks, see them in a real sentence, and keep the words that feel ready." action={<div className="vocab-count"><Languages size={14} /> {learning.reviewedWords.length}/{vocabularyWords.length} reviewed</div>} />
        {notice && <div className="notice reveal" data-testid="status-vocabulary-notice">{notice}</div>}
        <div className="vocabulary-layout reveal delay-1">
          <section className="flashcard paper-card" data-testid="card-vocabulary">
            <div className="flashcard-top"><span className="eyebrow">Word {String((vocabularyIndex % vocabularyWords.length) + 1).padStart(2, '0')} of {vocabularyWords.length}</span><LevelBadge level={word.level} /></div>
            <div className="word-face">
              <div className="word-sound"><button onClick={() => readAloud(word.word)} aria-label={`Hear ${word.word}`} data-testid="button-hear-word"><Volume2 size={16} /></button></div>
              <h2>{word.word}</h2>
              <p>{vocabularyRevealed ? word.definition : 'What does this mean?'}</p>
            </div>
            {vocabularyRevealed && <div className="word-example"><div><span className="eyebrow">Useful chunk</span><strong>{word.chunk}</strong></div><div><span className="eyebrow">In a sentence</span><p>“{word.sentence}”</p></div></div>}
            <div className="flashcard-actions">
              {!vocabularyRevealed ? <button className="primary-button" onClick={() => setVocabularyRevealed(true)} data-testid="button-reveal-word">Reveal meaning <ChevronRight size={14} /></button> : <><button className="secondary-button" onClick={() => { setVocabularyRevealed(false); setVocabularyIndex((index) => index + 1); }} data-testid="button-review-again">Review again</button><button className="primary-button" onClick={() => { setLearning((current) => ({ ...current, reviewedWords: current.reviewedWords.includes(word.id) ? current.reviewedWords : [...current.reviewedWords, word.id] })); awardActivity(`vocabulary:${word.id}`, 3, 12); setVocabularyRevealed(false); setVocabularyIndex((index) => index + 1); }} data-testid="button-know-word"><Check size={15} /> I know it</button></>}
            </div>
            {known && <div className="known-note"><Check size={13} /> You have reviewed this word before. Seeing it again is useful.</div>}
          </section>
          <aside className="vocab-aside">
            <div className="aside-card paper-card"><div className="card-kicker"><Sparkles size={14} /> Why chunks?</div><h2>Store words with their neighbours.</h2><p>Native speakers remember phrases as small pieces. “Make room for” is easier to reach for than a lonely word like “room”.</p><div className="aside-rule" /><span className="aside-stat"><strong>12 XP</strong> for each new useful word</span></div>
            <div className="mini-level-card"><span className="eyebrow">Suggested next</span><strong>Read at B1</strong><p>Words become durable when you meet them in a story.</p><button className="quiet-button" onClick={() => changeSection('reading')} data-testid="button-vocabulary-to-reading">Find a story <ChevronRight size={12} /></button></div>
          </aside>
        </div>
      </>
    );
  }

  function renderSpeaking() {
    const timerLabel = `${String(Math.floor(speakingSeconds / 60)).padStart(2, '0')}:${String(speakingSeconds % 60).padStart(2, '0')}`;
    return (
      <>
        <SectionHeader eyebrow="Your voice belongs here" title="Speak before it feels perfect." description="Use a prompt, give yourself two minutes, and practise making meaning out loud. No recording and no judgement." action={<div className="offline-badge"><Mic2 size={14} /> Private by design</div>} />
        {notice && <div className="notice reveal" data-testid="status-speaking-notice">{notice}</div>}
        <div className="speaking-grid reveal delay-1">
          <section className="speaking-card paper-card">
            <div className="speaking-card-top"><LevelBadge level={currentPrompt.level as Level} /><span>2 min practice</span></div>
            <h2>{currentPrompt.title}</h2>
            <p className="speaking-prompt">{currentPrompt.prompt}</p>
            <div className={`speaking-timer ${isSpeaking ? 'running' : ''}`}><span>{timerLabel}</span><small>{isSpeaking ? 'Keep going' : 'Ready when you are'}</small></div>
            <div className="speaking-actions">
              <button className="primary-button" onClick={toggleSpeaking} data-testid="button-speaking-timer">{isSpeaking ? <><Pause size={15} /> Pause</> : <><Play size={15} fill="currentColor" /> Start speaking</>}</button>
              <button className="secondary-button" onClick={resetSpeaking} data-testid="button-reset-speaking"><RotateCcw size={14} /> Reset</button>
            </div>
          </section>
          <aside className="speaking-aside">
            <div className="aside-card paper-card"><div className="card-kicker"><Sparkles size={14} /> A kind rule</div><h2>Keep the sentence moving.</h2><p>If a word disappears, describe it another way. Communication is not a memory test.</p></div>
            <button className="prompt-switch paper-card" onClick={() => { setSpeakingPromptIndex((index) => (index + 1) % speakingPrompts.length); resetSpeaking(); }} data-testid="button-next-speaking-prompt"><RotateCcw size={15} /><span><strong>Try another prompt</strong><small>Change the shape of your practice</small></span><ChevronRight size={15} /></button>
          </aside>
        </div>
        <div className="speaking-footnote"><Target size={15} /><span>When the timer ends, you earn 35 XP once per day. Your voice does not leave this device.</span></div>
      </>
    );
  }

  function renderHistory() {
    if (selectedHistory) return <TextDetail text={selectedHistory} onBack={() => setSelectedHistory(null)} onAnswer={answerQuestion} quizChoices={quizChoices} savedVocabulary={learning.savedVocabulary} />;
    const filtered = historyTexts.filter((text) => levelFilter === 'All' || text.level === levelFilter);
    return (
      <>
        <SectionHeader eyebrow="Ideas with a longer echo" title="History, philosophy, and the human question." description="Read accessible texts about how people travelled, thought, built, argued, and changed their minds." />
        {notice && <div className="notice reveal" data-testid="status-history-notice">{notice}</div>}
        <div className="filter-row" data-testid="history-level-filters">{levels.map((level) => <button className={`filter-chip ${levelFilter === level ? 'selected' : ''}`} key={level} onClick={() => setLevelFilter(level)} data-testid={`button-history-filter-${level}`}>{level === 'All' ? 'All levels' : level}</button>)}</div>
        <div className="library-grid history-grid reveal delay-1">
          {filtered.map((text) => <button className="library-card paper-card history-card" key={text.id} onClick={() => setSelectedHistory(text)} data-testid={`button-open-history-${text.id}`}><div className="history-mark"><Landmark size={19} /></div><div className="library-top"><LevelBadge level={text.level} /><span>{text.minutes} min</span></div><h2>{text.title}</h2><p>{text.description}</p><div className="library-bottom"><span>{text.topic}</span><ChevronRight size={16} /></div></button>)}
        </div>
        <div className="history-note reveal delay-2"><Landmark size={17} /><span><strong>Read like a traveller.</strong> Notice which ideas feel familiar, which feel strange, and what the author assumes you already know.</span></div>
      </>
    );
  }

  function renderGames() {
    const correct = gameChoice === currentGame.answer;
    return (
      <>
        <SectionHeader eyebrow="Play with the language" title="Chess, games, and useful thinking." description="A small place for strategy, collocations, and the kind of focus that feels like play." action={<div className="offline-badge"><Gamepad2 size={14} /> Free mini-games</div>} />
        {notice && <div className="notice reveal" data-testid="status-games-notice">{notice}</div>}
        <div className="games-grid reveal delay-1">
          <section className="game-card paper-card">
            <div className="game-card-top"><span className="game-icon"><Gamepad2 size={20} /></span><span className="eyebrow">English on the board · 0{gameIndex + 1}/03</span></div>
            <h2>{currentGame.prompt}</h2>
            <div className="game-options">{currentGame.options.map((option) => <button className={`game-option ${gameChoice === option ? (correct ? 'correct' : 'wrong') : ''}`} key={option} onClick={() => answerGame(option)} data-testid={`button-game-option-${option.slice(0, 8).replace(/\s/g, '-')}`}><span>{option}</span>{gameChoice === option && <Check size={15} />}</button>)}</div>
            {gameChoice && <p className={`quiz-feedback ${correct ? 'feedback-correct' : 'feedback-wrong'}`}>{correct ? `Correct. ${currentGame.explanation}` : `Not quite. ${currentGame.explanation}`}</p>}
            <button className="quiet-button game-next" onClick={() => { setGameIndex((index) => (index + 1) % gameQuestions.length); setGameChoice(''); }} data-testid="button-next-game">Next challenge <ChevronRight size={12} /></button>
          </section>
          <div className="game-side-stack">
            <div className="chess-card paper-card"><div className="chess-board" aria-hidden="true">{Array.from({ length: 16 }).map((_, index) => <span className={index % 2 === Math.floor(index / 4) % 2 ? 'light-square' : 'dark-square'} key={index}>{index === 1 ? '♞' : index === 14 ? '♟' : ''}</span>)}</div><div><div className="eyebrow">Chess vocabulary</div><h3>Develop your pieces.</h3><p>One active move can teach you a word and change a position.</p></div></div>
            <div className="game-quote paper-card"><Trophy size={17} /><p>“The best move is the one you can explain.”</p></div>
          </div>
        </div>
      </>
    );
  }

  function renderProgress() {
    const recentMinutes = [18, 26, 12, 34, 22, 41, todayMinutes];
    const skills = [
      { label: 'Reading', value: Math.min(100, 38 + learning.completed.filter((id) => id.startsWith('reading:')).length * 13), icon: BookOpen },
      { label: 'Vocabulary', value: Math.min(100, 34 + learning.reviewedWords.length * 9), icon: Languages },
      { label: 'Listening', value: Math.min(100, 29 + learning.completed.filter((id) => id.startsWith('listening:')).length * 24), icon: Headphones },
      { label: 'Speaking', value: learning.completed.includes('speaking-timed') ? 48 : 24, icon: Mic2 },
    ];
    return (
      <>
        <SectionHeader eyebrow="A record of showing up" title="Progress that feels like yours." description="Notice the shape of your English practice without turning it into a scorecard." />
        {notice && <div className="notice reveal" data-testid="status-progress-notice">{notice}</div>}
        <div className="progress-summary-grid reveal delay-1">
          <section className="level-card paper-card">
            <div className="card-kicker"><Star size={14} fill="currentColor" /> Your learning level</div>
            <div className="level-number"><strong>{Math.floor(learning.xp / 1000) + 1}</strong><span>level</span></div>
            <h2>{levelName}</h2><p>{learning.xp} XP collected from offline practice.</p>
            <div className="xp-track"><span style={{ width: `${xpPercent}%` }} /></div><div className="xp-meta"><span>{xpInLevel} / 1000 XP</span><span>Next level</span></div>
          </section>
          <section className="streak-card paper-card"><div className="section-heading"><h2>Your rhythm</h2><span><Flame size={13} /> {learning.streak} day streak</span></div><div className="streak-main"><strong>{todayMinutes}</strong><span>minutes<br />today</span></div><p>{goalPercent >= 100 ? 'You met your daily goal. Let the win be quiet.' : `${Math.max(0, learning.goalMinutes - todayMinutes)} minutes until your daily goal.`}</p><button className="quiet-button" onClick={() => changeSection('home')} data-testid="button-progress-to-overview">Back to today <ChevronRight size={12} /></button></section>
        </div>
        <div className="progress-lower-grid reveal delay-2">
          <section className="weekly-card paper-card"><div className="section-heading"><div><div className="eyebrow">Last seven days</div><h2>Small minutes add up.</h2></div><span>minutes</span></div><div className="weekly-chart">{recentMinutes.map((minutes, index) => <div className="weekly-column" key={index}><div className="weekly-bar" style={{ height: `${Math.max(10, Math.min(100, minutes * 1.65))}%` }}><span>{minutes}</span></div><small>{['M', 'T', 'W', 'T', 'F', 'S', 'Today'][index]}</small></div>)}</div></section>
          <section className="skills-card paper-card"><div className="section-heading"><h2>Skills in motion</h2><span>practice signals</span></div><div className="skill-list">{skills.map(({ label, value, icon: Icon }) => <div className="skill-row" key={label}><span className="skill-icon"><Icon size={14} /></span><span className="skill-label">{label}</span><div className="skill-track"><span style={{ width: `${value}%` }} /></div><strong>{value}%</strong></div>)}</div></section>
        </div>
        <div className="progress-note reveal delay-3"><Sparkles size={16} /><span><strong>Keep it free.</strong> Your XP is a way to notice effort—not a reason to rush. There is no subscription hidden behind the next level.</span></div>
      </>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => changeSection('home')} data-testid="button-brand"><span className="brand-mark">h</span><span><span className="brand-wordmark">Study by Hawkar</span><span className="brand-subtitle">English, every day</span></span></button>
        {renderNav()}
        <div className="sidebar-note"><p>“A different language is a different vision of life.”</p><small>— Federico Fellini<br />A useful thought either way.</small></div>
        <div className="sidebar-footer"><span className="avatar">HW</span><span><span className="footer-name">Hawkar</span><span className="footer-plan">Free offline learner</span></span></div>
      </aside>
      <div className="main-area">
        <header className="mobile-header">
          <button className="brand" onClick={() => changeSection('home')} data-testid="button-mobile-brand"><span className="brand-mark">h</span><span className="brand-wordmark">Study by Hawkar</span></button>
          <button className="menu-button" onClick={() => setMobileMenuOpen((open) => !open)} data-testid="button-mobile-menu" aria-label="Open navigation">{mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}</button>
          {mobileMenuOpen && renderNav(true)}
        </header>
        <main className="content-wrap">
          {section === 'home' && renderHome()}
          {section === 'reading' && renderReading()}
          {section === 'listening' && renderListening()}
          {section === 'vocabulary' && renderVocabulary()}
          {section === 'speaking' && renderSpeaking()}
          {section === 'history' && renderHistory()}
          {section === 'games' && renderGames()}
          {section === 'progress' && renderProgress()}
        </main>
      </div>
    </div>
  );
}

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={StudyApp} />
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <Router />
    </WouterRouter>
  );
}

export default App;
