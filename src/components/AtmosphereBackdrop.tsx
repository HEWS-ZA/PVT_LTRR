import React, { useEffect, useMemo, useRef } from 'react';
import { loadAnime } from '../utils/motion';
import { getNoiseBackgroundImage } from '../utils/noiseTextures';

interface AtmosphereBackdropProps {
  dimmed?: boolean;
}

export const AtmosphereBackdrop: React.FC<AtmosphereBackdropProps> = React.memo(({
  dimmed = false,
}) => {
  const filmGrainBg = useMemo(() => getNoiseBackgroundImage('film'), []);
  const blobARef = useRef<HTMLDivElement | null>(null);
  const blobBRef = useRef<HTMLDivElement | null>(null);
  const blobCRef = useRef<HTMLDivElement | null>(null);
  const candleCoreRef = useRef<HTMLDivElement | null>(null);
  const dimScrimRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    const animations: Array<{ cancel: () => void }> = [];

    loadAnime().then((anime) => {
      if (!active || !anime) return;

      if (blobARef.current) {
        animations.push(
          anime.animate(blobARef.current, {
            translateX: [0, 26],
            translateY: [0, -22],
            scale: [1, 1.07],
            opacity: [0.68, 0.88],
            duration: 9000,
            alternate: true,
            loop: true,
            ease: 'inOutSine',
          })
        );
      }

      if (blobBRef.current) {
        animations.push(
          anime.animate(blobBRef.current, {
            translateX: [0, -24],
            translateY: [0, 20],
            scale: [1, 1.06],
            opacity: [0.6, 0.82],
            duration: 11000,
            alternate: true,
            loop: true,
            ease: 'inOutSine',
          })
        );
      }

      if (blobCRef.current) {
        animations.push(
          anime.animate(blobCRef.current, {
            translateX: [0, 18],
            translateY: [0, 24],
            scale: [0.98, 1.08],
            opacity: [0.55, 0.78],
            duration: 10000,
            alternate: true,
            loop: true,
            ease: 'inOutSine',
          })
        );
      }

      if (candleCoreRef.current) {
        animations.push(
          anime.animate(candleCoreRef.current, {
            scale: [0.95, 1.08],
            opacity: [0.35, 0.58],
            duration: 5200,
            alternate: true,
            loop: true,
            ease: 'inOutSine',
          })
        );
      }
    });

    return () => {
      active = false;
      animations.forEach((anim) => anim.cancel());
    };
  }, []);

  useEffect(() => {
    const scrim = dimScrimRef.current;
    if (!scrim) return;

    let active = true;
    let dimAnim: { cancel: () => void } | null = null;
    const targetOpacity = dimmed ? 0.42 : 0;

    loadAnime().then((anime) => {
      if (!active) return;
      if (!anime) {
        scrim.style.opacity = String(targetOpacity);
        return;
      }
      dimAnim = anime.animate(scrim, {
        opacity: targetOpacity,
        duration: 1400,
        ease: 'inOutSine',
      });
    });

    return () => {
      active = false;
      dimAnim?.cancel();
    };
  }, [dimmed]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden bg-[#0f0518]"
    >
      {/* Ambient candlelit deep base glow */}
      <div
        className="absolute inset-0 opacity-95"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(91, 26, 94, 0.36) 0%, rgba(42, 15, 61, 0.48) 52%, rgba(18, 6, 29, 0.92) 100%)',
        }}
      />

      {/* Slowly glowing & drifting diffused plum / wine / deep magenta blobs */}
      <div
        ref={blobARef}
        className="absolute -left-[22%] -top-[20%] h-[76vmax] w-[76vmax] rounded-full opacity-75 will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(91, 26, 94, 0.56) 0%, rgba(42, 15, 61, 0.34) 34%, rgba(42, 15, 61, 0.12) 56%, rgba(15, 5, 24, 0) 74%)',
        }}
      />

      <div
        ref={blobBRef}
        className="absolute -right-[22%] top-[12%] h-[72vmax] w-[72vmax] rounded-full opacity-70 will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(138, 28, 74, 0.44) 0%, rgba(91, 26, 94, 0.24) 36%, rgba(42, 15, 61, 0.08) 58%, rgba(15, 5, 24, 0) 74%)',
        }}
      />

      <div
        ref={blobCRef}
        className="absolute -bottom-[24%] left-[8%] h-[72vmax] w-[72vmax] rounded-full opacity-65 will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(42, 15, 61, 0.72) 0%, rgba(138, 28, 74, 0.28) 38%, rgba(42, 15, 61, 0.08) 58%, rgba(15, 5, 24, 0) 75%)',
        }}
      />

      {/* Subtle warm rose-gold candle core behind center stage */}
      <div
        ref={candleCoreRef}
        className="absolute left-1/2 top-1/2 h-[54vmax] w-[54vmax] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(207, 160, 147, 0.18) 0%, rgba(138, 28, 74, 0.1) 38%, rgba(15, 5, 24, 0) 70%)',
        }}
      />

      {/* Cached PNG film grain tile (zero live SVG feTurbulence cost) */}
      <div
        className="absolute inset-0 opacity-75"
        style={{
          backgroundImage: filmGrainBg || undefined,
          backgroundRepeat: 'repeat',
          backgroundSize: '128px 128px',
        }}
      />

      {/* Deep peripheral dark vignette (keeps plum/wine warmth along narrow mobile edges) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, transparent 32%, rgba(22, 8, 34, 0.42) 76%, rgba(12, 4, 20, 0.72) 100%)',
        }}
      />

      {/* Subtle dim scrim triggered softly at "Now come closer." */}
      <div
        ref={dimScrimRef}
        className="absolute inset-0 bg-[#08020d] opacity-0"
      />
    </div>
  );
});
