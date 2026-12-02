// Real Georgia Tech pages for the utility bar and footer links in components/Chrome.jsx.
// Every href here must be an absolute https URL: scripts/test-gt-links.mjs checks it.
export const GT_LINKS = {
  'Georgia Institute of Technology': 'https://www.gatech.edu/',
  'GT Directory': 'https://directory.gatech.edu/',
  'Campus Map': 'https://map.gatech.edu/',
  Directory: 'https://directory.gatech.edu/',
  Employment: 'https://careers.gatech.edu/',
  'Emergency Information': 'https://www.gatech.edu/emergency/',
  Accessibility: 'https://www.gatech.edu/accessibility/',
  'Legal & Privacy Information': 'https://www.gatech.edu/legal/',
  'Human Trafficking Notice': 'https://gbi.georgia.gov/human-trafficking-notice',
  'Title IX / Sexual Misconduct': 'https://eoc.gatech.edu/reporting-options',
};

export function gtLink(label) {
  const href = GT_LINKS[label];
  if (!href) throw new Error(`No Georgia Tech link for "${label}"`);
  return href;
}
