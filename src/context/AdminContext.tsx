import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import type { User } from 'firebase/auth';
import {
  BUSINESS_INFO,
  REFINISHING_SERVICES,
  BEFORE_AFTER_GALLERY,
  PRICING_PLANS,
  BeforeAfterProject,
  PricingPlan
} from '../data/content';
import { AUTHORIZED_ADMIN_EMAIL, OperationType } from '../adminConfig';

// Firebase is loaded on demand so it is not in the main bundle and never delays the first paint.
// Firestore loads right after the page shows; Auth loads only for the admin portal.
const loadFirestore = () => import('../firebase');
const loadAuth = () => import('../firebaseAuth');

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

function defaultBusinessSettings(): BusinessSettings {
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
    announcementText: "💧 Free Estimates for Austin Bathtub Refinishing! Call or Text Akbar: 512-905-5823",
    owner: BUSINESS_INFO.primaryContact.name,
    phone: BUSINESS_INFO.primaryContact.phone,
    phoneRaw: BUSINESS_INFO.primaryContact.phoneRaw,
  };
}

/** Firestore rejects `undefined` values; a JSON round trip drops them. */
function stripUndefined<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * Single-photo gallery items repeat the same (possibly large) image in three fields.
 * Store it once to stay well under Firestore's 1 MB document limit.
 */
function galleryItemToStored(item: AdminGalleryItem): Record<string, unknown> {
  const stored: Record<string, unknown> = stripUndefined({ ...item });
  delete stored.order;
  if (item.compositeImage && item.beforeImage === item.compositeImage) delete stored.beforeImage;
  if (item.compositeImage && item.afterImage === item.compositeImage) delete stored.afterImage;
  return stored;
}

function galleryItemFromStored(data: Record<string, unknown>): AdminGalleryItem {
  const item = { ...data } as unknown as AdminGalleryItem & { order?: number; updatedAt?: unknown };
  delete item.order;
  delete item.updatedAt;
  if (item.compositeImage) {
    item.beforeImage = item.beforeImage || item.compositeImage;
    item.afterImage = item.afterImage || item.compositeImage;
  }
  return item;
}

const VALID_STATUSES: ReadonlySet<LeadStatus> = new Set([
  'New',
  'Contacted',
  'Quote Sent',
  'Scheduled',
  'Completed',
  'Archived'
]);

// Demo inquiries that early AI Studio builds stored in visitors' browsers. Never migrate them.
const DEMO_LEAD_IDS: ReadonlySet<string> = new Set(['lead-pm-1', 'lead-res-1', 'lead-res-2']);

