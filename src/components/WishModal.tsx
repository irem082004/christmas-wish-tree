import { Suspense, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Camera,
  Check,
  Cookie,
  Footprints,
  Loader2,
  Lock,
  Sparkles,
  Star,
  TreePine,
  X,
  Circle,
  CandyCane,
} from 'lucide-react';
import * as THREE from 'three';
import {
  FONT_STYLES,
  ORNAMENT_COLORS,
  ORNAMENT_TYPES,
  type FontStyleId,
  type OrnamentColorId,
  type OrnamentType,
  type WishSubmissionInput,
} from '../types/ornament';
import { OrnamentModel } from './OrnamentModel';
import { PeekingWishHelper } from './HolidayCharacters';

function RotatingPreviewOrnament({
  type,
  color,
}: {
  type: OrnamentType;
  color: OrnamentColorId;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.y = t * 0.75;
    groupRef.current.position.y = Math.sin(t * 2.1) * 0.06;
    groupRef.current.rotation.z = Math.sin(t * 1.4) * 0.05;
  });

  return (
    <group ref={groupRef} position={[0, -0.05, 0]}>
      <OrnamentModel type={type} color={color} scale={5.2} />
    </group>
  );
}

function OrnamentPreviewCanvas({
  type,
  color,
}: {
  type: OrnamentType;
  color: OrnamentColorId;
}) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.14, 3.5], fov: 38 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
    >
      <ambientLight intensity={0.65} color="#fff7ed" />
      <directionalLight position={[4, 6, 5]} intensity={1.7} color="#ffffff" />
      <directionalLight position={[-4, -2, -4]} intensity={0.7} color="#bae6fd" />
      <pointLight position={[0, 3, 2]} intensity={1.4} color="#FDE047" />

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="ring"
          intensity={2.4}
          color="#fef3c7"
          position={[0, 5, 3]}
          scale={5}
        />
        <Lightformer
          form="circle"
          intensity={2.1}
          color="#e0f2fe"
          position={[5, 3, 2]}
          scale={4}
        />
        <Lightformer
          form="rect"
          intensity={1.3}
          color="#ffffff"
          position={[-5, 0, 3]}
          scale={[4, 6, 1]}
        />
      </Environment>

      <Suspense fallback={null}>
        <RotatingPreviewOrnament type={type} color={color} />
      </Suspense>

      <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.85} />
    </Canvas>
  );
}

function OrnamentTypeIcon({ type }: { type: OrnamentType }) {
  const cls = 'w-4 h-4 shrink-0';
  switch (type) {
    case 'bauble':
      return <Circle className={cls} />;
    case 'snow_globe':
      return <TreePine className={cls} />;
    case 'candy_cane':
      return <CandyCane className={cls} />;
    case 'stocking':
      return <Footprints className={cls} />;
    case 'bell':
      return <Bell className={cls} />;
    case 'star':
      return <Star className={cls} />;
    case 'gingerbread':
      return <Cookie className={cls} />;
  }
}

interface WishModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitWish: (input: WishSubmissionInput) => Promise<void>;
  remainingSlots: number;
}

