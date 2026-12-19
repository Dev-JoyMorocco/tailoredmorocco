/**
 * Long-form page (Shopify pages and policies). No Stitch screen covers it, so
 * it reuses the Contact screen's header type and the reading lane width.
 */
export function TextPage({
  overline,
  title,
  html,
  children,
}: {
  overline?: string;
  title: string;
  html?: string;
  children?: React.ReactNode;
}) {
  return (
    <article className="container-narrow pt-48 pb-stack-lg">
      <header className="hero-stagger mx-auto mb-20 max-w-3xl text-center">
        {overline && (
          <span className="mb-6 block font-label text-[12px] font-bold tracking-[0.4em] text-secondary uppercase">
            {overline}
          </span>
        )}
        <h1 className="font-headline text-4xl leading-tight text-on-background md:text-6xl">
          {title}
        </h1>
      </header>
      <div className="mx-auto max-w-3xl">
        {html && (
          <div className="prose-editorial text-lg" dangerouslySetInnerHTML={{__html: html}} />
        )}
        {children}
      </div>
    </article>
  );
}
