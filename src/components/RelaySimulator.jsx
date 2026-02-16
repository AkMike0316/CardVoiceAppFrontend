import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Zap, Clock, AlertCircle, CheckCircle, Activity } from 'lucide-react';

const RelaySimulator = ({ userId, serviceType = 'whatsapp' }) => {
    const [isRunning, setIsRunning] = useState(false);
    const [isBlocked, setIsBlocked] = useState(false);
    const [currentInterval, setCurrentInterval] = useState(2);
    const [logs, setLogs] = useState([]);
    const [resourceStats, setResourceStats] = useState({});
    const [messageCount, setMessageCount] = useState(0);
    const [totalMessages, setTotalMessages] = useState(10);
    const logsEndRef = useRef(null);

    // Auto-scroll logs
    useEffect(() => {
        logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [logs]);

    // Fetch current pool status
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
                setResourceStats(data.status);
                setCurrentInterval(data.status.currentInterval || 2);
            }
        } catch (error) {
            console.error('Error fetching pool status:', error);
        }
    };

    useEffect(() => {
        fetchPoolStatus();
        const interval = setInterval(fetchPoolStatus, 5000);
        return () => clearInterval(interval);
    }, [serviceType]);

    const addLog = (message, type = 'info') => {
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = {
            id: Date.now() + Math.random(),
            timestamp,
            message,
            type
        };
        setLogs(prev => [...prev, logEntry]);
    };

    const simulateBurst = async () => {
        if (isRunning || isBlocked) return;

        setIsRunning(true);
        addLog(`🚀 Iniciando ráfaga de ${totalMessages} mensajes para ${serviceType.toUpperCase()}`, 'success');

        try {
            // Create test messages
            const messages = Array.from({ length: totalMessages }, (_, i) => 
                `Mensaje de prueba #${i + 1} - ${new Date().toISOString()}`
            );

            // Call DispatchCoordinator
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/api/dispatch/campaign`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    serviceType,
                    messages
                })
            });

            const result = await response.json();

            if (result.success) {
                addLog(`✅ Campaña iniciada: ${result.campaign.sentMessages}/${result.campaign.totalMessages} mensajes`, 'success');
                
                // Process results with real-time visualization
                for (let i = 0; i < result.results.length; i++) {
                    const msgResult = result.results[i];
                    const msgNumber = i + 1;
                    
                    setMessageCount(msgNumber);
                    
                    if (msgResult.status === 'sent') {
                        addLog(
                            `✅ Mensaje ${msgNumber}: Usando Slot ${msgResult.identifier} (Enviado)`,
                            'success'
                        );
                        
                        // Simulate cool-down visualization
                        if (i < result.results.length - 1) {
                            const interval = result.campaign.dynamicInterval;
                            addLog(
                                `⏳ Mensaje ${msgNumber + 1}: Esperando ${interval} segundos para siguiente envío...`,
                                'info'
                            );
                            
                            // Visual countdown
                            for (let s = interval; s > 0; s--) {
                                await new Promise(resolve => setTimeout(resolve, 1000));
                                if (s === 1) {
                                    addLog(`🔄 Listo para siguiente mensaje...`, 'info');
                                }
                            }
                        }
                    } else {
                        addLog(
                            `❌ Mensaje ${msgNumber}: Error - ${msgResult.error}`,
                            'error'
                        );
                    }
                }
                
                addLog(`🎯 Ráfaga completada: ${result.campaign.sentMessages} enviados, ${result.campaign.failedMessages} fallidos`, 'success');
                
            } else {
                addLog(`❌ Error al iniciar campaña: ${result.error}`, 'error');
            }

        } catch (error) {
            addLog(`❌ Error de conexión: ${error.message}`, 'error');
        } finally {
            setIsRunning(false);
            setMessageCount(0);
            // Refresh pool status
            await fetchPoolStatus();
        }
    };

    const resetLogs = () => {
        setLogs([]);
        setMessageCount(0);
        addLog(`🔄 Simulador reiniciado para ${serviceType.toUpperCase()}`, 'info');
    };

    const getLogIcon = (type) => {
        switch (type) {
            case 'success': return <CheckCircle className="text-green-500" size={16} />;
            case 'error': return <AlertCircle className="text-red-500" size={16} />;
            case 'warning': return <AlertCircle className="text-yellow-500" size={16} />;
            default: return <Activity className="text-blue-500" size={16} />;
        }
    };

    const getLogColor = (type) => {
        switch (type) {
            case 'success': return 'text-green-600 bg-green-50 border-green-200';
            case 'error': return 'text-red-600 bg-red-50 border-red-200';
            case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
            default: return 'text-blue-600 bg-blue-50 border-blue-200';
        }
    };

    return (
        <div className="bg-white rounded-xl p-6 shadow-sm">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                        <Zap className="text-purple-600" size={20} />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-slate-900">Simulador de Relevos</h3>
                        <p className="text-sm text-slate-600">Prueba la rotación automática de recursos</p>
                    </div>
                </div>
                <div className="flex items-center space-x-2">
                    <div className="text-sm text-slate-600">
                        Intervalo: <span className="font-bold text-purple-600">{currentInterval}s</span>
                    </div>
                </div>
            </div>

            {/* Control Panel */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-50 rounded-lg p-4">
                    <h4 className="text-md font-semibold text-slate-900 mb-3">Control de Simulación</h4>
                    
                    <div className="space-y-3">
                        <div>
                            <label className="text-sm text-slate-600">Número de mensajes:</label>
                            <input
                                type="number"
                                min="1"
                                max="50"
                                value={totalMessages}
                                onChange={(e) => setTotalMessages(parseInt(e.target.value) || 1)}
                                className="w-full mt-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                disabled={isRunning}
                            />
                        </div>

                        <div className="flex space-x-2">
                            <button
                                onClick={simulateBurst}
                                disabled={isRunning || isBlocked}
                                className={`flex-1 py-2 px-4 rounded-lg font-medium transition flex items-center justify-center ${
                                    isRunning || isBlocked
                                        ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                                        : 'bg-purple-600 text-white hover:bg-purple-700'
                                }`}
                            >
                                {isRunning ? (
                                    <>
                                        <Pause className="mr-2" size={16} />
                                        Ejecutando...
                                    </>
                                ) : isBlocked ? (
                                    <>
                                        <Clock className="mr-2" size={16} />
                                        Bloqueado...
                                    </>
                                ) : (
                                    <>
                                        <Play className="mr-2" size={16} />
                                        Simular Ráfaga ({totalMessages} msgs)
                                    </>
                                )}
                            </button>

                            <button
                                onClick={resetLogs}
                                disabled={isRunning}
                                className="py-2 px-4 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition font-medium flex items-center"
                            >
                                <RotateCcw className="mr-2" size={16} />
                                Reset
                            </button>
                        </div>
                    </div>
                </div>

                {/* Resource Stats */}
                <div className="bg-slate-50 rounded-lg p-4">
                    <h4 className="text-md font-semibold text-slate-900 mb-3">Estado del Pool</h4>
                    
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-sm text-slate-600">Pool Activo:</span>
                            <span className="text-sm font-bold text-slate-900">{resourceStats.activePool || 0}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-sm text-slate-600">Total Pool:</span>
                            <span className="text-sm font-bold text-slate-900">{resourceStats.totalPool || 0}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-sm text-slate-600">Uso Diario:</span>
                            <span className="text-sm font-bold text-slate-900">
                                {resourceStats.totalDailyUsage || 0} / {resourceStats.totalDailyLimit || 0}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-sm text-slate-600">Progreso:</span>
                            <span className="text-sm font-bold text-purple-600">
                                {resourceStats.usagePercentage || 0}%
                            </span>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-3">
                        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-purple-400 to-purple-600 transition-all duration-500"
                                style={{ width: `${Math.min(resourceStats.usagePercentage || 0, 100)}%` }}
                            ></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Message Counter */}
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center">
                        <Activity className="text-purple-600 mr-3" size={20} />
                        <div>
                            <p className="text-sm font-medium text-slate-700">Contador de Envíos</p>
                            <p className="text-lg font-bold text-purple-600">
                                {messageCount} / {totalMessages} mensajes
                            </p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-slate-600">Estado Actual</p>
                        <p className="text-sm font-bold text-purple-600">
                            {isRunning ? '🔄 Enviando...' : isBlocked ? '⏸️ Bloqueado' : '✅ Listo'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Real-time Logs */}
            <div className="bg-slate-900 rounded-lg p-4 h-96 overflow-y-auto">
                <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-green-400">Logs en Tiempo Real</h4>
                    <span className="text-xs text-slate-400">
                        {logs.length} entradas
                    </span>
                </div>
                
                <div className="space-y-2">
                    {logs.length === 0 ? (
                        <div className="text-center py-8 text-slate-500">
                            <Activity className="mx-auto mb-2" size={24} />
                            <p className="text-sm">Esperando actividad...</p>
                        </div>
                    ) : (
                        logs.map((log) => (
                            <div
                                key={log.id}
                                className={`flex items-start space-x-2 p-2 rounded border ${getLogColor(log.type)}`}
                            >
                                <div className="flex-shrink-0 mt-0.5">
                                    {getLogIcon(log.type)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm font-medium break-words">
                                            {log.message}
                                        </p>
                                        <span className="text-xs opacity-75 flex-shrink-0 ml-2">
                                            {log.timestamp}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                    <div ref={logsEndRef} />
                </div>
            </div>

            {/* Instructions */}
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="text-sm font-semibold text-blue-900 mb-2">📋 Instrucciones de Uso</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                    <li>• El simulador respeta los intervalos dinámicos: Math.max(2, 30 / activeSlots)</li>
                    <li>• Los mensajes se envían uno por uno con tiempos de espera reales</li>
                    <li>• El sistema rota automáticamente entre los recursos disponibles</li>
                    <li>• Los errores de rate limit simulan pausas automáticas</li>
                    <li>• El contador se actualiza en tiempo real sin refrescar la página</li>
                </ul>
            </div>
        </div>
    );
};

export default RelaySimulator;
