import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Database, ShieldCheck, Trash2, X } from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { useFirebase } from '../context/FirebaseContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  INITIAL_DESTINATIONS,
  INITIAL_PACKAGES,
  type BookingStatus,
  type PaymentStatus,
  type TravelCategory,
} from '../data/ghuroCatalog';

interface AdminBooking {
  bookingId: string;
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
  pickupType: string;
  pickupStatus: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  internalNotes: string;
}

interface AdminEnquiry {
  id: string;
  type: 'contact' | 'custom_trip';
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  destination: string;
  status: 'New' | 'In Progress' | 'Resolved';
  adminReply: string;
}

interface AdminUserRecord {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  city: string;
  joinedDate: string;
}

interface AdminNewsletterRecord {
  id: string;
  email: string;
  userId: string;
  subscribedDate: string;
}

export function AdminDashboardPage() {
  const {
    authReady,
    user,
    isAdmin,
    pricing,
    packages,
    destinations,
    reloadCatalog,
  } = useFirebase();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'bookings' | 'users' | 'packages' | 'destinations' | 'enquiries' | 'pricing'>('bookings');
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [subscribers, setSubscribers] = useState<AdminNewsletterRecord[]>([]);
  const [search, setSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [notice, setNotice] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  // Pricing form state
  const [couplePrice, setCouplePrice] = useState(pricing.couplePrice);
  const [groupPrice, setGroupPrice] = useState(pricing.groupPricePerPerson);
  const [maxGroup, setMaxGroup] = useState(pricing.maxGroupSize);
  const [friendsNote, setFriendsNote] = useState(pricing.friendsPriceNote);
  const [familyNote, setFamilyNote] = useState(pricing.familyPriceNote);
  const [seasonalNote, setSeasonalNote] = useState(pricing.seasonalNote);
  const [waNumber, setWaNumber] = useState(pricing.whatsappNumber);
  const [supportEmail, setSupportEmail] = useState(pricing.supportEmail);
  const [instagramUrl, setInstagramUrl] = useState(pricing.instagramUrl);

  // New package quick-add state
  const [newPkgTitle, setNewPkgTitle] = useState('');
  const [newPkgDest, setNewPkgDest] = useState<'Darjeeling' | 'North Bengal' | 'Both'>('Darjeeling');
  const [newPkgCat, setNewPkgCat] = useState<TravelCategory>('Group');
  const [newPkgPrice, setNewPkgPrice] = useState(3100);

  useEffect(() => {
    setCouplePrice(pricing.couplePrice);
    setGroupPrice(pricing.groupPricePerPerson);
    setMaxGroup(pricing.maxGroupSize);
    setFriendsNote(pricing.friendsPriceNote);
    setFamilyNote(pricing.familyPriceNote);
    setSeasonalNote(pricing.seasonalNote);
    setWaNumber(pricing.whatsappNumber);
    setSupportEmail(pricing.supportEmail);
    setInstagramUrl(pricing.instagramUrl);
  }, [pricing]);

  const loadAdminData = useCallback(async () => {
    if (!authReady || !user || !isAdmin) return;
    const [bRes, eRes, uRes, nRes] = await Promise.allSettled([
      getDocs(query(collection(db, 'bookings'), limit(100))),
      getDocs(query(collection(db, 'enquiries'), limit(100))),
      getDocs(query(collection(db, 'users'), limit(100))),
      getDocs(query(collection(db, 'newsletter'), limit(100))),
    ]);

    const errors: string[] = [];

    if (bRes.status === 'fulfilled') {
      setBookings(
        bRes.value.docs.map((d) => {
          const v = d.data();
          return {
            bookingId: String(v.bookingId || d.id),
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
            pickupType: String(v.pickupType || ''),
            pickupStatus: String(v.pickupStatus || ''),
            status: (v.status || 'Pending') as BookingStatus,
            paymentStatus: (v.paymentStatus || 'Payment Pending') as PaymentStatus,
            internalNotes: String(v.internalNotes || ''),
          };
        })
      );
    } else {
      errors.push('bookings');
    }

    if (eRes.status === 'fulfilled') {
      setEnquiries(
        eRes.value.docs.map((d) => {
          const v = d.data();
          return {
            id: String(v.id || d.id),
            type: v.type === 'custom_trip' ? 'custom_trip' : 'contact',
            name: String(v.name || ''),
            email: String(v.email || ''),
            phone: String(v.phone || ''),
            subject: String(v.subject || ''),
            message: String(v.message || ''),
            destination: String(v.destination || ''),
            status: (v.status || 'New') as 'New' | 'In Progress' | 'Resolved',
            adminReply: String(v.adminReply || ''),
          };
        })
      );
    } else {
      errors.push('enquiries');
    }

    if (uRes.status === 'fulfilled') {
      setUsers(
        uRes.value.docs.map((d) => {
          const v = d.data();
          const created =
            v.createdAt && typeof v.createdAt.toDate === 'function'
              ? v.createdAt.toDate().toLocaleDateString('en-IN')
              : '—';
          return {
            uid: String(v.uid || d.id),
            displayName: String(v.displayName || 'Traveller'),
            email: String(v.email || ''),
            phone: String(v.phone || ''),
            city: String(v.city || ''),
            joinedDate: created,
          };
        })
      );
    } else {
      errors.push('users');
    }

    if (nRes.status === 'fulfilled') {
      setSubscribers(
        nRes.value.docs.map((d) => {
          const v = d.data();
          const created =
            v.createdAt && typeof v.createdAt.toDate === 'function'
              ? v.createdAt.toDate().toLocaleDateString('en-IN')
              : '—';
          return {
            id: String(v.id || d.id),
            email: String(v.email || ''),
            userId: String(v.userId || ''),
            subscribedDate: created,
          };
        })
      );
    } else {
      errors.push('newsletter');
    }

    if (errors.length > 0) {
      setNotice(
        `Could not load: ${errors.join(', ')}. Make sure you are signed in with a verified admin Google account (${user.email}).`
      );
    }
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    if (authReady && (!user || !isAdmin)) {
      navigate('/admin-login', { replace: true });
      return;
    }
    void loadAdminData();
  }, [authReady, user, isAdmin, navigate, loadAdminData]);

  const updateBookingStatus = async (bookingId: string, status: BookingStatus, pickupStatus?: string) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status,
        ...(pickupStatus ? { pickupStatus } : {}),
        updatedAt: serverTimestamp(),
      });
      setBookings((prev) =>
        prev.map((b) =>
          b.bookingId === bookingId
            ? { ...b, status, ...(pickupStatus ? { pickupStatus } : {}) }
            : b
        )
      );
      setNotice(`Booking ${bookingId} updated to ${status}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
    }
  };

  const updateEnquiry = async (
    id: string,
    status: 'New' | 'In Progress' | 'Resolved',
    adminReply: string
  ) => {
    try {
      await updateDoc(doc(db, 'enquiries', id), {
        status,
        adminReply: adminReply.slice(0, 1000),
        updatedAt: serverTimestamp(),
      });
      setEnquiries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status, adminReply } : e))
      );
      setNotice(`Enquiry ${id} updated.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `enquiries/${id}`);
    }
  };

  const handleSeedCatalog = async () => {
    setSeeding(true);
    setNotice(null);
    try {
      for (const pkg of INITIAL_PACKAGES) {
        await setDoc(doc(db, 'packages', pkg.id), {
          ...pkg,
          updatedAt: serverTimestamp(),
        });
      }
      for (const dest of INITIAL_DESTINATIONS) {
        await setDoc(doc(db, 'destinations', dest.id), {
          ...dest,
          updatedAt: serverTimestamp(),
        });
      }
      await setDoc(doc(db, 'pricing', 'default'), {
        couplePrice: Number(couplePrice),
        groupPricePerPerson: Number(groupPrice),
        maxGroupSize: Number(maxGroup),
        friendsPriceNote: friendsNote,
        familyPriceNote: familyNote,
        seasonalNote,
        whatsappNumber: waNumber,
        supportEmail,
        instagramUrl,
        updatedAt: serverTimestamp(),
      });
      await reloadCatalog();
      setNotice(`Initial packages, ${INITIAL_DESTINATIONS.length} destinations, and pricing configuration synced to Firestore.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'packages');
    } finally {
      setSeeding(false);
    }
  };

  const handleSavePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'pricing', 'default'), {
        couplePrice: Number(couplePrice),
        groupPricePerPerson: Number(groupPrice),
        maxGroupSize: Number(maxGroup),
        friendsPriceNote: friendsNote.slice(0, 160),
        familyPriceNote: familyNote.slice(0, 160),
        seasonalNote: seasonalNote.slice(0, 300),
        whatsappNumber: waNumber.trim().slice(0, 24),
        supportEmail: supportEmail.trim().slice(0, 160),
        instagramUrl: instagramUrl.trim().slice(0, 200),
        updatedAt: serverTimestamp(),
      });
      await reloadCatalog();
      setNotice('Pricing and business contact settings saved and published.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'pricing/default');
    }
  };

  const handleCreatePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPkgTitle.trim()) return;
    const id = `pkg-${Date.now().toString(36)}`;
    try {
      await setDoc(doc(db, 'packages', id), {
        id,
        title: newPkgTitle.trim().slice(0, 120),
        destination: newPkgDest,
        category: newPkgCat,
        duration: 'Configurable duration',
        priceType: newPkgCat === 'Friends' || newPkgCat === 'Family' ? 'quote' : newPkgCat === 'Couple' ? 'fixed' : 'per_person',
        price: newPkgCat === 'Friends' || newPkgCat === 'Family' ? 0 : Number(newPkgPrice),
        maxTravellers: newPkgCat === 'Couple' ? 2 : 20,
        summary: `${newPkgDest} ${newPkgCat} tour package managed via GHURO Admin.`,
        overview: 'Configurable overview — update details as confirmed.',
        imageKey: newPkgDest === 'North Bengal' ? 'sikkim_gangtok' : 'darjeeling_tea',
        destinationsList: [newPkgDest],
        itineraryNote: 'Confirmed after booking review.',
        transportNote: 'Configurable transport arrangement.',
        accommodationNote: 'Configurable accommodation tier.',
        mealsNote: 'Confirmed prior to trip.',
        inclusions: ['Trip planning coordination'],
        exclusions: ['Personal expenses and unconfirmed tickets'],
        available: true,
        updatedAt: serverTimestamp(),
      });
      setNewPkgTitle('');
      await reloadCatalog();
      setNotice('New package created in Firestore.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `packages/${id}`);
    }
  };

  const handleDeletePackage = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'packages', id));
      await reloadCatalog();
      setNotice(`Package ${id} removed.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `packages/${id}`);
    }
  };

  if (!authReady || !user || !isAdmin) return null;

  const filteredBookings = bookings.filter((b) => {
    if (statusFilter !== 'All' && b.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      b.bookingId.toLowerCase().includes(q) ||
      b.customerName.toLowerCase().includes(q) ||
      b.customerEmail.toLowerCase().includes(q) ||
      b.destination.toLowerCase().includes(q)
    );
  });

  const filteredUsers = users.filter((u) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    return (
      u.displayName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.phone.toLowerCase().includes(q) ||
      u.city.toLowerCase().includes(q)
    );
  });

  const stats = [
    { label: 'Total Requests', value: bookings.length },
    { label: 'Pending', value: bookings.filter((b) => b.status === 'Pending').length },
    { label: 'Confirmed', value: bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Paid').length },
    { label: 'Registered Users', value: users.length },
    { label: 'Enquiries', value: enquiries.length },
  ];

  return (
    <div className="pt-28 pb-24 mx-auto max-w-[1280px] px-5 sm:px-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-purple">
            <ShieldCheck size={15} aria-hidden="true" />
            Protected Admin Dashboard
          </div>
          <h1 className="mt-1 text-[clamp(1.75rem,3.5vw,2.4rem)] font-bold tracking-[-0.025em] text-ink-primary">
            GHURO Operations Console
          </h1>
        </div>
        <button
          type="button"
          disabled={seeding}
          onClick={() => void handleSeedCatalog()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-light hover:bg-brand-soft text-brand-dark text-[13.5px] font-semibold cursor-pointer disabled:opacity-60 whitespace-nowrap"
        >
          <Database size={15} aria-hidden="true" />
          {seeding ? 'Syncing...' : 'Sync Baseline Catalog to Firestore'}
        </button>
      </div>

      {notice && (
        <div role="status" className="mt-5 rounded-xl bg-brand-light border border-brand-soft px-4 py-3 text-[13.5px] font-medium text-brand-dark">
          {notice}
        </div>
      )}

      {/* KPIs */}
      <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-white border border-line-subtle p-5">
            <div className="text-[12px] text-ink-secondary">{s.label}</div>
            <div className="mt-1 text-[28px] font-bold text-ink-primary tabular-nums">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Admin Tabs */}
      <div className="mt-8 inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl bg-brand-light border border-line-subtle">
        {(
          [
            { id: 'bookings', label: 'Bookings' },
            { id: 'users', label: `Users (${users.length})` },
            { id: 'packages', label: 'Packages' },
            { id: 'destinations', label: 'Destinations' },
            { id: 'enquiries', label: 'Enquiries' },
            { id: 'pricing', label: 'Pricing & Contact' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-[13.5px] font-semibold cursor-pointer ${
              tab === t.id ? 'bg-white text-brand-purple shadow-sm' : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {tab === 'bookings' && (
          <div className="rounded-3xl bg-white border border-line-subtle overflow-hidden">
            <div className="p-5 border-b border-line-subtle flex flex-col sm:flex-row gap-3 justify-between">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer, email, or booking ID..."
                className="flex-1 max-w-md h-10 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[13.5px]"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | BookingStatus)}
                className="h-10 px-3.5 rounded-xl bg-surface-bg border border-line-subtle text-[13.5px]"
              >
                <option value="All">All statuses</option>
                <option value="Pending">Pending</option>
                <option value="Under Review">Under Review</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="p-10 text-center text-ink-secondary text-[14px]">
                No booking requests found.
              </div>
            ) : (
              <div className="divide-y divide-line-subtle">
                {filteredBookings.map((b) => (
                  <div key={b.bookingId} className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                      <div className="text-[12px] text-ink-secondary tabular-nums">
                        {b.bookingId} · {b.destination} · {b.category} · {b.travellers} travellers
                      </div>
                      <div className="mt-1 text-[16px] font-semibold text-ink-primary">
                        {b.customerName} — {b.packageName}
                      </div>
                      <div className="mt-0.5 text-[13px] text-ink-secondary">
                        {b.customerEmail} · {b.customerPhone} · Date: {b.travelDate} · Pickup: {b.pickupType} ({b.pickupStatus})
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <span className="text-[14px] font-bold text-brand-dark tabular-nums mr-2">
                        {b.pricingMode === 'quote' ? 'Quote' : `₹${b.estimatedTotal.toLocaleString('en-IN')}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => void updateBookingStatus(b.bookingId, 'Confirmed', b.pickupType !== 'None' ? 'Confirmed' : 'Not Requested')}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[#e8f7ee] hover:bg-[#d3f0df] text-[#186e42] text-[12.5px] font-semibold cursor-pointer"
                      >
                        <Check size={14} /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateBookingStatus(b.bookingId, 'Completed')}
                        className="px-3.5 py-2 rounded-full bg-brand-light hover:bg-brand-soft text-brand-dark text-[12.5px] font-semibold cursor-pointer"
                      >
                        Complete
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateBookingStatus(b.bookingId, 'Cancelled')}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[#fff1f3] hover:bg-[#ffe1e6] text-[#a3263d] text-[12.5px] font-semibold cursor-pointer"
                      >
                        <X size={14} /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'users' && (
          <div className="space-y-6">
            <div className="rounded-3xl bg-white border border-line-subtle overflow-hidden">
              <div className="p-5 border-b border-line-subtle flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                <div>
                  <h2 className="text-[17px] font-bold text-ink-primary">Registered Users</h2>
                  <p className="text-[12.5px] text-ink-secondary">
                    Google Sign-In accounts saved in Firestore (`users` collection).
                  </p>
                </div>
                <input
                  type="search"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name, email, phone, or city..."
                  className="w-full sm:max-w-xs h-10 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[13.5px]"
                />
              </div>

              {filteredUsers.length === 0 ? (
                <div className="p-10 text-center text-ink-secondary text-[14px]">
                  No registered user records found.
                </div>
              ) : (
                <div className="divide-y divide-line-subtle">
                  {filteredUsers.map((u) => (
                    <div
                      key={u.uid}
                      className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-[15.5px] font-semibold text-ink-primary">
                          {u.displayName}
                        </div>
                        <div className="text-[13px] text-ink-secondary">
                          {u.email}
                          {u.phone ? ` · ${u.phone}` : ''}
                          {u.city ? ` · ${u.city}` : ''}
                        </div>
                      </div>
                      <div className="text-[12px] text-ink-secondary tabular-nums sm:text-right">
                        <div>Joined: {u.joinedDate}</div>
                        <div className="text-ink-secondary/70 truncate max-w-[180px]" title={u.uid}>
                          ID: {u.uid.slice(0, 10)}...
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-3xl bg-white border border-line-subtle overflow-hidden">
              <div className="p-5 border-b border-line-subtle">
                <h2 className="text-[17px] font-bold text-ink-primary">
                  Newsletter Sign-ups ({subscribers.length})
                </h2>
              </div>
              {subscribers.length === 0 ? (
                <div className="p-8 text-center text-ink-secondary text-[14px]">
                  No newsletter sign-ups yet.
                </div>
              ) : (
                <div className="divide-y divide-line-subtle">
                  {subscribers.map((s) => (
                    <div
                      key={s.id}
                      className="px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-[13.5px]"
                    >
                      <span className="font-medium text-ink-primary">{s.email}</span>
                      <span className="text-[12px] text-ink-secondary tabular-nums">
                        {s.subscribedDate}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'packages' && (
          <div className="space-y-6">
            <form onSubmit={handleCreatePackage} className="rounded-2xl bg-white border border-line-subtle p-5 flex flex-wrap gap-3 items-end">
              <label className="flex-1 min-w-[200px]">
                <span className="text-[12px] font-semibold text-ink-secondary">New Package Title</span>
                <input
                  type="text"
                  value={newPkgTitle}
                  onChange={(e) => setNewPkgTitle(e.target.value)}
                  placeholder="e.g. Weekend Darjeeling Escape"
                  className="mt-1 w-full h-10 px-3.5 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                />
              </label>
              <label>
                <span className="text-[12px] font-semibold text-ink-secondary">Region</span>
                <select
                  value={newPkgDest}
                  onChange={(e) => setNewPkgDest(e.target.value as 'Darjeeling' | 'North Bengal' | 'Both')}
                  className="mt-1 block h-10 px-3 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                >
                  <option>Darjeeling</option>
                  <option>North Bengal</option>
                  <option>Both</option>
                </select>
              </label>
              <label>
                <span className="text-[12px] font-semibold text-ink-secondary">Category</span>
                <select
                  value={newPkgCat}
                  onChange={(e) => setNewPkgCat(e.target.value as TravelCategory)}
                  className="mt-1 block h-10 px-3 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                >
                  <option>Couple</option>
                  <option>Friends</option>
                  <option>Group</option>
                  <option>Family</option>
                </select>
              </label>
              <label className="w-[120px]">
                <span className="text-[12px] font-semibold text-ink-secondary">Price (₹)</span>
                <input
                  type="number"
                  value={newPkgPrice}
                  onChange={(e) => setNewPkgPrice(Number(e.target.value))}
                  className="mt-1 w-full h-10 px-3 rounded-xl bg-surface-bg border border-line-subtle text-[14px] tabular-nums"
                />
              </label>
              <button
                type="submit"
                className="h-10 px-5 rounded-full bg-brand-purple text-white text-[13.5px] font-semibold cursor-pointer"
              >
                Add Package
              </button>
            </form>

            <div className="rounded-3xl bg-white border border-line-subtle divide-y divide-line-subtle">
              {packages.map((pkg) => (
                <div key={pkg.id} className="p-5 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-[15.5px] font-semibold text-ink-primary">{pkg.title}</div>
                    <div className="text-[13px] text-ink-secondary tabular-nums">
                      {pkg.destination} · {pkg.category} ·{' '}
                      {pkg.priceType === 'quote' ? 'Custom Quote' : `₹${pkg.price.toLocaleString('en-IN')}`}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeletePackage(pkg.id)}
                    aria-label={`Delete ${pkg.title}`}
                    className="p-2 rounded-lg text-ink-secondary hover:text-[#a3263d] hover:bg-[#fff1f3] cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'destinations' && (
          <div className="rounded-3xl bg-white border border-line-subtle divide-y divide-line-subtle">
            {destinations.map((d) => (
              <div key={d.id} className="p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[15.5px] font-semibold text-ink-primary">{d.name}</div>
                  <div className="text-[13px] text-ink-secondary">
                    {d.region}
                    {d.permitRequired ? ' · Permit required' : ''}
                    <span className="mx-2" aria-hidden="true">·</span>
                    {d.bestTimeToVisit}
                  </div>
                </div>
                <span className="text-[12.5px] text-brand-purple font-medium">{d.slug}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'enquiries' && (
          <div className="rounded-3xl bg-white border border-line-subtle divide-y divide-line-subtle">
            {enquiries.length === 0 ? (
              <div className="p-10 text-center text-ink-secondary text-[14px]">No enquiries yet.</div>
            ) : (
              enquiries.map((e) => (
                <div key={e.id} className="p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[13px] text-ink-secondary">
                      {e.id} · {e.type === 'custom_trip' ? 'Custom Trip' : 'Contact'} · {e.name} ({e.email})
                    </div>
                    <div className="flex gap-2">
                      {(['New', 'In Progress', 'Resolved'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => void updateEnquiry(e.id, st, e.adminReply)}
                          className={`px-3 py-1 rounded-full text-[12px] font-semibold cursor-pointer ${
                            e.status === st
                              ? 'bg-brand-purple text-white'
                              : 'bg-brand-light text-brand-dark'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="text-[15px] font-semibold text-ink-primary">{e.subject}</div>
                  {e.message && <p className="text-[13.5px] text-ink-secondary">{e.message}</p>}
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      defaultValue={e.adminReply}
                      placeholder="Write a reply visible in customer dashboard..."
                      onBlur={(ev) => {
                        if (ev.target.value !== e.adminReply) {
                          void updateEnquiry(e.id, e.status, ev.target.value);
                        }
                      }}
                      className="flex-1 h-10 px-3.5 rounded-xl bg-surface-bg border border-line-subtle text-[13.5px]"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'pricing' && (
          <form onSubmit={handleSavePricing} className="max-w-[700px] rounded-3xl bg-white border border-line-subtle p-7 space-y-5">
            <h2 className="text-[19px] font-bold text-ink-primary">Pricing &amp; Contact Settings</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label>
                <span className="text-[13px] font-semibold">Couple Price (₹)</span>
                <input
                  type="number"
                  value={couplePrice}
                  onChange={(e) => setCouplePrice(Number(e.target.value))}
                  className="mt-1 w-full h-11 px-3.5 rounded-xl bg-surface-bg border border-line-subtle text-[14px] tabular-nums"
                />
              </label>
              <label>
                <span className="text-[13px] font-semibold">Group / Person (₹)</span>
                <input
                  type="number"
                  value={groupPrice}
                  onChange={(e) => setGroupPrice(Number(e.target.value))}
                  className="mt-1 w-full h-11 px-3.5 rounded-xl bg-surface-bg border border-line-subtle text-[14px] tabular-nums"
                />
              </label>
              <label>
                <span className="text-[13px] font-semibold">Max Group Size</span>
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={maxGroup}
                  onChange={(e) => setMaxGroup(Number(e.target.value))}
                  className="mt-1 w-full h-11 px-3.5 rounded-xl bg-surface-bg border border-line-subtle text-[14px] tabular-nums"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label>
                <span className="text-[13px] font-semibold">Friends Pricing Label</span>
                <input
                  type="text"
                  value={friendsNote}
                  onChange={(e) => setFriendsNote(e.target.value)}
                  className="mt-1 w-full h-11 px-3.5 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                />
              </label>
              <label>
                <span className="text-[13px] font-semibold">Family Pricing Label</span>
                <input
                  type="text"
                  value={familyNote}
                  onChange={(e) => setFamilyNote(e.target.value)}
                  className="mt-1 w-full h-11 px-3.5 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-[13px] font-semibold">Seasonal Pricing Note</span>
              <textarea
                rows={2}
                value={seasonalNote}
                onChange={(e) => setSeasonalNote(e.target.value)}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-line-subtle">
              <label>
                <span className="text-[13px] font-semibold">WhatsApp Number (with country code)</span>
                <input
                  type="tel"
                  value={waNumber}
                  onChange={(e) => setWaNumber(e.target.value)}
                  placeholder="91XXXXXXXXXX"
                  className="mt-1 w-full h-11 px-3.5 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                />
              </label>
              <label>
                <span className="text-[13px] font-semibold">Public Support Email</span>
                <input
                  type="email"
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  placeholder="hello@yourdomain.com"
                  className="mt-1 w-full h-11 px-3.5 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                />
              </label>
            </div>

            <button
              type="submit"
              className="px-7 py-3 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[14.5px] font-semibold cursor-pointer"
            >
              Save &amp; Publish Settings
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
