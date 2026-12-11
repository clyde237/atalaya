export interface EquipmentHotspot {
  id: string;
  label: string;
  category: string;
  /** Normalized coordinates (0..1) on the 16:9 studio image */
  x: number;
  y: number;
  /** Relative depth factor (0 = far background, 1 = foreground) for subtle parallax tracking */
  depth: number;
  summary: string;
  specs: Array<{
    label: string;
    value: string;
  }>;
}

export interface DepthProfile {
  /** Vanishing point in UV coordinates (0..1, y=0 bottom, y=1 top) */
  vanishingPoint: [number, number];
  /** Strength of architectural perspective corridor gradient */
  corridorStrength: number;
  /** Parallax intensity for mouse & gyroscope displacement */
  parallaxStrength: number;
  /** Forward camera zoom factor across room scroll progress */
  zoomIntensity: number;
}

export interface TourRoom {
  /** Official tour order 1..9 */
  order: number;
  id: string;
  hash: string;
  name: string;
  shortName: string;
  /** Expected filename in /public/media/ when provided by the studio */
  expectedFilename: string;
  /** Fallback visual path for live preview before local studio files are loaded */
  previewImage: string;
  imageAlt: string;
  headline: string;
  description: string;
  highlights: string[];
  depthProfile: DepthProfile;
  hotspots: EquipmentHotspot[];
  /** Marks final Showroom room with integrated Contact & Demande de devis access */
  hasContactCta?: boolean;
}

