import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  BUSINESS_INFO, 
  REFINISHING_SERVICES, 
  BEFORE_AFTER_GALLERY,
  PRICING_PLANS,
  RefinishingService, 
  BeforeAfterProject,
  PricingPlan
} from '../data/content';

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
  status: 'New' | 'Contacted' | 'Quote Sent' | 'Scheduled' | 'Completed' | 'Archived';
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
  // Aliases for compatibility
  owner?: string;
  fullName?: string;
  phone?: string;
  phoneRaw?: string;
}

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

interface AdminContextType {
  isAdminView: boolean;
  setIsAdminView: (v: boolean) => void;
  isAuthenticated: boolean;
  login: (pin: string) => boolean;
  logout: () => void;
  adminPin: string;
  setAdminPin: (pin: string) => void;
  
  // Business settings
  businessSettings: BusinessSettings;
  updateBusinessSettings: (settings: Partial<BusinessSettings>) => void;
  
  // Pricing Plans (All 6 core services and custom plans)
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
  addLead: (lead: Omit<AdminLead, 'id' | 'createdAt' | 'status' | 'notes'> & { status?: AdminLead['status']; notes?: string }) => Promise<AdminLead>;
  updateLeadStatus: (id: string, status: AdminLead['status']) => void;
  updateLeadNotes: (id: string, notes: string) => void;
  deleteLead: (id: string) => void;
  refreshLeads: () => Promise<void>;
  
  // Reset
  resetToDefaults: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation mode: active on /admin route (or legacy #admin hash)
  const checkAdminRoute = () => {
    const cleanPath = window.location.pathname.replace(/\/+$/, '');
    return cleanPath === '/admin' || window.location.hash === '#admin';
  };

  const [isAdminView, setIsAdminViewState] = useState<boolean>(checkAdminRoute);

  const setIsAdminView = (value: boolean) => {
    setIsAdminViewState(value);
    const cleanPath = window.location.pathname.replace(/\/+$/, '');
    if (value) {
      if (cleanPath !== '/admin') {
        window.history.pushState(null, '', '/admin');
      }
    } else {
      setIsAuthenticated(false);
      if (cleanPath === '/admin' || window.location.hash === '#admin') {
        window.history.pushState(null, '', '/');
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    }
  };

  // Auth State: always requires password when entering /admin (never persisted across visits)
  const [adminPin, setAdminPinState] = useState<string>(() => {
    return localStorage.getItem('crystal_admin_pin') || '5823';
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    localStorage.removeItem('crystal_admin_auth');
    return false;
  });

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
          email: cleanedEmail,
          secondaryContactName: '',
          secondaryPhone: '',
          secondaryPhoneEnabled: false,
          announcementText: cleanedAnnouncement,
        };
      } catch (e) { /* ignore */ }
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

  // Pricing Plans State (All pricing cards on website)
  const [pricingPlans, setPricingPlans] = useState<PricingPlan[]>(() => {
    const currentVersion = 'v4_paired_compact_photos';
    const savedVersion = localStorage.getItem('crystal_pricing_version');
    if (savedVersion === currentVersion) {
      const saved = localStorage.getItem('crystal_pricing_plans');
      if (saved) {
        try { return JSON.parse(saved); } catch (e) { /* ignore */ }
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
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return REFINISHING_SERVICES.map(s => ({
      ...s,
      startingPrice: s.category === 'bathtub' ? '$510' : s.category === 'shower' ? '$395' : s.category === 'sink' ? '$295' : '$260',
      typicalTime: '3–5 hours',
      shortDesc: s.description
    }));
  });

  // Gallery State (with versioned merge so new real-work photos appear cleanly while preserving custom admin uploads)
  const [galleryItems, setGalleryItems] = useState<AdminGalleryItem[]>(() => {
    const galleryVersion = 'v2_15_real_work_photos';
    const savedVersion = localStorage.getItem('crystal_gallery_version');
    const saved = localStorage.getItem('crystal_gallery');

    if (savedVersion === galleryVersion && saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) { /* ignore */ }
    }

    let customUploads: AdminGalleryItem[] = [];
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const defaultIds = new Set(BEFORE_AFTER_GALLERY.map(item => item.id));
          const deprecatedIds = new Set(['ba-bathtub-1', 'ba-shower-1']);
          customUploads = parsed.filter(
            (item: AdminGalleryItem) => item && item.id && !defaultIds.has(item.id) && !deprecatedIds.has(item.id)
          );
        }
      } catch (e) { /* ignore */ }
    }

