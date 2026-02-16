import { useState, useEffect } from 'react';
import { BarChart3, Users, Activity, Clock, Zap } from 'lucide-react';

const ResourcePoolMonitor = ({ userId, serviceType }) => {
    const [poolStats, setPoolStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshInterval, setRefreshInterval] = useState(5000); // 5 segundos por defecto

    const fetchPoolStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/api/smart-resources/stats/${serviceType}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setPoolStats(data.stats);
            }
        } catch (error) {
            console.error('Error fetching pool stats:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPoolStats();

        // Configurar actualización automática
        const interval = setInterval(fetchPoolStats, refreshInterval);
        return () => clearInterval(interval);
    }, [userId, serviceType, refreshInterval]);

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

    const getServiceColor = () => {
        switch (serviceType) {
            case 'whatsapp':
                return 'green';
            case 'cloudinary':
                return 'blue';
            case 'resend':
                return 'purple';
            default:
                return 'slate';
        }
    };

    const getUsageColor = (percentage) => {
        if (percentage >= 90) return 'red';
        if (percentage >= 70) return 'orange';
        if (percentage >= 50) return 'yellow';
        return 'green';
    };

    const formatTime = (seconds) => {
        if (seconds === 0) return 'Disponible';
        if (seconds < 60) return `${seconds}s`;
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
        return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
    };

    if (loading) {
        return (
            <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-3 text-slate-600">Cargando estadísticas...</span>
                </div>
            </div>
        );
    }

    if (!poolStats) {
        return (
            <div className="bg-white rounded-xl p-6 shadow-sm">
                <div className="text-center py-8">
                    <Activity className="mx-auto text-slate-400 mb-2" size={48} />
                    <p className="text-slate-600">No hay estadísticas disponibles</p>
                </div>
            </div>
        );
    }

    const serviceColor = getServiceColor();
    const usageColor = getUsageColor(poolStats.usagePercentage);

    return (
        <div className="bg-white rounded-xl p-6 shadow-sm">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                    <div className={`w-10 h-10 bg-${serviceColor}-100 rounded-lg flex items-center justify-center mr-3`}>
                        <span className="text-lg">{getServiceIcon()}</span>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-slate-900 capitalize">{serviceType} Pool</h3>
                        <p className="text-sm text-slate-600">Monitor en tiempo real</p>
                    </div>
                </div>
                <div className="flex items-center space-x-2">
                    <select
                        value={refreshInterval}
                        onChange={(e) => setRefreshInterval(Number(e.target.value))}
                        className="text-sm border border-slate-300 rounded px-2 py-1"
                    >
                        <option value={1000}>1s</option>
                        <option value={5000}>5s</option>
                        <option value={10000}>10s</option>
                        <option value={30000}>30s</option>
                    </select>
                    <button
                        onClick={fetchPoolStats}
                        className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"
                    >
                        <Activity size={16} />
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-slate-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <Users className="text-slate-600" size={20} />
                        <span className="text-2xl font-bold text-slate-900">{poolStats.totalPool}</span>
                    </div>
                    <p className="text-sm text-slate-600 mt-2">Total Pool</p>
                </div>

                <div className="bg-green-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <Zap className="text-green-600" size={20} />
                        <span className="text-2xl font-bold text-green-600">{poolStats.activePool}</span>
                    </div>
                    <p className="text-sm text-green-600 mt-2">Activos</p>
                </div>

                <div className="bg-red-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <BarChart3 className="text-red-600" size={20} />
                        <span className="text-2xl font-bold text-red-600">{poolStats.limitReached}</span>
                    </div>
                    <p className="text-sm text-red-600 mt-2">Límite Alcanzado</p>
                </div>

                <div className="bg-blue-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <Activity className="text-blue-600" size={20} />
                        <span className="text-2xl font-bold text-blue-600">{poolStats.usagePercentage}%</span>
                    </div>
                    <p className="text-sm text-blue-600 mt-2">Uso Diario</p>
                </div>
            </div>

            {/* Usage Progress Bar */}
            <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-600">Uso Diario del Pool</span>
                    <span className="text-slate-900 font-medium">
                        {poolStats.totalDailyUsage} / {poolStats.totalDailyLimit}
                    </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-4 overflow-hidden">
                    <div
                        className={`h-full bg-gradient-to-r from-${usageColor}-400 to-${usageColor}-600 transition-all duration-500`}
                        style={{ width: `${Math.min(poolStats.usagePercentage, 100)}%` }}
                    ></div>
                </div>
            </div>

            {/* Next Available Resource */}
            {poolStats.nextAvailable && (
                <div className={`bg-${serviceColor}-50 border border-${serviceColor}-200 rounded-lg p-4 mb-6`}>
                    <div className="flex items-center">
                        <Clock className={`text-${serviceColor}-600 mr-3`} size={20} />
                        <div>
                            <p className="text-sm font-medium text-slate-700">Próximo Disponible</p>
                            <p className="text-lg font-bold text-slate-900">
                                {poolStats.nextAvailable.identifier}
                            </p>
                            <p className={`text-sm text-${serviceColor}-600`}>
                                Espera: {formatTime(poolStats.nextAvailable.waitTime)}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Detailed Usage Breakdown */}
            <div className="border-t border-slate-200 pt-4">
                <h4 className="text-md font-semibold text-slate-900 mb-4">Detalles del Pool</h4>
                <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                        <span className="text-sm text-slate-600">Límite Diario Total</span>
                        <span className="text-sm font-medium text-slate-900">{poolStats.totalDailyLimit}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                        <span className="text-sm text-slate-600">Uso Diario Actual</span>
                        <span className="text-sm font-medium text-slate-900">{poolStats.totalDailyUsage}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                        <span className="text-sm text-slate-600">Restante del Día</span>
                        <span className={`text-sm font-bold text-${usageColor}-600`}>
                            {poolStats.totalDailyLimit - poolStats.totalDailyUsage}
                        </span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                        <span className="text-sm text-slate-600">Eficiencia del Pool</span>
                        <span className={`text-sm font-bold text-${usageColor}-600`}>
                            {poolStats.totalPool > 0 ? Math.round((poolStats.activePool / poolStats.totalPool) * 100) : 0}%
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResourcePoolMonitor;
