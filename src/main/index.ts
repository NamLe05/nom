import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'node:path';
import {
  initializeDatabase,
  getCompany,
  saveCompany,
  getClients,
  getClient,
  saveClient,
  deleteClient,
  getMeetings,
  getMeeting,
  saveMeeting,
  deleteMeeting,
  getDocuments,
  saveDocument,
  deleteDocument,
  parseCompany,
  parseClient,
  parseMeeting,
  parseDocument,
} from './database.js';

// The built directory structure (out/main/index.js)
const __dirname = path.dirname(__filename);
const OUT_DIR = path.join(__dirname, '..');  // out/
const PROJECT_ROOT = path.join(OUT_DIR, '..');

const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL'];
const RENDERER_PATH = path.join(OUT_DIR, 'renderer');

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL
  ? path.join(PROJECT_ROOT, 'public')
  : RENDERER_PATH;

let win: BrowserWindow | null;

function createWindow() {
  // Preload path - at out/preload/index.js
  const preloadPath = path.join(OUT_DIR, 'preload', 'index.js');

  win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    icon: path.join(process.env.VITE_PUBLIC!, 'icon.png'),
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#0f172a',
    webPreferences: {
      preload: preloadPath,
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Open DevTools in development
  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL);
    win.webContents.openDevTools();
  } else {
    win.loadFile(path.join(RENDERER_PATH, 'index.html'));
  }
}

// ============================================
// IPC Handlers
// ============================================

function setupIPCHandlers() {
  // Company handlers
  ipcMain.handle('db:getCompany', async () => {
    try {
      const row = getCompany() as Record<string, unknown> | undefined;
      return parseCompany(row);
    } catch (error) {
      console.error('Error getting company:', error);
      return null;
    }
  });

  ipcMain.handle('db:saveCompany', async (_event, company) => {
    try {
      saveCompany(company);
      const row = getCompany() as Record<string, unknown> | undefined;
      return parseCompany(row);
    } catch (error) {
      console.error('Error saving company:', error);
      throw error;
    }
  });

  // Client handlers
  ipcMain.handle('db:getClients', async () => {
    try {
      const rows = getClients() as Record<string, unknown>[];
      return rows.map(parseClient);
    } catch (error) {
      console.error('Error getting clients:', error);
      return [];
    }
  });

  ipcMain.handle('db:getClient', async (_event, id: string) => {
    try {
      const row = getClient(id) as Record<string, unknown> | undefined;
      return parseClient(row);
    } catch (error) {
      console.error('Error getting client:', error);
      return null;
    }
  });

  ipcMain.handle('db:saveClient', async (_event, client) => {
    try {
      saveClient(client);
      const row = getClient(client.id) as Record<string, unknown> | undefined;
      return parseClient(row);
    } catch (error) {
      console.error('Error saving client:', error);
      throw error;
    }
  });

  ipcMain.handle('db:deleteClient', async (_event, id: string) => {
    try {
      deleteClient(id);
    } catch (error) {
      console.error('Error deleting client:', error);
      throw error;
    }
  });

  // Meeting handlers
  ipcMain.handle('db:getMeetings', async (_event, clientId?: string) => {
    try {
      const rows = getMeetings(clientId) as Record<string, unknown>[];
      return rows.map(parseMeeting);
    } catch (error) {
      console.error('Error getting meetings:', error);
      return [];
    }
  });

  ipcMain.handle('db:getMeeting', async (_event, id: string) => {
    try {
      const row = getMeeting(id) as Record<string, unknown> | undefined;
      return parseMeeting(row);
    } catch (error) {
      console.error('Error getting meeting:', error);
      return null;
    }
  });

  ipcMain.handle('db:saveMeeting', async (_event, meeting) => {
    try {
      saveMeeting(meeting);
      const row = getMeeting(meeting.id) as Record<string, unknown> | undefined;
      return parseMeeting(row);
    } catch (error) {
      console.error('Error saving meeting:', error);
      throw error;
    }
  });

  ipcMain.handle('db:deleteMeeting', async (_event, id: string) => {
    try {
      deleteMeeting(id);
    } catch (error) {
      console.error('Error deleting meeting:', error);
      throw error;
    }
  });

  // Document handlers
  ipcMain.handle('db:getDocuments', async (_event, clientId?: string) => {
    try {
      const rows = getDocuments(clientId) as Record<string, unknown>[];
      return rows.map(parseDocument);
    } catch (error) {
      console.error('Error getting documents:', error);
      return [];
    }
  });

  ipcMain.handle('db:saveDocument', async (_event, doc) => {
    try {
      saveDocument(doc);
      return parseDocument(doc);
    } catch (error) {
      console.error('Error saving document:', error);
      throw error;
    }
  });

  ipcMain.handle('db:deleteDocument', async (_event, id: string) => {
    try {
      deleteDocument(id);
    } catch (error) {
      console.error('Error deleting document:', error);
      throw error;
    }
  });
}

// ============================================
// App Lifecycle
// ============================================

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
    win = null;
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.whenReady().then(() => {
  // Initialize database
  initializeDatabase();

  // Set up IPC handlers
  setupIPCHandlers();

  // Create window
  createWindow();
});
