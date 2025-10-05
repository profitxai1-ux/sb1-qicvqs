import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import NetInfo from '@react-native-community/netinfo';
import { Play, Wifi, WifiOff, Coins } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useUserData } from '@/hooks/useUserData';
import { ProgressBar } from '@/components/ProgressBar';

const DAILY_AD_LIMIT = 100000;

export default function EarnScreen() {
  const { userData, refreshUserData, loading } = useUserData();
  const [isConnected, setIsConnected] = useState(true);
  const [isWatchingAd, setIsWatchingAd] = useState(false);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected && state.isInternetReachable);
    });

    return () => unsubscribe();
  }, []);

  const checkDailyReset = async () => {
    if (!userData) return;

    const today = new Date().toDateString();
    const lastResetDate = userData.last_ad_reset_date 
      ? new Date(userData.last_ad_reset_date).toDateString()
      : null;

    if (lastResetDate !== today) {
      await supabase
        .from('users')
        .update({
          daily_ad_count: 0,
          last_ad_reset_date: new Date().toISOString(),
        })
        .eq('id', userData.id);
      
      await refreshUserData();
    }
  };

  const watchAd = async () => {
    if (!isConnected) {
      Alert.alert('No Internet', 'Please check your internet connection');
      return;
    }

    if (!userData) return;

    await checkDailyReset();

    if (userData.daily_ad_count >= DAILY_AD_LIMIT) {
      Alert.alert('Daily Limit Reached', `You've reached the maximum of ${DAILY_AD_LIMIT} ads per day`);
      return;
    }

    setIsWatchingAd(true);

    // Simulate ad watching (in real app, integrate with AdMob)
    try {
      // Check internet connection again before showing ad
      const netInfo = await NetInfo.fetch();
      if (!netInfo.isConnected || !netInfo.isInternetReachable) {
        Alert.alert('Connection Lost', 'Internet connection lost, ad canceled');
        return;
      }

      // Simulate ad loading and watching (replace with actual AdMob integration)
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Check internet connection after ad completion
      const netInfoAfter = await NetInfo.fetch();
      if (!netInfoAfter.isConnected || !netInfoAfter.isInternetReachable) {
        Alert.alert('Connection Lost', 'Internet connection lost during ad, no reward given');
        return;
      }

      // Call server to verify ad completion
      const adVerificationResponse = await fetch('/api/verify-ad', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userData.id,
          adId: `ad_${Date.now()}`,
          timestamp: new Date().toISOString(),
        }),
      });

      const verification = await adVerificationResponse.json();

      if (verification.verified) {
        // Update user balance and ad count
        await supabase
          .from('users')
          .update({
            coins_balance: userData.coins_balance + 1,
            daily_ad_count: userData.daily_ad_count + 1,
          })
          .eq('id', userData.id);

        // Record ad event
        await supabase
          .from('ad_events')
          .insert({
            user_id: userData.id,
            ad_id: `ad_${Date.now()}`,
            verified: true,
            timestamp: new Date().toISOString(),
          });

        await refreshUserData();
        Alert.alert('Reward Earned!', '1 coin added to your balance');
      } else {
        Alert.alert('Verification Failed', 'Ad verification failed, no reward given');
      }
    } catch (error) {
      console.error('Error watching ad:', error);
      Alert.alert('Error', 'Something went wrong, please try again');
    } finally {
      setIsWatchingAd(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFD700" />
      </View>
    );
  }

  const progressPercentage = userData 
    ? (userData.daily_ad_count / DAILY_AD_LIMIT) * 100
    : 0;

  const canWatchAd = userData && userData.daily_ad_count < DAILY_AD_LIMIT && isConnected;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <View style={styles.header}>
        <View style={styles.connectionStatus}>
          {isConnected ? (
            <Wifi size={20} color="#4CAF50" />
          ) : (
            <WifiOff size={20} color="#F44336" />
          )}
          <Text style={[
            styles.connectionText,
            { color: isConnected ? '#4CAF50' : '#F44336' }
          ]}>
            {isConnected ? 'Connected' : 'No Internet'}
          </Text>
        </View>
      </View>

      <View style={styles.balanceContainer}>
        <Coins size={32} color="#FFD700" />
        <Text style={styles.balanceText}>
          {userData ? userData.coins_balance : 0} coins
        </Text>
        <Text style={styles.balanceSubtext}>
          = ₹{userData ? userData.coins_balance : 0}
        </Text>
      </View>

      <View style={styles.progressContainer}>
        <Text style={styles.progressTitle}>Daily Progress</Text>
        <Text style={styles.progressText}>
          {userData ? userData.daily_ad_count : 0} / {DAILY_AD_LIMIT} ads watched
        </Text>
        <ProgressBar 
          progress={progressPercentage}
          color="#FFD700"
          backgroundColor="#2C2C2E"
        />
      </View>

      <TouchableOpacity
        style={[
          styles.watchAdButton,
          !canWatchAd && styles.watchAdButtonDisabled
        ]}
        onPress={watchAd}
        disabled={!canWatchAd || isWatchingAd}
      >
        {isWatchingAd ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <>
            <Play size={24} color="#FFFFFF" />
            <Text style={styles.watchAdButtonText}>
              {!isConnected 
                ? 'No Internet' 
                : userData && userData.daily_ad_count >= DAILY_AD_LIMIT 
                  ? 'Daily Limit Reached'
                  : 'Watch Ad to Earn 1 Coin'
              }
            </Text>
          </>
        )}
      </TouchableOpacity>

      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>
          • 1 ad = 1 coin = ₹1{'\n'}
          • Maximum {DAILY_AD_LIMIT.toLocaleString()} ads per day{'\n'}
          • Internet required for all ads{'\n'}
          • Rewards verified server-side
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  header: {
    alignItems: 'flex-end',
    marginBottom: 30,
    marginTop: 50,
  },
  connectionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  connectionText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
  },
  balanceContainer: {
    alignItems: 'center',
    marginBottom: 40,
    padding: 30,
    backgroundColor: '#1C1C1E',
    borderRadius: 20,
  },
  balanceText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 10,
  },
  balanceSubtext: {
    fontSize: 18,
    color: '#8E8E93',
    marginTop: 5,
  },
  progressContainer: {
    marginBottom: 40,
    padding: 20,
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  progressText: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 15,
  },
  watchAdButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFD700',
    padding: 20,
    borderRadius: 16,
    marginBottom: 30,
  },
  watchAdButtonDisabled: {
    backgroundColor: '#2C2C2E',
  },
  watchAdButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 10,
  },
  infoContainer: {
    padding: 20,
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
  },
  infoText: {
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 20,
  },
});