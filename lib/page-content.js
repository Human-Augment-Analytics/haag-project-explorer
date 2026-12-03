// Loads the text of a program page at build time. When HAAG_DIRECTORY_URL is
// set, the published version from the HAAG Directory (GET /api/pages/<page>)
// is used if it answers 200 and passes content/blocks.schema.json. In every
// other case the committed content/<page>.json is used, and a directory
// problem never fails or hangs the build.
//
// This module uses node:http(s) and not fetch() on purpose:
// - During `next build`, Next's patched fetch stores a plain GET in
//   .next/cache/fetch-cache and reuses it in later builds of the same
//   checkout without asking again (isImplicitBuildTimeCache in
//   node_modules/next/dist/server/lib/patch-fetch.js, file-system-cache.js,
//   and docs/01-app/02-guides/caching-without-cache-components.md).
// - `cache: 'no-store'` or `revalidate: 0` makes the route dynamic, and
//   `output: 'export'` cannot build a dynamic route.
// node:http(s) avoids both, so the routes stay static with no `dynamic` or
// `fetchCache` exports.
import http from 'node:http';
import https from 'node:https';
import { getContentPage } from './data.js';
import { pageContentErrors } from './content-schema.js';

export const DIRECTORY_TIMEOUT_MS = 3500;
// The directory refuses pages over 256 KB, so anything near this is not a page.
export const MAX_RESPONSE_CHARS = 1024 * 1024;

const tooLarge = () => Object.assign(new Error('response too large'), { code: 'ETOOLARGE' });

export function httpGetText(url, signal) {
  return new Promise((resolve, reject) => {
    const get = url.protocol === 'https:' ? https.get : http.get;
    const req = get(url, { headers: { Accept: 'application/json' }, signal }, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        resolve({ status: res.statusCode, text: '' });
        return;
      }
      if (Number(res.headers['content-length']) > MAX_RESPONSE_CHARS) {
        req.destroy(tooLarge());
        return;
      }
      res.setEncoding('utf8');
      let text = '';
      res.on('data', (chunk) => {
        text += chunk;
        // A runaway answer would otherwise grow until the string or the build's memory gives out.
        if (text.length > MAX_RESPONSE_CHARS) req.destroy(tooLarge());
      });
      res.on('end', () => resolve({ status: 200, text }));
      res.on('error', reject);
    });
    req.on('error', reject);
  });
}

// A page published with an empty column or no masthead keeps the committed
// version of that part, as blocks.schema.json describes.
export function withCommittedFallbacks(published, committed) {
  return {
    ...published,
    masthead: { ...committed.masthead, ...published.masthead },
    main: published.main.length ? published.main : committed.main,
    sidebar: published.sidebar.length ? published.sidebar : committed.sidebar,
  };
}

export async function loadContentPage(
  name,
  {
    env = process.env,
    getText = httpGetText,
    timeoutMs = DIRECTORY_TIMEOUT_MS,
    log = console.log,
    readCommitted = getContentPage,
  } = {},
) {
  const committed = readCommitted(name);
  const file = `content/${name}.json`;
  const fallback = (reason) => {
    log(`[pages] ${name}: ${file} (${reason})`);
    return committed;
  };

  const raw = String(env.HAAG_DIRECTORY_URL ?? '').trim();
  if (!raw) return fallback('HAAG_DIRECTORY_URL not set');

  let base;
  try {
    base = new URL(raw.replace(/\/+$/, '') + '/');
  } catch {
    return fallback('HAAG_DIRECTORY_URL is not an http(s) URL');
  }
  if (base.protocol !== 'http:' && base.protocol !== 'https:') {
    return fallback('HAAG_DIRECTORY_URL is not an http(s) URL');
  }
  const origin = base.origin;

  try {
    const url = new URL('api/pages/' + name, base);
    const controller = new AbortController();
    let timer;
    const deadline = new Promise((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(Object.assign(new Error('timeout'), { haagTimeout: true }));
      }, timeoutMs);
    });
    let answer;
    try {
      answer = await Promise.race([getText(url, controller.signal), deadline]);
    } catch (error) {
      if (error && error.haagTimeout) {
        return fallback(`${origin} gave no answer within ${timeoutMs} ms`);
      }
      return fallback(`${origin} failed: ${error?.code || error?.message || error}`);
    } finally {
      clearTimeout(timer);
    }

    if (answer.status === 404) return fallback(`${origin} has no published version (404)`);
    if (answer.status !== 200) return fallback(`${origin} answered HTTP ${answer.status}`);

    let data;
    try {
      data = JSON.parse(answer.text);
    } catch {
      return fallback(`${origin} sent invalid JSON`);
    }
    const errors = pageContentErrors(data, name);
    if (errors.length) {
      const first = errors[0];
      return fallback(
        `${origin} sent content that fails content/blocks.schema.json: ${first.path} ${first.message}`,
      );
    }

    const merged = withCommittedFallbacks(data, committed);
    const kept = ['main', 'sidebar'].filter((col) => !data[col].length);
    log(
      `[pages] ${name}: directory ${origin} (published${
        kept.length ? `; ${kept.join(' and ')} from ${file}` : ''
      })`,
    );
    return merged;
  } catch (error) {
    return fallback(`${origin} failed: ${error?.code || error?.message || error}`);
  }
}
