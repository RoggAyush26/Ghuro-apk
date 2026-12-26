import heroKanchenjunga from '../assets/images/ghuro_hero_kanchenjunga_1798268289558.jpg';
import darjeelingTea from '../assets/images/ghuro_darjeeling_tea_1798268288676.jpg';
import toyTrain from '../assets/images/ghuro_toy_train_1798268290342.jpg';
import sikkimGangtok from '../assets/images/ghuro_sikkim_gangtok_1798268289273.jpg';
import tsomgoLake from '../assets/images/ghuro_tsomgo_lake_1798268291118.jpg';
import yumthangNathula from '../assets/images/ghuro_yumthang_nathula_1798268291595.jpg';

export type Region = 'Darjeeling' | 'North Bengal';
export type DestinationScope = 'Darjeeling' | 'North Bengal' | 'Both';
export type TravelCategory = 'Couple' | 'Friends' | 'Group' | 'Family';
export type PriceType = 'fixed' | 'per_person' | 'quote';
export type BookingStatus =
  | 'Pending'
  | 'Under Review'
  | 'Confirmed'
  | 'Payment Pending'
  | 'Paid'
  | 'Completed'
  | 'Cancelled';
export type PaymentStatus = 'Payment Pending' | 'Paid' | 'Refunded' | 'Not Applicable';

export const IMAGE_MAP: Record<string, string> = {
  hero_kanchenjunga: heroKanchenjunga,
  darjeeling_tea: darjeelingTea,
  toy_train: toyTrain,
  sikkim_gangtok: sikkimGangtok,
  tsomgo_lake: tsomgoLake,
  yumthang_nathula: yumthangNathula,
};

export function resolveImage(imageKey?: string): string {
  if (!imageKey) return heroKanchenjunga;
  if (imageKey.startsWith('http://') || imageKey.startsWith('https://')) return imageKey;
  return IMAGE_MAP[imageKey] || heroKanchenjunga;
}

export interface DestinationItem {
  id: string;
  slug: string;
  name: string;
  region: Region;
  shortDescription: string;
  overview: string;
  bestTimeToVisit: string;
  suggestedDuration: string;
  distanceNote: string;
  permitRequired: boolean;
  permitNote: string;
  attractions: string[];
  imageKey: string;
}

export interface TourPackage {
  id: string;
  title: string;
  destination: DestinationScope;
  category: TravelCategory;
  duration: string;
  priceType: PriceType;
  price: number;
  maxTravellers: number;
  summary: string;
  overview: string;
  imageKey: string;
  destinationsList: string[];
  itineraryNote: string;
  transportNote: string;
  accommodationNote: string;
  mealsNote: string;
  inclusions: string[];
  exclusions: string[];
  available: boolean;
}

export interface PricingConfig {
  couplePrice: number;
  groupPricePerPerson: number;
  maxGroupSize: number;
  friendsPriceNote: string;
  familyPriceNote: string;
  seasonalNote: string;
  whatsappNumber: string;
  supportEmail: string;
  instagramUrl: string;
}

export interface SupportWhatsAppContact {
  display: string;
  waNumber: string;
  label: string;
}

export const SUPPORT_WHATSAPP_NUMBERS: SupportWhatsAppContact[] = [
  { display: '+91 90467 29902', waNumber: '919046729902', label: 'Support Line 1' },
  { display: '+91 79080 49119', waNumber: '917908049119', label: 'Support Line 2' },
  { display: '+91 83480 05268', waNumber: '918348005268', label: 'Support Line 3' },
];

export const DEFAULT_PRICING: PricingConfig = {
  couplePrice: 6000,
  groupPricePerPerson: 3100,
  maxGroupSize: 20,
  friendsPriceNote: 'Request a Quote',
  familyPriceNote: 'Request a Quote',
  seasonalNote:
    'Displayed rates reflect baseline North Bengal package estimates. Seasonal availability, NJP pickup vehicles, and train tickets are confirmed before final booking.',
  whatsappNumber: '919046729902',
  supportEmail: '',
  instagramUrl: 'https://www.instagram.com/ayush_26_sharma/',
};

