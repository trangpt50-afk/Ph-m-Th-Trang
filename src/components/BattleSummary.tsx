import { useState } from 'react';
import { CheckCircle2, Home, Layers, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { BattleResult, RankGrade } from '../types/quiz';
import { soundEngine } from '../utils/sound';

interface BattleSummaryProps {
  result: BattleResult;
  onReplay: () => void;
  onOpenFlashcards: () => void;
  onBackHome: () => void;
}

const RANK_STYLES: Record<RankGrade, { color: string; title: string }> = {
  S: { color: 'text-amber-300 border-amber-400/50 bg-amber-500/15', title: 'Xuất sắc tuyệt đối' },
  A: { color: 'text-emerald-300 border-emerald-400/50 bg-emerald-500/15', title: 'Nắm vững kiến thức' },
  B: { color: 'text-sky-300 border-sky-400/50 bg-sky-500/15', title: 'Hoàn thành khá tốt' },
  C: { color: 'text-rose-300 border-rose-400/50 bg-rose-500/15', title: 'Cần ôn tập thêm' },
};

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

export function BattleSummary({
  result,
  onReplay,
  onOpenFlashcards,
  onBackHome,
}: BattleSummaryProps) {
  const [filterMode, setFilterMode] = useState<'all' | 'wrong'>('all');
  const rankMeta = RANK_STYLES[result.rank];

  const displayedRecords =
    filterMode === 'wrong'
      ? result.records.filter((r) => !r.isCorrect)
      : result.records;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      {/* Top Result Hero */}
      <section className="rounded-2xl border border-slate-800 bg-[#131C31] p-6 sm:p-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wide text-sky-400">
              {result.isMistakeMode ? 'Ôn tập Sổ tay câu sai' : 'Tổng kết Đấu trường'}{' '}
              <span aria-hidden="true">·</span> {result.deckTitle}
            </p>
            <h1 className="font-display text-3xl font-extrabold text-slate-50 sm:text-4xl">
              {result.victory
                ? `Chiến thắng ${result.bossName}!`
                : `Chưa hạ gục được ${result.bossName}`}
            </h1>
            <p className="text-sm text-slate-300">
              {rankMeta.title} — Bạn đạt {result.correctCount}/{result.totalQuestions} câu đúng và còn lại{' '}
              <span className="font-mono font-semibold tabular-nums text-sky-300">
                {result.playerHpRemaining} HP
              </span>
              .
            </p>
          </div>

          {/* Rank Badge */}
          <div
            className={`flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl border-2 ${rankMeta.color}`}
          >
            <span className="text-[11px] font-semibold opacity-80">Xếp hạng</span>
            <span className="font-display text-4xl font-extrabold leading-none">
              {result.rank}
            </span>
          </div>
        </div>

        {/* 4 Key Metrics */}
        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-800/80 pt-6 sm:grid-cols-4">
          <div className="space-y-1">
            <p className="text-xs text-slate-400">Độ chính xác</p>
            <p className="font-mono text-2xl font-bold tabular-nums text-emerald-400">
              {result.accuracyPercent}%
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-slate-400">Thời gian TB / câu</p>
            <p className="font-mono text-2xl font-bold tabular-nums text-slate-100">
              {result.avgTimeSeconds}s
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-slate-400">Tổng điểm</p>
            <p className="font-mono text-2xl font-bold tabular-nums text-sky-300">
              {result.totalScore}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-slate-400">Combo cao nhất</p>
            <p className="font-mono text-2xl font-bold tabular-nums text-amber-300">
              {result.maxCombo} chuỗi
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onReplay();
            }}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-sky-400/50 border-b-[4px] border-b-sky-700 bg-sky-500 px-5 py-3 text-sm font-bold text-slate-950 transition-all hover:bg-sky-400 active:translate-y-[2px] active:border-b-2"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Đấu lại trận này</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenFlashcards();
            }}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-700 border-b-[4px] border-b-slate-950 bg-[#1B2742] px-5 py-3 text-sm font-bold text-slate-100 transition-all hover:bg-[#233254] active:translate-y-[2px] active:border-b-2"
          >
            <Layers className="h-4 w-4 text-sky-400" />
            <span>Ôn lại bằng Flashcard</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBackHome();
            }}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-700 border-b-[4px] border-b-slate-950 bg-[#131C31] px-5 py-3 text-sm font-semibold text-slate-300 transition-all hover:bg-[#1B2742] active:translate-y-[2px] active:border-b-2"
          >
            <Home className="h-4 w-4" />
            <span>Về trang chủ</span>
          </button>
        </div>
      </section>

      {/* Question Review List */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-400" />
            <h2 className="font-display text-xl font-bold text-slate-50">
              Xem lại chi tiết các câu đã làm
            </h2>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#131C31] p-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setFilterMode('all');
              }}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                filterMode === 'all'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Tất cả ({result.records.length})
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setFilterMode('wrong');
              }}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                filterMode === 'wrong'
                  ? 'bg-rose-500 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Câu sai ({result.records.filter((r) => !r.isCorrect).length})
            </button>
          </div>
        </div>

        {displayedRecords.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-[#131C31] p-8 text-center text-sm text-slate-400">
            Không có câu nào bị sai trong trận đấu này. Làm tốt lắm!
          </div>
        ) : (
          <div className="space-y-3">
            {displayedRecords.map((rec, idx) => {
              const correctOptText = rec.question.options[rec.question.correctIndex];
              const selectedOptText =
                rec.selectedIndex !== null ? rec.question.options[rec.selectedIndex] : null;

              return (
                <article
                  key={`${rec.question.id}-${idx}`}
                  className="rounded-2xl border border-slate-800 bg-[#131C31] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 font-semibold">
                      {rec.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          <span className="text-emerald-400">Trả lời đúng</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-rose-400" />
                          <span className="text-rose-400">
                            {rec.timedOut ? 'Hết thời gian' : 'Trả lời sai'}
                          </span>
                        </>
                      )}
                    </div>

                    <span className="font-mono tabular-nums text-slate-400">
                      {rec.timeSpentSeconds}s · +{rec.pointsEarned} điểm
                    </span>
                  </div>

                  <h3 className="font-display text-base font-bold text-slate-100">
                    {rec.question.question}
                  </h3>

                  <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                    {!rec.isCorrect && (
                      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-rose-200">
                        <span className="text-xs font-semibold text-rose-300">Bạn chọn: </span>
                        {selectedOptText && rec.selectedIndex !== null
                          ? `${OPTION_LABELS[rec.selectedIndex]}. ${selectedOptText}`
                          : 'Chưa chọn đáp án'}
                      </div>
                    )}

                    <div
                      className={`rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-emerald-200 ${
                        rec.isCorrect ? 'sm:col-span-2' : ''
                      }`}
                    >
                      <span className="text-xs font-semibold text-emerald-300">Đáp án đúng: </span>
                      {OPTION_LABELS[rec.question.correctIndex]}. {correctOptText}
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-300">
                    <span className="font-semibold text-slate-100">Giải thích: </span>
                    {rec.question.explanation}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
