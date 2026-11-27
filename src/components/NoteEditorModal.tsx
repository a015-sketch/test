import { useEffect, useRef, useState } from 'react';
import { Highlighter, X } from 'lucide-react';
import { LectureNote, SubjectCategory } from '../types/study';

interface NoteEditorModalProps {
  isOpen: boolean;
  initialNote: LectureNote | null;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    title: string;
    subject: string;
    category: SubjectCategory;
    week: number;
    summaryLines: [string, string, string];
    content: string;
  }) => void;
}

const CATEGORIES: SubjectCategory[] = ['전공기초', '전공심화', '교양', '교직'];

export function NoteEditorModal({
  isOpen,
  initialNote,
  onClose,
  onSave,
}: NoteEditorModalProps) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<SubjectCategory>('전공기초');
  const [week, setWeek] = useState<number>(1);
  const [summary1, setSummary1] = useState('');
  const [summary2, setSummary2] = useState('');
  const [summary3, setSummary3] = useState('');
  const [content, setContent] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const contentRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (initialNote) {
      setTitle(initialNote.title);
      setSubject(initialNote.subject);
      setCategory(initialNote.category);
      setWeek(initialNote.week);
      setSummary1(initialNote.summaryLines[0] ?? '');
      setSummary2(initialNote.summaryLines[1] ?? '');
      setSummary3(initialNote.summaryLines[2] ?? '');
      setContent(initialNote.content);
    } else {
      setTitle('');
      setSubject('');
      setCategory('전공기초');
      setWeek(1);
      setSummary1('');
      setSummary2('');
      setSummary3('');
      setContent('');
    }
    setErrorMsg('');
  }, [isOpen, initialNote]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleWrapKeyword = () => {
    const textarea = contentRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = content.slice(start, end);
    const wrapped = selected ? `[[${selected}]]` : '[[핵심단어]]';
    const next = content.slice(0, start) + wrapped + content.slice(end);
    setContent(next);
    requestAnimationFrame(() => {
      textarea.focus();
      const cursorPos = start + wrapped.length;
      textarea.setSelectionRange(cursorPos, cursorPos);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('강의 노트 제목을 입력해 주세요.');
      return;
    }
    if (!subject.trim()) {
      setErrorMsg('과목명을 입력해 주세요.');
      return;
    }
    if (!summary1.trim()) {
      setErrorMsg('핵심 요약 첫 번째 줄은 필수로 입력해 주세요.');
      return;
    }
    if (!content.trim()) {
      setErrorMsg('상세 내용을 입력해 주세요.');
      return;
    }

    onSave({
      id: initialNote?.id,
      title: title.trim(),
      subject: subject.trim(),
      category,
      week,
      summaryLines: [summary1.trim(), summary2.trim(), summary3.trim()],
      content: content.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-editor-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-black/[0.08] shadow-2xl">
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-black/[0.06] flex items-center justify-between">
          <h2 id="note-editor-title" className="text-[18px] font-semibold text-[#1D1D1F]">
            {initialNote ? '강의 노트 수정' : '새 강의 노트 작성'}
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

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errorMsg && (
            <div
              role="alert"
              className="px-4 py-3 rounded-xl bg-[#DC2626]/[0.08] border border-[#DC2626]/20 text-[13px] font-medium text-[#DC2626]"
            >
              {errorMsg}
            </div>
          )}

          <div>
            <label htmlFor="note-title" className="block text-[13px] font-medium text-[#1D1D1F] mb-1.5">
              강의 제목
            </label>
            <input
              id="note-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 시간 복잡도와 점근적 표기법"
              className="w-full px-3.5 py-2.5 text-[14px] bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#0071E3] rounded-xl outline-none transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label htmlFor="note-category" className="block text-[13px] font-medium text-[#1D1D1F] mb-1.5">
                과목 구분
              </label>
              <select
                id="note-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SubjectCategory)}
                className="w-full px-3.5 py-2.5 text-[14px] bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#0071E3] rounded-xl outline-none transition-colors"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-1">
              <label htmlFor="note-subject" className="block text-[13px] font-medium text-[#1D1D1F] mb-1.5">
                과목명
              </label>
              <input
                id="note-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="예: 자료구조와 알고리즘"
                className="w-full px-3.5 py-2.5 text-[14px] bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#0071E3] rounded-xl outline-none transition-colors"
              />
            </div>

            <div className="sm:col-span-1">
              <label htmlFor="note-week" className="block text-[13px] font-medium text-[#1D1D1F] mb-1.5">
                강의 주차
              </label>
              <select
                id="note-week"
                value={week}
                onChange={(e) => setWeek(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-[14px] bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#0071E3] rounded-xl outline-none transition-colors tabular-nums"
              >
                {Array.from({ length: 16 }, (_, i) => i + 1).map((w) => (
                  <option key={w} value={w}>
                    {w}주차
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-[#1D1D1F]">핵심 3줄 요약</span>
              <span className="text-[12px] text-[#6E6E73]">
                [[단어]] 형식으로 감싸면 암기 모드에서 가려집니다
              </span>
            </div>
            <input
              type="text"
              aria-label="핵심 요약 1"
              value={summary1}
              onChange={(e) => setSummary1(e.target.value)}
              placeholder="1. 첫 번째 핵심 내용을 한 줄로 정리해 보세요."
              className="w-full px-3.5 py-2 text-[14px] bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#0071E3] rounded-xl outline-none transition-colors"
            />
            <input
              type="text"
              aria-label="핵심 요약 2"
              value={summary2}
              onChange={(e) => setSummary2(e.target.value)}
              placeholder="2. 두 번째 핵심 개념을 정리해 보세요. (선택)"
              className="w-full px-3.5 py-2 text-[14px] bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#0071E3] rounded-xl outline-none transition-colors"
            />
            <input
              type="text"
              aria-label="핵심 요약 3"
              value={summary3}
              onChange={(e) => setSummary3(e.target.value)}
              placeholder="3. 세 번째 핵심 포인트를 정리해 보세요. (선택)"
              className="w-full px-3.5 py-2 text-[14px] bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#0071E3] rounded-xl outline-none transition-colors"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="note-content" className="text-[13px] font-medium text-[#1D1D1F]">
                상세 강의 내용
              </label>
              <button
                type="button"
                onClick={handleWrapKeyword}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-medium text-[#0071E3] bg-[#0071E3]/[0.08] hover:bg-[#0071E3]/[0.14] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Highlighter className="w-3.5 h-3.5" aria-hidden="true" />
                선택 영역 핵심 키워드 지정
              </button>
            </div>
            <textarea
              ref={contentRef}
              id="note-content"
              rows={8}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="수업 필기, 공식, 예시 등을 자유롭게 작성하세요. 암기할 핵심 단어는 [[단어]]로 감싸주세요."
              className="w-full px-3.5 py-3 text-[14px] leading-[1.65] bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#0071E3] rounded-xl outline-none transition-colors resize-y"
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
              {initialNote ? '수정 내용 저장' : '강의 노트 등록'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
