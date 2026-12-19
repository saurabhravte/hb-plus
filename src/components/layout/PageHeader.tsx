import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { useShell } from '@/features/shell/shell-context';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

/** Page title + subtitle + actions, on every platform. */
export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  const { insets, gutter, isWide } = useResponsiveLayout();
  const { openMenu } = useShell();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 10,
        paddingTop: isWide ? 24 : 8,
        paddingBottom: 12,
        paddingLeft: insets.left + gutter,
        paddingRight: insets.right + gutter,
      }}
    >
      {openMenu && (
        <Button
          variant="outline"
          size="icon"
          icon="menu"
          accessibilityLabel="Open menu"
          onPress={openMenu}
        />
      )}
      <View style={{ flex: 1, minWidth: 140 }}>
        <Text
          size={isWide ? '3xl' : '2xl'}
          weight="bold"
          numberOfLines={isWide ? 1 : 2}
          style={{ letterSpacing: -0.5 }}
        >
          {title}
        </Text>
        {subtitle && (
          <Text size="sm" tone="muted" numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>
      {actions && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>{actions}</View>
      )}
    </View>
  );
}
