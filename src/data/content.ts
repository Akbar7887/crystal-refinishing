import heroBathtubImg from '../assets/images/hero_refinished_bathtub_1792552968180.jpg';
import serviceBathtubImg from '../assets/images/service_bathtub_refinishing_1792552969891.jpg';
import serviceShowerImg from '../assets/images/service_shower_base_1792552970456.jpg';
import serviceSinkImg from '../assets/images/service_sink_refinishing_1792552971398.jpg';
import serviceCounterImg from '../assets/images/service_countertop_refinishing_1792552971722.jpg';

import beforeBathtubImg from '../assets/images/before_worn_bathtub_1792552988799.jpg';
import beforeShowerImg from '../assets/images/before_worn_shower_1792552988713.jpg';
import beforeSinkImg from '../assets/images/before_worn_sink_1792552990607.jpg';
import beforeCounterImg from '../assets/images/before_worn_counter_1792552989069.jpg';


/** Web3Forms access key: website inquiries are emailed to the owner. Get one free at web3forms.com. */
export const LEAD_EMAIL_ACCESS_KEY = "4f9fc610-791c-4339-90f2-9be65acd6c4f";

export const GOOGLE_REVIEWS_URL = "https://maps.app.goo.gl/rMPUVU1kNW7fA27y5";

export const BRAND_ASSETS = {
  logo: '/assets/aistudio/AB7A214F-F20A-4601-8968-5E424D83C42F_64cebb11.jpg',
  coverPhoto: '/assets/aistudio/Cover_photo_0c38c054.jpg',
  cardBanner: '/assets/aistudio/card2_12695ae3.jpg',
  flyer: '/assets/aistudio/Flyer_7db2a62c.jpg',
};

export {
  heroBathtubImg,
  serviceBathtubImg,
  serviceShowerImg,
  serviceSinkImg,
  serviceCounterImg,
  beforeBathtubImg,
  beforeShowerImg,
  beforeSinkImg,
  beforeCounterImg
};

export interface RefinishingService {
  id: string;
  title: string;
  category: 'bathtub' | 'shower' | 'sink' | 'countertop';
  tagline: string;
  description: string;
  ctaText: string;
  image: string;
  fallbackImage?: string;
  features: string[];
  startingPrice?: string;
  priceRange?: string;
  replacementCost?: string;
  typicalSavings?: string;
  typicalTime?: string;
  shortDesc?: string;
  fullDesc?: string;
  iconName?: string;
}

export interface BeforeAfterProject {
  id: string;
  category: 'bathtub' | 'shower' | 'sink' | 'countertop' | 'color-change' | 'jacuzzi';
  categoryLabel: string;
  title: string;
  description: string;
  location: string;
  beforeImage: string;
  afterImage: string;
  compositeImage?: string;
  tag?: string;
  transformationHighlights: string[];
}

export const BUSINESS_INFO = {
  name: "Crystal Refinishing",
  legalEntity: "888Stars LLC",
  tagline: "Restore the Shine. Renew Your Tub.",
  headline: "Professional Bathtub Refinishing in Austin, TX",
  subheadline: "Restore Your Bathtub to a Beautiful, Like-New Finish Without the Cost of Replacement.",
  location: "Austin, Texas, USA",
  servingArea: "Austin, Texas & Surrounding Areas",
  logo: BRAND_ASSETS.logo,
  coverPhoto: BRAND_ASSETS.coverPhoto,
  cardBanner: BRAND_ASSETS.cardBanner,
  flyer: BRAND_ASSETS.flyer,
  primaryContact: {
    name: "Akbar",
    phone: "512-905-5823",
    phoneRaw: "5129055823"
  },
  email: "info@crystalrefinishing.com",
  hours: "Monday – Sunday: 8:00 AM – 6:00 PM",
  targetAudiences: [
    "Homeowners",
    "Property management companies",
    "Apartment complex managers",
    "Landlords and rental property owners",
    "Real estate investors",
    "Residential property maintenance companies"
  ]
};

