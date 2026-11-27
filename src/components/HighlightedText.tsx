import { Fragment, useState } from 'react';

interface HighlightedTextProps {
  text: string;
  memorizeMode: boolean;
  resetSignal?: number;
}

/**
 * Parses `[[keyword]]` or `**keyword**` tokens in lecture notes.
 * When `memorizeMode` is enabled, marked terms are blurred until clicked.
 */
export function HighlightedText({ text, memorizeMode, resetSignal = 0 }: HighlightedTextProps) {
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [lastResetSignal, setLastResetSignal] = useState(resetSignal);

  if (resetSignal !== lastResetSignal) {
    setLastResetSignal(resetSignal);
    setRevealedKeys({});
  }

  const toggleReveal = (key: string) => {
    if (!memorizeMode) return;
    setRevealedKeys((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Match [[...]] or **...**
  const parts = text.split(/(\[\[[^\]]+\]\]|\*\*[^*]+\*\*)/g);

  return (
    <Fragment>
      {parts.map((part, idx) => {
        const isBracketed = part.startsWith('[[') && part.endsWith(']]');
        const isBolded = part.startsWith('**') && part.endsWith('**');

        if (!isBracketed && !isBolded) {
          return <Fragment key={idx}>{part}</Fragment>;
        }

        const inner = part.slice(2, -2);
        const key = `${idx}-${inner}`;
        const isRevealed = Boolean(revealedKeys[key]);

        if (!memorizeMode) {
          return (
            <mark
              key={key}
              className="bg-[#0071E3]/[0.09] text-[#0051A8] font-medium px-1 py-0.5 rounded-[4px]"
            >
              {inner}
            </mark>
          );
        }

        return (
          <button
            key={key}
            type="button"
            onClick={() => toggleReveal(key)}
            title={isRevealed ? '클릭하여 다시 가리기' : '클릭하여 정답 단어 확인'}
            aria-label={isRevealed ? `${inner} (확인됨, 클릭 시 가리기)` : '가려진 핵심 키워드, 클릭하여 확인'}
            className={`inline-block align-baseline mx-0.5 px-1.5 py-0.5 rounded-[5px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
              isRevealed
                ? 'keyword-revealed bg-[#34C759]/15 text-[#146C2E] ring-1 ring-[#34C759]/30'
                : 'keyword-blur bg-[#1D1D1F]/10 text-[#1D1D1F] hover:bg-[#1D1D1F]/15'
            }`}
          >
            {inner}
          </button>
        );
      })}
    </Fragment>
  );
}
