import { ref } from 'vue';
import { defineStore, storeToRefs } from 'pinia';
import { API_URL } from '@/constants/variables';
import { withApiMessage } from '@/constants/apiError';
import {
  addIdOnProducts,
  formatNameToUrl,
  parseCurrencyString,
  setProductKeys,
} from '@/constants/utils';
import { useCategoryStore } from './category';
import { useInformationStore } from './information';

export const useProductStore = defineStore('productState', () => {
  const products = ref([]);
  const currentPage = ref(1);
  const totalPages = ref(1);
  const limit = ref(10);
  const currentOrder = ref('price_asc');
  const rawProducts = ref([]);
  const hasError = ref(false);
  const expandedProduct = ref({});
  const showProductExpanded = ref(false);
  const loadingProducts = ref(true);

  const categoryStore = useCategoryStore();
  const { categories } = storeToRefs(categoryStore);

  const informationStore = useInformationStore();
  const { information } = storeToRefs(informationStore);

  const isRequestOngoing = ref(false);

  let isRunning = false;

  const filterProductSections = async (data) => {
    const pageCategories = Array.from(
      information.value?.pageLayout?.content?.categories || {}
    );
    if (!pageCategories?.length) return;

    const sections = pageCategories.map((id) => {
      const items = data.filter((product) =>
        product.product_category.includes(id)
      );
      const category = categories.value.find((category) => category.id === id);
      return {
        title: category?.label,
        query_label: category?.query_label,
        items,
        id,
      };
    });

    const productsWithoutCategory = data.filter(
      (product) => product.product_category.length === 0
    );

    if (productsWithoutCategory.length > 0) {
      const newCategory = {
        id: 'sem-categoria',
        label: 'Diversos',
      };
      sections.push({
        title: newCategory.label,
        items: productsWithoutCategory,
        id: newCategory.id,
      });
    }

    return sections;
  };

  const getAllProducts = async () => {
    try {
      if (isRequestOngoing.value) return;
      isRequestOngoing.value = true;

      const url = `${API_URL}/products`;
      const response = await fetch(url, { credentials: 'include' });
      if (!response.ok) throw new Error('Network response was not ok');
      if (response.status !== 200) {
        loadingProducts.value = false;
        isRequestOngoing.value = false;
        if (rawProducts.value.length) {
          rawProducts.value = [];
          products.value = [];
        }
        return;
      }

      response
        .json()
        .then(async (data) => {
          if (!data.length) {
            hasError.value = true;
            isRunning = false;
            loadingProducts.value = false;
            return;
          }
          if (hasError.value) hasError.value = false;
          rawProducts.value = addIdOnProducts(data, categories);
          products.value = await filterProductSections(rawProducts.value);
        })
        .catch((err) => {
          hasError.value = true;
          console.error(`Error get all products (1): `, err);
        });
    } catch (err) {
      hasError.value = true;
      console.error(`Error get all products (2): `, err);
    } finally {
      loadingProducts.value = false;
      isRunning = false;
      isRequestOngoing.value = false;
    }
  };

  const initProducts = async () => {
    try {
      if (isRunning) return;
      isRunning = true;
      loadingProducts.value = true;

      const queryParams = `?page=${currentPage.value}&limit=${limit.value}&order=${currentOrder.value}`;

      const url = `${API_URL}/products/paginate${queryParams}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      if (response.status !== 200) {
        loadingProducts.value = false;
        isRequestOngoing.value = false;
        if (rawProducts.value.length) {
          rawProducts.value = [];
          products.value = [];
        }
        return;
      }

      response
        .json()
        .then(async (value) => {
          const { data, page, order } = value;

          if (!data.length) {
            hasError.value = true;
            isRunning = false;
            loadingProducts.value = false;
            return;
          }
          if (hasError.value) hasError.value = false;
          rawProducts.value = addIdOnProducts(data, categories);
          products.value = await filterProductSections(rawProducts.value);
          currentPage.value = page;
          totalPages.value = value.totalPages || 1;
          currentOrder.value = order || 'price_asc';
        })
        .catch((err) => {
          hasError.value = true;
          console.error(`Error init products (1): `, err);
        });
    } catch (err) {
      hasError.value = true;
      console.error(`Error init products (2): `, err);
    } finally {
      loadingProducts.value = false;
      isRunning = false;
    }
  };

  const stopLoadingProducts = () => {
    loadingProducts.value = false;
  };

  const setCurrentPage = (page) => {
    currentPage.value = page;
    updateProducts();
  };

  const setCurrentOrder = (order) => {
    currentOrder.value = order;
    updateProducts();
  };

  const updateProducts = async () => {
    try {
      if (isRunning) return;
      isRunning = true;
      loadingProducts.value = true;

      const queryParams = `?page=${currentPage.value}&limit=${limit.value}&order=${currentOrder.value}`;
      const url = `${API_URL}/products/paginate${queryParams}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      if (response.status !== 200) {
        loadingProducts.value = false;
        isRequestOngoing.value = false;
        if (rawProducts.value.length) {
          rawProducts.value = [];
          products.value = [];
        }
        return;
      }

      response
        .json()
        .then(async (value) => {
          const { data, page, order } = value;

          if (!data.length) {
            hasError.value = true;
            isRunning = false;
            loadingProducts.value = false;
            return;
          }
          if (hasError.value) hasError.value = false;
          rawProducts.value = addIdOnProducts(data, categories);
          products.value = await filterProductSections(rawProducts.value);
          currentPage.value = page;
          totalPages.value = value.totalPages || 1;
          currentOrder.value = order || 'price_asc';
        })
        .catch((err) => {
          hasError.value = true;
          console.error(`Error update products (1): `, err);
        });
    } catch (err) {
      console.error(`Error update products (2): `, err);
    } finally {
      loadingProducts.value = false;
      isRunning = false;
    }
  };

  const searchProduct = async (query) => {
    try {
      if (isRequestOngoing.value) return;
      isRequestOngoing.value = true;

      const queryParams = `?search=${encodeURIComponent(query)}`;

      const url = `${API_URL}/products/query/search${queryParams}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      if (response.status !== 200) {
        return;
      }

      const data = await response.json();
      return addIdOnProducts(data.data, categories);
    } catch (err) {
      console.error('Error search product: ', err);
      return err;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const toggleShowProductExpanded = (forceValue, product) => {
    showProductExpanded.value =
      forceValue !== undefined ? forceValue : !showProductExpanded.value;
    expandedProduct.value = showProductExpanded.value && product ? product : {};
  };

  const parseProduct = (product) => {
    try {
      const data = {
        description: product.description,
        product_name: product.product_name,
        product_query_name: formatNameToUrl(product.product_name),
        product_category: product.product_category,
        stock: product.stock,
        price: parseCurrencyString(product.price),
        discount_percentage: parseInt(product.discount_percentage),
        is_active: product.is_active,
        images: product.images,
        cst: product.cst,
        ncmsh: product.ncmsh,
        measure_unit: product.measure_unit,
        dimensions: product.dimensions,
      };
      if (product.id) data.id = product.id;
      return JSON.stringify(data);
    } catch (err) {
      console.error('parseProduct error: ', err);
      return product;
    }
  };

  const addProduct = async (product) => {
    const error = {
      message: 'Erro ao adicionar o produto',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      const url = `${API_URL}/products`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseProduct(product),
        credentials: 'include',
      });

      if (!response.ok) {
        return await withApiMessage(response, error);
      }

      await response.json();
      await initProducts();

      return {
        message: 'Produto adicionado com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error add product: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const editProduct = async (product) => {
    const error = {
      message: 'Erro ao editar o produto',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      if (!product.id) return error;
      const url = `${API_URL}/products/${product.id}`;
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseProduct(product),
        credentials: 'include',
      });

      if (!response.ok) {
        return await withApiMessage(response, error);
      }

      await response.json();
      await initProducts();

      return {
        message: 'Produto editado com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error edit product: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const removeProduct = async (product) => {
    const error = {
      message: 'Erro ao remover o produto',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      if (!product.id) return error;
      const url = `${API_URL}/products/${product.id}`;
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseProduct(product),
        credentials: 'include',
      });

      if (!response.ok) {
        return await withApiMessage(response, error);
      }

      await response.json();
      await initProducts();

      return {
        message: 'Produto deletado com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error remove product: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const getProductById = async (id) => {
    try {
      if (isRequestOngoing.value) return;
      isRequestOngoing.value = true;

      const url = `${API_URL}/products/${id}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      if (response.status !== 200) {
        return;
      }

      const product = await response.json();
      product.id = product._id;
      return setProductKeys(product, categories);
    } catch (err) {
      console.error('Error get product by id: ', err);
      return {
        message: 'Erro ao buscar o produto',
        status: false,
      };
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const getProductByName = async (name) => {
    try {
      if (isRequestOngoing.value) return;
      isRequestOngoing.value = true;

      const url = `${API_URL}/products/product/${name}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      if (response.status !== 200) {
        return;
      }

      const product = await response.json();
      product.id = product._id;
      return setProductKeys(product, categories);
    } catch (err) {
      console.error('Error get product by name: ', err);
      return err;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const rateProduct = async ({ product, rating, orderNumber, cpf }) => {
    const error = {
      message: 'Erro ao avaliar o produto',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      if (!product.id) return error;
      const url = `${API_URL}/products/rate/${product.id}`;
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rating, orderNumber, cpf }),
      });

      const data = await response.json();
      if (!response.ok) return { message: data.message, status: false };
      await initProducts();

      return {
        message: 'Produto avaliado com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error rate product: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  return {
    products,
    hasError,
    rawProducts,
    initProducts,
    showProductExpanded,
    toggleShowProductExpanded,
    expandedProduct,
    addProduct,
    editProduct,
    removeProduct,
    loadingProducts,
    isRequestOngoing,
    getProductByName,
    getProductById,
    rateProduct,
    currentPage,
    totalPages,
    setCurrentPage,
    searchProduct,
    setCurrentOrder,
    stopLoadingProducts,
    getAllProducts,
  };
});
