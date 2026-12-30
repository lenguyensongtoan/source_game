import Image from 'next/image';
import { useState } from 'react';
import card from '../public/bingo-01.png';
import s from '../styles/Game.module.css';

// Cell centers in the cropped card, measured in the SVG viewBox.
const spacing = 86.5;
const lines = [
  { label: 'Hàng ngang', path: 'M2 10h16', cells: [10, 11, 12, 13, 14], numbers: [14, 21, 'FREE', 58, 65] },
  { label: 'Hàng dọc', path: 'M10 2v16', cells: [1, 6, 11, 16, 21], numbers: [27, 29, 21, 17, 28] },
  { label: 'Đường chéo', path: 'M4 4l12 12', cells: [0, 6, 12, 18, 24], numbers: [6, 29, 'FREE', 51, 62] },
];

export default function BingoExample() {
  const [line, setLine] = useState(lines[2]);
  return (
    <figure className={s.example}>
      <div className={s.card}>
        <Image src={card} alt="Thẻ Bingo số 01 của DeAI, ô FREE ở giữa" priority />
        <svg viewBox="0 0 464 668" aria-hidden="true" key={line.label}>
          {line.cells.map((cell, i) => (
            <ellipse
              key={cell}
              cx={58.5 + spacing * (cell % 5)}
              cy={209 + spacing * Math.floor(cell / 5)}
              rx="36" ry="35"
              style={{ animationDelay: `${i * 90}ms` }}
            />
          ))}
        </svg>
        <span className={s.ball} aria-hidden="true"><b>{line.numbers[0]}</b></span>
        <span className={s.ball} aria-hidden="true"><b>{line.numbers[4]}</b></span>
      </div>
      <figcaption className={s.choices} aria-label="Ví dụ đường thắng">
        {lines.map(option => (
          <button key={option.label} aria-pressed={line === option} onClick={() => setLine(option)}>
            <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
              <path d={option.path} stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
            {option.label}
          </button>
        ))}
        <span className={s.srOnly}>{line.label} gồm các ô {line.numbers.join(', ')}.</span>
      </figcaption>
    </figure>
  );
}
