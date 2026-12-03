import React, { useState } from 'react';
import { Phone, Menu, X, Sparkles, Droplets, FileText, ChevronDown } from 'lucide-react';
import { BUSINESS_INFO, BRAND_ASSETS } from '../data/content';
import { useAdmin } from '../context/AdminContext';
import { PagePath, navigateToPage } from '../utils/routes';

interface NavbarProps {
  currentPath?: PagePath;
  onNavigate?: (path: PagePath) => void;
  onOpenEstimate: () => void;
  onOpenPropertyManagement: () => void;
  onOpenFlyer?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPath = '/',
  onNavigate,
  onOpenEstimate,
  onOpenPropertyManagement,
  onOpenFlyer
}) => {
  const { businessSettings } = useAdmin();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  const handleNav = (e: React.MouseEvent, path: PagePath) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
    if (onNavigate) {
      onNavigate(path);
    } else {
      navigateToPage(path);
    }
  };

  return (
    <>
      {/* Top Announcement Bar (optional / toggled via Admin) */}
      {businessSettings.announcementEnabled && (
        <aside
          aria-label="Service Notice"
          className="bg-[#2B1D16] text-[#FAF7F2] text-xs font-semibold py-2 px-4 border-b border-[#4A3226]"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="w-2 h-2 rounded-full bg-[#D9B87E] shrink-0 animate-pulse" />
              <span className="truncate text-[#F3ECE1]">
                {businessSettings.announcementText}
              </span>
            </div>
            <div className="hidden md:flex items-center gap-4 text-[#D6C7B8] text-[11px] shrink-0 font-medium">
              <span>Austin, TX & Surrounding Areas</span>
              <span aria-hidden="true" className="text-[#786152]">·</span>
              <span className="text-[#E6C994]">Fast Estimates by Phone or Text</span>
            </div>
          </div>
        </aside>
      )}

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-50 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E6DDD0] shadow-xs">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 lg:gap-6 h-20 sm:h-22">
            
            {/* Zone 1: Crystal Refinishing Official Brand Logo (Horizontal) */}
            <a href="/" onClick={(e) => handleNav(e, '/')} className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
              <div className="relative h-10 w-14 sm:h-11 sm:w-16 overflow-hidden flex items-center justify-center shrink-0">
                <img
                  src={BRAND_ASSETS.logo}
                  alt="Crystal Refinishing Logo Mark"
                  className="w-full h-auto object-cover object-top -mt-0.5 scale-125 group-hover:scale-130 transition-transform"
                />
              </div>
              <div className="flex flex-col tracking-tight text-left">
                <span className="text-xl sm:text-[23px] font-black tracking-tight text-[#2B1D16] leading-none">
                  CRYSTAL
                </span>
                <span className="text-[9px] sm:text-[10px] font-bold tracking-[0.26em] text-[#5C3D2E] leading-tight mt-0.5 sm:mt-1">
                  REFINISHING
                </span>
              </div>
            </a>

            {/* Zone 2: Navigation Links */}
            <nav className="hidden lg:flex items-center gap-5 xl:gap-8 text-sm font-bold text-[#2B1D16]">
              
              {/* 1. Services */}
              <a
                href="/services"
                onClick={(e) => handleNav(e, '/services')}
                className={`hover:text-[#9A723A] transition-colors whitespace-nowrap py-2 ${
                  currentPath === '/services' ? 'text-[#9A723A]' : ''
                }`}
              >
                Services
              </a>

              {/* 2. Pricing */}
              <a
                href="/pricing"
                onClick={(e) => handleNav(e, '/pricing')}
                className={`hover:text-[#9A723A] transition-colors whitespace-nowrap py-2 font-bold flex items-center gap-1.5 ${
                  currentPath === '/pricing' ? 'text-[#9A723A]' : 'text-[#2B1D16]'
                }`}
              >
                <span>Pricing</span>
                <span className="text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-[#F6EFE2] text-[#8A652E] border border-[#E2CFAF]">
                  Save 75%
                </span>
              </a>

              {/* 3. Before & After */}
              <a
                href="/gallery"
                onClick={(e) => handleNav(e, '/gallery')}
                className={`hover:text-[#9A723A] transition-colors whitespace-nowrap py-2 ${
                  currentPath === '/gallery' ? 'text-[#9A723A]' : ''
                }`}
              >
                Before & After
              </a>

              {/* 3. Property Managers */}
              <a
                href="/property-managers"
                onClick={(e) => {
                  e.preventDefault();
                  setMoreMenuOpen(false);
                  onOpenPropertyManagement();
                }}
                className={`hover:text-[#9A723A] transition-colors whitespace-nowrap py-2 ${
                  currentPath === '/property-managers' ? 'text-[#9A723A]' : ''
                }`}
              >
                Property Managers
              </a>

              {/* 4. Why Us */}
              <a
                href="/why-us"
                onClick={(e) => handleNav(e, '/why-us')}
                className={`hover:text-[#9A723A] transition-colors whitespace-nowrap py-2 ${
                  currentPath === '/why-us' ? 'text-[#9A723A]' : ''
                }`}
              >
                Why Us
              </a>

              {/* 5. Contact */}
              <a
                href="/contact"
                onClick={(e) => handleNav(e, '/contact')}
                className={`hover:text-[#9A723A] transition-colors whitespace-nowrap py-2 ${
                  currentPath === '/contact' ? 'text-[#9A723A]' : ''
                }`}
              >
                Contact
              </a>

              {/* 6. More Dropdown */}
              <div 
                className="relative"
                onMouseEnter={() => setMoreMenuOpen(true)}
                onMouseLeave={() => setMoreMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setMoreMenuOpen(!moreMenuOpen)}
                  className="inline-flex items-center gap-1.5 hover:text-[#9A723A] transition-colors py-2 cursor-pointer text-[#2B1D16]"
                >
                  <span>More</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-[#7A6658] transition-transform ${moreMenuOpen ? 'rotate-180 text-[#9A723A]' : ''}`} />
                </button>

                {moreMenuOpen && (
                  <div className="absolute right-0 top-full pt-2 w-60 z-50">
                    <div className="bg-[#FFFDF9] rounded-2xl shadow-xl border border-[#E6DDD0] p-2 animate-in fade-in duration-150">
                      <a
                        href="/reviews"
                        onClick={(e) => handleNav(e, '/reviews')}
                        className="block px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#2B1D16] hover:bg-[#F5EFE4] hover:text-[#5C3D2E] transition-colors"
                      >
                        Customer Reviews (5 ★)
                      </a>
                      <a
                        href="/how-it-works"
                        onClick={(e) => handleNav(e, '/how-it-works')}
                        className="block px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#2B1D16] hover:bg-[#F5EFE4] hover:text-[#5C3D2E] transition-colors"
                      >
                        How It Works (4 Steps)
                      </a>
                      <a
                        href="/about"
                        onClick={(e) => handleNav(e, '/about')}
                        className="block px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#2B1D16] hover:bg-[#F5EFE4] hover:text-[#5C3D2E] transition-colors"
                      >
                        About Us
                      </a>
                      <a
                        href="/faq"
                        onClick={(e) => handleNav(e, '/faq')}
                        className="block px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#2B1D16] hover:bg-[#F5EFE4] hover:text-[#5C3D2E] transition-colors"
                      >
                        Frequently Asked Questions
                      </a>
                      {onOpenFlyer && (
                        <button
                          type="button"
                          onClick={() => {
                            setMoreMenuOpen(false);
                            onOpenFlyer();
                          }}
                          className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#2B1D16] hover:bg-[#F5EFE4] hover:text-[#5C3D2E] transition-colors flex items-center justify-between cursor-pointer"
                        >
                          <span>Official Service Flyer</span>
                          <FileText className="w-3.5 h-3.5 text-[#9A723A]" />
                        </button>
                      )}
                      <a
                        href="/service-area"
                        onClick={(e) => handleNav(e, '/service-area')}
                        className="block px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#2B1D16] hover:bg-[#F5EFE4] hover:text-[#5C3D2E] transition-colors"
                      >
                        Service Areas (Austin Metro)
                      </a>
                    </div>
                  </div>
                )}
              </div>

            </nav>

            {/* Zone 3: Call or Text Action Pill (Cream Button + Walnut Icon) */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {businessSettings.primaryPhoneEnabled !== false && (businessSettings.primaryPhone || BUSINESS_INFO.primaryContact.phone) && (
                <a
                  href={`tel:${(businessSettings.primaryPhone || BUSINESS_INFO.primaryContact.phone).replace(/\D/g, '')}`}
                  className="flex items-center gap-2.5 sm:gap-3 px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-2xl bg-[#F3ECE1] hover:bg-[#EAE0D0] border border-[#E0D2BE] shadow-2xs transition-all group cursor-pointer"
                >
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#5C3D2E] group-hover:bg-[#462D21] flex items-center justify-center text-[#FAF7F2] shrink-0 shadow-xs transition-transform group-hover:scale-105">
                    <Phone className="w-4 h-4 fill-white text-white" />
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-[11px] sm:text-xs font-medium text-[#6B574A] leading-tight">
                      Call or Text {businessSettings.primaryContactName || ''}
                    </span>
                    <span className="text-sm sm:text-base font-extrabold text-[#2B1D16] font-sans tracking-tight leading-tight mt-0.5">
                      {businessSettings.primaryPhone || BUSINESS_INFO.primaryContact.phone}
                    </span>
                  </div>
                </a>
              )}

              {/* Mobile Hamburger Toggle for screens < lg */}
              <div className="flex lg:hidden items-center">
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 rounded-xl text-[#2B1D16] hover:bg-[#F3ECE1] focus:outline-none cursor-pointer"
                  aria-label="Toggle navigation menu"
                >
                  {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#FAF7F2] border-t border-[#E6DDD0] px-4 pt-3 pb-6 space-y-3">
            <nav className="flex flex-col space-y-1.5 text-sm font-semibold text-[#4E3B30]">
              <a
                href="/"
                onClick={(e) => handleNav(e, '/')}
                className="px-3 py-2 rounded-lg hover:bg-[#F3ECE1] text-[#2B1D16] font-bold"
              >
                Home
              </a>
              <a
                href="/services"
                onClick={(e) => handleNav(e, '/services')}
                className="px-3 py-2 rounded-lg hover:bg-[#F3ECE1] text-[#2B1D16] font-bold"
              >
                Our Services
              </a>
              <a
                href="/pricing"
                onClick={(e) => handleNav(e, '/pricing')}
                className="px-3 py-2 rounded-lg hover:bg-[#F3ECE1] text-[#2B1D16] font-bold flex items-center justify-between"
              >
                <span>Transparent Pricing</span>
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#F6EFE2] text-[#8A652E] border border-[#E2CFAF]">
                  From $150
                </span>
              </a>
              <a
                href="/gallery"
                onClick={(e) => handleNav(e, '/gallery')}
                className="px-3 py-2 rounded-lg hover:bg-[#F3ECE1]"
              >
                Before & After Gallery
              </a>
              <a
                href="/property-managers"
                onClick={(e) => handleNav(e, '/property-managers')}
                className="px-3 py-2 rounded-lg hover:bg-[#F3ECE1]"
              >
                Property Management Services
              </a>
              <a
                href="/why-us"
                onClick={(e) => handleNav(e, '/why-us')}
                className="px-3 py-2 rounded-lg hover:bg-[#F3ECE1]"
              >
                Why Choose Crystal Refinishing
              </a>
              <a
                href="/how-it-works"
                onClick={(e) => handleNav(e, '/how-it-works')}
                className="px-3 py-2 rounded-lg hover:bg-[#F3ECE1]"
              >
                How It Works (4 Steps)
              </a>
              <a
                href="/reviews"
                onClick={(e) => handleNav(e, '/reviews')}
                className="px-3 py-2 rounded-lg hover:bg-[#F3ECE1]"
              >
                Customer Reviews (5 ★)
              </a>
              <a
                href="/about"
                onClick={(e) => handleNav(e, '/about')}
                className="px-3 py-2 rounded-lg hover:bg-[#F3ECE1]"
              >
                About Us
              </a>
              <a
                href="/faq"
                onClick={(e) => handleNav(e, '/faq')}
                className="px-3 py-2 rounded-lg hover:bg-[#F3ECE1]"
              >
                Frequently Asked Questions
              </a>
              <a
                href="/service-area"
                onClick={(e) => handleNav(e, '/service-area')}
                className="px-3 py-2 rounded-lg hover:bg-[#F3ECE1]"
              >
                Service Areas (Austin Metro)
              </a>
              {onOpenFlyer && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenFlyer();
                  }}
                  className="px-3 py-2 rounded-lg bg-[#F3ECE1] text-[#5C3D2E] text-left flex items-center gap-2 font-bold"
                >
                  <FileText className="w-4 h-4 text-[#9A723A]" />
                  <span>View Official Service Flyer</span>
                </button>
              )}
              <a
                href="/contact"
                onClick={(e) => handleNav(e, '/contact')}
                className="px-3 py-2 rounded-lg hover:bg-[#F3ECE1]"
              >
                Contact & Free Estimate
              </a>
            </nav>

            <div className="pt-3 border-t border-[#E6DDD0] flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenEstimate();
                }}
                className="w-full py-3 bg-[#5C3D2E] hover:bg-[#462D21] text-[#FAF7F2] font-black rounded-xl text-center shadow-sm text-sm"
              >
                GET A FREE ESTIMATE
              </button>

              <div className="flex flex-col gap-2 pt-1 text-xs font-bold text-center">
                {businessSettings.primaryPhoneEnabled !== false && (businessSettings.primaryPhone || BUSINESS_INFO.primaryContact.phone) && (
                  <a
                    href={`tel:${(businessSettings.primaryPhone || BUSINESS_INFO.primaryContact.phone).replace(/\D/g, '')}`}
                    className="py-2.5 px-3 rounded-lg bg-[#F3ECE1] text-[#2B1D16] border border-[#E0D2BE] flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#9A723A]" />
                    <span>{businessSettings.primaryContactName || 'Akbar'}: {businessSettings.primaryPhone || BUSINESS_INFO.primaryContact.phone}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
