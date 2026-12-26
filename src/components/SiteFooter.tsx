import { Link } from 'react-router-dom';
import { GhuroLogo } from './GhuroLogo';
import { useFirebase } from '../context/FirebaseContext';
import { SUPPORT_WHATSAPP_NUMBERS } from '../data/ghuroCatalog';

export function SiteFooter() {
  const { pricing } = useFirebase();

  return (
    <footer className="bg-[#1b1630] text-white/85 pt-16 pb-10">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          <div>
            <GhuroLogo size="footer" variant="light" />
            <p className="mt-4 text-[14px] leading-relaxed text-white/70 max-w-[28ch]">
              Your Mountains. Your Memories. Your Journey. Thoughtfully planned journeys across
              North Bengal and Darjeeling.
            </p>
            {pricing.supportEmail && (
              <p className="mt-4 text-[13px] text-white/75">{pricing.supportEmail}</p>
            )}
            <div className="mt-4 space-y-1.5">
              <div className="text-[12px] font-semibold uppercase tracking-[0.06em] text-white/55">
                WhatsApp Support
              </div>
              {SUPPORT_WHATSAPP_NUMBERS.map((contact) => (
                <a
                  key={contact.waNumber}
                  href={`https://wa.me/${contact.waNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-[13px] text-white/80 hover:text-[#7ee0a8] transition-colors tabular-nums"
                >
                  {contact.display}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-[13.5px] font-semibold text-white">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-white/70">
              <li><Link to="/destinations" className="hover:text-white transition-colors">All Destinations</Link></li>
              <li><Link to="/destinations/darjeeling" className="hover:text-white transition-colors">Darjeeling Hills</Link></li>
              <li><Link to="/destinations/north-bengal" className="hover:text-white transition-colors">Offbeat North Bengal</Link></li>
              <li><Link to="/packages" className="hover:text-white transition-colors">Tour Packages</Link></li>
              <li><Link to="/build-your-trip" className="hover:text-white transition-colors">Build Your Own Trip</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[13.5px] font-semibold text-white">Company &amp; Account</h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-white/70">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
              <li><Link to="/dashboard" className="hover:text-white transition-colors">Customer Dashboard</Link></li>
              <li><Link to="/admin-login" className="hover:text-white transition-colors">Admin Portal</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[13.5px] font-semibold text-white">Policies &amp; Advisory</h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-white/70">
              <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link></li>
              <li><Link to="/cancellation" className="hover:text-white transition-colors">Cancellation &amp; Refund</Link></li>
            </ul>
            <p className="mt-4 text-[12px] leading-relaxed text-white/55">
              GHURO focuses exclusively on North Bengal tours starting from NJP, Siliguri, and
              Darjeeling. Mountain visibility and toy train schedules remain subject to weather and
              operations.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-white/65">
          <span>&copy; {new Date().getFullYear()} GHURO. All rights reserved.</span>
          <span className="text-center sm:text-right text-white/85">
            Created with Love by Ayush -{' '}
            <a
              href="https://www.instagram.com/ayush_26_sharma/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#c7b3ff] hover:text-white transition-colors underline underline-offset-4 decoration-[#c7b3ff]/50 hover:decoration-white break-all"
            >
              https://www.instagram.com/ayush_26_sharma/
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
