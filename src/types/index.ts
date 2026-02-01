// ============================================
// Company Types
// ============================================

export interface CaseStudy {
  id: string;
  clientName: string;
  industry: string;
  problem: string;
  solution: string;
  results: string;
}

export interface Company {
  id: string;
  name: string;
  website: string;
  description: string;
  services: string[];
  targetIndustries: string[];
  caseStudies: CaseStudy[];
  extractedContext: string;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// Client Types
// ============================================

export interface Person {
  name: string;
  role: string;
  linkedin?: string;
}

export interface ResearchData {
  description: string;
  recentNews: string[];
  keyPeople: Person[];
  painPoints: string[];
  competitors: string[];
  techStack: string[];
}

export interface Client {
  id: string;
  name: string;
  website: string;
  industry: string;
  size: string;
  researchData: ResearchData;
  notes: string;
  status: 'active' | 'prospect' | 'churned';
  createdAt: Date;
  updatedAt: Date;
  lastContactedAt: Date | null;
}

// ============================================
// Meeting Types
// ============================================

export interface Objection {
  objection: string;
  response: string;
}

export interface ActionItem {
  task: string;
  owner: 'us' | 'them';
  dueDate?: Date;
}

export interface PrepBrief {
  summary: string;
  talkingPoints: string[];
  questionsToAsk: string[];
  predictedObjections: Objection[];
  relevantCaseStudies: string[];
}

export interface PostMeetingSummary {
  keyDecisions: string[];
  actionItems: ActionItem[];
  nextSteps: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  followUpDraft: string;
}

export interface Meeting {
  id: string;
  clientId: string;
  title: string;
  date: Date;
  status: 'upcoming' | 'completed';
  prepBrief: PrepBrief | null;
  transcript: string | null;
  postMeetingSummary: PostMeetingSummary | null;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// Document Types
// ============================================

export type DocumentType = 'transcript' | 'document' | 'notes';

export interface Document {
  id: string;
  clientId: string | null;
  name: string;
  type: DocumentType;
  content: string;
  extractedText: string;
  createdAt: Date;
}

// ============================================
// API Types (for preload bridge)
// ============================================

export interface DatabaseAPI {
  // Company
  getCompany: () => Promise<Company | null>;
  saveCompany: (company: Omit<Company, 'createdAt' | 'updatedAt'>) => Promise<Company>;

  // Clients
  getClients: () => Promise<Client[]>;
  getClient: (id: string) => Promise<Client | null>;
  saveClient: (client: Omit<Client, 'createdAt' | 'updatedAt'>) => Promise<Client>;
  deleteClient: (id: string) => Promise<void>;

  // Meetings
  getMeetings: (clientId?: string) => Promise<Meeting[]>;
  getMeeting: (id: string) => Promise<Meeting | null>;
  saveMeeting: (meeting: Omit<Meeting, 'createdAt' | 'updatedAt'>) => Promise<Meeting>;
  deleteMeeting: (id: string) => Promise<void>;

  // Documents
  getDocuments: (clientId?: string) => Promise<Document[]>;
  saveDocument: (document: Omit<Document, 'createdAt'>) => Promise<Document>;
  deleteDocument: (id: string) => Promise<void>;

  // Overlay window
  openOverlay: () => Promise<boolean>;
  closeOverlay: () => Promise<boolean>;
  toggleOverlay: () => Promise<boolean>;
  isOverlayOpen: () => Promise<boolean>;
  onOverlayClosed: (callback: () => void) => () => void;
}

// Extend Window interface for preload API
declare global {
  interface Window {
    api: DatabaseAPI;
  }
}

// ============================================
// UI Types
// ============================================

export type ViewType = 'dashboard' | 'company' | 'clients' | 'client-workspace' | 'meeting-prep';

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  view: ViewType;
}
