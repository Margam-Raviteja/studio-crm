import React, { useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  Briefcase,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Cloud,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  FileCheck2,
  FileText,
  Film,
  FolderKanban,
  Home,
  IndianRupee,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Printer,
  RefreshCw,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  Zap,
} from 'lucide-react';
import { useStudio, formatINR } from '../context/StudioContext';
import {
  CrewMember,
  DeliverableStatus,
  Lead,
  LeadStatus,
  PaymentMilestone,
  ProjectStage,
  QuoteItem,
  WeddingProject,
} from '../types/studio';

interface StudioDashboardProps {
  initialTab?: string;
  onBackToLanding: () => void;
  onOpenPortal: (projectId: string) => void;
  onOpenEnquiryForm: () => void;
}

const PROJECT_STAGES: ProjectStage[] = [
  'Contract & Onboarding',
  'Pre-Wedding & Planning',
  'Shoot Scheduled',
  'Post-Production',
  'Selection & Album',
  'Delivered & Settled',
];

const LEAD_STATUSES: LeadStatus[] = [
  'New',
  'Contacted',
  'Quote Sent',
  'Negotiating',
  'Booked',
  'Lost',
];

const DELIVERABLE_STATUSES: DeliverableStatus[] = [
  'Pending Raw',
  'Editing in Progress',
  'Internal Review',
  'Ready for Client',
  'Approved',
];

