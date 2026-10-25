export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Quote Sent'
  | 'Negotiating'
  | 'Booked'
  | 'Lost';

export type LeadSource =
  | 'Website Form'
  | 'Instagram DM'
  | 'WedMeGood'
  | 'Client Referral'
  | 'WhatsApp Direct';

export interface QuoteItem {
  id: string;
  title: string;
  description: string;
  qty: number;
  rate: number;
}

export interface Lead {
  id: string;
  coupleName: string;
  phone: string;
  email: string;
  weddingDate: string;
  city: string;
  venue: string;
  eventsCount: number;
  eventsRequested: string[];
  estimatedBudget: number;
  quotedAmount: number;
  status: LeadStatus;
  source: LeadSource;
  assignedTo: string;
  notes: string;
  createdAt: string;
  quoteItems: QuoteItem[];
  quoteRevision: number;
}

export type ProjectStage =
  | 'Contract & Onboarding'
  | 'Pre-Wedding & Planning'
  | 'Shoot Scheduled'
  | 'Post-Production'
  | 'Selection & Album'
  | 'Delivered & Settled';

export interface CrewAssignment {
  crewId: string;
  crewName: string;
  role: string;
  fee: number;
  paid: boolean;
}

export interface WeddingEvent {
  id: string;
  name: string; // e.g., Haldi, Mehendi, Sangeet, Muhurtham, Reception
  date: string;
  time: string;
  venue: string;
  guestCount: number;
  crew: CrewAssignment[];
}

export type DeliverableStatus =
  | 'Pending Raw'
  | 'Editing in Progress'
  | 'Internal Review'
  | 'Ready for Client'
  | 'Approved';

export interface Deliverable {
  id: string;
  title: string; // e.g., "Teaser Reel (90s)", "Full Candid Gallery (800+ photos)", "Cinematic Film (25m)", "Canvera 40-Sheet Album"
  type: 'Photo Gallery' | 'Cinematic Film' | 'Teaser / Reel' | 'Print Album' | 'Raw Footage';
  assignedEditorId: string;
  assignedEditorName: string;
  dueDate: string;
  status: DeliverableStatus;
  deliveryUrl?: string;
  clientFeedback?: string;
}

export interface PaymentMilestone {
  id: string;
  title: string; // e.g., "Booking Advance (30%)", "Event Coverage Milestone (50%)", "Final Deliverable Handover (20%)"
  percentage: number;
  amount: number;
  dueDate: string;
  status: 'Paid' | 'Pending' | 'Overdue';
  paidAt?: string;
  paymentMethod?: 'UPI' | 'Bank NEFT/RTGS' | 'Card' | 'Cash';
  invoiceNumber?: string;
}

export interface WeddingProject {
  id: string;
  slug: string;
  coupleName: string;
  clientPhone: string;
  clientEmail: string;
  primaryDate: string;
  city: string;
  packageName: string;
  stage: ProjectStage;
  totalPackageValue: number;
  gstPercentage: number; // 18% standard SAC 998386
  contractSigned: boolean;
  contractSignedAt?: string;
  contractSignedPhone?: string;
  contractOtpCode: string;
  eventsConfirmedByClient: boolean;
  events: WeddingEvent[];
  deliverables: Deliverable[];
  payments: PaymentMilestone[];
  createdAt: string;
}

export interface CrewMember {
  id: string;
  name: string;
  role:
    | 'Lead Candid Photographer'
    | 'Cinematographer'
    | 'Drone Pilot'
    | 'Traditional Photographer'
    | 'Senior Video Editor'
    | 'Colorist & Photo Editor'
    | 'Album Designer';
  type: 'In-House' | 'Freelancer';
  phone: string;
  city: string;
  defaultPerEventRate: number;
  avatarInitials: string;
}

export interface AutomationRule {
  id: string;
  key: string;
  title: string;
  recipientType: 'client' | 'crew' | 'lead' | 'you';
  channel: 'WhatsApp + Email' | 'WhatsApp Only';
  triggerDescription: string;
  templatePreview: string;
  enabled: boolean;
  sentCount: number;
}

export interface AutomationLog {
  id: string;
  ruleTitle: string;
  recipientName: string;
  recipientPhone: string;
  recipientRole: 'client' | 'crew' | 'lead' | 'you';
  message: string;
  timestamp: string;
  status: 'Delivered' | 'Read';
}

export interface StudioProfile {
  studioName: string;
  tagline: string;
  ownerName: string;
  city: string;
  phone: string;
  email: string;
  gstin: string;
  sacCode: string;
  portalDomain: string;
  plan: 'Free' | 'Plus' | 'Max';
  upiId: string;
}

export interface StudioDatabase {
  studio: StudioProfile;
  leads: Lead[];
  projects: WeddingProject[];
  crew: CrewMember[];
  automations: AutomationRule[];
  automationLogs: AutomationLog[];
}
