// Dados fictícios para quem testa a loja (estilo 4devs, gerados no navegador:
// o 4devs não tem API pública e bloqueia chamadas de outros sites).

const FIRST_NAMES = [
  'Ana',
  'Beatriz',
  'Bruna',
  'Camila',
  'Carolina',
  'Fernanda',
  'Gabriela',
  'Juliana',
  'Larissa',
  'Letícia',
  'Mariana',
  'Patrícia',
  'Rafaela',
  'Vitória',
  'André',
  'Bruno',
  'Carlos',
  'Daniel',
  'Eduardo',
  'Felipe',
  'Gustavo',
  'João',
  'Lucas',
  'Marcelo',
  'Mateus',
  'Pedro',
  'Rafael',
  'Thiago',
];

const LAST_NAMES = [
  'Almeida',
  'Alves',
  'Araújo',
  'Barbosa',
  'Cardoso',
  'Carvalho',
  'Costa',
  'Fernandes',
  'Ferreira',
  'Gomes',
  'Lima',
  'Martins',
  'Melo',
  'Oliveira',
  'Pereira',
  'Ribeiro',
  'Rocha',
  'Rodrigues',
  'Santos',
  'Silva',
  'Souza',
];

const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** CPF com dígitos verificadores válidos, no formato 000.000.000-00. */
export const generateCpf = () => {
  let digits;
  do {
    digits = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10));
  } while (digits.every((d) => d === digits[0]));
  for (const length of [9, 10]) {
    const sum = digits.reduce((acc, d, i) => acc + d * (length + 1 - i), 0);
    digits.push(((sum * 10) % 11) % 10);
  }
  const s = digits.join('');
  return `${s.slice(0, 3)}.${s.slice(3, 6)}.${s.slice(6, 9)}-${s.slice(9)}`;
};

/** Nome e dois sobrenomes diferentes. */
export const generateName = () => {
  const first = pick(LAST_NAMES);
  let second = pick(LAST_NAMES);
  while (second === first) second = pick(LAST_NAMES);
  return `${pick(FIRST_NAMES)} ${first} ${second}`;
};

const slug = (text) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');

/** E-mail a partir do nome, num domínio reservado para testes. */
export const generateEmail = (name = generateName()) => {
  const parts = name.trim().split(/\s+/).map(slug).filter(Boolean);
  const local = [parts[0], parts.at(-1)].filter(Boolean).join('.');
  const suffix = Math.floor(Math.random() * 90 + 10);
  return `${local || 'cliente'}${suffix}@example.com`;
};
