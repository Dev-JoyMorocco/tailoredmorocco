import {useState} from 'react';
import {Link} from 'react-router';
import {CartForm, Image, useOptimisticCart, type OptimisticCartLine} from '@shopify/hydrogen';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {Icon} from '~/components/editorial/Icon';
import {ATTR_GUEST, ATTR_MONTH} from '~/components/editorial/BookingCard';
import {ROUTES} from '~/lib/site';
import {formatPrice, optionValueLabel} from '~/lib/tours';

export type CartLayout = 'page' | 'aside';
type CartLine = OptimisticCartLine<CartApiQueryFragment>;

/** Cart attribute set by "Preferred Pace" (cart page). */
export const ATTR_PACE = 'Preferred Pace';
const PACES = ['Contemplative', 'Balanced', 'Active'] as const;

/**
 * Cart (Stitch "MOUKALA | Inquiry Summary"). The page shows the screen's
 * layout; the drawer shows a compact list with the same actions.
 *
 * Left out from the screen: "Enhance Your Journey" (sample add-ons with sample
 * prices) and the sentence saying the price is "indicative … finalized upon
 * consultation" (checkout charges the real total).
 */
export function CartMain({
  layout,
  cart: originalCart,
}: {
  layout: CartLayout;
  cart: CartApiQueryFragment | null;
}) {
  const cart = useOptimisticCart(originalCart);
  const lines = (cart?.lines?.nodes ?? []) as CartLine[];

  if (!lines.length) return <CartEmpty layout={layout} />;

  if (layout === 'aside') {
    return (
      <div className="flex h-full flex-col">
        <ul className="flex-1 space-y-6">
          {lines.map((line) => (
            <CartLineItem key={line.id} line={line} layout="aside" />
          ))}
        </ul>
        <div className="mt-8 border-t border-outline-variant/50 pt-6">
          <div className="mb-6 flex items-baseline justify-between">
            <span className="field-label mb-0">Estimated Investment</span>
            <span className="font-headline text-2xl text-secondary">
              {formatPrice(cart?.cost?.subtotalAmount)}
            </span>
          </div>
          <CheckoutButton checkoutUrl={cart?.checkoutUrl} />
          <ViewCartLink />
        </div>
      </div>
    );
  }

  const pace = cart?.attributes?.find((a) => a.key === ATTR_PACE)?.value ?? '';
  const days = lines.reduce((sum, line) => sum + durationDays(line), 0);

  return (
    <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
      <div className="min-w-0 space-y-16 lg:col-span-8">
        <section aria-label="Selected experiences" className="space-y-8">
          {lines.map((line) => (
            <CartLineItem key={line.id} line={line} layout="page" />
          ))}
        </section>

        <section className="border border-outline-variant/20 bg-white p-6 md:p-12">
          <h2 className="mb-12 font-headline text-3xl tracking-tight md:text-4xl">
            Refining Your Experience
          </h2>
          <div className="space-y-12">
            <div>
              <p className="mb-6 font-label text-[11px] font-medium tracking-[0.1em] text-stone-500 uppercase">
                Preferred Pace
              </p>
              <div className="flex flex-wrap gap-4">
                {PACES.map((value) => (
                  <CartForm
                    key={value}
                    route={ROUTES.cart}
                    action={CartForm.ACTIONS.AttributesUpdateInput}
                    inputs={{attributes: [{key: ATTR_PACE, value}]}}
                  >
                    <button
                      type="submit"
                      aria-pressed={pace === value}
                      className={`border-2 px-8 py-4 font-label text-xs font-medium tracking-[0.1em] uppercase transition-colors ${
                        pace === value
                          ? 'border-secondary text-secondary'
                          : 'border-stone-100 text-stone-400 hover:border-secondary'
                      }`}
                    >
                      {value}
                    </button>
                  </CartForm>
                ))}
              </div>
            </div>
            <SpecialRequirements note={cart?.note ?? ''} />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-12 pt-8 md:grid-cols-2">
          <TrustBadge
            icon="verified_user"
            title="Unrivaled Privacy"
            text="Your details are handled with the utmost discretion by our specialized concierges."
          />
          <TrustBadge
            icon="workspace_premium"
            title="Expert Curation"
            text="Each experience is personally vetted to meet the highest editorial standards of luxury."
          />
        </section>
      </div>

      <aside className="min-w-0 lg:sticky lg:top-36 lg:col-span-4">
        <div className="border border-outline-variant/30 bg-surface-container-highest p-8 md:p-12">
          <h2 className="mb-10 font-headline text-3xl tracking-tight md:text-4xl">
            Inquiry Summary
          </h2>
          <dl className="mb-10 space-y-6">
            <div className="flex justify-between text-[15px]">
              <dt className="font-label text-stone-500">Selected Experiences</dt>
              <dd className="font-label font-medium">{String(lines.length).padStart(2, '0')}</dd>
            </div>
            {days > 0 && (
              <div className="flex justify-between text-[15px]">
                <dt className="font-label text-stone-500">Total Duration</dt>
                <dd className="font-label font-medium">
                  {days} {days === 1 ? 'Day' : 'Days'}
                </dd>
              </div>
            )}
            <div className="mt-4 border-t border-stone-300/50 pt-8">
              <dt className="mb-1 block font-label text-[11px] font-medium tracking-[0.1em] uppercase">
                Estimated Investment
              </dt>
              <dd className="font-headline text-3xl text-secondary">
                {formatPrice(cart?.cost?.subtotalAmount)}
              </dd>
            </div>
          </dl>
          <CheckoutButton checkoutUrl={cart?.checkoutUrl} />
          <p className="px-4 text-center font-label text-[10px] leading-tight font-medium tracking-[0.1em] text-stone-500 uppercase">
            By submitting, you agree to our{' '}
            <Link to="/policies/terms-of-service" className="underline">
              terms of service
            </Link>{' '}
            and{' '}
            <Link to="/policies/privacy-policy" className="underline">
              privacy protocols
            </Link>
            .
          </p>
          <div className="mt-16 border-t border-stone-300/50 pt-12 text-center">
            <p className="mb-6 font-body text-lg leading-relaxed italic">
              “A journey of a thousand miles begins with a single intentional
              choice.”
            </p>
            <div className="mx-auto h-[2px] w-12 bg-secondary/30" />
          </div>
        </div>
      </aside>
    </div>
  );
}

