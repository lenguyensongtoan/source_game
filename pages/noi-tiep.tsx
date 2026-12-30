import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Icon from '../components/Icon';
import Logo from '../components/Logo';
import {
  advance, bankSize, perPlayer, players, standings, startMatch, total,
  type Action, type Match, type Question,
} from '../src/noi-tiep';
import s from '../styles/NoiTiep.module.css';

function Countdown() {
  const [seconds, setSeconds] = useState(15);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const end = Date.now() + seconds * 1000;
    const id = window.setTimeout(() => {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(remaining);
      if (!remaining) setRunning(false);
    }, 1000);
    return () => clearTimeout(id);
  }, [running, seconds]);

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

function Music() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  return (
    <>
      <audio ref={audio} src="/sounds/gaming.mp3" preload="none" loop
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button aria-pressed={playing} onClick={() => {
        const player = audio.current!;
        if (!player.paused) return player.pause();
        player.volume = 0.25;
        setError(false);
        player.play().catch(() => setError(true));
      }}>{error ? 'Thử lại nhạc' : playing ? 'Ⅱ Dừng nhạc' : '♫ Nhạc nền'}</button>
    </>
  );
}

function SpeechBubbles() {
  return (
    <svg className={s.badge} viewBox="0 0 280 124" aria-hidden="true">
      <defs>
        <linearGradient id="gold" x2=".5" y2="1">
          <stop stopColor="#fff7c3" /><stop offset="1" stopColor="#ffb74e" />
        </linearGradient>
        <path id="star" d="M0-14Q1-1 12 0Q1 1 0 14Q-1 1-12 0Q-1-1 0-14"/>
      </defs>
      <g fill="url(#gold)">
        <use href="#star" x="47" y="55"/><use href="#star" x="231" y="21"/>
        <use href="#star" transform="translate(223 98) scale(.55)"/>
        <use href="#star" transform="translate(77 15) scale(.5)"/>
      </g>
      <g transform="rotate(10 160 65)">
        <path d="M130 35h50q25 0 25 25v13q0 15-14 21l4 19-28-17h-37q-20 0-20-20V55q0-20 20-20" fill="#ecabff"/>
        <path d="M160 58h28m-28 13h17" stroke="#613578" strokeWidth="6" strokeLinecap="round"/>
      </g>
      <g transform="rotate(-9 108 55)">
        <path d="M95 10h41q25 0 25 25v22q0 24-25 24h-19L87 99l5-18Q69 79 69 57V35q0-25 26-25" fill="url(#gold)"/>
        {[94,115,136].map(x => <circle key={x} cx={x} cy="46" r="6" fill="#412453" />)}
      </g>
    </svg>
  );
}

function Picture({ question, revealed }: { question: Question; revealed: boolean }) {
  const [help, setHelp] = useState(false);
  const { image, alt, hintImage, hintAlt, prompt } = question;
  if (!image) return null;
  const showHint = hintImage && (help || revealed);
  return (
    <div className={s.visual}>
      <div className={prompt ? s.photo : s.clue}>
        <Image key={showHint ? hintImage : image} src={showHint ? hintImage : image}
          alt={(showHint ? hintAlt : alt) ?? ''} fill loading="eager" />
        {!prompt && !hintImage && !help && !revealed && (
          <div className={s.cover} aria-hidden="true">
            {[1, 3, 5, 7, 9].map(cell => <span key={cell}
              style={{ gridColumn: (cell - 1) % 3 + 1, gridRow: Math.ceil(cell / 3) }}>?</span>)}
          </div>
        )}
      </div>
      {!prompt && !revealed && (
        <button aria-pressed={help} onClick={() => setHelp(!help)}>
          {hintImage ? (help ? 'Xem tranh ban đầu' : 'Gợi ý bằng tranh') : (help ? 'Che lại' : 'Mở toàn bộ tranh')}
        </button>
      )}
    </div>
  );
}

function Prompt({ question, revealed }: { question: Question; revealed: boolean }) {
  const [hint, setHint] = useState(false);
  const { image, line } = question;
  const [before, answer, after] = image ? ['', line, ''] : line.split(/\[([^\]]+)\]/);
  const longest = Math.max(...line.split('\n').map(part => part.length));
  return (
    <>
      {image && <Picture question={question} revealed={revealed} />}
      {question.prompt ? <p>{question.prompt}</p> :
        image && !revealed && <p>Đoán câu gồm {answer.split(' ').length} tiếng</p>}
      <h1 className={s.prompt} data-length={longest > 33 ? 'long' : longest > 24 ? 'medium' : 'short'}>
        {before}<strong>{revealed ? answer : answer.split(' ').map((word, i) =>
          <span className={s.blank} key={i}>{hint ? word[0].toUpperCase() : '?'}</span>
        )}</strong>{after}
      </h1>
      <div className={s.options}>
        {revealed ? <span>MC chấm câu trả lời</span> : <>
          <Countdown />
          <button aria-pressed={hint} onClick={() => setHint(!hint)}>{hint ? 'Ẩn gợi ý' : 'Gợi ý chữ đầu'}</button>
        </>}
      </div>
    </>
  );
}

