import Dexie, { type Table } from 'dexie';
import type { UserProfile, BusinessCard, Tag, VoiceNote, ScenePhoto, FollowUpRecord, Team, TeamMember, ExportRecord, Territory, InventoryItem, BlindBoxRecord, GameStats, ChallengeRecord } from './types';

class CardExchangeDB extends Dexie {
  users!: Table<UserProfile>;
  cards!: Table<BusinessCard>;
  tags!: Table<Tag>;
  voiceNotes!: Table<VoiceNote>;
  scenePhotos!: Table<ScenePhoto>;
  followUps!: Table<FollowUpRecord>;
  teams!: Table<Team>;
  teamMembers!: Table<TeamMember>;
  exportRecords!: Table<ExportRecord>;
  territories!: Table<Territory>;
  inventoryItems!: Table<InventoryItem>;
  blindBoxRecords!: Table<BlindBoxRecord>;
  gameStats!: Table<GameStats>;
  challengeRecords!: Table<ChallengeRecord>;

  constructor() {
    super('CardExchangeDB');
    this.version(2).stores({
      users: 'id, name, company',
      cards: 'id, userId, name, company, title, exchangeTime, exchangeEvent, teamId, isShared, importance',
      tags: 'id, cardId, name, color',
      voiceNotes: 'id, cardId, createdAt',
      scenePhotos: 'id, cardId, createdAt',
      followUps: 'id, cardId, remindAt, isCompleted, createdAt',
      teams: 'id, creatorId, name',
      teamMembers: 'id, teamId, userId, role',
      exportRecords: 'id, createdAt',
      territories: 'id, userId, zoneId, level, updatedAt',
      inventoryItems: 'id, userId, itemId, used, expiresAt, obtainedAt',
      blindBoxRecords: 'id, userId, openedAt',
      gameStats: 'userId, totalValue, territoryCount, exchangeCount, comboToday, maxCombo',
      challengeRecords: 'id, challengerId, defenderId, zoneId, status, createdAt',
    });
  }
}

export const db = new CardExchangeDB();

