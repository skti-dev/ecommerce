import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { API_URL } from '@/constants/variables';
import { useFileUpload } from '@/composables/useFileUpload';

export const useImageStore = defineStore('imageState', () => {
  const images = ref([]);
  const hasError = ref(false);
  const loadingImages = ref(true);
  const currentImage = ref({});

  const isRequestOngoing = ref(false);

  const { deleteFile } = useFileUpload();

  let isRunning = false;

  const initImages = async () => {
    try {
      if (isRunning) return;
      isRunning = true;
      loadingImages.value = true;

      const url = `${API_URL}/images`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Network response was not ok');
      if (response.status !== 200) {
        loadingImages.value = false;
        isRunning = false;
        if (images.value.length) images.value = [];
        return;
      }

      response
        .json()
        .then(async (data) => {
          if (!data) {
            hasError.value = true;
            loadingImages.value = false;
            isRunning = false;
            return;
          }
          if (hasError.value) hasError.value = false;
          images.value = (data.files || []).map(({ name, size, protected: original }) => ({
            id: name,
            name,
            title: name,
            size,
            protected: Boolean(original),
            sizeMb: `${(size / 1024).toFixed(1)} KB`,
          }));
        })
        .catch((err) => {
          hasError.value = true;
          console.error(`Error init images (1): `, err);
        });
    } catch (err) {
      hasError.value = true;
      console.error(`Error init images (2): `, err);
    } finally {
      loadingImages.value = false;
      isRunning = false;
    }
  };

  const removeImage = async (filename) => {
    const error = {
      message: 'Erro ao remover a imagem',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      if (!filename) return error;
      const response = await deleteFile(filename);
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        return { ...error, message: body?.message || error.message };
      }

      const updatedImages = images.value.filter(
        (img) => img.name !== filename
      );
      images.value = updatedImages;

      return { status: true };
    } catch (err) {
      console.error('Error remove image: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const setCurrentImage = (image) => {
    currentImage.value = image;
  };

  const currentSizeInMb = computed(() => {
    if (!images.value.length) return '--';
    const value =
      images.value.reduce((acc, curr) => acc + curr.size, 0) / 1024 / 1024;
    return `${value.toFixed(2)} MB`;
  });

  return {
    images,
    hasError,
    initImages,
    removeImage,
    loadingImages,
    isRequestOngoing,
    currentImage,
    setCurrentImage,
    currentSizeInMb,
  };
});
