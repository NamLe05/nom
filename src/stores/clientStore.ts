import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { Client, ResearchData } from '../types';

interface ClientState {
  clients: Client[];
  selectedClientId: string | null;
  isLoading: boolean;
  error: string | null;

  // Computed
  selectedClient: () => Client | null;

  // Actions
  loadClients: () => Promise<void>;
  loadClient: (id: string) => Promise<Client | null>;
  createClient: (data: { name: string; website?: string }) => Promise<Client>;
  updateClient: (id: string, data: Partial<Client>) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  selectClient: (id: string | null) => void;
  updateResearchData: (id: string, data: Partial<ResearchData>) => Promise<void>;
  setError: (error: string | null) => void;
}

const emptyResearchData: ResearchData = {
  description: '',
  recentNews: [],
  keyPeople: [],
  painPoints: [],
  competitors: [],
  techStack: [],
};

export const useClientStore = create<ClientState>((set, get) => ({
  clients: [],
  selectedClientId: null,
  isLoading: false,
  error: null,

  selectedClient: () => {
    const { clients, selectedClientId } = get();
    return clients.find((c) => c.id === selectedClientId) || null;
  },

  loadClients: async () => {
    set({ isLoading: true, error: null });
    try {
      const clients = await window.api.getClients();
      set({ clients, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load clients',
        isLoading: false,
      });
    }
  },

  loadClient: async (id) => {
    try {
      const client = await window.api.getClient(id);
      if (client) {
        set((state) => ({
          clients: state.clients.map((c) => (c.id === id ? client : c)),
        }));
      }
      return client;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load client',
      });
      return null;
    }
  },

  createClient: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const clientData = {
        id: uuidv4(),
        name: data.name,
        website: data.website || '',
        industry: '',
        size: '',
        researchData: emptyResearchData,
        notes: '',
        status: 'prospect' as const,
        lastContactedAt: null,
      };

      const client = await window.api.saveClient(clientData);
      set((state) => ({
        clients: [client, ...state.clients],
        selectedClientId: client.id,
        isLoading: false,
      }));
      return client;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to create client',
        isLoading: false,
      });
      throw error;
    }
  },

  updateClient: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const current = get().clients.find((c) => c.id === id);
      if (!current) throw new Error('Client not found');

      const clientData = {
        ...current,
        ...data,
        id,
      };

      const client = await window.api.saveClient(clientData);
      set((state) => ({
        clients: state.clients.map((c) => (c.id === id ? client : c)),
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update client',
        isLoading: false,
      });
    }
  },

  deleteClient: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await window.api.deleteClient(id);
      set((state) => ({
        clients: state.clients.filter((c) => c.id !== id),
        selectedClientId: state.selectedClientId === id ? null : state.selectedClientId,
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete client',
        isLoading: false,
      });
    }
  },

  selectClient: (id) => {
    set({ selectedClientId: id });
  },

  updateResearchData: async (id, data) => {
    const current = get().clients.find((c) => c.id === id);
    if (!current) return;

    await get().updateClient(id, {
      researchData: {
        ...current.researchData,
        ...data,
      },
    });
  },

  setError: (error) => set({ error }),
}));
