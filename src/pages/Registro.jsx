import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

const Registro = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [showRecovery, setShowRecovery] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    // Función para manejar el envío del formulario
    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');

        // Validación: verificar que todos los campos estén llenos
        if (!username.trim() || !email.trim() || !password.trim()) {
            setErrorMessage('All fields are required. Please complete the form..');
            return;
        }

        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, email, password }),
            });

            const data = await response.json();

            if (response.ok) {
                // Guardar token en localStorage inmediatamente
                localStorage.setItem('token', data.token);
                
                // Registro exitoso, iniciar sesión automáticamente
                login(data.user);
                navigate('/');
            } else {
                // Manejar errores del servidor
                if (data.suggestions && data.suggestions.length > 0) {
                    setSuggestions(data.suggestions);
                }
                setErrorMessage(data.error || 'Error registering user');
            }
        } catch (error) {
            console.error('Connection error:', error);
            setErrorMessage('Server connection error');
        }
    };

    // Lógica de disponibilidad de username (opcional - se mantiene para UX)
    const handleUsernameChange = (e) => {
        const value = e.target.value;
        setUsername(value);
        setSuggestions([]); // Limpiar sugerencias al cambiar
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-slate-200">
                <h2 className="text-2xl font-bold mb-6 text-slate-800">Create account</h2>
                {errorMessage && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
                        <p className="text-red-600 text-sm font-medium">{errorMessage}</p>
                    </div>
                )}
                <form className="space-y-4" onSubmit={handleSubmit}>
                    <div>
                        <label className="text-xs font-bold text-slate-500 ml-1">USERNAME</label>
                        <input
                            type="text"
                            value={username}
                            onChange={handleUsernameChange}
                            className="w-full p-3 bg-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Escribe tu nombre de usuario..."
                        />
                        {/* Panel de Sugerencias */}
                        {suggestions.length > 0 && (
                            <div className="mt-3 p-3 bg-blue-50 rounded-xl border border-blue-100 animate-in fade-in slide-in-from-top-2">
                                <p className="text-[10px] font-bold text-blue-600 mb-2 uppercase">Suggestions available:</p>
                                <div className="flex flex-wrap gap-2">
                                    {suggestions.map((s) => (
                                        <button
                                            key={s}
                                            type="button"
                                            onClick={() => { setUsername(s); setSuggestions([]); }}
                                            className="text-xs bg-white border border-blue-200 px-3 py-1 rounded-full hover:bg-blue-600 hover:text-white transition-colors shadow-sm"
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 ml-1">EMAIL</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="ejemplo@correo.com"
                            className="w-full p-3 bg-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 ml-1">PASSWORD</label>
                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Escribe tu contraseña..."
                                className="w-full p-3 bg-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 pr-12"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>
                    {/* ... resto de campos (email, password) ... */}
                    <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-blue-100">Register</button>
                </form>
            </div>
            {/* Modal de Recuperación de Cuenta */}
            {showRecovery && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-in fade-in duration-300">
                    <div className="bg-white p-8 rounded-3xl shadow-2xl max-w-sm w-full border border-slate-100 animate-in zoom-in duration-200">
                        <h3 className="text-2xl font-bold text-slate-800 mb-2">Forgot your login?</h3>
                        <p className="text-sm text-slate-500 mb-6">Enter your linked email and we will send you a temporary access key.</p>

                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase">Email</label>
                                <input
                                    type="email"
                                    placeholder="ejemplo@correo.com"
                                    className="w-full p-3 bg-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                />
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={() => setShowRecovery(false)}
                                    className="flex-1 py-3 text-slate-500 font-bold hover:bg-slate-50 rounded-xl transition"
                                >
                                    return
                                </button>
                                <button
                                    className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition"
                                >
                                    send
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Registro;