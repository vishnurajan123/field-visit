import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { scheduler, startServices } from './src/core/services';
import { LogVisitScreen } from './src/features/visits/screens/LogVisitScreen';
import { VisitsScreen } from './src/features/visits/screens/VisitsScreen';
import type { RootStackParamList } from './src/navigation/types';
import { colors, space } from './src/theme';

// Keep the native splash up until fonts and the database are ready, so there's no blank flash.
// Must run at module scope, before the first render.
void SplashScreen.preventAutoHideAsync();

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    startServices()
      .then(() => setReady(true))
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
    return () => scheduler.stop();
  }, []);

  // A missing font is not worth blocking the app for: system font is an acceptable fallback.
  const fontsDone = fontsLoaded || !!fontError;
  const showApp = ready && fontsDone;

  useEffect(() => {
    if (showApp || error) SplashScreen.hide();
  }, [showApp, error]);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Couldn't open your visits</Text>
        <Text style={styles.errorBody}>Close the app fully and open it again. Details: {error}</Text>
      </View>
    );
  }

  if (!showApp) return null; // the native splash is still showing

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }}>
          <Stack.Screen name="Visits" component={VisitsScreen} />
          <Stack.Screen name="LogVisit" component={LogVisitScreen} options={{ presentation: 'modal' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brand,
    padding: space.xxxl,
    gap: space.md,
  },
  errorTitle: { color: colors.onBrand, fontSize: 22, fontWeight: '700', textAlign: 'center' },
  errorBody: { color: colors.onBrand, fontSize: 16, lineHeight: 24, textAlign: 'center', opacity: 0.9 },
});
