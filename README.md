# Loja Teste

E-commerce de demonstração: vitrine, carrinho, checkout com frete e cupom, pedido com Pix simulado e painel administrativo. Nada aqui cobra de verdade.

- `apps/api`: Express 5, Mongoose, zod
- `apps/web`: Vue 3, Pinia, Naive UI, Vite

## Rodar

Requer Node 22.9 ou mais novo. Não precisa de conta em nenhum serviço.

```bash
npm install
npm run dev
```

Loja em http://localhost:5173 e painel em http://localhost:5173/#/login.

Na primeira execução a API baixa um MongoDB local, cria produtos de exemplo, o cupom `TESTE10` e o usuário `admin@example.com`. A senha aparece no terminal; para escolher uma, copie `apps/api/.env.example` para `apps/api/.env` e preencha `ADMIN_PASSWORD` antes. Os dados ficam em `apps/api/.data`: apague a pasta para recomeçar.

```bash
npm test        # testes da API
npm run build   # front de produção em apps/web/dist
```

## O que é simulado

- **Pix:** o código e o QR têm o formato oficial, mas a chave é fictícia. O pagamento é aprovado pelo botão "Simular pagamento" na página do pedido.
- **Frete:** tabela própria por região e peso, em `apps/api/src/lib/freight.js`.
- **E-mails:** só são enviados se `GMAIL_USER` e `GMAIL_PASS` estiverem preenchidos.

Preço, desconto, frete, estoque e total são sempre calculados na API; o navegador só envia o que foi escolhido.

## Publicar de graça

Todas as variáveis estão em `apps/api/.env.example`.

1. **Banco:** MongoDB Atlas, plano gratuito, em `MONGODB_URI`.
2. **Imagens:** um bucket público do Cloudflare R2, nas variáveis `R2_*`. Sem elas as imagens ficam em disco, e hospedagens gratuitas costumam apagar o disco a cada reinício.
3. **API:** qualquer hospedagem de Node, com `NODE_ENV=production`, `JWT_SECRET`, `WEB_URL` e `PIX_SIMULATED=true`.
4. **Front:** qualquer hospedagem estática, com `/api` e `/uploads` redirecionados para a API. O login usa cookie `SameSite=Lax`, então front e API precisam responder pelo mesmo domínio.
