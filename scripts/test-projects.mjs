// Tests for the list of projects the explorer shows. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPublicProjects } from '../lib/projects.js';

test('shows public projects only, and never a Proposed one', () => {
  const shown = buildPublicProjects([
    { id: 'zz-running', name: 'Running', status: 'Active', visibility: 'public' },
    { id: 'zz-hidden', name: 'Hidden', status: 'Active', visibility: 'private' },
    { id: 'zz-idea', name: 'An idea', status: 'Proposed', visibility: 'public' },
  ]);
  assert.deepEqual(shown.map((p) => p.id), ['zz-running']);
});
