import { SEED_NOTES, SEED_QUIZZES, SEED_STATS, SEED_WRONG_NOTES } from '../data/seedData';
import { LectureNote, QuizQuestion, QuizStats, SubjectCategory, WrongAnswerItem } from '../types/study';

const KEYS = {
  INITIALIZED: 'schola_initialized_v1',
  TEACHING_SEED: 'schola_seed_teaching_v1',
  NOTES: 'schola_notes_v1',
  QUIZZES: 'schola_quizzes_v1',
  WRONG_NOTES: 'schola_wrong_notes_v1',
  STATS: 'schola_stats_v1',
} as const;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function initializeStorageIfNeeded(): void {
  if (typeof window === 'undefined') return;
  const alreadyInit = localStorage.getItem(KEYS.INITIALIZED);
  if (!alreadyInit) {
    localStorage.setItem(KEYS.NOTES, JSON.stringify(SEED_NOTES));
    localStorage.setItem(KEYS.QUIZZES, JSON.stringify(SEED_QUIZZES));
    localStorage.setItem(KEYS.WRONG_NOTES, JSON.stringify(SEED_WRONG_NOTES));
    localStorage.setItem(KEYS.STATS, JSON.stringify(SEED_STATS));
    localStorage.setItem(KEYS.INITIALIZED, 'true');
    localStorage.setItem(KEYS.TEACHING_SEED, 'true');
    return;
  }

  if (!localStorage.getItem(KEYS.TEACHING_SEED)) {
    const existingNotes = safeParse<LectureNote[]>(localStorage.getItem(KEYS.NOTES), []);
    const teachingNotes = SEED_NOTES.filter(
      (seed) => seed.category === '교직' && !existingNotes.some((n) => n.id === seed.id)
    );
    if (teachingNotes.length > 0) {
      localStorage.setItem(KEYS.NOTES, JSON.stringify([...teachingNotes, ...existingNotes]));
    }

    const existingQuizzes = safeParse<QuizQuestion[]>(localStorage.getItem(KEYS.QUIZZES), []);
    const teachingQuizzes = SEED_QUIZZES.filter(
      (seed) => seed.category === '교직' && !existingQuizzes.some((q) => q.id === seed.id)
    );
    if (teachingQuizzes.length > 0) {
      localStorage.setItem(KEYS.QUIZZES, JSON.stringify([...teachingQuizzes, ...existingQuizzes]));
    }

    localStorage.setItem(KEYS.TEACHING_SEED, 'true');
  }
}

export function loadNotes(): LectureNote[] {
  initializeStorageIfNeeded();
  return safeParse<LectureNote[]>(localStorage.getItem(KEYS.NOTES), SEED_NOTES);
}

export function saveNotes(notes: LectureNote[]): void {
  localStorage.setItem(KEYS.NOTES, JSON.stringify(notes));
}

export function loadQuizzes(): QuizQuestion[] {
  initializeStorageIfNeeded();
  return safeParse<QuizQuestion[]>(localStorage.getItem(KEYS.QUIZZES), SEED_QUIZZES);
}

export function saveQuizzes(quizzes: QuizQuestion[]): void {
  localStorage.setItem(KEYS.QUIZZES, JSON.stringify(quizzes));
}

export function loadWrongNotes(): WrongAnswerItem[] {
  initializeStorageIfNeeded();
  return safeParse<WrongAnswerItem[]>(localStorage.getItem(KEYS.WRONG_NOTES), SEED_WRONG_NOTES);
}

export function saveWrongNotes(items: WrongAnswerItem[]): void {
  localStorage.setItem(KEYS.WRONG_NOTES, JSON.stringify(items));
}

export function loadStats(): QuizStats {
  initializeStorageIfNeeded();
  return safeParse<QuizStats>(localStorage.getItem(KEYS.STATS), SEED_STATS);
}

export function saveStats(stats: QuizStats): void {
  localStorage.setItem(KEYS.STATS, JSON.stringify(stats));
}

export function recordQuizAttempt(
  question: QuizQuestion,
  selectedIndex: number | null,
  isCorrect: boolean
): { stats: QuizStats; wrongNotes: WrongAnswerItem[] } {
  const stats = loadStats();
  const prevSubject = stats.subjectStats[question.subject] ?? {
    subject: question.subject,
    category: question.category,
    attempts: 0,
    correct: 0,
  };

  const nextStats: QuizStats = {
    totalSolved: stats.totalSolved + 1,
    totalCorrect: stats.totalCorrect + (isCorrect ? 1 : 0),
    subjectStats: {
      ...stats.subjectStats,
      [question.subject]: {
        subject: question.subject,
        category: question.category,
        attempts: prevSubject.attempts + 1,
        correct: prevSubject.correct + (isCorrect ? 1 : 0),
      },
    },
  };
  saveStats(nextStats);

  let wrongNotes = loadWrongNotes();
  if (!isCorrect) {
    const existingIdx = wrongNotes.findIndex((item) => item.questionId === question.id);
    const now = new Date().toISOString();
    if (existingIdx >= 0) {
      const existing = wrongNotes[existingIdx];
      const updated: WrongAnswerItem = {
        ...existing,
        myAnswerIndex: selectedIndex,
        wrongCount: existing.wrongCount + 1,
        lastAttemptAt: now,
        reviewed: false,
      };
      wrongNotes = [
        updated,
        ...wrongNotes.slice(0, existingIdx),
        ...wrongNotes.slice(existingIdx + 1),
      ];
    } else {
      const created: WrongAnswerItem = {
        id: `wrong-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        questionId: question.id,
        subject: question.subject,
        category: question.category,
        type: question.type,
        question: question.question,
        options: question.options,
        correctIndex: question.correctIndex,
        myAnswerIndex: selectedIndex,
        explanation: question.explanation,
        wrongCount: 1,
        lastAttemptAt: now,
        reviewed: false,
      };
      wrongNotes = [created, ...wrongNotes];
    }
    saveWrongNotes(wrongNotes);
  }

  return { stats: nextStats, wrongNotes };
}

const VALID_CATEGORIES: SubjectCategory[] = ['전공기초', '전공심화', '교양', '교직'];

export function validateImportedNotes(raw: unknown): LectureNote[] | null {
  if (!Array.isArray(raw)) return null;
  const validated: LectureNote[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    if (typeof obj.title !== 'string' || typeof obj.subject !== 'string' || typeof obj.content !== 'string') {
      continue;
    }
    const category: SubjectCategory = VALID_CATEGORIES.includes(obj.category as SubjectCategory)
      ? (obj.category as SubjectCategory)
      : '전공기초';
    const weekNum = typeof obj.week === 'number' && obj.week >= 1 && obj.week <= 16 ? Math.floor(obj.week) : 1;
    const rawSummary = Array.isArray(obj.summaryLines) ? obj.summaryLines : [];
    const summaryLines: [string, string, string] = [
      typeof rawSummary[0] === 'string' ? rawSummary[0] : '',
      typeof rawSummary[1] === 'string' ? rawSummary[1] : '',
      typeof rawSummary[2] === 'string' ? rawSummary[2] : '',
    ];
    const now = new Date().toISOString();

    validated.push({
      id: typeof obj.id === 'string' && obj.id.trim() ? obj.id : `note-imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: obj.title.trim(),
      subject: obj.subject.trim(),
      category,
      week: weekNum,
      summaryLines,
      content: obj.content,
      createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : now,
      updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : now,
    });
  }

  return validated.length > 0 ? validated : null;
}
