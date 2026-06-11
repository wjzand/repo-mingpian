import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Gift,
  Sparkles,
  X,
  Clock,
  Shield,
  Medal,
  Coffee,
  Zap,
  Radio,
  Package,
  ChevronRight,
} from 'lucide-react';
import { useAppStore } from '@/store';
import { GAME_ITEMS } from '@/types';
import type { GameItem, BlindBoxRecord } from '@/types';

type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

const RARITY_CONFIG: Record<Rarity, { label: string; color: string; bg: string; border: string; glow: string; stars: number }> = {
  common: { label: '普通', color: 'text-slate-300', bg: 'from-slate-600/30 to-slate-700/30', border: 'border-slate-500/40', glow: 'shadow-slate-500/20', stars: 1 },
  rare: { label: '稀有', color: 'text-blue-300', bg: 'from-blue-600/30 to-indigo-700/30', border: 'border-blue-500/40', glow: 'shadow-blue-500/30', stars: 2 },
  epic: { label: '史诗', color: 'text-purple-300', bg: 'from-purple-600/30 to-fuchsia-700/30', border: 'border-purple-500/40', glow: 'shadow-purple-500/40', stars: 3 },
  legendary: { label: '传说', color: 'text-yellow-300', bg: 'from-yellow-500/30 to-amber-600/30', border: 'border-yellow-500/50', glow: 'shadow-yellow-500/50', stars: 4 },
};

function getIconForType(type: GameItem['type']) {
  switch (type) {
    case 'double_value': return Zap;
    case 'radar_boost': return Radio;
    case 'shield': return Shield;
    case 'nameplate': return Medal;
    case 'gift': return Coffee;
    default: return Gift;
  }
}

