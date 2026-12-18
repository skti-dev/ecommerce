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
        :label-props="{ for: 'update-label' }"
      >
        <n-input
          v-model:value="formValue.label"
          placeholder="Ex.: Frete grátis esta semana"
          :input-props="{ id: 'update-label' }"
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
import { requiredText } from '@/constants/adminValidators';
import AdminModal from './AdminModal.vue';

export default defineComponent({
  props: {
    update: Object,
    isRequestOngoing: Boolean,
  },
  emits: ['update:show', 'save'],
  setup(props, { emit }) {
    const { dictionary } = storeToRefs(useDictionaryStore());
    const currentDictionary = dictionary.value.components.AdminUpdates;

    const title = props.update?.id
      ? currentDictionary.editUpdate
      : currentDictionary.addUpdate;
    const formValue = ref({ label: '', ...props.update });

    const { formRef, rules, validate, showRefusal } = useAdminForm({
      label: requiredText('Escreva a mensagem que aparece na loja'),
    });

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
