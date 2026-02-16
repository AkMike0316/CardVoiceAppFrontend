import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Lock, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react';

const ResetPassword = () => {
    const { token } = useParams();
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [tokenValid, setTokenValid] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const navigate = useNavigate();

    // Validación de la contraseña
    const [passwordStrength, setPasswordStrength] = useState({
        score: 0,
        message: '',
        color: ''
    });

    useEffect(() => {
        if (!token) {
            setTokenValid(false);
            setError('Token de recuperación no proporcionado');
        }
    }, [token]);

    const checkPasswordStrength = (password) => {
        let score = 0;
        let message = '';
        let color = '';

        if (password.length >= 8) score++;
        if (password.match(/[a-z]/)) score++;
        if (password.match(/[A-Z]/)) score++;
        if (password.match(/[0-9]/)) score++;
        if (password.match(/[^a-zA-Z0-9]/)) score++;

        switch (score) {
            case 0:
            case 1:
                message = 'Muy débil';
                color = 'red';
                break;
            case 2:
                message = 'Débil';
                color = 'orange';
                break;
            case 3:
                message = 'Regular';
                color = 'yellow';
                break;
            case 4:
                message = 'Buena';
                color = 'blue';
                break;
            case 5:
                message = 'Excelente';
                color = 'green';
                break;
        }

        setPasswordStrength({ score, message, color });
    };

    const handlePasswordChange = (e) => {
        const password = e.target.value;
        setNewPassword(password);
        checkPasswordStrength(password);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validaciones
        if (newPassword.length < 8) {
            setError('La contraseña debe tener al menos 8 caracteres');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Las contraseñas no coinciden');
            return;
        }

        if (passwordStrength.score < 3) {
            setError('La contraseña no es lo suficientemente fuerte. Incluye mayúsculas, números y caracteres especiales.');
            return;
        }

        setLoading(true);

        try {
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
            const response = await fetch(`${API_URL}/api/auth/reset-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ token, newPassword })
            });

            const data = await response.json();

            if (response.ok) {
                setSuccess(true);
            } else {
                setError(data.error || 'Error al restablecer contraseña');
            }
        } catch (error) {
            setError('Error de conexión. Por favor intenta nuevamente.');
        } finally {
            setLoading(false);
        }
    };

    if (!tokenValid) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 flex items-center justify-center p-4">
                <div className="max-w-md w-full">
                    <div className="bg-white rounded-3xl shadow-2xl p-8 text-center">
                        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <AlertCircle className="text-red-600" size={40} />
                        </div>
                        
                        <h1 className="text-2xl font-bold text-gray-900 mb-4">
                            Enlace Inválido
                        </h1>
                        
                        <p className="text-gray-600 mb-8">
                            El enlace de recuperación ha expirado o no es válido. 
                            Por favor solicita un nuevo enlace.
                        </p>
                        
                        <div className="space-y-3">
                            <Link
                                to="/forgot-password"
                                className="block w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg text-center"
                            >
                                Solicitar Nuevo Enlace
                            </Link>
                            
                            <Link
                                to="/login"
                                className="block w-full bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-200 transition-all duration-200 text-center"
                            >
                                Volver al Login
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (success) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center p-4">
                <div className="max-w-md w-full">
                    <div className="bg-white rounded-3xl shadow-2xl p-8 text-center">
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle className="text-green-600" size={40} />
                        </div>
                        
                        <h1 className="text-2xl font-bold text-gray-900 mb-4">
                            ¡Contraseña Actualizada!
                        </h1>
                        
                        <p className="text-gray-600 mb-8">
                            Tu contraseña ha sido restablecida exitosamente. 
                            Ahora puedes iniciar sesión con tu nueva contraseña.
                        </p>
                        
                        <button
                            onClick={() => navigate('/login')}
                            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition-all duration-200 shadow-lg"
                        >
                            Iniciar Sesión
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
            <div className="max-w-md w-full">
                {/* Header */}
                <div className="text-center mb-8">
                    <Link 
                        to="/login" 
                        className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors mb-4"
                    >
                        ← Volver al Login
                    </Link>
                    
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">
                        Nueva Contraseña
                    </h1>
                    
                    <p className="text-gray-600 text-lg">
                        Crea una contraseña segura para tu cuenta
                    </p>
                </div>

                {/* Form Card */}
                <div className="bg-white rounded-3xl shadow-2xl p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* New Password Input */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-3">
                                Nueva Contraseña
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Lock className="text-gray-400" size={20} />
                                </div>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={newPassword}
                                    onChange={handlePasswordChange}
                                    className="w-full pl-12 pr-12 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 placeholder-gray-400"
                                    placeholder="••••••••"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-4 flex items-center"
                                >
                                    {showPassword ? (
                                        <EyeOff className="text-gray-400 hover:text-gray-600" size={20} />
                                    ) : (
                                        <Eye className="text-gray-400 hover:text-gray-600" size={20} />
                                    )}
                                </button>
                            </div>
                            
                            {/* Password Strength Indicator */}
                            {newPassword && (
                                <div className="mt-3">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs text-gray-500">Fortaleza de la contraseña</span>
                                        <span className={`text-xs font-medium text-${passwordStrength.color}-600`}>
                                            {passwordStrength.message}
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div 
                                            className={`h-2 rounded-full transition-all duration-300 bg-${passwordStrength.color}-500`}
                                            style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Confirm Password Input */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-3">
                                Confirmar Contraseña
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Lock className="text-gray-400" size={20} />
                                </div>
                                <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={(e) => {
                                        setConfirmPassword(e.target.value);
                                        setError('');
                                    }}
                                    className="w-full pl-12 pr-12 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 placeholder-gray-400"
                                    placeholder="••••••••"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute inset-y-0 right-0 pr-4 flex items-center"
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff className="text-gray-400 hover:text-gray-600" size={20} />
                                    ) : (
                                        <Eye className="text-gray-400 hover:text-gray-600" size={20} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Password Requirements */}
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                            <h3 className="text-sm font-semibold text-blue-900 mb-2">Requisitos de contraseña:</h3>
                            <ul className="text-xs text-blue-800 space-y-1">
                                <li className="flex items-center">
                                    <span className={`w-2 h-2 rounded-full mr-2 ${newPassword.length >= 8 ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                                    Al menos 8 caracteres
                                </li>
                                <li className="flex items-center">
                                    <span className={`w-2 h-2 rounded-full mr-2 ${newPassword.match(/[a-z]/) ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                                    Una letra minúscula
                                </li>
                                <li className="flex items-center">
                                    <span className={`w-2 h-2 rounded-full mr-2 ${newPassword.match(/[A-Z]/) ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                                    Una letra mayúscula
                                </li>
                                <li className="flex items-center">
                                    <span className={`w-2 h-2 rounded-full mr-2 ${newPassword.match(/[0-9]/) ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                                    Un número
                                </li>
                                <li className="flex items-center">
                                    <span className={`w-2 h-2 rounded-full mr-2 ${newPassword.match(/[^a-zA-Z0-9]/) ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                                    Un carácter especial
                                </li>
                            </ul>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                                <p className="text-red-800 text-sm">{error}</p>
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                        >
                            {loading ? (
                                <div className="flex items-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Actualizando Contraseña...
                                </div>
                            ) : (
                                'Actualizar Contraseña'
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
