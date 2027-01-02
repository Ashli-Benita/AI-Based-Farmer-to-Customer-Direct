import { BrowserRouter, Route, Routes } from 'react-router-dom';
import FloatingVoiceGuide from './components/FloatingVoiceGuide';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { LanguageProvider } from './context/LanguageContext';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AssistantDashboardPage from './pages/AssistantDashboardPage';
import AuthPage from './pages/AuthPage';
import EasyFarmerSellPage from './pages/EasyFarmerSellPage';
import FarmerDashboardPage from './pages/FarmerDashboardPage';
import HomePage from './pages/HomePage';
import MarketplacePage from './pages/MarketplacePage';
import OrdersPage from './pages/OrdersPage';
import PhasePlaceholderPage from './pages/PhasePlaceholderPage';
import PriceRecommendationPage from './pages/PriceRecommendationPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import RoleDashboardPage from './pages/RoleDashboardPage';
import TransparencyPage from './pages/TransparencyPage';
import VoiceAssistantPage from './pages/VoiceAssistantPage';

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <div className="flex min-h-screen flex-col bg-white text-slate-900">
              <Navbar />

              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<AuthPage />} />

                  {/* Role-Based Protected Dashboards */}
                  <Route
                    path="/farmer/dashboard"
                    element={
                      <ProtectedRoute allowedRoles={['FARMER']}>
                        <FarmerDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/assistant"
                    element={
                      <ProtectedRoute allowedRoles={['VILLAGE_ASSISTANT']}>
                        <AssistantDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/buyer/dashboard"
                    element={
                      <ProtectedRoute allowedRoles={['CONSUMER', 'RETAILER']}>
                        <RoleDashboardPage roleEndpoint="buyer" />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute allowedRoles={['ADMIN']}>
                        <AdminDashboardPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Live Application Modules */}
                  <Route path="/easy-sell" element={<EasyFarmerSellPage />} />
                  <Route path="/marketplace" element={<MarketplacePage />} />
                  <Route path="/products/:id" element={<ProductDetailsPage />} />
                  <Route path="/voice-assistant" element={<VoiceAssistantPage />} />
                  <Route path="/price-recommendation" element={<PriceRecommendationPage />} />
                  <Route path="/transparency" element={<TransparencyPage />} />
                  <Route path="/orders" element={<OrdersPage />} />

                  <Route
                    path="*"
                    element={
                      <PhasePlaceholderPage
                        title="Page Not Found"
                        phase="Navigation"
                        summary="The page you requested does not exist. Use the button below to return to the FarmLink home page."
                      />
                    }
                  />
                </Routes>
              </main>

              <Footer />
              <div className="h-16" aria-hidden="true" />
              <FloatingVoiceGuide />
            </div>
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
