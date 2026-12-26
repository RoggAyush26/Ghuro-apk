import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, MessageCircle, X } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import {
  resolveImage,
  type DestinationScope,
  type TravelCategory,
} from '../data/ghuroCatalog';
import { SmartImage } from '../components/SmartImage';

export function PackagesListPage() {
  const { packages, pricing } = useFirebase();
  const [searchParams] = useSearchParams();

  const [destFilter, setDestFilter] = useState<'All' | DestinationScope>(
    (searchParams.get('destination') as DestinationScope) || 'All'
  );
  const [catFilter, setCatFilter] = useState<'All' | TravelCategory>(
    (searchParams.get('category') as TravelCategory) || 'All'
  );
  const [groupCount, setGroupCount] = useState<number>(() => {
    const raw = Number(searchParams.get('travellers'));
    if (Number.isFinite(raw) && raw >= 1 && raw <= pricing.maxGroupSize) return raw;
    return 5;
  });

  const filtered = useMemo(() => {
    return packages.filter((pkg) => {
      if (destFilter !== 'All' && pkg.destination !== destFilter && pkg.destination !== 'Both') {
        return false;
      }
      if (catFilter !== 'All' && pkg.category !== catFilter) return false;
      return true;
    });
  }, [packages, destFilter, catFilter]);

  const milestones = [1, 5, 10, 15, pricing.maxGroupSize];

  return (
    <div className="pt-28 pb-24 mx-auto max-w-[1280px] px-5 sm:px-8">
      <div className="max-w-[700px]">
        <div className="text-[13px] font-semibold text-brand-purple">Tour Packages &amp; Pricing</div>
        <h1 className="mt-2 text-[clamp(2rem,4vw,3rem)] font-bold tracking-[-0.025em] text-ink-primary">
          North Bengal &amp; Darjeeling Packages
        </h1>
        <p className="mt-3 text-[15.5px] leading-relaxed text-ink-secondary">
          Clear baseline pricing for couples and groups, plus custom quotations for friends and
          families. Every booking request is reviewed manually before confirmation.
        </p>
      </div>

      {/* Interactive Pricing Calculator */}
      <div className="mt-8 rounded-3xl bg-white border border-line-subtle p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5">
          <h2 className="text-[20px] font-bold text-ink-primary">Group Price Calculator</h2>
          <p className="mt-1.5 text-[14px] text-ink-secondary">
            ₹{pricing.groupPricePerPerson.toLocaleString('en-IN')} per person · Max{' '}
            {pricing.maxGroupSize} travellers per group booking. Couple package is ₹
            {pricing.couplePrice.toLocaleString('en-IN')} for 2 travellers.
          </p>
          <div className="mt-5">
            <div className="flex items-center justify-between text-[13.5px] font-medium">
              <span>Selected group size</span>
              <span className="font-bold text-brand-purple tabular-nums">
                {groupCount} {groupCount === 1 ? 'traveller' : 'travellers'}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={pricing.maxGroupSize}
              value={groupCount}
              onChange={(e) => setGroupCount(Number(e.target.value))}
              aria-label="Group size calculator slider"
              className="mt-2.5 w-full accent-[#6C3CE9] cursor-pointer"
            />
          </div>
        </div>

        <div className="lg:col-span-4 lg:border-x lg:border-line-subtle lg:px-8">
          <div className="text-[12.5px] font-medium text-ink-secondary">Estimated group total</div>
          <div className="mt-1 text-[34px] font-bold tracking-[-0.03em] text-brand-dark tabular-nums">
            ₹{(groupCount * pricing.groupPricePerPerson).toLocaleString('en-IN')}
          </div>
          <div className="mt-1 text-[12.5px] text-ink-secondary tabular-nums">
            {groupCount} &times; ₹{pricing.groupPricePerPerson.toLocaleString('en-IN')} baseline estimate
          </div>
          <Link
            to={`/book?category=Group&travellers=${groupCount}`}
            className="mt-4 inline-flex px-5 py-2.5 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[13.5px] font-semibold transition-colors"
          >
            Book for {groupCount}
          </Link>
        </div>

        <div className="lg:col-span-3">
          <div className="text-[12.5px] font-semibold text-ink-primary mb-2">Reference table</div>
          <ul className="space-y-1.5 text-[13px] tabular-nums">
            {milestones.map((m) => (
              <li key={m} className="flex items-center justify-between text-ink-secondary">
                <span>{m} {m === 1 ? 'traveller' : 'travellers'}</span>
                <span className="font-semibold text-ink-primary">
                  ₹{(m * pricing.groupPricePerPerson).toLocaleString('en-IN')}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-10 flex flex-wrap items-center gap-4">
        <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-brand-light border border-line-subtle">
          {(['All', 'Darjeeling', 'North Bengal', 'Both'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDestFilter(d)}
              className={`px-3.5 py-2 rounded-xl text-[13.5px] font-semibold transition-colors cursor-pointer ${
                destFilter === d ? 'bg-white text-brand-purple shadow-sm' : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              {d === 'Both' ? 'Combined' : d}
            </button>
          ))}
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-brand-light border border-line-subtle">
          {(['All', 'Couple', 'Friends', 'Group', 'Family'] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`px-3.5 py-2 rounded-xl text-[13.5px] font-semibold transition-colors cursor-pointer ${
                catFilter === c ? 'bg-white text-brand-purple shadow-sm' : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Package Cards */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-7">
        {filtered.length === 0 ? (
          <div className="md:col-span-2 rounded-2xl bg-white border border-line-subtle p-10 text-center text-ink-secondary">
            No packages match this filter combination. Try switching to All or build a custom trip.
          </div>
        ) : (
          filtered.map((pkg) => (
            <article
              key={pkg.id}
              className="rounded-3xl bg-white border border-line-subtle overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] overflow-hidden">
                  <SmartImage
                    src={resolveImage(pkg.imageKey)}
                    alt={pkg.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 sm:p-7">
                  <div className="text-[12.5px] text-ink-secondary">
                    {pkg.destination}
                    <span className="mx-2" aria-hidden="true">·</span>
                    {pkg.category}
                    <span className="mx-2" aria-hidden="true">·</span>
                    {pkg.duration}
                  </div>
                  <h2 className="mt-1.5 text-[22px] font-bold text-ink-primary">{pkg.title}</h2>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-ink-secondary">{pkg.summary}</p>
                  <p className="mt-3 text-[13px] text-ink-secondary">
                    <span className="font-semibold text-ink-primary">Stops: </span>
                    {pkg.destinationsList.join(', ')}
                  </p>
                </div>
              </div>

              <div className="px-6 sm:px-7 pb-6 pt-4 border-t border-line-subtle flex flex-wrap items-center justify-between gap-4">
                <div className="tabular-nums">
                  <div className="text-[12px] text-ink-secondary">
                    {pkg.priceType === 'fixed'
                      ? 'Couple baseline (2 travellers)'
                      : pkg.priceType === 'per_person'
                        ? `Per person (max ${pkg.maxTravellers})`
                        : 'Tailored quotation'}
                  </div>
                  <div className="text-[20px] font-bold text-brand-dark">
                    {pkg.priceType === 'fixed' && `₹${pkg.price.toLocaleString('en-IN')}`}
                    {pkg.priceType === 'per_person' && `₹${pkg.price.toLocaleString('en-IN')} / person`}
                    {pkg.priceType === 'quote' && 'Request a Quote'}
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Link
                    to={`/packages/${pkg.id}`}
                    className="px-5 py-2.5 rounded-full bg-brand-light hover:bg-brand-soft text-brand-dark text-[13.5px] font-semibold"
                  >
                    Details
                  </Link>
                  <Link
                    to={`/book?package=${pkg.id}`}
                    className="px-5 py-2.5 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[13.5px] font-semibold"
                  >
                    {pkg.priceType === 'quote' ? 'Request Quote' : 'Book'}
                  </Link>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      <p className="mt-10 text-[13px] leading-relaxed text-ink-secondary">{pricing.seasonalNote}</p>
    </div>
  );
}

export function PackageDetailPage() {
  const { id } = useParams();
  const { packages, pricing } = useFirebase();
  const pkg = packages.find((p) => p.id === id);

  if (!pkg) {
    return (
      <div className="pt-36 pb-24 px-5 text-center">
        <h1 className="text-2xl font-bold text-ink-primary">Package not found</h1>
        <Link to="/packages" className="mt-4 inline-flex text-brand-purple font-semibold">
          Browse all packages
        </Link>
      </div>
    );
  }

  const sanitizedWa = pricing.whatsappNumber.replace(/[^\d]/g, '');
  const waMsg = `Hello GHURO! I would like details about the "${pkg.title}" package.`;

  return (
    <div className="pt-24 pb-24 mx-auto max-w-[1200px] px-5 sm:px-8">
      <Link
        to="/packages"
        className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-ink-secondary hover:text-brand-purple"
      >
        <ArrowLeft size={15} aria-hidden="true" />
        Back to packages
      </Link>

      <div className="mt-5 rounded-3xl overflow-hidden aspect-[16/9] max-h-[480px] border border-line-subtle bg-white">
        <SmartImage
          src={resolveImage(pkg.imageKey)}
          alt={pkg.title}
          loading="eager"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8">
          <div>
            <div className="text-[13px] font-semibold text-brand-purple">
              {pkg.destination} · {pkg.category} · {pkg.duration}
            </div>
            <h1 className="mt-2 text-[clamp(2rem,4vw,2.85rem)] font-bold tracking-[-0.025em] text-ink-primary">
              {pkg.title}
            </h1>
            <p className="mt-3 text-[16px] leading-[1.7] text-ink-secondary">{pkg.overview}</p>
          </div>

          <section>
            <h2 className="text-[20px] font-bold text-ink-primary">Included Destinations</h2>
            <p className="mt-2 text-[15px] text-ink-secondary">
              {pkg.destinationsList.join(' · ')}
            </p>
          </section>

          <section className="rounded-2xl bg-white border border-line-subtle p-6 space-y-4">
            <h2 className="text-[19px] font-bold text-ink-primary">
              Configurable Trip Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-[14px]">
              <div>
                <h3 className="font-semibold text-ink-primary">Day-wise itinerary</h3>
                <p className="mt-1 text-ink-secondary leading-relaxed">{pkg.itineraryNote}</p>
              </div>
              <div>
                <h3 className="font-semibold text-ink-primary">Transportation</h3>
                <p className="mt-1 text-ink-secondary leading-relaxed">{pkg.transportNote}</p>
              </div>
              <div>
                <h3 className="font-semibold text-ink-primary">Accommodation</h3>
                <p className="mt-1 text-ink-secondary leading-relaxed">{pkg.accommodationNote}</p>
              </div>
              <div>
                <h3 className="font-semibold text-ink-primary">Meals</h3>
                <p className="mt-1 text-ink-secondary leading-relaxed">{pkg.mealsNote}</p>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white border border-line-subtle p-6">
              <h2 className="text-[17px] font-bold text-ink-primary">Inclusions</h2>
              <ul className="mt-3 space-y-2.5 text-[14px] text-ink-secondary">
                {pkg.inclusions.map((inc) => (
                  <li key={inc} className="flex gap-2.5">
                    <Check size={16} className="text-[#1f8a52] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-white border border-line-subtle p-6">
              <h2 className="text-[17px] font-bold text-ink-primary">Exclusions</h2>
              <ul className="mt-3 space-y-2.5 text-[14px] text-ink-secondary">
                {pkg.exclusions.map((exc) => (
                  <li key={exc} className="flex gap-2.5">
                    <X size={16} className="text-[#a8384c] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{exc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <p className="text-[13px] leading-relaxed text-ink-secondary">
            Important travel information: North Bengal hill routes, sunrise visibility at Tiger
            Hill, and Darjeeling Himalayan Railway schedules remain subject to weather and
            operational availability.
          </p>
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-3xl bg-white border border-line-subtle p-6 shadow-[0_12px_36px_rgba(37,33,58,0.06)]">
            <div className="text-[12.5px] text-ink-secondary">Baseline price</div>
            <div className="mt-1 text-[28px] font-bold text-brand-dark tabular-nums">
              {pkg.priceType === 'fixed' && `₹${pkg.price.toLocaleString('en-IN')}`}
              {pkg.priceType === 'per_person' && `₹${pkg.price.toLocaleString('en-IN')} / person`}
              {pkg.priceType === 'quote' && 'Request a Quote'}
            </div>
            <div className="mt-1 text-[13px] text-ink-secondary">
              Max capacity: {pkg.maxTravellers} travellers · Available: {pkg.available ? 'Yes' : 'On request'}
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <Link
                to={`/book?package=${pkg.id}`}
                className="w-full py-3.5 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[14.5px] font-semibold text-center transition-colors"
              >
                {pkg.priceType === 'quote' ? 'Request Quotation' : 'Book This Package'}
              </Link>
              {sanitizedWa.length >= 10 && (
                <a
                  href={`https://wa.me/${sanitizedWa}?text=${encodeURIComponent(waMsg)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 rounded-full bg-[#1f8a52] hover:bg-[#197244] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  <span>Enquire on WhatsApp</span>
                </a>
              )}
              <Link
                to="/build-your-trip"
                className="w-full py-3 rounded-full bg-brand-light hover:bg-brand-soft text-brand-dark text-[14px] font-semibold text-center transition-colors"
              >
                Customize This Trip
              </Link>
            </div>
            <p className="mt-4 text-[12px] leading-relaxed text-ink-secondary">
              Submitting a booking request saves it as Pending. It is confirmed only after our team
              verifies dates, vehicles, and permits.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
