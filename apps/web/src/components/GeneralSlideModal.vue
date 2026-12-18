<template>
  <AdminModal
    :title="title"
    :busy="isRequestOngoing || isUploading"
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
        :label-props="{ for: 'slide-label' }"
      >
        <n-input
          v-model:value="formValue.label"
          placeholder="Ex.: Novidades da semana"
          :input-props="{ id: 'slide-label' }"
        />
      </n-form-item>
      <AdminImageUpload
        :value="formValue.image ? [formValue.image] : []"
        :label="dictionary.labelImage"
        hint="Recomendado: 1600 x 467 px."
        :disabled="isRequestOngoing"
        @update:value="formValue.image = $event[0] || ''"
        @update:busy="isUploading = $event"
      />
      <n-form-item
        :label="dictionary.labelBackgroundColor"
        path="backgroundColor"
        :show-require-mark="false"
        :label-props="{ for: 'slide-color' }"
      >
        <n-input
          v-model:value="formValue.backgroundColor"
          placeholder="Ex.: #18A058"
          :input-props="{ id: 'slide-color' }"
        >
          <template #suffix>
            <span
              class="color-sample"
              :style="{ backgroundColor: formValue.backgroundColor }"
            ></span>
          </template>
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
import { optionalColor, requiredText } from '@/constants/adminValidators';
import AdminImageUpload from './AdminImageUpload.vue';
import AdminModal from './AdminModal.vue';

export default defineComponent({
  props: {
    slide: Object,
    isRequestOngoing: Boolean,
  },
  emits: ['update:show', 'save'],
  setup(props, { emit }) {
    const { dictionary } = storeToRefs(useDictionaryStore());
    const currentDictionary = dictionary.value.components.AdminSlides;

    const title = props.slide?.id
      ? currentDictionary.editSlide
      : currentDictionary.addSlide;
    const formValue = ref({
      label: '',
      image: '',
      backgroundColor: '',
      ...props.slide,
    });
    const isUploading = ref(false);

    const { formRef, rules, validate, showRefusal } = useAdminForm({
      label: requiredText('Informe a descrição do slide'),
      backgroundColor: optionalColor,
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
      isUploading,
    };
  },
  components: { AdminModal, NForm, NFormItem, NInput, AdminImageUpload },
});
</script>

<style scoped>
.color-sample {
  width: 18px;
  height: 18px;
  border: 1px solid rgba(128, 128, 128, 0.5);
  border-radius: 3px;
}
</style>
