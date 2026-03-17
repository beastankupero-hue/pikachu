import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { supabase } from './services/supabase';
import { useStore } from './store/useStore';
import { updateStreak } from './services/gamification';

import { Layout } from './components/Layout';
import { Card } from './components/ui/Card';
import { Button } from './components/ui/Button';

const DatabaseSetupError = ({ error }: { error: string }) => {
  const handleSignOut = () => {
    supabase.auth.signOut();
    window.location.reload();
  };

  const sqlScript = `-- Create profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  display_name TEXT,
  email TEXT,
  photo_url TEXT,
  badge TEXT,
  points INTEGER DEFAULT 0,
  weekly_points INTEGER DEFAULT 0,
  monthly_points INTEGER DEFAULT 0,
  streak INTEGER DEFAULT 0,
  last_active_date TIMESTAMPTZ,
  is_premium BOOLEAN DEFAULT false,
  subjects TEXT[] DEFAULT '{}',
  avatar TEXT,
  total_duels INTEGER DEFAULT 0,
  duel_wins INTEGER DEFAULT 0,
  grade TEXT,
  onboarding_complete BOOLEAN DEFAULT false,
  gemini_calls_today INTEGER DEFAULT 0
);

-- Create duels table
CREATE TABLE duels (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  challenger_id UUID REFERENCES profiles(id),
  opponent_id UUID REFERENCES profiles(id),
  subject TEXT,
  status TEXT,
  questions JSONB,
  answers JSONB,
  winner_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Disable RLS for MVP to ensure it works immediately
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE duels DISABLE ROW LEVEL SECURITY;`;

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#0a0a1a]">
      <Card className="max-w-lg w-full p-8 border-red-500/30 bg-red-950/20">
        <h2 className="text-2xl font-bold text-red-400 mb-4">Database Setup Required</h2>
        <p className="text-slate-300 mb-4">{error}</p>
        <p className="text-slate-300 mb-4">
          Please run the following SQL in your Supabase SQL Editor to create the required tables:
        </p>
        <pre className="bg-slate-900 p-4 rounded-xl text-xs text-slate-300 overflow-x-auto mb-6 border border-white/10">
          {sqlScript}
        </pre>
        <Button onClick={handleSignOut} variant="outline" className="w-full">
          Sign Out & Try Again
        </Button>
      </Card>
    </div>
  );
};
import { Auth } from './pages/Auth';
import { Onboarding } from './pages/Onboarding';
import { Home } from './pages/Home';
import { DuelLobby } from './features/duel/DuelLobby';
import { ActiveDuel } from './features/duel/ActiveDuel';
import { Leaderboard } from './pages/Leaderboard';
import { Profile } from './pages/Profile';
import { AI } from './pages/AI';
import { TutorChat } from './features/tutor/TutorChat';
import { QuizView } from './features/tutor/QuizView';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useStore();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a1a]">
        <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }
  
  if (!user) return <Navigate to="/auth" replace />;
  if (!user.onboarding_complete && window.location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }
  
  return <>{children}</>;
};

export default function App() {
  const { setUser, fetchProfile, setIsLoading, dbError } = useStore();

  useEffect(() => {
    const initAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        await fetchProfile(session.user.id);
        await updateStreak(session.user.id);
      } else {
        setUser(null);
      }
      setIsLoading(false);
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        await fetchProfile(session.user.id);
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile, setUser, setIsLoading]);

  if (dbError) {
    return <DatabaseSetupError error={dbError} />;
  }

  return (
    <Router>
      <Toaster 
        position="top-center"
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#fff',
            borderRadius: '16px',
            border: '1px solid rgba(124, 58, 237, 0.2)',
          },
        }}
      />
      <Routes>
        <Route path="/auth" element={<Auth />} />
        
        <Route element={<Layout />}>
          <Route path="/onboarding" element={
            <ProtectedRoute><Onboarding /></ProtectedRoute>
          } />
          <Route path="/" element={
            <ProtectedRoute><Home /></ProtectedRoute>
          } />
          <Route path="/duel" element={
            <ProtectedRoute><DuelLobby /></ProtectedRoute>
          } />
          <Route path="/duel/:duelId" element={
            <ProtectedRoute><ActiveDuel /></ProtectedRoute>
          } />
          <Route path="/ai" element={
            <ProtectedRoute><AI /></ProtectedRoute>
          } />
          <Route path="/leaderboard" element={
            <ProtectedRoute><Leaderboard /></ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute><Profile /></ProtectedRoute>
          } />
          <Route path="/tutor/:subject" element={
            <ProtectedRoute><TutorChat /></ProtectedRoute>
          } />
          <Route path="/quiz/:subject" element={
            <ProtectedRoute><QuizView /></ProtectedRoute>
          } />
        </Route>
      </Routes>
    </Router>
  );
}
