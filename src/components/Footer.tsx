import { useTranslation } from 'react-i18next';
import footerLogo from '../assets/images/logos/Fichier 12.png';
import { CONTACTS } from '../data/atalayaData';

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-[#17171A] text-white py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="reveal-on-scroll grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-white/10">
          <div className="md:col-span-5">
            <img
              src={footerLogo}
              alt="Atalaya Pictures"
              className="h-10 sm:h-12 w-auto object-contain"
            />
            <p className="mt-4 font-display text-sm font-medium tracking-wide text-white/75">
              “{t('hero.slogan')}”
            </p>
            <p className="mt-4 text-sm leading-relaxed text-white/60 max-w-sm">
              {t('footer.description')}
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-white/50 mb-4">
              {t('footer.navTitle')}
            </h2>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><a href="#poles" className="hover:text-white transition-colors">{t('nav.pillars')}</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">{t('nav.services')}</a></li>
              <li><a href="#about" className="hover:text-white transition-colors">{t('nav.vision')}</a></li>
              <li><a href="#pricing" className="hover:text-white transition-colors">{t('nav.pricing')}</a></li>
              <li><a href="#studio" className="hover:text-white transition-colors">{t('nav.studio')}</a></li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-white/50 mb-4">
              {t('footer.contactsTitle')}
            </h2>
            <ul className="space-y-2.5 text-sm text-white/80 tabular-nums">
              {CONTACTS.phones.map((phone) => (
                <li key={phone.display}>
                  <a href={phone.href} className="hover:text-white transition-colors">
                    {phone.display}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={CONTACTS.facebook.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Facebook: {CONTACTS.facebook.label}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/50">
          <p>{t('footer.rights', { year: new Date().getFullYear() })}</p>
          <p>{t('footer.note')}</p>
        </div>
      </div>
    </footer>
  );
}
