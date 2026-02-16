import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const ProtectedAdminRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const navigate = useNavigate();
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        // Si está cargando, esperar
        if (loading) {
            return;
        }

        // Si no hay usuario, redirigir a login
        if (!user) {
            navigate('/login');
            return;
        }

        // Si el usuario no es admin, redirigir a perfil con 404
        if (user.role !== 'admin') {
            navigate('/perfil');
            return;
        }

        // Si es admin, permitir acceso
        setIsChecking(false);
    }, [user, loading, navigate]);

    // Mostrar loading mientras verifica
    if (loading || isChecking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-slate-600">Verificando permisos de administrador...</p>
                </div>
            </div>
        );
    }

    // Si no hay usuario o no es admin, no mostrar nada (redirigirá)
    if (!user || user.role !== 'admin') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto mb-4"></div>
                    <p className="text-red-600">Acceso denegado. Redirigiendo...</p>
                </div>
            </div>
        );
    }

    // Permitir acceso a componentes hijos
    return children;
};

export default ProtectedAdminRoute;
