import {Suspense} from 'react';
import {Await, Link, NavLink, useAsyncValue} from 'react-router';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type {HeaderQuery, CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {Icon} from '~/components/editorial/Icon';
import {BRAND_NAME, HEADER_CTA, HEADER_NAV, ROUTES} from '~/lib/site';
import {navItems, type NavItem} from '~/lib/menu';

interface HeaderProps {
  header: HeaderQuery;
  cart: Promise<CartApiQueryFragment | null>;
  publicStoreDomain: string;
}

/**
 * Fixed glass top bar (homepage screen): wordmark, six links, orange CTA.
 * Added for the store: a cart link and, below 1024px, a menu button.
 */
export function Header({header, cart, publicStoreDomain}: HeaderProps) {
  const items = useHeaderItems(header, publicStoreDomain);
  return (
    <header className="fixed top-0 left-0 z-50 flex h-header w-full items-center justify-between gap-6 bg-stone-50/80 px-6 backdrop-blur-xl md:px-12">
      <Link
        prefetch="intent"
        to="/"
        className="font-label text-lg font-bold tracking-[0.2em] text-stone-900 uppercase"
      >
        {BRAND_NAME}
      </Link>
      <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
        {items.map((item) => (
          <HeaderLink key={item.title + item.url} item={item} />
        ))}
      </nav>
      <div className="flex items-center gap-4 md:gap-6">
        <CartToggle cart={cart} />
        <Link
          prefetch="intent"
          to={HEADER_CTA.url}
          className="btn btn-primary hidden sm:inline-flex"
        >
          {HEADER_CTA.label}
        </Link>
        <MenuToggle />
      </div>
    </header>
  );
}

export function useHeaderItems(
  header: HeaderQuery,
  publicStoreDomain: string,
) {
  return navItems(
    header.menu,
    HEADER_NAV,
    publicStoreDomain,
    header.shop.primaryDomain?.url,
  );
}

function HeaderLink({item, onClick}: {item: NavItem; onClick?: () => void}) {
  if (!item.url) return null;
  return (
    <NavLink
      end
      prefetch="intent"
      to={item.url}
      onClick={onClick}
      className="nav-link"
    >
      {item.title}
    </NavLink>
  );
}

/** Mobile drawer content (Aside "mobile"). */
export function MobileMenu({
  header,
  publicStoreDomain,
}: {
  header: HeaderQuery;
  publicStoreDomain: string;
}) {
  const {close} = useAside();
  const items = useHeaderItems(header, publicStoreDomain);
  return (
    <nav aria-label="Mobile" className="flex h-full flex-col gap-8">
      <ul className="flex flex-col gap-6">
        {items
          .filter((item) => item.url)
          .map((item) => (
            <li key={item.title + item.url}>
              <NavLink
                end
                prefetch="intent"
                to={item.url}
                onClick={close}
                className="font-headline text-headline-sm text-on-surface transition-colors hover:text-secondary aria-[current=page]:text-secondary"
              >
                {item.title}
              </NavLink>
            </li>
          ))}
      </ul>
      <Link
        prefetch="intent"
        to={HEADER_CTA.url}
        onClick={close}
        className="btn btn-primary mt-auto w-full"
      >
        {HEADER_CTA.label}
      </Link>
    </nav>
  );
}

function MenuToggle() {
  const {open} = useAside();
  return (
    <button
      type="button"
      onClick={() => open('mobile')}
      aria-label="Open menu"
      className="flex h-10 w-10 items-center justify-center text-stone-900 lg:hidden"
    >
      <Icon name="menu" className="text-2xl" />
    </button>
  );
}

function CartBadge({count}: {count: number}) {
  const {open} = useAside();
  const {publish, shop, cart, prevCart} = useAnalytics();
  return (
    <a
      href={ROUTES.cart}
      aria-label={`Your collection, ${count} ${count === 1 ? 'item' : 'items'}`}
      onClick={(e) => {
        e.preventDefault();
        open('cart');
        publish('cart_viewed', {
          cart,
          prevCart,
          shop,
          url: window.location.href || '',
        } as CartViewPayload);
      }}
      className="relative flex h-10 w-10 items-center justify-center text-stone-900 transition-colors hover:text-secondary"
    >
      <Icon name="local_mall" className="text-2xl" />
      {count > 0 && (
        <span className="absolute top-0.5 right-0 flex h-4 min-w-4 items-center justify-center bg-secondary px-1 font-label text-[10px] font-bold text-on-secondary">
          {count}
        </span>
      )}
    </a>
  );
}

function CartToggle({cart}: Pick<HeaderProps, 'cart'>) {
  return (
    <Suspense fallback={<CartBadge count={0} />}>
      <Await resolve={cart}>
        <CartBanner />
      </Await>
    </Suspense>
  );
}

function CartBanner() {
  const originalCart = useAsyncValue() as CartApiQueryFragment | null;
  const cart = useOptimisticCart(originalCart);
  return <CartBadge count={cart?.totalQuantity ?? 0} />;
}
