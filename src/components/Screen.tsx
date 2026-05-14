import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { colors, MAX_CONTENT_WIDTH } from '../constants/theme';

interface ScreenProps {
  children: ReactNode;
  /** Safe-area edges to pad. Tab screens pad the top; stack screens have a header. */
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
}

/**
 * Screen container: respects safe areas on iOS and caps the content width so
 * wide browser windows keep an iPhone-like layout.
 */
export default function Screen({ children, edges = ['top'], style }: ScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea} edges={edges}>
      <View style={[styles.content, style]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background, alignItems: 'center' },
  content: { flex: 1, width: '100%', maxWidth: MAX_CONTENT_WIDTH },
});
