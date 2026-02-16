import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Zap, Clock, AlertCircle, CheckCircle, Activity, Wifi, WifiOff, RefreshCw } from 'lucide-react';

const ExpandedRelayDashboard = ({ userId }) => {
    const [selectedService, setSelectedService] = useState('whatsapp');
    const [isRunning, setIsRunning] = useState(false);
    const [logs, setLogs] = useState([]);
    const [slots, setSlots] = useState([]);
    const [currentInterval, setCurrentInterval] = useState(6);
    const [messageCount, setMessageCount] = useState(0);
    const [totalMessages, setTotalMessages] = useState(10);
    const [activeSlotIndex, setActiveSlotIndex] = useState(-1);
    const [slotCooldowns, setSlotCooldowns] = useState({});
    const logsEndRef = useRef(null);

    // Service configurations
    const serviceConfigs = {
        whatsapp: {
            name: 'WhatsApp',
            icon: '📱',
            color: 'green',
            baseInterval: 30,
            expectedInterval: 6, // 30s / 5 slots
            description: 'Mensajes cada 6 segundos'
        },
        resend: {
            name: 'Email',
            icon: '📧',
            color: 'purple',
            baseInterval: 10,
            expectedInterval: 2, // 10s / 5 slots
            description: 'Mensajes cada 2 segundos'
        },
        cloudinary: {
            name: 'Cloudinary',
            icon: '☁️',
            color: 'blue',
            baseInterval: 5,
            expectedInterval: 1, // 5s / 5 slots
            description: 'Subidas cada 1 segundo'
        }
    };

    // Auto-scroll logs
    useEffect(() => {
        logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [logs]);

    // Initialize slots for selected service
    useEffect(() => {
        const config = serviceConfigs[selectedService];
        const newSlots = Array.from({ length: 5 }, (_, i) => ({
            id: i + 1,
            identifier: getSlotIdentifier(selectedService, i + 1),
            status: 'ready', // ready, sending, cooldown, error
            usageCount: 0,
            lastUsed: null,
            cooldownUntil: null
        }));
        
        setSlots(newSlots);
        setCurrentInterval(config.expectedInterval);
        setSlotCooldowns({});
        setActiveSlotIndex(-1);
        
        addLog(`🔄 Servicio cambiado a ${config.name} (${config.description})`, 'info');
    }, [selectedService]);

    const getSlotIdentifier = (service, slotNumber) => {
        const patterns = {
            whatsapp: `+123456789${slotNumber}`,
            resend: `test${String(slotNumber).padStart(2, '0')}@voicecard.app`,
            cloudinary: `CLOUD_NAME_${String(slotNumber).padStart(2, '0')}`
        };
        return patterns[service] || `SLOT_${slotNumber}`;
    };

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

    const updateSlotStatus = (slotIndex, status, additionalData = {}) => {
        setSlots(prev => prev.map((slot, i) => 
            i === slotIndex 
                ? { ...slot, status, ...additionalData, lastUsed: new Date() }
                : slot
        ));
    };

    const setSlotCooldown = (slotIndex, duration) => {
        const cooldownUntil = new Date(Date.now() + (duration * 1000));
        setSlotCooldowns(prev => ({ ...prev, [slotIndex]: cooldownUntil }));
        updateSlotStatus(slotIndex, 'cooldown', { cooldownUntil });
        
        // Remove cooldown after duration
        setTimeout(() => {
            setSlotCooldowns(prev => {
                const newCooldowns = { ...prev };
                delete newCooldowns[slotIndex];
                return newCooldowns;
            });
            updateSlotStatus(slotIndex, 'ready');
        }, duration * 1000);
    };

    const simulateRelayBurst = async () => {
        if (isRunning) return;

        setIsRunning(true);
        setMessageCount(0);
        const config = serviceConfigs[selectedService];
        
        addLog(`🚀 Iniciando ráfaga de ${totalMessages} mensajes para ${config.name}`, 'success');
        addLog(`⏱️ Intervalo calculado: ${config.baseInterval}s / 5 slots = ${config.expectedInterval}s por mensaje`, 'info');

        try {
            for (let i = 0; i < totalMessages; i++) {
                const msgNumber = i + 1;
                setMessageCount(msgNumber);

                // Find next available slot
                const availableSlotIndex = findNextAvailableSlot();
                
                if (availableSlotIndex === -1) {
                    addLog(`⏳ Todos los slots ocupados... Esperando ${currentInterval} segundos...`, 'warning');
                    await new Promise(resolve => setTimeout(resolve, currentInterval * 1000));
                    i--; // Retry this message
                    continue;
                }

                // Use the slot
                const slot = slots[availableSlotIndex];
                setActiveSlotIndex(availableSlotIndex);
                updateSlotStatus(availableSlotIndex, 'sending');
                
                addLog(`[RELEVO] Slot ${slot.id} (${slot.identifier}) usado. Siguiente disponible en ${currentInterval}s.`, 'success');
                
                // Simulate message sending
                await new Promise(resolve => setTimeout(resolve, 500)); // Simulate send time
                
                // Update usage
                updateSlotStatus(availableSlotIndex, 'ready', { 
                    usageCount: slot.usageCount + 1 
                });
                
                // Set cooldown
                setSlotCooldown(availableSlotIndex, currentInterval);
                
                addLog(`✅ Mensaje ${msgNumber}: Enviado via Slot ${slot.id} (${slot.identifier})`, 'success');
                
                // Wait for next message
                if (i < totalMessages - 1) {
                    addLog(`⏳ Esperando ${currentInterval} segundos para siguiente mensaje...`, 'info');
                    await new Promise(resolve => setTimeout(resolve, currentInterval * 1000));
                }
                
                setActiveSlotIndex(-1);
            }
            
            addLog(`🎯 Ráfaga completada: ${totalMessages} mensajes enviados`, 'success');
            
        } catch (error) {
            addLog(`❌ Error en ráfaga: ${error.message}`, 'error');
        } finally {
            setIsRunning(false);
            setMessageCount(0);
            setActiveSlotIndex(-1);
        }
    };

    const findNextAvailableSlot = () => {
        for (let i = 0; i < slots.length; i++) {
            if (slots[i].status === 'ready' && !slotCooldowns[i]) {
                return i;
            }
        }
        return -1;
    };

    const resetSimulation = () => {
        setLogs([]);
        setMessageCount(0);
        setActiveSlotIndex(-1);
        setSlotCooldowns({});
        
        // Reset all slots
        setSlots(prev => prev.map(slot => ({
            ...slot,
            status: 'ready',
            usageCount: 0,
            lastUsed: null,
            cooldownUntil: null
        })));
        
        addLog(`🔄 Simulador reiniciado para ${serviceConfigs[selectedService].name}`, 'info');
    };

    const getSlotIcon = (status) => {
        switch (status) {
            case 'sending': return <Zap className="text-yellow-500 animate-pulse" size={16} />;
            case 'cooldown': return <Clock className="text-orange-500" size={16} />;
            case 'error': return <AlertCircle className="text-red-500" size={16} />;
            default: return <CheckCircle className="text-green-500" size={16} />;
        }
    };

    const getSlotColor = (status, isActive) => {
        if (isActive) return 'border-yellow-400 bg-yellow-50';
        switch (status) {
            case 'sending': return 'border-yellow-400 bg-yellow-50';
            case 'cooldown': return 'border-orange-400 bg-orange-50';
            case 'error': return 'border-red-400 bg-red-50';
            default: return 'border-green-400 bg-green-50';
        }
    };

    const config = serviceConfigs[selectedService];

    return (
        <div className="bg-white rounded-xl p-6 shadow-sm">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                    <div className={`w-10 h-10 bg-${config.color}-100 rounded-lg flex items-center justify-center mr-3`}>
                        <span className="text-lg">{config.icon}</span>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-slate-900">Dashboard de Relevos Expandido</h3>
                        <p className="text-sm text-slate-600">5 slots lado a lado - {config.description}</p>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-sm text-slate-600">Intervalo Actual</div>
                    <div className="text-2xl font-bold text-purple-600">{currentInterval}s</div>
                </div>
            </div>

            {/* Service Selector */}
            <div className="grid grid-cols-3 gap-4 mb-6">
                {Object.entries(serviceConfigs).map(([key, service]) => (
                    <button
                        key={key}
                        onClick={() => setSelectedService(key)}
                        disabled={isRunning}
                        className={`p-4 rounded-lg border-2 transition-all ${
                            selectedService === key
                                ? `border-${service.color}-500 bg-${service.color}-50`
                                : 'border-slate-200 hover:border-slate-300'
                        } ${isRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        <div className="text-2xl mb-2">{service.icon}</div>
                        <div className="font-semibold text-slate-900">{service.name}</div>
                        <div className="text-sm text-slate-600">{service.description}</div>
                        <div className="text-xs text-slate-500 mt-1">{service.baseInterval}s / 5 slots</div>
                    </button>
                ))}
            </div>

            {/* Slots Grid */}
            <div className="mb-6">
                <h4 className="text-md font-semibold text-slate-900 mb-3">Slots de {config.name}</h4>
                <div className="grid grid-cols-5 gap-3">
                    {slots.map((slot, index) => (
                        <div
                            key={slot.id}
                            className={`border-2 rounded-lg p-3 transition-all ${getSlotColor(slot.status, index === activeSlotIndex)}`}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-bold text-slate-900">Slot {slot.id}</span>
                                {getSlotIcon(slot.status)}
                            </div>
                            
                            <div className="text-xs text-slate-600 mb-1 truncate" title={slot.identifier}>
                                {slot.identifier}
                            </div>
                            
                            <div className="text-xs text-slate-500">
                                Uso: {slot.usageCount}
                            </div>
                            
                            {slotCooldowns[index] && (
                                <div className="text-xs text-orange-600 mt-1">
                                    Enfriando...
                                </div>
                            )}
                            
                            {index === activeSlotIndex && (
                                <div className="text-xs text-yellow-600 font-semibold mt-1">
                                    ACTIVO
                                </div>
                            )}
                        </div>
                    ))}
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
                                onClick={simulateRelayBurst}
                                disabled={isRunning}
                                className={`flex-1 py-2 px-4 rounded-lg font-medium transition flex items-center justify-center ${
                                    isRunning
                                        ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                                        : 'bg-purple-600 text-white hover:bg-purple-700'
                                }`}
                            >
                                {isRunning ? (
                                    <>
                                        <Pause className="mr-2" size={16} />
                                        Ejecutando...
                                    </>
                                ) : (
                                    <>
                                        <Play className="mr-2" size={16} />
                                        Disparar {totalMessages}
                                    </>
                                )}
                            </button>

                            <button
                                onClick={resetSimulation}
                                disabled={isRunning}
                                className="py-2 px-4 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition font-medium flex items-center"
                            >
                                <RotateCcw className="mr-2" size={16} />
                                Reset
                            </button>
                        </div>
                    </div>
                </div>

                {/* Statistics */}
                <div className="bg-slate-50 rounded-lg p-4">
                    <h4 className="text-md font-semibold text-slate-900 mb-3">Estadísticas</h4>
                    
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-sm text-slate-600">Mensajes Enviados:</span>
                            <span className="text-sm font-bold text-slate-900">{messageCount} / {totalMessages}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-sm text-slate-600">Slots Listos:</span>
                            <span className="text-sm font-bold text-green-600">
                                {slots.filter(s => s.status === 'ready').length}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-sm text-slate-600">Slots Enfriando:</span>
                            <span className="text-sm font-bold text-orange-600">
                                {Object.keys(slotCooldowns).length}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-sm text-slate-600">Intervalo:</span>
                            <span className="text-sm font-bold text-purple-600">{currentInterval}s</span>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-3">
                        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-purple-400 to-purple-600 transition-all duration-500"
                                style={{ width: `${(messageCount / totalMessages) * 100}%` }}
                            ></div>
                        </div>
                        <div className="text-xs text-slate-500 mt-1 text-center">
                            {Math.round((messageCount / totalMessages) * 100)}% completado
                        </div>
                    </div>
                </div>
            </div>

            {/* Real-time Logs */}
            <div className="bg-slate-900 rounded-lg p-4 h-96 overflow-y-auto">
                <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-green-400">Logs de Relevos</h4>
                    <span className="text-xs text-slate-400">
                        {logs.length} entradas
                    </span>
                </div>
                
                <div className="space-y-2">
                    {logs.length === 0 ? (
                        <div className="text-center py-8 text-slate-500">
                            <Activity className="mx-auto mb-2" size={24} />
                            <p className="text-sm">Esperando actividad de relevos...</p>
                        </div>
                    ) : (
                        logs.map((log) => (
                            <div
                                key={log.id}
                                className={`flex items-start space-x-2 p-2 rounded border ${
                                    log.type === 'success' ? 'text-green-600 bg-green-50 border-green-200' :
                                    log.type === 'error' ? 'text-red-600 bg-red-50 border-red-200' :
                                    log.type === 'warning' ? 'text-yellow-600 bg-yellow-50 border-yellow-200' :
                                    'text-blue-600 bg-blue-50 border-blue-200'
                                }`}
                            >
                                <div className="flex-shrink-0 mt-0.5">
                                    {log.type === 'success' ? <CheckCircle size={14} /> :
                                     log.type === 'error' ? <AlertCircle size={14} /> :
                                     log.type === 'warning' ? <AlertCircle size={14} /> :
                                     <Activity size={14} />}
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
        </div>
    );
};

export default ExpandedRelayDashboard;
