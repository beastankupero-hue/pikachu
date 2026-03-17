import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { generateQuiz, generateMotivationalMessage } from '../../services/gemini';
import { awardPoints } from '../../services/gamification';
import { speakMessage } from '../../services/voice';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { QuizQuestion } from '../../types';
import toast from 'react-hot-toast';

export const QuizView = () => {
  const { subject } = useParams<{ subject: string }>();
  const { user, fetchProfile, voiceEnabled } = useStore();
  const navigate = useNavigate();
  
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [loading, setLoading] = useState(true);
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    const loadQuiz = async () => {
      if (!subject) return;
      setLoading(true);
      const q = await generateQuiz(subject, 'General Knowledge');
      if (q.length > 0) {
        setQuestions(q);
      } else {
        toast.error('Failed to generate quiz. Try again.');
        navigate(-1);
      }
      setLoading(false);
    };
    loadQuiz();
  }, [subject, navigate]);

  const handleAnswer = (index: number) => {
    if (selectedOption !== null) return; // Prevent multiple clicks
    
    setSelectedOption(index);
    setShowExplanation(true);
    
    if (index === questions[currentIndex].correctIndex) {
      setScore(s => s + 10);
      // Play success sound or animation here
    }
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(c => c + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    if (!user) return;
    setQuizFinished(true);
    
    let totalPoints = score;
    // Bonus for completing
    totalPoints += 50;
    // Perfect score bonus
    if (score === questions.length * 10) {
      totalPoints += 100;
    }

    const result = await awardPoints(user.id, totalPoints);
    if (result) {
      await fetchProfile(user.id);
      
      const msg = await generateMotivationalMessage(
        user.display_name,
        result.newBadge,
        `scored ${score} in ${subject} quiz and earned ${totalPoints} XP`
      );
      
      toast.success(msg, { duration: 5000 });
      if (voiceEnabled) speakMessage(msg);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#0a0a1a]">
        <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mb-4" />
        <p className="text-purple-400 font-bold animate-pulse">Spark AI is generating your challenge...</p>
      </div>
    );
  }

  if (quizFinished) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#0a0a1a]">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-md text-center"
        >
          <div className="text-6xl mb-6">ðŸ†</div>
          <h1 className="text-4xl font-black text-white mb-2">Quiz Complete!</h1>
          <p className="text-slate-400 mb-8">You scored {score} / {questions.length * 10}</p>
          
          <Card className="bg-gradient-to-br from-purple-900/50 to-slate-900 p-6 mb-8">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-xs text-slate-400 uppercase font-bold">Base XP</p>
                <p className="text-2xl font-black text-green-400">+{score}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-bold">Bonus XP</p>
                <p className="text-2xl font-black text-yellow-400">+{score === questions.length * 10 ? 150 : 50}</p>
              </div>
            </div>
          </Card>

          <Button onClick={() => navigate('/')} className="w-full" size="lg">
            Return to Arena
          </Button>
        </motion.div>
      </div>
    );
  }

  const currentQ = questions[currentIndex];

  return (
    <div className="min-h-screen flex flex-col p-6 bg-[#0a0a1a]">
      <header className="flex justify-between items-center mb-8 pt-4">
        <div className="text-sm font-bold text-slate-400 uppercase tracking-wider">
          Question {currentIndex + 1} / {questions.length}
        </div>
        <div className="bg-purple-900/50 text-purple-300 px-4 py-1 rounded-full font-bold text-sm border border-purple-500/30">
          Score: {score}
        </div>
      </header>

      <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -50, opacity: 0 }}
            className="w-full"
          >
            <h2 className="text-2xl font-bold text-white mb-8 leading-snug">
              {currentQ.question}
            </h2>

            <div className="space-y-3">
              {currentQ.options.map((option, idx) => {
                let btnStyle = "bg-slate-800/50 border-white/10 hover:bg-slate-800 text-slate-200";
                
                if (showExplanation) {
                  if (idx === currentQ.correctIndex) {
                    btnStyle = "bg-green-500/20 border-green-500 text-green-400";
                  } else if (idx === selectedOption) {
                    btnStyle = "bg-red-500/20 border-red-500 text-red-400";
                  } else {
                    btnStyle = "bg-slate-800/20 border-white/5 text-slate-500 opacity-50";
                  }
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleAnswer(idx)}
                    disabled={showExplanation}
                    className={`w-full p-4 rounded-xl border-2 text-left font-medium transition-all ${btnStyle}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {showExplanation && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6"
              >
                <Card className="bg-slate-800/80 border-purple-500/30 p-4">
                  <p className="text-sm text-slate-300">
                    <span className="font-bold text-purple-400 mr-2">Spark says:</span>
                    {currentQ.explanation}
                  </p>
                </Card>
                <Button onClick={nextQuestion} className="w-full mt-6" size="lg">
                  {currentIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                </Button>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
