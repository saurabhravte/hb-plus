import { useState } from 'react';
import { Image, View } from 'react-native';
import { initials } from '@/core';
import { useTheme } from '@/theme/theme-context';
import { Text } from './Text';

/** Profile picture with an initials fallback. */
export function Avatar({
  uri,
  name,
  size = 36,
}: {
  uri?: string | null;
  name?: string | null;
  size?: number;
}) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={name ?? 'Avatar'}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.muted,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {uri && !failed ? (
        <Image
          source={{ uri }}
          style={{ width: size, height: size }}
          onError={() => setFailed(true)}
        />
      ) : (
        <Text
          weight="semibold"
          style={{ fontSize: Math.round(size * 0.34), lineHeight: Math.round(size * 0.5) }}
        >
          {initials(name)}
        </Text>
      )}
    </View>
  );
}
