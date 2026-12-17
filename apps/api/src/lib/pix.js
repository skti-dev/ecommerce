import QRCode from 'qrcode';
import { config } from '../config.js';

const field = (id, value) =>
  `${id}${String(value.length).padStart(2, '0')}${value}`;

const ascii = (value, max) =>
  value
    .normalize('NFD')
    .replace(/[^\x20-\x7e]/g, '')
    .slice(0, max);

export const crc16 = (payload) => {
  let crc = 0xffff;
  for (const char of payload) {
    crc ^= char.charCodeAt(0) << 8;
    for (let bit = 0; bit < 8; bit++)
      crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
};

// "Copia e cola" no padrão BR Code do Banco Central.
export const pixCode = (cents, txid) => {
  const { key, name, city } = config.pix;
  const payload =
    field('00', '01') +
    field('26', field('00', 'br.gov.bcb.pix') + field('01', key)) +
    field('52', '0000') +
    field('53', '986') +
    field('54', (cents / 100).toFixed(2)) +
    field('58', 'BR') +
    field('59', ascii(name, 25)) +
    field('60', ascii(city, 15)) +
    field('62', field('05', txid)) +
    '6304';
  return payload + crc16(payload);
};

export const pixQrCode = (code) => QRCode.toDataURL(code, { width: 260 });
