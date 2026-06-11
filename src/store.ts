import { create } from 'zustand';
import type { UserProfile, BusinessCard, Tag, FollowUpRecord, ExportRecord, Territory, InventoryItem, BlindBoxRecord, GameStats, GameItem, LeaderboardEntry } from './types';
import { INDUSTRY_ZONES, GAME_ITEMS, getZoneByKeyword, calculateValueForLevel, getLevelByCardCount } from './types';
import { db, initMockData } from './db';

interface AppState {
  user: UserProfile | null;
  cards: BusinessCard[];
  tags: Tag[];
  followUps: FollowUpRecord[];
  exportRecords: ExportRecord[];
  territories: Territory[];
  inventoryItems: InventoryItem[];
  blindBoxRecords: BlindBoxRecord[];
  gameStats: GameStats | null;
  leaderboard: {
    total: LeaderboardEntry[];
    territory: LeaderboardEntry[];
    combo: LeaderboardEntry[];
  };
  todayCount: number;
  eventCount: number;
  currentEvent: string;
  initialized: boolean;
  canOpenBox: boolean;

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
  openBlindBox: () => Promise<GameItem | null>;
  useInventoryItem: (itemId: string) => Promise<boolean>;
  addGameValue: (value: number) => Promise<void>;
  refreshCards: () => Promise<void>;
  refreshFollowUps: () => Promise<void>;
  refreshTags: () => Promise<void>;
  refreshTerritories: () => Promise<void>;
  refreshInventory: () => Promise<void>;
  refreshBlindBox: () => Promise<void>;
  refreshGameStats: () => Promise<void>;
  refreshLeaderboard: () => Promise<void>;
  recalculateTerritories: () => Promise<void>;
}

