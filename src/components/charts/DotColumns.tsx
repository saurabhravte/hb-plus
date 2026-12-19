import { useState } from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/theme-context';

export interface DotColumn {
  level: number;
  tone?: 'solid' | 'faint';
}

interface DotColumnsProps {
  columns: readonly DotColumn[];
  rows?: number;
  /** Max dot size; dots shrink to fit the available width. */
  dot?: number;
  gap?: number;
  /** Fill the parent's width (otherwise size to `dot`). */
  fluid?: boolean;
  /** Dots side by side per column: wider bars when there are few columns. */
  lanes?: number;
  accessibilityLabel: string;
}

/** Dot-matrix bar chart: Views and solid colours only (no chart library, no gradients). */
export function DotColumns({
  columns,
  rows = 8,
  dot = 5,
  gap = 3,
  fluid = false,
  lanes = 1,
  accessibilityLabel,
}: DotColumnsProps) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);

  const count = (columns.length || 1) * lanes;
  const columnGap = lanes > 1 ? gap * 3 : gap;
  const size =
    fluid && width > 0
      ? Math.min(
          dot,
          (width - gap * (count - columns.length) - columnGap * (columns.length - 1)) / count,
        )
      : dot;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      onLayout={fluid ? (event) => setWidth(event.nativeEvent.layout.width) : undefined}
      style={{
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: fluid ? 'space-between' : 'flex-start',
        gap: fluid ? 0 : columnGap,
        alignSelf: fluid ? 'stretch' : 'auto',
      }}
    >
      {columns.map((column, index) => (
        <View key={index} style={{ flexDirection: 'row', gap }}>
          {Array.from({ length: lanes }, (_, lane) => (
            <View key={lane} style={{ flexDirection: 'column-reverse', gap }}>
              {Array.from({ length: rows }, (_, row) => {
                const filled = row < column.level;
                return (
                  <View
                    key={row}
                    style={{
                      width: size,
                      height: size,
                      borderRadius: size / 2,
                      backgroundColor: filled ? colors.primary : colors.dotEmpty,
                      opacity: filled && column.tone === 'faint' ? 0.3 : 1,
                    }}
                  />
                );
              })}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
