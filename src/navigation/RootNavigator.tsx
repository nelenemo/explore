import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { colors, typography } from '../constants/theme';
import AuthScreen from '../screens/AuthScreen';
import DestinationDetailsScreen from '../screens/DestinationDetailsScreen';
import MapScreen from '../screens/MapScreen';
import TabNavigator from './TabNavigator';
import type { RootStackParamList } from '../types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerTintColor: colors.primary,
        headerTitleStyle: { ...typography.headline, color: colors.text },
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="Tabs"
        component={TabNavigator}
        options={{ headerShown: false, title: 'Explore Nepal' }}
      />
      <Stack.Screen
        name="DestinationDetails"
        component={DestinationDetailsScreen}
        options={{ title: 'Details' }}
      />
      <Stack.Screen name="Map" component={MapScreen} options={{ title: 'Map' }} />
      <Stack.Screen
        name="Auth"
        component={AuthScreen}
        options={{ title: 'Account', presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}
