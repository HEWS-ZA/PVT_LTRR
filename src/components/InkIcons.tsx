import React, { useEffect, useRef } from 'react';
import { InkIconKind } from '../utils/letterParser';
import { loadAnime } from '../utils/motion';

interface InkIconProps {
  kind: InkIconKind;
  delayMs?: number;
  className?: string;
}

export const InkIcon: React.FC<InkIconProps> = ({ kind, delayMs = 0, className = '' }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;

    let active = true;
    const animations: Array<{ cancel: () => void }> = [];

    loadAnime().then((anime) => {
      if (!active || !anime) return;

      // Subtle fade-in
      animations.push(
        anime.animate(el, {
          opacity: [0, 1],
          duration: 950,
          delay: delayMs,
          ease: 'outCubic',
        })
      );

      // Gentle ambient motion using transform & opacity only
      if (kind === 'heart') {
        animations.push(
          anime.animate(el, {
            scale: [1, 1.1],
            duration: 1350,
            delay: delayMs + 400,
            alternate: true,
            loop: true,
            ease: 'inOutSine',
          })
        );
      } else if (kind === 'tulip' || kind === 'lily') {
        el.style.transformOrigin = '50% 90%';
        animations.push(
          anime.animate(el, {
            rotate: [-4, 4],
            duration: 2400,
            delay: delayMs + 300,
            alternate: true,
            loop: true,
            ease: 'inOutSine',
          })
        );
      } else {
        animations.push(
          anime.animate(el, {
            translateY: [0, 3.5],
            opacity: [0.85, 1, 0.72],
            duration: 2200,
            delay: delayMs + 350,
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
  }, [kind, delayMs]);

  const baseClass = `inline-block h-[1.08em] w-[1.08em] align-[-0.16em] mx-[0.2em] select-none will-change-transform ${className}`;

  switch (kind) {
    case 'heart':
      return (
        <svg
          ref={svgRef}
          data-icon-kind="heart"
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className={baseClass}
        >
          <path
            d="M12 20.2C12 20.2 4.2 14.9 3.6 9.3C3.2 6.1 5.6 4.1 8.1 4.3C10.1 4.4 11.4 5.9 12 7.3C12.6 5.9 13.9 4.4 15.9 4.3C18.4 4.1 20.8 6.1 20.4 9.3C19.8 14.9 12 20.2 12 20.2Z"
            stroke="#7a1c3f"
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7.2 7.8C6.6 8.5 6.4 9.5 6.8 10.6"
            stroke="#2e1245"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'tulip':
      return (
        <svg
          ref={svgRef}
          data-icon-kind="tulip"
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className={baseClass}
        >
          <path
            d="M12 21.2V11.8"
            stroke="#2e1245"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <path
            d="M12 18.8C9.8 18.5 8.1 17 7.6 14.9C9.6 15.2 11.1 16.5 12 18.4"
            stroke="#2e1245"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 11.9C8.9 11.9 7.3 9.7 7.6 6.4C7.7 5.2 8.2 4.1 8.7 3.4C9.8 4.4 10.7 5.5 12 6.8C13.3 5.5 14.2 4.4 15.3 3.4C15.8 4.1 16.3 5.2 16.4 6.4C16.7 9.7 15.1 11.9 12 11.9Z"
            stroke="#7a1c3f"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 6.8V3.2"
            stroke="#7a1c3f"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'lily':
      return (
        <svg
          ref={svgRef}
          data-icon-kind="lily"
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className={baseClass}
        >
          <path
            d="M12 21C11.8 17.5 12 14.5 12.6 11.8"
            stroke="#2e1245"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M12.3 12.2C9 11.4 6.7 8.4 6.6 4.7C9.6 5.2 11.7 7.5 12.6 11.6"
            stroke="#7a1c3f"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12.6 12C15.9 11.2 18.2 8.2 18.3 4.5C15.3 5 13.2 7.3 12.3 11.4"
            stroke="#7a1c3f"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 11.6C11.4 8.2 11.7 5.2 12.5 2.8C13.3 5.2 13.6 8.2 12.5 11.6Z"
            stroke="#2e1245"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 9.2L11.2 6.8M12.5 9.2L13.8 6.8"
            stroke="#2e1245"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'raindrop':
      return (
        <svg
          ref={svgRef}
          data-icon-kind="raindrop"
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className={baseClass}
        >
          <path
            d="M12 3.3C12 3.3 6.5 10.6 6.5 14.8C6.5 18 8.9 20.5 12 20.5C15.1 20.5 17.5 18 17.5 14.8C17.5 10.6 12 3.3 12 3.3Z"
            stroke="#2e1245"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.6 15.2C9.6 16.7 10.6 17.8 11.9 18"
            stroke="#7a1c3f"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'sweat':
      return (
        <svg
          ref={svgRef}
          data-icon-kind="sweat"
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className={baseClass}
        >
          <path
            d="M9.4 4.2C9.4 4.2 5.4 9.7 5.4 12.9C5.4 15.2 7.2 17 9.4 17C11.6 17 13.4 15.2 13.4 12.9C13.4 9.7 9.4 4.2 9.4 4.2Z"
            stroke="#7a1c3f"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16.5 11.2C16.5 11.2 14.1 14.5 14.1 16.5C14.1 18 15.2 19.2 16.5 19.2C17.8 19.2 18.9 18 18.9 16.5C18.9 14.5 16.5 11.2 16.5 11.2Z"
            stroke="#2e1245"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7.9 13.1C7.9 14 8.5 14.7 9.3 14.9"
            stroke="#2e1245"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </svg>
      );
  }
};
