import { addCurrencyMask } from '@/constants/utils';
import { ref, computed } from 'vue';

export function usePrice(originalPrice, discountRate) {
  const currentDictionary = {
    currency: 'R$',
    discountTitle: 'Desconto de:',
    start: '(',
    percentage: '%',
    end: ')',
  };

  const price = ref(originalPrice);
  const discount = ref(discountRate);

  const formattedPrice = computed(
    () => `${currentDictionary.currency} ${addCurrencyMask(price.value)}`
  );
  const discountedPrice = computed(() =>
    discount.value ? (discount.value / 100) * price.value : 0
  );
  const formattedDiscount = computed(() => {
    if (!discountedPrice.value) return '';
    return `${currentDictionary.discountTitle} <strong>${
      currentDictionary.currency
    } ${addCurrencyMask(discountedPrice.value)}</strong> ${
      currentDictionary.start
    }${discount.value ? addCurrencyMask(discount.value) : 0}${
      currentDictionary.percentage
    }${currentDictionary.end}`;
  });
  const priceDifference = computed(() =>
    addCurrencyMask(price.value - discountedPrice.value)
  );

  return {
    formattedPrice,
    discountedPrice,
    formattedDiscount,
    priceDifference,
  };
}