export const REFINISHING_SERVICES: RefinishingService[] = [
  {
    id: "bathtub-refinishing",
    category: "bathtub",
    title: "Bathtub Refinishing",
    tagline: "Smooth, Glossy Enamel Restoration",
    description: "Restore your worn, stained, or outdated bathtub with a fresh, smooth, glossy finish. Refinishing can be an affordable alternative to replacing an existing bathtub.",
    ctaText: "Get a Bathtub Refinishing Estimate",
    image: serviceBathtubImg,
    startingPrice: "$480",
    priceRange: "Starting at $480",
    replacementCost: "$2,500 – $4,000+",
    typicalSavings: "Save up to 75%",
    typicalTime: "3–4 hrs (Ready in 24 hrs)",
    features: [
      "Smooth, high-gloss white or almond finish",
      "Addresses chips, scratches, and mineral discoloration",
      "Preserves existing plumbing and wall surround",
      "Completed in hours, ready for use shortly after curing",
      "Substantial cost savings compared to full demolition"
    ]
  },
  {
    id: "shower-base-refinishing",
    category: "shower",
    title: "Shower Base Refinishing",
    tagline: "Clean, Bright Pan Restoration",
    description: "Refresh the appearance of worn shower bases and restore a clean, bright finish without the expense of full replacement.",
    ctaText: "Get a Shower Base Estimate",
    image: serviceShowerImg,
    startingPrice: "$350",
    priceRange: "Starting at $350",
    replacementCost: "$1,800 – $3,200+",
    typicalSavings: "Save up to 80%",
    typicalTime: "2–3 hrs (Ready in 24 hrs)",
    features: [
      "Ideal for fiberglass, acrylic, and cast iron pans",
      "Restores dingy, hard-to-clean porous floors",
      "Eliminates unsightly yellowing and mineral build-up",
      "Reinforces waterproof surface integrity",
      "Fast turnaround minimizing bathroom downtime"
    ]
  },
  {
    id: "sink-refinishing",
    category: "sink",
    title: "Sink Refinishing",
    tagline: "Porcelain & Vanity Basin Renewal",
    description: "Improve the appearance of worn bathroom sinks with professional refinishing designed to give the surface a fresh, renewed look.",
    ctaText: "Get a Sink Refinishing Estimate",
    image: serviceSinkImg,
    startingPrice: "$200",
    priceRange: "Starting at $200",
    replacementCost: "$500 – $950+",
    typicalSavings: "Save up to 70%",
    typicalTime: "1.5–2 hrs (Ready in 24 hrs)",
    features: [
      "Suitable for pedestal sinks, drop-ins, and undermounts",
      "Repairs small chips, crazing, and dull spots",
      "Matches bathtub sheen for a cohesive bathroom aesthetic",
      "Eliminates the cost of vanity cabinet alterations",
      "Smooth, easy-to-clean sanitary surface"
    ]
  },
  {
    id: "countertop-refinishing",
    category: "countertop",
    title: "Countertop Refinishing",
    tagline: "Modern Surface Renewal Without Replacement",
    description: "Refresh the appearance of suitable worn countertops with a renewed finish as an alternative to replacement.",
    ctaText: "Get a Countertop Estimate",
    image: serviceCounterImg,
    startingPrice: "$260",
    priceRange: "$260 – $390",
    replacementCost: "$1,500 – $3,000+",
    typicalSavings: "Save up to 75%",
    typicalTime: "2–4 hrs (Ready in 24 hrs)",
    features: [
      "Transforms outdated laminate, tile, or cultured marble",
      "Available in modern solid or decorative stone-fleck looks",
      "Seals grout lines and micro-scratches seamlessly",
      "Zero tear-out dust or plumbing re-configuration",
      "Popular choice for apartment turns and rental upgrades"
    ]
  }
];

