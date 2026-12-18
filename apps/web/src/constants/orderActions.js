// Ações rápidas do painel de pedidos: cada uma ajusta os três status de uma vez.
// O ajuste fino continua no modal "Editar".
const closed = (order) => ['canceled', 'finished'].includes(order.orderStatus);
const paid = (order) => order.paymentStatus === 'approved';
const pickup = (order) => Boolean(order.costumer?.userGoGetIt);

export const ORDER_ACTIONS = [
  {
    key: 'approve',
    label: 'Aprovar pagamento',
    done: 'pagamento aprovado',
    available: (o) =>
      !closed(o) && ['pending', 'analyzing', 'refused'].includes(o.paymentStatus),
    status: () => ({ paymentStatus: 'approved', orderStatus: 'processing' }),
  },
  {
    key: 'ready',
    label: 'Marcar como pronto',
    done: 'pronto',
    available: (o) => !closed(o) && paid(o) && o.orderStatus === 'processing',
    status: () => ({ orderStatus: 'ready' }),
  },
  {
    key: 'ship',
    label: 'Marcar como enviado',
    done: 'enviado',
    available: (o) =>
      !closed(o) && paid(o) && !pickup(o) && o.deliveryStatus === 'pending',
    status: () => ({ deliveryStatus: 'transit', orderStatus: 'ready' }),
  },
  {
    key: 'deliver',
    label: (o) => (pickup(o) ? 'Marcar como retirado' : 'Marcar como entregue'),
    done: 'entregue',
    available: (o) =>
      !closed(o) && paid(o) && ['pending', 'transit'].includes(o.deliveryStatus),
    status: () => ({ deliveryStatus: 'delivered', orderStatus: 'delivered' }),
  },
  {
    key: 'finish',
    label: 'Finalizar pedido',
    done: 'finalizado',
    available: (o) => !closed(o) && o.deliveryStatus === 'delivered',
    status: () => ({ orderStatus: 'finished' }),
  },
  {
    key: 'cancel',
    label: 'Cancelar pedido',
    done: 'cancelado',
    danger: true,
    available: (o) => !closed(o) && o.deliveryStatus !== 'delivered',
    // Pagamento aprovado vira estornado: o lojista devolve o Pix por fora.
    status: (o) => ({
      paymentStatus: paid(o) ? 'refunded' : 'canceled',
      deliveryStatus: 'canceled',
      orderStatus: 'canceled',
    }),
  },
];

export const actionLabel = (action, order) =>
  typeof action.label === 'function' ? action.label(order) : action.label;

export const actionsFor = (order) =>
  ORDER_ACTIONS.filter((action) => action.available(order));

export const applyAction = (order, action) => ({
  id: order.id,
  paymentStatus: order.paymentStatus,
  deliveryStatus: order.deliveryStatus,
  orderStatus: order.orderStatus,
  ...action.status(order),
});
