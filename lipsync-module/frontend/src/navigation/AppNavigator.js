import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import VoiceStep from '../screens/VoiceStep';
import LipSyncStep from '../screens/LipSyncStep';
import TrainAIStep from '../screens/TrainAIStep';
import PreviewStep from '../screens/PreviewStep';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Voice"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen
          name="Voice"
          component={VoiceStep}
          // Default twinId matches database/seed.sql for quick local testing
          initialParams={{ twinId: '22222222-2222-2222-2222-222222222222' }}
        />
        <Stack.Screen name="LipSync" component={LipSyncStep} />
        <Stack.Screen name="TrainAI" component={TrainAIStep} />
        <Stack.Screen name="Preview" component={PreviewStep} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
