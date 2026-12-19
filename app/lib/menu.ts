import type {HeaderQuery} from 'storefrontapi.generated';

export type NavItem = {title: string; url: string; items?: NavItem[]};

type ShopifyMenu = HeaderQuery['menu'];

/** No store linked (PUBLIC_STORE_DOMAIN unset) means mock.shop data. */
export const isMockShop = (domain?: string | null) =>
  !domain || domain.includes('mock.shop');

/** Shopify menu URL → site path (internal links lose their domain). */
export function menuUrl(
  url: string,
  publicStoreDomain: string,
  primaryDomainUrl?: string,
) {
  try {
    if (
      url.includes('myshopify.com') ||
      (publicStoreDomain && url.includes(publicStoreDomain)) ||
      (primaryDomainUrl && url.includes(primaryDomainUrl))
    ) {
      return new URL(url).pathname;
    }
  } catch {
    // Relative URL already.
  }
  return url;
}

/**
 * Items of a Shopify menu, or the design's links when the store has no such
 * menu yet (and always on mock.shop, whose demo menu isn't ours).
 */
export function navItems(
  menu: ShopifyMenu | null | undefined,
  fallback: readonly NavItem[],
  publicStoreDomain: string,
  primaryDomainUrl?: string,
): NavItem[] {
  if (!menu?.items?.length || isMockShop(publicStoreDomain)) {
    return [...fallback];
  }
  const map = (item: {
    title: string;
    url?: string | null;
    items?: Array<{title: string; url?: string | null}>;
  }): NavItem => ({
    title: item.title,
    url: item.url ? menuUrl(item.url, publicStoreDomain, primaryDomainUrl) : '',
    items: item.items?.map(map),
  });
  return menu.items.map(map);
}
