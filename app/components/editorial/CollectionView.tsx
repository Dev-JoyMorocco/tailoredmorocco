import {Link} from 'react-router';
import {Image, Pagination} from '@shopify/hydrogen';
import type {JourneyCardFragment} from 'storefrontapi.generated';
import {IMAGES, ROUTES} from '~/lib/site';

export const JOURNEY_CARD_FRAGMENT = `#graphql
  fragment JourneyCard on Product {
    id
    handle
    title
    description
    productType
    featuredImage {
      id
      url
      altText
      width
      height
    }
    images(first: 2) {
      nodes {
        id
        url
        altText
        width
        height
      }
    }
  }
` as const;

type Connection = {
  nodes: JourneyCardFragment[];
  pageInfo: {
    hasPreviousPage: boolean;
    hasNextPage: boolean;
    startCursor?: string | null;
    endCursor?: string | null;
  };
};

/**
 * Collection page (Stitch "MOUKALA | Curated Experiences").
 *
 * - Hero: the collection's image, title and description.
 * - "Journeys by Theme": the products, in one column per product type (the
 *   screen's three themes), or a three-column grid when there is one type.
 * - "Signature Highlight": the first product.
 * - "Moments in Time": photos of the collection's products.
 */
export function CollectionView({
  title,
  description,
  image,
  products,
}: {
  title: string;
  description?: string | null;
  image?: {url: string; altText?: string | null} | null;
  products: Connection;
}) {
  const nodes = products.nodes;
  const featured = nodes[0];
  const moments = nodes
    .flatMap((p) => p.images.nodes)
    .slice(0, 4);

  return (
    <>
      <header className="relative flex h-[80vh] min-h-[520px] w-full items-center justify-center overflow-hidden">
        <img
          src={image?.url ?? IMAGES.collectionHero}
          alt={image?.altText ?? ''}
          className="hero-zoom absolute inset-0 h-full w-full object-cover grayscale-[10%]"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="hero-stagger relative z-10 px-6 pt-header text-center text-white">
          <h1 className="mb-6 font-headline text-5xl leading-[1.1] tracking-[-0.02em] md:text-display-xl">
            {title}
          </h1>
          {description && (
            <p className="mx-auto max-w-2xl font-body text-body-lg italic opacity-90">
              {description}
            </p>
          )}
        </div>
      </header>

      <div className="mt-stack-lg">
        <section className="container-page mb-stack-lg">
          <div className="mb-16 border-b border-outline-variant pb-8" data-reveal>
            <h2 className="mb-4 text-center font-headline text-headline-lg">
              Journeys by Theme
            </h2>
            <p className="mx-auto max-w-3xl text-center font-body text-body-md text-on-surface-variant">
              Discover our collection of specialized experiences, each crafted
              to highlight a unique facet of Moroccan culture, landscape, and
              tradition.
            </p>
          </div>
          <Pagination connection={products}>
            {({nodes, isLoading, NextLink, PreviousLink}) => (
              <>
                <div className="mb-12 text-center">
                  <PreviousLink className="link-underline">
                    {isLoading ? 'Loading…' : 'Load previous'}
                  </PreviousLink>
                </div>
                {nodes.length ? (
                  <Themes products={nodes} />
                ) : (
                  <p className="text-center font-body text-body-lg text-on-surface-variant italic">
                    New journeys are being curated for this collection.
                  </p>
                )}
                <div className="mt-16 text-center">
                  <NextLink className="link-underline">
                    {isLoading ? 'Loading…' : 'Load more journeys'}
                  </NextLink>
                </div>
              </>
            )}
          </Pagination>
        </section>

        {featured && (
          <section className="mb-stack-lg bg-surface-container-low py-24 md:py-32">
            <div className="container-page">
              <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 md:grid-cols-2 md:gap-24">
                <div className="order-2 md:order-1" data-reveal>
                  <span className="mb-6 block font-label text-xs font-bold tracking-[0.15em] text-secondary uppercase">
                    Signature Highlight
                  </span>
                  <h2 className="mb-8 font-headline text-4xl leading-tight md:text-[48px]">
                    {featured.title}
                  </h2>
                  <div className="mb-8 h-px w-16 bg-secondary" />
                  {featured.description && (
                    <p className="mb-12 line-clamp-[8] font-body text-lg leading-relaxed text-on-surface">
                      {featured.description}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-4">
                    <Link
                      to={`/products/${featured.handle}`}
                      prefetch="intent"
                      className="btn btn-primary text-[11px] tracking-[0.15em]"
                    >
                      Request Details
                    </Link>
                    <Link
                      to={`/products/${featured.handle}#gallery`}
                      className="btn btn-outline text-[11px] tracking-[0.15em]"
                    >
                      View Gallery
                    </Link>
                  </div>
                </div>
                <div
                  className="order-1 aspect-[3/4] overflow-hidden bg-surface md:order-2"
                  data-reveal="image"
                >
                  {featured.featuredImage && (
                    <Image
                      data={featured.featuredImage}
                      sizes="(min-width: 768px) 40vw, 100vw"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {moments.length >= 4 && (
          <section className="container-page mb-32">
            <div className="mb-12 flex items-end justify-between gap-6 border-b border-outline-variant pb-6">
              <h2 className="font-headline text-headline-md md:text-headline-lg">
                Moments in Time
              </h2>
              <Link
                to={ROUTES.allJourneys}
                className="shrink-0 font-label text-xs font-bold tracking-[0.15em] text-secondary uppercase transition-opacity hover:opacity-80"
              >
                Explore All Moments
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {moments.map((img) => (
                <div
                  key={img.id}
                  className="group aspect-square overflow-hidden bg-surface-container-low"
                  data-reveal="image"
                >
                  <Image
                    data={img}
                    sizes="(min-width: 768px) 25vw, 50vw"
                    className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mx-auto max-w-screen-xl px-6 pb-32 md:px-12">
          <div
            className="flex flex-col items-center gap-10 border border-outline-variant bg-white p-10 md:flex-row md:gap-16 md:p-24"
            data-reveal
          >
            <div className="flex-1">
              <h2 className="mb-6 font-headline text-[32px] md:text-[40px]">
                Curate Your Reveal
              </h2>
              <p className="max-w-2xl font-body text-lg text-on-surface-variant">
                Our curators are ready to design a bespoke journey that aligns
                with your personal curiosity. Let us craft your private Moroccan
                revelation.
              </p>
            </div>
            <Link
              to={ROUTES.planTrip}
              className="btn btn-primary flex-none px-10 py-5 text-[11px] tracking-[0.15em]"
            >
              Speak With a Curator
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}

/** One column per product type, as the screen's three themes. */
function Themes({products}: {products: JourneyCardFragment[]}) {
  const groups = new Map<string, JourneyCardFragment[]>();
  for (const p of products) {
    const key = p.productType.trim();
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  const themed = groups.size > 1 && groups.size <= 3 && !groups.has('');

  if (!themed) {
    return (
      <ul className="grid grid-cols-1 gap-x-16 gap-y-12 md:grid-cols-3">
        {products.map((p, i) => (
          <JourneyItem key={p.id} product={p} eager={i < 3} />
        ))}
      </ul>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-16 md:grid-cols-3">
      {[...groups].map(([theme, items]) => (
        <div key={theme} className="flex flex-col gap-6">
          <h3 className="mb-4 inline-block self-start border-b border-secondary pb-2 font-headline text-headline-md">
            {theme}
          </h3>
          <ul className="flex flex-col gap-12">
            {items.map((p, i) => (
              <JourneyItem key={p.id} product={p} eager={i === 0} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function JourneyItem({
  product,
  eager = false,
}: {
  product: JourneyCardFragment;
  eager?: boolean;
}) {
  return (
    <li data-reveal>
      <Link to={`/products/${product.handle}`} prefetch="intent" className="group block">
        <div className="relative mb-6 aspect-[4/3] overflow-hidden bg-surface-container-low">
          {product.featuredImage && (
            <Image
              data={product.featuredImage}
              loading={eager ? 'eager' : 'lazy'}
              sizes="(min-width: 768px) 30vw, 100vw"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-black/10 transition-colors duration-500 group-hover:bg-black/0" />
        </div>
        <h4 className="mb-3 font-headline text-2xl transition-colors group-hover:text-secondary">
          {product.title}
        </h4>
        {product.description && (
          <p className="line-clamp-3 font-body text-body-md text-on-surface-variant">
            {product.description}
          </p>
        )}
      </Link>
    </li>
  );
}
