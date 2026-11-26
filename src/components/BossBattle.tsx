import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  Lightbulb,
  LogOut,
  Snowflake,
  Split,
  XCircle,
} from 'lucide-react';
import {
  AnswerRecord,
  BattleResult,
  LifelineState,
  Question,
  QuestionDeck,
  RankGrade,
} from '../types/quiz';
import { triggerFireworks } from '../utils/confetti';
import { soundEngine } from '../utils/sound';
import { ArenaAvatar } from './ArenaAvatar';

interface BossBattleProps {
  deck: QuestionDeck;
  isMistakeMode?: boolean;
  onRecordMistake: (question: Question, selectedIndex: number | null, deck: QuestionDeck) => void;
  onMasterMistake?: (questionId: string) => void;
  onFinishBattle: (result: BattleResult) => void;
  onExit: () => void;
}

const QUESTION_DURATION = 25;
const FREEZE_DURATION = 10;
const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

function getComboMultiplier(streak: number): number {
  if (streak >= 4) return 3;
  if (streak === 3) return 2;
  if (streak === 2) return 1.5;
  return 1;
}

function getHpStateLabel(hp: number): { label: string; colorClass: string } {
  if (hp <= 0) return { label: 'GỤC NGÃ', colorClass: 'text-rose-400' };
  if (hp <= 30) return { label: 'NGUY KỊCH', colorClass: 'text-rose-400' };
  if (hp <= 60) return { label: 'CẢNH BÁO', colorClass: 'text-amber-400' };
  return { label: 'ỔN ĐỊNH', colorClass: 'text-emerald-400' };
}

function computeRank(accuracy: number, victory: boolean): RankGrade {
  if (victory && accuracy >= 90) return 'S';
  if (victory && accuracy >= 75) return 'A';
  if (accuracy >= 55) return 'B';
  return 'C';
}

