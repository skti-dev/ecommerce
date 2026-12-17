export const API_URL = import.meta.env.VITE_API_URL || '/api';
export const UPLOADS_URL = import.meta.env.VITE_UPLOADS_URL || '/uploads';

export const cstOptions = [
  {
    label: 'Nacional, exceto as indicadas nos códigos 3, 4, 5 e 8',
    value: '01',
  },
  {
    label: 'Estrangeira - Importação direta, exceto a indicada no código 6',
    value: '02',
  },
  {
    label:
      'Estrangeira - Adquirida no mercado interno, exceto a indicada no código 7',
    value: '03',
  },
  {
    label:
      'Nacional, mercadoria ou bem com Conteúdo de Importação superior a 40% (quarenta por cento) e igual ou inferior a 70% (setenta por cento)',
    value: '04',
  },
  {
    label:
      'Nacional, cuja produção tenha sido feita em conformidade com os processos produtivos básicos de que tratam o Decreto-Lei nº 288/1967 , e as Leis nºs 8.248/1991, 8.387/1991, 10.176/2001 e 11.484/2007',
    value: '05',
  },
  {
    label:
      'Nacional, mercadoria ou bem com Conteúdo de Importação inferior ou igual a 40%',
    value: '06',
  },
  {
    label:
      ' Estrangeira - Importação direta, sem similar nacional, constante em lista de Resolução Camex e gás natural',
    value: '07',
  },
  {
    label:
      'Estrangeira - Adquirida no mercado interno, sem similar nacional, constante em lista de Resolução Camex e gás natural',
    value: '08',
  },
  {
    label:
      'Nacional - Mercadoria ou bem com Conteúdo de Importação superior a 70% (setenta por cento)',
    value: '09',
  },
];

export const paymentStatus = [
  {
    label: 'Aguardando pagamento',
    value: 'pending',
  },
  {
    label: 'Pagamento aprovado',
    value: 'approved',
  },
  {
    label: 'Pagamento recusado',
    value: 'refused',
  },
  {
    label: 'Pagamento em análise',
    value: 'analyzing',
  },
  {
    label: 'Pagamento estornado',
    value: 'refunded',
  },
  {
    label: 'Cancelado',
    value: 'canceled',
  },
];

export const deliveryStatus = [
  {
    label: 'Aguardando retirada/Pendente de envio',
    value: 'pending',
  },
  {
    label: 'Em trânsito',
    value: 'transit',
  },
  {
    label: 'Entregue',
    value: 'delivered',
  },
  {
    label: 'Cancelado',
    value: 'canceled',
  },
];

export const orderStatus = [
  {
    label: 'Aguardando aprovação',
    value: 'pending',
  },
  {
    label: 'Em produção',
    value: 'processing',
  },
  {
    label: 'Pronto',
    value: 'ready',
  },
  {
    label: 'Entregue',
    value: 'delivered',
  },
  {
    label: 'Cancelado',
    value: 'canceled',
  },
  {
    label: 'Finalizado',
    value: 'finished',
  },
];

function replaceUntilFirstUppercase(text, startReplacement) {
  return text.replace(/^([^A-Z]*)([A-Z])/, `${startReplacement}$2`);
}

function formatStringEnd(text, endReplacement) {
  const formattedText = text
    .replace(/[.:]$/, '')
    .replace(/<\/?[^>]+(>|$)/g, '');

  return `${formattedText}${endReplacement}`;
}

function replaceBothEnds(text, startReplacement, endReplacement) {
  const afterStartReplaced = replaceUntilFirstUppercase(text, startReplacement);
  return formatStringEnd(afterStartReplaced, endReplacement);
}

// A tabela tem 3 MB: só é baixada quando o admin abre o cadastro de produto.
export const loadNcmshOptions = async () => {
  const { default: ncm } = await import('./ncm.json');
  return ncm.map((item) => ({
    label: `${item.Codigo} ${replaceBothEnds(item.Descricao, '- ', '.')}`,
    value: item.Codigo,
  }));
};