export const INITIAL_DESTINATIONS: DestinationItem[] = [
  // ---- DARJEELING HILLS (5) ----
  {
    id: 'tiger-hill',
    slug: 'tiger-hill',
    name: 'Tiger Hill',
    region: 'Darjeeling',
    shortDescription: 'Famous for spectacular sunrise views over Kanchenjunga.',
    overview:
      'Perched above Darjeeling, Tiger Hill is best known for its early-morning panorama of the Kanchenjunga massif glowing under first light. Clear visibility depends heavily on seasonal cloud cover and weather conditions.',
    bestTimeToVisit: 'October to December & March to May (subject to clear skies)',
    suggestedDuration: 'Early morning excursion (2–3 hours)',
    distanceNote: 'Accessible by road from Darjeeling town; exact route confirmed with itinerary.',
    permitRequired: false,
    permitNote: 'No special border permit required for standard viewpoint visits.',
    attractions: ['Sunrise viewpoint over Kanchenjunga', 'Senchal ridge scenery', 'Early-morning tea stalls'],
    imageKey: 'hero_kanchenjunga',
  },
  {
    id: 'darjeeling-himalayan-railway',
    slug: 'darjeeling-himalayan-railway',
    name: 'Darjeeling Himalayan Railway',
    region: 'Darjeeling',
    shortDescription: 'Experience the UNESCO-listed heritage toy train journey through the mountains.',
    overview:
      'The iconic narrow-gauge Darjeeling Himalayan Railway winds past hillside settlements, pine forests, and hairpin loops. Ride schedules and seat availability depend on official railway operations.',
    bestTimeToVisit: 'March to May & October to December',
    suggestedDuration: 'Half-day joy ride (approx. 2 hours)',
    distanceNote: 'Board from Darjeeling Railway Station (subject to confirmed train tickets).',
    permitRequired: false,
    permitNote: 'Standard advance train ticket booking is recommended.',
    attractions: ['Steam & diesel heritage joy rides', 'Ghum high-altitude station', 'Mountain railway museum'],
    imageKey: 'toy_train',
  },
  {
    id: 'batasia-loop',
    slug: 'batasia-loop',
    name: 'Batasia Loop',
    region: 'Darjeeling',
    shortDescription: 'A beautiful spiral railway loop with a war memorial and mountain views.',
    overview:
      'Built to ease the steep climb along the Darjeeling hills, Batasia Loop features a landscaped circular garden, the Gorkha War Memorial, and wide views across the valley toward snow-capped peaks.',
    bestTimeToVisit: 'Year-round (best visibility October to May)',
    suggestedDuration: '45–60 minutes',
    distanceNote: 'Located along the Darjeeling–Ghum route.',
    permitRequired: false,
    permitNote: 'Standard entry ticket applies at the gate; no restricted-area permit needed.',
    attractions: ['Spiral narrow-gauge track', 'Gorkha War Memorial', 'Manicured viewpoint gardens'],
    imageKey: 'toy_train',
  },
  {
    id: 'happy-valley-tea-estate',
    slug: 'happy-valley-tea-estate',
    name: 'Happy Valley Tea Estate',
    region: 'Darjeeling',
    shortDescription: 'Explore working tea gardens and discover Darjeeling’s famous tea culture.',
    overview:
      'Step onto lush hillside slopes lined with manicured tea bushes and discover how first-flush and second-flush Darjeeling teas are plucked and processed. Factory walkthrough hours vary by season.',
    bestTimeToVisit: 'March to November (plucking and tasting season)',
    suggestedDuration: '1.5–2 hours',
    distanceNote: 'Located on the lower western slope of Darjeeling town.',
    permitRequired: false,
    permitNote: 'Factory tours depend on operational harvest days.',
    attractions: ['Guided estate walk', 'Tea tasting sessions', 'Terraced garden viewpoints'],
    imageKey: 'darjeeling_tea',
  },
  {
    id: 'padmaja-naidu-zoo',
    slug: 'padmaja-naidu-zoo',
    name: 'Padmaja Naidu Himalayan Zoological Park',
    region: 'Darjeeling',
    shortDescription: 'Discover Himalayan wildlife, including red pandas and snow leopards.',
    overview:
      'Known for conservation breeding programs of high-altitude species, the park offers quiet forested walkways housing red pandas, snow leopards, Himalayan wolves, and native birdlife.',
    bestTimeToVisit: 'October to April (check weekly closing day before visiting)',
    suggestedDuration: '2–3 hours',
    distanceNote: 'Located on Jawahar Parbat in Darjeeling.',
    permitRequired: false,
    permitNote: 'Standard park entry applies; check official timings prior to travel.',
    attractions: ['Red panda conservation enclosure', 'Snow leopard habitat', 'Himalayan Mountaineering Institute nearby'],
    imageKey: 'darjeeling_tea',
  },

  // ---- OFFBEAT NORTH BENGAL (5) ----
  {
    id: 'lamahatta',
    slug: 'lamahatta',
    name: 'Lamahatta',
    region: 'North Bengal',
    shortDescription: 'Explore peaceful eco-tourism surroundings and scenic Himalayan landscapes.',
    overview:
      'A serene hill hamlet framed by tall dhupi pines, fluttering prayer flags, and calm garden trails. Ideal for travellers seeking quiet mountain air away from busy town markets.',
    bestTimeToVisit: 'October to May',
    suggestedDuration: '2–3 hours (or an overnight stay on custom plans)',
    distanceNote: 'Lies along the Darjeeling–Kalimpong road corridor in North Bengal.',
    permitRequired: false,
    permitNote: 'No special permit required.',
    attractions: ['Eco-tourism pine park', 'Hilltop viewpoint walks', 'Local homestay atmosphere'],
    imageKey: 'darjeeling_tea',
  },
  {
    id: 'tinchuley',
    slug: 'tinchuley',
    name: 'Tinchuley',
    region: 'North Bengal',
    shortDescription: 'Experience a peaceful Himalayan village with beautiful mountain scenery.',
    overview:
      'Overlooking forested river valleys and organic village gardens, Tinchuley invites unhurried mornings, birdwatching, and sweeping vistas on clear days.',
    bestTimeToVisit: 'October to April',
    suggestedDuration: 'Half-day visit or tranquil overnight stay',
    distanceNote: 'Located in the Darjeeling hills of North Bengal east of Ghum.',
    permitRequired: false,
    permitNote: 'No special border permit required.',
    attractions: ['Village walking trails', 'Sunrise viewpoint ridges', 'Quiet mountain views'],
    imageKey: 'hero_kanchenjunga',
  },
  {
    id: 'kalimpong',
    slug: 'kalimpong',
    name: 'Kalimpong',
    region: 'North Bengal',
    shortDescription: 'Quiet hill town known for monasteries, nurseries, and valley ridges.',
    overview:
      'Sitting gently above the Teesta valley in North Bengal, Kalimpong pairs serene hilltop monasteries, historic viewpoints, flower nurseries, and unhurried town walks.',
    bestTimeToVisit: 'March to May & October to December',
    suggestedDuration: '1–2 days',
    distanceNote: 'Accessible by road from NJP, Siliguri, or Darjeeling.',
    permitRequired: false,
    permitNote: 'No special permit required for Indian travellers.',
    attractions: ['Deolo Hill viewpoint', 'Zang Dhok Palri Monastery', 'Local orchid nurseries'],
    imageKey: 'sikkim_gangtok',
  },
  {
    id: 'mirik',
    slug: 'mirik',
    name: 'Mirik',
    region: 'North Bengal',
    shortDescription: 'Tranquil pine-framed lake town surrounded by rolling tea slopes.',
    overview:
      'Set around the peaceful Sumendu Lake in the western Darjeeling hills, Mirik offers gentle lakeside strolls, orange orchards, and scenic stops along the drive between NJP and Darjeeling.',
    bestTimeToVisit: 'Year-round (best October to May)',
    suggestedDuration: 'Half-day stop or 1 night stay',
    distanceNote: 'Conveniently reached from Siliguri / NJP via the Mirik hill road.',
    permitRequired: false,
    permitNote: 'No special permit required.',
    attractions: ['Sumendu Lake & footbridge', 'Pine forest promenade', 'Surrounding tea estates'],
    imageKey: 'tsomgo_lake',
  },
  {
    id: 'kurseong',
    slug: 'kurseong',
    name: 'Kurseong',
    region: 'North Bengal',
    shortDescription: 'Misty tea-garden town along the heritage Hill Cart Road.',
    overview:
      'Known as the Land of White Orchids, Kurseong sits below Darjeeling along the historic railway line and offers scenic valley overlooks, heritage tea estates, and calm ridge walks.',
    bestTimeToVisit: 'March to May & October to December',
    suggestedDuration: 'Half-day visit or overnight stop',
    distanceNote: 'Along the main NJP–Siliguri–Darjeeling hill corridor.',
    permitRequired: false,
    permitNote: 'No special permit required.',
    attractions: ['Eagle’s Crag viewpoint', 'Dow Hill pine forest', 'Local tea estate visits'],
    imageKey: 'yumthang_nathula',
  },
];

