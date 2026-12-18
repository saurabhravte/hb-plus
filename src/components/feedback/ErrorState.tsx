import { StyleSheet, View } from 'react-native';
import type { AppError, ErrorCode } from '@/core';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/theme-context';

const ICONS: Partial<Record<ErrorCode, IconName>> = {
  NETWORK: 'cloud-offline-outline',
  PERMISSION_DENIED: 'lock-closed-outline',
  AUTH_DOMAIN_RESTRICTED: 'lock-closed-outline',
};

/** The one way screens display an error: icon, title, safe message, optional retry. */
export function ErrorState({
  error,
  onRetry,
  fill = false,
  alwaysRetry = false,
}: {
  error: AppError;
  onRetry?: () => void;
  fill?: boolean;
  /** Offer "Try again" even for non-retryable codes (root boundary). */
  alwaysRetry?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="alert" style={[styles.wrap, fill && { flex: 1 }]}>
      <View style={[styles.icon, { backgroundColor: colors.muted }]}>
        <Icon name={ICONS[error.code] ?? 'alert-circle-outline'} size={20} />
      </View>
      <Text weight="semibold">{error.title}</Text>
      <Text size="sm" tone="muted" style={{ textAlign: 'center', maxWidth: 300 }}>
        {error.message}
      </Text>
      {onRetry && (error.retryable || alwaysRetry) && (
        <Button
          label="Try again"
          icon="refresh"
          variant="outline"
          size="sm"
          onPress={onRetry}
          style={{ marginTop: 6 }}
        />
      )}
    </View>
  );
}

export function EmptyState({
  title,
  description,
  icon = 'file-tray-outline',
}: {
  title: string;
  description?: string;
  icon?: IconName;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      <View style={[styles.icon, { backgroundColor: colors.muted }]}>
        <Icon name={icon} size={20} tone="muted" />
      </View>
      <Text weight="semibold">{title}</Text>
      {description && (
        <Text size="sm" tone="muted" style={{ textAlign: 'center' }}>
          {description}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 36,
    paddingHorizontal: 20,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
});
