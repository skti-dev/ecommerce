<template>
  <div class="ui-blocker fade-in"></div>
  <div class="ui-cart slide-in">
    <h2 class="ui-cart-title" v-text="title"></h2>
    <div class="ui-cart-content flex-start">
      <n-form
        ref="verificationForm"
        :model="formValue"
        :rules="rules"
        :size="size"
      >
        <n-form-item :label="dictionary.cpfLabel" path="cpf">
          <n-input
            v-model:value="formValue.cpf"
            :placeholder="dictionary.cpfLabel"
            :disabled="isRequestOngoing"
            @keydown.enter="saveUpdate"
            v-mask="'###.###.###-##'"
            ref="inputRef"
          />
        </n-form-item>
      </n-form>

      <n-flex justify="end" class="actions">
        <n-button
          type="info"
          strong
          @click="saveUpdate"
          :aria-label="`${dictionary.buttonConfirm}`"
          :disabled="isRequestOngoing"
        >
          <template #icon>
            <Icon :size="20">
              <Check />
            </Icon>
          </template>
          {{ dictionary.buttonConfirm }}
        </n-button>
      </n-flex>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, onMounted, onUnmounted, nextTick } from 'vue';
import { NForm, NFormItem, NInput, NButton, NFlex } from 'naive-ui';
import { Times } from '@vicons/fa';
import { Check } from '@vicons/tabler';
import { Icon } from '@vicons/utils';
import { toast } from 'vue3-toastify';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { useOrderStore } from '@/stores/order';

export default defineComponent({
  props: {
    orderNumber: {
      type: String,
      required: true,
    },
  },
  emits: ['form:valid'],
  setup(props, { emit }) {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary =
      dictionary.value.components.GeneralCostumerVerificationModal;

    const orderStore = useOrderStore();
    const { fetchVerifyOrderNumberByCpf } = orderStore;
    const { isRequestOngoing } = storeToRefs(orderStore);

    const inputRef = ref(null);

    const formValue = ref({
      cpf: '',
    });

    const title = ref(currentDictionary.title);

    const verificationForm = ref(null);

    const hasFormError = ref({
      cpf: true,
    });

    const handleError = () => {
      toast.error(currentDictionary.invalidField, { closeOnClick: true });
    };

    const validateCpf = (_rule, value) => {
      if (!value || !value.trim()) {
        hasFormError.value.cpf = true;
        return false;
      }
      let sum = 0;
      let remainder;

      const cleanedCPF = String(value).replace(/[^\d]/g, '');

      if (cleanedCPF.length !== 11) {
        hasFormError.value.cpf = true;
        return false;
      }

      if (
        [
          '00000000000',
          '11111111111',
          '22222222222',
          '33333333333',
          '44444444444',
          '55555555555',
          '66666666666',
          '77777777777',
          '88888888888',
          '99999999999',
        ].includes(cleanedCPF)
      ) {
        hasFormError.value.cpf = true;
        return false;
      }

      for (let i = 1; i <= 9; i++) {
        sum += parseInt(cleanedCPF.substring(i - 1, i)) * (11 - i);
      }

      remainder = (sum * 10) % 11;

      if (remainder === 10 || remainder === 11) remainder = 0;

      if (remainder !== parseInt(cleanedCPF.substring(9, 10))) {
        hasFormError.value.cpf = true;
        return false;
      }

      sum = 0;

      for (let i = 1; i <= 10; i++) {
        sum += parseInt(cleanedCPF.substring(i - 1, i)) * (12 - i);
      }

      remainder = (sum * 10) % 11;

      if (remainder === 10 || remainder === 11) remainder = 0;

      if (remainder !== parseInt(cleanedCPF.substring(10, 11))) {
        hasFormError.value.cpf = true;
        return false;
      }

      hasFormError.value.cpf = false;
      return true;
    };

    const verifyFormIsValid = () => {
      return verificationForm.value
        .validate()
        .then(() => true)
        .catch(() => {
          handleError();
          return false;
        });
    };

    const saveUpdate = async () => {
      if (await verifyFormIsValid()) {
        const response = await fetchVerifyOrderNumberByCpf(
          formValue.value.cpf,
          props.orderNumber
        );
        if (!response.status || !response.data?.id)
          return toast.error(
            response.message ||
              'Erro ao realizar a requisição, por favor tente em alguns instantes.'
          );

        emit('form:valid', {
          ...response.data,
        });
      }
    };

    const rules = {
      cpf: {
        required: true,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
        validator: validateCpf,
      },
    };

    onMounted(() => {
      document.body.style.overflow = 'hidden';

      nextTick(() => {
        inputRef.value?.focus();
      });
    });

    onUnmounted(() => {
      document.body.style.overflow = 'auto';
    });

    return {
      formValue,
      hasFormError,
      dictionary: currentDictionary,
      saveUpdate,
      rules,
      size: 'medium',
      verificationForm,
      title,
      isRequestOngoing,
      inputRef,
    };
  },
  components: {
    NForm,
    NFormItem,
    NInput,
    NButton,
    NFlex,
    Times,
    Check,
    Icon,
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
  width: 400px;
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
