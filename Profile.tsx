import React from 'react';
import { useStore } from '../store/useStore';
import { supabase } from '../services/supabase';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { LogOut, Settings, Award, Flame, Swords, BrainCircuit } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Profile = () => {
  const { user, setUser, voiceEnabled, setVoiceEnabled } = useStore();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    navigate('/auth');
  };

  const stats = [
    { label: 'Total XP', value: user.points, icon: Award, color: 'text-yellow-400' },
    { label: 'Day Streak', value: user.streak, icon: Flame, color: 'text-orange-500' },
    { label: 'Duels Won', value: user.duel_wins, icon: Swords, color: 'text-red-500' },
    { label: 'Total Duels', value: user.total_duels, icon: Swords, color: 'text-slate-400' },
  ];

  return (
    <div className="p-6 pt-12 space-y-8 pb-24">
      <header className="flex flex-col items-center text-center">
        <div className="relative mb-4">
          <div className="w-24 h-24 rounded-3xl bg-slate-800 border-4 border-purple-500 flex items-center justify-center text-5xl shadow-[0_0_30px_rgba(124,58,237,0.4)]">
            {user.avatar}
          </div>
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-purple-600 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full whitespace-nowrap">
            {user.grade} Grade
          </div>
        </div>
        <h1 className="text-2xl font-black text-white">{user.display_name}</h1>
        <p className="text-purple-400 font-medium">{user.badge}</p>
      </header>

      <section className="grid grid-cols-2 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Card key={idx} className="p-4 flex flex-col items-center justify-center text-center">
              <Icon className={`w-6 h-6 mb-2 ${stat.color}`} />
              <span className="text-2xl font-black text-white">{stat.value}</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold mt-1">{stat.label}</span>
            </Card>
          );
        })}
      </section>

      <section>
        <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Mastery Arenas</h2>
        <div className="flex flex-wrap gap-2">
          {user.subjects.map(subject => (
            <div key={subject} className="bg-slate-800 border border-white/10 rounded-xl px-4 py-2 flex items-center space-x-2">
              <BrainCircuit className="w-4 h-4 text-purple-400" />
              <span className="font-bold text-sm text-slate-200">{subject}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Settings</h2>
        <Card className="p-2 space-y-2">
          <div className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-800/50 transition-colors">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <Settings className="w-4 h-4 text-blue-400" />
              </div>
              <span className="font-medium text-sm">Spark AI Voice</span>
            </div>
            <button 
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              className={`w-12 h-6 rounded-full transition-colors relative ${voiceEnabled ? 'bg-purple-500' : 'bg-slate-700'}`}
            >
              <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${voiceEnabled ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
          
          <div 
            onClick={handleLogout}
            className="flex items-center justify-between p-3 rounded-lg hover:bg-red-500/10 transition-colors cursor-pointer text-red-400"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center">
                <LogOut className="w-4 h-4 text-red-400" />
              </div>
              <span className="font-medium text-sm">Sign Out</span>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
};
