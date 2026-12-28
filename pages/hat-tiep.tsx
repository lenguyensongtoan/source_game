import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Icon from '../components/Icon';
import Logo from '../components/Logo';
import { AudioSettings, SongAudio, type Tracks } from '../components/SongAudio';
import songs from '../src/data/hat-tiep.json';
import s from '../styles/HatTiep.module.css';

const count = songs.length;
const number = (n: number) => String(n).padStart(2, '0');

function Microphone() {
  return (
    <svg viewBox="0 0 300 168" className={s.mic} aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="metal" x1="0" x2="1" y1="0" y2=".5">
          <stop stopColor="#dc843d" />
          <stop offset=".31" stopColor="#ffedac" />
          <stop offset=".5" stopColor="#fff9dc" />
          <stop offset="1" stopColor="#ec9e47" />
        </linearGradient>
        <path id="spark" d="M0-15Q1-1 12 0Q1 1 0 15Q-1 1-12 0Q-1-1 0-15" />
      </defs>
      <g fill="url(#metal)">
        <use href="#spark" x="62" y="54" />
        <use href="#spark" x="229" y="112" />
        <use href="#spark" transform="translate(90 116) scale(.55)" />
        <use href="#spark" transform="translate(233 37) scale(.65)" />
      </g>
      <g transform="rotate(24 150 82)">
        <g stroke="url(#metal)" strokeWidth="8" strokeLinecap="round">
          <path d="M106 68v8a44 44 0 0 0 88 0v-8M150 121v32M126 154h48" />
        </g>
        <rect x="119" y="8" width="62" height="98" rx="31" fill="url(#metal)" />
        <path d="M121 40h17m24 0h17m-58 12h17m24 0h17m-58 12h17m24 0h17m-58 12h17m24 0h17" stroke="#452846" strokeWidth="5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function Countdown({ stopped }: { stopped: boolean }) {
  const [seconds, setSeconds] = useState(15);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running || stopped) return;
    const end = Date.now() + seconds * 1000;
    const id = window.setTimeout(() => {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(remaining);
      if (!remaining) setRunning(false);
    }, 1000);
    return () => clearTimeout(id);
  }, [running, seconds, stopped]);

  return (
    <button
      className={seconds <= 5 ? s.urgent : undefined}
      onClick={() => {
        if (!seconds) setSeconds(15);
        setRunning(!running);
      }}
    >
      <Icon name="time" />
      {seconds ? (running ? 'Tạm dừng' : seconds === 15 ? 'Đếm giờ' : 'Tiếp tục') + ' · ' + seconds + 's' : 'Hết giờ · Chạy lại'}
    </button>
  );
}

