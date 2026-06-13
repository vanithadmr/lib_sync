import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import WizardStepBar from '../components/WizardStepBar';

// Placeholder for Step 5 - Train AI
export default function TrainAIStep({ navigation, route }) {
  const { twinId } = route.params || {};

  return (
    <View style={styles.container}>
      <WizardStepBar activeStep={5} />
      <Text style={styles.title}>Train AI</Text>
      <Text style={styles.subtitle}>
        (Placeholder) Upload training data / FAQs for your AI Twin here.
      </Text>

      <View style={styles.navRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigation.navigate('Preview', { twinId })}
          style={styles.nextButton}
        >
          <Text style={styles.nextButtonText}>Next →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const PINK = '#E91E63';

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 18, fontWeight: 'bold', color: PINK, marginTop: 8 },
  subtitle: { color: '#777', marginTop: 4, marginBottom: 16 },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 'auto',
    marginBottom: 40,
  },
  backButton: {
    borderWidth: 1,
    borderColor: PINK,
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 28,
  },
  backButtonText: { color: PINK, fontWeight: 'bold' },
  nextButton: {
    backgroundColor: PINK,
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 28,
  },
  nextButtonText: { color: '#fff', fontWeight: 'bold' },
});
