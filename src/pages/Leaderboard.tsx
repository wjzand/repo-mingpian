import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Trophy,
  Crown,
  Medal,
  TrendingUp,
  TrendingDown,
  Minus,
  Map,
  Zap,
  Sparkles,
  Users,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { useAppStore } from '@/store';
import type { LeaderboardEntry } from '@/types';

type TabType = 'total' | 'territory' | 'combo';

interface TabConfig {
  key: TabType;
  label: string;
  icon: typeof Trophy;
  desc: string;
}

const TABS: TabConfig[] = [
  { key: 'total', label: '总榜', icon: Trophy, desc: '按人脉值排名' },
  { key: 'territory', label: '拓荒榜', icon: Map, desc: '按据点数量排名' },
  { key: 'combo', label: '连击榜', icon: Zap, desc: '按今日交换次数排名' },
];

function getRankBadge(rank: number) {
  if (rank === 1) return { color: 'from-yellow-400 to-amber-500', icon: Crown, bg: 'bg-yellow-500/20', border: 'border-yellow-500/40', size: 'w-10 h-10' };
  if (rank === 2) return { color: 'from-slate-300 to-slate-400', icon: Medal, bg: 'bg-slate-400/20', border: 'border-slate-400/40', size: 'w-9 h-9' };
  if (rank === 3) return { color: 'from-orange-400 to-amber-700', icon: Medal, bg: 'bg-orange-500/20', border: 'border-orange-500/40', size: 'w-8 h-8' };
  return null;
}

