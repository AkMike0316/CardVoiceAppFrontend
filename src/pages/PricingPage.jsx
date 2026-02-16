import { useState, useContext } from 'react';
import { Check, Zap, Shield, Mail, MessageCircle, Crown, HardDrive, Star, ArrowRight, Send } from 'lucide-react';
import PayPalButton from '../components/PayPalButton';
import { AuthContext } from '../context/AuthContext';

const PricingPage = () => {
    const [selectedPlan, setSelectedPlan] = useState(null);
    const { user } = useContext(AuthContext);

    const plans = [
        {
            id: 'free',
            name: 'Free',
            price: '$0',
            period: 'para siempre',
            icon: 'F',
            color: 'gray',
            storage: '130MB',
            description: 'Perfecto para empezar',
            copywriting: 'Notificaciones básicas por Telegram',
            features: [
                { icon: HardDrive, text: '130MB de almacenamiento' },
                { icon: Star, text: 'Creación básica de tarjetas' },
                { icon: Shield, text: 'Lector PDF integrado' },
                { icon: MessageCircle, text: 'Notificaciones básicas por Telegram' },
                { icon: Send, text: 'Límite: 20 notificaciones/día' },
                { icon: Send, text: 'Notificaciones vía @CV_Card2Bot' }
            ],
            cta: 'Comenzar Gratis',
            current: true
        },
        {
            id: 'pro',
            name: 'Pro',
            price: '$7.99',
            period: '/mes',
            icon: Zap,
            color: 'blue',
            storage: '2GB',
            description: 'Ideal para estudiantes dedicados',
            copywriting: 'Recordatorios por Telegram + Email',
            features: [
                { icon: HardDrive, text: '2GB de almacenamiento' },
                { icon: MessageCircle, text: 'Recordatorios por Telegram' },
                { icon: Star, text: 'Tarjetas avanzadas' },
                { icon: Shield, text: 'Soporte prioritario' },
                { icon: Zap, text: 'Procesamiento más rápido' },
                { icon: Send, text: 'Límite: 50 notificaciones/día' },
                { icon: Send, text: 'Notificaciones vía @CV_Card2Bot' },
                { icon: Crown, text: 'Recordatorios gestionados por @CV_Card2Bot' }
            ],
            cta: 'Comenzar Trial Pro',
            popular: true
        },
        {
            id: 'legend',
            name: 'Legend',
            price: '$69.99',
            period: '/año',
            icon: MessageCircle,
            color: 'yellow',
            storage: 'Ilimitado',
            description: 'La experiencia definitiva',
            copywriting: 'Recordatorios ilimitados por Telegram + Soporte VIP',
            features: [
                { icon: HardDrive, text: 'Almacenamiento ilimitado*' },
                { icon: MessageCircle, text: 'Recordatorios ilimitados por Telegram' },
                { icon: Star, text: 'Exportación avanzada' },
                { icon: Shield, text: 'Soporte VIP 24/7' },
                { icon: Crown, text: 'Funciones exclusivas' },
                { icon: Zap, text: 'Velocidad máxima' },
                { icon: Send, text: 'Límite: 100 notificaciones/día' },
                { icon: Send, text: 'Notificaciones vía @CV_Card2Bot' },
                { icon: Crown, text: 'Recordatorios gestionados por @CV_Card2Bot' }
            ],
            cta: 'Ir a Legend',
            bestValue: true
        }
    ];

    const handlePlanSelect = async (planId) => {
        if (planId === 'free') {
            // Para plan free, registrar directamente y redirigir al registro
            try {
                const response = await fetch('/api/plans/register', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        userId: user?.id || 'guest', // Para registro se usará guest
                        planId: planId
                    })
                });

                if (response.ok) {
                    window.location.href = '/registro';
                }
            } catch (error) {
                window.location.href = '/registro'; // Redirigir de todas formas
            }
            return;
        }

        // Verificar si usuario está autenticado
        if (!user) {
            // Redirigir a login si no está autenticado
            window.location.href = '/login';
            return;
        }

        // Para planes de pago, registrar plan y mostrar PayPal
        try {
            const response = await fetch('/api/plans/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: user.id,
                    planId: planId
                })
            });

            if (response.ok) {
                setSelectedPlan(planId);

                // Aquí se mostraría el botón de PayPal
            } else {
                alert('Error al registrar el plan. Por favor intenta nuevamente.');
            }
        } catch (error) {
            alert('Error al procesar la solicitud. Por favor intenta nuevamente.');
        }
    };

    // Funciones de pago temporalmente desactivadas
    /*
    const handlePaymentSuccess = async (order) => {
        const selectedPlanData = plans.find(p => p.id === selectedPlan);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/subscription/upgrade`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    planId: selectedPlan,
                    paypalOrderId: order.id,
                    amount: selectedPlanData.price
                })
            });

            const data = await response.json();

            if (response.ok) {
                alert('✅ Plan actualizado exitosamente!');
                setSelectedPlan(null);
                // Recargar datos del usuario
                window.location.href = '/perfil';
            } else {
                alert(`❌ Error: ${data.error}`);
                setSelectedPlan(null);
            }
        } catch (error) {
            console.error('Error updating plan:', error);
            alert('❌ Error al actualizar el plan. Contacta soporte.');
            setSelectedPlan(null);
        }
    };

    const handlePaymentError = (error) => {
        console.error('Error en PayPal:', error);
        alert('Error al procesar el pago. Por favor intenta nuevamente.');
        setSelectedPlan(null);
    };
    */

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            {/* Header */}
            <div className="text-center py-8 px-4">
                <h1 className="text-3xl font-bold text-slate-900 mb-4">
                    Elige tu Plan de
                    <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"> Aprendizaje</span>
                </h1>
                <p className="text-lg text-slate-600 max-w-3xl mx-auto mb-6">
                    Transforma la forma en que estudias con VoiceCard. Desde principiantes hasta expertos, tenemos el plan perfecto para ti.
                </p>

                {/* Trust Badges */}
                <div className="flex justify-center gap-8 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                        <Shield size={16} className="text-green-500" />
                        <span>Pago Seguro</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Zap size={16} className="text-blue-500" />
                        <span>Acceso Inmediato</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Crown size={16} className="text-yellow-500" />
                        <span>Cancela cuando quieras</span>
                    </div>
                </div>
            </div>

            {/* Pricing Cards */}
            <div className="max-w-7xl mx-auto px-4 pb-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {plans.map((plan) => (
                        <div
                            key={plan.id}
                            className={`relative rounded-2xl border-2 p-5 transition-all duration-300 ${plan.popular
                                ? 'border-blue-400 bg-white shadow-xl scale-105'
                                : plan.bestValue
                                    ? 'border-yellow-400 bg-white shadow-xl scale-105'
                                    : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-lg'
                                }`}
                        >
                            {/* Popular Badge */}
                            {plan.popular && (
                                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                                    <span className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-2 rounded-full text-sm font-bold uppercase shadow-lg">
                                        Más Popular
                                    </span>
                                </div>
                            )}

                            {/* Best Value Badge */}
                            {plan.bestValue && (
                                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                                    <span className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white px-6 py-2 rounded-full text-sm font-bold uppercase shadow-lg">
                                        Mejor Valor
                                    </span>
                                </div>
                            )}

                            {/* Plan Header */}
                            <div className="text-center mb-6">
                                <div className={`w-14 h-14 mx-auto mb-4 rounded-full flex items-center justify-center ${plan.color === 'blue' ? 'bg-gradient-to-r from-blue-500 to-blue-600' :
                                    plan.color === 'yellow' ? 'bg-gradient-to-r from-yellow-500 to-yellow-600' :
                                        'bg-gradient-to-r from-gray-400 to-gray-500'
                                    }`}>
                                    {typeof plan.icon === 'string' ? (
                                        <span className="text-white font-bold text-lg">{plan.icon}</span>
                                    ) : (
                                        <plan.icon className="text-white" size={24} />
                                    )}
                                </div>

                                <h3 className="text-xl font-bold text-slate-900 mb-2">{plan.name}</h3>
                                <p className="text-sm text-slate-600 mb-3">{plan.description}</p>

                                <div className="flex items-baseline justify-center gap-2 mb-4">
                                    <span className="text-5xl font-bold text-slate-900">{plan.price}</span>
                                    <span className="text-xl text-slate-600">{plan.period}</span>
                                </div>

                                {/* Storage Info */}
                                <div className="flex items-center justify-center gap-2 p-3 bg-slate-50 rounded-lg mb-4">
                                    <HardDrive size={18} className="text-slate-600" />
                                    <span className="font-semibold text-slate-700">{plan.storage}</span>
                                </div>

                                {/* Copywriting */}
                                {plan.copywriting && (
                                    <p className="text-sm text-blue-700 italic mb-6 px-4 py-3 bg-blue-50 rounded-lg">
                                        "{plan.copywriting}"
                                    </p>
                                )}
                            </div>

                            {/* Features */}
                            <div className="space-y-2 mb-6">
                                {plan.features.map((feature, index) => {
                                    return (
                                        <div key={index} className="flex items-start gap-2">
                                            <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                                <Check size={12} className="text-green-600" />
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {feature.icon && typeof feature.icon !== 'string' && (
                                                    <feature.icon size={14} className="text-slate-500" />
                                                )}
                                                <span className="text-xs text-slate-700">{feature.text}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* CTA Button */}
                            {plan.id === 'free' ? (
                                <button
                                    onClick={() => handlePlanSelect(plan.id)}
                                    className="w-full py-4 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 bg-slate-900 text-white hover:bg-slate-800"
                                >
                                    {plan.cta}
                                    <ArrowRight size={18} />
                                </button>
                            ) : (
                                <div className="space-y-4">
                                    <button
                                        disabled
                                        className="w-full py-4 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 bg-slate-400 text-white opacity-50 cursor-not-allowed grayscale"
                                        title="El sistema de pagos automáticos se activará en la próxima actualización. Contacte al administrador para cambios de plan manuales."
                                    >
                                        Disponible próximamente
                                        <ArrowRight size={18} />
                                    </button>
                                </div>
                            )}

                            {/* PayPal Notice */}
                            {plan.id !== 'free' && selectedPlan !== plan.id && (
                                <p className="text-xs text-slate-500 text-center mt-4 px-4">
                                    Al confirmar, obtienes acceso inmediato a los recursos del plan por el periodo seleccionado. No se realizan devoluciones parciales.
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Footer Note */}
            <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-xl max-w-2xl mx-auto">
                <p className="text-xs text-yellow-800 text-center">
                    <strong>*</strong> El plan Legend incluye almacenamiento ilimitado con uso justo. Consulta nuestros términos y condiciones para más detalles.
                </p>
            </div>
        </div>
    );
};

export default PricingPage;
