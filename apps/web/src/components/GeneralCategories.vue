<template>
  <div :style="containerStyle" ref="categoryContainer">
    <n-flex :wrap="true" :style="contentStyle || ''">
      <n-button
        type="success"
        round
        :secondary="selectedCategory === null"
        :tertiary="selectedCategory !== null"
        v-tippy="
          selectedCategory === null
            ? 'Visualizando tela inicial'
            : 'Ir para página inicial'
        "
        aria-label="Ir para a página inicial"
        @click="goToHome()"
      >
        <Icon>
          <HomeOutline />
        </Icon>
      </n-button>
      <n-button
        v-for="category in rawCategories"
        :key="category.id"
        v-tippy="
          selectedCategory !== category.query_label
            ? `${dictionary.filterBy} ${category.label}`
            : 'Voltar para a página inicial'
        "
        type="success"
        round
        :secondary="selectedCategory === category.query_label"
        :tertiary="selectedCategory !== category.query_label"
        :aria-label="`${dictionary.filterBy} ${category.label}`"
        @click="sendToCategoryPage(category)"
      >
        {{ category.label }}
      </n-button>
    </n-flex>
    <div
      v-if="showExpandButton"
      :class="`expand-button-container ${expanded ? 'expanded' : ''}`"
    >
      <n-button
        @click="toggleExpand"
        round
        type="primary"
        class="expand-button"
        :aria-label="expanded ? 'Mostrar menos categorias' : 'Mostrar mais categorias'"
      >
        <Icon :size="20">
          <ChevronUp16Regular v-if="expanded" />
          <ChevronDown16Regular v-else />
        </Icon>
      </n-button>
    </div>
  </div>
</template>

<script>
import { defineComponent, computed, ref, onMounted, onBeforeUnmount } from 'vue';
import { Icon } from '@vicons/utils';
import { HomeOutline } from '@vicons/ionicons5';
import { ChevronDown16Regular, ChevronUp16Regular } from '@vicons/fluent';
import { NFlex, NButton } from 'naive-ui';
import { storeToRefs } from 'pinia';
import { useDictionaryStore } from '@/stores/dictionary';
import { useCategoryStore } from '@/stores/category';
import { useRouter } from 'vue-router';

export default defineComponent({
  props: {
    contentStyle: {
      type: String,
      default: '',
    },
  },
  setup() {
    const router = useRouter();

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);

    const categoryStore = useCategoryStore();
    const { rawCategories } = storeToRefs(categoryStore);

    const expanded = ref(false);
    const showExpandButton = ref(false);
    const categoryContainer = ref(null);

    const selectedCategory = computed(() => {
      const isCategoryRoute =
        router.currentRoute.value.path.includes('/category/');
      if (!isCategoryRoute) return null;
      const routeCategoryName = router.currentRoute.value.params.name;
      const item = rawCategories.value.find(
        (category) => category.query_label === routeCategoryName
      );
      if (!item) return null;
      return item.query_label;
    });

    const goToHome = () => {
      router.push('/');
    };

    const sendToCategoryPage = (category) => {
      const currentRoute = router.currentRoute.value;

      if (selectedCategory.value === category.query_label) {
        router.push('/');
        return;
      }

      if (currentRoute.path.includes('/category/')) {
        router.replace(`/category/${category.query_label}`);
      } else {
        router.push(`/category/${category.query_label}`);
      }
    };

    const toggleExpand = () => {
      expanded.value = !expanded.value;
    };

    const containerStyle = computed(() => ({
      maxHeight: expanded.value ? 'none' : '130px',
      overflow: 'hidden',
      position: 'relative',
    }));

    onMounted(() => {
      const checkHeight = () => {
        if (categoryContainer.value.scrollHeight > 130) {
          showExpandButton.value = true;
        } else {
          showExpandButton.value = false;
        }
      };

      checkHeight();
      window.addEventListener('resize', checkHeight);

      onBeforeUnmount(() => {
        window.removeEventListener('resize', checkHeight);
      });
    });

    return {
      sendToCategoryPage,
      dictionary: dictionary.value.components.GeneralHeader,
      rawCategories,
      selectedCategory,
      goToHome,
      expanded,
      toggleExpand,
      containerStyle,
      showExpandButton,
      categoryContainer,
    };
  },
  components: {
    NFlex,
    NButton,
    Icon,
    HomeOutline,
    ChevronDown16Regular,
    ChevronUp16Regular,
  },
});
</script>

<style scoped>
.expand-button-container {
  display: flex;
  justify-content: center;
  align-items: center;
  position: absolute;
  bottom: 0;
  width: 100%;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(to bottom, transparent, var(--n-color));
}

.expand-button-container.expanded {
  position: relative;
}

.expand-button {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}
</style>
