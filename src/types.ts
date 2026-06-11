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