export const INITIAL_PACKAGES: TourPackage[] = [
  {
    id: 'couple-escape',
    title: 'North Bengal & Darjeeling Couple Escape',
    destination: 'Both',
    category: 'Couple',
    duration: 'Configurable duration',
    priceType: 'fixed',
    price: 6000,
    maxTravellers: 2,
    summary: 'Romantic and memorable mountain experiences designed specifically for two travellers.',
    overview:
      'Start your North Bengal hill getaway smoothly from NJP with curated sunrise spots, peaceful tea-garden strolls, Sumendu Lake in Mirik, and serene viewpoints tailored for couples.',
    imageKey: 'hero_kanchenjunga',
    destinationsList: ['Tiger Hill', 'Batasia Loop', 'Happy Valley Tea Estate', 'Mirik'],
    itineraryNote:
      'Day-wise itinerary will be finalized and shared based on your confirmed travel dates, weather, and preferred pace.',
    transportNote: 'Configurable vehicle arrangement — finalized with availability before booking confirmation.',
    accommodationNote: 'Accommodation details and room tier are configurable upon confirmation.',
    mealsNote: 'Meal plan details (breakfast / MAP) will be confirmed in your final quote.',
    inclusions: [
      'Customized trip planning assistance',
      'Itinerary coordination across Darjeeling & North Bengal highlights',
      'Optional NJP pickup coordination (confirmed separately)',
    ],
    exclusions: [
      'Train/flight tickets to Siliguri or NJP',
      'Toy train tickets unless explicitly listed in final quote',
      'Personal expenses and entry tickets not listed as included',
    ],
    available: true,
  },
  {
    id: 'group-north-bengal-tour',
    title: 'North Bengal Group Adventure',
    destination: 'Both',
    category: 'Group',
    duration: 'Configurable duration',
    priceType: 'per_person',
    price: 3100,
    maxTravellers: 20,
    summary: 'Affordable group adventures with organized sightseeing and transportation for up to 20 travellers.',
    overview:
      'Ideal for college batches, large friend circles, or club getaways departing from outside Siliguri. Transparent per-person baseline pricing covering Darjeeling and offbeat North Bengal.',
    imageKey: 'toy_train',
    destinationsList: ['Darjeeling', 'Tiger Hill', 'Batasia Loop', 'Lamahatta', 'Tinchuley'],
    itineraryNote:
      'Sample group routing is confirmed after final headcount and travel date review.',
    transportNote: 'Shared group vehicle allocation depends on final confirmed traveller count (up to 20).',
    accommodationNote: 'Shared or twin-sharing accommodation confirmed after enquiry review.',
    mealsNote: 'Meal arrangements will be confirmed prior to finalizing your trip.',
    inclusions: [
      'Group itinerary planning & sightseeing sequencing',
      'Transparent per-person baseline estimate',
      'Coordinated NJP Railway Station pickup request option',
    ],
    exclusions: [
      'Intercity rail or airfare',
      'Toy train tickets unless confirmed separately',
      'Any unconfirmed personal meals or activity charges',
    ],
    available: true,
  },
  {
    id: 'friends-offbeat-escape',
    title: 'Friends Offbeat North Bengal Roadtrip',
    destination: 'North Bengal',
    category: 'Friends',
    duration: 'Custom duration',
    priceType: 'quote',
    price: 0,
    maxTravellers: 20,
    summary: 'Explore Darjeeling cafes, Lamahatta, Tinchuley, Kalimpong, and Mirik with friends.',
    overview:
      'Build a relaxed mountain roadtrip across North Bengal’s pine forests, lake viewpoints, and heritage towns. Final pricing is provided as a custom quotation tailored to group size and season.',
    imageKey: 'yumthang_nathula',
    destinationsList: ['Lamahatta', 'Tinchuley', 'Kalimpong', 'Mirik'],
    itineraryNote: 'Customized day-wise plan drafted after you share dates, headcount, and preferred stops.',
    transportNote: 'Private SUV/shared cab options quoted based on final group size.',
    accommodationNote: 'Stay style (budget / boutique / homestay) quoted per preference.',
    mealsNote: 'Meal inclusions quoted during trip personalization.',
    inclusions: ['Personalized North Bengal itinerary design', 'Local route & pickup planning'],
    exclusions: ['Confirmed charges outside the issued written quote', 'Weather-dependent sightseeing guarantees'],
    available: true,
  },
  {
    id: 'family-mountain-holiday',
    title: 'Family Darjeeling & Hills Holiday',
    destination: 'Darjeeling',
    category: 'Family',
    duration: 'Custom duration',
    priceType: 'quote',
    price: 0,
    maxTravellers: 20,
    summary: 'Comfortable and memorable mountain holidays designed for relaxed family pacing.',
    overview:
      'Thoughtfully paced journeys combining heritage Toy Train charm, tea gardens, the zoological park, Kurseong viewpoints, and serene eco-villages across North Bengal.',
    imageKey: 'darjeeling_tea',
    destinationsList: ['Tiger Hill', 'Darjeeling Himalayan Railway', 'Padmaja Naidu Himalayan Zoological Park', 'Kurseong', 'Mirik'],
    itineraryNote: 'Relaxed pacing tailored for children and senior travellers; finalized upon quotation.',
    transportNote: 'Comfortable private vehicle quoted according to family size.',
    accommodationNote: 'Family rooms and accessible stays confirmed on quotation.',
    mealsNote: 'Vegetarian and family-friendly meal options confirmed before booking.',
    inclusions: ['Family-friendly itinerary planning', 'NJP pickup request assistance'],
    exclusions: ['Toy train tickets unless confirmed separately', 'Unconfirmed personal expenses'],
    available: true,
  },
];