export default function BlindBoxPage() {
  const navigate = useNavigate();
  const openBlindBox = useAppStore(s => s.openBlindBox);
  const canOpenBox = useAppStore(s => s.canOpenBox);
  const gameStats = useAppStore(s => s.gameStats);
  const blindBoxRecords = useAppStore(s => s.blindBoxRecords);
  const user = useAppStore(s => s.user);

  const [phase, setPhase] = useState<'idle' | 'shaking' | 'opening' | 'revealed'>('idle');
  const [prize, setPrize] = useState<GameItem | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const totalValue = gameStats?.totalValue || 0;
  const boxOpened = gameStats?.boxOpened || 0;
  const progressToNext = Math.min(((totalValue - boxOpened * 100) / 100) * 100, 100);
  const toNextBox = Math.max(0, (boxOpened + 1) * 100 - totalValue);

  const handleOpen = async () => {
    if (!canOpenBox || phase !== 'idle') return;
    setPhase('shaking');

    setTimeout(() => {
      setPhase('opening');
    }, 1200);

    setTimeout(async () => {
      const result = await openBlindBox();
      setPrize(result);
      setPhase('revealed');
    }, 1800);
  };

  const reset = () => {
    setPrize(null);
    setPhase('idle');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-indigo-950 to-navy-900 text-white overflow-hidden relative">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 left-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-52 h-52 bg-champagne-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-80 h-80 bg-yellow-500/5 rounded-full blur-3xl" />
      </div>

      <div className="sticky top-0 z-20 bg-navy-900/90 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center justify-between px-4 h-14">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 flex items-center justify-center rounded-xl active:bg-white/10"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="text-center">
            <h1 className="text-base font-bold gold-text flex items-center gap-1.5 justify-center">
              <Gift size={16} className="text-champagne-400" />
              拓荒盲盒
            </h1>
            <p className="text-[10px] text-white/40">已开启 {boxOpened} 个</p>
          </div>
          <button
            onClick={() => setShowHistory(true)}
            className="w-9 h-9 flex items-center justify-center rounded-xl active:bg-white/10"
          >
            <Package size={18} className="text-white/60" />
          </button>
        </div>

        <div className="px-4 pb-3">
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <div className="flex items-center justify-between text-[11px] text-white/60 mb-1.5">
              <div className="flex items-center gap-1">
                <Sparkles size={12} className="text-champagne-400" />
                下一个盲盒进度
              </div>
              <span className="tabular-nums">
                {canOpenBox ? '✨ 可开启' : `${toNextBox} / 100`}
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressToNext}%` }}
                transition={{ duration: 0.8 }}
                className={`h-full rounded-full ${canOpenBox ? 'bg-gradient-to-r from-champagne-400 via-yellow-400 to-champagne-400 animate-pulse' : 'bg-gradient-to-r from-champagne-600 to-yellow-500'}`}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-[60vh] px-6">
        <AnimatePresence mode="wait">
          {phase !== 'revealed' && (
            <motion.div
              key="box"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="relative flex flex-col items-center"
            >
              {phase === 'shaking' && (
                <>
                  {[0, 1, 2, 3, 4, 5].map(i => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{
                        opacity: [0, 1, 0],
                        scale: [0, 1.2, 0.5],
                        x: Math.cos((i / 6) * Math.PI * 2) * 80,
                        y: Math.sin((i / 6) * Math.PI * 2) * 80,
                      }}
                      transition={{
                        duration: 1.2,
                        repeat: Infinity,
                        delay: i * 0.15,
                      }}
                      className="absolute top-1/2 left-1/2 text-2xl"
                    >
                      ✨
                    </motion.div>
                  ))}
                </>
              )}

              <motion.div
                animate={phase === 'shaking' ? {
                  rotate: [0, -6, 6, -6, 6, -4, 4, 0],
                  y: [0, -5, 0, -5, 0],
                } : {}}
                transition={phase === 'shaking' ? { duration: 1.2, ease: 'easeInOut' } : {}}
                className="relative cursor-pointer"
                onClick={handleOpen}
              >
                <div className={`w-44 h-44 rounded-3xl flex items-center justify-center relative overflow-hidden ${phase === 'opening' ? 'animate-pulse-gold' : ''}`}
                  style={{
                    background: 'linear-gradient(145deg, #C9A96E 0%, #D4AF37 25%, #FFD700 50%, #D4AF37 75%, #C9A96E 100%)',
                    boxShadow: phase === 'shaking'
                      ? '0 0 60px rgba(201, 169, 110, 0.6), 0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                      : '0 20px 40px -10px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
                  }}
                >
                  <div className="absolute inset-3 rounded-2xl border-4 border-navy-900/20 flex items-center justify-center">
                    <Gift size={64} className="text-navy-900 drop-shadow-lg" />
                  </div>

                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1">
                    <div className="w-8 h-10 bg-gradient-to-b from-navy-900/30 to-navy-900/50 rounded-b-xl" />
                  </div>

                  <div className="absolute top-4 left-4 w-4 h-4 rounded-full bg-white/40 blur-sm" />
                  <div className="absolute top-8 right-6 w-2 h-2 rounded-full bg-white/60 blur-sm" />
                </div>

                {phase === 'shaking' && (
                  <motion.div
                    animate={{ scale: [0.8, 1.4, 1] }}
                    transition={{ duration: 0.3, repeat: Infinity }}
                    className="absolute -inset-4 rounded-full border-2 border-champagne-400/30"
                  />
                )}
              </motion.div>

              <motion.div
                animate={phase === 'shaking' ? {
                  y: [0, -2, 0],
                } : {}}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="mt-8 text-center"
              >
                {phase === 'idle' && (
                  <>
                    <h2 className="text-xl font-bold gold-text mb-2">
                      {canOpenBox ? '点击开启盲盒' : '继续收集解锁'}
                    </h2>
                    <p className="text-xs text-white/50 max-w-[240px] mx-auto">
                      {canOpenBox
                        ? '每交换一张名片累积人脉值，满100即可开启'
                        : `还需${toNextBox}分人脉值即可解锁下一个盲盒`}
                    </p>
                    {!canOpenBox && (
                      <button
                        onClick={() => navigate('/')}
                        className="mt-4 px-6 py-2 rounded-xl bg-champagne-500/20 text-champagne-300 text-xs font-medium flex items-center gap-1.5 mx-auto"
                      >
                        去交换名片
                        <ChevronRight size={12} />
                      </button>
                    )}
                  </>
                )}
                {phase === 'shaking' && (
                  <>
                    <h2 className="text-xl font-bold text-champagne-300 animate-pulse mb-2">
                      正在开启...
                    </h2>
                    <p className="text-xs text-white/50">好运即将揭晓 ✨</p>
                  </>
                )}
                {phase === 'opening' && (
                  <h2 className="text-xl font-bold text-yellow-300 animate-pulse">
                    🌟 恭喜获得！
                  </h2>
                )}
              </motion.div>
            </motion.div>
          )}

          {phase === 'revealed' && prize && (
            <motion.div
              key="prize"
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="relative flex flex-col items-center"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                  animate={{
                    opacity: [0, 1, 0],
                    scale: [0, 1.5, 0.5],
                    x: Math.cos((i / 8) * Math.PI * 2) * 120,
                    y: Math.sin((i / 8) * Math.PI * 2) * 120 - 60,
                  }}
                  transition={{ duration: 1.5, delay: i * 0.08, ease: 'easeOut' }}
                  className="absolute top-1/2 left-1/2 text-3xl"
                >
                  {['✨', '🎉', '⭐', '💫', '🌟', '🎊', '💎', '🏆'][i]}
                </motion.div>
              ))}

              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <motion.div
                  animate={{ scale: [0.5, 1.5, 1], opacity: [0.3, 0.6, 0] }}
                  transition={{ duration: 2 }}
                  className="w-72 h-72 rounded-full border border-champagne-400/40"
                />
              </div>

              {(() => {
                const rarity = RARITY_CONFIG[prize.rarity];
                const ItemIcon = getIconForType(prize.type);
                return (
                  <div className="relative z-10 w-64">
                    <div className={`text-center mb-3 ${rarity.color}`}>
                      <div className="flex items-center justify-center gap-0.5 mb-1">
                        {Array.from({ length: rarity.stars }).map((_, i) => (
                          <Sparkles key={i} size={14} fill="currentColor" />
                        ))}
                      </div>
                      <div className="text-xs font-bold tracking-wider">{rarity.label}品质</div>
                    </div>

                    <div className={`relative rounded-3xl p-6 border-2 bg-gradient-to-br ${rarity.bg} ${rarity.border} shadow-2xl ${rarity.glow}`}>
                      <div className="flex justify-center mb-4">
                        <motion.div
                          animate={{ y: [0, -8, 0], rotate: [0, 3, -3, 0] }}
                          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                          className="relative"
                        >
                          <div
                            className="w-24 h-24 rounded-2xl flex items-center justify-center"
                            style={{
                              background: `linear-gradient(135deg, ${prize.color}40, ${prize.color}15)`,
                              boxShadow: `0 0 40px ${prize.color}40`,
                            }}
                          >
                            <ItemIcon size={48} style={{ color: prize.color }} />
                          </div>
                        </motion.div>
                      </div>

                      <div className="text-center space-y-2">
                        <h3 className="text-xl font-bold">{prize.name}</h3>
                        <p className="text-[11px] text-white/60 leading-relaxed">{prize.description}</p>
                        {prize.duration && (
                          <div className="flex items-center justify-center gap-1 text-[10px] text-champagne-400/80 pt-1">
                            <Clock size={10} />
                            <span>有效期 {Math.round(prize.duration / 60000)}分钟</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 space-y-2">
                      <button
                        onClick={reset}
                        className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-champagne-500 to-yellow-500 text-navy-900 font-semibold text-sm shadow-lg active:opacity-90"
                      >
                        {canOpenBox ? '继续开启盲盒' : '返回收集名片'}
                      </button>
                      <button
                        onClick={() => navigate('/territory')}
                        className="w-full py-3 rounded-2xl bg-white/10 text-sm font-medium border border-white/10"
                      >
                        查看我的背包
                      </button>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="relative z-10 px-4 pb-8 pt-8">
        <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
          <h4 className="text-xs font-semibold mb-3 flex items-center gap-1.5 text-white/80">
            <Sparkles size={12} className="text-champagne-400" />
            奖池预览
          </h4>
          <div className="grid grid-cols-4 gap-2">
            {GAME_ITEMS.slice(0, 4).map(item => {
              const Icon = getIconForType(item.type);
              const rarity = RARITY_CONFIG[item.rarity];
              return (
                <div
                  key={item.id}
                  className={`p-2 rounded-xl bg-gradient-to-br ${rarity.bg} border ${rarity.border}`}
                >
                  <div className="aspect-square rounded-lg bg-black/20 flex items-center justify-center mb-1.5">
                    <Icon size={20} style={{ color: item.color }} />
                  </div>
                  <p className="text-[9px] text-center text-white/80 truncate">{item.name}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 flex items-end"
            onClick={() => setShowHistory(false)}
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
                  开启记录
                  <span className="text-xs text-white/40">({blindBoxRecords.length})</span>
                </h3>
                <button
                  onClick={() => setShowHistory(false)}
                  className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-3 pb-8">
                {blindBoxRecords.length === 0 ? (
                  <div className="py-16 text-center">
                    <Gift size={40} className="mx-auto mb-3 opacity-30" />
                    <p className="text-sm opacity-50 mb-1">还没有开启过盲盒</p>
                    <p className="text-xs opacity-30">满100人脉值即可开启</p>
                  </div>
                ) : (
                  blindBoxRecords.map((record: BlindBoxRecord, idx: number) => {
                    const rarity = RARITY_CONFIG[record.item.rarity];
                    const ItemIcon = getIconForType(record.item.type);
                    const date = new Date(record.openedAt);
                    return (
                      <motion.div
                        key={record.id}
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: idx * 0.03 }}
                        className={`flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r ${rarity.bg} border ${rarity.border}`}
                      >
                        <div className="text-xs font-bold text-white/50 w-8">#{blindBoxRecords.length - idx}</div>
                        <div
                          className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                          style={{ background: `${record.item.color}25` }}
                        >
                          <ItemIcon size={20} style={{ color: record.item.color }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm font-medium truncate">{record.item.name}</p>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded ${rarity.bg} ${rarity.color} border ${rarity.border}`}>
                              {rarity.label}
                            </span>
                          </div>
                          <p className="text-[10px] text-white/40 mt-0.5">
                            {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
