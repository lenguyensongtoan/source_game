import bank from './data/doan-chu.json' with { type: 'json' };

export const minutesPerTeam = 3;
export const duration = minutesPerTeam * 60_000;
export const perTeam = 10;
type Card = { word: string; level: keyof typeof bank };
export type Turn = { cards: Card[]; marks: boolean[]; remaining: number };

export function readyTeams(): Turn[] {
  return Array.from({ length: 3 }, () => ({ cards: [], marks: [], remaining: duration }));
}

function shuffle<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function drawCards(excluded: string[]): Card[] {
  const used = new Set(excluded);
  function draw(level: Card['level'], count: number) {
    const candidates = shuffle(bank[level].filter(word => !used.has(word)));
    if (candidates.length < count) throw new Error('Không đủ từ khóa cho lượt chơi.');
    return candidates.slice(0, count).map(word => ({ word, level }));
  }
  const easy = draw('Dễ', 4);
  const medium = draw('Vừa', 4);
  const hard = draw('Khó', 2);
  return [
    easy[0], ...shuffle([easy[1], medium[0], medium[1], hard[0]]),
    ...shuffle([...easy.slice(2), ...medium.slice(2), hard[1]]),
  ];
}

export const score = (turn: Turn) => turn.marks.filter(Boolean).length;
export const finished = (turn: Turn) => turn.remaining === 0 || turn.marks.length === perTeam;

export function mark(turn: Turn, correct: boolean, remaining: number): Turn {
  if (finished(turn) || !turn.cards.length) return turn;
  if (remaining <= 0) return { ...turn, remaining: 0 };
  return { ...turn, remaining, marks: [...turn.marks, correct] };
}

export function winners(teams: Turn[]) {
  if (!teams.every(finished)) return [];
  const best = Math.max(...teams.map(score));
  return teams.flatMap((turn, i) => score(turn) === best ? [i + 1] : []);
}
