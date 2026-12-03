// Tests for the build-time page loader. Run with `npm test`. Every call passes
// its own env, so nothing here reads process.env, and no test leaves 127.0.0.1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { loadContentPage, httpGetText, MAX_RESPONSE_CHARS } from '../lib/page-content.js';
import { pageContentErrors } from '../lib/content-schema.js';

const NAME = 'faculty-affiliates';
const BASE = 'http://directory.example/';

const committed = {
  page: NAME,
  masthead: { eyebrow: 'Committed eyebrow', title: 'Committed title', sub: 'Committed sub' },
  main: [{ type: 'paragraph', text: 'Committed main text' }],
  sidebar: [{ type: 'links', heading: 'Committed links', items: [{ text: 'Home', href: '/' }] }],
};
const published = {
  page: NAME,
  masthead: { eyebrow: 'Published eyebrow', title: 'Published title', sub: 'Published sub' },
  main: [{ type: 'paragraph', text: 'Published main text' }],
  sidebar: [{ type: 'links', heading: 'Published links', items: [{ text: 'Docs', href: '/docs' }] }],
};

function run(options = {}) {
  const logs = [];
  const calls = [];
  const getText = options.getText ?? (async () => ({ status: 200, text: JSON.stringify(published) }));
  const promise = loadContentPage(options.name ?? NAME, {
    env: 'env' in options ? options.env : { HAAG_DIRECTORY_URL: BASE },
    getText: (url, signal) => {
      calls.push({ url, signal });
      return getText(url, signal);
    },
    timeoutMs: options.timeoutMs,
    log: (line) => logs.push(line),
    readCommitted: () => committed,
  });
  return promise.then((result) => ({ result, logs, calls }));
}

const answer = (status, body) => async () => ({
  status,
  text: typeof body === 'string' ? body : JSON.stringify(body),
});

test('without the setting the committed page is used and nothing is requested', async () => {
  const { result, logs, calls } = await run({ env: {} });
  assert.equal(result, committed);
  assert.equal(calls.length, 0);
  assert.deepEqual(logs, [`[pages] ${NAME}: content/${NAME}.json (HAAG_DIRECTORY_URL not set)`]);
});

test('a setting that is not an http(s) URL falls back without a request', async () => {
  for (const value of ['directory.example', 'ftp://directory.example']) {
    const { result, logs, calls } = await run({ env: { HAAG_DIRECTORY_URL: value } });
    assert.equal(result, committed, value);
    assert.equal(calls.length, 0, value);
    assert.match(logs[0], /HAAG_DIRECTORY_URL is not an http\(s\) URL/);
  }
});

test('a valid 200 is used, from the URL built under the base', async () => {
  const { result, logs, calls } = await run();
  assert.equal(calls[0].url.href, 'http://directory.example/api/pages/faculty-affiliates');
  assert.deepEqual(result, published);
  assert.deepEqual(logs, [`[pages] ${NAME}: directory http://directory.example (published)`]);
});

test('a base with a path prefix and userinfo keeps the prefix and never logs the userinfo', async () => {
  const { calls, logs } = await run({ env: { HAAG_DIRECTORY_URL: 'http://user:secret@directory.example/prefix//' } });
  assert.equal(calls[0].url.pathname, '/prefix/api/pages/faculty-affiliates');
  assert.ok(!logs[0].includes('secret'));
});

test('a masthead with only a title keeps the committed eyebrow and sub', async () => {
  const { result } = await run({ getText: answer(200, { ...published, masthead: { title: 'Only title' } }) });
  assert.deepEqual(result.masthead, { eyebrow: 'Committed eyebrow', title: 'Only title', sub: 'Committed sub' });
});

test('no masthead keeps the committed masthead', async () => {
  const { masthead, ...rest } = published;
  const { result } = await run({ getText: answer(200, rest) });
  assert.deepEqual(result.masthead, committed.masthead);
  assert.deepEqual(result.main, published.main);
});

test('an empty column keeps the committed column and the log line says so', async () => {
  const { result, logs } = await run({ getText: answer(200, { ...published, sidebar: [] }) });
  assert.deepEqual(result.sidebar, committed.sidebar);
  assert.deepEqual(result.main, published.main);
  assert.equal(logs.length, 1);
  assert.match(logs[0], /\(published; sidebar from content\/faculty-affiliates\.json\)/);
});

