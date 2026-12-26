import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Compass,
  MapPin,
  Search,
  ShieldCheck,
  Star,
  Train,
  Users,
  Wallet,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useFirebase } from '../context/FirebaseContext';
import {
  DEMO_TESTIMONIALS,
  FAQ_ITEMS,
  resolveImage,
  type DestinationScope,
  type TravelCategory,
} from '../data/ghuroCatalog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { SmartImage } from '../components/SmartImage';
import { PetalSystem } from '../components/PetalSystem';
import { PhotoGallery } from '../components/PhotoGallery';
import branchTopLeft from '../assets/images/branch_top_left.webp';
import branchTopRight from '../assets/images/branch_top_right.webp';

const CATEGORIES: { id: TravelCategory; label: string; description: string }[] = [
  {
    id: 'Couple',
    label: 'Couple',
    description: 'Romantic and memorable mountain experiences for two travellers.',
  },
  {
    id: 'Friends',
    label: 'Friends',
    description: 'Explore the mountains with friends through sightseeing and shared travel experiences.',
  },
  {
    id: 'Group',
    label: 'Group',
    description: 'Affordable group adventures with organized sightseeing and transportation.',
  },
  {
    id: 'Family',
    label: 'Family',
    description: 'Comfortable and memorable mountain holidays for families.',
  },
];

