import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, MIN_TOUCH_TARGET, radius, spacing, typography } from '../constants/theme';
import { useAuth } from '../hooks/useAuth';

/** Shows "Sign in" when signed out, or the user's first name when signed in. */
export default function AccountButton() {
  const navigation = useNavigation();
  const { status, user } = useAuth();

  if (status === 'loading') return null;
  const label = user ? user.name.split(' ')[0] : 'Sign in';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={user ? `Account: ${user.name}` : 'Sign in'}
      onPress={() => navigation.navigate('Auth')}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Ionicons
        name={user ? 'person-circle' : 'person-circle-outline'}
        size={20}
        color={colors.primaryDark}
      />
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_TOUCH_TARGET,
    maxWidth: 140,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  label: { ...typography.subhead, color: colors.primaryDark, flexShrink: 1 },
  pressed: { opacity: 0.8 },
});
