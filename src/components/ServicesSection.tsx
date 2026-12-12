import { ASSOCIATED_SERVICES } from '../data/atalayaData';

export function ServicesSection() {
  return (
    <section id="services" className="py-24 lg:py-32 bg-[#F7F7FA] border-b border-[#E5E5EC]">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="reveal-on-scroll max-w-2xl mb-14">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[#6427E8] mb-3">
            Complementary Expertise
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#17171A]">
            Associated Services
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#77777F] leading-relaxed">
            A complete range of creative and technical capabilities to support every production from concept to distribution.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[#E5E5EC] border border-[#E5E5EC] rounded-xl overflow-hidden">
          {ASSOCIATED_SERVICES.map((service) => (
            <article
              key={service.number}
              className="reveal-on-scroll bg-white p-8 lg:p-10 flex flex-col justify-between transition-colors hover:bg-[#FAFAFC]"
            >
              <div>
                <span className="font-display text-xs font-semibold tracking-[0.18em] text-[#6427E8] tabular-nums">
                  {service.number}
                </span>
                <h3 className="mt-4 font-display text-xl font-bold text-[#17171A] tracking-[-0.015em]">
                  {service.title}
                </h3>
              </div>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#77777F]">
                {service.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
