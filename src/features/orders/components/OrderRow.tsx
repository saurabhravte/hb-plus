import { View } from 'react-native';
import {
  ORDER_STATUS_LABEL,
  formatCurrency,
  formatDay,
  type Order,
  type OrderStatus,
} from '@/core';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/theme-context';
import { OrderAction } from './OrderAction';

/** Status without extra hues: blue = paid, outline = pending, grey = refunded. */
export function StatusBadge({ status }: { status: OrderStatus }) {
  const { colors } = useTheme();
  const look = {
    paid: { variant: 'soft', dot: colors.primary },
    pending: { variant: 'outline', dot: colors.foreground },
    refunded: { variant: 'muted', dot: colors.mutedForeground },
  } as const;
  return (
    <Badge
      label={ORDER_STATUS_LABEL[status]}
      variant={look[status].variant}
      dot={look[status].dot}
    />
  );
}

/** One order as a list row (phones). `admin` adds the status action. */
export function OrderRow({ order, admin = false }: { order: Order; admin?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
      <Avatar name={order.customer_name} size={36} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text size="sm" weight="semibold" numberOfLines={1}>
          {order.customer_name}
        </Text>
        <Text size="xs" tone="muted" numberOfLines={1}>
          {order.reference} · {order.product} × {order.quantity} · {formatDay(order.created_at)}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 4 }}>
        <Text size="sm" weight="bold">
          {formatCurrency(order.total)}
        </Text>
        <StatusBadge status={order.status} />
        {admin && <OrderAction order={order} />}
      </View>
    </View>
  );
}
