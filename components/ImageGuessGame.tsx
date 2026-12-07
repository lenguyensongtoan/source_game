import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import questionsData from '../src/data/game2.json';

interface Question {
  id: number;
  image: string;
  answer: string;
  normalized_answer: string;
  length_no_space: number;
  difficulty: number;
  meaning: string;
  tags: string[];
}

interface RevealRules {
  max_time_sec: number;
  interval_sec: number;
  phase_1_until_sec: number;
  phase_1_reveal: {
    short_len_max: number;
    short_reveal: number;
    long_reveal_min: number;
    long_reveal_max: number;
  };
  phase_2_from_sec: number;
  phase_2_reveal_min: number;
  phase_2_reveal_max: number;
}

interface QuestionSet {
  game: string;
  version: string;
  total_questions: number;
  reveal_rules: RevealRules;
  questions: Question[];
}

interface GameData {
  sets: QuestionSet[];
}

interface LeaderboardEntry {
  player1: string;
  player2: string;
  score1: number;
  score2: number;
  playedAt: number;
}

type Phase = 'setup' | 'playing' | 'timeup' | 'revealed' | 'result';

type AnswerToken =
  | {
      type: 'space';
      key: string;
    }
  | {
      type: 'char';
      key: string;
      index: number;
      value: string;
    };

const LEADERBOARD_KEY = 'nhin-hinh-doan-ten-leaderboard';
const DEFAULT_PLAYER_1 = 'Player 1';
const DEFAULT_PLAYER_2 = 'Player 2';

const normalizeVietnamese = (text: string) => {
  const lowered = text.toLowerCase().replace(/đ/g, 'd');
  return lowered
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]/g, '');
};

const buildAnswerLayout = (answer: string): AnswerToken[] => {
  return Array.from(answer).map((char, index) => {
    if (char === ' ') {
      return { type: 'space', key: `space-${index}` };
    }
    return { type: 'char', key: `char-${index}`, index, value: char };
  });
};

const shuffle = <T,>(items: T[]) => {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};

const revealRandomIndices = (remaining: number[], count: number) => {
  if (remaining.length === 0) return [];
  return shuffle(remaining).slice(0, Math.min(count, remaining.length));
};

