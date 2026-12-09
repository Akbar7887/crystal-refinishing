import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Wrench, 
  Camera, 
  Settings, 
  LogOut, 
  ExternalLink, 
  Plus, 
  Search, 
  Phone, 
  MessageSquare, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  Eye, 
  Save, 
  Edit3, 
  AlertCircle,
  FileSpreadsheet,
  Lock,
  Shield,
  Megaphone,
  X,
  ArrowLeft,
  Globe,
  RefreshCw,
  Image as ImageIcon,
  Mail,
  MapPin,
  Building2,
  Calendar
} from 'lucide-react';
import { useAdmin, AdminLead } from '../../context/AdminContext';
import { ServiceItem, BRAND_ASSETS, PricingPlan } from '../../data/content';
import { HostingDeploymentGuide } from './HostingDeploymentGuide';
import { GalleryManager } from './GalleryManager';

export const AdminPortal: React.FC = () => {
  const {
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
    leads,
    addLead,
    updateLeadStatus,
    updateLeadNotes,
    deleteLead,
    refreshLeads,
    resetToDefaults,
    contentSaveError
  } = useAdmin();

  const [previewPhotoLead, setPreviewPhotoLead] = useState<AdminLead | null>(null);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [detailNotesText, setDetailNotesText] = useState('');
  const [detailNotesSaved, setDetailNotesSaved] = useState(false);

  const openLeadDetails = (lead: AdminLead) => {
    setSelectedLeadId(lead.id);
    setDetailNotesText(lead.notes || '');
    setDetailNotesSaved(false);
  };

  const activeDetailLead = selectedLeadId ? leads.find(l => l.id === selectedLeadId) || null : null;

  // Active tab in admin
  const [activeTab, setActiveTab] = useState<'overview' | 'leads' | 'pricing' | 'services' | 'gallery' | 'settings' | 'hosting'>('overview');

  // Pricing plan editing state
  const [editingPlan, setEditingPlan] = useState<PricingPlan | null>(null);
  const [showAddPlanModal, setShowAddPlanModal] = useState(false);
  const [newPlanForm, setNewPlanForm] = useState<Omit<PricingPlan, 'id'>>({
    name: '',
    price: 'Starting at $480',
    priceSub: 'Standard',
    warranty: '5-Year Warranty',
    description: 'Smooth, High Gloss, White or Almond Finish',
    serviceId: 'bathtub-refinishing',
    features: [
      'Complete surface preparation',
      'Professional grade coating',
      '5 years warranty',
      '7 days service available'
    ]
  });

  // Lead search & filter
  const [leadSearch, setLeadSearch] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState<string>('All');
  const [selectedLeadForNotes, setSelectedLeadForNotes] = useState<AdminLead | null>(null);
  const [leadNotesText, setLeadNotesText] = useState('');
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);

  // New lead form
  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadPhone, setNewLeadPhone] = useState('');
  const [newLeadZip, setNewLeadZip] = useState('78701');
  const [newLeadService, setNewLeadService] = useState('Bathtub Refinishing');
  const [newLeadDetails, setNewLeadDetails] = useState('');
  const [newLeadPrice, setNewLeadPrice] = useState('$480');

  // Service editing state
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [showAddServiceModal, setShowAddServiceModal] = useState(false);
  const [newServiceForm, setNewServiceForm] = useState<Partial<ServiceItem>>({
    title: '',
    tagline: '',
    shortDesc: '',
    fullDesc: '',
    startingPrice: '$85',
    typicalTime: '1 hour',
    features: ['Professional tools & hardware', 'Precision laser leveling', 'Guaranteed workmanship']
  });

  // Gallery modal trigger from Overview quick action
  const [openAddGalleryTrigger, setOpenAddGalleryTrigger] = useState(0);

  // Announcement bar state inside settings
  const [announcementMsg, setAnnouncementMsg] = useState(businessSettings.announcementText);
  const [announcementActive, setAnnouncementActive] = useState(businessSettings.announcementEnabled);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Export leads to CSV
  const handleExportCSV = () => {
    const headers = ['ID', 'Date', 'Customer Name', 'Phone', 'Email', 'Austin ZIP', 'Service', 'Details', 'Est Price', 'Status', 'Notes'];
    const rows = leads.map(l => [
      l.id,
      new Date(l.createdAt).toLocaleDateString(),
      `"${l.name.replace(/"/g, '""')}"`,
      `"${l.phone}"`,
      `"${(l.email || '').replace(/"/g, '""')}"`,
      l.zipCode || '',
      `"${l.serviceName.replace(/"/g, '""')}"`,
      `"${l.details.replace(/"/g, '""')}"`,
      `"${l.estimatedPrice || ''}"`,
      l.status,
      `"${(l.notes || '').replace(/"/g, '""')}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Crystal_Refinishing_Leads_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Show loading check while Firebase Auth initializes
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#0c2340] text-white flex flex-col justify-center items-center p-4">
        <div className="w-10 h-10 border-3 border-cyan-400 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm text-slate-300 font-medium">Checking administrator session...</p>
      </div>
    );
  }

  // If not logged in, show secure Google Admin Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0c2340] text-white flex flex-col justify-center items-center p-4">
        {/* Back to website button */}
        <button
          onClick={() => setIsAdminView(false)}
          className="absolute top-6 left-6 flex items-center gap-2 text-slate-300 hover:text-white transition-colors text-sm font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Public Website</span>
        </button>

        <div className="w-full max-w-md bg-slate-900/90 backdrop-blur-md p-8 rounded-3xl border border-slate-700 shadow-2xl">
          <div className="p-4 bg-white rounded-2xl max-w-[220px] mx-auto mb-5 shadow-lg border border-slate-200 flex items-center justify-center">
            <img
              src={BRAND_ASSETS.logo}
              alt="Crystal Refinishing"
              className="w-full h-auto object-contain"
            />
          </div>

          <div className="flex items-center justify-center gap-2 mb-1">
            <Lock className="w-5 h-5 text-cyan-400" />
            <h1 className="text-2xl font-black text-center text-white">
              Admin Login
            </h1>
          </div>
          <p className="text-sm text-center text-cyan-300 mb-6">
            Crystal Refinishing Management Portal
          </p>

          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 leading-relaxed flex items-start gap-2.5">
              <Shield className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                Protected by Google Administrator Verification. Sign in with the authorized Crystal Refinishing Google account to view real-time customer inquiries across all devices.
              </span>
            </div>

            {authError && (
              <div className="p-3 bg-red-500/15 border border-red-500/30 rounded-xl text-red-300 text-xs font-medium flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="button"
              disabled={isAuthenticating}
              onClick={() => void loginWithGoogle()}
              className="w-full py-3.5 px-4 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-70 text-slate-900 font-bold text-sm shadow-md transition-all active:scale-98 cursor-pointer flex items-center justify-center gap-3"
            >
              {isAuthenticating ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                  <span>Signing in with Google...</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span>Sign in with Google</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Filtered Leads
  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(leadSearch.toLowerCase()) ||
      lead.phone.includes(leadSearch) ||
      (lead.zipCode || '').includes(leadSearch) ||
      lead.serviceName.toLowerCase().includes(leadSearch.toLowerCase());
    const matchesStatus = leadStatusFilter === 'All' || lead.status === leadStatusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans">
      
      {/* Top Admin Navigation Bar */}
      <header className="bg-[#0c2340] text-white border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo & Status */}
          <div className="flex items-center gap-3">
            <div className="p-1 rounded-xl bg-white shadow-xs border border-slate-700/60 flex items-center justify-center">
              <img
                src={BRAND_ASSETS.logo}
                alt="Crystal Refinishing"
                className="h-7 w-auto object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base leading-tight">Crystal Refinishing Admin</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-wider border border-emerald-500/30">
                  Live
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Managing {businessSettings.name || 'Crystal Refinishing'}
                {adminUser?.email ? ` • ${adminUser.email}` : ''}
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-3">
            {/* View Live Website Button */}
            <button
              onClick={() => setIsAdminView(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-colors shadow-xs cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-blue-400" />
              <span>View Public Website</span>
              <ExternalLink className="w-3 h-3 text-slate-400 ml-0.5" />
            </button>

            {/* Logout */}
            <button
              onClick={logout}
              className="p-2 rounded-xl bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Tab Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 border-t border-slate-800/80 overflow-x-auto text-xs font-bold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'overview'
                ? 'border-[#0062ff] text-white bg-slate-800/40'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('leads')}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 whitespace-nowrap transition-colors relative ${
              activeTab === 'leads'
                ? 'border-[#0062ff] text-white bg-slate-800/40'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Inquiries & Quotes</span>
            {leads.filter(l => l.status === 'New').length > 0 && (
              <span className="w-5 h-5 rounded-full bg-[#0062ff] text-white text-[10px] flex items-center justify-center font-bold">
                {leads.filter(l => l.status === 'New').length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('pricing')}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'pricing'
                ? 'border-[#0062ff] text-white bg-slate-800/40'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>Pricing Plans</span>
            <span className="px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
              {pricingPlans.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('services')}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'services'
                ? 'border-[#0062ff] text-white bg-slate-800/40'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>Services Catalog</span>
            <span className="text-slate-500 font-normal">({services.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('gallery')}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'gallery'
                ? 'border-[#0062ff] text-white bg-slate-800/40'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Job Gallery</span>
            <span className="text-slate-500 font-normal">({galleryItems.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'settings'
                ? 'border-[#0062ff] text-white bg-slate-800/40'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Settings & Banner</span>
          </button>

          <button
            onClick={() => setActiveTab('hosting')}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'hosting'
                ? 'border-[#0062ff] text-white bg-slate-800/40'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Globe className="w-4 h-4 text-cyan-400" />
            <span>Domain & Hosting</span>
            <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">Guide</span>
          </button>
        </div>
      </header>

      {/* Main Admin Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {contentSaveError && (
          <div role="alert" className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {contentSaveError}
          </div>
        )}

        {/* 1. OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in">
            {/* Top Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <span>Total Inquiries</span>
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#0062ff] flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-black text-slate-900 mt-2">
                  {leads.length}
                </div>
                <div className="mt-2 text-xs text-emerald-600 font-semibold flex items-center gap-1">
                  <span>{leads.filter(l => l.status === 'New').length} pending review</span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <span>Active Services</span>
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Wrench className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-black text-slate-900 mt-2">
                  {services.length}
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  Austin flat rate options
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <span>Portfolio Photos</span>
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Camera className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-black text-slate-900 mt-2">
                  {galleryItems.length}
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  Featured Austin jobs
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <span>Announcement Banner</span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Megaphone className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-lg font-bold text-slate-900 mt-2 flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${businessSettings.announcementEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                  <span>{businessSettings.announcementEnabled ? 'Active' : 'Disabled'}</span>
                </div>
                <div className="mt-1 text-xs text-slate-500 truncate">
                  {businessSettings.announcementText}
                </div>
              </div>

            </div>

            {/* Quick Action Bar */}
            <div className="bg-gradient-to-r from-[#0c1e3d] to-[#1e3a6a] rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">Quick Management Actions</h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Update your rates, add customer inquiries or publish new photos directly to the site.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => setShowAddLeadModal(true)}
                  className="px-3.5 py-2 rounded-xl bg-[#0062ff] hover:bg-[#0052cc] text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Record Phone Lead</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab('gallery');
                    setOpenAddGalleryTrigger((prev) => prev + 1);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Job to Gallery</span>
                </button>
                <button
                  onClick={() => setActiveTab('services')}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-colors flex items-center gap-1.5"
                >
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>Adjust Service Rates</span>
                </button>
              </div>
            </div>

            {/* Recent Leads Preview */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-5 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Recent Customer Inquiries</h3>
                  <p className="text-xs text-slate-500">Live requests from website contact form and estimate tool</p>
                </div>
                <button
                  onClick={() => setActiveTab('leads')}
                  className="text-xs font-bold text-[#0062ff] hover:underline"
                >
                  View All ({leads.length}) →
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {leads.slice(0, 4).map(lead => (
                  <div
                    key={lead.id}
                    onClick={() => openLeadDetails(lead)}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-blue-50/40 transition-colors cursor-pointer"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{lead.name}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          lead.status === 'New' ? 'bg-blue-100 text-blue-700' :
                          lead.status === 'Scheduled' ? 'bg-amber-100 text-amber-700' :
                          lead.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {lead.status}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(lead.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-1">{lead.details}</p>
                      <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-3">
                        <span><strong>Service:</strong> {lead.serviceName}</span>
                        {lead.email && lead.email !== 'Not provided' && (
                          <span><strong>Email:</strong> {lead.email}</span>
                        )}
                        {lead.zipCode && <span><strong>ZIP:</strong> {lead.zipCode}</span>}
                        {lead.estimatedPrice && <span><strong>Est:</strong> {lead.estimatedPrice}</span>}
                        {lead.photoDataUrl && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewPhotoLead(lead);
                            }}
                            className="inline-flex items-center gap-1 text-[#0062ff] font-bold hover:underline cursor-pointer"
                          >
                            <ImageIcon className="w-3 h-3" />
                            <span>View Photo</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => openLeadDetails(lead)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </button>
                      <a
                        href={`tel:${lead.phone}`}
                        className="px-3 py-1.5 rounded-lg bg-blue-50 text-[#0062ff] hover:bg-blue-100 text-xs font-bold flex items-center gap-1"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call</span>
                      </a>
                      <a
                        href={`sms:${lead.phone}`}
                        className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold flex items-center gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>SMS</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* 2. LEADS TAB */}
        {activeTab === 'leads' && (
          <div className="space-y-6 animate-in fade-in">
            {/* Top Toolbar */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
              
              <div className="flex flex-1 items-center gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                    placeholder="Search leads by name, phone, ZIP, or service..."
                    className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0062ff]"
                  />
                </div>

                {/* Status Filter */}
                <select
                  value={leadStatusFilter}
                  onChange={(e) => setLeadStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0062ff]"
                >
                  <option value="All">All Statuses</option>
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Quote Sent">Quote Sent</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Completed">Completed</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => void refreshLeads()}
                  disabled={leadsSyncing}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-70 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${leadsSyncing ? 'animate-spin text-[#0062ff]' : ''}`} />
                  <span>{leadsSyncing ? 'Syncing...' : 'Refresh'}</span>
                </button>

                <button
                  onClick={handleExportCSV}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                  <span>Export CSV</span>
                </button>

                <button
                  onClick={() => setShowAddLeadModal(true)}
                  className="px-3.5 py-2 rounded-xl bg-[#0062ff] hover:bg-[#0052cc] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Lead</span>
                </button>
              </div>

            </div>

            {/* Leads Table / Cards */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Service & Details</th>
                      <th className="py-3 px-4">Austin ZIP</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Notes</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredLeads.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-400">
                          No inquiries found matching your filters.
                        </td>
                      </tr>
                    ) : (
                      filteredLeads.map(lead => (
                        <tr
                          key={lead.id}
                          onClick={() => openLeadDetails(lead)}
                          className="hover:bg-blue-50/40 transition-colors cursor-pointer"
                        >
                          
                          {/* Date */}
                          <td className="py-3.5 px-4 whitespace-nowrap text-slate-500">
                            {new Date(lead.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                            <div className="text-[10px] text-slate-400">
                              {new Date(lead.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </td>

                          {/* Customer */}
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span className="hover:text-[#0062ff] transition-colors">{lead.name}</span>
                              {lead.type === 'property-management' && (
                                <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                                  Commercial
                                </span>
                              )}
                            </div>
                            <div className="text-slate-500 flex flex-col gap-0.5 mt-0.5">
                              <a
                                href={`tel:${lead.phone}`}
                                onClick={(e) => e.stopPropagation()}
                                className="hover:text-[#0062ff] flex items-center gap-1 font-mono w-fit"
                              >
                                <Phone className="w-3 h-3 text-blue-500" />
                                <span>{lead.phone}</span>
                              </a>
                              {lead.email && lead.email !== 'Not provided' && (
                                <span className="text-[11px] text-slate-500 truncate max-w-[180px]">{lead.email}</span>
                              )}
                            </div>
                          </td>

                          {/* Service & Details */}
                          <td className="py-3.5 px-4 max-w-xs">
                            <div className="font-bold text-[#0c1e3d] flex items-center gap-1.5">
                              <span>{lead.serviceName}</span>
                              {lead.estimatedPrice && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                                  {lead.estimatedPrice}
                                </span>
                              )}
                            </div>
                            <p className="text-slate-600 line-clamp-2 mt-0.5 text-[11px] leading-relaxed">
                              {lead.details}
                            </p>
                            {lead.photoDataUrl ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPreviewPhotoLead(lead);
                                }}
                                className="mt-1.5 inline-flex items-center gap-2 px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#0062ff] text-[11px] font-bold transition-colors cursor-pointer"
                              >
                                <img
                                  src={lead.photoDataUrl}
                                  alt={lead.photoName || 'Customer uploaded surface'}
                                  className="w-6 h-6 rounded object-cover border border-blue-200"
                                />
                                <span>View Photo</span>
                              </button>
                            ) : lead.photoName ? (
                              <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                                <ImageIcon className="w-3 h-3" /> {lead.photoName}
                              </span>
                            ) : null}
                          </td>

                          {/* Austin ZIP / Location */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            {lead.zipCode ? (
                              <span className="px-2 py-1 rounded bg-slate-100 font-mono font-semibold text-slate-700">
                                {lead.zipCode}
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>

                          {/* Status Dropdown */}
                          <td className="py-3.5 px-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <select
                              value={lead.status}
                              onChange={(e) => updateLeadStatus(lead.id, e.target.value as AdminLead['status'])}
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold border focus:outline-none cursor-pointer ${
                                lead.status === 'New' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                lead.status === 'Contacted' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                                lead.status === 'Quote Sent' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                lead.status === 'Scheduled' ? 'bg-teal-50 text-teal-700 border-teal-200' :
                                lead.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                'bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                            >
                              <option value="New">New</option>
                              <option value="Contacted">Contacted</option>
                              <option value="Quote Sent">Quote Sent</option>
                              <option value="Scheduled">Scheduled</option>
                              <option value="Completed">Completed</option>
                              <option value="Archived">Archived</option>
                            </select>
                          </td>

                          {/* Notes */}
                          <td className="py-3.5 px-4 max-w-[180px]" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => {
                                setSelectedLeadForNotes(lead);
                                setLeadNotesText(lead.notes || '');
                              }}
                              className="text-left w-full hover:text-[#0062ff] transition-colors cursor-pointer"
                            >
                              {lead.notes ? (
                                <span className="line-clamp-2 text-slate-700 text-[11px] italic">"{lead.notes}"</span>
                              ) : (
                                <span className="text-slate-400 text-[11px] flex items-center gap-1">
                                  <Edit3 className="w-3 h-3" /> + Add note
                                </span>
                              )}
                            </button>
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => openLeadDetails(lead)}
                                className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 cursor-pointer"
                                title="View Full Details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <a
                                href={`tel:${lead.phone}`}
                                className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
                                title="Call Customer"
                              >
                                <Phone className="w-3.5 h-3.5" />
                              </a>
                              <a
                                href={`sms:${lead.phone}`}
                                className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                                title="SMS Customer"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                              </a>
                              <button
                                onClick={() => {
                                  if (confirm(`Delete lead from ${lead.name}?`)) {
                                    deleteLead(lead.id);
                                  }
                                }}
                                className="p-1.5 rounded-lg bg-slate-50 text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                title="Delete Lead"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>

                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* 2.5 PRICING PLANS TAB */}
        {activeTab === 'pricing' && (
          <div className="space-y-6 animate-in fade-in">
            {/* Header info */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 text-base">Public Website Pricing Plans</h3>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    {pricingPlans.length} Plans Active
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Manage the prices, titles, warranties, and features shown in the website's Pricing section. Edits take effect immediately!
                </p>
              </div>
              <button
                onClick={() => setShowAddPlanModal(true)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Pricing Plan</span>
              </button>
            </div>

            {/* Pricing Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pricingPlans.map((plan) => (
                <div key={plan.id} className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div className="p-5 border-b border-slate-100">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-slate-900 text-lg leading-tight">{plan.name}</h4>
                        <span className="text-[11px] text-slate-500">{plan.priceSub || 'Standard rate'}</span>
                      </div>
                      {plan.warranty && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold shrink-0">
                          {plan.warranty}
                        </span>
                      )}
                    </div>

                    {/* Price editor */}
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-xs text-slate-500 font-semibold">Display Price:</span>
                      <input
                        type="text"
                        defaultValue={plan.price}
                        onBlur={(e) => updatePricingPlan(plan.id, { price: e.target.value })}
                        className="px-3 py-1 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 font-extrabold text-sm focus:ring-2 focus:ring-emerald-500 w-full"
                        title="Click to change and blur to save"
                      />
                    </div>

                    <p className="text-xs text-slate-600 mt-2.5 line-clamp-2 leading-relaxed">
                      {plan.description}
                    </p>
                  </div>

                  {/* Features list */}
                  <div className="p-5 bg-slate-50/50 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                        Included Features ({plan.features?.length || 0}):
                      </span>
                      <ul className="space-y-1.5 text-xs text-slate-700">
                        {(plan.features || []).map((f, fIdx) => (
                          <li key={fIdx} className="flex items-center gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span className="truncate">{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                      <button
                        onClick={() => setEditingPlan(plan)}
                        className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#0062ff] text-xs font-bold transition-colors cursor-pointer"
                      >
                        Edit All Details
                      </button>

                      <button
                        onClick={() => {
                          if (confirm(`Delete plan "${plan.name}" from public pricing?`)) {
                            deletePricingPlan(plan.id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Delete Plan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. SERVICES & PRICING TAB */}
        {activeTab === 'services' && (
          <div className="space-y-6 animate-in fade-in">
            {/* Header info */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Service Rates & Offerings</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Change starting prices, update durations, or add new services. Changes immediately update the live website!
                </p>
              </div>
              <button
                onClick={() => setShowAddServiceModal(true)}
                className="px-4 py-2 rounded-xl bg-[#0062ff] hover:bg-[#0052cc] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Service</span>
              </button>
            </div>

            {/* Services Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((srv) => (
                <div key={srv.id} className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
                  {/* Image header */}
                  <div className="relative aspect-[16/9] bg-slate-100 overflow-hidden">
                    <img
                      src={srv.image}
                      alt={srv.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        if (srv.fallbackImage) e.currentTarget.src = srv.fallbackImage;
                      }}
                    />
                    <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-lg text-xs font-black text-[#0062ff] shadow-xs">
                      Starts at {srv.startingPrice}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-slate-900 text-base">{srv.title}</h4>
                        <span className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {srv.typicalTime}
                        </span>
                      </div>
                      <p className="text-xs text-[#0062ff] font-semibold mt-0.5">{srv.tagline}</p>
                      <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">{srv.shortDesc}</p>

                      <div className="mt-3 pt-3 border-t border-slate-100 space-y-1">
                        {(srv.features || []).slice(0, 3).map((f: string, i: number) => (
                          <div key={i} className="text-[11px] text-slate-600 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                            <span className="truncate">{f}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Edit price quickly inline */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="text-slate-500 font-medium">Rate:</span>
                        <input
                          type="text"
                          defaultValue={srv.startingPrice}
                          onBlur={(e) => updateService(srv.id, { startingPrice: e.target.value })}
                          className="w-16 px-2 py-1 bg-slate-50 border border-slate-200 rounded text-center font-bold text-slate-900 text-xs focus:ring-1 focus:ring-[#0062ff]"
                        />
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setEditingService(srv)}
                          className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#0062ff] text-xs font-bold transition-colors"
                        >
                          Edit Details
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Remove service "${srv.title}" from website?`)) {
                              deleteService(srv.id);
                            }
                          }}
                          className="p-1.5 rounded-lg bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                          title="Delete Service"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* 4. GALLERY TAB */}
        {activeTab === 'gallery' && (
          <GalleryManager openAddTrigger={openAddGalleryTrigger} />
        )}

        {/* 5. SETTINGS & ANNOUNCEMENT TAB */}
        {activeTab === 'settings' && (
          <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in">
            
            {/* Live Website Announcement Bar Settings */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
                <Megaphone className="w-5 h-5 text-[#0062ff]" />
                <span>Top Website Announcement Bar</span>
              </div>
              <p className="text-xs text-slate-500">
                Display a prominent banner across the very top of the website for promotions, emergency slot alerts, or seasonal notices.
              </p>

              <div className="flex items-center gap-3 pt-2">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={announcementActive}
                    onChange={(e) => setAnnouncementActive(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0062ff]"></div>
                </label>
                <span className="text-xs font-bold text-slate-700">
                  {announcementActive ? 'Banner is Currently Visible' : 'Banner is Hidden'}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Announcement Message
                </label>
                <input
                  type="text"
                  value={announcementMsg}
                  onChange={(e) => setAnnouncementMsg(e.target.value)}
                  placeholder="e.g. ⚡ Same-day slots available this week in Austin!"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0062ff]"
                />
              </div>

              <button
                onClick={() => {
                  updateBusinessSettings({
                    announcementEnabled: announcementActive,
                    announcementText: announcementMsg
                  });
                  setSettingsSaved(true);
                  setTimeout(() => setSettingsSaved(false), 2000);
                }}
                className="px-4 py-2.5 rounded-xl bg-[#0062ff] hover:bg-[#0052cc] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <Save className="w-4 h-4" />
                <span>Save Announcement</span>
              </button>

              {settingsSaved && (
                <span className="text-xs text-emerald-600 font-semibold ml-2">Saved successfully!</span>
              )}
            </div>

            {/* Business Contact Info: Full Phone Management */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
                  <Phone className="w-5 h-5 text-[#0062ff]" />
                  <span>Business Phone Numbers & Contacts</span>
                </div>
                <span className="text-xs text-slate-500">
                  Update, change, or remove phones across header, footer & buttons
                </span>
              </div>

              {/* Primary Contact: Akbar */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Primary Phone (Akbar)
                  </span>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={businessSettings.primaryPhoneEnabled !== false}
                      onChange={(e) => updateBusinessSettings({ primaryPhoneEnabled: e.target.checked })}
                      className="w-4 h-4 text-[#0062ff] rounded border-slate-300 focus:ring-[#0062ff]"
                    />
                    <span className="text-xs font-medium text-slate-700">
                      {businessSettings.primaryPhoneEnabled !== false ? 'Active on website' : 'Hidden / Removed'}
                    </span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Contact Name</label>
                    <input
                      type="text"
                      defaultValue={businessSettings.primaryContactName || 'Akbar'}
                      onBlur={(e) => updateBusinessSettings({ primaryContactName: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        defaultValue={businessSettings.primaryPhone}
                        onBlur={(e) => updateBusinessSettings({ 
                          primaryPhone: e.target.value,
                          phone: e.target.value,
                          phoneRaw: e.target.value.replace(/\D/g, '')
                        })}
                        placeholder="512-905-5823"
                        className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 font-mono font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('Disable / remove Primary Phone number from public site?')) {
                            updateBusinessSettings({ primaryPhoneEnabled: false });
                          }
                        }}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                        title="Remove primary phone from site"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* General Business Information */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Company Name</label>
                  <input
                    type="text"
                    defaultValue={businessSettings.name}
                    onBlur={(e) => updateBusinessSettings({ name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Contact Email</label>
                  <input
                    type="email"
                    defaultValue={businessSettings.email}
                    onBlur={(e) => updateBusinessSettings({ email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">Operating Hours</label>
                  <input
                    type="text"
                    defaultValue={businessSettings.hours}
                    onBlur={(e) => updateBusinessSettings({ hours: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
                  />
                </div>
              </div>
            </div>

            {/* Firebase Administrator Security Info */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
                <Shield className="w-5 h-5 text-emerald-600" />
                <span>Administrator Access &amp; Cloud Sync</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Admin Portal access is secured by Google Sign-In and Firebase Firestore Security Rules. Only authorized administrator accounts can read, edit, or manage customer inquiries.
              </p>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-600 font-medium">Signed in administrator:</span>
                <span className="font-mono font-bold text-slate-900">{adminUser?.email || 'Verified Google Account'}</span>
              </div>
            </div>

            {/* Reset to Factory Defaults */}
            <div className="bg-red-50/50 p-6 rounded-2xl border border-red-100 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-red-900 font-bold text-sm">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <span>Reset Website Data</span>
              </div>
              <p className="text-xs text-red-700 leading-relaxed">
                Clears custom website pricing and service edits to restore factory defaults. Customer inquiries stored in Firebase Firestore are never deleted.
              </p>
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to reset website pricing and settings to default? Customer inquiries will be preserved.')) {
                    resetToDefaults();
                    alert('Website settings restored to default configuration.');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Reset to Default Data
              </button>
            </div>

          </div>
        )}

        {/* 6. DOMAIN & HOSTING GUIDE TAB */}
        {activeTab === 'hosting' && (
          <HostingDeploymentGuide />
        )}

      </main>

      {/* MODAL: Customer Lead Notes Drawer */}
      {selectedLeadForNotes && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setSelectedLeadForNotes(null)}
              className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-1">
              Internal Notes for {selectedLeadForNotes.name}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Add job scheduling details, customer preferences, or quote notes:
            </p>

            <textarea
              rows={4}
              value={leadNotesText}
              onChange={(e) => setLeadNotesText(e.target.value)}
              placeholder="e.g. Quoted $110. Client confirmed arrival time for Friday at 11 AM..."
              className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0062ff] mb-4"
            />

            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setSelectedLeadForNotes(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  updateLeadNotes(selectedLeadForNotes.id, leadNotesText);
                  setSelectedLeadForNotes(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#0062ff] hover:bg-[#0052cc] text-white text-xs font-bold"
              >
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Add Manual Lead */}
      {showAddLeadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setShowAddLeadModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-1">Record Inbound Lead</h3>
            <p className="text-xs text-slate-500 mb-4">Manually record a phone call, text, or referral:</p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Customer Name</label>
                <input
                  type="text"
                  value={newLeadName}
                  onChange={(e) => setNewLeadName(e.target.value)}
                  placeholder="e.g. John Miller"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Phone</label>
                  <input
                    type="text"
                    value={newLeadPhone}
                    onChange={(e) => setNewLeadPhone(e.target.value)}
                    placeholder="(512) 000-0000"
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Austin ZIP</label>
                  <input
                    type="text"
                    value={newLeadZip}
                    onChange={(e) => setNewLeadZip(e.target.value)}
                    placeholder="78701"
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Service</label>
                  <select
                    value={newLeadService}
                    onChange={(e) => setNewLeadService(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  >
                    {services.map(s => <option key={s.id} value={s.title}>{s.title}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Est. Quote ($)</label>
                  <input
                    type="text"
                    value={newLeadPrice}
                    onChange={(e) => setNewLeadPrice(e.target.value)}
                    placeholder="$120"
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Job Details</label>
                <textarea
                  rows={2}
                  value={newLeadDetails}
                  onChange={(e) => setNewLeadDetails(e.target.value)}
                  placeholder="Details discussed with customer..."
                  className="w-full p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  onClick={() => setShowAddLeadModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (!newLeadName.trim() || !newLeadPhone.trim()) {
                      alert('Please provide customer name and phone number.');
                      return;
                    }
                    addLead({
                      type: 'residential',
                      name: newLeadName,
                      phone: newLeadPhone,
                      email: 'direct@phone.lead',
                      zipCode: newLeadZip,
                      serviceId: 'manual',
                      serviceName: newLeadService,
                      details: newLeadDetails || 'Inbound phone inquiry',
                      estimatedPrice: newLeadPrice,
                      status: 'New',
                      notes: 'Manual entry from phone/SMS'
                    });
                    setNewLeadName('');
                    setNewLeadPhone('');
                    setNewLeadDetails('');
                    setShowAddLeadModal(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#0062ff] text-white text-xs font-bold"
                >
                  Save Lead
                </button>
              </div>

            </div>
          </div>
        </div>
      )}


      {/* MODAL: Edit Service Details */}
      {editingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setEditingService(null)}
              className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-1">
              Edit Service: {editingService.title}
            </h3>
            <p className="text-xs text-slate-500 mb-4">Update pricing and descriptions for the public website:</p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Service Title</label>
                <input
                  type="text"
                  value={editingService.title}
                  onChange={(e) => setEditingService({ ...editingService, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Starting Price</label>
                  <input
                    type="text"
                    value={editingService.startingPrice}
                    onChange={(e) => setEditingService({ ...editingService, startingPrice: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-[#0062ff]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Typical Duration</label>
                  <input
                    type="text"
                    value={editingService.typicalTime}
                    onChange={(e) => setEditingService({ ...editingService, typicalTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Tagline</label>
                <input
                  type="text"
                  value={editingService.tagline}
                  onChange={(e) => setEditingService({ ...editingService, tagline: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Short Description (Card)</label>
                <textarea
                  rows={2}
                  value={editingService.shortDesc}
                  onChange={(e) => setEditingService({ ...editingService, shortDesc: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  onClick={() => setEditingService(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    updateService(editingService.id, editingService);
                    setEditingService(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#0062ff] text-white text-xs font-bold shadow-xs"
                >
                  Save Service Changes
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* MODAL: Add New Service */}
      {showAddServiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowAddServiceModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-1">Add New Service</h3>
            <p className="text-xs text-slate-500 mb-4">Introduce a new flat-rate service offering to the website:</p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Service Title</label>
                <input
                  type="text"
                  value={newServiceForm.title}
                  onChange={(e) => setNewServiceForm({ ...newServiceForm, title: e.target.value })}
                  placeholder="e.g. Ceiling Fan Installation"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Starting Price</label>
                  <input
                    type="text"
                    value={newServiceForm.startingPrice}
                    onChange={(e) => setNewServiceForm({ ...newServiceForm, startingPrice: e.target.value })}
                    placeholder="$85"
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-[#0062ff]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Typical Duration</label>
                  <input
                    type="text"
                    value={newServiceForm.typicalTime}
                    onChange={(e) => setNewServiceForm({ ...newServiceForm, typicalTime: e.target.value })}
                    placeholder="1 hour"
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Tagline</label>
                <input
                  type="text"
                  value={newServiceForm.tagline}
                  onChange={(e) => setNewServiceForm({ ...newServiceForm, tagline: e.target.value })}
                  placeholder="e.g. Electrical & Balance Calibration"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Short Description</label>
                <textarea
                  rows={2}
                  value={newServiceForm.shortDesc}
                  onChange={(e) => setNewServiceForm({ ...newServiceForm, shortDesc: e.target.value })}
                  placeholder="Brief description for customer preview card..."
                  className="w-full p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  onClick={() => setShowAddServiceModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (!newServiceForm.title?.trim()) {
                      alert('Please provide a title for the service.');
                      return;
                    }
                    const newId = newServiceForm.title.toLowerCase().replace(/[^a-z0-9]/g, '-');
                    const completeService: ServiceItem = {
                      id: newId,
                      title: newServiceForm.title,
                      category: 'bathtub',
                      tagline: newServiceForm.tagline || 'Professional Refinishing',
                      description: newServiceForm.shortDesc || 'Expert bathroom surface refinishing.',
                      shortDesc: newServiceForm.shortDesc || 'Expert bathroom surface refinishing.',
                      fullDesc: newServiceForm.fullDesc || newServiceForm.shortDesc || 'Complete professional refinishing service.',
                      ctaText: 'Get an Estimate',
                      features: newServiceForm.features || ['Thorough surface preparation', 'High-gloss durable finish'],
                      startingPrice: newServiceForm.startingPrice || '$250',
                      typicalTime: newServiceForm.typicalTime || '3–4 hours',
                      image: '/images/hero_refinished_bathtub_1792552968180.jpg',
                      fallbackImage: '/images/hero_refinished_bathtub_1792552968180.jpg',
                      iconName: 'Sparkles'
                    };
                    addService(completeService);
                    setShowAddServiceModal(false);
                    setNewServiceForm({
                      title: '',
                      tagline: '',
                      shortDesc: '',
                      fullDesc: '',
                      startingPrice: '$85',
                      typicalTime: '1 hour',
                      features: ['Professional tools & hardware', 'Precision laser leveling', 'Guaranteed workmanship']
                    });
                  }}
                  className="px-4 py-2 rounded-xl bg-[#0062ff] text-white text-xs font-bold shadow-xs"
                >
                  Add Service
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* MODAL: Edit Existing Pricing Plan */}
      {editingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setEditingPlan(null)}
              className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-1">Edit Pricing Plan</h3>
            <p className="text-xs text-slate-500 mb-4">Modify the price, warranty, title, and bullet points:</p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Plan Name / Service Title</label>
                <input
                  type="text"
                  value={editingPlan.name}
                  onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Price (e.g. Starting at $510)</label>
                  <input
                    type="text"
                    value={editingPlan.price}
                    onChange={(e) => setEditingPlan({ ...editingPlan, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Warranty (e.g. 5-Year Warranty)</label>
                  <input
                    type="text"
                    value={editingPlan.warranty || ''}
                    onChange={(e) => setEditingPlan({ ...editingPlan, warranty: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Finish / Description</label>
                <input
                  type="text"
                  value={editingPlan.description || ''}
                  onChange={(e) => setEditingPlan({ ...editingPlan, description: e.target.value })}
                  placeholder="Smooth, High Gloss, White or Almond Finish"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Bullet Points (What's Included - one per line)
                </label>
                <textarea
                  rows={4}
                  value={(editingPlan.features || []).join('\n')}
                  onChange={(e) => setEditingPlan({
                    ...editingPlan,
                    features: e.target.value.split('\n').filter(line => line.trim().length > 0)
                  })}
                  className="w-full p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  onClick={() => setEditingPlan(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    updatePricingPlan(editingPlan.id, editingPlan);
                    setEditingPlan(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  Save Price & Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Add New Pricing Plan */}
      {showAddPlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowAddPlanModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-1">Add New Pricing Card</h3>
            <p className="text-xs text-slate-500 mb-4">Add a new pricing tier or specialized refinishing service:</p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Service / Plan Name</label>
                <input
                  type="text"
                  value={newPlanForm.name}
                  onChange={(e) => setNewPlanForm({ ...newPlanForm, name: e.target.value })}
                  placeholder="e.g. Jacuzzi Jet Tub Refinishing"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Price</label>
                  <input
                    type="text"
                    value={newPlanForm.price}
                    onChange={(e) => setNewPlanForm({ ...newPlanForm, price: e.target.value })}
                    placeholder="Starting at $595"
                    className="w-full px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Warranty</label>
                  <input
                    type="text"
                    value={newPlanForm.warranty}
                    onChange={(e) => setNewPlanForm({ ...newPlanForm, warranty: e.target.value })}
                    placeholder="5-Year Warranty"
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Description</label>
                <input
                  type="text"
                  value={newPlanForm.description}
                  onChange={(e) => setNewPlanForm({ ...newPlanForm, description: e.target.value })}
                  placeholder="Full surface repair and pour-on restoration..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Bullet Points (One per line)
                </label>
                <textarea
                  rows={4}
                  value={newPlanForm.features.join('\n')}
                  onChange={(e) => setNewPlanForm({
                    ...newPlanForm,
                    features: e.target.value.split('\n').filter(line => line.trim().length > 0)
                  })}
                  className="w-full p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  onClick={() => setShowAddPlanModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (!newPlanForm.name.trim()) {
                      alert('Please enter a plan name.');
                      return;
                    }
                    addPricingPlan(newPlanForm);
                    setShowAddPlanModal(false);
                    setNewPlanForm({
                      name: '',
                      price: 'Starting at $250',
                      priceSub: 'Standard',
                      warranty: '3-Year Warranty',
                      description: '',
                      serviceId: 'bathtub-refinishing',
                      features: ['Complete surface preparation', 'Professional-grade coating', 'Quality warranty', 'Quick turnaround']
                    });
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  Create Plan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Full Inquiry Details Form */}
      {activeDetailLead && (
        <div
          onClick={() => setSelectedLeadId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 relative max-h-[90vh] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4 bg-slate-50/70">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {activeDetailLead.name}
                  </h3>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    activeDetailLead.type === 'property-management'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-blue-100 text-blue-700'
                  }`}>
                    {activeDetailLead.type === 'property-management' ? 'Commercial / Property Mgmt' : 'Residential'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    Submitted {new Date(activeDetailLead.createdAt).toLocaleDateString([], {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })} at {new Date(activeDetailLead.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedLeadId(null)}
                className="p-2 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-slate-900 cursor-pointer"
                aria-label="Close inquiry details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs sm:text-sm">
              {/* Contact & Service Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Phone Number
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={`tel:${activeDetailLead.phone}`}
                      className="font-mono font-bold text-slate-900 hover:text-[#0062ff] flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#0062ff]" />
                      <span>{activeDetailLead.phone}</span>
                    </a>
                    <div className="flex items-center gap-1">
                      <a
                        href={`tel:${activeDetailLead.phone}`}
                        className="px-2 py-1 rounded-lg bg-blue-100 text-blue-700 text-[11px] font-bold hover:bg-blue-200"
                      >
                        Call
                      </a>
                      <a
                        href={`sms:${activeDetailLead.phone}`}
                        className="px-2 py-1 rounded-lg bg-emerald-100 text-emerald-700 text-[11px] font-bold hover:bg-emerald-200"
                      >
                        SMS
                      </a>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Email Address
                  </span>
                  {activeDetailLead.email && activeDetailLead.email !== 'Not provided' ? (
                    <a
                      href={`mailto:${activeDetailLead.email}`}
                      className="font-semibold text-slate-900 hover:text-[#0062ff] flex items-center gap-1.5 break-all"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#0062ff] shrink-0" />
                      <span>{activeDetailLead.email}</span>
                    </a>
                  ) : (
                    <span className="text-slate-400 italic flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" /> Not provided
                    </span>
                  )}
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Service Needed
                  </span>
                  <div className="font-bold text-[#0c1e3d] flex flex-wrap items-center gap-2">
                    <span>{activeDetailLead.serviceName}</span>
                    {activeDetailLead.estimatedPrice && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                        Est: {activeDetailLead.estimatedPrice}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Status
                  </span>
                  <select
                    value={activeDetailLead.status}
                    onChange={(e) => void updateLeadStatus(activeDetailLead.id, e.target.value as AdminLead['status'])}
                    className={`w-full px-3 py-1.5 rounded-xl text-xs font-bold border focus:outline-none cursor-pointer ${
                      activeDetailLead.status === 'New' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                      activeDetailLead.status === 'Contacted' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                      activeDetailLead.status === 'Quote Sent' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                      activeDetailLead.status === 'Scheduled' ? 'bg-teal-50 text-teal-700 border-teal-200' :
                      activeDetailLead.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Quote Sent">Quote Sent</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
              </div>

              {/* Commercial / Location Fields if present */}
              {(activeDetailLead.companyName || activeDetailLead.propertyAddress || activeDetailLead.zipCode || activeDetailLead.numberOfUnits || activeDetailLead.preferredDate) && (
                <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {activeDetailLead.companyName && (
                    <div className="flex items-start gap-2">
                      <Building2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-slate-500 block text-[11px]">Company / Property</span>
                        <strong className="text-slate-900">{activeDetailLead.companyName}</strong>
                      </div>
                    </div>
                  )}
                  {activeDetailLead.propertyAddress && (
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-slate-500 block text-[11px]">Property Address</span>
                        <strong className="text-slate-900">{activeDetailLead.propertyAddress}</strong>
                      </div>
                    </div>
                  )}
                  {activeDetailLead.zipCode && (
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-slate-500 block text-[11px]">Austin ZIP</span>
                        <strong className="text-slate-900 font-mono">{activeDetailLead.zipCode}</strong>
                      </div>
                    </div>
                  )}
                  {activeDetailLead.numberOfUnits && (
                    <div className="flex items-start gap-2">
                      <Building2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-slate-500 block text-[11px]">Number of Units</span>
                        <strong className="text-slate-900">{activeDetailLead.numberOfUnits}</strong>
                      </div>
                    </div>
                  )}
                  {activeDetailLead.preferredDate && (
                    <div className="flex items-start gap-2">
                      <Calendar className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-slate-500 block text-[11px]">Preferred Date / Window</span>
                        <strong className="text-slate-900">{activeDetailLead.preferredDate}</strong>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Full Customer Message / Details */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                  Customer Message / Surface Details
                </span>
                <p className="text-slate-800 whitespace-pre-wrap leading-relaxed">
                  {activeDetailLead.details || 'No additional details provided.'}
                </p>
              </div>

              {/* Attached Photo */}
              {(activeDetailLead.photoDataUrl || activeDetailLead.photoName) && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Attached Surface Photo
                    </span>
                    {activeDetailLead.photoName && (
                      <span className="text-[11px] text-slate-500 font-mono truncate max-w-[260px]">
                        {activeDetailLead.photoName}
                      </span>
                    )}
                  </div>
                  {activeDetailLead.photoDataUrl ? (
                    <button
                      type="button"
                      onClick={() => setPreviewPhotoLead(activeDetailLead)}
                      className="w-full rounded-xl overflow-hidden border border-slate-200 bg-white hover:opacity-95 transition-opacity cursor-pointer group relative"
                    >
                      <img
                        src={activeDetailLead.photoDataUrl}
                        alt={activeDetailLead.photoName || 'Customer uploaded surface'}
                        className="max-h-72 w-full object-contain bg-slate-100"
                      />
                      <span className="block py-1.5 text-[11px] font-bold text-[#0062ff] bg-blue-50 border-t border-blue-100">
                        Click to enlarge photo
                      </span>
                    </button>
                  ) : (
                    <p className="text-xs text-slate-600 flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-slate-400" />
                      <span>Photo file attached in email notification: {activeDetailLead.photoName}</span>
                    </p>
                  )}
                </div>
              )}

              {/* Internal Notes Editor */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Internal Admin Notes
                  </label>
                  {detailNotesSaved && (
                    <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Saved
                    </span>
                  )}
                </div>
                <textarea
                  rows={3}
                  value={detailNotesText}
                  onChange={(e) => {
                    setDetailNotesText(e.target.value);
                    if (detailNotesSaved) setDetailNotesSaved(false);
                  }}
                  placeholder="Add quote amount, scheduled appointment date, or follow-up notes..."
                  className="w-full p-3 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0062ff]"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      void updateLeadNotes(activeDetailLead.id, detailNotesText);
                      setDetailNotesSaved(true);
                      setTimeout(() => setDetailNotesSaved(false), 2500);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#0062ff] hover:bg-[#0052cc] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Notes</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Delete inquiry from ${activeDetailLead.name}?`)) {
                    void deleteLead(activeDetailLead.id);
                    setSelectedLeadId(null);
                  }
                }}
                className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Inquiry</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedLeadId(null)}
                className="px-5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Lead Photo Preview */}
      {previewPhotoLead && previewPhotoLead.photoDataUrl && (
        <div
          onClick={() => setPreviewPhotoLead(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 relative"
          >
            <button
              onClick={() => setPreviewPhotoLead(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 text-slate-600 hover:text-slate-900 cursor-pointer"
              aria-label="Close photo preview"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="pr-10 mb-4">
              <h3 className="text-base font-bold text-slate-900">
                Customer Surface Photo — {previewPhotoLead.name}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {previewPhotoLead.serviceName} • {previewPhotoLead.phone}
                {previewPhotoLead.photoName ? ` • ${previewPhotoLead.photoName}` : ''}
              </p>
            </div>

            <div className="rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center max-h-[70vh]">
              <img
                src={previewPhotoLead.photoDataUrl}
                alt={previewPhotoLead.photoName || 'Customer inquiry surface photo'}
                className="max-h-[68vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

