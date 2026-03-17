import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Hop as Home, Swords, Trophy, User, Brain } from 'lucide-react';
import { cn } from '../lib/utils';
import { useStore } from '../store/useStore';

export const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useStore();

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/duel', icon: Swords, label: 'Duel' },
    { path: '/ai', icon: Brain, label: 'AI' },
    { path: '/leaderboard', icon: Trophy, label: 'Rank' },
    { path: '/profile', icon: User, label: 'Profile' },
  ];

  // Don't show nav on auth or onboarding
  const hideNav = ['/auth', '/onboarding'].includes(location.pathname);

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white font-sans overflow-x-hidden pb-20 md:pb-0">
      <main className="container mx-auto max-w-md min-h-screen relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="h-full min-h-screen"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {!hideNav && user && (
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900/80 backdrop-blur-lg border-t border-white/10 pb-safe">
          <div className="flex justify-around items-center h-16 max-w-md mx-auto px-4">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={cn(
                    "flex flex-col items-center justify-center w-16 h-full transition-colors",
                    isActive ? "text-purple-500" : "text-slate-400 hover:text-slate-300"
                  )}
                >
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="relative"
                  >
                    <Icon className="w-6 h-6 mb-1" />
                    {isActive && (
                      <motion.div
                        layoutId="nav-indicator"
                        className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 bg-purple-500 rounded-full"
                      />
                    )}
                  </motion.div>
                  <span className="text-[10px] font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};
