export type GameView = 'home' | 'battle' | 'summary' | 'flashcards' | 'mistakes' | 'import';

export interface Question {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  hint?: string;
}

export interface QuestionDeck {
  id: string;
  title: string;
  subject: string;
  bossName: string;
  description: string;
  isBuiltIn?: boolean;
  createdAt: number;
  questions: Question[];
}

export interface MistakeEntry {
  id: string;
  question: Question;
  deckId: string;
  deckTitle: string;
  selectedIndex: number | null;
  wrongCount: number;
  lastMissedAt: number;
}

export interface LifelineState {
  fiftyFifty: boolean;
  freeze: boolean;
  hint: boolean;
}

export interface AnswerRecord {
  question: Question;
  selectedIndex: number | null;
  isCorrect: boolean;
  timedOut: boolean;
  timeSpentSeconds: number;
  pointsEarned: number;
  comboAtAnswer: number;
}

export type RankGrade = 'S' | 'A' | 'B' | 'C';

export interface BattleResult {
  deckTitle: string;
  bossName: string;
  isMistakeMode: boolean;
  victory: boolean;
  playerHpRemaining: number;
  bossHpRemaining: number;
  totalScore: number;
  maxCombo: number;
  correctCount: number;
  totalQuestions: number;
  accuracyPercent: number;
  avgTimeSeconds: number;
  rank: RankGrade;
  records: AnswerRecord[];
}
