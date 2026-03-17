/*
  # Create LearnArena Initial Schema

  ## New Tables
  
  ### profiles
  - `id` (uuid, primary key) - References auth.users.id
  - `display_name` (text) - User's display name
  - `email` (text) - User's email
  - `photo_url` (text) - Profile photo URL
  - `badge` (text) - User's badge tier (Tech_Teen, Tech_Burner, Comp_Master, God_of_Logics)
  - `points` (integer) - Total XP points
  - `weekly_points` (integer) - Weekly XP points
  - `monthly_points` (integer) - Monthly XP points
  - `streak` (integer) - Daily login streak
  - `last_active_date` (timestamptz) - Last active date for streak tracking
  - `is_premium` (boolean) - Premium status
  - `subjects` (text[]) - Array of subjects user is learning
  - `avatar` (text) - Avatar emoji/identifier
  - `total_duels` (integer) - Total number of duels participated
  - `duel_wins` (integer) - Number of duels won
  - `grade` (text) - User's grade level
  - `onboarding_complete` (boolean) - Onboarding completion status
  - `gemini_calls_today` (integer) - Gemini API call count for rate limiting

  ### duels
  - `id` (uuid, primary key) - Duel identifier
  - `challenger_id` (uuid) - References profiles.id
  - `opponent_id` (uuid) - References profiles.id
  - `subject` (text) - Subject of the duel
  - `status` (text) - Duel status (pending, accepted, active, completed)
  - `questions` (jsonb) - Array of quiz questions
  - `answers` (jsonb) - Object mapping user IDs to their answers and scores
  - `winner_id` (uuid) - References profiles.id for the winner
  - `created_at` (timestamptz) - Timestamp of duel creation

  ## Security
  
  RLS is disabled for MVP to ensure immediate functionality
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  display_name TEXT,
  email TEXT,
  photo_url TEXT,
  badge TEXT DEFAULT 'Tech_Teen',
  points INTEGER DEFAULT 0,
  weekly_points INTEGER DEFAULT 0,
  monthly_points INTEGER DEFAULT 0,
  streak INTEGER DEFAULT 0,
  last_active_date TIMESTAMPTZ,
  is_premium BOOLEAN DEFAULT false,
  subjects TEXT[] DEFAULT '{}',
  avatar TEXT DEFAULT '🎮',
  total_duels INTEGER DEFAULT 0,
  duel_wins INTEGER DEFAULT 0,
  grade TEXT,
  onboarding_complete BOOLEAN DEFAULT false,
  gemini_calls_today INTEGER DEFAULT 0
);

-- Create duels table
CREATE TABLE IF NOT EXISTS duels (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  challenger_id UUID REFERENCES profiles(id),
  opponent_id UUID REFERENCES profiles(id),
  subject TEXT,
  status TEXT DEFAULT 'pending',
  questions JSONB DEFAULT '[]',
  answers JSONB DEFAULT '{}',
  winner_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Disable RLS for MVP to ensure it works immediately
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE duels DISABLE ROW LEVEL SECURITY;