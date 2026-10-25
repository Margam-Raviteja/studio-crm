import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AutomationLog,
  CrewAssignment,
  CrewMember,
  DeliverableStatus,
  Lead,
  LeadStatus,
  ProjectStage,
  QuoteItem,
  StudioDatabase,
  StudioProfile,
  WeddingEvent,
  WeddingProject,
} from '../types/studio';
import { SEED_DATABASE } from '../data/seedData';

const STORAGE_KEY = 'lenspod_studio_db_v1';
const API_BASE = import.meta.env.VITE_API_URL || '';

interface StudioContextValue {
  db: StudioDatabase;
  backendConnected: boolean;
  toastMessage: string | null;
  clearToast: () => void;
  showToast: (msg: string) => void;
  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'quoteRevision' | 'quoteItems' | 'status'>) => Lead;
  updateLeadStatus: (leadId: string, status: LeadStatus) => void;
  updateLeadQuote: (leadId: string, items: QuoteItem[], notes?: string) => void;
  convertLeadToProject: (leadId: string) => WeddingProject | null;
  updateProjectStage: (projectId: string, stage: ProjectStage) => void;
  signContractWithOtp: (projectId: string, otpInput: string, signerPhone: string) => boolean;
  confirmClientEvents: (projectId: string) => void;
  addEventToProject: (projectId: string, event: Omit<WeddingEvent, 'id' | 'crew'>) => void;
  assignCrewToEvent: (projectId: string, eventId: string, crewId: string, fee: number) => void;
  toggleCrewPaid: (projectId: string, eventId: string, crewId: string) => void;
  updateDeliverable: (
    projectId: string,
    deliverableId: string,
    status: DeliverableStatus,
    deliveryUrl?: string
  ) => void;
  recordPayment: (
    projectId: string,
    paymentId: string,
    method: 'UPI' | 'Bank NEFT/RTGS' | 'Card' | 'Cash'
  ) => void;
  addCrewMember: (member: Omit<CrewMember, 'id' | 'avatarInitials'>) => void;
  toggleAutomation: (ruleId: string) => void;
  triggerTestAutomation: (ruleId: string) => void;
  updateStudioProfile: (profile: Partial<StudioProfile>) => void;
  resetDemoData: () => void;
}

