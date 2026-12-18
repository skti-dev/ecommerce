// Validadores dos formulários do painel. Mesmo contrato de validators.js:
// recebem o valor do campo e devolvem a mensagem de erro, ou '' se estiver certo.
import { parseCurrencyString } from './utils';

const asText = (value) => String(value ?? '').trim();
const tooLong = (text, max) =>
  text.length > max
    ? `Use até ${max} caracteres (agora são ${text.length})`
    : '';

export const requiredText =
  (missing, max = 200) =>
  (value) => {
    const text = asText(value);
    return text ? tooLong(text, max) : missing;
  };

export const optionalText =
  (max = 500) =>
  (value) =>
    tooLong(asText(value), max);

// O endereço do produto e da categoria na loja sai do nome.
export const requiredName = (missing, forbidden) => (value) => {
  const found = [...new Set(asText(value).match(forbidden) || [])];
  if (found.length) return `Retire do nome: ${found.join(' ')}`;
  return requiredText(missing)(value);
};

export const requiredOption = (missing) => (value) => (value ? '' : missing);

export const numberBetween =
  ({ missing, min = 0, max = Infinity, integer = false }) =>
  (value) => {
    const text = asText(value);
    if (!text) return missing;
    const number = Number(text.replace(',', '.'));
    if (Number.isNaN(number)) return 'Digite apenas números';
    if (integer && !Number.isInteger(number))
      return 'Use um número inteiro, sem casas decimais';
    if (number < min || number > max)
      return max === Infinity
        ? `O valor mínimo é ${min}`
        : `Use um valor de ${min} a ${max}`;
    return '';
  };

export const price = (value) => {
  if (!asText(value)) return 'Informe o preço. Ex.: 49,90';
  const number = parseCurrencyString(asText(value));
  if (Number.isNaN(number) || number < 0) return 'Preço inválido. Ex.: 49,90';
  if (number > 1_000_000) return 'O preço máximo é R$ 1.000.000,00';
  return '';
};

// Mesmos formatos que a API aceita; outros ela troca por branco sem avisar.
export const optionalColor = (value) => {
  const color = asText(value);
  if (!color) return '';
  return /^(#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})|rgba?\([\d\s.,%]+\))$/i.test(
    color
  )
    ? ''
    : 'Cor inválida. Use o formato #18A058 ou rgb(24, 160, 88)';
};

export const optionalCep = (value) => {
  const { length } = asText(value).replace(/\D/g, '');
  return length && length !== 8 ? 'CEP incompleto: são 8 números' : '';
};

export const optionalUrl = (value) => {
  const url = asText(value);
  if (!url) return '';
  if (!/^https?:\/\//i.test(url)) return 'O link precisa começar com https://';
  if (!URL.canParse(url) || !new URL(url).hostname.includes('.'))
    return 'Link inválido. Ex.: https://exemplo.com/sualoja';
  return tooLong(url, 300);
};

export const optionalCnpj = (value) => {
  const { length } = asText(value).replace(/[^\da-z]/gi, '');
  return length && length !== 14
    ? `CNPJ incompleto: são 14 caracteres (agora são ${length})`
    : '';
};
