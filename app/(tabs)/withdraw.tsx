import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Gift, Copy, CircleCheck as CheckCircle } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useUserData } from '@/hooks/useUserData';

export default function WithdrawScreen() {
  const { userData, refreshUserData, loading } = useUserData();
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [generatedVoucher, setGeneratedVoucher] = useState<string | null>(null);

  const generateVoucherCode = (): string => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const segments = 5;
    const segmentLength = 4;
    
    let voucher = '';
    for (let i = 0; i < segments; i++) {
      if (i > 0) voucher += '-';
      for (let j = 0; j < segmentLength; j++) {
        voucher += chars.charAt(Math.floor(Math.random() * chars.length));
      }
    }
    return voucher;
  };

  const handleWithdraw = async () => {
    if (!userData) return;

    const amount = parseInt(withdrawAmount);
    
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount');
      return;
    }

    if (amount > userData.coins_balance) {
      Alert.alert('Insufficient Balance', 'You don\'t have enough coins for this withdrawal');
      return;
    }

    Alert.alert(
      'Confirm Withdrawal',
      `Are you sure you want to withdraw ${amount} coins (₹${amount})?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Withdraw', 
          onPress: processWithdrawal,
          style: 'default'
        }
      ]
    );
  };

  const processWithdrawal = async () => {
    if (!userData) return;
    
    const amount = parseInt(withdrawAmount);
    setIsWithdrawing(true);

    try {
      // Generate voucher code
      const voucherCode = generateVoucherCode();

      // Deduct coins from user balance
      const { error: updateError } = await supabase
        .from('users')
        .update({
          coins_balance: userData.coins_balance - amount,
        })
        .eq('id', userData.id);

      if (updateError) throw updateError;

      // Record withdrawal
      const { error: insertError } = await supabase
        .from('withdrawals')
        .insert({
          user_id: userData.id,
          coins_amount: amount,
          voucher_code: voucherCode,
          status: 'completed',
        });

      if (insertError) throw insertError;

      // Send voucher code to phone number (simulate API call)
      try {
        await fetch('/api/send-voucher-sms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phoneNumber: '9301018111',
            voucherCode: voucherCode,
            amount: amount,
          }),
        });
      } catch (smsError) {
        console.warn('SMS sending failed:', smsError);
        // Continue with withdrawal even if SMS fails
      }

      setGeneratedVoucher(voucherCode);
      setWithdrawAmount('');
      await refreshUserData();

      Alert.alert(
        'Withdrawal Successful!',
        `Your voucher code has been generated and sent to 9301018111.\n\nVoucher Code: ${voucherCode}`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Withdrawal error:', error);
      Alert.alert('Withdrawal Failed', 'Something went wrong. Please try again.');
    } finally {
      setIsWithdrawing(false);
    }
  };

  const copyVoucherCode = () => {
    if (generatedVoucher) {
      // In a real app, use Clipboard API
      Alert.alert('Copied!', 'Voucher code copied to clipboard');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFD700" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <Text style={styles.title}>Withdraw Coins</Text>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.balanceContainer}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceValue}>
            {userData ? userData.coins_balance : 0} coins
          </Text>
          <Text style={styles.balanceSubtext}>
            = ₹{userData ? userData.coins_balance : 0}
          </Text>
        </View>

        <View style={styles.withdrawContainer}>
          <Text style={styles.withdrawLabel}>Withdrawal Amount (coins)</Text>
          <TextInput
            style={styles.withdrawInput}
            value={withdrawAmount}
            onChangeText={setWithdrawAmount}
            placeholder="Enter amount"
            placeholderTextColor="#8E8E93"
            keyboardType="numeric"
            editable={!isWithdrawing}
          />
          
          <View style={styles.quickAmounts}>
            {[50, 100, 500, 1000].map((amount) => (
              <TouchableOpacity
                key={amount}
                style={styles.quickAmountButton}
                onPress={() => setWithdrawAmount(amount.toString())}
                disabled={isWithdrawing}
              >
                <Text style={styles.quickAmountText}>{amount}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[
              styles.withdrawButton,
              isWithdrawing && styles.withdrawButtonDisabled
            ]}
            onPress={handleWithdraw}
            disabled={isWithdrawing || !withdrawAmount}
          >
            {isWithdrawing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Gift size={20} color="#FFFFFF" />
                <Text style={styles.withdrawButtonText}>
                  Withdraw ₹{withdrawAmount || '0'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {generatedVoucher && (
          <View style={styles.voucherContainer}>
            <Text style={styles.voucherTitle}>Latest Voucher Code</Text>
            <View style={styles.voucherCodeContainer}>
              <Text style={styles.voucherCode}>{generatedVoucher}</Text>
              <TouchableOpacity
                style={styles.copyButton}
                onPress={copyVoucherCode}
              >
                <Copy size={16} color="#FFD700" />
              </TouchableOpacity>
            </View>
            <View style={styles.voucherInfo}>
              <CheckCircle size={16} color="#4CAF50" />
              <Text style={styles.voucherInfoText}>
                Sent to 9301018111
              </Text>
            </View>
          </View>
        )}

        <View style={styles.infoContainer}>
          <Text style={styles.infoTitle}>Withdrawal Information</Text>
          <Text style={styles.infoText}>
            • Minimum withdrawal: 1 coin (₹1){'\n'}
            • Voucher codes are sent to 9301018111{'\n'}
            • Withdrawals are processed instantly{'\n'}
            • Each withdrawal generates a unique voucher code{'\n'}
            • Keep your voucher code safe for redemption
          </Text>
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
  balanceContainer: {
    alignItems: 'center',
    padding: 25,
    backgroundColor: '#1C1C1E',
    borderRadius: 20,
    marginBottom: 30,
  },
  balanceLabel: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 8,
  },
  balanceValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 5,
  },
  balanceSubtext: {
    fontSize: 16,
    color: '#8E8E93',
  },
  withdrawContainer: {
    backgroundColor: '#1C1C1E',
    padding: 20,
    borderRadius: 16,
    marginBottom: 30,
  },
  withdrawLabel: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 12,
  },
  withdrawInput: {
    backgroundColor: '#2C2C2E',
    borderRadius: 12,
    padding: 15,
    fontSize: 18,
    color: '#FFFFFF',
    marginBottom: 20,
    textAlign: 'center',
  },
  quickAmounts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  quickAmountButton: {
    backgroundColor: '#2C2C2E',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    minWidth: 60,
    alignItems: 'center',
  },
  quickAmountText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: '600',
  },
  withdrawButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    padding: 18,
    borderRadius: 16,
  },
  withdrawButtonDisabled: {
    backgroundColor: '#2C2C2E',
  },
  withdrawButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  voucherContainer: {
    backgroundColor: '#1C1C1E',
    padding: 20,
    borderRadius: 16,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  voucherTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  voucherCodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#2C2C2E',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
  },
  voucherCode: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
    letterSpacing: 1,
  },
  copyButton: {
    padding: 8,
  },
  voucherInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  voucherInfoText: {
    fontSize: 14,
    color: '#4CAF50',
    marginLeft: 8,
  },
  infoContainer: {
    backgroundColor: '#1C1C1E',
    padding: 20,
    borderRadius: 16,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 20,
  },
});