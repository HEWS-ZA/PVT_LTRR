import React, { useEffect, useRef } from 'react';
import {
  DRIFTING_PETALS,
  FlowerKind,
  FlowerPalette,
  ParagraphDividerSpec,
  getFlowerColors,
} from '../utils/botanicals';
import { loadAnime, prefersReducedMotion } from '../utils/motion';

interface BotanicalBloomProps {
  kind: FlowerKind;
  palette: FlowerPalette;
  sizePx: number;
  tiltDeg?: number;
  delayMs?: number;
  swayRangeDeg?: number;
  swayDurationMs?: number;
  readyToBloom?: boolean;
  bloomOnScroll?: boolean;
  className?: string;
  testId?: string;
}

/**
 * Shared delicate inline SVG path renderer for a single tulip or lily.
 * Uses deep purple / soft baby blue petals with muted green stems and leaves.
 */
const FlowerArtwork: React.FC<{
  kind: FlowerKind;
  palette: FlowerPalette;
}> = ({ kind, palette }) => {
  const c = getFlowerColors(palette);

  if (kind === 'tulip') {
    return (
      <>
        {/* Stem draws upward from bottom (y=52) to calyx (y=24) */}
        <path
          data-stem-path
          d="M24 52C23.6 43 24.4 33 24 24"
          stroke={c.stem}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        {/* Left & right slender sage leaves */}
        <path
          data-leaf-path
          d="M23.8 48C17.2 44.8 13.6 38.6 12.6 31.8C17.8 33.4 21.8 38.2 23.8 45.2"
          fill={c.leafFill}
          stroke={c.stem}
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          data-leaf-path
          d="M24.2 46C30.4 43.2 33.8 37.8 34.8 31.6C30 33.2 26.2 37.4 24.2 43.6"
          fill={c.leafFill}
          stroke={c.stem}
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Back / center tulip petal */}
        <g data-petal="center" style={{ transformOrigin: '24px 24px' }}>
          <path
            d="M24 24.5C18.8 24.2 16.5 17.8 18.6 10.6C19.8 6.8 22.1 4.4 24 3.4C25.9 4.4 28.2 6.8 29.4 10.6C31.5 17.8 29.2 24.2 24 24.5Z"
            fill={c.innerFill}
            stroke={c.stroke}
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M24 22.4V7.2"
            stroke={c.vein}
            strokeWidth="0.7"
            strokeOpacity="0.45"
            strokeLinecap="round"
          />
        </g>
        {/* Left outer cupped petal */}
        <g data-petal="left" style={{ transformOrigin: '24px 24px' }}>
          <path
            d="M24 24.6C17.2 24.8 12.6 19.6 12.8 12.6C12.9 9.6 13.8 7.2 15.1 5.6C18.3 7.8 21.6 11.4 23.6 17.4C24 19.8 24.1 22.2 24 24.6Z"
            fill={c.petalFill}
            stroke={c.stroke}
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M21.8 22.2C18.8 18.6 16.8 14.4 16 9.8"
            stroke={c.vein}
            strokeWidth="0.65"
            strokeOpacity="0.42"
            strokeLinecap="round"
          />
        </g>
        {/* Right outer cupped petal */}
        <g data-petal="right" style={{ transformOrigin: '24px 24px' }}>
          <path
            d="M24 24.6C30.8 24.8 35.4 19.6 35.2 12.6C35.1 9.6 34.2 7.2 32.9 5.6C29.7 7.8 26.4 11.4 24.4 17.4C24 19.8 23.9 22.2 24 24.6Z"
            fill={c.petalFill}
            stroke={c.stroke}
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M26.2 22.2C29.2 18.6 31.2 14.4 32 9.8"
            stroke={c.vein}
            strokeWidth="0.65"
            strokeOpacity="0.42"
            strokeLinecap="round"
          />
        </g>
      </>
    );
  }

  return (
    <>
      {/* Stem draws upward */}
      <path
        data-stem-path
        d="M24 52C23.5 43.2 24.6 33.4 24 24.2"
        stroke={c.stem}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Slender lily leaves */}
      <path
        data-leaf-path
        d="M23.8 46.8C17.8 43.6 14.4 38.8 13.6 33.4C18.2 34.8 21.8 38.8 23.8 44.2"
        fill={c.leafFill}
        stroke={c.stem}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        data-leaf-path
        d="M24.2 44.4C29.6 41.8 32.6 37.8 33.4 33.2C29.4 34.4 26.2 37.8 24.2 42.2"
        fill={c.leafFill}
        stroke={c.stem}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Center upright lily petal */}
      <g data-petal="center" style={{ transformOrigin: '24px 24px' }}>
        <path
          d="M24 24.4C20.2 17.8 20.6 9.8 24 3.4C27.4 9.8 27.8 17.8 24 24.4Z"
          fill={c.innerFill}
          stroke={c.stroke}
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 22.8V7.2"
          stroke={c.vein}
          strokeWidth="0.65"
          strokeOpacity="0.4"
          strokeLinecap="round"
        />
      </g>
      {/* Left swept trumpet petal */}
      <g data-petal="left" style={{ transformOrigin: '24px 24px' }}>
        <path
          d="M23.8 24.4C16 23.8 9.2 17.8 6.8 9.8C13.8 9.6 20 14.4 23.8 23.2Z"
          fill={c.petalFill}
          stroke={c.stroke}
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21.8 22C16.8 18.6 12.6 15.2 9.4 11.4"
          stroke={c.vein}
          strokeWidth="0.65"
          strokeOpacity="0.4"
          strokeLinecap="round"
        />
      </g>
      {/* Right swept trumpet petal */}
      <g data-petal="right" style={{ transformOrigin: '24px 24px' }}>
        <path
          d="M24.2 24.4C32 23.8 38.8 17.8 41.2 9.8C34.2 9.6 28 14.4 24.2 23.2Z"
          fill={c.petalFill}
          stroke={c.stroke}
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M26.2 22C31.2 18.6 35.4 15.2 38.6 11.4"
          stroke={c.vein}
          strokeWidth="0.65"
          strokeOpacity="0.4"
          strokeLinecap="round"
        />
      </g>
      {/* Delicate stamens */}
      <g data-petal="stamen" style={{ transformOrigin: '24px 23px' }}>
        <path
          d="M24 22.8L20.4 13.8M24 22.8L24 12.6M24 22.8L27.6 13.8"
          stroke={c.vein}
          strokeWidth="0.8"
          strokeLinecap="round"
          strokeOpacity="0.7"
        />
        <circle cx="20.4" cy="13.4" r="1.2" fill={c.stamen} />
        <circle cx="24" cy="12.1" r="1.2" fill={c.stamen} />
        <circle cx="27.6" cy="13.4" r="1.2" fill={c.stamen} />
      </g>
    </>
  );
};

