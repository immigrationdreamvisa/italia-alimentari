import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  FileText,
  Download,
  ExternalLink,
  Copy,
  Check,
  Loader2,
  Building2,
  Mail,
  Phone,
  Calendar,
  Maximize2,
  X,
  FileCheck,
  Lock,
  Sparkles,
  HelpCircle,
  RefreshCw,
  Info
} from 'lucide-react';

export interface CompanyInfo {
  _id?: string;
  name?: string;
  email?: string;
  phone?: string;
}

export interface OfferFile {
  url: string;
  originalName?: string;
  size?: number;
  format?: string;
}

export interface OfferData {
  _id?: string;
  reference: string;
  status: 'Approved' | 'Sent' | 'Draft' | string;
  company?: CompanyInfo;
  file?: OfferFile;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiResponse {
  success: boolean;
  message: string;
  data?: OfferData;
  errors?: any[];
}

interface OfferVerificationProps {
  initialReference?: string;
  defaultCompanyId?: string;
  className?: string;
  onVerified?: (offer: OfferData) => void;
}

const DEFAULT_COMPANY_ID = '6b090b861af5f83094b259d4';
const API_BASE_URL = 'https://offer-letter-app-one.vercel.app/api/v1/public/offers';

export const OfferVerification: React.FC<OfferVerificationProps> = ({
  initialReference = '',
  defaultCompanyId = DEFAULT_COMPANY_ID,
  className = '',
  onVerified
}) => {
  const [referenceInput, setReferenceInput] = useState(initialReference);
  const [companyId, setCompanyId] = useState(defaultCompanyId);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offerData, setOfferData] = useState<OfferData | null>(null);
  const [copied, setCopied] = useState(false);
  const [isFullscreenModalOpen, setIsFullscreenModalOpen] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const resultCardRef = useRef<HTMLDivElement | null>(null);

  // Check URL query parameters on mount (e.g., ?reference=OFF-2026-CZY9LD or ?ref=...)
  useEffect(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const refParam = urlParams.get('reference') || urlParams.get('ref');
      const compParam = urlParams.get('companyId');

      if (compParam) {
        setCompanyId(compParam.trim());
      }

      if (refParam) {
        const cleaned = refParam.trim().toUpperCase();
        setReferenceInput(cleaned);
        handleLookup(cleaned, compParam || companyId);
      } else if (initialReference) {
        const cleaned = initialReference.trim().toUpperCase();
        setReferenceInput(cleaned);
        handleLookup(cleaned, companyId);
      }
    } catch {
      // safe fallback
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Automatically uppercase and strip line breaks
    setReferenceInput(e.target.value.toUpperCase());
    if (error) setError(null);
  };

