import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronDown, Mail, MessageCircle } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useFirebase } from '../context/FirebaseContext';
import { FAQ_ITEMS, resolveImage, SUPPORT_WHATSAPP_NUMBERS } from '../data/ghuroCatalog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { SmartImage } from '../components/SmartImage';

export function AboutPage() {
  return (
    <div className="pt-28 pb-24 mx-auto max-w-[1100px] px-5 sm:px-8 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <div className="text-[13px] font-semibold text-brand-purple">About GHURO</div>
          <h1 className="mt-2 text-[clamp(2rem,4vw,2.9rem)] font-bold tracking-[-0.025em] leading-[1.12] text-ink-primary">
            Travel Is More Than Visiting Places. It&rsquo;s About Experiencing Them.
          </h1>
          <p className="mt-4 text-[15.5px] leading-[1.7] text-ink-secondary">
            GHURO helps travellers arriving from outside Siliguri explore Darjeeling and North
            Bengal without the friction of piecing together routes, sightseeing schedules, and NJP
            transfers on their own.
          </p>
        </div>
        <div className="lg:col-span-6 rounded-3xl overflow-hidden aspect-[4/3] border border-line-subtle">
          <SmartImage
            src={resolveImage('sikkim_gangtok')}
            alt="Monastery overlooking Himalayan valleys in Kalimpong, North Bengal"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          {
            title: 'Our Story',
            text: 'Created to make Eastern Himalayan travel calmer, clearer, and easier to organize for couples, friends, groups, and families visiting from across India.',
          },
          {
            title: 'Our Mission',
            text: 'Deliver dependable planning, transparent baseline pricing, honest mountain route guidance, and responsive trip coordination from NJP onward.',
          },
          {
            title: 'Our Vision',
            text: 'Make travelling through Darjeeling and North Bengal feel thoughtful, unhurried, and genuinely connected to local landscapes and culture.',
          },
          {
            title: 'Our Travel Philosophy',
            text: 'No false guarantees on weather-dependent hill routes, no surprise fees hidden behind vague quotes, and clear human confirmation before every trip.',
          },
        ].map((card) => (
          <div key={card.title} className="rounded-2xl bg-white border border-line-subtle p-7">
            <h2 className="text-[19px] font-bold text-ink-primary">{card.title}</h2>
            <p className="mt-2.5 text-[14.5px] leading-relaxed text-ink-secondary">{card.text}</p>
          </div>
        ))}
      </div>

      <div className="rounded-3xl bg-brand-light border border-line-subtle p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-[22px] font-bold text-ink-primary">Plan your next mountain trip</h2>
          <p className="mt-1 text-[14.5px] text-ink-secondary">
            Explore curated Darjeeling &amp; North Bengal packages or request a custom itinerary.
          </p>
        </div>
        <Link
          to="/packages"
          className="px-6 py-3 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[14px] font-semibold whitespace-nowrap"
        >
          Explore Packages
        </Link>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { pricing, user, profile, signInWithGoogle } = useFirebase();
  const [name, setName] = useState(profile?.displayName || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const defaultWaText = encodeURIComponent(
    'Hello GHURO! I need support with a North Bengal & Darjeeling tour enquiry.'
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('Please sign in with Google to send a tracked enquiry to our team.');
      return;
    }
    const finalName = (name || profile?.displayName || user.displayName || '').trim();
    const finalEmail = (email || profile?.email || user.email || '').trim();
    if (!finalName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(finalEmail) || !message.trim()) {
      setError('Please enter your name, a valid email, and your message.');
      return;
    }
    setError(null);
    setBusy(true);
    const id = `GHR-MSG-${Date.now().toString(36).toUpperCase()}`;
    try {
      await setDoc(doc(db, 'enquiries', id), {
        id,
        userId: user.uid,
        type: 'contact',
        name: finalName.slice(0, 100),
        email: finalEmail.slice(0, 160),
        phone: phone.trim().slice(0, 24),
        subject: subject.trim().slice(0, 140) || 'General enquiry',
        message: message.trim().slice(0, 1200),
        destination: '',
        attractions: [],
        travelDate: '',
        travellers: 0,
        category: '',
        budget: '',
        accommodation: '',
        pickupLocation: '',
        status: 'New',
        adminReply: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSent(true);
      setMessage('');
      setSubject('');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `enquiries/${id}`);
      } catch {
        setError('Could not submit your message right now. Please try again.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pt-28 pb-24 mx-auto max-w-[1100px] px-5 sm:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="text-[13px] font-semibold text-brand-purple">Contact Us</div>
            <h1 className="mt-2 text-[clamp(2rem,4vw,2.7rem)] font-bold tracking-[-0.025em] text-ink-primary">
              Talk to the GHURO Team
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-secondary">
              Questions about NJP pickup, group capacity, custom quotations, or North Bengal hill
              routes and toy train schedules? Send us a message anytime.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-line-subtle p-6 space-y-4 text-[14px]">
            <div className="flex gap-3">
              <Mail size={18} className="text-brand-purple shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="font-semibold text-ink-primary">Email</div>
                <div className="text-ink-secondary">
                  {pricing.supportEmail || 'Not configured yet (set in Admin Pricing & Contact)'}
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <MessageCircle size={18} className="text-[#1f8a52] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex-1">
                <div className="font-semibold text-ink-primary">WhatsApp Support</div>
                <div className="mt-2 space-y-2">
                  {SUPPORT_WHATSAPP_NUMBERS.map((contact) => (
                    <a
                      key={contact.waNumber}
                      href={`https://wa.me/${contact.waNumber}?text=${defaultWaText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-surface-bg hover:bg-[#e8f7ee] border border-line-subtle hover:border-[#b7e4c7] transition-colors"
                    >
                      <span className="font-semibold text-ink-primary tabular-nums">
                        {contact.display}
                      </span>
                      <span className="text-[12.5px] font-medium text-[#1f8a52]">Chat &rarr;</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-3xl bg-white border border-line-subtle p-7 sm:p-9">
          {sent ? (
            <div className="py-8 text-center">
              <CheckCircle2 size={40} className="mx-auto text-[#1f8a52]" aria-hidden="true" />
              <h2 className="mt-3 text-[22px] font-bold text-ink-primary">Message received</h2>
              <p className="mt-2 text-[14.5px] text-ink-secondary">
                Your enquiry has been saved to our database and can be tracked in your dashboard.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-6 px-6 py-2.5 rounded-full bg-brand-purple text-white text-[14px] font-semibold cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {!user && (
                <div className="rounded-xl bg-brand-light p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-[13.5px] text-ink-primary">
                    Sign in with Google to save your message and see admin replies.
                  </span>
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
                  <span className="text-[13px] font-semibold text-ink-primary">Name *</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={profile?.displayName || 'Your name'}
                    className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                  />
                </label>
                <label className="block">
                  <span className="text-[13px] font-semibold text-ink-primary">Email *</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={profile?.email || 'you@example.com'}
                    className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                <label className="block">
                  <span className="text-[13px] font-semibold text-ink-primary">Subject</span>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Package query / NJP pickup"
                    className="mt-1.5 w-full h-11 px-4 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-[13px] font-semibold text-ink-primary">Message *</span>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can our travel team help?"
                  className="mt-1.5 w-full px-4 py-3 rounded-xl bg-surface-bg border border-line-subtle text-[14px]"
                />
              </label>

              {error && <p role="alert" className="text-[13.5px] font-medium text-[#b4233c]">{error}</p>}

              <button
                type="submit"
                disabled={busy}
                className="px-7 py-3 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[14.5px] font-semibold cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <div className="pt-28 pb-24 mx-auto max-w-[860px] px-5 sm:px-8">
      <div className="text-center">
        <div className="text-[13px] font-semibold text-brand-purple">Help Center</div>
        <h1 className="mt-2 text-[clamp(2rem,4vw,2.75rem)] font-bold tracking-[-0.025em] text-ink-primary">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="mt-10 divide-y divide-line-subtle border-y border-line-subtle bg-white rounded-2xl px-6">
        {FAQ_ITEMS.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={item.question} className="py-5">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenIdx(open ? null : idx)}
                className="w-full flex items-center justify-between gap-4 text-left text-[15.5px] font-semibold text-ink-primary cursor-pointer"
              >
                <span>{item.question}</span>
                <ChevronDown
                  size={18}
                  className={`shrink-0 text-brand-purple transition-transform ${open ? 'rotate-180' : ''}`}
                />
              </button>
              {open && (
                <p className="mt-3 text-[14.5px] leading-relaxed text-ink-secondary">{item.answer}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PolicyPage({ kind }: { kind: 'privacy' | 'terms' | 'cancellation' }) {
  const content = {
    privacy: {
      title: 'Privacy Policy',
      paragraphs: [
        'GHURO stores only the account, booking, and enquiry information you submit so our team can coordinate your requested Darjeeling and North Bengal travel arrangements.',
        'Customer profiles, booking requests, and private contact details are restricted by Firestore security rules so only the account owner and authorized administrators can view them.',
        'We do not sell personal contact details. Newsletter preferences and profile data can be updated or removed upon request through the Contact page.',
      ],
    },
    terms: {
      title: 'Terms and Conditions',
      paragraphs: [
        'Submitting a booking request creates a Pending enquiry and does not guarantee accommodation, vehicle allocation, train tickets, or confirmed travel dates until approved by GHURO.',
        'Sightseeing across Darjeeling Hills and offbeat North Bengal — including Tiger Hill, Lamahatta, Tinchuley, Kalimpong, Mirik, and Kurseong — remains subject to local weather, visibility, and road conditions. Sunrise views and mountain road access cannot be guaranteed.',
        'Baseline package estimates shown on the website may change prior to final quotation confirmation based on season, vehicle category, or pickup requirements.',
      ],
    },
    cancellation: {
      title: 'Cancellation and Refund Policy',
      paragraphs: [
        'Customers may cancel a Pending or uncompleted booking request directly from the Customer Dashboard before trip completion.',
        'Applicable refund amounts for confirmed or paid bookings depend on hotel, transport, and local vendor cancellation windows, which are communicated transparently before finalizing payment.',
        'Weather-related road closures or local restrictions along mountain routes will be reviewed fairly for rescheduling or partial vendor-refund coordination where possible.',
      ],
    },
  }[kind];

  return (
    <div className="pt-28 pb-24 mx-auto max-w-[820px] px-5 sm:px-8">
      <div className="text-[13px] font-semibold text-brand-purple">GHURO Policies</div>
      <h1 className="mt-2 text-[clamp(2rem,4vw,2.6rem)] font-bold tracking-[-0.025em] text-ink-primary">
        {content.title}
      </h1>
      <div className="mt-8 rounded-3xl bg-white border border-line-subtle p-7 sm:p-10 space-y-5 text-[15px] leading-[1.75] text-ink-secondary">
        {content.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </div>
  );
}
