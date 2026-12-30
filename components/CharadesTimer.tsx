import { useEffect, useState } from 'react';
import Icon from './Icon';
import s from './CharadesTimer.module.css';

export const minutesPerTeam = 3;
const duration = minutesPerTeam * 60_000;
const pad = (value: number) => String(value).padStart(2, '0');

export default function CharadesTimer({ visible }: { visible: boolean }) {
  const [team, setTeam] = useState(0);
  const [times, setTimes] = useState([duration, duration, duration]);
  const [deadline, setDeadline] = useState<number | null>(null);
  const remaining = times[team];
  const running = deadline !== null;
  const seconds = Math.ceil(remaining / 1000);

  // Use the deadline, so delayed callbacks in a background tab don't extend a turn.
  useEffect(() => {
    if (deadline === null) return;
    let timer: number;
    const tick = () => {
      const left = Math.max(0, deadline - Date.now());
      setTimes(current => current.map((time, i) => i === team ? left : time));
      if (left === 0) setDeadline(null);
      else timer = window.setTimeout(tick, left % 1000 || 1000);
    };
    timer = window.setTimeout(tick, 0);
    return () => window.clearTimeout(timer);
  }, [deadline, team]);

  function stopAt(time: number) {
    setDeadline(null);
    setTimes(current => current.map((left, i) => i === team ? time : left));
  }

  if (!visible) return null;

  const status = !seconds ? 'Hết giờ!' : running ? 'Đang chơi' : remaining === duration ? 'Sẵn sàng' : 'Đã tạm dừng';
  return (
    <div className={s.timer} aria-live="off">
      <div className={s.teams} role="group" aria-label="Chọn đội">
        {times.map((time, i) => (
          <button key={i} aria-pressed={team === i} disabled={running && team !== i}
            onClick={() => setTeam(i)}>
            Đội {i + 1}{time === 0 && <span aria-label="hết giờ">✓</span>}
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
        {seconds > 0 && (
          <button className="primary" onClick={() => {
            if (deadline === null) setDeadline(Date.now() + remaining);
            else stopAt(Math.max(0, deadline - Date.now()));
          }}>
            <Icon name={running ? 'pause' : 'play'} />
            {running ? 'Tạm dừng' : remaining === duration ? 'Bắt đầu' : 'Tiếp tục'}
          </button>
        )}
        <button className={seconds ? s.reset : 'primary'} disabled={running || remaining === duration}
          onClick={() => stopAt(duration)}>
          <Icon name="reset" /> Đặt lại
        </button>
      </div>
    </div>
  );
}
