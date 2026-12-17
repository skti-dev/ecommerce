import nodemailer from 'nodemailer';
import { config } from '../config.js';
import { DELIVERY, ORDER, PAYMENT } from '../models.js';

const transporter =
  config.mail &&
  nodemailer.createTransport({ service: 'gmail', auth: config.mail });

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ENTITIES[c]);

// Falha de e-mail nunca derruba o pedido.
const send = async (to, subject, html) => {
  if (!transporter) return;
  try {
    await transporter.sendMail({ from: config.mail.user, to, subject, html });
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
