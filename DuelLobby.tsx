import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../services/supabase';
import { useStore } from '../../store/useStore';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { motion } from 'framer-motion';
import { Search, Swords, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';

export const DuelLobby = () => {
  const { user } = useStore();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [pendingDuels, setPendingDuels] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;

    // Listen for incoming duels
    const subscription = supabase
      .channel('public:duels')
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'duels',
        filter: `opponent_id=eq.${user.id}`
      }, (payload) => {
        toast.success('New duel request received!', { icon: 'âš”ï¸' });
        fetchPendingDuels();
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'duels',
        filter: `challenger_id=eq.${user.id}`
      }, (payload) => {
        if (payload.new.status === 'active') {
          toast.success('Duel accepted! Entering arena...');
          navigate(`/duel/${payload.new.id}`);
        }
      })
      .subscribe();

    fetchPendingDuels();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [user, navigate]);

  const fetchPendingDuels = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('duels')
      .select('*, challenger:profiles!challenger_id(display_name, avatar, badge)')
      .eq('opponent_id', user.id)
      .eq('status', 'pending');
      
    if (!error && data) {
      setPendingDuels(data);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || !user) return;
    
    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('id, display_name, avatar, badge, points')
      .ilike('display_name', `%${searchQuery}%`)
      .neq('id', user.id)
      .limit(5);

    if (!error && data) {
      setSearchResults(data);
    }
    setLoading(false);
  };

  const sendChallenge = async (opponentId: string, subject: string = 'Logic') => {
    if (!user) return;
    try {
      // Create duel document
      const { data, error } = await supabase
        .from('duels')
        .insert([{
          challenger_id: user.id,
          opponent_id: opponentId,
          subject,
          status: 'pending',
          questions: [], // Will be generated when accepted
          answers: {
            [user.id]: { answers: [], score: 0, completedAt: null },
            [opponentId]: { answers: [], score: 0, completedAt: null }
          }
        }])
        .select()
        .single();

      if (error) throw error;
      toast.success('Challenge sent! Waiting for opponent...');
    } catch (error: any) {
      toast.error('Failed to send challenge');
    }
  };

  const acceptChallenge = async (duelId: string) => {
    try {
      // In a real app, we'd generate questions here via Edge Function
      // For MVP, we'll just update status and navigate
      const { error } = await supabase
        .from('duels')
        .update({ status: 'active' })
        .eq('id', duelId);

      if (error) throw error;
      navigate(`/duel/${duelId}`);
    } catch (error) {
      toast.error('Failed to accept duel');
    }
  };

  return (
    <div className="p-6 pt-12 space-y-8">
      <header className="text-center mb-8">
        <div className="w-16 h-16 mx-auto bg-red-500/20 rounded-full flex items-center justify-center mb-4 border border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.3)]">
          <Swords className="w-8 h-8 text-red-500" />
        </div>
        <h1 className="text-3xl font-black text-white uppercase tracking-widest">Duel Arena</h1>
        <p className="text-slate-400 text-sm mt-2">Challenge players. Win XP. Dominate.</p>
      </header>

      {/* Pending Challenges */}
      {pendingDuels.length > 0 && (
        <section>
          <h2 className="text-sm font-bold text-red-400 uppercase tracking-wider mb-4">Incoming Challenges</h2>
          <div className="space-y-3">
            {pendingDuels.map(duel => (
              <Card key={duel.id} className="p-4 border-red-500/30 bg-red-950/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">{duel.challenger.avatar}</div>
                    <div>
                      <p className="font-bold text-white">{duel.challenger.display_name}</p>
                      <p className="text-xs text-slate-400">{duel.subject} Match</p>
                    </div>
                  </div>
                  <Button size="sm" onClick={() => acceptChallenge(duel.id)} className="bg-red-600 hover:bg-red-700">
                    Accept
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Search Players */}
      <section>
        <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Find Opponent</h2>
        <form onSubmit={handleSearch} className="flex space-x-2 mb-6">
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search gamer tag..."
            className="flex-1"
          />
          <Button type="submit" disabled={loading} className="px-4">
            <Search className="w-5 h-5" />
          </Button>
        </form>

        <div className="space-y-3">
          {searchResults.map((player, idx) => (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className="p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-xl">
                    {player.avatar}
                  </div>
                  <div>
                    <p className="font-bold text-white">{player.display_name}</p>
                    <p className="text-xs text-purple-400">{player.badge} â€¢ {player.points} XP</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => sendChallenge(player.id)}>
                  <Swords className="w-4 h-4 mr-1" /> Duel
                </Button>
              </Card>
            </motion.div>
          ))}
          {searchResults.length === 0 && searchQuery && !loading && (
            <p className="text-center text-slate-500 text-sm py-4">No players found.</p>
          )}
        </div>
      </section>
    </div>
  );
};
