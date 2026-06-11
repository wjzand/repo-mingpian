import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Tag,
  Users,
  FileDown,
  Eye,
  Radar,
  Bell,
  Palette,
  Info,
  ChevronRight,
  Edit3,
  FileSpreadsheet,
  Contact2,
  Database,
  X,
  Sun,
  Moon,
  EyeOff,
} from 'lucide-react';
import { useAppStore } from '@/store';
import { useTheme } from '@/hooks/useTheme';

const CARD_TEMPLATES = [
  { id: 'classic', name: '经典白金', preview: 'from-navy-500 to-navy-600' },
  { id: 'modern', name: '现代商务', preview: 'from-champagne-500 to-champagne-600' },
  { id: 'elegant', name: '优雅简约', preview: 'from-gray-600 to-gray-700' },
  { id: 'tech', name: '科技蓝', preview: 'from-blue-500 to-blue-600' },
];

const EXPORT_FORMAT_INFO: Record<string, { label: string; icon: typeof FileSpreadsheet; color: string }> = {
  excel: { label: 'Excel', icon: FileSpreadsheet, color: 'text-green-600' },
  vcard: { label: '通讯录', icon: Contact2, color: 'text-blue-600' },
  crm: { label: 'CRM', icon: Database, color: 'text-purple-600' },
};

