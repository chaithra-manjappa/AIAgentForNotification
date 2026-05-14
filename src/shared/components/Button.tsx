import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
};

export const Button = ({ label, onPress, variant = 'primary', loading = false }: Props) => (
  <Pressable accessibilityRole="button" onPress={onPress} disabled={loading} style={[styles.button, styles[variant]]}>
    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.label}>{label}</Text>}
  </Pressable>
);

const styles = StyleSheet.create({
  button: { borderRadius: 14, padding: 14, alignItems: 'center' },
  primary: { backgroundColor: '#2563eb' },
  secondary: { backgroundColor: '#0f172a' },
  danger: { backgroundColor: '#dc2626' },
  label: { color: '#fff', fontWeight: '700', fontSize: 16 }
});
