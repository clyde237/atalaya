import { Phone, MessageCircle, ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CONTACTS } from '../data/atalayaData';
import { QuoteForm } from './QuoteForm';

export function ContactSection() {
  const { t } = useTranslation();

  return (
    <section id="contact" className="py-16 sm:py-24 lg:py-32 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="reveal-on-scroll grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[#6427E8] mb-3">
              {t('contact.eyebrow')}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#17171A]">
              {t('contact.title')}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#77777F]">
              {t('contact.subtitle')}
            </p>

            <div className="mt-10 space-y-6 border-t border-[#E5E5EC] pt-8">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#77777F] mb-3">
                  {t('contact.phoneTitle')}
                </h3>
                <ul className="space-y-3">
                  {CONTACTS.phones.map((phone) => (
                    <li key={phone.display} className="flex flex-wrap items-center gap-3">
                      <a
                        href={phone.href}
                        className="inline-flex items-center gap-2 font-display text-lg font-semibold text-[#17171A] hover:text-[#6427E8] tabular-nums"
                      >
                        <Phone className="h-4 w-4 text-[#6427E8]" aria-hidden="true" />
                        {phone.display}
                      </a>
                      <a
                        href={phone.whatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-[#F7F7FA] px-3 py-1 text-xs font-medium text-[#17171A] hover:bg-[#6427E8] hover:text-white transition-colors"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        WhatsApp
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#77777F] mb-2">
                  {t('contact.digitalTitle')}
                </h3>
                <a
                  href={CONTACTS.facebook.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-display text-base font-semibold text-[#17171A] hover:text-[#6427E8]"
                >
                  Facebook — {CONTACTS.facebook.label}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#E5E5EC] bg-[#F7F7FA] p-6 sm:p-10">
              <QuoteForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
