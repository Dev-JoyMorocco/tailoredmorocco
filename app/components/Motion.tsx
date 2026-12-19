import {useEffect} from 'react';
import type Lenis from 'lenis';

/**
 * Site-wide motion. Timings and keyframes: "Motion" in styles/tailwind.css.
 *
 * - Add `data-reveal` to any element to fade it up when it scrolls into view
 *   (`data-reveal="image"` uncovers it instead). Elements that appear together
 *   are staggered automatically.
 * - Same-page links (`#section`) scroll smoothly.
 * - Mouse-wheel scrolling glides (Lenis). Touch scrolling stays native, and
 *   Lenis turns itself off for reduced motion.
 *
 * Content is only hidden after this script runs, and only below the screen, so
 * it stays visible without JavaScript. Reduced motion is handled in the CSS.
 */
export function Motion() {
  useEffect(() => startReveals(), []);
  useEffect(() => startSmoothAnchors(), []);
  useEffect(() => startSmoothWheel(), []);
  return null;
}

const MAX_STAGGER_STEPS = 5;

function startReveals() {
  if (!('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach((entry, i) => {
          const el = entry.target as HTMLElement;
          el.style.setProperty(
            '--reveal-step',
            String(Math.min(i, MAX_STAGGER_STEPS)),
          );
          el.dataset.revealState = 'visible';
          observer.unobserve(el);
        });
    },
    {rootMargin: '0px 0px -8% 0px'},
  );

  const scan = () => {
    const found = document.querySelectorAll<HTMLElement>(
      '[data-reveal]:not([data-reveal-state])',
    );
    // Read every position before writing, to avoid repeated layout work.
    const items = Array.from(found, (el) => ({
      el,
      below: el.getBoundingClientRect().top >= window.innerHeight,
    }));
    for (const {el, below} of items) {
      el.dataset.revealState = below ? 'hidden' : 'shown';
      if (below) observer.observe(el);
    }
  };

  scan();
  // New pages and "load more" results. Runs before the browser paints them.
  const mutations = new MutationObserver(scan);
  mutations.observe(document.body, {childList: true, subtree: true});

  return () => {
    mutations.disconnect();
    observer.disconnect();
    document
      .querySelectorAll<HTMLElement>('[data-reveal-state="hidden"]')
      .forEach((el) => delete el.dataset.revealState);
  };
}

/**
 * Scrolls to same-page links. The browser's own hash navigation is skipped
 * because React Router treats it as a page change and can jump back to an
 * older scroll position. The URL is updated without a new history entry.
 */
function startSmoothAnchors() {
  const onClick = (event: MouseEvent) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    const link = (event.target as Element | null)?.closest?.('a[href^="#"]');
    const hash = link?.getAttribute('href') ?? '';
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;

    event.preventDefault();
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    window.history.replaceState(window.history.state, '', hash);
    // Move keyboard focus too, as a normal section link would.
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus({preventScroll: true});
    target.scrollIntoView({behavior: reduced ? 'auto' : 'smooth'});
  };

  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}

function startSmoothWheel() {
  let lenis: Lenis | undefined;
  let cancelled = false;

  void import('lenis')
    .then(({default: LenisScroll}) => {
      if (cancelled) return;
      lenis = new LenisScroll({
        autoRaf: true,
        lerp: 0.1, // lower = longer glide
        // The side drawers scroll on their own.
        prevent: (node) => node.classList.contains('overlay'),
      });
    })
    // Without Lenis the browser's normal scrolling still works.
    .catch(() => undefined);

  // Drop leftover glide so it can't move the next page or section.
  const settle = () => {
    lenis?.stop();
    lenis?.start();
  };
  const onClick = (event: MouseEvent) => {
    if ((event.target as Element | null)?.closest?.('a[href]')) settle();
  };
  document.addEventListener('click', onClick, true);
  window.addEventListener('popstate', settle);

  return () => {
    cancelled = true;
    document.removeEventListener('click', onClick, true);
    window.removeEventListener('popstate', settle);
    lenis?.destroy();
  };
}
