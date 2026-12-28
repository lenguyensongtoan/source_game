import { memo, useEffect, useRef } from 'react';

// Draw once per resize. A fixed seed keeps the skyline and bursts still during navigation.
function paint(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  ctx.scale(ratio, ratio);
  const shore = h * 0.84;
  const unit = Math.min(w / 1400, h / 840);
  let seed = 702;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dot = (x: number, y: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  function glow(x: number, y: number, r: number, color: string) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  ['#030e21', '#071a35', '#0d3156', '#196980', '#efa256', '#0c3852', '#041225'].forEach((c, i) =>
    bg.addColorStop([0, 0.35, 0.61, 0.78, 0.841, 0.86, 1][i], c),
  );
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'lighter';
  glow(w * 0.5, shore, w * 0.36, '#1b425c68');
  for (let i = 0; i < (w * h) / 780; i++) {
    const x = rand() * w,
      y = rand() * shore,
      r = rand() ** 4 * 1.1 + 0.22;
    ctx.globalAlpha = rand() * 0.75 + 0.1;
    dot(x, y, r, i % 3 ? '#ffda90' : '#cbf5ff');
    if (r > 1) glow(x, y, 7, '#ffb3396b');
    if (i % 51 === 0) {
      ctx.fillRect(x - 0.45, y - 5, 0.9, 10);
      ctx.fillRect(x - 3.5, y - 0.45, 7, 0.9);
    }
  }
  function burst(x: number, y: number, size: number, tint: string) {
    ctx.globalAlpha = 1;
    glow(x, y, size, tint + '22');
    const count = size > 100 ? 145 : 77;
    for (let i = 0; i < count; i++) {
      const angle = ((i + rand()) * Math.PI * 2) / count;
      const length = size * (0.26 + rand() ** 0.45 * 0.74);
      const dx = Math.cos(angle) * length,
        dy = Math.sin(angle) * length;
      const width = (rand() * 0.9 + 0.45) * Math.min(1, 0.35 + size / 140);
      const color = i % 4 ? tint : '#ffedc5';
      const start = rand() * 0.38;
      for (let t = start; t < 1; t += 0.008 + rand() * 0.019) {
        const px = x + dx * t,
          py = y + dy * t + size * 0.28 * t * t;
        ctx.globalAlpha = (0.18 + rand() * 0.82) * Math.min(1, (t - start) * 4);
        dot(px, py, width * (rand() * 0.8 + 0.25), color);
        if (t > 0.97) glow(px, py, 5, color + '9a');
      }
    }
    ctx.globalAlpha = 1;
    glow(x, y, size * 0.14, tint + '66');
  }
  const scale = Math.min(w * 0.14, h * 0.215);
  if (w / h < 1.18) {
    burst(0.1 * w, 0.223 * h, scale, '#ffa035');
    burst(0.923 * w, 0.206 * h, scale * 0.84, '#ffb449');
    burst(0.89 * w, 0.655 * h, scale * 0.65, '#63d9ed');
    burst(0.067 * w, 0.69 * h, scale * 0.6, '#ffb449');
  } else {
    burst(0.14 * w, 0.323 * h, scale, '#ffa035');
    burst(0.202 * w, 0.55 * h, scale * 0.4, '#63d9ed');
    burst(0.845 * w, 0.36 * h, scale * 0.92, '#ffac4f');
    burst(0.737 * w, 0.227 * h, scale * 0.42, '#ffbb5a');
    burst(0.963 * w, 0.555 * h, scale * 0.54, '#60ceea');
  }
  ctx.globalCompositeOperation = 'source-over';
  // Distant ridges, windows, bridge cables and their reflections.
  for (let layer = 0; layer < 3; layer++) {
    ctx.fillStyle = ['#14446391', '#0c3352cd', '#0b2744'][layer];
    let noise = 0;
    for (let x = 0; x < w; x += 2) {
      noise = noise * 0.965 + rand() * 4 - 2;
      const height =
        (18 + Math.abs((2 * x) / w - 1) * 110 + Math.sin(x * 0.034 + layer) * 11 + noise) *
        unit *
        (1 - layer * 0.24);
      ctx.fillRect(x, shore - height, 2, height + 1);
    }
  }
  const reflection = (x: number, length: number, color: string) => {
    for (let i = 0; i < 42; i++) {
      const t = rand() ** 2;
      ctx.globalAlpha = (1 - t) * rand() * 0.76;
      ctx.fillStyle = color;
      ctx.fillRect(
        x + (rand() - 0.5) * (5 + t * 24),
        shore + t * length,
        rand() * (3 + t * 18),
        0.7 + rand(),
      );
    }
    ctx.globalAlpha = 1;
  };
  for (let layer = 0; layer < 2; layer++) {
    for (let x = 0; x < w; ) {
      const a = Math.abs((2 * x) / w - 1);
      const width = (8 + rand() * 26) * unit + 2;
      const height = (9 + rand() ** 2 * (26 + a ** 2 * 166)) * (1 - layer * 0.45) * unit;
      const y = shore - height;
      ctx.fillStyle = layer ? '#051425' : '#0b233b';
      ctx.fillRect(x, y, width, height);
      if (height > 80 * unit) {
        ctx.fillRect(x + width * 0.15, y - 6, width * 0.7, 6);
        ctx.fillRect(x + width * 0.5, y - 19, 1, 14);
        dot(x + width * 0.5, y - 19, 1, '#ff7850');
      }
      const accent = rand() > 0.5 ? '#ffcb78' : '#77dfef';
      if (rand() > 0.6) ctx.fillStyle = accent;
      ctx.fillRect(x, y, width, 1);
      for (let j = x + 2; j < x + width - 2; j += 4)
        for (let k = y + 4; k < shore; k += 5) {
          if (rand() > 0.5) continue;
          ctx.globalAlpha = rand() * 0.8;
          ctx.fillStyle = rand() > 0.7 ? '#fff0c5' : accent;
          ctx.fillRect(j, k, 2, 2);
        }
      ctx.globalAlpha = 1;
      reflection(x, rand() * h * 0.19, accent);
      x += width + rand() * 3;
    }
  }
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < Math.min(420, w * 0.39); i++) {
    const x = rand() * w,
      y = shore - rand() * 10;
    const c = i % 4 ? '#ffac40' : '#8deaff';
    dot(x, y, rand() + 0.45, c);
    glow(x, y, 6, c + '7a');
    if (i % 6 === 0) reflection(x, rand() * h * 0.16, c);
  }
  for (const center of [0.235, 0.765]) {
    const x = w * center,
      y = shore - 17 * unit;
    ctx.strokeStyle = '#ffbc60';
    ctx.lineWidth = 2 * unit;
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 16; i++) {
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.moveTo(x, y - (98 - i * 3.5) * unit);
        ctx.lineTo(x + dir * (153 - i * 9) * unit, y);
        ctx.lineWidth = 0.75 * unit;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffd387';
    ctx.fillRect(x - 2 * unit, y - 108 * unit, 4 * unit, 125 * unit);
    ctx.fillRect(x - 215 * unit, y, 430 * unit, 2 * unit);
    glow(x, y - 108 * unit, 12, '#ff9e32');
    reflection(x, h * 0.18, '#ffb650');
  }
  for (let i = 0; i < Math.min(1500, w * 1.5); i++) {
    ctx.globalAlpha = rand() * 0.25;
    ctx.fillStyle = i % 3 ? '#4689ab' : '#ffc558';
    ctx.fillRect(rand() * w, shore + rand() * h * 0.16, rand() * w * 0.019, rand() + 0.2);
  }
}

export default memo(function NightSky() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const observer = new ResizeObserver(() => paint(canvas));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);
  return <canvas ref={ref} className="sky" aria-hidden="true" />;
});
