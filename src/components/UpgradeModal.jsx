import { X, Crown, Zap, HardDrive, Check } from 'lucide-react';

const UpgradeModal = ({ isOpen, onClose, currentPlan }) => {
    if (!isOpen) return null;

    const plans = [
        {
            id: 'free',
            name: 'Free',
            price: '$0',
            period: 'para siempre',
            icon: 'F',
            color: 'gray',
            storage: '130MB',
            features: [
                '130MB de almacenamiento',
                'Creación de tarjetas básicas',
                'Lector PDF',
                'Soporte por email'
            ],
            disabled: true,
            current: currentPlan === 'free'
        },
        {
            id: 'pro',
            name: 'Pro',
            price: '$7.99',
            period: '/mes',
            icon: Zap,
            color: 'blue',
            storage: '2GB',
            features: [
                '2GB de almacenamiento',
                'Todo lo de Free +',
                'Recordatorios por email',
                'Tarjetas avanzadas',
                'Soporte prioritario'
            ],
            popular: true,
            current: currentPlan === 'pro'
        },
        {
            id: 'legend',
            name: 'Legend',
            price: '$69.99',
            period: '/año',
            icon: Crown,
            color: 'yellow',
            storage: 'Ilimitado',
            features: [
                'Almacenamiento ilimitado*',
                'Todo lo de Pro +',
                'Recordatorios por WhatsApp',
                'Exportación avanzada',
                'Soporte VIP 24/7',
                'Funciones exclusivas'
            ],
            current: currentPlan === 'legend'
        }
    ];

    const handleUpgrade = (planId) => {
        // Aquí irá la lógica de PayPal
        // Por ahora solo cerramos el modal
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl w-full max-w-5xl shadow-2xl animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex justify-between items-center p-8 border-b sticky top-0 bg-white z-10">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-800">Actualiza tu Plan</h2>
                        <p className="text-slate-600 mt-2">Desbloquea más espacio y características premium</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-3 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Plans Grid */}
                <div className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {plans.map((plan) => (
                            <div
                                key={plan.id}
                                className={`relative rounded-2xl border-2 p-6 transition-all duration-300 ${plan.current
                                        ? 'border-blue-500 bg-blue-50'
                                        : plan.popular
                                            ? 'border-blue-400 bg-white shadow-lg scale-105'
                                            : 'border-slate-200 bg-white hover:border-slate-300'
                                    }`}
                            >
                                {/* Popular Badge */}
                                {plan.popular && (
                                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                                        <span className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-1 rounded-full text-xs font-bold uppercase">
                                            Más Popular
                                        </span>
                                    </div>
                                )}

                                {/* Current Badge */}
                                {plan.current && (
                                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                                        <span className="bg-green-500 text-white px-4 py-1 rounded-full text-xs font-bold uppercase">
                                            Plan Actual
                                        </span>
                                    </div>
                                )}

                                {/* Plan Header */}
                                <div className="text-center mb-6">
                                    <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${plan.color === 'blue' ? 'bg-blue-500' :
                                            plan.color === 'yellow' ? 'bg-yellow-500' :
                                                'bg-gray-400'
                                        }`}>
                                        {typeof plan.icon === 'function' ? (
                                            <plan.icon className="text-white" size={24} />
                                        ) : (
                                            <span className="text-white font-bold text-xl">{String(plan.icon)}</span>
                                        )}
                                    </div>
                                    <h3 className="text-2xl font-bold text-slate-800 mb-2">{plan.name}</h3>
                                    <div className="flex items-baseline justify-center gap-1">
                                        <span className="text-3xl font-bold text-slate-900">{plan.price}</span>
                                        <span className="text-slate-600">{plan.period}</span>
                                    </div>
                                </div>

                                {/* Storage Info */}
                                <div className="flex items-center justify-center gap-2 mb-6 p-3 bg-slate-50 rounded-lg">
                                    <HardDrive size={16} className="text-slate-600" />
                                    <span className="text-slate-700 font-medium">{plan.storage}</span>
                                </div>

                                {/* Features */}
                                <div className="space-y-3 mb-8">
                                    {plan.features.map((feature, index) => (
                                        <div key={index} className="flex items-start gap-3">
                                            <Check size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                                            <span className="text-sm text-slate-700">{feature}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* CTA Button */}
                                <button
                                    onClick={() => handleUpgrade(plan.id)}
                                    disabled={plan.disabled || plan.current}
                                    className={`w-full py-3 rounded-xl font-semibold transition-all duration-200 ${plan.current
                                            ? 'bg-green-100 text-green-700 cursor-not-allowed'
                                            : plan.disabled
                                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                : plan.popular
                                                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg'
                                                    : 'bg-slate-900 text-white hover:bg-slate-800'
                                        }`}
                                >
                                    {plan.current ? 'Plan Actual' : plan.disabled ? 'No Disponible' : 'Actualizar Plan'}
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Footer Info */}
                    <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                        <p className="text-sm text-yellow-800">
                            <strong>*</strong> El plan Legend incluye almacenamiento ilimitado con uso justo.
                            Consulta nuestros términos y condiciones para más detalles.
                        </p>
                    </div>

                    {/* Security Note */}
                    <div className="mt-6 text-center">
                        <p className="text-slate-400 text-sm">
                            🔒 Pago seguro con PayPal • Cancela en cualquier momento
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UpgradeModal;
