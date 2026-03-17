import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export const Auth = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (!data.session) throw new Error('Please verify your email address.');
        navigate('/');
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        
        // Create initial profile (ignore errors here, fetchProfile will handle missing tables)
        if (data.user) {
          await supabase.from('profiles').insert([
            {
              id: data.user.id,
              email: data.user.email,
              display_name: email.split('@')[0],
              badge: 'Tech_Teen',
              points: 0,
              weekly_points: 0,
              monthly_points: 0,
              streak: 0,
              is_premium: false,
              subjects: [],
              avatar: 'avatar1',
              total_duels: 0,
              duel_wins: 0,
              grade: '',
              onboarding_complete: false,
              gemini_calls_today: 0
            }
          ]);
        }
        
        if (!data.session) {
          toast.success('Check your email for the confirmation link!');
          setIsLogin(true);
        } else {
          toast.success('Account created! Let\'s get started.');
          navigate('/onboarding');
        }
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[120px]" />

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm z-10"
      >
        <div className="text-center mb-10">
          <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400 mb-2 tracking-tighter">
            LearnArena
          </h1>
          <p className="text-slate-400 font-medium tracking-wide">Level up your brain.</p>
        </div>

        <Card>
          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="player@example.com"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Password</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>
            
            <Button type="submit" className="w-full mt-6" isLoading={loading}>
              {isLogin ? 'Enter Arena' : 'Create Account'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
            >
              {isLogin ? "New player? Sign up here" : "Already have an account? Login"}
            </button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};
