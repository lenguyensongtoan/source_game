import { useLayoutEffect, useRef, useState } from 'react';
import Icon from './Icon';

// Start playback in the commit triggered by the MC's click. Keep the same
// element between questions so the backing track never starts over mid-turn.
function useLoop(src: string, active: boolean, volume: number, preload: 'auto' | 'metadata' = 'auto') {
  const ref = useRef<HTMLAudioElement>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useLayoutEffect(() => {
    const audio = ref.current;
    if (!audio || !active) return;
    let cancelled = false;
    if (audio.error) audio.load();
    audio.volume = volume;
    audio.play().then(
      () => { if (!cancelled) setFailed(false); },
      () => { if (!cancelled) setFailed(true); },
    );
    return () => {
      cancelled = true;
      audio.pause();
    };
  }, [src, active, volume, attempt]);

  return {
    element: <audio ref={ref} src={src} preload={preload} loop />,
    failed: active && failed,
    retry: () => setAttempt(n => n + 1),
  };
}

type TimedAudioProps = {
  ticking: boolean;
  music?: boolean;
  compact?: boolean;
};

export function TimedAudio({ ticking, music = ticking, compact }: TimedAudioProps) {
  const [enabled, setEnabled] = useState(true);
  const backing = useLoop('/sounds/gaming.mp3', enabled && music, 0.18);
  const clock = useLoop('/sounds/dong-ho-tich-tac.mp3', enabled && ticking, 0.60);
  const failed = backing.failed || clock.failed;
  const label = failed ? 'Thử lại âm thanh' : enabled ? 'Tắt âm' : 'Bật âm';

  function toggle() {
    if (backing.failed) backing.retry();
    if (clock.failed) clock.retry();
    if (!failed) setEnabled(!enabled);
  }

  return (
    <>
      {backing.element}
      {clock.element}
      <button type="button" onClick={toggle} aria-label={label} title={label}>
        <Icon name={failed ? 'reset' : enabled ? 'sound' : 'muted'} />
        {!compact && label}
      </button>
    </>
  );
}

export function BingoAudio({ className }: { className: string }) {
  const [state, setState] = useState<'ready' | 'playing' | 'paused'>('ready');
  const playing = state === 'playing';
  const track = useLoop('/sounds/loto.mp3', playing, 0.45, 'metadata');

  return (
    <>
      {track.element}
      <button type="button" className={className} onClick={() => {
        if (track.failed) return track.retry();
        setState(playing ? 'paused' : 'playing');
      }}>
        <Icon name={track.failed ? 'reset' : playing ? 'pause' : 'play'} />
        {track.failed ? 'Thử lại nhạc lô tô' : playing ? 'Tạm dừng nhạc' : state === 'paused' ? 'Tiếp tục nhạc' : 'Bắt đầu Bingo'}
      </button>
    </>
  );
}
