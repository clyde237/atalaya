import { useTranslation } from 'react-i18next';
import type { ValueItem } from '../data/atalayaData';

export function VisionSection() {
  const { t } = useTranslation();
  const values = t('vision.values', { returnObjects: true }) as ValueItem[];

  return (
    <section id="about" className="py-16 sm:py-24 lg:py-32 bg-[#321078] text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="reveal-on-scroll grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pb-12 sm:pb-16 border-b border-white/15">
          <div className="lg:col-span-5">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-white/70 mb-3">
              {t('vision.eyebrow')}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.025em] text-white leading-[1.1]">
              “{t('vision.slogan')}”
            </h2>
          </div>

          <div className="lg:col-span-7 flex items-end">
            <p className="text-lg sm:text-xl leading-relaxed text-white/90 font-normal">
              {t('vision.positioning')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-16 py-12 sm:py-16 border-b border-white/15">
          <div className="reveal-on-scroll">
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-white/70 mb-4">
              {t('vision.visionTitle')}
            </h3>
            <p className="text-base sm:text-lg leading-relaxed text-white/90">
              {t('vision.visionText')}
            </p>
          </div>

          <div className="reveal-on-scroll reveal-delay-1">
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-white/70 mb-4">
              {t('vision.missionTitle')}
            </h3>
            <p className="text-base sm:text-lg leading-relaxed text-white/90">
              {t('vision.missionText')}
            </p>
          </div>
        </div>

        <div className="pt-12 sm:pt-16">
          <h3 className="reveal-on-scroll font-display text-xs font-semibold uppercase tracking-[0.2em] text-white/70 mb-8 sm:mb-10">
            {t('vision.valuesTitle')}
          </h3>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8 sm:gap-y-10">
            {values.map((val, idx) => (
              <li
                key={val.title}
                className={`reveal-on-scroll reveal-delay-${(idx % 3) + 1} border-t border-white/15 pt-6`}
              >
                <span className="font-display text-xs font-semibold tracking-[0.18em] text-white/60 tabular-nums">
                  0{idx + 1}
                </span>
                <h4 className="mt-2 font-display text-lg font-semibold text-white">
                  {val.title}
                </h4>
                <p className="mt-2 text-sm sm:text-base leading-relaxed text-white/75">
                  {val.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
