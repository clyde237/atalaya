import { useEffect, useRef } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import headerLogo from '../assets/images/logos/Fichier 10.png';
import { LanguageSwitcher } from './LanguageSwitcher';

interface HeaderProps {
  onOpenQuote: (presetFormula?: string) => void;
}

export function Header({ onOpenQuote }: HeaderProps) {
  const { t } = useTranslation();
  const mobileDialogRef = useRef<HTMLDialogElement>(null);

  const navLinks = [
    { href: '#poles', label: t('nav.pillars') },
    { href: '#services', label: t('nav.services') },
    { href: '#about', label: t('nav.vision') },
    { href: '#pricing', label: t('nav.pricing') },
    { href: '#studio', label: t('nav.studio') },
    { href: '#contact', label: t('nav.contact') },
  ];

  useEffect(() => {
    const dialog = mobileDialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
    };
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, []);

  const openMobileMenu = () => {
    mobileDialogRef.current?.showModal();
  };

  const closeMobileMenu = () => {
    mobileDialogRef.current?.close();
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        {t('nav.skip')}
      </a>

      <header className="site-header fixed top-0 inset-x-0 z-40 h-20 border-b border-transparent bg-white/90 backdrop-blur-md transition-colors">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6 lg:px-10">
          <a
            href="#top"
            aria-label={t('nav.homeAria')}
            className="rounded-sm py-1 focus-visible:outline-offset-4"
          >
            <img
              src={headerLogo}
              alt="Atalaya Pictures"
              className="h-9 sm:h-10 w-auto object-contain"
            />
          </a>

          <nav aria-label={t('nav.ariaPrimary')} className="hidden md:flex items-center gap-6 lg:gap-7">
            <ul className="flex items-center gap-6 lg:gap-7 text-sm font-medium text-[#17171A]/80">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="py-2 transition-colors hover:text-[#6427E8]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-3">
              <LanguageSwitcher />
              <button
                type="button"
                onClick={() => onOpenQuote()}
                className="inline-flex items-center gap-2 rounded-full bg-[#17171A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6427E8] cursor-pointer"
              >
                {t('nav.requestQuote')}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </nav>

          <div className="flex md:hidden items-center gap-2">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={openMobileMenu}
              aria-label={t('nav.openMenuAria')}
              className="inline-flex items-center justify-center rounded-md p-2.5 text-[#17171A] hover:bg-[#F7F7FA] cursor-pointer min-h-11 min-w-11"
            >
              <Menu className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={mobileDialogRef}
        aria-labelledby="mobile-menu-title"
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-white p-6 text-[#17171A] md:hidden"
      >
        <div className="flex items-center justify-between border-b border-[#E5E5EC] pb-5">
          <span id="mobile-menu-title" className="sr-only">
            {t('nav.mobileMenuTitle')}
          </span>
          <img
            src={headerLogo}
            alt="Atalaya Pictures"
            className="h-8 w-auto object-contain"
          />
          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label={t('nav.closeMenuAria')}
            className="inline-flex items-center justify-center rounded-md p-2.5 text-[#17171A] hover:bg-[#F7F7FA] min-h-11 min-w-11"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label={t('nav.ariaMobile')} className="mt-8 flex flex-col gap-2">
          <ul className="flex flex-col divide-y divide-[#E5E5EC]">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={closeMobileMenu}
                  className="flex items-center justify-between py-4 font-display text-2xl font-semibold text-[#17171A] hover:text-[#6427E8]"
                >
                  {link.label}
                  <ArrowUpRight className="h-5 w-5 text-[#77777F]" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <button
              type="button"
              onClick={() => {
                closeMobileMenu();
                onOpenQuote();
              }}
              className="w-full rounded-full bg-[#6427E8] px-6 py-4 text-center text-base font-semibold text-white transition-colors hover:bg-[#321078]"
            >
              {t('nav.requestQuote')}
            </button>
          </div>
        </nav>
      </dialog>
    </>
  );
}
