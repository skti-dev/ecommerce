<template>
  <AdminModal
    :title="title"
    :busy="isRequestOngoing"
    @close="$emit('update:show', false)"
    @confirm="save"
  >
    <n-form
      ref="formRef"
      :model="formValue"
      :rules="rules"
      :disabled="isRequestOngoing"
      @submit.prevent
    >
      <n-form-item
        :label="dictionary.labelName"
        path="label"
        :label-props="{ for: 'coupon-label' }"
      >
        <n-input
          v-model:value="formValue.label"
          placeholder="Ex.: PROMO10"
          :input-props="{ id: 'coupon-label' }"
        />
      </n-form-item>
      <n-form-item
        :label="dictionary.discountPercentage"
        path="discount_percentage"
        :label-props="{ for: 'coupon-discount' }"
      >
        <n-input
          v-model:value="formValue.discount_percentage"
          placeholder="Ex.: 10"
          :input-props="{ id: 'coupon-discount', inputmode: 'numeric' }"
          v-mask="'###'"
        >
          <template #suffix>%</template>
        </n-input>
      </n-form-item>
    </n-form>
  </AdminModal>
</template>

<script>
import { defineComponent, ref } from 'vue';
import { NForm, NFormItem, NInput } from 'naive-ui';
import { storeToRefs } from 'pinia';
import { useDictionaryStore } from '@/stores/dictionary';
import { useAdminForm } from '@/composables/useAdminForm';
import { numberBetween, requiredText } from '@/constants/adminValidators';
import AdminModal from './AdminModal.vue';

export default defineComponent({
  props: {
    coupon: Object,
    isRequestOngoing: Boolean,
  },
  emits: ['update:show', 'save'],
  setup(props, { emit }) {
    const { dictionary } = storeToRefs(useDictionaryStore());
    const currentDictionary = dictionary.value.components.AdminCoupons;

    const title = props.coupon?.id
      ? currentDictionary.editCoupon
      : currentDictionary.addCoupon;
    const formValue = ref({
      label: '',
      ...props.coupon,
      // 0 é o valor de um cupom novo, ainda sem desconto
      discount_percentage: `${props.coupon?.discount_percentage || ''}`,
    });

    const { formRef, rules, validate, showRefusal } = useAdminForm(
      {
        label: requiredText('Informe o código do cupom'),
        discount_percentage: numberBetween({
          missing: 'Informe o desconto, de 1 a 100',
          min: 1,
          max: 100,
          integer: true,
        }),
      },
      { 'Já existe um registro igual': 'label' }
    );

    const save = async () => {
      if (await validate())
        emit('save', formValue.value, (message) =>
          showRefusal(message, formValue.value)
        );
    };

    return {
      dictionary: currentDictionary,
      title,
      formValue,
      formRef,
      rules,
      save,
    };
  },
  components: { AdminModal, NForm, NFormItem, NInput },
});
</script>
