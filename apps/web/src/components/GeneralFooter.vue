<template>
  <n-layout-footer
    bordered
    class="ui-footer"
    :class="{ 'ui-footer--admin': isAdmin, 'ui-footer--fixed': fixed }"
  >
    <GeneralCategories v-if="!isAdmin && hasCategories" />
    <address v-if="addressLines.length && !isAdmin">
      <h2 v-text="dictionary.addressTitle"></h2>
      <p v-for="line in addressLines" :key="line" v-text="line"></p>
    </address>
    <div class="ui-footer__end">
      <p>{{ `${information.brandName || ''} ${dictionary.footerTitle}` }}</p>
      <GeneralSocialMediaIcons v-if="!isAdmin" />
    </div>
    <p class="ui-footer__credit">
      {{ dictionary.creditText }}
      <a
        :href="dictionary.creditUrl"
        target="_blank"
        rel="noopener"
        :aria-label="dictionary.creditLabel"
      >
        <strong>{{ dictionary.creditAuthor }}</strong>
        <span class="ui-footer__credit-sep" aria-hidden="true">·</span>
        {{ dictionary.creditLink }}
        <span aria-hidden="true">&rarr;</span>
      </a>
    </p>
  </n-layout-footer>
</template>

<script>
import { computed, defineComponent } from 'vue';
import { useInformationStore } from '@/stores/information';
import { storeToRefs } from 'pinia';
import { NLayoutFooter } from 'naive-ui';
import GeneralSocialMediaIcons from './GeneralSocialMediaIcons.vue';
import GeneralCategories from './GeneralCategories.vue';
import { useDictionaryStore } from '@/stores/dictionary';

export default defineComponent({
  props: {
    isAdmin: {
      type: Boolean,
      default: false,
    },
    hasCategories: {
      type: Boolean,
      default: true,
    },
    fixed: {
      type: Boolean,
      default: false,
    },
  },
  setup() {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);

    const informationStore = useInformationStore();
    const { information } = storeToRefs(informationStore);

    const addressLines = computed(() => {
      const { address } = information.value || {};
      if (!address) return [];
      const join = (...parts) => parts.filter(Boolean).join(', ');
      return [
        join(address.street, address.number),
        address.complement,
        join(address.neighborhood, address.city, address.state),
      ].filter(Boolean);
    });

    return {
      dictionary: dictionary.value.components.GeneralFooter,
      information,
      addressLines,
    };
  },
  components: {
    NLayoutFooter,
    GeneralSocialMediaIcons,
    GeneralCategories,
  },
});
</script>
