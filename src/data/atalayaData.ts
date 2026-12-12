import imgExterieur from '../assets/images/atalaya_exterieur_1796978249578.jpg';
import imgHall from '../assets/images/atalaya_hall_1796978249221.jpg';
import imgBureau from '../assets/images/atalaya_bureau_1796981119728.jpg';
import imgProjets from '../assets/images/atalaya_projets_1796981126683.jpg';
import imgStudioPhoto from '../assets/images/atalaya_studio_photo_1796981121191.jpg';
import imgRegie from '../assets/images/atalaya_regie_1796978254230.jpg';
import imgMontage from '../assets/images/atalaya_montage_1796981119682.jpg';
import imgGalerie from '../assets/images/atalaya_galerie_1796981124369.jpg';
import imgShowroom from '../assets/images/atalaya_showroom_1796981126430.jpg';

export interface PoleItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  services: string;
  deliverables: string;
  image: string;
  imageAlt: string;
}

export interface AssociatedService {
  number: string;
  title: string;
  description: string;
}

export interface ValueItem {
  title: string;
  description: string;
}

export interface PricingTier {
  id: string;
  category: 'live' | 'films' | 'services';
  name: string;
  price: string;
  content: string;
  featured?: boolean;
}

export interface StudioPhoto {
  id: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
}

export const BRAND = {
  name: 'Atalaya Pictures',
  slogan: 'Enhance your image',
  heroHook:
    'ATALAYA PICTURES designs, captures, and tells visual and live experiences to help organizations, brands, and communities deliver their messages with impact.',
  identitySummary:
    'Atalaya Pictures is an audiovisual production and visual communication studio centered on live video capture. We operate across three core pillars — Live, Documentaries, and Films — supported by a full suite of creative and technical services.',
  positioning:
    'An audiovisual and digital agency that transforms events, stories, and ideas into living, memorable, and professional visual experiences.',
  vision:
    'To become a global reference in audiovisual production and live broadcasting, recognized for bringing audiences closer together, elevating stories, and giving messages lasting reach.',
  mission:
    'To support businesses, institutions, associations, communities, and project leaders in designing, producing, and broadcasting quality audiovisual content by combining technical mastery, creativity, and a clear understanding of their goals.',
};

export const HERO_MEDIA = {
  image: imgRegie,
  alt: 'Live broadcasting control room and multi-camera production suite at Atalaya Pictures',
  caption: '01 / LIVE CONTROL ROOM & MULTI-CAMERA BROADCASTING',
};

export const POLES: PoleItem[] = [
  {
    id: 'live',
    number: '01',
    title: 'LIVE — Capture & Live Broadcasting',
    subtitle: 'Core expertise',
    services:
      'Multi-camera capture, live directing, Facebook and YouTube broadcasting, audio/video source management, motion graphics, and on-site projection.',
    deliverables: 'Live broadcast, full program recording, and highlight clips upon request.',
    image: imgRegie,
    imageAlt: 'Atalaya Pictures live control room equipped for multi-camera capture and streaming',
  },
  {
    id: 'documentaires',
    number: '02',
    title: 'Documentaries',
    subtitle: 'Storytelling & immersion',
    services:
      'Editorial research and preparation, interviews, on-location filming, B-roll footage, editing, motion graphics, and sound mixing.',
    deliverables: 'Short or feature-length documentary, web cut, trailer, or social capsules.',
    image: imgMontage,
    imageAlt: 'Video editing and color grading suite for documentaries at Atalaya Pictures',
  },
  {
    id: 'films',
    number: '03',
    title: 'Films',
    subtitle: 'Brand & corporate cinema',
    services:
      'Corporate films, presentation videos, event recaps, promotional videos, and brand films.',
    deliverables: 'Final master film, short social media cuts, and platform-ready exports.',
    image: imgStudioPhoto,
    imageAlt: 'Film production set and studio lighting at Atalaya Pictures',
  },
];

