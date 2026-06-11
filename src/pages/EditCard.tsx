import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Camera,
  Phone,
  Mail,
  MessageCircle,
  Building2,
  Eye,
  EyeOff,
  User,
} from 'lucide-react';
import { useAppStore } from '@/store';

const FORM_FIELDS = [
  { key: 'name', label: '姓名', icon: User, required: true, type: 'text', placeholder: '请输入姓名' },
  { key: 'title', label: '职位', icon: Building2, type: 'text', placeholder: '请输入职位' },
  { key: 'company', label: '公司', icon: Building2, type: 'text', placeholder: '请输入公司名称' },
  { key: 'phone', label: '手机号', icon: Phone, type: 'tel', placeholder: '请输入手机号' },
  { key: 'wechat', label: '微信号', icon: MessageCircle, type: 'text', placeholder: '请输入微信号' },
  { key: 'email', label: '邮箱', icon: Mail, type: 'email', placeholder: '请输入邮箱地址' },
];

const VISIBILITY_FIELDS = [
  { key: 'phoneVisible', label: '手机号可见' },
  { key: 'wechatVisible', label: '微信号可见' },
  { key: 'emailVisible', label: '邮箱可见' },
];

export default function EditCard() {
  const navigate = useNavigate();
  const user = useAppStore(s => s.user);
  const updateUser = useAppStore(s => s.updateUser);

  const [form, setForm] = useState({
    name: '',
    title: '',
    company: '',
    phone: '',
    wechat: '',
    email: '',
  });
  const [visibility, setVisibility] = useState({
    phoneVisible: true,
    wechatVisible: true,
    emailVisible: true,
  });
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        title: user.title || '',
        company: user.company || '',
        phone: user.phone || '',
        wechat: user.wechat || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const handleSave = async () => {
    if (!form.name.trim()) return;
    await updateUser({
      name: form.name,
      title: form.title,
      company: form.company,
      phone: form.phone,
      wechat: form.wechat,
      email: form.email,
    });
    navigate(-1);
  };

  const initials = form.name?.slice(0, 2) || '用户';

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
          <h1 className="text-lg font-bold text-navy-500">编辑名片</h1>
          <button
            onClick={handleSave}
            className="w-10 h-10 flex items-center justify-center rounded-xl active:bg-gray-100 transition-colors"
          >
            <Check size={20} className="text-champagne-600" />
          </button>
        </div>
      </motion.header>

      <div className="px-4 pt-4 space-y-4">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col items-center py-6"
        >
          <div className="relative">
            <div className="w-24 h-24 rounded-full navy-gradient flex items-center justify-center border-3 border-champagne-300">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt=""
                  className="w-24 h-24 rounded-full object-cover"
                />
              ) : (
                <span className="text-white text-2xl font-bold">{initials}</span>
              )}
            </div>
            <button className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-champagne-500 flex items-center justify-center shadow-gold active:bg-champagne-600 transition-colors">
              <Camera size={14} className="text-white" />
            </button>
          </div>
          <span className="text-xs text-gray-400 mt-3">点击更换头像</span>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-white rounded-2xl card-shadow p-5 space-y-4"
        >
          {FORM_FIELDS.map((field) => {
            const Icon = field.icon;
            return (
              <div key={field.key}>
                <label className="flex items-center gap-1.5 text-xs font-medium text-gray-500 mb-1.5">
                  <Icon size={13} className="text-champagne-500" />
                  {field.label}
                  {field.required && <span className="text-red-400">*</span>}
                </label>
                <input
                  type={field.type}
                  value={form[field.key as keyof typeof form]}
                  onChange={e => setForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                  placeholder={field.placeholder}
                  className="w-full h-11 px-4 rounded-xl bg-[#F5F6FA] text-sm text-navy-500 placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-champagne-300 transition-shadow"
                />
              </div>
            );
          })}

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-gray-500 mb-1.5">
              <Building2 size={13} className="text-champagne-500" />
              公司Logo
            </label>
            <button className="w-full h-11 rounded-xl border border-dashed border-champagne-300 text-sm text-champagne-600 font-medium flex items-center justify-center gap-1.5 active:bg-champagne-50 transition-colors">
              <Camera size={15} />
              上传Logo
            </button>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-white rounded-2xl card-shadow p-5"
        >
          <h3 className="text-base font-semibold text-navy-500 mb-4">信息可见权限</h3>
          <div className="space-y-4">
            {VISIBILITY_FIELDS.map((field) => (
              <div key={field.key} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {visibility[field.key as keyof typeof visibility] ? (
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
                    visibility[field.key as keyof typeof visibility]
                      ? 'bg-champagne-500'
                      : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                      visibility[field.key as keyof typeof visibility]
                        ? 'translate-x-5'
                        : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowPreview(true)}
          className="w-full h-12 rounded-xl border-2 border-navy-500 text-navy-500 text-sm font-semibold flex items-center justify-center gap-2 active:bg-navy-50 transition-colors"
        >
          <Eye size={16} />
          预览名片
        </motion.button>

        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.35 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSave}
          className="w-full h-12 rounded-xl bg-champagne-500 text-white text-sm font-semibold flex items-center justify-center active:bg-champagne-600 transition-colors shadow-gold"
        >
          保存名片
        </motion.button>
      </div>

      <AnimatePresence>
        {showPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-6"
            onClick={() => setShowPreview(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.3, type: 'spring', stiffness: 300, damping: 25 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-sm"
            >
              <div className="bg-white rounded-2xl card-shadow-hover overflow-hidden">
                <div className="navy-gradient p-6 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-white text-xl font-bold shrink-0 border-2 border-champagne-300">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-white truncate">
                      {form.name || '未设置姓名'}
                    </h3>
                    <p className="text-sm text-champagne-300 truncate mt-0.5">
                      {form.title || '未设置职位'}
                    </p>
                    <p className="text-xs text-white/60 truncate mt-0.5">
                      {form.company || '未设置公司'}
                    </p>
                  </div>
                </div>
                <div className="p-5 space-y-3">
                  {form.phone && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-champagne-50 flex items-center justify-center">
                        <Phone size={14} className="text-champagne-600" />
                      </div>
                      <span className="text-sm text-navy-500">{form.phone}</span>
                      {!visibility.phoneVisible && (
                        <EyeOff size={12} className="text-gray-400" />
                      )}
                    </div>
                  )}
                  {form.wechat && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-champagne-50 flex items-center justify-center">
                        <MessageCircle size={14} className="text-champagne-600" />
                      </div>
                      <span className="text-sm text-navy-500">{form.wechat}</span>
                      {!visibility.wechatVisible && (
                        <EyeOff size={12} className="text-gray-400" />
                      )}
                    </div>
                  )}
                  {form.email && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-champagne-50 flex items-center justify-center">
                        <Mail size={14} className="text-champagne-600" />
                      </div>
                      <span className="text-sm text-navy-500">{form.email}</span>
                      {!visibility.emailVisible && (
                        <EyeOff size={12} className="text-gray-400" />
                      )}
                    </div>
                  )}
                </div>
                <div className="px-5 pb-5">
                  <button
                    onClick={() => setShowPreview(false)}
                    className="w-full h-10 rounded-xl bg-[#F5F6FA] text-sm text-navy-500 font-medium active:bg-gray-200 transition-colors"
                  >
                    关闭预览
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
