import {data} from 'react-router';
import type {Route} from './+types/$';
import {ErrorPage} from '~/components/editorial/ErrorPage';
import {BRAND_NAME} from '~/lib/site';

export const meta: Route.MetaFunction = () => [
  {title: `${BRAND_NAME} | Page not found`},
];

/** Unknown URLs: a 404 status, rendered inside the normal header/footer. */
export async function loader() {
  return data(null, {status: 404});
}

export default function CatchAllPage() {
  return <ErrorPage status={404} />;
}
