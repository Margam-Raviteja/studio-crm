import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Cloud,
  Download,
  ExternalLink,
  FileCheck2,
  FileSpreadsheet,
  Film,
  IndianRupee,
  Lock,
  MessageSquare,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Video,
  Workflow,
  X,
  Zap,
} from 'lucide-react';
import { useStudio, formatINR } from '../context/StudioContext';

interface LandingPageProps {
  onOpenApp: (initialTab?: string) => void;
  onOpenPortal: (projectId?: string) => void;
  onOpenEnquiryForm: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenApp,
  onOpenPortal,
  onOpenEnquiryForm,
}) => {
  const { db } = useStudio();
  const [heroView, setHeroView] = useState<'owner' | 'client' | 'team'>('owner');
  const [stageTab, setStageTab] = useState<1 | 2 | 3>(1);
  const [billingCycle, setBillingCycle] = useState<'annual' | 'monthly'>('annual');
  const [compareTab, setCompareTab] = useState<'sheets' | 'generic' | 'overseas'>('sheets');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [selectedAutoId, setSelectedAutoId] = useState<string>(db.automations[0]?.id || 'auto-1');

  const selectedAutomation =
    db.automations.find((a) => a.id === selectedAutoId) || db.automations[0];

  const comparisonRows = {
    sheets: [
      {
        need: 'Speaks in weddings, events, deliverables',
        them: 'You invent the columns every season',
        us: 'Built only for wedding studios',
      },
      {
        need: 'Crew assigned to every event',
        them: 'Scattered WhatsApp group messages',
        us: 'Included, with auto call-sheet notifications',
      },
      {
        need: 'Automatic WhatsApp reminders',
        them: 'You type & chase manually at 11 PM',
        us: 'Every stage, client & crew, automatic',
      },
      {
        need: 'Contracts with OTP signature',
        them: 'PDF over chat or photo of a signature',
        us: 'Instant WhatsApp OTP verification',
      },
      {
        need: 'Real profit per wedding',
        them: 'Only if you maintain 4 formulas',
        us: 'Live per-project & studio-wide margin',
      },
      {
        need: 'GST invoices & receipts',
        them: 'A separate accounting/invoice app',
        us: 'Built-in, SAC 998386 GST-ready',
      },
      {
        need: 'Branded Client Portal',
        them: '"Bro, any updates on the reel?" texts',
        us: 'Live on your own custom domain',
      },
      {
        need: 'A five-person studio pays',
        them: '4–5 subscriptions + your evenings',
        us: '₹6,999 / year for the whole team',
      },
    ],
    generic: [
      {
        need: 'Speaks in weddings, events, deliverables',
        them: 'Deals, pipelines & B2B SaaS jargon',
        us: 'Haldi, Sangeet, Muhurtham, Albums & Reels',
      },
      {
        need: 'Crew assigned to every event',
        them: 'Requires expensive per-seat licenses',
        us: 'Unlimited freelancers with role-based views',
      },
      {
        need: 'Automatic WhatsApp reminders',
        them: 'Needs paid Zapier + Twilio setup',
        us: '9 wedding triggers built in out-of-the-box',
      },
      {
        need: 'Contracts with OTP signature',
        them: 'Requires DocuSign / external add-on',
        us: 'Native WhatsApp OTP signing in 30 seconds',
      },
      {
        need: 'Real profit per wedding',
        them: 'Tracks deal value, not freelancer payouts',
        us: 'Deducts crew fees per event automatically',
      },
      {
        need: 'GST invoices & receipts',
        them: 'US/EU tax templates',
        us: 'Indian GSTIN, CGST/SGST & IGST ready',
      },
      {
        need: 'Branded Client Portal',
        them: 'No couple-facing wedding portal',
        us: 'Branded couple portal for every booking',
      },
      {
        need: 'A five-person studio pays',
        them: '₹45,000+ / year (charged per user)',
        us: '₹6,999 / year flat for the studio',
      },
    ],
    overseas: [
      {
        need: 'Speaks in weddings, events, deliverables',
        them: 'Built for single-day 6-hour Western shoots',
        us: 'Built for multi-day 4–6 event Indian weddings',
      },
      {
        need: 'Crew assigned to every event',
        them: 'Assumes solo shooter or 1 second-shooter',
        us: 'Assign 6–12 crew members across 5 functions',
      },
      {
        need: 'Automatic WhatsApp reminders',
        them: 'Email-only (clients in India ignore emails)',
        us: 'WhatsApp-first + Email notifications',
      },
      {
        need: 'Contracts with OTP signature',
        them: 'Email link signature',
        us: 'WhatsApp OTP verified signature',
      },
      {
        need: 'Real profit per wedding',
        them: 'Priced in USD ($30–$60/mo)',
        us: 'Priced in INR for Indian wedding workflows',
      },
      {
        need: 'GST invoices & receipts',
        them: 'No Indian GST / SAC code support',
        us: 'Full GST compliant tax invoices',
      },
      {
        need: 'Branded Client Portal',
        them: 'Slow overseas servers',
        us: 'AWS CloudFront edge CDN across India',
      },
      {
        need: 'A five-person studio pays',
        them: '₹35,000–₹50,000 / year in USD',
        us: '₹6,999 / year, whole team included',
      },
    ],
  };

  const faqs = [
    {
      q: '"It\'s peak wedding season right now — can I switch without disrupting active weddings?"',
      a: 'Yes! Start with your very next enquiry only. Keep your old weddings wherever they are right now, and when you have 15 minutes free, import your existing client sheet in one click.',
    },
    {
      q: '"My freelance editors and shooters won\'t log into complicated software."',
      a: 'They don\'t have to learn anything. Every time you assign a shooter to a Sangeet or an editor to a Teaser Reel, LensPod sends them a clean WhatsApp message with their exact call sheet or deadline. When they open their link, they only see their assigned work—never your studio pricing or client payments.',
    },
    {
      q: '"How does WhatsApp OTP Contract Signing work for couples?"',
      a: 'When you convert a lead to a project, the couple receives their branded Client Portal link. They read the contract terms, event dates, and deliverables, tap "Verify & Sign with WhatsApp OTP", enter the 4-digit OTP, and a timestamped legal signature is locked in.',
    },
    {
      q: '"How is this hosted and is my studio data private?"',
      a: 'LensPod is deployed on AWS (Amazon S3 + CloudFront CDN + Serverless API) with TLS encryption in transit and AES-256 at rest. Your enquiries, client phone numbers, contracts, and gallery links belong 100% to you and can be exported as CSV/PDF anytime in one click.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0B0E] text-[#F5F3EF] selection:bg-amber-500/30">
      {/* Top Promo Banner */}
      <div className="bg-gradient-to-r from-amber-500/15 via-amber-400/20 to-amber-500/15 border-b border-amber-500/20 px-4 py-2 text-center text-xs sm:text-sm text-amber-200 flex items-center justify-center gap-2 flex-wrap">
        <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
          <Sparkles className="w-3.5 h-3.5" /> AWS CloudFront Edge Hosted
        </span>
        <span>•</span>
        <span>Save ~35% on Annual Studio Plans — 7-day Max trial, then Free forever.</span>
        <button
          onClick={() => onOpenApp('overview')}
          className="underline font-semibold text-white hover:text-amber-300 ml-1 cursor-pointer"
        >
          Launch Live Studio CRM →
        </button>
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#0B0B0E]/85 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <a href="#top" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Camera className="w-5 h-5 text-black stroke-[2.2]" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-bold text-lg tracking-tight text-white">lenspod</span>
              <span className="text-[10px] uppercase tracking-widest px-1.5 py-0.5 rounded bg-white/10 text-amber-300 font-semibold">
                Studio OS
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm text-zinc-300">
            <a href="#tour" className="hover:text-white transition">
              Product
            </a>
            <a href="#automations" className="hover:text-white transition">
              Automations
            </a>
            <a href="#walkthroughs" className="hover:text-white transition">
              Walkthroughs
            </a>
            <a href="#pricing" className="hover:text-white transition">
              Pricing
            </a>
            <a href="#compare" className="hover:text-white transition">
              Compare
            </a>
            <a href="#faq" className="hover:text-white transition">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenEnquiryForm}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 transition cursor-pointer"
              title="Test the public lead capture form that couples fill out"
            >
              Public Lead Form
            </button>
            <button
              onClick={() => onOpenPortal('proj-201')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 transition cursor-pointer"
            >
              Client Portal Demo
            </button>
            <button
              onClick={() => onOpenApp('overview')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-amber-400 to-amber-500 text-black hover:from-amber-300 hover:to-amber-400 shadow-lg shadow-amber-500/20 transition cursor-pointer"
            >
              Start free <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="relative pt-14 pb-20 overflow-hidden">
        <div className=" -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[450px] bg-amber-500/10 blur-[130px] pointer-events-none rounded-full absolute" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-amber-300 mb-6">
              <Sparkles className="w-3.5 h-3.5" /> Built for wedding photography studios
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-normal tracking-tight leading-[1.06] text-white mb-6">
              Run your whole wedding photography studio from{' '}
              <span className="italic text-amber-300">one place.</span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-400 leading-relaxed max-w-2xl mx-auto mb-8">
              Enquiry, contract, crew, edits, delivery, payments. One app, one login. Your team
              stops asking you for status. Your clients stop chasing. You stop paying five
              subscriptions to stay confused.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-6">
              <button
                onClick={() => onOpenApp('overview')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-base font-semibold bg-gradient-to-r from-amber-400 to-amber-500 text-black hover:from-amber-300 hover:to-amber-400 shadow-xl shadow-amber-500/25 transition cursor-pointer"
              >
                Start free — Open Studio CRM <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onOpenPortal('proj-203')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-base font-medium bg-white/5 hover:bg-white/10 border border-white/15 text-white transition cursor-pointer"
              >
                <Play className="w-4 h-4 text-amber-400 fill-amber-400" /> Try Client OTP Contract Portal
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-zinc-400">
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-400" /> 7-day Max trial, then Free forever
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-400" /> No credit card required
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-400" /> Set up in 10 mins
              </span>
            </div>
          </div>

          {/* Interactive 3-Perspective Switcher */}
          <div className="mt-12">
            <div className="flex justify-center mb-5">
              <div className="inline-flex p-1 rounded-xl bg-zinc-900/90 border border-white/10">
                <button
                  onClick={() => setHeroView('owner')}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                    heroView === 'owner'
                      ? 'bg-amber-400 text-black font-semibold shadow'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  What studio owners see
                </button>
                <button
                  onClick={() => setHeroView('client')}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                    heroView === 'client'
                      ? 'bg-amber-400 text-black font-semibold shadow'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  What your clients see
                </button>
                <button
                  onClick={() => setHeroView('team')}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                    heroView === 'team'
                      ? 'bg-amber-400 text-black font-semibold shadow'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  What your team sees
                </button>
              </div>
            </div>

            {/* Browser Mockup Frame */}
            <div className="rounded-2xl border border-white/15 bg-[#121318] shadow-2xl shadow-black/80 overflow-hidden">
              <div className="px-4 py-3 bg-[#181920] border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                </div>
                <div className="px-4 py-1 rounded-md bg-black/40 border border-white/10 text-xs text-zinc-400 font-mono">
                  {heroView === 'owner' && 'app.lenspod.com/studio/pipeline'}
                  {heroView === 'client' && 'portal.rawstories.in/aarav-meera-udaipur'}
                  {heroView === 'team' && 'app.lenspod.com/crew/assignments'}
                </div>
                <button
                  onClick={() =>
                    heroView === 'client' ? onOpenPortal('proj-201') : onOpenApp('overview')
                  }
                  className="text-xs text-amber-300 hover:text-amber-200 font-medium flex items-center gap-1 cursor-pointer"
                >
                  Interact full screen <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* View 1: Studio Owner */}
              {heroView === 'owner' && (
                <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-4 space-y-4">
                    <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                      <div className="text-xs text-zinc-400 mb-1">Season Booked Revenue (FY 26-27)</div>
                      <div className="text-2xl font-bold text-white">{formatINR(1190000)}</div>
                      <div className="mt-2 flex items-center justify-between text-xs">
                        <span className="text-emerald-400 font-medium">
                          Collected: {formatINR(400000)}
                        </span>
                        <span className="text-amber-300">Pending: {formatINR(790000)}</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                          Recent Leads Inbox
                        </span>
                        <span className="px-2 py-0.5 text-[11px] rounded-full bg-amber-500/20 text-amber-300 font-medium">
                          4 Active
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {db.leads.slice(0, 3).map((l) => (
                          <div
                            key={l.id}
                            className="p-2.5 rounded-lg bg-black/30 border border-white/5 flex items-center justify-between"
                          >
                            <div>
                              <div className="text-sm font-medium text-white">{l.coupleName}</div>
                              <div className="text-xs text-zinc-400">
                                {l.city} • {l.weddingDate}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs font-semibold text-amber-300">
                                {formatINR(l.quotedAmount)}
                              </div>
                              <div className="text-[10px] text-zinc-400">{l.status}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-8 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-semibold text-white">
                          Active Wedding Projects & Profitability Board
                        </h3>
                        <p className="text-xs text-zinc-400">
                          Every shoot, crew assignment, deliverable & milestone payment in one view
                        </p>
                      </div>
                      <button
                        onClick={() => onOpenApp('projects')}
                        className="px-3 py-1.5 rounded-lg bg-amber-400 text-black text-xs font-semibold hover:bg-amber-300 transition cursor-pointer"
                      >
                        Open Pipeline →
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      {db.projects.map((p) => {
                        const paidSum = p.payments
                          .filter((m) => m.status === 'Paid')
                          .reduce((s, m) => s + m.amount, 0);
                        const crewCost = p.events.reduce(
                          (s, ev) => s + ev.crew.reduce((cs, c) => cs + c.fee, 0),
                          0
                        );
                        return (
                          <div
                            key={p.id}
                            className="p-4 rounded-xl bg-white/[0.04] border border-white/10 hover:border-amber-500/40 transition flex flex-col justify-between"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-medium">
                                  {p.stage}
                                </span>
                                {p.contractSigned ? (
                                  <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                                    <CheckCircle2 className="w-3 h-3" /> OTP Signed
                                  </span>
                                ) : (
                                  <span className="text-[11px] text-amber-400">Awaiting OTP</span>
                                )}
                              </div>
                              <div className="font-semibold text-white text-base">
                                {p.coupleName}
                              </div>
                              <div className="text-xs text-zinc-400 mb-3">
                                {p.city} • {p.primaryDate}
                              </div>
                            </div>

                            <div className="pt-3 border-t border-white/10 space-y-1.5 text-xs">
                              <div className="flex justify-between">
                                <span className="text-zinc-400">Package:</span>
                                <span className="text-white font-medium">
                                  {formatINR(p.totalPackageValue)}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-zinc-400">Collected:</span>
                                <span className="text-emerald-400 font-medium">
                                  {formatINR(paidSum)}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-zinc-400">Est. Net Profit:</span>
                                <span className="text-amber-300 font-semibold">
                                  {formatINR(p.totalPackageValue - crewCost)}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* View 2: Client Portal */}
              {heroView === 'client' && (
                <div className="p-6 sm:p-8 bg-gradient-to-br from-[#151318] to-[#0E0E12]">
                  <div className="max-w-4xl mx-auto">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                      <div>
                        <div className="text-xs uppercase tracking-widest text-amber-300 mb-1">
                          {db.studio.studioName} • Official Client Portal
                        </div>
                        <h3 className="text-2xl font-serif-editorial text-white">
                          Aarav & Meera — Royal Udaipur Wedding
                        </h3>
                        <p className="text-xs text-zinc-400">
                          Chunda Palace, Udaipur • 11–12 November 2026
                        </p>
                      </div>
                      <button
                        onClick={() => onOpenPortal('proj-201')}
                        className="px-4 py-2 rounded-xl bg-amber-400 text-black text-xs font-semibold hover:bg-amber-300 transition cursor-pointer"
                      >
                        Open Full Client Portal →
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                      <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                        <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold mb-2">
                          <FileCheck2 className="w-4 h-4" /> Contract OTP Verified
                        </div>
                        <p className="text-xs text-zinc-300">
                          Signed via WhatsApp OTP (+91 98452 10988) on 14 Sep 2026, 18:42 IST.
                        </p>
                      </div>
                      <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                        <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold mb-2">
                          <Film className="w-4 h-4" /> Deliverables & Galleries
                        </div>
                        <p className="text-xs text-zinc-300">
                          Pre-Wedding Gallery (120 photos) Approved • 3 Wedding Films scheduled.
                        </p>
                      </div>
                      <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                        <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold mb-2">
                          <IndianRupee className="w-4 h-4" /> Payment Milestones & GST
                        </div>
                        <p className="text-xs text-zinc-300">
                          ₹1,44,000 Paid (INV-2026-084) • Next milestone ₹2,40,000 due 05 Nov.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* View 3: Crew & Editors View */}
              {heroView === 'team' && (
                <div className="p-6 sm:p-8">
                  <div className="max-w-4xl mx-auto">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <span className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
                          Role-Based Freelancer & Crew View
                        </span>
                        <h3 className="text-lg font-semibold text-white">
                          Kabir Verma — Lead Candid Photographer Call Sheets
                        </h3>
                        <p className="text-xs text-zinc-400">
                          Freelancers see only their assigned events, timings, venues & deliverables.
                          Contract values stay hidden.
                        </p>
                      </div>
                      <button
                        onClick={() => onOpenApp('crew')}
                        className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition cursor-pointer"
                      >
                        Open Crew Module →
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                        <div className="text-xs text-amber-300 font-semibold mb-1">
                          11 Nov 2026 • 11:00 AM - 04:00 PM
                        </div>
                        <div className="text-base font-semibold text-white">
                          Aarav & Meera — Mehendi & Folk Fiesta
                        </div>
                        <div className="text-xs text-zinc-400 mt-1">
                          Venue: Courtyard Lawn, Chunda Palace, Udaipur (220 Guests)
                        </div>
                        <div className="mt-3 pt-3 border-t border-white/10 flex justify-between items-center text-xs">
                          <span className="text-zinc-400">Payout Fee: ₹18,000</span>
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                            Settled
                          </span>
                        </div>
                      </div>
                      <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                        <div className="text-xs text-amber-300 font-semibold mb-1">
                          12 Nov 2026 • 04:00 PM - 11:30 PM
                        </div>
                        <div className="text-base font-semibold text-white">
                          Aarav & Meera — Lakefront Royal Pheras
                        </div>
                        <div className="text-xs text-zinc-400 mt-1">
                          Venue: Lake Pichola Terrace, Udaipur (400 Guests)
                        </div>
                        <div className="mt-3 pt-3 border-t border-white/10 flex justify-between items-center text-xs">
                          <span className="text-zinc-400">Payout Fee: ₹18,000</span>
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                            Scheduled
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 4 Key Proof Stats */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { value: '1,000+', label: 'wedding studios' },
              { value: '2,500+', label: 'weddings & events managed' },
              { value: '6 hrs', label: 'admin saved per wedding' },
              { value: '₹0', label: 'to start, no card needed' },
            ].map((stat, i) => (
              <div
                key={i}
                className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 text-center"
              >
                <div className="text-2xl sm:text-3xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-xs sm:text-sm text-zinc-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem vs Solution Section */}
      <section className="py-20 border-t border-white/10 bg-[#0E0F14]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <h2 className="text-3xl sm:text-5xl font-normal text-white mb-4">
              You're not disorganised.{' '}
              <span className="italic text-amber-300">Your tools are.</span>
            </h2>
            <p className="text-zinc-400 text-base">
              You didn't start a wedding photography business to become a spreadsheet manager.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Today */}
            <div className="p-6 sm:p-8 rounded-2xl bg-rose-950/10 border border-rose-500/20">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/15 text-rose-300 text-xs font-semibold mb-6">
                <X className="w-3.5 h-3.5" /> Today (Without LensPod)
              </div>
              <div className="space-y-4">
                {[
                  ['Excel sheet for enquiries & bookings', 'no follow-up reminders'],
                  ['WhatsApp groups for communication', 'nothing searchable'],
                  ['Invoice app + separate contract tool', 'two extra subscriptions'],
                  ['Delivery links all over the place', 'expired Drive links, re-shared'],
                  ['No idea who is working on what', 'every single day'],
                  ['Payments you chase manually', 'you remember, or nobody does'],
                ].map(([title, sub], idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between gap-4"
                  >
                    <span className="text-sm text-zinc-200 font-medium">{title}</span>
                    <span className="text-xs text-rose-300/80 shrink-0">{sub}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* With LensPod */}
            <div className="p-6 sm:p-8 rounded-2xl bg-emerald-950/15 border border-emerald-500/30">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold mb-6">
                <Check className="w-3.5 h-3.5" /> With LensPod
              </div>
              <div className="space-y-4">
                {[
                  'Enquiry to signed contract in one thread, advance collected',
                  "Every wedding's shoot, edit and delivery stage on one board",
                  'Payment reminders that go out on their own, on WhatsApp',
                  'Team and freelancers assigned, with their own role-based view',
                  'Client portal for contracts, deliveries and payment status',
                  'One bill. Built only for wedding studios.',
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-black/40 border border-emerald-500/20 flex items-center gap-3"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-sm text-white font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Stages: One Wedding, Enquiry to Profit */}
      <section id="tour" className="py-20 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <h2 className="text-3xl sm:text-5xl font-normal text-white mb-3">
              One wedding, <span className="italic text-amber-300">enquiry to profit.</span>
            </h2>
            <p className="text-zinc-400 text-base">
              Three stages. Every one of them lives inside LensPod.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
            {[
              {
                num: 1 as const,
                code: '01',
                title: 'Win the work',
                sub: 'Enquiry → Quote → OTP Signed Project',
              },
              {
                num: 2 as const,
                code: '02',
                title: 'Run the wedding',
                sub: 'Events, Crew Call Sheets & Shoot Stages',
              },
              {
                num: 3 as const,
                code: '03',
                title: 'Deliver & get paid',
                sub: 'Post-Production, Client Portal & GST Invoices',
              },
            ].map((s) => (
              <button
                key={s.num}
                onClick={() => setStageTab(s.num)}
                className={`p-5 rounded-2xl border text-left transition cursor-pointer ${
                  stageTab === s.num
                    ? 'bg-amber-500/10 border-amber-400/50 shadow-lg shadow-amber-500/10'
                    : 'bg-white/[0.02] border-white/10 hover:bg-white/[0.05]'
                }`}
              >
                <div className="text-xs font-mono text-amber-400 mb-1">{s.code}</div>
                <div className="text-lg font-semibold text-white">{s.title}</div>
                <div className="text-xs text-zinc-400 mt-1">{s.sub}</div>
              </button>
            ))}
          </div>

          <div className="p-6 sm:p-10 rounded-2xl bg-[#121319] border border-white/10">
            {stageTab === 1 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                <div>
                  <span className="text-xs uppercase tracking-widest text-amber-300 font-semibold">
                    01 · Lead Capture & OTP Contracts
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-normal text-white mt-2 mb-4">
                    Never lose a lead again. Convert to a signed project in minutes.
                  </h3>
                  <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                    Every enquiry from your website form or Instagram lands in LensPod instantly,
                    with your team notified the moment it happens. Build a multi-event quote with
                    revision history, convert to a project in one click, and get your contract
                    signed with WhatsApp OTP verification.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => onOpenApp('leads')}
                      className="px-4 py-2.5 rounded-xl bg-amber-400 text-black text-xs font-semibold hover:bg-amber-300 transition cursor-pointer"
                    >
                      Try Lead & Quote Builder →
                    </button>
                    <button
                      onClick={onOpenEnquiryForm}
                      className="px-4 py-2.5 rounded-xl bg-white/10 text-white text-xs font-medium hover:bg-white/15 transition cursor-pointer"
                    >
                      Preview Public Enquiry Form
                    </button>
                  </div>
                </div>
                <div className="p-5 rounded-xl bg-black/50 border border-white/10 space-y-3">
                  <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                    Live Quote & OTP Contract Flow
                  </div>
                  <div className="p-3.5 rounded-lg bg-white/[0.04] border border-white/10 flex justify-between items-center">
                    <div>
                      <div className="text-sm font-semibold text-white">
                        Aanya & Rishabh • Taj Aravali, Udaipur
                      </div>
                      <div className="text-xs text-zinc-400">
                        4 Events • Revision #2 • Instagram DM
                      </div>
                    </div>
                    <span className="text-sm font-bold text-amber-300">{formatINR(425000)}</span>
                  </div>
                  <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-5 h-5 text-emerald-400" />
                      <div>
                        <div className="text-xs font-semibold text-emerald-300">
                          WhatsApp OTP Contract Verification Ready
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          Client signs with 4-digit OTP • Zero PDF printing
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-mono px-2 py-1 rounded bg-black/40 text-emerald-300">
                      OTP: 4829
                    </span>
                  </div>
                </div>
              </div>
            )}

            {stageTab === 2 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                <div>
                  <span className="text-xs uppercase tracking-widest text-amber-300 font-semibold">
                    02 · Events, Crew & Call Sheets
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-normal text-white mt-2 mb-4">
                    Assign shooters, drone pilots & editors without chaotic WhatsApp groups.
                  </h3>
                  <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                    Map out every wedding function—Haldi, Mehendi, Sangeet, Muhurtham, Reception—with
                    guest counts, venue map links, and assigned crew. The second you assign a
                    freelancer, they get an automatic WhatsApp call sheet, and their fee is deducted
                    from your project net profit calculation.
                  </p>
                  <button
                    onClick={() => onOpenApp('crew')}
                    className="px-4 py-2.5 rounded-xl bg-amber-400 text-black text-xs font-semibold hover:bg-amber-300 transition cursor-pointer"
                  >
                    Explore Crew & Event Scheduler →
                  </button>
                </div>
                <div className="p-5 rounded-xl bg-black/50 border border-white/10 space-y-3">
                  <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                    Sample Event Crew Roster
                  </div>
                  {db.projects[0].events.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-3.5 rounded-lg bg-white/[0.04] border border-white/10"
                    >
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-semibold text-white">{ev.name}</span>
                        <span className="text-amber-300">{ev.date}</span>
                      </div>
                      <div className="text-[11px] text-zinc-400 mb-2">{ev.venue}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {ev.crew.map((c) => (
                          <span
                            key={c.crewId}
                            className="text-[11px] px-2 py-0.5 rounded bg-white/10 text-zinc-200"
                          >
                            {c.crewName} ({c.role})
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {stageTab === 3 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                <div>
                  <span className="text-xs uppercase tracking-widest text-amber-300 font-semibold">
                    03 · Deliverables, Portal & GST Invoices
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-normal text-white mt-2 mb-4">
                    Deliver galleries & films in a branded portal and collect every rupee on time.
                  </h3>
                  <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                    Track post-production across editors, publish galleries and 4K film links to the
                    couple's branded portal, and let automatic WhatsApp payment reminders collect
                    your 30/50/20 payment splits with 1-click GST Tax Invoices (SAC 998386).
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => onOpenApp('finances')}
                      className="px-4 py-2.5 rounded-xl bg-amber-400 text-black text-xs font-semibold hover:bg-amber-300 transition cursor-pointer"
                    >
                      Open GST Invoices & Finances →
                    </button>
                    <button
                      onClick={() => onOpenPortal('proj-202')}
                      className="px-4 py-2.5 rounded-xl bg-white/10 text-white text-xs font-medium hover:bg-white/15 transition cursor-pointer"
                    >
                      See Couple's Delivery Portal
                    </button>
                  </div>
                </div>
                <div className="p-5 rounded-xl bg-black/50 border border-white/10 space-y-3">
                  <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                    Milestone Split & GST Billing
                  </div>
                  {db.projects[0].payments.map((m) => (
                    <div
                      key={m.id}
                      className="p-3.5 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-between"
                    >
                      <div>
                        <div className="text-sm font-medium text-white">{m.title}</div>
                        <div className="text-xs text-zinc-400">
                          Due: {m.dueDate} • {m.invoiceNumber}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-white">{formatINR(m.amount)}</div>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full ${
                            m.status === 'Paid'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {m.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Automations: Messages you'll never type again */}
      <section id="automations" className="py-20 border-t border-white/10 bg-[#0E0F14]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-semibold mb-3">
              <MessageSquare className="w-3.5 h-3.5" /> WhatsApp & Email, Automatic
            </div>
            <h2 className="text-3xl sm:text-5xl font-normal text-white mb-3">
              Messages you'll <span className="italic text-amber-300">never type again.</span>
            </h2>
            <p className="text-zinc-400 text-sm sm:text-base">
              Each one goes out on its own, to the client, your crew or your own number, the moment
              it actually happens in LensPod. Sent from your studio's name.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {db.automations.map((auto) => {
                const badgeColors = {
                  client: 'bg-amber-500/20 text-amber-300',
                  crew: 'bg-sky-500/20 text-sky-300',
                  lead: 'bg-purple-500/20 text-purple-300',
                  you: 'bg-emerald-500/20 text-emerald-300',
                };
                return (
                  <button
                    key={auto.id}
                    onClick={() => setSelectedAutoId(auto.id)}
                    className={`p-4 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                      selectedAutoId === auto.id
                        ? 'bg-amber-500/10 border-amber-400/50'
                        : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span
                          className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full ${
                            badgeColors[auto.recipientType]
                          }`}
                        >
                          {auto.recipientType}
                        </span>
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      </div>
                      <div className="text-sm font-semibold text-white mb-1">{auto.title}</div>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        {auto.triggerDescription}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Live WhatsApp Phone Preview */}
            <div className="lg:col-span-5 p-6 rounded-2xl bg-[#12161F] border border-emerald-500/30 shadow-xl">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300 font-bold text-sm">
                    WA
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {db.studio.studioName} Official Business
                    </div>
                    <div className="text-xs text-emerald-400">
                      Automated Trigger • {selectedAutomation.channel}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 text-zinc-300">
                  {selectedAutomation.sentCount} sent
                </span>
              </div>

              <div className="p-4 rounded-2xl rounded-tl-none bg-[#0B2218] border border-emerald-500/30 text-sm text-emerald-50 leading-relaxed shadow-inner">
                {selectedAutomation.templatePreview}
                <div className="mt-2 text-right text-[10px] text-emerald-300/70">
                  10:42 AM ✓✓ Delivered automatically
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between">
                <span className="text-xs text-zinc-400">
                  Turn any rule on/off per studio in Settings
                </span>
                <button
                  onClick={() => onOpenApp('automations')}
                  className="text-xs font-semibold text-amber-300 hover:text-amber-200 flex items-center gap-1 cursor-pointer"
                >
                  Test in Automation Hub <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <h2 className="text-3xl sm:text-5xl font-normal text-white mb-3">
              Photographers said it <span className="italic text-amber-300">better than we can.</span>
            </h2>
            <p className="text-zinc-400 text-base">
              Unedited messages from studio owners running 30 to 80+ weddings a year.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                quote:
                  "I'm genuinely impressed by how actively this is shaped around real studio pain points. I had already paid ₹12,000 for a year of another CRM—I moved anyway.",
                name: 'Adarsh',
                handle: '@rawstoriesbyadarsh • Bengaluru',
              },
              {
                quote:
                  "You've built something photography studio owners have been waiting for over the last 4 years. Having OTP contracts, crew dues, and GST invoices in one tab saves us 6 hours every wedding.",
                name: 'Memoria Pictures',
                handle: '@memoriapictures • Mumbai & Goa',
              },
              {
                quote:
                  'I was looking for something that organises my event details, editors, and clients from start to end in one place. Couples love the branded portal link.',
                name: 'Shubham Sahani',
                handle: '@shubhamsahani08 • Delhi NCR',
              },
            ].map((t, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-4">
                    {[...Array(5)].map((_, s) => (
                      <Star key={s} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-zinc-200 leading-relaxed mb-6">"{t.quote}"</p>
                </div>
                <div className="pt-4 border-t border-white/10">
                  <div className="text-sm font-semibold text-white">{t.name}</div>
                  <div className="text-xs text-zinc-400">{t.handle}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6 Interactive Walkthrough Cards */}
      <section id="walkthroughs" className="py-20 border-t border-white/10 bg-[#0E0F14]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <h2 className="text-3xl sm:text-5xl font-normal text-white mb-3">
              Explore every module <span className="italic text-amber-300">live right now.</span>
            </h2>
            <p className="text-zinc-400 text-base">
              Six practical modules. No sales call needed — click any module to jump straight into
              the interactive workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                code: '01 · 4 min',
                title: 'Enquiries & Quote Builder',
                desc: 'Capture leads, follow up, build itemized quotes, and move an enquiry toward booking.',
                tab: 'leads',
              },
              {
                code: '02 · 13 min',
                title: 'Projects & Client Portal',
                desc: 'Run wedding projects and give every couple one clear place for OTP contracts, updates and files.',
                tab: 'projects',
              },
              {
                code: '03 · 8 min',
                title: 'Crew & Post Production',
                desc: 'Schedule shooters, track editor deliverables, and manage freelancer payouts without chasing chats.',
                tab: 'crew',
              },
              {
                code: '04 · 4 min',
                title: 'Finances, Payments & GST Invoices',
                desc: 'Track 30-50-20 payment schedules, generate GST tax invoices, and keep every project balance visible.',
                tab: 'finances',
              },
              {
                code: '05 · 3 min',
                title: 'Automations & WhatsApp Log',
                desc: 'Automate WhatsApp reminders and inspect real-time message delivery logs.',
                tab: 'automations',
              },
              {
                code: '06 · 5 min',
                title: 'Studio Settings & AWS Cloud',
                desc: 'Configure studio GSTIN, custom portal domain, UPI ID, and AWS S3 + CloudFront deployment.',
                tab: 'settings',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                onClick={() => onOpenApp(item.tab)}
                className="group p-6 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-amber-400/40 transition cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-amber-300 font-mono mb-3">
                    <span>{item.code}</span>
                    <span className="inline-flex items-center gap-1 text-zinc-400 group-hover:text-amber-300 transition">
                      Launch module <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-10">
            <h2 className="text-3xl sm:text-5xl font-normal text-white mb-3">
              Free to start. <span className="italic text-amber-300">Simple to grow.</span>
            </h2>
            <p className="text-zinc-400 text-base mb-6">
              No card required to begin. Upgrade only once your studio outgrows the free plan.
            </p>

            <div className="inline-flex items-center p-1 rounded-xl bg-white/5 border border-white/10">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  billingCycle === 'monthly'
                    ? 'bg-white text-black'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingCycle('annual')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                  billingCycle === 'annual'
                    ? 'bg-amber-400 text-black'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Annual <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/20">SAVE ~35%</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Free */}
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 flex flex-col justify-between">
              <div>
                <div className="text-sm font-semibold text-zinc-300 mb-1">Free</div>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-3xl font-bold text-white">₹0</span>
                  <span className="text-xs text-zinc-400">/ forever</span>
                </div>
                <p className="text-xs text-zinc-400 mb-6">For new studios getting organised.</p>
                <ul className="space-y-2.5 text-xs text-zinc-300 mb-6">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" /> <b>1</b> Admin user
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" /> Track <b>50 / month</b> leads
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" /> <b>15</b> Wedding projects
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" /> All core modules access
                  </li>
                  <li className="flex items-center gap-2 text-zinc-500">
                    <X className="w-4 h-4 shrink-0" /> No WhatsApp automations
                  </li>
                  <li className="flex items-center gap-2 text-zinc-500">
                    <X className="w-4 h-4 shrink-0" /> Name-only contract signing
                  </li>
                </ul>
              </div>
              <button
                onClick={() => onOpenApp('overview')}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition cursor-pointer"
              >
                Start free
              </button>
            </div>

            {/* Plus */}
            <div className="p-6 rounded-2xl bg-amber-500/[0.07] border-2 border-amber-400/60 flex flex-col justify-between relative">
              <span className=" -top-3 left-6 px-2.5 py-0.5 rounded-full bg-amber-400 text-black text-[10px] font-bold uppercase tracking-wider absolute">
                Most Popular
              </span>
              <div>
                <div className="text-sm font-semibold text-amber-300 mb-1">Plus</div>
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-xs line-through text-zinc-500">
                    {billingCycle === 'annual' ? '₹11,999' : '₹1,299'}
                  </span>
                  <span className="text-3xl font-bold text-white">
                    {billingCycle === 'annual' ? '₹6,999' : '₹799'}
                  </span>
                  <span className="text-xs text-zinc-400">
                    / {billingCycle === 'annual' ? 'year' : 'month'}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mb-6">For active studios doing 20–50 weddings.</p>
                <ul className="space-y-2.5 text-xs text-zinc-200 mb-6">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> <b>2</b> Admin users +{' '}
                    <b>15</b> Team members
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> Track <b>200 / month</b> leads
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> <b>50</b> Wedding projects
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> Tax invoices & payment receipts
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> Quotations & revision history
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> Automated WhatsApp & email reminders
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> WhatsApp OTP contract signing
                  </li>
                </ul>
              </div>
              <button
                onClick={() => onOpenApp('overview')}
                className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-semibold transition cursor-pointer"
              >
                Start free, upgrade to Plus
              </button>
            </div>

            {/* Max */}
            <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/15 flex flex-col justify-between relative">
              <span className=" -top-3 left-6 px-2.5 py-0.5 rounded-full bg-emerald-400 text-black text-[10px] font-bold uppercase tracking-wider absolute">
                Maximum Value
              </span>
              <div>
                <div className="text-sm font-semibold text-emerald-300 mb-1">Max</div>
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-xs line-through text-zinc-500">
                    {billingCycle === 'annual' ? '₹23,999' : '₹2,499'}
                  </span>
                  <span className="text-3xl font-bold text-white">
                    {billingCycle === 'annual' ? '₹11,999' : '₹1,399'}
                  </span>
                  <span className="text-xs text-zinc-400">
                    / {billingCycle === 'annual' ? 'year' : 'month'}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mb-6">For high-volume studios (50+ weddings/yr).</p>
                <ul className="space-y-2.5 text-xs text-zinc-200 mb-6">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" /> <b>5</b> Admins +{' '}
                    <b>Unlimited</b> Team
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" /> <b>Unlimited</b> Leads &
                    Wedding projects
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" /> <b>Custom domain</b> for
                    client portal
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" /> Crew payment rates & dues
                    tracking
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" /> Team Contracts & SOPs
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" /> WhatsApp OTP contract signing
                  </li>
                </ul>
              </div>
              <button
                onClick={() => onOpenApp('overview')}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition cursor-pointer"
              >
                Start free, upgrade to Max
              </button>
            </div>

            {/* Custom */}
            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 flex flex-col justify-between">
              <div>
                <div className="text-sm font-semibold text-zinc-300 mb-1">Custom Enterprise</div>
                <div className="text-2xl font-bold text-white mb-1">Tailored</div>
                <p className="text-xs text-zinc-400 mb-6">
                  For multi-brand studios needing private cloud infrastructure.
                </p>
                <ul className="space-y-2.5 text-xs text-zinc-300 mb-6">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> White-labelled — zero LensPod
                    branding
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> Your own WhatsApp Business API
                    number
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> Private AWS cloud database
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> Webhooks, REST API & MCP support
                    for LLMs
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-amber-400 shrink-0" /> Multiple brands under one account
                  </li>
                </ul>
              </div>
              <button
                onClick={() => onOpenApp('settings')}
                className="w-full py-2.5 rounded-xl border border-white/20 hover:bg-white/5 text-white text-xs font-semibold transition cursor-pointer"
              >
                Configure Custom Stack
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Table Section */}
      <section id="compare" className="py-20 border-t border-white/10 bg-[#0E0F14]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-5xl font-normal text-white mb-3">
              What you're <span className="italic text-amber-300">comparing us against.</span>
            </h2>
            <p className="text-zinc-400 text-base mb-6">
              Most studios are running one of these three right now. Pick yours.
            </p>

            <div className="inline-flex p-1 rounded-xl bg-white/5 border border-white/10">
              {[
                { id: 'sheets' as const, label: 'Sheets + WhatsApp' },
                { id: 'generic' as const, label: 'A generic CRM' },
                { id: 'overseas' as const, label: 'Overseas studio tools' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setCompareTab(t.id)}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                    compareTab === t.id
                      ? 'bg-amber-400 text-black font-semibold'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 overflow-hidden bg-[#12131A]">
            <div className="grid grid-cols-12 px-4 sm:px-6 py-4 bg-white/[0.04] border-b border-white/10 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              <div className="col-span-5">What your studio needs</div>
              <div className="col-span-3 text-rose-300">
                {compareTab === 'sheets' && 'Sheets + WhatsApp'}
                {compareTab === 'generic' && 'Generic B2B CRM'}
                {compareTab === 'overseas' && 'Overseas Tools'}
              </div>
              <div className="col-span-4 text-amber-300">LensPod Studio OS</div>
            </div>
            <div className="divide-y divide-white/5">
              {comparisonRows[compareTab].map((r, i) => (
                <div
                  key={i}
                  className="grid grid-cols-12 px-4 sm:px-6 py-4 items-center text-xs sm:text-sm"
                >
                  <div className="col-span-5 font-medium text-white pr-3">{r.need}</div>
                  <div className="col-span-3 text-zinc-400 pr-3">{r.them}</div>
                  <div className="col-span-4 text-emerald-300 font-medium flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{r.us}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Security & AWS Architecture Section */}
      <section className="py-20 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 text-xs font-semibold mb-3">
              <Cloud className="w-3.5 h-3.5" /> Powered by AWS S3 + CloudFront CDN
            </div>
            <h2 className="text-3xl sm:text-5xl font-normal text-white mb-3">
              Your data. <span className="italic text-amber-300">Your ownership.</span>
            </h2>
            <p className="text-zinc-400 text-base">
              Enquiries, client details, contracts, images: all yours. Export everything, any day,
              in one click.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                title: 'Encrypted in transit and at rest',
                desc: 'TLS 1.3 via AWS CloudFront on every request; S3 and database storage encrypted with AES-256.',
              },
              {
                title: 'Role-based freelancer access',
                desc: 'Freelancers see only their own events and call sheets. Contracts and package prices stay strictly with you.',
              },
              {
                title: 'One-click CSV & PDF export',
                desc: 'Export all clients, wedding events, GST invoices and signed contracts whenever you want.',
              },
              {
                title: 'Automated daily backups',
                desc: 'Point-in-time recovery ensures no more "someone accidentally deleted the Google Sheet".',
              },
              {
                title: 'Never sold, never trained on',
                desc: "No ads, no data brokers, and zero AI models trained on your couples' private wedding details.",
              },
              {
                title: 'Delete means permanent purge',
                desc: 'Close your studio workspace and everything is permanently purged from our cloud storage on request.',
              },
            ].map((sec, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white/[0.02] border border-white/10"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300 mb-3">
                  <Lock className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-white mb-1.5">{sec.title}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{sec.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 border-t border-white/10 bg-[#0E0F14]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-5xl font-normal text-white mb-3">
              The questions studio owners <span className="italic text-amber-300">ask first.</span>
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((f, i) => (
              <div
                key={i}
                className="rounded-2xl bg-white/[0.03] border border-white/10 overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-medium text-white">{f.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform ${
                      openFaq === i ? 'rotate-180 text-amber-300' : ''
                    }`}
                  />
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-5 text-xs sm:text-sm text-zinc-400 leading-relaxed border-t border-white/5 pt-3">
                    {f.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <footer className="py-16 border-t border-white/10 bg-[#08080A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/15 border border-amber-500/30 text-center mb-12">
            <h2 className="text-3xl sm:text-5xl font-normal text-white mb-4">
              Built in public, <span className="italic text-amber-300">with photographers.</span>
            </h2>
            <p className="text-zinc-300 text-sm sm:text-base max-w-xl mx-auto mb-6">
              Try the full Studio CRM, test WhatsApp OTP Contract Signing, or submit a live test
              enquiry right now.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={() => onOpenApp('overview')}
                className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-semibold text-sm transition cursor-pointer"
              >
                Launch Studio CRM Workspace →
              </button>
              <button
                onClick={() => onOpenPortal('proj-201')}
                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-sm transition cursor-pointer"
              >
                Open Sample Couple Portal
              </button>
              <button
                onClick={onOpenEnquiryForm}
                className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-200 font-medium text-sm transition cursor-pointer"
              >
                Open Public Lead Capture Form
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-amber-400" />
              <span className="text-zinc-300 font-semibold">LensPod Studio CRM</span>
              <span>• Hosted on AWS S3 & CloudFront</span>
            </div>
            <div>© 2026 LensPod Technologies. Made for wedding photography studios.</div>
          </div>
        </div>
      </footer>
    </div>
  );
};
