import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, LogOut, MapPin, Star, Train, User as UserIcon } from 'lucide-react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { useFirebase } from '../context/FirebaseContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { BookingStatus, PaymentStatus } from '../data/ghuroCatalog';

interface BookingRecord {
  bookingId: string;
  userId: string;
  packageName: string;
  destination: string;
  category: string;
  travelDate: string;
  travellers: number;
  estimatedTotal: number;
  pricingMode: 'fixed' | 'quote';
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerCity: string;
  specialRequirements: string;
  pickupType: string;
  pickupLocation: string;
  pickupDate: string;
  arrivalTime: string;
  trainNumber: string;
  pickupStatus: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentReference: string;
}

interface EnquiryRecord {
  id: string;
  type: 'contact' | 'custom_trip';
  subject: string;
  destination: string;
  status: string;
  adminReply: string;
  travelDate: string;
  travellers: number;
  message: string;
}

function statusColor(status: string): string {
  switch (status) {
    case 'Confirmed':
    case 'Paid':
    case 'Completed':
    case 'Resolved':
      return 'text-[#186e42]';
    case 'Cancelled':
      return 'text-[#a3263d]';
    case 'Under Review':
    case 'In Progress':
      return 'text-brand-purple';
    default:
      return 'text-[#8c5a08]';
  }
}

