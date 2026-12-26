import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Train } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useFirebase } from '../context/FirebaseContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { DestinationScope, TravelCategory } from '../data/ghuroCatalog';
import { GhuroLogo } from '../components/GhuroLogo';

function generateBookingId(): string {
  const stamp = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `GHR-${stamp}-${rand}`;
}

export function BookTripPage() {
  const { packages, pricing, user, profile, signInWithGoogle } = useFirebase();
  const [searchParams] = useSearchParams();

  const initialPkg = packages.find((p) => p.id === searchParams.get('package'));

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [destination, setDestination] = useState<DestinationScope>(
    (searchParams.get('destination') as DestinationScope) || initialPkg?.destination || 'Both'
  );
  const [category, setCategory] = useState<TravelCategory>(
    (searchParams.get('category') as TravelCategory) || initialPkg?.category || 'Couple'
  );
  const [packageId, setPackageId] = useState<string>(initialPkg?.id || packages[0]?.id || 'couple-escape');
  const [travelDate, setTravelDate] = useState(searchParams.get('date') || '');
  const [travellers, setTravellers] = useState<number>(() => {
    const raw = Number(searchParams.get('travellers'));
    if (Number.isFinite(raw) && raw >= 1 && raw <= 20) return raw;
    return category === 'Couple' ? 2 : 5;
  });

  // Customer info
  const [customerName, setCustomerName] = useState(profile?.displayName || '');
  const [customerEmail, setCustomerEmail] = useState(profile?.email || '');
  const [customerPhone, setCustomerPhone] = useState(profile?.phone || '');
  const [customerCity, setCustomerCity] = useState(profile?.city || '');
  const [specialRequirements, setSpecialRequirements] = useState('');

  // Pickup details
  const [pickupType, setPickupType] = useState<'NJP Railway Station' | 'Other' | 'None'>(
    searchParams.get('pickup') === 'NJP' ? 'NJP Railway Station' : 'NJP Railway Station'
  );
  const [pickupLocation, setPickupLocation] = useState('New Jalpaiguri (NJP) Railway Station');
  const [pickupDate, setPickupDate] = useState('');
  const [arrivalTime, setArrivalTime] = useState('');
  const [trainNumber, setTrainNumber] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdBooking, setCreatedBooking] = useState<{
    bookingId: string;
    total: number;
    pricingMode: 'fixed' | 'quote';
  } | null>(null);

  const selectedPkg = useMemo(
    () => packages.find((p) => p.id === packageId) || packages[0],
    [packages, packageId]
  );

  const calculatedPricing = useMemo(() => {
    if (!selectedPkg || selectedPkg.priceType === 'quote' || category === 'Friends' || category === 'Family') {
      return { total: 0, mode: 'quote' as const };
    }
    if (selectedPkg.priceType === 'fixed' || category === 'Couple') {
      return { total: selectedPkg.price || pricing.couplePrice, mode: 'fixed' as const };
    }
    const count = Math.max(1, Math.min(pricing.maxGroupSize, travellers));
    return { total: count * (selectedPkg.price || pricing.groupPricePerPerson), mode: 'fixed' as const };
  }, [selectedPkg, category, travellers, pricing]);

  const effectiveTravellers = category === 'Couple' ? 2 : Math.max(1, Math.min(20, travellers));

  const handleSubmit = async () => {
    if (!user) {
      setError('Please sign in with Google to submit and track your booking request.');
      return;
    }
    const finalName = (customerName || profile?.displayName || user.displayName || '').trim();
    const finalEmail = (customerEmail || profile?.email || user.email || '').trim();
    if (!finalName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(finalEmail)) {
      setError('Please enter a valid full name and email address.');
      return;
    }
    if (customerPhone.trim().length < 7 || !customerCity.trim()) {
      setError('Please enter your phone number and city.');
      return;
    }
    if (!travelDate) {
      setError('Please select your preferred travel date.');
      return;
    }

    setError(null);
    setSubmitting(true);
    const bookingId = generateBookingId();
    const path = `bookings/${bookingId}`;

    try {
      await setDoc(doc(db, 'bookings', bookingId), {
        bookingId,
        userId: user.uid,
        packageId: selectedPkg?.id || 'custom',
        packageName: (selectedPkg?.title || `${destination} ${category} Trip`).slice(0, 120),
        destination,
        category,
        travelDate,
        travellers: effectiveTravellers,
        estimatedTotal: calculatedPricing.total,
        pricingMode: calculatedPricing.mode,
        customerName: finalName.slice(0, 100),
        customerEmail: finalEmail.slice(0, 160),
        customerPhone: customerPhone.trim().slice(0, 24),
        customerCity: customerCity.trim().slice(0, 80),
        specialRequirements: specialRequirements.trim().slice(0, 600),
        pickupType,
        pickupLocation:
          pickupType === 'None'
            ? ''
            : pickupType === 'NJP Railway Station'
              ? 'New Jalpaiguri (NJP) Railway Station'
              : pickupLocation.trim().slice(0, 160),
        pickupDate: pickupType === 'None' ? '' : (pickupDate || travelDate).slice(0, 20),
        arrivalTime: pickupType === 'None' ? '' : arrivalTime.trim().slice(0, 20),
        trainNumber: pickupType === 'None' ? '' : trainNumber.trim().slice(0, 30),
        pickupStatus: pickupType === 'None' ? 'Not Requested' : 'Pending Confirmation',
        status: 'Pending',
        paymentStatus: calculatedPricing.mode === 'quote' ? 'Not Applicable' : 'Payment Pending',
        paymentReference: '',
        internalNotes: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCreatedBooking({
        bookingId,
        total: calculatedPricing.total,
        pricingMode: calculatedPricing.mode,
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, path);
      } catch {
        setError('Could not save your booking request. Please verify your connection and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (createdBooking) {
    return (
      <div className="pt-32 pb-24 px-5">
        <div className="mx-auto max-w-[640px] rounded-3xl bg-white border border-line-subtle p-8 sm:p-10 shadow-[0_18px_50px_rgba(37,33,58,0.08)]">
          <div className="flex items-center justify-between gap-4 pb-6 border-b border-line-subtle">
            <GhuroLogo size="card" />
            <span className="text-[12.5px] font-semibold text-[#9a6309]">Status: Pending Review</span>
          </div>

          <div className="mt-6 flex items-start gap-3">
            <CheckCircle2 size={28} className="text-[#1f8a52] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h1 className="text-[24px] font-bold text-ink-primary">Booking request submitted</h1>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-secondary">
                Your trip is <strong className="text-ink-primary">not yet confirmed or paid</strong>.
                An administrator will verify dates, vehicle availability, NJP pickup, and route
                availability before confirming your booking.
              </p>
            </div>
          </div>

          <dl className="mt-6 rounded-2xl bg-surface-bg border border-line-subtle p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14px]">
            <div>
              <dt className="text-[12px] text-ink-secondary">Booking ID</dt>
              <dd className="font-bold text-brand-dark tabular-nums mt-0.5">{createdBooking.bookingId}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-ink-secondary">Destination &amp; Category</dt>
              <dd className="font-semibold text-ink-primary mt-0.5">{destination} · {category}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-ink-secondary">Travel Date &amp; Travellers</dt>
              <dd className="font-semibold text-ink-primary tabular-nums mt-0.5">
                {travelDate} · {effectiveTravellers}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-ink-secondary">Estimated Total</dt>
              <dd className="font-bold text-ink-primary tabular-nums mt-0.5">
                {createdBooking.pricingMode === 'quote'
                  ? 'Custom Quotation Pending'
                  : `₹${createdBooking.total.toLocaleString('en-IN')}`}
              </dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to={`/bookings/${createdBooking.bookingId}`}
              className="px-6 py-3 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[14px] font-semibold"
            >
              Track Booking
            </Link>
            <Link
              to="/dashboard"
              className="px-6 py-3 rounded-full border border-line-subtle text-ink-primary text-[14px] font-semibold hover:bg-brand-light"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-24 mx-auto max-w-[1040px] px-5 sm:px-8">
      <div className="max-w-[660px]">
        <div className="text-[13px] font-semibold text-brand-purple">Multi-Step Booking Request</div>
        <h1 className="mt-2 text-[clamp(2rem,4vw,2.85rem)] font-bold tracking-[-0.025em] text-ink-primary">
          Book Your Himalayan Journey
        </h1>
        <p className="mt-2 text-[15px] text-ink-secondary">
          Submitting creates a <strong>Pending</strong> request saved in your account. Payment and
          final confirmation happen only after review.
        </p>
      </div>

      {/* Stepper */}
      <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[
          { num: 1, label: '01. Trip & Package' },
          { num: 2, label: '02. Traveller Info' },
          { num: 3, label: '03. NJP Pickup' },
          { num: 4, label: '04. Summary & Submit' },
        ].map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => setStep(s.num as 1 | 2 | 3 | 4)}
            className={`px-4 py-3 rounded-xl text-left text-[13px] font-semibold border transition-colors cursor-pointer ${
              step === s.num
                ? 'bg-brand-purple text-white border-brand-purple'
                : step > s.num
                  ? 'bg-brand-light text-brand-dark border-brand-soft'
                  : 'bg-white text-ink-secondary border-line-subtle'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-8 rounded-3xl bg-white border border-line-subtle p-6 sm:p-8">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[18px] font-bold text-ink-primary">Destination</h2>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {(['Darjeeling', 'North Bengal', 'Both'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDestination(d)}
                      className={`px-5 py-2.5 rounded-full text-[14px] font-semibold border cursor-pointer ${
                        destination === d
                          ? 'bg-brand-purple text-white border-brand-purple'
                          : 'bg-surface-bg border-line-subtle text-ink-primary'
                      }`}
                    >
                      {d === 'Both' ? 'Darjeeling & North Bengal' : d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-[18px] font-bold text-ink-primary">Travel Category</h2>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {(['Couple', 'Friends', 'Group', 'Family'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setCategory(c);
                        if (c === 'Couple') setTravellers(2);
                        const match = packages.find((p) => p.category === c);
                        if (match) setPackageId(match.id);
                      }}
                      className={`px-5 py-2.5 rounded-full text-[14px] font-semibold border cursor-pointer ${
                        category === c
                          ? 'bg-brand-purple text-white border-brand-purple'
                          : 'bg-surface-bg border-line-subtle text-ink-primary'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block">
                <span className="text-[14px] font-semibold text-ink-primary">Select Package</span>
                <select
                  value={packageId}
                  onChange={(e) => setPackageId(e.target.value)}
                  className="mt-2 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                >
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.category})
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="block">
                  <span className="text-[14px] font-semibold text-ink-primary">Travel date</span>
                  <input
                    type="date"
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="mt-2 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                  />
                </label>
                <label className="block">
                  <span className="text-[14px] font-semibold text-ink-primary">
                    Number of travellers {category === 'Couple' ? '(fixed: 2)' : '(max 20)'}
                  </span>
                  <input
                    type="number"
                    min={category === 'Couple' ? 2 : 1}
                    max={category === 'Couple' ? 2 : 20}
                    disabled={category === 'Couple'}
                    value={effectiveTravellers}
                    onChange={(e) => setTravellers(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                    className="mt-2 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px] tabular-nums disabled:opacity-60"
                  />
                </label>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-[18px] font-bold text-ink-primary">Customer Information</h2>
              {!user && (
                <div className="rounded-2xl bg-brand-light p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-[13.5px] text-ink-primary">
                    Sign in with Google so your booking ID is saved safely to your account.
                  </p>
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="px-4 py-2 rounded-full bg-brand-purple text-white text-[13px] font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Sign in
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-[13px] font-semibold text-ink-primary">Full name *</span>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={profile?.displayName || 'Your full name'}
                    className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                  />
                </label>
                <label className="block">
                  <span className="text-[13px] font-semibold text-ink-primary">Email *</span>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder={profile?.email || 'you@example.com'}
                    className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                  />
                </label>
                <label className="block">
                  <span className="text-[13px] font-semibold text-ink-primary">Phone number *</span>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                  />
                </label>
                <label className="block">
                  <span className="text-[13px] font-semibold text-ink-primary">Origin city *</span>
                  <input
                    type="text"
                    value={customerCity}
                    onChange={(e) => setCustomerCity(e.target.value)}
                    placeholder="e.g. Kolkata, Delhi, Mumbai"
                    className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-[13px] font-semibold text-ink-primary">Special requirements</span>
                <textarea
                  rows={3}
                  value={specialRequirements}
                  onChange={(e) => setSpecialRequirements(e.target.value)}
                  placeholder="Dietary preferences, senior/child assistance, room preference..."
                  className="mt-1.5 w-full px-4 py-3 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                />
              </label>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="flex items-center gap-2.5">
                <Train size={20} className="text-brand-purple" aria-hidden="true" />
                <h2 className="text-[18px] font-bold text-ink-primary">Pickup Arrangement</h2>
              </div>
              <p className="text-[14px] text-ink-secondary">
                Pickup availability, vehicle type, and any applicable charges are confirmed by our
                team before your booking is finalized.
              </p>

              <div className="flex flex-wrap gap-2.5">
                {(['NJP Railway Station', 'Other', 'None'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setPickupType(opt)}
                    className={`px-4 py-2.5 rounded-full text-[13.5px] font-semibold border cursor-pointer ${
                      pickupType === opt
                        ? 'bg-brand-purple text-white border-brand-purple'
                        : 'bg-surface-bg border-line-subtle text-ink-primary'
                    }`}
                  >
                    {opt === 'None' ? 'No pickup needed' : opt}
                  </button>
                ))}
              </div>

              {pickupType !== 'None' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {pickupType === 'Other' && (
                    <label className="block sm:col-span-2">
                      <span className="text-[13px] font-semibold text-ink-primary">Pickup location</span>
                      <input
                        type="text"
                        value={pickupLocation}
                        onChange={(e) => setPickupLocation(e.target.value)}
                        placeholder="e.g. Bagdogra Airport or Siliguri Junction"
                        className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                      />
                    </label>
                  )}
                  <label className="block">
                    <span className="text-[13px] font-semibold text-ink-primary">Pickup date</span>
                    <input
                      type="date"
                      value={pickupDate || travelDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[13px] font-semibold text-ink-primary">Expected arrival time</span>
                    <input
                      type="time"
                      value={arrivalTime}
                      onChange={(e) => setArrivalTime(e.target.value)}
                      className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="text-[13px] font-semibold text-ink-primary">Train number (optional)</span>
                    <input
                      type="text"
                      value={trainNumber}
                      onChange={(e) => setTrainNumber(e.target.value)}
                      placeholder="e.g. 12343 Darjeeling Mail"
                      className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                    />
                  </label>
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <h2 className="text-[18px] font-bold text-ink-primary">Review &amp; Submit Booking Request</h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-surface-bg border border-line-subtle p-5 text-[14px]">
                <div>
                  <dt className="text-[12px] text-ink-secondary">Package</dt>
                  <dd className="font-semibold text-ink-primary mt-0.5">{selectedPkg?.title}</dd>
                </div>
                <div>
                  <dt className="text-[12px] text-ink-secondary">Destination &amp; Category</dt>
                  <dd className="font-semibold text-ink-primary mt-0.5">{destination} · {category}</dd>
                </div>
                <div>
                  <dt className="text-[12px] text-ink-secondary">Travel Date &amp; Travellers</dt>
                  <dd className="font-semibold text-ink-primary tabular-nums mt-0.5">
                    {travelDate || 'Not selected'} · {effectiveTravellers}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] text-ink-secondary">Pickup Preference</dt>
                  <dd className="font-semibold text-ink-primary mt-0.5">
                    {pickupType === 'None' ? 'No pickup requested' : pickupType}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] text-ink-secondary">Customer</dt>
                  <dd className="font-semibold text-ink-primary mt-0.5">
                    {customerName || profile?.displayName || '—'} · {customerCity || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] text-ink-secondary">Payment Status on Submit</dt>
                  <dd className="font-semibold text-ink-primary mt-0.5">
                    {calculatedPricing.mode === 'quote' ? 'Custom Quote (Pending)' : 'Payment Pending (Razorpay setup required)'}
                  </dd>
                </div>
              </dl>

              <p className="text-[13px] leading-relaxed text-ink-secondary">
                No online payment is charged now. Submitting stores your request as{' '}
                <strong>Pending</strong> until our team reviews and confirms availability.
              </p>

              {error && (
                <p role="alert" className="text-[13.5px] font-medium text-[#b4233c]">
                  {error}
                </p>
              )}

              {!user ? (
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="w-full py-3.5 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[15px] font-semibold cursor-pointer"
                >
                  Sign in with Google to Submit
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleSubmit()}
                  className="w-full py-3.5 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[15px] font-semibold cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Submitting request...' : 'Submit Booking Request'}
                </button>
              )}
            </div>
          )}

          {/* Step navigation */}
          <div className="mt-8 pt-5 border-t border-line-subtle flex items-center justify-between">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-ink-secondary hover:text-ink-primary disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft size={15} /> Back
            </button>
            {step < 4 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-ink-primary hover:bg-brand-dark text-white text-[14px] font-semibold cursor-pointer"
              >
                Next <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>

        {/* Sticky Live Summary */}
        <aside className="lg:col-span-4 rounded-3xl bg-white border border-line-subtle p-6">
          <h3 className="text-[16px] font-bold text-ink-primary">Booking Summary</h3>
          <div className="mt-4 space-y-2.5 text-[13.5px]">
            <div className="flex justify-between gap-2">
              <span className="text-ink-secondary">Destination</span>
              <span className="font-semibold text-ink-primary">{destination}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-ink-secondary">Category</span>
              <span className="font-semibold text-ink-primary">{category}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-ink-secondary">Travellers</span>
              <span className="font-semibold text-ink-primary tabular-nums">{effectiveTravellers}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-ink-secondary">Pickup</span>
              <span className="font-semibold text-ink-primary text-right">{pickupType}</span>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-line-subtle">
            <div className="text-[12px] text-ink-secondary">Estimated Total</div>
            <div className="mt-1 text-[26px] font-bold text-brand-dark tabular-nums">
              {calculatedPricing.mode === 'quote'
                ? 'Request a Quote'
                : `₹${calculatedPricing.total.toLocaleString('en-IN')}`}
            </div>
            <p className="mt-1.5 text-[12px] text-ink-secondary">
              Initial status: Pending (never auto-confirmed or marked paid).
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
