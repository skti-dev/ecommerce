import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import nodemailer from 'nodemailer';
import { config, dataDir } from '../config.js';
import { dailyLimit } from './daily.js';
import { DELIVERY, ORDER, PAYMENT } from '../models.js';

// Conta do Ethereal criada uma vez e guardada em .data/, para o login da caixa
// de teste não mudar a cada reinício da API.
const etherealAccount = async () => {
  const file = path.join(dataDir, 'ethereal-account.json');
  if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
  const { user, pass, smtp } = await nodemailer.createTestAccount();
  const account = { user, pass, smtp };
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(file, JSON.stringify(account));
  console.log(
    `E-mails de teste no Ethereal: https://ethereal.email/login (login em ${file})`
  );
  return account;
};

// Resend pela API HTTP (porta 443): hospedagens como o plano grátis do Render
// bloqueiam a saída nas portas de SMTP (25, 465 e 587).
const sendWithResend = async (message) => {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.mail.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(message),
    signal: AbortSignal.timeout(15_000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new Error(`Resend respondeu ${res.status}: ${body.message || body.name || 'sem detalhes'}`);
  return body.id;
};

const createTransporter = async () => {
  const { user, pass, smtp } = await etherealAccount();
  return nodemailer.createTransport({ ...smtp, auth: { user, pass } });
};

let transporter;
const getTransporter = () => {
  transporter ??= createTransporter().catch((err) => {
    transporter = undefined; // sem rede agora: tenta de novo no próximo e-mail
    throw err;
  });
  return transporter;
};

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ENTITIES[c]);

// Domínios reservados para teste (RFC 2606/6761): os dados do botão "Gerar"
// usam example.com. Nunca recebem e-mail de verdade, então nem tentamos.
const RESERVED = /@(?:[^@]+\.)?(?:example\.(?:com|net|org)|[^@.]+\.(?:test|example|invalid|localhost)|localhost)$/i;
export const isTestAddress = (to) => RESERVED.test(String(to ?? '').trim());

const demoEmails = config.demo && dailyLimit(config.demo.maxEmailsPerDay, config.demo.timeZone);

// Por que um e-mail não sai (ou null se pode sair).
export const skipReason = (to) => {
  if (!config.mail) return 'e-mail desligado';
  if (!to || isTestAddress(to)) return 'endereço de teste';
  if (demoEmails && !demoEmails.take()) return 'limite diário da demonstração';
  return null;
};

// Falha de e-mail nunca derruba o pedido.
const send = async (to, subject, html) => {
  const reason = skipReason(to);
  if (reason) {
    if (config.mail) console.log(`E-mail "${subject}" não enviado: ${reason}`);
    return;
  }
  const message = { from: config.mail.from, to, subject, html };
  try {
    if (config.mail.provider === 'resend') {
      const id = await sendWithResend(message);
      console.log(`E-mail "${subject}" enviado pelo Resend (${id})`);
      return;
    }
    const info = await (await getTransporter()).sendMail(message);
    const preview = nodemailer.getTestMessageUrl(info);
    if (preview) console.log(`E-mail "${subject}" para ${to}: ${preview}`);
  } catch (err) {
    console.error('Falha ao enviar e-mail:', err.message);
  }
};

export const layout = (order, body, path) => `
  <div style="padding:15px;background:#eee">
    <p>Olá <strong>${escapeHtml(order.costumer.name)}</strong>,</p>
    ${body}
    <p><a href="${config.webUrl}/#/${path}/${order.orderNumber}">Acompanhar pedido</a></p>
  </div>`;

export const orderReceived = (order) =>
  send(
    order.costumer.email,
    `Pedido #${order.orderNumber} recebido`,
    layout(
      order,
      `<p>Recebemos seu pedido. ${order.formattedPrice}.</p>
       <p>Pix copia e cola:<br><code>${escapeHtml(order.pixCode)}</code></p>`,
      'success'
    )
  );

export const orderUpdated = (order) =>
  send(
    order.costumer.email,
    `Atualização do pedido #${order.orderNumber}`,
    order.deliveryStatus === 'delivered'
      ? layout(order, '<p>Seu pedido foi entregue. Que tal avaliar?</p>', 'rate')
      : layout(
          order,
          `<ul><li>Pedido: ${ORDER[order.orderStatus]}</li>
           <li>Pagamento: ${PAYMENT[order.paymentStatus]}</li>
           <li>Entrega: ${DELIVERY[order.deliveryStatus]}</li></ul>`,
          'success'
        )
  );
