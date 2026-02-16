import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Smartphone, Cloud, Mail, Activity, AlertTriangle, CheckCircle, Plus, Settings } from 'lucide-react';
import PayPalOrderButton from '../components/PayPalOrderButton';

const ResourceDashboard = () => {
    const { user } = useAuth();
    const [resources, setResources] = useState([]);
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);

    useEffect(() => {
        if (user?.id) {
            loadUserData();
        }
    }, [user]);

    const loadUserData = async () => {
        try {
            const token = localStorage.getItem('token');

            // Cargar recursos del usuario
            const resourcesResponse = await fetch(`http://localhost:3000/api/resources/user/${user.id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const resourcesData = await resourcesResponse.json();
            setResources(resourcesData.resources || []);

            // Cargar slots del usuario
            const slotsResponse = await fetch(`http://localhost:3000/api/slots/user/${user.id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const slotsData = await slotsResponse.json();
            setSlots(slotsData.slots || []);

            // Cargar estadísticas
            const statsResponse = await fetch('http://localhost:3000/api/resources/stats', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const statsData = await statsResponse.json();
            setStats(statsData);

        } catch (error) {
            console.error('Error loading user data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Funciones de pago temporalmente desactivadas
    /*
    const handleSlotPurchased = (paymentData) => {
        alert(`✅ ${paymentData.product.name} pagado exitosamente!`);
        // Recargar slots del usuario
        loadUserData();
    };

    const handlePaymentError = (error) => {
        console.error('Payment error:', error);
        alert(`❌ Error en el pago: ${error}`);
    };
    */

    const getStatusColor = (status) => {
        switch (status) {
            case 'active': return 'text-green-600 bg-green-100';
            case 'error': return 'text-red-600 bg-red-100';
            case 'limit_reached': return 'text-yellow-600 bg-yellow-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'active': return <CheckCircle size={16} />;
            case 'error': return <AlertTriangle size={16} />;
            case 'limit_reached': return <AlertTriangle size={16} />;
            default: return <Activity size={16} />;
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">
                        Mi Centro de Recursos
                    </h1>
                    <p className="text-slate-600">
                        Gestiona tus recursos adicionales y monitorea su rendimiento
                    </p>
                </div>

                {/* Stats Overview */}
                {stats && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <div className="flex items-center gap-3">
                                <Activity className="text-blue-500" size={24} />
                                <div>
                                    <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
                                    <p className="text-sm text-slate-600">Recursos Totales</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <div className="flex items-center gap-3">
                                <CheckCircle className="text-green-500" size={24} />
                                <div>
                                    <p className="text-2xl font-bold text-slate-900">{stats.active}</p>
                                    <p className="text-sm text-slate-600">Activos</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <div className="flex items-center gap-3">
                                <AlertTriangle className="text-yellow-500" size={24} />
                                <div>
                                    <p className="text-2xl font-bold text-slate-900">{stats.error}</p>
                                    <p className="text-sm text-slate-600">Con Errores</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <div className="flex items-center gap-3">
                                <Settings className="text-purple-500" size={24} />
                                <div>
                                    <p className="text-2xl font-bold text-slate-900">{stats.healthScore}%</p>
                                    <p className="text-sm text-slate-600">Salud del Sistema</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Current Resources */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    {/* Active Resources */}
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-slate-200">
                            <h2 className="text-xl font-semibold text-slate-900 mb-4">Mis Recursos Activos</h2>
                        </div>
                        <div className="p-6">
                            {resources.length === 0 ? (
                                <div className="text-center py-8">
                                    <Cloud className="mx-auto text-slate-400 mb-4" size={48} />
                                    <p className="text-slate-600">No tienes recursos activos</p>
                                    <p className="text-sm text-slate-500">Compra slots adicionales para expandir tu capacidad</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {resources.map((resource, index) => (
                                        <div key={index} className="border border-slate-200 rounded-lg p-4">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    {resource.serviceType === 'telegram' && <Send className="text-green-600" size={20} />}
                                                    {resource.serviceType === 'cloudinary' && <Cloud className="text-blue-600" size={20} />}
                                                    {resource.serviceType === 'resend' && <Mail className="text-purple-600" size={20} />}
                                                    <span className="font-medium text-slate-900">{resource.identifier}</span>
                                                </div>
                                                <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(resource.status)}`}>
                                                    {resource.status.toUpperCase()}
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4 text-sm">
                                                <div>
                                                    <span className="text-slate-500">Uso hoy:</span>
                                                    <span className="font-medium">{resource.dailyUsageCount}/{resource.dailyLimit}</span>
                                                </div>
                                                <div>
                                                    <span className="text-slate-500">Estado:</span>
                                                    <div className="flex items-center gap-1">
                                                        {getStatusIcon(resource.status)}
                                                        <span className="capitalize">{resource.status}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Purchased Slots */}
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-slate-200">
                            <h2 className="text-xl font-semibold text-slate-900 mb-4">Slots Comprados</h2>
                        </div>
                        <div className="p-6">
                            {slots.length === 0 ? (
                                <div className="text-center py-8">
                                    <Plus className="mx-auto text-slate-400 mb-4" size={48} />
                                    <p className="text-slate-600">No has comprado slots adicionales</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {slots.map((slot, index) => (
                                        <div key={index} className="border border-slate-200 rounded-lg p-4">
                                            <div className="flex items-center justify-between mb-2">
                                                <div>
                                                    <h3 className="font-medium text-slate-900">{slot.slotName}</h3>
                                                    <p className="text-sm text-slate-500">{slot.slotType}</p>
                                                </div>
                                                <div className={`px-2 py-1 rounded-full text-xs font-medium ${slot.status === 'active' ? 'bg-green-100 text-green-600' :
                                                    slot.status === 'paid' ? 'bg-blue-100 text-blue-600' :
                                                        'bg-yellow-100 text-yellow-600'
                                                    }`}>
                                                    {slot.status.toUpperCase()}
                                                </div>
                                            </div>
                                            <div className="text-sm text-slate-600">
                                                <p>Precio: ${slot.price}</p>
                                                {slot.purchasedAt && (
                                                    <p>Comprado: {new Date(slot.purchasedAt).toLocaleDateString()}</p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Available Slots */}
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-900 mb-6">Mejorar mi Potencia</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white rounded-xl p-6 border border-slate-200">
                            <h3 className="text-lg font-semibold text-slate-900 mb-4">Comprar Slots Adicionales</h3>
                            <p className="text-slate-600 mb-6">Expande tu capacidad con más slots de servicios.</p>

                            <div className="space-y-4">
                                <button
                                    disabled
                                    className="w-full py-3 rounded-lg font-semibold bg-slate-400 text-white opacity-50 cursor-not-allowed grayscale"
                                    title="El sistema de pagos automáticos se activará en la próxima actualización. Contacte al administrador para cambios de plan manuales."
                                >
                                    Disponible próximamente
                                </button>
                                <button
                                    disabled
                                    className="w-full py-3 rounded-lg font-semibold bg-slate-400 text-white opacity-50 cursor-not-allowed grayscale"
                                    title="El sistema de pagos automáticos se activará en la próxima actualización. Contacte al administrador para cambios de plan manuales."
                                >
                                    Disponible próximamente
                                </button>
                                <button
                                    disabled
                                    className="w-full py-3 rounded-lg font-semibold bg-slate-400 text-white opacity-50 cursor-not-allowed grayscale"
                                    title="El sistema de pagos automáticos se activará en la próxima actualización. Contacte al administrador para cambios de plan manuales."
                                >
                                    Disponible próximamente
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResourceDashboard;
