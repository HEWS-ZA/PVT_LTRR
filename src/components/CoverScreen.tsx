import React, { useEffect, useRef } from 'react';
import { LETTER_CONTENT } from '../letter';
import { loadAnime } from '../utils/motion';

export interface BookRefs {
  bookRef: React.RefObject<HTMLDivElement | null>;
  coverRef: React.RefObject<HTMLDivElement | null>;
  pagesRef: React.RefObject<Array<HTMLDivElement | null>>;
  basePageRef: React.RefObject<HTMLDivElement | null>;
}

interface CoverScreenProps {
  nickname: string;
  onOpened: () => void;
  bookRefs?: BookRefs;
  externalControl?: boolean;
}

const PARCHMENT_PAGE_SURFACE =
  'linear-gradient(100deg, #dcc39a 0%, #ead8b8 10%, #f3e8d2 56%, #e7d2ae 92%, #d0b282 100%)';

export const CoverScreen: React.FC<CoverScreenProps> = ({
  nickname,
  onOpened,
  bookRefs,
  externalControl = false,
}) => {
  const internalBookRef = useRef<HTMLDivElement | null>(null);
  const internalCoverRef = useRef<HTMLDivElement | null>(null);
  const internalPagesRef = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const internalBasePageRef = useRef<HTMLDivElement | null>(null);
  const sealHeartRef = useRef<SVGSVGElement | null>(null);
  const openingRef = useRef(false);

  const bookRef = bookRefs?.bookRef ?? internalBookRef;
  const coverRef = bookRefs?.coverRef ?? internalCoverRef;
  const pagesRef = bookRefs?.pagesRef ?? internalPagesRef;
  const basePageRef = bookRefs?.basePageRef ?? internalBasePageRef;

  // Soft heartbeat pulse on the maroon book's wax-seal heart
  useEffect(() => {
    const heart = sealHeartRef.current;
    if (!heart) return;

    let active = true;
    let pulseAnim: { cancel: () => void } | null = null;

    loadAnime().then((anime) => {
      if (!active || !anime) return;
      pulseAnim = anime.animate(heart, {
        scale: [1, 1.12],
        duration: 1300,
        alternate: true,
        loop: true,
        ease: 'inOutSine',
      });
    });

    return () => {
      active = false;
      pulseAnim?.cancel();
    };
  }, []);

  // Standalone tap-to-open fallback (used only when visiting ?autostart=1&stage=cover directly)
  const handleBookTap = () => {
    if (externalControl) {
      onOpened();
      return;
    }
    if (openingRef.current) return;
    openingRef.current = true;

    const bookEl = bookRef.current;
    const coverEl = coverRef.current;
    const pageEls = pagesRef.current.filter((p): p is HTMLDivElement => Boolean(p));

    loadAnime().then((anime) => {
      if (!anime || !bookEl || !coverEl) {
        onOpened();
        return;
      }

      const bookWidth = bookEl.getBoundingClientRect().width || 160;
      const openShiftX = Math.round(bookWidth * 0.44);

      const tl = anime.createTimeline({
        onComplete: () => onOpened(),
      });

      tl.add(
        bookEl,
        {
          translateX: [0, openShiftX],
          duration: 1050,
          ease: 'inOutCubic',
        },
        0
      ).add(
        coverEl,
        {
          rotateY: [0, -162],
          duration: 1050,
          ease: 'inOutCubic',
        },
        0
      );

      pageEls.forEach((pageEl, idx) => {
        tl.add(
          pageEl,
          {
            rotateY: [0, -154 + idx * 5],
            duration: 820,
            ease: 'inOutCubic',
          },
          360 + idx * 210
        );
      });
    });
  };

  return (
    <main className="safe-screen-pad relative z-10 flex min-h-dvh w-full items-center justify-center overflow-x-clip">
      <div
        className="relative flex w-full items-center justify-center overflow-x-clip py-6"
        style={{ perspective: '1600px' }}
      >
        {/* Closed Maroon Book — sized compactly so even the full open spread fits inside 320px */}
        <div
          ref={bookRef}
          onClick={handleBookTap}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              handleBookTap();
            }
          }}
          aria-label={`Open letter book for ${nickname}`}
          className="relative aspect-[3/4.2] w-[min(45vw,236px)] cursor-pointer select-none will-change-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e4bfb3]"
          style={{
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Back maroon hardcover board */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-r-[5px] rounded-l-[2px] border border-[#cfa093]/35"
            style={{
              background:
                'linear-gradient(145deg, #3e0b1d 0%, #260512 65%, #17020a 100%)',
              boxShadow:
                '0 28px 66px -12px rgba(3, 0, 8, 0.92), 0 10px 24px rgba(8, 2, 16, 0.72)',
            }}
          />

          {/* Thick aged parchment page-block visible on the right edge */}
          <div
            aria-hidden="true"
            className="absolute bottom-[4px] right-[-7px] top-[4px] w-[8px] rounded-r-[2px]"
            style={{
              background:
                'repeating-linear-gradient(to right, #dec499 0px, #dec499 1px, #b89162 1px, #b89162 2px)',
              boxShadow: 'inset -1px 0 2px rgba(58, 26, 10, 0.45)',
            }}
          />

          {/* Thick aged parchment page-block visible along the bottom edge */}
          <div
            aria-hidden="true"
            className="absolute bottom-[-6px] left-[3px] right-[-6px] h-[7px] rounded-b-[2px]"
            style={{
              background:
                'repeating-linear-gradient(to bottom, #d9bc8e 0px, #d9bc8e 1px, #a98153 1px, #a98153 2px)',
              boxShadow: '0 4px 10px rgba(6, 1, 10, 0.55)',
            }}
          />

          {/* Left spine rounding & shadow */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-[-4px] w-[9px] rounded-l-[4px]"
            style={{
              background:
                'linear-gradient(90deg, #1b030c 0%, #4b1025 45%, #2a0614 100%)',
              boxShadow: 'inset 1px 0 1px rgba(228, 191, 179, 0.16)',
            }}
          />

          {/* Base open parchment page (starts at "Sweet cheeks,") */}
          <div
            ref={basePageRef}
            className="absolute inset-[3px] flex flex-col justify-between overflow-hidden rounded-r-[3px] rounded-l-[1px] px-3 py-4 text-left"
            style={{
              background: PARCHMENT_PAGE_SURFACE,
              boxShadow:
                'inset 10px 0 16px -8px rgba(72, 36, 14, 0.45), inset 0 0 18px rgba(96, 56, 26, 0.24)',
            }}
          >
            <div>
              <div className="mb-2 flex justify-center opacity-55">
                <span className="block h-px w-10 bg-[#2e1245]/50" />
              </div>
              <p className="font-letter italic text-[clamp(0.7rem,2.6vw,0.92rem)] leading-[1.45] text-[#2e1245]">
                Sweet cheeks,
              </p>
              <p className="mt-1.5 font-letter italic text-[clamp(0.56rem,2vw,0.72rem)] leading-[1.45] text-[#2e1245]/75">
                Askies, nana. This letter was meant to arrive with your flowers, and it's late.
              </p>
            </div>
            <div className="h-px w-full bg-[#7a4b26]/15" />
          </div>

          {/* Three flipping parchment pages stacked inside the book */}
          {[2, 1, 0].map((pageIndex) => (
            <div
              key={pageIndex}
              ref={(el) => {
                pagesRef.current[pageIndex] = el;
              }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-[3px] rounded-r-[3px] rounded-l-[1px] will-change-transform"
              style={{
                transformOrigin: 'left center',
                transformStyle: 'preserve-3d',
                zIndex: 10 + (3 - pageIndex),
              }}
            >
              {/* Front of flipping parchment page */}
              <div
                className="absolute inset-0 overflow-hidden rounded-r-[3px] rounded-l-[1px] px-3 py-4"
                style={{
                  background: PARCHMENT_PAGE_SURFACE,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  boxShadow:
                    'inset 9px 0 14px -7px rgba(72, 36, 14, 0.36), inset -2px 0 6px rgba(96, 56, 26, 0.16)',
                }}
              >
                <div className="space-y-2 opacity-20">
                  <div className="h-[1.5px] w-3/4 rounded-full bg-[#2e1245]" />
                  <div className="h-[1.5px] w-full rounded-full bg-[#2e1245]" />
                  <div className="h-[1.5px] w-5/6 rounded-full bg-[#2e1245]" />
                  <div className="h-[1.5px] w-2/3 rounded-full bg-[#2e1245]" />
                </div>
              </div>

              {/* Back of flipping parchment page */}
              <div
                className="absolute inset-0 rounded-l-[3px] rounded-r-[1px]"
                style={{
                  background:
                    'linear-gradient(260deg, #d7bc90 0%, #ead8b8 25%, #e3cba4 85%, #c8a878 100%)',
                  transform: 'rotateY(180deg)',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  boxShadow: 'inset -8px 0 14px -7px rgba(72, 36, 14, 0.35)',
                }}
              />
            </div>
          ))}

          {/* Front Maroon Leather Cover (swings open on its left spine in 3D) */}
          <div
            ref={coverRef}
            className="absolute inset-0 z-20 will-change-transform"
            style={{
              transformOrigin: 'left center',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Outer front cover face */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-between overflow-hidden rounded-r-[5px] rounded-l-[2px] border border-[#cfa093]/50 px-[10%] py-[12%] text-center"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                background:
                  'radial-gradient(circle at 32% 24%, #5c142c 0%, #440c20 44%, #2c0615 82%, #1c030c 100%)',
                boxShadow:
                  'inset 0 1px 0 rgba(228, 191, 179, 0.22), inset 0 -8px 22px rgba(10, 1, 5, 0.6)',
              }}
            >
              {/* Subtle leather grain texture */}
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.22] mix-blend-overlay"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <filter id="maroon-leather-grain">
                    <feTurbulence
                      type="fractalNoise"
                      baseFrequency="1.35"
                      numOctaves="3"
                      seed="7"
                      stitchTiles="stitch"
                    />
                    <feColorMatrix type="saturate" values="0" />
                  </filter>
                  <pattern
                    id="leather-tile"
                    width="140"
                    height="140"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width="140" height="140" filter="url(#maroon-leather-grain)" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#leather-tile)" />
              </svg>

              {/* Left spine crease highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-4"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(12, 2, 7, 0.72) 0%, rgba(228, 191, 179, 0.12) 45%, rgba(0, 0, 0, 0.22) 72%, transparent 100%)',
                }}
              />

              {/* Thin gold/rose-gold embossed frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[8px] sm:inset-[11px] rounded-[2px] border border-[#cfa093]/35"
              />

              {/* Small gold top ornament */}
              <svg
                aria-hidden="true"
                viewBox="0 0 60 12"
                fill="none"
                className="relative z-10 h-3 w-12 opacity-75"
              >
                <path
                  d="M4 6H22M38 6H56"
                  stroke="#cfa093"
                  strokeWidth="0.8"
                  strokeLinecap="round"
                />
                <path
                  d="M30 2L33 6L30 10L27 6L30 2Z"
                  stroke="#e4bfb3"
                  strokeWidth="0.9"
                />
              </svg>

              {/* Embossed rose-gold script nickname */}
              <div className="relative z-10 flex w-full flex-col items-center px-1">
                <span
                  className="font-script block max-w-full break-words text-[clamp(1.65rem,7.8vw,2.75rem)] leading-[1.12] text-[#e2bbb0]"
                  style={{
                    textShadow:
                      '0 1px 2px rgba(10, 1, 5, 0.92), 0 -1px 0 rgba(250, 224, 214, 0.28)',
                  }}
                >
                  {nickname}
                </span>
                <span className="mt-1.5 block h-px w-8 bg-[#cfa093]/45" />
              </div>

              {/* Small wax-seal heart */}
              <div className="relative z-10 flex flex-col items-center gap-1.5">
                <div
                  aria-hidden="true"
                  className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[#cfa093]/45 bg-[#3a091b]"
                  style={{
                    boxShadow:
                      'inset 0 1px 4px rgba(228, 191, 179, 0.16), 0 3px 10px rgba(8, 1, 4, 0.7)',
                  }}
                >
                  <svg
                    ref={sealHeartRef}
                    data-icon-kind="heart"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-3.5 w-3.5 will-change-transform"
                  >
                    <path
                      d="M12 18.8C12 18.8 5.2 14.3 4.8 9.6C4.5 6.8 6.5 5.2 8.6 5.4C10.3 5.5 11.4 6.7 12 7.9C12.6 6.7 13.7 5.5 15.4 5.4C17.5 5.2 19.5 6.8 19.2 9.6C18.8 14.3 12 18.8 12 18.8Z"
                      stroke="#cfa093"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                {!externalControl && (
                  <span className="font-serif-editorial italic text-[0.72rem] tracking-[0.06em] text-[#cfa093]/75">
                    {LETTER_CONTENT.coverHint}
                  </span>
                )}
              </div>
            </div>

            {/* Inner maroon lining visible when the front cover swings open */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-l-[5px] rounded-r-[2px] border border-[#cfa093]/25"
              style={{
                transform: 'rotateY(180deg)',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                background:
                  'linear-gradient(125deg, #2d0716 0%, #3d0a1d 55%, #230410 100%)',
                boxShadow: 'inset -6px 0 18px rgba(8, 1, 4, 0.55)',
              }}
            >
              <div className="absolute inset-[10px] rounded-[2px] border border-[#cfa093]/20" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
