import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { BRAND, HERO_MEDIA } from '../data/atalayaData';

interface HeroSectionProps {
  onOpenQuote: (presetFormula?: string) => void;
}

export function HeroSection({ onOpenQuote }: HeroSectionProps) {
  return (
    <section
      id="top"
      className="relative isolate flex min-h-dvh items-end pt-28 pb-16 lg:pb-24 bg-[#17171A] text-white overflow-hidden"
    >
      {/* Full-page background image with subtle load settle */}
      <img
        src={HERO_MEDIA.image}
        alt={HERO_MEDIA.alt}
        fetchPriority="high"
        className="hero-bg-animate absolute inset-0 -z-20 h-full w-full object-cover"
      />

      {/* High-contrast dark editorial overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-[#17171A]/92 via-[#17171A]/55 to-[#17171A]/35"
      />

      <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
        <div className="max-w-3xl">
          <p className="hero-load-1 font-display text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] text-white/75 mb-4">
            Audiovisual Production &amp; Live Broadcasting
          </p>

          <h1 className="hero-load-2 font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.03em] leading-[1.04] text-white">
            “{BRAND.slogan}”
          </h1>

          <p className="hero-load-3 mt-5 text-base sm:text-xl leading-relaxed text-white/80 max-w-xl">
            Live video capture, documentaries, and films crafted to give your message lasting impact.
          </p>

          <div className="hero-load-4 mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenQuote()}
              className="inline-flex items-center gap-2 rounded-full bg-[#6427E8] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#321078] cursor-pointer"
            >
              Request a quote
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <a
              href="#poles"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              Explore our pillars
              <ArrowDownRight className="h-4 w-4 text-white/80" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