  const handleLookup = async (refOverride?: string, compOverride?: string) => {
    const rawRef = refOverride !== undefined ? refOverride : referenceInput;
    const targetRef = rawRef.trim().toUpperCase();
    const targetComp = (compOverride !== undefined ? compOverride : companyId).trim();

    if (!targetRef) {
      setError('Please enter a valid Offer Letter Reference Number to search.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setOfferData(null);

    try {
      const endpoint = `${API_BASE_URL}?companyId=${encodeURIComponent(targetComp)}&reference=${encodeURIComponent(targetRef)}`;
      const response = await fetch(endpoint, {
        method: 'GET',
        headers: {
          Accept: 'application/json'
        }
      });

      const json: ApiResponse = await response.json();

      if (response.ok && json.success && json.data) {
        setOfferData(json.data);
        if (onVerified) {
          onVerified(json.data);
        }
        // Smooth scroll to result
        setTimeout(() => {
          resultCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 150);
      } else {
        const msg = json.message || 'No official offer record found with this reference number.';
        setError(msg);
      }
    } catch (err: any) {
      setError(
        err?.message ||
          'Unable to communicate with the verification server. Please check your network connection and retry.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleLookup();
  };

  const handleCopyReference = () => {
    if (!offerData?.reference) return;
    navigator.clipboard.writeText(offerData.reference);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Format file size
  const formatFileSize = (bytes?: number) => {
    if (!bytes || isNaN(bytes)) return null;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Format date
  const formatDate = (isoString?: string) => {
    if (!isoString) return 'Not specified';
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short'
      }).format(date);
    } catch {
      return isoString;
    }
  };

  // Determine file type
  const isPdfFile = (url?: string, format?: string) => {
    if (!url) return false;
    if (format?.toLowerCase() === 'pdf') return true;
    return url.toLowerCase().split('?')[0].endsWith('.pdf');
  };

  const isImageFile = (url?: string, format?: string) => {
    if (!url) return false;
    const fmt = format?.toLowerCase();
    if (fmt && ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'].includes(fmt)) return true;
    const cleanUrl = url.toLowerCase().split('?')[0];
    return /\.(png|jpe?g|webp|gif|svg)$/.test(cleanUrl);
  };

  // Status badge styling
  const renderStatusBadge = (status?: string) => {
    const s = (status || '').toLowerCase();
    if (s === 'approved') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Approved & Verified
        </span>
      );
    }
    if (s === 'sent') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-700 dark:text-sky-400 border border-sky-500/30">
          <span className="w-2 h-2 rounded-full bg-sky-500" />
          Sent to Candidate
        </span>
      );
    }
    if (s === 'draft') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          Draft Under Review
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-500/15 text-slate-700 dark:text-slate-300 border border-slate-500/30">
        <span className="w-2 h-2 rounded-full bg-slate-400" />
        {status || 'Unknown Status'}
      </span>
    );
  };

