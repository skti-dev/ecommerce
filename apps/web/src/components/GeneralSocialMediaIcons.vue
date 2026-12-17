<template>
  <ul class="ui-nav-buttons">
    <li
      class="ui-link"
      v-tippy="dictionary.whatsappTitle"
      v-if="shownInformation.socialMedias?.whatsapp"
    >
      <Icon
        :size="20"
        class="ui-link-icon"
        @click="openWindow(shownInformation.socialMedias.whatsapp)"
      >
        <Whatsapp />
      </Icon>
    </li>
    <li
      class="ui-link"
      v-tippy="dictionary.facebookTitle"
      v-if="shownInformation.socialMedias?.facebook"
    >
      <Icon
        :size="20"
        class="ui-link-icon"
        @click="openWindow(shownInformation.socialMedias.facebook)"
      >
        <FacebookF />
      </Icon>
    </li>
    <li
      class="ui-link"
      v-tippy="dictionary.instagramTitle"
      v-if="shownInformation.socialMedias?.instagram"
    >
      <Icon
        :size="20"
        class="ui-link-icon"
        @click="openWindow(shownInformation.socialMedias.instagram)"
      >
        <Instagram />
      </Icon>
    </li>
    <li
      class="ui-link"
      v-tippy="dictionary.youtubeTitle"
      v-if="shownInformation.socialMedias?.youtube"
    >
      <Icon
        :size="20"
        class="ui-link-icon"
        @click="openWindow(shownInformation.socialMedias.youtube)"
      >
        <Youtube />
      </Icon>
    </li>
    <li
      class="ui-link"
      v-tippy="dictionary.linkedInTitle"
      v-if="shownInformation.socialMedias?.linkedin"
    >
      <Icon
        :size="20"
        class="ui-link-icon"
        @click="openWindow(shownInformation.socialMedias.linkedin)"
      >
        <Linkedin />
      </Icon>
    </li>
    <li
      class="ui-link"
      v-tippy="dictionary.tiktokTitle"
      v-if="shownInformation.socialMedias?.tiktok"
    >
      <Icon
        :size="20"
        class="ui-link-icon"
        @click="openWindow(shownInformation.socialMedias.tiktok)"
      >
        <Tiktok />
      </Icon>
    </li>
    <li
      class="ui-link"
      v-tippy="dictionary.xTitle"
      v-if="shownInformation.socialMedias?.twitter"
    >
      <span
        class="ui-link-icon"
        @click="openWindow(shownInformation.socialMedias.twitter)"
      >
        <svg
          xmlns:svg="http://www.w3.org/2000/svg"
          xmlns="http://www.w3.org/2000/svg"
          xmlns:xlink="http://www.w3.org/1999/xlink"
          version="1.1"
          id="svg5"
          x="0px"
          y="0px"
          viewBox="0 0 1668.56 1221.19"
          style="enable-background: new 0 0 1668.56 1221.19"
          xml:space="preserve"
          width="30px"
          height="30px"
          :fill="`${colors.light.primary}`"
        >
          <g id="layer1" transform="translate(52.390088,-25.058597)">
            <path
              id="path1009"
              d="M283.94,167.31l386.39,516.64L281.5,1104h87.51l340.42-367.76L984.48,1104h297.8L874.15,558.3l361.92-390.99   h-87.51l-313.51,338.7l-253.31-338.7H283.94z M412.63,231.77h136.81l604.13,807.76h-136.81L412.63,231.77z"
            />
          </g>
        </svg>
      </span>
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
import { useThemeStore } from '@/stores/theme';

export default defineComponent({
  setup() {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);

    const informationStore = useInformationStore();
    const { information } = storeToRefs(informationStore);

    const themeStore = useThemeStore();
    const { colors } = themeStore;

    const openWindow = (url) => {
      window.open(url, '_blank');
    };

    const shownInformation = computed(() => {
      return {
        ...information.value,
      };
    });

    return {
      openWindow,
      dictionary: dictionary.value.components.GeneralHeaderInfos,
      shownInformation,
      colors,
    };
  },
  components: {
    FacebookF,
    Instagram,
    Youtube,
    Linkedin,
    Tiktok,
    Whatsapp,
    Icon,
  },
});
</script>
