import { readFileSync } from 'node:fs';
import pictures from '../src/data/duoi-hinh.json' with { type: 'json' };
import photos from '../src/data/nhin-hinh.json' with { type: 'json' };
import test from 'node:test';
import assert from 'node:assert/strict';
import agenda from '../src/data/agenda.json' with { type: 'json' };
import bank from '../src/data/noi-tiep.json' with { type: 'json' };
import { advance, bankSize, deal, standings, startMatch } from '../src/noi-tiep.ts';

test('the agenda opens the new game at 20:00', () => {
  const slot = agenda.find(item => item.start === '20:00');
  assert.equal(slot.href, '/noi-tiep');
  assert.match(slot.title, /Nói tiếp nào!/);
});

test('common ca dao and proverbs each have one short, nonempty answer', () => {
  const lines = Object.values(bank).flat();
  assert.deepEqual(Object.keys(bank), ['Ca dao', 'Tục ngữ']);
  assert.ok(lines.length >= 100);
  assert.equal(new Set(lines.map(line => line.replace(/\[.*?\]/g, '?'))).size, lines.length);
  for (const line of lines) {
    assert.match(line, /^[^\[\]]+\[\S+(?: [^\s\[\]]+){0,3}\][^\[\]]*$/u);
    assert.ok(line.split('\n').length <= 2);
  }
});

test('every picture has an answer, a clue and a local WebP, with no duplicate answers', () => {
  const lines = Object.values(bank).flat().map(line => line.replace(/[\[\]]/g, ''));
  const normalize = line => line.toLowerCase().replace(/[^\p{L}]/gu, '');
  const all = [...lines, ...pictures.map(q => q.line), ...photos.map(q => q.line)];
  assert.equal(new Set(all.map(normalize)).size, bankSize);
  for (const q of [...pictures, ...photos]) {
    assert.ok(q.line.trim() && q.alt.trim() && q.image);
    for (const src of [q.image, q.hintImage].filter(Boolean)) {
      const file = readFileSync(new URL('../public' + src, import.meta.url));
      assert.equal(file.toString('ascii', 8, 12), 'WEBP');
    }
  }
  assert.ok(photos.every(q => q.prompt.trim()));
  assert.equal(photos.length, 23);
  assert.equal(pictures.length, 36);
});

test('three balanced turns of 15, no repeated question or matching photo on replay', () => {
  let previous = [];
  for (let trial = 0; trial < 15; trial++) {
    const questions = deal(previous);
    assert.equal(questions.length, 45);
    const lines = [...questions, ...previous].map(q => q.pair ?? q.line);
    assert.equal(new Set(lines).size, lines.length);
    for (const start of [0, 15, 30]) {
      const turn = questions.slice(start, start + 15);
      assert.equal(turn.filter(q => q.category === 'Đuổi hình bắt chữ').length, 3);
      assert.equal(turn.filter(q => q.hintImage).length, 2);
      assert.equal(turn.filter(q => q.category === 'Nhìn hình đoán ý').length, 2);
      for (const category of Object.keys(bank)) {
        assert.equal(turn.filter(q => q.category === category).length, 5);
      }
    }
    previous = questions;
  }
});

test('reveal before scoring, hand off after 15 and 30, rank after 45, allow corrections', () => {
  let match = startMatch();
  for (let i = 0; i < 45; i++) {
    assert.equal(match.phase, 'question');
    assert.equal(advance(match, 'correct'), match);
    match = advance(advance(match, 'reveal'), i >= 15 ? 'correct' : 'wrong');
    assert.equal(match.marks.length, i + 1);
    assert.equal(advance(match, 'wrong'), match);
    if (i === 14 || i === 29) {
      assert.equal(match.phase, 'handoff');
      assert.equal(advance(match, 'reveal'), match);
      const undo = advance(match, 'undo');
      assert.equal(undo.phase, 'answer');
      assert.equal(undo.marks.length, i);
      match = advance(match, 'nextPlayer');
    }
  }
  assert.equal(match.phase, 'result');
  const names = ['', 'B', 'C'];
  const scores = standings(names, match.marks);
  assert.equal(scores[0].name, 'Người chơi 1');
  assert.deepEqual(scores.map(s => s.rank), [3, 1, 1]);
  match = advance(advance(match, 'undo'), 'wrong');
  assert.equal(match.phase, 'result');
  assert.deepEqual(standings(names, match.marks).map(s => s.score), [0, 15, 14]);
  assert.deepEqual(standings(names, match.marks).map(s => s.rank), [3, 1, 2]);
});
