import {useEffect, useState} from 'react';

/** Distance from the top of the screen at which a section becomes current. */
const ACTIVE_LINE = 200;

/**
 * Sticky section tabs under the journey hero. The section being read is
 * underlined in orange. Same-page links are scrolled by Motion.tsx, so a
 * second click on the same tab still works.
 */
export function SectionNav({
  sections,
}: {
  sections: Array<{id: string; label: string}>;
}) {
  const ids = sections.map((s) => s.id).join(',');
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const all = ids.split(',');
      const passed = all.filter((id) => {
        const el = document.getElementById(id);
        return el && el.getBoundingClientRect().top <= ACTIVE_LINE;
      });
      setActive(passed[passed.length - 1] ?? all[0]);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ids]);

  if (sections.length < 2) return null;

  return (
    <nav
      aria-label="Journey sections"
      className="sticky top-header z-40 hidden border-b md:block border-outline-variant/30 bg-surface/90 backdrop-blur-xl"
    >
      <div className="container-page flex gap-8 overflow-x-auto py-4 [scrollbar-width:none] md:gap-12">
        {sections.map((s) => {
          const current = s.id === active;
          return (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={current ? 'location' : undefined}
              className={`label-sm shrink-0 border-b pb-1 transition-colors ${
                current
                  ? 'border-secondary text-on-surface'
                  : 'border-transparent text-on-surface-variant hover:text-secondary'
              }`}
            >
              {s.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