export const ASSOCIATED_SERVICES: AssociatedService[] = [
  {
    number: '01',
    title: 'Photography',
    description: 'Event coverage, portraits, corporate photography, and product shoots.',
  },
  {
    number: '02',
    title: 'Graphic Design & Communication',
    description: 'Visual identity, posters, flyers, digital assets, and communication materials.',
  },
  {
    number: '03',
    title: 'Projection',
    description: 'Content preparation, projection control, and large-screen display management.',
  },
  {
    number: '04',
    title: 'Content Creation',
    description: 'Video capsules, short-form edits, interviews, teasers, and social media content.',
  },
  {
    number: '05',
    title: 'Journalism',
    description: 'Interviews, field reporting, editorial writing, and event coverage.',
  },
  {
    number: '06',
    title: 'Web Development',
    description: 'Showcase websites, landing pages, and tailored web solutions.',
  },
];

export const VALUES: ValueItem[] = [
  {
    title: 'Professional Rigor',
    description: 'Preparing every production methodically and striving for consistent quality.',
  },
  {
    title: 'Creativity',
    description: 'Delivering relevant, distinctive visual treatments tailored to each message.',
  },
  {
    title: 'Reliability',
    description: 'Honoring commitments, deadlines, and agreed responsibilities.',
  },
  {
    title: 'Collaboration',
    description: 'Working closely alongside clients and on-site production teams.',
  },
  {
    title: 'Impact',
    description: 'Crafting content that serves a clear objective and connects with its audience.',
  },
  {
    title: 'Integrity',
    description: 'Communicating transparently on resources, boundaries, rights, and costs.',
  },
];

export const PRICING_TIERS: PricingTier[] = [
  // A. Live Capture & Broadcasting
  {
    id: 'live-essentiel',
    category: 'live',
    name: 'LIVE Essential',
    price: 'From 150,000 FCFA',
    content:
      '1 to 2 cameras, streamlined directing, audio/video capture, single-platform streaming, compact crew.',
  },
  {
    id: 'live-standard',
    category: 'live',
    name: 'LIVE Standard',
    price: 'From 300,000 FCFA',
    content:
      '2 to 3 cameras, multi-camera directing, Facebook or YouTube streaming, basic graphics, full program recording.',
    featured: true,
  },
  {
    id: 'live-premium',
    category: 'live',
    name: 'LIVE Premium',
    price: 'From 500,000 FCFA',
    content:
      '4 or more cameras as needed, enhanced directing, custom graphics package, dual-platform streaming, dedicated technical coordination.',
  },

  // B. Documentaries & Films
  {
    id: 'doc-court',
    category: 'films',
    name: 'Short Documentary',
    price: 'From 150,000 FCFA',
    content:
      'Preparation, interviews, lightweight filming, and editing for an approximately 3 to 8 minute format.',
  },
  {
    id: 'doc-standard',
    category: 'films',
    name: 'Standard Documentary',
    price: 'From 300,000 FCFA',
    content:
      'Pre-production, multiple shooting sequences, interviews, editing, and graphics, approximately 8 to 20 minutes.',
    featured: true,
  },
  {
    id: 'film-institutionnel',
    category: 'films',
    name: 'Corporate / Presentation Film',
    price: 'From 150,000 FCFA',
    content:
      'Concept, filming, and editing of a presentation film lasting approximately 2 to 5 minutes.',
  },
  {
    id: 'film-evenementiel',
    category: 'films',
    name: 'Event Film',
    price: 'From 80,000 FCFA',
    content:
      'Highlight capture and editing of a recap film lasting approximately 2 to 5 minutes.',
  },
  {
    id: 'film-promotionnel',
    category: 'films',
    name: 'Promotional Film',
    price: 'From 300,000 FCFA',
    content:
      'Concept, filming, editing, and short social variations based on the script.',
  },

  // C. Associated Services
  {
    id: 'photo-event',
    category: 'services',
    name: 'Event Photography',
    price: 'From 50,000 FCFA',
    content: 'Standard event coverage with delivery of a curated, retouched selection.',
  },
  {
    id: 'conception-graphique',
    category: 'services',
    name: 'Graphic Design',
    price: 'From 20,000 FCFA',
    content: 'Single poster or flyer, one format, and two rounds of revisions.',
  },
  {
    id: 'pack-com-visuelle',
    category: 'services',
    name: 'Visual Communication Pack',
    price: 'From 50,000 FCFA',
    content: 'Main poster design and agreed digital adaptations.',
  },
  {
    id: 'creation-contenu',
    category: 'services',
    name: 'Video Content Creation',
    price: 'From 40,000 FCFA',
    content: 'One edited short-form video capsule tailored for social media.',
  },
  {
    id: 'reportage-journalisme',
    category: 'services',
    name: 'Journalistic Report / Interview',
    price: 'From 75,000 FCFA',
    content: 'Preparation, interview, and short edit tailored to your needs.',
  },
  {
    id: 'projection',
    category: 'services',
    name: 'Projection',
    price: 'Custom quote',
    content: 'Projection control; equipment and transport specified per event.',
  },
  {
    id: 'dev-web',
    category: 'services',
    name: 'Web Development',
    price: 'From 250,000 FCFA',
    content: 'Showcase site, web page, or application based on project specifications.',
  },
];

