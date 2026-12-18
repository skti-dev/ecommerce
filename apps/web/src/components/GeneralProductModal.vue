<template>
  <AdminModal
    :title="title"
    :width="760"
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
      <div class="fields name-and-active">
        <n-form-item
          :label="dictionary.labelName"
          path="product_name"
          :label-props="{ for: 'product-name' }"
        >
          <n-input
            v-model:value="formValue.product_name"
            placeholder="Ex.: Camiseta básica"
            :input-props="{ id: 'product-name' }"
          />
        </n-form-item>
        <n-form-item :label="dictionary.labelIsActive">
          <n-switch
            v-model:value="formValue.is_active"
            :aria-label="dictionary.labelIsActive"
          />
        </n-form-item>
      </div>

      <n-form-item :label="dictionary.labelCategory">
        <div class="with-hint">
          <n-select
            v-model:value="formValue.product_category"
            :placeholder="dictionary.categoryPlaceholder"
            multiple
            :options="categories"
          />
          <p class="hint">A primeira selecionada é a categoria principal.</p>
        </div>
      </n-form-item>

      <n-form-item
        :label="dictionary.labelDescription"
        path="description"
        :label-props="{ for: 'product-description' }"
      >
        <n-input
          v-model:value="formValue.description"
          placeholder="O que o cliente precisa saber sobre o produto"
          type="textarea"
          :input-props="{ id: 'product-description' }"
        />
      </n-form-item>

      <div class="fields">
        <n-form-item
          :label="dictionary.labelPrice"
          path="price"
          :label-props="{ for: 'product-price' }"
        >
          <n-input
            v-model:value="formValue.price"
            placeholder="0,00"
            v-money-format
            :input-props="{ id: 'product-price', inputmode: 'numeric' }"
          >
            <template #prefix>R$</template>
          </n-input>
        </n-form-item>
        <n-form-item
          :label="dictionary.labelDiscountPercentage"
          path="discount_percentage"
          :label-props="{ for: 'product-discount' }"
        >
          <div class="with-hint">
            <n-input
              v-model:value="formValue.discount_percentage"
              placeholder="0"
              v-mask="'###'"
              :input-props="{ id: 'product-discount', inputmode: 'numeric' }"
            >
              <template #suffix>%</template>
            </n-input>
            <p v-if="finalPrice" class="hint">{{ finalPrice }}</p>
          </div>
        </n-form-item>
        <n-form-item
          label="Estoque"
          path="stock"
          :label-props="{ for: 'product-stock' }"
        >
          <n-input
            v-model:value="formValue.stock"
            placeholder="0"
            :input-props="{ id: 'product-stock', inputmode: 'numeric' }"
          />
        </n-form-item>
        <n-form-item label="Unidade de medida" path="measure_unit">
          <n-select
            v-model:value="formValue.measure_unit"
            placeholder="Selecione a unidade"
            :options="measures"
            filterable
          />
        </n-form-item>
      </div>

      <fieldset>
        <legend>Dimensões</legend>
        <p class="hint">
          Usadas no cálculo do frete. Se forem úteis para o cliente, informe-as
          também na descrição.
        </p>
        <div class="fields">
          <n-form-item
            v-for="{ key, label } in dimensionFields"
            :key="key"
            :label="label"
            :path="`dimensions.${key}`"
            :label-props="{ for: `product-${key}` }"
          >
            <n-input
              v-model:value="formValue.dimensions[key]"
              placeholder="0"
              :input-props="{ id: `product-${key}`, inputmode: 'decimal' }"
            />
          </n-form-item>
        </div>
      </fieldset>

      <n-form-item :label="dictionary.labelCst">
        <n-select
          v-model:value="formValue.cst"
          placeholder="Selecione o CST"
          :options="cstOptions"
          filterable
          clearable
        />
      </n-form-item>
      <n-form-item :label="dictionary.labelNcmsh">
        <div class="ncm">
          <n-select
            v-model:value="formValue.ncmsh"
            placeholder="Busque pelo código ou pela descrição"
            :options="ncmshOptions"
            filterable
            clearable
          />
          <n-button
            tertiary
            type="success"
            title="Abrir a tabela completa de NCM"
            aria-label="Abrir a tabela completa de NCM"
            @click="openNcmTable"
          >
            <template #icon>
              <Icon><DataTableReference /></Icon>
            </template>
          </n-button>
        </div>
      </n-form-item>

      <AdminImageUpload
        v-model:value="formValue.images"
        label="Imagens do produto"
        hint="Até 5 imagens; recomendado: 1200 x 1200 px."
        :max="5"
        :disabled="isRequestOngoing"
        @update:busy="isUploading = $event"
      />
    </n-form>
  </AdminModal>
</template>

<script>
import { computed, defineComponent, ref } from 'vue';
import { NButton, NForm, NFormItem, NInput, NSelect, NSwitch } from 'naive-ui';
import { DataTableReference } from '@vicons/carbon';
import { Icon } from '@vicons/utils';
import { storeToRefs } from 'pinia';
import { useDictionaryStore } from '@/stores/dictionary';
import { useCategoryStore } from '@/stores/category';
import { useAdminForm } from '@/composables/useAdminForm';
import { addCurrencyMask, parseCurrencyString } from '@/constants/utils';
import { measures, cstOptions, loadNcmshOptions } from '@/constants/variables';
import {
  numberBetween,
  price,
  requiredName,
  requiredOption,
  requiredText,
} from '@/constants/adminValidators';
import AdminImageUpload from './AdminImageUpload.vue';
import AdminModal from './AdminModal.vue';

