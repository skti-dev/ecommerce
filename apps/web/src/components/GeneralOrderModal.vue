<template>
  <div class="ui-blocker fade-in" @click="closeModal"></div>
  <div class="ui-cart slide-in">
    <n-button
      secondary
      round
      type="error"
      @click="closeModal"
      class="ui-close-button"
      :aria-label="`Fechar ${title}`"
    >
      <Icon>
        <Times :size="14" />
      </Icon>
    </n-button>
    <h2 class="ui-cart-title" v-text="title"></h2>
    <n-layout
      class="ui-cart-content flex-start"
      style="max-height: calc(100% - 150px); flex: 1; width: 100%"
      :native-scrollbar="false"
      :content-style="{ padding: '0 20px 0 0' }"
    >
      <h3>Informações da compra</h3>
      <ul>
        <li>
          ID do pedido: <strong>#{{ formValue.orderNumber }}</strong>
        </li>
        <li>
          Data do pedido: <strong>{{ formValue.formattedDate }}</strong>
        </li>
        <li>
          Valor total: <strong>{{ formValue.price_display }}</strong>
        </li>
      </ul>
      <br />
      <h3>Informações do cliente</h3>
      <ul>
        <li>
          Nome do cliente: <strong>{{ formValue.costumer.name }}</strong>
        </li>
        <li>
          Email do cliente: <strong>{{ formValue.costumer.email }}</strong>
        </li>
        <li>
          Telefone do cliente: <strong>{{ formValue.costumer.phone }}</strong>
        </li>
      </ul>
      <br />
      <h3>Informações da entrega</h3>
      <ul v-if="formValue.costumer.userGoGetIt">
        <li>Retirada no local</li>
        <li
          v-text="`${information.address.street} ${information.address.number}`"
        ></li>
        <li v-text="information.address.neighborhood"></li>
        <li v-text="`${information.address.complement}`"></li>
        <li
          v-text="`${information.address.city} ${information.address.state}`"
        ></li>
      </ul>
      <ul v-else>
        <li>
          CEP: <strong>{{ formValue.costumer.address.cep }}</strong>
        </li>
        <li>
          Endereço:
          <strong
            >{{ formValue.costumer.address.street }},
            {{ formValue.costumer.address.number }}
          </strong>
        </li>
        <li>
          Complemento:
          <strong>{{ formValue.costumer.address.complement }}</strong>
        </li>
        <li>
          Bairro: <strong>{{ formValue.costumer.address.neighborhood }}</strong>
        </li>
        <li>
          Cidade: <strong>{{ formValue.costumer.address.city }}</strong>
        </li>
        <li>
          Estado: <strong>{{ formValue.costumer.address.state }}</strong>
        </li>
        <li>
          Prazo de entrega:
          <strong>{{ formValue.freight.delivery_range }}</strong>
        </li>
      </ul>
      <br />
      <n-form ref="orderForm" :model="formValue" :rules="rules" :size="size">
        <n-form-item
          :label="dictionary.paymentStatus"
          path="formValue.paymentStatus"
        >
          <n-select
            v-model:value="formValue.paymentStatus"
            :placeholder="dictionary.paymentStatus"
            :options="paymentStatus"
            :disabled="isRequestOngoing"
            :class="{ 'has-error': hasFormError.paymentStatus }"
          />
        </n-form-item>
        <n-form-item
          :label="dictionary.deliveryStatus"
          path="formValue.deliveryStatus"
        >
          <n-select
            v-model:value="formValue.deliveryStatus"
            :placeholder="dictionary.deliveryStatus"
            :options="deliveryStatus"
            :disabled="isRequestOngoing"
            :class="{ 'has-error': hasFormError.deliveryStatus }"
          />
        </n-form-item>
        <n-form-item
          :label="dictionary.orderStatus"
          path="formValue.orderStatus"
        >
          <n-select
            v-model:value="formValue.orderStatus"
            :placeholder="dictionary.orderStatus"
            :options="orderStatus"
            :disabled="isRequestOngoing"
            :class="{ 'has-error': hasFormError.orderStatus }"
          />
        </n-form-item>
      </n-form>
    </n-layout>
    <n-flex justify="end" class="actions">
      <n-button
        type="info"
        :aria-label="`${dictionary.btnSave}`"
        strong
        @click="saveOrder"
        :disabled="isRequestOngoing"
      >
        <template #icon>
          <Icon :size="20">
            <SaveOutline />
          </Icon>
        </template>
        {{ dictionary.btnSave }}
      </n-button>
    </n-flex>
  </div>
</template>

