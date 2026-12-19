import {Link} from 'react-router';
import {ROUTES} from '~/lib/site';

/**
 * 404 and error page. No Stitch screen covers it, so it reuses the type and
 * buttons of the Contact screen header.
 */
export function ErrorPage({
  status,
  message,
}: {
  status: number;
  message?: string;
}) {
  const notFound = status === 404;
  return (
    <section className="container-narrow flex min-h-[70vh] flex-col items-center justify-center pt-header pb-stack-lg text-center">
      <span className="overline mb-6 block">
        {notFound ? 'Error 404' : `Error ${status}`}
      </span>
      <h1 className="mb-8 font-headline text-5xl leading-tight text-on-background md:text-6xl">
        {notFound ? 'This path is not on our map.' : 'Something went wrong.'}
      </h1>
      <p className="mx-auto mb-12 max-w-2xl font-body text-xl text-stone-600 italic">
        {notFound
          ? 'The page you are looking for has moved or no longer exists.'
          : 'Please try again in a moment.'}
      </p>
      {!notFound && message && import.meta.env.DEV && (
        <pre className="mb-12 max-w-full overflow-x-auto bg-surface-container p-4 text-left font-mono text-sm whitespace-pre-wrap">
          {message}
        </pre>
      )}
      <div className="flex flex-col gap-4 sm:flex-row">
        <Link to="/" className="btn btn-primary">
          Return Home
        </Link>
        <Link to={ROUTES.allJourneys} className="btn btn-outline">
          Explore Journeys
        </Link>
      </div>
    </section>
  );
}
