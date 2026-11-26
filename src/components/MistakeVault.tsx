import { CheckCheck, Layers, Swords, Trash2 } from 'lucide-react';
import { MistakeEntry } from '../types/quiz';
import { soundEngine } from '../utils/sound';

interface MistakeVaultProps {
  mistakes: MistakeEntry[];
  onStartMistakeBattle: () => void;
  onStartMistakeFlashcards: () => void;
  onRemoveMistake: (questionId: string) => void;
  onClearAll: () => void;
  onBackHome: () => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

export function MistakeVault({
  mistakes,
  onStartMistakeBattle,
  onStartMistakeFlashcards,
  onRemoveMistake,
  onClearAll,
  onBackHome,
}: MistakeVaultProps) {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10 space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-[#131C31] p-6 sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-rose-400">
            Sổ tay câu sai <span aria-hidden="true">·</span>{' '}
            <span className="font-mono tabular-nums">{mistakes.length}</span> câu đang lưu
          </p>
          <h1 className="font-display text-2xl font-extrabold text-slate-50 sm:text-3xl">
            Ôn tập lại các câu từng làm sai
          </h1>
          <p className="text-sm text-slate-400">
            Khi bạn trả lời đúng một câu trong chế độ Đánh Boss ôn câu sai, câu đó sẽ tự động được gỡ khỏi sổ tay.
          </p>
        </div>

        {mistakes.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onStartMistakeBattle();
              }}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-rose-400/40 border-b-[4px] border-b-rose-800 bg-rose-500 px-4 py-2.5 text-sm font-bold text-white transition-all hover:bg-rose-400 active:translate-y-[2px] active:border-b-2"
            >
              <Swords className="h-4 w-4" />
              <span>Đánh Boss câu sai</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onStartMistakeFlashcards();
              }}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-700 border-b-[4px] border-b-slate-950 bg-[#1B2742] px-4 py-2.5 text-sm font-bold text-slate-100 transition-all hover:bg-[#233254] active:translate-y-[2px] active:border-b-2"
            >
              <Layers className="h-4 w-4 text-sky-400" />
              <span>Flashcard câu sai</span>
            </button>
          </div>
        )}
      </div>

      {mistakes.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#131C31] p-10 text-center space-y-4">
          <p className="font-display text-xl font-bold text-slate-100">
            Sổ tay câu sai đang trống
          </p>
          <p className="mx-auto max-w-md text-sm text-slate-400">
            Bạn chưa có câu hỏi nào bị làm sai. Hãy vào Đấu trường Đánh Boss để kiểm tra kiến thức ngay!
          </p>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBackHome();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-sky-400/50 border-b-[4px] border-b-sky-700 bg-sky-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-sky-400 active:translate-y-[2px]"
          >
            Quay lại Đấu trường
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClearAll();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Xóa toàn bộ sổ tay</span>
            </button>
          </div>

          {mistakes.map((entry) => {
            const q = entry.question;
            return (
              <article
                key={entry.id}
                className="rounded-2xl border border-slate-800 bg-[#131C31] p-5 sm:p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>
                    {entry.deckTitle} <span aria-hidden="true">·</span> Sai{' '}
                    <span className="font-mono font-semibold tabular-nums text-rose-400">
                      {entry.wrongCount}
                    </span>{' '}
                    lần
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onRemoveMistake(q.id);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-emerald-400 transition-colors hover:bg-emerald-500/15"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>Đã nắm vững</span>
                  </button>
                </div>

                <h2 className="font-display text-base font-bold text-slate-50 sm:text-lg">
                  {q.question}
                </h2>

                <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-rose-200">
                    <span className="text-xs font-semibold text-rose-300">Lần gần nhất chọn: </span>
                    {entry.selectedIndex !== null && q.options[entry.selectedIndex]
                      ? `${OPTION_LABELS[entry.selectedIndex]}. ${q.options[entry.selectedIndex]}`
                      : 'Hết thời gian'}
                  </div>

                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-emerald-200">
                    <span className="text-xs font-semibold text-emerald-300">Đáp án đúng: </span>
                    {OPTION_LABELS[q.correctIndex]}. {q.options[q.correctIndex]}
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-slate-300">
                  <span className="font-semibold text-slate-100">Giải thích: </span>
                  {q.explanation}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