const generateMockLeaderboard = (): { total: LeaderboardEntry[]; territory: LeaderboardEntry[]; combo: LeaderboardEntry[] } => {
  const mockNames = [
    { name: '李子涵', title: '商务总监' },
    { name: '王雅雯', title: '市场经理' },
    { name: '陈浩然', title: '销售VP' },
    { name: '吴欣怡', title: 'BD总监' },
    { name: '张伟', title: '客户经理' },
    { name: '刘思琪', title: '招商主管' },
    { name: '郑建国', title: '渠道总监' },
    { name: '黄梦琪', title: '品牌经理' },
  ];

  const totalList: LeaderboardEntry[] = mockNames.map((u, i) => ({
    userId: `mock_${i}`,
    userName: u.name,
    userTitle: u.title,
    userAvatar: '',
    totalValue: 2000 - i * 180 + Math.floor(Math.random() * 100),
    territoryCount: 8 - Math.floor(i / 2),
    exchangeCount: 80 - i * 6 + Math.floor(Math.random() * 10),
    rank: i + 1,
  }));

  const territoryList: LeaderboardEntry[] = [...mockNames]
    .sort(() => Math.random() - 0.5)
    .map((u, i) => ({
      userId: `mock_t_${i}`,
      userName: u.name,
      userTitle: u.title,
      userAvatar: '',
      totalValue: 1500 - i * 120,
      territoryCount: 8 - i,
      exchangeCount: 60 - i * 4,
      rank: i + 1,
    }));

  const comboList: LeaderboardEntry[] = [...mockNames]
    .sort(() => Math.random() - 0.5)
    .map((u, i) => ({
      userId: `mock_c_${i}`,
      userName: u.name,
      userTitle: u.title,
      userAvatar: '',
      totalValue: 1000 - i * 80,
      territoryCount: 6 - Math.floor(i / 2),
      exchangeCount: 40 - i * 3,
      rank: i + 1,
    }));

  return { total: totalList, territory: territoryList, combo: comboList };
};

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  cards: [],
  tags: [],
  followUps: [],
  exportRecords: [],
  territories: [],
  inventoryItems: [],
  blindBoxRecords: [],
  gameStats: null,
  leaderboard: { total: [], territory: [], combo: [] },
  todayCount: 0,
  eventCount: 0,
  currentEvent: '2024深圳物联网展',
  initialized: false,
  canOpenBox: false,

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

    if (user) {
      let stats = await db.gameStats.get(user.id);
      if (!stats) {
        stats = {
          userId: user.id,
          totalValue: 0,
          territoryCount: 0,
          exchangeCount: 0,
          comboToday: 0,
          maxCombo: 0,
          boxOpened: 0,
          attacksWon: 0,
          attacksLost: 0,
          lastComboTime: 0,
          lastCompany: '',
        };
        await db.gameStats.add(stats);
      }
    }

    const territories = user ? await db.territories.where('userId').equals(user.id).toArray() : [];
    const inventoryItems = user ? await db.inventoryItems.where('userId').equals(user.id).toArray() : [];
    const blindBoxRecords = user ? await db.blindBoxRecords.where('userId').equals(user.id).toArray() : [];

    const mockLB = generateMockLeaderboard();

    if (user) {
      const stats = await db.gameStats.get(user.id);
      if (stats) {
        const userEntry: LeaderboardEntry = {
          userId: user.id,
          userName: user.name,
          userTitle: user.title,
          userAvatar: user.avatar,
          totalValue: stats.totalValue,
          territoryCount: stats.territoryCount,
          exchangeCount: stats.exchangeCount,
          rank: 15,
        };
        mockLB.total.splice(14, 0, userEntry);
        mockLB.total.forEach((e, i) => (e.rank = i + 1));
      }
    }

    const canOpenBox = (get().gameStats?.totalValue || 0) >= 100;

    set({
      user,
      cards,
      tags,
      followUps,
      exportRecords,
      territories,
      inventoryItems,
      blindBoxRecords,
      gameStats: user ? await db.gameStats.get(user.id) || null : null,
      leaderboard: mockLB,
      todayCount,
      eventCount,
      initialized: true,
      canOpenBox,
    });

    await get().recalculateTerritories();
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

    const userId = get().user?.id;
    if (userId) {
      const zone = getZoneByKeyword(card.company, card.title);

      const existingTerritories = await db.territories.where('userId').equals(userId).toArray();
      let existing = existingTerritories.find(t => t.zoneId === zone.id);
      let gainedValue = 10;
      let isNewZone = false;
      let leveledUp = false;

      if (!existing) {
        isNewZone = true;
        gainedValue += 50;
        existing = {
          id: `terr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          userId,
          zoneId: zone.id,
          level: 1,
          cardCount: 1,
          cardIds: [card.id],
          ownerName: get().user?.name,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        await db.territories.add(existing);
      } else {
        if (!existing.cardIds.includes(card.id)) {
          const newCount = existing.cardCount + 1;
          const newLevel = getLevelByCardCount(newCount);
          if (newLevel > existing.level) {
            leveledUp = true;
            gainedValue += 30 + calculateValueForLevel(newLevel);
          }
          await db.territories.update(existing.id, {
            cardCount: newCount,
            level: newLevel,
            cardIds: [...existing.cardIds, card.id],
            updatedAt: Date.now(),
          });
        }
      }

      let stats = (await db.gameStats.get(userId)) || {
        userId,
        totalValue: 0,
        territoryCount: 0,
        exchangeCount: 0,
        comboToday: 0,
        maxCombo: 0,
        boxOpened: 0,
        attacksWon: 0,
        attacksLost: 0,
        lastComboTime: 0,
        lastCompany: '',
      };

      const now = Date.now();
      const diff = now - stats.lastComboTime;
      let comboBonus = 0;
      let newCombo = stats.comboToday;
      if (diff < 1800000 && stats.lastCompany && stats.lastCompany !== card.company) {
        newCombo = Math.min(stats.comboToday + 1, 5);
        comboBonus = newCombo * 5;
        gainedValue += comboBonus;
      } else if (diff > 86400000) {
        newCombo = 1;
      } else {
        newCombo = 1;
      }

      const currentTerritories = await db.territories.where('userId').equals(userId).toArray();

      stats = {
        ...stats,
        totalValue: stats.totalValue + gainedValue,
        exchangeCount: stats.exchangeCount + 1,
        territoryCount: currentTerritories.length,
        comboToday: newCombo,
        maxCombo: Math.max(stats.maxCombo, newCombo),
        lastComboTime: now,
        lastCompany: card.company,
      };
      await db.gameStats.put(stats);

      const canOpenBox = Math.floor(stats.totalValue / 100) > get().blindBoxRecords.length;
      set({ gameStats: stats, canOpenBox });
    }

    await get().refreshCards();
    await get().refreshTerritories();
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

    const userId = get().user?.id;
    if (userId) {
      const stats = await db.gameStats.get(userId);
      if (stats) {
        const newStats = { ...stats, totalValue: stats.totalValue + 3 };
        await db.gameStats.put(newStats);
        const canOpenBox = Math.floor(newStats.totalValue / 100) > get().blindBoxRecords.length;
        set({ gameStats: newStats, canOpenBox });
      }
    }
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

  openBlindBox: async () => {
    const user = get().user;
    if (!user) return null;

    const stats = get().gameStats;
    const openedCount = get().blindBoxRecords.length;
    if (!stats || Math.floor(stats.totalValue / 100) <= openedCount) return null;

    const weightedPool: GameItem[] = [];
    GAME_ITEMS.forEach(item => {
      let weight = 10;
      if (item.rarity === 'rare') weight = 5;
      if (item.rarity === 'epic') weight = 2;
      if (item.rarity === 'legendary') weight = 1;
      if (item.rarity === 'common') weight = 15;
      for (let i = 0; i < weight; i++) weightedPool.push(item);
    });

    const prize = weightedPool[Math.floor(Math.random() * weightedPool.length)];

    const boxRecord: BlindBoxRecord = {
      id: `bb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: user.id,
      openedAt: Date.now(),
      item: prize,
    };
    await db.blindBoxRecords.add(boxRecord);

    const existingItem = (await db.inventoryItems.where('userId').equals(user.id).toArray())
      .find(i => i.itemId === prize.id);
    if (existingItem) {
      await db.inventoryItems.update(existingItem.id, { quantity: existingItem.quantity + 1 });
    } else {
      const invItem: InventoryItem = {
        id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        userId: user.id,
        itemId: prize.id,
        quantity: 1,
        used: false,
        obtainedAt: Date.now(),
      };
      await db.inventoryItems.add(invItem);
    }

    const newStats = { ...stats, boxOpened: stats.boxOpened + 1 };
    await db.gameStats.put(newStats);

    const canOpenBox = Math.floor(newStats.totalValue / 100) > openedCount + 1;
    set({ gameStats: newStats, canOpenBox });
    await get().refreshInventory();
    await get().refreshBlindBox();

    return prize;
  },

  useInventoryItem: async (itemId) => {
    const user = get().user;
    if (!user) return false;
    const inv = (await db.inventoryItems.where('userId').equals(user.id).toArray())
      .find(i => i.itemId === itemId && i.quantity > 0);
    if (!inv) return false;

    const newQty = inv.quantity - 1;
    if (newQty <= 0) {
      await db.inventoryItems.update(inv.id, { quantity: 0, used: true });
    } else {
      await db.inventoryItems.update(inv.id, { quantity: newQty });
    }
    await get().refreshInventory();
    return true;
  },

  addGameValue: async (value) => {
    const userId = get().user?.id;
    if (!userId) return;
    const stats = await db.gameStats.get(userId);
    if (!stats) return;
    const newStats = { ...stats, totalValue: stats.totalValue + value };
    await db.gameStats.put(newStats);
    const canOpenBox = Math.floor(newStats.totalValue / 100) > get().blindBoxRecords.length;
    set({ gameStats: newStats, canOpenBox });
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

  refreshTerritories: async () => {
    const userId = get().user?.id;
    if (!userId) return;
    const territories = await db.territories.where('userId').equals(userId).toArray();
    set({ territories });
  },

  refreshInventory: async () => {
    const userId = get().user?.id;
    if (!userId) return;
    const inventoryItems = await db.inventoryItems.where('userId').equals(userId).toArray();
    set({ inventoryItems });
  },

  refreshBlindBox: async () => {
    const userId = get().user?.id;
    if (!userId) return;
    const blindBoxRecords = await db.blindBoxRecords.where('userId').equals(userId).toArray();
    set({ blindBoxRecords });
  },

  refreshGameStats: async () => {
    const userId = get().user?.id;
    if (!userId) return;
    const gameStats = await db.gameStats.get(userId) || null;
    const canOpenBox = gameStats ? Math.floor(gameStats.totalValue / 100) > get().blindBoxRecords.length : false;
    set({ gameStats, canOpenBox });
  },

  refreshLeaderboard: async () => {
    const mockLB = generateMockLeaderboard();
    const user = get().user;
    const stats = get().gameStats;
    if (user && stats) {
      const userEntry: LeaderboardEntry = {
        userId: user.id,
        userName: user.name,
        userTitle: user.title,
        userAvatar: user.avatar,
        totalValue: stats.totalValue,
        territoryCount: stats.territoryCount,
        exchangeCount: stats.exchangeCount,
        rank: 15,
      };
      mockLB.total.splice(14, 0, userEntry);
      mockLB.total.forEach((e, i) => (e.rank = i + 1));
    }
    set({ leaderboard: mockLB });
  },

  recalculateTerritories: async () => {
    const userId = get().user?.id;
    if (!userId || get().cards.length === 0) return;

    const cards = get().cards;
    const existingTerritories = await db.territories.where('userId').equals(userId).toArray();
    const zoneCardMap: Record<string, BusinessCard[]> = {};

    cards.forEach(card => {
      const zone = getZoneByKeyword(card.company, card.title);
      if (!zoneCardMap[zone.id]) zoneCardMap[zone.id] = [];
      zoneCardMap[zone.id].push(card);
    });

    let totalValue = cards.length * 10;
    let territoryCount = Object.keys(zoneCardMap).length;
    totalValue += territoryCount * 50;

    for (const zoneId of Object.keys(zoneCardMap)) {
      const zoneCards = zoneCardMap[zoneId];
      const level = getLevelByCardCount(zoneCards.length);
      totalValue += calculateValueForLevel(level);

      const existing = existingTerritories.find(t => t.zoneId === zoneId);
      if (!existing) {
        const newTerr: Territory = {
          id: `terr_${Date.now()}_${zoneId}`,
          userId,
          zoneId,
          level,
          cardCount: zoneCards.length,
          cardIds: zoneCards.map(c => c.id),
          ownerName: get().user?.name,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        await db.territories.put(newTerr);
      } else if (existing.cardCount !== zoneCards.length || existing.level !== level) {
        await db.territories.update(existing.id, {
          level,
          cardCount: zoneCards.length,
          cardIds: zoneCards.map(c => c.id),
          updatedAt: Date.now(),
        });
      }
    }

    const stats = (await db.gameStats.get(userId)) || {
      userId,
      totalValue: 0,
      territoryCount: 0,
      exchangeCount: 0,
      comboToday: 0,
      maxCombo: 0,
      boxOpened: 0,
      attacksWon: 0,
      attacksLost: 0,
      lastComboTime: 0,
      lastCompany: '',
    };

    if (stats.exchangeCount === 0) {
      const updatedStats = {
        ...stats,
        totalValue: totalValue,
        exchangeCount: cards.length,
        territoryCount,
      };
      await db.gameStats.put(updatedStats);
      set({
        gameStats: updatedStats,
        canOpenBox: Math.floor(updatedStats.totalValue / 100) > 0,
      });
    } else {
      set({ canOpenBox: Math.floor(stats.totalValue / 100) > get().blindBoxRecords.length });
    }

    await get().refreshTerritories();
  },
}));
