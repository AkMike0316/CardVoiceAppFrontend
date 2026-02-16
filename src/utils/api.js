// API Utility con manejo centralizado de tokens y limpieza automática

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Función para obtener el token de forma segura
const getToken = () => {
    const token = localStorage.getItem('token');
    return token && token !== 'null' && token !== 'undefined' ? token : null;
};

// Función para limpiar sesión y redirigir
const handleAuthError = () => {
    console.log('🔐 [API] Error 401 detectado - limpiando sesión');
    localStorage.removeItem('token');
    
    // Redirigir al login
    if (window.location.pathname !== '/login') {
        window.location.href = '/login';
    }
};

// API Wrapper con manejo automático de headers y errores
export const apiRequest = async (endpoint, options = {}) => {
    const token = getToken();
    
    // Configurar headers
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    // Solo añadir Authorization si hay un token válido
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers
        });

        // Manejar errores 401 automáticamente
        if (response.status === 401) {
            handleAuthError();
            throw new Error('Sesión expirada. Por favor inicia sesión nuevamente.');
        }

        return response;
    } catch (error) {
        // Si el error ya fue manejado por 401, no lanzarlo de nuevo
        if (error.message.includes('Sesión expirada')) {
            throw error;
        }
        
        console.error('🔍 [API] Error en petición:', error);
        throw error;
    }
};

// Métodos convenience
export const api = {
    get: (endpoint, options = {}) => apiRequest(endpoint, { method: 'GET', ...options }),
    post: (endpoint, data, options = {}) => apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(data),
        ...options
    }),
    put: (endpoint, data, options = {}) => apiRequest(endpoint, {
        method: 'PUT',
        body: JSON.stringify(data),
        ...options
    }),
    delete: (endpoint, options = {}) => apiRequest(endpoint, { method: 'DELETE', ...options }),
    upload: (endpoint, formData, options = {}) => {
        const token = getToken();
        const headers = {};
        
        // Solo añadir Authorization si hay un token válido
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        return fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers,
            body: formData
        });
    }
};

// Exportar utilidades
export { getToken, handleAuthError };
export default api;
