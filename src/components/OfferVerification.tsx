import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  FileText,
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
  Lock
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
const API_BASE_URL = 'https://offer-letter-app.onrender.com/api/v1/public/offers';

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

  const resultCardRef = useRef<HTMLDivElement | null>(null);

  // Check URL query parameters on mount (e.g., ?reference=... or ?ref=...)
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

  const getPdfPreviewUrl = (url: string) => {
    return url.includes('#') ? url : `${url}#toolbar=0&navpanes=0`;
  };

  // Status badge styling matching website palette
  const renderStatusBadge = (status?: string) => {
    const s = (status || '').toLowerCase();
    if (s === 'approved') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#777D45]/25 text-[#d7df9e] border border-[#777D45]/50">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Approved & Verified
        </span>
      );
    }
    if (s === 'sent') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FFC900]/20 text-[#FFC900] border border-[#FFC900]/40">
          <span className="w-2 h-2 rounded-full bg-[#FFC900]" />
          Sent to Candidate
        </span>
      );
    }
    if (s === 'draft') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white/80 border border-white/20">
          <span className="w-2 h-2 rounded-full bg-white/70" />
          Draft Under Review
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white/80 border border-white/20">
        <span className="w-2 h-2 rounded-full bg-white/60" />
        {status || 'Unknown Status'}
      </span>
    );
  };

  return (
    <div className={`w-full max-w-5xl mx-auto font-sans ${className}`}>

      {/* ========================================================================= */}
      {/* 1. EXECUTIVE VERIFICATION CONTAINER (WEBSITE EDITORIAL PALETTE)           */}
      {/* ========================================================================= */}
      <div className="bg-[#FFFDF8] border border-[#151515]/10 rounded-3xl shadow-xl overflow-hidden transition-all duration-300">

        {/* Top Header Strip */}
        <div className="bg-[#151515] text-white px-6 sm:px-10 py-8 relative overflow-hidden border-b border-[#FFC900]/20">
          {/* Subtle Gold Ambient Glow */}
          <div className="absolute top-0 right-1/4 w-80 h-40 bg-[#FFC900]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-8 -left-8 w-60 h-40 bg-[#777D45]/15 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 text-left">
              <div className="inline-flex items-center gap-2 mb-1">
                <span className="w-5 h-[1.5px] bg-[#FFC900]" />
                <span className="text-[11px] uppercase tracking-[0.25em] font-sans font-bold text-[#FFC900]">
                  Official Verification Registry
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
                Offer Letter &amp; Employment{' '}
                <span className="italic font-serif text-[#FFC900]">Document Lookup</span>
              </h2>
              <p className="text-sm text-white/75 max-w-2xl font-normal leading-relaxed">
                Validate authorized recruitment credentials, official offer letters, and certified records directly from our corporate registry.
              </p>
            </div>

            {/* Trust Seal Badge */}
            <div className="shrink-0 flex items-center gap-3 bg-white/5 border border-white/15 rounded-2xl px-4 py-3 backdrop-blur-sm">
              <Lock className="w-5 h-5 text-[#FFC900] shrink-0" />
              <div className="text-left text-xs">
                <span className="block font-semibold text-white">Verified Registry</span>
                <span className="text-[11px] text-white/65">Encrypted Lookup</span>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. SEARCH BAR & CONTROLS                                                  */}
        {/* ========================================================================= */}
        <div className="p-6 sm:p-10 bg-[#FAF4E7]/80 border-b border-[#151515]/10">
          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">

            <div className="relative flex flex-col sm:flex-row items-stretch gap-3">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#68645B]">
                  <Search className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  value={referenceInput}
                  onChange={handleInputChange}
                  placeholder="Enter Offer Letter Reference Number"
                  className="w-full pl-11 pr-10 py-3.5 text-sm sm:text-base font-mono font-medium uppercase tracking-wide bg-[#FFFDF8] border-2 border-[#151515]/15 rounded-xl shadow-xs text-[#151515] placeholder:normal-case placeholder:font-sans placeholder:text-[#68645B]/60 focus:outline-none focus:border-[#FFC900] focus:ring-4 focus:ring-[#FFC900]/20 transition-all"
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
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#68645B] hover:text-[#151515] cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#FFC900] hover:bg-[#EAB600] active:scale-[0.98] disabled:opacity-70 disabled:pointer-events-none text-[#151515] text-xs sm:text-sm font-sans font-bold uppercase tracking-wider rounded-xl shadow-sm transition-all cursor-pointer whitespace-nowrap"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 stroke-[2.25]" />
                    <span>Verify Reference</span>
                  </>
                )}
              </button>
            </div>

          </form>
        </div>

        {/* ========================================================================= */}
        {/* 3. LOADING & ERROR STATES                                                 */}
        {/* ========================================================================= */}
        <div className="p-6 sm:p-10 text-left bg-[#FFFDF8]">

          {/* Loading Indicator */}
          {isLoading && (
            <div className="py-16 flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-[#FAF4E7] border-t-[#FFC900] animate-spin" />
                <ShieldCheck className="w-6 h-6 text-[#151515] absolute inset-0 m-auto" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-serif font-bold text-[#151515]">
                  Querying Official Registry
                </h4>
                <p className="text-xs text-[#68645B] max-w-sm">
                  Validating document authenticity and reference integrity...
                </p>
              </div>
            </div>
          )}

          {/* Clean Alert Banner for Error or Not Found */}
          {error && !isLoading && (
            <div className="max-w-3xl mx-auto my-4 p-5 rounded-2xl bg-[#FAF4E7] border border-rose-300 shadow-xs">
              <div className="flex items-start gap-3.5">
                <div className="p-2 rounded-xl bg-rose-100 text-rose-700 shrink-0">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div className="flex-1 space-y-1.5 text-left">
                  <h4 className="text-sm font-serif font-bold text-[#151515]">
                    Verification Unsuccessful
                  </h4>
                  <p className="text-xs sm:text-sm text-rose-800 leading-relaxed">
                    {error}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-[#68645B]">
                    <span>• Double-check reference spelling and formatting</span>
                    <span>• Ensure all characters match your official reference code</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Prompt when empty */}
          {!isLoading && !error && !offerData && (
            <div className="py-12 px-4 max-w-xl mx-auto text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FAF4E7] border border-[#151515]/10 flex items-center justify-center text-[#EAB600]">
                <FileCheck className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-serif font-bold text-[#151515]">
                Ready to Verify
              </h3>
              <p className="text-xs sm:text-sm text-[#68645B] leading-relaxed">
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
              <div className="p-6 sm:p-8 rounded-3xl bg-[#151515] text-white shadow-xl relative overflow-hidden border border-[#151515]">

                {/* Background accents */}
                <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-64 h-64 bg-[#FFC900]/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">

                  {/* Left: Verified Badge + Reference */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/35">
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
                        className="p-2 rounded-xl bg-white/10 hover:bg-[#FFC900] hover:text-[#151515] text-white transition-colors cursor-pointer"
                        title="Copy Reference"
                      >
                        {copied ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-white/70 font-sans">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#FFC900]" />
                        <span>Issued / Created: {formatDate(offerData.createdAt)}</span>
                      </span>
                      {offerData._id && (
                        <span className="font-mono text-[11px] text-white/55">
                          ID: {offerData._id.slice(0, 10)}...
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right: Preview Action */}
                  {offerData.file?.url && (
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setIsFullscreenModalOpen(true)}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFC900] hover:bg-[#EAB600] text-[#151515] text-xs font-sans font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
                        title="Expand Preview"
                      >
                        <Maximize2 className="w-4 h-4" />
                        <span>Fullscreen Preview</span>
                      </button>
                    </div>
                  )}

                </div>
              </div>

              {/* Grid: Company Details + Document Meta */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">

                {/* Company Details (6 cols) */}
                <div className="md:col-span-6 p-6 rounded-2xl bg-[#FAF4E7]/70 border border-[#151515]/10 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#151515]/10">
                    <h4 className="text-xs uppercase tracking-wider font-bold text-[#68645B] flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#EAB600]" />
                      Issuing Entity Details
                    </h4>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#151515] text-[#FFC900]">
                      Verified Issuer
                    </span>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="text-xs text-[#68645B] block">Organization Name</span>
                      <p className="font-serif font-bold text-[#151515] text-lg">
                        {offerData.company?.name || 'Authorized Corporate Sponsor'}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {offerData.company?.email && (
                        <div className="space-y-0.5">
                          <span className="text-xs text-[#68645B] flex items-center gap-1">
                            <Mail className="w-3 h-3 text-[#EAB600]" />
                            Email Contact
                          </span>
                          <a
                            href={`mailto:${offerData.company.email}`}
                            className="text-xs font-semibold text-[#151515] hover:text-[#EAB600] hover:underline break-all transition-colors"
                          >
                            {offerData.company.email}
                          </a>
                        </div>
                      )}

                      {offerData.company?.phone && (
                        <div className="space-y-0.5">
                          <span className="text-xs text-[#68645B] flex items-center gap-1">
                            <Phone className="w-3 h-3 text-[#EAB600]" />
                            Direct Phone
                          </span>
                          <a
                            href={`tel:${offerData.company.phone}`}
                            className="text-xs font-semibold text-[#151515] hover:text-[#EAB600] hover:underline transition-colors"
                          >
                            {offerData.company.phone}
                          </a>
                        </div>
                      )}
                    </div>

                    {offerData.company?._id && (
                      <div className="pt-2 text-xs text-[#68645B]">
                        <span className="block font-mono text-[11px] text-[#68645B]/80">
                          Company Reference ID: {offerData.company._id}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Document Information (6 cols) */}
                <div className="md:col-span-6 p-6 rounded-2xl bg-[#FAF4E7]/70 border border-[#151515]/10 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#151515]/10">
                    <h4 className="text-xs uppercase tracking-wider font-bold text-[#68645B] flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#EAB600]" />
                      Document Metadata
                    </h4>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#777D45]/15 text-[#777D45] border border-[#777D45]/30">
                      Signature Intact
                    </span>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div>
                        <span className="text-xs text-[#68645B] block">File Size</span>
                        <p className="text-xs font-mono font-semibold text-[#151515]">
                          {formatFileSize(offerData.file?.size) || 'Standard Cloud Document'}
                        </p>
                      </div>

                      <div>
                        <span className="text-xs text-[#68645B] block">Format Type</span>
                        <p className="text-xs font-mono font-semibold uppercase text-[#151515]">
                          {offerData.file?.format || (isPdfFile(offerData.file?.url) ? 'PDF' : 'IMAGE')}
                        </p>
                      </div>
                    </div>

                    {offerData.notes && (
                      <div className="pt-2 border-t border-[#151515]/10">
                        <span className="text-xs text-[#68645B] block">Official Registry Notes</span>
                        <p className="text-xs text-[#151515] italic mt-0.5">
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
                    <FileCheck className="w-5 h-5 text-[#EAB600]" />
                    <h4 className="text-lg font-serif font-bold text-[#151515]">
                      Certified Document Preview
                    </h4>
                  </div>
                </div>

                {offerData.file?.url ? (
                  <div className="rounded-2xl border border-[#151515]/15 bg-[#FAF4E7] p-2 sm:p-4 shadow-inner">
                    {/* CASE 1: PDF Viewer */}
                    {isPdfFile(offerData.file.url, offerData.file.format) ? (
                      <div className="w-full flex flex-col space-y-3">
                        <iframe
                          src={getPdfPreviewUrl(offerData.file.url)}
                          className="w-full h-[600px] rounded-xl border border-[#151515]/15 bg-white"
                          title={`Verified Document - ${offerData.reference}`}
                        />
                        <div className="flex items-center justify-between px-2 text-xs text-[#68645B]">
                          <span>Embedded PDF preview active</span>
                          <button
                            type="button"
                            onClick={() => setIsFullscreenModalOpen(true)}
                            className="text-[#151515] hover:text-[#EAB600] font-bold uppercase tracking-wider text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                            <span>Expand Preview</span>
                          </button>
                        </div>
                      </div>
                    ) : isImageFile(offerData.file.url, offerData.file.format) ? (
                      /* CASE 2: Image Preview */
                      <div className="w-full flex flex-col items-center justify-center p-4">
                        <img
                          src={offerData.file.url}
                          alt={`Offer Document ${offerData.reference}`}
                          className="max-h-[600px] object-contain mx-auto rounded-xl shadow-lg border border-[#151515]/10"
                        />
                        <p className="mt-3 text-xs text-[#68645B]">
                          High-resolution document scan
                        </p>
                      </div>
                    ) : (
                      /* CASE 3: Fallback Viewer */
                      <div className="py-16 flex flex-col items-center justify-center text-center space-y-3">
                        <div className="w-16 h-16 rounded-2xl bg-[#FFFDF8] border border-[#151515]/10 text-[#EAB600] flex items-center justify-center">
                          <FileText className="w-8 h-8" />
                        </div>
                        <div className="space-y-1">
                          <h5 className="font-serif font-bold text-[#151515] text-base">
                            Verified Record Attached
                          </h5>
                          <p className="text-xs text-[#68645B] max-w-sm">
                            This document format cannot be rendered in the inline previewer. Contact the issuing organization for a viewable copy.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-8 text-center bg-[#FAF4E7]/60 rounded-xl border border-[#151515]/10 text-xs text-[#68645B]">
                    No previewable document attached to this verified record.
                  </div>
                )}
              </div>

              {/* Verified Security Notice Footer */}
              <div className="p-4 rounded-xl bg-[#FAF4E7] border border-[#151515]/10 flex items-center gap-3 text-xs text-[#68645B]">
                <ShieldCheck className="w-4 h-4 text-[#777D45] shrink-0" />
                <span>
                  This record is registered with official verification. Any unauthorized alteration renders this credential null and void.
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
        <div className="fixed inset-0 z-50 bg-[#151515]/90 backdrop-blur-md flex flex-col p-4 sm:p-6 animate-fadeIn">
          <div className="flex items-center justify-between text-white pb-3 border-b border-white/15">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#FFC900]" />
              <span className="font-mono font-bold text-sm sm:text-base">{offerData.reference}</span>
              <span className="text-xs text-white/65">Fullscreen Document Viewer</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsFullscreenModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-[#FFC900] hover:text-[#151515] text-white transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 mt-4 overflow-hidden rounded-2xl bg-[#151515] border border-white/10 flex items-center justify-center">
            {isPdfFile(offerData.file.url, offerData.file.format) ? (
              <iframe
                src={getPdfPreviewUrl(offerData.file.url)}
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
