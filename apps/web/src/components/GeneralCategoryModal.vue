<template>
  <div class="ui-blocker fade-in" @click="closeModal"></div>
  <div class="ui-cart slide-in">
    <n-button
      :aria-label="`Fechar ${title}`"
      secondary
      round
      type="error"
      @click="closeModal"
      class="ui-close-button"
    >
      <Icon>
        <Times :size="14" />
      </Icon>
    </n-button>
    <h2 class="ui-cart-title" v-text="title"></h2>
    <div class="ui-cart-content flex-start">
      <n-form ref="categoryForm" :model="formValue" :rules="rules" :size="size">
        <n-form-item :label="dictionary.labelName" path="label">
          <n-input
            v-model:value="formValue.label"
            :placeholder="dictionary.labelName"
            :disabled="isRequestOngoing"
          />
        </n-form-item>
      </n-form>
      <span style="transform: translateY(-20px); width: 100%">
        Caracteres especiais não são permitidos
      </span>
      <n-flex justify="end" class="actions" style="flex: unset">
        <n-button
          :aria-label="`${dictionary.btnSave}`"
          type="info"
          strong
          :disabled="isRequestOngoing"
          @click="saveCategory"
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
import { NForm, NFormItem, NInput, NButton, NFlex } from 'naive-ui';
import { Times } from '@vicons/fa';
import { SaveOutline } from '@vicons/ionicons5';
import { Icon } from '@vicons/utils';
import { toast } from 'vue3-toastify';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { handleEscapeKey } from '@/constants/utils';

export default defineComponent({
  props: {
    category: Object,
    isRequestOngoing: Boolean,
  },
  emits: ['update:show', 'save'],
  setup(props, { emit }) {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminCategories;

    const formValue = ref({
      label: '',
    });

    const title = ref(currentDictionary.addCategories);

    const categoryForm = ref(null);

    const hasFormError = ref({
      label: true,
    });

    const closeModal = () => {
      emit('update:show', false);
    };

    const handleError = () => {
      toast.error(currentDictionary.invalidFormData, { closeOnClick: true });
    };

    const validateLabel = (_rule, value) => {
      const regexSpecialChar = /[!@#$%^&*(),.?":{}|<>\/]/g;
      if (regexSpecialChar.test(value)) {
        hasFormError.value.label = true;
        return false;
      }

      if (!value || !value.trim()) {
        hasFormError.value.label = true;
        return false;
      }
      hasFormError.value.label = false;
      return true;
    };

    const verifyFormIsValid = () => {
      return categoryForm.value
        .validate()
        .then(() => true)
        .catch(() => {
          handleError();
          return false;
        });
    };

    const saveCategory = async () => {
      if (await verifyFormIsValid()) {
        emit('save', formValue.value);
      }
    };

    const rules = {
      label: {
        required: true,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
        validator: validateLabel,
      },
    };

    watch(
      () => props.category,
      (newCategory) => {
        let hasAnyValid = false;
        Object.values(props.category)?.forEach((str) => {
          if (str || str == '0') hasAnyValid = true;
        });

        if (hasAnyValid) {
          formValue.value = { ...newCategory };
          title.value = currentDictionary.editProduct;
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
      saveCategory,
      rules,
      size: 'medium',
      categoryForm,
      title,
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
