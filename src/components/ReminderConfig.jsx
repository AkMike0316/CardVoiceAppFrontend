import { useState, useEffect } from 'react';
import { X, Bell, Clock, Calendar, Check, AlertCircle, Send, User } from 'lucide-react';

const ReminderConfig = ({ isOpen, onClose, user, userCards }) => {
    // Dynamic start time based on current time
    const getCurrentTime = () => {
        const now = new Date();
        return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    };

    // Cargar configuración existente del backend
    useEffect(() => {
        if (isOpen) {
            fetchCurrentConfig();
            // Establecer hora actual al abrir
            setConfig(prev => ({
                ...prev,
                startTime: getCurrentTime()
            }));
        }
    }, [isOpen]);

    const [config, setConfig] = useState({
        telegramUsername: '', // Se cargará desde backend
        selectedCards: [],
        intervalMinutes: user?.role === 'admin' ? 15 : 60,
        repetitions: 1, // Permite empezar desde 1
        startTime: getCurrentTime(), // Hora actual del sistema
        isActive: false
    });
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [currentConfig, setCurrentConfig] = useState(null);
    const [isEditingChatId, setIsEditingChatId] = useState(false);

    const API_URL = import.meta.env.VITE_API_URL;

    // Validación dinámica basada en ventana de tiempo total
    const tiempoTotal = config.intervalMinutes * config.repetitions;
    const isTimeWindowSafe = tiempoTotal >= 12; // Mínimo 12 minutos de ventana total (más flexible)
    const isRecommendedWindow = tiempoTotal >= 45; // Sugerencia de 45 minutos
    
    // Validación silenciosa: botón deshabilitado si hay menos de 3 tarjetas o ventana de tiempo insegura
    const isSubmitDisabled = config.selectedCards.length < 3 || !isTimeWindowSafe || loading;
    
    // Protección anti-ban: si hay más de 10 tarjetas, forzar intervalo mínimo de 30 minutos
    const getMinInterval = () => {
        if (config.selectedCards.length > 10) {
            return 30;
        }
        return 1; // Permitir desde 1 minuto, pero la validación total lo controlará
    };
    
    const minInterval = getMinInterval();

    // Cargar configuración existente
    const fetchCurrentConfig = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('No hay sesión activa');
                return;
            }

            const response = await fetch(`${API_URL}/api/reminders/config`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                if (data.data && data.data.length > 0) {
                    // Cargar primera configuración como principal
                    const firstConfig = data.data[0];
                    const hasChatId = !!(firstConfig.telegramAccount || firstConfig.chatId);
                    setConfig({
                        telegramUsername: firstConfig.telegramAccount || firstConfig.chatId || '',
                        selectedCards: firstConfig.selectedCards || [],
                        intervalMinutes: firstConfig.intervalMinutes || (user?.role === 'admin' ? 15 : 15),
                        repetitions: firstConfig.repetitions || 1,
                        startTime: firstConfig.reminderTime || getCurrentTime(),
                        isActive: firstConfig.isActive || false
                    });
                    setCurrentConfig(data.data); // Guardar todas las configuraciones
                    setIsEditingChatId(false);
                }
            } else {
                const errorData = await response.json();
                console.error('Error loading config:', errorData);
            }
        } catch (error) {
            console.error('Error al cargar configuración:', error);
            setError('Error de conexión al cargar configuración');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Alerta de confirmación antes de guardar
        const confirmMessage = `¿Estás seguro de que deseas programar este recordatorio para el Chat ID ${config.telegramUsername} a las ${config.startTime}?`;
        const confirmed = window.confirm(confirmMessage);
        
        if (!confirmed) {
            return; // Usuario canceló
        }
        
        setLoading(true);
        setError('');
        setSuccess('');

        // Validaciones básicas sin mostrar errores
        if (!config.telegramUsername) {
            setLoading(false);
            return;
        }

        if (config.selectedCards.length === 0) {
            setLoading(false);
            return;
        }

        // Validación de ventana de tiempo total (sin error message)
        if (!isTimeWindowSafe) {
            setLoading(false);
            return;
        }

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('No hay sesión activa');
                setLoading(false);
                return;
            }

            // Map frontend config to backend expected fields
            const backendConfig = {
                intervalMinutes: config.intervalMinutes,
                repetitions: config.repetitions,
                selectedCards: config.selectedCards,
                telegramAccount: config.telegramUsername,
                reminderTime: config.startTime,
                chatId: config.telegramUsername, // Usar el valor del campo
                useServerCredentials: config.isActive
            };
            
            console.log('🔍 Payload a enviar:', JSON.stringify(backendConfig, null, 2));

            const response = await fetch(`${API_URL}/api/reminders/config`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(backendConfig)
            });

            const data = await response.json();
            
            if (data.success) {
                setSuccess('✅ Recordatorio configurado exitosamente');
                setCurrentConfig(backendConfig);
                // Esperar confirmación visual antes de cerrar
                setTimeout(() => {
                    onClose();
                }, 2000);
            } else {
                setError(`❌ ${data.error || 'Error al guardar configuración'}`);
            }
        } catch (error) {
            setError('❌ Error de conexión al guardar configuración');
        } finally {
            setLoading(false);
        }
    };


    const toggleCardSelection = (cardId) => {
        setConfig(prev => ({
            ...prev,
            selectedCards: prev.selectedCards.includes(cardId)
                ? prev.selectedCards.filter(id => id !== cardId)
                : [...prev.selectedCards, cardId]
        }));
    };

    const toggleReminders = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/reminders/toggle`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                setConfig(prev => ({ ...prev, isActive: !prev.isActive }));
            }
        } catch (error) {
            setError('Error al cambiar estado de recordatorios');
        }
    };

    const toggleSingleReminder = async (reminderId, newStatus) => {
        try {
            const token = localStorage.getItem('token');
            await fetch(`${API_URL}/api/reminders/toggle-single`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ reminderId, isActive: newStatus })
            });
            
            // Recargar configuraciones
            await fetchCurrentConfig();
        } catch (error) {
            setError('Error al cambiar estado del recordatorio');
        }
    };

    const deleteSingleReminder = async (reminderId) => {
        if (!window.confirm('¿Estás seguro de que deseas eliminar este recordatorio?')) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            await fetch(`${API_URL}/api/reminders/${reminderId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            // Recargar configuraciones
            await fetchCurrentConfig();
        } catch (error) {
            setError('Error al eliminar recordatorio');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b flex-shrink-0">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                            <Bell className="text-purple-600" size={28} />
                            ¡SISTEMA CONECTADO!
                        </h2>
                        <p className="text-sm text-slate-600 mt-1">
                            Configura el envío automático de tus tarjetas a Telegram
                        </p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
                        <X size={20} />
                    </button>
                </div>

                {/* Formulario con scroll */}
                <div className="flex-1 overflow-y-auto p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        
                        {/* Lista de Configuraciones Existentes */}
                        {currentConfig && currentConfig.length > 0 && (
                            <div className="mb-6 bg-slate-50 p-4 rounded-xl">
                                <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                                    <Bell size={18} />
                                    Mis Recordatorios ({currentConfig.length})
                                </h3>
                                
                                <div className="space-y-3">
                                    {currentConfig.map((reminderConfig, index) => (
                                        <div key={reminderConfig.id} className={`p-3 rounded-lg border flex items-center justify-between ${
                                            reminderConfig.isActive 
                                                ? 'bg-green-50 border-green-200' 
                                                : 'bg-gray-50 border-gray-200'
                                        }`}>
                                            <div className="flex-1">
                                                <div className="font-medium text-slate-900">
                                                    {reminderConfig.selectedCards?.length || 0} tarjetas
                                                </div>
                                                <div className="text-sm text-slate-600">
                                                    Cada {reminderConfig.intervalMinutes}min • {reminderConfig.repetitions} repeticiones
                                                </div>
                                                <div className="text-xs text-slate-500">
                                                    {reminderConfig.reminderTime} • {reminderConfig.telegramAccount || reminderConfig.chatId || 'Sin Chat ID'}
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => toggleSingleReminder(reminderConfig.id, !reminderConfig.isActive)}
                                                    className={`px-3 py-2 rounded-lg font-medium transition ${
                                                        reminderConfig.isActive
                                                            ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                                                    }`}
                                                >
                                                    {reminderConfig.isActive ? 'Pausar' : 'Activar'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => deleteSingleReminder(reminderConfig.id)}
                                                    className="px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition font-medium"
                                                >
                                                    Eliminar
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        
                        {/* Estado Actual */}
                        {currentConfig && currentConfig.length > 0 && (
                            <div className={`p-4 rounded-xl border ${
                                config.isActive 
                                    ? 'bg-green-50 border-green-200' 
                                    : 'bg-gray-50 border-gray-200'
                            }`}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Check className={config.isActive ? 'text-green-600' : 'text-gray-600'} size={20} />
                                        <span className={`font-medium ${
                                            config.isActive ? 'text-green-800' : 'text-gray-800'
                                        }`}>
                                            {config.isActive ? 'Recordatorios Activos' : 'Recordatorios Pausados'}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={toggleReminders}
                                        className={`px-4 py-2 rounded-lg font-medium transition ${
                                            config.isActive
                                                ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                                : 'bg-green-100 text-green-700 hover:bg-green-200'
                                        }`}
                                    >
                                        {config.isActive ? 'Pausar Todos' : 'Activar Todos'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Configuración de Telegram */}
                        <div className="bg-slate-50 p-4 rounded-xl">
                            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                                <Send size={18} />
                                Configuración de Telegram
                            </h3>
                            
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Chat ID (Numérico) *
                                </label>
                                {config.telegramUsername && !isEditingChatId ? (
                                    <div className="flex items-center gap-3">
                                        <div className="flex-1 p-3 bg-green-50 border border-green-200 rounded-lg">
                                            <span className="text-green-800 font-medium">{config.telegramUsername}</span>
                                            <span className="text-green-600 text-sm ml-2">✅ Vinculado</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setIsEditingChatId(true)}
                                            className="px-4 py-3 bg-slate-500 text-white rounded-lg hover:bg-slate-600 transition"
                                        >
                                            Cambiar
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={config.telegramUsername}
                                            onChange={(e) => setConfig(prev => ({ ...prev, telegramUsername: e.target.value }))}
                                            className="flex-1 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                            placeholder="8217833485"
                                            required
                                        />
                                        {!config.telegramUsername && (
                                            <a 
                                                href="https://t.me/CV_Card2Bot?start=getid" 
                                                target="_blank"
                                                className="px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition flex items-center gap-2"
                                            >
                                                🔍 Obtener mi Chat ID
                                            </a>
                                        )}
                                        {config.telegramUsername && isEditingChatId && (
                                            <button
                                                type="button"
                                                onClick={() => setIsEditingChatId(false)}
                                                className="px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                                            >
                                                Guardar
                                            </button>
                                        )}
                                    </div>
                                )}
                                <p className="text-xs text-slate-500 mt-1">
                                    Ingresa tu usuario de Telegram (con @) o tu ID numérico
                                </p>
                            </div>
                        </div>

                        {/* Configuración de Tiempo */}
                        <div className="bg-slate-50 p-4 rounded-xl">
                            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                                <Clock size={18} />
                                Configuración de Tiempo
                            </h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Hora de Inicio
                                    </label>
                                    <input
                                        type="time"
                                        value={config.startTime}
                                        onChange={(e) => setConfig(prev => ({ ...prev, startTime: e.target.value }))}
                                        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Intervalo (minutos) *
                                    </label>
                                    <input
                                        type="number"
                                        value={config.intervalMinutes}
                                        onChange={(e) => {
                                            const newInterval = parseInt(e.target.value) || minInterval;
                                            setConfig(prev => ({ 
                                                ...prev, 
                                                intervalMinutes: Math.max(newInterval, minInterval) 
                                            }));
                                        }}
                                        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        min={minInterval}
                                        max={1440}
                                        required
                                    />
                                    <p className="text-xs text-slate-500 mt-1">
                                        Mínimo: {minInterval} minuto(s) {config.selectedCards.length > 10 ? '(protección anti-ban)' : ''}
                                    </p>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Repeticiones *
                                    </label>
                                    <input
                                        type="number"
                                        value={config.repetitions}
                                        onChange={(e) => setConfig(prev => ({ ...prev, repetitions: Math.max(parseInt(e.target.value) || 1, 1) }))}
                                        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        min={1}
                                        max={100}
                                        required
                                    />
                                    <p className="text-xs text-slate-500 mt-1">
                                        Mínimo: 1 repetición
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Selección de Tarjetas */}
                        <div className="bg-slate-50 p-4 rounded-xl">
                            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                                <Calendar size={18} />
                                Seleccionar Tarjetas ({config.selectedCards.length} seleccionadas)
                            </h3>
                            
                            {config.repetitions > 0 && (
                                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-2">
                                    <span className="text-lg">⏱️</span>
                                    <p className="text-sm text-blue-800">
                                        Ventana de tiempo total: {tiempoTotal} minutos. {isTimeWindowSafe ? '✅ Configuración segura' : '⚠️ Se requiere mínimo 12 minutos'} {isRecommendedWindow ? '(Recomendado: ✅)' : '(Sugerencia: considera 45+ minutos para mejor retención)'}
                                    </p>
                                </div>
                            )}
                            
                            {config.selectedCards.length > 10 && (
                                <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-center gap-2">
                                    <span className="text-lg">🛡️</span>
                                    <p className="text-sm text-orange-800">
                                        Para {config.selectedCards.length} tarjetas, el intervalo mínimo es de 30 minutos (protección anti-ban)
                                    </p>
                                </div>
                            )}
                            
                            {userCards.length === 0 ? (
                                <div className="text-center py-8 text-slate-500">
                                    <p>No tienes tarjetas creadas.</p>
                                    <p className="text-sm">Crea algunas tarjetas primero para configurar recordatorios.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto">
                                    {userCards.map(card => (
                                        <div
                                            key={card.id}
                                            onClick={() => toggleCardSelection(card.id)}
                                            className={`p-3 rounded-lg border cursor-pointer transition-all ${
                                                config.selectedCards.includes(card.id)
                                                    ? 'border-purple-500 bg-purple-50'
                                                    : 'border-slate-200 hover:border-slate-300'
                                            }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center mt-0.5 ${
                                                    config.selectedCards.includes(card.id)
                                                        ? 'border-purple-500 bg-purple-500'
                                                        : 'border-slate-300'
                                                }`}>
                                                    {config.selectedCards.includes(card.id) && (
                                                        <Check size={12} className="text-white" />
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-medium text-slate-900 truncate">{card.title}</h4>
                                                    <p className="text-sm text-slate-600 line-clamp-2">{card.meaning}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Mensajes de estado */}
                        {error && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                                <AlertCircle size={16} className="text-red-500 mt-0.5 flex-shrink-0" />
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        )}
                        
                        {success && (
                            <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex items-start gap-2">
                                <Check size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                                <p className="text-sm text-green-700">{success}</p>
                            </div>
                        )}
                    </form>
                </div>

                {/* Botones de Acción */}
                <div className="sticky bottom-0 bg-white border-t p-4 flex-shrink-0">
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 text-slate-500 font-bold hover:bg-slate-50 rounded-xl transition"
                        >
                            Cancelar
                        </button>
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={isSubmitDisabled}
                            className="flex-1 py-3 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 shadow-lg shadow-purple-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Programando...' : config.selectedCards.length < 3 ? `Selecciona ${3 - config.selectedCards.length} tarjetas más` : !isTimeWindowSafe ? 'Aumenta tiempo o repeticiones' : 'Programar Recordatorio'}
                        </button>
                    </div>
                    
                </div>
            </div>
        </div>
    );
};

export default ReminderConfig;
