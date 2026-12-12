import { useTranslation } from 'react-i18next';

interface LanguageSwitcherProps {
  className?: string;
}

export function LanguageSwitcher({ className = '' }: LanguageSwitcherProps) {
  const { i18n, t } = useTranslation();
  const currentLang = i18n.language === 'fr' ? 'fr' : 'en';

  const switchLanguage = (lng: 'en' | 'fr') => {
    if (currentLang !== lng) {
      void i18n.changeLanguage(lng);
    }
  };

  return (
    <div
      role="group"
      aria-label={t('nav.languageAria')}
      className={`inline-flex items-center rounded-full border border-[#E5E5EC] bg-[#F7F7FA] p-0.5 ${className}`}
    >
      <button
        type="button"
        onClick={() => switchLanguage('en')}
        aria-pressed={currentLang === 'en'}
        className={`rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
          currentLang === 'en'
            ? 'bg-[#17171A] text-white'
            : 'text-[#77777F] hover:text-[#17171A]'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => switchLanguage('fr')}
        aria-pressed={currentLang === 'fr'}
        className={`rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
          currentLang === 'fr'
            ? 'bg-[#17171A] text-white'
            : 'text-[#77777F] hover:text-[#17171A]'
        }`}
      >
        FR
      </button>
    </div>
  );
}