const INITIAL_LEADS: AdminLead[] = [];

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
  preserveOriginalDate: boolean,
  createdAt: unknown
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
    createdAt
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

  /** Set when an admin edit could not be saved to Firestore. */
  contentSaveError: string;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const checkAdminRoute = () => {
    if (typeof window === 'undefined') return false; // build-time prerender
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

  // Site content (business settings, pricing, gallery).
  // Defaults come from src/data/content.ts; saved admin edits are loaded from Firestore
  // (siteContent/settings, siteContent/pricing, gallery/*) so every visitor sees them.
  const [businessSettings, setBusinessSettings] = useState<BusinessSettings>(defaultBusinessSettings);
  const [pricingPlans, setPricingPlans] = useState<PricingPlan[]>(PRICING_PLANS);
  const [services, setServices] = useState<any[]>(() =>
    REFINISHING_SERVICES.map(s => ({ ...s, typicalTime: '3–5 hours', shortDesc: s.description }))
  );
  const [galleryItems, setGalleryItems] = useState<AdminGalleryItem[]>(BEFORE_AFTER_GALLERY);
  const gallerySeededRef = useRef<boolean>(false);
  const [contentSaveError, setContentSaveError] = useState<string>('');

  useEffect(() => {
    // Old builds cached site content in the browser; it is no longer used.
    ['crystal_business_settings', 'crystal_pricing_plans', 'crystal_pricing_version', 'crystal_services',
      'crystal_gallery', 'crystal_gallery_version'].forEach(key => localStorage.removeItem(key));

    let cancelled = false;
    (async () => {
      try {
        const { db, doc, getDoc, getDocs, collection, query, orderBy } = await loadFirestore();
        if (cancelled) return;
        const [settingsSnap, pricingSnap, galleryMetaSnap] = await Promise.all([
          getDoc(doc(db, 'siteContent', 'settings')),
          getDoc(doc(db, 'siteContent', 'pricing')),
          getDoc(doc(db, 'siteContent', 'gallery')),
        ]);
        if (cancelled) return;
        if (settingsSnap.exists()) {
          const saved = settingsSnap.data().settings as Partial<BusinessSettings> | undefined;
          if (saved) setBusinessSettings({ ...defaultBusinessSettings(), ...saved });
        }
        if (pricingSnap.exists()) {
          const plans = pricingSnap.data().plans;
          if (Array.isArray(plans)) setPricingPlans(plans as PricingPlan[]);
        }
        if (galleryMetaSnap.exists()) {
          const itemsSnap = await getDocs(query(collection(db, 'gallery'), orderBy('order', 'asc')));
          if (cancelled) return;
          gallerySeededRef.current = true;
          setGalleryItems(itemsSnap.docs.map(d => galleryItemFromStored(d.data())));
        }
      } catch (error) {
        // Visitors still get the built-in defaults if Firestore is unreachable.
        console.error('Could not load saved site content:', error);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const reportSaveError = (what: string, error: unknown) => {
    console.error(`Failed to save ${what}:`, error);
    setContentSaveError(
      `Could not save ${what} to the server. The change is visible only in this browser until it is saved. ` +
      'Check that you are signed in as the administrator, then try again.'
    );
  };

  const saveSettingsRemote = (next: BusinessSettings) => {
    setContentSaveError('');
    loadFirestore()
      .then(({ db, doc, setDoc, serverTimestamp }) =>
        setDoc(doc(db, 'siteContent', 'settings'), { settings: stripUndefined(next), updatedAt: serverTimestamp() }))
      .catch(error => reportSaveError('business settings', error));
  };

  const savePricingRemote = (next: PricingPlan[]) => {
    setContentSaveError('');
    loadFirestore()
      .then(({ db, doc, setDoc, serverTimestamp }) =>
        setDoc(doc(db, 'siteContent', 'pricing'), { plans: stripUndefined(next), updatedAt: serverTimestamp() }))
      .catch(error => reportSaveError('pricing', error));
  };

  /** Writes the whole gallery (used the first time it is saved and on reset). */
  const saveWholeGalleryRemote = async (items: AdminGalleryItem[], removedIds: string[] = []) => {
    const { db, doc, writeBatch, serverTimestamp } = await loadFirestore();
    const batch = writeBatch(db);
    removedIds.forEach(id => batch.delete(doc(db, 'gallery', id)));
    items.forEach((item, index) =>
      batch.set(doc(db, 'gallery', item.id), { ...galleryItemToStored(item), order: index, updatedAt: serverTimestamp() })
    );
    batch.set(doc(db, 'siteContent', 'gallery'), { seeded: true, updatedAt: serverTimestamp() });
    await batch.commit();
    gallerySeededRef.current = true;
  };

  // Leads State (initially preserves existing browser localStorage records without overwriting)
  const [leads, setLeads] = useState<AdminLead[]>(() => {
    if (typeof window === 'undefined') return INITIAL_LEADS; // build-time prerender
    const saved = localStorage.getItem('crystal_leads');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.filter((l: AdminLead) => l && !DEMO_LEAD_IDS.has(l.id));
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
      const { db, doc, getDoc } = await loadFirestore();
      const adminDoc = await getDoc(doc(db, 'admins', user.uid));
      return adminDoc.exists();
    } catch {
      return false;
    }
  }, []);

  // Listen to Firebase Auth state. Starts only once the admin portal is opened,
  // so regular visitors never download Firebase Auth.
  useEffect(() => {
    if (!isAdminView) return;
    localStorage.removeItem('crystal_admin_auth');
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    void loadAuth().then(({ auth, onAuthStateChanged, signOut }) => {
      if (cancelled) return;
      unsubscribe = onAuthStateChanged(auth, async (user) => {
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
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [isAdminView, verifyAuthorizedAdmin]);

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
            if (item && typeof item === 'object' && item.id && !DEMO_LEAD_IDS.has(item.id)) {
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
            if (item && typeof item === 'object' && item.id && !DEMO_LEAD_IDS.has(item.id)) {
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

      const fs = await loadFirestore();
      const payload = buildFirestoreLeadPayload(
        { ...candidate, id: safeId },
        'legacy-migration',
        true,
        fs.serverTimestamp()
      );
      try {
        await fs.setDoc(fs.doc(fs.db, 'leads', safeId), payload);
      } catch (error) {
        fs.handleFirestoreError(error, OperationType.CREATE, `leads/${safeId}`);
      }
    }
  }, []);

  // Real-time Firestore listener (ONLY active when authReady && isAuthenticated)
  useEffect(() => {
    if (!authReady || !isAuthenticated) {
      return;
    }

    setLeadsSyncing(true);
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    void loadFirestore().then(({ db, collection, query, orderBy, onSnapshot, handleFirestoreError }) => {
    if (cancelled) return;
    const leadsQuery = query(collection(db, 'leads'), orderBy('createdAt', 'desc'));

    unsubscribe = onSnapshot(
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
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [authReady, isAuthenticated, mergeLeads, migrateUnstoredLegacyLeads]);

  const refreshLeads = async () => {
    if (!isAuthenticated) {
      return;
    }
    setLeadsSyncing(true);
    const { db, collection, query, orderBy, getDocs, handleFirestoreError } = await loadFirestore();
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

  // Service mutators (services are only shown inside the admin portal)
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
  const addGalleryItem = (item: Omit<AdminGalleryItem, 'id'> | AdminGalleryItem) => {
    const newItem: AdminGalleryItem = {
      ...item,
      id: 'id' in item && item.id ? item.id : `gallery-${Date.now()}`,
    };
    const next = [newItem, ...galleryItems];
    setGalleryItems(next);
    setContentSaveError('');
    saveWholeGalleryRemote(next).catch(error => reportSaveError('the gallery', error));
  };

  const updateGalleryItem = (id: string, partial: Partial<AdminGalleryItem>) => {
    const next = galleryItems.map(g => g.id === id ? { ...g, ...partial } : g);
    setGalleryItems(next);
    setContentSaveError('');
    const updated = next.find(g => g.id === id);
    if (gallerySeededRef.current && updated) {
      loadFirestore().then(({ db, doc, setDoc, serverTimestamp }) => setDoc(doc(db, 'gallery', id), {
        ...galleryItemToStored(updated),
        order: next.indexOf(updated),
        updatedAt: serverTimestamp(),
      })).catch(error => reportSaveError('the gallery', error));
    } else {
      saveWholeGalleryRemote(next).catch(error => reportSaveError('the gallery', error));
    }
  };

  const deleteGalleryItem = (id: string) => {
    const next = galleryItems.filter(g => g.id !== id);
    setGalleryItems(next);
    setContentSaveError('');
    const save = gallerySeededRef.current
      ? loadFirestore().then(({ db, doc, deleteDoc }) => deleteDoc(doc(db, 'gallery', id)))
      : saveWholeGalleryRemote(next);
    save.catch(error => reportSaveError('the gallery', error));
  };

  // Pricing Plans mutators
  const updatePricingPlan = (id: string, partial: Partial<PricingPlan>) => {
    const next = pricingPlans.map(p => p.id === id ? { ...p, ...partial } : p);
    setPricingPlans(next);
    savePricingRemote(next);
  };
  const addPricingPlan = (planData: Omit<PricingPlan, 'id'>) => {
    const next = [...pricingPlans, { ...planData, id: `pricing-${Date.now()}` }];
    setPricingPlans(next);
    savePricingRemote(next);
  };
  const deletePricingPlan = (id: string) => {
    const next = pricingPlans.filter(p => p.id !== id);
    setPricingPlans(next);
    savePricingRemote(next);
  };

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
    const { auth, googleProvider, signInWithPopup, signOut } = await loadAuth();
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
    await loadAuth().then(({ auth, signOut }) => signOut(auth)).catch(() => undefined);
    setIsAuthenticated(false);
    setAdminUser(null);
    localStorage.removeItem('crystal_admin_auth');
  };

  const updateBusinessSettings = (partial: Partial<BusinessSettings>) => {
    const next = { ...businessSettings, ...partial };
    setBusinessSettings(next);
    saveSettingsRemote(next);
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
    const fs = await loadFirestore();
    const firestorePayload = buildFirestoreLeadPayload(newLead, effectiveSource, false, fs.serverTimestamp());
    try {
      await fs.setDoc(fs.doc(fs.db, 'leads', newId), firestorePayload);
    } catch (error) {
      fs.handleFirestoreError(error, OperationType.CREATE, `leads/${newId}`);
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

    const fs = await loadFirestore();
    try {
      await fs.updateDoc(fs.doc(fs.db, 'leads', safeId), {
        status: normalizeStatus(status),
        updatedAt: fs.serverTimestamp()
      });
    } catch (error) {
      fs.handleFirestoreError(error, OperationType.UPDATE, `leads/${safeId}`);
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

    const fs = await loadFirestore();
    try {
      await fs.updateDoc(fs.doc(fs.db, 'leads', safeId), {
        notes: trimmedNotes,
        updatedAt: fs.serverTimestamp()
      });
    } catch (error) {
      fs.handleFirestoreError(error, OperationType.UPDATE, `leads/${safeId}`);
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

    const fs = await loadFirestore();
    try {
      await fs.deleteDoc(fs.doc(fs.db, 'leads', safeId));
    } catch (error) {
      fs.handleFirestoreError(error, OperationType.DELETE, `leads/${safeId}`);
    }

    void fetch(`/api/leads/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    }).catch(() => undefined);
  };

  // Restores settings, pricing and gallery to the built-in defaults for every visitor.
  // Never overwrites or deletes customer inquiries.
  const resetToDefaults = () => {
    const defaults = defaultBusinessSettings();
    const removedIds = galleryItems.map(g => g.id).filter(id => !BEFORE_AFTER_GALLERY.some(d => d.id === id));
    setBusinessSettings(defaults);
    setPricingPlans(PRICING_PLANS);
    setGalleryItems(BEFORE_AFTER_GALLERY);
    saveSettingsRemote(defaults);
    savePricingRemote(PRICING_PLANS);
    saveWholeGalleryRemote(BEFORE_AFTER_GALLERY, removedIds).catch(error => reportSaveError('the gallery', error));
  };

  return (
    <AdminContext.Provider
      value={{
        contentSaveError,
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
