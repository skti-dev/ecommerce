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
        :label-props="{ for: 'category-label' }"
      >
        <n-input
          v-model:value="formValue.label"
          placeholder="Ex.: Bebidas"
          :input-props="{ id: 'category-label' }"
        />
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
import { requiredName } from '@/constants/adminValidators';
import AdminModal from './AdminModal.vue';

export default defineComponent({
  props: {
    category: Object,
    isRequestOngoing: Boolean,
  },
  emits: ['update:show', 'save'],
  setup(props, { emit }) {
    const { dictionary } = storeToRefs(useDictionaryStore());
    const currentDictionary = dictionary.value.components.AdminCategories;

    const title = props.category?.id
      ? currentDictionary.editCategories
      : currentDictionary.addCategories;
    const formValue = ref({ label: '', ...props.category });

    const { formRef, rules, validate, showRefusal } = useAdminForm(
      {
        label: requiredName(
          'Informe o nome da categoria',
          /[!@#$%^&*(),.?":{}|<>/]/g
        ),
      },
      { query_label: 'label', 'Já existe um registro igual': 'label' }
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
