Master Prompt:

# Nom — Cursor Master Prompt

You are building **Nom**, a desktop application for Product Managers that consumes client context and delivers meeting intelligence.

## Project Overview

**Nom** is an Electron desktop app that helps PMs prepare for client meetings in minutes instead of hours. It "consumes" all client information (websites, transcripts, documents, notes) and "digests" it into actionable intelligence — meeting prep briefs, talking points, objection predictions, and post-meeting summaries.

### Core Value Proposition
> "Feed Nom everything about your clients. Get perfectly prepared for every meeting."

### Target User
Product Managers and Client-Facing Professionals who:
- Have 5-15 client meetings per week
- Spend 1-3 hours prepping for each meeting
- Context-switch between many clients
- Need to remember details from past conversations

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Electron (via electron-vite) |
| Frontend | React 18 + TypeScript |
| Styling | Tailwind CSS |
| State Management | Zustand |
| Local Database | SQLite (better-sqlite3) |
| Cloud Sync | Firebase Firestore |
| AI | Google Gemini 3 API |
| Icons | Lucide React |

---

## Project Structure

```
nom/
├── electron/
│   ├── main.ts                 # Main process
│   ├── preload.ts              # Preload scripts
│   └── database.ts             # SQLite setup (main process)
├── src/
│   └── renderer/
│       ├── App.tsx
│       ├── main.tsx
│       ├── index.css           # Tailwind imports
│       ├── components/
│       │   ├── layout/
│       │   │   ├── MainLayout.tsx
│       │   │   ├── Sidebar.tsx
│       │   │   └── Header.tsx
│       │   ├── company/
│       │   │   └── CompanySetup.tsx
│       │   ├── clients/
│       │   │   ├── ClientList.tsx
│       │   │   ├── ClientCard.tsx
│       │   │   ├── AddClientModal.tsx
│       │   │   └── ClientWorkspace.tsx
│       │   ├── meetings/
│       │   │   ├── MeetingPrep.tsx
│       │   │   ├── MeetingList.tsx
│       │   │   └── TranscriptAnalysis.tsx
│       │   ├── chat/
│       │   │   └── AskAnything.tsx
│       │   └── ui/
│       │       ├── Button.tsx
│       │       ├── Input.tsx
│       │       ├── Textarea.tsx
│       │       ├── Card.tsx
│       │       ├── Modal.tsx
│       │       ├── Tabs.tsx
│       │       └── LoadingSpinner.tsx
│       ├── lib/
│       │   ├── firebase.ts     # Firebase config
│       │   ├── sync.ts         # SQLite <-> Firebase sync
│       │   └── gemini.ts       # Gemini API wrapper
│       ├── stores/
│       │   ├── companyStore.ts
│       │   ├── clientStore.ts
│       │   └── meetingStore.ts
│       ├── hooks/
│       │   ├── useDatabase.ts
│       │   └── useGemini.ts
│       └── types/
│           └── index.ts
├── resources/                   # App icons
├── package.json
├── electron.vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── .env                        # API keys (gitignored)
```

---

## Data Models

### Company (User's Company)
```typescript
interface Company {
  id: string;
  name: string;
  website: string;
  description: string;
  services: string[];
  targetIndustries: string[];
  caseStudies: CaseStudy[];
  extractedContext: string;     // Gemini-generated summary
  createdAt: Date;
  updatedAt: Date;
}

interface CaseStudy {
  id: string;
  clientName: string;
  industry: string;
  problem: string;
  solution: string;
  results: string;
}
```

### Client
```typescript
interface Client {
  id: string;
  name: string;
  website: string;
  industry: string;
  size: string;                  // "1-10", "11-50", "51-200", etc.
  researchData: {
    description: string;
    recentNews: string[];
    keyPeople: Person[];
    painPoints: string[];
    competitors: string[];
    techStack: string[];
  };
  notes: string;
  status: 'active' | 'prospect' | 'churned';
  createdAt: Date;
  updatedAt: Date;
  lastContactedAt: Date;
}

interface Person {
  name: string;
  role: string;
  linkedin?: string;
}
```

### Meeting
```typescript
interface Meeting {
  id: string;
  clientId: string;
  title: string;
  date: Date;
  status: 'upcoming' | 'completed';
  prepBrief: {
    summary: string;
    talkingPoints: string[];
    questionsToAsk: string[];
    predictedObjections: Objection[];
    relevantCaseStudies: string[];
  };
  transcript?: string;
  postMeetingSummary?: {
    keyDecisions: string[];
    actionItems: ActionItem[];
    nextSteps: string;
    sentiment: 'positive' | 'neutral' | 'negative';
    followUpDraft: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

interface Objection {
  objection: string;
  response: string;
}

interface ActionItem {
  task: string;
  owner: 'us' | 'them';
  dueDate?: Date;
}
```

---

## SQLite Schema

