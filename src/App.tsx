import React from 'react';
import { AppShell } from './components/AppShell';
import { AuthScreen } from './components/AuthScreen';
import { CartAndCheckout } from './components/CartAndCheckout';
import { GoogleSearchModal } from './components/GoogleSearchModal';
import { ToastContainer } from './components/ToastContainer';
import { AppProvider, useApp } from './context/AppContext';
import { getGreeting } from './lib/format';
import {
  AnalyticsPage,
  ManageBuyersPage,
  ManageFarmersPage,
  ProfilePage,
  ReportsPage,
} from './pages/AdminAndProfilePages';
import { AdvisorPage } from './pages/AdvisorPage';
import { AIDetectionPage } from './pages/AIDetectionPage';
import { CommunityPage, DatabaseStudioPage, NotificationsPage } from './pages/CommunityAndDbPages';
import { DashboardPage } from './pages/DashboardPage';
import { IoTMonitorPage } from './pages/IoTMonitorPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { MarketPricesPage } from './pages/MarketPricesPage';
import { OrdersPage, RevenuePage } from './pages/OrdersAndRevenuePages';
import { SupplyChainPage } from './pages/SupplyChainPage';
import type { PageId } from './types';

function getPageMeta(page: PageId, firstName: string): { title: string; subtitle: string } {
  switch (page) {
    case 'dashboard':
      return { title: 'Dashboard', subtitle: `Good ${getGreeting()}, ${firstName}!` };
    case 'ai-detection':
      return { title: 'AI Crop Disease Clinic 🇮🇳', subtitle: 'Real-time Google Vision & YOLOv8 Leaf Analysis' };
    case 'iot-monitor':
      return { title: 'IoT Sensor Monitor', subtitle: 'Real-time farm environment & smart irrigation' };
    case 'advisor':
      return { title: 'Smart AI Advisor', subtitle: 'Personalized crop & govt scheme recommendations' };
    case 'my-products':
      return { title: 'My Products', subtitle: 'Manage your farm harvest listings' };
    case 'marketplace':
      return { title: 'Marketplace', subtitle: 'Buy fresh produce directly from verified farmers' };
    case 'orders':
    case 'manage-orders':
      return { title: 'Orders', subtitle: 'Track & manage agricultural trade orders' };
    case 'revenue':
      return { title: 'Revenue Analytics', subtitle: 'Financial performance & crop breakdown' };
    case 'market-prices':
      return { title: 'e-NAM & ML Prices', subtitle: 'Daily APMC e-NAM Feed & Machine Learning Future Price Predictor' };
    case 'supply-chain':
      return { title: 'Seasonal Demand & Stocks Map', subtitle: 'High Loot, High Prices, Low Prices & State Product Stocks' };
    case 'community':
      return { title: 'Community (Kisan Chaupal)', subtitle: 'Connect with Indian farmers & experts' };
    case 'database':
      return { title: 'Database Studio', subtitle: 'Supabase PostgreSQL sync & backup manager' };
    case 'notifications':
      return { title: 'Notifications', subtitle: 'All alerts, weather & order updates' };
    case 'analytics':
      return { title: 'Revenue Tally & Analytics', subtitle: 'Separated Farmer Earnings vs Buyer Spend (100% Tallied)' };
    case 'manage-farmers':
      return { title: 'Manage Farmers', subtitle: 'Inspect details & Block / Unblock South Indian farmers' };
    case 'manage-buyers':
      return { title: 'Manage Buyers', subtitle: 'Inspect spending history & Block / Unblock buyers' };
    case 'reports':
      return { title: 'Reports', subtitle: 'Export tallied ledger & inventory reports' };
    case 'profile':
      return { title: 'My Profile', subtitle: 'Account & farm information' };
    default:
      return { title: 'Dashboard', subtitle: '' };
  }
}

const MainAppContent: React.FC = () => {
  const { currentUser, currentPage } = useApp();

  if (!currentUser) {
    return (
      <>
        <AuthScreen />
        <ToastContainer />
      </>
    );
  }

  const firstName = (currentUser.name || 'User').split(' ')[0];
  const meta = getPageMeta(currentPage, firstName);

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'ai-detection':
        return <AIDetectionPage />;
      case 'iot-monitor':
        return <IoTMonitorPage />;
      case 'advisor':
        return <AdvisorPage />;
      case 'my-products':
        return <MarketplacePage myProductsOnly />;
      case 'marketplace':
        return <MarketplacePage />;
      case 'orders':
      case 'manage-orders':
        return <OrdersPage />;
      case 'revenue':
        return <RevenuePage />;
      case 'market-prices':
        return <MarketPricesPage />;
      case 'supply-chain':
        return <SupplyChainPage />;
      case 'community':
        return <CommunityPage />;
      case 'database':
        return currentUser.role === 'admin' ? <DatabaseStudioPage /> : <DashboardPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'manage-farmers':
        return <ManageFarmersPage />;
      case 'manage-buyers':
        return <ManageBuyersPage />;
      case 'reports':
        return <ReportsPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <>
      <AppShell pageTitle={meta.title} pageSubtitle={meta.subtitle}>
        {renderPage()}
      </AppShell>
      <CartAndCheckout />
      <GoogleSearchModal />
      <ToastContainer />
    </>
  );
};

export const App: React.FC = () => (
  <AppProvider>
    <MainAppContent />
  </AppProvider>
);

export default App;
