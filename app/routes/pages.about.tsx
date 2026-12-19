import type {Route} from './+types/pages.about';
import {Icon, type IconName} from '~/components/editorial/Icon';
import {BRAND_NAME, IMAGES} from '~/lib/site';

/**
 * About (Stitch "MOUKALA | The Art of the Reveal - Our Story"). Brand copy is
 * the screen's own text.
 *
 * ⚠️ PLACEHOLDER: the three curators (names, bios, photos) and the impact
 * claims ("15% of all booking fees", "certified plastic-free", "74 local
 * communities") come from the mock-up. Edit TEAM and IMPACT below, or set
 * SHOW_TEAM / SHOW_IMPACT to false, before launch.
 */
const SHOW_TEAM = true;
const SHOW_IMPACT = true;

export const meta: Route.MetaFunction = () => [
  {title: `${BRAND_NAME} | The Art of the Reveal`},
  {
    name: 'description',
    content:
      `Rooted in centuries of nomadic tradition and architectural splendor, ${BRAND_NAME} curates private revelations across Morocco.`,
  },
];

const PILLARS: Array<{icon: IconName; title: string; text: string}> = [
  {
    icon: 'auto_awesome',
    title: 'Curation',
    text: 'Every detail is hand-selected to ensure an experience that is unique, intentional, and profoundly personal. We reject the mass-produced in favor of the rare and meticulously crafted moments that define true luxury.',
  },
  {
    icon: 'bed',
    title: 'Comfort',
    text: 'We redefine luxury through the lens of stillness and ease, providing a sanctuary in every destination. Anticipatory service and thoughtful design elements create spaces of absolute refuge and relaxation.',
  },
  {
    icon: 'diversity_3',
    title: 'Connection',
    text: 'Forging deep bonds between our guests and the authentic cultural fabric of the Moroccan landscape. We facilitate meaningful interactions with local artisans, scholars, and communities.',
  },
  {
    icon: 'eco',
    title: 'Care',
    text: 'A holistic commitment to our guests, our local partners, and the delicate ecosystems we inhabit. True hospitality extends beyond the guest to honor the environment and the people who call it home.',
  },
];

const TEAM = [
  {
    name: 'Omar El Fassi',
    role: 'Founder & Lead Historian',
    image: IMAGES.teamOmar,
    bio: "A native of Fez with two decades of experience in archival research and desert exploration. Omar's academic background in North African history brings a profound depth to our cultural itineraries, ensuring every ruin and riad tells its true story.",
  },
  {
    name: 'Laila Mansour',
    role: 'Director of Experience',
    image: IMAGES.teamLaila,
    bio: "Laila specializes in the intersection of traditional hospitality and modern luxury service design. Having managed some of Marrakech's most exclusive boutique properties, she brings an uncompromising eye for detail and guest comfort to every itinerary.",
  },
  {
    name: 'Karim Bennani',
    role: 'Expedition Specialist',
    image: IMAGES.teamKarim,
    bio: 'Our lead mountain guide, Karim ensures every journey into the wild is safe, respectful, and breathtaking. Raised in the High Atlas, his intimate knowledge of hidden valleys and remote Berber villages provides our guests with unprecedented access to the authentic wild.',
  },
];

const IMPACT = {
  points: [
    {
      title: 'Artisan Support',
      text: '15% of all booking fees are directly reinvested into local craft cooperatives across the High Atlas, empowering female weavers and preserving ancient techniques for future generations.',
    },
    {
      title: 'Zero Plastic Path',
      text: 'Our expeditions are certified plastic-free, utilizing traditional water filtration, reusable vessels, and supporting local organic agriculture to minimize our environmental footprint.',
    },
  ],
  stat: {value: '74', label: 'Local Communities Supported'},
};

