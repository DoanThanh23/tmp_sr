import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useTheme } from '@app/providers/ThemeProvider';
import { SelfRegistrationGuideScreen } from '@features/selfRegistration/screens/GuideScreen';
import { ScanSimScreen } from '@features/selfRegistration/screens/ScanSimScreen';
import { RegistrationSuccessScreen } from '@features/selfRegistration/screens/RegistrationSuccessScreen';
import { EkycIdScreen } from '@features/selfRegistration/screens/EkycIdScreen';
import { EkycFaceScreen } from '@features/selfRegistration/screens/EkycFaceScreen';
import { ScanMerchantQRScreen } from '@features/selfRegistration/screens/ScanMerchantQRScreen';
import { MerchantQRSuccessScreen } from '@features/selfRegistration/screens/MerchantQRSuccessScreen';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  const theme = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.primary,
        headerTitleStyle: {
          color: theme.colors.text,
          fontSize: theme.typography.fontSize.md,
          fontWeight: theme.typography.fontWeight.semibold as 'bold',
        },
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Screen
        name="SelfRegistrationGuide"
        component={SelfRegistrationGuideScreen}
        options={{ title: 'Self Registration' }}
      />
      <Stack.Screen
        name="ScanSim"
        component={ScanSimScreen}
        options={{ title: 'Scan SIM Barcode' }}
      />
      <Stack.Screen
        name="EkycId"
        component={EkycIdScreen}
        options={{ title: 'ID Verification' }}
      />
      <Stack.Screen
        name="EkycFace"
        component={EkycFaceScreen}
        options={{ title: 'Face Verification' }}
      />
      <Stack.Screen
        name="RegistrationSuccess"
        component={RegistrationSuccessScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ScanMerchantQR"
        component={ScanMerchantQRScreen}
        options={{ title: 'Scan Merchant QR' }}
      />
      <Stack.Screen
        name="MerchantQRSuccess"
        component={MerchantQRSuccessScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
