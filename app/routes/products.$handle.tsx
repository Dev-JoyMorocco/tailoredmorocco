import {Suspense} from 'react';
import {Await, Link} from 'react-router';
import type {Route} from './+types/products.$handle';
import {
  getSelectedProductOptions,
  Analytics,
  useOptimisticVariant,
  getProductOptions,
  getAdjacentAndFirstAvailableVariants,
  useSelectedOptionInUrlParam,
  Image,
  RichText,
} from '@shopify/hydrogen';
import type {JourneyCardFragment} from 'storefrontapi.generated';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {BRAND_NAME, IMAGES, ROUTES} from '~/lib/site';
import {
  dayNumber,
  journeyFacts,
  htmlOutsideLists,
  parseHtmlList,
  parseItinerary,
  type JourneyDay,
} from '~/lib/tours';
import {Icon, type IconName} from '~/components/editorial/Icon';
import {SectionNav} from '~/components/editorial/SectionNav';
import {
  ATTR_GUEST,
  ATTR_MONTH,
  BookingCard,
  type EditLine,
} from '~/components/editorial/BookingCard';
import {JOURNEY_CARD_FRAGMENT} from '~/components/editorial/CollectionView';

export const meta: Route.MetaFunction = ({data}) => [
  {title: `${BRAND_NAME} | ${data?.product.seo.title ?? data?.product.title ?? ''}`},
  {
    name: 'description',
    content: data?.product.seo.description ?? data?.product.description ?? '',
  },
  {rel: 'canonical', href: `/products/${data?.product.handle}`},
];

export async function loader({context, params, request}: Route.LoaderArgs) {
  const {handle} = params;
  const {storefront, cart} = context;
  if (!handle) throw new Error('Expected product handle to be defined');

  const editId = new URL(request.url).searchParams.get('edit');

  const [{product}, currentCart] = await Promise.all([
    storefront.query(PRODUCT_QUERY, {
      variables: {handle, selectedOptions: getSelectedProductOptions(request)},
    }),
    editId ? cart.get() : Promise.resolve(null),
  ]);

  if (!product?.id) throw new Response(null, {status: 404});

  redirectIfHandleIsLocalized(request, {handle, data: product});

  // "Edit" from the cart: prefill the form from that line. Ignored when the
  // line is gone or belongs to another product.
  const line = currentCart?.lines.nodes.find(
    (l) => l.id === editId && l.merchandise.product.handle === product.handle,
  );
  const attr = (key: string) =>
    line?.attributes.find((a) => a.key === key)?.value ?? '';
  const editLine: EditLine | null = line
    ? {id: line.id, guestName: attr(ATTR_GUEST), month: attr(ATTR_MONTH)}
    : null;

  // Below the fold: not awaited.
  const recommended = storefront
    .query(RECOMMENDED_QUERY, {variables: {productId: product.id}})
    .then((r) => r.productRecommendations ?? [])
    .catch(() => [] as JourneyCardFragment[]);

  return {product, editLine, recommended};
}

const FEATURES: Array<{icon: IconName; title: string; text: string}> = [
  {
    icon: 'explore',
    title: 'Private Revelations',
    text: 'Tailored itineraries that bypass the traditional tourist path, focusing on authentic nomadic encounters and hidden desert oases.',
  },
  {
    icon: 'night_shelter',
    title: 'Sanctuary Stays',
    text: 'Nights spent in handpicked luxury camps and heritage Riads, balancing traditional Moroccan craftsmanship with modern comfort.',
  },
  {
    icon: 'workspace_premium',
    title: 'Expert Guardians',
    text: 'Our local guides are storytellers and desert masters, providing deep cultural context and ensuring every detail is flawlessly executed.',
  },
  {
    icon: 'restaurant_menu',
    title: 'Culinary Excellence',
    text: 'Savor exquisite Moroccan-Andalusian fusion cuisine, whether dining in a 5-star riad or enjoying a candlelit feast under the Saharan stars.',
  },
];

