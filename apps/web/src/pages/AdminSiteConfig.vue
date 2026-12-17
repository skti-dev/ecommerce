<template>
  <n-flex vertical>
    <n-h2 id="site-config"> {{ dictionary.siteConfig }} </n-h2>
    <n-form ref="siteForm" :model="formValue" :rules="rules">
      <n-form-item :label="dictionary.siteTitle">
        <n-input
          v-model:value="formValue.pageTitle"
          :placeholder="dictionary.sitePlaceholder"
        ></n-input>
      </n-form-item>
      <n-form-item :label="dictionary.faviconTitle">
        <n-upload
          :multiple="false"
          :max="1"
          :default-upload="false"
          @change="handleChange"
          accept=".favicon,.ico,.png"
          ref="filesRef"
          list-type="image"
          :default-file-list="defaultFileList"
          :show-preview-button="!!false"
          :key="`site-${defaultFileList.length}-${updateFileKey}`"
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
              Extensões permitidas: .ico, .png, .favicon. (16px x 16px
              recomendado)
            </n-p>
          </n-upload-dragger>
        </n-upload>
      </n-form-item>
      <n-form-item :label="dictionary.layoutTitle" style="flex: 1">
        <n-select
          v-model:value="formValue.pageLayout.content.layoutType"
          :placeholder="dictionary.layoutPlaceholder"
          :options="layoutOptions"
        ></n-select>
      </n-form-item>
      <n-flex horizontalGap="10" justify="center">
        <n-card
          title="Todos os produtos"
          size="small"
          :class="`n-card-small ${
            formValue.pageLayout.content.layoutType === 'all' ? 'active' : ''
          }`"
          @click="formValue.pageLayout.content.layoutType = 'all'"
        >
          <template #cover>
            <Icon size="200">
              <Grid28Filled />
            </Icon>
          </template>
          Selecione esse layout para exibir todos os produtos disponíveis.
        </n-card>
        <n-card
          title="Categorias"
          size="small"
          :class="`n-card-small ${
            formValue.pageLayout.content.layoutType === 'categories'
              ? 'active'
              : ''
          }`"
          @click="formValue.pageLayout.content.layoutType = 'categories'"
        >
          <template #cover>
            <Icon size="200">
              <SlideGrid24Filled />
            </Icon>
          </template>
          Selecione esse layout para exibir todos os produtos divididos por
          categorias.
        </n-card>
      </n-flex>
      <n-form-item
        style="margin-top: 10px"
        :label="dictionary.categoryTitle"
        v-show="formValue.pageLayout.content.layoutType === 'categories'"
      >
        <n-select
          v-model:value="formValue.pageLayout.content.categories"
          :placeholder="dictionary.categoryPlaceholder"
          multiple
          :options="categories"
        ></n-select>
      </n-form-item>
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

<script>
import { toast } from 'vue3-toastify';
import { ref, watch, nextTick } from 'vue';
import {
  NFlex,
  NForm,
  NSelect,
  NInput,
  NFormItem,
  NH2,
  NH3,
  NButton,
  NCard,
  NUpload,
  NUploadDragger,
  NP,
  NIcon,
} from 'naive-ui';
import { ArchiveOutline, SaveOutline } from '@vicons/ionicons5';
import { Grid28Filled, SlideGrid24Filled } from '@vicons/fluent';
import { Icon } from '@vicons/utils';
import { useDictionaryStore } from '@/stores/dictionary';
import { useCategoryStore } from '@/stores/category';
import { storeToRefs } from 'pinia';
import { useInformationStore } from '@/stores/information';
import { useFileUpload } from '@/composables/useFileUpload';

export default {
  setup() {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminInformation;

    const categoryStore = useCategoryStore();
    const { categories } = storeToRefs(categoryStore);

    const { uploadFile, getUrl } = useFileUpload();
    const updateFileKey = ref(0);

    const informationStore = useInformationStore();
    const { emptyInformation, editInformation, addInformation } =
      informationStore;
    const { information } = storeToRefs(informationStore);

    const formValue = ref({ ...emptyInformation });
    const siteForm = ref(null);

    const hasFormError = ref({
      pageTitle: true,
      faviconImage: false,
      pageLayout: {
        content: {
          type: 'all',
          categories: categories.value,
        },
      },
    });

    const validatePageTitle = (_rule, value) => {
      if (!value || !value.trim()) {
        hasFormError.value.pageTitle = true;
        return false;
      }
      hasFormError.value.pageTitle = false;
      return true;
    };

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

    const filesRef = ref(null);
    const defaultFileList = ref([]);

    const handleUpload = async (file) => {
      if (!file) {
        formValue.value.faviconImage = '';
        return;
      }

      const response = await uploadFile(file);

      if (response.error) {
        updateFileKey.value += 1;
        toast.error(response.error, { closeOnClick: true });
        return;
      }

      formValue.value.faviconImage = response.name;
    };

    const handleChange = (param) => {
      const { file, fileList } = param;
      const validExtensions = [
        'image/ico',
        'image/png',
        'image/x-icon',
        'image/vnd.microsoft.icon',
        'image/icon',
        'image/favicon',
      ];
      if (!validExtensions.includes(file.type)) {
        toast.error('Extensão inválida', { closeOnClick: true });
        throw new Error('Invalid extension');
      }

      handleUpload(fileList[0]?.file);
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
          if (newInformation.faviconImage) {
            const faviconImage = newInformation.faviconImage;
            defaultFileList.value = [
              {
                id: 1,
                name: faviconImage,
                type: `image/${faviconImage.split('.').pop()}`,
                url: getUrl(faviconImage),
                status: 'finished',
              },
            ];
          }
          formValue.value = { ...newInformation };
          nextTick(async () => {
            await verifyFormIsValid();
          });
        }
      },
      { immediate: true }
    );

    const rules = {
      pageTitle: {
        required: true,
        validator: validatePageTitle,
        trigger: 'blur',
      },
      faviconImage: {
        required: false,
        trigger: 'blur',
      },
      pageLayout: {
        content: {
          type: {
            required: true,
            trigger: 'change',
          },
          categories: {
            required: false,
            trigger: 'change',
          },
        },
      },
    };

    return {
      updateFileKey,
      defaultFileList,
      filesRef,
      handleChange,
      dictionary: currentDictionary,
      formValue,
      saveInformation,
      layoutOptions: [
        { label: 'Todos produtos', value: 'all' },
        { label: 'Categorias', value: 'categories' },
      ],
      categories,
      rules,
      siteForm,
      handleValidateClick,
    };
  },
  components: {
    ArchiveOutline,
    NH2,
    NH3,
    NFlex,
    NForm,
    NInput,
    NFormItem,
    NButton,
    SaveOutline,
    Icon,
    NSelect,
    Grid28Filled,
    SlideGrid24Filled,
    NCard,
    NUpload,
    NUploadDragger,
    NP,
    NIcon,
  },
};
</script>
