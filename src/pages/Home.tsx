import { useAppStore } from '@/store';
import type { UserProfile } from '@/types';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Camera,
  QrCode,
  Radar,
  Edit3,
  Download,
  Inbox,
  Bell,
  Phone,
  Mail,
  MessageCircle,
  ChevronRight,
  Map,
  Sparkles,
  Trophy,
  Gift,
  Crown,
} from 'lucide-react';

function UserAvatar({ user }: { user: UserProfile | null }) {
  const initials = user?.name?.slice(0, 2) || '用户';
  if (user?.avatar) {
    return (
      <img
        src={user.avatar}
        alt={user.name}
        className="w-16 h-16 rounded-full object-cover border-2 border-champagne-300"
      />
    );
  }
  return (
    <div className="w-16 h-16 rounded-full navy-gradient flex items-center justify-center border-2 border-champagne-300">
      <span className="text-white text-lg font-semibold">{initials}</span>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const user = useAppStore(s => s.user);
  const todayCount = useAppStore(s => s.todayCount);
  const eventCount = useAppStore(s => s.eventCount);
  const gameStats = useAppStore(s => s.gameStats);
  const territories = useAppStore(s => s.territories);
  const canOpenBox = useAppStore(s => s.canOpenBox);
  const leaderboard = useAppStore(s => s.leaderboard);

  const totalValue = gameStats?.totalValue || 0;
  const boxOpened = gameStats?.boxOpened || 0;
  const boxProgress = Math.min(((totalValue - boxOpened * 100) / 100) * 100, 100);
  const myRank = leaderboard.total.find(r => r.userId === user?.id);

  const exchangeMethods = [
    { label: '扫一扫', icon: Camera, path: '/scan' },
    { label: '出示二维码', icon: QrCode, path: '/qrcode' },
    { label: '雷达发现', icon: Radar, path: '/radar' },
  ];

  const quickActions = [
    { label: '编辑名片', icon: Edit3, path: '/edit-card' },
    { label: '导出名片', icon: Download, path: '/collection' },
    { label: '查看收集箱', icon: Inbox, path: '/collection' },
  ];

  return (
    <div className="px-4 pt-2 page-container">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between py-3"
      >
        <h1 className="text-xl font-bold text-navy-500">会展助手</h1>
        <button
          onClick={() => navigate('/collection')}
          className="relative w-10 h-10 flex items-center justify-center rounded-full bg-white card-shadow"
        >
          <Bell size={20} className="text-navy-500" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full" />
        </button>
      </motion.header>

      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div
          className="relative bg-white rounded-2xl card-shadow card-texture overflow-hidden"
          style={{ aspectRatio: '90 / 54' }}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-champagne-100/40 to-transparent rounded-bl-full" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-champagne-100/30 to-transparent rounded-tr-full" />

          <div className="relative h-full p-5 flex">
            <div className="flex-1 flex flex-col justify-between min-w-0">
              <div className="flex items-start gap-3">
                <UserAvatar user={user} />
                <div className="flex-1 min-w-0">
                  <h2 className="gold-text text-xl font-bold truncate">
                    {user?.name || '未设置姓名'}
                  </h2>
                  <p className="text-navy-400 text-xs mt-0.5 truncate">
                    {user?.title || '未设置职位'}
                  </p>
                  <p className="text-navy-300 text-xs truncate">
                    {user?.company || '未设置公司'}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 mt-3">
                {user?.phone && (
                  <div className="flex items-center gap-2 text-navy-400">
                    <Phone size={12} className="text-champagne-500 flex-shrink-0" />
                    <span className="text-xs truncate">{user.phone}</span>
                  </div>
                )}
                {user?.wechat && (
                  <div className="flex items-center gap-2 text-navy-400">
                    <MessageCircle size={12} className="text-champagne-500 flex-shrink-0" />
                    <span className="text-xs truncate">{user.wechat}</span>
                  </div>
                )}
                {user?.email && (
                  <div className="flex items-center gap-2 text-navy-400">
                    <Mail size={12} className="text-champagne-500 flex-shrink-0" />
                    <span className="text-xs truncate">{user.email}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col items-end justify-between ml-3">
              {user?.companyLogo ? (
                <img
                  src={user.companyLogo}
                  alt="公司Logo"
                  className="w-12 h-12 object-contain"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-champagne-50 flex items-center justify-center">
                  <span className="text-champagne-500 text-[10px] font-medium">LOGO</span>
                </div>
              )}
              <button
                onClick={() => navigate('/qrcode')}
                className="w-9 h-9 rounded-lg bg-champagne-50 flex items-center justify-center"
              >
                <QrCode size={18} className="text-champagne-500" />
              </button>
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="mt-6"
      >
        <div className="flex items-center justify-around">
          {exchangeMethods.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                className="flex flex-col items-center gap-2"
              >
                <div className="w-14 h-14 rounded-full navy-gradient flex items-center justify-center shadow-card gold-glow active:scale-95 transition-transform">
                  <Icon size={24} className="text-champagne-500" />
                </div>
                <span className="text-xs text-navy-500 font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="mt-6"
      >
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-4 card-shadow">
            <p className="text-navy-300 text-xs">今日新增</p>
            <p className="text-2xl font-bold gold-text mt-1">{todayCount}</p>
          </div>
          <div className="bg-white rounded-xl p-4 card-shadow">
            <p className="text-navy-300 text-xs">本次展会</p>
            <p className="text-2xl font-bold gold-text mt-1">{eventCount}</p>
          </div>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.35 }}
        className="mt-6"
      >
        <button
          onClick={() => navigate('/territory')}
          className="w-full bg-gradient-to-r from-navy-900 via-navy-800 to-navy-900 rounded-2xl p-4 card-shadow relative overflow-hidden text-left active:opacity-90"
        >
          <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-champagne-500/20 to-transparent rounded-bl-full" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-blue-500/10 to-transparent rounded-tr-full" />

          <div className="relative flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-champagne-500 via-yellow-500 to-champagne-600 flex items-center justify-center shadow-lg shrink-0">
              <Map size={26} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white flex items-center gap-1.5">
                  人脉拓荒赛
                  {myRank && myRank.rank <= 20 && (
                    <span className="px-1.5 py-0.5 rounded bg-champagne-500/30 text-champagne-300 text-[9px] font-bold">
                      <Crown size={8} className="inline mr-0.5" fill="currentColor" />
                      #{myRank.rank}
                    </span>
                  )}
                </h3>
              </div>
              <p className="text-navy-300 text-[11px] mt-0.5">点亮行业据点，冲击排行榜赢取好礼</p>

              <div className="flex items-center justify-between mt-3 gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <Sparkles size={11} className="text-champagne-400" />
                    <span className="text-champagne-300 font-bold text-sm tabular-nums">{totalValue.toLocaleString()}</span>
                    <span className="text-navy-400 text-[10px]">分</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Trophy size={11} className="text-yellow-400" />
                    <span className="text-white font-medium text-sm">{gameStats?.territoryCount || 0}</span>
                    <span className="text-navy-400 text-[10px]">据点</span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-navy-400 shrink-0" />
              </div>

              <div className="mt-3">
                <div className="flex items-center justify-between text-[9px] text-navy-400 mb-1">
                  <span className="flex items-center gap-1">
                    <Gift size={9} className="text-champagne-400" />
                    盲盒进度
                  </span>
                  <span>{canOpenBox ? '✨ 可开启' : `${Math.max(0, (boxOpened + 1) * 100 - totalValue)} / 100`}</span>
                </div>
                <div className="h-1.5 rounded-full bg-navy-700/50 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${boxProgress}%` }}
                    transition={{ duration: 0.8, delay: 0.5 }}
                    className={`h-full rounded-full ${canOpenBox ? 'bg-gradient-to-r from-champagne-400 to-yellow-400 animate-pulse' : 'bg-gradient-to-r from-champagne-500 to-yellow-500'}`}
                  />
                </div>
              </div>
            </div>
          </div>
        </button>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="mt-6"
      >
        <div className="bg-white rounded-xl card-shadow overflow-hidden divide-y divide-gray-50">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                className="w-full flex items-center justify-between px-4 py-3.5 active:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-champagne-50 flex items-center justify-center">
                    <Icon size={16} className="text-champagne-600" />
                  </div>
                  <span className="text-sm text-navy-500 font-medium">{item.label}</span>
                </div>
                <ChevronRight size={16} className="text-gray-300" />
              </button>
            );
          })}
        </div>
      </motion.section>
    </div>
  );
}