export default function About() {
  return (
    <>
      <section className="relative flex h-[80vh] min-h-[520px] items-center justify-center overflow-hidden">
        <img
          src={IMAGES.aboutHero}
          alt="Archival Morocco"
          fetchPriority="high"
          className="hero-zoom absolute inset-0 h-full w-full object-cover brightness-50 grayscale"
        />
        <div className="hero-stagger relative z-10 px-4 pt-header text-center">
          <p className="mb-4 font-label text-[11px] tracking-[0.4em] text-white/80 uppercase">
            The Brand
          </p>
          <h1 className="mx-auto max-w-4xl font-headline text-4xl text-white italic md:text-5xl">
            The Art of the Reveal
          </h1>
        </div>
      </section>

      <section className="bg-surface py-stack-lg">
        <div className="container-narrow grid grid-cols-1 items-center gap-12 md:grid-cols-2 md:gap-20">
          <div className="aspect-[4/3] overflow-hidden bg-surface-container-highest" data-reveal="image">
            <img
              src={IMAGES.aboutHeritage}
              alt="Moroccan Architecture"
              loading="lazy"
              className="h-full w-full object-cover grayscale"
            />
          </div>
          <div data-reveal>
            <p className="mb-4 font-label text-[11px] tracking-[0.4em] text-secondary uppercase">
              Lineage
            </p>
            <h2 className="mb-8 font-headline text-headline-md text-primary">Brand Heritage</h2>
            <div className="space-y-6 font-body text-[15px] leading-relaxed text-on-surface-variant">
              <p>
                Rooted in centuries of nomadic tradition and architectural
                splendor, {BRAND_NAME} draws its inspiration from the very dust of
                the Medina and the timeless winds of the Sahara. Our
                foundational ethos was forged by the interplay of light and
                shadow across ancient city walls.
              </p>
              <p>
                Our heritage is not merely a reflection of the past; it is a
                living, breathing testament to the artisans, storytellers, and
                wanderers who have shaped this magnificent landscape. We
                preserve these intricate narratives by seamlessly weaving them
                into the fabric of every bespoke journey we curate.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-outline-variant/10 bg-surface py-stack-lg">
        <div className="container-narrow grid grid-cols-1 gap-16 md:grid-cols-12">
          <div className="md:col-span-4" data-reveal>
            <p className="mb-4 font-label text-[11px] tracking-[0.4em] text-secondary uppercase">
              Our Story
            </p>
            <div className="mt-8 border-l border-secondary pl-8">
              <p className="font-body text-body-lg leading-relaxed text-on-surface italic">
                “Luxury is not the accumulation of things, but the unveiling of
                moments that have existed for centuries.”
              </p>
            </div>
          </div>
          <div
            className="grid grid-cols-1 gap-12 font-body text-[15px] leading-relaxed text-on-surface-variant md:col-span-8 md:grid-cols-2"
            data-reveal
          >
            <div className="space-y-6">
              <p>
                {BRAND_NAME} was born from a quiet afternoon in the shadow of the
                Atlas Mountains. What began as a personal quest to find the
                authentic soul of Morocco evolved into a dedicated collective of
                historians, explorers, and curators. Our mission is simple yet
                profound: to reveal the Morocco that remains hidden from the
                casual traveler.
              </p>
              <p>
                We believe that local expertise is the only true key to
                revelation. Every riad we select, every mountain trail we map,
                and every artisan we partner with is vetted through a lens of
                cultural integrity and quiet sophistication.
              </p>
            </div>
            <div className="space-y-6">
              <p>
                We don&apos;t just provide tours; we curate private revelations
                that resonate with the discerning soul. The brand represents a
                bridge between heritage and modern comfort.
              </p>
              <p>
                We honor the ancient traditions of hospitality while ensuring
                every detail of the contemporary traveler&apos;s needs is met
                with grace and precision. This is our commitment to the land
                and to you.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface-container-low py-stack-lg">
        <div className="container-narrow">
          <div className="mb-24 text-center" data-reveal>
            <p className="mb-4 font-label text-[11px] tracking-[0.4em] text-secondary uppercase">
              Core Pillars
            </p>
            <div className="mx-auto mb-8 h-px w-12 bg-secondary" />
            <p className="mx-auto max-w-2xl font-body text-body-md text-on-surface-variant">
              The foundational principles that guide every decision, from the
              properties we partner with to the trails we choose to traverse.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-gutter md:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((p) => (
              <div
                key={p.title}
                className="flex flex-col items-center bg-surface p-10 text-center lg:p-12"
                data-reveal
              >
                <Icon name={p.icon} className="mb-8 text-3xl text-secondary" />
                <h3 className="mb-6 font-headline text-xl">{p.title}</h3>
                <p className="font-body text-sm leading-relaxed text-on-surface-variant">
                  {p.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {SHOW_TEAM && (
        <section className="bg-surface py-stack-lg">
          <div className="container-narrow">
            <div className="mb-20 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <h2 className="font-headline text-3xl">The Curators</h2>
              <p className="max-w-sm font-body text-sm text-on-surface-variant md:text-right">
                The minds behind the revelations, dedicated to the art of
                Moroccan exploration and seamless hospitality.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-16 md:grid-cols-3">
              {TEAM.map((m) => (
                <div key={m.name} data-reveal>
                  <div className="mb-8 aspect-[4/5] overflow-hidden bg-surface-container-highest">
                    <img src={m.image} alt={m.name} loading="lazy" className="h-full w-full object-cover grayscale" />
                  </div>
                  <h3 className="mb-2 font-headline text-lg">{m.name}</h3>
                  <p className="mb-6 font-label text-[10px] tracking-widest text-secondary uppercase">
                    {m.role}
                  </p>
                  <p className="font-body text-sm leading-relaxed text-on-surface-variant">{m.bio}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {SHOW_IMPACT && (
        <section className="bg-ink py-24 text-white">
          <div className="container-narrow grid grid-cols-1 items-center gap-16 md:grid-cols-2 md:gap-24">
            <div data-reveal>
              <h2 className="mb-8 font-headline text-3xl">Impact &amp; Integrity</h2>
              <p className="mb-12 font-body text-[15px] leading-relaxed text-white/70">
                We believe that a journey only has value if it leaves the land
                and its people better than we found them. Our commitment to
                sustainable tourism is woven into our operational DNA.
              </p>
              <div className="space-y-12">
                {IMPACT.points.map((p, i) => (
                  <div key={p.title} className="flex gap-8">
                    <div className="font-headline text-3xl leading-none text-secondary">
                      {String(i + 1).padStart(2, '0')}
                    </div>
                    <div>
                      <h3 className="mb-3 font-headline text-lg">{p.title}</h3>
                      <p className="font-body text-sm leading-relaxed text-white/60">{p.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative aspect-square" data-reveal="image">
              <img
                src={IMAGES.aboutImpact}
                alt="Local Artisan"
                loading="lazy"
                className="h-full w-full object-cover brightness-75 grayscale"
              />
              <div className="absolute bottom-0 left-0 w-3/4 bg-secondary p-8 md:p-10">
                <p className="font-headline text-4xl text-white">{IMPACT.stat.value}</p>
                <p className="mt-2 font-label text-[10px] font-bold tracking-widest text-white uppercase">
                  {IMPACT.stat.label}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
