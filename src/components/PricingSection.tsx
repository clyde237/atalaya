import { useState, type KeyboardEvent } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import {
  PRICING_TIERS,
  PRICING_OPTIONS,
  COMMERCIAL_TERMS,
  PRICING_DISCLAIMER,
  type PricingTier,
} from '../data/atalayaData';

interface PricingSectionProps {
  onOpenQuote: (presetFormula?: string) => void;
}

const CATEGORIES: { id: PricingTier['category']; label: string }[] = [
  { id: 'live', label: 'LIVE Capture & Broadcast' },
  { id: 'films', label: 'Documentaries & Films' },
  { id: 'services', label: 'Associated Services' },
];

export function PricingSection({ onOpenQuote }: PricingSectionProps) {
  const [activeCategory, setActiveCategory] = useState<PricingTier['category']>('live');

  const filteredTiers = PRICING_TIERS.filter((tier) => tier.category === activeCategory);

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex = currentIndex;
    if (e.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % CATEGORIES.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + CATEGORIES.length) % CATEGORIES.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = CATEGORIES.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    const nextCategory = CATEGORIES[nextIndex];
    setActiveCategory(nextCategory.id);
    document.getElementById(`tab-${nextCategory.id}`)?.focus();
  };

  return (
    <section id="pricing" className="py-24 lg:py-32 bg-white border-b border-[#E5E5EC]">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="reveal-on-scroll grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12">
          <div className="lg:col-span-6">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[#6427E8] mb-3">
              Indicative Rate Card
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.025em] text-[#17171A]">
              Clear, adaptable packages
            </h2>
          </div>
          <div className="lg:col-span-6 flex items-end">
            <p className="text-base leading-relaxed text-[#77777F]">
              {PRICING_DISCLAIMER}
            </p>
          </div>
        </div>

        {/* Accessible tabs */}
        <div
          role="tablist"
          aria-label="Pricing categories"
          className="flex flex-wrap gap-2 border-b border-[#E5E5EC] pb-6 mb-10"
        >
          {CATEGORIES.map((category, index) => {
            const isSelected = activeCategory === category.id;
            return (
              <button
                key={category.id}
                id={`tab-${category.id}`}
                role="tab"
                type="button"
                aria-selected={isSelected}
                aria-controls={`panel-${category.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveCategory(category.id)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer min-h-11 ${
                  isSelected
                    ? 'bg-[#17171A] text-white'
                    : 'bg-[#F7F7FA] text-[#17171A] hover:bg-[#E5E5EC]'
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>

        <div
          id={`panel-${activeCategory}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeCategory}`}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTiers.map((tier) => (
              <article
                key={tier.id}
                className={`reveal-on-scroll flex flex-col justify-between rounded-xl border p-8 transition-colors ${
                  tier.featured
                    ? 'border-[#6427E8] bg-[#FAFAFF]'
                    : 'border-[#E5E5EC] bg-white hover:border-[#17171A]/30'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display text-xl font-bold text-[#17171A]">
                      {tier.name}
                    </h3>
                    {tier.featured && (
                      <span className="shrink-0 rounded-full bg-[#6427E8]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6427E8]">
                        Recommended
                      </span>
                    )}
                  </div>

                  <p className="mt-4 font-display text-2xl font-bold text-[#6427E8] tabular-nums">
                    {tier.price}
                  </p>

                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#77777F]">
                    {tier.content}
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-[#E5E5EC]">
                  <button
                    type="button"
                    onClick={() => onOpenQuote(`${tier.name} (${tier.price})`)}
                    className={`w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                      tier.featured
                        ? 'bg-[#6427E8] text-white hover:bg-[#321078]'
                        : 'bg-[#17171A] text-white hover:bg-[#6427E8]'
                    }`}
                  >
                    Request a quote
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Options & Commercial Terms */}
        <div className="reveal-on-scroll mt-14 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <details className="group rounded-xl border border-[#E5E5EC] bg-[#F7F7FA] p-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-semibold text-[#17171A]">
              <span>Options &amp; Additional Fees</span>
              <ChevronDown
                className="h-5 w-5 text-[#77777F] transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <ul className="mt-5 space-y-2.5 border-t border-[#E5E5EC] pt-5 text-sm leading-relaxed text-[#77777F] list-disc pl-5">
              {PRICING_OPTIONS.map((opt) => (
                <li key={opt}>{opt}</li>
              ))}
            </ul>
          </details>

          <details className="group rounded-xl border border-[#E5E5EC] bg-[#F7F7FA] p-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-semibold text-[#17171A]">
              <span>Recommended Commercial Terms</span>
              <ChevronDown
                className="h-5 w-5 text-[#77777F] transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <ul className="mt-5 space-y-2.5 border-t border-[#E5E5EC] pt-5 text-sm leading-relaxed text-[#77777F] list-disc pl-5">
              {COMMERCIAL_TERMS.map((term) => (
                <li key={term}>{term}</li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </section>
  );
}
