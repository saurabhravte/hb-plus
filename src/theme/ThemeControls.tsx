import { Pressable, StyleSheet, View } from 'react-native';
import { radius } from '@/core';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme, type ThemePreference } from './theme-context';

/** Sun/moon button used in headers. */
export function ThemeToggle() {
  const { scheme, toggle } = useTheme();
  return (
    <Button
      variant="outline"
      size="icon"
      icon={scheme === 'dark' ? 'sunny-outline' : 'moon-outline'}
      accessibilityLabel={scheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      onPress={toggle}
    />
  );
}

const OPTIONS: { value: ThemePreference; label: string; icon: IconName }[] = [
  { value: 'light', label: 'Light', icon: 'sunny-outline' },
  { value: 'dark', label: 'Dark', icon: 'moon-outline' },
  { value: 'system', label: 'System', icon: 'phone-portrait-outline' },
];

/** Three selectable cards for Settings: light, dark, or follow the device. */
export function ThemePicker() {
  const { preference, setPreference, colors } = useTheme();
  return (
    <View accessibilityRole="radiogroup" style={styles.row}>
      {OPTIONS.map((option) => {
        const active = preference === option.value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            onPress={() => setPreference(option.value)}
            style={[
              styles.option,
              {
                backgroundColor: colors.card,
                borderColor: active ? colors.primary : colors.border,
                borderWidth: active ? 2 : 1,
              },
            ]}
          >
            <Icon name={option.icon} size={20} tone={active ? 'primary' : 'default'} />
            <Text size="sm" weight="semibold">
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  option: { flex: 1, alignItems: 'center', gap: 8, paddingVertical: 16, borderRadius: radius.lg },
});