    const merged = [...customUploads, ...BEFORE_AFTER_GALLERY];
    try {
      localStorage.setItem('crystal_gallery_version', galleryVersion);
      localStorage.setItem('crystal_gallery', JSON.stringify(merged));
    } catch { /* ignore storage quota */ }
    return merged;
  });

  // Leads
  const [leads, setLeads] = useState<AdminLead[]>(() => {
    const saved = localStorage.getItem('crystal_leads');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { /* ignore */ }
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

  const mergeLeads = (serverLeads: AdminLead[], localLeads: AdminLead[]): AdminLead[] => {
    const map = new Map<string, AdminLead>();
    for (const item of serverLeads) {
      if (item && item.id) map.set(item.id, item);
    }
    for (const item of localLeads) {
      if (item && item.id && !map.has(item.id)) {
        map.set(item.id, item);
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  };

  const refreshLeads = async () => {
    try {
      const response = await fetch('/api/leads');
      if (!response.ok) return;
      const data = await response.json();
      if (Array.isArray(data.leads)) {
        setLeads(prev => {
          const merged = mergeLeads(data.leads, prev);
          persistLeadsLocally(merged);
          return merged;
        });
      }
    } catch {
      // Offline / static host fallback uses localStorage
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

  // Gallery mutators (persist synchronously to surface storage quota errors immediately)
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

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('crystal_business_settings', JSON.stringify(businessSettings));
  }, [businessSettings]);

  useEffect(() => {
    localStorage.setItem('crystal_pricing_plans', JSON.stringify(pricingPlans));
  }, [pricingPlans]);

  useEffect(() => {
    persistLeadsLocally(leads);
  }, [leads]);

  // Load leads from server and sync across browser tabs
  useEffect(() => {
    refreshLeads();

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'crystal_leads' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setLeads(parsed);
        } catch { /* ignore */ }
      }
    };

    const channel =
      typeof BroadcastChannel !== 'undefined'
        ? new BroadcastChannel('crystal_refinishing_leads')
        : null;

    if (channel) {
      channel.onmessage = (event) => {
        if (event.data?.type === 'LEADS_UPDATED') {
          const saved = localStorage.getItem('crystal_leads');
          if (saved) {
            try {
              const parsed = JSON.parse(saved);
              if (Array.isArray(parsed)) setLeads(parsed);
            } catch { /* ignore */ }
          }
          refreshLeads();
        }
      };
    }

    const handleFocus = () => {
      refreshLeads();
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', handleFocus);
      channel?.close();
    };
  }, []);

  useEffect(() => {
    if (isAdminView) {
      refreshLeads();
    }
  }, [isAdminView, isAuthenticated]);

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

  const login = (password: string) => {
    const entered = password.trim();
    const hasCustomPassword = Boolean(localStorage.getItem('crystal_admin_pin'));
    const isValid = hasCustomPassword
      ? entered === adminPin.trim()
      : entered === adminPin.trim() || entered === 'admin123';

    if (entered.length > 0 && isValid) {
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('crystal_admin_auth');
  };

  const setAdminPin = (newPin: string) => {
    setAdminPinState(newPin);
    localStorage.setItem('crystal_admin_pin', newPin);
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
    leadData: Omit<AdminLead, 'id' | 'createdAt' | 'status' | 'notes'> & { status?: AdminLead['status']; notes?: string }
  ): Promise<AdminLead> => {
    const newLead: AdminLead = {
      ...leadData,
      id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      status: leadData.status || 'New',
      notes: leadData.notes || '',
      createdAt: new Date().toISOString()
    };

    setLeads(prev => {
      const next = [newLead, ...prev];
      persistLeadsLocally(next);
      return next;
    });
    notifyLeadsChanged();

    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 3500);
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLead),
        keepalive: true,
        signal: controller.signal
      });
      window.clearTimeout(timeoutId);
      if (response.ok) {
        const data = await response.json();
        if (data?.lead?.id) {
          return data.lead as AdminLead;
        }
      }
    } catch {
      /* Offline or static host fallback uses localStorage */
    }

    return newLead;
  };

  const updateLeadStatus = (id: string, status: AdminLead['status']) => {
    setLeads(prev => {
      const next = prev.map(l => l.id === id ? { ...l, status } : l);
      persistLeadsLocally(next);
      return next;
    });
    notifyLeadsChanged();

    void fetch(`/api/leads/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    }).catch(() => { /* ignore */ });
  };

  const updateLeadNotes = (id: string, notes: string) => {
    setLeads(prev => {
      const next = prev.map(l => l.id === id ? { ...l, notes } : l);
      persistLeadsLocally(next);
      return next;
    });
    notifyLeadsChanged();

    void fetch(`/api/leads/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes })
    }).catch(() => { /* ignore */ });
  };

  const deleteLead = (id: string) => {
    setLeads(prev => {
      const next = prev.filter(l => l.id !== id);
      persistLeadsLocally(next);
      return next;
    });
    notifyLeadsChanged();

    void fetch(`/api/leads/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    }).catch(() => { /* ignore */ });
  };

  const resetToDefaults = () => {
    localStorage.removeItem('crystal_business_settings');
    localStorage.removeItem('crystal_pricing_plans');
    localStorage.removeItem('crystal_pricing_version');
    localStorage.removeItem('crystal_services');
    localStorage.removeItem('crystal_gallery');
    localStorage.removeItem('crystal_gallery_version');
    localStorage.removeItem('crystal_leads');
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
    setLeads(INITIAL_LEADS);
  };

  return (
    <AdminContext.Provider
      value={{
        isAdminView,
        setIsAdminView,
        isAuthenticated,
        login,
        logout,
        adminPin,
        setAdminPin,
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