export async function initMockData() {
  const userCount = await db.users.count();
  if (userCount > 0) return;

  const mockUser: UserProfile = {
    id: 'user_001',
    name: '张明远',
    title: '高级产品总监',
    company: '深圳云展科技有限公司',
    phone: '138-8888-6666',
    wechat: 'zhangmy2024',
    email: 'zhangmy@yunzhan.tech',
    avatar: '',
    companyLogo: '',
    createdAt: Date.now(),
  };
  await db.users.add(mockUser);

  const mockCards: BusinessCard[] = [
    {
      id: 'card_001', userId: 'user_001', name: '李思雨', title: '市场营销经理',
      company: '北京星辰互联科技有限公司', phone: '139-1234-5678', wechat: 'lisiyu_mkt',
      email: 'lisiyu@starlink.cn', avatar: '', companyLogo: '',
      exchangeMethod: 'scan', exchangeEvent: '2024深圳物联网展', exchangeTime: Date.now() - 3600000,
      teamId: '', isShared: false, importance: 1,
    },
    {
      id: 'card_002', userId: 'user_001', name: '王建国', title: 'CTO',
      company: '上海数智未来科技', phone: '137-8765-4321', wechat: 'wjg_tech',
      email: 'wjg@digitalfuture.com', avatar: '', companyLogo: '',
      exchangeMethod: 'radar', exchangeEvent: '2024深圳物联网展', exchangeTime: Date.now() - 7200000,
      teamId: '', isShared: true, importance: 2,
    },
    {
      id: 'card_003', userId: 'user_001', name: '陈晓薇', title: '采购总监',
      company: '杭州绿能新材料集团', phone: '136-5555-8888', wechat: 'cxw_buy',
      email: 'cxw@greenenergy.cn', avatar: '', companyLogo: '',
      exchangeMethod: 'qrcode', exchangeEvent: '2024上海国际工业展', exchangeTime: Date.now() - 86400000,
      teamId: '', isShared: false, importance: 3,
    },
    {
      id: 'card_004', userId: 'user_001', name: '赵鹏飞', title: '创始人&CEO',
      company: '广州芯创半导体', phone: '135-9999-0000', wechat: 'zpf_ceo',
      email: 'zpf@xinchip.com', avatar: '', companyLogo: '',
      exchangeMethod: 'scan', exchangeEvent: '2024深圳物联网展', exchangeTime: Date.now() - 10800000,
      teamId: '', isShared: true, importance: 3,
    },
    {
      id: 'card_005', userId: 'user_001', name: '林小燕', title: '媒体记者',
      company: '科技前沿杂志社', phone: '158-6666-3333', wechat: 'lxy_media',
      email: 'lxy@techfrontier.com', avatar: '', companyLogo: '',
      exchangeMethod: 'nfc', exchangeEvent: '2024深圳物联网展', exchangeTime: Date.now() - 14400000,
      teamId: '', isShared: false, importance: 0,
    },
    {
      id: 'card_006', userId: 'user_001', name: '黄志强', title: '技术副总裁',
      company: '成都云翼软件有限公司', phone: '186-7777-4444', wechat: 'hzq_cloud',
      email: 'hzq@cloudwing.cn', avatar: '', companyLogo: '',
      exchangeMethod: 'radar', exchangeEvent: '2024成都数字经济峰会', exchangeTime: Date.now() - 172800000,
      teamId: '', isShared: false, importance: 1,
    },
    {
      id: 'card_007', userId: 'user_001', name: '吴美琳', title: '投资总监',
      company: '红杉资本中国基金', phone: '139-2222-1111', wechat: 'wml_invest',
      email: 'wml@sequoiacn.com', avatar: '', companyLogo: '',
      exchangeMethod: 'scan', exchangeEvent: '2024深圳物联网展', exchangeTime: Date.now() - 18000000,
      teamId: '', isShared: true, importance: 3,
    },
    {
      id: 'card_008', userId: 'user_001', name: '孙浩然', title: '供应链经理',
      company: '苏州精密模具制造', phone: '150-3333-2222', wechat: 'shr_supply',
      email: 'shr@szmold.com', avatar: '', companyLogo: '',
      exchangeMethod: 'qrcode', exchangeEvent: '2024上海国际工业展', exchangeTime: Date.now() - 259200000,
      teamId: '', isShared: false, importance: 0,
    },
  ];
  await db.cards.bulkAdd(mockCards);

  const mockTags: Tag[] = [
    { id: 'tag_001', cardId: 'card_001', name: '潜在客户', color: '#C9A96E', isPreset: true },
    { id: 'tag_002', cardId: 'card_002', name: '合作伙伴', color: '#27AE60', isPreset: true },
    { id: 'tag_003', cardId: 'card_003', name: '供应商', color: '#3498DB', isPreset: true },
    { id: 'tag_004', cardId: 'card_003', name: '重要', color: '#E74C3C', isPreset: true },
    { id: 'tag_005', cardId: 'card_004', name: 'VIP', color: '#C9A96E', isPreset: false },
    { id: 'tag_006', cardId: 'card_005', name: '媒体', color: '#9B59B6', isPreset: true },
    { id: 'tag_007', cardId: 'card_007', name: '投资人', color: '#E74C3C', isPreset: true },
    { id: 'tag_008', cardId: 'card_006', name: '同行', color: '#F39C12', isPreset: true },
    { id: 'tag_009', cardId: 'card_001', name: '待跟进', color: '#FF6B6B', isPreset: true },
  ];
  await db.tags.bulkAdd(mockTags);

  const mockFollowUps: FollowUpRecord[] = [
    {
      id: 'fu_001', cardId: 'card_001', content: '发送A产品资料给李经理',
      method: 'wechat', remindAt: Date.now() + 86400000, isCompleted: false, createdAt: Date.now() - 3600000,
    },
    {
      id: 'fu_002', cardId: 'card_003', content: '确认绿能集团采购报价单',
      method: 'email', remindAt: Date.now() - 3600000, isCompleted: false, createdAt: Date.now() - 7200000,
    },
    {
      id: 'fu_003', cardId: 'card_004', content: '预约赵总面谈芯片合作',
      method: 'phone', remindAt: Date.now() + 172800000, isCompleted: false, createdAt: Date.now() - 10800000,
    },
    {
      id: 'fu_004', cardId: 'card_007', content: '发送BP给吴总审阅',
      method: 'email', remindAt: Date.now() + 43200000, isCompleted: false, createdAt: Date.now() - 14400000,
    },
    {
      id: 'fu_005', cardId: 'card_002', content: '已完成技术对接',
      method: 'meeting', remindAt: null, isCompleted: true, createdAt: Date.now() - 86400000,
    },
  ];
  await db.followUps.bulkAdd(mockFollowUps);
}