test('a page started empty keeps everything committed', async () => {
  const { result } = await run({ getText: answer(200, { page: NAME, main: [], sidebar: [] }) });
  assert.deepEqual(result, committed);
});

test('404 and 503 fall back with the status in the log line', async () => {
  const notFound = await run({ getText: answer(404, '') });
  assert.equal(notFound.result, committed);
  assert.match(notFound.logs[0], /http:\/\/directory\.example has no published version \(404\)/);
  const down = await run({ getText: answer(503, '') });
  assert.equal(down.result, committed);
  assert.match(down.logs[0], /http:\/\/directory\.example answered HTTP 503/);
});

test('a refused connection falls back', async () => {
  const { result, logs } = await run({
    getText: async () => {
      throw Object.assign(new Error('connect failed'), { code: 'ECONNREFUSED' });
    },
  });
  assert.equal(result, committed);
  assert.match(logs[0], /failed: ECONNREFUSED/);
});

test('a request that never settles falls back at the deadline and is aborted', async () => {
  const { result, logs, calls } = await run({ getText: () => new Promise(() => {}), timeoutMs: 20 });
  assert.equal(result, committed);
  assert.equal(calls[0].signal.aborted, true);
  assert.equal(logs.length, 1);
  assert.match(logs[0], /no answer within 20 ms/);
});

test('invalid answers fall back', async () => {
  const cases = {
    'not json': 'not json',
    'unknown block': { ...published, main: [{ type: 'hologram' }] },
    'javascript href': {
      ...published,
      sidebar: [{ type: 'links', heading: 'Bad', items: [{ text: 'x', href: 'javascript:alert(1)' }] }],
    },
    'wrong page': { ...published, page: 'phd-postdoc' },
  };
  for (const [label, body] of Object.entries(cases)) {
    const { result, logs } = await run({ getText: answer(200, body) });
    assert.equal(result, committed, label);
    assert.equal(logs.length, 1, label);
    assert.match(logs[0], /content\/faculty-affiliates\.json \(/, label);
  }
});

test('pageContentErrors passes a valid page and fails a page-name mismatch', () => {
  assert.deepEqual(pageContentErrors(published, NAME), []);
  assert.deepEqual(pageContentErrors({ ...published, page: 'phd-postdoc' }, NAME), [
    { path: '/page', message: 'must be "faculty-affiliates"' },
  ]);
  assert.deepEqual(pageContentErrors({ ...published, page: 'phd-postdoc' }), []);
});

test('the real httpGetText works against a loopback server', async () => {
  const sockets = new Set();
  const server = http.createServer((req, res) => {
    if (req.url === '/api/pages/faculty-affiliates') {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(published));
    } else if (req.url === '/api/pages/phd-postdoc') {
      res.statusCode = 404;
      res.end('{"error":"not found"}');
    }
    // data-science-research is never answered.
  });
  server.on('connection', (socket) => sockets.add(socket));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const env = { HAAG_DIRECTORY_URL: `http://127.0.0.1:${server.address().port}` };
  try {
    const load = (name) =>
      loadContentPage(name, { env, timeoutMs: 200, log: () => {}, readCommitted: () => committed });
    assert.deepEqual(await load('faculty-affiliates'), published);
    assert.equal(await load('phd-postdoc'), committed);
    assert.equal(await load('data-science-research'), committed);
    assert.equal(typeof httpGetText, 'function');
  } finally {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
});

test('an answer over the size limit falls back instead of failing the build', async () => {
  const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');
    // No Content-Length, so the limit has to catch it while reading.
    res.write('"' + 'x'.repeat(MAX_RESPONSE_CHARS) + '"');
    res.end();
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const lines = [];
  try {
    const got = await loadContentPage('faculty-affiliates', {
      env: { HAAG_DIRECTORY_URL: `http://127.0.0.1:${server.address().port}` },
      timeoutMs: 2000, log: (line) => lines.push(line), readCommitted: () => committed,
    });
    assert.equal(got, committed);
    assert.equal(lines.length, 1);
    assert.match(lines[0], /failed: ETOOLARGE/);
  } finally {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
});
