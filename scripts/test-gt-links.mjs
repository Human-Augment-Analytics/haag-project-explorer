// Tests for the Georgia Tech links in the site chrome. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GT_LINKS, gtLink } from '../lib/gt-links.js';

test('every chrome link is a real https URL, never a # placeholder', () => {
  for (const [label, href] of Object.entries(GT_LINKS)) {
    assert.match(href, /^https:\/\/[a-z0-9.-]+\.[a-z]+\//, label);
  }
});

test('an unknown label fails loudly instead of rendering a dead link', () => {
  assert.throws(() => gtLink('Not a link'), /No Georgia Tech link/);
});
