<template>
  <n-card v-for="item in items" :key="item.id" size="small" :title="''">
    <template #cover>
      <img
        v-if="item.image"
        :src="getUrl(item.image)"
        :alt="`Visualização referente ao produto ${item.title}`"
        title=""
      />
      <div v-else class="ui-card-no-image" style="height: auto">
        <Icon :size="60">
          <HideImageOutlined />
        </Icon>
      </div>
    </template>

    <template #footer>
      <p class="ui-card-title" v-text="item.title" :title="item.title"></p>
      <div class="ui-card-prices" title="">
        <p
          v-if="item.formattedPrice !== `R$ ${item.priceDifference}`"
          v-text="`R$ ${item.priceDifference}`"
        ></p>
        <p v-text="item.formattedPrice"></p>
      </div>
      <p v-html="item.formattedDiscount" title=""></p>
    </template>

    <template #action>
      <div class="ui-card-main-actions" title="">
        <GeneralItemQuantity
          :id="item.id"
          :title="item.title"
          :image="item.image"
          :price="item.price"
          :discount_percentage="item.discount_percentage"
          :formattedPrice="item.formattedPrice"
          :priceDifference="item.priceDifference"
          :description="item.description"
          :defaultQuantity="item.quantity || 0"
          :canEdit="canEdit"
          :cst="item.cst"
          :ncmsh="item.ncmsh"
          :dimensions="item.dimensions"
        />
        <p v-if="!canEdit" class="quantity">Qtd.: {{ item.quantity }}</p>

        <div class="rating" v-if="hasRating">
          <button
            v-for="i in [5, 4, 3, 2, 1]"
            :key="i"
            type="button"
            class="ui-icon-button"
            :class="{ active: i <= currentRating(item) }"
            :aria-label="`Avaliar ${item.title} com ${i} ${i === 1 ? 'estrela' : 'estrelas'}`"
            :aria-pressed="i === currentRating(item)"
            @click="rate(i, item)"
          >
            <Icon :size="24">
              <StarRateRound v-if="i <= currentRating(item)" />
              <StarOutlineRound v-else />
            </Icon>
          </button>
        </div>
      </div>
    </template>
  </n-card>
</template>

<style scoped>
.quantity {
  white-space: nowrap;
}

.rating {
  display: flex;
  flex-direction: row-reverse;
  align-items: center;
  justify-content: center;
}

.rating > button {
  min-width: 36px;
  color: #9aa3a8;
}

.rating > button.active {
  color: #e0a800;
}

@media (hover: hover) {
  .rating > button:hover,
  .rating > button:hover ~ button {
    color: #e0a800;
  }
}
</style>

<script>
import { defineComponent } from 'vue';
import GeneralItemQuantity from './GeneralItemQuantity.vue';
import { NCard } from 'naive-ui';
import { HideImageOutlined } from '@vicons/material';
import { Icon } from '@vicons/utils';
import { StarOutlineRound, StarRateRound } from '@vicons/material';
import { useFileUpload } from '@/composables/useFileUpload';

export default defineComponent({
  emits: ['update:rating'],
  props: {
    items: Array,
    canEdit: Boolean,
    hasRating: Boolean,
  },
  setup(_, { emit }) {
    const { getUrl } = useFileUpload();

    const currentRating = (item) => item.currentRating || item.rating || 0;

    const rate = (rating, item) => {
      if (rating === item.currentRating) {
        item.currentRating = 0;
        return;
      }

      item.currentRating = rating;
      emit('update:rating', { rating, item });
    };

    return {
      getUrl,
      rate,
      currentRating,
    };
  },
  components: {
    GeneralItemQuantity,
    NCard,
    HideImageOutlined,
    Icon,
    StarOutlineRound,
    StarRateRound,
  },
});
</script>
