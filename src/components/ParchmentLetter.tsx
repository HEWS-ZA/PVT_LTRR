import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LETTER_CONTENT } from '../letter';
import {
  InlineSegment,
  parseParagraphLines,
} from '../utils/letterParser';
import { isTurnLine, loadAnime, splitSignatureLines } from '../utils/motion';
import { getDividerAfterLine } from '../utils/botanicals';
import {
  PARCHMENT_DECKLE_CLIP,
  getNoiseBackgroundImage,
} from '../utils/noiseTextures';
import {
  CornerFloralAccent,
  ParagraphFloralDivider,
  SignOffBouquet,
} from './BotanicalIcons';
import { InkIcon } from './InkIcons';

interface ParchmentLetterProps {
  nickname: string;
  onTurnVisible?: () => void;
  readyToReveal?: boolean;
  bloomReady?: boolean;
}

const renderSegments = (segments: InlineSegment[], lineDelayMs = 0) =>
  segments.map((segment, idx) => {
    if (segment.type === 'text') {
      return <React.Fragment key={idx}>{segment.value}</React.Fragment>;
    }
    return <InkIcon key={idx} kind={segment.icon} delayMs={lineDelayMs + 140} />;
  });

const getPlainText = (segments: InlineSegment[]): string =>
  segments
    .filter((segment) => segment.type === 'text')
    .map((segment) => segment.value)
    .join('');

