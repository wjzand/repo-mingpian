import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Trophy,
  Package,
  Gift,
  Flag,
  ChevronRight,
  Sparkles,
  Users,
  Zap,
  Share2,
  X,
  Crown,
  Star,
} from 'lucide-react';
import { useAppStore } from '@/store';
import { INDUSTRY_ZONES, GAME_ITEMS, getZoneByKeyword, calculateValueForLevel, getLevelByCardCount } from '@/types';
import type { IndustryZone, InventoryItem, GameItem } from '@/types';

function getGameItemById(id: string): GameItem | undefined {
  return GAME_ITEMS.find(i => i.id === id);
}

export default function TerritoryMap() {
  const navigate = useNavigate();

  const gameStats = useAppStore(s => s.gameStats);
  const territories = useAppStore(s => s.territories);
  const inventoryItems = useAppStore(s => s.inventoryItems);
  const cards = useAppStore(s => s.cards);
  const canOpenBox = useAppStore(s => s.canOpenBox);
  const leaderboard = useAppStore(s => s.leaderboard);
  const refreshLeaderboard = useAppStore(s => s.refreshLeaderboard);
  const user = useAppStore(s => s.user);

  const [selectedZone, setSelectedZone] = useState<IndustryZone | null>(null);
  const [showInventory, setShowInventory] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    refreshLeaderboard();
  }, [refreshLeaderboard]);

  const myRank = leaderboard.total.find(r => r.userId === user?.id);
  const prevRank = myRank ? leaderboard.total.find(r => r.rank === myRank.rank - 1) : null;
  const boxCount = gameStats?.boxOpened || 0;
  const totalValue = gameStats?.totalValue || 0;
  const nextBoxAt = (boxCount + 1) * 100;
  const boxProgress = Math.min(((totalValue - boxCount * 100) / 100) * 100, 100);
  const toNextBox = Math.max(0, nextBoxAt - totalValue);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const getSizeForLevel = (level: number): string => {
    const sizes = ['text-2xl', 'text-2xl', 'text-3xl', 'text-4xl', 'text-5xl'];
    return sizes[Math.min(level - 1, 4)];
  };

  const getTerritoryForZone = (zoneId: string) => {
    return territories.find(t => t.zoneId === zoneId);
  };

  const getLevelUpNeed = (count: number, level: number): number => {
    const thresholds = [0, 3, 8, 15, 25];
    const next = thresholds[level] || 25;
    return Math.max(0, next - count);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-navy-900 text-white overflow-hidden relative">
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
        backgroundImage: 'radial-gradient(circle at 20% 20%, #C9A96E 0%, transparent 40%), radial-gradient(circle at 80% 80%, #3B82F6 0%, transparent 40%)'
      }} />

      <div className="relative z-10 pb-32">
        <div className="sticky top-0 bg-navy-900/95 backdrop-blur-md border-b border-white/10 z-20">
          <div className="flex items-center justify-between px-4 h-14">
            <button
              onClick={() => navigate(-1)}
              className="w-9 h-9 flex items-center justify-center rounded-xl active:bg-white/10"
            >
              <ArrowLeft size={20} className="text-white" />
            </button>
            <div className="text-center">
              <h1 className="text-base font-bold gold-text">人脉版图</h1>
              <p className="text-[10px] text-white/40">2024深圳物联网展</p>
            </div>
            <button
              onClick={() => navigate('/leaderboard')}
              className="w-9 h-9 flex items-center justify-center rounded-xl active:bg-white/10 relative"
            >
              <Trophy size={20} className="text-champagne-400" />
              {myRank && myRank.rank <= 10 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-[9px] flex items-center justify-center font-bold" />
              )}
            </button>
          </div>

          <div className="px-4 pb-3">
            <div className="flex items-center justify-between items-end">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles size={14} className="text-champagne-400" />
                  <span className="text-xs text-white/50">人脉值</span>
                </div>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-2xl font-bold text-champagne-300 tabular-nums">
                    {totalValue.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-white/40">分</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-white/50 flex items-center justify-end gap-1">
                  <Crown size={12} className="text-yellow-400" />
                  {myRank ? `第${myRank.rank}名` : '--'}
                </div>
                {prevRank && myRank ? (
                  <div className="text-[10px] mt-0.5 text-champagne-400">
                    距上一名还差 {(prevRank.totalValue - myRank.totalValue).toLocaleString()} 分
                  </div>
                ) : (
                  <div className="text-[10px] text-white/40 mt-0.5">冲击榜单前列</div>
                )}
              </div>
            </div>

            <div className="mt-3">
              <div className="flex items-center justify-between text-[10px] text-white/40 mb-1">
                <span>下一个盲盒</span>
                <span>{toNextBox} / 100</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${boxProgress}%` }}
                  transition={{ duration: 0.5 }}
                  className="h-full bg-gradient-to-r from-champagne-500 to-yellow-400 rounded-full"
                />
              </div>
            </div>

            <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
              <div>
                <p className="text-[10px] text-white/40">据点</p>
                <p className="text-sm font-bold">
                  {gameStats?.territoryCount || 0}
                  <span className="text-[10px] text-white/40 ml-0.5">/ {INDUSTRY_ZONES.length}</span>
                </p>
              </div>
              <div>
                <p className="text-[10px] text-white/40">交换总数</p>
                <p className="text-sm font-bold">
                  {gameStats?.exchangeCount || 0}
                  <span className="text-[10px] text-white/40 ml-0.5">张</span>
                </p>
              </div>
              <div>
                <p className="text-[10px] text-white/40">今日连击</p>
                <p className="text-sm font-bold text-orange-400">x{gameStats?.comboToday || 0}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative h-[420px] mx-4 mt-4 rounded-2xl overflow-hidden border border-white/10 bg-gradient-to-br from-slate-900/50 to-navy-900/50">
          <svg className="absolute inset-0 w-full h-full opacity-40 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(201, 169, 110, 0.08)" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>

          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            {INDUSTRY_ZONES.map((zone, i) => {
              const nextZone = INDUSTRY_ZONES[(i + 1) % INDUSTRY_ZONES.length];
              const terr = territories.find(t => t.zoneId === zone.id);
              const nextTerr = territories.find(t => t.zoneId === nextZone.id);
              if (terr && nextTerr) {
                return (
                  <line
                    key={`line-${zone.id}`}
                    x1={zone.position.x}
                    y1={zone.position.y}
                    x2={nextZone.position.x}
                    y2={nextZone.position.y}
                    stroke={zone.color}
                    strokeWidth="0.2"
                    strokeOpacity="0.3"
                    strokeDasharray="1,1"
                  />
                );
              }
              return null;
            })}
          </svg>

          {INDUSTRY_ZONES.map((zone) => {
            const territory = getTerritoryForZone(zone.id);
            return (
              <motion.button
                key={zone.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: zone.position.x / 300 + zone.position.y / 300 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setSelectedZone(zone)}
                className="absolute transform -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${zone.position.x}%`, top: `${zone.position.y}%` }}
              >
                <div className="relative flex flex-col items-center">
                  <div
                    className="relative rounded-2xl p-2 transition-all"
                    style={{
                      background: territory ? `linear-gradient(135deg, ${zone.color}30, transparent)` : 'rgba(255,255,255,0.05)',
                      border: territory ? `2px solid ${zone.color}` : '1px solid rgba(255,255,255,0.1)',
                      boxShadow: territory ? `0 0 24px ${zone.color}40` : undefined
                    }}
                  >
                    <div className="relative">
                      <span className={getSizeForLevel(territory?.level || 1)}>
                        {territory ? zone.icon : '🔒'}
                      </span>
                      {territory && territory.level >= 3 && (
                        <motion.div
                          className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center animate-pulse-gold"
                        >
                          <Star size={10} className="text-white" fill="currentColor" />
                        </motion.div>
                      )}
                    </div>
                  </div>
                  <p className={`mt-1 text-[9px] font-medium whitespace-nowrap ${territory ? '' : 'opacity-40'}`}>
                    {zone.name}
                  </p>
                  {territory && (
                    <div className="flex items-center gap-0.5 mt-0.5 text-[9px] text-champagne-300">
                      <Flag size={8} fill="currentColor" />
                      Lv.{territory.level}
                    </div>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>

        <div className="px-4 mt-4 space-y-3">
          <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold flex items-center gap-1.5">
                <Flag size={14} className="text-champagne-400" />
                拓荒进度
              </h3>
              <button
                onClick={() => navigate('/leaderboard')}
                className="text-xs text-champagne-400 flex items-center gap-0.5"
              >
                排行榜
                <ChevronRight size={12} />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {INDUSTRY_ZONES.slice(0, 4).map(zone => {
                const t = territories.find(x => x.zoneId === zone.id);
                return (
                  <div key={zone.id} className="p-2 rounded-xl bg-white/5 text-center">
                    <div className="text-xl mb-0.5">{zone.icon}</div>
                    <p className="text-[9px] text-white/50 truncate">{zone.name}</p>
                    <p className={`text-[10px] mt-0.5 font-medium ${t ? 'text-champagne-300' : 'text-white/20'}`}>
                      {t ? `Lv.${t.level}` : '未拓荒'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => setShowInventory(true)}
            className="w-full bg-white/5 rounded-2xl p-4 border border-white/10 active:bg-white/10 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/30 to-purple-600/30 flex items-center justify-center">
                <Package size={18} className="text-purple-300" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-medium">我的背包</p>
                <p className="text-[11px] text-white/40">
                  {inventoryItems.filter(i => i.quantity > 0).length} 种道具
                </p>
              </div>
              <ChevronRight size={16} className="text-white/30" />
            </div>
          </button>

          <button
            onClick={() => setShowShareModal(true)}
            className="w-full bg-white/5 rounded-2xl p-4 border border-white/10 active:bg-white/10 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500/30 to-emerald-600/30 flex items-center justify-center">
                <Share2 size={18} className="text-green-300" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-medium">分享求助力</p>
                <p className="text-[11px] text-white/40">
                  邀请好友助力，最高+50人脉值
                </p>
              </div>
              <div className="flex items-center gap-1 text-xs text-champagne-400">
                <Zap size={12} fill="currentColor" />
                <span>+5/人</span>
              </div>
            </div>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {canOpenBox && (
          <motion.button
            initial={{ scale: 0, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0, y: 20 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/blindbox')}
            className="fixed bottom-24 right-4 z-40"
          >
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-champagne-400 via-yellow-500 to-champagne-600 flex items-center justify-center shadow-lg">
                <Gift size={28} className="text-white" />
              </div>
              <motion.div
                className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse"
              />
              <div className="absolute inset-0 animate-pulse-gold rounded-full pointer-events-none" />
            </div>
            <p className="text-center text-[10px] text-champagne-300 mt-1 font-medium">盲盒</p>
          </motion.button>
        )}
      </AnimatePresence>

      <div className="fixed bottom-0 left-0 right-0 bottom-safe z-40 px-4 py-4 bg-gradient-to-t from-navy-900 via-navy-900/95 to-transparent pt-12">
        <button
          onClick={() => navigate('/blindbox')}
          className={canOpenBox
            ? "w-full py-3.5 rounded-2xl bg-gradient-to-r from-champagne-500 to-yellow-500 text-white font-semibold text-sm shadow-lg active:opacity-90"
            : "w-full py-3.5 rounded-2xl bg-white/10 text-white/40 font-medium text-sm border border-white/20"
          }
        >
          <div className="flex items-center justify-center gap-2">
            <Gift size={18} className={canOpenBox ? 'animate-bounce' : 'opacity-50'} />
            <span>{canOpenBox ? '开启拓荒盲盒' : '继续收集解锁盲盒'}</span>
            {!canOpenBox && (
              <span className="text-xs opacity-60">({toNextBox}分解锁)</span>
            )}
          </div>
        </button>
      </div>

      <AnimatePresence>
        {selectedZone && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 flex items-end"
            onClick={() => setSelectedZone(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              className="w-full bg-gradient-to-br from-navy-800 to-navy-900 rounded-t-3xl border-t border-white/10 pb-8"
            >
              <div className="px-5 pt-5 pb-4 border-b border-white/5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl border"
                      style={{
                        background: `linear-gradient(135deg, ${selectedZone.color}30, transparent)`,
                        borderColor: selectedZone.color
                      }}
                    >
                      {selectedZone.icon}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold">{selectedZone.name}</h3>
                      <p className="text-xs text-white/50">{selectedZone.description}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedZone(null)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/10"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {(() => {
                const terr = territories.find(t => t.zoneId === selectedZone.id);
                if (!terr) {
                  return (
                    <div className="p-5 py-10 text-center">
                      <div className="text-5xl mb-3 opacity-30">🔒</div>
                      <p className="text-sm font-medium mb-1">尚未拓荒</p>
                      <p className="text-xs text-white/40 mb-4">
                        交换该区域的行业人士即可点亮据点
                      </p>
                      <button
                        onClick={() => setSelectedZone(null)}
                        className="px-6 py-2.5 rounded-xl bg-champagne-500 text-white text-sm font-medium"
                      >
                        去交换名片
                      </button>
                    </div>
                  );
                }

                const zoneCards = cards.filter(c => {
                  const z = getZoneByKeyword(c.company, c.title);
                  return z.id === selectedZone.id;
                });

                return (
                  <div className="p-5 space-y-3">
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      <div className="bg-white/5 rounded-xl p-3 text-center">
                        <p className="text-2xl font-bold text-champagne-300">
                          {terr.level}<span className="text-[10px] text-white/40 ml-0.5">/5</span>
                        </p>
                        <p className="text-[10px] text-white/40 mt-0.5">据点等级</p>
                      </div>
                      <div className="bg-white/5 rounded-xl p-3 text-center">
                        <p className="text-2xl font-bold">{terr.cardCount}</p>
                        <p className="text-[10px] text-white/40 mt-0.5">名片数</p>
                      </div>
                      <div className="bg-white/5 rounded-xl p-3 text-center">
                        <p className="text-2xl font-bold text-champagne-300">
                          +{terr.cardCount * 10 + 50 + calculateValueForLevel(terr.level)}
                        </p>
                        <p className="text-[10px] text-white/40 mt-0.5">累计值</p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedZone(null);
                        navigate('/collection');
                      }}
                      className="w-full py-3 rounded-xl bg-white/5 text-sm font-medium border border-white/10 flex items-center justify-center gap-2"
                    >
                      <Users size={16} className="text-champagne-400" />
                      查看该区域名片 ({zoneCards.length})
                      <ChevronRight size={14} className="opacity-50" />
                    </button>

                    <div className="pt-2">
                      <p className="text-[11px] text-white/40 mb-2">升级进度</p>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(terr.cardCount / 25) * 100}%`,
                            background: `linear-gradient(90deg, ${selectedZone.color}, #fff)`
                          }}
                        />
                      </div>
                      <div className="flex justify-between mt-1 text-[10px] text-white/30">
                        <span>Lv.{terr.level}</span>
                        <span>
                          {terr.level >= 5 ? '已满级' : `距下一级还需 ${getLevelUpNeed(terr.cardCount, terr.level)} 张`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showInventory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 flex items-end"
            onClick={() => setShowInventory(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              className="w-full bg-gradient-to-br from-navy-800 to-navy-900 rounded-t-3xl border-t border-white/10 max-h-[70vh] flex flex-col bottom-safe"
            >
              <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
                <h3 className="text-base font-semibold flex items-center gap-2">
                  <Package size={18} className="text-champagne-400" />
                  我的道具背包
                </h3>
                <button
                  onClick={() => setShowInventory(false)}
                  className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5 grid grid-cols-2 gap-3 pb-8">
                {(() => {
                  const availableItems = inventoryItems.filter(i => i.quantity > 0);
                  if (availableItems.length === 0) {
                    return (
                      <div className="col-span-2 py-16 text-center">
                        <Package size={40} className="mx-auto mb-3 opacity-30" />
                        <p className="text-sm opacity-50 mb-1">暂无道具</p>
                        <p className="text-xs opacity-30">开启盲盒获得更多道具</p>
                      </div>
                    );
                  }
                  return availableItems.map((inv: InventoryItem) => {
                    const item = getGameItemById(inv.itemId);
                    if (!item) return null;
                    return (
                      <div key={inv.id} className="p-3 rounded-xl bg-white/5 border border-white/10">
                        <div className="flex items-start gap-2">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl shrink-0"
                            style={{ background: `${item.color}20` }}
                          >
                            {item.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{item.name}</p>
                            <p className="text-[10px] opacity-40 mt-0.5 line-clamp-2">{item.description}</p>
                          </div>
                          <span className="text-xs bg-champagne-500/20 text-champagne-400 px-1.5 py-0.5 rounded shrink-0">x{inv.quantity}</span>
                        </div>
                        <button
                          onClick={async () => {
                            await useAppStore.getState().useInventoryItem(inv.itemId);
                            showToast(`已使用：${item.name}`);
                          }}
                          className="mt-2 w-full py-1.5 rounded-lg bg-champagne-500/20 text-champagne-400 text-[11px] font-medium"
                        >
                          使用
                        </button>
                      </div>
                    );
                  });
                })()}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showShareModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-8"
            onClick={() => setShowShareModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-gradient-to-br from-navy-800 to-navy-900 rounded-2xl p-6 w-full max-w-xs border border-white/10"
            >
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-400/30 to-emerald-500/30 flex items-center justify-center mx-auto mb-4">
                  <Share2 size={28} className="text-green-300" />
                </div>
                <h3 className="text-lg font-bold mb-2">分享助力</h3>
                <p className="text-sm opacity-60 mb-5">
                  分享到朋友圈/微信群，好友助力后双方各得人脉值
                </p>
                <div className="space-y-2">
                  <button
                    onClick={() => {
                      useAppStore.getState().addGameValue(20);
                      setShowShareModal(false);
                      showToast('模拟分享成功 +20人脉值');
                    }}
                    className="w-full py-3 rounded-xl bg-green-500 text-white font-medium text-sm"
                  >
                    立即分享（模拟）
                  </button>
                  <button
                    onClick={() => setShowShareModal(false)}
                    className="w-full py-3 rounded-xl bg-white/10 text-white/60 text-sm"
                  >
                    取消
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-black/80 text-white text-xs"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