```sql
-- Company table (single row for user's company)
CREATE TABLE IF NOT EXISTS company (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  website TEXT,
  description TEXT,
  services TEXT,              -- JSON array
  target_industries TEXT,     -- JSON array
  case_studies TEXT,          -- JSON array
  extracted_context TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Clients table
CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  website TEXT,
  industry TEXT,
  size TEXT,
  research_data TEXT,         -- JSON object
  notes TEXT,
  status TEXT DEFAULT 'prospect',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_contacted_at DATETIME
);

-- Meetings table
CREATE TABLE IF NOT EXISTS meetings (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL,
  title TEXT NOT NULL,
  date DATETIME,
  status TEXT DEFAULT 'upcoming',
  prep_brief TEXT,            -- JSON object
  transcript TEXT,
  post_meeting_summary TEXT,  -- JSON object
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id) REFERENCES clients(id)
);

-- Documents table (for uploaded files)
CREATE TABLE IF NOT EXISTS documents (
  id TEXT PRIMARY KEY,
  client_id TEXT,
  name TEXT NOT NULL,
  type TEXT,                  -- 'transcript', 'document', 'notes'
  content TEXT,
  extracted_text TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id) REFERENCES clients(id)
);

-- Sync metadata
CREATE TABLE IF NOT EXISTS sync_log (
  id TEXT PRIMARY KEY,
  table_name TEXT NOT NULL,
  record_id TEXT NOT NULL,
  action TEXT NOT NULL,       -- 'create', 'update', 'delete'
  synced_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## Firebase Firestore Structure

```
users/
  {userId}/
    company/
      {companyId}: { ...companyData }
    clients/
      {clientId}: { ...clientData }
    meetings/
      {meetingId}: { ...meetingData }
    documents/
      {documentId}: { ...documentData }
```

---

## Key Features to Build

### Phase 1: Foundation (Day 1)
1. **App Shell**
   - Electron window with React
   - Sidebar navigation
   - Dark theme UI
   - SQLite connection
   - Firebase connection

2. **Company Setup**
   - Form to enter company details
   - "Analyze Website" button → Gemini extracts services/description
   - Save to SQLite + sync to Firebase

### Phase 2: Client Intelligence (Day 2)
3. **Add Client**
   - Modal with client name + website URL
   - "Research Client" button → Gemini analyzes:
     - Company description
     - Industry
     - Recent news
     - Key people (from website/LinkedIn)
     - Potential pain points
   - Display research in Client Workspace

4. **Client Workspace**
   - Tabs: Overview | Meetings | Documents | Ask
   - Overview: All researched data
   - Ability to add notes

### Phase 3: Meeting Intelligence (Day 3)
5. **Meeting Prep**
   - Select client → "Prepare for Meeting"
   - Gemini generates:
     - Briefing summary
     - Talking points (mapped to your services)
     - Questions to ask
     - Predicted objections + responses
     - Relevant case studies from your company

6. **Post-Meeting Analysis**
   - Upload transcript (paste or file)
   - Gemini extracts:
     - Key decisions
     - Action items
     - Next steps
     - Follow-up email draft

7. **Ask Anything**
   - Chat interface
   - "What did Acme say about budget?"
   - "When was our last meeting with TechCorp?"
   - Searches across all context

### Phase 4: Polish (Day 4)
8. **UI Polish**
   - Loading states
   - Error handling
   - Empty states
   - Animations/transitions

9. **Package App**
   - Build for macOS (.dmg)
   - Build for Windows (.exe)

---

## Gemini 3 API Integration

### Setup
```typescript
// src/renderer/lib/gemini.ts
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

export const gemini = genAI.getGenerativeModel({ 
  model: 'gemini-3-pro' // or current model name
});
```

### Key Prompts

**Company Analysis:**
```
Analyze this company website and extract:
1. Company name
2. What they do (2-3 sentences)
3. Their main services/products (list)
4. Target industries they serve
5. Key differentiators

Website content:
{websiteContent}

Respond in JSON format.
```

**Client Research:**
```
Research this company for a sales/partnership meeting:

Company: {clientName}
Website: {clientWebsite}
Website Content: {scrapedContent}

Extract and analyze:
1. Company description (what they do)
2. Industry and market position
3. Company size estimate
4. Recent news or announcements
5. Key people (executives, decision makers)
6. Likely pain points based on their industry
7. Their potential needs that align with our services

Our company context:
{companyContext}

Respond in JSON format matching this structure:
{
  "description": "",
  "industry": "",
  "size": "",
  "recentNews": [],
  "keyPeople": [{"name": "", "role": ""}],
  "painPoints": [],
  "potentialNeeds": []
}
```

**Meeting Prep:**
```
Prepare a meeting brief for an upcoming client meeting.

Our Company:
{companyContext}

Client:
{clientData}

Previous meetings/notes:
{previousContext}

Generate:
1. Executive summary (3-4 sentences on what we know and our goals)
2. 5 talking points tailored to their needs
3. 5 questions to ask them
4. 3 likely objections they might raise + suggested responses
5. Relevant case studies from our portfolio that match their industry/needs

