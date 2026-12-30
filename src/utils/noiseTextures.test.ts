import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDeckleClipPath, getNoiseBackgroundImage } from './noiseTextures';

test('buildDeckleClipPath generates a valid deterministic polygon around perimeter', () => {
  const a = buildDeckleClipPath(8, 0.7);
  const b = buildDeckleClipPath(8, 0.7);
  assert.equal(a, b);
  assert.ok(a.startsWith('polygon(') && a.endsWith(')'));
  const pairs = a.slice(8, -1).split(',');
  assert.equal(pairs.length, 32);
});

test('getNoiseBackgroundImage returns empty string safely outside browser', () => {
  assert.equal(getNoiseBackgroundImage('film'), '');
  assert.equal(getNoiseBackgroundImage('parchmentFiber'), '');
});
