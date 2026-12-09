import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  Timestamp
} from 'firebase/firestore';
import {
  BUSINESS_INFO,
  REFINISHING_SERVICES,
  BEFORE_AFTER_GALLERY,
  PRICING_PLANS,
  BeforeAfterProject,
  PricingPlan
} from '../data/content';
import {
  auth,
  db,
  googleProvider,
  AUTHORIZED_ADMIN_EMAIL,
  OperationType,
  handleFirestoreError
} from '../firebase';

export type LeadStatus = 'New' | 'Contacted' | 'Quote Sent' | 'Scheduled' | 'Completed' | 'Archived';

export interface AdminLead {
  id: string;
  type: 'residential' | 'property-management';
  name: string;
  companyName?: string;
  phone: string;
  email: string;
  propertyAddress?: string;
  zipCode?: string;
  serviceId: string;
  serviceName: string;
  numberOfUnits?: string;
  preferredDate?: string;
  details: string;
  estimatedPrice?: string;
  photoName?: string;
  photoDataUrl?: string;
  source?: 'web-form' | 'admin-manual' | 'legacy-migration';
  originalCreatedAt?: string;
  status: LeadStatus;
  notes: string;
  createdAt: string;
}

export type AdminGalleryItem = BeforeAfterProject & {
  imageUrl?: string;
  beforeImageUrl?: string;
  afterImageUrl?: string;
};

export interface BusinessSettings {
  name: string;
  tagline: string;
  headline: string;
  subheadline: string;
  primaryContactName: string;
  primaryPhone: string;
  primaryPhoneEnabled?: boolean;
  secondaryContactName: string;
  secondaryPhone: string;
  secondaryPhoneEnabled?: boolean;
  email: string;
  location: string;
  servingArea: string;
  hours: string;
  announcementEnabled: boolean;
  announcementText: string;
  owner?: string;
  fullName?: string;
  phone?: string;
  phoneRaw?: string;
}

