import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, Tag, Mic, Camera } from 'lucide-react';
import { useAppStore } from '@/store';
import type { BusinessCard } from '@/types';

const MOCK_CARDS: Record<string, Partial<BusinessCard>> = {
  '刘思远': {
    name: '刘思远',
    title: '技术总监',
    company: '深圳未来智能科技',
    phone: '138-1234-5678',
    wechat: 'liusiyuan_tech',
    email: 'liusiyuan@futureai.com',
    importance: 2,
  },
  '周明辉': {
    name: '周明辉',
    title: '创始人',
    company: '杭州云链科技',
    phone: '139-8888-7777',
    wechat: 'zhoumh_founder',
    email: 'zhoumh@yunlink.cn',
    importance: 3,
  },
  '杨雪': {
    name: '杨雪',
    title: '销售经理',
    company: '北京数联科技',
    phone: '137-5555-6666',
    wechat: 'yangxue_sales',
    email: 'yangxue@digitalcn.com',
    importance: 1,
  },
  '陈大伟': {
    name: '陈大伟',
    title: '产品VP',
    company: '上海智造未来',
    phone: '136-9999-0000',
    wechat: 'chendw_product',
    email: 'chendw@smartfuture.com',
    importance: 2,
  },
};

export default function ExchangeSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = useAppStore(s => s.user);
  const addCard = useAppStore(s => s.addCard);
  const currentEvent = useAppStore(s => s.currentEvent);
  const cards = useAppStore(s => s.cards);

  const otherName = searchParams.get('name') || '对方';
  const method = (searchParams.get('method') as 'scan' | 'qrcode' | 'radar' | 'nfc') || 'scan';
  const [showSuccess, setShowSuccess] = useState(false);
  const [cardSaved, setCardSaved] = useState(false);
  const [savedCardId, setSavedCardId] = useState<string | null>(null);

  useEffect(() => {
    const saveCard = async () => {
      const existingCard = cards.find(c => c.name === otherName);
      if (existingCard) {
        setSavedCardId(existingCard.id);
        setCardSaved(true);
        return;
      }
      if (cardSaved) return;

      const mockData = MOCK_CARDS[otherName] || {
        name: otherName,
        title: '商务经理',
        company: '未知公司',
        phone: '138-0000-0000',
        wechat: '',
        email: '',
        importance: 0,
      };

      const newCard: BusinessCard = {
        id: `card_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        userId: user?.id || 'user_001',
        name: mockData.name || otherName,
        title: mockData.title || '',
        company: mockData.company || '',
        phone: mockData.phone || '',
        wechat: mockData.wechat || '',
        email: mockData.email || '',
        avatar: '',
        companyLogo: '',
        exchangeMethod: method,
        exchangeEvent: currentEvent,
        exchangeTime: Date.now(),
        teamId: '',
        isShared: false,
        importance: (mockData.importance as 0 | 1 | 2 | 3) || 0,
      };

      await addCard(newCard);
      setSavedCardId(newCard.id);
      setCardSaved(true);
    };

    saveCard();
  }, [otherName, method, user, addCard, currentEvent, cards, cardSaved]);

  const actions = [
    { icon: Tag, label: '添加标签' },
    { icon: Mic, label: '语音备注' },
    { icon: Camera, label: '拍照记录' },
  ];

  return (
    <div className="fixed inset-0 bg-white flex flex-col items-center">
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <div className="relative w-72 h-40 mb-8">
          <motion.div
            initial={{ x: '-120%', rotate: -10, opacity: 0 }}
            animate={{ x: 0, rotate: 0, opacity: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            onAnimationComplete={() => setShowSuccess(true)}
            className="absolute left-0 top-1/2 -translate-y-1/2 w-28 bg-gradient-to-br from-navy-500 to-navy-600 rounded-xl p-3 shadow-card"
          >
            <p className="text-champagne-300 text-[10px]">我的名片</p>
            <p className="text-white font-bold text-sm mt-1 truncate">{user?.name || '我'}</p>
            <p className="text-white/50 text-[10px] truncate">{user?.title || ''}</p>
          </motion.div>

          <motion.div
            initial={{ x: '120%', rotate: 10, opacity: 0 }}
            animate={{ x: 0, rotate: 0, opacity: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="absolute right-0 top-1/2 -translate-y-1/2 w-28 bg-gradient-to-br from-champagne-500 to-champagne-600 rounded-xl p-3 shadow-card"
          >
            <p className="text-white/70 text-[10px]">对方名片</p>
            <p className="text-white font-bold text-sm mt-1 truncate">{otherName}</p>
          </motion.div>
        </div>

        {showSuccess && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="flex flex-col items-center"
          >
            <div className="relative">
              <CheckCircle size={56} className="text-champagne-500" />
              <div className="absolute inset-0 animate-pulse-gold rounded-full" />
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-2xl font-bold gold-text mt-4"
            >
              交换成功！
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-sm text-navy-400 mt-2"
            >
              {otherName} 的名片已存入收集箱
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex gap-6 mt-8"
            >
              {actions.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.label}
                    onClick={() => savedCardId && navigate(`/card/${savedCardId}`)}
                    className="flex flex-col items-center gap-2 active:opacity-70 transition-opacity"
                  >
                    <div className="w-12 h-12 rounded-full bg-champagne-50 flex items-center justify-center">
                      <Icon size={20} className="text-champagne-600" />
                    </div>
                    <span className="text-navy-400 text-xs">{action.label}</span>
                  </button>
                );
              })}
            </motion.div>
          </motion.div>
        )}
      </div>

      <div className="w-full px-6 pb-10 bottom-safe">
        <button
          onClick={() => navigate('/')}
          className="w-full py-3.5 rounded-2xl bg-champagne-500 text-white font-medium text-base"
        >
          完成
        </button>
      </div>
    </div>
  );
}