export function HomePage() {
  const { destinations, packages, pricing, reviews, user } = useFirebase();
  const navigate = useNavigate();

  // Floating Hero Search State
  const [searchDest, setSearchDest] = useState<DestinationScope>('Both');
  const [searchDate, setSearchDate] = useState('');
  const [searchTravellers, setSearchTravellers] = useState(2);
  const [searchCategory, setSearchCategory] = useState<TravelCategory>('Couple');

  // Interactive Travel Category Section
  const [activeCategory, setActiveCategory] = useState<TravelCategory>('Couple');
  const [calcTravellers, setCalcTravellers] = useState(5);

  // FAQ accordion
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Newsletter
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<string | null>(null);
  const [newsletterBusy, setNewsletterBusy] = useState(false);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const darjeelingDests = destinations.filter((d) => d.region === 'Darjeeling');
  const northBengalDests = destinations.filter((d) => d.region === 'North Bengal');
  const filteredPackages = packages.filter((p) => p.category === activeCategory);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('destination', searchDest);
    params.set('category', searchCategory);
    params.set('travellers', String(searchTravellers));
    if (searchDate) params.set('date', searchDate);
    navigate(`/packages?${params.toString()}`);
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newsletterEmail.trim();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setNewsletterStatus('Please enter a valid email address.');
      return;
    }
    if (!user) {
      setNewsletterStatus('Please sign in with Google from the Login page to save your newsletter subscription.');
      return;
    }
    setNewsletterBusy(true);
    const subId = `SUB-${Date.now().toString(36).toUpperCase()}`;
    try {
      await setDoc(doc(db, 'newsletter', subId), {
        id: subId,
        userId: user.uid,
        email: clean.slice(0, 160),
        createdAt: serverTimestamp(),
      });
      setNewsletterStatus('Thank you for subscribing to GHURO travel updates.');
      setNewsletterEmail('');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, 'newsletter');
      } catch {
        setNewsletterStatus('Could not save your subscription right now. Please try again.');
      }
    } finally {
      setNewsletterBusy(false);
    }
  };

  return (
    <div className="bg-surface-bg">
      {/* ======== CINEMATIC HERO WITH BLENDED BLOSSOM THEME ======== */}
      <section className="relative min-h-[100svh] flex flex-col justify-center overflow-x-clip">
        <div className="absolute inset-0 overflow-hidden">
          <SmartImage
            src={resolveImage('hero_kanchenjunga')}
            alt="Sunrise over Mount Kanchenjunga seen from Tiger Hill"
            loading="eager"
            className="w-full h-full object-cover object-center scale-[1.03]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(27,20,52,0.52) 0%, rgba(34,25,62,0.34) 45%, rgba(27,22,48,0.68) 100%)',
            }}
          />

          {/* Subtle cherry blossom corner accents honoring the spring mountain aesthetic */}
          <div className="pointer-events-none select-none hidden md:block absolute -top-6 -left-10 w-[26vw] max-w-[360px] opacity-60">
            <img
              src={branchTopLeft}
              alt=""
              referrerPolicy="no-referrer"
              className="ghuro-sway-left w-full h-auto"
            />
          </div>
          <div className="pointer-events-none select-none hidden md:block absolute -top-6 -right-10 w-[25vw] max-w-[340px] opacity-55">
            <img
              src={branchTopRight}
              alt=""
              referrerPolicy="no-referrer"
              className="ghuro-sway-right w-full h-auto"
            />
          </div>

          {/* Light interactive petal drift across the hero dawn sky */}
          <div className="absolute inset-0 overflow-hidden opacity-75">
            <PetalSystem reducedMotion={Boolean(reducedMotion)} isPageHidden={false} />
          </div>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 sm:px-8 pt-28 pb-16">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-[740px] mx-auto text-center"
          >
            <h1
              className="font-display font-bold text-[#212121] tracking-[-0.025em] leading-[1.08] text-[clamp(2.35rem,5.4vw,4.25rem)] drop-shadow-[0_6px_28px_rgba(14,10,30,0.3)]"
              style={{ textWrap: 'balance' }}
            >
              Your Next Mountain Adventure Starts Here.
            </h1>
            <p className="mt-5 mx-auto w-[639.32px] max-w-full font-bold italic text-[15.5px] sm:text-[17.5px] leading-[1.65] text-white/92 drop-shadow-[0_2px_12px_rgba(14,10,30,0.28)]">
              Discover the breathtaking beauty of North Bengal and Darjeeling with thoughtfully
              planned journeys, unforgettable experiences, and hassle-free travel.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                to="/packages"
                className="w-full sm:w-auto min-h-[48px] px-7 py-3.5 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[15px] font-semibold shadow-[0_12px_30px_rgba(108,60,233,0.38)] transition-all hover:-translate-y-0.5 inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>Explore Packages</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                to="/build-your-trip"
                className="w-full sm:w-auto min-h-[48px] px-7 py-3.5 rounded-full bg-white/16 hover:bg-white/26 backdrop-blur-md border border-white/35 text-white text-[15px] font-medium transition-colors inline-flex items-center justify-center whitespace-nowrap"
              >
                Plan Your Journey
              </Link>
            </div>
          </motion.div>

          {/* Floating Booking Search Bar */}
          <motion.form
            onSubmit={handleHeroSearch}
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="mt-11 sm:mt-14 mx-auto max-w-[1040px] rounded-2xl sm:rounded-3xl bg-white/94 backdrop-blur-xl border border-white/75 shadow-[0_24px_60px_rgba(20,16,44,0.22)] p-4 sm:p-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-end">
              <label className="block">
                <span className="flex items-center gap-1.5 text-[12px] font-semibold text-ink-secondary">
                  <MapPin size={13} className="text-brand-purple" aria-hidden="true" />
                  Destination
                </span>
                <select
                  value={searchDest}
                  onChange={(e) => setSearchDest(e.target.value as DestinationScope)}
                  className="mt-1.5 w-full h-11 px-3.5 rounded-xl bg-surface-bg border border-line-subtle text-[14px] font-medium text-ink-primary"
                >
                  <option value="Both">Darjeeling &amp; North Bengal</option>
                  <option value="Darjeeling">Darjeeling Hills</option>
                  <option value="North Bengal">Offbeat North Bengal</option>
                </select>
              </label>

              <label className="block">
                <span className="flex items-center gap-1.5 text-[12px] font-semibold text-ink-secondary">
                  <Calendar size={13} className="text-brand-purple" aria-hidden="true" />
                  Travel date
                </span>
                <input
                  type="date"
                  value={searchDate}
                  onChange={(e) => setSearchDate(e.target.value)}
                  className="mt-1.5 w-full h-11 px-3.5 rounded-xl bg-surface-bg border border-line-subtle text-[14px] font-medium text-ink-primary"
                />
              </label>

              <label className="block">
                <span className="flex items-center gap-1.5 text-[12px] font-semibold text-ink-secondary">
                  <Users size={13} className="text-brand-purple" aria-hidden="true" />
                  Travellers
                </span>
                <input
                  type="number"
                  min={1}
                  max={pricing.maxGroupSize}
                  value={searchTravellers}
                  onChange={(e) =>
                    setSearchTravellers(Math.max(1, Math.min(pricing.maxGroupSize, Number(e.target.value) || 1)))
                  }
                  className="mt-1.5 w-full h-11 px-3.5 rounded-xl bg-surface-bg border border-line-subtle text-[14px] font-medium text-ink-primary tabular-nums"
                />
              </label>

              <label className="block">
                <span className="text-[12px] font-semibold text-ink-secondary block">Category</span>
                <select
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value as TravelCategory)}
                  className="mt-1.5 w-full h-11 px-3.5 rounded-xl bg-surface-bg border border-line-subtle text-[14px] font-medium text-ink-primary"
                >
                  <option value="Couple">Couple</option>
                  <option value="Friends">Friends</option>
                  <option value="Group">Group</option>
                  <option value="Family">Family</option>
                </select>
              </label>

              <button
                type="submit"
                className="h-11 px-6 rounded-xl bg-brand-purple hover:bg-brand-dark text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Search size={15} aria-hidden="true" />
                <span>Search</span>
              </button>
            </div>
          </motion.form>
        </div>
      </section>

      {/* ======== INTERACTIVE TRAVEL CATEGORIES & CALCULATOR ======== */}
      <section className="mx-auto max-w-[1280px] px-5 sm:px-8 py-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-[580px]">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-bold tracking-[-0.025em] text-ink-primary">
              Choose how you travel
            </h2>
            <p className="mt-2.5 text-[15.5px] leading-relaxed text-ink-secondary">
              Switch between travel categories to see transparent baseline pricing, group
              estimates, and curated North Bengal &amp; Darjeeling recommendations.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Travel categories"
            className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl bg-brand-light border border-line-subtle"
          >
            {CATEGORIES.map((cat) => {
              const selected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-xl text-[14px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-white text-brand-purple shadow-[0_4px_12px_rgba(37,33,58,0.08)]'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          key={activeCategory}
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
        >
          <div className="lg:col-span-5 rounded-3xl bg-white border border-line-subtle p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="text-[13px] font-semibold text-brand-purple">
                {activeCategory} Travel
              </div>
              <h3 className="mt-2 text-[24px] font-bold tracking-[-0.02em] text-ink-primary">
                {activeCategory === 'Couple' &&
                  `₹${pricing.couplePrice.toLocaleString('en-IN')} per couple`}
                {activeCategory === 'Group' &&
                  `₹${pricing.groupPricePerPerson.toLocaleString('en-IN')} per person`}
                {activeCategory === 'Friends' && pricing.friendsPriceNote}
                {activeCategory === 'Family' && pricing.familyPriceNote}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-secondary">
                {CATEGORIES.find((c) => c.id === activeCategory)?.description}
              </p>

              {activeCategory === 'Group' && (
                <div className="mt-6 pt-5 border-t border-line-subtle">
                  <div className="flex items-center justify-between text-[13px] font-medium text-ink-primary">
                    <span>Estimate for group size</span>
                    <span className="tabular-nums text-brand-purple font-semibold">
                      {calcTravellers} travellers
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={pricing.maxGroupSize}
                    value={calcTravellers}
                    onChange={(e) => setCalcTravellers(Number(e.target.value))}
                    aria-label="Number of group travellers"
                    className="mt-3 w-full accent-[#6C3CE9] cursor-pointer"
                  />
                  <div className="mt-2 flex items-baseline justify-between text-[13px] text-ink-secondary tabular-nums">
                    <span>1 = ₹{pricing.groupPricePerPerson.toLocaleString('en-IN')}</span>
                    <span className="text-[18px] font-bold text-ink-primary">
                      ₹{(calcTravellers * pricing.groupPricePerPerson).toLocaleString('en-IN')}
                    </span>
                    <span>
                      {pricing.maxGroupSize} = ₹
                      {(pricing.maxGroupSize * pricing.groupPricePerPerson).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              )}

              {activeCategory === 'Couple' && (
                <div className="mt-6 pt-5 border-t border-line-subtle text-[13.5px] text-ink-secondary">
                  Baseline estimate covers <span className="font-semibold text-ink-primary">2 travellers</span>.
                  Final inclusions and NJP pickup arrangements are confirmed before booking approval.
                </div>
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to={`/book?category=${activeCategory}&travellers=${
                  activeCategory === 'Group' ? calcTravellers : activeCategory === 'Couple' ? 2 : 4
                }`}
                className="px-6 py-3 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[14px] font-semibold transition-colors whitespace-nowrap"
              >
                {activeCategory === 'Friends' || activeCategory === 'Family'
                  ? 'Request a Quote'
                  : `Book ${activeCategory} Trip`}
              </Link>
              <Link
                to="/packages"
                className="text-[14px] font-semibold text-brand-purple hover:text-brand-dark whitespace-nowrap"
              >
                View all packages
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 gap-6">
            {filteredPackages.map((pkg) => (
              <div
                key={pkg.id}
                className="rounded-3xl bg-white border border-line-subtle overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch"
              >
                <div className="sm:col-span-5 min-h-[220px]">
                  <SmartImage
                    src={resolveImage(pkg.imageKey)}
                    alt={pkg.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
                  <div>
                    <div className="text-[12.5px] text-ink-secondary">
                      {pkg.destination}
                      <span className="mx-2" aria-hidden="true">·</span>
                      {pkg.duration}
                      <span className="mx-2" aria-hidden="true">·</span>
                      {pkg.category}
                    </div>
                    <h3 className="mt-1.5 text-[20px] font-bold text-ink-primary">{pkg.title}</h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-ink-secondary">{pkg.summary}</p>
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-4 pt-4 border-t border-line-subtle">
                    <div className="tabular-nums">
                      <div className="text-[12px] text-ink-secondary">Starting price</div>
                      <div className="text-[18px] font-bold text-brand-dark">
                        {pkg.priceType === 'fixed' && `₹${pkg.price.toLocaleString('en-IN')}`}
                        {pkg.priceType === 'per_person' &&
                          `₹${pkg.price.toLocaleString('en-IN')} / person`}
                        {pkg.priceType === 'quote' && 'Request a Quote'}
                      </div>
                    </div>
                    <Link
                      to={`/packages/${pkg.id}`}
                      className="px-5 py-2.5 rounded-full bg-brand-light hover:bg-brand-soft text-brand-dark text-[13.5px] font-semibold transition-colors whitespace-nowrap"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ======== POPULAR DESTINATIONS: DARJEELING ======== */}
      <section className="mx-auto max-w-[1280px] px-5 sm:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-[-0.025em] text-ink-primary">
              Darjeeling Highlights
            </h2>
            <p className="mt-2 text-[15px] text-ink-secondary">
              Heritage tea gardens, mountain railways, sunrise ridges, and quiet hillside villages.
            </p>
          </div>
          <Link
            to="/destinations/darjeeling"
            className="text-[14px] font-semibold text-brand-purple hover:text-brand-dark whitespace-nowrap"
          >
            Explore all Darjeeling &rarr;
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {darjeelingDests.slice(0, 4).map((dest) => (
            <Link
              key={dest.id}
              to={`/destinations/${dest.slug}`}
              className="group rounded-2xl bg-white border border-line-subtle overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_16px_38px_rgba(37,33,58,0.08)] flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <SmartImage
                  src={resolveImage(dest.imageKey)}
                  alt={dest.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-[12px] text-ink-secondary">{dest.region}</div>
                  <h3 className="mt-1 text-[17px] font-semibold text-ink-primary">{dest.name}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-secondary">
                    {dest.shortDescription}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-purple">
                  Explore <ArrowRight size={14} aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ======== POPULAR DESTINATIONS: OFFBEAT NORTH BENGAL ======== */}
      <section className="mx-auto max-w-[1280px] px-5 sm:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-[-0.025em] text-ink-primary">
              Offbeat North Bengal Highlights
            </h2>
            <p className="mt-2 text-[15px] text-ink-secondary">
              Quiet pine villages, tranquil lakes, hillside monasteries, and misty tea towns across North Bengal.
            </p>
          </div>
          <Link
            to="/destinations/north-bengal"
            className="text-[14px] font-semibold text-brand-purple hover:text-brand-dark whitespace-nowrap"
          >
            Explore all North Bengal &rarr;
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {northBengalDests.slice(0, 6).map((dest) => (
            <Link
              key={dest.id}
              to={`/destinations/${dest.slug}`}
              className="group rounded-2xl bg-white border border-line-subtle overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_16px_38px_rgba(37,33,58,0.08)] flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <SmartImage
                  src={resolveImage(dest.imageKey)}
                  alt={dest.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-[12px] text-ink-secondary">
                    {dest.region}
                    {dest.permitRequired && (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        Permit required
                      </>
                    )}
                  </div>
                  <h3 className="mt-1 text-[17px] font-semibold text-ink-primary">{dest.name}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-secondary">
                    {dest.shortDescription}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-purple">
                  Explore <ArrowRight size={14} aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ======== PHOTO GALLERY ======== */}
      <PhotoGallery />

      {/* ======== WHY CHOOSE GHURO ======== */}
      <section className="mx-auto max-w-[1280px] px-5 sm:px-8 py-20">
        <div className="max-w-[600px]">
          <h2 className="text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-[-0.025em] text-ink-primary">
            Why choose GHURO
          </h2>
          <p className="mt-2 text-[15px] text-ink-secondary">
            Built especially for travellers arriving from outside Siliguri who want a calm,
            dependable Eastern Himalayan journey.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Compass,
              title: 'Carefully Planned Journeys',
              text: 'Thoughtfully paced Darjeeling and North Bengal routes tailored around realistic drive times and weather.',
            },
            {
              icon: Wallet,
              title: 'Affordable Travel Packages',
              text: 'Transparent baseline pricing starting at ₹3,100 per person for groups and ₹6,000 per couple.',
            },
            {
              icon: Train,
              title: 'Convenient NJP Pickup',
              text: 'Request coordinated pickup from New Jalpaiguri Railway Station right inside your booking.',
            },
            {
              icon: ShieldCheck,
              title: 'Local Travel Experiences',
              text: 'Authentic tea-estate walks, heritage rail rides, and peaceful North Bengal village stays.',
            },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl bg-white border border-line-subtle p-6">
              <div className="w-11 h-11 rounded-xl bg-brand-light text-brand-purple flex items-center justify-center">
                <item.icon size={20} strokeWidth={2} aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-[16.5px] font-semibold text-ink-primary">{item.title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-secondary">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ======== NJP PICKUP SECTION ======== */}
      <section className="mx-auto max-w-[1280px] px-5 sm:px-8 pb-20">
        <div className="rounded-3xl bg-gradient-to-br from-brand-dark via-[#391b86] to-[#25164f] text-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
            <div className="text-[13px] font-medium text-brand-soft">NJP Railway Station Pickup</div>
            <h2 className="mt-2 text-[clamp(1.85rem,3.4vw,2.7rem)] font-bold tracking-[-0.025em] leading-[1.12]">
              Your Journey Begins at NJP.
            </h2>
            <p className="mt-4 text-[15.5px] leading-relaxed text-white/85 max-w-[54ch]">
              Travelling from outside Siliguri? GHURO helps you begin your mountain journey with
              convenient pickup arrangements from New Jalpaiguri Railway Station.
            </p>
            <p className="mt-3 text-[13px] text-white/65 max-w-[54ch]">
              Pickup arrangements, vehicle availability, and applicable charges must be confirmed
              by our team before your booking is finalized.
            </p>
            <div className="mt-7">
              <Link
                to="/book?pickup=NJP"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-brand-dark hover:bg-brand-light text-[14.5px] font-semibold transition-colors whitespace-nowrap"
              >
                <span>Request NJP Pickup</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 min-h-[260px]">
            <SmartImage
              src={resolveImage('yumthang_nathula')}
              alt="Scenic Himalayan mountain road journey from NJP into North Bengal hills"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* ======== FEATURED PACKAGES ======== */}
      <section className="mx-auto max-w-[1280px] px-5 sm:px-8 pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-[-0.025em] text-ink-primary">
              Featured Packages
            </h2>
            <p className="mt-2 text-[15px] text-ink-secondary">
              Pre-planned baselines with transparent pricing. Every trip request is reviewed before confirmation.
            </p>
          </div>
          <Link to="/packages" className="text-[14px] font-semibold text-brand-purple hover:text-brand-dark whitespace-nowrap">
            Compare all packages &rarr;
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="rounded-2xl bg-white border border-line-subtle overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/3] overflow-hidden">
                  <SmartImage
                    src={resolveImage(pkg.imageKey)}
                    alt={pkg.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <div className="text-[12px] text-ink-secondary">
                    {pkg.destination}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {pkg.category}
                  </div>
                  <h3 className="mt-1 text-[16.5px] font-semibold text-ink-primary leading-snug">
                    {pkg.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] text-ink-secondary">{pkg.duration}</p>
                </div>
              </div>
              <div className="px-5 pb-5 pt-3 border-t border-line-subtle flex items-center justify-between gap-3">
                <div className="text-[15.5px] font-bold text-brand-dark tabular-nums">
                  {pkg.priceType === 'fixed' && `₹${pkg.price.toLocaleString('en-IN')}`}
                  {pkg.priceType === 'per_person' && `₹${pkg.price.toLocaleString('en-IN')}/p`}
                  {pkg.priceType === 'quote' && 'Quote'}
                </div>
                <Link
                  to={`/packages/${pkg.id}`}
                  className="px-4 py-2 rounded-full bg-brand-light hover:bg-brand-soft text-brand-dark text-[12.5px] font-semibold whitespace-nowrap"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ======== HOW GHURO WORKS ======== */}
      <section className="bg-white border-y border-line-subtle py-20">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <h2 className="text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-[-0.025em] text-ink-primary">
            How GHURO Works
          </h2>
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { step: '01', title: 'Choose destinations & category', text: 'Pick Darjeeling, offbeat North Bengal, or both and select Couple, Friends, Group, or Family.' },
              { step: '02', title: 'Share travel & NJP pickup details', text: 'Tell us your travel date, headcount, arrival time, and optional train number.' },
              { step: '03', title: 'Submit booking request', text: 'Receive a unique booking ID saved in your dashboard with Pending status.' },
              { step: '04', title: 'Review & confirmation', text: 'Our team verifies availability, permits, and pickup before confirming your trip.' },
            ].map((item) => (
              <div key={item.step}>
                <div className="text-[13px] font-bold text-brand-purple tabular-nums">
                  Step {item.step}
                </div>
                <h3 className="mt-2 text-[17px] font-semibold text-ink-primary">{item.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-secondary">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======== REVIEWS & DEMONSTRATION PLACEHOLDERS ======== */}
      <section className="mx-auto max-w-[1280px] px-5 sm:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-[-0.025em] text-ink-primary">
              Traveller Feedback
            </h2>
            <p className="mt-2 text-[14.5px] text-ink-secondary">
              {reviews.length > 0
                ? 'Verified reviews submitted by guests after completed trips.'
                : 'Showing clearly marked demonstration examples until verified guests submit reviews after completed trips.'}
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {(reviews.length > 0
            ? reviews.slice(0, 3).map((r) => ({
                id: r.id,
                name: r.customerName,
                rating: r.rating,
                review: r.comment,
                destination: r.destination,
                travelDate: r.travelDate,
                demo: false,
              }))
            : DEMO_TESTIMONIALS.map((d) => ({ ...d, demo: true }))
          ).map((item) => (
            <div key={item.id} className="rounded-2xl bg-white border border-line-subtle p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 text-[#d99b1e]" aria-label={`${item.rating} out of 5 stars`}>
                    {Array.from({ length: Math.min(5, Math.max(1, item.rating)) }).map((_, i) => (
                      <Star key={i} size={14} className="fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  {item.demo && (
                    <span className="text-[11.5px] text-ink-secondary">Demonstration example</span>
                  )}
                </div>
                <p className="mt-3.5 text-[14px] leading-relaxed text-ink-primary">
                  &ldquo;{item.review}&rdquo;
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-line-subtle text-[12.5px] text-ink-secondary">
                <span className="font-semibold text-ink-primary">{item.name}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{item.destination}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ======== FAQS ======== */}
      <section className="mx-auto max-w-[900px] px-5 sm:px-8 pb-20">
        <h2 className="text-[clamp(1.75rem,3vw,2.25rem)] font-bold tracking-[-0.025em] text-ink-primary text-center">
          Frequently Asked Questions
        </h2>
        <div className="mt-8 divide-y divide-line-subtle border-y border-line-subtle bg-white rounded-2xl px-6">
          {FAQ_ITEMS.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={item.question} className="py-4">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left text-[15px] font-semibold text-ink-primary cursor-pointer"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-brand-purple transition-transform ${
                      expanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {expanded && (
                  <p className="mt-2.5 text-[14px] leading-relaxed text-ink-secondary">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ======== NEWSLETTER + FINAL CTA ======== */}
      <section className="mx-auto max-w-[1280px] px-5 sm:px-8 pb-24">
        <div className="rounded-3xl bg-brand-light border border-line-subtle p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <h2 className="text-[clamp(1.65rem,3vw,2.25rem)] font-bold tracking-[-0.025em] text-ink-primary">
              Ready to plan your mountain escape?
            </h2>
            <p className="mt-2.5 text-[15px] text-ink-secondary max-w-[54ch]">
              Request a pre-planned package or build your own North Bengal and Darjeeling itinerary with
              optional NJP pickup coordination.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/book"
                className="px-6 py-3 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[14.5px] font-semibold transition-colors whitespace-nowrap"
              >
                Book Your Trip
              </Link>
              <Link
                to="/build-your-trip"
                className="px-6 py-3 rounded-full bg-white hover:bg-brand-soft/60 border border-line-subtle text-ink-primary text-[14.5px] font-semibold transition-colors whitespace-nowrap"
              >
                Build Your Own Trip
              </Link>
            </div>
          </div>

          <form onSubmit={handleNewsletterSubmit} className="lg:col-span-5">
            <label htmlFor="ghuro-news" className="block text-[13.5px] font-semibold text-ink-primary">
              Seasonal updates &amp; permit notices
            </label>
            <div className="mt-2 flex flex-col sm:flex-row gap-2.5">
              <input
                id="ghuro-news"
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 h-11 px-4 rounded-full bg-white border border-line-subtle text-[14px]"
              />
              <button
                type="submit"
                disabled={newsletterBusy}
                className="h-11 px-6 rounded-full bg-ink-primary hover:bg-brand-dark text-white text-[14px] font-medium transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                {newsletterBusy ? 'Saving...' : 'Subscribe'}
              </button>
            </div>
            {newsletterStatus && (
              <p className="mt-2 text-[12.5px] text-brand-dark">{newsletterStatus}</p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
