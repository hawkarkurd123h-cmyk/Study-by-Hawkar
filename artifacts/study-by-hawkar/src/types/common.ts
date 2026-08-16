// Shared application types
export type Level = 'A2' | 'B1' | 'B2' | 'C1';

export type LearningState = {
  xp: number;
  level: Level;
  goalMinutes: number;
  completed: string[];
  reviewedWords: string[];
  savedVocabulary: string[];
  dailyMinutes: Record<string, number>;
  streak: number;
};
