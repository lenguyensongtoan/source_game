import test from 'node:test';
import assert from 'node:assert/strict';
import agenda from '../src/data/agenda.json' with { type: 'json' };

test('guest agenda shows eight milestones in chronological order', () => {
  assert.deepEqual(
    agenda.map(({ start }) => start),
    ['18:00', '18:30', '19:00', '19:20', '20:00', '20:50', '21:05', '21:50'],
  );
  for (const { title } of agenda) assert.ok(title.trim());
});
