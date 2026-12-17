import { ref } from 'vue';
import { defineStore } from 'pinia';

export const useSuccessStore = defineStore('success', () => {
  const order = ref(null);

  const setOrder = (value) => {
    // generate token to get order when page refresh
    order.value = value;
  };

  return {
    order,
    setOrder,
  };
});
