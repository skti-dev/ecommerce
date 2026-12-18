<template>
  <div>
    <div class="ui-admin-sec-header">
      <n-h2 id="delivery-config">{{ dictionary.deliveryConfig }}</n-h2>
    </div>
    <n-form
      ref="formRef"
      class="admin-form"
      :model="formValue"
      :rules="rules"
      :show-require-mark="false"
      :disabled="isSaving"
      @submit.prevent
    >
      <div class="switches">
        <label>
          <n-switch v-model:value="formValue.delivery.hasShipping" />
          Entrega na casa do cliente
        </label>
        <label>
          <n-switch v-model:value="formValue.delivery.hasWithdrawal" />
          Retirada no local
        </label>
        <label v-if="formValue.delivery.hasWithdrawal">
          <n-switch
            :value="useBrandAddress"
            @update:value="toggleBrandAddress"
          />
          Usar o endereço da marca como local de retirada
        </label>
      </div>
      <AdminAddressFields
        v-if="formValue.delivery.hasWithdrawal"
        ref="addressFields"
        v-model:cep-error="cepError"
        :address="formValue.delivery.address"
        path="delivery.address"
        :disabled="useBrandAddress || isSaving"
      />
    </n-form>
    <AdminSaveBar :busy="isSaving" @save="save" />
  </div>
</template>

<script>
import { defineComponent, nextTick, ref, watch } from 'vue';
import { NForm, NH2, NSwitch } from 'naive-ui';
import { storeToRefs } from 'pinia';
import { useDictionaryStore } from '@/stores/dictionary';
import { useInformationForm } from '@/composables/useInformationForm';
import { optionalCep } from '@/constants/adminValidators';
import AdminAddressFields from '@/components/AdminAddressFields.vue';
import AdminSaveBar from '@/components/AdminSaveBar.vue';

export default defineComponent({
  setup() {
    const { dictionary } = storeToRefs(useDictionaryStore());

    const cepError = ref('');
    const useBrandAddress = ref(true);
    const addressFields = ref(null);

    const { information, formValue, formRef, rules, save, isSaving } =
      useInformationForm({
        'delivery.address.zipCode': (value) =>
          cepError.value || optionalCep(value),
      });

    // Sem endereço de retirada próprio, vale o da marca.
    watch(
      information,
      ({ address = {}, delivery }) => {
        const pickup = delivery?.address || {};
        const keys = Object.keys(address);
        useBrandAddress.value =
          !keys.some((key) => pickup[key]) ||
          keys.every((key) => (pickup[key] || '') === (address[key] || ''));
        if (useBrandAddress.value)
          formValue.value.delivery.address = {
            ...formValue.value.delivery.address,
            ...address,
          };
      },
      { immediate: true }
    );

    const toggleBrandAddress = async (isOn) => {
      useBrandAddress.value = isOn;
      cepError.value = '';
      const { address } = formValue.value.delivery;
      for (const key in address)
        address[key] = isOn ? information.value.address?.[key] || '' : '';
      if (isOn) return;
      await nextTick();
      addressFields.value?.focus();
    };

    return {
      dictionary: dictionary.value.components.AdminInformation,
      formValue,
      formRef,
      rules,
      save,
      isSaving,
      cepError,
      useBrandAddress,
      toggleBrandAddress,
      addressFields,
    };
  },
  components: { AdminAddressFields, AdminSaveBar, NForm, NH2, NSwitch },
});
</script>

<style scoped>
.switches {
  display: grid;
  gap: 16px;
  margin-bottom: 20px;
}

.switches label {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}
</style>
