import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  FileCheck2,
  FileText,
  Film,
  IndianRupee,
  MapPin,
  Printer,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useStudio, formatINR } from '../context/StudioContext';
import { PaymentMilestone, WeddingProject } from '../types/studio';

interface ClientPortalProps {
  initialProjectId?: string;
  onBackToApp: () => void;
  onBackToLanding: () => void;
}

export const ClientPortal: React.FC<ClientPortalProps> = ({
  initialProjectId,
  onBackToApp,
  onBackToLanding,
}) => {
  const {
    db,
    signContractWithOtp,
    confirmClientEvents,
    recordPayment,
  } = useStudio();

  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    initialProjectId || db.projects[0]?.id || 'proj-201'
  );
  const [activeTab, setActiveTab] = useState<'schedule' | 'contract' | 'deliverables' | 'payments'>(
    'contract'
  );
  const [otpSent, setOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState('');
  const [signerPhone, setSignerPhone] = useState('');
  const [otpError, setOtpError] = useState('');
  const [invoiceModal, setInvoiceModal] = useState<{
    project: WeddingProject;
    milestone: PaymentMilestone;
  } | null>(null);

  const project =
    db.projects.find((p) => p.id === selectedProjectId) || db.projects[0];

  if (!project) {
    return (
      <div className="min-h-screen bg-[#0B0B0E] text-white flex items-center justify-center p-6">
        <div className="text-center">
          <p className="mb-4">No projects found.</p>
          <button
            onClick={onBackToApp}
            className="px-4 py-2 rounded-lg bg-amber-400 text-black font-semibold"
          >
            Back to Studio CRM
          </button>
        </div>
      </div>
    );
  }

  const paidTotal = project.payments
    .filter((m) => m.status === 'Paid')
    .reduce((s, m) => s + m.amount, 0);
  const balanceDue = project.totalPackageValue - paidTotal;

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError('');
    const ok = signContractWithOtp(
      project.id,
      otpValue,
      signerPhone || project.clientPhone
    );
    if (!ok) {
      setOtpError('Invalid OTP. Enter 4829 to verify signature.');
    } else {
      setOtpValue('');
      setOtpSent(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0C10] text-[#F5F3EF]">
      {/* Demo Control Bar (hidden on print) */}
      <div className="no-print bg-[#16151D] border-b border-white/10 px-4 py-2.5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onBackToLanding}
              className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Landing
            </button>
            <span className="text-zinc-600">|</span>
            <button
              onClick={onBackToApp}
              className="text-xs text-amber-300 hover:text-amber-200 font-medium cursor-pointer"
            >
              Switch to Studio Owner CRM →
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400">Previewing Couple Portal:</span>
            <select
              value={project.id}
              onChange={(e) => {
                setSelectedProjectId(e.target.value);
                setOtpSent(false);
                setOtpError('');
              }}
              className="bg-black/50 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-amber-400"
            >
              {db.projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.coupleName} ({p.city}) — {p.contractSigned ? 'OTP Signed' : 'Unsigned'}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Branded Studio Header */}
      <div className="no-print relative border-b border-white/10 bg-gradient-to-b from-amber-500/10 via-[#121118] to-[#0D0C10] py-10 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-amber-300 font-semibold mb-2">
                <Camera className="w-3.5 h-3.5" /> {db.studio.studioName} • Client Portal
              </div>
              <h1 className="text-4xl sm:text-5xl font-serif-editorial text-white mb-2">
                {project.coupleName}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-zinc-300">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-amber-400" /> {project.primaryDate}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-amber-400" /> {project.city}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-amber-200 text-xs">
                  {project.packageName}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-right">
                <div className="text-[11px] text-zinc-400">Current Stage</div>
                <div className="text-sm font-semibold text-amber-300">{project.stage}</div>
              </div>
              <div className="px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-right">
                <div className="text-[11px] text-zinc-400">Contract Status</div>
                <div className="text-sm font-semibold">
                  {project.contractSigned ? (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Signed via OTP
                    </span>
                  ) : (
                    <span className="text-amber-400">Signature Required</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Portal Navigation Tabs */}
          <div className="flex flex-wrap gap-2 mt-8">
            {[
              { id: 'contract' as const, label: '1. Contract & OTP Signing', icon: FileCheck2 },
              { id: 'schedule' as const, label: '2. Events & Crew Schedule', icon: Calendar },
              { id: 'deliverables' as const, label: '3. Galleries & Deliverables', icon: Film },
              { id: 'payments' as const, label: '4. Payments & GST Invoices', icon: IndianRupee },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition cursor-pointer ${
                    activeTab === t.id
                      ? 'bg-amber-400 text-black font-semibold shadow-lg shadow-amber-500/20'
                      : 'bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08] border border-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="no-print max-w-5xl mx-auto px-4 py-8">
        {/* TAB 1: CONTRACT & WHATSAPP OTP SIGNING */}
        {activeTab === 'contract' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 p-6 sm:p-8 rounded-2xl bg-[#14131A] border border-white/10 space-y-6">
              <div className="flex items-start justify-between border-b border-white/10 pb-5">
                <div>
                  <span className="text-xs uppercase tracking-widest text-amber-300 font-semibold">
                    Wedding Photography & Cinematography Agreement
                  </span>
                  <h2 className="text-2xl font-serif-editorial text-white mt-1">
                    {project.coupleName} × {db.studio.studioName}
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Agreement ID: {project.id.toUpperCase()} • Created {project.createdAt}
                  </p>
                </div>
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-zinc-300 flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print PDF
                </button>
              </div>

              <div className="space-y-4 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                <div className="p-4 rounded-xl bg-black/30 border border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="text-[11px] text-zinc-400 uppercase">Client (Couple)</div>
                    <div className="font-semibold text-white">{project.coupleName}</div>
                    <div className="text-xs text-zinc-400">{project.clientPhone}</div>
                    <div className="text-xs text-zinc-400">{project.clientEmail}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-zinc-400 uppercase">Studio</div>
                    <div className="font-semibold text-white">{db.studio.studioName}</div>
                    <div className="text-xs text-zinc-400">GSTIN: {db.studio.gstin}</div>
                    <div className="text-xs text-zinc-400">{db.studio.city}</div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-white mb-2">
                    1. Covered Events & Crew Allocation ({project.events.length} Functions)
                  </h4>
                  <div className="space-y-2">
                    {project.events.map((ev) => (
                      <div
                        key={ev.id}
                        className="p-3 rounded-lg bg-white/[0.03] border border-white/5 flex flex-wrap justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-white">{ev.name}</span> • {ev.date} (
                          {ev.time}) — <span className="text-zinc-400">{ev.venue}</span>
                        </div>
                        <span className="text-amber-300">{ev.crew.length} Crew Assigned</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-white mb-2">
                    2. Agreed Deliverables ({project.deliverables.length} Items)
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-xs text-zinc-300">
                    {project.deliverables.map((d) => (
                      <li key={d.id}>
                        <span className="text-white font-medium">{d.title}</span> ({d.type}) — Est.
                        Delivery: {d.dueDate}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold text-white mb-2">
                    3. Package Commercials & Payment Schedule
                  </h4>
                  <p className="text-xs text-zinc-400 mb-2">
                    Total Agreed Package Fee: <b className="text-white">{formatINR(project.totalPackageValue)}</b>{' '}
                    (SAC Code 998386). Booking retainer of 30% locks the dates and crew roster.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-white mb-1">
                    4. Archival, RAW Policy & Force Majeure
                  </h4>
                  <p className="text-xs text-zinc-400">
                    Curated high-resolution edited JPEGs and films are hosted on your portal for 12
                    months. Dual-slot camera backup and daily RAID sync are maintained throughout the
                    shoot.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: WhatsApp OTP Signing Box */}
            <div className="lg:col-span-4">
              <div className="p-6 rounded-2xl bg-[#16151E] border border-amber-400/30 sticky top-6">
                {project.contractSigned ? (
                  <div className="space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[11px] uppercase tracking-wider font-bold text-emerald-400">
                        Digitally Signed & Verified
                      </span>
                      <h3 className="text-lg font-semibold text-white mt-0.5">
                        WhatsApp OTP Signature Active
                      </h3>
                    </div>
                    <div className="p-3.5 rounded-xl bg-black/40 border border-emerald-500/20 space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-zinc-400">Signed By:</span>
                        <span className="text-white font-medium">{project.coupleName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-400">Verified WhatsApp:</span>
                        <span className="text-emerald-300 font-mono">
                          {project.contractSignedPhone || project.clientPhone}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-400">Timestamp:</span>
                        <span className="text-zinc-200">{project.contractSignedAt}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-400">Verification Method:</span>
                        <span className="text-amber-300">WhatsApp 2FA OTP</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="w-11 h-11 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
                      <FileCheck2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        Sign Contract via WhatsApp OTP
                      </h3>
                      <p className="text-xs text-zinc-400 mt-1">
                        No printing or scanning required. Verify with a 4-digit OTP sent to your
                        WhatsApp number.
                      </p>
                    </div>

                    {!otpSent ? (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs text-zinc-400 mb-1">
                            Your WhatsApp Number
                          </label>
                          <input
                            type="text"
                            value={signerPhone || project.clientPhone}
                            onChange={(e) => setSignerPhone(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                          />
                        </div>
                        <button
                          onClick={() => setOtpSent(true)}
                          className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-semibold text-xs sm:text-sm transition cursor-pointer"
                        >
                          Send 4-Digit OTP on WhatsApp
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleVerifyOtp} className="space-y-3">
                        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-200">
                          <Sparkles className="w-3.5 h-3.5 inline mr-1 text-emerald-400" />
                          WhatsApp OTP sent to <b>{signerPhone || project.clientPhone}</b>! Use demo
                          OTP code: <b className="font-mono underline">{project.contractOtpCode}</b>
                        </div>
                        <div>
                          <label className="block text-xs text-zinc-400 mb-1">
                            Enter 4-Digit OTP Code
                          </label>
                          <input
                            type="text"
                            maxLength={4}
                            placeholder="4829"
                            value={otpValue}
                            onChange={(e) => setOtpValue(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-amber-400/50 text-center font-mono text-lg tracking-widest text-white"
                            required
                          />
                        </div>
                        {otpError && <p className="text-xs text-rose-400">{otpError}</p>}
                        <button
                          type="submit"
                          className="w-full py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-semibold text-sm transition cursor-pointer"
                        >
                          Verify OTP & Sign Agreement
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: EVENTS & CREW SCHEDULE */}
        {activeTab === 'schedule' && (
          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  Wedding Functions, Venues & Crew Roster
                </h3>
                <p className="text-xs text-zinc-400">
                  Please confirm your final event timings, venue locations, and guest counts 15 days
                  prior to the wedding.
                </p>
              </div>
              {project.eventsConfirmedByClient ? (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4" /> Event Schedule Confirmed by Couple
                </span>
              ) : (
                <button
                  onClick={() => confirmClientEvents(project.id)}
                  className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-semibold transition cursor-pointer"
                >
                  Confirm All Event Timings & Venues
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {project.events.map((ev) => (
                <div
                  key={ev.id}
                  className="p-6 rounded-2xl bg-[#14131A] border border-white/10 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-semibold text-amber-300">{ev.date}</span>
                      <span className="text-xs text-zinc-400 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {ev.time}
                      </span>
                    </div>
                    <h4 className="text-xl font-semibold text-white mb-1">{ev.name}</h4>
                    <p className="text-xs text-zinc-300 flex items-center gap-1.5 mb-4">
                      <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" /> {ev.venue} •{' '}
                      {ev.guestCount} Guests
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/10">
                    <div className="text-[11px] uppercase tracking-wider text-zinc-400 mb-2">
                      Assigned Studio Crew ({ev.crew.length})
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {ev.crew.map((c) => (
                        <div
                          key={c.crewId}
                          className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs"
                        >
                          <span className="text-white font-medium">{c.crewName}</span>
                          <span className="text-zinc-400"> • {c.role}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: DELIVERABLES & GALLERIES */}
        {activeTab === 'deliverables' && (
          <div className="space-y-4">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-white">
                Your Wedding Galleries, Films & Print Albums
              </h3>
              <p className="text-xs text-zinc-400">
                The moment our post-production team publishes a gallery or film, you receive a
                WhatsApp alert and the link unlocks below.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {project.deliverables.map((del) => {
                const isReady = del.status === 'Ready for Client' || del.status === 'Approved';
                return (
                  <div
                    key={del.id}
                    className="p-5 rounded-2xl bg-[#14131A] border border-white/10 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/10 text-zinc-300">
                          {del.type}
                        </span>
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                            isReady
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          {del.status}
                        </span>
                      </div>
                      <h4 className="text-base font-semibold text-white mb-1">{del.title}</h4>
                      <p className="text-xs text-zinc-400 mb-4">
                        Lead Editor: {del.assignedEditorName} • Target Delivery: {del.dueDate}
                      </p>
                    </div>

                    {del.deliveryUrl ? (
                      <a
                        href={del.deliveryUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-semibold transition"
                      >
                        Open Gallery / Watch Film <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <div className="py-2.5 px-3 rounded-xl bg-white/[0.03] border border-white/5 text-center text-xs text-zinc-500">
                        In Post-Production Queue — You'll be notified on WhatsApp when ready
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: PAYMENTS & GST INVOICES */}
        {activeTab === 'payments' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
                <div className="text-xs text-zinc-400 mb-1">Total Package Value</div>
                <div className="text-2xl font-bold text-white">
                  {formatINR(project.totalPackageValue)}
                </div>
                <div className="text-[11px] text-zinc-500 mt-1">SAC 998386 • GST Invoice Ready</div>
              </div>
              <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25">
                <div className="text-xs text-emerald-300 mb-1">Total Paid to Date</div>
                <div className="text-2xl font-bold text-emerald-400">{formatINR(paidTotal)}</div>
                <div className="text-[11px] text-emerald-300/70 mt-1">
                  Instant WhatsApp Receipt Verified
                </div>
              </div>
              <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/25">
                <div className="text-xs text-amber-300 mb-1">Remaining Balance</div>
                <div className="text-2xl font-bold text-amber-300">{formatINR(balanceDue)}</div>
                <div className="text-[11px] text-amber-200/70 mt-1">
                  UPI ID: {db.studio.upiId}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {project.payments.map((m) => (
                <div
                  key={m.id}
                  className="p-5 rounded-2xl bg-[#14131A] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2.5 mb-1">
                      <span className="text-base font-semibold text-white">{m.title}</span>
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                          m.status === 'Paid'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {m.status}
                      </span>
                    </div>
                    <div className="text-xs text-zinc-400">
                      Due Date: {m.dueDate} • Invoice: {m.invoiceNumber}
                      {m.paidAt && ` • Paid on ${m.paidAt} via ${m.paymentMethod}`}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right mr-2">
                      <div className="text-lg font-bold text-white">{formatINR(m.amount)}</div>
                    </div>
                    <button
                      onClick={() => setInvoiceModal({ project, milestone: m })}
                      className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" /> GST Invoice
                    </button>
                    {m.status !== 'Paid' && (
                      <button
                        onClick={() => recordPayment(project.id, m.id, 'UPI')}
                        className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <CreditCard className="w-3.5 h-3.5" /> Pay Now (UPI)
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Printable GST Tax Invoice Modal */}
      {invoiceModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white text-zinc-900 rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl">
            <div className="no-print flex items-center justify-between pb-4 mb-6 border-b border-zinc-200">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                GST Tax Invoice & Payment Receipt Preview
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                </button>
                <button
                  onClick={() => setInvoiceModal(null)}
                  className="px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-xs font-semibold text-zinc-700 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-zinc-900">{db.studio.studioName}</h2>
                <p className="text-xs text-zinc-600">{db.studio.city}</p>
                <p className="text-xs text-zinc-600">GSTIN: {db.studio.gstin}</p>
                <p className="text-xs text-zinc-600">SAC: {db.studio.sacCode}</p>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-zinc-900">TAX INVOICE</div>
                <div className="text-xs text-zinc-600">
                  Invoice #: <b>{invoiceModal.milestone.invoiceNumber}</b>
                </div>
                <div className="text-xs text-zinc-600">
                  Date: {invoiceModal.milestone.paidAt || invoiceModal.milestone.dueDate}
                </div>
                <span
                  className={`inline-block mt-1 px-2 py-0.5 rounded text-[11px] font-bold uppercase ${
                    invoiceModal.milestone.status === 'Paid'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {invoiceModal.milestone.status}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 mb-6 text-xs">
              <div className="text-zinc-500 uppercase font-semibold mb-1">Billed To:</div>
              <div className="font-bold text-sm text-zinc-900">
                {invoiceModal.project.coupleName}
              </div>
              <div>
                {invoiceModal.project.city} • {invoiceModal.project.clientPhone} •{' '}
                {invoiceModal.project.clientEmail}
              </div>
            </div>

            {(() => {
              const gross = invoiceModal.milestone.amount;
              const taxable = Math.round(gross / 1.18);
              const cgst = Math.round((gross - taxable) / 2);
              const sgst = gross - taxable - cgst;
              return (
                <table className="w-full text-xs border-collapse mb-6">
                  <thead>
                    <tr className="border-b-2 border-zinc-300 text-left text-zinc-600">
                      <th className="py-2">Description</th>
                      <th className="py-2">SAC</th>
                      <th className="py-2 text-right">Amount (INR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200">
                    <tr>
                      <td className="py-3">
                        <div className="font-semibold text-zinc-900">
                          {invoiceModal.milestone.title} — {invoiceModal.project.packageName}
                        </div>
                        <div className="text-zinc-500">
                          Wedding Photography & Cinematography ({invoiceModal.project.primaryDate})
                        </div>
                      </td>
                      <td className="py-3">998386</td>
                      <td className="py-3 text-right font-medium">{formatINR(taxable)}</td>
                    </tr>
                    <tr>
                      <td className="py-2 text-zinc-600" colSpan={2}>
                        CGST (9%)
                      </td>
                      <td className="py-2 text-right">{formatINR(cgst)}</td>
                    </tr>
                    <tr>
                      <td className="py-2 text-zinc-600" colSpan={2}>
                        SGST (9%)
                      </td>
                      <td className="py-2 text-right">{formatINR(sgst)}</td>
                    </tr>
                    <tr className="border-t-2 border-zinc-900 font-bold text-sm">
                      <td className="py-3" colSpan={2}>
                        Total Invoice Amount (Incl. 18% GST)
                      </td>
                      <td className="py-3 text-right">{formatINR(gross)}</td>
                    </tr>
                  </tbody>
                </table>
              );
            })()}

            <div className="text-xs text-zinc-500 flex justify-between items-center pt-4 border-t border-zinc-200">
              <span>UPI ID: {db.studio.upiId}</span>
              <span>Computer generated GST Tax Invoice via LensPod Studio CRM</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
