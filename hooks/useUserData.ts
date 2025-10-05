import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface UserData {
  id: string;
  coins_balance: number;
  daily_ad_count: number;
  last_ad_reset_date: string | null;
  created_at: string;
}

export function useUserData() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserData = async () => {
    try {
      // In a real app, you'd get the user ID from authentication
      // For now, we'll use a mock user ID or create a new user
      const mockUserId = 'user_123';
      
      // First try to fetch the user
      let { data: users, error: fetchError } = await supabase
      let { data: users, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('id', mockUserId);
      let user = users && users.length > 0 ? users[0] : null;

      let user = users && users.length > 0 ? users[0] : null;

      if (!user) {
        // User doesn't exist, create new user
        const { data: newUsers, error: createError } = await supabase
          .from('users')
          .insert({
            id: mockUserId,
            coins_balance: 0,
            daily_ad_count: 0,
            last_ad_reset_date: new Date().toISOString(),
          })
          .select();
        if (createError) {
          console.error('Error creating user:', createError);
          // If creation fails, try to fetch again in case user was created by another process
          const { data: retryUsers } = await supabase
            .from('users')
            .select('*')
            .eq('id', mockUserId);
          user = retryUsers && retryUsers.length > 0 ? retryUsers[0] : null;
        } else {
          user = newUsers && newUsers.length > 0 ? newUsers[0] : null;
        }
        if (createError) {
          console.error('Error creating user:', createError);
          // If creation fails, try to fetch again in case user was created by another process
          const { data: retryUsers } = await supabase
            .from('users')
            .select('*')
            .eq('id', mockUserId);
          user = retryUsers && retryUsers.length > 0 ? retryUsers[0] : null;
        } else {
          user = newUsers && newUsers.length > 0 ? newUsers[0] : null;
        }
      }

      if (fetchError && fetchError.code !== 'PGRST116') {
        console.error('Error fetching user:', fetchError);
      }

      setUserData(user);
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshUserData = async () => {
    await fetchUserData();
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  return { userData, loading, refreshUserData };
}