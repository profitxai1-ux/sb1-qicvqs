import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { TrendingUp, Calendar, Eye, Coins } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useUserData } from '@/hooks/useUserData';

interface AdEvent {
  id: string;
  ad_id: string;
  verified: boolean;
  timestamp: string;
}

export default function StatsScreen() {
  const { userData, loading } = useUserData();
  const [adEvents, setAdEvents] = useState<AdEvent[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  useEffect(() => {
    fetchAdEvents();
  }, []);

  const fetchAdEvents = async () => {
    if (!userData) return;

    try {
      const { data, error } = await supabase
        .from('ad_events')
        .select('*')
        .eq('user_id', userData.id)
        .order('timestamp', { ascending: false })
        .limit(50);

      if (error) throw error;
      setAdEvents(data || []);
    } catch (error) {
      console.error('Error fetching ad events:', error);
    } finally {
      setLoadingEvents(false);
    }
  };

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const eventTime = new Date(timestamp);
    const diff = now.getTime() - eventTime.getTime();
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  const todayEvents = adEvents.filter(event => {
    const eventDate = new Date(event.timestamp).toDateString();
    const today = new Date().toDateString();
    return eventDate === today;
  });

  const verifiedEvents = adEvents.filter(event => event.verified);

  if (loading || loadingEvents) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFD700" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <Text style={styles.title}>Statistics</Text>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Coins size={24} color="#FFD700" />
            <Text style={styles.statValue}>
              {userData ? userData.coins_balance : 0}
            </Text>
            <Text style={styles.statLabel}>Total Coins</Text>
          </View>

          <View style={styles.statCard}>
            <Calendar size={24} color="#4CAF50" />
            <Text style={styles.statValue}>
              {userData ? userData.daily_ad_count : 0}
            </Text>
            <Text style={styles.statLabel}>Today's Ads</Text>
          </View>

          <View style={styles.statCard}>
            <Eye size={24} color="#2196F3" />
            <Text style={styles.statValue}>
              {verifiedEvents.length}
            </Text>
            <Text style={styles.statLabel}>Total Verified</Text>
          </View>

          <View style={styles.statCard}>
            <TrendingUp size={24} color="#FF9800" />
            <Text style={styles.statValue}>
              {todayEvents.length}
            </Text>
            <Text style={styles.statLabel}>Today's Total</Text>
          </View>
        </View>

        <View style={styles.recentActivity}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          
          {adEvents.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No activity yet</Text>
              <Text style={styles.emptySubtext}>Watch your first ad to see stats here</Text>
            </View>
          ) : (
            adEvents.slice(0, 10).map((event) => (
              <View key={event.id} style={styles.activityItem}>
                <View style={styles.activityIcon}>
                  {event.verified ? (
                    <Coins size={16} color="#4CAF50" />
                  ) : (
                    <Eye size={16} color="#F44336" />
                  )}
                </View>
                <View style={styles.activityDetails}>
                  <Text style={styles.activityTitle}>
                    Ad {event.verified ? 'Verified' : 'Failed'}
                  </Text>
                  <Text style={styles.activityTime}>
                    {getTimeAgo(event.timestamp)}
                  </Text>
                </View>
                <Text style={[
                  styles.activityReward,
                  { color: event.verified ? '#4CAF50' : '#F44336' }
                ]}>
                  {event.verified ? '+1' : '0'} coins
                </Text>
              </View>
            ))
          )}
        </View>

        <View style={styles.progressSection}>
          <Text style={styles.sectionTitle}>Daily Progress</Text>
          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressText}>
                {userData ? userData.daily_ad_count : 0} / 100,000 ads
              </Text>
              <Text style={styles.progressPercentage}>
                {userData ? ((userData.daily_ad_count / 100000) * 100).toFixed(1) : 0}%
              </Text>
            </View>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill,
                  { 
                    width: `${userData ? (userData.daily_ad_count / 100000) * 100 : 0}%`
                  }
                ]}
              />
            </View>
          </View>
        </View>
      </ScrollView>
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 50,
    marginBottom: 30,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#1C1C1E',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 15,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 10,
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 14,
    color: '#8E8E93',
  },
  recentActivity: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 5,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#8E8E93',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    padding: 15,
    borderRadius: 12,
    marginBottom: 8,
  },
  activityIcon: {
    width: 32,
    height: 32,
    backgroundColor: '#2C2C2E',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  activityDetails: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 2,
  },
  activityTime: {
    fontSize: 12,
    color: '#8E8E93',
  },
  activityReward: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressSection: {
    marginBottom: 20,
  },
  progressCard: {
    backgroundColor: '#1C1C1E',
    padding: 20,
    borderRadius: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressText: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  progressPercentage: {
    fontSize: 14,
    color: '#FFD700',
    fontWeight: '600',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#2C2C2E',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFD700',
    borderRadius: 4,
  },
});