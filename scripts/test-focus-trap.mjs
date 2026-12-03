// Tests for the project dialog's Tab wrap. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trapTabTarget } from '../lib/focus-trap.js';

test('Tab on the last control wraps to the first', () => {
  assert.equal(trapTabTarget(4, 3, false), 0);
});

test('Shift+Tab on the first control wraps to the last', () => {
  assert.equal(trapTabTarget(4, 0, true), 3);
});

test('Tab in the middle is left to the browser', () => {
  assert.equal(trapTabTarget(4, 1, false), null);
  assert.equal(trapTabTarget(4, 2, true), null);
});

test('focus outside the dialog is pulled back in', () => {
  assert.equal(trapTabTarget(4, -1, false), 0);
  assert.equal(trapTabTarget(4, -1, true), 3);
});

test('a dialog with one control keeps focus on it', () => {
  assert.equal(trapTabTarget(1, 0, false), 0);
  assert.equal(trapTabTarget(1, 0, true), 0);
});

test('an empty dialog does nothing', () => {
  assert.equal(trapTabTarget(0, -1, false), null);
});
