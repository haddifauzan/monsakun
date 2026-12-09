"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isSoundMuted, playSound, setSoundMuted } from "@/lib/student-sound";

const BGM_VOLUME = 0.025;

export function StudentSoundControl() {
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const [muted, setMuted] = useState(false);

  // Sync initial preference & start BGM on first user gesture when unmuted
  useEffect(() => {
    const savedMuted = isSoundMuted();
    if (savedMuted) {
      queueMicrotask(() => setMuted(true));
    }

    const bgm = bgmRef.current;
    if (!bgm) return;
    bgm.volume = BGM_VOLUME;

    const tryStartBgm = () => {
      if (!isSoundMuted() && bgm.paused) {
        void bgm.play().catch(() => {
          // Browser may require another user interaction
        });
      }
    };

    if (!savedMuted) {
      tryStartBgm();
    }

    window.addEventListener("pointerdown", tryStartBgm, { passive: true });
    window.addEventListener("keydown", tryStartBgm, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", tryStartBgm);
      window.removeEventListener("keydown", tryStartBgm);
    };
  }, []);

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    setSoundMuted(nextMuted);

    const bgm = bgmRef.current;
    if (bgm) {
      if (nextMuted) {
        bgm.pause();
      } else {
        bgm.volume = BGM_VOLUME;
        void bgm.play().catch(() => {});
        playSound("select");
      }
    }
  };

  return (
    <>
      <audio ref={bgmRef} src="/sounds/bgm.mp3" loop preload="none" />
      <button
        type="button"
        onClick={handleToggleMute}
        aria-label={muted ? "Nyalakan Suara" : "Matikan Suara"}
        title={muted ? "Nyalakan Musik & Efek Suara" : "Matikan Musik & Efek Suara"}
        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shadow-[0_4px_0_rgba(51,51,68,0.20)] student-btn cursor-pointer transition-colors ${
          muted
            ? "bg-white/85 text-brand-muted-strong"
            : "bg-white text-brand-primary-ink"
        }`}
      >
        {muted ? (
          <VolumeX className="w-5 h-5" />
        ) : (
          <Volume2 className="w-5 h-5" />
        )}
      </button>
    </>
  );
}
