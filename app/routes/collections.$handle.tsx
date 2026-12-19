import {redirect} from 'react-router';
import type {Route} from './+types/collections.$handle';
import {getPaginationVariables, Analytics} from '@shopify/hydrogen';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {
  CollectionView,
  JOURNEY_CARD_FRAGMENT,
} from '~/components/editorial/CollectionView';
import {BRAND_NAME} from '~/lib/site';

export const meta: Route.MetaFunction = ({data}) => [
  {title: `${BRAND_NAME} | ${data?.collection.seo?.title ?? data?.collection.title ?? ''}`},
  {
    name: 'description',
    content: data?.collection.seo?.description ?? data?.collection.description ?? '',
  },
];

export async function loader({context, params, request}: Route.LoaderArgs) {
  const {handle} = params;
  const {storefront} = context;
  const paginationVariables = getPaginationVariables(request, {pageBy: 24});

  if (!handle) throw redirect('/collections');

  const {collection} = await storefront.query(COLLECTION_QUERY, {
    variables: {handle, ...paginationVariables},
  });

  if (!collection) {
    throw new Response(`Collection ${handle} not found`, {status: 404});
  }

  // The API handle might be localized, so redirect to the localized handle
  redirectIfHandleIsLocalized(request, {handle, data: collection});

  return {collection};
}

export default function Collection({loaderData}: Route.ComponentProps) {
  const {collection} = loaderData;
  return (
    <>
      <CollectionView
        title={collection.title}
        description={collection.description}
        image={collection.image}
        products={collection.products}
      />
      <Analytics.CollectionView
        data={{
          collection: {
            id: collection.id,
            handle: collection.handle,
          },
        }}
      />
    </>
  );
}

const COLLECTION_QUERY = `#graphql
  ${JOURNEY_CARD_FRAGMENT}
  query Collection(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      seo {
        title
        description
      }
      image {
        url
        altText
      }
      products(
        first: $first,
        last: $last,
        before: $startCursor,
        after: $endCursor
      ) {
        nodes {
          ...JourneyCard
        }
        pageInfo {
          hasPreviousPage
          hasNextPage
          endCursor
          startCursor
        }
      }
    }
  }
` as const;
