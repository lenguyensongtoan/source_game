import { useEffect, useRef, useState } from 'react';
import songs from '../src/data/hat-tiep.json';
import s from '../styles/HatTiep.module.css';

type Track = { file: File; start: number };
export type Tracks = Record<string, Track | undefined>;
const durations = [30, 45, 60, 0];
const background = '/sounds/gaming.mp3';

function normalize(name: string) {
  return name.toLowerCase().normalize('NFD').replace(/đ/g, 'd').replace(/[^a-z0-9]/g, '');
}

export function AudioSettings({ tracks, setTracks, duration, setDuration, onOpenChange, current }: {
  tracks: Tracks;
  setTracks: (tracks: Tracks) => void;
  duration: number;
  setDuration: (duration: number) => void;
  onOpenChange: (open: boolean) => void;
  current?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [message, setMessage] = useState('');

  function attach(files: FileList | null) {
    if (!files?.length) return;
    const next = { ...tracks };
    let matched = 0;
    for (const file of Array.from(files)) {
      const stem = file.name.replace(/\.[^.]+$/, '');
      const number = /^(\d{1,2})$/.exec(stem);
      const song = number ? songs[Number(stem) - 1] :
        songs.find(({ title }) => normalize(title) === normalize(stem));
      if (song) {
        next[song.title] = { file, start: 0 };
        matched++;
      }
    }
    setTracks(next);
    setMessage(`Đã ghép ${matched}/${files.length} tệp. ` +
      (matched < files.length ? 'Chọn riêng các tệp còn lại trong danh sách bên dưới.' : ''));
  }

  return (
    <>
      <button onClick={() => {
        onOpenChange(true);
        dialog.current?.showModal();
        dialog.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' });
      }}>♫ Nhạc</button>
      <dialog className={s.audioSettings} ref={dialog} aria-label="Cài đặt nhạc"
        onClose={() => onOpenChange(false)}>
        <header>
          <h2>Nhạc cho từng câu</h2>
          <button onClick={() => dialog.current?.close()}>Xong</button>
        </header>
        <div className={s.audioBody}>
          <div className={s.lengths}>
            {durations.map(n => (
              <button key={n} aria-pressed={duration === n} onClick={() => setDuration(n)}>
                {n ? n + ' giây' : 'Cả bài'}
              </button>
            ))}
          </div>
          <p>Câu chưa có bản thu sẽ dùng nhạc nền chung. Tệp chỉ phát trên máy này và cần chọn lại khi tải lại trang.</p>
          <p>Để ghép nhiều tệp, đặt tên theo tên bài hoặc số thứ tự gốc, ví dụ 01.mp3. Dùng bản beat nếu muốn giữ kín đáp án.</p>
          <label className={s.fileButton}>
            Ghép nhiều tệp
            <input type="file" multiple accept="audio/*" onChange={e => {
              attach(e.target.files);
              e.target.value = '';
            }} />
          </label>
          <p role="status">{message}</p>
          {songs.map(({ title, artist }, i) => {
            const track = tracks[title];
            return (
              <div className={s.songRow} key={title} aria-current={current === title ? 'true' : undefined}>
                <div>
                  <b>{String(i + 1).padStart(2, '0')} · {title}</b>
                  <small>{track?.file.name || artist}</small>
                </div>
                <label className={s.fileButton}>
                  {track ? 'Đổi tệp' : 'Chọn tệp'}
                  <input type="file" aria-label={'Chọn tệp cho ' + title} accept="audio/*" onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) setTracks({ ...tracks, [title]: { file, start: 0 } });
                    e.target.value = '';
                  }} />
                </label>
                {track && <div className={s.offset}>
                  <label>Bắt đầu từ giây <input type="number" min="0" value={track.start || ''}
                    placeholder="0" onChange={e => setTracks({
                      ...tracks, [title]: { ...track, start: Math.max(0, Number(e.target.value)) },
                    })} /></label>
                  <button onClick={() => setTracks({ ...tracks, [title]: undefined })}>Gỡ tệp</button>
                </div>}
              </div>
            );
          })}
        </div>
      </dialog>
    </>
  );
}

export function SongAudio({ track, duration, paused }: {
  track?: Track;
  duration: number;
  paused: boolean;
}) {
  const player = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState('');
  const start = track?.start ?? 0;
  const file = track?.file;

  useEffect(() => {
    const audio = player.current!;
    const src = file ? URL.createObjectURL(file) : background;
    audio.src = src;
    audio.volume = file ? 0.85 : 0.25;
    return () => {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      if (file) URL.revokeObjectURL(src);
    };
  }, [file]);

  useEffect(() => {
    if (paused) player.current?.pause();
  }, [paused]);

  function play(restart = false) {
    const audio = player.current!;
    if (!restart && !audio.paused) {
      audio.pause();
      return;
    }
    if (start >= audio.duration) {
      setError('Mốc bắt đầu vượt độ dài tệp. Chỉnh lại trong mục Nhạc.');
      return;
    }
    setError('');
    if (restart || audio.ended || audio.currentTime <= start ||
      (duration && audio.currentTime >= start + duration)) {
      audio.currentTime = start;
      setElapsed(0);
    }
    audio.play().catch((err: DOMException) => {
      if (err.name !== 'AbortError') setError('Không phát được nhạc. Kiểm tra tệp trong mục Nhạc.');
    });
  }

  return (
    <div className={s.audioBar}>
      <audio ref={player} preload="metadata"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={e => {
          if (start >= e.currentTarget.duration) {
            e.currentTarget.pause();
            setError('Mốc bắt đầu vượt độ dài tệp. Chỉnh lại trong mục Nhạc.');
          }
        }}
        onTimeUpdate={e => {
          const audio = e.currentTarget;
          const t = Math.max(0, audio.currentTime - start);
          setElapsed(Math.floor(t));
          if (duration && t >= duration) audio.pause();
        }}
        onError={() => setError('Không đọc được âm thanh. Kiểm tra tệp trong mục Nhạc.')}
      />
      <button onClick={() => play()} aria-pressed={playing}>
        {playing ? 'Ⅱ Dừng nhạc' : file ? '♫ Phát bài' : '♫ Nhạc nền'}
        <span>{elapsed}{duration ? '/' + duration : ''}s</span>
      </button>
      <button aria-label="Phát lại từ đầu đoạn" title="Phát lại từ đầu đoạn" onClick={() => play(true)}>↺</button>
      {error && <small role="alert">{error}</small>}
    </div>
  );
}
