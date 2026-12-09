import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Compass,
  Lock,
  Pause,
  Play,
  RefreshCw,
  Sparkles,
  TreePine,
  X,
} from 'lucide-react';
import { TreeScene } from './components/TreeScene';
import { WishModal } from './components/WishModal';
import {
  fetchPublicOrnaments,
  isSupabaseConfigured,
  submitWishAndHangOrnament,
  subscribeToOrnamentInserts,
  TreeFullError,
  type RealtimeConnectionState,
} from './lib/supabase';
import {
  getOrnamentLabel,
  resolveOrnamentPalette,
  type PublicOrnament,
  type WishSubmissionInput,
} from './types/ornament';
import { TOTAL_ORNAMENT_SLOTS } from './utils/treeSlots';

function formatAnonymousWishDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return 'this holiday season';
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(parsed);
}

interface ToastState {
  id: number;
  kind: 'success' | 'info' | 'error';
  message: string;
}

export function App() {
  const [ornaments, setOrnaments] = useState<PublicOrnament[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeConnectionState>('connecting');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrnament, setSelectedOrnament] = useState<PublicOrnament | null>(null);
  const [autoRotateEnabled, setAutoRotateEnabled] = useState(true);
  const [focusRequest, setFocusRequest] = useState<{ slotIndex: number; nonce: number } | null>(
    null
  );
  const [resetNonce, setResetNonce] = useState(0);

  const [animatingIds, setAnimatingIds] = useState<Set<string>>(() => new Set());
  const [toast, setToast] = useState<ToastState | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const animationTimersRef = useRef<Map<string, number>>(new Map());

  const showToast = useCallback((kind: ToastState['kind'], message: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), kind, message });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 5200);
  }, []);

  /**
   * Triggers the spring drop-in & golden sparkle burst animation for an ornament,
   * then smoothly transitions it into the high-performance InstancedMesh layer after ~4.8s.
   */
  const triggerOrnamentAnimation = useCallback((ornamentId: string) => {
    setAnimatingIds((prev) => {
      const next = new Set(prev);
      next.add(ornamentId);
      return next;
    });

    const existing = animationTimersRef.current.get(ornamentId);
    if (existing) window.clearTimeout(existing);

    const timer = window.setTimeout(() => {
      setAnimatingIds((prev) => {
        if (!prev.has(ornamentId)) return prev;
        const next = new Set(prev);
        next.delete(ornamentId);
        return next;
      });
      animationTimersRef.current.delete(ornamentId);
    }, 4800);

    animationTimersRef.current.set(ornamentId, timer);
  }, []);

  // Clean up timers on unmount
  useEffect(() => {
    const timersMap = animationTimersRef.current;
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      timersMap.forEach((timerId) => window.clearTimeout(timerId));
      timersMap.clear();
    };
  }, []);

  /**
   * Initial fetch: strictly queries ONLY the `public_ornaments` view.
   */
  const loadInitialOrnaments = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoadError('Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env to connect.');
      setLoading(false);
      setRealtimeStatus('offline');
      return;
    }

    setLoading(true);
    setLoadError(null);
    try {
      const rows = await fetchPublicOrnaments();
      setOrnaments(rows);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach the Christmas Wish Tree server.';
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInitialOrnaments();
  }, [loadInitialOrnaments]);

  /**
   * Supabase Realtime subscription: listens for INSERT events on `wishes`,
   * extracts ONLY public visual fields, and animates new ornaments onto everyone's tree live.
   */
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const unsubscribe = subscribeToOrnamentInserts(
      (incoming) => {
        let wasNewlyAdded = false;
        setOrnaments((prev) => {
          const alreadyExists = prev.some(
            (o) => o.id === incoming.id || o.slot_index === incoming.slot_index
          );
          if (alreadyExists) return prev;
          wasNewlyAdded = true;
          return [...prev, incoming];
        });

        if (wasNewlyAdded) {
          triggerOrnamentAnimation(incoming.id);
          showToast(
            'info',
            `A secret wish just hung a ${getOrnamentLabel(incoming.ornament_type)} on branch #${incoming.slot_index}!`
          );
        }
      },
      (status) => setRealtimeStatus(status)
    );

    return unsubscribe;
  }, [showToast, triggerOrnamentAnimation]);

  const occupiedSlots = useMemo(
    () => new Set(ornaments.map((o) => o.slot_index)),
    [ornaments]
  );

  const wishesCount = ornaments.length;
  const remainingSlots = Math.max(0, TOTAL_ORNAMENT_SLOTS - wishesCount);
  const isTreeFull = remainingSlots === 0;

  /**
   * Handles wish creation from the two-step modal: saves to Supabase,
   * focuses the camera smoothly on the new branch, and plays the hanging spring + sparkle animation.
   */
  const handleSubmitWish = useCallback(
    async (input: WishSubmissionInput) => {
      try {
        const createdOrnament = await submitWishAndHangOrnament(input, occupiedSlots);

        setOrnaments((prev) => {
          const exists = prev.some(
            (o) => o.id === createdOrnament.id || o.slot_index === createdOrnament.slot_index
          );
          if (exists) return prev;
          return [...prev, createdOrnament];
        });

        triggerOrnamentAnimation(createdOrnament.id);
        setSelectedOrnament(createdOrnament);
        setFocusRequest({ slotIndex: createdOrnament.slot_index, nonce: Date.now() });

        showToast(
          'success',
          `Your secret wish is sealed & hung on branch #${createdOrnament.slot_index}!`
        );
      } catch (err) {
        if (err instanceof TreeFullError) {
          void loadInitialOrnaments();
        }
        throw err;
      }
    },
    [loadInitialOrnaments, occupiedSlots, showToast, triggerOrnamentAnimation]
  );

  const selectedPalette = useMemo(
    () => (selectedOrnament ? resolveOrnamentPalette(selectedOrnament.ornament_color) : null),
    [selectedOrnament]
  );

  return (
    <main className="relative w-screen h-screen overflow-hidden select-none">
      {/* Full-Screen Responsive 3D Winter Scene */}
      <TreeScene
        ornaments={ornaments}
        animatingIds={animatingIds}
        selectedOrnament={selectedOrnament}
        onSelectOrnament={setSelectedOrnament}
        focusRequest={focusRequest}
        resetNonce={resetNonce}
        autoRotateEnabled={autoRotateEnabled}
        isModalOpen={isModalOpen}
      />

      {/* Minimalist Top Floating Bar (Winter-White Glassmorphism + Subtle Crimson Border) */}
      <header className="pointer-events-none fixed top-0 inset-x-0 z-20 p-3.5 sm:p-5 flex items-start justify-between gap-3">
        {/* Brand Title Badge */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="pointer-events-auto flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-snow/90 backdrop-blur-md border border-crimson/25 shadow-glass"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pine to-pine-dark flex items-center justify-center shadow-sm">
            <TreePine className="w-5 h-5 text-fairy" />
          </div>
          <div>
            <h1 className="font-serif font-bold text-base sm:text-lg leading-tight text-pine-dark tracking-tight">
              Christmas Wish Tree
            </h1>
            <p className="text-[11px] text-stone-600 flex items-center gap-1.5">
              <span
                className={`inline-block w-1.5 h-1.5 rounded-full ${
                  realtimeStatus === 'live'
                    ? 'bg-emerald-500 animate-pulse'
                    : realtimeStatus === 'connecting'
                      ? 'bg-amber-400 animate-pulse'
                      : 'bg-stone-400'
                }`}
              />
              <span>
                {realtimeStatus === 'live'
                  ? 'Live 360° Tree'
                  : realtimeStatus === 'connecting'
                    ? 'Connecting live…'
                    : 'Offline mode'}
              </span>
            </p>
          </div>
        </motion.div>

        {/* Right Live Counter Badge & Minimal Camera Controls */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="pointer-events-auto flex items-center gap-2"
        >
          {/* Live Counter Badge */}
          <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-snow/90 backdrop-blur-md border border-crimson/25 shadow-glass">
            <Sparkles className="w-4 h-4 text-crimson shrink-0" />
            <div className="text-right sm:text-left">
              <div className="text-xs sm:text-sm font-bold text-pine-dark tabular-nums">
                {loading ? '…' : wishesCount.toLocaleString('en-US')}{' '}
                <span className="font-normal text-stone-500">
                  / {TOTAL_ORNAMENT_SLOTS.toLocaleString('en-US')} Wishes Hung
                </span>
              </div>
            </div>
          </div>

          {/* Subtle Auto-Rotate & Reset View Controls */}
          <div className="hidden sm:flex items-center gap-1 p-1 rounded-2xl bg-[#FAFAFA]/85 backdrop-blur-md border border-crimson/20 shadow-glass">
            <button
              type="button"
              onClick={() => setAutoRotateEnabled((v) => !v)}
              title={autoRotateEnabled ? 'Pause gentle rotation' : 'Resume gentle rotation'}
              className="p-2 rounded-xl text-pine-dark hover:bg-crimson/10 hover:text-crimson transition-colors"
            >
              {autoRotateEnabled ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedOrnament(null);
                setResetNonce((n) => n + 1);
              }}
              title="Reset 360° camera view"
              className="p-2 rounded-xl text-pine-dark hover:bg-crimson/10 hover:text-crimson transition-colors"
            >
              <Compass className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </header>

      {/* Network / Configuration Error Banner (Graceful Degradation) */}
      <AnimatePresence>
        {loadError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-30 w-[92vw] max-w-lg px-4 py-3 rounded-2xl bg-[#FAFAFA]/95 backdrop-blur-md border border-crimson/40 shadow-xl flex items-center justify-between gap-3 text-xs sm:text-sm text-crimson-dark"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <AlertTriangle className="w-4 h-4 shrink-0 text-crimson" />
              <span className="truncate sm:whitespace-normal">{loadError}</span>
            </div>
            <button
              type="button"
              onClick={() => void loadInitialOrnaments()}
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-crimson text-snow text-xs font-semibold hover:bg-crimson-dark transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Anonymous Ornament Inspection Card (STRICT PRIVACY: only date & ornament visual metadata) */}
      <AnimatePresence>
        {selectedOrnament && selectedPalette && (
          <motion.div
            key={selectedOrnament.id}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            className="fixed bottom-24 sm:bottom-28 left-1/2 -translate-x-1/2 z-20 w-[90vw] max-w-sm px-4 py-3 rounded-2xl bg-snow/95 backdrop-blur-md border border-crimson/25 shadow-glass flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`w-9 h-9 rounded-full shrink-0 bg-gradient-to-br ${selectedPalette.swatchClass} border border-black/10 shadow-inner flex items-center justify-center`}
              >
                <Lock
                  className={`w-3.5 h-3.5 ${
                    selectedPalette.id === 'snow_white' ? 'text-crimson' : 'text-white'
                  }`}
                />
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-pine-dark truncate">
                  Secret wish hung on {formatAnonymousWishDate(selectedOrnament.created_at)}
                </p>
                <p className="text-[11px] text-stone-500 truncate">
                  {getOrnamentLabel(selectedOrnament.ornament_type)} • Branch #
                  {selectedOrnament.slot_index} • Sealed privately
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedOrnament(null)}
              aria-label="Dismiss ornament details"
              className="p-1.5 rounded-full text-stone-400 hover:text-crimson hover:bg-crimson/10 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className={`fixed top-20 sm:top-24 left-1/2 -translate-x-1/2 z-30 max-w-[92vw] px-4 py-2.5 rounded-2xl backdrop-blur-md shadow-xl border text-xs sm:text-sm font-medium flex items-center gap-2 ${
              toast.kind === 'error'
                ? 'bg-crimson text-snow border-red-300/40'
                : 'bg-snow/95 text-pine-dark border-crimson/25'
            }`}
          >
            <Sparkles
              className={`w-4 h-4 shrink-0 ${
                toast.kind === 'error' ? 'text-fairy' : 'text-crimson'
              }`}
            />
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Floating Primary CTA & Subtle Orbit Hint */}
      <footer className="pointer-events-none fixed bottom-0 inset-x-0 z-20 p-4 sm:p-6 flex flex-col items-center gap-2.5">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="pointer-events-auto flex items-center gap-2.5"
        >
          {isTreeFull ? (
            <div className="px-6 py-3.5 rounded-full bg-snow/95 backdrop-blur-md border border-crimson/35 shadow-glass text-center">
              <span className="text-sm font-serif font-bold text-crimson-dark">
                All 1,000 Wish Branches Are Glowing Full!
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSelectedOrnament(null);
                setIsModalOpen(true);
              }}
              className="group relative inline-flex items-center gap-2.5 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-crimson hover:bg-crimson-dark text-snow font-semibold text-sm sm:text-base shadow-[0_12px_36px_rgba(185,28,28,0.45)] border border-snow/35 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-fairy transition-transform group-hover:rotate-12" />
              <span>Make a Wish &amp; Hang Ornament</span>
            </button>
          )}
        </motion.div>

        <p className="text-[11px] text-snow/65 tracking-wide drop-shadow">
          Drag to orbit 360° • Scroll or pinch to inspect ornaments
        </p>
      </footer>

      {/* Two-Step Vintage Parchment & 3D Ornament Customizer Modal */}
      <WishModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmitWish={handleSubmitWish}
        remainingSlots={remainingSlots}
      />
    </main>
  );
}

export default App;
