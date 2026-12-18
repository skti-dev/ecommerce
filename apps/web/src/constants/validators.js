// Cada validador recebe o valor do campo e devolve a mensagem de erro, ou '' se estiver certo.
const digits = (value) => String(value || '').replace(/\D/g, '');

export const fullName = (value) => {
  const name = String(value || '').trim();
  if (!name) return 'Informe seu nome completo';
  if (/\d/.test(name)) return 'O nome não pode ter números';
  if (name.split(/\s+/).length < 2) return 'Informe também o sobrenome';
  return '';
};

export const email = (value) => {
  const address = String(value || '').trim();
  if (!address) return 'Informe seu e-mail';
  if (!address.includes('@')) return 'Falta o @ no e-mail';
  if (!/^[^\s@<>()[\]\\,;:"]+@([a-z\d-]+\.)+[a-z]{2,}$/i.test(address))
    return 'E-mail inválido. Ex.: nome@exemplo.com';
  return '';
};

export const cpf = (value) => {
  const number = digits(value);
  if (!number) return 'Informe seu CPF';
  if (number.length < 11) return 'CPF incompleto: são 11 números';
  const digit = (length) => {
    let sum = 0;
    for (let i = 0; i < length; i++) sum += number[i] * (length + 1 - i);
    return ((sum * 10) % 11) % 10;
  };
  const isValid =
    !/^(\d)\1{10}$/.test(number) &&
    digit(9) === +number[9] &&
    digit(10) === +number[10];
  return isValid ? '' : 'CPF inválido. Confira os números';
};

// A máscara do campo sempre começa com +55. Opcional: vazio passa.
export const phone = (value) => {
  const number = digits(value).replace(/^55/, '');
  if (!number) return '';
  if (number.length < 10) return 'Número incompleto: digite o DDD e o número';
  if (!/^[1-9]{2}(9\d{8}|[2-8]\d{7})$/.test(number))
    return 'Número inválido. Confira o DDD e o número';
  return '';
};

export const cep = (value) => {
  const number = digits(value);
  if (!number) return 'Informe o CEP de entrega';
  if (number.length < 8) return 'CEP incompleto: são 8 números';
  if (/^(\d)\1{7}$/.test(number)) return 'CEP inválido. Confira os números';
  return '';
};

/** Campo obrigatório sem formato próprio: devolve o validador com a mensagem dada. */
export const filled = (message) => (value) =>
  String(value || '').trim() ? '' : message;
