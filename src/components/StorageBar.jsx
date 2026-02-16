import { useState, useEffect } from 'react';
import { HardDrive, AlertTriangle, AlertCircle } from 'lucide-react';

const StorageBar = ({ isAdmin = false }) => {
    const [storageData, setStorageData] = useState({
        used: 0,
        total: 100, // Default 100MB
        percentage: 0,
        status: 'normal'
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStorageData();
        // Check storage every 30 seconds
        const interval = setInterval(fetchStorageData, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchStorageData = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/storage/status`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                const data = await response.json();
                setStorageData(data);
                
                // Send critical alert if needed
                if (data.percentage >= 90 && data.status === 'critical') {
                    sendCriticalAlert(data);
                }
            }
        } catch (error) {
            console.error('Error fetching storage data:', error);
        } finally {
            setLoading(false);
        }
    };

    const sendCriticalAlert = async (storageInfo) => {
        try {
            const token = localStorage.getItem('token');
            await fetch(`${import.meta.env.VITE_API_URL}/api/telegram/critical-alert`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    message: `⚠️ AVISO DEL SISTEMA: El almacenamiento está al ${storageInfo.percentage.toFixed(1)}%. Espacio crítico.`
                })
            });
        } catch (error) {
            console.error('Error sending critical alert:', error);
        }
    };

    const getBarColor = () => {
        if (storageData.percentage >= 90) return 'bg-red-500 animate-pulse';
        if (storageData.percentage >= 70) return 'bg-orange-500';
        return 'bg-blue-500';
    };

    const getStatusIcon = () => {
        if (storageData.percentage >= 90) return <AlertCircle size={16} className="text-red-500" />;
        if (storageData.percentage >= 70) return <AlertTriangle size={16} className="text-orange-500" />;
        return <HardDrive size={16} className="text-blue-500" />;
    };

    const getStatusText = () => {
        if (storageData.percentage >= 90) return 'Crítico';
        if (storageData.percentage >= 70) return 'Advertencia';
        return 'Normal';
    };

    if (loading) {
        return (
            <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-200">
                <div className="animate-pulse">
                    <div className="h-4 bg-slate-200 rounded w-1/4 mb-2"></div>
                    <div className="h-2 bg-slate-200 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    {getStatusIcon()}
                    <h3 className="text-sm font-semibold text-slate-700">
                        Almacenamiento {isAdmin ? 'del Servidor' : 'Personal'}
                    </h3>
                </div>
                <span className={`text-xs font-medium ${
                    storageData.percentage >= 90 ? 'text-red-600' :
                    storageData.percentage >= 70 ? 'text-orange-600' :
                    'text-blue-600'
                }`}>
                    {getStatusText()}
                </span>
            </div>
            
            <div className="space-y-2">
                <div className="flex justify-between text-xs text-slate-600">
                    <span>{(storageData.used || 0).toFixed(2)} MB usados</span>
                    <span>{(storageData.total || 0).toFixed(2)} MB totales</span>
                </div>
                
                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div 
                        className={`h-full transition-all duration-500 ${getBarColor()}`}
                        style={{ width: `${Math.min(storageData.percentage || 0, 100)}%` }}
                    ></div>
                </div>
                
                <div className="text-center">
                    <span className={`text-lg font-bold ${
                        (storageData.percentage || 0) >= 90 ? 'text-red-600' :
                        (storageData.percentage || 0) >= 70 ? 'text-orange-600' :
                        'text-blue-600'
                    }`}>
                        {(storageData.percentage || 0).toFixed(1)}%
                    </span>
                </div>
            </div>
            
            {storageData.percentage >= 70 && (
                <div className={`mt-3 p-2 rounded-lg text-xs ${
                    storageData.percentage >= 90 ? 'bg-red-50 text-red-700' :
                    'bg-orange-50 text-orange-700'
                }`}>
                    {storageData.percentage >= 90 
                        ? '⚠️ Espacio crítico. Se recomienda liberar espacio inmediatamente.'
                        : '⚠️ Espacio limitado. Considere eliminar archivos antiguos.'
                    }
                </div>
            )}
        </div>
    );
};

export default StorageBar;
