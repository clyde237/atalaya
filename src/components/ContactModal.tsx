import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Mail, MapPin, Phone, Clock, Send, X } from 'lucide-react';
import { QUOTE_SPACE_OPTIONS } from '../data/tourData';

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
}

interface QuoteFormState {
  fullName: string;
  organization: string;
  email: string;
  phone: string;
  dates: string;
  spaces: string[];
  details: string;
}

const INITIAL_FORM: QuoteFormState = {
  fullName: '',
  organization: '',
  email: '',
  phone: '',
  dates: '',
  spaces: ['Régie live'],
  details: '',
};

export function ContactModal({ open, onClose }: ContactModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [form, setForm] = useState<QuoteFormState>(INITIAL_FORM);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (open) {
      closeBtnRef.current?.focus();
    }
  }, [open]);

  if (!open) return null;

  const toggleSpace = (space: string) => {
    setForm((prev) => {
      const exists = prev.spaces.includes(space);
      return {
        ...prev,
        spaces: exists
          ? prev.spaces.filter((s) => s !== space)
          : [...prev.spaces, space],
      };
    });
  };

  const formatQuoteSummary = () => {
    return [
      'Demande de devis — Atalaya Pictures Live',
      `Nom : ${form.fullName}`,
      form.organization ? `Organisation : ${form.organization}` : null,
      `Email : ${form.email}`,
      form.phone ? `Téléphone : ${form.phone}` : null,
      `Espaces souhaités : ${form.spaces.length > 0 ? form.spaces.join(', ') : '[À préciser]'}`,
      form.dates ? `Date(s) envisagée(s) : ${form.dates}` : null,
      `Projet : ${form.details}`,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.details.trim()) {
      setErrorMsg('Merci de renseigner votre nom, votre adresse email et une brève description du projet.');
      return;
    }
    setErrorMsg(null);
    setSubmitted(true);
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(formatQuoteSummary());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setSubmitted(false);
    setErrorMsg(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="atalaya-glass-panel w-full max-w-4xl rounded-xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-white/10 shrink-0">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#9E9EA8]">
              <span className="font-mono tabular-nums text-[#20B2CF] font-medium">09 / 09</span>
              <span aria-hidden="true">·</span>
              <span>Showroom & Contact</span>
            </div>
            <h2
              id="contact-modal-title"
              className="mt-1 text-lg sm:text-xl font-semibold text-white tracking-[-0.015em]"
            >
              Contact & demande de devis
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre de contact et devis"
            className="flex h-10 w-10 items-center justify-center rounded-md border border-white/12 bg-white/5 text-[#B4B4BE] transition-colors duration-150 hover:bg-white/10 hover:text-white shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body: 2-column split (Studio coordinates in brackets + Quote form) */}
        <div className="overflow-y-auto p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Left column: Studio Coordinates (strictly bracketed placeholders) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6 lg:pr-6 lg:border-r lg:border-white/10">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Coordonnées du studio
              </h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#B2B2BC]">
                [Phrase d’introduction sur l’accueil, les repérages techniques et la privatisation des espaces Atalaya Pictures Live à compléter.]
              </p>

              <dl className="mt-5 space-y-4 text-xs sm:text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[#20B2CF] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-[#8E8E98] text-xs">Adresse</dt>
                    <dd className="text-white/95 mt-0.5">[Adresse complète du studio à compléter]</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-[#20B2CF] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-[#8E8E98] text-xs">Téléphone</dt>
                    <dd className="text-white/95 mt-0.5">[Numéro de téléphone à compléter]</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-[#20B2CF] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-[#8E8E98] text-xs">Email</dt>
                    <dd className="text-white/95 mt-0.5">[Adresse email de contact à compléter]</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 text-[#20B2CF] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-[#8E8E98] text-xs">Visites & repérages</dt>
                    <dd className="text-white/95 mt-0.5">[Horaires et conditions de visite sur rendez-vous à compléter]</dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="pt-4 border-t border-white/10 text-xs text-[#808080] leading-relaxed">
              [Mentions complémentaires : accès livraisons, parking ou délai de réponse estimé à compléter.]
            </div>
          </div>

          {/* Right column: Quote Request Form */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="py-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#008DAB]/20 border border-[#008DAB]/50 text-[#20B2CF]">
                  <Check className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-white">
                  Demande de devis préparée
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#C4C4CE]">
                  Votre récapitulatif est prêt. Pour un envoi automatisé en production, branchez ce formulaire sur votre point de réception ([adresse email ou service de formulaire à connecter]).
                </p>

                <pre className="mt-4 p-4 rounded-lg bg-black/60 border border-white/10 text-xs text-[#D4D4DC] whitespace-pre-wrap font-sans leading-relaxed">
                  {formatQuoteSummary()}
                </pre>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="atalaya-violet-gradient inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs sm:text-sm font-medium text-white cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Récapitulatif copié</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>Copier le récapitulatif</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="rounded-md border border-white/15 bg-white/5 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    Nouvelle demande
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="quote-name" className="block text-xs font-medium text-[#C8C8D2]">
                      Nom et prénom <span className="text-[#20B2CF]">*</span>
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      required
                      value={form.fullName}
                      onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                      placeholder="[Votre nom complet]"
                      className="mt-1.5 w-full rounded-md border border-white/15 bg-black/55 px-3.5 py-2.5 text-sm text-white placeholder:text-[#6E6E78] focus:border-[#008DAB] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="quote-org" className="block text-xs font-medium text-[#C8C8D2]">
                      Organisation / Production
                    </label>
                    <input
                      id="quote-org"
                      type="text"
                      value={form.organization}
                      onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))}
                      placeholder="[Entreprise, agence, chaîne…]"
                      className="mt-1.5 w-full rounded-md border border-white/15 bg-black/55 px-3.5 py-2.5 text-sm text-white placeholder:text-[#6E6E78] focus:border-[#008DAB] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="quote-email" className="block text-xs font-medium text-[#C8C8D2]">
                      Email professionnel <span className="text-[#20B2CF]">*</span>
                    </label>
                    <input
                      id="quote-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="[nom@organisation.fr]"
                      className="mt-1.5 w-full rounded-md border border-white/15 bg-black/55 px-3.5 py-2.5 text-sm text-white placeholder:text-[#6E6E78] focus:border-[#008DAB] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="quote-phone" className="block text-xs font-medium text-[#C8C8D2]">
                      Téléphone
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                      placeholder="[Numéro de téléphone]"
                      className="mt-1.5 w-full rounded-md border border-white/15 bg-black/55 px-3.5 py-2.5 text-sm text-white placeholder:text-[#6E6E78] focus:border-[#008DAB] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Interactive Space Selection Controls */}
                <fieldset>
                  <legend className="block text-xs font-medium text-[#C8C8D2]">
                    Espaces souhaités
                  </legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {QUOTE_SPACE_OPTIONS.map((space) => {
                      const active = form.spaces.includes(space);
                      return (
                        <button
                          key={space}
                          type="button"
                          onClick={() => toggleSpace(space)}
                          aria-pressed={active}
                          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-[#008DAB]/25 border border-[#008DAB] text-white'
                              : 'bg-white/5 border border-white/12 text-[#B2B2BC] hover:text-white hover:border-white/25'
                          }`}
                        >
                          {space}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div>
                  <label htmlFor="quote-dates" className="block text-xs font-medium text-[#C8C8D2]">
                    Date(s) ou période envisagée
                  </label>
                  <input
                    id="quote-dates"
                    type="text"
                    value={form.dates}
                    onChange={(e) => setForm((f) => ({ ...f, dates: e.target.value }))}
                    placeholder="[Ex. date de tournage, durée en jours…]"
                    className="mt-1.5 w-full rounded-md border border-white/15 bg-black/55 px-3.5 py-2.5 text-sm text-white placeholder:text-[#6E6E78] focus:border-[#008DAB] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="quote-details" className="block text-xs font-medium text-[#C8C8D2]">
                    Description du projet et besoins techniques <span className="text-[#20B2CF]">*</span>
                  </label>
                  <textarea
                    id="quote-details"
                    rows={3}
                    required
                    value={form.details}
                    onChange={(e) => setForm((f) => ({ ...f, details: e.target.value }))}
                    placeholder="[Format (live, shooting, tournage, showroom), nombre d’intervenants, besoins techniques…]"
                    className="mt-1.5 w-full rounded-md border border-white/15 bg-black/55 px-3.5 py-2.5 text-sm text-white placeholder:text-[#6E6E78] focus:border-[#008DAB] focus:outline-none resize-y"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="text-xs text-[#F59E0B]">
                    {errorMsg}
                  </p>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#808080]">
                    Touche Échap pour fermer · Champs protégés du défilement
                  </span>
                  <button
                    type="submit"
                    className="atalaya-violet-gradient inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-xs sm:text-sm font-medium text-white shadow-[0_8px_24px_rgba(92,35,252,0.34)] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Envoyer la demande de devis</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
