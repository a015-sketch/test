import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { NavTab, QuizStats, SubjectCategory, WrongAnswerItem } from '../types/study';
import { RetryWrongModal } from './RetryWrongModal';

interface WrongNotesSectionProps {
  wrongNotes: WrongAnswerItem[];
  stats: QuizStats;
  onMarkReviewed: (id: string) => void;
  onRemoveWrongNote: (id: string) => void;
  onNavigate: (tab: NavTab) => void;
}

type ReviewFilter = 'pending' | 'reviewed' | 'all';

export function WrongNotesSection({
  wrongNotes,
  stats,
  onMarkReviewed,
  onRemoveWrongNote,
  onNavigate,
}: WrongNotesSectionProps) {
  const [filter, setFilter] = useState<ReviewFilter>('pending');
  const [retryItem, setRetryItem] = useState<WrongAnswerItem | null>(null);

  const pendingCount = useMemo(
    () => wrongNotes.filter((w) => !w.reviewed).length,
    [wrongNotes]
  );
  const reviewedCount = useMemo(
    () => wrongNotes.filter((w) => w.reviewed).length,
    [wrongNotes]
  );

  const visibleItems = useMemo(() => {
    return wrongNotes.filter((item) => {
      if (filter === 'pending') return !item.reviewed;
      if (filter === 'reviewed') return item.reviewed;
      return true;
    });
  }, [wrongNotes, filter]);

  const subjectChartData = useMemo(() => {
    return Object.values(stats.subjectStats)
      .map((s) => ({
        ...s,
        accuracy: s.attempts > 0 ? Math.round((s.correct / s.attempts) * 100) : 0,
      }))
      .sort((a, b) => a.accuracy - b.accuracy);
  }, [stats]);

  const categoryChartData = useMemo(() => {
    const categories: SubjectCategory[] = ['전공기초', '전공심화', '교양', '교직'];
    return categories.map((cat) => {
      const matched = Object.values(stats.subjectStats).filter(
        (s) => s.category === cat
      );
      const attempts = matched.reduce((acc, s) => acc + s.attempts, 0);
      const correct = matched.reduce((acc, s) => acc + s.correct, 0);
      return {
        category: cat,
        attempts,
        correct,
        accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : 0,
      };
    });
  }, [stats]);

  const getRateStatus = (rate: number) => {
    if (rate >= 80) {
      return {
        barColor: 'bg-[#16A34A]',
        textColor: 'text-[#15803D]',
        label: '안정',
      };
    }
    if (rate >= 60) {
      return {
        barColor: 'bg-[#0071E3]',
        textColor: 'text-[#0071E3]',
        label: '보통',
      };
    }
    return {
      barColor: 'bg-[#D97706]',
      textColor: 'text-[#B45309]',
      label: '복습 권장',
    };
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] text-[#1D1D1F]">
            오답 노트 및 학습 분석
          </h1>
          <p className="text-[14px] text-[#6E6E73] mt-1">
            퀴즈에서 틀린 문항을 다시 풀어보고 과목별 누적 정답률 추이를 확인하세요.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('quiz')}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-[#1D1D1F] bg-white hover:bg-[#FAFAFC] border border-black/[0.08] rounded-xl transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          개념 퀴즈 더 풀기
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* REQ-14: Subject Accuracy & Attempt Visualization Chart */}
      <section
        aria-label="과목별 정답률 시각화 차트"
        className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
      >
        <div className="lg:col-span-8 bg-white rounded-2xl border border-black/[0.06] p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-black/[0.06]">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#0071E3]" aria-hidden="true" />
              <h2 className="text-[17px] font-semibold text-[#1D1D1F]">
                과목별 누적 정답률 및 풀이 횟수
              </h2>
            </div>
            <span className="text-[12px] text-[#6E6E73] tabular-nums">
              총 {stats.totalSolved}회 풀이
            </span>
          </div>

          {subjectChartData.length === 0 ? (
            <div className="py-10 text-center text-[14px] text-[#6E6E73]">
              아직 집계된 퀴즈 데이터가 없습니다. 개념 퀴즈를 풀면 과목별 차트가 자동으로 생성됩니다.
            </div>
          ) : (
            <div className="space-y-4">
              {subjectChartData.map((row) => {
                const status = getRateStatus(row.accuracy);
                return (
                  <div key={row.subject} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-[13px]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold text-[#1D1D1F] truncate">
                          {row.subject}
                        </span>
                        <span className="text-[12px] text-[#6E6E73] shrink-0">
                          {row.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
                        <span className="text-[12px] text-[#6E6E73]">
                          {row.correct}/{row.attempts}회
                        </span>
                        <span className={`text-[12px] font-semibold ${status.textColor}`}>
                          {row.accuracy}% ({status.label})
                        </span>
                      </div>
                    </div>

                    <div
                      className="h-3 w-full bg-[#F5F5F7] rounded-full overflow-hidden"
                      role="progressbar"
                      aria-valuenow={row.accuracy}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${row.subject} 정답률 ${row.accuracy}%`}
                    >
                      <div
                        className={`h-full ${status.barColor} rounded-full transition-all duration-500`}
                        style={{ width: `${row.accuracy}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Category Summary Vertical Comparison */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-black/[0.06] p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div className="pb-3 border-b border-black/[0.06]">
            <h2 className="text-[17px] font-semibold text-[#1D1D1F]">영역별 정답률</h2>
            <p className="text-[12px] text-[#6E6E73] mt-0.5">전공기초 · 전공심화 · 교양 · 교직 비교</p>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:gap-3 items-end h-40 pt-4">
            {categoryChartData.map((cat) => (
              <div key={cat.category} className="flex flex-col items-center h-full justify-end gap-2">
                <span className="text-[13px] font-semibold text-[#1D1D1F] tabular-nums">
                  {cat.attempts > 0 ? `${cat.accuracy}%` : '-'}
                </span>
                <div className="w-9 sm:w-11 h-24 bg-[#F5F5F7] rounded-xl overflow-hidden flex items-end">
                  <div
                    className="w-full bg-[#0071E3] rounded-t-lg transition-all duration-500"
                    style={{ height: `${cat.attempts > 0 ? Math.max(8, cat.accuracy) : 0}%` }}
                  />
                </div>
                <div className="text-center">
                  <p className="text-[12px] font-medium text-[#1D1D1F]">{cat.category}</p>
                  <p className="text-[11px] text-[#6E6E73] tabular-nums">{cat.attempts}회</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* REQ-12 & REQ-13: Wrong Answers Collection & Retry */}
      <section aria-label="저장된 오답 목록" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            role="group"
            aria-label="오답 상태 필터"
            className="inline-flex p-1 bg-white border border-black/[0.06] rounded-xl self-start"
          >
            {[
              { id: 'pending' as ReviewFilter, label: `복습 필요 (${pendingCount})` },
              { id: 'reviewed' as ReviewFilter, label: `복습 완료 (${reviewedCount})` },
              { id: 'all' as ReviewFilter, label: `전체 (${wrongNotes.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-1.5 text-[13px] font-medium rounded-lg transition-all tabular-nums whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-[#1D1D1F] text-white'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {visibleItems.length === 0 ? (
          <div className="bg-white rounded-2xl border border-black/[0.06] p-12 text-center space-y-3">
            <p className="text-[15px] font-medium text-[#1D1D1F]">
              {filter === 'pending'
                ? '복습이 필요한 오답 문제가 없습니다.'
                : '해당 조건의 오답 기록이 없습니다.'}
            </p>
            <p className="text-[13px] text-[#6E6E73]">
              개념 확인 퀴즈에서 틀린 문제는 이곳에 자동으로 저장됩니다.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleItems.map((item) => {
              const myAnswerText =
                item.myAnswerIndex === null
                  ? '시간 초과 (미응답)'
                  : item.options[item.myAnswerIndex] ?? '미응답';
              const correctText = item.options[item.correctIndex] ?? '';

              return (
                <article
                  key={item.id}
                  className="bg-white rounded-2xl border border-black/[0.06] p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#6E6E73]">
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">오답 {item.wrongCount}회</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold ${
                            item.reviewed ? 'text-[#16A34A]' : 'text-[#D97706]'
                          }`}
                        >
                          {item.reviewed ? '복습 완료' : '복습 필요'}
                        </span>
                      </div>
                      <h3 className="text-[17px] font-semibold text-[#1D1D1F] leading-snug">
                        {item.question}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setRetryItem(item)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] rounded-xl transition-colors whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        다시 풀기
                      </button>

                      {!item.reviewed && (
                        <button
                          type="button"
                          onClick={() => onMarkReviewed(item.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-[#15803D] bg-[#16A34A]/[0.09] hover:bg-[#16A34A]/[0.16] rounded-xl transition-colors whitespace-nowrap shrink-0"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          복습 완료
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onRemoveWrongNote(item.id)}
                        aria-label="오답 목록에서 제외"
                        title="목록에서 제외"
                        className="p-2 text-[#86868B] hover:text-[#DC2626] hover:bg-[#DC2626]/[0.08] rounded-xl transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* My Answer vs Actual Correct Answer */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-[#DC2626]/[0.06] border border-[#DC2626]/15 space-y-1">
                      <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#DC2626]">
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        내가 선택한 답안
                      </div>
                      <p className="text-[14px] font-medium text-[#1D1D1F]">{myAnswerText}</p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#16A34A]/[0.07] border border-[#16A34A]/20 space-y-1">
                      <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#15803D]">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        실제 정답
                      </div>
                      <p className="text-[14px] font-medium text-[#1D1D1F]">{correctText}</p>
                    </div>
                  </div>

                  {/* Explanation */}
                  <div className="p-4 rounded-xl bg-[#F5F5F7] text-[13px] leading-[1.65] text-[#1D1D1F]">
                    <span className="font-semibold text-[#6E6E73] mr-2">해설</span>
                    {item.explanation}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <RetryWrongModal
        item={retryItem}
        onClose={() => setRetryItem(null)}
        onMarkReviewed={onMarkReviewed}
        onRemoveFromList={onRemoveWrongNote}
      />
    </div>
  );
}
