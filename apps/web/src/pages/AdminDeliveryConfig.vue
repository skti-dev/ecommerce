<template>
  <n-flex vertical>
    <n-h2 id="delivery-config"> {{ dictionary.deliveryConfig }} </n-h2>
    <n-form ref="deliveryForm" :model="formValue" :rules="rules">
      <n-form-item :label="'Entrega na casa do cliente'">
        <n-switch v-model:value="formValue.delivery.hasShipping" />
      </n-form-item>
      <n-form-item :label="dictionary.hasWithdrawalTitle">
        <n-switch v-model:value="formValue.delivery.hasWithdrawal" />
      </n-form-item>
      <TransitionGroup name="fade">
        <template v-if="formValue.delivery.hasWithdrawal">
          <n-form-item :label="dictionary.useBrandAddressTitle" key="formItem">
            <n-switch v-model:value="useBrandAddress" />
          </n-form-item>
          <fieldset key="fieldset">
            <legend v-text="dictionary.address"></legend>
            <n-form-item :label="dictionary.labelCep">
              <n-input
                v-model:value="formValue.delivery.address.zipCode"
                :placeholder="dictionary.labelCep"
                v-mask="'#####-###'"
                :disabled="useBrandAddress"
                ref="cepInput"
              ></n-input>
            </n-form-item>
            <n-flex>
              <n-form-item :label="dictionary.labelCity" style="flex: 1">
                <n-input
                  v-model:value="formValue.delivery.address.city"
                  :placeholder="dictionary.labelCity"
                  disabled
                ></n-input>
              </n-form-item>
              <n-form-item :label="dictionary.labelState">
                <n-input
                  v-model:value="formValue.delivery.address.state"
                  :placeholder="dictionary.labelState"
                  disabled
                ></n-input>
              </n-form-item>
            </n-flex>
            <n-flex>
              <n-form-item :label="dictionary.labelStreet" style="flex: 1">
                <n-input
                  v-model:value="formValue.delivery.address.street"
                  :placeholder="dictionary.labelStreet"
                  disabled
                ></n-input>
              </n-form-item>
              <n-form-item :label="dictionary.labelNumber">
                <n-input
                  v-model:value="formValue.delivery.address.number"
                  :placeholder="dictionary.labelNumber"
                  :disabled="isLoadingCep || !isCepValid || useBrandAddress"
                  ref="addressNumberInput"
                ></n-input>
              </n-form-item>
            </n-flex>
            <n-form-item :label="dictionary.observation" style="flex: 1">
              <n-input
                v-model:value="formValue.delivery.address.complement"
                :placeholder="dictionary.observation"
                :disabled="isLoadingCep || !isCepValid || useBrandAddress"
              ></n-input>
            </n-form-item>
            <n-form-item :label="dictionary.neighborhood">
              <n-input
                v-model:value="formValue.delivery.address.neighborhood"
                :placeholder="dictionary.neighborhood"
                disabled
              ></n-input>
            </n-form-item>
          </fieldset>
        </template>
      </TransitionGroup>
    </n-form>
    <n-flex justify="end" class="actions">
      <n-button
        type="info"
        strong
        @click="handleValidateClick"
        :aria-label="`${dictionary.btnSave}`"
      >
        <template #icon>
          <Icon :size="20">
            <SaveOutline />
          </Icon>
        </template>
        {{ dictionary.btnSave }}
      </n-button>
    </n-flex>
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
import { ref, watch, nextTick } from 'vue';
import {
  NFlex,
  NForm,
  NInput,
  NFormItem,
  NH2,
  NH3,
  NButton,
  NSwitch,
  NP,
} from 'naive-ui';
import { SaveOutline } from '@vicons/ionicons5';
import { Icon } from '@vicons/utils';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { useInformationStore } from '@/stores/information';
import { validateCep } from '@/constants/utils';

