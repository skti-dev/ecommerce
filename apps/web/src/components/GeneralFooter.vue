<template>
  <n-layout-footer
    bordered
    :style="`padding: 20px; margin-top: 20px;${fixed && fixedStyle}`"
  >
    <n-flex :justify="isAdmin ? 'end' : 'space-between'">
      <GeneralSocialMediaIcons v-if="!isAdmin" />
      <p>{{ `${information.brandName || ''} ${dictionary.footerTitle}` }}</p>
    </n-flex>
    <GeneralCategories
      v-if="!isAdmin && hasCategories"
      :contentStyle="'margin-top: 10px'"
    />
    <n-flex
      style="margin-top: 10px"
      justify="space-between"
      align="center"
      :wrap="true"
      v-if="information.address && !isAdmin"
    >
      <n-flex vertical>
        <n-h2 style="margin: 0"> {{ dictionary.addressTitle }} </n-h2>
        <ul>
          <li
            v-text="
              `${information.address.street} ${information.address.number}`
            "
          ></li>
          <li v-text="information.address.neighborhood"></li>
          <li v-text="`${information.address.complement}`"></li>
          <li
            v-text="`${information.address.city} ${information.address.state}`"
          ></li>
        </ul>
      </n-flex>
    </n-flex>
  </n-layout-footer>
</template>

<script>
import { defineComponent } from 'vue';
import { useInformationStore } from '@/stores/information';
import { storeToRefs } from 'pinia';
import { NLayoutFooter, NFlex, NH2 } from 'naive-ui';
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
  setup(props) {
    const fixedStyle = props.fixed
      ? 'position: fixed; bottom: 0; width: 100%'
      : '';

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);

    const informationStore = useInformationStore();
    const { information } = storeToRefs(informationStore);

    return {
      dictionary: dictionary.value.components.GeneralFooter,
      information,
      fixedStyle,
    };
  },
  components: {
    NLayoutFooter,
    NFlex,
    GeneralSocialMediaIcons,
    GeneralCategories,
    NH2,
  },
});
</script>
