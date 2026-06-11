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
