import { create } from 'zustand';
import type { Artist, HotSearch, Note, RoleType } from '../types';
import { mockArtist, mockHotSearches, mockNotes } from '../data/mockData';

interface AppState {
  artist: Artist;
  hotSearches: HotSearch[];
  selectedTopicId: string | null;
  notes: Note[];
  activeRole: RoleType;
  showLedger: boolean;
  setArtist: (artist: Artist) => void;
  setSelectedTopicId: (id: string | null) => void;
  addNote: (note: Omit<Note, 'id' | 'createdAt'>) => void;
  setActiveRole: (role: RoleType) => void;
  toggleLedger: () => void;
  getSelectedTopic: () => HotSearch | undefined;
  getNotesByTopic: (topicId: string) => Note[];
  getNotesByRole: (topicId: string, role: RoleType) => Note[];
  updateArtistInfo: (updates: Partial<Artist>) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  artist: mockArtist,
  hotSearches: mockHotSearches,
  selectedTopicId: mockHotSearches[0]?.id || null,
  notes: mockNotes,
  activeRole: 'promotion',
  showLedger: false,

  setArtist: (artist) => set({ artist }),

  setSelectedTopicId: (id) => set({ selectedTopicId: id }),

  addNote: (note) =>
    set((state) => ({
      notes: [
        {
          ...note,
          id: `note-${Date.now()}`,
          createdAt: new Date().toISOString(),
        },
        ...state.notes,
      ],
    })),

  setActiveRole: (role) => set({ activeRole: role }),

  toggleLedger: () => set((state) => ({ showLedger: !state.showLedger })),

  getSelectedTopic: () => {
    const state = get();
    return state.hotSearches.find((hs) => hs.id === state.selectedTopicId);
  },

  getNotesByTopic: (topicId) => {
    const state = get();
    return state.notes
      .filter((n) => n.topicId === topicId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  },

  getNotesByRole: (topicId, role) => {
    const state = get();
    return state.notes
      .filter((n) => n.topicId === topicId && n.role === role)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  },

  updateArtistInfo: (updates) =>
    set((state) => ({
      artist: { ...state.artist, ...updates },
    })),
}));