export interface PricingPlan {
  id: string;
  name: string;
  badge?: string;
  price: string;
  priceSub?: string;
  warranty?: string;
  description: string;
  image?: string;
  replacementCost?: string;
  savings?: string;
  duration?: string;
  cureTime?: string;
  features: string[];
  popular?: boolean;
  serviceId: string;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "pricing-bathtub-reglazing",
    name: "Bathtub Reglazing",
    badge: "Most Popular",
    price: "Starting at $480",
    priceSub: "Standard Tub",
    warranty: "5-Year Warranty",
    image: serviceBathtubImg,
    description: "Smooth, High Gloss, White or Almond Finish",
    replacementCost: "$2,500 – $4,500+",
    savings: "Save up to 75%",
    duration: "3–4 Hours",
    cureTime: "Ready in 24 hrs",
    popular: true,
    serviceId: "bathtub-refinishing",
    features: [
      "Complete surface preparation",
      "Professional grade coating",
      "5 years warranty",
      "7 days service available"
    ]
  },
  {
    id: "pricing-shower-base",
    name: "Shower Base Refinishing",
    badge: "High Demand",
    price: "Starting at $350",
    priceSub: "Per Pan",
    warranty: "5-Year Warranty",
    image: serviceShowerImg,
    description: "Smooth, High Gloss, White or Almond Finish",
    replacementCost: "$1,800 – $3,200+",
    savings: "Save up to 80%",
    duration: "2–3 Hours",
    cureTime: "Ready in 24 hrs",
    popular: false,
    serviceId: "shower-base-refinishing",
    features: [
      "Complete surface preparation",
      "Professional grade coating",
      "5 years warranty",
      "7 days service available"
    ]
  },
  {
    id: "pricing-sink-repair",
    name: "Sink Repair & Refinishing",
    badge: "Affordable Renewal",
    price: "Starting at $200",
    priceSub: "Per Basin",
    warranty: "5-Year Warranty",
    image: serviceSinkImg,
    description: "Smooth, High Gloss, White or Almond Finish",
    replacementCost: "$500 – $950+",
    savings: "Save up to 70%",
    duration: "1.5–2 Hours",
    cureTime: "Ready in 24 hrs",
    popular: false,
    serviceId: "sink-refinishing",
    features: [
      "Complete surface preparation",
      "Professional grade coating",
      "5 years warranty",
      "7 days service available"
    ]
  },
  {
    id: "pricing-chip-repair",
    name: "Chip Repair Service",
    badge: "Fast & Precise",
    price: "Starting at $150",
    priceSub: "Per Spot Repair",
    warranty: "5-Year Warranty",
    image: "/assets/aistudio/2FA870AE-7CED-4E11-A5AE-DA869924D856_259a6e5c.jpg",
    description: "Smooth, High Gloss, White or Almond Finish",
    replacementCost: "Avoid Demolition",
    savings: "Save 90%+",
    duration: "1–2 Hours",
    cureTime: "Fast Curing",
    popular: false,
    serviceId: "bathtub-refinishing",
    features: [
      "Complete surface preparation",
      "Professional grade coating",
      "5 years warranty",
      "7 days service available"
    ]
  },
  {
    id: "pricing-fiberglass-tub",
    name: "Fiberglass Tub Restoration",
    badge: "Pour-On Application",
    price: "Starting at $510",
    priceSub: "Full Restoration",
    warranty: "5-Year Warranty",
    image: heroBathtubImg,
    description: "Smooth, High Gloss, White or Almond Finish",
    replacementCost: "$3,000 – $5,000+",
    savings: "Save up to 75%",
    duration: "3–4 Hours",
    cureTime: "Ready in 24 hrs",
    popular: false,
    serviceId: "bathtub-refinishing",
    features: [
      "Complete surface preparation",
      "Professional grade coating",
      "5 years warranty",
      "7 days service available"
    ]
  },
  {
    id: "pricing-tile-refinishing",
    name: "Tile Refinishing",
    badge: "Full Surround",
    price: "Starting at $950",
    priceSub: "Full Tile Surround",
    warranty: "5-Year Warranty",
    image: serviceBathtubImg,
    description: "Smooth, High Gloss, White or Almond Finish",
    replacementCost: "$4,500 – $7,500+",
    savings: "Save up to 80%",
    duration: "4–6 Hours",
    cureTime: "Ready in 24 hrs",
    popular: false,
    serviceId: "bathtub-refinishing",
    features: [
      "Complete surface preparation",
      "Professional grade coating",
      "5 years warranty",
      "7 days service available"
    ]
  }
];