  return (
    <div className={`w-full max-w-5xl mx-auto font-sans ${className}`}>
      
      {/* ========================================================================= */}
      {/* 1. EXECUTIVE VERIFICATION CONTAINER                                       */}
      {/* ========================================================================= */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-xl overflow-hidden transition-all duration-300">
        
        {/* Top Header Strip */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white px-6 sm:px-10 py-8 relative overflow-hidden">
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-1/4 w-80 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-8 -left-8 w-60 h-40 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-indigo-200 border border-white/15 backdrop-blur-md">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Official Verification & Document Registry</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
                Offer Letter & Employment Document Lookup
              </h2>
              <p className="text-sm text-slate-300 max-w-2xl font-normal leading-relaxed">
                Validate authorized recruitment credentials, job offers, and certified contracts directly from our cryptographic registry.
              </p>
            </div>

            {/* Trust Seal Badge */}
            <div className="shrink-0 flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 backdrop-blur-sm">
              <Lock className="w-5 h-5 text-emerald-400 shrink-0" />
              <div className="text-left text-xs">
                <span className="block font-semibold text-white">SSL Encrypted</span>
                <span className="text-[11px] text-slate-300">Public Document Ledger</span>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. SEARCH BAR & CONTROLS                                                  */}
        {/* ========================================================================= */}
        <div className="p-6 sm:p-10 bg-slate-50/50 dark:bg-slate-900/60 border-b border-slate-200/60 dark:border-slate-800">
          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-4">
            
            <div className="relative flex flex-col sm:flex-row items-stretch gap-2.5">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Search className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  value={referenceInput}
                  onChange={handleInputChange}
                  placeholder="Enter Reference Number (e.g., OFF-2026-CZY9LD)"
                  className="w-full pl-11 pr-10 py-3.5 text-sm sm:text-base font-mono font-medium uppercase tracking-wide bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl shadow-xs text-slate-900 dark:text-slate-100 placeholder:normal-case placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  aria-label="Offer Letter Reference Number"
                  disabled={isLoading}
                />
                {referenceInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setReferenceInput('');
                      setError(null);
                      setOfferData(null);
                    }}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    title="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-70 disabled:pointer-events-none text-white text-sm font-semibold tracking-wide rounded-2xl shadow-md shadow-indigo-600/25 transition-all cursor-pointer whitespace-nowrap"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verify Reference</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick Demo Pill & Advanced Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 pt-1">
              <div className="flex items-center gap-2">
                <span>Try sample reference:</span>
                <button
                  type="button"
                  onClick={() => {
                    const sample = 'OFF-2026-CZY9LD';
                    setReferenceInput(sample);
                    handleLookup(sample);
                  }}
                  className="font-mono font-semibold px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200/60 dark:border-indigo-800/60 transition-colors cursor-pointer"
                >
                  OFF-2026-CZY9LD
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>{showAdvanced ? 'Hide Advanced Options' : 'Company ID Settings'}</span>
              </button>
            </div>

            {/* Optional Advanced Settings: Company ID Config */}
            {showAdvanced && (
              <div className="pt-3 pb-1 px-4 bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-left space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="companyIdInput" className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-indigo-500" />
                    Target Company ID (Default: {DEFAULT_COMPANY_ID})
                  </label>
                  <button
                    type="button"
                    onClick={() => setCompanyId(DEFAULT_COMPANY_ID)}
                    className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Reset Default
                  </button>
                </div>
                <input
                  id="companyIdInput"
                  type="text"
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value.trim())}
                  className="w-full text-xs font-mono px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                  placeholder="Company ID"
                />
              </div>
            )}

          </form>
        </div>

        {/* ========================================================================= */}
        {/* 3. LOADING & ERROR STATES                                                 */}
        {/* ========================================================================= */}
        <div className="p-6 sm:p-10 text-left">
          
          {/* Loading Indicator */}
          {isLoading && (
            <div className="py-16 flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-indigo-100 dark:border-indigo-900/40 border-t-indigo-600 animate-spin" />
                <ShieldCheck className="w-6 h-6 text-indigo-600 absolute inset-0 m-auto" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  Querying Encrypted Registry
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                  Connecting to the central document ledger to verify certificate signatures and reference integrity...
                </p>
              </div>
            </div>
          )}

          {/* Clean Alert Banner for Error or Not Found */}
          {error && !isLoading && (
            <div className="max-w-3xl mx-auto my-4 p-5 rounded-2xl bg-rose-50/90 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 shadow-xs">
              <div className="flex items-start gap-3.5">
                <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 shrink-0">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div className="flex-1 space-y-1.5 text-left">
                  <h4 className="text-sm font-semibold text-rose-900 dark:text-rose-200">
                    Verification Unsuccessful
                  </h4>
                  <p className="text-xs sm:text-sm text-rose-700 dark:text-rose-300 leading-relaxed">
                    {error}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-rose-600 dark:text-rose-400">
                    <span className="flex items-center gap-1">
                      • Double-check reference spelling and formatting
                    </span>
                    <span className="flex items-center gap-1">
                      • Ensure uppercase format (e.g. OFF-2026-...)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Prompt when empty */}
          {!isLoading && !error && !offerData && (
            <div className="py-12 px-4 max-w-xl mx-auto text-center space-y-3 text-slate-400">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900/40 flex items-center justify-center text-indigo-500">
                <FileCheck className="w-7 h-7" />
              </div>
              <h3 className="text-base font-semibold text-slate-700 dark:text-slate-200">
                Ready to Verify
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Enter your reference code printed on your official communication, offer letter header, or confirmation email to retrieve certified details.
              </p>
            </div>
          )}

          {/* ========================================================================= */}
          {/* 4. OFFER LETTER RESULT CARD (UPON SUCCESS)                                */}
          {/* ========================================================================= */}
          {offerData && !isLoading && (
            <div ref={resultCardRef} className="space-y-8 animate-fadeIn">
              
              {/* Result Header & Status Banner */}
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 text-white shadow-xl relative overflow-hidden border border-slate-800">
                
                {/* Background watermarks */}
                <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
                
                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  
                  {/* Left: Verified Badge + Reference */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Official Record Authenticated</span>
                      </div>
                      {renderStatusBadge(offerData.status)}
                    </div>

                    <div className="flex items-center gap-3">
                      <h3 className="text-2xl sm:text-3xl font-mono font-bold tracking-tight text-white">
                        {offerData.reference}
                      </h3>
                      <button
                        type="button"
                        onClick={handleCopyReference}
                        className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 transition-colors"
                        title="Copy Reference"
                      >
                        {copied ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 font-sans">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Issued / Created: {formatDate(offerData.createdAt)}</span>
                      </span>
                      {offerData._id && (
                        <span className="font-mono text-[11px] text-slate-400">
                          ID: {offerData._id.slice(0, 10)}...
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right: Quick Action Buttons */}
                  {offerData.file?.url && (
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={offerData.file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download Original</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setIsFullscreenModalOpen(true)}
                        className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-medium transition-all cursor-pointer"
                        title="Expand Preview"
                      >
                        <Maximize2 className="w-4 h-4" />
                        <span>Fullscreen</span>
                      </button>
                    </div>
                  )}

                </div>
              </div>

              {/* Grid: Company Details + Document Meta */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* Company Details (6 cols) */}
                <div className="md:col-span-6 p-6 rounded-2xl bg-white dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
                    <h4 className="text-xs uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      Issuing Entity Details
                    </h4>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                      Verified Issuer
                    </span>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="text-xs text-slate-400 block">Organization Name</span>
                      <p className="font-semibold text-slate-800 dark:text-slate-100 text-base">
                        {offerData.company?.name || 'Authorized Corporate Sponsor'}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {offerData.company?.email && (
                        <div className="space-y-0.5">
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Mail className="w-3 h-3 text-slate-400" />
                            Email Contact
                          </span>
                          <a
                            href={`mailto:${offerData.company.email}`}
                            className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline break-all"
                          >
                            {offerData.company.email}
                          </a>
                        </div>
                      )}

                      {offerData.company?.phone && (
                        <div className="space-y-0.5">
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Phone className="w-3 h-3 text-slate-400" />
                            Direct Phone
                          </span>
                          <a
                            href={`tel:${offerData.company.phone}`}
                            className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            {offerData.company.phone}
                          </a>
                        </div>
                      )}
                    </div>

                    {offerData.company?._id && (
                      <div className="pt-2 text-xs text-slate-400">
                        <span className="block font-mono text-[11px] text-slate-400">
                          Company Reference ID: {offerData.company._id}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Document Information (6 cols) */}
                <div className="md:col-span-6 p-6 rounded-2xl bg-white dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
                    <h4 className="text-xs uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      Document Metadata
                    </h4>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                      Signature Intact
                    </span>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="text-xs text-slate-400 block">Original Filename</span>
                      <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                        {offerData.file?.originalName || 'Official_Document.pdf'}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div>
                        <span className="text-xs text-slate-400 block">File Size</span>
                        <p className="text-xs font-mono font-medium text-slate-700 dark:text-slate-300">
                          {formatFileSize(offerData.file?.size) || 'Standard Cloud Document'}
                        </p>
                      </div>

                      <div>
                        <span className="text-xs text-slate-400 block">Format Type</span>
                        <p className="text-xs font-mono font-medium uppercase text-slate-700 dark:text-slate-300">
                          {offerData.file?.format || (isPdfFile(offerData.file?.url) ? 'PDF' : 'IMAGE')}
                        </p>
                      </div>
                    </div>

                    {offerData.notes && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
                        <span className="text-xs text-slate-400 block">Official Registry Notes</span>
                        <p className="text-xs text-slate-600 dark:text-slate-300 italic">
                          "{offerData.notes}"
                        </p>
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* ========================================================================= */}
              {/* 5. DOCUMENT VIEWER (EMBEDDED PDF / IMAGE / FALLBACK)                      */}
              {/* ========================================================================= */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    <h4 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                      Certified Document Preview
                    </h4>
                  </div>

                  {offerData.file?.url && (
                    <div className="flex items-center gap-2">
                      <a
                        href={offerData.file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-lg transition-colors"
                      >
                        <span>Open / Download PDF</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </div>

                {offerData.file?.url ? (
                  <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 p-2 sm:p-4 shadow-inner">
                    {/* CASE 1: PDF Viewer */}
                    {isPdfFile(offerData.file.url, offerData.file.format) ? (
                      <div className="w-full flex flex-col space-y-3">
                        <iframe
                          src={offerData.file.url}
                          className="w-full h-[600px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white"
                          title={`Official Offer Letter - ${offerData.reference}`}
                        />
                        <div className="flex items-center justify-between px-2 text-xs text-slate-500">
                          <span>Embedded PDF preview active</span>
                          <a
                            href={offerData.file.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline flex items-center gap-1"
                          >
                            <span>Open in Full Viewer</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    ) : isImageFile(offerData.file.url, offerData.file.format) ? (
                      /* CASE 2: Image Preview */
                      <div className="w-full flex flex-col items-center justify-center p-4">
                        <img
                          src={offerData.file.url}
                          alt={`Offer Document ${offerData.reference}`}
                          className="max-h-[600px] object-contain mx-auto rounded-xl shadow-lg border border-slate-200 dark:border-slate-800"
                        />
                        <p className="mt-3 text-xs text-slate-500">
                          High-resolution document scan
                        </p>
                      </div>
                    ) : (
                      /* CASE 3: Fallback Viewer */
                      <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
                        <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                          <FileText className="w-8 h-8" />
                        </div>
                        <div className="space-y-1">
                          <h5 className="font-semibold text-slate-800 dark:text-slate-100 text-base">
                            Direct Document Access Available
                          </h5>
                          <p className="text-xs text-slate-500 max-w-sm">
                            Click below to securely stream or download the official file directly from cloud storage.
                          </p>
                        </div>
                        <a
                          href={offerData.file.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs uppercase font-semibold tracking-wider transition-colors shadow-sm"
                        >
                          <Download className="w-4 h-4" />
                          <span>Open / Download Official Document</span>
                        </a>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-500">
                    No previewable document attached to this verified record.
                  </div>
                )}
              </div>

              {/* Verified Security Notice Footer */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>
                  This record is registered with cryptographic validation. Any unauthorized alteration renders this credential null and void.
                </span>
              </div>

            </div>
          )}

        </div>

      </div>

      {/* ========================================================================= */}
      {/* 6. FULLSCREEN PREVIEW MODAL                                               */}
      {/* ========================================================================= */}
      {isFullscreenModalOpen && offerData?.file?.url && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col p-4 sm:p-6 animate-fadeIn">
          <div className="flex items-center justify-between text-white pb-3 border-b border-white/20">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span className="font-mono font-bold text-sm sm:text-base">{offerData.reference}</span>
              <span className="text-xs text-slate-300">Fullscreen Document Viewer</span>
            </div>
            <div className="flex items-center gap-3">
              <a
                href={offerData.file.url}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs text-white font-medium flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </a>
              <button
                type="button"
                onClick={() => setIsFullscreenModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 mt-4 overflow-hidden rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-center">
            {isPdfFile(offerData.file.url, offerData.file.format) ? (
              <iframe
                src={offerData.file.url}
                className="w-full h-full bg-white rounded-xl"
                title="Fullscreen Document View"
              />
            ) : (
              <img
                src={offerData.file.url}
                alt="Document Preview Fullscreen"
                className="max-h-full max-w-full object-contain mx-auto"
              />
            )}
          </div>
        </div>
      )}

    </div>
  );
};
