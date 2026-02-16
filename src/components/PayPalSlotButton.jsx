import { useState } from 'react';
import { Crown, Loader2 } from 'lucide-react';

const PayPalSlotButton = ({ slotConfig, onPaymentSuccess, onPaymentError }) => {
    const [loading, setLoading] = useState(false);

    const loadPayPalScript = () => {
        return new Promise((resolve, reject) => {
            if (window.paypal) {
                resolve(window.paypal);
                return;
            }

            const script = document.createElement('script');
            script.src = `https://www.paypal.com/sdk/js?client-id=${import.meta.env.VITE_PAYPAL_CLIENT_ID}&currency=USD`;
            script.onload = () => resolve(window.paypal);
            script.onerror = reject;
            document.body.appendChild(script);
        });
    };

    const handlePayment = async () => {
        setLoading(true);

        try {
            const paypal = await loadPayPalScript();

            paypal.Buttons({
                createOrder: (data, actions) => {
                    const token = localStorage.getItem('token');
                    const user = JSON.parse(localStorage.getItem('user') || '{}');

                    return actions.order.create({
                        purchase_units: [{
                            amount: {
                                value: slotConfig.price,
                                currency_code: 'USD'
                            },
                            description: `Slot ${slotConfig.slotName} - VoiceCard`,
                            custom_id: `${user.id}:${slotConfig.slotType}` // Para webhook tracking
                        }]
                    });
                },
                onApprove: async (data, actions) => {
                    try {
                        const order = await actions.order.capture();

                        // Crear slot en backend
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
                                slotType: slotConfig.slotType,
                                price: slotConfig.price
                            })
                        });

                        const responseData = await response.json();

                        if (response.ok) {
                            onPaymentSuccess && onPaymentSuccess(responseData.slot);
                        } else {
                            console.error('Backend error:', responseData);
                            onPaymentError && onPaymentError(responseData.error || 'Error al procesar slot');
                        }
                    } catch (error) {
                        console.error('PayPal onApprove error:', error);
                        onPaymentError && onPaymentError(error.message);
                    }
                },
                onError: (err) => {
                    console.error('PayPal error:', err);
                    onPaymentError && onPaymentError(err.message || 'Error en PayPal');
                },
                onCancel: () => {
                    setLoading(false);
                }
            }).render('#paypal-slot-button-container');

        } catch (error) {
            console.error('Error loading PayPal:', error);
            onPaymentError && onPaymentError('Error al cargar PayPal');
        }
    };

    return (
        <div className="w-full">
            <div id="paypal-slot-button-container" className="mb-4"></div>

            <button
                onClick={handlePayment}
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
                        <span>Pagar con PayPal - ${slotConfig.price}</span>
                    </>
                )}
            </button>
        </div>
    );
};

export default PayPalSlotButton;