const getRandomInRange = (min: number, max: number) => {
  if (min >= max) return min;
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const ImageGuessGame: React.FC = () => {
  const data = questionsData as GameData;
  const [phase, setPhase] = useState<Phase>('setup');
  const [setIndex, setSetIndex] = useState<number>(0);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [revealedIndices, setRevealedIndices] = useState<Set<number>>(new Set());
  const [player1, setPlayer1] = useState<string>(DEFAULT_PLAYER_1);
  const [player2, setPlayer2] = useState<string>(DEFAULT_PLAYER_2);
  const [score1, setScore1] = useState<number>(0);
  const [score2, setScore2] = useState<number>(0);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  const timerRef = useRef<number | null>(null);
  const lastRevealAtRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const currentSet = data.sets[setIndex] ?? data.sets[0];
  const revealRules = currentSet?.reveal_rules;
  const maxTime = revealRules?.max_time_sec ?? 60;
  const questions = currentSet?.questions ?? [];
  const currentQuestion = questions[currentIndex] ?? null;

  const answerLayout = useMemo(
    () => buildAnswerLayout(currentQuestion?.answer ?? ''),
    [currentQuestion]
  );

  const answerIndices = useMemo(
    () => answerLayout.filter((token) => token.type === 'char').map((token) => token.index),
    [answerLayout]
  );

  const totalLetters = currentQuestion?.length_no_space ?? answerIndices.length;
  const revealedCount = revealedIndices.size;
  const allRevealed = revealedCount >= answerIndices.length && answerIndices.length > 0;

  const statusText = useMemo(() => {
    switch (phase) {
      case 'playing':
        return 'Đang đoán…';
      case 'timeup':
        return 'Time Up';
      case 'revealed':
        return 'Đã reveal';
      default:
        return '';
    }
  }, [phase]);

  const playTick = useCallback(() => {
    if (!soundEnabled) return;
    if (typeof window === 'undefined') return;
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }
    const context = audioContextRef.current;
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();
    oscillator.type = 'square';
    oscillator.frequency.value = 520;
    gainNode.gain.value = 0.05;
    oscillator.connect(gainNode);
    gainNode.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.05);
  }, [soundEnabled]);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const resetQuestionState = useCallback(() => {
    clearTimer();
    setTimeLeft(maxTime);
    setRevealedIndices(new Set());
    lastRevealAtRef.current = null;
  }, [clearTimer, maxTime]);

  const startGame = useCallback(() => {
    setScore1(0);
    setScore2(0);
    setCurrentIndex(0);
    resetQuestionState();
    setPhase('playing');
  }, [resetQuestionState]);

  const goToNextQuestion = useCallback(() => {
    if (phase !== 'revealed') return;
    if (currentIndex >= questions.length - 1) {
      const entry: LeaderboardEntry = {
        player1: player1.trim() || DEFAULT_PLAYER_1,
        player2: player2.trim() || DEFAULT_PLAYER_2,
        score1,
        score2,
        playedAt: Date.now()
      };
      const next = [entry, ...leaderboard].slice(0, 10);
      setLeaderboard(next);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(next));
      }
      setPhase('result');
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    resetQuestionState();
    setPhase('playing');
  }, [currentIndex, leaderboard, phase, player1, player2, questions.length, resetQuestionState, score1, score2]);

  const handleReveal = useCallback(() => {
    if (phase !== 'playing' && phase !== 'timeup') return;
    clearTimer();
    setPhase('revealed');
    setRevealedIndices(new Set(answerIndices));
  }, [answerIndices, clearTimer, phase]);

  const handleScore = useCallback(
    (player: 1 | 2) => {
      if (phase !== 'playing') return;
      if (player === 1) {
        setScore1((prev) => prev + 1);
      } else {
        setScore2((prev) => prev + 1);
      }
    },
    [phase]
  );

  const handleResetQuestion = useCallback(() => {
    if (phase === 'setup' || phase === 'result') return;
    resetQuestionState();
    setPhase('playing');
  }, [phase, resetQuestionState]);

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
    if (phase !== 'playing') {
      clearTimer();
      return;
    }
    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearTimer();
          setPhase('timeup');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      clearTimer();
    };
  }, [clearTimer, phase]);

  useEffect(() => {
    if (!currentQuestion) return;
    if (phase !== 'playing') return;
    if (!revealRules) return;
    if (timeLeft === maxTime) return;
    if (timeLeft <= 0) return;
    if (timeLeft % revealRules.interval_sec !== 0) return;
    if (lastRevealAtRef.current === timeLeft) return;
    lastRevealAtRef.current = timeLeft;
    if (allRevealed) return;

    const elapsed = maxTime - timeLeft;
    const inPhase2 = elapsed >= revealRules.phase_2_from_sec;
    let count = 0;
    if (!inPhase2) {
      if (totalLetters <= revealRules.phase_1_reveal.short_len_max) {
        count = revealRules.phase_1_reveal.short_reveal;
      } else {
        count = getRandomInRange(
          revealRules.phase_1_reveal.long_reveal_min,
          revealRules.phase_1_reveal.long_reveal_max
        );
      }
    } else {
      count = getRandomInRange(revealRules.phase_2_reveal_min, revealRules.phase_2_reveal_max);
    }

    const remaining = answerIndices.filter((index) => !revealedIndices.has(index));
    const toReveal = revealRandomIndices(remaining, count);
    if (toReveal.length === 0) return;
    setRevealedIndices((prev) => {
      const next = new Set(prev);
      toReveal.forEach((index) => next.add(index));
      return next;
    });
    playTick();
  }, [
    allRevealed,
    answerIndices,
    currentQuestion,
    maxTime,
    phase,
    playTick,
    revealRules,
    revealedIndices,
    timeLeft,
    totalLetters
  ]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handler = (event: KeyboardEvent) => {
      if (event.repeat) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (event.code === 'KeyK') {
        handleScore(1);
      } else if (event.code === 'KeyL') {
        handleScore(2);
      } else if (event.code === 'Space') {
        event.preventDefault();
        handleReveal();
      } else if (event.code === 'KeyN') {
        goToNextQuestion();
      } else if (event.code === 'KeyR') {
        handleResetQuestion();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [goToNextQuestion, handleResetQuestion, handleReveal, handleScore]);

  useEffect(() => {
    lastRevealAtRef.current = null;
  }, [currentIndex, setIndex]);

  const winnerText = useMemo(() => {
    if (score1 === score2) return 'Hoà!';
    return score1 > score2 ? `${player1 || DEFAULT_PLAYER_1} thắng!` : `${player2 || DEFAULT_PLAYER_2} thắng!`;
  }, [player1, player2, score1, score2]);

  const renderAnswer = () => (
    <div className={`image-guess-answer ${phase === 'revealed' ? 'is-revealed' : ''}`}>
      {answerLayout.map((token) => {
        if (token.type === 'space') {
          return <span key={token.key} className="image-guess-space" />;
        }
        const isRevealed = phase === 'revealed' || revealedIndices.has(token.index);
        return (
          <span
            key={token.key}
            className={`image-guess-letter ${isRevealed ? 'revealed' : 'pending'}`}
          >
            {isRevealed ? token.value : '_'}
          </span>
        );
      })}
    </div>
  );

  if (!currentSet) {
    return (
      <section className="image-guess-game">
        <h2>Không tìm thấy bộ câu hỏi.</h2>
      </section>
    );
  }

  return (
    <section className="image-guess-game">
      {phase === 'setup' && (
        <div className="image-guess-setup">
          <div className="image-guess-panel">
            <h3>Thiết lập trận</h3>
            <label className="image-guess-label">
              Player 1
              <input
                className="image-guess-input"
                value={player1}
                onChange={(event) => setPlayer1(event.target.value)}
              />
            </label>
            <label className="image-guess-label">
              Player 2
              <input
                className="image-guess-input"
                value={player2}
                onChange={(event) => setPlayer2(event.target.value)}
              />
            </label>
            <label className="image-guess-label">
              Bộ câu hỏi
              <select
                className="image-guess-select"
                value={setIndex}
                onChange={(event) => setSetIndex(Number(event.target.value))}
              >
                {data.sets.map((set, index) => (
                  <option key={set.game + index} value={index}>
                    Bộ {index + 1} • {set.total_questions} câu
                  </option>
                ))}
              </select>
            </label>
            <label className="image-guess-toggle">
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(event) => setSoundEnabled(event.target.checked)}
              />
              Bật âm thanh tick
            </label>
            <button className="image-guess-primary" onClick={startGame}>
              Bắt đầu
            </button>
          </div>
          <div className="image-guess-panel">
            <h3>Hướng dẫn MC</h3>
            <ul className="image-guess-notes">
              <li>K: +1 điểm Player 1</li>
              <li>L: +1 điểm Player 2</li>
              <li>Space: Reveal đáp án + meaning</li>
              <li>N: Câu tiếp theo (sau khi reveal)</li>
            </ul>
            <p className="image-guess-hint">
              Tip: bật fullscreen trình duyệt để hiển thị tối ưu trên TV.
            </p>
          </div>
        </div>
      )}

      {phase !== 'setup' && (
        <div className="image-guess-stage">
          <div className="image-guess-scoreboard">
            <div className="image-guess-score">
              <span className="image-guess-player">{player1 || DEFAULT_PLAYER_1}</span>
              <span className="image-guess-points">{score1}</span>
            </div>
            <div className="image-guess-timer">
              <span>{timeLeft}s</span>
            </div>
            <div className="image-guess-score">
              <span className="image-guess-player">{player2 || DEFAULT_PLAYER_2}</span>
              <span className="image-guess-points">{score2}</span>
            </div>
          </div>

          {phase !== 'result' && currentQuestion && (
            <div className="image-guess-card">
              <img
                src={currentQuestion.image}
                alt="Question"
                className="image-guess-image"
              />
              {renderAnswer()}
              <div className="image-guess-status">{statusText}</div>
              <div className="image-guess-hintlog">
                Đã mở {Math.min(revealedCount, totalLetters)}/{totalLetters} ký tự
              </div>
              {phase === 'revealed' && (
                <div className="image-guess-meaning">{currentQuestion.meaning}</div>
              )}
              {phase === 'revealed' && (
                <button className="image-guess-primary" onClick={goToNextQuestion}>
                  Câu tiếp theo
                </button>
              )}
            </div>
          )}

          {phase === 'result' && (
            <div className="image-guess-result">
              <h3>Kết quả</h3>
              <div className="image-guess-winner">{winnerText}</div>
              <div className="image-guess-result-scores">
                <div>
                  <span className="image-guess-player">{player1 || DEFAULT_PLAYER_1}</span>
                  <span className="image-guess-points">{score1}</span>
                </div>
                <div>
                  <span className="image-guess-player">{player2 || DEFAULT_PLAYER_2}</span>
                  <span className="image-guess-points">{score2}</span>
                </div>
              </div>
              {leaderboard.length > 0 && (
                <div className="image-guess-leaderboard">
                  <h4>Lịch sử ván</h4>
                  <ul>
                    {leaderboard.map((entry, index) => (
                      <li key={`${entry.playedAt}-${index}`}>
                        {new Date(entry.playedAt).toLocaleString()} • {entry.player1} {entry.score1} - {entry.score2}{' '}
                        {entry.player2}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <button
                className="image-guess-primary"
                onClick={() => {
                  setPhase('setup');
                  setCurrentIndex(0);
                  resetQuestionState();
                }}
              >
                Chơi lại
              </button>
            </div>
          )}

          <div className="image-guess-footer">
            K: +P1 | L: +P2 | Space: Reveal | N: Next
          </div>
        </div>
      )}
    </section>
  );
};

export default ImageGuessGame;
export { normalizeVietnamese, buildAnswerLayout, revealRandomIndices };
