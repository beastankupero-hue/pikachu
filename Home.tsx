import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { motion } from 'framer-motion';
import { generateMotivationalMessage } from '../services/gemini';
import { speakMessage } from '../services/voice';
import toast from 'react-hot-toast';
import { Flame, Star, Trophy, BrainCircuit } from 'lucide-react';

export const Home = () => {
  const { user, voiceEnabled } = useStore();
  const navigate = useNavigate();
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    if (!user) return;

    const fetchGreeting = async () => {
      const msg = await generateMotivationalMessage(
        user.display_name, 
        user.badge, 
        `logged in with a ${user.streak} day streak`
      );
      setGreeting(msg);
      
      toast.custom((t) => (
        <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-md w-full bg-slate-800 shadow-lg rounded-2xl pointer-events-auto flex ring-1 ring-black ring-opacity-5 border border-purple-500/30`}>
          <div className="flex-1 w-0 p-4">
            <div className="flex items-start">
              <div className="flex-shrink-0 pt-0.5">
                <div className="h-10 w-10 rounded-full bg-purple-600 flex items-center justify-center text-xl">
                  â¡
                </div>
              </div>
              <div className="ml-3 flex-1">
                <p className="text-sm font-bold text-white">Spark AI</p>
                <p className="mt-1 text-sm text-slate-300">{msg}</p>
              </div>
            </div>
          </div>
        </div>
      ), { duration: 5000 });

      if (voiceEnabled) {
        speakMessage(msg);
      }
    };

    fetchGreeting();
  }, [user, voiceEnabled]);

  if (!user) return null;

  return (
    <div className="p-6 pt-12 space-y-6">
      <header className="flex justify-between items-center mb-8">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-800 border-2 border-purple-500 flex items-center justify-center text-3xl shadow-[0_0_15px_rgba(124,58,237,0.5)]">
            {user.avatar}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Hi, {user.display_name}</h1>
            <p className="text-purple-400 font-medium text-sm">{user.badge}</p>
          </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-4 flex flex-col items-center justify-center text-center bg-gradient-to-br from-slate-800 to-slate-900">
          <Star className="w-8 h-8 text-yellow-400 mb-2" />
          <span className="text-3xl font-black text-white">{user.points}</span>
          <span className="text-xs text-slate-400 uppercase tracking-wider font-bold mt-1">Total XP</span>
        </Card>
        <Card className="p-4 flex flex-col items-center justify-center text-center bg-gradient-to-br from-slate-800 to-slate-900">
          <Flame className="w-8 h-8 text-orange-500 mb-2" />
          <span className="text-3xl font-black text-white">{user.streak}</span>
          <span className="text-xs text-slate-400 uppercase tracking-wider font-bold mt-1">Day Streak</span>
        </Card>
      </div>

      {/* Quick Actions */}
      <h2 className="text-xl font-bold mt-8 mb-4">Training Arenas</h2>
      <div className="space-y-4">
        {user.subjects.map((subject, index) => (
          <motion.div
            key={subject}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="p-0 overflow-hidden group cursor-pointer" onClick={() => navigate(`/tutor/${subject.toLowerCase()}`)}>
              <div className="p-6 flex items-center justify-between bg-slate-800/50 group-hover:bg-slate-800 transition-colors">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400">
                    <BrainCircuit className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{subject}</h3>
                    <p className="text-sm text-slate-400">Train with Tejash AI</p>
                  </div>
                </div>
                <Button variant="ghost" className="rounded-full w-10 h-10 p-0">→</Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="mt-8">
        <Card className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 border-purple-500/30">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white mb-1">Ready for a Duel?</h3>
              <p className="text-sm text-slate-300">Challenge others & win 100 XP</p>
            </div>
            <Button onClick={() => navigate('/duel')} className="shadow-[0_0_15px_rgba(124,58,237,0.5)]">
              Find Match
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};
