import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Phone, 
  Mail, 
  CheckCircle2, 
  Sparkles, 
  AlertCircle, 
  UploadCloud, 
  X, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  Droplets,
  User,
  Wrench,
  ChevronDown
} from 'lucide-react';
import { BUSINESS_INFO, REFINISHING_SERVICES, BRAND_ASSETS } from '../data/content';
import { useAdmin } from '../context/AdminContext';
import { trackGoogleAdsConversion } from '../utils/analytics';
import { compressImageForLead } from '../utils/imageCompression';

interface LeadCaptureFormProps {
  initialServiceId?: string;
  initialDetails?: string;
}

export const LeadCaptureForm: React.FC<LeadCaptureFormProps> = ({
  initialServiceId,
  initialDetails
}) => {
  const { addLead, businessSettings } = useAdmin();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const primaryPhone = businessSettings.primaryPhone || BUSINESS_INFO.primaryContact.phone;
  const primaryPhoneRaw = primaryPhone.replace(/\D/g, '');
  const hasPrimary = businessSettings.primaryPhoneEnabled !== false && primaryPhone.trim().length > 0;

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [serviceNeeded, setServiceNeeded] = useState('Bathtub Refinishing');
  const [message, setMessage] = useState('');
  
  // Optional Photo Upload
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const isSubmittingRef = useRef(false);
  const hasTrackedSubmissionRef = useRef(false);

  const fullNameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);

  // Sync external pre-fills (from Services or Before/After CTA)
  useEffect(() => {
    if (initialServiceId) {
      const match = REFINISHING_SERVICES.find(s => s.id === initialServiceId);
      if (match) setServiceNeeded(match.title);
    }
    if (initialDetails) {
      setMessage(initialDetails);
    }
  }, [initialServiceId, initialDetails]);

  // Phone auto-formatter (512-905-5823, 10 digits max with optional leading +1)
  const handlePhoneChange = (val: string) => {
    let digits = val.replace(/\D/g, '');
    if (digits.length > 10 && digits.startsWith('1')) {
      digits = digits.slice(1);
    }
    digits = digits.slice(0, 10);

    let formatted = digits;
    if (digits.length > 3 && digits.length <= 6) {
      formatted = `${digits.slice(0, 3)}-${digits.slice(3)}`;
    } else if (digits.length > 6) {
      formatted = `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
    }
    setPhone(formatted);
    if (errors.phone) setErrors(prev => ({ ...prev, phone: '' }));
    if (submitError) setSubmitError('');
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, photo: 'Photo size should be under 10MB' }));
        return;
      }
      setSelectedPhoto(file);
      const url = URL.createObjectURL(file);
      setPhotoPreview(url);
      setErrors(prev => {
        const copy = { ...prev };
        delete copy.photo;
        return copy;
      });
    }
  };

  const removePhoto = () => {
    setSelectedPhoto(null);
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
      setPhotoPreview(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!fullName.trim()) errs.fullName = 'Full Name is required';
    const cleanDigits = phone.replace(/\D/g, '');
    if (!phone.trim() || cleanDigits.length < 10) {
      errs.phone = 'Please enter a valid 10-digit phone number (e.g. 512-905-5823)';
    }
    if (!serviceNeeded.trim()) {
      errs.serviceNeeded = 'Please select a service';
    }
    if (email.trim() && !email.includes('@')) {
      errs.email = 'Please enter a valid email address';
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      if (errs.fullName && fullNameInputRef.current) {
        fullNameInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        fullNameInputRef.current.focus();
      } else if (errs.phone && phoneInputRef.current) {
        phoneInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        phoneInputRef.current.focus();
      } else if (errs.email && emailInputRef.current) {
        emailInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        emailInputRef.current.focus();
      }
      setSubmitError(Object.values(errs)[0]);
      return false;
    }
    setSubmitError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current || hasTrackedSubmissionRef.current || isSubmitting || submitted) {
      return;
    }
    if (!validate()) return;

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError('');

    try {
      const cleanEmail = email.trim();
      const cleanMessage = message.trim() || `Requested quote for ${serviceNeeded}`;

      // Submit to Netlify Forms when deployed on Netlify / live custom domain
      const isLocalDev =
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname.endsWith('.run.app');

      const netlifyPromise = !isLocalDev
        ? (() => {
            const formData = new FormData();
            formData.append('form-name', 'free-estimate');
            formData.append('name', fullName.trim());
            formData.append('phone', phone.trim());
            formData.append('email', cleanEmail || 'Not provided');
            formData.append('serviceNeeded', serviceNeeded);
            formData.append('message', cleanMessage);
            if (selectedPhoto) {
              formData.append('photo', selectedPhoto);
            }
            return fetch('/', {
              method: 'POST',
              body: formData
            }).catch(() => undefined);
          })()
        : Promise.resolve();

      const compressedPhotoDataUrl = selectedPhoto
        ? await compressImageForLead(selectedPhoto)
        : undefined;

      // Save lead into Firebase Firestore central database & submit Netlify Form notification
      await Promise.all([
        addLead({
          type: 'residential',
          name: fullName.trim().slice(0, 120),
          phone: phone.trim().slice(0, 40),
          email: (cleanEmail || 'Not provided').slice(0, 160),
          serviceId: serviceNeeded.toLowerCase().replace(/\s+/g, '-').slice(0, 80),
          serviceName: serviceNeeded.slice(0, 120),
          details: (
            cleanMessage + (selectedPhoto ? ` [Attached photo: ${selectedPhoto.name}]` : '')
          ).slice(0, 3000),
          photoName: selectedPhoto ? selectedPhoto.name.slice(0, 200) : undefined,
          photoDataUrl: compressedPhotoDataUrl,
          source: 'web-form',
          status: 'New',
          notes: `Submitted via Contact / Free Estimate form. Phone: ${phone.trim()}.${cleanEmail ? ` Email: ${cleanEmail}.` : ''}`.slice(0, 400)
        }),
        netlifyPromise
      ]);

      setIsSubmitting(false);
      setSubmitted(true);
      isSubmittingRef.current = false;

      // Fire conversion ONLY once after submission succeeds
      if (!hasTrackedSubmissionRef.current) {
        hasTrackedSubmissionRef.current = true;
        trackGoogleAdsConversion();
      }
    } catch {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      setSubmitError('Unable to submit right now. Please try again or call 512-905-5823.');
    }
  };

  const handleReset = () => {
    isSubmittingRef.current = false;
    hasTrackedSubmissionRef.current = false;
    setSubmitted(false);
    setSubmitError('');
    setErrors({});
    setFullName('');
    setPhone('');
    setEmail('');
    setMessage('');
    removePhoto();
  };

  return (
    <section id="contact" className="py-16 sm:py-24 bg-[#FAF7F2] border-b border-[#E6DDD0] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F6EFE2] border border-[#E2CFAF] text-[#8A652E] text-xs font-bold uppercase tracking-wider mb-3.5">
            <Sparkles className="w-3.5 h-3.5 text-[#9A723A]" />
            <span>Fast, Free &amp; Transparent Estimates</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#2B1D16] tracking-tight leading-tight">
            Contact Us &amp;{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#8E6932] via-[#B48A4E] to-[#5C3D2E]">
              Get Your Free Estimate
            </span>
          </h2>

          <p className="mt-3.5 text-[#5A4639] text-base sm:text-lg leading-relaxed">
            Have questions or ready to renew your bathroom surfaces? Reach out directly or send us photos below for a fast, no-obligation quote.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          
          {/* Left Column: Direct Business Information & Contact Cards */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            <div className="bg-[#FFFDF9] rounded-3xl p-6 sm:p-8 text-[#2B1D16] shadow-sm border border-[#EAE1D3] space-y-6 flex-1">
              
              <div>
                <div className="p-3 rounded-2xl bg-[#F5EFE6] flex items-center justify-center border border-[#EAE1D3] shadow-2xs mb-5 max-w-[200px]">
                  <img
                    src={BRAND_ASSETS.logo}
                    alt="Crystal Refinishing Logo"
                    className="w-full h-auto object-contain"
                  />
                </div>
                <div className="inline-flex items-center gap-1.5 text-[#8A652E] text-xs font-extrabold uppercase tracking-wider mb-1">
                  <Droplets className="w-4 h-4 text-[#9A723A]" />
                  <span>Crystal Refinishing</span>
                </div>
                <h3 className="text-2xl sm:text-[26px] font-extrabold text-[#2B1D16] tracking-tight">
                  Austin, Texas
                </h3>
                <p className="text-sm text-[#5A4639] mt-1.5 leading-relaxed">
                  Serving Austin, Round Rock, Cedar Park, Pflugerville, and nearby Central Texas communities.
                </p>
              </div>

              {/* Direct Contacts */}
              <div className="space-y-3 pt-1">
                <span className="text-xs font-extrabold text-[#2B1D16] uppercase tracking-wider block">
                  Direct Contacts
                </span>

                {/* Primary Contact */}
                {hasPrimary && (
                  <div className="p-4 rounded-2xl bg-[#F5EFE6] border border-[#EAE1D3] hover:border-[#C49E62] transition-colors flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs text-[#6B574A] block font-medium">Primary Contact</span>
                      <strong className="text-base font-bold text-[#2B1D16]">{businessSettings.primaryContactName || 'Akbar'}</strong>
                    </div>
                    <a
                      href={`tel:${primaryPhoneRaw}`}
                      className="px-4 py-2.5 rounded-full bg-[#5C3D2E] hover:bg-[#462D21] text-[#FAF7F2] text-sm font-bold flex items-center gap-2 transition-colors shadow-xs shrink-0"
                    >
                      <Phone className="w-4 h-4 text-[#E6C994]" />
                      <span>{primaryPhone}</span>
                    </a>
                  </div>
                )}

                {/* Email */}
                <div className="p-4 rounded-2xl bg-[#F5EFE6] border border-[#EAE1D3] hover:border-[#C49E62] transition-colors flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-xs text-[#6B574A] block font-medium">Official Inquiries</span>
                    <strong className="text-sm sm:text-[15px] font-bold text-[#2B1D16] truncate block">
                      {businessSettings.email || BUSINESS_INFO.email}
                    </strong>
                  </div>
                  <a
                    href={`mailto:${businessSettings.email || BUSINESS_INFO.email}`}
                    className="px-4 py-2 rounded-full bg-[#F3ECE1] hover:bg-[#E7DAC6] text-[#2B1D16] border border-[#DFD2BE] text-sm font-bold flex items-center gap-1.5 transition-colors shrink-0"
                  >
                    <Mail className="w-4 h-4 text-[#8A652E]" />
                    <span>Email</span>
                  </a>
                </div>
              </div>

              {/* Operating hours & dispatch */}
              <div className="pt-4 border-t border-[#EAE1D3] text-sm text-[#4E3B30] space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[#9A723A] shrink-0" />
                  <span>{businessSettings.hours || 'Mon – Sun: 8:00 AM – 6:00 PM'}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-[#9A723A] shrink-0" />
                  <span>Austin Metro &amp; Surrounding Counties</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#5C3D2E] font-semibold">
                  <ShieldCheck className="w-4 h-4 text-[#9A723A] shrink-0" />
                  <span>Free, zero-pressure estimates</span>
                </div>
              </div>

            </div>

            {/* Why Send Photos Card */}
            <div className="bg-gradient-to-br from-[#FAF5EC] to-[#F3E9D8] rounded-2xl p-5 sm:p-6 border border-[#E2CFAF] flex items-start gap-3.5 text-sm text-[#4E3B30] shadow-2xs">
              <div className="w-9 h-9 rounded-xl bg-[#FFFDF9] border border-[#E2CFAF] flex items-center justify-center shrink-0 text-[#9A723A] shadow-2xs">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <strong className="text-[#2B1D16] font-extrabold text-sm sm:text-[15px] block mb-1">
                  Tip for Fastest Estimates
                </strong>
                <p className="text-[#5A4639] text-xs sm:text-sm leading-relaxed">
                  Attach a clear photo of your bathtub or bathroom surface condition. Our team will review it and send you an exact price range quickly.
                </p>
              </div>
            </div>

          </div>

          {/* Right Column: Elevated Free Estimate Request Form */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="bg-[#FFFDF9] rounded-3xl border border-[#EAE1D3] shadow-xl shadow-[#2B1D16]/5 overflow-hidden flex-1 flex flex-col">
              {/* Top Accent Bar */}
              <div className="h-1.5 bg-gradient-to-r from-[#2B1D16] via-[#8E6932] to-[#C49E62]" />

              <div className="p-6 sm:p-10 flex-1 flex flex-col justify-center">
                {submitted ? (
                  /* Confirmation State */
                  <div className="py-10 text-center space-y-6">
                    <div className="w-18 h-18 rounded-2xl bg-[#FAF5EC] text-[#9A723A] flex items-center justify-center mx-auto shadow-xs border border-[#E2CFAF]">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>

                    <div>
                      <h3 className="text-2xl sm:text-3xl font-extrabold text-[#2B1D16] tracking-tight">
                        Estimate Request Received!
                      </h3>
                      <p className="text-sm sm:text-base text-[#5A4639] mt-3 max-w-lg mx-auto leading-relaxed">
                        Thank you, <strong className="text-[#2B1D16]">{fullName}</strong>. We have received your request for <span className="text-[#8A652E] font-bold">{serviceNeeded}</span> and will reach out shortly at <span className="font-mono font-bold text-[#2B1D16]">{phone}</span>{email.trim() ? <> or <span className="font-semibold text-[#2B1D16]">{email.trim()}</span></> : null}.
                      </p>
                    </div>

                    {/* Immediate Action Button */}
                    {hasPrimary && (
                      <div className="bg-[#F5EFE6] rounded-2xl p-5 border border-[#EAE1D3] max-w-md mx-auto space-y-3">
                        <p className="text-sm text-[#5A4639] font-medium">
                          Need immediate assistance? Call or text us directly:
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3">
                          <a
                            href={`tel:${primaryPhoneRaw}`}
                            className="flex-1 py-3 px-4 bg-[#5C3D2E] hover:bg-[#462D21] text-[#FAF7F2] font-bold text-sm rounded-xl text-center shadow-xs transition-colors flex items-center justify-center gap-2"
                          >
                            <Phone className="w-4 h-4 text-[#E6C994]" />
                            <span>{businessSettings.primaryContactName || 'Akbar'}: {primaryPhone}</span>
                          </a>
                        </div>
                      </div>
                    )}

                    <div>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="text-sm font-bold text-[#8A652E] hover:underline cursor-pointer"
                      >
                        ← Submit another inquiry
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Main Estimate Form */
                  <form noValidate onSubmit={handleSubmit} className="space-y-6">
                    
                    <div className="border-b border-[#EAE1D3] pb-5">
                      <h3 className="text-2xl sm:text-[28px] font-extrabold text-[#2B1D16] tracking-tight leading-snug">
                        Request Your Free Refinishing Estimate
                      </h3>
                      <p className="text-sm sm:text-[15px] text-[#6B574A] mt-1.5 leading-relaxed">
                        No obligation, transparent upfront pricing, and a fast response from our Austin team.
                      </p>
                    </div>

                    {/* Row 1: Full Name & Phone Number */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-bold text-[#2B1D16] mb-2">
                          Full Name <span className="text-rose-600">*</span>
                        </label>
                        <div className="relative">
                          <User className="w-4 h-4 text-[#8A7668] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            ref={fullNameInputRef}
                            type="text"
                            value={fullName}
                            onChange={(e) => {
                              setFullName(e.target.value);
                              if (errors.fullName) setErrors(prev => ({ ...prev, fullName: '' }));
                              if (submitError) setSubmitError('');
                            }}
                            placeholder="John Smith"
                            className={`w-full pl-10 pr-4 py-3 sm:py-3.5 rounded-xl bg-[#FAF7F2] focus:bg-[#FFFDF9] border ${
                              errors.fullName
                                ? 'border-rose-500 ring-2 ring-rose-500/20'
                                : 'border-[#EAE1D3] hover:border-[#D4B98E] focus:border-[#9A723A] focus:ring-4 focus:ring-[#C49E62]/15'
                            } text-[15px] sm:text-base text-[#2B1D16] placeholder:text-[#9A8577] transition-all focus:outline-none`}
                          />
                        </div>
                        {errors.fullName && (
                          <p className="text-xs font-medium text-rose-600 mt-1.5 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {errors.fullName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-[#2B1D16] mb-2">
                          Phone Number <span className="text-rose-600">*</span>
                        </label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-[#8A7668] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            ref={phoneInputRef}
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            value={phone}
                            onChange={(e) => handlePhoneChange(e.target.value)}
                            placeholder="512-905-5823"
                            className={`w-full pl-10 pr-4 py-3 sm:py-3.5 rounded-xl bg-[#FAF7F2] focus:bg-[#FFFDF9] border ${
                              errors.phone
                                ? 'border-rose-500 ring-2 ring-rose-500/20'
                                : 'border-[#EAE1D3] hover:border-[#D4B98E] focus:border-[#9A723A] focus:ring-4 focus:ring-[#C49E62]/15'
                            } text-[15px] sm:text-base text-[#2B1D16] placeholder:text-[#9A8577] font-mono transition-all focus:outline-none`}
                          />
                        </div>
                        {errors.phone && (
                          <p className="text-xs font-medium text-rose-600 mt-1.5 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {errors.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Row 2: Email Address (Optional) & Service Needed */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-bold text-[#2B1D16] mb-2">
                          Email Address <span className="text-[#6B574A] font-normal text-xs">(optional)</span>
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-[#8A7668] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            ref={emailInputRef}
                            type="email"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              if (errors.email) setErrors(prev => ({ ...prev, email: '' }));
                              if (submitError) setSubmitError('');
                            }}
                            placeholder="john@example.com"
                            className={`w-full pl-10 pr-4 py-3 sm:py-3.5 rounded-xl bg-[#FAF7F2] focus:bg-[#FFFDF9] border ${
                              errors.email
                                ? 'border-rose-500 ring-2 ring-rose-500/20'
                                : 'border-[#EAE1D3] hover:border-[#D4B98E] focus:border-[#9A723A] focus:ring-4 focus:ring-[#C49E62]/15'
                            } text-[15px] sm:text-base text-[#2B1D16] placeholder:text-[#9A8577] transition-all focus:outline-none`}
                          />
                        </div>
                        {errors.email && (
                          <p className="text-xs font-medium text-rose-600 mt-1.5 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {errors.email}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-[#2B1D16] mb-2">
                          Service Needed <span className="text-rose-600">*</span>
                        </label>
                        <div className="relative">
                          <Wrench className="w-4 h-4 text-[#8A7668] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <select
                            value={serviceNeeded}
                            onChange={(e) => setServiceNeeded(e.target.value)}
                            className="w-full appearance-none pl-10 pr-10 py-3 sm:py-3.5 rounded-xl bg-[#FAF7F2] focus:bg-[#FFFDF9] border border-[#EAE1D3] hover:border-[#D4B98E] focus:border-[#9A723A] focus:ring-4 focus:ring-[#C49E62]/15 text-[15px] sm:text-base font-semibold text-[#2B1D16] transition-all focus:outline-none cursor-pointer"
                          >
                            <option value="Bathtub Refinishing">Bathtub Refinishing</option>
                            <option value="Shower Base Refinishing">Shower Base Refinishing</option>
                            <option value="Sink Refinishing">Sink Refinishing</option>
                            <option value="Countertop Refinishing">Countertop Refinishing</option>
                            <option value="Tile Refinishing">Tile Refinishing</option>
                            <option value="Chip Repair Service">Chip Repair Service</option>
                            <option value="Multiple Surfaces / Whole Bathroom">Multiple Surfaces / Whole Bathroom</option>
                          </select>
                          <ChevronDown className="w-4 h-4 text-[#8A7668] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                      </div>
                    </div>

                    {/* Message Field (Optional) */}
                    <div>
                      <label className="block text-sm font-bold text-[#2B1D16] mb-2">
                        Message / Surface Details <span className="text-[#6B574A] font-normal text-xs">(optional)</span>
                      </label>
                      <textarea
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Describe your surface (e.g. porcelain tub with chips near drain, yellowed shower base, sink, or tile surround)"
                        className="w-full px-4 py-3 sm:py-3.5 rounded-xl bg-[#FAF7F2] focus:bg-[#FFFDF9] border border-[#EAE1D3] hover:border-[#D4B98E] focus:border-[#9A723A] focus:ring-4 focus:ring-[#C49E62]/15 text-[15px] sm:text-base text-[#2B1D16] placeholder:text-[#9A8577] leading-relaxed transition-all focus:outline-none resize-y"
                      />
                    </div>

                    {/* Optional Photo Upload */}
                    <div>
                      <label className="block text-sm font-bold text-[#2B1D16] mb-2">
                        Photo Upload
                        <span className="text-[#6B574A] font-normal ml-1.5 text-xs sm:text-sm">(optional — helps us provide an exact quote)</span>
                      </label>

                      {photoPreview ? (
                        <div className="relative inline-flex items-center gap-3.5 p-3.5 bg-[#FAF5EC] rounded-2xl border border-[#E2CFAF] shadow-2xs">
                          <img
                            src={photoPreview}
                            alt="Surface Preview"
                            className="w-16 h-16 object-cover rounded-xl border border-[#EAE1D3]"
                          />
                          <div className="text-left pr-4">
                            <span className="text-sm font-bold text-[#2B1D16] block truncate max-w-[220px]">
                              {selectedPhoto?.name}
                            </span>
                            <span className="text-xs text-[#8A652E] font-semibold flex items-center gap-1 mt-0.5">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Ready for assessment
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={removePhoto}
                            className="p-1.5 rounded-full bg-[#FFFDF9] hover:bg-rose-50 text-[#6B574A] hover:text-rose-600 border border-[#EAE1D3] transition-colors cursor-pointer"
                            title="Remove photo"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div
                          onClick={() => fileInputRef.current?.click()}
                          className="border-2 border-dashed border-[#D8CBB8] hover:border-[#9A723A] rounded-2xl p-5 sm:p-6 text-center cursor-pointer bg-[#FAF7F2] hover:bg-[#F6EFE2]/60 transition-all group"
                        >
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoSelect}
                            className="hidden"
                          />
                          <div className="flex flex-col items-center gap-1.5 text-[#5A4639] group-hover:text-[#8A652E]">
                            <div className="w-11 h-11 rounded-full bg-[#FFFDF9] border border-[#EAE1D3] group-hover:border-[#E2CFAF] flex items-center justify-center shadow-2xs mb-1 transition-colors">
                              <UploadCloud className="w-5 h-5 text-[#8A7668] group-hover:text-[#9A723A] transition-colors" />
                            </div>
                            <span className="text-sm font-semibold">Click to upload photo of your tub, shower, or sink</span>
                            <span className="text-xs text-[#6B574A]">JPG, PNG, WebP up to 10MB</span>
                          </div>
                        </div>
                      )}
                      {errors.photo && (
                        <p className="text-xs font-medium text-rose-600 mt-1.5 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {errors.photo}
                        </p>
                      )}
                    </div>

                    {/* Visible Submit Error Banner */}
                    {submitError && (
                      <div
                        role="alert"
                        className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold flex items-center gap-2"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    {/* Prominent CTA Button */}
                    <div className="pt-1">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-4 px-6 rounded-2xl bg-[#5C3D2E] hover:bg-[#462D21] text-[#FAF7F2] font-extrabold text-base sm:text-[17px] tracking-wide shadow-lg shadow-[#2B1D16]/20 hover:shadow-xl active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                      >
                        {isSubmitting ? (
                          <>
                            <div className="w-5 h-5 border-2 border-[#FAF7F2] border-t-transparent rounded-full animate-spin" />
                            <span>Submitting Free Estimate Request...</span>
                          </>
                        ) : (
                          <>
                            <span>GET YOUR FREE ESTIMATE</span>
                            <Send className="w-4 h-4 text-[#E6C994]" />
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-xs sm:text-[13px] text-center text-[#6B574A]">
                      🔒 Your information is kept strictly private. No spam, ever.
                    </p>

                  </form>
                )}
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
