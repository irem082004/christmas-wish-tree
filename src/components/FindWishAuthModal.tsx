import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, KeyRound, Loader2, Mail, Sparkles, X } from 'lucide-react';

interface FindWishAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendMagicLink: (email: string) => Promise<void>;
}

export function FindWishAuthModal({
  isOpen,
  onClose,
  onSendMagicLink,
}: FindWishAuthModalProps) {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setError(null);
      setSending(false);
      setSentTo(null);
    }
  }, [isOpen]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter the email address you used to seal your time capsule.');
      return;
    }

    setError(null);
    setSending(true);
    try {
      await onSendMagicLink(trimmed);
      setSentTo(trimmed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send Magic Link.');
    } finally {
      setSending(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#03120e]/70 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            if (!sending) onClose();
          }}
        >
          <motion.div
            className="relative w-full max-w-md rounded-3xl bg-snow/95 backdrop-blur-md text-[#1c1917] border border-crimson/25 shadow-2xl overflow-hidden"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 330, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-snow via-[#fff5f5] to-snow border-b border-crimson/15">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-pine text-fairy flex items-center justify-center shadow-sm">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-serif text-lg font-bold text-pine-dark leading-tight">
                    Find My Ornament
                  </h2>
                  <p className="text-[11px] text-stone-500">
                    Revisit your glowing wish on the tree
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={sending}
                onClick={onClose}
                aria-label="Close sign-in modal"
                className="p-2 rounded-full text-stone-400 hover:text-crimson hover:bg-crimson/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              {sentTo ? (
                <div className="text-center space-y-4 py-2">
                  <div className="mx-auto w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7 text-pine" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-serif text-lg font-bold text-pine-dark">
                      Magic Link Sent!
                    </h3>
                    <p className="text-sm text-stone-600 leading-relaxed">
                      Check <span className="font-semibold text-pine-dark">{sentTo}</span> and click
                      the sign-in link. Your ornament will illuminate with a pulsing golden halo on
                      the tree.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-6 py-2.5 rounded-2xl bg-crimson hover:bg-crimson-dark text-snow font-semibold text-sm shadow-md transition-colors"
                  >
                    Got It
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <p className="text-sm text-stone-600 leading-relaxed">
                    Enter the email you left when hanging your ornament. We&apos;ll send you a
                    one-click link to light up your ornament in gold and peek at your private note.
                  </p>

                  {error && (
                    <div className="rounded-xl bg-crimson/10 border border-crimson/25 px-3.5 py-2.5 text-xs font-medium text-crimson-dark">
                      {error}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label htmlFor="find-wish-email" className="block text-xs font-semibold text-stone-700">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="find-wish-email"
                        type="email"
                        required
                        autoFocus
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 bg-white text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-crimson focus:ring-2 focus:ring-crimson/15 transition-all"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-crimson hover:bg-crimson-dark text-snow font-semibold text-sm shadow-lg shadow-crimson/25 transition-all active:scale-[0.98] disabled:opacity-70"
                  >
                    {sending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending Magic Link…</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-fairy" />
                        <span>Send Magic Link</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
