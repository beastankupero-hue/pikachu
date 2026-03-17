import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { useStore } from '../store/useStore';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const GRADES = ['8th', '9th', '10th', '11th', '12th'];
const SUBJECTS = ['Maths', 'Science', 'Computer', 'English'];
const AVATARS = ['ð¾', 'ð¤', 'ð§ââï¸', 'ð¦¸ââï¸', 'ð®', 'ð'];

export const Onboarding = () => {
  const { user, fetchProfile } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    displayName: '',
    grade: '',
    subjects: [] as string[],
    avatar: AVATARS[0]
  });

  useEffect(() => {
    if (user?.onboarding_complete) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleSubjectToggle = (subject: string) => {
    setFormData(prev => ({
      ...prev,
      subjects: prev.subjects.includes(subject)
        ? prev.subjects.filter(s => s !== subject)
        : [...prev.subjects, subject]
    }));
  };

  const handleComplete = async () => {
    if (!user) return;
    setLoading(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          display_name: formData.displayName,
          grade: formData.grade,
          subjects: formData.subjects,
          avatar: formData.avatar,
          onboarding_complete: true
        })
        .eq('id', user.id);

      if (error) throw error;
      
      await fetchProfile(user.id);
      toast.success('Welcome to the Arena!');
      navigate('/');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-between items-center">
          <div className="flex space-x-2">
            {[1, 2, 3].map(i => (
              <div 
                key={i} 
                className={`h-2 w-12 rounded-full transition-colors ${i <= step ? 'bg-purple-500' : 'bg-slate-800'}`}
              />
            ))}
          </div>
          <span className="text-slate-400 text-sm font-medium">Step {step} of 3</span>
        </div>

        <Card className="min-h-[400px] flex flex-col justify-between">
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <h2 className="text-2xl font-bold mb-6">Create your Player Profile</h2>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Gamer Tag (Display Name)</label>
                  <Input 
                    value={formData.displayName}
                    onChange={(e) => setFormData(prev => ({ ...prev, displayName: e.target.value }))}
                    placeholder="e.g. CodeNinja99"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Choose your Avatar</label>
                  <div className="grid grid-cols-3 gap-4">
                    {AVATARS.map(avatar => (
                      <button
                        key={avatar}
                        onClick={() => setFormData(prev => ({ ...prev, avatar }))}
                        className={`text-4xl p-4 rounded-xl border-2 transition-all ${
                          formData.avatar === avatar 
                            ? 'border-purple-500 bg-purple-500/20 scale-110' 
                            : 'border-slate-800 bg-slate-800/50 hover:border-slate-600'
                        }`}
                      >
                        {avatar}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <h2 className="text-2xl font-bold mb-6">What's your current level?</h2>
              <div className="grid grid-cols-2 gap-4">
                {GRADES.map(grade => (
                  <button
                    key={grade}
                    onClick={() => setFormData(prev => ({ ...prev, grade }))}
                    className={`p-4 rounded-xl border-2 font-bold text-lg transition-all ${
                      formData.grade === grade 
                        ? 'border-purple-500 bg-purple-500/20 text-purple-400' 
                        : 'border-slate-800 bg-slate-800/50 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {grade} Grade
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <h2 className="text-2xl font-bold mb-6">Select your arenas</h2>
              <p className="text-slate-400 mb-6">Choose the subjects you want to master.</p>
              <div className="space-y-4">
                {SUBJECTS.map(subject => (
                  <button
                    key={subject}
                    onClick={() => handleSubjectToggle(subject)}
                    className={`w-full p-4 rounded-xl border-2 font-bold text-lg text-left transition-all flex justify-between items-center ${
                      formData.subjects.includes(subject)
                        ? 'border-purple-500 bg-purple-500/20 text-purple-400' 
                        : 'border-slate-800 bg-slate-800/50 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {subject}
                    {formData.subjects.includes(subject) && (
                      <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center text-white text-sm">â</div>
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          <div className="mt-8 flex justify-between">
            {step > 1 ? (
              <Button variant="ghost" onClick={() => setStep(s => s - 1)}>Back</Button>
            ) : <div />}
            
            {step < 3 ? (
              <Button 
                onClick={() => setStep(s => s + 1)}
                disabled={(step === 1 && !formData.displayName) || (step === 2 && !formData.grade)}
              >
                Next
              </Button>
            ) : (
              <Button 
                onClick={handleComplete} 
                isLoading={loading}
                disabled={formData.subjects.length === 0}
              >
                Enter Arena
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
