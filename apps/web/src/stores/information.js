import { ref, computed } from 'vue';
import { defineStore, storeToRefs } from 'pinia';
import { API_URL } from '@/constants/variables';
import { withApiMessage } from '@/constants/apiError';
import { useCategoryStore } from './category';
import { useFileUpload } from '@/composables/useFileUpload';

export const useInformationStore = defineStore('informationState', () => {
  const categoryStore = useCategoryStore();
  const { categories } = storeToRefs(categoryStore);

  const { getUrl } = useFileUpload();

  const emptyInformation = {
    brandName: '',
    shortBrandName: '',
    brandImage: '',
    brandImageDarkMode: '',
    cnpj: '',
    address: {
      street: '',
      number: '',
      complement: '',
      neighborhood: '',
      city: '',
      state: '',
      zipCode: '',
    },
    socialMedias: {
      facebook: '',
      instagram: '',
      twitter: '',
      linkedin: 'https://www.linkedin.com/in/augusto-seabra-desenvolvedor/',
      youtube: '',
      tiktok: '',
      whatsapp: 'https://wa.me/5511951507441',
    },
    pageTitle: '',
    faviconImage: '',
    pageLayout: {
      content: {
        layoutType: 'all',
        categories: categories.value,
      },
    },
    delivery: {
      hasWithdrawal: true,
      hasShipping: true,
      address: {
        street: '',
        number: '',
        complement: '',
        neighborhood: '',
        city: '',
        state: '',
        zipCode: '',
      },
    },
  };
  const information = ref({});
  const rawInformation = ref({});
  const hasError = ref(false);
  const loadingInformation = ref(true);

  const isRequestOngoing = ref(false);

  let isRunning = false;

  const addFaviconOnPage = (faviconImage) => {
    const favicon = document.querySelector("link[rel*='icon']");
    if (favicon) {
      favicon.href = getUrl(faviconImage);
      return;
    }

    const link = document.createElement('link');
    link.rel = 'icon';
    link.href = getUrl(faviconImage);
    document.head.appendChild(link);
  };

  const addPageTitle = (pageTitle) => {
    document.title = pageTitle;
  };

  const addIdOnInformation = (information) => {
    if (!information?.length) return [];
    return information.map((information) => {
      if (!information.id) {
        information.id = information._id;
        if (information.faviconImage)
          addFaviconOnPage(information.faviconImage);
        if (information.pageTitle) addPageTitle(information.pageTitle);
      }
      return information;
    });
  };

  // Campos nunca preenchidos no painel não vêm da API.
  const withDefaults = (saved) => ({
    ...emptyInformation,
    ...saved,
    address: { ...emptyInformation.address, ...saved.address },
    socialMedias: { ...emptyInformation.socialMedias, ...saved.socialMedias },
    delivery: {
      ...emptyInformation.delivery,
      ...saved.delivery,
      address: {
        ...emptyInformation.delivery.address,
        ...saved.delivery?.address,
      },
    },
  });

  const initInformation = async () => {
    try {
      if (isRunning) return;
      isRunning = true;
      loadingInformation.value = true;

      const url = `${API_URL}/information`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      if (response.status !== 200) {
        rawInformation.value = emptyInformation;
        information.value = emptyInformation;
        isRunning = false;
        loadingInformation.value = false;
        return;
      }

      response
        .json()
        .then((data) => {
          if (!data.length) {
            hasError.value = true;
            isRunning = false;
            loadingInformation.value = false;
            return;
          }
          if (hasError.value) hasError.value = false;
          const saved = withDefaults(addIdOnInformation(data)[0]);
          rawInformation.value = saved;
          information.value = saved;
        })
        .catch((err) => {
          hasError.value = true;
          console.error(`Error init information (1): `, err);
        });
    } catch (err) {
      hasError.value = true;
      console.error(`Error init information (2): `, err);
    } finally {
      isRunning = false;
      loadingInformation.value = false;
    }
  };

  const parseInformation = (information) => {
    try {
      const data = { ...information };
      if (information.id) data.id = information.id;
      if (!information.pageTitle)
        data.pageTitle = 'Folha & Fio';
      return JSON.stringify(data);
    } catch (err) {
      console.error('parseInformation error: ', err);
      return information;
    }
  };

  const addInformation = async (information) => {
    const error = {
      message: 'Erro ao adicionar a informação',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      const url = `${API_URL}/information`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseInformation(information),
        credentials: 'include',
      });

      if (!response.ok) {
        return await withApiMessage(response, error);
      }

      await response.json();
      await initInformation();

      return {
        message: 'Informação adicionada com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error add information: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const editInformation = async (information) => {
    const error = {
      message: 'Erro ao editar a informação',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      const isValidInformation = (information) => {
        if (!information) return false;

        for (const key in information) {
          const value = information[key];

          if (typeof value === 'object') {
            if (isValidInformation(value)) {
              return true;
            }
          } else if (value) {
            return true;
          }
        }

        return false;
      };

      if (!isValidInformation(information) || !information.id) return error;

      const url = `${API_URL}/information/${information.id}`;
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseInformation(information),
        credentials: 'include',
      });

      if (!response.ok) {
        return await withApiMessage(response, error);
      }

      await response.json();
      await initInformation();

      return {
        message: 'Informação editada com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error edit information: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const addressDeliveryStr = computed(() => {
    const address = information.value?.delivery?.address;
    if (!address) return '';
    return `${address.street}, ${address.number}, ${address.neighborhood}, ${address.city} - ${address.state}, ${address.zipCode}. Obs: ${address.complement} | ${address.zipCode}`;
  });

  const openDeliveryAddressOnMaps = () => {
    const address = information.value?.delivery?.address;
    if (!address) return;
    const url = `https://www.google.com/maps/search/?api=1&query=${address.street}, ${address.number}, ${address.neighborhood}, ${address.city} - ${address.state}, ${address.zipCode}`;
    window.open(url, '_blank');
  };

  return {
    openDeliveryAddressOnMaps,
    addressDeliveryStr,
    information,
    hasError,
    rawInformation,
    initInformation,
    editInformation,
    emptyInformation,
    addInformation,
    loadingInformation,
  };
});