/**
 * Animated single flower (tulip or lily).
 * Stems draw upward first, then leaves, then petals unfold one after another,
 * followed by a very gentle continuous sway. Reduced motion shows it fully open and still.
 */
export const BotanicalBloom: React.FC<BotanicalBloomProps> = ({
  kind,
  palette,
  sizePx,
  tiltDeg = 0,
  delayMs = 0,
  swayRangeDeg = 2.4,
  swayDurationMs = 4400,
  readyToBloom = true,
  bloomOnScroll = false,
  className = '',
  testId,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const hasBloomedRef = useRef(false);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !readyToBloom || hasBloomedRef.current) return;
    if (prefersReducedMotion()) return;

    let active = true;
    const animations: Array<{ cancel: () => void }> = [];
    let observer: IntersectionObserver | null = null;

    loadAnime().then((anime) => {
      if (!active || !anime || hasBloomedRef.current) return;

      const stemPaths = Array.from(
        svg.querySelectorAll<SVGPathElement>('[data-stem-path]')
      );
      const leafPaths = Array.from(
        svg.querySelectorAll<SVGPathElement>('[data-leaf-path]')
      );
      const petalGroups = Array.from(
        svg.querySelectorAll<SVGGElement>('[data-petal]')
      );

      // Prepare hidden pre-bloom state only after anime.js is ready
      const prepareInitial = () => {
        for (const stem of stemPaths) {
          const len = stem.getTotalLength();
          stem.style.strokeDasharray = `${len}`;
          stem.style.strokeDashoffset = `${len}`;
        }
        for (const leaf of leafPaths) {
          const len = leaf.getTotalLength();
          leaf.style.strokeDasharray = `${len}`;
          leaf.style.strokeDashoffset = `${len}`;
          leaf.style.opacity = '0';
        }
        for (const petal of petalGroups) {
          petal.style.opacity = '0';
          const role = petal.dataset.petal;
          if (role === 'left') {
            petal.style.transform = 'scale(0.35) rotate(-20deg)';
          } else if (role === 'right') {
            petal.style.transform = 'scale(0.35) rotate(20deg)';
          } else {
            petal.style.transform = 'scale(0.35)';
          }
        }
      };

      const startBloom = () => {
        if (hasBloomedRef.current || !active) return;
        hasBloomedRef.current = true;
        svg.dataset.bloomState = 'blooming';

        const tl = anime.createTimeline({
          onComplete: () => {
            if (!active) return;
            svg.dataset.bloomState = 'bloomed';
            // Very gentle ambient sway after blooming
            animations.push(
              anime.animate(svg, {
                rotate: [tiltDeg - swayRangeDeg, tiltDeg + swayRangeDeg],
                duration: swayDurationMs,
                alternate: true,
                loop: true,
                ease: 'inOutSine',
              })
            );
          },
        });
        animations.push(tl);

        // 1. Stem line draws upwards
        for (const stem of stemPaths) {
          const len = stem.getTotalLength();
          tl.add(
            stem,
            {
              strokeDashoffset: [len, 0],
              duration: 620,
              ease: 'inOutSine',
            },
            delayMs
          );
        }

        // 2. Leaves unfurl softly
        leafPaths.forEach((leaf, idx) => {
          const len = leaf.getTotalLength();
          tl.add(
            leaf,
            {
              strokeDashoffset: [len, 0],
              opacity: [0, 1],
              duration: 460,
              ease: 'outCubic',
            },
            delayMs + 280 + idx * 90
          );
        });

        // 3. Petals unfold one after another
        const centerPetal = petalGroups.find((p) => p.dataset.petal === 'center');
        const leftPetal = petalGroups.find((p) => p.dataset.petal === 'left');
        const rightPetal = petalGroups.find((p) => p.dataset.petal === 'right');
        const stamenGroup = petalGroups.find((p) => p.dataset.petal === 'stamen');

        if (centerPetal) {
          tl.add(
            centerPetal,
            {
              opacity: [0, 1],
              scale: [0.35, 1],
              duration: 540,
              ease: 'outQuart',
            },
            delayMs + 470
          );
        }
        if (leftPetal) {
          tl.add(
            leftPetal,
            {
              opacity: [0, 1],
              scale: [0.35, 1],
              rotate: [-22, 0],
              duration: 580,
              ease: 'outQuart',
            },
            delayMs + 590
          );
        }
        if (rightPetal) {
          tl.add(
            rightPetal,
            {
              opacity: [0, 1],
              scale: [0.35, 1],
              rotate: [22, 0],
              duration: 580,
              ease: 'outQuart',
            },
            delayMs + 690
          );
        }
        if (stamenGroup) {
          tl.add(
            stamenGroup,
            {
              opacity: [0, 1],
              scale: [0.4, 1],
              duration: 420,
              ease: 'outCubic',
            },
            delayMs + 790
          );
        }
      };

      prepareInitial();

      const rect = svg.getBoundingClientRect();
      const inViewNow =
        rect.top < window.innerHeight * 0.96 && rect.bottom > 0;

      if (!bloomOnScroll || inViewNow) {
        startBloom();
      } else if (typeof IntersectionObserver !== 'undefined') {
        observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              startBloom();
              observer?.disconnect();
            }
          },
          {
            threshold: 0.15,
            rootMargin: '0px 0px -4% 0px',
          }
        );
        observer.observe(svg);
      } else {
        startBloom();
      }
    });

    return () => {
      active = false;
      observer?.disconnect();
      animations.forEach((anim) => anim.cancel());
    };
  }, [
    readyToBloom,
    bloomOnScroll,
    delayMs,
    tiltDeg,
    swayRangeDeg,
    swayDurationMs,
  ]);

  const widthPx = Math.round(sizePx * 0.86);

  return (
    <svg
      ref={svgRef}
      data-testid={testId}
      data-botanical-kind={kind}
      data-botanical-palette={palette}
      data-bloom-state="ready"
      aria-hidden="true"
      viewBox="0 0 48 56"
      fill="none"
      width={widthPx}
      height={sizePx}
      className={`inline-block shrink-0 select-none overflow-visible will-change-transform ${className}`}
      style={{
        width: `${widthPx}px`,
        height: `${sizePx}px`,
        transformOrigin: '50% 96%',
        transform: tiltDeg ? `rotate(${tiltDeg}deg)` : undefined,
      }}
    >
      <FlowerArtwork kind={kind} palette={palette} />
    </svg>
  );
};

