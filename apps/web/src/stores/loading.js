import { ref } from 'vue';
import { defineStore } from 'pinia';

export const useLoadingStore = defineStore('loading', () => {
  const isLoading = ref(true);

  const initIsLoading = () => {
    isLoading.value = true;
  };

  const stopIsLoading = () => {
    isLoading.value = false;
  };

  return { isLoading, initIsLoading, stopIsLoading };
});
