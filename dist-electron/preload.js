"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
// Expose a clean API to the renderer process
electron_1.contextBridge.exposeInMainWorld('api', {
    // Company
    getCompany: () => electron_1.ipcRenderer.invoke('db:getCompany'),
    saveCompany: (company) => electron_1.ipcRenderer.invoke('db:saveCompany', company),
    // Clients
    getClients: () => electron_1.ipcRenderer.invoke('db:getClients'),
    getClient: (id) => electron_1.ipcRenderer.invoke('db:getClient', id),
    saveClient: (client) => electron_1.ipcRenderer.invoke('db:saveClient', client),
    deleteClient: (id) => electron_1.ipcRenderer.invoke('db:deleteClient', id),
    // Meetings
    getMeetings: (clientId) => electron_1.ipcRenderer.invoke('db:getMeetings', clientId),
    getMeeting: (id) => electron_1.ipcRenderer.invoke('db:getMeeting', id),
    saveMeeting: (meeting) => electron_1.ipcRenderer.invoke('db:saveMeeting', meeting),
    deleteMeeting: (id) => electron_1.ipcRenderer.invoke('db:deleteMeeting', id),
    // Documents
    getDocuments: (clientId) => electron_1.ipcRenderer.invoke('db:getDocuments', clientId),
    saveDocument: (document) => electron_1.ipcRenderer.invoke('db:saveDocument', document),
    deleteDocument: (id) => electron_1.ipcRenderer.invoke('db:deleteDocument', id),
    // Overlay window
    openOverlay: () => electron_1.ipcRenderer.invoke('overlay:open'),
    closeOverlay: () => electron_1.ipcRenderer.invoke('overlay:close'),
    toggleOverlay: () => electron_1.ipcRenderer.invoke('overlay:toggle'),
    isOverlayOpen: () => electron_1.ipcRenderer.invoke('overlay:isOpen'),
    onOverlayClosed: (callback) => {
        electron_1.ipcRenderer.on('overlay:closed', callback);
        return () => { electron_1.ipcRenderer.removeListener('overlay:closed', callback); };
    },
});
