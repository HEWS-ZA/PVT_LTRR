import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateNickname,
  interpolateNickname,
  parseInlineSegments,
  parseParagraphLines,
  computeSignatureDelayMs,
} from './letterParser';
import { LETTER_CONTENT } from '../letter';

test('validateNickname rejects empty or whitespace-only input', () => {
  assert.deepEqual(validateNickname(''), { valid: false, error: 'it slipped out, put it back in' });
  assert.deepEqual(validateNickname('   \t\n '), { valid: false, error: 'it slipped out, put it back in' });
});

test('validateNickname rejects any name other than Princess', () => {
  assert.deepEqual(validateNickname('Elena'), { valid: false, error: "That's not what I call you." });
  assert.deepEqual(validateNickname('Prince'), { valid: false, error: "That's not what I call you." });
  assert.deepEqual(validateNickname('Princessa'), { valid: false, error: "That's not what I call you." });
  assert.deepEqual(validateNickname('my princess'), { valid: false, error: "That's not what I call you." });
});

test('validateNickname accepts only Princess (trimmed and case-insensitive)', () => {
  assert.deepEqual(validateNickname('Princess'), { valid: true, nickname: 'Princess' });
  assert.deepEqual(validateNickname('  princess  '), { valid: true, nickname: 'Princess' });
  assert.deepEqual(validateNickname('PRINCESS'), { valid: true, nickname: 'Princess' });
});

test('interpolateNickname replaces all {nickname} tokens case-insensitively', () => {
  const output = interpolateNickname('Hello {nickname}, yes {NICKNAME}.', '  Camille ');
  assert.equal(output, 'Hello Camille, yes Camille.');
});

test('parseInlineSegments extracts text and all supported ink icon tokens including [drop] alias', () => {
  const segments = parseInlineSegments(
    'Start [heart] middle [tulip] [lily] [raindrop] [drop] [sweat] end.'
  );
  assert.deepEqual(segments, [
    { type: 'text', value: 'Start ' },
    { type: 'icon', icon: 'heart' },
    { type: 'text', value: ' middle ' },
    { type: 'icon', icon: 'tulip' },
    { type: 'text', value: ' ' },
    { type: 'icon', icon: 'lily' },
    { type: 'text', value: ' ' },
    { type: 'icon', icon: 'raindrop' },
    { type: 'text', value: ' ' },
    { type: 'icon', icon: 'raindrop' },
    { type: 'text', value: ' ' },
    { type: 'icon', icon: 'sweat' },
    { type: 'text', value: ' end.' },
  ]);
});

test('parseParagraphLines produces non-empty rhythmic lines for all three shipped paragraphs', () => {
  LETTER_CONTENT.paragraphs.forEach((rawParagraph, index) => {
    const lines = parseParagraphLines(rawParagraph, 'Elena', index);
    assert.ok(lines.length >= 3, `Paragraph ${index + 1} should have at least 3 rhythmic lines`);
    const joinedText = lines
      .flatMap((l) => l.segments)
      .filter((s) => s.type === 'text')
      .map((s) => s.value)
      .join(' ');
    assert.equal(joinedText.includes('{nickname}'), false, 'Should interpolate {nickname}');
    assert.equal(joinedText.includes('PASTE YOUR OWN'), false, 'Should not leak prompt placeholder');
  });
});

test('letter content matches the exact provided copy verbatim with no added tokens', () => {
  const fullRenderedText = [
    ...LETTER_CONTENT.paragraphs.map((p) => p.trim()),
    LETTER_CONTENT.signature.trim(),
  ].join('\n\n');

  const expectedExact = `Sweet cheeks,

Askies, nana. This letter was meant to arrive with your flowers, and it's late. I won't give you a long story. Just know I didn't forget you, and I didn't forget what I promised.

So sit nicely. Put some jazz on, the good local kind, and give me a few minutes.

I see you. I see the effort you put in, even the small things you think go unnoticed. The way you make time when you're tired. The way you still ask how I am when you've had a long day yourself. I don't take it lightly. I appreciate you, shame, more than I've been saying, and that one is on me.

That fire you have, the way you show up, I really hope it never runs out. It does something to me. But you don't have to keep it burning alone, and you don't have to be "on" for me. On the days it's low, come sit by me. Say nothing if you want. I've got you.

I know that head of yours. One quiet moment and you've already written a whole series, three seasons, and I'm the villain. Eish. Relax, my love. You don't have to read between my lines. When you're not sure, ask me. Ask me twice if you need to. I'm here because I want to be here. You're not too much, and you're not something I'm still making up my mind about.

And you make me happy. I've tried to find a smart way to say it and I can't. It just catches me randomly. I'll be busy with something that has nothing to do with you, then there you are in my head, and I'm smiling like a fool. Someone will ask what's funny, and I've got no answer for them.

Now come closer.

I think about you more than I let on, especially late at night. Your hand on my chest. Your perfume still on my shirt when you've already left. The way you go quiet when I take my time, and that little chin tilt that tells me you've stopped thinking, finally.

That's my favourite version of you. Nothing to figure out, nothing to hold back. Just your breathing, my voice by your ear, and a song we've stopped listening to. I want to kiss you slowly enough that you forget what you were worried about. Then I want to do it again, in case you remembered.

No rush. We're not catching a taxi.

So keep this somewhere safe. On the day your head gets loud and I'm not next to you, read it again. Nothing in here expires at midnight.

And the next time we're alone, don't act shy. You've read it now. You know what's on my mind, and when I make you a promise, I keep it. Even if I'm fashionably late.

Yours,
by.Hews`;

  assert.equal(fullRenderedText, expectedExact);
});

test('computeSignatureDelayMs schedules signature after the final line finishes appearing', () => {
  assert.equal(computeSignatureDelayMs(1), 900);
  assert.ok(computeSignatureDelayMs(4) > computeSignatureDelayMs(2));
});
