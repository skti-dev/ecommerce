import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import nodemailer from 'nodemailer';
import { config, dataDir } from '../config.js';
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

const createTransporter = async () => {
  if (config.mail.provider === 'resend')
    return nodemailer.createTransport({
      host: 'smtp.resend.com',
      port: 465,
      secure: true,
      auth: { user: 'resend', pass: config.mail.apiKey },
    });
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

// Falha de e-mail nunca derruba o pedido.
const send = async (to, subject, html) => {
  if (!config.mail) return;
  try {
    const info = await (await getTransporter()).sendMail({
      from: config.mail.from,
      to,
      subject,
      html,
    });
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
