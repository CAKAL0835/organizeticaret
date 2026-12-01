// İki ayrı uygulama tek kod tabanından üretilir; ikisi de aynı Supabase'e bağlanır.
//   APP_VARIANT=user  (varsayılan) -> "Çekilişle Sat"          rotalar: app/
//   APP_VARIANT=admin              -> "Çekilişle Sat Yönetim"  rotalar: app-admin/
const VARIANTS = {
  user: {
    name: 'Çekilişle Sat',
    slug: 'cekilisle-sat',
    scheme: 'cekilislesat',
    id: 'com.cekilislesat.app',
    routerRoot: 'app',
  },
  admin: {
    name: 'Çekilişle Sat Yönetim',
    slug: 'cekilisle-sat-yonetim',
    scheme: 'cekilislesat-admin',
    id: 'com.cekilislesat.admin',
    routerRoot: 'app-admin',
  },
};

const variantKey = process.env.APP_VARIANT === 'admin' ? 'admin' : 'user';
const v = VARIANTS[variantKey];

module.exports = ({ config }) => ({
  ...config,
  name: v.name,
  slug: v.slug,
  scheme: v.scheme,
  ios: { ...config.ios, bundleIdentifier: v.id },
  android: { ...config.android, package: v.id },
  plugins: config.plugins.map((p) => (p === 'expo-router' ? ['expo-router', { root: v.routerRoot }] : p)),
  // Tür üretimi yalnızca kullanıcı uygulamasında açık; yönetici dizini .expo/types dosyasını ezmesin.
  experiments: { ...config.experiments, typedRoutes: variantKey === 'user' },
});