Respond in JSON format.
```

**Post-Meeting Analysis:**
```
Analyze this meeting transcript and extract insights.

Meeting with: {clientName}
Date: {date}
Transcript:
{transcript}

Extract:
1. Key decisions made
2. Action items (specify owner: us or them)
3. Concerns or objections raised
4. Overall sentiment (positive/neutral/negative)
5. Recommended next steps
6. Draft follow-up email (professional, concise, references specific discussion points)

Respond in JSON format.
```

---

## UI Design Guidelines

### Theme
- **Dark mode** (default, primary)
- Clean, minimal, professional
- Accent color: Emerald/Green (#10B981) — suggests "go", intelligence
- Background: Slate-900 (#0f172a)
- Cards: Slate-800 (#1e293b)
- Text: Slate-100 (#f1f5f9)

### Layout
```
┌─────────────────────────────────────────────────────────────┐
│  🍽️ Nom                                    [Settings] [Sync]│
├────────────┬────────────────────────────────────────────────┤
│            │                                                │
│  COMPANY   │   Main Content Area                            │
│  [Setup]   │                                                │
│            │                                                │
│  ───────── │                                                │
│            │                                                │
│  CLIENTS   │                                                │
│  + Add     │                                                │
│            │                                                │
│  ▸ Acme    │                                                │
│    TechCo  │                                                │
│    StartX  │                                                │
│            │                                                │
│  ───────── │                                                │
│            │                                                │
│  RECENT    │                                                │
│  • Meeting │                                                │
│  • Meeting │                                                │
│            │                                                │
└────────────┴────────────────────────────────────────────────┘
```

### Components Style
- Rounded corners (rounded-lg)
- Subtle borders (border-slate-700)
- Hover states with slight brightness
- Loading: Skeleton loaders, not spinners (where possible)
- Transitions: 150ms ease

---

## IPC Communication (Electron)

Main process handles:
- SQLite database operations
- File system access
- System-level operations

```typescript
// electron/main.ts - Example IPC handlers
ipcMain.handle('db:getCompany', async () => {
  return db.prepare('SELECT * FROM company LIMIT 1').get();
});

ipcMain.handle('db:saveCompany', async (_, company) => {
  // Insert or update company
});

ipcMain.handle('db:getClients', async () => {
  return db.prepare('SELECT * FROM clients ORDER BY updated_at DESC').all();
});

ipcMain.handle('db:saveClient', async (_, client) => {
  // Insert or update client
});
```

```typescript
// electron/preload.ts
contextBridge.exposeInMainWorld('api', {
  getCompany: () => ipcRenderer.invoke('db:getCompany'),
  saveCompany: (company) => ipcRenderer.invoke('db:saveCompany', company),
  getClients: () => ipcRenderer.invoke('db:getClients'),
  saveClient: (client) => ipcRenderer.invoke('db:saveClient', client),
  // ... etc
});
```

---

## Environment Variables

Create `.env` in project root:
```
VITE_GEMINI_API_KEY=your_gemini_api_key
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=nom-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=nom-app
VITE_FIREBASE_STORAGE_BUCKET=nom-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=your_app_id
```

---

## Development Commands

```bash
# Start development
npm run dev

# Build for production
npm run build

# Package for macOS
npm run build:mac

# Package for Windows
npm run build:win
```

---

## Code Style Guidelines

1. **TypeScript**: Strict mode, explicit types for all function parameters and returns
2. **Components**: Functional components with hooks only
3. **State**: Zustand for global state, useState for local UI state
4. **Async**: Use async/await, handle errors with try/catch
5. **Naming**: 
   - Components: PascalCase
   - Functions: camelCase
   - Files: Match export name
   - Types: PascalCase with descriptive names

---

## Day-by-Day Build Plan

### Day 1: Foundation
- [ ] Project setup (electron-vite, deps, tailwind)
- [ ] SQLite database setup with schema
- [ ] Firebase connection
- [ ] Main layout (sidebar + content)
- [ ] Company setup page (form + save)
- [ ] Basic dark theme

### Day 2: Client Intelligence
- [ ] Client list view
- [ ] Add client modal
- [ ] Gemini: client research from website
- [ ] Client workspace with tabs
- [ ] Display research data

### Day 3: Meeting Intelligence
- [ ] Meeting list per client
- [ ] Meeting prep generation (Gemini)
- [ ] Transcript upload + analysis
- [ ] Ask Anything chat interface

### Day 4: Polish + Package
- [ ] Loading states everywhere
- [ ] Error handling
- [ ] Empty states
- [ ] Package app for macOS/Windows
- [ ] Test full flow end-to-end

---

## Remember

1. **The AI is the magic** — Spend time on good Gemini prompts
2. **Polish matters** — Loading states, transitions, error handling
3. **Real data wins** — Test with real companies, real scenarios
4. **Demo flow** — Build for the demo video narrative

Now start building. First task: Set up the project and get a window rendering with the sidebar layout.