export default function HatTiep() {
  const [order, setOrder] = useState(songs);
  const [index, setIndex] = useState(-1);
  const [revealed, setRevealed] = useState(false);
  const [hint, setHint] = useState(false);
  const [full, setFull] = useState(false);
  const [picking, setPicking] = useState(false);
  const [editingMusic, setEditingMusic] = useState(false);
  const [tracks, setTracks] = useState<Tracks>({});
  const [duration, setDuration] = useState(45);
  const picker = useRef<HTMLDialogElement>(null);
  const song = order[index];
  const track = song && tracks[song.title];
  const finished = index === count;

  function go(next: number) {
    setHint(false);
    setRevealed(false);
    setIndex(next);
  }

  function shuffle() {
    const shuffled = [...songs];
    for (let i = count - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setOrder(shuffled);
    go(0);
  }

  const action = !song ? (finished ? 'Chơi lại' : 'Bắt đầu')
    : !revealed ? 'Hiện đáp án' : index === count - 1 ? 'Kết thúc' : 'Câu tiếp theo';

  function advance() {
    if (!song) go(0);
    else if (!revealed) setRevealed(true);
    else go(index + 1);
  }

  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (editingMusic || picker.current?.open || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.repeat) {
        if (event.key === ' ') event.preventDefault();
        return;
      }
      switch (event.key) {
        case ' ': advance(); break;
        case 'ArrowLeft': if (index >= 0) go(index - 1); break;
        case 'ArrowRight': if (!finished) go(index + 1); break;
        case 'g': case 'G': if (song && !revealed) setHint(v => !v); break;
        default: return;
      }
      event.preventDefault();
    }
    function changed() { setFull(Boolean(document.fullscreenElement)); }
    window.addEventListener('keydown', keydown);
    document.addEventListener('fullscreenchange', changed);
    return () => {
      window.removeEventListener('keydown', keydown);
      document.removeEventListener('fullscreenchange', changed);
    };
  });

  return (
    <>
      <Head><title>Hát tiếp nào! · DeAI</title></Head>
      <main className={s.game}>
        <header className={s.header}>
          <Link href="/" className="brand" aria-label="Về màn chào mừng"><Logo /></Link>
          <div className={s.tools}>
            <AudioSettings current={song?.title} tracks={tracks} setTracks={setTracks}
              duration={duration} setDuration={setDuration} onOpenChange={setEditingMusic} />
            <button onClick={() => { picker.current?.showModal(); setPicking(true); }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                {[1, 11].flatMap(x => [1, 11].map(y => <rect key={x+'-'+y} x={x} y={y} width="6" height="6" rx="1" />))}
              </svg>
              Chọn câu
            </button>
            <button
              className="fullscreen"
              aria-label={full ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
              onClick={() => full ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()}
            >
              <Icon name={full ? 'exit' : 'expand'} />
            </button>
          </div>
        </header>

        {song ? (
          <section className={s.round} key={index}>
            <div className={s.label}>Hát tiếp nào! <b>✦</b> Câu {number(index + 1)} / {count}</div>
            <div className={s.track} aria-hidden="true">
              {order.map((item, i) => <i key={item.title} className={i <= index ? s.lit : undefined} />)}
            </div>
            <h1 className={s.lyric} aria-live="polite">
              {song.line.split('\n').map(line => (
                <span key={line} className={line.length > 27 ? s.longLine : undefined}>
                  {line.split(/\[([^\]]+)\]/).map((part, i) => i % 2 === 0 ? part :
                    <strong key={i}>
                      {revealed ? part : part.split(' ').map((_, j) =>
                        <span className={s.blank} key={j} aria-label="từ bị thiếu">?</span>
                      )}
                    </strong>
                  )}
                </span>
              ))}
            </h1>
            <div className={s.hint} aria-live="polite">
              {hint || revealed
                ? <><b>{song.title}</b> · {song.artist}</>
                : 'Hát trọn câu và điền những từ còn thiếu'}
            </div>
            <div className={s.options}>
              {!revealed && <>
                <button onClick={() => setHint(!hint)}>{hint ? 'Ẩn gợi ý' : 'Gợi ý bài hát'}</button>
                <Countdown stopped={picking || editingMusic} />
              </>}
              <SongAudio
                key={[duration, track?.file.name, track?.file.lastModified, track?.start].join(':')}
                track={track} duration={duration} paused={picking || editingMusic} />
            </div>
          </section>
        ) : (
          <section className={s.intro}>
            <Microphone />
            <div className={s.label}>DeAI <b>✦</b> Đố nhạc <b>✦</b> {count} bài</div>
            <h1>{finished ? <>Cảm ơn <em>cả nhà!</em></> : <>Hát tiếp <em>nào!</em></>}</h1>
            <p>{finished ? 'Đã đến cuối danh sách. Đổi thứ tự để thử sức lần nữa nhé!' :
              'Mỗi dấu hỏi là một từ bị che. Hãy hát trọn câu theo đúng giai điệu!'}</p>
          </section>
        )}

        <footer className={s.footer}>
          <div className={s.buttons}>
            {song && <button className={s.arrow} aria-label="Câu trước" onClick={() => go(index - 1)}>←</button>}
            <button className={'primary ' + s.cta} onClick={advance}>
              {!song && <Icon name="play" />}{action}
            </button>
            {song && <button className={s.arrow} aria-label="Bỏ qua câu này" onClick={() => go(index + 1)}>→</button>}
          </div>
          {!song && <button className={s.mix} onClick={shuffle}>Trộn bài và chơi</button>}
          <div className={s.keys}>
            <kbd>Space</kbd> {action} {song && <><kbd>←</kbd><kbd>→</kbd> Chuyển câu {!revealed && <><kbd>G</kbd> Gợi ý</>}</>}
          </div>
        </footer>

        <dialog className={s.picker} ref={picker} aria-label="Chọn câu" onClose={() => setPicking(false)}>
          <div><h2>Chọn câu</h2><button aria-label="Đóng" onClick={() => picker.current?.close()}>×</button></div>
          <nav>
            {order.map((item, i) => (
              <button key={item.title} aria-current={i === index ? 'step' : undefined}
                onClick={() => { if (i !== index) go(i); picker.current?.close(); }}>
                {number(i + 1)}
              </button>
            ))}
          </nav>
          <button onClick={() => { go(-1); picker.current?.close(); }}>Về màn mở đầu</button>
        </dialog>
      </main>
    </>
  );
}
