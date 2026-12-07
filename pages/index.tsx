import { useCallback, useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
// Import components via relative paths because no `@` alias is configured
import Welcome from '../components/Welcome';
import Agenda from '../components/Agenda';
import MiniGameHub from '../components/MiniGameHub';
import LuckyDraw from '../components/LuckyDraw';
import MemoryWall from '../components/MemoryWall';
import MusicPlayer from '../components/MusicPlayer';

/**
 * Defines the possible sections shown on the home page. Typing this union
 * allows TypeScript to ensure the `section` state only holds one of
 * the declared values.
 */
type Section = 'welcome' | 'agenda' | 'leaderboard' | 'games' | 'lucky' | 'memory';

/**
 * The home page orchestrates the display of each section based on user
 * navigation. It also sets up page metadata and the persistent music
 * player component. Navigating to the check-in page is done via a
 * traditional link since it is a separate route.
 */
export default function Home() {
  const [section, setSection] = useState<Section>('welcome');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const router = useRouter();
  const applauseRef = useRef<HTMLAudioElement | null>(null);
  const isApplausePlayingRef = useRef<boolean>(false);
  const introRef = useRef<HTMLAudioElement | null>(null);
  const isIntroPlayingRef = useRef<boolean>(false);
  const gamingRef = useRef<HTMLAudioElement | null>(null);
  const isGamingPlayingRef = useRef<boolean>(false);
  const chaoMcRef = useRef<HTMLAudioElement | null>(null);
  const isChaoMcPlayingRef = useRef<boolean>(false);
  const musicOneRef = useRef<HTMLAudioElement | null>(null);
  const isMusicOnePlayingRef = useRef<boolean>(false);
  const musicTwoRef = useRef<HTMLAudioElement | null>(null);
  const isMusicTwoPlayingRef = useRef<boolean>(false);
  const lotoRef = useRef<HTMLAudioElement | null>(null);
  const isLotoPlayingRef = useRef<boolean>(false);

  // State to control visibility of the navigation menu when collapsed into a single button
  const [showNav, setShowNav] = useState<boolean>(false);

  /**
   * Toggle fullscreen mode. When entering fullscreen, request the browser to
   * make the entire document fullscreen. When exiting, call the exit API. The
   * header visibility is controlled by the `isFullscreen` state via inline
   * styles below.
   */
  const toggleFullscreen = () => {
    if (!isFullscreen) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen();
      } else if ((document.documentElement as any).webkitRequestFullscreen) {
        (document.documentElement as any).webkitRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if ((document as any).webkitExitFullscreen) {
        (document as any).webkitExitFullscreen();
      }
    }
    setIsFullscreen((prev) => !prev);
  };

  /**
   * Toggle the visibility of the navigation menu when using the nav button. When
   * the user clicks on the button, the menu appears; clicking again hides it.
   */
  const toggleNav = () => {
    setShowNav((prev) => !prev);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const audio = new Audio('/sounds/tieng-vo-tay.mp3');
    audio.preload = 'auto';
    applauseRef.current = audio;
    return () => {
      audio.pause();
      audio.src = '';
      applauseRef.current = null;
      isApplausePlayingRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const audio = new Audio('/sounds/mo-man-chuong-trinh.mp3');
    audio.preload = 'auto';
    introRef.current = audio;
    return () => {
      audio.pause();
      audio.src = '';
      introRef.current = null;
      isIntroPlayingRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const audio = new Audio('/sounds/gaming.mp3');
    audio.preload = 'auto';
    gamingRef.current = audio;
    return () => {
      audio.pause();
      audio.src = '';
      gamingRef.current = null;
      isGamingPlayingRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const audio = new Audio();
    audio.preload = 'auto';
    chaoMcRef.current = audio;
    return () => {
      audio.pause();
      audio.src = '';
      chaoMcRef.current = null;
      isChaoMcPlayingRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const audio = new Audio();
    audio.preload = 'auto';
    musicOneRef.current = audio;
    return () => {
      audio.pause();
      audio.src = '';
      musicOneRef.current = null;
      isMusicOnePlayingRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const audio = new Audio();
    audio.preload = 'auto';
    musicTwoRef.current = audio;
    return () => {
      audio.pause();
      audio.src = '';
      musicTwoRef.current = null;
      isMusicTwoPlayingRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const audio = new Audio('/sounds/loto.mp3');
    audio.preload = 'auto';
    lotoRef.current = audio;
    return () => {
      audio.pause();
      audio.src = '';
      lotoRef.current = null;
      isLotoPlayingRef.current = false;
    };
  }, []);

  const stopApplause = useCallback(() => {
    const audio = applauseRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    isApplausePlayingRef.current = false;
  }, []);

  const toggleApplause = useCallback(() => {
    const audio = applauseRef.current;
    if (!audio) return;
    if (isApplausePlayingRef.current) {
      stopApplause();
      return;
    }
    audio.currentTime = 0;
    audio.play().then(() => {
      isApplausePlayingRef.current = true;
    }).catch(() => {
      isApplausePlayingRef.current = false;
    });
  }, [stopApplause]);

  const stopIntro = useCallback(() => {
    const audio = introRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    isIntroPlayingRef.current = false;
  }, []);

  const toggleIntro = useCallback(() => {
    const audio = introRef.current;
    if (!audio) return;
    if (isIntroPlayingRef.current) {
      stopIntro();
      return;
    }
    audio.currentTime = 0;
    audio.play().then(() => {
      isIntroPlayingRef.current = true;
    }).catch(() => {
      isIntroPlayingRef.current = false;
    });
  }, [stopIntro]);

  const stopGaming = useCallback(() => {
    const audio = gamingRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    isGamingPlayingRef.current = false;
  }, []);

  const toggleGaming = useCallback(() => {
    const audio = gamingRef.current;
    if (!audio) return;
    if (isGamingPlayingRef.current) {
      stopGaming();
      return;
    }
    audio.currentTime = 0;
    audio.play().then(() => {
      isGamingPlayingRef.current = true;
    }).catch(() => {
      isGamingPlayingRef.current = false;
    });
  }, [stopGaming]);

  const stopChaoMc = useCallback(() => {
    const audio = chaoMcRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    isChaoMcPlayingRef.current = false;
  }, []);

  const toggleChaoMc = useCallback(() => {
    const audio = chaoMcRef.current;
    if (!audio) return;
    if (isChaoMcPlayingRef.current) {
      stopChaoMc();
      return;
    }
    const options = ['/sounds/chao-mc-1.mp3', '/sounds/chao-mc-2.mp3'];
    const nextSrc = options[Math.floor(Math.random() * options.length)];
    if (audio.src !== nextSrc) {
      audio.src = nextSrc;
    }
    audio.currentTime = 0;
    audio.play().then(() => {
      isChaoMcPlayingRef.current = true;
    }).catch(() => {
      isChaoMcPlayingRef.current = false;
    });
  }, [stopChaoMc]);

  const stopMusicOne = useCallback(() => {
    const audio = musicOneRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    isMusicOnePlayingRef.current = false;
  }, []);

  const toggleMusicOne = useCallback(() => {
    const audio = musicOneRef.current;
    if (!audio) return;
    if (isMusicOnePlayingRef.current) {
      stopMusicOne();
      return;
    }
    const options = [
      '/sounds/music-1/nhac-2.mp3',
      '/sounds/music-1/nhac-3.mp3',
      '/sounds/music-1/nhac-4.mp3',
      '/sounds/music-1/nhac-5.mp3',
      '/sounds/music-1/nhac-6.mp3',
      '/sounds/music-1/nhac-7.mp3'
    ];
    const nextSrc = options[Math.floor(Math.random() * options.length)];
    if (audio.src !== nextSrc) {
      audio.src = nextSrc;
    }
    audio.currentTime = 0;
    audio.play().then(() => {
      isMusicOnePlayingRef.current = true;
    }).catch(() => {
      isMusicOnePlayingRef.current = false;
    });
  }, [stopMusicOne]);

  const stopMusicTwo = useCallback(() => {
    const audio = musicTwoRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    isMusicTwoPlayingRef.current = false;
  }, []);

  const toggleMusicTwo = useCallback(() => {
    const audio = musicTwoRef.current;
    if (!audio) return;
    if (isMusicTwoPlayingRef.current) {
      stopMusicTwo();
      return;
    }
    const options = ['/sounds/music-2/nhac-1.mp3'];
    const nextSrc = options[Math.floor(Math.random() * options.length)];
    if (audio.src !== nextSrc) {
      audio.src = nextSrc;
    }
    audio.currentTime = 0;
    audio.play().then(() => {
      isMusicTwoPlayingRef.current = true;
    }).catch(() => {
      isMusicTwoPlayingRef.current = false;
    });
  }, [stopMusicTwo]);

  const stopLoto = useCallback(() => {
    const audio = lotoRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    isLotoPlayingRef.current = false;
  }, []);

  const toggleLoto = useCallback(() => {
    const audio = lotoRef.current;
    if (!audio) return;
    if (isLotoPlayingRef.current) {
      stopLoto();
      return;
    }
    audio.currentTime = 0;
    audio.play().then(() => {
      isLotoPlayingRef.current = true;
    }).catch(() => {
      isLotoPlayingRef.current = false;
    });
  }, [stopLoto]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      if (event.code === 'KeyV') {
        event.preventDefault();
        toggleApplause();
        return;
      }
      if (event.code === 'KeyM') {
        event.preventDefault();
        toggleIntro();
        return;
      }
      if (event.code === 'KeyG') {
        event.preventDefault();
        toggleGaming();
        return;
      }
      if (event.code === 'KeyC') {
        event.preventDefault();
        toggleChaoMc();
        return;
      }
      if (event.code === 'KeyT') {
        event.preventDefault();
        toggleMusicOne();
        return;
      }
      if (event.code === 'KeyR') {
        event.preventDefault();
        toggleMusicTwo();
        return;
      }
      if (event.code === 'KeyE') {
        event.preventDefault();
        toggleLoto();
        return;
      }

      if (event.shiftKey) {
        const key = event.key;
        if (!['F1', 'F2', 'F3', 'F4', 'F5', 'F6'].includes(key)) {
          return;
        }

        event.preventDefault();
        setShowNav(false);

        if (key === 'F1') setSection('welcome');
        if (key === 'F2') setSection('agenda');
        if (key === 'F3') setSection('games');
        if (key === 'F4') setSection('lucky');
        if (key === 'F5') setSection('memory');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router, toggleApplause, toggleIntro, toggleGaming, toggleChaoMc, toggleMusicOne, toggleMusicTwo, toggleLoto]);

  return (
    <>
      <Head>
        <title>Year End Party 2026</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Interactive Year End Party website" />
      </Head>
      <main
        className="main-stage"
      >
        {section === 'welcome' && <Welcome onToggleFullscreen={toggleFullscreen} isFullscreen={isFullscreen} />}
        {section === 'agenda' && <Agenda />}
        {section === 'games' && <MiniGameHub />}
        {section === 'lucky' && <LuckyDraw />}
        {section === 'memory' && <MemoryWall />}
      </main>
      {/* <MusicPlayer /> */}
    </>
  );
}
