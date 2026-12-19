import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { radius } from '@/core';
import { useTheme } from '@/theme/theme-context';
import { Text } from './Text';

interface SegmentedProps<T extends string | number> {
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
}

/** A small toggle group (e.g. the role filter on the Users page). Scrolls if it overflows. */
export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: SegmentedProps<T>) {
  const { colors } = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        style={[styles.group, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        {options.map((option) => {
          const active = option.value === value;
          return (
            <Pressable
              key={String(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              onPress={() => onChange(option.value)}
              style={[styles.item, active && { backgroundColor: colors.secondary }]}
            >
              <Text size="xs" weight="semibold" tone={active ? 'default' : 'muted'}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: 'row', borderWidth: 1, borderRadius: radius.md, padding: 3, gap: 2 },
  item: { height: 30, paddingHorizontal: 12, borderRadius: radius.sm, justifyContent: 'center' },
});