export function CustomerDashboardPage() {
  const { authReady, user, profile, signOutUser, saveUserProfile } = useFirebase();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'overview' | 'bookings' | 'enquiries' | 'profile'>('overview');
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [cityInput, setCityInput] = useState('');
  const [profileSaved, setProfileSaved] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setNameInput(profile.displayName);
      setPhoneInput(profile.phone);
      setCityInput(profile.city);
    }
  }, [profile]);

  const loadData = useCallback(async () => {
    if (!authReady || !user) return;
    setLoading(true);
    try {
      const [bSnap, eSnap] = await Promise.all([
        getDocs(
          query(collection(db, 'bookings'), where('userId', '==', user.uid), limit(50))
        ),
        getDocs(
          query(collection(db, 'enquiries'), where('userId', '==', user.uid), limit(50))
        ),
      ]);

      setBookings(
        bSnap.docs.map((d) => {
          const v = d.data();
          return {
            bookingId: String(v.bookingId || d.id),
            userId: String(v.userId || ''),
            packageName: String(v.packageName || ''),
            destination: String(v.destination || ''),
            category: String(v.category || ''),
            travelDate: String(v.travelDate || ''),
            travellers: Number(v.travellers || 0),
            estimatedTotal: Number(v.estimatedTotal || 0),
            pricingMode: v.pricingMode === 'quote' ? 'quote' : 'fixed',
            customerName: String(v.customerName || ''),
            customerEmail: String(v.customerEmail || ''),
            customerPhone: String(v.customerPhone || ''),
            customerCity: String(v.customerCity || ''),
            specialRequirements: String(v.specialRequirements || ''),
            pickupType: String(v.pickupType || ''),
            pickupLocation: String(v.pickupLocation || ''),
            pickupDate: String(v.pickupDate || ''),
            arrivalTime: String(v.arrivalTime || ''),
            trainNumber: String(v.trainNumber || ''),
            pickupStatus: String(v.pickupStatus || ''),
            status: (v.status || 'Pending') as BookingStatus,
            paymentStatus: (v.paymentStatus || 'Payment Pending') as PaymentStatus,
            paymentReference: String(v.paymentReference || ''),
          };
        })
      );

      setEnquiries(
        eSnap.docs.map((d) => {
          const v = d.data();
          return {
            id: String(v.id || d.id),
            type: v.type === 'custom_trip' ? 'custom_trip' : 'contact',
            subject: String(v.subject || 'Enquiry'),
            destination: String(v.destination || ''),
            status: String(v.status || 'New'),
            adminReply: String(v.adminReply || ''),
            travelDate: String(v.travelDate || ''),
            travellers: Number(v.travellers || 0),
            message: String(v.message || ''),
          };
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'bookings');
    } finally {
      setLoading(false);
    }
  }, [authReady, user]);

  useEffect(() => {
    if (authReady && !user) {
      navigate('/login', { replace: true });
      return;
    }
    void loadData();
  }, [authReady, user, navigate, loadData]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaved(null);
    await saveUserProfile({
      displayName: nameInput || profile?.displayName || 'Traveller',
      phone: phoneInput,
      city: cityInput,
    });
    setProfileSaved('Profile saved.');
  };

  if (!authReady || !user) return null;

  const pendingCount = bookings.filter((b) => b.status === 'Pending' || b.status === 'Under Review').length;
  const confirmedCount = bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Paid').length;
  const completedCount = bookings.filter((b) => b.status === 'Completed').length;

  return (
    <div className="pt-28 pb-24 mx-auto max-w-[1200px] px-5 sm:px-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[13px] font-semibold text-brand-purple">Customer Dashboard</div>
          <h1 className="mt-1 text-[clamp(1.75rem,3.5vw,2.4rem)] font-bold tracking-[-0.025em] text-ink-primary">
            Welcome, {profile?.displayName || user.displayName || 'Traveller'}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/book"
            className="px-5 py-2.5 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[13.5px] font-semibold whitespace-nowrap"
          >
            New Booking Request
          </Link>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-line-subtle bg-white hover:bg-brand-light text-[13.5px] font-medium text-ink-primary cursor-pointer"
          >
            <LogOut size={15} aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl bg-brand-light border border-line-subtle">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'bookings', label: `My Bookings (${bookings.length})` },
            { id: 'enquiries', label: `Enquiries (${enquiries.length})` },
            { id: 'profile', label: 'Profile Settings' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-[13.5px] font-semibold transition-colors cursor-pointer ${
              tab === t.id ? 'bg-white text-brand-purple shadow-sm' : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-8 rounded-2xl bg-white border border-line-subtle p-10 text-center text-ink-secondary">
          Loading your travel records...
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {(tab === 'overview' || tab === 'bookings') && (
            <>
              {tab === 'overview' && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Requests', value: bookings.length },
                    { label: 'Pending Review', value: pendingCount },
                    { label: 'Confirmed Trips', value: confirmedCount },
                    { label: 'Completed Trips', value: completedCount },
                  ].map((stat) => (
                    <div key={stat.label} className="rounded-2xl bg-white border border-line-subtle p-5">
                      <div className="text-[12.5px] text-ink-secondary">{stat.label}</div>
                      <div className="mt-1.5 text-[28px] font-bold text-ink-primary tabular-nums">
                        {stat.value}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-3xl bg-white border border-line-subtle overflow-hidden">
                <div className="px-6 py-5 border-b border-line-subtle flex items-center justify-between">
                  <h2 className="text-[18px] font-bold text-ink-primary">My Bookings</h2>
                  <Link to="/book" className="text-[13px] font-semibold text-brand-purple">
                    + Book a trip
                  </Link>
                </div>

                {bookings.length === 0 ? (
                  <div className="p-10 text-center text-[14.5px] text-ink-secondary">
                    No booking requests yet. Explore Darjeeling &amp; North Bengal packages to get started.
                  </div>
                ) : (
                  <div className="divide-y divide-line-subtle">
                    {bookings.map((b) => (
                      <Link
                        key={b.bookingId}
                        to={`/bookings/${b.bookingId}`}
                        className="block px-6 py-5 hover:bg-surface-bg transition-colors"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="text-[12.5px] text-ink-secondary tabular-nums">
                              {b.bookingId}
                              <span className="mx-2" aria-hidden="true">·</span>
                              {b.destination}
                              <span className="mx-2" aria-hidden="true">·</span>
                              {b.category}
                            </div>
                            <div className="mt-1 text-[16px] font-semibold text-ink-primary">
                              {b.packageName}
                            </div>
                            <div className="mt-1 text-[13px] text-ink-secondary tabular-nums">
                              Travel date: {b.travelDate} · {b.travellers} travellers · Pickup: {b.pickupType}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`text-[13px] font-semibold ${statusColor(b.status)}`}>
                              {b.status}
                            </div>
                            <div className="mt-0.5 text-[15px] font-bold text-ink-primary tabular-nums">
                              {b.pricingMode === 'quote'
                                ? 'Custom Quote'
                                : `₹${b.estimatedTotal.toLocaleString('en-IN')}`}
                            </div>
                            <div className="text-[12px] text-ink-secondary">{b.paymentStatus}</div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {tab === 'enquiries' && (
            <div className="rounded-3xl bg-white border border-line-subtle overflow-hidden">
              <div className="px-6 py-5 border-b border-line-subtle flex items-center justify-between">
                <h2 className="text-[18px] font-bold text-ink-primary">Custom Trip &amp; Contact Enquiries</h2>
                <Link to="/build-your-trip" className="text-[13px] font-semibold text-brand-purple">
                  + Custom trip
                </Link>
              </div>
              {enquiries.length === 0 ? (
                <div className="p-10 text-center text-[14.5px] text-ink-secondary">
                  No enquiries submitted yet.
                </div>
              ) : (
                <div className="divide-y divide-line-subtle">
                  {enquiries.map((e) => (
                    <div key={e.id} className="px-6 py-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[12.5px] text-ink-secondary tabular-nums">
                          {e.id} · {e.type === 'custom_trip' ? 'Customized Trip' : 'Contact Message'}
                        </div>
                        <span className={`text-[12.5px] font-semibold ${statusColor(e.status)}`}>
                          {e.status}
                        </span>
                      </div>
                      <h3 className="mt-1 text-[16px] font-semibold text-ink-primary">{e.subject}</h3>
                      {e.message && (
                        <p className="mt-1.5 text-[13.5px] text-ink-secondary">{e.message}</p>
                      )}
                      {e.adminReply && (
                        <div className="mt-3 rounded-xl bg-brand-light p-3.5 text-[13.5px] text-brand-dark">
                          <strong>GHURO Reply:</strong> {e.adminReply}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'profile' && (
            <form
              onSubmit={handleProfileSave}
              className="max-w-[560px] rounded-3xl bg-white border border-line-subtle p-7 space-y-5"
            >
              <div className="flex items-center gap-2.5">
                <UserIcon size={18} className="text-brand-purple" aria-hidden="true" />
                <h2 className="text-[18px] font-bold text-ink-primary">Profile Settings</h2>
              </div>
              <label className="block">
                <span className="text-[13px] font-semibold text-ink-primary">Email (verified)</span>
                <input
                  type="email"
                  disabled
                  value={profile?.email || user.email || ''}
                  className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px] text-ink-secondary"
                />
              </label>
              <label className="block">
                <span className="text-[13px] font-semibold text-ink-primary">Display name</span>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-[13px] font-semibold text-ink-primary">Phone</span>
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="+91 ..."
                    className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                  />
                </label>
                <label className="block">
                  <span className="text-[13px] font-semibold text-ink-primary">City</span>
                  <input
                    type="text"
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                    placeholder="Your city"
                    className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                  />
                </label>
              </div>
              {profileSaved && <p className="text-[13px] font-medium text-[#186e42]">{profileSaved}</p>}
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[14px] font-semibold cursor-pointer"
              >
                Save Profile
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

export function BookingDetailPage() {
  const { bookingId } = useParams();
  const { authReady, user, reloadCatalog } = useFirebase();
  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user || !bookingId) return;
    let active = true;
    (async () => {
      try {
        const snap = await getDoc(doc(db, 'bookings', bookingId));
        if (active && snap.exists()) {
          const v = snap.data();
          setBooking({
            bookingId: String(v.bookingId || snap.id),
            userId: String(v.userId || ''),
            packageName: String(v.packageName || ''),
            destination: String(v.destination || ''),
            category: String(v.category || ''),
            travelDate: String(v.travelDate || ''),
            travellers: Number(v.travellers || 0),
            estimatedTotal: Number(v.estimatedTotal || 0),
            pricingMode: v.pricingMode === 'quote' ? 'quote' : 'fixed',
            customerName: String(v.customerName || ''),
            customerEmail: String(v.customerEmail || ''),
            customerPhone: String(v.customerPhone || ''),
            customerCity: String(v.customerCity || ''),
            specialRequirements: String(v.specialRequirements || ''),
            pickupType: String(v.pickupType || ''),
            pickupLocation: String(v.pickupLocation || ''),
            pickupDate: String(v.pickupDate || ''),
            arrivalTime: String(v.arrivalTime || ''),
            trainNumber: String(v.trainNumber || ''),
            pickupStatus: String(v.pickupStatus || ''),
            status: (v.status || 'Pending') as BookingStatus,
            paymentStatus: (v.paymentStatus || 'Payment Pending') as PaymentStatus,
            paymentReference: String(v.paymentReference || ''),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `bookings/${bookingId}`);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [authReady, user, bookingId]);

  const handleCancel = async () => {
    if (!booking || !user) return;
    setBusy(true);
    try {
      await updateDoc(doc(db, 'bookings', booking.bookingId), {
        status: 'Cancelled',
        updatedAt: serverTimestamp(),
      });
      setBooking({ ...booking, status: 'Cancelled' });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${booking.bookingId}`);
    } finally {
      setBusy(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking || !user || comment.trim().length < 5) return;
    setBusy(true);
    const revId = `REV-${booking.bookingId}`;
    try {
      await setDoc(doc(db, 'reviews', revId), {
        id: revId,
        userId: user.uid,
        bookingId: booking.bookingId,
        customerName: booking.customerName,
        rating,
        comment: comment.trim().slice(0, 600),
        destination: booking.destination,
        travelDate: booking.travelDate,
        createdAt: serverTimestamp(),
      });
      setReviewMsg('Thank you! Your verified review has been published.');
      setComment('');
      await reloadCatalog();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `reviews/${revId}`);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <div className="pt-36 pb-24 text-center text-ink-secondary">Loading booking...</div>;
  }

  if (!booking) {
    return (
      <div className="pt-36 pb-24 text-center px-5">
        <h1 className="text-2xl font-bold text-ink-primary">Booking not found</h1>
        <Link to="/dashboard" className="mt-4 inline-flex text-brand-purple font-semibold">
          Back to dashboard
        </Link>
      </div>
    );
  }

  const canCancel = booking.status !== 'Cancelled' && booking.status !== 'Completed';

  return (
    <div className="pt-28 pb-24 mx-auto max-w-[900px] px-5 sm:px-8 space-y-6">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-ink-secondary hover:text-brand-purple"
      >
        <ArrowLeft size={15} /> Back to My Bookings
      </Link>

      <div className="rounded-3xl bg-white border border-line-subtle p-7 sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-line-subtle">
          <div>
            <div className="text-[12.5px] text-ink-secondary tabular-nums">{booking.bookingId}</div>
            <h1 className="mt-1 text-[24px] font-bold text-ink-primary">{booking.packageName}</h1>
          </div>
          <div className="text-right">
            <div className={`text-[14px] font-bold ${statusColor(booking.status)}`}>
              {booking.status}
            </div>
            <div className="text-[12.5px] text-ink-secondary mt-0.5">
              Payment: {booking.paymentStatus}
            </div>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-[14px]">
          <div className="flex gap-2.5">
            <MapPin size={17} className="text-brand-purple shrink-0 mt-0.5" />
            <div>
              <dt className="text-[12px] text-ink-secondary">Destination &amp; Category</dt>
              <dd className="font-semibold text-ink-primary">{booking.destination} · {booking.category}</dd>
            </div>
          </div>
          <div className="flex gap-2.5">
            <Calendar size={17} className="text-brand-purple shrink-0 mt-0.5" />
            <div>
              <dt className="text-[12px] text-ink-secondary">Travel Date &amp; Travellers</dt>
              <dd className="font-semibold text-ink-primary tabular-nums">
                {booking.travelDate} · {booking.travellers} travellers
              </dd>
            </div>
          </div>
          <div className="flex gap-2.5">
            <Train size={17} className="text-brand-purple shrink-0 mt-0.5" />
            <div>
              <dt className="text-[12px] text-ink-secondary">Pickup ({booking.pickupStatus})</dt>
              <dd className="font-semibold text-ink-primary">
                {booking.pickupType}
                {booking.trainNumber ? ` · Train ${booking.trainNumber}` : ''}
              </dd>
            </div>
          </div>
          <div>
            <dt className="text-[12px] text-ink-secondary">Estimated Total</dt>
            <dd className="text-[18px] font-bold text-brand-dark tabular-nums">
              {booking.pricingMode === 'quote'
                ? 'Custom Quotation Pending'
                : `₹${booking.estimatedTotal.toLocaleString('en-IN')}`}
            </dd>
          </div>
        </dl>

        <div className="mt-7 rounded-2xl bg-surface-bg border border-line-subtle p-4 text-[13px] text-ink-secondary">
          Online payments are prepared for Razorpay integration once server-side credentials are
          configured. Bookings are never marked Paid automatically.
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {canCancel && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleCancel()}
              className="px-5 py-2.5 rounded-full border border-[#e5aab6] text-[#a3263d] hover:bg-[#fff5f6] text-[13.5px] font-semibold cursor-pointer disabled:opacity-60"
            >
              Cancel Booking Request
            </button>
          )}
          <Link
            to="/contact"
            className="px-5 py-2.5 rounded-full bg-brand-light text-brand-dark text-[13.5px] font-semibold"
          >
            Contact Support
          </Link>
        </div>
      </div>

      {/* Verified Post-Trip Review Form (only unlocked when Completed) */}
      {booking.status === 'Completed' && (
        <form
          onSubmit={handleReviewSubmit}
          className="rounded-3xl bg-white border border-line-subtle p-7 space-y-4"
        >
          <h2 className="text-[18px] font-bold text-ink-primary">Share Verified Trip Feedback</h2>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                aria-label={`Rate ${n} stars`}
                className="p-1 cursor-pointer"
              >
                <Star
                  size={20}
                  className={n <= rating ? 'fill-[#d99b1e] text-[#d99b1e]' : 'text-line-subtle'}
                />
              </button>
            ))}
          </div>
          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience travelling with GHURO..."
            className="w-full px-4 py-3 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
          />
          {reviewMsg && <p className="text-[13px] font-medium text-[#186e42]">{reviewMsg}</p>}
          <button
            type="submit"
            disabled={busy || comment.trim().length < 5}
            className="px-6 py-2.5 rounded-full bg-brand-purple text-white text-[14px] font-semibold cursor-pointer disabled:opacity-60"
          >
            Submit Review
          </button>
        </form>
      )}
    </div>
  );
}
