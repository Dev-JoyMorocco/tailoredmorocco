import {Suspense} from 'react';
import {Await, Link} from 'react-router';
import type {FooterQuery, HeaderQuery} from 'storefrontapi.generated';
import {Icon} from '~/components/editorial/Icon';
import {BRAND_NAME, BRAND_TAGLINE, FOOTER_COLUMNS} from '~/lib/site';
import {navItems, type NavItem} from '~/lib/menu';

interface FooterProps {
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  publicStoreDomain: string;
}

/**
 * Footer of the homepage screen: wordmark + tagline, three link columns,
 * copyright and three icons. Columns come from the Shopify `footer` menu when
 * it is nested (column → links); otherwise from FOOTER_COLUMNS in site.ts.
 */
export function Footer({footer, header, publicStoreDomain}: FooterProps) {
  return (
    <Suspense fallback={<FooterLayout columns={FOOTER_COLUMNS} />}>
      <Await resolve={footer} errorElement={<FooterLayout columns={FOOTER_COLUMNS} />}>
        {(footer) => {
          const items = navItems(
            footer?.menu,
            [],
            publicStoreDomain,
            header.shop.primaryDomain?.url,
          );
          const nested = items.length > 0 && items.every((i) => i.items?.length);
          const fromMenu = items.map((i) => ({title: i.title, items: i.items ?? []}));
          // The design always has a Connect column (social links from site.ts):
          // keep it when the store's footer menu doesn't define one.
          const connect = FOOTER_COLUMNS.find((c) => c.title === 'Connect');
          const columns =
            nested && connect && !fromMenu.some((c) => c.title === connect.title)
              ? [...fromMenu, connect]
              : nested
                ? fromMenu
                : FOOTER_COLUMNS;
          return <FooterLayout columns={columns} />;
        }}
      </Await>
    </Suspense>
  );
}

function FooterLayout({
  columns,
}: {
  columns: ReadonlyArray<{title: string; items: readonly NavItem[]}>;
}) {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-stone-200 pt-24 pb-12">
      <div className="container-page grid grid-cols-1 gap-12 md:grid-cols-4">
        <div>
          <div className="mb-8 font-label text-2xl font-light tracking-tighter text-stone-900 uppercase">
            {BRAND_NAME}
          </div>
          <p className="font-label text-sm font-light tracking-widest text-stone-600 uppercase">
            {BRAND_TAGLINE}
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <h2 className="mb-8 font-label text-xs font-bold tracking-widest text-stone-900 uppercase">
              {column.title}
            </h2>
            <ul className="flex flex-col gap-4">
              {column.items.map((item) => (
                <li key={item.title}>
                  {item.url ? (
                    /^https?:/.test(item.url) ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="footer-link"
                      >
                        {item.title}
                      </a>
                    ) : (
                      <Link prefetch="intent" to={item.url} className="footer-link">
                        {item.title}
                      </Link>
                    )
                  ) : (
                    <span className="footer-link hover:no-underline">
                      {item.title}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="container-page mt-24">
        <div className="flex flex-col items-center justify-between gap-4 border-t border-stone-300 pt-8 md:flex-row">
          <span className="font-label text-[10px] tracking-[0.2em] text-stone-500 uppercase">
            © {year} {BRAND_NAME} {BRAND_TAGLINE.toUpperCase()}. ALL RIGHTS
            RESERVED.
          </span>
          <div className="flex gap-6 text-stone-400">
            <Icon name="flight_takeoff" className="text-sm" />
            <Icon name="spa" className="text-sm" />
            <Icon name="public" className="text-sm" />
          </div>
        </div>
      </div>
    </footer>
  );
}
