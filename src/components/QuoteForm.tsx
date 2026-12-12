import { useId, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { CONTACTS, PRICING_TIERS } from '../data/atalayaData';

interface QuoteFormProps {
  initialFormula?: string;
  onSubmitted?: () => void;
}

interface FormValues {
  fullName: string;
  organization: string;
  phone: string;
  service: string;
  details: string;
}

interface FormErrors {
  fullName?: string;
  phone?: string;
  service?: string;
  details?: string;
}

export function QuoteForm({ initialFormula = '', onSubmitted }: QuoteFormProps) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);

  const [values, setValues] = useState<FormValues>({
    fullName: '',
    organization: '',
    phone: '',
    service: initialFormula,
    details: '',
  });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  if (initialFormula && values.service !== initialFormula && !touched.service) {
    setValues((prev) => ({ ...prev, service: initialFormula }));
  }

  const validateField = (name: keyof FormErrors, val: string): string | undefined => {
    const trimmed = val.trim();
    if (name === 'fullName' && trimmed.length < 2) {
      return 'Please enter your full name.';
    }
    if (name === 'phone' && trimmed.length < 6) {
      return 'Please enter a valid phone or WhatsApp number.';
    }
    if (name === 'service' && !trimmed) {
      return 'Please select a service or package.';
    }
    if (name === 'details' && trimmed.length < 10) {
      return 'Please briefly describe your project (date, location, format).';
    }
    return undefined;
  };

  const handleBlur = (field: keyof FormErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateField(field, values[field]);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleChange = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (field in errors) {
      const err = validateField(field as keyof FormErrors, value);
      if (!err) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const nextErrors: FormErrors = {
      fullName: validateField('fullName', values.fullName),
      phone: validateField('phone', values.phone),
      service: validateField('service', values.service),
      details: validateField('details', values.details),
    };

    setErrors(nextErrors);
    setTouched({ fullName: true, phone: true, service: true, details: true });

    const firstInvalidKey = (['fullName', 'phone', 'service', 'details'] as const).find(
      (k) => nextErrors[k]
    );

    if (firstInvalidKey) {
      const el = formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(`${uid}-${firstInvalidKey}`)}`);
      el?.focus();
      return;
    }

    setSubmitted(true);
    onSubmitted?.();
  };

  const buildWhatsappUrl = () => {
    const text = [
      `Hello Atalaya Pictures,`,
      `Name: ${values.fullName}`,
      values.organization ? `Organization: ${values.organization}` : '',
      `Phone: ${values.phone}`,
      `Requested service: ${values.service}`,
      `Project details: ${values.details}`,
    ]
      .filter(Boolean)
      .join('\n');
    return `${CONTACTS.phones[0].whatsapp}?text=${encodeURIComponent(text)}`;
  };

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-xl border border-[#6427E8]/30 bg-[#FAFAFF] p-8 text-[#17171A]"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-6 w-6 text-[#6427E8] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="font-display text-lg font-bold">
              Quote request ready
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#77777F]">
              Thank you, {values.fullName}. You can send this summary directly to our team on WhatsApp to receive a detailed quote.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={buildWhatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#6427E8] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#321078]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Send via WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setValues({ fullName: '', organization: '', phone: '', service: '', details: '' });
                  setTouched({});
                  setErrors({});
                }}
                className="rounded-full border border-[#E5E5EC] bg-white px-5 py-3 text-sm font-semibold text-[#17171A] hover:border-[#17171A] cursor-pointer"
              >
                New request
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${uid}-fullName`} className="text-sm font-medium text-[#17171A]">
            Full name <span aria-hidden="true" className="text-[#6427E8]">*</span>
          </label>
          <input
            id={`${uid}-fullName`}
            name="fullName"
            type="text"
            autoComplete="name"
            required
            value={values.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
            onBlur={() => handleBlur('fullName')}
            aria-invalid={errors.fullName ? 'true' : undefined}
            aria-describedby={errors.fullName ? `${uid}-fullName-err` : undefined}
            className="min-h-12 rounded-lg border border-[#E5E5EC] bg-white px-4 py-3 text-base text-[#17171A] transition-colors focus:border-[#6427E8]"
          />
          {errors.fullName && (
            <span id={`${uid}-fullName-err`} className="text-xs font-medium text-[#C81E1E]">
              {errors.fullName}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${uid}-organization`} className="text-sm font-medium text-[#17171A]">
            Organization / Brand
          </label>
          <input
            id={`${uid}-organization`}
            name="organization"
            type="text"
            autoComplete="organization"
            value={values.organization}
            onChange={(e) => handleChange('organization', e.target.value)}
            className="min-h-12 rounded-lg border border-[#E5E5EC] bg-white px-4 py-3 text-base text-[#17171A] transition-colors focus:border-[#6427E8]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${uid}-phone`} className="text-sm font-medium text-[#17171A]">
            Phone / WhatsApp <span aria-hidden="true" className="text-[#6427E8]">*</span>
          </label>
          <input
            id={`${uid}-phone`}
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            required
            value={values.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            onBlur={() => handleBlur('phone')}
            aria-invalid={errors.phone ? 'true' : undefined}
            aria-describedby={errors.phone ? `${uid}-phone-err` : undefined}
            className="min-h-12 rounded-lg border border-[#E5E5EC] bg-white px-4 py-3 text-base text-[#17171A] transition-colors focus:border-[#6427E8]"
          />
          {errors.phone && (
            <span id={`${uid}-phone-err`} className="text-xs font-medium text-[#C81E1E]">
              {errors.phone}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${uid}-service`} className="text-sm font-medium text-[#17171A]">
            Service or package <span aria-hidden="true" className="text-[#6427E8]">*</span>
          </label>
          <select
            id={`${uid}-service`}
            name="service"
            required
            value={values.service}
            onChange={(e) => handleChange('service', e.target.value)}
            onBlur={() => handleBlur('service')}
            aria-invalid={errors.service ? 'true' : undefined}
            aria-describedby={errors.service ? `${uid}-service-err` : undefined}
            className="min-h-12 rounded-lg border border-[#E5E5EC] bg-white px-4 py-3 text-base text-[#17171A] transition-colors focus:border-[#6427E8]"
          >
            <option value="">Select a service</option>
            <optgroup label="Core Pillars">
              <option value="LIVE — Capture & Live Broadcasting">LIVE — Capture &amp; Live Broadcasting</option>
              <option value="Documentaries">Documentaries</option>
              <option value="Films">Films</option>
            </optgroup>
            <optgroup label="Rate Card Packages">
              {PRICING_TIERS.map((t) => (
                <option key={t.id} value={`${t.name} (${t.price})`}>
                  {t.name} — {t.price}
                </option>
              ))}
            </optgroup>
          </select>
          {errors.service && (
            <span id={`${uid}-service-err`} className="text-xs font-medium text-[#C81E1E]">
              {errors.service}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${uid}-details`} className="text-sm font-medium text-[#17171A]">
          Project description (date, venue, format) <span aria-hidden="true" className="text-[#6427E8]">*</span>
        </label>
        <textarea
          id={`${uid}-details`}
          name="details"
          rows={4}
          required
          value={values.details}
          onChange={(e) => handleChange('details', e.target.value)}
          onBlur={() => handleBlur('details')}
          aria-invalid={errors.details ? 'true' : undefined}
          aria-describedby={errors.details ? `${uid}-details-err` : undefined}
          className="rounded-lg border border-[#E5E5EC] bg-white px-4 py-3 text-base text-[#17171A] transition-colors focus:border-[#6427E8]"
        />
        {errors.details && (
          <span id={`${uid}-details-err`} className="text-xs font-medium text-[#C81E1E]">
            {errors.details}
          </span>
        )}
      </div>

      <button
        type="submit"
        className="w-full sm:w-auto rounded-full bg-[#6427E8] px-8 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#321078] cursor-pointer"
      >
        Prepare quote request
      </button>
    </form>
  );
}
