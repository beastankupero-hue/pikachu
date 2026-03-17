export type BadgeTier = 'Tech_Teen' | 'Tech_Burner' | 'Comp_Master' | 'God_of_Logics';

export interface UserProfile {
  id: string; // Matches auth.users.id
  display_name: string;
  email: string;
  photo_url: string;
  badge: BadgeTier;
  points: number;
  weekly_points: number;
  monthly_points: number;
  streak: number;
  last_active_date: string; // ISO string
  is_premium: boolean;
  subjects: string[];
  avatar: string;
  total_duels: number;
  duel_wins: number;
  grade: string;
  onboarding_complete: boolean;
  gemini_calls_today: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type DuelStatus = 'pending' | 'accepted' | 'active' | 'completed';

export interface Duel {
  id: string;
  challenger_id: string;
  opponent_id: string;
  subject: string;
  status: DuelStatus;
  questions: QuizQuestion[];
  answers: {
    [userId: string]: {
      answers: number[];
      score: number;
      completedAt: string | null;
    };
  };
  winner_id: string | null;
  created_at: string;
}
