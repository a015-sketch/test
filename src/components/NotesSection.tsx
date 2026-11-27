import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { LectureNote, SubjectCategory } from '../types/study';
import { validateImportedNotes } from '../utils/storage';
import { HighlightedText } from './HighlightedText';

interface NotesSectionProps {
  notes: LectureNote[];
  selectedNoteId: string | null;
  onSelectNote: (id: string | null) => void;
  onOpenCreate: () => void;
  onOpenAiSummary: () => void;
  onOpenEdit: (note: LectureNote) => void;
  onDeleteNote: (id: string) => void;
  onImportNotes: (imported: LectureNote[]) => void;
}

const CATEGORY_FILTERS: ('전체' | SubjectCategory)[] = [
  '전체',
  '전공기초',
  '전공심화',
  '교양',
  '교직',
];

export function NotesSection({
  notes,
  selectedNoteId,
  onSelectNote,
  onOpenCreate,
  onOpenAiSummary,
  onOpenEdit,
  onDeleteNote,
  onImportNotes,
}: NotesSectionProps) {
  const [categoryFilter, setCategoryFilter] = useState<'전체' | SubjectCategory>('전체');
  const [weekFilter, setWeekFilter] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [memorizeMode, setMemorizeMode] = useState(false);
  const [blurResetSignal, setBlurResetSignal] = useState(0);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [mobileReaderOpen, setMobileReaderOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const availableWeeks = useMemo(() => {
    const weeks = Array.from(new Set(notes.map((n) => n.week))).sort((a, b) => a - b);
    return weeks;
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes
      .filter((note) => {
        if (categoryFilter !== '전체' && note.category !== categoryFilter) {
          return false;
        }
        if (weekFilter !== 'all' && note.week !== weekFilter) {
          return false;
        }
        if (q) {
          const clean = (s: string) => s.replace(/\[\[|\]\]|\*\*/g, '').toLowerCase();
          const inTitle = clean(note.title).includes(q);
          const inSubject = clean(note.subject).includes(q);
          const inSummary = note.summaryLines.some((line) => clean(line).includes(q));
          const inContent = clean(note.content).includes(q);
          return inTitle || inSubject || inSummary || inContent;
        }
        return true;
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [notes, categoryFilter, weekFilter, searchQuery]);

  const activeNote = useMemo(() => {
    if (selectedNoteId) {
      const found = filteredNotes.find((n) => n.id === selectedNoteId) ?? notes.find((n) => n.id === selectedNoteId);
      if (found) return found;
    }
    return filteredNotes[0] ?? null;
  }, [selectedNoteId, filteredNotes, notes]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToastMessage({ type, text });
    window.setTimeout(() => {
      setToastMessage((curr) => (curr?.text === text ? null : curr));
    }, 3600);
  };

  // REQ-07: Export notes as JSON
  const handleExportJson = () => {
    const dataStr = JSON.stringify(notes, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const dateTag = new Date().toISOString().slice(0, 10);
    const a = document.createElement('a');
    a.href = url;
    a.download = `schola-notes-${dateTag}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('success', `${notes.length}개의 강의 노트를 JSON 파일로 내보냈습니다.`);
  };

  // REQ-07: Import notes from JSON
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const validNotes = validateImportedNotes(parsed);
        if (!validNotes) {
          showToast('error', '올바른 강의 노트 JSON 형식이 아닙니다.');
          return;
        }
        onImportNotes(validNotes);
        showToast('success', `${validNotes.length}개의 강의 노트를 성공적으로 불러왔습니다.`);
      } catch {
        showToast('error', 'JSON 파일을 읽는 중 오류가 발생했습니다.');
      }
    };
    reader.readAsText(file);
  };

  const handleSelectItem = (id: string) => {
    onSelectNote(id);
    setConfirmDeleteId(null);
    setMobileReaderOpen(true);
  };

  const toggleMemorize = () => {
    setMemorizeMode((prev) => !prev);
    setBlurResetSignal((s) => s + 1);
  };

  return (
    <div className="space-y-6">
      {/* Page Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] text-[#1D1D1F]">
            강의 노트 정리
          </h1>
          <p className="text-[14px] text-[#6E6E73] mt-1">
            과목과 주차별로 핵심 내용을 정리하고, 암기 모드로 주요 키워드를 점검하세요.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
            aria-label="강의 노트 JSON 파일 업로드"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-[#1D1D1F] bg-white hover:bg-[#FAFAFC] border border-black/[0.08] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            JSON 불러오기
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-[#1D1D1F] bg-white hover:bg-[#FAFAFC] border border-black/[0.08] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            JSON 내보내기
          </button>

          <button
            type="button"
            onClick={onOpenAiSummary}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-[#0071E3] bg-white hover:bg-[#FAFAFC] border border-[#0071E3]/25 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            AI 요약 · 녹음 정리
          </button>

          <button
            type="button"
            onClick={onOpenCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            새 노트 작성
          </button>
        </div>
      </div>

      {toastMessage && (
        <div
          role="status"
          className={`px-4 py-3 rounded-xl border text-[13px] font-medium flex items-center justify-between ${
            toastMessage.type === 'success'
              ? 'bg-[#16A34A]/[0.08] border-[#16A34A]/20 text-[#15803D]'
              : 'bg-[#DC2626]/[0.08] border-[#DC2626]/20 text-[#DC2626]'
          }`}
        >
          <span>{toastMessage.text}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="알림 닫기"
            className="p-1 opacity-70 hover:opacity-100"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Filter & Search Toolbar (REQ-03, REQ-04, REQ-06) */}
      <div className="bg-white rounded-2xl border border-black/[0.06] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Category Segmented Filter */}
          <div
            role="group"
            aria-label="과목 구분 필터"
            className="inline-flex items-center p-1 bg-[#F5F5F7] rounded-xl"
          >
            {CATEGORY_FILTERS.map((cat) => {
              const isSelected = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 text-[13px] font-medium rounded-lg transition-all whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-white text-[#1D1D1F] shadow-xs'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Week Filter */}
          <select
            aria-label="주차별 필터"
            value={weekFilter}
            onChange={(e) =>
              setWeekFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            className="px-3 py-2 text-[13px] font-medium text-[#1D1D1F] bg-[#F5F5F7] hover:bg-[#EBEBF0] rounded-xl outline-none transition-colors tabular-nums"
          >
            <option value="all">전체 주차</option>
            {(availableWeeks.length > 0 ? availableWeeks : [1, 2, 3, 4, 5, 6]).map((w) => (
              <option key={w} value={w}>
                {w}주차
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 lg:max-w-lg lg:justify-end">
          {/* Real-time Keyword Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search
              className="w-4 h-4 text-[#86868B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="제목, 과목, 본문 키워드 검색..."
              aria-label="노트 키워드 검색"
              className="w-full pl-9 pr-8 py-2 text-[13px] bg-[#F5F5F7] focus:bg-white border border-transparent focus:border-[#0071E3] rounded-xl outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="검색어 지우기"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#86868B] hover:text-[#1D1D1F]"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* REQ-06: Memorization Mode Toggle */}
          <button
            type="button"
            role="switch"
            aria-checked={memorizeMode}
            onClick={toggleMemorize}
            className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 text-[13px] font-medium rounded-xl border transition-all whitespace-nowrap shrink-0 ${
              memorizeMode
                ? 'bg-[#1D1D1F] text-white border-[#1D1D1F]'
                : 'bg-white text-[#1D1D1F] border-black/[0.08] hover:bg-[#F5F5F7]'
            }`}
          >
            {memorizeMode ? (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" aria-hidden="true" />
            )}
            암기 모드 {memorizeMode ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Master-Detail Study Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left List */}
        <div
          className={`lg:col-span-5 bg-white rounded-2xl border border-black/[0.06] overflow-hidden ${
            mobileReaderOpen ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="px-5 py-3.5 border-b border-black/[0.06] flex items-center justify-between text-[12px] text-[#6E6E73]">
            <span>노트 목록</span>
            <span className="tabular-nums">{filteredNotes.length}편</span>
          </div>

          {filteredNotes.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-[14px] text-[#6E6E73]">
                조건에 일치하는 강의 노트가 없습니다.
              </p>
              {(categoryFilter !== '전체' || weekFilter !== 'all' || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setCategoryFilter('전체');
                    setWeekFilter('all');
                    setSearchQuery('');
                  }}
                  className="px-3.5 py-1.5 text-[13px] font-medium text-[#0071E3] hover:bg-[#0071E3]/[0.08] rounded-lg transition-colors"
                >
                  필터 초기화
                </button>
              )}
            </div>
          ) : (
            <ul className="divide-y divide-black/[0.06] max-h-[680px] overflow-y-auto">
              {filteredNotes.map((note) => {
                const isSelected = activeNote?.id === note.id;
                return (
                  <li key={note.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectItem(note.id)}
                      className={`w-full text-left p-5 transition-colors ${
                        isSelected
                          ? 'bg-[#0071E3]/[0.06]'
                          : 'hover:bg-[#F5F5F7]/70'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-[12px] text-[#6E6E73]">
                        <span>{note.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{note.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums shrink-0">{note.week}주차</span>
                      </div>
                      <h3 className="mt-1.5 text-[16px] font-semibold text-[#1D1D1F] leading-snug">
                        {note.title}
                      </h3>
                      <p className="mt-1.5 text-[13px] text-[#6E6E73] line-clamp-2 leading-relaxed">
                        {note.summaryLines[0].replace(/\[\[|\]\]|\*\*/g, '')}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right Reader Canvas */}
        <div
          className={`lg:col-span-7 bg-white rounded-2xl border border-black/[0.06] p-6 sm:p-8 min-h-[520px] ${
            mobileReaderOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          {!activeNote ? (
            <div className="h-full min-h-[420px] flex flex-col items-center justify-center text-center space-y-3">
              <p className="text-[15px] text-[#6E6E73]">
                선택된 강의 노트가 없습니다. 새 노트를 작성해 보세요.
              </p>
              <button
                type="button"
                onClick={onOpenCreate}
                className="px-4 py-2 text-[13px] font-medium text-white bg-[#0071E3] rounded-xl"
              >
                새 노트 작성
              </button>
            </div>
          ) : (
            <article className="space-y-6">
              {/* Mobile back button */}
              <button
                type="button"
                onClick={() => setMobileReaderOpen(false)}
                className="lg:hidden inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0071E3]"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                노트 목록으로
              </button>

              {/* Header */}
              <div className="pb-5 border-b border-black/[0.06] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#6E6E73]">
                    <span>{activeNote.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeNote.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{activeNote.week}주차</span>
                  </div>
                  <h2 className="text-[24px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#1D1D1F] leading-tight [text-wrap:balance]">
                    {activeNote.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {memorizeMode && (
                    <button
                      type="button"
                      onClick={() => setBlurResetSignal((s) => s + 1)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#1D1D1F] bg-[#F5F5F7] hover:bg-[#EBEBF0] rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      다시 가리기
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenEdit(activeNote)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-[#1D1D1F] bg-[#F5F5F7] hover:bg-[#EBEBF0] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    수정
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(activeNote.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-[#DC2626] bg-[#DC2626]/[0.07] hover:bg-[#DC2626]/[0.14] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    삭제
                  </button>
                </div>
              </div>

              {confirmDeleteId === activeNote.id && (
                <div className="p-4 rounded-xl bg-[#DC2626]/[0.06] border border-[#DC2626]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-[13px] font-medium text-[#1D1D1F]">
                    이 강의 노트를 영구적으로 삭제하시겠습니까?
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1.5 text-[12px] font-medium text-[#6E6E73] bg-white border border-black/[0.08] rounded-lg"
                    >
                      취소
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteNote(activeNote.id);
                        setConfirmDeleteId(null);
                        setMobileReaderOpen(false);
                      }}
                      className="px-3 py-1.5 text-[12px] font-medium text-white bg-[#DC2626] rounded-lg"
                    >
                      삭제 확인
                    </button>
                  </div>
                </div>
              )}

              {memorizeMode && (
                <div className="px-4 py-2.5 rounded-xl bg-[#1D1D1F] text-white text-[13px] flex items-center justify-between gap-3">
                  <span>
                    암기 모드가 켜져 있습니다. 가려진 핵심 단어를 클릭하면 정답이 표시됩니다.
                  </span>
                </div>
              )}

              {/* 3-Line Summary */}
              <section aria-label="핵심 3줄 요약" className="bg-[#F5F5F7] rounded-xl p-5 space-y-2.5">
                <h3 className="text-[13px] font-semibold text-[#6E6E73]">핵심 3줄 요약</h3>
                <ol className="space-y-2 text-[14px] leading-[1.6] text-[#1D1D1F]">
                  {activeNote.summaryLines
                    .filter((line) => line.trim().length > 0)
                    .map((line, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="text-[12px] font-semibold text-[#0071E3] tabular-nums mt-0.5 shrink-0">
                          0{idx + 1}.
                        </span>
                        <span>
                          <HighlightedText
                            text={line}
                            memorizeMode={memorizeMode}
                            resetSignal={blurResetSignal}
                          />
                        </span>
                      </li>
                    ))}
                </ol>
              </section>

              {/* Full Body */}
              <section aria-label="상세 내용" className="text-[15px] leading-[1.8] text-[#1D1D1F] whitespace-pre-line">
                <HighlightedText
                  text={activeNote.content}
                  memorizeMode={memorizeMode}
                  resetSignal={blurResetSignal}
                />
              </section>
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