export default function NoiTiep() {
  const [names, setNames] = useState<string[]>(Array(players).fill(''));
  const [match, setMatch] = useState<Match | null>(null);
  const [full, setFull] = useState(false);
  const previous = useRef<Match['questions']>([]);
  const marks = match?.marks ?? [];
  const phase = match?.phase;
  const active = Math.floor(marks.length / perPlayer);
  const offset = marks.length % perPlayer;
  const scores = standings(names, marks);
  const question = match?.questions[marks.length];
  const winners = scores.filter(player => player.rank === 1);

  function act(action: Action) {
    setMatch(current => current && advance(current, action));
  }

  function reset() {
    if (match && phase !== 'result' && !window.confirm('Kết thúc ván này và xóa điểm của cả 3 người?')) return;
    previous.current = match?.questions ?? [];
    setMatch(null);
  }

  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || !phase) return;
      if (event.key === 'ArrowLeft') act('undo');
      else if (event.key === ' ' && phase === 'question') act('reveal');
      else if (event.key === ' ' && phase === 'handoff') act('nextPlayer');
      else if (event.key.toLowerCase() === 'd') act('correct');
      else if (event.key.toLowerCase() === 's') act('wrong');
      else return;
      event.preventDefault();
    }
    function changed() { setFull(Boolean(document.fullscreenElement)); }
    window.addEventListener('keydown', keydown);
    document.addEventListener('fullscreenchange', changed);
    return () => {
      window.removeEventListener('keydown', keydown);
      document.removeEventListener('fullscreenchange', changed);
    };
  }, [phase]);

  return (
    <>
      <Head><title>Nói tiếp nào! · DeAI</title></Head>
      <main className={s.game}>
        <header className={s.header}>
          <Link href="/" className="brand" aria-label="Về màn chào mừng"><Logo /></Link>
          <div className={s.tools}>
            <Music />
            {match && phase !== 'result' && <button onClick={reset}>Ván mới</button>}
            <button
              className="fullscreen"
              aria-label={full ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
              onClick={() => full ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()}
            >
              <Icon name={full ? 'exit' : 'expand'} />
            </button>
          </div>
        </header>
        {!match ? (
          <form className={s.intro} onSubmit={e => {
            e.preventDefault();
            setMatch(startMatch(previous.current));
          }}>
            <SpeechBubbles />
            <div className={s.label}>Ca dao · Tục ngữ · Đuổi hình bắt chữ</div>
            <h1>Nói tiếp <em>nào!</em></h1>
            <p>Mỗi người trả lời {perPlayer} câu liên tiếp. Đúng được 1 điểm, cao điểm nhất thắng.</p>
            <div className={s.names}>
              {names.map((name, i) => (
                <label key={i}>
                  <span>{i + 1}</span>
                  <input type="text" aria-label={`Tên người chơi ${i + 1}`} placeholder={`Người chơi ${i + 1}`}
                    value={name} maxLength={20} autoComplete="off"
                    onChange={e => setNames(names.map((old, j) => i === j ? e.target.value : old))} />
                </label>
              ))}
            </div>
            <button className={`primary ${s.cta}`}><Icon name="play"/> Trộn câu và bắt đầu</button>
            <small>{total} câu không trùng từ kho {bankSize} câu</small>
          </form>
        ) : (
          <>
            {phase !== 'result' && (
              <ol className={s.scores} aria-label="Điểm từng người">
                {scores.map(({ name, index, score }) => (
                  <li key={index} aria-current={active === index ? 'step' : undefined}>
                    <span>{name}</span><b>{score}<small> / {perPlayer}</small></b>
                  </li>
                ))}
              </ol>
            )}
            <section className={`${s.round} ${question?.image && phase !== 'handoff' ? s.picture : ''}`} aria-live="polite">
              {phase === 'result' ? (
                <>
                  <div className={s.label}>Kết quả · {total} câu</div>
                  <h1>{winners.length > 1 ? 'Đồng hạng nhất' : 'Chiến thắng!'}</h1>
                  <ol className={s.ranking}>
                    {scores.sort((a, b) => a.rank - b.rank).map(({ name, index, rank, score }) => (
                      <li key={index} data-rank={rank}>
                        <b>#{rank}</b><span>{name}</span><b>{score} / {perPlayer}</b>
                      </li>
                    ))}
                  </ol>
                  <button className={`primary ${s.cta}`} onClick={reset}>Chơi ván mới</button>
                </>
              ) : phase === 'handoff' ? (
                <>
                  <div className={s.label}>Hoàn thành lượt {active} / {players}</div>
                  <h1>{scores[active - 1].name} · <em>{scores[active - 1].score} điểm</em></h1>
                  <p>Tiếp theo là lượt của <strong>{scores[active].name}</strong></p>
                  <button className={`primary ${s.cta}`} onClick={() => act('nextPlayer')}>Bắt đầu lượt {active + 1}</button>
                </>
              ) : question && (
                <>
                  <div className={s.label}>{question.category} · Câu {offset + 1} / {perPlayer}</div>
                  <div className={s.track} aria-hidden="true">
                    {Array.from({ length: perPlayer }, (_, i) => (
                      <i key={i} data-state={i === offset ? 'current' : marks[active * perPlayer + i]} />
                    ))}
                  </div>
                  <Prompt key={marks.length} question={question} revealed={phase === 'answer'} />
                  <div className={s.buttons}>
                    {phase === 'question' ?
                      <button className={`primary ${s.cta}`} onClick={() => act('reveal')}>Hiện đáp án <kbd>Space</kbd></button> :
                      <>
                        <button className={s.wrong} onClick={() => act('wrong')}>Sai · 0 <kbd>S</kbd></button>
                        <button className={s.correct} onClick={() => act('correct')}>Đúng · +1 <kbd>D</kbd></button>
                      </>}
                  </div>
                </>
              )}
            </section>
            <footer className={s.footer}>
              {marks.length > 0 && <button onClick={() => act('undo')}>← Chấm lại câu trước</button>}
            </footer>
          </>
        )}
      </main>
    </>
  );
}
