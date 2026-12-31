import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BingoAudio } from '../components/GameAudio';
import BingoExample from '../components/BingoExample';
import CharadesTimer from '../components/CharadesTimer';
import { minutesPerTeam, perTeam } from '../src/doan-chu';
import GameIllustration from '../components/GameIllustration';
import Icon from '../components/Icon';
import Logo from '../components/Logo';
import NightSky from '../components/NightSky';
import s from '../styles/Game.module.css';

const games = [
  {
    id: 'bingo',
    title: 'Bingo',
    steps: [
      <>Mỗi người nhận <strong>một thẻ</strong>. Ô <strong>FREE</strong> ở giữa đã được tính sẵn.</>,
      <>MC đọc mỗi số hai lần. Nếu có số đó trên thẻ, hãy <strong>khoanh tròn</strong> lại.</>,
      <>Đủ <strong>5 ô</strong> trên một hàng ngang, dọc hoặc chéo, hô <strong>“BINGO!”</strong> và giơ thẻ để MC kiểm tra.</>,
    ],
  },
  {
    id: 'quiz',
    title: 'Quiz tại bàn',
    steps: [
      <>Mỗi người dùng điện thoại <strong>quét mã QR</strong> trên màn hình để vào phòng chơi.</>,
      <>Đọc từng câu hỏi và chọn đáp án trên <strong>điện thoại của mình</strong>.</>,
      <>Kết thúc Quiz, <strong>3 người có điểm cao nhất</strong> sẽ nhận quà.</>,
    ],
    href: 'https://quiz.com/',
    action: 'Mở Quiz.com',
  },
  {
    id: 'noi-tiep',
    title: 'Nói tiếp nào!',
    steps: [
      <><strong>3 người</strong> thi cá nhân. Mỗi người trả lời <strong>15 câu liên tiếp</strong> rồi chuyển lượt.</>,
      <>Mỗi lượt có <strong>5 câu ca dao, 5 câu tục ngữ</strong>, 3 câu Đuổi hình bắt chữ và 2 câu Nhìn hình đoán ý.</>,
      <>Mỗi câu đúng được <strong>1 điểm</strong>. Những người cùng đạt điểm cao nhất đều thắng.</>,
    ],
    href: '/noi-tiep',
    action: 'Mở Nói tiếp nào!',
  },
  {
    id: 'doan-chu',
    title: 'Đoán chữ',
    steps: [
      <>Chia thành <strong>3 đội</strong>, mỗi đội <strong>2 người</strong>. Người đoán quay lưng với màn hình.</>,
      <>Người diễn xem từ khóa rồi dùng <strong>cử chỉ và nét mặt</strong> để gợi ý, không được nói.</>,
      <>Mỗi đội có <strong>{minutesPerTeam} phút</strong> để đoán <strong>{perTeam} từ khóa</strong>. Đội đoán đúng nhiều nhất thắng.</>,
    ],
  },
  {
    id: 'dua-vit',
    title: 'Đua vịt',
    steps: [
      <>Mỗi người có <strong>một chú vịt</strong> mang tên mình. Kiểm tra tên trước khi xuất phát.</>,
      <>Khi MC cho xuất phát, vịt sẽ <strong>tự bơi</strong>. Cả bàn cùng cổ vũ nhé!</>,
      <>Chủ nhân của <strong>3 chú vịt về đích đầu tiên</strong> nhận giải ngay sau cuộc đua.</>,
    ],
    href: 'https://randomduckrace.com/vi/',
    action: 'Mở đường đua',
  },
] as const;

export default function Game() {
  const [index, setIndex] = useState(0);
  const [full, setFull] = useState(false);
  const game = games[index];

  useEffect(() => {
    function currentIndex() {
      const selected = location.hash === '#hat-tiep' ? 'noi-tiep' : location.hash.slice(1);
      return Math.max(0, games.findIndex(({ id }) => id === selected));
    }
    function selectGame() {
      setIndex(currentIndex());
      window.scrollTo(0, 0);
    }
    function onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const delta = event.key === 'ArrowRight' ? 1 : -1;
      location.hash = games[(currentIndex() + delta + games.length) % games.length].id;
    }
    function onFullscreen() { setFull(Boolean(document.fullscreenElement)); }
    selectGame();
    window.addEventListener('hashchange', selectGame);
    window.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onFullscreen);
    return () => {
      window.removeEventListener('hashchange', selectGame);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onFullscreen);
    };
  }, []);

  return (
    <>
      <Head><title>Luật chơi {game.title} · DeAI</title></Head>
      <main className={`stage ${s.stage}`}>
        <NightSky />
        <header className={s.header}>
          <Link href="/" className="brand" aria-label="Về màn chào mừng"><Logo /></Link>
          <nav aria-label="Chọn trò chơi">
            {games.map(({ id, title }) => (
              <a key={id} href={`#${id}`} aria-current={game.id === id ? 'page' : undefined}>
                <Icon name={id} /> {title}
              </a>
            ))}
          </nav>
          <button
            className="fullscreen"
            aria-label={full ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
            onClick={() => full ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()}
          >
            <Icon name={full ? 'exit' : 'expand'} />
          </button>
        </header>
        <section className={s.slide}>
          <CharadesTimer visible={game.id === 'doan-chu'}>
            <div className={s.rules} aria-live="polite" aria-atomic="true">
              <div className={s.label}>Luật chơi</div>
              <h1>{game.title}</h1>
              <ol>
                {game.steps.map((step, i) => <li key={i}><span>{step}</span></li>)}
              </ol>
              {game.id === 'bingo' && <BingoAudio className={`primary ${s.launch}`} />}
              {game.id === 'doan-chu' && (
                <p className={s.exampleNote}>Mỗi lượt có 4 câu dễ, 4 câu vừa và 2 câu khó. Mỗi từ đoán đúng được 1 điểm.</p>
              )}
              {'href' in game && (
                <a className={`primary ${s.launch}`} href={game.href} target="_blank" rel="noopener noreferrer">
                  {game.action} <Icon name="external" />
                </a>
              )}
            </div>
          </CharadesTimer>
          {game.id === 'bingo' && <BingoExample />}
          {game.id !== 'bingo' && game.id !== 'doan-chu' && <GameIllustration game={game.id} />}
        </section>
      </main>
    </>
  );
}
