import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { LETTER_CONTENT } from '../letter';
import { validateNickname } from '../utils/letterParser';
import { loadAnime } from '../utils/motion';

interface GateScreenProps {
  onUnlock: (nickname: string) => void;
  disabled?: boolean;
}

export const GateScreen: React.FC<GateScreenProps> = ({ onUnlock, disabled = false }) => {
  const [value, setValue] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const inputWrapRef = useRef<HTMLDivElement | null>(null);
  const errorRef = useRef<HTMLParagraphElement | null>(null);

  // Slow intimate rise & fade-in of nickname box items via anime.js + stagger
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    let active = true;
    let enterAnim: { cancel: () => void } | null = null;

    loadAnime().then((anime) => {
      if (!active || !anime) return;
      const targets = box.querySelectorAll<HTMLElement>('[data-gate-item]');
      if (targets.length === 0) return;

      enterAnim = anime.animate(targets, {
        opacity: [0, 1],
        translateY: [18, 0],
        duration: 1050,
        delay: anime.stagger(140),
        ease: 'outCubic',
      });
    });

    return () => {
      active = false;
      enterAnim?.cancel();
    };
  }, []);

  // Soft shake & error fade on invalid submit
  const triggerSoftShake = () => {
    const target = inputWrapRef.current;
    if (!target) return;

    loadAnime().then((anime) => {
      if (!anime) return;
      anime.animate(target, {
        translateX: [-6, 6, -4, 4, -2, 0],
        duration: 540,
        ease: 'inOutSine',
      });
      if (errorRef.current) {
        anime.animate(errorRef.current, {
          opacity: [0, 1],
          translateY: [4, 0],
          duration: 450,
          ease: 'outCubic',
        });
      }
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled) return;

    const result = validateNickname(
      value,
      LETTER_CONTENT.gateEmptyError,
      LETTER_CONTENT.gateWrongError,
      LETTER_CONTENT.allowedNickname
    );
    if (!result.valid) {
      setErrorMessage(result.error);
      window.requestAnimationFrame(() => triggerSoftShake());
      return;
    }

    // Close the mobile keyboard immediately before the book rises into view
    inputRef.current?.blur();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    setErrorMessage(null);
    onUnlock(result.nickname);
  };

  return (
    <main className="safe-screen-pad relative z-10 flex min-h-dvh w-full items-center justify-center">
      <div
        ref={boxRef}
        className="w-full max-w-[26rem] text-center"
      >
        <form onSubmit={handleSubmit} noValidate className="flex w-full flex-col items-center">
          <p
            data-gate-item
            className="font-serif-editorial italic text-[clamp(1.38rem,5.2vw,1.72rem)] leading-[1.52] tracking-[0.015em] text-[#ecdcd5]/90 [text-wrap:balance]"
          >
            {LETTER_CONTENT.gatePrompt}
          </p>

          <div
            ref={inputWrapRef}
            data-gate-item
            className="mt-8 w-full px-1 sm:px-3"
          >
            <label htmlFor="nickname-input" className="sr-only">
              Your nickname
            </label>
            <input
              ref={inputRef}
              id="nickname-input"
              type="text"
              value={value}
              disabled={disabled}
              onChange={(event) => {
                setValue(event.target.value);
                if (errorMessage) {
                  setErrorMessage(null);
                }
              }}
              placeholder={LETTER_CONTENT.gatePlaceholder}
              autoComplete="off"
              autoCapitalize="words"
              enterKeyHint="done"
              aria-invalid={Boolean(errorMessage)}
              aria-describedby={errorMessage ? 'gate-error' : undefined}
              className="min-h-[48px] w-full rounded-none border-b border-[#cfa093]/40 bg-transparent px-4 pb-2.5 pt-2 text-center font-serif-editorial text-[1.125rem] sm:text-[1.3rem] tracking-[0.03em] text-[#f4e5de] placeholder:italic placeholder:text-[#cfa093]/35 transition-colors duration-200 focus:border-[#e4bfb3] focus:outline-none disabled:opacity-60"
            />
          </div>

          <div className="mt-3 min-h-[26px] w-full px-2" aria-live="polite">
            {errorMessage && (
              <p
                ref={errorRef}
                id="gate-error"
                role="alert"
                className="font-serif-editorial italic text-[1rem] tracking-[0.02em] text-[#e09f96]"
              >
                {errorMessage}
              </p>
            )}
          </div>

          <button
            data-gate-item
            type="submit"
            disabled={disabled}
            className="mt-5 min-h-[48px] w-full max-w-[14rem] cursor-pointer rounded-sm border border-[#cfa093]/35 bg-[#2a0f3d]/35 px-7 py-2.5 font-serif-editorial text-[0.98rem] tracking-[0.14em] text-[#e8cfc7] transition-colors duration-200 hover:border-[#e4bfb3]/70 hover:bg-[#5b1a5e]/35 hover:text-[#f8ebe5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e4bfb3] disabled:cursor-default disabled:opacity-60"
          >
            {LETTER_CONTENT.gateSubmitLabel}
          </button>
        </form>
      </div>
    </main>
  );
};
