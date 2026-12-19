// Thin wrapper around `shopify store execute`. Uses CLI 5.1.0 from the npx
// cache: the project's CLI (3.93.2) has no `store` commands, and 5.1.0 holds
// the stored store sessions.
import {execFileSync} from 'node:child_process';

/** "marruecosatumedida" store (its myshopify domain). */
export const SOURCE_STORE = 'marruecosatumedida-d6cyh0r0.myshopify.com';
export const TARGET_STORE = 'tailoredmorocco-1uruhdke.myshopify.com'; // tailoredmorocco.myshopify.com redirects here

export function gql(store, query, variables, {mutation = false} = {}) {
  const args = ['--offline', '@shopify/cli@5.1.0', 'store', 'execute', '--store', store, '--json', '--no-color', '--no-input', '--query', query];
  if (variables) args.push('--variables', JSON.stringify(variables));
  if (mutation) args.push('--allow-mutations');
  let out;
  try {
    out = execFileSync('npx', args, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024});
  } catch (err) {
    // With --json the CLI reports GraphQL/auth errors on stdout, not stderr.
    const clean = (x) => String(x ?? '').split('\n')
      .filter((l) => !l.includes('"type":"progress"')).join('\n').trim();
    throw new Error(
      `store execute failed on ${store} (exit ${err.status ?? '?'}, signal ${err.signal ?? 'none'})\n` +
      `stdout: ${clean(err.stdout).slice(0, 1500)}\nstderr: ${clean(err.stderr).slice(-800)}`,
    );
  }
  const parsed = JSON.parse(out);
  if (parsed.errors?.length) throw new Error(JSON.stringify(parsed.errors));
  return parsed.data ?? parsed;
}

/** Follow `pageInfo` cursors for a connection at `path` (e.g. "products"). */
export function paginate(store, query, path, variables = {}) {
  const all = [];
  let after = null;
  do {
    const data = gql(store, query, {...variables, after});
    const conn = path.split('.').reduce((o, k) => o[k], data);
    all.push(...conn.nodes);
    after = conn.pageInfo.hasNextPage ? conn.pageInfo.endCursor : null;
  } while (after);
  return all;
}