export const measures = [
  {
    value: 'maco',
    label: 'Maço',
  },
  {
    value: 'pe',
    label: 'Pé',
  },
  {
    value: 'aplicador',
    label: 'Aplicador',
  },
  {
    value: 'adesivo',
    label: 'Adesivo',
  },
  {
    value: 'aerossol',
    label: 'Aerossol',
  },
  {
    value: 'ampola',
    label: 'Ampola',
  },
  {
    value: 'bandeja',
    label: 'Bandeja',
  },
  {
    value: 'bastao',
    label: 'Bastão',
  },
  {
    value: 'bisnaga',
    label: 'Bisnaga',
  },
  {
    value: 'blister',
    label: 'Blister',
  },
  {
    value: 'bloco',
    label: 'Bloco',
  },
  {
    value: 'bobina',
    label: 'Bobina',
  },
  {
    value: 'bolsa',
    label: 'Bolsa',
  },
  {
    value: 'bombona',
    label: 'Bombona',
  },
  {
    value: 'botella',
    label: 'Botella',
  },
  {
    value: 'carpule',
    label: 'Carpule',
  },
  {
    value: 'caixa',
    label: 'Caixa',
  },
  {
    value: 'caneta',
    label: 'Caneta',
  },
  {
    value: 'capsula',
    label: 'Cápsula',
  },
  {
    value: 'capsulaComprimido',
    label: 'Cápsula + Comprimido',
  },
  {
    value: 'cartela',
    label: 'Cartela',
  },
  {
    value: 'cartucho',
    label: 'Cartucho',
  },
  {
    value: 'centilit',
    label: 'Centilit',
  },
  {
    value: 'cento',
    label: 'Cento',
  },
  {
    value: 'centimetro',
    label: 'Centímetro',
  },
  {
    value: 'chapa',
    label: 'Chapa',
  },
  {
    value: 'cilindro',
    label: 'Cilindro',
  },
  {
    value: 'comprimido',
    label: 'Comprimido',
  },
  {
    value: 'conjunto',
    label: 'Conjunto',
  },
  {
    value: 'copo',
    label: 'Copo',
  },
  {
    value: 'creme',
    label: 'Creme',
  },
  {
    value: 'cremeVaginal',
    label: 'Creme vaginal',
  },
  {
    value: 'determinacao',
    label: 'Determinação',
  },
  {
    value: 'diaria',
    label: 'Diária',
  },
  {
    value: 'disco',
    label: 'Disco',
  },
  {
    value: 'dispIntrauterino',
    label: 'Disp. Intrauterino',
  },
  {
    value: 'dose',
    label: 'Dose',
  },
  {
    value: 'dragea',
    label: 'Dragea',
  },
  {
    value: 'duzia',
    label: 'Dúzia',
  },
  {
    value: 'embalagem',
    label: 'Embalagem',
  },
  {
    value: 'emplasto',
    label: 'Emplasto',
  },
  {
    value: 'enema',
    label: 'Enema',
  },
  {
    value: 'envase',
    label: 'Envase',
  },
  {
    value: 'envelope',
    label: 'Envelope',
  },
  {
    value: 'espiga',
    label: 'Espiga',
  },
  {
    value: 'estojo',
    label: 'Estojo',
  },
  {
    value: 'fardo',
    label: 'Fardo',
  },
  {
    value: 'ficha',
    label: 'Ficha',
  },
  {
    value: 'fita',
    label: 'Fita',
  },
  {
    value: 'flaconete',
    label: 'Flaconete',
  },
  {
    value: 'folha',
    label: 'Folha',
  },
  {
    value: 'frasco',
    label: 'Frasco',
  },
  {
    value: 'frascoAmpola',
    label: 'Frasco/Ampola',
  },
  {
    value: 'frascoGotas',
    label: 'Frasco/Gotas',
  },
  {
    value: 'galao',
    label: 'Galão',
  },
  {
    value: 'garrafa',
    label: 'Garrafa',
  },
  {
    value: 'garrafao',
    label: 'Garrafão',
  },
  {
    value: 'grama',
    label: 'Grama',
  },
  {
    value: 'jogoS)',
    label: 'Jogo(s)',
  },
  {
    value: 'kiloCaloria',
    label: 'Kilo caloria',
  },
  {
    value: 'kit',
    label: 'Kit',
  },
  {
    value: 'lApiCera',
    label: 'L API Cera',
  },
  {
    value: 'lata',
    label: 'Lata',
  },
  {
    value: 'latex',
    label: 'Latex',
  },
  {
    value: 'litro',
    label: 'Litro',
  },
  {
    value: 'meses',
    label: 'Meses',
  },
  {
    value: 'metro',
    label: 'Metro',
  },
  {
    value: 'metroCubico',
    label: 'Metro Cúbico',
  },
  {
    value: 'metroQuadrado',
    label: 'Metro Quadrado',
  },
  {
    value: 'metros',
    label: 'Metros',
  },
  {
    value: 'micrograma',
    label: 'Micrograma',
  },
  {
    value: 'microlitro',
    label: 'Microlitro',
  },
  {
    value: 'milheiro',
    label: 'Milheiro',
  },
  {
    value: 'milicurie',
    label: 'Milicurie',
  },
  {
    value: 'miligrama',
    label: 'Miligrama',
  },
  {
    value: 'mililitro',
    label: 'Mililitro',
  },
  {
    value: 'naoMapeada',
    label: 'Não Mapeada',
  },
  {
    value: 'ovulo',
    label: 'Ovulo',
  },
  {
    value: 'pacote',
    label: 'Pacote',
  },
  {
    value: 'parche',
    label: 'Parche',
  },
  {
    value: 'pares',
    label: 'Pares',
  },
  {
    value: 'pastilha',
    label: 'Pastilha',
  },
  {
    value: 'peca',
    label: 'Peça',
  },
  {
    value: 'placa',
    label: 'Placa',
  },
  {
    value: 'pomada',
    label: 'Pomada',
  },
  {
    value: 'pomo',
    label: 'Pomo',
  },
  {
    value: 'pote',
    label: 'Pote',
  },
  {
    value: 'produto',
    label: 'Produto',
  },
  {
    value: 'quilo',
    label: 'Quilo',
  },
  {
    value: 'refeicoes',
    label: 'Refeições',
  },
  {
    value: 'refil',
    label: 'Refil',
  },
  {
    value: 'resma',
    label: 'Resma',
  },
  {
    value: 'rolo',
    label: 'Rolo',
  },
  {
    value: 'sabonete',
    label: 'Sabonete',
  },
  {
    value: 'sache',
    label: 'Sache',
  },
  {
    value: 'saco',
    label: 'Saco',
  },
  {
    value: 'seringa',
    label: 'Seringa',
  },
  {
    value: 'servicos',
    label: 'Servicos',
  },
  {
    value: 'sobre',
    label: 'Sobre',
  },
  {
    value: 'solucaoOral',
    label: 'Solução oral',
  },
  {
    value: 'spray',
    label: 'Spray',
  },
  {
    value: 'supositorio',
    label: 'Supositorio',
  },
  {
    value: 'suspensaoOral',
    label: 'Suspensão oral',
  },
  {
    value: 'tablete',
    label: 'Tablete',
  },
  {
    value: 'talao',
    label: 'Talão',
  },
  {
    value: 'tambor',
    label: 'Tambor',
  },
  {
    value: 'taxas',
    label: 'Taxas',
  },
  {
    value: 'tetrapack',
    label: 'Tetrapack',
  },
  {
    value: 'tonelada',
    label: 'Tonelada',
  },
  {
    value: 'tubete',
    label: 'Tubete',
  },
  {
    value: 'tubo',
    label: 'Tubo',
  },
  {
    value: 'unidade',
    label: 'Unidade',
  },
  {
    value: 'unidadeInternacional',
    label: 'Unidade Internacional',
  },
  {
    value: 'unidadeDeTurbidez',
    label: 'Unidade de Turbidez',
  },
  {
    value: 'vidro',
    label: 'Vidro',
  },
  {
    value: 'xarope',
    label: 'Xarope',
  },
  {
    value: 'cx',
    label: 'cx',
  },
  {
    value: 'capsula',
    label: 'cápsula',
  },
  {
    value: 'dragea',
    label: 'drágea',
  },
  {
    value: 'fr',
    label: 'fr',
  },
  {
    value: 'frascoAmpola',
    label: 'frasco ampola',
  },
  {
    value: 'kilo',
    label: 'kilo',
  },
  {
    value: 'nA',
    label: 'n/a',
  },
  {
    value: 'par',
    label: 'par',
  },
  {
    value: 'rl',
    label: 'rl',
  },
];
