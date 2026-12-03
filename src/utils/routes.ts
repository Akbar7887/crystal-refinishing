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
  '/reviews': 'Verified Austin Customer Reviews | Crystal Refinishing',
  '/about': 'About Us | Crystal Refinishing Austin, TX',
  '/faq': 'Frequently Asked Questions | Crystal Refinishing Austin, TX',
  '/contact': 'Contact & Free Estimate | Crystal Refinishing Austin, TX',
  '/service-area': 'Austin Metro Service Areas | Crystal Refinishing',
};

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
