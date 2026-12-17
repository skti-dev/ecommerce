// Frete fictício: tabela por região (1º dígito do CEP) e peso, sem serviço externo.
const REGIONS = [
  { digits: '01', price: 1490, days: 3 }, // SP
  { digits: '23', price: 1990, days: 5 }, // RJ, ES, MG
  { digits: '89', price: 2290, days: 6 }, // Sul
  { digits: '7', price: 2690, days: 8 }, // Centro-Oeste, TO, RO, AC
  { digits: '456', price: 3290, days: 10 }, // Nordeste e Norte
];
const PER_EXTRA_KG = 350;

export const PICKUP = {
  id: 'userGoGetIt',
  name: 'Retirada no local',
  price: '0.00',
  delivery_range: 'Retirada imediata',
};

export const quote = (cep, items) => {
  const region = REGIONS.find(({ digits }) => digits.includes(cep[0]));
  const grams = items.reduce(
    (sum, i) => sum + (i.dimensions?.weight || 0) * i.quantity,
    0
  );
  const base =
    region.price + Math.max(0, Math.ceil(grams / 1000) - 1) * PER_EXTRA_KG;
  const option = (id, name, cents, days) => ({
    id,
    name,
    company: { name: 'Entrega da loja' },
    price: (cents / 100).toFixed(2),
    delivery_range: `Até ${days} dias úteis`,
  });
  return [
    option('economico', 'Econômico', base, region.days),
    option('expresso', 'Expresso', Math.round(base * 1.6), Math.ceil(region.days / 2)),
  ];
};
