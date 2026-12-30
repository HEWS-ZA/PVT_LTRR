import test from 'node:test';
import assert from 'node:assert/strict';
import { isTurnLine, splitSignatureLines, prefersReducedMotion } from './motion';

test('isTurnLine identifies "Now come closer." case-insensitively with whitespace trimming', () => {
  assert.equal(isTurnLine('Now come closer.'), true);
  assert.equal(isTurnLine('  now come closer.  '), true);
  assert.equal(isTurnLine('Sweet cheeks,'), false);
  assert.equal(isTurnLine('No rush. We\'re not catching a taxi.'), false);
});

test('splitSignatureLines separates salutation from name for letter-by-letter reveal', () => {
  assert.deepEqual(splitSignatureLines('Yours,\nby.Hews'), {
    salutation: 'Yours,',
    name: 'by.Hews',
  });
  assert.deepEqual(splitSignatureLines('by.Hews'), {
    salutation: '',
    name: 'by.Hews',
  });
});

test('prefersReducedMotion defaults safely to true in non-browser environment', () => {
  assert.equal(prefersReducedMotion(), true);
});
