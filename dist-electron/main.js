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
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path = __importStar(require("path"));
const database_1 = require("./database");
// In development, load from Vite dev server
// In production, load from built files
const isDev = !electron_1.app.isPackaged;
const VITE_DEV_SERVER_URL = isDev ? 'http://localhost:5173' : undefined;
const RENDERER_DIST = path.join(__dirname, '..', 'dist');
let win;
let overlayWin;
function createWindow() {
    win = new electron_1.BrowserWindow({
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
    }
    else {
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
        ? electron_1.screen.getDisplayMatching(win.getBounds())
        : electron_1.screen.getPrimaryDisplay();
    const { width: screenW, height: screenH } = display.workAreaSize;
    const { x: screenX, y: screenY } = display.workArea;
    const overlayW = 400;
    const overlayH = 620;
    overlayWin = new electron_1.BrowserWindow({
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
    }
    else {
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
    electron_1.ipcMain.handle('overlay:open', () => {
        createOverlayWindow();
        return true;
    });
    electron_1.ipcMain.handle('overlay:close', () => {
        closeOverlayWindow();
        return true;
    });
    electron_1.ipcMain.handle('overlay:toggle', () => {
        if (overlayWin && !overlayWin.isDestroyed()) {
            closeOverlayWindow();
            return false;
        }
        else {
            createOverlayWindow();
            return true;
        }
    });
    electron_1.ipcMain.handle('overlay:isOpen', () => {
        return !!(overlayWin && !overlayWin.isDestroyed());
    });
    // Company handlers
    electron_1.ipcMain.handle('db:getCompany', async () => {
        try {
            const row = (0, database_1.getCompany)();
            return (0, database_1.parseCompany)(row);
        }
        catch (error) {
            console.error('Error getting company:', error);
            return null;
        }
    });
    electron_1.ipcMain.handle('db:saveCompany', async (_event, company) => {
        try {
            (0, database_1.saveCompany)(company);
            const row = (0, database_1.getCompany)();
            return (0, database_1.parseCompany)(row);
        }
        catch (error) {
            console.error('Error saving company:', error);
            throw error;
        }
    });
    // Client handlers
    electron_1.ipcMain.handle('db:getClients', async () => {
        try {
            const rows = (0, database_1.getClients)();
            return rows.map(database_1.parseClient);
        }
        catch (error) {
            console.error('Error getting clients:', error);
            return [];
        }
    });
    electron_1.ipcMain.handle('db:getClient', async (_event, id) => {
        try {
            const row = (0, database_1.getClient)(id);
            return (0, database_1.parseClient)(row);
        }
        catch (error) {
            console.error('Error getting client:', error);
            return null;
        }
    });
    electron_1.ipcMain.handle('db:saveClient', async (_event, client) => {
        try {
            (0, database_1.saveClient)(client);
            const row = (0, database_1.getClient)(client.id);
            return (0, database_1.parseClient)(row);
        }
        catch (error) {
            console.error('Error saving client:', error);
            throw error;
        }
    });
    electron_1.ipcMain.handle('db:deleteClient', async (_event, id) => {
        try {
            (0, database_1.deleteClient)(id);
        }
        catch (error) {
            console.error('Error deleting client:', error);
            throw error;
        }
    });
    // Meeting handlers
    electron_1.ipcMain.handle('db:getMeetings', async (_event, clientId) => {
        try {
            const rows = (0, database_1.getMeetings)(clientId);
            return rows.map(database_1.parseMeeting);
        }
        catch (error) {
            console.error('Error getting meetings:', error);
            return [];
        }
    });
    electron_1.ipcMain.handle('db:getMeeting', async (_event, id) => {
        try {
            const row = (0, database_1.getMeeting)(id);
            return (0, database_1.parseMeeting)(row);
        }
        catch (error) {
            console.error('Error getting meeting:', error);
            return null;
        }
    });
    electron_1.ipcMain.handle('db:saveMeeting', async (_event, meeting) => {
        try {
            (0, database_1.saveMeeting)(meeting);
            const row = (0, database_1.getMeeting)(meeting.id);
            return (0, database_1.parseMeeting)(row);
        }
        catch (error) {
            console.error('Error saving meeting:', error);
            throw error;
        }
    });
    electron_1.ipcMain.handle('db:deleteMeeting', async (_event, id) => {
        try {
            (0, database_1.deleteMeeting)(id);
        }
        catch (error) {
            console.error('Error deleting meeting:', error);
            throw error;
        }
    });
    // Document handlers
    electron_1.ipcMain.handle('db:getDocuments', async (_event, clientId) => {
        try {
            const rows = (0, database_1.getDocuments)(clientId);
            return rows.map(database_1.parseDocument);
        }
        catch (error) {
            console.error('Error getting documents:', error);
            return [];
        }
    });
    electron_1.ipcMain.handle('db:saveDocument', async (_event, doc) => {
        try {
            (0, database_1.saveDocument)(doc);
            return (0, database_1.parseDocument)(doc);
        }
        catch (error) {
            console.error('Error saving document:', error);
            throw error;
        }
    });
    electron_1.ipcMain.handle('db:deleteDocument', async (_event, id) => {
        try {
            (0, database_1.deleteDocument)(id);
        }
        catch (error) {
            console.error('Error deleting document:', error);
            throw error;
        }
    });
}
// ============================================
// App Lifecycle
// ============================================
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        electron_1.app.quit();
        win = null;
        overlayWin = null;
    }
});
electron_1.app.on('activate', () => {
    if (electron_1.BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});
electron_1.app.whenReady().then(() => {
    (0, database_1.initializeDatabase)();
    setupIPCHandlers();
    createWindow();
});
