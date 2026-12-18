import { ref } from 'vue';
import { defineStore } from 'pinia';
import { API_URL } from '@/constants/variables';
import { withApiMessage } from '@/constants/apiError';

export const useCouponStore = defineStore('couponState', () => {
  const coupons = ref([]);
  const rawCoupons = ref([]);
  const hasError = ref(false);
  const loadingCoupons = ref(true);
  const currentCoupon = ref({});

  const isRequestOngoing = ref(false);

  let isRunning = false;

  const addIdOnCoupons = (coupons) => {
    if (!coupons?.length) return [];
    return coupons.map((coupon) => {
      if (!coupon.id) coupon.id = coupon._id;
      return coupon;
    });
  };

  const initCoupons = async () => {
    try {
      if (isRunning) return;
      isRunning = true;
      loadingCoupons.value = true;

      const url = `${API_URL}/coupons`;
      const response = await fetch(url, { credentials: 'include' });
      if (!response.ok) throw new Error('Network response was not ok');
      if (response.status !== 200) {
        loadingCoupons.value = false;
        isRunning = false;
        if (rawCoupons.value.length) rawCoupons.value = [];
        return;
      }

      response
        .json()
        .then((data) => {
          if (!data.length) {
            hasError.value = true;
            loadingCoupons.value = false;
            isRunning = false;
            return;
          }
          if (hasError.value) hasError.value = false;
          rawCoupons.value = addIdOnCoupons(data);
          coupons.value = addIdOnCoupons(data);
        })
        .catch((err) => {
          hasError.value = true;
          console.error(`Error init coupons (1): `, err);
        });
    } catch (err) {
      hasError.value = true;
      console.error(`Error init coupons (2): `, err);
    } finally {
      loadingCoupons.value = false;
      isRunning = false;
    }
  };

  const parseCoupon = (coupon) => {
    try {
      const data = {
        label: coupon.label,
        discount_percentage: coupon.discount_percentage,
      };
      if (coupon.id) data.id = coupon.id;
      return JSON.stringify(data);
    } catch (err) {
      console.error('parseCoupon error: ', err);
      return coupon;
    }
  };

  const addCoupon = async (coupon) => {
    const error = {
      message: 'Erro ao adicionar o cupom',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      const url = `${API_URL}/coupons`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseCoupon(coupon),
        credentials: 'include',
      });

      if (!response.ok) {
        return await withApiMessage(response, error);
      }

      await response.json();
      await initCoupons();

      return {
        message: 'Cupom adicionado com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error add coupon: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const editCoupon = async (coupon) => {
    const error = {
      message: 'Erro ao editar o cupom',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      if (!coupon.id) return error;
      const url = `${API_URL}/coupons/${coupon.id}`;
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseCoupon(coupon),
        credentials: 'include',
      });

      if (!response.ok) {
        return await withApiMessage(response, error);
      }

      await response.json();
      await initCoupons();

      return {
        message: 'Cupom editado com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error edit coupon: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const removeCoupon = async (coupon) => {
    const error = {
      message: 'Erro ao remover o cupom',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      if (!coupon.id) return error;
      const url = `${API_URL}/coupons/${coupon.id}`;
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseCoupon(coupon),
        credentials: 'include',
      });

      if (!response.ok) {
        return await withApiMessage(response, error);
      }

      await response.json();
      await initCoupons();

      return {
        message: 'Cupom deletado com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error remove coupon: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const checkCoupon = async (label) => {
    const response = await fetch(`${API_URL}/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label }),
    });
    const data = await response.json();
    // `rejected` separa a recusa da API de uma falha de rede.
    if (!response.ok)
      throw Object.assign(new Error(data.message), { rejected: true });
    return data;
  };

  const setCurrentCoupon = (coupon) => {
    currentCoupon.value = coupon;
  };

  return {
    coupons,
    hasError,
    rawCoupons,
    initCoupons,
    addCoupon,
    editCoupon,
    removeCoupon,
    loadingCoupons,
    isRequestOngoing,
    currentCoupon,
    setCurrentCoupon,
    checkCoupon,
  };
});