const StudioContext = createContext<StudioContextValue | undefined>(undefined);

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const StudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<StudioDatabase>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore storage errors
    }
    return SEED_DATABASE;
  });

  const [backendConnected, setBackendConnected] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const clearToast = () => setToastMessage(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 4500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Initial sync with backend API if running
  useEffect(() => {
    fetch(`${API_BASE}/api/state`)
      .then((res) => {
        if (!res.ok) throw new Error('No API');
        return res.json();
      })
      .then((remoteDb: StudioDatabase) => {
        if (remoteDb && remoteDb.studio) {
          setDb(remoteDb);
          setBackendConnected(true);
        }
      })
      .catch(() => {
        setBackendConnected(false);
      });
  }, []);

  // Persist to localStorage & sync to backend API
  const persistDb = (updater: (prev: StudioDatabase) => StudioDatabase) => {
    setDb((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      if (backendConnected) {
        fetch(`${API_BASE}/api/state`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(next),
        }).catch(() => {});
      }
      return next;
    });
  };

  const createAutomationLog = (
    prev: StudioDatabase,
    ruleKey: string,
    recipientName: string,
    recipientPhone: string,
    recipientRole: 'client' | 'crew' | 'lead' | 'you',
    message: string
  ): { automations: StudioDatabase['automations']; automationLogs: AutomationLog[] } => {
    const rule = prev.automations.find((r) => r.key === ruleKey);
    if (!rule || !rule.enabled) {
      return { automations: prev.automations, automationLogs: prev.automationLogs };
    }
    const newLog: AutomationLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ruleTitle: rule.title,
      recipientName,
      recipientPhone,
      recipientRole,
      message,
      timestamp: 'Just now',
      status: 'Delivered',
    };
    const automations = prev.automations.map((r) =>
      r.key === ruleKey ? { ...r, sentCount: r.sentCount + 1 } : r
    );
    return {
      automations,
      automationLogs: [newLog, ...prev.automationLogs],
    };
  };

  const addLead: StudioContextValue['addLead'] = (leadInput) => {
    const newLead: Lead = {
      ...leadInput,
      id: `lead-${Date.now().toString().slice(-4)}`,
      status: 'New',
      createdAt: new Date().toISOString(),
      quoteRevision: 1,
      quoteItems: [
        {
          id: `qi-${Date.now()}`,
          title: 'Signature Wedding Photography & Cinema Package',
          description: `Coverage for ${leadInput.eventsCount} events in ${leadInput.city}`,
          qty: 1,
          rate: leadInput.quotedAmount || leadInput.estimatedBudget || 250000,
        },
      ],
    };

    persistDb((prev) => {
      const ack = createAutomationLog(
        prev,
        'lead_auto_ack',
        newLead.coupleName,
        newLead.phone,
        'lead',
        `Hi ${newLead.coupleName}! Thank you for reaching out to ${prev.studio.studioName} for your wedding on ${newLead.weddingDate} in ${newLead.city}. We will share a custom quote shortly!`
      );
      const ownerAlert = createAutomationLog(
        { ...prev, ...ack },
        'owner_new_lead_alert',
        `${prev.studio.ownerName} (You)`,
        prev.studio.phone,
        'you',
        `🔥 New Lead Alert! ${newLead.coupleName} enquired for ${newLead.weddingDate} (${newLead.city}, Budget: ${formatINR(newLead.estimatedBudget)}).`
      );
      return {
        ...prev,
        leads: [newLead, ...prev.leads],
        automations: ownerAlert.automations,
        automationLogs: ownerAlert.automationLogs,
      };
    });

    showToast(`New enquiry captured for ${newLead.coupleName} + WhatsApp auto-reply sent!`);
    return newLead;
  };

  const updateLeadStatus = (leadId: string, status: LeadStatus) => {
    persistDb((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === leadId ? { ...l, status } : l)),
    }));
    showToast(`Lead status updated to "${status}"`);
  };

  const updateLeadQuote = (leadId: string, items: QuoteItem[], notes?: string) => {
    const total = items.reduce((sum, item) => sum + item.qty * item.rate, 0);
    persistDb((prev) => ({
      ...prev,
      leads: prev.leads.map((l) =>
        l.id === leadId
          ? {
              ...l,
              quoteItems: items,
              quotedAmount: total,
              quoteRevision: l.quoteRevision + 1,
              status: l.status === 'New' ? 'Quote Sent' : l.status,
              notes: notes !== undefined ? notes : l.notes,
            }
          : l
      ),
    }));
    showToast(`Quote updated (${formatINR(total)}) & saved as revision`);
  };

  const convertLeadToProject = (leadId: string): WeddingProject | null => {
    const lead = db.leads.find((l) => l.id === leadId);
    if (!lead) return null;

    const pkgValue = lead.quotedAmount || lead.estimatedBudget || 300000;
    const slug = `${lead.coupleName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}-${lead.city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

    const newProject: WeddingProject = {
      id: `proj-${Date.now().toString().slice(-4)}`,
      slug,
      coupleName: lead.coupleName,
      clientPhone: lead.phone,
      clientEmail: lead.email,
      primaryDate: lead.weddingDate,
      city: lead.city,
      packageName: lead.quoteItems[0]?.title || 'Custom Wedding Collection',
      stage: 'Contract & Onboarding',
      totalPackageValue: pkgValue,
      gstPercentage: 18,
      contractSigned: false,
      contractOtpCode: '4829',
      eventsConfirmedByClient: false,
      createdAt: new Date().toISOString().slice(0, 10),
      events: (lead.eventsRequested.length ? lead.eventsRequested : ['Mehendi', 'Sangeet', 'Wedding']).map(
        (evName, idx) => ({
          id: `ev-${Date.now()}-${idx}`,
          name: evName,
          date: lead.weddingDate,
          time: idx === 0 ? '11:00 AM - 04:00 PM' : '06:30 PM - 11:30 PM',
          venue: lead.venue || `${lead.city} Resort`,
          guestCount: 250,
          crew: [
            {
              crewId: 'crew-1',
              crewName: 'Kabir Verma',
              role: 'Lead Candid Photographer',
              fee: 18000,
              paid: false,
            },
          ],
        })
      ),
      deliverables: [
        {
          id: `del-${Date.now()}-1`,
          title: 'Wedding Teaser Reel (90 Seconds)',
          type: 'Teaser / Reel',
          assignedEditorId: 'crew-5',
          assignedEditorName: 'Siddharth Menon',
          dueDate: lead.weddingDate,
          status: 'Pending Raw',
        },
        {
          id: `del-${Date.now()}-2`,
          title: 'Full Curated Candid Gallery (800+ Photos)',
          type: 'Photo Gallery',
          assignedEditorId: 'crew-4',
          assignedEditorName: 'Rhea Sharma',
          dueDate: lead.weddingDate,
          status: 'Pending Raw',
        },
      ],
      payments: [
        {
          id: `pay-${Date.now()}-1`,
          title: 'Booking Retainer (30%)',
          percentage: 30,
          amount: Math.round(pkgValue * 0.3),
          dueDate: new Date().toISOString().slice(0, 10),
          status: 'Pending',
          invoiceNumber: `INV-2026-${Math.floor(150 + Math.random() * 800)}`,
        },
        {
          id: `pay-${Date.now()}-2`,
          title: 'Wedding Coverage Milestone (50%)',
          percentage: 50,
          amount: Math.round(pkgValue * 0.5),
          dueDate: lead.weddingDate,
          status: 'Pending',
          invoiceNumber: `INV-2026-${Math.floor(150 + Math.random() * 800)}`,
        },
        {
          id: `pay-${Date.now()}-3`,
          title: 'Final Deliverables Handover (20%)',
          percentage: 20,
          amount: Math.round(pkgValue * 0.2),
          dueDate: lead.weddingDate,
          status: 'Pending',
          invoiceNumber: `INV-2026-${Math.floor(150 + Math.random() * 800)}`,
        },
      ],
    };

    persistDb((prev) => {
      const portalNotify = createAutomationLog(
        prev,
        'new_project_portal',
        newProject.coupleName,
        newProject.clientPhone,
        'client',
        `Hi ${newProject.coupleName} ✨ Welcome to ${prev.studio.studioName}! Your client portal is live at ${prev.studio.portalDomain}/${newProject.slug}. Use OTP 4829 to sign your contract.`
      );
      return {
        ...prev,
        leads: prev.leads.map((l) => (l.id === leadId ? { ...l, status: 'Booked' } : l)),
        projects: [newProject, ...prev.projects],
        automations: portalNotify.automations,
        automationLogs: portalNotify.automationLogs,
      };
    });

    showToast(`Converted ${lead.coupleName} to active Wedding Project & sent Client Portal link on WhatsApp!`);
    return newProject;
  };

  const updateProjectStage = (projectId: string, stage: ProjectStage) => {
    persistDb((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === projectId ? { ...p, stage } : p)),
    }));
    showToast(`Project moved to "${stage}"`);
  };

  const signContractWithOtp = (projectId: string, otpInput: string, signerPhone: string): boolean => {
    const proj = db.projects.find((p) => p.id === projectId);
    if (!proj) return false;
    if (otpInput.trim() !== proj.contractOtpCode && otpInput.trim() !== '4829') {
      return false;
    }

    const signedAt = new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    persistDb((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              contractSigned: true,
              contractSignedAt: signedAt,
              contractSignedPhone: signerPhone || p.clientPhone,
              stage: p.stage === 'Contract & Onboarding' ? 'Pre-Wedding & Planning' : p.stage,
            }
          : p
      ),
    }));

    showToast(`Contract digitally signed via WhatsApp OTP by ${proj.coupleName}!`);
    return true;
  };

  const confirmClientEvents = (projectId: string) => {
    persistDb((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? { ...p, eventsConfirmedByClient: true } : p
      ),
    }));
    showToast('Event schedule, venues & guest counts confirmed!');
  };

  const addEventToProject = (projectId: string, eventInput: Omit<WeddingEvent, 'id' | 'crew'>) => {
    const newEv: WeddingEvent = {
      ...eventInput,
      id: `ev-${Date.now()}`,
      crew: [],
    };
    persistDb((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? { ...p, events: [...p.events, newEv] } : p
      ),
    }));
    showToast(`Added event "${eventInput.name}"`);
  };

  const assignCrewToEvent = (projectId: string, eventId: string, crewId: string, fee: number) => {
    const crewMember = db.crew.find((c) => c.id === crewId);
    const project = db.projects.find((p) => p.id === projectId);
    const event = project?.events.find((e) => e.id === eventId);
    if (!crewMember || !project || !event) return;

    const assignment: CrewAssignment = {
      crewId: crewMember.id,
      crewName: crewMember.name,
      role: crewMember.role,
      fee: fee || crewMember.defaultPerEventRate,
      paid: false,
    };

    persistDb((prev) => {
      const crewNotify = createAutomationLog(
        prev,
        'crew_event_assigned',
        crewMember.name,
        crewMember.phone,
        'crew',
        `Hey ${crewMember.name} 📸 You have been assigned as ${crewMember.role} for ${project.coupleName} (${event.name}) on ${event.date} at ${event.venue}.`
      );
      return {
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                events: p.events.map((ev) =>
                  ev.id === eventId
                    ? {
                        ...ev,
                        crew: [...ev.crew.filter((c) => c.crewId !== crewId), assignment],
                      }
                    : ev
                ),
              }
            : p
        ),
        automations: crewNotify.automations,
        automationLogs: crewNotify.automationLogs,
      };
    });

    showToast(`Assigned ${crewMember.name} & sent WhatsApp call-sheet notification!`);
  };

  const toggleCrewPaid = (projectId: string, eventId: string, crewId: string) => {
    persistDb((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              events: p.events.map((ev) =>
                ev.id === eventId
                  ? {
                      ...ev,
                      crew: ev.crew.map((c) =>
                        c.crewId === crewId ? { ...c, paid: !c.paid } : c
                      ),
                    }
                  : ev
              ),
            }
          : p
      ),
    }));
    showToast('Updated crew payout status');
  };

  const updateDeliverable = (
    projectId: string,
    deliverableId: string,
    status: DeliverableStatus,
    deliveryUrl?: string
  ) => {
    const proj = db.projects.find((p) => p.id === projectId);
    const del = proj?.deliverables.find((d) => d.id === deliverableId);

    persistDb((prev) => {
      let nextAutomations = prev.automations;
      let nextLogs = prev.automationLogs;

      if (proj && del && status === 'Ready for Client') {
        const res = createAutomationLog(
          prev,
          'deliverable_ready',
          proj.coupleName,
          proj.clientPhone,
          'client',
          `Exciting news ${proj.coupleName}! 🥂 Your "${del.title}" is now live in your ${prev.studio.studioName} portal.`
        );
        nextAutomations = res.automations;
        nextLogs = res.automationLogs;
      }

      return {
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                deliverables: p.deliverables.map((d) =>
                  d.id === deliverableId
                    ? {
                        ...d,
                        status,
                        deliveryUrl: deliveryUrl !== undefined ? deliveryUrl : d.deliveryUrl,
                      }
                    : d
                ),
              }
            : p
        ),
        automations: nextAutomations,
        automationLogs: nextLogs,
      };
    });

    showToast(
      status === 'Ready for Client'
        ? `Deliverable published & WhatsApp alert sent to ${proj?.coupleName}!`
        : `Deliverable updated to "${status}"`
    );
  };

  const recordPayment = (
    projectId: string,
    paymentId: string,
    method: 'UPI' | 'Bank NEFT/RTGS' | 'Card' | 'Cash'
  ) => {
    const proj = db.projects.find((p) => p.id === projectId);
    const pay = proj?.payments.find((m) => m.id === paymentId);
    if (!proj || !pay) return;

    const today = new Date().toISOString().slice(0, 10);

    persistDb((prev) => {
      const receiptNotify = createAutomationLog(
        prev,
        'payment_received_receipt',
        proj.coupleName,
        proj.clientPhone,
        'client',
        `Thank you ${proj.coupleName}! 🎉 We have received ${formatINR(pay.amount)} towards "${pay.title}" via ${method}. GST Invoice ${pay.invoiceNumber} is ready in your portal.`
      );

      return {
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                payments: p.payments.map((m) =>
                  m.id === paymentId
                    ? { ...m, status: 'Paid', paidAt: today, paymentMethod: method }
                    : m
                ),
              }
            : p
        ),
        automations: receiptNotify.automations,
        automationLogs: receiptNotify.automationLogs,
      };
    });

    showToast(`Recorded ${formatINR(pay.amount)} (${method}) & sent WhatsApp GST Receipt!`);
  };

  const addCrewMember = (memberInput: Omit<CrewMember, 'id' | 'avatarInitials'>) => {
    const initials = memberInput.name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const newCrew: CrewMember = {
      ...memberInput,
      id: `crew-${Date.now()}`,
      avatarInitials: initials || 'CR',
    };

    persistDb((prev) => ({
      ...prev,
      crew: [...prev.crew, newCrew],
    }));
    showToast(`Added ${newCrew.name} (${newCrew.role}) to studio roster`);
  };

  const toggleAutomation = (ruleId: string) => {
    persistDb((prev) => ({
      ...prev,
      automations: prev.automations.map((r) =>
        r.id === ruleId ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  };

  const triggerTestAutomation = (ruleId: string) => {
    const rule = db.automations.find((r) => r.id === ruleId);
    if (!rule) return;

    persistDb((prev) => {
      const sampleMsg = rule.templatePreview
        .replace('{{couple_name}}', 'Aarav & Meera')
        .replace('{{studio_name}}', prev.studio.studioName)
        .replace('{{portal_link}}', `https://${prev.studio.portalDomain}/aarav-meera`)
        .replace('{{crew_name}}', 'Kabir Verma')
        .replace('{{role}}', 'Lead Candid Photographer')
        .replace('{{event_name}}', 'Lakefront Royal Pheras')
        .replace('{{event_date}}', '12 Nov 2026')
        .replace('{{venue}}', 'Chunda Palace, Udaipur')
        .replace('{{editor_name}}', 'Siddharth Menon')
        .replace('{{deliverable_title}}', '90s Wedding Teaser')
        .replace('{{due_date}}', '18 Nov 2026')
        .replace('{{milestone_title}}', 'Pre-Event Coverage Milestone (50%)')
        .replace('{{amount}}', '2,40,000')
        .replace('{{invoice_no}}', 'INV-2026-112')
        .replace('{{wedding_date}}', '14 Dec 2026')
        .replace('{{city}}', 'Udaipur')
        .replace('{{budget}}', '4,50,000');

      const newLog: AutomationLog = {
        id: `log-${Date.now()}`,
        ruleTitle: `${rule.title} (Test Dispatch)`,
        recipientName:
          rule.recipientType === 'client'
            ? 'Aarav & Meera'
            : rule.recipientType === 'crew'
            ? 'Kabir Verma'
            : rule.recipientType === 'lead'
            ? 'Aanya & Rishabh'
            : `${prev.studio.ownerName} (You)`,
        recipientPhone: prev.studio.phone,
        recipientRole: rule.recipientType,
        message: sampleMsg,
        timestamp: 'Just now',
        status: 'Delivered',
      };

      return {
        ...prev,
        automations: prev.automations.map((r) =>
          r.id === ruleId ? { ...r, sentCount: r.sentCount + 1 } : r
        ),
        automationLogs: [newLog, ...prev.automationLogs],
      };
    });

    showToast(`Dispatched test WhatsApp message for "${rule.title}"!`);
  };

  const updateStudioProfile = (profile: Partial<StudioProfile>) => {
    persistDb((prev) => ({
      ...prev,
      studio: { ...prev.studio, ...profile },
    }));
    showToast('Studio settings saved');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setDb(SEED_DATABASE);
    if (backendConnected) {
      fetch(`${API_BASE}/api/reset`, { method: 'POST' }).catch(() => {});
    }
    showToast('Reset workspace to fresh demo studio data');
  };

  return (
    <StudioContext.Provider
      value={{
        db,
        backendConnected,
        toastMessage,
        clearToast,
        showToast,
        addLead,
        updateLeadStatus,
        updateLeadQuote,
        convertLeadToProject,
        updateProjectStage,
        signContractWithOtp,
        confirmClientEvents,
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
      }}
    >
      {children}
    </StudioContext.Provider>
  );
};

export const useStudio = (): StudioContextValue => {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error('useStudio must be used inside StudioProvider');
  }
  return ctx;
};
