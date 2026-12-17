<template>
  <n-form ref="brandForm" :model="formValue" :rules="rules" size="medium">
    <n-flex>
      <n-form-item :label="dictionary.brandLabel" style="flex: 1">
        <n-input
          v-model:value="formValue.brandName"
          :placeholder="dictionary.brandPlaceholder"
        ></n-input>
      </n-form-item>
      <n-form-item :label="dictionary.shortBrandLabel">
        <n-input
          v-model:value="formValue.shortBrandName"
          :placeholder="dictionary.shortBrandPlaceholder"
        ></n-input>
      </n-form-item>
    </n-flex>
    <n-form-item :label="dictionary.brandUrlLabel">
      <n-upload
        :multiple="false"
        :max="1"
        :default-upload="false"
        @change="handleChange"
        accept="image/*"
        ref="filesRef"
        list-type="image"
        :default-file-list="defaultFileList"
        :show-preview-button="!!false"
        :key="`light_${defaultFileList.length}_${updateFileKey}`"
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
            Apenas arquivos de imagem são suportados. (100px x 100px
            recomendado)
          </n-p>
        </n-upload-dragger>
      </n-upload>
    </n-form-item>
    <n-form-item :label="'Logo da Marca para modo escuro'">
      <n-upload
        :multiple="false"
        :max="1"
        :default-upload="false"
        @change="handleChangeDarkMode"
        accept="image/*"
        ref="filesRef"
        list-type="image"
        :default-file-list="defaultFileListDarkMode"
        :show-preview-button="!!false"
        :key="`dark_${defaultFileListDarkMode.length}_${updateFileKey}`"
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
            Apenas arquivos de imagem são suportados. (100px x 100px
            recomendado)
          </n-p>
        </n-upload-dragger>
      </n-upload>
    </n-form-item>
    <n-form-item :label="dictionary.brandCnpj">
      <n-input
        v-model:value="formValue.brandDocument"
        :placeholder="dictionary.brandCnpjPlaceholder"
      ></n-input>
    </n-form-item>
    <n-form-item :label="dictionary.brandSendWithdrawalTo">
      <n-input
        v-model:value="formValue.brandSendWithdrawalFor"
        :placeholder="dictionary.brandSendWithdrawalToPlaceholder"
      ></n-input>
    </n-form-item>
    <fieldset>
      <legend v-text="dictionary.address"></legend>
      <n-form-item :label="dictionary.labelCep">
        <n-input
          v-model:value="formValue.address.zipCode"
          :placeholder="dictionary.labelCep"
          v-mask="'#####-###'"
        ></n-input>
      </n-form-item>
      <n-flex>
        <n-form-item :label="dictionary.labelCity" style="flex: 1">
          <n-input
            v-model:value="formValue.address.city"
            :placeholder="dictionary.labelCity"
            disabled
          ></n-input>
        </n-form-item>
        <n-form-item :label="dictionary.labelState">
          <n-input
            v-model:value="formValue.address.state"
            :placeholder="dictionary.labelState"
            disabled
          ></n-input>
        </n-form-item>
      </n-flex>
      <n-flex>
        <n-form-item :label="dictionary.labelStreet" style="flex: 1">
          <n-input
            v-model:value="formValue.address.street"
            :placeholder="dictionary.labelStreet"
            disabled
          ></n-input>
        </n-form-item>
        <n-form-item :label="dictionary.labelNumber">
          <n-input
            v-model:value="formValue.address.number"
            :placeholder="dictionary.labelNumber"
            :disabled="isLoadingCep || !isCepValid"
            ref="addressNumberInput"
          ></n-input>
        </n-form-item>
      </n-flex>
      <n-form-item :label="dictionary.observation" style="flex: 1">
        <n-input
          v-model:value="formValue.address.complement"
          :placeholder="dictionary.observation"
          :disabled="isLoadingCep || !isCepValid"
        ></n-input>
      </n-form-item>
      <n-form-item :label="dictionary.neighborhood">
        <n-input
          v-model:value="formValue.address.neighborhood"
          :placeholder="dictionary.neighborhood"
          disabled
        ></n-input>
      </n-form-item>
    </fieldset>
    <fieldset>
      <legend v-text="dictionary.socialMedias"></legend>
      <n-form-item :label="`${dictionary.linkFrom} Facebook`">
        <n-input
          v-model:value="formValue.socialMedias.facebook"
          :placeholder="`${dictionary.urlFrom} Facebook`"
        ></n-input>
      </n-form-item>
      <n-form-item :label="`${dictionary.linkFrom} Instagram`">
        <n-input
          v-model:value="formValue.socialMedias.instagram"
          :placeholder="`${dictionary.urlFrom} Instagram`"
        ></n-input>
      </n-form-item>
      <n-form-item :label="`${dictionary.linkFrom} WhatsApp`">
        <n-input
          v-model:value="formValue.socialMedias.whatsapp"
          :placeholder="`${dictionary.urlFrom} WhatsApp`"
        ></n-input>
      </n-form-item>
      <n-form-item :label="`${dictionary.linkFrom} X`">
        <n-input
          v-model:value="formValue.socialMedias.twitter"
          :placeholder="`${dictionary.urlFrom} X`"
        ></n-input>
      </n-form-item>
      <n-form-item :label="`${dictionary.linkFrom} TikTok`">
        <n-input
          v-model:value="formValue.socialMedias.tiktok"
          :placeholder="`${dictionary.urlFrom} TikTok`"
        ></n-input>
      </n-form-item>
      <n-form-item :label="`${dictionary.linkFrom} LinkedIn`">
        <n-input
          v-model:value="formValue.socialMedias.linkedin"
          :placeholder="`${dictionary.urlFrom} LinkedIn`"
        ></n-input>
      </n-form-item>
      <n-form-item :label="`${dictionary.linkFrom} YouTube`">
        <n-input
          v-model:value="formValue.socialMedias.youtube"
          :placeholder="`${dictionary.urlFrom} YouTube`"
        ></n-input>
      </n-form-item>
    </fieldset>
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
</template>

