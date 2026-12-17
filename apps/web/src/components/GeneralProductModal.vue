<template>
  <div class="ui-blocker fade-in" @click="closeModal"></div>
  <div class="ui-cart slide-in">
    <n-button
      secondary
      round
      type="error"
      @click="closeModal"
      class="ui-close-button"
      :aria-label="`Fechar ${title}`"
    >
      <Icon>
        <Times :size="14" />
      </Icon>
    </n-button>
    <h2 class="ui-cart-title" v-text="title"></h2>
    <n-layout
      class="ui-cart-content flex-start"
      style="max-height: calc(100% - 150px); flex: 1; width: 100%"
      :native-scrollbar="false"
      :content-style="{ padding: '0 20px 0 0' }"
    >
      <n-form ref="productForm" :model="formValue" :rules="rules" :size="size">
        <n-flex>
          <n-form-item
            style="flex: 1"
            :label="dictionary.labelName"
            path="product_name"
          >
            <n-input
              v-model:value="formValue.product_name"
              :placeholder="dictionary.labelName"
              :disabled="isRequestOngoing"
            />
          </n-form-item>
          <n-form-item :label="dictionary.labelIsActive" path="is_active">
            <n-switch v-model:value="formValue.is_active" />
          </n-form-item>
        </n-flex>
        <n-form-item :label="dictionary.labelCategory" path="product_category">
          <span
            style="
              width: 100%;
              font-size: 0.85rem;
              position: absolute;
              transform: translate(2px, 4px);
            "
            >Obs: Selecione a primeira categoria como sendo a principal.</span
          >
          <n-select
            style="transform: translateY(12px)"
            v-model:value="formValue.product_category"
            :placeholder="dictionary.categoryPlaceholder"
            multiple
            :options="categories"
            :disabled="isRequestOngoing"
          ></n-select>
        </n-form-item>
        <n-form-item :label="dictionary.labelDescription" path="description">
          <n-input
            v-model:value="formValue.description"
            :placeholder="dictionary.labelDescription"
            type="textarea"
          />
        </n-form-item>
        <n-form-item :label="dictionary.labelCst" path="cst">
          <n-select
            v-model:value="formValue.cst"
            placeholder="CST"
            :options="cstOptions"
            filterable
            :disabled="isRequestOngoing"
          ></n-select>
        </n-form-item>
        <n-flex align="center">
          <n-form-item
            style="flex: 1"
            :label="dictionary.labelNcmsh"
            path="ncmsh"
          >
            <n-select
              v-model:value="formValue.ncmsh"
              placeholder="NCM/SH"
              :options="ncmshOptions"
              filterable
              :disabled="isRequestOngoing"
            ></n-select>
          </n-form-item>
          <n-button
            round
            tertiary
            type="success"
            v-tippy="`Acesse a tabela completa para facilitar a busca`"
            @click="handleOpenNcmWindow()"
          >
            <template #icon>
              <Icon>
                <DataTableReference />
              </Icon>
            </template>
          </n-button>
        </n-flex>
        <n-flex>
          <n-form-item
            style="flex: 1"
            :label="dictionary.labelPrice"
            path="price"
          >
            <n-input
              v-model:value="formValue.price"
              :placeholder="dictionary.labelPrice"
              v-money-format
              :disabled="isRequestOngoing"
            >
              <template #prefix>
                <span>R$</span>
              </template>
            </n-input>
          </n-form-item>
          <n-form-item
            :label="dictionary.labelDiscountPercentage"
            path="discount_percentage"
            style="flex: 1"
          >
            <n-input
              v-model:value="formValue.discount_percentage"
              :placeholder="dictionary.labelDiscountPercentage"
              :disabled="isRequestOngoing"
              v-mask="'##'"
            >
              <template #suffix>
                <span>%</span>
              </template>
            </n-input>
            <span v-if="formValue.discount_percentage" class="ui-final-price">
              {{ discountedPrice }}
            </span>
          </n-form-item>
        </n-flex>
        <n-flex>
          <n-form-item
            style="flex: 1"
            :label="dictionary.labelStock"
            path="stock"
          >
            <n-input
              :disabled="isRequestOngoing"
              v-model:value="formValue.stock"
              :placeholder="dictionary.labelStock"
              type="number"
            />
          </n-form-item>
          <n-form-item
            style="flex: 1"
            label="Unidade de medida"
            path="measure_unit"
          >
            <n-select
              v-model:value="formValue.measure_unit"
              placeholder="Unidade de medida"
              :options="measures"
              filterable
              :disabled="isRequestOngoing"
            ></n-select>
          </n-form-item>
        </n-flex>
        <fieldset style="margin-bottom: 10px">
          <legend>Dimensões</legend>
          <sub style="line-height: 14px; display: block; margin-bottom: 10px"
            >As dimensões são usadas para o cálculo de frete, se achar
            pertinente para o cliente final, informe as medidas do produto na
            descrição.</sub
          >
          <n-flex :wrap="true">
            <n-form-item
              style="flex: 1; min-width: 100px"
              :label="dictionary.labelWidth"
              path="dimensions.width"
            >
              <n-input
                v-model:value="formValue.dimensions.width"
                :placeholder="dictionary.labelWidth"
                :disabled="isRequestOngoing"
                type="number"
              />
            </n-form-item>
            <n-form-item
              style="flex: 1; min-width: 100px"
              :label="dictionary.labelHeight"
              path="dimensions.height"
            >
              <n-input
                v-model:value="formValue.dimensions.height"
                :placeholder="dictionary.labelHeight"
                :disabled="isRequestOngoing"
                type="number"
              />
            </n-form-item>
          </n-flex>
          <n-flex :wrap="true">
            <n-form-item
              style="flex: 1; min-width: 100px"
              :label="dictionary.labelLength"
              path="dimensions.length"
            >
              <n-input
                v-model:value="formValue.dimensions.length"
                :placeholder="dictionary.labelLength"
                :disabled="isRequestOngoing"
                type="number"
              />
            </n-form-item>
            <n-form-item
              style="flex: 1; min-width: 100px"
              :label="dictionary.labelWeight"
              path="dimensions.weight"
            >
              <n-input
                v-model:value="formValue.dimensions.weight"
                :placeholder="dictionary.labelWeight"
                :disabled="isRequestOngoing"
                type="number"
              />
            </n-form-item>
          </n-flex>
        </fieldset>
        <n-form-item :label="'Imagens do produto'">
          <n-upload
            :multiple="true"
            :max="5"
            :default-upload="false"
            @change="handleChange"
            accept="image/*"
            ref="filesRef"
            list-type="image"
            :default-file-list="defaultFileList"
            :show-preview-button="!!false"
            :disabled="isRequestOngoing"
            :key="`general-product-${defaultFileList.length}-${updateFileKey}`"
          >
            <n-upload-dragger :multiple="false" style="margin-top: 10px">
              <div style="margin-bottom: 12px">
                <n-icon size="30" depth="3">
                  <ArchiveOutline />
                </n-icon>
              </div>
              <n-p style="font-size: 16px; margin: 0">
                Clique ou arraste os arquivos para esta área para fazer o
                upload.
              </n-p>
              <n-p depth="3" style="margin: 8px 0 0 0">
                Apenas arquivos de imagem são suportados, 2 MB por arquivo e 10
                MB por upload. (1200px x 1200px recomendado)
              </n-p>
            </n-upload-dragger>
          </n-upload>
        </n-form-item>
      </n-form>
    </n-layout>
    <n-flex justify="end" class="actions">
      <n-button
        type="info"
        :aria-label="`${dictionary.btnSave}`"
        strong
        @click="saveProduct"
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
</template>

