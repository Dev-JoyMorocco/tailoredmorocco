import type {FormEvent} from 'react';
import type {Route} from './+types/pages.contact';
import {Icon} from '~/components/editorial/Icon';
import {BRAND_NAME, CONTACT, IMAGES, OFFICES, SOCIAL} from '~/lib/site';

/**
 * Contact (Stitch "MOUKALA | Refined Contact Experience").
 *
 * The Storefront API has no contact-form endpoint, so "Submit Request" opens
 * an email to CONTACT.email with the form's fields. Replace sendByEmail with
 * a form service or Shopify Forms when one is chosen.
 */
export const meta: Route.MetaFunction = () => [
  {title: `${BRAND_NAME} | Connect With a Curator`},
  {
    name: 'description',
    content:
      'Our specialists are ready to help you craft a narrative journey through the heart of the Maghreb.',
  },
];

const INTERESTS = [
  'Desert Expeditions',
  'Coastal Retreats',
  'High Atlas Trekking',
  'Urban Discoveries',
  'General Inquiry',
];

const FAQ = [
  {
    q: 'How far in advance should I book?',
    a: 'For a fully curated private journey, we recommend initiating the conversation at least 4 to 6 months prior to your desired departure. This allows us to secure exclusive desert encampments and the finest riad suites.',
  },
  {
    q: 'Do you provide private air transport?',
    a: `Yes, ${BRAND_NAME} partners with premier charter services for regional flights between Marrakech, Tangier, and the deep Sahara, significantly reducing travel time between remote locations.`,
  },
  {
    q: 'Can the itinerary be adjusted during the trip?',
    a: 'Each journey includes a dedicated 24/7 concierge. While core logistics are fixed, your curator can facilitate spontaneous changes to daily activities, dining experiences, or local explorations based on your mood.',
  },
];

