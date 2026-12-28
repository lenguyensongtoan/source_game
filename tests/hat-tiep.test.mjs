import test from 'node:test';
import assert from 'node:assert/strict';
import songs from '../src/data/hat-tiep.json' with { type: 'json' };
import agenda from '../src/data/agenda.json' with { type: 'json' };

test('the music slot opens the separate sing-along page', () => {
  assert.equal(agenda.find(item => item.start === '20:00')?.href, '/hat-tiep');
});

test('twenty unique songs each have one short gap and a source', () => {
  assert.equal(songs.length, 20);
  assert.equal(new Set(songs.map(song => song.title)).size, songs.length);
  for (const song of songs) {
    assert.ok(song.artist.trim() && song.title.trim());
    assert.equal(new URL(song.source).protocol, 'https:');
    assert.ok(song.rank >= 1 && song.rank <= 50);
    assert.equal(song.line.split('\n').length, 2);
    assert.match(song.line, /^[^\[\]]*\[\S+(?: [^\s\[\]]+){1,2}\][^\[\]]*$/u);
    assert.ok(song.line.split(/\s+/).length <= 10);
  }
});
