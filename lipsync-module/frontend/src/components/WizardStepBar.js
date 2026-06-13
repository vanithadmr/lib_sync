import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const STEPS = [
  { number: 1, label: 'Basic Info' },
  { number: 2, label: 'Appearance' },
  { number: 3, label: 'Voice' },
  { number: 4, label: 'Lip Sync' },
  { number: 5, label: 'Train AI' },
  { number: 6, label: 'Preview' },
];

export default function WizardStepBar({ activeStep }) {
  return (
    <View style={styles.grid}>
      {STEPS.map((step) => {
        const isActive = step.number === activeStep;
        return (
          <View
            key={step.number}
            style={[styles.card, isActive && styles.cardActive]}
          >
            <View style={[styles.iconCircle, isActive && styles.iconCircleActive]} />
            <View>
              <Text style={styles.stepLabel}>Step {step.number}</Text>
              <Text style={[styles.stepTitle, isActive && styles.stepTitleActive]}>
                {step.label}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  card: {
    width: '32%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
  },
  cardActive: {
    backgroundColor: '#FCE4EC',
    borderWidth: 1,
    borderColor: '#E91E63',
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E0E0E0',
    marginRight: 8,
  },
  iconCircleActive: {
    backgroundColor: '#F8BBD0',
  },
  stepLabel: {
    fontSize: 11,
    color: '#999',
  },
  stepTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
  },
  stepTitleActive: {
    color: '#E91E63',
  },
});
