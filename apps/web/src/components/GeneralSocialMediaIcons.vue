<template>
  <ul class="ui-nav-buttons ui-social" v-if="links.length">
    <li v-for="link in links" :key="link.key">
      <a
        class="ui-icon-button"
        target="_blank"
        rel="noopener noreferrer"
        :href="link.url"
        :aria-label="link.title"
        v-tippy="link.title"
      >
        <Icon v-if="link.icon" :size="20">
          <component :is="link.icon" />
        </Icon>
        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          viewBox="230 130 1120 970"
          width="18"
          height="18"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            transform="translate(52.390088,-25.058597)"
            d="M283.94,167.31l386.39,516.64L281.5,1104h87.51l340.42-367.76L984.48,1104h297.8L874.15,558.3l361.92-390.99   h-87.51l-313.51,338.7l-253.31-338.7H283.94z M412.63,231.77h136.81l604.13,807.76h-136.81L412.63,231.77z"
          />
        </svg>
      </a>
    </li>
  </ul>
</template>

<script>
import { defineComponent, computed } from 'vue';
import {
  FacebookF,
  Instagram,
  Youtube,
  Linkedin,
  Tiktok,
  Whatsapp,
} from '@vicons/fa';
import { Icon } from '@vicons/utils';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { useInformationStore } from '@/stores/information';

export default defineComponent({
  setup() {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const titles = dictionary.value.components.GeneralHeaderInfos;

    const informationStore = useInformationStore();
    const { information } = storeToRefs(informationStore);

    const networks = [
      { key: 'whatsapp', title: titles.whatsappTitle, icon: Whatsapp },
      { key: 'facebook', title: titles.facebookTitle, icon: FacebookF },
      { key: 'instagram', title: titles.instagramTitle, icon: Instagram },
      { key: 'youtube', title: titles.youtubeTitle, icon: Youtube },
      { key: 'linkedin', title: titles.linkedInTitle, icon: Linkedin },
      { key: 'tiktok', title: titles.tiktokTitle, icon: Tiktok },
      { key: 'twitter', title: titles.xTitle },
    ];

    const links = computed(() =>
      networks
        .map((item) => ({
          ...item,
          url: information.value?.socialMedias?.[item.key],
        }))
        .filter(({ url }) => url)
    );

    return { links };
  },
  components: { Icon },
});
</script>
