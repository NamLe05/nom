import Database, { Database as DatabaseType } from 'better-sqlite3';
import * as path from 'path';
import { app } from 'electron';

let db: DatabaseType | null = null;

// Initialize database connection - must be called after app is ready
export function initializeDatabase(): void {
  if (db) return;

  const dbPath = path.join(app.getPath('userData'), 'nom.db');
  db = new Database(dbPath);
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS company (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      website TEXT,
      description TEXT,
      services TEXT,
      target_industries TEXT,
      case_studies TEXT,
      extracted_context TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS clients (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      website TEXT,
      industry TEXT,
      size TEXT,
      research_data TEXT,
      notes TEXT,
      status TEXT DEFAULT 'prospect',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_contacted_at DATETIME
    );

    CREATE TABLE IF NOT EXISTS meetings (
      id TEXT PRIMARY KEY,
      client_id TEXT NOT NULL,
      title TEXT NOT NULL,
      date DATETIME,
      status TEXT DEFAULT 'upcoming',
      prep_brief TEXT,
      transcript TEXT,
      post_meeting_summary TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      client_id TEXT,
      name TEXT NOT NULL,
      type TEXT,
      content TEXT,
      extracted_text TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS sync_log (
      id TEXT PRIMARY KEY,
      table_name TEXT NOT NULL,
      record_id TEXT NOT NULL,
      action TEXT NOT NULL,
      synced_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  console.log('Database initialized at:', dbPath);
}

function getDb(): DatabaseType {
  if (!db) throw new Error('Database not initialized');
  return db;
}

// Company Operations
export function getCompany() {
  return getDb().prepare('SELECT * FROM company LIMIT 1').get();
}

export function saveCompany(company: {
  id: string;
  name: string;
  website?: string;
  description?: string;
  services?: string[];
  targetIndustries?: string[];
  caseStudies?: object[];
  extractedContext?: string;
}) {
  return getDb().prepare(`
    INSERT INTO company (id, name, website, description, services, target_industries, case_studies, extracted_context, updated_at)
    VALUES (@id, @name, @website, @description, @services, @targetIndustries, @caseStudies, @extractedContext, CURRENT_TIMESTAMP)
    ON CONFLICT(id) DO UPDATE SET
      name = @name, website = @website, description = @description, services = @services,
      target_industries = @targetIndustries, case_studies = @caseStudies,
      extracted_context = @extractedContext, updated_at = CURRENT_TIMESTAMP
  `).run({
    id: company.id,
    name: company.name,
    website: company.website || null,
    description: company.description || null,
    services: JSON.stringify(company.services || []),
    targetIndustries: JSON.stringify(company.targetIndustries || []),
    caseStudies: JSON.stringify(company.caseStudies || []),
    extractedContext: company.extractedContext || null,
  });
}

// Client Operations
export function getClients() {
  return getDb().prepare('SELECT * FROM clients ORDER BY updated_at DESC').all();
}

export function getClient(id: string) {
  return getDb().prepare('SELECT * FROM clients WHERE id = ?').get(id);
}

export function saveClient(client: {
  id: string;
  name: string;
  website?: string;
  industry?: string;
  size?: string;
  researchData?: object;
  notes?: string;
  status?: string;
  lastContactedAt?: string | null;
}) {
  return getDb().prepare(`
    INSERT INTO clients (id, name, website, industry, size, research_data, notes, status, last_contacted_at, updated_at)
    VALUES (@id, @name, @website, @industry, @size, @researchData, @notes, @status, @lastContactedAt, CURRENT_TIMESTAMP)
    ON CONFLICT(id) DO UPDATE SET
      name = @name, website = @website, industry = @industry, size = @size,
      research_data = @researchData, notes = @notes, status = @status,
      last_contacted_at = @lastContactedAt, updated_at = CURRENT_TIMESTAMP
  `).run({
    id: client.id,
    name: client.name,
    website: client.website || null,
    industry: client.industry || null,
    size: client.size || null,
    researchData: JSON.stringify(client.researchData || {}),
    notes: client.notes || null,
    status: client.status || 'prospect',
    lastContactedAt: client.lastContactedAt || null,
  });
}

export function deleteClient(id: string) {
  return getDb().prepare('DELETE FROM clients WHERE id = ?').run(id);
}

// Meeting Operations
export function getMeetings(clientId?: string) {
  if (clientId) {
    return getDb().prepare('SELECT * FROM meetings WHERE client_id = ? ORDER BY date DESC').all(clientId);
  }
  return getDb().prepare('SELECT * FROM meetings ORDER BY date DESC').all();
}

export function getMeeting(id: string) {
  return getDb().prepare('SELECT * FROM meetings WHERE id = ?').get(id);
}

export function saveMeeting(meeting: {
  id: string;
  clientId: string;
  title: string;
  date?: string;
  status?: string;
  prepBrief?: object | null;
  transcript?: string | null;
  postMeetingSummary?: object | null;
}) {
  return getDb().prepare(`
    INSERT INTO meetings (id, client_id, title, date, status, prep_brief, transcript, post_meeting_summary, updated_at)
    VALUES (@id, @clientId, @title, @date, @status, @prepBrief, @transcript, @postMeetingSummary, CURRENT_TIMESTAMP)
    ON CONFLICT(id) DO UPDATE SET
      client_id = @clientId, title = @title, date = @date, status = @status,
      prep_brief = @prepBrief, transcript = @transcript, post_meeting_summary = @postMeetingSummary,
      updated_at = CURRENT_TIMESTAMP
  `).run({
    id: meeting.id,
    clientId: meeting.clientId,
    title: meeting.title,
    date: meeting.date || null,
    status: meeting.status || 'upcoming',
    prepBrief: meeting.prepBrief ? JSON.stringify(meeting.prepBrief) : null,
    transcript: meeting.transcript || null,
    postMeetingSummary: meeting.postMeetingSummary ? JSON.stringify(meeting.postMeetingSummary) : null,
  });
}

export function deleteMeeting(id: string) {
  return getDb().prepare('DELETE FROM meetings WHERE id = ?').run(id);
}

// Document Operations
export function getDocuments(clientId?: string) {
  if (clientId) {
    return getDb().prepare('SELECT * FROM documents WHERE client_id = ? ORDER BY created_at DESC').all(clientId);
  }
  return getDb().prepare('SELECT * FROM documents ORDER BY created_at DESC').all();
}

export function saveDocument(doc: {
  id: string;
  clientId?: string | null;
  name: string;
  type?: string;
  content?: string;
  extractedText?: string;
}) {
  return getDb().prepare(`
    INSERT INTO documents (id, client_id, name, type, content, extracted_text)
    VALUES (@id, @clientId, @name, @type, @content, @extractedText)
    ON CONFLICT(id) DO UPDATE SET
      client_id = @clientId, name = @name, type = @type, content = @content, extracted_text = @extractedText
  `).run({
    id: doc.id,
    clientId: doc.clientId || null,
    name: doc.name,
    type: doc.type || null,
    content: doc.content || null,
    extractedText: doc.extractedText || null,
  });
}

export function deleteDocument(id: string) {
  return getDb().prepare('DELETE FROM documents WHERE id = ?').run(id);
}

// Parsers
export function parseCompany(row: Record<string, unknown> | undefined) {
  if (!row) return null;
  return {
    id: row.id as string,
    name: row.name as string,
    website: (row.website as string) || '',
    description: (row.description as string) || '',
    services: JSON.parse((row.services as string) || '[]'),
    targetIndustries: JSON.parse((row.target_industries as string) || '[]'),
    caseStudies: JSON.parse((row.case_studies as string) || '[]'),
    extractedContext: (row.extracted_context as string) || '',
    createdAt: new Date(row.created_at as string),
    updatedAt: new Date(row.updated_at as string),
  };
}

export function parseClient(row: Record<string, unknown> | undefined) {
  if (!row) return null;
  return {
    id: row.id as string,
    name: row.name as string,
    website: (row.website as string) || '',
    industry: (row.industry as string) || '',
    size: (row.size as string) || '',
    researchData: JSON.parse((row.research_data as string) || '{}'),
    notes: (row.notes as string) || '',
    status: row.status as 'active' | 'prospect' | 'churned',
    createdAt: new Date(row.created_at as string),
    updatedAt: new Date(row.updated_at as string),
    lastContactedAt: row.last_contacted_at ? new Date(row.last_contacted_at as string) : null,
  };
}

export function parseMeeting(row: Record<string, unknown> | undefined) {
  if (!row) return null;
  return {
    id: row.id as string,
    clientId: row.client_id as string,
    title: row.title as string,
    date: new Date(row.date as string),
    status: row.status as 'upcoming' | 'completed',
    prepBrief: row.prep_brief ? JSON.parse(row.prep_brief as string) : null,
    transcript: (row.transcript as string) || null,
    postMeetingSummary: row.post_meeting_summary ? JSON.parse(row.post_meeting_summary as string) : null,
    createdAt: new Date(row.created_at as string),
    updatedAt: new Date(row.updated_at as string),
  };
}

export function parseDocument(row: Record<string, unknown> | undefined) {
  if (!row) return null;
  return {
    id: row.id as string,
    clientId: (row.client_id as string) || null,
    name: row.name as string,
    type: row.type as 'transcript' | 'document' | 'notes',
    content: (row.content as string) || '',
    extractedText: (row.extracted_text as string) || '',
    createdAt: new Date(row.created_at as string),
  };
}
