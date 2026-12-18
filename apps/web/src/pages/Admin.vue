<template>
  <div class="admin">
    <header class="admin-top">
      <n-h1 class="admin-title">
        <Icon :size="32"><AdminPanelSettingsRound /></Icon>
        {{ dictionary.title }}
      </n-h1>
      <n-button
        class="admin-menu-button"
        :aria-expanded="showMenu"
        @click="showMenu = true"
      >
        <template #icon>
          <Icon><MenuOutline /></Icon>
        </template>
        Menu
      </n-button>
    </header>
    <n-layout has-sider class="admin-body">
      <n-layout-sider
        class="admin-sider"
        bordered
        collapse-mode="width"
        :collapsed-width="64"
        :width="240"
        :collapsed="collapsed"
        show-trigger
        @collapse="collapsed = true"
        @expand="collapsed = false"
      >
        <n-menu
          :options="menuOptions"
          :value="$route.name"
          :collapsed="collapsed"
          :collapsed-width="64"
          :collapsed-icon-size="20"
          @update:value="handleUpdateValue"
        />
      </n-layout-sider>
      <main class="admin-content">
        <router-view />
      </main>
    </n-layout>
  </div>
  <GeneralFooter :isAdmin="true" />

  <n-drawer v-model:show="showMenu" placement="left" width="min(280px, 85vw)">
    <n-drawer-content title="Menu" closable body-content-style="padding: 8px">
      <n-menu
        :options="menuOptions"
        :value="$route.name"
        @update:value="handleUpdateValue"
      />
    </n-drawer-content>
  </n-drawer>
</template>

<script>
import { defineComponent, h, ref, onMounted } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import GeneralFooter from '@/components/GeneralFooter.vue';
import {
  NButton,
  NDrawer,
  NDrawerContent,
  NH1,
  NIcon,
  NLayout,
  NLayoutSider,
  NMenu,
} from 'naive-ui';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { Icon } from '@vicons/utils';
import {
  Dragon,
  Cogs,
  PencilAlt,
  ShoppingBag,
  Truck,
  Images,
} from '@vicons/fa';
import { SlideAdd16Regular } from '@vicons/fluent';
import { MenuOutline } from '@vicons/ionicons5';
import {
  CategoryRound,
  AdminPanelSettingsRound,
  DiscountRound,
  ShoppingCartSharp,
} from '@vicons/material';
import { useLoadingStore } from '@/stores/loading';
import { useInformationStore } from '@/stores/information';
import { useCategoryStore } from '@/stores/category';
import { useSlideStore } from '@/stores/slide';
import { useUpdateStore } from '@/stores/update';
import { useProductStore } from '@/stores/product';
import { useUserStore } from '@/stores/user';
import { useCouponStore } from '@/stores/coupon';
import { useOrderStore } from '@/stores/order';
import { useImageStore } from '@/stores/image';

