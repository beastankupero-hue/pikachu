import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { generateTutorResponse, generateQuiz } from '../../services/gemini';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainCircuit, Send, ArrowLeft, Play } from 'lucide-react';
import toast from 'react-hot-toast';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'tutor';
}

export const TutorChat = () => {
  const { subject } = useParams<{ subject: string }>();
  const { user } = useStore();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: `Namaste ${user?.display_name}! I'm Tejash, your AI tutor for ${subject}. What do you want to learn today?`, sender: 'tutor' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !subject) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { id: Date.now().toString(), text: userMsg, sender: 'user' }]);
    setLoading(true);

    try {
      const response = await generateTutorResponse(subject, userMsg);
      setMessages(prev => [...prev, { id: Date.now().toString(), text: response, sender: 'tutor' }]);
    } catch (error) {
      toast.error('Tejash is taking a break. Try again later!');
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = () => {
    navigate(`/quiz/${subject}`);
  };

  return (
    <div className="flex flex-col h-screen bg-[#0a0a1a]">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b border-white/10 bg-slate-900/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" className="px-2" onClick={() => navigate('/')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-white leading-tight">Tejash AI</h2>
              <p className="text-xs text-purple-400">{subject} Tutor</p>
            </div>
          </div>
        </div>
        <Button size="sm" onClick={startQuiz} className="bg-gradient-to-r from-purple-600 to-blue-600">
          <Play className="w-4 h-4 mr-1" /> Quiz
        </Button>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-24">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl p-3 text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-purple-600 text-white rounded-tr-none'
                    : 'bg-slate-800 text-slate-200 rounded-tl-none border border-white/5'
                }`}
              >
                {msg.text}
              </div>
            </motion.div>
          ))}
          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
              <div className="bg-slate-800 rounded-2xl rounded-tl-none p-4 border border-white/5 flex space-x-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#0a0a1a] via-[#0a0a1a] to-transparent pb-safe">
        <form onSubmit={handleSend} className="max-w-md mx-auto flex space-x-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Tejash a question..."
            className="flex-1 bg-slate-900/90 border-white/10"
            disabled={loading}
          />
          <Button type="submit" disabled={!input.trim() || loading} className="px-4">
            <Send className="w-5 h-5" />
          </Button>
        </form>
      </div>
    </div>
  );
};