export const TOUR_ROOMS: TourRoom[] = [
  {
    order: 1,
    id: 'exterieur',
    hash: '#exterieur',
    name: 'Extérieur',
    shortName: 'Extérieur',
    expectedFilename: 'exterieur.jpeg',
    previewImage: '/src/assets/images/atalaya-img/exterieur.jpeg',
    imageAlt:
      'Façade extérieure nocturne du studio Atalaya Pictures Live, accès principal vitré et éclairage architectural violet',
    headline: '[Accroche principale du studio Atalaya Pictures Live à compléter]',
    description:
      '[Présentation synthétique du bâtiment, de la localisation et de l\'accessibilité du studio à compléter.]',
    highlights: [
      '[Localisation / accès routier et transports à compléter]',
      '[Stationnement et accès logistique véhicules techniques à compléter]',
    ],
    depthProfile: {
      vanishingPoint: [0.5, 0.44],
      corridorStrength: 0.78,
      parallaxStrength: 0.026,
      zoomIntensity: 0.16,
    },
    hotspots: [
      {
        id: 'ext-enseigne',
        label: 'Façade & enseigne lumineuse',
        category: 'Architecture · Signalétique',
        x: 0.5,
        y: 0.35,
        depth: 0.55,
        summary:
          '[Informations sur le bâtiment, la façade vitrée et l’identification extérieure du site à compléter.]',
        specs: [
          { label: 'Site', value: '[Adresse complète à compléter]' },
          { label: 'Superficie totale', value: '[Surface en m² à compléter]' },
          { label: 'Accès', value: '[Horaires et conditions d’accès à compléter]' },
        ],
      },
      {
        id: 'ext-entree',
        label: 'Sas d’entrée & accès technique',
        category: 'Accueil · Logistique',
        x: 0.5,
        y: 0.63,
        depth: 0.72,
        summary:
          '[Détails sur l’entrée principale, le déchargement matériel et l’accueil des équipes de production à compléter.]',
        specs: [
          { label: 'Accès PMR', value: '[Précisions d’accessibilité à compléter]' },
          { label: 'Chargement', value: '[Dimensions et accès matériel à compléter]' },
        ],
      },
    ],
  },
  {
    order: 2,
    id: 'hall',
    hash: '#hall',
    name: "Hall d\'accueil",
    shortName: 'Hall',
    expectedFilename: 'hall.jpeg',
    previewImage: '/src/assets/images/atalaya-img/hall.jpeg',
    imageAlt:
      "Hall d\'accueil du studio Atalaya Pictures Live : banque d\'accueil anthracite, écran mural, salon d'attente et couloir central vers les espaces de production",
    headline: 'Votre production commence ici',
    description:
      'Un espace de réception pensé pour accueillir vos équipes, clients et invités dans les meilleures conditions avant d\'accéder aux plateaux et régies.',
    highlights: [
      'Accueil personnalisé & branding aux couleurs de votre projet',
      'Espace salon, connectivité fibre dédiée & écran de retour live',
    ],
    depthProfile: {
      vanishingPoint: [0.5, 0.52],
      corridorStrength: 0.92,
      parallaxStrength: 0.032,
      zoomIntensity: 0.21,
    },
    hotspots: [
      {
        id: 'hall-banque',
        label: "Banque d\'accueil",
        category: 'Réception · Orientation',
        x: 0.67,
        y: 0.63,
        depth: 0.78,
        summary:
          "[Présentation du point d\'accueil, de l\'enregistrement des intervenants et de l'accompagnement sur place à compléter.]",
        specs: [
          { label: 'Accueil équipes', value: '[Modalités d’accueil à compléter]' },
          { label: 'Connectivité', value: '[Débit fibre / réseau dédié à compléter]' },
        ],
      },
      {
        id: 'hall-ecran',
        label: 'Écran de diffusion mural',
        category: 'Affichage · Retour live',
        x: 0.85,
        y: 0.42,
        depth: 0.68,
        summary:
          "[Usage de l\'écran mural : personnalisation aux couleurs du client, affichage du programme ou retour plateau en direct à compléter.]",
        specs: [
          { label: 'Format écran', value: '[Diagonale et définition à compléter]' },
          { label: 'Signal', value: '[Sources acceptées / retour régie à compléter]' },
        ],
      },
      {
        id: 'hall-salon',
        label: "Espace d'attente",
        category: 'Salon · Préparation',
        x: 0.2,
        y: 0.64,
        depth: 0.8,
        summary:
          "[Présentation de la zone salon dédiée aux invités, intervenants et équipes de production à compléter.]",
        specs: [
          { label: 'Capacité', value: '[Nombre de places assises à compléter]' },
          { label: 'Équipements', value: '[Services et confort à compléter]' },
        ],
      },
    ],
  },
  {
    order: 3,
    id: 'bureau',
    hash: '#bureau',
    name: 'À propos',
    shortName: 'À propos',
    expectedFilename: 'bureau.jpeg',
    previewImage: '/src/assets/images/atalaya-img/bureau.jpeg',
    imageAlt:
      'Bureau de direction du studio Atalaya Pictures Live, espace de pilotage et de coordination artistique',
    headline: 'Toute notre énergie au service de l\'image',
    description:
      'Atalaya Pictures Live est un studio audiovisuel tout-en-un : nous concevons, tournons et diffusons vos productions dans un même lieu, avec la même exigence du premier brief à l\'antenne.',
    highlights: [
      'Notre vision — Remettre la qualité de fabrication au cœur de la création audiovisuelle.',
      'Notre mission — Accompagner marques, institutions et créateurs de l\'idée à la diffusion.',
      'Nos valeurs — Exigence, réactivité et confiance, à chaque étape de votre projet.',
    ],
    depthProfile: {
      vanishingPoint: [0.64, 0.48],
      corridorStrength: 0.78,
      parallaxStrength: 0.028,
      zoomIntensity: 0.16,
    },
    hotspots: [
      {
        id: 'bureau-ecran',
        label: 'Notre vision',
        category: 'Atalaya · Vision',
        x: 0.31,
        y: 0.38,
        depth: 0.56,
        summary:
          'Donner à chaque histoire la force d\'une image exigeante : un studio où la qualité de fabrication et la liberté de création avancent ensemble.',
        specs: [
          { label: 'Conviction', value: 'L\'image au service du récit' },
          { label: 'Approche', value: 'Du concept à la diffusion, en un seul lieu' },
        ],
      },
      {
        id: 'bureau-poste',
        label: 'Notre mission & nos valeurs',
        category: 'Atalaya · Mission & valeurs',
        x: 0.52,
        y: 0.62,
        depth: 0.82,
        summary:
          'Concevoir, tourner et diffuser vos productions de bout en bout, avec exigence, réactivité et une entière confiance.',
        specs: [
          { label: 'Mission', value: 'Produire et diffuser, de l\'idée à l\'antenne' },
          { label: 'Valeurs', value: 'Exigence · Réactivité · Confiance' },
        ],
      },
    ],
  },
  {
    order: 4,
    id: 'projets',
    hash: '#projets',
    name: 'Nos services',
    shortName: 'Services',
    expectedFilename: 'projets.jpeg',
    previewImage: '/src/assets/images/atalaya-img/projets.jpeg',
    imageAlt:
      'Salle des projets du studio Atalaya Pictures Live : grande table de réunion centrale, traitement acoustique sombre et écran de présentation mural',
    headline: 'Une production, un seul partenaire',
    description:
      'Du premier brief à la diffusion, Atalaya Pictures Live réunit sous un même toit les métiers de l\'image et du son : trois pôles complémentaires pour concevoir, produire et livrer vos contenus avec cohérence.',
    highlights: [
      'Un interlocuteur unique du brief à la livraison',
      'Des équipes techniques intégrées sous un même toit',
    ],
    depthProfile: {
      vanishingPoint: [0.5, 0.54],
      corridorStrength: 0.9,
      parallaxStrength: 0.031,
      zoomIntensity: 0.2,
    },
    hotspots: [
      {
        id: 'projets-ecran',
        label: 'Une vision d\'ensemble',
        category: 'Atalaya · Coordination',
        x: 0.5,
        y: 0.45,
        depth: 0.32,
        summary:
          'Un seul chef d\'orchestre pour vos trois pôles : nous coordonnons photo, direct et post-production pour un rendu cohérent, de bout en bout.',
        specs: [
          { label: 'Coordination', value: 'Photo · Direct · Post-production' },
          { label: 'Suivi', value: 'Un référent projet dédié' },
        ],
      },
      {
        id: 'projets-table',
        label: 'Le brief, point de départ',
        category: 'Atalaya · Conception',
        x: 0.5,
        y: 0.68,
        depth: 0.86,
        summary:
          'Tout commence par un temps d\'échange pour cadrer vos objectifs, votre audience et le format le plus juste avant de lancer la production.',
        specs: [
          { label: 'Méthode', value: 'Cadrage, scénario, planning' },
          { label: 'Livrables', value: 'Formats broadcast, web et réseaux' },
        ],
      },
    ],
  },
  {
    order: 5,
    id: 'studio',
    hash: '#studio',
    name: 'Studio photo',
    shortName: 'Studio photo',
    expectedFilename: 'studio_photo.jpeg',
    previewImage: '/src/assets/images/atalaya-img/studio_photo.jpeg',
    imageAlt:
      'Studio photo professionnel Atalaya Pictures Live équipé d\'un cyclorama, d\'un gril d\'éclairage suspendu, de boîtes à lumière et d\'une station de prise de vue connectée',
    headline: 'La lumière au service de votre image',
    description:
      'Notre plateau photo réunit cyclorama, gril d\'éclairage modulable et capture connectée pour produire portraits, packshots et contenus de marque dans des conditions entièrement maîtrisées.',
    highlights: [
      'Cyclorama et fonds modulables pour tous vos décors',
      'Éclairage studio continu et flash piloté sur gril',
      'Contrôle d\'image en temps réel, du shooting à la retouche',
    ],
    depthProfile: {
      vanishingPoint: [0.5, 0.52],
      corridorStrength: 0.84,
      parallaxStrength: 0.032,
      zoomIntensity: 0.18,
    },
    hotspots: [
      {
        id: 'studio-cyclo',
        label: 'Cyclorama & fonds modulables',
        category: 'Plateau · Décors',
        x: 0.5,
        y: 0.44,
        depth: 0.36,
        summary:
          'Un cyclorama continu et des fonds interchangeables pour enchaîner portraits, produits et mises en scène sans rupture visuelle.',
        specs: [
          { label: 'Fonds', value: 'Cyclorama et teintes multiples' },
          { label: 'Usages', value: 'Portrait, packshot, mode' },
        ],
      },
      {
        id: 'studio-lumiere',
        label: 'Éclairages studio & gril suspendu',
        category: 'Lumière · Façonnage',
        x: 0.22,
        y: 0.46,
        depth: 0.78,
        summary:
          'Un parc d\'éclairage continu et flash avec modeleurs (boîtes à lumière, octaboxes, bols) piloté depuis un gril suspendu.',
        specs: [
          { label: 'Sources', value: 'Flash & LED continues' },
          { label: 'Modeleurs', value: 'Softbox, octabox, bol, drapeaux' },
        ],
      },
      {
        id: 'studio-capture',
        label: 'Poste de prise de vue & capture connectée',
        category: 'Caméra · Flux Tether',
        x: 0.64,
        y: 0.66,
        depth: 0.86,
        summary:
          'Une station de capture en tether pour vérifier netteté et colorimétrie en direct, et valider avec le client pendant le shooting.',
        specs: [
          { label: 'Monitoring', value: 'Écran calibré et retour client' },
          { label: 'Flux', value: 'Capture connectée en temps réel' },
        ],
      },
    ],
  },
  {
    order: 6,
    id: 'regie',
    hash: '#regie',
    name: 'Régie live',
    shortName: 'Régie live',
    expectedFilename: 'regie.jpeg',
    previewImage: '/src/assets/images/atalaya-img/regie.jpeg',
    imageAlt:
      'Régie live du studio Atalaya Pictures Live équipée de consoles de réalisation vidéo, station de mixage audio et murs de monitoring multi-vues',
    headline: 'Le direct, sans compromis',
    description:
      'Réalisation multicaméra, habillage graphique, mixage audio et diffusion multi-plateformes : notre régie pilote vos directs et captations avec fiabilité, réactivité et une exigence de chaque instant.',
    highlights: [
      'Réalisation multicaméra et habillage en temps réel',
      'Diffusion streaming et broadcast avec redondance',
      'Enregistrement ISO pour un post-montage flexible',
    ],
    depthProfile: {
      vanishingPoint: [0.5, 0.48],
      corridorStrength: 0.9,
      parallaxStrength: 0.034,
      zoomIntensity: 0.2,
    },
    hotspots: [
      {
        id: 'regie-console',
        label: 'Console de réalisation vidéo',
        category: 'Vidéo · Commutation live',
        x: 0.71,
        y: 0.72,
        depth: 0.88,
        summary:
          'Un mélangeur multicaméra pour commuter, composer et habiller votre direct avec précision, image après image.',
        specs: [
          { label: 'Mélangeur', value: 'Commutation multicaméra' },
          { label: 'Enregistrement', value: 'ISO & programme (PGM)' },
        ],
      },
      {
        id: 'regie-mur',
        label: 'Mur de monitoring multi-vues',
        category: 'Contrôle · Retours caméras',
        x: 0.85,
        y: 0.36,
        depth: 0.72,
        summary:
          'Un contrôle permanent des caméras, des sources graphiques et de la qualité du signal pour garder la maîtrise du direct.',
        specs: [
          { label: 'Écrans', value: 'Mur multi-vues' },
          { label: 'Mesure signal', value: 'Colorimétrie & waveform' },
        ],
      },
      {
        id: 'regie-audio',
        label: 'Console audio & intercom',
        category: 'Son · Mixage & ordres',
        x: 0.23,
        y: 0.58,
        depth: 0.82,
        summary:
          'Mixage broadcast, traitement de la voix en direct et réseau d\'ordres vers le plateau pour un son net et des équipes synchronisées.',
        specs: [
          { label: 'Console son', value: 'Mixage audio broadcast' },
          { label: 'Intercom', value: 'Ordres et retours plateau' },
        ],
      },
      {
        id: 'regie-diffusion',
        label: 'Postes habillage & diffusion',
        category: 'Streaming · Habillage',
        x: 0.49,
        y: 0.44,
        depth: 0.42,
        summary:
          'Habillage temps réel, duplex distants et encodage multi-plateformes pour toucher toutes vos audiences, où qu\'elles soient.',
        specs: [
          { label: 'Encodage', value: 'SRT / RTMP multi-plateformes' },
          { label: 'Habillage', value: 'Graphiques temps réel' },
        ],
      },
    ],
  },
  {
    order: 7,
    id: 'montage',
    hash: '#montage',
    name: 'Salle de montage',
    shortName: 'Montage',
    expectedFilename: 'salle_montage.jpeg',
    previewImage: '/src/assets/images/atalaya-img/salle_montage.jpeg',
    imageAlt:
      'Salle de montage et d\'étalonnage Atalaya Pictures Live avec traitement acoustique, surface de contrôle, moniteurs calibrés et écran client',
    headline: 'Donner son rythme et sa couleur au récit',
    description:
      'Montage, étalonnage, habillage motion et mixage audio : notre salle de post-production transforme vos rushes en films prêts à diffuser, dans un environnement acoustique maîtrisé.',
    highlights: [
      'Montage et étalonnage sur stations calibrées',
      'Habillage graphique et finitions audio',
      'Livraison optimisée pour le broadcast et le web',
    ],
    depthProfile: {
      vanishingPoint: [0.5, 0.54],
      corridorStrength: 0.84,
      parallaxStrength: 0.03,
      zoomIntensity: 0.17,
    },
    hotspots: [
      {
        id: 'montage-surface',
        label: 'Surface de contrôle & étalonnage',
        category: 'Post-production · Colorimétrie',
        x: 0.5,
        y: 0.64,
        depth: 0.86,
        summary:
          'Un poste dédié au montage et à l\'étalonnage pour des livrables broadcast, institutionnels et digitaux parfaitement finalisés.',
        specs: [
          { label: 'Station', value: 'Montage & colorimétrie' },
          { label: 'Stockage', value: 'Travail collaboratif haut débit' },
        ],
      },
      {
        id: 'montage-ecran',
        label: 'Moniteur de référence & retour client',
        category: 'Image · Calibration',
        x: 0.5,
        y: 0.36,
        depth: 0.45,
        summary:
          'Une chaîne d\'affichage calibrée pour une fidélité colorimétrique irréprochable et une validation client en toute confiance.',
        specs: [
          { label: 'Calibration', value: 'Rec.709 / HDR' },
          { label: 'Écran client', value: 'Affichage de référence' },
        ],
      },
      {
        id: 'montage-audio',
        label: 'Écoute de monitoring studio',
        category: 'Son · Acoustique',
        x: 0.27,
        y: 0.44,
        depth: 0.68,
        summary:
          'Monitoring de proximité et traitement acoustique pour un contrôle sonore précis et une écoute confortable, jusqu\'au mixage final.',
        specs: [
          { label: 'Monitoring', value: 'Écoute de proximité' },
          { label: 'Normes', value: 'Conformité loudness broadcast & web' },
        ],
      },
    ],
  },
  {
    order: 8,
    id: 'galerie',
    hash: '#galerie',
    name: 'Galerie',
    shortName: 'Galerie',
    expectedFilename: 'salle_galerie.jpeg',
    previewImage: '/src/assets/images/atalaya-img/salle_galerie.jpeg',
    imageAlt:
      'Galerie du studio Atalaya Pictures Live : murs sombres éclairés par spots directionnels mettant en valeur des tirages photographiques grand format',
    headline: 'Parcourez la galerie, œuvre après œuvre',
    description:
      'Cliquez sur un tableau pour l\'agrandir, puis naviguez d\'une œuvre à l\'autre. Un aperçu de l\'univers et des productions signées Atalaya Pictures Live.',
    highlights: [
      'Cliquez sur un cadre pour agrandir l\'image',
      'Naviguez dans la visionneuse : flèches, vignettes ou clavier',
    ],
    depthProfile: {
      vanishingPoint: [0.5, 0.5],
      corridorStrength: 0.94,
      parallaxStrength: 0.034,
      zoomIntensity: 0.22,
    },
    hotspots: [],
  },
  {
    order: 9,
    id: 'showroom',
    hash: '#showroom',
    name: 'Showroom & Contact',
    shortName: 'Showroom',
    expectedFilename: 'showroom.jpeg',
    previewImage: '/src/assets/images/atalaya-img/showroom.jpeg',
    imageAlt:
      'Showroom du studio Atalaya Pictures Live : espace de réception et de démonstration avec mur LED incurvé, pupitre de présentation et salons clients',
    headline: '[Titre du showroom & prise de contact à compléter]',
    description:
      '[Présentation du showroom événementiel : lancements produits, démonstrations techniques, conférences privées et accueil sur mesure. Contactez l\'équipe pour organiser une visite ou obtenir un devis.]',
    highlights: [
      '[Capacité d\'accueil conférences, cocktails et démonstrations à compléter]',
      '[Contact : adresse, téléphone et email officiel à compléter dans la fiche contact]',
    ],
    depthProfile: {
      vanishingPoint: [0.5, 0.5],
      corridorStrength: 0.9,
      parallaxStrength: 0.032,
      zoomIntensity: 0.19,
    },
    hotspots: [
      {
        id: 'showroom-ecran',
        label: 'Mur LED incurvé & scénographie',
        category: 'Showroom · Diffusion',
        x: 0.5,
        y: 0.45,
        depth: 0.34,
        summary:
          '[Mur d’affichage grand format pour habiller vos présentations, diffuser un direct depuis la régie ou mettre en scène une identité visuelle à compléter.]',
        specs: [
          { label: 'Surface d’affichage', value: '[Dimensions et pitch LED / projection à compléter]' },
          { label: 'Liaison régie', value: '[Interconnexion directe avec la régie live à compléter]' },
        ],
      },
      {
        id: 'showroom-pupitre',
        label: 'Pupitre & système de présentation',
        category: 'Conférence · Audio/Vidéo',
        x: 0.24,
        y: 0.56,
        depth: 0.74,
        summary:
          '[Espace intervenant équipé pour les prises de parole, démonstrations produit et keynotes hybrides à compléter.]',
        specs: [
          { label: 'Sonorisation', value: '[Micros HF et diffusion salle à compléter]' },
          { label: 'Captation', value: '[Possibilité de retransmission live à compléter]' },
        ],
      },
      {
        id: 'showroom-salon',
        label: 'Salons de réception & échange clients',
        category: 'Hospitalité · Privatisation',
        x: 0.85,
        y: 0.7,
        depth: 0.84,
        summary:
          '[Espaces lounge dédiés aux échanges commerciaux, aux rendez-vous presse et aux temps conviviaux autour de vos productions à compléter.]',
        specs: [
          { label: 'Configuration', value: '[Modularité assise / cocktail à compléter]' },
          { label: 'Traiteur & services', value: '[Options d’accueil sur mesure à compléter]' },
        ],
      },
    ],
    hasContactCta: true,
  },
];

