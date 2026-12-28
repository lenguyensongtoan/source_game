import test from 'node:test';
import assert from 'node:assert/strict';
import agenda from '../src/data/agenda.json' with { type: 'json' };

test('guest agenda shows nine milestones in chronological order', () => {
  assert.deepEqual(
    agenda.map(({ start }) => start),
    ['18:00', '18:30', '18:55', '19:00', '19:20', '20:00', '20:50', '21:05', '21:50'],
  );
  for (const { title } of agenda) assert.ok(title.trim());
});

test('the table quiz links directly to Quiz.com', () => {
  assert.equal(agenda.find(item => item.start === '19:20')?.href, 'https://quiz.com/');
});

test('the group photo appears only once, immediately before dinner', () => {
  const dinner = agenda.findIndex(({ title }) => title.startsWith('Khai tiệc'));
  assert.ok(dinner > 0);
  assert.equal(agenda[dinner - 1].title, 'Chụp ảnh tập thể');
  assert.equal(agenda.filter(({ title }) => /chụp ảnh tập thể/i.test(title)).length, 1);
});
