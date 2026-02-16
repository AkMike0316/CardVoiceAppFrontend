import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import SessionModal from './components/SessionModal';
import ProtectedAdminRoute from './components/ProtectedAdminRoute';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Perfil from './pages/Perfil';
import LectorPDF from './pages/LectorPDF';
import MisGrabaciones from './pages/MisGrabaciones';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import PricingPage from './pages/PricingPage';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-slate-50">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/planes" element={<PricingPage />} />
            <Route path="/lector" element={<LectorPDF />} />
            <Route
              path="/perfil"
              element={
                <ProtectedRoute>
                  <Perfil />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mis-grabaciones"
              element={
                <ProtectedRoute>
                  <MisGrabaciones />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedAdminRoute>
                  <AdminDashboard />
                </ProtectedAdminRoute>
              }
            />
          </Routes>
          <SessionModalWrapper />
        </div>
      </Router>
    </AuthProvider>
  );
}

// Componente wrapper para el modal de sesión
const SessionModalWrapper = () => {
  const {
    showSessionModal,
    closeSessionModal
  } = useAuth();

  if (!showSessionModal) return null;

  return (
    <SessionModal onClose={closeSessionModal} />
  );
};

export default App;