import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  Loader2,
  Mail,
  Sparkles,
  X,
} from 'lucide-react';
import {
  getOrnamentLabel,
  resolveOrnamentPalette,
  type PublicOrnament,
} from '../types/ornament';
import {
  ChristmasGnomeCompanion,
  HolidayElfCompanion,
  NorthPolePostageStamp,
} from './HolidayCharacters';

function toLocalDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addMonths(base: Date, months: number): Date {
  const d = new Date(base);
  d.setMonth(d.getMonth() + months);
  return d;
}

function formatReadableDate(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

interface TimeCapsuleModalProps {
  ornament: PublicOrnament | null;
  defaultEmail?: string | null;
  onSkip: () => void;
  onSeal: (params: { slotIndex: number; email: string; unlockAt: string }) => Promise<void>;
}

export function TimeCapsuleModal({
  ornament,
  defaultEmail,
  onSkip,
  onSeal,
}: TimeCapsuleModalProps) {
  const { tomorrowStr, presetOptions } = useMemo(() => {
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const in3Months = addMonths(now, 3);
    const in6Months = addMonths(now, 6);
    const nextNye = '2027-12-31';

    return {
      tomorrowStr: toLocalDateInputValue(tomorrow),
      presetOptions: [
        { id: '3m', label: 'In 3 Months', dateStr: toLocalDateInputValue(in3Months) },
        { id: '6m', label: 'In 6 Months', dateStr: toLocalDateInputValue(in6Months) },
        {
          id: 'nye2027',
          label: "Next New Year's Eve — Dec 31, 2027",
          dateStr: nextNye,
        },
      ],
    };
  }, []);

  const [mode, setMode] = useState<'form' | 'sealed'>('form');
  const [email, setEmail] = useState(defaultEmail ?? '');
  const [selectedDate, setSelectedDate] = useState(presetOptions[2].dateStr);
  const [isSealing, setIsSealing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ornament) {
      setMode('form');
      setEmail(defaultEmail ?? '');
      setSelectedDate(presetOptions[2].dateStr);
      setError(null);
      setIsSealing(false);
    }
  }, [ornament, defaultEmail, presetOptions]);

  const palette = useMemo(
    () => (ornament ? resolveOrnamentPalette(ornament.ornament_color) : null),
    [ornament]
  );

  const handleSealSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ornament) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address so our helpers know where to deliver your wish.');
      return;
    }

    if (!selectedDate || selectedDate < tomorrowStr) {
      setError('Please pick a special day starting from tomorrow onward.');
      return;
    }

    setError(null);
    setIsSealing(true);
    try {
      const unlockIso = new Date(`${selectedDate}T09:00:00.000Z`).toISOString();
      await onSeal({
        slotIndex: ornament.slot_index,
        email: trimmedEmail,
        unlockAt: unlockIso,
      });
      setMode('sealed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save your reminder right now.');
    } finally {
      setIsSealing(false);
    }
  };

  return (
    <AnimatePresence>
      {ornament && palette && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:pl-20 bg-[#051410]/70 backdrop-blur-sm overflow-y-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Wrapper holding the storybook parchment card and companion characters */}
          <motion.div
            className="relative w-full max-w-xl my-auto pt-14 md:pt-0"
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: 'spring', stiffness: 310, damping: 27 }}
          >
            {/* Mobile Companions scaled neatly above the parchment card */}
            <div className="md:hidden absolute -top-2 inset-x-0 flex items-end justify-center gap-3 z-20 pointer-events-none">
              <HolidayElfCompanion className="w-20 h-28 -mb-3" />
              <ChristmasGnomeCompanion className="w-20 h-22 -mb-2" />
            </div>

            {/* Desktop Holiday Elf holding glowing lantern & golden quill along the left edge */}
            <HolidayElfCompanion className="hidden md:block absolute -left-16 top-10 z-20 w-32 h-48" />

            {/* Desktop Cozy Christmas Gnome (Tomte) hugging wax-sealed envelope at bottom-left */}
            <ChristmasGnomeCompanion className="hidden md:block absolute -left-12 -bottom-7 z-30 w-28 h-32" />

            {/* Warm Storybook Parchment Card with Double Gold-Trimmed Border */}
            <div className="relative storybook-card rounded-3xl text-[#3B2614] overflow-hidden">
              {/* Subtle corner gold flourishes */}
              <div className="pointer-events-none absolute top-3 left-3 w-5 h-5 border-t border-l border-[#D4AF37]/70 rounded-tl-sm" />
              <div className="pointer-events-none absolute top-3 right-3 w-5 h-5 border-t border-r border-[#D4AF37]/70 rounded-tr-sm" />
              <div className="pointer-events-none absolute bottom-3 left-3 w-5 h-5 border-b border-l border-[#D4AF37]/70 rounded-bl-sm" />
              <div className="pointer-events-none absolute bottom-3 right-3 w-5 h-5 border-b border-r border-[#D4AF37]/70 rounded-br-sm" />

              {/* Close button */}
              <button
                type="button"
                disabled={isSealing}
                onClick={onSkip}
                aria-label="Close reminder card"
                className="absolute top-4 right-4 z-20 p-2 rounded-full text-[#7C5A34] hover:text-crimson hover:bg-[#D4AF37]/15 transition-colors disabled:opacity-40"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Card Inner Content (extra left padding on desktop so characters never cover inputs) */}
              <div className="px-5 sm:px-7 md:pl-16 md:pr-8 pt-8 md:pt-7 pb-7">
                {/* Header */}
                <div className="pr-6 mb-5">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5E8CE] border border-[#D4AF37]/50 text-[11px] font-semibold text-[#7A5424] mb-2.5">
                    <span
                      className={`inline-block w-2.5 h-2.5 rounded-full bg-gradient-to-br ${palette.swatchClass} border border-black/15`}
                    />
                    <span>
                      {getOrnamentLabel(ornament.ornament_type)} • Branch #{ornament.slot_index}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="relative inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-crimson to-crimson-dark border border-[#D4AF37]/80 shadow-sm shrink-0">
                      <Mail className="w-4 h-4 text-[#FDF7EC]" />
                      <Sparkles className="w-3 h-3 text-fairy absolute -top-1 -right-1 drop-shadow" />
                    </span>
                    <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#064E3B] leading-tight">
                      Send a Note to Future You
                    </h2>
                  </div>

                  <p className="text-xs sm:text-sm text-[#6B4E31] leading-relaxed mt-2.5">
                    Your ornament is safely on the tree! Leave your email and our little helpers
                    will deliver this wish and photo back to you on your special day.
                  </p>
                </div>

                {mode === 'sealed' ? (
                  <div className="storybook-inner-box rounded-2xl p-6 text-center space-y-4">
                    <div className="mx-auto w-14 h-14 rounded-full bg-[#E8F5EE] border-2 border-[#D4AF37]/60 flex items-center justify-center shadow-sm">
                      <CheckCircle2 className="w-8 h-8 text-pine" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="font-serif text-lg font-bold text-pine-dark">
                        Tucked Safely Away for Future You!
                      </h3>
                      <p className="text-sm text-[#5E4226] leading-relaxed">
                        Our North Pole helpers will deliver your wish on{' '}
                        <span className="font-semibold text-crimson-dark">
                          {formatReadableDate(selectedDate)}
                        </span>{' '}
                        and sent a quick link to{' '}
                        <span className="font-semibold text-pine-dark">{email.trim()}</span> so you
                        can spot your glowing ornament anytime.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onSkip}
                      className="storybook-btn-crimson inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-[#FDF7EC] font-semibold text-sm transition-all"
                    >
                      <span>✦ Return to the Tree ✦</span>
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSealSubmit} className="space-y-5">
                    {error && (
                      <div className="rounded-xl bg-crimson/10 border border-crimson/30 px-3.5 py-2.5 text-xs font-medium text-crimson-dark">
                        {error}
                      </div>
                    )}

                    {/* Inner "A Helper's Promise" Storybook Box with North Pole Postage Stamp */}
                    <div className="relative storybook-inner-box rounded-2xl p-4 sm:p-5 space-y-4">
                      {/* Vintage North Pole Postage Stamp (Winking Santa + Wavy Postmark) */}
                      <NorthPolePostageStamp className="hidden sm:block absolute -top-2.5 right-2.5 w-28 h-22" />

                      {/* Promise Header */}
                      <div className="sm:pr-28 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-serif text-sm sm:text-base font-bold text-crimson-dark">
                            A Helper&apos;s Promise:
                          </h3>
                          <NorthPolePostageStamp className="sm:hidden w-20 h-16 shrink-0 -my-2" />
                        </div>
                        <p className="font-serif italic text-xs sm:text-sm text-[#6B4B2A]">
                          &ldquo;We&apos;ll guard your wish until it&apos;s time to open!&rdquo;
                        </p>
                      </div>

                      <div className="h-px bg-gradient-to-r from-transparent via-[#D4AF37]/45 to-transparent" />

                      {/* Email Input */}
                      <div className="space-y-1.5">
                        <label
                          htmlFor="capsule-email"
                          className="block text-xs font-semibold text-[#5C3D1E]"
                        >
                          Your Email Address
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-[#9A723A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="capsule-email"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              if (error) setError(null);
                            }}
                            placeholder="you@example.com"
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D4AF37]/55 bg-[#FFFDF8] text-sm text-[#3B2614] placeholder:text-[#A3845E] focus:outline-none focus:border-crimson focus:ring-2 focus:ring-crimson/15 transition-all"
                          />
                        </div>
                      </div>

                      {/* Quick-Select Date Pills + Custom Date Picker */}
                      <div className="space-y-2">
                        <label className="block text-xs font-semibold text-[#5C3D1E]">
                          When Should We Deliver It?
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {presetOptions.map((preset) => {
                            const active = selectedDate === preset.dateStr;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => {
                                  setSelectedDate(preset.dateStr);
                                  if (error) setError(null);
                                }}
                                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                                  active
                                    ? 'bg-crimson text-[#FDF7EC] border-[#D4AF37] shadow-sm'
                                    : 'bg-[#FFFDF8] text-[#5C3D1E] border-[#D4AF37]/45 hover:border-crimson/55 hover:text-crimson-dark'
                                }`}
                              >
                                {preset.label}
                              </button>
                            );
                          })}
                        </div>

                        <div className="relative pt-1">
                          <Calendar className="w-4 h-4 text-[#9A723A] absolute left-3.5 top-1/2 -translate-y-1/2 mt-0.5 pointer-events-none" />
                          <input
                            type="date"
                            aria-label="Custom unlock date"
                            min={tomorrowStr}
                            value={selectedDate}
                            onChange={(e) => {
                              setSelectedDate(e.target.value);
                              if (error) setError(null);
                            }}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D4AF37]/55 bg-[#FFFDF8] text-sm text-[#3B2614] focus:outline-none focus:border-crimson focus:ring-2 focus:ring-crimson/15 transition-all"
                          />
                        </div>
                      </div>

                      {/* Warm Non-Technical Privacy Note */}
                      <p className="text-[11px] sm:text-xs text-[#6B4E31] pt-0.5">
                        🔒 Kept private just for you until the day it opens.
                      </p>
                    </div>

                    {/* Bottom Storybook Actions */}
                    <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-1 md:pl-8">
                      <button
                        type="button"
                        disabled={isSealing}
                        onClick={onSkip}
                        className="px-4 py-2.5 rounded-2xl border border-[#D4AF37]/65 bg-[#F6E9D2] hover:bg-[#EFE0C2] text-[#5C3D1E] font-semibold text-xs sm:text-sm shadow-sm transition-colors disabled:opacity-50"
                      >
                        Just Leave It on the Tree
                      </button>

                      <button
                        type="submit"
                        disabled={isSealing}
                        className="storybook-btn-crimson inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-[#FDF7EC] font-semibold text-sm transition-all active:scale-[0.98] disabled:opacity-70"
                      >
                        {isSealing ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-fairy" />
                            <span>Saving your note…</span>
                          </>
                        ) : (
                          <span>✦ Remind Me Later ✦</span>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
