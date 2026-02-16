import { useState, useEffect } from 'react';
import { Send, Calendar, Clock, X, Check, Settings, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ReminderConfig from './ReminderConfig';

const TelegramStickyButton = ({
    cards,
    onSelectionModeToggle,
    isSelectionMode,
    selectedCards,
    onScheduleReminder
}) => {
    const { user } = useAuth();
    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [showTelegramConfig, setShowTelegramConfig] = useState(false);
    const [telegramConfig, setTelegramConfig] = useState({
        botToken: '',
        chatId: ''
    });
    const [isTestingConnection, setIsTestingConnection] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState('');

    // Cargar configuración guardada al montar
    useEffect(() => {
        const savedConfig = localStorage.getItem('telegramConfig');
        if (savedConfig) {
            setTelegramConfig(JSON.parse(savedConfig));
        }
    }, []);

    // Validar anti-spam (máximo 20 mensajes por hora) - DESACTIVADO
    // Esta lógica ahora vive en ReminderConfig.jsx
    const validateAntiSpam = () => {
        return true;
    };

    // Actualizar validación cuando cambian los datos - DESACTIVADO
    // Esta lógica ahora vive en ReminderConfig.jsx
    useEffect(() => {
        // No hacer nada - la validación está en ReminderConfig
    }, []);

    const testConnection = async () => {
        setIsTestingConnection(true);
        setConnectionStatus('');
        
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/telegram/test`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    bot_token: telegramConfig.botToken,
                    chat_id: telegramConfig.chatId
                })
            });

            const data = await response.json();
            
            if (response.ok) {
                setConnectionStatus('success');
                alert('✅ Conexión exitosa: Mensaje de prueba enviado');
            } else {
                setConnectionStatus('error');
                alert(`❌ Error de conexión: ${data.error}`);
            }
        } catch (error) {
            setConnectionStatus('error');
            alert('❌ Error de conexión: Verifica tu token y chat ID');
        } finally {
            setIsTestingConnection(false);
        }
    };

    const saveTelegramConfig = () => {
        localStorage.setItem('telegramConfig', JSON.stringify(telegramConfig));
        setShowTelegramConfig(false);
        alert('✅ Configuración guardada correctamente');
    };

    const handleButtonClick = () => {
        if (isSelectionMode) {
            // Si ya estamos en modo selección y hay tarjetas seleccionadas
            if (selectedCards.length > 0) {
                setShowScheduleModal(true);
            }
        } else {
            // Activar modo de selección
            onSelectionModeToggle();
        }
    };

    // Función handleScheduleSubmit eliminada - ahora vive en ReminderConfig.jsx
    // El botón solo abre el modal con setShowScheduleModal(true)

    const getButtonText = () => {
        if (isSelectionMode) {
            if (selectedCards.length === 0) {
                return 'Selecciona tarjetas';
            }
            return `Programar (${selectedCards.length})`;
        }
        return 'Programar Recordatorio';
    };

    return (
        <>
            {/* Botón Sticky de Telegram */}
            <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
                {/* Indicador de selección */}
                {isSelectionMode && selectedCards.length > 0 && (
                    <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium animate-bounce">
                        {selectedCards.length} seleccionada{selectedCards.length !== 1 ? 's' : ''}
                    </div>
                )}

                {/* Botón principal */}
                <button
                    onClick={handleButtonClick}
                    disabled={isSelectionMode && selectedCards.length === 0}
                    className={`w-14 h-14 rounded-full shadow-lg transition-all duration-300 flex items-center justify-center ${isSelectionMode
                        ? selectedCards.length > 0
                            ? 'bg-blue-600 hover:bg-blue-700 text-white scale-110'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-blue-500 hover:bg-blue-600 text-white hover:scale-110'
                        }`}
                    title={getButtonText()}
                >
                    <Send size={24} />
                </button>

                {/* Botón de configuración de Telegram - Solo para administradores - REMOVED */}
                {/* Using server credentials from .env automatically */}

                {/* Botón para cancelar modo selección */}
                {isSelectionMode && (
                    <button
                        onClick={onSelectionModeToggle}
                        className="w-10 h-10 rounded-full bg-red-500 hover:bg-red-600 text-white shadow-lg transition-all duration-300 flex items-center justify-center"
                        title="Cancelar selección"
                    >
                        <X size={18} />
                    </button>
                )}
            </div>

            {/* Modal de Programación usando ReminderConfig */}
            <ReminderConfig 
                isOpen={showScheduleModal} 
                onClose={() => setShowScheduleModal(false)} 
                user={user} 
                userCards={cards} 
            />

            {/* Modal de Configuración de Telegram - DISABLED - Using server credentials */}
            {/* {showTelegramConfig && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center p-6 border-b">
                            <h3 className="text-lg font-semibold text-slate-900">Configurar Telegram</h3>
                            <button
                                onClick={() => setShowTelegramConfig(false)}
                                className="p-2 hover:bg-slate-100 rounded-full text-slate-400"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Token del Bot
                                </label>
                                <input
                                    type="text"
                                    value={telegramConfig.botToken}
                                    onChange={(e) => setTelegramConfig(prev => ({ ...prev, botToken: e.target.value }))}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
                                />
                                <p className="text-xs text-slate-500 mt-1">
                                    Obtén este token desde @BotFather en Telegram
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Chat ID
                                </label>
                                <input
                                    type="text"
                                    value={telegramConfig.chatId}
                                    onChange={(e) => setTelegramConfig(prev => ({ ...prev, chatId: e.target.value }))}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="123456789"
                                />
                                <p className="text-xs text-slate-500 mt-1">
                                    Obtén tu Chat ID escribiendo a @userinfobot
                                </p>
                            </div>

                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                                <div className="flex items-start gap-2">
                                    <AlertCircle size={16} className="text-amber-600 mt-0.5" />
                                    <div className="text-xs text-amber-800">
                                        <p className="font-medium mb-1">Importante:</p>
                                        <ul className="space-y-1">
                                            <li>• Busca tu bot en Telegram y haz clic en "Start"</li>
                                            <li>• El Chat ID debe ser numérico</li>
                                            <li>• Prueba la conexión antes de guardar</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-between items-center p-6 border-t">
                            <button
                                onClick={testConnection}
                                disabled={!telegramConfig.botToken || !telegramConfig.chatId || isTestingConnection}
                                className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white rounded-lg font-medium flex items-center gap-2"
                            >
                                {isTestingConnection ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Probando...
                                    </>
                                ) : (
                                    <>
                                        <Send size={16} />
                                        Probar Conexión
                                    </>
                                )}
                            </button>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowTelegramConfig(false)}
                                    className="px-4 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={saveTelegramConfig}
                                    disabled={!telegramConfig.botToken || !telegramConfig.chatId}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-lg font-medium"
                                >
                                    Guardar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )} */}
        </>
    );
};

export default TelegramStickyButton;
