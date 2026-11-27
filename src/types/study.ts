export type NavTab = 'home' | 'notes' | 'quiz' | 'wrong-notes';

export type SubjectCategory = '전공기초' | '전공심화' | '교양' | '교직';

export interface LectureNote {
  id: string;
  title: string;
  subject: string;
  category: SubjectCategory;
  week: number;
  summaryLines: [string, string, string];
  content: string;
  createdAt: string;
  updatedAt: string;
}

export type QuizType = 'multiple' | 'ox';

export interface QuizQuestion {
  id: string;
  subject: string;
  category: SubjectCategory;
  type: QuizType;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  isCustom?: boolean;
  createdAt: string;
}

export interface WrongAnswerItem {
  id: string;
  questionId: string;
  subject: string;
  category: SubjectCategory;
  type: QuizType;
  question: string;
  options: string[];
  correctIndex: number;
  myAnswerIndex: number | null;
  explanation: string;
  wrongCount: number;
  lastAttemptAt: string;
  reviewed: boolean;
}

export interface SubjectStat {
  subject: string;
  category: SubjectCategory;
  attempts: number;
  correct: number;
}

export interface QuizStats {
  totalSolved: number;
  totalCorrect: number;
  subjectStats: Record<string, SubjectStat>;
}
