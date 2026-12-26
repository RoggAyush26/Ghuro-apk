import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { GhuroLogo } from '../components/GhuroLogo';
import { ADMIN_EMAIL } from '../lib/firebase';

export function LoginPage({ isAdminPortal = false }: { isAdminPortal?: boolean }) {
  const { user, isAdmin, authReady, signInWithGoogle, signOutUser } = useFirebase();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!authReady || !user) return;
    if (isAdminPortal) {
      if (isAdmin) navigate('/admin', { replace: true });
    } else {
      navigate('/dashboard', { replace: true });
    }
  }, [authReady, user, isAdmin, isAdminPortal, navigate]);

  const handleGoogleSignIn = async () => {
    setError(null);
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('popup-blocked')) {
        setError('Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.');
      } else if (msg.includes('popup-closed-by-user')) {
        setError('Sign-in popup was closed before completing. Please try again and pick your Google account.');
      } else if (msg.includes('unauthorized-domain')) {
        setError('This preview domain needs to be added under Firebase Console → Authentication → Settings → Authorized domains.');
      } else {
        setError(msg || 'Sign-in could not be completed.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[82svh] pt-28 pb-20 px-5 flex items-center justify-center bg-surface-bg">
      <div className="w-full max-w-[440px] rounded-3xl bg-white border border-line-subtle shadow-[0_18px_50px_rgba(37,33,58,0.08)] p-8 sm:p-9">
        <div className="flex justify-center">
          <GhuroLogo size="card" />
        </div>

        <div className="mt-7 text-center">
          {isAdminPortal && (
            <div className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-brand-purple mb-2">
              <ShieldCheck size={15} aria-hidden="true" />
              Protected Admin Portal
            </div>
          )}
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-ink-primary">
            {isAdminPortal ? 'Admin Sign In' : 'Sign in to GHURO'}
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-ink-secondary">
            {isAdminPortal
              ? 'Authorized administrators can manage bookings, packages, destinations, pricing, and enquiries.'
              : 'Track your booking requests, NJP pickup status, custom trip enquiries, and profile.'}
          </p>
        </div>

        {isAdminPortal && user && !isAdmin && (
          <div className="mt-6 rounded-2xl bg-[#fff5f6] border border-[#f5d0d7] p-4 text-[13.5px] text-[#8a2338]">
            You are signed in as <strong>{user.email}</strong>, which does not have administrator
            access. Only verified admin accounts (such as <strong>{ADMIN_EMAIL}</strong>) may enter.
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="mt-3 block w-full py-2 rounded-full border border-[#e5aab6] text-[13px] font-semibold hover:bg-white cursor-pointer"
            >
              Sign out and switch account
            </button>
          </div>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={() => void handleGoogleSignIn()}
          className="mt-7 w-full min-h-[48px] px-5 py-3 rounded-full bg-brand-purple hover:bg-brand-dark text-white text-[14.5px] font-semibold shadow-[0_8px_22px_rgba(108,60,233,0.24)] transition-colors cursor-pointer disabled:opacity-60"
        >
          {busy ? 'Signing in...' : 'Continue with Google'}
        </button>

        {error && (
          <p role="alert" className="mt-4 text-center text-[13px] font-medium text-[#b4233c]">
            {error}
          </p>
        )}

        <p className="mt-6 text-center text-[12px] leading-relaxed text-ink-secondary">
          Secured with Firebase Authentication (Google Sign-In). Additional providers like
          email/password can be enabled in the Firebase Console when needed.
        </p>
      </div>
    </div>
  );
}
