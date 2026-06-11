export interface UserProfile {
  id: string;
  name: string;
  title: string;
  company: string;
  phone: string;
  wechat: string;
  email: string;
  avatar: string;
  companyLogo: string;
  createdAt: number;
}

export interface BusinessCard {
  id: string;
  userId: string;
  name: string;
  title: string;
  company: string;
  phone: string;
  wechat: string;
  email: string;
  avatar: string;
  companyLogo: string;
  exchangeMethod: 'scan' | 'qrcode' | 'radar' | 'nfc';
  exchangeEvent: string;
  exchangeTime: number;
  teamId: string;
  isShared: boolean;
  importance: 0 | 1 | 2 | 3;
}

export interface Tag {
  id: string;
  cardId: string;
  name: string;
  color: string;
  isPreset: boolean;
}

export interface VoiceNote {
  id: string;
  cardId: string;
  audioData: Blob | null;
  duration: number;
  createdAt: number;
}

export interface ScenePhoto {
  id: string;
  cardId: string;
  imageData: string;
  createdAt: number;
}

export interface FollowUpRecord {
  id: string;
  cardId: string;
  content: string;
  method: 'phone' | 'wechat' | 'email' | 'meeting' | 'other';
  remindAt: number | null;
  isCompleted: boolean;
  createdAt: number;
}

export interface Team {
  id: string;
  name: string;
  creatorId: string;
  createdAt: number;
}

export interface TeamMember {
  id: string;
  teamId: string;
  userId: string;
  role: 'admin' | 'member';
}

export interface ExportRecord {
  id: string;
  fileName: string;
  format: 'excel' | 'vcard' | 'crm';
  count: number;
  createdAt: number;
}

export const PRESET_TAGS: { name: string; color: string }[] = [
  { name: '潜在客户', color: '#C9A96E' },
  { name: '供应商', color: '#3498DB' },
  { name: '媒体', color: '#9B59B6' },
  { name: '合作伙伴', color: '#27AE60' },
  { name: '投资人', color: '#E74C3C' },
  { name: '同行', color: '#F39C12' },
  { name: '重要', color: '#E74C3C' },
  { name: '待跟进', color: '#FF6B6B' },
];

export const IMPORTANCE_LABELS: Record<number, string> = {
  0: '普通',
  1: '重要',
  2: '非常重要',
  3: 'VIP',
};

// ============== 人脉拓荒赛 ==============

export interface IndustryZone {
  id: string;
  name: string;
  icon: string;
  color: string;
  bgColor: string;
  description: string;
  keywords: string[];
  position: { x: number; y: number };
}

export interface Territory {
  id: string;
  userId: string;
  zoneId: string;
  level: number;
  cardCount: number;
  cardIds: string[];
  ownerName?: string;
  createdAt: number;
  updatedAt: number;
}

export interface GameItem {
  id: string;
  name: string;
  type: 'double_value' | 'radar_boost' | 'shield' | 'nameplate' | 'gift';
  icon: string;
  description: string;
  duration?: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  color: string;
}

export interface InventoryItem {
  id: string;
  userId: string;
  itemId: string;
  quantity: number;
  used: boolean;
  activatedAt?: number;
  expiresAt?: number;
  obtainedAt: number;
}

export interface BlindBoxRecord {
  id: string;
  userId: string;
  openedAt: number;
  item: GameItem;
}

export interface GameStats {
  userId: string;
  totalValue: number;
  territoryCount: number;
  exchangeCount: number;
  comboToday: number;
  maxCombo: number;
  boxOpened: number;
  attacksWon: number;
  attacksLost: number;
  lastComboTime: number;
  lastCompany: string;
}

export interface LeaderboardEntry {
  userId: string;
  userName: string;
  userTitle: string;
  userAvatar: string;
  totalValue: number;
  territoryCount: number;
  exchangeCount: number;
  rank: number;
  prevRank?: number;
}

export interface ChallengeRecord {
  id: string;
  challengerId: string;
  defenderId: string;
  zoneId: string;
  type: 'exchange_race' | 'rps';
  status: 'pending' | 'in_progress' | 'completed';
  winnerId?: string;
  challengerScore?: number;
  defenderScore?: number;
  createdAt: number;
  completedAt?: number;
}

