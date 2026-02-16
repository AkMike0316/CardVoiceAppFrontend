import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Activity, FileText, Settings, Plus, Database, Server, Cloud, Mail, Send } from 'lucide-react';
import ResourcePoolMonitor from '../components/ResourcePoolMonitor';
import ServicePoolManager from '../components/ServicePoolManager';

const AdminDashboard = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('monitoring');

    useEffect(() => {
        // Simulate loading completion
        const timer = setTimeout(() => {
            setLoading(false);
        }, 1000);

        return () => clearTimeout(timer);
    }, []);

    // Verificar si es admin
    if (!user || user.role !== 'admin') {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <h2 className="text-xl font-semibold text-slate-900">Acceso Restringido</h2>
                    <p className="text-slate-600 mt-2">Esta página está disponible solo para administradores.</p>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">Panel de Administración</h1>
                    <p className="text-slate-600">Gestión centralizada de servicios y recursos del sistema</p>
                </div>

                {/* Navigation Tabs */}
                <div className="bg-white rounded-xl shadow-sm mb-8">
                    <div className="flex space-x-1 border-b border-slate-200">
                        <button 
                            onClick={() => setActiveTab('monitoring')} 
                            className={`pb-4 px-1 font-bold text-sm uppercase transition-colors ${
                                activeTab === 'monitoring' 
                                    ? 'border-b-4 border-blue-600 text-blue-600' 
                                    : 'text-slate-400 hover:text-slate-600'
                            }`}
                        >
                            <Activity className="inline mr-2" size={16} />
                            Monitor
                        </button>
                        <button 
                            onClick={() => setActiveTab('content')} 
                            className={`pb-4 px-1 font-bold text-sm uppercase transition-colors ${
                                activeTab === 'content' 
                                    ? 'border-b-4 border-blue-600 text-blue-600' 
                                    : 'text-slate-400 hover:text-slate-600'
                            }`}
                        >
                            <FileText className="inline mr-2" size={16} />
                            Contenido Público
                        </button>
                        <button 
                            onClick={() => setActiveTab('services')} 
                            className={`pb-4 px-1 font-bold text-sm uppercase transition-colors ${
                                activeTab === 'services' 
                                    ? 'border-b-4 border-blue-600 text-blue-600' 
                                    : 'text-slate-400 hover:text-slate-600'
                            }`}
                        >
                            <Settings className="inline mr-2" size={16} />
                            Servicios
                        </button>
                    </div>
                    
                    <p className="text-slate-600 px-4 py-2">
                        {activeTab === 'monitoring'
                            ? 'Monitor en tiempo real del pool de recursos'
                            : activeTab === 'content'
                                ? 'Gestión de contenido público'
                                : 'Gestión de infraestructura y nodos de servicios'
                        }
                    </p>
                </div>

                {/* Tab Content */}
                {activeTab === 'monitoring' ? (
                    /* Resource Pool Monitor */
                    <ResourcePoolMonitor />
                ) : activeTab === 'content' ? (
                    /* Public Content Management */
                    <div className="space-y-6">
                        <div className="bg-white rounded-xl p-6 shadow-sm border">
                            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center">
                                <FileText className="mr-2 text-blue-600" size={24} />
                                Gestión de Contenido Público
                            </h2>
                            <p className="text-slate-600 mb-6">Moderación y gestión de contenido visible para todos los usuarios</p>
                            
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div className="bg-slate-50 p-6 rounded-lg">
                                    <h3 className="font-semibold text-slate-900 mb-2">Tarjetas Públicas</h3>
                                    <p className="text-sm text-slate-600 mb-4">Revisa y aprueba tarjetas enviadas por usuarios</p>
                                    <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                                        Gestionar Tarjetas
                                    </button>
                                </div>
                                
                                <div className="bg-slate-50 p-6 rounded-lg">
                                    <h3 className="font-semibold text-slate-900 mb-2">Contenido Multimedia</h3>
                                    <p className="text-sm text-slate-600 mb-4">Gestiona archivos y recursos públicos</p>
                                    <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                                        Gestionar Archivos
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : activeTab === 'services' ? (
                    /* Service Pool Management */
                    <ServicePoolManager />
                ) : null}
            </div>
        </div>
    );
};

export default AdminDashboard;
