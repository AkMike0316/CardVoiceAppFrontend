import { useState, useEffect } from 'react';
import { Crown, Loader2, Plus } from 'lucide-react';

const SlotPurchaseButton = ({ slotType, onPurchase }) => {
    const [loading, setLoading] = useState(false);
    const [slotConfig, setSlotConfig] = useState(null);

    useEffect(() => {
        loadSlotConfig();
    }, [slotType]);

    const loadSlotConfig = async () => {
        try {
            const response = await fetch('http://localhost:3000/api/slots/available');
            const data = await response.json();

            if (data.success) {
                const config = data.availableSlots.find(slot => slot.slotType === slotType);
                setSlotConfig(config);
            }
        } catch (error) {
            console.error('Error loading slot config:', error);
        }
    };

    const handlePurchase = async () => {
        if (!slotConfig) return;

        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const user = JSON.parse(localStorage.getItem('user') || '{}');

            const response = await fetch('http://localhost:3000/api/slots/purchase', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    userId: user.id,
                    slotType,
                    price: slotConfig.price
                })
            });

            const data = await response.json();

            if (response.ok) {
                alert(`✅ ${slotConfig.slotName} agregado a tu carrito!`);
                onPurchase && onPurchase(data.slot);
            } else {
                alert(`❌ Error: ${data.error}`);
            }
        } catch (error) {
            console.error('Error purchasing slot:', error);
            alert('❌ Error de conexión. Intenta nuevamente.');
        } finally {
            setLoading(false);
        }
    };

    if (!slotConfig) {
        return (
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center gap-4 mb-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${slotConfig.color === 'green' ? 'bg-green-500' :
                        slotConfig.color === 'blue' ? 'bg-blue-500' :
                            'bg-purple-500'
                    }`}>
                    <span className="text-white text-xl">{slotConfig.icon}</span>
                </div>
                <div>
                    <h3 className="text-lg font-bold text-gray-900">{slotConfig.slotName}</h3>
                    <p className="text-sm text-gray-600">{slotConfig.description}</p>
                </div>
            </div>

            <div className="space-y-2 mb-4">
                {slotConfig.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-gray-700">{feature}</span>
                    </div>
                ))}
            </div>

            <div className="flex items-center justify-between mb-4">
                <div>
                    <span className="text-2xl font-bold text-gray-900">${slotConfig.price}</span>
                    <span className="text-gray-600">{slotConfig.period}</span>
                </div>
                <div className="text-sm text-gray-500">
                    Pago único
                </div>
            </div>

            <button
                onClick={handlePurchase}
                disabled={loading}
                className={`w-full py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${loading
                        ? 'bg-gray-300 cursor-not-allowed'
                        : slotConfig.color === 'green'
                            ? 'bg-green-600 hover:bg-green-700 text-white'
                            : slotConfig.color === 'blue'
                                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                : 'bg-purple-600 hover:bg-purple-700 text-white'
                    }`}
            >
                {loading ? (
                    <>
                        <Loader2 className="animate-spin" size={20} />
                        <span>Procesando...</span>
                    </>
                ) : (
                    <>
                        <Crown size={20} />
                        <span>Comprar {slotConfig.slotName}</span>
                    </>
                )}
            </button>

            <p className="text-xs text-gray-500 text-center mt-4">
                Al confirmar, obtienes acceso inmediato. Recursos adicionales se suman a tu plan actual.
            </p>
        </div>
    );
};

export default SlotPurchaseButton;
