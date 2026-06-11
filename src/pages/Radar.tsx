import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

const MOCK_USERS = [
  { name: '周明辉', title: '创始人', company: '杭州云链科技', x: 35, y: 30 },
  { name: '杨雪', title: '销售经理', company: '北京数联科技', x: 68, y: 45 },
  { name: '陈大伟', title: '产品VP', company: '上海智造未来', x: 45, y: 70 },
];

export default function Radar() {
  const navigate = useNavigate();
  const [discovered, setDiscovered] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDiscovered(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 bg-navy-900 flex flex-col">
      <div className="p-4 z-10">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center"
        >
          <ArrowLeft size={20} className="text-white" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center">
        <div className="relative w-64 h-64 mt-4">
          <div className="absolute inset-0 rounded-full border border-champagne-500/20" />
          <div className="absolute inset-[25%] rounded-full border border-champagne-500/15" />
          <div className="absolute inset-[50%] rounded-full border border-champagne-500/10" style={{ width: '50%', height: '50%', top: '25%', left: '25%' }} />

          <div className="absolute inset-0 animate-radar-spin">
            <div
              className="absolute top-1/2 left-1/2 w-1/2 h-[2px] origin-left"
              style={{
                background: 'linear-gradient(to right, rgba(201,169,110,0.8), transparent)',
              }}
            />
          </div>

          <div className="absolute top-1/2 left-1/2 w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-champagne-500 shadow-gold" />

          <AnimatePresence>
            {discovered &&
              MOCK_USERS.map((user, i) => (
                <motion.div
                  key={user.name}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.3, type: 'spring', stiffness: 260, damping: 20 }}
                  className="absolute animate-pulse-gold"
                  style={{ left: `${user.x}%`, top: `${user.y}%`, transform: 'translate(-50%, -50%)' }}
                >
                  <div className="w-9 h-9 rounded-full navy-gradient flex items-center justify-center border-2 border-champagne-400">
                    <span className="text-white text-xs font-semibold">{user.name[0]}</span>
                  </div>
                </motion.div>
              ))}
          </AnimatePresence>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-white/50 text-sm mt-6"
        >
          {discovered ? `发现 ${MOCK_USERS.length} 位附近的人` : '正在扫描附近的人...'}
        </motion.p>

        <div className="w-full px-4 mt-6 flex-1 overflow-auto">
          <AnimatePresence>
            {discovered &&
              MOCK_USERS.map((user, i) => (
                <motion.div
                  key={user.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.15 }}
                  className="flex items-center gap-3 bg-white/5 rounded-xl p-3 mb-2"
                >
                  <div className="w-10 h-10 rounded-full navy-gradient flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-sm font-semibold">{user.name[0]}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-medium text-sm">{user.name}</h3>
                    <p className="text-white/40 text-xs truncate">{user.title} · {user.company}</p>
                  </div>
                  <button
                    onClick={() => navigate(`/exchange-success?name=${user.name}&method=radar`)}
                    className="px-4 py-1.5 rounded-lg bg-champagne-500 text-white text-xs font-medium flex-shrink-0"
                  >
                    交换
                  </button>
                </motion.div>
              ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
