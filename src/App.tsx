/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LocationProvider, useLocationContext } from './contexts/LocationContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { Navbar } from './components/layout/Navbar';
import { BottomNav } from './components/layout/BottomNav';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { LocationPromptBanner } from './components/location/LocationPromptBanner';
import { LocationSelectorModal } from './components/location/LocationSelectorModal';
import { SystemBroadcastBanner } from './components/layout/SystemBroadcastBanner';
import { useEffect, useState, lazy, Suspense } from 'react';
import { Toaster } from 'sonner';
import { MotionConfig } from 'motion/react';
import { ScrollToTop } from './components/common/ScrollToTop';

// Eagerly loaded for instant First Contentful Paint
import Home from './pages/Home';

// Lazy-loaded routes for code-splitting
const Auth = lazy(() => import('./pages/Auth'));
const AddListing = lazy(() => import('./pages/AddListing'));
const EditListing = lazy(() => import('./pages/EditListing'));
const ListingDetails = lazy(() => import('./pages/ListingDetails'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const Search = lazy(() => import('./pages/Search'));
const Profile = lazy(() => import('./pages/Profile'));
const Marketplace = lazy(() => import('./pages/Marketplace'));
const SellItem = lazy(() => import('./pages/SellItem'));
const BudgetCalculator = lazy(() => import('./pages/BudgetCalculator'));
const Legal = lazy(() => import('./pages/Legal'));
const AiChatPage = lazy(() => import('./pages/AiChatPage'));
const AccountSettingsPage = lazy(() => import('./pages/AccountSettingsPage'));
const SavedListingsPage = lazy(() => import('./pages/SavedListingsPage'));
const MyMarketplacePage = lazy(() => import('./pages/MyMarketplacePage'));
const MyListingsPage = lazy(() => import('./pages/MyListingsPage'));
const RoommatesPage = lazy(() => import('./pages/RoommatesPage'));
const Help = lazy(() => import('./pages/Help'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const HubsPage = lazy(() => import('./pages/HubsPage'));
const MessagesPage = lazy(() => import('./pages/MessagesPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const AiFloatingAssistant = lazy(() =>
  import('./components/ai/AiFloatingAssistant').then(m => ({ default: m.AiFloatingAssistant }))
);

import { InstallAppPrompt } from './components/common/InstallAppPrompt';
import { PageTransitionSkeleton } from './components/common/SkeletonLoaders';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { LocationPermissionModal } from './components/location/LocationPermissionModal';

const RouteFallback = () => <PageTransitionSkeleton />;

function AppLayout() {
  const { isLocationModalOpen, closeLocationModal } = useLocationContext();
  const { isAdmin } = useAuth();
  const { resolvedTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [adminViewMode, setAdminViewMode] = useState<'admin' | 'student'>(() => {
    return (localStorage.getItem('admin_view_mode') as 'admin' | 'student') || 'admin';
  });

  useEffect(() => {
    const handleModeChange = () => {
      const mode = (localStorage.getItem('admin_view_mode') as 'admin' | 'student') || 'admin';
      setAdminViewMode(mode);
    };
    window.addEventListener('admin_mode_change', handleModeChange);
    return () => window.removeEventListener('admin_mode_change', handleModeChange);
  }, []);

  useEffect(() => {
    if (location.pathname === '/admin' && adminViewMode !== 'admin') {
      setAdminViewMode('admin');
      localStorage.setItem('admin_view_mode', 'admin');
    }
  }, [location.pathname, adminViewMode]);

  const isViewingAdminConsole =
    isAdmin && (location.pathname === '/admin' || (location.pathname === '/' && adminViewMode === 'admin'));

  if (isViewingAdminConsole) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#0E1116] text-[#0F172A] dark:text-[#F3F4F6] flex flex-col">
        <Toaster position="top-center" theme={resolvedTheme} />
        <Suspense fallback={<RouteFallback />}>
          <AdminDashboard
            onSwitchToStudentView={() => {
              setAdminViewMode('student');
              localStorage.setItem('admin_view_mode', 'student');
              navigate('/');
            }}
          />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#0E1116] text-[#0F172A] dark:text-[#F3F4F6] flex flex-col transition-colors duration-150">
      <Toaster position="top-center" theme={resolvedTheme} />

      {/* Clean admin preview bar */}
      {isAdmin && location.pathname !== '/admin' && (
        <div className="sticky top-0 z-[60] border-b border-[#E5E7EB] dark:border-[#232933] bg-[#F1F5F9] dark:bg-[#151921]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-[#475569] dark:text-[#9CA3AF] truncate">
              <span className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">Admin preview</span>
              <span className="hidden sm:inline">Viewing student portal as an administrator</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setAdminViewMode('admin');
                localStorage.setItem('admin_view_mode', 'admin');
                navigate('/admin');
              }}
              className="px-3 py-1 rounded-lg bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#2DD4BF] dark:hover:bg-[#14B8A6] text-white dark:text-[#0E1116] font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Return to Admin
            </button>
          </div>
        </div>
      )}

      <ScrollToTop />
      <Navbar />
      <SystemBroadcastBanner />
      <LocationPromptBanner />
      <LocationSelectorModal isOpen={isLocationModalOpen} onClose={closeLocationModal} />
      <LocationPermissionModal />
      <main className="flex-grow pb-20 md:pb-0 overflow-x-hidden">
        <Suspense fallback={<RouteFallback />}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/roommates" element={<RoommatesPage />} />
            <Route path="/flatmates" element={<RoommatesPage />} />
            <Route path="/budget" element={<BudgetCalculator />} />
            <Route path="/budget-calculator" element={<BudgetCalculator />} />
            <Route path="/chat" element={<AiChatPage />} />
            <Route path="/login" element={<Auth />} />
            <Route path="/signup" element={<Auth />} />
            <Route path="/listing/:id" element={<ListingDetails />} />

            {/* Legal & Policy Routes */}
            <Route path="/legal" element={<Legal />} />
            <Route path="/privacy" element={<Legal defaultTab="privacy" />} />
            <Route path="/terms" element={<Legal defaultTab="terms" />} />
            <Route path="/safety" element={<Legal defaultTab="safety" />} />

            {/* Help, About & Hubs Pages */}
            <Route path="/about" element={<AboutPage />} />
            <Route path="/about-us" element={<AboutPage />} />
            <Route path="/hubs" element={<HubsPage />} />
            <Route path="/student-hubs" element={<HubsPage />} />
            <Route path="/help" element={<Help />} />
            <Route path="/support" element={<Help />} />

            {/* Direct In-App Chat Routes */}
            <Route
              path="/messages"
              element={
                <ProtectedRoute>
                  <MessagesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/messages/:conversationId"
              element={
                <ProtectedRoute>
                  <MessagesPage />
                </ProtectedRoute>
              }
            />

            {/* Protected Routes */}
            <Route
              path="/sell"
              element={
                <ProtectedRoute>
                  <SellItem />
                </ProtectedRoute>
              }
            />
            <Route
              path="/sell-item"
              element={
                <ProtectedRoute>
                  <SellItem />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <AccountSettingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/account-settings"
              element={
                <ProtectedRoute>
                  <AccountSettingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/saved-listings"
              element={
                <ProtectedRoute>
                  <SavedListingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/saved"
              element={
                <ProtectedRoute>
                  <SavedListingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-marketplace"
              element={
                <ProtectedRoute>
                  <MyMarketplacePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-listings"
              element={
                <ProtectedRoute>
                  <MyListingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/add-listing"
              element={
                <ProtectedRoute>
                  <AddListing />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit-listing/:id"
              element={
                <ProtectedRoute>
                  <EditListing />
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard
                    onSwitchToStudentView={() => {
                      setAdminViewMode('student');
                      localStorage.setItem('admin_view_mode', 'student');
                      navigate('/');
                    }}
                  />
                </ProtectedRoute>
              }
            />

            {/* 404 Not Found Catch-All */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <InstallAppPrompt />
      {location.pathname === '/' && (
        <Suspense fallback={null}>
          <AiFloatingAssistant />
        </Suspense>
      )}
      <BottomNav />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <AuthProvider>
            <LanguageProvider>
              <LocationProvider>
                <Router>
                  <AppLayout />
                </Router>
              </LocationProvider>
            </LanguageProvider>
          </AuthProvider>
        </ThemeProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
