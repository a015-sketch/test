import { ArrowRight, BookOpen, CheckCircle2, FileText, RotateCcw } from 'lucide-react';
import { LectureNote, NavTab, QuizStats, WrongAnswerItem } from '../types/study';

interface DashboardHomeProps {
  notes: LectureNote[];
  stats: QuizStats;
  wrongNotes: WrongAnswerItem[];
  onNavigate: (tab: NavTab) => void;
  onOpenNote: (noteId: string) => void;
  onCreateNote: () => void;
  onOpenAiSummary: () => void;
}

export function DashboardHome({
  notes,
  stats,
  wrongNotes,
  onNavigate,
  onOpenNote,
  onCreateNote,
  onOpenAiSummary,
}: DashboardHomeProps) {
  const accuracy =
    stats.totalSolved > 0
      ? Math.round((stats.totalCorrect / stats.totalSolved) * 100)
      : 0;
  const pendingReviewCount = wrongNotes.filter((w) => !w.reviewed).length;
  const recentNotes = [...notes]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 3);

  const subjectBreakdown = Object.values(stats.subjectStats).sort(
    (a, b) => b.attempts - a.attempts
  );

  return (
    <div className="space-y-10">
      {/* Focused Hero */}
      <section className="pt-4 sm:pt-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-[13px] font-medium text-[#6E6E73] tracking-tight">
              학습 워크스페이스
            </p>
            <h1 className="text-[32px] sm:text-[42px] font-bold tracking-[-0.03em] leading-[1.16] text-[#1D1D1F] [text-wrap:balance]">
              강의 정리부터 개념 확인까지,
              <br />
              오직 학습에만 집중하세요.
            </h1>
            <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#6E6E73] max-w-xl">
              수업 중 기록한 핵심 3줄 요약과 암기 모드로 개념을 다지고, 실전 퀴즈와 오답 복습으로 빈틈을 채워보세요.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-[14px] font-medium text-white bg-[#1D1D1F] hover:bg-[#333336] rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2"
            >
              개념 퀴즈 시작하기
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onOpenAiSummary}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-[14px] font-medium text-[#0071E3] bg-white hover:bg-[#FAFAFC] border border-[#0071E3]/25 rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              AI 요약 · 녹음 정리
            </button>
            <button
              type="button"
              onClick={onCreateNote}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-[14px] font-medium text-[#1D1D1F] bg-white hover:bg-[#FAFAFC] border border-black/[0.08] rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            >
              새 강의 노트 작성
            </button>
          </div>
        </div>
      </section>

      {/* REQ-02: LocalStorage Dashboard Summary Cards */}
      <section aria-label="학습 요약 지표">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          <div className="bg-white rounded-2xl border border-black/[0.06] p-6 sm:p-7 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-[#6E6E73]">총 작성 노트 수</span>
              <BookOpen className="w-4 h-4 text-[#6E6E73]" aria-hidden="true" />
            </div>
            <div className="mt-5 flex items-baseline gap-1.5">
              <span className="text-[40px] font-semibold tracking-[-0.03em] text-[#1D1D1F] tabular-nums">
                {notes.length}
              </span>
              <span className="text-[15px] font-medium text-[#6E6E73]">편</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('notes')}
              className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium text-[#0071E3] hover:underline self-start"
            >
              강의 노트 보기
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-black/[0.06] p-6 sm:p-7 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-[#6E6E73]">푼 문제 수</span>
              <CheckCircle2 className="w-4 h-4 text-[#6E6E73]" aria-hidden="true" />
            </div>
            <div className="mt-5 flex items-baseline gap-1.5">
              <span className="text-[40px] font-semibold tracking-[-0.03em] text-[#1D1D1F] tabular-nums">
                {stats.totalSolved}
              </span>
              <span className="text-[15px] font-medium text-[#6E6E73]">문항</span>
            </div>
            <p className="mt-4 text-[13px] text-[#6E6E73] tabular-nums">
              정답 {stats.totalCorrect}문항 · 오답 {Math.max(0, stats.totalSolved - stats.totalCorrect)}문항
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-black/[0.06] p-6 sm:p-7 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-[#6E6E73]">평균 정답률</span>
              <RotateCcw className="w-4 h-4 text-[#6E6E73]" aria-hidden="true" />
            </div>
            <div className="mt-5 flex items-baseline gap-1">
              <span className="text-[40px] font-semibold tracking-[-0.03em] text-[#1D1D1F] tabular-nums">
                {accuracy}
              </span>
              <span className="text-[18px] font-medium text-[#6E6E73]">%</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('wrong-notes')}
              className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium text-[#0071E3] hover:underline self-start tabular-nums"
            >
              {pendingReviewCount > 0
                ? `복습 대기 오답 ${pendingReviewCount}문제 확인`
                : '오답 노트 및 통계 보기'}
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Recent Lecture Notes + Subject Progress */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-black/[0.06] p-6 sm:p-7">
          <div className="flex items-center justify-between pb-4 border-b border-black/[0.06]">
            <div>
              <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[#1D1D1F]">
                최근 정리한 강의 노트
              </h2>
              <p className="text-[13px] text-[#6E6E73] mt-0.5">
                노트를 선택하면 3줄 요약과 암기 모드로 바로 복습할 수 있습니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('notes')}
              className="text-[13px] font-medium text-[#0071E3] hover:underline whitespace-nowrap shrink-0"
            >
              전체 보기
            </button>
          </div>

          {recentNotes.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-[14px] text-[#6E6E73]">아직 작성된 강의 노트가 없습니다.</p>
              <button
                type="button"
                onClick={onCreateNote}
                className="px-4 py-2 text-[13px] font-medium text-white bg-[#0071E3] rounded-lg"
              >
                첫 강의 노트 작성하기
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-black/[0.06]">
              {recentNotes.map((note) => (
                <li key={note.id}>
                  <button
                    type="button"
                    onClick={() => onOpenNote(note.id)}
                    className="w-full text-left py-4 group flex items-start justify-between gap-4 hover:bg-[#F5F5F7]/60 -mx-2 px-2 rounded-xl transition-colors"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 text-[12px] text-[#6E6E73]">
                        <span>{note.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{note.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{note.week}주차</span>
                      </div>
                      <h3 className="text-[16px] font-semibold text-[#1D1D1F] group-hover:text-[#0071E3] transition-colors truncate">
                        {note.title}
                      </h3>
                      <p className="text-[13px] text-[#6E6E73] line-clamp-1">
                        {note.summaryLines[0].replace(/\[\[|\]\]|\*\*/g, '')}
                      </p>
                    </div>
                    <ArrowRight
                      className="w-4 h-4 text-[#86868B] group-hover:text-[#0071E3] shrink-0 mt-1 transition-colors"
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-black/[0.06] p-6 sm:p-7">
          <div className="flex items-center justify-between pb-4 border-b border-black/[0.06]">
            <div>
              <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[#1D1D1F]">
                과목별 학습 현황
              </h2>
              <p className="text-[13px] text-[#6E6E73] mt-0.5">
                퀴즈 풀이 기준 누적 정답률
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('wrong-notes')}
              className="text-[13px] font-medium text-[#0071E3] hover:underline whitespace-nowrap shrink-0"
            >
              상세 분석
            </button>
          </div>

          {subjectBreakdown.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-[14px] text-[#6E6E73]">
                아직 퀴즈 풀이 기록이 없습니다.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="px-4 py-2 text-[13px] font-medium text-white bg-[#1D1D1F] rounded-lg"
              >
                개념 퀴즈 풀기
              </button>
            </div>
          ) : (
            <div className="pt-4 space-y-4">
              {subjectBreakdown.slice(0, 5).map((item) => {
                const rate =
                  item.attempts > 0
                    ? Math.round((item.correct / item.attempts) * 100)
                    : 0;
                return (
                  <div key={item.subject} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-medium text-[#1D1D1F] truncate pr-3">
                        {item.subject}
                      </span>
                      <span className="text-[#6E6E73] tabular-nums shrink-0">
                        {rate}% ({item.correct}/{item.attempts})
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[#F5F5F7] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0071E3] rounded-full transition-all duration-300"
                        style={{ width: `${rate}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
