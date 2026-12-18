<template>
  <n-flex>
    <div class="ui-admin-sec-header">
      <n-h2 id="orders-config"> {{ dictionary.titleAllOrders }} </n-h2>
    </div>

    <Transition name="fade" mode="out-in">
      <n-flex
        v-if="loadingOrders"
        vertical
        style="width: 100%; margin-top: 5px"
      >
        <n-skeleton height="300px" :sharp="false" />
      </n-flex>
      <AdminOrdersTable
        v-else
        @edit="editOrderEvent"
        @quick="quickAction"
      />
    </Transition>

    <AdminModal
      v-if="pendingCancel"
      :title="`Cancelar pedido ${pendingCancel.order_number_display}?`"
      confirm-label="Sim, cancelar pedido"
      confirm-type="error"
      :busy="isRequestOngoing"
      @close="pendingCancel = null"
      @confirm="confirmCancel"
    >
      <p>
        O estoque dos itens volta para a loja e o cliente recebe um e-mail
        avisando. Um pedido cancelado não pode ser reaberto.
      </p>
      <p v-if="pendingCancel.paymentStatus === 'approved'">
        O pagamento já foi aprovado: ele será marcado como estornado e a
        devolução do Pix é feita por você, fora da loja.
      </p>
    </AdminModal>

    <GeneralOrderModal
      v-if="showEditOrder"
      @update:show="resetOrder"
      @save="saveOrder"
      :order="currentOrder"
      :isRequestOngoing="isRequestOngoing"
    />
  </n-flex>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: all 150ms ease-out;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

<script>
import { toast } from 'vue3-toastify';
import { defineComponent, ref } from 'vue';
import { PlusFilled } from '@vicons/material';
import { Icon } from '@vicons/utils';
import { NFlex, NH2, NButton, NSkeleton } from 'naive-ui';
import AdminOrdersTable from '../components/AdminOrdersTable.vue';
import GeneralOrderModal from '../components/GeneralOrderModal.vue';
import AdminModal from '../components/AdminModal.vue';
import { ORDER_ACTIONS, applyAction } from '@/constants/orderActions';
import { useDictionaryStore } from '@/stores/dictionary';
import { useOrderStore } from '@/stores/order';
import { storeToRefs } from 'pinia';

export default defineComponent({
  setup() {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminOrders;

    const orderStore = useOrderStore();
    const { editOrder } = orderStore;
    const { loadingOrders, isRequestOngoing, rawOrders } =
      storeToRefs(orderStore);

    const showEditOrder = ref(false);
    const currentOrder = ref(null);

    const editOrderEvent = (order) => {
      currentOrder.value = order;
      showEditOrder.value = true;
    };

    const resetOrder = () => {
      currentOrder.value = null;
      showEditOrder.value = false;
    };

    const saveOrder = async (order, onRefused) => {
      const { status, message, stopped } = await editOrder(order);
      if (stopped) return;
      if (status) {
        toast.success(message, { closeOnClick: true });
        resetOrder();
        return;
      }
      if (!onRefused(message)) toast.error(message, { closeOnClick: true });
    };

    const pendingCancel = ref(null);

    const runAction = async (order, action) => {
      const { status, message, stopped } = await editOrder(
        applyAction(order, action)
      );
      if (stopped) return false;
      const text = status
        ? `Pedido ${order.order_number_display}: ${action.done}`
        : message;
      toast[status ? 'success' : 'error'](text, { closeOnClick: true });
      return status;
    };

    const quickAction = (order, action) => {
      if (action.key === 'cancel') pendingCancel.value = order;
      else runAction(order, action);
    };

    const confirmCancel = async () => {
      const cancel = ORDER_ACTIONS.find(({ key }) => key === 'cancel');
      if (await runAction(pendingCancel.value, cancel))
        pendingCancel.value = null;
    };

    return {
      pendingCancel,
      quickAction,
      confirmCancel,
      resetOrder,
      editOrderEvent,
      showEditOrder,
      currentOrder,
      dictionary: currentDictionary,
      loadingOrders,
      saveOrder,
      isRequestOngoing,
      rawOrders,
    };
  },
  components: {
    NFlex,
    NH2,
    Icon,
    PlusFilled,
    NButton,
    AdminOrdersTable,
    NSkeleton,
    GeneralOrderModal,
    AdminModal,
  },
});
</script>
