import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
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
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  DEFAULT_PRICING,
  INITIAL_DESTINATIONS,
  INITIAL_PACKAGES,
  type DestinationItem,
  type PricingConfig,
  type TourPackage,
} from '../data/ghuroCatalog';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  city: string;
}

export interface ReviewItem {
  id: string;
  userId: string;
  bookingId: string;
  customerName: string;
  rating: number;
  comment: string;
  destination: string;
  travelDate: string;
}

interface FirebaseContextValue {
  authReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  pricing: PricingConfig;
  packages: TourPackage[];
  destinations: DestinationItem[];
  reviews: ReviewItem[];
  catalogLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  saveUserProfile: (updates: { displayName: string; phone: string; city: string }) => Promise<void>;
  reloadCatalog: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [pricing, setPricing] = useState<PricingConfig>(DEFAULT_PRICING);
  const [packages, setPackages] = useState<TourPackage[]>(INITIAL_PACKAGES);
  const [destinations, setDestinations] = useState<DestinationItem[]>(INITIAL_DESTINATIONS);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);

  const loadUserProfile = useCallback(async (currentUser: User) => {
    const profileRef = doc(db, 'users', currentUser.uid);
    try {
      const snap = await getDoc(profileRef);
      if (snap.exists()) {
        const d = snap.data();
        setProfile({
          uid: currentUser.uid,
          displayName: String(d.displayName || currentUser.displayName || 'Traveller'),
          email: String(d.email || currentUser.email || ''),
          phone: String(d.phone || ''),
          city: String(d.city || ''),
        });
      } else if (currentUser.emailVerified && currentUser.email) {
        const newProfile = {
          uid: currentUser.uid,
          displayName: (currentUser.displayName || 'Traveller').slice(0, 100),
          email: currentUser.email.slice(0, 160),
          phone: '',
          city: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(profileRef, newProfile);
        setProfile({
          uid: currentUser.uid,
          displayName: newProfile.displayName,
          email: newProfile.email,
          phone: '',
          city: '',
        });
      }
    } catch (error) {
      console.error('Could not load user profile:', error);
    }

    // Check admin status (bootstrapped verified email or /admins/{uid})
    const emailMatches =
      currentUser.emailVerified &&
      (currentUser.email || '').toLowerCase() === ADMIN_EMAIL.toLowerCase();
    if (emailMatches) {
      setIsAdmin(true);
      return;
    }
    try {
      const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
      setIsAdmin(adminDoc.exists());
    } catch {
      setIsAdmin(false);
    }
  }, []);

  const reloadCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const [pricingSnap, pkgsSnap, destsSnap, reviewsSnap] = await Promise.allSettled([
        getDoc(doc(db, 'pricing', 'default')),
        getDocs(query(collection(db, 'packages'), limit(40))),
        getDocs(query(collection(db, 'destinations'), limit(40))),
        getDocs(query(collection(db, 'reviews'), limit(24))),
      ]);

      if (pricingSnap.status === 'fulfilled' && pricingSnap.value.exists()) {
        const p = pricingSnap.value.data();
        setPricing({
          couplePrice: Number(p.couplePrice ?? DEFAULT_PRICING.couplePrice),
          groupPricePerPerson: Number(p.groupPricePerPerson ?? DEFAULT_PRICING.groupPricePerPerson),
          maxGroupSize: Number(p.maxGroupSize ?? DEFAULT_PRICING.maxGroupSize),
          friendsPriceNote: String(p.friendsPriceNote ?? DEFAULT_PRICING.friendsPriceNote),
          familyPriceNote: String(p.familyPriceNote ?? DEFAULT_PRICING.familyPriceNote),
          seasonalNote: String(p.seasonalNote ?? DEFAULT_PRICING.seasonalNote),
          whatsappNumber: String(p.whatsappNumber ?? ''),
          supportEmail: String(p.supportEmail ?? ''),
          instagramUrl: String(p.instagramUrl ?? ''),
        });
      }

      if (pkgsSnap.status === 'fulfilled' && !pkgsSnap.value.empty) {
        const list: TourPackage[] = pkgsSnap.value.docs.map((d) => {
          const v = d.data();
          return {
            id: String(v.id || d.id),
            title: String(v.title || ''),
            destination: v.destination || 'Both',
            category: v.category || 'Group',
            duration: String(v.duration || 'Configurable duration'),
            priceType: v.priceType || 'quote',
            price: Number(v.price ?? 0),
            maxTravellers: Number(v.maxTravellers ?? 20),
            summary: String(v.summary || ''),
            overview: String(v.overview || ''),
            imageKey: String(v.imageKey || 'hero_kanchenjunga'),
            destinationsList: Array.isArray(v.destinationsList) ? v.destinationsList : [],
            itineraryNote: String(v.itineraryNote || ''),
            transportNote: String(v.transportNote || ''),
            accommodationNote: String(v.accommodationNote || ''),
            mealsNote: String(v.mealsNote || ''),
            inclusions: Array.isArray(v.inclusions) ? v.inclusions : [],
            exclusions: Array.isArray(v.exclusions) ? v.exclusions : [],
            available: Boolean(v.available ?? true),
          };
        });
        setPackages(list);
      } else {
        setPackages(INITIAL_PACKAGES);
      }

      if (destsSnap.status === 'fulfilled' && !destsSnap.value.empty) {
        const list: DestinationItem[] = destsSnap.value.docs.map((d) => {
          const v = d.data();
          return {
            id: String(v.id || d.id),
            slug: String(v.slug || d.id),
            name: String(v.name || ''),
            region: v.region || 'Darjeeling',
            shortDescription: String(v.shortDescription || ''),
            overview: String(v.overview || ''),
            bestTimeToVisit: String(v.bestTimeToVisit || ''),
            suggestedDuration: String(v.suggestedDuration || ''),
            distanceNote: String(v.distanceNote || ''),
            permitRequired: Boolean(v.permitRequired),
            permitNote: String(v.permitNote || ''),
            attractions: Array.isArray(v.attractions) ? v.attractions : [],
            imageKey: String(v.imageKey || 'hero_kanchenjunga'),
          };
        });
        setDestinations(list);
      } else {
        setDestinations(INITIAL_DESTINATIONS);
      }

      if (reviewsSnap.status === 'fulfilled') {
        const list: ReviewItem[] = reviewsSnap.value.docs.map((d) => {
          const v = d.data();
          return {
            id: d.id,
            userId: String(v.userId || ''),
            bookingId: String(v.bookingId || ''),
            customerName: String(v.customerName || 'Verified Traveller'),
            rating: Number(v.rating || 5),
            comment: String(v.comment || ''),
            destination: String(v.destination || ''),
            travelDate: String(v.travelDate || ''),
          };
        });
        setReviews(list);
      }
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void reloadCatalog();
  }, [reloadCatalog]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        await loadUserProfile(nextUser);
      } else {
        setProfile(null);
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadUserProfile]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const saveUserProfile = useCallback(
    async (updates: { displayName: string; phone: string; city: string }) => {
      if (!user) return;
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          displayName: updates.displayName.trim().slice(0, 100),
          phone: updates.phone.trim().slice(0, 24),
          city: updates.city.trim().slice(0, 80),
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                displayName: updates.displayName.trim().slice(0, 100),
                phone: updates.phone.trim().slice(0, 24),
                city: updates.city.trim().slice(0, 80),
              }
            : null
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  return (
    <FirebaseContext.Provider
      value={{
        authReady,
        user,
        profile,
        isAdmin,
        pricing,
        packages,
        destinations,
        reviews,
        catalogLoading,
        signInWithGoogle,
        signOutUser,
        saveUserProfile,
        reloadCatalog,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}