/**
 * Top corner floral spray (deep purple tulip + soft baby blue lily).
 * Sized strictly under 70px and positioned inside the header clearance so it never covers text.
 */
export const CornerFloralAccent: React.FC<{ readyToBloom: boolean }> = ({
  readyToBloom,
}) => {
  return (
    <div
      aria-hidden="true"
      data-testid="corner-floral"
      className="pointer-events-none relative flex h-[56px] w-[58px] shrink-0 items-end justify-end sm:h-[66px] sm:w-[68px]"
    >
      <span className="absolute right-[18px] bottom-0 sm:right-[22px] sm:scale-[1.06]">
        <BotanicalBloom
          kind="tulip"
          palette="purple"
          sizePx={50}
          tiltDeg={-10}
          delayMs={100}
          swayRangeDeg={2.2}
          swayDurationMs={4500}
          readyToBloom={readyToBloom}
          bloomOnScroll={false}
        />
      </span>
      <span className="absolute right-[2px] bottom-0 sm:right-[3px] sm:scale-[1.06]">
        <BotanicalBloom
          kind="lily"
          palette="blue"
          sizePx={44}
          tiltDeg={14}
          delayMs={420}
          swayRangeDeg={2.6}
          swayDurationMs={4900}
          readyToBloom={readyToBloom}
          bloomOnScroll={false}
        />
      </span>
    </div>
  );
};

