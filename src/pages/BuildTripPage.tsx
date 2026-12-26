import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useFirebase } from '../context/FirebaseContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { DestinationScope, TravelCategory } from '../data/ghuroCatalog';

function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`.toUpperCase();
}

export function BuildYourTripPage() {
  const { destinations, user, profile, signInWithGoogle } = useFirebase();

  const [destination, setDestination] = useState<DestinationScope>('Both');
  const [selectedAttractions, setSelectedAttractions] = useState<string[]>([]);
  const [travelDate, setTravelDate] = useState('');
  const [travellers, setTravellers] = useState(4);
  const [category, setCategory] = useState<TravelCategory>('Friends');
  const [budget, setBudget] = useState('');
  const [accommodation, setAccommodation] = useState('Comfort / Standard');
  const [pickupLocation, setPickupLocation] = useState('NJP Railway Station');
  const [name, setName] = useState(profile?.displayName || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const visibleAttractions = destinations.filter((d) =>
    destination === 'Both' ? true : d.region === destination
  );

  const toggleAttraction = (nameVal: string) => {
    setSelectedAttractions((prev) =>
      prev.includes(nameVal) ? prev.filter((x) => x !== nameVal) : prev.length < 14 ? [...prev, nameVal] : prev
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('Please sign in with Google below so your custom trip request is linked to your account.');
      return;
    }
    const finalName = (name || profile?.displayName || user.displayName || '').trim();
    const finalEmail = (email || profile?.email || user.email || '').trim();
    if (!finalName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(finalEmail)) {
      setError('Please provide your name and a valid email address.');
      return;
    }

    setError(null);
    setSubmitting(true);
    const id = makeId('GHR-CT');
    const path = `enquiries/${id}`;

    try {
      await setDoc(doc(db, 'enquiries', id), {
        id,
        userId: user.uid,
        type: 'custom_trip',
        name: finalName.slice(0, 100),
        email: finalEmail.slice(0, 160),
        phone: phone.trim().slice(0, 24),
        subject: `Custom ${destination} Trip (${category})`.slice(0, 140),
        message: message.trim().slice(0, 1200),
        destination,
        attractions: selectedAttractions.slice(0, 14),
        travelDate: travelDate.slice(0, 20),
        travellers: Math.max(1, Math.min(40, travellers)),
        category,
        budget: budget.trim().slice(0, 80),
        accommodation: accommodation.slice(0, 80),
        pickupLocation: pickupLocation.trim().slice(0, 140),
        status: 'New',
        adminReply: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmittedId(id);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, path);
      } catch {
        setError('Could not save your request right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="pt-32 pb-24 px-5">
        <div className="mx-auto max-w-[600px] rounded-3xl bg-white border border-line-subtle p-8 sm:p-10 text-center">
          <CheckCircle2 size={44} className="mx-auto text-[#1f8a52]" aria-hidden="true" />
          <h1 className="mt-4 text-[26px] font-bold text-ink-primary">
            Customized request received
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-secondary">
            Your customized travel request has been received. Our team will contact you with a
            personalized quotation.
          </p>
          <div className="mt-5 rounded-xl bg-brand-light py-3 px-4 text-[14px] font-semibold text-brand-dark tabular-nums">
            Reference ID: {submittedId}
          </div>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link to="/dashboard" className="px-6 py-3 rounded-full bg-brand-purple text-white text-[14px] font-semibold">
              View in Dashboard
            </Link>
            <Link to="/" className="px-6 py-3 rounded-full border border-line-subtle text-ink-primary text-[14px] font-semibold">
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-24 mx-auto max-w-[960px] px-5 sm:px-8">
      <div className="max-w-[660px]">
        <div className="text-[13px] font-semibold text-brand-purple">Build Your Own Trip</div>
        <h1 className="mt-2 text-[clamp(2rem,4vw,2.85rem)] font-bold tracking-[-0.025em] text-ink-primary">
          Plan a Custom Himalayan Journey
        </h1>
        <p className="mt-3 text-[15.5px] leading-relaxed text-ink-secondary">
          Select your preferred Darjeeling &amp; North Bengal stops, travel style, and pickup details.
          We will reply with a personalized quotation—no automated promises or fake availability.
        </p>
      </div>

      {!user && (
        <div className="mt-8 rounded-2xl bg-brand-light border border-line-subtle p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-[14px] text-ink-primary">
            Sign in with Google to save and track your customized trip enquiry in your dashboard.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="px-5 py-2.5 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[13.5px] font-semibold cursor-pointer whitespace-nowrap"
          >
            Sign in with Google
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 rounded-3xl bg-white border border-line-subtle p-6 sm:p-9 space-y-8">
        <div>
          <h2 className="text-[17px] font-bold text-ink-primary">1. Select Region</h2>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {(['Darjeeling', 'North Bengal', 'Both'] as const).map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => setDestination(region)}
                className={`px-5 py-2.5 rounded-full text-[14px] font-semibold border transition-colors cursor-pointer ${
                  destination === region
                    ? 'bg-brand-purple text-white border-brand-purple'
                    : 'bg-surface-bg text-ink-primary border-line-subtle hover:border-brand-purple/50'
                }`}
              >
                {region === 'Both' ? 'Darjeeling & North Bengal' : region}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-[17px] font-bold text-ink-primary">
            2. Preferred Attractions ({selectedAttractions.length}/14 selected)
          </h2>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {visibleAttractions.map((dest) => {
              const checked = selectedAttractions.includes(dest.name);
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => toggleAttraction(dest.name)}
                  className={`text-left px-4 py-3 rounded-xl border text-[13.5px] font-medium transition-colors cursor-pointer ${
                    checked
                      ? 'bg-brand-light border-brand-purple text-brand-dark'
                      : 'bg-surface-bg border-line-subtle text-ink-primary hover:bg-brand-light/40'
                  }`}
                >
                  <div>{dest.name}</div>
                  <div className="text-[11.5px] text-ink-secondary font-normal mt-0.5">
                    {dest.region}
                    {dest.permitRequired ? ' · Permit req.' : ''}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <label className="block">
            <span className="text-[13px] font-semibold text-ink-primary">Preferred travel date</span>
            <input
              type="date"
              value={travelDate}
              onChange={(e) => setTravelDate(e.target.value)}
              className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
            />
          </label>
          <label className="block">
            <span className="text-[13px] font-semibold text-ink-primary">Number of travellers</span>
            <input
              type="number"
              min={1}
              max={40}
              value={travellers}
              onChange={(e) => setTravellers(Math.max(1, Math.min(40, Number(e.target.value) || 1)))}
              className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px] tabular-nums"
            />
          </label>
          <label className="block">
            <span className="text-[13px] font-semibold text-ink-primary">Travel category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as TravelCategory)}
              className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
            >
              <option value="Couple">Couple</option>
              <option value="Friends">Friends</option>
              <option value="Group">Group</option>
              <option value="Family">Family</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[13px] font-semibold text-ink-primary">Preferred budget (optional)</span>
            <input
              type="text"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="e.g. ₹15,000 total or per person"
              className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
            />
          </label>
          <label className="block">
            <span className="text-[13px] font-semibold text-ink-primary">Accommodation preference</span>
            <select
              value={accommodation}
              onChange={(e) => setAccommodation(e.target.value)}
              className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
            >
              <option>Budget / Homestay</option>
              <option>Comfort / Standard</option>
              <option>Boutique / Scenic Stay</option>
              <option>Not decided yet</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[13px] font-semibold text-ink-primary">Pickup location</span>
            <input
              type="text"
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              placeholder="NJP Railway Station / Siliguri / Bagdogra"
              className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4 border-t border-line-subtle">
          <label className="block">
            <span className="text-[13px] font-semibold text-ink-primary">Full name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={profile?.displayName || 'Your name'}
              className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
            />
          </label>
          <label className="block">
            <span className="text-[13px] font-semibold text-ink-primary">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={profile?.email || 'you@example.com'}
              className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
            />
          </label>
          <label className="block">
            <span className="text-[13px] font-semibold text-ink-primary">Phone</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 ..."
              className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
            />
          </label>
        </div>

        <label className="block">
          <span className="text-[13px] font-semibold text-ink-primary">Special requirements</span>
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share pace preferences, senior/child travellers, dietary notes, or arrival timing..."
            className="mt-1.5 w-full px-4 py-3 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
          />
        </label>

        {error && (
          <p role="alert" className="text-[13.5px] font-medium text-[#b4233c]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="px-8 py-3.5 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[15px] font-semibold transition-colors cursor-pointer disabled:opacity-60"
        >
          {submitting ? 'Submitting request...' : 'Submit Customized Request'}
        </button>
      </form>
    </div>
  );
}
