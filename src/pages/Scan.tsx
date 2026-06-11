import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

const MOCK_CARD = {
  name: '刘思远',
  title: '技术总监',
  company: '深圳未来智能科技',
};

export default function Scan() {
  const navigate = useNavigate();
  const [found, setFound] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setFound(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 bg-navy-900 flex flex-col">
      <div className="absolute top-0 left-0 right-0 z-20 p-4">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center"
        >
          <ArrowLeft size={20} className="text-white" />
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center">
        <div className="relative w-64 h-64">
          <div className="absolute inset-0 border-2 border-champagne-500/60 rounded-2xl" />
          <div className="absolute top-0 left-0 w-6 h-6 border-t-3 border-l-3 border-champagne-400 rounded-tl-2xl" />
          <div className="absolute top-0 right-0 w-6 h-6 border-t-3 border-r-3 border-champagne-400 rounded-tr-2xl" />
          <div className="absolute bottom-0 left-0 w-6 h-6 border-b-3 border-l-3 border-champagne-400 rounded-bl-2xl" />
          <div className="absolute bottom-0 right-0 w-6 h-6 border-b-3 border-r-3 border-champagne-400 rounded-br-2xl" />

          <motion.div
            className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-champagne-400 to-transparent"
            animate={{ top: ['8px', 'calc(100% - 8px)', '8px'] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          />

          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 border-2 border-champagne-500/30 rounded" />
          </div>
        </div>
      </div>

      <div className="pb-12 text-center">
        <p className="text-white/70 text-sm">将二维码放入框内扫描</p>
      </div>

      <AnimatePresence>
        {found && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 bg-black/60 flex items-end justify-center pb-16"
          >
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="w-[85%] max-w-sm bg-white rounded-2xl p-5"
            >
              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 rounded-full navy-gradient flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-base font-semibold">
                    {MOCK_CARD.name.slice(0, 1)}
                  </span>
                </div>
                <div className="min-w-0">
                  <h3 className="text-navy-500 font-bold text-lg">{MOCK_CARD.name}</h3>
                  <p className="text-navy-300 text-sm">{MOCK_CARD.title}</p>
                  <p className="text-navy-200 text-xs truncate">{MOCK_CARD.company}</p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setFound(false)}
                  className="flex-1 py-2.5 rounded-xl bg-gray-100 text-gray-500 font-medium text-sm"
                >
                  取消
                </button>
                <button
                  onClick={() => navigate(`/exchange-success?name=${MOCK_CARD.name}&method=scan`)}
                  className="flex-1 py-2.5 rounded-xl bg-champagne-500 text-white font-medium text-sm"
                >
                  确认交换
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
