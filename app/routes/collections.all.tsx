import type {Route} from './+types/collections.all';
import {getPaginationVariables} from '@shopify/hydrogen';
import {
  CollectionView,
  JOURNEY_CARD_FRAGMENT,
} from '~/components/editorial/CollectionView';
import {BRAND_NAME} from '~/lib/site';

/** Hero copy of the "Curated Experiences" screen. */
const HERO = {
  title: 'Curated Experiences',
  description:
    'Delve into the essence of Morocco through encounters designed to inspire and transform.',
};

export const meta: Route.MetaFunction = () => [
  {title: `${BRAND_NAME} | ${HERO.title}`},
  {name: 'description', content: HERO.description},
];

export async function loader({context, request}: Route.LoaderArgs) {
  const paginationVariables = getPaginationVariables(request, {pageBy: 24});
  const {products} = await context.storefront.query(CATALOG_QUERY, {
    variables: {...paginationVariables},
  });
  return {products};
}

export default function AllJourneys({loaderData}: Route.ComponentProps) {
  return <CollectionView {...HERO} products={loaderData.products} />;
}

const CATALOG_QUERY = `#graphql
  ${JOURNEY_CARD_FRAGMENT}
  query Catalog(
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
  ) @inContext(country: $country, language: $language) {
    products(first: $first, last: $last, before: $startCursor, after: $endCursor) {
      nodes {
        ...JourneyCard
      }
      pageInfo {
        hasPreviousPage
        hasNextPage
        startCursor
        endCursor
      }
    }
  }
` as const;
