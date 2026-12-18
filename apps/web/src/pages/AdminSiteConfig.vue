<template>
  <div>
    <div class="ui-admin-sec-header">
      <n-h2 id="site-config">{{ dictionary.siteConfig }}</n-h2>
    </div>
    <n-form
      ref="formRef"
      class="admin-form"
      :model="formValue"
      :rules="rules"
      :show-require-mark="false"
      :disabled="isSaving"
      @submit.prevent
    >
      <n-form-item
        :label="dictionary.siteTitle"
        path="pageTitle"
        :label-props="{ for: 'site-title' }"
      >
        <n-input
          v-model:value="formValue.pageTitle"
          :placeholder="dictionary.sitePlaceholder"
          :input-props="{ id: 'site-title' }"
        />
      </n-form-item>
      <AdminImageUpload
        :value="formValue.faviconImage ? [formValue.faviconImage] : []"
        :label="dictionary.faviconTitle"
        hint="Recomendado: PNG quadrado a partir de 32 x 32 px."
        :disabled="isSaving"
        @update:value="formValue.faviconImage = $event[0] || ''"
        @update:busy="isUploading = $event"
      />

      <fieldset class="layouts">
        <legend>{{ dictionary.layoutTitle }}</legend>
        <label
          v-for="{ value, title, text, icon } in layouts"
          :key="value"
          class="layout"
        >
          <input
            v-model="formValue.pageLayout.content.layoutType"
            type="radio"
            name="layout"
            :value="value"
            :disabled="isSaving"
          />
          <Icon class="layout-icon" size="72"><component :is="icon" /></Icon>
          <strong>{{ title }}</strong>
          <span>{{ text }}</span>
        </label>
      </fieldset>

      <n-form-item
        v-if="formValue.pageLayout.content.layoutType === 'categories'"
        :label="dictionary.categoryTitle"
      >
        <n-select
          v-model:value="formValue.pageLayout.content.categories"
          :placeholder="dictionary.categoryPlaceholder"
          multiple
          :options="categories"
        />
      </n-form-item>
    </n-form>
    <AdminSaveBar :busy="isSaving || isUploading" @save="save" />
  </div>
</template>

<script>
import { defineComponent, ref } from 'vue';
import { NForm, NFormItem, NH2, NInput, NSelect } from 'naive-ui';
import { Grid28Filled, SlideGrid24Filled } from '@vicons/fluent';
import { Icon } from '@vicons/utils';
import { storeToRefs } from 'pinia';
import { useDictionaryStore } from '@/stores/dictionary';
import { useCategoryStore } from '@/stores/category';
import { useInformationForm } from '@/composables/useInformationForm';
import { optionalText } from '@/constants/adminValidators';
import AdminImageUpload from '@/components/AdminImageUpload.vue';
import AdminSaveBar from '@/components/AdminSaveBar.vue';

export default defineComponent({
  setup() {
    const { dictionary } = storeToRefs(useDictionaryStore());
    const { categories } = storeToRefs(useCategoryStore());
    const isUploading = ref(false);

    const { formValue, formRef, rules, save, isSaving } = useInformationForm({
      pageTitle: optionalText(),
    });

    return {
      dictionary: dictionary.value.components.AdminInformation,
      categories,
      formValue,
      formRef,
      rules,
      save,
      isSaving,
      isUploading,
      layouts: [
        {
          value: 'all',
          title: 'Todos os produtos',
          text: 'Mostra todos os produtos disponíveis em uma lista só.',
          icon: Grid28Filled,
        },
        {
          value: 'categories',
          title: 'Categorias',
          text: 'Mostra os produtos separados por categoria.',
          icon: SlideGrid24Filled,
        },
      ],
    };
  },
  components: {
    AdminImageUpload,
    AdminSaveBar,
    Icon,
    NForm,
    NFormItem,
    NH2,
    NInput,
    NSelect,
  },
});
</script>

<style scoped>
.layouts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
  gap: 16px;
  min-width: 0;
  max-width: 560px;
  margin: 0 0 24px;
  padding: 0;
  border: 0;
}

.layouts legend {
  margin-bottom: 8px;
  padding: 0;
}

.layout {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 16px;
  border: 1px solid rgba(128, 128, 128, 0.35);
  border-radius: 6px;
  text-align: center;
  line-height: 1.4;
  cursor: pointer;
}

.layout input {
  position: absolute;
  top: 12px;
  left: 12px;
  width: 18px;
  height: 18px;
  accent-color: var(--primary-color);
}

.layout:hover,
.layout:has(input:checked) {
  border-color: var(--primary-color);
}

.layout:has(input:checked) {
  box-shadow: inset 0 0 0 1px var(--primary-color);
}

.layout:has(input:focus-visible) {
  outline: 2px solid var(--primary-color);
  outline-offset: 2px;
}

.layout:has(input:checked) .layout-icon {
  color: var(--primary-color);
}
</style>
