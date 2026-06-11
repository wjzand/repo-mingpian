import { create } from 'zustand';
import type { UserProfile, BusinessCard, Tag, FollowUpRecord, ExportRecord } from './types';
import { db, initMockData } from './db';

interface AppState {
  user: UserProfile | null;
  cards: BusinessCard[];
  tags: Tag[];
  followUps: FollowUpRecord[];
  exportRecords: ExportRecord[];
  todayCount: number;
  eventCount: number;
  currentEvent: string;
  initialized: boolean;

  init: () => Promise<void>;
  updateUser: (user: Partial<UserProfile>) => Promise<void>;
  addCard: (card: BusinessCard) => Promise<void>;
  removeCard: (cardId: string) => Promise<void>;
  updateCard: (cardId: string, data: Partial<BusinessCard>) => Promise<void>;
  addTag: (tag: Tag) => Promise<void>;
  removeTag: (tagId: string) => Promise<void>;
  addFollowUp: (followUp: FollowUpRecord) => Promise<void>;
  completeFollowUp: (followUpId: string) => Promise<void>;
  addExportRecord: (record: ExportRecord) => Promise<void>;
  refreshCards: () => Promise<void>;
  refreshFollowUps: () => Promise<void>;
  refreshTags: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  cards: [],
  tags: [],
  followUps: [],
  exportRecords: [],
  todayCount: 0,
  eventCount: 0,
  currentEvent: '2024深圳物联网展',
  initialized: false,

  init: async () => {
    await initMockData();
    const users = await db.users.toArray();
    const user = users[0] || null;
    const cards = await db.cards.orderBy('exchangeTime').reverse().toArray();
    const tags = await db.tags.toArray();
    const followUps = await db.followUps.orderBy('createdAt').reverse().toArray();
    const exportRecords = await db.exportRecords.orderBy('createdAt').reverse().toArray();

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTimestamp = today.getTime();
    const todayCount = cards.filter(c => c.exchangeTime >= todayTimestamp).length;
    const eventCount = cards.filter(c => c.exchangeEvent === get().currentEvent).length;

    set({ user, cards, tags, followUps, exportRecords, todayCount, eventCount, initialized: true });
  },

  updateUser: async (data) => {
    const user = get().user;
    if (!user) return;
    const updated = { ...user, ...data };
    await db.users.update(user.id, data);
    set({ user: updated });
  },

  addCard: async (card) => {
    await db.cards.add(card);
    await get().refreshCards();
  },

  removeCard: async (cardId) => {
    await db.cards.delete(cardId);
    await db.tags.where('cardId').equals(cardId).delete();
    await db.followUps.where('cardId').equals(cardId).delete();
    await get().refreshCards();
    await get().refreshTags();
    await get().refreshFollowUps();
  },

  updateCard: async (cardId, data) => {
    await db.cards.update(cardId, data);
    await get().refreshCards();
  },

  addTag: async (tag) => {
    await db.tags.add(tag);
    await get().refreshTags();
  },

  removeTag: async (tagId) => {
    await db.tags.delete(tagId);
    await get().refreshTags();
  },

  addFollowUp: async (followUp) => {
    await db.followUps.add(followUp);
    await get().refreshFollowUps();
  },

  completeFollowUp: async (followUpId) => {
    await db.followUps.update(followUpId, { isCompleted: true });
    await get().refreshFollowUps();
  },

  addExportRecord: async (record) => {
    await db.exportRecords.add(record);
    const exportRecords = await db.exportRecords.orderBy('createdAt').reverse().toArray();
    set({ exportRecords });
  },

  refreshCards: async () => {
    const cards = await db.cards.orderBy('exchangeTime').reverse().toArray();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTimestamp = today.getTime();
    const todayCount = cards.filter(c => c.exchangeTime >= todayTimestamp).length;
    const eventCount = cards.filter(c => c.exchangeEvent === get().currentEvent).length;
    set({ cards, todayCount, eventCount });
  },

  refreshFollowUps: async () => {
    const followUps = await db.followUps.orderBy('createdAt').reverse().toArray();
    set({ followUps });
  },

  refreshTags: async () => {
    const tags = await db.tags.toArray();
    set({ tags });
  },
}));
