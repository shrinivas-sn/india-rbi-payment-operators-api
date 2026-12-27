import { GUIDES } from './guidesData.js';
import { SITE_NAME } from './site.js';

const PAGES = {
  '/': {
    title: `${SITE_NAME}: authorised list as JSON`,
    description: 'Free, keyless API: search the payment companies authorised by RBI, cancelled and revoked ones, and payment aggregator applications.',
  },
  '/docs': {
    title: `API Docs | ${SITE_NAME}`,
    description: 'Endpoint reference, parameters, error codes and curl examples for the India RBI Payment Operators API.',
  },
  '/playground': {
    title: `API Playground | ${SITE_NAME}`,
    description: 'Try live requests: look up a payment company, list aggregator applications or see the types of payment system.',
  },
  '/guides': {
    title: `Guides | ${SITE_NAME}`,
    description: 'How to check a payment aggregator, what in-principle approval means, and which companies lost their RBI authorisation.',
  },
  '/status': {
    title: `Status & Coverage | ${SITE_NAME}`,
    description: 'What the two RBI lists cover, the date of each list, the number of rows by status, and the known gaps.',
  },
  '/about': {
    title: `About & Contact | ${SITE_NAME}`,
    description: 'Why the India RBI Payment Operators API exists, where its data comes from, who maintains it and how to report issues.',
  },
  '/404': {
    title: `Page Not Found | ${SITE_NAME}`,
    description: 'The requested page does not exist on the India RBI Payment Operators API.',
  },
};

export function metaForPath(route) {
  if (PAGES[route]) return PAGES[route];
  if (route.startsWith('/guides/')) {
    const id = route.slice('/guides/'.length);
    const guide = GUIDES.find((g) => g.id === id);
    if (guide) return { title: guide.shortTitle, description: guide.summary, guide };
  }
  return PAGES['/404'];
}
