import Ionicons from '@expo/vector-icons/Ionicons';
import { useRef, useState, type ComponentRef } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import Screen from '../components/Screen';
import { colors, MIN_TOUCH_TARGET, radius, spacing, typography } from '../constants/theme';
import { useAuth } from '../hooks/useAuth';
import type { RootStackScreenProps } from '../types/navigation';
import { validateAuthForm, type AuthMode } from '../utils/validateAuthForm';


export default function AuthScreen({ navigation }: RootStackScreenProps<'Auth'>) {
  const { status, user, signIn, signUp, signOut } = useAuth();
  const [mode, setMode] = useState<AuthMode>('signIn');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  if (status === 'signedIn' && user) {
    return (
      <Screen edges={['bottom']}>
        <View style={styles.account}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.title}>{user.name}</Text>
          <Text style={styles.subtitle}>{user.email}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={async () => {
              await signOut();
              navigation.goBack();
            }}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
          >
            <Ionicons name="log-out-outline" size={18} color={colors.danger} />
            <Text style={styles.secondaryButtonText}>Sign out</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
  };

  const submit = async () => {
    if (submitting) return;
    const problem = validateAuthForm(mode, name, email, password);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'signIn') await signIn(email.trim(), password);
      else await signUp(name.trim(), email.trim(), password);
      navigation.goBack();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const isSignUp = mode === 'signUp';

  return (
    <Screen edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Text style={styles.title}>{isSignUp ? 'Create your account' : 'Welcome back'}</Text>
        <Text style={styles.subtitle}>
          {isSignUp
            ? 'Sign up to rate destinations and share comments.'
            : 'Sign in to rate destinations and share comments.'}
        </Text>

        {isSignUp && (
          <Field
            label="Name"
            value={name}
            onChangeText={setName}
            autoComplete="name"
            textContentType="name"
            autoCapitalize="words"
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current?.focus()}
            maxLength={50}
          />
        )}
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          inputRef={emailRef}
          autoComplete="email"
          textContentType="emailAddress"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          inputRef={passwordRef}
          secureTextEntry
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          textContentType={isSignUp ? 'newPassword' : 'password'}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="go"
          onSubmitEditing={submit}
          hint={isSignUp ? 'At least 8 characters.' : undefined}
        />

        {error && (
          <View accessibilityRole="alert" style={styles.error}>
            <Ionicons name="alert-circle-outline" size={18} color={colors.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: submitting, busy: submitting }}
          disabled={submitting}
          onPress={submit}
          style={({ pressed }) => [styles.primaryButton, (pressed || submitting) && styles.pressed]}
        >
          {submitting ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.primaryButtonText}>{isSignUp ? 'Create account' : 'Sign in'}</Text>
          )}
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => switchMode(isSignUp ? 'signIn' : 'signUp')}
          style={styles.switchRow}
        >
          <Text style={styles.switchText}>
            {isSignUp ? 'Already have an account? ' : 'New here? '}
            <Text style={styles.switchLink}>{isSignUp ? 'Sign in' : 'Create an account'}</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

interface FieldProps extends React.ComponentProps<typeof TextInput> {
  label: string;
  hint?: string;
  inputRef?: React.Ref<ComponentRef<typeof TextInput>>;
}

function Field({ label, hint, inputRef, ...inputProps }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        ref={inputRef}
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        {...inputProps}
      />
      {hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: spacing.xl, gap: spacing.lg },
  title: { ...typography.title, color: colors.text },
  subtitle: { ...typography.body, color: colors.textSecondary },
  field: { gap: spacing.xs },
  label: { ...typography.subhead, color: colors.text },
  input: {
    minHeight: MIN_TOUCH_TARGET + 4,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 16,
    outlineWidth: 0,
    outlineColor: 'transparent',
  },
  hint: { ...typography.caption, color: colors.textMuted },
  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
  errorText: { ...typography.subhead, color: colors.danger, flex: 1 },
  primaryButton: {
    minHeight: MIN_TOUCH_TARGET + 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  primaryButtonText: { ...typography.headline, fontSize: 16, color: colors.white },
  secondaryButton: {
    minHeight: MIN_TOUCH_TARGET + 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.danger,
    marginTop: spacing.xl,
  },
  secondaryButtonText: { ...typography.headline, fontSize: 16, color: colors.danger },
  pressed: { opacity: 0.85 },
  switchRow: { minHeight: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  switchText: { ...typography.subhead, color: colors.textSecondary },
  switchLink: { color: colors.primary, fontWeight: '700' },
  account: { flex: 1, alignItems: 'center', padding: spacing.xl, paddingTop: spacing.xxl, gap: spacing.sm },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    marginBottom: spacing.sm,
  },
  avatarText: { ...typography.title, color: colors.primaryDark },
});
