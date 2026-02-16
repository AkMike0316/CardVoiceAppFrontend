import { useState } from 'react';
import { X, Key, Phone, Cloud, Mail, Save, AlertCircle } from 'lucide-react';

const ServiceConfigModal = ({ isOpen, onClose, slot, onAssignCredentials }) => {
    const [credentials, setCredentials] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen || !slot) return null;

    const handleInputChange = (field, value) => {
        setCredentials(prev => ({
            ...prev,
            [field]: value
        }));
        setError(''); // Clear error on input change
    };

    const validateAndSubmit = async () => {
        setError('');
        setLoading(true);

        try {
            // Validate based on service type
            let isValid = true;
            let errorMessage = '';

            switch (slot.slotType) {
                case 'whatsapp':
                    if (!credentials.phoneNumber || !credentials.apiKey) {
                        isValid = false;
                        errorMessage = 'Para WhatsApp se requiere el número de teléfono y la API Key';
                    }
                    // Validate phone number format
                    if (credentials.phoneNumber && !credentials.phoneNumber.match(/^\+?[1-9]\d{1,14}$/)) {
                        isValid = false;
                        errorMessage = 'El número de teléfono debe incluir el código de país (ej: +1234567890)';
                    }
                    break;

                case 'cloudinary':
                    if (!credentials.cloudName || !credentials.apiKey || !credentials.apiSecret) {
                        isValid = false;
                        errorMessage = 'Para Cloudinary se requieren Cloud Name, API Key y API Secret';
                    }
                    break;

                case 'resend':
                    if (!credentials.apiKey || !credentials.identifier) {
                        isValid = false;
                        errorMessage = 'Para Resend se requiere la API Key y el identificador';
                    }
                    // Validate Resend API key format
                    if (credentials.apiKey && !credentials.apiKey.startsWith('re_')) {
                        isValid = false;
                        errorMessage = 'La API Key de Resend debe comenzar con "re_"';
                    }
                    break;

                default:
                    isValid = false;
                    errorMessage = 'Tipo de servicio no soportado';
            }

            if (!isValid) {
                setError(errorMessage);
                setLoading(false);
                return;
            }

            // Call parent function with credentials
            await onAssignCredentials(slot.id, credentials);

        } catch (err) {
            setError('Error al asignar credenciales: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const renderServiceForm = () => {
        switch (slot.slotType) {
            case 'whatsapp':
                return (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                <Phone className="inline mr-2" size={16} />
                                Número de WhatsApp
                            </label>
                            <input
                                type="tel"
                                value={credentials.phoneNumber || ''}
                                onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                                placeholder="+1234567890 (con código de país)"
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            />
                            <p className="text-xs text-slate-500 mt-1">Incluye el código de país (+XX)</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                <Key className="inline mr-2" size={16} />
                                API Key / Token
                            </label>
                            <input
                                type="password"
                                value={credentials.apiKey || ''}
                                onChange={(e) => handleInputChange('apiKey', e.target.value)}
                                placeholder="Token de acceso a la API de WhatsApp"
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            />
                        </div>
                    </div>
                );

            case 'cloudinary':
                return (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                <Cloud className="inline mr-2" size={16} />
                                Cloud Name
                            </label>
                            <input
                                type="text"
                                value={credentials.cloudName || ''}
                                onChange={(e) => handleInputChange('cloudName', e.target.value)}
                                placeholder="my-cloud-name"
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                <Key className="inline mr-2" size={16} />
                                API Key
                            </label>
                            <input
                                type="password"
                                value={credentials.apiKey || ''}
                                onChange={(e) => handleInputChange('apiKey', e.target.value)}
                                placeholder="Cloudinary API Key"
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                <Key className="inline mr-2" size={16} />
                                API Secret
                            </label>
                            <input
                                type="password"
                                value={credentials.apiSecret || ''}
                                onChange={(e) => handleInputChange('apiSecret', e.target.value)}
                                placeholder="Cloudinary API Secret"
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                    </div>
                );

            case 'resend':
                return (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                <Mail className="inline mr-2" size={16} />
                                Identificador
                            </label>
                            <input
                                type="text"
                                value={credentials.identifier || ''}
                                onChange={(e) => handleInputChange('identifier', e.target.value)}
                                placeholder="email@dominio.com o ID de dominio"
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                            />
                            <p className="text-xs text-slate-500 mt-1">Email verificado o dominio configurado en Resend</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                <Key className="inline mr-2" size={16} />
                                API Key
                            </label>
                            <input
                                type="password"
                                value={credentials.apiKey || ''}
                                onChange={(e) => handleInputChange('apiKey', e.target.value)}
                                placeholder="re_xxxxxxxxxxxxxxxx"
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                            />
                            <p className="text-xs text-slate-500 mt-1">La API Key debe comenzar con "re_"</p>
                        </div>
                    </div>
                );

            default:
                return (
                    <div className="text-center py-8">
                        <AlertCircle className="mx-auto text-slate-400 mb-2" size={48} />
                        <p className="text-slate-600">Tipo de servicio no soportado</p>
                    </div>
                );
        }
    };

    const getServiceIcon = () => {
        switch (slot.slotType) {
            case 'whatsapp':
                return <span className="text-green-600">📱</span>;
            case 'cloudinary':
                return <span className="text-blue-600">☁️</span>;
            case 'resend':
                return <span className="text-purple-600">📧</span>;
            default:
                return <span className="text-slate-600">⚙️</span>;
        }
    };

    const getServiceColor = () => {
        switch (slot.slotType) {
            case 'whatsapp':
                return 'green';
            case 'cloudinary':
                return 'blue';
            case 'resend':
                return 'purple';
            default:
                return 'slate';
        }
    };

    const serviceColor = getServiceColor();

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className={`bg-gradient-to-r from-${serviceColor}-500 to-${serviceColor}-600 px-6 py-4 rounded-t-xl`}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center">
                            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center mr-3">
                                {getServiceIcon()}
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white">
                                    Configurar {slot.slotName}
                                </h3>
                                <p className="text-white text-opacity-90 text-sm">
                                    Usuario: {slot.User?.username || 'Desconocido'}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-white hover:bg-white hover:bg-opacity-20 rounded-lg p-2 transition"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="p-6">
                    {/* Service Info */}
                    <div className={`bg-${serviceColor}-50 border border-${serviceColor}-200 rounded-lg p-4 mb-6`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-700">Tipo de Servicio</p>
                                <p className="text-lg font-bold text-slate-900 capitalize">{slot.slotType}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-medium text-slate-700">Precio</p>
                                <p className="text-lg font-bold text-slate-900">${slot.price}/mes</p>
                            </div>
                        </div>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 flex items-center">
                            <AlertCircle size={16} className="mr-2" />
                            {error}
                        </div>
                    )}

                    {/* Form */}
                    <div className="mb-6">
                        <h4 className="text-lg font-semibold text-slate-900 mb-4">Credenciales del Servicio</h4>
                        {renderServiceForm()}
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end space-x-3">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition"
                            disabled={loading}
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={validateAndSubmit}
                            disabled={loading}
                            className={`px-6 py-2 bg-${serviceColor}-600 text-white rounded-lg hover:bg-${serviceColor}-700 transition flex items-center disabled:opacity-50`}
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                    Guardando...
                                </>
                            ) : (
                                <>
                                    <Save size={16} className="mr-2" />
                                    Asignar Credenciales
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ServiceConfigModal;
