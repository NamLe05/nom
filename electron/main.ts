import { app, BrowserWindow, ipcMain, screen } from 'electron';
import * as path from 'path';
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
} from './database';

// In development, load from Vite dev server
// In production, load from built files
const isDev = !app.isPackaged;
const VITE_DEV_SERVER_URL = isDev ? 'http://localhost:5173' : undefined;
const RENDERER_DIST = path.join(__dirname, '..', 'dist');

let win: BrowserWindow | null;
let overlayWin: BrowserWindow | null;

function createWindow() {
  win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#0f172a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL);
    win.webContents.openDevTools();
  } else {
    win.loadFile(path.join(RENDERER_DIST, 'index.html'));
  }
}

// ============================================
// Overlay Window
// ============================================

function createOverlayWindow() {
  if (overlayWin && !overlayWin.isDestroyed()) {
    overlayWin.focus();
    return;
  }

  // Position at bottom-right of the display where the main window is
  const display = win
    ? screen.getDisplayMatching(win.getBounds())
    : screen.getPrimaryDisplay();
  const { width: screenW, height: screenH } = display.workAreaSize;
  const { x: screenX, y: screenY } = display.workArea;
  const overlayW = 400;
  const overlayH = 620;

  overlayWin = new BrowserWindow({
    width: overlayW,
    height: overlayH,
    x: screenX + screenW - overlayW - 20,
    y: screenY + screenH - overlayH - 20,
    minWidth: 320,
    minHeight: 200,
    frame: false,
    alwaysOnTop: true,
    resizable: true,
    skipTaskbar: false,
    titleBarStyle: 'default',
    backgroundColor: '#141414',
    hasShadow: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (VITE_DEV_SERVER_URL) {
    overlayWin.loadURL(`${VITE_DEV_SERVER_URL}/overlay.html`);
  } else {
    overlayWin.loadFile(path.join(RENDERER_DIST, 'overlay.html'));
  }

  overlayWin.on('closed', () => {
    overlayWin = null;
    // Notify main window that overlay closed
    if (win && !win.isDestroyed()) {
      win.webContents.send('overlay:closed');
    }
  });
}

function closeOverlayWindow() {
  if (overlayWin && !overlayWin.isDestroyed()) {
    overlayWin.close();
    overlayWin = null;
  }
}

// ============================================
// IPC Handlers
// ============================================

function setupIPCHandlers() {
  // Overlay window handlers
  ipcMain.handle('overlay:open', () => {
    createOverlayWindow();
    return true;
  });

  ipcMain.handle('overlay:close', () => {
    closeOverlayWindow();
    return true;
  });

  ipcMain.handle('overlay:toggle', () => {
    if (overlayWin && !overlayWin.isDestroyed()) {
      closeOverlayWindow();
      return false;
    } else {
      createOverlayWindow();
      return true;
    }
  });

  ipcMain.handle('overlay:isOpen', () => {
    return !!(overlayWin && !overlayWin.isDestroyed());
  });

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
    overlayWin = null;
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.whenReady().then(() => {
  initializeDatabase();
  setupIPCHandlers();
  createWindow();
});
