"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeDatabase = initializeDatabase;
exports.getCompany = getCompany;
exports.saveCompany = saveCompany;
exports.getClients = getClients;
exports.getClient = getClient;
exports.saveClient = saveClient;
exports.deleteClient = deleteClient;
exports.getMeetings = getMeetings;
exports.getMeeting = getMeeting;
exports.saveMeeting = saveMeeting;
exports.deleteMeeting = deleteMeeting;
exports.getDocuments = getDocuments;
exports.saveDocument = saveDocument;
exports.deleteDocument = deleteDocument;
exports.parseCompany = parseCompany;
exports.parseClient = parseClient;
exports.parseMeeting = parseMeeting;
exports.parseDocument = parseDocument;
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const path = __importStar(require("path"));
const electron_1 = require("electron");
let db = null;
// Initialize database connection - must be called after app is ready
function initializeDatabase() {
    if (db)
        return;
    const dbPath = path.join(electron_1.app.getPath('userData'), 'nom.db');
    db = new better_sqlite3_1.default(dbPath);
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
function getDb() {
    if (!db)
        throw new Error('Database not initialized');
    return db;
}
// Company Operations
function getCompany() {
    return getDb().prepare('SELECT * FROM company LIMIT 1').get();
}
function saveCompany(company) {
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
function getClients() {
    return getDb().prepare('SELECT * FROM clients ORDER BY updated_at DESC').all();
}
function getClient(id) {
    return getDb().prepare('SELECT * FROM clients WHERE id = ?').get(id);
}
function saveClient(client) {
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
function deleteClient(id) {
    return getDb().prepare('DELETE FROM clients WHERE id = ?').run(id);
}
// Meeting Operations
function getMeetings(clientId) {
    if (clientId) {
        return getDb().prepare('SELECT * FROM meetings WHERE client_id = ? ORDER BY date DESC').all(clientId);
    }
    return getDb().prepare('SELECT * FROM meetings ORDER BY date DESC').all();
}
function getMeeting(id) {
    return getDb().prepare('SELECT * FROM meetings WHERE id = ?').get(id);
}
function saveMeeting(meeting) {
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
function deleteMeeting(id) {
    return getDb().prepare('DELETE FROM meetings WHERE id = ?').run(id);
}
// Document Operations
function getDocuments(clientId) {
    if (clientId) {
        return getDb().prepare('SELECT * FROM documents WHERE client_id = ? ORDER BY created_at DESC').all(clientId);
    }
    return getDb().prepare('SELECT * FROM documents ORDER BY created_at DESC').all();
}
function saveDocument(doc) {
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
function deleteDocument(id) {
    return getDb().prepare('DELETE FROM documents WHERE id = ?').run(id);
}
// Parsers
function parseCompany(row) {
    if (!row)
        return null;
    return {
        id: row.id,
        name: row.name,
        website: row.website || '',
        description: row.description || '',
        services: JSON.parse(row.services || '[]'),
        targetIndustries: JSON.parse(row.target_industries || '[]'),
        caseStudies: JSON.parse(row.case_studies || '[]'),
        extractedContext: row.extracted_context || '',
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
    };
}
function parseClient(row) {
    if (!row)
        return null;
    return {
        id: row.id,
        name: row.name,
        website: row.website || '',
        industry: row.industry || '',
        size: row.size || '',
        researchData: JSON.parse(row.research_data || '{}'),
        notes: row.notes || '',
        status: row.status,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
        lastContactedAt: row.last_contacted_at ? new Date(row.last_contacted_at) : null,
    };
}
function parseMeeting(row) {
    if (!row)
        return null;
    return {
        id: row.id,
        clientId: row.client_id,
        title: row.title,
        date: new Date(row.date),
        status: row.status,
        prepBrief: row.prep_brief ? JSON.parse(row.prep_brief) : null,
        transcript: row.transcript || null,
        postMeetingSummary: row.post_meeting_summary ? JSON.parse(row.post_meeting_summary) : null,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
    };
}
function parseDocument(row) {
    if (!row)
        return null;
    return {
        id: row.id,
        clientId: row.client_id || null,
        name: row.name,
        type: row.type,
        content: row.content || '',
        extractedText: row.extracted_text || '',
        createdAt: new Date(row.created_at),
    };
}
