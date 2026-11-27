import { useEffect, useRef, useState } from 'react';
import {
  BookMarked,
  Check,
  Copy,
  FileAudio,
  FileText,
  Loader2,
  Mic,
  Upload,
  X,
} from 'lucide-react';
import { SubjectCategory } from '../types/study';
import { HighlightedText } from './HighlightedText';

export interface AiSummaryResult {
  suggestedTitle: string;
  suggestedSubject: string;
  summaryLines: [string, string, string];
  keyConcepts: { term: string; description: string }[];
  structuredNote: string;
}

interface AiSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveAsNote: (data: {
    title: string;
    subject: string;
    category: SubjectCategory;
    week: number;
    summaryLines: [string, string, string];
    content: string;
  }) => void;
}

type InputMode = 'text' | 'audio';

const CATEGORIES: SubjectCategory[] = ['전공기초', '전공심화', '교양', '교직'];

const EXTENSION_MIME_MAP: Record<string, string> = {
  mp3: 'audio/mp3',
  wav: 'audio/wav',
  webm: 'audio/webm',
  ogg: 'audio/ogg',
  m4a: 'audio/mp4',
  mp4: 'audio/mp4',
  aac: 'audio/aac',
  flac: 'audio/flac',
};

function resolveAudioMimeType(file: File): string | null {
  if (file.type && file.type.startsWith('audio/')) {
    return file.type.toLowerCase();
  }
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  return EXTENSION_MIME_MAP[ext] ?? null;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx === -1) {
        reject(new Error('파일 인코딩 실패'));
        return;
      }
      resolve(dataUrl.slice(commaIdx + 1));
    };
    reader.onerror = () => reject(new Error('파일을 읽을 수 없습니다.'));
    reader.readAsDataURL(file);
  });
}

