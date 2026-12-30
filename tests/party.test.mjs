import test from 'node:test';
import assert from 'node:assert/strict';
import agenda from '../src/data/agenda.json' with { type: 'json' };

test('guest agenda shows seven milestones in chronological order', () => {
  assert.deepEqual(
    agenda.map(({ start }) => start),
    ['18:00', '18:30', '18:55', '19:00', '19:30', '19:50', '21:50'],
  );
  for (const { title } of agenda) assert.ok(title.trim());
});

test('the group photo appears only once, immediately before dinner', () => {
  const dinner = agenda.findIndex(({ title }) => title.startsWith('Khai tiệc'));
  assert.ok(dinner > 0);
  assert.equal(agenda[dinner - 1].title, 'Chụp ảnh tập thể');
  assert.equal(agenda.filter(({ title }) => /chụp ảnh tập thể/i.test(title)).length, 1);
});

test('individual awards and Performance precede one flexible games block with immediate prizes', () => {
  assert.equal(agenda.find(item => item.start === '19:30')?.title, 'Trao giải cá nhân & Performance');
  const games = agenda.filter(item => item.action === 'games');
  assert.equal(games.length, 1);
  assert.equal(games[0].start, '19:50');
  assert.equal(games[0].title, 'Trò chơi giao lưu');
  assert.equal(games[0].note, 'Trao giải ngay sau mỗi trò');
  assert.equal(agenda.at(-1).title, 'Bế mạc');
});
