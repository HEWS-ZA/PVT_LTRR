import { useCallback, useEffect, useRef, useState } from 'react';
import { AtmosphereBackdrop } from './components/AtmosphereBackdrop';
import { DriftingPetals } from './components/BotanicalIcons';
import { BookRefs, CoverScreen } from './components/CoverScreen';
import { GateScreen } from './components/GateScreen';
import { ParchmentLetter } from './components/ParchmentLetter';
import { loadAnime } from './utils/motion';

type Stage = 'gate' | 'transition' | 'cover' | 'letter';

function getInitialState(): { stage: Stage; nickname: string } {
  if (typeof window === 'undefined') {
    return { stage: 'gate', nickname: '' };
  }
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') {
    const presetName = params.get('name')?.trim() || 'Elena';
    const requestedStage = params.get('stage');
    if (requestedStage === 'cover') {
      return { stage: 'cover', nickname: presetName };
    }
    return { stage: 'letter', nickname: presetName };
  }
  return { stage: 'gate', nickname: '' };
}

export default function App() {
  const initial = getInitialState();
  const [stage, setStage] = useState<Stage>(initial.stage);
  const [nickname, setNickname] = useState<string>(initial.nickname);
  const [isDimmed, setIsDimmed] = useState(false);
  const [bloomReady, setBloomReady] = useState(initial.stage === 'letter');
  const [petalsActive, setPetalsActive] = useState(false);

  const gateLayerRef = useRef<HTMLDivElement | null>(null);
  const bookStageRef = useRef<HTMLDivElement | null>(null);
  const bookRef = useRef<HTMLDivElement | null>(null);
  const coverRef = useRef<HTMLDivElement | null>(null);
  const pagesRef = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const basePageRef = useRef<HTMLDivElement | null>(null);
  const letterLayerRef = useRef<HTMLDivElement | null>(null);
  const activeTimelineRef = useRef<{ cancel: () => void } | null>(null);
  const bloomTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (bloomTimerRef.current !== null) {
        window.clearTimeout(bloomTimerRef.current);
      }
    };
  }, []);

  const bookRefs: BookRefs = {
    bookRef,
    coverRef,
    pagesRef,
    basePageRef,
  };

  const handleUnlockGate = useCallback((acceptedNickname: string) => {
    setNickname(acceptedNickname);
    setStage('transition');

    // One unified 3.75s anime.js timeline:
    // 1. Gate fades out (keyboard already closed on submit)
    // 2. Closed maroon book rises into center
    // 3. Short pause, then front cover swings open on left spine in 3D
    // 4. Three parchment pages flip right after it
    // 5. Open page grows to fill the screen and becomes the letter ("Sweet cheeks,")
    window.requestAnimationFrame(() => {
      loadAnime().then((anime) => {
        if (
          !anime ||
          !gateLayerRef.current ||
          !bookStageRef.current ||
          !bookRef.current ||
          !coverRef.current ||
          !letterLayerRef.current
        ) {
          setBloomReady(true);
          setStage('letter');
          return;
        }

        const gateEl = gateLayerRef.current;
        const bookStageEl = bookStageRef.current;
        const bookEl = bookRef.current;
        const coverEl = coverRef.current;
        const letterEl = letterLayerRef.current;
        const pageEls = pagesRef.current.filter(
          (page): page is HTMLDivElement => Boolean(page)
        );

        // Compute horizontal shift so the entire open spread fits inside even a 320px phone
        const bookWidth = bookEl.getBoundingClientRect().width || 160;
        const openShiftX = Math.round(bookWidth * 0.44);

        // Prepare hidden initial states only once anime.js has confirmed loaded
        bookStageEl.style.opacity = '0';
        letterEl.style.opacity = '0';

        const tl = anime.createTimeline({
          onComplete: () => {
            activeTimelineRef.current = null;
            letterEl.style.opacity = '1';
            letterEl.style.transform = '';
            setBloomReady(true);
            setStage('letter');
          },
        });

        activeTimelineRef.current = tl;

        // Trigger stem drawing & loose petals drifting down once as the open book reveals the page
        if (bloomTimerRef.current !== null) {
          window.clearTimeout(bloomTimerRef.current);
        }
        bloomTimerRef.current = window.setTimeout(() => {
          bloomTimerRef.current = null;
          setBloomReady(true);
          setPetalsActive(true);
        }, 2880);

        // 1. Gate fades out softly (0ms -> 600ms)
        tl.add(
          gateEl,
          {
            opacity: [1, 0],
            translateY: [0, -12],
            duration: 600,
            ease: 'inOutCubic',
          },
          0
        )
          // 2. Closed maroon book rises into centre (420ms -> 1080ms)
          .add(
            bookStageEl,
            {
              opacity: [0, 1],
              duration: 500,
              ease: 'outCubic',
            },
            420
          )
          .add(
            bookEl,
            {
              translateY: [40, 0],
              scale: [0.92, 1],
              duration: 680,
              ease: 'outCubic',
            },
            420
          )
          // 3. Short pause (~370ms), then shift right slightly & swing front cover open in 3D (1450ms -> 2400ms)
          .add(
            bookEl,
            {
              translateX: [0, openShiftX],
              duration: 950,
              ease: 'inOutCubic',
            },
            1450
          )
          .add(
            coverEl,
            {
              rotateY: [0, -162],
              duration: 950,
              ease: 'inOutCubic',
            },
            1450
          );

        // 4. Three parchment pages flip right after the cover
        pageEls.forEach((pageEl, index) => {
          tl.add(
            pageEl,
            {
              rotateY: [0, -155 + index * 5],
              duration: 750,
              ease: 'inOutCubic',
            },
            1850 + index * 220
          );
        });

        // 5. Open page grows to fill the screen and becomes the letter (2900ms -> 3750ms)
        tl.add(
          bookStageEl,
          {
            opacity: [1, 0],
            scale: [1, 1.16],
            duration: 750,
            ease: 'inOutCubic',
          },
          2920
        ).add(
          letterEl,
          {
            opacity: [0, 1],
            scale: [0.8, 1],
            translateY: [10, 0],
            duration: 850,
            ease: 'outCubic',
          },
          2900
        );
      });
    });
  }, []);

  const handleFinishTransition = useCallback(() => {
    if (bloomTimerRef.current !== null) {
      window.clearTimeout(bloomTimerRef.current);
      bloomTimerRef.current = null;
    }
    if (stage === 'transition') {
      activeTimelineRef.current?.cancel();
      activeTimelineRef.current = null;
      if (letterLayerRef.current) {
        letterLayerRef.current.style.opacity = '1';
        letterLayerRef.current.style.transform = '';
      }
      setBloomReady(true);
      setPetalsActive(true);
      setStage('letter');
    } else if (stage === 'cover') {
      setBloomReady(true);
      setPetalsActive(true);
      setStage('letter');
    }
  }, [stage]);

  const handleTurnVisible = useCallback(() => {
    setIsDimmed(true);
  }, []);

  const showGate = stage === 'gate' || stage === 'transition';
  const showLetter = stage === 'transition' || stage === 'letter';

  return (
    <div
      data-stage={stage}
      className="relative min-h-dvh w-full overflow-x-clip bg-[#0f0518] text-[#ecdcd5]"
    >
      <AtmosphereBackdrop dimmed={isDimmed} />

      {/* Keep GateScreen mounted steadily during fade-out */}
      {showGate && (
        <div
          ref={gateLayerRef}
          className={
            stage === 'transition'
              ? 'pointer-events-none fixed inset-0 z-30 flex items-center justify-center will-change-transform'
              : 'relative z-10 w-full will-change-transform'
          }
        >
          <GateScreen onUnlock={handleUnlockGate} disabled={stage === 'transition'} />
        </div>
      )}

      {/* 3D Maroon Book Opening Layer */}
      {stage === 'transition' && (
        <div
          ref={bookStageRef}
          data-testid="book-opening-stage"
          className="fixed inset-0 z-20 flex items-center justify-center overflow-x-clip will-change-transform"
        >
          <CoverScreen
            nickname={nickname}
            onOpened={handleFinishTransition}
            bookRefs={bookRefs}
            externalControl
          />
        </div>
      )}

      {/* Standalone Book preview (?autostart=1&stage=cover) */}
      {stage === 'cover' && (
        <CoverScreen nickname={nickname} onOpened={handleFinishTransition} />
      )}

      <DriftingPetals active={petalsActive} />

      {/* Keep ParchmentLetter stably mounted across transition -> letter to prevent double-reveal */}
      {showLetter && (
        <div
          ref={letterLayerRef}
          className="relative z-10 w-full will-change-transform"
        >
          <ParchmentLetter
            nickname={nickname}
            onTurnVisible={handleTurnVisible}
            readyToReveal={stage === 'letter'}
            bloomReady={bloomReady}
          />
        </div>
      )}
    </div>
  );
}