export interface DemoTestimonial {
  id: string;
  name: string;
  rating: number;
  review: string;
  destination: string;
  travelDate: string;
}

export const DEMO_TESTIMONIALS: DemoTestimonial[] = [
  {
    id: 'demo-1',
    name: 'Sample Traveller A',
    rating: 5,
    review:
      'Demonstration review placeholder showing how verified post-trip feedback appears once guests complete a confirmed GHURO North Bengal journey.',
    destination: 'Darjeeling Hills',
    travelDate: 'Demo preview',
  },
  {
    id: 'demo-2',
    name: 'Sample Traveller B',
    rating: 5,
    review:
      'Demonstration review placeholder highlighting smooth NJP pickup coordination and transparent trip communication.',
    destination: 'Lamahatta & Tinchuley',
    travelDate: 'Demo preview',
  },
  {
    id: 'demo-3',
    name: 'Sample Traveller C',
    rating: 5,
    review:
      'Demonstration review placeholder. Only verified customers with completed trips can publish real reviews here.',
    destination: 'Kalimpong & Mirik',
    travelDate: 'Demo preview',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'Which regions does GHURO currently cover?',
    answer:
      'GHURO focuses exclusively on North Bengal tours—including Darjeeling, Tiger Hill, Batasia Loop, Happy Valley Tea Estate, Lamahatta, Tinchuley, Kalimpong, Mirik, and Kurseong.',
  },
  {
    question: 'Does submitting a booking request immediately confirm my trip?',
    answer:
      'No. Every booking request starts as Pending. Our travel team verifies vehicle availability, accommodation, and dates before manually confirming your booking.',
  },
  {
    question: 'How does NJP Railway Station pickup work?',
    answer:
      'When booking or requesting a custom trip, choose NJP Railway Station pickup and share your expected arrival time, date, and optional train number. Pickup availability and any applicable charges are confirmed before finalizing.',
  },
  {
    question: 'How is pricing calculated for Couple vs. Group packages?',
    answer:
      'Baseline pricing is ₹6,000 per couple (2 travellers) for the Couple package and ₹3,100 per person (up to 20 travellers) for Group packages. Friends and Family packages are quoted based on your exact requirements.',
  },
  {
    question: 'Are online payments processed automatically right now?',
    answer:
      'No. Payments are structured for Razorpay integration in test/live mode once credentials are configured server-side. Submitting a booking never marks it as Paid automatically.',
  },
];
