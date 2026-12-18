/** Carrossel só anda sozinho com mais de um item e sem "reduzir movimento". */
export const autoplayFor = (items) => {
  const isReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return items?.length > 1 && !isReduced ? 5000 : 0;
};
