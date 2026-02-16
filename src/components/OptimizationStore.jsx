import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Zap, Mail, Cloud, Plus, CheckCircle, AlertCircle, Clock, TrendingUp } from 'lucide-react';

const OptimizationStore = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [purchaseStatus, setPurchaseStatus] = useState(null);

    const services = [
        {
            id: 'whatsapp',
            name: 'WhatsApp',
            icon: <Zap className="text-green-500" size={24} />,
            description: 'Añadir 1 Slot de Relevo (Mejora la velocidad de envío)',
            price: '5.00',
            color: 'green',
            features: [
                'Envíos más rápidos',
                'Rotación inteligente',
                'Menos tiempo de espera',
                'Mayor capacidad de envío'
            ]
        },
        {
            id: 'resend',
            name: 'Email',
            icon: <Mail className="text-purple-500" size={24} />,
            description: 'Añadir 1 Slot de Relevo (Mejora la velocidad de envío)',
            price: '5.00',
            color: 'purple',
            features: [
                'Emails más rápidos',
                'Rotación balanceada',
                'Menos saturación',
                'Mayor throughput'
            ]
        },
        {
            id: 'cloudinary',
            name: 'Cloudinary',
            icon: <Cloud className="text-blue-500" size={24} />,
            description: 'Añadir 1 Slot de Relevo (Mejora la velocidad de envío)',
            price: '5.00',
            color: 'blue',
            features: [
                'Subidas más rápidas',
                'Almacenamiento distribuido',
                'Menos cuellos de botella',
                'Procesamiento paralelo'
            ]
        }
    ];

    const purchaseSlot = async (serviceType) => {
        if (!user) {
            setMessage('Debes iniciar sesión para comprar servicios');
            return;
        }

        setLoading(true);
        setMessage('');
        setPurchaseStatus(null);

        try {
            const token = localStorage.getItem('token');
            
            // Create PayPal order for the slot
            const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3000'}/api/paypal/create-slot-order`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    serviceType,
                    amount: 5.00,
                    description: `${serviceType.charAt(0).toUpperCase() + serviceType.slice(1)} Slot - $5.00 USD`,
                    customId: user.id // Send user UUID for webhook
                })
            });

            const data = await response.json();

            if (response.ok && data.orderId) {
                // Redirect to PayPal for approval
                window.location.href = `https://www.sandbox.paypal.com/checkoutnow?token=${data.orderId}`;
            } else {
                setMessage('Error al crear la orden de PayPal: ' + (data.error || 'Intenta de nuevo'));
            }

        } catch (error) {
            console.error('Error al comprar slot:', error);
            setMessage('Error al comprar slot: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const ServiceCard = ({ service }) => (
        <div className={`bg-white rounded-xl shadow-lg border-2 border-${service.color}-200 hover:border-${service.color}-400 transition-all duration-300 overflow-hidden`}>
            {/* Header */}
            <div className={`bg-gradient-to-r from-${service.color}-500 to-${service.color}-600 p-6 text-white`}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        {service.icon}
                        <div>
                            <h3 className="text-xl font-bold">{service.name}</h3>
                            <p className="text-sm opacity-90">Slot de Relevo</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-2xl font-bold">${service.price}</div>
                        <div className="text-sm opacity-90">USD</div>
                    </div>
                </div>
            </div>

            {/* Body */}
            <div className="p-6">
                <div className="mb-4">
                    <p className="text-slate-700 font-medium">{service.description}</p>
                </div>

                {/* Features */}
                <div className="mb-6">
                    <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center">
                        <TrendingUp className="mr-2" size={16} />
                        Beneficios Incluidos:
                    </h4>
                    <ul className="space-y-2">
                        {service.features.map((feature, index) => (
                            <li key={index} className="flex items-start">
                                <CheckCircle className="text-green-500 mr-2 mt-0.5 flex-shrink-0" size={16} />
                                <span className="text-sm text-slate-700">{feature}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Purchase Button */}
                <button
                    onClick={() => purchaseSlot(service.id)}
                    disabled={loading}
                    className={`w-full py-3 px-4 bg-gradient-to-r from-${service.color}-500 to-${service.color}-600 text-white rounded-lg font-semibold hover:from-${service.color}-600 hover:to-${service.color}-700 transition-all duration-300 flex items-center justify-center space-x-2 ${
                        loading ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                >
                    {loading ? (
                        <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                            <span>Procesando...</span>
                        </>
                    ) : (
                        <>
                            <Plus size={20} />
                            <span>Pagar con PayPal</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 py-8">
            <div className="max-w-6xl mx-auto px-4">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">Tienda de Optimización</h1>
                    <p className="text-lg text-slate-600">Mejora tu rendimiento con slots adicionales</p>
                </div>

                {/* Message */}
                {message && (
                    <div className={`mb-6 p-4 rounded-lg flex items-center ${
                        message.includes('Error') ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200'
                    }`}>
                        {message.includes('Error') ? (
                            <AlertCircle className="mr-3 flex-shrink-0" size={20} />
                        ) : (
                            <CheckCircle className="mr-3 flex-shrink-0" size={20} />
                        )}
                        <span>{message}</span>
                    </div>
                )}

                {/* Purchase Status */}
                {purchaseStatus && (
                    <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center">
                            <Clock className="mr-3 text-blue-600 animate-pulse" size={20} />
                            <div>
                                <p className="font-semibold text-blue-900">{purchaseStatus.title}</p>
                                <p className="text-sm text-blue-700">{purchaseStatus.message}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Services Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {services.map((service) => (
                        <ServiceCard key={service.id} service={service} />
                    ))}
                </div>

                {/* Info Section */}
                <div className="mt-12 bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-xl font-bold text-slate-900 mb-4">¿Cómo funciona?</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="text-center">
                            <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                                <span className="text-blue-600 font-bold">1</span>
                            </div>
                            <h4 className="font-semibold text-slate-900 mb-2">Elige Servicio</h4>
                            <p className="text-sm text-slate-600">Selecciona WhatsApp, Email o Cloudinary</p>
                        </div>
                        <div className="text-center">
                            <div className="bg-green-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                                <span className="text-green-600 font-bold">2</span>
                            </div>
                            <h4 className="font-semibold text-slate-900 mb-2">Paga con PayPal</h4>
                            <p className="text-sm text-slate-600">Pago seguro mediante PayPal Sandbox</p>
                        </div>
                        <div className="text-center">
                            <div className="bg-purple-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                                <span className="text-purple-600 font-bold">3</span>
                            </div>
                            <h4 className="font-semibold text-slate-900 mb-2">Recibe Slot</h4>
                            <p className="text-sm text-slate-600">Administrador asigna tus credenciales</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OptimizationStore;
