import { ref } from 'vue';
import { defineStore } from 'pinia';
import { API_URL } from '@/constants/variables';
import { withApiMessage } from '@/constants/apiError';
import { addIdOnProducts, formatNameToUrl } from '@/constants/utils';

export const useCategoryStore = defineStore('categoryState', () => {
  const categories = ref([]);
  const rawCategories = ref([]);
  const hasError = ref(false);
  const loadingCategories = ref(true);
  const currentPage = ref(1);
  const totalPages = ref(1);
  const limit = ref(10);
  const currentOrder = ref('price_asc');

  const isRequestOngoing = ref(false);

  let isRunning = false;

  const addIdOnCategories = (categories) => {
    if (!categories?.length) return [];
    return categories.map((category) => {
      if (!category.id) category.id = category._id;
      if (!category.value) category.value = category.id;
      return category;
    });
  };

  const initCategories = async () => {
    try {
      if (isRunning) return;
      isRunning = true;

      const url = `${API_URL}/categories`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      if (response.status !== 200) {
        loadingCategories.value = false;
        isRunning = false;
        if (rawCategories.value.length) rawCategories.value = [];
        return;
      }

      response
        .json()
        .then((data) => {
          if (!data.length) {
            hasError.value = true;
            isRunning = false;
            loadingCategories.value = false;
            return;
          }
          if (hasError.value) hasError.value = false;
          rawCategories.value = addIdOnCategories(data);
          categories.value = addIdOnCategories(data);
        })
        .catch((err) => {
          hasError.value = true;
          console.error(`Error init categories (1): `, err);
        });
    } catch (err) {
      hasError.value = true;
      console.error(`Error init categories (2): `, err);
    } finally {
      isRunning = false;
      loadingCategories.value = false;
    }
  };

  const parseCategory = (category) => {
    try {
      const data = {
        label: category.label,
        query_label: formatNameToUrl(category.label),
      };
      if (category.id) data.id = category.id;
      return JSON.stringify(data);
    } catch (err) {
      console.error('parseCategory error: ', err);
      return category;
    }
  };

  let currentRequestName = null;
  let nextRequest = null;

  const getCategoryByName = async (name, options) => {
    try {
      if (isRequestOngoing.value) {
        if (currentRequestName === name) {
          // console.log("Request already in progress for the same category");
          return;
        } else {
          // console.log("Enqueuing next request for category: ", name);
          nextRequest = { name, options };
          return;
        }
      }

      isRequestOngoing.value = true;
      currentRequestName = name;
      options = options || {
        returnAsObject: false,
        orderValue: null,
        pageValue: null,
      };
      const { returnAsObject, orderValue, pageValue } = options;

      const queryParams = `?page=${pageValue || currentPage.value}&limit=${
        limit.value
      }&order=${orderValue || currentOrder.value}`;

      const url = `${API_URL}/categories/category/${name}${queryParams}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      if (response.status !== 200) {
        return;
      }

      const data = await response.json();
      const category = data.category;
      if (!category.id) category.id = category._id;
      if (!category.value) category.value = category.id;
      category.products = data.products?.length
        ? addIdOnProducts(data.products, rawCategories)
        : [];

      currentPage.value = data.page || 1;
      totalPages.value = data.totalPages || 1;
      currentOrder.value = data.order || 'price_asc';

      if (returnAsObject) {
        return {
          category,
          page: currentPage.value,
          totalPages: totalPages.value,
          order: currentOrder.value,
        };
      }

      return category;
    } catch (err) {
      console.error('Error get category by name: ', err);
      return err;
    } finally {
      isRequestOngoing.value = false;
      currentRequestName = null;

      if (nextRequest) {
        const { name, options } = nextRequest;
        nextRequest = null;
        return await getCategoryByName(name, options);
      }
    }
  };

  const setCurrentPage = (page) => {
    currentPage.value = page;
  };

  const setCurrentOrder = (order) => {
    currentOrder.value = order;
  };

  const addCategory = async (category) => {
    const error = {
      message: 'Erro ao adicionar a categoria',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      const url = `${API_URL}/categories`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseCategory(category),
        credentials: 'include',
      });

      if (!response.ok) {
        return await withApiMessage(response, error);
      }

      if (response.status !== 200) {
        isRequestOngoing.value = false;
        return;
      }

      await response.json();
      await initCategories();

      return {
        message: 'Categoria adicionada com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error add category: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const editCategory = async (category) => {
    const error = {
      message: 'Erro ao editar a categoria',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      if (!category.id) return error;
      const url = `${API_URL}/categories/${category.id}`;
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseCategory(category),
        credentials: 'include',
      });

      if (!response.ok) {
        return await withApiMessage(response, error);
      }

      if (response.status !== 200) {
        isRequestOngoing.value = false;
        return;
      }

      await response.json();
      await initCategories();

      return {
        message: 'Categoria editada com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error edit category: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const removeCategory = async (category) => {
    const error = {
      message: 'Erro ao remover a categoria',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      if (!category.id) return error;
      const url = `${API_URL}/categories/${category.id}`;
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseCategory(category),
        credentials: 'include',
      });

      if (!response.ok) {
        return await withApiMessage(response, error);
      }

      if (response.status !== 200) {
        isRequestOngoing.value = false;
        return;
      }

      await response.json();
      await initCategories();

      return {
        message: 'Categoria deletada com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error remove category: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  return {
    categories,
    hasError,
    rawCategories,
    initCategories,
    addCategory,
    editCategory,
    removeCategory,
    loadingCategories,
    isRequestOngoing,
    getCategoryByName,
    currentPage,
    totalPages,
    setCurrentPage,
    setCurrentOrder,
  };
});