export const BEFORE_AFTER_GALLERY: BeforeAfterProject[] = [
  {
    id: "ba-bathtub-rust-drain",
    category: "bathtub",
    categoryLabel: "Bathtubs",
    tag: "Rust & Stain Removal",
    title: "Rust-Stained Bathtub Restoration",
    description: "A bathtub with a dark rust streak running to the drain, cleaned, repaired and refinished to a smooth white finish.",
    location: "Austin, TX",
    beforeImage: "/assets/aistudio/3132E4E4-6762-4079-B8DB-B016B0EB4E04_4_5005_c_c9998919.jpg",
    afterImage: "/assets/aistudio/3132E4E4-6762-4079-B8DB-B016B0EB4E04_4_5005_c_c9998919.jpg",
    compositeImage: "/assets/aistudio/3132E4E4-6762-4079-B8DB-B016B0EB4E04_4_5005_c_c9998919.jpg",
    transformationHighlights: [
      "Rust and stains treated before coating",
      "Surface prepared and primed for adhesion",
      "Smooth, glossy white finish"
    ]
  },
  {
    id: "ba-bathtub-peeling-diy",
    category: "bathtub",
    categoryLabel: "Bathtubs",
    tag: "Peeling Coating Removed",
    title: "Peeling Bathtub Coating Strip & Refinish",
    description: "An old coating that was flaking off was stripped, the surface smoothed, and the tub refinished with a new durable coat.",
    location: "Austin, TX",
    beforeImage: "/assets/aistudio/42543BA9-EF08-40FB-B7DE-52AF08EAD003_aa60d8b6.jpg",
    afterImage: "/assets/aistudio/42543BA9-EF08-40FB-B7DE-52AF08EAD003_aa60d8b6.jpg",
    compositeImage: "/assets/aistudio/42543BA9-EF08-40FB-B7DE-52AF08EAD003_aa60d8b6.jpg",
    transformationHighlights: [
      "Failing coating fully removed",
      "Surface sanded smooth",
      "New even finish applied"
    ]
  },
  {
    id: "ba-jacuzzi-pink-modern",
    category: "color-change",
    categoryLabel: "Color Modernization",
    tag: "Pink to White",
    title: "Dated Whirlpool Tub Color Change",
    description: "An outdated pink whirlpool tub refinished in clean white, without removing the tub.",
    location: "Austin, TX",
    beforeImage: "/assets/aistudio/A0C206B3-8E30-4596-9F8C-66BB3876D1C5_efd5e59a.jpg",
    afterImage: "/assets/aistudio/A0C206B3-8E30-4596-9F8C-66BB3876D1C5_efd5e59a.jpg",
    compositeImage: "/assets/aistudio/A0C206B3-8E30-4596-9F8C-66BB3876D1C5_efd5e59a.jpg",
    transformationHighlights: [
      "Color changed without tub removal",
      "Jets and surrounding tile masked off",
      "Fresh, modern look"
    ]
  },
  {
    id: "ba-bathtub-yellowed-deep",
    category: "bathtub",
    categoryLabel: "Bathtubs",
    tag: "Yellowing Removed",
    title: "Yellowed Bathtub Surface Renewal",
    description: "A yellowed, worn tub surface renewed with a bright, glossy white finish.",
    location: "Austin, TX",
    beforeImage: "/assets/aistudio/D89770FD-CFD7-450F-86AD-CB7617B22852_7c7da67a.jpg",
    afterImage: "/assets/aistudio/D89770FD-CFD7-450F-86AD-CB7617B22852_7c7da67a.jpg",
    compositeImage: "/assets/aistudio/D89770FD-CFD7-450F-86AD-CB7617B22852_7c7da67a.jpg",
    transformationHighlights: [
      "Discoloration covered with a new finish",
      "Bright, uniform white surface",
      "Easy-to-clean gloss"
    ]
  },
  {
    id: "ba-bathtub-chips-cast-iron",
    category: "bathtub",
    categoryLabel: "Bathtubs",
    tag: "Chip Repair",
    title: "Bathtub Chip Repair & Refinish",
    description: "Chips in the bathtub floor filled and repaired before the tub was refinished.",
    location: "Austin, TX",
    beforeImage: "/assets/aistudio/2FA870AE-7CED-4E11-A5AE-DA869924D856_259a6e5c.jpg",
    afterImage: "/assets/aistudio/2FA870AE-7CED-4E11-A5AE-DA869924D856_259a6e5c.jpg",
    compositeImage: "/assets/aistudio/2FA870AE-7CED-4E11-A5AE-DA869924D856_259a6e5c.jpg",
    transformationHighlights: [
      "Chipped areas filled and smoothed",
      "Repairs blended under the new finish",
      "Tub restored to everyday use"
    ]
  }
];

