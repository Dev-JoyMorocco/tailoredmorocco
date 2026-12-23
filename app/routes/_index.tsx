import {Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import type {Route} from './+types/_index';
import type {HomeCollectionFragment} from 'storefrontapi.generated';
import {Icon, type IconName} from '~/components/editorial/Icon';
import {
  BRAND_NAME,
  COLLECTIONS,
  IMAGES,
  ROUTES,
  collectionUrl,
} from '~/lib/site';

export const meta: Route.MetaFunction = () => [
  {title: `${BRAND_NAME} | Private Morocco Journeys`},
  {
    name: 'description',
    content:
      'Private, bespoke journeys crafted with local expertise and refined comfort.',
  },
];

/**
 * Homepage (Stitch "MOUKALA | Private Morocco Journeys").
 * "Curated Journeys" shows the design's three journey cards. Each uses its own
 * Shopify collection when that exists; otherwise the card keeps the design
 * title, copy and photo and links to the closest existing collection
 * (journeys, desert, coast).
 * The screen's guest testimonial is left out (sample review).
 */
export async function loader({context}: Route.LoaderArgs) {
  const {storefront} = context;
  const data = await storefront.query(HOME_QUERY, {
    variables: {
      imperial: COLLECTIONS.imperialCities,
      sahara: COLLECTIONS.saharaEscape,
      atlantic: COLLECTIONS.atlanticCoast,
    },
    cache: storefront.CacheLong(),
  });
  const journeys: JourneyCard[] = JOURNEY_CARDS.map((card) => {
    const own = data[card.key];
    if (own) {
      return {
        id: own.id,
        handle: own.handle,
        title: own.title,
        description: own.description || card.description,
        image: own.image ?? null,
        fallbackImage: card.image,
      };
    }
    return {
      id: card.key,
      handle: card.linkTo,
      title: card.title,
      description: card.description,
      image: null,
      fallbackImage: card.image,
    };
  });
  return {journeys};
}

type JourneyCard = {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: HomeCollectionFragment['image'];
  fallbackImage: string;
};

/** The design's journey cards: exact Stitch title, copy and photo. */
const JOURNEY_CARDS = [
  {
    key: 'imperial',
    title: 'Imperial Cities',
    linkTo: COLLECTIONS.journeys,
    image: IMAGES.journeyImperial,
    description:
      "A journey through Morocco's storied history, exploring the cultural depth of Fez, Marrakech, and beyond.",
  },
  {
    key: 'sahara',
    title: 'Sahara Escape',
    linkTo: COLLECTIONS.desert,
    image: IMAGES.journeySahara,
    description:
      'Infinite horizons and starlit nights. Find profound silence in the heart of the golden Erg Chebbi dunes.',
  },
  {
    key: 'atlantic',
    title: 'Atlantic Coast Journey',
    linkTo: COLLECTIONS.coast,
    image: IMAGES.journeyAtlantic,
    description:
      'Serene retreats where the desert meets the sea. Discover the bohemian charm of Essaouira and hidden coves.',
  },
] as const;

export default function Homepage({loaderData}: Route.ComponentProps) {
  return (
    <>
      <Hero />
      <Intro />
      <Journeys journeys={loaderData.journeys} />
      <Destinations />
      <Landscape
        image={IMAGES.landDesert}
        overline="The Sahara"
        title="The Silence of the Dunes"
        cta="Explore the Desert"
        to={collectionUrl(COLLECTIONS.desert)}
      />
      <Landscape
        image={IMAGES.landCoast}
        overline="The Atlantic"
        title="Whispers of the Atlantic"
        cta="Discover the Coast"
        to={collectionUrl(COLLECTIONS.coast)}
        align="right"
      />
      <Landscape
        image={IMAGES.landMountains}
        overline="The High Atlas"
        title="Echoes of the High Atlas"
        cta="See the Mountains"
        to={collectionUrl(COLLECTIONS.mountains)}
      />
      <WhyTravel />
      <Inquiry />
    </>
  );
}

function Hero() {
  return (
    <header className="relative flex h-svh min-h-[640px] w-full items-center justify-center overflow-hidden">
      <img
        src={IMAGES.homeHero}
        alt="Moroccan architecture"
        className="hero-zoom absolute inset-0 h-full w-full object-cover"
        fetchPriority="high"
      />
      <div className="absolute inset-0 z-10 bg-stone-900/20" />
      {/* Extra shade behind the text so it stays readable on light photos. */}
      <div className="absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,rgb(0_0_0/0.35),transparent_70%)]" />
      <div className="hero-stagger relative z-20 max-w-5xl px-6 pt-header text-center">
        <h1 className="mb-8 font-headline text-5xl leading-[1.1] tracking-tight text-white md:text-8xl">
          Morocco. Curated for the{' '}
          <span className="font-light italic">Discerning Traveler.</span>
        </h1>
        <p className="mx-auto mb-12 max-w-2xl font-label text-lg leading-relaxed font-light tracking-wide text-stone-100 md:text-xl">
          Private, bespoke journeys crafted with local expertise and refined
          comfort.
        </p>
        <div className="flex flex-col items-center justify-center gap-6 md:flex-row">
          <Link to={ROUTES.planTrip} className="btn btn-light px-10 py-5 text-sm tracking-widest">
            Plan Your Journey
          </Link>
          <a href="#journeys" className="btn btn-ghost-light px-10 py-5 text-sm tracking-widest">
            Explore Journeys
          </a>
        </div>
      </div>
    </header>
  );
}

function Intro() {
  return (
    <section className="bg-surface px-6 py-32 md:px-12">
      <div className="mx-auto grid max-w-screen-xl grid-cols-1 items-center gap-16 md:grid-cols-12">
        <div className="md:col-span-7" data-reveal>
          <span className="mb-6 block font-label text-sm font-semibold tracking-[0.3em] text-secondary uppercase">
            A Private Revelation
          </span>
          <h2 className="mb-10 font-headline text-4xl leading-tight md:text-6xl">
            We specialize in tailor-made explorations that transcend the
            ordinary.
          </h2>
        </div>
        <div className="md:col-span-5" data-reveal>
          <p className="border-l-2 border-secondary/20 pl-8 font-label text-lg leading-relaxed font-light text-on-surface-variant italic">
            “From the golden dunes of the Sahara to the rugged peaks of the
            Atlas, our journeys are defined by curation, local knowledge, and an
            elegant pace of travel.”
          </p>
        </div>
      </div>
    </section>
  );
}

function Journeys({journeys}: {journeys: JourneyCard[]}) {
  if (!journeys.length) return null;
  return (
    <section id="journeys" className="scroll-mt-header bg-surface-container-low py-32">
      <div className="container-page">
        <div className="mb-20" data-reveal>
          <span className="overline">The Collections</span>
          <h2 className="mt-4 font-headline text-5xl">Curated Journeys</h2>
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {journeys.map((collection) => {
            const description = collection.description;
            return (
              <Link
                key={collection.id}
                to={collectionUrl(collection.handle)}
                prefetch="intent"
                className="group flex h-full flex-col bg-surface-container-lowest p-6 transition-transform duration-500 hover:-translate-y-2"
                data-reveal
              >
                <div className="mb-8 aspect-[3/4] overflow-hidden">
                  {collection.image ? (
                    <Image
                      data={collection.image}
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="h-full w-full scale-110 object-cover grayscale transition-all duration-700 group-hover:scale-100 group-hover:grayscale-0"
                    />
                  ) : (
                    <img
                      src={collection.fallbackImage}
                      alt=""
                      loading="lazy"
                      className="h-full w-full scale-110 object-cover grayscale transition-all duration-700 group-hover:scale-100 group-hover:grayscale-0"
                    />
                  )}
                </div>
                <h3 className="mb-3 font-headline text-2xl">{collection.title}</h3>
                {description && (
                  <p className="mb-8 flex-grow font-label font-light text-on-surface-variant">
                    {description}
                  </p>
                )}
                <span className="mt-auto inline-flex items-center gap-2 font-label text-xs font-bold tracking-widest uppercase transition-colors group-hover:text-secondary">
                  Explore <Icon name="arrow_forward" className="text-sm" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Destinations() {
  const tile =
    'group relative block overflow-hidden';
  const img =
    'h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105';
  const shade =
    'absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/60 to-transparent';
  return (
    <section className="bg-background px-6 py-32 md:px-12">
      <div className="mx-auto max-w-screen-2xl">
        <div className="mb-20 text-center" data-reveal>
          <span className="overline">The Geography of Wonder</span>
          <h2 className="mt-4 font-headline text-5xl">Destinations</h2>
        </div>
        <div className="grid h-[1200px] grid-cols-1 gap-4 md:h-[900px] md:grid-cols-4 md:grid-rows-2">
          <Link
            to={collectionUrl(COLLECTIONS.marrakech)}
            className={`${tile} md:col-span-2 md:row-span-2`}
            data-reveal="image"
          >
            <img src={IMAGES.destMarrakech} alt="" loading="lazy" className={img} />
            <div className={`${shade} p-8 md:p-12`}>
              <h3 className="font-headline text-4xl text-white">Marrakech</h3>
              <p className="mt-2 font-label text-xs tracking-widest text-white/80 uppercase">
                The Ochre City
              </p>
            </div>
          </Link>
          <Link
            to={collectionUrl(COLLECTIONS.atlas)}
            className={`${tile} md:col-span-2`}
            data-reveal="image"
          >
            <img src={IMAGES.destAtlas} alt="" loading="lazy" className={img} />
            <div className={`${shade} p-8`}>
              <h3 className="font-headline text-3xl text-white">Atlas Mountains</h3>
            </div>
          </Link>
          <Link to={collectionUrl(COLLECTIONS.fez)} className={tile} data-reveal="image">
            <img src={IMAGES.destFez} alt="" loading="lazy" className={img} />
            <div className={`${shade} p-8`}>
              <h3 className="font-headline text-2xl text-white">Fez</h3>
            </div>
          </Link>
          <Link
            to={collectionUrl(COLLECTIONS.chefchaouen)}
            className={tile}
            data-reveal="image"
          >
            <img src={IMAGES.destChefchaouen} alt="" loading="lazy" className={img} />
            <div className={`${shade} p-8`}>
              <h3 className="font-headline text-2xl text-white">Chefchaouen</h3>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}

function Landscape({
  image,
  overline,
  title,
  cta,
  to,
  align = 'left',
}: {
  image: string;
  overline: string;
  title: string;
  cta: string;
  to: string;
  align?: 'left' | 'right';
}) {
  return (
    <section
      className={`group relative flex h-[819px] max-h-[100svh] items-center overflow-hidden ${
        align === 'right' ? 'justify-end' : ''
      }`}
    >
      <img src={image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-black/30 transition-all duration-700 group-hover:bg-black/20" />
      <div
        className={`relative z-10 max-w-4xl px-6 md:px-32 ${align === 'right' ? 'text-right' : ''}`}
        data-reveal
      >
        <span className="mb-6 block font-label text-sm tracking-[0.5em] text-white uppercase">
          {overline}
        </span>
        <h2 className="mb-10 font-headline text-6xl leading-none text-white md:text-8xl">
          {title}
        </h2>
        <Link
          to={to}
          className="inline-block border-b-2 border-white pb-2 font-label text-sm font-bold tracking-widest text-white uppercase transition-all hover:border-secondary hover:text-secondary"
        >
          {cta}
        </Link>
      </div>
    </section>
  );
}

const REASONS: Array<{icon: IconName; title: string; text: string}> = [
  {
    icon: 'lock_person',
    title: 'Private & Tailor-made',
    text: 'Journeys designed exclusively for you, reflecting your pace and interests.',
  },
  {
    icon: 'hotel',
    title: 'Handpicked Stays',
    text: 'From heritage riads to luxury desert camps, we select the finest retreats.',
  },
  {
    icon: 'verified_user',
    title: 'Local Expertise',
    text: 'Access the inaccessible with guides who carry generations of local knowledge.',
  },
  {
    icon: 'edit_calendar',
    title: 'Seamless Planning',
    text: 'From the first call to the final farewell, every detail is meticulously managed.',
  },
];

function WhyTravel() {
  return (
    <section className="bg-surface-container-high py-32">
      <div className="mx-auto max-w-screen-xl px-6 md:px-12">
        <div className="grid grid-cols-1 gap-12 text-center md:grid-cols-4 md:text-left">
          {REASONS.map((r) => (
            <div key={r.title} data-reveal>
              <Icon name={r.icon} className="mb-6 text-4xl text-secondary" />
              <h3 className="mb-4 font-headline text-xl">{r.title}</h3>
              <p className="font-label text-sm leading-relaxed font-light text-on-surface-variant">
                {r.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Inquiry() {
  return (
    <section className="bg-surface-container-lowest py-40">
      <div className="mx-auto max-w-4xl px-6 text-center" data-reveal>
        <h2 className="mb-8 font-headline text-4xl md:text-7xl">
          Begin Your Private Discovery.
        </h2>
        <p className="mx-auto mb-16 max-w-2xl font-label text-lg font-light text-on-surface-variant md:text-xl">
          Our travel designers are ready to craft your unique Moroccan
          narrative. Let us curate your next great revelation.
        </p>
        <Link
          to={ROUTES.planTrip}
          className="btn btn-primary px-16 py-6 text-sm tracking-[0.2em]"
        >
          Start Your Trip
        </Link>
      </div>
    </section>
  );
}

const HOME_QUERY = `#graphql
  fragment HomeCollection on Collection {
    id
    title
    handle
    description
    image {
      id
      url
      altText
      width
      height
    }
  }
  query HomeCollections(
    $country: CountryCode
    $language: LanguageCode
    $imperial: String!
    $sahara: String!
    $atlantic: String!
  ) @inContext(country: $country, language: $language) {
    imperial: collection(handle: $imperial) {
      ...HomeCollection
    }
    sahara: collection(handle: $sahara) {
      ...HomeCollection
    }
    atlantic: collection(handle: $atlantic) {
      ...HomeCollection
    }
  }
` as const;
