import { useState, useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import SEO from '../components/layout/SEO';
import BeforeAfterSlider from '../components/ui/BeforeAfterSlider';
import { galleryPairs, GalleryPair } from '../data/gallery';

// PLACEHOLDER — all gallery images are placeholder paths. Drop real before/after images
// into /public/gallery/ following the naming convention in src/data/gallery.ts before launch.

type Category = 'all' | 'rhinoplasty' | 'full-face';

const tabs: { id: Category; label: string }[] = [
  { id: 'all', label: 'All Results' },
  { id: 'rhinoplasty', label: 'Rhinoplasty' },
];

function LightboxModal({ src, label, onClose }: { src: string; label: string; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Gallery image viewer"
      aria-describedby="gallery-lightbox-caption"
      className="fixed inset-0 m-0 h-[100dvh] w-full max-w-none max-h-none border-0 bg-charcoal/90 p-4 open:flex items-center justify-center"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="relative max-w-lg w-full pt-14">
        {failed ? (
          <p role="status" className="flex min-h-48 items-center justify-center rounded-2xl bg-charcoal text-white p-8 text-center font-sans text-sm">
            This image is unavailable. Please close this view and try another photo.
          </p>
        ) : (
          <img
            src={src}
            alt={label}
            className="w-full max-h-[calc(100dvh-12rem)] object-contain rounded-2xl"
            onError={() => setFailed(true)}
          />
        )}
        <p id="gallery-lightbox-caption" className="mt-3 text-center font-sans text-xs tracking-widest uppercase text-white/80">
          {label || 'Gallery image'}
        </p>
        <button
          autoFocus
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="absolute top-0 right-0 w-11 h-11 rounded-full bg-charcoal border border-white/40 flex items-center justify-center text-white hover:bg-clay transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 001.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
          </svg>
        </button>
      </div>
    </dialog>
  );
}

export default function Gallery() {
  const [activeTab, setActiveTab] = useState<Category>('all');
  const [lightbox, setLightbox] = useState<{ src: string; label: string } | null>(null);

  const filtered = activeTab === 'all'
    ? galleryPairs
    : galleryPairs.filter((p) => p.category === activeTab);

  const openLightbox = useCallback((src: string, label: string) => {
    setLightbox({ src, label });
  }, []);

  return (
    <div className="pt-20">
      <SEO
        title="Rhinoplasty Before & After Photos Karachi | Dr. Vijay Khatri"
        description="Real before-and-after rhinoplasty results from Dr. Vijay Khatri's Karachi practice — primary and revision cases, natural structural outcomes."
        path="/gallery"
      />
      {/* ── PAGE HERO ── */}
      <section className="py-20 bg-charcoal relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, #B06A76 1px, transparent 0)',
            backgroundSize: '32px 32px',
          }}
        />
        <div className="relative z-10 max-w-7xl mx-auto px-5 md:px-8 lg:px-12 text-center">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="section-label">
            Real Results
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="font-serif text-4xl md:text-5xl lg:text-6xl text-white mt-3 mb-4"
          >
            Before &amp; After Gallery
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="font-sans text-white/50 text-sm max-w-lg mx-auto leading-relaxed"
          >
            {/* PLACEHOLDER — gallery intro for demo */}
            Drag the slider on each image to compare. Results shown are representative — individual
            outcomes vary.
          </motion.p>
        </div>
      </section>

      {/* ── FILTER TABS ── */}
      <section className="py-12 bg-paper">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-12">
          {/* Tab bar */}
          <div className="flex items-center justify-center gap-2 mb-12">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                id={`gallery-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`relative font-sans text-sm font-medium px-5 py-2.5 rounded-full transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'text-charcoal'
                    : 'text-muted hover:text-charcoal'
                }`}
              >
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="gallery-tab-indicator"
                    className="absolute inset-0 bg-clay rounded-full"
                    transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Grid */}
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((pair, i) => (
                <motion.div
                  key={pair.id}
                  layout
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.88 }}
                  transition={{ duration: 0.35, delay: i * 0.05 }}
                >
                  <BeforeAfterSlider
                    before={pair.before}
                    after={pair.after}
                    label={pair.label}
                    aspectRatio={pair.aspectRatio}
                    onOpenLightbox={(src) => openLightbox(src, pair.label)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <p className="font-sans text-muted">No results in this category yet.</p>
            </div>
          )}

          {/* Disclaimer */}
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="font-sans text-xs text-muted text-center mt-12 max-w-xl mx-auto leading-relaxed"
          >
            {/* PLACEHOLDER — replace with proper medical disclaimer before launch */}
            All before/after photos are for demonstration purposes only. Actual patient results
            will be displayed after launch with appropriate consent.
          </motion.p>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-white border-t border-charcoal/10" aria-labelledby="gallery-consultation-heading">
        <div className="max-w-3xl mx-auto px-5 md:px-8 text-center">
          <h2 id="gallery-consultation-heading" className="section-title mb-6">Talk to Dr. Vijay Khatri</h2>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/booking" className="btn-primary">Book your consultation now</Link>
            <Link to="/rhinoplasty" className="btn-secondary">Explore rhinoplasty</Link>
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {lightbox && (
        <LightboxModal
          src={lightbox.src}
          label={lightbox.label}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
