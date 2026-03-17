import { create } from 'zustand';
import { UserProfile } from '../types';
import { supabase } from '../services/supabase';
import toast from 'react-hot-toast';

interface StoreState {
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  voiceEnabled: boolean;
  setVoiceEnabled: (enabled: boolean) => void;
  dbError: string | null;
  setDbError: (error: string | null) => void;
  fetchProfile: (userId: string) => Promise<boolean>;
}

export const useStore = create<StoreState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  isLoading: true,
  setIsLoading: (loading) => set({ isLoading: loading }),
  voiceEnabled: true,
  setVoiceEnabled: (enabled) => set({ voiceEnabled: enabled }),
  dbError: null,
  setDbError: (error) => set({ dbError: error }),
  fetchProfile: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
        
      if (error) {
        console.error('Supabase error fetching profile:', error);
        if (error.code === '42P01') {
          set({ dbError: 'The "profiles" table does not exist in your Supabase database.' });
        } else if (error.code === 'PGRST116') {
          // Profile missing, try to create it
          const { data: userData } = await supabase.auth.getUser();
          if (userData.user) {
            const { error: insertError } = await supabase.from('profiles').insert([{
              id: userId,
              email: userData.user.email,
              display_name: userData.user.email?.split('@')[0] || 'Player',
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
            }]);
            
            if (insertError) {
              if (insertError.code === '42P01') {
                set({ dbError: 'The "profiles" table does not exist in your Supabase database.' });
              }
              return false;
            }
            
            // Retry fetch
            const { data: retryData } = await supabase.from('profiles').select('*').eq('id', userId).single();
            if (retryData) {
              set({ user: retryData as UserProfile, dbError: null });
              return true;
            }
          }
        }
        return false;
      }
      
      if (data) {
        set({ user: data as UserProfile, dbError: null });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error fetching profile:', error);
      return false;
    }
  }
}));