export function BossBattle({
  deck,
  isMistakeMode = false,
  onRecordMistake,
  onMasterMistake,
  onFinishBattle,
  onExit,
}: BossBattleProps) {
  const questions = deck.questions;
  const totalQuestions = questions.length;
  const damageToBossPerHit = 100 / Math.max(1, totalQuestions);
  const damageToPlayerPerMiss = Math.max(
    15,
    Math.min(25, Math.round(100 / Math.max(4, Math.min(totalQuestions, 6))))
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [playerHp, setPlayerHp] = useState(100);
  const [bossHp, setBossHp] = useState(100);
  const [timeLeft, setTimeLeft] = useState(QUESTION_DURATION);
  const [freezeRemaining, setFreezeRemaining] = useState(0);

  const [streak, setStreak] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [records, setRecords] = useState<AnswerRecord[]>([]);

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answeredState, setAnsweredState] = useState<'pending' | 'correct' | 'wrong' | 'timeout'>('pending');

  const [lifelines, setLifelines] = useState<LifelineState>({
    fiftyFifty: false,
    freeze: false,
    hint: false,
  });
  const [hiddenOptions, setHiddenOptions] = useState<number[]>([]);
  const [showHintText, setShowHintText] = useState(false);

  const [shaking, setShaking] = useState(false);
  const [playerHurtAnim, setPlayerHurtAnim] = useState(false);
  const [bossHurtAnim, setBossHurtAnim] = useState(false);
  const [floatingDamage, setFloatingDamage] = useState<{
    target: 'player' | 'boss';
    amount: number;
    key: number;
  } | null>(null);

  const questionStartTimeRef = useRef<number>(Date.now());
  const currentQuestion = questions[currentIndex];
  const isAnswered = answeredState !== 'pending';

  const triggerShake = useCallback(() => {
    setShaking(false);
    requestAnimationFrame(() => setShaking(true));
  }, []);

  const finalizeBattle = useCallback(
    (finalRecords: AnswerRecord[], finalPlayerHp: number, finalBossHp: number, finalScore: number, finalMaxCombo: number) => {
      const correctCount = finalRecords.filter((r) => r.isCorrect).length;
      const accuracyPercent =
        finalRecords.length > 0 ? Math.round((correctCount / finalRecords.length) * 100) : 0;
      const totalSpent = finalRecords.reduce((acc, r) => acc + r.timeSpentSeconds, 0);
      const avgTimeSeconds =
        finalRecords.length > 0 ? Number((totalSpent / finalRecords.length).toFixed(1)) : 0;
      const victory = finalPlayerHp > 0 && (finalBossHp <= 0.5 || correctCount >= Math.ceil(totalQuestions / 2));

      if (victory) {
        soundEngine.playVictory();
        triggerFireworks('victory');
      } else {
        soundEngine.playDefeat();
      }

      onFinishBattle({
        deckTitle: deck.title,
        bossName: deck.bossName,
        isMistakeMode,
        victory,
        playerHpRemaining: Math.max(0, Math.round(finalPlayerHp)),
        bossHpRemaining: Math.max(0, Math.round(finalBossHp)),
        totalScore: finalScore,
        maxCombo: finalMaxCombo,
        correctCount,
        totalQuestions,
        accuracyPercent,
        avgTimeSeconds,
        rank: computeRank(accuracyPercent, victory),
        records: finalRecords,
      });
    },
    [deck.bossName, deck.title, isMistakeMode, onFinishBattle, totalQuestions]
  );

  const submitAnswer = useCallback(
    (optionIndex: number | null, timedOut = false) => {
      if (isAnswered || !currentQuestion) return;

      const spent = timedOut
        ? QUESTION_DURATION
        : Math.min(QUESTION_DURATION, Math.max(1, Math.round((Date.now() - questionStartTimeRef.current) / 1000)));

      const isCorrect = !timedOut && optionIndex === currentQuestion.correctIndex;
      setSelectedOption(optionIndex);
      setAnsweredState(timedOut ? 'timeout' : isCorrect ? 'correct' : 'wrong');

      if (isCorrect) {
        const nextStreak = streak + 1;
        const multiplier = getComboMultiplier(nextStreak);
        const speedBonus = Math.max(0, timeLeft * 4);
        const earned = Math.round((100 + speedBonus) * multiplier);
        const nextScore = score + earned;
        const nextMaxCombo = Math.max(maxCombo, nextStreak);
        const nextBossHp =
          currentIndex === totalQuestions - 1 && bossHp - damageToBossPerHit < 1.5
            ? 0
            : Math.max(0, bossHp - damageToBossPerHit);

        setStreak(nextStreak);
        setMaxCombo(nextMaxCombo);
        setScore(nextScore);
        setBossHp(nextBossHp);
        setBossHurtAnim(true);
        setFloatingDamage({
          target: 'boss',
          amount: Math.round(damageToBossPerHit),
          key: Date.now(),
        });

        if (nextStreak >= 2) {
          soundEngine.playCombo(nextStreak);
          triggerShake();
          triggerFireworks('combo');
        } else {
          soundEngine.playCorrect();
        }

        if (isMistakeMode && onMasterMistake) {
          onMasterMistake(currentQuestion.id);
        }

        const newRecord: AnswerRecord = {
          question: currentQuestion,
          selectedIndex: optionIndex,
          isCorrect: true,
          timedOut: false,
          timeSpentSeconds: spent,
          pointsEarned: earned,
          comboAtAnswer: multiplier,
        };
        setRecords((prev) => [...prev, newRecord]);

        setTimeout(() => setBossHurtAnim(false), 380);
      } else {
        const nextPlayerHp = Math.max(0, playerHp - damageToPlayerPerMiss);
        setStreak(0);
        setPlayerHp(nextPlayerHp);
        setPlayerHurtAnim(true);
        setFloatingDamage({
          target: 'player',
          amount: damageToPlayerPerMiss,
          key: Date.now(),
        });
        soundEngine.playWrong();
        triggerShake();
        onRecordMistake(currentQuestion, optionIndex, deck);

        const newRecord: AnswerRecord = {
          question: currentQuestion,
          selectedIndex: optionIndex,
          isCorrect: false,
          timedOut,
          timeSpentSeconds: spent,
          pointsEarned: 0,
          comboAtAnswer: 1,
        };
        setRecords((prev) => [...prev, newRecord]);

        setTimeout(() => setPlayerHurtAnim(false), 380);
      }
    },
    [
      bossHp,
      currentIndex,
      currentQuestion,
      damageToBossPerHit,
      damageToPlayerPerMiss,
      deck,
      isAnswered,
      isMistakeMode,
      maxCombo,
      onMasterMistake,
      onRecordMistake,
      playerHp,
      score,
      streak,
      timeLeft,
      totalQuestions,
      triggerShake,
    ]
  );

  // Main 1-second timer tick
  useEffect(() => {
    if (isAnswered) return;

    const timerId = window.setInterval(() => {
      if (freezeRemaining > 0) {
        setFreezeRemaining((prev) => Math.max(0, prev - 1));
        return;
      }

      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerId);
          submitAnswer(null, true);
          return 0;
        }
        if (prev <= 6) {
          soundEngine.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [freezeRemaining, isAnswered, submitAnswer]);

  const handleNextQuestion = useCallback(() => {
    soundEngine.playClick();
    if (playerHp <= 0 || bossHp <= 0 || currentIndex >= totalQuestions - 1) {
      finalizeBattle(records, playerHp, bossHp, score, maxCombo);
      return;
    }

    setCurrentIndex((prev) => prev + 1);
    setSelectedOption(null);
    setAnsweredState('pending');
    setTimeLeft(QUESTION_DURATION);
    setFreezeRemaining(0);
    setHiddenOptions([]);
    setShowHintText(false);
    questionStartTimeRef.current = Date.now();
  }, [bossHp, currentIndex, finalizeBattle, maxCombo, playerHp, records, score, totalQuestions]);

  // Keyboard shortcuts (1-4 / A-D to answer, Enter/Space to advance)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!isAnswered) {
        const keyMap: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          a: 0,
          b: 1,
          c: 2,
          d: 3,
        };
        const idx = keyMap[e.key.toLowerCase()];
        if (idx !== undefined && !hiddenOptions.includes(idx)) {
          e.preventDefault();
          submitAnswer(idx, false);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNextQuestion();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNextQuestion, hiddenOptions, isAnswered, submitAnswer]);

  const handleUseFiftyFifty = () => {
    if (lifelines.fiftyFifty || isAnswered || !currentQuestion) return;
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== currentQuestion.correctIndex);
    const shuffled = [...wrongIndices].sort(() => Math.random() - 0.5);
    setHiddenOptions(shuffled.slice(0, 2));
    setLifelines((prev) => ({ ...prev, fiftyFifty: true }));
    soundEngine.playFiftyFifty();
  };

  const handleUseFreeze = () => {
    if (lifelines.freeze || isAnswered) return;
    setFreezeRemaining(FREEZE_DURATION);
    setLifelines((prev) => ({ ...prev, freeze: true }));
    soundEngine.playFreeze();
  };

  const handleUseHint = () => {
    if (lifelines.hint || isAnswered) return;
    setShowHintText(true);
    setLifelines((prev) => ({ ...prev, hint: true }));
    soundEngine.playHint();
  };

  const derivedHint = useMemo(() => {
    if (!currentQuestion) return '';
    if (currentQuestion.hint) return currentQuestion.hint;
    const correctOpt = currentQuestion.options[currentQuestion.correctIndex];
    const words = correctOpt.split(' ').slice(0, 3).join(' ');
    return `Chú ý đến phương án có nhắc tới "${words}..." và đối chiếu với định nghĩa cốt lõi.`;
  }, [currentQuestion]);

  if (!currentQuestion) {
    return null;
  }

  const playerState = getHpStateLabel(playerHp);
  const bossState = getHpStateLabel(bossHp);
  const currentMultiplier = getComboMultiplier(streak);
  const isFinalStep = playerHp <= 0 || bossHp <= 0 || currentIndex >= totalQuestions - 1;

  return (
    <main
      className={`mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8 space-y-6 ${
        shaking ? 'animate-arena-shake' : ''
      }`}
    >
      {/* Top Match Meta + Quit */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-sm">
          <span className="font-display font-bold text-slate-100">{deck.title}</span>
          <span className="text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="font-mono text-xs tabular-nums text-slate-400">
            Câu {currentIndex + 1} / {totalQuestions}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onExit();
          }}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Thoát trận</span>
        </button>
      </div>

      {/* Boss Battle Dual HUD */}
      <section className="rounded-2xl border border-slate-800 bg-[#131C31] p-4 sm:p-6">
        <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-11">
          {/* Player Side */}
          <div className="relative flex items-center gap-4 md:col-span-5">
            <ArenaAvatar
              role="player"
              alt="Nhân vật sinh viên"
              sizeClass="w-14 h-14 sm:w-16 sm:h-16"
              hurt={playerHurtAnim}
            />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-bold text-slate-100">Bạn</span>
                <span className={`font-mono text-xs font-semibold tabular-nums ${playerState.colorClass}`}>
                  {Math.round(playerHp)}/100 HP · {playerState.label}
                </span>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full bg-[#090F1D] p-0.5">
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${
                    playerHp > 60
                      ? 'bg-sky-400'
                      : playerHp > 30
                      ? 'bg-amber-400'
                      : 'bg-rose-500'
                  }`}
                  style={{ width: `${Math.max(0, Math.min(100, playerHp))}%` }}
                />
              </div>
            </div>

            {floatingDamage?.target === 'player' && (
              <span
                key={floatingDamage.key}
                className="animate-float-damage pointer-events-none absolute -top-3 left-14 font-mono text-sm font-extrabold text-rose-400"
              >
                -{floatingDamage.amount} HP
              </span>
            )}
          </div>

          {/* Center Score & Timer */}
          <div className="flex items-center justify-around gap-3 border-y border-slate-800/80 py-3 md:col-span-1 md:flex-col md:border-y-0 md:py-0">
            <div
              className={`flex items-center gap-1.5 font-mono text-lg font-bold tabular-nums ${
                freezeRemaining > 0
                  ? 'text-cyan-300'
                  : timeLeft <= 5
                  ? 'text-rose-400'
                  : 'text-slate-100'
              }`}
            >
              {freezeRemaining > 0 ? (
                <Snowflake className="h-4 w-4 text-cyan-300" />
              ) : (
                <Clock className="h-4 w-4 text-slate-400" />
              )}
              <span>{freezeRemaining > 0 ? `${timeLeft}s` : `${timeLeft}s`}</span>
            </div>

            {freezeRemaining > 0 && (
              <span className="font-mono text-[11px] font-semibold tabular-nums text-cyan-300">
                Đóng băng {freezeRemaining}s
              </span>
            )}
          </div>

          {/* Boss Side */}
          <div className="relative flex flex-row-reverse items-center gap-4 md:col-span-5">
            <ArenaAvatar
              role="boss"
              alt={deck.bossName}
              sizeClass="w-14 h-14 sm:w-16 sm:h-16"
              hurt={bossHurtAnim}
            />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-bold text-slate-100">{deck.bossName}</span>
                <span className={`font-mono text-xs font-semibold tabular-nums ${bossState.colorClass}`}>
                  {Math.round(bossHp)}/100 HP · {bossState.label}
                </span>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full bg-[#090F1D] p-0.5">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all duration-500 ease-out"
                  style={{ width: `${Math.max(0, Math.min(100, bossHp))}%` }}
                />
              </div>
            </div>

            {floatingDamage?.target === 'boss' && (
              <span
                key={floatingDamage.key}
                className="animate-float-damage pointer-events-none absolute -top-3 right-14 font-mono text-sm font-extrabold text-emerald-400"
              >
                -{floatingDamage.amount} HP
              </span>
            )}
          </div>
        </div>

        {/* Combo, Score & Lifelines Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-4">
          <div className="flex items-center gap-5 text-xs sm:text-sm">
            <div className="flex items-center gap-1.5">
              <Flame
                className={`h-4 w-4 ${
                  streak >= 2 ? 'text-amber-400' : 'text-slate-500'
                }`}
              />
              <span className="text-slate-400">Combo:</span>
              <span className="font-mono font-bold tabular-nums text-amber-300">
                x{currentMultiplier}
              </span>
              {streak > 0 && (
                <span className="font-mono text-xs tabular-nums text-slate-400">
                  ({streak} liên tiếp)
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Điểm:</span>
              <span className="font-mono font-bold tabular-nums text-sky-300">{score}</span>
            </div>
          </div>

          {/* 3 One-Time Lifelines */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={lifelines.fiftyFifty || isAnswered}
              onClick={handleUseFiftyFifty}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-b-[3px] px-3 py-1.5 text-xs font-bold transition-all ${
                lifelines.fiftyFifty || isAnswered
                  ? 'cursor-not-allowed border-slate-800 border-b-slate-950 bg-slate-900/60 text-slate-600'
                  : 'border-violet-400/40 border-b-violet-900 bg-[#1D2545] text-violet-200 hover:bg-[#27315B] active:translate-y-[1px] active:border-b-2'
              }`}
            >
              <Split className="h-3.5 w-3.5" />
              <span>50:50</span>
            </button>

            <button
              type="button"
              disabled={lifelines.freeze || isAnswered}
              onClick={handleUseFreeze}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-b-[3px] px-3 py-1.5 text-xs font-bold transition-all ${
                lifelines.freeze || isAnswered
                  ? 'cursor-not-allowed border-slate-800 border-b-slate-950 bg-slate-900/60 text-slate-600'
                  : 'border-cyan-400/40 border-b-cyan-900 bg-[#142D42] text-cyan-200 hover:bg-[#193A54] active:translate-y-[1px] active:border-b-2'
              }`}
            >
              <Snowflake className="h-3.5 w-3.5" />
              <span>Đóng băng</span>
            </button>

            <button
              type="button"
              disabled={lifelines.hint || isAnswered}
              onClick={handleUseHint}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-b-[3px] px-3 py-1.5 text-xs font-bold transition-all ${
                lifelines.hint || isAnswered
                  ? 'cursor-not-allowed border-slate-800 border-b-slate-950 bg-slate-900/60 text-slate-600'
                  : 'border-amber-400/40 border-b-amber-900 bg-[#2D2414] text-amber-200 hover:bg-[#3B301B] active:translate-y-[1px] active:border-b-2'
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5" />
              <span>Gợi ý AI</span>
            </button>
          </div>
        </div>
      </section>

      {/* Question Stage */}
      <section
        className={`rounded-2xl border p-6 sm:p-8 transition-colors ${
          freezeRemaining > 0
            ? 'border-cyan-500/50 bg-[#112036]'
            : 'border-slate-800 bg-[#131C31]'
        }`}
      >
        <h2 className="font-display text-xl font-bold leading-snug text-slate-50 sm:text-2xl">
          {currentQuestion.question}
        </h2>

        {showHintText && !isAnswered && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-sm text-amber-200">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <p>{derivedHint}</p>
          </div>
        )}

        {/* 4 Tactile 3D Answer Buttons */}
        <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {currentQuestion.options.map((optionText, idx) => {
            const isEliminated = hiddenOptions.includes(idx);
            const isSelected = selectedOption === idx;
            const isCorrectOpt = idx === currentQuestion.correctIndex;

            let buttonStyle =
              'border-slate-700 border-b-slate-950 bg-[#1A2540] text-slate-100 hover:bg-[#223052] active:translate-y-[2px] active:border-b-2';
            let badgeStyle = 'bg-slate-800 text-slate-300';

            if (isEliminated) {
              buttonStyle =
                'pointer-events-none opacity-25 border-slate-800 border-b-slate-950 bg-[#101829] text-slate-500';
            } else if (isAnswered) {
              if (isCorrectOpt) {
                buttonStyle =
                  'border-emerald-400/70 border-b-emerald-800 bg-emerald-500/20 text-emerald-100';
                badgeStyle = 'bg-emerald-500 text-slate-950';
              } else if (isSelected && !isCorrectOpt) {
                buttonStyle =
                  'border-rose-400/70 border-b-rose-900 bg-rose-500/20 text-rose-100';
                badgeStyle = 'bg-rose-500 text-white';
              } else {
                buttonStyle =
                  'border-slate-800 border-b-slate-950 bg-[#101829] text-slate-500 opacity-65';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isAnswered || isEliminated}
                onClick={() => submitAnswer(idx, false)}
                className={`flex min-h-[64px] items-center gap-3.5 rounded-xl border border-b-[4px] px-4 py-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${buttonStyle}`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${badgeStyle}`}
                >
                  {OPTION_LABELS[idx]}
                </span>
                <span className="flex-1 text-sm font-medium leading-snug sm:text-base">
                  {optionText}
                </span>
                {isAnswered && isCorrectOpt && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                )}
                {isAnswered && isSelected && !isCorrectOpt && (
                  <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Immediate Feedback & Detailed Explanation */}
        {isAnswered && (
          <div className="mt-6 space-y-4 border-t border-slate-800 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold">
                {answeredState === 'correct' ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    <span className="text-emerald-400">
                      Chính xác! Gây {Math.round(damageToBossPerHit)} sát thương lên Boss
                    </span>
                  </>
                ) : answeredState === 'timeout' ? (
                  <>
                    <Clock className="h-5 w-5 text-rose-400" />
                    <span className="text-rose-400">
                      Hết giờ! Boss phản công -{damageToPlayerPerMiss} HP
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-rose-400" />
                    <span className="text-rose-400">
                      Chưa chính xác! Boss phản công -{damageToPlayerPerMiss} HP
                    </span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={handleNextQuestion}
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-sky-400/50 border-b-[4px] border-b-sky-700 bg-sky-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition-all hover:bg-sky-400 active:translate-y-[2px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <span>{isFinalStep ? 'Xem tổng kết trận đấu' : 'Câu tiếp theo'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-slate-300">
              <span className="font-semibold text-slate-100">Giải thích: </span>
              {currentQuestion.explanation}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
