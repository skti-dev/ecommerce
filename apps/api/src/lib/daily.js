// Contador por dia (em memória, uma instância só): limita ações que geram custo
// na demonstração, como envios ao R2 e e-mails, mesmo que depois sejam desfeitas.
export const dailyLimit = (max, timeZone = 'America/Sao_Paulo') => {
  const today = () => new Date().toLocaleDateString('en-CA', { timeZone });
  let day = today();
  let used = 0;
  return {
    take() {
      if (day !== today()) [day, used] = [today(), 0];
      if (used >= max) return false;
      used += 1;
      return true;
    },
    get left() {
      return day === today() ? Math.max(max - used, 0) : max;
    },
  };
};
