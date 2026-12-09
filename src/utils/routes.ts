export type PagePath =
  | '/'
  | '/services'
  | '/pricing'
  | '/gallery'
  | '/property-managers'
  | '/why-us'
  | '/how-it-works'
  | '/reviews'
  | '/about'
  | '/faq'
  | '/contact'
  | '/service-area';

export const VALID_PATHS: ReadonlySet<string> = new Set<PagePath>([
  '/',
  '/services',
  '/pricing',
  '/gallery',
  '/property-managers',
  '/why-us',
  '/how-it-works',
  '/reviews',
  '/about',
  '/faq',
  '/contact',
  '/service-area',
]);

export const PAGE_TITLES: Record<PagePath, string> = {
  '/': 'Crystal Refinishing | Professional Bathtub Refinishing in Austin, TX',
  '/services': 'Refinishing Services | Crystal Refinishing Austin, TX',
  '/pricing': 'Transparent Pricing & Cost Comparison | Crystal Refinishing',
  '/gallery': 'Before & After Gallery | Crystal Refinishing Austin, TX',
  '/property-managers': 'Property Management & Rental Refinishing | Crystal Refinishing',
  '/why-us': 'Why Choose Crystal Refinishing | Pour-On Advantage',
  '/how-it-works': 'How It Works (4-Step Process) | Crystal Refinishing',
  '/reviews': 'Customer Reviews | Crystal Refinishing Austin, TX',
  '/about': 'About Us | Crystal Refinishing Austin, TX',
  '/faq': 'Frequently Asked Questions | Crystal Refinishing Austin, TX',
  '/contact': 'Contact & Free Estimate | Crystal Refinishing Austin, TX',
  '/service-area': 'Austin Metro Service Areas | Crystal Refinishing',
};

export const SITE_URL = 'https://crystalrefinishing.com';

export const PAGE_DESCRIPTIONS: Record<PagePath, string> = {
  '/': 'Bathtub, shower base, sink and countertop refinishing in Austin, TX. Like-new finish without the cost of replacement. Call or text 512-905-5823 for a free estimate.',
  '/services': 'Bathtub reglazing, shower base, sink, tile and countertop refinishing in Austin, TX. See starting prices and what is included.',
  '/pricing': 'Bathtub reglazing, shower base, sink, chip repair, fiberglass tub and tile refinishing prices in Austin, TX. Free estimates by phone or text.',
  '/gallery': 'Before and after photos of bathtub, shower and sink refinishing projects by Crystal Refinishing in the Austin area.',
  '/property-managers': 'Fast-turnaround bathtub and surface refinishing for apartment complexes, rentals and property managers in Austin, TX.',
  '/why-us': 'Why Austin homeowners and property managers choose Crystal Refinishing: careful prep, durable pour-on coating and clear pricing.',
  '/how-it-works': 'How bathtub refinishing works: request an estimate, surface assessment, prep and refinish, ready to use in about 24 hours.',
  '/reviews': 'Customer reviews of Crystal Refinishing, bathtub and bathroom surface refinishing in Austin, TX.',
  '/about': 'About Crystal Refinishing, a bathtub and bathroom surface refinishing company serving Austin, TX and surrounding areas.',
  '/faq': 'Answers to common questions about bathtub refinishing: durability, cure time, odor, cleaning and warranty.',
  '/contact': 'Request a free bathtub or bathroom refinishing estimate in Austin, TX. Call or text 512-905-5823 or send photos online.',
  '/service-area': 'Crystal Refinishing serves Austin, Round Rock, Cedar Park, Pflugerville, Georgetown, Leander, Lakeway, Buda, Kyle and nearby areas.',
};

/** /services shows the same content as /pricing, so both point search engines at /pricing. */
export function canonicalUrl(path: PagePath): string {
  const target = path === '/services' ? '/pricing' : path;
  return target === '/' ? `${SITE_URL}/` : `${SITE_URL}${target}`;
}

function setMeta(selector: string, attr: 'content' | 'href', value: string): void {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

/** Keeps title, description, canonical and social tags in step with the current page. */
export function applyPageMeta(path: PagePath): void {
  const title = PAGE_TITLES[path] || PAGE_TITLES['/'];
  const description = PAGE_DESCRIPTIONS[path] || PAGE_DESCRIPTIONS['/'];
  const url = canonicalUrl(path);
  document.title = title;
  setMeta('meta[name="description"]', 'content', description);
  setMeta('link[rel="canonical"]', 'href', url);
  setMeta('meta[property="og:url"]', 'content', url);
  setMeta('meta[property="og:title"]', 'content', title);
  setMeta('meta[property="og:description"]', 'content', description);
  setMeta('meta[name="twitter:title"]', 'content', title);
  setMeta('meta[name="twitter:description"]', 'content', description);
}

export function normalizePagePath(pathname: string): PagePath {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (VALID_PATHS.has(clean)) {
    return clean as PagePath;
  }
  return '/';
}

export function navigateToPage(path: PagePath): void {
  const current = window.location.pathname.replace(/\/+$/, '') || '/';
  if (current !== path) {
    window.history.pushState(null, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
