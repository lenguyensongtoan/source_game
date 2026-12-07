import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

interface Question {
  scrambled: string;
  answer: string;
}

interface QuestionSet {
  set: string;
  questions: Question[];
}

interface LeaderboardEntry {
  teamName: string;
  score: number;
  total: number;
  playedAt: number;
}

type GamePhase = 'lobby' | 'playing' | 'correct_wait_space' | 'revealed' | 'result';

const TOTAL_QUESTIONS = 15;
const QUESTION_TIME = 15;
const AUTO_NEXT_DELAY = 10000;
const LEADERBOARD_KEY = 'scramble-leaderboard';

const shuffle = <T,>(items: T[]): T[] => {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};

const formatSetLabel = (setId: string) => setId.replace(/_/g, ' ');

const ScrambleWordGame: React.FC = () => {
  const [questionSets, setQuestionSets] = useState<QuestionSet[]>([]);
  const [selectedSet, setSelectedSet] = useState<string>('all');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [phase, setPhase] = useState<GamePhase>('lobby');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(QUESTION_TIME);
  const [revealedIndices, setRevealedIndices] = useState<Set<number>>(new Set());
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [teamName, setTeamName] = useState<string>('');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const timerRef = useRef<number | null>(null);
  const autoNextRef = useRef<number | null>(null);
  const answerRef = useRef<string>('');
  const tickingRef = useRef<HTMLAudioElement | null>(null);
  const confettiRef = useRef<((options?: Record<string, unknown>) => void) | null>(null);

  const currentQuestion = questions[currentIndex] ?? null;

  useEffect(() => {
    let isMounted = true;
    fetch('/quiz/scramble.json')
      .then((response) => response.json())
      .then((data: QuestionSet[]) => {
        if (!isMounted) return;
        setQuestionSets(data);
        setIsLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
        setQuestionSets([]);
        setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const stored = window.localStorage.getItem(LEADERBOARD_KEY);
      if (stored) {
        setLeaderboard(JSON.parse(stored));
      }
    } catch {
      setLeaderboard([]);
    }
  }, []);

  useEffect(() => {
    answerRef.current = currentQuestion?.answer ?? '';
  }, [currentQuestion]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const audio = new Audio('/sounds/dong-ho-tich-tac.mp3');
    audio.loop = true;
    audio.preload = 'auto';
    tickingRef.current = audio;
    return () => {
      audio.pause();
      audio.src = '';
      tickingRef.current = null;
    };
  }, []);

  const stopTicking = useCallback(() => {
    const audio = tickingRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
  }, []);

  const startTicking = useCallback(() => {
    const audio = tickingRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }, []);

  const fireConfetti = useCallback(async () => {
    if (typeof window === 'undefined') return;
    let confetti = confettiRef.current;
    if (!confetti) {
      try {
        const module = await import('canvas-confetti');
        confetti = module.default;
        confettiRef.current = confetti;
      } catch {
        return;
      }
    }
    confetti({
      particleCount: 120,
      spread: 70,
      startVelocity: 28,
      origin: { y: 0.7 }
    });
  }, []);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const clearAutoNext = () => {
    if (autoNextRef.current !== null) {
      window.clearTimeout(autoNextRef.current);
      autoNextRef.current = null;
    }
  };

  const persistLeaderboard = useCallback((entries: LeaderboardEntry[]) => {
    setLeaderboard(entries);
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(entries));
  }, []);

  const addLeaderboardEntry = useCallback(
    (entry: LeaderboardEntry) => {
      const next = [...leaderboard, entry]
        .sort((a, b) => {
          if (b.score !== a.score) return b.score - a.score;
          return a.playedAt - b.playedAt;
        })
        .slice(0, 10);
      persistLeaderboard(next);
    },
    [leaderboard, persistLeaderboard]
  );

  const revealNextChar = useCallback(() => {
    const answerChars = Array.from(answerRef.current);
    setRevealedIndices((prev) => {
      const next = new Set(prev);
      for (let i = 0; i < answerChars.length; i += 1) {
        if (answerChars[i] === ' ') continue;
        if (!next.has(i)) {
          next.add(i);
          break;
        }
      }
      return next;
    });
  }, []);

  const scheduleAutoNext = useCallback(() => {
    clearAutoNext();
    autoNextRef.current = window.setTimeout(() => {
      setCurrentIndex((prev) => {
        const nextIndex = prev + 1;
        if (nextIndex >= questions.length) {
          setPhase('result');
          addLeaderboardEntry({
            teamName: teamName.trim(),
            score,
            total: questions.length,
            playedAt: Date.now()
          });
          return prev;
        }
        setTimeLeft(QUESTION_TIME);
        setRevealedIndices(new Set());
        setShowAnswer(false);
        setPhase('playing');
        return nextIndex;
      });
    }, AUTO_NEXT_DELAY);
  }, [questions.length, score, teamName, addLeaderboardEntry]);

  const revealAnswer = useCallback(
    (autoNext: boolean) => {
      clearTimer();
      stopTicking();
      setShowAnswer(true);
      setPhase('revealed');
      if (autoNext) {
        scheduleAutoNext();
      }
    },
    [scheduleAutoNext, stopTicking]
  );

  const resetQuestionState = () => {
    clearTimer();
    clearAutoNext();
    stopTicking();
    setTimeLeft(QUESTION_TIME);
    setRevealedIndices(new Set());
    setShowAnswer(false);
  };

  const startGame = () => {
    if (!teamName.trim()) return;
    const selectedQuestions = (() => {
      if (selectedSet === 'all') {
        return shuffle(questionSets.flatMap((set) => set.questions)).slice(0, TOTAL_QUESTIONS);
      }
      const set = questionSets.find((entry) => entry.set === selectedSet);
      if (!set) {
        return shuffle(questionSets.flatMap((entry) => entry.questions)).slice(0, TOTAL_QUESTIONS);
      }
      return shuffle(set.questions).slice(0, TOTAL_QUESTIONS);
    })();

    setQuestions(selectedQuestions);
    setCurrentIndex(0);
    setScore(0);
    resetQuestionState();
    setPhase('playing');
  };

  const handleCorrect = () => {
    if (phase !== 'playing') return;
    clearTimer();
    fireConfetti();
    const elapsed = QUESTION_TIME - timeLeft;
    const points = elapsed <= 5 ? 10 : Math.max(10 - (elapsed - 5), 0);
    setScore((prev) => prev + points);
    setPhase('correct_wait_space');
  };

  const handleIncorrect = () => {
    if (phase !== 'playing') return;
    revealAnswer(true);
  };

  const handleSpace = () => {
    if (phase === 'correct_wait_space') {
      revealAnswer(true);
      return;
    }
    if (phase === 'revealed') {
      clearAutoNext();
      setCurrentIndex((prev) => {
        const nextIndex = prev + 1;
        if (nextIndex >= questions.length) {
          setPhase('result');
          addLeaderboardEntry({
            teamName: teamName.trim(),
            score,
            total: questions.length,
            playedAt: Date.now()
          });
          return prev;
        }
        resetQuestionState();
        setPhase('playing');
        return nextIndex;
      });
    }
  };

  const resetToLobby = () => {
    clearTimer();
    clearAutoNext();
    stopTicking();
    setQuestions([]);
    setCurrentIndex(0);
    setScore(0);
    setPhase('lobby');
    setTimeLeft(QUESTION_TIME);
    setRevealedIndices(new Set());
    setShowAnswer(false);
  };

  useEffect(() => {
    if (phase !== 'playing') return undefined;
    clearTimer();
    startTicking();
    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          fireConfetti();
          revealAnswer(true);
          return 0;
        }
        if (next <= 5 && next % 2 === 1) {
          revealNextChar();
        }
        return next;
      });
    }, 1000);
    return () => {
      clearTimer();
      stopTicking();
    };
  }, [phase, revealAnswer, revealNextChar, startTicking, stopTicking, fireConfetti]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      if (phase === 'result') {
        if (event.code === 'Space') {
          event.preventDefault();
          resetToLobby();
        }
        return;
      }

      if (phase !== 'lobby') {
        if (event.code === 'KeyY') {
          event.preventDefault();
          handleCorrect();
        }
        if (event.code === 'KeyN') {
          event.preventDefault();
          handleIncorrect();
        }
        if (event.code === 'Space') {
          event.preventDefault();
          handleSpace();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, handleCorrect, handleIncorrect, handleSpace]);

  const hintText = useMemo(() => {
    if (!currentQuestion) return '';
    if (showAnswer) return currentQuestion.answer;
    const answerChars = Array.from(currentQuestion.answer);
    return answerChars
      .map((char, index) => {
        if (char === ' ') return ' ';
        return revealedIndices.has(index) ? char : '_';
      })
      .join('');
  }, [currentQuestion, revealedIndices, showAnswer]);

  const scrambledText = useMemo(() => {
    if (!currentQuestion) return '';
    return currentQuestion.scrambled.split('/').join(' / ');
  }, [currentQuestion]);

  return (
    <section className="section scramble-game">
      <h3 className="scramble-title">Mini Game: Vua tiếng việt</h3>
      {phase === 'lobby' && (
        <div className="scramble-lobby">
          <div className="scramble-panel">
            <label className="scramble-label" htmlFor="team-name">Tên đội</label>
            <input
              id="team-name"
              className="scramble-input"
              value={teamName}
              onChange={(event) => setTeamName(event.target.value)}
              placeholder="Nhập tên đội"
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  startGame();
                }
              }}
            />
            <label className="scramble-label" htmlFor="question-set">Bộ câu hỏi</label>
            <select
              id="question-set"
              className="scramble-select"
              value={selectedSet}
              onChange={(event) => setSelectedSet(event.target.value)}
            >
              <option value="all">Random từ tất cả bộ</option>
              {questionSets.map((set) => (
                <option key={set.set} value={set.set}>
                  {formatSetLabel(set.set)}
                </option>
              ))}
            </select>
            <button
              onClick={startGame}
              disabled={!teamName.trim() || isLoading || questionSets.length === 0}
            >
              Bắt đầu
            </button>
            <div className="scramble-shortcuts">
              <p>Phím tắt MC:</p>
              <div className="scramble-shortcut-row">Y: Đúng · N: Sai · Space: Hiện đáp án/Qua câu</div>
              <div className="scramble-shortcut-row">Enter: Bắt đầu nhanh</div>
            </div>
          </div>
          <div className="scramble-panel">
            <div className="scramble-leaderboard-header">
              <h4>Leaderboard Top 10</h4>
              <button
                className="scramble-clear"
                onClick={() => persistLeaderboard([])}
                disabled={leaderboard.length === 0}
              >
                Xóa leaderboard
              </button>
            </div>
            {leaderboard.length === 0 ? (
              <p>Chưa có đội nào chơi.</p>
            ) : (
              <ul className="scramble-leaderboard">
                {leaderboard.map((entry, index) => (
                  <li key={`${entry.teamName}-${entry.playedAt}`}>
                    <span>{index + 1}. {entry.teamName}</span>
                    <span>{entry.score}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {phase !== 'lobby' && phase !== 'result' && currentQuestion && (
        <div className="scramble-screen">
          <div className="scramble-header">
            <div>
              <div className="scramble-team">{teamName}</div>
              <div className="scramble-meta">
                Câu {currentIndex + 1}/{questions.length} · Điểm: {score}
              </div>
            </div>
            <div className="scramble-timer">{timeLeft}</div>
          </div>

          <div className="scramble-scrambled">{scrambledText}</div>
          <div className="scramble-hint" aria-live="polite">{hintText}</div>

          <div className="scramble-status">
            {phase === 'playing' && 'Y: Đúng · N: Sai'}
            {phase === 'correct_wait_space' && 'Đúng rồi! Space để hiện đáp án'}
            {phase === 'revealed' && 'Space để qua câu tiếp theo'}
          </div>
        </div>
      )}

      {phase === 'result' && (
        <div className="scramble-result">
          <div className="scramble-result-score">{score}</div>
          <div className="scramble-result-label">Số điểm</div>
          <button onClick={resetToLobby}>Đội khác chơi</button>
          <p className="scramble-result-hint">Space để quay lại lobby nhanh</p>
          <div className="scramble-panel">
            <h4>Leaderboard Top 10</h4>
            {leaderboard.length === 0 ? (
              <p>Chưa có đội nào chơi.</p>
            ) : (
              <ul className="scramble-leaderboard">
                {leaderboard.map((entry, index) => (
                  <li key={`${entry.teamName}-${entry.playedAt}`}>
                    <span>{index + 1}. {entry.teamName}</span>
                    <span>{entry.score}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default ScrambleWordGame;
