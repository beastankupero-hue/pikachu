import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../services/supabase';
import { useStore } from '../../store/useStore';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { generateQuiz } from '../../services/gemini';
import toast from 'react-hot-toast';

export const ActiveDuel = () => {
  const { duelId } = useParams<{ duelId: string }>();
  const { user } = useStore();
  const navigate = useNavigate();
  
  const [duel, setDuel] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [opponentScore, setOpponentScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [loading, setLoading] = useState(true);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!duelId || !user) return;

    const initDuel = async () => {
      const { data, error } = await supabase
        .from('duels')
        .select('*')
        .eq('id', duelId)
        .single();

      if (error || !data) {
        toast.error('Duel not found');
        navigate('/duel');
        return;
      }

      setDuel(data);

      // If challenger, generate questions if empty
      if (data.challenger_id === user.id && (!data.questions || data.questions.length === 0)) {
        const q = await generateQuiz(data.subject, 'Mixed Topics');
        await supabase.from('duels').update({ questions: q }).eq('id', duelId);
        setQuestions(q);
      } else {
        setQuestions(data.questions || []);
      }
      setLoading(false);
    };

    initDuel();

    // Listen for opponent updates
    const subscription = supabase
      .channel(`duel:${duelId}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'duels',
        filter: `id=eq.${duelId}`
      }, (payload) => {
        const newDuel = payload.new;
        setDuel(newDuel);
        
        // Update opponent score
        const oppId = newDuel.challenger_id === user.id ? newDuel.opponent_id : newDuel.challenger_id;
        if (newDuel.answers && newDuel.answers[oppId]) {
          setOpponentScore(newDuel.answers[oppId].score);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [duelId, user]);

  useEffect(() => {
    if (loading || finished) return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleAnswer(-1); // Timeout
          return 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentIndex, loading, finished]);

  const handleAnswer = async (index: number) => {
    if (!duel || !user) return;

    let newScore = score;
    if (index === questions[currentIndex].correctIndex) {
      newScore += 10;
      setScore(newScore);
    }

    // Update DB
    const currentAnswers = duel.answers?.[user.id]?.answers || [];
    const newAnswers = [...currentAnswers, index];
    
    const isComplete = currentIndex >= questions.length - 1;
    
    const updatedAnswers = {
      ...duel.answers,
      [user.id]: {
        answers: newAnswers,
        score: newScore,
        completedAt: isComplete ? new Date().toISOString() : null
      }
    };

    await supabase.from('duels').update({ answers: updatedAnswers }).eq('id', duelId);

    if (isComplete) {
      setFinished(true);
      // We should ideally calculate winner via Edge Function, but doing it client side for MVP
      checkWinner(updatedAnswers);
    } else {
      setCurrentIndex(c => c + 1);
      setTimeLeft(60);
    }
  };

  const checkWinner = async (allAnswers: any) => {
    if (!duel || !user) return;
    
    const oppId = duel.challenger_id === user.id ? duel.opponent_id : duel.challenger_id;
    const myData = allAnswers[user.id];
    const oppData = allAnswers[oppId];

    // Wait for opponent to finish
    if (!oppData?.completedAt) return;

    let winnerId = null;
    if (myData.score > oppData.score) winnerId = user.id;
    else if (oppData.score > myData.score) winnerId = oppId;
    else {
      // Tie break by time
      const myTime = new Date(myData.completedAt).getTime();
      const oppTime = new Date(oppData.completedAt).getTime();
      winnerId = myTime < oppTime ? user.id : oppId;
    }

    await supabase.from('duels').update({ winner_id: winnerId, status: 'completed' }).eq('id', duelId);
  };

  if (loading || questions.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#0a0a1a]">
        <div className="w-16 h-16 border-4 border-red-500/30 border-t-red-500 rounded-full animate-spin mb-4" />
        <p className="text-red-400 font-bold animate-pulse">Preparing Battle Arena...</p>
      </div>
    );
  }

  if (finished) {
    const oppId = duel.challenger_id === user?.id ? duel.opponent_id : duel.challenger_id;
    const oppFinished = duel.answers?.[oppId]?.completedAt != null;
    const winnerId = duel.winner_id;

    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#0a0a1a]">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-md text-center">
          <h1 className="text-4xl font-black text-white mb-8">Match Complete</h1>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <Card className="p-4 bg-purple-900/30 border-purple-500/50">
              <p className="text-xs text-slate-400 uppercase font-bold mb-1">You</p>
              <p className="text-3xl font-black text-white">{score}</p>
            </Card>
            <Card className="p-4 bg-red-900/30 border-red-500/50">
              <p className="text-xs text-slate-400 uppercase font-bold mb-1">Opponent</p>
              <p className="text-3xl font-black text-white">{oppFinished ? opponentScore : '...'}</p>
            </Card>
          </div>

          {!oppFinished ? (
            <p className="text-slate-400 animate-pulse">Waiting for opponent to finish...</p>
          ) : (
            <div className="mb-8">
              {winnerId === user?.id ? (
                <div className="text-green-400">
                  <div className="text-6xl mb-4">ðŸ †</div>
                  <h2 className="text-2xl font-bold">VICTORY!</h2>
                  <p className="text-sm">+100 XP</p>
                </div>
              ) : winnerId === oppId ? (
                <div className="text-red-400">
                  <div className="text-6xl mb-4">ðŸ’€</div>
                  <h2 className="text-2xl font-bold">DEFEAT</h2>
                  <p className="text-sm">-20 XP</p>
                </div>
              ) : (
                <div className="text-yellow-400">
                  <div className="text-6xl mb-4">âš”ï¸ </div>
                  <h2 className="text-2xl font-bold">DRAW</h2>
                </div>
              )}
            </div>
          )}

          <Button onClick={() => navigate('/duel')} className="w-full" size="lg">
            Leave Arena
          </Button>
        </motion.div>
      </div>
    );
  }

  const currentQ = questions[currentIndex];

  return (
    <div className="min-h-screen flex flex-col p-6 bg-[#0a0a1a]">
      {/* HUD */}
      <header className="flex justify-between items-center mb-8 pt-4">
        <div className="flex flex-col items-center">
          <span className="text-[10px] text-purple-400 uppercase font-bold tracking-wider">You</span>
          <span className="text-2xl font-black text-white">{score}</span>
        </div>
        
        <div className="flex flex-col items-center justify-center w-16 h-16 rounded-full border-4 border-slate-800 bg-slate-900 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
          <span className={`text-xl font-black ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
            {timeLeft}
          </span>
        </div>

        <div className="flex flex-col items-center">
          <span className="text-[10px] text-red-400 uppercase font-bold tracking-wider">Opponent</span>
          <span className="text-2xl font-black text-white">{opponentScore}</span>
        </div>
      </header>

      <div className="text-center mb-6">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
          Round {currentIndex + 1} / {questions.length}
        </span>
      </div>

      {/* Question */}
      <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.05, opacity: 0 }}
            className="w-full"
          >
            <h2 className="text-xl md:text-2xl font-bold text-white mb-8 leading-snug text-center">
              {currentQ.question}
            </h2>

            <div className="space-y-3">
              {currentQ.options.map((option: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  className="w-full p-4 rounded-xl border-2 border-white/10 bg-slate-800/50 hover:bg-slate-800 hover:border-purple-500/50 text-slate-200 text-left font-medium transition-all active:scale-95"
                >
                  {option}
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
