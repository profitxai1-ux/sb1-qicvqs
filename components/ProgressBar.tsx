import React from 'react';
import { View, StyleSheet } from 'react-native';

interface ProgressBarProps {
  progress: number; // 0-100
  color?: string;
  backgroundColor?: string;
  height?: number;
}

export function ProgressBar({ 
  progress, 
  color = '#FFD700', 
  backgroundColor = '#2C2C2E',
  height = 8 
}: ProgressBarProps) {
  const clampedProgress = Math.max(0, Math.min(100, progress));

  return (
    <View style={[styles.container, { backgroundColor, height }]}>
      <View 
        style={[
          styles.progress, 
          { 
            width: `${clampedProgress}%`, 
            backgroundColor: color,
            height 
          }
        ]} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 4,
    overflow: 'hidden',
  },
  progress: {
    borderRadius: 4,
  },
});