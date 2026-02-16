import { useState, useContext } from 'react';
import { Crown, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PayPalButton = ({ planId, planName, price, period, onSuccess, onError }) => {
    const [loading, setLoading] = useState(false);
    const { user } = useAuth(); // Obtener usuario del AuthContext

    const loadPayPalScript = () => {
        return new Promise((resolve, reject) => {
            if (window.paypal) {
                resolve(window.paypal);
                return;
            }

            // Usar las credenciales de Sandbox que proporcionaste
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
                    return actions.order.create({
                        purchase_units: [{
                            amount: {
                                value: price.replace('$', ''),
                                currency_code: 'USD'
                            },
                            description: `Plan ${planName} - VoiceCard`
                        }]
                    });
                },
                onApprove: async (data, actions) => {
                    try {
                        const order = await actions.order.capture();

                        // Actualizar suscripción en el backend
                        const response = await fetch(`http://localhost:3000/api/paypal/capture/${order.id}`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${localStorage.getItem('token')}`
                            },
                            body: JSON.stringify({
                                planId: planId,
                                userId: user?.id || 1
                            })
                        });


                        let responseData;
                        try {
                            const text = await response.text();
                            responseData = JSON.parse(text);
                        } catch (parseError) {
                            throw new Error('Respuesta inválida del servidor');
                        }

                        if (response.ok) {
                            onSuccess(order);
                        } else {
                            console.error('Backend error:', responseData);
                            throw new Error(responseData.error || 'Error al actualizar suscripción');
                        }
                    } catch (error) {
                        console.error('PayPal onApprove error:', error);
                        onError(error);
                    }
                },
                onError: (err) => {
                    console.error('PayPal error:', err);
                    onError(err);
                },
                onCancel: () => {
                    setLoading(false);
                }
            }).render('#paypal-button-container');

        } catch (error) {
            console.error('Error loading PayPal:', error);
            onError(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full">
            <button
                onClick={handlePayment}
                disabled={loading}
                className={`w-full py-4 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${loading
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg'
                    }`}
            >
                {loading ? (
                    <>
                        <Loader2 className="animate-spin" size={20} />
                        <span>Cargando PayPal...</span>
                    </>
                ) : (
                    <>
                        <Crown size={20} />
                        <span>Pagar con PayPal</span>
                    </>
                )}
            </button>

            {/* Container para el botón de PayPal */}
            <div id="paypal-button-container" className="mt-4"></div>

            {/* Nota legal */}
            <p className="text-xs text-slate-500 text-center mt-4 px-4">
                Al confirmar, obtienes acceso inmediato a los recursos del plan por el periodo seleccionado. No se realizan devoluciones parciales.
            </p>
        </div>
    );
};

export default PayPalButton;
