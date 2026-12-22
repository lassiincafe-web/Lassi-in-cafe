import React, { Suspense, lazy, useEffect } from 'react';
import { CafeProvider, useCafe } from './context/CafeContext.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { ToastHost } from './components/ToastHost.tsx';
import { BottomCartBar } from './components/BottomCartBar.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { SplashScreen } from './components/SplashScreen.tsx';
import { OfflineIndicator } from './components/OfflineIndicator.tsx';
import { HomePage } from './pages/HomePage.tsx';

// Route-level code splitting for secondary routes
const MenuPage = lazy(() =>
  import('./pages/MenuPage.tsx').then((m) => ({ default: m.MenuPage })),
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage.tsx').then((m) => ({ default: m.AboutPage })),
);
const OrderConfirmationPage = lazy(() =>
  import('./pages/OrderConfirmationPage.tsx').then((m) => ({
    default: m.OrderConfirmationPage,
  })),
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage.tsx').then((m) => ({ default: m.AdminPage })),
);

const RouteLoadingFallback: React.FC = () => (
  <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-3">
    <p className="text-xs uppercase tracking-[0.2em] text-[#B99559] font-semibold">
      Lassi n Café Chikmagalur
    </p>
    <p className="font-display text-2xl text-[#171310]">Preparing your experience...</p>
  </div>
);

const AppShell: React.FC = () => {
  const { currentPath } = useCafe();
  const cleanPath = currentPath.split('?')[0];

  // Dynamic route SEO titles and meta descriptions
  useEffect(() => {
    let title = 'Lassi n Café Chikmagalur | Premium Café, Shakes, Food & Desserts';
    let desc =
      'Discover Lassi n Café Chikmagalur. Explore refreshing beverages, delicious café food, meal combinations, ice creams, desserts, and premium cakes.';

    if (cleanPath.startsWith('/menu')) {
      title = 'Menu & Order | Lassi n Café Chikmagalur';
      desc =
        'Browse our complete menu of lassis, fresh juices, cold coffees, milkshakes, burgers, pizzas, meal combos, sundaes, and cakes.';
    } else if (cleanPath.startsWith('/about')) {
      title = 'About Us & Visit Us | Lassi n Café Chikmagalur';
      desc =
        'Visit Lassi n Café Chikmagalur at Raj Tower Complex, Indira Gandhi Road. Open 11:00 AM–11:30 PM all seven days.';
    } else if (cleanPath.startsWith('/order/confirmation')) {
      title = 'Order Confirmation | Lassi n Café Chikmagalur';
    } else if (cleanPath.startsWith('/admin')) {
      title = 'Management Console | Lassi n Café Chikmagalur';
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
  }, [cleanPath]);

  const renderPage = () => {
    if (cleanPath === '/' || cleanPath === '') {
      return <HomePage />;
    }
    if (cleanPath.startsWith('/menu')) {
      return <MenuPage />;
    }
    if (cleanPath.startsWith('/about')) {
      return <AboutPage />;
    }
    if (cleanPath.startsWith('/order/confirmation')) {
      return <OrderConfirmationPage />;
    }
    if (cleanPath.startsWith('/admin')) {
      return <AdminPage />;
    }
    return <HomePage />;
  };

  const isMenuRoute = cleanPath.startsWith('/menu');

  return (
    <div
      className={`min-h-screen flex flex-col ${
        isMenuRoute ? 'bg-[#0B0A08] text-[#F5EFE4]' : 'bg-[#F8F3E9] text-[#171310]'
      }`}
    >
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<RouteLoadingFallback />}>{renderPage()}</Suspense>
      </main>
      {!cleanPath.startsWith('/admin') && <Footer />}
      <BottomCartBar />
      <CartDrawer />
      <OfflineIndicator />
      <ToastHost />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <CafeProvider>
        <SplashScreen />
        <AppShell />
      </CafeProvider>
    </ErrorBoundary>
  );
}