export default function Leaderboard() {
  const navigate = useNavigate();
  const leaderboard = useAppStore(s => s.leaderboard);
  const refreshLeaderboard = useAppStore(s => s.refreshLeaderboard);
  const user = useAppStore(s => s.user);
  const gameStats = useAppStore(s => s.gameStats);
  const [activeTab, setActiveTab] = useState<TabType>('total');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedUser, setSelectedUser] = useState<LeaderboardEntry | null>(null);

  useEffect(() => {
    refreshLeaderboard();
  }, [refreshLeaderboard]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshLeaderboard();
    setTimeout(() => setRefreshing(false), 800);
  };

  const currentList = leaderboard[activeTab];
  const myRank = currentList.find(r => r.userId === user?.id);
  const topThree = currentList.slice(0, 3);
  const restList = currentList.slice(3);

  const sortMetric = (entry: LeaderboardEntry) => {
    switch (activeTab) {
      case 'total': return entry.totalValue;
      case 'territory': return entry.territoryCount;
      case 'combo': return entry.exchangeCount;
    }
  };

  const sortMetricLabel = () => {
    switch (activeTab) {
      case 'total': return '人脉值';
      case 'territory': return '据点';
      case 'combo': return '交换数';
    }
  };

  const MetricIcon = activeTab === 'total' ? Sparkles : activeTab === 'territory' ? Map : Zap;

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-slate-900 text-white pb-8">
      <div className="sticky top-0 z-10 bg-navy-900/95 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center justify-between px-4 h-14">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 flex items-center justify-center rounded-xl active:bg-white/10"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="text-center">
            <h1 className="text-base font-bold gold-text flex items-center gap-1.5 justify-center">
              <Trophy size={16} className="text-champagne-400" />
              人脉排行榜
            </h1>
            <p className="text-[10px] text-white/40">2024深圳物联网展</p>
          </div>
          <button
            onClick={handleRefresh}
            className="w-9 h-9 flex items-center justify-center rounded-xl active:bg-white/10"
          >
            <RefreshCw size={18} className={refreshing ? 'animate-spin text-champagne-400' : 'text-white/60'} />
          </button>
        </div>

        <div className="px-4 pb-3">
          <div className="flex gap-2 bg-white/5 rounded-xl p-1">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex-1 py-2 px-2 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1 ${
                    isActive
                      ? 'bg-gradient-to-r from-champagne-500 to-yellow-500 text-navy-900 shadow-lg'
                      : 'text-white/50 active:bg-white/10'
                  }`}
                >
                  <Icon size={12} />
                  {tab.label}
                </button>
              );
            })}
          </div>
          <p className="text-[10px] text-white/40 text-center mt-1.5">
            {TABS.find(t => t.key === activeTab)?.desc}
          </p>
        </div>
      </div>

      <div className="px-4 mt-5">
        <div className="relative flex items-end justify-center gap-3 h-40 mb-6">
          {topThree.length >= 2 && (
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="flex flex-col items-center"
            >
              {(() => {
                const entry = topThree[1];
                const badge = getRankBadge(2);
                const RankIcon = badge?.icon || Medal;
                return (
                  <div className="relative">
                    <div className={`mx-auto mb-2 ${badge?.size || 'w-12 h-12'} rounded-full flex items-center justify-center bg-white/10 border-2 border-white/20`}>
                      {entry.userAvatar ? (
                        <img src={entry.userAvatar} alt="" className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <span className="text-sm font-bold">{entry.userName.slice(0, 1)}</span>
                      )}
                    </div>
                    {badge && (
                      <div className={`absolute -top-1 -right-1 ${badge?.size} rounded-full bg-gradient-to-br ${badge?.color} flex items-center justify-center shadow-lg`}>
                        <RankIcon size={badge?.size === 'w-10 h-10' ? 16 : 14} className="text-white" fill="currentColor" />
                      </div>
                    )}
                    <div className="text-[10px] mt-1 text-center text-white/70 w-20 truncate">{entry.userName}</div>
                    <div className={`h-16 w-20 rounded-t-lg ${badge?.bg || 'bg-white/10'} ${badge?.border || 'border-white/10'} border flex flex-col items-center justify-center`}>
                      <div className="flex items-center gap-0.5 text-champagne-300">
                        <MetricIcon size={10} />
                        <span className="text-sm font-bold tabular-nums">{sortMetric(entry).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          )}

          {topThree.length >= 1 && (
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0 }}
              className="flex flex-col items-center z-10"
            >
              {(() => {
                const entry = topThree[0];
                const badge = getRankBadge(1);
                const RankIcon = badge?.icon || Crown;
                return (
                  <div className="relative">
                    <motion.div
                      className="absolute -top-4 left-1/2 -translate-x-1/2 animate-bounce"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.3, type: 'spring' }}
                    >
                      <div className="flex gap-0.5">
                        {[0, 1, 2].map(i => (
                          <Sparkles key={i} size={10} className="text-yellow-400 animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
                        ))}
                      </div>
                    </motion.div>
                    <div className={`mx-auto mb-2 ${badge?.size || 'w-14 h-14'} rounded-full flex items-center justify-center bg-white/10 border-2 border-yellow-400/50 shadow-xl`}>
                      {entry.userAvatar ? (
                        <img src={entry.userAvatar} alt="" className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <span className="text-lg font-bold">{entry.userName.slice(0, 1)}</span>
                      )}
                    </div>
                    {badge && (
                      <div className={`absolute -top-1 -right-1 w-8 h-8 rounded-full bg-gradient-to-br ${badge?.color} flex items-center justify-center shadow-lg`}>
                        <RankIcon size={14} className="text-white" fill="currentColor" />
                      </div>
                    )}
                    <div className="text-xs mt-1 text-center text-white font-medium text-champagne-300 w-24 truncate">{entry.userName}</div>
                    <div className="text-[10px] text-white/50 text-center truncate w-24">{entry.userTitle}</div>
                    <div className={`h-24 w-24 rounded-t-lg bg-gradient-to-t from-yellow-500/30 to-yellow-500/10 border-2 border-yellow-400/40 flex flex-col items-center justify-center shadow-lg shadow-yellow-500/20`}>
                      <div className="flex items-center gap-0.5 text-yellow-300">
                        <MetricIcon size={12} />
                        <span className="text-lg font-bold tabular-nums">{sortMetric(entry).toLocaleString()}</span>
                      </div>
                      <div className="text-[9px] text-white/40 mt-0.5">冠军</div>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          )}

          {topThree.length >= 3 && (
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col items-center"
            >
              {(() => {
                const entry = topThree[2];
                const badge = getRankBadge(3);
                const RankIcon = badge?.icon || Medal;
                return (
                  <div className="relative">
                    <div className={`mx-auto mb-2 ${badge?.size || 'w-12 h-12'} rounded-full flex items-center justify-center bg-white/10 border-2 border-white/20`}>
                      {entry.userAvatar ? (
                        <img src={entry.userAvatar} alt="" className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <span className="text-sm font-bold">{entry.userName.slice(0, 1)}</span>
                      )}
                    </div>
                    {badge && (
                      <div className={`absolute -top-1 -right-1 ${badge?.size} rounded-full bg-gradient-to-br ${badge?.color} flex items-center justify-center shadow-lg`}>
                        <RankIcon size={badge?.size === 'w-10 h-10' ? 16 : 14} className="text-white" fill="currentColor" />
                      </div>
                    )}
                    <div className="text-[10px] mt-1 text-center text-white/70 w-20 truncate">{entry.userName}</div>
                    <div className={`h-12 w-20 rounded-t-lg ${badge?.bg || 'bg-white/10'} ${badge?.border || 'border-white/10'} border flex flex-col items-center justify-center`}>
                      <div className="flex items-center gap-0.5 text-champagne-300">
                        <MetricIcon size={10} />
                        <span className="text-sm font-bold tabular-nums">{sortMetric(entry).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          )}
        </div>

        <div className="space-y-2">
          {restList.map((entry, idx) => {
            const rank = idx + 4;
            const isMe = entry.userId === user?.id;
            const diff = entry.prevRank ? rank - entry.prevRank : 0;
            return (
              <motion.button
                key={entry.userId}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: Math.min(idx * 0.03, 0.3) }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedUser(entry)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${
                  isMe
                    ? 'bg-champagne-500/10 border-champagne-500/40'
                    : 'bg-white/5 border-white/5 active:bg-white/10'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                  rank <= 10 ? 'bg-champagne-500/20 text-champagne-300' : 'bg-white/5 text-white/40'
                }`}>
                  {rank}
                </div>

                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0 overflow-hidden">
                  {entry.userAvatar ? (
                    <img src={entry.userAvatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-sm font-bold">{entry.userName.slice(0, 1)}</span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-medium truncate">{entry.userName}</p>
                    {isMe && (
                      <span className="px-1.5 py-0.5 rounded bg-champagne-500/30 text-champagne-300 text-[9px] font-medium">我</span>
                    )}
                  </div>
                  <p className="text-[10px] text-white/40 truncate">{entry.userTitle}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {entry.prevRank !== undefined && entry.prevRank !== rank && (
                    <div className="flex items-center">
                      {diff < 0 ? (
                        <TrendingUp size={12} className="text-green-400" />
                      ) : diff > 0 ? (
                        <TrendingDown size={12} className="text-red-400" />
                      ) : (
                        <Minus size={12} className="text-white/30" />
                      )}
                    </div>
                  )}
                  <div className="flex items-center gap-0.5 text-champagne-300">
                    <MetricIcon size={11} />
                    <span className="text-sm font-bold tabular-nums">{sortMetric(entry).toLocaleString()}</span>
                  </div>
                </div>

                <ChevronRight size={14} className="text-white/20 shrink-0" />
              </motion.button>
            );
          })}
        </div>
      </div>

      {myRank && myRank.rank > 3 && (
        <div className="fixed bottom-0 left-0 right-0 bottom-safe z-30 bg-gradient-to-t from-navy-900 via-navy-900 to-transparent pt-8 pb-4 px-4">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-navy-800/90 border border-champagne-500/30 shadow-2xl backdrop-blur">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 bg-champagne-500/20 text-champagne-300`}>
              {myRank.rank}
            </div>
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0 overflow-hidden border-2 border-champagne-500/30">
              <span className="text-sm font-bold">{user?.name.slice(0, 1)}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-medium truncate">{user?.name}</p>
                <span className="px-1.5 py-0.5 rounded bg-champagne-500/30 text-champagne-300 text-[9px] font-medium">我的排名</span>
              </div>
              <p className="text-[10px] text-white/40 truncate">{user?.title}</p>
            </div>
            <div className="flex items-center gap-0.5 text-champagne-300 shrink-0">
              <MetricIcon size={11} />
              <span className="text-sm font-bold tabular-nums">
                {activeTab === 'total' ? (gameStats?.totalValue || 0).toLocaleString()
                  : activeTab === 'territory' ? gameStats?.territoryCount || 0
                  : gameStats?.exchangeCount || 0}
              </span>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {selectedUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-6"
            onClick={() => setSelectedUser(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-gradient-to-br from-navy-800 to-navy-900 rounded-2xl w-full max-w-xs border border-white/10 overflow-hidden"
            >
              <div className="relative h-24 bg-gradient-to-br from-champagne-500/30 to-navy-700 flex items-center justify-center">
                <div className="absolute top-3 left-3">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                    <Crown size={14} className="text-yellow-400" />
                  </div>
                </div>
                <div className="absolute top-3 right-3 text-right">
                  <div className="text-[10px] text-white/60">当前排名</div>
                  <div className="text-xl font-bold gold-text">#{selectedUser.rank}</div>
                </div>
                <div className="w-20 h-20 rounded-full bg-white/10 border-4 border-white/20 flex items-center justify-center -bottom-10 absolute z-10 shadow-xl">
                  <span className="text-2xl font-bold">{selectedUser.userName.slice(0, 1)}</span>
                </div>
              </div>
              <div className="pt-14 pb-5 px-5 space-y-4">
                <div className="text-center">
                  <h3 className="text-lg font-bold">{selectedUser.userName}</h3>
                  <p className="text-xs text-white/50 mt-0.5">{selectedUser.userTitle}</p>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-white/5 rounded-xl p-3 text-center">
                    <div className="flex items-center justify-center gap-0.5 text-champagne-300">
                      <Sparkles size={12} />
                      <span className="font-bold tabular-nums">{selectedUser.totalValue.toLocaleString()}</span>
                    </div>
                    <p className="text-[10px] text-white/40 mt-0.5">人脉值</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 text-center">
                    <div className="flex items-center justify-center gap-0.5 text-blue-300">
                      <Map size={12} />
                      <span className="font-bold">{selectedUser.territoryCount}</span>
                    </div>
                    <p className="text-[10px] text-white/40 mt-0.5">据点</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3 text-center">
                    <div className="flex items-center justify-center gap-0.5 text-green-300">
                      <Users size={12} />
                      <span className="font-bold">{selectedUser.exchangeCount}</span>
                    </div>
                    <p className="text-[10px] text-white/40 mt-0.5">交换数</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedUser(null)}
                    className="flex-1 py-2.5 rounded-xl bg-white/10 text-sm font-medium text-white/70"
                  >
                    关闭
                  </button>
                  <button className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-champagne-500 to-yellow-500 text-sm font-medium text-navy-900">
                    申请交换
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="text-center pt-4 pb-28 text-[10px] text-white/30">
        榜单每5分钟刷新一次 · 当前：{sortMetricLabel()}排名
      </div>
    </div>
  );
}
