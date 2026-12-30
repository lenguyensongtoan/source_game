import { useEffect, useState, type ReactNode } from 'react';
import {
  drawCards, duration, finished, mark, perTeam, readyTeams, score, winners, type Turn,
} from '../src/doan-chu';
import Icon from './Icon';
import s from './CharadesTimer.module.css';

const pad = (value: number) => String(value).padStart(2, '0');

export default function CharadesTimer({ visible, children }: { visible: boolean; children: ReactNode }) {
  const [team, setTeam] = useState(0);
  const [teams, setTeams] = useState(readyTeams);
  const [recent, setRecent] = useState<string[]>([]);
  const [deadline, setDeadline] = useState<number | null>(null);
  const turn = teams[team];
  const { remaining, marks, cards } = turn;
  const seconds = Math.ceil(remaining / 1000);
  const running = deadline !== null;
  const done = finished(turn);
  const leaders = winners(teams);
  const card = cards[marks.length];

  // Use the deadline, so delayed callbacks in a background tab don't extend a turn.
  useEffect(() => {
    if (deadline === null) return;
    let timer: number;
    const tick = () => {
      const left = Math.max(0, deadline - Date.now());
      setTeams(current => current.map((t, i) => i === team ? { ...t, remaining: left } : t));
      if (left === 0) setDeadline(null);
      else timer = window.setTimeout(tick, left % 1000 || 1000);
    };
    timer = window.setTimeout(tick, 0);
    return () => window.clearTimeout(timer);
  }, [deadline, team]);

  if (!visible) return children;

  function update(next: Turn) {
    setTeams(current => current.map((t, i) => i === team ? next : t));
  }

  function toggleClock() {
    if (deadline !== null) {
      update({ ...turn, remaining: Math.max(0, deadline - Date.now()) });
      setDeadline(null);
      return;
    }
    if (!cards.length) {
      const used = teams.flatMap(t => t.cards.map(c => c.word));
      update({ ...turn, cards: drawCards([...used, ...recent]) });
    }
    setDeadline(Date.now() + remaining);
  }

  function answer(correct: boolean) {
    if (deadline === null) return;
    const next = mark(turn, correct, deadline - Date.now());
    update(next);
    if (finished(next)) setDeadline(null);
  }

  function reset(all: boolean) {
    const old = all ? teams : [turn];
    setRecent([...recent, ...old.flatMap(t => t.cards.map(c => c.word))].slice(-3 * perTeam));
    if (all) {
      setTeams(readyTeams());
      setTeam(0);
    } else {
      update(readyTeams()[team]);
    }
  }

  const status = !seconds ? 'Hết giờ!' : done ? 'Hoàn thành' : running ? 'Đang chơi' : cards.length ? 'Đã tạm dừng' : 'Sẵn sàng';
  const result = leaders.length === 0 ? `${score(turn)} / ${perTeam} câu đúng`
    : leaders.length === 1 ? `Đội ${leaders[0]} thắng!` : 'Đồng hạng nhất';
  return (
    <>
      {!cards.length ? children : (
        <section className={s.board} aria-label="Đoán chữ">
          <div className={s.card}>
            <div className={s.head}>
              <span>Đội {team + 1}</span>
              <span>{score(turn)} điểm</span>
            </div>
            <div className={s.prompt} aria-live="polite" aria-atomic="true">
              {done ? (
                <>
                  <span>{leaders.length ? 'Kết quả chung cuộc' : status}</span>
                  <h1>{result}</h1>
                </>
              ) : (
                <>
                  <span>Câu {marks.length + 1} / {perTeam}{running && <b>{card.level}</b>}</span>
                  <h1 className={running && card.word.length >= 18 ? s.long : undefined}>
                    {running ? card.word : 'Tạm dừng'}
                  </h1>
                </>
              )}
            </div>
            {leaders.length ? (
              <div className={s.results}>
                {teams.map((t, i) => (
                  <span key={i} data-best={leaders.includes(i + 1)}>Đội {i + 1} · {score(t)} điểm</span>
                ))}
              </div>
            ) : (
              <div className={s.track} aria-hidden="true">
                {cards.map((c, i) => <span key={c.word} data-mark={marks[i]} data-current={!done && i === marks.length} />)}
              </div>
            )}
          </div>
          <div className={s.actions}>
            {running ? (
              <>
                <button className={s.skip} onClick={() => answer(false)}>Bỏ qua</button>
                <button className={s.correct} onClick={() => answer(true)}>Đúng +1</button>
              </>
            ) : leaders.length ? (
              <button className="primary" onClick={() => reset(true)}>Chơi ván mới</button>
            ) : (
              <span>{done ? 'Chọn đội tiếp theo để bắt đầu.' : 'Bấm Tiếp tục để hiện lại từ khóa.'}</span>
            )}
          </div>
          {marks.length > 0 && seconds > 0 && (
            <button className={s.undo} onClick={() => update({ ...turn, marks: marks.slice(0, -1) })}>
              <Icon name="reset" /> Hoàn tác
            </button>
          )}
        </section>
      )}
      <div className={s.timer} aria-live="off">
        <div className={s.teams} role="group" aria-label="Chọn đội">
          {teams.map((t, i) => (
            <button key={i} aria-pressed={team === i} disabled={running && team !== i}
              onClick={() => setTeam(i)}>
              Đội {i + 1}{finished(t) && <span aria-label="đã chơi">✓</span>}
            </button>
          ))}
        </div>
        <div className={s.dial} data-urgent={seconds <= 10}>
          <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
            <circle cx="100" cy="100" r="96" stroke="#ffffff26" strokeWidth="5" />
            <circle cx="100" cy="100" r="96" stroke="currentColor" strokeWidth="5"
              transform="rotate(-90 100 100)" pathLength="100" strokeDasharray="100"
              strokeDashoffset={100 * (1 - remaining / duration)} />
            <circle cx="100" cy="100" r="88" pathLength="360" stroke="#fff1d88a"
              strokeWidth="4" strokeDasharray=".7 5.3" />
          </svg>
          <span>Đội {team + 1}</span>
          <strong role="timer" aria-label={`Thời gian còn lại của đội ${team + 1}`}>
            {pad(Math.floor(seconds / 60))}:{pad(seconds % 60)}
          </strong>
          <div role="status">{status}</div>
        </div>
        <div className={s.controls}>
          {!done && (
            <button className="primary" onClick={toggleClock}>
              <Icon name={running ? 'pause' : 'play'} />
              {running ? 'Tạm dừng' : cards.length ? 'Tiếp tục' : 'Bắt đầu'}
            </button>
          )}
          <button className={s.reset} disabled={running || !cards.length} onClick={() => reset(false)}>
            <Icon name="reset" /> Đặt lại
          </button>
        </div>
      </div>
    </>
  );
}