export default function Profile() {
  const navigate = useNavigate();
  const user = useAppStore(s => s.user);
  const cards = useAppStore(s => s.cards);
  const eventCount = useAppStore(s => s.eventCount);
  const followUps = useAppStore(s => s.followUps);
  const exportRecords = useAppStore(s => s.exportRecords);

  const { theme, toggleTheme } = useTheme();
  const [radarEnabled, setRadarEnabled] = useState(true);
  const [showExportRecords, setShowExportRecords] = useState(false);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [showVisibilitySettings, setShowVisibilitySettings] = useState(false);

  const [visibility, setVisibility] = useState({
    phoneVisible: true,
    wechatVisible: true,
    emailVisible: true,
  });

  const totalFollowUps = followUps.length;
  const completedFollowUps = followUps.filter(f => f.isCompleted).length;
  const followUpRate = totalFollowUps > 0 ? Math.round((completedFollowUps / totalFollowUps) * 100) : 0;

  const initials = user?.name?.slice(0, 2) || '用户';

  const formatExportTime = (ts: number) => {
    const d = new Date(ts);
    return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const MENU_ITEMS = [
    { key: 'tags', label: '标签管理', icon: Tag, path: '/collection' },
    { key: 'team', label: '团队管理', icon: Users, path: '/team' },
    { key: 'export', label: '导出记录', icon: FileDown, onClick: () => setShowExportRecords(true) },
    { key: 'visibility', label: '名片可见权限', icon: Eye, onClick: () => setShowVisibilitySettings(true) },
    { key: 'radar', label: '雷达发现开关', icon: Radar, toggle: true },
    { key: 'notifications', label: '通知设置', icon: Bell, path: '' },
    { key: 'theme', label: '主题切换', icon: Palette, onClick: () => setShowThemePicker(true) },
    { key: 'about', label: '关于', icon: Info, path: '' },
  ];

  return (
    <div className="px-4 pt-2 page-container">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between py-3"
      >
        <h1 className="text-xl font-bold text-navy-500">我的</h1>
        <button
          onClick={toggleTheme}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-white card-shadow"
        >
          {theme === 'dark' ? (
            <Sun size={20} className="text-champagne-500" />
          ) : (
            <Moon size={20} className="text-navy-500" />
          )}
        </button>
      </motion.header>

      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="bg-white rounded-2xl card-shadow p-5 flex flex-col items-center"
      >
        <div className="w-20 h-20 rounded-full navy-gradient flex items-center justify-center border-3 border-champagne-300 mb-3">
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="w-20 h-20 rounded-full object-cover"
            />
          ) : (
            <span className="text-white text-2xl font-bold">{initials}</span>
          )}
        </div>
        <h2 className="text-lg font-bold text-navy-500">
          {user?.name || '未设置姓名'}
        </h2>
        <p className="text-xs text-gray-400 mt-0.5">
          {user?.title || '未设置职位'}
          {(user?.title && user?.company) ? ' · ' : ''}
          {user?.company || ''}
        </p>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/edit-card')}
          className="mt-3 flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-champagne-50 border border-champagne-200 text-champagne-700 text-xs font-medium"
        >
          <Edit3 size={13} />
          编辑名片
        </motion.button>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="mt-4 grid grid-cols-3 gap-3"
      >
        <div className="bg-white rounded-xl card-shadow p-3 flex flex-col items-center">
          <p className="text-2xl font-bold gold-text">{cards.length}</p>
          <p className="text-[11px] text-gray-400 mt-1">总收集数</p>
        </div>
        <div className="bg-white rounded-xl card-shadow p-3 flex flex-col items-center">
          <p className="text-2xl font-bold gold-text">{eventCount}</p>
          <p className="text-[11px] text-gray-400 mt-1">展会收集数</p>
        </div>
        <div className="bg-white rounded-xl card-shadow p-3 flex flex-col items-center">
          <p className="text-2xl font-bold gold-text">{followUpRate}%</p>
          <p className="text-[11px] text-gray-400 mt-1">跟进率</p>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="mt-4 bg-white rounded-2xl card-shadow overflow-hidden divide-y divide-gray-50"
      >
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.key}
              className="flex items-center justify-between px-4 py-3.5 active:bg-gray-50 transition-colors cursor-pointer"
              onClick={() => {
                if (item.toggle) return;
                if (item.onClick) {
                  item.onClick();
                  return;
                }
                if (item.path) navigate(item.path);
              }}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-champagne-50 flex items-center justify-center">
                  <Icon size={16} className="text-champagne-600" />
                </div>
                <span className="text-sm text-navy-500 font-medium">{item.label}</span>
              </div>
              {item.toggle ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setRadarEnabled(!radarEnabled);
                  }}
                  className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
                    radarEnabled ? 'bg-champagne-500' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                      radarEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              ) : (
                <ChevronRight size={16} className="text-gray-300" />
              )}
            </div>
          );
        })}
      </motion.section>

      <AnimatePresence>
        {showExportRecords && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 flex items-end"
            onClick={() => setShowExportRecords(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              className="w-full bg-white rounded-t-3xl max-h-[75vh] flex flex-col bottom-safe"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                <h3 className="text-base font-semibold text-navy-500">导出记录</h3>
                <button
                  onClick={() => setShowExportRecords(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg active:bg-gray-100"
                >
                  <X size={20} className="text-navy-500" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-3 pb-8 space-y-2">
                {exportRecords.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16">
                    <FileDown size={40} className="text-gray-300 mb-3" />
                    <p className="text-sm text-gray-400">暂无导出记录</p>
                  </div>
                ) : (
                  exportRecords.map(record => {
                    const formatInfo = EXPORT_FORMAT_INFO[record.format] || EXPORT_FORMAT_INFO.excel;
                    const FormatIcon = formatInfo.icon;
                    return (
                      <motion.div
                        key={record.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-3 p-3 rounded-xl bg-[#F5F6FA]"
                      >
                        <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center">
                          <FormatIcon size={18} className={formatInfo.color} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-navy-500 font-medium truncate">
                            {record.fileName}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] text-gray-400">
                              {record.count} 张名片
                            </span>
                            <span className="text-[10px] text-gray-300">·</span>
                            <span className="text-[10px] text-gray-400">
                              {formatExportTime(record.createdAt)}
                            </span>
                          </div>
                        </div>
                        <button className="text-xs text-champagne-600 font-medium px-3 py-1 rounded-lg bg-champagne-50">
                          下载
                        </button>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showThemePicker && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 flex items-end"
            onClick={() => setShowThemePicker(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              className="w-full bg-white rounded-t-3xl bottom-safe"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                <h3 className="text-base font-semibold text-navy-500">选择名片主题</h3>
                <button
                  onClick={() => setShowThemePicker(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg active:bg-gray-100"
                >
                  <X size={20} className="text-navy-500" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 p-5 pb-8">
                {CARD_TEMPLATES.map(template => (
                  <motion.button
                    key={template.id}
                    whileTap={{ scale: 0.97 }}
                    className="rounded-xl overflow-hidden border-2 border-champagne-300"
                  >
                    <div className={`h-20 bg-gradient-to-br ${template.preview} p-3`}>
                      <p className="text-white/70 text-[10px]">我的名片</p>
                      <p className="text-white font-bold text-sm mt-1">姓名</p>
                      <p className="text-white/60 text-[10px] mt-0.5">职位</p>
                    </div>
                    <p className="text-xs text-navy-500 font-medium py-2 text-center bg-white">
                      {template.name}
                    </p>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showVisibilitySettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 flex items-end"
            onClick={() => setShowVisibilitySettings(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              className="w-full bg-white rounded-t-3xl bottom-safe"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                <h3 className="text-base font-semibold text-navy-500">名片可见权限</h3>
                <button
                  onClick={() => setShowVisibilitySettings(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg active:bg-gray-100"
                >
                  <X size={20} className="text-navy-500" />
                </button>
              </div>
              <div className="p-5 pb-8 space-y-4">
                {[
                  { key: 'phoneVisible', label: '手机号可见' },
                  { key: 'wechatVisible', label: '微信号可见' },
                  { key: 'emailVisible', label: '邮箱可见' },
                ].map(field => {
                  const isVisible = visibility[field.key as keyof typeof visibility];
                  return (
                    <div key={field.key} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {isVisible ? (
                          <Eye size={16} className="text-champagne-500" />
                        ) : (
                          <EyeOff size={16} className="text-gray-400" />
                        )}
                        <span className="text-sm text-navy-500">{field.label}</span>
                      </div>
                      <button
                        onClick={() =>
                          setVisibility(prev => ({
                            ...prev,
                            [field.key]: !prev[field.key as keyof typeof prev],
                          }))
                        }
                        className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
                          isVisible ? 'bg-champagne-500' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                            isVisible ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
                <p className="text-[11px] text-gray-400 mt-2">
                  关闭后，他人扫描您的名片时将看不到对应信息
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
