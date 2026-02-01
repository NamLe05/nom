import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type OverlaySection = 'meeting' | 'chat' | 'client' | 'settings';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

interface RecordingState {
  isRecording: boolean;
  startedAt: number | null;
  showTranscript: boolean;
  liveTranscript: string;
  aiSummary: string;
}

interface OverlaySettings {
  autoSaveTranscripts: boolean;
  autoSaveToClientFolder: boolean;
  targetClientId: string | null;
}

interface OverlayState {
  hasCompletedSetup: boolean;
  setupStep: number;
  expandedSections: OverlaySection[];
  recording: RecordingState;
  chatMessages: ChatMessage[];
  chatInput: string;
  settings: OverlaySettings;

  toggleSection: (section: OverlaySection) => void;

  completeSetupStep: () => void;
  finishSetup: () => void;
  resetSetup: () => void;

  startRecording: () => void;
  stopRecording: () => void;
  toggleTranscript: () => void;
  updateLiveTranscript: (text: string) => void;
  updateAiSummary: (text: string) => void;

  addChatMessage: (role: 'user' | 'assistant', content: string) => void;
  setChatInput: (input: string) => void;
  clearChat: () => void;

  updateSettings: (settings: Partial<OverlaySettings>) => void;
}

const defaultRecording: RecordingState = {
  isRecording: false,
  startedAt: null,
  showTranscript: false,
  liveTranscript: '',
  aiSummary: '',
};

export const useOverlayStore = create<OverlayState>()(
  persist(
    (set) => ({
      hasCompletedSetup: false,
      setupStep: 0,
      expandedSections: ['meeting'],
      recording: defaultRecording,
      chatMessages: [],
      chatInput: '',
      settings: {
        autoSaveTranscripts: true,
        autoSaveToClientFolder: true,
        targetClientId: null,
      },

      toggleSection: (section) => set((s) => {
        const expanded = [...s.expandedSections];
        const idx = expanded.indexOf(section);
        if (idx >= 0) expanded.splice(idx, 1);
        else expanded.push(section);
        return { expandedSections: expanded };
      }),

      completeSetupStep: () => set((s) => ({ setupStep: s.setupStep + 1 })),
      finishSetup: () => set({ hasCompletedSetup: true, setupStep: 0 }),
      resetSetup: () => set({ hasCompletedSetup: false, setupStep: 0 }),

      startRecording: () => set({
        recording: { ...defaultRecording, isRecording: true, startedAt: Date.now() },
      }),
      stopRecording: () => set((s) => ({
        recording: { ...s.recording, isRecording: false },
      })),
      toggleTranscript: () => set((s) => ({
        recording: { ...s.recording, showTranscript: !s.recording.showTranscript },
      })),
      updateLiveTranscript: (text) => set((s) => ({
        recording: { ...s.recording, liveTranscript: text },
      })),
      updateAiSummary: (text) => set((s) => ({
        recording: { ...s.recording, aiSummary: text },
      })),

      addChatMessage: (role, content) => set((s) => ({
        chatMessages: [...s.chatMessages, {
          id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role,
          content,
          timestamp: Date.now(),
        }],
      })),
      setChatInput: (input) => set({ chatInput: input }),
      clearChat: () => set({ chatMessages: [], chatInput: '' }),

      updateSettings: (partial) => set((s) => ({
        settings: { ...s.settings, ...partial },
      })),
    }),
    {
      name: 'nom-overlay',
      partialize: (state) => ({
        hasCompletedSetup: state.hasCompletedSetup,
        settings: state.settings,
        chatMessages: state.chatMessages,
        expandedSections: state.expandedSections,
      }),
    }
  )
);