<script>
import { ref, watch, nextTick, defineComponent } from 'vue';
import { useInformationStore } from '@/stores/information';
import {
  NFlex,
  NForm,
  NSelect,
  NInput,
  NFormItem,
  NButton,
  NUpload,
  NUploadDragger,
  NP,
  NIcon,
} from 'naive-ui';
import { useDictionaryStore } from '@/stores/dictionary';
import { ArchiveOutline, SaveOutline } from '@vicons/ionicons5';
import { Icon } from '@vicons/utils';
import { toast } from 'vue3-toastify';
import { storeToRefs } from 'pinia';
import { validateCep } from '@/constants/utils';
import { useFileUpload } from '@/composables/useFileUpload';

export default defineComponent({
  setup() {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminInformation;

    const informationStore = useInformationStore();
    const { emptyInformation, editInformation, addInformation } =
      informationStore;
    const { information } = storeToRefs(informationStore);

    const { uploadFile, getUrl } = useFileUpload();

    const formValue = ref({ ...emptyInformation });
    const brandForm = ref(null);
    const isLoadingCep = ref(false);
    const isCepValid = ref(false);
    const addressNumberInput = ref(null);
    const defaultFileList = ref([]);
    const updateFileKey = ref(0);
    const defaultFileListDarkMode = ref([]);

    const filesRef = ref(null);

    const hasFormError = ref({
      brandName: true,
      shortBrandName: false,
      brandImage: false,
      brandImageDarkMode: false,
      brandDocument: false,
      brandSendWithdrawalFor: false,
      address: {
        street: false,
        number: false,
        complement: false,
        neighborhood: false,
        city: false,
        state: false,
        zipCode: false,
      },
      socialMedias: {
        facebook: false,
        instagram: false,
        twitter: false,
        linkedin: false,
        youtube: false,
        tiktok: false,
        whatsapp: false,
      },
    });

    const validateBrandName = (_rule, value) => {
      if (!value || !value.trim()) {
        hasFormError.value.brandName = true;
        return false;
      }
      hasFormError.value.brandName = false;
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
          if (newInformation.brandImage) {
            const brandImage = newInformation.brandImage;

            defaultFileList.value = [
              {
                id: 1,
                name: brandImage,
                type: `image/${brandImage.split('.').pop()}`,
                url: getUrl(brandImage),
                status: 'finished',
              },
            ];
          }

          if (newInformation.brandImageDarkMode) {
            const brandImageDarkMode = newInformation.brandImageDarkMode;

            defaultFileListDarkMode.value = [
              {
                id: 1,
                name: brandImageDarkMode,
                type: `image/${brandImageDarkMode.split('.').pop()}`,
                url: getUrl(brandImageDarkMode),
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

    watch(
      () => formValue.value.address.zipCode,
      async () => {
        if (isLoadingCep.value) return;
        isLoadingCep.value = true;

        const resetFormAddress = () => {
          formValue.value.address.street = '';
          formValue.value.address.neighborhood = '';
          formValue.value.address.city = '';
          formValue.value.address.state = '';
          formValue.value.address.number = '';
          formValue.value.address.complement = '';
        };

        if (!validateCep(formValue.value.address.zipCode)) {
          resetFormAddress();
          isLoadingCep.value = false;
          isCepValid.value = false;
          return;
        }

        isCepValid.value = true;
        const cep = formValue.value.address.zipCode;
        let hasError = false;
        try {
          const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
          const data = await response.json();
          if (data.erro) throw new Error('Invalid CEP');
          formValue.value.address.street = data.logradouro;
          formValue.value.address.neighborhood = data.bairro;
          formValue.value.address.city = data.localidade;
          formValue.value.address.state = data.uf;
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
      brandName: {
        required: true,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
        validator: validateBrandName,
      },
      shortBrandName: {
        required: false,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
      },
      brandImage: {
        required: false,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
      },
      brandDocument: {
        required: false,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
      },
      brandSendWithdrawalFor: {
        required: false,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
      },
      address: {
        street: {
          required: false,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
        },
        number: {
          required: false,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
        },
        complement: {
          required: false,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
        },
        neighborhood: {
          required: false,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
        },
        city: {
          required: false,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
        },
        state: {
          required: false,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
        },
        zipCode: {
          required: false,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
        },
      },
      socialMedias: {
        facebook: {
          required: false,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
        },
        instagram: {
          required: false,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
        },
        twitter: {
          required: false,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
        },
        linkedin: {
          required: false,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
        },
        youtube: {
          required: false,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
        },
        tiktok: {
          required: false,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
        },
        whatsapp: {
          required: false,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
        },
      },
    };

    const handleFileUpload = async (file, key) => {
      if (!file) {
        formValue.value[key] = '';
        return;
      }

      const response = await uploadFile(file);

      if (response.error) {
        updateFileKey.value += 1;
        toast.error(response.error, { closeOnClick: true });
        return;
      }

      formValue.value[key] = response.name;
    };

    const handleUpload = async (file) => {
      await handleFileUpload(file, 'brandImage');
    };

    const handleUploadDarkMode = async (file) => {
      await handleFileUpload(file, 'brandImageDarkMode');
    };

    const validateFile = (file) => {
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
        return false;
      }

      return true;
    };

    const handleChange = (param) => {
      const { file, fileList } = param;
      if (!validateFile(file)) return;
      handleUpload(fileList[0]?.file);
    };

    const handleChangeDarkMode = (param) => {
      const { file, fileList } = param;
      if (!validateFile(file)) return;
      handleUploadDarkMode(fileList[0]?.file);
    };

    return {
      dictionary: currentDictionary,
      formValue,
      saveInformation,
      brandForm,
      handleValidateClick,
      rules,
      isLoadingCep,
      isCepValid,
      addressNumberInput,
      handleChange,
      filesRef,
      defaultFileList,
      defaultFileListDarkMode,
      handleChangeDarkMode,
      updateFileKey,
    };
  },
  components: {
    ArchiveOutline,
    NIcon,
    NUploadDragger,
    NP,
    NFlex,
    NForm,
    NInput,
    NFormItem,
    NButton,
    SaveOutline,
    Icon,
    NSelect,
    NUpload,
  },
});
</script>
