import type { Agent, Lead, Listing, ActivityItem } from '@/types/estate';

const img = (id: string, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?q=80&w=${w}&auto=format&fit=crop`;

export const AGENTS: Agent[] = [
  {
    id: 'a1', name: 'Dana Whitfield', role: 'Licensed Broker, Alaska',
    phone: '+1 907 555 0148', email: 'dana@propertyatlas.us',
    photo: img('1534528741775-53994a69daeb', 600),
    dealsClosed: 92, specialty: 'Anchorage & the Kenai',
  },
  {
    id: 'a2', name: 'Marcus Rivera', role: 'Senior Agent',
    phone: '+1 206 555 0133', email: 'marcus@propertyatlas.us',
    photo: img('1507003211169-0a1dd7228f2d', 600),
    dealsClosed: 141, specialty: 'Pacific Northwest',
  },
  {
    id: 'a3', name: 'Priya Chandran', role: 'Rentals Lead',
    phone: '+1 512 555 0109', email: 'priya@propertyatlas.us',
    photo: img('1592595896551-12b371d546d5', 600),
    dealsClosed: 118, specialty: 'Mid-term & long-term rentals',
  },
  {
    id: 'a4', name: 'Tom Okafor', role: 'New Construction Partner',
    phone: '+1 303 555 0177', email: 'tom@propertyatlas.us',
    photo: img('1472099645785-5658abf4ff4e', 600),
    dealsClosed: 76, specialty: 'Mountain & cabin properties',
  },
];

export const SEED_LISTINGS: Listing[] = [
  {
    id: 'pa-001', title: 'Turnagain Arm View Home', address: '4210 Bore Tide Way', city: 'Anchorage', state: 'Alaska', country: 'United States',
    price: 589000, listingType: 'sale', beds: 4, baths: 3, area: 2950, plot: 14500, yearBuilt: 2014,
    type: 'house', status: 'available', featured: true,
    images: [img('1600596542815-ffad4c1539a9'), img('1600607687939-ce8a6c25118c'), img('1616486338812-3dadae4b4ace')],
    description: 'A sunlit hillside home overlooking Turnagain Arm, with floor-to-ceiling windows framing the inlet and the Chugach peaks beyond. Radiant-heat floors, an attached heated garage built for Alaska winters, and a lower-level in-law suite with its own entrance.',
    amenities: ['Mountain View', 'Radiant Floor Heat', 'Heated Garage', 'In-Law Suite', 'Wood Stove', 'Fenced Yard'],
    agentId: 'a1', coordinates: { x: 18, y: 20 }, views: 1840, postedAt: '2026-11-14', source: 'seed',
  },
  {
    id: 'pa-002', title: 'Capitol Hill Craftsman', address: '1118 15th Ave E', city: 'Seattle', state: 'Washington', country: 'United States',
    price: 1150000, listingType: 'sale', beds: 3, baths: 2, area: 2100, yearBuilt: 1911,
    type: 'house', status: 'new', featured: true,
    images: [img('1600607687920-4e2a09cf159d'), img('1600566753086-00f18fb6b3ea'), img('1600210492486-724fe5c67fb0')],
    description: 'A fully restored 1911 craftsman two blocks from the park, with original fir trim, a chef\u2019s kitchen opening to a south-facing deck, and a finished basement ADU currently rented at $1,850/mo.',
    amenities: ['ADU / Rental Unit', 'South-Facing Deck', 'Original Woodwork', 'Walk Score 94', 'EV Charger'],
    agentId: 'a2', coordinates: { x: 30, y: 36 }, views: 2910, postedAt: '2026-12-01', source: 'seed',
  },
  {
    id: 'pa-003', title: 'Downtown Juneau Loft', address: '215 Seward St, Unit 4', city: 'Juneau', state: 'Alaska', country: 'United States',
    price: 2400, listingType: 'rent', beds: 1, baths: 1, area: 820, yearBuilt: 2005,
    type: 'condo', status: 'available', featured: true,
    images: [img('1600607687939-ce8a6c25118c'), img('1600596542815-ffad4c1539a9'), img('1600210492486-724fe5c67fb0')],
    description: 'A walkable downtown loft above the harbor, steps from the Capitol and the cruise dock. Open-plan living, in-unit laundry, and a covered parking stall \u2014 rare downtown. Twelve-month lease, utilities not included.',
    amenities: ['Harbor View', 'In-Unit Laundry', 'Covered Parking', 'Walk to Downtown'],
    agentId: 'a3', coordinates: { x: 20, y: 48 }, views: 960, postedAt: '2026-12-05', source: 'seed',
  },
  {
    id: 'pa-004', title: 'Wasilla Homestead Cabin', address: '3750 Settlers Bay Dr', city: 'Wasilla', state: 'Alaska', country: 'United States',
    price: 415000, listingType: 'sale', beds: 3, baths: 2, area: 1820, plot: 87120, yearBuilt: 1998,
    type: 'cabin', status: 'available', featured: false,
    images: [img('1613490493576-7fde63acd811'), img('1600585154340-be6161a56a0c'), img('1600607688969-a5bfcd646154')],
    description: 'Two acres backing onto state land, with a log-built main cabin, a detached shop with RV bay, and a seasonal creek. Wired for a generator transfer switch; well and septic both serviced in 2025.',
    amenities: ['2 Acres', 'Detached Shop', 'RV Bay', 'Generator Ready', 'Creek Frontage'],
    agentId: 'a4', coordinates: { x: 16, y: 18 }, views: 1320, postedAt: '2026-10-22', source: 'seed',
  },
  {
    id: 'pa-005', title: 'South Congress Modern', address: '1902 S 5th St', city: 'Austin', state: 'Texas', country: 'United States',
    price: 3200, listingType: 'rent', beds: 2, baths: 2, area: 1350, yearBuilt: 2019,
    type: 'townhouse', status: 'available', featured: false,
    images: [img('1512917774080-9991f1c4c750'), img('1600566753190-17f0baa2a6c3'), img('1600585152915-d208bec867a1')],
    description: 'A low-maintenance modern townhouse minutes from South Congress, with a private rooftop deck, attached garage, and smart-home controls throughout. Pets considered case by case.',
    amenities: ['Rooftop Deck', 'Attached Garage', 'Smart Thermostat', 'Pet Friendly'],
    agentId: 'a3', coordinates: { x: 48, y: 68 }, views: 2040, postedAt: '2026-11-30', source: 'seed',
  },
  {
    id: 'pa-006', title: 'Lake Union Floating Home', address: '2460 Westlake Ave N, Dock C', city: 'Seattle', state: 'Washington', country: 'United States',
    price: 975000, listingType: 'sale', beds: 2, baths: 2, area: 1480, yearBuilt: 2008,
    type: 'house', status: 'under-offer', featured: false,
    images: [img('1600121848594-d8644e57abab'), img('1600573472592-401b489a3cdc'), img('1502672260266-1c1ef2d93688')],
    description: 'A floating home on a quiet dock with unobstructed skyline views, a wood-burning fireplace, and a shared moorage with kayak storage. Rare opportunity on one of Seattle\u2019s original floating-home docks.',
    amenities: ['Water Frontage', 'Shared Moorage', 'Fireplace', 'Kayak Storage'],
    agentId: 'a2', coordinates: { x: 30, y: 36 }, views: 3110, postedAt: '2026-10-18', source: 'seed',
  },
  {
    id: 'pa-007', title: 'Girdwood Ski-In Condo', address: '1000 Arlberg Ave, Unit 212', city: 'Girdwood', state: 'Alaska', country: 'United States',
    price: 525000, listingType: 'sale', beds: 2, baths: 2, area: 1050, yearBuilt: 2002,
    type: 'condo', status: 'available', featured: true,
    images: [img('1523217582562-09d0def993a6'), img('1616594039964-ae9021a400a0'), img('1600566753086-00f18fb6b3ea')],
    description: 'Ski-in/ski-out at Alyeska, with a private balcony facing the tram and glacier beyond. Rented short-term through the resort program for the past three winters \u2014 financials available on request.',
    amenities: ['Ski-In/Ski-Out', 'Resort Rental Program', 'Glacier View', 'Shared Hot Tub'],
    agentId: 'a1', coordinates: { x: 20, y: 24 }, views: 2480, postedAt: '2026-11-08', source: 'seed',
  },
  {
    id: 'pa-008', title: 'Fairbanks Homestead Acreage', address: '1455 Chena Hot Springs Rd', city: 'Fairbanks', state: 'Alaska', country: 'United States',
    price: 289000, listingType: 'sale', beds: 3, baths: 1, area: 1540, plot: 217800, yearBuilt: 1985,
    type: 'house', status: 'available', featured: false,
    images: [img('1580587771525-78b9dba3b914'), img('1600047509358-9dc75507daeb'), img('1600607687939-ce8a6c25118c')],
    description: 'Five cleared acres along the aurora-viewing corridor east of Fairbanks, with a well-maintained farmhouse, a 30x40 pole barn, and mature spruce along the property line.',
    amenities: ['5 Acres', 'Pole Barn', 'Aurora Viewing', 'Wood/Oil Dual Heat'],
    agentId: 'a4', coordinates: { x: 55, y: 8 }, views: 870, postedAt: '2026-09-27', source: 'seed',
  },
  {
    id: 'pa-009', title: 'Denver Highlands Bungalow', address: '3715 Vallejo St', city: 'Denver', state: 'Colorado', country: 'United States',
    price: 695000, listingType: 'sale', beds: 3, baths: 2, area: 1680, yearBuilt: 1948,
    type: 'house', status: 'sold', featured: false,
    images: [img('1600585154340-be6161a56a0c'), img('1605276374104-dee2a0ed3cd6'), img('1600596542815-ffad4c1539a9')],
    description: 'Sold in 9 days \u2014 a fully updated Highlands bungalow with a detached studio, kept here as a record of recent neighborhood pricing.',
    amenities: ['Detached Studio', 'Updated Kitchen', 'Mountain Views'],
    agentId: 'a2', coordinates: { x: 42, y: 60 }, views: 1980, postedAt: '2026-08-08', source: 'seed',
  },
  {
    id: 'pa-010', title: 'Eagle River Family Home', address: '18520 Eagle River Rd', city: 'Eagle River', state: 'Alaska', country: 'United States',
    price: 2650, listingType: 'rent', beds: 4, baths: 2, area: 2100, yearBuilt: 2001,
    type: 'house', status: 'available', featured: false,
    images: [img('1600585152915-d208bec867a1'), img('1600566753190-17f0baa2a6c3'), img('1600210492486-724fe5c67fb0')],
    description: 'A family-sized rental on a quiet cul-de-sac, with a fenced yard, attached garage, and a short walk to Eagle River schools. Available for a 12-month lease starting January.',
    amenities: ['Fenced Yard', 'Attached Garage', 'Near Schools', 'Storage Shed'],
    agentId: 'a3', coordinates: { x: 20, y: 20 }, views: 640, postedAt: '2026-12-02', source: 'seed',
  },
];

export const SEED_LEADS: Lead[] = [
  { id: 'ld-01', name: 'Grace Lindqvist', email: 'grace.l@gmail.com', phone: '+1 907 555 0188', listingId: 'pa-001', message: 'Would like to see the Turnagain Arm view home this weekend, flexible on time.', status: 'viewing', createdAt: '2026-11-24' },
  { id: 'ld-02', name: 'Marcus Reed', email: 'mreed@outlook.com', phone: '+1 206 555 0144', listingId: 'pa-002', message: 'Interested in the Capitol Hill craftsman \u2014 is the basement ADU income verifiable for a loan application?', status: 'contacted', createdAt: '2026-11-28' },
  { id: 'ld-03', name: 'Hana Kobayashi', email: 'hana.k@gmail.com', phone: '+1 907 555 0122', listingId: 'pa-003', message: 'Looking to rent the Juneau loft starting Jan 1, relocating for a state job. Can send references.', status: 'new', createdAt: '2026-12-01' },
  { id: 'ld-04', name: 'James Okafor', email: 'j.okafor@proton.me', phone: '+1 512 555 0109', listingId: 'pa-005', message: 'Interested in the South Congress townhouse rental, have two small dogs \u2014 is that workable?', status: 'new', createdAt: '2026-12-06' },
  { id: 'ld-05', name: 'Elena Rossi', email: 'elena.rossi@fastmail.com', phone: '+1 907 555 0199', listingId: 'pa-007', message: 'Asking about the Girdwood condo\u2019s rental-program financials before making an offer.', status: 'offer', createdAt: '2026-12-04' },
  { id: 'ld-06', name: 'Raj Mehta', email: 'raj.mehta@gmail.com', phone: '+1 303 555 0177', listingId: null, message: 'Relocating to Denver for work, looking for a 3-bed under $750k in the Highlands or nearby.', status: 'new', createdAt: '2026-12-07' },
];

export const ACTIVITY: ActivityItem[] = [
  { id: 'ac-1', text: 'New listing published \u2014 Girdwood Ski-In Condo, Alaska', time: '2h ago', kind: 'listing' },
  { id: 'ac-2', text: 'Offer received \u2014 Capitol Hill Craftsman ($1.14M, -0.5%)', time: '5h ago', kind: 'sale' },
  { id: 'ac-3', text: 'New inquiry \u2014 Elena Rossi re: Girdwood Ski-In Condo', time: '8h ago', kind: 'lead' },
  { id: 'ac-4', text: 'Viewing completed \u2014 Turnagain Arm View Home (G. Lindqvist)', time: '1d ago', kind: 'lead' },
  { id: 'ac-5', text: 'Listing went under offer \u2014 Lake Union Floating Home', time: '2d ago', kind: 'sale' },
  { id: 'ac-6', text: 'Portfolio sync completed \u2014 10 listings, 5 states', time: '2d ago', kind: 'system' },
];

export const MARKET_TICKER = [
  'Anchorage median sale price +3.1% YoY', 'Seattle rental vacancy at 3.8%', 'Alaska statewide inventory down 6% QoQ',
  'Austin single-family days-on-market: 34', 'Mortgage rates (30-yr fixed): 6.42% avg', 'Juneau rents +4.4% YoY',
  'Denver Highlands median $648K', 'Girdwood short-term rental demand +11%',
];

export const REVENUE_SERIES = [
  { month: 'Jul', revenue: 1.9, listings: 34 }, { month: 'Aug', revenue: 2.4, listings: 39 },
  { month: 'Sep', revenue: 2.1, listings: 37 }, { month: 'Oct', revenue: 2.8, listings: 45 },
  { month: 'Nov', revenue: 3.6, listings: 52 }, { month: 'Dec', revenue: 4.1, listings: 58 },
];

export const TRAFFIC_SERIES = [
  { day: 'Mon', views: 2100 }, { day: 'Tue', views: 2600 }, { day: 'Wed', views: 2400 },
  { day: 'Thu', views: 3200 }, { day: 'Fri', views: 4100 }, { day: 'Sat', views: 5600 }, { day: 'Sun', views: 4800 },
];

export const INQUIRIES_BY_MARKET = [
  { name: 'Alaska', value: 42 }, { name: 'Pacific NW', value: 28 }, { name: 'Mountain West', value: 18 }, { name: 'Other US', value: 12 },
];

// Market news & insights shown on the Market News page. Replace with a real feed
// (e.g. a news API or RSS source) when one is connected \u2014 see src/pages/MarketNews.tsx.
export const MARKET_NEWS = [
  {
    id: 'n1', title: 'Anchorage home prices edge up as inventory stays tight',
    summary: 'Median sale prices across the Anchorage Bowl rose for a fourth straight quarter, with buyers competing hardest for move-in-ready homes under $500K.',
    date: '2026-12-03', tag: 'Alaska Market',
  },
  {
    id: 'n2', title: '30-year mortgage rates hold near 6.4%',
    summary: 'Rates have stayed in a narrow band for six weeks, giving buyers a steadier window to lock financing before the spring selling season.',
    date: '2026-12-01', tag: 'Mortgage Rates',
  },
  {
    id: 'n3', title: 'Seattle rental vacancy ticks up to 3.8%',
    summary: 'New apartment supply in South Lake Union and Capitol Hill is giving renters modestly more leverage than a year ago.',
    date: '2026-11-27', tag: 'Rental Market',
  },
  {
    id: 'n4', title: 'Alaska short-term rental demand rises ahead of winter season',
    summary: 'Ski-in condos near Girdwood and aurora-viewing cabins near Fairbanks are seeing earlier winter bookings than in prior years.',
    date: '2026-11-20', tag: 'Alaska Market',
  },
  {
    id: 'n5', title: 'What first-time buyers should know about PMI',
    summary: 'A primer on private mortgage insurance \u2014 when it applies, typical cost, and how to get it removed once you reach 20% equity.',
    date: '2026-11-15', tag: 'Buyer Guide',
  },
];

export const fmtPrice = (n: number) =>
  '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 });

export const fmtCompact = (n: number) =>
  n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `$${(n / 1e3).toFixed(0)}K` : `$${n}`;
