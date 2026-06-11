import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, CheckCircle, AlertCircle, Bell, ChevronRight, Filter } from 'lucide-react';
import { useAppStore } from '@/store';

const TABS = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待跟进' },
  { key: 'completed', label: '已完成' },
  { key: 'overdue', label: '已逾期' },
];

const IMPORTANCE_COLORS: Record<number, string> = {
  0: 'bg-gray-300',
  1: 'bg-blue-400',
  2: 'bg-champagne-500',
  3: 'bg-navy-500',
};

function getInitials(name: string): string {
  return name.slice(0, 1);
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

type FollowUpStatus = 'overdue' | 'pending' | 'completed';

function getStatus(fu: { isCompleted: boolean; remindAt: number | null }): FollowUpStatus {
  if (fu.isCompleted) return 'completed';
  if (fu.remindAt !== null && fu.remindAt < Date.now()) return 'overdue';
  return 'pending';
}

const STATUS_CONFIG: Record<FollowUpStatus, { label: string; bg: string; text: string; icon: typeof AlertCircle }> = {
  overdue: { label: '已逾期', bg: 'bg-red-100', text: 'text-red-600', icon: AlertCircle },
  pending: { label: '待跟进', bg: 'bg-champagne-100', text: 'text-champagne-700', icon: Clock },
  completed: { label: '已完成', bg: 'bg-green-100', text: 'text-green-600', icon: CheckCircle },
};

export default function FollowUp() {
  const navigate = useNavigate();
  const followUps = useAppStore(s => s.followUps);
  const cards = useAppStore(s => s.cards);
  const completeFollowUp = useAppStore(s => s.completeFollowUp);

  const [activeTab, setActiveTab] = useState('all');

  const mergedList = useMemo(() => {
    const cardMap = new Map(cards.map(c => [c.id, c]));
    return followUps
      .map(fu => {
        const card = cardMap.get(fu.cardId);
        const status = getStatus(fu);
        return { ...fu, card, status };
      })
      .sort((a, b) => {
        if (a.status === 'completed' && b.status !== 'completed') return 1;
        if (a.status !== 'completed' && b.status === 'completed') return -1;
        const aTime = a.remindAt ?? a.createdAt;
        const bTime = b.remindAt ?? b.createdAt;
        return aTime - bTime;
      });
  }, [followUps, cards]);

  const filteredList = useMemo(() => {
    if (activeTab === 'all') return mergedList;
    if (activeTab === 'pending') return mergedList.filter(f => f.status === 'pending');
    if (activeTab === 'completed') return mergedList.filter(f => f.status === 'completed');
    if (activeTab === 'overdue') return mergedList.filter(f => f.status === 'overdue');
    return mergedList;
  }, [mergedList, activeTab]);

  const pendingCount = useMemo(
    () => mergedList.filter(f => f.status !== 'completed').length,
    [mergedList],
  );

  return (
    <div className="min-h-screen bg-[#F5F6FA] pb-24">
      <div className="sticky top-0 z-40 bg-white">
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-navy-500">跟进提醒</h1>
            {pendingCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-[11px] font-semibold">
                {pendingCount}
              </span>
            )}
          </div>
          <button className="p-2 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-colors">
            <Filter size={20} className="text-navy-500" />
          </button>
        </div>

        <div className="relative">
          <div className="flex overflow-x-auto no-scrollbar border-b border-gray-100">
            {TABS.map(tab => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative px-4 py-2.5 text-sm whitespace-nowrap transition-colors shrink-0 ${
                    isActive ? 'text-champagne-600 font-semibold' : 'text-gray-400'
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <motion.div
                      layoutId="followUpTabIndicator"
                      className="absolute bottom-0 h-0.5 bg-champagne-500 rounded-full"
                      style={{ left: 0, right: 0, margin: '0 auto', width: 24 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="px-4 space-y-3 mt-3">
        {filteredList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Bell size={48} className="text-gray-300 mb-3" />
            <p className="text-gray-400 text-sm">暂无跟进提醒</p>
            <p className="text-gray-300 text-xs mt-1">添加跟进后将显示在这里</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredList.map(fu => {
              const config = STATUS_CONFIG[fu.status];
              const StatusIcon = config.icon;
              return (
                <motion.div
                  key={fu.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -60 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white rounded-xl p-4 shadow-card flex items-center gap-3 cursor-pointer active:bg-gray-50 transition-colors"
                  onClick={() => navigate(`/card/${fu.cardId}`)}
                >
                  {fu.card && (
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 ${IMPORTANCE_COLORS[fu.card.importance]}`}
                    >
                      {fu.card.avatar ? (
                        <img src={fu.card.avatar} alt="" className="w-11 h-11 rounded-full object-cover" />
                      ) : (
                        getInitials(fu.card.name)
                      )}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-navy-500 text-[15px] truncate">
                        {fu.card?.name}
                        {fu.card?.company && (
                          <span className="text-gray-400 font-normal text-xs ml-1.5">
                            {fu.card.company}
                          </span>
                        )}
                      </span>
                    </div>
                    <p className="text-sm text-navy-400 mt-0.5 line-clamp-2">{fu.content}</p>
                    <div className="flex items-center justify-between mt-1.5">
                      <div className="flex items-center gap-1 text-gray-400 text-xs">
                        <Clock size={12} />
                        {fu.remindAt ? formatDate(fu.remindAt) : '未设置提醒'}
                      </div>
                      <span
                        className={`inline-flex items-center gap-0.5 text-[11px] px-1.5 py-0.5 rounded-full font-medium ${config.bg} ${config.text}`}
                      >
                        <StatusIcon size={10} />
                        {config.label}
                      </span>
                    </div>
                  </div>

                  {!fu.isCompleted && (
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        completeFollowUp(fu.id);
                      }}
                      className="shrink-0 w-7 h-7 rounded-full border-2 border-gray-300 flex items-center justify-center active:border-green-400 transition-colors"
                    >
                      <CheckCircle size={14} className="text-gray-300" />
                    </button>
                  )}

                  {fu.isCompleted && (
                    <button
                      onClick={e => {
                        e.stopPropagation();
                      }}
                      className="shrink-0 w-7 h-7 rounded-full bg-green-100 flex items-center justify-center"
                    >
                      <CheckCircle size={14} className="text-green-500" />
                    </button>
                  )}

                  <ChevronRight size={16} className="text-gray-300 shrink-0" />
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