export default {
  setup() {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminInformation;

    const informationStore = useInformationStore();
    const { emptyInformation, editInformation, addInformation } =
      informationStore;
    const { information } = storeToRefs(informationStore);

    const formValue = ref({ ...emptyInformation });
    const deliveryForm = ref(null);
    const useBrandAddress = ref(true);
    const isLoadingCep = ref(false);
    const isCepValid = ref(false);
    const addressNumberInput = ref(null);
    const cepInput = ref(null);

    const handleError = () => {
      toast.error(currentDictionary.invalidForm, { closeOnClick: true });
    };

    const verifyFormIsValid = () => {
      try {
        const isEmpty = Object.values(formValue.value).every((value) => {
          if (typeof value === 'object' && value !== null) {
            return Object.values(value).every((nestedValue) => !nestedValue);
          }
          return !value;
        });

        if (isEmpty) {
          handleError();
          return false;
        }

        return true;
      } catch (err) {
        console.error('Error invalid form: ', err);
        handleError();
        return false;
      }
    };

    const saveInformation = async () => {
      const fc = information.value.id ? editInformation : addInformation;
      if (information.value.id) formValue.value.id = information.value.id;

      const { message, status, stopped } = await fc(formValue.value);
      if (stopped) return;

      if (status) {
        toast.success(message, {
          closeOnClick: true,
        });
        return;
      }

      toast.error(message, {
        closeOnClick: true,
      });
    };

    const handleValidateClick = async (e) => {
      if (await verifyFormIsValid()) {
        await saveInformation();
      }
    };

    watch(
      () => information.value,
      (newInformation) => {
        const isEmpty = Object.values(information.value).every((value) => {
          if (typeof value === 'object' && value !== null) {
            return Object.values(value).every((nestedValue) => !nestedValue);
          }
          return !value;
        });
        if (isEmpty) return;

        let hasAnyValid = false;
        Object.values(information.value)?.forEach((str) => {
          if (str || str == '0') hasAnyValid = true;
        });

        if (hasAnyValid) {
          formValue.value = { ...newInformation };
          nextTick(async () => {
            await verifyFormIsValid();
          });
        }
      },
      { immediate: true }
    );

    watch(
      () => useBrandAddress.value,
      (newValue) => {
        if (newValue) {
          formValue.value.delivery.address = { ...information.value.address };
          isCepValid.value = true;
        } else {
          formValue.value.delivery.address = { ...emptyInformation.address };
          isCepValid.value = false;
          nextTick(() => cepInput.value?.focus());
        }
      },
      { immediate: true }
    );

    watch(
      () => formValue.value.delivery.address.zipCode,
      async () => {
        if (isLoadingCep.value) return;
        isLoadingCep.value = true;

        const resetFormAddress = () => {
          formValue.value.delivery.address.street = '';
          formValue.value.delivery.address.neighborhood = '';
          formValue.value.delivery.address.city = '';
          formValue.value.delivery.address.state = '';
          formValue.value.delivery.address.number = '';
          formValue.value.delivery.address.complement = '';
        };

        if (!validateCep(formValue.value.delivery.address.zipCode)) {
          resetFormAddress();
          isLoadingCep.value = false;
          isCepValid.value = false;
          return;
        }

        isCepValid.value = true;
        const cep = formValue.value.delivery.address.zipCode;
        let hasError = false;
        try {
          const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
          const data = await response.json();
          if (data.erro) throw new Error('Invalid CEP');
          formValue.value.delivery.address.street = data.logradouro;
          formValue.value.delivery.address.neighborhood = data.bairro;
          formValue.value.delivery.address.city = data.localidade;
          formValue.value.delivery.address.state = data.uf;
          nextTick(() => addressNumberInput.value?.focus());
        } catch (err) {
          console.error('Error validating CEP: ', err);
          toast.error(err.message || err);
          resetFormAddress();
          hasError = true;
        } finally {
          isLoadingCep.value = false;
          if (hasError) isCepValid.value = false;
        }
      }
    );

    const rules = {
      delivery: {
        hasWithdrawal: {
          required: false,
          trigger: 'blur',
        },
        hasShipping: {
          required: false,
          trigger: 'blur',
        },
        address: {
          street: {
            required: false,
            trigger: ['blur'],
          },
          number: {
            required: false,
            trigger: ['blur'],
          },
          complement: {
            required: false,
            trigger: ['blur'],
          },
          neighborhood: {
            required: false,
            trigger: ['blur'],
          },
          city: {
            required: false,
            trigger: ['blur'],
          },
          state: {
            required: false,
            trigger: ['blur'],
          },
          zipCode: {
            required: false,
            trigger: ['blur'],
          },
        },
      },
    };

    return {
      dictionary: currentDictionary,
      formValue,
      saveInformation,
      rules,
      deliveryForm,
      handleValidateClick,
      useBrandAddress,
      isLoadingCep,
      isCepValid,
      addressNumberInput,
      cepInput,
    };
  },
  components: {
    NH2,
    NH3,
    NFlex,
    NForm,
    NInput,
    NFormItem,
    NButton,
    SaveOutline,
    Icon,
    NSwitch,
    NP,
  },
};
</script>