export default defineComponent({
  setup() {
    const router = useRouter();

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.pages.Admin;

    const productStore = useProductStore();
    const { getAllProducts } = productStore;
    const { rawProducts } = storeToRefs(productStore);

    const informationStore = useInformationStore();
    const { initInformation } = informationStore;
    const { rawInformation } = storeToRefs(informationStore);

    const categoryStore = useCategoryStore();
    const { initCategories } = categoryStore;
    const { rawCategories } = storeToRefs(categoryStore);

    const slideStore = useSlideStore();
    const { initSlides } = slideStore;
    const { rawSlides } = storeToRefs(slideStore);

    const updateStore = useUpdateStore();
    const { initUpdates } = updateStore;
    const { rawUpdates } = storeToRefs(updateStore);

    const loadingStore = useLoadingStore();
    const { stopIsLoading } = loadingStore;
    const { isLoading } = storeToRefs(loadingStore);

    const userStore = useUserStore();
    const { isLoggedIn } = userStore;

    const couponStore = useCouponStore();
    const { initCoupons } = couponStore;
    const { rawCoupons } = storeToRefs(couponStore);

    const orderStore = useOrderStore();
    const { initOrders } = orderStore;
    const { rawOrders } = storeToRefs(orderStore);

    const imageStore = useImageStore();
    const { initImages } = imageStore;
    const { images } = storeToRefs(imageStore);

    const collapsed = ref(window.innerWidth < 1200);
    const showMenu = ref(false);

    const menuOptions = [
      {
        label: () =>
          h(
            RouterLink,
            { to: { name: 'brand-config' } },
            { default: () => currentDictionary.brandConfig }
          ),
        title: currentDictionary.brandConfig,
        key: 'brand-config',
        icon: () => h(NIcon, null, { default: () => h(Dragon) }),
      },
      {
        label: () =>
          h(
            RouterLink,
            { to: { name: 'delivery-config' } },
            { default: () => currentDictionary.deliveryConfig }
          ),
        title: currentDictionary.deliveryConfig,
        key: 'delivery-config',
        icon: () => h(NIcon, null, { default: () => h(Truck) }),
      },
      {
        label: () =>
          h(
            RouterLink,
            { to: { name: 'site-config' } },
            { default: () => currentDictionary.siteConfig }
          ),
        title: currentDictionary.siteConfig,
        key: 'site-config',
        icon: () => h(NIcon, null, { default: () => h(Cogs) }),
      },
      {
        label: () =>
          h(
            RouterLink,
            { to: { name: 'updates-config' } },
            { default: () => currentDictionary.updates }
          ),
        title: currentDictionary.updates,
        key: 'updates-config',
        icon: () => h(NIcon, null, { default: () => h(PencilAlt) }),
      },
      {
        label: () =>
          h(
            RouterLink,
            { to: { name: 'slides-config' } },
            { default: () => currentDictionary.slides }
          ),
        title: currentDictionary.slides,
        key: 'slides-config',
        icon: () => h(NIcon, null, { default: () => h(SlideAdd16Regular) }),
      },
      {
        label: () =>
          h(
            RouterLink,
            { to: { name: 'categories-config' } },
            { default: () => currentDictionary.categories }
          ),
        title: currentDictionary.categories,
        key: 'categories-config',
        icon: () => h(NIcon, null, { default: () => h(CategoryRound) }),
      },
      {
        label: () =>
          h(
            RouterLink,
            { to: { name: 'coupons-config' } },
            { default: () => currentDictionary.coupons }
          ),
        title: currentDictionary.coupons,
        key: 'coupons-config',
        icon: () => h(NIcon, null, { default: () => h(DiscountRound) }),
      },
      {
        label: () =>
          h(
            RouterLink,
            { to: { name: 'orders-config' } },
            { default: () => currentDictionary.orders }
          ),
        title: currentDictionary.orders,
        key: 'orders-config',
        icon: () => h(NIcon, null, { default: () => h(ShoppingCartSharp) }),
      },
      {
        label: () =>
          h(
            RouterLink,
            { to: { name: 'products-config' } },
            { default: () => currentDictionary.products }
          ),
        title: currentDictionary.products,
        key: 'products-config',
        icon: () => h(NIcon, null, { default: () => h(ShoppingBag) }),
      },
      {
        label: () =>
          h(
            RouterLink,
            { to: { name: 'images-config' } },
            { default: () => currentDictionary.images }
          ),
        title: currentDictionary.images,
        key: 'images-config',
        icon: () => h(NIcon, null, { default: () => h(Images) }),
      },
    ];

    const handleUpdateValue = (key) => {
      showMenu.value = false;
      router.push({ name: key });
    };

    onMounted(async () => {
      if (!(await isLoggedIn())) return router.push('/login');
      if (isLoading.value) stopIsLoading();

      if (!rawCategories.value.length) await initCategories();
      if (!rawInformation.value.length) await initInformation();
      if (!rawProducts.value.length) await getAllProducts();
      if (!rawOrders.value.length) await initOrders();
      if (!rawSlides.value.length) await initSlides();
      if (!rawUpdates.value.length) await initUpdates();
      if (!rawCoupons.value.length) await initCoupons();
      if (!images.value.length) await initImages();
    });

    return {
      dictionary: currentDictionary,
      menuOptions,
      handleUpdateValue,
      collapsed,
      showMenu,
    };
  },
  components: {
    AdminPanelSettingsRound,
    GeneralFooter,
    Icon,
    MenuOutline,
    NButton,
    NDrawer,
    NDrawerContent,
    NH1,
    NLayout,
    NLayoutSider,
    NMenu,
  },
});
</script>

<style scoped>
.admin {
  max-width: 1440px;
  margin: 0 auto;
  padding: 24px 32px;
}

.admin-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.admin-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  font-size: 26px;
}

.admin-menu-button {
  display: none;
}

.admin-content {
  min-height: 60vh;
  flex: 1;
  min-width: 0;
  padding: 0 4px 16px 24px;
}

/* Comum às telas do painel */
.admin-content :deep(.ui-admin-sec-header) {
  flex: 1 1 100%;
  flex-wrap: wrap;
  gap: 12px;
  min-height: 34px;
  margin-bottom: 16px;
}

.admin-content :deep(.ui-admin-sec-header > .n-h2) {
  margin: 0;
  font-size: 20px;
}

.admin-content :deep(.admin-form) {
  max-width: 900px;
}

.admin-content :deep(.admin-fields) {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 16px;
}

.admin-content :deep(.admin-fieldset) {
  min-width: 0;
  margin: 8px 0 24px;
  padding: 12px 16px 0;
  border: 1px solid rgba(128, 128, 128, 0.35);
  border-radius: 4px;
}

.admin-content :deep(.n-form-item .n-form-item-feedback-wrapper) {
  min-height: 32px;
  padding-bottom: 8px;
}

@media (max-width: 767px) {
  .admin {
    padding: 16px;
  }

  .admin-title {
    font-size: 22px;
  }

  .admin-menu-button {
    display: inline-flex;
  }

  .admin-sider {
    display: none;
  }

  .admin-content {
    padding: 0 0 16px;
  }

  .admin-content :deep(.admin-fields) {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