export interface GalleryWork {
  id: string;
  title: string;
  category: string;
  image: string;
  caption: string;
}

/**
 * Clickable wall frames mapped to the normalized (0..1) rectangle of each
 * painting on the gallery image. `x`/`y` is the centre, `w`/`h` the size.
 */
export interface GalleryFrame {
  id: string;
  workIndex: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Gallery works shown in the lightbox.
 * Placeholder visuals use the studio photographs — replace `image` paths with
 * real portfolio/production files when available.
 */
export const GALLERY_WORKS: GalleryWork[] = [
  {
    id: 'signaletique',
    title: 'Signalétique & accueil',
    category: 'Identité · Architecture',
    image: '/src/assets/images/atalaya-img/exterieur.jpeg',
    caption: 'Une entrée identifiable et une signalétique cohérente, pensées pour orienter les invités dès leur arrivée.',
  },
  {
    id: 'hall',
    title: 'Dispositif d\'accueil',
    category: 'Expérience client',
    image: '/src/assets/images/atalaya-img/hall.jpeg',
    caption: 'Un espace de réception à l\'image de vos projets, où se croisent équipes, clients et invités.',
  },
  {
    id: 'bureau',
    title: 'Espace direction',
    category: 'Architecture intérieure',
    image: '/src/assets/images/atalaya-img/bureau.jpeg',
    caption: 'Un lieu de travail et de réception qui prolonge l\'identité du studio, du premier échange à la signature.',
  },
  {
    id: 'projets',
    title: 'Salle de conception',
    category: 'Production · Préparation',
    image: '/src/assets/images/atalaya-img/projets.jpeg',
    caption: 'Le point de départ de chaque production : briefs, conducteurs et revues de projet autour d\'une même table.',
  },
  {
    id: 'studio',
    title: 'Portrait studio',
    category: 'Photo · Produit',
    image: '/src/assets/images/atalaya-img/studio_photo.jpeg',
    caption: 'Cyclorama, éclairage modulable et capture connectée pour des images entièrement maîtrisées.',
  },
  {
    id: 'regie',
    title: 'Captation multicaméra',
    category: 'Live · Réalisation',
    image: '/src/assets/images/atalaya-img/regie.jpeg',
    caption: 'Le cœur du direct : commutation, monitoring et diffusion en temps réel, sans place pour l\'improvisation.',
  },
  {
    id: 'montage',
    title: 'Post-production',
    category: 'Montage · Étalonnage',
    image: '/src/assets/images/atalaya-img/salle_montage.jpeg',
    caption: 'Un environnement acoustique maîtrisé pour finaliser chaque récit, image et son.',
  },
  {
    id: 'showroom',
    title: 'Showroom de marque',
    category: 'Événementiel · Marque',
    image: '/src/assets/images/atalaya-img/showroom.jpeg',
    caption: 'Un écrin modulable pour vos lancements, démonstrations et réceptions privées.',
  },
];

export const GALLERY_FRAME_HOTSPOTS: GalleryFrame[] = [
  { id: 'frame-left', workIndex: 0, x: 0.091, y: 0.565, w: 0.128, h: 0.170 },
  { id: 'frame-mid-left', workIndex: 1, x: 0.455, y: 0.547, w: 0.040, h: 0.085 },
  { id: 'frame-panel-1', workIndex: 2, x: 0.5385, y: 0.565, w: 0.033, h: 0.160 },
  { id: 'frame-panel-2', workIndex: 3, x: 0.582, y: 0.565, w: 0.028, h: 0.160 },
  { id: 'frame-back-1', workIndex: 4, x: 0.6175, y: 0.5475, w: 0.029, h: 0.075 },
  { id: 'frame-back-2', workIndex: 5, x: 0.699, y: 0.5525, w: 0.032, h: 0.075 },
  { id: 'frame-back-right', workIndex: 6, x: 0.7985, y: 0.555, w: 0.033, h: 0.080 },
  { id: 'frame-right', workIndex: 7, x: 0.9485, y: 0.560, w: 0.053, h: 0.220 },
];

export const STUDIO_MEDIA_DEFAULTS = {
  logoPath: '/src/assets/images/atalaya-img/ATALAYA LOGO_white.png',
  videoPath: '/media/atalaya_visite_1080p.mp4',
  videoDurationLabel: '38 s',
};

export const QUOTE_SPACE_OPTIONS = [
  'Régie live',
  'Studio photo',
  'Salle de montage',
  'Salle des projets',
  'Galerie',
  'Showroom',
  'Privatisation complète',
] as const;
