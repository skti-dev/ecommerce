<template>
  <n-flex vertical>
    <n-h2 id="brand-config"> {{ dictionary.brandConfig }} </n-h2>
    <AdminBrandConfigForm />
  </n-flex>
</template>

<script>
import { defineComponent } from 'vue';
import { NFlex, NH2 } from 'naive-ui';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import AdminBrandConfigForm from '@/components/AdminBrandConfigForm.vue';

export default defineComponent({
  setup() {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.AdminInformation;

    return {
      dictionary: currentDictionary,
    };
  },
  components: {
    NH2,
    NFlex,
    AdminBrandConfigForm,
  },
});
</script>
