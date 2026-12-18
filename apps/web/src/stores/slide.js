import { ref } from 'vue';
import { defineStore } from 'pinia';
import { API_URL } from '@/constants/variables';
import { withApiMessage } from '@/constants/apiError';

export const useSlideStore = defineStore('slideState', () => {
  const slides = ref([]);
  const rawSlides = ref([]);
  const hasError = ref(false);
  const loadingSlides = ref(true);

  const isRequestOngoing = ref(false);

  let isRunning = false;

  const addIdOnSlides = (slides) => {
    if (!slides?.length) return [];
    return slides.map((slide) => {
      if (!slide.id) slide.id = slide._id;
      return slide;
    });
  };

  const initSlides = async () => {
    try {
      if (isRunning) return;
      isRunning = true;
      loadingSlides.value = true;

      const url = `${API_URL}/slides`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      if (response.status !== 200) {
        loadingSlides.value = false;
        isRunning = false;
        if (rawSlides.value.length) rawSlides.value = [];
        return;
      }

      response
        .json()
        .then((data) => {
          if (!data.length) {
            hasError.value = true;
            isRunning = false;
            loadingSlides.value = false;
            return;
          }
          if (hasError.value) hasError.value = false;
          rawSlides.value = addIdOnSlides(data);
          slides.value = addIdOnSlides(data);
        })
        .catch((err) => {
          hasError.value = true;
          console.error(`Error init slides (1): `, err);
        });
    } catch (err) {
      hasError.value = true;
      console.error(`Error init slides (2): `, err);
    } finally {
      loadingSlides.value = false;
      isRunning = false;
    }
  };

  const parseSlide = (slide) => {
    try {
      const data = {
        label: slide.label,
        image: slide.image,
        backgroundColor: slide.backgroundColor,
      };
      if (slide.id) data.id = slide.id;
      return JSON.stringify(data);
    } catch (err) {
      console.error('parseSlide error: ', err);
      return slide;
    }
  };

  const addSlide = async (slide) => {
    const error = {
      message: 'Erro ao adicionar o slide',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      const url = `${API_URL}/slides`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseSlide(slide),
        credentials: 'include',
      });

      if (!response.ok) {
        return await withApiMessage(response, error);
      }

      await response.json();
      await initSlides();

      return {
        message: 'Slide adicionado com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error add slide: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const editSlide = async (slide) => {
    const error = {
      message: 'Erro ao editar o slide',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      if (!slide.id) return error;
      const url = `${API_URL}/slides/${slide.id}`;
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseSlide(slide),
        credentials: 'include',
      });

      if (!response.ok) {
        return await withApiMessage(response, error);
      }

      await response.json();
      await initSlides();

      return {
        message: 'Slide editado com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error edit slide: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const removeSlide = async (slide) => {
    const error = {
      message: 'Erro ao remover o slide',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      if (!slide.id) return error;
      const url = `${API_URL}/slides/${slide.id}`;
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseSlide(slide),
        credentials: 'include',
      });

      if (!response.ok) {
        return await withApiMessage(response, error);
      }

      await response.json();
      await initSlides();

      return {
        message: 'Slide deletado com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error remove slide: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  return {
    slides,
    hasError,
    rawSlides,
    initSlides,
    addSlide,
    editSlide,
    removeSlide,
    loadingSlides,
    isRequestOngoing,
  };
});
