import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import PhasePlaceholderPage from './pages/PhasePlaceholderPage';
import RoleDashboardPage from './pages/RoleDashboardPage';

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col bg-white text-slate-900">
            <Navbar />

            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<AuthPage />} />

                {/* Role-Based Protected Dashboards (Phase 4) */}
                <Route
                  path="/farmer/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['FARMER']}>
                      <RoleDashboardPage roleEndpoint="farmer" />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/assistant"
                  element={
                    <ProtectedRoute allowedRoles={['VILLAGE_ASSISTANT']}>
                      <RoleDashboardPage roleEndpoint="assistant" />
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
                      <RoleDashboardPage roleEndpoint="admin" />
                    </ProtectedRoute>
                  }
                />

                {/* Upcoming Modules */}
                <Route
                  path="/marketplace"
                  element={
                    <PhasePlaceholderPage
                      title="Consumer & Retailer Marketplace"
                      phase="Phase 5 & Phase 11"
                      summary="Browse live verified farm listings from MySQL, filter by commodity and district, inspect product details, and place direct orders."
                    />
                  }
                />
                <Route
                  path="/voice-assistant"
                  element={
                    <PhasePlaceholderPage
                      title="Tamil Voice Assistant (ta-IN)"
                      phase="Phase 6"
                      summary="Speak Tamil commands (with text fallback), extract commodity/quantity/price intent, confirm before saving, and hear responses spoken aloud in Tamil."
                    />
                  }
                />
                <Route
                  path="/price-recommendation"
                  element={
                    <PhasePlaceholderPage
                      title="AI-Based Price Recommendation"
                      phase="Phase 8 & Phase 9"
                      summary="Baseline modal price lookup followed by a Python FastAPI + Scikit-learn model showing recommended price ranges with data source and observation date."
                    />
                  }
                />
                <Route
                  path="/transparency"
                  element={
                    <PhasePlaceholderPage
                      title="Supply Chain Price Transparency Dashboard"
                      phase="Phase 10"
                      summary="Interactive charts comparing farmer selling prices against verified, estimated, or unavailable wholesale and retail observations."
                    />
                  }
                />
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
          </div>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
