<template>
  <div class="ui-blocker fade-in" @click="closeModal"></div>
  <div class="ui-cart slide-in">
    <n-button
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
      <n-form ref="slideForm" :model="formValue" :rules="rules" :size="size">
        <n-form-item :label="dictionary.labelName" path="label">
          <n-input
            v-model:value="formValue.label"
            :placeholder="dictionary.labelName"
            :disabled="isRequestOngoing"
          />
        </n-form-item>
        <n-form-item :label="dictionary.labelImage">
          <n-upload
            :multiple="false"
            :max="1"
            :default-upload="false"
            @change="handleChange"
            accept="image/*,video/*"
            ref="filesRef"
            list-type="image"
            :default-file-list="defaultFileList"
            :show-preview-button="!!false"
            :key="`slide-${defaultFileList.length}-${updateFileKey}`"
          >
            <n-upload-dragger :multiple="false" style="margin-top: 10px">
              <div style="margin-bottom: 12px">
                <n-icon size="48" depth="3">
                  <ArchiveOutline />
                </n-icon>
              </div>
              <n-p style="font-size: 16px; margin: 0">
                Clique ou arraste o arquivo para esta área para fazer o upload.
              </n-p>
              <n-p depth="3" style="margin: 8px 0 0 0">
                Apenas arquivos de imagem são suportados. (300px x 300px min.
                recomendado)
              </n-p>
            </n-upload-dragger>
          </n-upload>
        </n-form-item>
        <n-form-item
          :label="dictionary.labelBackgroundColor"
          path="backgroundColor"
        >
          <n-input
            v-model:value="formValue.backgroundColor"
            :placeholder="dictionary.labelBackgroundColor"
            :disabled="isRequestOngoing"
          />
        </n-form-item>
      </n-form>

      <n-flex justify="end" class="actions">
        <n-button
          type="info"
          :aria-label="`${dictionary.btnSave}`"
          strong
          @click="saveSlide"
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
  NUpload,
  NUploadDragger,
  NP,
  NIcon,
} from 'naive-ui';
import { Times } from '@vicons/fa';
import { ArchiveOutline, SaveOutline } from '@vicons/ionicons5';
import { Icon } from '@vicons/utils';
import { toast } from 'vue3-toastify';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { handleEscapeKey } from '@/constants/utils';
import { useFileUpload } from '@/composables/useFileUpload';

export default defineComponent({
  props: {
    slide: Object,
    isRequestOngoing: Boolean,
  },
  emits: ['update:show', 'save'],
  setup(props, { emit }) {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminSlides;

    const { uploadFile, getUrl } = useFileUpload();
    const updateFileKey = ref(0);

    const formValue = ref({
      label: '',
      image: '',
      backgroundColor: '',
    });

    const title = ref(currentDictionary.addSlide);

    const slideForm = ref(null);

    const hasFormError = ref({
      label: true,
      backgroundColor: false,
      image: false,
    });

    const closeModal = () => {
      emit('update:show', false);
    };

    const handleError = () => {
      toast.error(currentDictionary.invalidFormData, { closeOnClick: true });
    };

    const validateLabel = (_rule, value) => {
      if (!value || !value.trim()) {
        hasFormError.value.label = true;
        return false;
      }
      hasFormError.value.label = false;
      return true;
    };

    const validateImage = (_rule, value) => {
      hasFormError.value.image = false;
      return true;
    };

    const validateBackgroundColor = (_rule, value) => {
      hasFormError.value.backgroundColor = false;
      return true;
    };

    const verifyFormIsValid = () => {
      return slideForm.value
        .validate()
        .then(() => true)
        .catch(() => {
          handleError();
          return false;
        });
    };

    const saveSlide = async () => {
      if (await verifyFormIsValid()) {
        emit('save', formValue.value);
      }
    };

    const defaultFileList = ref([]);
    const filesRef = ref(null);

    const handleUpload = async (file) => {
      if (!file) {
        formValue.value.image = '';
        return;
      }

      const response = await uploadFile(file);

      if (response.error) {
        updateFileKey.value += 1;
        toast.error(response.error, { closeOnClick: true });
        return;
      }

      formValue.value.image = response.name;
    };

    const handleChange = (param) => {
      const { file, fileList } = param;
      const validExtensions = [
        'image/png',
        'image/jpeg',
        'image/jpg',
        'image/svg+xml',
        'image/webp',
        'image/gif',
        'image/bmp',
        'image/tiff',
        'image/ico',
      ];
      if (!validExtensions.includes(file.type)) {
        toast.error('Extensão inválida', { closeOnClick: true });
        throw new Error('Invalid extension');
      }

      handleUpload(fileList[0]?.file);
    };

    const rules = {
      label: {
        required: true,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
        validator: validateLabel,
      },
      image: {
        required: false,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
        validator: validateImage,
      },
      backgroundColor: {
        required: false,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
        validator: validateBackgroundColor,
      },
    };

    watch(
      () => props.slide,
      (newSlide) => {
        let hasAnyValid = false;
        Object.values(props.slide)?.forEach((str) => {
          if (str || str == '0') hasAnyValid = true;
        });

        if (hasAnyValid) {
          if (newSlide.image) {
            try {
              const image = newSlide.image;

              defaultFileList.value = [
                {
                  id: 1,
                  name: image,
                  type: `image/${image.split('.').pop()}`,
                  url: getUrl(image),
                  status: 'finished',
                },
              ];
            } catch (err) {
              console.error('Error parse images (slides): ', err);
            }
          }
          formValue.value = { ...newSlide };
          title.value = currentDictionary.editSlide;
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
      saveSlide,
      rules,
      size: 'medium',
      slideForm,
      title,
      defaultFileList,
      filesRef,
      handleChange,
      updateFileKey,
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
    NUpload,
    NUploadDragger,
    NP,
    NIcon,
    ArchiveOutline,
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
