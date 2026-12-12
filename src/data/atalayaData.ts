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
  features: string[];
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

export const STUDIO_PHOTOS = [
  { id: 'regie', image: imgRegie },
  { id: 'studio-photo', image: imgStudioPhoto },
  { id: 'montage', image: imgMontage },
  { id: 'exterieur', image: imgExterieur },
  { id: 'hall', image: imgHall },
  { id: 'showroom', image: imgShowroom },
  { id: 'galerie', image: imgGalerie },
  { id: 'projets', image: imgProjets },
  { id: 'bureau', image: imgBureau },
];

export const CONTACTS = {
  quoteWhatsapp: 'https://wa.me/237673712492',
  phones: [
    { display: '+237 697 39 21 65', href: 'tel:+237697392165', whatsapp: 'https://wa.me/237697392165' },
    { display: '+237 673 71 24 92', href: 'tel:+237673712492', whatsapp: 'https://wa.me/237673712492' },
  ],
  facebook: {
    label: 'Atalaya Pictures',
    url: 'https://www.facebook.com/search/top?q=Atalaya%20Pictures',
  },
};