export default function Product({loaderData}: Route.ComponentProps) {
  const {product, editLine, recommended} = loaderData;

  const selectedVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );
  useSelectedOptionInUrlParam(selectedVariant.selectedOptions);
  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  const gallery = product.images.nodes;
  const heroImage =
    selectedVariant?.image?.url ?? gallery[0]?.url ?? IMAGES.tourHero;
  const facts = journeyFacts(product);
  const highlights = parseHtmlList(product.highlights?.value);
  const itinerary = parseItinerary(product.itinerary?.value);
  const included = parseHtmlList(product.included?.value);
  const notIncluded = parseHtmlList(product.notIncluded?.value);
  const includedNote = htmlOutsideLists(product.included?.value);
  const notIncludedNote = htmlOutsideLists(product.notIncluded?.value);
  const faqProfile = product.faqs?.reference;
  const faqs =
    faqProfile?.display?.value === 'false'
      ? []
      : (faqProfile?.list?.references?.nodes ?? []).flatMap((faq) =>
          faq.__typename === 'Metaobject' &&
          faq.question?.value &&
          faq.answer?.value
            ? [{id: faq.id, q: faq.question.value, a: faq.answer.value}]
            : [],
        );

  const sections = [
    {id: 'about', label: 'About This Journey', show: true},
    {id: 'journey', label: 'The Journey', show: itinerary.length > 0},
    {
      id: 'included',
      label: "What's Included",
      show: included.length + notIncluded.length > 0,
    },
    {id: 'gallery', label: 'Inspiration Gallery', show: gallery.length > 1},
    {id: 'faq', label: 'FAQ', show: faqs.length > 0},
  ].filter((s) => s.show);

  return (
    <>
      {/* Hero (from marruecosatumedida@3fa9d57, replaces the split hero). */}
      <section className="relative flex min-h-[600px] w-full items-center justify-center overflow-hidden pt-header">
        <img
          src={heroImage}
          alt=""
          fetchPriority="high"
          className="hero-zoom absolute inset-0 h-full w-full object-cover brightness-[70%] grayscale-[20%]"
        />
        {/* Shade so white text stays readable over light photos. */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(0_0_0/0.35),rgb(0_0_0/0.1)_75%)]" />
        <div className="hero-stagger relative z-10 max-w-4xl px-gutter py-16 text-center [text-shadow:0_1px_12px_rgb(0_0_0/0.35)]">
          <h1 className="mb-6 font-headline text-display-sm text-white md:text-display-md lg:text-display-lg">
            {product.title}
          </h1>
          {product.subtitle?.value && (
            <p className="mb-10 font-headline text-title-lg text-white/90 italic md:text-headline-sm">
              {product.subtitle.value}
            </p>
          )}
          {facts.length > 0 && (
            <div className="flex flex-wrap justify-center gap-3 md:gap-8">
              {facts.map((f) => (
                <HeroFact key={f.label} label={f.label}>
                  {f.value}
                </HeroFact>
              ))}
            </div>
          )}
        </div>
      </section>

      <SectionNav key={product.id} sections={sections} />

      {/* About This Journey */}
      <section
        id="about"
        className="container-page scroll-mt-40 border-b border-outline-variant/30 py-stack-lg"
      >
        <div className="grid grid-cols-1 gap-16 md:grid-cols-12">
          <div className="md:col-span-5" data-reveal>
            <h2 className="mb-6 font-headline text-headline-lg italic">
              About This Journey
            </h2>
            <div
              className="prose-editorial text-lg"
              dangerouslySetInnerHTML={{__html: product.descriptionHtml}}
            />
            {highlights.length > 0 && (
              <ul className="mt-8 space-y-3 font-body text-on-surface-variant">
                {highlights.map((html, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Icon name="check" className="mt-0.5 text-lg text-secondary" />
                    <span dangerouslySetInnerHTML={{__html: html}} />
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="md:col-span-7">
            <div className="grid grid-cols-1 gap-10 sm:grid-cols-2">
              {FEATURES.map((f) => (
                <div key={f.title} className="flex flex-col space-y-4" data-reveal>
                  <Icon name={f.icon} className="text-4xl text-secondary" />
                  <h3 className="font-headline text-2xl">{f.title}</h3>
                  <p className="font-body leading-relaxed text-on-surface-variant">
                    {f.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page grid grid-cols-1 gap-16 py-stack-lg lg:grid-cols-12">
        <div className="min-w-0 space-y-32 lg:col-span-8">
          {itinerary.length > 0 && <Itinerary days={itinerary} />}

          {(included.length > 0 || notIncluded.length > 0) && (
            <div
              id="included"
              className="scroll-mt-40 border border-outline-variant/30 bg-surface-container-low p-6 md:p-10"
            >
              <h2 className="mb-8 font-headline text-3xl">What&apos;s Included</h2>
              <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
                {included.length > 0 && (
                  <IncludedList
                    title="Included in Your Journey"
                    items={included}
                    note={includedNote}
                    icon="check"
                  />
                )}
                {notIncluded.length > 0 && (
                  <IncludedList
                    title="Not Included"
                    items={notIncluded}
                    note={notIncludedNote}
                    icon="close"
                  />
                )}
              </div>
            </div>
          )}

          {gallery.length > 1 && (
            <section id="gallery" className="scroll-mt-40 border-t border-outline-variant/30 pt-24">
              <h2 className="mb-8 font-headline text-headline-lg italic">
                Inspiration Gallery
              </h2>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {gallery.map((img, i) => (
                  <div
                    key={img.id}
                    className={`aspect-square overflow-hidden bg-surface-container ${
                      i % 5 === 3 ? 'md:col-span-2 md:aspect-auto' : ''
                    }`}
                    data-reveal="image"
                  >
                    <Image
                      data={img}
                      sizes="(min-width: 768px) 33vw, 50vw"
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {faqs.length > 0 && (
            <section id="faq" className="scroll-mt-40 border-t border-outline-variant/30 pt-24">
              <h2 className="mb-10 font-headline text-headline-lg italic">
                Frequently Asked Questions
              </h2>
              <div className="divide-y divide-outline-variant/30 border-y border-outline-variant/30">
                {faqs.map((faq) => (
                  <details key={faq.id} className="accordion py-6">
                    <summary className="flex items-center justify-between gap-6 font-headline text-xl">
                      {faq.q}
                      <Icon name="expand_more" className="accordion-icon text-secondary" />
                    </summary>
                    <RichText
                      data={faq.a}
                      className="prose-editorial pt-3 pr-12 font-body"
                    />
                  </details>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="min-w-0 lg:col-span-4">
          <BookingCard
            key={editLine?.id ?? 'new'}
            productOptions={productOptions}
            selectedVariant={selectedVariant}
            editLine={editLine}
            facts={facts}
          />
        </div>
      </section>

      <Recommended items={recommended} />

      {/* Phones: the booking form sits below the content; jump to it. */}
      <a
        href="#booking"
        className="btn btn-primary fixed inset-x-4 bottom-4 z-30 lg:hidden"
      >
        {editLine ? 'Edit Your Booking' : 'Request Proposal'}
      </a>

      <Analytics.ProductView
        data={{
          products: [
            {
              id: product.id,
              title: product.title,
              price: selectedVariant?.price.amount || '0',
              vendor: product.vendor,
              variantId: selectedVariant?.id || '',
              variantTitle: selectedVariant?.title || '',
              quantity: 1,
            },
          ],
        }}
      />
    </>
  );
}

function HeroFact({label, children}: {label: string; children: React.ReactNode}) {
  return (
    <div className="flex min-w-[100px] flex-col items-center border border-white/20 bg-black/25 px-4 py-3 backdrop-blur-md md:px-6">
      <span className="label-sm mb-1 text-white/80">{label}</span>
      <span className="font-body text-white">{children}</span>
    </div>
  );
}

function Itinerary({days}: {days: JourneyDay[]}) {
  return (
    <div id="journey" className="scroll-mt-40">
      <h2 className="mb-16 font-headline text-headline-lg italic">The Journey</h2>
      <ol className="relative space-y-20">
        <div
          aria-hidden="true"
          className="absolute top-4 bottom-4 left-[23px] w-px bg-outline-variant/50"
        />
        {days.map((day, i) => (
          <li key={i} className="relative pl-16" data-reveal>
            <div className="absolute top-1 left-0 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-surface-container-highest">
              <span className="label-sm text-on-surface">{dayNumber(day.label, i)}</span>
            </div>
            {(day.label || day.travelTime) && (
              <h4 className="mb-2 font-label text-xs font-bold tracking-widest text-secondary uppercase">
                {[day.label, day.travelTime].filter(Boolean).join(' · ')}
              </h4>
            )}
            {day.title && <h3 className="mb-4 font-headline text-2xl">{day.title}</h3>}
            <div
              className="prose-editorial"
              dangerouslySetInnerHTML={{__html: day.bodyHtml}}
            />
          </li>
        ))}
      </ol>
    </div>
  );
}

function IncludedList({
  title,
  items,
  note,
  icon,
}: {
  title: string;
  items: string[];
  /** Text written around the list in the metafield (e.g. a closing line). */
  note?: string;
  icon: 'check' | 'close';
}) {
  return (
    <div>
      <h4
        className={`mb-6 border-b border-outline-variant/30 pb-2 font-label text-xs font-bold tracking-widest uppercase ${
          icon === 'check' ? 'text-secondary' : 'text-outline'
        }`}
      >
        {title}
      </h4>
      <ul className="space-y-4 font-body text-on-surface-variant">
        {items.map((html, i) => (
          <li key={i} className="flex items-start">
            <Icon
              name={icon}
              className={`mt-0.5 mr-3 text-lg ${icon === 'check' ? 'text-secondary' : 'text-outline'}`}
            />
            <span dangerouslySetInnerHTML={{__html: html}} />
          </li>
        ))}
      </ul>
      {note && (
        <div
          className="prose-editorial mt-6 font-body text-on-surface-variant italic"
          dangerouslySetInnerHTML={{__html: note}}
        />
      )}
    </div>
  );
}

function Recommended({items}: {items: Promise<JourneyCardFragment[]>}) {
  return (
    <Suspense fallback={null}>
      <Await resolve={items}>
        {(products) =>
          products.length ? (
            <section className="border-t border-outline-variant/30 bg-surface-container py-stack-lg">
              <div className="container-page">
                <div className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                  <div>
                    <h4 className="mb-2 font-label text-xs font-bold tracking-widest text-secondary uppercase">
                      Continue Exploring
                    </h4>
                    <h2 className="font-headline text-headline-lg">Similar Revelations</h2>
                  </div>
                  <Link to={ROUTES.allJourneys} className="link-underline self-start md:self-auto">
                    View All Journeys
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                  {products.slice(0, 3).map((p) => (
                    <Link
                      key={p.id}
                      to={`/products/${p.handle}`}
                      prefetch="intent"
                      className="group"
                      data-reveal
                    >
                      <div className="mb-6 aspect-[4/5] overflow-hidden">
                        {p.featuredImage && (
                          <Image
                            data={p.featuredImage}
                            sizes="(min-width: 768px) 33vw, 100vw"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        )}
                      </div>
                      <h3 className="font-headline text-2xl">{p.title}</h3>
                      {p.description && (
                        <p className="mt-2 line-clamp-1 font-body text-on-surface-variant">
                          {p.description}
                        </p>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          ) : null
        }
      </Await>
    </Suspense>
  );
}

const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariant on ProductVariant {
    availableForSale
    compareAtPrice {
      amount
      currencyCode
    }
    id
    image {
      __typename
      id
      url
      altText
      width
      height
    }
    price {
      amount
      currencyCode
    }
    product {
      title
      handle
    }
    selectedOptions {
      name
      value
    }
    sku
    title
    unitPrice {
      amount
      currencyCode
    }
  }
` as const;

const PRODUCT_FRAGMENT = `#graphql
  fragment Product on Product {
    id
    title
    vendor
    handle
    productType
    descriptionHtml
    description
    encodedVariantExistence
    encodedVariantAvailability
    images(first: 12) {
      nodes {
        id
        url
        altText
        width
        height
      }
    }
    options {
      name
      optionValues {
        name
        firstSelectableVariant {
          ...ProductVariant
        }
        swatch {
          color
          image {
            previewImage {
              url
            }
          }
        }
      }
    }
    selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {
      ...ProductVariant
    }
    adjacentVariants (selectedOptions: $selectedOptions) {
      ...ProductVariant
    }
    seo {
      description
      title
    }
    subtitle: metafield(namespace: "custom", key: "subtitle") { value }
    pace: metafield(namespace: "custom", key: "pace") { value }
    idealFor: metafield(namespace: "custom", key: "ideal_for") { value }
    duration: metafield(namespace: "details", key: "duration") { value }
    from: metafield(namespace: "details", key: "from") { value }
    to: metafield(namespace: "details", key: "to_") { value }
    highlights: metafield(namespace: "description", key: "Highlights") { value }
    included: metafield(namespace: "description", key: "Included") { value }
    notIncluded: metafield(namespace: "description", key: "Not_Included") { value }
    itinerary: metafield(namespace: "description", key: "Itinerary") { value }
    faqs: metafield(namespace: "custom", key: "faqs") {
      reference {
        ... on Metaobject {
          display: field(key: "display") { value }
          list: field(key: "faqs_list") {
            references(first: 20) {
              nodes {
                __typename
                ... on Metaobject {
                  id
                  question: field(key: "question") { value }
                  answer: field(key: "answer") { value }
                }
              }
            }
          }
        }
      }
    }
  }
  ${PRODUCT_VARIANT_FRAGMENT}
` as const;

const PRODUCT_QUERY = `#graphql
  query Product(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...Product
    }
  }
  ${PRODUCT_FRAGMENT}
` as const;

const RECOMMENDED_QUERY = `#graphql
  ${JOURNEY_CARD_FRAGMENT}
  query JourneyRecommendations(
    $country: CountryCode
    $language: LanguageCode
    $productId: ID!
  ) @inContext(country: $country, language: $language) {
    productRecommendations(productId: $productId) {
      ...JourneyCard
    }
  }
` as const;
