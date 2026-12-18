<template>
  <n-grid-item :title="title" style="height: 100%">
    <n-card class="ui-product-card">
      <template #cover>
        <img
          v-if="image"
          :src="getUrl(image)"
          :alt="title"
          :title="''"
          v-tippy="dictionary.imageTitle"
          role="button"
          tabindex="0"
          :aria-label="`Ver detalhes: ${title}`"
          @click="handleOpenProductExpanded()"
          @keydown.enter="handleOpenProductExpanded()"
          @keydown.space.prevent="handleOpenProductExpanded()"
        />
        <div
          v-else
          class="ui-card-no-image"
          role="button"
          tabindex="0"
          :aria-label="`Ver detalhes: ${title}`"
          @click="handleOpenProductExpanded()"
          @keydown.enter="handleOpenProductExpanded()"
          @keydown.space.prevent="handleOpenProductExpanded()"
        >
          <Icon :size="60">
            <HideImageOutlined />
          </Icon>
        </div>
      </template>

      <template #footer>
        <p class="ui-card-title" v-text="title" :title="title"></p>
        <div class="ui-card-prices" title="">
          <p
            v-if="formattedPrice !== `R$ ${priceDifference}`"
            v-text="`R$ ${priceDifference}`"
            :title="`R$ ${priceDifference}`"
          ></p>
          <p v-text="formattedPrice" :title="formattedPrice"></p>
        </div>
        <p
          v-text="
            `${rating > -1 ? `Avaliação: ${rating} (${qtdRatings})` : 'Sem avaliação'}`
          "
          :title="`Avaliação: ${rating} | Quantidade de avaliações: (${qtdRatings})`"
        ></p>
        <p v-html="formattedDiscount" title=""></p>
      </template>

      <template #action>
        <div class="ui-card-secondary-actions" title="">
          <n-button
            strong
            secondary
            v-tippy="
              `${dictionary.infoTitle}<br /> ${description || dictionary.noDescription}`
            "
            :aria-label="`${dictionary.infoTitle} ${
              description || dictionary.noDescription
            }`"
            @click="redirectToProductPage()"
          >
            <Icon :size="16">
              <Info />
            </Icon>
          </n-button>
          <GeneralWishlistButtons :isWishlist="isWishlist" :id="id" />
        </div>

        <GeneralProductActions
          :id="id"
          :title="title"
          :image="image"
          :priceDifference="priceDifference"
          :formattedPrice="formattedPrice"
          :price="price"
          :discount_percentage="discount_percentage"
          :description="description"
          :cst="cst"
          :ncmsh="ncmsh"
          :dimensions="dimensions"
          customClass="ui-card-main-actions"
        />
      </template>
    </n-card>
  </n-grid-item>
</template>

<script>
import { defineComponent, nextTick } from 'vue';
import { NGridItem, NCard, NButton } from 'naive-ui';
import { Icon } from '@vicons/utils';
import { Info } from '@vicons/fa';
import { HideImageOutlined } from '@vicons/material';
import { useDictionaryStore } from '@/stores/dictionary';
import { storeToRefs } from 'pinia';
import { useProductStore } from '@/stores/product';
import GeneralWishlistButtons from './GeneralWishlistButtons.vue';
import GeneralProductActions from './GeneralProductActions.vue';
import { usePrice } from '@/composables/usePrice';
import { formatNameToUrl } from '@/constants/utils';
import { useRouter } from 'vue-router';
import { useFileUpload } from '@/composables/useFileUpload';

export default defineComponent({
  props: {
    id: [Number, String],
    title: String,
    image: String,
    price: Number,
    discount_percentage: Number,
    description: String,
    isWishlist: Boolean,
    allImages: Array,
    rating: Number,
    qtdRatings: Number,
    cst: String,
    ncmsh: String,
    dimensions: Object,
    product_category: Array,
  },
  components: {
    NGridItem,
    NCard,
    NButton,
    Icon,
    Info,
    GeneralWishlistButtons,
    GeneralProductActions,
    HideImageOutlined,
  },
  setup(props) {
    const dictionaryStore = useDictionaryStore();
    const { dictionary } = storeToRefs(dictionaryStore);
    const currentDictionary = dictionary.value.components.GeneralProduct;

    const router = useRouter();

    const productStore = useProductStore();
    const { toggleShowProductExpanded } = productStore;

    const { getUrl } = useFileUpload();

    const { formattedPrice, formattedDiscount, priceDifference } = usePrice(
      props.price,
      props.discount_percentage
    );

    const handleOpenProductExpanded = () => {
      toggleShowProductExpanded(true, {
        images: props.allImages,
        isWishlist: props.isWishlist,
        formattedDiscount,
        formattedPrice,
        priceDifference,
        id: props.id,
        title: props.title,
        price: props.price,
        discount_percentage: props.discount_percentage,
        description: props.description,
        rating: props.rating,
        qtdRatings: props.qtdRatings,
        cst: props.cst,
        ncmsh: props.ncmsh,
        dimensions: props.dimensions,
        product_category: props.product_category,
      });
    };

    const redirectToProductPage = () => {
      const name = formatNameToUrl(props.title);
      nextTick(() => router.push(`/product/${name}`));
    };

    return {
      getUrl,
      formattedPrice,
      formattedDiscount,
      priceDifference,
      dictionary: currentDictionary,
      handleOpenProductExpanded,
      redirectToProductPage,
    };
  },
});
</script>
