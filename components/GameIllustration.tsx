import s from '../styles/Game.module.css';

function Ducks() {
  return (
    <svg viewBox="0 0 400 330" className={s.ducks} aria-hidden="true">
      <defs>
        <linearGradient id="gold" x2="0.3" y2="1">
          <stop stopColor="#fff9cc" />
          <stop offset=".5" stopColor="#ffd15f" />
          <stop offset="1" stopColor="#f49827" />
        </linearGradient>
        <g id="duck">
          <path d="M-55 -52Q-34 -38 -7 -49A33 33 0 1 1 48 -49C72 16 -71 24 -55 -52" fill="url(#gold)" />
          <path d="M47 -68l24 5Q66 -51 46 -55" fill="#ff8936" />
          <circle cx="30" cy="-74" r="5" fill="#132338" />
          <path d="M-35 -33q25 -2 43 4Q-20 -2 -35 -33" fill="#ffe994" />
        </g>
      </defs>
      {[2, 1, 3].map((rank, i) => (
        <g key={rank} transform={`translate(${72 + 128 * i} ${120 + rank * 40})`}>
          <use href="#duck" transform={rank === 1 ? 'scale(1.18)' : 'scale(.85)'} />
          <rect x="-61" y="6" width="122" height={192 - rank * 40} rx="9"
            fill={rank === 1 ? 'url(#gold)' : rank === 2 ? '#c8ddec' : '#e8a479'} />
          <text y="61" textAnchor="middle" fontWeight="bold" fontSize="51" fill="#0a2139">{rank}</text>
        </g>
      ))}
    </svg>
  );
}

export default function GameIllustration({ game }: { game: 'dua-vit' | 'quiz' | 'noi-tiep' | 'doan-chu' }) {
  if (game === 'dua-vit') return <Ducks />;
  if (game === 'quiz') return (
    <figure className={s.sample}>
      <figcaption>Câu hỏi mẫu</figcaption>
      <p>Một năm có bao nhiêu quý?</p>
      <div className={s.answers}>
        <span>A · 2</span><span>B · 3</span><strong>C · 4 ✓</strong><span>D · 6</span>
      </div>
    </figure>
  );
  if (game === 'noi-tiep') return (
    <figure className={s.sample}>
      <figcaption>Tục ngữ mẫu</figcaption>
      <p>Chớ thấy sóng cả<br />mà rã <strong>? ?</strong></p>
      <div>Đáp án · <strong>tay chèo</strong></div>
    </figure>
  );
  return (
    <figure className={s.sample}>
      <figcaption>Ví dụ minh họa</figcaption>
      <svg width="38%" viewBox="0 0 120 90" fill="none" stroke="currentColor" strokeWidth="5" aria-hidden="true">
        <path d="M15 24h18l8-13h36l9 13h19q8 0 8 8v42q0 8-8 8H15q-8 0-8-8V32q0-8 8-8Z" />
        <circle cx="60" cy="50" r="21" /><path d="M91 37h11" />
      </svg>
      <p>Chụp ảnh</p>
      <div>Giả vờ đưa máy ảnh lên ngắm rồi bấm nút chụp.</div>
    </figure>
  );
}
