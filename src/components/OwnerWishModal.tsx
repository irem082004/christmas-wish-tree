import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Clock,
  Lock,
  Sparkles,
  Unlock,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import {
  FONT_STYLES,
  getOrnamentLabel,
  resolveOrnamentPalette,
  type OwnedWish,
} from '../types/ornament';
import { createSignedWishPhotoUrl } from '../lib/supabase';

interface CountdownParts {
  isUnlocked: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeCountdown(unlockAtIso: string | null): CountdownParts | null {
  if (!unlockAtIso) return null;
  const targetMs = new Date(unlockAtIso).getTime();
  if (Number.isNaN(targetMs)) return null;

  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { isUnlocked: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { isUnlocked: false, days, hours, minutes, seconds };
}

function formatFullDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed);
}

interface OwnerWishModalProps {
  wish: OwnedWish | null;
  onClose: () => void;
}

/**
 * Private Sealed-Parchment Viewer accessible ONLY when an authenticated owner
 * clicks their own golden-highlighted ornament on the 3D tree.
 */
export function OwnerWishModal({ wish, onClose }: OwnerWishModalProps) {
  const [signedPhotoUrl, setSignedPhotoUrl] = useState<string | null>(null);
  const [loadingPhoto, setLoadingPhoto] = useState(false);
  const [countdown, setCountdown] = useState<CountdownParts | null>(() =>
    wish ? computeCountdown(wish.unlock_at) : null
  );

  // Live 1-second countdown tick until unlock_at
  useEffect(() => {
    if (!wish) {
      setCountdown(null);
      return;
    }

    setCountdown(computeCountdown(wish.unlock_at));
    if (!wish.unlock_at) return;

    const interval = window.setInterval(() => {
      setCountdown(computeCountdown(wish.unlock_at));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [wish]);

  // Fetch short-lived signed URL for private photo attachment if present
  useEffect(() => {
    let active = true;
    if (!wish?.photo_url) {
      setSignedPhotoUrl(null);
      setLoadingPhoto(false);
      return;
    }

    setLoadingPhoto(true);
    void createSignedWishPhotoUrl(wish.photo_url, 300).then((url) => {
      if (!active) return;
      setSignedPhotoUrl(url);
      setLoadingPhoto(false);
    });

    return () => {
      active = false;
    };
  }, [wish?.id, wish?.photo_url]);

  // Escape key dismissal
  useEffect(() => {
    if (!wish) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [wish, onClose]);

  const palette = useMemo(
    () => (wish ? resolveOrnamentPalette(wish.ornament_color) : null),
    [wish]
  );

  const fontOption = useMemo(
    () => FONT_STYLES.find((f) => f.id === wish?.font_style) ?? FONT_STYLES[0],
    [wish?.font_style]
  );

  return (
    <AnimatePresence>
      {wish && palette && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-5 bg-[#03120e]/75 backdrop-blur-md overflow-y-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="relative w-full max-w-2xl my-auto rounded-3xl bg-snow/95 backdrop-blur-md text-[#1c1917] border border-amber-400/50 shadow-[0_24px_70px_rgba(0,0,0,0.55)] overflow-hidden"
            initial={{ opacity: 0, scale: 0.93, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-[#fffdf4] via-[#fff5f5] to-snow border-b border-crimson/15">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-10 h-10 rounded-full shrink-0 bg-gradient-to-br ${palette.swatchClass} ring-2 ring-amber-400/80 shadow-inner flex items-center justify-center`}
                >
                  <Sparkles
                    className={`w-4 h-4 ${
                      palette.id === 'snow_white' ? 'text-crimson' : 'text-fairy'
                    }`}
                  />
                </span>
                <div className="min-w-0">
                  <h2 className="font-serif text-lg sm:text-xl font-bold text-pine-dark truncate">
                    Your Sealed Time Capsule
                  </h2>
                  <p className="text-xs text-stone-500 truncate">
                    {getOrnamentLabel(wish.ornament_type)} • Branch #{wish.slot_index} • Hung on{' '}
                    {formatFullDate(wish.created_at)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close time capsule viewer"
                className="p-2 rounded-full text-stone-500 hover:text-crimson hover:bg-crimson/10 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-7 max-h-[82vh] overflow-y-auto space-y-5">
              {/* Live Countdown Banner */}
              {countdown && (
                <div
                  className={`rounded-2xl px-4 py-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    countdown.isUnlocked
                      ? 'bg-emerald-50/90 border-emerald-300 text-pine-dark'
                      : 'bg-gradient-to-r from-[#fffbeb] via-[#fff5f5] to-[#fffbeb] border-amber-300/70 text-amber-950'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {countdown.isUnlocked ? (
                      <Unlock className="w-5 h-5 text-pine shrink-0" />
                    ) : (
                      <Clock className="w-5 h-5 text-crimson shrink-0" />
                    )}
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider">
                        {countdown.isUnlocked
                          ? 'Time Capsule Unlocked'
                          : 'Countdown to Future Delivery'}
                      </p>
                      <p className="text-[11px] opacity-80">
                        {wish.unlock_at
                          ? `Scheduled for ${formatFullDate(wish.unlock_at)}`
                          : 'Saved to your private account'}
                      </p>
                    </div>
                  </div>

                  {!countdown.isUnlocked && (
                    <div className="flex items-center gap-2 tabular-nums">
                      {[
                        { label: 'Days', value: countdown.days },
                        { label: 'Hrs', value: countdown.hours },
                        { label: 'Min', value: countdown.minutes },
                        { label: 'Sec', value: countdown.seconds },
                      ].map((unit) => (
                        <div
                          key={unit.label}
                          className="min-w-[48px] px-2 py-1.5 rounded-xl bg-white/90 border border-crimson/15 text-center shadow-sm"
                        >
                          <div className="text-sm sm:text-base font-bold text-crimson-dark leading-none">
                            {String(unit.value).padStart(2, '0')}
                          </div>
                          <div className="text-[9px] uppercase tracking-wider text-stone-500 mt-1">
                            {unit.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Antique Parchment Scroll Viewer */}
              <div className="relative mx-auto py-1">
                {/* Top curled scroll roller */}
                <div className="relative z-10 flex items-center justify-center -mb-2.5">
                  <div className="w-4 h-6 rounded-l-full bg-gradient-to-b from-amber-600 via-amber-800 to-amber-950 shadow-md border-r border-amber-400/40" />
                  <div className="flex-1 h-6 rounded-sm parchment-roller shadow-lg border-y border-amber-900/30 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-amber-100/45 via-transparent to-amber-950/35" />
                  </div>
                  <div className="w-4 h-6 rounded-r-full bg-gradient-to-b from-amber-600 via-amber-800 to-amber-950 shadow-md border-l border-amber-400/40" />
                </div>

                {/* Parchment body */}
                <div className="relative mx-2.5 px-6 sm:px-9 py-7 parchment-sheet shadow-parchment border-x border-amber-900/25">
                  <div className="pointer-events-none absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-amber-900/25" />
                  <div className="pointer-events-none absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-amber-900/25" />
                  <div className="pointer-events-none absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2 border-amber-900/25" />
                  <div className="pointer-events-none absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-amber-900/25" />

                  <div className="text-center mb-4">
                    <span className="inline-block text-[11px] uppercase tracking-[0.25em] text-amber-950/60 font-serif font-semibold">
                      ✦ Private Time Capsule Parchment ✦
                    </span>
                  </div>

                  <div className="flex flex-col md:flex-row gap-6 items-start">
                    <div className="flex-1 min-w-0">
                      <p
                        className={`whitespace-pre-wrap break-words text-[#3d2310] ${fontOption.className}`}
                      >
                        {wish.wish_text}
                      </p>
                    </div>

                    {wish.photo_url && (
                      <div className="md:w-44 shrink-0 self-center md:self-start">
                        <div className="relative rotate-[-2deg]">
                          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 w-8 h-8 rounded-full wax-seal flex items-center justify-center shadow-md">
                            <Sparkles className="w-3.5 h-3.5 text-amber-200/90" />
                          </div>
                          <div className="bg-[#fdfaf2] p-2 pb-5 rounded-sm shadow-lg border border-amber-900/20 w-44">
                            <div className="w-full h-32 overflow-hidden rounded-[2px] bg-amber-950/10 flex items-center justify-center">
                              {loadingPhoto ? (
                                <span className="text-[11px] text-amber-950/60">
                                  Decrypting photo…
                                </span>
                              ) : signedPhotoUrl ? (
                                <img
                                  src={signedPhotoUrl}
                                  alt="Sealed private memory"
                                  className="w-full h-full object-cover sepia-[0.14] contrast-[1.03]"
                                />
                              ) : (
                                <div className="flex flex-col items-center gap-1 text-amber-950/50 px-2 text-center">
                                  <ImageIcon className="w-5 h-5" />
                                  <span className="text-[10px]">Private photo unavailable</span>
                                </div>
                              )}
                            </div>
                            <p className="text-[10px] text-center font-cursive text-amber-950/75 mt-1.5">
                              Sealed Memory
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom curled scroll roller */}
                <div className="relative z-10 flex items-center justify-center -mt-2.5">
                  <div className="w-4 h-6 rounded-l-full bg-gradient-to-b from-amber-600 via-amber-800 to-amber-950 shadow-md border-r border-amber-400/40" />
                  <div className="flex-1 h-6 rounded-sm parchment-roller shadow-lg border-y border-amber-900/30 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-amber-100/45 via-transparent to-amber-950/35" />
                  </div>
                  <div className="w-4 h-6 rounded-r-full bg-gradient-to-b from-amber-600 via-amber-800 to-amber-950 shadow-md border-l border-amber-400/40" />
                </div>
              </div>

              {/* Privacy Footer */}
              <div className="flex items-center justify-between text-xs text-stone-500 pt-1">
                <span className="flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-pine shrink-0" />
                  <span>Only visible to {wish.owner_email}</span>
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-pine hover:bg-pine-dark text-snow font-medium text-xs transition-colors"
                >
                  Close Capsule
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
