# E-commerce

Loja virtual completa em um monorepo, com demonstração no ar: vitrine em Vue 3 com busca, categorias, carrinho, frete e cupom, checkout com Pix, e um painel administrativo para cuidar de produtos, pedidos e da aparência da loja. API em Node.js, Express e MongoDB.

[![Demo](https://img.shields.io/badge/demo-no_ar-2ea44f)](https://ecommerce.skti.dev/#/)
![Vue 3](https://img.shields.io/badge/Vue-3.4-42b883?logo=vuedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)
![Express 5](https://img.shields.io/badge/Express-5-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47a248?logo=mongodb&logoColor=white)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)](LICENSE)

![Página inicial da loja Folha & Fio, com banner, categorias e a faixa de vantagens](docs/images/loja.png)

**[Abrir a loja](https://ecommerce.skti.dev/#/)** · [Abrir o painel](https://ecommerce.skti.dev/#/login) · [API](https://ecommerce-api.skti.dev/api/health) · [Ver outros projetos no hub](https://skti-dev.github.io/portfolio-vue-3/)

## Sobre

Segunda versão do [ecommerce-frontend](https://github.com/skti-dev/ecommerce-frontend) e do [ecommerce-backend](https://github.com/skti-dev/ecommerce-backend), agora juntos em um só repositório e sem depender de contas externas para rodar: na primeira execução a API sobe um MongoDB local e cria uma loja de exemplo, a **Folha & Fio**.

A versão no ar é uma **loja de demonstração**: nada é cobrado de verdade, o Pix é aprovado por um botão "Simular pagamento", qualquer visitante pode entrar no painel e os dados voltam ao original todo dia.

| Facilidade de uso | Status |
|---|---|
| Abre e usa (ou roda com `npm install` e `npm run dev`) | Funcional |

## Funcionalidades

**Loja**

- Vitrine com banners em carrossel, faixa de vantagens, produtos por categoria ou todos juntos, ordenação e paginação.
- Busca de produtos que ignora acentos ("cafe" encontra "Café").
- Página de produto com galeria em tela cheia e avaliações de quem comprou.
- Lista de desejos e carrinho, com o último carrinho guardado no navegador.
- Frete pelo CEP (tabela própria por região e peso) ou retirada na loja, e cupom de desconto.
- Checkout em etapas com validação; WhatsApp opcional. Na demonstração, botões geram nome, e-mail e CPF válidos e os cupons disponíveis aparecem para um clique.
- Pagamento via Pix com QR code e "copia e cola" no formato oficial, página do pedido e avaliação depois da entrega.
- Tema claro e escuro.

**Painel admin** (`/#/login`)

- Produtos, categorias, cupons, banners, novidades e imagens.
- Pedidos com mudança rápida de status: aprovar pagamento, marcar como pronto, enviado, entregue, finalizar ou cancelar (com estorno e devolução do estoque).
- Configurações da marca, do site, das redes sociais e da entrega.
- Imagens originais da loja protegidas contra exclusão.

**API**

- Preço, desconto, frete, estoque e total sempre calculados no servidor; o navegador só envia o que foi escolhido.
- Login do admin com JWT em cookie `httpOnly`, validação com zod, Helmet e limite de requisições por IP.
- E-mails de pedido: [Ethereal](https://ethereal.email) em desenvolvimento e [Resend](https://resend.com) em produção.
- Imagens em disco ou no Cloudflare R2.
- Modo demonstração: aviso na loja, login de visitante, limites diários de envio de imagens e de e-mails (os dados do botão "Gerar" usam `example.com` e nunca recebem e-mail) e reset diário do banco.

## Imagens

| | |
|---|---|
| ![Página do produto com foto, preço com desconto e botões de compra](docs/images/produto.png) | ![Carrinho lateral com o produto, quantidade e total](docs/images/carrinho.png) |
| Página do produto | Carrinho |
| ![Checkout em etapas, com o frete calculado pelo CEP](docs/images/checkout.png) | ![Pedido confirmado com QR code e código Pix copia e cola](docs/images/pix.png) |
| Checkout: frete pelo CEP | Pagamento via Pix (simulado na demonstração) |
| ![Painel admin com a lista de pedidos e o detalhe de um pedido aberto](docs/images/painel-pedido.png) | ![Painel admin com a tabela de produtos, estoque e ações](docs/images/painel-produtos.png) |
| Painel: pedidos | Painel: produtos |
| ![Vitrine de produtos no tema escuro](docs/images/tema-escuro.png) | <img src="docs/images/celular.png" alt="Página inicial da loja no celular" width="300"> |
| Tema escuro | No celular |

## Como usar

### Online

- Loja: https://ecommerce.skti.dev/#/
- Painel: https://ecommerce.skti.dev/#/login → **Entrar como visitante**
- API: https://ecommerce-api.skti.dev (status em [`/api/health`](https://ecommerce-api.skti.dev/api/health))

No checkout, os botões "Gerar" preenchem nome, e-mail e CPF de teste, o cupom `TESTE10` aparece para um clique e o Pix é aprovado pelo botão "Simular pagamento". Tudo volta ao original todo dia às 03:00 (horário de Brasília).

### Rodar localmente

Requisitos: [Node.js](https://nodejs.org/) 22.9+ e npm. Não precisa de conta em nenhum serviço.

```bash
git clone https://github.com/skti-dev/ecommerce.git
cd ecommerce
npm install
npm run dev
```

Abra http://localhost:5173 (loja) e http://localhost:5173/#/login (painel).

Na primeira execução a API baixa um MongoDB local, cria produtos de exemplo, o cupom `TESTE10` e o usuário `admin@example.com`. A senha aparece no terminal; para escolher uma, copie `apps/api/.env.example` para `apps/api/.env` e preencha `ADMIN_PASSWORD` antes. Os dados ficam em `apps/api/.data`: apague a pasta para recomeçar.

| Comando | O que faz |
|---|---|
| `npm run dev` | Sobe a API (porta 8005) e a loja (porta 5173) juntas |
| `npm test` | Testes da API |
| `npm run build` | Build de produção da loja em `apps/web/dist` |
| `npm run seed` | Cria os dados de exemplo se o banco estiver vazio |
| `npm run demo:reset -w api` | Apaga tudo e recria a loja de exemplo |

## Configuração

Tudo é opcional em desenvolvimento. As variáveis da API estão comentadas em [`apps/api/.env.example`](apps/api/.env.example):

| Variável | Obrigatória | Para que serve |
|---|---|---|
| `NODE_ENV` | Em produção | `production` liga cookies seguros e exige as variáveis abaixo |
| `MONGODB_URI` | Em produção | String de conexão do MongoDB Atlas |
| `JWT_SECRET` | Em produção | Assinatura do login do painel |
| `WEB_URL` | Em produção | Endereço da loja, liberado no CORS e usado nos links dos e-mails |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Não | Admin criado com os dados de exemplo |
| `PIX_SIMULATED`, `PIX_KEY`, `PIX_NAME`, `PIX_CITY` | Não | Pix simulado e recebedor do código Pix |
| `RESEND_API_KEY`, `MAIL_FROM` | Para e-mails | Envio pelo Resend em produção |
| `R2_*` | Para imagens | Bucket do Cloudflare R2; sem ele as imagens ficam em disco |
| `DEMO_MODE` e `DEMO_*` | Não | Modo demonstração e reset diário |

Na loja (`apps/web/.env.example`), `VITE_API_URL` e `VITE_UPLOADS_URL` só são necessárias quando a API fica em outro endereço.

O login usa cookie `SameSite=Lax`: em produção, loja e API precisam estar no mesmo domínio (por exemplo `ecommerce.skti.dev` e `ecommerce-api.skti.dev`).

## Stack

- **Loja:** [Vue](https://vuejs.org/) 3 (Composition API), Vue Router, Pinia, Naive UI, Vite, vue3-carousel, vue3-form-wizard, vue-tippy, vue3-toastify
- **API:** Node.js 22, Express 5, Mongoose 9, zod, jsonwebtoken, bcryptjs, Helmet, express-rate-limit, multer, Nodemailer, qrcode, aws4fetch
- **Testes:** `node:test` com mongodb-memory-server

## Estrutura

```
apps/
├── api/
│   ├── seed-images/   # fotos da loja de exemplo
│   ├── src/
│   │   ├── routes/    # auth, catálogo, pedidos e frete, imagens
│   │   ├── lib/       # Pix, frete, e-mail, armazenamento, dinheiro, HTTP
│   │   ├── models.js  # schemas do Mongoose
│   │   ├── seed-data.js
│   │   └── demo.js    # modo demonstração e reset diário
│   └── test/
└── web/
    └── src/
        ├── pages/        # loja (Home, produto, checkout...) e páginas Admin*
        ├── components/   # General* (loja) e Admin* (painel)
        ├── stores/       # estado com Pinia
        ├── composables/  # formulários, upload, carrossel...
        └── constants/    # validadores, ações de pedido, dados de teste
```

## Créditos e avisos

- A marca **Folha & Fio**, o endereço e os produtos da loja de exemplo são fictícios.
- Na demonstração o Pix usa uma chave fictícia: não pague o código.

## Licença

Código sob a licença MIT. Veja [`LICENSE`](LICENSE).

---

Feito por [Augusto Seabra](https://github.com/skti-dev) · parte do [hub de projetos](https://skti-dev.github.io/portfolio-vue-3/)