function sendByEmail(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const field = (name: string) => String(form.get(name) ?? '').trim();
  const body = [
    `Name: ${field('name')}`,
    `Email: ${field('email')}`,
    `Phone: ${field('phone')}`,
    `Primary interest: ${field('interest')}`,
    '',
    field('message'),
  ].join('\n');
  window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(
    `Consultation request — ${field('name')}`,
  )}&body=${encodeURIComponent(body)}`;
}

export default function Contact() {
  const social = [
    {label: 'Instagram', href: SOCIAL.instagram},
    {label: 'Vimeo', href: SOCIAL.vimeo},
    {label: 'Pinterest', href: SOCIAL.pinterest},
  ];
  return (
    <div className="pt-48 pb-stack-lg">
      <header className="hero-stagger mx-auto mb-24 max-w-screen-xl px-6 text-center md:px-12">
        <span className="mb-6 block font-label text-[12px] font-bold tracking-[0.4em] text-secondary uppercase">
          Personal Consultation
        </span>
        <h1 className="mb-8 font-headline text-5xl leading-tight text-on-background md:text-7xl">
          Connect With a Curator
        </h1>
        <p className="mx-auto max-w-2xl font-body text-xl text-stone-600 italic">
          Our specialists are ready to help you craft a narrative journey
          through the heart of the Maghreb.
        </p>
      </header>

      <section className="mx-auto mb-stack-lg grid max-w-[1440px] grid-cols-1 px-6 md:px-12 lg:grid-cols-2 lg:gap-gutter">
        <div className="relative h-[480px] overflow-hidden md:h-[600px] lg:h-[800px]" data-reveal="image">
          <img
            src={IMAGES.contactCourtyard}
            alt="Sun-drenched courtyard"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/10" />
          <p className="absolute bottom-12 left-12 z-10 font-label text-[11px] font-bold tracking-[0.2em] text-white uppercase">
            The Medina Sanctuary
          </p>
        </div>

        <div className="flex flex-col justify-center bg-surface-paper p-8 md:p-12 lg:p-24">
          <form className="space-y-12" onSubmit={sendByEmail}>
            <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="field-label mb-4">Full Name</label>
                <input id="contact-name" name="name" type="text" required autoComplete="name" placeholder="Elias Vance" className="field" />
              </div>
              <div>
                <label htmlFor="contact-email" className="field-label mb-4">Email Address</label>
                <input id="contact-email" name="email" type="email" required autoComplete="email" placeholder="elias@domain.com" className="field" />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
              <div>
                <label htmlFor="contact-phone" className="field-label mb-4">Phone Number</label>
                <input id="contact-phone" name="phone" type="tel" autoComplete="tel" placeholder="+1 (555) 000-0000" className="field" />
              </div>
              <div>
                <label htmlFor="contact-interest" className="field-label mb-4">Primary Interest</label>
                <div className="relative">
                  <select id="contact-interest" name="interest" className="field cursor-pointer pr-8 text-stone-900">
                    {INTERESTS.map((i) => (
                      <option key={i}>{i}</option>
                    ))}
                  </select>
                  <Icon name="expand_more" className="pointer-events-none absolute top-1/2 right-0 -translate-y-1/2 text-stone-400" />
                </div>
              </div>
            </div>
            <div>
              <label htmlFor="contact-message" className="field-label mb-4">Message</label>
              <textarea
                id="contact-message"
                name="message"
                rows={1}
                required
                placeholder="Describe your vision for the perfect Moroccan escape..."
                className="field field-sizing-content min-h-10 resize-none"
              />
            </div>
            <div className="pt-8">
              <button type="submit" className="btn btn-primary px-12 text-[11px] tracking-[0.2em]">
                Submit Request
              </button>
            </div>
          </form>
          <div className="mt-24 flex flex-wrap items-center gap-x-8 gap-y-4">
            <span className="font-label text-[11px] font-bold tracking-widest text-stone-400 uppercase">
              Find Us On
            </span>
            <div className="flex gap-8">
              {social.map((s) =>
                s.href ? (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label text-[11px] font-bold tracking-widest text-stone-900 uppercase transition-colors hover:text-secondary"
                  >
                    {s.label}
                  </a>
                ) : (
                  <span key={s.label} className="font-label text-[11px] font-bold tracking-widest text-stone-900 uppercase">
                    {s.label}
                  </span>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface-container-low py-32">
        <div className="container-narrow grid grid-cols-1 gap-16 lg:grid-cols-12">
          <div className="lg:col-span-4" data-reveal>
            <h2 className="mb-8 font-headline text-4xl">Global Presence</h2>
            <p className="font-body leading-relaxed text-stone-600">
              Our team operates between the ancient walls of Marrakech and our
              international hubs to ensure a seamless bridge between worlds.
            </p>
          </div>
          {OFFICES.map((office) => (
            <div key={office.label} className="border-stone-200 lg:col-span-4 lg:border-l lg:pl-12" data-reveal>
              <p className="mb-8 font-label text-[11px] font-bold tracking-widest text-secondary uppercase">
                {office.label}
              </p>
              <address className="mb-8 font-body text-2xl leading-tight text-stone-900 not-italic">
                {office.lines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
              <a href={`tel:${office.phone.replace(/[^\d+]/g, '')}`} className="font-body text-stone-600 hover:text-secondary">
                {office.phone}
              </a>
            </div>
          ))}
        </div>
      </section>

      <section className="container-narrow grid grid-cols-1 gap-16 py-32 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="mb-6 font-headline text-5xl">Frequently Asked</h2>
          <p className="font-body text-stone-600">Essential knowledge for your private journey.</p>
        </div>
        <div className="space-y-16 lg:col-span-8 lg:space-y-24">
          {FAQ.map((item) => (
            <div key={item.q} className="space-y-6" data-reveal>
              <h3 className="font-headline text-3xl text-stone-900 md:text-4xl">{item.q}</h3>
              <p className="max-w-3xl font-body text-lg leading-relaxed text-stone-600">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