<script>
import {
  defineComponent,
  ref,
  watch,
  nextTick,
  onMounted,
  onUnmounted,
} from 'vue';
import {
  NForm,
  NFormItem,
  NInput,
  NButton,
  NFlex,
  NSelect,
  NP,
  NIcon,
  NLayout,
} from 'naive-ui';
import { Times } from '@vicons/fa';
import { SaveOutline } from '@vicons/ionicons5';
import { Icon } from '@vicons/utils';
import { toast } from 'vue3-toastify';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { useInformationStore } from '@/stores/information';
import {
  paymentStatus,
  deliveryStatus,
  orderStatus,
} from '@/constants/variables';
import { handleEscapeKey } from '@/constants/utils';

export default defineComponent({
  props: {
    order: Object,
    isRequestOngoing: Boolean,
  },
  emits: ['update:show', 'save'],
  setup(props, { emit }) {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminOrders;

    const informationStore = useInformationStore();
    const { information } = storeToRefs(informationStore);

    const formValue = ref({
      paymentStatus: 'pending',
      deliveryStatus: 'pending',
      orderStatus: 'pending',
    });

    const title = ref(currentDictionary.editOrder);

    const orderForm = ref(null);

    const hasFormError = ref({
      paymentStatus: false,
      deliveryStatus: false,
      orderStatus: false,
    });

    const closeModal = () => {
      emit('update:show', false);
    };

    const handleError = () => {
      toast.error(currentDictionary.invalidFormData, { closeOnClick: true });
    };

    const validateSelect = (_rule, value) => {
      if (!value) {
        return false;
      }

      return true;
    };

    const validatePaymentStatus = (_rule, value) =>
      validateSelect(_rule, value);
    const validateDeliveryStatus = (_rule, value) =>
      validateSelect(_rule, value);
    const validateOrderStatus = (_rule, value) => validateSelect(_rule, value);

    const verifyFormIsValid = () => {
      return orderForm.value.validate().then((valid) => {
        if (!valid) {
          handleError();
        }
        return valid;
      });
    };

    const saveOrder = async () => {
      if (await verifyFormIsValid()) {
        emit('save', formValue.value);
      }
    };

    const rules = {
      paymentStatus: {
        required: true,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
        validator: validatePaymentStatus,
      },
      deliveryStatus: {
        required: true,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
        validator: validateDeliveryStatus,
      },
      orderStatus: {
        required: true,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
        validator: validateOrderStatus,
      },
    };

    watch(
      () => props.order,
      (newOrder) => {
        let hasAnyValid = false;
        if (props.order) {
          const validKeys = ['paymentStatus', 'deliveryStatus', 'orderStatus'];
          const options = {
            paymentStatus,
            deliveryStatus,
            orderStatus,
          };

          Object.values(props.order)?.forEach((str, index) => {
            const key = Object.keys(props.order)[index];
            if (validKeys.includes(key) && !hasAnyValid) {
              const item = options[key].find((option) => option.value === str);
              if (item) hasAnyValid = true;
            }
          });
        }

        if (hasAnyValid) {
          formValue.value = {
            ...newOrder,
          };
          nextTick(async () => {
            await verifyFormIsValid();
          });
        }
      },
      { immediate: true }
    );

    const handleEscapeKeyHandler = (e) => {
      handleEscapeKey(e, closeModal);
    };

    onMounted(() => {
      document.addEventListener('keydown', handleEscapeKeyHandler);
      document.body.style.overflow = 'hidden';
    });

    onUnmounted(() => {
      document.removeEventListener('keydown', handleEscapeKeyHandler);
      document.body.style.overflow = 'auto';
    });

    return {
      formValue,
      hasFormError,
      closeModal,
      dictionary: currentDictionary,
      saveOrder,
      rules,
      size: 'medium',
      orderForm,
      title,
      paymentStatus,
      deliveryStatus,
      orderStatus,
      information,
    };
  },
  components: {
    NForm,
    NFormItem,
    NInput,
    NButton,
    NFlex,
    Times,
    SaveOutline,
    Icon,
    NSelect,
    NP,
    NIcon,
    NLayout,
  },
});
</script>

<style scoped>
.ui-blocker {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 9998;
}

.ui-cart {
  position: fixed;
  top: 0;
  right: 0;
  z-index: 9999;
  min-width: 400px;
  max-width: 100%;
  padding: 20px;
  border-top-left-radius: 8px;
  border-bottom-left-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.ui-close-button {
  position: absolute;
  top: 10px;
  right: 10px;
}

.n-form {
  width: 100%;
}

.actions {
  width: 100%;
  margin-top: 20px;
}
</style>