export const StudioDashboard: React.FC<StudioDashboardProps> = ({
  initialTab = 'overview',
  onBackToLanding,
  onOpenPortal,
  onOpenEnquiryForm,
}) => {
  const {
    db,
    backendConnected,
    showToast,
    addLead,
    updateLeadStatus,
    updateLeadQuote,
    convertLeadToProject,
    updateProjectStage,
    addEventToProject,
    assignCrewToEvent,
    toggleCrewPaid,
    updateDeliverable,
    recordPayment,
    addCrewMember,
    toggleAutomation,
    triggerTestAutomation,
    updateStudioProfile,
    resetDemoData,
  } = useStudio();

  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const [rolePerspective, setRolePerspective] = useState<'owner' | 'freelancer'>('owner');
  const [selectedLeadId, setSelectedLeadId] = useState<string>(db.leads[0]?.id || '');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(db.projects[0]?.id || '');
  const [showNewLeadModal, setShowNewLeadModal] = useState(false);
  const [showNewCrewModal, setShowNewCrewModal] = useState(false);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [invoiceModal, setInvoiceModal] = useState<{
    project: WeddingProject;
    milestone: PaymentMilestone;
  } | null>(null);

  // New Lead modal state
  const [newLeadForm, setNewLeadForm] = useState({
    coupleName: '',
    phone: '+91 ',
    email: '',
    weddingDate: '2026-12-20',
    city: 'Bengaluru',
    venue: '',
    eventsCount: 3,
    estimatedBudget: 350000,
    source: 'Instagram DM' as Lead['source'],
    notes: '',
  });

  // New Event modal state
  const [newEventForm, setNewEventForm] = useState({
    name: 'Haldi & Mehendi Carnival',
    date: '2026-11-11',
    time: '10:30 AM - 03:30 PM',
    venue: 'Palace Courtyard',
    guestCount: 200,
  });

  // New Crew modal state
  const [newCrewForm, setNewCrewForm] = useState({
    name: '',
    role: 'Lead Candid Photographer' as CrewMember['role'],
    type: 'Freelancer' as CrewMember['type'],
    phone: '+91 ',
    city: 'Bengaluru',
    defaultPerEventRate: 15000,
  });

  // Crew assignment state inside Project view
  const [assignState, setAssignState] = useState<{
    eventId: string;
    crewId: string;
    fee: number;
  }>({
    eventId: '',
    crewId: db.crew[0]?.id || '',
    fee: 18000,
  });

  // Financial aggregates
  const totalBookedRevenue = db.projects.reduce((s, p) => s + p.totalPackageValue, 0);
  const totalCollected = db.projects.reduce(
    (s, p) =>
      s + p.payments.filter((m) => m.status === 'Paid').reduce((ms, m) => ms + m.amount, 0),
    0
  );
  const totalPendingReceivables = totalBookedRevenue - totalCollected;
  const totalCrewExpense = db.projects.reduce(
    (s, p) => s + p.events.reduce((es, ev) => es + ev.crew.reduce((cs, c) => cs + c.fee, 0), 0),
    0
  );
  const netStudioProfit = totalBookedRevenue - totalCrewExpense;

  const selectedLead = db.leads.find((l) => l.id === selectedLeadId) || db.leads[0];
  const selectedProject = db.projects.find((p) => p.id === selectedProjectId) || db.projects[0];

  const handleExportCsv = () => {
    const headers = [
      'Project ID',
      'Couple Name',
      'City',
      'Primary Date',
      'Stage',
      'Package Value (INR)',
      'Contract Signed',
    ];
    const rows = db.projects.map((p) => [
      p.id,
      `"${p.coupleName}"`,
      `"${p.city}"`,
      p.primaryDate,
      `"${p.stage}"`,
      p.totalPackageValue,
      p.contractSigned ? 'Yes (OTP)' : 'No',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lenspod-studio-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported all studio projects to CSV!');
  };

  const handleAddLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadForm.coupleName.trim()) return;
    const created = addLead({
      coupleName: newLeadForm.coupleName,
      phone: newLeadForm.phone,
      email: newLeadForm.email || 'couple@gmail.com',
      weddingDate: newLeadForm.weddingDate,
      city: newLeadForm.city,
      venue: newLeadForm.venue || 'Luxury Venue',
      eventsCount: newLeadForm.eventsCount,
      eventsRequested: ['Mehendi', 'Sangeet', 'Wedding'],
      estimatedBudget: Number(newLeadForm.estimatedBudget),
      quotedAmount: Number(newLeadForm.estimatedBudget),
      source: newLeadForm.source,
      assignedTo: db.studio.ownerName,
      notes: newLeadForm.notes,
    });
    setSelectedLeadId(created.id);
    setShowNewLeadModal(false);
    setNewLeadForm({
      coupleName: '',
      phone: '+91 ',
      email: '',
      weddingDate: '2026-12-20',
      city: 'Bengaluru',
      venue: '',
      eventsCount: 3,
      estimatedBudget: 350000,
      source: 'Instagram DM',
      notes: '',
    });
  };

  const handleConvertLead = (leadId: string) => {
    const proj = convertLeadToProject(leadId);
    if (proj) {
      setSelectedProjectId(proj.id);
      setActiveTab('projects');
    }
  };

  const handleAddQuoteItem = (lead: Lead) => {
    const newItem: QuoteItem = {
      id: `qi-${Date.now()}`,
      title: 'Additional Drone / Same-Day Edit Add-On',
      description: '4K Aerial + on-site highlight edit',
      qty: 1,
      rate: 25000,
    };
    updateLeadQuote(lead.id, [...lead.quoteItems, newItem]);
  };

  const handleRemoveQuoteItem = (lead: Lead, itemId: string) => {
    if (lead.quoteItems.length <= 1) return;
    updateLeadQuote(
      lead.id,
      lead.quoteItems.filter((i) => i.id !== itemId)
    );
  };

  const handleAddCrewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCrewForm.name.trim()) return;
    addCrewMember(newCrewForm);
    setShowNewCrewModal(false);
    setNewCrewForm({
      name: '',
      role: 'Lead Candid Photographer',
      type: 'Freelancer',
      phone: '+91 ',
      city: 'Bengaluru',
      defaultPerEventRate: 15000,
    });
  };

  const handleAddEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;
    addEventToProject(selectedProject.id, newEventForm);
    setShowAddEventModal(false);
  };

  return (
    <div className="min-h-screen bg-[#0B0B0E] text-[#F5F3EF] flex flex-col lg:flex-row">
      {/* Sidebar Navigation */}
      <aside className="no-print w-full lg:w-64 bg-[#111218] border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col justify-between shrink-0">
        <div>
          {/* Brand Header */}
          <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-black font-bold">
                <Camera className="w-4 h-4 stroke-[2.3]" />
              </div>
              <div>
                <div className="text-sm font-bold text-white leading-none">
                  {db.studio.studioName}
                </div>
                <div className="text-[11px] text-amber-300 mt-0.5 flex items-center gap-1">
                  <span>{db.studio.plan} Plan</span>
                  <span>•</span>
                  <span className="text-emerald-400">
                    {backendConnected ? 'API Live' : 'Cloud Sync'}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onBackToLanding}
              title="Back to Marketing Site"
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white text-xs cursor-pointer"
            >
              <Home className="w-4 h-4" />
            </button>
          </div>

          {/* Role Perspective Switcher */}
          <div className="px-4 pt-4 pb-2">
            <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold mb-1.5">
              Workspace Role View
            </div>
            <div className="grid grid-cols-2 p-1 rounded-xl bg-black/40 border border-white/10 text-xs">
              <button
                onClick={() => setRolePerspective('owner')}
                className={`py-1.5 rounded-lg font-medium transition cursor-pointer ${
                  rolePerspective === 'owner'
                    ? 'bg-amber-400 text-black font-semibold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Studio Owner
              </button>
              <button
                onClick={() => {
                  setRolePerspective('freelancer');
                  setActiveTab('crew');
                }}
                className={`py-1.5 rounded-lg font-medium transition cursor-pointer ${
                  rolePerspective === 'freelancer'
                    ? 'bg-emerald-400 text-black font-semibold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Crew View
              </button>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {[
              { id: 'overview', label: 'Studio Overview', icon: LayoutDashboard },
              {
                id: 'leads',
                label: 'Enquiries & Quotes',
                icon: Sparkles,
                badge: db.leads.filter((l) => l.status !== 'Booked').length,
              },
              {
                id: 'projects',
                label: 'Wedding Projects',
                icon: FolderKanban,
                badge: db.projects.length,
              },
              { id: 'crew', label: 'Crew & Post-Prod', icon: Users },
              { id: 'finances', label: 'Finances & GST', icon: IndianRupee },
              {
                id: 'automations',
                label: 'WhatsApp Automations',
                icon: MessageSquare,
                badge: db.automations.filter((a) => a.enabled).length,
              },
              { id: 'settings', label: 'Settings & AWS', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition shrink-0 cursor-pointer ${
                    active
                      ? 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/10 text-zinc-200">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Quick Links */}
        <div className="hidden lg:block p-4 border-t border-white/10 space-y-2">
          <button
            onClick={() => onOpenPortal(selectedProject?.id || 'proj-201')}
            className="w-full py-2 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold flex items-center justify-between cursor-pointer"
          >
            <span>Open Client Portal</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onOpenEnquiryForm}
            className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 text-xs font-medium flex items-center justify-between cursor-pointer"
          >
            <span>Public Lead Form</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="no-print flex-1 min-w-0 overflow-y-auto">
        {/* Top Utility Header */}
        <header className="px-6 py-4 bg-[#111218]/80 backdrop-blur border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-white capitalize">
              {activeTab === 'overview' && 'Studio Command Center'}
              {activeTab === 'leads' && 'Enquiries & Quote Builder'}
              {activeTab === 'projects' && 'Wedding Projects & Client Portals'}
              {activeTab === 'crew' && 'Crew Roster, Call Sheets & Post-Production'}
              {activeTab === 'finances' && 'Finances, Profitability & GST Invoices'}
              {activeTab === 'automations' && 'WhatsApp & Email Automation Engine'}
              {activeTab === 'settings' && 'Studio Settings, Data Export & AWS Hosting'}
            </h1>
            <p className="text-xs text-zinc-400">
              {db.studio.studioName} • GSTIN: {db.studio.gstin} • Portal: {db.studio.portalDomain}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setShowNewLeadModal(true)}
              className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> New Enquiry
            </button>
            <button
              onClick={handleExportCsv}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>
        </header>

        <div className="p-6 max-w-7xl mx-auto space-y-6">
          {/* ==========================================
              MODULE 1: OVERVIEW DASHBOARD
             ========================================== */}
          {activeTab === 'overview' && (
            <>
              {/* KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-[#14151D] border border-white/10">
                  <div className="text-xs text-zinc-400 mb-1">Total Booked Weddings Value</div>
                  <div className="text-2xl font-bold text-white">
                    {formatINR(totalBookedRevenue)}
                  </div>
                  <div className="text-xs text-emerald-400 mt-2">
                    {db.projects.length} Active Wedding Projects
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#14151D] border border-white/10">
                  <div className="text-xs text-zinc-400 mb-1">Payments Collected</div>
                  <div className="text-2xl font-bold text-emerald-400">
                    {formatINR(totalCollected)}
                  </div>
                  <div className="text-xs text-amber-300 mt-2">
                    Pending Dues: {formatINR(totalPendingReceivables)}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#14151D] border border-white/10">
                  <div className="text-xs text-zinc-400 mb-1">Net Studio Profit (After Crew)</div>
                  <div className="text-2xl font-bold text-amber-300">
                    {formatINR(netStudioProfit)}
                  </div>
                  <div className="text-xs text-zinc-400 mt-2">
                    Crew Fees Allocated: {formatINR(totalCrewExpense)}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#14151D] border border-white/10">
                  <div className="text-xs text-zinc-400 mb-1">WhatsApp Messages Automated</div>
                  <div className="text-2xl font-bold text-white">
                    {db.automations.reduce((s, a) => s + a.sentCount, 0)}
                  </div>
                  <div className="text-xs text-emerald-400 mt-2">
                    ~{db.projects.length * 6} hrs of studio admin saved
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Active Weddings Pipeline */}
                <div className="lg:col-span-7 p-6 rounded-2xl bg-[#14151D] border border-white/10">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        Active Wedding Projects
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Click any wedding to manage events, crew, deliverables or launch couple
                        portal
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('projects')}
                      className="text-xs text-amber-300 hover:underline cursor-pointer"
                    >
                      View all →
                    </button>
                  </div>

                  <div className="space-y-3">
                    {db.projects.map((p) => {
                      const paid = p.payments
                        .filter((m) => m.status === 'Paid')
                        .reduce((s, m) => s + m.amount, 0);
                      return (
                        <div
                          key={p.id}
                          className="p-4 rounded-xl bg-black/30 border border-white/10 hover:border-amber-400/40 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-white text-base">
                                {p.coupleName}
                              </span>
                              <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300">
                                {p.stage}
                              </span>
                              {p.contractSigned ? (
                                <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3" /> OTP Signed
                                </span>
                              ) : (
                                <span className="text-[11px] text-rose-300">Unsigned</span>
                              )}
                            </div>
                            <div className="text-xs text-zinc-400">
                              {p.city} • {p.primaryDate} • {p.events.length} Functions •{' '}
                              {p.deliverables.length} Deliverables
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <div className="text-right mr-2">
                              <div className="text-sm font-bold text-white">
                                {formatINR(p.totalPackageValue)}
                              </div>
                              <div className="text-[11px] text-emerald-400">
                                Paid: {formatINR(paid)}
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                setSelectedProjectId(p.id);
                                setActiveTab('projects');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-white cursor-pointer"
                            >
                              Manage
                            </button>
                            <button
                              onClick={() => onOpenPortal(p.id)}
                              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-xs font-semibold cursor-pointer"
                            >
                              Portal
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Live WhatsApp Automation Feed */}
                <div className="lg:col-span-5 p-6 rounded-2xl bg-[#14151D] border border-white/10">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        Recent Automated WhatsApp Dispatches
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Sent automatically from {db.studio.studioName}
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('automations')}
                      className="text-xs text-amber-300 hover:underline cursor-pointer"
                    >
                      Configure →
                    </button>
                  </div>

                  <div className="space-y-3">
                    {db.automationLogs.slice(0, 4).map((log) => (
                      <div
                        key={log.id}
                        className="p-3.5 rounded-xl bg-[#0D1E16] border border-emerald-500/25 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-emerald-300">
                            {log.ruleTitle} → {log.recipientName}
                          </span>
                          <span className="text-zinc-400">{log.timestamp}</span>
                        </div>
                        <p className="text-xs text-zinc-200 leading-relaxed">{log.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ==========================================
              MODULE 2: LEADS & QUOTE BUILDER
             ========================================== */}
          {activeTab === 'leads' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Leads Inbox List */}
              <div className="lg:col-span-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Enquiries Inbox ({db.leads.length})
                  </span>
                  <button
                    onClick={onOpenEnquiryForm}
                    className="text-xs text-amber-300 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    Open Public Enquiry Form <ExternalLink className="w-3 h-3" />
                  </button>
                </div>

                {db.leads.map((lead) => (
                  <div
                    key={lead.id}
                    onClick={() => setSelectedLeadId(lead.id)}
                    className={`p-4 rounded-2xl border transition cursor-pointer ${
                      selectedLead?.id === lead.id
                        ? 'bg-amber-500/10 border-amber-400/50'
                        : 'bg-[#14151D] border-white/10 hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-white text-base">{lead.coupleName}</span>
                      <span
                        className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${
                          lead.status === 'Booked'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {lead.status}
                      </span>
                    </div>
                    <div className="text-xs text-zinc-400 mb-2">
                      {lead.city} • {lead.weddingDate} • {lead.source}
                    </div>
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-white/5">
                      <span className="text-zinc-400">
                        Quote Rev #{lead.quoteRevision}:{' '}
                        <b className="text-white">{formatINR(lead.quotedAmount)}</b>
                      </span>
                      <span className="text-amber-300 font-medium">View Quote →</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right: Quote Builder & Lead Conversion */}
              {selectedLead && (
                <div className="lg:col-span-7 p-6 rounded-2xl bg-[#14151D] border border-white/10 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-2xl font-bold text-white">{selectedLead.coupleName}</h2>
                        <span className="text-xs px-2 py-0.5 rounded bg-white/10 text-zinc-300">
                          Rev #{selectedLead.quoteRevision}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">
                        {selectedLead.phone} • {selectedLead.email} • {selectedLead.venue},{' '}
                        {selectedLead.city}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={selectedLead.status}
                        onChange={(e) =>
                          updateLeadStatus(selectedLead.id, e.target.value as LeadStatus)
                        }
                        className="bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        {LEAD_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            Status: {st}
                          </option>
                        ))}
                      </select>

                      {selectedLead.status !== 'Booked' && (
                        <button
                          onClick={() => handleConvertLead(selectedLead.id)}
                          className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" /> Convert to Project
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Requested Events */}
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                      Requested Functions ({selectedLead.eventsRequested.length})
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedLead.eventsRequested.map((ev, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-zinc-200"
                        >
                          {ev}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Interactive Quote Builder */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        Itemized Quotation Builder
                      </span>
                      <button
                        onClick={() => handleAddQuoteItem(selectedLead)}
                        className="text-xs text-amber-300 hover:text-amber-200 font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Line Item
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {selectedLead.quoteItems.map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-xl bg-black/40 border border-white/10 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                        >
                          <div className="sm:col-span-7">
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) => {
                                const updated = selectedLead.quoteItems.map((qi, i) =>
                                  i === idx ? { ...qi, title: e.target.value } : qi
                                );
                                updateLeadQuote(selectedLead.id, updated);
                              }}
                              className="w-full bg-transparent text-sm font-semibold text-white focus:outline-none border-b border-transparent focus:border-amber-400"
                            />
                            <input
                              type="text"
                              value={item.description}
                              onChange={(e) => {
                                const updated = selectedLead.quoteItems.map((qi, i) =>
                                  i === idx ? { ...qi, description: e.target.value } : qi
                                );
                                updateLeadQuote(selectedLead.id, updated);
                              }}
                              className="w-full bg-transparent text-xs text-zinc-400 focus:outline-none mt-0.5"
                            />
                          </div>
                          <div className="sm:col-span-4 flex items-center gap-2 justify-end">
                            <span className="text-xs text-zinc-500">₹</span>
                            <input
                              type="number"
                              step={5000}
                              value={item.rate}
                              onChange={(e) => {
                                const updated = selectedLead.quoteItems.map((qi, i) =>
                                  i === idx ? { ...qi, rate: Number(e.target.value) || 0 } : qi
                                );
                                updateLeadQuote(selectedLead.id, updated);
                              }}
                              className="w-28 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-right text-sm font-semibold text-amber-300"
                            />
                          </div>
                          <div className="sm:col-span-1 text-right">
                            <button
                              onClick={() => handleRemoveQuoteItem(selectedLead, item.id)}
                              className="text-zinc-500 hover:text-rose-400 p-1 cursor-pointer"
                              title="Remove line item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-center justify-between">
                      <div>
                        <div className="text-xs text-amber-200">
                          Total Quoted Package (Revision #{selectedLead.quoteRevision})
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          Client Estimated Budget: {formatINR(selectedLead.estimatedBudget)}
                        </div>
                      </div>
                      <div className="text-2xl font-bold text-amber-300">
                        {formatINR(selectedLead.quotedAmount)}
                      </div>
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Discovery Call & Couple Notes
                    </label>
                    <p className="p-3.5 rounded-xl bg-black/30 border border-white/5 text-xs text-zinc-300">
                      {selectedLead.notes}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              MODULE 3: WEDDING PROJECTS & PORTALS
             ========================================== */}
          {activeTab === 'projects' && selectedProject && (
            <div className="space-y-6">
              {/* Project Selector Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#14151D] border border-white/10">
                <div className="flex flex-wrap items-center gap-2">
                  {db.projects.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedProjectId(p.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        selectedProject.id === p.id
                          ? 'bg-amber-400 text-black'
                          : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      {p.coupleName} ({p.city})
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2.5">
                  <select
                    value={selectedProject.stage}
                    onChange={(e) =>
                      updateProjectStage(selectedProject.id, e.target.value as ProjectStage)
                    }
                    className="bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-amber-300 font-semibold"
                  >
                    {PROJECT_STAGES.map((st) => (
                      <option key={st} value={st}>
                        Stage: {st}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => onOpenPortal(selectedProject.id)}
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    Launch Couple Portal <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Project Details Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Events & Crew Schedule (7 cols) */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="p-6 rounded-2xl bg-[#14151D] border border-white/10 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-semibold text-white">
                          Wedding Events & Crew Assignments ({selectedProject.events.length})
                        </h3>
                        <p className="text-xs text-zinc-400">
                          Assigning a crew member sends them an automatic WhatsApp call sheet
                        </p>
                      </div>
                      <button
                        onClick={() => setShowAddEventModal(true)}
                        className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Event
                      </button>
                    </div>

                    {selectedProject.events.map((ev) => (
                      <div
                        key={ev.id}
                        className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="font-semibold text-white text-sm">{ev.name}</div>
                            <div className="text-xs text-zinc-400">
                              {ev.date} • {ev.time} • {ev.venue} ({ev.guestCount} guests)
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          {ev.crew.map((c) => (
                            <div
                              key={c.crewId}
                              className="px-3 py-2 rounded-lg bg-white/[0.03] border border-white/5 flex items-center justify-between text-xs"
                            >
                              <div>
                                <span className="font-medium text-white">{c.crewName}</span>
                                <span className="text-zinc-400"> • {c.role}</span>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="font-semibold text-zinc-200">
                                  {formatINR(c.fee)}
                                </span>
                                <button
                                  onClick={() =>
                                    toggleCrewPaid(selectedProject.id, ev.id, c.crewId)
                                  }
                                  className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                                    c.paid
                                      ? 'bg-emerald-500/20 text-emerald-300'
                                      : 'bg-amber-500/20 text-amber-300'
                                  }`}
                                >
                                  {c.paid ? 'Paid ✓' : 'Mark Paid'}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Quick Assign Crew Bar */}
                        <div className="pt-2 border-t border-white/5 flex flex-wrap items-center gap-2">
                          <select
                            value={assignState.crewId}
                            onChange={(e) => {
                              const found = db.crew.find((cm) => cm.id === e.target.value);
                              setAssignState({
                                eventId: ev.id,
                                crewId: e.target.value,
                                fee: found?.defaultPerEventRate || 15000,
                              });
                            }}
                            className="bg-black/60 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-zinc-200"
                          >
                            {db.crew.map((cm) => (
                              <option key={cm.id} value={cm.id}>
                                {cm.name} — {cm.role} ({formatINR(cm.defaultPerEventRate)})
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => {
                              const found =
                                db.crew.find((cm) => cm.id === assignState.crewId) || db.crew[0];
                              if (found) {
                                assignCrewToEvent(
                                  selectedProject.id,
                                  ev.id,
                                  found.id,
                                  found.defaultPerEventRate
                                );
                              }
                            }}
                            className="px-2.5 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 text-xs font-medium cursor-pointer"
                          >
                            + Assign & Notify on WhatsApp
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Deliverables & Payments (5 cols) */}
                <div className="lg:col-span-5 space-y-6">
                  {/* Deliverables Tracker */}
                  <div className="p-6 rounded-2xl bg-[#14151D] border border-white/10 space-y-4">
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        Post-Production Deliverables
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Setting status to "Ready for Client" notifies the couple on WhatsApp
                      </p>
                    </div>

                    <div className="space-y-3">
                      {selectedProject.deliverables.map((d) => (
                        <div
                          key={d.id}
                          className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-xs font-semibold text-white">{d.title}</div>
                              <div className="text-[11px] text-zinc-400">
                                Editor: {d.assignedEditorName} • Due: {d.dueDate}
                              </div>
                            </div>
                            <select
                              value={d.status}
                              onChange={(e) =>
                                updateDeliverable(
                                  selectedProject.id,
                                  d.id,
                                  e.target.value as DeliverableStatus,
                                  d.deliveryUrl ||
                                    `https://gallery.rawstories.in/${selectedProject.slug}`
                                )
                              }
                              className="bg-black/60 border border-white/15 rounded-lg px-2 py-1 text-[11px] text-amber-300"
                            >
                              {DELIVERABLE_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Payment Milestones */}
                  <div className="p-6 rounded-2xl bg-[#14151D] border border-white/10 space-y-4">
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        Payment Split & GST Invoices
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Package Total: {formatINR(selectedProject.totalPackageValue)}
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      {selectedProject.payments.map((m) => (
                        <div
                          key={m.id}
                          className="p-3.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between"
                        >
                          <div>
                            <div className="text-xs font-semibold text-white">{m.title}</div>
                            <div className="text-[11px] text-zinc-400">
                              Due: {m.dueDate} • {m.invoiceNumber}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white">
                              {formatINR(m.amount)}
                            </span>
                            {m.status === 'Paid' ? (
                              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold">
                                Paid
                              </span>
                            ) : (
                              <button
                                onClick={() =>
                                  recordPayment(selectedProject.id, m.id, 'UPI')
                                }
                                className="px-2.5 py-1 rounded-lg bg-amber-400 text-black text-[11px] font-semibold cursor-pointer"
                              >
                                Record Paid
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              MODULE 4: CREW & POST-PRODUCTION
             ========================================== */}
          {activeTab === 'crew' && (
            <div className="space-y-6">
              {rolePerspective === 'freelancer' && (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                      Role-Based Freelancer Access Active
                    </div>
                    <p className="text-xs text-zinc-300">
                      Viewing as <b>Kabir Verma (Lead Candid Photographer)</b>. Studio package
                      pricing, client phone numbers, and GST invoices are hidden.
                    </p>
                  </div>
                  <button
                    onClick={() => setRolePerspective('owner')}
                    className="px-3 py-1.5 rounded-lg bg-white/10 text-xs text-white cursor-pointer"
                  >
                    Switch to Owner View
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-white">
                    In-House Team & Freelancer Roster ({db.crew.length})
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Manage photographers, cinematographers, drone pilots & editors
                  </p>
                </div>
                <button
                  onClick={() => setShowNewCrewModal(true)}
                  className="px-3.5 py-2 rounded-xl bg-amber-400 text-black text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Crew Member
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {db.crew.map((member) => {
                  // Calculate assigned events & dues across projects
                  let assignedCount = 0;
                  let totalEarned = 0;
                  let unpaidDues = 0;
                  db.projects.forEach((p) =>
                    p.events.forEach((ev) =>
                      ev.crew.forEach((c) => {
                        if (c.crewId === member.id) {
                          assignedCount++;
                          totalEarned += c.fee;
                          if (!c.paid) unpaidDues += c.fee;
                        }
                      })
                    )
                  );

                  return (
                    <div
                      key={member.id}
                      className="p-5 rounded-2xl bg-[#14151D] border border-white/10 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300 font-bold text-sm">
                            {member.avatarInitials}
                          </div>
                          <span
                            className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium ${
                              member.type === 'In-House'
                                ? 'bg-sky-500/20 text-sky-300'
                                : 'bg-purple-500/20 text-purple-300'
                            }`}
                          >
                            {member.type}
                          </span>
                        </div>
                        <h4 className="text-base font-semibold text-white">{member.name}</h4>
                        <div className="text-xs text-amber-300 mb-1">{member.role}</div>
                        <div className="text-xs text-zinc-400 mb-4">
                          {member.city} • {member.phone}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-white/10 space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Standard Event Rate:</span>
                          <span className="text-white font-medium">
                            {formatINR(member.defaultPerEventRate)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Assigned Functions:</span>
                          <span className="text-zinc-200">{assignedCount} events</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Pending Dues:</span>
                          <span
                            className={
                              unpaidDues > 0
                                ? 'text-amber-300 font-semibold'
                                : 'text-emerald-400 font-medium'
                            }
                          >
                            {unpaidDues > 0 ? formatINR(unpaidDues) : 'All Settled ✓'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==========================================
              MODULE 5: FINANCES & GST INVOICES
             ========================================== */}
          {activeTab === 'finances' && (
            <div className="space-y-6">
              {/* Per-Wedding Profitability Table */}
              <div className="p-6 rounded-2xl bg-[#14151D] border border-white/10">
                <h3 className="text-base font-semibold text-white mb-1">
                  Real Profit Per Wedding (Package Value minus Crew Payouts)
                </h3>
                <p className="text-xs text-zinc-400 mb-4">
                  Automatic margin tracking across all booked weddings
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-zinc-400 text-xs uppercase">
                        <th className="py-3 pr-4">Couple & City</th>
                        <th className="py-3 pr-4">Package Value</th>
                        <th className="py-3 pr-4">Collected</th>
                        <th className="py-3 pr-4">Crew Allocation Cost</th>
                        <th className="py-3 pr-4">Net Profit</th>
                        <th className="py-3 text-right">Margin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {db.projects.map((p) => {
                        const collected = p.payments
                          .filter((m) => m.status === 'Paid')
                          .reduce((s, m) => s + m.amount, 0);
                        const crewCost = p.events.reduce(
                          (s, ev) => s + ev.crew.reduce((cs, c) => cs + c.fee, 0),
                          0
                        );
                        const net = p.totalPackageValue - crewCost;
                        const margin = Math.round((net / p.totalPackageValue) * 100);
                        return (
                          <tr key={p.id}>
                            <td className="py-3.5 pr-4 font-semibold text-white">
                              {p.coupleName}{' '}
                              <span className="text-xs font-normal text-zinc-400">({p.city})</span>
                            </td>
                            <td className="py-3.5 pr-4 text-white">
                              {formatINR(p.totalPackageValue)}
                            </td>
                            <td className="py-3.5 pr-4 text-emerald-400">
                              {formatINR(collected)}
                            </td>
                            <td className="py-3.5 pr-4 text-rose-300">{formatINR(crewCost)}</td>
                            <td className="py-3.5 pr-4 font-bold text-amber-300">
                              {formatINR(net)}
                            </td>
                            <td className="py-3.5 text-right">
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-semibold">
                                {margin}%
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* All GST Tax Invoices & Milestones */}
              <div className="p-6 rounded-2xl bg-[#14151D] border border-white/10">
                <h3 className="text-base font-semibold text-white mb-1">
                  GST Tax Invoices & Payment Milestones Ledger (SAC 998386)
                </h3>
                <p className="text-xs text-zinc-400 mb-4">
                  Click "Print GST Invoice" to generate a compliant CGST/SGST tax invoice PDF
                </p>

                <div className="space-y-2.5">
                  {db.projects.flatMap((p) =>
                    p.payments.map((m) => (
                      <div
                        key={m.id}
                        className="p-4 rounded-xl bg-black/40 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-amber-300">
                              {m.invoiceNumber}
                            </span>
                            <span className="text-sm font-semibold text-white">
                              {p.coupleName} — {m.title}
                            </span>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                                m.status === 'Paid'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {m.status}
                            </span>
                          </div>
                          <div className="text-xs text-zinc-400 mt-0.5">
                            Due: {m.dueDate}
                            {m.paidAt && ` • Paid on ${m.paidAt} via ${m.paymentMethod}`}
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className="text-base font-bold text-white mr-2">
                            {formatINR(m.amount)}
                          </span>
                          <button
                            onClick={() => setInvoiceModal({ project: p, milestone: m })}
                            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-white flex items-center gap-1 cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" /> Print GST Invoice
                          </button>
                          {m.status !== 'Paid' && (
                            <button
                              onClick={() => recordPayment(p.id, m.id, 'Bank NEFT/RTGS')}
                              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-xs font-semibold cursor-pointer"
                            >
                              Mark Paid
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              MODULE 6: WHATSAPP AUTOMATIONS
             ========================================== */}
          {activeTab === 'automations' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-3">
                <div className="mb-2">
                  <h3 className="text-base font-semibold text-white">
                    9 Studio WhatsApp & Email Automation Rules
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Toggle any trigger per studio or click "Test Dispatch" to fire a live notification
                  </p>
                </div>

                {db.automations.map((rule) => (
                  <div
                    key={rule.id}
                    className="p-4 rounded-2xl bg-[#14151D] border border-white/10 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-white">{rule.title}</span>
                        <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-white/10 text-amber-300">
                          To: {rule.recipientType}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => triggerTestAutomation(rule.id)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-medium cursor-pointer"
                        >
                          Test Dispatch
                        </button>
                        <button
                          onClick={() => toggleAutomation(rule.id)}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                            rule.enabled
                              ? 'bg-amber-400 text-black'
                              : 'bg-white/10 text-zinc-400'
                          }`}
                        >
                          {rule.enabled ? 'Enabled' : 'Paused'}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-zinc-400">{rule.triggerDescription}</p>
                    <div className="p-3 rounded-xl bg-black/40 border border-white/5 text-xs text-emerald-200/90 font-mono">
                      {rule.templatePreview}
                    </div>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-5">
                <div className="p-6 rounded-2xl bg-[#14151D] border border-white/10 sticky top-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-white">
                      Live WhatsApp Delivery Log ({db.automationLogs.length})
                    </h3>
                    <span className="text-xs text-emerald-400 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Connected
                    </span>
                  </div>

                  <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                    {db.automationLogs.map((log) => (
                      <div
                        key={log.id}
                        className="p-3.5 rounded-xl bg-[#0B2218] border border-emerald-500/30 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-emerald-300">
                            {log.ruleTitle} → {log.recipientName}
                          </span>
                          <span className="text-emerald-300/70">{log.timestamp}</span>
                        </div>
                        <p className="text-xs text-emerald-50 leading-relaxed">{log.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              MODULE 7: SETTINGS & AWS DEPLOYMENT
             ========================================== */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 p-6 rounded-2xl bg-[#14151D] border border-white/10 space-y-4">
                <h3 className="text-base font-semibold text-white">
                  Studio Profile, GSTIN & Custom Portal Domain
                </h3>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Studio Brand Name</label>
                    <input
                      type="text"
                      value={db.studio.studioName}
                      onChange={(e) => updateStudioProfile({ studioName: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Studio GSTIN</label>
                      <input
                        type="text"
                        value={db.studio.gstin}
                        onChange={(e) => updateStudioProfile({ gstin: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Studio UPI ID</label>
                      <input
                        type="text"
                        value={db.studio.upiId}
                        onChange={(e) => updateStudioProfile({ upiId: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Custom Client Portal Domain
                    </label>
                    <input
                      type="text"
                      value={db.studio.portalDomain}
                      onChange={(e) => updateStudioProfile({ portalDomain: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex flex-wrap gap-3">
                  <button
                    onClick={handleExportCsv}
                    className="px-4 py-2 rounded-xl bg-amber-400 text-black text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Export All Studio Data (CSV)
                  </button>
                  <button
                    onClick={resetDemoData}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Reset Demo Data
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 p-6 rounded-2xl bg-[#14151D] border border-sky-500/30 space-y-4">
                <div className="flex items-center gap-2 text-sky-300 text-xs font-semibold uppercase tracking-wider">
                  <Cloud className="w-4 h-4" /> AWS S3 + CloudFront Production Stack
                </div>
                <h3 className="text-lg font-semibold text-white">
                  Hosted on Amazon Web Services (Instead of Vercel)
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  This project includes a complete, production-ready AWS CloudFormation template (
                  <code className="text-amber-300">aws/cloudformation-s3-cloudfront.yaml</code>) and
                  automated Node.js SDK deployer (<code className="text-amber-300">aws/deploy.mjs</code>
                  ) that provisions:
                </p>
                <ul className="space-y-2 text-xs text-zinc-300">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" /> Private S3 Bucket with
                    AES-256 Server-Side Encryption
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" /> CloudFront Origin Access
                    Control (OAC) & Global Edge CDN (Mumbai, Hyderabad, Chennai, Delhi edge POPs)
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" /> Automatic SPA Routing (
                    <code>403/404 → /index.html</code>) & Brotli Compression
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" /> Serverless AWS Lambda +
                    API Gateway handler (<code>aws/lambda-api.mjs</code>)
                  </li>
                </ul>
                <div className="p-3.5 rounded-xl bg-black/60 border border-white/10 font-mono text-xs text-amber-200">
                  $ cd ~/studio-crm && npm run deploy:aws
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* MODAL: Add New Lead */}
      {showNewLeadModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161720] border border-white/15 rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Capture New Wedding Enquiry</h3>
            <form onSubmit={handleAddLeadSubmit} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Couple Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Niharika & Varun"
                  value={newLeadForm.coupleName}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, coupleName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">WhatsApp Phone *</label>
                  <input
                    type="text"
                    required
                    value={newLeadForm.phone}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Wedding Date *</label>
                  <input
                    type="date"
                    required
                    value={newLeadForm.weddingDate}
                    onChange={(e) =>
                      setNewLeadForm({ ...newLeadForm, weddingDate: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">City</label>
                  <input
                    type="text"
                    value={newLeadForm.city}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Budget (INR)</label>
                  <input
                    type="number"
                    step={25000}
                    value={newLeadForm.estimatedBudget}
                    onChange={(e) =>
                      setNewLeadForm({ ...newLeadForm, estimatedBudget: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewLeadModal(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-400 text-black text-xs font-semibold cursor-pointer"
                >
                  Save Lead & Auto-Reply on WhatsApp
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Add Crew Member */}
      {showNewCrewModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161720] border border-white/15 rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Add Photographer / Editor to Roster</h3>
            <form onSubmit={handleAddCrewSubmit} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Tanya Deshmukh"
                  value={newCrewForm.name}
                  onChange={(e) => setNewCrewForm({ ...newCrewForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Role</label>
                  <select
                    value={newCrewForm.role}
                    onChange={(e) =>
                      setNewCrewForm({
                        ...newCrewForm,
                        role: e.target.value as CrewMember['role'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
                  >
                    <option value="Lead Candid Photographer">Lead Candid Photographer</option>
                    <option value="Cinematographer">Cinematographer</option>
                    <option value="Drone Pilot">Drone Pilot</option>
                    <option value="Traditional Photographer">Traditional Photographer</option>
                    <option value="Senior Video Editor">Senior Video Editor</option>
                    <option value="Colorist & Photo Editor">Colorist & Photo Editor</option>
                    <option value="Album Designer">Album Designer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Per-Event Rate (INR)</label>
                  <input
                    type="number"
                    step={2000}
                    value={newCrewForm.defaultPerEventRate}
                    onChange={(e) =>
                      setNewCrewForm({
                        ...newCrewForm,
                        defaultPerEventRate: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewCrewModal(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-400 text-black text-xs font-semibold cursor-pointer"
                >
                  Add to Crew Roster
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Add Event to Project */}
      {showAddEventModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161720] border border-white/15 rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">
              Add Wedding Function to {selectedProject?.coupleName}
            </h3>
            <form onSubmit={handleAddEventSubmit} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Function Name *</label>
                <input
                  type="text"
                  required
                  value={newEventForm.name}
                  onChange={(e) => setNewEventForm({ ...newEventForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Date</label>
                  <input
                    type="date"
                    value={newEventForm.date}
                    onChange={(e) => setNewEventForm({ ...newEventForm, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Timing</label>
                  <input
                    type="text"
                    value={newEventForm.time}
                    onChange={(e) => setNewEventForm({ ...newEventForm, time: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Venue</label>
                <input
                  type="text"
                  value={newEventForm.venue}
                  onChange={(e) => setNewEventForm({ ...newEventForm, venue: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddEventModal(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-400 text-black text-xs font-semibold cursor-pointer"
                >
                  Add Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable GST Invoice Modal */}
      {invoiceModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white text-zinc-900 rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl">
            <div className="no-print flex items-center justify-between pb-4 mb-6 border-b border-zinc-200">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Official GST Tax Invoice (SAC 998386)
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
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-zinc-900">TAX INVOICE</div>
                <div className="text-xs text-zinc-600">
                  Invoice #: <b>{invoiceModal.milestone.invoiceNumber}</b>
                </div>
                <div className="text-xs text-zinc-600">
                  Date: {invoiceModal.milestone.paidAt || invoiceModal.milestone.dueDate}
                </div>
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
                          {invoiceModal.project.coupleName} — {invoiceModal.milestone.title}
                        </div>
                        <div className="text-zinc-500">{invoiceModal.project.packageName}</div>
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
                        Total Amount (Incl. 18% GST)
                      </td>
                      <td className="py-3 text-right">{formatINR(gross)}</td>
                    </tr>
                  </tbody>
                </table>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
