import { useEffect } from 'react';

/**
 * Fallback IntersectionObserver pour les navigateurs ne supportant pas
 * CSS scroll-driven animations (animation-timeline: view()).
 * Respecte prefers-reduced-motion.
 */
export function useScrollRevealFallback() {
  useEffect(() => {
    const supportsScrollTimeline = CSS.supports(
      '(animation-timeline: view()) and (animation-range: entry)'
    );
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (supportsScrollTimeline || prefersReducedMotion) {
      return;
    }

    const targets = document.querySelectorAll<HTMLElement>(
      '.reveal-on-scroll, .reveal-image-on-scroll'
    );
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    targets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);
}
