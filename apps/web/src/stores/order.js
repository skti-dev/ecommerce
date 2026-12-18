import { ref } from 'vue';
import { defineStore } from 'pinia';
import { API_URL } from '@/constants/variables';
import { withApiMessage } from '@/constants/apiError';
import { addCurrencyMask } from '@/constants/utils';

export const useOrderStore = defineStore('orderState', () => {
  const orders = ref([]);
  const rawOrders = ref([]);
  const hasError = ref(false);
  const loadingOrders = ref(true);

  const isRequestOngoing = ref(false);

  let isRunning = false;

  const addValuesToOrder = (order) => {
    if (!order.id) order.id = order._id;

    if (!order.formattedDate) {
      order.formattedDate = new Date(order.createdAt).toLocaleDateString(
        'pt-BR',
        {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }
      );
    }

    if (!order.price_display) {
      order.price_display = `R$ ${addCurrencyMask(order.totalPrice)}`;
    }

    if (!order.payment_status_display) {
      switch (order.paymentStatus) {
        case 'pending':
          order.payment_status_display = 'Aguardando pagamento';
          break;
        case 'approved':
          order.payment_status_display = 'Pagamento aprovado';
          break;
        case 'refused':
          order.payment_status_display = 'Pagamento recusado';
          break;
        case 'analyzing':
          order.payment_status_display = 'Pagamento em análise';
          break;
        case 'refunded':
          order.payment_status_display = 'Pagamento estornado';
          break;
        case 'canceled':
          order.payment_status_display = 'Pagamento cancelado';
          break;
        default:
          order.payment_status_display = 'Aguardando pagamento';
          break;
      }
    }

    if (!order.delivery_status_display) {
      switch (order.deliveryStatus) {
        case 'pending':
          order.delivery_status_display = order.costumer?.userGoGetIt
            ? 'Aguardando retirada'
            : 'Pendente de envio';
          break;
        case 'transit':
          order.delivery_status_display = 'Em trânsito';
          break;
        case 'delivered':
          order.delivery_status_display = 'Entregue';
          break;
        case 'canceled':
          order.delivery_status_display = 'Cancelado';
          break;
        default:
          order.delivery_status_display = 'Pendente';
          break;
      }
    }

    if (!order.order_status_display) {
      switch (order.orderStatus) {
        case 'pending':
          order.order_status_display = 'Aguardando aprovação';
          break;
        case 'processing':
          order.order_status_display = 'Em produção';
          break;
        case 'ready':
          order.order_status_display = 'Pronto';
          break;
        case 'canceled':
          order.order_status_display = 'Cancelado';
          break;
        case 'delivered':
          order.order_status_display = 'Entregue';
          break;
        case 'finished':
          order.order_status_display = 'Finalizado';
          break;
        default:
          order.order_status_display = 'Aguardando aprovação';
          break;
      }
    }

    if (!order.order_number_display) {
      order.order_number_display = `#${order.orderNumber}`;
    }

    return order;
  };

  const addIdOnOrders = (orders) => {
    if (!orders?.length) return [];
    return orders.map((order) => addValuesToOrder(order));
  };

  const initOrders = async () => {
    try {
      if (isRunning) return;
      isRunning = true;
      loadingOrders.value = true;

      const url = `${API_URL}/orders`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Network response was not ok');
      if (response.status !== 200) {
        loadingOrders.value = false;
        isRequestOngoing.value = false;
        if (rawOrders.value.length) {
          rawOrders.value = [];
          orders.value = [];
        }
        return;
      }

      response
        .json()
        .then(async (data) => {
          if (!data.length) {
            hasError.value = true;
            isRunning = false;
            loadingOrders.value = false;
            return;
          }
          if (hasError.value) hasError.value = false;
          rawOrders.value = addIdOnOrders(data);
          orders.value = rawOrders.value;
        })
        .catch((err) => {
          hasError.value = true;
          console.error(`Error init orders (1): `, err);
        });
    } catch (err) {
      hasError.value = true;
      console.error(`Error init orders (2): `, err);
    } finally {
      loadingOrders.value = false;
      isRunning = false;
    }
  };

  const addOrder = async (order) => {
    const error = {
      message: 'Erro ao concluir o pedido',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      const url = `${API_URL}/orders`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(order),
      });

      const data = await response.json();
      if (!response.ok) return { message: data.message, status: false };

      return {
        message: 'Pedido realizado com sucesso',
        status: true,
        data,
      };
    } catch (err) {
      console.error('Error add order: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const editOrder = async (order) => {
    const error = {
      message: 'Erro ao editar o pedido',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      if (!order.id) throw error;
      const url = `${API_URL}/orders/${order.id}`;
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paymentStatus: order.paymentStatus,
          deliveryStatus: order.deliveryStatus,
          orderStatus: order.orderStatus,
        }),
        credentials: 'include',
      });

      const data = await response.json();
      if (!response.ok) return { message: data.message, status: false };
      await initOrders();

      return {
        message: 'Pedido editado com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error edit order: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const postCpf = (action, orderNumber, cpf) =>
    fetch(`${API_URL}/orders/${action}/${encodeURIComponent(orderNumber)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cpf }),
    });

  const simulatePayment = async (order) => {
    const response = await postCpf(
      'simulate-payment',
      order.orderNumber,
      order.costumer.cpf
    );
    const data = await response.json();
    if (!response.ok) throw new Error(data.message);
    return addValuesToOrder(data);
  };

  const fetchVerifyOrderNumberByCpf = async (costumerCpf, orderNumber) => {
    const error = {
      message: 'CPF/Número do pedido inválido',
      status: false,
    };

    if (isRequestOngoing.value) return { stopped: true };
    isRequestOngoing.value = true;

    try {
      if (!costumerCpf || !orderNumber) return error;
      const response = await postCpf('verify', orderNumber, costumerCpf);

      if (!response.ok) return withApiMessage(response, error);
      const data = await response.json();

      return {
        message: 'Cliente confirmado',
        status: true,
        data: addValuesToOrder(data),
      };
    } catch (err) {
      console.error('Error fetchVerifyOrderNumberByCpf: ', err);
      return {
        message: 'Não foi possível conferir agora. Tente de novo',
        status: false,
      };
    } finally {
      isRequestOngoing.value = false;
    }
  };

  return {
    fetchVerifyOrderNumberByCpf,
    orders,
    hasError,
    rawOrders,
    initOrders,
    addOrder,
    editOrder,
    loadingOrders,
    isRequestOngoing,
    simulatePayment,
  };
});
