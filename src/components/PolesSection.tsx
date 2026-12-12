import { ArrowUpRight } from 'lucide-react';
import { POLES, BRAND } from '../data/atalayaData';

interface PolesSectionProps {
  onOpenQuote: (presetFormula?: string) => void;
}

export function PolesSection({ onOpenQuote }: PolesSectionProps) {
  return (
    <section id="poles" className="py-24 lg:py-32 bg-white border-b border-[#E5E5EC]">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="reveal-on-scroll grid grid-cols-1 lg:grid-cols-12 gap-8 pb-16 border-b border-[#E5E5EC]">
          <div className="lg:col-span-5">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[#6427E8] mb-3">
              Service Architecture
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.025em] text-[#17171A]">
              Our Three Core Pillars
            </h2>
          </div>
          <div className="lg:col-span-7 flex items-end">
            <p className="text-base sm:text-lg leading-relaxed text-[#77777F]">
              {BRAND.identitySummary}
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#E5E5EC]">
          {POLES.map((pole, index) => {
            const isEven = index % 2 === 1;
            return (
              <article
                key={pole.id}
                className="reveal-on-scroll py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
              >
                <div className={`lg:col-span-6 ${isEven ? 'lg:order-2' : ''}`}>
                  <div className="reveal-image-on-scroll overflow-hidden rounded-lg bg-[#F7F7FA] aspect-[16/10] border border-[#E5E5EC]">
                    <img
                      src={pole.image}
                      alt={pole.imageAlt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                  </div>
                </div>

                <div className={`lg:col-span-6 ${isEven ? 'lg:order-1' : ''}`}>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="font-display text-xs font-semibold tracking-[0.18em] text-[#6427E8] tabular-nums">
                      {pole.number}
                    </span>
                    <span className="h-px w-8 bg-[#E5E5EC]" aria-hidden="true" />
                    <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#77777F]">
                      {pole.subtitle}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#17171A] mb-6">
                    {pole.title}
                  </h3>

                  <dl className="space-y-5 border-t border-[#E5E5EC] pt-6">
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#17171A] mb-1.5">
                        Services Offered
                      </dt>
                      <dd className="text-base leading-relaxed text-[#77777F]">
                        {pole.services}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#17171A] mb-1.5">
                        Possible Deliverables
                      </dt>
                      <dd className="text-base leading-relaxed text-[#77777F]">
                        {pole.deliverables}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-8">
                    <button
                      type="button"
                      onClick={() => onOpenQuote(pole.title)}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#6427E8] hover:text-[#321078] transition-colors cursor-pointer"
                    >
                      Plan a {pole.id === 'live' ? 'LIVE' : pole.title} project
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
