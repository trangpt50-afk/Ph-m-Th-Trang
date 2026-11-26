import { useCallback, useEffect, useMemo, useState } from 'react';
import { BattleSummary } from './components/BattleSummary';
import { BossBattle } from './components/BossBattle';
import { DeckImporter } from './components/DeckImporter';
import { FlashcardMode } from './components/FlashcardMode';
import { HomeHub } from './components/HomeHub';
import { MistakeVault } from './components/MistakeVault';
import { TopNav } from './components/TopNav';
import { BUILTIN_OOP_DECK } from './data/defaultDecks';
import {
  BattleResult,
  GameView,
  MistakeEntry,
  Question,
  QuestionDeck,
} from './types/quiz';
import { soundEngine } from './utils/sound';

const STORAGE_CUSTOM_DECKS = 'studyarena_custom_decks_v1';
const STORAGE_MISTAKES = 'studyarena_mistakes_v1';
const STORAGE_MUTED = 'studyarena_muted_v1';

function loadCustomDecks(): QuestionDeck[] {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_DECKS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadMistakes(): MistakeEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_MISTAKES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadMuted(): boolean {
  try {
    return localStorage.getItem(STORAGE_MUTED) === 'true';
  } catch {
    return false;
  }
}

export default function App() {
  const [customDecks, setCustomDecks] = useState<QuestionDeck[]>(loadCustomDecks);
  const [mistakes, setMistakes] = useState<MistakeEntry[]>(loadMistakes);
  const [muted, setMuted] = useState<boolean>(loadMuted);

  const [currentView, setCurrentView] = useState<GameView>('home');
  const [activeDeckId, setActiveDeckId] = useState<string>(BUILTIN_OOP_DECK.id);
  const [battleDeck, setBattleDeck] = useState<QuestionDeck>(BUILTIN_OOP_DECK);
  const [flashcardDeck, setFlashcardDeck] = useState<QuestionDeck>(BUILTIN_OOP_DECK);
  const [isMistakeMode, setIsMistakeMode] = useState(false);
  const [battleSessionKey, setBattleSessionKey] = useState(0);
  const [lastResult, setLastResult] = useState<BattleResult | null>(null);

  const allDecks = useMemo(
    () => [BUILTIN_OOP_DECK, ...customDecks],
    [customDecks]
  );

  const activeDeck = useMemo(
    () => allDecks.find((d) => d.id === activeDeckId) ?? BUILTIN_OOP_DECK,
    [activeDeckId, allDecks]
  );

  useEffect(() => {
    soundEngine.setMuted(muted);
    try {
      localStorage.setItem(STORAGE_MUTED, String(muted));
    } catch {
      // Ignore storage quota errors
    }
  }, [muted]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CUSTOM_DECKS, JSON.stringify(customDecks));
    } catch {
      // Ignore storage quota errors
    }
  }, [customDecks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MISTAKES, JSON.stringify(mistakes));
    } catch {
      // Ignore storage quota errors
    }
  }, [mistakes]);

  const buildMistakeDeck = useCallback((): QuestionDeck => {
    return {
      id: 'mistake-vault-deck',
      title: 'Ôn tập Sổ tay câu sai',
      subject: 'Tổng hợp kiến thức hổng',
      bossName: 'Ảo ảnh Sai sót',
      description: 'Tập hợp toàn bộ câu hỏi bạn từng trả lời chưa chính xác.',
      createdAt: Date.now(),
      questions: mistakes.map((m) => m.question),
    };
  }, [mistakes]);

  const handleToggleMute = () => {
    const nextMuted = !muted;
    soundEngine.setMuted(nextMuted);
    setMuted(nextMuted);
    if (!nextMuted) {
      soundEngine.playClick();
    }
  };

  const handleStartBattle = (deck: QuestionDeck, mistakeMode = false) => {
    setBattleDeck(deck);
    setIsMistakeMode(mistakeMode);
    setBattleSessionKey((k) => k + 1);
    setCurrentView('battle');
  };

  const handleStartFlashcards = (deck: QuestionDeck) => {
    setFlashcardDeck(deck);
    setCurrentView('flashcards');
  };

  const handleStartMistakeBattle = () => {
    if (mistakes.length === 0) return;
    handleStartBattle(buildMistakeDeck(), true);
  };

  const handleStartMistakeFlashcards = () => {
    if (mistakes.length === 0) return;
    handleStartFlashcards(buildMistakeDeck());
  };

  const handleRecordMistake = useCallback(
    (question: Question, selectedIndex: number | null, deck: QuestionDeck) => {
      setMistakes((prev) => {
        const existingIdx = prev.findIndex((m) => m.question.id === question.id);
        if (existingIdx >= 0) {
          const updated = [...prev];
          updated[existingIdx] = {
            ...updated[existingIdx],
            selectedIndex,
            wrongCount: updated[existingIdx].wrongCount + 1,
            lastMissedAt: Date.now(),
          };
          return updated;
        }
        return [
          {
            id: `mistake-${question.id}`,
            question,
            deckId: deck.id,
            deckTitle: deck.title,
            selectedIndex,
            wrongCount: 1,
            lastMissedAt: Date.now(),
          },
          ...prev,
        ];
      });
    },
    []
  );

  const handleMasterMistake = useCallback((questionId: string) => {
    setMistakes((prev) => prev.filter((m) => m.question.id !== questionId));
  }, []);

  const handleSaveNewDeck = (newDeck: QuestionDeck, launchImmediately: boolean) => {
    setCustomDecks((prev) => [newDeck, ...prev]);
    setActiveDeckId(newDeck.id);
    if (launchImmediately) {
      handleStartBattle(newDeck, false);
    } else {
      setCurrentView('home');
    }
  };

  const handleDeleteDeck = (deckId: string) => {
    setCustomDecks((prev) => prev.filter((d) => d.id !== deckId));
    if (activeDeckId === deckId) {
      setActiveDeckId(BUILTIN_OOP_DECK.id);
    }
  };

  const handleNavigate = (view: GameView) => {
    if (view === 'flashcards') {
      setFlashcardDeck(activeDeck);
    }
    setCurrentView(view);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1120] text-[#F1F5F9]">
      <TopNav
        currentView={currentView}
        onNavigate={handleNavigate}
        mistakeCount={mistakes.length}
        muted={muted}
        onToggleMute={handleToggleMute}
      />

      <div className="flex-1">
        {currentView === 'home' && (
          <HomeHub
            decks={allDecks}
            activeDeckId={activeDeck.id}
            mistakes={mistakes}
            onSelectDeck={setActiveDeckId}
            onDeleteDeck={handleDeleteDeck}
            onStartBattle={(deck) => handleStartBattle(deck, false)}
            onStartFlashcards={handleStartFlashcards}
            onStartMistakeBattle={handleStartMistakeBattle}
            onOpenMistakes={() => setCurrentView('mistakes')}
            onOpenImport={() => setCurrentView('import')}
          />
        )}

        {currentView === 'battle' && (
          <BossBattle
            key={battleSessionKey}
            deck={battleDeck}
            isMistakeMode={isMistakeMode}
            onRecordMistake={handleRecordMistake}
            onMasterMistake={handleMasterMistake}
            onFinishBattle={(res) => {
              setLastResult(res);
              setCurrentView('summary');
            }}
            onExit={() => setCurrentView('home')}
          />
        )}

        {currentView === 'summary' && lastResult && (
          <BattleSummary
            result={lastResult}
            onReplay={() => handleStartBattle(battleDeck, isMistakeMode)}
            onOpenFlashcards={() => handleStartFlashcards(battleDeck)}
            onBackHome={() => setCurrentView('home')}
          />
        )}

        {currentView === 'flashcards' && (
          <FlashcardMode
            deck={flashcardDeck}
            onStartBattle={(deck) => handleStartBattle(deck, isMistakeMode)}
            onBackHome={() => setCurrentView('home')}
          />
        )}

        {currentView === 'mistakes' && (
          <MistakeVault
            mistakes={mistakes}
            onStartMistakeBattle={handleStartMistakeBattle}
            onStartMistakeFlashcards={handleStartMistakeFlashcards}
            onRemoveMistake={handleMasterMistake}
            onClearAll={() => setMistakes([])}
            onBackHome={() => setCurrentView('home')}
          />
        )}

        {currentView === 'import' && (
          <DeckImporter
            onSaveDeck={handleSaveNewDeck}
            onCancel={() => setCurrentView('home')}
          />
        )}
      </div>
    </div>
  );
}
