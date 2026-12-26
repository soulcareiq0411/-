import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { BOUQUETS } from './data/products';
import { testConnection } from './firebase';
import {
  DEFAULT_STORE_CONFIG,
  fetchPublicProducts,
  fetchStoreConfig,
} from './services/storeService';
import type { BouquetProduct, CartItem, SizeId, StoreConfig } from './types/store';
import {
  addOrIncrementCartItem,
  getCartCount,
  removeCartItem,
  updateCartQuantity,
} from './utils/cart';
import { AdminDashboard } from './components/AdminDashboard';
import { AnnouncementBanner } from './components/AnnouncementBanner';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CatalogSection } from './components/CatalogSection';
import { HeritageSection } from './components/HeritageSection';
import { ProductDrawer } from './components/ProductDrawer';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { SeasonalThemeProvider } from './context/ThemeContext';
import { getSeasonalTheme } from './data/themes';

const STORAGE_KEY = 'baboonj_cart_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [selectedProduct, setSelectedProduct] = useState<BouquetProduct | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [products, setProducts] = useState<BouquetProduct[]>(BOUQUETS);
  const [storeConfig, setStoreConfig] = useState<StoreConfig>(DEFAULT_STORE_CONFIG);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(
    () => window.location.hash === '#admin'
  );

  const refreshPublicStore = useCallback(async () => {
    const [cloudProducts, cloudConfig] = await Promise.all([
      fetchPublicProducts(),
      fetchStoreConfig(),
    ]);
    if (cloudProducts.length > 0) {
      setProducts(cloudProducts);
    } else {
      setProducts(BOUQUETS);
    }
    if (cloudConfig) {
      setStoreConfig(cloudConfig);
    }
  }, []);

  useEffect(() => {
    testConnection();
    refreshPublicStore();
  }, [refreshPublicStore]);

  useEffect(() => {
    const onHashChange = () => {
      setIsAdminRoute(window.location.hash === '#admin');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [cart]);

  useEffect(() => {
    if (!toastMessage) return;
    const id = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(id);
  }, [toastMessage]);

  const handleOpenAdmin = () => {
    window.location.hash = '#admin';
    setIsAdminRoute(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleExitAdmin = () => {
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setIsAdminRoute(false);
    setBannerDismissed(false);
    refreshPublicStore();
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (isAdminRoute) {
    return (
      <MotionConfig reducedMotion="user">
        <AdminDashboard onExit={handleExitAdmin} onDataChanged={refreshPublicStore} />
      </MotionConfig>
    );
  }

  const cartCount = getCartCount(cart);
  const featuredProduct = products[0] ?? BOUQUETS[0];
  const hasAnnouncement =
    storeConfig.announcementEnabled &&
    storeConfig.announcementText.trim().length > 0 &&
    !bannerDismissed;

  const handleAddToCart = (
    product: BouquetProduct,
    sizeId: SizeId = 'standard',
    cardMessage = ''
  ) => {
    setCart((prev) => addOrIncrementCartItem(prev, product, sizeId, cardMessage));
    setToastMessage(`تمت إضافة «${product.name}» إلى السلة`);
  };

  const handleScrollToCollection = () => {
    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleQuickOrderFeatured = () => {
    setSelectedProduct(featuredProduct);
  };

  const activeTheme = getSeasonalTheme(storeConfig.seasonalTheme);

  return (
    <MotionConfig reducedMotion="user">
      <SeasonalThemeProvider themeId={storeConfig.seasonalTheme}>
      <div
        style={{ backgroundColor: activeTheme.pageBg, color: activeTheme.inkPrimary }}
        className="min-h-screen flex flex-col transition-colors duration-500"
      >
        <AnnouncementBanner
          visible={hasAnnouncement}
          text={storeConfig.announcementText}
          ctaLabel={storeConfig.announcementCta}
          themeId={storeConfig.seasonalTheme}
          onCtaClick={handleScrollToCollection}
          onDismiss={() => setBannerDismissed(true)}
        />

        <Header
          cartCount={cartCount}
          hasAnnouncement={hasAnnouncement}
          onOpenCart={() => setCartOpen(true)}
        />

        <main className="flex-1">
          <HeroSection
            config={storeConfig}
            featuredProduct={featuredProduct}
            hasAnnouncement={hasAnnouncement}
            onExplore={handleScrollToCollection}
            onQuickOrderFeatured={handleQuickOrderFeatured}
          />
          <CatalogSection
            products={products}
            categories={storeConfig.categories}
            onSelectProduct={setSelectedProduct}
            onQuickAdd={(product) => handleAddToCart(product, 'standard', '')}
          />
          <HeritageSection config={storeConfig} />
        </main>

        <Footer config={storeConfig} onOpenAdmin={handleOpenAdmin} />

        {/* Slide-over Product Customization Drawer */}
        <ProductDrawer
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
        />

        {/* Slide-over Shopping Bag & Direct Cloud + WhatsApp Checkout Drawer */}
        <CartDrawer
          open={cartOpen}
          items={cart}
          config={storeConfig}
          onClose={() => setCartOpen(false)}
          onUpdateQty={(key, delta) => setCart((prev) => updateCartQuantity(prev, key, delta))}
          onRemoveItem={(key) => setCart((prev) => removeCartItem(prev, key))}
          onClearCart={() => setCart([])}
        />

        {/* Subtle Non-Blocking Toast Feedback */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-[#162354] text-[#F9F8F4] text-sm font-medium shadow-[0_14px_38px_rgba(14,23,54,0.35)] border border-[#DDD798]/25 whitespace-nowrap"
            >
              <Check className="w-4 h-4 text-[#DDD798] shrink-0" />
              <span>{toastMessage}</span>
              <button
                type="button"
                onClick={() => {
                  setToastMessage(null);
                  setCartOpen(true);
                }}
                className="mr-1.5 text-xs font-semibold text-[#DDD798] hover:underline"
              >
                عرض السلة
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      </SeasonalThemeProvider>
    </MotionConfig>
  );
}
