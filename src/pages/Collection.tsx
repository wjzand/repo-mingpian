import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Download,
  Inbox,
  ChevronRight,
  ArrowUpDown,
  Calendar,
  Building2,
  Tag,
  Star,
  Check,
  X,
  Trash2,
  FileSpreadsheet,
  Contact2,
  Share2,
  Map,
  Sparkles,
  Gift,
  TrendingUp,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useAppStore } from '@/store';
import type { BusinessCard, Tag as TagType } from '@/types';
import { PRESET_TAGS } from '@/types';

const TABS = [
  { key: 'all', label: '全部', icon: Inbox },
  { key: 'event', label: '按展会', icon: Calendar },
  { key: 'industry', label: '按行业', icon: Building2 },
  { key: 'date', label: '按日期', icon: Tag },
  { key: 'importance', label: '按重要程度', icon: Star },
];

const SORT_OPTIONS = [
  { key: 'recent', label: '最近交换' },
  { key: 'company', label: '按公司' },
  { key: 'name', label: '按姓名' },
];

const IMPORTANCE_COLORS: Record<number, string> = {
  0: 'bg-gray-300',
  1: 'bg-blue-400',
  2: 'bg-champagne-500',
  3: 'bg-navy-500',
};

function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}小时前`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}天前`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}个月前`;
  return `${Math.floor(months / 12)}年前`;
}

function getInitials(name: string): string {
  return name.slice(0, 1);
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
}

export default function Collection() {
  const navigate = useNavigate();
  const cards = useAppStore(s => s.cards);
  const tags = useAppStore(s => s.tags);
  const removeCard = useAppStore(s => s.removeCard);
  const addTag = useAppStore(s => s.addTag);
  const addExportRecord = useAppStore(s => s.addExportRecord);
  const currentEvent = useAppStore(s => s.currentEvent);
  const gameStats = useAppStore(s => s.gameStats);
  const canOpenBox = useAppStore(s => s.canOpenBox);
  const leaderboard = useAppStore(s => s.leaderboard);
  const user = useAppStore(s => s.user);

  const totalValue = gameStats?.totalValue || 0;
  const boxOpened = gameStats?.boxOpened || 0;
  const boxProgress = Math.min(((totalValue - boxOpened * 100) / 100) * 100, 100);
  const myRank = leaderboard.total.find(r => r.userId === user?.id);
  const prevRank = myRank ? myRank.rank + 5 : 20;

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [sortKey, setSortKey] = useState('recent');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showBatchTagMenu, setShowBatchTagMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [fromExportSelect, setFromExportSelect] = useState(false);

  const getTagsForCard = (cardId: string) => tags.filter(t => t.cardId === cardId);

  const filteredCards = useMemo(() => {
    let result = [...cards];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const cardTags = tags.filter(t =>
        t.name.toLowerCase().includes(q)
      );
      const matchedCardIds = new Set(cardTags.map(t => t.cardId));

      result = result.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        matchedCardIds.has(c.id)
      );
    }

    if (activeTab === 'importance') {
      result = result.filter(c => c.importance >= 1);
      result.sort((a, b) => b.importance - a.importance);
    } else if (activeTab === 'event') {
      result.sort((a, b) => a.exchangeEvent.localeCompare(b.exchangeEvent));
    } else if (activeTab === 'date') {
      result.sort((a, b) => b.exchangeTime - a.exchangeTime);
    } else if (activeTab === 'industry') {
      result.sort((a, b) => a.company.localeCompare(b.company));
    }

    if (sortKey === 'recent') {
      result.sort((a, b) => b.exchangeTime - a.exchangeTime);
    } else if (sortKey === 'company') {
      result.sort((a, b) => a.company.localeCompare(b.company));
    } else if (sortKey === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [cards, tags, searchQuery, activeTab, sortKey]);

  const groupedCards = useMemo(() => {
    if (activeTab === 'event') {
      const groups: Record<string, BusinessCard[]> = {};
      filteredCards.forEach(c => {
        const key = c.exchangeEvent || '未知展会';
        if (!groups[key]) groups[key] = [];
        groups[key].push(c);
      });
      return Object.entries(groups).map(([label, items]) => ({ label, items }));
    }
    if (activeTab === 'importance') {
      const groups: Record<string, BusinessCard[]> = {};
      filteredCards.forEach(c => {
        const labels: Record<number, string> = { 3: 'VIP', 2: '非常重要', 1: '重要' };
        const key = labels[c.importance] || '普通';
        if (!groups[key]) groups[key] = [];
        groups[key].push(c);
      });
      return Object.entries(groups).map(([label, items]) => ({ label, items }));
    }
    if (activeTab === 'date') {
      const groups: Record<string, BusinessCard[]> = {};
      filteredCards.forEach(c => {
        const d = new Date(c.exchangeTime);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        if (!groups[key]) groups[key] = [];
        groups[key].push(c);
      });
      return Object.entries(groups)
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([label, items]) => ({ label, items }));
    }
    if (activeTab === 'industry') {
      const groups: Record<string, BusinessCard[]> = {};
      filteredCards.forEach(c => {
        const key = c.company || '未知公司';
        if (!groups[key]) groups[key] = [];
        groups[key].push(c);
      });
      return Object.entries(groups).map(([label, items]) => ({ label, items }));
    }
    return [{ label: '', items: filteredCards }];
  }, [filteredCards, activeTab]);

  const selectedCards = useMemo(
    () => filteredCards.filter(c => selectedIds.has(c.id)),
    [filteredCards, selectedIds]
  );

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const selectAll = () => {
    if (selectedIds.size === filteredCards.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredCards.map(c => c.id)));
    }
  };

  const exitSelectMode = () => {
    setSelectMode(false);
    setSelectedIds(new Set());
    setFromExportSelect(false);
  };

  const exportToExcel = (cardsToExport: BusinessCard[]) => {
    const exportTags = tags;
    const data = cardsToExport.map(card => {
      const cardTags = exportTags.filter(t => t.cardId === card.id).map(t => t.name).join('、');
      return {
        '姓名': card.name,
        '职位': card.title,
        '公司': card.company,
        '手机号': card.phone,
        '微信号': card.wechat,
        '邮箱': card.email,
        '标签': cardTags,
        '交换方式': card.exchangeMethod,
        '交换展会': card.exchangeEvent,
        '交换时间': new Date(card.exchangeTime).toLocaleString('zh-CN'),
      };
    });

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '名片');

    const fileName = `${currentEvent}_名片_共${cardsToExport.length}张_${formatDate(Date.now())}.xlsx`;
    XLSX.writeFile(wb, fileName);

    addExportRecord({
      id: `exp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      fileName,
      format: 'excel',
      count: cardsToExport.length,
      createdAt: Date.now(),
    });

    setShowExportMenu(false);
  };

  const exportToVCard = (cardsToExport: BusinessCard[]) => {
    const vcards = cardsToExport.map(card => {
      return [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `FN:${card.name}`,
        `TITLE:${card.title}`,
        `ORG:${card.company}`,
        `TEL;TYPE=CELL:${card.phone}`,
        `EMAIL:${card.email}`,
        'END:VCARD',
      ].join('\n');
    }).join('\n\n');

    const blob = new Blob([vcards], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentEvent}_名片_共${cardsToExport.length}张_${formatDate(Date.now())}.vcf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    addExportRecord({
      id: `exp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      fileName: `${currentEvent}_名片_共${cardsToExport.length}张.vcf`,
      format: 'vcard',
      count: cardsToExport.length,
      createdAt: Date.now(),
    });

    setShowExportMenu(false);
  };

  const handleBatchDelete = async () => {
    for (const id of selectedIds) {
      await removeCard(id);
    }
    exitSelectMode();
    setShowDeleteConfirm(false);
  };

  const handleBatchAddTag = (preset: { name: string; color: string }) => {
    for (const id of selectedIds) {
      const existingTags = getTagsForCard(id);
      if (!existingTags.some(t => t.name === preset.name)) {
        const newTag: TagType = {
          id: `tag_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          cardId: id,
          name: preset.name,
          color: preset.color,
          isPreset: true,
        };
        addTag(newTag);
      }
    }
    setShowBatchTagMenu(false);
    exitSelectMode();
  };

  const cardItem = (card: BusinessCard) => {
    const cardTags = getTagsForCard(card.id);
    const isSelected = selectedIds.has(card.id);

    return (
      <motion.div
        key={card.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.2 }}
        onClick={() => {
          if (selectMode) {
            toggleSelect(card.id);
          } else {
            navigate(`/card/${card.id}`);
          }
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          setSelectMode(true);
          toggleSelect(card.id);
        }}
        className={`bg-white rounded-xl p-4 shadow-card flex items-center gap-3 active:bg-gray-50 transition-colors cursor-pointer ${
          isSelected ? 'ring-2 ring-champagne-500 bg-champagne-50/30' : ''
        }`}
      >
        {selectMode && (
          <div
            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
              isSelected
                ? 'bg-champagne-500 border-champagne-500'
                : 'border-gray-300'
            }`}
          >
            {isSelected && <Check size={12} className="text-white" />}
          </div>
        )}

        <div
          className={`w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 ${IMPORTANCE_COLORS[card.importance]}`}
        >
          {card.avatar ? (
            <img src={card.avatar} alt="" className="w-11 h-11 rounded-full object-cover" />
          ) : (
            getInitials(card.name)
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-navy-500 text-[15px] truncate">{card.name}</span>
            <span className="text-[11px] text-gray-400 shrink-0 ml-2">
              {formatRelativeTime(card.exchangeTime)}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-0.5 truncate">
            {card.company}{card.company && card.title ? ' · ' : ''}{card.title}
          </p>
          {cardTags.length > 0 && (
            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
              {cardTags.slice(0, 4).map(tag => (
                <span
                  key={tag.id}
                  className="inline-flex items-center text-[10px] px-1.5 py-0.5 rounded-full"
                  style={{
                    backgroundColor: `${tag.color}18`,
                    color: tag.color,
                  }}
                >
                  {tag.name}
                </span>
              ))}
              {cardTags.length > 4 && (
                <span className="text-[10px] text-gray-400">+{cardTags.length - 4}</span>
              )}
            </div>
          )}
        </div>

        {!selectMode && <ChevronRight size={16} className="text-gray-300 shrink-0" />}
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F5F6FA] pb-24">
      <div className="sticky top-0 z-40 bg-white">
        <div className="flex items-center justify-between px-4 h-14">
          {selectMode ? (
            <>
              <button
                onClick={exitSelectMode}
                className="w-10 h-10 flex items-center justify-center rounded-xl active:bg-gray-100 transition-colors"
              >
                <X size={20} className="text-navy-500" />
              </button>
              <h1 className="text-lg font-bold text-navy-500">
                {fromExportSelect ? '选择要导出的名片' : `已选 ${selectedIds.size} 张`}
              </h1>
              <button
                onClick={selectAll}
                className="text-sm text-champagne-600 font-medium"
              >
                {selectedIds.size === filteredCards.length ? '取消全选' : '全选'}
              </button>
            </>
          ) : (
            <>
              <h1 className="text-lg font-bold text-navy-500">收集箱</h1>
              <div className="relative">
                <button
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  className="p-2 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-colors"
                >
                  <Download size={20} className="text-navy-500" />
                </button>
                <AnimatePresence>
                  {showExportMenu && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-card py-2 z-50 min-w-[140px] overflow-hidden"
                    >
                      <button
                        onClick={() => exportToExcel(filteredCards)}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-navy-500 hover:bg-gray-50 transition-colors"
                      >
                        <FileSpreadsheet size={16} className="text-green-600" />
                        导出 Excel
                      </button>
                      <button
                        onClick={() => exportToVCard(filteredCards)}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-navy-500 hover:bg-gray-50 transition-colors"
                      >
                        <Contact2 size={16} className="text-blue-600" />
                        导出通讯录
                      </button>
                      <button
                        onClick={() => {
                          setShowExportMenu(false);
                          setSelectMode(true);
                          setFromExportSelect(true);
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-navy-500 hover:bg-gray-50 transition-colors"
                      >
                        <Share2 size={16} className="text-champagne-600" />
                        选择导出
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          )}
        </div>

        {!selectMode && (
          <>
            <motion.button
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => navigate('/territory')}
              className="mx-4 mb-3 p-3 rounded-xl bg-gradient-to-r from-navy-800 via-navy-700 to-navy-800 flex items-center gap-3 overflow-hidden relative"
            >
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-champagne-500 to-yellow-500 flex items-center justify-center shrink-0">
                <Map size={18} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-white font-semibold text-sm">人脉拓荒赛</span>
                  {myRank && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-champagne-500/30 text-champagne-300 font-bold">
                      #{myRank.rank}
                    </span>
                  )}
                  {myRank && (
                    <span className="flex items-center gap-0.5 text-[9px] text-green-400 font-medium">
                      <TrendingUp size={9} />
                      ↑{prevRank - myRank.rank}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <Sparkles size={9} className="text-champagne-400" />
                  <span className="text-champagne-300 text-[11px] font-bold tabular-nums">{totalValue}</span>
                  <span className="text-navy-400 text-[9px]">分</span>
                  <span className="text-navy-500 mx-1">·</span>
                  <Gift size={9} className={canOpenBox ? 'text-champagne-400 animate-pulse' : 'text-navy-400'} />
                  <span className={`text-[11px] ${canOpenBox ? 'text-champagne-300 font-bold' : 'text-navy-400'}`}>
                    {canOpenBox ? '盲盒可开启!' : `${Math.max(0, (boxOpened + 1) * 100 - totalValue)} / 100`}
                  </span>
                </div>
              </div>
              <div className="w-1 h-8 rounded-full bg-navy-700/50 overflow-hidden shrink-0">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${boxProgress}%` }}
                  transition={{ duration: 0.5 }}
                  className={`w-full rounded-full ${canOpenBox ? 'bg-gradient-to-t from-champagne-400 to-yellow-400 animate-pulse' : 'bg-gradient-to-t from-champagne-500 to-yellow-500'}`}
                />
              </div>
            </motion.button>

            <div className="px-4 pb-3">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="搜索姓名、公司、职位、标签"
                  className="w-full h-9 pl-9 pr-4 rounded-full bg-[#F5F6FA] text-sm text-navy-500 placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-champagne-300 transition-shadow"
                />
              </div>
            </div>

            <div className="relative">
              <div className="flex overflow-x-auto no-scrollbar border-b border-gray-100">
                {TABS.map(tab => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={`flex items-center gap-1 px-4 py-2.5 text-sm whitespace-nowrap transition-colors shrink-0 ${
                        isActive ? 'text-champagne-600 font-semibold' : 'text-gray-400'
                      }`}
                    >
                      <Icon size={14} />
                      {tab.label}
                      {isActive && (
                        <motion.div
                          layoutId="tabIndicator"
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

            <div className="flex items-center justify-between px-4 py-2">
              <span className="text-xs text-gray-400">{filteredCards.length} 张名片</span>
              <div className="relative">
                <button
                  onClick={() => setShowSortMenu(!showSortMenu)}
                  className="flex items-center gap-1 text-xs text-gray-500 px-2 py-1 rounded-md hover:bg-gray-50 transition-colors"
                >
                  <ArrowUpDown size={12} />
                  {SORT_OPTIONS.find(o => o.key === sortKey)?.label}
                </button>
                <AnimatePresence>
                  {showSortMenu && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-card py-1 z-50 min-w-[100px]"
                    >
                      {SORT_OPTIONS.map(opt => (
                        <button
                          key={opt.key}
                          onClick={() => {
                            setSortKey(opt.key);
                            setShowSortMenu(false);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs transition-colors ${
                            sortKey === opt.key
                              ? 'text-champagne-600 font-semibold bg-champagne-50'
                              : 'text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="px-4 space-y-3">
        {filteredCards.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Inbox size={48} className="text-gray-300 mb-3" />
            <p className="text-gray-400 text-sm">暂无名片</p>
            <p className="text-gray-300 text-xs mt-1">交换名片后将显示在这里</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {groupedCards.map(group =>
              group.label ? (
                <div key={group.label}>
                  <div className="flex items-center gap-2 py-2">
                    <span className="text-xs font-semibold text-navy-500">{group.label}</span>
                    <span className="text-[10px] text-gray-400">({group.items.length})</span>
                  </div>
                  <div className="space-y-2">
                    {group.items.map(card => cardItem(card))}
                  </div>
                </div>
              ) : (
                <div key="all" className="space-y-2">
                  {group.items.map(card => cardItem(card))}
                </div>
              )
            )}
          </AnimatePresence>
        )}
      </div>

      <AnimatePresence>
        {selectMode && selectedIds.size > 0 && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 bottom-safe z-50"
          >
            {fromExportSelect ? (
              <div className="px-4 py-3 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-navy-500 font-medium">已选择 {selectedIds.size} 张名片</p>
                  <button
                    onClick={exitSelectMode}
                    className="text-xs text-gray-400"
                  >
                    取消
                  </button>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => exportToExcel(selectedCards)}
                    className="flex-1 py-3 rounded-xl bg-green-500 text-white text-sm font-medium flex items-center justify-center gap-2 active:bg-green-600 transition-colors"
                  >
                    <FileSpreadsheet size={16} />
                    导出 Excel
                  </button>
                  <button
                    onClick={() => exportToVCard(selectedCards)}
                    className="flex-1 py-3 rounded-xl bg-blue-500 text-white text-sm font-medium flex items-center justify-center gap-2 active:bg-blue-600 transition-colors"
                  >
                    <Contact2 size={16} />
                    导出通讯录
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-around h-16">
                <div className="relative">
                  <button
                    onClick={() => setShowBatchTagMenu(!showBatchTagMenu)}
                    className="flex flex-col items-center gap-0.5"
                  >
                    <div className="w-10 h-10 rounded-full bg-champagne-50 flex items-center justify-center">
                      <Tag size={18} className="text-champagne-600" />
                    </div>
                    <span className="text-[10px] text-navy-500 font-medium">添加标签</span>
                  </button>
                  <AnimatePresence>
                    {showBatchTagMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-white rounded-xl shadow-card p-3 w-64"
                      >
                        <div className="grid grid-cols-2 gap-2">
                          {PRESET_TAGS.map(preset => (
                            <button
                              key={preset.name}
                              onClick={() => handleBatchAddTag(preset)}
                              className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium bg-navy-50 text-navy-500 active:bg-navy-100 transition-colors"
                            >
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: preset.color }}
                              />
                              <span className="truncate">{preset.name}</span>
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <button
                  onClick={() => exportToExcel(selectedCards)}
                  className="flex flex-col items-center gap-0.5"
                >
                  <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center">
                    <FileSpreadsheet size={18} className="text-green-600" />
                  </div>
                  <span className="text-[10px] text-navy-500 font-medium">导出Excel</span>
                </button>

                <button
                  onClick={() => exportToVCard(selectedCards)}
                  className="flex flex-col items-center gap-0.5"
                >
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                    <Contact2 size={18} className="text-blue-600" />
                  </div>
                  <span className="text-[10px] text-navy-500 font-medium">导出通讯录</span>
                </button>

                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="flex flex-col items-center gap-0.5"
                >
                  <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
                    <Trash2 size={18} className="text-red-500" />
                  </div>
                  <span className="text-[10px] text-red-500 font-medium">删除</span>
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {!selectMode && (
        <button
          onClick={() => setShowExportMenu(!showExportMenu)}
          className="fixed bottom-24 right-5 w-12 h-12 rounded-full bg-champagne-500 shadow-gold flex items-center justify-center active:bg-champagne-600 transition-colors z-50"
        >
          <Download size={20} className="text-white" />
        </button>
      )}

      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-8"
            onClick={() => setShowDeleteConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 w-full max-w-xs shadow-xl"
            >
              <h3 className="text-base font-semibold text-navy-500 text-center mb-2">确认删除</h3>
              <p className="text-sm text-navy-300 text-center mb-5">
                确定要删除选中的 {selectedIds.size} 张名片吗？此操作不可撤销。
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl bg-navy-50 text-navy-400 text-sm font-medium active:bg-navy-100 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleBatchDelete}
                  className="flex-1 py-2.5 rounded-xl bg-red-500 text-white text-sm font-medium active:bg-red-600 transition-colors"
                >
                  删除
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
