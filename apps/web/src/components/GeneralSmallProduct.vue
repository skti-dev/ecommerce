<template>
  <n-card
    v-for="item in items"
    :key="`${item.id}_${item.quantity}`"
    size="small"
    :title="''"
  >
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
        <p v-if="!canEdit">{{ item.quantity }}</p>

        <div class="rating" v-if="hasRating">
          <span
            v-for="i in Array.from({ length: 5 }, (_, index) => 5 - index)"
            :key="i"
            :class="{
              active:
                i <=
                (item.currentRating
                  ? item.currentRating
                  : item.rating
                    ? item.rating
                    : 0),
            }"
            @click="rate(i, item)"
          >
            <Icon :size="20">
              <StarRateRound
                v-if="
                  i <=
                  (item.currentRating
                    ? item.currentRating
                    : item.rating
                      ? item.rating
                      : 0)
                "
              />
              <StarOutlineRound v-else />
            </Icon>
            <span v-text="i" class="rate-num"></span>
          </span>
        </div>
      </div>
    </template>
  </n-card>
</template>

<style scoped>
.rating {
  display: flex;
  flex-direction: row-reverse;
  align-items: center;
  justify-content: center;
}

.rating > span {
  display: flex;
  justify-content: center;
  align-items: center;
  transition: color 200ms ease;
  color: #bdc3c7;
  cursor: pointer;
  position: relative;
}

.rating > span.active {
  color: #f1c40f !important;
}

.rating > span.active,
.rating > span:hover,
.rating > span:hover ~ span {
  color: #f1c40f !important;
}

.rate-num {
  position: absolute;
  font-size: 0.7rem;
  bottom: 0;
  transform: translateY(100%);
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
