import { useCallback, useState } from 'react';
import { AiSummaryModal } from './components/AiSummaryModal';
import { DashboardHome } from './components/DashboardHome';
import { Navbar } from './components/Navbar';
import { NoteEditorModal } from './components/NoteEditorModal';
import { NotesSection } from './components/NotesSection';
import { QuizSection } from './components/QuizSection';
import { WrongNotesSection } from './components/WrongNotesSection';
import {
  LectureNote,
  NavTab,
  QuizQuestion,
  QuizStats,
  SubjectCategory,
  WrongAnswerItem,
} from './types/study';
import {
  loadNotes,
  loadQuizzes,
  loadStats,
  loadWrongNotes,
  recordQuizAttempt,
  saveNotes,
  saveQuizzes,
  saveWrongNotes,
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [notes, setNotes] = useState<LectureNote[]>(() => loadNotes());
  const [quizzes, setQuizzes] = useState<QuizQuestion[]>(() => loadQuizzes());
  const [wrongNotes, setWrongNotes] = useState<WrongAnswerItem[]>(() => loadWrongNotes());
  const [stats, setStats] = useState<QuizStats>(() => loadStats());

  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(
    () => loadNotes()[0]?.id ?? null
  );
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [isAiSummaryOpen, setIsAiSummaryOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<LectureNote | null>(null);

  const handleOpenCreateNote = () => {
    setEditingNote(null);
    setIsNoteModalOpen(true);
  };

  const handleOpenEditNote = (note: LectureNote) => {
    setEditingNote(note);
    setIsNoteModalOpen(true);
  };

  const handleSaveNote = (data: {
    id?: string;
    title: string;
    subject: string;
    category: SubjectCategory;
    week: number;
    summaryLines: [string, string, string];
    content: string;
  }) => {
    const now = new Date().toISOString();
    let nextNotes: LectureNote[];
    let targetId = data.id;

    if (data.id) {
      nextNotes = notes.map((n) =>
        n.id === data.id
          ? {
              ...n,
              title: data.title,
              subject: data.subject,
              category: data.category,
              week: data.week,
              summaryLines: data.summaryLines,
              content: data.content,
              updatedAt: now,
            }
          : n
      );
    } else {
      targetId = `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const newNote: LectureNote = {
        id: targetId,
        title: data.title,
        subject: data.subject,
        category: data.category,
        week: data.week,
        summaryLines: data.summaryLines,
        content: data.content,
        createdAt: now,
        updatedAt: now,
      };
      nextNotes = [newNote, ...notes];
    }

    setNotes(nextNotes);
    saveNotes(nextNotes);
    if (targetId) {
      setSelectedNoteId(targetId);
    }
    setIsNoteModalOpen(false);
    setIsAiSummaryOpen(false);
    setActiveTab('notes');
  };

  const handleDeleteNote = (id: string) => {
    const nextNotes = notes.filter((n) => n.id !== id);
    setNotes(nextNotes);
    saveNotes(nextNotes);
    if (selectedNoteId === id) {
      setSelectedNoteId(nextNotes[0]?.id ?? null);
    }
  };

  const handleImportNotes = (imported: LectureNote[]) => {
    const existingMap = new Map(notes.map((n) => [n.id, n]));
    for (const item of imported) {
      existingMap.set(item.id, item);
    }
    const merged = Array.from(existingMap.values()).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    setNotes(merged);
    saveNotes(merged);
    if (merged[0]) {
      setSelectedNoteId(merged[0].id);
    }
  };

  const handleOpenNoteFromHome = (noteId: string) => {
    setSelectedNoteId(noteId);
    setActiveTab('notes');
  };

  const handleAddQuiz = (quizData: Omit<QuizQuestion, 'id' | 'createdAt'>) => {
    const newQuiz: QuizQuestion = {
      ...quizData,
      id: `quiz-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    const nextQuizzes = [newQuiz, ...quizzes];
    setQuizzes(nextQuizzes);
    saveQuizzes(nextQuizzes);
  };

  const handleDeleteCustomQuiz = (id: string) => {
    const nextQuizzes = quizzes.filter((q) => q.id !== id);
    setQuizzes(nextQuizzes);
    saveQuizzes(nextQuizzes);
  };

  const handleAnswerSubmitted = useCallback(
    (question: QuizQuestion, selectedIndex: number | null, isCorrect: boolean) => {
      const { stats: updatedStats, wrongNotes: updatedWrong } = recordQuizAttempt(
        question,
        selectedIndex,
        isCorrect
      );
      setStats(updatedStats);
      setWrongNotes(updatedWrong);
    },
    []
  );

  const handleMarkReviewed = (id: string) => {
    const next = wrongNotes.map((item) =>
      item.id === id ? { ...item, reviewed: true } : item
    );
    setWrongNotes(next);
    saveWrongNotes(next);
  };

  const handleRemoveWrongNote = (id: string) => {
    const next = wrongNotes.filter((item) => item.id !== id);
    setWrongNotes(next);
    saveWrongNotes(next);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] text-[#1D1D1F]">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onCreateNote={handleOpenCreateNote}
      />

      <main className="flex-1 w-full max-w-[1180px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {activeTab === 'home' && (
          <DashboardHome
            notes={notes}
            stats={stats}
            wrongNotes={wrongNotes}
            onNavigate={setActiveTab}
            onOpenNote={handleOpenNoteFromHome}
            onCreateNote={handleOpenCreateNote}
            onOpenAiSummary={() => setIsAiSummaryOpen(true)}
          />
        )}

        {activeTab === 'notes' && (
          <NotesSection
            notes={notes}
            selectedNoteId={selectedNoteId}
            onSelectNote={setSelectedNoteId}
            onOpenCreate={handleOpenCreateNote}
            onOpenAiSummary={() => setIsAiSummaryOpen(true)}
            onOpenEdit={handleOpenEditNote}
            onDeleteNote={handleDeleteNote}
            onImportNotes={handleImportNotes}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizSection
            quizzes={quizzes}
            onAddQuiz={handleAddQuiz}
            onDeleteCustomQuiz={handleDeleteCustomQuiz}
            onAnswerSubmitted={handleAnswerSubmitted}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'wrong-notes' && (
          <WrongNotesSection
            wrongNotes={wrongNotes}
            stats={stats}
            onMarkReviewed={handleMarkReviewed}
            onRemoveWrongNote={handleRemoveWrongNote}
            onNavigate={setActiveTab}
          />
        )}
      </main>

      <footer className="border-t border-black/[0.06] bg-[#F5F5F7]">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#6E6E73]">
          <span>Schola — 대학생 강의 정리 및 개념 확인 학습 플랫폼</span>
          <span>모든 학습 기록은 브라우저 로컬 저장소에 안전하게 보관됩니다.</span>
        </div>
      </footer>

      <NoteEditorModal
        isOpen={isNoteModalOpen}
        initialNote={editingNote}
        onClose={() => setIsNoteModalOpen(false)}
        onSave={handleSaveNote}
      />

      <AiSummaryModal
        isOpen={isAiSummaryOpen}
        onClose={() => setIsAiSummaryOpen(false)}
        onSaveAsNote={handleSaveNote}
      />
    </div>
  );
}
