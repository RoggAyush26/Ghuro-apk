import { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFirebase } from '../context/FirebaseContext';
import { SUPPORT_WHATSAPP_NUMBERS } from '../data/ghuroCatalog';

const DEFAULT_MESSAGE =
  'Hello GHURO! I am interested in booking a North Bengal and Darjeeling tour. Please share available packages and details.';

export function WhatsAppFab() {
  const { pricing } = useFirebase();
  const [open, setOpen] = useState(false);

  const customNumber = pricing.whatsappNumber.replace(/[^\d]/g, '');
  const contacts = [...SUPPORT_WHATSAPP_NUMBERS];
  if (
    customNumber.length >= 10 &&
    !contacts.some((c) => c.waNumber.endsWith(customNumber.slice(-10)))
  ) {
    contacts.unshift({
      display: customNumber.startsWith('91') && customNumber.length === 12
        ? `+91 ${customNumber.slice(2, 7)} ${customNumber.slice(7)}`
        : `+${customNumber}`,
      waNumber: customNumber,
      label: 'Primary Support',
    });
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      {open && (
        <div
          role="dialog"
          aria-label="GHURO WhatsApp Support"
          className="w-[285px] rounded-2xl bg-white border border-line-subtle shadow-[0_18px_42px_rgba(37,33,58,0.16)] p-4 text-left"
        >
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-line-subtle">
            <div>
              <h3 className="text-[14px] font-bold text-ink-primary">WhatsApp Support</h3>
              <p className="text-[12px] text-ink-secondary">Choose a number to chat directly</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp support menu"
              className="text-ink-secondary hover:text-ink-primary cursor-pointer p-0.5"
            >
              <X size={16} />
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {contacts.map((contact) => (
              <a
                key={contact.waNumber}
                href={`https://wa.me/${contact.waNumber}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-surface-bg hover:bg-[#e8f7ee] border border-line-subtle hover:border-[#b7e4c7] transition-colors"
              >
                <div>
                  <div className="text-[11.5px] font-medium text-ink-secondary">{contact.label}</div>
                  <div className="text-[13.5px] font-semibold text-ink-primary tabular-nums">
                    {contact.display}
                  </div>
                </div>
                <MessageCircle size={17} className="text-[#1f8a52] shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>

          <Link
            to="/contact"
            onClick={() => setOpen(false)}
            className="mt-3 block text-center text-[12.5px] font-semibold text-brand-purple hover:text-brand-dark pt-2 border-t border-line-subtle"
          >
            Open Contact &amp; Support Page
          </Link>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Open GHURO WhatsApp support numbers"
        className="inline-flex items-center gap-2 h-12 px-4 rounded-full bg-[#1f8a52] hover:bg-[#197244] text-white shadow-[0_10px_28px_rgba(31,138,82,0.32)] transition-transform duration-150 hover:-translate-y-0.5 text-[13.5px] font-semibold cursor-pointer whitespace-nowrap"
      >
        {open ? (
          <X size={18} strokeWidth={2.2} aria-hidden="true" />
        ) : (
          <MessageCircle size={18} strokeWidth={2} aria-hidden="true" />
        )}
        <span className="hidden sm:inline">WhatsApp Support</span>
      </button>
    </div>
  );
}
