import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { fontFamily, radius } from '@/core';
import { useTheme } from '@/theme/theme-context';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  icon?: IconName;
}

export function Input({ label, error, icon, style, onFocus, onBlur, ...props }: InputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      {label && (
        <Text size="sm" weight="semibold">
          {label}
        </Text>
      )}
      <View
        style={[
          styles.field,
          {
            backgroundColor: colors.card,
            borderColor: error ? colors.foreground : focused ? colors.primary : colors.border,
          },
        ]}
      >
        {icon && <Icon name={icon} size={16} tone="muted" />}
        <TextInput
          placeholderTextColor={colors.mutedForeground}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, { color: colors.foreground }, style]}
          {...props}
        />
      </View>
      {error && (
        <Text size="xs" weight="medium">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 12,
  },
  input: { flex: 1, height: '100%', fontFamily: fontFamily.medium, fontSize: 15 },
});
