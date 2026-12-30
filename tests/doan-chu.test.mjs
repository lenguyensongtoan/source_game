import test from 'node:test';
import assert from 'node:assert/strict';
import bank from '../src/data/doan-chu.json' with { type: 'json' };
import { drawCards, duration, finished, mark, readyTeams, score, winners } from '../src/doan-chu.ts';

test('charades bank has at least 300 distinct, non-empty prompts', () => {
  const words = Object.values(bank).flat().map(word => word.trim().toLocaleLowerCase('vi'));
  assert.ok(words.length >= 300);
  assert.ok(words.every(Boolean));
  assert.equal(new Set(words).size, words.length);
});

test('each half contains two easy, two medium and one hard card, without repeats across teams or on replay', () => {
  const used = [];
  for (let round = 0; round < 2; round++) {
    for (let team = 0; team < 3; team++) {
      const cards = drawCards(used);
      assert.equal(cards.length, 10);
      assert.equal(cards[0].level, 'Dễ');
      for (const half of [cards.slice(0, 5), cards.slice(5)]) {
        assert.deepEqual(half.map(c => c.level).sort(), ['Dễ', 'Dễ', 'Khó', 'Vừa', 'Vừa']);
      }
      used.push(...cards.map(c => c.word));
    }
  }
  assert.equal(new Set(used).size, 60);
});

test('skips consume a card, late answers do not score, and ties are announced only after all teams finish', () => {
  const teams = readyTeams();
  assert.equal(teams.length, 3);
  assert.equal(duration, 180000);
  const start = { ...teams[0], cards: drawCards([]) };
  teams[0] = mark(start, true, 1000);
  teams[0] = mark(teams[0], true, -1);
  assert.ok(finished(teams[0]));
  assert.equal(score(teams[0]), 1);
  teams[1] = mark(start, true, 120000);
  for (let i = 0; i < 9; i++) teams[1] = mark(teams[1], false, 100000 - i * 1000);
  assert.ok(finished(teams[1]));
  assert.equal(mark(teams[1], true, 80000), teams[1]);
  assert.deepEqual(winners(teams), []);
  teams[2] = mark(start, true, 0);
  assert.deepEqual(winners(teams), [1, 2]);
  teams[1] = { ...teams[1], marks: Array(10).fill(true) };
  assert.deepEqual(winners(teams), [2]);
});
