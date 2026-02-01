import { ipcRenderer, contextBridge } from 'electron';

// Expose a clean API to the renderer process
contextBridge.exposeInMainWorld('api', {
  // Company
  getCompany: () => ipcRenderer.invoke('db:getCompany'),
  saveCompany: (company: unknown) => ipcRenderer.invoke('db:saveCompany', company),

  // Clients
  getClients: () => ipcRenderer.invoke('db:getClients'),
  getClient: (id: string) => ipcRenderer.invoke('db:getClient', id),
  saveClient: (client: unknown) => ipcRenderer.invoke('db:saveClient', client),
  deleteClient: (id: string) => ipcRenderer.invoke('db:deleteClient', id),

  // Meetings
  getMeetings: (clientId?: string) => ipcRenderer.invoke('db:getMeetings', clientId),
  getMeeting: (id: string) => ipcRenderer.invoke('db:getMeeting', id),
  saveMeeting: (meeting: unknown) => ipcRenderer.invoke('db:saveMeeting', meeting),
  deleteMeeting: (id: string) => ipcRenderer.invoke('db:deleteMeeting', id),

  // Documents
  getDocuments: (clientId?: string) => ipcRenderer.invoke('db:getDocuments', clientId),
  saveDocument: (document: unknown) => ipcRenderer.invoke('db:saveDocument', document),
  deleteDocument: (id: string) => ipcRenderer.invoke('db:deleteDocument', id),

  // Overlay window
  openOverlay: () => ipcRenderer.invoke('overlay:open'),
  closeOverlay: () => ipcRenderer.invoke('overlay:close'),
  toggleOverlay: (): Promise<boolean> => ipcRenderer.invoke('overlay:toggle'),
  isOverlayOpen: (): Promise<boolean> => ipcRenderer.invoke('overlay:isOpen'),
  onOverlayClosed: (callback: () => void) => {
    ipcRenderer.on('overlay:closed', callback);
    return () => { ipcRenderer.removeListener('overlay:closed', callback); };
  },
});