<script>
import {
  defineComponent,
  ref,
  watch,
  nextTick,
  onMounted,
  onUnmounted,
  computed,
} from 'vue';
import {
  NForm,
  NFormItem,
  NInput,
  NButton,
  NFlex,
  NSelect,
  NSwitch,
  NUpload,
  NUploadDragger,
  NP,
  NIcon,
  NLayout,
} from 'naive-ui';
import { Times } from '@vicons/fa';
import { ArchiveOutline, SaveOutline } from '@vicons/ionicons5';
import { DataTableReference } from '@vicons/carbon';
import { Icon } from '@vicons/utils';
import { toast } from 'vue3-toastify';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import {
  addCurrencyMask,
  handleEscapeKey,
  parseCurrencyString,
} from '@/constants/utils';
import { useCategoryStore } from '@/stores/category';
import { measures, cstOptions, loadNcmshOptions } from '@/constants/variables';
import { useFileUpload } from '@/composables/useFileUpload';

export default defineComponent({
  props: {
    product: Object,
    isRequestOngoing: Boolean,
  },
  emits: ['update:show', 'save'],
  setup(props, { emit }) {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminProducts;

    const categoryStore = useCategoryStore();
    const { categories } = storeToRefs(categoryStore);

    const { uploadFile, getUrl } = useFileUpload();
    const ncmshOptions = ref([]);
    loadNcmshOptions().then((options) => (ncmshOptions.value = options));
    // id do arquivo no formulário -> nome salvo no servidor
    const uploaded = new Map();
    const updateFileKey = ref(0);

    const formValue = ref({
      product_name: '',
      cst: '',
      ncmsh: '',
      categories: [],
      price: '',
      stock: '0',
      measure_unit: '',
      dimensions: {
        width: '0',
        height: '0',
        length: '0',
        weight: '0',
      },
      is_active: true,
      discount_percentage: '0',
      description: '',
      images: [],
    });

    const title = ref(currentDictionary.addProduct);

    const productForm = ref(null);

    const hasFormError = ref({
      product_name: true,
      measure_unit: true,
      categories: false,
      stock: true,
      dimensions: {
        width: true,
        height: true,
        length: true,
        weight: true,
      },
      is_active: false,
      price: true,
      discount_percentage: true,
      description: true,
    });

    const closeModal = () => {
      emit('update:show', false);
    };

    const handleError = () => {
      toast.error(currentDictionary.invalidFormData, { closeOnClick: true });
    };

    const validateStock = (_rule, value) => {
      if (value < 0 || isNaN(value)) {
        hasFormError.value.stock = true;
        return false;
      }
      hasFormError.value.stock = false;
      return true;
    };

    const validateProductName = (_rule, value) => {
      if (!value || !value.trim()) {
        hasFormError.value.product_name = true;
        return false;
      }
      hasFormError.value.product_name = false;
      return true;
    };

    const validateCategory = (_rule, value) => {
      if (!value || !value.length) {
        hasFormError.value.categories = false;
        return true;
      }
      hasFormError.value.categories = false;
      return true;
    };

    const validateDescription = (_rule, value) => {
      if (!value || !value.trim()) {
        hasFormError.value.description = true;
        return false;
      }
      return true;
    };

    const validateMeasureUnit = (_rule, value) => {
      if (!value || !value.trim()) {
        hasFormError.value.measure_unit = true;
        return false;
      }
      return true;
    };

    const validatePrice = (_rule, value) => {
      const price = parseCurrencyString(value);
      if (price < 0 || isNaN(price)) {
        hasFormError.value.price = true;
        return false;
      }
      hasFormError.value.price = false;
      return true;
    };

    const validateDiscountPercentage = (_rule, value) => {
      if (
        parseInt(value) > 100 ||
        parseInt(value) < 0 ||
        value === '' ||
        `${value}`.trim() === ''
      ) {
        hasFormError.value.discount_percentage = true;
        return false;
      }
      hasFormError.value.discount_percentage = false;
      return true;
    };

    const validateWidth = (_rule, value) => {
      if (
        value < 0 ||
        isNaN(value) ||
        value === '' ||
        `${value}`.trim() === ''
      ) {
        hasFormError.value.dimensions.width = true;
        return false;
      }
      hasFormError.value.dimensions.width = false;
      return true;
    };

    const validateHeight = (_rule, value) => {
      if (
        value < 0 ||
        isNaN(value) ||
        value === '' ||
        `${value}`.trim() === ''
      ) {
        hasFormError.value.dimensions.height = true;
        return false;
      }
      hasFormError.value.dimensions.height = false;
      return true;
    };

    const validateLength = (_rule, value) => {
      if (
        value < 0 ||
        isNaN(value) ||
        value === '' ||
        `${value}`.trim() === ''
      ) {
        hasFormError.value.dimensions.length = true;
        return false;
      }
      hasFormError.value.dimensions.length = false;
      return true;
    };

    const validateWeight = (_rule, value) => {
      if (
        value < 0 ||
        isNaN(value) ||
        value === '' ||
        `${value}`.trim() === ''
      ) {
        hasFormError.value.dimensions.weight = true;
        return false;
      }
      hasFormError.value.dimensions.weight = false;
      return true;
    };

    const verifyFormIsValid = () => {
      return productForm.value
        .validate()
        .then(() => true)
        .catch(() => {
          handleError();
          return false;
        });
    };

    const saveProduct = async () => {
      if (await verifyFormIsValid()) {
        emit('save', formValue.value);
      }
    };

    const filesRef = ref(null);
    const defaultFileList = ref([]);

    const handleUpload = async (files) => {
      if (!files?.length) {
        formValue.value.images = [];
        return;
      }

      const filenames = [];

      for await (const item of files) {
        const { file } = item;
        if (!file) {
          filenames.push(item.name);
          continue;
        }
        if (uploaded.has(item.id)) {
          filenames.push(uploaded.get(item.id));
          continue;
        }
        const response = await uploadFile(file);

        if (response.error) {
          updateFileKey.value += 1;
          toast.error(response.error, { closeOnClick: true });
          return;
        }
        uploaded.set(item.id, response.name);
        filenames.push(response.name);
      }

      formValue.value.images = filenames;
    };

    const handleChange = (param) => {
      const { file, fileList } = param;
      const validExtensions = [
        'image/png',
        'image/jpeg',
        'image/jpg',
        'image/webp',
        'image/gif',
      ];
      // Imagem já salva não tem arquivo local (caso de quem só remove uma).
      if (file.file && !validExtensions.includes(file.type)) {
        toast.error('Extensão inválida', { closeOnClick: true });
        throw new Error('Invalid extension');
      }

      if (file?.file?.size) {
        const fileSizeMb = file.file.size / 1024 / 1024;
        if (fileSizeMb > 2) {
          toast.error('Limite de 2MB por imagem', { closeOnClick: true });
          return;
        }
      }

      if (fileList.length > 5)
        toast.info('Máximo de 5 imagens', { closeOnClick: true });

      const currentSizeOnMb =
        fileList.reduce((acc, curr) => acc + curr?.file?.size || 0, 0) /
        1024 /
        1024;
      if (currentSizeOnMb >= 11) {
        toast.error('Limite de 10MB por upload', { closeOnClick: true });
        return;
      }

      handleUpload(fileList);
    };

    const rules = {
      stock: {
        required: true,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
        validator: validateStock,
      },
      is_active: {
        required: false,
      },
      categories: {
        required: false,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
        validator: validateCategory,
      },
      product_name: {
        required: true,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
        validator: validateProductName,
      },
      measure_unit: {
        required: true,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
        validator: validateMeasureUnit,
      },
      dimensions: {
        width: {
          required: true,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
          validator: validateWidth,
        },
        height: {
          required: true,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
          validator: validateHeight,
        },
        length: {
          required: true,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
          validator: validateLength,
        },
        weight: {
          required: true,
          message: currentDictionary.invalidField,
          trigger: ['blur'],
          validator: validateWeight,
        },
      },
      price: {
        required: true,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
        validator: validatePrice,
      },
      discount_percentage: {
        required: true,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
        validator: validateDiscountPercentage,
      },
      description: {
        required: true,
        message: currentDictionary.invalidField,
        trigger: ['blur'],
        validator: validateDescription,
      },
    };

    watch(
      () => props.product,
      (newProduct) => {
        let hasAnyValid = false;
        if (props.product) {
          Object.values(props.product)?.forEach((str) => {
            if ((str && str !== true) || str == '0') hasAnyValid = true;
          });
        }

        if (hasAnyValid) {
          if (newProduct.images) {
            const images = [];
            newProduct.images.forEach((image, index) => {
              try {
                const img = image;
                images.push({
                  id: index,
                  name: img,
                  type: `image/${img.split('.').pop()}`,
                  url: getUrl(img),
                  status: 'finished',
                });
              } catch (err) {
                console.error(err);
              }
            });

            defaultFileList.value = images;
          }
          if (newProduct.price) {
            newProduct.price = addCurrencyMask(newProduct.price);
          }
          formValue.value = {
            ...newProduct,
          };
          title.value = currentDictionary.editProduct;
          nextTick(async () => {
            await verifyFormIsValid();
          });
        }
      },
      { immediate: true }
    );

    const handleOpenNcmWindow = () => {
      window.open(
        'https://portalunico.siscomex.gov.br/classif/#/nomenclatura/tabela?perfil=publico',
        '_blank'
      );
    };

    const handleEscapeKeyHandler = (e) => {
      handleEscapeKey(e, closeModal);
    };

    const discountedPrice = computed(() => {
      const price = parseCurrencyString(`${formValue.value.price}`) || 0;

      const discount = parseInt(formValue.value.discount_percentage);
      const discountValue = (price * discount) / 100;
      return `Valor final: R$ ${addCurrencyMask(price - discountValue)}`;
    });

    onMounted(() => {
      document.addEventListener('keydown', handleEscapeKeyHandler);
      document.body.style.overflow = 'hidden';
    });

    onUnmounted(() => {
      document.removeEventListener('keydown', handleEscapeKeyHandler);
      document.body.style.overflow = 'auto';
    });

    return {
      updateFileKey,
      discountedPrice,
      handleOpenNcmWindow,
      formValue,
      hasFormError,
      closeModal,
      categories,
      dictionary: currentDictionary,
      saveProduct,
      rules,
      size: 'medium',
      productForm,
      title,
      handleChange,
      filesRef,
      defaultFileList,
      measures,
      cstOptions,
      ncmshOptions,
    };
  },
  components: {
    NSwitch,
    NForm,
    NFormItem,
    NInput,
    NButton,
    NFlex,
    Times,
    SaveOutline,
    Icon,
    NSelect,
    NUpload,
    NUploadDragger,
    NP,
    NIcon,
    ArchiveOutline,
    DataTableReference,
    NLayout,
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
  min-width: 400px;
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

.ui-final-price {
  position: absolute;
  z-index: 1;
  bottom: -23px;
  right: 2px;
  font-size: 0.8rem;
}
</style>