export const ParchmentLetter: React.FC<ParchmentLetterProps> = React.memo(({
  nickname,
  onTurnVisible,
  readyToReveal = true,
  bloomReady,
}) => {
  const effectiveBloomReady = bloomReady ?? readyToReveal;
  const fiberBg = useMemo(() => getNoiseBackgroundImage('parchmentFiber'), []);
  const toothBg = useMemo(() => getNoiseBackgroundImage('parchmentTooth'), []);
  const [visibleParagraphs, setVisibleParagraphs] = useState(1);
  const articleRef = useRef<HTMLElement | null>(null);
  const latestSectionRef = useRef<HTMLElement | null>(null);
  const signatureRef = useRef<HTMLElement | null>(null);
  const revealedIdsRef = useRef<Set<string>>(new Set());
  const turnTriggeredRef = useRef(false);
  const signatureAnimatedRef = useRef(false);

  const parsedParagraphs = useMemo(
    () =>
      LETTER_CONTENT.paragraphs.map((raw, idx) =>
        parseParagraphLines(raw, nickname, idx)
      ),
    [nickname]
  );

  const signatureParts = useMemo(
    () => splitSignatureLines(LETTER_CONTENT.signature),
    []
  );

  // Scroll newly unlocked section comfortably into view without trapping inside a scroll box
  useEffect(() => {
    if (visibleParagraphs > 1 && latestSectionRef.current) {
      latestSectionRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }, [visibleParagraphs]);

  // Gently fade and slide up each paragraph once as she scrolls to it (anime.js)
  useEffect(() => {
    if (!readyToReveal) return;
    const container = articleRef.current;
    if (!container) return;

    let active = true;
    const animations: Array<{ cancel: () => void }> = [];
    let observer: IntersectionObserver | null = null;

    loadAnime().then((anime) => {
      if (!active || !anime) return;

      const nodes = Array.from(
        container.querySelectorAll<HTMLElement>('[data-letter-para]')
      ).filter((el) => {
        const id = el.dataset.letterPara || '';
        return id && !revealedIdsRef.current.has(id);
      });

      if (nodes.length === 0) return;

      const revealElement = (el: HTMLElement, extraDelayMs = 0) => {
        const id = el.dataset.letterPara || '';
        if (!id || revealedIdsRef.current.has(id)) return;
        revealedIdsRef.current.add(id);

        const isTurn = el.dataset.isTurn === 'true';
        if (isTurn && !turnTriggeredRef.current) {
          turnTriggeredRef.current = true;
          onTurnVisible?.();
        }

        const anim = anime.animate(el, isTurn
          ? {
              opacity: [0, 1],
              translateY: [24, 0],
              scale: [0.985, 1],
              duration: 1500,
              delay: extraDelayMs,
              ease: 'outQuart',
            }
          : {
              opacity: [0, 1],
              translateY: [14, 0],
              duration: 950,
              delay: extraDelayMs,
              ease: 'outCubic',
            });

        animations.push(anim);
      };

      // Reveal already-in-view paragraphs immediately with a gentle stagger
      const initialInView = nodes.filter((el) => {
        const rect = el.getBoundingClientRect();
        return rect.top < window.innerHeight * 0.94 && rect.bottom > 0;
      });

      initialInView.forEach((el, index) => {
        revealElement(el, index * 190);
      });

      // Observe remaining paragraphs so they reveal gently as she scrolls to them
      const pending = nodes.filter((el) => !initialInView.includes(el));
      if (pending.length === 0 || typeof IntersectionObserver === 'undefined') {
        pending.forEach((el, index) => {
          revealElement(el, (initialInView.length + index) * 160);
        });
        return;
      }

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const target = entry.target as HTMLElement;
              revealElement(target, 0);
              observer?.unobserve(target);
            }
          });
        },
        {
          threshold: 0.12,
          rootMargin: '0px 0px -6% 0px',
        }
      );

      pending.forEach((el) => observer?.observe(el));
    });

    return () => {
      active = false;
      observer?.disconnect();
      animations.forEach((anim) => anim.cancel());
    };
  }, [visibleParagraphs, onTurnVisible, readyToReveal]);

  // Sign-off: Yours, fades in softly, then my name (by.Hews) reveals letter by letter
  useEffect(() => {
    if (visibleParagraphs < 3) return;
    const footer = signatureRef.current;
    if (!footer || signatureAnimatedRef.current) return;

    let active = true;
    const animations: Array<{ cancel: () => void }> = [];
    let observer: IntersectionObserver | null = null;

    loadAnime().then((anime) => {
      if (!active || !anime || signatureAnimatedRef.current) return;

      const playSignature = () => {
        if (signatureAnimatedRef.current) return;
        signatureAnimatedRef.current = true;

        const salutationEl = footer.querySelector<HTMLElement>('[data-sig-salutation]');
        const charEls = footer.querySelectorAll<HTMLElement>('[data-sig-char]');

        if (salutationEl) {
          animations.push(
            anime.animate(salutationEl, {
              opacity: [0, 1],
              translateY: [8, 0],
              duration: 900,
              delay: 300,
              ease: 'outCubic',
            })
          );
        }

        if (charEls.length > 0) {
          animations.push(
            anime.animate(charEls, {
              opacity: [0, 1],
              translateY: [6, 0],
              duration: 850,
              delay: anime.stagger(115, { start: 850 }),
              ease: 'outCubic',
            })
          );
        }
      };

      const rect = footer.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.98) {
        playSignature();
      } else if (typeof IntersectionObserver !== 'undefined') {
        observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              playSignature();
              observer?.disconnect();
            }
          },
          { threshold: 0.1 }
        );
        observer.observe(footer);
      } else {
        playSignature();
      }
    });

    return () => {
      active = false;
      observer?.disconnect();
      animations.forEach((anim) => anim.cancel());
    };
  }, [visibleParagraphs]);

  const handleContinue = () => {
    setVisibleParagraphs((prev) => Math.min(3, prev + 1));
  };

  return (
    <main className="safe-letter-pad relative z-10 flex min-h-dvh w-full items-start justify-center overflow-x-clip">
      <article
        ref={articleRef}
        aria-label="Private letter"
        className="relative w-full max-w-[600px] px-5 py-9 sm:px-10 sm:py-14"
      >
        {/* Deckled, aged, stained, and singed parchment sheet using fast cached PNG grain tiles */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[6px]"
          style={{
            boxShadow: '0 14px 28px rgba(15, 5, 24, 0.36)',
          }}
        >
          <div
            className="parchment-sheet absolute inset-0 overflow-hidden"
            style={{ clipPath: PARCHMENT_DECKLE_CLIP }}
          >
            {/* Cached warm fiber mottling tile */}
            <div
              className="absolute inset-0 opacity-90"
              style={{
                backgroundImage: fiberBg || undefined,
                backgroundRepeat: 'repeat',
                backgroundSize: '160px 160px',
              }}
            />

            {/* Cached fine paper tooth tile */}
            <div
              className="absolute inset-0 opacity-85"
              style={{
                backgroundImage: toothBg || undefined,
                backgroundRepeat: 'repeat',
                backgroundSize: '128px 128px',
              }}
            />

            {/* Irregular tea/smoke stains near edges */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse at 6% 14%, rgba(64, 28, 10, 0.28) 0%, transparent 24%), radial-gradient(ellipse at 95% 42%, rgba(72, 32, 12, 0.24) 0%, transparent 22%), radial-gradient(ellipse at 12% 92%, rgba(56, 22, 8, 0.3) 0%, transparent 26%), radial-gradient(ellipse at 91% 88%, rgba(66, 28, 10, 0.28) 0%, transparent 25%)',
              }}
            />

            {/* Faint horizontal fold lines (folded into thirds) */}
            <div className="absolute inset-x-0 top-1/3 h-px bg-[#7a4b26]/18 shadow-[0_1px_0_rgba(255,248,232,0.38)]" />
            <div className="absolute inset-x-0 top-2/3 h-px bg-[#7a4b26]/18 shadow-[0_1px_0_rgba(255,248,232,0.38)]" />

            {/* Charred / burnt edge darkening */}
            <div
              className="absolute inset-0"
              style={{
                boxShadow:
                  'inset 0 0 44px 7px rgba(62, 28, 10, 0.38), inset 0 0 11px 2px rgba(28, 10, 4, 0.56)',
              }}
            />
          </div>
        </div>

        {/* Subtle top ink flourish with delicate tulip & lily spray in top-right corner */}
        <div
          aria-hidden="true"
          className="relative z-10 mb-5 flex min-h-[48px] items-end justify-center sm:mb-6 sm:min-h-[58px]"
        >
          <svg viewBox="0 0 120 16" fill="none" className="h-4 w-28 opacity-65">
            <path
              d="M6 8H45M75 8H114"
              stroke="#2e1245"
              strokeWidth="0.75"
              strokeLinecap="round"
            />
            <path
              d="M60 3C62.2 6.2 63.8 7.2 66 8C63.8 8.8 62.2 9.8 60 13C57.8 9.8 56.2 8.8 54 8C56.2 7.2 57.8 6.2 60 3Z"
              stroke="#7a1c3f"
              strokeWidth="0.9"
            />
          </svg>
          <div className="pointer-events-none absolute -top-2 -right-1 sm:-top-4 sm:-right-2">
            <CornerFloralAccent readyToBloom={effectiveBloomReady} />
          </div>
        </div>

        {/* Three-section dark purple ink letter */}
        <div className="relative z-10 space-y-4 sm:space-y-[1.15rem] font-letter italic text-[17px] sm:text-[18.5px] leading-[1.6] tracking-[0.006em] text-[#2e1245] break-words">
          {parsedParagraphs.slice(0, visibleParagraphs).map((lines, paragraphIndex) => {
            const isLatest = paragraphIndex === visibleParagraphs - 1;
            return (
              <section
                key={paragraphIndex}
                ref={isLatest ? latestSectionRef : undefined}
                aria-label={`Letter paragraph ${paragraphIndex + 1}`}
                className="scroll-mt-6 space-y-4 sm:space-y-[1.15rem]"
              >
                {lines.map((line, lineIndex) => {
                  const plain = getPlainText(line.segments);
                  const turnLine = isTurnLine(plain);
                  const divider = getDividerAfterLine(paragraphIndex, lineIndex);
                  const isSectionBoundary = lineIndex === lines.length - 1;
                  const showDivider =
                    divider &&
                    (!isSectionBoundary || visibleParagraphs > paragraphIndex + 1);
                  return (
                    <React.Fragment key={line.id}>
                      <p
                        data-letter-para={line.id}
                        data-is-turn={turnLine ? 'true' : undefined}
                        className="will-change-transform"
                      >
                        {renderSegments(line.segments, 0)}
                      </p>
                      {showDivider && (
                        <ParagraphFloralDivider
                          spec={divider}
                          readyToBloom={effectiveBloomReady}
                        />
                      )}
                    </React.Fragment>
                  );
                })}
              </section>
            );
          })}
        </div>

        {/* Soft tap to reveal next section, or signature with letter-by-letter name reveal */}
        <div className="relative z-10 mt-8 sm:mt-10">
          {visibleParagraphs < 3 ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleContinue}
                className="min-h-[44px] min-w-[110px] cursor-pointer border-b border-[#2e1245]/35 px-3 py-2 font-letter italic text-[1rem] tracking-[0.09em] text-[#2e1245]/85 transition-colors duration-200 hover:border-[#7a1c3f] hover:text-[#7a1c3f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2e1245]"
              >
                {LETTER_CONTENT.continueLabel}
              </button>
            </div>
          ) : (
            <footer
              ref={signatureRef}
              className="flex items-end justify-end gap-3.5 pt-5 text-right font-letter italic text-[1.15rem] sm:gap-5 sm:text-[1.28rem] leading-[1.5] text-[#2e1245]"
            >
              <SignOffBouquet readyToBloom={effectiveBloomReady} />
              <div>
                {signatureParts.salutation && (
                  <div data-sig-salutation className="will-change-transform">
                    {signatureParts.salutation}
                  </div>
                )}
                <div
                  aria-label={signatureParts.name}
                  className="mt-0.5 whitespace-nowrap"
                >
                  {Array.from(signatureParts.name).map((char, idx) => (
                    <span
                      key={`${char}-${idx}`}
                      data-sig-char
                      aria-hidden="true"
                      className="inline-block will-change-transform"
                    >
                      {char === ' ' ? '\u00A0' : char}
                    </span>
                  ))}
                </div>
              </div>
            </footer>
          )}
        </div>
      </article>
    </main>
  );
});
