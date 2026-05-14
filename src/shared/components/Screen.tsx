import { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = PropsWithChildren<{ contentStyle?: ViewStyle }>;

export const Screen = ({ children, contentStyle }: Props) => (
  <SafeAreaView style={styles.safeArea}>
    <ScrollView contentContainerStyle={[styles.content, contentStyle]}>{children}</ScrollView>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 20, gap: 16 }
});
