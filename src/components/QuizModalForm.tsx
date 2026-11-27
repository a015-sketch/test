import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { QuizQuestion, QuizType, SubjectCategory } from '../types/study';

interface QuizModalFormProps {
  isOpen: boolean;
  onClose: () => void;
  onAddQuiz: (quiz: Omit<QuizQuestion, 'id' | 'createdAt'>) => void;
}

const CATEGORIES: SubjectCategory[] = ['전공기초', '전공심화', '교양', '교직'];

export function QuizModalForm({ isOpen, onClose, onAddQuiz }: QuizModalFormProps) {
  const [category, setCategory] = useState<SubjectCategory>('전공기초');
  const [subject, setSubject] = useState('');
  const [type, setType] = useState<QuizType>('multiple');
  const [question, setQuestion] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [opt4, setOpt4] = useState('');
  const [correctIndex, setCorrectIndex] = useState<number>(0);
  const [explanation, setExplanation] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setCategory('전공기초');
    setSubject('');
    setType('multiple');
    setQuestion('');
    setOpt1('');
    setOpt2('');
    setOpt3('');
    setOpt4('');
    setCorrectIndex(0);
    setExplanation('');
    setErrorMsg('');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTypeChange = (nextType: QuizType) => {
    setType(nextType);
    setCorrectIndex(0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) {
      setErrorMsg('과목명을 입력해 주세요.');
      return;
    }
    if (!question.trim()) {
      setErrorMsg('문제를 입력해 주세요.');
      return;
    }

    const options =
      type === 'ox'
        ? ['O (그렇다)', 'X (아니다)']
        : [opt1.trim(), opt2.trim(), opt3.trim(), opt4.trim()];

    if (type === 'multiple' && options.some((o) => !o)) {
      setErrorMsg('4개의 보기를 모두 입력해 주세요.');
      return;
    }
    if (!explanation.trim()) {
      setErrorMsg('정답 해설을 입력해 주세요.');
      return;
    }

    onAddQuiz({
      category,
      subject: subject.trim(),
      type,
      question: question.trim(),
      options,
      correctIndex,
      explanation: explanation.trim(),
      isCustom: true,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-quiz-title"
    >
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-black/[0.08] shadow-2xl">
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-black/[0.06] flex items-center justify-between">
          <h2 id="custom-quiz-title" className="text-[18px] font-semibold text-[#1D1D1F]">
            사용자 정의 퀴즈 등록
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-black/[0.05] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="px-4 py-3 rounded-xl bg-[#DC2626]/[0.08] border border-[#DC2626]/20 text-[13px] font-medium text-[#DC2626]"
            >
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="quiz-cat" className="block text-[13px] font-medium text-[#1D1D1F] mb-1.5">
                과목 구분
              </label>
              <select
                id="quiz-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as SubjectCategory)}
                className="w-full px-3.5 py-2.5 text-[14px] bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#0071E3] rounded-xl outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="quiz-subject" className="block text-[13px] font-medium text-[#1D1D1F] mb-1.5">
                과목명
              </label>
              <input
                id="quiz-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="예: 운영체제"
                className="w-full px-3.5 py-2.5 text-[14px] bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#0071E3] rounded-xl outline-none"
              />
            </div>
          </div>

          <div>
            <span className="block text-[13px] font-medium text-[#1D1D1F] mb-1.5">문제 유형</span>
            <div className="inline-flex p-1 bg-[#F5F5F7] rounded-xl">
              <button
                type="button"
                onClick={() => handleTypeChange('multiple')}
                className={`px-3.5 py-1.5 text-[13px] font-medium rounded-lg transition-all ${
                  type === 'multiple'
                    ? 'bg-white text-[#1D1D1F] shadow-xs'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                4지선다
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('ox')}
                className={`px-3.5 py-1.5 text-[13px] font-medium rounded-lg transition-all ${
                  type === 'ox'
                    ? 'bg-white text-[#1D1D1F] shadow-xs'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                O / X 퀴즈
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="quiz-question" className="block text-[13px] font-medium text-[#1D1D1F] mb-1.5">
              문제 지문
            </label>
            <textarea
              id="quiz-question"
              rows={2}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="학습한 핵심 개념을 묻는 문제를 입력하세요."
              className="w-full px-3.5 py-2.5 text-[14px] bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#0071E3] rounded-xl outline-none resize-none"
            />
          </div>

          {type === 'multiple' ? (
            <div className="space-y-2.5">
              <span className="block text-[13px] font-medium text-[#1D1D1F]">
                보기 4개 및 정답 선택
              </span>
              {[
                { val: opt1, set: setOpt1, idx: 0, label: '1번 보기' },
                { val: opt2, set: setOpt2, idx: 1, label: '2번 보기' },
                { val: opt3, set: setOpt3, idx: 2, label: '3번 보기' },
                { val: opt4, set: setOpt4, idx: 3, label: '4번 보기' },
              ].map((item) => (
                <div key={item.idx} className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setCorrectIndex(item.idx)}
                    aria-label={`${item.idx + 1}번을 정답으로 선택`}
                    className={`w-8 h-8 rounded-lg text-[13px] font-semibold tabular-nums shrink-0 transition-colors ${
                      correctIndex === item.idx
                        ? 'bg-[#16A34A] text-white'
                        : 'bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F]'
                    }`}
                  >
                    {item.idx + 1}
                  </button>
                  <input
                    type="text"
                    aria-label={item.label}
                    value={item.val}
                    onChange={(e) => item.set(e.target.value)}
                    placeholder={`${item.label} 내용 입력`}
                    className="flex-1 px-3.5 py-2 text-[14px] bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#0071E3] rounded-xl outline-none"
                  />
                </div>
              ))}
              <p className="text-[12px] text-[#6E6E73]">
                왼쪽 번호 버튼을 눌러 정답 번호를 지정하세요. (현재 정답: {correctIndex + 1}번)
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <span className="block text-[13px] font-medium text-[#1D1D1F]">정답 선택</span>
              <div className="grid grid-cols-2 gap-3">
                {['O (그렇다)', 'X (아니다)'].map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setCorrectIndex(idx)}
                    className={`py-2.5 px-4 rounded-xl text-[14px] font-medium border transition-colors ${
                      correctIndex === idx
                        ? 'bg-[#16A34A]/[0.1] border-[#16A34A] text-[#15803D]'
                        : 'bg-[#F5F5F7] border-transparent text-[#6E6E73] hover:text-[#1D1D1F]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="quiz-explanation" className="block text-[13px] font-medium text-[#1D1D1F] mb-1.5">
              정답 해설
            </label>
            <textarea
              id="quiz-explanation"
              rows={3}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="정답의 이유와 오답 포인트를 간략히 작성해 주세요."
              className="w-full px-3.5 py-2.5 text-[14px] bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#0071E3] rounded-xl outline-none resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-black/[0.06]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-[14px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] rounded-xl transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-[14px] font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] rounded-xl transition-colors"
            >
              퀴즈 데이터셋에 추가
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
