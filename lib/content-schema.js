// Validates a program page against content/blocks.schema.json. Shared by
// scripts/validate-content.mjs (committed files) and lib/page-content.js
// (pages published in the directory).
import Ajv2020 from 'ajv/dist/2020.js';
import schema from '../content/blocks.schema.json' with { type: 'json' };

const validate = new Ajv2020({ allErrors: true, strict: false }).compile(schema);

// Returns [] when the page is valid, else [{ path, message }]. When `name` is
// given, the page's own "page" key must match it, as the directory requires
// when it publishes.
export function pageContentErrors(data, name) {
  const errors = [];
  if (!validate(data)) {
    for (const e of validate.errors) {
      errors.push({ path: e.instancePath || '', message: e.message });
    }
  }
  if (name && data && typeof data === 'object' && 'page' in data && data.page !== name) {
    errors.push({ path: '/page', message: `must be "${name}"` });
  }
  return errors;
}
