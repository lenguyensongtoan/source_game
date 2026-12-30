import bank from './data/noi-tiep.json' with { type: 'json' };
import pictures from './data/duoi-hinh.json' with { type: 'json' };
import photos from './data/nhin-hinh.json' with { type: 'json' };

export const players = 3;
export const perPlayer = 15;
export const total = players * perPlayer;

export type Question = {
  category: string;
  line: string;
  image?: string;
  alt?: string;
  prompt?: string;
  hintImage?: string;
  hintAlt?: string;
  pair?: string;
};

const riddles = pictures.map(picture => ({ category: 'Đuổi hình bắt chữ', ...picture }));
const groups = [
  ...Object.entries(bank).map(([category, lines]) => ({
    count: 5,
    pool: lines.map(line => ({ category, line })),
  })),
  { count: 2, pool: riddles.filter(q => q.hintImage) },
  { count: 1, pool: riddles.filter(q => !q.hintImage) },
  { count: 2, pool: photos.map(photo => ({ category: 'Nhìn hình đoán ý', ...photo })) },
];
export const bankSize = groups.reduce((sum, group) => sum + group.pool.length, 0);

function shuffled<T>(items: T[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Some legacy photos are near-identical copies with different questions.
const identity = (q: Question) => q.pair ?? q.line;

export function deal(previous: Question[] = []) {
  const seen = new Set(previous.map(identity));
  const turns = Array.from({ length: players }, (): Question[] => []);
  for (const { pool, count } of groups) {
    const candidates = shuffled<Question>(pool).filter(q => {
      const key = identity(q);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    if (candidates.length < count * players) throw new Error('Không đủ câu hỏi cho ba lượt.');
    turns.forEach((turn, i) => turn.push(...candidates.slice(i * count, (i + 1) * count)));
  }
  return turns.flatMap(shuffled);
}

export type Match = {
  questions: Question[];
  marks: boolean[];
  phase: 'question' | 'answer' | 'handoff' | 'result';
};

export function startMatch(previous?: Question[]): Match {
  return { questions: deal(previous), marks: [], phase: 'question' };
}

export type Action = 'reveal' | 'correct' | 'wrong' | 'nextPlayer' | 'undo';

export function advance(match: Match, action: Action): Match {
  const { phase, marks } = match;
  if (action === 'undo' && marks.length) {
    return { ...match, marks: marks.slice(0, -1), phase: 'answer' };
  }
  if (phase === 'handoff' && action === 'nextPlayer') return { ...match, phase: 'question' };
  if (phase === 'question' && action === 'reveal') return { ...match, phase: 'answer' };
  if (phase !== 'answer' || (action !== 'correct' && action !== 'wrong')) return match;

  const next = [...marks, action === 'correct'];
  return {
    ...match,
    marks: next,
    phase: next.length === total ? 'result' : next.length % perPlayer === 0 ? 'handoff' : 'question',
  };
}

export function standings(names: string[], marks: boolean[]) {
  const scores = names.map((name, i) => {
    const start = i * perPlayer;
    const score = marks.slice(start, start + perPlayer).filter(Boolean).length;
    return { name: name.trim() || `Người chơi ${i + 1}`, score, index: i };
  });
  return scores.map(player => ({
    ...player,
    rank: 1 + scores.filter(other => other.score > player.score).length,
  }));
}
