import { useEffect, useState } from 'react';
import { STUDIO_MEDIA_DEFAULTS } from '../data/tourData';

interface AtalayaLogoProps {
  customLogoUrl?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Displays the official ATALAYA_LOGO_white.png when available in /src/assets/images/atalaya-img/ or loaded locally.
 * Otherwise renders the strictly typographic brand lockup following the charte:
 * « atalaya » in white on dark surfaces (matching the building sign), « LIVE » in turquoise #008DAB.
 */
export function AtalayaLogo({ customLogoUrl, size = 'md', className = '' }: AtalayaLogoProps) {
  const [verifiedImgUrl, setVerifiedImgUrl] = useState<string | null>(null);

  useEffect(() => {
    const candidate = customLogoUrl || STUDIO_MEDIA_DEFAULTS.logoPath;
    let active = true;
    const probe = new Image();
    probe.onload = () => {
      if (active) setVerifiedImgUrl(candidate);
    };
    probe.onerror = () => {
      if (active) setVerifiedImgUrl(null);
    };
    probe.src = candidate;
    return () => {
      active = false;
    };
  }, [customLogoUrl]);

  if (verifiedImgUrl) {
    const heightClass =
      size === 'lg' ? 'h-12 sm:h-16' : size === 'sm' ? 'h-7' : 'h-8 sm:h-9';
    return (
      <img
        src={verifiedImgUrl}
        alt="Atalaya Pictures Live"
        referrerPolicy="no-referrer"
        className={`${heightClass} w-auto object-contain ${className}`}
      />
    );
  }

  if (size === 'lg') {
    return (
      <span
        className={`inline-flex items-baseline gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}
      >
        <span className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-white lowercase">
          atalaya
        </span>
        <span className="text-xs sm:text-sm font-medium tracking-[0.22em] text-[#B8B8C2] uppercase">
          pictures
        </span>
        <span className="text-xs sm:text-sm font-semibold tracking-[0.22em] text-[#008DAB] uppercase">
          live
        </span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-baseline gap-2 select-none whitespace-nowrap shrink-0 ${className}`}
    >
      <span className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-white lowercase">
        atalaya
      </span>
      <span className="text-[11px] font-medium tracking-[0.2em] text-[#9E9EA8] uppercase">
        pictures
      </span>
      <span className="text-[11px] font-semibold tracking-[0.2em] text-[#008DAB] uppercase">
        live
      </span>
    </span>
  );
}
