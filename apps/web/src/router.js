import { createWebHashHistory } from 'vue-router';
import Home from './pages/Home.vue';
import Checkout from './pages/Checkout.vue';
import Wishlist from './pages/Wishlist.vue';
import Success from './pages/Success.vue';
import Rate from './pages/Rate.vue';
import SingleProduct from './pages/SingleProduct.vue';
import CategoryProducts from './pages/CategoryProducts.vue';

const Login = () => import('./pages/Login.vue');
const Admin = () => import('./pages/Admin.vue');
const AdminProducts = () => import('./pages/AdminProducts.vue');
const AdminBrandConfig = () => import('./pages/AdminBrandConfig.vue');
const AdminCategories = () => import('./pages/AdminCategories.vue');
const AdminCoupons = () => import('./pages/AdminCoupons.vue');
const AdminDeliveryConfig = () => import('./pages/AdminDeliveryConfig.vue');
const AdminOrders = () => import('./pages/AdminOrders.vue');
const AdminSiteConfig = () => import('./pages/AdminSiteConfig.vue');
const AdminSlides = () => import('./pages/AdminSlides.vue');
const AdminUpdates = () => import('./pages/AdminUpdates.vue');
const AdminImages = () => import('./pages/AdminImages.vue');

const routes = [
  {
    path: '/',
    component: Home,
  },
  {
    path: '/checkout',
    component: Checkout,
  },
  {
    path: '/wishlist',
    component: Wishlist,
  },
  {
    path: '/product/:name',
    component: SingleProduct,
  },
  {
    path: '/category/:name',
    component: CategoryProducts,
  },
  {
    path: '/success/:id',
    component: Success,
  },
  {
    path: '/rate/:id',
    component: Rate,
  },
  {
    path: '/login',
    component: Login,
  },
  {
    path: '/admin',
    component: Admin,
    children: [
      {
        path: '',
        redirect: '/admin/products',
      },
      {
        path: 'products',
        component: AdminProducts,
        name: 'products-config',
      },
      {
        path: 'images',
        component: AdminImages,
        name: 'images-config',
      },
      {
        path: 'brand-config',
        component: AdminBrandConfig,
        name: 'brand-config',
      },
      {
        path: 'categories',
        component: AdminCategories,
        name: 'categories-config',
      },
      {
        path: 'coupons',
        component: AdminCoupons,
        name: 'coupons-config',
      },
      {
        path: 'delivery-config',
        component: AdminDeliveryConfig,
        name: 'delivery-config',
      },
      {
        path: 'orders',
        component: AdminOrders,
        name: 'orders-config',
      },
      {
        path: 'site-config',
        component: AdminSiteConfig,
        name: 'site-config',
      },
      {
        path: 'slides',
        component: AdminSlides,
        name: 'slides-config',
      },
      {
        path: 'updates',
        component: AdminUpdates,
        name: 'updates-config',
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
];

// Os produtos chegam depois da troca de rota: espera a página ter altura.
const waitForHeight = async (top) => {
  const limit = Date.now() + 2000;
  const { documentElement: page } = document;
  while (page.scrollHeight - page.clientHeight < top && Date.now() < limit) {
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
};

export const configs = {
  history: createWebHashHistory(),
  routes,
  // Página nova abre no topo; "voltar" retoma a posição anterior.
  scrollBehavior: async (to, from, savedPosition) => {
    if (savedPosition) {
      await waitForHeight(savedPosition.top);
      return savedPosition;
    }
    return to.path === from.path ? false : { top: 0 };
  },
};