export interface AdminUserInfo {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

const VALID_STATUSES: ReadonlySet<LeadStatus> = new Set([
  'New',
  'Contacted',
  'Quote Sent',
  'Scheduled',
  'Completed',
  'Archived'
]);

const INITIAL_LEADS: AdminLead[] = [
  {
    id: 'lead-pm-1',
    type: 'property-management',
    name: 'Marcus Vance',
    companyName: 'Apex Capital Property Management',
    phone: '512-441-2980',
    email: 'm.vance@apexcapitaltx.com',
    propertyAddress: '2400 S Congress Ave, Austin, TX 78704',
    zipCode: '78704',
    serviceId: 'bathtub-refinishing',
    serviceName: 'Bathtub Refinishing',
    numberOfUnits: '6 Units (Tenant Turnover)',
    preferredDate: 'Next Tuesday',
    details: 'Need 6 cast-iron bathtubs refinished during unit turns before November leases start. Looking for affordable alternative to replacing tubs.',
    estimatedPrice: '$1,800 total estimate',
    status: 'New',
    notes: 'Urgent turnaround requested. Prefers morning site walk.',
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString()
  },
  {
    id: 'lead-res-1',
    type: 'residential',
    name: 'Emily Thornton',
    phone: '512-820-9143',
    email: 'emily.thornton.atx@gmail.com',
    zipCode: '78759',
    serviceId: 'bathtub-refinishing',
    serviceName: 'Bathtub & Tile Surround Refinishing',
    details: 'Have a discolored yellowed porcelain tub with chipped enamel near the drain. Looking for a fresh glossy white look.',
    estimatedPrice: '$350',
    status: 'Quote Sent',
    notes: 'Sent quote via text. Customer sent photos.',
    createdAt: new Date(Date.now() - 3600000 * 20).toISOString()
  },
  {
    id: 'lead-res-2',
    type: 'residential',
    name: 'Carlos Mendez',
    phone: '737-550-1842',
    email: 'cmendez88@outlook.com',
    zipCode: '78745',
    serviceId: 'countertop-refinishing',
    serviceName: 'Countertop Refinishing',
    details: 'Cultured marble double-sink vanity countertop with stains and scratches in master bath. Want modern stone fleck finish.',
    estimatedPrice: '$280',
    status: 'Scheduled',
    notes: 'Confirmed for Friday 9:00 AM. Assigned to Akbar.',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString()
  }
];

function sanitizeLeadId(rawId?: string): string {
  const cleaned = (rawId || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  if (cleaned.length >= 3) return cleaned;
  return `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function normalizeStatus(status?: string): LeadStatus {
  if (status && VALID_STATUSES.has(status as LeadStatus)) {
    return status as LeadStatus;
  }
  return 'New';
}

function timestampToIso(value: unknown, fallback?: string): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === 'string' && value.trim()) {
    return value;
  }
  return fallback || new Date().toISOString();
}

function mapDocToAdminLead(docId: string, data: Record<string, unknown>): AdminLead {
  const originalCreatedAt =
    typeof data.originalCreatedAt === 'string' && data.originalCreatedAt.trim()
      ? data.originalCreatedAt
      : undefined;

  const createdAt = originalCreatedAt || timestampToIso(data.createdAt);

  return {
    id: typeof data.id === 'string' && data.id.trim() ? data.id : docId,
    type: data.type === 'property-management' ? 'property-management' : 'residential',
    name: typeof data.name === 'string' ? data.name : 'Customer',
    companyName: typeof data.companyName === 'string' ? data.companyName : undefined,
    phone: typeof data.phone === 'string' ? data.phone : 'Not provided',
    email: typeof data.email === 'string' ? data.email : 'Not provided',
    propertyAddress: typeof data.propertyAddress === 'string' ? data.propertyAddress : undefined,
    zipCode: typeof data.zipCode === 'string' ? data.zipCode : undefined,
    serviceId: typeof data.serviceId === 'string' ? data.serviceId : 'bathtub-refinishing',
    serviceName: typeof data.serviceName === 'string' ? data.serviceName : 'Bathtub Refinishing',
    numberOfUnits: typeof data.numberOfUnits === 'string' ? data.numberOfUnits : undefined,
    preferredDate: typeof data.preferredDate === 'string' ? data.preferredDate : undefined,
    details: typeof data.details === 'string' ? data.details : '',
    estimatedPrice: typeof data.estimatedPrice === 'string' ? data.estimatedPrice : undefined,
    photoName: typeof data.photoName === 'string' ? data.photoName : undefined,
    photoDataUrl: typeof data.photoDataUrl === 'string' ? data.photoDataUrl : undefined,
    source:
      data.source === 'admin-manual' || data.source === 'legacy-migration'
        ? data.source
        : 'web-form',
    originalCreatedAt,
    status: normalizeStatus(typeof data.status === 'string' ? data.status : undefined),
    notes: typeof data.notes === 'string' ? data.notes : '',
    createdAt
  };
}

function buildFirestoreLeadPayload(
  lead: AdminLead,
  source: 'web-form' | 'admin-manual' | 'legacy-migration',
  preserveOriginalDate: boolean
): Record<string, unknown> {
  const safeId = sanitizeLeadId(lead.id);
  const payload: Record<string, unknown> = {
    id: safeId,
    type: lead.type === 'property-management' ? 'property-management' : 'residential',
    name: (lead.name || 'Customer').trim().slice(0, 120) || 'Customer',
    phone: (lead.phone || 'Not provided').trim().slice(0, 40) || 'Not provided',
    email: (lead.email || 'Not provided').trim().slice(0, 160) || 'Not provided',
    serviceId: (lead.serviceId || 'bathtub-refinishing').trim().slice(0, 80) || 'bathtub-refinishing',
    serviceName: (lead.serviceName || 'Bathtub Refinishing').trim().slice(0, 120) || 'Bathtub Refinishing',
    details: (lead.details || '').slice(0, 3000),
    status: source === 'web-form' ? 'New' : normalizeStatus(lead.status),
    notes:
      source === 'web-form'
        ? (lead.notes || '').slice(0, 400)
        : (lead.notes || '').slice(0, 2000),
    source,
    createdAt: serverTimestamp()
  };

  if (preserveOriginalDate && lead.createdAt) {
    payload.originalCreatedAt = String(lead.createdAt).slice(0, 64);
  }
  if (lead.companyName && lead.companyName.trim()) {
    payload.companyName = lead.companyName.trim().slice(0, 160);
  }
  if (lead.propertyAddress && lead.propertyAddress.trim()) {
    payload.propertyAddress = lead.propertyAddress.trim().slice(0, 240);
  }
  if (lead.zipCode && lead.zipCode.trim()) {
    payload.zipCode = lead.zipCode.trim().slice(0, 20);
  }
  if (lead.numberOfUnits && lead.numberOfUnits.trim()) {
    payload.numberOfUnits = lead.numberOfUnits.trim().slice(0, 80);
  }
  if (lead.preferredDate && lead.preferredDate.trim()) {
    payload.preferredDate = lead.preferredDate.trim().slice(0, 120);
  }
  if (lead.estimatedPrice && lead.estimatedPrice.trim()) {
    payload.estimatedPrice = lead.estimatedPrice.trim().slice(0, 80);
  }
  if (lead.photoName && lead.photoName.trim()) {
    payload.photoName = lead.photoName.trim().slice(0, 200);
  }
  if (
    lead.photoDataUrl &&
    lead.photoDataUrl.length <= 250000 &&
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(lead.photoDataUrl)
  ) {
    payload.photoDataUrl = lead.photoDataUrl;
  }

  return payload;
}

interface AdminContextType {
  isAdminView: boolean;
  setIsAdminView: (v: boolean) => void;
  authReady: boolean;
  isAuthenticated: boolean;
  isAuthenticating: boolean;
  authError: string;
  adminUser: AdminUserInfo | null;
  loginWithGoogle: () => Promise<boolean>;
  logout: () => Promise<void>;
  leadsSyncing: boolean;

  // Business settings
  businessSettings: BusinessSettings;
  updateBusinessSettings: (settings: Partial<BusinessSettings>) => void;

  // Pricing Plans
  pricingPlans: PricingPlan[];
  updatePricingPlan: (id: string, partial: Partial<PricingPlan>) => void;
  addPricingPlan: (plan: Omit<PricingPlan, 'id'>) => void;
  deletePricingPlan: (id: string) => void;

  // Services
  services: any[];
  updateService: (id: string, partial: any) => void;
  addService: (service: any) => void;
  deleteService: (id: string) => void;

  // Gallery
  galleryItems: AdminGalleryItem[];
  addGalleryItem: (item: Omit<AdminGalleryItem, 'id'> | AdminGalleryItem) => void;
  updateGalleryItem: (id: string, partial: Partial<AdminGalleryItem>) => void;
  deleteGalleryItem: (id: string) => void;

  // Leads
  leads: AdminLead[];
  addLead: (
    lead: Omit<AdminLead, 'id' | 'createdAt' | 'status' | 'notes'> & {
      status?: LeadStatus;
      notes?: string;
      source?: 'web-form' | 'admin-manual' | 'legacy-migration';
    }
  ) => Promise<AdminLead>;
  updateLeadStatus: (id: string, status: LeadStatus) => Promise<void>;
  updateLeadNotes: (id: string, notes: string) => Promise<void>;
  deleteLead: (id: string) => Promise<void>;
  refreshLeads: () => Promise<void>;

  // Reset
  resetToDefaults: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const checkAdminRoute = () => {
    const cleanPath = window.location.pathname.replace(/\/+$/, '');
    return cleanPath === '/admin' || window.location.hash === '#admin';
  };

  const [isAdminView, setIsAdminViewState] = useState<boolean>(checkAdminRoute);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');
  const [adminUser, setAdminUser] = useState<AdminUserInfo | null>(null);
  const [leadsSyncing, setLeadsSyncing] = useState<boolean>(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);
  const hasMigratedLegacyRef = useRef<boolean>(false);

  if (fatalError) {
    throw fatalError;
  }

  const setIsAdminView = (value: boolean) => {
    setIsAdminViewState(value);
    const cleanPath = window.location.pathname.replace(/\/+$/, '');
    if (value) {
      if (cleanPath !== '/admin') {
        window.history.pushState(null, '', '/admin');
      }
    } else {
      if (cleanPath === '/admin' || window.location.hash === '#admin') {
        window.history.pushState(null, '', '/');
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    }
  };

  // Business settings
  const [businessSettings, setBusinessSettings] = useState<BusinessSettings>(() => {
    const defaultAnnouncement = "💧 Free Estimates for Austin Bathtub Refinishing! Call or Text Akbar: 512-905-5823";
    const saved = localStorage.getItem('crystal_business_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const cleanedAnnouncement =
          typeof parsed.announcementText === 'string' &&
          (parsed.announcementText.includes('Alex') || parsed.announcementText.includes('737-207'))
            ? defaultAnnouncement
            : (parsed.announcementText || defaultAnnouncement);
        const cleanedEmail =
          !parsed.email || parsed.email === '888starsllc@gmail.com'
            ? BUSINESS_INFO.email
            : parsed.email;
        return {
          ...parsed,
          hours:
            !parsed.hours || parsed.hours === 'Monday – Saturday: 8:00 AM – 6:00 PM'
              ? BUSINESS_INFO.hours
              : parsed.hours,
          email: cleanedEmail,
          secondaryContactName: '',
          secondaryPhone: '',
          secondaryPhoneEnabled: false,
          announcementText: cleanedAnnouncement,
        };
      } catch { /* ignore */ }
    }
    return {
      name: BUSINESS_INFO.name,
      tagline: BUSINESS_INFO.tagline,
      headline: BUSINESS_INFO.headline,
      subheadline: BUSINESS_INFO.subheadline,
      primaryContactName: BUSINESS_INFO.primaryContact.name,
      primaryPhone: BUSINESS_INFO.primaryContact.phone,
      primaryPhoneEnabled: true,
      secondaryContactName: '',
      secondaryPhone: '',
      secondaryPhoneEnabled: false,
      email: BUSINESS_INFO.email,
      location: BUSINESS_INFO.location,
      servingArea: BUSINESS_INFO.servingArea,
      hours: BUSINESS_INFO.hours,
      announcementEnabled: false,
      announcementText: defaultAnnouncement,
      owner: BUSINESS_INFO.primaryContact.name,
      phone: BUSINESS_INFO.primaryContact.phone,
      phoneRaw: BUSINESS_INFO.primaryContact.phoneRaw
    };
  });

  // Pricing Plans State
  const [pricingPlans, setPricingPlans] = useState<PricingPlan[]>(() => {
    const currentVersion = 'v4_paired_compact_photos';
    const savedVersion = localStorage.getItem('crystal_pricing_version');
    if (savedVersion === currentVersion) {
      const saved = localStorage.getItem('crystal_pricing_plans');
      if (saved) {
        try { return JSON.parse(saved); } catch { /* ignore */ }
      }
    }
    localStorage.setItem('crystal_pricing_version', currentVersion);
    localStorage.setItem('crystal_pricing_plans', JSON.stringify(PRICING_PLANS));
    return PRICING_PLANS;
  });

  // Services State
  const [services, setServices] = useState<any[]>(() => {
    const saved = localStorage.getItem('crystal_services');
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return REFINISHING_SERVICES.map(s => ({
      ...s,
      typicalTime: '3–5 hours',
      shortDesc: s.description
    }));
  });

  // Gallery State
  const [galleryItems, setGalleryItems] = useState<AdminGalleryItem[]>(() => {
    const galleryVersion = 'v4_own_photos_only';
    const savedVersion = localStorage.getItem('crystal_gallery_version');
    const saved = localStorage.getItem('crystal_gallery');

    if (savedVersion === galleryVersion && saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch { /* ignore */ }
    }

    let customUploads: AdminGalleryItem[] = [];
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const defaultIds = new Set(BEFORE_AFTER_GALLERY.map(item => item.id));
          const deprecatedIds = new Set([
            'ba-bathtub-1', 'ba-shower-1',
            'ba-real-yellowed-tub', 'ba-real-scratched-tub', 'ba-real-stained-tub', 'ba-real-shower-pan', 'ba-real-finished-bathtub', 'ba-sink-1', 'ba-counter-1',
            'ba-bathtub-no-marks', 'ba-bathtub-subway-tile', 'ba-color-change-almond',
          ]);
          customUploads = parsed.filter(
            (item: AdminGalleryItem) => item && item.id && !defaultIds.has(item.id) && !deprecatedIds.has(item.id)
          );
        }
      } catch { /* ignore */ }
    }

    const merged = [...customUploads, ...BEFORE_AFTER_GALLERY];
    try {
      localStorage.setItem('crystal_gallery_version', galleryVersion);
      localStorage.setItem('crystal_gallery', JSON.stringify(merged));
    } catch { /* ignore storage quota */ }
    return merged;
  });

  // Leads State (initially preserves existing browser localStorage records without overwriting)
  const [leads, setLeads] = useState<AdminLead[]>(() => {
    const saved = localStorage.getItem('crystal_leads');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch { /* ignore */ }
    }
    return INITIAL_LEADS;
  });

  const persistLeadsLocally = (nextLeads: AdminLead[]) => {
    try {
      localStorage.setItem('crystal_leads', JSON.stringify(nextLeads));
    } catch {
      // Ignore quota errors if localStorage is full
    }
  };

  const mergeLeads = useCallback((cloudLeads: AdminLead[], localLeads: AdminLead[]): AdminLead[] => {
    const map = new Map<string, AdminLead>();
    for (const item of cloudLeads) {
      if (item && item.id) {
        map.set(sanitizeLeadId(item.id), item);
      }
    }
    for (const item of localLeads) {
      if (item && item.id) {
        const safeId = sanitizeLeadId(item.id);
        if (!map.has(safeId)) {
          map.set(safeId, { ...item, id: safeId });
        }
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, []);

  const verifyAuthorizedAdmin = useCallback(async (user: User): Promise<boolean> => {
    if (!user.emailVerified) {
      return false;
    }
    if (user.email?.toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
      return true;
    }
    try {
      const adminDoc = await getDoc(doc(db, 'admins', user.uid));
      return adminDoc.exists();
    } catch {
      return false;
    }
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    localStorage.removeItem('crystal_admin_auth');
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setIsAuthenticated(false);
        setAdminUser(null);
        setAuthReady(true);
        hasMigratedLegacyRef.current = false;
        return;
      }

      const authorized = await verifyAuthorizedAdmin(user);
      if (authorized) {
        setAdminUser({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL
        });
        setIsAuthenticated(true);
        setAuthError('');
      } else {
        setIsAuthenticated(false);
        setAdminUser(null);
        setAuthError(
          `Access denied for ${user.email || 'this account'}. Please sign in with ${AUTHORIZED_ADMIN_EMAIL}.`
        );
        await signOut(auth).catch(() => undefined);
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, [verifyAuthorizedAdmin]);

  // Non-destructive migration of existing localStorage / local dev server leads into Firestore once when admin connects
  const migrateUnstoredLegacyLeads = useCallback(async (existingCloudIds: Set<string>) => {
    if (hasMigratedLegacyRef.current) return;
    hasMigratedLegacyRef.current = true;

    const candidates: AdminLead[] = [];
    const saved = localStorage.getItem('crystal_leads');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (item && typeof item === 'object' && item.id) {
              candidates.push(item as AdminLead);
            }
          }
        }
      } catch { /* ignore */ }
    }

    try {
      const res = await fetch('/api/leads');
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        if (Array.isArray(data.leads)) {
          for (const item of data.leads) {
            if (item && typeof item === 'object' && item.id) {
              candidates.push(item as AdminLead);
            }
          }
        }
      }
    } catch {
      /* Static host fallback */
    }

    const seen = new Set<string>();
    for (const candidate of candidates) {
      const safeId = sanitizeLeadId(candidate.id);
      if (seen.has(safeId) || existingCloudIds.has(safeId)) {
        continue;
      }
      seen.add(safeId);

      const payload = buildFirestoreLeadPayload(
        { ...candidate, id: safeId },
        'legacy-migration',
        true
      );
      try {
        await setDoc(doc(db, 'leads', safeId), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `leads/${safeId}`);
      }
    }
  }, []);

  // Real-time Firestore listener (ONLY active when authReady && isAuthenticated)
  useEffect(() => {
    if (!authReady || !isAuthenticated) {
      return;
    }

    setLeadsSyncing(true);
    const leadsQuery = query(collection(db, 'leads'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      leadsQuery,
      (snapshot) => {
        const cloudLeads: AdminLead[] = [];
        const cloudIds = new Set<string>();

        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as Record<string, unknown>;
          const mapped = mapDocToAdminLead(docSnap.id, data);
          cloudLeads.push(mapped);
          cloudIds.add(sanitizeLeadId(mapped.id));
        });

        setLeads((prev) => {
          const merged = mergeLeads(cloudLeads, prev);
          persistLeadsLocally(merged);
          return merged;
        });
        setLeadsSyncing(false);

        void migrateUnstoredLegacyLeads(cloudIds).catch((err) => {
          setFatalError(err instanceof Error ? err : new Error(String(err)));
        });
      },
      (error) => {
        setLeadsSyncing(false);
        try {
          handleFirestoreError(error, OperationType.LIST, 'leads');
        } catch (wrappedError) {
          setFatalError(wrappedError instanceof Error ? wrappedError : new Error(String(wrappedError)));
        }
      }
    );

    return () => unsubscribe();
  }, [authReady, isAuthenticated, mergeLeads, migrateUnstoredLegacyLeads]);

  const refreshLeads = async () => {
    if (!isAuthenticated) {
      return;
    }
    setLeadsSyncing(true);
    try {
      const leadsQuery = query(collection(db, 'leads'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(leadsQuery);
      const cloudLeads: AdminLead[] = [];
      snapshot.forEach((docSnap) => {
        cloudLeads.push(mapDocToAdminLead(docSnap.id, docSnap.data() as Record<string, unknown>));
      });
      setLeads((prev) => {
        const merged = mergeLeads(cloudLeads, prev);
        persistLeadsLocally(merged);
        return merged;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'leads');
    } finally {
      setLeadsSyncing(false);
    }
  };

  // Service mutators
  const updateService = (id: string, partial: any) => {
    setServices(prev => prev.map(s => s.id === id ? { ...s, ...partial } : s));
  };
  const addService = (srv: any) => {
    const newSrv = { ...srv, id: `service-${Date.now()}` };
    setServices(prev => [...prev, newSrv]);
  };
  const deleteService = (id: string) => {
    setServices(prev => prev.filter(s => s.id !== id));
  };

  // Gallery mutators
  const persistGallery = (nextItems: AdminGalleryItem[]) => {
    localStorage.setItem('crystal_gallery', JSON.stringify(nextItems));
  };

  const addGalleryItem = (item: Omit<AdminGalleryItem, 'id'> | AdminGalleryItem) => {
    const newItem: AdminGalleryItem = {
      ...item,
      id: 'id' in item && item.id ? item.id : `gallery-${Date.now()}`,
    };
    const next = [newItem, ...galleryItems];
    persistGallery(next);
    setGalleryItems(next);
  };

  const updateGalleryItem = (id: string, partial: Partial<AdminGalleryItem>) => {
    const next = galleryItems.map(g => g.id === id ? { ...g, ...partial } : g);
    persistGallery(next);
    setGalleryItems(next);
  };

  const deleteGalleryItem = (id: string) => {
    const next = galleryItems.filter(g => g.id !== id);
    try {
      persistGallery(next);
    } catch { /* ignore */ }
    setGalleryItems(next);
  };

  // Pricing Plans mutators
  const updatePricingPlan = (id: string, partial: Partial<PricingPlan>) => {
    setPricingPlans(prev => prev.map(p => p.id === id ? { ...p, ...partial } : p));
  };
  const addPricingPlan = (planData: Omit<PricingPlan, 'id'>) => {
    const newPlan: PricingPlan = {
      ...planData,
      id: `pricing-${Date.now()}`
    };
    setPricingPlans(prev => [...prev, newPlan]);
  };
  const deletePricingPlan = (id: string) => {
    setPricingPlans(prev => prev.filter(p => p.id !== id));
  };

  // Sync settings/pricing/leads locally
  useEffect(() => {
    localStorage.setItem('crystal_business_settings', JSON.stringify(businessSettings));
  }, [businessSettings]);

  useEffect(() => {
    localStorage.setItem('crystal_pricing_plans', JSON.stringify(pricingPlans));
  }, [pricingPlans]);

  useEffect(() => {
    persistLeadsLocally(leads);
  }, [leads]);

  useEffect(() => {
    const syncRoute = () => {
      setIsAdminViewState(checkAdminRoute());
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const loginWithGoogle = async (): Promise<boolean> => {
    setIsAuthenticating(true);
    setAuthError('');
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const authorized = await verifyAuthorizedAdmin(credential.user);
      if (!authorized) {
        setAuthError(
          `Access denied for ${credential.user.email || 'this account'}. Only authorized administrator (${AUTHORIZED_ADMIN_EMAIL}) can access inquiries.`
        );
        await signOut(auth).catch(() => undefined);
        return false;
      }
      setIsAuthenticated(true);
      return true;
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code || '';
      if (code === 'auth/unauthorized-domain') {
        setAuthError(
          `Domain "${window.location.hostname}" is not yet in Firebase Authentication → Authorized Domains. Add it in Firebase Console to sign in here.`
        );
      } else if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in popup was closed before completing.');
      } else {
        setAuthError('Google sign-in failed. Please try again.');
      }
      return false;
    } finally {
      setIsAuthenticating(false);
    }
  };

  const logout = async () => {
    await signOut(auth).catch(() => undefined);
    setIsAuthenticated(false);
    setAdminUser(null);
    localStorage.removeItem('crystal_admin_auth');
  };

  const updateBusinessSettings = (partial: Partial<BusinessSettings>) => {
    setBusinessSettings(prev => ({ ...prev, ...partial }));
  };

  const notifyLeadsChanged = () => {
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel('crystal_refinishing_leads');
      channel.postMessage({ type: 'LEADS_UPDATED' });
      channel.close();
    }
  };

  const addLead = async (
    leadData: Omit<AdminLead, 'id' | 'createdAt' | 'status' | 'notes'> & {
      status?: LeadStatus;
      notes?: string;
      source?: 'web-form' | 'admin-manual' | 'legacy-migration';
    }
  ): Promise<AdminLead> => {
    const newId = sanitizeLeadId(`lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
    const effectiveSource = leadData.source || (isAuthenticated && isAdminView ? 'admin-manual' : 'web-form');

    const newLead: AdminLead = {
      ...leadData,
      id: newId,
      status: effectiveSource === 'web-form' ? 'New' : normalizeStatus(leadData.status),
      notes: leadData.notes || '',
      source: effectiveSource,
      createdAt: new Date().toISOString()
    };

    setLeads((prev) => {
      const next = [newLead, ...prev];
      persistLeadsLocally(next);
      return next;
    });
    notifyLeadsChanged();

    // Persist directly to Firebase Firestore central database
    const firestorePayload = buildFirestoreLeadPayload(newLead, effectiveSource, false);
    try {
      await setDoc(doc(db, 'leads', newId), firestorePayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `leads/${newId}`);
    }

    // Best-effort local dev server backup when running Express preview
    void fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newLead),
      keepalive: true
    }).catch(() => undefined);

    return newLead;
  };

  const updateLeadStatus = async (id: string, status: LeadStatus) => {
    const safeId = sanitizeLeadId(id);
    setLeads((prev) => {
      const next = prev.map(l => sanitizeLeadId(l.id) === safeId ? { ...l, status } : l);
      persistLeadsLocally(next);
      return next;
    });
    notifyLeadsChanged();

    try {
      await updateDoc(doc(db, 'leads', safeId), {
        status: normalizeStatus(status),
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `leads/${safeId}`);
    }

    void fetch(`/api/leads/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    }).catch(() => undefined);
  };

  const updateLeadNotes = async (id: string, notes: string) => {
    const safeId = sanitizeLeadId(id);
    const trimmedNotes = (notes || '').slice(0, 2000);
    setLeads((prev) => {
      const next = prev.map(l => sanitizeLeadId(l.id) === safeId ? { ...l, notes: trimmedNotes } : l);
      persistLeadsLocally(next);
      return next;
    });
    notifyLeadsChanged();

    try {
      await updateDoc(doc(db, 'leads', safeId), {
        notes: trimmedNotes,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `leads/${safeId}`);
    }

    void fetch(`/api/leads/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes: trimmedNotes })
    }).catch(() => undefined);
  };

  const deleteLead = async (id: string) => {
    const safeId = sanitizeLeadId(id);
    setLeads((prev) => {
      const next = prev.filter(l => sanitizeLeadId(l.id) !== safeId && l.id !== id);
      persistLeadsLocally(next);
      return next;
    });
    notifyLeadsChanged();

    try {
      await deleteDoc(doc(db, 'leads', safeId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `leads/${safeId}`);
    }

    void fetch(`/api/leads/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    }).catch(() => undefined);
  };

  // Never overwrite or delete customer inquiries during settings reset
  const resetToDefaults = () => {
    localStorage.removeItem('crystal_business_settings');
    localStorage.removeItem('crystal_pricing_plans');
    localStorage.removeItem('crystal_pricing_version');
    localStorage.removeItem('crystal_services');
    localStorage.removeItem('crystal_gallery');
    localStorage.removeItem('crystal_gallery_version');
    setBusinessSettings({
      name: BUSINESS_INFO.name,
      tagline: BUSINESS_INFO.tagline,
      headline: BUSINESS_INFO.headline,
      subheadline: BUSINESS_INFO.subheadline,
      primaryContactName: BUSINESS_INFO.primaryContact.name,
      primaryPhone: BUSINESS_INFO.primaryContact.phone,
      primaryPhoneEnabled: true,
      secondaryContactName: '',
      secondaryPhone: '',
      secondaryPhoneEnabled: false,
      email: BUSINESS_INFO.email,
      location: BUSINESS_INFO.location,
      servingArea: BUSINESS_INFO.servingArea,
      hours: BUSINESS_INFO.hours,
      announcementEnabled: false,
      announcementText: "💧 Free Estimates for Austin Bathtub Refinishing! Call or Text Akbar: 512-905-5823"
    });
    setPricingPlans(PRICING_PLANS);
    setGalleryItems(BEFORE_AFTER_GALLERY);
  };

  return (
    <AdminContext.Provider
      value={{
        isAdminView,
        setIsAdminView,
        authReady,
        isAuthenticated,
        isAuthenticating,
        authError,
        adminUser,
        loginWithGoogle,
        logout,
        leadsSyncing,
        businessSettings,
        updateBusinessSettings,
        pricingPlans,
        updatePricingPlan,
        addPricingPlan,
        deletePricingPlan,
        services,
        updateService,
        addService,
        deleteService,
        galleryItems,
        addGalleryItem,
        updateGalleryItem,
        deleteGalleryItem,
        leads,
        addLead,
        updateLeadStatus,
        updateLeadNotes,
        deleteLead,
        refreshLeads,
        resetToDefaults
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
