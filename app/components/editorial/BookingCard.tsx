import {useEffect, useId, useState} from 'react';
import {useNavigate, type FetcherWithComponents} from 'react-router';
import {CartForm, type MappedProductOptions} from '@shopify/hydrogen';
import type {ProductVariantFragment} from 'storefrontapi.generated';
import {CONTACT, ROUTES} from '~/lib/site';
import {formatPrice, optionValueLabel, upcomingMonths} from '~/lib/tours';
import {Icon} from './Icon';

/** Cart line attribute keys (shown in the cart and at checkout). */
export const ATTR_GUEST = 'Guest Name';
export const ATTR_MONTH = 'Preferred Month';

/** The cart line being edited (from `?edit=` on the product URL). */
export type EditLine = {
  id: string;
  guestName: string;
  month: string;
};

/**
 * Booking widget (tour screen sidebar, "Begin Your Journey").
 *
 * IMPORTANT: a variant is a group size and its price is the TOTAL for the
 * group. The quantity always stays 1; multiplying it would overcharge.
 * With `editLine`, the form updates that cart line instead of adding a
 * second booking.
 */
export function BookingCard({
  productOptions,
  selectedVariant,
  editLine,
  facts,
}: {
  productOptions: MappedProductOptions[];
  selectedVariant: ProductVariantFragment | null | undefined;
  editLine?: EditLine | null;
  facts: Array<{label: string; value: string}>;
}) {
  const nameId = useId();
  const monthId = useId();
  const [guestName, setGuestName] = useState(editLine?.guestName ?? '');
  const [month, setMonth] = useState(editLine?.month ?? '');
  // Months are computed in the browser so the list is never stale in cache.
  const [months, setMonths] = useState<string[]>(
    editLine?.month ? [editLine.month] : [],
  );
  useEffect(() => {
    const list = upcomingMonths(new Date());
    setMonths(
      editLine?.month && !list.includes(editLine.month)
        ? [editLine.month, ...list]
        : list,
    );
  }, [editLine?.month]);

  const available = Boolean(selectedVariant?.availableForSale);
  const attributes = [
    {key: ATTR_GUEST, value: guestName.trim()},
    {key: ATTR_MONTH, value: month},
  ].filter((a) => a.value);

  const formProps = editLine
    ? {
        action: CartForm.ACTIONS.LinesUpdate,
        inputs: {
          lines: selectedVariant
            ? [{id: editLine.id, merchandiseId: selectedVariant.id, quantity: 1, attributes}]
            : [],
        },
      }
    : {
        action: CartForm.ACTIONS.LinesAdd,
        inputs: {
          lines: selectedVariant
            ? [{merchandiseId: selectedVariant.id, quantity: 1, attributes, selectedVariant}]
            : [],
        },
      };

  return (
    <div
      id="booking"
      className="scroll-mt-40 border border-outline-variant/30 bg-white p-8 shadow-sm md:p-10 lg:sticky lg:top-32"
    >
      <h3 className="mb-2 font-headline text-2xl">Begin Your Journey</h3>
      <p className="mb-8 font-body text-on-surface-variant">
        Personalize this experience with our travel designers.
      </p>

      <CartForm route={ROUTES.cart} {...formProps}>
        {(fetcher: FetcherWithComponents<unknown>) => (
          <div className="space-y-6">
            <input type="hidden" name="redirectTo" value={ROUTES.cart} />
            <div>
              <label htmlFor={nameId} className="field-label">
                Guest Name
              </label>
              <input
                id={nameId}
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="field border-outline"
              />
            </div>
            <div>
              <label htmlFor={monthId} className="field-label">
                Preferred Month
              </label>
              <div className="relative">
                <select
                  id={monthId}
                  required
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="field cursor-pointer border-outline pr-8"
                >
                  <option value="" disabled>
                    Select a month
                  </option>
                  {months.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <Icon
                  name="expand_more"
                  className="pointer-events-none absolute top-1/2 right-0 -translate-y-1/2 text-stone-400"
                />
              </div>
            </div>
            <VariantOptions productOptions={productOptions} editLineId={editLine?.id} />
            <div
              aria-live="polite"
              className="flex items-baseline justify-between gap-4 border-t border-outline-variant/30 pt-6"
            >
              <span className="field-label mb-0">Total</span>
              <span className="font-headline text-headline-sm text-on-surface">
                {formatPrice(selectedVariant?.price)}
              </span>
            </div>
            <button
              type="submit"
              disabled={!available || !month || fetcher.state !== 'idle'}
              className="btn btn-dark mt-2 w-full py-5"
            >
              {!available
                ? 'Unavailable'
                : fetcher.state !== 'idle'
                  ? 'Saving…'
                  : editLine
                    ? 'Save Changes'
                    : 'Request Proposal'}
            </button>
          </div>
        )}
      </CartForm>

      <div className="mt-8 text-center">
        <p className="mb-2 font-label text-xs font-bold tracking-widest text-on-surface-variant uppercase">
          Or Contact Us Directly
        </p>
        <a className="block font-body text-secondary hover:underline" href={`mailto:${CONTACT.email}`}>
          {CONTACT.email}
        </a>
        <a className="font-body text-secondary hover:underline" href={CONTACT.phoneHref}>
          {CONTACT.phoneDisplay}
        </a>
      </div>

      {facts.length > 0 && (
        <div className="mt-12 border-t border-outline-variant/30 pt-12">
          <h4 className="mb-4 text-center font-label text-xs font-bold tracking-widest uppercase">
            At A Glance
          </h4>
          <dl className="space-y-4 font-body text-on-surface-variant">
            {facts.map((fact, i) => (
              <div
                key={fact.label}
                className={`flex justify-between gap-6 pb-2 ${
                  i < facts.length - 1 ? 'border-b border-outline-variant/30' : ''
                }`}
              >
                <dt className="text-outline">{fact.label}</dt>
                <dd className="text-right font-medium text-on-surface">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}

/** One dropdown per product option with more than one value ("Travellers"). */
function VariantOptions({
  productOptions,
  editLineId,
}: {
  productOptions: MappedProductOptions[];
  editLineId?: string;
}) {
  const id = useId();
  const navigate = useNavigate();
  return productOptions
    .filter((option) => option.optionValues.length > 1)
    .map((option) => {
      const fieldId = `${id}-${option.name}`;
      return (
        <div key={option.name}>
          <label htmlFor={fieldId} className="field-label">
            {option.name}
          </label>
          <div className="relative">
            <select
              id={fieldId}
              className="field cursor-pointer border-outline pr-8"
              value={option.optionValues.find((v) => v.selected)?.name ?? ''}
              onChange={(e) => {
                const next = option.optionValues.find(
                  (v) => v.name === e.target.value,
                );
                if (!next) return;
                const path = next.isDifferentProduct
                  ? `/products/${next.handle}`
                  : '';
                // Keep `edit` so changing the group size stays an edit.
                const edit =
                  editLineId && !next.isDifferentProduct
                    ? `&edit=${encodeURIComponent(editLineId)}`
                    : '';
                void navigate(`${path}?${next.variantUriQuery}${edit}`, {
                  replace: true,
                  preventScrollReset: true,
                });
              }}
            >
              {option.optionValues.map((value) => (
                <option key={value.name} value={value.name} disabled={!value.exists}>
                  {optionValueLabel(option.name, value.name)}
                  {value.exists && !value.available ? ' (unavailable)' : ''}
                </option>
              ))}
            </select>
            <Icon
              name="expand_more"
              className="pointer-events-none absolute top-1/2 right-0 -translate-y-1/2 text-stone-400"
            />
          </div>
        </div>
      );
    });
}
