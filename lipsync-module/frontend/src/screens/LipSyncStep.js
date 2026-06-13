import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import WizardStepBar from '../components/WizardStepBar';
import { api } from '../api/client';

const DEFAULT_SCRIPT =
  'Hi everyone! I am your AI Twin. Today I am going to show you this amazing product and answer your questions live.';

export default function LipSyncStep({ navigation, route }) {
  // twinId is passed from the previous step (Voice setup)
  const { twinId } = route.params || {};

  const [twin, setTwin] = useState(null);
  const [script, setScript] = useState(DEFAULT_SCRIPT);
  const [status, setStatus] = useState('idle'); // idle | processing | completed | failed
  const [videoUrl, setVideoUrl] = useState(null);
  const [loadingTwin, setLoadingTwin] = useState(true);
  const pollRef = useRef(null);

  useEffect(() => {
    loadTwin();
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const loadTwin = async () => {
    try {
      const data = await api.getTwin(twinId);
      setTwin(data);
    } catch (err) {
      Alert.alert('Error', 'Could not load AI Twin details: ' + err.message);
    } finally {
      setLoadingTwin(false);
    }
  };

  const handleGenerate = async () => {
    if (!script.trim()) {
      Alert.alert('Script required', 'Please enter a test script before generating.');
      return;
    }

    try {
      setStatus('processing');
      setVideoUrl(null);

      const job = await api.createLipsyncJob(twinId, script);
      startPolling(job.id);
    } catch (err) {
      setStatus('failed');
      Alert.alert('Error', err.message);
    }
  };

  const startPolling = (jobId) => {
    pollRef.current = setInterval(async () => {
      try {
        const job = await api.getLipsyncJob(jobId);

        if (job.status === 'completed') {
          setStatus('completed');
          setVideoUrl(job.output_video_url);
          clearInterval(pollRef.current);
        } else if (job.status === 'failed') {
          setStatus('failed');
          clearInterval(pollRef.current);
          Alert.alert('Generation failed', job.error_message || 'Unknown error');
        }
        // else: still pending/processing, keep polling
      } catch (err) {
        clearInterval(pollRef.current);
        setStatus('failed');
      }
    }, 3000);
  };

  const handleNext = () => {
    navigation.navigate('TrainAI', { twinId });
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const statusMessages = {
    idle: 'Voice and face movement will be synced during live sessions.',
    processing: 'Generating preview… this can take up to a minute.',
    completed: 'Preview ready! Mouth movement is synced with the selected voice.',
    failed: 'Something went wrong generating the preview. Please try again.',
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <WizardStepBar activeStep={4} />

      <View style={styles.panel}>
        <Text style={styles.title}>Lip Sync Setup</Text>
        <Text style={styles.subtitle}>
          Test how your AI Twin mouth movement matches the selected voice.
        </Text>

        {/* Appearance preview */}
        <View style={styles.previewCard}>
          {loadingTwin ? (
            <ActivityIndicator />
          ) : twin?.appearance_image_url ? (
            <Image source={{ uri: twin.appearance_image_url }} style={styles.previewImage} />
          ) : (
            <View style={[styles.previewImage, styles.placeholderImage]}>
              <Text style={{ color: '#999' }}>No appearance image set</Text>
            </View>
          )}

          {videoUrl && (
            <View style={styles.videoNotice}>
              <Text style={{ color: '#388E3C', fontWeight: 'bold' }}>
                ✓ Preview video ready
              </Text>
              <Text style={{ color: '#666', fontSize: 12 }}>{videoUrl}</Text>
            </View>
          )}

          <View style={styles.statusBox}>
            <Text style={styles.statusTitle}>Lip Sync Status</Text>
            <Text style={styles.statusText}>{statusMessages[status]}</Text>
          </View>
        </View>

        {/* Script + generate */}
        <View style={styles.scriptCard}>
          <Text style={styles.scriptLabel}>Test Script</Text>
          <TextInput
            value={script}
            onChangeText={setScript}
            multiline
            style={styles.textArea}
            placeholder="Enter what your AI Twin should say..."
          />

          <TouchableOpacity
            onPress={handleGenerate}
            disabled={status === 'processing'}
            style={[styles.generateButton, status === 'processing' && styles.buttonDisabled]}
          >
            {status === 'processing' ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.generateButtonText}>Generate Lip Sync Preview</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Navigation buttons */}
      <View style={styles.navRow}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleNext} style={styles.nextButton}>
          <Text style={styles.nextButtonText}>Next →</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const PINK = '#E91E63';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  panel: {
    backgroundColor: '#FAFAFA',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EEE',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: PINK,
  },
  subtitle: {
    color: '#777',
    marginTop: 4,
    marginBottom: 16,
  },
  previewCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EEE',
    padding: 12,
    marginBottom: 12,
  },
  previewImage: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    marginBottom: 12,
  },
  placeholderImage: {
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoNotice: {
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  statusBox: {
    backgroundColor: '#FCE4EC',
    borderRadius: 8,
    padding: 12,
  },
  statusTitle: {
    fontWeight: 'bold',
    color: PINK,
    marginBottom: 4,
  },
  statusText: {
    color: '#666',
    fontSize: 13,
  },
  scriptCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EEE',
    padding: 12,
  },
  scriptLabel: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 10,
    minHeight: 90,
    textAlignVertical: 'top',
    marginBottom: 12,
  },
  generateButton: {
    backgroundColor: PINK,
    borderRadius: 24,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  generateButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 40,
  },
  backButton: {
    borderWidth: 1,
    borderColor: PINK,
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 28,
  },
  backButtonText: {
    color: PINK,
    fontWeight: 'bold',
  },
  nextButton: {
    backgroundColor: PINK,
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 28,
  },
  nextButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
