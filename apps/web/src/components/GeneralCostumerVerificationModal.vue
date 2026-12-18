<template>
  <div class="ui-blocker fade-in"></div>
  <div
    class="ui-cart slide-in"
    role="dialog"
    aria-modal="true"
    aria-labelledby="verification-title"
  >
    <h2 id="verification-title" class="ui-cart-title" v-text="title"></h2>
    <div class="ui-cart-content flex-start">
      <n-form
        ref="verificationForm"
        :model="formValue"
        :rules="rules"
        size="large"
        @submit.prevent="saveUpdate"
      >
        <n-form-item
          :label="dictionary.cpfLabel"
          path="cpf"
          :label-props="{ for: 'verification-cpf' }"
        >
          <n-input
            v-model:value="formValue.cpf"
            placeholder="000.000.000-00"
            :disabled="isRequestOngoing"
            :input-props="{ id: 'verification-cpf', inputmode: 'numeric' }"
            v-mask="'###.###.###-##'"
            ref="inputRef"
          />
        </n-form-item>
        <n-flex justify="end" class="actions">
          <n-button
            type="success"
            size="large"
            attr-type="submit"
            strong
            :loading="isRequestOngoing"
          >
            <template #icon>
              <Icon :size="20">
                <Check />
              </Icon>
            </template>
            {{ dictionary.buttonConfirm }}
          </n-button>
        </n-flex>
      </n-form>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, onMounted, onUnmounted, nextTick } from 'vue';
import { NForm, NFormItem, NInput, NButton, NFlex } from 'naive-ui';
import { Check } from '@vicons/tabler';
import { Icon } from '@vicons/utils';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { useOrderStore } from '@/stores/order';
import { useFormValidation } from '@/composables/useFormValidation';
import { cpf } from '@/constants/validators';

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

    // CPF recusado pela API: a mensagem fica no campo até o número mudar.
    const rejected = ref({ cpf: '', message: '' });

    const {
      formRef: verificationForm,
      rules,
      validate,
    } = useFormValidation({
      cpf: (value) =>
        cpf(value) ||
        (value === rejected.value.cpf ? rejected.value.message : ''),
    });

    const saveUpdate = async () => {
      if (isRequestOngoing.value) return;
      rejected.value = { cpf: '', message: '' };
      if (!(await validate())) return;

      const response = await fetchVerifyOrderNumberByCpf(
        formValue.value.cpf,
        props.orderNumber
      );
      if (response.stopped) return;
      if (!response.status || !response.data?.id) {
        rejected.value = {
          cpf: formValue.value.cpf,
          message:
            response.message ||
            'Não foi possível conferir agora. Tente de novo',
        };
        await validate();
        return;
      }

      emit('form:valid', { ...response.data });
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
      dictionary: currentDictionary,
      saveUpdate,
      rules,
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
  box-sizing: border-box;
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
