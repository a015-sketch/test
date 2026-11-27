import { useEffect, useState } from 'react';
import { CheckCircle2, X, XCircle } from 'lucide-react';
import { WrongAnswerItem } from '../types/study';

interface RetryWrongModalProps {
  item: WrongAnswerItem | null;
  onClose: () => void;
  onMarkReviewed: (id: string) => void;
  onRemoveFromList: (id: string) => void;
}

export function RetryWrongModal({
  item,
  onClose,
  onMarkReviewed,
  onRemoveFromList,
}: RetryWrongModalProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSelectedIdx(null);
    setSubmitted(false);
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [item, onClose]);

  if (!item) return null;

  const isCorrect = submitted && selectedIdx === item.correctIndex;

  const handleSubmit = () => {
    if (selectedIdx === null) return;
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="retry-modal-title"
    >
      <div className="w-full max-w-xl bg-white rounded-2xl border border-black/[0.08] shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-black/[0.06] flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-[12px] text-[#6E6E73]">
              <span>{item.category}</span>
              <span aria-hidden="true">·</span>
              <span>{item.subject}</span>
            </div>
            <h2 id="retry-modal-title" className="text-[17px] font-semibold text-[#1D1D1F] mt-0.5">
              오답 다시 풀기
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-black/[0.05] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-[17px] font-semibold text-[#1D1D1F] leading-snug">
            {item.question}
          </p>

          <div
            className={
              item.type === 'ox' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : 'space-y-2.5'
            }
          >
            {item.options.map((opt, idx) => {
              const isSelected = selectedIdx === idx;
              const isActualCorrect = idx === item.correctIndex;

              let style = 'bg-[#F5F5F7] border-transparent text-[#1D1D1F] hover:bg-[#EBEBF0]';
              if (submitted) {
                if (isActualCorrect) {
                  style = 'bg-[#16A34A]/[0.1] border-[#16A34A] text-[#14532D] font-semibold';
                } else if (isSelected && !isActualCorrect) {
                  style = 'bg-[#DC2626]/[0.09] border-[#DC2626] text-[#7F1D1D]';
                } else {
                  style = 'bg-[#F5F5F7]/60 border-transparent text-[#86868B]';
                }
              } else if (isSelected) {
                style = 'bg-[#0071E3]/[0.08] border-[#0071E3] text-[#0051A8] font-medium';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={submitted}
                  onClick={() => setSelectedIdx(idx)}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-[14px] transition-all flex items-center gap-3 ${style}`}
                >
                  <span className="w-6 h-6 rounded-md bg-white/80 border border-black/[0.08] text-[12px] font-semibold tabular-nums flex items-center justify-center shrink-0">
                    {item.type === 'ox' ? (idx === 0 ? 'O' : 'X') : idx + 1}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {submitted && (
            <div
              className={`p-4 rounded-xl border space-y-2 ${
                isCorrect
                  ? 'bg-[#16A34A]/[0.07] border-[#16A34A]/25'
                  : 'bg-[#DC2626]/[0.06] border-[#DC2626]/25'
              }`}
            >
              <div className="flex items-center gap-2 text-[14px] font-semibold">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                    <span className="text-[#15803D]">정답입니다! 복습을 완료할 수 있습니다.</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-[#DC2626]" aria-hidden="true" />
                    <span className="text-[#DC2626]">아쉽지만 다시 틀렸습니다. 해설을 확인하세요.</span>
                  </>
                )}
              </div>
              <p className="text-[13px] leading-[1.6] text-[#1D1D1F]">{item.explanation}</p>
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5 border-t border-black/[0.06]">
            {!submitted ? (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-[13px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] rounded-xl"
                >
                  닫기
                </button>
                <button
                  type="button"
                  disabled={selectedIdx === null}
                  onClick={handleSubmit}
                  className="px-5 py-2 text-[13px] font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] disabled:opacity-40 rounded-xl transition-colors"
                >
                  정답 확인
                </button>
              </>
            ) : isCorrect ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onRemoveFromList(item.id);
                    onClose();
                  }}
                  className="px-4 py-2 text-[13px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] bg-[#F5F5F7] hover:bg-[#EBEBF0] rounded-xl transition-colors"
                >
                  오답 목록에서 제외
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onMarkReviewed(item.id);
                    onClose();
                  }}
                  className="px-5 py-2 text-[13px] font-medium text-white bg-[#16A34A] hover:bg-[#15803D] rounded-xl transition-colors"
                >
                  복습 완료 처리
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedIdx(null);
                    setSubmitted(false);
                  }}
                  className="px-4 py-2 text-[13px] font-medium text-[#1D1D1F] bg-[#F5F5F7] hover:bg-[#EBEBF0] rounded-xl transition-colors"
                >
                  한 번 더 풀기
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-[13px] font-medium text-white bg-[#1D1D1F] rounded-xl"
                >
                  확인
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
