<template>
  <div>
    <div class="ui-admin-sec-header">
      <n-h2 id="brand-config">{{ dictionary.brandConfig }}</n-h2>
    </div>
    <AdminBrandConfigForm />
  </div>
</template>

<script>
import { defineComponent } from 'vue';
import { NH2 } from 'naive-ui';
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
    AdminBrandConfigForm,
  },
});
</script>
