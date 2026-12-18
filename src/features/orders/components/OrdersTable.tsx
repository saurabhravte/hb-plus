import { View } from 'react-native';
import { formatCurrency, formatDay, type Order } from '@/core';
import { Avatar } from '@/components/ui/Avatar';
import { Cell, Table, type Column } from '@/components/ui/Table';
import { OrderAction } from './OrderAction';
import { StatusBadge } from './OrderRow';

/** Orders as a table (tablets and desktop web). `admin` adds the action column. */
export function OrdersTable({
  orders,
  admin = false,
}: {
  orders: readonly Order[];
  admin?: boolean;
}) {
  const columns: Column<Order>[] = [
    { key: 'ref', title: 'ID', flex: 0.7, render: (o) => <Cell tone="muted">{o.reference}</Cell> },
    {
      key: 'customer',
      title: 'Customer',
      flex: 1.6,
      render: (o) => (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Avatar name={o.customer_name} size={28} />
          <Cell weight="semibold">{o.customer_name}</Cell>
        </View>
      ),
    },
    { key: 'product', title: 'Product', flex: 1.4, render: (o) => <Cell>{o.product}</Cell> },
    {
      key: 'qty',
      title: 'Qty',
      flex: 0.5,
      align: 'right',
      render: (o) => <Cell>{o.quantity}</Cell>,
    },
    {
      key: 'unit',
      title: 'Unit price',
      flex: 0.9,
      align: 'right',
      render: (o) => <Cell>{formatCurrency(o.unit_price)}</Cell>,
    },
    {
      key: 'total',
      title: 'Total',
      flex: 0.9,
      align: 'right',
      render: (o) => <Cell weight="semibold">{formatCurrency(o.total)}</Cell>,
    },
    {
      key: 'date',
      title: 'Date',
      flex: 0.8,
      render: (o) => <Cell tone="muted">{formatDay(o.created_at)}</Cell>,
    },
    { key: 'status', title: 'Status', flex: 0.9, render: (o) => <StatusBadge status={o.status} /> },
  ];
  if (admin)
    columns.push({
      key: 'action',
      title: '',
      flex: 0.9,
      align: 'right',
      render: (o) => <OrderAction order={o} />,
    });

  return (
    <Table columns={columns} rows={orders} rowKey={(o) => o.id} minWidth={admin ? 900 : 820} />
  );
}
