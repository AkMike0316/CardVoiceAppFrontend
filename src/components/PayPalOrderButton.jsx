import { useState, useEffect } from 'react';
import { Crown, Loader2 } from 'lucide-react';

const PayPalOrderButton = ({ productId, onPaymentSuccess, onPaymentError }) => {
    const [loading, setLoading] = useState(false);
    const [product, setProduct] = useState(null);
    const [orderData, setOrderData] = useState(null);

    useEffect(() => {
        loadProductInfo();
    }, [productId]);

    const loadProductInfo = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:3000/api/paypal-orders/products', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();
            if (data.success) {
                const productInfo = data.products.find(p => p.id === productId);
                setProduct(productInfo);
            }
        } catch (error) {
            console.error('Error loading product info:', error);
        }
    };

    const createOrder = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:3000/api/paypal-orders/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ productId })
            });

            const data = await response.json();
            if (data.success) {
                setOrderData(data.order);
                return data.order;
            } else {
                throw new Error(data.error);
            }
        } catch (error) {
            console.error('Error creating order:', error);
            throw error;
        }
    };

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
        if (!product) {
            alert('Producto no disponible');
            return;
        }

        setLoading(true);

        try {
            // Crear orden en el servidor
            const order = await createOrder();

            // Cargar PayPal SDK
            const paypal = await loadPayPalScript();

            // Renderizar botón de PayPal
            paypal.Buttons({
                // Usar la orden creada en el servidor
                createOrder: () => order.id,

                onApprove: async (data, actions) => {
                    try {
                        const capture = await actions.order.capture();

                        // Notificar éxito
                        onPaymentSuccess && onPaymentSuccess({
                            order: capture,
                            product: product,
                            amount: product.price
                        });

                    } catch (error) {
                        console.error('PayPal onApprove error:', error);
                        onPaymentError && onPaymentError(error.message);
                    }
                },

                onError: (err) => {
                    console.error('PayPal error:', err);
                    onPaymentError && onPaymentError('Error en PayPal');
                },

                onCancel: () => {
                    setLoading(false);
                }
            }).render('#paypal-order-button-container');

        } catch (error) {
            console.error('Error initiating PayPal payment:', error);
            onPaymentError && onPaymentError(error.message);
        }
    };

    if (!product) {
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
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${product.category === 'communication' ? 'bg-green-500' :
                    product.category === 'storage' ? 'bg-blue-500' :
                        'bg-purple-500'
                    }`}>
                    <span className="text-white text-xl">
                        {product.id === 'WA_EXTRA' ? '📱' :
                            product.id === 'CL_BOOST' ? '☁️' : '📧'}
                    </span>
                </div>
                <div>
                    <h3 className="text-lg font-bold text-gray-900">{product.name}</h3>
                    <p className="text-sm text-gray-600">{product.description}</p>
                </div>
            </div>

            <div className="space-y-2 mb-4">
                {product.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-gray-700">{feature}</span>
                    </div>
                ))}
            </div>

            <div className="flex items-center justify-between mb-4">
                <div>
                    <span className="text-2xl font-bold text-gray-900">${product.price}</span>
                    <span className="text-gray-600"> USD</span>
                </div>
                <div className="text-sm text-gray-500">
                    Pago único
                </div>
            </div>

            <div className="space-y-3">
                <div id="paypal-order-button-container"></div>

                <button
                    onClick={handlePayment}
                    disabled={loading}
                    className={`w-full py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${loading
                        ? 'bg-gray-300 cursor-not-allowed'
                        : product.category === 'communication'
                            ? 'bg-green-600 hover:bg-green-700 text-white'
                            : product.category === 'storage'
                                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                : 'bg-purple-600 hover:bg-purple-700 text-white'
                        }`}
                >
                    {loading ? (
                        <>
                            <Loader2 className="animate-spin" size={20} />
                            <span>Iniciando...</span>
                        </>
                    ) : (
                        <>
                            <Crown size={20} />
                            <span>Pagar con PayPal - ${product.price}</span>
                        </>
                    )}
                </button>
            </div>

            <p className="text-xs text-gray-500 text-center mt-4">
                Al confirmar, obtienes acceso inmediato. Recursos adicionales se suman a tu plan actual.
            </p>
        </div>
    );
};

export default PayPalOrderButton;
