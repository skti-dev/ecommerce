// Contas sempre em centavos inteiros: evita erro de ponto flutuante.
export const toCents = (value) => Math.round(value * 100);

export const brl = (cents) =>
  (cents / 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const unitCents = ({ price, discount_percentage = 0 }) =>
  Math.round((toCents(price) * (100 - discount_percentage)) / 100);

// O cupom vale só para os produtos; o frete nunca recebe desconto.
export const totals = (items, couponPercentage, freightCents) => {
  const gross = items.reduce((sum, i) => sum + toCents(i.price) * i.quantity, 0);
  const net = items.reduce((sum, i) => sum + unitCents(i) * i.quantity, 0);
  const coupon = Math.round((net * couponPercentage) / 100);
  return {
    products: net - coupon,
    discount: gross - net + coupon,
    total: net - coupon + freightCents,
  };
};
