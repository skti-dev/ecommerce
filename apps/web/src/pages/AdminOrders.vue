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
      <AdminOrdersTable v-else @edit="editOrderEvent" />
    </Transition>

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

    const saveOrder = async (order) => {
      const { status, message } = await editOrder(order);
      if (!status) toast.error(message);
      resetOrder();
    };

    return {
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
  },
});
</script>
