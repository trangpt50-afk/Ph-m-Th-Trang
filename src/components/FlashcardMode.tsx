import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  RotateCw,
  Shuffle,
  Swords,
} from 'lucide-react';
import { Question, QuestionDeck } from '../types/quiz';
import { soundEngine } from '../utils/sound';

interface FlashcardModeProps {
  deck: QuestionDeck;
  onStartBattle: (deck: QuestionDeck) => void;
  onBackHome: () => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

export function FlashcardMode({ deck, onStartBattle, onBackHome }: FlashcardModeProps) {
  const [cards, setCards] = useState<Question[]>(deck.questions);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showOptionsOnFront, setShowOptionsOnFront] = useState(true);
  const [knownIds, setKnownIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setCards(deck.questions);
    setIndex(0);
    setFlipped(false);
  }, [deck]);

  const currentCard = cards[index];

  const handleFlip = useCallback(() => {
    soundEngine.playFlip();
    setFlipped((prev) => !prev);
  }, []);

  const handlePrev = useCallback(() => {
    soundEngine.playClick();
    setFlipped(false);
    setIndex((prev) => (prev > 0 ? prev - 1 : cards.length - 1));
  }, [cards.length]);

  const handleNext = useCallback(() => {
    soundEngine.playClick();
    setFlipped(false);
    setIndex((prev) => (prev < cards.length - 1 ? prev + 1 : 0));
  }, [cards.length]);

  const handleShuffle = () => {
    soundEngine.playClick();
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setIndex(0);
    setFlipped(false);
  };

  const toggleKnown = (id: string) => {
    soundEngine.playClick();
    setKnownIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleFlip();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleFlip, handleNext, handlePrev]);

  if (!currentCard) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12 text-center space-y-4">
        <p className="text-slate-300">Bộ đề này chưa có thẻ ghi nhớ nào.</p>
        <button
          type="button"
          onClick={onBackHome}
          className="rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-bold text-slate-950"
        >
          Quay về trang chủ
        </button>
      </main>
    );
  }

  const masteredCount = Object.values(knownIds).filter(Boolean).length;
  const isMastered = Boolean(knownIds[currentCard.id]);
  const progressPercent = Math.round(((index + 1) / cards.length) * 100);

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sky-400">
            Chế độ Thẻ ghi nhớ <span aria-hidden="true">·</span> {deck.subject}
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-50">{deck.title}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowOptionsOnFront((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-700 border-b-[3px] border-b-slate-950 bg-[#131C31] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-[#1B2742] active:translate-y-[1px]"
          >
            <Eye className="h-3.5 w-3.5 text-sky-400" />
            <span>{showOptionsOnFront ? 'Ẩn gợi ý A-D' : 'Hiện lựa chọn A-D'}</span>
          </button>

          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-700 border-b-[3px] border-b-slate-950 bg-[#131C31] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-[#1B2742] active:translate-y-[1px]"
          >
            <Shuffle className="h-3.5 w-3.5 text-amber-400" />
            <span>Xáo trộn thẻ</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onStartBattle(deck);
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-sky-400/50 border-b-[3px] border-b-sky-700 bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400 active:translate-y-[1px]"
          >
            <Swords className="h-3.5 w-3.5" />
            <span>Vào Đánh Boss</span>
          </button>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-mono tabular-nums">
            Thẻ {index + 1} / {cards.length}
          </span>
          <span className="font-mono tabular-nums text-emerald-400">
            Đã đánh dấu thuộc: {masteredCount} / {cards.length}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#131C31]">
          <div
            className="h-full rounded-full bg-sky-400 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* 3D Flip Card */}
      <div className="perspective-1200">
        <div
          role="button"
          tabIndex={0}
          onClick={handleFlip}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleFlip();
            }
          }}
          aria-label="Lật thẻ ghi nhớ"
          className={`preserve-3d relative min-h-[340px] w-full cursor-pointer transition-transform duration-500 ease-out sm:min-h-[380px] ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Front Face */}
          <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border border-slate-700/90 bg-[#131C31] p-6 sm:p-8">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Mặt trước · Câu hỏi</span>
              <span>Nhấn thẻ hoặc phím Space để lật</span>
            </div>

            <div className="my-auto space-y-5 py-4">
              <h2 className="font-display text-xl font-bold leading-snug text-slate-50 sm:text-2xl">
                {currentCard.question}
              </h2>

              {showOptionsOnFront && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {currentCard.options.map((opt, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-800 bg-[#0D1526] px-3.5 py-2.5 text-xs text-slate-300 sm:text-sm"
                    >
                      <span className="font-mono font-bold text-sky-400">
                        {OPTION_LABELS[idx]}.{' '}
                      </span>
                      {opt}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-center gap-2 text-xs font-semibold text-sky-400">
              <RotateCw className="h-3.5 w-3.5" />
              <span>Chạm để xem đáp án & giải thích</span>
            </div>
          </div>

          {/* Back Face */}
          <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-2xl border border-emerald-500/40 bg-[#112233] p-6 sm:p-8">
            <div className="flex items-center justify-between text-xs text-emerald-300">
              <span>Mặt sau · Đáp án chuẩn</span>
              <span>Nhấn để lật lại</span>
            </div>

            <div className="my-auto space-y-4 py-4">
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/15 p-4">
                <p className="text-xs font-semibold text-emerald-300">Đáp án đúng</p>
                <p className="mt-1 font-display text-lg font-bold text-slate-50 sm:text-xl">
                  {OPTION_LABELS[currentCard.correctIndex]}.{' '}
                  {currentCard.options[currentCard.correctIndex]}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-400">Giải thích chi tiết</p>
                <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
                  {currentCard.explanation}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-400">
              <RotateCw className="h-3.5 w-3.5" />
              <span>Dùng phím mũi tên trái / phải để chuyển thẻ</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation & Self-Mark Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handlePrev}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-700 border-b-[4px] border-b-slate-950 bg-[#131C31] px-4 py-2.5 text-sm font-bold text-slate-200 hover:bg-[#1B2742] active:translate-y-[2px] active:border-b-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Thẻ trước</span>
        </button>

        <button
          type="button"
          onClick={() => toggleKnown(currentCard.id)}
          className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-b-[4px] px-5 py-2.5 text-sm font-bold transition-all active:translate-y-[2px] active:border-b-2 ${
            isMastered
              ? 'border-emerald-400/50 border-b-emerald-800 bg-emerald-500 text-slate-950'
              : 'border-slate-700 border-b-slate-950 bg-[#1B2742] text-slate-200 hover:bg-[#233254]'
          }`}
        >
          <Check className="h-4 w-4" />
          <span>{isMastered ? 'Đã thuộc thẻ này' : 'Đánh dấu đã thuộc'}</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-700 border-b-[4px] border-b-slate-950 bg-[#131C31] px-4 py-2.5 text-sm font-bold text-slate-200 hover:bg-[#1B2742] active:translate-y-[2px] active:border-b-2"
        >
          <span>Thẻ tiếp</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </main>
  );
}
