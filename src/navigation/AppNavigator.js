import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import CertificationSelectScreen from '../screens/CertificationSelectScreen';
import DomainPracticeScreen from '../screens/DomainPracticeScreen';
import QuizScreen from '../screens/QuizScreen';
import ResultScreen from '../screens/ResultScreen';
import ReviewErrorsScreen from '../screens/ReviewErrorsScreen';
import ProgressScreen from '../screens/ProgressScreen';
import { colors } from '../theme';

const Stack = createNativeStackNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    primary: colors.accent,
  },
};

export default function AppNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '600' },
        }}
      >
        <Stack.Screen
          name="Certifications"
          component={CertificationSelectScreen}
          options={{ title: 'AWS Cert Trainer' }}
        />
        <Stack.Screen
          name="Domains"
          component={DomainPracticeScreen}
          options={{ title: 'Treinar' }}
        />
        <Stack.Screen name="Quiz" component={QuizScreen} options={{ title: 'Sessão' }} />
        <Stack.Screen
          name="Result"
          component={ResultScreen}
          options={{ title: 'Resultado', headerBackVisible: false }}
        />
        <Stack.Screen
          name="Review"
          component={ReviewErrorsScreen}
          options={{ title: 'Revisão de erros' }}
        />
        <Stack.Screen
          name="Progress"
          component={ProgressScreen}
          options={{ title: 'Progresso' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
