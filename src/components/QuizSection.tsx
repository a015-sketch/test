import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Plus,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { NavTab, QuizQuestion, SubjectCategory } from '../types/study';
import { QuizModalForm } from './QuizModalForm';

interface QuizSectionProps {
  quizzes: QuizQuestion[];
  onAddQuiz: (quiz: Omit<QuizQuestion, 'id' | 'createdAt'>) => void;
  onDeleteCustomQuiz: (id: string) => void;
  onAnswerSubmitted: (
    question: QuizQuestion,
    selectedIndex: number | null,
    isCorrect: boolean
  ) => void;
  onNavigate: (tab: NavTab) => void;
}

type QuizPhase = 'setup' | 'running' | 'completed';

const CATEGORIES: ('전체' | SubjectCategory)[] = ['전체', '전공기초', '전공심화', '교양', '교직'];
const TIMER_OPTIONS = [15, 30, 45];

export function QuizSection({
  quizzes,
  onAddQuiz,
  onDeleteCustomQuiz,
  onAnswerSubmitted,
  onNavigate,
}: QuizSectionProps) {
  const [categoryFilter, setCategoryFilter] = useState<'전체' | SubjectCategory>('전체');
  const [subjectFilter, setSubjectFilter] = useState<string>('전체 과목');
  const [timerEnabled, setTimerEnabled] = useState<boolean>(false);
  const [secondsPerQuestion, setSecondsPerQuestion] = useState<number>(30);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Active quiz session state
  const [phase, setPhase] = useState<QuizPhase>('setup');
  const [sessionQuestions, setSessionQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [timedOut, setTimedOut] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [sessionCorrectCount, setSessionCorrectCount] = useState<number>(0);
  const [sessionWrongCount, setSessionWrongCount] = useState<number>(0);

  const availableSubjects = useMemo(() => {
    const filtered =
      categoryFilter === '전체'
        ? quizzes
        : quizzes.filter((q) => q.category === categoryFilter);
    return Array.from(new Set(filtered.map((q) => q.subject)));
  }, [quizzes, categoryFilter]);

  const matchingQuestions = useMemo(() => {
    return quizzes.filter((q) => {
      if (categoryFilter !== '전체' && q.category !== categoryFilter) return false;
      if (subjectFilter !== '전체 과목' && q.subject !== subjectFilter) return false;
      return true;
    });
  }, [quizzes, categoryFilter, subjectFilter]);

  const currentQuestion = sessionQuestions[currentIdx] ?? null;

  const finalizeAnswer = useCallback(
    (question: QuizQuestion, chosenIdx: number | null, isTimeout: boolean) => {
      const isCorrect = !isTimeout && chosenIdx !== null && chosenIdx === question.correctIndex;
      setSubmitted(true);
      setTimedOut(isTimeout);
      if (isCorrect) {
        setSessionCorrectCount((c) => c + 1);
      } else {
        setSessionWrongCount((w) => w + 1);
      }
      onAnswerSubmitted(question, chosenIdx, isCorrect);
    },
    [onAnswerSubmitted]
  );

  // REQ-11: Countdown timer per question
  useEffect(() => {
    if (phase !== 'running' || !timerEnabled || submitted || !currentQuestion) {
      return;
    }

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          finalizeAnswer(currentQuestion, null, true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase, timerEnabled, submitted, currentQuestion, finalizeAnswer]);

  const startQuiz = () => {
    if (matchingQuestions.length === 0) return;
    setSessionQuestions(matchingQuestions);
    setCurrentIdx(0);
    setSelectedOption(null);
    setSubmitted(false);
    setTimedOut(false);
    setTimeLeft(secondsPerQuestion);
    setSessionCorrectCount(0);
    setSessionWrongCount(0);
    setPhase('running');
  };

  const handleSubmitCurrent = () => {
    if (!currentQuestion || selectedOption === null || submitted) return;
    finalizeAnswer(currentQuestion, selectedOption, false);
  };

  const handleNextQuestion = () => {
    if (currentIdx + 1 >= sessionQuestions.length) {
      setPhase('completed');
      return;
    }
    setCurrentIdx((idx) => idx + 1);
    setSelectedOption(null);
    setSubmitted(false);
    setTimedOut(false);
    setTimeLeft(secondsPerQuestion);
  };

  const customQuestions = useMemo(
    () => quizzes.filter((q) => q.isCustom),
    [quizzes]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] text-[#1D1D1F]">
            개념 확인 퀴즈
          </h1>
          <p className="text-[14px] text-[#6E6E73] mt-1">
            즉시 채점과 해설로 핵심 개념을 점검하고, 틀린 문항은 오답 노트에 자동 저장됩니다.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] rounded-xl transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          새 문제 등록
        </button>
      </div>

      {/* PHASE 1: SETUP */}
      {phase === 'setup' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-black/[0.06] p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-[18px] font-semibold text-[#1D1D1F]">퀴즈 설정</h2>
              <p className="text-[13px] text-[#6E6E73] mt-0.5">
                과목 범위와 실전 타이머 모드를 선택한 뒤 시작하세요.
              </p>
            </div>

            <div className="space-y-3">
              <span className="block text-[13px] font-medium text-[#1D1D1F]">과목 구분</span>
              <div className="inline-flex flex-wrap p-1 bg-[#F5F5F7] rounded-xl gap-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategoryFilter(cat);
                      setSubjectFilter('전체 과목');
                    }}
                    className={`px-3.5 py-1.5 text-[13px] font-medium rounded-lg transition-all whitespace-nowrap shrink-0 ${
                      categoryFilter === cat
                        ? 'bg-white text-[#1D1D1F] shadow-xs'
                        : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="quiz-subject-filter" className="block text-[13px] font-medium text-[#1D1D1F]">
                세부 과목 선택
              </label>
              <select
                id="quiz-subject-filter"
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="w-full sm:w-72 px-3.5 py-2.5 text-[14px] bg-[#F5F5F7] rounded-xl outline-none focus:ring-2 focus:ring-[#0071E3]"
              >
                <option value="전체 과목">전체 과목 ({quizzes.filter((q) => categoryFilter === '전체' || q.category === categoryFilter).length}문항)</option>
                {availableSubjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            {/* REQ-11: Timer Mode Setup */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#F5F5F7] space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-[14px] font-semibold text-[#1D1D1F]">
                    <Clock className="w-4 h-4 text-[#0071E3]" aria-hidden="true" />
                    실전 모의고사 타이머 모드
                  </div>
                  <p className="text-[12px] text-[#6E6E73]">
                    문항당 제한 시간이 카운트다운되며, 시간 초과 시 자동 오답 처리됩니다.
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={timerEnabled}
                  onClick={() => setTimerEnabled((prev) => !prev)}
                  className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                    timerEnabled ? 'bg-[#34C759]' : 'bg-[#D1D1D6]'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${
                      timerEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {timerEnabled && (
                <div className="pt-2 border-t border-black/[0.06] flex items-center justify-between gap-3">
                  <span className="text-[13px] font-medium text-[#1D1D1F]">문항당 제한 시간</span>
                  <div className="inline-flex p-1 bg-white rounded-lg border border-black/[0.06]">
                    {TIMER_OPTIONS.map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setSecondsPerQuestion(sec)}
                        className={`px-3 py-1 text-[12px] font-medium rounded-md tabular-nums transition-colors ${
                          secondsPerQuestion === sec
                            ? 'bg-[#1D1D1F] text-white'
                            : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                        }`}
                      >
                        {sec}초
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2 flex items-center justify-between gap-4">
              <span className="text-[13px] text-[#6E6E73] tabular-nums">
                출제 예정: <strong className="text-[#1D1D1F]">{matchingQuestions.length}</strong>문항
              </span>
              <button
                type="button"
                disabled={matchingQuestions.length === 0}
                onClick={startQuiz}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-[14px] font-medium text-white bg-[#1D1D1F] hover:bg-[#333336] disabled:opacity-40 rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                퀴즈 시작하기
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Custom Quizzes List */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-black/[0.06] p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-black/[0.06]">
              <div>
                <h2 className="text-[16px] font-semibold text-[#1D1D1F]">내가 등록한 문제</h2>
                <p className="text-[12px] text-[#6E6E73] mt-0.5 tabular-nums">
                  사용자 정의 퀴즈 {customQuestions.length}문항
                </p>
              </div>
            </div>

            {customQuestions.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-[13px] text-[#6E6E73]">
                  아직 직접 등록한 퀴즈가 없습니다.
                </p>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="px-3.5 py-1.5 text-[13px] font-medium text-[#0071E3] bg-[#0071E3]/[0.08] hover:bg-[#0071E3]/[0.14] rounded-lg transition-colors"
                >
                  첫 문제 등록하기
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-black/[0.06] max-h-[360px] overflow-y-auto">
                {customQuestions.map((cq) => (
                  <li key={cq.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[12px] text-[#6E6E73]">
                        <span>{cq.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{cq.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span>{cq.type === 'ox' ? 'O/X' : '4지선다'}</span>
                      </div>
                      <p className="mt-1 text-[13px] font-medium text-[#1D1D1F] line-clamp-2">
                        {cq.question}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteCustomQuiz(cq.id)}
                      aria-label="사용자 정의 문제 삭제"
                      className="p-1.5 text-[#86868B] hover:text-[#DC2626] rounded-lg transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* PHASE 2: RUNNING QUIZ (REQ-08, REQ-09, REQ-11) */}
      {phase === 'running' && currentQuestion && (
        <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-black/[0.06] p-6 sm:p-8 space-y-6">
          {/* Progress & Timer Header */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-[13px] text-[#6E6E73]">
                <span>{currentQuestion.category}</span>
                <span aria-hidden="true">·</span>
                <span>{currentQuestion.subject}</span>
                <span aria-hidden="true">·</span>
                <span>{currentQuestion.type === 'ox' ? 'O/X 문제' : '4지선다'}</span>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {timerEnabled && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-[13px] font-mono font-semibold tabular-nums ${
                      timeLeft <= 5 && !submitted ? 'text-[#DC2626]' : 'text-[#1D1D1F]'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {timeLeft}초
                  </span>
                )}
                <span className="text-[13px] font-semibold text-[#1D1D1F] tabular-nums">
                  {currentIdx + 1} / {sessionQuestions.length}
                </span>
              </div>
            </div>

            {/* REQ-08: Progress Bar */}
            <div className="h-2 w-full bg-[#F5F5F7] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0071E3] rounded-full transition-all duration-300"
                style={{
                  width: `${Math.round(((currentIdx + 1) / sessionQuestions.length) * 100)}%`,
                }}
              />
            </div>

            {timerEnabled && !submitted && (
              <div className="h-1 w-full bg-[#F5F5F7] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-1000 linear ${
                    timeLeft <= 5 ? 'bg-[#DC2626]' : 'bg-[#34C759]'
                  }`}
                  style={{
                    width: `${Math.round((timeLeft / secondsPerQuestion) * 100)}%`,
                  }}
                />
              </div>
            )}
          </div>

          {/* Question */}
          <h2 className="text-[20px] sm:text-[22px] font-semibold text-[#1D1D1F] leading-snug">
            {currentQuestion.question}
          </h2>

          {/* Options */}
          <div
            className={
              currentQuestion.type === 'ox'
                ? 'grid grid-cols-1 sm:grid-cols-2 gap-3'
                : 'space-y-2.5'
            }
          >
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isActualCorrect = idx === currentQuestion.correctIndex;

              let optionStyle =
                'bg-[#F5F5F7] border-transparent text-[#1D1D1F] hover:bg-[#EBEBF0]';
              if (submitted) {
                if (isActualCorrect) {
                  optionStyle =
                    'bg-[#16A34A]/[0.1] border-[#16A34A] text-[#14532D] font-semibold';
                } else if (isSelected && !isActualCorrect) {
                  optionStyle =
                    'bg-[#DC2626]/[0.09] border-[#DC2626] text-[#7F1D1D]';
                } else {
                  optionStyle = 'bg-[#F5F5F7]/60 border-transparent text-[#86868B]';
                }
              } else if (isSelected) {
                optionStyle =
                  'bg-[#0071E3]/[0.08] border-[#0071E3] text-[#0051A8] font-medium';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={submitted}
                  onClick={() => setSelectedOption(idx)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border text-[15px] transition-all flex items-center justify-between gap-3 ${optionStyle}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-md bg-white/80 border border-black/[0.08] text-[12px] font-semibold tabular-nums flex items-center justify-center shrink-0">
                      {currentQuestion.type === 'ox' ? (idx === 0 ? 'O' : 'X') : idx + 1}
                    </span>
                    <span className="leading-snug">{option}</span>
                  </div>

                  {submitted && isActualCorrect && (
                    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#16A34A] shrink-0">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      정답
                    </span>
                  )}
                  {submitted && isSelected && !isActualCorrect && (
                    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#DC2626] shrink-0">
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      선택한 오답
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* REQ-09: Immediate Grading & Explanation */}
          {submitted && (
            <div
              className={`p-5 rounded-xl border space-y-2 ${
                !timedOut && selectedOption === currentQuestion.correctIndex
                  ? 'bg-[#16A34A]/[0.07] border-[#16A34A]/25'
                  : 'bg-[#DC2626]/[0.06] border-[#DC2626]/25'
              }`}
            >
              <div className="flex items-center gap-2 text-[14px] font-semibold">
                {!timedOut && selectedOption === currentQuestion.correctIndex ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                    <span className="text-[#15803D]">정답입니다</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
                    <span className="text-[#DC2626]">
                      {timedOut
                        ? '시간 초과 · 자동 오답 처리되어 오답 노트에 저장되었습니다'
                        : '오답입니다 · 오답 노트에 자동 저장되었습니다'}
                    </span>
                  </>
                )}
              </div>
              <p className="text-[14px] leading-[1.65] text-[#1D1D1F]">
                {currentQuestion.explanation}
              </p>
            </div>
          )}

          {/* Action Footer */}
          <div className="pt-2 flex items-center justify-between border-t border-black/[0.06]">
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="px-3.5 py-2 text-[13px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] rounded-lg transition-colors"
            >
              퀴즈 중단하기
            </button>

            {!submitted ? (
              <button
                type="button"
                disabled={selectedOption === null}
                onClick={handleSubmitCurrent}
                className="px-6 py-2.5 text-[14px] font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] disabled:opacity-40 rounded-xl transition-colors"
              >
                제출
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextQuestion}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 text-[14px] font-medium text-white bg-[#1D1D1F] hover:bg-[#333336] rounded-xl transition-colors"
              >
                {currentIdx + 1 >= sessionQuestions.length ? '결과 확인하기' : '다음 문제'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* PHASE 3: COMPLETED */}
      {phase === 'completed' && (
        <div className="max-w-xl mx-auto bg-white rounded-2xl border border-black/[0.06] p-8 text-center space-y-6">
          <div className="space-y-2">
            <p className="text-[13px] font-medium text-[#6E6E73]">학습 세션 완료</p>
            <h2 className="text-[28px] font-bold tracking-[-0.025em] text-[#1D1D1F] tabular-nums">
              {sessionQuestions.length}문항 중 {sessionCorrectCount}문항 정답
            </h2>
            <p className="text-[15px] text-[#6E6E73] tabular-nums">
              이번 세션 정답률{' '}
              <strong className="text-[#1D1D1F]">
                {Math.round((sessionCorrectCount / sessionQuestions.length) * 100)}%
              </strong>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-left">
            <div className="p-4 rounded-xl bg-[#F5F5F7]">
              <span className="text-[12px] text-[#6E6E73]">맞힌 문제</span>
              <p className="mt-1 text-[24px] font-semibold text-[#16A34A] tabular-nums">
                {sessionCorrectCount}문항
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F5F5F7]">
              <span className="text-[12px] text-[#6E6E73]">오답 노트 추가</span>
              <p className="mt-1 text-[24px] font-semibold text-[#DC2626] tabular-nums">
                {sessionWrongCount}문항
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={startQuiz}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[14px] font-medium text-[#1D1D1F] bg-[#F5F5F7] hover:bg-[#EBEBF0] rounded-xl transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              다시 풀기
            </button>
            <button
              type="button"
              onClick={() => onNavigate('wrong-notes')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[14px] font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] rounded-xl transition-colors"
            >
              오답 노트 복습하기
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <QuizModalForm
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddQuiz={onAddQuiz}
      />
    </div>
  );
}