export default defineComponent({
  props: {
    product: Object,
    isRequestOngoing: Boolean,
  },
  emits: ['update:show', 'save'],
  setup(props, { emit }) {
    const { dictionary } = storeToRefs(useDictionaryStore());
    const currentDictionary = dictionary.value.components.AdminProducts;
    const { categories } = storeToRefs(useCategoryStore());

    const ncmshOptions = ref([]);
    loadNcmshOptions().then((options) => (ncmshOptions.value = options));

    const saved = props.product?.id ? props.product : {};
    const title = saved.id
      ? currentDictionary.editProduct
      : currentDictionary.addProduct;
    const isUploading = ref(false);

    const formValue = ref({
      is_active: true,
      product_name: '',
      description: '',
      ...saved,
      product_category: [...(saved.product_category || [])],
      images: [...(saved.images || [])],
      cst: saved.cst || null,
      ncmsh: saved.ncmsh || null,
      measure_unit: saved.measure_unit || null,
      price: addCurrencyMask(saved.price) || (saved.id ? '0,00' : ''),
      stock: `${saved.stock ?? 0}`,
      discount_percentage: `${saved.discount_percentage ?? 0}`,
      dimensions: Object.fromEntries(
        ['width', 'height', 'length', 'weight'].map((key) => [
          key,
          `${saved.dimensions?.[key] ?? 0}`,
        ])
      ),
    });

    const dimension = (missing) => numberBetween({ missing });
    const { formRef, rules, validate, showRefusal } = useAdminForm(
      {
        product_name: requiredName('Informe o nome do produto', /[/?#$]/g),
        description: requiredText('Escreva a descrição do produto', 5000),
        price,
        discount_percentage: numberBetween({
          missing: 'Informe o desconto. Use 0 se não houver',
          max: 100,
          integer: true,
        }),
        stock: numberBetween({
          missing: 'Informe a quantidade. Use 0 se não houver estoque',
          integer: true,
        }),
        measure_unit: requiredOption('Selecione a unidade de medida'),
        'dimensions.width': dimension('Informe a largura em cm'),
        'dimensions.height': dimension('Informe a altura em cm'),
        'dimensions.length': dimension('Informe o comprimento em cm'),
        'dimensions.weight': dimension('Informe o peso em gramas'),
      },
      {
        product_query_name: 'product_name',
        'Já existe um registro igual': 'product_name',
      }
    );

    const save = async () => {
      if (!(await validate())) return;
      const { cst, ncmsh, dimensions } = formValue.value;
      const product = {
        ...formValue.value,
        cst: cst || '',
        ncmsh: ncmsh || '',
        dimensions: Object.fromEntries(
          Object.entries(dimensions).map(([key, value]) => [
            key,
            value.replace(',', '.'),
          ])
        ),
      };
      emit('save', product, (message) => showRefusal(message, formValue.value));
    };

    const finalPrice = computed(() => {
      const value = parseCurrencyString(formValue.value.price);
      const discount = Number(formValue.value.discount_percentage);
      if (!value || !discount || discount > 100) return '';
      return `Valor final: R$ ${
        addCurrencyMask(value * (1 - discount / 100)) || '0,00'
      }`;
    });

    const openNcmTable = () =>
      window.open(
        'https://portalunico.siscomex.gov.br/classif/#/nomenclatura/tabela?perfil=publico',
        '_blank'
      );

    return {
      dictionary: currentDictionary,
      title,
      formValue,
      formRef,
      rules,
      save,
      isUploading,
      categories,
      measures,
      cstOptions,
      ncmshOptions,
      finalPrice,
      openNcmTable,
      dimensionFields: [
        { key: 'width', label: currentDictionary.labelWidth },
        { key: 'height', label: currentDictionary.labelHeight },
        { key: 'length', label: currentDictionary.labelLength },
        { key: 'weight', label: currentDictionary.labelWeight },
      ],
    };
  },
  components: {
    AdminImageUpload,
    AdminModal,
    DataTableReference,
    Icon,
    NButton,
    NForm,
    NFormItem,
    NInput,
    NSelect,
    NSwitch,
  },
});
</script>

<style scoped>
.fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: 0 16px;
}

.name-and-active {
  grid-template-columns: minmax(0, 1fr) auto;
}

fieldset {
  min-width: 0;
  margin: 8px 0 24px;
  padding: 12px 16px 0;
  border: 1px solid rgba(128, 128, 128, 0.35);
  border-radius: 4px;
}

.with-hint {
  width: 100%;
}

.hint {
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 1.4;
  opacity: 0.75;
}

fieldset > .hint {
  margin: 0 0 12px;
}

.ncm {
  display: flex;
  gap: 8px;
  width: 100%;
  min-width: 0;
}
</style>
