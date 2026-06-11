import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Download } from 'lucide-react';
import QRCode from 'qrcode';
import { useAppStore } from '@/store';

export default function ShowQR() {
  const navigate = useNavigate();
  const user = useAppStore(s => s.user);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !user) return;

    const data = JSON.stringify({
      name: user.name,
      title: user.title,
      company: user.company,
      phone: user.phone,
      wechat: user.wechat,
      email: user.email,
    });

    QRCode.toCanvas(canvasRef.current, data, {
      width: 220,
      margin: 2,
      color: {
        dark: '#1A2B4A',
        light: '#FFFFFF',
      },
    });
  }, [user]);

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-navy-500 to-navy-700 flex flex-col">
      <div className="p-4">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center"
        >
          <ArrowLeft size={20} className="text-white" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <h1 className="text-white text-xl font-bold">出示二维码</h1>
          <p className="text-white/50 text-sm mt-1">让对方扫描即可交换名片</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-3xl p-6 shadow-lg"
        >
          <canvas ref={canvasRef} className="block mx-auto" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-6 text-center"
        >
          <h2 className="text-white font-bold text-lg">{user?.name || '未设置'}</h2>
          <p className="text-white/60 text-sm">{user?.title || ''}</p>
          <p className="text-white/40 text-xs mt-0.5">{user?.company || ''}</p>
        </motion.div>
      </div>

      <div className="px-6 pb-10 bottom-safe">
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="w-full py-3.5 rounded-2xl bg-champagne-500 text-white font-medium text-base flex items-center justify-center gap-2"
        >
          <Download size={18} />
          保存到相册
        </motion.button>
      </div>
    </div>
  );
}
