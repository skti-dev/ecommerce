<template>
  <n-flex vertical justify="center" class="admin__container">
    <n-h1>
      <Icon :size="40">
        <AdminPanelSettingsRound />
      </Icon>
      {{ dictionary.title }}
    </n-h1>
    <n-space vertical>
      <n-layout has-sider>
        <n-layout-sider
          bordered
          content-style="padding: 0 15px 0 0"
          collapse-mode="width"
          :collapsed-width="80"
          :width="240"
          :collapsed="collapsed"
          show-trigger
          @collapse="collapsed = true"
          @expand="collapsed = false"
        >
          <n-menu
            :options="menuOptions"
            @update:value="handleUpdateValue"
            :collapsed="collapsed"
            :collapsed-width="64"
            :collapsed-icon-size="20"
            :expand-icon="expandIcon"
          />
        </n-layout-sider>
        <!-- 94px: header | 63px: footer | 176px: padding conteúdo interno -->
        <n-layout
          style="height: calc(100vh - (94px + 176px + 63px))"
          content-style="padding: 0 35px 15px 15px"
          :native-scrollbar="false"
        >
          <router-view />
        </n-layout>
      </n-layout>
    </n-space>
  </n-flex>
  <GeneralFooter :isAdmin="true" />
</template>

<script>
import { defineComponent, h, ref, onMounted } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import GeneralFooter from '@/components/GeneralFooter.vue';
import {
  NFlex,
  NH1,
  NLayout,
  NLayoutSider,
  NMenu,
  NIcon,
  NSpace,
  NSkeleton,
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
import { CaretDownOutline } from '@vicons/ionicons5';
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
    const { loadingProducts, rawProducts } = storeToRefs(productStore);

    const informationStore = useInformationStore();
    const { initInformation } = informationStore;
    const { loadingInformation, rawInformation } =
      storeToRefs(informationStore);

    const categoryStore = useCategoryStore();
    const { initCategories } = categoryStore;
    const { loadingCategories, rawCategories } = storeToRefs(categoryStore);

    const slideStore = useSlideStore();
    const { initSlides } = slideStore;
    const { loadingSlides, rawSlides } = storeToRefs(slideStore);

    const updateStore = useUpdateStore();
    const { initUpdates } = updateStore;
    const { loadingUpdates, rawUpdates } = storeToRefs(updateStore);

    const loadingStore = useLoadingStore();
    const { stopIsLoading } = loadingStore;
    const { isLoading } = storeToRefs(loadingStore);

    const userStore = useUserStore();
    const { isLoggedIn } = userStore;

    const couponStore = useCouponStore();
    const { initCoupons } = couponStore;
    const { loadingCoupons, rawCoupons } = storeToRefs(couponStore);

    const orderStore = useOrderStore();
    const { initOrders } = orderStore;
    const { loadingOrders, rawOrders } = storeToRefs(orderStore);

    const imageStore = useImageStore();
    const { initImages } = imageStore;
    const { loadingImages, images } = storeToRefs(imageStore);

    const collapsed = ref(true);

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

    const handleUpdateValue = (key, _item) => {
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
      expandIcon() {
        return h(NIcon, null, { default: () => h(CaretDownOutline) });
      },
      loadingImages,
      loadingProducts,
      loadingInformation,
      loadingCategories,
      loadingSlides,
      loadingUpdates,
      loadingCoupons,
      loadingOrders,
    };
  },
  components: {
    NFlex,
    NH1,
    AdminPanelSettingsRound,
    Icon,
    NLayout,
    NLayoutSider,
    NMenu,
    NSpace,
    CaretDownOutline,
    GeneralFooter,
    NSkeleton,
  },
});
</script>

<style scoped>
.admin__container {
  padding: 60px;
}

.n-h1 {
  margin-bottom: 0;
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