export function WishModal({
  isOpen,
  onClose,
  onSubmitWish,
  remainingSlots,
}: WishModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [wishText, setWishText] = useState('');
  const [fontStyle, setFontStyle] = useState<FontStyleId>('calligraphy');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [ornamentType, setOrnamentType] = useState<OrnamentType>('bauble');
  const [ornamentColor, setOrnamentColor] = useState<OrnamentColorId>('crimson_red');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clean up object URLs when photo changes or modal unmounts
  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  // Reset form nicely when closed
  useEffect(() => {
    if (!isOpen) {
      setStep(1);
      setErrorMessage(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  // Close with Escape key when not submitting
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, isSubmitting, onClose]);

  const activeFont = useMemo(
    () => FONT_STYLES.find((f) => f.id === fontStyle) ?? FONT_STYLES[0],
    [fontStyle]
  );

  const activeOrnamentOption = useMemo(
    () => ORNAMENT_TYPES.find((o) => o.id === ornamentType) ?? ORNAMENT_TYPES[0],
    [ornamentType]
  );

  const activeColorOption = useMemo(
    () => ORNAMENT_COLORS.find((c) => c.id === ornamentColor) ?? ORNAMENT_COLORS[0],
    [ornamentColor]
  );

  const handlePhotoSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please select a valid image file (PNG, JPG, WebP, etc.).');
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setErrorMessage('Photo must be smaller than 8 MB.');
      return;
    }

    setErrorMessage(null);
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    setPhotoFile(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemovePhoto = () => {
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleGoToStep2 = () => {
    if (!wishText.trim()) {
      setErrorMessage('Write your New Year wish onto the parchment before sealing it.');
      return;
    }
    setErrorMessage(null);
    setStep(2);
  };

  const handleFinalSubmit = async () => {
    if (!wishText.trim()) {
      setStep(1);
      setErrorMessage('Please write your wish first.');
      return;
    }
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      await onSubmitWish({
        wishText: wishText.trim(),
        fontStyle,
        photoFile,
        ornamentType,
        ornamentColor,
      });

      // Reset form cleanly on success
      setWishText('');
      handleRemovePhoto();
      setStep(1);
      onClose();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Something went wrong while hanging your ornament.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-5 pt-14 sm:pt-16 bg-[#03120e]/75 backdrop-blur-md overflow-y-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            if (!isSubmitting) onClose();
          }}
        >
          <motion.div
            className="relative w-full max-w-3xl my-auto"
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Peeking Little Elf & Gingerbread Helper resting on the top-right corner in Step 1 */}
            {step === 1 && (
              <PeekingWishHelper className="absolute -top-11 right-9 sm:-top-14 sm:right-14 z-20 w-24 h-16 sm:w-32 sm:h-20" />
            )}

            <div className="relative storybook-card rounded-3xl text-[#3B2614] overflow-hidden">
              {/* Top festive storybook header */}
              <div className="flex items-center justify-between px-5 sm:px-7 py-4 bg-gradient-to-r from-[#FDF7EC] via-[#FBF0DA] to-[#FDF7EC] border-b border-[#D4AF37]/45">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-full border border-[#D4AF37]/70 transition-colors ${
                        step === 1
                          ? 'bg-crimson text-[#FDF7EC] shadow-sm'
                          : 'bg-pine text-[#FDF7EC]'
                      }`}
                    >
                      {step === 2 ? <Check className="w-3.5 h-3.5" /> : '1'}
                    </span>
                    <span className={step === 1 ? 'text-crimson-dark' : 'text-[#8C6D46]'}>
                      Parchment
                    </span>
                    <span className="text-[#C7A66B] mx-1">/</span>
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-full border border-[#D4AF37]/50 transition-colors ${
                        step === 2
                          ? 'bg-crimson text-[#FDF7EC] shadow-sm'
                          : 'bg-[#F1E2C5] text-[#8C6D46]'
                      }`}
                    >
                      2
                    </span>
                    <span className={step === 2 ? 'text-crimson-dark' : 'text-[#8C6D46]'}>
                      3D Ornament
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onClose}
                  aria-label="Close modal"
                  className="p-2 rounded-full text-[#7C5A34] hover:text-crimson hover:bg-[#D4AF37]/15 transition-colors disabled:opacity-40"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

            {/* Error alert banner */}
            <AnimatePresence>
              {errorMessage && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-crimson/10 border-b border-crimson/25 px-6 py-2.5 text-sm text-crimson-dark font-medium flex items-center justify-between gap-3"
                >
                  <span>{errorMessage}</span>
                  <button
                    type="button"
                    onClick={() => setErrorMessage(null)}
                    className="text-crimson hover:text-crimson-dark"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Modal Step Content */}
            <div className="p-5 sm:p-7 max-h-[82vh] overflow-y-auto">
              <AnimatePresence mode="wait">
                {step === 1 ? (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-5"
                  >
                    {/* Step 1 heading + Font Selector */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#064E3B]">
                          Write Your Secret New Year Wish
                        </h2>
                        <p className="text-xs sm:text-sm text-stone-500 mt-0.5 flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5 text-crimson shrink-0" />
                          <span>Sealed privately — only your ornament appears on the tree.</span>
                        </p>
                      </div>

                      {/* 4 Typography Font Selector Pills */}
                      <div className="flex flex-wrap gap-1.5">
                        {FONT_STYLES.map((font) => {
                          const active = font.id === fontStyle;
                          return (
                            <button
                              key={font.id}
                              type="button"
                              onClick={() => setFontStyle(font.id)}
                              className={`px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                                active
                                  ? 'bg-crimson text-[#FDF7EC] border-[#D4AF37] shadow-sm'
                                  : 'bg-[#FFFDF8] text-[#5C3D1E] border-[#D4AF37]/45 hover:border-crimson/45 hover:text-crimson'
                              }`}
                            >
                              {font.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Vintage Parchment Scroll (Parşömen) */}
                    <div className="relative mx-auto max-w-2xl py-2 select-none">
                      {/* Top curled wooden/parchment roller */}
                      <div className="relative z-10 flex items-center justify-center -mb-2.5">
                        <div className="w-4 h-7 rounded-l-full bg-gradient-to-b from-amber-600 via-amber-800 to-amber-950 shadow-md border-r border-amber-400/40" />
                        <div className="flex-1 h-7 rounded-sm parchment-roller shadow-lg border-y border-amber-900/30 relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-b from-amber-100/45 via-transparent to-amber-950/35" />
                        </div>
                        <div className="w-4 h-7 rounded-r-full bg-gradient-to-b from-amber-600 via-amber-800 to-amber-950 shadow-md border-l border-amber-400/40" />
                      </div>

                      {/* Main Aged Antique Parchment Sheet */}
                      <div className="relative mx-2.5 sm:mx-3.5 px-6 sm:px-10 py-7 sm:py-8 parchment-sheet shadow-parchment border-x border-amber-900/25">
                        {/* Decorative antique corner flourishes */}
                        <div className="pointer-events-none absolute top-3 left-3 w-7 h-7 border-t-2 border-l-2 border-amber-900/25 rounded-tl-sm" />
                        <div className="pointer-events-none absolute top-3 right-3 w-7 h-7 border-t-2 border-r-2 border-amber-900/25 rounded-tr-sm" />
                        <div className="pointer-events-none absolute bottom-3 left-3 w-7 h-7 border-b-2 border-l-2 border-amber-900/25 rounded-bl-sm" />
                        <div className="pointer-events-none absolute bottom-3 right-3 w-7 h-7 border-b-2 border-r-2 border-amber-900/25 rounded-br-sm" />

                        <div className="text-center mb-3">
                          <span className="inline-block text-[11px] uppercase tracking-[0.26em] text-amber-950/60 font-serif font-semibold">
                            ✦ My Secret Wish ✦
                          </span>
                        </div>

                        <div className="flex flex-col md:flex-row gap-5 items-stretch">
                          {/* Live Parchment Ink Textarea */}
                          <div className="flex-1 flex flex-col">
                            <textarea
                              value={wishText}
                              onChange={(e) => {
                                setWishText(e.target.value);
                                if (errorMessage) setErrorMessage(null);
                              }}
                              maxLength={600}
                              rows={5}
                              placeholder="Dear New Year, I quietly wish for..."
                              className={`w-full flex-1 min-h-[155px] bg-transparent resize-none border-none outline-none text-[#3d2310] placeholder:text-[#7c5634]/55 ${activeFont.className}`}
                            />
                            <div className="flex items-center justify-between pt-2 border-t border-amber-900/15 text-[11px] text-amber-950/55 font-serif">
                              <span>{activeFont.label} Ink</span>
                              <span>{wishText.length} / 600</span>
                            </div>
                          </div>

                          {/* Optional Vintage Pinned Photo Attachment with Crimson Wax Seal */}
                          <div className="md:w-44 shrink-0 flex flex-col items-center justify-center">
                            <input
                              ref={fileInputRef}
                              type="file"
                              accept="image/*"
                              onChange={handlePhotoSelect}
                              className="hidden"
                            />

                            {photoPreviewUrl ? (
                              <div className="relative group rotate-[-2deg] hover:rotate-0 transition-transform">
                                {/* Crimson Wax Seal pinning the photo */}
                                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 w-8 h-8 rounded-full wax-seal flex items-center justify-center shadow-md">
                                  <Sparkles className="w-3.5 h-3.5 text-amber-200/90" />
                                </div>

                                <div className="bg-[#fdfaf2] p-2 pb-6 rounded-sm shadow-lg border border-amber-900/20 w-40">
                                  <div className="w-full h-28 overflow-hidden rounded-[2px] bg-stone-200">
                                    <img
                                      src={photoPreviewUrl}
                                      alt="Attached memory preview"
                                      className="w-full h-full object-cover sepia-[0.18] contrast-[1.04]"
                                    />
                                  </div>
                                  <p className="text-[10px] text-center font-cursive text-amber-950/75 mt-1.5 truncate">
                                    Private Keepsake
                                  </p>
                                </div>

                                <button
                                  type="button"
                                  onClick={handleRemovePhoto}
                                  aria-label="Remove attached photo"
                                  className="absolute -top-2 -right-2 z-30 w-6 h-6 rounded-full bg-crimson text-snow flex items-center justify-center shadow hover:bg-crimson-dark transition-colors"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="relative w-full md:w-40 min-h-[146px] rounded-lg border-2 border-dashed border-amber-900/30 bg-amber-50/35 hover:bg-amber-50/65 hover:border-crimson/55 transition-all p-3 flex flex-col items-center justify-center text-center gap-2 group rotate-[1.5deg] hover:rotate-0"
                              >
                                {/* Crimson Wax Seal Pin */}
                                <div className="w-9 h-9 rounded-full wax-seal flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                                  <Camera className="w-4 h-4 text-amber-100" />
                                </div>
                                <div>
                                  <p className="text-xs font-serif font-semibold text-amber-950/85">
                                    Pin a Photo
                                  </p>
                                  <p className="text-[10px] text-amber-950/60 mt-0.5 leading-snug">
                                    Optional private memory sealed with wax
                                  </p>
                                </div>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Bottom curled wooden/parchment roller */}
                      <div className="relative z-10 flex items-center justify-center -mt-2.5">
                        <div className="w-4 h-7 rounded-l-full bg-gradient-to-b from-amber-600 via-amber-800 to-amber-950 shadow-md border-r border-amber-400/40" />
                        <div className="flex-1 h-7 rounded-sm parchment-roller shadow-lg border-y border-amber-900/30 relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-b from-amber-100/45 via-transparent to-amber-950/35" />
                        </div>
                        <div className="w-4 h-7 rounded-r-full bg-gradient-to-b from-amber-600 via-amber-800 to-amber-950 shadow-md border-l border-amber-400/40" />
                      </div>
                    </div>

                    {/* Step 1 Footer */}
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs text-[#7C5A34]">
                        {remainingSlots.toLocaleString('en-US')} branch{remainingSlots === 1 ? '' : 'es'} still open
                      </span>

                      <button
                        type="button"
                        onClick={handleGoToStep2}
                        className="storybook-btn-crimson inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-[#FDF7EC] font-semibold text-sm transition-all active:scale-[0.98]"
                      >
                        <span>Choose Your 3D Ornament</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-5"
                  >
                    <div>
                      <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#064E3B]">
                        Craft Your 3D Keepsake Ornament
                      </h2>
                      <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                        Drag the preview to spin in 360° — this exact ornament will hang on the tree.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                      {/* Live Interactive 3D Ornament Preview */}
                      <div className="md:col-span-5 relative rounded-2xl overflow-hidden border border-crimson/20 min-h-[260px] sm:min-h-[300px] bg-gradient-to-b from-[#07261e] via-[#051a14] to-[#0b2b22] shadow-inner">
                        <OrnamentPreviewCanvas type={ornamentType} color={ornamentColor} />

                        {/* Floating preview label badge */}
                        <div className="pointer-events-none absolute bottom-3 inset-x-3 flex items-center justify-between px-3 py-1.5 rounded-xl bg-snow/90 backdrop-blur-md border border-crimson/15 text-xs">
                          <span className="font-semibold text-[#064E3B]">
                            {activeOrnamentOption.label}
                          </span>
                          <span className="flex items-center gap-1.5 text-stone-600">
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-stone-300"
                              style={{ backgroundColor: activeColorOption.hex }}
                            />
                            {activeColorOption.label}
                          </span>
                        </div>
                      </div>

                      {/* Ornament Shape & Color Selectors */}
                      <div className="md:col-span-7 flex flex-col justify-between gap-5">
                        {/* 7 Ornament Types */}
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
                            Ornament Shape
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {ORNAMENT_TYPES.map((item) => {
                              const selected = item.id === ornamentType;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => setOrnamentType(item.id)}
                                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-all ${
                                    selected
                                      ? 'bg-crimson/10 border-crimson text-crimson-dark shadow-sm'
                                      : 'bg-white border-stone-200 text-stone-700 hover:border-crimson/35 hover:bg-stone-50'
                                  }`}
                                >
                                  <span
                                    className={`p-1.5 rounded-lg ${
                                      selected
                                        ? 'bg-crimson text-snow'
                                        : 'bg-stone-100 text-stone-600'
                                    }`}
                                  >
                                    <OrnamentTypeIcon type={item.id} />
                                  </span>
                                  <div className="min-w-0">
                                    <div className="text-xs font-semibold truncate">
                                      {item.label}
                                    </div>
                                    <div className="text-[10px] text-stone-500 truncate">
                                      {item.shortDescription}
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 6 Classic Festive Palette Swatches */}
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2.5">
                            Finish & Color —{' '}
                            <span className="text-[#064E3B]">{activeColorOption.label}</span>
                          </label>
                          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                            {ORNAMENT_COLORS.map((c) => {
                              const selected = c.id === ornamentColor;
                              return (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() => setOrnamentColor(c.id)}
                                  title={c.label}
                                  className={`group flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all ${
                                    selected
                                      ? 'border-crimson bg-crimson/5 shadow-sm'
                                      : 'border-stone-200 bg-white hover:border-crimson/35'
                                  }`}
                                >
                                  <span
                                    className={`w-8 h-8 rounded-full bg-gradient-to-br ${c.swatchClass} shadow-inner border border-black/10 flex items-center justify-center transition-transform group-hover:scale-105`}
                                  >
                                    {selected && (
                                      <Check
                                        className={`w-4 h-4 ${
                                          c.id === 'snow_white'
                                            ? 'text-crimson'
                                            : 'text-white drop-shadow'
                                        }`}
                                      />
                                    )}
                                  </span>
                                  <span className="text-[10px] font-medium text-stone-600 text-center leading-tight">
                                    {c.label.split(' ')[0]}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Step 2 Footer Actions */}
                    <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-[#D4AF37]/35">
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => setStep(1)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#D4AF37]/55 bg-[#F6E9D2] hover:bg-[#EFE0C2] text-[#5C3D1E] font-medium text-sm transition-colors disabled:opacity-50"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Parchment</span>
                      </button>

                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={handleFinalSubmit}
                        className="storybook-btn-crimson inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-[#FDF7EC] font-semibold text-sm transition-all active:scale-[0.98] disabled:opacity-70"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Sealing & Hanging on Tree…</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 text-fairy" />
                            <span>Seal Wish & Hang Ornament</span>
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
