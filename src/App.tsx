import { useCallback, useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PolesSection } from './components/PolesSection';
import { ServicesSection } from './components/ServicesSection';
import { VisionSection } from './components/VisionSection';
import { PricingSection } from './components/PricingSection';
import { StudioGallerySection } from './components/StudioGallerySection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { QuoteDialog } from './components/QuoteDialog';
import { useScrollRevealFallback } from './hooks/useScrollRevealFallback';

export default function App() {
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [presetFormula, setPresetFormula] = useState('');

  useScrollRevealFallback();

  const handleOpenQuote = useCallback((formula?: string) => {
    setPresetFormula(formula ?? '');
    setQuoteOpen(true);
  }, []);

  const handleCloseQuote = useCallback(() => {
    setQuoteOpen(false);
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#17171A] flex flex-col">
      <Header onOpenQuote={handleOpenQuote} />

      <main id="main-content" className="flex-1">
        <HeroSection onOpenQuote={handleOpenQuote} />
        <PolesSection onOpenQuote={handleOpenQuote} />
        <ServicesSection />
        <VisionSection />
        <PricingSection onOpenQuote={handleOpenQuote} />
        <StudioGallerySection />
        <ContactSection />
      </main>

      <Footer />

      <QuoteDialog
        open={quoteOpen}
        presetFormula={presetFormula}
        onClose={handleCloseQuote}
      />
    </div>
  );
}