export const PRICING_OPTIONS = [
  'Additional camera or equipment: priced according to the gear mobilized.',
  'Travel outside our standard area, accommodation, and meals: billed at approved actual cost.',
  'Dedicated internet connection or backup link for live streaming: billed extra based on venue and required bandwidth.',
  'Express editing, rush delivery, subtitling, translation, voice-over, and extra versions: available on quote.',
  'Requests beyond the scope defined in the initial quote will be covered by an addendum.',
];

export const COMMERCIAL_TERMS = [
  '50% deposit upon order confirmation; remaining balance according to the schedule specified in the quote.',
  'The client provides logos, copy, platform access, permits, and required assets on time.',
  'Included revision rounds and delivery timelines are specified in every quote.',
  'Source files, raw footage (rushes), and project files are not included by default and can be added as an option.',
  'Usage and broadcasting rights are defined in writing for each project.',
];

export const PRICING_DISCLAIMER =
  'Listed figures are introductory launch rates in FCFA, subject to adjustment after confirming technical requirements, duration, location, crew size, and finishing level. They serve as a discussion baseline and do not constitute a binding quote.';

export const STUDIO_PHOTOS: StudioPhoto[] = [
  {
    id: 'regie',
    title: 'Multi-Camera Live Control Room',
    caption: 'LIVE Pillar — Real-time directing & broadcasting',
    image: imgRegie,
    alt: 'Atalaya Pictures live control room with monitoring screens and directing console',
  },
  {
    id: 'studio-photo',
    title: 'Set & Photo Studio',
    caption: 'Filming, portraits, and controlled lighting shoots',
    image: imgStudioPhoto,
    alt: 'Photo studio set and professional lighting equipment at Atalaya Pictures',
  },
  {
    id: 'montage',
    title: 'Post-Production & Editing',
    caption: 'Documentaries, films, and motion graphics',
    image: imgMontage,
    alt: 'Video editing and audio mixing workstation at Atalaya Pictures',
  },
  {
    id: 'exterieur',
    title: 'Atalaya Pictures Exterior',
    caption: 'Headquarters & production studio',
    image: imgExterieur,
    alt: 'Exterior view of Atalaya Pictures studio building',
  },
  {
    id: 'hall',
    title: 'Reception Hall',
    caption: 'Welcoming clients and production partners',
    image: imgHall,
    alt: 'Minimalist reception hall at Atalaya Pictures studio',
  },
  {
    id: 'showroom',
    title: 'Showroom & Productions',
    caption: 'Showcasing works and technical setups',
    image: imgShowroom,
    alt: 'Showroom and presentation space at Atalaya Pictures',
  },
  {
    id: 'galerie',
    title: 'Visual Gallery',
    caption: 'Photography & brand identity showcase',
    image: imgGalerie,
    alt: 'Gallery displaying photography and visual identity works at Atalaya Pictures',
  },
  {
    id: 'projets',
    title: 'Project Room',
    caption: 'Pre-production and editorial planning',
    image: imgProjets,
    alt: 'Room dedicated to editorial preparation and audiovisual project planning',
  },
  {
    id: 'bureau',
    title: 'Management & Coordination',
    caption: 'Production oversight and client support',
    image: imgBureau,
    alt: 'Production management and coordination office at Atalaya Pictures',
  },
];

export const CONTACTS = {
  phones: [
    { display: '+237 697 39 21 65', href: 'tel:+237697392165', whatsapp: 'https://wa.me/237697392165' },
    { display: '+237 673 71 24 92', href: 'tel:+237673712492', whatsapp: 'https://wa.me/237673712492' },
  ],
  facebook: {
    label: 'Atalaya Pictures',
    url: 'https://www.facebook.com/search/top?q=Atalaya%20Pictures',
  },
};
