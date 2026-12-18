<template>
  <div class="ui-blocker fade-in" @click="toggleShowProductExpanded(false)"></div>
  <div
    ref="drawerRef"
    class="ui-cart ui-drawer slide-in"
    role="dialog"
    aria-modal="true"
    tabindex="-1"
    :aria-label="expandedProduct.title"
  >
    <n-button
      secondary
      round
      type="error"
      @click="toggleShowProductExpanded(false)"
      class="ui-close-button"
      :aria-label="'Fechar produto expandido'"
    >
      <template #icon>
        <Icon :size="14">
          <Times />
        </Icon>
      </template>
    </n-button>
    <div class="ui-product-expanded">
      <h2 v-text="expandedProduct.title" :title="expandedProduct.title"></h2>
      <div class="ui-product-expanded-carousel">
        <carousel
          :items-to-show="1"
          :autoplay="autoplayFor(expandedProduct.images)"
          :pauseAutoplayOnHover="true"
          :i18n="dictionary"
          :wrap-around="expandedProduct.images.length > 1"
          :mouse-drag="expandedProduct.images.length > 1"
          :touch-drag="expandedProduct.images.length > 1"
          v-if="expandedProduct.images?.length"
        >
          <slide v-for="(image, index) in expandedProduct.images" :key="index">
            <img
              :src="getUrl(image)"
              :alt="`Visualização referente ao produto: ${expandedProduct.title}`"
            />
          </slide>

          <template #addons>
            <navigation v-if="expandedProduct.images.length > 1" />
            <pagination v-if="expandedProduct.images.length > 1" />
          </template>
        </carousel>
        <div v-else class="ui-card-no-image cursor-default">
          <Icon :size="60">
            <HideImageOutlined />
          </Icon>
        </div>
      </div>
      <div class="ui-product-expanded-actions">
        <n-button
          class="ui-product-link"
          text
          type="success"
          icon-placement="right"
          @click="redirectToProductPage"
        >
          <template #icon>
            <Icon :size="14">
              <ArrowRight />
            </Icon>
          </template>
          {{ dictionary.seeProduct }}
        </n-button>
        <h3 v-text="dictionary.descriptionLabel"></h3>
        <n-layout :native-scrollbar="false" style="max-height: 250px">
          <p
            style="white-space: pre-line"
            v-text="expandedProduct.description?.trim() || dictionary.noDescription"
          ></p>
        </n-layout>
        <p
          class="ui-text-start"
          v-text="
            `${dictionary.ratingLabel} ${
              (expandedProduct.rating && expandedProduct.rating > -1) || '--'
            }${expandedProduct.qtdRatings ? ` (${expandedProduct.qtdRatings})` : ''}`
          "
          :title="`Avaliação: ${expandedProduct.rating} | Quantidade de avaliações: (${expandedProduct.qtdRatings})`"
        ></p>
        <div
          :class="`ui-product-expanded-prices ${
            theme === themes.light ? 'light' : 'dark'
          }`"
        >
          <div class="ui-card-prices flex-end">
            <p
              v-if="
                `R$ ${expandedProduct.priceDifference}` !== expandedProduct.formattedPrice
              "
              v-text="`${dictionary.priceLabel} R$ ${expandedProduct.priceDifference}`"
              :title="`${dictionary.priceLabel} R$ ${expandedProduct.priceDifference}`"
            ></p>
            <p v-text="`${expandedProduct.formattedPrice}`" 
            :title="`${expandedProduct.formattedPrice}`"
            ></p>
          </div>
          <p class="ui-text-end" v-html="`${expandedProduct.formattedDiscount}`"></p>
        </div>
        <div class="ui-product-expanded-buttons">
          <GeneralWishlistButtons
            :id="expandedProduct.id"
            :isWishlist="expandedProduct.isWishlist"
            :fullLabelButton="true"
          />
          <GeneralProductActions
            customClass="ui-production-expanded-final-buttons"
            :id="expandedProduct.id"
            :title="expandedProduct.title"
            :image="expandedProduct.images?.[0]"
            :priceDifference="expandedProduct.priceDifference"
            :formattedPrice="expandedProduct.formattedPrice"
            :price="expandedProduct.price"
            :discount_percentage="expandedProduct.discount_percentage"
            :description="expandedProduct.description"
            :callback="toggleShowProductExpanded"
            :fullLabelButton="true"
            :cst="expandedProduct.cst"
            :ncmsh="expandedProduct.ncmsh"
            :dimensions="expandedProduct.dimensions"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent, nextTick } from "vue";
import { useProductStore } from "@/stores/product";
import { NButton, NLayout } from "naive-ui";
import { Icon } from "@vicons/utils";
import { Times } from "@vicons/fa";
import { HideImageOutlined } from "@vicons/material";
import { ArrowRight } from "@vicons/carbon"
import { storeToRefs } from "pinia";
import { useDictionaryStore } from "@/stores/dictionary";
import { Carousel, Slide, Pagination, Navigation } from "vue3-carousel";
import GeneralWishlistButtons from "./GeneralWishlistButtons.vue";
import GeneralProductActions from "./GeneralProductActions.vue";
import { useThemeStore } from "@/stores/theme";
import { useRouter } from "vue-router";
import { formatNameToUrl } from "@/constants/utils";
import { useDrawer } from "@/composables/useDrawer";
import { autoplayFor } from "@/composables/useCarousel";
import { useFileUpload } from "@/composables/useFileUpload";

export default defineComponent({
  setup() {
    const themeStore = useThemeStore();
    const { themes } = themeStore;
    const { theme } = storeToRefs(themeStore);

    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);

    const productStore = useProductStore();
    const { toggleShowProductExpanded } = productStore;
    const { expandedProduct } = storeToRefs(productStore);

    const { getUrl } = useFileUpload()

    const router = useRouter();

    const redirectToProductPage = () => {
      const name = formatNameToUrl(expandedProduct.value.title);
      toggleShowProductExpanded(false);

      nextTick(() => router.push(`/product/${name}`));
    };

    const { drawerRef } = useDrawer(() => toggleShowProductExpanded(false));

    return {
      drawerRef,
      autoplayFor,
      getUrl,
      toggleShowProductExpanded,
      expandedProduct,
      dictionary: dictionary.value.components.GeneralProductExpanded,
      theme,
      themes,
      redirectToProductPage
    };
  },
  components: {
    NButton,
    Icon,
    Times,
    Carousel,
    Slide,
    Pagination,
    Navigation,
    GeneralWishlistButtons,
    GeneralProductActions,
    HideImageOutlined,
    NLayout,
    ArrowRight,
  },
});
</script>
