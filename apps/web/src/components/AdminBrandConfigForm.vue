<template>
  <n-form
    ref="formRef"
    class="admin-form"
    :model="formValue"
    :rules="rules"
    :show-require-mark="false"
    :disabled="isSaving"
    @submit.prevent
  >
    <div class="admin-fields">
      <n-form-item
        v-for="{ path, label, placeholder } in brandFields"
        :key="path"
        :label="label"
        :path="path"
        :label-props="{ for: path }"
      >
        <n-input
          v-model:value="formValue[path]"
          :placeholder="placeholder"
          :input-props="{ id: path }"
        />
      </n-form-item>
      <AdminImageUpload
        v-for="{ path, label } in logoFields"
        :key="path"
        :value="formValue[path] ? [formValue[path]] : []"
        :label="label"
        hint="Recomendado: 100 x 100 px."
        :disabled="isSaving"
        @update:value="formValue[path] = $event[0] || ''"
        @update:busy="isUploading = $event"
      />
    </div>

    <AdminAddressFields
      v-model:cep-error="cepError"
      :address="formValue.address"
      path="address"
      :disabled="isSaving"
    />

    <fieldset class="admin-fieldset">
      <legend>{{ dictionary.socialMedias }}</legend>
      <div class="admin-fields">
        <n-form-item
          v-for="{ key, name } in socialMedias"
          :key="key"
          :label="`${dictionary.linkFrom} ${name}`"
          :path="`socialMedias.${key}`"
          :label-props="{ for: `social-${key}` }"
        >
          <n-input
            v-model:value="formValue.socialMedias[key]"
            placeholder="https://"
            :input-props="{
              id: `social-${key}`,
              type: 'url',
              inputmode: 'url',
            }"
          />
        </n-form-item>
      </div>
    </fieldset>
  </n-form>
  <AdminSaveBar :busy="isSaving || isUploading" @save="save" />
</template>

<script>
import { defineComponent, ref } from 'vue';
import { NForm, NFormItem, NInput } from 'naive-ui';
import { storeToRefs } from 'pinia';
import { useDictionaryStore } from '@/stores/dictionary';
import { useInformationForm } from '@/composables/useInformationForm';
import {
  optionalCep,
  optionalCnpj,
  optionalText,
  optionalUrl,
} from '@/constants/adminValidators';
import AdminAddressFields from './AdminAddressFields.vue';
import AdminImageUpload from './AdminImageUpload.vue';
import AdminSaveBar from './AdminSaveBar.vue';

const socialMedias = [
  { key: 'facebook', name: 'Facebook' },
  { key: 'instagram', name: 'Instagram' },
  { key: 'whatsapp', name: 'WhatsApp' },
  { key: 'twitter', name: 'X' },
  { key: 'tiktok', name: 'TikTok' },
  { key: 'linkedin', name: 'LinkedIn' },
  { key: 'youtube', name: 'YouTube' },
];

export default defineComponent({
  setup() {
    const { dictionary } = storeToRefs(useDictionaryStore());
    const currentDictionary = dictionary.value.components.AdminInformation;

    const cepError = ref('');
    const isUploading = ref(false);

    const { formValue, formRef, rules, save, isSaving } = useInformationForm({
      brandName: optionalText(),
      brandShortName: optionalText(),
      brandDocument: optionalCnpj,
      brandSendWithdrawalFor: optionalText(),
      'address.zipCode': (value) => cepError.value || optionalCep(value),
      ...Object.fromEntries(
        socialMedias.map(({ key }) => [`socialMedias.${key}`, optionalUrl])
      ),
    });

    return {
      dictionary: currentDictionary,
      formValue,
      formRef,
      rules,
      save,
      isSaving,
      isUploading,
      cepError,
      socialMedias,
      brandFields: [
        {
          path: 'brandName',
          label: currentDictionary.brandLabel,
          placeholder: currentDictionary.brandPlaceholder,
        },
        {
          path: 'brandShortName',
          label: currentDictionary.shortBrandLabel,
          placeholder: currentDictionary.shortBrandPlaceholder,
        },
        {
          path: 'brandDocument',
          label: currentDictionary.brandCnpj,
          placeholder: '00.000.000/0000-00',
        },
        {
          path: 'brandSendWithdrawalFor',
          label: currentDictionary.brandSendWithdrawalTo,
          placeholder: 'E-mail, telefone etc.',
        },
      ],
      logoFields: [
        { path: 'brandImage', label: currentDictionary.brandUrlLabel },
        { path: 'brandImageDarkMode', label: 'Logo para o modo escuro' },
      ],
    };
  },
  components: {
    AdminAddressFields,
    AdminImageUpload,
    AdminSaveBar,
    NForm,
    NFormItem,
    NInput,
  },
});
</script>
