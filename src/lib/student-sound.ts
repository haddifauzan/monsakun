const SOUND_MUTED_KEY = "monsakun_student_sound_muted";

export type StudentSfxName =
  | "click"
  | "select"
  | "back"
  | "card-place"
  | "card-remove"
  | "locked"
  | "hint"
  | "wrong"
  | "correct"
  | "level-up";

const SFX_VOLUME: Record<StudentSfxName, number> = {
  click: 0.9,
  select: 0.85,
  back: 0.85,
  "card-place": 0.85,
  "card-remove": 0.75,
  locked: 0.85,
  hint: 0.9,
  wrong: 0.85,
  correct: 0.95,
  "level-up": 1.0,
};

const audioCache = new Map<StudentSfxName, HTMLAudioElement>();

/**
 * Checks whether student audio (BGM & SFX) is muted in localStorage.
 */
export function isSoundMuted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SOUND_MUTED_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Persists the student's mute preference in localStorage.
 */
export function setSoundMuted(muted: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SOUND_MUTED_KEY, muted ? "1" : "0");
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Plays a short sound effect from `/sounds/<name>.mp3` unless muted.
 * Caches Audio elements so button clicks play immediately without re-fetching.
 */
export function playSound(name: StudentSfxName): void {
  if (typeof window === "undefined" || isSoundMuted()) return;
  try {
    let audio = audioCache.get(name);
    if (!audio) {
      audio = new Audio(`/sounds/${name}.mp3`);
      audioCache.set(name, audio);
    }
    audio.volume = SFX_VOLUME[name];
    audio.currentTime = 0;
    void audio.play().catch(() => {
      // Ignore autoplay restrictions before first user interaction
    });
  } catch {
    // Ignore unsupported audio environment
  }
}
