import test from 'node:test';
import assert from 'node:assert/strict';
import agenda from '../src/data/agenda.json' with { type: 'json' };

test('guest agenda shows ten milestones in chronological order', () => {
  assert.deepEqual(
    agenda.map(({ start }) => start),
    ['18:00', '18:30', '18:55', '19:00', '19:10', '19:45', '20:30', '20:45', '21:05', '21:50'],
  );
  for (const { title } of agenda) assert.ok(title.trim());
});

test('the table quiz links directly to Quiz.com', () => {
  assert.equal(agenda.find(item => item.start === '19:10')?.href, 'https://quiz.com/');
});

test('the group photo appears only once, immediately before dinner', () => {
  const dinner = agenda.findIndex(({ title }) => title.startsWith('Khai tiệc'));
  assert.ok(dinner > 0);
  assert.equal(agenda[dinner - 1].title, 'Chụp ảnh tập thể');
  assert.equal(agenda.filter(({ title }) => /chụp ảnh tập thể/i.test(title)).length, 1);
});

test('the duck race and its prizes appear once, between charades and the awards ceremony', () => {
  const race = agenda.filter(({ title }) => /đua vịt/i.test(title));
  assert.equal(agenda.at(-4).title, 'Đoán chữ qua hành động');
  assert.deepEqual(race, [agenda.at(-3)]);
  assert.equal(agenda.at(-2).title, 'Trao giải');
  assert.equal(race[0].start, '20:45');
  assert.match(race[0].title, /trao giải Top 3/);
  assert.equal(race[0].href, 'https://randomduckrace.com/vi/');
  assert.equal(agenda.at(-1).title, 'Bế mạc');
});
