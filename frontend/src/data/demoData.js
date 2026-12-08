/**
 * DEMO PREVIEW DATA ONLY (Phase 2).
 * These records are static sample values used to design and verify the UI layout.
 * They are NOT live API responses. Live MySQL & ML data will replace them in Phases 5–10.
 */

export const DEMO_LISTINGS = [
  {
    id: 'demo-1',
    nameEn: 'Country Tomato',
    nameTa: 'நாட்டுத் தக்காளி',
    variety: 'Nattu Thakkali',
    quantity: 50,
    unit: 'kg',
    expectedPricePerUnit: 28,
    location: 'Oddanchatram, Dindigul',
    farmerName: 'Murugan S.',
    listedBy: 'Voice Assistant (Demo)',
    verificationStatus: 'VERIFIED',
    isDemo: true,
    updatedDate: 'Demo Sample • 2026-12-08',
  },
  {
    id: 'demo-2',
    nameEn: 'Small Onion (Shallot)',
    nameTa: 'சின்ன வெங்காயம்',
    variety: 'CO-4 Shallot',
    quantity: 120,
    unit: 'kg',
    expectedPricePerUnit: 62,
    location: 'Perambalur',
    farmerName: 'Selvi R.',
    listedBy: 'Village Assistant: Karthik K.',
    verificationStatus: 'ESTIMATED',
    isDemo: true,
    updatedDate: 'Demo Sample • 2026-12-08',
  },
  {
    id: 'demo-3',
    nameEn: 'Ponni Raw Rice',
    nameTa: 'பொன்னி பச்சரிசி',
    variety: 'Improved White Ponni',
    quantity: 300,
    unit: 'kg',
    expectedPricePerUnit: 54,
    location: 'Thanjavur',
    farmerName: 'Palanisamy V.',
    listedBy: 'Farmer Self-Listed',
    verificationStatus: 'VERIFIED',
    isDemo: true,
    updatedDate: 'Demo Sample • 2026-12-08',
  },
  {
    id: 'demo-4',
    nameEn: 'Poovan Banana',
    nameTa: 'பூவன் வாழைப்பழம்',
    variety: 'Erode Poovan',
    quantity: 80,
    unit: 'kg',
    expectedPricePerUnit: 35,
    location: 'Gobichettipalayam, Erode',
    farmerName: 'Lakshmi M.',
    listedBy: 'Village Assistant: Anitha P.',
    verificationStatus: 'UNAVAILABLE',
    isDemo: true,
    updatedDate: 'Demo Sample • 2026-12-08',
  },
];

export const DEMO_TRANSPARENCY_CHART = [
  {
    commodity: 'Tomato (Demo)',
    farmerPrice: 28,
    wholesaleObserved: 35,
    retailObserved: 48,
    status: 'Verified Wholesale / Estimated Retail',
  },
  {
    commodity: 'Small Onion (Demo)',
    farmerPrice: 62,
    wholesaleObserved: 72,
    retailObserved: 90,
    status: 'Estimated Market Observation',
  },
  {
    commodity: 'Ponni Rice (Demo)',
    farmerPrice: 54,
    wholesaleObserved: 61,
    retailObserved: 74,
    status: 'Verified Market Observation',
  },
  {
    commodity: 'Banana (Demo)',
    farmerPrice: 35,
    wholesaleObserved: 42,
    retailObserved: 56,
    status: 'Retail Observation Estimated',
  },
];

export const USER_ROLES_INFO = [
  {
    role: 'Farmer',
    roleTa: 'விவசாயி',
    description: 'List crops via Tamil voice or simple forms, check AI price ranges, and manage orders.',
    route: '/login',
  },
  {
    role: 'Village Assistant',
    roleTa: 'கிராம உதவியாளர்',
    description: 'Register farmers with consent and manage product listings for farmers without smartphones.',
    route: '/assistant',
  },
  {
    role: 'Consumer',
    roleTa: 'நுகர்வோர்',
    description: 'Browse verified farm listings, view transparent price breakdowns, and place direct orders.',
    route: '/marketplace',
  },
  {
    role: 'Retailer',
    roleTa: 'சில்லறை வியாபாரி',
    description: 'Source bulk quantities directly from farmers and village hubs with clear market benchmarks.',
    route: '/marketplace',
  },
  {
    role: 'Administrator',
    roleTa: 'நிர்வாகி',
    description: 'Audit assistant actions, verify market price observations, and monitor platform health.',
    route: '/admin',
  },
];
