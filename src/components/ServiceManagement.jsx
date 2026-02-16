import { useState, useEffect } from 'react';
import { Shield, Activity, Database, Cloud, Mail, Key, RefreshCw, AlertCircle, Check, X, Settings, Send } from 'lucide-react';

const ServiceManagement = () => {
    const [healthStatus, setHealthStatus] = useState({
        status: 'loading',
        services: {},
        lastCheck: null
    });
    const [credentials, setCredentials] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const API_URL = import.meta.env.VITE_API_URL;

    // Función para verificar salud de servicios
    const fetchHealthStatus = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/health`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setHealthStatus({
                    status: 'success',
                    services: data.services || {},
                    lastCheck: new Date()
                });
            } else {
                setError('Error al verificar estado de servicios');
            }
        } catch (error) {
            setError('Error de conexión al verificar servicios');
            console.error('Health check error:', error);
        }
    };

    // Función para cargar credenciales
    const fetchCredentials = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/credentials`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setCredentials(data.credentials || {});
            }
        } catch (error) {
            console.error('Error loading credentials:', error);
        }
    };

    // Función para reiniciar servicio
    const restartService = async (serviceName) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/restart/${serviceName}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                await fetchHealthStatus(); // Refrescar estado
            } else {
                setError(`Error al reiniciar ${serviceName}`);
            }
        } catch (error) {
            setError('Error al reiniciar servicio');
        }
    };

    // Cargar datos al montar
    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            await Promise.all([
                fetchHealthStatus(),
                fetchCredentials()
            ]);
            setLoading(false);
        };

        loadData();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Gestión de Servicios</h2>
                    <p className="text-slate-600 mt-1">Monitorea y administra los servicios del sistema</p>
                </div>
                <button
                    onClick={fetchHealthStatus}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                    <RefreshCw size={16} />
                    Actualizar
                </button>
            </div>

            {/* Estado General del Sistema */}
            <div className={`p-6 rounded-xl border ${
                healthStatus.status === 'success' 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-red-50 border-red-200'
            }`}>
                <div className="flex items-center gap-3">
                    {healthStatus.status === 'success' ? (
                        <Shield className="text-green-600" size={24} />
                    ) : (
                        <AlertCircle className="text-red-600" size={24} />
                    )}
                    <div>
                        <h3 className="font-semibold text-slate-900">
                            Estado del Sistema: {healthStatus.status === 'success' ? 'Saludable' : 'Con Problemas'}
                        </h3>
                        {healthStatus.lastCheck && (
                            <p className="text-sm text-slate-600">
                                Última verificación: {healthStatus.lastCheck.toLocaleString()}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Estado de Servicios Individuales */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200">
                <div className="p-6 border-b border-slate-200">
                    <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                        <Activity size={20} />
                        Estado de Servicios
                    </h3>
                </div>
                <div className="p-6 space-y-4">
                    {Object.entries(healthStatus.services).map(([serviceName, status]) => (
                        <div key={serviceName} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                            <div className="flex items-center gap-3">
                                <div className={`w-3 h-3 rounded-full ${
                                    status === 'healthy' ? 'bg-green-500' : 'bg-red-500'
                                }`}></div>
                                <span className="font-medium text-slate-900 capitalize">{serviceName}</span>
                                <span className={`text-sm px-2 py-1 rounded-full ${
                                    status === 'healthy' 
                                        ? 'bg-green-100 text-green-800' 
                                        : 'bg-red-100 text-red-800'
                                }`}>
                                    {status === 'healthy' ? 'Activo' : 'Inactivo'}
                                </span>
                            </div>
                            <button
                                onClick={() => restartService(serviceName)}
                                className="flex items-center gap-1 text-blue-600 hover:text-blue-800 transition"
                            >
                                <RefreshCw size={14} />
                                Reiniciar
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Gestión de Credenciales */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200">
                <div className="p-6 border-b border-slate-200">
                    <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                        <Key size={20} />
                        Gestión de Credenciales
                    </h3>
                </div>
                <div className="p-6 space-y-4">
                    {Object.entries(credentials).map(([service, credInfo]) => (
                        <div key={service} className="border border-slate-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    {service === 'whatsapp' && <Send className="text-green-600" size={20} />}
                                    {service === 'resend' && <Mail className="text-purple-600" size={20} />}
                                    {service === 'cloudinary' && <Cloud className="text-blue-600" size={20} />}
                                    {service === 'database' && <Database className="text-slate-600" size={20} />}
                                    <span className="font-medium text-slate-900 capitalize">{service}</span>
                                </div>
                                <button className="text-blue-600 hover:text-blue-800 transition">
                                    <Settings size={16} />
                                </button>
                            </div>
                            <div className="space-y-2">
                                {credInfo.username && (
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-slate-600">Usuario:</span>
                                        <span className="text-sm font-mono bg-slate-100 px-2 py-1 rounded">
                                            {credInfo.username}
                                        </span>
                                    </div>
                                )}
                                {credInfo.apiKey && (
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-slate-600">API Key:</span>
                                        <span className="text-sm font-mono bg-slate-100 px-2 py-1 rounded">
                                            {credInfo.apiKey.substring(0, 8)}...
                                        </span>
                                    </div>
                                )}
                                {credInfo.status && (
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-slate-600">Estado:</span>
                                        <span className={`text-sm px-2 py-1 rounded-full ${
                                            credInfo.status === 'active' 
                                                ? 'bg-green-100 text-green-800' 
                                                : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                            {credInfo.status}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Mensaje de Error */}
            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                    <AlertCircle size={16} className="text-red-500 mt-0.5" />
                    <p className="text-sm text-red-700">{error}</p>
                </div>
            )}
        </div>
    );
};

export default ServiceManagement;
