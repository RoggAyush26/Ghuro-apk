import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ArrowRight, Calendar, Clock, MapPin } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { resolveImage, type Region } from '../data/ghuroCatalog';
import { SmartImage } from '../components/SmartImage';

export function DestinationsListPage({ forcedRegion }: { forcedRegion?: Region }) {
  const { destinations } = useFirebase();
  const [regionFilter, setRegionFilter] = useState<'All' | Region>(forcedRegion || 'All');

  const activeFilter = forcedRegion || regionFilter;
  const visible =
    activeFilter === 'All'
      ? destinations
      : destinations.filter((d) => d.region === activeFilter);

  return (
    <div className="pt-28 pb-24 mx-auto max-w-[1280px] px-5 sm:px-8">
      <div className="max-w-[680px]">
        <div className="text-[13px] font-semibold text-brand-purple">
          {forcedRegion ? forcedRegion : 'Explore Destinations'}
        </div>
        <h1 className="mt-2 text-[clamp(2rem,4vw,3rem)] font-bold tracking-[-0.025em] text-ink-primary">
          {forcedRegion === 'Darjeeling' && 'Discover Darjeeling'}
          {forcedRegion === 'North Bengal' && 'Discover Offbeat North Bengal'}
          {!forcedRegion && 'North Bengal & Darjeeling Destinations'}
        </h1>
        <p className="mt-3 text-[15.5px] leading-relaxed text-ink-secondary">
          Explore tea gardens, heritage rail loops, monasteries, glacial alpine lakes, and peaceful
          Himalayan villages. High-altitude locations carry clear permit advisories.
        </p>
      </div>

      {!forcedRegion && (
        <div className="mt-8 inline-flex items-center gap-1 p-1.5 rounded-2xl bg-brand-light border border-line-subtle">
          {(['All', 'Darjeeling', 'North Bengal'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setRegionFilter(tab)}
              className={`px-4 py-2 rounded-xl text-[14px] font-semibold transition-all cursor-pointer ${
                activeFilter === tab
                  ? 'bg-white text-brand-purple shadow-sm'
                  : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      )}

      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((dest) => (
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
            <div className="p-6 flex-1 flex flex-col justify-between">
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
                <h2 className="mt-1 text-[19px] font-semibold text-ink-primary">{dest.name}</h2>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-secondary">
                  {dest.shortDescription}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-brand-purple">
                View guide <ArrowRight size={14} aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function DestinationDetailPage() {
  const { slug } = useParams();
  const { destinations, packages } = useFirebase();

  const dest = destinations.find((d) => d.slug === slug || d.id === slug);

  if (!dest) {
    return (
      <div className="pt-36 pb-24 px-5 text-center">
        <h1 className="text-2xl font-bold text-ink-primary">Destination not found</h1>
        <Link to="/destinations" className="mt-4 inline-flex text-brand-purple font-semibold">
          Back to all destinations
        </Link>
      </div>
    );
  }

  const related = packages.filter(
    (p) => p.destination === dest.region || p.destination === 'Both'
  );

  return (
    <div className="pt-24 pb-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <Link
          to={`/destinations/${dest.region === 'North Bengal' ? 'north-bengal' : 'darjeeling'}`}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-ink-secondary hover:text-brand-purple"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to {dest.region}
        </Link>

        <div className="mt-5 rounded-3xl overflow-hidden aspect-[16/9] max-h-[500px] border border-line-subtle bg-white">
          <SmartImage
            src={resolveImage(dest.imageKey)}
            alt={dest.name}
            loading="eager"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8">
            <div className="text-[13px] font-semibold text-brand-purple">
              {dest.region}
              {dest.permitRequired && ' · Protected / Permit-controlled area'}
            </div>
            <h1 className="mt-2 text-[clamp(2rem,4vw,3rem)] font-bold tracking-[-0.025em] text-ink-primary">
              {dest.name}
            </h1>
            <p className="mt-4 text-[16px] leading-[1.7] text-ink-secondary">{dest.overview}</p>

            {dest.permitRequired && (
              <div className="mt-8 rounded-2xl bg-[#fff8ef] border border-[#f2dcc0] p-5 flex gap-3.5">
                <AlertTriangle size={20} className="text-[#b86214] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="text-[15px] font-semibold text-[#7a3f0b]">
                    Permit &amp; Weather Advisory
                  </h2>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-[#7a3f0b]/90">
                    {dest.permitNote} Access is never guaranteed.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-10">
              <h2 className="text-[20px] font-bold text-ink-primary">Main Attractions</h2>
              <ul className="mt-4 divide-y divide-line-subtle border-y border-line-subtle">
                {dest.attractions.map((item) => (
                  <li key={item} className="py-3.5 text-[15px] text-ink-primary">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-10">
              <h2 className="text-[20px] font-bold text-ink-primary">Related Tour Packages</h2>
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {related.slice(0, 4).map((pkg) => (
                  <Link
                    key={pkg.id}
                    to={`/packages/${pkg.id}`}
                    className="rounded-2xl bg-white border border-line-subtle p-5 hover:border-brand-purple/40 transition-colors"
                  >
                    <div className="text-[12px] text-ink-secondary">
                      {pkg.category} · {pkg.duration}
                    </div>
                    <h3 className="mt-1 text-[16.5px] font-semibold text-ink-primary">{pkg.title}</h3>
                    <div className="mt-3 text-[15px] font-bold text-brand-dark tabular-nums">
                      {pkg.priceType === 'fixed' && `₹${pkg.price.toLocaleString('en-IN')}`}
                      {pkg.priceType === 'per_person' && `₹${pkg.price.toLocaleString('en-IN')} / person`}
                      {pkg.priceType === 'quote' && 'Request a Quote'}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl bg-white border border-line-subtle p-6 space-y-4">
              <h2 className="text-[17px] font-bold text-ink-primary">Travel Information</h2>
              <div className="flex gap-3 text-[13.5px]">
                <Calendar size={17} className="text-brand-purple shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-ink-primary">Best time to visit</div>
                  <div className="text-ink-secondary mt-0.5">{dest.bestTimeToVisit}</div>
                </div>
              </div>
              <div className="flex gap-3 text-[13.5px]">
                <Clock size={17} className="text-brand-purple shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-ink-primary">Suggested duration</div>
                  <div className="text-ink-secondary mt-0.5">{dest.suggestedDuration}</div>
                </div>
              </div>
              <div className="flex gap-3 text-[13.5px]">
                <MapPin size={17} className="text-brand-purple shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-ink-primary">Access &amp; distance</div>
                  <div className="text-ink-secondary mt-0.5">{dest.distanceNote}</div>
                </div>
              </div>

              <div className="pt-4 border-t border-line-subtle flex flex-col gap-2.5">
                <Link
                  to={`/book?destination=${dest.region}`}
                  className="w-full py-3 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[14px] font-semibold text-center transition-colors"
                >
                  Book a {dest.region} Trip
                </Link>
                <Link
                  to="/build-your-trip"
                  className="w-full py-3 rounded-full bg-brand-light hover:bg-brand-soft text-brand-dark text-[14px] font-semibold text-center transition-colors"
                >
                  Customize Itinerary
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
