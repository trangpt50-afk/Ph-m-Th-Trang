import { BookOpen, Layers, PlusCircle, RotateCcw, Swords, Trash2 } from 'lucide-react';
import { MistakeEntry, QuestionDeck } from '../types/quiz';
import { soundEngine } from '../utils/sound';
import { ArenaAvatar } from './ArenaAvatar';

interface HomeHubProps {
  decks: QuestionDeck[];
  activeDeckId: string;
  mistakes: MistakeEntry[];
  onSelectDeck: (deckId: string) => void;
  onDeleteDeck: (deckId: string) => void;
  onStartBattle: (deck: QuestionDeck) => void;
  onStartFlashcards: (deck: QuestionDeck) => void;
  onStartMistakeBattle: () => void;
  onOpenMistakes: () => void;
  onOpenImport: () => void;
}

export function HomeHub({
  decks,
  activeDeckId,
  mistakes,
  onSelectDeck,
  onDeleteDeck,
  onStartBattle,
  onStartFlashcards,
  onStartMistakeBattle,
  onOpenMistakes,
  onOpenImport,
}: HomeHubProps) {
  const activeDeck = decks.find((d) => d.id === activeDeckId) ?? decks[0];

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-10">
      {/* Hero Arena Stage */}
      <section className="rounded-2xl border border-slate-800 bg-[#131C31] p-6 sm:p-8">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Left: Subject Briefing & Primary CTAs */}
          <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wide text-sky-400">
                {activeDeck.subject} <span aria-hidden="true">·</span>{' '}
                <span className="tabular-nums">{activeDeck.questions.length}</span> câu hỏi{' '}
                <span aria-hidden="true">·</span> Boss: {activeDeck.bossName}
              </p>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-50 sm:text-4xl">
                {activeDeck.title}
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {activeDeck.description}
              </p>
            </div>

            {/* Rules Summary Line (clean unboxed text) */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-800/80 pt-4 text-xs text-slate-400">
              <span>100 HP mỗi bên</span>
              <span aria-hidden="true">·</span>
              <span>25 giây / câu</span>
              <span aria-hidden="true">·</span>
              <span>Combo tối đa x3 điểm</span>
              <span aria-hidden="true">·</span>
              <span>3 quyền trợ giúp / trận</span>
            </div>

            {/* Primary & Secondary 3D Tactile Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onStartBattle(activeDeck);
                }}
                className="inline-flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0 rounded-xl border border-sky-400/50 border-b-[4px] border-b-sky-700 bg-sky-500 px-6 py-3.5 text-sm font-bold text-slate-950 transition-all hover:bg-sky-400 active:translate-y-[2px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <Swords className="h-4 w-4" />
                <span>Vào trận Đánh Boss</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onStartFlashcards(activeDeck);
                }}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-slate-700 border-b-[4px] border-b-slate-950 bg-[#1B2742] px-5 py-3.5 text-sm font-bold text-slate-100 transition-all hover:bg-[#233254] active:translate-y-[2px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <Layers className="h-4 w-4 text-sky-400" />
                <span>Học Flashcard</span>
              </button>
            </div>
          </div>

          {/* Right: Arena Matchup Preview */}
          <div className="flex flex-col justify-between rounded-xl bg-[#0D1526] p-5 sm:p-6 lg:col-span-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Đấu trường chuẩn bị</span>
              <span className="font-mono tabular-nums text-slate-300">100 HP vs 100 HP</span>
            </div>

            <div className="my-6 flex items-center justify-between gap-4">
              <div className="flex flex-col items-center gap-2 text-center">
                <ArenaAvatar role="player" alt="Nhân vật sinh viên" sizeClass="w-20 h-20 sm:w-24 sm:h-24" />
                <div>
                  <p className="text-sm font-bold text-slate-100">Bạn</p>
                  <p className="font-mono text-xs tabular-nums text-sky-400">100 HP</p>
                </div>
              </div>

              <div className="flex flex-col items-center">
                <span className="font-display text-lg font-extrabold tracking-wider text-amber-400">
                  VS
                </span>
                <span className="mt-1 text-xs text-slate-500">Đánh Boss</span>
              </div>

              <div className="flex flex-col items-center gap-2 text-center">
                <ArenaAvatar role="boss" alt={activeDeck.bossName} sizeClass="w-20 h-20 sm:w-24 sm:h-24" />
                <div>
                  <p className="max-w-[130px] truncate text-sm font-bold text-slate-100">
                    {activeDeck.bossName}
                  </p>
                  <p className="font-mono text-xs tabular-nums text-amber-400">100 HP</p>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800/80 pt-3 text-center text-xs text-slate-400">
              Mỗi câu đúng gây{' '}
              <span className="font-mono font-semibold tabular-nums text-emerald-400">
                ~{Math.round(100 / Math.max(1, activeDeck.questions.length))}
              </span>{' '}
              sát thương lên Boss
            </div>
          </div>
        </div>
      </section>

      {/* Mistake Vault Quick Launch Strip */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-[#131C31] p-6 sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-medium text-rose-400">
            <span>Sổ tay câu sai</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {mistakes.length} câu cần ôn lại
            </span>
          </div>
          <h2 className="font-display text-xl font-bold text-slate-50">
            Lấp lỗ hổng kiến thức trước giờ thi
          </h2>
          <p className="text-sm text-slate-400">
            Mọi câu trả lời sai trong lúc đấu Boss được lưu tự động để bạn luyện tập lại bất kỳ lúc nào.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            disabled={mistakes.length === 0}
            onClick={() => {
              soundEngine.playClick();
              onStartMistakeBattle();
            }}
            className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-b-[4px] px-5 py-3 text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 ${
              mistakes.length > 0
                ? 'border-rose-400/40 border-b-rose-800 bg-rose-500 text-white hover:bg-rose-400 active:translate-y-[2px] active:border-b-2'
                : 'cursor-not-allowed border-slate-800 border-b-slate-950 bg-slate-800/60 text-slate-500'
            }`}
          >
            <RotateCcw className="h-4 w-4" />
            <span>Ôn tập lại các câu từng làm sai</span>
          </button>

          {mistakes.length > 0 && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenMistakes();
              }}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-slate-700 border-b-[4px] border-b-slate-950 bg-[#1B2742] px-4 py-3 text-sm font-semibold text-slate-200 transition-all hover:bg-[#233254] active:translate-y-[2px] active:border-b-2"
            >
              <BookOpen className="h-4 w-4 text-slate-300" />
              <span>Xem danh sách</span>
            </button>
          )}
        </div>
      </section>

      {/* Deck Library */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-50">
              Bộ đề ôn tập hiện có
            </h2>
            <p className="text-sm text-slate-400">
              Chọn bộ đề có sẵn hoặc dán văn bản / nhập file JSON để tạo đấu trường môn học của riêng bạn.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenImport();
            }}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-emerald-400/40 border-b-[4px] border-b-emerald-800 bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition-all hover:bg-emerald-400 active:translate-y-[2px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Tạo đề mới</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {decks.map((deck) => {
            const isSelected = deck.id === activeDeck.id;
            return (
              <div
                key={deck.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                  isSelected
                    ? 'border-sky-400/70 bg-[#16223B]'
                    : 'border-slate-800 bg-[#131C31] hover:border-slate-700'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="truncate">
                      {deck.subject} <span aria-hidden="true">·</span>{' '}
                      <span className="tabular-nums">{deck.questions.length}</span> câu
                    </span>
                    {!deck.isBuiltIn && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onDeleteDeck(deck.id);
                        }}
                        aria-label={`Xóa bộ đề ${deck.title}`}
                        className="rounded-md p-1 text-slate-500 transition-colors hover:bg-rose-500/15 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <h3 className="font-display text-lg font-bold text-slate-50 leading-snug">
                    {deck.title}
                  </h3>

                  <p className="line-clamp-2 text-sm text-slate-400">
                    {deck.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-2 pt-3 border-t border-slate-800/70">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onSelectDeck(deck.id);
                    }}
                    className={`flex-1 whitespace-nowrap rounded-xl border border-b-[3px] px-3 py-2 text-xs font-bold transition-all active:translate-y-[1px] active:border-b-2 ${
                      isSelected
                        ? 'border-sky-400/50 border-b-sky-700 bg-sky-500/20 text-sky-300'
                        : 'border-slate-700 border-b-slate-950 bg-[#1B2742] text-slate-200 hover:bg-[#233254]'
                    }`}
                  >
                    {isSelected ? 'Đang chọn' : 'Chọn bộ đề'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onSelectDeck(deck.id);
                      onStartBattle(deck);
                    }}
                    className="whitespace-nowrap shrink-0 rounded-xl border border-emerald-400/40 border-b-[3px] border-b-emerald-800 bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition-all hover:bg-emerald-400 active:translate-y-[1px] active:border-b-2"
                  >
                    Đánh ngay
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