export function AiSummaryModal({
  isOpen,
  onClose,
  onSaveAsNote,
}: AiSummaryModalProps) {
  const [inputMode, setInputMode] = useState<InputMode>('text');
  const [documentText, setDocumentText] = useState('');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [includeTranscriptInNote, setIncludeTranscriptInNote] = useState(true);

  const [category, setCategory] = useState<SubjectCategory>('전공기초');
  const [subject, setSubject] = useState('');
  const [week, setWeek] = useState<number>(1);
  const [loadingStep, setLoadingStep] = useState<'idle' | 'transcribing' | 'summarizing'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<AiSummaryResult | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [copiedTranscript, setCopiedTranscript] = useState(false);

  const textFileInputRef = useRef<HTMLInputElement | null>(null);
  const audioFileInputRef = useRef<HTMLInputElement | null>(null);

  const loading = loadingStep !== 'idle';

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setSavedSuccess(false);
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (audioPreviewUrl) {
        URL.revokeObjectURL(audioPreviewUrl);
      }
    };
  }, [audioPreviewUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, loading, onClose]);

  if (!isOpen) return null;

  const handleUploadTextFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 512 * 1024) {
      setErrorMsg('파일 크기는 500KB 이하의 텍스트 문서(.txt, .md)만 지원합니다.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setDocumentText(String(reader.result ?? ''));
      setErrorMsg('');
      setResult(null);
    };
    reader.onerror = () => setErrorMsg('문서 파일을 읽는 중 오류가 발생했습니다.');
    reader.readAsText(file);
  };

  const handleSelectAudioFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const mime = resolveAudioMimeType(file);
    if (!mime) {
      setErrorMsg('지원하는 오디오 파일(.mp3, .m4a, .wav, .webm, .ogg, .aac, .flac)을 선택해 주세요.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('녹음 파일은 15MB 이하만 업로드할 수 있습니다.');
      return;
    }

    if (audioPreviewUrl) {
      URL.revokeObjectURL(audioPreviewUrl);
    }

    setAudioFile(file);
    setAudioPreviewUrl(URL.createObjectURL(file));
    setTranscript('');
    setResult(null);
    setErrorMsg('');
  };

  const summarizeText = async (sourceText: string) => {
    setLoadingStep('summarizing');
    const response = await fetch('/api/summarize-note', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        documentText: sourceText,
        subject: subject.trim(),
        category,
      }),
    });

    const payload = (await response.json()) as Partial<AiSummaryResult> & { error?: string };

    if (!response.ok) {
      throw new Error(payload.error || 'AI 요약 요청에 실패했습니다.');
    }

    if (
      typeof payload.suggestedTitle === 'string' &&
      Array.isArray(payload.summaryLines) &&
      typeof payload.structuredNote === 'string'
    ) {
      setResult({
        suggestedTitle: payload.suggestedTitle,
        suggestedSubject: payload.suggestedSubject || subject.trim() || '전공 노트',
        summaryLines: [
          payload.summaryLines[0] ?? '',
          payload.summaryLines[1] ?? '',
          payload.summaryLines[2] ?? '',
        ],
        keyConcepts: Array.isArray(payload.keyConcepts) ? payload.keyConcepts : [],
        structuredNote: payload.structuredNote,
      });
    } else {
      throw new Error('요약 결과 형식이 올바르지 않습니다. 다시 시도해 주세요.');
    }
  };

  const handleAnalyzeText = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = documentText.trim();
    if (trimmed.length < 15) {
      setErrorMsg('요약할 문서 내용을 최소 15자 이상 입력하거나 텍스트 파일을 불러와 주세요.');
      return;
    }

    setErrorMsg('');
    setSavedSuccess(false);

    try {
      await summarizeText(trimmed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '문서 요약 처리 중 오류가 발생했습니다.');
    } finally {
      setLoadingStep('idle');
    }
  };

  const handleTranscribeAndSummarize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioFile) {
      setErrorMsg('먼저 강의 녹음 파일을 선택해 주세요.');
      return;
    }

    const mimeType = resolveAudioMimeType(audioFile);
    if (!mimeType) {
      setErrorMsg('지원하지 않는 오디오 파일 형식입니다.');
      return;
    }

    setErrorMsg('');
    setSavedSuccess(false);

    try {
      setLoadingStep('transcribing');
      const audioBase64 = await fileToBase64(audioFile);

      const transcribeRes = await fetch('/api/transcribe-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64,
          mimeType,
        }),
      });

      const transcribePayload = (await transcribeRes.json()) as {
        transcript?: string;
        error?: string;
      };

      if (!transcribeRes.ok || !transcribePayload.transcript) {
        throw new Error(
          transcribePayload.error || '녹음 파일 음성 인식에 실패했습니다.'
        );
      }

      const recognizedText = transcribePayload.transcript.trim();
      setTranscript(recognizedText);

      await summarizeText(recognizedText);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : '녹음 처리 중 오류가 발생했습니다.'
      );
    } finally {
      setLoadingStep('idle');
    }
  };

  const handleCopyTranscript = async () => {
    if (!transcript) return;
    try {
      await navigator.clipboard.writeText(transcript);
      setCopiedTranscript(true);
      window.setTimeout(() => setCopiedTranscript(false), 2000);
    } catch {
      // ignore clipboard permissions error
    }
  };

  const handleSaveToNotes = () => {
    if (!result) return;
    const conceptSection =
      result.keyConcepts.length > 0
        ? `\n\n[핵심 용어 정리]\n${result.keyConcepts
            .map((c) => `- [[${c.term}]]: ${c.description}`)
            .join('\n')}`
        : '';

    const transcriptSection =
      transcript && includeTranscriptInNote
        ? `\n\n[강의 음성 인식 원문]\n${transcript}`
        : '';

    onSaveAsNote({
      title: result.suggestedTitle,
      subject: subject.trim() || result.suggestedSubject,
      category,
      week,
      summaryLines: result.summaryLines,
      content: `${result.structuredNote}${conceptSection}${transcriptSection}`.trim(),
    });
    setSavedSuccess(true);
  };

  const handleReset = () => {
    setResult(null);
    setErrorMsg('');
    setSavedSuccess(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-summary-title"
    >
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-black/[0.08] shadow-2xl">
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-black/[0.06] flex items-center justify-between">
          <div>
            <h2 id="ai-summary-title" className="text-[18px] font-semibold text-[#1D1D1F]">
              AI 강의 요약 및 음성 인식 정리
            </h2>
            <p className="text-[12px] text-[#6E6E73] mt-0.5">
              정리한 문서 또는 강의 녹음 파일을 올리면 텍스트 인식 후 3줄 요약과 핵심 개념을 정리합니다.
            </p>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            aria-label="닫기"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-black/[0.05] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {errorMsg && (
            <div
              role="alert"
              className="px-4 py-3 rounded-xl bg-[#DC2626]/[0.08] border border-[#DC2626]/20 text-[13px] font-medium text-[#DC2626]"
            >
              {errorMsg}
            </div>
          )}

          {!result ? (
            <div className="space-y-5">
              {/* Input Mode Switcher */}
              <div
                role="tablist"
                aria-label="입력 방식 선택"
                className="inline-flex p-1 bg-[#F5F5F7] rounded-xl"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={inputMode === 'text'}
                  disabled={loading}
                  onClick={() => {
                    setInputMode('text');
                    setErrorMsg('');
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium rounded-lg transition-all whitespace-nowrap ${
                    inputMode === 'text'
                      ? 'bg-white text-[#1D1D1F] shadow-xs'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  문서 텍스트 입력
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={inputMode === 'audio'}
                  disabled={loading}
                  onClick={() => {
                    setInputMode('audio');
                    setErrorMsg('');
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium rounded-lg transition-all whitespace-nowrap ${
                    inputMode === 'audio'
                      ? 'bg-white text-[#1D1D1F] shadow-xs'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                  강의 녹음 파일 업로드
                </button>
              </div>

              {/* Shared Metadata Options */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="ai-cat" className="block text-[13px] font-medium text-[#1D1D1F] mb-1.5">
                    과목 구분
                  </label>
                  <select
                    id="ai-cat"
                    disabled={loading}
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SubjectCategory)}
                    className="w-full px-3.5 py-2.5 text-[14px] bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#0071E3] rounded-xl outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="ai-subject" className="block text-[13px] font-medium text-[#1D1D1F] mb-1.5">
                    과목명 (선택)
                  </label>
                  <input
                    id="ai-subject"
                    type="text"
                    disabled={loading}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="미입력 시 AI 자동 분류"
                    className="w-full px-3.5 py-2.5 text-[14px] bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#0071E3] rounded-xl outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ai-week" className="block text-[13px] font-medium text-[#1D1D1F] mb-1.5">
                    강의 주차
                  </label>
                  <select
                    id="ai-week"
                    disabled={loading}
                    value={week}
                    onChange={(e) => setWeek(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-[14px] bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#0071E3] rounded-xl outline-none tabular-nums"
                  >
                    {Array.from({ length: 16 }, (_, i) => i + 1).map((w) => (
                      <option key={w} value={w}>
                        {w}주차
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {inputMode === 'text' ? (
                <form onSubmit={handleAnalyzeText} className="space-y-4">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <label htmlFor="ai-doc-input" className="text-[13px] font-medium text-[#1D1D1F]">
                        정리할 강의 문서 내용
                      </label>
                      <div>
                        <input
                          ref={textFileInputRef}
                          type="file"
                          accept=".txt,.md,.csv,text/plain,text/markdown"
                          onChange={handleUploadTextFile}
                          className="hidden"
                          aria-label="텍스트 문서 업로드"
                        />
                        <button
                          type="button"
                          onClick={() => textFileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#0071E3] bg-[#0071E3]/[0.08] hover:bg-[#0071E3]/[0.14] rounded-lg transition-colors"
                        >
                          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                          .txt / .md 파일 불러오기
                        </button>
                      </div>
                    </div>
                    <textarea
                      id="ai-doc-input"
                      rows={9}
                      value={documentText}
                      onChange={(e) => setDocumentText(e.target.value)}
                      placeholder="수업 중 작성한 필기, 강의 스크립트, 요약하고 싶은 교재 본문을 붙여넣거나 텍스트 파일을 업로드하세요."
                      className="w-full px-4 py-3 text-[14px] leading-[1.65] bg-[#F5F5F7] border border-transparent focus:bg-white focus:border-[#0071E3] rounded-xl outline-none resize-y"
                    />
                    <div className="mt-1.5 flex items-center justify-between text-[12px] text-[#6E6E73]">
                      <span>분석 결과에는 암기 모드용 핵심 키워드([[단어]])가 자동으로 표시됩니다.</span>
                      <span className="tabular-nums">{documentText.length.toLocaleString()}자</span>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-black/[0.06]">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={onClose}
                      className="px-4 py-2 text-[14px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] rounded-xl transition-colors"
                    >
                      취소
                    </button>
                    <button
                      type="submit"
                      disabled={loading || documentText.trim().length < 15}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-[14px] font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] disabled:opacity-50 rounded-xl transition-colors"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          문서 요약 중...
                        </>
                      ) : (
                        <>
                          <FileText className="w-4 h-4" aria-hidden="true" />
                          요약 및 핵심 정리 실행
                        </>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleTranscribeAndSummarize} className="space-y-4">
                  <input
                    ref={audioFileInputRef}
                    type="file"
                    accept="audio/*,.mp3,.m4a,.wav,.webm,.ogg,.aac,.flac"
                    onChange={handleSelectAudioFile}
                    className="hidden"
                    aria-label="강의 녹음 파일 선택"
                  />

                  <div className="rounded-2xl border border-dashed border-black/[0.16] bg-[#F5F5F7]/70 p-6 sm:p-8 text-center space-y-3">
                    <div className="w-11 h-11 rounded-xl bg-white border border-black/[0.06] mx-auto flex items-center justify-center">
                      <FileAudio className="w-5 h-5 text-[#0071E3]" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[14px] font-semibold text-[#1D1D1F]">
                        {audioFile ? audioFile.name : '강의 녹음 파일을 선택해 주세요'}
                      </p>
                      <p className="text-[12px] text-[#6E6E73] tabular-nums">
                        {audioFile
                          ? `파일 크기 ${(audioFile.size / (1024 * 1024)).toFixed(2)} MB`
                          : 'MP3, M4A, WAV, WEBM, OGG, AAC, FLAC 지원 (최대 15MB)'}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => audioFileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-[#1D1D1F] bg-white hover:bg-[#FAFAFC] border border-black/[0.08] rounded-xl transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      {audioFile ? '다른 녹음 파일 선택' : '녹음 파일 불러오기'}
                    </button>

                    {audioPreviewUrl && (
                      <div className="pt-3 max-w-md mx-auto">
                        <audio controls src={audioPreviewUrl} className="w-full h-10" />
                      </div>
                    )}
                  </div>

                  {loading && (
                    <div className="p-4 rounded-xl bg-[#0071E3]/[0.07] border border-[#0071E3]/20 flex items-center gap-3 text-[13px] font-medium text-[#0051A8]">
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                      <span>
                        {loadingStep === 'transcribing'
                          ? '1단계: 강의 녹음에서 음성을 인식해 텍스트로 변환하고 있습니다...'
                          : '2단계: 인식된 강의 내용을 3줄 요약 및 핵심 개념으로 정리하고 있습니다...'}
                      </span>
                    </div>
                  )}

                  <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-black/[0.06]">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={onClose}
                      className="px-4 py-2 text-[14px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] rounded-xl transition-colors"
                    >
                      취소
                    </button>
                    <button
                      type="submit"
                      disabled={loading || !audioFile}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-[14px] font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] disabled:opacity-50 rounded-xl transition-colors"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          {loadingStep === 'transcribing' ? '음성 인식 중...' : '핵심 요약 중...'}
                        </>
                      ) : (
                        <>
                          <Mic className="w-4 h-4" aria-hidden="true" />
                          음성 인식 및 핵심 정리 실행
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {/* Summary Output Header */}
              <div className="pb-4 border-b border-black/[0.06] space-y-1.5">
                <div className="flex items-center gap-2 text-[12px] text-[#6E6E73]">
                  <span>{category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{subject.trim() || result.suggestedSubject}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{week}주차</span>
                </div>
                <h3 className="text-[22px] font-bold tracking-[-0.02em] text-[#1D1D1F]">
                  {result.suggestedTitle}
                </h3>
              </div>

              {/* Voice Transcript Output (when audio was transcribed) */}
              {transcript && (
                <section className="rounded-xl border border-black/[0.08] bg-[#FAFAFC] p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Mic className="w-4 h-4 text-[#0071E3]" aria-hidden="true" />
                      <h4 className="text-[14px] font-semibold text-[#1D1D1F]">
                        음성 인식 텍스트 (강의 녹취록)
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyTranscript}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] bg-white border border-black/[0.08] rounded-lg transition-colors"
                    >
                      {copiedTranscript ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />
                          복사됨
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          원문 복사
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-[13px] leading-[1.7] text-[#1D1D1F] whitespace-pre-line max-h-48 overflow-y-auto pr-1">
                    {transcript}
                  </p>
                  <label className="inline-flex items-center gap-2 text-[12px] text-[#6E6E73] pt-1">
                    <input
                      type="checkbox"
                      checked={includeTranscriptInNote}
                      onChange={(e) => setIncludeTranscriptInNote(e.target.checked)}
                      className="rounded border-black/20 accent-[#0071E3]"
                    />
                    강의 노트에 음성 인식 원문도 함께 저장
                  </label>
                </section>
              )}

              {/* 3-line summary */}
              <section className="bg-[#F5F5F7] rounded-xl p-5 space-y-2.5">
                <h4 className="text-[13px] font-semibold text-[#6E6E73]">AI 핵심 3줄 요약</h4>
                <ol className="space-y-2 text-[14px] leading-[1.6] text-[#1D1D1F]">
                  {result.summaryLines
                    .filter((l) => l.trim().length > 0)
                    .map((line, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="text-[12px] font-semibold text-[#0071E3] tabular-nums mt-0.5 shrink-0">
                          0{i + 1}.
                        </span>
                        <span>
                          <HighlightedText text={line} memorizeMode={false} />
                        </span>
                      </li>
                    ))}
                </ol>
              </section>

              {/* Key concepts */}
              {result.keyConcepts.length > 0 && (
                <section className="space-y-3">
                  <h4 className="text-[14px] font-semibold text-[#1D1D1F]">
                    추출된 핵심 개념 ({result.keyConcepts.length}개)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {result.keyConcepts.map((concept, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-white border border-black/[0.08] space-y-1"
                      >
                        <p className="text-[14px] font-semibold text-[#0051A8]">
                          {concept.term}
                        </p>
                        <p className="text-[13px] leading-[1.55] text-[#6E6E73]">
                          {concept.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Structured note body */}
              <section className="space-y-2">
                <h4 className="text-[14px] font-semibold text-[#1D1D1F]">구조화된 핵심 노트</h4>
                <div className="p-5 rounded-xl bg-[#FAFAFC] border border-black/[0.06] text-[14px] leading-[1.75] text-[#1D1D1F] whitespace-pre-line">
                  <HighlightedText text={result.structuredNote} memorizeMode={false} />
                </div>
              </section>

              <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06]">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 text-[13px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] bg-[#F5F5F7] hover:bg-[#EBEBF0] rounded-xl transition-colors"
                >
                  새로 요약하기
                </button>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-[13px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] rounded-xl"
                  >
                    닫기
                  </button>
                  <button
                    type="button"
                    disabled={savedSuccess}
                    onClick={handleSaveToNotes}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-[14px] font-medium text-white bg-[#1D1D1F] hover:bg-[#333336] disabled:bg-[#16A34A] rounded-xl transition-colors"
                  >
                    {savedSuccess ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        노트에 저장됨
                      </>
                    ) : (
                      <>
                        <BookMarked className="w-4 h-4" aria-hidden="true" />
                        내 강의 노트에 저장하기
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
