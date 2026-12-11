# Atalaya Pictures Live — Visite 3D interactive

Visite immersive du studio audiovisuel **Atalaya Pictures Live** : 9 espaces (extérieur, hall, à propos, services, studio photo, régie live, montage, galerie, showroom) parcourus au scroll, avec points d'intérêt cliquables et galerie interactive.

## Stack

- **React 19** + **TypeScript** + **Vite 8**
- **Three.js** pour le rendu 2.5D (profondeur, parallaxe, zoom)
- **Tailwind CSS 4** via `@tailwindcss/vite`
- **Lenis / GSAP** pour le pilotage du scroll

## Développement local

```bash
npm install
npm run dev        # http://localhost:3000
```

Autres commandes :

```bash
npm run build      # build de production dans dist/
npm run preview    # prévisualisation du build
npm run lint       # vérification TypeScript
```

## Déploiement sur Vercel

Le projet est prêt à être déployé : `vercel.json` fixe le framework, la commande d'installation, la commande de build et le dossier de sortie. Aucune variable d'environnement n'est requise.

### Option 1 — Import du dépôt GitHub (recommandé)

1. Ouvrir [vercel.com/new](https://vercel.com/new).
2. Importer le dépôt `clyde237/atalaya`.
3. Vérifier la configuration détectée :
   - Framework preset : **Vite**
   - Build command : `npm run build`
   - Output directory : `dist`
   - Install command : `npm install`
4. Cliquer sur **Deploy**. Chaque push sur `main` redéploiera automatiquement le site.

### Option 2 — CLI Vercel

```bash
npm i -g vercel
vercel          # première fois : lie le dossier au projet
vercel --prod   # déploiement de production
```

## Structure

```
src/
  assets/images/         visuels des espaces (servis via /src/assets/...)
  components/            UI (overlay, galerie, modales, navigation)
  data/tourData.ts       contenu de la visite (textes, hotspots, œuvres)
  engine/                scène Three.js et carte de profondeur
  hooks/                 navigation, scroll, clavier
```

> Les images sont référencées par des chemins absolus `/src/assets/...`. Le build Vite les copie dans `dist/src/assets` (plugin `copy-unbundled-src-assets` dans `vite.config.ts`) afin qu'elles restent accessibles en production.

## Contenu

Tous les textes, points d'intérêt et œuvres de la galerie sont centralisés dans `src/data/tourData.ts`.
