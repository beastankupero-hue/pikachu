import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { useStore } from '../store/useStore';
import { Card } from '../components/ui/Card';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Medal, Star } from 'lucide-react';

export const Leaderboard = () => {
  const { user } = useStore();
  const [activeTab, setActiveTab] = useState<'weekly' | 'monthly' | 'allTime'>('allTime');
  const [leaders, setLeaders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaders = async () => {
    setLoading(true);
    let orderByField = 'points';
    if (activeTab === 'weekly') orderByField = 'weekly_points';
    if (activeTab === 'monthly') orderByField = 'monthly_points';

    const { data, error } = await supabase
      .from('profiles')
      .select('id, display_name, avatar, badge, points, weekly_points, monthly_points')
      .order(orderByField, { ascending: false })
      .limit(50);

    if (!error && data) {
      setLeaders(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLeaders();
    const interval = setInterval(fetchLeaders, 30000); // 30s refresh
    return () => clearInterval(interval);
  }, [activeTab]);

  const getPoints = (player: any) => {
    if (activeTab === 'weekly') return player.weekly_points;
    if (activeTab === 'monthly') return player.monthly_points;
    return player.points;
  };

  const getRankStyle = (index: number) => {
    switch (index) {
      case 0: return 'bg-yellow-500/20 border-yellow-500 text-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.3)]';
      case 1: return 'bg-slate-300/20 border-slate-300 text-slate-300 shadow-[0_0_15px_rgba(203,213,225,0.2)]';
      case 2: return 'bg-amber-700/20 border-amber-700 text-amber-600 shadow-[0_0_15px_rgba(180,83,9,0.2)]';
      default: return 'bg-slate-800/50 border-white/5 text-slate-400';
    }
  };

  return (
    <div className="p-6 pt-12 space-y-6">
      <header className="text-center mb-8">
        <Trophy className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
        <h1 className="text-3xl font-black text-white uppercase tracking-widest">Global Rank</h1>
      </header>

      {/* Tabs */}
      <div className="flex p-1 bg-slate-900 rounded-xl border border-white/10">
        {['weekly', 'monthly', 'allTime'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`flex-1 py-2 text-sm font-bold uppercase tracking-wider rounded-lg transition-all ${
              activeTab === tab 
                ? 'bg-purple-600 text-white shadow-lg' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {tab.replace('allTime', 'All Time')}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-3 pb-24">
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {leaders.map((player, index) => {
              const isCurrentUser = user?.id === player.id;
              
              return (
                <motion.div
                  key={player.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card 
                    className={`p-4 flex items-center justify-between transition-all ${
                      isCurrentUser ? 'ring-2 ring-purple-500 bg-purple-900/20' : ''
                    } ${getRankStyle(index)}`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-8 text-center font-black text-lg opacity-80">
                        #{index + 1}
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-slate-900 flex items-center justify-center text-2xl">
                        {player.avatar}
                      </div>
                      <div>
                        <p className="font-bold text-white flex items-center">
                          {player.display_name}
                          {isCurrentUser && <span className="ml-2 text-[10px] bg-purple-500 px-2 py-0.5 rounded-full text-white uppercase">You</span>}
                        </p>
                        <p className="text-xs opacity-80">{player.badge}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-xl flex items-center justify-end">
                        {getPoints(player)} <Star className="w-4 h-4 ml-1 opacity-50" />
                      </p>
                      <p className="text-[10px] uppercase tracking-wider opacity-60">XP</p>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};