export const WHY_CHOOSE_US_BENEFITS = [
  {
    title: "Affordable Alternative to Replacement",
    description: "Save significantly compared to the cost of purchasing a new tub, hiring plumbers, tearing out tile, and disposing of heavy debris.",
    icon: "PiggyBank"
  },
  {
    title: "Attention to Detail",
    description: "Every surface is thoroughly cleaned, mechanically prepped, and coated with meticulous care for a uniform, lasting finish.",
    icon: "CheckCircle2"
  },
  {
    title: "Professional Service",
    description: "Respectful technicians who mask surroundings, use professional ventilation, and leave your bathroom neat and tidy.",
    icon: "Shield"
  },
  {
    title: "Clear Communication",
    description: "Upfront pricing, realistic surface assessments, and direct access to Akbar throughout your project.",
    icon: "MessageSquare"
  },
  {
    title: "Residential & Rental Property Services",
    description: "Experienced with both custom family homes and quick-turnaround apartment complexes, rentals, and portfolio properties.",
    icon: "Building2"
  },
  {
    title: "Convenient Estimate Requests",
    description: "Text or email photos of your tub or surface for a fast, straightforward estimate without high-pressure sales.",
    icon: "Clock"
  }
];

export const HOW_IT_WORKS_STEPS = [
  {
    number: "01",
    title: "Request a Free Estimate",
    description: "Contact us by phone, text, or website form. Share a couple of quick photos or describe your surface."
  },
  {
    number: "02",
    title: "Assess the Surface",
    description: "We review the requested service, evaluate the condition of your tub, shower, sink, or counter, and determine whether refinishing is suitable."
  },
  {
    number: "03",
    title: "Prepare & Refinish",
    description: "The surface is meticulously prepared, repaired if necessary, and refinished using professional processes, primers, and durable coatings."
  },
  {
    number: "04",
    title: "Enjoy the Renewed Look",
    description: "The customer receives a refreshed, beautiful like-new surface along with straightforward care and cleaning instructions."
  }
];

export const SERVICE_AREAS = [
  {
    name: "Austin Central & Downtown",
    communities: "Downtown, Central Austin, SoCo, Tarrytown, Hyde Park, Clarksville",
    zips: ["78701", "78702", "78703", "78704", "78705", "78751"]
  },
  {
    name: "North Austin & Tech Corridor",
    communities: "The Domain, Mueller, Wells Branch, North Burnet, Anderson Mill",
    zips: ["78758", "78759", "78723", "78752", "78757", "78727"]
  },
  {
    name: "South & Southwest Austin",
    communities: "Circle C Ranch, Sunset Valley, Shady Hollow, Oak Hill, Slaughter",
    zips: ["78745", "78748", "78749", "78739", "78744"]
  },
  {
    name: "Round Rock, Pflugerville & Georgetown",
    communities: "Round Rock, Pflugerville, Georgetown, Brushy Creek",
    zips: ["78664", "78665", "78681", "78660", "78626", "78633"]
  },
  {
    name: "Cedar Park, Leander & Liberty Hill",
    communities: "Cedar Park, Leander, Crystal Falls, Whitestone",
    zips: ["78613", "78641", "78642"]
  },
  {
    name: "Westlake Hills, Lakeway & Bee Cave",
    communities: "Westlake Hills, Lakeway, Bee Cave, Lake Travis",
    zips: ["78746", "78734", "78738", "78733"]
  },
  {
    name: "Buda, Kyle & San Marcos",
    communities: "Buda, Kyle, Plum Creek, San Marcos",
    zips: ["78610", "78640", "78666"]
  },
  {
    name: "Manor, Del Valle & Bastrop County",
    communities: "Manor, Del Valle, Elgin",
    zips: ["78653", "78617", "78621"]
  }
];

export type ServiceItem = RefinishingService;
export const CORE_SERVICES = REFINISHING_SERVICES;
