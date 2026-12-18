import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { gridPoint, gridSize, landDots, type Country, type CountryShare } from '@/core';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/theme-context';

interface DotMapProps {
  /** Orders per country (from analytics). */
  shares: readonly CountryShare[];
  /** Names and coordinates (from the `countries` table). */
  countries: readonly Country[];
}

/** Dotted world map with a marker per country, sized by its share of orders. */
export function DotMap({ shares, countries }: DotMapProps) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const step = width >= 480 ? 1 : 2; // fewer dots on small screens
  const dots = useMemo(() => landDots(step), [step]);
  const { cols, rows } = gridSize(step);
  const cell = width / cols;
  const byCode = useMemo(() => new Map(countries.map((c) => [c.code, c])), [countries]);
  const top = shares[0];
  const maxShare = top?.share || 1;
  const dot = Math.max(2, Math.min(4, cell * 0.45));

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Orders by country. Top: ${top ? (byCode.get(top.country)?.name ?? top.country) : 'none'}`}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ width: '100%', aspectRatio: cols / rows }}
    >
      {width > 0 &&
        dots.map(({ col, row }) => (
          <View
            key={`${col}-${row}`}
            style={{
              position: 'absolute',
              left: col * cell + cell / 2 - dot / 2,
              top: row * cell + cell / 2 - dot / 2,
              width: dot,
              height: dot,
              borderRadius: dot / 2,
              backgroundColor: colors.dotEmpty,
            }}
          />
        ))}
      {width > 0 &&
        shares.map((entry) => {
          const country = byCode.get(entry.country);
          if (!country) return null;
          const point = gridPoint(country, step);
          const size = 8 + Math.round((entry.share / maxShare) * 7);
          return (
            <View
              key={entry.country}
              style={{
                position: 'absolute',
                left: point.col * cell + cell / 2 - size / 2,
                top: point.row * cell + cell / 2 - size / 2,
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: colors.primary,
                borderWidth: 2,
                borderColor: colors.card,
              }}
            />
          );
        })}
      {top && width > 0 && (
        <View
          style={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            flexDirection: 'row',
            gap: 6,
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 6,
            paddingHorizontal: 8,
            paddingVertical: 3,
          }}
        >
          <Text size="xs" weight="semibold">
            {byCode.get(top.country)?.name ?? top.country}
          </Text>
          <Text size="xs" tone="muted">
            {top.orders} orders
          </Text>
        </View>
      )}
    </View>
  );
}
