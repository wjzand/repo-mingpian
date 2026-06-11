import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Contact, Inbox, Compass, User } from 'lucide-react';
import { motion } from 'framer-motion';

const navItems = [
  { path: '/', label: '名片', icon: Contact },
  { path: '/collection', label: '收集箱', icon: Inbox },
  { path: '/discover', label: '发现', icon: Compass },
  { path: '/profile', label: '我的', icon: User },
];

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen min-h-[100dvh] bg-[#F5F6FA]">
      <main className="flex-1 page-container">
        <Outlet />
      </main>
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 bottom-safe z-50">
        <div className="max-w-lg mx-auto flex items-center justify-around h-16">
          {navItems.map(item => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full relative"
              >
                {isActive && (
                  <motion.div
                    layoutId="navIndicator"
                    className="absolute -top-px left-1/2 -translate-x-1/2 w-8 h-0.5 bg-champagne-500 rounded-full"
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
                <Icon
                  size={22}
                  className={isActive ? 'text-champagne-600' : 'text-gray-400'}
                  strokeWidth={isActive ? 2.5 : 1.5}
                />
                <span
                  className={`text-[10px] ${isActive ? 'text-champagne-600 font-semibold' : 'text-gray-400'}`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
