import Head from 'next/head';
import { useEffect, useRef, useState } from 'react';
import Agenda from '../components/Agenda';
import Icon from '../components/Icon';
import LiveTopThree from '../components/LiveTopThree';
import Logo from '../components/Logo';
import NightSky from '../components/NightSky';
import Welcome from '../components/Welcome';

const videoSrc = '/videos/deai-2026-web.mp4';
const sections = [
  { id: 'welcome', title: 'Chào mừng', key: 'F1' },
  { id: 'agenda', title: 'Lịch trình', key: 'F2' },
  { id: 'video', title: 'Video', key: 'F3' },
] as const;
type Screen = (typeof sections)[number]['id'];

export default function Home() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [full, setFull] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const [videoState, setVideoState] = useState<'cover' | 'playing' | 'error'>('cover');

  function show(next: Screen) {
    setScreen(next);
    if (next === 'video') return;
    setVideoState('cover');
    const player = video.current;
    if (!player) return;
    player.pause();
    if (player.currentTime) player.currentTime = 0;
  }

  function playVideo() {
    const player = video.current;
    if (!player) return;
    if (player.error) player.load();
    setVideoState('playing');
    player.play().catch((error: DOMException) => {
      if (error.name !== 'AbortError') setVideoState('error');
    });
  }

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (document.querySelector('dialog[open]')) return;
      if (!event.shiftKey || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
      const section = sections.find(({ key }) => key === event.key);
      if (!section) return;
      event.preventDefault();
      show(section.id);
    }
    const changed = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', changed);
    window.addEventListener('keydown', handleShortcut);
    return () => {
      document.removeEventListener('fullscreenchange', changed);
      window.removeEventListener('keydown', handleShortcut);
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  return (
    <>
      <Head>
        <title>DeAI · Một năm cùng nhau</title>
        <meta name="description" content="DeAI Year End Party · 18:00 – 22:00" />
      </Head>
      <main className={'stage ' + screen + '-view' + (full ? ' full' : '')}>
        <NightSky />
        <header className="stage-head">
          <button className="brand" onClick={() => show('welcome')} aria-label="DeAI · Về màn hình chào">
            <Logo />
          </button>
          <nav aria-label="Chương trình">
            {sections.map(({ id, title, key }) => (
              <button
                key={id}
                title={'Shift + ' + key}
                aria-current={screen === id ? 'page' : undefined}
                onClick={() => show(id)}
              >
                {title}
              </button>
            ))}
            <a href="/game" target="_blank" rel="noopener noreferrer" title="Mở luật chơi trong tab mới">
              Luật chơi
            </a>
          </nav>
          <div className="stage-controls">
            <button
              className="fullscreen"
              title={full ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
              onClick={() =>
                full ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()
              }
            >
              <Icon name={full ? 'exit' : 'expand'} />
            </button>
            <LiveTopThree visible={screen === 'welcome'} />
          </div>
        </header>
        {screen === 'welcome' && <Welcome />}
        {screen === 'agenda' && <Agenda />}
        <section className="stage-content video" hidden={screen !== 'video'}>
          <video
            ref={video}
            src={videoSrc}
            aria-label="Video tổng kết DeAI 2026"
            preload="metadata"
            controls={videoState === 'playing'}
            playsInline
            hidden={videoState !== 'playing'}
            onEnded={() => show('welcome')}
            onError={() => setVideoState('error')}
          />
          {videoState !== 'playing' && (
            <div className="video-cover">
              <div className="eyebrow">DeAI · Video tổng kết</div>
              <h1>
                Một năm <em>cùng nhau</em>
              </h1>
              {videoState === 'error' && <p role="alert">Không phát được video tổng kết.</p>}
              <button className="primary" onClick={playVideo}>
                <Icon name="play" />
                {videoState === 'error' ? 'Thử lại' : 'Phát video'}
              </button>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
