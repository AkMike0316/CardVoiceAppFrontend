import { createContext, useState, useContext, useEffect, useRef } from 'react';
import { api, getToken, handleAuthError } from '../utils/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [favorites, setFavorites] = useState([]);
    const [showSessionModal, setShowSessionModal] = useState(false);
    const timerRef = useRef(null);
    const logoutTimerRef = useRef(null);

    const login = (userData) => {
        // Asignar rol de admin si el email es cardvoiceweb@gmail.com
        if (userData.email === 'cardvoiceweb@gmail.com') {
            userData.role = 'admin';
        }
        setUser(userData);
        setFavorites([]);
        startSessionTimer();
    };

    const logout = () => {
        // Limpiar localStorage
        localStorage.removeItem('token');

        // Limpiar temporizadores
        clearSessionTimers();

        // Limpiar estado
        setUser(null);
        setFavorites([]);
        setShowSessionModal(false);
    };

    const updateUser = (updatedUserData) => {
        setUser(prevUser => ({ ...prevUser, ...updatedUserData }));
    };

    const startSessionTimer = () => {
        clearSessionTimers();

        // Timer para mostrar modal a los 6 minutos (360000 ms)
        timerRef.current = setTimeout(() => {
            setShowSessionModal(true);

            // Timer para logout automático a los 7 minutos (420000 ms)
            logoutTimerRef.current = setTimeout(() => {
                logout();
            }, 60000); // 1 minuto después de mostrar el modal
        }, 360000); // 6 minutos
    };

    const clearSessionTimers = () => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
        if (logoutTimerRef.current) {
            clearTimeout(logoutTimerRef.current);
            logoutTimerRef.current = null;
        }
    };

    const extendSession = async () => {
        try {
            const token = getToken();
            if (!token) {
                logout();
                return;
            }

            const response = await api.post('/api/auth/refresh-token', { token });
            const data = await response.json();

            if (response.ok) {
                // Guardar nuevo token
                localStorage.setItem('token', data.token);

                // Reiniciar temporizador
                startSessionTimer();

                // Cerrar modal
                setShowSessionModal(false);

                alert('Sesión extendida exitosamente');
            } else {
                // Si falla el refresh, hacer logout
                logout();
                alert('No se pudo extender la sesión. Por favor inicia sesión nuevamente.');
            }
        } catch (error) {
            console.error('Error extendiendo sesión:', error);
            logout();
            alert('Error de conexión. Por favor inicia sesión nuevamente.');
        }
    };

    const handleSessionLogout = () => {
        logout();
        // Redirección se manejará en el componente que use el contexto
    };

    const closeSessionModal = () => {
        setShowSessionModal(false);
        // No reiniciar el timer, solo cerrar el modal
    };

    // Limpiar temporizadores al desmontar
    useEffect(() => {
        return () => {
            clearSessionTimers();
        };
    }, []);

    // Inicializar usuario desde token al cargar la app
    useEffect(() => {
        const initializeUser = async () => {
            setLoading(true);
            const token = getToken();
            if (token) {
                try {
                    const response = await api.get('/api/auth/profile');
                    const data = await response.json();

                    if (response.ok) {
                        // Asignar rol de admin si el email es cardvoiceweb@gmail.com
                        if (data.user.email === 'cardvoiceweb@gmail.com') {
                            data.user.role = 'admin';
                        }
                        login(data.user);
                    }
                } catch (error) {
                    console.error('Error initializing user from token:', error);
                    // El error ya fue manejado por la API utility (401 cleanup)
                }
            }
            setLoading(false);
        };

        initializeUser();
    }, []);

    const toggleFavorite = async (cardId) => {
        try {
            const response = await api.post(`/api/cards/${cardId}/favorite`);
            const data = await response.json();

            if (response.ok) {
                const { favorited } = data;

                // Actualizar estado local basado en la respuesta del servidor
                setFavorites(prev => 
                    favorited 
                        ? [...prev, cardId] // Agregar si es true
                        : prev.filter(id => id !== cardId) // Quitar si es false
                );
                
                return favorited;
            } else {
                console.error('Error toggling favorite:', await response.text());
                return false;
            }
        } catch (error) {
            console.error('Error in toggleFavorite:', error);
            // El error ya fue manejado por la API utility (401 cleanup)
            return false;
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            login,
            logout,
            updateUser,
            favorites,
            toggleFavorite,
            showSessionModal,
            extendSession,
            handleSessionLogout,
            closeSessionModal
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);