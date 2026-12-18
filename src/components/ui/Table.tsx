import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/theme-context';
import { Text } from './Text';

export interface Column<T> {
  key: string;
  title: string;
  /** Relative width. Defaults to 1. */
  flex?: number;
  align?: 'left' | 'right';
  render: (row: T) => ReactNode;
}

interface TableProps<T> {
  columns: readonly Column<T>[];
  rows: readonly T[];
  rowKey: (row: T) => string | number;
  /** Below this width the table scrolls sideways instead of squashing. */
  minWidth?: number;
}

/** Data table for wide screens (tablets, desktop web). Phones use list rows. */
export function Table<T>({ columns, rows, rowKey, minWidth = 720 }: TableProps<T>) {
  const { colors } = useTheme();
  const cell = (column: Column<T>) => ({
    flex: column.flex ?? 1,
    alignItems: column.align === 'right' ? ('flex-end' as const) : ('flex-start' as const),
  });

  return (
    <ScrollView
      horizontal
      contentContainerStyle={{ flexGrow: 1, minWidth }}
      showsHorizontalScrollIndicator={false}
    >
      <View style={{ flex: 1 }} accessibilityRole="list">
        <View
          style={[
            styles.row,
            styles.head,
            { backgroundColor: colors.muted, borderColor: colors.border },
          ]}
        >
          {columns.map((column) => (
            <View key={column.key} style={cell(column)}>
              <Text size="xs" weight="semibold" tone="muted">
                {column.title}
              </Text>
            </View>
          ))}
        </View>
        {rows.map((row) => (
          <View key={rowKey(row)} style={[styles.row, { borderColor: colors.border }]}>
            {columns.map((column) => (
              <View key={column.key} style={cell(column)}>
                {column.render(row)}
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

/** Plain cell text with the table's type size. */
export function Cell({
  children,
  tone = 'default',
  weight = 'regular',
}: {
  children: ReactNode;
  tone?: 'default' | 'muted';
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
}) {
  return (
    <Text size="sm" tone={tone} weight={weight} numberOfLines={1}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  head: { paddingVertical: 10 },
});
