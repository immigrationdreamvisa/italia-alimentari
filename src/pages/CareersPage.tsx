import React, { useState } from 'react';
import {
  Briefcase,
  ShieldCheck,
  CheckCircle2,
  Users,
  Award,
  GraduationCap,
  HeartHandshake,
  MapPin,
  Clock,
  ArrowRight,
  FileCheck,
  Building2,
  Sparkles,
  Send,
  X,
  Search,
  ChevronRight
} from 'lucide-react';
import { OfferVerification } from '../components/OfferVerification';

interface JobPosition {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  description: string;
  requirements: string[];
  featured?: boolean;
}

interface CareersPageProps {
  currentLanguage?: string;
  onOpenContact?: (tab?: string) => void;
}

export const CareersPage: React.FC<CareersPageProps> = ({
  currentLanguage = 'EN',
  onOpenContact
}) => {
  const [selectedDepartment, setSelectedDepartment] = useState<string>('All');
  const [jobSearch, setJobSearch] = useState<string>('');
  const [selectedJob, setSelectedJob] = useState<JobPosition | null>(null);
  const [applicationModalOpen, setApplicationModalOpen] = useState(false);
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);

  // Application form state
  const [applicantData, setApplicantData] = useState({
    name: '',
    email: '',
    phone: '',
    experience: '3-5 years',
    message: ''
  });

  const jobOpenings: JobPosition[] = [
    {
      id: 'JOB-2026-QA01',
      title: 'Senior Food Quality & IFS/BRC Assurance Specialist',
      department: 'Quality & Safety',
      location: 'Gazoldo degli Ippoliti (Mantova)',
      type: 'Full-time · Permanent',
      description:
        'Oversee high-throughput cleanroom slicing quality protocols, microbiological sampling, and lead external international audits (BRC, IFS, USDA).',
      requirements: [
        'Degree in Food Science, Microbiology, or related discipline',
        '3+ years experience with IFS / BRC Food standards in cured meat processing',
        'Fluent in Italian & professional working proficiency in English'
      ],
      featured: true
    },
    {
      id: 'JOB-2026-PR02',
      title: 'Artisan Curing & Production Process Master',
      department: 'Production & Plant',
      location: 'Busseto (Parma)',
      type: 'Full-time · Permanent',
      description:
        'Coordinate the artisanal steaming and slow curing cellars of Gran Ibis Mortadella and traditional Emilian charcuterie, blending heritage craftsmanship with automated precision.',
      requirements: [
        '5+ years hands-on experience in meat curing, seasoning, or food manufacturing',
        'Deep knowledge of HACCP, seasoning parameters, temperature & humidity control',
        'Strong leadership and team mentorship skills'
      ]
    },
    {
      id: 'JOB-2026-SL03',
      title: 'International Key Account Manager - Northern Europe',
      department: 'Sales & International Trade',
      location: 'Milan / Hybrid',
      type: 'Full-time · Permanent',
      description:
        'Drive private label and brand distribution across top-tier European grocery retailers, developing customized charcuterie pre-sliced tray assortments.',
      requirements: [
        'Proven track record in FMCG / Food export sales across DACH or Nordic markets',
        'Fluency in English & German or French is highly desirable',
        'Ability to travel frequently across key retail accounts'
      ],
      featured: true
    },
    {
      id: 'JOB-2026-SC04',
      title: 'Cold-Chain Supply Chain & Logistics Coordinator',
      department: 'Supply Chain',
      location: 'Gazoldo degli Ippoliti (Mantova)',
      type: 'Full-time · Permanent',
      description:
        'Manage temperature-controlled distribution flows from our 4 Italian facilities across 50 international destinations with zero cold-chain disruption.',
      requirements: [
        'Experience in temperature-controlled perishables logistics',
        'Proficiency in SAP and automated warehouse management systems',
        'Strong problem-solving and vendor coordination capability'
      ]
    },
    {
      id: 'JOB-2026-RD05',
      title: 'Sustainable Packaging R&D Engineer',
      department: 'R&D & Innovation',
      location: 'Gazoldo degli Ippoliti (Mantova)',
      type: 'Full-time · Permanent',
      description:
        'Pioneer the next generation of eco-friendly, recyclable paper-based trays and high-barrier biodegradable films while preserving shelf life and freshness.',
      requirements: [
        'Background in Materials Engineering, Food Packaging, or Industrial Chemistry',
        'Experience testing modified atmosphere packaging (MAP) barrier properties',
        'Passion for circular economy and sustainability innovation'
      ]
    },
    {
      id: 'JOB-2026-HR06',
      title: 'Talent Acquisition & Employee Development Partner',
      department: 'Human Resources',
      location: 'Busseto (Parma)',
      type: 'Full-time · Permanent',
      description:
        'Shape our recruitment journey, coordinate candidate verification, and spearhead the Italia Alimentari Academy for artisan apprenticeships.',
      requirements: [
        'Experience in corporate talent acquisition within manufacturing or food industry',
        'Strong interpersonal skills and employer branding mindset',
        'Knowledge of Italian employment contracts and talent development frameworks'
      ]
    }
  ];

  const departments = ['All', 'Quality & Safety', 'Production & Plant', 'Sales & International Trade', 'Supply Chain', 'R&D & Innovation', 'Human Resources'];

  const filteredJobs = jobOpenings.filter((job) => {
    const matchesDept = selectedDepartment === 'All' || job.department === selectedDepartment;
    const matchesSearch =
      job.title.toLowerCase().includes(jobSearch.toLowerCase()) ||
      job.location.toLowerCase().includes(jobSearch.toLowerCase()) ||
      job.description.toLowerCase().includes(jobSearch.toLowerCase());
    return matchesDept && matchesSearch;
  });

  const handleApplyClick = (job: JobPosition) => {
    setSelectedJob(job);
    setApplicationSubmitted(false);
    setApplicationModalOpen(true);
  };

  const handleApplicationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setApplicationSubmitted(true);
    setTimeout(() => {
      // auto reset after delay
    }, 4000);
  };

  const scrollToVerification = () => {
    const el = document.getElementById('offer-verification');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToJobs = () => {
    const el = document.getElementById('open-positions');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="pt-24 pb-28 bg-[#FFFDF8] text-slate-900 font-sans text-left">
      
      {/* ========================================================================= */}
      {/* 1. HERO SECTION                                                           */}
      {/* ========================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FAF4E7] via-[#FFFDF8] to-[#FFFDF8] py-16 sm:py-24 border-b border-[#151515]/10">
        
        {/* Decorative ambient elements */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#FFC900]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-72 h-72 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
          
          <div className="max-w-3xl space-y-6">
            
            <div className="flex items-center gap-2">
              <span className="w-5 h-[1.5px] bg-[#FFC900]" />
              <span className="text-xs uppercase tracking-[0.25em] font-sans font-bold text-[#68645B]">
                Careers & Talent At Italia Alimentari
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-[#151515] leading-[1.1] tracking-tight">
              Cultivate Excellence.{' '}
              <span className="italic font-serif text-[#EAB600] block">
                Shape the Food Valley's Future.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#68645B] font-sans leading-relaxed max-w-2xl">
              Join a team of over 600 dedicated food artisans, engineers, and international specialists across Italy. As part of the prestigious Cremonini Group, we offer world-class stability, continuous mastery, and sustainable innovation.
            </p>

            {/* Quick Action Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={scrollToJobs}
                className="inline-flex items-center gap-2 px-7 py-4 bg-[#151515] hover:bg-[#252525] text-white text-xs uppercase font-sans font-bold tracking-wider rounded-xl transition-all shadow-md active:scale-[0.98] cursor-pointer"
              >
                <Briefcase className="w-4 h-4 text-[#FFC900]" />
                <span>Explore Open Roles</span>
              </button>

              <button
                type="button"
                onClick={scrollToVerification}
                className="inline-flex items-center gap-2 px-7 py-4 bg-[#FFC900] hover:bg-[#EAB600] text-[#151515] text-xs uppercase font-sans font-bold tracking-wider rounded-xl transition-all shadow-sm active:scale-[0.98] cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Verify Offer Letter</span>
              </button>
            </div>

            {/* Credential highlights */}
            <div className="pt-8 grid grid-cols-2 sm:grid-cols-4 gap-6 border-t border-[#151515]/10 text-xs">
              <div>
                <span className="font-serif text-2xl font-bold text-[#151515] block">60+ Years</span>
                <span className="text-[#68645B]">Artisanal Tradition</span>
              </div>
              <div>
                <span className="font-serif text-2xl font-bold text-[#151515] block">4 Facilities</span>
                <span className="text-[#68645B]">In Parma, Mantova & Sondrio</span>
              </div>
              <div>
                <span className="font-serif text-2xl font-bold text-[#151515] block">50+ Countries</span>
                <span className="text-[#68645B]">Global Export Markets</span>
              </div>
              <div>
                <span className="font-serif text-2xl font-bold text-[#151515] block">100% Certified</span>
                <span className="text-[#68645B]">Cryptographic Offers</span>
              </div>
            </div>

          </div>

        </div>

      </section>

      {/* ========================================================================= */}
      {/* 2. SPOTLIGHT: OFFER LETTER VERIFICATION & DOCUMENT LOOKUP PORTAL           */}
      {/* ========================================================================= */}
      <section id="offer-verification" className="py-20 bg-[#FAF4E7] border-b border-[#151515]/10 relative overflow-hidden scroll-mt-20">
        
        {/* Background Accents matching site palette */}
        <div className="absolute top-10 right-10 w-96 h-96 bg-[#FFC900]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-80 h-80 bg-[#777D45]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
          
          {/* Section Header */}
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-12">
            <div className="inline-flex items-center gap-2">
              <span className="w-5 h-[1.5px] bg-[#FFC900]" />
              <span className="text-xs uppercase tracking-[0.25em] font-sans font-bold text-[#68645B]">
                Anti-Fraud &amp; Authenticity Portal
              </span>
              <span className="w-5 h-[1.5px] bg-[#FFC900]" />
            </div>
            
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#151515] tracking-tight">
              Official Offer Letter{' '}
              <span className="italic font-serif text-[#EAB600]">Verification</span>
            </h2>
            
            <p className="text-sm sm:text-base text-[#68645B] leading-relaxed font-sans max-w-2xl mx-auto">
              Have you received an employment offer, contract credential, or official communication from Italia Alimentari or authorized recruiters? Validate your reference number below to inspect certified documentation directly.
            </p>
          </div>

          {/* Embedded Offer Verification Component */}
          <OfferVerification />

        </div>

      </section>

      {/* ========================================================================= */}
      {/* 3. WHY WORK AT ITALIA ALIMENTARI (VALUES & PERKS)                         */}
      {/* ========================================================================= */}
      <section className="py-24 bg-[#FFFDF8] border-b border-[#151515]/10">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          
          <div className="max-w-3xl mb-16">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-5 h-[1.5px] bg-[#FFC900]" />
              <span className="text-xs uppercase tracking-[0.25em] font-sans font-bold text-[#68645B]">
                The Italia Alimentari Way
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#151515] tracking-tight">
              Why Build Your Career With Us
            </h2>
            <p className="text-base text-[#68645B] mt-3">
              We empower our people through a blend of heritage craft, cutting-edge food science, and corporate solidarity.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            
            <div className="p-8 rounded-3xl bg-[#FAF4E7] border border-[#151515]/10 space-y-4 hover:shadow-lg transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#151515] text-[#FFC900] flex items-center justify-center">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-serif font-bold text-[#151515]">
                Cremonini Synergy
              </h3>
              <p className="text-sm text-[#68645B] leading-relaxed">
                Enjoy the resources, security, and global prestige of Italy’s primary food group with multi-billion euro global turnover.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-[#FAF4E7] border border-[#151515]/10 space-y-4 hover:shadow-lg transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#151515] text-[#FFC900] flex items-center justify-center">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-serif font-bold text-[#151515]">
                Internal Academy
              </h3>
              <p className="text-sm text-[#68645B] leading-relaxed">
                Structured continuous learning in food microbiology, IFS certifications, leadership, and industrial cleanroom technology.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-[#FAF4E7] border border-[#151515]/10 space-y-4 hover:shadow-lg transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#151515] text-[#FFC900] flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-serif font-bold text-[#151515]">
                Artisanal Pride
              </h3>
              <p className="text-sm text-[#68645B] leading-relaxed">
                Work directly on celebrated DOP and IGP culinary benchmarks like Mortadella Gran Ibis, Bresaola della Valtellina, and Culatello.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-[#FAF4E7] border border-[#151515]/10 space-y-4 hover:shadow-lg transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#151515] text-[#FFC900] flex items-center justify-center">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-serif font-bold text-[#151515]">
                Comprehensive Welfare
              </h3>
              <p className="text-sm text-[#68645B] leading-relaxed">
                Supplementary health coverage, flexible hybrid working for corporate roles, wellness subsidies, and employee meal programs.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. OPEN POSITIONS & RECRUITMENT                                           */}
      {/* ========================================================================= */}
      <section id="open-positions" className="py-24 bg-[#FAF4E7]/60 border-b border-[#151515]/10 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-5 h-[1.5px] bg-[#FFC900]" />
                <span className="text-xs uppercase tracking-[0.25em] font-sans font-bold text-[#68645B]">
                  Join Our Team
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#151515]">
                Current Career Opportunities
              </h2>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={jobSearch}
                onChange={(e) => setJobSearch(e.target.value)}
                placeholder="Search by role or location..."
                className="w-full pl-10 pr-4 py-2.5 text-xs bg-white border border-[#151515]/15 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#FFC900]"
              />
            </div>
          </div>

          {/* Department Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8">
            {departments.map((dept) => (
              <button
                key={dept}
                onClick={() => setSelectedDepartment(dept)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                  selectedDepartment === dept
                    ? 'bg-[#151515] text-[#FFC900] shadow-sm'
                    : 'bg-white text-[#68645B] hover:bg-white/80 border border-[#151515]/10'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>

          {/* Job Listings Grid */}
          <div className="space-y-4">
            {filteredJobs.length > 0 ? (
              filteredJobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-white border border-[#151515]/10 rounded-2xl p-6 sm:p-8 hover:shadow-md transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6 group"
                >
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-[#FFC900]/20 text-[#151515]">
                        {job.department}
                      </span>
                      {job.featured && (
                        <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-[#151515] text-[#FFC900]">
                          Priority Role
                        </span>
                      )}
                      <span className="text-xs text-[#68645B] flex items-center gap-1 font-mono">
                        {job.id}
                      </span>
                    </div>

                    <h3 className="text-xl font-serif font-bold text-[#151515] group-hover:text-[#EAB600] transition-colors">
                      {job.title}
                    </h3>

                    <p className="text-sm text-[#68645B] max-w-3xl leading-relaxed">
                      {job.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#68645B] pt-1">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#EAB600]" />
                        {job.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#EAB600]" />
                        {job.type}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleApplyClick(job)}
                      className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#FFC900] hover:bg-[#EAB600] text-[#151515] text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-xs active:scale-[0.98] cursor-pointer"
                    >
                      <span>Apply Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-16 text-center bg-white rounded-2xl border border-[#151515]/10 text-[#68645B]">
                <p className="text-sm">No open positions matching your filter criteria.</p>
                <button
                  onClick={() => {
                    setSelectedDepartment('All');
                    setJobSearch('');
                  }}
                  className="mt-3 text-xs font-semibold text-[#151515] underline"
                >
                  Reset all filters
                </button>
              </div>
            )}
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. APPLICATION MODAL                                                      */}
      {/* ========================================================================= */}
      {applicationModalOpen && selectedJob && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            
            <button
              onClick={() => setApplicationModalOpen(false)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {applicationSubmitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-serif font-bold text-slate-900">
                  Candidacy Submitted!
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  Thank you for applying for <span className="font-semibold text-slate-900">{selectedJob.title}</span>. Our Talent Acquisition department will review your credentials and contact you within 5 business days.
                </p>
                <button
                  type="button"
                  onClick={() => setApplicationModalOpen(false)}
                  className="mt-4 px-6 py-2.5 bg-[#151515] text-[#FFC900] text-xs uppercase font-bold tracking-wider rounded-xl"
                >
                  Close Window
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplicationSubmit} className="space-y-4">
                
                <div className="border-b border-[#151515]/10 pb-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#151515] bg-[#FFC900]/25 px-2.5 py-0.5 rounded">
                    Job Application
                  </span>
                  <h3 className="text-xl font-serif font-bold text-[#151515] mt-2">
                    {selectedJob.title}
                  </h3>
                  <p className="text-xs text-[#68645B] mt-0.5">
                    {selectedJob.location} · {selectedJob.type}
                  </p>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-semibold text-[#151515] mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={applicantData.name}
                      onChange={(e) => setApplicantData({ ...applicantData, name: e.target.value })}
                      placeholder="e.g. Marco Rossi"
                      className="w-full px-3.5 py-2.5 bg-[#FAF4E7]/60 border border-[#151515]/15 rounded-xl text-[#151515] focus:outline-none focus:border-[#FFC900]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-[#151515] mb-1">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={applicantData.email}
                        onChange={(e) => setApplicantData({ ...applicantData, email: e.target.value })}
                        placeholder="marco@example.com"
                        className="w-full px-3.5 py-2.5 bg-[#FAF4E7]/60 border border-[#151515]/15 rounded-xl text-[#151515] focus:outline-none focus:border-[#FFC900]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#151515] mb-1">Phone Number *</label>
                      <input
                        type="tel"
                        required
                        value={applicantData.phone}
                        onChange={(e) => setApplicantData({ ...applicantData, phone: e.target.value })}
                        placeholder="+39 333 1234567"
                        className="w-full px-3.5 py-2.5 bg-[#FAF4E7]/60 border border-[#151515]/15 rounded-xl text-[#151515] focus:outline-none focus:border-[#FFC900]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#151515] mb-1">Years of Relevant Experience</label>
                    <select
                      value={applicantData.experience}
                      onChange={(e) => setApplicantData({ ...applicantData, experience: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#FAF4E7]/60 border border-[#151515]/15 rounded-xl text-[#151515] focus:outline-none focus:border-[#FFC900]"
                    >
                      <option value="Entry / Graduate">Entry Level / Graduate</option>
                      <option value="1-3 years">1 - 3 years</option>
                      <option value="3-5 years">3 - 5 years</option>
                      <option value="5-10 years">5 - 10 years</option>
                      <option value="10+ years">10+ years</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#151515] mb-1">Candidate Statement / Cover Note</label>
                    <textarea
                      rows={3}
                      value={applicantData.message}
                      onChange={(e) => setApplicantData({ ...applicantData, message: e.target.value })}
                      placeholder="Briefly introduce your background and motivations..."
                      className="w-full px-3.5 py-2 bg-[#FAF4E7]/60 border border-[#151515]/15 rounded-xl text-[#151515] focus:outline-none focus:border-[#FFC900]"
                    />
                  </div>

                  <div className="p-3 bg-[#FAF4E7]/70 border border-[#151515]/10 rounded-xl text-[11px] text-[#68645B]">
                    <span className="font-semibold block text-[#151515] mb-0.5">Resume / CV Attachment</span>
                    Our HR system will automatically request your digital CV and portfolio via your verified confirmation email.
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setApplicationModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-[#151515]/15 text-xs font-semibold text-[#68645B] hover:bg-[#FAF4E7] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#FFC900] hover:bg-[#EAB600] text-[#151515] text-xs font-bold uppercase tracking-wider rounded-xl shadow-sm transition-all cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Candidacy</span>
                  </button>
                </div>

              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