function CartLineItem({line, layout}: {line: CartLine; layout: CartLayout}) {
  const {close} = useAside();
  const {merchandise} = line;
  const {product} = merchandise;
  const attr = (key: string) =>
    line.attributes?.find((a) => a.key === key)?.value ?? '';
  const month = attr(ATTR_MONTH);
  const guest = attr(ATTR_GUEST);
  const options = (merchandise.selectedOptions ?? []).filter(
    (o) => o.value !== 'Default Title',
  );
  // Optimistic lines (useOptimisticCart, while LinesAdd is pending) only carry
  // `merchandise`: no cost or attributes yet, so every read below is guarded.
  // "Edit" opens the journey with this line's choices and `?edit=`, so the
  // booking form updates this line instead of adding a new one.
  const params = new URLSearchParams(
    options.map((o) => [o.name, o.value] as [string, string]),
  );
  params.set('edit', line.id);
  const editUrl = `/products/${product.handle}?${params.toString()}`;
  const busy = Boolean(line.isOptimistic);

  const meta = (
    <div className="flex flex-wrap gap-x-6 gap-y-2 font-label text-xs font-medium tracking-[0.1em] text-on-surface-variant uppercase">
      {month && (
        <span className="flex items-center gap-2">
          <Icon name="calendar_today" className="text-[18px]" />
          {month}
        </span>
      )}
      {options.map((o) => (
        <span key={o.name} className="flex items-center gap-2">
          <Icon name="group" className="text-[18px]" />
          {optionValueLabel(o.name, o.value)}
        </span>
      ))}
    </div>
  );

  const actions = (
    <div className="flex items-center gap-6">
      {/* An optimistic line (still being saved) has a temporary id: no Edit yet. */}
      {!busy && (
        <Link
          to={editUrl}
          onClick={close}
          prefetch="intent"
          className="link-underline text-[11px]"
        >
          Edit
        </Link>
      )}
      <span className="font-headline text-lg text-on-surface">
        {/* Optimistic lines have no cost yet: show the variant (group) price. */}
        {formatPrice(line.cost?.totalAmount ?? merchandise.price)}
      </span>
    </div>
  );

  if (layout === 'aside') {
    return (
      <li className="flex gap-4" aria-busy={busy}>
        <div className="h-20 w-20 shrink-0 overflow-hidden bg-surface-container">
          {merchandise.image && (
            <Image data={merchandise.image} width={80} height={80} className="h-full w-full object-cover" />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <Link
              to={`/products/${product.handle}`}
              onClick={close}
              className="font-headline text-lg leading-tight hover:text-secondary"
            >
              {product.title}
            </Link>
            <RemoveButton lineId={line.id} disabled={busy} />
          </div>
          {meta}
          {actions}
        </div>
      </li>
    );
  }

  return (
    <div
      className="flex flex-col gap-8 border border-outline-variant/30 bg-surface-container-low p-6 md:flex-row md:gap-10 md:p-8"
      aria-busy={busy}
    >
      <div className="h-56 w-full shrink-0 overflow-hidden md:w-56">
        {merchandise.image && (
          <Image
            data={merchandise.image}
            sizes="(min-width: 768px) 224px, 100vw"
            className="h-full w-full object-cover"
          />
        )}
      </div>
      <div className="flex min-w-0 flex-grow flex-col">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h3 className="font-headline text-3xl leading-tight">
            <Link to={`/products/${product.handle}`} className="hover:text-secondary">
              {product.title}
            </Link>
          </h3>
          <RemoveButton lineId={line.id} disabled={busy} />
        </div>
        <div className="mb-6">{meta}</div>
        {guest && (
          <p className="mb-6 font-body text-stone-600 italic">Guest: {guest}</p>
        )}
        <div className="mt-auto">{actions}</div>
      </div>
    </div>
  );
}

function SpecialRequirements({note: saved}: {note: string}) {
  const [note, setNote] = useState(saved);
  return (
    <CartForm route={ROUTES.cart} action={CartForm.ACTIONS.NoteUpdate} inputs={{note}}>
      {(fetcher) => (
        <div>
          <label
            htmlFor="cart-note"
            className="mb-6 block font-label text-[11px] font-medium tracking-[0.1em] text-stone-500 uppercase"
          >
            Special Requirements
          </label>
          <textarea
            id="cart-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Dietary preferences, accessibility needs, or specific interests..."
            // Saved when the field loses focus (no button in the design).
            onBlur={(e) => {
              if (note !== saved) e.currentTarget.form?.requestSubmit();
            }}
            className="field resize-none border-stone-200 py-4 text-lg italic"
          />
          <p aria-live="polite" className="mt-2 h-4 font-label text-[11px] text-stone-500">
            {fetcher.state !== 'idle' ? 'Saving…' : ''}
          </p>
        </div>
      )}
    </CartForm>
  );
}

function RemoveButton({lineId, disabled}: {lineId: string; disabled: boolean}) {
  return (
    <CartForm
      route={ROUTES.cart}
      action={CartForm.ACTIONS.LinesRemove}
      inputs={{lineIds: [lineId]}}
    >
      <button
        type="submit"
        disabled={disabled}
        aria-label="Remove"
        className="text-on-surface-variant transition-colors hover:text-secondary disabled:opacity-40"
      >
        <Icon name="close" className="font-light" />
      </button>
    </CartForm>
  );
}

function CheckoutButton({checkoutUrl}: {checkoutUrl?: string | null}) {
  if (!checkoutUrl) return null;
  return (
    <a
      href={checkoutUrl}
      target="_self"
      className="btn btn-primary mb-6 w-full py-6 text-[13px] tracking-[0.2em]"
    >
      Submit Inquiry
    </a>
  );
}

function ViewCartLink() {
  const {close} = useAside();
  return (
    <Link
      to={ROUTES.cart}
      onClick={close}
      prefetch="viewport"
      className="link-underline mx-auto block w-fit"
    >
      View Your Collection
    </Link>
  );
}

function TrustBadge({
  icon,
  title,
  text,
}: {
  icon: 'verified_user' | 'workspace_premium';
  title: string;
  text: string;
}) {
  return (
    <div className="flex items-start gap-5">
      <Icon name={icon} filled className="text-3xl text-secondary" />
      <div>
        <h3 className="mb-2 font-label text-xs font-medium tracking-[0.1em] uppercase">
          {title}
        </h3>
        <p className="font-label text-[14px] leading-relaxed text-on-surface-variant">{text}</p>
      </div>
    </div>
  );
}

function CartEmpty({layout}: {layout: CartLayout}) {
  const {close} = useAside();
  return (
    <div className={layout === 'page' ? 'py-16' : ''}>
      <p className="mb-8 font-body text-xl text-on-surface-variant italic">
        Your collection is empty. Begin with one of our curated journeys.
      </p>
      <Link
        to={ROUTES.allJourneys}
        onClick={close}
        prefetch="viewport"
        className="btn btn-primary"
      >
        Explore Journeys
      </Link>
    </div>
  );
}

/** "8 Days / 7 Nights" → 8; 0 when unknown. */
function durationDays(line: CartLine) {
  const {product} = line.merchandise;
  const value = ('duration' in product ? product.duration?.value : '') ?? '';
  return Number(value.match(/(\d+)\s*days?/i)?.[1] ?? 0);
}
