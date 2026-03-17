import { BadgeTier, UserProfile } from '../types';
import { supabase } from './supabase';

export const calculateBadge = (points: number): BadgeTier => {
  if (points >= 5000) return 'God_of_Logics';
  if (points >= 2000) return 'Comp_Master';
  if (points >= 500) return 'Tech_Burner';
  return 'Tech_Teen';
};

export const awardPoints = async (userId: string, pointsToAdd: number) => {
  try {
    const { data: user, error: fetchError } = await supabase
      .from('profiles')
      .select('points, weekly_points, monthly_points')
      .eq('id', userId)
      .single();

    if (fetchError || !user) throw fetchError;

    const newPoints = user.points + pointsToAdd;
    const newBadge = calculateBadge(newPoints);

    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        points: newPoints,
        weekly_points: user.weekly_points + pointsToAdd,
        monthly_points: user.monthly_points + pointsToAdd,
        badge: newBadge,
      })
      .eq('id', userId);

    if (updateError) throw updateError;
    
    return { newPoints, newBadge };
  } catch (error) {
    console.error('Error awarding points:', error);
    return null;
  }
};

export const updateStreak = async (userId: string) => {
  try {
    const { data: user, error: fetchError } = await supabase
      .from('profiles')
      .select('streak, last_active_date')
      .eq('id', userId)
      .single();

    if (fetchError || !user) throw fetchError;

    const now = new Date();
    const lastActive = user.last_active_date ? new Date(user.last_active_date) : null;
    
    let newStreak = user.streak;
    let pointsToAdd = 0;

    if (!lastActive) {
      newStreak = 1;
      pointsToAdd = 20;
    } else {
      const diffTime = Math.abs(now.getTime() - lastActive.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        // Logged in today after yesterday
        newStreak += 1;
        pointsToAdd = 20;
      } else if (diffDays > 1) {
        // Gap of 2+ days
        newStreak = 1;
        pointsToAdd = 20;
      }
      // If diffDays === 0 (same day), no change
    }

    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        streak: newStreak,
        last_active_date: now.toISOString(),
      })
      .eq('id', userId);

    if (updateError) throw updateError;

    if (pointsToAdd > 0) {
      await awardPoints(userId, pointsToAdd);
    }

    return newStreak;
  } catch (error) {
    console.error('Error updating streak:', error);
    return null;
  }
};
