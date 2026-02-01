import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { Meeting, PrepBrief, PostMeetingSummary } from '../types';

interface MeetingState {
  meetings: Meeting[];
  selectedMeetingId: string | null;
  isLoading: boolean;
  error: string | null;

  // Computed
  selectedMeeting: () => Meeting | null;
  getMeetingsForClient: (clientId: string) => Meeting[];

  // Actions
  loadMeetings: (clientId?: string) => Promise<void>;
  loadMeeting: (id: string) => Promise<Meeting | null>;
  createMeeting: (data: { clientId: string; title: string; date?: Date }) => Promise<Meeting>;
  updateMeeting: (id: string, data: Partial<Meeting>) => Promise<void>;
  deleteMeeting: (id: string) => Promise<void>;
  selectMeeting: (id: string | null) => void;
  updatePrepBrief: (id: string, prepBrief: PrepBrief) => Promise<void>;
  updatePostMeetingSummary: (id: string, summary: PostMeetingSummary) => Promise<void>;
  setError: (error: string | null) => void;
}

export const useMeetingStore = create<MeetingState>((set, get) => ({
  meetings: [],
  selectedMeetingId: null,
  isLoading: false,
  error: null,

  selectedMeeting: () => {
    const { meetings, selectedMeetingId } = get();
    return meetings.find((m) => m.id === selectedMeetingId) || null;
  },

  getMeetingsForClient: (clientId) => {
    return get().meetings.filter((m) => m.clientId === clientId);
  },

  loadMeetings: async (clientId) => {
    set({ isLoading: true, error: null });
    try {
      const meetings = await window.api.getMeetings(clientId);
      set({ meetings, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load meetings',
        isLoading: false,
      });
    }
  },

  loadMeeting: async (id) => {
    try {
      const meeting = await window.api.getMeeting(id);
      if (meeting) {
        set((state) => ({
          meetings: state.meetings.some((m) => m.id === id)
            ? state.meetings.map((m) => (m.id === id ? meeting : m))
            : [...state.meetings, meeting],
        }));
      }
      return meeting;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load meeting',
      });
      return null;
    }
  },

  createMeeting: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const meetingData = {
        id: uuidv4(),
        clientId: data.clientId,
        title: data.title,
        date: data.date?.toISOString() || new Date().toISOString(),
        status: 'upcoming' as const,
        prepBrief: null,
        transcript: null,
        postMeetingSummary: null,
      };

      const meeting = await window.api.saveMeeting(meetingData);
      set((state) => ({
        meetings: [meeting, ...state.meetings],
        selectedMeetingId: meeting.id,
        isLoading: false,
      }));
      return meeting;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to create meeting',
        isLoading: false,
      });
      throw error;
    }
  },

  updateMeeting: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const current = get().meetings.find((m) => m.id === id);
      if (!current) throw new Error('Meeting not found');

      const meetingData = {
        id,
        clientId: data.clientId ?? current.clientId,
        title: data.title ?? current.title,
        date: data.date ? data.date.toISOString() : current.date.toISOString(),
        status: data.status ?? current.status,
        prepBrief: data.prepBrief ?? current.prepBrief,
        transcript: data.transcript ?? current.transcript,
        postMeetingSummary: data.postMeetingSummary ?? current.postMeetingSummary,
      };

      const meeting = await window.api.saveMeeting(meetingData);
      set((state) => ({
        meetings: state.meetings.map((m) => (m.id === id ? meeting : m)),
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update meeting',
        isLoading: false,
      });
    }
  },

  deleteMeeting: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await window.api.deleteMeeting(id);
      set((state) => ({
        meetings: state.meetings.filter((m) => m.id !== id),
        selectedMeetingId: state.selectedMeetingId === id ? null : state.selectedMeetingId,
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete meeting',
        isLoading: false,
      });
    }
  },

  selectMeeting: (id) => {
    set({ selectedMeetingId: id });
  },

  updatePrepBrief: async (id, prepBrief) => {
    await get().updateMeeting(id, { prepBrief });
  },

  updatePostMeetingSummary: async (id, summary) => {
    await get().updateMeeting(id, {
      postMeetingSummary: summary,
      status: 'completed',
    });
  },

  setError: (error) => set({ error }),
}));
