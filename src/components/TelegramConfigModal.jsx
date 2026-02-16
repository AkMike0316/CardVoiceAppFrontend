import { useState } from 'react';
import { X, Check, Clock, AlertCircle } from 'lucide-react';

const TelegramConfigModal = ({ isOpen, onClose, user, onSave }) => {
    const [selectedCards, setSelectedCards] = useState([]);
    const [intervalMinutes, setIntervalMinutes] = useState(60);
    const [isActive, setIsActive] = useState(false);
    const [userCards, setUserCards] = useState([]);
    const [loading, setLoading] = useState(false);

    const API_URL = import.meta.env.VITE_API_URL;

    // Cargar tarjetas del usuario cuando se abre el modal
    const fetchUserCards = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/telegram-settings/user-cards/${user.id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();
            if (data.success) {
                setUserCards(data.data);
            }
        } catch (error) {
        }
    };

    // Cargar configuración actual
    const fetchCurrentSettings = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/telegram-settings/user/${user.id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();
            if (data.success) {
                setSelectedCards(data.data.selectedCards || []);
                setIntervalMinutes(data.data.intervalMinutes || 60);
                setIsActive(data.data.isActive || false);
            }
        } catch (error) {
        }
    };

    // Manejar selección de tarjetas
    const handleCardToggle = (cardId) => {
        setSelectedCards(prev =>
            prev.includes(cardId)
                ? prev.filter(id => id !== cardId)
                : [...prev, cardId]
        );
    };

    // Guardar configuración
    const handleSave = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/telegram-settings/create-or-update`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    userId: user.id,
                    selectedCards,
                    intervalMinutes,
                    isActive
                })
            });

            const data = await response.json();
            if (data.success) {
                alert('Telegram settings saved successfully!');
                onSave?.(data.data);
                onClose();
            } else {
                alert('Error saving settings: ' + data.error);
            }
        } catch (error) {
            alert('Error saving settings');
        } finally {
            setLoading(false);
        }
    };

    // Formatear intervalo para mostrar
    const formatInterval = (minutes) => {
        if (minutes < 60) {
            return `${minutes} minutes`;
        } else {
            const hours = Math.floor(minutes / 60);
            const remainingMinutes = minutes % 60;
            return remainingMinutes > 0
                ? `${hours}h ${remainingMinutes}m`
                : `${hours} hours`;
        }
    };

    // Cargar datos al abrir el modal
    if (isOpen) {
        fetchUserCards();
        fetchCurrentSettings();
    }

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl animate-in fade-in zoom-in duration-200">

                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b">
                    <h2 className="text-xl font-bold text-slate-800">Configure Smart Reminders</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-100 rounded-full text-slate-400"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {/* Interval Configuration */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            <Clock className="inline mr-2" size={16} />
                            Send Interval
                        </label>
                        <div className="flex items-center gap-4">
                            <input
                                type="number"
                                min="1"
                                max="1440"
                                value={intervalMinutes}
                                onChange={(e) => setIntervalMinutes(parseInt(e.target.value) || 60)}
                                className="flex-1 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Enter minutes"
                            />
                            <span className="text-sm text-slate-600">
                                Every {formatInterval(intervalMinutes)}
                            </span>
                        </div>
                    </div>

                    {/* Card Selection */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Select Cards for Reminders
                        </label>
                        <div className="space-y-2 max-h-48 overflow-y-auto border border-slate-200 rounded-lg p-3">
                            {userCards.length === 0 ? (
                                <div className="text-center py-8">
                                    <AlertCircle className="mx-auto text-slate-400 mb-2" size={24} />
                                    <p className="text-slate-500">No cards found. Create some cards first!</p>
                                </div>
                            ) : (
                                userCards.map(card => (
                                    <label
                                        key={card.id}
                                        className="flex items-center p-3 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedCards.includes(card.id)}
                                            onChange={() => handleCardToggle(card.id)}
                                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 mr-3"
                                        />
                                        <div className="flex-1">
                                            <div className="font-medium text-slate-800">{card.title}</div>
                                            <div className="text-sm text-slate-600">{card.meaning}</div>
                                        </div>
                                        {selectedCards.includes(card.id) && (
                                            <Check className="text-green-600" size={20} />
                                        )}
                                    </label>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Active Status */}
                    <div>
                        <label className="flex items-center space-x-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={isActive}
                                onChange={(e) => setIsActive(e.target.checked)}
                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                            />
                            <span className="text-sm font-medium text-slate-700">
                                {isActive ? '🟢 Reminders Active' : '⚪ Reminders Inactive'}
                            </span>
                        </label>
                    </div>

                    {/* One-Click Stop Button */}
                    {isActive && (
                        <div>
                            <button
                                onClick={async () => {
                                    if (confirm('Are you sure you want to stop all reminders?')) {
                                        setIsActive(false);
                                        await handleSave();
                                    }
                                }}
                                className="w-full py-3 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition flex items-center justify-center gap-2"
                            >
                                <span>🛑</span>
                                Deactivate Reminders
                            </button>
                        </div>
                    )}

                    {/* Instructions */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h3 className="font-medium text-blue-800 mb-2">How it works:</h3>
                        <ul className="text-sm text-blue-700 space-y-1">
                            <li>• Select cards you want to receive reminders for</li>
                            <li>• Set the interval (how often to send reminders)</li>
                            <li>• Activate to start receiving reminders</li>
                            <li>• Use /stop command in Telegram to pause anytime</li>
                            <li>• Cards will be sent in rotation</li>
                        </ul>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex gap-3 p-6 border-t">
                    <button
                        onClick={onClose}
                        className="flex-1 py-3 text-slate-500 font-medium hover:bg-slate-50 rounded-lg transition"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={loading}
                        className="flex-1 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Saving...' : 'Save Settings'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TelegramConfigModal;