/**
 * Delicate centered botanical divider placed between selected paragraphs (20px–28px).
 * Blooms only when scrolled into view.
 */
export const ParagraphFloralDivider: React.FC<{
  spec: ParagraphDividerSpec;
  readyToBloom: boolean;
}> = ({ spec, readyToBloom }) => {
  return (
    <div
      aria-hidden="true"
      data-testid={`divider-${spec.id}`}
      className="my-2 flex items-center justify-center gap-2.5 py-0.5 sm:my-3"
    >
      <span className="h-px w-8 bg-[#4e6b52]/25 sm:w-12" />
      <span className="inline-flex items-end justify-center gap-1">
        <BotanicalBloom
          kind={spec.kind}
          palette={spec.palette}
          sizePx={spec.sizePx}
          tiltDeg={spec.tiltDeg}
          delayMs={80}
          swayRangeDeg={spec.swayRangeDeg}
          swayDurationMs={spec.swayDurationMs}
          readyToBloom={readyToBloom}
          bloomOnScroll
        />
        {spec.companion && (
          <BotanicalBloom
            kind={spec.companion.kind}
            palette={spec.companion.palette}
            sizePx={spec.companion.sizePx}
            tiltDeg={spec.companion.tiltDeg}
            delayMs={320}
            swayRangeDeg={spec.swayRangeDeg + 0.3}
            swayDurationMs={spec.swayDurationMs + 380}
            readyToBloom={readyToBloom}
            bloomOnScroll
          />
        )}
      </span>
      <span className="h-px w-8 bg-[#4e6b52]/25 sm:w-12" />
    </div>
  );
};

/**
 * Small tied bunch of tulips and a lily beside the sign-off (strictly <= 70px).
 */
