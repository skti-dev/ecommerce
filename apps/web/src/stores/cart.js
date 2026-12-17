import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { useRouter } from 'vue-router';

export const useCartStore = defineStore('cart', () => {
  const router = useRouter();
  const cart = ref([]);
  const showCart = ref(false);
  const showLastCart = ref(false);
  const lastCart = ref([]);

  const toggleShowCart = (forceValue) => {
    showCart.value = forceValue !== undefined ? forceValue : !showCart.value;
  };

  const toggleShowLastCart = (forceValue) => {
    showLastCart.value =
      forceValue !== undefined ? forceValue : !showLastCart.value;
  };

  const cartLsKey = 'last_cart';

  const addToCart = (item) => {
    const alreadyExists = cart.value.some(({ id }) => item.id === id);
    if (alreadyExists) {
      cart.value = cart.value.map((cItem) => {
        if (cItem.id === item.id) {
          cItem.quantity = item.quantity;
        }
        return cItem;
      });

      localStorage.setItem(cartLsKey, JSON.stringify(cart.value));
      return;
    }
    cart.value.push(item);

    localStorage.setItem(cartLsKey, JSON.stringify(cart.value));
  };

  const removeFromCart = ({ id, quantity }) => {
    if (quantity > 0) {
      cart.value = cart.value.map((item) => {
        if (item.id === id) item.quantity = quantity;
        return item;
      });
      localStorage.setItem(cartLsKey, JSON.stringify(cart.value));
      return;
    }
    cart.value = cart.value.filter((item) => item.id !== id);
    localStorage.setItem(cartLsKey, JSON.stringify(cart.value));
  };

  const productQuantity = computed(() => `${cart.value.length}`);

  const openCheckout = () => {
    if (!cart.value.length) {
      router.push('/');
      return;
    }

    if (!localStorage.getItem(cartLsKey)) {
      localStorage.setItem(cartLsKey, JSON.stringify(cart.value));
    }
    router.push('/checkout');
    if (showCart.value) toggleShowCart();
  };

  const initLastCart = () => {
    try {
      const lsCart = localStorage.getItem(cartLsKey)
        ? Array.from(JSON.parse(localStorage.getItem(cartLsKey)))
        : [];

      const invalidRoutes = ['/checkout', '/success', '/admin', '/login'];

      if (
        !lsCart ||
        !lsCart.length ||
        invalidRoutes.includes(router.currentRoute.value.fullPath)
      )
        return;
      toggleShowLastCart(true);
      lastCart.value = lsCart;
    } catch (err) {
      console.error('Error init last cart: ', err);
    }
  };

  const handleLastCartExit = (clear) => {
    lastCart.value = [];
    toggleShowLastCart(false);
    if (clear) localStorage.removeItem(cartLsKey);
  };

  const handleLastCartConfirm = () => {
    cart.value = lastCart.value;
    toggleShowCart(true);
    handleLastCartExit();
  };

  return {
    cart,
    addToCart,
    removeFromCart,
    productQuantity,
    showCart,
    toggleShowCart,
    openCheckout,
    initLastCart,
    showLastCart,
    handleLastCartConfirm,
    handleLastCartExit,
    lastCart,
    cartLsKey,
  };
});
