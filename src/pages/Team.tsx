import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  UserPlus,
  Plus,
  Users,
  Edit3,
  Grid,
  List,
  CheckCircle,
  Clock,
  Share2,
} from 'lucide-react';
import { useAppStore } from '@/store';

const TEAM_MEMBERS = [
  { id: 'user_001', name: '张明远', role: 'admin' as const, initials: '张' },
  { id: 'user_002', name: '王建国', role: 'member' as const, initials: '王' },
  { id: 'user_003', name: '李思雨', role: 'member' as const, initials: '李' },
];

const STATUS_MAP: Record<string, { label: string; color: string; bg: string }> = {
  followed: { label: '已跟进', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  pending: { label: '待跟进', color: 'text-champagne-600', bg: 'bg-champagne-50' },
  none: { label: '未联系', color: 'text-gray-400', bg: 'bg-gray-100' },
};

function getCardStatus(cardId: string, followUps: { cardId: string; isCompleted: boolean }[]) {
  const related = followUps.filter(f => f.cardId === cardId);
  if (related.some(f => f.isCompleted)) return 'followed';
  if (related.some(f => !f.isCompleted)) return 'pending';
  return 'none';
}

export default function Team() {
  const navigate = useNavigate();
  const cards = useAppStore(s => s.cards);
  const user = useAppStore(s => s.user);
  const followUps = useAppStore(s => s.followUps);

  const [hasTeam, setHasTeam] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [teamName, setTeamName] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [editingTeamName, setEditingTeamName] = useState(false);
  const [currentTeamName, setCurrentTeamName] = useState('云展科技参展团队');

  const sharedCards = useMemo(
    () => cards.filter(c => c.isShared),
    [cards],
  );

  const totalShared = sharedCards.length;
  const followedCount = sharedCards.filter(c => getCardStatus(c.id, followUps) === 'followed').length;
  const followUpRate = totalShared > 0 ? Math.round((followedCount / totalShared) * 100) : 0;

  const handleCreateTeam = () => {
    if (!teamName.trim()) return;
    setCurrentTeamName(teamName.trim());
    setHasTeam(true);
    setShowCreateForm(false);
    setTeamName('');
  };

  return (
    <div className="min-h-screen bg-[#F5F6FA] page-container">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="sticky top-0 z-40 bg-white"
      >
        <div className="flex items-center justify-between px-4 h-14">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 flex items-center justify-center rounded-xl active:bg-gray-100 transition-colors"
          >
            <ArrowLeft size={20} className="text-navy-500" />
          </button>
          <h1 className="text-lg font-bold text-navy-500">团队管理</h1>
          <button className="w-10 h-10 flex items-center justify-center rounded-xl active:bg-gray-100 transition-colors">
            <UserPlus size={20} className="text-champagne-600" />
          </button>
        </div>
      </motion.header>

      <div className="px-4 pt-4 space-y-4">
        <AnimatePresence mode="wait">
          {hasTeam ? (
            <motion.section
              key="team-info"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="bg-white rounded-2xl card-shadow p-5"
            >
              <div className="flex items-center justify-between">
                {editingTeamName ? (
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      value={currentTeamName}
                      onChange={e => setCurrentTeamName(e.target.value)}
                      onBlur={() => setEditingTeamName(false)}
                      autoFocus
                      className="text-lg font-bold text-navy-500 bg-[#F5F6FA] rounded-lg px-3 py-1.5 flex-1 outline-none focus:ring-2 focus:ring-champagne-300"
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-navy-500">{currentTeamName}</h2>
                    <button
                      onClick={() => setEditingTeamName(true)}
                      className="p-1 rounded-md active:bg-gray-100 transition-colors"
                    >
                      <Edit3 size={14} className="text-champagne-600" />
                    </button>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-1.5">
                  <Users size={14} className="text-champagne-500" />
                  <span className="text-sm text-gray-500">{TEAM_MEMBERS.length} 名成员</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Share2 size={14} className="text-champagne-500" />
                  <span className="text-sm text-gray-500">{totalShared} 张共享名片</span>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                创建时间：2024-03-15
              </p>
            </motion.section>
          ) : (
            <motion.section
              key="create-team"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              {!showCreateForm ? (
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="w-full border-2 border-dashed border-champagne-300 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 active:bg-champagne-50 transition-colors"
                >
                  <div className="w-14 h-14 rounded-full bg-champagne-50 flex items-center justify-center">
                    <Plus size={28} className="text-champagne-500" />
                  </div>
                  <span className="text-base font-semibold text-champagne-600">创建团队</span>
                  <span className="text-xs text-gray-400">与同事共享名片资源</span>
                </button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white rounded-2xl card-shadow p-5"
                >
                  <h3 className="text-base font-semibold text-navy-500 mb-3">创建新团队</h3>
                  <input
                    value={teamName}
                    onChange={e => setTeamName(e.target.value)}
                    placeholder="输入团队名称"
                    className="w-full h-11 px-4 rounded-xl bg-[#F5F6FA] text-sm text-navy-500 placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-champagne-300 transition-shadow"
                  />
                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={() => {
                        setShowCreateForm(false);
                        setTeamName('');
                      }}
                      className="flex-1 h-11 rounded-xl border border-gray-200 text-sm text-gray-500 font-medium active:bg-gray-50 transition-colors"
                    >
                      取消
                    </button>
                    <button
                      onClick={handleCreateTeam}
                      className="flex-1 h-11 rounded-xl bg-champagne-500 text-sm text-white font-medium active:bg-champagne-600 transition-colors"
                    >
                      确认创建
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.section>
          )}
        </AnimatePresence>

        {hasTeam && (
          <>
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="bg-white rounded-2xl card-shadow overflow-hidden"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                <h3 className="text-base font-semibold text-navy-500">团队成员</h3>
                <span className="text-xs text-gray-400">{TEAM_MEMBERS.length} 人</span>
              </div>
              <div className="divide-y divide-gray-50">
                {TEAM_MEMBERS.map((member, idx) => (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 + idx * 0.05 }}
                    className={`flex items-center gap-3 px-5 py-3.5 ${
                      member.id === user?.id ? 'bg-champagne-50/50' : ''
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full navy-gradient flex items-center justify-center text-white text-sm font-bold shrink-0">
                      {member.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-navy-500">{member.name}</span>
                        {member.id === user?.id && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-champagne-100 text-champagne-700 font-medium">
                            我
                          </span>
                        )}
                      </div>
                    </div>
                    <span
                      className={`text-[11px] px-2.5 py-1 rounded-full font-medium ${
                        member.role === 'admin'
                          ? 'bg-navy-500 text-white'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {member.role === 'admin' ? '管理员' : '成员'}
                    </span>
                  </motion.div>
                ))}
              </div>
              <div className="px-5 py-3">
                <button className="w-full h-10 rounded-xl border border-dashed border-champagne-300 text-champagne-600 text-sm font-medium flex items-center justify-center gap-1.5 active:bg-champagne-50 transition-colors">
                  <UserPlus size={15} />
                  邀请成员
                </button>
              </div>
            </motion.section>

            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="bg-white rounded-2xl card-shadow overflow-hidden"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                <h3 className="text-base font-semibold text-navy-500">共享名片池</h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded-lg transition-colors ${
                      viewMode === 'grid' ? 'bg-champagne-50 text-champagne-600' : 'text-gray-400'
                    }`}
                  >
                    <Grid size={16} />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 rounded-lg transition-colors ${
                      viewMode === 'list' ? 'bg-champagne-50 text-champagne-600' : 'text-gray-400'
                    }`}
                  >
                    <List size={16} />
                  </button>
                </div>
              </div>

              {sharedCards.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Share2 size={36} className="text-gray-300 mb-2" />
                  <p className="text-sm text-gray-400">暂无共享名片</p>
                </div>
              ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-2 gap-3 p-4">
                  {sharedCards.map((card, idx) => {
                    const status = getCardStatus(card.id, followUps);
                    const statusInfo = STATUS_MAP[status];
                    return (
                      <motion.div
                        key={card.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: 0.05 * idx }}
                        onClick={() => navigate(`/card/${card.id}`)}
                        className="bg-[#F5F6FA] rounded-xl p-3.5 active:bg-gray-200 transition-colors cursor-pointer"
                      >
                        <div className="w-9 h-9 rounded-full navy-gradient flex items-center justify-center text-white text-xs font-bold mb-2">
                          {card.name.slice(0, 1)}
                        </div>
                        <p className="text-sm font-semibold text-navy-500 truncate">{card.name}</p>
                        <p className="text-[11px] text-gray-400 truncate mt-0.5">{card.company}</p>
                        <p className="text-[10px] text-gray-300 mt-1 truncate">
                          由 {card.name} 共享
                        </p>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] mt-2 px-2 py-0.5 rounded-full font-medium ${statusInfo.bg} ${statusInfo.color}`}
                        >
                          {status === 'followed' && <CheckCircle size={10} />}
                          {status === 'pending' && <Clock size={10} />}
                          {statusInfo.label}
                        </span>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {sharedCards.map((card, idx) => {
                    const status = getCardStatus(card.id, followUps);
                    const statusInfo = STATUS_MAP[status];
                    return (
                      <motion.div
                        key={card.id}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: 0.05 * idx }}
                        onClick={() => navigate(`/card/${card.id}`)}
                        className="flex items-center gap-3 px-5 py-3.5 active:bg-gray-50 transition-colors cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded-full navy-gradient flex items-center justify-center text-white text-sm font-bold shrink-0">
                          {card.name.slice(0, 1)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-navy-500 truncate">{card.name}</p>
                          <p className="text-[11px] text-gray-400 truncate">{card.company}</p>
                        </div>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0 ${statusInfo.bg} ${statusInfo.color}`}
                        >
                          {statusInfo.label}
                        </span>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.section>

            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="grid grid-cols-2 gap-3"
            >
              <div className="bg-white rounded-xl card-shadow p-4 flex flex-col items-center">
                <p className="text-2xl font-bold gold-text">{totalShared}</p>
                <p className="text-[11px] text-gray-400 mt-1">共享名片总数</p>
              </div>
              <div className="bg-white rounded-xl card-shadow p-4 flex flex-col items-center">
                <p className="text-2xl font-bold gold-text">{followUpRate}%</p>
                <p className="text-[11px] text-gray-400 mt-1">跟进率</p>
              </div>
            </motion.section>
          </>
        )}
      </div>
    </div>
  );
}
