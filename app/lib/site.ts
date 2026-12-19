/**
 * Site-wide content and links. Edit here; every page reads from this file.
 *
 * Text is the exact copy of the Stitch screens ("TAILOREDMOROCCO-EN").
 * ⚠️ PLACEHOLDER: CONTACT, OFFICES, SOCIAL and every file in /public/images
 *    come from the Stitch mock-ups. Replace them before launch (DESIGN.md ›
 *    Placeholder content).
 */

export const BRAND_NAME = 'tailoredmorocco';
export const BRAND_TAGLINE = 'Private Revelations';

/** Routes used by CTAs across the site. */
export const ROUTES = {
  planTrip: '/pages/contact',
  about: '/pages/about',
  allJourneys: '/collections/all',
  cart: '/cart',
} as const;

/**
 * Collection handles the navigation needs. Create them in Shopify with these
 * handles (DESIGN.md › Collections & menus).
 */
export const COLLECTIONS = {
  journeys: 'journeys',
  destinations: 'destinations',
  experiences: 'experiences',
  desert: 'desert',
  coast: 'coast',
  mountains: 'mountains',
  imperialCities: 'imperial-cities',
  saharaEscape: 'sahara-escape',
  atlanticCoast: 'atlantic-coast',
  marrakech: 'marrakech',
  atlas: 'mountains', // homepage Atlas Mountains tile → the Mountains collection
  fez: 'fez',
  chefchaouen: 'chefchaouen',
} as const;

export const collectionUrl = (handle: string) => `/collections/${handle}`;

/**
 * Header links (homepage screen). Used when the store has no `main-menu`
 * yet; once it exists, Shopify's menu wins.
 */
export const HEADER_NAV = [
  {title: 'Journeys', url: collectionUrl(COLLECTIONS.journeys)},
  {title: 'Destinations', url: collectionUrl(COLLECTIONS.destinations)},
  {title: 'Experiences', url: collectionUrl(COLLECTIONS.experiences)},
  {title: 'Desert', url: collectionUrl(COLLECTIONS.desert)},
  {title: 'Coast', url: collectionUrl(COLLECTIONS.coast)},
  {title: 'Mountains', url: collectionUrl(COLLECTIONS.mountains)},
] as const;

export const HEADER_CTA = {label: 'Start Your Trip', url: ROUTES.planTrip};

/**
 * Footer columns (homepage screen). Used when the store has no nested
 * `footer` menu; once it exists, Shopify's menu wins.
 */
export const FOOTER_COLUMNS = [
  {
    title: 'Discover',
    items: [
      {title: 'Journeys', url: collectionUrl(COLLECTIONS.journeys)},
      {title: 'Destinations', url: collectionUrl(COLLECTIONS.destinations)},
      {title: 'Journal', url: '/blogs/journal'},
    ],
  },
  {
    title: 'Support',
    items: [
      {title: 'Contact', url: ROUTES.planTrip},
      {title: 'Privacy', url: '/policies/privacy-policy'},
      {title: 'Terms', url: '/policies/terms-of-service'},
    ],
  },
  {
    title: 'Connect',
    items: [
      {title: 'Instagram', url: ''},
      {title: 'Facebook', url: ''},
    ],
  },
] as const;

/** ⚠️ PLACEHOLDER — social profile URLs. An empty URL renders as plain text. */
export const SOCIAL = {
  instagram: '',
  facebook: '',
  vimeo: '',
  pinterest: '',
} as const;

/** ⚠️ PLACEHOLDER — Stitch contact details. */
export const CONTACT = {
  email: 'concierge@tailoredmorocco.com', // ⚠️ confirm this mailbox exists
  phoneDisplay: '+212 555 019 283',
  phoneHref: 'tel:+212555019283',
};

/** ⚠️ PLACEHOLDER — Contact screen › "Global Presence". */
export const OFFICES = [
  {
    label: 'Marrakech Flagship',
    lines: ['12 Derb El Ferraine', 'Medina, Marrakech 40000', 'Morocco'],
    phone: '+212 524 44 88 00',
  },
  {
    label: 'London Bureau',
    lines: ['Mayfair Studios, 44 Curzon St', 'London W1J 7GB', 'United Kingdom'],
    phone: '+44 20 7946 0999',
  },
] as const;

/**
 * Matches Shopify › Settings › Taxes ("include sales tax in product price").
 */
export const TAXES_INCLUDED = true;

/** ⚠️ PLACEHOLDER — Stitch photos (512 px). Swap for final photography. */
export const IMAGES = {
  homeHero: '/images/home-hero.jpg',
  journeyImperial: '/images/journey-imperial.jpg',
  journeySahara: '/images/journey-sahara.jpg',
  journeyAtlantic: '/images/journey-atlantic.jpg',
  destMarrakech: '/images/dest-marrakech.jpg',
  destAtlas: '/images/dest-atlas.jpg',
  destFez: '/images/dest-fez.jpg',
  destChefchaouen: '/images/dest-chefchaouen.jpg',
  landDesert: '/images/land-desert.jpg',
  landCoast: '/images/land-coast.jpg',
  landMountains: '/images/land-mountains.jpg',
  tourHero: '/images/tour-hero.jpg',
  routeMap: '/images/route-map.jpg',
  collectionHero: '/images/collection-hero.jpg',
  aboutHero: '/images/about-hero.jpg',
  aboutHeritage: '/images/about-heritage.jpg',
  aboutImpact: '/images/about-impact.jpg',
  teamOmar: '/images/team-omar.jpg',
  teamLaila: '/images/team-laila.jpg',
  teamKarim: '/images/team-karim.jpg',
  contactCourtyard: '/images/contact-courtyard.jpg',
} as const;