export const SignOffBouquet: React.FC<{ readyToBloom: boolean }> = ({
  readyToBloom,
}) => {
  return (
    <div
      aria-hidden="true"
      data-testid="signoff-bouquet"
      className="relative flex h-[64px] w-[66px] shrink-0 items-end justify-center sm:h-[70px] sm:w-[70px]"
    >
      {/* Back center baby-blue lily */}
      <span className="pointer-events-none absolute bottom-0.5 left-1/2 -translate-x-1/2">
        <BotanicalBloom
          kind="lily"
          palette="blue"
          sizePx={56}
          tiltDeg={2}
          delayMs={180}
          swayRangeDeg={1.8}
          swayDurationMs={4900}
          readyToBloom={readyToBloom}
          bloomOnScroll
        />
      </span>
      {/* Left deep-purple tulip */}
      <span className="pointer-events-none absolute bottom-0.5 left-[5px]">
        <BotanicalBloom
          kind="tulip"
          palette="purple"
          sizePx={50}
          tiltDeg={-16}
          delayMs={420}
          swayRangeDeg={2.2}
          swayDurationMs={4400}
          readyToBloom={readyToBloom}
          bloomOnScroll
        />
      </span>
      {/* Right soft baby-blue tulip */}
      <span className="pointer-events-none absolute right-[5px] bottom-0.5">
        <BotanicalBloom
          kind="tulip"
          palette="blue"
          sizePx={46}
          tiltDeg={18}
          delayMs={640}
          swayRangeDeg={2.4}
          swayDurationMs={4600}
          readyToBloom={readyToBloom}
          bloomOnScroll
        />
      </span>
      {/* Delicate rose-gold ink bow tying the stems */}
      <svg
        viewBox="0 0 36 16"
        fill="none"
        className="pointer-events-none relative z-10 mb-[7px] h-[14px] w-[30px] opacity-85"
      >
        <path
          d="M18 8C13.5 3.8 8.2 4.6 8.8 8.2C9.4 11.4 14 10.6 18 8Z"
          stroke="#7a1c3f"
          strokeWidth="1.05"
          fill="rgba(122, 28, 63, 0.16)"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M18 8C22.5 3.8 27.8 4.6 27.2 8.2C26.6 11.4 22 10.6 18 8Z"
          stroke="#7a1c3f"
          strokeWidth="1.05"
          fill="rgba(122, 28, 63, 0.16)"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M17.2 8.8L13.6 14.2M18.8 8.8L22.4 14.2"
          stroke="#7a1c3f"
          strokeWidth="0.95"
          strokeLinecap="round"
        />
        <circle cx="18" cy="8" r="1.4" fill="#cfa093" stroke="#7a1c3f" strokeWidth="0.8" />
      </svg>
    </div>
  );
};

/**
 * A few loose tulip/lily petals that drift down once from the open book and fade out.
 * Never renders when prefers-reduced-motion is active.
 */
export const DriftingPetals: React.FC<{ active: boolean }> = ({ active }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!active || startedRef.current || prefersReducedMotion()) return;
    const container = containerRef.current;
    if (!container) return;

    let mounted = true;
    const animations: Array<{ cancel: () => void }> = [];

    loadAnime().then((anime) => {
      if (!mounted || !anime || startedRef.current) return;
      startedRef.current = true;

      const petalEls = Array.from(
        container.querySelectorAll<SVGSVGElement>('[data-drifting-petal]')
      );

      petalEls.forEach((el, index) => {
        const spec = DRIFTING_PETALS[index];
        if (!spec) return;

        animations.push(
          anime.animate(el, {
            translateX: [0, spec.driftX * 0.45, spec.driftX],
            translateY: [0, spec.fallY],
            rotate: [0, spec.rotateDeg],
            opacity: [0, 0.86, 0.65, 0],
            duration: spec.durationMs,
            delay: spec.delayMs,
            ease: 'inOutSine',
          })
        );
      });
    });

    return () => {
      mounted = false;
      animations.forEach((anim) => anim.cancel());
    };
  }, [active]);

  if (!active || prefersReducedMotion()) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-testid="drifting-petals"
      className="pointer-events-none fixed inset-0 z-25 overflow-hidden"
    >
      {DRIFTING_PETALS.map((spec) => {
        const c = getFlowerColors(spec.palette);
        return (
          <svg
            key={spec.id}
            data-drifting-petal={spec.id}
            viewBox="0 0 18 22"
            fill="none"
            className="absolute will-change-transform"
            style={{
              left: `${spec.startLeftPct}%`,
              top: `${spec.startTopPct}%`,
              width: `${Math.round(16 * spec.scale)}px`,
              height: `${Math.round(20 * spec.scale)}px`,
              opacity: 0,
            }}
          >
            <path
              d="M9 1C4.6 5.2 2.2 10.6 3.6 15.6C4.7 19.2 7.2 20.8 9 20.8C10.8 20.8 13.3 19.2 14.4 15.6C15.8 10.6 13.4 5.2 9 1Z"
              fill={c.petalFill}
              stroke={c.stroke}
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M9 4.2V18.2"
              stroke={c.vein}
              strokeWidth="0.6"
              strokeOpacity="0.4"
              strokeLinecap="round"
            />
          </svg>
        );
      })}
    </div>
  );
};
