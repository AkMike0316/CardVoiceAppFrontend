import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

const ProtectedRoute = ({ children }) => {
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

        // Si hay usuario, permitir acceso
        setIsChecking(false);
    }, [user, loading, navigate]);

    // Mostrar loading mientras verifica
    if (loading || isChecking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-slate-600">Verificando autenticación...</p>
                </div>
            </div>
        );
    }

    // Si no hay usuario, no mostrar nada (redirigirá)
    if (!user) {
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

export default ProtectedRoute;
