import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Search, Sparkles, Newspaper, UserPlus } from 'lucide-react';

const HOT_TAGS = [
  { name: '2024深圳物联网展', size: 'text-lg' },
  { name: 'AI行业', size: 'text-base' },
  { name: '跨境电商', size: 'text-sm' },
  { name: '半导体', size: 'text-lg' },
  { name: '新能源', size: 'text-base' },
  { name: '数字营销', size: 'text-sm' },
  { name: 'SaaS', size: 'text-base' },
  { name: '智能制造', size: 'text-sm' },
  { name: '生物医药', size: 'text-base' },
  { name: '元宇宙', size: 'text-sm' },
];

const TAG_COLORS = [
  { bg: 'bg-champagne-50', text: 'text-champagne-700', border: 'border-champagne-200' },
  { bg: 'bg-navy-50', text: 'text-navy-500', border: 'border-navy-100' },
  { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
  { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200' },
  { bg: 'bg-violet-50', text: 'text-violet-600', border: 'border-violet-200' },
  { bg: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-200' },
  { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200' },
  { bg: 'bg-cyan-50', text: 'text-cyan-600', border: 'border-cyan-200' },
  { bg: 'bg-pink-50', text: 'text-pink-600', border: 'border-pink-200' },
  { bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-200' },
];

const RECOMMENDED_CONTACTS = [
  { name: '张伟', title: 'CEO', company: '华创资本', industry: '投资', color: 'bg-navy-500' },
  { name: '刘芳', title: '市场总监', company: '字节跳动', industry: '互联网', color: 'bg-champagne-600' },
  { name: '陈刚', title: '技术VP', company: '华为', industry: '通信', color: 'bg-blue-600' },
  { name: '王静', title: '采购经理', company: '比亚迪', industry: '新能源', color: 'bg-emerald-600' },
  { name: '李明', title: '创始人', company: '深思AI', industry: '人工智能', color: 'bg-violet-600' },
];

const NEWS_ITEMS = [
  {
    title: '2024深圳国际物联网展览会即将开幕，预计参展企业超800家',
    date: '2024-03-15',
    source: '展会快讯',
  },
  {
    title: '半导体行业峰会：国产替代加速，上下游企业齐聚深圳',
    date: '2024-03-12',
    source: '行业观察',
  },
  {
    title: '新能源展会回顾：比亚迪、宁德时代领衔，签约额破百亿',
    date: '2024-03-08',
    source: '新能源动态',
  },
];

export default function Discover() {
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div className="px-4 pt-2 page-container">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between py-3"
      >
        <h1 className="text-xl font-bold text-navy-500">发现</h1>
        <button className="w-10 h-10 flex items-center justify-center rounded-full bg-white card-shadow">
          <Search size={20} className="text-navy-500" />
        </button>
      </motion.header>

      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="mt-4"
      >
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={16} className="text-champagne-500" />
          <h2 className="text-base font-semibold text-navy-500">热门标签</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {HOT_TAGS.map((tag, index) => {
            const colorSet = TAG_COLORS[index % TAG_COLORS.length];
            const isActive = selectedTag === tag.name;
            return (
              <motion.button
                key={tag.name}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => setSelectedTag(isActive ? null : tag.name)}
                className={`${tag.size} px-3 py-1.5 rounded-full border font-medium transition-all ${
                  isActive
                    ? 'bg-champagne-500 text-white border-champagne-500 shadow-gold'
                    : `${colorSet.bg} ${colorSet.text} ${colorSet.border} border`
                }`}
              >
                {tag.name}
              </motion.button>
            );
          })}
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="mt-6"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <UserPlus size={16} className="text-champagne-500" />
            <h2 className="text-base font-semibold text-navy-500">人脉推荐</h2>
          </div>
          <button className="text-xs text-champagne-600 font-medium">查看更多</button>
        </div>
        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto scrollbar-hide -mx-4 px-4 pb-2"
        >
          {RECOMMENDED_CONTACTS.map((contact, index) => (
            <motion.div
              key={contact.name}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.3 + index * 0.08 }}
              className="bg-white rounded-2xl p-4 card-shadow min-w-[160px] flex flex-col items-center"
            >
              <div
                className={`w-14 h-14 rounded-full ${contact.color} flex items-center justify-center mb-2`}
              >
                <span className="text-white text-lg font-bold">
                  {contact.name.slice(0, 1)}
                </span>
              </div>
              <p className="text-sm font-semibold text-navy-500">{contact.name}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {contact.title} · {contact.company}
              </p>
              <span className="mt-2 text-[10px] px-2 py-0.5 rounded-full bg-champagne-50 text-champagne-600 border border-champagne-200">
                {contact.industry}
              </span>
              <motion.button
                whileTap={{ scale: 0.95 }}
                className="mt-3 w-full h-7 rounded-full bg-champagne-500 text-white text-xs font-medium flex items-center justify-center"
              >
                交换名片
              </motion.button>
            </motion.div>
          ))}
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="mt-6"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Newspaper size={16} className="text-champagne-500" />
            <h2 className="text-base font-semibold text-navy-500">展会资讯</h2>
          </div>
          <button className="text-xs text-champagne-600 font-medium">更多</button>
        </div>
        <div className="space-y-3">
          {NEWS_ITEMS.map((news, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.5 + index * 0.08 }}
              className="bg-white rounded-xl p-4 card-shadow active:bg-gray-50 transition-colors cursor-pointer"
            >
              <h3 className="text-sm font-medium text-navy-500 leading-snug line-clamp-2">
                {news.title}
              </h3>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-[11px] px-1.5 py-0.5 rounded bg-navy-50 text-navy-400">
                  {news.source}
                </span>
                <span className="text-[11px] text-gray-400">{news.date}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
