import { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, Clock, Activity, Zap, AlertCircle } from 'lucide-react';

const ResourceHealthMonitor = ({ userId, serviceType }) => {
    const [poolStatus, setPoolStatus] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchPoolStatus = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/api/dispatch/pool-status/${serviceType}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setPoolStatus(data.status);
            }
        } catch (error) {
            console.error('Error fetching pool status:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPoolStatus();

        // Actualizar cada 10 segundos
        const interval = setInterval(fetchPoolStatus, 10000);
        return () => clearInterval(interval);
    }, [userId, serviceType]);

    const getServiceIcon = () => {
        switch (serviceType) {
            case 'whatsapp':
                return '📱';
            case 'cloudinary':
                return '☁️';
            case 'resend':
                return '📧';
            default:
                return '⚙️';
        }
    };

    const getHealthColor = (score) => {
        if (score >= 80) return 'green';
        if (score >= 60) return 'yellow';
        if (score >= 40) return 'orange';
        return 'red';
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'active':
                return 'green';
            case 'limit_reached':
                return 'red';
            case 'error':
                return 'red';
            default:
                return 'slate';
        }
    };

    const formatNextReset = (resetTime) => {
        if (!resetTime) return null;
        
        const now = new Date();
        const reset = new Date(resetTime);
        const diff = reset - now;
        
        if (diff <= 0) return 'Reseteando...';
        
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        
        return `Resetea en ${hours}h ${minutes}m`;
    };

    if (loading) {
        return (
            <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-3 text-slate-600">Cargando estado de salud...</span>
                </div>
            </div>
        );
    }

    if (!poolStatus) {
        return (
            <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="text-center py-8">
                    <AlertCircle className="mx-auto text-slate-400 mb-2" size={48} />
                    <p className="text-slate-600">No hay información disponible</p>
                </div>
            </div>
        );
    }

    const healthColor = getHealthColor(poolStatus.healthScore);
    const statusColor = getStatusColor(poolStatus.serviceType);

    return (
        <div className="bg-white rounded-xl p-6 shadow-sm">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                    <div className={`w-10 h-10 bg-${statusColor}-100 rounded-lg flex items-center justify-center mr-3`}>
                        <span className="text-lg">{getServiceIcon()}</span>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-slate-900 capitalize">{serviceType} Health Monitor</h3>
                        <p className="text-sm text-slate-600">Estado de salud del pool en tiempo real</p>
                    </div>
                </div>
                <div className="text-right">
                    <button
                        onClick={fetchPoolStatus}
                        className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"
                    >
                        <Activity size={16} />
                    </button>
                </div>
            </div>

            {/* Health Score */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className={`${healthColor}-50 border border-${healthColor}-200 rounded-lg p-4`}>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-700">Puntaje de Salud</p>
                            <p className="text-2xl font-bold text-slate-900">{poolStatus.healthScore}/100</p>
                        </div>
                        <div className={`w-12 h-12 bg-${healthColor}-100 rounded-full flex items-center justify-center`}>
                            {poolStatus.healthScore >= 80 ? (
                                <CheckCircle className={`text-${healthColor}-600`} size={24} />
                            ) : poolStatus.healthScore >= 60 ? (
                                <AlertTriangle className={`text-${healthColor}-600`} size={24} />
                            ) : (
                                <AlertCircle className={`text-${healthColor}-600`} size={24} />
                            )}
                        </div>
                    </div>
                    <p className={`text-sm text-${healthColor}-600 mt-2`}>
                        {poolStatus.healthScore >= 80 ? 'Salud Excelente' :
                         poolStatus.healthScore >= 60 ? 'Salud Regular' :
                         poolStatus.healthScore >= 40 ? 'Salud Crítica' : 'Sin Conexión'}
                    </p>
                </div>

                <div className="bg-slate-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-700">Pool Activo</p>
                            <p className="text-2xl font-bold text-slate-900">{poolStatus.activePool}</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                            <Zap className="text-blue-600" size={24} />
                        </div>
                    </div>
                    <p className="text-sm text-blue-600 mt-2">Recursos operativos</p>
                </div>

                <div className="bg-red-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-700">En Límite</p>
                            <p className="text-2xl font-bold text-red-600">{poolStatus.limitReached}</p>
                        </div>
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                            <AlertTriangle className="text-red-600" size={24} />
                        </div>
                    </div>
                    <p className="text-sm text-red-600 mt-2">Recursos pausados</p>
                </div>

                <div className="bg-slate-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-700">Total Pool</p>
                            <p className="text-2xl font-bold text-slate-900">{poolStatus.totalPool}</p>
                        </div>
                        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                            <Activity className="text-slate-600" size={24} />
                        </div>
                    </div>
                    <p className="text-sm text-slate-600 mt-2">Total de recursos</p>
                </div>
            </div>

            {/* Usage Statistics */}
            <div className="bg-slate-50 rounded-lg p-4 mb-6">
                <h4 className="text-md font-semibold text-slate-900 mb-4">Estadísticas de Uso</h4>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <p className="text-sm text-slate-600">Uso Diario Total</p>
                        <p className="text-lg font-bold text-slate-900">
                            {poolStatus.totalDailyUsage} / {poolStatus.totalDailyLimit}
                        </p>
                        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden mt-2">
                            <div
                                className="h-full bg-gradient-to-r from-blue-400 to-blue-600 transition-all duration-500"
                                style={{ width: `${Math.min((poolStatus.totalDailyUsage / poolStatus.totalDailyLimit) * 100, 100)}%` }}
                            ></div>
                        </div>
                    </div>
                    <div>
                        <p className="text-sm text-slate-600">Porcentaje de Uso</p>
                        <p className="text-lg font-bold text-slate-900">{poolStatus.usagePercentage}%</p>
                    </div>
                </div>
            </div>

            {/* Current Speed */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex items-center">
                    <Clock className="text-blue-600 mr-3" size={20} />
                    <div>
                        <p className="text-sm font-medium text-slate-700">Velocidad Actual</p>
                        <p className="text-lg font-bold text-blue-600">{poolStatus.currentSpeed}</p>
                        <p className="text-xs text-blue-600 mt-1">
                            (Potencia optimizada por tus {poolStatus.activePool} slots)
                        </p>
                    </div>
                </div>
            </div>

            {/* Next Reset */}
            {poolStatus.nextResetTime && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                    <div className="flex items-center">
                        <Clock className="text-orange-600 mr-3" size={20} />
                        <div>
                            <p className="text-sm font-medium text-slate-700">Próximo Reseteo</p>
                            <p className="text-lg font-bold text-orange-600">
                                {formatNextReset(poolStatus.nextResetTime)}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Real-time Last Used */}
            <div className="border-t border-slate-200 pt-4">
                <h4 className="text-md font-semibold text-slate-900 mb-4">Actividad Reciente</h4>
                <div className="text-sm text-slate-600">
                    <p>• El sistema está monitoreando el lastUsedAt de cada recurso para confirmar rotación correcta</p>
                    <p>• Los colores indican: Verde (uso bajo), Amarillo (60% del límite), Rojo (cerca del bloqueo)</p>
                    <p>• La rotación automática salta entre recursos para evitar sobrecarga</p>
                </div>
            </div>
        </div>
    );
};

export default ResourceHealthMonitor;
