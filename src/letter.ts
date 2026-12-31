/**
 * All editable copy for the private letter lives here.
 *
 * Tokens you can use inside any paragraph:
 * - {nickname}  -> Replaced with the name she typed at the gate
 * - [heart]     -> Hand-drawn ink heart
 * - [tulip]     -> Slender ink tulip
 * - [lily]      -> Delicate ink lily
 * - [raindrop]  -> Falling ink raindrop (alias: [drop])
 * - [sweat]     -> Glistening ink droplet pair
 *
 * Tip: Use newline characters (\n) to shape rhythmic line breaks.
 * Each line fades in slowly like ink being written on parchment.
 */

export interface LetterContent {
  allowedNickname: string;
  gatePrompt: string;
  gatePlaceholder: string;
  gateSubmitLabel: string;
  gateEmptyError: string;
  gateWrongError: string;
  coverKicker: string;
  coverHint: string;
  continueLabel: string;
  paragraphs: [string, string, string];
  signature: string;
}

export const LETTER_CONTENT: LetterContent = {
  allowedNickname: 'Princess',
  gatePrompt: 'Before I let you in... what do I call you?',
  gatePlaceholder: 'Your name',
  gateSubmitLabel: 'Step inside',
  gateEmptyError: 'it slipped out, put it back in',
  gateWrongError: "That's not what I call you.",
  coverKicker: 'For the quiet hours',
  coverHint: 'Tap to open',
  continueLabel: 'continue',

  paragraphs: [
    `Sweet cheeks,

Askies, nana. This letter was meant to arrive with your flowers, and it's late. I won't give you a long story. Just know I didn't forget you, and I didn't forget what I promised.

So sit nicely. Put some jazz on, the good local kind, and give me a few minutes.

I see you. I see the effort you put in, even the small things you think go unnoticed. The way you make time when you're tired. The way you still ask how I am when you've had a long day yourself. I don't take it lightly. I appreciate you, shame, more than I've been saying, and that one is on me.

That fire you have, the way you show up, I really hope it never runs out. It does something to me. But you don't have to keep it burning alone, and you don't have to be "on" for me. On the days it's low, come sit by me. Say nothing if you want. I've got you.

I know that head of yours. One quiet moment and you've already written a whole series, three seasons, and I'm the villain. Eish. Relax, my love. You don't have to read between my lines. When you're not sure, ask me. Ask me twice if you need to. I'm here because I want to be here. You're not too much, and you're not something I'm still making up my mind about.

And you make me happy. I've tried to find a smart way to say it and I can't. It just catches me randomly. I'll be busy with something that has nothing to do with you, then there you are in my head, and I'm smiling like a fool. Someone will ask what's funny, and I've got no answer for them.`,

    `Now come closer.

I think about you more than I let on, especially late at night. Your hand on my chest. Your perfume still on my shirt when you've already left. The way you go quiet when I take my time, and that little chin tilt that tells me you've stopped thinking, finally.

That's my favourite version of you. Nothing to figure out, nothing to hold back. Just your breathing, my voice by your ear, and a song we've stopped listening to. I want to kiss you slowly enough that you forget what you were worried about. Then I want to do it again, in case you remembered.`,

    `No rush. We're not catching a taxi.

So keep this somewhere safe. On the day your head gets loud and I'm not next to you, read it again. Nothing in here expires at midnight.

And the next time we're alone, don't act shy. You've read it now. You know what's on my mind, and when I make you a promise, I keep it. Even if I'm fashionably late.`,
  ],

  signature: `Yours,\nby.Hews`,
};