export const INDUSTRY_ZONES: IndustryZone[] = [
  { id: 'tech', name: '科技荒漠', icon: '💻', color: '#3B82F6', bgColor: 'from-blue-900/40 to-cyan-900/30', description: 'AI、互联网、软件开发', keywords: ['科技', '智能', 'AI', '互联网', '软件', 'IT', '数据', '云计算'], position: { x: 18, y: 28 } },
  { id: 'finance', name: '金融雨林', icon: '💰', color: '#10B981', bgColor: 'from-emerald-900/40 to-green-900/30', description: '银行、投资、区块链', keywords: ['金融', '投资', '银行', '基金', '证券', '区块链', '保险', '资本'], position: { x: 72, y: 22 } },
  { id: 'media', name: '文创山谷', icon: '🎨', color: '#8B5CF6', bgColor: 'from-violet-900/40 to-purple-900/30', description: '媒体、广告、内容创作', keywords: ['媒体', '文创', '广告', '设计', '内容', '品牌', '营销', '文化'], position: { x: 25, y: 62 } },
  { id: 'manufacture', name: '智造高地', icon: '⚙️', color: '#F59E0B', bgColor: 'from-amber-900/40 to-orange-900/30', description: '制造、工业、硬件', keywords: ['制造', '工业', '硬件', '电子', '机械', '设备', '智能', '工厂'], position: { x: 78, y: 58 } },
  { id: 'medical', name: '生命绿洲', icon: '🧬', color: '#EC4899', bgColor: 'from-pink-900/40 to-rose-900/30', description: '医疗、生物、健康', keywords: ['医疗', '医药', '生物', '健康', '医院', '器械', '基因', '科技'], position: { x: 50, y: 40 } },
  { id: 'retail', name: '商流群岛', icon: '🛒', color: '#EF4444', bgColor: 'from-red-900/40 to-rose-900/30', description: '电商、零售、跨境', keywords: ['电商', '零售', '跨境', '贸易', '消费', '品牌', '连锁', '商城'], position: { x: 15, y: 80 } },
  { id: 'edu', name: '知识灯塔', icon: '📚', color: '#06B6D4', bgColor: 'from-cyan-900/40 to-teal-900/30', description: '教育、培训、知识服务', keywords: ['教育', '培训', '学习', '知识', '学校', '在线', '课程', '教研'], position: { x: 85, y: 82 } },
  { id: 'realestate', name: '建筑城邦', icon: '🏗️', color: '#78716C', bgColor: 'from-stone-900/40 to-zinc-900/30', description: '地产、建筑、家居', keywords: ['地产', '建筑', '家居', '房产', '物业', '建材', '装修', '工程'], position: { x: 50, y: 75 } },
];

export const GAME_ITEMS: GameItem[] = [
  { id: 'double_10', name: '人脉翻倍卡', type: 'double_value', icon: '✨', description: '10分钟内交换获得双倍人脉值', duration: 600000, rarity: 'rare', color: '#F59E0B' },
  { id: 'radar_full', name: '雷达增强卡', type: 'radar_boost', icon: '📡', description: '雷达发现范围扩大至全场', duration: 1800000, rarity: 'epic', color: '#3B82F6' },
  { id: 'shield_30', name: '据点保护罩', type: 'shield', icon: '🛡️', description: '30分钟内据点无法被挑战', duration: 1800000, rarity: 'rare', color: '#10B981' },
  { id: 'nameplate_gold', name: '黄金铭牌', type: 'nameplate', icon: '🏅', description: '展示在名片上的稀有成就', rarity: 'legendary', color: '#C9A96E' },
  { id: 'gift_voucher', name: '神秘礼品券', type: 'gift', icon: '🎁', description: '展会现场兑换神秘礼品', rarity: 'epic', color: '#EC4899' },
  { id: 'double_30', name: '超级翻倍卡', type: 'double_value', icon: '💫', description: '30分钟双倍人脉值', duration: 1800000, rarity: 'epic', color: '#8B5CF6' },
  { id: 'nameplate_silver', name: '白银铭牌', type: 'nameplate', icon: '🥈', description: '名片展示成就', rarity: 'rare', color: '#94A3B8' },
  { id: 'gift_coffee', name: '咖啡兑换券', type: 'gift', icon: '☕', description: '展会咖啡区兑换饮品', rarity: 'common', color: '#A16207' },
];

export function getZoneByKeyword(company: string, title: string): IndustryZone {
  const text = `${company}${title}`;
  for (const zone of INDUSTRY_ZONES) {
    if (zone.keywords.some(kw => text.includes(kw))) {
      return zone;
    }
  }
  return INDUSTRY_ZONES[0];
}

export function calculateValueForLevel(level: number): number {
  if (level === 1) return 0;
  if (level === 2) return 3;
  if (level === 3) return 8;
  if (level === 4) return 15;
  return 25;
}

export function getLevelByCardCount(count: number): number {
  if (count >= 25) return 5;
  if (count >= 15) return 4;
  if (count >= 8) return 3;
  if (count >= 3) return 2;
  return 1;
}
