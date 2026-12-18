import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const opts = { timestamps: true, minimize: false };
const text = { type: String, default: '' };
const requiredText = { type: String, required: true };
const label = { label: requiredText };

export const User = model(
  'User',
  new Schema(
    {
      email: { ...requiredText, unique: true, lowercase: true },
      password: { ...requiredText, select: false },
    },
    opts
  )
);

export const Category = model(
  'Category',
  new Schema({ ...label, query_label: { ...requiredText, unique: true } }, opts)
);

export const Product = model(
  'Product',
  new Schema(
    {
      cst: text,
      ncmsh: text,
      product_name: requiredText,
      product_query_name: { ...requiredText, unique: true },
      is_active: { type: Boolean, default: true },
      product_category: { type: [String], default: [] },
      price: { type: Number, required: true, min: 0 },
      stock: { type: Number, required: true, min: 0, default: 0 },
      images: { type: [String], default: [] },
      discount_percentage: { type: Number, min: 0, max: 100, default: 0 },
      measure_unit: text,
      // peso em gramas, medidas em cm
      dimensions: {
        height: { type: Number, default: 0 },
        width: { type: Number, default: 0 },
        length: { type: Number, default: 0 },
        weight: { type: Number, default: 0 },
      },
      rating: { type: Number, default: -1 },
      qtdRatings: { type: Number, default: 0 },
      description: text,
    },
    opts
  )
);

export const Coupon = model(
  'Coupon',
  new Schema(
    {
      label: { ...requiredText, unique: true },
      discount_percentage: { type: Number, required: true, min: 1, max: 100 },
    },
    opts
  )
);

export const Slide = model(
  'Slide',
  new Schema(
    { ...label, image: text, backgroundColor: { type: String, default: '#FFF' } },
    opts
  )
);

export const Update = model('Update', new Schema(label, opts));

export const Image = model(
  'Image',
  new Schema(
    {
      name: { ...requiredText, unique: true },
      size: Number,
      // Imagens originais da loja (seed): o painel não as exclui.
      protected: { type: Boolean, default: false },
    },
    opts
  )
);

export const Information = model(
  'Information',
  new Schema(
    {
      pageTitle: { type: String, default: 'Folha & Fio' },
      faviconImage: String,
      brandName: String,
      brandShortName: String,
      brandImage: String,
      brandImageDarkMode: String,
      brandDocument: String,
      brandSendWithdrawalFor: String,
      pageLayout: {
        type: Object,
        default: { content: { layoutType: 'all', categories: [] } },
      },
      socialMedias: Object,
      address: Object,
      delivery: {
        type: Object,
        default: { hasWithdrawal: false, hasShipping: true },
      },
    },
    opts
  )
);

export const PAYMENT = {
  pending: 'Aguardando pagamento',
  approved: 'Pagamento aprovado',
  refused: 'Pagamento recusado',
  analyzing: 'Pagamento em análise',
  refunded: 'Pagamento estornado',
  canceled: 'Cancelado',
};
export const DELIVERY = {
  pending: 'Aguardando retirada/Pendente de envio',
  transit: 'Em trânsito',
  delivered: 'Entregue',
  canceled: 'Cancelado',
};
export const ORDER = {
  pending: 'Aguardando aprovação',
  processing: 'Em produção',
  ready: 'Pronto',
  delivered: 'Entregue',
  canceled: 'Cancelado',
  finished: 'Finalizado',
};
const status = (values) => ({
  type: String,
  enum: Object.keys(values),
  default: 'pending',
});

export const Order = model(
  'Order',
  new Schema(
    {
      orderNumber: { ...requiredText, unique: true },
      cart: { type: Array, required: true },
      coupon: text,
      totalPrice: { type: Number, required: true },
      formattedPrice: text,
      totalDiscount: text,
      paymentStatus: status(PAYMENT),
      deliveryStatus: status(DELIVERY),
      orderStatus: status(ORDER),
      // true enquanto o estoque está reservado (evita devolver duas vezes)
      stockHeld: { type: Boolean, default: true },
      costumer: { type: Object, required: true },
      freight: { type: Object, required: true },
      pixCode: text,
    },
    opts
  )
);
