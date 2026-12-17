export const parseCurrencyString = (currencyString) => {
  let numberString = currencyString.replace('R$', '').trim();
  numberString = numberString.replace(/\./g, '');
  if (numberString.includes(',')) {
    numberString = numberString.replace(/,/g, '');
    const cents = numberString.slice(-2);
    const numberWithoutCents = numberString.slice(0, -2);
    numberString = `${numberWithoutCents}.${cents}`;
  }
  const floatValue = parseFloat(numberString);
  return floatValue;
};

export const addCurrencyMask = (value) => {
  if (!value || !parseFloat(value)) return '';

  const currencyString = parseFloat(value).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  return currencyString.replace('R$', '').trim();
};

export const formatDeliveryRange = (range) => {
  const dayStr = range.max === 1 ? 'dia' : 'dias';

  if (range.min === range.max) return `${range.max} ${dayStr} útil`;

  return `Entre ${range.min} e ${range.max} ${dayStr} úteis`;
};

export const formatNameToUrl = (name) => {
  if (!name) return '';

  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s/g, '-')
    .toLowerCase();
};

export const validateCep = (cep) => {
  const cleanedCep = cep.replace(/\D/g, '');
  if (cleanedCep.length !== 8) return false;
  return !isNaN(cleanedCep);
};

export const setProductKeys = (product, categories) => {
  if (!product.id) product.id = product._id;
  product.product_category = product.product_category.filter((categoryId) =>
    categories.value.some((category) => category.id === categoryId)
  );
  if (product.product_category?.length) {
    if (!product.category_display) {
      product.category_display = product.product_category
        .map(
          (categoryId) =>
            categories.value.find((category) => category.id === categoryId)
              ?.label
        )
        .filter(Boolean)
        .join(', ');
    }
  } else if (!product.category_display)
    product.category_display = 'Sem categoria';
  if (!product.is_active_display)
    product.is_active_display = product.is_active ? 'Sim' : 'Não';
  if (!product.stock_display)
    product.stock_display = `${product.stock} (${product.measure_unit})`;
  if (!product.price_display)
    product.price_display = `R$ ${addCurrencyMask(product.price)}`;
  if (!product.rating_display) {
    product.rating_display = product.rating > -1 ? product.rating : '--';
  }
  if (!product.qtd_rating_display) {
    const isPlural = product.qtdRatings > 1;

    product.qtd_rating_display =
      product.qtdRatings > 0
        ? `${product.qtdRatings} avaliaç${isPlural ? 'ões' : 'ão'}`
        : 'Sem avaliação';
  }

  if (!product.product_query_name) {
    product.product_query_name = formatNameToUrl(product.product_name);
  }

  return product;
};

export const addIdOnProducts = (products, categories) => {
  if (!products?.length) return [];
  return products.map((product) => setProductKeys(product, categories));
};

export const handleEscapeKey = (event, callback) => {
  const unallowedElements = ['input', 'textarea', 'select', 'button', 'a'];
  if (unallowedElements.includes(event.target.tagName.toLowerCase())) return;

  const unallowedClasses = ['n-base-selection-tags', 'n-input__textarea-el'];
  if (
    unallowedClasses.some((className) =>
      event.target.classList.contains(className)
    )
  )
    return;

  if (event.key === 'Escape') callback();
};
